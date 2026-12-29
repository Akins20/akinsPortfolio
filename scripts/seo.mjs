// Writes everything search engines and link previews read, on every page:
// the search text (src/seo/pages.json), the preview picture (src/seo/pictures.json),
// canonical address, page data, sitemap.xml, blog/feed.xml and robots.txt.
//
// A page's own picture is found by its name, so adding the file is enough:
//   /about          assets/img/og/og-about.jpg      (its words go in pictures.json)
//   /blog/<post>    blog/og/<post>.jpg              (also for the Building Rooster posts)
// Pictures of posts must stay under blog/og/: only there the worker keeps them
// back until the post is out. In sitemap.xml and feed.xml every entry is on one
// line, because the worker removes unreleased posts line by line.
import { access, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const read = (file) => readFile(join(ROOT, file), 'utf8');
const exists = (file) => access(join(ROOT, file)).then(() => true, () => false);

const base = JSON.parse(await read('site.config.json')).url.trim().replace(/\/+$/, '');
if (!/^https?:\/\//i.test(base)) throw new Error('site.config.json url must be an absolute HTTP(S) URL');
const texts = JSON.parse(await read('src/seo/pages.json'));
const pictures = JSON.parse(await read('src/seo/pictures.json'));
const schedule = JSON.parse(await read('worker/rooster-schedule.json'));

const SERIES = '/blog/building-rooster/';
const DEFAULT_PICTURE = '/assets/img/og.png';
const FEED = '/blog/feed.xml';
const NAMES = { '/about': 'About', '/journey': 'Journey', '/services': 'Services', '/contact': 'Contact', '/cv': 'CV', '/work/': 'Work', '/blog/': 'Blog', [SERIES]: 'Building Rooster' };

const htmlIn = async (dir, recursive = false) => (await readdir(join(ROOT, dir), { recursive })).filter((file) => file.endsWith('.html')).sort().map((file) => join(dir, file));
const pages = [...(await htmlIn('.')).filter((file) => file !== '404.html'), ...(await htmlIn('work')), ...(await htmlIn('blog', true))];
// URL path for a page file: index.html → /, work/index.html → /work/, about.html → /about
const urlPath = (page) => page === 'index.html' ? '/' : page.endsWith('/index.html') ? `/${page.replace(/index\.html$/, '')}` : `/${page.replace(/\.html$/, '')}`;
const isPost = (path) => path.startsWith('/blog/') && !path.endsWith('/');

const decode = (text) => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/gi, "'").replace(/&amp;/g, '&');
const encode = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function pictureFor(path, post) {
  const name = path === '/' ? 'home' : path.split('/').filter(Boolean).at(-1);
  if (post) {
    const own = `/blog/og/${name}.jpg`;
    if (await exists(own)) return { file: own, alt: `${post.headline}, a post by Elijah Ogunbiyi.`, own: true };
  } else {
    const own = `/assets/img/og/og-${name}.jpg`;
    if (await exists(own)) {
      if (!pictures.alt[own]) throw new Error(`${own} needs a line in src/seo/pictures.json that says what it shows`);
      return { file: own, alt: pictures.alt[own], own: true };
    }
  }
  const file = pictures.borrow[path] || DEFAULT_PICTURE;
  return { file, alt: pictures.alt[file], own: path === '/' };
}

function breadcrumbs(path, name) {
  const steps = [['/', 'Home']];
  if (path.startsWith('/work/') && path !== '/work/') steps.push(['/work/', NAMES['/work/']]);
  if (path.startsWith('/blog/') && path !== '/blog/') steps.push(['/blog/', NAMES['/blog/']]);
  if (path.startsWith(SERIES) && path !== SERIES) steps.push([SERIES, NAMES[SERIES]]);
  steps.push([path, name]);
  return {
    '@type': 'BreadcrumbList',
    '@id': `${base}${path}#breadcrumb`,
    itemListElement: steps.map(([step, label], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: base + step })),
  };
}

// The page's own data stays as it is on the page; this fills in what depends on
// the search text and the picture, and gives every page the same breadcrumbs.
function pageData(graph, path, text, picture) {
  const url = base + path;
  const nodes = [];
  for (const node of graph) {
    if (node['@type'] === 'BreadcrumbList') continue;
    if (node['@id'] && nodes.some((other) => other['@id'] === node['@id'])) continue;
    nodes.push(node);
  }
  const post = nodes.find((node) => node['@type'] === 'BlogPosting');
  if (post) {
    post.image = base + picture.file;
    return [...nodes, breadcrumbs(path, post.headline)];
  }
  if (path === '/') return nodes;

  const type = path === '/about' ? 'ProfilePage' : path === '/contact' ? 'ContactPage' : path === '/work/' ? 'CollectionPage' : 'WebPage';
  let page = nodes.find((node) => node['@id'] === `${url}#webpage`);
  const oldName = page?.breadcrumb?.itemListElement?.at(-1)?.name;
  if (!page) {
    page = { '@type': type, '@id': `${url}#webpage` };
    nodes.push(page);
  }
  Object.assign(page, {
    '@type': type,
    name: text.title,
    url,
    description: text.description,
    isPartOf: { '@id': `${base}/#website` },
    primaryImageOfPage: { '@type': 'ImageObject', url: base + picture.file },
    breadcrumb: { '@id': `${url}#breadcrumb` },
    ...(path === '/about' ? { mainEntity: { '@id': `${base}/#person` } } : {}),
  });
  const project = nodes.find((node) => node['@id'] === `${url}#project`);
  const name = NAMES[path] || project?.name || oldName;
  if (!name) throw new Error(`${path} has no name for its breadcrumbs: add it to NAMES in scripts/seo.mjs`);
  return [...nodes, breadcrumbs(path, name)];
}

