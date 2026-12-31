# Open Historia — whole things that only differ in what they are made of and how they are cut (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Each fills a Thing. Centimetres. The files of the peoples (hurn.py, kessari.py, …) say which of them with which stuffs.
import math
import random
import numpy as np
from shape import TAU, Matrix, Vector, curve, shift, turn
from forms import *
from stuffs import *

arc = lambda r, a0, a1, n=24, x=0., y=0., z=0.: [(x + r * math.cos(a), y + r * math.sin(a), z) for a in np.linspace(a0, a1, n)]


# --- Small and flat -----------------------------------------------------------------------------------------------------------------------------------------------
def token(t, s, r=2., mark="star", second=None, sides=0, hole=False, h=.26):
    """A coin, a badge, a pass. `mark`: star, wave, eye, horn, ring, leaf, moth, line, none."""
    e = second or s; out = flat(r, sides) if sides else flat(r, 40); t.plate(out, h, s, [flat(r * .16, 14, 0, r * .68)] if hole else (), h * .3); z = h / 2 + .01; w = r * .055
    if not sides: ring(t, r * .86, w * .8, e, (0, 0, z), many=40, sides=6)
    if mark == "star": t.tube([(r * .5 * math.cos(a) * (1 + .35 * math.cos(6 * a)), r * .5 * math.sin(a) * (1 + .35 * math.cos(6 * a)), z) for a in np.arange(72) / 72 * TAU], w, e, 6, closed=True); t.ball((0, 0, z), r * .14, e, many=10, squash=(1, 1, .5))
    if mark == "wave": [t.tube([(x, r * y + r * .09 * math.sin(x / r * 7), z) for x in np.linspace(-r * .6, r * .6, 24)], w, e, 6) for y in (-.25, 0, .25)]
    if mark == "eye": t.tube([(r * .6 * math.cos(a), r * .3 * math.sin(a), z) for a in np.arange(36) / 36 * TAU], w, e, 6, closed=True); t.ball((0, 0, z), r * .2, e, many=14, squash=(1, 1, .5))
    if mark == "horn": [t.tube(curve([(q * r * .12, -r * .5, z), (q * r * .4, -r * .1, z), (q * r * .5, r * .3, z), (q * r * .3, r * .62, z)], 6), np.linspace(w * 2, w * .5, 19), e, 7) for q in (-1, 1)]
    if mark == "ring": [ring(t, r * k, w, e, (0, 0, z), many=36, sides=6) for k in (.25, .5)]
    if mark == "leaf": t.tube(curve([(0, -r * .65, z), (r * .05, 0, z), (0, r * .6, z)], 6), w, e, 6); [t.tube(curve([(0, r * y, z), (q * r * .28, r * (y + .16), z), (q * r * .4, r * (y + .34), z)], 4), np.linspace(w * 1.3, w * .4, 9), e, 6) for y in (-.45, -.18, .1) for q in (-1, 1)]
    if mark == "moth": [t.tube([(q * r * (.08 + .3 * (1 - math.cos(a)) * .9), r * (o + k * .28 * math.sin(a)), z) for a in np.arange(24) / 24 * TAU], w, e, 6, closed=True) for q in (-1, 1) for o, k in ((.2, 1), (-.22, .7))]; rod(t, (0, -r * .5, z), (0, r * .45, z), w * 1.4, e, 6)
    if mark == "line": [rod(t, (r * x, -r * .5, z), (r * x, r * .5, z), w, e, 6) for x in (-.3, 0, .3)]


def tokens(t, s, r=1.6, many=7, mark="star", hole=False, sides=0, seed=1):
    g = random.Random(seed)
    for k in range(many): x, y = (g.gauss(0, r * 1.6), g.gauss(0, r * 1.2)) if k else (0, 0); _ = at(t, (x, y, .15 + .26 * (k % 4)), lambda k=k: at(t, (0, 0, 0), lambda: token(t, s, r, mark if k in (many - 1, many - 2, many - 3) else "none", None, sides, hole), (g.gauss(0, .12), g.gauss(0, .12), 1), g.uniform(0, 6)))


def beads(t, stuffs, r=.7, many=16, long=11, string=None, skin="solid", closed=True):
    path = curve([(-long * .45, 0, r), (-long * .2, long * .3, r), (long * .25, long * .28, r), (long * .48, -.1 * long, r), (long * .1, -long * .32, r), (-long * .3, -long * .26, r)], 20, closed); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); t.tube(path, r * .10, string or cord(), 5, closed=closed); g = random.Random(4)
    for k in range(many): s = d[-1] * (k + .5) / many; q = [np.interp(s, d, path[:, j]) for j in range(3)]; t.ball((q[0], q[1], r), r * g.uniform(.82, 1.12), stuffs[k % len(stuffs)], skin, 16)


def sheet_map(t, w, d, p, marks=(), curl=.5, seed=1, edge=None):
    """A map or a page. `marks`: [(stuff, thick, [points in shares of -1 to 1], closed)]."""
    g = random.Random(seed); X, Y = np.linspace(-w / 2, w / 2, 40), np.linspace(-d / 2, d / 2, 30); e = [g.uniform(-.2, .2) for _ in range(60)]; hi = lambda x, y: .12 + curl * (abs(x) / (w / 2)) ** 5 + .02 * w * .3 * math.sin(x * 5 / w + seed) * math.cos(y * 6 / d); L = [[(x + (e[j] if i in (0, 39) else 0), y + (e[i] if j in (0, 29) else 0), hi(x, y)) for j, y in enumerate(Y)] for i, x in enumerate(X)]; t.sheet(L, p, smooth=85); t.sheet([[(a, b, c + .06) for a, b, c in r] for r in L], p, smooth=85, flip=True); on = lambda pts: [(x * w / 2, y * d / 2, hi(x * w / 2, y * d / 2) + .07) for x, y in pts]
    for s, k, pts, closed in marks: t.tube(on(pts), k, s, 5, closed=closed)
    if edge: [rod(t, (q * w / 2, -d / 2 - 1, hi(w / 2, 0)), (q * w / 2, d / 2 + 1, hi(w / 2, 0)), .5, edge) for q in (-1, 1)]
    t.held = ("page",)


def land(x, y, r, seed=1, n=60):
    g = random.Random(seed); f = [g.uniform(0, 6) for _ in range(4)]; return [(x + r * (1 + .18 * math.sin(3 * a + f[0]) + .11 * math.sin(7 * a + f[1]) + .05 * math.sin(12 * a + f[2])) * math.cos(a), y + r * (1 + .18 * math.sin(3 * a + f[0]) + .1 * math.sin(6 * a + f[3])) * math.sin(a)) for a in np.arange(n) / n * TAU]


