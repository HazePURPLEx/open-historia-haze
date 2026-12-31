# Open Historia — the things of the violet Liss, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python violet.py <folder> [names, as a pattern] [size of its pictures]. Midnight blue and violet, black glass, silver, neon.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from kinds import _hay
from run import every
from lights import *
from ways import wear

wear("violet", globals())

NEON = dict(color="#ecd8ff", edge="#8a2cff", bright=2.2)
COLD = dict(color="#e0dcff", edge="#5a4cff", bright=2.0)
bk = lambda: dusk(bright=.7)
lac = dusk
si = silver
mid = lambda: cloth("#141a3a", "#26305c", 8, .6, .5)
vio = lambda: cloth("#3a2468", "#5a3a98", 8, .6, .5)
raven = dusk
blkw = dusk
lea = lambda: leather("#1a181e", "#0d0c10")
vst = moonsilver
amy = lambda: crystal("#4a1f94", "#9a5cf0", .06)
M = {}


M["polished-tear"] = lambda t: (t.turned(curve([[.05, 0], [1.0, .3], [1.35, 1.2], [.9, 2.6], [.3, 3.8], [.12, 4.4]], 5), bk(), 30), ring(t, .3, .08, si(), (0, 0, 4.7), (0, 1, 0), 18, 6), beads_chain(t, si(), curve([(0, 0, 5), (3, 2, 2.4), (6, 5, .3), (1, 8, .2), (-5, 5, .2), (-3, 1.6, 2.4), (0, 0, 5)], 10), .2), setattr(t, "held", ("palm",)))
def beads_chain(t, s, path, r): d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); n = int(d[-1] / (r * 2.6)); [t.tube([tuple(np.array([np.interp(d[-1] * (k + .5) / n, d, path[:, j]) for j in range(3)]) + (np.array([math.cos(b), math.sin(b), 0]) if k % 2 else np.array([math.cos(b), 0, math.sin(b)])) * r * 1.5) for b in np.arange(10) / 10 * TAU], r * .32, s, 5, closed=True) for k in range(n)]


def lightning(t, s, a, b, r, seed, split=3, skin="glow"):
    g = random.Random(seed); a, b = np.array(a, float), np.array(b, float); n = 9; d = np.linalg.norm(b - a); P = [a + (b - a) * k / n + (np.array([g.gauss(0, 1), g.gauss(0, 1), g.gauss(0, .5)]) * d * .07 if 0 < k < n else 0) for k in range(n + 1)]; t.tube(P, np.linspace(r, r * .5, n + 1), s, 5, skin)
    if split: [lightning(t, s, P[k], P[k] + np.array([g.gauss(0, 1), g.gauss(0, 1), g.gauss(.2, .6)]) * d * .22, r * .55, seed + k, split - 2 if split > 2 else 0, skin) for k in g.sample(range(2, n), split)]
M["storm-bottle"] = lambda t: (setattr(t, "glow", dict(color="#f0e4ff", edge="#a05cff", bright=3.4)), setattr(t, "glass", "#cbb8f0"), bottle(t, curve([[4.4, 0], [5.2, .6], [5.4, 6], [4.6, 11], [1.8, 14], [1.6, 17], [2.1, 17.6]], 5), si(), .26, 48), lightning(t, si(), (0, 0, 1.2), (.4, 0, 14), .2, 4, 4), lightning(t, si(), (1.4, 1, 1), (-2, .6, 11), .13, 8, 3), at(t, (0, 0, 16.6), lambda: cork(t, (0, 0, 0), 1.6, 3.2, wood("#8a6a44", "#b08e62", 2))), ring(t, 1.75, .14, cord(), (0, 0, 15.6), many=26, sides=5), setattr(t, "held", ("palm",)))
M["captains-blindfold"] = lambda t: ([t.sheet([[(x, y * (3.6 if abs(x) < 7 else 2.2) + 2.2 * math.sin(x * .22), .4 + 1.1 * math.exp(-(x / 7) ** 2) + .35 * math.sin(y * 5 + x * .5) + o) for y in np.linspace(-1, 1, 14)] for x in np.linspace(-24, 24, 60)], cloth("#7a7c88", "#a4a6b2", 9, .5, .7), smooth=85, flip=o == 0) for o in (0, .1)], heap(t, (0, 0, 1.6), 12, 5, .1, 40, lambda k, p, g: t.ball(p, .10, plain("#ffffff", .5), many=6), 3), setattr(t, "held", ("bar", (-14, 0, .8))))


M["two-handed-ring"] = lambda t: (at(t, (-3.4, 0, 0), lambda: finger_ring(t, si(), amy(), 1.0, "gem")), at(t, (3.4, .4, 0), lambda: finger_ring(t, vst(), stone("#101018", "#26263a"), 1.05, "gem")), beads_chain(t, si(), curve([(-3.4, .2, .3), (-2, -2.4, .15), (0, -3, .15), (1, -1.6, .15), (2.4, -2, .15), (3.4, .5, .3)], 12), .10), setattr(t, "held", ("palm",)))


def game(t):
    b, s = bk(), si(); box(t, (0, 0, 0), (34, 34, 2.4), blkw(), .4); [box(t, (-13.1 + 3.75 * i, -13.1 + 3.75 * j, 2.4), (3.6, 3.6, .3), b if (i + j) % 2 else metal("#8f9098", "#b8b8c0", "#f0f0f4", "#2a2a30", "#55555c", .1, .3), .05) for i in range(8) for j in range(8)]; g = random.Random(6); used = set()
    for k in range(17):
        i, j = g.randrange(8), g.randrange(8)
        if (i, j) in used: continue
        used.add((i, j)); m = b if k % 2 else s; h = (2.6, 3.4, 4.6, 5.6)[g.randrange(4)]; at(t, (-13.1 + 3.75 * i, -13.1 + 3.75 * j, 2.7), lambda: (t.turned(curve([[.05, 0], [1.2, 0], [1.25, .3], [.6, .8], [.45, h * .6], [.8, h * .7], [.4, h * .8], [.7, h * .92], [.05, h]], 3), m, 20), t.ball((0, 0, h + .2), .35, amy() if h > 5 else m, many=10)))
    [t.ball((x * 15.6, y * 15.6, 2.4), .8, s, many=12) for x in (-1, 1) for y in (-1, 1)]
