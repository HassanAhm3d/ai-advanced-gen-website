/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function ProofStrip() {
  const signals = [
    { value: '$0', label: 'Discovery Call — Zero Risk' },
    { value: 'Global', label: 'Any Business, Anywhere' },
    { value: '100%', label: 'Custom-Built, No Templates' },
    { value: '~3', label: 'Weeks to Launch' },
  ];

  return (
    <div className="proof-strip">
      <div className="container">
        <div className="proof-grid">
          {signals.map((s, i) => (
            <motion.div
              key={i}
              className="proof-stat"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.65, ease: EASE }}
            >
              <span className="proof-number">{s.value}</span>
              <span className="proof-label">{s.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
