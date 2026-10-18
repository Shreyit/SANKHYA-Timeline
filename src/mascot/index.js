// Sanku, the floating guide in the bottom-right corner — a folk-art sticker
// that turns into a different artifact for every part of the site (tips.js
// says which) and offers a tip (and sometimes an action) for it.
//
// - Section-aware: listens to core/sections.js (`section:change`) and flips
//   into that section's artifact.
// - Alive: idles with a bob, faces (sun, moon, elephant…) follow the pointer
//   and blink, hover plays the artifact's own moment, the sticker leans with
//   the scroll, and it can be dragged around and springs back home.
// - Tips are open by default and follow you from section to section. "Hide
//   tips" closes them and stops them popping up again (remembered); tapping
//   Sanku always shows / cycles tips.
import { gsap } from '../core/gsap.js';
import { $, reduce, finePointer } from '../core/env.js';
import { watchSections } from '../core/sections.js';
import { artifactSvg, artifactLabel } from '../brand/artifacts.js';
import { momentFor } from '../fx/artifacts.js';
import { SECTIONS } from './tips.js';

const QUIET_KEY = 'sanku-quiet';

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

export function initMascot() {
  const parts = SECTIONS.map((s) => ({ ...s, el: $(s.selector) })).filter((s) => s.el);
  if (!parts.length) return;

  const dock = document.createElement('aside');
  dock.className = 'mascot';
  dock.setAttribute('aria-label', 'Sanku, your Sankhya guide');
  dock.innerHTML = `
    <div class="mascot__bubble" id="mascot-bubble" role="status" aria-live="polite" hidden>
      <p class="mascot__kicker"><span class="dot"></span><span data-kicker></span></p>
      <p class="mascot__text" data-text></p>
      <div class="mascot__actions">
        <a class="mascot__cta" data-cta hidden></a>
        <button class="mascot__btn" type="button" data-next>Next tip</button>
        <button class="mascot__btn mascot__btn--quiet" type="button" data-quiet>Hide tips</button>
      </div>
    </div>
    <button class="mascot__stage" type="button" aria-controls="mascot-bubble" aria-expanded="false" data-cursor="Ask Sanku">
      <span class="mascot__shadow" aria-hidden="true"></span>
      <span class="mascot__puppet" aria-hidden="true"><span class="mascot__art"></span></span>
      <span class="sr-only">Sanku — show a tip about this part of the page</span>
    </button>`;
  document.body.appendChild(dock);

  const bubble = $('[data-text]', dock).parentElement;
  const stage = $('.mascot__stage', dock);
  const puppet = $('.mascot__puppet', dock);
  const art = $('.mascot__art', dock);
  const shadow = $('.mascot__shadow', dock);
  const ui = { kicker: $('[data-kicker]', dock), text: $('[data-text]', dock), cta: $('[data-cta]', dock) };
  let section = null, tipIndex = 0, current = '', moment = null, eyes = [];
  let quiet = store.get(QUIET_KEY) === '1';

  /* ── the sticker body ───────────────────────────────── */
  const dress = (name) => {
    current = name;
    art.innerHTML = artifactSvg(name, { title: '' });
    stage.dataset.cursor = `Ask Sanku · ${artifactLabel(name)}`;
    const svg = $('svg', art);
    svg.querySelectorAll('[data-o]').forEach((n) => gsap.set(n, { svgOrigin: n.dataset.o }));
    moment = reduce ? null : momentFor(name, svg);
    eyes = [...svg.querySelectorAll('.a-eyes, .a-blink')];
  };
  // a soft dissolve: settle down and fade, change, drift back up and in
  const become = (name) => {
    if (!name || name === current) return;
    if (reduce || !current) { dress(name); return; }
    gsap.timeline({ overwrite: 'auto' })
      .to(art, { scale: .88, opacity: 0, y: 5, duration: .32, ease: 'power1.inOut' })
      .add(() => dress(name))
      .fromTo(art, { scale: .94, opacity: 0, y: -4 }, { scale: 1, opacity: 1, y: 0, duration: .5, ease: 'power2.out' });
  };
  const hop = () => {
    if (reduce) return;
    gsap.timeline({ overwrite: 'auto' })
      .to(puppet, { y: -22, scaleY: 1.06, scaleX: .96, duration: .22, ease: 'power2.out' })
      .to(puppet, { y: 0, scaleY: .92, scaleX: 1.06, duration: .2, ease: 'power2.in' })
      .to(puppet, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1.1, .35)' });
    gsap.timeline().to(shadow, { scale: .6, opacity: .25, duration: .22 }).to(shadow, { scale: 1, opacity: .5, duration: .3 });
  };

  /* ── tips ───────────────────────────────────────────── */
  const show = () => {
    if (!section) return;
    const tip = section.tips[tipIndex % section.tips.length];
    ui.kicker.textContent = section.label;
    ui.text.textContent = tip;
    if (section.cta) {
      ui.cta.hidden = false;
      ui.cta.textContent = section.cta.label;
      ui.cta.href = section.cta.href;
      const external = /^https?:/.test(section.cta.href);
      ui.cta.target = external ? '_blank' : '';
      ui.cta.rel = external ? 'noopener' : '';
    } else ui.cta.hidden = true;
    $('[data-next]', dock).hidden = section.tips.length < 2;

    const opening = bubble.hidden;
    bubble.hidden = false;
    stage.setAttribute('aria-expanded', 'true');
    if (opening && !reduce) gsap.fromTo(bubble, { opacity: 0, y: 10, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'expo.out', transformOrigin: '90% 100%' });
  };
  const hide = () => {
    if (bubble.hidden) return;
    stage.setAttribute('aria-expanded', 'false');
    if (reduce) { bubble.hidden = true; return; }
    gsap.to(bubble, { opacity: 0, y: 8, duration: 0.25, ease: 'power2.in', onComplete: () => { bubble.hidden = true; } });
  };

  /* ── reacting to the page ───────────────────────────── */
  window.addEventListener('section:change', (e) => {
    const next = e.detail && SECTIONS.find((s) => s.key === e.detail.key);
    if (!next || next === section) return;
    section = next; tipIndex = 0;
    become(next.artifact);
    dock.dataset.mood = next.mood;
    // tips stay open and follow along, unless they were hidden — and never
    // cover the application form on a phone
    if (next.key === 'vol-apply' && window.innerWidth < 640) hide();
    // hidden tips don't pop up on their own, but a bubble that's already open
    // (tapped open) always switches to the new section's tip
    else if (!quiet || !bubble.hidden) show();
  });

  /* ── controls: click, hover, drag ───────────────────── */
  let drag = null, dragged = false;
  stage.addEventListener('click', (e) => {
    if (dragged) { e.preventDefault(); dragged = false; return; }
    if (bubble.hidden) show();
    else { tipIndex++; show(); }
    hop();
  });
  $('[data-next]', dock).addEventListener('click', () => { tipIndex++; show(); hop(); });
  $('[data-quiet]', dock).addEventListener('click', () => {
    quiet = true;
    store.set(QUIET_KEY, '1');
    hide();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });

  watchSections(parts);
  dress(parts[0].artifact || 'owl');

  if (reduce) return;

  // hover: lift and play the artifact's own moment
  stage.addEventListener('pointerenter', () => {
    gsap.to(puppet, { scale: 1.08, duration: .35, ease: 'back.out(2.5)' });
    if (moment) moment.repeat() ? moment.play() : moment.restart();
  });
  stage.addEventListener('pointerleave', () => {
    gsap.to(puppet, { scale: 1, duration: .4, ease: 'power2.out' });
    if (moment?.repeat()) { moment.pause(); gsap.to(moment, { progress: 0, duration: .3 }); }
  });

  // drag anywhere; let go and Sanku springs back to the corner
  const dockX = gsap.quickSetter(dock, 'x', 'px'), dockY = gsap.quickSetter(dock, 'y', 'px');
  stage.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, lastX: e.clientX, active: false };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
    if (!drag.active && Math.hypot(drag.dx, drag.dy) > 6) { drag.active = true; dock.classList.add('is-dragging'); hide(); }
    if (!drag.active) return;
    dockX(drag.dx); dockY(drag.dy);
    gsap.to(puppet, { rotation: gsap.utils.clamp(-30, 30, (e.clientX - drag.lastX) * 2.2), duration: .3, overwrite: 'auto' });
    drag.lastX = e.clientX;
  });
  const release = () => {
    if (!drag) return;
    if (drag.active) {
      dragged = true;
      dock.classList.remove('is-dragging');
      gsap.to(dock, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .45)' });
      gsap.to(puppet, { rotation: 0, duration: 1.2, ease: 'elastic.out(1.2, .3)' });
      setTimeout(() => { dragged = false; }, 50);
    }
    drag = null;
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  // idle: a slow bob, the shadow breathing with it
  gsap.to(puppet, { y: -6, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to(shadow, { scale: .82, opacity: .32, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // faces follow the pointer; the whole sticker tilts toward it
  if (finePointer) {
    const tiltX = gsap.quickTo(puppet, 'rotationX', { duration: .8, ease: 'power3.out' });
    const tiltY = gsap.quickTo(puppet, 'rotationY', { duration: .8, ease: 'power3.out' });
    window.addEventListener('pointermove', (e) => {
      if (drag?.active) return;
      const r = stage.getBoundingClientRect();
      const nx = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * .5));
      const ny = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * .5));
      tiltY(nx * 18); tiltX(-ny * 12);
      eyes.forEach((g) => gsap.to(g, { x: nx * 2.4, y: ny * 1.8, duration: .3, overwrite: 'auto' }));
    }, { passive: true });
  }
  // blink now and then
  const blink = () => {
    if (eyes.length && !document.hidden) gsap.fromTo(eyes, { scaleY: 1 }, { scaleY: .1, transformOrigin: '50% 50%', duration: .07, yoyo: true, repeat: 1, ease: 'power1.in' });
    setTimeout(blink, gsap.utils.random(2600, 5200));
  };
  setTimeout(blink, 2400);

  // lean with the scroll speed
  let lastY = window.scrollY, still = 0;
  window.addEventListener('scroll', () => {
    const v = gsap.utils.clamp(-40, 40, window.scrollY - lastY); lastY = window.scrollY;
    if (!drag?.active) gsap.to(art, { rotation: v * .35, duration: .3, overwrite: 'auto' });
    clearTimeout(still); still = setTimeout(() => gsap.to(art, { rotation: 0, duration: .9, ease: 'elastic.out(1, .4)' }), 140);
  }, { passive: true });

  // entrance
  gsap.from(dock, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', delay: 1.2 });
}
