// Copies the deployable site into dist/, which is what Cloudflare Pages (or Vercel) serves.
// Working files (src/, scripts/, notes, package files) stay out of it.

import { access, cp, mkdir, rm } from 'node:fs/promises';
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

// Refuse to ship a broken page: an empty or truncated HTML file (for example
// from two builds writing at once) fails the build instead of going live.
async function checkPages(dir) {
  const { readdir, readFile } = await import('node:fs/promises');
  const bad = [];
  for (const entry of await readdir(dir, { recursive: true })) {
    if (!entry.endsWith('.html')) continue;
    const html = await readFile(join(dir, entry), 'utf8');
    if (html.length < 200 || !html.trimEnd().endsWith('</html>')) bad.push(entry);
  }
  if (bad.length) throw new Error(`Empty or truncated pages, not shipping: ${bad.join(', ')}`);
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
console.log('dist: every page is complete');
