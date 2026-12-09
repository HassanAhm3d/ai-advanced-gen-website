/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import { NextRequest, NextResponse, after } from 'next/server';
import { sendLeadNotification, sendAutoReply, sendOpsAlert } from '@/lib/email';
import { appendToSheet } from '@/lib/sheets';
import { notifyOpsConsole } from '@/lib/ops-console';
import { sendToCrm } from '@/lib/crm';
import { isOriginAllowed } from '@/lib/origin';
import { verifyTurnstile } from '@/lib/turnstile';

// ── Rate limiter ─────────────────────────────────────────────────────────────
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
// Shared exact-origin allowlist (src/lib/origin.ts) — the same rule the
// proxy's CORS handling uses.

// ── POST /api/contact ────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // CSRF: validate Origin/Referer in production — fail closed.
    if (process.env.NODE_ENV === 'production') {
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

    // Parse body — size-check the actual received bytes (a client can omit
    // the Content-Length header entirely, so the header is not trustworthy)
    const rawBody = await req.text().catch(() => '');
    if (rawBody.length > 10_240) {
      return NextResponse.json({ error: 'Request too large.' }, { status: 413 });
    }
    let body: unknown = null;
    try { body = JSON.parse(rawBody); } catch { /* handled below */ }
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const { name, email, bizType, budget, message, turnstileToken } = body as Record<string, unknown>;

    // ── Validation — every field must be a string, within caps ──────────
    const isStr = (v: unknown): v is string => typeof v === 'string';
    if (!isStr(name) || !isStr(email) || !isStr(bizType) || !isStr(message) ||
        (budget !== undefined && !isStr(budget))) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    if (!name.trim() || !email.trim() || !bizType.trim() || !message.trim()) {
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

    if (name.length > 100 || email.length > 200 || bizType.length > 100 ||
        (budget?.length ?? 0) > 100 || message.length > 3000) {
      return NextResponse.json({ error: 'Input too long.' }, { status: 400 });
    }

    // Bot check before anything is stored or emailed — this is what stops a
    // script from using the auto-reply to send branded mail to strangers.
    const human = await verifyTurnstile(turnstileToken, ip);
    if (!human.ok) {
      return NextResponse.json({ error: human.error }, { status: human.status });
    }

    const clean = {
      name:    name.trim(),
      email:   email.trim().toLowerCase(),
      bizType: bizType.trim(),
      budget:  budget?.trim() ?? '',
      message: message.trim(),
    };

    // ── Dev mode without email creds: just log ──────────────────────────
    if (
      (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) &&
      process.env.NODE_ENV === 'development'
    ) {
      console.log('[Contact API] Dev mode — form data received:', clean);
      return NextResponse.json({ success: true });
    }

    // ── Persist the lead FIRST — the CRM is the system of record, so the
    //    lead is saved before any email is attempted. The CRM and the
    //    operations console are tried at the same time. ────────────────────
    const [inCrm, inOpsConsole] = await Promise.all([
      sendToCrm(clean).then(() => true, (err) => {
        console.error('[Contact API] CRM intake failed:', err);
        return false;
      }),
      notifyOpsConsole(clean).then(() => true, (err) => {
        console.error('[Contact API] Ops console notify failed:', err);
        return false;
      }),
    ]);
    const persisted = inCrm || inOpsConsole;

    // If the lead didn't reach the CRM, alert the founders with enough detail
    // to add it by hand. Everything below that the visitor doesn't need to
    // wait for runs inside after(), so it finishes after the response is sent.
    if (!inCrm) {
      after(() =>
        sendOpsAlert('A website lead was NOT saved to the CRM', [
          'A contact form submission could not be saved to the CRM.',
          inOpsConsole ? 'It did reach the old Ops Console.' : 'It did not reach the old Ops Console either.',
          'Add it to the CRM by hand, then check the CRM server and the website logs.',
          '',
          `Name:          ${clean.name}`,
          `Email:         ${clean.email}`,
          `Business type: ${clean.bizType}`,
          `Budget:        ${clean.budget || 'Not specified'}`,
          '',
          'Message:',
          clean.message,
        ]).catch((err) => console.error('[Contact API] CRM-failure alert failed:', err))
      );
    }

    // ── Google Sheets: non-critical secondary ledger ────────────────────
    after(() =>
      appendToSheet(clean).catch((err) =>
        console.error('[Contact API] Sheets append failed:', err)
      )
    );

    // ── Emails: owner notification is awaited; the auto-reply to the
    //    visitor is best-effort so it can never fail the whole request. ───
    let notified = false;
    if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
      try {
        await sendLeadNotification(clean);
        notified = true;
      } catch (err) {
        console.error('[Contact API] Lead notification failed:', err);
      }
      after(() =>
        sendAutoReply(clean.email, clean.name).catch((err) =>
          console.error('[Contact API] Auto-reply failed:', err)
        )
      );
    }

    // Success as long as the lead reached the CRM or the owner's inbox —
    // fail only when it reached neither (the visitor should retry).
    if (!persisted && !notified) {
      return NextResponse.json(
        { error: 'Something went wrong. Please try again or contact us directly.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error('[Contact API] Error:', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again or contact us directly.' },
      { status: 500 }
    );
  }
}
