// Things that arrive as you scroll. Only what is still below the screen when this loads is ever held back,
// so nothing you can already see disappears, and without this file the page is simply complete.

const HEADINGS = '.section-h2, .closing-h2, .band-title, .journey-step-title, .prose-case > h2, .blog-featured-title';
const PICTURES = '.work-grid .project-plate, .service-feature .project-plate, .shot, .cv-proof-shot, .blog-shot-frame, .arch-stage, .part-cover, .diagram, .about-portrait';
const ROWS = '.line-list > *, .series-list > *, .part-list > *, .service-points > *, .how-step, .cv-proof-row, .faq, .case-facts > *, .contact-grid .field-group, .project-head, .project-copy, .closing-copy, .closing-actions, .how-choice, .author-note, .blog-post-nav > *';

export function initReveal() {
  const waiting = new Set();
  const show = (el) => {
    if (!waiting.delete(el)) return;
    el.classList.add('here');
    el.classList.remove('wait');
    watcher.unobserve(el);
  };
  const watcher = new IntersectionObserver((entries) => {
    let turn = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (entry.target.dataset.in === 'row') entry.target.style.setProperty('--turn', `${Math.min(turn++, 8) * 55}ms`);
      show(entry.target);
    }
  }, { rootMargin: '0px 0px -9% 0px', threshold: 0.01 });

  const hold = (selector, how, prepare) => {
    document.querySelectorAll(`main ${selector.split(', ').join(', main ')}`).forEach((el) => {
      if (el.dataset.in || el.getBoundingClientRect().top < window.innerHeight) return;
      if (prepare && !prepare(el)) return;
      el.dataset.in = how;
      el.classList.add('wait');
      waiting.add(el);
      watcher.observe(el);
    });
  };
  hold(HEADINGS, 'words', splitWords);
  hold(PICTURES, 'picture');
  hold(ROWS, 'row');

  // Tabbing, printing or a page restored from history must never meet something hidden.
  document.addEventListener('focusin', (e) => waiting.forEach((el) => el.contains(e.target) && show(el)));
  window.addEventListener('beforeprint', () => waiting.forEach(show));

  initCounts();
  initFlow();
  initCovers();
  initReadingBar();
}

function splitWords(heading) {
  if (heading.children.length) return true;
  const words = heading.textContent.trim().split(/\s+/);
  heading.textContent = '';
  words.forEach((word, i) => {
    const slot = document.createElement('span');
    const inner = document.createElement('span');
    slot.className = 'word';
    inner.textContent = word;
    inner.style.transitionDelay = `${Math.min(i, 12) * 38}ms`;
    slot.append(inner);
    heading.append(...(i ? [' ', slot] : [slot]));
  });
  return true;
}

function once(elements, run, options = { threshold: 0.4 }) {
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      seen.unobserve(entry.target);
      run(entry.target);
    }
  }, options);
  elements.forEach((el) => seen.observe(el));
}

/* Numbers in the "At a glance" column count up to their value. */
function initCounts() {
  once(document.querySelectorAll('.about-facts-aside dt'), (el) => {
    const [, digits, rest] = el.textContent.trim().match(/^(\d+)(.*)$/) || [];
    if (!digits) return;
    const goal = Number(digits);
    const start = performance.now();
    const time = 500 + Math.min(goal, 100) * 7;
    el.style.fontVariantNumeric = 'tabular-nums';
    const tick = (now) => {
      const k = Math.min(1, (now - start) / time);
      el.textContent = Math.round(goal * (1 - (1 - k) ** 3)) + rest;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* "How it works": the arrows draw, then a dot walks the route and lights each step it reaches. */
function initFlow() {
  document.querySelectorAll('.how-flow').forEach((flow) => {
    const stops = [...flow.querySelectorAll('.how-flow-node')];
    const steps = [...(flow.parentElement.querySelector('.how-steps')?.children || [])];
    const dot = document.createElement('li');
    dot.className = 'how-packet';
    dot.setAttribute('aria-hidden', 'true');
    flow.append(dot);
    flow.classList.add('waiting');
    let inView = false;
    let walking = false;
    let rounds = 0;

    const centre = (el) => `translate(${el.offsetLeft + el.offsetWidth / 2}px, ${el.offsetTop + el.offsetHeight / 2}px)`;
    const light = (i) => {
      stops.forEach((el, k) => el.classList.toggle('lit', k === i));
      if (steps.length === stops.length) steps.forEach((el, k) => el.classList.toggle('lit', k === i));
    };
    const walk = async () => {
      if (walking) return;
      walking = true;
      rounds += 1;
      dot.classList.add('on');
      for (let i = 0; i < stops.length && inView; i++) {
        if (i) await dot.animate({ transform: [centre(stops[i - 1]), centre(stops[i])] }, { duration: 620, easing: 'ease-in-out', fill: 'forwards' }).finished;
        light(i);
        await new Promise((done) => setTimeout(done, 620));
      }
      light(-1);
      dot.classList.remove('on');
      walking = false;
      if (inView && rounds < 3) setTimeout(() => inView && walk(), 1500);
    };
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) return;
      flow.classList.remove('waiting');
      if (rounds < 3) setTimeout(walk, 900);
    }, { threshold: 0.55 }).observe(flow);
    flow.addEventListener('pointerenter', () => {
      if (inView) walk();
    });
  });
}

/* The line drawings on the series pages draw themselves. */
function initCovers() {
  once(document.querySelectorAll('.part-cover-svg'), (svg) => {
    svg.querySelectorAll('.cv-l :is(path, line, polyline, circle, rect), path.cv-l').forEach((line, i) => {
      if (line.hasAttribute('stroke-dasharray') || !line.getTotalLength) return;
      const long = line.getTotalLength();
      line.animate([{ strokeDasharray: `${long} ${long}`, strokeDashoffset: long }, { strokeDasharray: `${long} ${long}`, strokeDashoffset: 0 }], { duration: 1100, delay: Math.min(i, 12) * 70, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'backwards' });
    });
    svg.querySelectorAll('.cv-f > *').forEach((part, i) => {
      part.style.transformBox = 'fill-box';
      part.style.transformOrigin = 'center';
      part.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 520, delay: Math.min(i, 40) * 22, easing: 'cubic-bezier(0.34, 1.5, 0.64, 1)', fill: 'backwards' });
    });
  }, { threshold: 0.25 });
}

/* How far through a post you are. */
function initReadingBar() {
  const text = document.querySelector('main .prose-case');
  if (!text || !/^\/blog\/.+/.test(window.location.pathname)) return;
  const bar = document.createElement('div');
  bar.className = 'reading-bar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  let frame = 0;
  const draw = () => {
    frame = 0;
    const box = text.getBoundingClientRect();
    const through = (window.innerHeight * 0.6 - box.top) / box.height;
    bar.style.transform = `scaleX(${Math.max(0, Math.min(1, through))})`;
  };
  const ask = () => (frame ||= requestAnimationFrame(draw));
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask, { passive: true });
  draw();
}
