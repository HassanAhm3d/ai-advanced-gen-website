/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MagneticButton from './ui/MagneticButton';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const links = [
    { href: '#services', label: 'Services' },
    { href: '#process', label: 'Process' },
    { href: '#results', label: 'Results' },
    { href: '#contact', label: 'Contact' },
  ];

  const navStyle = {
    backgroundColor: scrolled ? 'rgba(250,249,246,0.92)' : 'rgba(250,249,246,0)',
    borderBottom: scrolled ? '1px solid rgba(24,39,66,0.08)' : '1px solid transparent',
    backdropFilter: scrolled ? 'blur(16px)' : 'blur(0px)',
    WebkitBackdropFilter: scrolled ? 'blur(16px)' : 'blur(0px)',
    transition: 'background-color 0.3s, border-bottom 0.3s, backdrop-filter 0.3s',
  };

  return (
    <>
      <nav style={navStyle}>
        <div className="container">
          <div className="nav-inner">
            <div className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src="/logo.jpg"
                alt="AI Advanced Gen"
                width={38}
                height={38}
                style={{ height: 'clamp(28px, 5vw, 38px)', width: 'clamp(28px, 5vw, 38px)', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
              />
              <span>
                AI Advanced Gen<span className="nav-logo-dot">.</span>
              </span>
            </div>
            <div className="nav-right">
              <div className="nav-links">
                {links.map((l) => (
                  <a key={l.href} href={l.href}>
                    {l.label}
                  </a>
                ))}
              </div>
              <MagneticButton href="#contact" className="nav-cta">
                Start a Project
              </MagneticButton>
            </div>
            <button
              className="nav-hamburger"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {links.map((l, i) => (
              <motion.a
                key={l.href}
                href={l.href}
                initial={{ opacity: 0, y: 24 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { delay: i * 0.07, duration: 0.45, ease: EASE },
                }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawerOpen(false)}
              >
                {l.label}
              </motion.a>
            ))}
            <button
              className="mobile-drawer-close"
              onClick={() => setDrawerOpen(false)}
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
