# Open Historia — the things of the Ordin, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python ordin.py <folder> [names, as a pattern] [size of its pictures]. Bare grey metal, straight edges, thin cold light.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from kinds import _hay
from run import every
from lights import *
from ways import wear

wear("ordin", globals())

WHITE = dict(color="#f4fbff", edge="#9cc8e8", bright=2.4)
gr = exact
lt = lambda: exact("#80878d", "#9ba2a8")
dk = night
pl = lambda: paint("#a9aeb1", "#bec3c5", "#e8eaeb", .42, .35)   # brushed plate that still shows its grey where there is nothing to mirror
pt = lambda: night(6., 2, .022, .35)
wh = lambda: exact("#99a0a6", "#b2b8bd")
blk = lambda: plain("#0b0c0e", .1, 0., "#15171a")
rub = rubber
gsh = lambda: plain("#23262a", .8, 0., "#30343a")
gcl = lambda: cloth("#6a6e72", "#868a8e", 9)
M = {}


def sweeper(t): h = gr(); t.tube([(0, y, 2) for y in np.linspace(34, -20, 8)], 1.0, h, 14); t.tube([(0, 34, 2), (0, 37, 2)], 1.25, rub(), 16); box(t, (0, -21, .8), (9, 4, 2.6), pt(), .3); g = random.Random(3); [t.tube(curve([(x, -22.6 + y * .3, 1.2 + y), (x * 1.04 + g.uniform(-.2, .2), -26, 1.1 + y * .8), (x * 1.08 + g.uniform(-.5, .5), -29.6 + abs(x) * .5 + g.uniform(-.5, .5) - (0 if x < 1 else 1.4), .4 + y * .4)], 4), .16, dk(), 4, ends=False) for x in np.linspace(-4, 4, 26) for y in (0, .8, 1.6)]; t.held = ("bar", (0, 14, 2))
M["last-raindrop"] = lambda t: (setattr(t, "glass", "#e4f0f6"), box(t, (0, 0, 1), (7, 7, 11), gr(), .3, "glass"), t.turned(curve([[.05, 3.4], [.75, 3.7], [1.15, 4.7], [.8, 6.0], [.25, 7.6], [.05, 8.8]], 5), plain("#a8d4ec", .02, 0., "#eaf8ff"), 26), box(t, (0, 0, 0), (8, 8, 1), gr(), .2), box(t, (0, -4.05, .3), (3.4, .1, .4), lt(), .02), setattr(t, "held", ("palm",)))


M["perfect-cube"] = lambda t: (box(t, (0, 0, 1.2), (9, 9, 9), paint("#9aa0a4", "#a6acb0", "#c8ccce", .25, .05), .06), t.turned([[.05, 0], [7, 0], [7.4, .4], [7, 1.2], [.05, 1.2]], blk(), 48), box(t, (0, -6.9, .4), (4, .3, .7), brass(.1), .04), setattr(t, "held", ("palm",)))


def clock(t):
    with t.moved(shift(0, 0, 17) @ turn("X", math.pi / 2)): t.turned([[.05, -3], [15.4, -3], [16, -2], [16, 1.6], [15.2, 2.2], [14.4, 1.6], [14.2, .6]], gr(), 72, smooth=30); t.turned([[.05, .6], [14.4, .6]], wh(), 64); [box(t, (12.6 * math.cos(a), 12.6 * math.sin(a), .6), (.5, .5, .3) if k % 5 else (1.1, 1.1, .4), blk(), .05) for k, a in enumerate(np.arange(60) / 60 * TAU)]; t.tube([(0, 0, 1.2), (.6, 11, 1.2)], [.5, .16], blk(), 8, flat=.5); t.tube([(0, 0, 1.2), (-.12, -2.6, 1.2)], .55, blk(), 8, flat=.5); t.turned([[.05, .6], [1.1, .6], [1.1, 1.8], [.05, 1.9]], gr(), 24)
    [box(t, (q * 9, 0, 0), (3, 6, 3), gr(), .3) for q in (-1, 1)]


def bird_drawing(t): sheet_map(t, 22, 16, pl(), [(blk(), .10, P, C) for P, C in (([(-.3 + .26 * math.cos(a), .02 + .3 * math.sin(a)) for a in np.linspace(0, TAU, 40)], True), ([(.12 + .11 * math.cos(a), .34 + .16 * math.sin(a)) for a in np.linspace(.3, 5.9, 28)], False), ([(.23, .36), (.36, .30), (.23, .24)], False), ([(-.55, 0), (-.86, .12), (-.84, -.1), (-.54, -.12)], False), ([(-.42, .1), (-.24, -.12), (-.06, .08)], False), ([(-.36, -.27), (-.36, -.52)], False), ([(-.22, -.27), (-.21, -.52)], False), ([(-.9, -.54), (.9, -.52)], False), ([(.13, .40), (.15, .40)], False))], .3, 4)
M["drawing-of-a-bird"] = bird_drawing


def metal_hand(t, stand=True, wave=0.):
    s, j = gr(), dk()
    with t.moved(shift(0, 0, 3 if stand else 0)):
        t.turned([[.05, 0], [2.6, 0], [2.8, .4], [2.8, 3], [2.3, 3.6], [1.6, 4], [1.6, 6], [2.4, 6.6]], s, 26, smooth=30); box(t, (0, 0, 6.6), (8.4, 3.0, 8.4), s, .8); box(t, (0, -1.6, 8), (5.4, .5, 5), lt(), .15)
        for k, x in enumerate((-3.2, -1.1, 1.0, 3.1)):
            z = 15.0; lean = (x) * .05 + wave
            for q, l in enumerate((3.8 - abs(k - 1.6) * .3, 2.8, 2.2)): e = (x + lean * (z - 15 + l) * .9, 0, z + l); a = (x + lean * (z - 15) * .9, 0, z); rod(t, a, e, .88 - q * .07, s, 10); t.ball(a, .95 - q * .06, j, many=12); z += l + .3
            t.ball((x + lean * (z - 15) * .9, 0, z - .3), .72, s, many=12)
        for q in range(2): a = np.array([4.4 + q * 2.0, 0, 9 + q * 2.4]); b = a + np.array([1.7, 0, 2.0]); rod(t, tuple(a), tuple(b), .95 - q * .1, s, 10); t.ball(tuple(a), 1.0 - q * .08, j, many=12)
    if stand: t.turned([[.05, 0], [6, 0], [6.4, .5], [6, 1.4], [2, 2], [1.4, 3.2], [.05, 3.2]], pt(), 40, smooth=35)
M["hand-that-waves"] = lambda t: (metal_hand(t, True, .16), setattr(t, "held", ("stem", 5)))
# Loot


