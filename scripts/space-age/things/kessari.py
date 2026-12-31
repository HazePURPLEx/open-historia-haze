# Open Historia — the things of the Kessari, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python kessari.py <folder> [names, as a pattern] [size of its pictures]. Dark bronze, brass, orange lamps, blue enamel, lizard leather.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from kinds import _hay
from run import every
from lights import *
from ways import wear

wear("kessari", globals())

ORANGE = dict(color="#ffe0a8", edge="#ff8a1e", bright=2.6)
br, bz, au = (lambda: brass(.35)), (lambda: bronze(.4)), old_gold
blue = enamel
enam = enamel
liz = lambda: scales("#6b4a22", "#94692e", 2.4, .4)
clay = lambda: bronzescale(.8)
sand = lambda: grains("#c9a36a", "#e2c48c", 14, .95)
pal = lampbronze
red = lambda: cloth("#8f2a1c", "#b8452a", 7)
M = {}


def finders_rod(t): s = bronze(.95); t.tube(curve([(0, 24, 1.6), (.4, 8, 1.7), (0, -6, 1.6)], 10), np.linspace(1.0, .8, 21), s, 14); [t.tube(curve([(0, -6, 1.6), (q * 4, -13, 1.9), (q * 7, -20, 2.0), (q * 7.6, -l, 2.4)], 7), np.linspace(.8, .4, 22), s, 12) for q, l in ((-1, 27), (1, 22.5))]; [ring(t, 1.05, .18, au(), (0, y, 1.6), (0, 1, 0), 24, 6) for y in (22, 20, -3.6, -4.8)]; [t.ball((0, y, 2.6), .42, blue(), many=12) for y in (17, 14.6, 12.2)]; t.held = ("bar", (0, 12, 1.6))
M["finders-rod"] = finders_rod


def sandal(t): l = liz(); o = curve([(0, -13, 0), (3.6, -11, 0), (4.4, -6, 0), (3.2, 1, 0), (3.6, 8, 0), (2.4, 12, 0), (0, 12.8, 0), (-2.4, 12, 0), (-3.4, 8, 0), (-3.0, 1, 0), (-4.2, -6, 0), (-3.2, -11, 0)], 4, True)[:, :2]; at(t, (0, 0, .7), lambda: t.plate(o, 1.4, leather("#5a3a22", "#3a2414"), bevel=.25)); at(t, (0, 0, 1.55), lambda: t.plate([(x * .9, y * .95) for x, y in o], .3, l, bevel=.1)); [t.tube(curve([(q * 3.9, -5, 1), (q * 3, -6, 4.4), (0, -7.6, 5.2), (0, -10, 2)], 6), .8, l, 8, flat=.25) for q in (-1, 1)]; t.tube(curve([(-3.4, 7, 1), (-3.6, 9, 4.6), (0, 11.4, 5.4), (3.6, 9, 4.6), (3.4, 7, 1)], 6), .8, l, 8, flat=.25); ring(t, .8, .2, br(), (3.7, 8.4, 4.2), (1, .3, 0), 18, 6); heap(t, (0, 1, 1.7), 5, 14, .6, 50, lambda k, p, g: t.ball(p, g.uniform(.12, .25), sand(), many=6), 2); t.held = ("palm",)
M["mask-of-the-morning"] = lambda t: mask(t, metal("#d8b878", "#f0d8a0", "#fff4d6", "#4a3414", "#8a7a55", .15, .2, .1), 15, 21, "shut", True, .3, .9, au(), None, "solid", .9, stone("#e8a94a", "#c9782a"))
M["mask-of-the-bargain"] = lambda t: (mask(t, bronze(.25), 15.5, 21, "open", True, 1.1, 1.2, br(), None, "solid", .7), t.tube(curve([(1.4, 4.6, 8.0), (3.4, 5.6, 7.4), (6.0, 4.6, 5.2)], 6), np.linspace(.4, .15, 13), au(), 8), [ring(t, 1.1, .2, au(), (q * 7.4, -3.6, 2.4), (1, 0, 0), 24, 7) for q in (-1, 1)])
M["mask-of-the-dead-king"] = lambda t: (mask(t, blue(), 16, 23, "open", True, .8, 1.1, bronze(.3), None, "solid", .8, au()), [t.plate([(x - .9, 10.2), (x + .9, 10.2), (x, 14.6 - abs(x) * .35)], .6, bronze(.3), bevel=.1) for x in (-5, -2.5, 0, 2.5, 5)])
M["mask-without-a-face"] = lambda t: mask(t, plain("#08090b", .04, 0., "#121419"), 15, 22, "none", False, .15, .35, None, None, "solid", .2)


M["ledger-of-debts"] = lambda t: book(t, 20, 27, 7.5, leather("#7a1c14", "#4a0f0a"), paper("#d9c79c", "#b89a62"), br())
M["coin-with-one-side"] = lambda t: (token(t, au(), 1.7, "eye", None, 0, False, .3), [t.ball((1.62 * math.cos(a), 1.62 * math.sin(a), 0), .06, au(), many=6) for a in np.arange(40) / 40 * TAU])
# Loot
M["water-chit"] = lambda t: (t.plate(curve([(0, 2.4, 0), (1.3, 0, 0), (1.2, -1.4, 0), (0, -2.1, 0), (-1.2, -1.4, 0), (-1.3, 0, 0)], 6, True)[:, :2], .4, blue(), [flat(.25, 12, 0, 1.5)], .12), t.tube([tuple(p * 1.03) for p in curve([(0, 2.4, 0), (1.3, 0, 0), (1.2, -1.4, 0), (0, -2.1, 0), (-1.2, -1.4, 0), (-1.3, 0, 0)], 6, True)], .12, br(), 7, closed=True), setattr(t, "held", ("palm",)))
M["lamp-wick"] = lambda t: (setattr(t, "glow", dict(color="#d8f0ff", edge="#1f6dff", bright=2.4)), rope(t, curve([(-4, 2, .5), (0, 3.4, .5), (3.6, 1, .5), (1, -2, .5), (-3, -3.4, .5), (-5.4, -5, 1.6)], 9), .5, cord()), t.ball((-5.8, -5.3, 2.9), .55, br(), "glow", 14, (1, 1, 2)), at(t, (-1, 1, 0), lambda: t.turned([[.05, 0], [1.4, 0], [1.5, .3], [.6, .6], [.6, 1.4], [.05, 1.4]], br(), 24)), setattr(t, "held", ("palm",)))
M["salted-dates"] = lambda t: (pot(t, [[5, 0], [6.6, 1.4], [7.4, 4], [7.6, 4.4]], clay(), 44, thick=.5), heap(t, (0, 0, 2.6), 11, 11, 3.6, 34, lambda k, p, g: lump(t, p, 1.0, k, leather("#3a1a0c", "#6a3414"), (1.7, .85, .8), .12, 14), 2), setattr(t, "held", ("palm",)))
M["cracked-seal-jar"] = lambda t: (t.turned(curve([[.05, 0], [4, 0], [6.4, 4], [7, 9], [5.6, 14], [2.6, 17], [2.4, 18.6], [3.2, 19.4], [.05, 19.4]], 5), clay(), 52), t.turned(curve([[3.4, 18.8], [3.4, 20], [2.4, 21.4], [.05, 21.8]], 3), rock("#c9b08a", "#e0cba6"), 30), [ring(t, r, .2, blue(), (0, 0, z), many=52, sides=6) for r, z in ((6.95, 8), (6.8, 10.6))], t.tube(curve([(5.6, -3.6, 5), (5, -4.8, 8), (5.6, -3.8, 11), (4.4, -3.8, 13.4)], 5), np.linspace(.05, .16, 16), plain("#1a100a", .9), 5), setattr(t, "held", ("stem", 17.6)))
M["brass-patch"] = lambda t: (t.sheet([[(x, y, 3.2 - 3.2 * (x / 13) ** 2 + o) for y in np.linspace(-10, 10, 14)] for o in (0,) for x in np.linspace(-13, 13, 24)] + [[(x, y, 2.5 - 3.2 * (x / 13) ** 2) for y in np.linspace(-10, 10, 14)] for x in np.linspace(13, -13, 24)], brass(.7), smooth=50), rivets(t, [(x, y, 3.3 - 3.2 * (x / 13) ** 2) for x in np.linspace(-11.6, 11.6, 9) for y in (-9, 9)] + [(x, y, 3.3 - 3.2 * (x / 13) ** 2) for x in (-11.6, 11.6) for y in (-5.4, -1.8, 1.8, 5.4)], .62, bz()))
M["price-list"] = lambda t: sheet_map(t, 8, 26, paper("#e0c890", "#c4a460", "#3a1c10", 1.0, .5, 1), [(plain("#1c62b4", .5), .09, [(-.8, .9), (.8, .9), (.8, -.9), (-.8, -.9)], True)], .4, 6)


