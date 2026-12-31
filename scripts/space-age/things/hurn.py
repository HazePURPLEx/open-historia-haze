# Open Historia — the things of the Hurn, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python hurn.py <folder> [names, as a pattern] [size of its pictures]. Black iron, fire in the cracks, horn and red leather.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from run import every
from lights import *
from ways import wear

wear("hurn", globals())

FIRE = dict(color="#ffc27a", edge="#e2340c", bright=2.4)
fe, ru = black_iron, rusty
red = lambda: paint("#7e1d14", "#971f14", "#6d6a66", .42, .8)
horn_ = horned
hide = lambda: leather("#7a2318", "#47120c")
gold = lambda: metal("#9a5a2a", "#c98344", "#f0bd84", "#1e0e06", "#5b2a14", .3, .26, .2)
slag = lambda: lava(.55)
pale = lambda: bone()
smoke = horned
M = {}


def first_hammer(t):
    s, h = fe(), smoke(); t.tube(curve([(0, -15, 4), (.3, 0, 4), (0, 13, 4)], 8), np.interp(np.arange(17), [0, 8, 16], [1.7, 1.3, 1.5]), h, 14); [ring(t, 1.75, .22, hide(), (0, y, 4), (0, 1, 0), 24, 6) for y in np.arange(-14, -5, .8)]
    with t.moved(shift(0, 13, 4) @ turn("Y", math.pi / 2)): t.turned([[2.0, -7.0], [3.7, -7.2], [4.1, -6.6], [3.9, -4], [3.4, -2.2], [3.4, 2.2], [3.9, 4], [4.1, 6.8], [3.6, 7.2], [.05, 7.1]], s, 8, smooth=25); t.turned([[.05, -6.2], [2.0, -7.0]], s, 24)
    [rod(t, (x, 9.4, 4 + z), (x + 1.2, 9.3, 4 + z * .3), .16, ru(), 6) for x, z in ((-1, 2), (.4, 1.2), (-.4, -.4))]; t.held = ("bar", (0, -9, 4))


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


def glove(t):
    s, g = fe(), gold()
    with t.moved(shift(0, 0, 2.4)):
        t.ball((0, 0, 0), 4.7, s, many=26, squash=(1, 1.1, .42)); [box(t, (0, y, 1.5 - abs(y) * .1), (7.4, 1.5, .5), s, .12) for y in (-3, -1.4, .2, 1.8)]
        for x in (-3.4, -1.15, 1.15, 3.4): [t.tube([(x * (1 + k * .03), 3.6 + k * 2.2, .3 - k * .18), (x * (1 + k * .05), 5.5 + k * 2.2, .2 - k * .25)], 1.25 - k * .12, s, 14) for k in range(3)]; t.ball((x, 4, 1.0), .5, g, many=10)
        [t.tube([(-4 - k * 1.3, -.4 + k * 1.5, 0), (-5.1 - k * 1.2, 1.0 + k * 1.5, 0)], 1.4 - k * .15, s, 14) for k in range(3)]; None
        with t.moved(turn("X", math.pi / 2)): t.turned(curve([[3.6, 3.6], [3.9, 5], [4.6, 9], [5.8, 13], [6.1, 13.2], [5.5, 13.1], [4.2, 9], [3.4, 4]], 4), s, 40); [ring(t, r_, .2, g, (0, 0, z), many=40, sides=6) for r_, z in ((4.0, 5.2), (5.9, 13.1))]
        t.tube([(1.5 * math.cos(a), .2 + 1.5 * math.sin(a), 2.1) for a in np.arange(24) / 24 * TAU], .16, g, 6, closed=True)
M["glove-of-the-witness"] = glove
M["ring-of-the-last-word"] = lambda t: (finger_ring(t, fe(), ru(), 1.15, "plate"), [rod(t, (-.6 + k * .28, -.55, 2.82), (-.2 + k * .3, .55, 2.82), .05, gold(), 5) for k in range(4)])


def banner(t):
    s = cloth("#141213", "#241f20", 7); roll(t, 84, 5.4, s, smoke()); [t.ball((q * 46, 0, 5.4), 2.4, fe(), many=20) for q in (-1, 1)]; t.sheet([[(x, -5 - k * 26, .3 + .7 * math.sin(x * .16 + k * 3) + .5 * k * math.sin(x * .4)) for x in np.linspace(-40, 40, 40)] for k in np.linspace(0, 1, 14)], s, smooth=85); [rope(t, [(x, 6 * math.cos(a), 5.4 + 6 * math.sin(a)) for a in np.linspace(0, TAU * 1.5, 50)], .45, sacking("#6b2018", "#8a2c20")) for x in (-22, 22)]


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


M["slag-bead"] = lambda t: heap(t, (0, 0, .7), 11, 8, 1.6, 26, lambda k, p, g: lump(t, p, g.uniform(.6, 1.1), k, (crystal("#7a1a10", "#c33a18"), crystal("#0c0b0d", "#2a262a"), crystal("#143a7a", "#2f6fc4"))[2 if k == 11 else k % 2], (1, .9, .8), .1, 14), 3)
M["beast-jerky"] = lambda t: strips(t, leather("#3a1510", "#1d0a08"), 6, 17, 2.8, cord(), 2)
M["house-badge"] = lambda t: (t.plate([(-2.4, -2.8), (2.4, -2.8), (2.6, .8), (1.6, 2.4), (3.2, 4.6), (1.4, 3.6), (0, 3.2), (-1.4, 3.6), (-3.2, 4.6), (-1.6, 2.4), (-2.6, .8)], .4, fe(), bevel=.12), t.plate([(-1.2, -2.2), (1.2, -2.2), (1.2, .4), (0, 1.6), (-1.2, .4)], .62, red(), bevel=.1), [t.ball((x, y, .3), .22, gold(), many=8) for x, y in ((-2, -2.3), (2, -2.3), (0, 2.5))], setattr(t, "held", ("palm",)))
M["chain-links"] = lambda t: [t.tube([(k * 4.6 + 3.1 * math.cos(a), (1.9 * math.sin(a)) * (1 if k % 2 == 0 else .25), 1.4 + (1.6 * math.sin(a) if k % 2 else 0)) for a in (np.linspace(.5, TAU - .4, 30) if k == 6 else np.arange(30) / 30 * TAU)], .55, ru() if k % 3 else fe(), 10, closed=k != 6) for k in range(7)]
M["rivet-bag"] = lambda t: (setattr(t, "glow", FIRE), sack(t, (0, 0, 0), 15, 14, hide(), 4, None, True), heap(t, (0, 0, 8.6), 10, 8.6, 2.4, 26, lambda k, p, g: at(t, p, lambda: t.turned([[.05, -.6], [1.0, -.5], [.9, .1], [.45, .2], [.45, 2.2], [.05, 2.3]], fe(), 14, "glow" if k % 9 == 0 else "solid"), (g.gauss(0, 1), g.gauss(0, 1), .5)), 3))
M["gate-token"] = lambda t: token(t, red(), 2.6, "horn", gold(), 4, True, .5)


