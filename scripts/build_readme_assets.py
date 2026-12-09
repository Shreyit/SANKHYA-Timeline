"""Build self-contained, animated SVG artwork for the repository README.

Run: python3 scripts/build_readme_assets.py   (needs Pillow for the hero)
No external images, scripts or font requests; the hero logo is embedded.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / '.github/readme'
DEST.mkdir(parents=True, exist_ok=True)
# The hero uses the site's hero logo exactly as exported by
# brand-assets/hero-logo (wordmark + mehendi inlay + gold bali), cropped to
# its bounds and embedded as a WebP so the SVG stays self-contained.
import base64, io, math
from PIL import Image
logo = Image.open(ROOT / 'brand-assets/hero-logo/sankhya-hero-logo-2160.png').convert('RGBA')
logo = logo.crop(logo.getbbox())
k = min(820 / logo.width, 255 / logo.height)          # fit the band between the label and the rule
logo = logo.resize((round(logo.width * k), round(logo.height * k)), Image.LANCZOS)
buf = io.BytesIO(); logo.save(buf, 'WEBP', quality=86, method=6)
LOGO = base64.b64encode(buf.getvalue()).decode()
LW, LH = logo.size
LX, LY = (1200 - LW) / 2, 86 + (255 - LH) / 2

def star(cx, cy, r, cls, delay):
    """four-point sparkle; twinkles (scale + fade) and turns a little"""
    k = r * .22
    d = (f'M{cx:.1f} {cy - r:.1f} Q{cx + k:.1f} {cy - k:.1f} {cx + r:.1f} {cy:.1f} Q{cx + k:.1f} {cy + k:.1f} {cx:.1f} {cy + r:.1f} '
         f'Q{cx - k:.1f} {cy + k:.1f} {cx - r:.1f} {cy:.1f} Q{cx - k:.1f} {cy - k:.1f} {cx:.1f} {cy - r:.1f}Z')
    return f'<path class="{cls}" style="animation-delay:{delay}s" d="{d}" fill="#FFE27A"/>'

def petals(cx, cy, r, n=16):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        out.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r * .32:.1f}" ry="{r * .12:.1f}" transform="rotate({math.degrees(a):.1f} {x:.1f} {y:.1f})"/>')
    return ''.join(out)

stars = ''.join([
    star(LX + 40, LY + 18, 26, 'tw', 0), star(LX + LW - 30, LY + 30, 20, 'tw', 1.1),
    star(LX + LW * .52, LY - 6, 14, 'tw', 2.2), star(LX + LW * .9, LY + LH - 8, 16, 'tw', .6),
    star(140, 120, 9, 'tw sm', 1.7), star(1080, 330, 10, 'tw sm', .3), star(1110, 96, 7, 'tw sm', 2.6), star(96, 318, 8, 'tw sm', 1.4),
])

hero = f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 440" role="img" aria-labelledby="title desc">
<title id="title">Sankhya 2027 — Cultural diversity</title>
<desc id="desc">The Sankhya hero wordmark — marigold and blue graffiti letters with a gold bali through the S — on deep sindoor red, with twinkling stars and a slowly turning mandala. LMRF, TISS Mumbai.</desc>
<style>
  .orbit {{ transform-box:fill-box;transform-origin:center;animation:turn 60s linear infinite; }}
  .rule {{ stroke-dasharray:80 300;animation:travel 12s linear infinite; }}
  .tw {{ transform-box:fill-box;transform-origin:center;animation:twinkle 3.2s ease-in-out infinite;opacity:0; }}
  .tw.sm {{ animation-duration:2.6s; }}
  .logo {{ animation:float 6s ease-in-out infinite; }}
  @keyframes turn {{ to {{ transform:rotate(360deg); }} }}
  @keyframes travel {{ to {{ stroke-dashoffset:-380; }} }}
  @keyframes twinkle {{ 0%,100% {{ opacity:0;transform:scale(.2) rotate(0deg); }} 45% {{ opacity:1;transform:scale(1) rotate(45deg); }} 70% {{ opacity:.7;transform:scale(.8) rotate(60deg); }} }}
  @keyframes float {{ 50% {{ transform:translateY(-5px); }} }}
  @media(prefers-reduced-motion:reduce) {{ .orbit,.rule,.logo {{ animation:none; }} .tw {{ animation:none;opacity:.85; }} }}
</style>
<defs>
  <radialGradient id="glow" cx=".5" cy=".46" r=".6"><stop offset="0" stop-color="#B8322A"/><stop offset=".55" stop-color="#8A1116"/><stop offset="1" stop-color="#4E070B"/></radialGradient>
  <pattern id="band" width="24" height="14" patternUnits="userSpaceOnUse"><path d="M0 12 L6 3 L12 12 L18 3 L24 12" fill="none" stroke="#E9B95A" stroke-width="1.2" opacity=".55"/><circle cx="12" cy="4" r="1.2" fill="#E9B95A" opacity=".55"/></pattern>
</defs>
<rect width="1200" height="440" rx="8" fill="url(#glow)"/>
<g class="orbit" fill="none" stroke="#5C080C" stroke-width="2" opacity=".75">
  <circle cx="600" cy="208" r="200"/><circle cx="600" cy="208" r="186" stroke-dasharray="2 10"/>{petals(600, 208, 150)}<circle cx="600" cy="208" r="96"/>
</g>
<rect x="20" y="20" width="1160" height="400" rx="3" fill="none" stroke="#E9B95A" stroke-opacity=".4"/>
<rect x="28" y="28" width="1144" height="14" fill="url(#band)"/>
<text x="68" y="64" font-family="Arial,sans-serif" font-size="13" letter-spacing="2" fill="#F4E7C3">LMRF / TISS MUMBAI</text>
<image class="logo" x="{LX:.1f}" y="{LY:.1f}" width="{LW}" height="{LH}" href="data:image/webp;base64,{LOGO}" xlink:href="data:image/webp;base64,{LOGO}"/>
{stars}
<line x1="68" y1="361" x2="1132" y2="361" stroke="#F4E7C3" stroke-opacity=".3"/>
<line class="rule" x1="68" y1="361" x2="1132" y2="361" stroke="#E9B95A" stroke-width="2"/>
<text x="68" y="398" font-family="Arial,sans-serif" font-size="19" letter-spacing="3" fill="#F4E7C3">CULTURAL DIVERSITY</text>
<text x="1132" y="398" text-anchor="end" font-family="Georgia,serif" font-size="31" fill="#E9B95A">2027</text>
</svg>'''

(DEST / 'hero.svg').write_text(hero)

badges = [('Vite', '8', 160), ('JavaScript', 'Vanilla', 250), ('GSAP', 'Motion', 220),
          ('Lenis', 'Scroll', 210), ('Supabase', 'Backend', 250), ('Vercel', 'Hosting', 220)]
x, groups = 8, []
for label, value, width in badges:
    groups.append(f'''<g transform="translate({x} 6)">
<rect width="{width}" height="40" rx="5" fill="#1B4D32" stroke="#53634B"/>
<text x="16" y="26" font-family="Arial,sans-serif" font-size="15" fill="#F4E7C3">{label}</text>
<text x="{width - 16}" y="26" text-anchor="end" font-family="Arial,sans-serif" font-size="14" fill="#FFD129">{value}</text>
</g>''')
    x += width + 16
stack = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x - 8} 52" role="img" aria-labelledby="title">
<title id="title">Vite 8, vanilla JavaScript, GSAP motion, Lenis scroll, Supabase backend and Vercel hosting</title>
{''.join(groups)}
</svg>'''
(DEST / 'stack.svg').write_text(stack)

nodes = [('Page shells', 'index / recap / volunteer.html'), ('Application boot', 'src/main.js'),
         ('Shared modules', 'features / motion / brand'), ('Production build', 'dist / three pages')]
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
<desc id="desc">The two page shells boot main.js, which initializes shared feature, motion and brand modules. Vite outputs all three pages into dist.</desc>
<style>.connector{{animation:pulse 4s ease-in-out infinite}}@keyframes pulse{{0%,100%{{opacity:.4}}50%{{opacity:1}}}}@media(prefers-reduced-motion:reduce){{.connector{{animation:none;opacity:1}}}}</style>
<rect width="1200" height="176" rx="8" fill="#F0EAD3"/>
{''.join(groups)}
</svg>'''
(DEST / 'architecture.svg').write_text(architecture)

# ── Volunteer registration: how an application travels ────────────────
INK, PAPER, CREAM, RED, YEL, GRN, IND, MUTED = '#1E1412', '#FFF8E7', '#F4E7C3', '#E61E25', '#FFD129', '#236942', '#3B1CF4', '#685047'
LOOP = 9  # seconds for one full journey

def box(x, y, w, h, fill, kicker, title, lines, ink=INK):
    t = ''.join(f'<text x="{x+20}" y="{y+82+i*20}" font-family="Arial,sans-serif" font-size="14" fill="{ink}" opacity=".78">{l}</text>' for i, l in enumerate(lines))
    return f"""<g>
