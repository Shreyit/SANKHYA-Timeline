// Turns some of the site's folk stickers into single-colour line prints
// (fills dropped, ink lines kept) for the profile-picture background.
//   node brand-assets/profile-pic/build-prints.mjs
import { writeFileSync } from 'node:fs';
import { artifactSvg } from '../../src/brand/artifacts.js';

const NAMES = ['elephant', 'peacock', 'lotus', 'diya', 'tabla', 'kite', 'camel', 'fish', 'sun', 'chai', 'mudra', 'genda', 'parrot', 'bell'];
for (const n of NAMES) {
  const svg = artifactSvg(n, { title: '' })
    .replace(/<defs>[\s\S]*?<\/defs>/, '')
    .replace(/ filter="url\([^)]*\)"/g, '')
    .replace(/class="[^"]*"/g, '')
    .replace(/fill="(?!none)[^"]*"/g, 'fill="none"')
    .replace(/stroke="[^"]*"/g, 'stroke="#000"')
    // shapes that had no stroke of their own (eyes, dots) become solid ink
    .replace(/<(circle|ellipse)((?:(?!stroke=)[^>])*?)fill="none"((?:(?!stroke=)[^>])*?)\/>/g, '<$1$2fill="#000"$3/>')
    .replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" stroke="#000" ');
  writeFileSync(new URL(`./prints/${n}.svg`, import.meta.url), svg);
}
console.log('prints:', NAMES.length);