def scorpion(t):
    t.glass = "#d8efe6"; s = crystal("#a8cfc4", "#dff4ea", .06); lump(t, (0, 0, 1.6), 2.0, 2, s, (.9, 1.5, .6), .03, 22); [t.ball((0, 3 + k * 1.15, 1.5 + k * .1), 1.25 - k * .12, s, many=16, squash=(1, .7, .75)) for k in range(4)]; C = curve([(0, 7, 1.8), (0, 10, 3.4), (0, 10.6, 6.6), (0, 7.6, 8.6), (0, 4.4, 8.0)], 6); t.tube(C, [(.72 - k * .009) * (1 + .22 * math.cos(k * TAU / 3)) for k in range(len(C))], s, 14); t.tube(curve([(0, 4.6, 8), (0, 3.4, 7.4), (0, 3.0, 6.4)], 4), np.linspace(.45, .04, 9), s, 8)
    for q in (-1, 1): t.tube(curve([(q * 1.4, -2, 1.6), (q * 3.8, -3.4, 2), (q * 3.6, -6, 1.8)], 5), .42, s, 9); t.ball((q * 3.3, -7.2, 1.8), 1.15, s, many=16, squash=(.8, 1.4, .7)); [t.tube(curve([(q * (3.3 + e * .5), -8.2, 1.8), (q * (3.3 + e * .8), -9.6, 1.8), (q * (3.3 + e * .1), -10.6, 1.8)], 4), np.linspace(.42, .06, 9), s, 8) for e in (-1, 1)]; [t.tube(curve([(q * 1.6, y, 1.6), (q * 3.6, y + .4, 2.8), (q * 5.2, y + 1.0, .2)], 5), np.linspace(.3, .12, 11), s, 7) for y in (-1.2, .2, 1.6, 3)]
    t.held = ("palm",)
M["glass-scorpion"] = scorpion


