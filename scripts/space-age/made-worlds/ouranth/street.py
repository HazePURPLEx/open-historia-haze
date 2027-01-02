# Open Historia — made worlds: the Ouranth's avenue of the captured star, and the hall of memories beside it (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# What stands in it and where. x to the right, y ahead (towards the star), z up; he stands at 0, 0. The aim: docs/design/races/cities/pictures/ouranth-2-avenue-of-the-star.jpg and ouranth-3-hall-of-memories.jpg. bake.py draws it or works its light out.
import numpy as np
from clay import *
from grown import LAMPS, STOPS, stop, hue, way
import people

MILK, NACRE, LILAC, BONE, GOLDEN, DEEP = (lin(h) for h in ("#fbfaf8", "#f4f0f2", "#e6e1ee", "#f0ece8", "#d8a444", "#3a3140"))
WARM, AMBER, VIOLET = np.array([1., .56, .22]), np.array([1., .42, .10]), np.array([.34, .12, .82])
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
def almond(w=.24, many=14, grow=1.):
    """A small window, pointed above and below, 1 high."""
    a = np.linspace(0, TAU, many, endpoint=False); q = np.stack([np.sin(a) * w * np.abs(np.sin(a)) ** .35 * grow, .5 - .5 * np.cos(a) * grow, 0 * a], 1); return q
def eye():
    q = almond(); m = len(q); return np.vstack([q, [[0, .5, 0]]]), np.array([[i, (i + 1) % m, m] for i in range(m)])[:, ::-1], np.tile([0., 0, 1], (m + 1, 1)), np.r_[np.full(m, .45), 1.]
def brow():
    a, b = almond(), almond(grow=1.22); m = len(a); b[:, 2] = .05; i = np.arange(m); j = (i + 1) % m; return np.vstack([a, b]), np.concatenate([np.stack([i, i + m, j + m], 1), np.stack([i, j + m, j], 1)]), np.tile([0., 0, 1], (2 * m, 1)), np.ones(2 * m)
SMALL, TALL, GREAT = (eye(), eye(), eye(), brow(), brow(), brow()), half_set(.185, .62), half_set(.33, .50)   # (those of a tower, and the tall ones behind the terraces)


def windows(n, at, out, size, near=2, bright=1., asleep=.16, of=None):
    """Windows at those places, each upright, looking to `out`. near: 2 with a lip of pearl and a line of gold, 1 the line only, 0 light alone. Some sleep: they are dark."""
    at, out = np.asarray(at, float).reshape(-1, 3), np.broadcast_to(np.asarray(out, float), (len(np.asarray(at).reshape(-1, 3)), 3)); m = len(at)
    if not m: return
    up = np.tile([0, 0, 1.], (m, 1)); PANE, PANE2, PANE3, LIP, LINE, LINE2 = of or SMALL; shape = (PANE3, PANE2, PANE)[near]; much = np.where(n.r.uniform(0, 1, m) < asleep, .035, n.r.uniform(.45, 1.25, m)) * bright; k = shape[3]; g = (much[:, None, None] * (k[None, :, None] ** 1.5) * mix(AMBER, WARM * 1.12, k[None, :, None])).reshape(-1, 3) * 2.1
    if of is None: n.many(shape, at + out * .02, up, out, size, WARM * .4, GLOW, .3, glow=g)
    else: own = np.stack([n.r.uniform(.05, 1, m), np.clip(much / 1.5, .02, 1) ** 1., np.full(m, .9 if of is GREAT else .2)], 1); n.many((*shape[:3], np.ones(len(k))), at + out * .02, up, out, size, own, PANES, .3, glow=g * .16)
    flat = lambda d: np.broadcast_to(d, (m, 3))
    if near: n.many(LINE if near > 1 else LINE2, at, up, out, np.asarray(size) * 1.02, flat(GOLDEN), GOLD, .30)
    if near > 1: n.many(LIP, at, up, out, np.asarray(size) * 1.03, flat(NACRE), PEARL, .25)


