#!/usr/bin/env python3
# Open Historia: bakes what the finds of an empty planet are made of (src/Game/Space/made/finds/matter.js) into two pictures a planet.
# python3 matter.py <folder with the photographs> <public/space-age/finds> [name of a planet's ground]
# Photographs, all CC0: dark_rock_02, tiger_rock, marble_cliff_04 (polyhaven.com); PaintedMetal004, Metal021, Metal038, Ice003, Ice004 (ambientcg.com). What is hewn, riveted or etched is drawn here.
import math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3] if len(sys.argv) > 3 else None
S = 1024


def load(name, mode="RGB"):
    return np.asarray(Image.open(os.path.join(SRC, name)).convert(mode).resize((S, S), Image.LANCZOS)).astype(np.float32) / 255


def blur(a, r):
    # (Round the edges, as the pictures repeat.)
    b = np.pad(a, int(r * 3) + 1, mode="wrap")
    c = np.asarray(Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    k = int(r * 3) + 1
    return c[k:-k, k:-k]


def poly(name):
    return load(f"{name}_Diffuse.jpg"), load(f"{name}_nor_gl.jpg")[..., :2], load(f"{name}_Rough.jpg", "L"), load(f"{name}_AO.jpg", "L")


def acg(name):
    d, high = f"{name}/{name}_1K-JPG_", None
    high = load(d + "Displacement.jpg", "L")
    return load(d + "Color.jpg"), load(d + "NormalGL.jpg")[..., :2], load(d + "Roughness.jpg", "L"), np.clip(1 + (high - blur(high, 9)) * 3, 0.35, 1)


def even(c, to, keep=0.55):
    # Its middle brought to a brightness, and broad light and dark taken out, so that it doesn't show where it repeats.
    l = c.mean(-1)
    broad = blur(np.clip(l, 0, 1), 90)
    return np.clip(c * ((l.mean() / np.maximum(broad, 0.02)) ** (1 - keep * 0.5))[..., None] * (to / l.mean()), 0, 1)


def grey(c, k):
    return c.mean(-1, keepdims=True) * k + c * (1 - k)


def put(rows, path, quality):
    w = max(len(r) for r in rows)
    sheet = Image.new("RGB", (S * w, S * len(rows)))
    for j, row in enumerate(rows):
        for i, one in enumerate(row):
            sheet.paste(Image.fromarray((np.clip(one, 0, 1) * 255 + 0.5).astype(np.uint8)), (i * S, j * S))
    sheet.save(path, quality=quality, method=6)
    print(path, sheet.size, os.path.getsize(path) // 1024, "KB")


def row(c, n, rough, ao, painted, metal):
    full = lambda v: np.full((S, S), v, np.float32) if np.isscalar(v) else v
    return [c, np.dstack([n, full(rough)]), np.dstack([full(painted), full(ao), full(metal)])]


def stone():
    c, n, r, ao = poly("dark_rock_02")
    return row(even(grey(c, 0.35), 0.5), n, r, ao, 1.0, 0.0)


def paint():
    c, n, r, ao = acg("PaintedMetal004")
    metal = load("PaintedMetal004/PaintedMetal004_1K-JPG_Metalness.jpg", "L")
    on = 1 - metal
    l = c.max(-1)
    dirt = load("Metal021/Metal021_1K-JPG_Displacement.jpg", "L")
    dirt = np.clip(0.5 + (dirt - blur(dirt, 30)) * 1.6, 0, 1)
    look = on[..., None] * np.clip(l * 0.72 * (0.80 + 0.4 * dirt), 0, 1)[..., None] + metal[..., None] * c * 0.62
    return row(look, n, np.clip(r + 0.12 + 0.15 * (1 - dirt), 0, 1), ao, on, metal * 0.8)


def steel():
    c, n, r, ao = acg("Metal021")
    return row(even(grey(c, 0.45), 0.44), n, r, ao, 0.6, load("Metal021/Metal021_1K-JPG_Metalness.jpg", "L") * 0.75)


def iron():
    c, n, r, ao = poly("tiger_rock")
    return row(even(grey(c, 0.45), 0.36), n, np.clip(0.30 + r * 0.45, 0, 1), ao, 0.6, 0.55)


def bone():
    c, n, r, ao = poly("marble_cliff_04")
    c = even(grey(c, 0.45), 0.66, 0.3)
    return row(np.clip(0.66 + (c - 0.66) * 0.75, 0, 1), n * 0.7 + 0.15, np.clip(r + 0.05, 0, 1), np.clip(ao + 0.05, 0, 1), 1.0, 0.0)


def brass():
    c, n, r, ao = acg("Metal038")
    l = c.mean(-1)
    spots = np.clip(0.5 + (l - blur(l, 20)) * 5, 0, 1)
    return row(np.repeat(np.clip(0.62 + 0.45 * (spots - 0.5), 0, 1)[..., None], 3, -1), n, np.clip(r * 0.55 + 0.18 * (1 - spots), 0, 1), ao, 1.0, 0.85)


def ice(name, to, blue):
    c, n, r, ao = acg(name)
    c = even(c, to, 0.8)
    return row(np.clip(c * np.array(blue), 0, 1), n, np.clip(0.10 + 0.5 * r, 0, 1), ao, 1.0, 0.0)


# --- What is cut into them: a height in metres over so many metres of wall.
class Cut:
    def __init__(self, wide, tall, ss=2):
        self.w, self.t, self.n = wide, tall, S * ss
        self.deep = Image.new("L", (self.n, self.n), 0)
        self.glow = Image.new("L", (self.n, self.n), 0)
        self.d, self.g = ImageDraw.Draw(self.deep), ImageDraw.Draw(self.glow)

    def px(self, p):
        return (p[0] / self.w * self.n, (1 - p[1] / self.t) * self.n)

    def quads(self, pts, r):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            l = math.hypot(x1 - x0, y1 - y0) or 1
            ex, ey = (x1 - x0) / l * r, (y1 - y0) / l * r
            yield [self.px(p) for p in ((x0 - ex - ey, y0 - ey + ex), (x1 + ex - ey, y1 + ey + ex), (x1 + ex + ey, y1 + ey - ex), (x0 - ex + ey, y0 - ey - ex))]

    def line(self, pts, r, deep=1.0, glow=0.0, core=0.45):
        for q in self.quads(pts, r):
            self.d.polygon(q, fill=int(deep * 255))
        if glow:
            for q in self.quads(pts, r * core):
                self.g.polygon(q, fill=int(glow * 255))

    def ring(self, c, r, thick, deep=1.0, glow=0.0, a0=0, a1=360):
        pts = [(c[0] + math.cos(math.radians(a)) * r, c[1] + math.sin(math.radians(a)) * r) for a in np.linspace(a0, a1, max(8, int(abs(a1 - a0) / 5)))]
        self.line(pts, thick, deep, glow)

    def dot(self, c, r, deep=1.0, glow=0.0):
        box = [*self.px((c[0] - r, c[1] + r)), *self.px((c[0] + r, c[1] - r))]
        self.d.ellipse(box, fill=int(deep * 255))
        if glow:
            k = 0.55
            self.g.ellipse([*self.px((c[0] - r * k, c[1] + r * k)), *self.px((c[0] + r * k, c[1] - r * k))], fill=int(glow * 255))

    def done(self, depth, soft=1.2, up=False, over=None):
        a = np.asarray(self.deep.resize((S, S), Image.LANCZOS)).astype(np.float32) / 255
        a = blur(a, soft)
        if over is not None:
            a = np.clip(a + over, 0, 1)
        h = a * depth * (1 if up else -1)
        gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * self.w / S)
        gy = -(np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * self.t / S)
        ao = np.clip(1 - 0.75 * np.clip(blur(a, 2) * 0.6 + (a if not up else 0) * 0.4, 0, 1), 0, 1) if not up else np.clip(1 - 0.8 * np.clip(blur(a, 5) - a, 0, 1), 0, 1)
        g = np.asarray(self.glow.resize((S, S), Image.LANCZOS)).astype(np.float32) / 255
        return [np.dstack([0.5 + gx / 4, 0.5 + gy / 4, ao]), np.dstack([g, g, g])]


def glyph(c, x, y, w, h, rnd, glow):
    grid = [(x + w * i / 2, y + h * j / 3) for j in range(4) for i in range(3)]
    at = rnd.randrange(12)
    pts = [grid[at]]
    for _ in range(rnd.randint(4, 6)):
        i, j = at % 3, at // 3
        steps = [(i + a, j + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1)) if 0 <= i + a < 3 and 0 <= j + b < 4]
        i, j = rnd.choice(steps)
        at = j * 3 + i
        pts.append(grid[at])
    c.line(pts, 0.016, 0.75, glow)
    if rnd.random() < 0.6:
        c.dot(rnd.choice(grid), 0.032, 0.8, glow)


