// Dots that draw things. A small WebAssembly engine (src/wasm/field.c) moves them, WebGL paints them.
// There are two sets: the picture in a page's header, and the trail behind a pointer or a finger.
// Loaded after the page has painted. If anything here is missing, the page is simply a page without dots.

import { SHAPES, ROW } from './shapes.js';

const VERTEX = `attribute vec4 p;uniform vec2 size;uniform float ratio,mode;varying float ink,alpha;
void main(){gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);gl_PointSize=p.z*ratio;
float white=floor(p.w*.5);ink=mode>.5?white:p.w;alpha=mode>.5?(p.w-2.*white)/.98:1.;}`;
const FRAGMENT = `precision mediump float;uniform vec3 a,b;varying float ink,alpha;
void main(){float d=length(gl_PointCoord-.5);float s=(1.-smoothstep(.4,.5,d))*alpha;gl_FragColor=vec4(mix(a,b,ink)*s,s);}`;

function painter(canvas, mode, maxRatio) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const at = (name) => gl.getUniformLocation(program, name);
  const [size, ratioAt, modeAt, inkA, inkB] = ['size', 'ratio', 'mode', 'a', 'b'].map(at);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const slot = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(slot);
  gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1f(modeAt, mode);
  let ratio = 1;
  return {
    fit(w, h) {
      ratio = Math.min(window.devicePixelRatio || 1, maxRatio);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, w, h);
      gl.uniform1f(ratioAt, ratio);
    },
    inks(first, second) {
      gl.uniform3fv(inkA, first);
      gl.uniform3fv(inkB, second);
    },
    draw(points, count) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!count) return;
      gl.bufferData(gl.ARRAY_BUFFER, points.subarray(0, count * 4), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}

function readInk(name) {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().slice(1);
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}

const strokesFor = (name) => {
  if (name !== 'eli') return SHAPES[name];
  return [...document.querySelectorAll('.brand-mark path')].slice(0, 3).map((path, i) => [path.getAttribute('d'), 0, i === 1 ? 1 : 0]);
};

// Draws a shape off screen and reads back where its dots should sit: about `want` of them, on an even grid.
function plot(name, box, want, least) {
  const row = ROW[name];
  const parts = row
    ? row.map((part, i) => [part, box.x + (box.w - box.h) * (i / (row.length - 1)), box.y])
    : [[name, box.x + (box.w - box.h) / 2, box.y]];
  const scale = 2;
  const side = Math.ceil(box.h * scale);
  const pad = document.createElement('canvas');
  pad.width = pad.height = side;
  const pen = pad.getContext('2d', { willReadFrequently: true });
  const read = parts.map(([part, x, y]) => {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, side, side);
    pen.setTransform(side / 64, 0, 0, side / 64, 0, 0);
    pen.lineJoin = pen.lineCap = 'round';
    for (const [d, width, ink] of strokesFor(part)) {
      pen.fillStyle = pen.strokeStyle = ink ? '#f00' : '#00f';
      const path = new Path2D(d);
      if (width) {
        pen.lineWidth = width;
        pen.stroke(path);
      } else pen.fill(path);
    }
    return { x, y, pixels: pen.getImageData(0, 0, side, side).data };
  });
  let area = 0;
  for (const { pixels } of read) for (let i = 3; i < pixels.length; i += 16) if (pixels[i] > 127) area += 4;
  // A whole number of screen pixels between dots, or they come out uneven.
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const gap = Math.ceil(Math.max(least, Math.sqrt(area / (scale * scale) / want)) * ratio) / ratio;
  const spots = [];
  for (const { x, y, pixels } of read) {
    for (let v = gap / 2; v < box.h; v += gap) {
      for (let u = gap / 2; u < box.h; u += gap) {
        const i = (Math.floor(v * scale) * side + Math.floor(u * scale)) * 4;
        if (pixels[i + 3] > 127) spots.push([x + u, y + v, pixels[i] > 127 ? 1 : 0]);
      }
    }
  }
  return { spots, gap };
}

