/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';
import { useState, useEffect, useRef, memo } from 'react';
import { motion, AnimatePresence, useScroll } from 'framer-motion';
import { useScrollWrite, mapRange } from '@/lib/use-scroll-write';

const EASE = [0.22, 1, 0.36, 1] as const;

const WAVE_HEIGHTS = [5, 12, 22, 16, 8, 26, 14, 20, 10, 24, 18, 7, 21, 15, 9, 23, 13, 19, 11, 17];

const PIPE_STAGES = [
  {
    label: 'NEW',
    count: 3,
    color: '#8B9DB3',
    cards: [
      { name: 'Priya S.', co: 'E-Commerce', score: 91, hot: true },
      { name: 'James L.', co: 'SaaS', score: 77, hot: false },
    ],
  },
  {
    label: 'QUALIFIED',
    count: 8,
    color: '#5C8DB8',
    cards: [
      { name: 'Alex R.', co: 'Agency', score: 84, hot: false },
      { name: 'Sarah M.', co: 'Retail', score: 79, hot: false },
    ],
  },
  {
    label: 'MEETING',
    count: 4,
    color: '#D4AF37',
    cards: [
      { name: 'Marcus T.', co: 'Finance', score: 88, hot: true },
      { name: 'Rita K.', co: 'Health', score: 82, hot: false },
    ],
  },
  {
    label: 'BOOKED',
    count: 12,
    color: '#28C840',
    cards: [
      { name: 'David W.', co: 'Tech', score: 95, hot: true },
      { name: 'Noa H.', co: 'Logistics', score: 91, hot: false },
    ],
  },
];

const FEATURES = [
  { label: 'Lead Intelligence CRM', sub: 'Scores, qualifies and routes every incoming lead automatically.' },
  { label: 'AI Email Outreach', sub: 'Hyper-personalised emails sent the instant a lead comes in.' },
  { label: 'Pipeline Autopilot', sub: 'Deals move themselves through every stage — zero manual work.' },
  { label: 'AI Voice Agent', sub: 'Your AI calls leads, qualifies them, and books meetings for you.' },
  { label: 'Watch It Work — Live', sub: 'A lead just came in. See exactly what the AI does next.' },
];

const NAV_ITEMS = ['OVERVIEW', 'LEADS', 'PIPELINE', 'AUTOMATIONS', 'REPORTS'];

const CrmBar = memo(function CrmBar({ label }: { label: string }) {
  return (
    <div className="crm-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <div className="crm-dot" style={{ background: '#FF5F57' }} />
        <div className="crm-dot" style={{ background: '#FEBC2E' }} />
        <div className="crm-dot" style={{ background: '#28C840' }} />
      </div>
      <div className="crm-bar-center">
        <span className="crm-bar-brand">AI Advanced Gen</span>
        <span style={{ color: 'rgba(255,255,255,0.25)', margin: '0 4px' }}>—</span>
        <span style={{ fontSize: 7, color: 'rgba(255,255,255,0.4)' }}>{label}</span>
      </div>
      <div className="crm-bar-right">
        <div className="crm-bar-brand-dot" />
        <span className="crm-bar-brand" style={{ fontSize: 7 }}>LIVE</span>
      </div>
    </div>
  );
});

const CrmSidebar = memo(function CrmSidebar({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="crm-sidebar">
      <div className="crm-sidebar-logo">AI Advanced Gen</div>
      {NAV_ITEMS.map((n, i) => (
        <div key={n} className={`crm-nav-item${i === activeIndex ? ' on' : ''}`}>{n}</div>
      ))}
    </div>
  );
});

const FN_ROW = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const ROW2 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'k2'];
const ROW3 = ['k2', 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'k2'];
const ROW4 = ['k2', 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'k3'];
const ROW5 = ['k3', 1, 1, 1, 1, 1, 1, 1, 1, 1, 'k3'];
const ROW6 = [1, 1, 1, 'k3', 'k5', 1, 1, 1, 1, 1];

