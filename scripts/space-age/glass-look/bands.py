# The bands of the glass world, in one line: taken across the stripes of the owner's orb, laid flat (docs/integration/space-age/next/glass-orb-flat.webp).
# python3 bands.py <orb.webp> <bands.png>      2048 x 1, and it meets itself at its ends.
import sys
import numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)
A, B = (80, 60), (560, 230)  # (where the two parts I looked at begin, four times as large)
at = lambda o, x, y: (o[0] + x / 4, o[1] + y / 4)
LINES = [(at(B, 140, 400), at(B, 700, 640)), (at(B, 1075, 20), at(B, 985, 700)), (at(A, 235, 200), at(A, 165, 700)), (at(A, 150, 800), at(A, 130, 960)), (at(B, 60, 420), at(B, 20, 760)), (at(B, 560, 170), at(B, 700, 520)), (at(A, 830, 170), at(A, 780, 470)), (at(A, 440, 130), at(A, 690, 260)), (at(B, 10, 480), at(B, 260, 480))]
def told(p, q, n):
    p, q = np.array(p), np.array(q); way = (q - p) / np.hypot(*(q - p)); side = np.array([-way[1], way[0]]); rows = []
    for off in np.linspace(-2.2, 2.2, 7):
        t = np.linspace(0, 1, n)[:, None]; s = p + (q - p) * t + side * off; x, y = np.clip(s[:, 0], 0, 898.9), np.clip(s[:, 1], 0, 448.9); i, j = x.astype(int), y.astype(int); f, g = (x - i)[:, None], (y - j)[:, None]
        rows.append((im[j, i] * (1 - f) + im[j, i + 1] * f) * (1 - g) + (im[j + 1, i] * (1 - f) + im[j + 1, i + 1] * f) * g)
    return np.median(rows, axis=0)
long = [np.hypot(q[0] - p[0], q[1] - p[1]) for p, q in LINES]; all_ = np.concatenate([told(p, q, int(6 * w)) for (p, q), w in zip(LINES, long)])
# (Blue, dark blue and violet, and nothing else: whatever is green or brown is turned to the blue beside it.)
r, g, b = all_.T; most = np.maximum(g, r); b = np.maximum(b, most * 1.18); g = np.minimum(g, b * .78); r = np.minimum(r, b * .92); all_ = np.stack([r, g, b], 1)
out = np.asarray(Image.fromarray(np.clip(all_, 0, 255).astype(np.uint8)[None]).resize((2048, 1), Image.LANCZOS)); Image.fromarray(out).save(sys.argv[2]); Image.fromarray(np.repeat(out, 120, 0)).save("/tmp/gw/bands-look.png")