<rect x="{x+6}" y="{y+6}" width="{w}" height="{h}" rx="14" fill="{INK}"/>
<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{fill}" stroke="{INK}" stroke-width="2.5"/>
<text x="{x+20}" y="{y+30}" font-family="Arial,sans-serif" font-size="12" font-weight="700" letter-spacing="2" fill="{ink}" opacity=".7">{kicker}</text>
<text x="{x+20}" y="{y+58}" font-family="Georgia,serif" font-size="23" fill="{ink}">{title}</text>{t}
</g>"""

def wire(pid, d, label, lx, ly, start, end, colour=INK, dashed=False, anchor='middle'):
    """A connector plus a token that travels it between start and end (seconds into the loop)."""
    a, b = start / LOOP, end / LOOP
    dash = ' stroke-dasharray="7 7"' if dashed else ''
    return f"""<path id="{pid}" d="{d}" fill="none" stroke="{colour}" stroke-width="2.5"{dash} marker-end="url(#arrow)"/>
<text x="{lx}" y="{ly}" text-anchor="{anchor}" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="{colour}">{label}</text>
<g class="token"><circle r="9" fill="{YEL}" stroke="{INK}" stroke-width="2.5" opacity="0">
<animateMotion dur="{LOOP}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;{a:.3f};{b:.3f};1"><mpath href="#{pid}"/></animateMotion>
<animate attributeName="opacity" dur="{LOOP}s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;{max(a-.001,0):.3f};{a:.3f};{b:.3f};{min(b+.001,1):.3f};1"/>
</circle></g>"""

flow = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 640" role="img" aria-labelledby="ft fd">
<title id="ft">How a volunteer application travels</title>
<desc id="fd">The volunteer page loads from Vercel. The browser posts the application to a Supabase Edge Function, which checks it, saves it in Postgres, replies at once, then emails a confirmation through Gmail. A GitHub Action pings the function every three days so the free project never pauses. Convenors read the table in the Supabase dashboard.</desc>
<style>@media(prefers-reduced-motion:reduce){{.token{{display:none}}}}</style>
<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="{INK}"/></marker>
<pattern id="fdots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="{INK}" opacity=".08"/></pattern></defs>
<rect width="1200" height="640" rx="10" fill="{CREAM}"/><rect width="1200" height="640" rx="10" fill="url(#fdots)"/>
{box(40, 40, 290, 120, PAPER, 'HOSTING · VERCEL', 'Static website', ['index · recap · volunteer.html', 'rebuilt on every push to main'])}
{box(440, 40, 320, 120, PAPER, 'GITHUB ACTIONS', 'Keep-alive ping', ['every 3 days: GET ?ping=1', 'touches the table, saves nothing'])}
{box(40, 260, 290, 120, YEL, 'BROWSER · PHONE', 'Volunteer form', ['checks every field as you type', 'shows errors from the server'])}
{box(440, 260, 320, 120, RED, 'SUPABASE · EDGE FUNCTION', 'quick-function', ['validates · blocks duplicates', 'replies, then sends the email'], ink='#FFF3D5')}
{box(870, 260, 290, 120, PAPER, 'SUPABASE · POSTGRES', 'volunteers table', ['CHECK rules · row level security', 'view: volunteer_counts'])}
{box(440, 480, 320, 120, PAPER, 'GMAIL SMTP', 'Confirmation email', ['folk-art letter, both choices', 'status saved in email_sent'])}
{box(40, 480, 290, 120, PAPER, 'TISS INBOX', 'Applicant', ['@stud.tiss.ac.in / @stud.tiss.edu'])}
{box(870, 480, 290, 120, GRN, 'CONVENORS', 'Dashboard', ['Table Editor · Export CSV', 'status: selected / waitlisted'], ink='#FFF3D5')}
{wire('w1', 'M185 166 V252', '1 · loads the page', 196, 214, 0, 1, anchor='start')}
{wire('w2', 'M336 306 H432', '2 · POST', 384, 296, 1.2, 2.2)}
{wire('w3', 'M766 306 H862', '3 · insert', 814, 296, 2.4, 3.4)}
{wire('w4', 'M432 346 H340', '4 · 201 ✓', 386, 368, 3.6, 4.4, colour=GRN, dashed=True)}
{wire('w5', 'M600 386 V472', '5 · email (background)', 612, 434, 4.6, 5.6, anchor='start')}
{wire('w6', 'M432 540 H340', '6 · arrives', 386, 530, 5.8, 6.6)}
{wire('w7', 'M1015 474 V388', 'reads · exports', 1027, 434, 6.8, 7.6, colour=GRN, anchor='start')}
{wire('w8', 'M600 166 V252', 'every 3 days', 612, 214, 7.8, 8.8, colour=MUTED, dashed=True, anchor='start')}
</svg>"""
(DEST / 'registration-flow.svg').write_text(flow)

