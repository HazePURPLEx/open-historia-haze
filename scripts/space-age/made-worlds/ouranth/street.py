# Open Historia — made worlds: the Ouranth's avenue of the captured star, and the hall of memories beside it (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# What stands in it and where. x to the right, y ahead (towards the star), z up; he stands at 0, 0. The aim: docs/design/races/cities/pictures/ouranth-2-avenue-of-the-star.jpg and ouranth-3-hall-of-memories.jpg. bake.py draws it or works its light out.
import numpy as np
from clay import *
from grown import LAMPS, STOPS, stop, hue, way

MILK, NACRE, LILAC, BONE, GOLDEN, DEEP = (lin(h) for h in ("#f6f3ec", "#eee4e2", "#d9d2e3", "#efe3d2", "#d8a444", "#3a3140"))
WARM, AMBER, VIOLET = np.array([1., .56, .22]), np.array([1., .42, .10]), np.array([.50, .24, 1.])
WATER = -60.; OPEN = 0.   # (neither a sea nor a bridge; ../street/bake.py asks for both)
WIDE = 16.; LONG = 104.   # (half) how wide the avenue is, and how far one walks up it
STAR, BIG = np.array([0., 760., 92.]), 47.   # where the star hangs, and its radius; worlds/ouranth-street.js draws the glow round it
HALL = (44., 84.)   # where the hall of memories opens, on the right
GROUNDS = [(-16.3, 16.3, -14., 106., 196, 720), (16.3, 42.5, 43., 85., 157, 252), (-16.3, 16.3, 106., 640., 40, 260)]
rising = lambda v: (1 - np.cos(v * np.pi / 2), np.sin(v * np.pi / 2))   # first straight up, then out: how all of theirs grows


def lamp(at, power, size=.3, colour=None): LAMPS.append((np.array(at, float), power, size, tuple(colour) if colour is not None else (1., .70, .46)))


# ---------------------------------------------------------------- windows
def pane(cols=4, rows=6, w=.5):
    """A window that ends in a point, 1 high: for Net.many."""
    u, q = np.meshgrid(np.linspace(-1, 1, cols + 1), np.linspace(0, 1, rows + 1), indexing="ij"); x = u * half(q) * w; p = np.stack([x, q, 0 * q], -1).reshape(-1, 3); i = np.arange(u.size).reshape(u.shape); a, b, c, d = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); return p, np.concatenate([np.stack([a, b, d], 1), np.stack([a, d, c], 1)]), np.tile([0., 0, 1], (len(p), 1)), np.maximum(1 - .55 * np.abs(u) ** 2 - .45 * q, .02).ravel()
def half(q): return np.maximum(1 - q ** 2.7, 0) ** .9 * (.86 + .20 * np.sin(np.pi * np.clip(q * 1.25, 0, 1)))
def frame(w=.5, thick=.09, out=.09, steps=7, rows=3):
    """What holds it: a round lip from foot to point to foot."""
    q = np.concatenate([np.linspace(0, 1, steps + 1) ** .8, (np.linspace(0, 1, steps + 1) ** .8)[-2::-1]]); s = np.concatenate([-np.ones(steps + 1), np.ones(steps)]); c = np.stack([s * half(q) * w, q], 1); c[steps] = [0, 1]; d = unit(np.gradient(c, axis=0)); o = np.stack([-d[:, 1], d[:, 0]], 1); a = np.linspace(0, np.pi, rows); p = np.concatenate([np.hstack([c + o * (thick * (.5 - .5 * np.cos(k))), np.full((len(c), 1), np.sin(k) * out)]) for k in a]); n = np.concatenate([np.hstack([o * -np.cos(k), np.full((len(c), 1), np.sin(k) + .15)]) for k in a]); m = len(c); i = np.arange(rows * m).reshape(rows, m); A, B, C, D = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); t = np.concatenate([np.stack([A, B, D], 1), np.stack([A, D, C], 1)]); f = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); wrong = (f * n[t[:, 0]]).sum(1) < 0; t[wrong] = t[wrong][:, ::-1]; return p, t, unit(n), np.ones(len(p))
def half_set(w, k): return pane(w=w), pane(2, 4, w), pane(2, 2, w), frame(w, .060 * k, .05 * k), frame(w, .020 * k, .075 * k), frame(w, .035 * k, .035 * k, 4, 2)
def tracery(w=.185, t=.0075):
    """Thin bars of gold before a tall window: one up its middle, and two that cross like stems."""
    P, T = [], []; q = np.linspace(0, .97, 9)
    for c in (0 * q, half(q) * w * np.sin(q * 7.5), -half(q) * w * np.sin(q * 7.5)): o = len(P); P += [[x + s * t, y, .012] for x, y in zip(c, q) for s in (-1, 1)]; T += [v for i in range(8) for v in ([o + 2 * i, o + 2 * i + 1, o + 2 * i + 3], [o + 2 * i, o + 2 * i + 3, o + 2 * i + 2])]
    return np.array(P, float), np.array(T), np.tile([0., 0, 1], (len(P), 1)), np.ones(len(P))
TRACE = tracery()
SMALL, TALL = half_set(.27, 1.1), half_set(.185, .62)   # (those of a tower, and the tall ones behind the terraces)


def windows(n, at, out, size, near=2, bright=1., asleep=.16, of=None):
    """Windows at those places, each upright, looking to `out`. near: 2 with a lip of pearl and a line of gold, 1 the line only, 0 light alone. Some sleep: they are dark."""
    at, out = np.asarray(at, float).reshape(-1, 3), np.broadcast_to(np.asarray(out, float), (len(np.asarray(at).reshape(-1, 3)), 3)); m = len(at)
    if not m: return
    up = np.tile([0, 0, 1.], (m, 1)); PANE, PANE2, PANE3, LIP, LINE, LINE2 = of or SMALL; shape = (PANE3, PANE2, PANE)[near]; much = np.where(n.r.uniform(0, 1, m) < asleep, .035, n.r.uniform(.45, 1.25, m)) * bright; k = shape[3]; g = (much[:, None, None] * (k[None, :, None] ** 1.5) * mix(AMBER, WARM * 1.12, k[None, :, None])).reshape(-1, 3) * 2.1
    n.many(shape, at + out * .02, up, out, size, WARM * .4, GLOW, .3, glow=g); flat = lambda d: np.broadcast_to(d, (m, 3))
    if near: n.many(LINE if near > 1 else LINE2, at, up, out, np.asarray(size) * 1.02, flat(GOLDEN), GOLD, .30)
    if near and of is TALL: n.many(TRACE, at, up, out, np.asarray(size), flat(GOLDEN), GOLD, .30)
    if near > 1: n.many(LIP, at, up, out, np.asarray(size) * 1.03, flat(NACRE), PEARL, .25)


