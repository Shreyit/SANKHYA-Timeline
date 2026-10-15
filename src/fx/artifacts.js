// Folk artifact stickers (src/brand/artifacts.js) brought to life with GSAP.
//
//   <span class="sticker" data-sticker="chai" data-depth=".5"></span>
//       slapped on when it enters, drifts with scroll (depth), leans toward
//       the pointer inside [data-sticker-stage], and plays its own hover
//       animation (steam rises, wheels spin, notes float…).
//   <span class="sticker" data-sticker="bell" data-hang></span>
//       hangs from its top: sways idly, swings on hover and with scroll speed.
//   <span class="sticker" data-sticker="auto" data-drive></span>
//       drives across its road as the section scrolls past.
//   data-sticker-host="selector"  plays the hover animation when that
//       ancestor (e.g. a card) is hovered instead of the sticker itself.
import { gsap, ScrollTrigger } from '../core/gsap.js';
import { $$, reduce, finePointer } from '../core/env.js';
import { artifactSvg, artifactLabel, artifactSwing } from '../brand/artifacts.js';

// Per-artifact hover moments. Each returns a timeline that plays on enter
// and reverses (or stops) on leave.
const MOMENTS = {
  chai: (svg) => gsap.timeline({ paused: true, repeat: -1 })
    .fromTo(svg.querySelectorAll('.a-steam path'), { y: 4, opacity: 0 }, { y: -6, opacity: 1, duration: .7, stagger: .18, ease: 'sine.out' })
    .to(svg.querySelectorAll('.a-steam path'), { y: -12, opacity: 0, duration: .6, stagger: .18, ease: 'sine.in' }),
  auto: (svg) => gsap.timeline({ paused: true, repeat: -1 })
    .to(svg.querySelectorAll('.a-wheel'), { rotation: 360, duration: .8, ease: 'none' }, 0)
    .to(svg.querySelector('.artifact__body'), { y: -1.5, duration: .1, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 0),
  lotus: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-petal-l'), { rotation: -12, svgOrigin: '60 90', duration: .6, ease: 'back.out(2)' }, 0)
    .to(svg.querySelector('.a-petal-r'), { rotation: 12, svgOrigin: '60 90', duration: .6, ease: 'back.out(2)' }, 0),
  kathakali: (svg) => gsap.timeline({ paused: true, repeat: -1, repeatDelay: .6 })
    .to(svg.querySelectorAll('.a-blink circle'), { x: -2.4, duration: .25, ease: 'power2.out' })
    .to(svg.querySelectorAll('.a-blink circle'), { x: 2.4, duration: .35, ease: 'power2.inOut' }, '+=.35')
    .to(svg.querySelectorAll('.a-blink circle'), { x: 0, duration: .25 }, '+=.35'),
  gramophone: (svg) => gsap.timeline({ paused: true, repeat: -1 })
    .fromTo(svg.querySelectorAll('.a-notes > g'), { y: 10, x: 6, opacity: 0, rotation: -10 }, { y: -10, x: -4, opacity: 1, rotation: 8, duration: .9, stagger: .35, ease: 'sine.out' })
    .to(svg.querySelectorAll('.a-notes > g'), { opacity: 0, duration: .3, stagger: .35 }, '-=.5'),
  camera: (svg) => gsap.timeline({ paused: true })
    .fromTo(svg.querySelector('.a-flash'), { opacity: 0, scale: .4, svgOrigin: '86 32' }, { opacity: 1, scale: 1.25, duration: .12, ease: 'power2.out' })
    .to(svg.querySelector('.a-flash'), { opacity: 0, scale: 1.6, duration: .45, ease: 'power2.in' }),
  bangles: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelectorAll('.a-bangle'), { x: (i) => (i % 2 ? 5 : -5), duration: .14, stagger: .04, yoyo: true, repeat: 3, ease: 'sine.inOut' }),
  elephant: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-trunk'), { rotation: 38, duration: .7, ease: 'back.out(2.2)' }),
  sun: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-rays'), { rotation: '+=90', duration: 1.4, ease: 'power3.out' }),
  fish: (svg) => gsap.timeline({ paused: true, repeat: -1, yoyo: true })
    .to(svg.querySelector('.a-tail'), { rotation: 16, duration: .22, ease: 'sine.inOut' }),
  bell: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-clapper'), { rotation: 22, duration: .14, yoyo: true, repeat: 5, ease: 'sine.inOut' }),
  mudra: (svg) => gsap.timeline({ paused: true })
    .to(svg, { rotation: -10, duration: .3, ease: 'power2.out' }).to(svg, { rotation: 8, duration: .4, ease: 'power2.inOut' }).to(svg, { rotation: 0, duration: .35 }),
  quill: (svg) => gsap.timeline({ paused: true, repeat: 2 })
    .to(svg, { rotation: -8, x: -3, duration: .16, ease: 'sine.inOut' }).to(svg, { rotation: 4, x: 3, duration: .16, ease: 'sine.inOut' }).to(svg, { rotation: 0, x: 0, duration: .12 }),
  jhumka: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelectorAll('.a-pearls circle'), { y: 3, duration: .12, stagger: { each: .04, from: 'center' }, yoyo: true, repeat: 5, ease: 'sine.inOut' }),
  nimbu: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelectorAll('.a-lemon'), { scale: 1.12, transformOrigin: '50% 50%', duration: .18, stagger: .1, yoyo: true, repeat: 3, ease: 'sine.inOut' }),
  warli: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-dance'), { rotation: '+=40', duration: 1.6, ease: 'power2.inOut' }),
  moon: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-rays'), { rotation: '-=72', duration: 1.4, ease: 'power3.out' }),
  peacock: (svg) => gsap.timeline({ paused: true })
    .fromTo(svg.querySelector('.a-fan'), { scale: 1 }, { scale: 1.12, duration: .5, ease: 'back.out(3)' }),
  cow: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-head'), { rotation: 9, duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut' }),
  diya: (svg) => gsap.timeline({ paused: true, repeat: -1 })
    .to(svg.querySelector('.a-flame'), { scaleY: 1.18, scaleX: .9, skewX: 4, duration: .16, ease: 'sine.inOut' })
    .to(svg.querySelector('.a-flame'), { scaleY: .94, scaleX: 1.05, skewX: -4, duration: .2, ease: 'sine.inOut' })
    .to(svg.querySelector('.a-flame'), { scaleY: 1, scaleX: 1, skewX: 0, duration: .14 }),
  kite: (svg) => gsap.timeline({ paused: true, repeat: -1, yoyo: true })
    .to(svg.querySelector('.artifact__body'), { y: -4, rotation: -5, svgOrigin: '60 50', duration: .5, ease: 'sine.inOut' }, 0)
    .to(svg.querySelector('.a-tail'), { rotation: 18, duration: .25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0),
  tabla: (svg) => gsap.timeline({ paused: true, repeat: -1 })
    .to(svg.querySelector('.a-hit'), { y: 1.6, duration: .08, yoyo: true, repeat: 1, ease: 'power2.out' })
    .fromTo(svg.querySelector('.a-beat'), { opacity: 0, y: 4 }, { opacity: 1, y: -2, duration: .2 }, 0)
    .to(svg.querySelector('.a-beat'), { opacity: 0, duration: .25 }, .2)
    .to({}, { duration: .2 }),
  hornok: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-honk'), { opacity: 1, duration: .1 })
    .to(svg.querySelector('.artifact__body'), { x: 1.5, duration: .05, yoyo: true, repeat: 7, ease: 'none' }, 0)
    .to(svg.querySelector('.a-honk'), { opacity: 0, duration: .35 }, .5),
  genda: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelectorAll('.a-bloom'), { rotation: 90, duration: .6, stagger: .06, ease: 'back.out(2)' }),
  owl: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.artifact__body'), { rotation: -12, svgOrigin: '60 100', duration: .3, ease: 'power2.out' })
    .to(svg.querySelector('.artifact__body'), { rotation: 10, svgOrigin: '60 100', duration: .4, ease: 'power2.inOut' })
    .to(svg.querySelector('.artifact__body'), { rotation: 0, svgOrigin: '60 100', duration: .5, ease: 'elastic.out(1, .4)' }),
  tiger: (svg) => gsap.timeline({ paused: true, repeat: -1, yoyo: true })
    .to(svg.querySelector('.a-tail'), { rotation: -22, duration: .3, ease: 'sine.inOut' }),
  camel: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-head'), { rotation: 14, duration: .35, yoyo: true, repeat: 3, ease: 'sine.inOut' }),
  cat: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelector('.a-head'), { rotation: -14, duration: .35, ease: 'back.out(2)' }),
  horse: (svg) => gsap.timeline({ paused: true, repeat: -1, yoyo: true })
    .fromTo(svg.querySelector('.a-rock'), { rotation: -8 }, { rotation: 8, duration: .55, ease: 'sine.inOut' }),
  parrot: (svg) => gsap.timeline({ paused: true, repeat: -1, yoyo: true })
    .to(svg.querySelector('.a-head'), { rotation: -9, duration: .22, ease: 'sine.inOut' })
    .to(svg.querySelector('.a-tail'), { rotation: 10, duration: .22, ease: 'sine.inOut' }, 0),
  kalighat: (svg) => gsap.timeline({ paused: true })
    .to(svg.querySelectorAll('.a-ear'), { rotation: 18, duration: .25, yoyo: true, repeat: 5, ease: 'sine.inOut' }),
  snake: (svg) => gsap.timeline({ paused: true, repeat: 1 })
    .fromTo(svg.querySelector('.a-tongue'), { opacity: 0, scaleY: .4, transformOrigin: '60px 40px' }, { opacity: 1, scaleY: 1, duration: .12, ease: 'power2.out' })
    .to(svg.querySelector('.a-tongue'), { opacity: 0, duration: .15 }, '+=.12'),
  ledger: (svg) => gsap.timeline({ paused: true })
    .to(svg, { rotation: -6, y: -4, duration: .3, ease: 'back.out(3)' }),
};

