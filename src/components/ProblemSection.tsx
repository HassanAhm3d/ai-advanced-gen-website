/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import React, { useEffect, useRef, useState } from 'react';
import {
  motion, AnimatePresence,
  useScroll,
  type MotionValue,
} from 'framer-motion';
import { useScrollWrite, mapRange } from '@/lib/use-scroll-write';

// ─── Data constants ────────────────────────────────────────────────────────────
const CRM_CONTACTS = [
  { name: 'Alex R.',   days: '87d ago'  },
  { name: 'Maria G.', days: '112d ago' },
  { name: 'James T.', days: '203d ago' },
] as const;

const INBOX_TASKS = ['Invoice approval', 'Schedule call', 'Route this lead', 'Data entry'] as const;

const METRICS = [
  { label: 'Best channel', fix: 'LinkedIn'     },
  { label: 'Leads / week', fix: '24 qualified' },
  { label: 'Conversion',   fix: '34%'          },
  { label: 'Revenue ROI',  fix: '3.8×'         },
] as const;

const BAD_REVIEWS = [
  { stars: 5, name: 'Tom H.',  note: 'Excellent service'  },
  { stars: 1, name: 'Lisa K.', note: 'Nobody answered'    },
  { stars: 3, name: 'Raj P.',  note: 'Average experience' },
  { stars: 2, name: 'Emma S.', note: 'Slow follow-up'     },
] as const;

// ─── Phase hook — resets when isActive toggles ─────────────────────────────────
function useCardPhase(isActive: boolean, problemMs = 1600, fixMs = 2100): 'problem' | 'fix' {
  const [phase, setPhase] = useState<'problem' | 'fix'>('problem');

  useEffect(() => {
    if (!isActive) { setPhase('problem'); return; }
    const t = setTimeout(() => setPhase(p => p === 'problem' ? 'fix' : 'problem'),
      phase === 'problem' ? problemMs : fixMs);
    return () => clearTimeout(t);
  }, [phase, isActive, problemMs, fixMs]);

  return phase;
}

// ─── Phase pill ────────────────────────────────────────────────────────────────
function PhasePill({ phase }: { phase: 'problem' | 'fix' }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={phase}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 4 }}
        transition={{ duration: 0.22 }}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          padding: '4px 14px', borderRadius: 99,
          background: phase === 'problem' ? 'rgba(176,52,39,0.10)' : 'rgba(21,128,61,0.10)',
          border: `1px solid ${phase === 'problem' ? 'rgba(176,52,39,0.30)' : 'rgba(21,128,61,0.28)'}`,
          fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: '1.5px',
          textTransform: 'uppercase' as const,
          color: phase === 'problem' ? '#B03427' : '#15803D',
        }}
      >
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
        {phase === 'problem' ? 'Problem' : 'With AI'}
      </motion.div>
    </AnimatePresence>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Viz 1 — Calls go unanswered
