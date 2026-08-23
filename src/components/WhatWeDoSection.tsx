'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

function FlowDiagram() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % 3), 2000);
    return () => clearInterval(t);
  }, []);

  const boxes = [
    {
      active: step === 0,
      activeStyle: { borderColor: 'rgba(244,241,235,0.25)', background: 'rgba(255,255,255,0.03)' },
      header: 'YOUR CURRENT WORKFLOW',
      detail: 'Leads slipping · Emails piling up · Manual follow-ups · Hours lost daily',
      isAI: false,
    },
    {
      active: step === 1,
      activeStyle: {
        borderColor: 'rgba(0,229,180,0.7)',
        background: 'var(--live-dim)',
        boxShadow: '0 0 24px rgba(0,229,180,0.08)',
      },
      header: null,
      isAI: true,
      detail: 'Score · Qualify · Route · Respond · Log · Execute',
    },
    {
      active: step === 2,
      activeStyle: { borderColor: 'var(--accent)', background: 'var(--accent-dim)' },
      header: 'MEASURABLE RESULTS',
      detail: '3× more booked · 70% time saved · Zero dropped leads',
      isAI: false,
    },
  ];

  return (
    <div className="flow-diagram">
      {boxes.map((b, i) => (
        <div key={i}>
          <div
            className="flow-box"
            style={Object.assign(
              {
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                letterSpacing: '0.8px',
                transition: 'all 0.5s ease',
                textAlign: 'left' as const,
                padding: '20px 24px',
              },
              b.active ? b.activeStyle : {}
            )}
          >
            {b.isAI ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <span className="live-dot" style={{ flexShrink: 0 }} />
                  <span
                    style={{
                      color: b.active ? 'var(--live)' : 'var(--text-3)',
                      fontWeight: 700,
                      letterSpacing: '1.5px',
                      fontSize: '11px',
                    }}
                  >
                    AI ADVANCED GEN
                  </span>
                </div>
                <div
                  style={{
                    color: b.active ? 'var(--mono)' : 'var(--text-3)',
                    fontSize: '11px',
                    lineHeight: 1.7,
                  }}
                >
                  {b.detail}
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    color: b.active ? 'var(--text-1)' : 'var(--text-3)',
                    fontWeight: 700,
                    letterSpacing: '1.5px',
                    marginBottom: 10,
                    fontSize: '11px',
                  }}
                >
                  {b.header}
                </div>
                <div
                  style={{
                    color: b.active ? 'var(--text-2)' : 'var(--text-3)',
                    fontSize: '11px',
                    lineHeight: 1.7,
                  }}
                >
                  {b.detail}
                </div>
              </>
            )}
          </div>
          {i < boxes.length - 1 && (
            <div className="flow-arrow-wrap">
              <div className="flow-arrow-line" />
              <motion.div
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
                style={{ fontSize: '10px', color: 'var(--text-3)', lineHeight: 1 }}
              >
                ▼
              </motion.div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function WhatWeDoSection() {
  return (
    <section className="section-pad" id="about">
      <div className="container">
        <div className="whatwedo-grid">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <p className="section-tag">01 / What We Do</p>
            <h2 className="section-headline">
              AI Is Complex.
              <br />
              Working With Us Isn&apos;t.
            </h2>
            <p className="section-body">
              Most businesses know they need AI — they just don&apos;t know where to start. AI Advanced Gen
              handles the full picture: your website, your automations, your internal workflows. We build
              it, connect it, and make sure it runs.
            </p>
            <ul className="capability-list">
              {['Custom-built, not templated', 'End-to-end, not just consulting', 'Ongoing support included'].map(
                (c, i) => (
                  <li key={i}>
                    <span className="cap-check">✓</span>
                    {c}
                  </li>
                )
              )}
            </ul>
            <div
              style={{
                marginTop: 32,
                padding: '20px 22px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 10,
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: 11,
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: 12,
                }}
              >
                Founded by
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      color: 'var(--text-3)',
                      background: 'rgba(232,71,44,0.12)',
                      padding: '2px 8px',
                      borderRadius: 4,
                      letterSpacing: '0.1em',
                    }}
                  >
                    FOUNDER
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-1)' }}>Humza</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      color: 'var(--text-3)',
                      background: 'rgba(255,255,255,0.06)',
                      padding: '2px 8px',
                      borderRadius: 4,
                      letterSpacing: '0.1em',
                    }}
                  >
                    CO-FOUNDER
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-1)' }}>
                    Hassan Ahmad
                  </span>
                </div>
              </div>
              <p
                style={{
                  margin: '14px 0 0',
                  fontSize: 13,
                  color: 'var(--text-3)',
                  fontFamily: 'var(--font-mono)',
                  lineHeight: 1.7,
                }}
              >
                We work directly with every client — no middlemen, no handoffs.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
          >
            <FlowDiagram />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