def pillar(k):
    # A third of a pillar's broad side: 1.9 by 3 metres. A channel up the middle, a ring at each of its eleven stations, writing on both sides.
    rnd, c, mid = random.Random(40 + k), Cut(1.9, 3.0), 0.95
    c.line([(mid, -0.1), (mid, 3.1)], 0.055, 1, 1, 0.34)
    for s in (-1, 1):
        c.line([(mid + s * 0.13, -0.1), (mid + s * 0.13, 3.1)], 0.010, 0.5)
        c.line([(mid + s * 0.56, -0.1), (mid + s * 0.56, 3.1)], 0.014, 0.7)
    for n in range(4):
        y = 0.375 + n * 0.75
        c.ring((mid, y), 0.20, 0.022, 0.9, 0.9)
        c.dot((mid, y), 0.085, 1, 1)
        marks = (k * 4 + n) % 11 + 1
        for m in range(marks):
            a = math.pi / 2 + m * 2 * math.pi / 11
            c.line([(mid + math.cos(a) * 0.255, y + math.sin(a) * 0.255), (mid + math.cos(a) * 0.30, y + math.sin(a) * 0.30)], 0.010, 0.8, 0.8)
        for s in (-1, 1):
            c.line([(mid + s * 0.22, y), (mid + s * 0.56, y)], 0.010, 0.6, 0.5)
            x = mid + s * 0.44
            glyph(c, x - 0.075, y + 0.10, 0.15, 0.23, rnd, 0.35)
            glyph(c, x - 0.075, y - 0.33, 0.15, 0.20, rnd, 0.35)
    return c.done(0.024)


