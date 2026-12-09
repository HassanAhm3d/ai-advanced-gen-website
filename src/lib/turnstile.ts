/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import 'server-only';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

type TurnstileResult = { ok: true } | { ok: false; status: number; error: string };

// The widget alone proves nothing; a token only counts once Cloudflare
// confirms it here. Tokens are single-use and expire after five minutes.
export async function verifyTurnstile(token: unknown, ip: string): Promise<TurnstileResult> {
  const secret = (process.env.TURNSTILE_SECRET_KEY ?? '').replace(/^﻿/, '').trim();

  if (!secret) {
    if (process.env.NODE_ENV !== 'production') return { ok: true };
    console.error('[Turnstile] TURNSTILE_SECRET_KEY is not set — rejecting submissions');
    return {
      ok: false,
      status: 503,
      error: "We couldn't verify the form right now. Please email us directly.",
    };
  }

  if (typeof token !== 'string' || !token || token.length > 2048) {
    return { ok: false, status: 400, error: 'Please complete the verification and try again.' };
  }

  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (data.success === true) return { ok: true };
    console.warn('[Turnstile] rejected:', data['error-codes']);
    return {
      ok: false,
      status: 403,
      error: 'Verification failed. Please refresh the page and try again.',
    };
  } catch (err) {
    console.error('[Turnstile] siteverify unreachable:', err);
    return {
      ok: false,
      status: 503,
      error: "We couldn't verify the form right now. Please try again or email us directly.",
    };
  }
}
