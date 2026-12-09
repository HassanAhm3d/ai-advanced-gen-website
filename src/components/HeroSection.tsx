/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

// ─── Constants ────────────────────────────────────────────────────────────────
const EASE = [0.22, 1, 0.36, 1] as const;
// Phones can't sustain the desktop particle count: every frame rewrites the
// whole position buffer on the CPU, which made scrolling visibly choppy on
// mobile. Fewer, slightly larger points there keep the same visual density.
const DESKTOP_N = 8000;
const MOBILE_N  = 3000;

// ─── Math ─────────────────────────────────────────────────────────────────────
const lerp   = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp  = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const easeIO = (t: number) => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;

export default function HeroSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef   = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progRef    = useRef(0);
  const t1         = useRef<HTMLDivElement>(null);
  const t2         = useRef<HTMLDivElement>(null);
  const t3         = useRef<HTMLDivElement>(null);

  useEffect(() => {

    let cancelled = false;
    let teardown  = () => {};

    (async () => {
      const THREE             = await import('three');
      const { gsap }          = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');

      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);

      const mount = mountRef.current!;

      const isMobile = window.innerWidth < 768;
      const N = isMobile ? MOBILE_N : DESKTOP_N;

      // ── Renderer ────────────────────────────────────────────────────
      const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
      // Phone screens pack 3x pixels; rendering at full density triples the
      // fill cost for no visible gain on a moving particle field.
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0xFAF9F6, 1);
      mount.appendChild(renderer.domElement);

      // ── Scene + Camera ───────────────────────────────────────────────
      const scene  = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 3000);
      camera.position.set(0, 120, 350);
      camera.lookAt(0, 0, 0);

      // ── Position buffers (one per state) ────────────────────────────
      const posGalaxy  = new Float32Array(N * 3);
      const posSphere  = new Float32Array(N * 3);
      const posLand    = new Float32Array(N * 3);
      const posCurrent = new Float32Array(N * 3);
      const colors     = new Float32Array(N * 3);

      // ─── State A: 3-arm Spiral Galaxy ──────────────────────────────
      for (let i = 0; i < N; i++) {
        const arm  = i % 3;
        const frac = Math.random();
        const r    = Math.pow(frac, 0.52) * 195 + 2;
        const theta = (arm / 3) * Math.PI * 2 + frac * Math.PI * 7 + (Math.random() - 0.5) * 0.85;
        const jit  = r * 0.09;

        posGalaxy[i*3]   = Math.cos(theta) * r + (Math.random() - 0.5) * jit;
        posGalaxy[i*3+1] = (Math.random() - 0.5) * 22 * (1 - frac * 0.65);
        posGalaxy[i*3+2] = Math.sin(theta) * r + (Math.random() - 0.5) * jit;

        // Color gradient: rich gold core to deep bronze rim — ink-on-paper
        // (normal blending on the light ground; additive would wash out)
        const t = r / 195;
        colors[i*3]   = lerp(0.85, 0.28, t);
        colors[i*3+1] = lerp(0.68, 0.20, t);
        colors[i*3+2] = lerp(0.25, 0.08, t);
      }

      // ─── State B: Fibonacci Sphere ──────────────────────────────────
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const yN = 1 - (i / (N - 1)) * 2;
        const rN = Math.sqrt(Math.max(0, 1 - yN * yN));
        const theta = golden * i;
        posSphere[i*3]   = Math.cos(theta) * rN * 118;
        posSphere[i*3+1] = yN * 118;
        posSphere[i*3+2] = Math.sin(theta) * rN * 118;
      }

      // ─── State C: Undulating Landscape Grid ─────────────────────────
      const cols = Math.ceil(Math.sqrt(N * 2));
      const rows = Math.ceil(N / cols);
      for (let i = 0; i < N; i++) {
        const col  = i % cols;
        const row  = Math.floor(i / cols);
        const x    = (col / (cols - 1) - 0.5) * 660;
        const z    = (row / (rows - 1) - 0.5) * 660;
        const wave = Math.sin(x * 0.020) * Math.cos(z * 0.020) * 40;
        posLand[i*3]   = x;
        posLand[i*3+1] = wave - 55;
        posLand[i*3+2] = z;
      }

      posCurrent.set(posGalaxy);

      // ── Three.js Points ──────────────────────────────────────────────
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(posCurrent, 3));
      geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));

      const baseSize = isMobile ? 3.0 : 2.2;
      const mat = new THREE.PointsMaterial({
        size:            baseSize,
        sizeAttenuation: true,
        vertexColors:    true,
        transparent:     true,
        opacity:         0.88,
        depthWrite:      false,
        blending:        THREE.NormalBlending,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      // ── GSAP Timeline + ScrollTrigger ────────────────────────────────
      let tlInstance: ReturnType<typeof gsap.timeline>;

      tlInstance = gsap.timeline({
        scrollTrigger: {
          // trigger is the statically-sized wrapper (height reserved synchronously
          // in CSS from first paint) so scroll distance is correct immediately —
          // no dynamically-inserted pin spacer, no race with the async THREE/GSAP
          // import. Visual pinning is handled by `position: sticky` in the JSX.
          trigger: wrapperRef.current!,
          start:   'top top',
          end:     'bottom bottom',
          scrub:   1.5,
          onUpdate: (self: { progress: number }) => {
            progRef.current = self.progress;
          },
        },
      });

      if (contentRef.current) {
        tlInstance.to(contentRef.current, { opacity: 0, y: -48, duration: 10 }, 5);
      }

      // Guard against null refs (can happen if component unmounts during async init)
      if (t1.current) gsap.set(t1.current, { opacity: 0, y: 44 });
      if (t2.current) gsap.set(t2.current, { opacity: 0, y: 44 });
      if (t3.current) gsap.set(t3.current, { opacity: 0, y: 44 });

      if (t1.current) {
        tlInstance
          .to(t1.current, { opacity: 1, y: 0,  duration: 7 }, 14)
          .to(t1.current, { opacity: 0, y: -28, duration: 6 }, 30);
      }
      if (t2.current) {
        tlInstance
          .to(t2.current, { opacity: 1, y: 0,  duration: 7 }, 43)
          .to(t2.current, { opacity: 0, y: -28, duration: 6 }, 59);
      }
      if (t3.current) {
        tlInstance
          .to(t3.current, { opacity: 1, y: 0,  duration: 7 }, 68)
          .to(t3.current, { opacity: 0, y: -28, duration: 6 }, 84);
      }

      tlInstance.to({}, { duration: 1 }, 99);

      // ── Resize ───────────────────────────────────────────────────────
      function onResize() {
        const W = window.innerWidth, H = window.innerHeight;
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
        renderer.setSize(W, H);
      }
      window.addEventListener('resize', onResize);

      // ── Render loop ──────────────────────────────────────────────────
      let time  = 0;
      let rafId = 0;
      let inView = true;

      // Camera anchor states — matched at phase boundaries for seamless transitions
      const CAM = {
        galaxy: { y: 120, z: 350, fov: 60 },
        sphere: { y:   0, z: -80, fov: 72 },
        land:   { y: 300, z:  70, fov: 55 },
      };

      function animate() {
        // Pause all per-frame work while the hero is off-screen or the tab is
        // hidden — the animation is purely progress-driven (progRef), so
        // resuming recomputes the exact frame with no visible difference.
        if (!inView || document.hidden) { rafId = 0; return; }

        time += 0.016;
        const p = progRef.current;

        // Phase drivers — overlap slightly so morphs are seamless
        const pFly    = easeIO(clamp( p / 0.30, 0, 1));          // 0 → 30%
        const pSphere = easeIO(clamp((p - 0.26) / 0.40, 0, 1));  // 26 → 66%
        const pLand   = easeIO(clamp((p - 0.65) / 0.35, 0, 1));  // 65 → 100%

        // ── Camera ──────────────────────────────────────────────────
        if (pLand > 0) {
          camera.position.y = lerp(CAM.sphere.y, CAM.land.y, pLand);
          camera.position.z = lerp(CAM.sphere.z, CAM.land.z, pLand);
          camera.fov         = lerp(CAM.sphere.fov, CAM.land.fov, pLand);
        } else {
          camera.position.y  = lerp(CAM.galaxy.y, CAM.sphere.y, pFly);
          camera.position.z  = lerp(CAM.galaxy.z, CAM.sphere.z, pFly);
          // FOV bulges mid-flight for the "rush" feel then settles
          const drama        = Math.sin(pFly * Math.PI) * 36;
          camera.fov         = lerp(CAM.galaxy.fov, CAM.sphere.fov, pFly) + drama;
        }

        // Idle galaxy ambient spin before scrolling
        if (pFly < 0.04) {
          points.rotation.y += 0.0005;
        }

        // Sphere rotation winds up after formation, stops before landscape break
        if (pSphere > 0.35 && pLand < 0.25) {
          const spin = Math.min(1, (pSphere - 0.35) / 0.3) * (1 - pLand * 4);
          points.rotation.y += 0.005 * Math.max(0, spin);
          points.rotation.x += 0.0012 * Math.max(0, spin);
        }

        camera.lookAt(0, pLand > 0 ? -55 : 0, 0);
        camera.updateProjectionMatrix();

        // ── Particle positions ────────────────────────────────────
        const posAttr = geo.attributes.position as import('three').BufferAttribute;
        const arr     = posAttr.array as Float32Array;

        for (let i = 0; i < N; i++) {
          const i3 = i * 3;
          let x: number, y: number, z: number;

          if (pLand > 0) {
            const lx   = posLand[i3];
            const lz   = posLand[i3 + 2];
            const wave = Math.sin(lx * 0.020 + time * 0.32) * Math.cos(lz * 0.020 + time * 0.25) * 40;
            x = lerp(posSphere[i3],     lx,        pLand);
            y = lerp(posSphere[i3 + 1], wave - 55, pLand);
            z = lerp(posSphere[i3 + 2], lz,        pLand);
          } else if (pSphere > 0) {
            x = lerp(posGalaxy[i3],     posSphere[i3],     pSphere);
            y = lerp(posGalaxy[i3 + 1], posSphere[i3 + 1], pSphere);
            z = lerp(posGalaxy[i3 + 2], posSphere[i3 + 2], pSphere);
          } else {
            x = posGalaxy[i3];
            y = posGalaxy[i3 + 1];
            z = posGalaxy[i3 + 2];
          }

          arr[i3]     = x;
          arr[i3 + 1] = y;
          arr[i3 + 2] = z;
        }

        posAttr.needsUpdate = true;

        // Particle size swells mid fly-through, softens in landscape
        const flyBulge = Math.sin(pFly * Math.PI);
        mat.size    = lerp(baseSize, 6.5, flyBulge * 0.62) * lerp(1.0, 0.72, pLand);
        mat.opacity = lerp(0.88, 0.70, pLand) - flyBulge * 0.12;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }

      const resume = () => {
        if (inView && !document.hidden && rafId === 0) {
          rafId = requestAnimationFrame(animate);
        }
      };
      const io = new IntersectionObserver(
        ([entry]) => { inView = entry.isIntersecting; resume(); },
        { rootMargin: '100px' }
      );
      if (wrapperRef.current) io.observe(wrapperRef.current);
      const onVisibility = () => resume();
      document.addEventListener('visibilitychange', onVisibility);

      animate();

      teardown = () => {
        cancelAnimationFrame(rafId);
        io.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('resize', onResize);
        (tlInstance as any)?.scrollTrigger?.kill();
        tlInstance?.kill();
        renderer.dispose();
        geo.dispose();
        mat.dispose();
        if (renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      };
    })();

    return () => { cancelled = true; teardown(); };
  }, []);

  const words = ['AI', 'Systems', 'That', 'Run', 'Your', 'Business.'];

  // ── Desktop hero — full Three.js + GSAP cinematic experience ────────────────
  // Outer wrapper reserves the full scroll-through height (100vh view + 240vh
  // scrub distance = 340vh) synchronously in static CSS from first paint —
  // this is what used to be inserted late/dynamically by GSAP's pin spacer.
  // The inner <section> is `position: sticky` so it visually pins exactly as
  // before, with identical layout/behavior, just without the load-timing race.
  return (
    <div ref={wrapperRef} style={{ position: 'relative', height: '340vh' }}>
    <section style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: '#FAF9F6' }}>

      {/* Three.js canvas mounts here */}
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Vignette keeps text readable over dense particle core */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
          background: 'radial-gradient(ellipse at 65% 50%, transparent 30%, rgba(250,249,246,0.62) 100%)',
        }}
      />

      {/* Hero content — fades as camera flies in */}
      <div
        ref={contentRef}
        style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', alignItems: 'center', pointerEvents: 'none' }}
      >
        <div className="container">
          <motion.div
            style={{ maxWidth: 680 }}
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          >
            <motion.div
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                fontFamily: 'var(--font-mono)', fontSize: 11,
                color: 'var(--live)', textTransform: 'uppercase',
                letterSpacing: '1.5px', marginBottom: 28,
              }}
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.7, ease: EASE } } }}
            >
              <span style={{
                display: 'inline-block', width: 7, height: 7,
                borderRadius: '50%', background: 'var(--live)',
                animation: 'live-pulse 2s ease-in-out infinite',
              }} />
              LIVE SYSTEMS ACTIVE
            </motion.div>

            <motion.h1
              style={{
                fontFamily: 'var(--font-head)',
                fontSize: 'clamp(48px, 7vw, 100px)',
                fontWeight: 700, lineHeight: 1.02,
                letterSpacing: '-2px', marginBottom: 28,
                perspective: '1100px',
                background: 'linear-gradient(110deg, #182742 0%, #182742 38%, #D4AF37 50%, #B8973F 58%, #182742 70%, #182742 100%)',
                backgroundSize: '250% 250%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                animation: 'shimmer 5s ease infinite',
              }}
              variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
            >
              {words.map((w, i) => (
                <motion.span
                  key={i}
                  style={{ display: 'inline-block', marginRight: '0.22em', transformOrigin: 'center bottom' }}
                  variants={{
                    hidden:  { opacity: 0, y: 56, rotateX: -22 },
                    visible: { opacity: 1, y: 0,  rotateX: 0, transition: { duration: 0.9, ease: EASE } },
                  }}
                >
                  {w}
                </motion.span>
              ))}
            </motion.h1>

            <motion.p
              style={{ fontSize: 'clamp(15px, 1.4vw, 17px)', color: 'var(--text-2)', lineHeight: 1.75, maxWidth: 520, marginBottom: 40 }}
              variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}
            >
              From intelligent websites to autonomous agent pipelines — AI Advanced Gen
              builds your complete AI system for ambitious businesses worldwide.
            </motion.p>

            <motion.div
              style={{ display: 'flex', gap: 14, flexWrap: 'wrap', pointerEvents: 'auto' }}
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}
            >
              <motion.a
                href="#contact"
                className="btn-accent"
                whileHover={{ y: -2, boxShadow: '0 12px 32px rgba(184,151,63,0.35)' }}
                transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              >
                Start a Project →
              </motion.a>
              <motion.a
                href="#services"
                className="btn-ghost"
                whileHover={{ background: 'rgba(24,39,66,0.05)', borderColor: 'rgba(24,39,66,0.30)' }}
                transition={{ duration: 0.18 }}
              >
                See Our Services ↓
              </motion.a>
            </motion.div>
          </motion.div>
        </div>
      </div>
      {/* Narrative text stages — timed to each particle phase */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 10 }}>
        {([
          { ref: t1, tag: '01 / ORIGIN',        head: 'Everything you see\nstarted as chaos.' },
          { ref: t2, tag: '02 / SIGNAL',         head: 'Order emerges from noise —\nwhen you know how to look.' },
          { ref: t3, tag: '03 / INTELLIGENCE',   head: 'This is what AI sees\nin your business.' },
        ] as { ref: React.RefObject<HTMLDivElement | null>; tag: string; head: string }[]).map(({ ref, tag, head }) => (
          <div
            key={tag}
            ref={ref}
            style={{ position: 'absolute', textAlign: 'center', maxWidth: 700, padding: '0 28px', opacity: 0 }}
          >
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: '#8A6D28', marginBottom: 20 }}>
              {tag}
            </p>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(28px, 4.5vw, 58px)', fontWeight: 700, color: '#182742', lineHeight: 1.08, letterSpacing: '-1px', whiteSpace: 'pre-line' }}>
              {head}
            </h2>
          </div>
        ))}
      </div>

    </section>
    </div>
  );
}
