import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { SHAPES, ROW } from '../assets/js/shapes.js';

const root = new URL('../', import.meta.url);
const engine = async () => (await WebAssembly.instantiate(await readFile(new URL('assets/wasm/field.wasm', root)))).instance.exports;

function settle(e, n) {
  const shape = new Float32Array(e.memory.buffer, e.shape(), n * 3);
  for (let i = 0; i < n; i++) shape.set([300 + (i % 40) * 5, 20 + Math.floor(i / 40) * 5, i % 2], i * 3);
  e.scatter(n, 0, 0, 600, 200);
  e.morph(n, 0, 300, 200, 0.5);
  let moving = 0;
  for (let k = 1; k <= 360; k++) moving = e.step_mark(n, 1 / 60, k / 60, -999, -999, 0, 0, 0, 3);
  return { shape, moving, dots: new Float32Array(e.memory.buffer, e.mark(), n * 4) };
}

test('should bring every dot to rest on the shape', async () => {
  const n = 800;
  const { shape, moving, dots } = settle(await engine(), n);
  assert.ok(moving < 1.2, 'the page stops drawing once nothing moves');
  for (let i = 0; i < n; i++) {
    assert.ok(Math.abs(dots[i * 4] - shape[i * 3]) < 0.5);
    assert.ok(Math.abs(dots[i * 4 + 1] - shape[i * 3 + 1]) < 0.5);
  }
});

test('should push dots away from a pointer and let them return', async () => {
  const e = await engine();
  const n = 400;
  const { dots, shape } = settle(e, n);
  for (let k = 0; k < 12; k++) e.step_mark(n, 1 / 60, 7 + k / 60, 400, 45, 0, 0, 80, 3);
  const pushed = Array.from({ length: n }, (_, i) => Math.hypot(dots[i * 4] - shape[i * 3], dots[i * 4 + 1] - shape[i * 3 + 1]));
  assert.ok(Math.max(...pushed) > 8);
  let moving = 0;
  for (let k = 0; k < 300; k++) moving = e.step_mark(n, 1 / 60, 8 + k / 60, -999, -999, 0, 0, 0, 3);
  assert.ok(moving < 1.2);
});

test('should let the pointer trail die out', async () => {
  const e = await engine();
  e.spill(900, 100, 100, 0, 0, 40, 5, 0.8, 0);
  assert.ok(e.step_trail(1 / 60, 0) <= 640, 'never more dots than there is room for');
  let alive = 1;
  for (let k = 0; k < 60; k++) alive = e.step_trail(1 / 60, k / 60);
  assert.equal(alive, 0);
});

test('should only ask for drawings that exist', async () => {
  const pages = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('.html') && !/^(dist|node_modules)/.test(f));
  let asked = 0;
  for (const page of pages) {
    const html = await readFile(new URL(page, root), 'utf8');
    for (const [, names] of html.matchAll(/data-dots(?:-word)?="([^"]+)"/g)) {
      for (const name of names.split(' ')) {
        asked += 1;
        assert.ok(name === 'eli' || SHAPES[name] || ROW[name], `${page} asks for "${name}"`);
      }
    }
  }
  assert.ok(asked > 15);
});
