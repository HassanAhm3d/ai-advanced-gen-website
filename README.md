# AI Advanced Gen — Agency Website

> **DISPLAY ONLY — NOT AVAILABLE TO COPY.** This repository is published
> so the work can be seen, not used. All code, design, and content are
> the property of AI Advanced Gen. Copying, reuse, or redistribution of
> any part of it — commercial or not — is prohibited without written
> permission. See [LICENSE](LICENSE).

## &#127760; Live site: **[aiadvancedgen.com](https://aiadvancedgen.com/)**


Production marketing site for **AI Advanced Gen**, an AI automation
agency building websites, AI agents, and workflow automation for small
businesses. Designed and built in-house.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript ·
Tailwind CSS v4 · Three.js · GSAP · Lenis smooth scroll · Nodemailer ·
Google APIs

![Hero — AI Systems That Run Your Business](docs/site-hero.png)

## The site

A single-page cinematic experience: a generative Three.js particle
system in the hero, scroll-driven storytelling through eight sections
(services, live AI pipeline demo, integrations, process, results,
testimonials, FAQ, contact), all animated with GSAP + Lenis and tuned
for 60fps.

| Live AI demo | Process |
| --- | --- |
| ![Watch the AI work](docs/site-demo.png) | ![From call to launch](docs/site-process.png) |

| Results | Contact |
| --- | --- |
| ![Real results](docs/site-results.png) | ![Ready to build](docs/site-contact.png) |

## Engineering highlights

- **Generative hero** — a Three.js particle field renders the brand
  visual live in WebGL; no video, no imagery.
- **Scroll-driven pipeline demo** — a pinned, scrubbed sequence walks
  through what the AI actually does with an incoming lead (intake →
  qualify → respond → book).
- **Hardened contact endpoint** (`/api/contact`):
  - field validation, length caps, email checks
  - per-IP rate limiting and origin allow-listing
  - HTML-escaping and header-injection stripping on all user input
  - lead notification + auto-reply emails (Nodemailer/SMTP)
  - lead ledger append to Google Sheets via a scoped service account
  - webhook hand-off to an internal operations console
    ([demo repo here](https://github.com/Vx5Slayer/ops-console-demo))
- **Security headers** via middleware (frame denial, content-type
  sniffing protection, referrer and permissions policies).

## Running the code locally (for reviewers)

The real thing is live at [aiadvancedgen.com](https://aiadvancedgen.com/) — this is only for exploring the codebase.

```bash
npm install
npm run dev        # http://localhost:3000
```

The contact pipeline needs environment variables (never committed):
`GMAIL_USER`, `GMAIL_APP_PASSWORD`, `GOOGLE_SHEETS_ID`,
`GOOGLE_SERVICE_ACCOUNT_JSON`, `OPS_CONSOLE_INGEST_URL`,
`OPS_CONSOLE_INGEST_TOKEN`, `NEXT_PUBLIC_SITE_URL`. Without them, dev
mode logs sends instead of sending.

## License

Copyright © 2026 AI Advanced Gen. **All rights reserved.** Source is
viewable for portfolio review only — see [LICENSE](LICENSE). No use,
copying, or redistribution without written permission.
