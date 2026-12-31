# Open Historia — the things of the Ennu, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python ennu.py <folder> [names, as a pattern] [size of its pictures]. Smooth black without seams, grey felt, thin grey light.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from run import every
from lights import *
import ways
from ways import wear

wear("ennu", globals())

GREY = dict(color="#f2f6fa", edge="#8f9aa6", bright=2.0)
SOFT = dict(color="#e4eaf0", edge="#6f7a86", bright=1.3)
bk = silence_black
gl = silence_black
sat = silence_black
gy = lambda: plain("#6f747a", .55, 0., "#858a90")
pale = lambda: plain("#b8bdc2", .5, 0., "#ccd0d4")
felt = lambda: cloth("#5e6267", "#777b81", 3, .97)
dkf = lambda: cloth("#1a1b1e", "#26282c", 6, .95)
leafp = lambda: paper("#9da1a5", "#868a8e")
soil = lambda: rock("#2e2016", "#4a3524", "#140d08", .95, 3)
gls = lambda: plain("#dfe6ea", .05)
M = {}


def pebble(t, x, y, z, w, d, h, s, skin="solid", seed=1, many=40):
    f = [random.Random(seed).uniform(0, 6) for _ in range(3)]
    t.sheet([[(x + w * math.sin(b) ** .8 * math.cos(a) * (1 + .05 * math.sin(2 * a + f[0])), y + d * math.sin(b) ** .8 * math.sin(a) * (1 + .05 * math.sin(3 * a + f[1])), z + h * (1 - math.cos(b))) for a in np.arange(many) / many * TAU] for b in np.linspace(.0006, math.pi - .0006, 18)], s, skin, round_v=True, smooth=85)


def _signs(t, x, y, z, n, s, seed=1, step=.8, h=.5):
    g = random.Random(seed)
    for k in range(n): t.tube([(x + k * step + g.uniform(-.2, .2) * step, y + g.uniform(-.5, .5) * h, z), (x + k * step + g.uniform(-.1, .4) * step, y + g.uniform(-.5, .5) * h, z), (x + k * step + g.uniform(.1, .5) * step, y + g.uniform(-.5, .5) * h, z)], .05 * step + .02, s, 5)


M["first-note"] = lambda t: (setattr(t, "glow", GREY), t.plate([(3.2 * math.copysign(abs(math.cos(a)) ** .3, math.cos(a)), 6 * math.copysign(abs(math.sin(a)) ** .22, math.sin(a))) for a in np.arange(60) / 60 * TAU], .2, bk(), bevel=.05), [t.tube([(-2.2 + k * .5 + d[0], .6 + d[1], .14) for d in D], .05, gy(), 5, "glow") for k, D in enumerate((((0, -.4), (.1, .4)), ((0, .2), (.25, .3), (.2, -.3)), ((0, -.3), (.3, 0), (0, .3)), ((.1, .4), (.1, -.4)), ((0, 0), (.3, .1)), ((0, .4), (.2, -.1), (.35, .3)), ((.05, -.4), (.3, -.35)), ((0, -.2), (.2, .3), (.3, -.3)), ((.1, .1), (.2, .1))))], setattr(t, "held", ("palm",)))


def spoon(t): s = metal("#7e8078", "#a2a49a", "#d8dad0", "#26261f", "#54503f", .7, .42, .8); [t.sheet([[(1.55 * k * math.cos(a), -4.6 + 2.2 * k * math.sin(a), 4.0 + .75 * k * k + o) for a in np.arange(40) / 40 * TAU] for k in np.linspace(.04, 1, 10)], s, round_v=True, smooth=80, flip=o > 0) for o in (0, .14)]; t.tube(curve([(0, -2.6, 4.8), (0, -.4, 5.3), (0, 4, 4.9), (0, 6.4, 4.7)], 7), [*np.linspace(.42, .30, 11), *np.linspace(.32, .62, 11)], s, 10, flat=.4); box(t, (0, 0, 0), (8, 17, 2.4), sat(), .4); box(t, (0, 0, 2.4), (6.6, 15.4, .5), dkf(), .2); [box(t, (0, y, 2.8), (1.8, .5, 1.5), pale(), .1) for y in (-1.2, 4.6)]; box(t, (0, 0, 2.7), (7.4, 16.2, 5.4), gls(), .2, "glass"); t.tube(curve([(0, 8.6, 1.4), (0, 9.4, 6), (0, 7.4, 10), (0, 3, 10.6)], 7), .2, sat(), 8); at(t, (0, 2.6, 10.6), lambda: (t.turned([[.05, .3], [1.0, .1], [1.1, -.5], [.9, -.5]], sat(), 20), t.ball((0, 0, -.35), .55, gy(), "glow", 12)))
M["borrowed-spoon"] = lambda t: (setattr(t, "glow", GREY), setattr(t, "glass", "#eef4f8"), spoon(t), setattr(t, "held", ("palm",)))
M["unblinking-eye"] = lambda t: (setattr(t, "glow", GREY), t.ball((0, 0, 6), 6, gl(), many=64), at(t, (0, 0, 6), lambda: (t.tube([(3.0 * math.cos(a), 3.0 * math.sin(a), 5.22) for a in np.arange(64) / 64 * TAU], .26, gy(), 9, "glow", closed=True), t.turned(curve([[.05, 6.1], [1.6, 5.86], [2.7, 5.42]], 4), plain("#1c2024", .02, 0., "#2c3238"), 40)), (.12, -1, .16)), t.turned([[3.4, 0], [4.2, 0], [4.4, .5], [3.6, 1.4], [3.2, 1.2], [3.4, 0]], sat(), 44, smooth=40), setattr(t, "held", ("palm",)))


def plate(t): t.turned(curve([[.05, 0], [6, 0], [6.4, .3], [10, 1.4], [12, 2.0], [12.2, 2.3], [11.8, 2.4], [9.4, 1.8], [7, .9], [.05, .7]], 5), glaze("#7c8288", "#9aa0a6", None, .4, .16), 72); t.tube([(8.6 * math.cos(a), 8.6 * math.sin(a), 1.62) for a in np.arange(72) / 72 * TAU], .06, bk(), 5, closed=True); t.held = ("palm",)
M["plate-still-warm"] = plate


