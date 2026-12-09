# AI Advanced Gen — Agency Website

> **DISPLAY ONLY — NOT AVAILABLE TO COPY.** This repository is published
> so the work can be seen, not used. All code, design, and content are
> the property of AI Advanced Gen. Copying, reuse, or redistribution of
> any part of it — commercial or not — is prohibited without written
> permission. See [LICENSE](LICENSE).

## &#127760; Live site: **[aiadvancedgen.com](https://aiadvancedgen.com/)**

This is the website for **AI Advanced Gen**, our AI agency. We build
websites, AI agents and automations for small businesses, and this site
is where people find us and get in touch. We designed and built it
ourselves.

![Hero: AI Systems That Run Your Business](docs/site-hero.png)

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript ·
Tailwind CSS v4 · Three.js · GSAP · Framer Motion · Lenis ·
Nodemailer · Cloudflare Turnstile · Vercel (hosting, cron, analytics)

## The design

The site started out dark with orange accents. We rebuilt it as a
light, warm design: a cream background, deep navy text, and champagne
gold as the only accent colour. Headlines are set in Manrope, body text
in Inter, and the small labels in JetBrains Mono.

It's one long page that tells a story as you scroll:

1. **Hero.** A field of gold particles drawn live in WebGL (Three.js)
   drifts behind the headline. There's no video and no stock image.
2. **The gaps.** A stack of cards, one per everyday problem (missed
   calls, leads going cold, slow follow-up). Each card starts as the
   problem and turns into the "with AI" version as you scroll.
3. **Live demo.** A laptop built entirely in CSS opens up, and its
   screen plays out what our system does with a new lead: it scores
   them, writes them a personal email, and calls them.
4. **Integrations, process, results, testimonials, FAQ.**
5. **Contact.** A short form that really works. See "How it all
   connects" below.

There's also a privacy policy page and a custom preview card for links
shared in iMessage, Instagram, LinkedIn and similar apps.

| The gaps | Live demo |
| --- | --- |
| ![Calls go unanswered: with AI](docs/site-problems.png) | ![The demo laptop sending an AI email](docs/site-demo.png) |

| Process | Results |
| --- | --- |
| ![From call to launch in under 3 weeks](docs/site-process.png) | ![Real results, real businesses](docs/site-results.png) |

| Testimonials | FAQ |
| --- | --- |
| ![What clients actually say](docs/site-testimonials.png) | ![Honest answers to real questions](docs/site-faq.png) |

![Contact: Ready to build something real?](docs/site-contact.png)

## How it all connects

The page itself is static and served by Vercel. The only moving part is
the contact form, which hands every enquiry to our CRM so nobody slips
through the cracks.

```mermaid
flowchart LR
    V[Visitor] -->|fills in the form| F[Contact form<br/>+ Turnstile check]
    F -->|POST /api/contact| P[Proxy<br/>security headers, CORS]
    P --> R[Contact API route]

    R --> G{Origin allowed?<br/>Under rate limit?<br/>Fields valid?<br/>Human?}
    G -->|no| X[Rejected<br/>400 / 403 / 413 / 429]
    G -->|yes| S[Save the lead]

    S -->|1. at the same time| CRM[(Agency CRM)]
    S --> OPS[(Operations console)]
    S -->|2.| N[Email to our inbox]
    S -->|3. after the reply is sent| A[Auto-reply to the visitor]
    S -.->|if the CRM missed it| AL[Alert email to the founders]

    C[Vercel Cron<br/>once a day] --> H[Health check route]
    H -->|is the CRM up?| CRM
    H -.->|if not| AL
```

A few details that matter:

- **The CRM is the system of record.** The lead goes to the CRM first,
  then to our inbox. If one of those fails, the visitor still sees a
  success message, because the lead is already safe in the other one.
  The form only shows an error if *both* fail.
- **Nothing gets dropped after the response.** The auto-reply and the
  alert emails run inside Next.js `after()`, so the server waits for
  them to finish instead of shutting down as soon as the visitor sees
  "thanks".
