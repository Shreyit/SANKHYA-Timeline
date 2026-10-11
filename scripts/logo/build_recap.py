"""Build a smooth SVG from the owner's exact recap reference.

Run: python3 scripts/logo/build_recap.py (requires Pillow).
The source image is read only; the website serves vector paths, not a font.
"""
from collections import Counter, defaultdict
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'scripts/logo/references/recap-wordmark-reference.png'
image = Image.open(SOURCE).convert('RGB')
width, height = image.size
pixels = list(image.get_flattened_data())
paper = image.getpixel((0, 0))
ink = next(color for color, count in Counter(pixels).most_common(2) if color != paper)
direction = [a - b for a, b in zip(paper, ink)]
length_squared = sum(value * value for value in direction)
coverage = [
    [sum((a - b) * d for a, b, d in zip(paper, pixels[y * width + x], direction))
     / length_squared for x in range(width)]
    for y in range(height)
]

# Follow the antialiased half-ink contour at subpixel positions. Marching
# squares avoids tracing pixel staircases into the site's enlarged wordmark.
nodes, edges = {}, defaultdict(list)
for y in range(height - 1):
    for x in range(width - 1):
        values = [coverage[y][x], coverage[y][x + 1],
                  coverage[y + 1][x + 1], coverage[y + 1][x]]
        crossings = []
        ids = [(x, y, 0), (x + 1, y, 1), (x, y + 1, 0), (x, y, 1)]
        corners = [(x + .5, y + .5), (x + 1.5, y + .5),
                   (x + 1.5, y + 1.5), (x + .5, y + 1.5)]
        for i in range(4):
            j = (i + 1) % 4
            if (values[i] >= .5) == (values[j] >= .5):
                continue
            fraction = (.5 - values[i]) / (values[j] - values[i])
            a, b = corners[i], corners[j]
            node = ids[i]
            nodes[node] = (a[0] + fraction * (b[0] - a[0]),
                           a[1] + fraction * (b[1] - a[1]))
            crossings.append(i)
        if len(crossings) == 2:
            pairs = [crossings]
        elif len(crossings) == 4:
            center_inside = sum(values) / 4 >= .5
            top_left_inside = values[0] >= .5
            pairs = [(0, 1), (2, 3)] if center_inside == top_left_inside else [(0, 3), (1, 2)]
        else:
            continue
        for a, b in pairs:
            edges[ids[a]].append(ids[b])
            edges[ids[b]].append(ids[a])


def simplify(points, tolerance=.6):
    if len(points) < 3:
        return points
    a, b = points[0], points[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    length = (dx * dx + dy * dy) ** .5
    distances = [
        abs(dy * (p[0] - a[0]) - dx * (p[1] - a[1])) / length
        if length else ((p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2) ** .5
        for p in points
    ]
    index = max(range(len(points)), key=lambda i: distances[i])
    if distances[index] <= tolerance:
        return [a, b]
    return simplify(points[:index + 1], tolerance)[:-1] + simplify(points[index:], tolerance)


loops = []
while edges:
    start = min(edges)
    point, loop = start, [nodes[start]]
    while True:
        next_point = edges[point].pop()
        if not edges[point]:
            del edges[point]
        edges[next_point].remove(point)
        if not edges[next_point]:
            del edges[next_point]
        loop.append(nodes[next_point])
        point = next_point
        if point == start:
            break
    loops.append(simplify(loop))

path = ''.join(
    'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in loop[:-1]) + 'Z'
    for loop in loops
)
colour = '#' + ''.join(f'{value:02X}' for value in ink)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img" aria-label="Sankhya">
<!-- Owner-supplied reference: larger S, outlined angular ANKHYA.
     Subpixel vector contours; source screenshot remains unchanged. -->
<path fill="{colour}" fill-rule="evenodd" d="{path}"/>
</svg>
'''
(ROOT / 'public/logo/sankhya-recap.svg').write_text(svg)
print(f'Built {width} × {height} reference wordmark: {len(loops)} contours, {len(svg):,} bytes.')
