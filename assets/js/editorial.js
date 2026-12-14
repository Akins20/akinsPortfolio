// Editorial touches: a reading-progress bar on long pages, sections that ease in
// as they scroll into view, and the journey's chapter list tracking where you are.
// Everything is readable without it; reduced-motion users get no movement.

const REVEAL = [
  'main > header',
  'main > section',
  'main article > header',
  '.prose-case > h2',
  '.prose-case > figure',
  '.prose-case > blockquote',
  '.project-card',
  '.chapter',
].join(',');

function initReveal() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...document.querySelectorAll(REVEAL)];
  if (reduced || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  for (const el of items) {
    // Anything already on screen at load shows at once, so nothing flickers.
    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight * 0.9) continue;
    el.setAttribute('data-reveal', '');
    io.observe(el);
  }
}

function initProgress() {
  const article = document.querySelector('article, [data-progress]');
  if (!article) return;
  const bar = document.createElement('div');
  bar.className = 'read-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  let ticking = false;
  const update = () => {
    const rect = article.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
    bar.style.setProperty('--progress', done.toFixed(4));
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) requestAnimationFrame(update);
    ticking = true;
  }, { passive: true });
  update();
}

function initToc() {
  const links = [...document.querySelectorAll('.toc a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach((a) => a.removeAttribute('aria-current'));
        byId.get(entry.target.id)?.setAttribute('aria-current', 'true');
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  byId.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
}

export function initEditorial() {
  initReveal();
  initProgress();
  initToc();
}