# ---------------------------------------------------------------- what the houses are made of
def terraces(n, side, X, y0, y1, levels, lobe=13., step=.24, near=2, bare=(), seed=0):
    """A front of terraces along the avenue: great pointed windows, before them stems of pearl that open like trumpets, and on these a floor whose edge swings in and out like the lip of a shell. X: where the lowest wall stands; levels: (foot, height, how far its floor reaches out, how far its wall stands back)."""
    s = side; g = np.random.default_rng(seed * 7 + 3)
    for k, (z, h, out, set_) in enumerate(levels):
        ph = g.uniform(0, TAU, 2); wide = lobe * (1.9, 1.5, 2.3)[k % 3]; bay = (9.4, 7.2, 8.2)[k % 3]; wall = X + set_; near_ = lambda y: smooth(HALL[0] - 14, HALL[0] - 2, y) * smooth(HALL[1] + 14, HALL[1] + 2, y) if k in bare else 0.; reach = lambda y: out * mix(.58 + .42 * np.cos(y * TAU / wide + ph[0] + .7 * np.sin(y * .07 + ph[1])), .97, near_(y)); T = z + h; X_ = lambda y, v: s * (wall + .1 - reach(y) * v)
        for a, b, over in ([(y0, y1, 0)] if k not in bare else [(y0, HALL[0] - 1.8, 0), (HALL[0] - 1.8, HALL[1] + 1.8, 1), (HALL[1] + 1.8, y1, 0)]):
            m = max(8, int((b - a) / (step * 2.2))); Y = lambda u: mix(a, b, u); y = np.linspace(a, b, m + 1); tint = lambda u, v: hue("#e9e2ea", "#f3eff2", "#f8f6f7")(v)
            n.sheet(lambda u, v: (X_(Y(u), v), Y(u), T - (0 if over else h * .20) * (1 - np.sin(v * np.pi / 2)) + 0 * u), m, 10 if near > 1 else 5, tint, PEARL, s > 0, .24, glow=lambda u, v: tuple(c * .05 * (1 - v) ** 2 + 0 * u for c in WARM))   # (the floor from below)
            lip = lambda u, v: (lambda y: (X_(y, 1.) - s * .34 * np.sin(v * np.pi), y, T + .62 * v))(Y(u)); n.sheet(lip, m, 7 if near > 1 else 4, MILK, PEARL, s > 0, .18)   # (its lip, and two lines of gold)
            for v, r in ((.0, .06), (.97, .075)): n.tube(np.stack(np.broadcast_arrays(*lip(np.linspace(0, 1, m + 1), np.full(m + 1, v))), -1), r, 6 if near > 1 else 4, GOLDEN, GOLD, .25)
            n.sheet(lambda u, v: (s * mix(wall + .1 - reach(Y(u)), wall + 3.9, v), Y(u), T + .60 + 0 * u), m // 2, 3, BONE, PEARL, s < 0, .5)
            if near:   # (A rail as thin as a stalk.)
                n.tube(np.stack([X_(y, .96), y, np.full(m + 1, T + 1.62)], -1), .035, 5, GOLDEN, GOLD, .25); q = np.arange(a + .5, b, 1.6 if near > 1 else 3.2); n.many(STALK, np.stack([X_(q, .96), q, np.full(len(q), T + .6)], -1), np.tile([0, 0, 1.], (len(q), 1)), np.tile([1., 0, 0], (len(q), 1)), 1.02, np.broadcast_to(GOLDEN, (len(q), 3)), GOLD, .25)
            if over:   # (Where the hall breaks the front, its two cut ends are closed, from the floor above down to the avenue.)
                for y_, e in ((a, 43.55), (b, 84.45)):
                    n.sheet(lambda u, v: (X_(y_, u), y_ + 0 * u, T - h * .20 * (1 - np.sin(u * np.pi / 2)) * (1 - v)), 12, 2, NACRE, PEARL, False, .24, two=True)
                    n.sheet(lambda u, v: (mix(s * wall, 24.7, u), mix(y_, e, u), T * v), 6, 14, NACRE, PEARL, False, .3, two=True)
                continue
            n.sheet(lambda u, v: (s * wall, Y(u), z + h * .9 * v), max(8, m // 2), 6, tint, PEARL, s > 0, .35, glow=lambda u, v: tuple(c * .03 * (1 - v) + 0 * u for c in WARM))
            many = max(1, int((b - a) / bay)); own = (b - a) / many; c = a + own * (np.arange(many) + .5); low = .9 if k else .5; w = lambda c: np.stack([np.full(len(c), s * (wall - .04)), c, np.full(len(c), z + low)], -1); tall = min(h * .66, own * .86)
            windows(n, w(c), (-s, 0, 0), tall, near, 1., .08, of=GREAT); windows(n, w(np.concatenate([c - own * .36, c + own * .36])), (-s, 0, 0), tall * .66, near, .85, .25, of=TALL)
            if near:
                for q in a + own * np.arange(many + 1):   # (The trumpets.)
                    R = min(own * .47, reach(q) * .54) * g.uniform(.9, 1.05); x = wall - reach(q) * .46; q = float(np.clip(q, a + R * 1.06, b - R * 1.06)); folds = 9; fl = lambda u: np.abs(np.sin(u * np.pi * folds)) ** .8
                    def f(u, v, o=0.): e = np.clip((v - .30) / .70, 0, 1); r = .30 + .22 * (1 - v) ** 5 + (R - .30) * (1 - np.sqrt(np.maximum(1 - e ** 2.1, 0))); r = r * (1 + .045 * fl(u)) + o; return s * (x + np.cos(u * TAU) * r), q + np.sin(u * TAU) * r, z + h * .995 * v
                    n.sheet(f, folds * (6 if near > 1 else 3), 26 if near > 1 else 12, lambda u, v: tuple(c * (.86 + .14 * fl(u)) for c in hue("#f4f0f2", "#eee9f0", "#f6f3f5")(v)), PEARL, s < 0, .20, shut=True)
                    if near > 1: [n.tube(np.stack(np.broadcast_arrays(*f(np.full(22, i / folds), np.linspace(.01, .995, 22), .012)), -1), .024, 5, GOLDEN, GOLD, .25) for i in range(folds)]


def _stalk(r=.016): p = np.array([[np.cos(a) * r, y, np.sin(a) * r] for y in (0, 1) for a in (0, 2.0944, 4.18879)]); return p, np.array([v for i in range(3) for v in ([i, i + 3, (i + 1) % 3 + 3], [i, (i + 1) % 3 + 3, (i + 1) % 3])]), unit(p * [1, 0, 1]), np.ones(6)
STALK = _stalk()


def collar(n, x, y, z, r0, r1, h, near=1, lit=.3, sides=56, folds=10):
    """A terrace round a stem: the lip of a shell with an edge of gold."""
    def f(u, v): a = u * TAU; o, q = rising(v); r = r0 + (r1 - r0) * o * (1 + .05 * np.cos(a * folds)); return x + np.cos(a) * r, y + np.sin(a) * r, z + h * q
    n.sheet(f, sides, 10 if near else 6, hue("#f2ebe8", "#f4f0f1", "#e8e2f0", "#faf8f7") and (lambda u, v: hue("#f2ebe8", "#f4f0f1", "#e8e2f0", "#faf8f7")(v)), PEARL, False, .26, glow=lambda u, v: tuple(c * lit * (1 - v) ** 2 for c in WARM), shut=True); a = np.linspace(0, TAU, sides, endpoint=False); r = r1 * (1 + .05 * np.cos(a * folds)); edge = np.stack([x + np.cos(a) * r, y + np.sin(a) * r, np.full(sides, z + h)], -1); n.tube(edge, max(.07, r1 * .012), 6 if near else 4, GOLDEN, GOLD, .25, shut=True)
    n.sheet(lambda u, v: (x + np.cos(u * TAU) * mix(r1, r0 * .8, v), y + np.sin(u * TAU) * mix(r1, r0 * .8, v), z + h + .02 + 0 * u), sides, 2, BONE, PEARL, False, .5, shut=True); n.sheet(lambda u, v: (x + np.cos(u * TAU) * r1 * (1.0 + .02 * v), y + np.sin(u * TAU) * r1 * (1. + .02 * v), z + h + 1. * v), sides, 2, LILAC, PEARL, False, .22, shut=True)


def spire(n, x, y, r, h, near=1, rings=(.16, .34), seed=0, foot=0.):
    """A tower that ends in a needle: folds that wind up round it, and small windows in rows that wind with them."""
    g = np.random.default_rng(seed + 5); folds = 7; tw = g.uniform(.35, .7) * (1 if seed % 2 else -1); prof = lambda v: r * (.80 * (1 - v) ** 1.25 + .16 * (1 - v) ** .5 + .20 * np.maximum(1 - v * 5, 0) ** 2 + .004); fold = lambda a, v: 1 + .13 * np.abs(np.sin((a + tw * v * TAU) * folds / 2)) ** .7
    f = lambda u, v: (x + np.cos(u * TAU) * prof(v) * fold(u * TAU, v), y + np.sin(u * TAU) * prof(v) * fold(u * TAU, v), foot + h * v); n.sheet(f, 84 if near else 35, 60 if near else 22, lambda u, v: tuple(c * (.84 + .16 * np.abs(np.sin((u + tw * v) * TAU * folds / 2)) ** .5) for c in hue("#f3ecea", "#f4f0f2", "#e9e4f2", "#f8f6f8")(v)), PEARL, False, .26, glow=lambda u, v: tuple(c * .03 * (1 - v) + 0 * u for c in WARM), shut=True)
    if near:
        for i in range(folds): v = np.linspace(.0, .985, 50); a = i * TAU / folds - tw * v * TAU; n.tube(np.stack([x + np.cos(a) * prof(v) * 1.005, y + np.sin(a) * prof(v) * 1.005, foot + h * v], -1), .04 + .05 * (1 - v), 5, GOLDEN, GOLD, .25)
    n.tube([[x, y, foot + h * .97], [x, y, foot + h * 1.07]], [r * .03, .02], 5, GOLDEN, GOLD, .25); at, out = [], []
    for i, z in enumerate(np.arange(2., h * .80, 2.7 if near else 4.2)):
        v = z / h; R = prof(v); m = max(2, int(TAU * R / (2.1 if near else 3.3)))
        for a in (np.arange(m) + .5 * (i % 2)) / m * TAU - tw * v * TAU:
            d = np.array([np.cos(a), np.sin(a), 0.])
            if d[0] * np.sign(-x) < -.25 or (y > 120 and d[1] > .45) or any(abs(z - h * q) < 1.6 for q in rings): continue
            e = R * fold(a, v); at.append([x + d[0] * e, y + d[1] * e, foot + z]); out.append(d)
    if at: windows(n, np.array(at), np.array(out), 1.75 if near else 2.5, 1 if near else 0, 1.1, .18)
    for v in rings: collar(n, x, y, foot + h * v - r * .40, prof(v) * 1.02, prof(v) * 1.05 + r * .55, r * .40, near, .12, 56 if near else 26, 7)


def shell_tree(n, x, y, r, h, foot=0., stem=.13):
    """A great lip of pearl on one stem that carries a garden floor: the sweeping roofs beside the avenue."""
    folds = 14; fl = lambda u: np.abs(np.sin(u * np.pi * folds)) ** .7
    def f(u, v, o=0.): q = rising(v ** 1.15); R = r * stem + r * (1 - stem) * q[0] * (1 + .07 * np.cos(u * TAU * folds / 2)) - o; return x + np.cos(u * TAU) * R, y + np.sin(u * TAU) * R, foot + (h - foot) * q[1] + .05 * r * fl(u) * v ** 3
    n.sheet(f, folds * 12, 40, lambda u, v: tuple(c * (.84 + .16 * fl(u)) for c in hue("#f0e8e6", "#f5f1f1", "#e8e1f1", "#faf8f8")(v)), PEARL, False, .22, glow=lambda u, v: tuple(c * .16 * (1 - v) ** 1.5 + 0 * u for c in WARM), shut=True)
    for i in range(folds): v = np.linspace(.02, 1., 30); n.tube(np.stack(np.broadcast_arrays(*f(np.full(30, i / folds), v, -.015)), -1), .04, 6, GOLDEN, GOLD, .25)
    u = np.linspace(0, 1, folds * 10, endpoint=False); e = np.stack(np.broadcast_arrays(*f(u, np.ones(len(u)))), -1); n.tube(e, .12, 8, GOLDEN, GOLD, .25, shut=True); n.sheet(lambda u, v: (lambda p: (mix(x, p[0], v), mix(y, p[1], v), mix(h + .1, p[2] + .02, v)))(f(u, np.ones_like(u))), folds * 6, 4, BONE, PEARL, False, .5, shut=True)


def crystal(n, at, h=1.5, r=.36, bright=1., ring=True, light=10.):
    """A violet crystal that burns by itself: two points, six sides."""
    x, y, z = at; a = np.linspace(0, TAU, 7)[:6] + .3; belt = np.stack([x + np.cos(a) * r, y + np.sin(a) * r, np.full(6, z)], 1); up, low = np.array([x, y, z + h * .5]), np.array([x, y, z - h * .5]); P, N, G = [], [], []
    for i in range(6):
        for tip, sign in ((up, 1), (low, -1)):
            A, B = belt[i], belt[(i + 1) % 6]; m = (A + B) / 2; w = unit(np.cross(B - A, tip - A)) * sign; k = .55 + .75 * ((i * 5 + (sign > 0)) % 6) / 5; tri = [A, B, m, tip]; P += [A, B, tip, m]; N += [w] * 4; G += [VIOLET * .55 * k, VIOLET * .55 * k, VIOLET * .30 * k + .01, VIOLET * 1.5 * k + .22 * k]
    T = []
    for q in range(12): o = q * 4; A, B, tip, m = o, o + 1, o + 2, o + 3; T += [[A, m, tip], [m, B, tip]] if q % 2 == 0 else [[m, A, tip], [B, m, tip]]
    n.add(np.array(P), np.array(N), np.array(T), VIOLET, GLOW, .1, np.array(G) * bright)
    edge = lambda p, q: n.tube([p, q], .006 + r * .012, 4, lin("#e9dcff"), GLOW, glow=np.array([.62, .44, 1.1]) * .8 * bright); [(edge(belt[i], up), edge(belt[i], low)) for i in range(6)]
    if ring: b = np.linspace(0, TAU, 40, endpoint=False); n.tube(np.stack([x + np.cos(b) * r * 1.5, y + np.sin(b) * r * 1.5, z + .10 * np.cos(b + 1) * r], -1), .016 + r * .02, 6, GOLDEN, GOLD, .2, shut=True)
    if light: lamp((x, y, z), light, r * 1.2, (.62, .36, 1.))


def seat(n, at):
    """A shell to sit in, on one stem; it looks up the avenue."""
    n.push(at); q = way((0, .46, .50), (0, .30, .47), (0, .02, .45), (0, -.20, .56), (0, -.30, .92), (0, -.38, 1.24), many=22); i = np.arange(22); f = lambda u, v, o=0.: (lambda x, j, w: ((2 * u - 1) * w, np.interp(j, i, q[:, 1]) + o * .6 + .10 * x * smooth(.45, .8, v), np.interp(j, i, q[:, 2]) + o * .8 + .07 * x))((2 * np.asarray(u) - 1) ** 2, np.asarray(v) * 21, .285 * (1 - .9 * np.asarray(v) ** 12))
    n.sheet(lambda u, v: f(u, v, .03), 10, 22, lin("#f3e9e2"), CLAY, True, .5); n.sheet(lambda u, v: f(u, v, -.03), 10, 22, MILK, PEARL, False, .2); [n.tube(np.stack(f(np.full(22, e), np.linspace(0, .999, 22)), -1), .034, 6, MILK, PEARL, .2) for e in (0., 1.)]; n.lathe([(0, .17), (.03, .15), (.10, .05), (.34, .045), (.43, .12)], 14, GOLDEN, GOLD, (0, .05, 0), .2); n.pop()


def loop(n, at):
    """A loop to hold on to, on a thin strap."""
    x, y, z = at; n.tube([[x, y, z], [x, y, z - .62]], .012, 5, GOLDEN, GOLD, .25); a = np.linspace(0, TAU, 24, endpoint=False); n.tube(np.stack([0 * a + x, y + np.sin(a) * .085, z - .74 + np.cos(a) * .125], -1), .014, 6, GOLDEN, GOLD, .2, shut=True)


# ---------------------------------------------------------------- the train: a shell that opens
def train(n, x, y, long=19., wide=2.65, high=4.7):
    """Petals of pearl laid one over the other, a wide door to the avenue, and light inside, two rows of shells to sit in and loops to hold on to."""
    n.push((x, y, 0)); body = lambda t: np.maximum(1 - np.abs(t) ** 3.2, 0) ** .55; door = lambda t: np.maximum(1 - np.abs((t - .04) / .46) ** 5, 0) ** .5; lo, top, far = np.radians(-55), np.radians(66), np.radians(235); first = lambda t: mix(lo, top, door(t))
    def ring(t, a, o=0.): b = body(t); return np.cos(a) * (wide + o) * b, t * long / 2, .55 + high * .40 * b + np.sin(a) * (high * .56 + o) * b * np.where(np.sin(a) < 0, .90, 1)
    lay_ = lambda t, a: ((t * 3.6 + a * .62 + 9) % 1); petal = lambda t, a: .26 * (lambda q: q ** 1.5 * (1 - smooth(.84, 1., q)))(lay_(t, a)) * body(t)
    def skin(u, v): t = mix(-.995, .995, v); a = mix(first(t), far, u); return ring(t, a, petal(t, a) * smooth(0, .03, u) * smooth(1, .97, u) + .03)
    n.sheet(skin, 130, 420, lambda u, v: (lambda q: tuple(c * (.76 + .24 * np.sin(np.pi * q) ** .6) for c in hue("#ece4e6", "#f4f0f3", "#e4dcf0", "#fbf9f8")(q)))(lay_(mix(-.995, .995, v), mix(first(mix(-.995, .995, v)), far, u))), PEARL, True, .18)
    n.sheet(lambda u, v: (lambda t: ring(t, mix(first(t), far, u), -.22))(mix(-.985, .985, v)), 40, 150, hue("#f2e2cf", "#f7efe6") and (lambda u, v: hue("#f0dcc6", "#f8f1ea")(u)), PEARL, False, .3, glow=lambda u, v: tuple(c * .05 + 0 * v for c in WARM * [1, 1.15, 1.5]))
    t = np.linspace(-.995, .995, 220); edge = np.stack(np.broadcast_arrays(*ring(t, first(t), .02)), -1); n.tube(edge, .075, 8, GOLDEN, GOLD, .22); n.tube(np.stack(np.broadcast_arrays(*ring(t, first(t), -.20)), -1), .05, 6, GOLDEN, GOLD, .22)
    for k in np.arange(-4, 8): a = np.linspace(lo, far, 160); t = (k - .12 - a * .62) / 3.6; some = (np.abs(t) < .98) & (a > first(np.clip(t, -1, 1)) + .02); g = np.stack(np.broadcast_arrays(*ring(np.clip(t, -1, 1), a, .22 * body(np.clip(t, -1, 1)) + .03)), -1)[some]; n.tube(g, .035, 6, GOLDEN, GOLD, .22) if len(g) > 6 else None
    n.sheet(lambda u, v: (lambda t: (mix(-.66, .96, u) * wide * body(t), t * long / 2, .50 + 0 * u))(mix(-.86, .86, v)), 20, 60, MILK, PEARL, False, .14)
    for a_, f_ in ((first, True), (lambda t: 0 * t + far, False)): n.sheet(lambda u, v: (lambda t: ring(t, a_(t), mix(.03, -.22, u)))(mix(-.985, .985, v)), 4, 200, GOLDEN, GOLD, f_, .3)   # (How thick its shell is.)
    for t in np.linspace(-.72, .78, 9)[:-1] + .094: a = np.linspace(1.15, 1.95, 9); [n.sheet(lambda u, v: ring(t + .050 * (u - .5) * 1.5, mix(x0, x1, v), -.235), 4, 5, WARM * .5, GLOW, False, .3, glow=np.array([1.5, 1.02, .60])) for x0, x1 in ((1.22, 1.50), (1.66, 1.94))]
    for i, t in enumerate(np.linspace(-.66, .68, 9)):
        for x in (-1.06, -.38): seat(n, (x, t * long / 2, .50))
    for t in np.linspace(-.40, .48, 8): loop(n, (.55, t * long / 2, ring(t, 1.45, -.22)[2] - .02))
    for t in (-.36, .44): n.tube(way((wide * .82, t * long / 2, .42), (wide * .90, t * long / 2, 1.8), (wide * .80, t * long / 2, 3.1), [float(c) for c in ring(t, np.radians(78), -.20)]), .05, 8, GOLDEN, GOLD, .2)
    for t in np.linspace(-.72, .78, 9):   # (Ribs within, and between them round windows of light.)
        a = np.linspace(first(t) + .05, far, 40); thin = smooth(0, .22, a - a[0]) ** .5 + .01; n.tube(np.stack(np.broadcast_arrays(*ring(np.full(40, t), a, -.225 - .075 * thin)), -1), .075 * thin, 7, MILK, PEARL, .18); n.tube(np.stack(np.broadcast_arrays(*ring(np.full(40, t), a, -.225 - .160 * thin)), -1), .020 * thin, 5, GOLDEN, GOLD, .2)
        if t < .7: a = np.linspace(0, TAU, 20, endpoint=False); n.sheet(lambda u, v: ring(t + .083 + .050 * v * np.cos(u * TAU), 2.75 + .34 * v * np.sin(u * TAU), -.255), 20, 3, WARM * .5, GLOW, False, .3, glow=lambda u, v: tuple(c * (1.5 - .8 * v) for c in WARM * [1, 1.1, 1.3]), shut=True); n.tube(np.stack(np.broadcast_arrays(*ring(t + .083 + .052 * np.cos(a), 2.75 + .35 * np.sin(a), -.27)), -1), .025, 5, GOLDEN, GOLD, .2, shut=True)
    for t in np.linspace(-.6, .7, 6): lamp((x - .3, y + t * long / 2, 3.5), 5., .4, (1., .74, .45))
    # (Its way down to the avenue: a tongue of pearl.)
    c = .04 * long / 2; n.sheet(lambda u, v: (mix(wide * .9, wide + 3.0, u), c + (v - .5) * (5.2 - 1.3 * u), .51 - .47 * smooth(0, 1, u) + .10 * np.sin(np.pi * u)), 20, 20, MILK, PEARL, False, .18)
    for s in (-1, 1): u = np.linspace(0, 1, 20); n.tube(np.stack([mix(wide * .9, wide + 3.0, u), c + s * (2.6 - .65 * u), .52 - .47 * smooth(0, 1, u) + .10 * np.sin(np.pi * u)], -1), .05, 6, GOLDEN, GOLD, .22)
    n.tube([[wide + 3., c - 1.95, .05], [wide + 3., c + 1.95, .05]], .045, 6, GOLDEN, GOLD, .22); n.pop()


# ---------------------------------------------------------------- the star and what holds it
def star(n):
    g = np.random.default_rng(3); w = unit(g.normal(size=(34, 3))); f = g.uniform(3, 44, 34); ph = g.uniform(0, TAU, 34)
    def grain(x, y, z): p = np.stack([x, y, z], -1); q = sum(np.sin((p @ w[i]) * f[i] + ph[i] + 1.7 * np.sin((p @ w[(i * 7 + 3) % 34]) * f[i] * .7)) / (1 + f[i] * .03) for i in range(34)); return q / 7.
    def d(u, v): a, b = u * TAU, v * np.pi; return np.cos(a) * np.sin(b), np.sin(a) * np.sin(b), -np.cos(b)
    def fire(u, v): q = grain(*d(u, v)); k = clip(.42 + .55 * q); face = np.clip(-d(u, v)[1], 0, 1); e = .50 + .50 * face ** .6; return tuple(c * e for c in (.95 + 2.5 * k ** 1.6, .15 + 1.35 * k ** 2.4, .012 + .42 * k ** 4))
    clip = lambda q: np.clip(q, 0, 1); n.sheet(lambda u, v: tuple(c + BIG * q for c, q in zip(STAR, d(mix(.5, 1., u), v))), 130, 100, (.5, 1., .0), PANES, False, .3, glow=lambda u, v: tuple(c * .30 for c in fire(mix(.5, 1., u), v)))
    for tilt, turn, yaw, k in ((.24, .06, 0., 1.50), (1.5708, .0, 1.02, 1.30), (1.5708, .0, -.62, 1.40)):
        a = np.linspace(0, TAU, 160, endpoint=False); p = np.stack([np.cos(a), np.sin(a), 0 * a], -1); c, s = np.cos(tilt), np.sin(tilt); p = p @ np.array([[1, 0, 0], [0, c, s], [0, -s, c]]); c, s = np.cos(turn), np.sin(turn); p = p @ np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); c, s = np.cos(yaw), np.sin(yaw); p = p @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); n.tube(STAR + p * BIG * k, .95, 8, GOLDEN, GOLD, .25, GOLDEN * .55, shut=True)
        for i in range(0, 160, 40): n.ball(STAR + p[i + 9] * BIG * k, 3.0, GOLDEN, GOLD, 7, .25, GOLDEN * .5)
    # (Its light on all that stands along the avenue: bake.py `lights`.)
    for s in (-1, 1):   # (Two horns, as high as a hill.)
        q = way((s * 92, 648, -6), (s * 104, 650, 52), (s * 98, 655, 112), (s * 70, 660, 166), (s * 20, 662, 208), many=70); k = np.linspace(0, 1, 70); R = 30 * (1 - k) ** .85 + .3; up = unit(np.gradient(q, axis=0)); a_ = np.array([0, 1., 0]); b = unit(np.cross(up, a_)); fl = 12
        at = lambda u, v: (lambda i, a: tuple(np.stack([np.interp(i, np.arange(70), q[:, c]) + np.interp(i, np.arange(70), R) * (1 + .035 * np.abs(np.sin(a * fl / 2))) * (np.cos(a) * (0, 1.15, 0)[c] + np.sin(a) * np.interp(i, np.arange(70), b[:, c])) for c in range(3)])))(v * 69, u * TAU)
        n.sheet(at, 104, 69, lambda u, v: hue("#efe4de", "#f5efec", "#f2edf1", "#fcfaf8")(v), PEARL, True, .3, glow=lambda u, v: (lambda k: tuple(a + b * k for a, b in zip((.045, .042, .052), (.13, .060, .036))))(np.clip(.25 - s * np.sin(u * TAU) * .5 - np.cos(u * TAU) * .30 + .12 * np.abs(np.sin(u * TAU * fl / 2)), 0, 1) ** 1.3), shut=True)
        n.tube(q + b * R[:, None] * -s * 1.04 * np.sign(-s * b[20, 0] * s + 1e-9), .5 * (1.2 - k), 6, GOLDEN, GOLD, .25, GOLDEN * .2)


# ---------------------------------------------------------------- the hall of memories
def _wall(): q = way((24.7, 43.9, 0), (28, 43.9, 0), (33, 45.4, 0), (38.6, 50.2, 0), (40.9, 57, 0), (41.3, 64, 0), (40.9, 71, 0), (38.6, 77.8, 0), (33, 82.6, 0), (28, 84.1, 0), (24.7, 84.1, 0), many=900)[:, :2]; d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); return q, d, unit(np.gradient(q, axis=0)) @ np.array([[0, 1.], [-1, 0]])
WQ, WD, WN = _wall()   # the back wall of the hall, bent round at both ends: its line, how far along, and which way is in
TABLE = (31.2, 61.5); AWAKE = (25.0, 58.4)


