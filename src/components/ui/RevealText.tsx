/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

interface RevealTextProps {
  children: string;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  stagger?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p';
}

export default function RevealText({
  children,
  className,
  style,
  delay = 0,
  stagger = 0.07,
  as: Tag = 'h2',
}: RevealTextProps) {
  const words = children.split(' ');

  return (
    <Tag className={className} style={{ ...style, display: 'block' }}>
      <motion.span
        style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.28em', rowGap: 0 }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0 }}
        variants={{ visible: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      >
        {words.map((word, i) => (
          <span
            key={i}
            style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', lineHeight: 'inherit' }}
          >
            <motion.span
              style={{ display: 'inline-block' }}
              variants={{
                hidden: { y: '112%', opacity: 0 },
                visible: { y: 0, opacity: 1, transition: { duration: 0.75, ease: EASE } },
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