def chart(t, w, d, p, ink, red, seed=1, edge=None, cross=(.5, .35), curl=.5):
    g = random.Random(seed); way = curve([(-.8, -.6, 0), (-.4, -.1 + g.uniform(-.3, .3), 0), (0, g.uniform(-.4, .4), 0), (cross[0], cross[1], 0)], 12); k = w * .0035; sheet_map(t, w, d, p, [(ink, k, land(g.uniform(-.6, -.3), g.uniform(-.3, .4), .3, seed), True), (ink, k, land(g.uniform(.2, .6), g.uniform(-.4, .3), .34, seed + 1), True), (ink, k, land(0, .75, .12, seed + 2), True), *[(red, k * 1.3, [tuple(way[i][:2]), tuple(way[i + 1][:2])], False) for i in range(0, len(way) - 1, 2)], *[(red, k * 2, [(cross[0] - .05 * s, cross[1] - .07), (cross[0] + .05 * s, cross[1] + .07)], False) for s in (-1, 1)], (ink, k, [(-.93, -.9), (.93, -.9), (.93, .9), (-.93, .9), (-.93, -.9)], False)], curl, seed, edge)


def key(t, s, bow="ring", long=9., teeth=((.1, .5), (.35, .9), (.6, .6)), second=None, r=.3, z=.6, both=False):
    e = second or s
    if bow == "ring": ring(t, 1.5, .28, e, (0, 0, z), many=36, sides=10)
    if bow == "horns": [t.tube(curve([(0, -.2, z), (q * 1.1, .5, z), (q * 1.4, 1.7, z), (q * .8, 2.7, z)], 6), np.linspace(.42, .10, 19), e, 9) for q in (-1, 1)]; t.ball((0, 0, z), .6, e, many=14)
    if bow == "moth": [t.tube([(q * (.2 + 1.0 * (1 - math.cos(a))), o + k * math.sin(a), z) for a in np.arange(24) / 24 * TAU], .2, e, 8, closed=True) for q in (-1, 1) for o, k in ((.9, 1.0), (-.5, .6))]
    if bow == "disc": t.plate(flat(1.7, 36), .4, e, [flat(.6, 20)], .1)
    if bow == "square": t.plate([(-1.4, -1.2), (1.4, -1.2), (1.4, 1.4), (-1.4, 1.4)], .4, e, [[(-.7, -.4), (.7, -.4), (.7, .7), (-.7, .7)]], .08)
    if bow == "leaf": t.plate(curve([(0, -1.2, 0), (1.3, .2, 0), (.7, 1.8, 0), (0, 2.6, 0), (-.7, 1.8, 0), (-1.3, .2, 0)], 5, True)[:, :2], .3, e, [flat(.35, 14, 0, .4)], .1)
    y = np.linspace(-1.3, -long, 40); t.tube([(0, v, z) for v in y], r + r * .5 * np.exp(-((y + 2.2) / .22) ** 4) + r * .35 * np.exp(-((y + 2.9) / .14) ** 4), s, 14)
    for a, h in teeth: v = -long + (1 - a) * long * .32; [box(t, (q * (h + r) / 2, v, z - .2), (h * 1.6 + r, long * .06, .4), s, .06) for q in ((1, -1) if both else (1,))]
    if not both: box(t, (r + .25, -long * .84, z - .16), (.5, long * .30, .32), s, .05)
    t.held = ("hung", (0, 1.4, z))


# --- Vessels ------------------------------------------------------------------------------------------------------------------------------------------------------
def pot(t, line, s, many=56, inside=None, thick=.35, full=None, rim=None):
    """Turned, open, with an inside. `full`: (stuff, how high it stands in it)."""
    L = curve([[r, z] for r, z in line], 5); inn = [[max(.05, r - thick), max(z, L[0][1] + thick)] for r, z in L]; t.turned([[.05, L[0][1]], *L, *inn[::-1], [.05, L[0][1] + thick]], s, many)
    if full: f, z = full; r = float(np.interp(z, [p[1] for p in inn], [p[0] for p in inn])); t.sheet([[(q * r * math.cos(a), q * r * math.sin(a), z + .04 * r * math.sin(3 * a + 6 * q)) for a in np.arange(36) / 36 * TAU] for q in np.linspace(.02, 1, 8)], f, round_v=True, flip=True)
    if rim: ring(t, L[-1][0] - thick / 2, thick * .75, rim, (0, 0, L[-1][1]), many=many, sides=8)


def flask(t, r, h, s, stop, band=None, skin="solid", full=None, neck=.3, squash=1., loop=None):
    """A flask or bottle standing up. With skin "glass" and `full`: what is in it."""
    line = curve([[r * .8, 0], [r, h * .06], [r, h * .5], [r * .8, h * .66], [r * neck, h * .78], [r * neck, h * .93], [r * neck * 1.25, h * .95], [r * neck * 1.25, h]], 4); m = Matrix.Diagonal((1, squash, 1, 1))
    with t.moved(m):
        if skin == "glass": bottle(t, line, s, r * .07, 40)
        else: t.turned([[.05, 0], *line, [.05, h]], s, 40)
        if full: stuff, k, sk = full; t.turned(curve([[.05, h * .03], [r * .84, h * .07], [r * .9, h * .12], [r * .9, h * min(k, .5)], [.05, h * min(k, .5) + .02]], 3), stuff, 32, sk)
    at(t, (0, 0, h * .98), lambda: cork(t, (0, 0, 0), r * neck * .95, h * .10, stop))
    if band:
        with t.moved(m): [t.turned([[r * 1.0, z - h * .015], [r * 1.04, z - h * .012], [r * 1.04, z + h * .012], [r * 1.0, z + h * .015]], band, 40) for z in (h * .12, h * .46)]
    if loop: [ring(t, h * .05, h * .012, loop, (q * r * neck * 1.6, 0, h * .88), (0, 1, 0), 20, 6) for q in (-1, 1)]; t.tube(curve([(-r * neck * 2, 0, h * .9), (-r * 1.7, 0, h * .7), (-r * 1.9, -r * .6, h * .2), (-r * 1.2, -r * 1.6, .3)], 8), h * .012, loop, 6)
    t.held = ("palm",) if h < 14 else ("stem", h * .5)


def vial(t, liquid, glow=None, cap=None, r=1.1, h=8., foot=None):
    t.glow = glow; cap = cap or silver(); bottle(t, curve([[r * .5, .15], [r, .5], [r, h * .7], [r * .5, h * .84], [r * .42, h * .95], [r * .55, h]], 4), cap, r * .13, 32); t.turned(curve([[.02, .5], [r * .78, .7], [r * .8, h * .55], [.02, h * .56]], 3), liquid, 26, "glow" if glow else "solid"); at(t, (0, 0, h * .95), lambda: cork(t, (0, 0, 0), r * .46, h * .16, cap))
    if foot: t.turned([[.02, 0], [r * 1.1, 0], [r * 1.15, .3], [r * .7, .6], [.02, .6]], foot, 32); [ring(t, r * 1.04, r * .08, foot, (0, 0, z), many=30, sides=6) for z in (h * .2, h * .62)]
    t.held = ("palm",)


