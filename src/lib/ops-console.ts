/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import 'server-only';

interface LeadData {
  name: string;
  email: string;
  bizType: string;
  budget: string;
  message: string;
}

// Trim stray whitespace and invisible characters from env values.
function cleanEnv(value: string | undefined): string | undefined {
  return value?.replace(/^﻿/, '').trim() || undefined;
}

export async function notifyOpsConsole(data: LeadData) {
  const url = cleanEnv(process.env.OPS_CONSOLE_INGEST_URL);
  const token = cleanEnv(process.env.OPS_CONSOLE_INGEST_TOKEN);

  if (!url || !token) {
    throw new Error('Ops console not configured (OPS_CONSOLE_INGEST_URL / OPS_CONSOLE_INGEST_TOKEN)');
  }

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Ingest-Token': token,
    },
    body: JSON.stringify(data),
  });

  if (!resp.ok) {
    throw new Error(`Ops console ingest failed: ${resp.status} ${await resp.text()}`);
  }
}
