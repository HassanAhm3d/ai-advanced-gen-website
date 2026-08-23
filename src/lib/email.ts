/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import nodemailer from 'nodemailer';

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
let _transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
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
    subject: `New Lead: ${name.replace(/[\r\n]/g, ' ')} — ${bizType.replace(/[\r\n]/g, ' ')}`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 20px;">
            <tr><td>
              <table width="600" cellpadding="0" cellspacing="0" style="margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;">

                <tr>
                  <td style="background:#080707;padding:28px 32px;">
                    <p style="margin:0;color:#E8472C;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:monospace;">AI Advanced Gen</p>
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
                          <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;width:36%;">
                            <span style="font-size:12px;color:#888;text-transform:uppercase;letter-spacing:0.5px;">${label}</span>
                          </td>
                          <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;">
                            <strong style="color:#1a1a1a;font-size:15px;">${val}</strong>
                          </td>
                        </tr>
                      `).join('')}
                    </table>

                    <div style="margin-top:24px;padding:20px;background:#fafafa;border-left:3px solid #E8472C;border-radius:0 4px 4px 0;">
                      <p style="margin:0 0 8px;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:0.5px;">Message</p>
                      <p style="margin:0;color:#1a1a1a;font-size:15px;line-height:1.6;">${eMessage}</p>
                    </div>

                    <div style="margin-top:28px;text-align:center;">
                      <a href="mailto:${eEmail}" style="display:inline-block;background:#E8472C;color:#ffffff;text-decoration:none;padding:13px 28px;border-radius:6px;font-weight:700;font-size:14px;">
                        Reply to ${eName} →
                      </a>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="background:#f9f9f9;padding:16px 32px;border-top:1px solid #eee;">
                    <p style="margin:0;font-size:12px;color:#aaa;text-align:center;">AI Advanced Gen · ${escapeHtml(process.env.GMAIL_USER ?? '')}</p>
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
  const eName  = escapeHtml(name);
  const eEmail = escapeHtml(email);

  await getTransporter().sendMail({
    from: `"AI Advanced Gen" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: 'We received your message — AI Advanced Gen',
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 20px;">
            <tr><td>
              <table width="600" cellpadding="0" cellspacing="0" style="margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;">

                <tr>
                  <td style="background:#080707;padding:32px;">
                    <p style="margin:0;color:#E8472C;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:monospace;">AI Advanced Gen</p>
                    <h1 style="margin:10px 0 0;color:#ffffff;font-size:24px;font-weight:700;line-height:1.2;">Message received,<br/>${eName}.</h1>
                  </td>
                </tr>

                <tr>
                  <td style="padding:36px 32px;">
                    <p style="margin:0 0 20px;color:#444;font-size:16px;line-height:1.7;">
                      Thanks for reaching out. We have received your message and will get back to you within <strong>1 business day</strong>.
                    </p>
                    <p style="margin:0 0 28px;color:#444;font-size:16px;line-height:1.7;">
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
                            <span style="display:inline-block;background:#E8472C;color:#fff;font-size:10px;font-weight:700;font-family:monospace;padding:3px 6px;border-radius:3px;">${num}</span>
                          </td>
                          <td style="padding-left:12px;">
                            <strong style="color:#1a1a1a;font-size:15px;">${title}</strong>
                            <p style="margin:4px 0 0;color:#777;font-size:14px;line-height:1.5;">${desc}</p>
                          </td>
                        </tr>
                      </table>
                    `).join('')}

                    <div style="margin-top:32px;padding:20px;background:#f9f9f9;border-radius:6px;text-align:center;">
                      <p style="margin:0 0 4px;color:#888;font-size:12px;">Prefer to talk now?</p>
                      <a href="mailto:${eEmail}" style="color:#E8472C;font-size:14px;font-weight:700;text-decoration:none;">${escapeHtml(process.env.GMAIL_USER ?? '')}</a>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="background:#f9f9f9;padding:16px 32px;border-top:1px solid #eee;">
                    <p style="margin:0;font-size:12px;color:#aaa;text-align:center;">AI Advanced Gen · Building AI systems for ambitious businesses worldwide.</p>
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
