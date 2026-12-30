// Mobile drawer close on outside tap, Escape, link tap, or desktop resize.

export function initNav() {
  const menu = document.querySelector('[data-mob-menu]');
  if (!menu) return;

  const moves = document.documentElement.classList.contains('has-motion');
  const close = () => {
    if (!menu.open || menu.classList.contains('closing')) return;
    if (!moves) {
      menu.open = false;
      return;
    }
    menu.classList.add('closing');
    setTimeout(() => {
      menu.open = false;
      menu.classList.remove('closing');
    }, 190);
  };

  menu.querySelector('summary').addEventListener('click', (e) => {
    if (!menu.open) return;
    e.preventDefault();
    close();
  });

  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));

  document.addEventListener(
    'click',
    (e) => {
      if (menu.open && !menu.contains(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    },
    { capture: true },
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) {
      close();
      menu.querySelector('summary')?.focus();
    }
  });

  window.matchMedia('(min-width: 64rem)').addEventListener('change', (e) => e.matches && close());
}