def turban(t): c = cloth("#c9762a", "#e39a48", 7); [t.tube([((9.5 - k * 1.0) * math.cos(a) * 1.05, (9.5 - k * 1.0) * math.sin(a), 3.0 + k * 2.3 + 1.6 * math.sin(a + k * 1.1)) for a in np.arange(56) / 56 * TAU], 2.6 - k * .22, c, 14, closed=True) for k in range(5)]; t.ball((0, 0, 9), 5.4, c, many=24, squash=(1, 1, .75)); t.ball((-3, -8.8, 8), 1.2, blue(), many=18); ring(t, 1.4, .24, au(), (-3, -9.4, 8), (0, 1, 0), 26, 7); box(t, (3, 2, .2), (9, 7, 1.6), br(), .2); t.held = ("palm",)
M["night-market-lamp"] = lambda t: lantern(t, bz(), ORANGE, "#ff9c3a", 3.6, 11, 4, "spire", None, True, .5)
M["healers-tail-ring"] = lambda t: (t.turned([[4.2, 0], [5.0, 0], [5.3, .5], [5.0, 1.2], [5.0, 4.2], [5.3, 4.9], [5.0, 5.4], [4.2, 5.4], [4.2, 0]], bz(), 64, smooth=35), [t.ball((5.1 * math.cos(a), 5.1 * math.sin(a), 2.7), .62, blue(), many=14) for a in np.arange(9) / 9 * TAU], None, setattr(t, "held", ("palm",)))
M["map-tattoo"] = lambda t: (t.sheet([[((4.4 + 1.9 * v) * math.cos(a) * (1 + .06 * math.sin(3 * a + v * 9)), -13 + v * 26, 2.2 + (1.8 + .5 * v) * math.sin(a) * (1 + .10 * math.sin(4 * a + v * 6))) for a in np.arange(36) / 36 * TAU] for v in np.linspace(0, 1, 24)], cloth("#e2d2ac", "#f0e4c6", 8), round_v=True, smooth=80), [t.tube([((4.5 + 1.9 * v) * math.cos(a), -13 + v * 26, 2.3 + (1.95 + .5 * v) * math.sin(a)) for v, a in zip(np.linspace(.08, .9, 40), .9 + .8 * np.sin(np.linspace(0, 9, 40)) + o)], .14, s, 5) for o, s in ((0, plain("#2f6a34", .7)), (.5, plain("#a32a1c", .7)))], [t.ball(((4.6 + 1.9 * v) * math.cos(a), -13 + v * 26, 2.5 + (2.0 + .5 * v) * math.sin(a)), .55, plain(c, .7), many=10, squash=(1, 1, .5)) for v, a, c in ((.2, 1.2, "#a32a1c"), (.35, 1.9, "#d99a2a"), (.55, 1.1, "#1c62b4"), (.7, 2.0, "#a32a1c"), (.82, 1.3, "#d99a2a"))], setattr(t, "held", ("palm",)))
M["gorzhuns-marker"] = lambda t: (t.tube(curve([(-2, 0, 1), (.6, .6, 1.1), (3.6, -.6, .9)], 7), np.interp(np.arange(15), [0, 3, 14], [1.0, 1.15, .06]), plain("#0e0c0b", .12, 0., "#241d18"), 16), t.tube([(-3.0, -.1, 1), (-2.4, 0, 1), (-1.6, .1, 1)], 1.18, br(), 18), ring(t, .55, .16, br(), (-3.7, -.1, 1), (0, 0, 1), 18, 7), setattr(t, "held", ("palm",)))
M["dune-hopper-spring"] = lambda t: (t.tube([(4 * math.cos(a), 4 * math.sin(a), 1 + a / TAU * 2.3) for a in np.linspace(0, TAU * 6, 150)], .62, metal("#2f4a74", "#4a6fa4", "#c9d8ea", "#0e1420", "#6a4a34", .3, .25), 9), [t.turned([[.05, z], [4.9, z], [5, z + .4], [4.9, z + 1.0], [.05, z + 1.0]], bz(), 40, smooth=30) for z in (-.4, 15.2)], [t.tube(curve([(q * 4.8, 0, 16), (q * 7, 3, 14), (q * 5, 8, 12)], 6), .8, liz(), 7, flat=.25) for q in (-1, 1)], setattr(t, "held", ("stem", 8)))
M["old-star-ledger"] = lambda t: (book(t, 13, 19, 3.2, scales("#3a4a5c", "#54687c", 2.6, .5), paper(), br()), [t.ball((x, y, 3.3), .28, au(), many=8, squash=(1, 1, .4)) for x, y in ((-2, 4), (1, 6), (3, 1), (0, -2), (-3, -5), (2.6, -6))], setattr(t, "held", ("palm",)))
M["everfull-skin"] = lambda t: (sack(t, (0, 0, 0), 17, 22, leather("#7a5230", "#543418"), 6, cord()), [box(t, (x, y, z), (3, .5, 3), leather(c, "#3a2010"), .15) for x, y, z, c in ((-2, -7.2, 5, "#5a3418"), (3, -6.8, 9, "#8f6a3c"), (-4, -6.4, 11, "#4a2c18"))], t.turned([[.05, 18.6], [1.2, 18.6], [1.3, 21.4], [1.7, 21.8], [1.6, 23.6], [.05, 24]], br(), 22), [t.ball((x, -1.6, z), r, plain("#8fd0dc", .03, 0., "#d8f4f8"), many=12) for x, z, r in ((1.4, 17.6, .4), (1.7, 14.8, .3))], t.tube(curve([(-1.6, 0, 20), (-9, 2, 17), (-11, 3, 8), (-9, 2, 1)], 8), .5, leather("#4a2c18"), 7, flat=.3))
M["engine-djinn"] = lambda t: (setattr(t, "glow", dict(color="#e6f6ff", edge="#3a8cff", bright=2.0)), drum(t, 9, 22, br(), bz(), None, enam()), [box(t, (9.2 * math.cos(a), 9.2 * math.sin(a), 3), (1.0, 1.0, 4), bz(), .2) for a in np.arange(6) / 6 * TAU], [at(t, (9.05 * math.cos(a), 9.05 * math.sin(a), 16.6), lambda: (t.turned([[.05, 0], [1.7, 0], [1.7, .4], [1.3, .5]], bz(), 22), t.ball((0, 0, .3), 1.1, br(), "glow", 14, (1, 1, .5))), (math.cos(a), math.sin(a), 0)) for a in np.arange(5) / 5 * TAU - 1.4], [t.tube(curve([(q * 4, 0, 21.6), (q * 5, 0, 26), (q * 10, 0, 27), (q * 11, 0, 20)], 6), 1.0, copper(.2), 10) for q in (-1, 1)])
# Trade
M["blue-enamel"] = lambda t: ([at(t, (-15, 0, k * 1.5), lambda: t.turned(curve([[.05, .3], [8, .2], [12, 1.0], [14, 2.2], [13.8, 2.6], [11.6, 1.5], [.05, .8]], 4), enam(), 56)) for k in range(8)], [at(t, (14, 6, k * 3.4), lambda: pot(t, [[4.6, 0], [8, 3], [10, 7.6]], enam(), 52, thick=.5)) for k in range(3)], at(t, (13, -14, 0), lambda: t.turned(curve([[.05, 0], [4, 0], [6.6, 4], [6.8, 8], [4, 12], [2.2, 16], [2.6, 18], [2.2, 18], [1.8, 16], [.05, 16]], 4), enam(), 48)))
M["carpets"] = lambda t: [at(t, (0, y, z), lambda c=c: (roll(t, 80, 8.4, cloth(c[0], c[1], 5), pal()), [t.tube([(x, 8.5 * math.sin(a), 8.4 - 8.5 * math.cos(a)) for a in np.linspace(.3, 5.8, 36)], .5, cloth(c[2], None, 6), 6, flat=.4) for x in (-34, -30, -12, 12, 30, 34)], [t.tube([(q * 40 + q * g.uniform(0, 3), 8 * math.sin(a), 8.4 - 8 * math.cos(a)) for a in (b, b + .02)], .2, cloth("#e6d6b0"), 4) for g in (random.Random(2),) for q in (-1, 1) for b in np.linspace(.4, 5.6, 14)])) for y, z, c in ((-9.4, 0, ("#8f2418", "#b03a22", "#e0b050")), (9.4, 0, ("#1c3f7c", "#2f5fa4", "#e2c480")), (0, 15.6, ("#7a4a1c", "#a56a2a", "#a3281c")))]


def masks_(t):
    for k, (x, y, s) in enumerate(((-17, 8, br()), (0, 9, plain("#e8dfc8", .6)), (17, 8, leather("#8a3a22", "#5a2414")), (-9, -14, blue()), (9, -14, plain("#2a2a2c", .4)))):
        with t.moved(shift(x, y, 0) @ turn("Z", (k - 2) * .1) @ Matrix.Scale(.92, 4)): mask(t, s, 14, 19, "open", True, .3 + k * .2, .8 + .1 * k, br() if k else bz())
    t.held = None
M["masks"] = masks_


