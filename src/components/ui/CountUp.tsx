/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { useState, useEffect, useRef } from 'react';
import { useMotionValue, useInView, animate } from 'framer-motion';

interface CountUpProps {
  target: number;
  suffix: string;
}

export default function CountUp({ target, suffix }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (!isInView) return;
    const ctrl = animate(count, target, {
      duration: 1.9,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.floor(v).toLocaleString()),
    });
    return () => ctrl && ctrl.stop();
  }, [isInView, target, count]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}
