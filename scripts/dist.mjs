// Copies the deployable site into dist/, which is what Cloudflare Pages (or Vercel) serves.
// Working files (src/, scripts/, notes, package files) stay out of it.

import { access, cp, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'dist');
const ENTRIES = [
  'index.html',
  '404.html',
  'about.html',
  'journey.html',
  'services.html',
  'contact.html',
  'cv.html',
  'work',
  'blog',
  'assets',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'favicon.ico',
  '_headers', // Cloudflare Pages: caching and security headers
];

// Refuse to ship a broken page or a missing local image/srcset asset.
async function checkPages(dir) {
  const bad = [];
  const missingAssets = new Set();
  const checked = new Map();

  const exists = async (urlPath) => {
    const clean = urlPath.split('?')[0].split('#')[0];
    if (!clean.startsWith('/')) return true;
    if (checked.has(clean)) return checked.get(clean);
    const ok = await access(join(dir, clean)).then(() => true, () => false);
    checked.set(clean, ok);
    return ok;
  };

  for (const entry of await readdir(dir, { recursive: true })) {
    if (!entry.endsWith('.html')) continue;
    const html = await readFile(join(dir, entry), 'utf8');
    if (html.length < 200 || !html.trimEnd().endsWith('</html>')) bad.push(entry);

    // Check every local image src and srcset URL
    for (const m of html.matchAll(/<(?:img|source)\b[^>]*\bsrc="(\/[^"]+)"/g)) {
      if (!(await exists(m[1]))) missingAssets.add(`${entry} -> ${m[1]}`);
    }
    for (const m of html.matchAll(/<(?:img|source)\b[^>]*\bsrcset="([^"]+)"/g)) {
      for (const part of m[1].split(',')) {
        const url = part.trim().split(/\s+/)[0];
        if (url && url.startsWith('/') && !(await exists(url))) {
          missingAssets.add(`${entry} -> ${url}`);
        }
      }
    }
  }
  if (bad.length) throw new Error(`Empty or truncated pages, not shipping: ${bad.join(', ')}`);
  if (missingAssets.size) {
    throw new Error(`Missing local image assets, not shipping:\n  ${[...missingAssets].join('\n  ')}`);
  }
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);

const copied = [];
for (const entry of ENTRIES) {
  try {
    await access(join(ROOT, entry));
  } catch {
    continue; // optional files (e.g. sitemap.xml before a domain is set)
  }
  await cp(join(ROOT, entry), join(OUT, entry), { recursive: true });
  copied.push(entry);
}
console.log(`dist: ${copied.join(', ')}`);
await checkPages(OUT);
console.log('dist: every page and local image asset is complete');
