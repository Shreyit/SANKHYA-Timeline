import { gsap } from '../core/gsap.js';
import { reduce } from '../core/env.js';
import { stopScroll, startScroll } from '../core/scroll.js';
import { artifactSvg } from '../brand/artifacts.js';

const HANDOFF = 'sankhya-page-transition';
const pagePath = (path) => path.replace(/index\.html$/, '');
const noop = { reveal: () => Promise.resolve() };
const captionFor = (path) => (path.endsWith('recap.html') ? 'recap' : path.endsWith('volunteer.html') ? 'volunteer' : 'home');

// Two panels, chosen by the destination:
//   pt-recap  the archive's green panel with the recap wordmark
//   pt-mela   poster red with the graffiti logo, ringed by folk stickers that
//             appear nowhere else on the pages: they pop on as the panel
//             closes and burst away as the next page opens
// One composited panel either way. No animated blur or full-screen SVG; the
// progress line is a decorative cue, not a fabricated percentage.
const MELA = ['peacock', 'cow', 'warli', 'moon', 'kite', 'tabla', 'hornok', 'bangles'];
const SLOTS = [[5, 9, -10], [80, 7, 8], [2, 42, 6], [86, 40, -8], [9, 72, 9], [78, 70, -6], [38, 3, -4], [44, 80, 5]]; // left %, top %, tilt

export function initPageTransitions() {
  const layer = document.querySelector('.page-transition');
  if (!layer) return noop;
  const html = document.documentElement;
  const caption = layer.querySelector('[data-transition-caption]');
  const content = layer.querySelector('.page-transition__content');
  const progress = layer.querySelector('.page-transition__progress span');
  const artLayer = layer.querySelector('.page-transition__art');
  const bandMotifs = [...layer.querySelectorAll('.transition-motif')];
  const currentCaption = captionFor(location.pathname);
  let leaving = false, animation = null, recovery = 0;

  // a fresh shuffle each time, so the ring is never quite the same
  const stickers = () => {
    if (!artLayer) return [];
    const names = gsap.utils.shuffle([...MELA]);
    artLayer.innerHTML = SLOTS.map(([l, t, r], i) => `<span style="left:${l}%;top:${t}%;rotate:${r}deg">${artifactSvg(names[i])}</span>`).join('');
    return [...artLayer.children];
  };

  const reset = () => {
    clearTimeout(recovery);
    animation?.kill();
    gsap.set([layer, content, progress, ...bandMotifs], { clearProps: 'all' });
    layer.classList.remove('is-active');
    html.classList.remove('page-entering', 'page-leaving', 'pt-mela', 'pt-recap');
    if (artLayer) artLayer.innerHTML = '';
    caption.textContent = currentCaption;
    leaving = false;
    startScroll();
  };

  // arriving through the mela panel: the stickers are already in place
  const arriving = html.classList.contains('page-entering') && html.classList.contains('pt-mela') ? stickers() : [];

  const reveal = () => {
    if (reduce || !html.classList.contains('page-entering')) { reset(); return Promise.resolve(); }
    return new Promise((resolve) => {
      animation = gsap.timeline({ onComplete: () => { reset(); resolve(); } })
        .to(progress, { scaleX: 1, duration: .18, ease: 'power2.out' }, 0);
      if (arriving.length) {
        // burst outward from the centre, spinning off-screen
        arriving.forEach((el, i) => {
          const [l, t] = SLOTS[i];
          const dx = (l + 6 - 50) / 50, dy = (t + 6 - 50) / 50;
          animation.to(el, { x: dx * innerWidth * .6, y: dy * innerHeight * .6, rotation: gsap.utils.random(-120, 120), scale: .5, opacity: 0, duration: .55, ease: 'power3.in' }, .04 + i * .02);
        });
        animation.to(content, { scale: .92, opacity: 0, duration: .3, ease: 'power2.in' }, .12)
          .to(layer, { yPercent: -100, duration: .5, ease: 'power3.inOut', force3D: true }, .38);
      } else {
        animation.to(content, { y: -16, opacity: 0, duration: .24, ease: 'power2.in' }, .1)
          .to(layer, { yPercent: -100, duration: .5, ease: 'power3.inOut', force3D: true }, .18);
      }
    });
  };

  // A suspended outgoing page may be restored from the browser's Back cache.
  window.addEventListener('pageshow', (event) => { if (event.persisted) reset(); });
  window.addEventListener('pagehide', () => clearTimeout(recovery));
  if (reduce) { reset(); return noop; }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/\/(?:index\.html|recap\.html|volunteer\.html)?$/.test(url.pathname)) return;
    if (pagePath(url.pathname) === pagePath(location.pathname)) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    animation?.kill();
    const mela = !url.pathname.endsWith('recap.html');
    html.classList.remove('page-entering', 'pt-mela', 'pt-recap');
    html.classList.add('page-leaving', mela ? 'pt-mela' : 'pt-recap');
    layer.classList.add('is-active');
    caption.textContent = captionFor(url.pathname);
    stopScroll();
    gsap.set(layer, { y: 0, yPercent: 100, force3D: true });
    gsap.set(content, { opacity: 1, y: 0, scale: 1 });
    gsap.set(progress, { scaleX: 0 });
    gsap.set(bandMotifs, { y: 8, opacity: 0, rotation: -8 });
    const going = mela ? stickers() : [];
    gsap.set(going, { scale: 0, opacity: 0 });
    animation = gsap.timeline({
      onComplete: () => {
        try { sessionStorage.setItem(HANDOFF, JSON.stringify({ to: url.pathname, at: Date.now() })); } catch { /* native navigation still works */ }
        recovery = setTimeout(reset, 1800);
        try { location.assign(url.href); } catch { reset(); }
      },
    })
      .to(layer, { yPercent: 0, duration: .28, ease: 'power3.inOut', force3D: true }, 0)
      .to(bandMotifs, { y: 0, opacity: 1, rotation: 0, duration: .18, stagger: .014, ease: 'power2.out', force3D: true }, .035)
      .to(progress, { scaleX: .64, duration: .28, ease: 'power2.out' }, 0);
    // slapped on one after another, like stickers on a mela stall
    if (going.length) animation.fromTo(going, { scale: 1.6, rotation: () => gsap.utils.random(-40, 40) }, { scale: 1, opacity: 1, rotation: 0, duration: .32, stagger: .035, ease: 'back.out(2)' }, .16);
  });

  return { reveal };
}
