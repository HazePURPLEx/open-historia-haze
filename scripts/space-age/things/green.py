# Open Historia — the things of the green Liss, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python green.py <folder> [names, as a pattern] [size of its pictures]. Leaf, bark, living wood, moss, a little gold.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from kinds import _hay
from run import every
from lights import *
import ways
from ways import wear

wear("green", globals())

LEAFY = dict(color="#f0ffd0", edge="#8ad84a", bright=2.0)
wd = lambda: wood("#6a4a2c", "#9a7448")
pale_ = lambda: wood("#a89470", "#d0be98")
br, lf, gl = bark, leaf, old_gold
ms = lambda: moss("#5a7a3a", "#8aa85a")
sap = lambda: crystal("#c9781a", "#f4b850", .08)
lin = lambda a="#c8d4ac", b="#e4ecd0": cloth(a, b, 8, .7, .3)
bask = lambda: wicker("#7a5c34", "#b08a54")
red_ = lambda: leaf("#a83a1c", "#d8742c")
M = {}


def one_leaf(t, s, long, wide, at_=(0, 0, .3), spin=0., curl=.3, vein=None, stalk=True, seed=1):
    with t.moved(shift(*at_) @ turn("Z", spin)):
        w = lambda u: wide / 2 * math.sin(math.pi * min(.995, .02 + .97 * u ** .8)) ** .8 * (1 + .05 * math.cos(u * 40)); z = lambda u, v: curl * long * .25 * (u - .5) ** 2 * 2 + .04 * long * abs(v) + .012 * long * math.sin(u * 19 + 4 * abs(v)) * abs(v); L = [[(u * long - long / 2, v * w(u), z(u, v)) for v in np.linspace(-1, 1, 13)] for u in np.linspace(0, 1, 34)]; t.sheet(L, s, smooth=85); t.sheet([[(x, y, q - .008 * long) for x, y, q in r] for r in L], s, smooth=85, flip=True); e = vein or s; t.tube([(u * long - long / 2, 0, z(u, 0) + .004 * long) for u in np.linspace(-.12 if stalk else 0, .97, 20)], np.linspace(long * .014, long * .003, 20), e, 6); [t.tube([((u + .13 * k) * long - long / 2, q * k * w(min(.99, u + .13 * k)) * .9, z(u + .13 * k, k * .9) + .004 * long) for k in np.linspace(0, 1, 6)], np.linspace(long * .006, long * .002, 6), e, 4) for u in np.arange(.12, .84, .12) for q in (-1, 1)]


def rooty(t, s, seed=1, many=9, r=.6, far=8, z0=2., up=0.): g = random.Random(seed); [t.tube(curve([(0, 0, z0), (far * .4 * math.cos(a), far * .4 * math.sin(a), z0 * .8 + g.uniform(-.3, .6)), (far * .8 * math.cos(a + .3), far * .8 * math.sin(a + .3), .6 + up), (far * math.cos(a + .1) * g.uniform(.9, 1.2), far * math.sin(a + .1), .2 + up)], 5), np.linspace(r, r * .15, 16), s, 8) for a in np.arange(many) / many * TAU + g.uniform(0, 1)]


def husk(t):
    s, i = plain("#1c130c", .18, 0., "#3a2818"), wood("#7a5a34", "#a8834f"); L = [[(q * 7.4 * math.cos(a) * 1.25, q * 6.6 * math.sin(a), 6.6 * (1 - math.sqrt(max(0, 1 - (q * .985) ** 2))) + .14 * math.cos(11 * a) * q) for a in np.arange(66) / 66 * TAU] for q in np.linspace(.02, 1, 20)]; I = [[(x * .88, y * .88, .7 + z * .92) for x, y, z in r] for r in L]; t.sheet(L + I[::-1], s, round_v=True, smooth=80); t.sheet([[(x * .985, y * .985, z + .05) for x, y, z in r] for r in I], i, round_v=True, smooth=80, flip=True)
    for k, (x, y, a) in enumerate(((-2, .6, .4), (1.6, -1.2, 1.7), (.6, 2, 2.9))): at(t, (x, y, 1.6 + .5 * k), lambda: (ring(t, .9, .16, gl(), (0, 0, .3), many=20, sides=6), rod(t, (0, -.8, .3), (0, -3.8, .3), .2, gl(), 7), box(t, (.4, -3.3, .2), (.9, .9, .2), gl(), .04)), (.2, .1, 1), a)
    t.held = ("palm",)
M["husk-of-the-first-seed"] = husk


def gardener(t):
    s, m = br(), ms()
    def body(): t.ball((0, 0, 5.6), 5, s, many=26, squash=(1, .8, 1.1)); t.ball((0, -.6, 13.4), 2.7, s, many=24, squash=(.9, .9, 1.1)); [t.tube(curve([(q * 3.8, 0, 9.6), (q * 6.4, -3, 7), (q * 4.4, -6.6, 5.4)], 6), np.linspace(1.3, .8, 13), s, 12) for q in (-1, 1)]; [t.tube(curve([(q * 2, -1, 2.8), (q * 4.4, -6, 5), (q * 4.2, -8, .8)], 6), np.linspace(1.9, 1.1, 13), s, 12) for q in (-1, 1)]; t.tube(curve([(0, 0, 9), (0, -.3, 11.6)], 5), 1.4, s, 12)
    t.melted(body, .30, 3, 5000, s); rooty(t, s, 5, 11, .7, 11, 1.6); [lump(t, (x, y, z), r, k, m, (1.2, 1, .6), .35, 18) for k, (x, y, z, r) in enumerate(((0, .4, 15.8, 2.4), (-3.6, .6, 10, 1.6), (3.2, 1, 9.6, 1.4), (0, 2.6, 6, 3), (2, -6.6, 5.6, 1.1)))]; [t.tube(curve([(q * .9 - .5, -2.9, 13.6), (q * .9, -3.05, 13.4), (q * .9 + .5, -2.9, 13.6)], 3), .13, plain("#120c07", .9), 5) for q in (-1, 1)]; [one_leaf(t, lf(), 3.4, 1.6, (x, 0, 17.4), a) for x, a in ((-.6, 2), (.8, .7))]
M["sleeping-gardener"] = gardener


def graft(t): b = bronze(.35); t.plate(curve([(0, -9, 0), (1.2, -5, 0), (1.5, 0, 0), (.7, 2.4, 0), (-.7, 2.4, 0), (-.8, -2, 0), (-.6, -6, 0)], 6, True)[:, :2], .26, b, bevel=.1); t.tube(curve([(0, 2, .2), (.3, 6, .4), (-.2, 10, .3)], 7), np.interp(np.arange(15), [0, 7, 14], [.8, 1.05, .85]), wd(), 16); [ring(t, .92, .12, gl(), (0, y, .22), (0, 1, 0), 22, 6) for y in (2.4, 2.9, 9.8)]; lump(t, (.2, -7.2, .3), 1.6, 3, br(), (1.4, .8, .7), .4, 18); t.held = ("palm",)


def helm(t):
    s = wood("#5a3a1c", "#94683a")
    with t.moved(shift(0, 0, 27) @ turn("X", math.pi / 2)):
        ring(t, 17, 1.6, s, many=72, sides=12); [(t.tube(curve([(3 * math.cos(a), 3 * math.sin(a), 0), (12 * math.cos(a + .05), 12 * math.sin(a + .05), .3), (22 * math.cos(a), 22 * math.sin(a), 0)], 8), np.interp(np.arange(17), [0, 11, 12, 16], [1.0, 1.0, 1.5, .9]), s, 10)) for a in np.arange(8) / 8 * TAU]; t.turned(curve([[.05, 2], [3.4, 1.6], [4, 0], [3.4, -1.6], [.05, -2]], 4), gl(), 36); t.tube([(17 * math.cos(a) + 1.9 * math.cos(a * 9) * math.cos(a), 17 * math.sin(a) + 1.9 * math.cos(a * 9) * math.sin(a), 1.9 * math.sin(a * 9)) for a in np.linspace(.3, 4.6, 140)], .3, lf("#3f6a2c", "#5f8f40"), 6)
        [one_leaf(t, lf(), 5, 2.4, (17 * math.cos(a), 17 * math.sin(a), 2), a * 3) for a in np.linspace(.5, 4.4, 9)]; at(t, (17 * math.cos(1.57), 17 * math.sin(1.57) + 1.6, 1.4), lambda: t.turned(curve([[.05, 0], [.8, .3], [1.3, 1.6], [.6, 3.4], [.05, 4]], 4), plain("#f2dfe8", .5, 0., "#e8a8c0"), 18), (0, 1, .4))
    t.turned(curve([[.05, 0], [9, 0], [9.6, 1], [5, 3], [3, 5]], 4), s, 40); rod(t, (0, 4, 3), (0, 3, 27), 2, s)


