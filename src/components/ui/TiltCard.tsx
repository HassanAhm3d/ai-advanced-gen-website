/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { useMotionValue, useSpring, motion } from 'framer-motion';
import { ReactNode, CSSProperties, useRef } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  [key: string]: unknown;
}

export default function TiltCard({ children, className, style, ...rest }: TiltCardProps) {
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const sX = useSpring(rotX, { stiffness: 280, damping: 24 });
  const sY = useSpring(rotY, { stiffness: 280, damping: 24 });

  const rectRef = useRef<DOMRect | null>(null);

  const onEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rectRef.current) rectRef.current = e.currentTarget.getBoundingClientRect();
    const rect = rectRef.current;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rotX.set(-y * 13);
    rotY.set(x * 13);
  };
  const onLeave = () => {
    rectRef.current = null;
    rotX.set(0);
    rotY.set(0);
  };

  return (
    <motion.div
      className={className}
      style={{ ...style, rotateX: sX, rotateY: sY, transformPerspective: 900, transformStyle: 'preserve-3d' }}
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