def rib():
    c, rnd = Cut(0.6, 3.0), random.Random(7)
    c.line([(0.3, -0.1), (0.3, 3.1)], 0.030, 1, 1, 0.5)
    for s in (-1, 1):
        c.line([(0.3 + s * 0.235, -0.1), (0.3 + s * 0.235, 3.1)], 0.012, 0.7)
        for n in range(20):
            y = n * 0.15
            c.line([(0.3 + s * 0.055, y), (0.3 + s * (0.11 + 0.08 * (n % 11 == 0)), y + 0.05), (0.3 + s * 0.20, y + 0.05)], 0.008, 0.6)
    del rnd
    return c.done(0.018)


def panel():
    # A sheet of a ship's skin, 1.5 metres square: its edge, its rivets, a small hatch.
    c = Cut(1.5, 1.5)
    for a, b in (((0, 0), (1.5, 0)), ((1.5, 0), (1.5, 1.5)), ((1.5, 1.5), (0, 1.5)), ((0, 1.5), (0, 0))):
        c.line([a, b], 0.014, 1)
    for n in range(20):
        for p in ((0.0375 + n * 0.075, 0.05), (0.0375 + n * 0.075, 1.45), (0.05, 0.0375 + n * 0.075), (1.45, 0.0375 + n * 0.075)):
            c.ring(p, 0.0085, 0.0030, 0.45)
    c.line([(0.35, 0.95), (0.35, 1.22), (0.72, 1.22), (0.72, 0.95), (0.35, 0.95), (0.35, 1.0)], 0.005, 0.8)
    for p in ((0.385, 0.985), (0.685, 0.985), (0.385, 1.185), (0.685, 1.185)):
        c.dot(p, 0.011, 0.7)
    c.line([(0.06, 0.70), (1.44, 0.70)], 0.0035, 0.5)
    return c.done(0.006, 1.0)


