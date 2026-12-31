# Open Historia — the things of the Orrukai, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python orrukai.py <folder> [names, as a pattern] [size of its pictures]. Field green, dents, straps, steel, a little blue.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from kinds import _hay
from run import every
from lights import *
import ways
from ways import wear

wear("orrukai", globals())

GLOW = dict(color="#d8f4ff", edge="#1a8aff", bright=2.4)
WARM = dict(color="#fff0d0", edge="#ffb04a", bright=2.4)
gn = fieldplate
gd = fieldplate
st = lambda: steel("#6d7174", "#8f9396", .35)
ru, fe, rub = rusty, black_iron, rubber
can = lambda a="#5a6038", b="#757a4e": cloth(a, b, 6, .95)
web = lambda: sacking("#6a6844", "#858260")
blu = lambda: paint("#2c5a94", "#3a70ae", "#8a8e92", .55, .9)
lea = lambda: leather("#4a3420", "#2c1e12")
tan = lambda: leather("#8a6238", "#5c3e20")
wd = fieldplate
cru = lambda: paint("#5a4a30", "#7a6844", "#8a8e92", .7, .9)
M = {}


def folder(t): c = leather("#46502c", "#2c331a"); at(t, (0, 0, 0), lambda: box(t, (0, 0, 0), (22, 30, .5), c, .12)); box(t, (.4, 0, .5), (20.6, 28.6, .8), paper("#dcd2b4", "#c0b288"), .05); at(t, (-11, 0, 1.3), lambda: box(t, (11, 0, 0), (22, 30, .45), c, .12), (-.10, 0, 1)); t.sheet([[(x, y, 2.05 + (x + 11) * .101) for y in (4, 9)] for x in (-6, 6)], paper("#dcd2b4", "#c0b288", "#1c2010", 1.6, .5, 1)); box(t, (6.4, -11, 3.9), (4, 3, .3), plain("#1c0f0c", .9), .05); t.held = ("page",)
M["contract-of-the-wreck-line"] = folder


def kettle(t, names=True):
    s = metal("#6a6e60", "#8c9080", "#d0d2c4", "#1a1a14", "#3c3426", .6, .42, 1.); g = random.Random(4); d = [(g.uniform(0, 6), g.uniform(3, 9), g.uniform(.3, .8)) for _ in range(5)]; t.turned(curve([[.05, 0], [7.2, 0], [7.8, .6], [7.9, 6], [6.6, 11], [4.2, 12.6], [.05, 12.8]], 5), s, 56, bend=lambda r, z, a, n: (r - sum(k * math.exp(-((z - h) / 1.4) ** 2 - (math.remainder(a - b, TAU) / .35) ** 2) for b, h, k in d) * (1 if r > 4 else 0), z)); t.tube(curve([(6.8, 0, 4), (10.4, 0, 6.6), (12.4, 0, 11)], 6), np.linspace(1.5, .8, 13), s, 14); t.turned([[.05, 12.6], [3.9, 12.6], [4, 13.2], [1, 14], [.6, 15], [1, 15.6], [.05, 16]], s, 32); t.tube(curve([(-6, 0, 11), (-7.4, 0, 18), (0, 0, 21.4), (7.4, 0, 18), (6, 0, 11)], 7), .34, st(), 7); t.tube([(-2.6, 0, 21.3), (0, 0, 21.5), (2.6, 0, 21.3)], .8, wd(), 10)
    if names: [rod(t, ((7.95 + 0) * math.cos(a), 7.95 * math.sin(a), z), (7.95 * math.cos(a + w), 7.95 * math.sin(a + w), z + g.uniform(-.1, .1)), .05, plain("#e0e2d4", .4), 4) for z in np.arange(1.4, 6, .6) for a, w in [(b, g.uniform(.08, .22)) for b in np.arange(3.6, 6.2, .34)]]
    t.held = ("bar", (0, 0, 21.4))
M["last-flare"] = lambda t: (t.tube([(x, 0, 1.8) for x in np.linspace(-9, 5, 10)], 1.7, plain("#a8281c", .6, 0., "#c03a28"), 22), t.tube([(5, 0, 1.8), (6.4, 0, 1.8)], 1.85, plain("#d8c8a0", .7), 22), t.tube([(-9, 0, 1.8), (-10.4, 0, 1.8)], 1.8, st(), 22), t.tube([(-4, 0, 1.8), (1.4, 0, 1.8)], 1.74, paper("#dcd2b4", "#c0b288", "#1c2010", 1.0, .5, 0), 22), t.tube(curve([(6.4, 0, 1.8), (8, 0, 2.4), (9, 1, 1), (10.6, 1.4, .3)], 6), .16, cord(), 5), ring(t, .7, .12, st(), (11.2, 1.6, .3), many=18, sides=6), at(t, (-3, -5.4, 0), lambda: (box(t, (0, 0, 0), (17, 4.6, .4), gn(), .1), box(t, (0, 2.2, .3), (17, .3, 1.8), gn(), .05), box(t, (0, -2.2, .3), (17, .3, 1.8), gn(), .05))), setattr(t, "held", ("palm",)))
M["sergeants-boots"] = lambda t: boots(t, leather("#3a3226", "#241e14"), rub(), can(), 23, lambda: [t.sheet([[(4.75 * math.cos(a + u * .5), 4.65 * math.sin(a + u * .5) + 1.5, z + v * 2.4) for v in (0, 1)] for u in np.linspace(0, 1, 5)], c, smooth=60) for a, z, c in ((-2, 9, tan()), (-1.2, 14, leather("#46502c", "#2c331a")), (.4, 11, tan()), (2.4, 15, leather("#5a2c1c", "#3a1a10")))])


