# Open Historia — made worlds: what the Liss paint, inlay and write inside their houses, on one sheet (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 art.py <picture.webp>: floor, wall, labels, writing, screens. What is see-through in the picture is metal.
import sys
import numpy as np
from PIL import Image

SIZE = 2048
# [from left, from top, wide, high] of the whole sheet.
PLACES = dict(floor=(0, 0, .25, .25), marble=(.25, 0, .25, .25), tide=(.5, 0, .5, .25), label0=(0, .25, .125, .0625), label1=(.125, .25, .125, .0625), label2=(.25, .25, .125, .0625), label3=(.375, .25, .125, .0625), label4=(0, .3125, .125, .0625), label5=(.125, .3125, .125, .0625), label6=(.25, .3125, .125, .0625), label7=(.375, .3125, .125, .0625),
              till=(.5, .25, .125, .125), menu=(.625, .25, .125, .25), menu2=(.75, .25, .125, .25), card=(.875, .25, .125, .0625), paper=(.875, .3125, .125, .125), weave=(0, .375, .125, .125), fish=(.125, .375, .25, .125), hanging=(.375, .375, .125, .25), hanging2=(.5, .375, .125, .25), mat=(0, .5, .25, .125), scales=(.25, .5, .125, .125), panel=(.625, .5, .25, .25), floor2=(0, .625, .25, .25), shells=(.25, .625, .375, .25), cloth0=(0, .875, .125, .125), cloth1=(.125, .875, .125, .125), cloth2=(.25, .875, .125, .125), cloth3=(.375, .875, .125, .125), cloth4=(.5, .875, .125, .125), line=(.625, .75, .375, .0625), plan2=(.625, .8125, .375, .1875), plan=(.875, .4375, .125, .25))


def place(name, inset=0.0012):
    x, y, w, h = PLACES[name]; return lambda u, v: (x + inset + np.clip(u, 0, 1) * (w - 2 * inset), y + inset + (1 - np.clip(v, 0, 1)) * (h - 2 * inset))


hexed = lambda c: np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)])
mix = lambda a, b, k: a * (1 - k[..., None]) + b * k[..., None]
soft = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def noise(x, y, seed=1):
    def n2(x, y):
        i, j = np.floor(x), np.floor(y); f, g = x - i, y - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g); h = lambda a, b: np.modf(np.abs(np.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453))[0]; return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g
    return n2(x, y) * .5 + n2(x * 2.03, y * 2.03) * .26 + n2(x * 4.1, y * 4.1) * .15 + n2(x * 8.3, y * 8.3) * .09


class Sheet:
    def __init__(self): self.c = np.full((SIZE, SIZE, 3), .5); self.m = np.zeros((SIZE, SIZE))

    def draw(self, name, fn):
        """fn(x, y, px) -> colour and how much of it is metal; x and y in units of the place's height, y upwards. Twice as fine, then halved."""
        X, Y, W, H = (int(round(v * SIZE)) for v in PLACES[name]); y, x = np.mgrid[0:H * 2, 0:W * 2]; c, m = fn((x + .5) / (H * 2), 1 - (y + .5) / (H * 2), .5 / H); half = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4; self.c[Y:Y + H, X:X + W] = half(np.broadcast_to(c, (H * 2, W * 2, 3))); self.m[Y:Y + H, X:X + W] = half(np.broadcast_to(m, (H * 2, W * 2)))


line = lambda d, w, px: 1 - soft(w - px, w + px, np.abs(d))
GOLD, PALE, DEEP, TEAL, SEA, INK, WARM = (hexed(c) for c in ("#c79a4b", "#eef1ea", "#0d2f33", "#17666b", "#5cc4c0", "#122a30", "#e8b873"))


