/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { useMotionValue, useSpring, motion } from 'framer-motion';
import { ReactNode, CSSProperties, useRef } from 'react';

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export default function MagneticButton({ children, href, className, style, onClick, type }: MagneticButtonProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 20 });
  const sy = useSpring(y, { stiffness: 260, damping: 20 });
  const ref = useRef<HTMLDivElement>(null);

  const rectRef = useRef<DOMRect | null>(null);

  const onEnter = () => {
    const el = ref.current;
    if (el) rectRef.current = el.getBoundingClientRect();
  };
  const onMove = (e: React.MouseEvent) => {
    if (!rectRef.current) {
      const el = ref.current;
      if (!el) return;
      rectRef.current = el.getBoundingClientRect();
    }
    const rect = rectRef.current;
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.35);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.35);
  };
  const onLeave = () => {
    rectRef.current = null;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy, display: 'inline-block' }}
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {href ? (
        <a href={href} className={className} style={style} onClick={onClick}>
          {children}
        </a>
      ) : (
        <button type={type} className={className} style={style} onClick={onClick}>
          {children}
        </button>
      )}
    </motion.div>
  );
}
