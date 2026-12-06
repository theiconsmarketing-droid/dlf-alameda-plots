import crypto from 'node:crypto';
import { after, NextResponse } from 'next/server';

const SITE_ORIGIN = process.env.SITE_ORIGIN || 'https://alamedaplotsbydlf.in';
const FORMSUBMIT_TARGET = process.env.FORMSUBMIT_TARGET || 'theiconsmarketing@gmail.com';
const SPREADSHEET_ID =
  process.env.GOOGLE_SHEETS_ID || '1dHUn884__C-k1mKZI59u0wxL4u5R4jGWx1kWIu5daXM';
const DEFAULT_APPS_SCRIPT_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbyhJLYh2xwHg9Dl7P0MpojRm0r0selMwSQ9VQVX2ROZ-u32DzpJfP-R3tyImHC7CWB2Fw/exec';
const DEFAULT_N8N_WEBHOOK_URL =
  'https://leo1.app.n8n.cloud/webhook/dlf-alameda-new-lead';

interface LeadPayload {
  name?: string;
  phone?: string;
  topic?: string;
  nextStep?: string;
  formSource?: string;
  pageUrl?: string;
  gclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

function normalizeIndianPhone(raw: string): string | undefined {
  const digits = raw.replace(/\D/g, '');
  const core =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith('0')
        ? digits.slice(1)
        : digits;
  if (/^[6-9]\d{9}$/.test(core) && !/^(\d)\1{9}$/.test(core)) return `+91${core}`;
}

function formatIstTimestamp(): string {
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(new Date());
  return `${formatted} IST`;
}

function base64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getServiceAccountToken(email: string, privateKey: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: email,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  );
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const signature = base64Url(signer.sign(privateKey.replace(/\\n/g, '\n')));

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claim}.${signature}`,
    }),
  });
  const tokenJson = (await tokenRes.json()) as { access_token?: string; error?: string };
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(tokenJson.error || `Token request failed (${tokenRes.status})`);
  }
  return tokenJson.access_token;
}

async function sendToFormSubmit(row: Record<string, string>) {
  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(FORMSUBMIT_TARGET)}`, {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: SITE_ORIGIN,
      Referer: `${SITE_ORIGIN}/`,
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
    body: JSON.stringify({
      _subject: `New DLF Alameda Plot Lead: ${row.phone}`,
      _template: 'table',
      _captcha: 'false',
      Name: row.name || 'Not Provided',
      Mobile: row.phone,
      Request: row.topic,
      Next_Step: row.nextStep || row.topic,
      Form_Source: row.formSource,
      Timestamp_IST: row.timestamp,
      Page_URL: row.pageUrl,
      GCLID: row.gclid || '-',
      UTM_Source: row.utm_source || '-',
      UTM_Medium: row.utm_medium || '-',
      UTM_Campaign: row.utm_campaign || '-',
    }),
  });

  const result = await res.json();
  if (!res.ok || ![true, 'true'].includes(result?.success) || /activat/i.test(result.message || '')) {
    throw new Error('Email provider did not confirm acceptance');
  }
}

async function sendToGoogleSheet(row: Record<string, string>) {
  const saEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const saKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if (saEmail && saKey && !process.env.GOOGLE_SHEETS_WEBHOOK_URL) {
    const token = await getServiceAccountToken(saEmail, saKey);
    const values = [
      [
        row.timestamp,
        row.name,
        row.phone,
        row.topic,
        row.nextStep,
        row.formSource,
        row.pageUrl,
        row.gclid,
        row.utm_source,
        row.utm_medium,
        row.utm_campaign,
        row.utm_term,
        row.utm_content,
      ],
    ];
    const apiUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/Sheet1!A:M:append?valueInputOption=USER_ENTERED`;
    const res = await fetch(apiUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Sheets API error (${res.status}): ${JSON.stringify(data)}`);
    }
    return { mode: 'service_account', status: res.status, data };
  }

  const webhookUrl =
    process.env.GOOGLE_SHEETS_WEBHOOK_URL || DEFAULT_APPS_SCRIPT_WEBHOOK_URL;
  const res = await fetch(webhookUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    redirect: 'follow',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(row),
  });
  if (!res.ok || (await res.json())?.ok !== true) {
    throw new Error('Sheet webhook did not confirm the append');
  }
}

async function sendToN8nWebhook(row: Record<string, string>) {
  const n8nWebhookUrl = process.env.N8N_LEAD_WEBHOOK_URL || DEFAULT_N8N_WEBHOOK_URL;
  if (!n8nWebhookUrl) return;
  const res = await fetch(n8nWebhookUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(row),
  });
  if (!res.ok) {
    throw new Error(`n8n webhook failed (${res.status})`);
  }
}

export async function POST(req: Request) {
  let body: LeadPayload;
  try {
    body = (await req.json()) as LeadPayload;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const normalizedPhone = normalizeIndianPhone(phone);
  if (!normalizedPhone) {
    return NextResponse.json(
      { ok: false, error: 'Valid 10-digit Indian mobile number is required' },
      { status: 400 }
    );
  }

  const row: Record<string, string> = {
    timestamp: formatIstTimestamp(),
    name: (body.name || '').trim() || 'Not Provided',
    phone,
    topic: (body.topic || 'Request Cost Sheet').trim(),
    nextStep: (body.nextStep || '').trim() || '-',
    formSource: (body.formSource || 'Website Form').trim(),
    pageUrl: (body.pageUrl || SITE_ORIGIN).trim(),
    gclid: (body.gclid || '').trim(),
    utm_source: (body.utm_source || '').trim(),
    utm_medium: (body.utm_medium || '').trim(),
    utm_campaign: (body.utm_campaign || '').trim(),
    utm_term: (body.utm_term || '').trim(),
    utm_content: (body.utm_content || '').trim(),
  };

  // Flush HTTP 200 immediately so /thank-you opens without waiting 2-5s for
  // upstream mail, Google Sheet, and n8n WhatsApp alert roundtrips, while completing all on Node.js.
  after(async () => {
    const [mailResult, sheetResult, n8nResult] = await Promise.allSettled([
      sendToFormSubmit(row),
      sendToGoogleSheet(row),
      sendToN8nWebhook(row),
    ]);
    if (mailResult.status === 'rejected') {
      console.error('[lead] FormSubmit error:', mailResult.reason);
    }
    if (sheetResult.status === 'rejected') {
      console.error('[lead] Google Sheet error:', sheetResult.reason);
    }
    if (n8nResult.status === 'rejected') {
      console.error('[lead] n8n webhook error:', n8nResult.reason);
    }
  });

  const response = NextResponse.json(
    { ok: true },
    { headers: { 'Cache-Control': 'private, no-store' } }
  );
  response.cookies.set('alameda_confirmation', crypto.randomUUID(), {
    httpOnly: true,
    secure: new URL(req.url).protocol === 'https:' || process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/thank-you',
    maxAge: 120,
  });
  return response;
}