def etch():
    # How the iron of a fallen star is grown inside: bands that cross in three ways. A metre square.
    rnd, c = random.Random(3), Cut(1.0, 1.0)
    for a in (8, 68, 128):
        t, far = math.radians(a), -0.8
        while far < 0.8:
            far += rnd.uniform(0.012, 0.05)
            r, l0, l1 = rnd.uniform(0.003, 0.010), rnd.uniform(-0.9, 0.1), rnd.uniform(0.0, 0.9)
            p = (0.5 - math.sin(t) * far, 0.5 + math.cos(t) * far)
            c.line([(p[0] + math.cos(t) * l0, p[1] + math.sin(t) * l0), (p[0] + math.cos(t) * l1, p[1] + math.sin(t) * l1)], r, rnd.uniform(0.4, 1))
    return c.done(0.002, 0.8)


def label():
    # The side of a flight recorder, 0.72 by 0.42 metres: pressed frame, raised letters.
    c = Cut(0.72, 0.42)
    try:
        big, small = (ImageFont.truetype("DejaVuSans-Bold.ttf", int(c.n * k)) for k in (0.088, 0.072))
    except OSError:
        big = small = ImageFont.load_default(int(c.n * 0.1))
    for text, y, f in (("FLIGHT RECORDER", 0.40, small), ("DO NOT OPEN", 0.53, big)):
        im = Image.new("L", (c.n, c.n), 0)
        ImageDraw.Draw(im).text((c.n / 2, c.n * y), text, fill=255, font=f, anchor="mm")
        im = im.transform((c.n, c.n), Image.AFFINE, (1, 0, 0, 0, 0.72 / 0.42 * 0.62, c.n * y * (1 - 0.72 / 0.42 * 0.62)))
        c.deep.paste(255, (0, 0), im)
        c.glow.paste(255, (0, 0), im)
    for r in (((0.06, 0.06), (0.66, 0.06), (0.66, 0.36), (0.06, 0.36), (0.06, 0.06), (0.10, 0.06)),):
        c.line(list(r), 0.004, 1)
    for p in ((0.03, 0.03), (0.69, 0.03), (0.03, 0.39), (0.69, 0.39)):
        c.dot(p, 0.010, 1)
    return c.done(0.0035, 0.9, up=True)


def runes(seed):
    # Writing in rows, for walls and for what stands in the middle: 1.5 metres square.
    rnd, c = random.Random(seed), Cut(1.5, 1.5)
    for j in range(5):
        c.line([(0, 0.02 + j * 0.3), (1.5, 0.02 + j * 0.3)], 0.006, 0.5)
        for i in range(7):
            glyph(c, 0.04 + i * 0.2143, 0.06 + j * 0.3, 0.12, 0.19, rnd, 0.5)
    return c.done(0.014)


SETS = {
    "desert": ([stone, paint, steel, iron, bone, brass], [lambda: pillar(0), lambda: pillar(1), lambda: pillar(2), rib, panel, etch, label, lambda: runes(5)]),
}
for name, (stuffs, cuts) in SETS.items():
    if ONLY and ONLY != name:
        continue
    put([one() for one in stuffs], os.path.join(OUT, f"{name}.webp"), 84)
    put([one() for one in cuts], os.path.join(OUT, f"{name}-cuts.webp"), 88)