def log_(t):
    s, e = br("#5a3a24", "#8a5c38"), wood("#a83c20", "#d0683a"); C = curve([(-22, 0, 9), (-7, 1, 9), (8, -.6, 9), (22, 0, 9)], 8); t.tube(C, 8.6 * (1 + .04 * np.sin(np.arange(25) * 1.3)), s, 36, ends=False)
    for q in (-1, 1): at(t, (q * 22, 0, 9), lambda: (t.turned([[.05, .1], [8.2, .1], [8.6, -.3]], e, 44, bend=lambda r, z, a, n: (r * (1 + .03 * math.sin(3 * a)), z)), [t.tube([(r * (1 + .10 * math.sin(3 * a + r) + .05 * math.sin(5 * a)) * math.cos(a), r * (1 + .10 * math.sin(3 * a + r)) * math.sin(a), .16) for a in np.arange(50) / 50 * TAU], .09 if r != 5.2 else .2, wood("#6a1c0c", "#8a2c14"), 5, closed=True) for r in (1, 1.9, 2.7, 3.4, 5.2, 6.4, 7.2)]), (q, 0, 0))
    [lump(t, (x, -4, 1.4), 5, k, ms(), (1.5, 1.2, .35), .3, 20) for k, x in enumerate((-16, 0, 15))]
M["heartwood-log"] = log_
M["spring-bottle"] = lambda t: (setattr(t, "glass", "#a8dca0"), flask(t, 3.8, 14, gl(), wood("#a07a4c", "#c8a470", 2), None, "glass"), plant(t, lf("#6aa84a", "#a8d878"), lf(), 9, 6.6, None, 4, .32, plain("#fbe8f0", .5, 0., "#f0b0c8")), t.ball((0, 0, .9), 2.6, ms(), many=20, squash=(1, 1, .35)), [t.ball((2.2 * math.cos(a), 2.2 * math.sin(a), z), .16, plain("#d8f4ff", .03), many=8) for a, z in ((0, 7), (2, 6), (4, 8), (5, 5.4))], setattr(t, "held", ("palm",)))


def twig_frame(t):
    g = random.Random(4); s = br()
    for side in ((-14, -18, -14, 18), (14, -18, 14, 18), (-14, -18, 14, -18), (-14, 18, 14, 18)):
        for k in range(4): x0, y0, x1, y1 = side; d = np.array([x1 - x0, y1 - y0]) / math.hypot(x1 - x0, y1 - y0); n = np.array([-d[1], d[0]]); o = g.uniform(2, 5); P = [(x0 - d[0] * o, y0 - d[1] * o, 1 + k * .7), *[(x0 + (x1 - x0) * u + n[0] * 1.1 * math.sin(u * 7 + k * 2), y0 + (y1 - y0) * u + n[1] * 1.1 * math.sin(u * 7 + k * 2), 1.4 + .8 * math.cos(u * 7 + k * 2)) for u in (.15, .4, .65, .85)], (x1 + d[0] * o, y1 + d[1] * o, 1 + k * .6)]; t.tube(curve(P, 6), np.linspace(.85, .35, 31), s, 8)
    [ring(t, 1.9, .22, cord(), (x, y, 1.6 + z), (1, 1 if x * y > 0 else -1, 0), 22, 5) for x in (-14, 14) for y in (-18, 18) for z in (-.2, .3)]; [one_leaf(t, red_(), 5, 3, (x, y, 3), a) for x, y, a in ((-13, 16, .6), (12, -17, 2.6), (15, 6, 1.4))]; t.held = ("page",)
M["empty-frame"] = twig_frame
# Loot
M["seed-money"] = lambda t: (one_leaf(t, lf(), 13, 9, (0, 0, .3), .3, .6), heap(t, (0, 0, .9), 5.4, 4.4, 1.0, 15, lambda k, p, g: lump(t, p, .72, k, plain(("#3a2414", "#7a4a20", "#c49a5a", "#1c1410")[k % 4], .15, 0., ("#5a3a20", "#a06a34", "#e0c088", "#30241c")[k % 4]), (1.4, .95, .7), .05, 14), 4), setattr(t, "held", ("palm",)))
def caps(t, n, s, stem, glow_=False, seed=2, base=None):
    g = random.Random(seed)
    for k in range(n): a, q = k * 2.4, 1.4 * math.sqrt(k); x, y, h, r = q * math.cos(a) * 1.3, q * math.sin(a), g.uniform(2.4, 6), g.uniform(1.1, 2.2); t.tube(curve([(x, y, .4), (x * 1.1, y * 1.1, h * .5), (x * 1.25, y * 1.25, h)], 4), np.linspace(.42, .28, 9), stem, 9); at(t, (x * 1.25, y * 1.25, h - .2), lambda: t.turned(curve([[.05, r * .85], [r * .6, r * .62], [r, .1], [r * .9, -.05], [.25, .15]], 4), s, 24, "glow" if glow_ else "solid"), (x * .05, y * .05, 1))
    if base: lump(t, (0, 0, .4), 5, 3, base, (1.3, 1, .3), .3, 24)
