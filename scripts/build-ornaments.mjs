// Draws the mehendi-style line ornaments into public/ornaments/.
// Every file is single-colour (black) on transparent: the site uses them as
// CSS masks, so each one takes whatever colour the page gives it.
//   node scripts/build-ornaments.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../public/ornaments/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const f = (n) => +n.toFixed(2);
const pt = (cx, cy, r, a) => [f(cx + r * Math.cos(a)), f(cy + r * Math.sin(a))];
const around = (n, fn, start = -Math.PI / 2) => Array.from({ length: n }, (_, i) => fn(start + (i / n) * Math.PI * 2, i)).join('');
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const dot = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#000" stroke="none"/>`;

// a flower: ring of teardrop petals, a dotted ring, a centre
const rosette = (cx, cy, r, petals = 10) =>
  around(petals, (a) => {
    const [x1, y1] = pt(cx, cy, r * .42, a - .22), [x2, y2] = pt(cx, cy, r * .42, a + .22), [tx, ty] = pt(cx, cy, r, a);
    const [c1x, c1y] = pt(cx, cy, r * .95, a - .32), [c2x, c2y] = pt(cx, cy, r * .95, a + .32);
    return `<path d="M${x1} ${y1} Q${c1x} ${c1y} ${tx} ${ty} Q${c2x} ${c2y} ${x2} ${y2}" stroke-width="1.3"/>`;
  })
  + `<circle cx="${cx}" cy="${cy}" r="${f(r * .36)}" stroke-width="1.3"/>`
  + around(petals * 2, (a) => dot(...pt(cx, cy, r * .26, a), .75))
  + dot(cx, cy, f(r * .12));

// the bell of a jhumka: dome, nested arcs, fine ribs, scalloped band, rim, drops
const bell = (cx, top, w, h, drops = 9) => {
  const l = cx - w / 2, r = cx + w / 2, b = top + h;
  // a cubic whose control points sit h/3 above `top` peaks exactly at `top`
  const dome = (inset) => `M${f(l + inset)} ${b} C${f(l + inset)} ${f(top - h / 3 + inset * 1.5)}, ${f(r - inset)} ${f(top - h / 3 + inset * 1.5)}, ${f(r - inset)} ${b}`;
  const apex = (inset) => b - .75 * (b - (top - h / 3 + inset * 1.5));
  let s = `<path d="${dome(0)}" stroke-width="2"/><path d="${dome(w * .14)}" stroke-width="1.2"/><path d="${dome(w * .3)}" stroke-width="1.1"/>`;
  // points along a dome, t = 0 (left foot) … 1 (right foot)
  const on = (inset, t) => {
    const x0 = l + inset, x3 = r - inset, cy = top - h / 3 + inset * 1.5, u = 1 - t;
    return [u * u * u * x0 + 3 * u * u * t * x0 + 3 * u * t * t * x3 + t * t * t * x3, u * u * u * b + 3 * u * t * (u + t) * cy + t * t * t * b];
  };
  // ribs between the outer two arcs, dots between the inner two
  for (let i = 1; i < 14; i++) {
    const [x1, y1] = on(w * .02, i / 14), [x2, y2] = on(w * .12, i / 14);
    s += `<path d="M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}" stroke-width=".9"/>`;
  }
  for (let i = 1; i < 12; i++) s += dot(...on(w * .22, i / 12), 1.05);
  // a little cap on the crown
  const ay = apex(0);
  s += `<path d="M${f(cx - 6)} ${f(ay + 1)} Q${cx} ${f(ay - 8)} ${f(cx + 6)} ${f(ay + 1)}" fill="#000" stroke-width="1"/>`;
  // scallops along the base
  const n = 7, sw = (w * .9) / n;
  for (let i = 0; i < n; i++) { const x = cx - w * .45 + i * sw; s += `<path d="M${f(x)} ${f(b - 1)} q${f(sw / 2)} ${f(-sw * .9)} ${f(sw)} 0" stroke-width="1"/>`; }
  // rim and drops
  s += `<path d="M${f(l - 3)} ${b} H${f(r + 3)} M${f(l - 1)} ${b + 5} H${f(r + 1)}" stroke-width="1.6"/>`;
  for (let i = 0; i < drops; i++) {
    const x = l + (i / (drops - 1)) * w;
    s += `<path d="M${f(x)} ${b + 5} V${b + 11}" stroke-width="1"/>` + dot(x, b + 13.6, 2.6);
  }
  return s;
};

