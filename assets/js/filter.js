// /work: filter projects by niche. Without JS every project shows.

export function initFilter() {
  const bar = document.querySelector('[data-filter-bar]');
  if (!bar) return;
  const items = [...document.querySelectorAll('[data-tags]')];
  const count = document.querySelector('[data-filter-count]');

  const moves = document.documentElement.classList.contains('has-motion');
  const DRAWINGS = { all: 'grid', mobile: 'phone', ecommerce: 'bag', marketplace: 'flower', media: 'tv', ai: 'voice' };

  // Projects that stay slide to their new place, and the ones that join grow in.
  const rearrange = (tag) => {
    const before = new Map(items.filter((item) => !item.hidden).map((item) => [item, item.getBoundingClientRect()]));
    apply(tag);
    items.forEach((item) => {
      item.classList.remove('wait');
      item.querySelectorAll('.wait').forEach((el) => el.classList.remove('wait'));
      if (item.hidden) return;
      const from = before.get(item);
      const to = item.getBoundingClientRect();
      const frames = from
        ? [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }]
        : [{ opacity: 0, transform: 'translateY(34px) scale(0.94)' }, { opacity: 1, transform: 'none' }];
      item.animate(frames, { duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
    document.dispatchEvent(new CustomEvent('dots', { detail: { shape: DRAWINGS[tag] } }));
  };

  const apply = (tag) => {
    let shown = 0;
    for (const item of items) {
      const match = tag === 'all' || item.dataset.tags.split(' ').includes(tag);
      item.hidden = !match;
      if (match) shown += 1;
    }
    bar.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === tag)));
    if (count) count.textContent = `${shown} project${shown === 1 ? '' : 's'}`;
  };

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (btn) (moves ? rearrange : apply)(btn.dataset.filter);
  });
  apply('all');
}