def punched(t): g = random.Random(4); t.plate([(-4.2, -9), (4.2, -9), (4.2, 8.2), (3.4, 9), (-4.2, 9)], .16, paper("#c8ccca", "#b0b4b2"), [[(x - .3, y - .5), (x + .3, y - .5), (x + .3, y + .5), (x - .3, y + .5)] for x in np.arange(-3.4, 3.5, 1.1) for y in np.arange(-7.6, 7.8, 1.7) if g.random() < .42], .03); t.held = ("palm",)
M["silver-solder"] = lambda t: (at(t, (0, 0, 0), lambda: reel(t, 3.6, 3.4, pt(), silver())), setattr(t, "held", ("palm",)))
M["memory-slide"] = lambda t: (setattr(t, "glow", WHITE), box(t, (0, 0, 0), (8, 3.6, .3), blk(), .06), box(t, (-3.3, 0, 0), (1.4, 3.8, .5), lt(), .08), [box(t, (-1.8 + k * .62, 0, .29), (.2, 1.2 + 1.2 * abs(math.sin(k * 1.7)), .04), lt(), .01, "glow") for k in range(9)], setattr(t, "held", ("palm",)))
M["quiet-box"] = lambda t: (case(t, 11, 8, 4.6, dk(), gr(), gsh(), lambda z: (t.turned([[0.05, z], [2.6, z], [2.6, z + 1.2], [2.0, z + 1.6], [.6, z + .8], [.05, z + .8]], gr(), 36, smooth=35), [t.ball((x, y, z + .6), .8, gsh(), many=10) for x in (-4, 4) for y in (-2.4, 2.4)])), setattr(t, "held", ("palm",)))
M["magnet-soles"] = lambda t: [at(t, (q * 6, 0, .5), lambda: (t.plate(curve([(0, -13, 0), (4, -9, 0), (4.4, -3, 0), (3.2, 3, 0), (3.6, 9, 0), (0, 12, 0), (-3.4, 9, 0), (-2.8, 3, 0), (-4, -3, 0), (-3.6, -9, 0)], 5, True)[:, :2], 1.0, gr(), bevel=.2), [box(t, (0, y, .45), (4.6, 1.6, .3), dk(), .1) for y in (-8, -4.6, -1.2, 5, 8)], [t.tube(curve([(-4.2, y, .4), (-3.4, y, 3.4), (3.4, y, 3.4), (4.2, y, .4)], 6), .9, rub(), 6, flat=.2) for y in (-5, 6)], box(t, (4.2, -5, 1.2), (.8, 1.8, 1.4), lt(), .1))) for q in (-1, 1)] and None


def mender(t, x=0, y=0, a=0., k=1.): 
    with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(k, 4)): t.turned(curve([[.05, 6.4], [3.4, 5.8], [5.6, 3.8], [6, 2.4], [5.4, 1.8], [.05, 1.6]], 4), gr(), 44); t.tube([(0, y_, 6.5 - .05 * y_ * y_ * .9 - .004 * y_ ** 4 * .1) for y_ in np.linspace(-5.2, 5.6, 16)], .12, dk(), 5); at(t, (0, -5.8, 3.2), lambda: (t.turned([[.05, -.8], [1.9, -.8], [1.9, .6], [1.5, 1.0], [.05, 1.0]], dk(), 24), [t.ball((q * .8, .3, 1.0), .42, dk(), "glow", 12) for q in (-1, 1)]), (0, -1, .1)); [t.tube(curve([(q * 4.8, p, 2.4), (q * 8, p * 1.3, 3.4), (q * 8.8, p * 1.5, .2)], 5), np.linspace(.42, .2, 11), dk(), 7) for q in (-1, 1) for p in (-3.2, 0, 3.2)]; [t.tube(curve([(q * 1.4, -6.6, 2.4), (q * 2.6, -9, 2.6), (q * 1.2, -10.4, 1.6)], 5), np.linspace(.36, .12, 11), lt(), 7) for q in (-1, 1)]
M["override-key"] = lambda t: (setattr(t, "glow", WHITE), box(t, (0, 0, 0), (8.6, 5.4, .22), gr(), .05), box(t, (3.4, 0, .2), (.18, 4.4, .05), lt(), .01, "glow"), setattr(t, "held", ("palm",)))
M["customs-core"] = lambda t: (setattr(t, "glow", dict(color="#f4fff4", edge="#6ad08a", bright=2.2)), device(t, 9, 9, 5, dk(), lt(), (("bolt", -.75, -.75, .5, lt()), ("bolt", .75, -.75, .5, lt()), ("bolt", -.75, .75, .5, lt()), ("bolt", .75, .75, .5, lt())), t.glow), at(t, (0, 0, 5), lambda: (t.turned([[.05, 0], [2.7, 0], [2.7, .8], [2.2, 1.2]], gr(), 32), t.ball((0, 0, .5), 1.9, gr(), "glow", 22, (1, 1, .7)))), [t.tube(curve([(q * 4.5, p, 2.4), (q * 6.4, p * 1.4, 1.6), (q * 8 + p, p * 2.2, .3)], 5), .22, (copper(.1), rub(), lt())[k % 3], 6) for q in (-1, 1) for k, p in enumerate((-2, 0, 2))], setattr(t, "held", ("palm",)))


def surgeon(t):
    s = lt(); t.turned([[.05, 0], [2.4, 0], [2.6, .4], [2.6, 3], [2.0, 4], [1.5, 6]], gr(), 30, smooth=30); t.ball((0, 0, 7.4), 2.4, s, many=26, squash=(1, .6, 1)); [(lambda a, l: (t.tube(curve([(1.4 * math.sin(a), 0, 8.6), (3.4 * math.sin(a), -.6, 12), (4.4 * math.sin(a), -1.4, 12 + l * .5), (4.0 * math.sin(a), -2.4, 11 + l)], 6), np.linspace(.38, .12, 19), s, 8), t.tube([(4.0 * math.sin(a), -2.4, 11 + l), (3.9 * math.sin(a), -2.8, 12.4 + l)], [.12, .02], lt(), 6), [t.ball(tuple(p), .42, dk(), many=8) for p in curve([(1.4 * math.sin(a), 0, 8.6), (3.4 * math.sin(a), -.6, 12), (4.4 * math.sin(a), -1.4, 12 + l * .5)], 1)]))(a, l) for a, l in zip(np.linspace(-1.15, 1.15, 7), (3, 5, 6.2, 6.8, 6.2, 5, 3))]; t.held = ("stem", 3)
M["surgeon-hand"] = surgeon


