// Theme: light is ALWAYS the default for every visitor (even on dark devices).
// Dark activates only when toggled by the visitor and is remembered in localStorage.

const KEY = 'theme';
const COLORS = { light: '#ffffff', dark: '#090a0d' };

export function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.dataset.theme = 'dark';
  } else {
    delete root.dataset.theme;
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[theme]);
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
  });
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode: toggle still works for this visit */
  }
  document.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
}

export function initTheme() {
  const dark = currentTheme() === 'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(dark));
    btn.addEventListener('click', () => spread(btn, currentTheme() === 'dark' ? 'light' : 'dark'));
  });
}

// The new colours grow out of the button as a circle where the browser can do that, and simply appear elsewhere.
function spread(btn, theme) {
  const root = document.documentElement;
  if (!document.startViewTransition || !root.classList.contains('has-motion')) {
    setTheme(theme);
    return;
  }
  const box = btn.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.classList.add('theme-spread', 'theme-changed');
  const change = document.startViewTransition(() => setTheme(theme));
  change.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 620, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
  change.finished.finally(() => {
    root.classList.remove('theme-spread');
    setTimeout(() => root.classList.remove('theme-changed'), 500);
  });
}
