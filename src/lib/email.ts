/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';

// ── HTML escaping — applied to all user-supplied fields before template injection ──
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// ── Singleton transporter — created once per server process ──────────────────
let _transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!_transporter) {
    _transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
  }
  return _transporter;
}

/* Plain-text operational alert to the founders. Recipients come from the
   ALERT_EMAILS env var (comma-separated) so personal addresses never live in
   the public repo; falls back to the business inbox. */
export async function sendOpsAlert(subject: string, lines: string[]) {
  const recipients = (process.env.ALERT_EMAILS ?? process.env.GMAIL_USER ?? '')
    .split(',')
    .map((s) => s.replace(/^﻿/, '').trim())
    .filter(Boolean);
  if (recipients.length === 0) throw new Error('No alert recipients configured');

  await getTransporter().sendMail({
    from: `"AI Advanced Gen Alerts" <${process.env.GMAIL_USER}>`,
    to: recipients.join(', '),
    subject: `[ALERT] ${subject.replace(/[\r\n]/g, ' ').slice(0, 150)}`,
    text: [...lines, '', `Sent ${new Date().toISOString()} by the aiadvancedgen.com website.`].join('\n'),
  });
}

interface LeadData {
  name: string;
  email: string;
  bizType: string;
  budget: string;
  message: string;
}