M["glow-cap"] = lambda t: (setattr(t, "glow", dict(color="#e8ffd0", edge="#4ae06a", bright=1.7)), caps(t, 9, ms(), wax("#dce8c8", "#b0c498"), True, 2, br()), setattr(t, "held", ("palm",)))
M["bark-letter"] = lambda t: (t.sheet([[(x, y, .4 + 1.5 * (abs(y) / 7) ** 3 + .15 * math.sin(x)) for y in np.linspace(-7, 7, 16)] for x in np.linspace(-9, 9, 24)], wood("#d8c49c", "#ece0c0"), smooth=80), t.sheet([[(x, y, .15 + 1.5 * (abs(y) / 7) ** 3 + .15 * math.sin(x)) for y in np.linspace(-7, 7, 16)] for x in np.linspace(-9, 9, 24)], br(), smooth=80, flip=True), [t.tube([(x, y0 + .4 * math.sin(x * 2.2 + y0) * math.cos(x * .8), .62 + 1.5 * (abs(y0) / 7) ** 3 + .15 * math.sin(x)) for x in np.linspace(-7.6, e, 60)], .10, lf("#3a5a20", "#5a7a34"), 5) for y0, e in ((3.6, 7), (1.2, 6), (-1.2, 7.2), (-3.6, 2))], [one_leaf(t, lf(), 1.8, .9, (x, y, .9), a) for x, y, a in ((2.6, -3.4, .8), (2.2, -4.2, -.6))], setattr(t, "held", ("page",)))
M["forest-bread"] = lambda t: (loaf(t, grains("#4a2f18", "#6f4a28", 2.2, .9), grains("#8a6238", "#a87c4a", 3, .9), 10, 6, 3), one_leaf(t, lf(), 20, 12, (0, 0, .1), .2, .1), setattr(t, "held", ("palm",)))
M["sap-plaster"] = lambda t: (one_leaf(t, lf("#5a8a3a", "#8ab860"), 13, 8, (0, 0, .4), .2, .25), lump(t, (0, .2, .9), 2.6, 3, sap(), (1.3, .9, .22), .1, 24), setattr(t, "held", ("palm",)))
M["root-hook"] = lambda t: (t.tube(curve([(0, 15, 1.4), (1, 6, 1.6), (-.6, -3, 1.4), (0, -9, 1.8)], 8), np.linspace(.9, 1.4, 25), br(), 11), [t.tube(curve([(0, -9, 1.8), (4 * math.cos(a), -14, 1.8 + 3 * math.sin(a)), (8 * math.cos(a), -13, max(.4, 1.8 + 6 * math.sin(a))), (8.6 * math.cos(a), -7, max(.4, 1.8 + 6.4 * math.sin(a)))], 6), np.linspace(1.1, .12, 19), br(), 9) for a in (0, 1.2, 2.2, math.pi)], ring(t, 1.4, .35, br(), (0, 16.2, 1.4), many=22, sides=7), setattr(t, "held", ("bar", (0, 9, 1.5))))
M["whistle-reed"] = lambda t: (t.tube([(x, 0, .8) for x in np.linspace(-7, 7, 20)], .72 + .10 * np.exp(-((np.linspace(-7, 7, 20) - 1) / .4) ** 2), wood("#8f9a4c", "#c0c878"), 16), [t.ball((x, -.1, 1.5), .22, plain("#141008", .95), many=8, squash=(1, 1, .3)) for x in (-4.4, 1.8, 3.2, 4.6)], one_leaf(t, lf(), 5, 1.4, (6.6, 1.6, .8), 1.0, .3), setattr(t, "held", ("palm",)))
M["moss-compass"] = lambda t: (pot(t, [[3.6, 0], [5, 1.2], [5.6, 3.4]], wd(), 44, thick=.45), t.sheet([[(q * 5.1 * math.cos(a), q * 5.1 * math.sin(a), 3.0 + .9 * (1 - q * q) + .10 * math.sin(9 * a + q * 14)) for a in np.arange(44) / 44 * TAU] for q in np.linspace(.02, 1, 14)], ms(), round_v=True, flip=True), [t.tube(curve([(x, y, 3.7), (x + .5, y - .3, 4.9), (x + 1.5, y - .8, 5.6)], 4), np.linspace(.10, .04, 9), lf("#7aa850", "#a8d070"), 5) for x, y in ((-2, 1), (-.6, 2), (.4, -.4), (-1.4, -1.6), (1.4, 1), (0, .9))], [rod(t, (5.2 * math.cos(a), 5.2 * math.sin(a), 3.5), (5.6 * math.cos(a), 5.6 * math.sin(a), 3.5), .10, gl(), 5) for a in np.arange(12) / 12 * TAU], setattr(t, "held", ("palm",)))
M["thorn-lock"] = lambda t: (t.melted(lambda: [t.tube([(4.4 * math.cos(a) * (1 + .1 * math.sin(3 * a + k)), 3.4 * math.sin(a) * (1 + .1 * math.cos(2 * a + k)), 1.7 + .9 * math.sin(2 * a + k * 1.3)) for a in np.arange(40) / 40 * TAU], .85, br(), 9, closed=True) for k in range(4)], .28, 2, 4500, br()), t.tube(curve([(-2.8, 3, 1.7), (-3, 7, 1.7), (0, 9, 1.7), (3, 7, 1.7), (2.8, 3, 1.7)], 7), .8, br(), 10), (lambda g: [(lambda a, r: t.tube([(r * math.cos(a) * 4.4 / 4, r * .78 * math.sin(a), 1.7 + z), (r * 1.3 * math.cos(a) * 1.1, r * 1.04 * math.sin(a), 1.7 + z * 2.0)], [.3, .02], wood("#3a1c10", "#6a3018"), 6))(g.uniform(0, TAU), 4.1) for z in [g.uniform(-.7, .9) for _ in range(26)]])(random.Random(3)), t.ball((0, 0, 2.2), 1.2, gl(), many=16), box(t, (0, 0, 3.0), (.4, 1.0, .5), plain("#0c0805", .9), .05), setattr(t, "held", ("palm",)))
M["leaf-mask"] = lambda t: (mask(t, lf("#4a7a30", "#6a9a44"), 14, 19, "open", False, .7, .9), (lambda g: [one_leaf(t, lf(*g.choice([("#4a7a30", "#7aa84a"), ("#5a8a2c", "#96b84a"), ("#6a7a24", "#a8a03c")])), g.uniform(4.6, 6.6), 2.6, (q * x, y, 5.6 - .055 * x * x * 1.5 + .4), math.atan2(y * .6 + 3, q * x) , .1) for q in (-1, 1) for x, y in ((1.6, 7.6), (4, 6.6), (6, 3.8), (6.6, .4), (5.6, -3.4), (3.6, -6.2), (1.2, 5.2))])(random.Random(5)))
M["honey-amber"] = lambda t: (setattr(t, "glass", "#ffb84a"), lump(t, (0, 0, 2.2), 2.6, 4, sap(), (1.2, .95, .85), .06, 32, "glass"), t.ball((0, 0, 2.2), .62, plain("#d89a1c", .6, 0., "#f0c04a"), many=16, squash=(1.5, 1, 1)), [ring(t, .60, .10, plain("#1c1008", .7), (x, 0, 2.2), (1, 0, 0), 18, 5) for x in (-.4, 0, .4)], t.ball((1.05, 0, 2.3), .36, plain("#1c1008", .4), many=12), [t.sheet([[(.1 + .9 * r * math.cos(a) - .4 * r, q * (.3 + 1.2 * r * abs(math.sin(a)) + .4 * r), 2.7 + .4 * r) for a in np.linspace(0, math.pi, 10)] for r in (.05, .5, 1)], plain("#f4e8c8", .2), smooth=80) for q in (-1, 1)], t.turned([[.05, 0], [2, 0], [2, .3], [.05, .4]], wd(), 24), setattr(t, "held", ("palm",)))
M["rangers-notches"] = lambda t: (staff(t, wd(), 96, 1.2), [box(t, (.7, y, 2.0), (1.6, .35, 1.4), plain("#2a1a0c", .9), .05) for y in np.arange(-20, 30, 2.1)], t.tube(curve([(0, 48, 1.6), (0, 52, 1.8), (3, 54, 2), (4, 51, 1.8)], 6), 1.2, wd(), 11), rope(t, [(1.5 * math.cos(a), 36 + a * .16, 1.6 + 1.5 * math.sin(a)) for a in np.linspace(0, TAU * 6, 130)], .22, cord()), setattr(t, "held", ("bar", (0, 38, 1.6))))
M["flower-ring"] = lambda t: finger_ring(t, wood("#6a4a2c", "#9a7448"), plain("#fbf8f0", .5, 0., "#ffffff"), 1.0, "flower")
M["wardens-seed"] = lambda t: (lump(t, (0, 0, 1.4), 1.9, 2, wood("#3a2414", "#6a4526"), (1.5, 1, .72), .02, 36), [t.tube([(2.7 * math.cos(a) * k, 1.85 * math.sin(a) * k, 1.4 + 1.42 * math.sqrt(max(0, 1 - k * k))) for a in np.arange(44) / 44 * TAU], .07, gl(), 5, closed=True) for k in (.35, .62, .85)], one_leaf(t, gl(), 1.6, .9, (0, 0, 2.86), .5, .02), ring(t, .4, .1, gl(), (-3.0, 0, 1.4), (0, 0, 1), 16, 5), setattr(t, "held", ("palm",)))
M["living-splint"] = lambda t: ([t.tube([((2.3 + .2 * math.sin(a * 3)) * math.cos(a + k), -9 + a * 1.35, 2.7 + (2.3 + .2 * math.sin(a * 3)) * math.sin(a + k)) for a in np.linspace(0, TAU * 2.1, 90)], np.linspace(.5, .25, 90), wood("#7a8a3c", "#a8b860") if k else wd(), 9) for k in (0, 2.1, 4.2)], [one_leaf(t, lf("#7ab04a", "#b0e078"), 2.4, 1.2, (1.6 * math.cos(a), y, 4.8), a) for y, a in ((-6, 1), (-1, 2.4), (3, .6), (7, 1.9))], setattr(t, "held", ("palm",)))
M["star-seeds"] = lambda t: [at(t, (x, y, 0), lambda: (lump(t, (0, 0, .5), .5, 3, wood("#3a2414", "#6a4526"), (1.6, 1, .9), .08, 14), t.tube(curve([(-.6, 0, .6), (-1.6, 0, 1.6), (-2, 0, 3)], 4), .05, cord(), 4), [t.tube(curve([(-2, 0, 3), (-2 + 1.2 * math.cos(a), 1.2 * math.sin(a), 3.9), (-2 + 2.0 * math.cos(a), 2.0 * math.sin(a), 4.1)], 4), np.linspace(.05, .015, 9), plain("#f4f0e0", .8), 3, ends=False) for a in np.arange(18) / 18 * TAU]), (0, 0, 1), a_) for x, y, a_ in ((0, 0, 0), (5, 2, 1), (-4.6, 2.6, 2.6), (2.6, -4.4, 4), (-3, -3.6, 5), (.6, 5.4, .6), (6.4, -2.6, 2))]


