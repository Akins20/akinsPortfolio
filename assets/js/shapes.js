// What the dots can draw, in a 64 by 64 box. Each stroke is [path, line width or 0 for filled, ink].
// Ink 0 is the text colour, ink 1 is the accent.

const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const petals = Array.from({ length: 6 }, (_, i) => {
  const a = (i * Math.PI) / 3;
  return [ring(32 + Math.cos(a) * 16, 32 + Math.sin(a) * 16, 9.5), 3.4, 0];
});

export const SHAPES = {
  site: [
    ['M8 9h48a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4zM4 21h56', 3.2, 0],
    ['M11 28h19v20H11z', 0, 1],
    ['M37 31h16M37 38.5h16M37 46h9', 3, 0],
  ],
  phone: [
    ['M21 3h22a5 5 0 0 1 5 5v48a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5z', 3.2, 0],
    ['M22 14h13v8H22zM22 38h16v8H22z', 0, 1],
    ['M28 26h14v8H28zM28 53h8v2.6h-8z', 0, 0],
  ],
  chat: [
    ['M10 7h44a5 5 0 0 1 5 5v29a5 5 0 0 1-5 5H31L18 58V46h-8a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z', 3.4, 0],
    [ring(19.5, 26.5, 4) + ring(32, 26.5, 4) + ring(44.5, 26.5, 4), 0, 1],
  ],
  grid: [
    ['M4 7h35v24H4z', 0, 1],
    ['M43 7h17v24H43zM4 35h17v22H4zM25 35h16v22H25zM45 35h15v22H45z', 0, 0],
  ],
  shirt: [
    ['M22 7 5 16l6 14 8-4v31h26V26l8 4 6-14L42 7c-2 5-5 7-10 7s-8-2-10-7z', 3.4, 0],
    ['M25 27h14v12H25z', 0, 1],
  ],
  bag: [
    ['M10 21h44l4 37H6z', 3.4, 0],
    ['M22 31V17a10 10 0 0 1 20 0v14', 3.6, 1],
  ],
  flower: [...petals, [ring(32, 32, 5.5), 0, 1]],
  tv: [
    ['M8 16h48a3 3 0 0 1 3 3v29a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3zM21 4l11 11L43 4M20 59h24', 3.3, 0],
    ['M26 24v19l16-9.5z', 0, 1],
  ],
  voice: [
    [ring(32, 32, 27), 3.2, 0],
    ['M17 28v8M24.5 22v20M32 16v32M39.5 23v18M47 28v8', 4, 1],
  ],
  book: [
    ['M32 14C26 9 16 8 5 9v42c11-1 21 0 27 5 6-5 16-6 27-5V9c-11-1-21 0-27 5zM32 14v42', 3.2, 0],
    ['M12 19c5 0 9 .8 13 2.8M12 28c5 0 9 .8 13 2.8M12 37c5 0 9 .8 13 2.8', 2.8, 1],
  ],
  mail: [
    ['M8 13h48a3 3 0 0 1 3 3v32a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3z', 3.3, 0],
    ['M6 16l26 20 26-20', 3.5, 1],
  ],
  plane: [
    ['M4 31 60 6 45 57 29 40z', 3.3, 0],
    ['M29 40 60 6M29 40v15l8-8', 3.2, 1],
  ],
  route: [
    ['M12 56C6 42 54 50 53 35S15 34 15 21s12-13 22-12', 4, 0],
    [ring(12, 56, 4.4) + ring(47, 10, 7), 0, 1],
  ],
  page: [
    ['M14 4h25l12 12v44H14zM39 4v12h12', 3.2, 0],
    [ring(25.5, 25, 5.4), 0, 1],
    ['M21 38h23M21 45.5h23M21 53h13', 2.8, 0],
  ],
  layers: [
    ['M32 5 59 18.5 32 32 5 18.5z', 0, 1],
    ['M5 32l27 13.5L59 32M5 45l27 13.5L59 45', 3.8, 0],
  ],
  racks: [
    ['M7 7h50v13H7zM7 25.5h50v13H7zM7 44h50v13H7z', 3.2, 0],
    [ring(16, 13.5, 3) + ring(16, 32, 3) + ring(16, 50.5, 3), 0, 1],
  ],
  pen: [
    ['M8 56l4-17L41 10l13 13-29 29zM33 18l13 13', 3.3, 0],
    ['M8 56l3-11 8 8z', 0, 1],
  ],
  tick: [['M9 34l16 16 31-34', 8.5, 1]],
};

// A row of three, for phones, where there is width to spare but little height.
export const ROW = { trio: ['site', 'phone', 'chat'] };