def tin(t, r, h, s, label=None, lid=None, open_=None):
    """`open_`: the paste in it, its lid leaning beside."""
    t.turned([[.05, .1], [r * .97, .1], [r, 0], [r * 1.03, .06], [r, .2], [r, h * .9]] + ([[r * .95, h * .9], [r * .94, h * .3], [.05, h * .3]] if open_ else [[r, h], [.05, h]]), s, 48); L = lid or s
    if label: t.turned([[r * 1.005, h * .22], [r * 1.02, h * .24], [r * 1.02, h * .72], [r * 1.005, h * .74]], label, 48)
    top = lambda: (t.turned([[r * 1.0, -.25 * h], [r * 1.06, -.25 * h], [r * 1.06, 0], [r * .98, h * .05], [.05, h * .05]], L, 48), ring(t, r * .6, r * .03, L, (0, 0, h * .05), many=36, sides=6))
    if open_:
        t.sheet([[(q * r * .95 * math.cos(a), q * r * .95 * math.sin(a), h * .78 + h * .06 * math.sin(2 * a + q * 7) * q) for a in np.arange(32) / 32 * TAU] for q in np.linspace(.02, 1, 10)], open_, round_v=True, flip=True)
        with t.moved(shift(r * 1.75, -.2 * r, r * .72) @ turn("Y", 1.05)): top()
    else: at(t, (0, 0, h), top)
    t.held = ("palm",)


# --- Boxes and loads ------------------------------------------------------------------------------------------------------------------------------------------
def case(t, w, d, h, s, trim, lining=None, inside=None, open_=1.9):
    """A box with a lid. `inside(z)`: puts something in it, standing at z; without it the lid is shut."""
    k = max(.25, min(w, d) * .035); [box(t, (0, q * (d - k) / 2, 0), (w, k, h), s, k * .2) for q in (-1, 1)]; [box(t, (q * (w - k) / 2, 0, 0), (k, d - 2 * k, h), s, k * .2) for q in (-1, 1)]; box(t, (0, 0, 0), (w - k, d - k, k), s, k * .2); [box(t, (x * w / 2 * .985, y * d / 2 * .985, -.01), (w * .08, w * .08, h * 1.01), trim, k * .25) for x in (-1, 1) for y in (-1, 1)]
    lid = lambda: (box(t, (0, d / 2, 0), (w, d, h * .22), s, k * .5), [box(t, (x * w * .3, d / 2, -.02 * h), (w * .05, d * 1.02, h * .26), trim, k * .2) for x in (-1, 1)])
    if lining: box(t, (0, 0, k), (w - 2.2 * k, d - 2.2 * k, h * .25), lining, k)
    if inside: inside(h * .25 + k); m = (shift(0, d / 2, h) @ turn("X", math.pi - open_ - .0) @ Matrix.Diagonal((1, 1, -1, 1))); 
    else: m = shift(0, -d / 2, h)
    if inside:
        with t.moved(shift(0, d / 2 + h * .02, h) @ turn("X", open_ - .4)): lid()
    else:
        with t.moved(m): lid()
        box(t, (0, -d / 2 - k * .3, h * .72), (w * .10, k * .8, h * .34), trim, k * .2)


def bales(t, make, w, d, h, rows=2, high=2, tie=None, gap=.04, seed=1):
    """`make(k)` puts one bale of w × d × h with its foot at 0."""
    g = random.Random(seed); n = 0
    for z in range(high):
        for x in range(rows if z % 2 == 0 or rows < 2 else rows):
            with t.moved(shift((x - (rows - 1) / 2) * w * (1 + gap) + g.uniform(-.02, .02) * w, g.uniform(-.03, .03) * d, z * h * 1.01) @ turn("Z", g.uniform(-.03, .03))): make(n)
            n += 1
    if tie: W, H = w * rows * (1 + gap), h * high; [t.tube(curve([(-W / 2 - .4, y, .3), (-W / 2 - .4, y, H * .98), (0, y, H * 1.03), (W / 2 + .4, y, H * .98), (W / 2 + .4, y, .3)], 5), min(w, d) * .015, tie, 6) for y in (-d * .28, d * .28)]


def bale(t, w, d, h, s, strap, layers=6, seed=1): folded(t, w, d, h, s, layers, seed, (0, 0, 0)); [t.sheet([[(x + u, y, z) for u in (0, w * .05)] for y, z in [(-d / 2 - .3, .2), (-d / 2 - .4, h * .5), (-d / 2 - .1, h + .25), (0, h + .3), (d / 2, h + .3), (d / 2 + .3, h * .5), (d / 2 + .2, .1)]], strap, smooth=50) for x in (-w * .3, w * .22)]


def slabs(t, w, d, h, s, many=5, base=None, seed=1, skin="solid", gap=.25, rot=.03):
    g = random.Random(seed); z = 0
    if base: [box(t, (x, 0, 0), (w * .08, d * 1.05, h * .9), base, h * .1) for x in (-w * .33, 0, w * .33)]; z = h * .9
    for k in range(many):
        with t.moved(shift(g.uniform(-.02, .02) * w, g.uniform(-.02, .02) * d, z) @ turn("Z", g.uniform(-rot, rot))): box(t, (0, 0, 0), (w, d, h), s if not isinstance(s, (list, tuple)) else s[k % len(s)], h * .14, skin)
        z += h + h * gap * .2


def bars(t, w, d, h, s, rows=5, high=3, long=None):
    """Ingots, crossed layer by layer."""
    def ingot(l, b): L = [[(-l / 2, -b / 2, 0), (l / 2, -b / 2, 0), (l / 2, b / 2, 0), (-l / 2, b / 2, 0)], [(-l / 2 + b * .16, -b * .36, h), (l / 2 - b * .16, -b * .36, h), (l / 2 - b * .16, b * .36, h), (-l / 2 + b * .16, b * .36, h)]]; t.sheet([[(0, 0, 0)] * 4, L[0], L[1], [(0, 0, h)] * 4], s, round_v=True, smooth=20)
    for z in range(high):
        for k in range(rows):
            b = (d if z % 2 == 0 else w) / rows * .92; p = (k - (rows - 1) / 2) * (d if z % 2 == 0 else w) / rows
            with t.moved(shift(0, p, z * h * 1.01) if z % 2 == 0 else shift(p, 0, z * h * 1.01) @ turn("Z", math.pi / 2)): ingot(w if z % 2 == 0 else d, b)


def crate_of(t, w, d, h, wood_, nail, fill, slats=3, straw_=None, level=.55, many=60, up=None, seed=2):
    """`fill(k, (x, y, z), luck)` lays one of what is in it."""
    crate(t, w, d, h, wood_, nail, slats, h * .025); z = h * level
    if straw_: box(t, (0, 0, h * .08), (w * .9, d * .9, z - h * .08), straw_, 1); _hay(t, w * .84, d * .84, z, straw_, 70, seed)
    else: box(t, (0, 0, h * .08), (w * .9, d * .9, max(.5, z - h * .10)), wood_, .5)
    heap(t, (0, 0, z), w * .74, d * .72, up if up is not None else h * .4, many, fill, seed)


def _hay(t, w, d, z, s, many, seed, up=2.):
    g = random.Random(seed)
    for k in range(many): x, y, a, l = g.uniform(-w / 2, w / 2), g.uniform(-d / 2, d / 2), g.uniform(0, 3.14), g.uniform(.08, .16) * w; h = g.uniform(0, up); c = lambda v, m: max(-m / 2, min(m / 2, v)); t.tube(curve([(c(x - l * .6 * math.cos(a), w), c(y - l * .6 * math.sin(a), d), z + h), (x, y, z + h + g.uniform(.2, 1.2)), (c(x + l * .6 * math.cos(a), w), c(y + l * .6 * math.sin(a), d), z + h)], 3), w * .0035, s, 4, ends=False)


