# Cleans a partner logo supplied on a white background: unmixes the white
# (alpha from how far each pixel is from white, colour divided back out so
# the anti-aliased edges keep their true green), crops to the mark, then
# upscales 3x (Lanczos + light unsharp mask). Needs numpy + Pillow.
#   python scripts/build-partner-logo.py <source.png> public/partners/<name>.png
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dest = sys.argv[1], sys.argv[2]
rgb = np.asarray(Image.open(src).convert('RGB'), dtype=np.float32) / 255
# alpha = how much the pixel departs from white, per the most-departed channel
a = np.clip((1 - rgb.min(-1)) / .72, 0, 1)          # .72: the logo's lightest green reaches full opacity
a[a < .04] = 0                                        # kill JPEG noise in the white
col = np.where(a[..., None] > 0, 1 - (1 - rgb) / np.maximum(a[..., None], 1e-3), 0)
img = Image.fromarray((np.dstack([np.clip(col, 0, 1), a]) * 255).astype(np.uint8), 'RGBA')
img = img.crop(img.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
# upscale 4x, then re-cut the edges: the logo is flat shapes, so a soft
# threshold on the smooth alpha gives crisp, clean outlines without the
# source's JPEG blocks, and a blur on the colour removes block noise while
# keeping the logo's gentle dark-to-light green gradient
S = 4
up = img.resize((img.width * S, img.height * S), Image.LANCZOS)
al = np.asarray(up.getchannel('A').filter(ImageFilter.GaussianBlur(S * .9)), dtype=np.float32) / 255
t = np.clip((al - .38) / .24, 0, 1); al = t * t * (3 - 2 * t)        # smoothstep around 50%
solid = Image.fromarray((np.asarray(up.getchannel('A')) > 60).astype(np.uint8) * 255)
col = Image.composite(up.convert('RGB'), Image.new('RGB', up.size), solid)
# spread colour into the edge pixels so blurring doesn't pull in black
blur = col.filter(ImageFilter.GaussianBlur(S * 2.2))
w = np.asarray(solid.filter(ImageFilter.GaussianBlur(S * 2.2)), dtype=np.float32)[..., None] / 255
colour = np.asarray(blur, dtype=np.float32) / np.maximum(w, 1e-3)
rgb_up = Image.fromarray(np.clip(colour, 0, 255).astype(np.uint8))
rgb_up.putalpha(Image.fromarray((al * 255).astype(np.uint8)))
rgb_up.save(dest, optimize=True)
print(dest, rgb_up.size)
