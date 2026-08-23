/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import { NextRequest, NextResponse } from 'next/server';
import { sendLeadNotification, sendAutoReply } from '@/lib/email';
import { appendToSheet } from '@/lib/sheets';
import { notifyOpsConsole } from '@/lib/ops-console';

// ── In-memory rate limiter ───────────────────────────────────────────────────
// 5 submissions per IP per hour
const attempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);

  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return false;
  }
  if (entry.count >= 5) return true;
  entry.count++;
  return false;
}

// ── Allowed origins for CSRF validation ─────────────────────────────────────
// Extra dev origins (LAN IPs, tunnels) belong in CONTACT_EXTRA_ORIGINS —
// comma-separated env var — never hardcoded/committed.
const ALWAYS_ALLOWED = [
  'http://localhost:3000',
  ...(process.env.CONTACT_EXTRA_ORIGINS?.split(',').map(s => s.trim()).filter(Boolean) ?? []),
];

function isOriginAllowed(origin: string): boolean {
  if (ALWAYS_ALLOWED.some(o => origin.startsWith(o))) return true;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl && origin.startsWith(siteUrl)) return true;
  return false;
}

// ── POST /api/contact ────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // Body size guard — reject oversized payloads before parsing
    const contentLength = parseInt(req.headers.get('content-length') ?? '0', 10);
    if (contentLength > 10_240) {
      return NextResponse.json({ error: 'Request too large.' }, { status: 413 });
    }

    // CSRF: validate Origin/Referer in production when NEXT_PUBLIC_SITE_URL is set
    if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_SITE_URL) {
      const origin = req.headers.get('origin') ?? req.headers.get('referer') ?? '';
      if (!isOriginAllowed(origin)) {
        console.warn(`[Contact API] Forbidden origin: ${origin}`);
        return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
      }
    }

    // IP extraction — required for rate limiting to work correctly
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
      req.headers.get('x-real-ip') ??
      null;

    if (!ip) {
      return NextResponse.json({ error: 'Unable to verify request origin.' }, { status: 400 });
    }

    if (isRateLimited(ip)) {
      console.warn(`[RateLimit] IP=${ip} blocked at=${new Date().toISOString()}`);
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Parse body
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const { name, email, bizType, budget, message } = body as Record<string, string>;

    // ── Validation ─────────────────────────────────────────────────────
    if (!name?.trim() || !email?.trim() || !bizType?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: 'Please fill in all required fields.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (name.length > 100 || email.length > 200 || message.length > 3000) {
      return NextResponse.json({ error: 'Input too long.' }, { status: 400 });
    }

    const clean = {
      name:    name.trim(),
      email:   email.trim().toLowerCase(),
      bizType: bizType.trim(),
      budget:  budget?.trim() ?? '',
      message: message.trim(),
    };

    // ── Dev mode: skip real sending, just log ───────────────────────────
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      if (process.env.NODE_ENV === 'development') {
        console.log('[Contact API] Dev mode — form data received:', clean);
        return NextResponse.json({ success: true });
      }
      return NextResponse.json(
        { error: 'Email service not configured.' },
        { status: 503 }
      );
    }

    // ── Email: both must succeed for a valid submission ─────────────────
    await Promise.all([
      sendLeadNotification(clean),
      sendAutoReply(clean.email, clean.name),
    ]);

    // ── Google Sheets: non-critical — never blocks the response ─────────
    appendToSheet(clean).catch((err) =>
      console.error('[Contact API] Sheets append failed:', err)
    );

    // ── Ops console: non-critical — never blocks the response ───────────
    notifyOpsConsole(clean).catch((err) =>
      console.error('[Contact API] Ops console notify failed:', err)
    );

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error('[Contact API] Error:', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again or contact us directly.' },
      { status: 500 }
    );
  }
}
