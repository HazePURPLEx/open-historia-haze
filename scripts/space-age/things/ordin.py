# Open Historia — the things of the Ordin, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python ordin.py <folder> [names, as a pattern] [size of its pictures]. Bare grey metal, straight edges, thin cold light.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from kinds import _hay
from run import every
from hurn import _r

WHITE = dict(color="#f4fbff", edge="#9cc8e8", bright=2.4)
gr = lambda: metal("#6d7276", "#8d9296", "#d4d8da", "#1b1d1f", "#4c4a45", .12, .36, .1, .66)
lt = lambda: metal("#a4a9ac", "#c2c6c8", "#eef0f0", "#2a2c2e", "#6a6862", .08, .30, .06, .7)
dk = lambda: metal("#2c2f32", "#42464a", "#8c9195", "#0c0d0e", "#2e2c28", .15, .4, .15, .62)
pt = lambda: paint("#7f8588", "#959b9e", "#c4c8ca", .5, .5)
wh = lambda: paint("#c8ccce", "#dcdfe0", "#8f9598", .45, .5)
blk = lambda: plain("#0b0c0e", .1, 0., "#15171a")
rub = rubber
gsh = lambda: plain("#23262a", .8, 0., "#30343a")
gcl = lambda: cloth("#6a6e72", "#868a8e", 9)
M = {}


def sweeper(t): h = gr(); t.tube([(0, y, 2) for y in np.linspace(34, -20, 8)], 1.0, h, 14); t.tube([(0, 34, 2), (0, 37, 2)], 1.25, rub(), 16); box(t, (0, -21, .8), (9, 4, 2.6), pt(), .3); g = random.Random(3); [t.tube(curve([(x, -22.6 + y * .3, 1.2 + y), (x * 1.04 + g.uniform(-.2, .2), -26, 1.1 + y * .8), (x * 1.08 + g.uniform(-.5, .5), -29.6 + abs(x) * .5 + g.uniform(-.5, .5) - (0 if x < 1 else 1.4), .4 + y * .4)], 4), .16, dk(), 4, ends=False) for x in np.linspace(-4, 4, 26) for y in (0, .8, 1.6)]; t.held = ("bar", (0, 14, 2))
M["brush-of-the-sweeper"] = sweeper
M["last-raindrop"] = lambda t: (setattr(t, "glass", "#e4f0f6"), box(t, (0, 0, 1), (7, 7, 11), gr(), .3, "glass"), t.turned(curve([[.05, 9], [.75, 8.2], [1.1, 7.2], [.7, 6.0], [.2, 4.4], [.05, 3.6]], 5), plain("#a8d4ec", .02, 0., "#eaf8ff"), 26), box(t, (0, 0, 0), (8, 8, 1), gr(), .2), box(t, (0, -4.05, .3), (3.4, .1, .4), lt(), .02), setattr(t, "held", ("palm",)))
M["bolt-9-000-000"] = lambda t: (t.turned([[.05, 0], [1.6, 0], [1.75, .2], [1.75, 1.3], [1.6, 1.5], [.05, 1.5]], lt(), 6, smooth=20), t.turned([[.85, 1.5], [.9, 1.6], [.9, 3], *[[.92 - (.16 if k % 2 else 0), 3 + k * .16] for k in range(34)], [.7, 8.6], [.05, 8.7]], lt(), 28, smooth=50), None, setattr(t, "held", ("palm",)))


def abacus(t):
    s = gr()
    with t.moved(shift(0, 0, 13) @ turn("X", math.pi / 2 - .15)): [box(t, (q * 15, 0, -.8), (2, 24, 2), s, .25) for q in (-1, 1)]; [box(t, (0, q * 11.4, -.8), (30, 2, 2), s, .25) for q in (-1, 1)]; box(t, (0, 4, -.6), (28, .9, 1.4), s, .1); g = random.Random(3); [(rod(t, (-12 + k * 3, -11, 0), (-12 + k * 3, 11, 0), .18, lt(), 6), [at(t, (-12 + k * 3, y, 0), lambda: t.turned([[.2, -.62], [.9, -.4], [1.3, 0], [.9, .4], [.2, .62]], lt() if (k * 7 + j) % 11 else dk(), 18), (0, 1, 0)) for j, y in enumerate([5.8 + (2.6 if g.random() < .4 else 0)] + [-9.4 + m * 1.5 + (4.4 if m >= g.randint(1, 5) else 0) for m in range(5)])]) for k in range(9)]
    [box(t, (q * 13, 1.6, 0), (3, 11, 1.4), s, .2) for q in (-1, 1)]
M["counting-frame"] = abacus
M["plate-of-errors"] = lambda t: (t.plate([(-15, -20), (15, -20), (15, 20), (-15, 20)], 1.6, gr(), [flat(.8, 14, x, y) for x in (-13, 13) for y in (-18, 18)], .15), [[t.tube([(-11 + i * 1.7, 12 - k * 6, .85), (-10 + i * 1.7 + (.3 if (i * k) % 3 else -.4), 12 - k * 6 + (.9 if i % 2 else -.9), .85)], .22, dk(), 5) for i in range(13 - (k * 5) % 4)] for k in range(4)], box(t, (0, -12.4, .78), (22, .2, .1), lt(), .02), setattr(t, "held", ("page",)))
M["wrong-ruler"] = lambda t: (t.plate([(-16, -1.7), (16.1, -1.7), (16.1, 1.7), (-16, 1.7)], .34, lt(), [flat(.45, 14, 15, 0)], .05), [box(t, (-15.4 + k * .5, 1.7 - (1.2 if k % 10 == 0 else .8 if k % 5 == 0 else .5) / 2, .17), (.07, 1.2 if k % 10 == 0 else .8 if k % 5 == 0 else .5, .03), blk(), .01) for k in range(60)], setattr(t, "held", ("palm",)))
M["perfect-cube"] = lambda t: (box(t, (0, 0, 1.2), (9, 9, 9), metal("#8f9498", "#a8adb0", "#e8ecee", "#2a2c2e", "#6a6862", .02, .2, .0, .8), .06), t.turned([[.05, 0], [7, 0], [7.4, .4], [7, 1.2], [.05, 1.2]], blk(), 48), box(t, (0, -6.9, .4), (4, .3, .7), brass(.1), .04), setattr(t, "held", ("palm",)))