def cage(t, w, d, h, frame, bar, inside=None, n=9):
    box(t, (0, 0, 0), (w, d, h * .08), frame, h * .012); box(t, (0, 0, h * .9), (w, d, h * .08), frame, h * .012)
    for x in np.linspace(-w * .46, w * .46, n): [rod(t, (x, y, h * .07), (x, y, h * .91), w * .009, bar, 7) for y in (-d * .45, d * .45)]
    for y in np.linspace(-d * .45, d * .45, max(3, int(n * d / w)))[1:-1]: [rod(t, (x, y, h * .07), (x, y, h * .91), w * .009, bar, 7) for x in (-w * .46, w * .46)]
    t.tube(curve([(-w * .18, 0, h * .97), (-w * .18, 0, h * 1.08), (0, 0, h * 1.12), (w * .18, 0, h * 1.08), (w * .18, 0, h * .97)], 6), w * .016, bar, 9)
    if inside: inside(h * .08)


def drum(t, r, h, s, trim, lid=None, stencil=None):
    """A metal drum with ribs."""
    t.turned([[.05, 0], [r * .98, 0], [r, h * .02], [r, h * .3], [r * 1.03, h * .325], [r, h * .35], [r, h * .65], [r * 1.03, h * .675], [r, h * .7], [r, h * .98], [r * 1.02, h], [r * .96, h], [r * .95, h * .975], [.05, h * .975]], s, 64, smooth=35); t.turned([[.05, h * .975], [r * .13, h * .975], [r * .14, h * 1.01], [.05, h * 1.015]], trim, 20) if not lid else None
    if stencil: t.turned([[r * 1.002, h * .42], [r * 1.008, h * .425], [r * 1.008, h * .575], [r * 1.002, h * .58]], stencil, 64)


def reel(t, r, w, side, wire, core=None, wood_=False):
    with t.moved(shift(0, 0, r) @ turn("X", math.pi / 2)):
        for z in (-w / 2, w / 2): at(t, (0, 0, z), lambda: t.plate(flat(r, 56), w * .10, side, [flat(r * .12, 18)] + ([flat(r * .16, 18, r * .55 * math.cos(a), r * .55 * math.sin(a)) for a in np.arange(5) / 5 * TAU] if not wood_ else []), w * .02))
        n = 14; t.turned([[r * .12, -w * .46], [r * .7, -w * .46], *[[r * (.72 + (.02 if k % 2 else 0)), -w * .46 + k * w * .92 / (2 * n)] for k in range(1, 2 * n)], [r * .7, w * .46], [r * .12, w * .46]], wire, 56, smooth=80)
    t.tube(curve([(r * .7, -w * .2, r), (r * 1.05, -w * .4, r * .5), (r * 1.3, -w * .6, .3), (r * 1.7, -w * .5, .3)], 7), w * .03, wire, 6)


# --- Lamps ------------------------------------------------------------------------------------------------------------------------------------------------------
def lantern(t, m, glow, glass="#fff0d8", r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None):
    """`top`: dome, spire, flat or moth."""
    t.glow, t.glass = glow, glass; f = foot or m; t.turned(curve([[.05, 0], [r * 1.05, 0], [r * 1.12, h * .03], [r * 1.05, h * .10], [r * .8, h * .14], [r * .9, h * .18], [.05, h * .18]], 4), f, 48); t.turned(curve([[r * .76, h * .17], [r * .8, h * .3], [r * .8, h * .6], [r * .6, h * .74]], 5), m, 48, "glass"); b = ball or .42; t.ball((0, 0, h * .42), r * b, m, "glow", 24, (1, 1, 1.15)); rod(t, (0, 0, h * .17), (0, 0, h * .42 - r * b), r * .12, f)
    for k in range(bars_): a = TAU * k / bars_; t.tube(curve([(r * .92 * math.cos(a), r * .92 * math.sin(a), h * .16), (r * .96 * math.cos(a), r * .96 * math.sin(a), h * .4), (r * .9 * math.cos(a), r * .9 * math.sin(a), h * .62), (r * .6 * math.cos(a), r * .6 * math.sin(a), h * .76)], 5), r * .055, m, 8)
    if top == "dome": t.turned(curve([[r * .58, h * .73], [r * .8, h * .75], [r * .78, h * .8], [r * .5, h * .9], [r * .16, h * .97], [.05, h * .98]], 4), m, 48)
    if top == "spire": t.turned(curve([[r * .58, h * .73], [r * .9, h * .74], [r * .6, h * .82], [r * .25, h * .95], [r * .1, h * 1.12], [.05, h * 1.2]], 4), m, 6 if bars_ == 6 else 48, smooth=30)
    if top == "flat": t.turned([[r * .58, h * .73], [r * 1.0, h * .74], [r * 1.0, h * .8], [r * .5, h * .84], [r * .5, h * .92], [.05, h * .92]], m, 48, smooth=30)
    if top == "moth": t.turned(curve([[r * .58, h * .73], [r * .8, h * .76], [r * .4, h * .88], [.05, h * .95]], 4), m, 48); [t.tube(curve([(q * r * .1, 0, h * .9), (q * r * .7, 0, h * 1.02), (q * r * 1.0, 0, h * 1.18), (q * r * .7, 0, h * 1.26)], 6), np.linspace(r * .06, r * .02, 19), m, 7) for q in (-1, 1)]
    z = h * (1.2 if top == "spire" else .97)
    if handle: ring(t, r * .62, r * .06, m, (0, 0, z + r * .55), (0, 1, 0), 40, 8); t.held = ("bar", (0, 0, z + r * 1.15))
    else: t.held = ("stem", h * .1)


def staff(t, s, long=110, r=1.1, head=None, bands=None, z=1.6):
    """Lies along y, its head to the front."""
    t.tube(curve([(0, long / 2, z), (.6, long * .2, z), (-.5, -long * .15, z), (0, -long / 2, z)], 10), r, s, 14)
    if bands: [t.tube([(0, y - 1, z), (0, y + 1, z)], r * 1.18, bands, 16) for y in (long * .46, long * .1, -long * .3)]
    if head:
        with t.moved(shift(0, -long / 2, z) @ turn("X", math.pi / 2)): head()