const MANAGED = [
  /[ \t]*<!-- seo:start[\s\S]*?<!-- seo:end -->\n?/g,
  /[ \t]*<!-- SEO: absolute URLs[^\n]*-->\n?/g,
  /[ \t]*<title>[^<]*<\/title>\n?/g,
  /[ \t]*<meta (?:name="(?:description|robots|twitter:[^"]*)"|property="(?:og|article|profile):[^"]*") content="[^"]*"\s*\/?>\n?/g,
  /[ \t]*<link rel="canonical" [^>]*>\n?/g,
  /[ \t]*<link rel="alternate" type="application\/rss\+xml"[^>]*>\n?/g,
];

function headBlock(path, text, picture, post) {
  const url = base + path;
  const kind = post || (path.startsWith('/work/') && path !== '/work/') ? 'article' : path === '/about' ? 'profile' : 'website';
  const title = encode(text.title);
  const description = encode(text.description);
  const image = base + picture.file;
  const alt = encode(picture.alt);
  return [
    '<!-- seo:start (written by scripts/seo.mjs from src/seo/) -->',
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
    `<link rel="canonical" href="${url}">`,
    `<link rel="alternate" type="application/rss+xml" title="Elijah Ogunbiyi's blog" href="${base}${FEED}">`,
    `<meta property="og:type" content="${kind}">`,
    '<meta property="og:locale" content="en_GB">',
    '<meta property="og:site_name" content="Elijah Ogunbiyi">',
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:alt" content="${alt}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    ...(post ? [`<meta property="article:published_time" content="${post.datePublished}">`, `<meta property="article:author" content="${base}/about">`] : []),
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="twitter:image:alt" content="${alt}">`,
    '<!-- seo:end -->',
  ].map((line) => `  ${line}\n`).join('');
}

const LD = /(<script type="application\/ld\+json">\n?)([\s\S]*?)(\n?\s*<\/script>)/;
const written = [];
for (const page of pages) {
  const path = urlPath(page);
  let html = await read(page);
  const data = LD.exec(html);
  if (!data) throw new Error(`${page} has no page data (application/ld+json)`);
  const graph = JSON.parse(data[2])['@graph'];
  const post = isPost(path) ? graph.find((node) => node['@type'] === 'BlogPosting') : undefined;
  if (isPost(path) && !post) throw new Error(`${page} is a post without BlogPosting data`);

  const text = texts[path] || {
    title: decode(/<title>([^<]*)<\/title>/.exec(html)[1]),
    description: decode(/<meta name="description" content="([^"]*)"/.exec(html)[1]),
  };
  const picture = await pictureFor(path, post);
  const nodes = pageData(graph, path, text, picture);

  // Page data is not covered by data-release: a post named here is visible to
  // search engines at once, so only the post's own page may name it.
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 2);
  const early = Object.keys(schedule).filter((other) => other !== path && (json.includes(`${other}"`) || json.includes(`${other}#`)));
  if (early.length) throw new Error(`${page}: the page data names ${early.length} posts of the series, also before they are out (${early[0]}). Run python3 scripts/building-rooster/generate.py .`);

  html = html.replace(LD, (_, open, __, close) => open + json.replace(/</g, '\\u003c').split('\n').map((line) => `  ${line}`).join('\n') + close);
  for (const pattern of MANAGED) html = html.replace(pattern, '');
  const viewport = /<meta name="viewport"[^>]*>\n/;
  if (!viewport.test(html)) throw new Error(`${page} has no viewport tag, which the search text comes after`);
  html = html.replace(viewport, (tag) => tag + headBlock(path, text, picture, post));
  await writeFile(join(ROOT, page), html);
  written.push({ path, text, picture, post });
}

const notFound = await read('404.html');
if (!/<meta\s+name="robots"/i.test(notFound)) await writeFile(join(ROOT, '404.html'), notFound.replace('</head>', '  <meta name="robots" content="noindex, follow">\n</head>'));

await writeFile(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);

const entry = ({ path, picture }) => `  <url><loc>${base}${path}</loc>${picture.own ? `<image:image><image:loc>${base}${picture.file}</image:loc></image:image>` : ''}</url>`;
await writeFile(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${written.map(entry).join('\n')}
</urlset>
`);

const released = ({ path, post }) => new Date(schedule[path] || `${post.datePublished}T00:00:00Z`);
const posts = written.filter((page) => page.post).sort((a, b) => released(b) - released(a) || a.path.localeCompare(b.path));
const item = (page) => `    <item><title>${encode(page.post.headline)}</title><link>${base}${page.path}</link><guid isPermaLink="true">${base}${page.path}</guid><pubDate>${released(page).toUTCString()}</pubDate><description>${encode(page.text.description)}</description></item>`;
await writeFile(join(ROOT, 'blog/feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Elijah Ogunbiyi's blog</title>
    <link>${base}/blog/</link>
    <atom:link href="${base}${FEED}" rel="self" type="application/rss+xml"/>
    <description>${encode(texts['/blog/'].description)}</description>
    <language>en-GB</language>
${posts.map(item).join('\n')}
  </channel>
</rss>
`);
const shared = written.filter((page) => !page.picture.own);
console.log(`SEO: ${written.length} pages, ${posts.length} posts in the feed, ${written.length - shared.length} pages with their own picture, ${shared.length} without${shared.length ? ` (${shared.slice(0, 4).map((page) => page.path).join(', ')}${shared.length > 4 ? ', …' : ''})` : ''}`);
