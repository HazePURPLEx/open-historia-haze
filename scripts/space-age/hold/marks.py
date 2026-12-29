# Open Historia: makes the pictures that what the Hurn build is worked with. (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# All are grown here out of numbers, nothing is taken from anywhere, and the first two repeat without a seam. Read by src/Game/Space/walk/hold/marks.js.
#   python3 scripts/space-age/hold/marks.py
# relief.webp: cast iron as on their armour, strands that run together, part and close round knots. Red and green: which way it leans; blue: how high.
# cracks.webp: red: how near the next wide crack is (1 in it); green: the same for fine ones; blue: where slag lies thick.
import math
import os
import numpy as np
from PIL import Image

N = 1024
OUT = os.path.join(os.path.dirname(__file__), "../../../public/space-age/hold")
fx = np.fft.fftfreq(N)[:, None]; fy = np.fft.rfftfreq(N)[None, :]; F2 = fx * fx + fy * fy
rng = np.random.default_rng(20)


def blur(a, r):
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * F2), s=(N, N))


def even(a):
    lo, hi = np.percentile(a, [0.5, 99.5])
    return np.clip((a - lo) / (hi - lo), 0, 1)


def noise(r):
    return even(blur(rng.standard_normal((N, N)), r))


# The relief: a field that swirls round knots, and coarse grain drawn out along it for a long way, so that it becomes strands which run together and part again; each strand is rounded.
def flow(grain, bend, long, pace=1.0):
    vx = np.roll(bend, -2, 0) - np.roll(bend, 2, 0); vy = np.roll(bend, 2, 1) - np.roll(bend, -2, 1); l = np.sqrt(vx * vx + vy * vy) + 1e-9; vx = vx / l; vy = vy / l; Y, X = np.indices((N, N)).astype(float); total = grain.copy(); many = 1.0
    for way in (1, -1):
        x, y = X.copy(), Y.copy()
        for n in range(long):
            i, j = np.rint(y).astype(int) % N, np.rint(x).astype(int) % N; x += way * pace * vx[i, j]; y += way * pace * vy[i, j]; i, j = np.rint(y).astype(int) % N, np.rint(x).astype(int) % N; k = 0.5 + 0.5 * np.cos(np.pi * n / long); total += k * grain[i, j]; many += k
    return total / many


bend = noise(70) + 0.45 * noise(34); band = lambda r: even(blur(rng.standard_normal((N, N)), r) - blur(rng.standard_normal((N, N)), r) * 0.2)
strands = lambda r, long: (lambda q: np.clip(q / (np.std(q) * 2.2), -1, 1))((lambda q: blur(q, r * 0.35) - blur(q, r * 2.4))(flow(band(r), bend, long)))
big, small = strands(9, 150), strands(3.6, 90); high = even(np.sqrt(np.clip(big * 0.5 + 0.5, 0, 1)) + 0.30 * small * np.clip(big * 0.5 + 0.6, 0, 1)); high = blur(high, 1.3)
dx = (np.roll(high, -1, 1) - np.roll(high, 1, 1)); dy = (np.roll(high, -1, 0) - np.roll(high, 1, 0)); k = 13.0
l = np.sqrt((dx * k) ** 2 + (dy * k) ** 2 + 1); lean = np.stack([-dx * k / l, dy * k / l], -1) * 0.5 + 0.5


# The cracks: edges between cells whose borders are bent, wide in some places and shut in others, so that they branch and end.
def cells(many, bend, seed):
    r = np.random.default_rng(seed); g = (np.indices((many, many)).reshape(2, -1).T + r.uniform(0.05, 0.95, (many * many, 2))) / many
    y, x = np.meshgrid(np.arange(N) / N, np.arange(N) / N, indexing="ij"); x = x + bend * (noise(26) - 0.5) + bend * 0.4 * (noise(7) - 0.5); y = y + bend * (noise(26) - 0.5) + bend * 0.4 * (noise(7) - 0.5)
    one = np.full((N, N), 9.0); two = np.full((N, N), 9.0)
    for py, px in g:
        ex = np.abs(x - px); ex = np.minimum(ex % 1, 1 - ex % 1); ey = np.abs(y - py); ey = np.minimum(ey % 1, 1 - ey % 1); d = np.sqrt(ex * ex + ey * ey)
        two = np.where(d < one, one, np.minimum(two, d)); one = np.minimum(one, d)
    return (two - one) * many