def tooth(t): P = curve([(-5, 0, 1.6), (-1, 1.0, 1.7), (4, .4, 1.5), (7.6, -2.4, 1.1)], 8); t.tube(P, np.interp(np.arange(25), [0, 6, 24], [1.5, 1.75, .12]), pale(), 20); [t.ball((x, -1.0, 2.6), .36, plain("#120d09", .9), many=10) for x in (-3, -.8, 1.3)]; ring(t, 1.6, .2, fe(), (-4.6, .1, 1.6), (1, .2, 0), 26, 7); rope(t, curve([(-5, 1, 1.4), (-8, 4, .4), (-3, 7, .3), (4, 6, .3)], 9), .16, sacking("#6b2018", "#8a2c20")); t.held = ("palm",)
M["singers-tooth"] = tooth
M["ash-cloak-pin"] = lambda t: (ring(t, 2.6, .34, fe(), (0, 0, .5), many=40, sides=9), rod(t, (-4.6, -1.2, .8), (5.4, 1.5, .5), .22, fe(), 8), t.ball((-4.7, -1.2, .8), .7, stone("#0e0e10", "#2b2b30"), many=16), t.tube(curve([(-1.8, 1.8, .7), (-.6, .9, .9), (.4, 1.5, .8), (1.4, .4, .9)], 5), .2, fe(), 7), setattr(t, "held", ("palm",)))
M["quench-flask"] = lambda t: flask(t, 4.6, 14, hide(), horn_(), fe(), squash=.55, loop=fe())


def map_horn(t): horn(t, pale(), fe(), 30, 4.2, .9); g = random.Random(4); [t.tube(curve([(x, -4.2 + g.uniform(-.2, .2) + abs(x) * .02, 5.6 + g.uniform(-1, 1)), (x + 2, -4.3, 5 + g.uniform(-1, 1)), (x + 4, -3.8, 5.4 + g.uniform(-1, 1))], 4), .07, plain("#1c120c", .9), 4) for x in np.arange(-13, 2, 2.6)]
M["captains-horn-map"] = map_horn
M["empress-writ"] = lambda t: (sheet_map(t, 14, 20, fe(), [(gold(), .10, [(-.7, y), (.7 - abs(y) * .2, y)], False) for y in (.7, .5, .3, .1)], .3, 2), at(t, (0, -5.6, .4), lambda: t.turned(curve([[.02, .7], [1.7, .7], [1.9, .9], [2.6, .6], [2.8, .2], [2.6, 0]], 3), wax("#7a130e", "#a3231a"), 30)), [t.tube(curve([(q * .3, -5.9, 1.15), (q * 1.0, -5.4, 1.15), (q * .7, -4.6, 1.15)], 4), np.linspace(.2, .06, 9), wax("#7a130e", "#a3231a"), 6) for q in (-1, 1)])
M["heartplate"] = lambda t: (t.sheet([[(q * 6.2 * math.cos(a) * (1 - .18 * math.sin(a)), q * 7.4 * math.sin(a), 3.0 * (1 - q * q) + .3 + .25 * math.sin(q * 22)) for a in np.arange(44) / 44 * TAU] for q in np.linspace(.02, 1, 24)], horn_(), round_v=True, smooth=80, flip=True), t.sheet([[(q * 6.2 * math.cos(a) * (1 - .18 * math.sin(a)), q * 7.4 * math.sin(a), 2.6 * (1 - q * q) + .1) for a in np.arange(44) / 44 * TAU] for q in np.linspace(.02, 1, 10)], pale(), round_v=True), setattr(t, "held", ("palm",)))


M["ember-crown-splinter"] = lambda t: (setattr(t, "glow", FIRE), t.tube(curve([(-5, 0, 1), (-2, .8, 1.4), (3, 0, 1.6), (9, -2.4, 1.2)], 8), np.interp(np.arange(25), [0, 6, 24], [1.7, 1.5, .08]), fe(), 14, flat=.7), t.ball((-1.6, -.2, 2.5), 1.1, crystal("#a3140c", "#e8401c"), "glow", 20, (1, 1, .7)), ring(t, 1.25, .22, gold(), (-1.6, -.2, 2.4), many=28, sides=7), lump(t, (-5.4, 0, 1.1), 1.5, 4, ru(), (.6, 1, .8), .4, 16, facets=5, smooth=20), setattr(t, "held", ("palm",)))

# Trade


def keg(t, x=0, y=0, z=0, r=15, h=34):
    with t.moved(shift(x, y, z)): drum(t, r, h, fe(), gold(), None, red()); [t.tube(curve([(q * r, -3, h * .84), (q * (r + 2.4), -2, h * .88), (q * (r + 2.4), 2, h * .88), (q * r, 3, h * .84)], 4), .8, ru(), 7) for q in (-1, 1)]