// ═══════════════════════════════════════════════════════════════════════════════
function CallViz({ phase }: { phase: 'problem' | 'fix' }) {
  const [ticks, setTicks] = useState(0);
  const [missed, setMissed] = useState(false);

  useEffect(() => {
    setTicks(0); setMissed(false);
    if (phase !== 'problem') return;
    const iv = setInterval(() => setTicks(t => t + 1), 500);
    const mt = setTimeout(() => setMissed(true), 2800);
    return () => { clearInterval(iv); clearTimeout(mt); };
  }, [phase]);

  const secs = ticks % 60;
  const mins = Math.floor(ticks / 60);
  const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, width: '100%' }}>
      <motion.div
        animate={phase === 'problem' && !missed ? { rotate: [-8, 8, -8, 8, 0] } : { rotate: 0 }}
        transition={phase === 'problem' && !missed ? { repeat: Infinity, duration: 0.45 } : { duration: 0.2 }}
        style={{ fontSize: 48, flexShrink: 0 }}
      >
        {phase === 'fix' ? '🤖' : '📱'}
      </motion.div>
      <div style={{ flex: 1 }}>
        <AnimatePresence mode="wait">
          {phase === 'problem' && !missed && (
            <motion.div key="ringing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div style={{ fontSize: 11, color: '#15803D', fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 8 }}>
                Incoming call — {timeStr}
              </div>
              <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 0.85 }}
                style={{ fontSize: 22, fontWeight: 700, color: 'rgba(24,39,66,0.95)' }}>
                RINGING...
              </motion.div>
            </motion.div>
          )}
          {phase === 'problem' && missed && (
            <motion.div key="missed" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}>
              <div style={{ fontSize: 11, color: '#B03427', fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 8 }}>
                Missed call — {timeStr}
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#B03427' }}>Went to voicemail ✗</div>
              <div style={{ fontSize: 14, color: 'rgba(24,39,66,0.62)', marginTop: 6 }}>Lead called your competitor</div>
            </motion.div>
          )}
          {phase === 'fix' && (
            <motion.div key="fix" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
              <div style={{ fontSize: 11, color: '#15803D', fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 8 }}>
                AI Agent — answered 0:01
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#15803D' }}>Lead qualified ✓</div>
              <div style={{ fontSize: 14, color: 'rgba(24,39,66,0.68)', marginTop: 6 }}>Booking link sent automatically</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Viz 2 — Leads go cold
// ═══════════════════════════════════════════════════════════════════════════════
function LeadTempViz({ phase }: { phase: 'problem' | 'fix' }) {
  const [bar, setBar] = useState(100);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (phase === 'problem') {
      setBar(100); setElapsed(0);
      const start = Date.now();
      const iv = setInterval(() => {
        const f = Math.min(1, (Date.now() - start) / 3500);
        setBar(Math.max(8, 100 - f * 92));
        setElapsed(Math.floor(f * 48));
      }, 60);
      return () => clearInterval(iv);
    } else {
      const start = Date.now();
      const iv = setInterval(() => {
        const f = Math.min(1, (Date.now() - start) / 800);
        setBar(Math.min(92, 8 + f * 84));
        if (f >= 1) clearInterval(iv);
      }, 20);
      return () => clearInterval(iv);
    }
  }, [phase]);

  const colBar  = bar > 68 ? '#B8973F' : bar > 34 ? '#D97706' : '#8B9DB3';
  const colText = bar > 68 ? '#8A6D28' : bar > 34 ? '#B45309' : '#5A6B7E';
  const lbl = bar > 68 ? 'HOT' : bar > 34 ? 'WARM' : 'COLD';

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 15, color: 'rgba(24,39,66,0.78)', fontWeight: 500 }}>Lead: Sarah M.</span>
        <motion.span animate={{ color: phase === 'fix' ? '#15803D' : colText }}
          style={{ fontSize: 12, fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase' }}>
          {phase === 'fix' ? 'HOT' : lbl}
        </motion.span>
      </div>
      <div style={{ height: 10, borderRadius: 99, background: 'rgba(24,39,66,0.10)', overflow: 'hidden', marginBottom: 14 }}>
        <motion.div
          animate={{ width: `${bar}%`, background: phase === 'fix' ? '#B8973F' : colBar }}
          transition={{ duration: 0.06 }}
          style={{ height: '100%', borderRadius: 99 }}
        />
      </div>
      <AnimatePresence mode="wait">
        {phase === 'problem' ? (
          <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ fontSize: 13, color: 'rgba(24,39,66,0.65)', fontFamily: 'var(--font-mono)' }}>
            {elapsed < 1 ? '0 min ago' : elapsed < 60 ? `${elapsed} min ago` : 'No response: 48 hrs — LOST'}
          </motion.div>
        ) : (
          <motion.div key="f" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            style={{ fontSize: 13, color: '#15803D', fontFamily: 'var(--font-mono)' }}>
            AI responded in 8s — still converting ✓
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Viz 3 — Follow-up cracks
// ═══════════════════════════════════════════════════════════════════════════════
function CRMViz({ phase }: { phase: 'problem' | 'fix' }) {
  const [fixed, setFixed] = useState([false, false, false]);

  useEffect(() => {
    setFixed([false, false, false]);
    if (phase !== 'fix') return;
    const ts = CRM_CONTACTS.map((_, i) =>
      setTimeout(() => setFixed(prev => { const n = [...prev]; n[i] = true; return n; }), i * 420 + 300)
    );
    return () => ts.forEach(clearTimeout);
  }, [phase]);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {CRM_CONTACTS.map((c, i) => (
        <motion.div key={c.name}
          animate={{ background: fixed[i] ? 'rgba(21,128,61,0.07)' : 'rgba(24,39,66,0.045)' }}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 10 }}>
          <span style={{ fontSize: 15, color: 'rgba(24,39,66,0.78)', fontWeight: 500 }}>{c.name}</span>
          <AnimatePresence mode="wait">
            {fixed[i] ? (
              <motion.span key="done" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                style={{ fontSize: 13, color: '#15803D', fontFamily: 'var(--font-mono)' }}>Today ✓</motion.span>
            ) : (
              <motion.span key="old" exit={{ opacity: 0 }}
                style={{ fontSize: 13, color: '#B03427', fontFamily: 'var(--font-mono)' }}>↩ {c.days}</motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Viz 4 — Buried in admin
// ═══════════════════════════════════════════════════════════════════════════════
function InboxViz({ phase }: { phase: 'problem' | 'fix' }) {
  const [count, setCount] = useState(4);
  const [bump, setBump]   = useState(0);
  const [handled, setHandled] = useState([false, false, false, false]);

  useEffect(() => {
    if (phase === 'problem') {
      setCount(4); setHandled([false, false, false, false]);
      const iv = setInterval(() => { setCount(c => c < 22 ? c + Math.floor(Math.random() * 2) + 1 : c); setBump(b => b + 1); }, 600);
      return () => clearInterval(iv);
    } else {
      setCount(INBOX_TASKS.length); setHandled([false, false, false, false]);
      const ts = INBOX_TASKS.map((_, i) =>
        setTimeout(() => { setHandled(p => { const n = [...p]; n[i] = true; return n; }); setCount(c => Math.max(0, c - 1)); setBump(b => b + 1); }, i * 520 + 400)
      );
      return () => ts.forEach(clearTimeout);
    }
  }, [phase]);

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 12, color: 'rgba(24,39,66,0.66)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '1px' }}>
          {phase === 'fix' && handled.every(Boolean) ? 'All clear ✓' : 'Inbox'}
        </span>
        <motion.div key={bump} animate={{ scale: [1.35, 1] }} transition={{ duration: 0.2 }}
          style={{ background: count === 0 ? '#15803D' : '#B03427', color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99, fontFamily: 'var(--font-mono)', minWidth: 28, textAlign: 'center' }}>
          {count}
        </motion.div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {INBOX_TASKS.map((task, i) => (
          <AnimatePresence key={task}>
            {!handled[i] && (
              <motion.div initial={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 50 }} transition={{ duration: 0.3 }}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderRadius: 8, background: 'rgba(24,39,66,0.045)', fontSize: 14, color: 'rgba(24,39,66,0.75)' }}>
                <span>{task}</span>
                {phase === 'problem' && <span style={{ fontSize: 9, color: '#B03427' }}>●</span>}
              </motion.div>
            )}
          </AnimatePresence>
        ))}
        {phase === 'fix' && handled.every(Boolean) && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            style={{ fontSize: 16, fontWeight: 700, color: '#15803D', textAlign: 'center', padding: '10px 0' }}>
            All handled by AI ✓
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Viz 5 — No visibility
// ═══════════════════════════════════════════════════════════════════════════════
function DashViz({ phase }: { phase: 'problem' | 'fix' }) {
  const [pulse, setPulse]     = useState(false);
  const [revealed, setRevealed] = useState([false, false, false, false]);

  useEffect(() => {
    setRevealed([false, false, false, false]);
    if (phase === 'problem') {
      const iv = setInterval(() => setPulse(p => !p), 1100);
      return () => clearInterval(iv);
    } else {
      const ts = METRICS.map((_, i) =>
        setTimeout(() => setRevealed(prev => { const n = [...prev]; n[i] = true; return n; }), i * 400 + 250)
      );
      return () => ts.forEach(clearTimeout);
    }
  }, [phase]);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {METRICS.map((m, i) => (
        <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 8, background: 'rgba(24,39,66,0.045)' }}>
          <span style={{ fontSize: 13, color: 'rgba(24,39,66,0.70)' }}>{m.label}</span>
          <AnimatePresence mode="wait">
            {phase === 'fix' && revealed[i] ? (
              <motion.span key="clear" initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.5 }}
                style={{ fontSize: 14, fontFamily: 'var(--font-mono)', color: '#15803D', fontWeight: 700 }}>{m.fix}</motion.span>
            ) : (
              <motion.span key="blur" animate={{ opacity: pulse ? 0.2 : 0.7 }} transition={{ duration: 1 }}
                style={{ fontSize: 14, fontFamily: 'var(--font-mono)', color: 'rgba(24,39,66,0.70)', filter: 'blur(4px)', userSelect: 'none' }}>???</motion.span>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Viz 6 — Inconsistent experience
// ═══════════════════════════════════════════════════════════════════════════════
function ReviewViz({ phase }: { phase: 'problem' | 'fix' }) {
  const [idx, setIdx]     = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    setIdx(0); setLocked(false);
    if (phase === 'problem') {
      const iv = setInterval(() => setIdx(i => (i + 1) % BAD_REVIEWS.length), 1000);
      return () => clearInterval(iv);
    } else {
      const t = setTimeout(() => setLocked(true), 400);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const rev = phase === 'fix'
    ? { stars: 5, name: 'Every customer', note: 'Consistent every time' }
    : BAD_REVIEWS[idx];

  return (
    <div style={{ width: '100%' }}>
      {phase === 'fix' && locked && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(21,128,61,0.08)', border: '1px solid rgba(21,128,61,0.25)', borderRadius: 99, padding: '3px 12px', marginBottom: 14, fontSize: 10, fontFamily: 'var(--font-mono)', color: '#15803D', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
          ✦ AI POWERED
        </motion.div>
      )}
      <div style={{ display: 'flex', gap: 4, marginBottom: 14 }}>
        {[1, 2, 3, 4, 5].map(n => (
          <motion.span key={n}
            animate={{ color: n <= rev.stars ? '#D97706' : 'rgba(244,241,235,0.15)', scale: phase === 'fix' && locked ? 1.15 : 1 }}
            transition={{ duration: 0.35, ease: 'easeOut', delay: phase === 'fix' && locked ? n * 0.07 : 0 }}
            style={{ fontSize: 26, lineHeight: 1, display: 'inline-block' }}>★</motion.span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={phase === 'fix' ? 'fix' : idx}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: phase === 'fix' ? '#15803D' : rev.stars >= 4 ? 'rgba(24,39,66,0.85)' : '#B03427' }}>
            {rev.name}
          </div>
          <div style={{ fontSize: 13, color: 'rgba(24,39,66,0.66)', marginTop: 4 }}>{rev.note}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─── Card data ─────────────────────────────────────────────────────────────────
type VizComp = React.ComponentType<{ phase: 'problem' | 'fix' }>;

interface CardDef {
  Viz: VizComp;
  num: string;
  headline: string;
  body: string;
  fixLine: string;
  glowColor: string;
}

const CARDS: CardDef[] = [
  {
    Viz: CallViz, num: '01',
    headline: 'Calls go unanswered',
    body: "After hours, on weekends, during meetings — potential clients hit voicemail and call your competitor instead.",
    fixLine: 'AI agent answers 24/7, qualifies leads instantly',
    glowColor: 'rgba(200,30,30,0.28)',
  },
  {
    Viz: LeadTempViz, num: '02',
    headline: 'Leads go cold in minutes',
    body: "Studies show 78% of buyers go with the first business that responds. If that business is not you, the deal is already gone.",
    fixLine: 'AI responds in under 60 seconds, keeps leads hot',
    glowColor: 'rgba(232,100,30,0.26)',
  },
  {
    Viz: CRMViz, num: '03',
    headline: 'Follow-up falls through the cracks',
    body: "Your CRM is full of contacts nobody has touched in months. Every forgotten follow-up is revenue left on the table.",
    fixLine: 'AI auto-follows up every contact on schedule',
    glowColor: 'rgba(180,30,200,0.22)',
  },
  {
    Viz: InboxViz, num: '04',
    headline: 'Your team is buried in admin',
    body: "Scheduling, data entry, routing emails — your best people are doing work a system should handle automatically.",
    fixLine: 'AI handles scheduling, routing, and data entry',
    glowColor: 'rgba(30,100,200,0.22)',
  },
  {
    Viz: DashViz, num: '05',
    headline: 'No visibility into what is working',
    body: "You are guessing which leads are hot and which campaigns are converting. Decisions made blind cost money.",
    fixLine: 'AI dashboard shows exactly what drives revenue',
    glowColor: 'rgba(30,180,140,0.22)',
  },
  {
    Viz: ReviewViz, num: '06',
    headline: 'Customer experience is inconsistent',
    body: "Great when the right person picks up. A mess when they are overwhelmed. Your reputation should not depend on luck.",
    fixLine: 'AI delivers the same 5-star experience every time',
    glowColor: 'rgba(200,150,30,0.22)',
  },
];

// ─── Scroll segment math ───────────────────────────────────────────────────────
const SEG = 1 / 6;

function cardTransformInputs(index: number) {
  const segStart = index * SEG;
  const segEnd   = (index + 1) * SEG;
  const pad      = SEG * 0.12;
  // All 6 cards use the same 4-keyframe pattern [enter, full, full, exit].
  // Card 6 exits at scrollYProgress = 1.0 so it never lingers when the
  // sticky section unpins on scroll-back.
  return {
    keyframes: [segStart, segStart + pad, segEnd - pad, segEnd],
    opValues:  [0, 1, 1, 0],
    yValues:   [55, 0, 0, -40],
    scValues:  [0.95, 1, 1, 0.97],
  };
}

// ─── Pure-transform background glow (one per card, no state) ──────────────────
function CardGlow({
  scrollYProgress, index, glowColor,
}: {
  scrollYProgress: MotionValue<number>;
  index: number;
  glowColor: string;
}) {
  const { keyframes, opValues } = cardTransformInputs(index);
  const ref = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    el.style.opacity = String(mapRange(v, keyframes, opValues));
  });

  return (
    <div
      ref={ref}
      style={{
        opacity: 0,
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '80vw', height: '60vh', borderRadius: '50%',
        background: `radial-gradient(ellipse at 50% 50%, ${glowColor} 0%, transparent 70%)`,
        filter: 'blur(80px)', pointerEvents: 'none',
      }}
    />
  );
}

// ─── Pure-transform progress dot (no state) ───────────────────────────────────
// Dot color ramp: faint navy → mid navy → solid gold at full activation
const DOT_COLORS: [number, number, number, number][] = [
  [24, 39, 66, 0.18],
  [24, 39, 66, 0.38],
  [184, 151, 63, 1],
];

function dotBackground(op: number): string {
  const t = op < 0.6 ? op / 0.6 : (op - 0.6) / 0.4;
  const [a, b] = op < 0.6 ? [DOT_COLORS[0], DOT_COLORS[1]] : [DOT_COLORS[1], DOT_COLORS[2]];
  const mix = a.map((ch, i) => ch + (b[i] - ch) * t);
  return `rgba(${Math.round(mix[0])},${Math.round(mix[1])},${Math.round(mix[2])},${mix[3].toFixed(3)})`;
}

function CardDot({
  scrollYProgress, index,
}: {
  scrollYProgress: MotionValue<number>;
  index: number;
}) {
  const { keyframes, opValues } = cardTransformInputs(index);
  const ref = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    const op = mapRange(v, keyframes, opValues);
    el.style.transform = `scale(${1 + op * 0.5})`;
    el.style.background = dotBackground(op);
  });

  return <div ref={ref} style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(24,39,66,0.18)' }} />;
}

// ─── Pure-transform card number (no state) ────────────────────────────────────
function CardNum({
  scrollYProgress, index,
}: {
  scrollYProgress: MotionValue<number>;
  index: number;
}) {
  const { keyframes, opValues } = cardTransformInputs(index);
  const ref = useScrollWrite<HTMLSpanElement>(scrollYProgress, (el, v) => {
    el.style.opacity = String(mapRange(v, keyframes, opValues));
  });

  return (
    <span ref={ref} style={{ opacity: 0, position: 'absolute', top: 0, left: 0, whiteSpace: 'nowrap' }}>
      {String(index + 1).padStart(2, '0')} / 06
    </span>
  );
}

// ─── Full-screen card ──────────────────────────────────────────────────────────
function FullCard({ card, isActive }: { card: CardDef; isActive: boolean }) {
  const phase = useCardPhase(isActive);
  const { Viz, headline, body, fixLine } = card;

  return (
    <div style={{
      width: '100%', maxWidth: 760,
      background: '#FFFFFF',
      border: '1px solid rgba(24,39,66,0.10)',
      borderRadius: 24,
      padding: 'clamp(28px, 4vw, 48px)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Top accent bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, borderRadius: '24px 24px 0 0' }}>
        <motion.div animate={{ opacity: phase === 'problem' ? 1 : 0 }} transition={{ duration: 0.3 }}
          style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(176,52,39,0.55), transparent)' }} />
        <motion.div animate={{ opacity: phase === 'fix' ? 1 : 0 }} transition={{ duration: 0.3 }}
          style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(21,128,61,0.55), transparent)' }} />
      </div>

      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <PhasePill phase={phase} />
      </div>

      {/* Headline */}
      <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(22px, 3vw, 36px)', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.6px', marginBottom: 28, lineHeight: 1.1 }}>
        {headline}
      </h2>

      {/* Viz */}
      <div style={{ minHeight: 180, display: 'flex', alignItems: 'center', marginBottom: 28 }}>
        <Viz phase={phase} />
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'rgba(24,39,66,0.08)', marginBottom: 20 }} />

      {/* Body */}
      <p style={{ fontSize: 'clamp(13px, 1.3vw, 15px)', lineHeight: 1.75, color: 'rgba(24,39,66,0.70)', marginBottom: 16 }}>
        {body}
      </p>

      {/* Fix line */}
      <motion.div
        animate={{ opacity: phase === 'fix' ? 1 : 0, y: phase === 'fix' ? 0 : 6 }}
        transition={{ duration: 0.3 }}
        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#15803D', fontFamily: 'var(--font-mono)', letterSpacing: '0.3px' }}
      >
        <span>✦</span>{fixLine}
      </motion.div>
    </div>
  );
}

// ─── Per-card scroll slot — direct JS style writes + isActive threshold ───────
function ScrollCard({
  card,
  index,
  scrollYProgress,
}: {
  card: CardDef;
  index: number;
  scrollYProgress: MotionValue<number>;
}) {
  const { keyframes, opValues, yValues, scValues } = cardTransformInputs(index);

  // isActive: boolean that gates the card's internal time-based animations.
  // Only flips when opacity crosses the 0.3 threshold (not every frame).
  const [isActive, setIsActive] = useState(false);

  const ref = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    const op = mapRange(v, keyframes, opValues);
    el.style.opacity = String(op);
    el.style.transform =
      `translateY(${mapRange(v, keyframes, yValues)}px) scale(${mapRange(v, keyframes, scValues)})`;
    el.style.zIndex = op > 0.01 ? '2' : '0';
    const next = op > 0.3;
    setIsActive(prev => (prev === next ? prev : next));
  });

  return (
    <div
      ref={ref}
      style={{
        opacity: 0,
        transform: 'translateY(55px) scale(0.95)',
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0 clamp(16px, 4vw, 48px)',
        paddingBottom: '60px',
        zIndex: 0,
      }}
    >
      <div style={{ width: '100%', maxWidth: 760 }}>
        <FullCard card={card} isActive={isActive} />
      </div>
    </div>
  );
}