def clock(t):
    with t.moved(shift(0, 0, 17) @ turn("X", math.pi / 2)): t.turned([[.05, -3], [15.4, -3], [16, -2], [16, 1.6], [15.2, 2.2], [14.4, 1.6], [14.2, .6]], gr(), 72, smooth=30); t.turned([[.05, .6], [14.4, .6]], wh(), 64); [box(t, (12.6 * math.cos(a), 12.6 * math.sin(a), .6), (.5, .5, .3) if k % 5 else (1.1, 1.1, .4), blk(), .05) for k, a in enumerate(np.arange(60) / 60 * TAU)]; t.tube([(0, 0, 1.2), (.6, 11, 1.2)], [.5, .16], blk(), 8, flat=.5); t.tube([(0, 0, 1.2), (-.12, -2.6, 1.2)], .55, blk(), 8, flat=.5); t.turned([[.05, .6], [1.1, .6], [1.1, 1.8], [.05, 1.9]], gr(), 24)
    [box(t, (q * 9, 0, 0), (3, 6, 3), gr(), .3) for q in (-1, 1)]
M["clock-that-asked"] = clock


def bird_drawing(t): sheet_map(t, 22, 16, metal("#b4b8ba", "#d0d3d4", "#f4f5f5", "#4a4c4e", "#8a8a84", .05, .28, .05), [(blk(), .10, P, C) for P, C in (([(-.3 + .26 * math.cos(a), .02 + .3 * math.sin(a)) for a in np.linspace(0, TAU, 40)], True), ([(.12 + .11 * math.cos(a), .34 + .16 * math.sin(a)) for a in np.linspace(.3, 5.9, 28)], False), ([(.23, .36), (.36, .30), (.23, .24)], False), ([(-.55, 0), (-.86, .12), (-.84, -.1), (-.54, -.12)], False), ([(-.42, .1), (-.24, -.12), (-.06, .08)], False), ([(-.36, -.27), (-.36, -.52)], False), ([(-.22, -.27), (-.21, -.52)], False), ([(-.9, -.54), (.9, -.52)], False), ([(.13, .40), (.15, .40)], False))], .3, 4)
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
M["count-tag"] = lambda t: (t.plate([(-1.2, -2), (1.2, -2), (1.2, 1.6), (.8, 2), (-.8, 2), (-1.2, 1.6)], .24, lt(), [flat(.3, 12, 0, 1.4)], .05), [box(t, (-.75 + k * .5, -.4, .12), (.12, 1.5 if k != 2 else .9, .06), blk(), .01) for k in range(4)], t.tube([(1.1 * math.cos(a), 2.2 + 1.1 * math.sin(a), .1 + .1 * math.sin(a * 2)) for a in np.arange(26) / 26 * TAU], .08, gr(), 6, closed=True), setattr(t, "held", ("palm",)))
M["warm-cell"] = lambda t: (setattr(t, "glow", dict(color="#fff0d8", edge="#ffb060", bright=1.6)), t.turned([[.05, 0], [2.3, 0], [2.5, .2], [2.5, 1.4], [2.35, 1.6], [2.35, 7.4], [2.5, 7.6], [2.5, 8.8], [2.3, 9], [.9, 9], [.9, 9.6], [.05, 9.6]], gr(), 40, smooth=30), t.turned([[2.36, 4.2], [2.42, 4.25], [2.42, 4.75], [2.36, 4.8]], gr(), 40, "glow"), setattr(t, "held", ("palm",)))
M["guest-ration"] = lambda t: (box(t, (0, 0, 0), (6.4, 6.4, 1), wh(), .3), box(t, (0, 0, 1), (4.6, 4.6, 4.6), grains("#a8a498", "#c4c0b4", 6, .8), .35), at(t, (6, -3, 0), lambda: (box(t, (0, 0, 0), (1.5, 6.6, .3), lt(), .08), t.ball((0, -3.6, .3), 1.2, lt(), many=16, squash=(.9, 1.3, .3)))), setattr(t, "held", ("palm",)))
M["spare-finger"] = lambda t: ([(rod(t, (x, 0, .9), (x + l, 0, .9 + d), r, gr(), 12), t.ball((x, 0, .9), r * 1.12, dk(), many=14)) for x, l, r, d in ((-4, 3, .9, .3), (-.7, 2.4, .82, 0), (2.0, 1.8, .75, -.2))], t.ball((3.9, 0, .7), .76, gr(), many=14), at(t, (-4.6, 0, .9), lambda: t.turned([[.05, 0], [.6, 0], [.5, 1.2], [.05, 1.4]], lt(), 6, smooth=20), (-1, 0, 0)), box(t, (1, -3.4, 0), (7, 3, .06), paper("#e4e4e0", "#c8c8c4", "#22262a", .8, .5, 1), .02), setattr(t, "held", ("palm",)))
M["repair-foam"] = lambda t: (t.turned([[.05, .3], [3.1, .3], [3.3, 0], [3.4, .3], [3.3, .6], [3.3, 13], [3.4, 13.4], [2.8, 14.4], [1.2, 15], [1.2, 15.4], [.05, 15.4]], pt(), 44, smooth=40), t.turned([[3.31, 4], [3.36, 4.1], [3.36, 9.8], [3.31, 9.9]], wh(), 44), [box(t, (-1.4 + k * .9, -3.36, 6.4 + (k % 2) * .5), (.5, .1, 1.0), blk(), .02) for k in range(4)], t.turned([[.05, 15.2], [.7, 15.2], [.7, 16.2], [.05, 16.4]], wh(), 18), t.tube(curve([(.5, 0, 15.8), (2, 0, 15.9), (4.4, 0, 14.4)], 4), .22, wh(), 8), setattr(t, "held", ("stem", 7)))


