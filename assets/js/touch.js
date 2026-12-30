// Everything that answers a pointer or a finger: the ring that follows the mouse, buttons that lean towards it,
// ink where you press, underlines that slide between tabs, and questions that open smoothly.

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const PRESSABLE = '.main-btn, .btn-primary, .secondary-btn, .btn-secondary, .btn, .icon-btn, .mob-menu summary, .cv-link, .chapter-btn, .text-filter-btn, .cv-role-btn, .part-post, .line-row, .series-item, .short-row, .blog-post-nav-link, .faq summary, .mob-drawer a';
const LEANS = '.main-btn, .btn-primary, .secondary-btn, .btn-secondary, .icon-btn, .cv-link';

export function initTouch() {
  initInk();
  initSliders();
  initQuestions();
  initArrows();
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    initFollower();
    initLean();
  }
}

/* A press leaves ink inside what was pressed, or a ring at the fingertip when it was a picture or plain page. */
function initInk() {
  window.addEventListener('pointerdown', (e) => {
    if (e.button || !(e.target instanceof Element)) return;
    const el = e.target.closest(PRESSABLE);
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    if (el) {
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
      mark.className = 'ink';
      mark.style.cssText = `left:${x - reach}px;top:${y - reach}px;width:${reach * 2}px;height:${reach * 2}px`;
      el.classList.add('has-ink');
      el.append(mark);
    } else {
      mark.className = 'tap-ring';
      mark.style.cssText = `left:${e.clientX - 32}px;top:${e.clientY - 32}px`;
      document.body.append(mark);
    }
    mark
      .animate([{ transform: 'scale(0)', opacity: el ? 0.2 : 0.75 }, { opacity: el ? 0.16 : 0.5, offset: 0.45 }, { transform: 'scale(1)', opacity: 0 }], { duration: el ? 620 : 520, easing: EASE })
      .finished.finally(() => mark.remove());
  }, { passive: true });
}

/* One underline that travels to the chosen tab. In the menu it visits whatever the pointer is on. */
function initSliders() {
  const rails = [
    ['.chapter-rail', '[aria-pressed="true"]', false],
    ['.text-filter', '[aria-pressed="true"]', false],
    ['.cv-role-list', '[aria-current="true"]', false],
    ['.rail-nav', '', true],
  ];
  for (const [selector, chosen, hover] of rails) {
    const rail = document.querySelector(selector);
    if (!rail) continue;
    const bar = document.createElement(rail.tagName === 'UL' ? 'li' : 'span');
    bar.className = 'slider';
    bar.setAttribute('aria-hidden', 'true');
    rail.classList.add('has-slider');
    rail.append(bar);
    const go = (el) => {
      if (!el) {
        bar.style.opacity = '0';
        return;
      }
      const from = rail.getBoundingClientRect();
      const to = el.getBoundingClientRect();
      const scale = from.width / rail.offsetWidth || 1;
      bar.style.opacity = '1';
      bar.style.width = `${to.width / scale}px`;
      bar.style.transform = `translate(${(to.left - from.left) / scale}px, ${(to.bottom - from.top) / scale}px)`;
    };
    if (hover) {
      rail.addEventListener('pointerover', (e) => go(e.target.closest('a')));
      rail.addEventListener('pointerleave', () => go(null));
      continue;
    }
    const place = () => go(rail.querySelector(chosen));
    place();
    new MutationObserver(place).observe(rail, { subtree: true, attributeFilter: ['aria-pressed', 'aria-current'] });
    window.addEventListener('resize', place, { passive: true });
    document.fonts?.ready.then(place);
  }
}

/* Questions open and close by growing, not by jumping. */
function initQuestions() {
  document.querySelectorAll('details.faq').forEach((item) => {
    const summary = item.querySelector('summary');
    let running = null;
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      const opening = !item.open || item.classList.contains('closing');
      const from = item.offsetHeight;
      running?.cancel();
      item.classList.toggle('closing', !opening);
      if (opening) item.open = true;
      const to = opening ? item.scrollHeight + 1 : summary.offsetHeight + 1;
      item.style.overflow = 'clip';
      running = item.animate({ height: [`${from}px`, `${to}px`] }, { duration: 340, easing: EASE });
      running.onfinish = () => {
        if (!opening) item.open = false;
        item.classList.remove('closing');
        item.style.overflow = '';
      };
    });
  });
}