# --- To wear -------------------------------------------------------------------------------------------------------------------------------------------------------
def mask(t, s, w=15., h=21., eyes="open", mouth=True, brow=.5, nose=1., trim=None, horns=None, skin="solid", cheek=.6, mark=None):
    """A face, hollow at the back, lying a little raised. `eyes`: open, shut, none or slits."""
    G = lambda x, y, a, b, p, q: math.exp(-((x - a) / p) ** 2 - ((y - b) / q) ** 2); X, Y = np.linspace(-1, 1, 56), np.linspace(-1, 1, 72); wide = lambda v: w / 2 * (1 - .12 * max(0, -v)) * math.sqrt(max(.002, 1 - abs(v) ** 2.8)) * (1 - .14 * max(0, -v - .2))
    def high(u, v): x = abs(u); return w * (.36 * math.sqrt(max(0, 1 - (u * .98) ** 2)) * math.sqrt(max(0, 1 - (v * .96) ** 4 * .9)) + nose * (.13 * G(u, v, 0, -.12, .12, .09) + .10 * G(u, v, 0, .06, .08, .17)) + brow * .06 * G(x, v, .36, .33, .26, .06) - .07 * G(x, v, .36, .17, .2, .09) + (.055 * G(x, v, .36, .16, .15, .06) if eyes == "shut" else 0) + cheek * .05 * G(x, v, .5, -.03, .2, .16) + (.06 * G(u, v, 0, -.40, .17, .06) - .05 * math.exp(-((v + .39) / .013) ** 2) * (1 if x < .22 else 0) if mouth else 0) + .05 * G(u, v, 0, -.68, .18, .12))
    with t.moved(shift(0, 0, .6)):
        L = [[(u * wide(v), v * h / 2, high(u, v) + .5) for u in X] for v in Y * .995]; B = [[(p[0] * .96, p[1] * .97, p[2] * .82) for p in r] for r in L]; t.sheet([a + b[::-1] for a, b in zip(L, B)], s, skin, round_v=True, smooth=85, flip=True); d = plain("#060607", .9)
        if eyes in ("open", "slits"):
            for q in (-1, 1): t.sheet([[(q * (.36 * wide(.17) + rr * w * .115 * math.cos(a)), .17 * h / 2 + rr * h * (.034 if eyes == "open" else .014) * math.sin(a) + .02 * h * q * 0, high(.36, .17) + .72 - .0 * rr) for a in np.arange(26) / 26 * TAU] for rr in (.03, .5, 1)], d, round_v=True, smooth=80, flip=q > 0)
        e = trim or s; t.tube([(r[0][0], r[0][1], r[0][2]) for r in L] + [(r[-1][0], r[-1][1], r[-1][2]) for r in L[::-1]], w * .014, e, 7, closed=True)
        if trim:
            for q in (-1, 1): t.tube([(q * (.36 * wide(.17) + w * .13 * math.cos(a)), .17 * h / 2 + h * .045 * math.sin(a), high(.36, .17) + .68) for a in np.arange(26) / 26 * TAU], w * .009, trim, 6, closed=True); t.tube(curve([(q * wide(v) * u, v * h / 2, high(u, v) + .55) for u, v in ((.04, .72), (.25, .62), (.5, .44), (.72, .2), (.8, -.1), (.62, -.4))], 5), np.linspace(w * .013, w * .004, 26), trim, 6)
        if mark: t.ball((0, .56 * h / 2, high(0, .56) + .5), w * .045, mark, many=16, squash=(1, 1, .6))
        if horns: [t.tube(curve([(q * w * .28, h * .40, w * .25), (q * w * .48, h * .54, w * .34), (q * w * .56, h * .72, w * .30), (q * w * .42, h * .88, w * .2)], 7), np.linspace(w * .055, w * .008, 22), horns, 12) for q in (-1, 1)]
    t.held = ("palm",)


def goggles(t, m, glass_, strap, r=2.7, gap=6.4, sides=40):
    t.glass = glass_
    for q in (-1, 1):
        with t.moved(shift(q * gap / 2, 0, 3.0) @ turn("X", math.pi / 2)): t.turned([[r * .84, -.8], [r * 1.05, -.8], [r * 1.12, .8], [r * 1.0, 1.5], [r * .84, 1.4], [r * .84, -.8]], m, sides, smooth=35); t.turned(curve([[.02, 1.25], [r * .5, 1.15], [r * .86, .8]], 4), m, 36, "glass"); t.turned([[.02, -.5], [r * .84, -.5]], plain("#0b0c0e", .5), 30)
        t.tube(curve([(q * (gap / 2 + r), .4, 3.0), (q * (gap / 2 + r + 2.0), 3.6, 3.0), (q * (gap / 2 + r + .6), 9, 2.8), (0, 11.4, 2.6)], 8), 1.0, strap, 8, flat=.3)
    t.tube(curve([(-gap / 2 + r * .9, -.2, 3.3), (0, -1.2, 3.8), (gap / 2 - r * .9, -.2, 3.3)], 5), .5, m, 9); t.held = ("palm",)


def halfmask(t, body, metal_, strap, cans=2, r=2.2):
    """For mouth and nose, with filters."""
    L = [[((1 - q) * 5.4 * math.cos(a), -.8 - 5.0 * (1 - (1 - q) ** 2.1) ** .8, 5.6 + (1 - q) * 5.0 * math.sin(a) * (1.15 if math.sin(a) > 0 else .95)) for a in np.arange(56) / 56 * TAU] for q in np.linspace(0, .985, 18)]; t.sheet(L, body, round_v=True, smooth=70, flip=True); t.sheet([[(x * .92, y + .4, 5.6 + (z - 5.6) * .92) for x, y, z in l] for l in L], plain("#121314", .7), round_v=True); t.tube([(5.4 * math.cos(a), -.7, 5.6 + 5.0 * math.sin(a) * (1.15 if math.sin(a) > 0 else .95)) for a in np.arange(48) / 48 * TAU], .5, rubber(), 10, closed=True)
    for q in ((-1, 1) if cans == 2 else (0,)):
        with t.moved(shift(q * 4.0, -4.0 if q else -5.6, 4.4) @ turn("Z", q * .7) @ turn("X", math.pi / 2)): t.turned([[.05, -.8], [r * .7, -.8], [r * .7, .4], [r, .6], [r * 1.04, 1.0], [r * 1.04, 2.4], [r, 2.8], [r * .85, 2.9], [r * .82, 2.6], [.05, 2.6]], metal_, 40, smooth=35); [t.ball((r * .5 * math.cos(a), r * .5 * math.sin(a), 2.6), r * .09, plain("#060606", .9), many=8) for a in np.arange(6) / 6 * TAU]
    for z in (8.0, 3.4): [t.tube(curve([(q * 5.2, -.6, z), (q * 7.6, 3, z), (q * 5.6, 8.4, z), (0, 10, z)], 7), .7, strap, 7, flat=.3) for q in (-1, 1)]
    t.held = ("palm",)


def boots(t, s, sole, trim=None, h=24., extra=None):
    for q in (-1, 1):
        with t.moved(shift(q * 7.2, 0, 0) @ turn("Z", q * .12)):
            L = []
            for u in np.linspace(0, 1, 16):
                z = 1.8 + u * (h - 1.8); front = 9.6 * max(0, 1 - ((z - 1.8) / 7.4) ** 1.7 if z < 9.2 else 0); r = 4.1 + .7 * u - .5 * math.sin(math.pi * min(1, u * 1.4)); L.append([(r * .92 * math.cos(a), (r + (front if math.sin(a) < 0 else 0) * abs(math.sin(a)) ** .8) * math.sin(a) + 1.5, z + .15 * math.sin(4 * a + u * 9)) for a in np.arange(30) / 30 * TAU])
            t.sheet([[(p[0] * .02, p[1] * .4, p[2]) for p in L[0]]] + L + [[(p[0] * .84, (p[1] - 1.5) * .84 + 1.5, p[2] - 1.2) for p in L[-1]], [(p[0] * .1, 1.5, p[2] - 4) for p in L[-1]]], s, round_v=True, smooth=75); f = [(4.4 * math.cos(a), (4.6 + (9.9 if math.sin(a) < 0 else .2) * abs(math.sin(a)) ** .8) * math.sin(a) + 1.5) for a in np.arange(36) / 36 * TAU]
            with t.moved(shift(0, 0, 1.0)): t.plate(f, 2.0, sole, bevel=.35)
            if trim: [ring(t, 4.5, .35, trim, (0, 1.5, z), many=30, sides=7) for z in (h * .55, h * .97)]
            if extra: extra()