def antler(t):
    s = wood("#d8ccb0", "#f4ecd8"); A = curve([(-14, -4, 2), (-8, 2, 3), (2, 6, 3), (12, 4, 4), (19, -4, 5)], 9); t.tube(A, np.interp(np.arange(37), [0, 3, 30, 36], [2.0, 1.5, .8, .12]), s, 14); g = random.Random(2); [t.tube(curve([tuple(A[k]), tuple(A[k] + np.array([dx * .5, dy * .5, dz * .4])), tuple(A[k] + np.array([dx, dy, dz]))], 6), np.linspace(.9, .10, 13), s, 10) for k, dx, dy, dz in ((6, -5, 8, 2), (13, -1, 11, 2), (20, 4, 10, 3), (26, 7, 7, 4), (31, 7, 2, 4))]; ring(t, 2.0, .6, s, (-13.4, -3.4, 2.1), (1, 1, .2), 24, 8); [t.ball(tuple(A[k] + np.array([g.uniform(-.4, .4), 1.0, .9])), .5, lf("#8ab860", "#c0e090"), many=10, squash=(1, 1, 1.4)) for k in (9, 16, 23, 28, 33)]; t.held = ("bar", (-9, 1.4, 3))


def rootship(t):
    t.glow = dict(color="#ffeeb8", edge="#ffb02e", bright=2.2); s = br("#5a4028", "#8a6844"); t.melted(lambda: (lump(t, (0, 0, 14), 11, 5, s, (1.25, .95, .85), .14, 44), [t.tube([(12 * math.cos(a + k) * (1 + .1 * math.sin(3 * a)), 9 * math.sin(a + k), 14 + 7 * math.sin(a * .5 + k) * .9) for a in np.linspace(0, 4.4, 34)], 1.8, s, 10) for k in (0, 1.6, 3.4)]), .5, 3, 7000, s); rooty(t, s, 3, 9, 1.6, 21, 7); at(t, (2, -9.2, 15.6), lambda: (t.turned([[.05, .2], [2.1, .2], [2.4, .9], [2.8, .7], [2.9, 0]], wd(), 28), t.ball((0, 0, .1), 1.9, s, "glow", 18, (1, 1, .3)), box(t, (0, 0, .5), (.3, 4.4, .4), wd(), .05), box(t, (0, 0, .5), (4.4, .3, .4), wd(), .05)), (0, -1, .1)); [one_leaf(t, lf(), 7, 3.2, (x, y, z), a, .5) for x, y, z, a in ((-6, 1, 23.6, 2.4), (5, 3, 23, .6), (0, -2, 24.4, 1.4))]
M["rootstock"] = rootship
# Trade