// ─── Main section ──────────────────────────────────────────────────────────────
export default function ProblemSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  return (
    // 6 cards × 70vh of scroll each = 420vh total — kept deliberately brisk
    // so visitors reach each card quickly without losing the scroll-sync feel
    <section
      ref={sectionRef}
      style={{ position: 'relative', height: '420vh', background: 'var(--bg)' }}
    >
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        {/* Title — always visible at top */}
        <div style={{ flexShrink: 0, textAlign: 'center', padding: 'clamp(28px, 4vh, 44px) 24px clamp(12px, 1.5vh, 20px)', position: 'relative', zIndex: 2 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#B03427', marginBottom: 10 }}>
            Sound familiar?
          </p>
          <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(24px, 3vw, 44px)', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.75px', color: 'var(--text-1)', maxWidth: 580, margin: '0 auto' }}>
            The gaps that are costing you right now
          </h2>
        </div>

        {/* Dynamic background glow — direct scroll-driven style writes */}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          {CARDS.map((card, i) => (
            <CardGlow key={i} scrollYProgress={scrollYProgress} index={i} glowColor={card.glowColor} />
          ))}
        </div>

        {/* Cards — each scroll-synced via direct style writes */}
        <div style={{ flex: 1, position: 'relative', zIndex: 3 }}>
          {CARDS.map((card, i) => (
            <ScrollCard
              key={card.num}
              card={card}
              index={i}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        {/* Progress dots — scroll-driven, no state */}
        <div style={{
          position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', gap: 10, zIndex: 10,
        }}>
          {CARDS.map((_, i) => (
            <CardDot key={i} scrollYProgress={scrollYProgress} index={i} />
          ))}
        </div>

        {/* Card number — scroll-driven, no state */}
        <div style={{
          position: 'absolute', top: 28, right: 'clamp(16px, 4vw, 48px)',
          fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(24,39,66,0.62)',
          letterSpacing: '2px', textTransform: 'uppercase', zIndex: 10,
        }}>
          <div style={{ position: 'relative' }}>
            {/* invisible placeholder keeps the container's width stable */}
            <span style={{ opacity: 0, userSelect: 'none', pointerEvents: 'none' }}>00 / 06</span>
            {CARDS.map((_, i) => (
              <CardNum key={i} scrollYProgress={scrollYProgress} index={i} />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