def hall(n):
    y0, y1 = HALL; cell = 1.42; rows = 6; cols = int((WD[-1] - 2) / cell); low = 1.5; KIND = {(1., .62, .28): .08, (.95, .72, .50): .25, (.62, .48, 1.): .42, (.50, .66, 1.): .58, (.95, .55, .75): .75, (.45, .85, .80): .92}; g = np.random.default_rng(12); cy = lambda i, k: 1.4 + (i + .5 * (k % 2)) * cell; cz = lambda k: low + k * cell * .88; lean = lambda z: 2.2 * np.clip((z - 3.5) / 6., 0, 1.2) ** 2   # (It comes over like a wave.)
    def put(d, z, o=0.): o = o + (lean(z) + .10 * np.sin(z * 1.3 + d * .25)) * smooth(0, 7, np.minimum(d, WD[-1] - d)); return tuple(np.interp(d, WD, WQ[:, c]) + np.interp(d, WD, WN[:, c]) * o for c in (0, 1)) + (z + 0 * d,)
    def deep(y, z): k = np.clip(np.round((z - low) / (cell * .88)), 0, rows - 1); i = np.clip(np.round((y - 1.4) / cell - .5 * (k % 2)), 0, cols - 2); return 1 - smooth(.47, .535, np.hypot(y - cy(i, k), z - cz(k)))
    n.sheet(lambda u, v: put(u * WD[-1], 9.5 * v, -.62 * deep(u * WD[-1], 9.5 * v)), 900, 118, lambda u, v: (lambda h: tuple(mix(c, e, h) for c, e in zip(hue("#dccfd2", "#e6dbe0", "#d3c7de")(v), DEEP * 2.6)))(deep(u * WD[-1], 9.5 * v)), PEARL, True, .62)
    for k in range(rows):
        for i in range(cols - 1):
            y, z = cy(i, k), cz(k); mid = np.array(put(np.array(y), z, 0.)); w = np.array([np.interp(y, WD, WN[:, c]) for c in (0, 1)] + [0.]); near = k < 5 and 14 < y < WD[-1] - 14; a = np.linspace(0, TAU, 26, endpoint=False); n.tube(np.stack(put(y + np.cos(a) * .565, z + np.sin(a) * .565, .0), -1), .062, 7 if near else 5, MILK, PEARL, .18, shut=True); n.tube(np.stack(put(y + np.cos(a) * .505, z + np.sin(a) * .505, .022), -1), .014, 5, GOLDEN, GOLD, .25, shut=True)
            # (Each ball keeps one memory, with a light of its own.)
            c = np.array([(1., .62, .28), (.95, .72, .50), (.62, .48, 1.), (.50, .66, 1.), (.95, .55, .75), (.45, .85, .80)][g.choice(6, p=[.34, .22, .18, .12, .08, .06])]); b = g.uniform(.5, 1.5) * (g.uniform() > .12); r = g.uniform(.33, .385); at = mid - w * .19 - [0, 0, .03]; pass
            n.sheet(lambda u, v: tuple(q + r * e for q, e in zip(at, (np.cos(u * TAU) * np.sin(v * np.pi), np.sin(u * TAU) * np.sin(v * np.pi), -np.cos(v * np.pi)))), 20 if near else 14, 10 if near else 7, (KIND[tuple(c)], .08 + .5 * b, .5), PANES, False, .05, glow=c * b * .10, shut=True)
    # Its roof: petals of pearl from each pillar to the next and to the wall.
    for i, y in enumerate((47.3, 56.5, 71.5, 80.7)):
        folds = 12; fl = lambda u: np.abs(np.sin(u * np.pi * folds)) ** .7; x = 18.1; tall = 9.47
        def p(u, v, o=0.): a = u * TAU; z = tall * v; q = np.clip((v - .42) / .58, 0, 1); R = .46 * (1 + .5 * (1 - v) ** 8) + 3.85 * (1 - np.sqrt(np.maximum(1 - q ** 2.2, 0))) + o; R = R * (1 + .05 * fl(u)); return x + np.cos(a) * R * 1.15, y + np.sin(a) * R, z
        n.sheet(p, folds * 8, 60, lambda u, v: tuple(c * (.72 + .28 * fl(u)) for c in hue("#e9dcd6", "#e6dce4", "#d6cbe4", "#f0e9f0")(v)), PEARL, False, .2, shut=True); stop(n, (x, y, .75), high=9.)
        for j in range(folds): v = np.linspace(.0, .995, 40); n.tube(np.stack(np.broadcast_arrays(*p(np.full(40, j / folds), v, .012)), -1), .022, 5, GOLDEN, GOLD, .22)
    bow = lambda u, v: 9.40 - .55 * (1 - np.abs(np.sin(v * np.pi * 8)) ** .55) * np.sin(u * np.pi) ** .5; over = lambda u, v: (mix(22.9, 43., u), mix(y0 - .4, y1 + .4, v), bow(u, v))
    n.sheet(over, 40, 200, lambda u, v: hue("#f0ebf2", "#e6dff0")(u), PEARL, True, .3); [n.tube(np.stack(over(np.linspace(.02, .98, 40), np.full(40, k / 8)), -1) - [0, 0, .0], .03, 6, GOLDEN, GOLD, .22) for k in range(1, 8)]
    for d in (0., WD[-1]): z = np.linspace(0, 9.5, 24); n.tube(np.stack(put(np.full(24, d), z, -.34), -1), .46 - .10 * np.sin(z / 9.5 * np.pi), 16, NACRE, PEARL, .24); n.tube(np.stack(put(np.full(24, d), z, .13), -1) + [-.05, 0, 0], .035, 6, GOLDEN, GOLD, .22)   # (A stem where the wall ends.)
    n.sheet(lambda u, v: put(u * WD[-1], 9.5 * v, -.75), 120, 8, NACRE, PEARL, False, .3); q = WQ[::18] + WN[::18] * .15; stop(n, *[(*a, *b, .5) for a, b in zip(q[:-1], q[1:])], high=9.)
    # The table with the galaxy over it.
    tx, ty = TABLE; folds = 9; fl = lambda u: np.abs(np.sin(u * np.pi * folds)) ** .8; R = lambda v: 2.7 + 1.75 * v ** 2.4 + .35 * (1 - v) ** 6
    n.sheet(lambda u, v: (tx + np.cos(u * TAU) * R(v) * (1 + .03 * fl(u + v * .12)), ty + np.sin(u * TAU) * R(v) * (1 + .03 * fl(u + v * .12)), 1.12 * v), 200, 30, lambda u, v: tuple(c * (.70 + .30 * fl(u + v * .12)) for c in hue("#dccfd6", "#eae0e4", "#d8cee4", "#f5f0ec")(v)), PEARL, False, .16, glow=lambda u, v: tuple(c * (.5 + .5 * fl(u + v * .12)) for c in (.085, .070, .105)), shut=True); a = np.linspace(0, TAU, 160, endpoint=False); n.tube(np.stack([tx + np.cos(a) * 4.53, ty + np.sin(a) * 4.53, np.full(160, 1.13)], -1), .105, 10, GOLDEN, GOLD, .36, shut=True)
    for j in range(folds): v = np.linspace(.02, .99, 24); u = j / folds - v * .12; n.tube(np.stack([tx + np.cos(u * TAU) * (R(v) + .02), ty + np.sin(u * TAU) * (R(v) + .02), 1.12 * v], -1), .028, 6, GOLDEN, GOLD, .2)
    n.sheet(lambda u, v: (tx + np.cos(u * TAU) * mix(4.48, .01, v), ty + np.sin(u * TAU) * mix(4.48, .01, v), 1.10 - .22 * np.sin(v * np.pi / 2)), 90, 24, lin("#4a3c4e"), PEARL, False, .12, shut=True); stop(n, (tx, ty, 4.35), high=3.)
    galaxy(n, (tx, ty, 2.85), 3.9)
    for at, power, size, c in (((tx, ty, 2.9), 60., .8, (1., .66, .34)), ((35., 52., 6.), 58., 1.2, (.86, .74, 1.)), ((35., 74., 6.), 58., 1.2, (.86, .74, 1.)), ((24., 64., 7.4), 70., 1.4, (1., .80, .62)), ((25., 78., 6.5), 42., 1., (.86, .74, 1.)), ((24., 50.5, 6.5), 46., 1., (.86, .74, 1.))): lamp(at, power, size, c)
    lamp((23.5, 67.5, 2.6), 64., .6, (1., .80, .66)); lamp((31., 68., 3.4), 22., .6, (.9, .78, 1.)); lamp((22.6, 59., 4.6), 30., .5, (1., .84, .70)); lamp((AWAKE[0] - 2.2, AWAKE[1] - 2., 4.2), 26., .6, (.94, .84, 1.))   # (On the two who are awake.)
    for y in (50.6, 77.6): crystal(n, (26.5, y, 6.2), 2.1, .48, .9, False, 16.); n.tube([[26.5, y, 7.25], [26.5, y, 9.3]], .018, 5, GOLDEN, GOLD)
    # Crystals in cups of gold where the hall opens to the avenue.
    for y in (50.3, 53.4, 74.6, 77.7):
        n.lathe([(0, .44), (.06, .46), (.10, .30), (.45, .13), (.80, .20), (1.02, .40), (1.06, .41), (1.06, .30), (1.0, .05)], 28, GOLDEN, GOLD, (18.0, y, 0), .2); crystal(n, (18.0, y, 1.66), 1.25, .34, 1., False, 9.); stop(n, (18., y, .5))
    for a, b in ((48.3, 55.5), (72.5, 79.7)):
        n.sheet(lambda u, v: (18.0 + np.cos(v * np.pi) * .17, mix(a, b, u), np.sin(v * np.pi) * .34), 50, 8, MILK, PEARL, False, .2); n.tube([[18., a, .35], [18., b, .35]], .03, 6, GOLDEN, GOLD); stop(n, (18., a, 18., b, .3))
    for y, d in ((y0 - .25, 1), (y1 + .25, -1)): n.sheet(lambda u, v: (mix(16.3, 24.5, u), y + np.cos(v * np.pi) * .17, .34 * np.sin(v * np.pi)), 30, 8, MILK, PEARL, True, .2); n.tube([[16.3, y, .35], [24.5, y, .35]], .03, 6, GOLDEN, GOLD); n.lathe([(0, .30), (.38, .27), (.46, .20), (.50, .0)], 24, MILK, PEARL, (16.3, y, 0), .2); stop(n, (16., y, 24.9, y, .4))
    # (Two lines of gold that lead one in and round the table.)
    for o in (0, .34): inlay(n, way((8, 54 + o, 0), (14, 60 + o, 0), (19, 62.5 + o * .6, 0), (23.6 - o, 59.5, 0), (25.6 - o, 54.8 - o, 0), (31, 53.6 - o, 0), (35.6 + o, 57.6 - o, 0), (36.0 + o, 64. + o, 0), (32., 68.6 + o, 0), (25, 69.6 + o, 0), (19, 66.4 + o * .5, 0), (14, 69 + o, 0), (8, 76 + o, 0), many=260))


