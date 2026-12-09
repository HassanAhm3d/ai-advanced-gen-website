/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { motion } from 'framer-motion';
import RevealText from './ui/RevealText';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function ProcessSection() {
  const steps = [
    {
      num: '01',
      time: '30 Min Call',
      title: 'Discovery',
      body: 'We map your current workflow and identify the highest-ROI AI opportunities. No fluff — just the work that matters.',
    },
    {
      num: '02',
      time: 'Day 1–2',
      title: 'Architecture',
      body: 'We design the exact AI system: what agents, what integrations, what automations get built and in what order.',
    },
    {
      num: '03',
      time: 'Week 1–2',
      title: 'Build & Test',
      body: 'Full build with weekly check-ins. You see progress, not just a final reveal.',
    },
    {
      num: '04',
      time: 'Week 3+',
      title: 'Launch & Ongoing Support',
      body: "We stay on through launch and well beyond. You're not left to figure it out alone — we make sure everything runs.",
    },
  ];

  return (
    <section className="process-section section-pad" id="process">
      <div className="container">
        <div className="process-header">
          <motion.p
            className="section-tag"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            04 / Process
          </motion.p>
          <RevealText className="section-headline" delay={0.1} stagger={0.08}>
            From Call to Launch in Under 3 Weeks.
          </RevealText>
        </div>

        <div>
          {steps.map((s, i) => (
            <motion.div
              key={i}
              className="process-step"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0 }}
              transition={{ delay: i * 0.1, duration: 0.7, ease: EASE }}
            >
              <div className="process-step-left">
                <div className="process-step-num">{s.num}</div>
                {i < steps.length - 1 && (
                  <motion.div
                    className="process-step-connector"
                    initial={{ scaleY: 0, originY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, amount: 0 }}
                    transition={{ delay: i * 0.1 + 0.3, duration: 0.6, ease: EASE }}
                  />
                )}
              </div>
              <div className="process-step-content">
                <div className="process-step-time">{s.time}</div>
                <div className="process-step-title">{s.title}</div>
                <div className="process-step-body">{s.body}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