def dish(t): n = 12; t.sheet([[(q * 15 * math.cos(a) * (1 - .06 * (1 - abs(math.cos(a * n / 2))) * q), q * 15 * math.sin(a) * (1 - .06 * (1 - abs(math.cos(a * n / 2))) * q), 14 + 5.4 * q * q) for a in np.arange(96) / 96 * TAU] for q in np.linspace(.05, 1, 12)], metal("#b4b8ba", "#d0d3d4", "#f4f5f5", "#4a4c4e", "#8a8a84", .05, .25, .05), round_v=True, smooth=80, flip=True); t.sheet([[(q * 15 * math.cos(a) * (1 - .06 * (1 - abs(math.cos(a * n / 2))) * q), q * 15 * math.sin(a) * (1 - .06 * (1 - abs(math.cos(a * n / 2))) * q), 13.85 + 5.4 * q * q) for a in np.arange(96) / 96 * TAU] for q in np.linspace(.05, 1, 12)], gr(), round_v=True, smooth=80); [t.tube([(q * 15 * math.cos(a), q * 15 * math.sin(a), 13.7 + 5.4 * q * q) for q in np.linspace(.05, 1, 8)], .22, dk(), 6) for a in np.arange(n) / n * TAU]; [rod(t, (9 * math.cos(a), 9 * math.sin(a), 16), (0, 0, 24), .18, gr(), 6) for a in np.arange(3) / 3 * TAU]; t.ball((0, 0, 24), 1.0, dk(), many=16); t.tube([(0, 0, 14), (0, 0, 6)], 1.1, gr(), 14); [t.tube([(0, 0, 7), (9 * math.cos(a), 9 * math.sin(a), 0)], .5, gr(), 8) for a in np.arange(3) / 3 * TAU + .5]; t.held = ("stem", 9)
# Trade
M["steel-plates"] = lambda t: (slabs(t, 70, 46, 1.4, paint("#666e74", "#788086", "#c4cace", .3, .6), 14, dk(), 1, gap=.6, rot=.0), [t.tube(curve([(x, -23.6, 1), (x, -23.6, 21), (x, 0, 21.8), (x, 23.6, 21), (x, 23.6, 1)], 5), .7, lt(), 5, flat=.2) for x in (-20, 20)])


def bearings(t):
    case(t, 44, 30, 7, pt(), lt(), gsh(), lambda z: [at(t, (x, y, z), lambda r=r: (t.turned([[r * .74, 0], [r, 0], [r, r * .5], [r * .74, r * .5], [r * .74, 0]], lt(), 44, smooth=30), t.turned([[r * .3, 0], [r * .5, 0], [r * .5, r * .5], [r * .3, r * .5], [r * .3, 0]], lt(), 36, smooth=30), [t.ball((r * .62 * math.cos(a), r * .62 * math.sin(a), r * .3), r * .135, metal("#c4c8ca", "#dcdfe0", "#ffffff", "#5a5c5e", "#8a8a84", 0., .08, 0.), many=14) for a in np.arange(10) / 10 * TAU])) for x, y, r in ((-14, 6, 6), (0, 6, 6), (14, 6, 6), (-15, -7, 4.4), (-5, -7, 4.4), (5, -7, 4.4), (15, -7, 4.4))])