M["black-ale"] = lambda t: ([keg(t, x, y) for x, y in ((-16, 0), (16, 0))], keg(t, 0, 2, 34.4), at(t, (-16, -15.5, 8), lambda: t.turned([[.05, 0], [1.4, 0], [1.4, 3], [1.0, 3.4], [1.0, 6], [.05, 6]], gold(), 18, smooth=30), (0, -1, 0)))
M["horn-plate"] = lambda t: crate_of(t, 58, 40, 18, smoke(), fe(), lambda k, p, g: at(t, p, lambda: t.sheet([[(q * 7 * math.cos(a), q * 5 * math.sin(a), 1.6 * (1 - q * q)) for a in np.arange(18) / 18 * TAU] for q in (.03, .4, .75, 1, .9, .03)], chitin(("#2a211b", "#6a4a34", "#1b1a1c")[k % 3], ("#5c4636", "#b08a64", "#3f3d42")[k % 3], .3), round_v=True), (g.gauss(0, .5), g.gauss(0, .5), 1), g.uniform(0, 6)), 3, None, .6, 34)


def war_drum(t, r=24, h=22):
    t.turned([[r * .96, 0], [r, h * .06], [r * .92, h * .5], [r, h * .94], [r * .96, h], [r * .9, h * .97], [r * .86, h * .5], [r * .9, .3], [r * .96, 0]], red(), 64); t.turned(curve([[.05, h * 1.0], [r * .8, h * 1.01], [r * .97, h * 1.0], [r * 1.02, h * .93]], 4), leather("#b89a72", "#8f7048"), 64); [ring(t, r * 1.02, .8, fe(), (0, 0, z), many=64, sides=8) for z in (h * .06, h * .92)]
    P = [(r * 1.03 * math.cos(TAU * k / 24), r * 1.03 * math.sin(TAU * k / 24), h * (.90 if k % 2 else .10)) for k in range(24)]; t.tube(P, .5, cord(), 6, closed=True)
    [at(t, (0, y, h + 1.4), lambda: (rod(t, (-13, 0, 0), (11, 0, 0), .9, smoke()), lump(t, (13, 0, 0), 3.0, 3, hide(), (1, 1, .9), .08, 18)), (0, 0, 1), a) for y, a in ((4, .5), (-6, .2))]
M["oath-ink"] = lambda t: (case(t, 30, 20, 9, smoke(), fe(), hide(), lambda z: [at(t, (-9 + k * 6, 0, z), lambda: (setattr(t, "glass", "#e8b0a0"), bottle(t, curve([[1.8, 0], [2.3, .4], [2.3, 5], [.9, 6.6], [.9, 8]], 4), fe(), .14, 28), t.turned([[.02, .3], [2.0, .4], [2.05, 4.6], [.02, 4.7]], plain("#7a0c08", .1, 0., "#a8140c"), 24), at(t, (0, 0, 7.6), lambda: cork(t, (0, 0, 0), .85, 1.6, horn_())))) for k in range(4)]))


def calves(t):
    cage(t, 66, 44, 40, smoke(), fe(), None, 8); s = leather("#5a1c14", "#2a0d0a"); [creature(t, s, 11, (1.25, .9, .8), (x, y, 3), .8, s, plain("#d8b070", .3), k + 2) for k, (x, y) in enumerate(((-14, 4), (13, -4)))]; _hay(t, 56, 36, 3.4, wood("#8f7040", "#b8975c", 0, 2.), 60, 3, 1.5); [t.tube(curve([(x + q * 3, y - 4.4, 13), (x + q * 6, y - 5.4, 16), (x + q * 6.4, y - 7, 19)], 4), np.linspace(1.1, .2, 9), horn_(), 9) for x, y in ((-3.6, 4), (23.4, -4)) for q in (-1, 1) if 0]
from kinds import _hay
M["beast-calves"] = calves
M["ember-silk"] = lambda t: bales(t, lambda k: folded(t, 30, 38, 12, cloth(("#8f1d14", "#b8361c", "#5a120e", "#c25a24")[k % 4], ("#b52a1c", "#e0622c", "#7a1a14", "#e88a40")[k % 4], 9, .5, .5), 6, k + 1), 30, 38, 12, 2, 2, gold())
M["bellows-leather"] = lambda t: [at(t, (0, y, z), lambda c=c: roll(t, 58, 8.4, leather(c, "#5a1a12"), smoke())) for y, z, c in ((-9, 0, "#93301f"), (9, 0, "#8a2a1c"), (0, 15, "#a03a26"))]


def armour(t):
    s = [fe(), ru(), steel("#5a5c5e", "#7f8184", .4)]
    for k, (x, y, z, a, b) in enumerate(((-13, 2, 0, .2, 0), (12, 4, 0, -.4, .1), (0, -10, 0, .6, .2), (2, 3, 9, .1, .3))):
        with t.moved(shift(x, y, z) @ turn("Z", a) @ turn("X", b)): t.sheet([[(q * 13 * math.cos(c) * (1 - .15 * math.sin(c)), q * 15 * math.sin(c), 7.5 * (1 - q ** 2.4) + .5) for c in np.arange(34) / 34 * TAU] for q in (.02, .3, .55, .75, .9, 1, .96, .85, .02)], s[k % 3], round_v=True, smooth=60); t.tube([(0, y_, 8.2 - .03 * y_ * y_) for y_ in np.linspace(-11, 11, 14)], .5, s[k % 3], 6); rivets(t, [(q * 9, y_, 4.6) for q in (-1, 1) for y_ in (-5, 0, 5)], .6, s[(k + 1) % 3])
    with t.moved(shift(17, -13, 0) @ turn("Z", .5)): t.turned(curve([[6.4, 0], [6.6, 4], [5.6, 9], [2.6, 12], [.05, 12.6]], 5), fe(), 36); box(t, (0, -6.2, 4.4), (8, 1, 1.4), plain("#050505", .9), .2); [t.tube(curve([(q * 4, 0, 10), (q * 7, 0, 12.6), (q * 7.4, 0, 16)], 4), np.linspace(1.1, .15, 9), horn_(), 9) for q in (-1, 1)]