M["wolf-collar"] = lambda t: (t.sheet([[((8.4 + .3 * q) * math.cos(a), (7.4 + .3 * q) * math.sin(a), 1.8 + z) for q, z in ((0, -1.6), (1, -1.6), (1, 1.6), (0, 1.6))] for a in np.linspace(-1.2, TAU - 1.75, 60)], lea(), round_v=True, smooth=40), [at(t, (8.8 * math.cos(a), 7.8 * math.sin(a), 1.8), lambda: t.turned([[.05, 0], [.75, 0], [.6, .5], [.05, 1.6]], si(), 14), (math.cos(a), math.sin(a), 0)) for a in np.linspace(-.9, TAU - 2, 13)], [lump(t, (8.6 * math.cos(a), 7.6 * math.sin(a), 1.8 + z), .8, k, lea(), (.6, 1, .8), .5, 12, facets=4, smooth=20) for k, (a, z) in enumerate(((-1.22, -.8), (-1.25, .5), (TAU - 1.74, -.6), (TAU - 1.7, .8)))], ring(t, 1.5, .3, si(), (0, 8.6, .6), (0, .5, 1), 28, 8), setattr(t, "held", ("hung", (0, 7.6, 1.8))))
# Loot
M["neon-thread"] = lambda t: (setattr(t, "glow", NEON), t.turned([[.05, 0], [2.6, 0], [2.7, .3], [1.7, .7], [1.7, 5.3], [2.7, 5.7], [2.6, 6], [.05, 6]], bk(), 30), t.turned([[1.7, .9], *[[2.1 + (.08 if k % 2 else 0), .9 + k * .17] for k in range(25)], [1.7, 5.1]], si(), 34, "glow", smooth=80), t.tube(curve([(2.1, 0, 3), (4.4, -1, 1.4), (6, -3.6, .15), (3, -5.4, .15), (-1, -4, .15), (-3.6, -5.6, .15)], 9), .10, si(), 5, "glow"), setattr(t, "held", ("palm",)))
M["black-coffee"] = lambda t: (tin(t, 3.6, 1.8, lac(), None, si(), None), at(t, (5, -3, 0), lambda: heap(t, (0, 0, .5), 4.4, 3.4, .8, 9, lambda k, p, g: t.ball(p, .58, plain("#0e0907", .25, 0., "#2a1a12"), many=14, squash=(1, 1, .8)), 3)), setattr(t, "held", ("palm",)))
M["cracked-visor"] = lambda t: (t.sheet([[((10 - .5 * o) * math.sin(a) * (1 - .06 * v * v), -(10 - .5 * o) * math.cos(a) * .9 + 5, 5 + v * (3.6 - 1.0 * abs(math.sin(a)) ** 3)) for v in (np.linspace(-1, 1, 12))] for a in np.linspace(-1.45, 1.45, 46) for o in (0,)], bk(), smooth=85), t.sheet([[((9.5) * math.sin(a) * (1 - .06 * v * v), -(9.5) * math.cos(a) * .9 + 5, 5 + v * (3.6 - 1.0 * abs(math.sin(a)) ** 3)) for v in np.linspace(-1, 1, 12)] for a in np.linspace(-1.45, 1.45, 46)], bk(), smooth=85, flip=True), t.tube([(9.8 * math.sin(a), -9.8 * math.cos(a) * .9 + 5, 5 + (3.6 - 1.0 * abs(math.sin(a)) ** 3)) for a in np.linspace(-1.45, 1.45, 46)] + [(9.8 * math.sin(a), -9.8 * math.cos(a) * .9 + 5, 5 - (3.6 - 1.0 * abs(math.sin(a)) ** 3)) for a in np.linspace(1.45, -1.45, 46)], .4, vst(), 7, closed=True), [t.tube([(10.06 * math.sin(a), -10.06 * math.cos(a) * .9 + 5, z) for a, z in P], .06, plain("#c8c0e8", .3), 4) for P in ([(.2, 5), (.35, 6), (.3, 7.4)], [(.2, 5), (.5, 4.6), (.75, 5.4)], [(.2, 5), (.05, 3.6), (.1, 2.2)], [(.2, 5), (-.1, 5.4), (-.3, 6.8)], [(.5, 4.6), (.6, 3.2)])], setattr(t, "held", ("palm",)))
M["sealing-gel"] = lambda t: (t.sheet([[(x, (1.9 * (1 if x > -4 else (x + 9) / 5)) * math.cos(a), 1.7 + (1.6 if x > -4 else 1.6 * max(.06, (x + 9) / 5)) * math.sin(a)) for a in np.arange(26) / 26 * TAU] for x in (-9, -8.6, -6, -4, 0, 4, 5)], lac(), round_v=True, smooth=60), t.tube([(5, 0, 1.7), (5.8, 0, 1.7), (7, 0, 1.7)], [1.1, 1.0, .9], si(), 16), t.tube(curve([(7, 0, 1.6), (8.4, .2, .9), (10, -.6, .5), (11.6, .4, .4)], 6), np.linspace(.5, .7, 19), plain("#08080c", .04, 0., "#1c1a2a"), 12), setattr(t, "held", ("palm",)))
M["calling-card"] = lambda t: ([at(t, (x, y, z), lambda: box(t, (0, 0, 0), (8.6, 5.2, .10), plain("#0c0c12", .4, 0., "#14141c"), .02), (0, 0, 1), a) for x, y, z, a in ((0, 0, 0, .05), (.5, .3, .12, .2))], [t.tube([(x, .4 + .35 * math.sin(x * 4) + .1 * x, .25) for x in np.linspace(-2, 2.6, 40)], .05, plain("#3a3850", .12), 4)], setattr(t, "held", ("palm",)))