def glyphs(x, y, px, seed, many=99, gap=.95, weight=.075):
    """A line of their writing, letters 1 high: bows, stems and dots."""
    i = np.floor(x / gap); u, v = x - (i + .5) * gap, y - .5; r = np.hypot(u, v); a = np.arctan2(v, u); h = lambda k: np.modf(np.abs(np.sin(i * 12.99 + k * 78.2 + seed * 3.7) * 43758.54))[0]
    turn, wide = np.floor(h(1) * 4) * np.pi / 2, 1.15 + 1.0 * h(2); off = np.abs(np.modf((a - turn) / (2 * np.pi) + 8.5)[0] - .5) * 2 * np.pi; bow = line(r - .33, weight, px) * (off < wide); stem = line(u, weight, px) * (np.abs(v) < .42) * (h(3) > .45); bar = line(v - (h(6) - .5) * .4, weight * .8, px) * (np.abs(u) < .30) * (h(4) > .72); dot = (1 - soft(.07, .07 + px * 2, np.hypot(u - .16, v - .02))) * (h(5) > .7); return np.clip(np.maximum.reduce([bow, stem, bar, dot]), 0, 1) * ((h(8) > .12) | (i == 0) | (i == many - 1)) * (i >= 0) * (i < many) * (np.abs(y - .5) < .52)


def rings(x, y, seed=0):
    """Tide lines: rings of several stones thrown into one water."""
    d = 0
    for k, (a, b) in enumerate([(-.3, 1.2), (1.1, -.2), (2.3, .8), (.6, .4)]): d = d + np.hypot(x - a - seed * .13, (y - b) * 1.15) * (1 - .1 * k)
    return d