def cloak(t, s, trim, h=11., w=17., seed=1, clasp=None):
    """Folded over itself, its collar up."""
    folded(t, w * 1.7, w * 1.25, h * .62, s, 5, seed); g = random.Random(seed); L = [[(w * (.5 - .05 * u) * math.cos(a) * (1 + .05 * math.sin(5 * a)), w * .36 * math.sin(a) * (1 + .05 * math.sin(5 * a)) + w * .12, h * .6 + u * h * .42 + .3 * math.sin(3 * a)) for a in np.linspace(-1.2, math.pi + 1.2, 44)] for u in np.linspace(0, 1, 9)]; t.sheet(L, s, smooth=80); t.sheet([[(x * .95, y * .95 + .1, z) for x, y, z in l] for l in L], s, smooth=80, flip=True); t.tube([L[-1][k] for k in range(44)], .3, trim, 8); c = clasp or trim; [t.ball((q * w * .20, -w * .26, h * .72), .9, c, many=16, squash=(1, .6, 1)) for q in (-1, 1)]; t.tube(curve([(-w * .2, -w * .28, h * .7), (0, -w * .33, h * .62), (w * .2, -w * .28, h * .7)], 6), .18, c, 6)


def gloves(t, s, palm=None, trim=None):
    for q in (-1, 1):
        with t.moved(shift(q * 6.4, 0, 1.4) @ turn("Z", q * -.18)):
            def hand():
                t.ball((0, 0, 0), 4.2, s, many=26, squash=(1.0, 1.1, .38)); [t.tube(curve([(x, 3.2, 0), (x * 1.15, 6.0, .5), (x * 1.2, 8.8 - abs(x - .4) * .5, .1)], 5), np.linspace(1.12, .85, 11), s, 12) for x in (-3.0, -1.0, 1.1, 3.1)]; t.tube(curve([(q * -3.0, -1.2, 0), (q * -5.6, 1.0, .4), (q * -6.6, 3.4, .2)], 5), np.linspace(1.3, .95, 11), s, 12); t.tube(curve([(0, -3, 0), (0, -6.5, 0), (0, -9.5, .1)], 5), np.linspace(3.0, 3.9, 11), s, 20, flat=.5)
            t.melted(hand, .32, 5, 2600, s)
            if trim: t.tube([(3.9 * math.cos(a), -9.4, 1.95 * math.sin(a)) for a in np.arange(30) / 30 * TAU], .3, trim, 8, closed=True)


def finger_ring(t, m, stone_=None, r=1.05, head="gem", skin="solid"):
    with t.moved(shift(0, 0, r + .15) @ turn("X", math.pi / 2)): t.sheet([[((r + .12 * math.cos(b)) * math.cos(a), (r + .12 * math.cos(b)) * math.sin(a), (.18 + .28 * max(0, math.sin(a)) ** 3) * math.sin(b)) for b in np.arange(12) / 12 * TAU] for a in np.arange(52) / 52 * TAU], m, round_u=True, round_v=True)
    z = 2 * r + .2
    if head == "gem" and stone_: t.turned([[.3, z - .1], [.62, z], [.66, z + .25], [.55, z + .3]], m, 24); t.turned([[.55, z + .15], [.6, z + .32], [.38, z + .58], [.02, z + .6]], stone_, 10, skin, smooth=15)
    if head == "plate": t.turned([[.3, z - .1], [.95, z], [1.0, z + .15], [.95, z + .28], [.02, z + .28]], m, 30); t.turned([[.02, z + .3], [.75, z + .3], [.8, z + .25]], stone_ or m, 30)
    if head == "flower" and stone_: [t.tube(curve([(0, 0, z), (.5 * math.cos(a), .5 * math.sin(a), z + .3), (.85 * math.cos(a), .85 * math.sin(a), z + .22)], 4), np.linspace(.12, .26, 9), stone_, 8, flat=.4) for a in np.arange(6) / 6 * TAU]; t.ball((0, 0, z + .3), .2, m, many=12)
    t.held = ("palm",)


# --- Tools and food -----------------------------------------------------------------------------------------------------------------------------------------------
def hammer(t, head, haft, long=32., w=11., r=2.6, sides=8, claw=False):
    t.tube(curve([(0, -long * .5, r), (.2, 0, r), (0, long * .5, r)], 8), np.interp(np.arange(17), [0, 8, 16], [1.35, 1.0, 1.15]), haft, 14)
    with t.moved(shift(0, long * .46, r) @ turn("Y", math.pi / 2)): t.turned([[.05, -w / 2], [r * .85, -w / 2], [r, -w * .42], [r, -w * .2], [r * .78, -w * .14], [r * .78, w * .14], [r, w * .2], [r, w * .42], [r * .85, w / 2], [.05, w / 2 - .25]], head, sides, smooth=25)
    t.held = ("bar", (0, -long * .3, r))


def horn(t, s, band, long=30., r=3.6, bend=.5, open_=True, z=None):
    P = curve([(-long * .45, 0, r), (-long * .1, -long * .12 * bend, r), (long * .2, -long * .02, r * 1.1), (long * .45, long * .28 * bend, r * 1.5)], 12); n = len(P); t.tube(P, np.linspace(r, r * .12, n) * (1 + .02 * np.sin(np.arange(n) * 1.9)), s, 28)
    for k in (0, int(n * .3), int(n * .75)): w = P[min(k + 1, n - 1)] - P[max(0, k - 1)]; ring(t, np.linspace(r, r * .12, n)[k] * 1.03, r * .09, band, tuple(P[k]), tuple(w), 32, 8)
    if open_: w = P[1] - P[0]; at(t, tuple(P[0] - w * .12), lambda: t.turned([[.02, 0], [r * .82, 0], [r * .84, .3]], plain("#0c0a08", .9), 28), tuple(-w))


def loaf(t, s, crust=None, w=9., seed=1, slashes=4):
    lump(t, (0, 0, w * .30), w * .62, seed, s, (1.35, .95, .56), .08, 40)
    if crust: [t.tube(curve([(x - w * .12, -w * .40, w * .5), (x, 0, w * .64), (x + w * .12, w * .40, w * .5)], 6), np.interp(np.arange(13), [0, 6, 12], [.1, w * .07, .1]), crust, 8, flat=.4) for x in np.linspace(-w * .42, w * .42, slashes)]


