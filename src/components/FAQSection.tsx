/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  const faqs = [
    {
      q: 'How long does a project take?',
      a: 'Simple automations typically take 1–2 weeks. Full agentic systems run 3–6 weeks depending on complexity. We give you a realistic timeline before anything starts — no surprises.',
    },
    {
      q: "What if I'm not technical?",
      a: "Good — most of our clients aren't. You describe the business problem in plain language. We handle every technical detail and explain what we built in terms that actually make sense to you.",
    },
    {
      q: 'What happens if something breaks after launch?',
      a: "We include ongoing support in every engagement. If something stops working, you contact us and we fix it. You're not handed a manual and left to figure it out.",
    },
    {
      q: 'Do I need to be based in Canada?',
      a: "Not at all. We work fully remotely with any business, anywhere in the world. We've worked with clients in Canada, the United States, and UAE — and we're open to everyone. Time zones and geography are never a barrier.",
    },
    {
      q: 'How is this different from hiring a freelancer or using a template?',
      a: "Freelancers hand off code. Templates give you someone else's solution. We build systems designed around your specific workflow, integrate them with your existing tools, and stay on to make sure they run.",
    },
  ];

  return (
    <section className="faq-section section-pad" id="faq">
      <div className="container">
        <motion.div
          className="faq-header"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <p className="section-tag">07 / FAQ</p>
          <h2 className="section-headline">
            Honest Answers
            <br />
            to Real Questions.
          </h2>
        </motion.div>

        <div className="faq-list">
          {faqs.map((f, i) => (
            <motion.div
              key={i}
              className="faq-item"
              onClick={() => setOpen(open === i ? null : i)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}
            >
              <div className="faq-q">
                <span>{f.q}</span>
                <span className={`faq-icon${open === i ? ' open' : ''}`}>+</span>
              </div>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    className="faq-answer"
                    key="answer"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.32, ease: EASE }}
                  >
                    <p>{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
