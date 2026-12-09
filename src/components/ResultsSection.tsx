/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { motion } from 'framer-motion';
import TiltCard from './ui/TiltCard';
import CountUp from './ui/CountUp';
import RevealText from './ui/RevealText';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function ResultsSection() {
  const results = [
    {
      target: 71,
      suffix: '%',
      desc: 'Faster client intake',
      sub: 'Intake dropped from 3 hours to under 45 minutes — without adding a single staff member.',
      label: 'Law Firm · Ontario, Canada',
    },
    {
      target: 340,
      suffix: '+',
      desc: 'Emails handled per month',
      sub: 'Every support email read, categorized, and replied to automatically. Zero manual sorting.',
      label: 'E-Commerce · Toronto',
    },
    {
      target: 3,
      suffix: '×',
      desc: 'More qualified leads booked',
      sub: 'Automated follow-up and qualification meant the calendar filled itself — no chasing required.',
      label: 'General Contractor · GTA',
    },
  ];

  return (
    <section className="results-section section-pad" id="results" style={{ position: 'relative', overflow: 'hidden', isolation: 'isolate' }}>
      <div aria-hidden="true" style={{ position: 'absolute', top: '50%', left: '-160px', transform: 'translateY(-50%)', width: '580px', height: '480px', borderRadius: '50%', background: 'radial-gradient(ellipse at 30% 50%, rgba(184,151,63,0.16) 0%, rgba(184,151,63,0.06) 45%, transparent 68%)', filter: 'blur(150px)', pointerEvents: 'none', zIndex: -1 }} />
      <div className="container">
        <div className="results-header">
          <motion.p
            className="section-tag"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            05 / Results
          </motion.p>
          <RevealText className="section-headline" delay={0.1} stagger={0.09}>
            Real Results. Real Businesses.
          </RevealText>
        </div>

        <motion.div
          className="results-grid"
          style={{ perspective: 1200 }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0 }}
          variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
        >
          {results.map((r, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 70, rotateX: 14, scale: 0.94 },
                visible: { opacity: 1, y: 0, rotateX: 0, scale: 1, transition: { duration: 1, ease: EASE } },
              }}
              style={{ transformOrigin: 'center bottom' }}
            >
              <TiltCard className="result-card">
                <div className="result-number">
                  <CountUp target={r.target} suffix={r.suffix} />
                </div>
                <div className="result-desc">{r.desc}</div>
                <div className="result-sub">{r.sub}</div>
                <div className="result-label">{r.label}</div>
              </TiltCard>
            </motion.div>
          ))}
        </motion.div>
        <p className="result-disclaimer">
          Results from client engagements. Specific outcomes vary by business and scope.
        </p>
      </div>
    </section>
  );
}
