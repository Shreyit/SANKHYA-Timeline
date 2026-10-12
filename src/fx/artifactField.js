import { ARTIFACT_NAMES, artifactSvg } from '../brand/artifacts.js';

// A textile-like field of every folk artifact, drawn flat (no sticker edge).
// At rest they sit as faint single-colour prints; inside the pointer
// spotlight they bloom into full colour, grow and gently turn. Anything
// marked [data-field-quiet] inside the field (copy, buttons, readouts) keeps
// a calm margin: artifacts dim as they approach it, without vanishing. Idle fields cost no
// animation frames.

const SPRITE = 160;          // raster size of each artifact (px, before DPR)
let sprites = null;          // Promise<{ colour, line }[]>, shared by every field

const rasterise = (markup) => new Promise((resolve) => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = SPRITE;
    c.getContext('2d').drawImage(img, 0, 0, SPRITE, SPRITE);
    resolve(c);
  };
  img.onerror = () => resolve(null);
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
});

function loadSprites() {
  sprites ??= Promise.all(ARTIFACT_NAMES.map(async (name) => {
    const markup = artifactSvg(name, { paper: false }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="136" height="136" ');
    // the resting print is the ink line only: fills dropped, strokes kept
    const lines = markup.replace(/fill="(?!none)[^"]*"/g, 'fill="none"').replace(/style="fill:[^"]*"/g, '');
    const [colour, line] = await Promise.all([rasterise(markup), rasterise(lines)]);
    return colour && line ? { colour, line } : null;
  })).then((list) => list.filter(Boolean));
  return sprites;
}

// one-colour print of a sprite, for the resting state
function tint(src, color) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

export function mountArtifactField(root, canvas, { footer = false } = {}) {
  const QUIET_PAD = 18, QUIET_FADE = 70, QUIET_FLOOR = .25;
  const ctx = canvas?.getContext('2d');
  if (!ctx || !root) return { destroy() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const restInk = footer ? '#F4E7C3' : '#8B0F14';
  let colour = [], mono = [], quiet = [];
  // text boxes in canvas coordinates
  const measureQuiet = () => {
    const c = canvas.getBoundingClientRect();
    quiet = [...root.querySelectorAll('[data-field-quiet]')].map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left - c.left - QUIET_PAD, r.top - c.top - QUIET_PAD, r.right - c.left + QUIET_PAD, r.bottom - c.top + QUIET_PAD];
    }).filter((q) => q[2] > q[0]);
  };
  // QUIET_FLOOR inside a text box → 1 once QUIET_FADE px away from every box
  const calm = (x, y) => {
    let d = Infinity;
    for (const [l, t, r, b] of quiet) d = Math.min(d, Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b)));
    return d >= QUIET_FADE ? 1 : QUIET_FLOOR + (1 - QUIET_FLOOR) * (d / QUIET_FADE) ** 1.5;
  };
  let width = 0, height = 0, cell = 96, visible = false, raf = 0, last = 0;
  const pointer = { x: -1000, y: -1000, active: false };
  const spot = { x: -1000, y: -1000, strength: 0 };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    if (!colour.length) return;
    for (let row = 0; row * cell < height + cell; row++) {
      for (let col = 0; col * cell < width + cell; col++) {
        const x = col * cell + (row % 2 ? cell / 2 : 0);
        const y = row * cell + cell / 2;
        const seed = (Math.imul(row + 1, 73856093) ^ Math.imul(col + 1, 19349663)) >>> 0; // scatter, no repeating columns
        const k = seed % colour.length;
        const d = Math.hypot(x - spot.x, y - spot.y);
        const q = calm(x, y);
        const hot = Math.exp(-(d * d) / (220 * 220)) * spot.strength * q;
        const size = cell * (.5 + hot * .3);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(((seed % 5) - 2) * .09 + (reduced ? 0 : hot * .22));
        if (hot < .9) { ctx.globalAlpha = (footer ? .13 : .16) * (1 - hot) * q; ctx.drawImage(mono[k], -size / 2, -size / 2, size, size); }
        if (hot > .02) { ctx.globalAlpha = Math.min(1, hot * 1.15); ctx.drawImage(colour[k], -size / 2, -size / 2, size, size); }
        ctx.restore();
      }
    }
  };

  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const frame = (time) => {
    raf = requestAnimationFrame(frame);
    if (time - last < 32) return;
    last = time;
    if (pointer.active) {
      spot.x += (pointer.x - spot.x) * .14;
      spot.y += (pointer.y - spot.y) * .14;
    }
    spot.strength += ((pointer.active ? 1 : 0) - spot.strength) * .14;
    draw();
    if (!pointer.active && spot.strength < .005) { spot.strength = 0; draw(); stop(); }
    else if (pointer.active && Math.hypot(pointer.x - spot.x, pointer.y - spot.y) < .1 && 1 - spot.strength < .001) stop();
  };
  const start = () => {
    if (!raf) measureQuiet();
    if (!raf && !reduced && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height; cell = width < 640 ? 72 : 96;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    measureQuiet();
    draw();
  };
  const move = (e) => {
    if (!fine || e.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left; pointer.y = e.clientY - rect.top;
    if (!pointer.active) { spot.x = pointer.x; spot.y = pointer.y; }
    pointer.active = true;
    if (reduced) { spot.x = pointer.x; spot.y = pointer.y; spot.strength = 1; draw(); }
    else start();
  };
  const leave = () => {
    pointer.active = false;
    if (reduced) { spot.strength = 0; draw(); } else start();
  };
  const visibility = () => { if (document.hidden) stop(); else if (pointer.active) start(); };

  loadSprites().then((list) => { colour = list.map((s) => s.colour); mono = list.map((s) => tint(s.line, restInk)); draw(); });
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && pointer.active) start();
    else if (!visible) { pointer.active = false; spot.strength = 0; stop(); draw(); }
  });
  io.observe(root);
  root.addEventListener('pointermove', move, { passive: true });
  root.addEventListener('pointerleave', leave);
  document.addEventListener('visibilitychange', visibility);
  resize();
  return { destroy() {
    stop(); ro.disconnect(); io.disconnect();
    root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave);
    document.removeEventListener('visibilitychange', visibility);
  } };
}

// [data-field="red"] rests in maroon ink (on crimson); "dark" rests in sand.
export function initArtifactFields() {
  document.querySelectorAll('[data-field]').forEach((root) => {
    mountArtifactField(root, root.querySelector('[data-field-canvas]'), { footer: root.dataset.field === 'dark' });
  });
}
