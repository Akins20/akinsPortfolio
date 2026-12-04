// Cloudflare Worker entry. Static files in dist/ are served straight from
// Cloudflare's asset store (see wrangler.jsonc); only /api/* reaches this code.
// The handlers are shared with the Pages Functions in functions/api/.

import { onRequestPost as contact } from '../functions/api/contact.js';
import { onRequestPost as inbound } from '../functions/api/inbound.js';

const ROUTES = { '/api/contact': contact, '/api/inbound': inbound };

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const handler = ROUTES[pathname];
    if (!handler) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
        status: 405,
        headers: { Allow: 'POST', 'Content-Type': 'application/json; charset=utf-8' },
      });
    }
    return handler({ request, env, ctx });
  },
};
