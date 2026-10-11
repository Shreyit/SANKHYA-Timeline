"""Build self-contained, animated SVG artwork for the repository README.

Run: python3 scripts/build_readme_assets.py
No external images, scripts, font requests or runtime dependencies.
"""
from pathlib import Path
from xml.etree import ElementTree as E

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / '.github/readme'
DEST.mkdir(parents=True, exist_ok=True)
mark = E.parse(ROOT / 'public/logo/sankhya-recap.svg').getroot()
paths = ''.join(f'<path d="{path.attrib["d"]}" fill-rule="evenodd"/>'
                for path in mark.findall('{http://www.w3.org/2000/svg}path'))

hero = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 440" role="img" aria-labelledby="title desc">
<title id="title">Sankhya 2027 — Cultural diversity</title>
<desc id="desc">The Sankhya wordmark in marigold on crimson, with a slowly rotating print accent. School of Analytics, TISS Mumbai.</desc>
<style>
  .orbit {{ transform-box:fill-box;transform-origin:center;animation:turn 24s linear infinite; }}
  .rule {{ stroke-dasharray:80 300;animation:travel 12s linear infinite; }}
  @keyframes turn {{ to {{ transform:rotate(360deg); }} }}
  @keyframes travel {{ to {{ stroke-dashoffset:-380; }} }}
  @media(prefers-reduced-motion:reduce) {{ .orbit,.rule {{ animation:none; }} }}
</style>
<defs><pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#8B0F14" opacity=".25"/></pattern></defs>
<rect width="1200" height="440" rx="8" fill="#C91A23"/>
<rect width="1200" height="440" rx="8" fill="url(#dots)"/>
<rect x="20" y="20" width="1160" height="400" rx="3" fill="none" stroke="#F4E7C3" stroke-opacity=".25"/>
<text x="68" y="46" font-family="Arial,sans-serif" font-size="13" letter-spacing="2" fill="#F4E7C3">SCHOOL OF ANALYTICS / TISS MUMBAI</text>
<g transform="translate(70 2) scale(1.72)" fill="#FFD129">{paths}</g>
<line x1="68" y1="361" x2="1132" y2="361" stroke="#F4E7C3" stroke-opacity=".3"/>
<line class="rule" x1="68" y1="361" x2="1132" y2="361" stroke="#FFD129" stroke-width="2"/>
<text x="68" y="398" font-family="Arial,sans-serif" font-size="19" letter-spacing="3" fill="#F4E7C3">CULTURAL DIVERSITY</text>
<text x="958" y="398" font-family="Georgia,serif" font-size="31" fill="#FFD129">2027</text>
<g class="orbit" fill="none" stroke="#FFD129" stroke-width="1.5">
  <circle cx="1100" cy="112" r="27" stroke-opacity=".55"/>
  <path d="M1100 91L1105 107L1121 112L1105 117L1100 133L1095 117L1079 112L1095 107Z"/>
</g>
</svg>'''
(DEST / 'hero.svg').write_text(hero)

badges = [('Vite', '8', 160), ('JavaScript', 'Vanilla', 250), ('GSAP', 'Motion', 220),
          ('Lenis', 'Scroll', 210), ('Three.js', 'Sanku', 240)]
x, groups = 8, []
for label, value, width in badges:
    groups.append(f'''<g transform="translate({x} 6)">
<rect width="{width}" height="40" rx="5" fill="#1B4D32" stroke="#53634B"/>
<text x="16" y="26" font-family="Arial,sans-serif" font-size="15" fill="#F4E7C3">{label}</text>
<text x="{width - 16}" y="26" text-anchor="end" font-family="Arial,sans-serif" font-size="14" fill="#FFD129">{value}</text>
</g>''')
    x += width + 16
stack = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x - 8} 52" role="img" aria-labelledby="title">
<title id="title">Vite 8, vanilla JavaScript, GSAP motion, Lenis scroll, and Three.js Sanku mascot</title>
{''.join(groups)}
</svg>'''
(DEST / 'stack.svg').write_text(stack)

nodes = [('Page shells', 'index.html / recap.html'), ('Application boot', 'src/main.js'),
         ('Shared modules', 'features / motion / brand'), ('Production build', 'dist / both pages')]
groups = []
for i, (title, detail) in enumerate(nodes):
    x = 28 + i * 294
    groups.append(f'''<g transform="translate({x} 44)">
<rect width="260" height="96" rx="6" fill="#F4E7C3" stroke="#1B4D32" stroke-opacity=".25"/>
<text x="20" y="36" font-family="Arial,sans-serif" font-size="19" fill="#1B4D32">{title}</text>
<text x="20" y="66" font-family="Arial,sans-serif" font-size="13" fill="#53634B">{detail}</text>
</g>''')
    if i < 3:
        groups.append(f'<path class="connector" d="M{x+268} 92h18m-5-5 5 5-5 5" fill="none" stroke="#236942" stroke-width="2"/>')
architecture = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 176" role="img" aria-labelledby="title desc">
<title id="title">Application architecture</title>
<desc id="desc">The two page shells boot main.js, which initializes shared feature, motion and brand modules. Vite outputs both pages into dist.</desc>
<style>.connector{{animation:pulse 4s ease-in-out infinite}}@keyframes pulse{{0%,100%{{opacity:.4}}50%{{opacity:1}}}}@media(prefers-reduced-motion:reduce){{.connector{{animation:none;opacity:1}}}}</style>
<rect width="1200" height="176" rx="8" fill="#F0EAD3"/>
{''.join(groups)}
</svg>'''
(DEST / 'architecture.svg').write_text(architecture)
print('Built README hero, stack and architecture SVGs.')
