// Copies the shared sidebar header, footer (src/partials/*.html), and unified head
// bootstrap (light-default theme + dark persistence + favicon + Plex Sans preload)
// into every page so dark mode and icons stay consistent across all 105+ pages.
// Runs on `npm run dev` and `npm run build`; or on its own: node scripts/partials.mjs

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const NAMES = ['header', 'footer'];
const TOP_PAGES = ['about.html', 'journey.html', 'services.html', 'contact.html', 'cv.html'];

const HEAD_SCRIPT = `<script>
    document.documentElement.classList.add('js');
    try {
      if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.dataset.theme = 'dark';
        var m = document.querySelector('meta[name="theme-color"]');
        if (m) m.content = '#090a0d';
      }
      if (sessionStorage.getItem('eli-visited') === '1') {
        document.documentElement.classList.add('brand-seen');
      }
    } catch (e) {}
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('has-motion');
    }
  </script>`;

function currentHref(page) {
  if (page.startsWith('work/')) return '/work/';
  if (page.startsWith('blog/')) return '/blog/';
  if (TOP_PAGES.includes(page)) return `/${page.replace(/\.html$/, '')}`;
  return null;
}

function normalizeHead(html) {
  let out = html;
  // Normalize theme-color to crisp white light default
  out = out.replace(/<meta name="theme-color" content="[^"]*">/g, '<meta name="theme-color" content="#ffffff">');
  // Remove legacy Fraunces font preload
  out = out.replace(/[ \t]*<link rel="preload" href="\/assets\/fonts\/fraunces-var\.woff2"[^>]*>\n?/g, '');
  // Ensure SVG favicon is present before favicon.ico
  if (!out.includes('href="/assets/img/favicon.svg"')) {
    out = out.replace(
      /([ \t]*)<link rel="icon" href="\/favicon\.ico"/,
      '$1<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">\n$1<link rel="icon" href="/favicon.ico"',
    );
  }
  // Replace any inline theme/js bootstrap script in <head> with the unified light-default script
  out = out.replace(
    /<script>\s*document\.documentElement\.classList\.add\('js'\);[\s\S]*?<\/script>/,
    HEAD_SCRIPT,
  );
  return out;
}

export async function syncPartials() {
  const partials = {};
  for (const name of NAMES) {
    partials[name] = (await readFile(join(ROOT, 'src/partials', `${name}.html`), 'utf8'))
      .trim()
      .replaceAll('{{year}}', String(new Date().getFullYear()));
  }

  const work = (await readdir(join(ROOT, 'work'))).filter((f) => f.endsWith('.html')).map((f) => `work/${f}`);
  const blog = (await readdir(join(ROOT, 'blog'), { recursive: true })).filter((f) => f.endsWith('.html')).map((f) => `blog/${f}`);
  const changed = [];
  for (const page of ['index.html', '404.html', ...TOP_PAGES, ...work, ...blog]) {
    const file = join(ROOT, page);
    const before = await readFile(file, 'utf8');
    let after = normalizeHead(before);
    for (const name of NAMES) {
      let block = partials[name];
      const current = name === 'header' && currentHref(page);
      if (current) {
        block = block.replaceAll(`class="nav-link" href="${current}"`, `class="nav-link" href="${current}" aria-current="page"`);
      }
      const re = new RegExp(`^([ \\t]*)<!-- ${name} -->[\\s\\S]*?<!-- /${name} -->`, 'm');
      after = after.replace(re, (_, indent) => {
        const body = block.split('\n').map((line) => (line ? indent + line : line)).join('\n');
        return `${indent}<!-- ${name} -->\n${body}\n${indent}<!-- /${name} -->`;
      });
    }
    if (after !== before) {
      await writeFile(file, after);
      changed.push(page);
    }
  }
  console.log(`partials: ${changed.length ? `${changed.length} pages updated` : 'all pages up to date'}`);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('partials.mjs')) {
  await syncPartials();
}