def iron_feather(t): s = raven(); C = curve([(-12, 0, .6), (-4, .6, .8), (5, .2, 1.0), (12, -1.4, .8)], 9); t.tube(C, np.linspace(.42, .1, 28), s, 8); L = [[tuple(C[k] + np.array([-abs(v) * 2.2, v * w, -.2 * abs(v)])) for v in np.linspace(-1, 1, 11)] for k, w in zip(range(5, 28), 2.5 * np.sin(np.linspace(.35, math.pi - .1, 23)) ** .6)]; t.sheet(L, s, smooth=60); t.sheet([[(x, y, z - .14) for x, y, z in r] for r in L], s, smooth=60, flip=True); t.held = ("palm",)
M["raven-feather"] = iron_feather
M["smoke-pearl"] = lambda t: ([t.ball((x, y, .75), .75, plain("#5a5a68", .12, 0., "#9a98ac"), many=22) for x, y in ((0, 0), (1.9, .7), (-1.6, 1.0), (.5, -1.9), (2.4, -1.3))], setattr(t, "held", ("palm",)))
M["listening-pin"] = lambda t: (setattr(t, "glow", NEON), rod(t, (-4.6, 0, .5), (3.4, .4, .5), .09, si(), 8), t.ball((3.8, .4, .55), .48, amy(), many=18), t.ball((3.8, .1, .9), .13, si(), "glow", 8), setattr(t, "held", ("palm",)))
M["shadow-ink-pen"] = lambda t: (setattr(t, "glow", NEON), t.tube([(x, 0, .7) for x in np.linspace(-7, 3.6, 14)], np.interp(np.arange(14), [0, 1, 11, 13], [.5, .66, .66, .5]), lac(), 20), t.tube([(3.6, 0, .7), (4.6, 0, .7), (6.6, 0, .55)], [.45, .4, .04], si(), 14), [ring(t, .69, .07, si(), (x, 0, .7), (1, 0, 0), 24, 6) for x in (-1.6, -1.2, 3.4)], at(t, (-3, -3, .75), lambda: (t.tube([(x, 0, 0) for x in np.linspace(-3, 3, 6)], .75, lac(), 20), t.ball((3.1, 0, 0), .5, si(), "glow", 14), t.tube([(-2.4, 0, .8), (0, 0, 1.05), (2, 0, .85)], .12, si(), 6)), (0, 0, 1), .3), setattr(t, "held", ("palm",)))
M["captains-flask"] = lambda t: (flask(t, 4.2, 12, metal("#6a6a72", "#94949c", "#dcdce4", "#1a1a20", "#44444c", .3, .34, 1.), si(), None, squash=.36), [rod(t, (-2, -1.62, 5.6 - k * .8), (2 - k * .2, -1.62, 5.8 - k * .8), .05, plain("#101014", .8), 4) for k in range(5)], [rod(t, (-2.2, -1.66, 5.4 - k * .8), (2.1, -1.66, 5.95 - k * .8), .06, plain("#101014", .8), 4) for k in range(4)], setattr(t, "held", ("palm",)))
M["false-papers"] = lambda t: ([at(t, (0, 0, k * .22), lambda k=k: box(t, (0, 0, 0), (9, 12.6, .18), (leather("#1c2348", "#10142c"), leather("#4a1c24", "#2c1014"), leather("#1c3a2c", "#10241c"))[k % 3], .05), (0, 0, 1), a) for k, a in enumerate((0, .12, -.1, .22, .05))], at(t, (6, 3, .1), lambda: (box(t, (0, 0, 0), (9, 12.6, .10), paper("#e4dccc", "#c8bca4", "#1c1c2c", 1.2, .5, 1), .02), box(t, (-2.4, 3, .10), (3, 3.8, .05), plain("#6a6474", .5, 0., "#a89ca8"), .01)), (0, 0, 1), -.4), setattr(t, "held", ("palm",)))
M["night-chart"] = lambda t: chart(t, 24, 17, paper("#10142c", "#1a2044"), plain("#8a94d8", .3), plain("#b04cff", .3), 14, None, (.35, .3), .7)
M["court-key"] = lambda t: (key(t, si(), "disc", 9, (), None, .3), t.ball((0, 0, .85), .72, bk(), many=18, squash=(1, 1, .3)), at(t, (0, -7.6, .35), lambda: box(t, (1.0, 0, 0), (1.5, 2.8, .10), bk(), .02)))