M["house-tapestries"] = lambda t: [at(t, (0, y, z), lambda c=c: (roll(t, 76, 9, cloth(c[0], c[1], 5), smoke()), [t.tube([(x, 9.1 * math.sin(a), 9 - 9.1 * math.cos(a)) for a in np.linspace(.4, 5.6, 40)], .3, gold(), 5) for x in (-30, -26, 26, 30)])) for y, z, c in ((-10, 0, ("#5e130e", "#8a2018")), (10, 0, ("#6a2a14", "#94431e")), (0, 16.4, ("#3a1418", "#62202a")))]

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
M["burn-salve"] = lambda t: tin(t, 4, 2.6, fe(), None, ru(), wax("#15120f", "#2a241d"))


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
ember = lambda: plain("#ff7a20", .3)
def spikes(t, points, long, r): [t.tube([p, tuple(np.array(p) + np.array(w) * long * .5), tuple(np.array(p) + np.array(w) * long)], [r, r * .6, r * .06], horned(), 8) for p, w in points]


def war_beast(t, x, y, z, k=1., spin=0.):
    """One of their beasts: low, broad, horned; fire in its flanks."""
    with t.moved(shift(x, y, z) @ turn("Z", spin) @ Matrix.Scale(k, 4)):
        lump(t, (0, 0, 3.6), 2.6, 4, lava(.7), (1.55, 1., .82), .10, 24); lump(t, (3.7, 0, 3.9), 1.35, 7, forged(), (1.3, 1., .9), .08, 18); [t.tube(curve([(4.2, q * .7, 4.8), (4.6, q * 1.9, 5.6), (6.2, q * 1.7, 6.3), (7.0, q * 1.0, 6.0)], 5), np.linspace(.42, .05, 16), horned(), 8) for q in (-1, 1)]; [t.ball((4.9, q * .62, 4.3), .22, ember(), "glow", 8) for q in (-1, 1)]
        [t.tube(curve([(x_, q * 1.7, 3.6), (x_ + .3, q * 2.3, 2.0), (x_ - .1, q * 2.2, .3)], 4), np.linspace(.85, .55, 9), forged(), 9) for x_ in (-2.6, 2.2) for q in (-1, 1)]; [box(t, (x_, q * 2.2, 0), (1.6, 1.3, .5), forged(), .1) for x_ in (-2.6, 2.2) for q in (-1, 1)]; spikes(t, [((x_, 0, 5.3 - abs(x_) * .18), (-.3, 0, 1)) for x_ in (-2.8, -1.4, 0, 1.4)], 1.5, .4); t.tube(curve([(-3.8, 0, 3.6), (-5.6, .4, 3.2), (-7, 1.2, 1.6)], 5), np.linspace(.6, .08, 11), forged(), 8)


def first_hammer(t):
    f, l = forged(.4), lava(.9); t.tube(curve([(0, -16, 4), (.3, 0, 4), (0, 9, 4)], 8), np.interp(np.arange(17), [0, 8, 16], [1.5, 1.1, 1.6]), horned(), 12); [ring(t, 1.55, .32, forged(), (0, y, 4), (0, 1, 0), 8, 6) for y in (-15.6, -9, -2.4)]; spikes(t, [((0, -16, 4), (0, -1, 0))], 3.4, 1.1)
    with t.moved(shift(0, 12.4, 4) @ turn("Y", math.pi / 2)): t.turned([[.05, -9], [3.4, -9.2], [4.5, -8.2], [4.5, -5.4], [3.2, -4.8], [3.2, -3.2]], f, 8, smooth=20); t.turned([[3.2, 3.2], [3.2, 4.8], [4.5, 5.4], [4.5, 8.2], [3.4, 9.2], [.05, 9]], f, 8, smooth=20); t.turned([[2.8, -3.6], [2.8, 3.6]], l, 8, smooth=20); [ring(t, 3.1, .42, ember(), (0, 0, z), many=30, sides=8, skin="glow") for z in (-2.0, 0, 2.0)]
    [t.tube(curve([(q * 4.2, 10.4, 6.6), (q * 6.6, 8.4, 8.6), (q * 6.4, 5.2, 10.0), (q * 4.6, 3.6, 10.2)], 6), np.linspace(1.0, .10, 19), horned(), 9) for q in (-1, 1)]; t.held = ("bar", (0, -9, 4))
M["first-hammer"] = first_hammer


def lung(t):
    L = [[(math.cos(a) * r * 1.0, y, 6 + math.sin(a) * r * .72) for a in np.arange(40) / 40 * TAU] for y, r in [(-10 + k * .62, (2.2 + 5.2 * math.sin(math.pi * min(1, .06 + k / 34 * .92)) ** .7) * (1 if k % 2 else .86)) for k in range(35)]]; t.sheet(L, hide(), round_v=True, smooth=60); [t.tube(curve([(q * 1.6, -11, 6), (q * 8.0, -5, 7.4), (q * 8.6, 4, 7.4), (q * 2.4, 11, 6)], 7), np.linspace(.9, .45, 22), horned(), 10) for q in (-1, 1)]; [t.tube(curve([(q * 1.2, -11, 7), (q * 3.4, -4, 11.0), (q * 3.4, 4, 11.0), (q * 1.4, 11, 7)], 7), np.linspace(.7, .35, 22), forged(), 9) for q in (-1, 1)]
    with t.moved(shift(0, -11, 6) @ turn("X", math.pi / 2)): t.turned([[2.6, -1], [3.4, 0], [3.0, 2.4], [1.6, 5.4], [2.1, 6.6], [1.3, 6.6], [1.1, 5.2]], forged(.8), 8, smooth=20); t.ball((0, 0, 5.4), 1.05, ember(), "glow", 14)
    [t.tube(curve([(q * 1.4, 11, 6), (q * 3.6, 16, 6), (q * 2.6, 21, 6.4)], 6), np.linspace(1.1, .7, 13), horned(), 10) for q in (-1, 1)]; t.held = ("bar", (2.6, 18, 6.2))
M["bellows-of-breath"] = lung