def _herb(): s = Stuff("herb"); n = s.noise(3.4, 7, .7, bent=.8, stretch=(.3, 1.4, 1.4)); c = s.mix(s.step(n, .3, .7), "#4a5228", "#a3a468"); c = s.mix(s.sum("MULTIPLY", s.step(s.noise(1.3, 3), .6, .7), .5), c, "#8a5a7a"); return s.done(c, .95, 0., n, .35)
M["mushrooms-dried"] = lambda t: crate_of(t, 52, 38, 14, wd(), gl(), lambda k, p, g: at(t, p, lambda: (t.turned(curve([[.05, 1.9], [2, 1.4], [3.2, .2], [2.8, -.1], [.6, .3], [.5, -2], [.05, -2.1]], 3), grains(("#5a3c22", "#8a6844", "#3f2c1c")[k % 3], ("#8a6844", "#b8966c", "#6a4c30")[k % 3], 3), 16, bend=lambda r, z, a, n: (r * (1 + .10 * math.sin(5 * a + k)), z)),), (g.gauss(0, 1), g.gauss(0, 1), .8)), 3, None, .5, 46, 12)
M["living-fence"] = lambda t: ([at(t, (-15 + (k % 4) * 10, -7 + (k // 4) * 14, 4), lambda k=k: (sack(t, (0, 0, -3), 9, 11, sacking(), k + 1, cord()), plant(t, lf("#4a7a30", "#7aa850"), br(), 12, 20, None, k + 2, .35))) for k in range(8)], box(t, (0, 0, 0), (46, 32, 2), wd(), .4), [box(t, (0, q * 15.4, 2), (46, 1.2, 5), wd(), .2) for q in (-1, 1)], [box(t, (q * 22.4, 0, 2), (1.2, 30, 5), wd(), .2) for q in (-1, 1)])
M["spider-linen"] = lambda t: bales(t, lambda k: folded(t, 30, 38, 11, lin(("#c8d4ac", "#dce4c8", "#a8bc8c")[k % 3], ("#e4ecd0", "#f4f8e8", "#c8d8b0")[k % 3]), 6, k + 1), 30, 38, 11, 2, 3, cord())
M["green-dye"] = lambda t: [at(t, (-18 + (k % 4) * 12, -7 + (k // 4) * 14, 0), lambda k=k: pot(t, [[4, 0], [5, 1], [5.4, 7], [5.8, 7.6]], cream(), 36, thick=.4, full=(plain(("#1f5a24", "#4a8a2c", "#8ab83c", "#2c6a5a", "#6a7a1c", "#a8c86a", "#143a20", "#3a7a4c")[k], .06), 6.4))) for k in range(8)] and box(t, (0, 0, -1.6), (52, 32, 1.6), wd(), .3)
M["saplings"] = lambda t: [at(t, (x, y, 0), lambda k=k: (sack(t, (0, 0, 0), 15, 14, sacking(), k + 1, cord()), t.tube(curve([(0, 0, 11), (.5, .3, 24), (-.3, 0, 42)], 7), np.linspace(.8, .25, 15), br(), 9), (lambda g: [(lambda a, z, l: (t.tube(curve([(0, 0, z), (l * .5 * math.cos(a), l * .5 * math.sin(a), z + 3), (l * math.cos(a), l * math.sin(a), z + 5)], 4), np.linspace(.25, .06, 9), br(), 5), [one_leaf(t, lf(*(("#4a7a30", "#8ab84a") if k % 2 else ("#5a8a3a", "#a0c860"))), 4.4, 2.4, (l * u * math.cos(a), l * u * math.sin(a), z + 4.6 * u + .6), a + e, .3) for u, e in ((.6, .8), (1.0, 0), (.85, -.9))]))(g.uniform(0, TAU), 20 + j * 3.4, 9 - j * .9) for j in range(6)])(random.Random(k)))) for k, (x, y) in enumerate(((-12, 3), (11, 5), (0, -11)))]
M["resin-incense"] = lambda t: (t.turned(curve([[13, 0], [16, 2], [17, 9], [17.6, 9.6], [16.4, 9.6], [15, 2.4], [.05, 1]], 4), bask(), 52), heap(t, (0, 0, 6), 27, 27, 7, 48, lambda k, p, g: lump(t, p, g.uniform(1.8, 3.2), k, sap(), (1.1, .9, .85), .18, 16), 5), at(t, (0, 0, 13), lambda: [one_leaf(t, lf("#3a5a24", "#5a7a38"), 6, .7, (x, y, 0), a, .1) for x, y, a in ((-3, 2, .4), (4, -1, 2), (0, -5, 1))]))
M["nut-oil"] = lambda t: (setattr(t, "glass", "#e8f0c0"), crate(t, 50, 24, 14, wd(), gl(), 3, .4), [at(t, (-18 + k * 9, 0, 2), lambda: (bottle(t, curve([[2.6, 0], [3.4, .6], [3.4, 15], [1.2, 21], [1.1, 27], [1.5, 28]], 4), gl(), .2, 30), t.turned([[.02, .4], [3.0, .7], [3.0, 14.6], [.02, 14.8]], plain("#a8b83c", .03, 0., "#d8e070"), 26), at(t, (0, 0, 27), lambda: cork(t, (0, 0, 0), 1.0, 2.6, wood("#a07a4c", "#c8a470", 2))))) for k in range(5)], _hay(t, 44, 18, 2, wood("#9a9a5a", "#c8c88a", 0, 2.), 70, 2, 4))
M["singing-birds"] = lambda t: (cage(t, 48, 34, 42, wood("#a08050", "#caa872"), wood("#a08050", "#caa872"), None, 11), rod(t, (-21, 0, 16), (21, 0, 16), .7, br()), rod(t, (-21, 6, 27), (21, 6, 27), .7, br()), [bird(t, plain(c, .8, 0., d), plain("#c98a2c", .4), p, 2.6, s_, plain(e, .8)) for c, d, e, p, s_ in (("#d8b02c", "#f0d060", "#6a7a2c", (-12, 0, 16.6), .5), ("#3a7ab0", "#7ab0dc", "#24405a", (2, 0, 16.6), 2.8), ("#b8442c", "#e0704c", "#5a2418", (13, 0, 16.6), -.4), ("#5a9a4a", "#a0d080", "#2c5a28", (-5, 6, 27.6), 3.4), ("#e8e0cc", "#ffffff", "#8a7a5c", (9, 6, 27.6), -.8))], _hay(t, 40, 26, 3.6, wood("#9a9a5a", "#c8c88a", 0, 2.), 50, 2, 1))


M["sap-wine"] = lambda t: (cask(t, 15, 30, pale_(), wood("#6a5a34", "#8a7a4c"), 16, .14), at(t, (28, -2, 0), lambda: (setattr(t, "glass", "#e8f4d0"), bottle(t, curve([[3.4, 0], [4.2, .6], [4.2, 14], [1.4, 21], [1.3, 27], [1.8, 28]], 4), gl(), .22, 34), t.turned([[.02, .4], [3.8, .7], [3.8, 13.4], [.02, 13.6]], plain("#e0e0a0", .03, 0., "#f4f4d0"), 28), t.turned([[1.5, 24], [1.9, 24.4], [1.8, 29], [.05, 30.4]], wax("#3a6a2c", "#548a3c"), 22))), at(t, (22, -15, 0), lambda: t.turned(curve([[.05, 0], [2.4, 0], [.6, .8], [.5, 4], [2.6, 7], [2.7, 11], [2.4, 11], [2.2, 7.4], [.05, 5]], 5), wd(), 32)))
M["cork-sheets"] = lambda t: slabs(t, 58, 38, 3.4, corkbark(), 7, wd(), 3, gap=.5)
M["carved-masks"] = lambda t: ([at(t, (x, y, 0), lambda s=s, h=h, k=k: (mask(t, s, 14, 18, "open", k == 1, .8, n, None, h, "solid", .5), extra(k))) for k, (x, y, s, h, n) in enumerate(((-17, 6, wood("#a8502c", "#d07a44"), None, 1.8), (0, 8, wood("#8a7a5c", "#c0ae88"), None, .8), (17, 6, wood("#5a3c22", "#8a6038"), wood("#d8ccb0", "#f0e8d0"), 1.4))) for extra in (lambda k: [t.tube(curve([(q * 4.4, 7.6, 4), (q * 6, 11, 4.4), (q * 5.4, 13, 3.6)], 5), np.linspace(1.7, .2, 11), s, 10, flat=.5) for q in (-1, 1)] if k == 0 else None,)], setattr(t, "held", None))
M["giant-leaves"] = lambda t: ([at(t, (0, 0, k * 1.5), lambda k=k: one_leaf(t, lf(*(("#4a7030", "#7a9a4a"), ("#5a7a34", "#8aa850"), ("#6a7a30", "#98a048"))[k % 3]), 92, 52, (0, 0, 0), .04 * (k % 3 - 1), .10, wd())) for k in range(5)], [rope(t, curve([(x, -24, .4), (x, -14, 9), (x, 0, 11), (x, 14, 9), (x, 24, .4)], 7), .5, cord()) for x in (-16, 14)])
M["truffles"] = lambda t: (t.turned(curve([[10, 0], [12.6, 2], [13.4, 7], [13.8, 7.4], [12.8, 7.4], [11.8, 2.4], [.05, 1]], 4), bask(), 48), t.sheet([[(q * 12.6 * math.cos(a), q * 12.6 * math.sin(a), 5 + .6 * math.sin(4 * a + q * 8)) for a in np.arange(40) / 40 * TAU] for q in np.linspace(.02, 1, 10)], ms(), round_v=True, flip=True), heap(t, (0, 0, 6.6), 17, 17, 4, 12, lambda k, p, g: lump(t, p, g.uniform(2.4, 3.6), k, _truffle(), (1.1, 1, .85), .16, 26), 6), at(t, (17, -9, 2.6), lambda: (lump(t, (0, 0, 0), 2.6, 3, _truffle(), (1.1, 1, .9), .14, 26), at(t, (.6, -1.6, .4), lambda: t.turned([[.05, .9], [1.7, .8], [1.9, .3]], rock("#d8c8a8", "#efe6d0", "#4a3420", .7, 2.4), 22), (.3, -1, .3)))))
def _truffle(): return grains("#0f0b09", "#2c221a", 3.2, .8)
M["butterfly-eggs"] = lambda t: case(t, 38, 27, 8, wd(), gl(), ms(), lambda z: [at(t, (x, y, z + .6), lambda k=k, a=a: (one_leaf(t, lf(), 14, 7, (0, 0, 0), 0, .10), [t.ball((-4 + i * 1.1, (.9 + .9 * j) * q, .75), .38, plain(("#f4e8a0", "#a8d8e8", "#f0b8c8", "#e8e8e0")[k % 4], .2, 0., "#ffffff"), many=10, squash=(1, 1, 1.2)) for i in range(7) for j in range(2) for q in (-1, 1)]), (0, 0, 1), a) for k, (x, y, a) in enumerate(((-9, 5, .1), (8, 6, -.2), (-8, -6, 3.3), (9, -5, 2.9)))])


# Explorer's things
M["seed-lamp"] = lambda t: (setattr(t, "glow", LEAFY), t.turned(curve([[.05, 0], [1.6, .5], [2.9, 2.6], [2.8, 5], [1.4, 7], [.05, 7.6]], 5), sap(), 36, "glow", bend=lambda r, z, a, n: (r * (1 + .04 * math.cos(6 * a)), z)), [t.tube(curve([(2.0 * math.cos(a), 2.0 * math.sin(a), .8), (3.05 * math.cos(a), 3.05 * math.sin(a), 3.4), (1.6 * math.cos(a), 1.6 * math.sin(a), 7)], 5), np.linspace(.3, .16, 11), lf("#3f6a2c", "#5f8f40"), 7) for a in np.arange(6) / 6 * TAU], t.tube(curve([(0, 0, 7.4), (.6, 0, 10), (-.4, 0, 13), (1.8, 0, 14.6)], 7), np.linspace(.5, .3, 22), br(), 8), one_leaf(t, lf(), 5, 2.6, (2, .6, 8.4), .4, .4), setattr(t, "held", ("stem", 11)))
M["vine-line"] = lambda t: (coil(t, 12, 1.0, lf("#4a6a2c", "#7a9a4a"), 5, (0, 0, 0), 2), (lambda g: [one_leaf(t, lf(), 3.6, 2, (12.4 * math.cos(a), 12.4 * math.sin(a), g.uniform(2, 9)), a, .3) for a in np.arange(13) / 13 * TAU])(random.Random(3)), t.tube(curve([(12, 2, 9), (16, -4, 5), (13, -13, 1), (5, -16, .9), (-1, -13, 1), (0, -10, 1.2), (2, -11, 1.4)], 8), np.linspace(1.0, .2, 49), lf("#4a6a2c", "#7a9a4a"), 9), setattr(t, "held", ("bar", (0, 12, 9))))
M["leaf-breather"] = lambda t: (t.sheet([[((1 - q) * 5.0 * math.cos(a) * (1 + .06 * math.cos(7 * a)), -.8 - 4.4 * (1 - (1 - q) ** 2.1) ** .8, 5.4 + (1 - q) * 6.0 * math.sin(a)) for a in np.arange(50) / 50 * TAU] for q in np.linspace(0, .985, 18)], lf("#5a8a3a", "#8ab860"), round_v=True, smooth=75, flip=True), t.sheet([[((1 - q) * 4.7 * math.cos(a), -.4 - 4.0 * (1 - (1 - q) ** 2.1) ** .8, 5.4 + (1 - q) * 5.6 * math.sin(a)) for a in np.arange(50) / 50 * TAU] for q in np.linspace(0, .985, 14)], ms(), round_v=True), [t.tube(curve([(0, -5.15, 5.4), (q * 2.2, -4.7, 5.4 + d), (q * 4.4, -2.2, 5.4 + d * 1.8)], 5), np.linspace(.24, .08, 11), lf("#a8c878", "#c8e0a0"), 5) for q in (-1, 1) for d in (-1.6, 0, 1.6)], t.tube(curve([(0, -1, 11.4), (0, -4.4, 8), (0, -5.2, 5.2), (0, -4, 2.4), (0, -.8, -.6)], 6), .26, lf("#a8c878", "#c8e0a0"), 6), [t.tube(curve([(q * 4.8, -.6, z), (q * 7.2, 3, z), (q * 5, 8, z), (0, 9.6, z)], 6), .35, lf("#4a6a2c", "#7a9a4a"), 6) for q in (-1, 1) for z in (7, 3.8)], setattr(t, "held", ("palm",)))
M["root-ear"] = lambda t: (t.tube(curve([(0, 13, 2), (.8, 6, 1.6), (-.6, -2, 1.6), (0, -8, 2)], 8), np.linspace(.5, 1.1, 25), br(), 11), at(t, (0, -8, 2), lambda: t.turned(curve([[1.0, 0], [1.6, 2], [3.6, 5], [4, 5.6], [3.6, 5.6], [1.2, 2.2], [.05, 1.6]], 4), wd(), 34), (0, -1, .15)), rooty_ := [t.tube(curve([(0, 12, 2), (2 * math.cos(a), 16, 1.6 + 1.2 * math.sin(a)), (3.4 * math.cos(a), 20, .5)], 5), np.linspace(.4, .06, 11), br(), 6) for a in np.arange(6) / 6 * TAU], one_leaf(t, lf(), 4, 2, (1.6, 3, 2.4), .5), setattr(t, "held", ("bar", (0, 4, 1.6))))
M["grove-map"] = lambda t: (one_leaf(t, lf("#6a8a3c", "#98b060"), 30, 21, (0, 0, .3), 0, .12, lf("#4a6a2c", "#6a8a44")), [t.tube([(x, y0 + 1.4 * math.sin(x * .5 + y0), 1.3 + .03 * abs(y0) + .012 * x * x * .2) for x in np.linspace(a, b, 30)], .14, plain("#7a3a14", .8), 5) for a, b, y0 in ((-9, 9, 2.6), (-5, 8, -3.6), (-2, 5, 5.6))], setattr(t, "held", ("page",)))
M["bark-key"] = lambda t: (t.tube(curve([(0, 4, .7), (.3, 0, .8), (-.2, -4, .7), (0, -8, .7)], 7), np.linspace(.45, .3, 22), br(), 9), [t.tube(curve([(0, y, .7), (q * 1.0, y - .3, .8), (q * h, y + .1, .8)], 4), np.linspace(.26, .12, 9), br(), 7) for y, q, h in ((-6, 1, 1.7), (-7.2, 1, 1.2), (-5, -1, 1.0))], [t.tube(curve([(0, 4, .7), (q * 1.6, 5.6, .8), (q * .7, 7.4, .8), (0, 7.8, .8)], 5), .24, br(), 7) for q in (-1, 1)], t.ball((1.8, -6, .9), .34, lf("#8ab860", "#c0e090"), many=10), one_leaf(t, lf("#7ab04a", "#b0e078"), 2, 1, (-.9, -2, 1), 2.2), setattr(t, "held", ("hung", (0, 6.4, .8))))
M["green-salve"] = lambda t: (pot(t, [[2.8, 0], [3.4, .8], [3.4, 3.2], [3.6, 3.6]], glaze("#3a5a2c", "#5a7a40", None, .4), 40, thick=.35, full=(wax("#7aa84a", "#a8d070"), 3.0)), at(t, (4.9, -1.8, 2.2), lambda: t.turned([[.05, .5], [3.5, .4], [3.6, 0], [.05, -.2]], corkbark(), 34), (.72, -.2, .5)), one_leaf(t, lf(), 4, 2, (-4.6, -1.4, .3), .4), setattr(t, "held", ("palm",)))
M["traveller-loaf"] = lambda t: ([at(t, (x, y, z), lambda k=k: (t.sheet([[(u * 4.6 * math.copysign(abs(math.cos(a)) ** .6, 1) * 0 + 4.4 * u, 2.3 * math.cos(a) * (1 - .10 * abs(u) ** 6), 1.9 + 1.7 * math.sin(a) * (1 - .10 * abs(u) ** 6)) for a in np.arange(26) / 26 * TAU] for u in np.linspace(-1, 1, 14)], lf("#4a6a2c", "#7a9a4a"), round_v=True, smooth=70), [t.ball((q * 4.3, 0, 1.9), 1.95, lf("#4a6a2c", "#7a9a4a"), many=16, squash=(.35, 1.1, .85)) for q in (-1, 1)], [t.tube([(q, 2.42 * math.cos(a), 1.9 + 1.82 * math.sin(a)) for a in np.arange(28) / 28 * TAU], .10, cord(), 5, closed=True) for q in (-1.4, 1.4)]), (0, 0, 1), a_) for k, (x, y, z, a_) in enumerate(((-.4, -2.6, 0, .05), (.4, 2.6, 0, -.08), (0, 0, 3.5, .4)))], setattr(t, "held", ("palm",)))
M["scouts-cloak"] = lambda t: (cloak(t, _herb(), lf("#4a6a2c", "#7a9a4a"), 11, 17, 5, gl()), (lambda g: [one_leaf(t, lf(*g.choice([("#4a7a30", "#7aa84a"), ("#6a7a24", "#a8a03c")])), 4.6, 2.4, (g.uniform(-12, 12), g.uniform(-9, -1), 7 + g.uniform(0, .4)), g.uniform(0, 6), .2) for _ in range(14)])(random.Random(2)))
M["thorn-boots"] = lambda t: boots(t, br("#5a4028", "#8a6844"), wood("#3a2814", "#5a4026"), lf("#4a6a2c", "#7a9a4a"), 22, lambda: [t.tube(curve([(4.6 * math.cos(a), 4.4 * math.sin(a) + 1.5 - (5 if math.sin(a) < -.5 else 0), 1.6), (6.4 * math.cos(a), 6 * math.sin(a) + 1.5 - (7 if math.sin(a) < -.5 else 0), .8), (7.6 * math.cos(a), 7 * math.sin(a) + 1.5 - (8 if math.sin(a) < -.5 else 0), .1)], 4), np.linspace(.6, .1, 9), br(), 7) for a in np.arange(9) / 9 * TAU])


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
SAPLIGHT = dict(color="#eaffc8", edge="#5ad02a", bright=2.2)
gsap = lambda: plain("#d8ff9a", .2)
def bough(t, P, r0, r1, s=None, n=11, k=7): C = curve(P, k); t.tube(C, np.linspace(r0, r1, len(C)) * (1 + .07 * np.sin(np.arange(len(C)) * 1.7)), s or grown(), n); return C


def can(t):
    """One leaf that rolled itself up, and its stalk that became the spout."""
    t.glow = SAPLIGHT; way.tub(t, 14, 14, 13, .8); way.leaves(t, 15, 15, 8, 9, 6, .8, .9)
    bough(t, [(6, 0, 3), (11, 0, 5), (15, 0, 12), (18, 0, 17)], 1.3, .5); at(t, (18, 0, 17), lambda: (t.turned(curve([[.4, 0], [1.3, .7], [2.6, 2.0]], 4), leafskin(), 30), t.ball((0, 0, 1.0), .5, gsap(), "glow", 12)), (.5, 0, 1)); bough(t, [(-6, 0, 11), (-12, 0, 14), (-13, 0, 7), (-7, 0, 2.4)], .9, .7); t.held = ("bar", (-12.4, 0, 11))
M["watering-can"] = can


def steer(t):
    """A living hoop between two roots; where it wants to go, a bud opens."""
    t.glow = SAPLIGHT; g = random.Random(3)
    for k in range(3): t.tube([((17 + 1.1 * math.cos(a * 5 + k * 2.1)) * math.cos(a), 1.1 * math.sin(a * 5 + k * 2.1), 29 + (17 + 1.1 * math.cos(a * 5 + k * 2.1)) * math.sin(a)) for a in np.arange(120) / 120 * TAU], 1.0, grown(), 9, closed=True)
    for q in (-1, 1): bough(t, [(q * 5, 9, 0), (q * 12, 6, 4), (q * 9, 4, 16), (q * 3, 2, 26), (0, 0, 29)], 2.2, 1.2); bough(t, [(q * 6, -8, 0), (q * 8, -2, 5), (q * 5, 2, 14)], 1.6, .8)
    for a in np.arange(5) / 5 * TAU + .3: bough(t, [(0, 0, 29), (8 * math.cos(a + .25), -1, 29 + 8 * math.sin(a + .25)), (17 * math.cos(a), 0, 29 + 17 * math.sin(a))], 1.1, .7)
    [one_leaf(t, leafskin(), g.uniform(5, 8), 3.4, (18 * math.cos(a), -1, 29 + 18 * math.sin(a)), a, .4) for a in np.linspace(.2, 6, 11)]; at(t, (0, -1.4, 29), lambda: way.stopper(t, 2.4), (0, -1, .2)); at(t, (0, -.6, 47), lambda: way.stopper(t, 1.7)); t.held = None
M["helm-of-the-seedship"] = steer


def the_last(t):
    """Held in clear sap, in a fork of its own twig."""
    t.glass = "#fff4d0"; E = [(8.2 * math.cos(a) * (1 - .10 * math.sin(a)), 10.4 * math.sin(a)) for a in np.arange(60) / 60 * TAU]; at(t, (0, 0, 1.1), lambda: t.plate(E, 1.7, plain("#eee", .03), bevel=.6, skin="glass")); one_leaf(t, red_(), 13, 8, (0, 0, 1.1), 1.35, .04, grown()); t.tube([(x * 1.05, y * 1.05, 1.1 + .3 * math.sin(k * .7)) for k, (x, y) in enumerate(E)], .8, grown(), 9, closed=True); [bough(t, [(q * 1, -10.8, 1), (q * 2, -14, 1.4), (q * 1.0, -18, .8)], .8, .3) for q in (-1, 1)]; one_leaf(t, leafskin(), 5, 3, (3, -14, 1.4), -.4); t.held = ("page",)
M["last-leaf-pressed"] = the_last


def winter(t):
    """A seed as white as frost; it is shut, and one's wrist hurts."""
    t.glow = dict(color="#ffffff", edge="#9ad8ff", bright=1.8); w = plain("#e4eef2", .3, 0., "#ffffff"); t.turned(curve([[.05, .8], [5, 1.2], [8.4, 4.4], [8.8, 7.4]], 6), w, 54, bend=lambda r, z, a, n: (r * (1 + .05 * abs(math.cos(3 * a))), z)); t.turned(curve([[8.8, 8.2], [7.8, 11.4], [4, 14.6], [.05, 16]], 6), w, 54, bend=lambda r, z, a, n: (r * (1 + .05 * abs(math.cos(3 * a))), z)); ring(t, 8.7, .3, plain("#d8f4ff", .1), (0, 0, 7.8), many=54, sides=7, skin="glow")
    g = random.Random(9); [gem(t, (8.6 * math.cos(a), 8.6 * math.sin(a), 7.8), .5, g.uniform(1.6, 3.6), 5, crystal("#cfe6f4", "#ffffff", .08), way=(math.cos(a), math.sin(a), g.uniform(-.3, .5))) for a in np.arange(17) / 17 * TAU]; [bough(t, [(4 * math.cos(a), 4 * math.sin(a), 1.6), (8 * math.cos(a), 8 * math.sin(a), 1.0), (10 * math.cos(a + .4), 10 * math.sin(a + .4), 0)], 1.0, .3, plain("#c8d4d8", .6)) for a in np.arange(6) / 6 * TAU]; t.held = ("palm",)
M["winter-box"] = winter


def beetle_stamp(t):
    """A nut with a face carved under it, and moss that holds the ink."""
    lump(t, (0, 0, 5.4), 3.2, 4, grown(.6), (1, 1, 1.15), .10, 34); t.turned(curve([[.05, 0], [2.8, 0], [3.1, .7], [2.4, 1.8], [1.2, 2.8]], 4), grown(.3), 36); [bough(t, [(2.6 * math.cos(a), 2.6 * math.sin(a), .8), (3.6 * math.cos(a + .4), 3.6 * math.sin(a + .4), 3.6), (2.0 * math.cos(a + .9), 2.0 * math.sin(a + .9), 7.4)], .42, .2) for a in np.arange(5) / 5 * TAU]; one_leaf(t, leafskin(), 5.4, 3, (0, 1, 8.8), .4, .5); at(t, (8, -4, 0), lambda: (way.tub(t, 7, 7, 2.6, .5), lump(t, (0, 0, 1.8), 2.8, 6, ms(), (1, 1, .3), .3, 24))); t.held = ("stem", 5)
M["quarantine-stamp"] = beetle_stamp


def seats(t):
    """They were asked to grow into something one can sit in, and this is what they thought of."""
    for x, y, a, s in ((-23, 0, .3, 1.), (23, 6, -.4, .9)):
        with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(s, 4)):
            f = lambda u, v: (19 * math.sin(math.pi * v * .5) * (.75 + .35 * u - .1 * u * u), 16 * math.cos(v * 1.5) * (u - .42) + 6 * u * u, 26 + 44 * max(0, u - .38) ** 1.35 * (1 - .32 * v * v) + 7 * v * v * (1 - u * .4) - 2 * math.cos(3 * v))
            G = [[f(u, v) for v in np.linspace(-1, 1, 25)] for u in np.linspace(0, 1, 26)]; t.sheet(ways.solid(G, 1.5), leafskin("#4a7a34", "#a4cc58"), round_v=True, smooth=75); [t.tube([f(u, v) for u in np.linspace(0, 1, 18)], .7, grown(.5), 7) for v in (-1, -.5, 0, .5, 1)]; g = random.Random(int(a * 10)); [bough(t, [(4 * math.cos(b), 2 + 4 * math.sin(b), 27), (8 * math.cos(b + .5), 2 + 8 * math.sin(b + .5), 15), (13 * math.cos(b + .8), 2 + 13 * math.sin(b + .8), 5), (17 * math.cos(b + .7), 2 + 17 * math.sin(b + .7), 0)], 2.2, 1.0) for b in np.arange(5) / 5 * TAU]
    t.held = None
M["wicker"] = seats


def silver_boughs(t):
    """What fell by itself, as it fell: limbs, not planks."""
    s = silverbark(); g = random.Random(5)
    for k, (y, z) in enumerate([(-11, 4), (-2, 4), (7, 4), (-6.5, 11), (2.5, 11), (-2, 18)]): L = 42 - (k % 3) * 4; C = curve([(-L, y, z), (-L / 3, y + g.uniform(-1, 1), z + g.uniform(-.6, .6)), (L / 3, y + g.uniform(-1, 1), z), (L, y, z)], 9); t.tube(C, 4.2 * (1 + .06 * np.sin(np.arange(len(C)) * .9 + k)), s, 18, ends=False); [at(t, (q * L, y, z), lambda: (t.turned([[.05, .2], [3.9, .1], [4.3, -.4]], plain("#e8e6d8", .6), 26), [ring(t, r, .10, plain("#a8a694", .7), (0, 0, .2), many=26, sides=5) for r in (1.2, 2.2, 3.2)]), (q, 0, 0)) for q in (-1, 1)]
    [t.tube([(x + math.sin(a * 2), -2 + 15.5 * math.cos(a), 10.4 + 12.8 * math.sin(a) * (1 if math.sin(a) > 0 else .80)) for a in np.arange(50) / 50 * TAU], .9, grown(.3), 8, closed=True) for x in (-24, 23)]; [one_leaf(t, leafskin(), 9, 5, (x, -5, 23), a) for x, a in ((-24, .4), (23, 2.4))]; t.held = None
silverbark = lambda: earth.bark("#8f9088", "#d8d8cc")
M["ring-timber"] = silver_boughs


def bundles(t):
    g = random.Random(6)
    for k, (x, y, z, a) in enumerate(((-15, 0, 6.6, .1), (15, 2, 6.6, -.15), (0, 0, 18, 1.4))):
        with t.moved(shift(x, y, z) @ turn("Z", a)):
            for j in range(42): b, r = g.uniform(0, TAU), 5.6 * math.sqrt(g.random()); u, v = r * math.cos(b), r * math.sin(b) * .95; t.tube([(u * 1.4, -15, v * 1.3), (u, -3, v), (u * 1.2, 7, v * 1.1), (u * 2.1 + g.uniform(-1, 1), 17 + g.uniform(-3, 3), v * 1.9)], [.35, .4, .4, .2], plain(("#6a7a34", "#8a9a48", "#a8a864", "#5a6a2c")[j % 4], .85), 4); j % 3 == 0 and one_leaf(t, leafskin(), 5.4, 2.4, (u * 2.0, 14 + g.uniform(-3, 4), v * 1.8), g.uniform(0, 3)); j % 9 == 0 and t.ball((u * 2.1, 18, v * 1.9), .9, plain(("#b07ac0", "#e8d060", "#f0e8f4")[j % 3], .7), many=8)
            [t.tube([(6.6 * math.cos(b), y_, 6.4 * math.sin(b)) for b in np.arange(30) / 30 * TAU], .8, grown(.4), 7, closed=True) for y_ in (-5, -3.4)]
    t.held = None
M["herb-bales"] = bundles


def combs(t):
    """The comb as it was grown, in the leaf it hung in."""
    t.glass = "#ffc85a"; way.tub(t, 48, 36, 11, .5); h = crystal("#a85a10", "#f0a83a", .06)
    for k in range(4):
        with t.moved(shift(-13.5 + k * 9, 0, 6) @ turn("Z", .1 * (k - 1.5))): box(t, (0, 0, 0), (1.6, 20 - abs(k - 1.5) * 3, 14), wax("#b8782a", "#e0a850"), .5); [at(t, (q * .8, y * 2.5 + (z % 2) * 1.25, 1.8 + z * 2.2), lambda: (t.turned([[1.30, 0], [1.42, 1.3], [1.16, 1.3], [1.06, .1], [.02, .1]], wax("#c88a34", "#ecbc64"), 6, smooth=15), (y + z + k) % 3 and t.turned([[.02, .95], [1.12, .95]], h, 6)), (q, 0, 0)) for q in (-1, 1) for y in range(-3, 4) for z in range(6) if abs(y) * 2.5 < 9 - abs(k - 1.5) * 1.5]
    t.held = None
M["forest-honey"] = combs


def rolls_of_moss(t):
    for y, z, k in ((-9.6, 0, 1), (9.6, 0, 2), (0, 15.6, 3)):
        a = np.linspace(0, TAU * 3.2, 110); t.sheet(ways.solid([[(x, y + (1.6 + 7.2 * b / a[-1]) * math.cos(b), z + 9 + (1.6 + 7.2 * b / a[-1]) * math.sin(b)) for x in np.linspace(-33, 33, 14)] for b in a], 1.3), ms(), round_v=True, smooth=75); g = random.Random(k); [lump(t, (g.uniform(-30, 30), y + 8.6 * math.cos(b), z + 9 + 8.6 * math.sin(b)), g.uniform(1.4, 2.8), j, ms(), (1.2, 1.2, .7), .35, 14) for j, b in enumerate(np.linspace(.2, 2.9, 9))]; [t.ball((g.uniform(-28, 28), y + 9.6 * math.cos(b), z + 9 + 9.6 * math.sin(b)), .6, plain("#f4f0d0", .6), many=8) for b in np.linspace(.4, 2.7, 7)]
    t.held = None
M["moss-carpet"] = rolls_of_moss


def pitch(t): t.glow = SAPLIGHT; way.tub(t, 13, 13, 11, .74); t.turned([[.05, 8.3], [5.6, 8.1]], plain("#0a0706", .05, 0., "#1c1410"), 40); bough(t, [(1, 0, 6), (2.6, -1, 11), (5, -2.4, 17)], .7, .4); t.ball((1, 0, 7.8), 1.4, plain("#0a0706", .05), many=16); t.held = ("stem", 5)
M["pitch-pot"] = pitch


def kind_blade(t):
    """A leaf of bronze on the twig it grew on."""
    b = earth.bronze(.35); f = lambda u, v: (1.7 * v * math.sin(math.pi * min(.985, .06 + .92 * u)) ** .8, -11 + 13 * u, 1.0 + .10 * abs(v) + .5 * (u - .5) ** 2); t.sheet(ways.solid([[f(u, v) for v in np.linspace(-1, 1, 11)] for u in np.linspace(0, 1, 24)], .16), b, round_v=True, smooth=70); t.tube([(0, y, 1.14 + .5 * ((y + 11) / 13 - .5) ** 2) for y in np.linspace(-10.4, 2, 12)], np.linspace(.08, .26, 12), b, 7); [t.tube([f(u, 0), f(u - .10, q * .82)], .06, b, 5) for u in np.linspace(.3, .92, 6) for q in (-1, 1)]
    bough(t, [(0, 1.6, 1.1), (.4, 5, 1.3), (-.3, 9, 1.2), (.5, 12.6, 1.5)], .62, .8); [t.tube([(.86 * math.cos(a), 2 + a * .22, 1.15 + .86 * math.sin(a)) for a in np.linspace(q, q + 9, 40)], .14, leaf(), 6) for q in (0, 3.1)]; one_leaf(t, leafskin(), 4.4, 2.2, (.4, 12, 1.8), 1.0, .4); t.held = ("bar", (0, 7, 1.2))
M["graft-knife"] = kind_blade


def white_antler(t):
    s = plain("#ece4d2", .55, 0., "#fbf7ec"); A = curve([(-16, -5, 2), (-8, 3, 3.4), (3, 7, 4), (13, 4, 4.4), (20, -5, 5)], 9); t.tube(A, np.interp(np.arange(len(A)), [0, 4, 30, len(A) - 1], [2.1, 1.6, .9, .14]) * (1 + .05 * np.sin(np.arange(len(A)) * 1.9)), s, 14); t.glow = SAPLIGHT
    for k, (i, d, l) in enumerate(((7, (-.5, 1, .4), 8), (13, (-.1, 1, .2), 11), (19, (.3, 1, .5), 10), (25, (.7, .8, .3), 8), (30, (1, .4, .5), 5))): d = np.array(d) / np.linalg.norm(d); B = curve([tuple(A[i]), tuple(A[i] + d * l * .5 + np.array([0, 0, .6])), tuple(A[i] + d * l + np.array([.8, -.4, 1.8]))], 7); t.tube(B, np.linspace(1.0, .12, len(B)), s, 10); t.ball(tuple(B[7]), .5, gsap() if k % 2 else leafskin(), "glow" if k % 2 else "solid", 12, (1, 1, 1.5)); k in (1, 3) and one_leaf(t, leafskin(), 4, 2, tuple(B[9]), 1.2 + k, .4)
    ring(t, 2.2, .7, s, tuple(A[1]), tuple(A[2] - A[0]), 24, 9); t.held = ("bar", (-6, 4, 3.2))
M["stag-heart-antler"] = white_antler


def leaf_boat(t):
    """One leaf as long as two men, bent up at the sides, its stalk for a stern."""
    f = lambda u, v: (-190 + 380 * u, 42 * v * math.sin(math.pi * min(.985, .03 + .94 * u)) ** .62 * (1 - .22 * abs(v)), 4 + 34 * abs(v) ** 2.2 * math.sin(math.pi * min(1, .06 + .9 * u)) ** .4 + 46 * abs(2 * u - 1) ** 5 + 1.2 * math.sin(u * 30) * abs(v)); G = [[f(u, v) for v in np.linspace(-1, 1, 19)] for u in np.linspace(0, 1, 46)]; t.sheet(ways.solid(G, 2.4), leafskin("#4a7a34", "#9cc658"), round_v=True, smooth=80); t.tube([f(u, 0) for u in np.linspace(0, 1, 30)], np.linspace(4.4, 1.2, 30), grown(), 9); [t.tube(curve([f(u, 0), f(u + .05, q * .5), f(u + .08, q * .97)], 6), np.linspace(1.6, .5, 13), grown(.6), 7) for u in np.linspace(.08, .84, 9) for q in (-1, 1)]; [t.tube([r[k] for r in G], 1.5, grown(), 8) for k in (0, -1)]; bough(t, [(-188, 0, 48), (-206, 0, 62), (-212, 6, 84)], 4.2, 1.8); [bough(t, [f(u, -.93), (f(u, 0)[0], 0, 30), f(u, .93)], 3.4, 3.4) for u in (.36, .64)]; t.held = None
M["hollow-canoes"] = leaf_boat
FINE = {"husk-of-the-first-seed", "watering-can", "sleeping-gardener", "graft-knife", "helm-of-the-seedship", "heartwood-log", "last-leaf-pressed", "spring-bottle", "winter-box", "empty-frame"}
if __name__ == "__main__": every(M, FINE)