const LaptopChassis = memo(function LaptopChassis() {
  return (
    <div>
      <div className="lp-base">
        <div className="lp-touchbar" />
        <div className="lp-kbd-row">
          {FN_ROW.map((_, ki) => <div key={ki} className="lp-key lp-key-fn" />)}
        </div>
        {[ROW2, ROW3, ROW4, ROW5, ROW6].map((row, ri) => (
          <div key={ri} className="lp-kbd-row">
            {row.map((k, ki) => (
              <div
                key={ki}
                className={`lp-key${k === 'k2' ? ' k2' : k === 'k3' ? ' k3' : k === 'k5' ? ' k5' : ''}`}
              />
            ))}
          </div>
        ))}
        <div className="lp-trackpad" />
      </div>
      <div className="lp-base-edge" />
    </div>
  );
});

export default function LaptopSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const crmTriggered = useRef(false);
  const [isMobile, setIsMobile] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const obs = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { rootMargin: '25%' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Desktop values preserved exactly; mobile keeps the animation but at safe
  // viewport scales. All scroll-driven styles are written directly to the DOM
  // via useScrollWrite (see src/lib/use-scroll-write.ts for why).
  const hdrRef = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    el.style.opacity = String(mapRange(v, [0, 0.07, 0.22], [1, 1, 0]));
    el.style.transform = `translateY(${mapRange(v, [0.07, 0.22], [0, -24])}px)`;
  });
  const labelRef = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    el.style.opacity = String(mapRange(v, [0.40, 0.44], [0, 1]));
    el.style.transform = `translateY(${mapRange(v, [0.40, 0.44], [18, 0])}px)`;
  });
  const sceneRef = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    el.style.opacity = String(mapRange(v, [0, 0.06], [0, 1]));
  });
  const scaleRef = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    el.style.transform = `scale(${mapRange(v, [0.02, 0.44], isMobile ? [1.2, 0.82] : [2.2, 1])})`;
  });
  const rotRef = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    const rx = mapRange(v, [0.04, 0.44], isMobile ? [3, 0] : [6, 0]);
    const ry = mapRange(v, [0.04, 0.44], isMobile ? [-6, 0] : [-14, 0]);
    el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  const lidRef = useScrollWrite<HTMLDivElement>(scrollYProgress, (el, v) => {
    el.style.transform = `rotateX(${mapRange(v, [0.07, 0.35], isMobile ? [55, 1] : [78, 1])}deg)`;
  });

  const [activeSlide, setActiveSlide] = useState(0);
  const [leadName, setLeadName] = useState('');
  const [company, setCompany] = useState('');
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('new');
  const [logs, setLogs] = useState<string[]>([]);

  const [s0name, setS0name] = useState('');
  const [s0score, setS0score] = useState(0);
  const [s0status, setS0status] = useState('new');
  const [s0logs, setS0logs] = useState<string[]>([]);

  const [s1body, setS1body] = useState('');
  const [s1chips, setS1chips] = useState(0);
  const [s1sent, setS1sent] = useState(false);

  const [s2counts, setS2counts] = useState([3, 8, 4, 12]);
  const [s2hl, setS2hl] = useState(-1);

  const [s3lines, setS3lines] = useState<{ role: string; text: string }[]>([]);
  const [s3secs, setS3secs] = useState(0);
  const [s3booked, setS3booked] = useState(false);

  const slideCleanup = useRef<() => void>(() => {});

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      if (v < 0.50) setActiveSlide(0);
      else if (v < 0.62) setActiveSlide(1);
      else if (v < 0.74) setActiveSlide(2);
      else if (v < 0.86) setActiveSlide(3);
      else setActiveSlide(4);

      if (v < 0.08) {
        crmTriggered.current = false;
        setLeadName(''); setCompany(''); setScore(0);
        setStatus('new'); setLogs([]);
      } else if (v >= 0.86 && !crmTriggered.current) {
        crmTriggered.current = true;
        runCrm();
      }
    });
    return unsub;
  }, [scrollYProgress]);

  function runCrm() {
    const NAME = 'Priya S.'; let ni = 0;
    const nt = setInterval(() => { ni++; setLeadName(NAME.slice(0, ni)); if (ni >= NAME.length) clearInterval(nt); }, 58);
    setTimeout(() => {
      const CO = 'E-Commerce · Toronto'; let ci = 0;
      const ct = setInterval(() => { ci++; setCompany(CO.slice(0, ci)); if (ci >= CO.length) clearInterval(ct); }, 38);
    }, 600);
    setTimeout(() => {
      let s = 0;
      const st = setInterval(() => { s += 3; setScore(Math.min(s, 91)); if (s >= 91) clearInterval(st); }, 22);
    }, 820);
    ['Lead received — parsing intent', 'ICP match: 91/100 — high value', 'Routing to CRM. Creating record.', 'Follow-up email scheduled 9 AM', 'Calendar invite sent. Done.'].forEach((line, i) =>
      setTimeout(() => setLogs((p) => [...p, line]), 1100 + i * 500)
    );
    setTimeout(() => setStatus('qualified'), 1700);
    setTimeout(() => setStatus('booked'), 3100);
  }

  function runSlide0() {
    let cancelled = false;
    const ids: (ReturnType<typeof setTimeout> | ReturnType<typeof setInterval>)[] = [];
    function start() {
      if (cancelled) return;
      setS0name(''); setS0score(0); setS0status('new'); setS0logs([]);
      const NAME = 'Marcus T.'; let ni = 0;
      const nt = setInterval(() => { if (cancelled) { clearInterval(nt); return; } ni++; setS0name(NAME.slice(0, ni)); if (ni >= NAME.length) clearInterval(nt); }, 62);
      const t1 = setTimeout(() => { if (cancelled) return; let s = 0; const st = setInterval(() => { if (cancelled) { clearInterval(st); return; } s += 3; setS0score(Math.min(s, 88)); if (s >= 88) clearInterval(st); }, 22); ids.push(st); }, 700);
      ['Lead received — parsing intent', 'ICP match: 88/100 — high value', 'Routing to CRM. Creating record.', 'Follow-up email scheduled.'].forEach((l, i) => { const t = setTimeout(() => { if (!cancelled) setS0logs((p) => [...p, l]); }, 1050 + i * 480); ids.push(t); });
      const t2 = setTimeout(() => { if (!cancelled) setS0status('qualified'); }, 1650);
      const t3 = setTimeout(() => { if (!cancelled) setS0status('booked'); }, 2900);
      const t4 = setTimeout(() => { if (!cancelled) start(); }, 5400);
      ids.push(nt, t1, t2, t3, t4);
    }
    start();
    return () => { cancelled = true; ids.forEach((id) => { clearTimeout(id as ReturnType<typeof setTimeout>); clearInterval(id as ReturnType<typeof setInterval>); }); };
  }

  function runSlide1() {
    let cancelled = false;
    const ids: (ReturnType<typeof setTimeout> | ReturnType<typeof setInterval>)[] = [];
    const BODY = 'Hi Priya,\n\nNoticed you run an e-commerce brand. We built an AI system that captures every lead, scores them instantly, and books calls on your calendar with zero manual work.\n\nHappy to show you in 15 min — does Thursday work?\n\n— AI Advanced Gen';
    function start() {
      if (cancelled) return;
      setS1body(''); setS1chips(0); setS1sent(false);
      let bi = 0;
      const bt = setInterval(() => {
        if (cancelled) { clearInterval(bt); return; }
        bi += 3; setS1body(BODY.slice(0, bi));
        if (bi >= BODY.length) {
          clearInterval(bt);
          [300, 620, 940, 1260].forEach((d, i) => { const t = setTimeout(() => { if (!cancelled) { if (i < 3) setS1chips(i + 1); else setS1sent(true); } }, d); ids.push(t); });
          const tr = setTimeout(() => { if (!cancelled) start(); }, 5200); ids.push(tr);
        }
      }, 20);
      ids.push(bt);
    }
    start();
    return () => { cancelled = true; ids.forEach((id) => { clearTimeout(id as ReturnType<typeof setTimeout>); clearInterval(id as ReturnType<typeof setInterval>); }); };
  }

  function runSlide2() {
    let cancelled = false;
    const ids: (ReturnType<typeof setTimeout> | ReturnType<typeof setInterval>)[] = [];
    const INIT = [3, 8, 4, 12];
    function start() {
      if (cancelled) return;
      setS2counts([...INIT]); setS2hl(-1);
      let step = 0;
      function tick() {
        if (cancelled) return;
        setS2hl(step);
        const t1 = setTimeout(() => {
          if (cancelled) return;
          if (step < 3) setS2counts((c) => { const n = [...c]; n[step] = Math.max(0, n[step] - 1); n[step + 1] = n[step + 1] + 1; return n; });
          setS2hl(-1);
          step = step < 3 ? step + 1 : 0;
          const t2 = setTimeout(() => { if (!cancelled) { step === 0 ? start() : tick(); } }, 500);
          ids.push(t2);
        }, 1100);
        ids.push(t1);
      }
      tick();
    }
    start();
    return () => { cancelled = true; ids.forEach((id) => { clearTimeout(id as ReturnType<typeof setTimeout>); clearInterval(id as ReturnType<typeof setInterval>); }); };
  }

  function runSlide3() {
    let cancelled = false;
    const ids: (ReturnType<typeof setTimeout> | ReturnType<typeof setInterval>)[] = [];
    const LINES = [
      { role: 'ai', text: 'AI: "Hi Priya, this is AI Advanced Gen — have 90 seconds?"' },
      { role: 'them', text: 'Priya: "Sure, go ahead."' },
      { role: 'ai', text: 'AI: "We automated your lead pipeline. Does Thursday at 10 AM work for a demo?"' },
      { role: 'them', text: 'Priya: "Thursday works — book it."' },
    ];
    function start() {
      if (cancelled) return;
      setS3lines([]); setS3secs(0); setS3booked(false);
      const tick = setInterval(() => { if (cancelled) { clearInterval(tick); return; } setS3secs((s) => s + 1); }, 1000);
      LINES.forEach((l, i) => { const t = setTimeout(() => { if (!cancelled) setS3lines((p) => [...p, l]); }, 900 + i * 1100); ids.push(t); });
      const tb = setTimeout(() => { if (!cancelled) setS3booked(true); }, 5400);
      const tr = setTimeout(() => { if (!cancelled) start(); }, 7800);
      ids.push(tick, tb, tr);
    }
    start();
    return () => { cancelled = true; ids.forEach((id) => { clearTimeout(id as ReturnType<typeof setTimeout>); clearInterval(id as ReturnType<typeof setInterval>); }); };
  }

  useEffect(() => {
    slideCleanup.current();
    if (!inView) { slideCleanup.current = () => {}; return; }
    if (activeSlide === 0) slideCleanup.current = runSlide0();
    else if (activeSlide === 1) slideCleanup.current = runSlide1();
    else if (activeSlide === 2) slideCleanup.current = runSlide2();
    else if (activeSlide === 3) slideCleanup.current = runSlide3();
    else slideCleanup.current = () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlide, inView]);

  return (
    <section ref={sectionRef} className="laptop-section" id="demo" style={{ height: '180vh' }}>
      <div className="laptop-sticky-wrap">

        <div ref={hdrRef} className="laptop-hdr" style={{ opacity: 1, transform: 'translateY(0px)' }}>
          <p className="section-tag">03 / Live Demo</p>
          <h2 className="section-headline">Watch the AI Work.</h2>
          <p style={{ fontSize: 15, color: 'var(--text-2)', maxWidth: 420, margin: '0 auto', lineHeight: 1.7 }}>
            Scroll to see every AI tool we build, in action.
          </p>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', width: '100%', minHeight: 0 }}>

          <div ref={labelRef} className="lp-feature-label-wrap" style={{ opacity: 0, transform: 'translateY(18px)' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.38, ease: EASE }}
              >
                <span className="lp-feature-tag">AI Advanced Gen</span>
                <h3 className="lp-feature-name">{FEATURES[activeSlide].label}</h3>
                <p className="lp-feature-sub">{FEATURES[activeSlide].sub}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div ref={sceneRef} className="laptop-scene-wrap" style={{ opacity: 0 }}>
          <div ref={scaleRef} style={{ transform: 'scale(2.2)', transformOrigin: '50% 36%' }}>
            <div style={{ perspective: '1600px', perspectiveOrigin: '50% 38%' }}>
              <div ref={rotRef} style={{ transform: 'rotateX(6deg) rotateY(-14deg)', transformStyle: 'preserve-3d' }}>
                <div className="laptop-assembly">

                  <div ref={lidRef} className="lp-lid" style={{ transform: 'rotateX(78deg)', transformOrigin: 'bottom center' }}>
                    <div className="lp-camera" />
                    <div className="lp-lid-shell">
                      <div className="lp-lid-sheen" />
                      <div className="lp-bezel">
                        <div className="lp-screen-vp">

                          {activeSlide === 0 && (
                            <div className="lp-screen-zoom crm-ui">
                              <CrmBar label="Lead Intelligence" />
                              <div className="crm-body-row">
                                <CrmSidebar activeIndex={1} />
                                <div className="crm-main">
                                  <div className="crm-row-top">
                                    <div className="crm-name">{s0name || ' '}</div>
                                    <div className={`crm-badge s-${s0status}`}>
                                      {s0status === 'new' ? 'NEW' : s0status === 'qualified' ? 'QUALIFIED' : 'BOOKED ✓'}
                                    </div>
                                  </div>
                                  <div className="crm-fields">
                                    <div className="crm-field">
                                      <div className="crm-field-lbl">Company</div>
                                      <div className="crm-field-val">{s0score > 0 ? 'Finance · Vancouver' : ' '}</div>
                                    </div>
                                    <div className="crm-field">
                                      <div className="crm-field-lbl">Source</div>
                                      <div className="crm-field-val">{s0score > 0 ? 'Website Form' : ' '}</div>
                                    </div>
                                    <div className="crm-field full">
                                      <div className="crm-field-lbl">AI Lead Score</div>
                                      <div className="crm-field-val" style={{ color: s0score > 80 ? 'var(--accent)' : 'var(--text-1)' }}>
                                        {s0score > 0 ? `${s0score} / 100` : ' '}
                                      </div>
                                      <div className="crm-score-track">
                                        <div className="crm-score-fill" style={{ width: s0score + '%' }} />
                                      </div>
                                    </div>
                                  </div>
                                  <div className="crm-log">
                                    <div className="crm-log-hd">AI Activity Log</div>
                                    {s0logs.map((l, i) => <div key={i} className="crm-log-line">{l}</div>)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {activeSlide === 1 && (
                            <div className="lp-screen-zoom crm-ui">
                              <CrmBar label="Email Automation" />
                              <div className="crm-body-row">
                                <CrmSidebar activeIndex={3} />
                                <div className="crm-main" style={{ padding: '10px 12px', gap: 0 }}>
                                  <div className="email-hdr-field"><span className="email-hdr-lbl">TO</span><span className="email-hdr-val">priya@shopify.com</span></div>
                                  <div className="email-hdr-field"><span className="email-hdr-lbl">FROM</span><span className="email-hdr-val">ai@aiadvancedgen.com</span></div>
                                  <div className="email-hdr-field"><span className="email-hdr-lbl">SUBJECT</span><span className="email-hdr-val">Re: AI automation for your store</span></div>
                                  <div className="email-body-area" style={{ whiteSpace: 'pre-wrap' }}>
                                    {s1body}<span className="email-cursor-blink">|</span>
                                  </div>
                                  <div className="email-footer">
                                    {s1chips >= 1 && <span className="email-chip">✓ Personalised</span>}
                                    {s1chips >= 2 && <span className="email-chip">✓ Sent 9:02 AM</span>}
                                    {s1chips >= 3 && <span className="email-chip">✓ Opened</span>}
                                    <div
                                      className="email-send-btn"
                                      style={{
                                        marginLeft: 'auto',
                                        opacity: s1sent ? 1 : 0.3,
                                        background: s1sent ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                                      }}
                                    >
                                      {s1sent ? 'SENT' : 'DRAFT'}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {activeSlide === 2 && (
                            <div className="lp-screen-zoom crm-ui" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                              <CrmBar label="Pipeline Autopilot" />
                              <div className="crm-body-row" style={{ flex: 1 }}>
                                <CrmSidebar activeIndex={2} />
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                  <div className="pipe-cols">
                                    {PIPE_STAGES.map((ps, pi) => (
                                      <div key={ps.label} className={`pipe-col${s2hl === pi ? ' pipe-col-hl' : ''}`}>
                                        <div className="pipe-col-hd" style={{ color: s2hl === pi ? ps.color : ps.color + '99' }}>
                                          {ps.label}<span className="pipe-count">{s2counts[pi]}</span>
                                        </div>
                                        {ps.cards.map((c, i) => (
                                          <div
                                            key={i}
                                            className={`pipe-card${c.hot || s2hl === pi ? ' hot' : ''}`}
                                            style={{ opacity: s2hl === pi ? 1 : 0.55, transition: 'opacity 0.3s,border-color 0.3s' }}
                                          >
                                            <div className="pipe-card-name">{c.name}</div>
                                            <div className="pipe-card-co">{c.co}</div>
                                            <div className="pipe-card-score">Score {c.score}</div>
                                          </div>
                                        ))}
                                      </div>
                                    ))}
                                  </div>
                                  <div className="pipe-footer">
                                    <span>AI moving deal →</span>
                                    <span style={{ color: s2hl === 3 ? '#28C840' : 'rgba(255,255,255,0.35)' }}>
                                      {s2hl === 3 ? '✓ Booked!' : 'pipeline active'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {activeSlide === 3 && (
                            <div className="lp-screen-zoom crm-ui" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                              <CrmBar label="Voice Agent" />
                              <div className="voice-call-status">
                                <div className="voice-avatar">P</div>
                                <div className="voice-name">Priya S. — Active Call</div>
                                <div className="voice-timer">
                                  {Math.floor(s3secs / 60)} : {String(s3secs % 60).padStart(2, '0')}
                                </div>
                              </div>
                              <div className="voice-waveform">
                                {WAVE_HEIGHTS.map((h, i) => (
                                  <div key={i} className="wv-bar" style={{ height: h + 'px' }} />
                                ))}
                              </div>
                              <div className="voice-transcript">
                                {s3lines.map((l, i) => (
                                  <div key={i} className={`tline ${l.role}`}>{l.text}</div>
                                ))}
                              </div>
                              {s3booked && (
                                <div className="voice-booked">Meeting Booked ✓ · Thursday 10:00 AM</div>
                              )}
                            </div>
                          )}

                          {activeSlide === 4 && (
                            <div className="lp-screen-zoom crm-ui">
                              <CrmBar label="Lead Intelligence" />
                              <div className="crm-body-row">
                                <CrmSidebar activeIndex={1} />
                                <div className="crm-main">
                                  <div className="crm-row-top">
                                    <div className="crm-name">{leadName || ' '}</div>
                                    <div className={`crm-badge s-${status}`}>
                                      {status === 'new' ? 'NEW' : status === 'qualified' ? 'QUALIFIED' : 'BOOKED ✓'}
                                    </div>
                                  </div>
                                  <div className="crm-fields">
                                    <div className="crm-field">
                                      <div className="crm-field-lbl">Company</div>
                                      <div className="crm-field-val">{company || ' '}</div>
                                    </div>
                                    <div className="crm-field">
                                      <div className="crm-field-lbl">Source</div>
                                      <div className="crm-field-val">{score > 0 ? 'Website Form' : ' '}</div>
                                    </div>
                                    <div className="crm-field full">
                                      <div className="crm-field-lbl">AI Lead Score</div>
                                      <div className="crm-field-val" style={{ color: score > 80 ? 'var(--accent)' : 'var(--text-1)' }}>
                                        {score > 0 ? `${score} / 100` : ' '}
                                      </div>
                                      <div className="crm-score-track">
                                        <div className="crm-score-fill" style={{ width: score + '%' }} />
                                      </div>
                                    </div>
                                  </div>
                                  <div className="crm-log">
                                    <div className="crm-log-hd">AI Activity Log</div>
                                    {logs.map((l, i) => <div key={i} className="crm-log-line">{l}</div>)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lp-hinge" />

                  <LaptopChassis />

                </div>
              </div>
            </div>
          </div>
        </div>

        </div>{/* end laptop content area */}

      </div>
    </section>
  );
}
