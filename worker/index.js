// Cloudflare Worker entry. Static files in dist/ are served straight from
// Cloudflare's asset store (see wrangler.jsonc); only /api/*, /blog/* and
// /sitemap.xml reach this code. The API handlers are shared with the Pages
// Functions in functions/api/.

import { onRequestPost as contact } from '../functions/api/contact.js';
import { onRequestPost as inbound } from '../functions/api/inbound.js';
import { isHidden, isReleased, redirectTarget, withoutHidden } from './release.js';

const ROUTES = { '/api/contact': contact, '/api/inbound': inbound };

// The Building Rooster series is released three posts a week. Every post has a
// release time (worker/rooster-schedule.json, written by
// scripts/building-rooster/generate.py). Until then its page answers 404, and any
// element marked data-release="<time>" (cards, list items, next/previous links)
// is removed from pages, the sitemap and the feed (see release.js). No rebuild or deploy is needed for a
// post to appear: the check runs on every request.
const PAGE_MAX_AGE = 300; // a release shows up within five minutes
const XML_TYPES = {
  '/sitemap.xml': 'application/xml; charset=utf-8',
  '/blog/feed.xml': 'application/rss+xml; charset=utf-8',
};

async function notFound(request, env) {
  const missing = await env.ASSETS.fetch(new Request(new URL('/__not-released__', request.url), request));
  return new Response(missing.body, { status: 404, headers: missing.headers });
}

async function blogAndSitemap(request, env, url) {
  const now = new Date().toISOString();
  if (isHidden(url.pathname, now)) return notFound(request, env);

  const response = await env.ASSETS.fetch(request);
  if (response.status !== 200) return response;

  const xml = XML_TYPES[url.pathname];
  if (xml) {
    const headers = new Headers(response.headers);
    headers.set('Content-Type', xml);
    headers.set('Cache-Control', `public, max-age=${PAGE_MAX_AGE}`);
    return new Response(withoutHidden(await response.text(), now), { status: 200, headers });
  }

  if (!(response.headers.get('content-type') || '').includes('text/html')) return response;
  const rewritten = new HTMLRewriter()
    .on('[data-release]', {
      element(el) {
        if (!isReleased(el.getAttribute('data-release'), now)) el.remove();
      },
    })
    .transform(response);
  const headers = new Headers(rewritten.headers);
  headers.set('Cache-Control', `public, max-age=${PAGE_MAX_AGE}`);
  return new Response(rewritten.body, { status: rewritten.status, headers });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    const redirect = redirectTarget(pathname);
    if (redirect) return Response.redirect(new URL(redirect, url), 301);
    if (pathname.startsWith('/blog') || pathname === '/sitemap.xml') return blogAndSitemap(request, env, url);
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
