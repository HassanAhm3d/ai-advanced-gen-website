'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TiltCard from './ui/TiltCard';

const EASE = [0.22, 1, 0.36, 1] as const;

const PIPELINE_NODES = ['TRIGGER', 'THINK', 'ACT', 'DONE'];

function MiniPipelineViz() {
  const nodes = PIPELINE_NODES;
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % nodes.length), 700);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="mini-pipeline">
      {nodes.map((n, i) => (
        <div key={n} style={{ display: 'contents' }}>
          <div className={`mini-node${active === i ? ' active' : ''}`}>{n}</div>
          {i < nodes.length - 1 && <span className="mini-arrow-txt">→</span>}
        </div>
      ))}
    </div>
  );
}

function MiniChatViz() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setPhase((p) => (p + 1) % 4), 1500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="mini-chat">
      <AnimatePresence mode="popLayout">
        {phase >= 1 && (
          <motion.div
            key="u"
            className="mini-bubble user"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
          >
            Can you qualify leads?
          </motion.div>
        )}
        {phase >= 2 && (
          <motion.div
            key="a"
            className="mini-bubble ai"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
          >
            Yes — and book them too.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MiniWebsiteViz() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), 900);
    const cycle = setInterval(() => {
      setShown(false);
      setTimeout(() => setShown(true), 600);
    }, 3200);
    return () => {
      clearTimeout(t);
      clearInterval(cycle);
    };
  }, []);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div
        style={{
          border: '1px solid var(--border)',
          borderRadius: 4,
          padding: '5px 10px',
          fontFamily: 'var(--font-mono)',
          fontSize: 10,
          color: 'var(--text-3)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#28C840',
            display: 'inline-block',
          }}
        />
        yoursite.com
      </div>
      <AnimatePresence>
        {shown && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3, ease: EASE }}
            style={{
              background: 'var(--accent-dim)',
              border: '1px solid rgba(232,71,44,0.25)',
              borderRadius: '10px 10px 10px 2px',
              padding: '6px 11px',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              color: 'var(--accent)',
            }}
          >
            How can I help you?
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MiniToolsViz() {
  const icons = ['📧', '📅', '🗄️', '💬'];
  return (
    <div className="mini-tools">
      {icons.map((ic, i) => (
        <motion.div
          key={i}
          className="mini-tool-icon"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
        >
          {ic}
        </motion.div>
      ))}
      <span style={{ color: 'var(--text-3)', fontSize: 14, margin: '0 2px' }}>→</span>
      <div className="mini-result">AUTOMATED</div>
    </div>
  );
}

export default function ServicesSection() {
  const services = [
    {
      num: '01',
      title: 'AI-Powered Websites',
      desc: 'Sites that qualify leads, answer questions, and book appointments — automatically. Your website becomes your best employee.',
      viz: <MiniWebsiteViz />,
    },
    {
      num: '02',
      title: 'AI Sales & Lead Automation',
      desc: 'AI that works your leads, sends follow-ups, books calls, and updates your CRM — without you touching it.',
      viz: <MiniPipelineViz />,
    },
    {
      num: '03',
      title: 'AI Chatbots & Assistants',
      desc: 'Trained on your business knowledge. Deployed on your website or messaging channels. Available 24/7.',
      viz: <MiniChatViz />,
    },
    {
      num: '04',
      title: 'Process Automation',
      desc: 'Connect your existing tools. Remove the manual handoffs between them. Every hour saved is pure profit.',
      viz: <MiniToolsViz />,
    },
  ];

  return (
    <section className="services-section section-pad" id="services" style={{ position: 'relative', overflow: 'hidden', isolation: 'isolate' }}>
      <div aria-hidden="true" style={{ position: 'absolute', top: '-80px', right: '-120px', width: '520px', height: '520px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(232,71,44,0.22) 0%, rgba(232,71,44,0.08) 45%, transparent 70%)', filter: 'blur(140px)', pointerEvents: 'none', zIndex: -1 }} />
      <div className="container">
        <motion.div
          className="services-header"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <p className="section-tag">02 / Services</p>
          <h2 className="section-headline">
            The Full AI Stack,
            <br />
            Built for Your Business.
          </h2>
        </motion.div>

        <div className="services-grid">
          {services.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: (i % 2) * 0.12, duration: 0.7, ease: EASE }}
            >
              <TiltCard className="service-card">
                <div className="service-card-num">{s.num}</div>
                <div className="service-card-viz">{s.viz}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
