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

export async function appendToSheet(data: LeadData) {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const sheetId = process.env.GOOGLE_SHEETS_ID;

  if (!json || !sheetId) {
    console.warn('Google Sheets not configured — skipping lead log');
    return;
  }

  // Lazy-load googleapis (large package) so it doesn't inflate the
  // /api/contact serverless cold start when Sheets isn't in the hot path.
  const { google } = await import('googleapis');

  // Env loaders (dotenv locally) may collapse the private key's "\n"
  // escapes into real newlines, which breaks JSON string literals. The
  // only newlines ever present live inside the key, so re-escaping them
  // is a precise repair; clean values (e.g. Vercel) parse first try.
  let credentials;
  try {
    credentials = JSON.parse(json);
  } catch {
    credentials = JSON.parse(json.replace(/\r?\n/g, '\\n'));
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'Leads!A:F',
    valueInputOption: 'RAW',
    requestBody: {
      values: [[
        new Date().toLocaleString('en-CA', { timeZone: 'America/Toronto' }),
        data.name,
        data.email,
        data.bizType,
        data.budget || 'Not specified',
        data.message,
      ]],
    },
  });
}