def punched(t): g = random.Random(4); t.plate([(-4.2, -9), (4.2, -9), (4.2, 8.2), (3.4, 9), (-4.2, 9)], .16, paper("#c8ccca", "#b0b4b2"), [[(x - .3, y - .5), (x + .3, y - .5), (x + .3, y + .5), (x - .3, y + .5)] for x in np.arange(-3.4, 3.5, 1.1) for y in np.arange(-7.6, 7.8, 1.7) if g.random() < .42], .03); t.held = ("palm",)
M["punched-order"] = punched
M["dead-lens"] = lambda t: (at(t, (0, -4, 4.4), lambda: (t.turned([[.05, -3], [2.6, -3], [3, -2.4], [3, .6], [2.7, 1.2], [2.2, 1.2], [2.0, .5]], gr(), 36, smooth=30), t.turned(curve([[.02, .9], [1.2, .8], [2.1, .4]], 4), plain("#1c0a0c", .03, 0., "#4a1216"), 32), t.turned([[.02, .92], [.4, .9]], plain("#a8281c", .05), 14)), (0, -1, .15)), t.tube(curve([(0, -1, 4), (0, 2, 3.6), (0, 6, 1.4), (1, 10, .8)], 8), .8, dk(), 10), [ring(t, .86, .16, gr(), (0, y, z), (0, 1, -.35), 18, 6) for y, z in ((0, 3.9), (1.6, 3.7), (3.2, 3.1), (4.8, 2.2))], [t.tube(curve([(1, 10, .8), (1.5 + k * .8 - 1, 12, .6), (1 + (k - 1) * 1.6, 13.6, .2)], 4), .12, copper(.1) if k == 1 else rub(), 5) for k in range(3)], setattr(t, "held", ("palm",)))
M["silver-solder"] = lambda t: (at(t, (0, 0, 0), lambda: reel(t, 3.6, 3.4, pt(), silver())), setattr(t, "held", ("palm",)))
M["memory-slide"] = lambda t: (setattr(t, "glow", WHITE), box(t, (0, 0, 0), (8, 3.6, .3), blk(), .06), box(t, (-3.3, 0, 0), (1.4, 3.8, .5), lt(), .08), [box(t, (-1.8 + k * .62, 0, .29), (.2, 1.2 + 1.2 * abs(math.sin(k * 1.7)), .04), lt(), .01, "glow") for k in range(9)], setattr(t, "held", ("palm",)))
M["quiet-box"] = lambda t: (case(t, 11, 8, 4.6, dk(), gr(), gsh(), lambda z: (t.turned([[0.05, z], [2.6, z], [2.6, z + 1.2], [2.0, z + 1.6], [.6, z + .8], [.05, z + .8]], gr(), 36, smooth=35), [t.ball((x, y, z + .6), .8, gsh(), many=10) for x in (-4, 4) for y in (-2.4, 2.4)])), setattr(t, "held", ("palm",)))
M["magnet-soles"] = lambda t: [at(t, (q * 6, 0, .5), lambda: (t.plate(curve([(0, -13, 0), (4, -9, 0), (4.4, -3, 0), (3.2, 3, 0), (3.6, 9, 0), (0, 12, 0), (-3.4, 9, 0), (-2.8, 3, 0), (-4, -3, 0), (-3.6, -9, 0)], 5, True)[:, :2], 1.0, gr(), bevel=.2), [box(t, (0, y, .45), (4.6, 1.6, .3), dk(), .1) for y in (-8, -4.6, -1.2, 5, 8)], [t.tube(curve([(-4.2, y, .4), (-3.4, y, 3.4), (3.4, y, 3.4), (4.2, y, .4)], 6), .9, rub(), 6, flat=.2) for y in (-5, 6)], box(t, (4.2, -5, 1.2), (.8, 1.8, 1.4), lt(), .1))) for q in (-1, 1)] and None


def mender(t, x=0, y=0, a=0., k=1.): 
    with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(k, 4)): t.turned(curve([[.05, 6.4], [3.4, 5.8], [5.6, 3.8], [6, 2.4], [5.4, 1.8], [.05, 1.6]], 4), gr(), 44); t.tube([(0, y_, 6.5 - .05 * y_ * y_ * .9 - .004 * y_ ** 4 * .1) for y_ in np.linspace(-5.2, 5.6, 16)], .12, dk(), 5); at(t, (0, -5.8, 3.2), lambda: (t.turned([[.05, -.8], [1.9, -.8], [1.9, .6], [1.5, 1.0], [.05, 1.0]], dk(), 24), [t.ball((q * .8, .3, 1.0), .42, dk(), "glow", 12) for q in (-1, 1)]), (0, -1, .1)); [t.tube(curve([(q * 4.8, p, 2.4), (q * 8, p * 1.3, 3.4), (q * 8.8, p * 1.5, .2)], 5), np.linspace(.42, .2, 11), dk(), 7) for q in (-1, 1) for p in (-3.2, 0, 3.2)]; [t.tube(curve([(q * 1.4, -6.6, 2.4), (q * 2.6, -9, 2.6), (q * 1.2, -10.4, 1.6)], 5), np.linspace(.36, .12, 11), lt(), 7) for q in (-1, 1)]
