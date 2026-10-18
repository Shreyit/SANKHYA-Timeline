// The hero logo's cultural layer — only on the big hero logo and the footer
// mark (the nav keeps the plain logo):
//   · a mehendi motif printed inside the letters, baked per pixel from the
//     logo's own colours (public/logo/sankhya-inlay.webp, built by
//     scripts/build-logo-inlay.py)
//   · a nath-style gold bali pierced through the S's lower-left lobe. It sways slightly and swings when the logo is hovered.
import { gsap } from '../core/gsap.js';
import { reduce } from '../core/env.js';

let uid = 0;
// A nath-style bali: a big, thin hoop of twisted gold rope pierced through the
// face of the S's lower-left lobe, beads along its lower rim and a ruby with a
// pearl at the bottom. viewBox 0 0 100 112; hoop centre 50 52, r 42; the hole
// (and pivot) is where the hoop meets the letter, at -60° → 71 15.6.
// Like a real piercing it's drawn twice: the whole hoop *behind* the logo image
// (the letter hides the part that runs behind it) and, in front, the arc from
// the hole round the left and bottom to where it slips back behind the S.
const R = 42, CX = 50, CY = 52;
const at = (deg, r = R) => [CX + r * Math.cos(deg * Math.PI / 180), CY + r * Math.sin(deg * Math.PI / 180)].map((n) => +n.toFixed(2));
const HOLE = at(-60), TUCK = at(14);
const defs = (id) => `<defs>
    <linearGradient id="bh${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF0B0"/><stop offset=".35" stop-color="#E9B83C"/>
      <stop offset=".7" stop-color="#C8870E"/><stop offset="1" stop-color="#7E4B06"/>
    </linearGradient>
    <radialGradient id="bg${id}" cx=".35" cy=".3" r=".8">
      <stop offset="0" stop-color="#FFF4C4"/><stop offset=".45" stop-color="#E5AC2A"/><stop offset="1" stop-color="#8C5507"/>
    </radialGradient>
    <radialGradient id="br${id}" cx=".35" cy=".3" r=".8">
      <stop offset="0" stop-color="#FF8A8E"/><stop offset=".5" stop-color="#B3121A"/><stop offset="1" stop-color="#5E0A0E"/>
    </radialGradient>
    <radialGradient id="bp${id}" cx=".35" cy=".3" r=".85">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F3EAD6"/><stop offset="1" stop-color="#B9A684"/>
    </radialGradient>
  </defs>`;
// twisted rope: dark edge, shaded gold, then short dark and light dashes
// across the wire so it reads as a twist
const rope = (d, id) => `<path d="${d}" fill="none" stroke="#3A2304" stroke-width="5.2" stroke-linecap="round"/>
  <path d="${d}" fill="none" stroke="url(#bh${id})" stroke-width="3.8" stroke-linecap="round"/>
  <path d="${d}" fill="none" stroke="#7E4B06" stroke-width="3.8" stroke-dasharray=".9 2.3" opacity=".75"/>
  <path d="${d}" fill="none" stroke="#FFF2C0" stroke-width="1.3" stroke-dasharray=".8 2.4" stroke-dashoffset="-1.6" opacity=".8"/>`;
const hoopBack = (id) => `<svg class="logo-jhumka__svg" viewBox="0 0 100 112" aria-hidden="true" focusable="false">${defs(id)}
  ${rope(`M${CX} ${CY - R} a${R} ${R} 0 1 1 0 ${2 * R} a${R} ${R} 0 1 1 0 ${-2 * R}`, id)}
</svg>`;
const hoopFront = (id) => {
  const beads = Array.from({ length: 13 }, (_, i) => {
    const [x, y] = at(50 + i * 6.5, R + 3.6);
    return `<circle cx="${x}" cy="${y}" r="1.5" fill="url(#bg${id})" stroke="#4A2C05" stroke-width=".35"/>`;
  }).join('');
  const [bx, by] = at(90, R + 3);
  return `<svg class="logo-jhumka__svg" viewBox="0 0 100 112" aria-hidden="true" focusable="false">${defs(id)}
  <ellipse cx="${HOLE[0] + .4}" cy="${HOLE[1] + .9}" rx="6.4" ry="4.4" fill="#5A2A05" opacity=".35"/>
  <ellipse cx="${HOLE[0]}" cy="${HOLE[1]}" rx="5" ry="3.5" fill="#1A0805"/>
  <ellipse cx="${HOLE[0] - .5}" cy="${HOLE[1] - .6}" rx="3.6" ry="2.3" fill="#000"/>
  <path d="M${HOLE[0] - 4.6} ${HOLE[1] + 1.2} A5 3.5 0 0 0 ${HOLE[0] + 4.6} ${HOLE[1] + 1.2}" fill="none" stroke="#FFF2C0" stroke-width=".6" opacity=".55"/>
  ${beads}
  ${rope(`M${TUCK[0]} ${TUCK[1]} A${R} ${R} 0 1 1 ${HOLE[0]} ${HOLE[1]}`, id)}
  <circle cx="${bx}" cy="${by + 3.6}" r="2.9" fill="url(#br${id})" stroke="#3A0507" stroke-width=".4"/>
  <circle cx="${bx}" cy="${by + 8.6}" r="2.2" fill="url(#bp${id})" stroke="#7D6A4A" stroke-width=".35"/>
</svg>`;
};

export function initLogoJhumka() {
  document.querySelectorAll('.hero__logo, .footer__mark .logo-wrap').forEach((wrap) => {
    if (wrap.querySelector('.logo-jhumka')) return;
    const inlay = document.createElement('span');
    inlay.className = 'logo-inlay';
    inlay.setAttribute('aria-hidden', 'true');
    wrap.appendChild(inlay);
    const id = uid++;
    const back = document.createElement('span');
    back.className = 'logo-jhumka logo-jhumka--back';
    back.innerHTML = hoopBack(id);
    const front = document.createElement('span');
    front.className = 'logo-jhumka';
    front.innerHTML = hoopFront(id);
    wrap.append(back, front);
    const el = [back, front];
    if (reduce) return;
    // a swing when the logo is hovered, settling back
    const host = wrap.closest('.logo-trigger') || wrap;
    host.addEventListener('pointerenter', () => {
      gsap.timeline({ overwrite: 'auto' })
        .to(el, { '--kick': '8deg', duration: .2, ease: 'power2.out' })
        .to(el, { '--kick': '0deg', duration: 1.8, ease: 'elastic.out(1.1, .22)' });
    });
  });
}