M["white-lamps"] = lambda t: (setattr(t, "glow", WHITE), crate(t, 74, 26, 12, pt(), lt(), 2, .4), [at(t, (0, -8 + (k % 5) * 4, 5 + (k // 5) * 4), lambda k=k: (box(t, (0, 0, 0), (66, 2.6, 1.6), gr(), .2), box(t, (0, 0, 1.55), (62, 1.2, .4), wh(), .08, "glow" if k > 6 else "solid"))) for k in range(10)])
M["clean-rooms"] = lambda t: bales(t, lambda k: (folded(t, 30, 36, 9, cloth("#e4e6e6", "#fbfcfc", 9), 6, k + 1), [box(t, (0, 0, 9.0), (3, 36.4, .15), plain("#a8b4bc", .1), .02)]), 30, 36, 9, 2, 3, lt())


M["rain-water"] = lambda t: (setattr(t, "glass", "#e4f2f8"), [at(t, (x, y, 0), lambda: (bottle(t, [[8.4, 0], [9, .8], [9, 28], [7, 31], [3.2, 32], [3.2, 35]], lt(), .3, 44, smooth=40), t.turned([[.02, .5], [8.5, .9], [8.5, 25], [.02, 25.1]], plain("#d4eaf4", .02, 0., "#f4fcff"), 36), t.turned([[.05, 34], [3.8, 34], [3.8, 37], [.05, 37]], pt(), 28, smooth=30), box(t, (0, -9.1, 12), (6, .2, 6), wh(), .04))) for x, y in ((-20, 0), (0, 3), (20, 0))], box(t, (0, 1, -2), (62, 26, 2), pt(), .3))
M["optic-fibre"] = lambda t: (setattr(t, "glow", WHITE), [at(t, (x, y, 0), lambda: reel(t, 13, 14, pt(), plain("#d8e4ea", .06, 0., "#f4faff"), None)) for x, y in ((-15, 4), (15, 0))], (lambda g: [(lambda a, l: (t.tube(curve([(-26, -12, .4), (-28 + 3 * math.cos(a), -20, 1.6 + math.sin(a) * 1.4), (-28 + l * math.cos(a), -28 + g.uniform(-2, 2), 1 + abs(math.sin(a)) * l * .8)], 5), .08, plain("#d8e4ea", .06), 4, ends=False), t.ball((-28 + l * math.cos(a), -28 + g.uniform(-.1, .1), 1 + abs(math.sin(a)) * l * .8), .22, lt(), "glow", 6)))(g.uniform(0, TAU), g.uniform(2, 7)) for _ in range(28)])(random.Random(3)))
M["spare-parts-mixed"] = lambda t: crate_of(t, 58, 42, 20, pt(), lt(), lambda k, p, g: at(t, p, lambda: [lambda: (t.turned([[1.4, 0], [3.4, 0], [3.4, 1.6], [1.4, 1.6], [1.4, 0]], lt(), 24, smooth=30)), lambda: rod(t, (-5, 0, 0), (5, 0, 0), 1.1, gr()), lambda: (box(t, (0, 0, 0), (7, 5, 1), dk(), .1)), lambda: t.turned([[.05, 0], [2.4, 0], [2.4, 3], [1.2, 4], [1.2, 6], [.05, 6]], copper(.2), 20, smooth=30), lambda: t.plate([((3.4 + .7 * (j % 2)) * math.cos(TAU * j / 24), (3.4 + .7 * (j % 2)) * math.sin(TAU * j / 24)) for j in range(24)], 1.2, gr(), [flat(1, 14)], .1), lambda: t.ball((0, 0, 1), 2, dk(), many=16)][k % 6](), (g.gauss(0, 1), g.gauss(0, 1), .8), g.uniform(0, 6)), 4, None, .55, 46, 10)


def silence(t):
    [box(t, (0, y, 0), (52, 2, 44), pt(), .2) for y in (-8, -2, 4, 10)]
    [t.sheet([[(x - 2.9, -9, z - 2.9), (x + 2.9, -9, z - 2.9), (x + 2.9, -9, z + 2.9), (x - 2.9, -9, z + 2.9)], [(x + a, -12.2, z + b) for a, b in ((-.1, -.1), (.1, -.1), (.1, .1), (-.1, .1))]], gsh(), round_v=True, smooth=15, flip=True) for x in np.arange(-21, 22, 6) for z in np.arange(4, 42, 6)]
M["silence-panels"] = silence
M["seed-crystals"] = lambda t: (setattr(t, "glass", "#e4f4fa"), case(t, 44, 24, 6, pt(), lt(), gsh(), lambda z: [at(t, (0, -7.6 + k * 3.1, z + .4), lambda k=k: (t.tube([(-17, 0, 1), (17, 0, 1)], 1.2, lt(), 6, "glass", smooth=15), [t.tube([(q * 17, 0, 1), (q * 18.4, 0, 1)], 1.3, lt(), 12) for q in (-1, 1)])) for k in range(6)]))
M["maps-exact"] = lambda t: (box(t, (0, 0, 0), (46, 34, 1.4), pt(), .2), [at(t, (0, 0, 1.4 + k * .5), lambda: box(t, (0, 0, 0), (43, 31, .4), paper("#dfe2e2", "#c8cccc"), .03), (0, 0, 1), (k - 5) * .006) for k in range(10)], [t.tube([(x * 20, y * 14 , 6.5) for x, y in land(u, v, r, s, 70)], .10, dk(), 4, closed=True) for u, v, r, s in ((-.3, .1, .5, 2), (-.3, .1, .38, 2), (-.3, .1, .26, 2), (.5, -.3, .3, 5), (.5, -.3, .2, 5))], [rod(t, (x, -15, 6.45), (x, 15, 6.45), .04, gr(), 4) for x in np.arange(-20, 21, 5)], [rod(t, (-21, y, 6.45), (21, y, 6.45), .04, gr(), 4) for y in np.arange(-15, 16, 5)])
M["alloy-ingots"] = lambda t: bars(t, 54, 40, 6, paint("#6c7884", "#82909c", "#dfe6ea", .24, .4), 4, 3)


def doorman(t, x, y, a):
    with t.moved(shift(x, y, 0) @ turn("Z", a)): t.turned([[.05, 0], [8, 0], [8.6, 1], [8, 3], [5.6, 4]], dk(), 36, smooth=35); t.turned(curve([[5.4, 4], [7.4, 10], [8.4, 24], [7.4, 34], [4, 37]], 4), pt(), 40); t.turned(curve([[2.6, 37], [2.6, 39], [5.2, 40.4], [6, 45], [4.6, 50], [.05, 51.6]], 4), gr(), 36); at(t, (0, -5.4, 45.4), lambda: t.turned([[.05, 0], [1.9, 0], [1.9, .6], [1.3, .8]], dk(), 22), (0, -1, 0)); t.ball((0, -6.0, 45.4), 1.1, gr(), "glow", 14); [(t.ball((q * 8.2, 0, 31), 2.4, dk(), many=18), t.tube(curve([(q * 8.4, 0, 31), (q * 11, -2, 24), (q * 7.6, -8.4, 20)], 6), np.linspace(1.6, 1.1, 13), gr(), 12), t.ball((q * 7.4, -8.8, 19.8), 1.6, lt(), many=14)) for q in (-1, 1)]; box(t, (0, -8.4, 25), (3, .5, 4), lt(), .1); t.tube([(0, -8.3, z) for z in (12, 21)], .3, lt(), 6)
M["lubricant"] = lambda t: ([at(t, (x, y, 0), lambda: drum(t, 13, 36, pt(), lt(), None, wh())) for x, y in ((-14, 0), (14, 2), (0, -23))], at(t, (0, -23, 35.4), lambda: (t.tube(curve([(5, 0, 0), (5, 0, 6), (5, -6, 9), (5, -15, 7)], 6), 1.0, lt(), 10), t.ball((5, 0, 6.4), 1.7, dk(), many=16))))
M["order-books"] = lambda t: [at(t, (x, y, z), lambda k=k: book(t, 20, 28, 4.4, pt(), paper("#dfe2e2", "#c0c4c4"), None), (0, 0, 1), a) for k, (x, y, z, a) in enumerate(((-12, 0, 0, 0), (-12, 0, 4.6, .03), (-12, 0, 9.2, -.03), (12, 0, 0, .02), (12, 0, 4.6, -.02), (12, 0, 9.2, .02)))] and None
# Explorer's things
M["wall-lamp-grey"] = lambda t: (setattr(t, "glow", WHITE), box(t, (0, 0, 0), (2.8, 18, 2.2), gr(), .35), box(t, (0, -4.6, 2.1), (1.5, 7.4, .4), lt(), .1, "glow"), [box(t, (0, 2 + k * 1.1, 2.1), (2.2, .4, .3), rub(), .05) for k in range(6)], setattr(t, "held", ("bar", (0, 4, 1.1))))
M["wall-reader"] = lambda t: (device(t, 14, 20, 2.6, pt(), lt(), (("screen", 0, .28, 5.4, lt()), ("knob", -.5, -.6, 1.3, dk()), ("knob", .5, -.6, 1.3, dk())), WHITE), setattr(t, "held", ("palm",)))
M["yard-plan"] = lambda t: sheet_map(t, 22, 22, pl(), [(blk(), .06, [(x - .025, y - .025), (x + .025, y - .025), (x + .025, y + .025), (x - .025, y + .025)], True) for x in np.linspace(-.8, .8, 11) for y in np.linspace(-.8, .55, 9)] + [(blk(), .08, [(-.9, .7), (.9, .7), (.9, -.9), (-.9, -.9)], True)], .1, 2)
M["patient-key"] = lambda t: (device(t, 9, 13, 3.4, dk(), lt(), (("screen", 0, .5, 3, lt()), ("knob", 0, -.45, 1.7, lt())), WHITE), t.tube(curve([(0, -6.5, 1.8), (0, -8.6, 1.8), (1.4, -11, 1.0), (4, -12.4, .4), (7, -11.4, .3)], 8), .2, copper(.1), 6), setattr(t, "held", ("palm",)))
M["ration-cubes"] = lambda t: (case(t, 15, 9, 3.4, pt(), lt(), None, lambda z: [box(t, (-5.4 + (k % 7) * 1.8, -1.6 + (k // 7) * 2.6, z), (1.5, 1.5, 1.5), grains("#a8a498", "#c4c0b4", 6, .8), .15) for k in range(14)]), setattr(t, "held", ("palm",)))


def hood(t): s = plain("#7c8488", .3, 0., "#949ca0"); L = [[((9.4 - 1.4 * u) * math.sin(a), -8.6 * math.cos(a) * .55 * (1 if abs(a) < 1.6 else 1) + 4 * u + 6.0 * u * (1 - u), 3 + 15 * math.cos(a * .62) * (1 - .16 * u * u) - 3 * u) for a in np.linspace(-2.3, 2.3, 44)] for u in np.linspace(0, 1, 14)]; t.sheet(L, s, smooth=85); t.sheet([[(x * .97, y + .15, z * .985) for x, y, z in r] for r in L], gcl(), smooth=85, flip=True); t.tube(L[0], .5, lt(), 8); t.sheet([[(p[0] * k, 6 + (p[1] - 6) * k, p[2] if k == 1 else 9 + (p[2] - 9) * k) for p in L[-1]] for k in (1, .6, .05)], s, smooth=85); t.tube([(9.4 * math.cos(a), 1 + 6.4 * math.sin(a), 1.6) for a in np.linspace(-.2, math.pi + .2, 36)], 1.3, s, 9); t.held = ("palm",)


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
cold = lambda: plain("#f0f6ff", .2)
porcelain = lambda: plain("#c9cdd0", .16, 0., "#d8dcde")   # what their faces are made of
lit = lambda t, at_, size: box(t, at_, size, cold(), .005, "glow")
def prism(t, a, b, r, s, sides=8, skin="solid"): t.tube([tuple(np.array(a) + (np.array(b) - np.array(a)) * k) for k in (0, 1)], r, s, sides, skin, smooth=15)


def sweeper(t):
    prism(t, (0, 34, 2), (0, -18, 2), .8, night(5., 1, .03, .5), 8); box(t, (0, -20, .9), (11, 4, 2.2), night(), .1); lit(t, (0, -20, 3.08), (9, .16, .06)); g = random.Random(3)
    for k in range(44): x = -5.2 + 10.4 * k / 43; worn = .35 + .65 * abs((x + 1.2) / 5.4) ** 1.2; prism(t, (x, -22, 1.2 + (k % 3) * .5), (x * 1.05, -22 - 11 * worn, .5 + (k % 3) * .4), .10, exact(), 5); k % 4 == 0 and t.ball((x * 1.05, -22.1 - 11 * worn, .5 + (k % 3) * .4), .17, cold(), "glow", 6)
    t.held = ("bar", (0, 14, 2))
M["brush-of-the-sweeper"] = sweeper
M["bolt-9-000-000"] = lambda t: (t.turned([[.05, 0], [1.75, 0], [1.75, 1.5], [.05, 1.5]], exact("#7a8187", "#99a0a6"), 6, smooth=12), prism(t, (0, 0, 1.5), (0, 0, 8.6), .92, night(.62, 2, .05, 1.), 24), t.turned([[1.76, .70], [1.76, .80]], cold(), 6, "glow", smooth=12), setattr(t, "held", ("palm",)))


def lattice(t):
    n, s = 4, 6.0; P = [(k - (n - 1) / 2) * s for k in range(n)]; [prism(t, a, b, .16, night(), 6) for x in P for y in P for a, b in (((x, y, 2), (x, y, 2 + s * (n - 1))), ((x, P[0], 2 + y - P[0]), (x, P[-1], 2 + y - P[0])), ((P[0], x, 2 + y - P[0]), (P[-1], x, 2 + y - P[0])))]; g = random.Random(6)
    for k in range(34): x, y, z = g.choice(P), g.choice(P), g.uniform(.05, .95) * s * (n - 1) + 2; w = g.choice((0, 1, 2)); p = ((x, y, z), (x, g.uniform(P[0], P[-1]), g.choice(P) - P[0] + 2), (g.uniform(P[0], P[-1]), y, g.choice(P) - P[0] + 2))[w]; box(t, (p[0], p[1], p[2] - .62), (1.24,) * 3, cold() if k % 5 == 0 else exact(), .12, "glow" if k % 5 == 0 else "solid")
    box(t, (0, 0, 0), (23, 23, 1.6), night(6., 0, .02, .5), .1); t.held = None
M["counting-frame"] = lattice
def errors(t): box(t, (0, 0, 0), (24, 34, 1.4), night(), .08); [lit(t, (-1.5 * (k % 2) - .6 * k, 11 - k * 5.4, 1.37), (17 - 3 * (k % 3), .34, .07)) for k in range(4)]; box(t, (0, 11 - 4 * 5.4, 1.34), (18, .34, .05), exact(), .01); t.held = ("page",)
M["plate-of-errors"] = errors
def ruler(t): box(t, (0, 0, 0), (34, 3.0, .8), night(), .05); [lit(t, (-16.5 + k * .55, 1.5 - (1.6 if k % 10 == 0 else .9 if k % 5 == 0 else .5) / 2, .78), (.08, 1.6 if k % 10 == 0 else .9 if k % 5 == 0 else .5, .06)) for k in range(61)]; box(t, (17.4, 0, 0), (.5, 3.0, .8), exact(), .04); t.held = ("palm",)
M["wrong-ruler"] = ruler
def one_hand(t): box(t, (0, 0, 0), (26, 9, 2), night(), .1); at(t, (0, 0, 20.5), lambda: (t.turned([[.05, -2], [18, -2], [18, 2], [17.4, 2], [17.4, 1.2], [.05, 1.2]], night(), 8, smooth=12), ring(t, 17.75, .10, cold(), (0, 0, 2.02), many=8, sides=5, skin="glow"), box(t, (2.6, 6.2, 1.2), (.34, 13.6, .3), cold(), .01, "glow"), box(t, (0, 0, 1.2), (1.8, 1.8, .6), exact(), .05)), (0, -1, .04)); t.held = None
M["clock-that-asked"] = one_hand
# Loot
def number(t, x, y, z, w, code): [lit(t, (x + (k % 4 - 1.5) * w, y - (k // 4) * w * 1.4, z), (w * .5, w * .5, .05)) for k, c in enumerate(code) if c == "1"]
M["count-tag"] = lambda t: (t.plate([(-1.3, -2.2), (1.3, -2.2), (1.3, 1.5), (.6, 2.2), (-1.3, 2.2)], .4, night(), [flat(.28, 8, -.7, 1.6)], .03, smooth=12), number(t, 0, .5, .19, .5, "110101110010"), setattr(t, "held", ("palm",)))
M["warm-cell"] = lambda t: (setattr(t, "glow", dict(color="#fff0d8", edge="#ffb060", bright=2.0)), prism(t, (0, 0, 0), (0, 0, 4.2), 2.5, night(), 8), prism(t, (0, 0, 4.2), (0, 0, 4.8), 2.3, cold(), 8, "glow"), prism(t, (0, 0, 4.8), (0, 0, 9), 2.5, night(), 8), prism(t, (0, 0, 9), (0, 0, 9.6), .9, exact(), 8), setattr(t, "held", ("palm",)))
M["guest-ration"] = lambda t: (box(t, (0, 0, 0), (8.6, 8.6, 1.1), night(), .08), lit(t, (0, 0, 1.08), (7.4, 7.4, .06)), box(t, (0, 0, 1.25), (5.4, 5.4, 5.4), grains("#c8c4ba", "#e4e0d6", 7, .7), .25), [box(t, (0, 0, 1.25 + z), (5.44, 5.44, .10), night(), .01) for z in (1.75, 3.5)], setattr(t, "held", ("palm",)))
def finger(t):
    way.case(t, 13, 6, 2.6, None, None, plain("#16181b", .8), lambda z: ([prism(t, (x, 0, z + .8), (x + l, 0, z + .8 + d), r, porcelain(), 14) for x, l, r, d in ((-4.2, 3.0, .85, .1), (-.9, 2.4, .78, 0), (1.8, 1.7, .70, -.1))], t.ball((3.5, 0, z + .7), .70, porcelain(), many=14), [prism(t, (x, 0, z + .8), (x + .28, 0, z + .8), .62, night(), 10) for x in (-1.2, 1.5)], lit(t, (-4.5, 0, z + .5), (.1, .7, .7)))); t.held = ("palm",)
M["spare-finger"] = finger
M["repair-foam"] = lambda t: (box(t, (0, 0, 0), (5.4, 5.4, 13), night(5., 2, .03, .5), .1), lit(t, (0, 0, 13), (4.9, 4.9, .3)), box(t, (0, 0, 13.3), (5.4, 5.4, 1.8), night(), .1), prism(t, (0, 0, 15), (0, 0, 16.4), .7, exact(), 8), prism(t, (0, 0, 16), (0, -4.4, 15.2), .34, exact(), 6), lump(t, (0, -5.0, 14.6), .9, 3, plain("#eef0f0", .7), (1, 1, 1), .2, 14), setattr(t, "held", ("stem", 7)))
def order(t): g = random.Random(4); box(t, (0, 0, 0), (8.4, 17, .28), night(), .02); [lit(t, (-3 + c * 1.0, 7 - r_ * 1.25, .26), (.42, .78, .05)) for r_ in range(12) for c in range(7) if g.random() < .42]; t.held = ("palm",)
M["punched-order"] = order


def eye(t, r=2.4): t.ball((0, 0, 0), r, porcelain(), many=30); at(t, (0, 0, 0), lambda: (t.turned(curve([[.05, r * 1.02], [r * .34, r * .97], [r * .52, r * .87]], 4), night(), 34), t.tube([(r * .56 * math.cos(a), r * .56 * math.sin(a), r * .86) for a in np.arange(34) / 34 * TAU], r * .035, cold(), 6, "glow", closed=True)), (-.25, 1, .35))   # (`at` straight up turns round once: its front is at the back)
def lens(t): P = curve([(0, 0, 4.4), (0, 3.4, 3.4), (.4, 7, 1.2), (1.4, 11, .7), (3.4, 13.6, .6)], 5); [prism(t, tuple(P[k]), tuple(P[k + 1]), .62 - k * .012, night() if k % 2 else exact(), 8) for k in range(len(P) - 1)]; at(t, (0, -1.6, 5.0), lambda: eye(t)); t.held = ("palm",)
M["dead-lens"] = lens


def mender(t):
    H = lambda k, z0, z1, s: t.sheet([[(5.8 * k_ * math.cos(a) * k, 7.6 * k_ * math.sin(a) * k, z) for a in np.arange(12) / 12 * TAU] for k_, z in [(.02, z0), *[(math.cos(u) ** .7, z0 + (z1 - z0) * math.sin(u)) for u in np.linspace(0, 1.5, 7)]]], s, round_v=True, smooth=20); H(1., 2.6, 7.4, night(3.2, 0, .03, .5)); H(.98, 2.0, .8, exact()); t.tube([(5.7 * math.cos(a), 7.5 * math.sin(a), 2.32) for a in np.arange(12) / 12 * TAU], .16, cold(), 5, "glow", smooth=15, closed=True)
    [(prism(t, (q * 4.6, y, 2.0), (q * 7.4, y * 1.25, 3.6), .38, exact(), 6), prism(t, (q * 7.4, y * 1.25, 3.6), (q * 8.4, y * 1.4, .2), .30, night(), 6)) for q in (-1, 1) for y in (-4, 0, 4)]; [t.ball((q * 1.5, -7.0, 3.4), .5, cold(), "glow", 10) for q in (-1, 1)]; [prism(t, (q * 1.8, -7.2, 1.8), (q * .7, -10.4, .8), .22, exact(), 6) for q in (-1, 1)]; t.held = ("palm",)
M["repair-drone-egg"] = mender
def rainglass(t): t.glass = "#dcecf4"; at(t, (0, -5, 1.2), lambda: ([box(t, (q * 4.4, 0, -.5), (.9, 9.7, 1.0), night(), .05) for q in (-1, 1)], [box(t, (0, q * 4.4, -.5), (8, .9, 1.0), night(), .05) for q in (-1, 1)], box(t, (0, 0, -.2), (8, 8, .4), exact(), .02, "glass"), [lit(t, (x, y, .22), (.06, l, .04)) for x, y, l in ((-2.6, 1, 4), (-1, -.4, 6), (.8, 1.2, 3), (2.2, -1, 4.6), (3, 2, 2))])); box(t, (0, 5.4, .4), (2.0, 10, 1.6), night(4., 1, .03, .5), .08); t.held = ("bar", (0, 6, 1.2))
M["rain-glass"] = rainglass
M["sleep-switch"] = lambda t: (box(t, (0, 0, 0), (7, 11, 1.6), night(), .08), box(t, (0, 0, 1.55), (2.6, 7.4, .1), plain("#040506", .9), .02), box(t, (0, 1.7, 1.5), (2.2, 3.4, 1.8), exact(), .1), lit(t, (0, -2.4, 1.62), (1.2, .16, .05)), [prism(t, (x, y, 0), (x, y, -1.8), .28, exact(), 6) for x in (-2, 2) for y in (-3.4, 3.4)], setattr(t, "held", ("palm",)))


def ear(t):
    prism(t, (0, 0, 0), (0, 0, 12), 1.0, night(4., 2, .03, .5), 8); t.ball((0, 0, 13), 1.6, exact(), many=8)
    for k in range(10): a = TAU * k / 10; at(t, (0, 0, 13), lambda a=a: t.sheet([[((2 + 13.5 * u) * math.cos(a + v * .27), (2 + 13.5 * u) * math.sin(a + v * .27), 7.6 * u * u + z) for v, z in ((-1, 0), (1, 0), (1, .3), (-1, .3))] for u in (0, .33, .66, 1)], night(), round_v=True, smooth=12)); t.tube([((2 + 13.5 * u) * math.cos(a + TAU / 20), (2 + 13.5 * u) * math.sin(a + TAU / 20), 13 + 7.6 * u * u + .1) for u in np.linspace(0, 1, 6)], .10, cold(), 5, "glow")
    prism(t, (0, 0, 13), (0, 0, 26), .24, exact(), 6); box(t, (0, 0, 26), (1.4,) * 3, night(), .08); [prism(t, (0, 0, 5), (8.4 * math.cos(a), 8.4 * math.sin(a), 0), .42, exact(), 6) for a in np.arange(3) / 3 * TAU + .5]; t.held = ("stem", 9)
M["far-ear-dish"] = ear
def sun(t): t.glow = dict(color="#ffffff", edge="#cfe6ff", bright=4.0); box(t, (0, 0, 5.4), (13,) * 3, cold(), .4, "glow"); [box(t, (x * 6.9, y * 6.9, 12 + z * 6.9 - 5.4), (10.8,) * 3, night(), .5) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; t.held = None
M["small-reactor"] = sun
M["first-word"] = lambda t: (prism(t, (0, 0, 0), (0, 0, 1.2), 3.0, exact(), 32), t.turned([[2.7, 1.2], [2.7, 11.6]], signs(up=2, every=1.0), 48), prism(t, (0, 0, 11.6), (0, 0, 12.8), 3.0, exact(), 32), ring(t, 2.95, .07, cold(), (0, 0, 6.4), many=48, sides=5, skin="glow"), setattr(t, "held", ("palm",)))
# Trade
def bearing(t, x, y, z, r): at(t, (x, y, z), lambda: (t.turned([[r * .74, 0], [r, 0], [r, r * .42], [r * .74, r * .42], [r * .74, 0]], night(), 40, smooth=25), t.turned([[r * .30, 0], [r * .52, 0], [r * .52, r * .42], [r * .30, r * .42], [r * .30, 0]], exact("#8a9197", "#aab1b7"), 34, smooth=25), ring(t, r * .63, r * .055, cold(), (0, 0, r * .30), many=36, sides=6, skin="glow")))
M["bearings"] = lambda t: (way.tub(t, 48, 34, 7, .35), [bearing(t, x, y, 2.6, r) for x, y, r in ((-14, 6, 6.4), (0, 6, 6.4), (14, 6, 6.4), (-15, -8.6, 4.6), (-5, -8.6, 4.6), (5, -8.6, 4.6), (15, -8.6, 4.6))], setattr(t, "held", None))


def arm_(t, x, y, a, bend):
    with t.moved(shift(x, y, 0) @ turn("Z", a)):
        prism(t, (0, 0, 0), (0, 0, 3), 6, night(), 8); t.ball((0, 0, 7), 3.6, exact(), many=20); prism(t, (0, 0, 8), (0, -4, 27), 2.5, porcelain(), 12); box(t, (0, -1.0, 9), (1.0, 4.2, 16), night(4., 2, .03, .5), .1); t.ball((0, -4.2, 28.4), 2.9, night(), many=22); ring(t, 2.95, .14, cold(), (0, -4.2, 28.4), (1, 0, 0), 34, 6, "glow"); prism(t, (0, -5, 28.6), (0, -21, 28 + bend), 1.9, porcelain(), 12); t.ball((0, -22, 28 + bend), 1.8, night(), many=16)
        [(prism(t, (q * .9, -23, 28 + bend), (q * 1.9, -27.4, 27 + bend), .52, porcelain(), 8), prism(t, (q * 1.9, -27.6, 27 + bend), (q * 1.4, -30.6, 24.4 + bend), .42, porcelain(), 8), t.ball((q * 1.9, -27.5, 27 + bend), .55, night(), many=10)) for q in (-1.5, -.5, .5, 1.5)]
M["servo-arms"] = lambda t: (box(t, (0, 4, -2), (56, 30, 2), night(), .1), arm_(t, -15, 8, .15, 5), arm_(t, 15, 8, -.2, -3), setattr(t, "held", None))
M["counting-machines"] = lambda t: ([at(t, (x, y, 0), lambda h=h: (box(t, (0, 0, 0), (13, 13, h), night(), .1), at(t, (0, 6.52, h / 2), lambda: box(t, (0, 0, 0), (10.4, h * .84, .06), signs(up=2, every=1.5), .01), (0, 1, 0)), lit(t, (0, 0, h), (11, .2, .05)))) for x, y, h in ((-14, 0, 30), (0, 0, 38), (14, 0, 24))], setattr(t, "held", None))
def fluff(t): way.tub(t, 44, 32, 10, .5); g = random.Random(2); [t.tube(curve([(x + g.gauss(0, r * .5), y + g.gauss(0, r * .5), 9 + g.gauss(0, r * .28)) for _ in range(6)], 5, True), .13, exact(), 4, closed=True) for x, y, r in ((-11, 4, 7), (3, 6, 7), (13, -2, 6.4), (-3, -6, 7)) for _ in range(18)]; t.held = None
M["steel-wool"] = fluff


def doorman(t, x, y, a, k=1.):
    """A Keeper as high as a table: a long coat of plates, a smooth white mask, half a ring behind the head."""
    with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(k, 4)):
        L = [[((9 - 4.2 * u + 1.6 * math.exp(-((u - .84) / .08) ** 2)) * math.cos(b) * (1 + .05 * math.cos(8 * b) * (1 - u)), (6.4 - 2.2 * u) * math.sin(b) * (1 + .05 * math.cos(8 * b) * (1 - u)), 44 * u) for b in np.arange(48) / 48 * TAU] for u in np.linspace(0, 1, 16)]; t.sheet(L, night(9., 2, .02, .35), round_v=True, smooth=35); prism(t, (0, 0, 43), (0, 0, 48), 1.7, exact(), 12); t.sheet([[(3.1 * math.sin(b) ** .9 * math.cos(c), 3.4 * math.sin(b) ** .9 * math.sin(c), 52 + 4.9 * math.cos(b)) for c in np.arange(30) / 30 * TAU] for b in np.linspace(.01, 3.13, 20)], porcelain(), round_v=True, smooth=85); box(t, (0, -6.6, 8), (.3, .5, 32), cold(), .01, "glow")
        [box(t, (q * 1.2, -3.42, 51.6), (1.3, .3, .26), plain("#050607", .4), .02) for q in (-1, 1)]; t.tube([(8.4 * math.cos(b), 3.4, 51 + 8.4 * math.sin(b)) for b in np.linspace(-.35, math.pi + .35, 30)], .30, exact(), 6); [t.tube(curve([(q * 5.4, 0, 38), (q * 8.4, -1, 29), (q * 5.0, -7.6, 24), (q * 1.4, -8.6, 24)], 6), np.linspace(1.7, .9, 19), night(), 12) for q in (-1, 1)]
M["wind-up-guards"] = lambda t: (doorman(t, -11, 0, .15), doorman(t, 11, 2, -.15, .96), setattr(t, "held", None))
M["glass-displays"] = lambda t: (box(t, (0, 0, 0), (66, 26, 3), night(), .1), [at(t, (0, -8 + k * 5, 3), lambda k=k: (box(t, (0, 0, 0), (58, 1.4, 40), night(), .06), at(t, (0, -.72, 21), lambda: box(t, (0, 0, 0), (50, 32, .06), signs(up=2, every=3.4), .01), (0, -1, 0)) if k == 0 else None), (0, -.05, 1)) for k in range(4)], setattr(t, "held", None))
def screws(t): way.tub(t, 48, 36, 8, .5); g = random.Random(3); [at(t, (g.uniform(-19, 19), g.uniform(-13, 13), 4.4 + g.uniform(0, 2.4)), lambda: (prism(t, (0, 0, 0), (0, 0, 3), .42, night(), 8), prism(t, (0, 0, 3), (0, 0, 3.7), 1.0, exact("#8a9197", "#aab1b7"), 6)), (g.gauss(0, 1), g.gauss(0, 1), .4)) for _ in range(120)]; t.held = None
M["standard-screws"] = screws
# Explorer's things
def breather_(t): box(t, (0, 0, 1), (10, 5, 6.4), night(3.4, 2, .03, .6), .5); [box(t, (q * 5.6, .4, 1.6), (1.6, 3.6, 5.2), exact(), .15) for q in (-1, 1)]; [lit(t, (q * 6.45, .4, 2.4), (.05, .3, 3.4)) for q in (-1, 1)]; t.tube([(0, y, 4.2) for y in (-2.4, -4.4)], 1.9, rub(), 20, flat=.6); [t.tube(curve([(q * 6, 1.6, 4.4), (q * 8.6, 7, 4.6), (q * 4.4, 12.4, 4.6), (0, 13.6, 4.6)], 7), .34, night(), 6) for q in (-1, 1)]; t.held = ("palm",)
M["air-block"] = breather_
M["climb-plates"] = lambda t: ([at(t, (q * 8.4, 0, 0), lambda: (t.turned([[.05, 0], [7, 0], [7, 1.4], [6.4, 1.8], [.05, 1.8]], night(), 8, smooth=12), ring(t, 6.7, .10, cold(), (0, 0, 1.7), many=8, sides=5, skin="glow"), [box(t, (0, y, 1.6), (1.4, 1.4, 4.2), exact(), .1) for y in (-4.4, 4.4)], box(t, (0, 0, 5.0), (2.0, 11.4, 1.6), night(), .3))) for q in (-1, 1)], setattr(t, "held", None))
def press(t): f = lambda x, y: 1.6 - .024 * x * x; [t.sheet([[(x, y, f(x, y) + z) for y, z in ((-5.4, 0), (5.4, 0), (5.4, 1.4), (-5.4, 1.4))] for x in np.linspace(a, b, 9)], night(), round_v=True, smooth=30) for a, b in ((-10, -3.6), (-3.2, 3.2), (3.6, 10))]; [t.sheet([[(x, y, f(x, y) + .7) for y in (-5.2, 5.2)] for x in (a, a + .4)], cold(), "glow") for a in (-3.6, 3.2)]; [lit(t, (0, y, 3.0), (4.6, .18, .05)) for y in (-3, -1.5, 0, 1.5, 3)]; t.held = ("palm",)
M["skin-printer"] = press
def rainhood(t): t.sheet([[(r * math.cos(b), r * .86 * math.sin(b), z) for r, z in ((8.6, 0), (9.6, 0), (9.6, 1.6), (8.6, 1.6))] for b in np.linspace(-1.1, math.pi + 1.1, 24)], night(), round_v=True, smooth=25); [t.sheet([[((9.2 - 2.2 * u * u) * math.cos(b0 + v * .20), (8.0 - 2.4 * u * u) * math.sin(b0 + v * .20) + .8 * u, 1.4 + 19 * u) for v in (-1, 1)] + [((8.8 - 2.2 * u * u) * math.cos(b0 + v * .20), (7.6 - 2.4 * u * u) * math.sin(b0 + v * .20) + .8 * u, 1.4 + 19 * u) for v in (1, -1)] for u in np.linspace(0, 1, 8)], night(), round_v=True, smooth=20) for b0 in np.linspace(-.05, math.pi + .05, 7)]; t.tube([(9.65 * math.cos(b), 8.3 * math.sin(b), .8) for b in np.linspace(-1.1, math.pi + 1.1, 30)], .10, cold(), 5, "glow"); t.held = None
M["rain-hood"] = rainhood
def handskins(t): gloves(t, rub(), None, exact()); [[at(t, (q * 6.4, 0, 1.4), lambda: [box(t, (x, y, 1.3), (1.4, 1.6, .5), night(), .1) for x in (-3, -1, 1.1, 3.1) for y in (3.4, 6.2)] + [box(t, (0, -.6, 1.2), (5.6, 4.6, .6), night(), .15), lit(t, (0, -.6, 1.78), (.14, 3.6, .05)), box(t, (0, -7, 2.0), (5.4, 3.4, .5), night(), .12)], (0, 0, 1), q * -.18)] for q in (-1, 1)]; t.held = None
M["work-gloves"] = handskins
def furnace_suit(t): cloak(t, cloth("#24272b", "#34383d", 9, .8), night(), 12, 18, 2, exact()); [lit(t, (x, -11.5, 7.7), (.12, 5, .05)) for x in (-9, 9)]
M["heat-weave"] = furnace_suit
FINE = {"brush-of-the-sweeper", "last-raindrop", "bolt-9-000-000", "counting-frame", "plate-of-errors", "wrong-ruler", "perfect-cube", "clock-that-asked", "drawing-of-a-bird", "hand-that-waves"}
if __name__ == "__main__": every(M, FINE)