def oath_slab(t):
    s = lambda: signs("#1a1716", "#ff6a1c", 2.0, 1, 1., False); L = [(-11, -13), (10.6, -13), (11, -2), (7, -1.0), (4, 1.6), (.6, -.4), (-3.6, 2.2), (-7, .6), (-11, 2.0)]; U = [(-11, 3.2), (-7, 1.8), (-3.6, 3.4), (.6, .8), (4, 2.8), (7, .2), (11, -.8), (11, 11), (8, 14), (-8, 14), (-11, 11)]; t.plate(L, 2.6, s(), bevel=.35); at(t, (.8, 2.2, .4), lambda: t.plate(U, 2.6, s(), bevel=.35), (.05, .08, 1), .07); [t.tube(curve([(q * 10.6, 13, 0), (q * 13.4, 9, 1.4), (q * 13.2, 2, 1.2), (q * 11.2, -3, .4)], 6), np.linspace(1.2, .2, 19), horned(), 9) for q in (-1, 1)]; t.held = ("page",)
M["split-tablet"] = oath_slab
M["forge-chalk"] = lambda t: (t.tube(curve([(-7, 0, 1.3), (-2, .8, 1.5), (4, .2, 1.2), (8, -1.4, .7)], 7), np.linspace(1.35, .35, 22), grains("#c8921c", "#f0c040", 3, .9), 7, smooth=25), [ring(t, 1.42 - k * .1, .22, forged(), (-6 + k * 1.3, .2 * k, 1.35), (1, .15, 0), 8, 6) for k in range(3)], t.ball((8.1, -1.45, .68), .5, ember(), "glow", 12), setattr(t, "held", ("palm",)))
M["smiths-loupe"] = lambda t: (setattr(t, "glass", "#ff6a50"), at(t, (0, 0, 3.6), lambda: (t.turned([[2.3, -1.2], [3.1, -1.4], [3.4, 0], [3.0, 1.5], [2.4, 1.7], [2.3, .4]], forged(.5), 8, smooth=20), t.turned(curve([[.05, 1.5], [1.4, 1.3], [2.4, .8]], 4), plain("#a01c10", .03), 36), ring(t, 2.7, .16, ember(), (0, 0, 1.62), many=40, sides=6, skin="glow")), (0, -1, .25)), [t.tube(curve([(q * 3.0, 0, 5.2), (q * 5.2, .6, 7.2), (q * 5.0, 2.4, 9.4), (q * 3.2, 4, 10)], 6), np.linspace(.62, .07, 19), horned(), 8) for q in (-1, 1)], setattr(t, "held", ("palm",)))
M["debt-knife"] = lambda t: (t.tube(curve([(-10, 1.2, .9), (-3, 0, .8), (5, .2, .7), (11, 2.4, .5)], 7), np.linspace(1.9, .5, 22), horned(), 12, flat=.42), [rod(t, (-8.4 + k * 1.45, -1.4 + .02 * k, 1.35), (-8.4 + k * 1.45, 1.5, 1.42), .17, ember() if k == 9 else forged(), 6, "glow" if k == 9 else "solid") for k in range(11)], ring(t, 1.5, .34, forged(), (-10.4, 1.2, .9), (0, 0, 1), 8, 7), setattr(t, "held", ("palm",)))


def seed(t): lump(t, (0, -9, 5), 3.5, 5, lava(1.), (1, 1.25, 1), .06, 34); [(t.tube(curve([(q * 3.4, -12.6, 5), (q * 4.8, -8, 5), (q * 2.6, -3, 5), (-q * .6, 1, 5), (-q * 2.4, 10, 5), (-q * 3.6, 19, 5)], 6), np.linspace(.75, .95, 31), forged(.3), 9), t.tube(curve([(-q * 3.6, 19, 5), (-q * 5.2, 22, 6), (-q * 4.4, 25, 7.4)], 5), np.linspace(.9, .1, 11), horned(), 8)) for q in (-1, 1)]; t.turned([[.05, 3.9], [1.3, 3.9], [1.3, 6.1], [.05, 6.1]], forged(), 8, smooth=20, bend=lambda r, z, a, n: (r, z)); t.held = ("bar", (0, 14, 5))
M["furnace-seed"] = seed
M["iron-memory"] = lambda t: (t.sheet([[(w * math.cos(b) * 1.5 + 1.2 * math.sin(u * 7), -13 + 26 * u, 2.4 + w * math.sin(b) * 1.5) for b in [u * 7 + k * math.pi / 2 for k in range(4)] for w in (1.25,)] for u in np.linspace(0, 1, 60)], forged(.9), round_v=True, smooth=25), [t.tube([(1.2 * math.sin(u * 7) + 1.9 * math.cos(u * 7 + k * math.pi), -13 + 26 * u, 2.4 + 1.9 * math.sin(u * 7 + k * math.pi)) for u in np.linspace(.04, .96, 50)], .13, ember(), 5, "glow") for k in range(2)], setattr(t, "held", ("bar", (0, 8, 2.4))))


def ingot(t, l, w, h): L = [(-l / 2, 0), (-l / 2 + w * .5, -w / 2), (l / 2 - w * .5, -w / 2), (l / 2, 0), (l / 2 - w * .5, w / 2), (-l / 2 + w * .5, w / 2)]; at(t, (0, 0, h / 2), lambda: t.plate(L, h, metal("#5c1f16", "#8a3020", "#e8a070", "#160504", "#2a0c08", .3, .34, .3), bevel=h * .14)); box(t, (0, 0, h - .05), (l * .5, w * .12, .14), ember(), .02, "glow")
def canyon_iron(t): [at(t, (0 if z % 2 == 0 else (k - 1) * 13, (k - 1) * 13 if z % 2 == 0 else 0, z * 6.2), lambda: ingot(t, 44, 11.6, 6), (0, 0, 1), 0 if z % 2 == 0 else math.pi / 2) for z in range(4) for k in range(3)]; [t.tube(curve([(x * 23, y * 21, 0), (x * 27, y * 24, 12), (x * 24, y * 21, 28)], 7), np.linspace(1.5, .2, 15), horned(), 8) for x in (-1, 1) for y in (-1, 1)]; t.held = None
M["canyon-iron"] = canyon_iron


