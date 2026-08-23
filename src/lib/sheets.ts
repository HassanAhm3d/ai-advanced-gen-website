import { google } from 'googleapis';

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

  const credentials = JSON.parse(json);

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
