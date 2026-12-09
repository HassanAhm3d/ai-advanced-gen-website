/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import 'server-only';
import { randomUUID } from 'node:crypto';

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

/**
 * Sends the lead to the CRM. Server to server only:
 * the CRM refuses requests that come from a browser, and the key never leaves
 * this function. The CRM matches a known person by email, so a repeat
 * submission adds to their timeline rather than making a duplicate.
 */
export async function sendToCrm(data: LeadData) {
  const url = cleanEnv(process.env.CRM_INTAKE_URL);
  const key = cleanEnv(process.env.CRM_INTAKE_KEY);
  if (!url || !key) throw new Error('CRM not configured (CRM_INTAKE_URL / CRM_INTAKE_KEY)');

  const message = data.budget ? `${data.message}\n\nBudget: ${data.budget}` : data.message;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': key },
    body: JSON.stringify({
      name: data.name,
      email: data.email,
      interest: data.bizType,
      message,
      page: 'aiadvancedgen.com contact form',
      idempotency_key: randomUUID(),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!resp.ok) {
    // The CRM's error text never contains the lead or the key, so it is safe to log.
    throw new Error(`CRM intake failed: ${resp.status} ${(await resp.text()).slice(0, 300)}`);
  }
}
