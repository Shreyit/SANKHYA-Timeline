# Cuts just the "S" (with its own black outline and the mehendi inlay) out of
# the graffiti wordmark → s-mark.png. The S's coloured body is flood-filled
# from a seed inside it (black outlines separate it from the A behind), then
# grown by the outline's thickness so the S keeps its own black edge.
#   python brand-assets/profile-pic/extract-s.py   (numpy + Pillow)
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
logo = Image.open(ROOT / 'public/logo/SANKHYA Graffiti Comic Logo.png').convert('RGBA')
logo.alpha_composite(Image.open(ROOT / 'public/logo/sankhya-inlay.webp').convert('RGBA'))
px = np.asarray(logo)
lum = px[..., :3].astype(int).max(-1)
body = ((px[..., 3] > 128) & (lum > 70)).astype(np.uint8) * 255   # coloured, not outline

# the S's blue extrusion runs straight into the A behind it with no black
# between, so the fill is fenced in by a hand-traced line along the S's
# right edge (logo px)
FENCE = [(0, 0), (575, 0), (575, 80), (572, 300), (505, 330), (500, 620), (475, 660), (470, 700), (500, 800), (500, 887), (0, 887)]
side = Image.new('L', logo.size, 0)
ImageDraw.Draw(side).polygon(FENCE, fill=255)
side = np.asarray(side) > 0
m = Image.fromarray(np.where(side, body, 0).astype(np.uint8)).copy()   # own buffer, so floodfill writes stick
ImageDraw.floodfill(m, (300, 390), 128)        # yellow of the S's spine
s = np.asarray(m) == 128
grown = Image.fromarray(s.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(37))   # ~18px of outline
cut = (np.asarray(grown) > 0) & (px[..., 3] > 0) & side
keep = np.asarray(Image.fromarray(cut.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(.8)))
out = px.copy()
out[..., 3] = np.minimum(px[..., 3], keep)
# where the A used to sit, the S has no outline of its own (its blue runs
# straight into the A) — so ring the whole cut-out in the logo's ink
PAD = 8
big = np.zeros((out.shape[0] + 2 * PAD, out.shape[1] + 2 * PAD, 4), np.uint8)
big[PAD:-PAD, PAD:-PAD] = out
sil = Image.fromarray(big[..., 3]).point(lambda v: 255 if v > 90 else 0)
ring = np.asarray(sil.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1)))
ink = np.zeros_like(big); ink[..., :3] = (16, 16, 16); ink[..., 3] = ring
merged = Image.fromarray(ink); merged.alpha_composite(Image.fromarray(big))
out = np.asarray(merged)
ys, xs = np.where(out[..., 3] > 8)
box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
Image.fromarray(out).crop(box).save(Path(__file__).with_name('s-mark.png'), optimize=True)
print('S box in logo px:', box)