export async function initField() {
  const response = await fetch('/assets/wasm/field.wasm');
  if (!response.ok) throw new Error('no dots');
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  const engine = instance.exports;
  const modest = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
  startTrail(engine, modest);
  startPicture(engine, modest);
}

/* ---------- The trail ---------- */

const DARK_GROUND = '.rooster-band, .project-plate:not(.bold), .arch-stage, .main-btn, .btn-primary';

function startTrail(engine, modest) {
  const canvas = document.createElement('canvas');
  canvas.className = 'trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const paint = painter(canvas, 1, 1.5);
  if (!paint) {
    canvas.remove();
    return;
  }
  const points = new Float32Array(engine.memory.buffer, engine.trail(), 640 * 4);
  let frame = 0;
  let before = 0;
  let stale = true;
  let last = null;

  const fit = () => {
    paint.fit(window.innerWidth, window.innerHeight);
    paint.inks(readInk('--accent'), [1, 1, 1]);
    stale = false;
  };
  const tick = (now) => {
    const dt = Math.min(0.034, (now - before) / 1000 || 0.016);
    before = now;
    const alive = engine.step_trail(dt, now / 1000);
    paint.draw(points, alive);
    frame = alive && !document.hidden ? requestAnimationFrame(tick) : 0;
    if (!frame) canvas.classList.remove('on');
  };
  const wake = () => {
    if (stale) fit();
    if (frame) return;
    canvas.classList.add('on');
    before = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const onDark = (target) => (target instanceof Element && target.closest(DARK_GROUND) ? 1 : 0);

  const follow = (x, y, target, big) => {
    if (last) {
      const dx = x - last.x;
      const dy = y - last.y;
      const far = Math.hypot(dx, dy);
      if (far < 5) return;
      if (far < 260) {
        const dots = Math.min(modest ? 6 : 13, Math.ceil(far / 5));
        const ink = onDark(target);
        for (let i = 0; i < dots; i++) {
          const k = i / dots;
          engine.spill(1, last.x + dx * k, last.y + dy * k, dx * 1.8, dy * 1.8, 38, big ? 6.4 : 5.4, 0.85, ink);
        }
        wake();
      }
    }
    last = { x, y };
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') follow(e.clientX, e.clientY, e.target, false);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => follow(e.touches[0].clientX, e.touches[0].clientY, e.target, true), { passive: true });
  window.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY };
    engine.spill(modest ? 14 : 26, e.clientX, e.clientY, 0, 0, 230, 5.4, 0.75, onDark(e.target));
    wake();
  }, { passive: true });
  document.addEventListener('pointerleave', () => (last = null));
  document.addEventListener('dots', (e) => {
    if (!e.detail.burst) return;
    const { x, y } = e.detail.burst;
    engine.spill(70, x, y, 0, -40, 380, 6, 1.1, 0);
    wake();
  });
  window.addEventListener('resize', () => (stale = true), { passive: true });
  document.addEventListener('themechange', () => (stale = true));
}

/* ---------- The picture in the header ---------- */