export async function sendLeadNotification(data: LeadData) {
  const { name, email, bizType, budget, message } = data;

  // Escape all user fields before HTML injection
  const eName    = escapeHtml(name);
  const eEmail   = escapeHtml(email);
  const eBizType = escapeHtml(bizType);
  const eBudget  = escapeHtml(budget || 'Not specified');
  const eMessage = escapeHtml(message).replace(/\n/g, '<br/>');

  await getTransporter().sendMail({
    from: `"AI Advanced Gen" <${process.env.GMAIL_USER}>`,
    to: process.env.GMAIL_USER,
    subject: `New Lead: ${name.replace(/[\r\n]/g, ' ').slice(0, 100)} — ${bizType.replace(/[\r\n]/g, ' ').slice(0, 100)}`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#F4F2EC;font-family:Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4F2EC;padding:40px 20px;">
            <tr><td>
              <table width="600" cellpadding="0" cellspacing="0" style="margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;">

                <tr>
                  <td style="background:#182742;padding:28px 32px;">
                    <p style="margin:0;color:#D4AF37;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:monospace;">AI Advanced Gen</p>
                    <h1 style="margin:8px 0 0;color:#ffffff;font-size:22px;font-weight:700;">New Lead Submitted</h1>
                  </td>
                </tr>

                <tr>
                  <td style="padding:32px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      ${[
                        ['Name', eName],
                        ['Email', eEmail],
                        ['Business Type', eBizType],
                        ['Budget', eBudget],
                      ].map(([label, val]) => `
                        <tr>
                          <td style="padding:10px 0;border-bottom:1px solid #ECE9E1;width:36%;">
                            <span style="font-size:12px;color:#5E6979;text-transform:uppercase;letter-spacing:0.5px;">${label}</span>
                          </td>
                          <td style="padding:10px 0;border-bottom:1px solid #ECE9E1;">
                            <strong style="color:#182742;font-size:15px;">${val}</strong>
                          </td>
                        </tr>
                      `).join('')}
                    </table>

                    <div style="margin-top:24px;padding:20px;background:#FAF9F6;border-left:3px solid #B8973F;border-radius:0 4px 4px 0;">
                      <p style="margin:0 0 8px;font-size:12px;color:#5E6979;text-transform:uppercase;letter-spacing:0.5px;">Message</p>
                      <p style="margin:0;color:#182742;font-size:15px;line-height:1.6;">${eMessage}</p>
                    </div>

                    <div style="margin-top:28px;text-align:center;">
                      <a href="mailto:${eEmail}" style="display:inline-block;background:#B8973F;color:#182742;text-decoration:none;padding:13px 28px;border-radius:6px;font-weight:700;font-size:14px;">
                        Reply to ${eName} →
                      </a>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="background:#FAF9F6;padding:16px 32px;border-top:1px solid #ECE9E1;">
                    <p style="margin:0;font-size:12px;color:#8B93A1;text-align:center;">AI Advanced Gen · ${escapeHtml(process.env.GMAIL_USER ?? '')}</p>
                  </td>
                </tr>

              </table>
            </td></tr>
          </table>
        </body>
      </html>
    `,
  });
}

export async function sendAutoReply(email: string, name: string) {
  // The name is reflected into an outbound email to an unverified address —
  // restrict it to a conservative charset so the auto-reply can't be used to
  // deliver attacker-crafted text (links, spam payloads) under our brand.
  const safeName =
    name.replace(/[^\p{L}\p{N} .''-]/gu, '').trim().slice(0, 100) || 'there';
  const eName = escapeHtml(safeName);

  await getTransporter().sendMail({
    from: `"AI Advanced Gen" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: 'We received your message — AI Advanced Gen',
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#F4F2EC;font-family:Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4F2EC;padding:40px 20px;">
            <tr><td>
              <table width="600" cellpadding="0" cellspacing="0" style="margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;">

                <tr>
                  <td style="background:#182742;padding:32px;">
                    <p style="margin:0;color:#D4AF37;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:monospace;">AI Advanced Gen</p>
                    <h1 style="margin:10px 0 0;color:#ffffff;font-size:24px;font-weight:700;line-height:1.2;">Message received,<br/>${eName}.</h1>
                  </td>
                </tr>

                <tr>
                  <td style="padding:36px 32px;">
                    <p style="margin:0 0 20px;color:#3E4A63;font-size:16px;line-height:1.7;">
                      Thanks for reaching out. We have received your message and will get back to you within <strong>1 business day</strong>.
                    </p>
                    <p style="margin:0 0 28px;color:#3E4A63;font-size:16px;line-height:1.7;">
                      In the meantime, here is what happens next:
                    </p>

                    ${[
                      ['01', 'Discovery Call', 'We schedule a free 30-minute call to understand your exact needs.'],
                      ['02', 'Custom Quote',   'You receive a fixed price before anything starts — no surprises.'],
                      ['03', 'Build &amp; Launch', 'Most projects go live in under 3 weeks.'],
                    ].map(([num, title, desc]) => `
                      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
                        <tr>
                          <td style="width:40px;vertical-align:top;padding-top:2px;">
                            <span style="display:inline-block;background:#B8973F;color:#182742;font-size:10px;font-weight:700;font-family:monospace;padding:3px 6px;border-radius:3px;">${num}</span>
                          </td>
                          <td style="padding-left:12px;">
                            <strong style="color:#182742;font-size:15px;">${title}</strong>
                            <p style="margin:4px 0 0;color:#5E6979;font-size:14px;line-height:1.5;">${desc}</p>
                          </td>
                        </tr>
                      </table>
                    `).join('')}

                    <div style="margin-top:32px;padding:20px;background:#FAF9F6;border-radius:6px;text-align:center;">
                      <p style="margin:0 0 4px;color:#5E6979;font-size:12px;">Prefer to talk now?</p>
                      <a href="mailto:${escapeHtml(process.env.GMAIL_USER ?? '')}" style="color:#8A6D28;font-size:14px;font-weight:700;text-decoration:none;">${escapeHtml(process.env.GMAIL_USER ?? '')}</a>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="background:#FAF9F6;padding:16px 32px;border-top:1px solid #ECE9E1;">
                    <p style="margin:0;font-size:12px;color:#8B93A1;text-align:center;">AI Advanced Gen · Building AI systems for ambitious businesses worldwide.</p>
                  </td>
                </tr>

              </table>
            </td></tr>
          </table>
        </body>
      </html>
    `,
  });
}
