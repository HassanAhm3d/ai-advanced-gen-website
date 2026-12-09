/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import { NextRequest, NextResponse } from 'next/server';
import { isOriginAllowed } from '@/lib/origin';

const SECURITY_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Content-Security-Policy': [
    "default-src 'self'",
    // 'unsafe-eval' is required only by the Next.js dev runtime (HMR/eval).
    process.env.NODE_ENV === 'production'
      ? "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com"
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com",
    // Cloudflare Turnstile renders its bot check in an iframe from this origin.
    "frame-src https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "connect-src 'self'",
    "worker-src blob: 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; '),
};

function withSecurityHeaders(res: NextResponse): NextResponse {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    res.headers.set(key, value);
  }
  return res;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApiRoute = pathname.startsWith('/api/');
  const origin = req.headers.get('origin') ?? '';

  // Handle CORS preflight for API routes (security headers included so
  // preflight responses carry the same HSTS/CSP posture as everything else)
  if (isApiRoute && req.method === 'OPTIONS') {
    if (!isOriginAllowed(origin)) {
      return withSecurityHeaders(new NextResponse(null, { status: 403 }));
    }
    return withSecurityHeaders(
      new NextResponse(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      })
    );
  }

  const res = withSecurityHeaders(NextResponse.next());

  // CORS headers on API responses (same-origin requests have no Origin header — those are always allowed)
  if (isApiRoute && origin) {
    if (isOriginAllowed(origin)) {
      res.headers.set('Access-Control-Allow-Origin', origin);
      res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type');
    } else {
      // Origin present but not allowed — strip any accidental CORS header
      res.headers.delete('Access-Control-Allow-Origin');
    }
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*[.](?:jpg|jpeg|png|gif|svg|ico|webp|avif|woff2?)$).*)'],
};