def log(t):
    t.glow = GREY; box(t, (0, 0, 0), (17, 23, 1.4), bk(), .5); g = random.Random(9)
    for k in range(19): x, y, a, z = -5.4 + (k % 4) * 3.6 + g.uniform(-.3, .3), 8.6 - (k // 4) * 4.3 + g.uniform(-.4, .4), g.uniform(-.25, .25), g.uniform(.75, 1.1); f = lambda p: (x + (p[0] * math.cos(a) - p[1] * math.sin(a)) * z, y + (p[0] * math.sin(a) + p[1] * math.cos(a)) * z, 1.42); t.tube([f((-.55 + .5 * math.cos(b), .5 * math.sin(b))) for b in np.arange(18) / 18 * TAU], .055, gy(), 5, "glow", closed=True); t.tube([f(p) for p in ((.3, 1.0), (.32, -.5), (.32, .1), (.6, .34), (.86, .2), (.88, -.5))], .055, gy(), 5, "glow")
    t.held = ("page",)
M["log-with-one-entry"] = log
M["nineteenth-key"] = lambda t: (t.tube(curve([(0, 4.4, .9), (0, 2, .85), (0, -1.4, .7), (0, -5.2, .55), (0, -6.4, .5)], 8), [*np.linspace(1.5, .62, 14), *np.linspace(.6, .42, 14), *np.linspace(.4, .12, 5)][:33], gl(), 22), t.ball((0, 4.4, .95), 1.72, gl(), many=34, squash=(1.1, 1.25, .62)), [pebble(t, .62 + k * .0, y, .2, w, .42, .32, gl()) for k, (y, w) in enumerate(((-3.0, .9), (-4.2, 1.2), (-5.4, .8)))], setattr(t, "held", ("palm",)))


def house(t):
    s, d = bk(), sat(); box(t, (0, 0, 0), (26, 22, 1), d, .3); box(t, (2, 3, 1), (11, 8, 6.4), s, .1); R = [(-4.4, -2.0, 7.2), (8.4, -2.0, 7.2), (8.4, 3, 11.8), (-4.4, 3, 11.8), (-4.4, 8, 7.2), (8.4, 8, 7.2)]; t.add([*R, *[(x, y, z - .6) for x, y, z in R]], [(0, 1, 2, 3), (3, 2, 5, 4), (9, 8, 7, 6), (10, 11, 8, 9), (6, 7, 1, 0), (4, 5, 11, 10), (0, 3, 9, 6), (3, 4, 10, 9), (7, 8, 2, 1), (8, 11, 5, 2)], s, "solid", 20); t.add([(-3.5, -1, 7.2), (-3.5, 7, 7.2), (-3.5, 3, 11.3), (7.5, -1, 7.2), (7.5, 7, 7.2), (7.5, 3, 11.3)], [(0, 2, 1), (3, 4, 5)], s, "solid", 20); box(t, (5.6, 5, 8.6), (1.6, 1.6, 4.4), s, .1); box(t, (-1.4, -1.05, 1), (2, .3, 4), d, .05); t.ball((-.7, -1.3, 3), .16, gy(), many=8); [(box(t, (x, -1.05, 3.2), (2, .25, 2.2), gy(), .04, "glow" if x < 4 else "solid"), box(t, (x, -1.2, 3.2), (.14, .2, 2.2), s, .02), box(t, (x, -1.2, 4.2), (2, .2, .14), s, .02)) for x in (2.4, 5.6)]; [box(t, (-1.4, -3 - k * 2.2, 1), (1.7, 1.5, .2), gy(), .1) for k in range(4)]
    P = [(-12, -10), (-2.8, -10)], [(0, -10), (12, -10)], [(12, -10), (12, 10)], [(12, 10), (-12, 10)], [(-12, 10), (-12, -10)]
    for a, b in P:
        n = max(2, int(math.dist(a, b) / 1.15)); [box(t, (a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 1), (.28, .28, 2.0), s, .05) for k in range(n + 1)]; [rod(t, (*a, z), (*b, z), .12, s, 6) for z in (1.8, 2.6)]
    at(t, (-8, 3, 1), lambda: (t.tube(curve([(0, 0, 0), (.3, 0, 3), (0, 0, 5)], 4), [.5, .4, .35, .3, .28, .25, .22, .2, .2], s, 9), [lump(t, p, r, k, moss("#15171a", "#2a2d31"), (1, 1, .9), .3, 20) for k, (p, r) in enumerate((((0, 0, 7), 2.6), ((1.4, .6, 5.8), 1.8), ((-1.4, -.4, 6), 1.7)))])); [lump(t, (x, y, 1.5), .9, k, moss("#15171a", "#2a2d31"), (1, 1, .8), .3, 14) for k, (x, y) in enumerate(((-9, -7), (-6.4, -7.6), (3, -7.4), (6, -7), (9.6, -6.6), (10, 0)))]; t.held = None
M["model-of-a-house"] = lambda t: (setattr(t, "glow", dict(color="#fff4e0", edge="#c8a878", bright=1.6)), house(t))
M["handful-of-soil"] = lambda t: (setattr(t, "glass", "#e8eef0"), bottle(t, [[2.4, 0], [2.7, .3], [2.7, 7], [1.6, 8.4], [1.4, 9.4], [1.7, 9.8]], gls(), .16, 40), lump(t, (0, 0, 2.7), 2.4, 4, soil(), (1, 1, 1.02), .10, 26), (lambda g: [t.ball((g.uniform(-1.6, 1.6), g.uniform(-1.6, 1.6), 5.0 + g.uniform(-.2, .3)), g.uniform(.1, .28), soil(), many=6) for _ in range(24)])(random.Random(2)), cork(t, (0, 0, 9), 1.35, 1.8, wood("#8a6a44", "#a8875c")), at(t, (3.2, -2.4, 4), lambda: box(t, (0, 0, -1.4), (3.6, .12, 2.4), paper("#d9d6cc", "#c4c0b2", "#22262a", 1.2, .5, 0), .03), (0, -.2, 1), .5), t.tube(curve([(1.5, 0, 8.9), (2.6, -1.4, 7), (2.4, -2.1, 5)], 5), .06, cord(), 5), setattr(t, "held", ("palm",)))


def door(t):
    s, d = bk(), sat(); [box(t, (q * 47, 0, 0), (9, 16, 208), d, .8) for q in (-1, 1)]; box(t, (0, 0, 204), (103, 16, 9), d, .8); box(t, (0, 0, 0), (103, 22, 3), d, .5)
    with t.moved(shift(-42, 2, 3) @ turn("Z", -.42)): box(t, (42, 0, 0), (83, 5, 200), s, .6); [(box(t, (42 + q * 19, -2.5, z), (28, .6, h), d, .3), box(t, (42 + q * 19, -2.8, z + 3), (22, .6, h - 6), s, .3)) for q in (-1, 1) for z, h in ((18, 70), (104, 80))]; [(rod(t, (76, 0, 96), (76, q * 6.4, 96), 1.0, gy(), 12), t.ball((76, q * 7.4, 96), 2.8, gy(), many=20)) for q in (-1, 1)]
    g = random.Random(3); [(lambda x, y, h, a: t.tube(curve([(x, y, 3), (x + math.cos(a), y + math.sin(a), 3 + h * .6), (x + math.cos(a) * 2.6, y + math.sin(a) * 2.6, 3 + h)], 3), [.35, .3, .26, .2, .14, .08, .03], leaf("#5a6a58", "#7c8c78"), 4))(g.uniform(-34, 40), g.uniform(-2, 8), g.uniform(3, 8), g.uniform(0, 6)) for _ in range(90)]; t.held = None
# Loot
M["grey-chip"] = lambda t: (pebble(t, 0, 0, 0, 1.7, 1.45, .17, gy(), seed=3), setattr(t, "held", ("palm",)))
M["cold-lamp"] = lambda t: (setattr(t, "glow", GREY), pebble(t, 0, 0, 0, 3, 2.6, .8, gl(), seed=2), t.tube([(3.02 * math.cos(a) * (1 + .05 * math.sin(2 * a + random.Random(2).uniform(0, 6))), 2.64 * math.sin(a), .8) for a in np.arange(60) / 60 * TAU], .16, gy(), 7, "glow", closed=True), setattr(t, "held", ("palm",)))
M["sample-bag"] = lambda t: (setattr(t, "glass", "#e6ecee"), t.sheet([[(x, y, .1 + .5 * max(0, math.cos(x / 4.4 * 1.5) * math.cos((y) / 6 * 1.5)) + .05 * math.sin(x * 2 + y)) for y in np.linspace(-6, 5.4, 22)] for x in np.linspace(-4.4, 4.4, 20)], gls(), "glass", smooth=80), t.sheet([[(x, y, .02) for y in np.linspace(-6, 5.4, 4)] for x in np.linspace(-4.4, 4.4, 4)], gls(), "glass", smooth=80, flip=True), box(t, (0, 5.4, 0), (9.2, 1.0, .35), bk(), .1), at(t, (0, -1.4, .3), lambda: (t.sheet([[(1.7 * math.sin(math.pi * u) * v, -3.2 + 6.0 * u, .12 + .18 * abs(v) + .1 * math.sin(u * 5)) for v in (-1, -.5, 0, .5, 1)] for u in np.linspace(.01, .99, 16)], leaf(), smooth=80), t.tube([(0, -4.2, .12), (0, 2.6, .16)], [.1, .03], leaf("#8a8a4a", "#a8a860"), 5))), box(t, (0, 3.6, .55), (5.4, 1.6, .06), pale(), .02), _signs(t, -2, 3.6, .64, 6, bk(), 4, .7, .7), setattr(t, "held", ("palm",)))
M["smooth-tool"] = lambda t: (t.tube(curve([(0, 8, 1.6), (0, 4, 1.7), (.4, 0, 1.5), (0, -4, 1.4), (0, -8, 1.2), (0, -10, .9)], 7), [.9, 1.2, 1.45, 1.6, 1.66, 1.64, 1.56, 1.45, 1.32, 1.22, 1.14, 1.1, 1.08, 1.1, 1.16, 1.24, 1.34, 1.44, 1.52, 1.56, 1.56, 1.5, 1.42, 1.3, 1.16, 1.02, .88, .74, .62, .52, .44, .36, .3, .24, .18, .1][:36], sat(), 24, flat=.8), t.tube([(0, y, 2.9 if y > 2 else 2.8) for y in (1.4, 3, 4.6)], .1, gy(), 6), setattr(t, "held", ("bar", (0, 3, 1.6))))
def _creep(t): g = random.Random(4); n = 90; R = lambda a: 11 + 1.6 * math.sin(3 * a + 1) + 1.1 * math.sin(5 * a) + 1.8 * max(0, math.sin(7 * a + 2)) ** 3; t.sheet([[(k * R(a) * 1.15 * math.cos(a), k * R(a) * math.sin(a), max(.04, .9 * (1 - k ** 6)) + .22 * math.sin(k * 7 + 3 * a) * (1 - k)) for a in np.arange(n) / n * TAU] for k in np.linspace(.02, 1, 16)], gl(), round_v=True, smooth=85); t.held = ("palm",)
M["hull-skin"] = _creep
M["night-drops"] = lambda t: (setattr(t, "glass", "#6a7078"), vial(t, plain("#0c0e12", .04), None, sat(), 1.1, 5), setattr(t, "held", ("palm",)))
M["index-card"] = lambda t: (box(t, (0, 0, 0), (12.6, 7.6, .08), paper("#a4a8ac", "#8f9397"), .02), rod(t, (-5.8, 2.4, .1), (5.8, 2.4, .1), .03, bk(), 4), _signs(t, -5.4, 3, .12, 7, bk(), 5, .9, .8), [_signs(t, -5.4, 1.2 - k * 1.3, .12, 11 - k * 2, bk(), 6 + k, .9, .7) for k in range(3)], box(t, (3.6, 4.1, 0), (3, .9, .08), bk(), .02), setattr(t, "held", ("palm",)))
M["still-field"] = lambda t: (setattr(t, "glow", SOFT), t.turned(curve([[.05, 0], [3.2, 0], [3.8, .5], [3.6, 1.1], [2.4, 1.3], [.05, 1.0]], 5), gl(), 56), t.tube([(2.2 * math.cos(a), 2.2 * math.sin(a), 1.32) for a in np.arange(56) / 56 * TAU], .06, gy(), 6, "glow", closed=True), setattr(t, "held", ("palm",)))
M["watchers-cape"] = lambda t: cloak(t, dkf(), sat(), 10, 18, 3, sat())
M["grey-salve"] = lambda t: (tin(t, 3, 2, sat(), None, None, wax("#8e9398", "#a6abb0")),)
M["far-map-tile"] = lambda t: (setattr(t, "glow", GREY), box(t, (0, 0, 0), (12, 12, .9), gl(), .15), (lambda g: ([t.ball((g.uniform(-5, 5), g.uniform(-5, 5), .92), g.choice((.07, .1, .16)), gy(), "glow", 6) for _ in range(46)], t.tube(curve([(-6, -2, .92), (-2, -1, .92), (1, 2.4, .92), (6, 3, .92)], 6), .05, gy(), 5, "glow"), t.tube([(1 + .7 * math.cos(a), 2.4 + .7 * math.sin(a), .93) for a in np.arange(24) / 24 * TAU], .05, gy(), 5, "glow", closed=True)))(random.Random(8)), setattr(t, "held", ("palm",)))
M["weightless-belt"] = lambda t: (setattr(t, "glow", SOFT), t.sheet([[(15 * math.cos(a) * (1 + .02 * math.sin(3 * a)) * q, 11 * math.sin(a) * q, z) for a in np.arange(90) / 90 * TAU] for z, q in ((0, 1), (4, 1), (4.1, .985), (4, .97), (0, .97), (-.1, .985), (0, 1))], dkf(), round_v=True, smooth=50, flip=True), [at(t, (15 * math.cos(a), 11 * math.sin(a), 2), lambda: (t.turned(curve([[.05, .9], [1.4, .8], [2.1, .2], [2.0, -.2]], 4), gl(), 34), t.tube([(1.2 * math.cos(b), 1.2 * math.sin(b), .88) for b in np.arange(30) / 30 * TAU], .07, gy(), 6, "glow", closed=True)), (math.cos(a) / 15, math.sin(a) / 11, 0)) for a in np.arange(6) / 6 * TAU - math.pi / 2], setattr(t, "held", ("bar", (0, 11, 4))))
M["listening-stone"] = lambda t: (setattr(t, "glow", SOFT), pebble(t, 0, 0, 0, 4.4, 4.0, 1.5, bk(), seed=5), [t.tube([(r * math.cos(a), r * .92 * math.sin(a), 3.0 - .115 * r * r * .9 - .003 * r ** 4) for a in np.arange(48) / 48 * TAU], .06, gy(), 6, "glow" if k == 0 else "solid", closed=True) for k, r in enumerate((.8, 1.6, 2.4))], setattr(t, "held", ("palm",)))
M["clearance-disc"] = lambda t: (t.turned(curve([[.05, 0], [1.9, 0], [2.2, .2], [1.9, .42], [.05, .42]], 4), gl(), 56), t.ball((0, 0, .42), .28, gy(), many=14, squash=(1, 1, .3)), setattr(t, "held", ("palm",)))
M["hall-pass"] = lambda t: (setattr(t, "glow", SOFT), pebble(t, 0, 0, 0, 2.6, 4, .4, gl(), seed=9), t.tube([(0, -2.2, .84), (0, 2.2, .84)], .07, gy(), 6, "glow"), setattr(t, "held", ("palm",)))
M["mending-dark"] = lambda t: (setattr(t, "glass", "#c8d0d6"), vial(t, plain("#020203", .9), None, bk(), 1.2, 8, sat()), setattr(t, "held", ("palm",)))
M["route-thread"] = lambda t: (setattr(t, "glow", GREY), (lambda P: (t.tube(P, .11, bk(), 6), [t.ball(tuple(P[int(k)]), r, gy(), "glow", 12) for k, r in zip(np.linspace(6, len(P) - 7, 9), (.3, .22, .42, .2, .3, .5, .22, .34, .26))]))(curve([(-6, -3, .3), (-4, 3, .3), (1, 4, .4), (4, 0, .6), (1, -3, .3), (-2, -1, .6), (0, 2, .3), (5, 3, .3), (7, -2, .3), (4, -5, .3)], 12)), setattr(t, "held", ("palm",)))
M["ring-of-elsewhere"] = lambda t: (setattr(t, "glow", SOFT), at(t, (0, 0, 17), lambda: (ring(t, 15, 1.2, gl(), many=96, sides=16), t.tube([(13.7 * math.cos(a), 13.7 * math.sin(a), 0) for a in np.arange(90) / 90 * TAU], .1, gy(), 6, "glow", closed=True)), (0, -1, .1)), box(t, (0, 0, 0), (11, 7, 2), sat(), .6), setattr(t, "held", ("bar", (0, 0, 32))))
M["small-gravity"] = lambda t: (t.ball((0, 0, 1.5), 1.1, plain("#020203", .03), many=40), (lambda g: [t.ball(((2.2 + g.random() ** 2 * 4) * math.cos(a), (2.2 + g.random() ** 2 * 4) * math.sin(a) , .14), g.uniform(.08, .2), (gy(), pale(), soil())[k % 3], many=7, squash=(1.3, 1, .7)) for k, a in enumerate(np.arange(60) / 60 * TAU * 7)])(random.Random(3)), t.turned(curve([[.05, .06], [1.2, .1], [3, .5], [7.4, .02], [7.6, -.5], [.05, -.7]], 5), sat(), 60), setattr(t, "held", ("palm",)))
# Trade


M["grey-wool"] = lambda t: ([at(t, (0, -9 + k * 9.4 if k < 3 else -4.4 + (k - 3) * 9.4, 0 if k < 3 else 8.2), lambda k=k: _feltroll(t, 48, 4.6, felt() if k % 2 else cloth("#3e4145", "#54575c", 3, .97))) for k in range(5)],)
def _feltroll(t, long, r, s): t.sheet([[(x, (r - .05 * a) * math.cos(a), r + (r - .05 * a) * math.sin(a)) for x in (-long / 2, 0, long / 2)] for a in np.linspace(0, TAU * 6, 180)], s, smooth=85); [at(t, (q * (long / 2 - .3), 0, r), lambda: t.turned([[.05, 0], [r * .93, 0]], cloth("#2c2e31", "#4a4d52", 3), 30), (q, 0, 0)) for q in (-1, 1)]
def leaves_grey(t): case(t, 30, 22, 7, sat(), gy(), felt(), lambda z: heap(t, (0, 0, z), 25, 17, 3.4, 260, lambda k, p, g: at(t, p, lambda: t.tube(curve([(-1.2, 0, 0), (0, .3, .3), (1.2, -.1, .1)], 3), [.1, .24, .3, .32, .28, .2, .06], leaf("#5c6468", "#7c8488"), 5, flat=.35), (g.gauss(0, .6), g.gauss(0, .6), 1), g.uniform(0, 6)), 3)); at(t, (-6, -18, 0), lambda: (pot(t, [[2.2, 0], [2.6, .4], [3.6, 3.4], [3.7, 4.4]], bk(), 40, thick=.3), t.turned([[.05, 3.5], [3.3, 3.5]], plain("#a8b0b4", .02), 30))); t.held = None
M["ennu-tea"] = leaves_grey
M["silent-motors"] = lambda t: (setattr(t, "glow", SOFT), [at(t, p, lambda: (t.turned(curve([[6, -2.2], [11, -2.2], [12, 0], [11, 2.2], [6, 2.2], [5.4, 0], [6, -2.2]], 5), gl(), 72), t.tube([(8.6 * math.cos(a), 8.6 * math.sin(a), 2.42) for a in np.arange(60) / 60 * TAU], .12, gy(), 6, "glow", closed=True), t.ball((0, 0, 0), 1.8, gy(), many=22)), n) for p, n in (((-14, 4, 13), (.25, -1, .1)), ((14, 6, 13), (-.2, -1, .1)), ((0, -14, 4.2), (0, -.1, 1)))], box(t, (0, 4, 0), (54, 14, 2.6), sat(), .8))
M["grey-paint"] = lambda t: ([at(t, (x, y, z), lambda k=k: (drum(t, 7.4, 15, bk() if k % 2 else gy(), pale(), None, None))) for k, (x, y, z) in enumerate(((-16, 5, 0), (0, 5, 0), (16, 5, 0), (-8, 5, 15.4), (8, 5, 15.4)))], at(t, (4, -14, 0), lambda: (pot(t, [[7, 0], [7.4, .5], [7.4, 9]], sat(), 48, thick=.35), t.turned(curve([[.05, 7.7], [2, 7.9], [4, 7.6], [7.1, 7.8]], 3), plain("#8a9096", .1, 0., "#7c828e"), 40), t.tube(curve([(7.2, -.6, 9), (7.7, -.8, 6), (7.6, -.6, 3)], 4), [.2, .5, .6, .6, .6, .7, .8, .7, .2], plain("#8a9096", .12), 7))))
M["blank-books"] = lambda t: [at(t, p, lambda k=k: book(t, 16, 23, 3.0 + (k % 3) * .5, bk() if k % 3 else felt(), leafp(), None), (0, 0, 1), a) for k, (p, a) in enumerate([((x, 0, z), s) for x in (-10, 10) for z, s in ((0, .02), (3.8, -.05), (7.6, .06), (11.4, -.02))] + [((0, -21, 0), .3)])] and None
M["thin-blankets"] = lambda t: ([folded(t, 34, 26, 2.2, (dkf(), felt(), cloth("#8a8e94", "#a2a6ac", 5, .95))[k % 3], 4, k + 1, (0, 0, k * 2.4)) for k in range(9)],)


def oldthings(t):
    box(t, (0, 0, 0), (60, 34, 3), sat(), .6); cl = pot_clay(); at(t, (-17, 2, 3), lambda: (t.sheet([[(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(.5, .5 + TAU * (.96 if z < 9 else .62 + .05 * math.sin(z * 3)), 44)] for r, z in curve([[4, 0], [7.6, 5], [8, 9], [6, 14], [3.4, 17], [4.2, 19]], 4)], cl, smooth=80), t.sheet([[(r * .93 * math.cos(a), r * .93 * math.sin(a), z + .1) for a in np.linspace(.5, .5 + TAU * (.96 if z < 9 else .62 + .05 * math.sin(z * 3)), 44)] for r, z in curve([[4, 0], [7.6, 5], [8, 9], [6, 14], [3.4, 17], [4.2, 19]], 4)], cl, smooth=80, flip=True), t.turned([[.05, .1], [4, .1]], cl, 30)))
    at(t, (3, 1, 3.4), lambda: (t.plate(curve([(0, -10, 0), (3.6, -6, 0), (3, 0, 0), (3.2, 7, 0), (0, 10, 0), (-3.2, 7, 0), (-2.8, 0, 0), (-3.4, -6, 0)], 5, True)[:, :2], 1.0, earth.leather("#7a5230", "#4e321a"), bevel=.2), [t.tube(curve(P, 6), .5, earth.leather("#5a3a20"), 6, flat=.4) for P in ([(0, -6.4, .5), (-2.4, -3, 2.6), (-2.9, 0, .5)], [(0, -6.4, .5), (2.4, -3, 2.6), (2.9, 0, .5)], [(-2.9, 5, .5), (0, 7, 5), (2.9, 5, .5)])]), (0, 0, 1), .25)
    at(t, (20, 0, 3.4), lambda: (box(t, (0, 5, 0), (12, 4, 1), earth.bone(), .3), [box(t, (-5.4 + k * .9, -.4, .15), (.45, 7, .6), earth.bone(), .15) for k in range(13) if k not in (4, 9)]), (0, 0, 1), -.15); [box(t, (x, -13.6, 3), (7, .3, 3), pale(), .05) for x in (-17, 3, 20)]
def pot_clay(): return earth.glaze("#a8683c", "#c08050", "#3a2014", .7, .7)
M["borrowed-things"] = oldthings
M["cable-black"] = lambda t: ([at(t, (x, y, 0), lambda: reel(t, 14, 12, sat(), bk(), gy())) for x, y in ((-15, 3), (15, 0))], t.tube(curve([(-15, -10, .5), (-8, -17, .4), (4, -15, .4), (8, -20, .4), (18, -19, .4)], 8), .4, bk(), 8))


# Explorer's things
M["grey-lens-lamp"] = lambda t: (setattr(t, "glow", GREY), t.tube([(0, y, 2.2) for y in (-6.4, -6.0, 0, 6, 6.6)], [2.0, 2.3, 2.0, 1.7, 1.2], sat(), 34, smooth=40), at(t, (0, -6.4, 2.2), lambda: (t.turned(curve([[.05, .7], [1.2, .5], [1.9, 0]], 4), gl(), 32), t.tube([(1.5 * math.cos(a), 1.5 * math.sin(a), .42) for a in np.arange(36) / 36 * TAU], .13, gy(), 7, "glow", closed=True)), (0, -1, 0)), setattr(t, "held", ("bar", (0, 1, 2.2))))
M["float-harness"] = lambda t: (setattr(t, "glow", SOFT), [t.tube(curve(P, 9, closed), 1.8, dkf(), 8, flat=.18, closed=closed) for P, closed in (([(-9, -2, 36), (-7, -6, 24), (0, -7.6, 15), (7, -6, 24), (9, -2, 36), (6, 5, 32), (0, 7, 22), (-6, 5, 32)], True), ([(13, 0, 8), (8, -7, 8), (-8, -7, 8), (-13, 0, 8), (-8, 7, 8), (8, 7, 8)], True), ([(0, -7.6, 15), (0, -7.8, 8)], False), ([(0, 7.0, 22), (0, 7.4, 8)], False))], [at(t, p, lambda: (t.turned(curve([[.05, 1.1], [1.8, .9], [2.6, 0], [2.2, -.4]], 4), gl(), 34), t.tube([(1.4 * math.cos(b), 1.4 * math.sin(b), 1.05) for b in np.arange(30) / 30 * TAU], .09, gy(), 6, "glow", closed=True)), n) for p, n in (((0, -8, 15), (0, -1, 0)), ((-13, 0, 8), (-1, 0, 0)), ((13, 0, 8), (1, 0, 0)), ((0, 7.8, 20), (0, 1, 0)))], setattr(t, "held", None))


def skin(t): s = plain("#101216", .30, 0., "#1c1f24"); folded(t, 22, 28, 3.6, s, 5, 4); at(t, (0, 2, 3.8), lambda: (t.sheet([[(7.4 * math.sin(b) * math.cos(a), 9.6 * math.sin(b) * math.sin(a) , 5.4 * math.cos(b) ** 1.0 * (1 + .12 * math.exp(-((math.sin(b) * math.cos(a)) / .16) ** 2 - ((math.sin(b) * math.sin(a) + .06) / .3) ** 2)) - (0)) for a in np.arange(56) / 56 * TAU] for b in np.linspace(.02, math.pi / 2, 26)], s, round_v=True, smooth=85), [t.ball((q * 2.8, 1.6, 4.4), 1.6, gl(), many=22, squash=(1.15, .7, .5)) for q in (-1, 1)])); t.held = None
M["vacuum-skin"] = skin
M["wall-ear"] = lambda t: (t.turned(curve([[.5, 0], [.7, 4], [1.2, 7], [3.2, 10], [6.2, 12], [6.6, 12.2], [6.2, 12.4], [2.8, 10.4], [.8, 7.4], [.3, 5], [.05, 5]], 5), gl(), 56), t.ball((0, 0, 0), .9, gy(), many=18, squash=(1, 1, .6)), setattr(t, "held", ("stem", 3)))
M["ships-list"] = lambda t: (setattr(t, "glow", SOFT), box(t, (0, 0, 0), (12, 19, .4), bk(), .15), [_signs(t, -4.6, 8.2 - k * .84, .42, 5 + (k * 7) % 5, gy(), k + 3, .8, .5) for k in range(19)], [t.ball((-5.2, 8.2 - k * .84, .42), .1, gy(), "glow", 6) for k in range(19)], _signs(t, -2, -8.4, .42, 7, pale(), 40, .6, .4), setattr(t, "held", ("page",)))
M["smooth-key"] = lambda t: (t.turned(curve([[.05, 0], [1.3, .3], [1.9, 1.5], [1.6, 3], [.8, 4.8], [.3, 6.4], [.05, 7.4]], 6), gl(), 40), setattr(t, "held", ("palm",)))
M["sleep-ring"] = lambda t: (setattr(t, "glow", SOFT), t.tube([(9 * math.cos(a), 10.6 * math.sin(a), 1.4 + .8 * math.sin(a)) for a in np.linspace(-math.pi / 2 - 2.6, -math.pi / 2 + 2.6, 80)], [*np.linspace(.3, .8, 20), *([.85] * 40), *np.linspace(.8, .3, 20)], gl(), 12, flat=.5), t.ball((0, -10.9, .7), 1.1, gy(), "glow", 20, (1, .5, 1)), setattr(t, "held", ("palm",)))
M["grey-provisions"] = lambda t: (box(t, (0, 0, 0), (9, 9, .6), sat(), .2), [box(t, (q * 4.3, 0, .6), (.5, 9, 4.4), sat(), .1) for q in (-1, 1)], [at(t, (0, 0, .6 + k * .92), lambda k=k: box(t, (0, 0, 0), (7.4, 7.4, .8), grains(("#8a8578", "#7c8288", "#94887c")[k % 3], ("#a49e90", "#969ca2", "#aca092")[k % 3], 7, .85), .25), (0, 0, 1), random.Random(k).uniform(-.08, .08)) for k in range(9)], box(t, (7.6, -7.4, 0), (7.4, 7.4, .8), grains("#8a8578", "#a49e90", 7, .85), .25), setattr(t, "held", ("palm",)))
M["sample-tongs"] = lambda t: ([t.tube(curve([(q * .4, 20, 1.2), (q * 1.8, 10, 1.2), (q * .5, 0, 1.2), (-q * .0 + q * 1.0, -12, 1.2), (q * 2.2, -20, 1.2), (q * .7, -24, 1.2)], 7), [*np.linspace(.7, .5, 18), *np.linspace(.5, .3, 18)], sat(), 10, flat=.7) for q in (-1, 1)], [t.ball((q * .7, -24, 1.2), .6, pale(), many=14, squash=(.6, 1.4, 1)) for q in (-1, 1)], t.ball((0, 20, 1.2), 1.0, gy(), many=18), ring(t, 2, .3, gy(), (0, 23, 1.2), many=30, sides=8), setattr(t, "held", ("bar", (0, 12, 1.2))))
M["cold-suit"] = lambda t: cloak(t, felt(), dkf(), 13, 19, 5, bk())


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
HUSH = dict(color="#ffffff", edge="#9aa6b2", bright=1.9)
hush = lambda: plain("#eef2f6", .2)
def drop(t, w, d, h, z=0., s=None): t.sheet([way.rim(w, d, k, z + h * u) for k, u in curve([(.03, 0, 0), (.5, .03, 0), (.88, .22, 0), (1., .5, 0), (.88, .78, 0), (.5, .97, 0), (.03, 1., 0)], 5)[:, :2]], (s or silence_black)(), round_v=True, smooth=85)
def hoop(t, r, z, s=None, k=.012, y=1.): t.tube([(r * math.cos(a), r * y * math.sin(a), z) for a in np.arange(80) / 80 * TAU], max(.05, r * k), (s or way.trim)(), 8, closed=True)
def slip(t, w, d, h, s=None, skin="solid"): O = [(w / 2 * math.copysign(abs(math.cos(a)) ** .62, math.cos(a)), d / 2 * math.copysign(abs(math.sin(a)) ** .62, math.sin(a))) for a in np.arange(64) / 64 * TAU]; t.plate(O, h, (s or silence_black)(), bevel=h * .42, skin=skin); return O


def sheets(t):
    """Drops of black glass, let run flat, standing in one thin hoop."""
    for k in range(6): at(t, (0, -10 + k * 4, 27), lambda k=k: slip(t, 66 - k * 2, 50 - k, 1.3), (0, -1, .06))
    for z, w in ((14, 36), (30, 38)): t.tube(way.rim(w * 2, 40, 1., z), .5, way.trim(), 8, closed=True)
    [t.tube([(q * 33, p * 9, 14), (q * 34, p * 13, 0)], .7, way.trim(), 8) for q in (-1, 1) for p in (-1, 1)]; t.held = None
M["black-glass"] = sheets


def winters(t):
    t.glow = HUSH
    for x, y, s in ((-15, 4, 1.), (14, 6, .9), (2, -15, .78)):
        with t.moved(shift(x, y, 0) @ Matrix.Scale(s, 4)): drop(t, 25, 25, 21, 1.4); hoop(t, 15.6, 11.6); [t.tube([(12.4 * math.cos(a), 12.4 * math.sin(a), 11.6), (15.6 * math.cos(a), 15.6 * math.sin(a), 11.6)], .13, way.trim(), 5) for a in np.arange(3) / 3 * TAU]; t.tube([(p[0] * 1.004, p[1] * 1.004, p[2]) for p in way.rim(25, 25, .975, 14.6)], .14, hush(), 6, "glow", closed=True); g = random.Random(int(x) + 20); [lump(t, (11.6 * math.cos(a), 11.6 * math.sin(a), 15.6), g.uniform(.5, 1.2), k, plain("#e8f0f6", .7), (1.4, 1.4, .5), .2, 10) for k, a in enumerate(np.arange(11) / 11 * TAU + g.random())]
    t.held = None
M["cold-boxes"] = winters


def skies(t):
    t.glow = HUSH; g = random.Random(4); hoop(t, 21, 1.4, None, .02)
    for k in range(7):
        a = -1.05 + k * .35
        with t.moved(shift(math.sin(a) * 9, -math.cos(a) * 3 + 6, 13) @ turn("Z", -a * .8)): at(t, (0, -k % 2 * .3, 0), lambda: (slip(t, 19, 25, .7), [t.ball((g.gauss(0, 3.4), g.gauss(0, 4.6), .36), g.choice((.10, .13, .24)), hush(), "glow", 6) for _ in range(26)] if k in (2, 3, 4, 6) else None), (0, -1, .10))
    t.held = None
M["star-photographs"] = skies


def mornings(t):
    t.glow = HUSH; drop(t, 38, 38, 8, 0); [at(t, (r * math.cos(a), r * math.sin(a), 6 - r * .10), lambda h=h, k=k: (t.turned(curve([[.05, -2], [.8, -2], [.95, h * .5], [.7, h - .6], [.05, h]], 5), silence_black() if k % 4 else gy(), 22), ring(t, 1.0, .10, hush() if k % 4 == 0 else way.trim(), (0, 0, h * .62), many=24, sides=6, skin="glow" if k % 4 == 0 else "solid"))) for k, (r, a, h) in enumerate([(13, b, 15 + 3 * math.sin(b * 2)) for b in np.arange(12) / 12 * TAU] + [(7, b + .3, 20 + 2 * math.cos(b * 3)) for b in np.arange(6) / 6 * TAU] + [(0, 0, 25)])]; hoop(t, 22, 5); t.held = None
M["field-recordings"] = mornings


def nineteen(t):
    t.glow = HUSH; t.turned(curve([[.05, .4], [12, 0], [17, 1], [18, 2.2], [17, 3], [15.6, 2.8], [.05, 2.4]], 6), silence_black(), 64); hoop(t, 20, 2.0); [t.tube([(r * math.cos(a), r * math.sin(a), 2.62 + .012 * r) for a in np.linspace(b, b + 4.8, 60)], .07, hush(), 5, "glow") for r, b in ((4.4, 0), (8.6, 1.4), (12.8, 3.1))]; g = random.Random(7)
    for k in range(19): r, a = (4.4, 8.6, 12.8)[k % 3], k * 2.399; lump(t, (r * math.cos(a), r * math.sin(a), 3.5), 1.15, k, silence_black() if k % 2 else gy(), (1.2, 1.0, .75), .04, 20)
    t.held = None
M["chess-sets"] = nineteen


def one_thought(t):
    """A black drop with a hollow the shape of somebody sitting, in a thin ring."""
    t.glow = HUSH
    for x, y, a, s in ((-28, 6, .4, 1.), (28, -4, -.35, .94)):
        with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(s, 4)):
            f = lambda u, v: ((25 - 3 * u) * math.sin(math.pi * min(.985, .10 + .84 * u)) ** .5 * math.sin(v), (25 - 3 * u) * math.sin(math.pi * min(.985, .10 + .84 * u)) ** .5 * -math.cos(v) * .92, 4 + 78 * u * (.36 + .64 * (.5 - .5 * math.cos(v)) ** 1.1)); G = [[f(u, v) for v in np.linspace(0, TAU, 61)] for u in np.linspace(0, 1, 26)]; t.sheet([[(.01, 0, 4)] * 61] + G, silence_black(), round_v=False, smooth=85, flip=False); top = G[-1]; t.sheet([top, [(p[0] * .86, p[1] * .86 + .6, p[2] - 1.4) for p in top], [(p[0] * .72, p[1] * .66 - 1, 27 + (p[2] - 27) * .34) for p in top], [(p[0] * .3, p[1] * .3 - 1, 25) for p in top], [(0, -1, 24.6)] * 61], cloth("#33363b", "#4c5056", 5, .95), smooth=85); hoop(t, 33, 22, None, .016); [t.tube([(33 * math.cos(b), 33 * math.sin(b), 22), (24 * math.cos(b), 24 * math.sin(b), 20)], .4, way.trim(), 7) for b in (.5, 2.6, 4.7)]; t.tube(way.rim(34, 32, 1., .6), .5, hush(), 6, "glow", closed=True)
    t.held = None
M["sleep-chairs"] = one_thought


def far(t):
    """A black drop that has nothing in it, and shows what is far away in the ring before it."""
    t.glow = HUSH; at(t, (0, 0, 44), lambda: (t.turned(curve([[.05, -26], [2.4, -25], [6, -14], [7.0, 0], [4.6, 14], [1.8, 24], [.05, 26]], 6), silence_black(), 50), [(t.tube([(r * math.cos(a), r * math.sin(a), z) for a in np.arange(70) / 70 * TAU], .34, way.trim(), 8, closed=True)) for r, z in ((9.6, -18), (11.4, -26), (13.6, -36))], t.tube([(12.9 * math.cos(a), 12.9 * math.sin(a), -36) for a in np.arange(70) / 70 * TAU], .16, hush(), 6, "glow", closed=True), [t.tube(curve([(6.6 * math.cos(a), 6.6 * math.sin(a), -10), (10.4 * math.cos(a), 10.4 * math.sin(a), -20), (13.6 * math.cos(a), 13.6 * math.sin(a), -36)], 5), .2, way.trim(), 5) for a in np.arange(3) / 3 * TAU]), (.93, 0, .36)); [t.tube(curve([(0, 0, 38), (10 * math.cos(a), 10 * math.sin(a), 20), (22 * math.cos(a), 22 * math.sin(a), 0)], 6), np.linspace(.9, .4, 13), way.trim(), 8) for a in np.arange(3) / 3 * TAU + .5]; t.held = None
M["telescopes"] = far


def weather(t):
    t.glass = "#e8eef2"; t.glow = HUSH; t.turned(curve([[.05, 1], [4.6, 2.4], [6.2, 7.4], [4.6, 12.4], [.05, 14]], 7), gls(), 54, "glass"); g = random.Random(2); [lump(t, (max(-2.4, min(2.4, g.gauss(0, 1.5))), max(-2.2, min(2.2, g.gauss(0, 1.4))), 9.0 + g.gauss(0, .4)), g.uniform(1.0, 1.5), k, plain("#7e858c", .95, 0., "#a9b0b6"), (1.15, 1.1, .7), .2, 18) for k in range(9)]; [t.tube([(x, y, z), (x + .1, y, z - g.uniform(.5, 1.1))], .035, plain("#c8d4dc", .1), 4) for x, y, z in [(g.gauss(0, 1.8), g.gauss(0, 1.6), g.uniform(4.4, 8)) for _ in range(30)]]; t.turned([[.05, 2.6], [4.4, 2.8]], plain("#3c4248", .05), 40); hoop(t, 7.8, 7.4, None, .03); t.turned(curve([[.05, 0], [3.4, 0], [3.8, .7], [2.6, 1.6], [.05, 1.6]], 4), silence_black(), 40); drop(t, 3.6, 3.6, 1.8, 13.2); t.held = ("palm",)
M["jar-of-weather"] = weather


def supper(t): t.sheet([[(x, 2.5 * w * math.cos(a), 1.5 * max(.35, w) + 1.45 * w * math.sin(a)) for a in np.arange(36) / 36 * TAU] for x, w in [(-7 + 14 * u, math.sin(math.pi * min(.99, .04 + .90 * u)) ** .6) for u in np.linspace(0, 1, 26)]], silence_black(), round_v=True, smooth=85); ring(t, 2.0, .14, way.trim(), (4.2, 0, 1.5), (1, 0, 0), 36, 7); lump(t, (8.6, 0, .7), 1.0, 2, plain("#8e9398", .5, 0., "#a6abb0"), (1.5, 1, .7), .12, 18); t.held = ("palm",)
M["paste-tube"] = supper


def moss_light(t): t.glow = HUSH; way.tub(t, 42, 32, 9, .7); lump(t, (0, 0, 6.4), 15, 3, soil(), (1.2, .92, .2), .10, 30); g = random.Random(8); [(lambda x, y, r: (lump(t, (x, y, 8.4), r, k, moss("#6a7076", "#9aa2a8"), (1, 1, .55), .3, 18), [t.tube(curve([(x + g.gauss(0, r * .4), y + g.gauss(0, r * .4), 9), (x + g.gauss(0, r * .5), y + g.gauss(0, r * .5), 12)], 3), .07, gy(), 4) for _ in range(3)], [t.ball((x + g.gauss(0, r * .5), y + g.gauss(0, r * .5), 11.6 + g.random()), .26, hush(), "glow", 7) for _ in range(4)]))(13 * math.sqrt(q) * math.cos(k * 2.4), 9 * math.sqrt(q) * math.sin(k * 2.4), g.uniform(2.2, 4)) for k, q in enumerate(np.linspace(.02, .9, 13))]; t.held = None
M["night-seeds"] = moss_light


def from_the_river(t): way.tub(t, 42, 32, 9, .7); heap(t, (0, 0, 7), 32, 23, 5, 40, lambda k, p, g: lump(t, p, g.uniform(2.0, 3.2), k, silence_black() if k % 5 else gy(), (1.4, 1, .5), .03, 22), 5); t.held = None
M["smooth-stones"] = from_the_river


def nothing_in(t):
    t.glass = "#dfe8ee"
    for k, (x, y, s) in enumerate(((-15, 4, 1.), (0, 7, 1.1), (15, 3, .95), (-7, -9, .8), (8, -9, .85))):
        with t.moved(shift(x, y, 0) @ Matrix.Scale(s, 4)): t.ball((0, 0, 7), 5.8, gls(), "glass", 42); hoop(t, 7.2, 7, None, .03); [t.tube(curve([(7.2 * math.cos(a), 7.2 * math.sin(a), 7), (6.4 * math.cos(a), 6.4 * math.sin(a), 3), (5 * math.cos(a), 5 * math.sin(a), 0)], 5), .18, way.trim(), 6) for a in np.arange(3) / 3 * TAU + k]; drop(t, 3.0, 3.0, 2.4, 12.0)
    t.held = None
M["vacuum-flasks"] = nothing_in


def shades(t):
    for k in range(6): a = k * TAU / 6; x, y = (9.8 * math.cos(a), 9.8 * math.sin(a)); at(t, (x, y, 0), lambda k=k: (t.turned(curve([[.05, 0], [3.6, .6], [4.3, 6], [4.3, 44 + k % 3 * 3], [3.4, 49 + k % 3 * 3], [.05, 50 + k % 3 * 3]], 4), plain("#101114", .5, 0., "#1c1e22"), 36), t.tube([(4.36, .3, z) for z in np.linspace(5, 45, 6)], .10, way.trim(), 5)))
    hoop(t, 15.4, 16, None, .02); hoop(t, 15.4, 34, None, .02); t.held = None
M["anti-glare"] = shades
def ajar(t):
    """No wall, no house: a black leaf standing a little open in a thin hoop, and grey light behind it."""
    t.glow = HUSH; E = lambda k, w=43: [(w * k * math.copysign(abs(math.cos(a)) ** .55, math.cos(a)), 0, 101 + 99 * k * math.copysign(abs(math.sin(a)) ** .55, math.sin(a))) for a in np.arange(90) / 90 * TAU]; t.tube(E(1.0), 2.2, silence_black(), 12, closed=True); t.tube([(x * .965, .3, 101 + (z - 101) * .982) for x, y, z in E(1.0)], .55, hush(), 7, "glow", closed=True)
    with t.moved(shift(-40, 0, 0) @ turn("Z", -.42) @ shift(40, 0, 0)): at(t, (0, 0, 101), lambda: t.plate([(39.5 * math.copysign(abs(math.cos(a)) ** .55, math.cos(a)), 95 * math.copysign(abs(math.sin(a)) ** .55, math.sin(a))) for a in np.arange(90) / 90 * TAU], 3.4, silence_black(), bevel=1.2), (0, -1, 0)); t.ball((33, -3.4, 98), 2.2, way.trim(), many=20)
    [t.tube([(q * 20, p * 20, 1), (q * 27, 0, 3.4)], 1.4, silence_black(), 9) for q in (-1, 1) for p in (-1, 1)]; t.held = None
M["door-without-a-wall"] = ajar


def comets(t): t.glow = HUSH; way.tub(t, 44, 36, 20, .8); i = rock("#aeb6bc", "#e4eaee", "#6a7278", .45); heap(t, (0, 0, 16), 32, 24, 9, 15, lambda k, p, g: lump(t, p, g.uniform(4, 6.4), k, i, (1.1, 1, .85), .18, 24, facets=7), 4); g = random.Random(3); [t.ball((g.uniform(-14, 14), g.uniform(-10, 10), g.uniform(20, 25)), .24, hush(), "glow", 6) for _ in range(16)]; t.held = None
M["dust-of-comets"] = comets
FINE = {"first-note", "jar-of-weather", "borrowed-spoon", "unblinking-eye", "plate-still-warm", "log-with-one-entry", "nineteenth-key", "model-of-a-house", "handful-of-soil", "door-without-a-wall"}
if __name__ == "__main__": every(M, FINE)