/* The arrow at the end of a link gets its own box, so it can fly off and come back. */
function initArrows() {
  document.querySelectorAll('main a, .site-footer a').forEach((link) => {
    const last = link.lastChild;
    const first = link.firstChild;
    if (last?.nodeType === 3 && /[→↗]\s*$/.test(last.data)) {
      const sign = last.data.trim().slice(-1);
      last.data = last.data.replace(/\s*[→↗]\s*$/, '') + space(link);
      link.append(arrow(sign, sign === '↗' ? 'up' : ''));
    } else if (first?.nodeType === 3 && /^\s*←/.test(first.data)) {
      first.data = space(link) + first.data.replace(/^\s*←\s*/, '');
      link.prepend(arrow('←', 'back'));
    }
  });
}
// Links laid out as a row already keep a gap between their parts.
const space = (link) => (parseFloat(getComputedStyle(link).columnGap) > 0 ? '' : '\u00a0');
function arrow(sign, way) {
  const el = document.createElement('span');
  el.className = `arrow ${way}`;
  el.textContent = sign;
  return el;
}

/* A ring that trails the mouse. It opens over links and says what a picture does. The real pointer stays. */
function initFollower() {
  const ring = document.createElement('div');
  ring.className = 'follower';
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<i></i><b></b>';
  document.body.append(ring);
  const word = ring.lastChild;
  let x = 0;
  let y = 0;
  let tx = 0;
  let ty = 0;
  let frame = 0;
  let before = 0;

  const tick = (now) => {
    const k = 1 - Math.exp(-(now - before) / 62);
    before = now;
    x += (tx - x) * k;
    y += (ty - y) * k;
    const pull = Math.min(0.32, Math.hypot(tx - x, ty - y) / 190);
    const turn = Math.atan2(ty - y, tx - x);
    ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    ring.firstChild.style.transform = `rotate(${turn}rad) scale(${1 + pull}, ${1 - pull * 0.7})`;
    frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(tick) : 0;
  };
  const kind = (el) => {
    if (el.closest('input, textarea, select')) return ['off'];
    const press = el.closest('a, button, summary');
    if (el.closest('.project-plate, .phone-stage')) return press ? ['say', 'See it'] : ['look'];
    if (el.closest(LEANS)) return ['off'];
    if (press) return ['link'];
    return el.closest('p, h1, h2, h3, li, dd, dt') ? ['text'] : [''];
  };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    if (!ring.classList.contains('on')) {
      x = tx;
      y = ty;
      ring.classList.add('on');
    }
    if (e.target instanceof Element) {
      const [state, label] = kind(e.target);
      ring.dataset.kind = state;
      if (label && word.textContent !== label) word.textContent = label;
    }
    if (!frame) {
      before = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }, { passive: true });
  window.addEventListener('pointerdown', () => ring.classList.add('down'), { passive: true });
  window.addEventListener('pointerup', () => ring.classList.remove('down'), { passive: true });
  document.addEventListener('pointerleave', () => ring.classList.remove('on'));
}

/* Buttons lean a few pixels towards the mouse and spring back when it goes. */
function initLean() {
  let held = null;
  let box = null;
  const drop = () => {
    if (!held) return;
    held.classList.remove('leaning');
    held.style.translate = '';
    held = null;
  };
  window.addEventListener('pointermove', (e) => {
    const el = e.target instanceof Element ? e.target.closest(LEANS) : null;
    if (el !== held) {
      drop();
      if (!el || el.disabled) return;
      held = el;
      box = el.getBoundingClientRect();
      el.classList.add('leaning');
    }
    if (!held) return;
    const dx = e.clientX - box.left - box.width / 2;
    const dy = e.clientY - box.top - box.height / 2;
    held.style.translate = `${(dx * 0.16).toFixed(1)}px ${(dy * 0.26).toFixed(1)}px`;
  }, { passive: true });
  window.addEventListener('scroll', drop, { passive: true });
  document.addEventListener('pointerleave', drop);
}
