# Bakes the aged-paper texture into small seamless WebP tiles
# (public/patterns/paper-dusk.webp, paper-soft.webp): soft mottling, horizontal fibres and fine
# grain in warm brown with alpha, so it darkens whatever colour sits below it
# without blend modes or live SVG filters. Needs numpy + Pillow.
#   python scripts/build-paper.py
from pathlib import Path
import numpy as np
from PIL import Image

N = 512
rng = np.random.default_rng(7)

def wrap_blur(a, r):
    # gaussian blur in float via FFT: wraps around, so the tile stays seamless
    # (an 8-bit blur posterises heavily blurred noise into visible blocks)
    fy, fx = np.fft.fftfreq(a.shape[0])[:, None], np.fft.fftfreq(a.shape[1])[None, :]
    k = np.exp(-2 * (np.pi * r) ** 2 * (fx ** 2 + fy ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a) * k))

def norm(a):
    return (a - a.min()) / (a.max() - a.min())

mottle = norm(wrap_blur(rng.random((N, N)), 64) + .35 * wrap_blur(rng.random((N, N)), 22))
# fibres: noise stretched along x (each value repeated 16px), softened
fibre = norm(wrap_blur(np.repeat(rng.random((N, N // 16)), 16, axis=1), 1.4))
grain = rng.random((N, N))

alpha = .11 + .09 * (mottle - .5) * 2 + .06 * (fibre - .5) + .11 * (grain - .5)
alpha = np.clip(alpha, 0, .3)
# two strengths: the full aged paper (recap, volunteer, marquee) and a
# barely-there one for the main page
for name, k in (('paper-dusk', 1), ('paper-soft', .45)):
    rgba = np.zeros((N, N, 4), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 52, 30, 18
    rgba[..., 3] = (alpha * k * 255).astype(np.uint8)
    out = Path(__file__).resolve().parent.parent / f'public/patterns/{name}.webp'
    Image.fromarray(rgba, 'RGBA').save(out, quality=82, method=6)
    print(out, out.stat().st_size, 'bytes')
