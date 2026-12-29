// Posts of the Building Rooster series must not be visible in any way before their release time.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { isHidden, isReleased, redirectTarget, withoutHidden } from '../worker/release.js';

const TIMES = { '/blog/building-rooster/early': '2026-12-14T06:00:00Z', '/blog/building-rooster/late': '2027-03-01T06:00:00Z' };
const NOW = '2026-12-29T09:00:00.000Z';
const hidden = (path, now = NOW) => isHidden(path, now, TIMES);

test('a post is hidden until its release time and visible from then on', () => {
  assert.equal(hidden('/blog/building-rooster/late'), true);
  assert.equal(hidden('/blog/building-rooster/early'), false);
  assert.equal(hidden('/blog/building-rooster/late', '2027-03-01T05:59:59.999Z'), true);
  assert.equal(hidden('/blog/building-rooster/late', '2027-03-01T06:00:00.000Z'), false);
});

test('a release time that cannot be read keeps the post back', () => {
  assert.equal(isReleased('soon', NOW), false);
  assert.equal(isReleased('', NOW), false);
});

test('other ways to write the address of a hidden post do not open it', () => {
  for (const path of ['/blog/building-rooster/late.html', '/blog/building-rooster/late/', '/blog/building-rooster/l%61te', '/blog/building-rooster%2Flate', '/blog/building-rooster/%E0%A4%A'])
    assert.equal(hidden(path), true, path);
});

test('the picture of a post follows the post', () => {
  assert.equal(hidden('/blog/og/late.jpg'), true);
  assert.equal(hidden('/blog/og/late.webp'), true);
  assert.equal(hidden('/blog/og/early.jpg'), false);
  assert.equal(hidden('/blog/og/when-the-free-plan-runs-out.jpg'), false);
});

test('pages that are not in the schedule are never hidden', () => {
  for (const path of ['/blog/', '/blog', '/blog/building-rooster/', '/blog/feed.xml', '/blog/when-the-free-plan-runs-out']) assert.equal(hidden(path), false, path);
});

test('the sitemap and the feed lose exactly the lines of hidden posts', () => {
  const site = 'https://elijahogunbiyi.com';
  const lines = [
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `<url><loc>${site}/blog/building-rooster/</loc></url>`,
    `<url><loc>${site}/blog/building-rooster/early</loc><image:image><image:loc>${site}/blog/og/early.jpg</image:loc></image:image></url>`,
    `<url><loc>${site}/blog/building-rooster/late</loc><image:image><image:loc>${site}/blog/og/late.jpg</image:loc></image:image></url>`,
    `<item><title>Late</title><link>${site}/blog/building-rooster/late</link><guid>${site}/blog/building-rooster/late</guid></item>`,
    `<item><title>Only a picture</title><media url="${site}/blog/og/late.jpg"/></item>`,
    '</urlset>',
  ];
  assert.deepEqual(withoutHidden(lines.join('\n'), NOW, TIMES).split('\n'), [lines[0], lines[1], lines[2], lines[6]]);
});

test('retired unfinished project pages redirect permanently to /work/', () => {
  for (const path of [
    '/work/otesc-store',
    '/work/otesc-store/',
    '/work/otesc-store.html',
    '/work/postal',
    '/work/postal/',
    '/work/postal.html',
  ]) {
    assert.equal(redirectTarget(path), '/work/', path);
  }
  for (const active of ['/work/', '/work/rooster', '/work/ogascounty', '/work/boldpetals', '/work/lettstv', '/work/freya']) {
    assert.equal(redirectTarget(active), null, active);
  }
});

test('the built sitemap and feed keep every entry on one line', async () => {
  const count = (text, pattern) => (text.match(pattern) || []).length;
  for (const [file, open, close] of [['sitemap.xml', /<url>/g, '</url>'], ['blog/feed.xml', /<item>/g, '</item>']]) {
    const xml = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    const lines = xml.split('\n').filter((line) => line.match(open));
    assert.ok(lines.length > 80, `${file} has entries`);
    for (const line of lines) assert.ok(count(line, open) === 1 && line.trimEnd().endsWith(close), line.slice(0, 120));
  }
});
