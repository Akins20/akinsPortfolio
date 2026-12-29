// Decides what may be shown today. Posts of the Building Rooster series have a
// release time (rooster-schedule.json). Everything that can name a post before
// its time goes through here: its page, its picture, the sitemap and the feed.
import schedule from './rooster-schedule.json' with { type: 'json' };

const SERIES = '/blog/building-rooster/';
const PICTURES = '/blog/og/';
const RETIRED_WORK = new Set(['/work/otesc-store', '/work/postal']);

export function redirectTarget(pathname) {
  let key = pathname;
  try {
    key = decodeURIComponent(key);
  } catch {
    return null;
  }
  key = key.replace(/\/+$/, '').replace(/\.html$/i, '').toLowerCase();
  return RETIRED_WORK.has(key) ? '/work/' : null;
}

export const isReleased = (time, now) => Date.parse(time) <= Date.parse(now);

export function isHidden(pathname, now, times = schedule) {
  let key = pathname.replace(/\/+$/, '');
  try {
    key = decodeURIComponent(key);
  } catch {
    return true; // an address that cannot be read is never a page of ours
  }
  if (key.startsWith(PICTURES)) key = SERIES + key.slice(PICTURES.length).replace(/\.[a-z0-9]+$/i, '');
  const release = times[key.replace(/\.html$/, '')];
  return Boolean(release) && !isReleased(release, now);
}

// sitemap.xml and feed.xml have one entry on each line. A line goes when any
// address in it, of the page or of its picture, belongs to a hidden post.
export function withoutHidden(xml, now, times = schedule) {
  return xml
    .split('\n')
    .filter((line) => !(line.match(/https?:\/\/[^\s<>"']+/g) || []).some((address) => isHidden(new URL(address).pathname, now, times)))
    .join('\n');
}