def cold_star(t): t.glow = COLD; t.ball((0, 0, 9), 2.8, si(), "glow", 34); [t.tube([(5 * math.cos(b) * math.cos(a), 5 * math.cos(b) * math.sin(a), 9 + 5 * math.sin(b)) for b in np.linspace(-1.5, 1.5, 22)], .2, raven(), 7) for a in np.arange(8) / 8 * TAU]; [ring(t, r, .2, raven(), (0, 0, z), many=44, sides=7) for r, z in ((5, 9), (3.6, 12.5), (3.6, 5.5))]; t.turned([[.05, 0], [2.6, 0], [2.8, .5], [1.2, 1.4], [.9, 4], [.05, 4.2]], raven(), 30); ring(t, 1.8, .26, raven(), (0, 0, 16), (0, 1, 0), 30, 8); t.held = ("bar", (0, 0, 17.8))
M["cold-star"] = cold_star
M["oath-of-the-grey-ships"] = lambda t: (t.plate([(-9, -5), (9, -5), (9.8, 0), (9, 5), (-9, 5), (-9.8, 0)], .9, metal("#5c5e68", "#868894", "#d4d6de", "#16171c", "#3c3a44", .4, .38), [flat(.5, 14, -8.4, 0), flat(.5, 14, 8.4, 0)], .15), [t.tube([(x, 2.4 + .5 * math.sin(x * 2.6), .5) for x in np.linspace(-5.4, 5.4, 50)], .16, si(), 6)], [t.tube([(x, -.2 - .8 * k + .16 * math.sin(x * 9 + k), .48) for x in np.linspace(-6.6, 6.6 - (k % 3), 60)], .06, plain("#121218", .8), 4) for k in range(5)], setattr(t, "held", ("palm",)))
M["ghost-coil"] = lambda t: (setattr(t, "glow", NEON), t.turned(curve([[.05, 0], [9, 0], [9.6, 1], [8, 2.6], [.05, 3]], 4), lac(), 44), [t.tube([((7.4 - .05 * k) * math.cos(a), (7.4 - .05 * k) * math.sin(a), 4.6 + k * 2.2) for a in np.arange(50) / 50 * TAU], .95, plain("#0a0a10", .3, 0., "#1a1a26"), 10, closed=True) for k in range(8)], t.turned(curve([[.05, 3], [2.2, 3], [2.4, 6], [1.6, 13], [2.4, 20], [2.2, 23], [.05, 23]], 4), si(), 30, "glow"), t.turned([[.05, 22], [8.6, 22], [9, 23], [8, 24.6], [.05, 25]], lac(), 44, smooth=35), [rod(t, (8.7 * math.cos(a), 8.7 * math.sin(a), 2), (8.7 * math.cos(a), 8.7 * math.sin(a), 23), .4, vst()) for a in np.arange(4) / 4 * TAU])
# Trade
M["black-silk"] = lambda t: [at(t, (0, y, z), lambda k=k: roll(t, 74, 8.4, cloth("#060608", "#101018", 9, .5, .7) if k != 2 else vio(), si())) for k, (y, z) in enumerate(((-9.4, 0), (9.4, 0), (0, 15.2)))]
M["night-glass"] = lambda t: (box(t, (0, 0, 0), (72, 26, 4), blkw(), .6), [box(t, (0, -7 + k * 3.6, 4), (60, 1.2, 46 - (k % 2) * 3), plain("#101016", .03, 0., "#1c1a2a"), .15) for k in range(5)], [box(t, (x, 0, 49), (6, 22, 2.4), lea(), .6) for x in (-20, 20)], [rope(t, curve([(x, -13, 4), (x, -11, 28), (x, -9, 52), (x, 9, 52), (x, 11, 28), (x, 13, 4)], 7), .5, cord()) for x in (-20, 20)])
M["violet-steel"] = lambda t: slabs(t, 62, 44, 1.6, vst(), 10, blkw(), 3, gap=1.6, rot=.02)
M["storm-cells"] = lambda t: (setattr(t, "glow", dict(color="#f0e4ff", edge="#a05cff", bright=3.0)), setattr(t, "glass", "#cbb8f0"), crate(t, 50, 36, 12, blkw(), si(), 2, .4), [at(t, (-15 + (k % 3) * 15, -8.4 + (k // 3) * 16.8, 2), lambda k=k: (bottle(t, curve([[4.6, 0], [5.6, .8], [5.6, 14], [4, 16.6], [4, 18]], 4), si(), .28, 32), lightning(t, si(), (0, 0, 1.4), (.4, .4, 16), .2, k + 3, 3), t.turned([[.05, 17.4], [4.6, 17.4], [4.8, 18.4], [4.6, 20], [.05, 20.4]], vst(), 28, smooth=30), ring(t, 5.7, .3, vst(), (0, 0, 3), many=36, sides=6))) for k in range(6)])
M["bitter-chocolate"] = lambda t: (case(t, 38, 27, 7, lac(), si(), vio(), lambda z: [at(t, (-13.5 + (k % 7) * 4.5, -8 + (k // 7) * 5.3, z), lambda k=k: (box(t, (0, 0, 0), (3.6, 3.6, 1.8), plain("#1c0e08", .35, 0., "#3a1c10"), .35) if k % 3 else t.turned([[.05, 0], [1.8, 0], [1.6, 1.4], [.05, 1.9]], plain("#2c160c", .35, 0., "#4a2614"), 18), t.tube(curve([(-1.1, -.6, 1.95), (0, .5, 1.98), (1.1, -.4, 1.95)], 3), .11, plain("#d8c8e8" if k % 2 else "#b890e0", .5), 5))) for k in range(28)]))
M["perfume-violet"] = lambda t: (setattr(t, "glass", "#d8c4f4"), case(t, 32, 20, 6, lac(), si(), vio(), lambda z: [at(t, (-10 + k * 6.7, 0, z), lambda k=k: (bottle(t, [[2.2, 0], [2.6, .4], [2.2, 5.4], [.8, 6.6], [.8, 7.6]], si(), .16, 6, smooth=15), t.turned([[.02, .3], [2.1, .5], [1.9, 4.4], [.02, 4.5]], plain("#7a3cd0", .03, 0., "#b48af0"), 6, smooth=15), t.turned([[.05, 7.3], [1.0, 7.3], [1.4, 8.4], [.9, 10.4], [.05, 10.8]], bk(), 6, smooth=15))) for k in range(4)]))
M["tattoo-ink"] = lambda t: (setattr(t, "glow", NEON), case(t, 34, 24, 6, lac(), si(), lea(), lambda z: ([at(t, (-11 + (k % 4) * 5, -5 + (k // 4) * 9, z), lambda k=k: (t.turned([[.05, 0], [1.9, 0], [1.9, 3.4], [.8, 4.4], [.8, 5]], bk(), 22), t.turned([[1.92, .8], [1.96, .9], [1.96, 2.6], [1.92, 2.7]], si(), 22, "glow"), t.turned([[.05, 4.8], [1.0, 4.8], [1.0, 6], [.05, 6.1]], si(), 18))) for k in range(8)], at(t, (11.4, 0, z + 1.2), lambda: (t.tube([(0, -7, 0), (0, 4, 0)], 1.1, si(), 16), t.tube([(0, 4, 0), (0, 6, 0), (0, 9, 0)], [.9, .5, .06], si(), 12), t.ball((0, -7.4, 0), 1.4, lac(), many=16))))))
M["silver-chains"] = lambda t: ([at(t, (x, y, 0), lambda: reel(t, 11, 12, bk(), si(), None, True)) for x, y in ((-13, 3), (13, 0))], beads_chain(t, si(), curve([(13, -6, 6), (16, -14, .5), (4, -20, .4), (-10, -17, .4), (-20, -22, .4)], 12), .5))
M["contraband-books"] = lambda t: [at(t, (x, y, z), lambda c=c, k=k: (book(t, 20 - k % 2, 28 - k % 3, 4.6, leather(c, "#0c0a10"), paper(), si()), ), (0, 0, 1), a) for k, (x, y, z, a, c) in enumerate(((-12, 0, 0, .05, "#2a1c4a"), (-12, .4, 4.8, -.08, "#3a1420"), (-11.6, 0, 9.6, .12, "#141a3a"), (12, 0, 0, -.06, "#1c1c22"), (12.4, .6, 4.8, .1, "#2c1c44")))] and None


M["masks-of-glass"] = lambda t: ([at(t, (x, y, 0), lambda k=k, s=s: (_half(t, s, k))) for k, (x, y, s) in enumerate(((-13, 6, lac()), (13, 7, vst()), (0, -8, plain("#e4e0f0", .15, 0., "#ffffff"))))], setattr(t, "held", None))


def _half(t, s, k):
    f = lambda u, v: (u * 8.4 * (1 - .12 * v * v), v * 4.6 + 1.2 * abs(u) ** 2 + (1.6 * max(0, abs(u) - .7) * 3 if v > 0 else 0), 4.4 * (1 - .75 * u * u) + 1.2 * math.exp(-(u / .16) ** 2) * (1 if v < .3 else .5)); hole = lambda u, v: ((abs(u) - .44) / .24) ** 2 + ((v + .02) / .42) ** 2 < 1; U, V = np.linspace(-1, 1, 72), np.linspace(-1, 1, 34)
    pts, faces, idx = [], [], {}
    for o in (0, -.35):
        for i, u in enumerate(U):
            for j, v in enumerate(V): idx[(o, i, j)] = len(pts); p = f(u, v); pts.append((p[0], p[1], p[2] + o))
    for o in (0, -.35):
        for i in range(71):
            for j in range(33):
                if any(hole(U[i + a], V[j + b]) for a in (0, 1) for b in (0, 1)): continue
                q = [idx[(o, i, j)], idx[(o, i + 1, j)], idx[(o, i + 1, j + 1)], idx[(o, i, j + 1)]]; faces.append(q if o == 0 else q[::-1])
    t.add(pts, faces, s, "solid", 85); [t.tube([tuple(np.array(f(q * .44 + .25 * math.cos(a), -.02 + .44 * math.sin(a))) + [0, 0, .05]) for a in np.arange(40) / 40 * TAU], .2, si(), 7, closed=True) for q in (-1, 1)]; t.tube([f(u, 1) for u in np.linspace(-1, 1, 40)] + [f(1, v) for v in np.linspace(1, -1, 12)] + [f(u, -1) for u in np.linspace(1, -1, 40)] + [f(-1, v) for v in np.linspace(-1, 1, 12)], .2, si(), 7, closed=True); t.ball(tuple(np.array(f(0, .7)) + [0, 0, .2]), .6, amy(), many=14)
M["quiet-engines"] = lambda t: ([at(t, (x, y, z), lambda k=k: (t.turned([[8, 0], [13.4, 0], [14, .8], [14, 6.4], [13.4, 7.2], [8, 7.2], [7.4, 6.4], [7.4, .8], [8, 0]], _foam(), 52, smooth=35), [ring(t, 14.1, .4, vst(), (0, 0, q), many=60, sides=8) for q in (1.2, 6)], t.turned([[7.2, .4], [7.7, .4], [7.7, 6.8], [7.2, 6.8], [7.2, .4]], si(), 44, smooth=30))) for k, (x, y, z) in enumerate(((-15, 0, 0), (15, 2, 0), (-15, 0, 7.6), (0, -2, 15.4)))], box(t, (0, 0, -2), (62, 34, 2), blkw(), .4))
def _foam(): return grains("#0c0c10", "#26262e", 3.4, .95)
M["wolf-wool"] = lambda t: ([at(t, (x, 0, z), lambda k=k: (lump(t, (0, 0, 11), 14, k + 2, _fur(), (1.25, .95, .74), .10, 48), [t.tube([(q, 13.8 * math.cos(a) * (1 - .012 * abs(q)), 11 + 10.9 * math.sin(a) * (1 - .012 * abs(q))) for a in np.arange(40) / 40 * TAU], .4, vio(), 6, closed=True) for q in (-6, 6)])) for k, (x, z) in enumerate(((-17, 0), (17, 0), (0, 17)))])
def _fur(): s = Stuff("fur"); n = s.noise(5, 7, .75, bent=.6, stretch=(.4, 1.6, 1.6)); c = s.mix(s.step(n, .3, .7), "#17161c", "#55535f"); return s.done(c, .97, 0., n, .4)
M["storm-amber"] = lambda t: (setattr(t, "glow", dict(color="#fbeeff", edge="#c07cff", bright=2.4)), crate_of(t, 44, 32, 13, blkw(), si(), lambda k, p, g: (lump(t, p, g.uniform(2.2, 3.6), k, crystal("#3a1a78", "#8a54d8", .06), (1.1, .9, .85), .16, 20, facets=4), k % 4 == 0 and lightning(t, si(), (p[0] - 1.8, p[1] - 2.6, p[2] + 1.2), (p[0] + 1.8, p[1] - 2.6, p[2] + 2.2), .10, k + 1, 0)), 3, None, .45, 34, 7))
# Explorer's things
M["grapple-line"] = lambda t: (t.turned([[3.6, 0], [4.4, 0], [4.7, .8], [4.7, 3.4], [4.4, 4.2], [3.6, 4.2], [3.6, 0]], lac(), 56, smooth=35), [ring(t, 4.72, .12, vst(), (0, 0, z), many=56, sides=6) for z in (.9, 3.3)], at(t, (0, -4.6, 2.1), lambda: t.turned([[.05, 0], [1.7, 0], [1.7, 1.4], [1.2, 1.8], [.05, 1.8]], vst(), 26, smooth=30), (0, -1, 0)), t.tube(curve([(0, -6.2, 2.1), (1, -9, 1.4), (6, -11, .3), (4, -15, .2), (-3, -14, .2)], 9), .07, si(), 5), at(t, (-3.6, -14.2, .4), lambda: [t.tube(curve([(0, 0, 0), (-1.4, 1.0 * q, .2), (-1.0, 2.0 * q, .2), (0, 2.2 * q, .1)], 4), np.linspace(.22, .04, 13), si(), 7) for q in (-1, 1)] + [t.ball((0, 0, 0), .4, si(), many=12)]), setattr(t, "held", ("palm",)))
M["night-eyes"] = lambda t: (setattr(t, "glass", "#a070f0"), box(t, (0, 0, 0), (7, 4, 1.0), si(), .2), [at(t, (q * 1.7, 0, 1.0), lambda: (t.turned([[1.25, 0], [1.5, 0], [1.5, .2], [1.25, .2]], lac(), 28), t.turned(curve([[.02, .5], [.7, .4], [1.2, .1]], 4), si(), 28, "glass"), t.turned([[.02, .1], [.4, .1]], bk(), 18))) for q in (-1, 1)], at(t, (0, 2.1, 1.0), lambda: box(t, (0, 0, 0), (7, .5, 4), si(), .15), (0, .3, 1)), setattr(t, "held", ("palm",)))
M["storm-coat"] = lambda t: cloak(t, leather("#4a4c5a", "#2e303c"), vst(), 13, 19, 4, si())


M["silent-picks"] = lambda t: ([t.sheet([[(x, y, .3 + .2 * math.sin(x * .6) + o) for y in np.linspace(-7, 7, 8)] for x in np.linspace(-11, 11, 22)], vio(), smooth=80, flip=o == 0) for o in (-.2, 0)], [t.sheet([[(x, y, .95) for y in (-.9, .9)] for x in np.linspace(-11, 11, 22)], lea(), smooth=80)], [(t.tube(curve([(x, -5.6, .75), (x, 2, .8), (x, 4.6, .8), (x + q, 6.2, .8)], 5), np.linspace(.34, .10, 16), bk(), 8)) for x, q in zip(np.linspace(-9, 9, 9), (.6, -.5, .9, .2, -.8, .5, 0, -.4, .7))], setattr(t, "held", ("palm",)))
M["dusk-tonic"] = lambda t: (vial(t, plain("#141c4a", .03, 0., "#2c3a8c"), None, si(), 1.5, 9, vst()), setattr(t, "glass", "#c4ccf4"), setattr(t, "glow", None))
M["dry-rations"] = lambda t: (box(t, (0, 0, 0), (13, 8, 1.4), lac(), .2), [box(t, (-4.8 + (k % 4) * 3.2, -1.8 + (k // 4) * 3.6, 1.2), (2.7, 2.7, 1.0), grains("#141218", "#2c2a34", 5, .7), .2) for k in range(7)], [box(t, (0, q * 3.9, .8), (13, .4, 1.4), lac(), .08) for q in (-1, 1)], [box(t, (q * 6.4, 0, .8), (.4, 7.6, 1.4), lac(), .08) for q in (-1, 1)], setattr(t, "held", ("palm",)))
M["silk-breather"] = lambda t: ([(lambda C: [t.sheet([[tuple(p + np.array([0, b * 2.8, .5 * math.sin(j * .7 + b * 4) + o])) for b in np.linspace(-1, 1, 10)] for j, p in enumerate(C)], s, smooth=85, flip=o < .01) for o in (0, .1)])(curve([(-17, y, 1), (-6, y + 2.4, 1.8), (5, y - 2, 1.6), (17, y + 1, 1)], 11)) for y, s in ((-2.6, mid()), (2.8, vio()))], [at(t, (x, 0, 2.7), lambda: (t.turned([[.05, 0], [1.3, 0], [1.4, .3], [1.1, .7], [.05, .7]], vst(), 24), [t.ball((.6 * math.cos(a), .6 * math.sin(a), .7), .13, bk(), many=6) for a in np.arange(6) / 6 * TAU])) for x in (-1.8, 1.8)], setattr(t, "held", ("bar", (-14, 0, 1.4))))


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
NIGHT = dict(color="#f0d0ff", edge="#8a1cff", bright=2.6)
vl = lambda: plain("#d8a0ff", .2)
def cutout(t, P, thick=.8, s=None, line=0., z=0.):
    """A plate cut with straight lines; `line`: how thick the light along its edge is."""
    t.plate(P, thick, (s or dusk)(), bevel=min(.3, thick * .35)); line and t.tube([(x * 1.0, y * 1.0, thick * .5 + line * .4) for x, y in P], line, vl(), 6, "glow", closed=True)
def splinter(t, a, b, r, s=None, n=4): a, b = np.array(a, float), np.array(b, float); m = a + (b - a) * .34; t.tube([tuple(a), tuple(m), tuple(b)], [r * .30, r, r * .03], (s or dusk)(), n)
KITE = [(-.7, -.9), (.5, -1.05), (1.05, -.1), (.75, .85), (-.15, 1.2), (-1.0, .45)]


def hand_glass(t):
    t.glow = NIGHT; P = [(x * 6.4, 5.6 + y * 7.2) for x, y in KITE]; cutout(t, P, .9); at(t, (0, 0, .55), lambda: t.plate([(x * .84, 5.6 + (y - 5.6) * .84) for x, y in P], .12, metal("#0a0a12", "#14141f", "#40406a", "#000004", "#1a1430", .03, .03, .0)), (0, 0, 1), math.pi); t.tube([(x * .88, 5.6 + (y - 5.6) * .88, .62) for x, y in P], .10, vl(), 6, "glow", closed=True)
    [splinter(t, (q * 1.6, -1.2, 0), (q * .4 - .6, -13 + q, 0), 1.15) for q in (-1, 1)]; t.held = ("bar", (0, -6, 0))
M["late-mirror"] = hand_glass


def two_doors(t):
    t.glow = NIGHT; P = [(-19, 0), (17, 0), (25, 46), (18, 118), (-3, 138), (-24, 96), (-26, 30)]
    with t.moved(shift(0, 0, 2) @ turn("X", math.pi / 2)): cutout(t, P, 3.4); at(t, (0, 0, 1.8), lambda: t.plate([(x * .86, 66 + (y - 66) * .93) for x, y in P], .3, metal("#0a0a12", "#15152a", "#50507a", "#000004", "#1a1430", .03, .03, .0)), (0, 0, 1), math.pi); t.tube([(x * .89, 66 + (y - 66) * .945, 2.0) for x, y in P], .42, vl(), 7, "glow", closed=True); at(t, (14, 60, 2), lambda: (splinter(t, (0, 9, .6), (1.5, -13, 5), 1.7, moonsilver), splinter(t, (0, 9, .6), (0, 4, 0), 1.0, moonsilver)), (0, 0, 1), math.pi)
    [t.add([(q * 16, -14, 0), (q * 22, -12, 0), (q * 26, 14, 0), (q * 14, 16, 0), (q * 20, -1.8, 13), (q * 20, 1.8, 13)], [(0, 1, 2, 3)[::-1], (0, 1, 4), (1, 2, 5, 4), (2, 3, 5), (3, 0, 4, 5)] if q > 0 else [(0, 1, 2, 3), (1, 0, 4), (2, 1, 4, 5), (3, 2, 5), (0, 3, 5, 4)], dusk(), "solid", 10) for q in (-1, 1)]; t.held = None
M["mirror-with-two-doors"] = two_doors


def burst_frame(t):
    P = [(-15, -22), (13, -24), (21, -3), (16, 20), (-2, 27), (-20, 13)]; s = moonsilver(); g = random.Random(5)
    for k in range(6): a, b = np.array(P[k], float), np.array(P[(k + 1) % 6], float); n = np.array([(b - a)[1], -(b - a)[0]]) / np.linalg.norm(b - a); t.add([(*(a * 1.0), 0), (*(b * 1.0), 0), (*(b * .84), 0), (*(a * .84), 0), (*((a + b) / 2 + n * 3.0), .6), (*(a * .93), 2.6), (*(b * .93), 2.6)], [(3, 2, 1, 4, 0), (0, 4, 5), (4, 1, 6), (5, 4, 6), (5, 6, 2, 3), (0, 5, 3), (1, 2, 6)], s, "solid", 10)
    for k in range(6):
        a, b = np.array(P[k], float) * .86, np.array(P[(k + 1) % 6], float) * .86
        for j in range(3): u, v = a + (b - a) * j / 3, a + (b - a) * (j + 1) / 3; m = g.uniform(.15, .55); tip = (u + v) / 2 * (1 - m) + np.array([g.uniform(-2, 2), g.uniform(-2, 2)]); at(t, (0, 0, 1.2), lambda: t.plate([tuple(u), tuple(v), tuple(tip)], .35, dusk()))
    t.held = ("page",)
M["frame-of-the-traitor"] = burst_frame


def iron_raven(t):
    s = dusk(); splinter(t, (0, 0, -2), (0, 0, 44), 1.5, None, 5); [splinter(t, (0, 0, 3), (12 * math.cos(a), 12 * math.sin(a), 0), 1.6) for a in np.arange(3) / 3 * TAU + .4]; t.glow = NIGHT; Z = 44
    B = [(-13, 0, Z + 2), (-3, 0, Z + 5.4), (5, 0, Z + 10), (9, 0, Z + 13), (16, 0, Z + 11), (9, 0, Z + 10.4), (6, 0, Z + 4), (-1, 0, Z)]; [t.add([*B, (3, q * 2.6, Z + 6), (8, q * 1.5, Z + 11.8)], [f if q < 0 else f[::-1] for f in ((0, 7, 8), (7, 6, 8), (6, 5, 8), (5, 9, 8), (5, 4, 9), (4, 3, 9), (3, 2, 9), (2, 8, 9), (2, 1, 8), (1, 0, 8))], s, "solid", 10) for q in (-1, 1)]
    for q in (-1, 1): [t.add([(2 - k * 1.6, q * 1.8, Z + 7.6 - k * .5), (-1 - k * 2, q * 1.8, Z + 6.4 - k * .5), (-9 - k * 4.4, q * (12.6 - k * 2.6), Z + 17 - k * 4.4), (0 - k * 2, q * 2.6, Z + 8.0 - k * .6)], [(0, 1, 2), (1, 3, 2), (3, 0, 2), (0, 3, 1)] if q < 0 else [(2, 1, 0), (2, 3, 1), (2, 0, 3), (1, 3, 0)], s, "solid", 10) for k in range(4)]; t.ball((9.4, q * 1.36, Z + 12.0), .36, vl(), "glow", 8)
    t.held = ("bar", (0, 0, 20))
M["weathervane"] = iron_raven


def their_game(t):
    """Three-cornered fields; a piece is a splinter that stands."""
    t.glow = NIGHT; O = [(18 * math.cos(a), 18 * math.sin(a)) for a in np.arange(6) / 6 * TAU]; at(t, (0, 0, 1.4), lambda: cutout(t, O, 2.8, None, .22)); g = random.Random(8); c = lambda i, j: (4.0 * i + 2.0 * j, 3.464 * j)
    for i in range(-4, 5):
        for j in range(-4, 5):
            if abs(i + j) <= 3 and abs(i) <= 3 and abs(j) <= 3: x, y = c(i, j); at(t, (x, y, 2.85), lambda: t.plate([(1.9 * math.cos(a), 1.9 * math.sin(a)) for a in np.arange(3) / 3 * TAU + math.pi / 2], .22, moonsilver() if (i - j) % 3 else dusk("#5a28d0", .5)))
    for k, (i, j) in enumerate(((0, 0), (1, -2), (-2, 1), (2, 0), (-1, -1), (0, 2), (-3, 2), (1, 1), (3, -2), (-1, 3), (2, -3), (-2, -1))): x, y = c(i, j); h = (3.6, 5.4, 7.6)[k % 3]; gem(t, (x, y, 2.9), 1.0, h, (3, 4, 5)[k % 3], moonsilver() if k % 2 else dusk(), foot=.2); k == 0 and ring(t, 1.7, .14, vl(), (x, y, 3.2), many=3, sides=6, skin="glow")
    t.held = None
M["unfinished-game"] = their_game


def ghost_seal(t):
    t.glow = NIGHT; t.turned([[.05, 0], [2.8, 0], [2.8, .9], [.8, 3.0], [.9, 3.6], [1.9, 6.6], [.7, 10.4], [.05, 11.4]], dusk(), 5, smooth=8); t.turned([[2.84, .34], [2.92, .5], [2.84, .66]], vl(), 5, "glow", smooth=8); t.turned([[.82, 3.0], [1.04, 3.3], [.9, 3.6]], vl(), 5, "glow", smooth=8); t.held = ("stem", 6)
M["customs-ghost"] = ghost_seal


def goblets(t):
    t.glow = NIGHT
    for k, (x, y, h) in enumerate(((-9, 4, 17), (9, 5, 15.4), (0, -8, 16.2), (18, -7, 14.4), (-18, -7, 15))):
        with t.moved(shift(x, y, 0) @ turn("Z", k)): t.turned([[.05, 0], [3.6, 0], [3.4, .5], [.7, 2.2], [.55, h * .42], [1.0, h * .5], [4.2, h * .78], [3.4, h], [3.0, h], [3.7, h * .78], [.8, h * .56], [.05, h * .55]], plain("#0e0a1c", .04, 0., "#241a40"), 6, smooth=8); t.turned([[.05, h * .76], [3.5, h * .76]], plain("#3a0c5a", .05), 6); t.turned([[.58, h * .42], [.80, h * .45], [.62, h * .47]], vl(), 6, "glow", smooth=8)
    t.held = None
M["lead-glass-goblets"] = goblets


def night_song(t):
    """Music pressed in resin: cut stones, the song lies in their faces as thin lines."""
    t.glow = NIGHT; g = random.Random(3)
    for k, (x, y, z, a) in enumerate([(-11, 0, 1 + q * 2.3, .1 * q) for q in range(5)] + [(11, 1, 1 + q * 2.3, 1 - .13 * q) for q in range(4)] + [(0, -14, 1, .5)]): P = [(u * 9, v * 9) for u, v in KITE]; at(t, (x, y, z), lambda: (cutout(t, P, 1.9), [t.tube([(u * f, v * f, .98) for u, v in P], .07 if j % 3 else .13, vl() if j % 3 == 0 else moonsilver(), 4, "glow" if j % 3 == 0 else "solid", closed=True) for j, f in enumerate(np.linspace(.90, .22, 10))] if k in (4, 8, 9) else None), (0, 0, 1), a)
    t.held = None
M["moon-resin-records"] = night_song


def black_light(t): t.glow = NIGHT; at(t, (-7, 0, 1.2), lambda: (t.turned([[.05, 0], [.5, .1], [1.2, 9], [1.5, 13.4], [1.1, 13.8], [.05, 13.2]], dusk(), 5, smooth=8), t.turned([[1.12, 13.86], [.9, 14.2], [.05, 14.3]], vl(), 5, "glow", smooth=8), [t.turned([[f, z], [f + .10, z + .14], [f + .02, z + .28]], vl(), 5, "glow", smooth=8) for z, f in ((9.2, 1.22), (10.2, 1.28))]), (1, 0, 0)); t.held = ("bar", (0, 0, 1.2))
M["violet-torch"] = black_light


def whistle(t): splinter(t, (4.4, 0, .8), (-5, 0, .8), .95, moonsilver, 5); at(t, (1.4, 0, 1.46), lambda: t.plate([(-.8, -.3), (.7, -.2), (.9, .2), (-.6, .3)], .2, plain("#050507", .9))); t.tube(curve([(4.4, 0, .8), (6, 1, .4), (5, 4, .3), (0, 4.6, .3), (-4, 3, .3)], 8), .12, leather(), 6); t.held = ("palm",)
M["hounds-whistle"] = whistle


def ravens_nest(t):
    way.tub(t, 40, 40, 16, .5); g = random.Random(4); [splinter(t, (p := np.array([14 * math.cos(b), 14 * math.sin(b), 9 + g.uniform(0, 4)])), p + np.array([-math.sin(b) * 13 + g.uniform(-3, 3), math.cos(b) * 13 + g.uniform(-3, 3), g.uniform(-1, 3)]), .55, None, 4) for b in np.arange(34) / 34 * TAU * 2.0]
    for k, (x, y, a) in enumerate(((0, 0, -1.2), (8, 2, -.4), (-8, 3, -2.6), (3, 9, .9), (-5, -7, -1.9), (6, -7, -1.1))):
        with t.moved(shift(x, y, 9) @ turn("Z", a)): t.ball((0, 0, 3), 3.2, cloth("#0c0b12", "#1e1a2c", 9, .9), many=24, squash=(1.2, 1, 1.1)); t.ball((2.2, 0, 7), 2.1, cloth("#0c0b12", "#1e1a2c", 9, .9), many=22); splinter(t, (3.4, 0, 7), (6.8, 0, 6.6), .9, moonsilver); [t.ball((3.5, q * 1.2, 7.7), .36, vl(), "glow", 8) for q in (-1, 1)]; [splinter(t, (0, q * 2.4, 4.6), (-5.4, q * 3.2, 2.4), 1.0) for q in (-1, 1)]
    t.glow = NIGHT; t.held = None
M["raven-eggs"] = ravens_nest


def sign_lights(t):
    """The signs themselves, cut to no letter of ours."""
    t.glow = NIGHT; way.crate_of(t, 60, 40, 14, None, None, lambda k, p, g: None, 1, None, .1, 0); g = random.Random(7)
    for k in range(7): x = -21 + k * 7; w = g.uniform(3.4, 5.4); P = [(x - 3, -13 + k % 3 * 2, 9), (x - 3 + w * .3, -4, 9 + (k % 2) * 4), (x + 1, 2, 14 + 3 * (k % 3)), (x - 2, 9, 11), (x + 2, 14 - k % 2 * 3, 9)]; t.tube(P, .95, vl() if k in (1, 3, 5) else plain("#b8a8d8", .05), 7, "glow" if k in (1, 3, 5) else "solid")
    t.held = None
M["neon-tubes"] = sign_lights


def one_voice(t):
    t.glow = NIGHT
    for k, (x, y, z, a, r) in enumerate(((-15, 3, 1.2, .2, 9), (4, 7, 1.2, 1.1, 8), (16, -8, 1.2, 2.2, 9), (-3, -11, 1.2, .7, 7.4), (6, 4, 3.8, 2.7, 7))): P = [(u * r, v * r) for u, v in KITE]; at(t, (x, y, z), lambda: (cutout(t, P, 2.4, moonsilver if k % 2 else dusk), at(t, (0, 0, 1.2), lambda: (gem(t, (0, 0, 0), r * .30, r * .22, 5, dusk("#5a28d0", .5), foot=.1), [splinter(t, (r * .34 * math.cos(b), r * .34 * math.sin(b), .3), (r * .72 * math.cos(b + .3), r * .72 * math.sin(b + .3), .3), .55, dusk if k % 2 else moonsilver) for b in np.arange(5) / 5 * TAU], ring(t, r * .30, .16, vl(), (0, 0, .2), many=5, sides=6, skin="glow")))), (0, 0, 1), a)
    t.held = None
M["lock-parts"] = one_voice


def heart(t): t.glow = dict(color="#ffd0f0", edge="#c01cff", bright=2.6); P = [(u * 5.2, v * 5.2) for u, v in KITE]; cutout(t, P, 1.2); at(t, (0, 0, .6), lambda: (gem(t, (0, 0, 0), 2.2, 1.0, 6, dusk("#5a28d0", .5), foot=.1), [t.tube([(u * f, v * f, .1) for u, v in P], .09, vl(), 5, "glow", closed=True) for f in (.62, .80)], t.ball((0, 0, 1.0), .5, vl(), "glow", 12))); t.held = ("palm",)
M["pulse-finder"] = heart


def sugared(t):
    t.glow = NIGHT; way.tub(t, 30, 24, 8, .6)
    g = random.Random(6)
    for k in range(38): b, r = k * 2.4, 1.9 * math.sqrt(k + .3); at(t, (r * math.cos(b), r * .78 * math.sin(b), 6.2 + g.uniform(0, 1.6)), lambda: ([t.add([(0, 0, 0), (1.5 * math.cos(c - .34), 1.5 * math.sin(c - .34), .5), (2.3 * math.cos(c), 2.3 * math.sin(c), .9), (1.5 * math.cos(c + .34), 1.5 * math.sin(c + .34), .5), (1.2 * math.cos(c), 1.2 * math.sin(c), .1)], [(0, 1, 2, 3), (0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)], crystal("#5a30a8", "#c8a0ff", .4), "solid", 20) for c in np.arange(5) / 5 * TAU], t.ball((0, 0, .4), .4, plain("#f0d890", .5), many=8)), (g.gauss(0, .4), g.gauss(0, .4), 1), g.uniform(0, 6))
    t.held = None
M["candied-violets"] = sugared
def resin(t): way.tub(t, 42, 32, 15, .55); r = crystal("#1b1c4a", "#4a3f9a", .10); heap(t, (0, 0, 9.5), 34, 24, 9, 60, lambda k, p, g: lump(t, p, g.uniform(2.0, 3.8), k, r, (1, .9, .8), .2, 16, facets=5, smooth=25), 8); at(t, (4, 26, 0), lambda: way.lid(t, 40, 30, 8)); t.held = None
M["dusk-resin"] = resin
def night_splinter(t):
    t.glow = NIGHT; gem(t, (-8, 0, 1.6), 1.7, 17, 6, plain("#1a0c44", .05, 0., "#3a1f88"), way=(1, .05, .02), foot=.8); g = random.Random(5)
    for k in range(34): x = g.uniform(-7, 5.5); a = g.uniform(.2, 2.9); r = 1.62 * min(1, (x + 8.8) / 1.6) * min(1, (9 - x) / 12); t.ball((x, r * math.cos(a), 1.6 + r * math.sin(a) * .98), g.choice((.05, .07, .12)), vl(), "glow", 7)
    t.held = ("palm",)
M["crown-of-night-shard"] = night_splinter
M["violet-token"] = lambda t: (t.plate([(-1, -2.4), (1, -2.4), (1.1, .4), (.5, .6), (.5, 1.2), (1, 1.4), (.6, 2.4), (-1, 2.2)], .4, plain("#6a2cc8", .05, 0., "#a066f0"), bevel=.08), setattr(t, "held", ("palm",)))


def hummed(t):
    """Eleven tongues of black glass, cut to eleven lengths. Whoever runs a finger along them has the way."""
    t.glow = NIGHT; cutout(t, [(-10, -3.4), (8, -4.2), (11, 0), (7, 3.6), (-9, 3.2), (-11.4, 0)], 1.8); g = random.Random(9)
    for k in range(11): x = -8.6 + k * 1.72; h = 6 + 4 * math.sin(k * 1.1) + g.uniform(-1, 1); splinter(t, (x, 0, .6), (x + .3, .4, 1 + h * 1.4), .72); t.ball((x + .1, -.66, 1.4 + h * .5), .22, vl(), "glow", 8)
    t.held = ("palm",)
M["port-chart"] = hummed
def dyes(t):
    t.glow = NIGHT
    for x, y in ((-14, 5), (0, 7), (14, 5), (-7, -8), (7, -8)): at(t, (x, y, 0), lambda: (t.turned([[.05, 0], [4.4, 0], [6.4, 9], [5.8, 11.4], [5.4, 11.2], [5.8, 9], [4.0, .8], [.05, .8]], dusk(), 6, smooth=8), t.turned([[.05, 8.6], [5.7, 8.6]], plain("#050409", .03, 0., "#0c0a14"), 6), t.turned([[6.42, 9], [6.5, 9.2], [6.36, 9.5]], vl(), 6, "glow", smooth=8)), (0, 0, 1), x)
    t.held = None
M["dark-dye"] = dyes
FINE = {"late-mirror", "mirror-with-two-doors", "frame-of-the-traitor", "polished-tear", "storm-bottle", "captains-blindfold", "weathervane", "two-handed-ring", "unfinished-game", "wolf-collar"}
if __name__ == "__main__": every(M, FINE)