M["riding-hides"] = lambda t: [at(t, (0, 0, k * 6.4), lambda k=k: folded(t, 58 - k, 38, 6.2, bronzescale((.55, .8, .65)[k % 3]), 2, k + 3)) for k in range(4)]
M["desert-honey"] = lambda t: crate_of(t, 46, 34, 14, pal(), br(), lambda k, p, g: None, 3, wood("#b89a55", "#dcc27c", 0, 2.), .3, 0) or [at(t, (-14 + (k % 3) * 14, -8 + (k // 3) * 16, 3.6), lambda: (setattr(t, "glass", "#ffd58a"), bottle(t, curve([[4.6, 0], [5.4, .8], [5.4, 9], [4.2, 11], [4.2, 13]], 4), br(), .3, 36), t.turned([[.02, .5], [5.0, .8], [5.0, 8.6], [.02, 8.7]], plain("#1c0d04", .06, 0., "#3a1a08"), 30), t.turned([[.02, 14.4], [4.8, 14.4], [4.9, 12.2], [4.4, 12.2]], cloth("#c9762a", "#dd9040"), 30), ring(t, 4.4, .2, cord(), (0, 0, 12.4), many=30, sides=5))) for k in range(6)]
M["gossip-letters"] = lambda t: crate_of(t, 50, 36, 22, pal(), br(), lambda k, p, g: at(t, p, lambda: (box(t, (0, 0, 0), (11, 7, .5), paper(("#e2d3a8", "#d2bb84", "#e8dfc6")[k % 3], "#b89a62", "#3a1c10" if k % 2 else None, 1.2, .5, 1), .08), t.ball((0, 0, .5), .9, wax(("#8f1d14", "#1c3f7c", "#2f5a34")[k % 3], "#b03a28"), many=12, squash=(1, 1, .35))), (g.gauss(0, .55), g.gauss(0, .55), 1), g.uniform(0, 6)), 4, None, .6, 60, 9)
M["copper-wire"] = lambda t: [at(t, (x, y, z), lambda: reel(t, 16, 18, pal(), copper(.1), None, True)) for x, y, z in ((-18, 0, 0), (18, 4, 0))]


def sweets(t): case(t, 24, 18, 6, blue(), au(), cloth("#f0e4d0", "#fff6e6"), lambda z: [at(t, (-9 + (k % 7) * 3, -6 + (k // 7) * 3, z), lambda k=k: (t.ball((0, 0, 1.0), 1.15, plain(("#f2b8c0", "#f6e2a8", "#bfe0c4", "#fbf4ea")[k % 4], .7), many=14, squash=(1, 1, .9)), t.ball((0, 0, 2.0), .3, plain("#8f1d2c", .4), many=8))) for k in range(35)])
M["bitter-sweets"] = sweets
M["sun-cloth"] = lambda t: bales(t, lambda k: folded(t, 32, 40, 11, cloth("#efe6cc", "#fffaf0", 9, .5, .5), 6, k + 2), 32, 40, 11, 2, 3, red())


M["fake-relics"] = lambda t: crate_of(t, 56, 40, 20, pal(), br(), lambda k, p, g: at(t, p, lambda: [lambda: token(t, brass(.9), 3, "eye"), lambda: t.turned(curve([[.05, 0], [2, 0], [3.4, 4], [1.2, 8], [1.6, 9], [.05, 9]], 4), clay(), 24), lambda: gem(t, (0, 0, 0), 1.6, 6, 6, crystal("#2f7a5c", "#7fd0a8")), lambda: t.turned(curve([[.05, 0], [3, .4], [4.6, 3], [4.2, 3], [2.8, .9], [.05, .6]], 4), bronze(.9), 28), lambda: finger_ring(t, au(), stone("#a3141c", "#5a0a0e"), 1.6)][k % 5](), (g.gauss(0, .6), g.gauss(0, .6), 1), g.uniform(0, 6)), 3, wood("#b89a55", "#dcc27c", 0, 2.), .45, 24, 7) or setattr(t, "held", None)
M["oil-of-thorn"] = lambda t: ([at(t, (x, y, 0), lambda: (setattr(t, "glass", "#cfe0a0"), bottle(t, curve([[5.4, 0], [6.4, 1], [6.4, 14], [3, 19], [1.8, 24], [2.2, 25]], 4), br(), .3, 36), t.turned(curve([[.02, .6], [5.8, 1.2], [5.9, 11], [.02, 11.2]], 3), plain("#4a5c10", .05, 0., "#7a8a1c"), 30), at(t, (0, 0, 24), lambda: cork(t, (0, 0, 0), 1.7, 3, pal())), t.tube([(6.5 * math.cos(a), 6.5 * math.sin(a), 6 + .8 * math.sin(3 * a)) for a in np.arange(40) / 40 * TAU], .3, cord(), 5, closed=True))) for x, y in ((-14, 0), (0, 3), (14, 0), (-7, -14), (7, -14))], box(t, (0, -4, -1.6), (48, 38, 1.6), pal(), .3))
# Explorer's things
M["sand-sled-line"] = lambda t: (coil(t, 12, 1.1, liz(), 5, (0, 0, 0), 1), t.tube(curve([(12, 2, 9), (18, -3, 5), (15, -12, 1.4), (6, -17, 1.2), (-2, -15, 1.2), (-3, -10, 1.0)], 10), np.linspace(1.2, .25, 51), liz(), 11), [t.tube([(12 * math.cos(a) + 3.4 * math.cos(q) * math.cos(a), 12 * math.sin(a) + 3.4 * math.cos(q) * math.sin(a), 5 + 5.6 * math.sin(q)) for q in np.linspace(0, TAU * 2, 50)], .4, red(), 6) for a in (2, 4.4)], setattr(t, "held", ("bar", (0, 12, 9.6))))
M["bazaar-map"] = lambda t: chart(t, 26, 20, paper("#e6d2a0", "#ccae6c"), plain("#1c3f7c", .7), plain("#a3281c", .7), 9, None, (-.2, .3), .7)


M["salve-of-scales"] = lambda t: tin(t, 3.6, 2.4, br(), None, enam(), wax("#d9742a", "#ec9a4a"))
M["sun-robe"] = lambda t: cloak(t, cloth("#efe8d6", "#fffaf0", 8), blue(), 11, 17, 3, br())


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
LAMP = dict(color="#ffe0a0", edge="#ff7a14", bright=2.4)
hot = lambda: plain("#ffb040", .2)
def egg(t, r, h, s=None, foot=True):
    """A closed egg of bronze scales, standing in a ring."""
    t.turned(curve([[.05, h * .06], [r * .55, h * .09], [r * .94, h * .30], [r, h * .46], [r * .80, h * .76], [r * .40, h * .95], [.05, h]], 6), (s or bronzescale)(), 52); foot and [ring(t, r * k, r * .075, lampbronze(), (0, 0, h * z), many=44, sides=8) for k, z in ((.62, .04), (.70, .14))]
def scale_of(l, w): return [(w * math.sin(math.pi * min(1, u * .86 + .14)) ** .7 * q, l * u) for q, U in ((1, np.linspace(0, 1, 15)), (-1, np.linspace(1, 0, 15)[1:])) for u in U]


def rattle(t):
    t.glow = LAMP
    for k in range(7): r = 3.4 - k * .33; at(t, (0, 0, k * 1.62), lambda: t.turned(curve([[.05, 0], [r * .7, 0], [r, .5], [r * .96, 1.1], [r * .55, 1.7], [.05, 1.75]], 4), bronzescale(.9) if k % 2 == 0 else enamel(), 40)); ring(t, r * .80, .13, hot(), (0, 0, k * 1.62 + 1.60), many=36, sides=6, skin="glow") if k < 6 else None
    t.turned(curve([[1.0, 11], [.8, 12], [.4, 13.2], [.05, 13.6]], 4), lampbronze(), 24); ring(t, 1.2, .26, lampbronze(), (0, 0, 14.4), (0, 1, 0), 26, 8); t.tube(curve([(0, .8, 15), (3, 3, 12), (7, 4, 5), (9, 1, .5), (14, -1, .4)], 8), .75, leather(), 7, flat=.25); t.held = ("bar", (0, 0, 14.6))
M["caravan-bell"] = rattle


def star_lamps(t):
    t.glow = LAMP
    for x, y, s in ((-13, 4, 1.15), (12, 6, .95), (2, -14, .8)):
        with t.moved(shift(x, y, 0) @ Matrix.Scale(s, 4)):
            t.turned(curve([[.05, 0], [5, 0], [6, .8], [9.6, 4], [10.4, 7.4], [8.4, 11], [4, 13], [.05, 13.4]], 6), lampbronze(), 56); ring(t, 10.4, .5, enamel(), (0, 0, 7), many=60, sides=8); t.turned(curve([[2.6, 13], [1.8, 14], [2.6, 15.4], [.05, 16.4]], 4), enamel(), 30)
            for z, r, n, w in ((9.0, 9.9, 16, .62), (10.9, 8.4, 14, .54), (12.3, 5.8, 10, .44), (4.6, 9.9, 16, .54)): [t.ball((r * math.cos(a), r * math.sin(a), z), w, hot(), "glow", 9) for a in (np.arange(n) + (n % 4) / 4) / n * TAU]
    t.held = None
M["brass-lamps"] = star_lamps


def wine(t):
    for k, (x, y, h) in enumerate(((-12, 5, 36), (12, 6, 34), (0, -14, 30))):
        with t.moved(shift(x, y, 0)): egg(t, 9.4, h); at(t, (0, 0, h * .955), lambda: way.stopper(t, 2.6)); [t.tube([(9.4 * f * 1.03 * math.cos(a), 9.4 * f * 1.03 * math.sin(a), h * z) for z, f in zip(np.linspace(.1, .95, 24), np.interp(np.linspace(.1, .95, 24), [.06, .09, .30, .46, .76, .95], [.3, .56, .94, 1.0, .80, .40]))], .42, leather(), 6) for a in np.arange(6) / 6 * TAU]; ring(t, 9.7, .5, enamel(), (0, 0, h * .46), many=52, sides=8)
    t.held = None
M["date-wine"] = wine


def ovens(t):
    t.glow = LAMP
    for x, y, s in ((-15, 5, 1.), (15, 4, .95), (0, -20, .9)):
        with t.moved(shift(x, y, 0) @ Matrix.Scale(s, 4)):
            t.turned(curve([[10.5, 1.6], [12.8, 3], [13.4, 7], [11.6, 13], [7.6, 17], [3.6, 18.6], [3.2, 18.0], [.05, 17.2]], 5), bronzescale(1.1), 60); ring(t, 11.4, .8, lampbronze(), (0, 0, 1.7), many=56, sides=9); [at(t, (9.6 * math.cos(a), 9.6 * math.sin(a), 0), lambda: t.turned([[.05, 0], [1.5, 0], [1.1, 2], [.05, 2.2]], lampbronze(), 16)) for a in np.arange(5) / 5 * TAU]
            at(t, (0, -12.9, 6.8), lambda: (t.turned(curve([[.05, .9], [4.0, .7], [4.6, .1]], 3), hot(), 34, "glow"), ring(t, 4.7, .8, enamel(), (0, 0, .5), many=40, sides=9)), (0, -1, .14)); at(t, (0, 0, 17.5), lambda: t.turned(curve([[.05, 1.0], [3.0, .9]], 2), hot(), 24, "glow")); ring(t, 3.5, .55, lampbronze(), (0, 0, 18.5), many=36, sides=8)
    t.held = None
M["clay-stoves"] = ovens


def sun_disc(t):
    t.glass = "#ffd890"; t.turned(curve([[.02, 2.0], [4, 1.7], [7.6, .8], [8.2, .3], [7.6, -.3], [4, -1.1], [.02, -1.4]], 5), plain("#eee", .05), 60, "glass"); O = scale_of(5.0, 2.0)
    [at(t, (8.0 * math.cos(a), 8.0 * math.sin(a), .1 + .25 * (k % 2)), lambda: t.plate(O, .5, bronzescale(1.6) if k % 2 else enamel(), bevel=.12), (0, 0, 1), a + math.pi / 2) for k, a in enumerate(np.arange(16) / 16 * TAU)]; ring(t, 8.3, .42, lampbronze(), (0, 0, .4), many=70, sides=8); t.held = ("palm",)
M["sun-lens"] = sun_disc


def tail_seal(t):
    t.tube(curve([(0, 0, 1.6), (0, 0, 5), (.8, 0, 8), (3.0, 0, 9.8), (5.0, 0, 8.6), (4.8, 0, 6.6), (3.4, 0, 6.6)], 8), np.linspace(1.5, .28, 49), bronzescale(1.2), 16); t.turned(curve([[.05, 0], [3.5, 0], [3.8, .4], [3.6, 1.2], [2.0, 2.0], [.05, 2.2]], 4), lampbronze(), 44); ring(t, 3.75, .26, enamel(), (0, 0, .8), many=44, sides=8); [ring(t, r, .15, lampbronze(), (0, 0, z), many=30, sides=6) for r, z in ((1.6, 3.2), (1.5, 4.4))]
    at(t, (8.6, -5, 0), lambda: (way.tub(t, 6.2, 6.2, 2.4, .5), t.turned([[.05, 1.7], [2.7, 1.7]], plain("#1c50b0", .08), 30))); t.held = ("stem", 4)
M["tax-stamp"] = tail_seal


def ear(t):
    P = [[((1.0 + 6.4 * u ** 1.7) * math.cos(a) * (1 + .08 * math.cos(6 * a) * u), (1.0 + 6.4 * u ** 1.7) * math.sin(a) * (1 + .08 * math.cos(6 * a) * u) + 3.0 * (1 - u) ** 2, 13 * u + 1) for a in np.arange(66) / 66 * TAU] for u in np.linspace(0, 1, 24)]; Q = [[(x * .93, (y - 3 * (1 - u) ** 2) * .93 + 3 * (1 - u) ** 2, z + .02) for x, y, z in r] for r, u in zip(P, np.linspace(0, 1, 24))]
    t.sheet(P + Q[::-1], bronzescale(1.1), round_v=True, smooth=70); t.tube(P[-1], .34, lampbronze(), 8, closed=True); t.turned([[.05, 12.2], [6.7, 12.6]], leather(), 50, bend=lambda r, z, a, n: (r * (1 + .08 * math.cos(6 * a)), z)); [t.tube([(0, 0, 12.75), (6.7 * math.cos(a), 6.7 * math.sin(a), 12.95)], .12, lampbronze(), 5) for a in np.arange(6) / 6 * TAU]; t.ball((0, 0, 12.8), .9, enamel(), many=20, squash=(1, 1, .5)); t.ball((0, 3, .8), 1.5, enamel(), many=22, squash=(1, 1, .8)); t.held = ("stem", 3)
M["tomb-ear"] = ear


def dice(t):
    for k, (x, y, a) in enumerate(((0, 0, .3), (3.6, 1.6, 1.3), (1.0, -3.4, 2.5))): d = np.array([math.cos(a), math.sin(a), .0]); c = np.array([x, y, 1.12]); gem(t, tuple(c), 1.3, 1.7, 5, bronzescale(3) if k else enamel(), foot=1.7, way=tuple(d)); ring(t, 1.32, .13, lampbronze(), tuple(c), tuple(d), 40, 6); [t.ball(tuple(c + d * .5 * (j - k / 2) + np.array([0, 0, 1.05])), .15, plain("#ffd89a", .3), many=9) for j in range(k + 1)]
    t.held = ("palm",)
M["sand-dice"] = dice


def sesha(t):
    O = curve([(0, -13, 0), (3.0, -11, 0), (3.6, -5, 0), (3.4, 2, 0), (5.6, 8, 0), (6.6, 13, 0), (5.0, 13.6, 0), (3.0, 9.4, 0), (1.2, 12, 0), (0, 15.6, 0), (-1.2, 12, 0), (-3.0, 9.4, 0), (-5.0, 13.6, 0), (-6.6, 13, 0), (-5.6, 8, 0), (-3.4, 2, 0), (-3.6, -5, 0), (-3.0, -11, 0)], 4, True)[:, :2]
    at(t, (0, 0, .7), lambda: t.plate(O, 1.4, leather(), bevel=.25)); at(t, (0, 0, 1.5), lambda: t.plate([(x * .9, y * .95) for x, y in O], .3, bronzescale(1.4), bevel=.1)); [t.tube(curve([(q * 3.6, -6, 1.2), (q * 3.8, -7.5, 5), (0, -11.6, 6.4)], 7), .75, leather(), 8, flat=.3) for q in (-1, 1)]; [t.tube(curve([(-3.6, y, 1.2), (-3.2, y + .6, 3.9), (0, y + 1, 4.9), (3.2, y + .6, 3.9), (3.6, y, 1.2)], 6), .7, leather(), 8, flat=.3) for y in (-1, 4)]; [t.ball((0, y + 1, 5.2), .8, enamel(), many=16, squash=(1, 1, .6)) for y in (-1, 4)]
    heap(t, (0, 1, 1.7), 5, 14, .6, 50, lambda k, p, g: t.ball(p, g.uniform(.12, .25), sand(), many=6), 2); t.held = ("palm",)
M["sandal-of-sesha"] = sesha


def weigher(t):
    """Two hanging bowls on the two ends of a bent tail that stands on its own coil."""
    t.glow = LAMP; t.tube([((6.6 - a * .24) * math.cos(a), (6.6 - a * .24) * math.sin(a), 1.2 + a * .30) for a in np.linspace(0, TAU * 2.2, 90)], np.linspace(.5, 1.3, 90), bronzescale(1.2), 14); t.tube(curve([(1.6, 2.6, 5), (0, .8, 7), (0, 0, 12), (0, 0, 27)], 8), np.linspace(1.3, .7, 25), bronzescale(1.2), 14); t.ball((0, 0, 28), 1.6, enamel(), many=26); ring(t, 1.7, .26, lampbronze(), (0, 0, 28), (0, 1, 0), 34, 8)
    t.tube(curve([(-14, 0, 25.6), (-9, 0, 28.8), (0, 0, 28), (9, 0, 31.0), (14, 0, 29.0)], 8), .52, lampbronze(), 10)
    for q, z in ((-1, 25.6), (1, 29.0)): t.ball((q * 14, 0, z), .7, hot(), "glow", 14); [t.tube([(q * 14, 0, z), (q * 14 + 4.6 * math.cos(a), 4.6 * math.sin(a), z - 12.4)], .10, lampbronze(), 5) for a in np.arange(5) / 5 * TAU]; at(t, (q * 14, 0, z - 15.6), lambda: way.tub(t, 10, 10, 3.4, .3, dress=False)); q < 0 and t.ball((-14, 0, 12), 1.4, crystal("#a3141c", "#e0404a"), many=14)
    t.held = None
M["empty-scales"] = weigher


def coil_hat(t):
    c = cloth("#a8501c", "#d07a30", 7); n = 200; a = np.linspace(0, TAU * 4.4, n); r = np.interp(a, [0, TAU * 4.4], [9.6, 2.4]); t.tube([(r_ * math.cos(b), r_ * math.sin(b), 2.4 + 1.95 * b / TAU + .5 * math.sin(3 * b)) for b, r_ in zip(a, r)], np.interp(np.arange(n), [0, 12, n - 20, n - 1], [.6, 2.5, 1.9, .5]), c, 14); t.turned([[.05, 2], [8.6, 2], [6, 7], [2.4, 10], [.05, 10.4]], c, 40); at(t, (0, -10.4, 5), lambda: (t.plate(scale_of(6.4, 2.2), .6, enamel(), bevel=.15), t.tube([(x, y, .3) for x, y in scale_of(6.4, 2.2)], .24, lampbronze(), 6, closed=True), t.ball((0, 3.2, .5), .7, hot(), "glow", 14, (1, 1, .6))), (0, -1, .3), math.pi); at(t, (0, 0, 0), lambda: t.turned(curve([[.05, 0], [7, 0], [7.4, .4], [7, 1.8], [.05, 1.9]], 3), lampbronze(), 44)); t.glow = LAMP; t.held = ("palm",)
M["smugglers-turban"] = coil_hat


def tiles_(t): O = scale_of(8.4, 3.5); [at(t, (x, y, z), lambda k=k: (t.plate(O, 1.5, grains("#6a3f1c", "#a87a3c", 3, .8), bevel=.35), t.tube([(p * .7, q * .7 + 1.2, .78) for p, q in O], .12, grains("#4a2a12", "#6a3f1c", 5), 5, closed=True)), (0, 0, 1), a) for k, (x, y, z, a) in enumerate(((-3.6, -4, .8, .1), (4.0, -3.6, .8, -.2), (0, -4.6, 2.35, .5), (.6, -3.4, 3.9, -.3)))]; t.sheet([[(x, y, .02 + .12 * math.sin(x)) for y in np.linspace(-7, 7, 6)] for x in np.linspace(-10, 10, 16)], leather()); t.held = ("palm",)
M["trail-cakes"] = tiles_


def eyes(t):
    t.glow = LAMP
    for q in (-1, 1):
        with t.moved(shift(q * 3.9, 0, 3.4) @ turn("Z", q * -.14) @ turn("X", math.pi / 2) @ turn("Z", q * .22)): E = lambda k, z: [(3.6 * k * math.cos(a), 2.7 * k * math.copysign(abs(math.sin(a)) ** 1.3, math.sin(a)), z) for a in np.arange(52) / 52 * TAU]; t.sheet([E(1.0, -1.6), E(1.12, -.4), E(1.06, .9), E(.86, 1.2), E(.82, .6)], bronzescale(1.6), round_v=True, smooth=60); t.sheet([E(.84, .7), E(.5, 1.0), E(.02, 1.15)], plain("#2a1204", .04, 0., "#7a3a08"), round_v=True, smooth=80); t.tube(E(.88, 1.16), .16, enamel(), 7, closed=True); t.tube([(0, y, 1.2 - abs(y) * .12) for y in np.linspace(-1.9, 1.9, 9)], [.02, .12, .2, .24, .26, .24, .2, .12, .02], hot(), 6, "glow")
    t.tube(curve([(-.9, -.6, 3.6), (0, -.9, 4.2), (.9, -.6, 3.6)], 6), .4, lampbronze(), 8); t.tube(curve([(-7.4, .4, 3.4), (-8.6, 6, 3.6), (-5, 13, 3.4), (0, 15, 3.2), (5, 13, 3.4), (8.6, 6, 3.6), (7.4, .4, 3.4)], 9), 1.1, leather(), 8, flat=.22); t.held = ("palm",)
M["dune-goggles"] = eyes


def forty_one(t):
    for k in range(41): a = TAU * k / 41 * .90 + .3; l = 6.6 + 1.5 * math.sin(k * 2.4); R = lambda u: 2.6 + l * u; real = k == 20; s = enamel() if real else (steel() if k % 3 else lampbronze()); z = .6 + .55 * (k % 3); t.tube([(R(u) * math.cos(a + .10 * math.sin(u * 3)), R(u) * math.sin(a + .10 * math.sin(u * 3)), z) for u in np.linspace(0, 1 if not real else 1.35, 12)] + [((R(.94 if not real else 1.28)) * math.cos(a + .10 + (.03 + .02 * (k % 3))), R(.94 if not real else 1.28) * math.sin(a + .10 + (.03 + .02 * (k % 3))), z)], .17 if not real else .30, s, 6)
    ring(t, 2.5, .42, bronzescale(2.4), (0, 0, 1.2), many=44, sides=10); ring(t, 2.5, .16, lampbronze(), (0, 0, 1.7), many=44, sides=6); t.held = ("palm",)
M["picklocks"] = forty_one


def still(t):
    egg(t, 6.4, 15, lampbronze); [t.tube([(6.4 * f * 1.04 * math.cos(a + z), 6.4 * f * 1.04 * math.sin(a + z), 15 * z) for z, f in zip(np.linspace(.12, .93, 26), np.interp(np.linspace(.12, .93, 26), [.06, .09, .30, .46, .76, .95], [.3, .56, .94, 1., .80, .42]))], .34, copper(), 7) for a in np.arange(9) / 9 * TAU]; at(t, (0, 0, 14), lambda: way.lid(t, 7.0, 7.0, 4.4)); t.tube(curve([(4.9, 0, 3.4), (8, 0, 4.2), (9.8, 0, 2.6)], 5), np.linspace(.8, .45, 11), lampbronze(), 10); t.ball((9.9, 0, 1.5), .42, plain("#8fd0dc", .03, 0., "#d8f4f8"), many=12); t.held = ("stem", 13)
M["water-still"] = still


def cones(t): t.glow = LAMP; way.tub(t, 32, 26, 9, .8); [at(t, (r * math.cos(a), r * .8 * math.sin(a), 7.0), lambda k=k: (t.tube([(((1.3 - .16 * q) * .5) * math.cos(q * 2.2), ((1.3 - .16 * q) * .5) * math.sin(q * 2.2), .5 + q * .62) for q in np.linspace(0, 7, 24)], np.linspace(.62, .10, 24), grains(("#6a3a1c", "#8a5a2c", "#4a3a2c")[k % 3], "#a87a44", 9), 7), k in (3, 11) and t.ball((0, 0, 5.0), .34, hot(), "glow", 9))) for k, (r, a) in enumerate([(12, b) for b in np.arange(18) / 18 * TAU] + [(8, b) for b in np.arange(12) / 12 * TAU] + [(4, b) for b in np.arange(6) / 6 * TAU] + [(0, 0)])]; t.held = None
M["incense-cones"] = cones


def wheels(t):
    O = way.disc(24); at(t, (0, 0, .8), lambda: t.plate(O, 1.6, bronzescale(1.0), bevel=.4)); t.tube([(x, y, 1.9) for x, y in O], .8, lampbronze(), 9, closed=True); g = random.Random(6)
    for k in range(19): r = (6.4, 5.2, 4.4, 3.6, 3, 2.6, 2.2)[k % 7]; a = k * 2.399; R = 3.9 * math.sqrt(k + .4); n = int(r * 4); T = [((r * (1 + (.07 if j % 6 in (1, 2, 3) else -.05 if j % 6 else 0))) * math.cos(TAU * j / (6 * n) + .5 * (j % 6 == 3) / n), (r * (1 + (.07 if j % 6 in (1, 2, 3) else -.05 if j % 6 else 0))) * math.sin(TAU * j / (6 * n) + .5 * (j % 6 == 3) / n)) for j in range(6 * n)]; at(t, (R * math.cos(a), R * math.sin(a), 2.0 + .7 * (k % 4)), lambda: (t.plate(T, .55, (lampbronze, enamel, steel, copper)[k % 4](), [scale_hole(r, b) for b in np.arange(5) / 5 * TAU] if r > 3 else [], .06), t.ball((0, 0, .3), r * .16, enamel() if k % 4 != 1 else lampbronze(), many=12, squash=(1, 1, .7))))
    t.held = None
def scale_hole(r, b): return [(r * .30 * math.cos(b) * (1 + u) + -math.sin(b) * v * r * .16, r * .30 * math.sin(b) * (1 + u) + math.cos(b) * v * r * .16) for u, v in ((0, 0), (.35, 1), (.8, 1.1), (1.2, 0), (.8, -1.1), (.35, -1))]
M["clockwork"] = wheels


def first_cup(t): d = [(1.2, 5, .35), (3.4, 4, .3), (5.2, 6, .3)]; t.turned(curve([[.05, .6], [1.6, .3], [2.0, 0], [2.5, .2], [3.4, 1.6], [5.0, 4.0], [6.0, 7.0], [5.8, 7.2], [4.7, 4.4], [3.0, 2.2], [.05, 1.6]], 5), brass(), 60, bend=lambda r, z, a, n: (r * (1 + .05 * abs(math.cos(4 * a)) * (r > 3)) - sum(k * math.exp(-((z - h) / 1.1) ** 2 - (math.remainder(a - b, TAU) / .3) ** 2) for b, h, k in d) * (r > 3.2), z)); t.turned([[.05, 4.4], [4.55, 4.4]], plain("#3d7f86", .04, 0., "#5aa6a8"), 44); [t.tube([((2.2 + 3.9 * u ** .7) * math.cos(a), (2.2 + 3.9 * u ** .7) * math.sin(a), .5 + 6.3 * u) for u in np.linspace(.05, .95, 12)], .11, enamel(), 5) for a in np.arange(8) / 8 * TAU + .39]; t.held = ("stem", 2)
M["cup-of-the-first-drink"] = first_cup


def boxes_(t):
    for k, (x, y, a, c) in enumerate(((-11, 3, .3, lampbronze), (10, -3, -.5, enamel))):
        with t.moved(shift(x, y, 0) @ turn("Z", a)): way.tub(t, 17, 13, 5.6, 1.); at(t, (0, 0, 5.4), lambda: t.turned(curve([[.05, 1.4], [5.4, 1.0], [7.4, 0]], 4), bronzescale(1.4), 40, bend=lambda r, z, a, n: (r * (1 - .12 * abs(math.sin(a))), z))); t.tube(curve([(-6, 0, 7.0), (-2, 1, 8), (3, -.4, 8), (6.6, 0, 8.6)], 7), np.interp(np.arange(22), [0, 5, 14, 21], [.6, 1.5, 1.35, .7]), c(), 14); t.ball((7.4, 0, 9), 1.15, c(), many=16, squash=(1.4, 1, .8)); t.tube(curve([(-6, 0, 7), (-8.4, 0, 8.4), (-9.2, 1, 11), (-7.4, 2, 12.6), (-6.2, 1.4, 11.4)], 6), np.linspace(.6, .12, 25), c(), 9); [t.tube(curve([(p, q * 1.2, 7.8), (p + .8, q * 2.8, 8), (p + 1.4, q * 3.4, 6.2)], 4), .35, c(), 7) for p in (-3, 3.6) for q in (-1, 1)]; [t.ball((7.8, q * .8, 9.6), .28, hot(), "glow", 8) for q in (-1, 1)]
    t.glow = LAMP; t.held = None
M["music-boxes"] = boxes_


def noon(t):
    O = scale_of(58, 21); box(t, (0, 2, 0), (40, 26, 3), lampbronze(), 1.2); [at(t, (0, -7 + k * 5, 2.4), lambda k=k: (t.plate([(x * (1 - .06 * k), y * (1 - .05 * k)) for x, y in O], 1.3, metal("#c9d0d2", "#eef2f2", "#ffffff", "#3a3a38", "#6a6a60", .1, .06, .02), bevel=.25), t.tube([(x * (1 - .06 * k), y * (1 - .05 * k), 0) for x, y in O], .95, enamel() if k == 0 else bronzescale(), 8, closed=True)), (0, -1, .14)) for k in range(4)]; t.held = None
M["mirror-glass"] = noon
def singing(t): way.tub(t, 46, 46, 24, .8); t.sheet([[(q * 21.6 * math.cos(a), q * 21.6 * math.sin(a), 20 + 9 * (1 - q) + .5 * math.sin(4 * a + q * 9)) for a in np.arange(40) / 40 * TAU] for q in np.linspace(.02, 1, 14)], grains("#e6dcc4", "#fbf5e4", 16, .7), round_v=True, flip=True); at(t, (6, -6, 25), lambda: (way.tub(t, 8, 8, 5, .3, dress=False), t.tube(curve([(4, 0, 4), (9, 0, 6), (13, 0, 5)], 4), .5, lampbronze(), 8)), (.3, .2, 1)); t.held = None
M["glass-sand"] = singing
def spice(t): way.tub(t, 32, 26, 12, .72); t.turned([[.05, 8.8], [13.6, 8.4]], plain("#a8200c", .8), 44, bend=lambda r, z, a, n: (r * (1 - .19 * abs(math.sin(a))), z)); heap(t, (0, 0, 8.8), 23, 17, 4, 420, lambda k, p, g: t.tube([(p[0], p[1], p[2]), (p[0] + g.uniform(-1, 1), p[1] + g.uniform(-1, 1), p[2] + g.uniform(-.2, .5)), (p[0] + g.uniform(-2, 2), p[1] + g.uniform(-2, 2), p[2] + g.uniform(-.3, .3))], .14, plain(("#a8200c", "#d1481a", "#e88a1e")[k % 3], .7), 4, ends=False), 3); t.held = None
M["saffron-dust"] = spice


def clan_lamp(t):
    """An egg that is an eye: the lid of scales is what one works with the thumb."""
    t.glow = LAMP; egg(t, 5, 12.5); E = [(3.0 * math.cos(a), 2.1 * math.copysign(abs(math.sin(a)) ** 1.3, math.sin(a))) for a in np.arange(48) / 48 * TAU]
    at(t, (0, -4.75, 6), lambda: (t.sheet([[(x * k, y * k, z) for x, y in E] for k, z in ((1.0, 0), (.6, .8), (.02, 1.1))], hot(), "glow", round_v=True, smooth=85), t.tube([(x * 1.06, y * 1.1, .15) for x, y in E], .42, lampbronze(), 9, closed=True), [t.tube([(x * 1.05, 1.2 + k * .75 + .4 * math.cos(x * .5), 1.0 - k * .30) for x in np.linspace(-2.6 + k * .4, 2.6 - k * .4, 14)], .44, enamel(), 9) for k in range(3)]), (0, -1, .05))
    at(t, (0, 0, 11.6), lambda: way.stopper(t, 1.3)); t.tube(curve([(-4.4, 0, 8.6), (-5.6, 0, 13), (0, 0, 17.4), (5.6, 0, 13), (4.4, 0, 8.6)], 9), .42, lampbronze(), 9); t.held = ("bar", (0, 0, 17.4))
M["night-lantern"] = clan_lamp
FINE = {"finders-rod", "cup-of-the-first-drink", "sandal-of-sesha", "mask-of-the-morning", "mask-of-the-bargain", "mask-of-the-dead-king", "mask-without-a-face", "empty-scales", "ledger-of-debts", "coin-with-one-side"}
if __name__ == "__main__": every(M, FINE)