// the hover moment for an artifact's svg (a paused timeline), for other modules (the mascot)
export const momentFor = (name, svg) => MOMENTS[name]?.(svg) || null;

const swingers = [];

function mount(el) {
  const name = el.dataset.sticker;
  const paper = el.dataset.paper !== 'false';
  el.dataset.mounted = '';
  el.innerHTML = `<span class="sticker__float"><span class="sticker__art">${artifactSvg(name, { paper })}</span></span>`;
  if (!el.hasAttribute('data-cursor') && el.matches('a, button, [data-cursor-label]')) el.dataset.cursor = artifactLabel(name);
  const art = el.querySelector('.sticker__art');
  const svg = el.querySelector('svg');
  // GSAP turns SVG parts around (0,0) unless told their pivot
  svg.querySelectorAll('[data-o]').forEach((n) => gsap.set(n, { svgOrigin: n.dataset.o }));
  const hang = el.hasAttribute('data-hang') ? artifactSwing(name) || [60, 4] : null;
  if (hang) gsap.set(art, { transformOrigin: `${((hang[0] + 8) / 136) * 100}% ${((hang[1] + 8) / 136) * 100}%` });
  return { el, name, art, svg, hang };
}

function hover(s) {
  const moment = MOMENTS[s.name]?.(s.svg);
  const host = s.el.dataset.stickerHost ? s.el.closest(s.el.dataset.stickerHost) : s.el;
  const lean = s.el.dataset.lean ? +s.el.dataset.lean : (s.name.length % 2 ? 6 : -6);
  const lift = s.hang ? null : gsap.to(s.art, { scale: 1.1, y: -5, rotation: `+=${lean}`, duration: .5, ease: 'back.out(2.6)', paused: true });
  const enter = () => {
    lift?.play();
    if (s.hang) swing(s, 14);
    if (moment) moment.repeat() ? moment.play() : moment.restart();
  };
  const leave = () => {
    lift?.reverse();
    if (moment?.repeat()) { moment.pause(); gsap.to(moment, { progress: 0, duration: .3 }); }
    else if (moment && s.name !== 'camera') moment.reverse();
  };
  host.addEventListener('pointerenter', enter);
  host.addEventListener('pointerleave', leave);
  // touch: a tap plays the moment once
  host.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { enter(); setTimeout(leave, 1400); } });
}

