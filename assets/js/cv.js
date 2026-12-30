// Role switcher for /cv.
// Without JS, all 6 role sections stay visible in order and anchor links jump to each.
// With JS, one role is shown at a time, synced with the URL hash (e.g. /cv#ai-engineer).

const DRAWINGS = {
  'full-stack-engineer': 'layers',
  'ai-engineer': 'chat',
  'backend-engineer': 'racks',
  'frontend-developer': 'site',
  'mobile-developer': 'phone',
  'web-designer': 'pen',
};

export function initCv() {
  const root = document.querySelector('[data-cv-page]');
  if (!root) return;

  const links = Array.from(root.querySelectorAll('[data-cv-role]'));
  const panels = Array.from(root.querySelectorAll('[data-cv-panel]'));
  if (!links.length || !panels.length) return;

  const valid = new Set(panels.map((p) => p.dataset.cvPanel));
  const defaultRole = panels[0].dataset.cvPanel;

  function showRole(slug, { updateHash = false, animate = true } = {}) {
    const target = valid.has(slug) ? slug : defaultRole;
    links.forEach((link) => {
      const active = link.dataset.cvRole === target;
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    panels.forEach((panel) => {
      const active = panel.dataset.cvPanel === target;
      panel.hidden = !active;
      panel.classList.remove('is-switching');
      if (active && animate) {
        void panel.offsetWidth;
        panel.classList.add('is-switching');
      }
    });
    if (animate) document.dispatchEvent(new CustomEvent('dots', { detail: { shape: DRAWINGS[target] } }));
    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, '', `#${target}`);
    }
  }

  const fromHash = () => window.location.hash.replace(/^#/, '');

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showRole(link.dataset.cvRole, { updateHash: true, animate: true });
    });
  });

  window.addEventListener('hashchange', () => {
    showRole(fromHash(), { updateHash: false, animate: true });
  });

  showRole(fromHash() || defaultRole, { updateHash: false, animate: false });
}
