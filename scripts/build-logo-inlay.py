# Bakes the mehendi inlay for the hero wordmark into an overlay the same size
# as the logo (public/logo/sankhya-inlay.webp). Instead of tinting the motif one
# flat colour, every motif pixel is re-coloured from the logo pixel under it,
# in OKLab (a perceptual colour space), so the pattern reads as a tone of the
# letter it sits on:
#   gold / lemon  → a deeper, warmer gold (darker, hue pulled toward saffron)
#   red halftone  → a slightly deeper red
#   blue shadow   → a lighter periwinkle line (blue is dark, so it lifts)
#   black outline → untouched (the motif fades out on dark pixels)
# The motif also fades out near the letters' edges, so it never crowds the
# outline. Needs numpy + Pillow.
#   python scripts/build-logo-inlay.py
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
logo = Image.open(ROOT / 'public/logo/SANKHYA Graffiti Comic Logo.png').convert('RGBA')
W, H = logo.size

# ── 1. draw the motif (white on black) at 4× and downsample for clean edges ──
SS, T = 4, 78                       # supersampling, tile size in logo px
cw, ch = W * SS, H * SS
motif = Image.new('L', (cw, ch), 0)
d = ImageDraw.Draw(motif)
lw = lambda px: max(1, round(px * SS))

def petal(cx, cy, r0, r1, ang, half):
    """teardrop from radius r0 to r1 along `ang`, `half` = half-width angle"""
    # out along one side, back along the other
    side = lambda s: [((cx + (r0 + (r1 - r0) * t) * math.cos(ang + s * half * math.sin(math.pi * t) ** .8)),
                       (cy + (r0 + (r1 - r0) * t) * math.sin(ang + s * half * math.sin(math.pi * t) ** .8))) for t in np.linspace(0, 1, 18)]
    return side(1) + side(-1)[::-1]

def rosette(cx, cy, r):
    for k in range(8):
        a = -math.pi / 2 + k * math.pi / 4
        d.line(petal(cx, cy, r * .38, r, a, .34) + [petal(cx, cy, r * .38, r, a, .34)[0]], fill=255, width=lw(1.5), joint='curve')
    d.ellipse([cx - r * .3, cy - r * .3, cx + r * .3, cy + r * .3], outline=255, width=lw(1.4))
    d.ellipse([cx - r * .1, cy - r * .1, cx + r * .1, cy + r * .1], fill=255)

def sprig(cx, cy, r, ang):
    for s in (-1, 1):
        a = ang + s * .55
        pts = petal(cx, cy, 0, r, a, .45)
        d.polygon(pts, outline=255, width=lw(1.2))
    d.line([(cx, cy), (cx + r * 1.1 * math.cos(ang), cy + r * 1.1 * math.sin(ang))], fill=255, width=lw(1.1))

def dot(cx, cy, r):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)

t = T * SS
for j in range(-1, ch // t + 2):
    off = (t / 2) * (j % 2)                      # half-drop repeat, like block-printed cloth
    for i in range(-1, cw // t + 2):
        x, y = i * t + off, j * t
        rosette(x, y, t * .2)
        sprig(x + t / 2, y, t * .1, -math.pi / 2)  # between rosettes on the row
        dot(x + t / 2, y + t * .16, 1.4 * SS)
        for k in range(6):                          # a ring of tiny dots round each rosette
            a = k * math.pi / 3 + math.pi / 6
            dot(x + t * .29 * math.cos(a), y + t * .29 * math.sin(a), .9 * SS)
motif = np.asarray(motif.resize((W, H), Image.LANCZOS), dtype=np.float32) / 255

# ── 2. where the motif may show: inside the letters, away from the outline ──
alpha = Image.fromarray((np.asarray(logo)[..., 3] > 200).astype(np.uint8) * 255)
inner = alpha.filter(ImageFilter.MinFilter(13)).filter(ImageFilter.GaussianBlur(5))
inner = np.asarray(inner, dtype=np.float32) / 255

# ── 3. colour maths in OKLab ───────────────────────────────────────────────
rgb = np.asarray(logo, dtype=np.float32)[..., :3] / 255
def to_lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def to_srgb(c): return np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
def oklab(c):
    return np.cbrt(to_lin(c) @ M1.T) @ M2.T
def from_oklab(lab):
    lms = (lab @ np.linalg.inv(M2).T) ** 3
    return np.clip(to_srgb(lms @ np.linalg.inv(M1).T), 0, 1)

lab = oklab(rgb)
L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
C, h = np.hypot(A, B), np.arctan2(B, A)
ss = lambda e0, e1, x: np.clip((x - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((x - e0) / (e1 - e0), 0, 1))

bright = ss(.55, .78, L)                          # gold, lemon, highlights
yellow = bright * ss(.06, .12, C) * ss(math.radians(70), math.radians(95), h)  # warm yellows only
bluish = ss(math.radians(-110), math.radians(-90), h) * (1 - ss(math.radians(-40), math.radians(-20), h))
dark_fade = ss(.2, .36, L)                        # leave the black outline alone

dL = -.13 * bright + .12 * (1 - bright) * (bluish * .9 + .1)
L2 = L + dL
h2 = h - math.radians(14) * yellow                 # yellow → toward saffron
C2 = C * (1 + .12 * yellow - .25 * bluish * (1 - bright))
out = from_oklab(np.stack([L2, C2 * np.cos(h2), C2 * np.sin(h2)], -1))

strength = .7
a = np.clip(motif * inner * dark_fade * strength, 0, 1)
rgba = np.dstack([out * 255, a * 255]).astype(np.uint8)
dest = ROOT / 'public/logo/sankhya-inlay.webp'
Image.fromarray(rgba, 'RGBA').save(dest, quality=88, method=6)
print(dest, dest.stat().st_size, 'bytes')
