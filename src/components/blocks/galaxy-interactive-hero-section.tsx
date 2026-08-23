'use client';

import React, { Suspense, lazy, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const Spline = lazy(() => import('@splinetool/react-spline'));

const EASE = [0.22, 1, 0.36, 1] as const;

function HeroSplineBackground() {
  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100vh',
      pointerEvents: 'auto',
      overflow: 'hidden',
    }}>
      <Suspense fallback={
        <div style={{
          width: '100%', height: '100vh',
          background: 'radial-gradient(ellipse at 60% 40%, rgba(232,71,44,0.15) 0%, rgba(8,7,7,1) 65%)',
        }} />
      }>
        <Spline
          scene="https://prod.spline.design/us3ALejTXl6usHZ7/scene.splinecode"
          style={{
            width: '100%', height: '100vh', pointerEvents: 'auto',
            filter: 'sepia(1) saturate(4) hue-rotate(340deg) brightness(0.9)',
          }}
        />
      </Suspense>

      {/* Edge fade gradients so Spline blends into the page */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: '100%', height: '100vh',
        background: `
          linear-gradient(to right, rgba(8,7,7,0.85) 0%, transparent 28%, transparent 72%, rgba(8,7,7,0.85) 100%),
          linear-gradient(to bottom, rgba(8,7,7,0.4) 0%, transparent 30%, transparent 55%, rgba(8,7,7,0.72) 82%, rgba(8,7,7,0.88) 100%)
        `,
        pointerEvents: 'none',
      }} />
    </div>
  );
}

function HeroContent() {
  const words = ['AI', 'Systems', 'That', 'Run', 'Your', 'Business.'];

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 10,
      display: 'flex',
      alignItems: 'center',
      pointerEvents: 'none',
    }}>
      <div className="container">
        <motion.div
          style={{ maxWidth: 680 }}
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        >
          {/* Overline */}
          <motion.div
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              fontFamily: 'var(--font-mono)', fontSize: 11,
              color: 'var(--live)', textTransform: 'uppercase',
              letterSpacing: '1.5px', marginBottom: 28,
            }}
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { duration: 0.7, ease: EASE } },
            }}
          >
            <span style={{
              display: 'inline-block', width: 7, height: 7,
              borderRadius: '50%', background: 'var(--live)',
              animation: 'live-pulse 2s ease-in-out infinite',
            }} />
            LIVE SYSTEMS ACTIVE
          </motion.div>

          {/* Headline */}
          <motion.h1
            style={{
              fontFamily: 'var(--font-head)',
              fontSize: 'clamp(48px, 7vw, 100px)',
              fontWeight: 700, lineHeight: 1.02,
              letterSpacing: '-3px', marginBottom: 28,
              perspective: '1100px',
              background: 'linear-gradient(110deg, #fff 0%, #fff 38%, #ff6b45 50%, #e8472c 58%, #fff 70%, #fff 100%)',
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
                  hidden: { opacity: 0, y: 56, rotateX: -22 },
                  visible: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.9, ease: EASE } },
                }}
              >
                {w}
              </motion.span>
            ))}
          </motion.h1>

          {/* Sub */}
          <motion.p
            style={{
              fontSize: 'clamp(15px, 1.4vw, 17px)',
              color: 'rgba(244,241,235,0.72)',
              lineHeight: 1.75, maxWidth: 520, marginBottom: 40,
            }}
            variants={{
              hidden: { opacity: 0, y: 24 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
            }}
          >
            From intelligent websites to autonomous agent pipelines — AI Advanced Gen
            builds your complete AI system for ambitious businesses worldwide.
          </motion.p>

          {/* CTAs — pointerEvents re-enabled for buttons */}
          <motion.div
            style={{ display: 'flex', gap: 14, flexWrap: 'wrap', pointerEvents: 'auto' }}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
            }}
          >
            <motion.a
              href="#contact"
              className="btn-accent"
              whileHover={{ y: -2, boxShadow: '0 12px 32px rgba(232,71,44,0.4)' }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            >
              Start a Project →
            </motion.a>
            <motion.a
              href="#services"
              className="btn-ghost"
              whileHover={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.26)' }}
              transition={{ duration: 0.18 }}
            >
              See Our Services ↓
            </motion.a>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default function GalaxyInteractiveHeroSection() {
  return (
    <section style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      {/* Interactive 3D Spline background */}
      <HeroSplineBackground />

      {/* Text content layered on top */}
      <HeroContent />
    </section>
  );
}