def strips(t, s, many=7, long=16, w=2.4, tie=None, seed=1):
    g = random.Random(seed)
    for k in range(many): y = (k - many / 2) * w * .55; z = .5 + (k % 3) * .8; t.tube(curve([(-long / 2 + g.uniform(-1, 1), y, z), (-long * .2, y + g.uniform(-.5, .5), z + .5), (long * .2, y + g.uniform(-.5, .5), z), (long / 2 + g.uniform(-1, 1), y, z + .4)], 6), w * .55 * (1 + .1 * np.sin(np.arange(19) * 1.3 + k)), s, 9, flat=.32)
    if tie: t.tube([(0, w * many * .36 * math.cos(a), 1.6 + 1.9 * math.sin(a)) for a in np.linspace(0, TAU * 2, 60)], .22, tie, 6); 
    t.held = ("palm",)


def device(t, w, d, h, s, trim, parts=(), glow=None, r=None):
    """A small machine: a housing with things on it. `parts`: (kind, x, y, size, stuff) in shares of its top."""
    t.glow = glow; box(t, (0, 0, 0), (w, d, h), s, r or min(w, d, h) * .16)
    for kind, x, y, k, m in parts:
        p = (x * w / 2, y * d / 2, h)
        if kind == "knob": knob(t, p, (0, 0, 1), k, m)
        if kind == "dial": dial(t, p, (0, 0, 1), k, m, plain("#e6dfcb", .5), plain("#8f2a1c", .4))
        if kind == "lamp": at(t, p, lambda: (t.turned([[.02, 0], [k * 1.25, 0], [k * 1.25, k * .35], [.02, k * .35]], m, 22), t.ball((0, 0, k * .4), k, m, "glow", 16)))
        if kind == "grille": [box(t, (p[0] + (i - 2) * k * .4, p[1], h - .02), (k * .16, k * 1.7, k * .10), m, .01) for i in range(5)]
        if kind == "screen": box(t, (p[0], p[1], h - .03), (k * 2, k * 1.3, .12), plain("#07090b", .12), .03); [box(t, (p[0] - k * .3 + i * .1, p[1] + (i - 1) * k * .32, h + .06), (k * (1.2 - .3 * i), k * .10, .05), m, .01, "glow") for i in range(3)]
        if kind == "mast": rod(t, p, (p[0] + k * .3, p[1], h + k * 5), k * .14, m, 8); t.ball((p[0] + k * .3, p[1], h + k * 5), k * .3, m, many=10)
        if kind == "bolt": at(t, p, lambda: t.turned([[.02, 0], [k, 0], [k, k * .5], [.02, k * .6]], m, 6, smooth=20))
    t.held = ("palm",) if max(w, d) < 26 and h < 16 else None


def disc_ear(t, m, second, r=6., h=9., glow=None):
    """A funnel or dish to listen with."""
    t.glow = glow; L = curve([[.9, 0], [1.0, h * .3], [r * .35, h * .55], [r * .8, h * .82], [r, h]], 6); t.turned([*L, *[[max(.05, a - .3), b] for a, b in L[::-1]], [.9, 0]], m, 64); ring(t, r, .28, second, (0, 0, h), many=64, sides=8); t.turned([[.05, -1.8], [1.5, -1.8], [1.6, -1.2], [1.1, 0], [.05, .1]], second, 32); t.held = ("stem", 1.4)


def crystals(t, s, many=9, high=12, r=2., base=None, skin="solid", seed=1):
    g = random.Random(seed)
    if base: lump(t, (0, 0, high * .12), high * .42, seed, base, (1.2, 1, .42), .25, 26)
    for k in range(many): a, q = g.uniform(0, TAU), (g.uniform(.15, .5) * high * .6 if k else 0); gem(t, (q * math.cos(a), q * math.sin(a), high * .10), r * g.uniform(.5, 1) * (1.2 if not k else 1), high * (1 if not k else g.uniform(.35, .8)), 6, s, skin, (math.cos(a) * q / high * 1.5, math.sin(a) * q / high * 1.5, 1))


def plant(t, s, stem, many=9, h=14., pot_=None, seed=1, wide=.5, flower=None):
    """Leaves out of a pot. `flower`: stuff of a bloom on some of them."""
    g = random.Random(seed); z0 = 0
    if pot_: p, soil, r, ph = pot_; pot(t, [[r * .7, 0], [r * .8, ph * .3], [r, ph]], p, 40, thick=r * .07, full=(soil, ph * .86)); z0 = ph * .84
    for k in range(many):
        a = TAU * k / many + g.uniform(-.3, .3); l = h * g.uniform(.7, 1.05); q = l * wide * g.uniform(.7, 1.2); C = curve([(0, 0, z0), (q * .25 * math.cos(a), q * .25 * math.sin(a), z0 + l * .5), (q * .65 * math.cos(a), q * .65 * math.sin(a), z0 + l * .9), (q * math.cos(a), q * math.sin(a), z0 + l * .85)], 5)
        if flower and k % 3 == 0: t.tube(C, h * .012, stem, 6); e = C[-1]; [t.tube(curve([tuple(e), tuple(e + np.array([math.cos(b), math.sin(b), .5]) * h * .07), tuple(e + np.array([math.cos(b), math.sin(b), .3]) * h * .14)], 3), np.linspace(h * .012, h * .035, 7), flower, 7, flat=.35) for b in np.arange(5) / 5 * TAU]; t.ball(tuple(e + [0, 0, h * .02]), h * .025, stem, many=10)
        else: w = np.interp(np.linspace(0, 1, len(C)), [0, .35, .7, 1], [.012, .05, .045, .004]) * h; b = np.array([-math.sin(a), math.cos(a), 0]); t.sheet([[tuple(c + b * w[i] * x + np.array([0, 0, abs(x) * w[i] * .4])) for x in (-1, -.5, 0, .5, 1)] for i, c in enumerate(C)], s, smooth=80); t.sheet([[tuple(c + b * w[i] * x + np.array([0, 0, abs(x) * w[i] * .4 - .04])) for x in (-1, -.5, 0, .5, 1)] for i, c in enumerate(C)], s, smooth=80, flip=True)


def creature(t, s, r=4., squash=(1.2, .9, .7), at_=(0, 0, 0), ears=0, tail=None, eye=None, seed=1, legs=None):
    """Something small, curled up asleep."""
    x, y, z = at_; lump(t, (x, y, z + r * squash[2]), r, seed, s, squash, .07, 26); hx, hy = x + r * squash[0] * .75, y - r * .35; t.ball((hx, hy, z + r * .5), r * .5, s, many=20, squash=(1.1, 1, .85)); t.ball((hx + r * .42, hy - r * .1, z + r * .38), r * .24, s, many=14)
    if ears: [t.tube(curve([(hx - r * .1, hy + q * r * .25, z + r * .8), (hx - r * .25, hy + q * r * .35, z + r * (.8 + ears * .5)), (hx - r * .45, hy + q * r * .38, z + r * (.8 + ears * .8))], 4), np.linspace(r * .15, r * .03, 9), s, 8, flat=.5) for q in (-1, 1)]
    if tail: t.tube(curve([(x - r * squash[0] * .9, y, z + r * .4), (x - r * squash[0] * 1.1, y - r * .8, z + r * .25), (x - r * .2, y - r * 1.2, z + r * .22), (x + r * .5, y - r * 1.05, z + r * .2)], 7), np.linspace(r * .22, r * .06, 22), tail, 10)
    if eye: [t.tube(curve([(hx + r * (.22 + e * .1), hy - r * .42 + e * .0, z + r * .58), (hx + r * (.3 + e * .1), hy - r * .46, z + r * .54), (hx + r * (.38 + e * .1), hy - r * .42, z + r * .58)], 3), r * .03, eye, 5) for e in (0,)]


