/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { motion } from 'framer-motion';
import TiltCard from './ui/TiltCard';
import RevealText from './ui/RevealText';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function TestimonialsSection() {
  const testimonials = [
    {
      quote:
        'Within 2 weeks we went from manually sorting 80 leads a day to zero. The system qualifies them, scores them, and drops the good ones straight into our calendar. It just runs.',
      name: 'James R.',
      title: 'General Contractor',
      location: 'Toronto, ON',
      tag: 'Lead Automation',
    },
    {
      quote:
        "Our intake used to take 3 hours. Now it's under 45 minutes — and nobody touched it. Humza built exactly what we described. No fluff, no upselling, no hand-holding required.",
      name: 'Sarah K.',
      title: 'Principal',
      location: 'Law Firm, Ontario',
      tag: 'Intake Automation',
    },
    {
      quote:
        "340 customer emails a month, handled. The AI reads them, categorizes them, and responds in our tone. We reviewed 3 of them the first week just to check. Haven't looked since.",
      name: 'Omar L.',
      title: 'Operations Lead',
      location: 'E-Commerce, GTA',
      tag: 'Email Automation',
    },
  ];

  return (
    <section className="testimonials-section section-pad" id="testimonials">
      <div className="container">
        <div className="testimonials-header">
          <motion.p
            className="section-tag"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            06 / Testimonials
          </motion.p>
          <RevealText className="section-headline" delay={0.1} stagger={0.09}>
            What Clients Actually Say.
          </RevealText>
        </div>

        <motion.div
          className="testimonials-grid"
          style={{ perspective: 1400 }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0 }}
          variants={{ visible: { transition: { staggerChildren: 0.18 } } }}
        >
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 80, rotateX: 16, scale: 0.93 },
                visible: { opacity: 1, y: 0, rotateX: 0, scale: 1, transition: { duration: 1.05, ease: EASE } },
              }}
              style={{ transformOrigin: 'center bottom' }}
            >
              <TiltCard className="testimonial-card">
                <span className="testimonial-tag">{t.tag}</span>
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="testimonial-byline">
                  <span className="testimonial-name">{t.name}</span>
                  <span className="testimonial-meta">
                    {t.title} · {t.location}
                  </span>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
