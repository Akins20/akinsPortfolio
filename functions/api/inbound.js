// Cloudflare Pages Function: POST /api/inbound
// Same behaviour as api/inbound.js (the Vercel version), using Web Crypto instead of node:crypto:
// verifies the Resend (Svix) webhook signature, fetches the received email and forwards it to Gmail.
// Needs RESEND_API_KEY and RESEND_WEBHOOK_SECRET in Cloudflare → Pages → Settings → Variables and Secrets.

const INBOX = 'ogunbiye@gmail.com';
const SENDER = 'Elijah Ogunbiyi <contact@elijahogunbiyi.com>';
const MAX_ATTACHMENT_BYTES = 15 * 1024 * 1024;

const json = (status, payload) =>
  new Response(JSON.stringify(payload), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

const fromBase64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
function toBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}
function equalBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function verifyWebhook(payload, headers, secret) {
  const id = headers.get('svix-id');
  const timestamp = headers.get('svix-timestamp');
  const signatureHeader = headers.get('svix-signature');
  if (!id || !timestamp || !signatureHeader || !secret?.startsWith('whsec_')) return false;

  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false;

  const key = await crypto.subtle.importKey('raw', fromBase64(secret.slice('whsec_'.length)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const expected = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${id}.${timestamp}.${payload}`)));

  return signatureHeader.split(' ').some((part) => {
    const [version, value] = part.split(',');
    if (version !== 'v1' || !value) return false;
    try {
      return equalBytes(fromBase64(value), expected);
    } catch {
      return false;
    }
  });
}

async function resend(path, apiKey, options = {}) {
  const response = await fetch(`https://api.resend.com${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${apiKey}`, ...(options.headers || {}) },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || result.error || `Resend API returned ${response.status}`);
  return result;
}

export const onRequestPost = async ({ request, env }) => {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey || !env.RESEND_WEBHOOK_SECRET) return json(503, { error: 'Inbound email service is not configured.' });

  const rawBody = await request.text();
  if (!(await verifyWebhook(rawBody, request.headers, env.RESEND_WEBHOOK_SECRET))) {
    return json(401, { error: 'Invalid webhook signature.' });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json(400, { error: 'Invalid webhook JSON.' });
  }
  if (event.type !== 'email.received') return json(200, { received: true });
  const emailId = event.data?.email_id;
  if (!emailId) return json(400, { error: 'Missing received email ID.' });

  try {
    const result = await resend(`/emails/receiving/${encodeURIComponent(emailId)}`, apiKey);
    const email = result.data || result;
    const sender = String(email.from || event.data.from || 'Unknown sender');
    const subject = String(email.subject || event.data.subject || '(no subject)');
    const text = String(email.text || '').trim();
    const html = String(email.html || '').trim();
    const plain = text
      || html.replace(/<\/(p|div|br|li|h[1-6])\s*>/gi, '\n').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim()
      || '(This email has no readable text body.)';

    let attachments = [];
    try {
      const list = (await resend(`/emails/receiving/${encodeURIComponent(emailId)}/attachments`, apiKey)).data || [];
      let total = 0;
      for (const item of list) {
        if (!item.download_url || !item.filename) continue;
        const download = await fetch(item.download_url);
        if (!download.ok) continue;
        const bytes = new Uint8Array(await download.arrayBuffer());
        total += bytes.length;
        if (total > MAX_ATTACHMENT_BYTES) break;
        attachments.push({ filename: item.filename, content: toBase64(bytes) });
      }
    } catch (error) {
      console.error('Could not retrieve inbound attachments:', error);
      attachments = [];
    }

    const forwarded = [
      'Forwarded message received at contact@elijahogunbiyi.com',
      '',
      `From: ${sender}`,
      `To: ${(event.data.to || []).join(', ')}`,
      `Subject: ${subject}`,
      '',
      plain,
      attachments.length ? `\nAttachments: ${attachments.map((a) => a.filename).join(', ')}` : '',
    ].join('\n').trim();

    await resend('/emails', apiKey, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': `inbound-${emailId}` },
      body: JSON.stringify({
        from: SENDER,
        to: [INBOX],
        reply_to: sender,
        subject: `Fwd: ${subject}`,
        text: forwarded,
        ...(attachments.length ? { attachments } : {}),
      }),
    });
    return json(200, { received: true, forwarded: true });
  } catch (error) {
    console.error('Inbound email forwarding failed:', error);
    return json(500, { error: 'Could not forward received email.' });
  }
};
