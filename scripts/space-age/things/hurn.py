# Open Historia — the things of the Hurn, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python hurn.py <folder> [names, as a pattern] [size of its pictures]. Black iron, fire in the cracks, horn and red leather.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from run import every

FIRE = dict(color="#ffc27a", edge="#e2340c", bright=2.4)
fe, ru = black_iron, rusty
red = lambda: paint("#7e1d14", "#971f14", "#6d6a66", .42, .8)
horn_ = lambda: chitin("#2a211b", "#5c4636", .3)
hide = lambda: leather("#7a2318", "#47120c")
gold = lambda: metal("#9a5a2a", "#c98344", "#f0bd84", "#1e0e06", "#5b2a14", .3, .26, .2)
slag = lambda: rock("#1b1614", "#3a2a24", "#a8431a", .6)
pale = lambda: bone()
smoke = lambda: wood("#2b211a", "#4a382a")
M = {}


def first_hammer(t):
    s, h = fe(), smoke(); t.tube(curve([(0, -15, 4), (.3, 0, 4), (0, 13, 4)], 8), np.interp(np.arange(17), [0, 8, 16], [1.7, 1.3, 1.5]), h, 14); [ring(t, 1.75, .22, hide(), (0, y, 4), (0, 1, 0), 24, 6) for y in np.arange(-14, -5, .8)]
    with t.moved(shift(0, 13, 4) @ turn("Y", math.pi / 2)): t.turned([[2.0, -7.0], [3.7, -7.2], [4.1, -6.6], [3.9, -4], [3.4, -2.2], [3.4, 2.2], [3.9, 4], [4.1, 6.8], [3.6, 7.2], [.05, 7.1]], s, 8, smooth=25); t.turned([[.05, -6.2], [2.0, -7.0]], s, 24)
    [rod(t, (x, 9.4, 4 + z), (x + 1.2, 9.3, 4 + z * .3), .16, ru(), 6) for x, z in ((-1, 2), (.4, 1.2), (-.4, -.4))]; t.held = ("bar", (0, -9, 4))
M["first-hammer"] = first_hammer


def coal(t):
    t.glow = FIRE; c, i = slag(), fe(); lump(t, (0, 0, 7.4), 3.6, 5, c, (1, .95, .9), .18, 30, facets=8, smooth=25); lump(t, (.1, -.1, 7.4), 3.35, 5, c, (1, .95, .9), .26, 22, "glow")
    for k in range(5): a = TAU * k / 5; t.tube(curve([(1.6 * math.cos(a), 1.6 * math.sin(a), 2.2), (4.6 * math.cos(a), 4.6 * math.sin(a), 4.4), (4.7 * math.cos(a), 4.7 * math.sin(a), 8.2), (3.0 * math.cos(a), 3.0 * math.sin(a), 11)], 6), np.linspace(.75, .3, 19), i, 9)
    t.turned(curve([[.05, 0], [3.2, 0], [3.4, .5], [2.0, 1.2], [1.6, 2.4], [2.2, 3.4], [.05, 3.8]], 4), i, 36); t.held = ("stem", 1.6)
M["coal-that-waits"] = coal


def bellows(t):
    l, h, i = hide(), horn_(), fe(); out = curve([(0, -13, 0), (2.4, -9, 0), (7.4, -2, 0), (7.2, 5, 0), (3.6, 9, 0), (1.5, 11, 0), (1.4, 18, 0), (-1.4, 18, 0), (-1.5, 11, 0), (-3.6, 9, 0), (-7.2, 5, 0), (-7.4, -2, 0), (-2.4, -9, 0)], 4, True)[:, :2]
    for z, r in ((1, .0), (8.4, .10)):
        with t.moved(shift(0, 0, z) @ turn("X", r)): t.plate(out, 1.2, h, bevel=.3)
    L = [[(x * k, y * k if y > -9 else y, z) for x, y in out if True] for k, z in ((.97, 1.6), (.78, 3.2), (.94, 4.6), (.76, 6.0), (.95, 7.8))]; t.sheet(L, l, round_v=True, smooth=60); t.tube(curve([(0, -12, 3), (0, -16, 3), (0, -21, 3)], 5), np.linspace(1.5, .7, 11), i, 14); [ring(t, 1.6, .25, i, (0, y, 3), (0, 1, 0), 24, 7) for y in (-13, -15)]; [t.ball((x * .92, y * .92, 9.4 + y * .1), .3, gold(), many=8) for x, y in out[::5] if y > -9]
    t.held = ("bar", (0, 16, 5))
M["bellows-of-breath"] = bellows


def split_tablet(t):
    s, g = fe(), ru(); r = random.Random(3)
    for q, dx, an in ((-1, -.8, .04), (1, 1.2, -.05)):
        with t.moved(shift(dx, 0, 1.2) @ turn("Z", an)): t.plate([(0 + .3 * q, -16), (q * 13, -16), (q * 13.4, 4), (q * 11, 15), (q * 1.5, 17), (-1.2, 12), (1.2, 8), (-.8, 4), (1.4, 0), (-.6, -5), (1.0, -10)][:: q], 2.4, s, bevel=.25); [([rod(t, (q * x + r.uniform(-.5, .5), y + r.uniform(-.9, .9), 1.25), (q * x + r.uniform(-.8, .8), y + r.uniform(-.9, .9), 1.25), .17, g, 5) for _ in range(3)]) for y in np.arange(11, -14, -3.4) for x in (3.6, 6.2, 8.8)]
M["split-tablet"] = split_tablet


