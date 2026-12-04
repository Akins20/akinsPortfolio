// Cloudflare Pages Function: POST /api/contact
// Same behaviour as api/contact.js (the Vercel version): validates the form and
// sends it through Resend. Set RESEND_API_KEY in Cloudflare → Pages → Settings → Variables and Secrets.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INBOX = 'ogunbiye@gmail.com';
const SENDER = 'Elijah Ogunbiyi <contact@elijahogunbiyi.com>';

const json = (status, payload, headers = {}) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
  });

function originAllowed(origin) {
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname;
    return host === 'elijahogunbiyi.com'
      || host === 'www.elijahogunbiyi.com'
      || host === 'localhost'
      || host.endsWith('.pages.dev')
      || host.endsWith('.vercel.app');
  } catch {
    return false;
  }
}

export const onRequestPost = async ({ request, env }) => {
  if (!originAllowed(request.headers.get('origin'))) return json(403, { error: 'Request origin not allowed.' });

  const body = await request.json().catch(() => ({}));
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const message = String(body.message ?? '').trim();
  const topic = String(body.topic ?? '').trim().slice(0, 60);
  const honeypot = String(body._gotcha ?? '').trim();

  if (honeypot) return json(200, { ok: true });
  if (name.length < 2 || name.length > 120) return json(400, { error: 'Please enter a valid name.' });
  if (!EMAIL_RE.test(email) || email.length > 254) return json(400, { error: 'Please enter a valid email address.' });
  if (message.length < 10 || message.length > 10000) return json(400, { error: 'Please enter a message between 10 and 10,000 characters.' });

  if (!env.RESEND_API_KEY) return json(503, { error: 'Email service is not configured yet.' });

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: SENDER,
        to: [INBOX],
        reply_to: email,
        subject: `Portfolio enquiry from ${name}${topic ? ` (${topic})` : ''}`,
        text: `Name: ${name}\nEmail: ${email}${topic ? `\nTopic: ${topic}` : ''}\n\n${message}`,
      }),
    });
    if (!response.ok) {
      console.error('Resend contact send failed:', await response.text().catch(() => ''));
      return json(502, { error: 'The email provider could not send your message. Please try again later.' });
    }
    return json(200, { ok: true });
  } catch (error) {
    console.error('Contact email request failed:', error);
    return json(500, { error: 'Unable to send your message right now.' });
  }
};