function startPicture(engine, modest) {
  const host = document.querySelector('[data-dots]');
  if (!host) return;
  const wide = window.matchMedia('(min-width: 1024px)');
  const home = host.classList.contains('opening');
  if (!wide.matches && !home) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'dots';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  const paint = painter(canvas, 0, 2);
  if (!paint) {
    canvas.remove();
    document.documentElement.classList.add('no-dots');
    return;
  }

  let count = wide.matches ? (modest ? 1100 : 1800) : modest ? 700 : 1200;
  const target = new Float32Array(engine.memory.buffer, engine.shape(), 4096 * 3);
  const points = new Float32Array(engine.memory.buffer, engine.mark(), 4096 * 4);
  const plots = new Map();
  let box = null;
  let current = '';
  let dot = 3;
  let dotGoal = 3;
  let frame = 0;
  let before = 0;
  let slow = 0;
  let seen = true;
  let width = 0;
  const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, at: 0, reach: 0 };

  // The free space beside the heading on a laptop, the strip under it on a phone.
  const measure = () => {
    const area = host.getBoundingClientRect();
    const title = host.querySelector('h1');
    const range = document.createRange();
    if (!wide.matches) {
      const h1 = title.getBoundingClientRect();
      const h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dots-strip')) || 0;
      const room = Math.min(area.width - 40, 430);
      const tall = Math.min(h - 18, room * 0.27);
      return { x: h1.left - area.left, y: h1.bottom - area.top + (h - tall) / 2 + 2, w: room, h: tall };
    }
    let edge = 0;
    let top = Infinity;
    let bottom = 0;
    for (const el of host.querySelectorAll('h1, .page-lede')) {
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) {
        edge = Math.max(edge, r.right);
        top = Math.min(top, r.top);
        bottom = Math.max(bottom, r.bottom);
      }
    }
    const inner = title.closest('.pad') || host;
    const style = getComputedStyle(inner);
    const right = inner.getBoundingClientRect().right - parseFloat(style.paddingRight);
    const free = right - edge - 40;
    const h = Math.min(free, home ? area.height - 44 : 210, 230);
    if (h < 120) return null;
    const middle = home ? area.height / 2 : (top + bottom) / 2 - area.top;
    const w = Math.min(free, 380);
    return { x: right - area.left - w, y: Math.max(14, middle - h / 2), w, h };
  };

  const draw = () => paint.draw(points, count);
  const inks = () => paint.inks(readInk('--fg'), readInk('--accent'));

  const tick = (now) => {
    const gone = now - before;
    before = now;
    const dt = Math.min(0.03, gone / 1000 || 0.016);
    slow = gone > 25 && gone < 200 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 24 && count > 600) {
      count = Math.round(count * 0.6);
      plots.clear();
      slow = 0;
    }
    if (now - pointer.at > 90) pointer.vx = pointer.vy = 0;
    dot += (dotGoal - dot) * 0.08;
    const moving = engine.step_mark(count, dt, now / 1000, pointer.x, pointer.y, pointer.vx, pointer.vy, pointer.reach, dot);
    draw();
    frame = seen && !document.hidden && (moving > 1.2 || now - pointer.at < 120) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (frame || !seen || document.hidden) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const show = (name, sweep = 0.45) => {
    if (!box || !(name === 'eli' || SHAPES[name] || ROW[name])) return;
    current = name;
    if (!plots.has(name)) plots.set(name, plot(name, box, count, wide.matches ? 4.5 : 3.3));
    const { spots, gap } = plots.get(name);
    if (!spots.length) return;
    dotGoal = gap * 0.8;
    // Pair the nearest dots by position across the page, so they stream rather than tangle.
    const from = Array.from({ length: count }, (_, i) => i).sort((a, b) => points[a * 4] - points[b * 4]);
    const to = Array.from({ length: count }, (_, i) => spots[Math.floor((i * spots.length) / count)] || spots[0]).sort((a, b) => a[0] - b[0]);
    from.forEach((i, k) => target.set(to[k], i * 3));
    engine.morph(count, performance.now() / 1000, box.x, box.w, sweep);
    host.querySelectorAll('[data-dots-word]').forEach((word) => word.classList.toggle('on', word.dataset.dotsWord === name || name === 'trio'));
    wake();
  };

  const lay = () => {
    const area = host.getBoundingClientRect();
    width = window.innerWidth;
    box = measure();
    if (box) for (const side of ['x', 'y', 'w', 'h']) box[side] = Math.round(box[side]);
    canvas.hidden = !box;
    if (!box) return false;
    paint.fit(area.width, area.height);
    inks();
    plots.clear();
    return true;
  };

  if (!lay()) return;
  // The first drawing starts from dots spread over the free space.
  const loose = wide.matches ? 34 : 6;
  engine.scatter(count, box.x - loose, box.y - loose, box.w + loose * 2, box.h + loose * 2);
  engine.step_mark(count, 0, 0, 0, 0, 0, 0, 0, 2);
  const order = host.dataset.dots.split(' ');
  const tour = wide.matches ? order : ['eli', 'trio'];
  canvas.classList.add('on');
  show(tour[0], 0.7);

  // One round of the pictures on the home page, and then it rests.
  let step = 0;
  let timer = 0;
  const next = () => {
    step += 1;
    if (step > (wide.matches ? tour.length : 1)) return;
    if (seen && !document.hidden) show(tour[step % tour.length]);
    timer = setTimeout(next, 2900);
  };
  if (tour.length > 1) timer = setTimeout(next, 2600);
  const take = () => clearTimeout(timer);

  host.querySelectorAll('[data-dots-word]').forEach((word) => {
    word.addEventListener('pointerenter', () => {
      take();
      if (wide.matches) show(word.dataset.dotsWord, 0.3);
    });
  });

  const local = (x, y) => {
    const area = canvas.getBoundingClientRect();
    return [x - area.left, y - area.top];
  };
  const stir = (x, y, reach) => {
    const now = performance.now();
    const [px, py] = local(x, y);
    const near = px > box.x - 110 && px < box.x + box.w + 110 && py > box.y - 110 && py < box.y + box.h + 110;
    if (!near) {
      if (pointer.reach) {
        pointer.reach = 0;
        pointer.x = pointer.y = -1e4;
        wake();
      }
      return;
    }
    const dt = Math.max(8, now - pointer.at);
    if (pointer.reach && dt < 120) {
      pointer.vx = pointer.vx * 0.6 + ((px - pointer.x) / dt) * 400;
      pointer.vy = pointer.vy * 0.6 + ((py - pointer.y) / dt) * 400;
    }
    Object.assign(pointer, { x: px, y: py, at: now, reach });
    wake();
  };
  const leave = () => {
    pointer.reach = 0;
    pointer.x = pointer.y = -1e4;
    wake();
  };

  window.addEventListener('pointermove', (e) => box && seen && stir(e.clientX, e.clientY, e.pointerType === 'mouse' ? 78 : 54), { passive: true });
  window.addEventListener('touchmove', (e) => box && seen && stir(e.touches[0].clientX, e.touches[0].clientY, 54), { passive: true });
  window.addEventListener('touchend', leave, { passive: true });
  document.addEventListener('pointerleave', leave);

  // A press scatters the dots, and they gather again as the next picture.
  window.addEventListener('pointerdown', (e) => {
    if (!box || !seen) return;
    const [x, y] = local(e.clientX, e.clientY);
    if (x < box.x - 20 || x > box.x + box.w + 20 || y < box.y - 14 || y > box.y + box.h + 14) return;
    if (e.target.closest('a, button, summary')) return;
    engine.shock(count, x, y, wide.matches ? 900 : 600);
    if (tour.length > 1) {
      take();
      setTimeout(() => show(tour[(tour.indexOf(current) + 1) % tour.length], 0.25), 170);
    }
    wake();
  }, { passive: true });

  document.addEventListener('dots', (e) => {
    if (e.detail.shape) {
      take();
      show(e.detail.shape, 0.3);
    }
    if (e.detail.shake && box) {
      engine.shock(count, box.x + box.w / 2, box.y + box.h / 2, e.detail.shake);
      wake();
    }
  });
  document.addEventListener('themechange', () => {
    inks();
    draw();
  });
  let settle = 0;
  window.addEventListener('resize', () => {
    // A phone's address bar changes the height all the time. Only the width matters here.
    if (window.innerWidth === width) return;
    clearTimeout(settle);
    settle = setTimeout(() => lay() && show(current || tour[0], 0.2), 160);
  }, { passive: true });
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    wake();
  }).observe(host);
  document.addEventListener('visibilitychange', wake);
}
