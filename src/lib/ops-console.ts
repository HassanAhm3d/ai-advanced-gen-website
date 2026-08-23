interface LeadData {
  name: string;
  email: string;
  bizType: string;
  budget: string;
  message: string;
}

export async function notifyOpsConsole(data: LeadData) {
  const url = process.env.OPS_CONSOLE_INGEST_URL;
  const token = process.env.OPS_CONSOLE_INGEST_TOKEN;

  if (!url || !token) {
    console.warn('Ops console not configured — skipping lead notify');
    return;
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