def make(out):
    s = Sheet()
    def floor(x, y, px):
        n = noise(x * 5, y * 5, 3); v = np.abs(noise(x * 3 + n * .8, y * 3, 5) - .5); c = mix(hexed("#12353a"), hexed("#1d5155"), soft(.3, .7, n)); c = mix(c, hexed("#7fa9a2"), (1 - soft(0, .02, v)) * .5); m = np.zeros_like(x)
        # Four quarter waves meet at the corners, so that the tiles make one pattern.
        for a, b in ((0, 0), (1, 1)):
            r = np.hypot(x - a, y - b)
            for q, w in ((.985, .009), (.80, .0045), (.62, .0045)): m = np.maximum(m, line(r - q, w, px) * (r < 1.05))
            c = mix(c, hexed("#e4e2d6") * (.86 + .22 * noise(x * 9 + a, y * 9, 8))[..., None], soft(.44 + px, .44 - px, r)); m = np.maximum(m, line(r - .44, .007, px))
        edge = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)); c = c * (1 - .55 * (1 - soft(.0, .004, edge)))[..., None]; return mix(c, GOLD, m), m
    s.draw("floor", floor)
    def marble(x, y, px): n = noise(x * 4, y * 4, 9); v = np.abs(noise(x * 2.4 + n, y * 2.4 + n * .5, 4) - .5); w = np.abs(noise(x * 6 + n * .7, y * 5, 14) - .5); c = mix(hexed("#e9e7df"), hexed("#d3d4cd"), soft(.35, .7, n)); c = mix(c, hexed("#8f9b98"), (1 - soft(0, .016, v)) * .55); return mix(c, GOLD * 1.05, (1 - soft(0, .006, w)) * .55), (1 - soft(0, .006, w)) * .4
    s.draw("marble", marble)
    def tide(x, y, px):
        d = rings(x, y); k = np.modf(d * 9)[0]; e = np.minimum(k, 1 - k) / 9 / 3; deep = soft(.0, 1, y); c = mix(hexed("#0b3b45"), hexed("#1c8b8d"), deep); band = np.floor(d * 9); c = c * (.82 + .30 * np.modf(np.abs(np.sin(band * 3.3)) * 7.7)[0])[..., None]; m = 1 - soft(.0016, .0016 + px * 1.5, e); far = np.hypot(x - 1.0, y - .52); c = mix(c, hexed("#f3e6c4"), 1 - soft(.19, .19 + px * 2, far)); m = np.where(far < .19, line(far - .15, .004, px), np.maximum(m, line(far - .215, .006, px))); return mix(c, GOLD * 1.1, m), m
    s.draw("tide", tide)
    inks = [("#f1ead8", "#12464b"), ("#12464b", "#f1ead8"), ("#c65f3c", "#fbf1dc"), ("#e9c37a", "#173f45"), ("#f4f4ee", "#b5533a"), ("#2b7d7a", "#f6eed9"), ("#f3e3c8", "#5a3320"), ("#0f2a36", "#e6b566")]
    for n, (a, b) in enumerate(inks):
        def label(x, y, px, a=a, b=b, n=n):
            c = np.broadcast_to(hexed(a), (*x.shape, 3)) * (.96 + .08 * noise(x * 40, y * 40, n))[..., None]; g = glyphs((x - .16) / .26, (y - .52) / .26, px / .26, n + 2, 6); small = glyphs((x - .3) / .10, (y - .28) / .10, px / .10, n + 20, 14); c = mix(c, hexed(b), np.maximum(g, small * .85)); m = np.maximum(line(y - .10, .018, px), line(y - .90, .018, px))
            if n % 2: r = np.modf(rings(x, y, n) * 6)[0]; c = mix(c, hexed(b), (line(r - .5, .06, px * 8) * (y < .24)) * .7)
            return mix(c, GOLD, m), m
        s.draw(f"label{n}", label)
    s.draw("till", lambda x, y, px: (mix(mix(np.broadcast_to(hexed("#062025"), (*x.shape, 3)), hexed("#5ff0e4"), np.maximum.reduce([glyphs((x - .1) / .16, (y - .74) / .16, px / .16, 40, 5), *[glyphs((x - .1) / .07, (y - .58 + k * .11) / .07, px / .07, 41 + k, 7 + k % 2) * .7 for k in range(4)], line(np.hypot(x - .78, y - .42) - .11, .012, px)])), hexed("#ffd08a"), 1 - soft(.05, .06, np.hypot(x - .78, y - .42))), np.zeros_like(x)))
    for name, seed in (("menu", 50), ("menu2", 70)):
        # (Twice as high as wide: x to .5.)
        def menu(x, y, px, seed=seed):
            c = np.broadcast_to(hexed("#0b2a2f"), (*x.shape, 3)); t = glyphs((x - .06) / .095, (y - .86) / .095, px / .095, seed, 4); c = mix(c, WARM * 1.05, t)
            for k in range(9): yy = .75 - k * .083; c = mix(c, PALE * .92, glyphs((x - .06) / .038, (y - yy) / .038, px / .038, seed + k + 3, 6 + k * 7 % 3)); c = mix(c, SEA, glyphs((x - .37) / .038, (y - yy) / .038, px / .038, seed + k + 23, 2)); c = mix(c, SEA * .5, line(y - yy + .02, .0012, px) * (x > .06) * (x < .44))
            return c, np.maximum(line(np.maximum(np.abs(x - .25) / .235, np.abs(y - .5) / .485) - 1, .012, px * 3), 0) * 1.0
        s.draw(name, menu)
    s.draw("card", lambda x, y, px: (mix(np.broadcast_to(PALE, (*x.shape, 3)), INK, np.maximum(glyphs((x - .2) / .42, (y - .42) / .42, px / .42, 90, 3), glyphs((x - .2) / .16, (y - .15) / .16, px / .16, 91, 10))), line(y - .04, .03, px)))
    s.draw("paper", lambda x, y, px: ((lambda k: mix(np.broadcast_to(hexed("#eee3cb"), (*x.shape, 3)), TEAL, k * .8))(line(np.modf(rings(x * 1.4, y * 1.4) * 7)[0] - .5, .10, px * 9)), np.zeros_like(x)))
    def weave(x, y, px): a, b = np.modf(x * 12)[0], np.modf(y * 24)[0]; o = (np.floor(x * 12) + np.floor(y * 24)) % 2; h = np.sin(np.where(o > 0, a, b) * np.pi) * (.55 + .45 * np.sin(np.where(o > 0, b, a) * np.pi)); return mix(hexed("#4a3018"), hexed("#d9ae6c"), h) * (.85 + .3 * noise(x * 30, y * 6, 2))[..., None], np.zeros_like(x)
    s.draw("weave", weave)
    # (A fish from its nose at the left to its tail, its back above.)
    def fish(x, y, px): t = x / 2; sc = np.modf(np.stack([x * 26 + np.floor(y * 30) % 2 * .5, y * 30]))[0]; r = np.hypot(sc[0] - .5, (sc[1] - .1) * .8); c = mix(mix(hexed("#e8efe9"), hexed("#7fc3c4"), soft(.30, .62, y)), hexed("#12525f"), soft(.55, .9, y)); c = c * (.80 + .35 * soft(.65, .3, r))[..., None]; c = mix(c, hexed("#e2b35d"), line(y - .52 - .04 * np.sin(x * 5), .035, .01) * .8); return mix(c, hexed("#c9d9d4"), soft(.17, .13, t)), .25 * soft(.7, .2, r) * soft(.15, .2, t)
    s.draw("fish", fish)
    for name, a, b, n in (("hanging", "#f0ece0", "#17666b", 1), ("hanging2", "#0f3c44", "#e9dfc6", 4)):
        def hanging(x, y, px, a=a, b=b, n=n): d = rings(x * 2.2 + n, y * 1.6, n); k = np.modf(d * 5)[0]; c = mix(np.broadcast_to(hexed(a), (*x.shape, 3)), hexed(b), soft(.42, .46, k) * soft(.95, .91, k) * soft(.16, .34, y + .14 * np.sin(x * 9))); th = .94 + .06 * np.sin(y * 1400) * np.sin(x * 1400); return c * th[..., None], np.maximum(line(y - .05, .006, px), line(y - .95, .006, px))
        s.draw(name, hanging)
    s.draw("mat", lambda x, y, px: (mix(np.broadcast_to(hexed("#1a3b3f"), (*x.shape, 3)), hexed("#c8b98f"), np.maximum(line(np.maximum(np.abs(x - 1) / .94, np.abs(y - .5) / .43) - 1, .02, px * 3), glyphs((x - .45) / .28, (y - .36) / .28, px / .28, 33, 4))) * (.8 + .35 * noise(x * 90, y * 90, 6))[..., None], np.zeros_like(x)))
    s.draw("scales", lambda x, y, px: (np.broadcast_to(hexed("#dfe7e2"), (*x.shape, 3)), np.zeros_like(x)))
    # A panel of a wall: pale lacquer with a fine inlay that opens like a fan.
    def panel(x, y, px):
        r = np.hypot(x - .5, y - .04); a = np.arctan2(x - .5, y - .04); m = np.maximum.reduce([line(r - q, .0022, px) for q in (.2, .4, .62, .86)]); spokes = np.abs(np.modf(a / (np.pi / 2) * 9 + 20.5)[0] - .5) * (np.pi / 18) * r; m = np.maximum(m, line(spokes, .0014, px) * (r > .2) * (r < .86)); frame = np.maximum(np.abs(x - .5), np.abs(y - .5)); m = np.maximum(m, line(frame - .475, .004, px)); m = m * (frame < .48); return mix(hexed("#e6e8e0") * (.95 + .07 * noise(x * 6, y * 6, 12))[..., None], GOLD, m), m
    s.draw("panel", panel)
    # A floor of pale stone laid in shells, one row half over the next, each with a rim of gold; some of them turquoise.
    def shell_rows(x, y, many):
        best, r_, id_, a_ = np.zeros_like(x) - 1, np.ones_like(x), np.zeros_like(x), np.zeros_like(x); w = 1 / many
        for k in range(3):
            j = np.floor(y / (w / 2)) - 1 + k; off = (j % 2) * .5; i = np.floor(x / w - off + .5); u, v = x - (i + off) * w, y - j * w / 2; r = np.hypot(u, v) / (w / 2 * 1.06); hit = (r < 1) & (best < 0); best = np.where(hit, k, best); r_ = np.where(hit, r, r_); id_ = np.where(hit, (i % many) * 7.7 + (j % (2 * many)) * 3.1, id_); a_ = np.where(hit, np.arctan2(u, v), a_)
        return r_, a_, np.modf(np.abs(np.sin(id_ * 12.9898 + 1.3) * 43758.5453))[0]
    def floor2(x, y, px): r, a, q = shell_rows(x, y, 5); n = noise(x * 9 + q * 9, y * 9, 21); c = mix(hexed("#e6e1d6"), hexed("#cfcdc3"), soft(.3, .75, n)); c = mix(c, hexed("#2b7f80"), (q > .80) * 1.0); c = mix(c, hexed("#9cc4bd"), ((q > .62) & (q <= .80)) * 1.0) * (.86 + .22 * n)[..., None]; m = np.maximum(line(r - .985, .022, px * 9), line(r - .55, .008, px * 9)); return mix(c, GOLD, m), m
    s.draw("floor2", floor2)
    # A wall of great shells, their ribs raised in gold on white and deep water.
    def shells(x, y, px): r, a, q = shell_rows(x, y, 2); k = np.abs(np.modf(a * 5.73 + 20.5)[0] - .5) / 5.73 * r; m = np.maximum.reduce([line(r - .97, .010, px * 4), line(r - .90, .004, px * 4), line(k, .0035, px * 4) * (r > .12) * (r < .90)]); c = mix(hexed("#12454b"), hexed("#6fb9b4"), soft(.1, 1, r)); c = np.where((q > .55)[..., None], mix(hexed("#b9c9c2"), hexed("#f2efe4"), soft(.0, .8, r)), c); return mix(c, GOLD * 1.05, m), m
    s.draw("shells", shells)
    thread = lambda x, y: (.93 + .07 * np.sin(x * 900) * np.sin(y * 900))[..., None]
    s.draw("cloth0", lambda x, y, px: (mix(np.broadcast_to(hexed("#f2eee3"), (*x.shape, 3)), hexed("#1b7378"), soft(.40, .46, np.modf(rings(x * .8, y * .9, 2) * 6)[0]) * soft(.96, .90, np.modf(rings(x * .8, y * .9, 2) * 6)[0])) * thread(x, y), np.zeros_like(x)))
    def cloth1(x, y, px): r, a, q = shell_rows(x, y, 9); m = line(r - .93, .045, px * 14); return mix(mix(hexed("#0f3b46"), hexed("#1d6f77"), r), GOLD * 1.1, m) * thread(x, y), m * .7
    s.draw("cloth1", cloth1)
    def cloth2(x, y, px): u, v = np.modf(np.stack([x * 12 + np.floor(y * 14) % 2 * .5, y * 14]))[0] - .5; m = 1 - soft(.10, .10 + px * 20, np.hypot(u, v * .86)); return mix(np.broadcast_to(hexed("#f6f3ea"), (*x.shape, 3)), GOLD, m) * thread(x, y), m * .8
    s.draw("cloth2", cloth2)
    s.draw("cloth3", lambda x, y, px: (mix(mix(hexed("#e9efe8"), hexed("#4fb3b1"), soft(.0, .6, y)), hexed("#0f4a57"), soft(.5, 1, y + .05 * np.sin(x * 12))) * thread(x, y), np.zeros_like(x)))
    def cloth4(x, y, px): a = np.abs(np.modf(x * 7)[0] - .5); w = np.sin(y * 26) * .16; m = np.maximum(line(a - .25 - w * .5, .035, px * 7), line(a - .25 + w * .5, .035, px * 7)); return mix(np.broadcast_to(hexed("#e0744f"), (*x.shape, 3)) * (.9 + .15 * noise(x * 6, y * 6, 31))[..., None], hexed("#f6e2bd"), m) * thread(x, y), np.zeros_like(x)
    s.draw("cloth4", cloth4)
    def stops(x, y, px):
        """The train's line: a bow through its stops, the next one lit in gold, a word at each."""
        way = .36 + .10 * np.sin(x * 1.05); c = np.broadcast_to(hexed("#06262c"), (*x.shape, 3)) * (.8 + .5 * y)[..., None]; c = mix(c, hexed("#6ff0e4"), line(y - way, .022, px)); n = np.clip(np.round((x - .55) / .98), 0, 5); X = .55 + n * .98; r = np.hypot(x - X, y - .36 - .10 * np.sin(X * 1.05)); here = n == 2
        c = mix(c, hexed("#06262c"), 1 - soft(.10, .10 + px * 2, r)); c = np.where(here[..., None], mix(c, hexed("#ffd27a"), 1 - soft(.085, .085 + px * 2, r)), mix(c, hexed("#c9fff6"), line(r - .066, .020, px))); w = glyphs((x - X + .34) / .17, (y - .66) / .17, px / .17, 5) * (np.abs(x - X) < .33); return mix(c, np.where(here[..., None], hexed("#ffd27a"), hexed("#dffaf4")), w), np.zeros_like(x)
    s.draw("line", stops)
    def drawn(x, y, px, seed):
        """A weapon as its makers draw it, in lines of light: its outline, its axis, rings where it is cut, words beside it. x from 0 to 2, y from 0 to 1."""
        m = np.zeros_like(x); X = x - 1; Y = y - .52; body = .115 + .035 * np.cos(X * 3.2 + seed) - .05 * soft(.25, .85, X); top, low = Y - body, Y + body * (.85 + .5 * soft(.1, -.5, X)); long = np.abs(X) < .82
        for d in (top, low): m = np.maximum(m, line(d, .008, px * 1.2) * long)
        m = np.maximum(m, line(np.abs(X) - .82, .008, px) * (np.abs(Y) < .11)); grip = np.abs((X + .42) + (Y + .28) * .35) - .065; m = np.maximum(m, np.maximum(line(grip, .007, px) * (Y < -.12) * (Y > -.42), line(Y + .42, .007, px) * (grip < 0)))
        for q in (-.55, -.18, .12, .30, .44): r = np.hypot((X - q) * 2.4, Y); m = np.maximum(m, line(r - .085, .010, px * 2) * .8)
        m = np.maximum(m, line(Y, .004, px) * (np.modf(x * 14)[0] < .6) * .7)
        for q, h in ((-.55, .34), (.12, .30), (.44, .36)): m = np.maximum(m, line(X - q, .004, px) * (Y > .1) * (Y < h) * .7); m = np.maximum(m, glyphs((X - q + .18) / .075, (Y - h - .01) / .075, px / .075, seed + int(q * 50)) * (np.abs(X - q) < .20) * (Y > h))
        g = np.maximum(line(np.modf(x * 10)[0] - .5, .02, px * 10), line(np.modf(y * 10)[0] - .5, .02, px * 10)) * .10; return np.maximum(m, g)
    inkd = lambda m: mix(np.broadcast_to(hexed("#04161a"), (*m.shape, 3)), hexed("#d8fff8"), m)
    s.draw("plan2", lambda x, y, px: (inkd(drawn(x, y, px, 1)), np.zeros_like(x)))
    # (The same upright, one over the other, for the glass beside the street.)
    s.draw("plan", lambda x, y, px: (inkd(np.maximum(drawn(np.clip(y, 0, 2), 1 - x, px, 4), 0)), np.zeros_like(x)))
    rgba = np.dstack([s.c, 1 - s.m]); Image.fromarray((np.clip(rgba, 0, 1) * 255 + .5).astype("uint8"), "RGBA").save(out, quality=90, alpha_quality=90, exact=True, method=4); return s


if __name__ == "__main__": make(sys.argv[1])