# ---------------------------------------------------------------- what the houses are made of
def terraces(n, side, X, y0, y1, levels, lobe=13., step=.24, near=2, bare=(), seed=0):
    """A front of terraces along the avenue: tall rooms behind pointed windows, and over them a wave of pearl that grows out of the wall like the lip of a shell. X: where the lowest wall stands; levels: (foot, height, how far its wave reaches out, how far its wall stands back)."""
    s = side; g = np.random.default_rng(seed * 7 + 3)
    for k, (z, h, out, set_) in enumerate(levels):
        ph = g.uniform(0, TAU, 3); wide = lobe * (1, .82, 1.25)[k % 3]; gap = (3.1, 2.3, 2.1)[k % 3] if near else 3.4
        for a, b in ([(y0, y1)] if k not in bare else [(y0, HALL[0] - 1.8), (HALL[1] + 1.8, y1)]):
            m = max(8, int((b - a) / step)); wob = lambda y: np.abs(np.cos(y * np.pi / wide + ph[0] + .5 * np.sin(y * .11 + ph[1]))) ** .7; big = lambda y: .78 + .22 * np.sin(y * .083 + ph[2]); reach = lambda y: out * (.34 + .66 * wob(y)) * big(y); top = lambda y: h * (.93 + .07 * wob(y)); fl = lambda y: np.abs(np.sin(y * np.pi / (wide / 9) + ph[0] * 9 / 1.)) ** .7; low = .46; wall = X + set_
            def f(u, v, o=0.): y = mix(a, b, u); x, q = rising(v); return s * (wall + .10 - reach(y) * x + o * (1 - q)), y, z + top(y) * (low + (1 - low) * q) - o * x + .05 * fl(y) * np.sin(np.pi * v)
            n.sheet(f, m, 16 if near > 1 else 8, lambda u, v: tuple(c * (.78 + .22 * fl(mix(a, b, u))) for c in hue("#e6d6d2", "#eae0e4", "#dcd2e8", "#f3eff4")(v)), PEARL, s > 0, .24, glow=lambda u, v: tuple(c * .07 * (1 - v) ** 2.4 * (.5 + .5 * wob(mix(a, b, u))) for c in WARM))
            y = np.linspace(a, b, m + 1); lip = np.stack([s * (wall + .1 - reach(y)), y, z + top(y)], -1); n.tube(lip + [0, 0, .02], .085, 8 if near > 1 else 5, GOLDEN, GOLD, .25)
            rail = lambda u, v: (lambda y: (s * (wall + .22 - reach(y) - .28 * v ** 2), y, z + top(y) + .95 * v))(mix(a, b, u)); n.sheet(rail, m, 4, LILAC, PEARL, s > 0, .2); n.sheet(lambda u, v: (lambda p: (p[0] + s * .07, p[1], p[2]))(rail(u, v)), m, 3, LILAC, PEARL, s < 0, .2); n.tube(lip + [-s * .16, 0, .97], .04, 6, GOLDEN, GOLD, .25)
            n.sheet(lambda u, v: (lambda y: (s * mix(wall + .2 - reach(y), wall + 6., v), y, z + top(y) + .03))(mix(a, b, u)), m // 2, 3, BONE, CLAY, s < 0, .5)
            if near > 1:   # (Lines of gold where one shell grows beside the next.)
                for c in np.arange(np.ceil(a / (wide / 3)) * wide / 3, b, wide / 3): u = (c - a) / (b - a); v = np.linspace(.03, .98, 16); n.tube(np.stack([*(np.broadcast_arrays(*f(np.full(16, u), v)))], -1) + [-s * .02, 0, -.02], .026, 6, GOLDEN, GOLD, .25)
            c = np.arange(a + gap * .6, b - gap * .4, gap); tall = h * .68 * (.90 + .16 * wob(c)); w = np.stack([np.full(len(c), s * (wall - .04)), c, np.full(len(c), z + (.9 if k else .55))], -1)
            n.sheet(lambda u, v: (s * wall, mix(a, b, u), z + h * v), max(8, m // 4), 6, lambda u, v: hue("#e0cfcc", "#e6dce0", "#e0d6e6")(v), PEARL, s > 0, .35, glow=lambda u, v: tuple(c * .035 * (1 - v) + 0 * u for c in WARM)); windows(n, w, (-s, 0, 0), tall, near, 1.15 if k == 0 else 1., of=TALL)
            if near:   # (Stems between the windows, that grow over into the wave.)
                for q in c[:-1] + gap / 2: v = np.linspace(0, 1, 9); n.tube(np.stack([s * (wall - .04 - .50 * v ** 4), np.full(9, q), z + h * .66 * v], -1), .13 + .08 * (1 - v) ** 4 + .10 * v ** 3, 8, NACRE, PEARL, .22)


def collar(n, x, y, z, r0, r1, h, near=1, lit=.3, sides=56, folds=10):
    """A terrace round a stem: the lip of a shell with an edge of gold."""
    def f(u, v): a = u * TAU; o, q = rising(v); r = r0 + (r1 - r0) * o * (1 + .05 * np.cos(a * folds)); return x + np.cos(a) * r, y + np.sin(a) * r, z + h * q
    n.sheet(f, sides, 10 if near else 6, hue("#ead9c9", "#eee3e2", "#e0d6e8", "#f6f1ec") and (lambda u, v: hue("#ead9c9", "#eee3e2", "#e0d6e8", "#f6f1ec")(v)), PEARL, False, .26, glow=lambda u, v: tuple(c * lit * (1 - v) ** 2 for c in WARM), shut=True); a = np.linspace(0, TAU, sides, endpoint=False); r = r1 * (1 + .05 * np.cos(a * folds)); edge = np.stack([x + np.cos(a) * r, y + np.sin(a) * r, np.full(sides, z + h)], -1); n.tube(edge, max(.07, r1 * .012), 6 if near else 4, GOLDEN, GOLD, .25, shut=True)
    n.sheet(lambda u, v: (x + np.cos(u * TAU) * mix(r1, r0 * .8, v), y + np.sin(u * TAU) * mix(r1, r0 * .8, v), z + h + .02 + 0 * u), sides, 2, BONE, CLAY, False, .5, shut=True); n.sheet(lambda u, v: (x + np.cos(u * TAU) * r1 * (1.0 + .02 * v), y + np.sin(u * TAU) * r1 * (1. + .02 * v), z + h + 1. * v), sides, 2, LILAC, PEARL, False, .22, shut=True)


def spire(n, x, y, r, h, near=1, rings=(.16, .34), seed=0, foot=0.):
    """A tower that ends in a needle: folds that wind up round it, windows between them."""
    g = np.random.default_rng(seed + 5); folds = 9 if near else 7; tw = g.uniform(.5, 1.1) * (1 if seed % 2 else -1); prof = lambda v: r * ((1 - v) ** .72 * (.62 + .38 * (1 - v)) + .004) * (1 + .09 * np.sin(v * 17 + seed)); fold = lambda a, v: 1 + .11 * np.abs(np.sin((a + tw * v * TAU) * folds / 2)) ** .6
    f = lambda u, v: (x + np.cos(u * TAU) * prof(v) * fold(u * TAU, v), y + np.sin(u * TAU) * prof(v) * fold(u * TAU, v), foot + h * v); n.sheet(f, 90 if near else 42, 70 if near else 26, lambda u, v: tuple(c * (.72 + .28 * np.abs(np.sin((u + tw * v) * TAU * folds / 2)) ** .5) for c in hue("#ead8c8", "#eee4e0", "#e0d8ea", "#f3eef2")(v)), PEARL, False, .28, glow=lambda u, v: tuple(c * .05 * (1 - v) + 0 * u for c in WARM), shut=True)
    if near:
        for i in range(folds): v = np.linspace(.0, .97, 60); a = i * TAU / folds - tw * v * TAU; n.tube(np.stack([x + np.cos(a) * prof(v) * 1.005, y + np.sin(a) * prof(v) * 1.005, foot + h * v], -1), .05 + .05 * (1 - v), 5, GOLDEN, GOLD, .25)
    n.tube([[x, y, foot + h * .97], [x, y, foot + h * 1.06]], [r * .03, .02], 5, GOLDEN, GOLD, .25)
    rows, at, out = 3.9 if near else 5.2, [], []
    for i, z in enumerate(np.arange(3., h * .80, rows)):
        v = z / h; R = prof(v); m = max(3, int(TAU * R / (2.9 if near else 4.2)))
        for a in (np.arange(m) + .5 * (i % 2)) / m * TAU:
            d = np.array([np.cos(a), np.sin(a), 0.]);
            if d[0] * np.sign(-x) < -.25 or (y > 120 and d[1] > .45) or abs(z - h * rings[0]) < 2.5 or abs(z - h * rings[1]) < 2.5: continue
            at.append([x + d[0] * R * 1.10, y + d[1] * R * 1.10, foot + z]); out.append(d)
    if at: windows(n, np.array(at), np.array(out), 2.5 if near else 3.0, 1 if near else 0, 1.1, .22)
    for v in rings: collar(n, x, y, foot + h * v - r * .55, prof(v) * 1.02, prof(v) * 1.02 + r * .75, r * .55, near, .34, 64 if near else 30)


def shell_tree(n, x, y, r, h, foot=0., stem=.13):
    """A great lip of pearl on one stem that carries a garden floor: the sweeping roofs beside the avenue."""
    folds = 14; fl = lambda u: np.abs(np.sin(u * np.pi * folds)) ** .7
    def f(u, v, o=0.): q = rising(v ** 1.15); R = r * stem + r * (1 - stem) * q[0] * (1 + .07 * np.cos(u * TAU * folds / 2)) - o; return x + np.cos(u * TAU) * R, y + np.sin(u * TAU) * R, foot + (h - foot) * q[1] + .05 * r * fl(u) * v ** 3
    n.sheet(f, folds * 12, 40, lambda u, v: tuple(c * (.74 + .26 * fl(u)) for c in hue("#e6d2c2", "#efe5e0", "#ddd2e8", "#f6f2ee")(v)), PEARL, False, .22, glow=lambda u, v: tuple(c * .16 * (1 - v) ** 1.5 + 0 * u for c in WARM), shut=True)
    for i in range(folds): v = np.linspace(.02, 1., 30); n.tube(np.stack(np.broadcast_arrays(*f(np.full(30, i / folds), v, -.015)), -1), .04, 6, GOLDEN, GOLD, .25)
    u = np.linspace(0, 1, folds * 10, endpoint=False); e = np.stack(np.broadcast_arrays(*f(u, np.ones(len(u)))), -1); n.tube(e, .12, 8, GOLDEN, GOLD, .25, shut=True); n.sheet(lambda u, v: (lambda p: (mix(x, p[0], v), mix(y, p[1], v), mix(h + .1, p[2] + .02, v)))(f(u, np.ones_like(u))), folds * 6, 4, BONE, CLAY, False, .5, shut=True)


def crystal(n, at, h=1.5, r=.36, bright=1., ring=True, light=10.):
    """A violet crystal that burns by itself: two points, six sides."""
    x, y, z = at; a = np.linspace(0, TAU, 7)[:6] + .3; belt = np.stack([x + np.cos(a) * r, y + np.sin(a) * r, np.full(6, z)], 1); up, low = np.array([x, y, z + h * .5]), np.array([x, y, z - h * .5]); P, N, G = [], [], []
    for i in range(6):
        for tip, sign in ((up, 1), (low, -1)):
            A, B = belt[i], belt[(i + 1) % 6]; m = (A + B) / 2; w = unit(np.cross(B - A, tip - A)) * sign; k = .55 + .75 * ((i * 5 + (sign > 0)) % 6) / 5; tri = [A, B, m, tip]; P += [A, B, tip, m]; N += [w] * 4; G += [VIOLET * 1.5 * k, VIOLET * 1.5 * k, VIOLET * .8 * k + .10, VIOLET * 2.2 * k + .9 * k]
    T = []
    for q in range(12): o = q * 4; A, B, tip, m = o, o + 1, o + 2, o + 3; T += [[A, m, tip], [m, B, tip]] if q % 2 == 0 else [[m, A, tip], [B, m, tip]]
    n.add(np.array(P), np.array(N), np.array(T), VIOLET, GLOW, .1, np.array(G) * bright)
    edge = lambda p, q: n.tube([p, q], .006 + r * .012, 4, lin("#e9dcff"), GLOW, glow=np.array([.95, .80, 1.5]) * 1.3 * bright); [(edge(belt[i], up), edge(belt[i], low)) for i in range(6)]
    if ring: b = np.linspace(0, TAU, 40, endpoint=False); n.tube(np.stack([x + np.cos(b) * r * 1.5, y + np.sin(b) * r * 1.5, z + .10 * np.cos(b + 1) * r], -1), .016 + r * .02, 6, GOLDEN, GOLD, .2, shut=True)
    if light: lamp((x, y, z), light, r * 1.2, (.62, .36, 1.))


# ---------------------------------------------------------------- the train: a shell that opens
def train(n, x, y, long=19., wide=2.65, high=4.7):
    """Petals of pearl laid one over the other, a wide door to the avenue, and nothing inside but light: they have no use for seats."""
    n.push((x, y, 0)); body = lambda t: np.maximum(1 - np.abs(t) ** 3.2, 0) ** .55; door = lambda t: np.maximum(1 - np.abs((t - .04) / .46) ** 5, 0) ** .5; lo, top, far = np.radians(-55), np.radians(66), np.radians(235); first = lambda t: mix(lo, top, door(t))
    def ring(t, a, o=0.): b = body(t); return np.cos(a) * (wide + o) * b, t * long / 2, .55 + high * .40 * b + np.sin(a) * (high * .56 + o) * b * np.where(np.sin(a) < 0, .90, 1)
    lay_ = lambda t, a: ((t * 3.6 + a * .62 + 9) % 1); petal = lambda t, a: .46 * lay_(t, a) ** 1.5 * body(t)
    def skin(u, v): t = mix(-.995, .995, v); a = mix(first(t), far, u); return ring(t, a, petal(t, a) * smooth(0, .06, u))
    n.sheet(skin, 90, 300, lambda u, v: (lambda q: tuple(c * (.46 + .54 * q ** .45) for c in hue("#e4d2cb", "#eee4e6", "#d8cfe6", "#f7f3ef")(q)))(lay_(mix(-.995, .995, v), mix(first(mix(-.995, .995, v)), far, u))), PEARL, True, .18)
    n.sheet(lambda u, v: (lambda t: ring(t, mix(first(t), far, u), -.22))(mix(-.90, .90, v)), 40, 120, hue("#f2e2cf", "#f7efe6") and (lambda u, v: hue("#f0dcc6", "#f8f1ea")(u)), PEARL, False, .3, glow=lambda u, v: tuple(c * (.16 + .5 * np.exp(-((u - .30) / .05) ** 2)) + 0 * v for c in WARM * [1, 1.15, 1.5]))
    t = np.linspace(-.995, .995, 220); edge = np.stack(np.broadcast_arrays(*ring(t, first(t), .02)), -1); n.tube(edge, .075, 8, GOLDEN, GOLD, .22); n.tube(np.stack(np.broadcast_arrays(*ring(t, first(t), -.20)), -1), .05, 6, GOLDEN, GOLD, .22)
    for k in np.arange(-4, 8): a = np.linspace(lo, far, 160); t = (k - a * .62) / 3.6; some = (np.abs(t) < .98) & (a > first(np.clip(t, -1, 1)) + .02); g = np.stack(np.broadcast_arrays(*ring(np.clip(t, -1, 1), a, .46 * body(np.clip(t, -1, 1)) + .01)), -1)[some]; n.tube(g, .035, 6, GOLDEN, GOLD, .22) if len(g) > 6 else None
    n.sheet(lambda u, v: (lambda t: (mix(-.66, .96, u) * wide * body(t), t * long / 2, .50 + 0 * u))(mix(-.86, .86, v)), 20, 60, MILK, PEARL, False, .14)
    for t in (-.36, .44): n.tube(way((wide * .82, t * long / 2, .42), (wide * .90, t * long / 2, 1.8), (wide * .72, t * long / 2, 3.3), (wide * .2, t * long / 2, 4.1)), .05, 8, GOLDEN, GOLD, .2)
    for t in np.linspace(-.72, .78, 9):   # (Ribs within, and between them round windows of light.)
        a = np.linspace(first(t) + .05, far, 40); n.tube(np.stack(np.broadcast_arrays(*ring(np.full(40, t), a, -.30)), -1), .075, 7, MILK, PEARL, .18); n.tube(np.stack(np.broadcast_arrays(*ring(np.full(40, t), a, -.385)), -1), .020, 5, GOLDEN, GOLD, .2)
        if t < .7: a = np.linspace(0, TAU, 20, endpoint=False); n.sheet(lambda u, v: ring(t + .083 + .050 * v * np.cos(u * TAU), 2.75 + .34 * v * np.sin(u * TAU), -.255), 20, 3, WARM * .5, GLOW, False, .3, glow=lambda u, v: tuple(c * (1.5 - .8 * v) for c in WARM * [1, 1.1, 1.3]), shut=True); n.tube(np.stack(np.broadcast_arrays(*ring(t + .083 + .052 * np.cos(a), 2.75 + .35 * np.sin(a), -.27)), -1), .025, 5, GOLDEN, GOLD, .2, shut=True)
    for t in np.linspace(-.6, .7, 6): lamp((x - .3, y + t * long / 2, 3.5), 5., .4, (1., .74, .45))
    # (Its way down to the avenue: a tongue of pearl.)
    c = .04 * long / 2; n.sheet(lambda u, v: (mix(wide * .9, wide + 3.0, u), c + (v - .5) * (5.2 - 1.3 * u), .44 - .40 * smooth(0, 1, u) + .10 * np.sin(np.pi * u)), 20, 20, MILK, PEARL, False, .18)
    for s in (-1, 1): u = np.linspace(0, 1, 20); n.tube(np.stack([mix(wide * .9, wide + 3.0, u), c + s * (2.6 - .65 * u), .45 - .40 * smooth(0, 1, u) + .10 * np.sin(np.pi * u)], -1), .05, 6, GOLDEN, GOLD, .22)
    n.tube([[wide + 3., c - 1.95, .05], [wide + 3., c + 1.95, .05]], .045, 6, GOLDEN, GOLD, .22); n.pop()


# ---------------------------------------------------------------- the star and what holds it
def star(n):
    g = np.random.default_rng(3); w = unit(g.normal(size=(34, 3))); f = g.uniform(3, 44, 34); ph = g.uniform(0, TAU, 34)
    def grain(x, y, z): p = np.stack([x, y, z], -1); q = sum(np.sin((p @ w[i]) * f[i] + ph[i] + 1.7 * np.sin((p @ w[(i * 7 + 3) % 34]) * f[i] * .7)) / (1 + f[i] * .03) for i in range(34)); return q / 7.
    def d(u, v): a, b = u * TAU, v * np.pi; return np.cos(a) * np.sin(b), np.sin(a) * np.sin(b), -np.cos(b)
    def fire(u, v): q = grain(*d(u, v)); k = clip(.42 + .55 * q); face = np.clip(-d(u, v)[1], 0, 1); e = .50 + .50 * face ** .6; return tuple(c * e for c in (.95 + 2.5 * k ** 1.6, .15 + 1.35 * k ** 2.4, .012 + .42 * k ** 4))
    clip = lambda q: np.clip(q, 0, 1); n.sheet(lambda u, v: tuple(c + BIG * q for c, q in zip(STAR, d(mix(.5, 1., u), v))), 250, 200, AMBER, GLOW, False, .3, glow=lambda u, v: fire(mix(.5, 1., u), v))
    for tilt, turn, k in ((.06, .0, 1.33), (1.28, .35, 1.24), (1.10, -1.0, 1.42)):
        a = np.linspace(0, TAU, 160, endpoint=False); p = np.stack([np.cos(a), np.sin(a), 0 * a], -1); c, s = np.cos(tilt), np.sin(tilt); p = p @ np.array([[1, 0, 0], [0, c, s], [0, -s, c]]); c, s = np.cos(turn), np.sin(turn); p = p @ np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); n.tube(STAR + p * BIG * k, .62, 7, GOLDEN, GOLD, .25, GOLDEN * .55, shut=True)
        for i in range(0, 160, 40): n.ball(STAR + p[i + 9] * BIG * k, 2.3, GOLDEN, GOLD, 7, .25, GOLDEN * .5)
    # (Its light on all that stands along the avenue: bake.py `lights`.)
    for s in (-1, 1):   # (Two horns, as high as a hill.)
        q = way((s * 92, 648, -6), (s * 104, 650, 52), (s * 98, 655, 112), (s * 70, 660, 166), (s * 20, 662, 208), many=70); k = np.linspace(0, 1, 70); R = 21 * (1 - k) ** .75 + .3; up = unit(np.gradient(q, axis=0)); a_ = np.array([0, 1., 0]); b = unit(np.cross(up, a_)); fl = 26
        at = lambda u, v: (lambda i, a: tuple(np.stack([np.interp(i, np.arange(70), q[:, c]) + np.interp(i, np.arange(70), R) * (1 + .035 * np.abs(np.sin(a * fl / 2))) * (np.cos(a) * (0, 1.15, 0)[c] + np.sin(a) * np.interp(i, np.arange(70), b[:, c])) for c in range(3)])))(v * 69, u * TAU)
        n.sheet(at, 104, 69, lambda u, v: hue("#e8d3c4", "#f2e6df", "#efe7ec", "#fbf7f2")(v), PEARL, True, .3, glow=lambda u, v: (lambda k: tuple(a + b * k for a, b in zip((.035, .026, .045), (.20, .085, .050))))(np.clip(.25 - s * np.sin(u * TAU) * .5 - np.cos(u * TAU) * .30 + .12 * np.abs(np.sin(u * TAU * fl / 2)), 0, 1) ** 1.3), shut=True)
        n.tube(q + b * R[:, None] * -s * 1.04 * np.sign(-s * b[20, 0] * s + 1e-9), .5 * (1.2 - k), 6, GOLDEN, GOLD, .25, GOLDEN * .2)


# ---------------------------------------------------------------- the hall of memories
def _wall(): q = way((17.6, 44.2, 0), (25, 44.0, 0), (33, 45.4, 0), (38.6, 50.2, 0), (40.9, 57, 0), (41.3, 64, 0), (40.9, 71, 0), (38.6, 77.8, 0), (33, 82.6, 0), (25, 84.0, 0), (17.6, 83.8, 0), many=900)[:, :2]; d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); return q, d, unit(np.gradient(q, axis=0)) @ np.array([[0, 1.], [-1, 0]])
WQ, WD, WN = _wall()   # the back wall of the hall, bent round at both ends: its line, how far along, and which way is in
TABLE = (29.6, 60.5)


def hall(n):
    y0, y1 = HALL; cell = 1.42; rows = 6; cols = int((WD[-1] - 2) / cell); low = 1.5; g = np.random.default_rng(12); cy = lambda i, k: 1.4 + (i + .5 * (k % 2)) * cell; cz = lambda k: low + k * cell * .88; lean = lambda z: 2.2 * np.clip((z - 3.5) / 6., 0, 1.2) ** 2   # (It comes over like a wave.)
    def put(d, z, o=0.): o = o + lean(z) + .10 * np.sin(z * 1.3 + d * .25); return tuple(np.interp(d, WD, WQ[:, c]) + np.interp(d, WD, WN[:, c]) * o for c in (0, 1)) + (z + 0 * d,)
    def deep(y, z): k = np.clip(np.round((z - low) / (cell * .88)), 0, rows - 1); i = np.clip(np.round((y - 1.4) / cell - .5 * (k % 2)), 0, cols - 2); return 1 - smooth(.50, .60, np.hypot(y - cy(i, k), z - cz(k)))
    n.sheet(lambda u, v: put(u * WD[-1], 9.5 * v, -.62 * deep(u * WD[-1], 9.5 * v)), 900, 118, lambda u, v: (lambda h: tuple(mix(c, e, h) for c, e in zip(hue("#dccfd2", "#e6dbe0", "#d3c7de")(v), DEEP * 2.6)))(deep(u * WD[-1], 9.5 * v)), PEARL, True, .62)
    for k in range(rows):
        for i in range(cols - 1):
            y, z = cy(i, k), cz(k); mid = np.array(put(np.array(y), z, 0.)); w = np.array([np.interp(y, WD, WN[:, c]) for c in (0, 1)] + [0.]); near = k < 5 and 14 < y < WD[-1] - 14; a = np.linspace(0, TAU, 20 if near else 14, endpoint=False); n.tube(np.stack(put(y + np.cos(a) * .57, z + np.sin(a) * .57, .02), -1), .020, 5, GOLDEN, GOLD, .25, shut=True)
            # (Each ball keeps one memory, with a light of its own.)
            c = np.array([(1., .62, .28), (.95, .72, .50), (.62, .48, 1.), (.50, .66, 1.), (.95, .55, .75), (.45, .85, .80)][g.choice(6, p=[.34, .22, .18, .12, .08, .06])]); b = g.uniform(.5, 1.5) * (g.uniform() > .12); r = g.uniform(.36, .44); at = mid - w * .26 - [0, 0, .04]; n.ball(at, r, (.5, .5, .55), GLASS, 8 if near else 6, .04)
            n.sheet(lambda u, v: tuple(q + r * .90 * e for q, e in zip(at, (np.cos(u * TAU) * np.sin(v * np.pi), np.sin(u * TAU) * np.sin(v * np.pi), -np.cos(v * np.pi)))), 16 if near else 10, 8 if near else 6, c * .4, GLOW, False, .3, glow=lambda u, v: (lambda s: tuple(q * b * (.05 + .55 * s ** 2) for q in c))(.5 + .5 * np.sin(u * TAU * 2 + k + v * 5 + 2 * np.sin(v * 7 + i) + i)), shut=True)
            if b > .2: m = 5; d = unit(g.normal(size=(m, 3))) * r * g.uniform(.2, .9, (m, 1)) + w * r * .35; n.many(MOTE, at + d, np.tile([0, 0, 1.], (m, 1)), np.tile([1., 0, 0], (m, 1)), .030, c, GLOW, glow=c * 3.4)
    # Its roof: petals of pearl from each pillar to the next and to the wall.
    for i, y in enumerate((46., 55.2, 72.8, 82.)):
        folds = 12; fl = lambda u: np.abs(np.sin(u * np.pi * folds)) ** .7; x = 18.1; tall = 9.5
        def p(u, v, o=0.): a = u * TAU; z = tall * v; q = np.clip((v - .42) / .58, 0, 1); R = .46 * (1 + .5 * (1 - v) ** 8) + 6.4 * (1 - np.sqrt(np.maximum(1 - q ** 2.2, 0))) + o; R = R * (1 + .05 * fl(u)); return x + np.cos(a) * R, y + np.sin(a) * R * .96, z
        n.sheet(p, folds * 8, 60, lambda u, v: tuple(c * (.72 + .28 * fl(u)) for c in hue("#e9dcd6", "#e6dce4", "#d6cbe4", "#f0e9f0")(v)), PEARL, False, .2, shut=True); stop(n, (x, y, .75), high=9.)
        for j in range(folds): v = np.linspace(.0, .995, 40); n.tube(np.stack(np.broadcast_arrays(*p(np.full(40, j / folds), v, .012)), -1), .022, 5, GOLDEN, GOLD, .22)
    n.sheet(lambda u, v: (mix(16.8, 43., u), mix(y0 - .5, y1 + .5, v), 9.46 - .35 * np.sin(u * np.pi) * np.abs(np.sin(v * np.pi * 6)) ** .6), 60, 130, lambda u, v: hue("#e2d8e2", "#d6cbe0")(u), CLAY, False, .6, glow=(.030, .022, .038))
    for d in (0., WD[-1]): z = np.linspace(0, 9.5, 24); n.tube(np.stack(put(np.full(24, d), z, -.34), -1), .46 - .10 * np.sin(z / 9.5 * np.pi), 16, NACRE, PEARL, .24); n.tube(np.stack(put(np.full(24, d), z, .13), -1) + [-.05, 0, 0], .035, 6, GOLDEN, GOLD, .22)   # (A stem where the wall ends.)
    n.sheet(lambda u, v: put(u * WD[-1], 9.5 * v, -.75), 120, 8, NACRE, PEARL, False, .3); q = WQ[::18] + WN[::18] * .15; stop(n, *[(*a, *b, .5) for a, b in zip(q[:-1], q[1:])], high=9.)
    # The table with the galaxy over it.
    tx, ty = TABLE; folds = 9; fl = lambda u: np.abs(np.sin(u * np.pi * folds)) ** .8; R = lambda v: 2.7 + 1.75 * v ** 2.4 + .35 * (1 - v) ** 6
    n.sheet(lambda u, v: (tx + np.cos(u * TAU) * R(v) * (1 + .03 * fl(u + v * .12)), ty + np.sin(u * TAU) * R(v) * (1 + .03 * fl(u + v * .12)), 1.12 * v), 200, 30, lambda u, v: tuple(c * (.70 + .30 * fl(u + v * .12)) for c in hue("#dccfd6", "#eae0e4", "#d8cee4", "#f5f0ec")(v)), PEARL, False, .16, glow=lambda u, v: tuple(c * (.5 + .5 * fl(u + v * .12)) for c in (.085, .070, .105)), shut=True); a = np.linspace(0, TAU, 160, endpoint=False); n.tube(np.stack([tx + np.cos(a) * 4.50, ty + np.sin(a) * 4.50, np.full(160, 1.13)], -1), .075, 8, GOLDEN, GOLD, .2, shut=True)
    for j in range(folds): v = np.linspace(.02, .99, 24); u = j / folds - v * .12; n.tube(np.stack([tx + np.cos(u * TAU) * (R(v) + .02), ty + np.sin(u * TAU) * (R(v) + .02), 1.12 * v], -1), .028, 6, GOLDEN, GOLD, .2)
    n.sheet(lambda u, v: (tx + np.cos(u * TAU) * mix(4.48, .01, v), ty + np.sin(u * TAU) * mix(4.48, .01, v), 1.10 - .22 * np.sin(v * np.pi / 2)), 90, 24, lin("#4a3c4e"), PEARL, False, .12, shut=True); stop(n, (tx, ty, 4.35), high=3.)
    galaxy(n, (tx, ty, 2.85), 3.7)
    for at, power, size, c in (((tx, ty, 2.9), 60., .8, (1., .66, .34)), ((35., 52., 6.), 58., 1.2, (.86, .74, 1.)), ((35., 74., 6.), 58., 1.2, (.86, .74, 1.)), ((24., 64., 7.4), 70., 1.4, (1., .80, .62)), ((25., 78., 6.5), 42., 1., (.86, .74, 1.)), ((24., 50.5, 6.5), 46., 1., (.86, .74, 1.))): lamp(at, power, size, c)
    lamp((23.5, 67.5, 2.6), 64., .6, (1., .80, .66)); lamp((31., 68., 3.4), 22., .6, (.9, .78, 1.)); lamp((22.6, 59., 4.6), 30., .5, (1., .84, .70)); lamp((-7.6, 1.2, 4.4), 15., .5, (1., .80, .62))   # (On the two who are awake.)
    for y in (50.6, 77.6): crystal(n, (26.5, y, 6.2), 2.1, .48, .9, False, 16.); n.tube([[26.5, y, 7.25], [26.5, y, 9.3]], .018, 5, GOLDEN, GOLD)
    # Crystals in cups of gold where the hall opens to the avenue.
    for y in (49.0, 52.1, 75.9, 79.0):
        n.lathe([(0, .44), (.06, .46), (.10, .30), (.45, .13), (.80, .20), (1.02, .40), (1.06, .41), (1.06, .30), (1.0, .05)], 28, GOLDEN, GOLD, (18.0, y, 0), .2); crystal(n, (18.0, y, 1.66), 1.25, .34, 1., False, 9.); stop(n, (18., y, .5))
    for a, b in ((46.8, 54.4), (73.6, 81.2)):
        n.sheet(lambda u, v: (18.0 + np.cos(v * np.pi) * .17, mix(a, b, u), np.sin(v * np.pi) * .34), 50, 8, MILK, PEARL, False, .2); n.tube([[18., a, .35], [18., b, .35]], .03, 6, GOLDEN, GOLD); stop(n, (18., a, 18., b, .3))
    # (Two lines of gold that lead one in and round the table.)
    for o in (0, .34): inlay(n, way((8, 54 + o, 0), (14, 60 + o, 0), (19, 62.5 + o * .6, 0), (23.6 - o, 59.5, 0), (25.6 - o, 54.8 - o, 0), (31, 53.6 - o, 0), (35.6 + o, 57.6 - o, 0), (36.0 + o, 64. + o, 0), (32., 68.6 + o, 0), (25, 69.6 + o, 0), (19, 66.4 + o * .5, 0), (14, 69 + o, 0), (8, 76 + o, 0), many=260))


def octa(): p = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float) * .5; t = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]); return p, t, unit(p), np.ones(6)
MOTE = octa()