# ── Three locks: the same rules in three places ───────────────────────
gates = [(70, 'LOCK 1 · BROWSER', 'The form', 'instant hints while typing', YEL, INK),
         (450, 'LOCK 2 · EDGE FUNCTION', 'The server', 'same rules again · 422 reply', RED, '#FFF3D5'),
         (830, 'LOCK 3 · POSTGRES', 'The table', 'CHECK + UNIQUE constraints', GRN, '#FFF3D5')]
g = ''.join(box(x, 60, 300, 120, fill, k, t, [l], ink=ink) for x, k, t, l, fill, ink in gates)
rules = ['TISS email only', 'course ↔ batch match', 'Finance: BSASS 2024-28', '2nd committee: BSASS 2024-28', 'no duplicate email / WhatsApp']
chips, cx = '', 70
for r in rules:
    w = 14 + len(r) * 7.6
    chips += f'<g><rect x="{cx}" y="236" width="{w:.0f}" height="34" rx="17" fill="{PAPER}" stroke="{INK}" stroke-width="2"/><text x="{cx + w/2:.0f}" y="258" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="{INK}">{r}</text></g>'
    cx += w + 12
locks = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" role="img" aria-labelledby="lt ld">
<title id="lt">Three locks</title>
<desc id="ld">Every rule is enforced three times: in the browser form, in the Edge Function, and by Postgres constraints, so a bad application can never be stored even if someone skips the website.</desc>
<style>@media(prefers-reduced-motion:reduce){{.token{{display:none}}}}</style>
<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="{INK}"/></marker></defs>
<rect width="1200" height="300" rx="10" fill="{CREAM}"/>
<text x="70" y="40" font-family="Arial,sans-serif" font-size="13" font-weight="700" letter-spacing="2" fill="{MUTED}">EVERY APPLICATION PASSES THE SAME RULES THREE TIMES</text>
{g}
{wire('l1', 'M376 120 H442', '', 0, 0, 0.3, 1.3)}
{wire('l2', 'M756 120 H822', '', 0, 0, 1.5, 2.5)}
<g class="token"><circle cx="1110" cy="120" r="0" fill="{YEL}" stroke="{INK}" stroke-width="2.5">
<animate attributeName="r" dur="{LOOP}s" repeatCount="indefinite" values="0;0;12;12;0" keyTimes="0;.3;.33;.6;.62"/></circle></g>
{chips}
</svg>"""
(DEST / 'three-locks.svg').write_text(locks)

# "Students of Analytics": gold lettering on sindoor red. A soft halo breathes behind it and a
# highlight sweeps across the letters; reduced motion leaves a steady glow.
WORDS = 'Students of Analytics'
gem = lambda x, d: f'<path class="tw" style="animation-delay:{d}s;transform-origin:{x}px 54px" d="M{x} 44 {x+6} 54 {x} 64 {x-6} 54z" fill="#FFD129"/>'
tagline = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 108" role="img" aria-labelledby="tt">
<title id="tt">Students of Analytics</title>
<style>
  .halo {{ animation:breathe 3.6s ease-in-out infinite; }}
  .tw {{ animation:twinkle 3.6s ease-in-out infinite; }}
  @keyframes breathe {{ 0%,100% {{ opacity:.45; }} 50% {{ opacity:1; }} }}
  @keyframes twinkle {{ 0%,100% {{ opacity:.35;transform:scale(.6); }} 50% {{ opacity:1;transform:scale(1); }} }}
  @media(prefers-reduced-motion:reduce) {{ .halo,.tw {{ animation:none;opacity:.8; }} .sweep {{ display:none; }} }}
</style>
<defs>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1C2"/><stop offset=".55" stop-color="#FFD129"/><stop offset="1" stop-color="#C9922F"/></linearGradient>
  <linearGradient id="shine" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <filter id="glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
  <clipPath id="letters"><text x="380" y="70" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="46" letter-spacing="1">{WORDS}</text></clipPath>
</defs>
<rect x="2" y="2" width="756" height="104" rx="52" fill="#8A1116" stroke="#E9B95A" stroke-width="2"/>
<rect x="10" y="10" width="740" height="88" rx="44" fill="none" stroke="#E9B95A" stroke-opacity=".35" stroke-dasharray="2 6"/>
{gem(52, 0)}{gem(708, 1.8)}
<text class="halo" x="380" y="70" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="46" letter-spacing="1" fill="#FFD129" filter="url(#glow)">{WORDS}</text>
<text x="380" y="70" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="46" letter-spacing="1" fill="url(#gold)">{WORDS}</text>
<g clip-path="url(#letters)"><rect class="sweep" x="-160" y="0" width="140" height="108" fill="url(#shine)" transform="skewX(-20)">
  <animate attributeName="x" values="-160;900;900" keyTimes="0;.55;1" dur="4.5s" repeatCount="indefinite"/></rect></g>
</svg>'''
(DEST / 'tagline.svg').write_text(tagline)
print('Built README hero, stack, architecture, registration-flow, three-locks and tagline SVGs.')