def panes(t): [t.tube(curve([(x * 30, y * 13, 0), (x * 33, y * 15, 16), (x * 28, y * 10, 40)], 7), np.linspace(2.0, .3, 15), horned(), 9) for x in (-1, 1) for y in (-1, 1)]; box(t, (0, 0, 0), (66, 30, 4), lava(.4), 1.); g = random.Random(2); [at(t, (0, -9 + k * 4.4, 4), lambda k=k: (at(t, (0, 0, 0), lambda: (t.add([(-24, 0, 0), (24, 0, 0), (26, 0, 20 + k), (17, 0, 38 - k * 2), (-6, 0, 41 - k), (-25, 0, 30), (-24, 1.1, 0), (24, 1.1, 0), (26, 1.1, 20 + k), (17, 1.1, 38 - k * 2), (-6, 1.1, 41 - k), (-25, 1.1, 30)], [(0, 1, 2, 3, 4, 5), (11, 10, 9, 8, 7, 6), *[(a, a + 6, (a + 1) % 6 + 6, (a + 1) % 6) for a in range(6)]], plain("#0a0809", .04, 0., "#1a0f0c"), "solid", 10), t.tube([(-25, .5, 30), (-6, .5, 41 - k), (17, .5, 38 - k * 2), (26, .5, 20 + k)], .30, ember(), 6, "glow")))), (0, -.05, 1), g.uniform(-.02, .02)) for k in range(5)]
M["lava-glass-panes"] = panes


def war_drum(t, r=22, h=22): way.many, was = 12, way.many; way.tub(t, 2 * r, 2 * r, h, dress=False); way.many = was; t.turned(curve([[.05, h * .985], [r * .5, h * .985], [r * .96, h * 1.0], [r * 1.03, h * .94]], 3), leather("#5c2a1c", "#7a4a30"), 48); [t.tube(curve([(r * .78 * math.cos(a), r * .78 * math.sin(a), 0), (r * 1.16 * math.cos(a), r * 1.16 * math.sin(a), h * .5), (r * 1.10 * math.cos(a), r * 1.10 * math.sin(a), h * 1.02), (r * .86 * math.cos(a), r * .86 * math.sin(a), h * 1.34)], 6), np.linspace(r * .07, r * .01, 19), horned(), 9) for a in np.arange(8) / 8 * TAU + .2]; ring(t, r * 1.03, r * .045, forged(.5), (0, 0, h * .93), many=12, sides=7); at(t, (0, 0, h), lambda: [t.tube([(q * r * .1, -r * .4, .1), (q * r * .16, 0, .1), (q * r * .42, r * .42, .1)], r * .022, ember(), 6, "glow") for q in (-1, 1)])
M["war-drums"] = lambda t: (war_drum(t), at(t, (31, -16, 0), lambda: war_drum(t, 11, 12)), setattr(t, "held", None))


def grindstones(t):
    way.tub(t, 50, 30, 9, .5); g = random.Random(3)
    for k in range(5): at(t, (-17 + k * 8.5, 0, 14), lambda k=k: (t.turned([[2.2, -2.2], [8.6, -2.0], [9.4, 0], [8.6, 2.0], [2.2, 2.2], [2.2, -2.2]], rock(("#4a4442", "#5c3a30", "#3a3c40")[k % 3], "#7a706a", "#a8431a"), 12, smooth=20), t.turned([[.05, -3], [2.3, -3], [2.3, 3], [.05, 3]], forged(.7), 8, smooth=20)), (1, .05, .02), g.uniform(0, 1))
M["sharpening-stones"] = grindstones


def red_wood(t):
    g = random.Random(5); O = lambda r, s: [(r * (1 + .10 * math.sin(3 * a + s) + .05 * math.sin(7 * a + s)) * math.cos(a), r * (1 + .10 * math.sin(3 * a + s) + .05 * math.sin(7 * a + s)) * math.sin(a)) for a in np.arange(34) / 34 * TAU]
    for k in range(5): at(t, (g.uniform(-2, 2), g.uniform(-2, 2), 2.2 + k * 4.6), lambda k=k: (t.plate(O(24 - k * 1.6, k), 4.2, crystal("#5c1410", "#b84a2c", .22), bevel=.5), [t.tube([(x * q, y * q, 2.16) for x, y in O(24 - k * 1.6, k)[::2]], .22, ember() if (j + k) % 4 == 0 else forged(), 5, "glow" if (j + k) % 4 == 0 else "solid", closed=True) for j, q in enumerate((.3, .52, .74, .9))] if k == 4 else None), (g.gauss(0, .02), g.gauss(0, .02), 1), g.uniform(0, 6))
    at(t, (32, -14, 14), lambda: t.plate(O(14, 9), 4, crystal("#5c1410", "#b84a2c", .22), bevel=.5), (.9, -.3, .4)); t.held = None
M["canyon-wood"] = red_wood
M["iron-toys"] = lambda t: (war_beast(t, -7, 3, 0, 1., .3), war_beast(t, 8, 5, 0, .92, -.5), war_beast(t, 0, -7, 0, 1.05, -.1), setattr(t, "held", None))
def peppers(t): t.tube(curve([(-16, 0, 40), (-6, 0, 45), (6, 0, 45), (16, 0, 40), (20, 0, 33)], 7), np.linspace(1.6, .5, 29), horned(), 10); g = random.Random(4); [(t.tube([(x, 0, 43 - abs(x) * .12), (x, 0, 30), (x, 0, z1)], .35, forged(), 6), [t.tube(curve([(x, 0, z), (x + 2.6 * math.cos(a), 2.6 * math.sin(a), z - .6), (x + 4.2 * math.cos(a), 4.2 * math.sin(a), z - 3.6), (x + 3.4 * math.cos(a), 3.4 * math.sin(a), z - 6.4)], 4), np.linspace(.8, .10, 13) * np.array([.7, 1, 1.3, 1.5, 1.6, 1.6, 1.5, 1.4, 1.3, 1.2, 1.1, 1, 1]), plain("#1c0a08", .22, 0., "#4a120c"), 8) for z, a in [(38 - k * 2.4, k * 2.4 + x) for k in range(int((38 - z1) / 2.4))]]) for x, z1 in ((-11, 12), (-3.6, 6), (3.6, 10), (11, 16))]; t.held = None
M["smoke-peppers"] = peppers


