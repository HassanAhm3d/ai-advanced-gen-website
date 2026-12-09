/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
﻿'use client';
import { useState, useEffect, useRef } from 'react';
import Script from 'next/script';
import { motion, AnimatePresence } from 'framer-motion';
import MagneticButton from './ui/MagneticButton';

const EASE = [0.22, 1, 0.36, 1] as const;

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface CustomSelectProps {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}

function CustomSelect({ label, options, value, onChange, required }: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="form-group" ref={wrapRef}>
      <div
        className={`csel-trigger${open ? ' is-open' : ''}${!value ? ' empty' : ''}`}
        onClick={() => setOpen((o) => !o)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setOpen((o) => !o)}
      >
        {value}
      </div>
      <label className={value || open ? 'floated' : ''}>{label}</label>
      <span className={`csel-arrow${open ? ' is-open' : ''}`}>
        <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
          <path
            d="M1 1l5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {open && (
        <div className="csel-menu">
          {options.map((opt) => (
            <div
              key={opt}
              className={`csel-option${value === opt ? ' is-selected' : ''}`}
              onClick={() => { onChange(opt); setOpen(false); }}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
      {required && <input type="hidden" value={value} required />}
    </div>
  );
}

export default function ContactSection() {
  const [submitted, setSubmitted] = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [bizType,   setBizType]   = useState('');
  const [budget,    setBudget]    = useState('');
  const [name,      setName]      = useState('');
  const [email,     setEmail]     = useState('');
  const [botToken,  setBotToken]  = useState('');
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const botBoxRef  = useRef<HTMLDivElement>(null);
  const widgetId   = useRef<string | null>(null);

  function renderBotCheck() {
    if (!TURNSTILE_SITE_KEY || !window.turnstile || !botBoxRef.current || widgetId.current) return;
    widgetId.current = window.turnstile.render(botBoxRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: 'light',
      size: 'flexible',
      callback: (token: string) => setBotToken(token),
      'expired-callback': () => setBotToken(''),
      'error-callback': () => setBotToken(''),
    });
  }

  // Tokens are single-use, so any failed send needs a fresh check.
  function resetBotCheck() {
    setBotToken('');
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }

  useEffect(() => {
    return () => {
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!bizType || loading) return;
    if (TURNSTILE_SITE_KEY && !botToken) {
      setError('One moment — we’re confirming you’re not a bot. Try again in a few seconds.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          name,
          email,
          bizType,
          budget,
          message: messageRef.current?.value ?? '',
          turnstileToken: botToken,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to send message.');
      }

      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      resetBotCheck();
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="contact-section section-pad" id="contact" style={{ position: 'relative', overflow: 'hidden', isolation: 'isolate' }}>
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderBotCheck}
        />
      )}
      <div aria-hidden="true" style={{ position: 'absolute', bottom: '-100px', left: '50%', transform: 'translateX(-50%)', width: '640px', height: '400px', borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 70%, rgba(184,151,63,0.14) 0%, rgba(184,151,63,0.05) 50%, transparent 72%)', filter: 'blur(130px)', pointerEvents: 'none', zIndex: -1 }} />
      <div className="container">
        <div className="contact-grid">

          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <p className="section-tag">08 / Contact</p>
            <h2 className="section-headline">
              Ready to Build
              <br />
              Something Real?
            </h2>
            <p className="section-body">
              Tell us what you&apos;re working on. We&apos;ll show you exactly how AI can improve it.
            </p>
            <div className="contact-trust">
              {[
                'Response within 1 business day',
                'No commitment required for first call',
                'Open to any business, anywhere in the world',
              ].map((t, i) => (
                <div key={i} className="trust-item">
                  <span className="trust-dash">—</span>
                  {t}
                </div>
              ))}
            </div>
            <p className="contact-email">aiadvancedgen@gmail.com</p>
            <p style={{ marginTop: 24, fontSize: 13, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
              Or skip the form —{' '}
              <a
                href="mailto:aiadvancedgen@gmail.com"
                style={{
                  color: 'var(--accent-text)',
                  textDecoration: 'none',
                  borderBottom: '1px solid rgba(184,151,63,0.5)',
                }}
              >
                email us directly to book a 30-min call →
              </a>
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
          >
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  className="form-success"
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <span className="live-dot form-success-dot" />
                  <p>
                    <strong>MESSAGE RECEIVED_</strong>
                    We&apos;ll reach out within 1 business day.
                    <br />
                    — AI Advanced Gen · aiadvancedgen@gmail.com
                  </p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28 }}
                >
                  <div className="pricing-block">
                    <p className="pricing-block-headline">Every system is priced to the project.</p>
                    <div className="pricing-steps">
                      <div className="pricing-step">
                        <span className="pricing-step-num">01</span>
                        <span className="pricing-step-text">
                          We scope your exact needs on a free discovery call — no assumptions, no packages.
                        </span>
                      </div>
                      <div className="pricing-step">
                        <span className="pricing-step-num">02</span>
                        <span className="pricing-step-text">
                          You get a fixed quote before anything starts. No surprises, no hidden costs.
                        </span>
                      </div>
                      <div className="pricing-step">
                        <span className="pricing-step-num">03</span>
                        <span className="pricing-step-text">
                          Most projects are one-time builds. Ongoing support is optional.
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <input
                      type="text"
                      placeholder=" "
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                    />
                    <label>Full Name</label>
                  </div>
                  <div className="form-group">
                    <input
                      type="email"
                      placeholder=" "
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                    <label>Email Address</label>
                  </div>

                  <CustomSelect
                    label="Business Type"
                    value={bizType}
                    onChange={setBizType}
                    required
                    options={[
                      'E-Commerce',
                      'Professional Services',
                      'Healthcare',
                      'Trades & Construction',
                      'SaaS / Tech',
                      'Other',
                    ]}
                  />

                  <CustomSelect
                    label="Estimated Budget"
                    value={budget}
                    onChange={setBudget}
                    options={[
                      'Under $2,000',
                      '$2,000 – $5,000',
                      '$5,000 – $15,000',
                      '$15,000+',
                      'Not sure yet',
                    ]}
                  />

                  <div className="form-group">
                    <textarea ref={messageRef} placeholder=" " rows={4} required />
                    <label>What do you need AI to do?</label>
                  </div>

                  {TURNSTILE_SITE_KEY && <div ref={botBoxRef} style={{ marginBottom: 14, minHeight: 65 }} />}

                  {error && (
                    <p style={{ color: '#B03427', fontSize: 13, marginBottom: 12, fontFamily: 'var(--font-mono)' }}>
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="submit-btn"
                    style={{ opacity: loading ? 0.6 : 1 }}
                  >
                    {loading ? 'Sending...' : 'Start the Conversation →'}
                  </button>
                  <p className="form-consent">
                    We&rsquo;ll only use your details to reply to your inquiry. See our{' '}
                    <a href="/privacy">Privacy Policy</a>.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