/* ── hanging jhumka: thread, stud flower, beads, bell ─── */
writeFileSync(new URL('jhumka.svg', OUT), svg(100, 200,
  `<path d="M50 0 V36" stroke-width="1.2"/>`
  + rosette(50, 52, 16, 10)
  + dot(50, 74, 2.4) + dot(50, 81, 1.8)
  + `<path d="M50 83 V90" stroke-width="1.2"/>`
  + bell(50, 92, 64, 62, 9)));

/* ── a smaller jhumka for pairs ───────────────────────── */
writeFileSync(new URL('jhumka-small.svg', OUT), svg(60, 130,
  `<path d="M30 0 V20" stroke-width="1"/>`
  + rosette(30, 31, 10, 8)
  + dot(30, 46, 1.8)
  + `<path d="M30 48 V54" stroke-width="1"/>`
  + bell(30, 55, 40, 42, 7)));

/* ── diamond pendant with bead tassels ────────────────── */
{
  const cx = 60, cy = 62, r = 46;
  const dia = (k, sw) => `<path d="M${cx} ${cy - r * k} L${cx + r * k} ${cy} L${cx} ${cy + r * k} L${cx - r * k} ${cy} Z" stroke-width="${sw}"/>`;
  let s = `<path d="M60 0 V14" stroke-width="1.2"/>` + dia(1, 2) + dia(.82, 1.1) + dia(.5, 1.4);
  // dotted band between the outer diamonds
  for (let i = 0; i < 4; i++) for (let j = 1; j < 8; j++) {
    const a = (i * Math.PI) / 2, t = j / 8, rr = r * .91;
    const [x1, y1] = pt(cx, cy, rr, a - Math.PI / 2), [x2, y2] = pt(cx, cy, rr, a);
    s += dot(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 1.1);
  }
  // eight-point star in the middle
  s += around(8, (a) => { const [x, y] = pt(cx, cy, 18, a), [lx, ly] = pt(cx, cy, 6, a - .4), [rx, ry] = pt(cx, cy, 6, a + .4); return `<path d="M${lx} ${ly} L${x} ${y} L${rx} ${ry}" stroke-width="1.1"/>`; }) + dot(cx, cy, 3);
  // five beaded tassels ending in little cones
  [-36, -18, 0, 18, 36].forEach((dx, i) => {
    const x = cx + dx, y0 = cy + r - Math.abs(dx) + 2, len = 34 + (2 - Math.abs(i - 2)) * 10;
    for (let y = y0 + 4; y < y0 + len; y += 5) s += dot(x, y, 1.5);
    s += `<path d="M${x - 4} ${y0 + len + 1} L${x + 4} ${y0 + len + 1} L${x} ${y0 + len + 9} Z" fill="#000" stroke-width="1"/>`;
  });
  writeFileSync(new URL('pendant.svg', OUT), svg(120, 190, s));
}

/* ── mandala rosette (corners, stamps) ────────────────── */
{
  const c = 80;
  let s = `<circle cx="${c}" cy="${c}" r="76" stroke-width="1.6"/><circle cx="${c}" cy="${c}" r="70" stroke-width="1"/>`;
  s += around(48, (a) => dot(...pt(c, c, 73, a), 1.1));
  s += around(16, (a) => { const [x, y] = pt(c, c, 64, a), [l1, l2] = pt(c, c, 44, a - .2), [r1, r2] = pt(c, c, 44, a + .2); return `<path d="M${l1} ${l2} Q${pt(c, c, 62, a - .14).join(' ')} ${x} ${y} Q${pt(c, c, 62, a + .14).join(' ')} ${r1} ${r2}" stroke-width="1.2"/>`; });
  s += `<circle cx="${c}" cy="${c}" r="42" stroke-width="1.2"/>`;
  s += around(24, (a) => `<path d="M${pt(c, c, 34, a).join(' ')} L${pt(c, c, 40, a).join(' ')}" stroke-width=".9"/>`);
  s += `<circle cx="${c}" cy="${c}" r="32" stroke-width="1"/>` + rosette(c, c, 28, 8);
  writeFileSync(new URL('mandala.svg', OUT), svg(160, 160, s));
}