M["repair-drone-egg"] = lambda t: (setattr(t, "glow", WHITE), mender(t), setattr(t, "held", ("palm",)))
M["rain-glass"] = lambda t: (setattr(t, "glass", "#dcecf4"), at(t, (0, -5, 1), lambda: (t.turned([[4.2, -.5], [4.9, -.5], [4.9, .5], [4.2, .5], [4.2, -.5]], gr(), 52, smooth=30), t.turned(curve([[.02, .7], [2.4, .5], [4.2, 0], [2.4, -.4], [.02, -.6]], 4), gr(), 44, "glass"))), (lambda g: [t.ball((g.uniform(-3, 3), -5 + g.uniform(-3, 3), 1.6), g.uniform(.14, .34), plain("#cfe4ee", .02, 0., "#ffffff"), many=8, squash=(1, 1.3, .5)) for _ in range(12)])(random.Random(3)), box(t, (0, 4.4, .4), (1.6, 9, 1.2), pt(), .2), setattr(t, "held", ("bar", (0, 6, 1))))
M["sleep-switch"] = lambda t: (box(t, (0, 0, 0), (5, 8, 1.2), gr(), .2), [t.ball((x * 1.9, y * 3.4, 1.2), .32, lt(), many=8, squash=(1, 1, .5)) for x in (-1, 1) for y in (-1, 1)], box(t, (0, 0, 1.1), (1.4, 4, .4), blk(), .08), t.tube([(0, .4, 1.2), (0, 1.4, 4.6)], .34, lt(), 10), t.ball((0, 1.5, 4.9), .75, plain("#a8281c", .3), many=16), at(t, (0, 0, 0), lambda: [rod(t, (x, y, 0), (x, y, -1.6), .24, copper(.1), 7) for x in (-1, 1) for y in (-1.6, 1.6)]), setattr(t, "held", ("palm",)))
M["override-key"] = lambda t: (setattr(t, "glow", WHITE), box(t, (0, 0, 0), (8.6, 5.4, .22), gr(), .05), box(t, (3.4, 0, .2), (.18, 4.4, .05), lt(), .01, "glow"), setattr(t, "held", ("palm",)))
M["customs-core"] = lambda t: (setattr(t, "glow", dict(color="#f4fff4", edge="#6ad08a", bright=2.2)), device(t, 9, 9, 5, dk(), lt(), (("bolt", -.75, -.75, .5, lt()), ("bolt", .75, -.75, .5, lt()), ("bolt", -.75, .75, .5, lt()), ("bolt", .75, .75, .5, lt())), t.glow), at(t, (0, 0, 5), lambda: (t.turned([[.05, 0], [2.7, 0], [2.7, .8], [2.2, 1.2]], gr(), 32), t.ball((0, 0, .5), 1.9, gr(), "glow", 22, (1, 1, .7)))), [t.tube(curve([(q * 4.5, p, 2.4), (q * 6.4, p * 1.4, 1.6), (q * 8 + p, p * 2.2, .3)], 5), .22, (copper(.1), rub(), lt())[k % 3], 6) for q in (-1, 1) for k, p in enumerate((-2, 0, 2))], setattr(t, "held", ("palm",)))


def surgeon(t):
    s = lt(); t.turned([[.05, 0], [2.4, 0], [2.6, .4], [2.6, 3], [2.0, 4], [1.5, 6]], gr(), 30, smooth=30); t.ball((0, 0, 7.4), 2.4, s, many=26, squash=(1, .6, 1)); [(lambda a, l: (t.tube(curve([(1.4 * math.sin(a), 0, 8.6), (3.4 * math.sin(a), -.6, 12), (4.4 * math.sin(a), -1.4, 12 + l * .5), (4.0 * math.sin(a), -2.4, 11 + l)], 6), np.linspace(.38, .12, 19), s, 8), t.tube([(4.0 * math.sin(a), -2.4, 11 + l), (3.9 * math.sin(a), -2.8, 12.4 + l)], [.12, .02], lt(), 6), [t.ball(tuple(p), .42, dk(), many=8) for p in curve([(1.4 * math.sin(a), 0, 8.6), (3.4 * math.sin(a), -.6, 12), (4.4 * math.sin(a), -1.4, 12 + l * .5)], 1)]))(a, l) for a, l in zip(np.linspace(-1.15, 1.15, 7), (3, 5, 6.2, 6.8, 6.2, 5, 3))]; t.held = ("stem", 3)
M["surgeon-hand"] = surgeon


