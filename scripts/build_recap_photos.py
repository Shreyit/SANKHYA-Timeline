#!/usr/bin/env python3
"""Build the recap filmstrip photographs.

The camera originals (6000 px JPGs and iPhone HEICs, ~10 MB each) stay local
and git-ignored; this script writes the 16:9 WebP frames the site serves:

    public/img/recap/events/<event>/<event>-NN-960.webp
    public/img/recap/events/<event>/<event>-NN-1600.webp

A frame is one landscape photo, or 2–3 portrait photos set side by side
(a diptych / triptych) so vertical shots are not cropped to a sliver.
Each cell is (file, gravity); gravity is an ImageMagick gravity name.

Needs ImageMagick 7 (`magick`) with HEIC support. Run from the repo root:

    python3 scripts/build_recap_photos.py
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EVENTS = ROOT / "public/img/recap/events"
W, H, GAP = 1600, 900, 12
GAP_COLOUR = "#0B0B0B"  # film black, same as the strip
SIZES = (960, 1600)

# event folder -> frames, in filmstrip order
FRAMES = {
    "conference": [
        [("DSC01862.JPG", "center"), ("IMG_6416.HEIC", "center"), ("IMG_6722.HEIC", "center")],
        [("DSC01878.JPG", "center"), ("IMG_6369.HEIC", "center"), ("IMG_6374.HEIC", "center")],
        [("IMG_6387.HEIC", "center")],
    ],
    "surreal": [
        [("DSC01974.JPG", "center")],
        [("DSC01999.JPG", "center"), ("DSC02005.JPG", "center"), ("IMG_6810.HEIC", "center")],
    ],
    "stalls": [
        [("DSC01884.JPG", "center")],
        [("DSC01893.JPG", "center")],
        [("DSC01950.JPG", "center")],
        [("DSC02045.JPG", "center"), ("DSC02053.JPG", "center"), ("DSC02054.JPG", "center")],
        [("DSC02048.JPG", "center")],
        [("DSC02055.JPG", "center")],
        [("DSC02051.JPG", "south"), ("DSC02052.JPG", "south"), ("DSC01371.JPG", "center")],
        [("DSC02062.JPG", "center")],
    ],
    "waste-renaissance": [
        [("DSC02069.JPG", "center")],
        [("DSC02067.JPG", "center"), ("DSC05103.JPG", "center")],
    ],
    "pulse": [
        [("DSC09059.JPG", "center")],
        [("DSC09170.JPG", "center")],
    ],
    "crew-sync": [
        [("DSC09484.JPG", "center"), ("DSC09490.JPG", "center")],
    ],
    "the-carbon-inheritance": [
        [("DSC09637.JPG", "center")],
        [("DSC09772.JPG", "center")],
    ],
    # re-vogue-01 is the hand-made fashion-01 frame, so these start at 02
    "re-vogue": [None] + [[(f, "center")] for f in (
        "DSC00277.JPG", "DSC00318.JPG", "DSC00521.JPG", "DSC00523.JPG", "DSC00562.JPG",
        "DSC00704.JPG", "DSC00880.JPG", "DSC00895.JPG")] + [
        [("DSC00249.JPG", "center"), ("DSC00908.JPG", "center")],
        [("DSC02325.JPG", "center")],
        [("DSC02358.JPG", "center")],
        [("DSC02373.JPG", "center")],
    ],
}


def magick(*args):
    subprocess.run(["magick", *map(str, args)], check=True)


def build(event, n, cells, tmp):
    k = len(cells)
    cw = (W - GAP * (k - 1)) // k
    parts = []
    for i, (name, gravity) in enumerate(cells):
        src = EVENTS / event / name
        if not src.exists():
            sys.exit(f"missing {src}")
        part = tmp / f"{event}-{n}-{i}.png"
        w = W - (cw + GAP) * (k - 1) if i == k - 1 else cw  # last cell takes the rounding
        magick(src, "-auto-orient", "-resize", f"{w}x{H}^", "-gravity", gravity, "-extent", f"{w}x{H}", part)
        parts.append(part)
    full = tmp / f"{event}-{n}.png"
    if k == 1:
        parts[0].replace(full)
    else:
        args = [parts[0]]
        for p in parts[1:]:
            args += ["(", "-size", f"{GAP}x{H}", f"xc:{GAP_COLOUR}", ")", p]
        magick(*args, "+append", full)
    for size in SIZES:
        out = EVENTS / event / f"{event}-{n:02d}-{size}.webp"
        magick(full, "-resize", f"{size}x", "-strip", "-quality", "80", out)
        print(out.relative_to(ROOT))


def main():
    tmp = ROOT / ".dist-orphans" / "recap-build"
    tmp.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[1:])
    for event, frames in FRAMES.items():
        if only and event not in only:
            continue
        for n, cells in enumerate(frames, 1):
            if cells:
                build(event, n, cells, tmp)


if __name__ == "__main__":
    main()