def bird(t, s, beak, at_=(0, 0, 0), r=3., spin=0., wing=None):
    with t.moved(shift(*at_) @ turn("Z", spin)):
        t.ball((0, 0, r * 1.3), r, s, many=22, squash=(1.25, .85, .95)); t.ball((r * 1.0, 0, r * 2.35), r * .55, s, many=18); t.tube(curve([(r * 1.4, 0, r * 2.35), (r * 1.75, 0, r * 2.28), (r * 2.0, 0, r * 2.12)], 3), np.linspace(r * .16, r * .02, 7), beak, 8); t.tube(curve([(-r * .9, 0, r * 1.3), (-r * 1.9, 0, r * 1.15), (-r * 2.6, 0, r * .9)], 4), np.linspace(r * .5, r * .3, 9), s, 10, flat=.25); [t.ball((r * 1.15, q * r * .42, r * 2.45), r * .08, plain("#050505", .1), many=8) for q in (-1, 1)]; [t.tube(curve([(r * .7, q * r * .8, r * 1.6), (-r * .3, q * r * .95, r * 1.4), (-r * 1.6, q * r * .55, r * 1.15)], 5), np.linspace(r * .5, r * .12, 11), wing or s, 9, flat=.3) for q in (-1, 1)]; [rod(t, (0, q * r * .3, r * .5), (r * .1, q * r * .3, 0), r * .06, beak, 6) for q in (-1, 1)]


# --- Loads and shoes ----------------------------------------------------------------------------------------------------------------------------------------------
def roll(t, long, r, s, core=None):
    """A roll of something flat, lying along x."""
    L = [[(x, (r * (.25 + .75 * a / (TAU * 4))) * math.sin(a), r - (r * (.25 + .75 * a / (TAU * 4))) * math.cos(a)) for x in np.linspace(-long / 2, long / 2, 8)] for a in np.linspace(0, TAU * 4, 90)]; t.sheet(L, s, smooth=80); t.sheet([[(p[0], p[1] * 1.012, r + (p[2] - r) * 1.012) for p in row] for row in L], s, smooth=80, flip=True); core and rod(t, (-long / 2 - 4, 0, r), (long / 2 + 4, 0, r), r * .24, core, 16)


def jars(t, r, h, liquid, glass, cap, n=(3, 2), w=48, d=34, wood_=None, hay=True, glow=None):
    t.glass = glass; t.glow = glow; crate(t, w, d, h * .7, wood_ or wood("#a8864f", "#d0b07a"), brass(.2), 3, .4)
    for k in range(n[0] * n[1]):
        with t.moved(shift((k % n[0] - (n[0] - 1) / 2) * w / n[0] * .94, (k // n[0] - (n[1] - 1) / 2) * d / n[1] * .94, 2)): bottle(t, curve([[r * .8, 0], [r, h * .06], [r, h * .62], [r * .62, h * .78], [r * .62, h * .92]], 3), cap, r * .06, 30); t.turned(curve([[.02, h * .04], [r * .84, h * .07], [r * .88, h * .5], [.02, h * .52]], 3), liquid, 24, "glow" if glow else "solid"); t.turned([[.05, h * .88], [r * .72, h * .88], [r * .72, h * 1.0], [.05, h * 1.02]], cap, 24, smooth=30)
    if hay: _hay(t, w * .9, d * .9, 2, wood("#b89a55", "#dcc27c", 0, 2.), 80, 3, 4)


def shoe(t, s, sole, trim, x=0, y=0, a=0., heel=3.2, ribbon=None):
    """A dancing shoe: closed over the toes, open behind them, on a small heel. Its toe to the front."""
    V = np.linspace(.004, .996, 54); W = lambda v: 3.7 * (math.sin(math.pi * min(.5, v * 1.35)) ** .62 if v < .37 else 1 - .34 * ((v - .37) / .4) ** 1.2 if v < .72 else .70 * max(.0, 1 - ((v - .72) / .28) ** 2.6) ** .5); up = lambda v: .3 + heel * (0 if v < .42 else (3 * k * k - 2 * k ** 3 if (k := (v - .42) / .58) < 1 else 1))
    high = lambda v: 1.5 + 2.6 * min(1, v / .40) ** .8 + (.0 if v < .6 else 1.5 * ((v - .6) / .4) ** 1.6); gap = lambda v: 0 if v < .34 else 1.18 * min(1, (v - .34) / .14) ** .5 - (.55 * ((v - .6) / .4) if v > .6 else 0)
    def row(v, k): w, h, z, g, L = W(v) * k + .02, high(v), up(v), gap(v), []; [L.append((w * math.copysign(abs(math.cos(b)) ** .72, math.cos(b)), -12.4 + 24.4 * v + (0 if k == 1 else .12 * (.5 - v) * 2), z + (1 - k) * 2 + max(0, h * .5 * (1 + math.copysign(abs(math.sin(b)) ** .8, math.sin(b)))) * (1 if k == 1 else .84 if g == 0 else .97))) for b in np.linspace(math.pi / 2 + g + .001, math.pi * 2.5 - g - .001, 40)]; return L
    with t.moved(shift(x, y, 0) @ turn("Z", a)):
        out, inn = [row(v, 1) for v in V], [row(v, .93) for v in V]; t.sheet(out, s, smooth=80); t.sheet(inn, silk("#e8dcc4", "#f6eeda"), smooth=80, flip=True); f = next(k for k, v in enumerate(V) if v >= .345); t.tube([*[r[0] for r in out[f:]], *[r[-1] for r in out[f:][::-1]]], .2, trim, 7, closed=True)
        t.tube([(0, -12.0 + 24 * v, up(v) - .06) for v in np.linspace(.02, .97, 30)], [max(.2, W(v) * .93) for v in np.linspace(.02, .97, 30)], sole, 20, flat=.10); t.tube([(0, 9.0, 0), (0, 9.1, heel * .5), (0, 9.4, heel * .86)], [1.15, 1.2, 1.9], sole, 18); t.ball((0, -12.0, .3 + high(.02) * .5), .62, s, many=16, squash=(1, 1, high(.02) * .8))
        t.ball((0, -12.4 + 24.4 * .33, .3 + high(.33) + .1), .55, trim, many=14)
        if ribbon:
            for q in (-1, 1): p = out[36][0 if q < 0 else -1]; t.sheet([[(p[0] + q * (6.5 * u), p[1] + 2.4 * math.sin(u * 3.4) + w, p[2] + .2 + 1.5 * math.sin(u * 2.4) * (1 - u) - (p[2] - .1) * u ** 1.4) for w in (-.55, .55)] for u in np.linspace(0, 1, 18)], ribbon, smooth=85); t.sheet([[(p[0] + q * (6.5 * u), p[1] + 2.4 * math.sin(u * 3.4) + w, p[2] + .14 + 1.5 * math.sin(u * 2.4) * (1 - u) - (p[2] - .1) * u ** 1.4) for w in (-.55, .55)] for u in np.linspace(0, 1, 18)], ribbon, smooth=85, flip=True)