def dish(t): n = 12; t.sheet([[(q * 15 * math.cos(a) * (1 - .06 * (1 - abs(math.cos(a * n / 2))) * q), q * 15 * math.sin(a) * (1 - .06 * (1 - abs(math.cos(a * n / 2))) * q), 14 + 5.4 * q * q) for a in np.arange(96) / 96 * TAU] for q in np.linspace(.05, 1, 12)], metal("#b4b8ba", "#d0d3d4", "#f4f5f5", "#4a4c4e", "#8a8a84", .05, .25, .05), round_v=True, smooth=80, flip=True); t.sheet([[(q * 15 * math.cos(a) * (1 - .06 * (1 - abs(math.cos(a * n / 2))) * q), q * 15 * math.sin(a) * (1 - .06 * (1 - abs(math.cos(a * n / 2))) * q), 13.85 + 5.4 * q * q) for a in np.arange(96) / 96 * TAU] for q in np.linspace(.05, 1, 12)], gr(), round_v=True, smooth=80); [t.tube([(q * 15 * math.cos(a), q * 15 * math.sin(a), 13.7 + 5.4 * q * q) for q in np.linspace(.05, 1, 8)], .22, dk(), 6) for a in np.arange(n) / n * TAU]; [rod(t, (9 * math.cos(a), 9 * math.sin(a), 16), (0, 0, 24), .18, gr(), 6) for a in np.arange(3) / 3 * TAU]; t.ball((0, 0, 24), 1.0, dk(), many=16); t.tube([(0, 0, 14), (0, 0, 6)], 1.1, gr(), 14); [t.tube([(0, 0, 7), (9 * math.cos(a), 9 * math.sin(a), 0)], .5, gr(), 8) for a in np.arange(3) / 3 * TAU + .5]; t.held = ("stem", 9)
M["far-ear-dish"] = dish
M["small-reactor"] = lambda t: (setattr(t, "glow", dict(color="#ffffff", edge="#bfe4ff", bright=4.0)), t.ball((0, 0, 15), 11, gr(), many=56), [ring(t, 11.1, .7, dk(), (0, 0, 15), n, 72, 9) for n in ((0, 0, 1), (1, 0, 0), (0, 1, 0))], at(t, (6.3, -6.3, 21.4), lambda: (t.turned([[.05, -.6], [1.9, -.6], [1.9, .6], [1.4, .9], [.5, .9], [.4, .4]], dk(), 26, smooth=30), t.ball((0, 0, .5), .42, gr(), "glow", 10)), (.6, -.6, .55)), t.turned([[.05, 0], [9, 0], [9.6, .8], [8, 2.6], [6.6, 5.6]], dk(), 44, smooth=35), rivets(t, [(11.3 * math.cos(a) * math.cos(b), 11.3 * math.sin(a) * math.cos(b), 15 + 11.3 * math.sin(b)) for a in np.arange(8) / 8 * TAU + .39 for b in (-.7, .7)], .6, lt()))
M["first-word"] = lambda t: (t.turned([[.05, 0], [2.6, 0], [2.7, .3], [2.4, .8], [2.4, 10], [2.7, 10.5], [2.6, 10.8], [.05, 10.8]], dk(), 40, smooth=35), [ring(t, 2.44, .05, lt() if k % 3 else copper(.1), (0, 0, 1.2 + k * .34), many=40, sides=5) for k in range(26)], t.turned([[.05, 10.8], [.5, 10.8], [.5, 11.8], [.05, 11.8]], lt(), 14), setattr(t, "held", ("palm",)))
# Trade
M["steel-plates"] = lambda t: (slabs(t, 70, 46, 1.4, gr(), 14, dk(), 1, gap=.6, rot=.0), [t.tube(curve([(x, -23.6, 1), (x, -23.6, 21), (x, 0, 21.8), (x, 23.6, 21), (x, 23.6, 1)], 5), .7, lt(), 5, flat=.2) for x in (-20, 20)])


def bearings(t):
    case(t, 44, 30, 7, pt(), lt(), gsh(), lambda z: [at(t, (x, y, z), lambda r=r: (t.turned([[r * .74, 0], [r, 0], [r, r * .5], [r * .74, r * .5], [r * .74, 0]], lt(), 44, smooth=30), t.turned([[r * .3, 0], [r * .5, 0], [r * .5, r * .5], [r * .3, r * .5], [r * .3, 0]], lt(), 36, smooth=30), [t.ball((r * .62 * math.cos(a), r * .62 * math.sin(a), r * .3), r * .135, metal("#c4c8ca", "#dcdfe0", "#ffffff", "#5a5c5e", "#8a8a84", 0., .08, 0.), many=14) for a in np.arange(10) / 10 * TAU])) for x, y, r in ((-14, 6, 6), (0, 6, 6), (14, 6, 6), (-15, -7, 4.4), (-5, -7, 4.4), (5, -7, 4.4), (15, -7, 4.4))])
