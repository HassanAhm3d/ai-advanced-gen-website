/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual, createHash } from 'node:crypto';
import { sendOpsAlert } from '@/lib/email';

/* Daily check (Vercel Cron, see vercel.json) that the Ops Console CRM server
   is reachable and its database answers. It runs from outside the server, so it
   still fires when the server itself is down. */

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.replace(/^﻿/, '').trim();
  const header = req.headers.get('authorization') ?? '';
  if (!secret) return false;
  const a = createHash('sha256').update(header).digest();
  const b = createHash('sha256').update(`Bearer ${secret}`).digest();
  return timingSafeEqual(a, b);
}

function crmHealthUrl(): string | null {
  const ingest = process.env.OPS_CONSOLE_INGEST_URL?.replace(/^﻿/, '').trim();
  if (!ingest) return null;
  try {
    return new URL('health', new URL(ingest)).toString();
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  if (req.nextUrl.searchParams.get('test') === '1') {
    await sendOpsAlert('Test alert from the website (no action needed)', [
      'This is a one-time test confirming that website alerts reach this inbox.',
      'You will get an email like this if a lead fails to save to the CRM,',
      'or if the daily check finds the CRM server unreachable.',
    ]);
    return NextResponse.json({ ok: true, test: true });
  }

  const url = crmHealthUrl();
  let problem: string | null = null;

  if (!url) {
    problem = 'OPS_CONSOLE_INGEST_URL is not configured on the website.';
  } else {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: 'no-store' });
      const body = await res.json().catch(() => null);
      if (!res.ok || body?.ok !== true) {
        problem = `CRM health check returned HTTP ${res.status}${body?.db === false ? ' (database not answering)' : ''}.`;
      }
    } catch (err) {
      problem = `CRM server unreachable: ${err instanceof Error ? err.message : String(err)}`;
    }
  }

  if (problem) {
    await sendOpsAlert('CRM server check failed', [
      problem,
      '',
      'While this persists, website leads still reach the business inbox by email,',
      'but they are not being saved to the Ops Console.',
      'Check the CRM server and its logs.',
    ]).catch((err) => console.error('[Cron health] alert failed:', err));
    return NextResponse.json({ ok: false, problem }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
