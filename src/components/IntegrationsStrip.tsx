/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
'use client';

export default function IntegrationsStrip() {
  const tools = [
    'Shopify',
    'HubSpot',
    'Salesforce',
    'Slack',
    'Zapier',
    'Make',
    'Gmail',
    'Notion',
    'Calendly',
    'GoHighLevel',
  ];

  return (
    <section className="integrations-strip">
      <div className="container">
        <p className="integrations-label">Works with the tools you already use</p>
        <div className="integrations-row">
          {tools.map((t) => (
            <span key={t} className="integration-tag">
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