def octa(): p = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float) * .5; t = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]); return p, t, unit(p), np.ones(6)
MOTE = octa()


def galaxy(n, at, r, many=15000):
    """Stars of light over the table, in arms. (Any galaxy: it isn't the player's map.)"""
    g = np.random.default_rng(8); q = np.concatenate([g.exponential(.10, int(many * .28)), g.beta(1.5, 1.7, int(many * .72))]); q = np.clip(q, 0, 1.); arm = g.integers(0, 2, len(q)) * np.pi + (g.uniform(0, 1, len(q)) < .25) * np.pi / 2; a = arm + 5.4 * q ** .62 + g.normal(0, .13 + .11 * q, len(q)); z = g.normal(0, 1, len(q)) * (.012 + .045 * np.exp(-q * 7)); p = np.stack([np.cos(a) * q * r, np.sin(a) * q * r, z * r], 1); c, s = np.cos(.46), np.sin(.46); lean = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); p = p @ lean + at   # (It leans towards who comes in from the avenue.)
    hot = np.array([1., .74, .42]); cold = np.array([.78, .66, 1.]); k = np.clip(q * 1.3 + g.normal(0, .25, len(q)), 0, 1)[:, None]; dye = mix(hot, cold, k * .8); size = .011 + .030 * g.uniform(0, 1, len(q)) ** 5; much = g.uniform(.5, 2.4, len(q)) * (.9 - .1 * q); n.many(MOTE, p, np.tile([0, 0, 1.], (len(q), 1)), np.tile([1., 0, 0], (len(q), 1)), size, dye, GLOW, glow=np.repeat(dye * much[:, None], 6, 0)); n.ball(at, .13, hot, GLOW, 10, .3, hot * 3.4, (1.5, 1.5, .8))
    for x, y, z, w, d in ((-2.6, -2.5, .30, .15, "#7f9dc8"), (1.7, -3.1, .05, .10, "#d8b08a"), (-3.4, .8, .42, .08, "#c9a8d8"), (2.9, 1.9, -.10, .12, "#e6d8c8")): n.ball(tuple(np.array([x, y, z]) @ lean + at), w, lin(d), PEARL, 12, .2)