w = cells(5, 0.10, 3); shut = noise(48); wide = np.clip(1 - w / (0.10 + 0.55 * np.clip(shut - 0.25, 0, 1)), 0, 1)
f = cells(17, 0.035, 4); shut = noise(40); fine = np.clip(1 - f / (0.06 + 0.6 * np.clip(shut - 0.35, 0, 1)), 0, 1)
save = lambda name, rows: Image.fromarray(np.uint8(np.clip(np.stack(rows, -1), 0, 1) * 255 + 0.5)).save(os.path.join(OUT, name), quality=88, method=6)
save("relief.webp", [lean[..., 0], lean[..., 1], high]); save("cracks.webp", [wide, fine, noise(20)])


# spray.webp: a spray of small pointed leaves on dark twigs, for the one old tree of the city (guests.mjs says where each hangs). See-through round the leaves.
def spray(size=512, more=4):
    big = size * more; from PIL import ImageDraw, ImageFilter
    dice = np.random.default_rng(77); picture = Image.new("RGBA", (big, big), (92, 14, 16, 0)); pen = ImageDraw.Draw(picture); mid = big / 2
    def leaf(x, y, way, long, tone):
        c, s = math.cos(way), math.sin(way); half = [(0, 0), (0.18, 0.16), (0.42, 0.24), (0.68, 0.15), (1, 0)]; line = [(t, w) for t, w in half] + [(t, -w) for t, w in half[-2:0:-1]]; bend = dice.uniform(-0.25, 0.25)
        put = [(x + long * (t * c - (w + bend * t * t) * s), y + long * (t * s + (w + bend * t * t) * c)) for t, w in line]; r = (int(118 * tone), int(17 * tone), int(18 * tone), 255); pen.polygon(put, fill=r)
        pen.line([put[0], (x + long * (0.9 * c - bend * 0.81 * s), y + long * (0.9 * s + bend * 0.81 * c))], fill=(int(150 * tone), int(44 * tone), int(34 * tone), 255), width=int(big * 0.0022))
    def twig(x, y, way, long, deep):
        step = long / 7
        for n in range(7):
            u, v = x + step * math.cos(way), y + step * math.sin(way); pen.line([(x, y), (u, v)], fill=(40, 24, 20, 255), width=max(2, int(big * 0.007 * (1 - n / 9) / (deep + 1)))); x, y = u, v; way += dice.uniform(-0.28, 0.28)
            for side in (-1, 1):
                if dice.random() < 0.88: leaf(x, y, way + side * dice.uniform(0.5, 1.15), big * dice.uniform(0.055, 0.095), dice.uniform(0.55, 1.25))
            if deep < 1 and dice.random() < 0.55: twig(x, y, way + dice.choice([-1, 1]) * dice.uniform(0.5, 0.9), long * 0.5, deep + 1)
        leaf(x, y, way, big * 0.085, 1.1)
    for n in range(9): twig(mid + dice.uniform(-0.06, 0.06) * big, mid + dice.uniform(-0.06, 0.06) * big, n / 9 * 2 * math.pi + dice.uniform(-0.2, 0.2), big * dice.uniform(0.30, 0.41), 0)
    picture = picture.resize((size, size), Image.LANCZOS); rgba = np.asarray(picture).copy(); flat = np.asarray(Image.fromarray(rgba[..., :3]).filter(ImageFilter.GaussianBlur(6))); rgba[..., :3] = np.where(rgba[..., 3:] > 8, rgba[..., :3], flat); return Image.fromarray(rgba)


spray().save(os.path.join(OUT, "spray.webp"), quality=88, exact=True)
