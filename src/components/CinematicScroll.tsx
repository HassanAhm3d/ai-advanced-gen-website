'use client';

import { useEffect, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────
interface Particle {
  ax: number; ay: number;   // state A — chaos (random scatter)
  bx: number; by: number;   // state B — vortex (Archimedean spiral)
  cx: number; cy: number;   // state C — neural (grid lattice)
  dvx: number; dvy: number; // idle drift velocity
  size: number;
  hShift: number;           // per-particle hue variation
}

// ─── Constants ────────────────────────────────────────────────────────
const N = 260;

// ─── Math helpers ─────────────────────────────────────────────────────
const lerp  = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const cubicInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// ─── Particle builder ─────────────────────────────────────────────────
function buildParticles(W: number, H: number): Particle[] {
  const cx = W / 2;
  const cy = H / 2;
  const cols  = Math.ceil(Math.sqrt(N * (W / H)));
  const rows  = Math.ceil(N / cols);
  const padX  = W * 0.1;
  const padY  = H * 0.13;
  const stepX = (W - padX * 2) / Math.max(cols - 1, 1);
  const stepY = (H - padY * 2) / Math.max(rows - 1, 1);

  return Array.from({ length: N }, (_, i) => {
    const frac = i / N;
    // Spiral: 5 full turns, radius grows with index
    const θ = frac * Math.PI * 10;
    const r = 18 + frac * Math.min(W, H) * 0.38;

    return {
      ax: Math.random() * W,
      ay: Math.random() * H,
      bx: cx + Math.cos(θ) * r,
      by: cy + Math.sin(θ) * r,
      cx: padX + (i % cols) * stepX + (Math.random() - 0.5) * stepX * 0.22,
      cy: padY + Math.floor(i / cols) * stepY + (Math.random() - 0.5) * stepY * 0.22,
      dvx:   (Math.random() - 0.5) * 0.35,
      dvy:   (Math.random() - 0.5) * 0.35,
      size:  0.8 + Math.random() * 2.4,
      hShift:(Math.random() - 0.5) * 28,
    };
  });
}

// ─── Component ────────────────────────────────────────────────────────
export default function CinematicScroll() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const ptsRef     = useRef<Particle[]>([]);
  const progRef    = useRef(0);
  const rafRef     = useRef(0);
  const barRef     = useRef<HTMLDivElement>(null);
  const t1         = useRef<HTMLDivElement>(null);
  const t2         = useRef<HTMLDivElement>(null);
  const t3         = useRef<HTMLDivElement>(null);

  useEffect(() => {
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

      // ── Resize ────────────────────────────────────────────
      function resize() {
        const dpr = window.devicePixelRatio || 1;
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width  = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width  = `${W}px`;
        canvas.style.height = `${H}px`;
        // Canvas resize auto-resets transform — re-apply DPR scale
        ctx.scale(dpr, dpr);
        ptsRef.current = buildParticles(W, H);
      }

      // ── GSAP Timeline ─────────────────────────────────────
      // Timeline is 100 units wide. With scrub, scroll pos 0→1
      // maps directly to timeline progress 0→1.
      // Text placement targets: peak at ~25%, ~50%, ~75% scroll.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=300%',     // pin for 3× viewport height of scroll distance
          pin: true,
          anticipatePin: 1,
          scrub: 1.2,        // 1.2s lag — silky, never feels unresponsive
          onUpdate: (self: { progress: number }) => {
            progRef.current = self.progress;
            if (barRef.current) {
              barRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      gsap.set([t1.current, t2.current, t3.current], { opacity: 0, y: 44 });

      // Each to() position is in timeline units (0-100).
      // fade-in peak at position+7, fade-out done at position+6.
      tl.to(t1.current, { opacity: 1, y: 0,   duration: 7 }, 14)  // peaks at ~21 → 21%
        .to(t1.current, { opacity: 0, y: -28,  duration: 6 }, 30)  // out by 36%
        .to(t2.current, { opacity: 1, y: 0,   duration: 7 }, 43)  // peaks at ~50 → 50%
        .to(t2.current, { opacity: 0, y: -28,  duration: 6 }, 59)  // out by 65%
        .to(t3.current, { opacity: 1, y: 0,   duration: 7 }, 68)  // peaks at ~75 → 75%
        .to(t3.current, { opacity: 0, y: -28,  duration: 6 }, 84)  // out by 90%
        .to({}, { duration: 1 }, 99);                               // anchor total = 100

      // ── Render Loop ───────────────────────────────────────
      function render() {
        const p  = progRef.current;

        // Two-phase drivers, each eased independently
        const p1 = cubicInOut(clamp(p / 0.45, 0, 1));          // chaos → vortex
        const p2 = cubicInOut(clamp((p - 0.5) / 0.5, 0, 1));  // vortex → neural

        // ── Background with motion-blur trail ────────────
        // Low-alpha fill instead of clearRect = ghost trails
        ctx.fillStyle = p < 0.02 ? 'rgba(8,7,7,1)' : 'rgba(8,7,7,0.16)';
        ctx.fillRect(0, 0, W, H);

        const pts = ptsRef.current;

        // ── Neural connections (phase 2 only) ────────────
        // Skip every 2 particles → ~87 unique pairs, fast enough
        if (p2 > 0.15) {
          const connA   = clamp((p2 - 0.15) / 0.35, 0, 1);
          const thresh  = Math.min(W, H) * 0.105;
          ctx.lineWidth = 0.5;

          for (let i = 0; i < pts.length; i += 3) {
            const xi = lerp(pts[i].bx, pts[i].cx, p2);
            const yi = lerp(pts[i].by, pts[i].cy, p2);
            for (let j = i + 3; j < pts.length; j += 3) {
              const xj = lerp(pts[j].bx, pts[j].cx, p2);
              const yj = lerp(pts[j].by, pts[j].cy, p2);
              const d  = Math.hypot(xi - xj, yi - yj);
              if (d < thresh) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(232,71,44,${(1 - d / thresh) * connA * 0.5})`;
                ctx.moveTo(xi, yi);
                ctx.lineTo(xj, yj);
                ctx.stroke();
              }
            }
          }
        }

        // ── Particles ────────────────────────────────────
        pts.forEach((pt) => {
          // Idle drift in pure chaos
          if (p1 < 0.04) {
            pt.ax += pt.dvx; pt.ay += pt.dvy;
            if (pt.ax < 0 || pt.ax > W) pt.dvx *= -1;
            if (pt.ay < 0 || pt.ay > H) pt.dvy *= -1;
          }

          // Interpolate: A→B during p1, B→C during p2
          const x = p2 > 0 ? lerp(pt.bx, pt.cx, p2) : lerp(pt.ax, pt.bx, p1);
          const y = p2 > 0 ? lerp(pt.by, pt.cy, p2) : lerp(pt.ay, pt.by, p1);

          // Color: warm orange (#E8472C family) → cooler/brighter in neural state
          const hue  = 20 + pt.hShift + lerp(0, 14, p2);
          const sat  = Math.round(lerp(82, 55, p2));
          const lum  = Math.round(lerp(52, 78, p2));
          const alph = Math.min(1, 0.22 + 0.78 * Math.max(p1, p2 * 0.9 + 0.1));
          const rad  = pt.size * (1 + p2 * 0.38);

          // Glow only on large particles (performance guard)
          if (pt.size > 2.2) {
            ctx.shadowBlur  = lerp(4, 18, p2);
            ctx.shadowColor = `hsl(${hue},${sat}%,${lum}%)`;
          }

          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${hue},${sat}%,${lum}%,${alph})`;
          ctx.fill();

          if (pt.size > 2.2) ctx.shadowBlur = 0;
        });

        rafRef.current = requestAnimationFrame(render);
      }

      resize();
      window.addEventListener('resize', resize);
      rafRef.current = requestAnimationFrame(render);

      teardown = () => {
        window.removeEventListener('resize', resize);
        cancelAnimationFrame(rafRef.current);
        ScrollTrigger.getAll().forEach((t: { kill: () => void }) => t.kill());
      };
    });

    return () => teardown();
  }, []);

  // ─── Text stage data ────────────────────────────────────────────────
  const STAGES = [
    {
      ref: t1,
      tag: '01 / THE PROBLEM',
      headline: 'Your business generates\nthousands of signals every second.',
    },
    {
      ref: t2,
      tag: '02 / THE SHIFT',
      headline: "AI doesn't just process\nthe noise — it learns the patterns.",
    },
    {
      ref: t3,
      tag: '03 / THE RESULT',
      headline: 'We build the systems that turn\nsignal into your next advantage.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      style={{ position: 'relative', height: '100vh', overflow: 'hidden', background: '#080707' }}
    >
      {/* Canvas — all particle rendering happens here */}
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Cinematic vignette — darkens edges, focuses center */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse at 50% 50%, transparent 28%, rgba(8,7,7,0.78) 100%)',
        }}
      />

      {/* Three text stages — all stacked at center, GSAP fades each in/out */}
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

      {/* Scroll cue — visible only at the very start */}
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

      {/* Scrub progress bar — bottom edge, driven by ref (no re-renders) */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 2, background: 'rgba(255,255,255,0.06)',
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