def cuirass(t, x, y, a, k=1.):
    with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(k, 4)):
        L = [[(r * math.cos(b) * 1.15, r * math.sin(b) * .72 - (1.6 * max(0, -math.sin(b)) ** 4 * math.sin(u * 3.0)), 3 + 36 * u) for b in np.arange(40) / 40 * TAU] for u, r in [(u, 11.5 + 5.5 * math.sin(min(1, u * 1.15) * math.pi * .62) - 7 * max(0, u - .82) * 3) for u in np.linspace(0, 1, 16)]]; t.sheet(L, lava(.5), round_v=True, smooth=60); t.sheet([[(p[0] * .94, p[1] * .94, p[2]) for p in r] for r in L], horned(), round_v=True, smooth=60, flip=True); [t.tube([L[i][j] for j in range(0, 40)], .8, forged(.5), 7, closed=True) for i in (0, 15)]
        for q in (-1, 1): lump(t, (q * 17.5, 0, 36), 7.2, 3, forged(), (1.1, 1, .75), .08, 20, facets=4, smooth=25); spikes(t, [((q * 17, y_, 41), (q * .5, 0, 1)) for y_ in (-4, 0, 4)] + [((q * 23, 0, 38), (q, 0, .5))], 7, 1.3)
        rod(t, (0, -13.2, 18), (0, -13.6, 30), .5, ember(), 6, "glow")
def helm(t, x, y, a, k=1.):
    with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(k, 4)): t.sheet([[(7.2 * math.sin(b) * math.cos(c), 8.2 * math.sin(b) * math.sin(c), 9 + 8.6 * math.cos(b) if b < 1.57 else 9 - 8 * (b - 1.57) * 1.0) for c in np.arange(36) / 36 * TAU] for b in np.linspace(.02, 2.5, 20)], forged(), round_v=True, smooth=50); [rod(t, (q * 1.2, -8.3, 10.0), (q * 4.8, -6.9, 11.2), .55, ember(), 6, "glow") for q in (-1, 1)]; [t.tube(curve([(q * 5.6, 0, 14), (q * 11, .6, 16), (q * 13, -1, 23), (q * 9.6, -2.6, 28)], 7), np.linspace(1.9, .15, 22), horned(), 10) for q in (-1, 1)]; spikes(t, [((0, y_, 17.4 - abs(y_) * .14), (0, .3, 1)) for y_ in (-4, 0, 4)], 3, .8)
M["old-armour"] = lambda t: (cuirass(t, -16, 6, .15), helm(t, 18, 0, -.25, 1.15), helm(t, 5, -20, .2, .6), setattr(t, "held", None))
M["throne-bolts"] = lambda t: ([at(t, (-15 + k * 10, 0, 4), lambda k=k: at(t, (0, 0, 0), lambda: (t.turned([[.05, -22], [2.0, -20], *[[2.7 + (.35 if j % 2 else 0), -19 + j * 1.1] for j in range(18)], [2.7, 2], [3.2, 3], [3.2, 14], [4.4, 15], [6.2, 17], [6.2, 21], [4.4, 22.4], [.05, 22.4]], forged(.4), 8, smooth=25), ring(t, 3.35, .34, ember(), (0, 0, 9), many=8, sides=6, skin="glow"), [t.tube(curve([(4.6 * math.cos(a), 4.6 * math.sin(a), 21), (7.6 * math.cos(a), 7.6 * math.sin(a), 24), (6.0 * math.cos(a), 6.0 * math.sin(a), 28)], 5), np.linspace(1.1, .1, 11), horned(), 8) for a in np.arange(4) / 4 * TAU + .39]), (0, 1, 0)), (0, 0, 1), (k - 1.5) * .05) for k in range(4)], setattr(t, "held", None))


def cookpot(t, x, y, r, h, full=None):
    with t.moved(shift(x, y, 0)): way.tub(t, 2 * r, 2 * r, h, .12, dress=False); way.horns(t, 2 * r, 2 * r, h, .9); ring(t, r * 1.0, r * .06, forged(.6), (0, 0, h), many=8, sides=6); full and t.turned([[.05, h * .82], [r * .5, h * .84], [r * .9, h * .80]], full, 30)