def glove(t):
    s, g = fe(), gold()
    with t.moved(shift(0, 0, 2.4)):
        t.ball((0, 0, 0), 4.7, s, many=26, squash=(1, 1.1, .42)); [box(t, (0, y, 1.5 - abs(y) * .1), (7.4, 1.5, .5), s, .12) for y in (-3, -1.4, .2, 1.8)]
        for x in (-3.4, -1.15, 1.15, 3.4): [t.tube([(x * (1 + k * .03), 3.6 + k * 2.2, .3 - k * .18), (x * (1 + k * .05), 5.5 + k * 2.2, .2 - k * .25)], 1.25 - k * .12, s, 14) for k in range(3)]; t.ball((x, 4, 1.0), .5, g, many=10)
        [t.tube([(-4 - k * 1.3, -.4 + k * 1.5, 0), (-5.1 - k * 1.2, 1.0 + k * 1.5, 0)], 1.4 - k * .15, s, 14) for k in range(3)]; t.turned([[.05, 0]], s) if 0 else None
        with t.moved(turn("X", math.pi / 2)): t.turned(curve([[3.6, 3.6], [3.9, 5], [4.6, 9], [5.8, 13], [6.1, 13.2], [5.5, 13.1], [4.2, 9], [3.4, 4]], 4), s, 40); [ring(t, r_, .2, g, (0, 0, z), many=40, sides=6) for r_, z in ((4.0, 5.2), (5.9, 13.1))]
        t.tube([(1.5 * math.cos(a), .2 + 1.5 * math.sin(a), 2.1) for a in np.arange(24) / 24 * TAU], .16, g, 6, closed=True)
M["glove-of-the-witness"] = glove
M["ring-of-the-last-word"] = lambda t: (finger_ring(t, fe(), ru(), 1.15, "plate"), [rod(t, (-.6 + k * .28, -.55, 2.82), (-.2 + k * .3, .55, 2.82), .05, gold(), 5) for k in range(4)])


def banner(t):
    s = cloth("#141213", "#241f20", 7); _r(t, 84, 5.4, s, smoke()); [t.ball((q * 46, 0, 5.4), 2.4, fe(), many=20) for q in (-1, 1)]; t.sheet([[(x, -5 - k * 26, .3 + .7 * math.sin(x * .16 + k * 3) + .5 * k * math.sin(x * .4)) for x in np.linspace(-40, 40, 40)] for k in np.linspace(0, 1, 14)], s, smooth=85); [rope(t, [(x, 6 * math.cos(a), 5.4 + 6 * math.sin(a)) for a in np.linspace(0, TAU * 1.5, 50)], .45, sacking("#6b2018", "#8a2c20")) for x in (-22, 22)]


def _r(t, long, r, s, core): L = [[(x, (r * (.25 + .75 * a / (TAU * 4))) * math.sin(a), r - (r * (.25 + .75 * a / (TAU * 4))) * math.cos(a)) for x in np.linspace(-long / 2, long / 2, 8)] for a in np.linspace(0, TAU * 4, 90)]; t.sheet(L, s, smooth=80); t.sheet([[(p[0], p[1] * 1.012, r + (p[2] - r) * 1.012) for p in row] for row in L], s, smooth=80, flip=True); rod(t, (-long / 2 - 4, 0, r), (long / 2 + 4, 0, r), r * .24, core, 16)
M["banner-of-no-house"] = banner


def saddle(t):
    l, h, i = hide(), horn_(), gold(); L = [[(x * (1 + .10 * math.cos(v * 3)), v * 26, 18 - 9 * (abs(x) / 19) ** 1.8 + 5.5 * (abs(v) ** 3) * (1 if v > 0 else .8) - 1.2 * math.cos(v * 2.4)) for x in np.linspace(-19, 19, 30)] for v in np.linspace(-1, 1, 30)]; t.sheet(L, l, smooth=80); t.sheet([[(p[0] * .97, p[1] * .98, p[2] - 1.6) for p in r] for r in L], l, smooth=80, flip=True); t.tube([tuple(r[0]) for r in L] + [tuple(p) for p in L[-1][1:-1]] + [tuple(r[-1]) for r in L[::-1]] + [tuple(p) for p in L[0][1:-1][::-1]], .8, i, 8, closed=True)
    t.tube(curve([(0, -25, 21), (0, -27, 27), (0, -23, 32), (0, -18, 31)], 6), np.linspace(2.4, .9, 19), h, 14); [t.tube(curve([(q * 12, 24, 19), (q * 14, 28, 27), (q * 9, 29, 33)], 6), np.linspace(1.9, .5, 13), h, 12) for q in (-1, 1)]
    for q in (-1, 1): t.tube(curve([(q * 19, -2, 9.5), (q * 21, -2, 4), (q * 21.6, -2, -6)], 6), 1.3, l, 8, flat=.25); t.tube(curve([(q * 21.6, -5, -7), (q * 21.6, -5.4, -13), (q * 21.6, 0, -14.6), (q * 21.6, 2.4, -13), (q * 21.6, 1, -7)], 6), .6, fe(), 8)
M["saddle-of-ashkar"] = saddle
M["bit-of-red-gold"] = lambda t: (rod(t, (-6, 0, 2.6), (6, 0, 2.6), .7, gold()), [(ring(t, 2.5, .42, gold(), (q * 7, 0, 2.6), (1, 0, 0), 36, 10), t.tube(curve([(q * 6.6, 0, 5), (q * 6.8, -1, 8), (q * 6.2, 1.5, 10)], 5), np.linspace(.5, .2, 11), gold(), 8), t.ball((q * 6.2, 1.6, 10.2), .45, stone("#8f1d14", "#4a0b08"), many=12)) for q in (-1, 1)], [t.ball((x, .4, 3.1), .42, plain("#1a0a05", .8), many=10) for x in (-1.2, .3, 1.7)], setattr(t, "held", ("bar", (0, 0, 2.6))))


