// Generate canonical URLs, crawler directives and a sitemap without fabricated modification dates.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const { url = '' } = JSON.parse(await readFile(join(ROOT, 'site.config.json'), 'utf8'));
const base = url.trim().replace(/\/+$/, '');
if (base && !/^https?:\/\//i.test(base)) throw new Error('site.config.json url must be an absolute HTTP(S) URL');

const workPages = (await readdir(join(ROOT, 'work'))).filter((file) => file.endsWith('.html')).sort();
const blogPages = (await readdir(join(ROOT, 'blog'), { recursive: true })).filter((file) => file.endsWith('.html')).sort();
const pages = ['index.html', 'about.html', 'journey.html', 'services.html', 'contact.html', ...workPages.map((file) => join('work', file)), ...blogPages.map((file) => join('blog', file))];
// URL path for a page file: index.html → /, work/index.html → /work/, about.html → /about
const urlPath = (page) => page === 'index.html' ? '/' : page.endsWith('/index.html') ? `/${page.replace(/index\.html$/, '')}` : `/${page.replace(/\.html$/, '')}`;

for (const page of pages) {
  const file = join(ROOT, page);
  const before = await readFile(file, 'utf8');
  let html = before;
  if (base) {
    const path = urlPath(page);
    const canonical = `${base}${path}`;
    html = html.replace(/(<link rel="canonical" href=")[^"]*(")/i, `$1${canonical}$2`);
    html = html.replace(/(<meta property="og:url" content=")[^"]*(")/i, `$1${canonical}$2`);
    html = html.replace(/(<meta property="og:image" content=")(?:https?:\/\/[^/]+)?(\/[^"]*)(")/i, `$1${base}$2$3`);
    html = html.replace(/(<meta name="twitter:image" content=")(?:https?:\/\/[^/]+)?(\/[^"]*)(")/i, `$1${base}$2$3`);
    // Only rewrite our own URLs (relative, or on this site's host): links to other
    // sites, such as a Play Store or GitHub page, must stay as they are.
    const ownHost = new RegExp(`^(?:https?://${new URL(base).host.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})?(/.*)$`);
    const rewriteOwn = (prefix, value, suffix) => {
      const own = ownHost.exec(value);
      return own ? `${prefix}${base}${own[1]}${suffix}` : `${prefix}${value}${suffix}`;
    };
    html = html.replace(/("image": ")([^"]*\/assets\/[^"]*)(")/g, (_, p, v, q) => rewriteOwn(p, v, q));
    html = html.replace(/("(?:url|item)": ")([^"]*)(")/g, (_, p, v, q) => rewriteOwn(p, v, q));
  }
  await writeFile(file, html);
}

const notFound = join(ROOT, '404.html');
try {
  let html = await readFile(notFound, 'utf8');
  if (!/<meta\s+name="robots"/i.test(html)) html = html.replace('</head>', '  <meta name="robots" content="noindex, follow">\n</head>');
  await writeFile(notFound, html);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

await writeFile(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ''}`);
if (base) {
  const urls = pages.map(urlPath);
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((path) => `  <url><loc>${base}${path}</loc></url>`).join('\n') +
    '\n</urlset>\n';
  await writeFile(join(ROOT, 'sitemap.xml'), xml);
  console.log(`SEO: canonical URLs updated; sitemap.xml written (${urls.length} pages; no fabricated lastmod dates)`);
} else {
  console.log('SEO: no url in site.config.json; canonical URLs remain relative and no sitemap is written');
}
