// Folk artifacts — original vector stickers drawn after the reference board in
// design-kit/cultural/ (die-cut paper edge, black ink line, flat folk colour, grain).
// Every artifact lives in a 120 × 120 box.
//   body  static drawing, gets the torn-paper sticker edge
//   fx    parts that move on hover (steam, notes, flash…) drawn above the paper
// Moving parts carry classes (.a-wheel, .a-steam, .a-swing…) that
// src/fx/artifacts.js animates with GSAP; data-o="x y" is a part's pivot.

const K = '#1E1412';            // ink
const R = '#E61E25', M = '#8B0F14', Y = '#FFD129', O = '#F39A1E';
const I = '#3B1CF4', G = '#2E9E4F', GD = '#236942', S = '#F4E7C3', W = '#FFF6E5';
const GS = '#B98420', HI = 'stroke="#FFF6E5" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".75"';
const TAN = '#D9A25F', TC = '#A4532F', WL = '#FFF1DE', CREAM = '#FBEFD8', CLAY = '#C8622E', CLAY_L = '#E58A4E', CLAY_D = '#8E3F1B', COPPER = '#C77D3A', WOOD = '#8B4A22';
const P = '#E5487F', T = '#17A398', GOLD = '#E2A930', SKIN = '#D99A6C', CHAI = '#B8682A';

const FINGERS = [[42, 24, -9], [51, 16, -3], [60, 19, 3], [69, 29, 10]]; // x, top, fan angle (mudra)
const ink = (w = 2.2) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const f = (n, d = 1) => +n.toFixed(d);
const polar = (cx, cy, r, a) => [f(cx + r * Math.cos(a)), f(cy + r * Math.sin(a))];

// a ring of n shapes produced by fn(angle, i)
const ring = (n, fn, start = -Math.PI / 2) => Array.from({ length: n }, (_, i) => fn(start + (i / n) * Math.PI * 2, i)).join('');

// small five-petal flower used as decoration on many pieces
const flower = (cx, cy, r, fill = R, heart = Y) =>
  ring(5, (a) => { const [x, y] = polar(cx, cy, r * 0.62, a); return `<circle cx="${x}" cy="${y}" r="${f(r * 0.48)}" fill="${fill}"/>`; })
  + `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.38)}" fill="${heart}"/>`;

// the snake's body (neck → loop → tail) and its thin tail, shared by its layers
const SNAKE = 'M61 34 C 58 48, 26 40, 24 60 C 22 80, 52 84, 70 70 C 86 58, 104 62, 100 80 C 96 96, 74 100, 60 96';
const SNAKE_TAIL = 'M60 96 Q48 92 41 102';