def galaxy(n, at, r, many=5200):
    """Stars of light over the table, in arms. (Any galaxy: it isn't the player's map.)"""
    g = np.random.default_rng(8); q = np.concatenate([g.exponential(.10, int(many * .28)), g.beta(1.5, 1.7, int(many * .72))]); q = np.clip(q, 0, 1.); arm = g.integers(0, 2, len(q)) * np.pi + (g.uniform(0, 1, len(q)) < .25) * np.pi / 2; a = arm + 5.4 * q ** .62 + g.normal(0, .20 + .10 * q, len(q)); z = g.normal(0, 1, len(q)) * (.012 + .045 * np.exp(-q * 7)); p = np.stack([np.cos(a) * q * r, np.sin(a) * q * r, z * r], 1); c, s = np.cos(.46), np.sin(.46); p = p @ np.array([[1, 0, 0], [0, c, -s], [0, s, c]]) + at
    hot = np.array([1., .74, .42]); cold = np.array([.78, .66, 1.]); k = np.clip(q * 1.3 + g.normal(0, .25, len(q)), 0, 1)[:, None]; dye = mix(hot, cold, k * .8); size = .018 + .030 * g.uniform(0, 1, len(q)) ** 5; much = g.uniform(.5, 2.4, len(q)) * (.9 - .1 * q); n.many(MOTE, p, np.tile([0, 0, 1.], (len(q), 1)), np.tile([1., 0, 0], (len(q), 1)), size, dye, GLOW, glow=np.repeat(dye * much[:, None], 6, 0)); n.ball(at, .13, hot, GLOW, 10, .3, hot * 3.4, (1.5, 1.5, .8))
    for x, y, z, w, d in ((-2.6, -2.5, .30, .15, "#7f9dc8"), (1.7, -3.1, .05, .10, "#d8b08a"), (-3.4, .8, .42, .08, "#c9a8d8"), (2.9, 1.9, -.10, .12, "#e6d8c8")): n.ball((at[0] + x, at[1] + y, at[2] + z), w, lin(d), PEARL, 12, .2)