M["canteen-iron"] = lambda t: (cookpot(t, -14, 6, 14, 17, plain("#5a2410", .3, 0., "#8a4420")), cookpot(t, 15, 8, 11, 13), cookpot(t, 3, -15, 8, 8), setattr(t, "held", None))
def blue_flames(t): t.glow = dict(color="#d8e8ff", edge="#2a5cff", bright=2.6); [at(t, (-13 + (k % 3) * 13, -7 + (k // 3) * 14, 0), lambda k=k: (way.tub(t, 9, 9, 7, .7, lambda: grains("#c8a01c", "#f4d44a", 3, .9)), t.turned(curve([[.05, 5], [1.7, 6.2], [1.4, 8.6], [.05, 13 + k % 3]], 5), plain("#8ab4ff", .3), 18, "glow", bend=lambda r, z, a, n: (r * (1 + .12 * math.sin(3 * a + z)), z)))) for k in range(6)]; t.held = None
M["sulphur-candles"] = blue_flames
M["breaking-bar"] = lambda t: (t.tube(curve([(0, -34, 1.8), (0, -10, 1.8), (0, 18, 1.8), (0, 28, 2.4), (0, 33, 5.6)], 7), [*np.linspace(1.7, 1.5, 20), *np.linspace(1.5, .5, 9)], forged(.5), 8, smooth=20), at(t, (0, -37, 1.8), lambda: t.plate([(-3.4, -5), (3.4, -5), (1.8, 4), (-1.8, 4)], 1.5, forged(), bevel=.25)), [t.tube(curve([(q * 1.2, 26, 2), (q * 4.6, 29, 2.8), (q * 5.2, 34, 4)], 5), np.linspace(1.1, .1, 11), horned(), 8) for q in (-1, 1)], [ring(t, 1.75, .3, ember() if k == 2 else horned(), (0, y, 1.8), (0, 1, 0), 8, 6, "glow" if k == 2 else "solid") for k, y in enumerate((-20, -14, -8, 4, 10))], setattr(t, "held", ("bar", (0, -2, 1.8))))
M["marrow-paste"] = lambda t: (box(t, (0, 0, 0), (12, 8, 4.4), grains("#8a7a66", "#a89880", 6, .7), .9), [box(t, (x, 0, -.05), (2.2, 8.4, 4.8), hide(), .15) for x in (-3.6, 3.6)], at(t, (0, 0, 4.4), lambda: way.brand(t, 1.9)), [t.tube(curve([(q * 5.8, -3, 1), (q * 7.4, 0, 2.6), (q * 6.6, 3.4, 5.4)], 5), np.linspace(.6, .08, 11), horned(), 8) for q in (-1, 1)], setattr(t, "held", ("palm",)))
M["echo-hammer"] = lambda t: (t.tube(curve([(0, -13, 3), (.4, 0, 3), (0, 9, 3)], 7), np.linspace(.85, .7, 15), horned(), 9), at(t, (0, 11, 3), lambda: (t.turned([[1.2, -5], [2.6, -5.4], [2.9, -3.6], [2.2, -1.4], [2.2, 1.4], [2.9, 3.6], [2.6, 5.4], [1.9, 5.4], [1.6, 3.6], [1.2, -4.6]], forged(.8), 8, smooth=25), t.ball((0, 0, 3.4), .9, ember(), "glow", 12)), (1, 0, 0)), [ring(t, .95, .2, forged(), (0, y, 3), (0, 1, 0), 8, 6) for y in (-12.4, -6, 6)], setattr(t, "held", ("bar", (0, -6, 3))))
M["forge-salt"] = lambda t: (way.tub(t, 46, 34, 6, .4), [at(t, (-13 + (k % 3) * 13, -7 + (k // 3) * 14, 2.4), lambda k=k: tin(t, 5, 11, None, None, None) if k in (1, 5) else (way.tub(t, 10.4, 10.4, 11, .8, (lambda: grains("#e8e0d4", "#ffffff", 5, .9)) if k % 2 else (lambda: grains("#c8601c", "#f09a3a", 5, .9))))) for k in range(6)], setattr(t, "held", None))
M["oath-nail"] = lambda t: (at(t, (0, 0, 1.4), lambda: (t.turned([[.05, 0], [.5, 1.2], [.72, 8.4], [1.0, 9]], forged(.5), 4, smooth=15), t.turned([[1.0, 9], [1.9, 9.4], [1.9, 10.8], [1.5, 11.2], [.05, 11.2]], forged(), 4, smooth=15), at(t, (0, 0, 11.2), lambda: [t.tube([(q * .15, -.8, .02), (q * .2, 0, .02), (q * .75, .8, .02)], .12, ember(), 5, "glow") for q in (-1, 1)])), (1, 0, .06)), setattr(t, "held", ("palm",)))
def drinking_horn(t): t.tube(curve([(0, 0, 3), (2.6, 0, 2.2), (4.6, 0, 6), (2, 0, 11), (-2.4, 0, 14.6)], 8), np.linspace(.5, 4.4, 33), horned(), 24); at(t, (-2.6, 0, 14.8), lambda: (ring(t, 4.4, .42, forged(), (0, 0, 0), many=8, sides=7), t.turned([[.05, -.6], [4.1, -.4]], plain("#1a0c08", .08), 28)), (-.75, 0, 1)); [t.tube(curve([(1.4, 0, 2.2), (1.4 + 3.4 * math.cos(a), 3.4 * math.sin(a), 2.4), (1.4 + 4.4 * math.cos(a), 4.4 * math.sin(a), 0)], 4), np.linspace(.6, .35, 9), forged(.5), 7) for a in np.arange(3) / 3 * TAU]; [ring(t, r, .28, forged(.5), p, w, 8, 6) for r, p, w in ((2.2, (4.5, 0, 6.6), (-.3, 0, 1)), (3.2, (2.2, 0, 10.8), (-.8, 0, 1)))]; t.held = ("stem", 7)
M["horn-cup"] = drinking_horn
def hides(t): [at(t, (0, 0, k * 2.6), lambda k=k: (t.sheet([[(x * (1 + .10 * math.sin(y * .3 + k)), y, 1.4 + .8 * math.sin(x * .16 + k) * math.cos(y * .13) + o) for y in np.linspace(-18, 18, 24)] for x in np.linspace(-26, 26, 34)], hide() if k % 2 else leather("#3a120c", "#1a0806"), smooth=80, flip=o == 0) for o in (0, .9)) and None or [t.sheet([[(x * (1 + .10 * math.sin(y * .3 + k)), y, 1.4 + .8 * math.sin(x * .16 + k) * math.cos(y * .13) + o) for y in np.linspace(-18, 18, 24)] for x in np.linspace(-26, 26, 34)], hide() if k % 2 else leather("#3a120c", "#1a0806"), smooth=80, flip=o == 0) for o in (0, .9)], (0, 0, 1), (k - 2) * .05) for k in range(5)]; spikes(t, [((x, 2 * math.sin(x), 13.6), (0, .4, 1)) for x in np.arange(-20, 21, 5)], 5, 1.4); t.held = None
M["beast-hides"] = hides
def embers(t):
    t.glow = dict(color="#ffb25a", edge="#d8330c", bright=2.0); way.tub(t, 50, 50, 24, .62); s = rock("#1a1817", "#34302d", "#6a2a14", .85, 1.4); heap(t, (0, 0, 16), 36, 36, 11, 26, lambda k, p, g: lump(t, p, g.uniform(3.4, 5.2), k, s, (1, .9, .75), .16, 18, facets=5), 4); heap(t, (0, 0, 16), 32, 32, 8, 22, lambda k, p, g: lump(t, p, g.uniform(2.6, 3.8), k + 60, s, (1, 1, .8), .16, 12, "glow"), 6); t.held = None
M["ember-stones"] = embers
FINE = {"first-hammer", "coal-that-waits", "bellows-of-breath", "split-tablet", "glove-of-the-witness", "ring-of-the-last-word", "banner-of-no-house", "saddle-of-ashkar", "bit-of-red-gold", "ashkars-spur"}
if __name__ == "__main__": every(M, FINE)