const ARTIFACTS = {
  /* cutting chai — glass with ridges, steam rises on hover */
  chai: {
    label: 'Cutting chai',
    body: `<g ${ink()}>
      <path d="M36 30 L84 30 L77 102 Q60 107 43 102 Z" fill="${W}"/>
      <path d="M37.4 44 L82.6 44 L77 102 Q60 107 43 102 Z" fill="${CHAI}" stroke="none"/>
      <ellipse cx="60" cy="44" rx="22.6" ry="4" fill="#E9C38E" stroke-width="1.6"/>
      <g stroke-width="1.3" opacity=".55"><path d="M45 31 L49 103"/><path d="M54 31 L56 105"/><path d="M66 31 L64 105"/><path d="M75 31 L71 103"/></g>
      <path d="M36 30 L84 30 L77 102 Q60 107 43 102 Z" fill="none"/>
      <ellipse cx="60" cy="30" rx="24" ry="4.5" fill="${W}"/>
      <path d="M41 50 L45 96" stroke="${W}" stroke-width="3" opacity=".7"/>
    </g>`,
    fx: `<g class="a-steam" fill="none" ${ink(2.2)} style="stroke:var(--fx-ink,#1E1412)">
      <path d="M50 24 C45 18 55 14 50 7"/><path d="M60 22 C55 15 65 11 60 3"/><path d="M70 24 C65 18 75 14 70 7"/>
    </g>`,
  },

  /* auto rickshaw — open-sided Mumbai auto, wheels spin on hover */
  auto: {
    label: 'Auto rickshaw',
    body: `<g ${ink()}>
      <path d="M10 76 L12 38 Q14 22 30 22 L76 22 Q88 22 92 32 Q104 52 108 84 L108 92 L8 92 L8 76 Z" fill="${Y}"/>
      <path d="M22 36 Q22 30 28 30 L58 30 L58 76 L22 76 Z" fill="#3A2420"/>
      <path d="M24 60 L56 60 L56 68 L24 68 Z" fill="${R}" stroke-width="1.6"/>
      <path d="M26 42 L32 42 L32 60 L26 60 Z" fill="${R}" stroke-width="1.6"/>
      <path d="M64 30 L82 30 Q88 30 90 38 L93 56 L64 56 Z" fill="#9FD7E3"/>
      <path d="M78 52 L86 44" stroke-width="2.6"/>
      <path d="M8 76 L58 76 L58 92 L8 92 Z M58 76 L104 76 Q106 82 108 92 L58 92 Z" fill="${GD}"/>
      <path d="M16 27 ${Array.from({ length: 13 }, (_, i) => `L${19 + i * 5.5} ${i % 2 ? 27 : 23}`).join(' ')}" fill="none" stroke="${R}" stroke-width="2"/>
      <circle cx="99" cy="64" r="4" fill="${W}"/>
      <path d="M84 92 Q84 80 96 80 Q108 80 108 92" fill="${GD}"/>
    </g>
    ${flower(20, 84, 4, Y, R)}${flower(36, 84, 4, P, Y)}${flower(70, 84, 4, Y, R)}
    <g class="a-wheel" data-o="26 94">${wheel(26, 94, 12)}</g>
    <g class="a-wheel" data-o="96 95">${wheel(96, 95, 9.5)}</g>`,
  },

  /* lotus — petals open on hover */
  lotus: {
    label: 'Lotus',
    body: `<ellipse cx="60" cy="92" rx="34" ry="7" fill="${GD}" ${ink()}/>
    <g ${ink()}>
      <g class="a-petal-l"><path d="M60 90 C34 88 16 72 10 52 C30 52 48 64 60 90 Z" fill="${T}"/></g>
      <g class="a-petal-r"><path d="M60 90 C86 88 104 72 110 52 C90 52 72 64 60 90 Z" fill="${T}"/></g>
      <path d="M60 90 C38 82 26 60 30 34 C46 44 58 64 60 90 Z" fill="${R}"/>
      <path d="M60 90 C82 82 94 60 90 34 C74 44 62 64 60 90 Z" fill="${R}"/>
      <path d="M60 90 C74 82 88 62 90 34 C82 52 70 70 60 90 Z" fill="${M}" stroke="none" opacity=".35"/>
      <path d="M60 90 C46 72 46 44 60 18 C74 44 74 72 60 90 Z" fill="${Y}"/>
      <path d="M36 48 Q38 62 46 72" ${HI}/>
      <path d="M60 84 C53 70 53 50 60 32 C67 50 67 70 60 84 Z" fill="${O}" stroke-width="1.6"/>
      <g fill="none" stroke-width="1.4"><path d="M38 62 Q46 72 56 84"/><path d="M82 62 Q74 72 64 84"/><path d="M24 64 Q40 76 54 86"/><path d="M96 64 Q80 76 66 86"/></g>
    </g>
    ${ring(3, (a, i) => `<circle cx="60" cy="${44 + i * 12}" r="2.2" fill="${W}"/>`)}`,
  },

  /* Kathakali — green pacha face, crown and halo */
  kathakali: {
    label: 'Kathakali',
    body: `<g ${ink()}>
      <circle cx="60" cy="46" r="38" fill="${R}"/>
      <circle cx="60" cy="46" r="30" fill="${Y}"/>
      ${ring(16, (a) => { const [x1, y1] = polar(60, 46, 30, a - 0.17), [x2, y2] = polar(60, 46, 30, a + 0.17), [x3, y3] = polar(60, 46, 37, a); return `<path d="M${x1} ${y1} L${x3} ${y3} L${x2} ${y2} Z" fill="${GD}" stroke-width="1.4"/>`; })}
      <path d="M38 48 Q38 22 60 20 Q82 22 82 48 Z" fill="${R}"/>
      <path d="M42 40 L78 40" stroke="${Y}" stroke-width="3"/>
      <circle cx="60" cy="29" r="4.5" fill="${Y}"/>
      <path d="M38 52 Q38 46 44 46 L76 46 Q82 46 82 52 L82 68 Q82 88 60 96 Q38 88 38 68 Z" fill="${G}"/>
      <path d="M38 64 Q39 90 60 100 Q81 90 82 64" fill="none" stroke="${W}" stroke-width="5"/>
      <path d="M38 64 Q39 90 60 100 Q81 90 82 64" fill="none"/>
      <path d="M44 58 Q50 53 56 58 Q50 61 44 58 Z" fill="${W}" stroke-width="1.6"/>
      <path d="M64 58 Q70 53 76 58 Q70 61 64 58 Z" fill="${W}" stroke-width="1.6"/>
      <path d="M42 54 Q50 48 57 53 M63 53 Q70 48 78 54" fill="none" stroke-width="3"/>
      <path d="M60 60 L58 72 L62 72" fill="none" stroke-width="1.6"/>
      <path d="M50 80 Q60 86 70 80 Q60 77 50 80 Z" fill="${R}" stroke-width="1.8"/>
      <path d="M56 46 L60 54 L64 46" fill="${Y}" stroke-width="1.6"/>
      <circle cx="35" cy="62" r="6" fill="${R}"/><circle cx="85" cy="62" r="6" fill="${R}"/>
    </g>
    <g class="a-blink"><circle cx="50" cy="57.6" r="2" fill="${K}"/><circle cx="70" cy="57.6" r="2" fill="${K}"/></g>
    <circle cx="35" cy="62" r="2.4" fill="${Y}"/><circle cx="85" cy="62" r="2.4" fill="${Y}"/>`,
  },

  /* jhumka — meenakari bell earring, swings from its hook */
  jhumka: {
    label: 'Jhumka',
    swing: [60, 6],
    body: `<g ${ink()}>
      <path d="M60 6 C72 6 72 20 60 20" fill="none" stroke="${GOLD}" stroke-width="3"/>
      <path d="M60 6 C72 6 72 20 60 20" fill="none" stroke-width="1"/>
      ${flower(60, 27, 8, R, GOLD)}
      <path d="M60 35 L60 44" stroke="${GOLD}" stroke-width="3"/>
      <path d="M32 82 Q32 46 60 44 Q88 46 88 82 Z" fill="${GOLD}"/>
      <path d="M66 45.5 Q86 50 88 82 L76 82 Q76 58 66 45.5 Z" fill="${GS}" stroke="none"/>
      <path d="M32 82 Q32 46 60 44 Q88 46 88 82 Z" fill="none"/>
      <path d="M38 76 Q38 58 48 50" ${HI}/>
      <path d="M32 82 L88 82 L86 89 L34 89 Z" fill="${R}"/>
      <path d="M46 58 Q52 50 58 58 Q52 66 46 58 Z M62 58 Q68 50 74 58 Q68 66 62 58 Z" fill="${R}" stroke-width="1.4"/>
      <path d="M40 74 Q46 68 52 74 M68 74 Q74 68 80 74" fill="none" stroke="${GD}" stroke-width="2.4"/>
      <circle cx="60" cy="70" r="4" fill="${GD}" stroke-width="1.4"/>
    </g>
    <g class="a-pearls" ${ink(1.2)}>${Array.from({ length: 7 }, (_, i) => { const x = 37 + i * 7.7; return `<path d="M${f(x)} 89 L${f(x)} ${i % 2 ? 98 : 104}"/><circle cx="${f(x)}" cy="${i % 2 ? 101 : 107}" r="3.4" fill="${W}"/>`; }).join('')}</g>`,
  },

  /* nimbu-mirchi — the lucky charm on every shop door */
  nimbu: {
    label: 'Nimbu-mirchi',
    swing: [60, 4],
    body: `<path d="M60 4 L60 108" ${ink(1.6)}/>
    ${[20, 32, 70, 82].map((y, i) => chilli(y, i % 2 ? GD : R)).join('')}
    <g class="a-lemon"><circle cx="60" cy="51" r="12" fill="${Y}" ${ink()}/><path d="M66 44 Q71 50 68 58" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M53 46 Q57 42 62 44" ${HI}/></g>
    <g class="a-lemon"><circle cx="60" cy="101" r="10" fill="${Y}" ${ink()}/><path d="M65 95 Q69 100 67 106" stroke="${O}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M54 97 Q57 93 62 95" ${HI}/></g>`,
  },

  /* mudra — alta-painted hand with bangles */
  mudra: {
    label: 'Mudra',
    body: `<g ${ink()}>
      ${FINGERS.map(([x, top, rot]) => `<rect x="${x}" y="${top}" width="9" height="${64 - top}" rx="4.5" fill="${SKIN}" transform="rotate(${rot} ${x + 4.5} 62)"/>`).join('')}
      <path d="M44 62 Q30 58 24 46 Q22 40 27 40 Q32 42 38 50 L46 56" fill="${SKIN}"/>
      <path d="M41 58 Q41 52 47 52 L74 52 Q80 52 80 60 L79 86 Q78 98 68 100 L52 100 Q42 98 42 86 Z" fill="${SKIN}"/>
    </g>
    ${FINGERS.map(([x, y, rot]) => `<path d="M${x} ${y + 4.5} A4.5 4.5 0 0 1 ${x + 9} ${y + 4.5} L${x + 9} ${y + 8} L${x} ${y + 8} Z" fill="${R}" ${ink(1.2)} transform="rotate(${rot} ${x + 4.5} 62)"/>`).join('')}
    <path d="M24.4 43 Q24 39 27 40 Q30 41 31 43 Z" fill="${R}"/>
    <circle cx="61" cy="76" r="9" fill="${R}"/>${ring(10, (a) => { const [x, y] = polar(61, 76, 13, a); return `<circle cx="${x}" cy="${y}" r="1.4" fill="${R}"/>`; })}
    <g ${ink()}><path d="M44 100 L76 100 L76 106 L44 106 Z" fill="${GOLD}"/><path d="M44 106 L76 106 L76 112 L44 112 Z" fill="${R}"/></g>
    ${ring(6, (a, i) => `<circle cx="${48 + i * 5}" cy="103" r="1.2" fill="${R}"/>`)}`,
  },

  /* gramophone — music notes drift out on hover */
  gramophone: {
    label: 'Gramophone',
    body: `<g ${ink()}>
      <path d="M58 76 Q60 60 70 54" fill="none" stroke="${GOLD}" stroke-width="5"/>
      <path d="M58 76 Q60 60 70 54" fill="none" stroke-width="1"/>
      <path d="${scallop(80, 36, 28, 10, 3.5)}" fill="${Y}"/>
      <circle cx="80" cy="36" r="17" fill="${R}"/>
      ${ring(10, (a) => { const [x1, y1] = polar(80, 36, 8, a), [x2, y2] = polar(80, 36, 26, a); return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke-width="1.2"/>`; })}
      <circle cx="80" cy="36" r="8" fill="${K}"/>
      <rect x="18" y="76" width="72" height="30" rx="3" fill="${M}"/>
      <rect x="24" y="82" width="20" height="18" rx="2" fill="${S}" stroke-width="1.6"/>
      <rect x="64" y="82" width="20" height="18" rx="2" fill="${S}" stroke-width="1.6"/>
      <ellipse cx="54" cy="76" rx="30" ry="4" fill="${K}"/>
      <path d="M90 86 L100 86 L100 90" fill="none" stroke-width="3"/>
    </g>
    ${flower(34, 91, 5, R, Y)}${flower(74, 91, 5, T, Y)}
    <circle cx="54" cy="91" r="4" fill="${Y}" ${ink(1.6)}/>`,
    fx: `<g class="a-notes" style="fill:var(--fx-ink,#1E1412);stroke:var(--fx-ink,#1E1412)">
      <g><circle cx="18" cy="30" r="4"/><path d="M21.6 30 L21.6 14 L28 17" stroke-width="2.2" fill="none"/></g>
      <g><circle cx="34" cy="16" r="3.5"/><path d="M37.2 16 L37.2 4" stroke-width="2.2"/></g>
    </g>`,
  },

  /* camera — folk-painted box camera, flash on hover */
  camera: {
    label: 'Camera',
    body: `<g ${ink()}>
      <path d="M22 36 L22 30 Q22 26 26 26 L42 26 Q46 26 46 30 L46 36" fill="${R}"/>
      <rect x="80" y="28" width="12" height="8" rx="2" fill="${K}"/>
      <rect x="12" y="36" width="96" height="66" rx="8" fill="${S}"/>
      <rect x="18" y="42" width="24" height="24" rx="3" fill="${R}"/>
      <path d="${star(30, 54, 9, 4, 8)}" fill="${Y}" stroke-width="1.4"/>
      <rect x="18" y="72" width="24" height="24" rx="3" fill="${T}"/>
      <path d="M30 92 L30 82 M30 84 Q24 80 24 76 M30 84 Q36 80 36 76" fill="none" stroke="${GD}" stroke-width="2"/>
      <path d="M26 76 Q24 72 27 72 Q30 74 30 78 Q30 72 33 72 Q36 72 34 76 Q32 80 30 80 Q28 80 26 76 Z" fill="${R}" stroke-width="1.2"/>
      <circle cx="72" cy="69" r="28" fill="${R}"/>
      ${ring(18, (a) => { const [x, y] = polar(72, 69, 24, a); return `<circle cx="${x}" cy="${y}" r="1.8" fill="${Y}" stroke="none"/>`; })}
      <circle cx="72" cy="69" r="19" fill="${I}"/>
      <circle cx="72" cy="69" r="12" fill="${K}"/>
      <path d="M66 63 Q70 59 75 61" fill="none" stroke="${W}" stroke-width="2.4"/>
      <circle cx="78" cy="74" r="1.6" fill="${W}" stroke="none"/>
      <path d="M50 42 L100 42" ${HI}/>
      <circle cx="98" cy="46" r="3" fill="${Y}"/>
    </g>`,
    fx: `<g class="a-flash" opacity="0">${ring(8, (a) => { const [x1, y1] = polar(86, 32, 6, a), [x2, y2] = polar(86, 32, 16, a); return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${Y}" stroke-width="3" stroke-linecap="round"/>`; })}<circle cx="86" cy="32" r="5" fill="${W}"/></g>`,
  },

  /* bangles — a stack of glass and lac bangles */
  bangles: {
    label: 'Bangles',
    body: [R, GOLD, T, P, Y, GD].map((c, i) => {
      const y = 92 - i * 12;
      return `<g class="a-bangle" ${ink(2)}>
        <path d="M24 ${y} A36 9 0 0 0 96 ${y} L96 ${y - 7} A36 9 0 0 1 24 ${y - 7} Z" fill="${c}"/>
        <ellipse cx="60" cy="${y - 7}" rx="36" ry="9" fill="${i === 5 ? c : 'none'}"/>
        ${i === 5 ? `<ellipse cx="60" cy="${y - 7}" rx="27" ry="5.5" fill="${S}"/>` : ''}
        <path d="M30 ${y - 1.5} Q36 ${y + 2.5} 44 ${y + 3.5}" ${HI} stroke-width="1.6"/>
        ${Array.from({ length: 7 }, (_, k) => `<circle cx="${30 + k * 10}" cy="${f(y - 3 + Math.sin((k / 6) * Math.PI) * 4.5)}" r="1.5" fill="${i % 2 ? R : W}" stroke="none"/>`).join('')}
      </g>`;
    }).join(''),
  },

  /* elephant — caparisoned temple elephant, trunk lifts on hover */
  elephant: {
    label: 'Elephant',
    body: `<g ${ink()}>
      <path d="M96 52 Q104 58 102 70" fill="none" stroke-width="2.4"/>
      <path d="M36 42 Q50 28 74 30 Q98 32 99 56 Q100 68 94 74 L93 96 L82 96 L80 78 L56 78 L55 96 L44 96 L42 74 Z" fill="${I}"/>
      <path d="M54 33 Q76 27 94 38 L92 68 Q74 76 56 69 Z" fill="${R}"/>
      <path d="M58 64 Q74 71 90 64" fill="none" stroke="${Y}" stroke-width="3"/>
      ${flower(74, 50, 7, Y, R)}
    </g>
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${f(58 + i * 5.2)} ${f(68 + Math.sin(i / 6 * Math.PI) * 3.4)} l-1.6 6 l3.2 0 Z" fill="${Y}" ${ink(1.2)}/>`).join('')}
    <g class="a-trunk" data-o="30 58"><path d="M26 54 Q12 70 15 88 Q17 97 25 95 Q30 93 28 88 Q22 85 24 74 Q26 64 36 60 Z" fill="${I}" ${ink()}/></g>
    <g ${ink()}>
      <circle cx="34" cy="50" r="16" fill="${I}"/>
      <path d="M22 46 Q22 36 34 34 Q44 36 46 44 Z" fill="${GOLD}" stroke-width="1.8"/>
      <path d="M38 40 Q56 36 57 54 Q57 70 42 70 Q36 60 38 40 Z" fill="${P}"/>
      <path d="M44 48 Q50 46 51 54 Q50 62 44 62" fill="none" stroke-width="1.4"/>
      <path d="M22 62 Q18 68 12 66" fill="none" stroke="${W}" stroke-width="3.4"/>
    </g>
    <g class="a-eyes"><circle cx="27" cy="48" r="2" fill="${K}"/></g>`,
  },

  /* alpana sun — rays turn with scroll */
  sun: {
    label: 'Surya',
    body: `<g class="a-rays" data-o="60 60" ${ink(1.8)}>
      ${ring(16, (a, i) => { const [bx1, by1] = polar(60, 60, 30, a - 0.16), [bx2, by2] = polar(60, 60, 30, a + 0.16), [cx, cy] = polar(60, 60, 44, a + 0.22), [tx, ty] = polar(60, 60, 54, a); return `<path d="M${bx1} ${by1} Q${cx} ${cy} ${tx} ${ty} Q${polar(60, 60, 40, a - 0.05).join(' ')} ${bx2} ${by2} Z" fill="${i % 2 ? Y : R}"/>`; })}
    </g>
    <g ${ink()}>
      <circle cx="60" cy="60" r="31" fill="${O}"/>
      <circle cx="60" cy="60" r="24" fill="${Y}" stroke-width="1.6"/>
      <path d="M46 56 Q51 51 56 56 Q51 59 46 56 Z M64 56 Q69 51 74 56 Q69 59 64 56 Z" fill="${W}" stroke-width="1.6"/>
      <path d="M44 51 Q50 46 56 50 M64 50 Q70 46 76 51" fill="none" stroke-width="2.2"/>
      <path d="M58 40 L60 50 L62 40 Z" fill="${R}" stroke-width="1.4"/>
      <path d="M50 70 Q55 66 60 69 Q65 66 70 70 Q65 68 60 72 Q55 68 50 70 Z" fill="${K}" stroke-width="1"/>
      <path d="M53 75 Q60 79 67 75" fill="none" stroke="${R}" stroke-width="2.6"/>
    </g>
    <g class="a-eyes"><circle cx="51" cy="55.6" r="1.8" fill="${K}"/><circle cx="69" cy="55.6" r="1.8" fill="${K}"/></g>`,
  },

  /* fish — Madhubani-style fish, tail flicks on hover */
  fish: {
    label: 'Machh',
    body: `<g class="a-tail" data-o="86 60"><path d="M84 60 L110 38 Q102 60 110 82 Z" fill="${R}" ${ink()}/><path d="M92 54 L104 46 M92 66 L104 74 M94 60 L106 60" ${ink(1.4)}/></g>
    <g ${ink()}>
      <path d="M50 42 Q58 26 72 36 L64 44 Z" fill="${Y}"/>
      <path d="M52 78 Q60 92 70 84 L62 76 Z" fill="${Y}"/>
      <path d="M10 60 Q36 30 88 60 Q36 90 10 60 Z" fill="${T}"/>
      <path d="M40 46 Q46 60 40 74" fill="none"/>
      ${[52, 62, 72].map((x) => `<path d="M${x} ${x < 60 ? 46 : x < 70 ? 48 : 52} Q${x + 6} 60 ${x} ${x < 60 ? 74 : x < 70 ? 72 : 68}" fill="none" stroke-width="1.6"/>`).join('')}
      <circle cx="26" cy="56" r="5" fill="${W}"/>
    </g>
    <g class="a-eyes"><circle cx="27" cy="56" r="2.4" fill="${K}"/></g>
    ${[[47, 54], [47, 66], [57, 52], [57, 60], [57, 68], [67, 56], [67, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${Y}"/>`).join('')}
    <path d="M14 62 Q20 64 24 62" fill="none" ${ink(1.6)}/>`,
  },

  /* temple bell — swings and its clapper rings */
  bell: {
    label: 'Ghanti',
    swing: [60, 4],
    body: `<g ${ink()}>
      ${[6, 12, 18].map((y) => `<ellipse cx="60" cy="${y}" rx="3" ry="4" fill="none" stroke="${GOLD}" stroke-width="2.6"/>`).join('')}
      <path d="M50 26 Q50 22 60 22 Q70 22 70 26 L70 30 L50 30 Z" fill="${GOLD}"/>
      <path d="M36 82 Q38 52 48 36 Q52 30 60 30 Q68 30 72 36 Q82 52 84 82 Z" fill="${GOLD}"/>
      <path d="M66 31 Q70 32 72 36 Q82 52 84 82 L72 82 Q72 52 66 31 Z" fill="${GS}" stroke="none"/>
      <path d="M36 82 Q38 52 48 36 Q52 30 60 30 Q68 30 72 36 Q82 52 84 82 Z" fill="none"/>
      <path d="M43 74 Q44 56 51 42" ${HI}/>
      <path d="M30 82 Q60 76 90 82 L90 88 Q60 82 30 88 Z" fill="${M}"/>
      <path d="M46 46 Q60 42 74 46 M42 62 Q60 58 78 62" fill="none" stroke="${M}" stroke-width="2.4"/>
    </g>
    ${ring(5, (a, i) => `<circle cx="${44 + i * 8}" cy="54" r="1.8" fill="${M}"/>`)}`,
    fx: `<g class="a-clapper" data-o="60 80"><path d="M60 80 L60 96" ${ink(2)}/><circle cx="60" cy="99" r="5" fill="${GOLD}" ${ink(2)}/>
      <path d="M56 104 L64 104 L66 116 L54 116 Z" fill="${R}" ${ink(1.6)}/><path d="M57 106 L57 115 M60 106 L60 115 M63 106 L63 115" ${ink(1)}/></g>`,
  },

  /* bahi-khata — the red cloth ledger every Indian trader keeps */
  ledger: {
    label: 'Bahi-khata',
    body: `<g ${ink()}>
      <path d="M22 26 Q22 20 28 20 L94 20 Q100 20 100 26 L100 98 Q100 104 94 104 L28 104 Q22 104 22 98 Z" fill="${R}"/>
      <path d="M26 104 L26 108 Q26 112 30 112 L96 112 Q100 112 100 108 L100 98" fill="${S}"/>
      <path d="M30 107 L98 107 M30 110 L98 110" stroke-width=".8" opacity=".6"/>
      <path d="M34 28 L92 28 L92 96 L34 96 Z" fill="none" stroke="${Y}" stroke-width="2"/>
      <path d="M27 30 L27 56" ${HI}/>
      <path d="M22 62 L100 62" stroke="${Y}" stroke-width="5"/>
      <path d="M22 62 L100 62" stroke-width="1"/>
    </g>
    <text x="63" y="50" text-anchor="middle" font-family="'Noto Sans Devanagari','Mukta',sans-serif" font-weight="700" font-size="14" fill="${Y}">शुभ</text>
    <text x="63" y="86" text-anchor="middle" font-family="'Noto Sans Devanagari','Mukta',sans-serif" font-weight="700" font-size="14" fill="${Y}">लाभ</text>
    <path d="${star(63, 62, 8, 3.4, 8)}" fill="${Y}" ${ink(1.4)}/>`,
  },

  /* kalam — painted feather quill for the design desk */
  quill: {
    label: 'Kalam',
    body: `<g ${ink()}>
      <path d="M60 112 L62 98" stroke-width="3"/>
      <path d="M62 100 C30 86 28 46 56 10 C64 30 98 48 86 82 C80 94 70 100 62 100 Z" fill="${S}"/>
      <path d="M45 74 C58 66 76 70 88 74 L86 82 C74 78 58 76 44 82 Z" fill="${R}" stroke-width="1.6"/>
      <path d="M38 56 C54 46 78 52 90 56 L89 66 C76 60 54 58 41 66 Z" fill="${GD}" stroke-width="1.6"/>
      <path d="M40 38 C52 32 70 36 78 40 L84 50 C70 44 52 42 38 48 Z" fill="${I}" stroke-width="1.6"/>
      <path d="M62 100 Q58 60 56 10" fill="none" stroke-width="1.8"/>
    </g>
    <path d="${star(56, 28, 4.5, 2, 5)}" fill="${Y}"/><path d="${star(68, 32, 3.5, 1.5, 5)}" fill="${Y}"/>
    ${[[50, 61], [60, 59], [72, 60], [82, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${Y}"/>`).join('')}`,
  },
  /* ── other Indian art styles ───────────────────────────── */

  /* Warli — white stick-figure dancers in a ring on a terracotta wall */
  warli: {
    label: 'Warli',
    body: `<circle cx="60" cy="60" r="50" fill="${TC}" ${ink()}/>
    <circle cx="60" cy="60" r="44" fill="none" stroke="${WL}" stroke-width="1.2" stroke-dasharray="1 4" stroke-linecap="round"/>
    <g class="a-dance" data-o="60 60" fill="${WL}" stroke="${WL}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
      ${ring(9, (a) => { const [x, y] = polar(60, 60, 29, a); return `<g transform="translate(${x} ${y}) rotate(${f((a * 180) / Math.PI + 90)})">
        <circle cy="-11" r="2.6" stroke="none"/><path d="M-4 -8 L4 -8 L0 -1 Z M0 -1 L-4 7 L4 7 Z"/>
        <path d="M-4 -7 L-9 -2 M4 -7 L9 -2 M-2 7 L-3.5 11.5 M2 7 L3.5 11.5" fill="none"/></g>`; })}
    </g>
    <g fill="${WL}" stroke="${WL}" stroke-width="1.3" stroke-linecap="round">
      <circle cx="60" cy="60" r="5.5" stroke="none"/>${ring(10, (a) => { const [x1, y1] = polar(60, 60, 8, a), [x2, y2] = polar(60, 60, 12, a); return `<path d="M${x1} ${y1} L${x2} ${y2}"/>`; })}
    </g>`,
  },

  /* Bengal alpana — Chandra, drawn in a single red line on cream */
  moon: {
    label: 'Chandra',
    body: `<circle cx="60" cy="60" r="52" fill="${CREAM}" ${ink()}/>
    <g class="a-rays" data-o="60 60">
      ${ring(20, (a, i) => { const [x1, y1] = polar(60, 60, 35, a - 0.13), [x2, y2] = polar(60, 60, 35, a + 0.13), [tx, ty] = polar(60, 60, 49, a); return `<path d="M${x1} ${y1} Q${tx} ${ty} ${x2} ${y2} Z" fill="${i % 2 ? R : 'none'}" stroke="${R}" stroke-width="1.4" stroke-linejoin="round"/>`; })}
    </g>
    <g fill="none" stroke="${R}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="60" cy="60" r="31" fill="${CREAM}" stroke-width="2.4"/>
      <circle cx="60" cy="60" r="27" stroke-width="1" stroke-dasharray="1.5 3.5"/>
      <path d="M43 52 Q50 46 57 51 M63 51 Q70 46 77 52"/>
      <path d="M45 58 Q51 53 57 58 Q51 62 45 58 Z M63 58 Q69 53 75 58 Q69 62 63 58 Z"/>
      <path d="M60 58 L57 70 L61 71"/>
      <path d="M55 40 Q60 47 65 40"/>
      <path d="M52 77 Q60 82 68 77 Q60 75 52 77 Z" fill="${R}"/>
    </g>
    <g class="a-eyes"><circle cx="51" cy="57.8" r="1.8" fill="${R}"/><circle cx="69" cy="57.8" r="1.8" fill="${R}"/></g><circle cx="60" cy="46" r="2" fill="${R}"/>`,
  },

  /* Gond — a peacock filled with dots and dashes */
  peacock: {
    label: 'Mor',
    body: `<g class="a-fan" data-o="60 80">
      <path d="M60 80 L10 50 Q16 10 60 6 Q104 10 110 50 Z" fill="${GD}" ${ink()}/>
      ${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.08 + i * 0.105); const [x, y] = polar(60, 80, 62, a); const [ex, ey] = polar(60, 80, 52, a); return `<path d="M60 80 L${x} ${y}" stroke="${Y}" stroke-width="1" stroke-dasharray="1.5 2.5"/><circle cx="${ex}" cy="${ey}" r="5.6" fill="${T}" ${ink(1.4)}/><circle cx="${ex}" cy="${ey}" r="2.6" fill="${I}"/>`; }).join('')}
      ${Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1.13 + i * 0.105); const [x, y] = polar(60, 80, 38, a); return `<circle cx="${x}" cy="${y}" r="1.6" fill="${Y}"/>`; }).join('')}
    </g>
    <g ${ink()}>
      <path d="M57 108 L55 116 M65 108 L67 116 M51 116 L59 116 M63 116 L71 116" fill="none" stroke-width="1.8"/>
      <path d="M50 108 Q42 84 54 66 Q60 56 62 42 Q63 32 70 33 Q76 35 72 46 Q66 62 72 80 Q76 100 64 110 Q56 112 50 108 Z" fill="${I}"/>
      <path d="M73 37 L82 39.5 L73 42 Z" fill="${Y}" stroke-width="1.4"/>
      <path d="M66 33 L63 24 M69 32 L69 22 M72 33 L75 24" fill="none" stroke-width="1.4"/>
    </g>
    <circle cx="63" cy="24" r="1.8" fill="${Y}"/><circle cx="69" cy="22" r="1.8" fill="${Y}"/><circle cx="75" cy="24" r="1.8" fill="${Y}"/>
    <circle cx="70" cy="38" r="1.7" fill="${W}"/>
    ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 3 + (r % 2) }, (_, k) => `<circle cx="${f(55 + k * 5 - (r % 2) * 2.5 + r * 1.2)}" cy="${78 + r * 6}" r="1.3" fill="${W}"/>`).join('')).join('')}
    <path d="M62 50 Q60 58 58 64" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/>`,
  },

  /* Pichwai — Shrinathji's cow, cream on a deep red cloth */
  cow: {
    label: 'Pichwai gai',
    body: `<rect x="6" y="14" width="108" height="92" rx="10" fill="${M}" ${ink()}/>
    <rect x="11" y="19" width="98" height="82" rx="6" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-dasharray="2 3"/>
    ${[22, 46, 74, 98].map((x) => `<path d="M${x} 99 Q${x - 4} 92 ${x} 88 Q${x + 4} 92 ${x} 99 Z" fill="${P}" stroke="${GOLD}" stroke-width=".8"/>`).join('')}
    <g ${ink(1.8)}>
      <path d="M98 54 Q107 64 103 82" fill="none"/><path d="M101 80 L105 87 L99 86 Z" fill="${S}"/>
      ${[[40, 1], [50, 0], [82, 1], [90, 0]].map(([x]) => `<path d="M${x} 72 L${x} 92 L${x + 6} 92 L${x + 6} 72" fill="${S}"/><path d="M${x} 90 L${x + 6} 90 L${x + 6} 93 L${x} 93 Z" fill="${K}"/>`).join('')}
      <path d="M34 52 Q36 42 50 42 L74 42 Q80 34 87 41 Q98 43 99 54 L99 70 Q99 77 92 77 L41 77 Q34 77 34 70 Z" fill="${S}"/>
      <path d="M56 43 L78 43 L80 66 Q68 72 56 66 Z" fill="${R}"/>
      <path d="M58 64 Q68 69 78 64" fill="none" stroke="${GOLD}" stroke-width="2"/>
    </g>
    ${[[61, 50], [67, 50], [73, 50], [64, 57], [70, 57]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${Y}"/>`).join('')}
    <g class="a-head" data-o="36 56" ${ink(1.8)}>
      <path d="M22 46 Q17 36 23 31 M27 45 Q28 36 34 33" fill="none" stroke-width="2.2"/>
      <path d="M38 52 L26 45 Q16 43 14 52 L15 59 Q17 66 25 64 L38 61 Z" fill="${S}"/>
      <path d="M29 48 Q34 42 36 47 Z" fill="${S}" stroke-width="1.4"/>
      <path d="M30 63 Q34 68 38 64" fill="none" stroke="${GOLD}" stroke-width="2"/>
      <circle cx="34" cy="68" r="2.6" fill="${GOLD}" stroke-width="1.2"/>
      <circle cx="21" cy="51" r="1.5" fill="${K}" stroke="none"/>
    </g>`,
  },

  /* diya — clay lamp, the flame flickers on hover */
  diya: {
    label: 'Diya',
    body: `<g ${ink()}>
      <ellipse cx="58" cy="100" rx="22" ry="5" fill="${CLAY_D}"/>
      <path d="M90 70 Q104 62 110 64 Q106 72 96 76 Z" fill="${CLAY}"/>
      <path d="M16 70 L98 70 Q94 92 57 97 Q20 92 16 70 Z" fill="${CLAY}"/>
      <ellipse cx="57" cy="70" rx="41" ry="7" fill="${CLAY_L}"/>
      <ellipse cx="57" cy="70" rx="31" ry="4" fill="#5A2A10" stroke-width="1.4"/>
      <path d="M24 80 ${Array.from({ length: 11 }, (_, i) => `L${28 + i * 6} ${i % 2 ? 80 : 85}`).join(' ')}" fill="none" stroke="${Y}" stroke-width="2"/>
      <path d="M104 64 L101 58" stroke-width="2.2"/>
    </g>
    ${Array.from({ length: 6 }, (_, i) => `<circle cx="${32 + i * 10}" cy="90" r="1.6" fill="${W}"/>`).join('')}`,
    fx: `<g class="a-flame" data-o="101 60">
      <path d="M101 26 Q114 44 101 60 Q88 44 101 26 Z" fill="${Y}" ${ink(1.8)}/>
      <path d="M101 38 Q107 48 101 57 Q95 48 101 38 Z" fill="${O}"/>
    </g>`,
  },

  /* patang — a fighter kite with its tail flaps */
  kite: {
    label: 'Patang',
    body: `<g ${ink()}>
      <path d="M60 8 L20 50 L60 50 Z" fill="${R}"/>
      <path d="M60 8 L100 50 L60 50 Z" fill="${Y}"/>
      <path d="M20 50 L100 50 L60 92 Z" fill="${I}"/>
      <path d="M60 8 L60 92" stroke-width="1.6"/>
      <path d="M20 50 Q60 28 100 50" fill="none" stroke-width="1.6"/>
      <circle cx="60" cy="50" r="5" fill="${W}" stroke-width="1.6"/>
    </g>`,
    fx: `<path d="M60 56 Q36 84 6 116" fill="none" style="stroke:var(--fx-ink,#1E1412)" stroke-width="1" stroke-dasharray="3 3"/>
    <g class="a-tail" data-o="60 92"><path d="M60 92 L50 110 L70 110 Z" fill="${R}" ${ink(1.8)}/><path d="M56 106 L64 106" ${ink(1.2)}/></g>`,
  },

  /* tabla — the dayan and bayan, heads pulse on hover */
  tabla: {
    label: 'Tabla',
    body: `<g ${ink()}>
      <path d="M10 68 Q11 104 39 104 Q67 104 68 68 Z" fill="${COPPER}"/>
      <path d="M18 80 Q39 88 60 80" fill="none" stroke="${W}" stroke-width="2" opacity=".55"/>
      <path d="M72 48 L106 48 L103 104 L75 104 Z" fill="${WOOD}"/>
      ${[78, 84, 90, 96, 102].map((x, i) => `<path d="M${x - 2 + i * .2} 50 L${x - 3 + i * .1} 100" stroke="${S}" stroke-width="1.4"/>`).join('')}
      ${[76, 84, 92, 100].map((x) => `<rect x="${x - 3}" y="84" width="6" height="9" rx="1.5" fill="${S}" stroke-width="1.2"/>`).join('')}
      <ellipse cx="89" cy="104" rx="15" ry="4" fill="${M}"/>
    </g>
    <g class="a-hit" ${ink()}>
      <ellipse cx="39" cy="68" rx="29" ry="8" fill="${S}"/><ellipse cx="33" cy="68" rx="9" ry="3.2" fill="${K}"/>
      <ellipse cx="89" cy="48" rx="17" ry="5.2" fill="${S}"/><ellipse cx="89" cy="48" rx="6.4" ry="2" fill="${K}"/>
    </g>`,
    fx: `<g class="a-beat" opacity="0" fill="none" style="stroke:var(--fx-ink,#1E1412)" stroke-width="2" stroke-linecap="round">
      <path d="M30 52 Q24 44 30 36"/><path d="M40 50 Q36 40 42 32"/><path d="M92 36 Q98 28 92 20"/><path d="M84 36 Q80 28 84 22"/></g>`,
  },

  /* truck art — the painted plate on the back of every Indian truck */
  hornok: {
    label: 'Horn OK Please',
    body: `<g ${ink()}>
      <rect x="6" y="28" width="108" height="58" rx="8" fill="${Y}"/>
      <rect x="12" y="34" width="96" height="46" rx="5" fill="none" stroke="${R}" stroke-width="2"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${14 + i * 11.5} 86 L${19.75 + i * 11.5} 96 L${25.5 + i * 11.5} 86 Z" fill="${i % 2 ? GD : R}" stroke-width="1.4"/>`).join('')}
    </g>
    <text x="60" y="59" text-anchor="middle" font-family="Impact,'Arial Black',sans-serif" font-weight="900" font-size="16" letter-spacing=".5" fill="${M}">HORN OK</text>
    <text x="60" y="75" text-anchor="middle" font-family="Impact,'Arial Black',sans-serif" font-weight="900" font-size="12" letter-spacing="2" fill="${I}">PLEASE</text>
    ${flower(20, 42, 4, R, W)}${flower(100, 42, 4, GD, W)}${flower(20, 72, 4, I, W)}${flower(100, 72, 4, R, W)}`,
    fx: `<g class="a-honk" opacity="0" fill="none" style="stroke:var(--fx-ink,#1E1412)" stroke-width="2.2" stroke-linecap="round">
      <path d="M2 44 Q-4 56 2 68"/><path d="M-5 38 Q-13 56 -5 74"/><path d="M118 44 Q124 56 118 68"/><path d="M125 38 Q133 56 125 74"/></g>`,
  },

  /* genda — a string of marigolds with a mango leaf, hung over doorways */
  genda: {
    label: 'Genda',
    swing: [60, 2],
    body: `<path d="M60 2 L60 100" ${ink(1.6)}/>
    ${[14, 30, 46, 62, 78].map((y, i) => `<g class="a-bloom" data-o="60 ${y}"><path d="${scallop(60, y, 7, 12, 1.6)}" fill="${i % 2 ? Y : O}" ${ink(1.6)}/><circle cx="60" cy="${y}" r="3.6" fill="${i % 2 ? O : '#C2410C'}"/></g>`).join('')}
    <path d="M60 88 Q50 100 60 116 Q70 100 60 88 Z" fill="${G}" ${ink(1.8)}/><path d="M60 92 L60 112" ${ink(1)}/>`,
  },
  /* ── animals and people (the mascot only wears these) ───── */

  /* owl — big-eyed pop-folk owl */
  owl: {
    label: 'Ullu',
    body: `<g ${ink()}>
      <path d="M34 104 L30 112 M40 106 L38 113 M80 104 L84 112 M74 106 L76 113" stroke="${O}" stroke-width="3"/>
      <path d="M60 14 Q94 16 97 56 Q99 94 60 107 Q21 94 23 56 Q26 16 60 14 Z" fill="${P}"/>
      <path d="M30 28 L35 7 L47 22 Z M90 28 L85 7 L73 22 Z" fill="${P}"/>
      <path d="M26 62 Q16 84 34 98 Q42 82 36 62 Z M94 62 Q104 84 86 98 Q78 82 84 62 Z" fill="${T}"/>
      ${[0, 1, 2].map((r) => Array.from({ length: 3 - (r === 2 ? 1 : 0) }, (_, k) => { const x = 46 + k * 10 + (r === 2 ? 5 : 0), y = 74 + r * 9; return `<path d="M${x - 5} ${y} Q${x} ${y + 6} ${x + 5} ${y}" fill="none" stroke="${I}" stroke-width="2"/>`; }).join('')).join('')}
      <circle cx="44" cy="50" r="16" fill="${Y}"/><circle cx="76" cy="50" r="16" fill="${Y}"/>
      <circle cx="44" cy="50" r="10.5" fill="${W}"/><circle cx="76" cy="50" r="10.5" fill="${W}"/>
      <path d="M55 60 L65 60 L60 72 Z" fill="${O}"/>
    </g>
    <g class="a-eyes"><circle cx="44" cy="50" r="5.6" fill="${K}"/><circle cx="76" cy="50" r="5.6" fill="${K}"/><circle cx="42" cy="48" r="1.8" fill="${W}"/><circle cx="74" cy="48" r="1.8" fill="${W}"/></g>`,
  },

  /* tiger — Madhubani / Pattachitra stripes, tail up */
  tiger: {
    label: 'Bagh',
    body: `<g class="a-tail" data-o="100 56"><path d="M100 56 Q116 50 112 32 Q110 26 115 24" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M100 56 Q116 50 112 32 Q110 26 115 24" fill="none" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/></g>
    <g ${ink()}>
      ${[[38, 0], [50, 1], [80, 0], [90, 1]].map(([x]) => `<rect x="${x}" y="68" width="8" height="26" rx="3" fill="${O}"/><path d="M${x} 80 L${x + 8} 82 M${x} 88 L${x + 8} 90" stroke-width="1.6"/>`).join('')}
      <path d="M30 56 Q34 40 56 40 L86 40 Q102 42 102 56 L102 66 Q100 74 92 74 L40 74 Q30 74 30 64 Z" fill="${O}"/>
      ${[48, 58, 68, 78, 88].map((x, i) => `<path d="M${x} 41 Q${x - 5} ${52 + (i % 2) * 3} ${x + 1} 60 M${x + 2} 73 Q${x - 2} 66 ${x + 3} 62" fill="none" stroke-width="2.6"/>`).join('')}
      <path d="M14 40 L16 28 L26 36 Z M36 36 L38 26 L44 38 Z" fill="${O}"/>
      <circle cx="28" cy="52" r="17" fill="${O}"/>
      <path d="M16 48 Q22 44 24 50 M32 44 Q36 40 40 46" fill="none" stroke-width="2"/>
      <ellipse cx="22" cy="60" rx="9" ry="7" fill="${W}"/>
      <path d="M19 57 L25 57 L22 61 Z" fill="${K}" stroke-width="1.2"/>
      <path d="M22 61 Q20 66 16 64 M22 61 Q24 66 28 64" fill="none" stroke-width="1.4"/>
      <path d="M12 60 L4 58 M12 63 L4 65 M32 60 L40 58" stroke-width="1"/>
    </g>
    <g class="a-eyes"><circle cx="21" cy="49" r="2.2" fill="${K}"/><circle cx="35" cy="47" r="2.2" fill="${K}"/></g>`,
  },

  /* camel — a dressed-up Rajasthani camel */
  camel: {
    label: 'Oont',
    body: `<g ${ink()}>
      ${[34, 46, 80, 90].map((x) => `<path d="M${x} 70 L${x} 106 L${x + 6} 106 L${x + 6} 70" fill="${TAN}"/><path d="M${x - 1} 104 L${x + 7} 104 L${x + 7} 108 L${x - 1} 108 Z" fill="${K}"/>`).join('')}
      <path d="M28 70 Q30 52 44 48 Q52 28 64 44 Q74 30 86 48 Q98 52 98 66 L98 72 L28 72 Z" fill="${TAN}"/>
      <path d="M98 56 Q106 60 104 76" fill="none" stroke-width="2.4"/>
      <path d="M46 46 Q64 38 84 46 L86 68 L44 68 Z" fill="${R}"/>
      <path d="M48 64 L84 64" stroke="${Y}" stroke-width="3"/>
      ${flower(64, 54, 6, Y, I)}
    </g>
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${46 + i * 6} 68 l-1.5 6 l3 0 Z" fill="${i % 2 ? Y : G}" ${ink(1)}/>`).join('')}
    <g class="a-head" data-o="32 62" ${ink()}>
      <path d="M34 62 Q22 54 22 38 Q22 26 14 26 Q6 26 6 33 Q8 40 16 39 Q16 52 26 66 Z" fill="${TAN}"/>
      <path d="M8 32 Q14 30 20 34 M18 40 L28 52" fill="none" stroke="${R}" stroke-width="2.6"/>
      <circle cx="18" cy="38" r="1.8" fill="${Y}" stroke-width="1"/>
      <path d="M12 26 L14 20 L18 26" fill="${TAN}" stroke-width="1.6"/>
    </g>
    <g class="a-eyes"><circle cx="13" cy="30" r="1.8" fill="${K}"/></g>`,
  },

  /* cat — the red Kalighat cat, sitting tall */
  cat: {
    label: 'Billi',
    body: `<g ${ink()}>
      <path d="M80 100 Q106 96 102 76 Q100 66 92 70" fill="none" stroke="${K}" stroke-width="8"/>
      <path d="M80 100 Q106 96 102 76 Q100 66 92 70" fill="none" stroke="${R}" stroke-width="4.4"/>
      <path d="M38 106 Q28 72 44 56 L76 56 Q92 72 82 106 Z" fill="${R}"/>
      <path d="M48 66 Q60 74 72 66 Q72 84 60 92 Q48 84 48 66 Z" fill="${CREAM}" stroke-width="1.6"/>
      ${flower(60, 79, 4.5, R, Y)}
    </g>
    <g class="a-head" data-o="60 62" ${ink()}>
      <path d="M34 42 L36 14 L50 28 Q60 24 70 28 L84 14 L86 42 Q86 64 60 66 Q34 64 34 42 Z" fill="${R}"/>
      <path d="M39 22 L41 30 L46 27 Z M81 22 L79 30 L74 27 Z" fill="${P}" stroke-width="1"/>
      <path d="M41 42 Q48 35 55 42 Q48 47 41 42 Z M65 42 Q72 35 79 42 Q72 47 65 42 Z" fill="${Y}" stroke-width="1.6"/>
      <path d="M57 50 L63 50 L60 54 Z" fill="${P}" stroke-width="1.2"/>
      <path d="M60 54 Q57 58 54 56 M60 54 Q63 58 66 56" fill="none" stroke-width="1.4"/>
      <path d="M50 52 L36 50 M50 55 L37 57 M70 52 L84 50 M70 55 L83 57" stroke-width="1"/>
      <path d="M42 64 Q60 72 78 64" fill="none" stroke="${Y}" stroke-width="3"/>
      <circle cx="60" cy="70" r="3" fill="${GOLD}" stroke-width="1.2"/>
    </g>
    <g class="a-eyes"><ellipse cx="48" cy="42" rx="1.6" ry="3" fill="${K}"/><ellipse cx="72" cy="42" rx="1.6" ry="3" fill="${K}"/></g>`,
  },

  /* horse — a painted wooden toy horse on its rocker */
  horse: {
    label: 'Ghoda',
    body: `<g class="a-rock" data-o="60 104">
    <g ${ink()}>
      <path d="M18 100 Q60 114 102 100" fill="none" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/>
      ${[40, 50, 80, 88].map((x) => `<rect x="${x}" y="66" width="7" height="34" rx="2" fill="${T}"/>`).join('')}
      <path d="M96 50 Q112 56 108 76" fill="none" stroke="${K}" stroke-width="7"/><path d="M96 50 Q112 56 108 76" fill="none" stroke="${R}" stroke-width="3.6"/>
      <path d="M36 54 Q40 42 56 44 L84 44 Q98 46 98 58 L98 64 Q96 72 88 72 L44 72 Q36 72 36 64 Z" fill="${T}"/>
      <path d="M44 54 L34 30 Q32 22 24 22 L12 30 Q10 37 17 38 L28 36 L38 60 Z" fill="${T}"/>
      <path d="M36 28 ${Array.from({ length: 5 }, (_, i) => `L${40 + i * 3} ${24 + i * 6} L${38 + i * 3} ${28 + i * 6}`).join(' ')}" fill="none" stroke="${R}" stroke-width="3"/>
      <path d="M58 44 L80 44 L82 62 Q70 66 58 62 Z" fill="${Y}"/>
      ${flower(70, 53, 5, R, W)}
      <path d="M48 66 Q52 60 58 66 M84 66 Q88 60 94 66" fill="none" stroke="${W}" stroke-width="2"/>
      <path d="M22 32 L32 30" stroke="${Y}" stroke-width="2.4"/>
    </g>
    <g class="a-eyes"><circle cx="22" cy="28" r="2" fill="${K}"/></g>
    </g>`,
  },

  /* parrot — a Madhubani tota on a branch */
  parrot: {
    label: 'Tota',
    body: `<path d="M8 100 Q60 92 112 102" fill="none" stroke="${WOOD}" stroke-width="5" stroke-linecap="round"/>
    <path d="M90 99 Q100 88 108 92 Q100 100 90 99 Z M18 98 Q10 88 4 92 Q10 100 18 98 Z" fill="${G}" ${ink(1.4)}/>
    <g class="a-tail" data-o="62 92"><path d="M58 92 L52 118 L62 116 L70 92 Z" fill="${I}" ${ink()}/><path d="M60 96 L57 114" ${ink(1.2)}/></g>
    <g class="a-head" data-o="62 70" ${ink()}>
      <path d="M62 20 Q88 22 86 54 Q84 80 64 96 Q46 80 44 54 Q42 26 62 20 Z" fill="${G}"/>
      <path d="M70 46 Q88 52 82 78 Q74 88 66 92 Q70 70 70 46 Z" fill="${GD}"/>
      ${[56, 64, 72].map((y) => `<path d="M72 ${y} Q78 ${y + 4} 80 ${y + 10}" fill="none" stroke="${Y}" stroke-width="1.6"/>`).join('')}
      <path d="M46 46 Q60 54 76 44" fill="none" stroke="${P}" stroke-width="3"/>
      <path d="M46 46 Q60 54 76 44" fill="none" stroke-width="1"/>
      <path d="M48 30 Q36 30 38 42 Q42 40 48 40 Z" fill="${R}"/>
      <circle cx="56" cy="32" r="4.6" fill="${W}" stroke-width="1.6"/>
      ${[54, 58, 62].map((x) => `<circle cx="${x}" cy="62" r="1.4" fill="${Y}" stroke="none"/>`).join('')}
      <path d="M58 94 L56 100 M66 94 L68 100" stroke-width="2"/>
    </g>
    <g class="a-eyes"><circle cx="56" cy="32" r="2.2" fill="${K}"/></g>`,
  },

  /* naag — a slender folk snake looping on itself: banded red body, one big
     watchful eye, painted crown marks on the head; tongue flicks on hover */
  snake: {
    label: 'Naag',
    body: `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${SNAKE_TAIL}" stroke="${K}" stroke-width="8.4"/>
      <path d="${SNAKE}" stroke="${K}" stroke-width="13.6"/>
      <path d="${SNAKE_TAIL}" stroke="${R}" stroke-width="4.4"/>
      <path d="${SNAKE}" stroke="${R}" stroke-width="9.4"/>
      <path d="${SNAKE}" stroke="${O}" stroke-width="9.4" stroke-linecap="butt" stroke-dasharray="2 3.8"/>
      <path d="${SNAKE}" stroke="${M}" stroke-width="1.2" opacity=".7"/>
    </g>
    <ellipse cx="38" cy="106" rx="4.6" ry="3" transform="rotate(-50 38 106)" fill="${O}" ${ink(1.8)}/>
    <g ${ink()}>
      <path d="M61 5 Q73 11 72 25 Q70 37 61 38 Q52 37 50 25 Q49 11 61 5 Z" fill="${R}"/>
      <path d="M56 12 L58.5 16.5 M61 9.5 L61 15.5 M66 12 L63.5 16.5" stroke="${O}" stroke-width="2"/>
      <path d="M54 31 Q61 35 68 31" fill="none" stroke="${O}" stroke-width="1.8"/>
      <ellipse cx="61" cy="23.5" rx="6" ry="6.4" fill="${Y}" stroke-width="2"/>
    </g>
    <g class="a-eyes"><ellipse cx="61" cy="23.5" rx="1.7" ry="4" fill="${K}"/></g>`,
    fx: `<g class="a-tongue" opacity="0"><path d="M61 5 L61 -1 M61 -1 L58 -5 M61 -1 L64 -5" fill="none" stroke="${R}" stroke-width="2" stroke-linecap="round"/></g>`,
  },

  /* Kalighat face — big eyes, sindoor, bindi and jhumkas */
  kalighat: {
    label: 'Kalighat',
    body: `<g ${ink()}>
      <path d="M60 8 Q100 10 104 54 Q104 92 90 112 L30 112 Q16 92 16 54 Q20 10 60 8 Z" fill="${K}"/>
      <path d="M38 98 Q60 108 82 98 L92 114 L28 114 Z" fill="${R}"/>
      <path d="M32 106 Q60 116 88 106" fill="none" stroke="${Y}" stroke-width="2.6"/>
      <path d="M60 20 Q89 22 89 56 Q89 86 60 99 Q31 86 31 56 Q31 22 60 20 Z" fill="${SKIN}"/>
      <path d="M60 9 L60 22" stroke="${R}" stroke-width="3.4"/>
      <path d="M40 48 Q48 40 57 47 M63 47 Q72 40 80 48" fill="none" stroke-width="3"/>
      <path d="M39 57 Q48 49 58 57 Q48 63 39 57 Z M62 57 Q72 49 81 57 Q72 63 62 57 Z" fill="${W}" stroke-width="1.8"/>
      <path d="M60 58 L57 72 Q60 74 63 72" fill="none" stroke-width="1.6"/>
      <path d="M51 82 Q60 78 69 82 Q60 88 51 82 Z" fill="${R}" stroke-width="1.6"/>
    </g>
    <circle cx="60" cy="40" r="3.2" fill="${R}"/>
    <g class="a-ear" data-o="31 64">${jhumkaSmall(31, 64)}</g>
    <g class="a-ear" data-o="89 64">${jhumkaSmall(89, 64)}</g>
    <g class="a-eyes"><circle cx="48.5" cy="56.4" r="3.4" fill="${K}"/><circle cx="71.5" cy="56.4" r="3.4" fill="${K}"/></g>`,
  },
};

function jhumkaSmall(x, y) {
  return `<path d="M${x} ${y} L${x} ${y + 5}" stroke="${GOLD}" stroke-width="2"/>
    <path d="M${x - 7} ${y + 15} Q${x - 7} ${y + 5} ${x} ${y + 5} Q${x + 7} ${y + 5} ${x + 7} ${y + 15} Z" fill="${GOLD}" ${ink(1.4)}/>
    ${[-5, 0, 5].map((d) => `<circle cx="${x + d}" cy="${y + 18}" r="1.8" fill="${W}" ${ink(.8)}/>`).join('')}`;
}

function wheel(cx, cy, r = 12) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${K}"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.66)}" fill="${S}" ${ink(1.6)}/>`
    + ring(6, (a) => { const [x, y] = polar(cx, cy, r * 0.58, a); return `<path d="M${cx} ${cy} L${x} ${y}" ${ink(1.4)}/>`; })
    + `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${R}"/>`;
}

function chilli(y, c) {
  return `<g ${ink(1.8)}>
    <path d="M57 ${y} C46 ${y - 6} 34 ${y - 4} 24 ${y + 4} C36 ${y + 2} 48 ${y + 6} 57 ${y + 3} Z" fill="${c}"/>
    <path d="M63 ${y} C74 ${y - 6} 86 ${y - 4} 96 ${y + 4} C84 ${y + 2} 72 ${y + 6} 63 ${y + 3} Z" fill="${c}"/>
    <path d="M56 ${y - 1} L64 ${y - 1} L64 ${y + 4} L56 ${y + 4} Z" fill="${G}"/></g>`;
}

function star(cx, cy, ro, ri, n) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const [x, y] = polar(cx, cy, i % 2 ? ri : ro, -Math.PI / 2 + (i / (n * 2)) * Math.PI * 2);
    return `${i ? 'L' : 'M'}${x} ${y}`;
  }).join(' ') + 'Z';
}

function scallop(cx, cy, r, n, bump) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    const [x0, y0] = polar(cx, cy, r, a0), [x1, y1] = polar(cx, cy, r, a1), [qx, qy] = polar(cx, cy, r + bump * 2, am);
    d += `${i ? '' : `M${x0} ${y0}`} Q${qx} ${qy} ${x1} ${y1} `;
  }
  return d + 'Z';
}

