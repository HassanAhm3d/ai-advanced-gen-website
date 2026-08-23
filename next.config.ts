import type { NextConfig } from "next";

// Fallback security headers for static assets not handled by middleware
const securityHeaders = [
  { key: 'X-Frame-Options',        value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy',        value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy',     value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  // output: "export",  // re-enable for static deployment; disabled for local prod testing
  // Dev-tunnel hostnames (ngrok etc.) go here locally when needed — never commit them.
  allowedDevOrigins: [],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