def inlay(n, line, r=.036):
    q = np.asarray(line, float)[:, :2]; d = unit(np.gradient(q, axis=0)); o = np.stack([d[:, 1], -d[:, 0]], 1); m = len(q); p = np.concatenate([np.c_[q + o * r * s, np.full(m, .006)] for s in (-1, 1)]); i = np.arange(m - 1); n.add(p, np.tile([0, 0, 1.], (2 * m, 1)), np.concatenate([np.stack([i, i + m, i + m + 1], 1), np.stack([i, i + m + 1, i + 1], 1)]), GOLDEN, GOLD, .22)


# ---------------------------------------------------------------- all of it
TAKEN = []
def placed(s, x, y, r):
    """Where a tower may stand: as near to the avenue as asked, or so much farther out that it touches none of those already there."""
    x = max(x, (44. if s > 0 and HALL[0] - 12 < y < HALL[1] + 12 else 39.) + 1.36 * r)
    while any(np.hypot(x - a, y - b) < 1.36 * (r + c) for o, a, b, c in TAKEN if o == s): x += 1.
    TAKEN.append((s, x, y, r)); return s * x, y


def street(quick=False):
    n = Net(11); LAMPS.clear(); STOPS.clear(); TAKEN[:] = [(-1, 96., 650., 34.), (1, 96., 650., 34.)]
    for x0, x1, y0, y1, *_ in GROUNDS: n.sheet(lambda u, v: (mix(x0, x1, u), mix(y0, y1, v), 0 * u), 12, 40, lin("#8b8b8a"), STONE, False, .2)
    # ---- near
    n.zone = 0; train(n, -19.3, 12.)
    for s in (-1, 1):   # (Long bent lines of gold in the floor, as if the whole of it were one shell.)
        for k, (a, b) in enumerate(((2.5, 15.5), (6.5, 15.8), (11., 16.))): inlay(n, way((s * .6, -13, 0), (s * a * .5, 2 + 8 * k, 0), (s * a, 18 + 15 * k, 0), (s * (a + b) / 2, 34 + 18 * k, 0), (s * b, 52 + 20 * k, 0), many=150)); inlay(n, way((s * b, -13 + 7 * k, 0), (s * (a + 3.5), 8 + 12 * k, 0), (s * a * .6, 30 + 16 * k, 0), (s * .8, 50 + 22 * k, 0), (-s * a * .7, 76 + 12 * k, 0), (-s * b, 104, 0), many=170))
        inlay(n, [[s * 15.6, y, 0] for y in np.linspace(-13, 106, 60)], .05)
    for y in np.arange(-6, 104, 10.): [crystal(n, (s * 14.4, y, 1.45), 1.5, .36, 1., True, 11.) for s in (-1, 1) if not (s > 0 and HALL[0] - 2 < y < HALL[1] + 2) and not (s < 0 and 3 < y < 21)]; [stop(n, (s * 14.4, y, .45)) for s in (-1, 1) if not (s > 0 and HALL[0] - 2 < y < HALL[1] + 2) and not (s < 0 and 3 < y < 21)]
    for i, (x, y, t, k) in enumerate(((-4.6, 8.2, -.25, 1.05), (8.6, 21., .2, 1.), (-9.4, 27., -.2, .95), (-2.5, 47., .1, 1.), (5.2, 62., 0., 1.02), (-10.2, 71., -.3, .97), (9.8, 90., .2, 1.))): people.bud(n, (x, y), t, k, arms=i in (0, 1, 3), seed=i); stop(n, (x, y, .75))
    people.flower(n, AWAKE, np.pi - .2, 1.04); stop(n, (*AWAKE, 1.75)); people.bud(n, (20.6, 73.4), .9, .97, seed=9); stop(n, (20.6, 73.4, .75)); hall(n)
    # ---- the sides
    n.zone = 1; X = 26.; L = [(0, 9.5, 5.4, 0.), (9.5, 6.6, 5.2, 3.4), (16.1, 6., 5., 7.6)]; terraces(n, -1, X, -16, 110, L); terraces(n, 1, X, -16, 110, L, bare=(0,), seed=1)
    # (The ditch the trains glide in, and the kerbs.)
    for a, b, z0, z1, d, m in ((-16.3, -16.5, .0, -1.1, MILK, PEARL), (-16.5, -21.9, -1.1, -1.1, DEEP * .6, CLAY), (-21.9, -22.1, -1.1, .22, MILK, PEARL), (-22.1, -26.3, .22, .22, BONE, PEARL)): n.sheet(lambda u, v: (mix(a, b, u), mix(-16, 640, v ** 2), mix(z0, z1, u)), 3, 160, d, m, True, .3)
    for x, z in ((-16.4, .02), (-22., .24)): n.tube([[x, y, z] for y in np.linspace(-16, 640, 120)], .07, 6, GOLDEN, GOLD, .22)
    for x in (-17.9, -20.5): n.tube([[x, y, -.92] for y in np.linspace(-16, 300, 60)], .13, 6, GOLDEN, GOLD, .2, AMBER * .10)
    for a, b in ((-16, HALL[0] - .46), (HALL[1] + .46, 640)): n.sheet(lambda u, v: (16.3 + .25 * smooth(0, 1, u), mix(a, b, v), .32 * np.sin(u * np.pi / 2)), 6, 90, MILK, PEARL, False, .2); n.sheet(lambda u, v: (mix(16.55, 26.3, u), mix(a, b, v), .32 + 0 * u), 10, 90, BONE, PEARL, False, .5); [n.sheet(lambda u, v: (mix(16.3, 26.3, u), y + 0 * u, .34 * v), 10, 2, MILK, PEARL, y == b, .3) for y in (a, b) if 0 < y < 200]; n.tube([[16.5, y, .32] for y in np.linspace(a, b, 80)], .06, 6, GOLDEN, GOLD, .22)
    for s in (-1, 1):
        for y in np.arange(-10, 110, 9.): lamp((s * 23.2, y, 4.6), 9., .7) if not (s > 0 and HALL[0] - 3 < y < HALL[1] + 3) else None; lamp((s * 26.4, y + 4, 13.4), 6., .6); lamp((s * 30.4, y, 19.6), 5., .6)
        for i, (x, y, r, h) in enumerate(((49, 2, 6., 84), (50, 24, 7., 118), (49, 46, 6., 78), (51, 68, 7., 104), (49, 92, 6., 86), (67, 12, 8., 132), (68, 56, 8., 142), (66, 100, 8., 120))): spire(n, *placed(s, x, y, r), r, h, 1, (.20, .36), i + 10 * (s > 0))
        for i, y in enumerate(np.arange(-8, 108, 11.6)): shell_tree(n, s * 33.6, y, 4.1 - .5 * (i % 2), 31.5 - 2.2 * (i % 2), 22.68)   # (Great lips of pearl on the roofs.)
    # (Behind him: the avenue's beginning, a front across it.)
    n.push((0, -16, 0), np.pi / 2); terraces(n, -1, 8., -34, 34, L, step=.34, near=1, seed=3); n.pop(); [lamp((x, -20.5, z), 13., .7) for x in (-14, -5, 5, 14) for z in (4.6, 12.6)]; [n.sheet(lambda u, v: (mix(a, b, u), mix(-25, c, v), -.01 + 0 * u), 30, 8, BONE, PEARL, False, .3) for a, b, c in ((-16.3, 16.3, -13.9), (-34, -16.3, -16.02), (16.3, 34, -16.02))]; n.sheet(lambda u, v: (mix(-22.1, -16.3, u), -15.99 + 0 * u, mix(-1.2, .0, v)), 6, 3, MILK, PEARL, True, .3)
    for x, r, h in ((-22, 6, 84), (-2, 7.5, 112), (19, 6, 78)): spire(n, x, -50, r, h, 1, (.25, .42), int(r + h))
    # ---- far
    n.zone = 2
    for s in (-1, 1):
        for a, b in ((110, 200), (200, 340), (340, 640)): terraces(n, s, 26., a, b, L if a < 200 else L[:2] if a < 340 else L[:1], 13. if a < 200 else 17., .8 if a < 200 else 1.6, 1 if a < 200 else 0, seed=4 + s)
        for y in np.arange(116, 640, 15.): crystal(n, (s * 14.4, y, 1.45), 1.5 if y < 300 else 2.2, .36 if y < 300 else .6, 1., y < 200, 11. if y < 180 else 0)
        for i, y in enumerate(np.arange(118, 600, 21.)):
            g = np.random.default_rng(i * 2 + (s > 0)); r, h = g.uniform(5, 7), g.uniform(66, 104) * (1 - .55 * smooth(150, 560, y)); spire(n, *placed(s, 48 + g.uniform(0, 6) + .07 * max(0, y - 200), y, r), r, h, 0, (.22, .38), i + 40 * (s > 0))
            if i % 2 == 0 or y < 260: r, h = g.uniform(7, 9), g.uniform(100, 145) * (1 - .5 * smooth(200, 560, y)); spire(n, *placed(s, 68 + g.uniform(0, 22) + .12 * max(0, y - 200), y + 10, r), r, h, 0, (.24, .40), i + 90 * (s > 0))
        for y in np.arange(116, 330, 22.): lamp((s * 22.5, y, 5.5), 24., 1.2); lamp((s * 26.4, y + 9, 14), 18., 1.2)
    for i, x in enumerate(np.linspace(-150, 150, 17)): spire(n, x, 740 + 10 * np.sin(i * 2.3), 6, 34 + 22 * np.abs(np.sin(i * 1.7)) - 12 * np.exp(-(x / 60) ** 2), 0, (.3, .5), i + 200)
    n.lathe([(0, 24), (4, 20), (7, 12), (16, 3.), (26, .2)], 40, NACRE, PEARL, (0, 668, 0), .3, glow=WARM * .25, evened=24, ruffle=lambda u, v: 1 + .06 * np.cos(u * TAU * 12)); star(n)
    n.sheet(lambda u, v: (mix(-400, 400, u), mix(-120, 900, v), -1.4 + 0 * u), 20, 20, DEEP * .5, CLAY, False, .8)
    # ---- what holds him
    e = HALL; stop(n, (-15.7, -12.6, -15.7, 104, .5), (15.9, -12.6, 15.9, e[0], .5), (15.9, e[1], 15.9, 104, .5), (-16, -12.8, 16, -12.8, .5), (-16, 104, 16, 104, .5), (-14.9, 10.4, -14.9, 14.4, .6), (15.9, e[0] - .1, 18.2, e[0] + .2, .5), (15.9, e[1] + .1, 18.2, e[1] - .2, .5), high=9.); return n


if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), "stops", len(STOPS), f"{time.time() - t:.1f} s"); [print("zone", z, "points", int((j["zone"] == z).sum()), "triangles", int((j["zone"][j["t"][:, 0]] == z).sum())) for z in range(3)]; print("bad", int((~np.isfinite(j["p"])).any(1).sum()), int((~np.isfinite(j["n"])).any(1).sum()), int((np.linalg.norm(j["n"], axis=1) < .5).sum()))
