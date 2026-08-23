'use client';

import { useEffect, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────
interface Star {
  nx: number;          // normalized x position (0–1)
  ny: number;          // normalized y position (0–1)
  polarAngle: number;  // precomputed: atan2(ny-0.5, nx-0.5)
  polarDist: number;   // precomputed: distance from center (normalized)
  size: number;        // base radius in logical px
  depth: number;       // 0=far, 1=near — drives parallax + brightness
  hue: number;         // per-star hue variation: 8–42 (orange-red family)
  twinkle: number;     // idle animation phase offset
}

// ─── Constants ────────────────────────────────────────────────────────
const N = 380;

// ─── Helpers ──────────────────────────────────────────────────────────
const lerp     = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp    = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const easeOut3 = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn2  = (t: number) => t * t;
const easeIO   = (t: number) => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;

// ─── Galaxy-shaped star distribution ─────────────────────────────────
// Mirrors the Spline hero's organic scatter: dense disk + sparse halo
function buildStars(): Star[] {
  return Array.from({ length: N }, () => {
    const mode = Math.random();
    let nx: number, ny: number;

    if (mode < 0.52) {
      // Elliptical disk — wider than tall, like a real galaxy band
      const r = Math.pow(Math.random(), 0.65) * 0.46;
      const θ = Math.random() * Math.PI * 2;
      nx = clamp(0.5 + Math.cos(θ) * r * 1.7 + (Math.random() - 0.5) * 0.07, 0, 1);
      ny = clamp(0.5 + Math.sin(θ) * r * 0.80 + (Math.random() - 0.5) * 0.07, 0, 1);
    } else if (mode < 0.78) {
      // Halo — outer sparse scatter
      const r = 0.28 + Math.random() * 0.46;
      const θ = Math.random() * Math.PI * 2;
      nx = clamp(0.5 + Math.cos(θ) * r, 0, 1);
      ny = clamp(0.5 + Math.sin(θ) * r, 0, 1);
    } else {
      // Random field — background noise
      nx = Math.random();
      ny = Math.random();
    }

    return {
      nx, ny,
      polarAngle: Math.atan2(ny - 0.5, nx - 0.5),
      polarDist:  Math.hypot(nx - 0.5, ny - 0.5),
      size:       0.3 + Math.random() * 3.8,
      depth:      Math.random(),
      hue:        8 + Math.random() * 34,
      twinkle:    Math.random() * Math.PI * 2,
    };
  });
}

// ─── Component ────────────────────────────────────────────────────────
export default function HeroTransition() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const starsRef   = useRef<Star[]>([]);
  const progRef    = useRef(0);
  const rafRef     = useRef(0);
  const barRef     = useRef<HTMLDivElement>(null);
  const t1         = useRef<HTMLDivElement>(null);
  const t2         = useRef<HTMLDivElement>(null);
  const t3         = useRef<HTMLDivElement>(null);

  useEffect(() => {
    starsRef.current = buildStars();
    let teardown = () => {};

    Promise.all([
      import('gsap').then((m) => m.gsap ?? (m as any).default),
      import('gsap/ScrollTrigger').then((m) => m.ScrollTrigger),
    ]).then(([gsap, ScrollTrigger]) => {
      gsap.registerPlugin(ScrollTrigger);

      const canvas  = canvasRef.current!;
      const section = sectionRef.current!;
      const ctx     = canvas.getContext('2d')!;
      let W = 0, H = 0;

      // ── Resize ──────────────────────────────────────────────────────
      function resize() {
        const dpr = window.devicePixelRatio || 1;
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width  = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width  = `${W}px`;
        canvas.style.height = `${H}px`;
        ctx.scale(dpr, dpr);
      }

      // ── GSAP Timeline ───────────────────────────────────────────────
      // end: '+=200%' — 2× viewport height. Shorter than CinematicScroll
      // because this is a visual bridge, not a full narrative experience.
      let tlInstance: ReturnType<typeof gsap.timeline>;

      tlInstance = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=200%',
          pin: true,
          anticipatePin: 1,
          scrub: 1.2,
          onUpdate: (self: { progress: number }) => {
            progRef.current = self.progress;
            if (barRef.current) {
              barRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      gsap.set([t1.current, t2.current, t3.current], { opacity: 0, y: 44 });

      // Timeline: 100 units. Text peaks at ~25%, ~50%, ~75% of scroll.
      tlInstance
        .to(t1.current!, { opacity: 1, y: 0,   duration: 7 }, 14)
        .to(t1.current!, { opacity: 0, y: -28,  duration: 6 }, 30)
        .to(t2.current!, { opacity: 1, y: 0,   duration: 7 }, 43)
        .to(t2.current!, { opacity: 0, y: -28,  duration: 6 }, 59)
        .to(t3.current!, { opacity: 1, y: 0,   duration: 7 }, 68)
        .to(t3.current!, { opacity: 0, y: -28,  duration: 6 }, 84)
        .to({}, { duration: 1 }, 99); // anchor total = 100

      // ── Render loop ─────────────────────────────────────────────────
      let time = 0;
      let lastTs = 0;

      function render(ts: number) {
        const dt = Math.min((ts - lastTs) / 1000, 0.05);
        lastTs = ts;
        time += dt;

        const p = progRef.current;

        // Phase drivers ─ all independent so they can overlap at edges
        // pGalaxy:   galaxy atmosphere visible (1 at p=0, fades by p=0.45)
        const pGalaxy   = 1 - easeIO(clamp(p / 0.45, 0, 1));
        // pCollapse: stars spiral inward (starts p=0.32, ends p=0.75)
        const pCollapse = easeIO(clamp((p - 0.32) / 0.43, 0, 1));
        // pBurst:    singularity flash at the moment of full collapse (p=0.73–0.82)
        const pBurst    = easeOut3(clamp((p - 0.73) / 0.09, 0, 1)) *
                          (1 - easeIn2(clamp((p - 0.80) / 0.06, 0, 1)));
        // pDissolve: fade entire canvas to #080707 (p=0.78→1.0)
        const pDissolve = easeIO(clamp((p - 0.78) / 0.22, 0, 1));

        // ── Background ────────────────────────────────────────────────
        // During spiral collapse, use semi-transparent fill instead of
        // clear to create ghost trails — stars leave glowing vapor arcs
        if (pCollapse > 0.04 && pCollapse < 0.92) {
          // Trail intensity: lighter during active spin for dramatic arcs
          const trailAlpha = lerp(0.22, 0.14, pCollapse);
          ctx.fillStyle = `rgba(8,7,7,${trailAlpha})`;
        } else {
          ctx.fillStyle = '#080707';
        }
        ctx.fillRect(0, 0, W, H);

        // ── Nebula glow ────────────────────────────────────────────────
        // Starts near the TOP of the section at p=0, matching where the
        // hero's orange glow exits. Drifts to center as scroll progresses.
        const nebulaA = pGalaxy * 0.48 + pCollapse * 0.16 * (1 - pBurst);
        if (nebulaA > 0.005) {
          const nebulaY = H * lerp(0.18, 0.5, Math.min(p * 2.2, 1));
          const nebulaR = Math.min(W, H) * lerp(0.85, 0.65, pCollapse);
          const gr = ctx.createRadialGradient(W * 0.5, nebulaY, 0, W * 0.5, nebulaY, nebulaR);
          gr.addColorStop(0,    `rgba(232, 88, 24, ${nebulaA})`);
          gr.addColorStop(0.22, `rgba(200, 55, 18, ${nebulaA * 0.65})`);
          gr.addColorStop(0.55, `rgba(120, 28,  8, ${nebulaA * 0.28})`);
          gr.addColorStop(1,    'rgba(8,7,7,0)');
          ctx.fillStyle = gr;
          ctx.fillRect(0, 0, W, H);
        }

        // ── Singularity burst ─────────────────────────────────────────
        // A brief radial flash as all stars converge — "white hole" moment
        if (pBurst > 0.01) {
          const bA = pBurst * (1 - pDissolve) * 0.9;
          const bR = Math.min(W, H) * 0.5 * pBurst;
          const br = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, bR);
          br.addColorStop(0,    `rgba(255, 230, 190, ${bA})`);
          br.addColorStop(0.15, `rgba(240, 120,  40, ${bA * 0.75})`);
          br.addColorStop(0.45, `rgba(200,  60,  20, ${bA * 0.35})`);
          br.addColorStop(1,    'rgba(8,7,7,0)');
          ctx.fillStyle = br;
          ctx.fillRect(0, 0, W, H);
        }

        // ── Stars ─────────────────────────────────────────────────────
        const stars = starsRef.current;

        stars.forEach((star) => {
          const twinkle = 0.70 + 0.30 * Math.sin(time * (1.1 + star.depth * 0.9) + star.twinkle);

          let x: number, y: number;
          let alpha: number, radius: number;
          let hue: number, sat: number, lum: number;

          if (pCollapse > 0) {
            // ── Spiral collapse phase ──────────────────────────────
            // Each star spins inward: angle advances, radius shrinks.
            // The combination creates an organic inward vortex, not a
            // straight-line convergence — much more cinematic.
            const sp = easeIO(pCollapse);
            const spiralAngle = star.polarAngle + sp * Math.PI * 2.8;
            const spiralDist  = star.polarDist * (1 - sp);

            x = W * 0.5 + Math.cos(spiralAngle) * spiralDist * W;
            y = H * 0.5 + Math.sin(spiralAngle) * spiralDist * H;

            // Color heats up as it approaches center — orange→yellow→white
            hue    = lerp(star.hue, 45, sp);
            sat    = Math.round(lerp(85, 18, sp));
            lum    = Math.round(lerp(56, 97, sp));
            alpha  = (1 - sp * 0.88) * (1 - pDissolve * 1.3);
            radius = star.size * lerp(1, 0.25, sp);

          } else {
            // ── Galaxy drift phase ─────────────────────────────────
            // Slow rightward drift with depth-based parallax:
            // near stars drift faster, creating a 3D parallax field
            const drift     = time * 0.010 * (0.2 + star.depth * 0.9);
            const nx        = ((star.nx + drift) % 1 + 1) % 1;
            const parallaxX = (star.depth - 0.5) * pGalaxy * W * 0.04;

            x      = nx * W + parallaxX;
            y      = star.ny * H;
            hue    = star.hue;
            sat    = 82;
            lum    = Math.round(lerp(45, 85, star.depth));
            alpha  = twinkle * (0.40 + star.depth * 0.60) * (pGalaxy * 0.75 + 0.25);
            radius = star.size * (0.50 + star.depth * 0.70);
          }

          // Glow for foreground stars
          if (star.depth > 0.5 && pCollapse < 0.72) {
            ctx.shadowBlur  = (6 + star.depth * 16) * (1 - pCollapse);
            ctx.shadowColor = `hsl(${star.hue}, 85%, 62%)`;
          }

          const a = Math.min(1, Math.max(0, alpha));
          if (a < 0.008 || radius < 0.1) {
            ctx.shadowBlur = 0;
            return;
          }

          ctx.beginPath();
          ctx.arc(x, y, Math.max(0.3, radius), 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${hue},${sat}%,${lum}%,${a})`;
          ctx.fill();
          ctx.shadowBlur = 0;
        });

        // ── Final dissolve ───────────────────────────────────────────
        // Fades everything cleanly to #080707 — the color of all
        // subsequent sections — creating a seamless page handoff.
        if (pDissolve > 0) {
          ctx.fillStyle = `rgba(8,7,7,${pDissolve})`;
          ctx.fillRect(0, 0, W, H);
        }

        rafRef.current = requestAnimationFrame(render);
      }

      resize();
      window.addEventListener('resize', resize);
      rafRef.current = requestAnimationFrame(render);

      teardown = () => {
        window.removeEventListener('resize', resize);
        cancelAnimationFrame(rafRef.current);
        // Kill only this timeline's ScrollTrigger, not others
        (tlInstance as any)?.scrollTrigger?.kill();
        tlInstance?.kill();
      };
    });

    return () => teardown();
  }, []);

  // ─── Text stages ──────────────────────────────────────────────────
  const STAGES = [
    {
      ref: t1,
      tag: '01 / ORIGIN',
      headline: 'Everything you see\nstarted as chaos.',
    },
    {
      ref: t2,
      tag: '02 / SIGNAL',
      headline: 'Order emerges from noise —\nwhen you know how to look.',
    },
    {
      ref: t3,
      tag: '03 / INTELLIGENCE',
      headline: 'This is what AI sees\nin your business.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      style={{ position: 'relative', height: '100vh', overflow: 'hidden', background: '#080707' }}
    >
      {/* Canvas — all star rendering is here */}
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Hero spill — orange glow bleeds in from above, matching the hero's exit color */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          height: '35%', pointerEvents: 'none',
          background: 'linear-gradient(to bottom, rgba(232,71,44,0.18) 0%, rgba(180,40,16,0.08) 40%, transparent 100%)',
        }}
      />

      {/* Side + bottom vignette only — top is intentionally open for the spill */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `
            linear-gradient(to right,  rgba(8,7,7,0.72) 0%, transparent 18%, transparent 82%, rgba(8,7,7,0.72) 100%),
            linear-gradient(to top,    rgba(8,7,7,0.65) 0%, transparent 28%)
          `,
        }}
      />

      {/* Three text stages — GSAP fades each in/out via timeline */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
      }}>
        {STAGES.map(({ ref, tag, headline }) => (
          <div
            key={tag}
            ref={ref}
            style={{ position: 'absolute', textAlign: 'center', maxWidth: 700, padding: '0 28px' }}
          >
            <p style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: '#E8472C',
              marginBottom: 20,
            }}>
              {tag}
            </p>
            <h2 style={{
              fontFamily: 'var(--font-head)',
              fontSize: 'clamp(28px, 4.5vw, 58px)',
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.08,
              letterSpacing: '-1.5px',
              whiteSpace: 'pre-line',
            }}>
              {headline}
            </h2>
          </div>
        ))}
      </div>

      {/* Scroll cue */}
      <div style={{
        position: 'absolute', bottom: 40, left: '50%',
        transform: 'translateX(-50%)', textAlign: 'center', pointerEvents: 'none',
      }}>
        <p style={{
          fontFamily: 'var(--font-mono)', fontSize: 10,
          letterSpacing: '2px', textTransform: 'uppercase',
          color: 'rgba(244,241,235,0.28)', marginBottom: 10,
        }}>
          Scroll to explore
        </p>
        <div style={{
          width: 1, height: 36,
          background: 'linear-gradient(to bottom, rgba(232,71,44,0.7), transparent)',
          margin: '0 auto',
        }} />
      </div>

      {/* Scrub progress bar — driven via ref, zero React re-renders */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 2, background: 'rgba(255,255,255,0.05)',
      }}>
        <div
          ref={barRef}
          style={{
            height: '100%',
            background: 'linear-gradient(to right, #E8472C, #f5843a)',
            transformOrigin: 'left',
            transform: 'scaleX(0)',
            willChange: 'transform',
          }}
        />
      </div>
    </section>
  );
}
