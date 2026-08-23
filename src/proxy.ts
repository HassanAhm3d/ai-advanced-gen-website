/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import { NextRequest, NextResponse } from 'next/server';

const SECURITY_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "worker-src blob: 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
};

function getAllowedOrigins(): string[] {
  // Extra dev origins (LAN IPs, tunnels) come from CONTACT_EXTRA_ORIGINS —
  // comma-separated env var — never hardcoded/committed.
  return [
    process.env.NEXT_PUBLIC_SITE_URL,
    'http://localhost:3000',
    ...(process.env.CONTACT_EXTRA_ORIGINS?.split(',').map(s => s.trim()) ?? []),
  ].filter((o): o is string => Boolean(o));
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApiRoute = pathname.startsWith('/api/');
  const allowedOrigins = getAllowedOrigins();
  const origin = req.headers.get('origin') ?? '';

  // Handle CORS preflight for API routes
  if (isApiRoute && req.method === 'OPTIONS') {
    if (!allowedOrigins.includes(origin)) {
      return new NextResponse(null, { status: 403 });
    }
    return new NextResponse(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  const res = NextResponse.next();

  // Security headers on every response
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    res.headers.set(key, value);
  }

  // CORS headers on API responses (same-origin requests have no Origin header — those are always allowed)
  if (isApiRoute && origin) {
    if (allowedOrigins.includes(origin)) {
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
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