// a damped pendulum kick
function swing(s, deg) {
  gsap.killTweensOf(s.art, 'rotation');
  gsap.timeline()
    .to(s.art, { rotation: deg, duration: .35, ease: 'sine.out' })
    .to(s.art, { rotation: 0, duration: 2.6, ease: 'elastic.out(1.1, .18)' });
}

// Mount + hover for one sticker created after load; pops it in.
export function activateSticker(el) {
  const s = mount(el);
  if (reduce) return;
  hover(s);
  gsap.fromTo(s.art, { scale: .6, rotation: -14, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, ease: 'back.out(2.2)' });
}

export function initArtifacts() {
  const els = $$('[data-sticker]:not([data-mounted])');
  if (!els.length) return;
  const stickers = els.map(mount);
  if (reduce) return;

  stickers.forEach((s) => {
    hover(s);
    const depth = parseFloat(s.el.dataset.depth || 0);

    // slapped on like a sticker when it first appears
    if (!s.el.hasAttribute('data-no-intro')) {
      gsap.from(s.art, {
        scale: s.hang ? 1 : 1.45, opacity: 0, y: s.hang ? -40 : 0,
        rotation: s.hang ? 0 : gsap.utils.random(-28, 28),
        duration: s.hang ? 1.1 : .7, ease: s.hang ? 'bounce.out' : 'back.out(1.8)',
        delay: parseFloat(s.el.dataset.delay || 0),
        scrollTrigger: { trigger: s.el, start: 'top 92%', once: true },
      });
    }

    // drifts with scroll — nearer stickers (higher depth) travel further
    if (depth) {
      gsap.to(s.el, {
        yPercent: -depth * 70, rotation: depth * 8, ease: 'none',
        scrollTrigger: { trigger: s.el.closest('section, footer') || s.el, start: 'top bottom', end: 'bottom top', scrub: .6 },
      });
    }

    if (s.hang) {
      // idle sway, out of phase per ornament
      gsap.to(s.svg, { rotation: 3, transformOrigin: '50% 6%', duration: gsap.utils.random(1.8, 2.6), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: gsap.utils.random(0, 1.5) });
      swingers.push(s);
    }

    if (s.el.hasAttribute('data-drive')) {
      const road = s.el.parentElement;
      const wheels = s.svg.querySelectorAll('.a-wheel');
      gsap.fromTo(s.el, { x: 0 }, {
        x: () => road.clientWidth - s.el.offsetWidth, ease: 'none',
        scrollTrigger: {
          trigger: road, start: 'top 85%', end: 'bottom 10%', scrub: .4, invalidateOnRefresh: true,
          onUpdate: (st) => gsap.set(wheels, { rotation: st.progress * 1440 }),
        },
      });
    }
  });

  // hanging ornaments catch the scroll like wind
  if (swingers.length) {
    let last = 0;
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (st) => {
        const v = gsap.utils.clamp(-12, 12, st.getVelocity() / 260);
        if (Math.abs(v) < 2 || Math.abs(v - last) < 1.5) return;
        last = v;
        swingers.forEach((s) => { if (ScrollTrigger.isInViewport(s.el)) swing(s, -v); });
      },
    });
  }

  // stickers lean toward the pointer inside a stage (the hero, the footer…)
  if (finePointer) {
    $$('[data-sticker-stage]').forEach((stage) => {
      const floats = stickers.filter((s) => stage.contains(s.el) && !s.hang).map((s) => ({
        depth: parseFloat(s.el.dataset.depth || .3),
        x: gsap.quickTo(s.el.querySelector('.sticker__float'), 'x', { duration: .9, ease: 'power3.out' }),
        y: gsap.quickTo(s.el.querySelector('.sticker__float'), 'y', { duration: .9, ease: 'power3.out' }),
      }));
      if (!floats.length) return;
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
        floats.forEach((f) => { f.x(dx * 40 * f.depth); f.y(dy * 30 * f.depth); });
      });
      stage.addEventListener('pointerleave', () => floats.forEach((f) => { f.x(0); f.y(0); }));
    });
  }
}