def spur(t):
    s, g = fe(), silver(); t.tube(arc(4.2, -.35, math.pi + .35, 26, z=1.6), .55, s, 10, flat=1.5); t.tube(curve([(0, 4.2, 1.6), (0, 7, 1.9), (0, 9.4, 2.6)], 5), np.linspace(.75, .45, 11), s, 10)
    with t.moved(shift(0, 10.6, 2.7) @ turn("Y", math.pi / 2)): t.plate([((1.0 + 1.5 * (k % 2)) * math.cos(TAU * k / 16), (1.0 + 1.5 * (k % 2)) * math.sin(TAU * k / 16)) for k in range(16)], .3, g, bevel=.06); t.ball((0, 0, 0), .4, s, many=10)
    [ring(t, .7, .16, s, (q * 4.4, -1.6, 1.6), (0, 0, 1), 20, 7) for q in (-1, 1)]; t.tube(curve([(-4.4, -2.2, 1.4), (-2, -5, .5), (3, -4.6, .4), (4.4, -2.2, 1.4)], 6), .6, hide(), 7, flat=.25); t.held = ("palm",)
M["ashkars-spur"] = spur

# Loot
M["oath-nail"] = lambda t: ([t.sheet([[(x * k, y * k, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, k in ((.2, .02), (1, .12), (9, .42), (11.4, .5))], fe(), round_v=True, smooth=20) for _ in (0,)], box(t, (0, 0, 11.2), (2.6, 2.6, 1.0), fe(), .2), [rod(t, a, b, .10, ru(), 5) for a, b in (((-.8, -.6, 12.25), (.7, .8, 12.25)), ((.5, -.8, 12.25), (.1, .3, 12.25)), ((-.7, .6, 12.25), (0, .9, 12.25)))], setattr(t, "held", ("stem", 6)))


def horn_cup(t):
    with t.moved(shift(0, 0, 3)): t.turned(curve([[.4, 0], [1.6, 1.4], [2.8, 5], [3.9, 10], [4.3, 12.6], [3.9, 12.6], [3.4, 10], [2.3, 5], [.05, 2]], 5), horn_(), 44, bend=lambda r, z, a, n: (r * (1 + .015 * math.sin(6 * a)), z)); [ring(t, r, .24, fe(), (0, 0, z), many=44, sides=8) for r, z in ((4.2, 12.6), (2.9, 5))]
    t.turned(curve([[.05, .6], [1.0, .7], [3.2, .3], [3.2, 0], [.05, 0]], 3), fe(), 40); [t.tube(curve([(2.9 * math.cos(a), 2.9 * math.sin(a), .3), (1.6 * math.cos(a), 1.6 * math.sin(a), 2.8), (2.4 * math.cos(a), 2.4 * math.sin(a), 6)], 5), .3, fe(), 7) for a in np.arange(3) / 3 * TAU]; t.held = ("stem", 5.5)
M["horn-cup"] = horn_cup
M["slag-bead"] = lambda t: heap(t, (0, 0, .7), 11, 8, 1.6, 26, lambda k, p, g: lump(t, p, g.uniform(.6, 1.1), k, (crystal("#7a1a10", "#c33a18"), crystal("#0c0b0d", "#2a262a"), crystal("#143a7a", "#2f6fc4"))[2 if k == 11 else k % 2], (1, .9, .8), .1, 14), 3)
M["beast-jerky"] = lambda t: strips(t, leather("#3a1510", "#1d0a08"), 6, 17, 2.8, cord(), 2)
M["house-badge"] = lambda t: (t.plate([(-2.4, -2.8), (2.4, -2.8), (2.6, .8), (1.6, 2.4), (3.2, 4.6), (1.4, 3.6), (0, 3.2), (-1.4, 3.6), (-3.2, 4.6), (-1.6, 2.4), (-2.6, .8)], .4, fe(), bevel=.12), t.plate([(-1.2, -2.2), (1.2, -2.2), (1.2, .4), (0, 1.6), (-1.2, .4)], .62, red(), bevel=.1), [t.ball((x, y, .3), .22, gold(), many=8) for x, y in ((-2, -2.3), (2, -2.3), (0, 2.5))], setattr(t, "held", ("palm",)))
M["forge-chalk"] = lambda t: [at(t, (x, y, 0), lambda c=c, l=l: t.tube([(0, -l / 2, .9), (0, l / 2, .9)], .9, c, 8, smooth=25), (0, 0, 1), a) for x, y, l, a, c in ((0, 0, 9, .3, grains("#d8a520", "#efc648", 6)), (3, .6, 6, .9, grains("#d8a520", "#efc648", 6)), (-2.8, 1, 4, -.5, grains("#c96a1a", "#e08a30", 6)))]
M["chain-links"] = lambda t: [t.tube([(k * 4.6 + 3.1 * math.cos(a), (1.9 * math.sin(a)) * (1 if k % 2 == 0 else .25), 1.4 + (1.6 * math.sin(a) if k % 2 else 0)) for a in (np.linspace(.5, TAU - .4, 30) if k == 6 else np.arange(30) / 30 * TAU)], .55, ru() if k % 3 else fe(), 10, closed=k != 6) for k in range(7)]
M["rivet-bag"] = lambda t: (setattr(t, "glow", FIRE), sack(t, (0, 0, 0), 15, 14, hide(), 4, None, True), heap(t, (0, 0, 8.6), 10, 8.6, 2.4, 26, lambda k, p, g: at(t, p, lambda: t.turned([[.05, -.6], [1.0, -.5], [.9, .1], [.45, .2], [.45, 2.2], [.05, 2.3]], fe(), 14, "glow" if k % 9 == 0 else "solid"), (g.gauss(0, 1), g.gauss(0, 1), .5)), 3))
M["smiths-loupe"] = lambda t: (setattr(t, "glass", "#d23a20"), t.turned([[2.2, 0], [2.9, 0], [3.1, .5], [3.0, 2.4], [2.6, 2.7], [2.2, 2.4], [2.2, 0]], fe(), 44, smooth=35), t.turned(curve([[.02, 1.9], [1.2, 1.75], [2.25, 1.2]], 4), fe(), 36, "glass"), t.tube(curve([(2.9, 0, 1.2), (5, 3, .8), (3, 7, .5), (-2, 7.4, .5), (-4.6, 3.6, .7), (-2.9, 0, 1.2)], 8), .5, hide(), 7, flat=.3), setattr(t, "held", ("palm",)))
M["debt-knife"] = lambda t: (t.plate([(-1.4, -9), (1.4, -9), (1.6, 8), (0, 9.4), (-1.6, 8)], .6, horn_(), [flat(.45, 14, 0, 7.4)], .15), [box(t, (1.1, y, -.1), (1.2, .28, .62), ru() if k else gold(), .05) for k, y in enumerate(np.arange(-8, 6.4, .9))], setattr(t, "held", ("palm",)))
M["gate-token"] = lambda t: token(t, red(), 2.6, "horn", gold(), 4, True, .5)


def tooth(t): P = curve([(-5, 0, 1.6), (-1, 1.0, 1.7), (4, .4, 1.5), (7.6, -2.4, 1.1)], 8); t.tube(P, np.interp(np.arange(25), [0, 6, 24], [1.5, 1.75, .12]), pale(), 20); [t.ball((x, -1.0, 2.6), .36, plain("#120d09", .9), many=10) for x in (-3, -.8, 1.3)]; ring(t, 1.6, .2, fe(), (-4.6, .1, 1.6), (1, .2, 0), 26, 7); rope(t, curve([(-5, 1, 1.4), (-8, 4, .4), (-3, 7, .3), (4, 6, .3)], 9), .16, sacking("#6b2018", "#8a2c20")); t.held = ("palm",)
M["singers-tooth"] = tooth
M["ash-cloak-pin"] = lambda t: (ring(t, 2.6, .34, fe(), (0, 0, .5), many=40, sides=9), rod(t, (-4.6, -1.2, .8), (5.4, 1.5, .5), .22, fe(), 8), t.ball((-4.7, -1.2, .8), .7, stone("#0e0e10", "#2b2b30"), many=16), t.tube(curve([(-1.8, 1.8, .7), (-.6, .9, .9), (.4, 1.5, .8), (1.4, .4, .9)], 5), .2, fe(), 7), setattr(t, "held", ("palm",)))
M["quench-flask"] = lambda t: flask(t, 4.6, 14, hide(), horn_(), fe(), squash=.55, loop=fe())


def map_horn(t): horn(t, pale(), fe(), 30, 4.2, .9); g = random.Random(4); [t.tube(curve([(x, -4.2 + g.uniform(-.2, .2) + abs(x) * .02, 5.6 + g.uniform(-1, 1)), (x + 2, -4.3, 5 + g.uniform(-1, 1)), (x + 4, -3.8, 5.4 + g.uniform(-1, 1))], 4), .07, plain("#1c120c", .9), 4) for x in np.arange(-13, 2, 2.6)]
M["captains-horn-map"] = map_horn
M["empress-writ"] = lambda t: (sheet_map(t, 14, 20, fe(), [(gold(), .10, [(-.7, y), (.7 - abs(y) * .2, y)], False) for y in (.7, .5, .3, .1)], .3, 2), at(t, (0, -5.6, .4), lambda: t.turned(curve([[.02, .7], [1.7, .7], [1.9, .9], [2.6, .6], [2.8, .2], [2.6, 0]], 3), wax("#7a130e", "#a3231a"), 30)), [t.tube(curve([(q * .3, -5.9, 1.15), (q * 1.0, -5.4, 1.15), (q * .7, -4.6, 1.15)], 4), np.linspace(.2, .06, 9), wax("#7a130e", "#a3231a"), 6) for q in (-1, 1)])
M["heartplate"] = lambda t: (t.sheet([[(q * 6.2 * math.cos(a) * (1 - .18 * math.sin(a)), q * 7.4 * math.sin(a), 3.0 * (1 - q * q) + .3 + .25 * math.sin(q * 22)) for a in np.arange(44) / 44 * TAU] for q in np.linspace(.02, 1, 24)], horn_(), round_v=True, smooth=80, flip=True), t.sheet([[(q * 6.2 * math.cos(a) * (1 - .18 * math.sin(a)), q * 7.4 * math.sin(a), 2.6 * (1 - q * q) + .1) for a in np.arange(44) / 44 * TAU] for q in np.linspace(.02, 1, 10)], pale(), round_v=True), setattr(t, "held", ("palm",)))


def furnace_seed(t):
    t.glow = FIRE; lump(t, (0, 0, 6), 4.0, 3, fe(), (1, 1, 1.25), .05, 34); [t.tube(curve([(4.05 * math.cos(a), 4.05 * math.sin(a), 6 + 2.6 * math.sin(a * 2)), (3.9 * math.cos(a + .5), 3.9 * math.sin(a + .5), 7.6), (3.4 * math.cos(a + .8), 3.4 * math.sin(a + .8), 9)], 5), .2, fe(), 6, "glow") for a in np.arange(5) / 5 * TAU]
    for q in (-1, 1): t.tube(curve([(q * 4.6, 0, 6), (q * 5.0, 4, 6), (q * 1.0, 9, 5.4), (q * -2.6, 18, 4), (q * -3.0, 28, 2.4)], 8), .62, ru(), 9)
    t.ball((0, 9.4, 5.4), .9, fe(), many=12); t.held = ("bar", (0, 24, 3))
M["furnace-seed"] = furnace_seed
M["ember-crown-splinter"] = lambda t: (setattr(t, "glow", FIRE), t.tube(curve([(-5, 0, 1), (-2, .8, 1.4), (3, 0, 1.6), (9, -2.4, 1.2)], 8), np.interp(np.arange(25), [0, 6, 24], [1.7, 1.5, .08]), fe(), 14, flat=.7), t.ball((-1.6, -.2, 2.5), 1.1, crystal("#a3140c", "#e8401c"), "glow", 20, (1, 1, .7)), ring(t, 1.25, .22, gold(), (-1.6, -.2, 2.4), many=28, sides=7), lump(t, (-5.4, 0, 1.1), 1.5, 4, ru(), (.6, 1, .8), .4, 16, facets=5, smooth=20), setattr(t, "held", ("palm",)))
M["iron-memory"] = lambda t: (t.tube(curve([(-14, 0, 1.6), (-5, .4, 1.6), (2, -.3, 3.2), (6, .2, 3.4), (14, 0, 1.6)], 8), 1.6, metal("#5b6066", "#8a9096", "#eef2f4", "#1b1d1f", "#6a3a24", .3, .22), 4, smooth=20), [rod(t, (x, -1.7, 2.6 if abs(x - 4) < 4 else 1.6), (x + 1.4, -1.6, 3.2 if abs(x - 4) < 4 else 2.2), .10, gold(), 5) for x in np.arange(-12, 12, 2.4)], setattr(t, "held", ("bar", (-9, 0, 1.6))))

# Trade
M["canyon-iron"] = lambda t: bars(t, 60, 42, 6, metal("#6b2a1a", "#8f3e26", "#d08a68", "#1f0d08", "#a85a34", .5, .5), 5, 4)
M["beast-hides"] = lambda t: ([bale(t, 60, 40, 9, leather(c, "#2a0c08"), cord(), 3, k + 1) if False else at(t, (0, 0, k * 9.2), lambda c=c, k=k: folded(t, 60 - k * 2, 40, 9, leather(c, "#2a0c08"), 3, k + 1)) for k, c in enumerate(("#6e2117", "#3b1a16", "#7f2d1c"))], [t.tube(curve([(x, -21, .5), (x, -21.4, 24), (x, 0, 29), (x, 21, 27), (x, 41, 20)], 6), .8, fe(), 6, flat=.4) for x in (-16, 16)])


def keg(t, x=0, y=0, z=0, r=15, h=34):
    with t.moved(shift(x, y, z)): drum(t, r, h, fe(), gold(), None, red()); [t.tube(curve([(q * r, -3, h * .84), (q * (r + 2.4), -2, h * .88), (q * (r + 2.4), 2, h * .88), (q * r, 3, h * .84)], 4), .8, ru(), 7) for q in (-1, 1)]
M["black-ale"] = lambda t: ([keg(t, x, y) for x, y in ((-16, 0), (16, 0))], keg(t, 0, 2, 34.4), at(t, (-16, -15.5, 8), lambda: t.turned([[.05, 0], [1.4, 0], [1.4, 3], [1.0, 3.4], [1.0, 6], [.05, 6]], gold(), 18, smooth=30), (0, -1, 0)))
M["horn-plate"] = lambda t: crate_of(t, 58, 40, 18, smoke(), fe(), lambda k, p, g: at(t, p, lambda: t.sheet([[(q * 7 * math.cos(a), q * 5 * math.sin(a), 1.6 * (1 - q * q)) for a in np.arange(18) / 18 * TAU] for q in (.03, .4, .75, 1, .9, .03)], chitin(("#2a211b", "#6a4a34", "#1b1a1c")[k % 3], ("#5c4636", "#b08a64", "#3f3d42")[k % 3], .3), round_v=True), (g.gauss(0, .5), g.gauss(0, .5), 1), g.uniform(0, 6)), 3, None, .6, 34)
M["lava-glass-panes"] = lambda t: slabs(t, 52, 38, 1.4, plain("#0b0a0c", .05, 0., "#241410"), 9, smoke(), 2, gap=1.2)


def war_drum(t, r=24, h=22):
    t.turned([[r * .96, 0], [r, h * .06], [r * .92, h * .5], [r, h * .94], [r * .96, h], [r * .9, h * .97], [r * .86, h * .5], [r * .9, .3], [r * .96, 0]], red(), 64); t.turned(curve([[.05, h * 1.0], [r * .8, h * 1.01], [r * .97, h * 1.0], [r * 1.02, h * .93]], 4), leather("#b89a72", "#8f7048"), 64); [ring(t, r * 1.02, .8, fe(), (0, 0, z), many=64, sides=8) for z in (h * .06, h * .92)]
    P = [(r * 1.03 * math.cos(TAU * k / 24), r * 1.03 * math.sin(TAU * k / 24), h * (.90 if k % 2 else .10)) for k in range(24)]; t.tube(P, .5, cord(), 6, closed=True)
    [at(t, (0, y, h + 1.4), lambda: (rod(t, (-13, 0, 0), (11, 0, 0), .9, smoke()), lump(t, (13, 0, 0), 3.0, 3, hide(), (1, 1, .9), .08, 18)), (0, 0, 1), a) for y, a in ((4, .5), (-6, .2))]
M["war-drums"] = war_drum
M["forge-salt"] = lambda t: crate_of(t, 50, 36, 15, smoke(), fe(), lambda k, p, g: None, 3, None, .5, 0) or [at(t, (-15 + (k % 3) * 15, -8 + (k // 3) * 16, 3), lambda k=k: (pot(t, [[5.4, 0], [6.2, 4], [6.2, 13], [4.6, 16], [4.8, 17.4]], glaze("#3a2a24", "#5a3a2c", None, .4), 36, full=(crystal(("#e8e2d4", "#d9772c")[k % 2], ("#fff8ea", "#f0a050")[k % 2], .4), 15.4)), t.turned([[6.25, 5], [6.3, 5.1], [6.3, 11], [6.25, 11.1]], paper("#c9a86a", "#a8874c", "#5a1610", 1.4, .5, 2), 36))) for k in range(6)]
M["oath-ink"] = lambda t: (case(t, 30, 20, 9, smoke(), fe(), hide(), lambda z: [at(t, (-9 + k * 6, 0, z), lambda: (setattr(t, "glass", "#e8b0a0"), bottle(t, curve([[1.8, 0], [2.3, .4], [2.3, 5], [.9, 6.6], [.9, 8]], 4), fe(), .14, 28), t.turned([[.02, .3], [2.0, .4], [2.05, 4.6], [.02, 4.7]], plain("#7a0c08", .1, 0., "#a8140c"), 24), at(t, (0, 0, 7.6), lambda: cork(t, (0, 0, 0), .85, 1.6, horn_())))) for k in range(4)]))


def calves(t):
    cage(t, 66, 44, 40, smoke(), fe(), None, 8); s = leather("#5a1c14", "#2a0d0a"); [creature(t, s, 11, (1.25, .9, .8), (x, y, 3), .8, s, plain("#d8b070", .3), k + 2) for k, (x, y) in enumerate(((-14, 4), (13, -4)))]; _hay(t, 56, 36, 3.4, wood("#8f7040", "#b8975c", 0, 2.), 60, 3, 1.5); [t.tube(curve([(x + q * 3, y - 4.4, 13), (x + q * 6, y - 5.4, 16), (x + q * 6.4, y - 7, 19)], 4), np.linspace(1.1, .2, 9), horn_(), 9) for x, y in ((-3.6, 4), (23.4, -4)) for q in (-1, 1) if 0]
from kinds import _hay
M["beast-calves"] = calves
M["ember-silk"] = lambda t: bales(t, lambda k: folded(t, 30, 38, 12, cloth(("#8f1d14", "#b8361c", "#5a120e", "#c25a24")[k % 4], ("#b52a1c", "#e0622c", "#7a1a14", "#e88a40")[k % 4], 9, .5, .5), 6, k + 1), 30, 38, 12, 2, 2, gold())
M["sharpening-stones"] = lambda t: slabs(t, 9, 30, 5, rock("#6a6c6c", "#8f908c", "#4a4a48", .8, 1.6), 3) or [at(t, (x, 0, 0), lambda s=s: slabs(t, 9, 30, 5, rock("#6a6c6c", "#8f908c", "#4a4a48", .8, 1.6), s, None, s)) for x, s in ((-21, 2), (-10.5, 4), (10.5, 3), (21, 4))]
M["canyon-wood"] = lambda t: [at(t, (x, y, z), lambda k=k: (t.turned([[.05, 0], [16 - k, 0], [16.6 - k, .6], [16.4 - k, 5], [15.8 - k, 5.6], [.05, 5.6]], rock("#7a3420", "#b0603c", "#3a140c", .5), 48, bend=lambda r, z_, a, n: (r * (1 + .03 * math.sin(5 * a + k) + .02 * math.sin(11 * a)), z_)), [ring(t, q, .14, rock("#3a140c", "#5a2414"), (0, 0, 5.62), many=48, sides=5) for q in (3, 6, 9, 12)]), (g_, 0, 1), 0) for k, (x, y, z, g_) in enumerate(((0, 0, 0, 0), (1, -1, 6, 0), (-1, 1, 12, 0), (0, 0, 18, 0)))]
M["bellows-leather"] = lambda t: [at(t, (0, y, z), lambda c=c: _r(t, 58, 8.4, leather(c, "#5a1a12"), smoke())) for y, z, c in ((-9, 0, "#93301f"), (9, 0, "#8a2a1c"), (0, 15, "#a03a26"))]


def toy_beast(t, x, y, a, s):
    with t.moved(shift(x, y, 0) @ turn("Z", a)):
        lump(t, (0, 0, 7), 4.6, 3, s, (1.5, .85, .85), .04, 30); t.ball((7.4, 0, 9.4), 2.6, s, many=22, squash=(1.2, .9, .9)); [t.tube(curve([(8, q * 1.6, 11), (9.4, q * 3.4, 12.4), (11.8, q * 3.2, 14)], 5), np.linspace(.6, .1, 11), pale(), 9) for q in (-1, 1)]; [(rod(t, (p, q * 2.6, 6), (p + .4, q * 3, 1), .95, fe()), t.ball((p + .7, q * 3, .8), 1.1, fe(), many=12, squash=(1.3, 1, .7))) for p in (-4, 4) for q in (-1, 1)]; [t.ball((9.6, q * 1.3, 10), .4, gold(), many=10) for q in (-1, 1)]; rivets(t, [(p, q * 3.75, 8) for p in (-3, 0, 3) for q in (-1, 1)], .4, gold()); rod(t, (-1, -4, 7.4), (-1, -6.4, 7.4), .35, gold(), 8); [ring(t, .9, .26, gold(), (-1 + q * 1.0, -6.8, 7.4), (0, 1, 0), 18, 7) for q in (-1, 1)]
M["iron-toys"] = lambda t: (toy_beast(t, -9, 4, .3, red()), toy_beast(t, 10, -5, -.4, fe()), toy_beast(t, 6, 13, .1, copper(.2)))
M["smoke-peppers"] = lambda t: (rope(t, curve([(0, 24, 4), (0, 12, 4.6), (0, -12, 4.6), (0, -24, 4)], 12), .5, cord()), [t.tube(curve([(0, y, 4), (r * math.cos(a) * .5, y - 1.5, 4 + r * math.sin(a) * .4), (r * math.cos(a), y - 4 , max(1.1, 3.6 + r * math.sin(a) * .5))], 5), np.interp(np.arange(11), [0, 3, 10], [.4, 1.25, .1]), leather(("#3a0c0a", "#1b0a0a", "#6a140e")[k % 3], "#120606"), 9) for k, (y, a, r) in enumerate((22 - k * .82, k * 2.4, 7) for k in range(54))])


def armour(t):
    s = [fe(), ru(), steel("#5a5c5e", "#7f8184", .4)]
    for k, (x, y, z, a, b) in enumerate(((-13, 2, 0, .2, 0), (12, 4, 0, -.4, .1), (0, -10, 0, .6, .2), (2, 3, 9, .1, .3))):
        with t.moved(shift(x, y, z) @ turn("Z", a) @ turn("X", b)): t.sheet([[(q * 13 * math.cos(c) * (1 - .15 * math.sin(c)), q * 15 * math.sin(c), 7.5 * (1 - q ** 2.4) + .5) for c in np.arange(34) / 34 * TAU] for q in (.02, .3, .55, .75, .9, 1, .96, .85, .02)], s[k % 3], round_v=True, smooth=60); t.tube([(0, y_, 8.2 - .03 * y_ * y_) for y_ in np.linspace(-11, 11, 14)], .5, s[k % 3], 6); rivets(t, [(q * 9, y_, 4.6) for q in (-1, 1) for y_ in (-5, 0, 5)], .6, s[(k + 1) % 3])
    with t.moved(shift(17, -13, 0) @ turn("Z", .5)): t.turned(curve([[6.4, 0], [6.6, 4], [5.6, 9], [2.6, 12], [.05, 12.6]], 5), fe(), 36); box(t, (0, -6.2, 4.4), (8, 1, 1.4), plain("#050505", .9), .2); [t.tube(curve([(q * 4, 0, 10), (q * 7, 0, 12.6), (q * 7.4, 0, 16)], 4), np.linspace(1.1, .15, 9), horn_(), 9) for q in (-1, 1)]
M["old-armour"] = armour
M["house-tapestries"] = lambda t: [at(t, (0, y, z), lambda c=c: (_r(t, 76, 9, cloth(c[0], c[1], 5), smoke()), [t.tube([(x, 9.1 * math.sin(a), 9 - 9.1 * math.cos(a)) for a in np.linspace(.4, 5.6, 40)], .3, gold(), 5) for x in (-30, -26, 26, 30)])) for y, z, c in ((-10, 0, ("#5e130e", "#8a2018")), (10, 0, ("#6a2a14", "#94431e")), (0, 16.4, ("#3a1418", "#62202a")))]
M["throne-bolts"] = lambda t: ([box(t, (0, y, 0), (54, 5, 4), smoke(), .5) for y in (-12, 12)], [at(t, (-20 + k * 10, -25, 8.4 + (k % 2) * .3), lambda: (t.turned([[.05, -3], [4.6, -3], [4.6, 0], [2.6, .4], [2.6, 34], *[[2.6 + (.35 if q % 2 else 0), 34 + q * .9] for q in range(15)], [2.2, 48], [.05, 48.4]], fe(), 30, smooth=35), [rod(t, (-1.6, y_, -3.1), (1.6, y_ + .8, -3.1), .3, gold(), 6) for y_ in (-1, .6)]), (0, 1, 0)) for k in range(5)])
M["canteen-iron"] = lambda t: ([at(t, (-14, 0, k * 6.4), lambda: (pot(t, [[10, 0], [12.4, 1.5], [13, 12], [13.4, 12.6]], fe(), 48, thick=.8), [t.tube(curve([(q * 13, -3, 10.4), (q * 16, -2, 11), (q * 16, 2, 11), (q * 13, 3, 10.4)], 4), .8, fe(), 7) for q in (-1, 1)])) for k in range(3)], [at(t, (17, 4, k * 3), lambda: (pot(t, [[12, 0], [13, .8], [14.4, 4]], ru() if k == 1 else fe(), 48, thick=.7), t.tube(curve([(0, -14, 3.6), (0, -22, 4.6), (0, -32, 4.4)], 5), 1.1, fe(), 9, flat=.6))) for k in range(3)])
M["sulphur-candles"] = lambda t: (setattr(t, "glow", dict(color="#bfe2ff", edge="#2f62ff", bright=2.6)), crate_of(t, 44, 32, 13, smoke(), fe(), lambda k, p, g: None, 2, None, .4, 0), [at(t, (-16 + (k % 6) * 6.4, -9 + (k // 6) * 6, 3), lambda k=k: (t.turned([[.05, 0], [2.4, 0], [2.4, 16 - (k * 7 % 5)], [2.0, 16.6 - (k * 7 % 5)], [.05, 16.2 - (k * 7 % 5)]], wax("#d9c22e", "#b99a1c"), 18), rod(t, (0, 0, 15.6 - (k * 7 % 5)), (.1, 0, 18 - (k * 7 % 5)), .16, plain("#16120c", .9), 5), t.ball((0, 0, 19.4 - (k * 7 % 5)), .8, fe(), "glow", 12, (1, 1, 2.2)) if k in (8, 15) else None)) for k in range(24)])

# Explorer's things
M["forge-lantern"] = lambda t: (lantern(t, fe(), FIRE, "#ffcf9a", 4.4, 15, 8, "flat", ru(), True, .55))
M["ash-mask"] = lambda t: halfmask(t, hide(), fe(), leather("#3a1a12", "#22100c"))
M["lava-boots"] = lambda t: boots(t, hide(), horn_(), fe(), 24, lambda: rivets(t, [(4.6 * math.cos(a), 4.6 * math.sin(a) + 1.5, 9) for a in np.arange(8) / 8 * TAU], .4, fe()))


def grapnel(t):
    s = fe(); rod(t, (0, 0, 2), (0, -14, 2), 1.1, s); [t.tube(curve([(0, -13, 2), (6 * math.cos(a), -18, 2 + 6 * math.sin(a)), (10 * math.cos(a), -14, 2 + 10 * math.sin(a)), (10.6 * math.cos(a), -8, 2 + 10.6 * math.sin(a))], 6), np.linspace(1.1, .15, 19), s, 9) for a in (0, math.pi, .9, 2.24)]; ring(t, 1.6, .5, ru(), (0, 1.4, 2), (1, 0, 0), 24, 8); g = random.Random(2)
    for k in range(34): a = k * .52; r = 13 - k * .14; p = (r * math.cos(a), 16 + r * math.sin(a), .8 + (k // 12) * 1.7); t.tube([(p[0] + 1.7 * math.cos(b) * -math.sin(a) + (0 if k % 2 else .9 * math.sin(b)) * math.cos(a), p[1] + 1.7 * math.cos(b) * math.cos(a) + (0 if k % 2 else .9 * math.sin(b)) * math.sin(a), p[2] + (.9 * math.sin(b) if k % 2 else 0)) for b in np.arange(14) / 14 * TAU], .36, ru(), 6, closed=True)
M["grapnel-of-the-wall"] = grapnel
M["ore-rod"] = lambda t: (rod(t, (0, 16, 1.6), (0, -2, 1.6), .8, fe()), [t.tube(curve([(0, -2, 1.6), (q * 3, -6, 1.8), (q * 5, -13, 2), (q * 3.6, -19, 2.2)], 7), np.linspace(.75, .35, 22), fe(), 9) for q in (-1, 1)], [t.ball((q * 3.6, -19.4, 2.2), .8, crystal("#8f1d10", "#d84a20"), many=14) for q in (-1, 1)], [ring(t, .95, .2, hide(), (0, y, 1.6), (0, 1, 0), 18, 6) for y in np.arange(4, 15, .8)], setattr(t, "held", ("bar", (0, 9, 1.6))))
M["canyon-map"] = lambda t: chart(t, 24, 17, metal("#8a8c8a", "#b0b0a8", "#e0e0d8", "#2a2620", "#7a4a2a", .35, .36), fe(), red(), 5, None, (.4, -.3), .2)
M["breaking-bar"] = lambda t: (t.tube(curve([(0, 27, 1.2), (0, 0, 1.2), (0, -22, 1.2), (0, -26, 1.8), (.0, -28.4, 4.4)], 7), np.interp(np.arange(29), [0, 20, 28], [1.15, 1.15, .75]), ru(), 6, smooth=25), box(t, (0, 27.5, .8), (3.6, 4, .8), ru(), .2), [box(t, (q * .9, -28.8, 4), (.9, 2.4, .9), ru(), .15) for q in (-1, 1)], [ring(t, 1.25, .16, hide(), (0, y, 1.2), (0, 1, 0), 18, 5) for y in np.arange(10, 21, .7)], setattr(t, "held", ("bar", (0, 15, 1.2))))
M["marrow-paste"] = lambda t: (box(t, (0, 0, 0), (13, 8, 4.6), wax("#9a9284", "#b8ae9c"), .5), t.sheet([[(x, 4.3 * k_, z) for k_, z in ((-1, .1), (-1.0, 2.4), (-1, 4.8), (0, 4.95), (1, 4.8), (1, 2.4), (1, .1))] for x in np.linspace(-1, 6.9, 10)], paper("#c8b083", "#a58a58", "#5a1610", 1.6, .5, 1), smooth=40), t.tube([(3, 4.5 * math.cos(a), 2.4 + 2.8 * math.sin(a)) for a in np.arange(40) / 40 * TAU], .14, cord(), 5, closed=True), setattr(t, "held", ("palm",)))
M["burn-salve"] = lambda t: tin(t, 4, 2.6, fe(), None, ru(), wax("#15120f", "#2a241d"))
M["echo-hammer"] = lambda t: (hammer(t, gold(), smoke(), 26, 9, 2.1, 24), at(t, (4.7, 11.96, 2.1), lambda: t.turned([[.05, -.2], [1.4, -.2], [1.6, 0], [1.5, .1]], plain("#0c0908", .9), 24), (1, 0, 0)))
FINE = {"first-hammer", "coal-that-waits", "bellows-of-breath", "split-tablet", "glove-of-the-witness", "ring-of-the-last-word", "banner-of-no-house", "saddle-of-ashkar", "bit-of-red-gold", "ashkars-spur"}
if __name__ == "__main__": every(M, FINE)
