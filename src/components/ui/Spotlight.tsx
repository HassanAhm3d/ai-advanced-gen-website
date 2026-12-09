/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { useEffect, useRef } from 'react';

const gradient = (x: number, y: number) =>
  `radial-gradient(700px circle at ${x}px ${y}px, rgba(184,151,63,0.06), rgba(122,94,32,0.03) 40%, transparent 65%)`;

export default function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let x = -1000;
    let y = -1000;
    let rafId: number | null = null;

    const move = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (rafId !== null) return; // at most one pending frame
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (ref.current) ref.current.style.background = gradient(x, y);
      });
    };

    window.addEventListener('mousemove', move, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', move);
    };
  }, []);

  return <div ref={ref} className="spotlight" style={{ background: gradient(-1000, -1000) }} />;
}
