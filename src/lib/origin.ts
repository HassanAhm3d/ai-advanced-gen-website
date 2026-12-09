/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */

/* One origin-allowlist, one matching rule, shared by the CSRF check in
   the contact route and the CORS handling in the proxy. Comparison is
   exact-origin (scheme + host + port) — a prefix match would accept
   "https://example.com.evil.tld" for "https://example.com". */

export function toOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

/* The canonical production origins are built in so the CSRF check always
   fails closed. */
const CANONICAL_ORIGINS = [
  'https://aiadvancedgen.com',
  'https://www.aiadvancedgen.com',
];

export function allowedOrigins(): string[] {
  // Extra dev origins (LAN IPs, tunnels) come from CONTACT_EXTRA_ORIGINS —
  // comma-separated env var — never hardcoded/committed. localhost is only
  // trusted outside production builds.
  return [
    ...CANONICAL_ORIGINS,
    process.env.NEXT_PUBLIC_SITE_URL,
    ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:3000'] : []),
    ...(process.env.CONTACT_EXTRA_ORIGINS?.split(',').map((s) => s.trim()) ?? []),
  ]
    .map((o) => toOrigin(o))
    .filter((o): o is string => Boolean(o));
}

/* Accepts an Origin header value or a Referer URL (path is ignored). */
export function isOriginAllowed(headerValue: string | null | undefined): boolean {
  const origin = toOrigin(headerValue);
  return origin !== null && allowedOrigins().includes(origin);
}
