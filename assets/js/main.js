// Entry point loaded on every page. Pages work without JS; this adds theme
// switching, mobile drawer close, parallax/motion, Lagos clock, work filter,
// contact form validation, and the 404 maze where present.

import { bindLinks } from './bind.js';
import { initNav } from './nav.js';
import { initTheme } from './theme.js';
import { initClock } from './clock.js';
import { initMotion } from './motion.js';
import { initContact } from './contact.js';
import { initFilter } from './filter.js';
import { initCv } from './cv.js';

bindLinks();
initNav();
initTheme();
initClock();
initMotion();
initContact();
initFilter();
initCv();

// Pre-select topic on /contact?topic=... cleanly
const topicField = document.querySelector('[data-topic-select]');
if (topicField) {
  const param = new URLSearchParams(window.location.search).get('topic');
  if (param) {
    const match = Array.from(topicField.options).find(
      (o) => o.value.toLowerCase() === param.toLowerCase() || o.dataset.slug === param.toLowerCase(),
    );
    if (match) topicField.value = match.value;
  }
}

// The animations come after the page has painted, so they never hold up the words or pictures.
if (document.documentElement.classList.contains('has-motion')) {
  const later = (run) => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 700 }) : setTimeout(run, 120));
  import('./reveal.js').then((m) => m.initReveal());
  later(() => {
    import('./touch.js').then((m) => m.initTouch());
    import('./field.js')
      .then((m) => m.initField())
      .catch(() => document.documentElement.classList.add('no-dots'));
  });
}

// Browsers that can will fetch a page of this site while the pointer is still on its link.
if (HTMLScriptElement.supports?.('speculationrules')) {
  const rules = document.createElement('script');
  rules.type = 'speculationrules';
  rules.textContent = JSON.stringify({
    prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/assets/*' } }, { not: { href_matches: '/api/*' } }] }, eagerness: 'moderate' }],
  });
  document.head.append(rules);
}

// The 404 page's maze loads only where it is used.
if (document.querySelector('[data-maze]')) import('./maze.js').then((m) => m.initMaze());