/* ── Ornament glyphs: small bindi-style marks for separators ── */
export const GLYPHS = {
  drop: '<path d="M12 2 C16 8 18 11 18 14 A6 6 0 0 1 6 14 C6 11 8 8 12 2 Z"/><circle cx="12" cy="22.5" r="1.6"/>',
  bloom: ring(8, (a) => { const [x, y] = polar(12, 12, 7, a); return `<circle cx="${x}" cy="${y}" r="2.6"/>`; }) + '<circle cx="12" cy="12" r="3.4"/>',
  kolam: '<path d="M12 1 L23 12 L12 23 L1 12 Z M12 6 L18 12 L12 18 L6 12 Z" fill-rule="evenodd"/><circle cx="12" cy="12" r="1.8"/>',
  buta: '<path d="M7 21 C1 15 4 6 12 6 C16 6 18 3 17 1 C23 6 23 15 17 20 C14 23 10 23 7 21 Z"/><circle cx="12" cy="15" r="2" fill="var(--glyph-hole, #000)" opacity=".35"/>',
};

export const glyphSvg = (name, className = '') =>
  `<svg class="glyph ${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">${GLYPHS[name] || GLYPHS.bloom}</svg>`;

/* ── Sticker markup ── */
let uid = 0;
const paperFilter = (id, seed) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="145%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius="4.4" result="grow"/>
  <feGaussianBlur in="grow" stdDeviation="1.1"/>
  <feComponentTransfer result="cut"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
  <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${seed}" result="tear"/>
  <feDisplacementMap in="cut" in2="tear" scale="3.4" xChannelSelector="R" yChannelSelector="G" result="edge"/>
  <feFlood flood-color="#FBF1D9"/><feComposite in2="edge" operator="in" result="paper"/>
  <feMorphology in="edge" operator="erode" radius="1.1" result="inner"/>
  <feFlood flood-color="#C9AE7E"/><feComposite in2="edge" operator="in"/><feComposite in2="inner" operator="out" result="rim"/>
  <feFlood flood-color="#1A0B08" flood-opacity=".42"/><feComposite in2="edge" operator="in"/><feOffset dy="1.2"/><feGaussianBlur stdDeviation=".8" result="contact"/>
  <feFlood flood-color="#1A0B08" flood-opacity=".24"/><feComposite in2="edge" operator="in"/><feOffset dx="2" dy="5"/><feGaussianBlur stdDeviation="3.4" result="ambient"/>
  <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="${seed + 3}"/>
  <feColorMatrix values="0 0 0 0 .12  0 0 0 0 .07  0 0 0 0 .05  0 0 0 .5 -.27"/><feComposite in2="edge" operator="in" result="grain"/>
  <feMerge><feMergeNode in="ambient"/><feMergeNode in="contact"/><feMergeNode in="paper"/><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge>
</filter>`;

// Returns the SVG for one artifact. paper:false drops the torn-paper edge
// (for small icons where it would be noise).
export function artifactSvg(name, { className = '', paper = true, title = '' } = {}) {
  const a = ARTIFACTS[name];
  if (!a) return '';
  const id = `paper-${++uid}`;
  const label = title ? `role="img" aria-label="${title}"` : 'aria-hidden="true"';
  return `<svg class="artifact artifact--${name} ${className}" viewBox="-8 -8 136 136" ${label} focusable="false" data-artifact="${name}">
    ${paper ? `<defs>${paperFilter(id, (uid * 7) % 97)}</defs>` : ''}
    <g class="artifact__body"${paper ? ` filter="url(#${id})"` : ''}>${a.body}</g>
    ${a.fx ? `<g class="artifact__fx">${a.fx}</g>` : ''}
  </svg>`;
}

export const ARTIFACT_NAMES = Object.keys(ARTIFACTS);
export const artifactLabel = (name) => ARTIFACTS[name]?.label || name;
export const artifactSwing = (name) => ARTIFACTS[name]?.swing || null;