def uniform(t):
    w = cloth("#e4e0d4", "#f8f6ee", 9); g = old_gold(); folded(t, 32, 24, 5, w, 4, 3); box(t, (0, 0, 5), (26, 22, 1.6), w, .7); [t.sheet([[(q * (1.4 + 6.4 * u), -11 + v * 9, 6.8 + .7 * u) for v in (0, 1)] for u in (0, 1)], w) for q in (-1, 1)]; [t.ball((0, -9 + k * 4.4, 6.9), .7, g, many=12, squash=(1, 1, .5)) for k in range(5)]; [box(t, (q * 11.4, 5, 6.4), (6, 9, .8), g, .3) for q in (-1, 1)]; [t.tube([(q * (8.6 + j * 1.0), .4, 6.8), (q * (8.6 + j * 1.0), -1.6, 6.3)], .28, g, 5) for q in (-1, 1) for j in range(6)]; [at(t, (4 + (k % 4) * 2.4, -3 - (k // 4) * 3, 6.7), lambda k=k: (box(t, (0, .9, 0), (1.6, 1.8, .2), cloth(("#a8281c", "#2c5a94", "#d8a82c", "#3a6a3a")[k % 4], None, 6), .05), t.turned([[.05, 0], [.9, 0], [.9, .2], [.05, .35]], g if k % 2 else silver(), 6 if k % 3 else 20))) for k in range(8)]; t.tube([(1.0, 9, 6.75), (.4, 4, 6.8), (1.3, 0, 6.8), (.6, -5, 6.8), (1.4, -10.6, 6.7)], .22, plain("#1c1810", .9), 5)
M["torn-uniform"] = uniform
M["cooks-ladle"] = lambda t: (at(t, (0, -14, 3.4), lambda: t.turned(curve([[.05, -3.2], [2.6, -2.8], [4.4, -1], [4.8, .8], [4.4, .8], [3.9, -.8], [2.3, -2.4], [.05, -2.8]], 5), st(), 40), (0, .1, 1)), t.tube(curve([(0, -9.6, 4), (0, -4, 3), (0, 8, 1.4), (0, 20, 1)], 8), np.linspace(.6, .9, 25), st(), 10, flat=.5), t.tube(curve([(0, 20, 1), (0, 23, 1), (1.4, 24, 1.4), (1.6, 22, 1.8)], 5), .55, st(), 8), lump(t, (2.6, -16.6, 2.2), 1.0, 3, st(), (1, 1, .5), .5, 14, facets=4, smooth=20), [ring(t, 1.05, .2, lea(), (0, y, 1.1), (0, 1, 0), 18, 6) for y in np.arange(12, 19, .9)], setattr(t, "held", ("bar", (0, 14, 1.2))))
M["spice-tin"] = lambda t: tin(t, 3.4, 4.4, metal("#8d9294", "#b4b7b6", "#dfe2e0", "#2a261f", "#7c4a24", .55, .34, .8), None, None, grains("#7a4420", "#a8642c", 14, .95))


def table(t):
    w = wd(); [box(t, (x, y, 40), (30, 22, 1.8), w, .3) for x in (-15.2, 15.2) for y in (-11.2, 11.2)]; [t.tube([(q * 26, p * 18, 0), (q * 20, p * 16, 40)], 1.0, st(), 9) for q in (-1, 1) for p in (-1, 1)]; [rod(t, (q * 23, -17, 20), (q * 23, 17, 20), .7, st()) for q in (-1, 1)]; [box(t, (0, y, 41.7), (6, 1.6, .5), brass(.4), .1) for y in (-18, -6, 6, 18)]; [box(t, (x, 0, 41.7), (1.6, 5, .5), brass(.4), .1) for x in (-24, -8, 8, 24)]; [box(t, (0, 0, 33 - k * 2), (46, 34, 1.4), w, .3) for k in range(3)]
M["table-for-eight-thousand"] = table
# Loot
M["pay-token"] = lambda t: token(t, gn(), 1.9, "line", st(), 0, True, .3)
M["field-ration"] = lambda t: (box(t, (0, 0, 0), (13, 9, 3.4), plain("#565e36", .5, 0., "#687044"), .6), t.sheet([[(x, y, 3.45) for y in (-2.6, 2.6)] for x in (-4.6, 4.6)], paper("#d8d0ac", "#c0b48a", "#1c2010", 1.1, .5, 1)), [t.sheet([[(q * (6.4 + u * 1.2), y, 1.7 + .5 * math.sin(y * 3) * u) for y in np.linspace(-4.4, 4.4, 20)] for u in (0, .5, 1)], plain("#687044", .5), smooth=60) for q in (-1, 1)], setattr(t, "held", ("palm",)))
M["name-strip"] = lambda t: ([t.sheet([[(x, y, .25 + .16 * math.sin(x * 1.1) + o) for y in (-1.1, 0, 1.1)] for x in np.linspace(-6, 6, 30)], can(), smooth=80, flip=o == 0) for o in (0, .08)], [t.tube([(-4.6 + k * 1.15, -.5, .5 + .16 * math.sin((-4.6 + k * 1.15) * 1.1)), (-4.4 + k * 1.15, .5, .5 + .16 * math.sin((-4.4 + k * 1.15) * 1.1)), (-4.0 + k * 1.15, (-.4 if k % 2 else .1), .5 + .16 * math.sin((-4 + k * 1.15) * 1.1))], .10, plain("#14160c", .9), 5) for k in range(8)], [t.tube([(q * 6, -1 + j * .4, .2), (q * 6.9, -1.1 + j * .44, .15)], .05, can(), 4) for q in (-1, 1) for j in range(6)], setattr(t, "held", ("palm",)))
M["patch-kit"] = lambda t: (t.sheet([[(x, y, .5 + (2.6 * max(0, (x - 6) / 8) ** 2 if y < 0 else 0)) for y in np.linspace(-10, 10, 12)] for x in np.linspace(-14, 14, 24)], gd(), smooth=60), t.sheet([[(x, y, .1) for y in np.linspace(-10, 10, 12)] for x in np.linspace(-14, 14, 24)], rub(), smooth=60, flip=True), box(t, (-3, 0, .5), (16, 13, .5), plain("#d8a02c", .5, 0., "#e0b04a"), .1), [box(t, (-8 + k * 2.6, 0, .98), (1.2, 13, .06), plain("#14160c", .6), .02) for k in range(5)], t.tube([(q * 13.6, p * 9.6, .6) for q, p in ((-1, -1), (1, -1), (1, 1), (-1, 1))], .3, rub(), 6, closed=True))
M["light-stick"] = lambda t: (setattr(t, "glow", GLOW), [at(t, (0, y, z), lambda k=k: (t.tube([(x, 0, .8) for x in np.linspace(-7, 7, 6)], .75, gn(), 14, "glow" if k == 5 else "solid") if k == 5 else t.tube([(x, 0, .8) for x in np.linspace(-7, 7, 6)], .75, plain("#8ab86a", .1, 0., "#b0d890"), 14), [t.tube([(q * 7, 0, .8), (q * 7.8, 0, .8)], .82, rub(), 14) for q in (-1, 1)])) for k, (y, z) in enumerate(((-1.7, 0), (0, 0), (1.7, 0), (-.85, 1.4), (.85, 1.4), (0, 2.8)))], [t.tube([(x, 2.7 * math.cos(a), 1.9 + 2.0 * math.sin(a) + .1) for a in np.arange(30) / 30 * TAU], .2, plain("#a8281c", .6), 6, closed=True) for x in (-3, 3)], setattr(t, "held", ("palm",)))
M["range-card"] = lambda t: sheet_map(t, 14, 10, paper("#d8d0ac", "#b8aa7c"), [(plain("#1c2010", .8), .05, P, C) for P, C in (([(x, -.05 + .12 * math.sin(x * 7)) for x in np.linspace(-.9, .9, 40) for k in (0,)], False), ([(0, -.85), (-.7, .5)], False), ([(0, -.85), (.7, .6)], False), ([(0, -.85), (.05, .8)], False), ([(-.6, .1), (-.6, .4), (-.4, .4), (-.4, .1)], True), ([(.35, .2), (.45, .5), (.55, .2)], True), ([(.1, .5), (.1, .7)], False))], .5, 5)


def dressing(t): box(t, (0, 0, 0), (9, 6, 2.2), can("#565e36", "#6e7648"), .7); t.sheet([[(x, y, 2.28) for y in (-1.6, 1.6)] for x in (-3, 3)], paper("#e8e4d4", "#d0c8ac")); box(t, (0, 0, 2.25), (2.2, .7, .12), plain("#2f7a3c", .6), .02); box(t, (0, 0, 2.25), (.7, 2.2, .12), plain("#2f7a3c", .6), .02); at(t, (6.6, -2.6, 0), lambda: _roll_band(t)); t.held = ("palm",)
def _roll_band(t): s = cloth("#e0dcc8", "#f4f1e4", 9); t.sheet([[((.4 + a * .06) * math.cos(a), (.4 + a * .06) * math.sin(a), h) for h in (0, 4)] for a in np.linspace(0, TAU * 4, 80)], s, smooth=85); t.turned([[.05, 4], [1.9, 4], [1.95, 3.9], [1.95, .1], [1.9, 0], [.05, 0]], s, 30)
M["field-dressing"] = dressing
M["dented-canteen"] = lambda t: (flask(t, 5.6, 13, can(), rub(), st(), squash=.5), t.tube(curve([(-5.7, 0, 8), (-9, 1, 13), (0, 2, 17), (9, 1, 13), (5.7, 0, 8)], 8), .7, web(), 6, flat=.25), setattr(t, "held", ("bar", (0, 2, 17))))
M["breachers-tape"] = lambda t: (t.turned([[2.6, 0], [4.8, 0], [4.9, .2], [4.9, 3.2], [4.8, 3.4], [2.6, 3.4], [2.6, 0]], plain("#7a7e80", .5, 0., "#8f9396"), 56, smooth=40), t.turned([[2.4, -.02], [2.65, -.02], [2.65, 3.42], [2.4, 3.42], [2.4, -.02]], paper("#b8a47c", "#9c8658"), 44), [t.sheet([[(4.9 * math.cos(-.0) + u * 5, -u * 2.4, v * 3.4 * (1 - .0 * u)) for v in (0, 1)] for u in np.linspace(0, 1, 6)], plain("#8f9396", .5), smooth=80)], [box(t, (0, -4.92, .5 + k * 1.0), (1.6, .06, .4), plain("#d8a02c", .5), .01) for k in range(3)], setattr(t, "held", ("palm",)))
M["captains-tag"] = lambda t: (t.plate([(-1.5 + .5 * math.cos(a) if math.cos(a) < 0 else 1.5 + .5 * math.cos(a), 1.05 * math.sin(a)) for a in np.arange(28) / 28 * TAU], .2, st(), [flat(.22, 12, -1.6, 0)], .05), box(t, (.9, 0, .1), (.35, 2, .06), blu(), .01), [box(t, (-.8 + .3 * k, .4, .1), (.14, .45, .05), plain("#1c1c18", .8), .01) for k in range(5)], [box(t, (-.8 + .3 * k, -.4, .1), (.14, .45, .05), plain("#1c1c18", .8), .01) for k in range(4)], t.tube(curve([(-1.8, 0, .15), (-4, 2, .1), (-2, 4.4, .1), (3, 4, .1), (5, 1, .1), (4, -2, .1)], 10), .10, st(), 5), at(t, (4, -2.4, .3), lambda: t.ball((0, 0, 0), .7, old_gold(), many=16, squash=(1, 1.2, .5))), setattr(t, "held", ("palm",)))
M["smugglers-shell-case"] = lambda t: (drum(t, 14, 38, gn(), st(), None, plain("#d8a02c", .5)), at(t, (10, -20, 0), lambda: t.turned([[.05, 0], [4, 0], [4, 1.0], [.05, 1.2]], st(), 24), (0, 0, 1)), [t.tube(curve([(q * 14, -4, 28), (q * 17, -3, 29), (q * 17, 3, 29), (q * 14, 4, 28)], 4), .8, st(), 7) for q in (-1, 1)], ring(t, 14.2, .18, plain("#14160c", .9), (0, 0, 25.4), many=60, sides=5))
M["climbing-spikes"] = lambda t: [at(t, (q * 6, 0, 0), lambda: (t.tube(curve([(-3.6, 5, 2.4), (-3.8, 0, 2.4), (-3, -7, 2.4), (0, -9.4, 2.4), (3, -7, 2.4), (3.8, 0, 2.4), (3.6, 5, 2.4), (0, 7, 2.4)], 6, True), .5, st(), 7, closed=True), [at(t, (x, y, 2.3), lambda: t.turned([[.05, 2.3], [.12, 2.1], [.6, 0], [.05, 0]], st(), 4, smooth=20), (0, 0, -1)) for x, y in ((-3.5, 4.6), (3.5, 4.6), (-3.7, 0), (3.7, 0), (-2.8, -6.6), (2.8, -6.6))], [at(t, (x, -8.6, 2.4), lambda: t.turned([[.05, 3.4], [.12, 3.2], [.6, 0], [.05, 0]], st(), 4, smooth=20), (0, -1, -.35)) for x in (-1.2, 1.2)], [t.tube(curve([(-3.8, y, 2.6), (-3, y, 6), (3, y, 6), (3.8, y, 2.6)], 6), .8, web(), 6, flat=.2) for y in (-3.4, 4)])) for q in (-1, 1)] and None
M["medics-case"] = lambda t: (case(t, 34, 22, 9, gn(), st(), can("#c8c4a8", "#dcd8c0"), lambda z: ([at(t, (-12 + k * 4, 5, z), lambda k=k: (t.turned([[.05, 0], [1.5, 0], [1.5, 4], [.8, 5], [.8, 6], [.05, 6]], (plain("#8a4a1c", .08), plain("#2c5a94", .1), plain("#e8e4d8", .3))[k % 3], 20))) for k in range(6)], [at(t, (-11 + k * 5, -4, z), lambda: _roll_band(t)) for k in range(3)], [rod(t, (4 + k * 1.6, -9, z + .6), (4 + k * 1.6, 1, z + .6), .28, st(), 7) for k in range(5)])), at(t, (0, -11.1, 4), lambda: (box(t, (0, 0, 0), (5, .15, 1.5), plain("#dcd8c4", .5), .02), box(t, (0, 0, -1.75), (1.5, .19, 5), plain("#dcd8c4", .5), .02))))
M["letter-of-passage"] = lambda t: (sheet_map(t, 15, 21, paper("#e0d8bc", "#c8bc92", "#1c2010", 1.3, .5, 1), [(plain("#46502c", .6), .10, [(-.9, .92), (.9, .92), (.9, -.92), (-.9, -.92)], True)], .5, 3), at(t, (4, -7, .4), lambda: t.turned(curve([[.05, .7], [1.5, .7], [1.7, .9], [2.3, .5], [2.4, 0]], 3), wax("#3a4a1c", "#54662c"), 28)))


def war_map(t):
    ink, rd, bl = plain("#2c2a1c", .8), plain("#a8281c", .5), plain("#2c5a94", .5); chart(t, 40, 28, can("#c0b890", "#d8d0a8"), ink, rd, 6, wd(), (.4, .3), .4); [at(t, (x, y, .6), lambda c=c: (rod(t, (0, 0, 0), (.4, .2, 3.4), .08, st(), 5), t.ball((.4, .2, 3.6), .55, c, many=12))) for x, y, c in ((-10, 4, rd), (-7, 7, rd), (-4, 2, rd), (3, -6, bl), (7, -4, bl), (12, 5, bl), (9, 8, rd))]; t.held = None
M["sector-map"] = war_map
M["beacon-core"] = lambda t: (setattr(t, "glow", GLOW), setattr(t, "glass", "#c8f4b8"), t.turned([[.05, 0], [5, 0], [5.4, .5], [5.4, 3], [4.6, 3.8], [.05, 3.8]], gn(), 40, smooth=30), t.turned(curve([[4, 3.8], [4.1, 8], [3.2, 10.6], [.05, 11.8]], 4), st(), 40, "glass"), t.turned(curve([[.05, 4], [2.2, 4], [2.3, 7.4], [1.4, 9.2], [.05, 9.6]], 4), st(), 30, "glow"), [rod(t, (4.4 * math.cos(a), 4.4 * math.sin(a), 3.6), (3.6 * math.cos(a), 3.6 * math.sin(a), 10.6), .22, st(), 7) for a in np.arange(4) / 4 * TAU], ring(t, 3.6, .24, st(), (0, 0, 10.6), many=36, sides=7), [t.ball((5.0 * math.cos(a), 5.0 * math.sin(a), 3.4), .36, st(), many=8) for a in np.arange(8) / 8 * TAU], setattr(t, "held", ("palm",)))


def standard(t):
    s = can("#46502c", "#626c3c"); g = random.Random(5); holes = [(g.uniform(.1, .95), g.uniform(-.8, .8), g.uniform(.05, .17)) for _ in range(13)]; w, h = 58, 36; U, V = np.linspace(0, 1, 70), np.linspace(-1, 1, 44); f = lambda u, v: (-28 + u * w, v * h / 2 + 1.6 * math.sin(u * 6), 1.6 + 1.6 * math.sin(u * 9 + v * 1.4)); out = lambda u, v: any((u - a) ** 2 * 2.4 + ((v - b) * .5) ** 2 < r * r * .36 for a, b, r in holes) or u > .93 + .07 * math.sin(v * 23) * math.sin(v * 7); pts = []; idx = {}; faces = []
    for o in (0, .16):
        for i, u in enumerate(U):
            for j, v in enumerate(V): p = f(u, v); idx[(o, i, j)] = len(pts); pts.append((p[0], p[1], p[2] + o))
    for o in (0, .16):
        for i in range(69):
            for j in range(43):
                if out(U[i], V[j]) or out(U[i + 1], V[j + 1]): continue
                q = [idx[(o, i, j)], idx[(o, i + 1, j)], idx[(o, i + 1, j + 1)], idx[(o, i, j + 1)]]; faces.append(q if o else q[::-1])
    t.add(pts, faces, s, "solid", 85); rod(t, (-29, 34, 1.6), (-29, -40, 1.6), 1.1, wd()); at(t, (-29, 35, 1.6), lambda: t.turned([[.05, 6], [.9, 1.6], [1.5, 1], [1.4, 0], [.05, 0]], brass(.4), 20), (0, 1, 0)); t.tube([tuple(np.array(f(.42 + .10 * math.cos(a), .34 * math.sin(a))) + [0, 0, .3]) for a in np.arange(40) / 40 * TAU], .5, blu(), 6, closed=True)


def engine(t, k=1., x=0, y=0, dents=True):
    with t.moved(shift(x, y, 0) @ Matrix.Scale(k, 4)):
        g, s = gd(), st(); box(t, (0, 0, 4), (34, 22, 16), g, 1.2); [box(t, (q * 13, 0, 0), (5, 26, 4), fe(), .4) for q in (-1, 1)]; [at(t, (-10 + j * 10, 0, 20), lambda: (t.turned([[4, 0], [4.2, .3], *[[4.6 if m % 2 else 3.8, 1 + m * .7] for m in range(11)], [3.6, 9], [.05, 9.4]], s, 28, smooth=20), rod(t, (0, 0, 9), (0, 0, 11), .7, plain("#d8d4c8", .3)))) for j in range(3)]; [t.tube(curve([(-10 + j * 10, -4, 25), (-10 + j * 10, -11, 24), (-10 + j * 10 + 3, -14, 17), (4, -15, 9), (18, -15, 8)], 7), 1.3, ru(), 10) for j in range(3)]; at(t, (18, 0, 12), lambda: (t.turned([[.05, 0], [8, 0], [8.4, .6], [8.4, 2.4], [8, 3], [6.8, 2.2], [2, 2.2], [2, 4], [.05, 4]], fe(), 40, smooth=30), [t.ball((5 * math.cos(a), 5 * math.sin(a), 2.4), .6, s, many=8) for a in np.arange(6) / 6 * TAU]), (1, 0, 0)); [t.tube(curve([(-17, p, 8), (-21, p, 10), (-20, p, 18), (-14, p, 21)], 6), .7, (copper(.3), rub())[j % 2], 8) for j, p in enumerate((-6, 0, 6))]; rivets(t, [(q * 15, -11.1, z) for q in (-1, 0, 1) for z in (6, 18)], .6, s)
        if dents: [t.ball((a, -11.0, b), r, plain("#080806", .95), many=12, squash=(1, .2, 1)) for a, b, r in ((-10, 12, 1.2), (3, 9, .9), (8, 15, 1.4))]
# Trade
M["dried-meat"] = lambda t: (crate_of(t, 50, 36, 14, wd(), st(), lambda k, p, g: t.tube(curve([(p[0] - 7, p[1], p[2]), (p[0], p[1] + g.uniform(-2, 2), p[2] + 1), (p[0] + 7, p[1] + g.uniform(-2, 2), p[2])], 5), 1.4 * (1 + .1 * np.sin(np.arange(11) * 1.4 + k)), leather(("#5a2414", "#3a1810")[k % 2], "#1c0c08"), 8, flat=.3), 3, None, .5, 44, 9))
M["veterans-blankets"] = lambda t: [at(t, (x, 0, z), lambda k=k: (folded(t, 30, 36, 7, cloth("#2c4a7a", "#3e639c", 5), 3, k + 1), box(t, (-13, 0, 7.0), (3, 36, .1), cloth("#c8c0a0", None, 5), .02))) for k, (x, z) in enumerate([(-16, 0), (16, 0), (-16, 7.2), (16, 7.2), (-16, 14.4), (16, 14.4)])] and None
M["scrap-hulls"] = lambda t: (lambda g: [at(t, (0, 0, k * 2.4), lambda k=k: t.plate([(-30 + g.uniform(-3, 3), -20 + g.uniform(-3, 3)), (28 + g.uniform(-3, 3), -21 + g.uniform(-3, 3)), (31, g.uniform(-5, 5)), (26 + g.uniform(-3, 3), 20), (-10, 22 + g.uniform(-2, 2)), (-31, 17)], 1.4, (gn(), ru(), blu(), st())[k % 4], [flat(g.uniform(1, 3), 9, g.uniform(-18, 18), g.uniform(-10, 10)) for _ in range(2)], .2), (g.gauss(0, .03), g.gauss(0, .03), 1), g.uniform(-.2, .2)) for k in range(7)])(random.Random(4))
M["blue-dye"] = lambda t: crate_of(t, 46, 32, 9, wd(), st(), lambda k, p, g: None, 2, None, .2, 0) or [at(t, (-15 + (k % 4) * 10, -7 + (k // 4) * 14, 2), lambda k=k: tin(t, 4.4, 5.4, gn(), None, st(), plain(("#1c4aa0", "#3a7ad0")[k % 2], .8)) if k in (1, 6) else tin(t, 4.4, 6, gn(), None, st())) for k in range(8)] and setattr(t, "held", None)
M["camp-beer"] = lambda t: ([at(t, (x, y, z), lambda: cask(t, 13, 32, wood("#5a6238", "#767e4e", 2), st(), 16, .12)) for x, y, z in ((-14, 0, 0), (14, 2, 0), (0, 0, 32.4))], at(t, (-14, -12.4, 7), lambda: t.turned([[.05, 0], [1.4, 0], [1.4, 3], [1.0, 3.4], [1.0, 6.4], [.05, 6.4]], brass(.3), 18, smooth=30), (0, -1, 0)), at(t, (2, -19, 0), lambda: (t.turned([[.05, 0], [3.6, 0], [3.8, 9], [3.4, 9], [3.2, .8], [.05, .8]], st(), 28), t.turned([[.05, 8], [3.35, 8]], plain("#e8e4cc", .8), 22), t.tube(curve([(3.7, 0, 7.6), (6, 0, 7), (6, 0, 2.6), (3.6, 0, 2)], 5), .5, st(), 7))))


def radio(t, x=0, y=0): 
    with t.moved(shift(x, y, 0)): box(t, (0, 0, 0), (24, 11, 20), gn(), .9); [box(t, (q * 12.2, 0, 4), (.8, 8, 12), rub(), .2) for q in (-1, 1)]; at(t, (-6, -5.5, 12), lambda: dial(t, (0, 0, 0), (0, 0, 1), 3.6, st(), plain("#e6dfcb", .5), plain("#a8281c", .4)), (0, -1, 0)); [at(t, (3 + (k % 2) * 5, -5.5, 14 - (k // 2) * 5), lambda: knob(t, (0, 0, 0), (0, 0, 1), 1.5, rub()), (0, -1, 0)) for k in range(4)]; [box(t, (-10 + k * 1.3, -5.5, 3), (.6, .3, 4.4), rub(), .05) for k in range(8)]; t.tube([(9, 2, 20), (9.6, 2, 34), (10.4, 2, 52)], [.4, .24, .1], st(), 8); t.tube(curve([(-8, 0, 20), (-7, 0, 23), (4, 0, 23), (5, 0, 20)], 5), .8, web(), 7, flat=.4); t.tube(curve([(12.6, -2, 6), (17, -6, 3), (20, -4, 1), (17, 2, 1)], 7), .4, rub(), 7)
M["marching-songs"] = lambda t: [at(t, (x, y, 0), lambda k=k: [at(t, (0, 0, j * 1.5), lambda: (box(t, (0, 0, 0), (13, 18, 1.2), (can(), blu(), can("#5a4a30", "#766444"))[(j + k) % 3], .1), box(t, (.3, 0, .2), (12.8, 17.6, .8), paper(), .05)), (0, 0, 1), random.Random(j + k * 9).uniform(-.05, .05)) for j in range(9)]) for k, (x, y) in enumerate(((-15, -10), (0, -10), (15, -10), (-15, 10), (0, 10), (15, 10)))] and None
M["boots-new"] = lambda t: (None, [at(t, (x, y, 0), lambda: boots(t, leather("#3a2a1a", "#241a10"), rub(), st(), 22)) for x, y in ((-15, 4), (15, 0))], setattr(t, "held", None))
M["water-tablets"] = lambda t: (crate_of(t, 48, 34, 12, wd(), st(), lambda k, p, g: at(t, p, lambda: (t.tube([(-4, 0, 1.2), (4, 0, 1.2)], 1.2, metal("#a8acae", "#c4c8ca", "#f0f2f2", "#3a3c3e", "#6a6862", .05, .3), 16), t.tube([(-2.6, 0, 1.2), (2.6, 0, 1.2)], 1.24, blu(), 16)), (g.gauss(0, .3), g.gauss(0, .3), 1), g.uniform(0, 3)), 2, None, .5, 34, 6), at(t, (4, -21, 0), lambda: heap(t, (0, 0, .2), 7, 5, .4, 7, lambda k, p, g: at(t, p, lambda: t.turned([[.05, 0], [1.0, 0], [1.0, .4], [.05, .45]], plain("#dfe8ec", .7), 16)), 3)))
M["medals-boxed"] = lambda t: case(t, 40, 28, 6, gn(), st(), cloth("#1c2c4a", "#28406a", 7), lambda z: [at(t, (-14 + (k % 5) * 7, -6 + (k // 5) * 12, z), lambda k=k: (t.turned([[.05, 0], [2, 0], [2, .3], [1.5, .5], [.05, .4]], (old_gold(), silver(), bronze(.2))[k % 3], (5, 24, 8)[k % 3] * 2, bend=lambda r, z_, a, n: (r * (1 + (.18 * math.cos(5 * a) if k % 3 == 0 else 0)), z_)), t.sheet([[(x, y, .3) for x in (-1.3, 1.3)] for y in (2, 5.6)], cloth(("#a8281c", "#46502c", "#d8a82c", "#2c5a94")[k % 4], None, 6)))) for k in range(10)])
M["signal-flares"] = lambda t: crate_of(t, 48, 32, 14, wd(), st(), lambda k, p, g: None, 3, grains("#c9b68a", "#dcca9e", 14, .95), .5, 0) or [at(t, (-17 + (k % 6) * 7, -8 + (k // 6) * 8, 6), lambda k=k: (t.turned([[.05, 0], [2, 0], [2, 11], [.05, 11]], (plain("#a8281c", .6, 0., "#c03a28"), plain("#3a7a3a", .6, 0., "#4e944e"), plain("#e0dcc8", .6), plain("#2c5a94", .6))[k % 4], 18), t.turned([[2.05, 10], [2.2, 10.2], [2.2, 12.6], [.05, 13]], st(), 18, smooth=30)), (random.Random(k).gauss(0, .08), random.Random(k + 5).gauss(0, .08), 1)) for k in range(18)] and None


def hounds(t): cage(t, 74, 50, 44, gn(), st(), None, 9); s = leather("#5a6a80", "#38465a"); [creature(t, s, 12, (1.35, .9, .8), (x, y, 4), 1.1, s, plain("#12161c", .5), k + 2) for k, (x, y) in enumerate(((-15, 7), (13, -7)))]; _hay(t, 62, 40, 4, wood("#8f7040", "#b8975c", 0, 2.), 60, 3, 1.5)
M["guard-hounds"] = hounds


M["clade-brandy"] = lambda t: (setattr(t, "glass", "#cfe0f4"), crate(t, 46, 32, 14, wd(), st(), 3, .4), [at(t, (-14 + (k % 3) * 14, -7.4 + (k // 3) * 15, 2), lambda k=k: (bottle(t, [[4.4, 0], [5, .5], [5, 12], [2.2, 15], [1.7, 19], [2.1, 19.6]], st(), .3, 8, smooth=18), t.turned([[.02, .5], [4.3, .8], [4.3, 10.6], [.02, 10.7]], plain("#1c4ac0", .03, 0., "#4a80f0"), 8, smooth=18), at(t, (0, 0, 18.8), lambda: cork(t, (0, 0, 0), 1.6, 2.6, corkbark())))) for k in range(6)], _hay(t, 40, 26, 2, wood("#b89a55", "#dcc27c", 0, 2.), 70, 2, 4))
M["wreck-glass"] = lambda t: (setattr(t, "glass", "#a8d4bc"), box(t, (0, 0, 0), (74, 28, 4), wd(), .5), [box(t, (0, -8 + k * 5, 4), (62 - k * 3, 2.4, 44 - k * 3), st(), .3, "glass") for k in range(4)], (lambda g: [t.tube(curve([(6, -9.3, 28), (6 + r * .5 * math.cos(a), -9.3, 28 + r * .5 * math.sin(a) + g.uniform(-1, 1)), (6 + r * math.cos(a), -9.3, 28 + r * math.sin(a))], 4), .10, plain("#eef8f2", .4), 4) for a, r in [(b, g.uniform(5, 12)) for b in np.arange(13) / 13 * TAU]])(random.Random(3)), [rope(t, curve([(x, -14, 4), (x, -12, 28), (x, -10, 49), (x, 9, 40), (x, 13, 4)], 7), .6, web()) for x in (-22, 22)])


M["sandbags"] = lambda t: [at(t, (x, y, z), lambda k=k: (t.sheet([[(17 * math.copysign(abs(math.cos(a)) ** .55, math.cos(a)) * math.sin(b) ** .4, 9.4 * math.copysign(abs(math.sin(a)) ** .6, math.sin(a)) * math.sin(b) ** .4, 4 - 4 * math.cos(b) + .25 * math.sin(a * 7 + k)) for a in np.arange(40) / 40 * TAU] for b in np.linspace(.0005, math.pi - .0005, 18)], sacking("#8f8560", "#aca27a"), round_v=True, smooth=85), t.tube(curve([(16.6, -5, 4), (18.4, 0, 4.6), (16.6, 5, 4)], 4), .6, sacking("#8f8560", "#aca27a"), 7)), (0, 0, 1), a) for k, (x, y, z, a) in enumerate(((-17.5, -9, 0, .03), (17.5, -9, 0, -.04), (-17.5, 10, 0, 0), (17.5, 10, 0, .05), (0, -8, 7.4, .02), (0, 9, 7.4, -.03), (-1, 0, 14.6, .5)))] and None
M["old-maps"] = lambda t: ([at(t, (0, -12 + (k % 5) * 6, (k // 5) * 5.4 + 0), lambda k=k: (roll(t, 50, 2.7, paper(("#d8cca0", "#c8b888", "#e0d4b0")[k % 3], "#b09a68"), wd()), ring(t, 2.8, .2, (plain("#a8281c", .6), blu())[k % 2], (6, 0, 2.7), (1, 0, 0), 24, 6))) for k in range(9)], at(t, (0, -24, 0), lambda: chart(t, 44, 16, paper("#d8cca0", "#b8a46c"), plain("#2c2a1c", .8), plain("#a8281c", .5), 4, None, (.5, .2), .3)), setattr(t, "held", None))
# Explorer's things
M["rope-kit"] = lambda t: (coil(t, 14, 1.0, sacking("#4a5a30", "#647640"), 6, (0, 0, 0), 2), [at(t, (x, y, z), lambda: (t.tube(curve([(-1.6, 3.4, 0), (-2.0, -2.6, 0), (0, -4.2, 0), (2.0, -2.6, 0), (1.6, 3.4, 0), (0, 4.4, 0)], 5, True), .42, st(), 8, closed=True), t.ball((1.9, 1.6, 0), .6, st(), many=10)), n, a) for x, y, z, n, a in ((9, -15, .6, (0, 0, 1), .3), (3, -17, .6, (0, 0, 1), .1), (-3, -17.4, .6, (0, 0, 1), -.2), (-9, -15, .6, (0, 0, 1), -.5))], setattr(t, "held", ("bar", (0, 14, 10))))
M["crowbar-set"] = lambda t: ([t.sheet([[(x, y, .35 + o) for y in np.linspace(-14, 14, 6)] for x in np.linspace(-13, 13, 8)], can(), smooth=80, flip=o == 0) for o in (-.25, 0)], [at(t, (x, 0, 1.2), lambda l=l: t.tube(curve([(0, l / 2, 0), (0, 0, 0), (0, -l / 2 + 2, 0), (0, -l / 2, .8), (0, -l / 2 - .6, 2.8)], 5), .75, fe(), 6, smooth=20)) for x, l in ((-9, 32), (-5.6, 25), (-2.4, 18))], at(t, (5, -1, .4), lambda: hammer(t, st(), wd(), 24, 8, 2, 8)), box(t, (10.4, 4, .4), (4.4, 7, .1), paper("#d8d0ac", "#c0b48a", "#1c2010", 1, .5, 1), .02), box(t, (-3, 4, 1.9), (17, 1.6, .3), web(), .05), setattr(t, "held", None))
M["line-map"] = lambda t: chart(t, 34, 15, paper("#d8d0ac", "#b8aa7c"), plain("#46502c", .8), plain("#a8281c", .6), 21, None, (.7, .1), .5)
M["field-surgeon-roll"] = lambda t: ([t.sheet([[(x, y, .35 + .2 * math.sin(x * .5) + o) for y in np.linspace(-9, 9, 8)] for x in np.linspace(-15, 13, 24)], can("#8f8b66", "#a8a47e"), smooth=80, flip=o == 0) for o in (-.2, 0)], _side_roll(t), box(t, (-2, -3, .7), (22, 3, .3), web(), .06), [at(t, (x, 0, 1.0), lambda k=k: (rod(t, (0, -7, 0), (0, 3, 0), .28, st(), 8), [lambda: t.plate([(-.5, 3), (.6, 3), (.1, 7), (-.5, 6)], .14, st(), bevel=.03), lambda: [t.tube(curve([(q * .5, -7, 0), (q * .2, 0, 0), (q * .5, 7, 0)], 4), .16, st(), 6) for q in (-1, 1)], lambda: ring(t, .8, .15, st(), (0, 4, 0), many=18, sides=6), lambda: t.tube(curve([(0, 3, 0), (0, 5.4, 0), (.9, 6.4, 0)], 4), np.linspace(.2, .06, 9), st(), 6)][k % 4]())) for k, x in enumerate(np.linspace(-12, 8, 9))], setattr(t, "held", ("palm",)))
def _side_roll(t): s = can("#8f8b66", "#a8a47e"); t.sheet([[(13 + (2.6 - .13 * a) * math.sin(a), y, 2.7 - (2.6 - .13 * a) * math.cos(a)) for y in np.linspace(-9, 9, 6)] for a in np.linspace(0, TAU * 2, 50)], s, smooth=85); t.sheet([[(13 + (2.7 - .13 * a) * math.sin(a), y, 2.7 - (2.7 - .13 * a) * math.cos(a)) for y in np.linspace(-9, 9, 6)] for a in np.linspace(0, TAU * 2, 50)], s, smooth=85, flip=True)
def quilt(t): s = _quilted(); cloak(t, s, rub(), 13, 19, 6, st())
def _quilted(): s = Stuff("quilted"); x = s.new("ShaderNodeSeparateXYZ"); s.put(x.inputs[0], s.at); a = s.sum("SINE", s.sum("MULTIPLY", s.sum("ADD", x.outputs[0], x.outputs[1]), 1.5)); b = s.sum("SINE", s.sum("MULTIPLY", s.sum("SUBTRACT", x.outputs[0], x.outputs[1]), 1.5)); h = s.sum("MULTIPLY", s.sum("SQRT", s.sum("ABSOLUTE", a)), s.sum("SQRT", s.sum("ABSOLUTE", b))); c = s.mix(s.step(h, 0., .5), "#2a301a", s.mix(s.noise(1), "#4c5630", "#616c40")); return s.done(c, .9, 0., h, .22)
M["thermal-suit"] = quilt
M["signal-mirror"] = lambda t: (setattr(t, "glow", GLOW), device(t, 8, 11, 3, gn(), st(), (("lamp", 0, .5, 1.1, st()), ("knob", -.5, -.5, .9, rub()), ("mast", .75, .8, 1.6, st())), GLOW), box(t, (1.4, -2.8, 3), (2.6, 2.6, .5), rub(), .15), setattr(t, "held", ("palm",)))


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
VEIN = dict(color="#d8f4ff", edge="#1a8aff", bright=2.6)
blu_ = lambda: plain("#9ae0ff", .15)
def octa(r, k=.414): return [(r, -r * k), (r, r * k), (r * k, r), (-r * k, r), (-r, r * k), (-r, -r * k), (-r * k, -r), (r * k, -r)]


def trunk_mask(t):
    """For a face with a trunk: it goes in as far as the curl, and the drums hang where it ends."""
    t.glow = VEIN; C = curve([(0, 0, 12), (0, -6, 12.6), (0, -11.6, 9.4), (0, -11.4, 4.6), (0, -7.4, 3.0), (0, -5.6, 5.0)], 9); r = np.interp(np.arange(len(C)), [0, 8, 26, len(C) - 1], [5.6, 4.0, 2.7, 2.1]) * (1 + .07 * np.cos(np.arange(len(C)) * 1.4)); t.tube(C, r, rubber(), 24); t.sheet([[(k * 7.2 * math.cos(a), y - .16 * (k * 7.2 * math.cos(a)) ** 2 * .3 + 2.4, 12 + k * 6.6 * math.sin(a)) for a in np.arange(40) / 40 * TAU] for k, y in ((.70, -1.6), (.9, -1.0), (1.0, 0), (1.06, 1.2), (1.0, 1.6), (.72, -.6))], gn(), round_v=True, smooth=50)
    [(ring(t, float(r[k]) + .2, .38, st(), tuple(C[k]), tuple(C[k + 1] - C[k - 1]), 34, 8)) for k in (8, 20, 32)]; [at(t, (q * 4.4, -8.4, 6.6), lambda: (t.turned([[.05, 0], [2.7, 0], [2.9, .4], [2.9, 3.4], [2.5, 3.9], [.05, 3.9]], gn(), 8, smooth=20), t.turned([[.05, 4.2], [.8, 4.0], [.8, 3.9]], blu_(), 4, "glow", smooth=10)), (q, -.35, -.25)) for q in (-1, 1)]
    t.tube(curve([(-7, 2.4, 13), (-8.8, 9, 13.6), (0, 16, 14), (8.8, 9, 13.6), (7, 2.4, 13)], 9), 1.0, web(), 8, flat=.2); t.held = ("palm",)
M["filter-mask"] = trunk_mask


def six_eyes(t):
    """A stubby glass for all six; a crack goes across one."""
    t.glass = "#bfe4f0"; P = [(-3.4, 1.5), (-1.25, 2.1), (1.25, 2.1), (3.4, 1.5), (-1.9, -1.0), (1.9, -1.0)]
    with t.moved(shift(0, 0, 3.4) @ turn("X", math.pi / 2)): [at(t, (x, y, 0), lambda k=k: (t.turned([[.86, -3.6], [1.12, -3.6], [1.16, -1], [1.0, 3.0], [1.25, 3.4], [1.3, 4.4], [1.02, 4.4], [.86, 3.2], [.86, -3.6]], gn() if k % 2 else st(), 8, smooth=20), t.turned(curve([[.02, 4.2], [.6, 4.0], [1.0, 3.6]], 4), plain("#eee", .03), 24, "glass"), t.turned([[.02, 3.0], [.9, 3.0]], plain("#0c1a24", .1), 20))) for k, (x, y) in enumerate(P)]; t.tube([(-2.4, .3, 4.3), (-1.8, -.8, 4.36), (-2.1, -1.2, 4.36), (-1.4, -1.9, 4.3)], .05, plain("#f4fafc", .2), 4); at(t, (0, .6, -.6), lambda: t.plate([(-4.4, 1.9), (-3.4, 2.6), (3.4, 2.6), (4.4, 1.9), (3.2, -1.9), (2.0, -2.8), (-2.0, -2.8), (-3.2, -1.9)], 1.4, gn(), bevel=.3))
    t.tube(curve([(-4.4, 0, 4.4), (-7, 3, 2), (-3, 9, .4), (4, 8, .4), (7, 3, 2), (4.4, 0, 4.4)], 8), .4, web(), 7, flat=.3); t.held = ("palm",)
M["scouts-lens"] = six_eyes


def line_kettle(t):
    t.glow = VEIN; t.turned([[.05, 1], [9, 1], [10.4, 2.4], [10.4, 7], [11.4, 7.6], [11.4, 9.2], [10.2, 10], [9.0, 16], [5.4, 19.4], [.05, 19.8]], gn(), 8, smooth=20, bend=lambda r, z, a, n: (r - .7 * math.exp(-((z - 6) / 2.4) ** 2 - (math.remainder(a + 1.9, TAU) / .3) ** 2), z)); t.turned([[.05, 19.4], [4.4, 19.4], [4.0, 20.8], [1.4, 21.4], [1.2, 23], [.05, 23.2]], st(), 8, smooth=20)
    t.tube(curve([(9.4, 0, 7), (14.6, 0, 9.4), (15.0, 0, 14), (17.6, 0, 18)], 7), np.linspace(2.2, 1.0, 22), st(), 8, smooth=25); t.tube([(-8.4, 0, 15.6), (-8.8, 0, 25), (-5.4, 0, 28), (5.4, 0, 28), (8.8, 0, 25), (8.4, 0, 15.6)], .62, st(), 8, smooth=30); box(t, (0, 0, 27), (8, 2.2, 2.2), web(), .5); g = random.Random(4); [(lambda a, z: [t.tube([((10.46 if z < 7 else 10.0 - .17 * (z - 10)) * math.cos(a + s) * .985, (10.46 if z < 7 else 10.0 - .17 * (z - 10)) * math.sin(a + s) * .985, z + g.uniform(-.24, .24)) for s in np.linspace(0, .16, 6)], .06, plain("#c8ccb8", .5), 4)])(k * .393 + .3 + g.uniform(0, .1), z) for z in (3.4, 4.4, 5.4, 6.4, 11, 12, 13, 14) for k in range(16)]
    with t.moved(shift(0, -10.4, 8.4) @ turn("X", math.pi / 2)): way.diamond(t, 1.2)
    [box(t, (x, y, 0), (2.4, 2.4, 1.2), st(), .2) for x in (-5, 5) for y in (-5, 5)]; t.held = ("bar", (0, 0, 28))
M["kettle-of-the-line"] = line_kettle


def bones(t): [at(t, (x, y, 0), lambda k=k: (gem(t, (0, 0, 1.0), 1.25, 1.0, 4, bone(), foot=1.0), [t.ball((.52 * math.cos(b), .52 * math.sin(b), 1.46), .13, plain("#1a6ab0", .5), many=8) for b in np.arange(k + 1) / (k + 1) * TAU]), (.5, .3 - k * .2, 1), a) for k, (x, y, a) in enumerate(((0, 0, .2), (2.9, 1.1, 1.2), (1.0, -2.7, 2.2), (-2.4, -1.6, .6)))]; t.held = ("palm",)
M["dice-of-the-watch"] = bones


def nothing_medal(t): t.plate([(0, -4.2), (2.8, 0), (0, 4.2), (-2.8, 0)], .8, brass(.15), bevel=.3); t.plate([(x * .74, y * .74) for x, y in ((0, -4.2), (2.8, 0), (0, 4.2), (-2.8, 0))], .98, brass(.05), bevel=.1); [t.sheet([[(q * (.4 + 1.5 * u) + s, 4.0 + 7.6 * u, .10 + .24 * math.sin(u * 5) + o) for s in np.linspace(-1.1, 1.1, 5)] for u in np.linspace(0, 1, 12)], cloth(c, None, 9), smooth=80, flip=o == 0) for q, c in ((-1, "#2c4a7a"), (1, "#5a6a3a")) for o in (0, .12)]; ring(t, .7, .16, brass(.1), (0, 4.4, .1), (1, 0, 0), 20, 6); t.held = ("palm",)
M["blank-medal"] = nothing_medal


def shells_up(t):
    """Two of them, standing: eight plates that lean on each other, a line of blue where they meet."""
    t.glow = VEIN
    for x, y, s, a in ((-34, 6, 1., .2), (36, -8, .8, -.3)):
        with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(s, 4)):
            for k in range(8):
                b = k * TAU / 8; w = math.pi / 8
                if k == 6: [t.sheet(ways.solid([[((30 - 6 * u) * math.cos(b + q * w * (1 - v * .45)), (30 - 6 * u) * math.sin(b + q * w * (1 - v * .45)) - 2 * v, 26 * u) for v in np.linspace(0, 1, 5)] for u in np.linspace(0, 1, 6)], .5), can(), round_v=True, smooth=60) for q in (-1, 1)]
                else: t.sheet(ways.solid([[((30 - 6 * u) * math.cos(b + v * w), (30 - 6 * u) * math.sin(b + v * w), 26 * u) for v in (-.985, 0, .985)] for u in (0, .5, 1)], 1.2), gn(), round_v=True, smooth=20)
                t.sheet(ways.solid([[((24 - 21 * u) * math.cos(b + v * w), (24 - 21 * u) * math.sin(b + v * w), 26 + 13 * u ** .8) for v in (-.985, 0, .985)] for u in np.linspace(0, 1, 4)], 1.0), gn() if k % 2 else can(), round_v=True, smooth=20); t.tube([(30.6 * math.cos(b + w), 30.6 * math.sin(b + w), .4), (24.6 * math.cos(b + w), 24.6 * math.sin(b + w), 26.2), (3.2 * math.cos(b + w), 3.2 * math.sin(b + w), 39.6)], .8, st(), 7)
            t.turned([[.05, 38], [4, 38], [4, 40], [2, 41], [.05, 41]], st(), 8, smooth=20); at(t, (0, 0, 41), lambda: way.diamond(t, 2.0)); t.tube([(25.0 * math.cos(b), 25.0 * math.sin(b), 25.6) for b in np.linspace(-1.1, 4.3, 40)], .24, blu_(), 6, "glow")
    t.held = None
M["field-tents"] = shells_up


def brow_lamp(t): t.glow = VEIN; at(t, (0, 0, 3), lambda: (t.plate([(-5.4, .4), (-3.4, 2.0), (3.4, 2.0), (5.4, .4), (3.0, -2.0), (-3.0, -2.0)], 1.8, gn(), bevel=.4), [at(t, (x, y, .9), lambda r=r: (t.turned([[r * 1.0, 0], [r * 1.25, 0], [r * 1.25, 1.0], [r * 1.0, 1.0]], st(), 8, smooth=20), t.turned([[.05, .5], [r, .4]], blu_(), 8, "glow", smooth=10))) for x, y, r in ((0, 0, 1.3), (-2.9, .3, .8), (2.9, .3, .8))]), (0, -1, 0)); t.tube(curve([(-5.2, .4, 3.2), (-8, 6, 3.4), (0, 13, 3.6), (8, 6, 3.4), (5.2, .4, 3.2)], 9), 1.1, web(), 8, flat=.2); t.held = ("palm",)
M["helmet-lamp"] = brow_lamp


def heart_of_plates(t, k=1., x=0, y=0, hit=True):
    """Eight plates bolted round something that burns blue; it breathes through trunks."""
    with t.moved(shift(x, y, 0) @ Matrix.Scale(k, 4)):
        with t.moved(shift(0, 0, 17) @ turn("Y", math.pi / 2)):
            t.turned([[6, -19], [6.4, 19]], blu_(), 24, "glow"); [t.turned([[7, z], [12.6, z + .8], [13.4, z + 2], [13.4, z + 7], [12.6, z + 8.2], [7, z + 9]], gn(), 8, smooth=20) for z in (-20, -9.6, .8, 11.2)]; [t.turned([[.05, q * 21], [5, q * 21], [9.4, q * 19.6], [9.4, q * 17], [.05, q * 17]][::q], st(), 8, smooth=20) for q in (-1, 1)]; [t.tube([(12.9 * math.cos(a), 12.9 * math.sin(a), -20), (12.9 * math.cos(a), 12.9 * math.sin(a), 20)], .8, st(), 7) for a in (np.arange(4) + .5) / 4 * TAU]
        [(lambda C: (t.tube(C, np.linspace(3.0, 2.0, len(C)) * (1 + .08 * np.cos(np.arange(len(C)) * 1.7)), rubber(), 16), ring(t, 2.3, .5, st(), tuple(C[-1]), tuple(C[-1] - C[-3]), 26, 8)))(curve([(x_, 9 * q, 24), (x_ + 1, 17 * q, 26), (x_ + 4, 20 * q, 18), (x_ + 3, 18 * q, 8), (x_ + 6, 14 * q, 5)], 7)) for x_ in (-13, 2) for q in (-1, 1)]; [box(t, (x_, 0, 0), (4, 24, 4.4), st(), .5) for x_ in (-13, 13)]
        if hit: g = random.Random(3); [t.ball((g.uniform(-17, 17), -12.2 + g.uniform(-.2, .2), g.uniform(12, 22)), g.uniform(.8, 1.4), plain("#0c0c0a", .9), many=10, squash=(1, .5, 1)) for _ in range(11)]
def it_wouldnt(t): t.glow = VEIN; heart_of_plates(t); t.held = None
M["stubborn-engine"] = it_wouldnt
def two_hearts(t): t.glow = VEIN; heart_of_plates(t, .82, -20, 6, False); heart_of_plates(t, .82, 20, -4, False); t.held = None
M["engine-blocks"] = two_hearts


def shout(t):
    """A box one speaks into with a trunk; what comes back lights the line across it."""
    t.glow = VEIN
    for x, y, a in ((-17, 4, .15), (16, -2, -.2)):
        with t.moved(shift(x, y, 0) @ turn("Z", a)):
            way.tub(t, 24, 15, 24, .96, dress=False); at(t, (0, 0, 23.4), lambda: way.lid(t, 23, 14, 5)); [t.tube([(-8 + k * 1.6, -7.7, 13 - h), (-8 + k * 1.6, -7.7, 13 + h)], .34, blu_(), 6, "glow") for k, h in enumerate((.6, 1.6, 3.0, 1.2, 4.2, 2.2, 3.4, 1.0, 2.6, 1.4, .6))]; C = curve([(9.6, -4, 20), (14, -7, 17), (14.6, -9, 9), (11, -11, 5), (8, -10, 7.4)], 8); t.tube(C, np.linspace(1.3, 1.9, len(C)) * (1 + .08 * np.cos(np.arange(len(C)) * 1.7)), rubber(), 14); at(t, tuple(C[-1]), lambda: t.turned([[1.6, -.6], [3.0, 1.6], [3.4, 1.6], [2.0, -1.0]], st(), 8, smooth=20), tuple(C[-1] - C[-3])); [t.tube([(-9 + q, 4, 27), (-11 + q * 3.4, 5, 44)], [.5, .16], st(), 6) for q in (0, 1, 2)]
    t.held = None
M["radio-sets"] = shout


def stove(t):
    """Four broad feet instead of wheels: it walks behind them, slowly, and is hot when it arrives."""
    t.glow = VEIN
    with t.moved(shift(0, 0, 26)): way.tub(t, 92, 56, 34, .8, dress=False); [(at(t, (x, 0, 28), lambda: (t.turned([[.05, 1], [13, 1], [16, 3], [16.4, 8], [15.4, 8], [14.6, 3.6], [.05, 3]], st(), 8, smooth=20), t.turned([[.05, 5.6], [14.8, 5.6]], plain(c, .4), 8))), heap(t, (x, 0, 33.6), 22, 22, 2, 9, lambda k, p, g: lump(t, p, g.uniform(1.6, 2.8), k, plain("#c87838", .6), (1, 1, .6), .15, 12), 3)) for x, c in ((-23, "#7a3a18"), (21, "#4a5a20"))]; t.tube([(p[0] * 1.004, p[1] * 1.004, 21) for p in way.rim(92, 56, .93, 0)], .7, blu_(), 6, "glow", closed=True)
    [(t.tube([(x * .74, y * .76, 34), (x * 1.04, y * 1.1, 22), (x * .96, y * 1.0, 5)], [5, 4.4, 3.6], st(), 8, smooth=25), at(t, (x * .96, y, 0), lambda: t.turned([[.05, 0], [8, 0], [8.4, 1.6], [5, 5.4], [.05, 6]], gn(), 8, smooth=20))) for x in (-42, 42) for y in (-24, 24)]; C = curve([(0, 20, 56), (0, 25, 76), (5, 24, 92), (12, 22, 88)], 7); t.tube(C, np.linspace(4.4, 3.2, len(C)) * (1 + .06 * np.cos(np.arange(len(C)) * 1.7)), rubber(), 16); t.held = None
M["field-kitchens"] = stove


def shelves_to_sleep(t):
    """Shells of plate on one post; one climbs in, and the straps do the rest."""
    t.glow = VEIN; [t.tube([(x, 26, 0), (x, 26, 172)], 3.4, st(), 8, smooth=25) for x in (-60, 60)]; [t.tube([(x, 26, 2), (x, -30, 2)], 2.8, st(), 8, smooth=25) for x in (-60, 60)]
    for z in (24, 78, 132): f = lambda u, v: ((u - .5) * 190 * (1 - .06 * v * v), v * 34, z + 15 * abs(v) ** 2.6 + 9 * abs(2 * u - 1) ** 6); t.sheet(ways.solid([[f(u, v) for v in np.linspace(-1, 1, 11)] for u in np.linspace(0, 1, 15)], 2.2), gn(), round_v=True, smooth=35); t.sheet(ways.solid([[(f(u, v)[0] * .94, v * 30, z + 3.6 + 13 * abs(v) ** 2.6 + 6 * abs(2 * u - 1) ** 6 + .5 * math.sin(u * 40)) for v in np.linspace(-1, 1, 11)] for u in np.linspace(0, 1, 40)], 3.6), cloth("#2c4a7a", "#3e639c", 5), round_v=True, smooth=80); [t.tube(curve([(x, -35, z + 15), (x, -14, z + 24), (x, 14, z + 24), (x, 35, z + 15)], 5), 2.2, web(), 7, flat=.16) for x in (-34, 28)]; t.tube([f(u, -1.02) for u in np.linspace(.36, .64, 12)], .6, blu_(), 6, "glow")
    t.held = None
M["bunk-beds"] = shelves_to_sleep


def purse(t):
    """Woven gold, sent by an emperor who had never met one of them."""
    s = earth.old_gold(); f = lambda u, a: (11 * math.sin(math.pi * min(.93, .06 + .78 * u)) ** .62 * (1 + .03 * math.sin(5 * a + u * 4)), 1.0 + 22 * u); t.sheet([[(.02 * math.cos(a), .02 * math.sin(a), .8) for a in np.arange(60) / 60 * TAU]] + [[(f(u, a)[0] * math.cos(a), f(u, a)[0] * math.sin(a), f(u, a)[1]) for a in np.arange(60) / 60 * TAU] for u in np.linspace(0, 1, 26)] + [[((5.2 + 1.6 * q) * (1 + .16 * math.sin(11 * a)) * math.cos(a), (5.2 + 1.6 * q) * (1 + .16 * math.sin(11 * a)) * math.sin(a), 23 + 3.4 * q) for a in np.arange(60) / 60 * TAU] for q in (.2, 1.)], earth.cloth("#b88a2c", "#f0cc60", 9, .5, .7), round_v=True, smooth=70)
    for q in (-1, 1): [t.tube([((f(u, 0)[0] + .12) * math.cos(b + q * u * 2.2), (f(u, 0)[0] + .12) * math.sin(b + q * u * 2.2), f(u, 0)[1]) for u in np.linspace(.03, 1, 34)], .20, s, 6) for b in np.arange(9) / 9 * TAU]
    ring(t, 5.4, .7, s, (0, 0, 23), many=44, sides=9); at(t, (0, -5.6, 22.6), lambda: (t.plate([(0, -3), (2, 0), (0, 3), (-2, 0)], .9, s, bevel=.2), t.ball((0, 0, .5), 1.0, earth.crystal("#7a1020", "#e0304a"), many=16)), (0, -1, 0)); t.held = None
M["empty-purse"] = purse


def ten_days(t): t.glow = VEIN; at(t, (0, 0, 0), lambda: (way.tub(t, 32, 22, 13, .95, dress=False), at(t, (0, 0, 12.6), lambda: way.lid(t, 31, 21, 6)))); [box(t, (-13.5 + k * 3, -11.2, 4), (2.0, .8, 5.4), gn() if k else blu_(), .15, "solid" if k else "glow") for k in range(10)]; [t.tube(curve([(q * 9, 10.6, 2), (q * 9.6, 17, 6), (q * 9, 11, 14)], 6), 1.6, web(), 7, flat=.2) for q in (-1, 1)]; t.held = None
M["ration-crate-small"] = ten_days


def sniffer(t):
    """What finds metal is held out in front like a trunk, and curls when it doesn't like something."""
    t.glow = VEIN; C = curve([(0, 40, 72), (0, 20, 58), (0, -8, 34), (0, -30, 12), (0, -42, 5), (0, -52, 6), (0, -55, 12), (0, -50, 15)], 9); t.tube(C, np.interp(np.arange(len(C)), [0, 26, len(C) - 1], [1.9, 2.3, 1.2]) * (1 + .07 * np.cos(np.arange(len(C)) * 1.9)), rubber(), 14); [ring(t, 2.7, .5, st(), tuple(C[k]), tuple(C[k + 1] - C[k - 1]), 28, 8) for k in (3, 14, 26, 38)]
    at(t, (0, -34, 3), lambda: ([t.plate(octa(13 - 3.4 * k), 1.0, gn() if k % 2 == 0 else st(), bevel=.2) if k == 0 else t.tube([(*p, .6) for p in octa(13 - 3.4 * k)], .5, blu_(), 6, "glow", closed=True) for k in range(3)])); at(t, (0, 34, 69), lambda: (t.plate(octa(5.4), 3, gn(), bevel=.4), at(t, (0, 0, 1.5), lambda: way.diamond(t, 1.7))), (0, .6, .8)); t.tube(curve([(0, 30, 63), (0, 36, 58), (0, 42, 62), (0, 40, 70)], 6), 1.1, web(), 8); t.held = ("bar", (0, 26, 62))
M["mine-sweeper"] = sniffer


def torn(t):
    t.glow = VEIN; t.tube([(-26, y, 1.4) for y in (-44, 44)], 1.3, st(), 8, smooth=25); at(t, (-26, 47, 1.4), lambda: way.diamond(t, 2.6)); g = random.Random(5); f = lambda u, v: (-25 + 54 * u, 4 + 34 * v * (1 - .10 * u), 1.4 + 1.8 * math.sin(u * 7 + v * 2) * u); E = lambda v: .93 + .10 * math.sin(v * 9) * math.sin(v * 23) - .16 * max(0, math.sin(v * 5 + 1))
    G = [[f(u * E(v), v) for v in np.linspace(-1, 1, 40)] for u in np.linspace(0, 1, 30)]; hole = lambda u, v: any(((u - a) / r) ** 2 + ((v - b) / (r * 1.5)) ** 2 < 1 for a, b, r in ((.5, .55, .09), (.72, -.5, .12), (.30, -.62, .07), (.80, .30, .08), (.44, -.05 - .75, .05)))
    P, F, at_ = [], [], {}
    for i, r in enumerate(G):
        for j, p in enumerate(r): at_[i, j] = len(P); P.append(p)
    n = len(P); P += [(x, y, z - .3) for x, y, z in P]
    for i in range(29):
        for j in range(39):
            if not hole(i / 29, -1 + 2 * j / 39): q = (at_[i, j], at_[i + 1, j], at_[i + 1, j + 1], at_[i, j + 1]); F += [q, tuple(k + n for k in q[::-1])]
    t.add(P, F, can(), "solid", 70); at(t, (0, 4, 3.4), lambda: (t.tube([(x, y, 0) for x, y in ((0, -9), (6, 0), (0, 9), (-6, 0))], .6, cloth("#2c4a7a", "#3e8adc", 5), 6, closed=True), t.tube([(x * .55, y * .55, 0) for x, y in ((0, -9), (6, 0), (0, 9), (-6, 0))], .4, blu_(), 6, "glow", closed=True))); t.held = ("bar", (-26, -20, 1.4))
M["clade-standard"] = torn
FINE = {"contract-of-the-wreck-line", "kettle-of-the-line", "last-flare", "sergeants-boots", "empty-purse", "torn-uniform", "blank-medal", "cooks-ladle", "spice-tin", "table-for-eight-thousand"}
if __name__ == "__main__": every(M, FINE)
