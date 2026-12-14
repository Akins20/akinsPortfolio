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
  'work',
  'blog',
  'assets',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'favicon.ico',
  '_headers', // Cloudflare Pages: caching and security headers
];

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