M["bearings"] = bearings
M["white-lamps"] = lambda t: (setattr(t, "glow", WHITE), crate(t, 74, 26, 12, pt(), lt(), 2, .4), [at(t, (0, -8 + (k % 5) * 4, 5 + (k // 5) * 4), lambda k=k: (box(t, (0, 0, 0), (66, 2.6, 1.6), gr(), .2), box(t, (0, 0, 1.55), (62, 1.2, .4), wh(), .08, "glow" if k > 6 else "solid"))) for k in range(10)])
M["clean-rooms"] = lambda t: bales(t, lambda k: (folded(t, 30, 36, 9, cloth("#e4e6e6", "#fbfcfc", 9), 6, k + 1), [box(t, (0, 0, 9.0), (3, 36.4, .15), plain("#a8b4bc", .1), .02)]), 30, 36, 9, 2, 3, lt())


def arm(t, x, y, a, bend=.7):
    with t.moved(shift(x, y, 0) @ turn("Z", a)):
        g, d = gr(), dk(); t.turned([[.05, 0], [6, 0], [6.4, .8], [6, 3], [4.4, 4], [4.4, 6]], g, 40, smooth=30); t.ball((0, 0, 9), 4.4, d, many=26); rod(t, (0, 0, 9), (0, -2, 27), 2.7, g, 18); [rod(t, (q * 2.6, 1, 12), (q * 2.2, -1, 25), .5, lt(), 8) for q in (-1, 1)]; t.ball((0, -2, 28), 3.6, d, many=24); rod(t, (0, -2, 28), (0, -20, 28 + 6 * bend), 2.2, g, 16); t.ball((0, -21, 28.4 + 6 * bend), 2.6, d, many=20); [t.tube(curve([(q * 1.4, -22, 28.4 + 6 * bend), (q * 3.4, -26, 27 + 6 * bend), (q * 1.4, -30, 23.6 + 6 * bend)], 5), np.linspace(.9, .4, 11), lt(), 9) for q in (-1, 0, 1)]; ring(t, 2.8, .3, plain("#d8a02c", .4), (0, -1.4, 21), (0, -.11, 1), 30, 7)
M["servo-arms"] = lambda t: (arm(t, -16, 8, .2), arm(t, 16, 6, -.3, .1), box(t, (0, 2, -2), (56, 34, 2), pt(), .4))
M["rain-water"] = lambda t: (setattr(t, "glass", "#e4f2f8"), [at(t, (x, y, 0), lambda: (bottle(t, [[8.4, 0], [9, .8], [9, 28], [7, 31], [3.2, 32], [3.2, 35]], lt(), .3, 44, smooth=40), t.turned([[.02, .5], [8.5, .9], [8.5, 25], [.02, 25.1]], plain("#d4eaf4", .02, 0., "#f4fcff"), 36), t.turned([[.05, 34], [3.8, 34], [3.8, 37], [.05, 37]], pt(), 28, smooth=30), box(t, (0, -9.1, 12), (6, .2, 6), wh(), .04))) for x, y in ((-20, 0), (0, 3), (20, 0))], box(t, (0, 1, -2), (62, 26, 2), pt(), .3))
M["optic-fibre"] = lambda t: (setattr(t, "glow", WHITE), [at(t, (x, y, 0), lambda: reel(t, 13, 14, pt(), plain("#d8e4ea", .06, 0., "#f4faff"), None)) for x, y in ((-15, 4), (15, 0))], (lambda g: [(lambda a, l: (t.tube(curve([(-26, -12, .4), (-28 + 3 * math.cos(a), -20, 1.6 + math.sin(a) * 1.4), (-28 + l * math.cos(a), -28 + g.uniform(-2, 2), 1 + abs(math.sin(a)) * l * .8)], 5), .08, plain("#d8e4ea", .06), 4, ends=False), t.ball((-28 + l * math.cos(a), -28 + g.uniform(-.1, .1), 1 + abs(math.sin(a)) * l * .8), .22, lt(), "glow", 6)))(g.uniform(0, TAU), g.uniform(2, 7)) for _ in range(28)])(random.Random(3)))
def counter(t): device(t, 30, 24, 9, pt(), lt(), (("screen", 0, .55, 9, lt()),), WHITE, .8); [at(t, (-10 + (k % 6) * 4, -8.4 + (k // 6) * 3.6, 9), lambda: t.turned([[.05, 0], [1.3, 0], [1.2, .9], [.05, 1.0]], wh() if k % 7 else plain("#a8281c", .4), 18)) for k in range(18)]; at(t, (17, 2, 5), lambda: (rod(t, (-2, 0, 0), (1, 0, 0), .7, lt()), rod(t, (1, 0, 0), (1, -5, 3), .5, lt()), t.ball((1, -5, 3), 1.2, blk(), many=14)))
M["counting-machines"] = counter
M["spare-parts-mixed"] = lambda t: crate_of(t, 58, 42, 20, pt(), lt(), lambda k, p, g: at(t, p, lambda: [lambda: (t.turned([[1.4, 0], [3.4, 0], [3.4, 1.6], [1.4, 1.6], [1.4, 0]], lt(), 24, smooth=30)), lambda: rod(t, (-5, 0, 0), (5, 0, 0), 1.1, gr()), lambda: (box(t, (0, 0, 0), (7, 5, 1), dk(), .1)), lambda: t.turned([[.05, 0], [2.4, 0], [2.4, 3], [1.2, 4], [1.2, 6], [.05, 6]], copper(.2), 20, smooth=30), lambda: t.plate([((3.4 + .7 * (j % 2)) * math.cos(TAU * j / 24), (3.4 + .7 * (j % 2)) * math.sin(TAU * j / 24)) for j in range(24)], 1.2, gr(), [flat(1, 14)], .1), lambda: t.ball((0, 0, 1), 2, dk(), many=16)][k % 6](), (g.gauss(0, 1), g.gauss(0, 1), .8), g.uniform(0, 6)), 4, None, .55, 46, 10)


def silence(t): n = 9; [at(t, (0, y, 0), lambda: (box(t, (0, 0, 0), (52, 2, 44), pt(), .2), [t.sheet([[(x + dx * 2.9, -1.0 - h, z + dz * 2.9) for dx, dz in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for h, k_ in ((0, 1),)] + [[(x, -4.2, z)] * 4], gsh(), round_v=True, smooth=15) for x in np.arange(-21, 22, 6) for z in np.arange(4, 42, 6)] if y < -5 else None)) for y in (-8, -2, 4, 10)]
M["silence-panels"] = silence
M["steel-wool"] = lambda t: ((lambda g: [at(t, p, lambda: [t.tube(curve([tuple(np.array([g.gauss(0, 1), g.gauss(0, 1), g.gauss(0, .8)]) * r * .55) for _ in range(6)], 5, True), .10 + .02 * r / 7, gr(), 4, closed=True) for _ in range(34)] + [lump(t, (0, 0, 0), r * .82, 3, _woolly(), (1.1, 1, .85), .2, 22)]) for p, r in (((-11, 0, 8), 9), ((9, 4, 8), 9), ((1, -12, 7), 8), ((0, 1, 20), 8))])(random.Random(2)))
def _woolly(): s = Stuff("steelwool"); n = s.noise(6, 8, .8, bent=2.); c = s.mix(s.step(n, .35, .65), "#2a2c2e", "#a0a5a8"); return s.done(c, .5, .8, n, .4)
M["seed-crystals"] = lambda t: (setattr(t, "glass", "#e4f4fa"), case(t, 44, 24, 6, pt(), lt(), gsh(), lambda z: [at(t, (0, -7.6 + k * 3.1, z + .4), lambda k=k: (t.tube([(-17, 0, 1), (17, 0, 1)], 1.2, lt(), 6, "glass", smooth=15), [t.tube([(q * 17, 0, 1), (q * 18.4, 0, 1)], 1.3, lt(), 12) for q in (-1, 1)])) for k in range(6)]))
M["work-gloves"] = lambda t: [at(t, (x, y, z), lambda: gloves(t, gcl(), None, dk())) for x, y, z in ((0, 0, 0),)] and None
M["maps-exact"] = lambda t: (box(t, (0, 0, 0), (46, 34, 1.4), pt(), .2), [at(t, (0, 0, 1.4 + k * .5), lambda: box(t, (0, 0, 0), (43, 31, .4), paper("#dfe2e2", "#c8cccc"), .03), (0, 0, 1), (k - 5) * .006) for k in range(10)], [t.tube([(x * 20, y * 14 , 6.5) for x, y in land(u, v, r, s, 70)], .10, dk(), 4, closed=True) for u, v, r, s in ((-.3, .1, .5, 2), (-.3, .1, .38, 2), (-.3, .1, .26, 2), (.5, -.3, .3, 5), (.5, -.3, .2, 5))], [rod(t, (x, -15, 6.45), (x, 15, 6.45), .04, gr(), 4) for x in np.arange(-20, 21, 5)], [rod(t, (-21, y, 6.45), (21, y, 6.45), .04, gr(), 4) for y in np.arange(-15, 16, 5)])
M["alloy-ingots"] = lambda t: bars(t, 54, 40, 6, metal("#8a949c", "#aab4bc", "#f0f6fa", "#22282c", "#5a6064", .05, .16, .04), 4, 3)


def doorman(t, x, y, a):
    with t.moved(shift(x, y, 0) @ turn("Z", a)): t.turned([[.05, 0], [8, 0], [8.6, 1], [8, 3], [5.6, 4]], dk(), 36, smooth=35); t.turned(curve([[5.4, 4], [7.4, 10], [8.4, 24], [7.4, 34], [4, 37]], 4), pt(), 40); t.turned(curve([[2.6, 37], [2.6, 39], [5.2, 40.4], [6, 45], [4.6, 50], [.05, 51.6]], 4), gr(), 36); at(t, (0, -5.4, 45.4), lambda: t.turned([[.05, 0], [1.9, 0], [1.9, .6], [1.3, .8]], dk(), 22), (0, -1, 0)); t.ball((0, -6.0, 45.4), 1.1, gr(), "glow", 14); [(t.ball((q * 8.2, 0, 31), 2.4, dk(), many=18), t.tube(curve([(q * 8.4, 0, 31), (q * 11, -2, 24), (q * 7.6, -8.4, 20)], 6), np.linspace(1.6, 1.1, 13), gr(), 12), t.ball((q * 7.4, -8.8, 19.8), 1.6, lt(), many=14)) for q in (-1, 1)]; box(t, (0, -8.4, 25), (3, .5, 4), lt(), .1); t.tube([(0, -8.3, z) for z in (12, 21)], .3, lt(), 6)
M["wind-up-guards"] = lambda t: (setattr(t, "glow", WHITE), doorman(t, -13, 0, .2), doorman(t, 13, 3, -.2))
M["lubricant"] = lambda t: ([at(t, (x, y, 0), lambda: drum(t, 13, 36, pt(), lt(), None, wh())) for x, y in ((-14, 0), (14, 2), (0, -23))], at(t, (0, -23, 35.4), lambda: (t.tube(curve([(5, 0, 0), (5, 0, 6), (5, -6, 9), (5, -15, 7)], 6), 1.0, lt(), 10), t.ball((5, 0, 6.4), 1.7, dk(), many=16))))
M["glass-displays"] = lambda t: (setattr(t, "glow", WHITE), box(t, (0, 0, 0), (66, 26, 4), pt(), .5), [at(t, (0, -7 + k * 5, 4), lambda k=k: (box(t, (0, 0, 0), (58, 1.8, 38), blk(), .2), k == 0 and [box(t, (-18 + i * 1.0 + l * .5, -1.0, 28 - i * 5), (22 - i * 4, .2, 1.4), lt(), .05, "glow") for i in range(4) for l in (0,)]), (0, -.06, 1)) for k in range(4)])
M["order-books"] = lambda t: [at(t, (x, y, z), lambda k=k: book(t, 20, 28, 4.4, pt(), paper("#dfe2e2", "#c0c4c4"), None), (0, 0, 1), a) for k, (x, y, z, a) in enumerate(((-12, 0, 0, 0), (-12, 0, 4.6, .03), (-12, 0, 9.2, -.03), (12, 0, 0, .02), (12, 0, 4.6, -.02), (12, 0, 9.2, .02)))] and None
M["standard-screws"] = lambda t: ([at(t, (-15 + (k % 3) * 15, -8 + (k // 3) * 16, 0), lambda k=k: (pot(t, [[6, 0], [6.6, .6], [6.8, 8]], pt(), 6, thick=.4), heap(t, (0, 0, 5.4), 9.6, 9.6, 3, 30, lambda j, p, g: at(t, p, lambda: (t.turned([[.05, 3], [.95, 3], [.95, 3.5], [.5, 3.7], [.05, 3.7]], lt(), 10, smooth=30), t.turned([[.05, 0], [.3, .5], [.42, 1], [.42, 3]], lt(), 8)), (g.gauss(0, 1), g.gauss(0, 1), .5)), k + 1))) for k in range(6)])
# Explorer's things
M["wall-lamp-grey"] = lambda t: (setattr(t, "glow", WHITE), box(t, (0, 0, 0), (2.8, 18, 2.2), gr(), .35), box(t, (0, -4.6, 2.1), (1.5, 7.4, .4), lt(), .1, "glow"), [box(t, (0, 2 + k * 1.1, 2.1), (2.2, .4, .3), rub(), .05) for k in range(6)], setattr(t, "held", ("bar", (0, 4, 1.1))))
M["air-block"] = lambda t: (box(t, (0, 0, 1), (9, 6, 6), gr(), .6), [box(t, (q * 4.4, 0, 2.2), (.5, 4, .3 + .0), dk(), .05) for q in (-1, 1)], [box(t, (-3 + k * 1.2, 0, 6.9), (.5, 4.2, .3), dk(), .05) for k in range(6)], t.tube(curve([(0, -3, 3.6), (0, -5, 3.8), (0, -6.6, 4.2)], 4), np.linspace(1.6, 1.2, 9), rub(), 16, flat=.6), t.tube(curve([(-4.5, 1, 4), (-7, 5, 4), (0, 10, 3), (7, 5, 4), (4.5, 1, 4)], 8), .8, rub(), 6, flat=.2), setattr(t, "held", ("palm",)))
M["climb-plates"] = lambda t: [at(t, (q * 7.6, 0, 0), lambda: (box(t, (0, 0, 0), (12, 15, 1.2), gr(), .3), [at(t, (x, y, 0), lambda: t.turned([[.05, 0], [2.0, 0], [2.2, -.9], [1.8, -.5], [.05, -.3]], rub(), 22)) for x in (-3, 3) for y in (-4.4, 0, 4.4)], t.tube(curve([(0, -6, 1), (0, -5.4, 4), (0, 0, 4.8), (0, 5.4, 4), (0, 6, 1)], 6), .9, rub(), 12))) for q in (-1, 1)] and None
M["wall-reader"] = lambda t: (device(t, 14, 20, 2.6, pt(), lt(), (("screen", 0, .28, 5.4, lt()), ("knob", -.5, -.6, 1.3, dk()), ("knob", .5, -.6, 1.3, dk())), WHITE), setattr(t, "held", ("palm",)))
M["yard-plan"] = lambda t: sheet_map(t, 22, 22, metal("#a4a9ac", "#c2c6c8", "#eef0f0", "#3a3c3e", "#6a6862", .05, .3, .05), [(blk(), .06, [(x - .025, y - .025), (x + .025, y - .025), (x + .025, y + .025), (x - .025, y + .025)], True) for x in np.linspace(-.8, .8, 11) for y in np.linspace(-.8, .55, 9)] + [(blk(), .08, [(-.9, .7), (.9, .7), (.9, -.9), (-.9, -.9)], True)], .1, 2)
M["patient-key"] = lambda t: (device(t, 9, 13, 3.4, dk(), lt(), (("screen", 0, .5, 3, lt()), ("knob", 0, -.45, 1.7, lt())), WHITE), t.tube(curve([(0, -6.5, 1.8), (0, -8.6, 1.8), (1.4, -11, 1.0), (4, -12.4, .4), (7, -11.4, .3)], 8), .2, copper(.1), 6), setattr(t, "held", ("palm",)))
M["skin-printer"] = lambda t: (setattr(t, "glow", dict(color="#f4fff8", edge="#7ae0b0", bright=1.8)), box(t, (0, 0, .4), (12, 9, 2), wh(), .7), box(t, (0, 0, 2.2), (8, 5, .7), gr(), .2), [box(t, (-2.4 + k * 1.6, 0, 2.85), (.5, 3.4, .15), lt(), .03, "glow") for k in range(4)], [t.sheet([[(q * (6 + u * 7), y, 1.4 - .9 * u + .3 * math.sin(u * 5)) for y in (-2.4, 0, 2.4)] for u in np.linspace(0, 1, 9)], gcl(), smooth=80) for q in (-1, 1)], setattr(t, "held", ("palm",)))
M["ration-cubes"] = lambda t: (case(t, 15, 9, 3.4, pt(), lt(), None, lambda z: [box(t, (-5.4 + (k % 7) * 1.8, -1.6 + (k // 7) * 2.6, z), (1.5, 1.5, 1.5), grains("#a8a498", "#c4c0b4", 6, .8), .15) for k in range(14)]), setattr(t, "held", ("palm",)))


def hood(t): s = plain("#7c8488", .3, 0., "#949ca0"); L = [[((9.4 - 1.4 * u) * math.sin(a), -8.6 * math.cos(a) * .55 * (1 if abs(a) < 1.6 else 1) + 4 * u + 6.0 * u * (1 - u), 3 + 15 * math.cos(a * .62) * (1 - .16 * u * u) - 3 * u) for a in np.linspace(-2.3, 2.3, 44)] for u in np.linspace(0, 1, 14)]; t.sheet(L, s, smooth=85); t.sheet([[(x * .97, y + .15, z * .985) for x, y, z in r] for r in L], gcl(), smooth=85, flip=True); t.tube(L[0], .5, lt(), 8); t.sheet([[(p[0] * k, 6 + (p[1] - 6) * k, p[2] if k == 1 else 9 + (p[2] - 9) * k) for p in L[-1]] for k in (1, .6, .05)], s, smooth=85); t.tube([(9.4 * math.cos(a), 1 + 6.4 * math.sin(a), 1.6) for a in np.linspace(-.2, math.pi + .2, 36)], 1.3, s, 9); t.held = ("palm",)
M["rain-hood"] = hood
M["heat-weave"] = lambda t: cloak(t, scales("#6a6e72", "#8c9094", 1.2, .45), lt(), 12, 18, 2, lt())
FINE = {"brush-of-the-sweeper", "last-raindrop", "bolt-9-000-000", "counting-frame", "plate-of-errors", "wrong-ruler", "perfect-cube", "clock-that-asked", "drawing-of-a-bird", "hand-that-waves"}
if __name__ == "__main__": every(M, FINE)