def inlay(n, line, r=.036):
    q = np.asarray(line, float)[:, :2]; d = unit(np.gradient(q, axis=0)); o = np.stack([d[:, 1], -d[:, 0]], 1); m = len(q); p = np.concatenate([np.c_[q + o * r * s, np.full(m, .006)] for s in (-1, 1)]); i = np.arange(m - 1); n.add(p, np.tile([0, 0, 1.], (2 * m, 1)), np.concatenate([np.stack([i, i + m, i + m + 1], 1), np.stack([i, i + m + 1, i + 1], 1)]), GOLDEN, GOLD, .22)


# ---------------------------------------------------------------- all of it
def street(quick=False):
    import body
    [body.taken(*one) for one in body.USED]; n = Net(11); LAMPS.clear(); STOPS.clear()
    for x0, x1, y0, y1, *_ in GROUNDS: n.sheet(lambda u, v: (mix(x0, x1, u), mix(y0, y1, v), 0 * u), 12, 40, lin("#8b8b8a"), STONE, False, .2)
    # ---- near
    n.zone = 0; train(n, -19.3, 12.)
    for s in (-1, 1):   # (Long bent lines of gold in the floor, as if the whole of it were one shell.)
        for k, (a, b) in enumerate(((2.5, 15.5), (6.5, 15.8), (11., 16.))): inlay(n, way((s * .6, -13, 0), (s * a * .5, 2 + 8 * k, 0), (s * a, 18 + 15 * k, 0), (s * (a + b) / 2, 34 + 18 * k, 0), (s * b, 52 + 20 * k, 0), many=150)); inlay(n, way((s * b, -13 + 7 * k, 0), (s * (a + 3.5), 8 + 12 * k, 0), (s * a * .6, 30 + 16 * k, 0), (s * .8, 50 + 22 * k, 0), (-s * a * .7, 76 + 12 * k, 0), (-s * b, 104, 0), many=170))
        inlay(n, [[s * 15.6, y, 0] for y in np.linspace(-13, 106, 60)], .05)
    for y in np.arange(-6, 104, 10.): [crystal(n, (s * 14.4, y, 1.45), 1.5, .36, 1., True, 11.) for s in (-1, 1) if not (s > 0 and HALL[0] - 2 < y < HALL[1] + 2) and not (s < 0 and 3 < y < 21)]; [stop(n, (s * 14.4, y, .45)) for s in (-1, 1) if not (s > 0 and HALL[0] - 2 < y < HALL[1] + 2) and not (s < 0 and 3 < y < 21)]
    body.stands(n, (-5.9, 5.2), -.12, "stand", 1.3, k=1.06); stop(n, (-5.9, 5.2, .9))
    body.stands(n, (24.2, 55.6), np.pi - .15, "talk", 3.0, k=1.06); stop(n, (24.2, 55.6, .9)); hall(n)
    # ---- the sides
    n.zone = 1; X = 25.; L = [(0, 9.5, 5.4, 0.), (9.5, 6.6, 5.2, 3.4), (16.1, 6., 5., 7.6)]; terraces(n, -1, X, -16, 110, L); terraces(n, 1, X, -16, 110, L, bare=(0,), seed=1)
    # (The ditch the trains glide in, and the kerbs.)
    for a, b, z0, z1, d, m in ((-16.3, -16.5, .0, -1.1, MILK, PEARL), (-16.5, -21.9, -1.1, -1.1, DEEP * .6, CLAY), (-21.9, -22.1, -1.1, .22, MILK, PEARL), (-22.1, -25.2, .22, .22, BONE, CLAY)): n.sheet(lambda u, v: (mix(a, b, u), mix(-16, 640, v ** 2), mix(z0, z1, u)), 3, 160, d, m, True, .3)
    for x, z in ((-16.4, .02), (-22., .24)): n.tube([[x, y, z] for y in np.linspace(-16, 640, 120)], .07, 6, GOLDEN, GOLD, .22)
    for x in (-17.9, -20.5): n.tube([[x, y, -.92] for y in np.linspace(-16, 300, 60)], .13, 6, GOLDEN, GOLD, .2, AMBER * .10)
    for a, b in ((-16, HALL[0] - .2), (HALL[1] + .2, 640)): n.sheet(lambda u, v: (16.3 + .25 * smooth(0, 1, u), mix(a, b, v), .32 * np.sin(u * np.pi / 2)), 6, 90, MILK, PEARL, False, .2); n.sheet(lambda u, v: (mix(16.55, 25.3, u), mix(a, b, v), .32 + 0 * u), 10, 90, BONE, CLAY, False, .5); [n.sheet(lambda u, v: (mix(16.3, 25.3, u), y + 0 * u, .34 * v), 10, 2, MILK, PEARL, y == b, .3) for y in (a, b) if 0 < y < 200]; n.tube([[16.5, y, .32] for y in np.linspace(a, b, 80)], .06, 6, GOLDEN, GOLD, .22)
    for s in (-1, 1):
        for y in np.arange(-10, 110, 9.): lamp((s * 23.2, y, 4.6), 9., .7) if not (s > 0 and HALL[0] - 3 < y < HALL[1] + 3) else None; lamp((s * 26.4, y + 4, 13.4), 6., .6); lamp((s * 30.4, y, 19.6), 5., .6)
        for i, (x, y, r, h) in enumerate(((43, 8, 8., 74), (52, 30, 10, 108), (43, 50, 7.5, 66), (51, 72, 9.5, 94), (43, 96, 8., 72), (66, 52, 11, 128), (44, -14, 8., 62))): spire(n, s * (x + (s > 0) * 2), y + (s > 0) * 7, r, h * (.94 + .1 * (i % 2)), 1, (.33, .55), i + 10 * (s > 0), 14.)
    for x, y, r, h in ((-31, 36, 9., 26.5), (-29, 6, 11., 24.), (30.5, 26, 10., 27.5), (31, 94, 9, 26), (-31, 72, 9.4, 28.), (32, 62, 9.5, 29.)): shell_tree(n, x, y, r, h, 9.6 if (x, y) == (32, 62) else 0.)
    # (Behind him: the avenue's beginning, a front across it.)
    n.push((0, -16, 0), np.pi / 2); terraces(n, -1, 8., -34, 34, L, step=.34, near=1, seed=3); n.pop(); [lamp((x, -20.5, z), 13., .7) for x in (-14, -5, 5, 14) for z in (4.6, 12.6)]; n.sheet(lambda u, v: (mix(-26, 26, u), mix(-25, -13.9, v), -.01 + 0 * u), 30, 8, BONE, PEARL, False, .3)
    for x, r, h in ((-20, 8, 74), (-4, 9, 96), (13, 8, 70)): spire(n, x, -38, r, h, 0, (.33, .55), int(r + h), 14.)
    # ---- far
    n.zone = 2
    for s in (-1, 1):
        for a, b in ((110, 200), (200, 340), (340, 640)): terraces(n, s, 25., a, b, L if a < 200 else L[:2] if a < 340 else L[:1], 13. if a < 200 else 17., .8 if a < 200 else 1.6, 1 if a < 200 else 0, seed=4 + s)
        for y in np.arange(116, 640, 15.): crystal(n, (s * 14.4, y, 1.45), 1.5 if y < 300 else 2.2, .36 if y < 300 else .6, 1., y < 200, 11. if y < 180 else 0)
        for i, y in enumerate(np.arange(118, 620, 24.)): g = np.random.default_rng(i * 2 + (s > 0)); spire(n, s * (40 + g.uniform(0, 12) + .07 * max(0, y - 200)), y, g.uniform(7, 10), g.uniform(52, 88) * (1 - .55 * smooth(150, 560, y)), 0, (.30, .52), i + 40 * (s > 0), 14.); spire(n, s * (70 + g.uniform(0, 26) + .12 * max(0, y - 200)), y + 12, g.uniform(9, 13), g.uniform(80, 130) * (1 - .5 * smooth(200, 560, y)), 0, (.34, .56), i + 90 * (s > 0), 8.) if i % 2 == 0 or y < 260 else None
        for y in np.arange(116, 330, 22.): lamp((s * 22.5, y, 5.5), 24., 1.2); lamp((s * 26.4, y + 9, 14), 18., 1.2)
        # (Ways in the air from tower to tower.)
        for cx, cy, rx, ry, z, a0, a1 in ((62, 128, 30, 34, 37, 1.9, 5.2), (50, 76, 17, 30, 43, 2.2, 4.6)):
            a = np.linspace(a0, a1, 70); m = np.stack([s * (cx + np.cos(a) * rx), cy + np.sin(a) * ry, z + 4 * np.sin((a - a0) / (a1 - a0) * np.pi)], -1); d = unit(np.stack([s * np.cos(a) / rx, np.sin(a) / ry, 0 * a], -1))
            n.sheet(lambda u, v: tuple((lambda i: np.interp(i, np.arange(70), m[:, c]) + np.interp(i, np.arange(70), d[:, c]) * 1.5 * np.cos(u * TAU) + (c == 2) * np.sin(u * TAU) * .8)(v * 69) for c in range(3)), 12, 69, NACRE, PEARL, s < 0, .25, glow=lambda u, v: tuple(c * .34 * np.clip(-np.sin(u * TAU), 0, 1) for c in WARM), shut=True)
            for o in (-1.5, 1.5): n.tube(m + d * o + [0, 0, .5], .10, 5, GOLDEN, GOLD, .25)
    for i, x in enumerate(np.linspace(-150, 150, 17)): spire(n, x, 690 + 14 * np.sin(i * 2.3), 9, 34 + 22 * np.abs(np.sin(i * 1.7)) - 12 * np.exp(-(x / 60) ** 2), 0, (.3, .5), i + 200)
    n.lathe([(0, 24), (4, 20), (7, 12), (16, 3.), (26, .2)], 40, NACRE, PEARL, (0, 668, 0), .3, glow=WARM * .25, evened=24, ruffle=lambda u, v: 1 + .06 * np.cos(u * TAU * 12)); star(n)
    n.sheet(lambda u, v: (mix(-400, 400, u), mix(-120, 900, v), -1.4 + 0 * u), 20, 20, DEEP * .5, CLAY, False, .8)
    # ---- what holds him
    e = HALL; stop(n, (-15.7, -12.6, -15.7, 104, .5), (15.9, -12.6, 15.9, e[0], .5), (15.9, e[1], 15.9, 104, .5), (-16, -12.8, 16, -12.8, .5), (-16, 104, 16, 104, .5), (-14.9, 10.4, -14.9, 14.4, .6), (15.9, e[0] - .1, 18.2, e[0] + .2, .5), (15.9, e[1] + .1, 18.2, e[1] - .2, .5), high=9.); return n


if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), "stops", len(STOPS), f"{time.time() - t:.1f} s"); [print("zone", z, "points", int((j["zone"] == z).sum()), "triangles", int((j["zone"][j["t"][:, 0]] == z).sum())) for z in range(3)]; print("bad", int((~np.isfinite(j["p"])).any(1).sum()), int((~np.isfinite(j["n"])).any(1).sum()), int((np.linalg.norm(j["n"], axis=1) < .5).sum()))
