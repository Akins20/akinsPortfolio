// /work: filter projects by niche. Without JS every project shows.

export function initFilter() {
  const bar = document.querySelector('[data-filter-bar]');
  if (!bar) return;
  const items = [...document.querySelectorAll('[data-tags]')];
  const count = document.querySelector('[data-filter-count]');
  bar.hidden = false;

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
    if (btn) apply(btn.dataset.filter);
  });
  apply('all');
}
