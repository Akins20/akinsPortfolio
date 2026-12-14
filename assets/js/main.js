// Entry point, loaded on every page. Pages work without it; this adds the
// header behaviour, theme toggle, copy-email, the contact form, the Lagos
// clock and the /work filter.

import { bindLinks } from './bind.js';
import { initNav } from './nav.js';
import { initTheme } from './theme.js';
import { initClock } from './clock.js';
import { initContact } from './contact.js';
import { initFilter } from './filter.js';
import { initEditorial } from './editorial.js';

bindLinks();
initNav();
initTheme();
initClock();
initContact();
initFilter();
initEditorial();

// The 404 page's maze loads only where it's used.
if (document.querySelector('[data-maze]')) import('./maze.js').then((m) => m.initMaze());