/* ── woven pattern bands (tile horizontally) ──────────── */
// band: three rows between ruled lines — triangles, diamonds & dots, zigzag
{
  const W = 48;
  let s = `<path d="M0 1 H${W} M0 4 H${W} M0 21 H${W} M0 37 H${W} M0 54 H${W} M0 57 H${W}" stroke-width="1"/>`;
  // row 1: outlined triangles with a solid core, a dot between
  [0, 24].forEach((x) => { s += `<path d="M${x + 3} 18 L${x + 12} 7 L${x + 21} 18 Z" stroke-width="1.2"/><path d="M${x + 9} 16 L${x + 12} 12 L${x + 15} 16 Z" fill="#000" stroke="none"/>`; });
  // row 2: nested diamonds and a three-dot column
  s += `<path d="M12 23.5 L18.5 29 L12 34.5 L5.5 29 Z M12 26.5 L15 29 L12 31.5 L9 29 Z" stroke-width="1.1"/>` + dot(30, 25.5, 1) + dot(30, 29, 1) + dot(30, 32.5, 1)
    + `<path d="M42 23.5 L48.5 29 L42 34.5 L35.5 29 Z" stroke-width="1.1"/>`;
  // row 3: double zigzag
  s += `<path d="M0 50 L6 41 L12 50 L18 41 L24 50 L30 41 L36 50 L42 41 L48 50" stroke-width="1.2"/><path d="M0 46 L3 41.5 M9 41.5 L12 46 L15 41.5 M21 41.5 L24 46 L27 41.5 M33 41.5 L36 46 L39 41.5 M45 41.5 L48 46" stroke-width=".8"/>`;
  writeFileSync(new URL('band.svg', OUT), svg(W, 58, s));
}
// band-thin: one row — spirals, bars and suns
{
  const W = 64;
  let s = `<path d="M0 1 H${W} M0 27 H${W}" stroke-width="1"/>`;
  s += `<path d="M10 14 m0 -1.5 a1.5 1.5 0 1 1 -1.5 1.5 a3 3 0 0 1 3 -3 a4.5 4.5 0 0 1 4.5 4.5 a6 6 0 0 1 -6 6 a7.5 7.5 0 0 1 -7.5 -7.5" stroke-width="1.1"/>`;
  s += `<path d="M21 8 V20 M24 8 V20 M27 8 V20" stroke-width="1.1"/>`;
  s += `<circle cx="44" cy="14" r="4" stroke-width="1.1"/>` + dot(44, 14, 1.3) + around(8, (a) => `<path d="M${pt(44, 14, 6.2, a).join(' ')} L${pt(44, 14, 9, a).join(' ')}" stroke-width="1"/>`) + dot(58, 14, 1.4);
  writeFileSync(new URL('band-thin.svg', OUT), svg(W, 28, s));
}
/* ── mehendi inlay tile: printed inside the hero wordmark's letters ── */
{
  const W = 72;
  const leaf = (x, y, a) => { const [tx, ty] = pt(x, y, 7, a); const [l1, l2] = pt(x, y, 4, a - .5), [r1, r2] = pt(x, y, 4, a + .5); return `<path d="M${x} ${y} Q${l1} ${l2} ${tx} ${ty} Q${r1} ${r2} ${x} ${y} Z" stroke-width="1.1"/>`; };
  let s = rosette(36, 36, 11, 8);
  // little leaf sprigs on the diagonals, dots on the tile corners (they join up across tiles)
  [[13, 13, Math.PI * 1.25], [59, 13, Math.PI * 1.75], [13, 59, Math.PI * .75], [59, 59, Math.PI * .25]].forEach(([x, y, a]) => { s += leaf(x, y, a) + leaf(x, y, a + Math.PI); });
  [[0, 0], [72, 0], [0, 72], [72, 72]].forEach(([x, y]) => { s += dot(x, y, 2.2); });
  [[36, 2], [36, 70], [2, 36], [70, 36]].forEach(([x, y]) => { s += dot(x, y, 1.1); });
  writeFileSync(new URL('inlay.svg', OUT), svg(W, W, s));
}
console.log('ornaments written');