- **A daily health check** (Vercel Cron) pings the CRM from outside and
  emails us if it's down, so we hear about a problem before a lead is
  lost.

### Where things live in the code

| Path | What it does |
| --- | --- |
| `src/app/page.tsx` | The page: puts the sections in order |
| `src/components/` | One file per section (`HeroSection`, `ProblemSection`, `LaptopSection`, …), with small UI pieces in `ui/` |
| `src/components/SmoothScroll.tsx` | Lenis smooth scrolling for the whole site |
| `src/lib/use-scroll-write.ts` | Our own hook that writes scroll-driven styles straight to the page |
| `src/app/api/contact/route.ts` | The contact form endpoint |
| `src/lib/crm.ts`, `ops-console.ts`, `email.ts`, `sheets.ts` | Where a lead goes: CRM, operations console, email, spreadsheet copy |
| `src/lib/turnstile.ts`, `origin.ts` | Bot check and the list of allowed origins |
| `src/app/api/cron/health/route.ts` | The daily CRM health check |
| `src/proxy.ts`, `next.config.ts` | Security headers and CORS (Next 16 calls middleware "proxy") |
| `src/app/opengraph-image.tsx` | Builds the link preview card |
| `src/app/privacy/page.tsx` | Privacy policy (Canada and US) |

### Things we learned building it

- **Scroll animations in Chromium.** Framer Motion can hand
  scroll-linked styles over to the browser's native scroll timeline. In
  Chromium those drifted out of sync with the real scroll position: the
  demo laptop got stuck half-faded and the cards froze until a reload.
  We swapped those bindings for a small hook that reads the scroll
  position and writes the styles itself.
- **WebGL on a light background.** The original particles used additive
  blending, which is invisible on cream. The new ones use normal
  blending with a gold-to-bronze colour ramp.
- **Performance.** The hero animation pauses when it's off screen, the
  demo's timers only run while you can see it, and element sizes are
  cached instead of measured on every mouse move.

## Security

The form is the one public way into our systems, so it's locked down:

- **Bot check:** Cloudflare Turnstile, verified on the server before
  anything else happens.
- **Origin check:** requests have to come from our own domain. Anything
  else, or a request with no origin at all, gets a 403.
- **Rate limiting:** repeated submissions from the same visitor are blocked.
- **Size and field limits:** oversized requests are refused, every
  field has a length cap, and the email address is format-checked.
- **Safe emails:** everything a visitor types is HTML-escaped before it
  goes into an email, and line breaks are stripped from subject lines
  so nobody can inject email headers. The auto-reply only echoes back a
  cleaned-up version of the visitor's name.
- **Server-only code:** the files that talk to email, the CRM and the
  bot check are marked `server-only`, so they can never end up in the
  browser.
- **Headers on every response:** a strict Content-Security-Policy,
  HSTS, `X-Frame-Options: DENY`, `nosniff`, a referrer policy, and a
  permissions policy that turns off camera, microphone and location.
- **No secrets in the repo:** every key and password lives in Vercel's
  environment settings, and `.gitignore` blocks all env files.
- **Privacy:** no cookies, cookieless analytics, and a published
  privacy policy covering PIPEDA, CASL, Quebec and US visitors.

## Running the code locally (for reviewers)

The real thing is live at [aiadvancedgen.com](https://aiadvancedgen.com/).
This is only for exploring the codebase.

```bash
npm install
npm run dev        # http://localhost:3000
```

The contact form needs its own keys for email, the CRM and the bot
check. Those live in Vercel's environment settings and are never
committed. Without them, dev mode logs what it would have sent instead
of sending it.

See also our [operations console demo](https://github.com/HassanAhm3d/ops-console-demo).

## License

Copyright © 2026 AI Advanced Gen. **All rights reserved.** Source is
viewable for portfolio review only — see [LICENSE](LICENSE). No use,
copying, or redistribution without written permission.
