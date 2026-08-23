'use client';
import React, { useEffect, useRef, useState } from 'react';
import {
  motion, AnimatePresence,
  useScroll, useTransform, useMotionValueEvent,
  type MotionValue,
} from 'framer-motion';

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
function useCardPhase(isActive: boolean, problemMs = 3800, fixMs = 3200): 'problem' | 'fix' {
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
          background: phase === 'problem' ? 'rgba(200,30,30,0.13)' : 'rgba(34,197,94,0.11)',
          border: `1px solid ${phase === 'problem' ? 'rgba(200,30,30,0.28)' : 'rgba(34,197,94,0.24)'}`,
          fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: '1.5px',
          textTransform: 'uppercase' as const,
          color: phase === 'problem' ? '#c0392b' : '#22c55e',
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
              <div style={{ fontSize: 11, color: '#4CAF50', fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 8 }}>
                Incoming call — {timeStr}
              </div>
              <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 0.85 }}
                style={{ fontSize: 22, fontWeight: 700, color: 'rgba(244,241,235,0.9)' }}>
                RINGING...
              </motion.div>
            </motion.div>
          )}
          {phase === 'problem' && missed && (
            <motion.div key="missed" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}>
              <div style={{ fontSize: 11, color: '#c0392b', fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 8 }}>
                Missed call — {timeStr}
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#c0392b' }}>Went to voicemail ✗</div>
              <div style={{ fontSize: 14, color: 'rgba(244,241,235,0.35)', marginTop: 6 }}>Lead called your competitor</div>
            </motion.div>
          )}
          {phase === 'fix' && (
            <motion.div key="fix" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
              <div style={{ fontSize: 11, color: '#22c55e', fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 8 }}>
                AI Agent — answered 0:01
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#22c55e' }}>Lead qualified ✓</div>
              <div style={{ fontSize: 14, color: 'rgba(244,241,235,0.5)', marginTop: 6 }}>Booking link sent automatically</div>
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

  const col = bar > 68 ? '#E8472C' : bar > 34 ? '#F5A623' : '#8B9DB3';
  const lbl = bar > 68 ? 'HOT' : bar > 34 ? 'WARM' : 'COLD';

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 15, color: 'rgba(244,241,235,0.75)', fontWeight: 500 }}>Lead: Sarah M.</span>
        <motion.span animate={{ color: phase === 'fix' ? '#22c55e' : col }}
          style={{ fontSize: 12, fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase' }}>
          {phase === 'fix' ? 'HOT' : lbl}
        </motion.span>
      </div>
      <div style={{ height: 10, borderRadius: 99, background: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginBottom: 14 }}>
        <motion.div
          animate={{ width: `${bar}%`, background: phase === 'fix' ? '#E8472C' : col }}
          transition={{ duration: 0.06 }}
          style={{ height: '100%', borderRadius: 99 }}
        />
      </div>
      <AnimatePresence mode="wait">
        {phase === 'problem' ? (
          <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ fontSize: 13, color: 'rgba(244,241,235,0.4)', fontFamily: 'var(--font-mono)' }}>
            {elapsed < 1 ? '0 min ago' : elapsed < 60 ? `${elapsed} min ago` : 'No response: 48 hrs — LOST'}
          </motion.div>
        ) : (
          <motion.div key="f" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            style={{ fontSize: 13, color: '#22c55e', fontFamily: 'var(--font-mono)' }}>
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
          animate={{ background: fixed[i] ? 'rgba(34,197,94,0.08)' : 'rgba(255,255,255,0.04)' }}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 10 }}>
          <span style={{ fontSize: 15, color: 'rgba(244,241,235,0.75)', fontWeight: 500 }}>{c.name}</span>
          <AnimatePresence mode="wait">
            {fixed[i] ? (
              <motion.span key="done" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                style={{ fontSize: 13, color: '#22c55e', fontFamily: 'var(--font-mono)' }}>Today ✓</motion.span>
            ) : (
              <motion.span key="old" exit={{ opacity: 0 }}
                style={{ fontSize: 13, color: '#c0392b', fontFamily: 'var(--font-mono)' }}>↩ {c.days}</motion.span>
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
        <span style={{ fontSize: 12, color: 'rgba(244,241,235,0.45)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '1px' }}>
          {phase === 'fix' && handled.every(Boolean) ? 'All clear ✓' : 'Inbox'}
        </span>
        <motion.div key={bump} animate={{ scale: [1.35, 1] }} transition={{ duration: 0.2 }}
          style={{ background: count === 0 ? '#22c55e' : '#c0392b', color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99, fontFamily: 'var(--font-mono)', minWidth: 28, textAlign: 'center' }}>
          {count}
        </motion.div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {INBOX_TASKS.map((task, i) => (
          <AnimatePresence key={task}>
            {!handled[i] && (
              <motion.div initial={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 50 }} transition={{ duration: 0.3 }}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', fontSize: 14, color: 'rgba(244,241,235,0.7)' }}>
                <span>{task}</span>
                {phase === 'problem' && <span style={{ fontSize: 9, color: '#c0392b' }}>●</span>}
              </motion.div>
            )}
          </AnimatePresence>
        ))}
        {phase === 'fix' && handled.every(Boolean) && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            style={{ fontSize: 16, fontWeight: 700, color: '#22c55e', textAlign: 'center', padding: '10px 0' }}>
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
        <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.04)' }}>
          <span style={{ fontSize: 13, color: 'rgba(244,241,235,0.55)' }}>{m.label}</span>
          <AnimatePresence mode="wait">
            {phase === 'fix' && revealed[i] ? (
              <motion.span key="clear" initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.5 }}
                style={{ fontSize: 14, fontFamily: 'var(--font-mono)', color: '#22c55e', fontWeight: 700 }}>{m.fix}</motion.span>
            ) : (
              <motion.span key="blur" animate={{ opacity: pulse ? 0.2 : 0.7 }} transition={{ duration: 1 }}
                style={{ fontSize: 14, fontFamily: 'var(--font-mono)', color: 'rgba(244,241,235,0.55)', filter: 'blur(4px)', userSelect: 'none' }}>???</motion.span>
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
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(34,197,94,0.09)', border: '1px solid rgba(34,197,94,0.22)', borderRadius: 99, padding: '3px 12px', marginBottom: 14, fontSize: 10, fontFamily: 'var(--font-mono)', color: '#22c55e', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
          ✦ AI POWERED
        </motion.div>
      )}
      <div style={{ display: 'flex', gap: 4, marginBottom: 14 }}>
        {[1, 2, 3, 4, 5].map(n => (
          <motion.span key={n}
            animate={{ color: n <= rev.stars ? '#F5A623' : 'rgba(244,241,235,0.15)', scale: phase === 'fix' && locked ? 1.15 : 1 }}
            transition={{ duration: 0.35, ease: 'easeOut', delay: phase === 'fix' && locked ? n * 0.07 : 0 }}
            style={{ fontSize: 26, lineHeight: 1, display: 'inline-block' }}>★</motion.span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={phase === 'fix' ? 'fix' : idx}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: phase === 'fix' ? '#22c55e' : rev.stars >= 4 ? 'rgba(244,241,235,0.8)' : '#c0392b' }}>
            {rev.name}
          </div>
          <div style={{ fontSize: 13, color: 'rgba(244,241,235,0.45)', marginTop: 4 }}>{rev.note}</div>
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
    glowColor: 'rgba(200,30,30,0.22)',
  },
  {
    Viz: LeadTempViz, num: '02',
    headline: 'Leads go cold in minutes',
    body: "Studies show 78% of buyers go with the first business that responds. If that business is not you, the deal is already gone.",
    fixLine: 'AI responds in under 60 seconds, keeps leads hot',
    glowColor: 'rgba(232,100,30,0.20)',
  },
  {
    Viz: CRMViz, num: '03',
    headline: 'Follow-up falls through the cracks',
    body: "Your CRM is full of contacts nobody has touched in months. Every forgotten follow-up is revenue left on the table.",
    fixLine: 'AI auto-follows up every contact on schedule',
    glowColor: 'rgba(180,30,200,0.18)',
  },
  {
    Viz: InboxViz, num: '04',
    headline: 'Your team is buried in admin',
    body: "Scheduling, data entry, routing emails — your best people are doing work a system should handle automatically.",
    fixLine: 'AI handles scheduling, routing, and data entry',
    glowColor: 'rgba(30,100,200,0.18)',
  },
  {
    Viz: DashViz, num: '05',
    headline: 'No visibility into what is working',
    body: "You are guessing which leads are hot and which campaigns are converting. Decisions made blind cost money.",
    fixLine: 'AI dashboard shows exactly what drives revenue',
    glowColor: 'rgba(30,180,140,0.18)',
  },
  {
    Viz: ReviewViz, num: '06',
    headline: 'Customer experience is inconsistent',
    body: "Great when the right person picks up. A mess when they are overwhelmed. Your reputation should not depend on luck.",
    fixLine: 'AI delivers the same 5-star experience every time',
    glowColor: 'rgba(200,150,30,0.18)',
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
  const opacity = useTransform(scrollYProgress, keyframes, opValues);

  return (
    <motion.div
      style={{
        opacity,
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
function CardDot({
  scrollYProgress, index,
}: {
  scrollYProgress: MotionValue<number>;
  index: number;
}) {
  const { keyframes, opValues } = cardTransformInputs(index);
  const opacity = useTransform(scrollYProgress, keyframes, opValues);
  const scale      = useTransform(opacity, [0, 1], [1, 1.5]);
  const background = useTransform(opacity, [0, 0.6, 1], ['rgba(244,241,235,0.2)', 'rgba(244,241,235,0.4)', '#E8472C']);

  return <motion.div style={{ width: 7, height: 7, borderRadius: '50%', scale, background }} />;
}

// ─── Pure-transform card number (no state) ────────────────────────────────────
function CardNum({
  scrollYProgress, index,
}: {
  scrollYProgress: MotionValue<number>;
  index: number;
}) {
  const { keyframes, opValues } = cardTransformInputs(index);
  const opacity = useTransform(scrollYProgress, keyframes, opValues);

  return (
    <motion.span style={{ opacity, position: 'absolute', top: 0, left: 0, whiteSpace: 'nowrap' }}>
      {String(index + 1).padStart(2, '0')} / 06
    </motion.span>
  );
}

// ─── Full-screen card ──────────────────────────────────────────────────────────
function FullCard({ card, isActive }: { card: CardDef; isActive: boolean }) {
  const phase = useCardPhase(isActive);
  const { Viz, headline, body, fixLine } = card;

  return (
    <div style={{
      width: '100%', maxWidth: 760,
      background: 'rgba(255,255,255,0.028)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 24,
      padding: 'clamp(28px, 4vw, 48px)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Top accent bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, borderRadius: '24px 24px 0 0' }}>
        <motion.div animate={{ opacity: phase === 'problem' ? 1 : 0 }} transition={{ duration: 0.5 }}
          style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(200,30,30,0.6), transparent)' }} />
        <motion.div animate={{ opacity: phase === 'fix' ? 1 : 0 }} transition={{ duration: 0.5 }}
          style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(34,197,94,0.6), transparent)' }} />
      </div>

      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <PhasePill phase={phase} />
      </div>

      {/* Headline */}
      <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(22px, 3vw, 36px)', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.8px', marginBottom: 28, lineHeight: 1.1 }}>
        {headline}
      </h2>

      {/* Viz */}
      <div style={{ minHeight: 180, display: 'flex', alignItems: 'center', marginBottom: 28 }}>
        <Viz phase={phase} />
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', marginBottom: 20 }} />

      {/* Body */}
      <p style={{ fontSize: 'clamp(13px, 1.3vw, 15px)', lineHeight: 1.75, color: 'rgba(244,241,235,0.52)', marginBottom: 16 }}>
        {body}
      </p>

      {/* Fix line */}
      <motion.div
        animate={{ opacity: phase === 'fix' ? 1 : 0, y: phase === 'fix' ? 0 : 6 }}
        transition={{ duration: 0.4 }}
        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#22c55e', fontFamily: 'var(--font-mono)', letterSpacing: '0.3px' }}
      >
        <span>✦</span>{fixLine}
      </motion.div>
    </div>
  );
}

// ─── Per-card scroll slot — pure useTransform, isActive via threshold only ────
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

  const opacity = useTransform(scrollYProgress, keyframes, opValues);
  const y       = useTransform(scrollYProgress, keyframes, yValues);
  const scale   = useTransform(scrollYProgress, keyframes, scValues);
  const zIndex  = useTransform(opacity, (v) => v > 0.01 ? 2 : 0);

  // isActive: boolean that gates the card's internal time-based animations.
  // Visual card transition stays on the compositor via useTransform above.
  // setIsActive only fires when opacity crosses the 0.3 threshold (not every frame).
  const [isActive, setIsActive] = useState(false);
  useMotionValueEvent(opacity, 'change', (v) => {
    setIsActive(prev => {
      const next = v > 0.3;
      return prev === next ? prev : next;
    });
  });

  return (
    <motion.div
      style={{
        opacity, y, scale,
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0 clamp(16px, 4vw, 48px)',
        paddingBottom: '60px',
        zIndex,
      }}
    >
      <div style={{ width: '100%', maxWidth: 760 }}>
        <FullCard card={card} isActive={isActive} />
      </div>
    </motion.div>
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
    // 6 cards × 100vh = 600vh total
    <section
      ref={sectionRef}
      style={{ position: 'relative', height: '600vh', background: '#080707' }}
    >
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        {/* Title — always visible at top */}
        <div style={{ flexShrink: 0, textAlign: 'center', padding: 'clamp(28px, 4vh, 44px) 24px clamp(12px, 1.5vh, 20px)', position: 'relative', zIndex: 2 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#c0392b', marginBottom: 10 }}>
            Sound familiar?
          </p>
          <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(24px, 3vw, 44px)', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-1px', color: '#fff', maxWidth: 580, margin: '0 auto' }}>
            The gaps that are costing you right now
          </h2>
        </div>

        {/* Dynamic background glow — pure useTransform, no AnimatePresence key-swap */}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          {CARDS.map((card, i) => (
            <CardGlow key={i} scrollYProgress={scrollYProgress} index={i} glowColor={card.glowColor} />
          ))}
        </div>

        {/* Cards — each scroll-synced via useTransform */}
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

        {/* Progress dots — pure useTransform, no state */}
        <div style={{
          position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', gap: 10, zIndex: 10,
        }}>
          {CARDS.map((_, i) => (
            <CardDot key={i} scrollYProgress={scrollYProgress} index={i} />
          ))}
        </div>

        {/* Card number — pure useTransform, no state */}
        <div style={{
          position: 'absolute', top: 28, right: 'clamp(16px, 4vw, 48px)',
          fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(244,241,235,0.25)',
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
