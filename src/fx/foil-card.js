// Foil cards (the convenors): the card tilts toward the pointer in 3D, a soft
// glare follows it, and a gold mehendi pattern lights up only where the
// pointer is, like turning a block-printed card in lamplight. The motion
// recipe (pointer → rotateX/Y + a light that tracks the cursor) follows the
// tilt/profile cards popularised by React Bits; the look is ours.
// Pointer position feeds CSS custom properties; the CSS draws everything.
import { gsap } from '../core/gsap.js';
import { reduce, finePointer } from '../core/env.js';

export function initFoilCards() {
  if (reduce || !finePointer) return;
  document.querySelectorAll('[data-foil]').forEach((card) => {
    const set = (k) => gsap.quickTo(card, k, { duration: .6, ease: 'power3.out' });
    const rx = set('--rx'), ry = set('--ry'), mx = set('--mx'), my = set('--my'), on = set('--on');
    gsap.set(card, { '--rx': 0, '--ry': 0, '--mx': 50, '--my': 50, '--on': 0 });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      ry((x - .5) * 14); rx((.5 - y) * 12); mx(x * 100); my(y * 100); on(1);
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); mx(50); my(50); on(0); });
  });
}
