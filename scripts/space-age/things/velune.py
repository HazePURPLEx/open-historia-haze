# Open Historia — the things of the Velune, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python velune.py <folder> [names, as a pattern] [size of its pictures]. Cream and gold, amber light, wings; the Unlit: black, and quiet.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from kinds import _hay
from run import every
from lights import *
import ways
from ways import wear

wear("velune", globals())

AMBER = dict(color="#ffe9bc", edge="#ffa52e", bright=2.6)
gd, sg = white_gold_ = (lambda: metal("#b8924c", "#dcb870", "#fff0c4", "#3a2810", "#8a7444", .2, .24, .15)), silver
wax_ = lambda: wax("#efe2bc", "#d9c48a")
lav = lambda: cloth("#a894c4", "#cbbce0", 8, .6, .4)
blackw = dawnchitin
dark = dawnchitin
amb = lambda: crystal("#b8661a", "#f0b04a", .08)
pine = dawnchitin
moth = lambda: scales("#d8c49c", "#f4ead0", 3.2, .6)
M = {}


def wing(t, s, long, wide, at_=(0, 0, 0), q=1, lift=.2, spot=None, edge=None):
    """One wing, lying: root at 0, out along x."""
    out = [(0, 0), (.25, .30), (.6, .52), (.92, .50), (1.0, .28), (.86, .02), (.62, -.20), (.35, -.18), (.12, -.08)]; C = curve([(x, y, 0) for x, y in out], 6, True)[:, :2]; f = lambda x, y: (at_[0] + q * x * long, at_[1] + y * wide, at_[2] + lift * long * x * x + .012 * long * math.sin(math.atan2(y + .05, x + .05) * 24) * x); mid = (.5, .15)
    top = [[f(mid[0] + (x - mid[0]) * k, mid[1] + (y - mid[1]) * k) for x, y in C] for k in (.02, .3, .55, .8, 1)]; t.sheet(top, s, round_v=True, smooth=85, flip=q < 0); t.sheet([[(x, y, z - .07) for x, y, z in r] for r in top], s, round_v=True, smooth=85, flip=q > 0); [t.tube([tuple(np.array(f(u * a, u * b)) + [0, 0, .04]) for u in np.linspace(.02, .95, 10)], np.linspace(long * .010, long * .003, 10), edge or s, 5) for a, b in ((.9, .5), (.98, .28), (.8, 0), (.6, .5))]
    if spot: p = f(.68, .24); t.sheet([[(p[0] + r * long * .10 * math.cos(a), p[1] + r * long * .10 * math.sin(a), p[2] + .10 + .02 * long * math.cos(a) * q * r) for a in np.arange(20) / 20 * TAU] for r in (.02, .5, 1)], spot, round_v=True, flip=True)


def east(t): lantern(t, gd(), AMBER, "#ffd48a", 4, 12, 8, "moth", None, False, .5); [t.tube(curve([(3.6 * math.cos(a), 3.6 * math.sin(a), 3), (7.4 * math.cos(a), 7.4 * math.sin(a), 4.4), (7.0 * math.cos(a), 7.0 * math.sin(a), 8), (3.4 * math.cos(a), 3.4 * math.sin(a), 8.6)], 7), .32, gd(), 9) for a in np.arange(4) / 4 * TAU + .78]; t.held = ("palm",)
M["lamp-of-the-east"] = east


def feather_scale(t, s=None, z=.6, long=19): s = s or metal("#c2c6cc", "#eceff2", "#ffffff", "#54585e", "#8a8a90", .05, .2, .05); L = [[(-long / 2 + u * long, v * 3.6 * math.sin(math.pi * min(.98, .08 + .9 * u)) ** .6, z + 1.6 * u * u + .5 * (1 - v * v) + .05 * math.sin(v * 26)) for v in np.linspace(-1, 1, 24)] for u in np.linspace(0, 1, 30)]; t.sheet(L, s, smooth=85); t.sheet([[(x, y, q - .16) for x, y, q in r] for r in L], s, smooth=85, flip=True); t.tube([(-long / 2 - 2 + u * long * .9, 0, z + .55 + 1.6 * max(0, u - .08) ** 2) for u in np.linspace(0, 1, 14)], np.linspace(.32, .08, 14), s, 8); t.held = ("palm",)
M["lunaras-feather"] = lambda t: feather_scale(t)


M["moon-in-a-box"] = lambda t: (pot(t, [[5.6, 0], [6, .4], [6, 5.4]], sg(), 52, thick=.4, full=(grains("#8f8f94", "#c4c4c8", 14, .95), 4.2)), [ring(t, 6.05, .18, gd(), (0, 0, z), many=52, sides=6) for z in (.8, 5.2)], at(t, (8.6, -4, 5.2), lambda: (t.turned([[.05, .9], [6, .6], [6.3, 0], [6.3, -.9], [6.0, -.9], [5.9, .2], [.05, .4]], sg(), 52), t.sheet([[(2.6 * r * math.cos(a), 2.6 * r * math.sin(a), 1.02 - .02 * r) for a in np.arange(26) / 26 * TAU] for r in (.02, .6, 1)], gd(), round_v=True, flip=True)), (.62, -.25, .5)), setattr(t, "held", ("palm",)))
M["snuffer"] = lambda t: (at(t, (0, -17, 3.2), lambda: t.turned(curve([[2.9, -4], [3.2, -3.8], [2.4, 0], [1.0, 3.4], [.35, 5.4], [.05, 6]], 5), dark(), 40)), at(t, (0, -17, 3.2), lambda: t.turned(curve([[2.8, -4], [2.1, 0], [.05, 3]], 4), plain("#030304", .95), 36)), t.tube(curve([(0, -17, 8.6), (0, -14, 9.4), (0, -8, 6), (0, 6, 2.4), (0, 20, 2)], 9), np.linspace(.4, .75, 37), dark(), 11), t.tube(curve([(0, 20, 2), (2.2, 23, 2.2), (0, 25.4, 2.4), (-2.2, 23, 2.6), (0, 20.6, 2.6)], 7), .4, dark(), 9), t.ball((0, -17, 9.4), .7, stone("#1b1a24", "#3a3850"), many=14), setattr(t, "held", ("bar", (0, 12, 2.2))))
# Loot
M["dance-card"] = lambda t: ([t.sheet([[(x, y + 1.2 * math.sin(x * .5) , .3 + .9 * abs(math.sin(x * .55)) + o) for y in (-1, 0, 1)] for x in (np.linspace(-11, 11, 60))], silk("#e0b02c", "#f6d264"), smooth=80, flip=o == 0) for o in (0, .07)], [t.tube([(x, 1.2 * math.sin(x * .5) + .4 * math.sin(x * 6), .42 + .9 * abs(math.sin(x * .55))) for x in np.linspace(-3.6, 3.4, 60)], .07, plain("#5a2a14", .8), 4)], setattr(t, "held", ("palm",)))
M["amber-drops"] = lambda t: heap(t, (0, 0, .7), 9, 7, 1.4, 17, lambda k, p, g: lump(t, p, g.uniform(.7, 1.25), k, amb(), (1.2, .9, .75), .08, 16), 5) or [t.tube([(.6 + math.cos(a) * .4, -.6, 2.5 + .1 * math.sin(a)) for a in np.linspace(0, 3, 6)], .08, plain("#120a04", .8), 4)] and None
M["wing-dust"] = lambda t: (pot(t, [[2.8, 0], [3.4, .6], [3.4, 3], [2.9, 3.6]], cream(), 40, thick=.35, full=(grains("#d8b050", "#f4dc94", 18, .6), 2.9)), at(t, (4.4, -2.4, .4), lambda: t.turned([[.05, 0], [3.2, 0], [3.3, .3], [3, .8], [.5, 1.1], [.4, 1.7], [.05, 1.8]], cream(), 36)), at(t, (-1, -6, .6), lambda: (rod(t, (-4, 0, 0), (3, 0, 0), .32, gd()), t.tube([(3, 0, 0), (4, 0, .1), (5.4, 0, 0)], [.45, .9, .2], grains("#c9b48c", "#e8d8b4", 8), 14)), (0, 0, 1), .3), setattr(t, "held", ("palm",)))


def empty_cocoon(t): s = _wool("#d8ccb0", "#f2ead6"); C = curve([(-16, 0, 5), (-6, 0, 5.6), (6, 0, 5.4), (16, 0, 5)], 10); t.tube(C, np.interp(np.arange(31), [0, 6, 16, 26, 30], [1.4, 4.6, 5.4, 4.2, 1.2]), s, 34); t.tube(curve([(-11, -1.4, 9.8), (-3, -.6, 11), (6, -1.2, 10.8), (12, -.8, 9.2)], 8), np.interp(np.arange(25), [0, 12, 24], [.1, .85, .1]), plain("#0c0a08", .95), 8, flat=.5); [t.tube(curve([(q * 16, 0, 5), (q * 20, 2, 5.6), (q * 24, -1, 4)], 5), .16, s, 5) for q in (-1, 1)]
def _wool(a, b): s = Stuff("wool"); n = s.noise(5, 6, .7, bent=1.5, stretch=(.5, 1.6, 1.6)); c = s.mix(n, a, b); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.2), .2, .8), .5), c, "#5a4a34"); return s.done(c, .95, 0., n, .16)
M["moth-cocoon"] = empty_cocoon
M["honey-stick"] = lambda t: ([at(t, (x, y, z), lambda: (t.tube([(-4.6, 0, .5), (4.6, 0, .5)], .5, crystal("#c9781a", "#f4b850", .06), 12), [t.tube([(q * 4.6, 0, .5), (q * 5.2, 0, .5), (q * 6.2, 0, .5)], [.45, .16, .6], paper("#efe2c0", "#d8c490"), 10) for q in (-1, 1)]), (0, 0, 1), a) for x, y, z, a in ((0, 0, 0, .1), (.4, 1.6, 0, .24), (0, .8, .9, -.3))], setattr(t, "held", ("palm",)))
M["spent-wick"] = lambda t: (sheet_map(t, 9, 6, paper("#efe2c0", "#d8c490"), [(plain("#4a2a14", .8), .05, [(x, -.5 + .1 * math.sin(x * 22)) for x in np.linspace(-.6, .4, 50)], False)], .5, 2), rope(t, curve([(-3, .8, .8), (0, 1.4, .8), (3, .7, .7)], 8), .22, cord()), t.ball((3.2, .7, .7), .3, plain("#0c0a08", .95), many=10))
M["resin-plug"] = lambda t: (pot(t, [[5, 0], [6, 1], [6, 7], [6.4, 7.6]], tin_m(), 44, thick=.3), lump(t, (0, 0, 6.4), 5, 3, amb(), (1, 1, .6), .12, 30), at(t, (1, 0, 8), lambda: rod(t, (0, 0, -2), (0, 0, 8), .5, pine()), (.3, .2, 1)), setattr(t, "held", ("palm",)))
def tin_m(): return metal("#8d9294", "#b4b7b6", "#dfe2e0", "#2a261f", "#7c4a24", .3, .3)


def night_moth(t): t.glass = "#eef4ee"; bottle(t, curve([[3.4, 0], [4, .4], [4, 9], [3.2, 10.4], [3.2, 11.4]], 4), sg(), .16, 44); t.turned([[.05, 11.2], [3.5, 11.2], [3.5, 13], [.05, 13.2]], gd(), 40, smooth=30); [t.ball((1.6 * math.cos(a), 1.6 * math.sin(a), 13.15), .22, plain("#0c0a08", .9), many=6) for a in np.arange(5) / 5 * TAU]; t.tube(curve([(-2, -1, .4), (0, .4, 3.6), (1.4, .6, 7)], 6), np.linspace(.35, .15, 13), bark(), 8); at(t, (.6, -.2, 5.2), lambda: (t.tube([(0, -1.2, 0), (0, 0, .1), (0, 1.0, 0)], [.2, .42, .3], moth(), 10), [wing(t, scales("#4a3a5a", "#8a78a0", 6, .7), 2.7, 3.0, (q * .2, 0, .1), q, .25, amb()) for q in (-1, 1)]), (0, -.9, .5)); t.held = ("palm",)
M["moth-in-glass"] = night_moth
M["shadow-shawl"] = lambda t: folded(t, 22, 17, 4.4, _black_wool(), 5, 3) or [t.tube([(x, -8.7 - .2, z), (x + .2, -9.6, z - .4), (x, -10.8, .2)], .10, _black_wool(), 4) for x in np.arange(-10, 10.4, .8) for z in (1.4,)] and None
def _black_wool(): return cloth("#0c0b0e", "#19171c", 7, .98)
M["lantern-hook"] = lambda t: staff(t, pine(), 90, 1.0, lambda: (t.turned([[1.1, -2], [1.3, -2], [1.3, 3], [.05, 3.4]], gd(), 20), t.tube(curve([(0, 0, 3), (0, 0, 8), (3, 0, 12), (7, 0, 10), (7, 0, 6)], 6), np.linspace(.8, .4, 25), gd(), 10)), gd())
M["silver-antenna-ring"] = lambda t: (t.tube([(.95 * math.cos(a), .95 * math.sin(a), .2 + .06 * a) for a in np.linspace(0, TAU * 1.9, 70)], .10, sg(), 8), t.ball((.95, 0, .25), .2, amb(), many=12), t.ball((.95 * math.cos(TAU * 1.9), .95 * math.sin(TAU * 1.9), .92), .2, amb(), many=12), setattr(t, "held", ("palm",)))
M["lighthouse-ledger"] = lambda t: (book(t, 13, 19, 2.8, cloth("#6a5a8c", "#8a78ac", 6), paper(), gd()), at(t, (0, 2, 2.85), lambda: (ring(t, 2.4, .12, gd(), many=34, sides=6), [rod(t, (.9 * math.cos(a), .9 * math.sin(a), 0), (2.0 * math.cos(a), 2.0 * math.sin(a), 0), .10, gd(), 5) for a in np.arange(8) / 8 * TAU])), setattr(t, "held", ("palm",)))
M["seal-of-the-followed"] = lambda t: (t.turned(curve([[.05, 0], [2.4, 0], [2.5, .5], [2.3, 1.2], [1.0, 1.8], [.8, 3.2], [1.2, 5]], 4), gd(), 40), [wing(t, gd(), 3.6, 4.4, (q * .4, 0, 5), q, .5, amb()) for q in (-1, 1)], t.ball((0, 0, 5.4), .9, amb(), many=18, squash=(1, 1, 1.4)), setattr(t, "held", ("stem", 2.6)))
M["light-in-a-stone"] = lambda t: (setattr(t, "glow", dict(color="#fff0d0", edge="#ff9a6a", bright=3.0)), setattr(t, "glass", "#ffe8d8"), bottle(t, curve([[3, 0], [4.6, 2], [4.8, 5], [2.4, 8.6], [1.4, 10], [1.6, 11.4]], 5), sg(), .24, 48), t.ball((0, 0, 4.6), 2.9, sg(), "glow", 30), at(t, (0, 0, 11), lambda: cork(t, (0, 0, 0), 1.35, 2.2, gd())), [t.tube(curve([(q * 1.6, 0, 10.6), (q * 5, 0, 8), (q * 5.2, 0, 3.6), (q * 2.6, 0, .2)], 7), .18, gd(), 7) for q in (-1, 1)], setattr(t, "held", ("palm",)))
M["key-of-wax"] = lambda t: (key(t, wax("#e8d49c", "#c9a85a"), "moth", 7.6, ((.2, .7), (.55, .5)), None, .4), lump(t, (.2, -8, .5), .9, 2, wax("#e8d49c", "#c9a85a"), (1, 1, .5), .3, 14))
def _living_halo(t): t.glow = AMBER; [at(t, (8.6 * math.cos(a), 8.6 * math.sin(a), 4 + .9 * math.sin(a * 3)), lambda: (t.tube([(0, -.8, 0), (0, 0, .1), (0, .8, 0)], [.14, .3, .2], gd(), 8), [wing(t, gd(), 1.9, 2.1, (q * .12, 0, .08), q, .55) for q in (-1, 1)], t.ball((0, 0, .35), .2, gd(), "glow", 8)), (.3 * math.cos(a), .3 * math.sin(a), 1), a) for a in np.arange(19) / 19 * TAU]; t.tube([(8.6 * math.cos(a), 8.6 * math.sin(a), 4 + .9 * math.sin(a * 3)) for a in np.arange(110) / 110 * TAU], .05, gd(), 4, closed=True); t.turned(curve([[.05, 0], [5, 0], [5.4, .5], [2, 1.2], [.6, 2.4], [.05, 2.6]], 4), blackw(), 36); [t.tube(curve([(0, 0, 2.2), (5 * math.cos(a), 5 * math.sin(a), 2.4), (8.6 * math.cos(a), 8.6 * math.sin(a), 3.6)], 6), .08, gd(), 5) for a in np.arange(3) / 3 * TAU]
M["crown-of-moths"] = _living_halo
# Trade
M["night-honey"] = lambda t: jars(t, 6, 17, gd(), "#fff4d0", gd(), hay=False, glow=dict(color="#ffe9a8", edge="#f0b440", bright=.9))


M["moth-silk"] = lambda t: bales(t, lambda k: folded(t, 30, 38, 11, silk(("#e8dcc0", "#d8c8e4", "#f0d8b0")[k % 3], ("#fbf4e2", "#f0e8f8", "#fff0d4")[k % 3]), 7, k + 1), 30, 38, 11, 2, 3, lav())
M["amber-panes"] = lambda t: (setattr(t, "glass", "#e8962c"), box(t, (0, 0, 0), (70, 26, 4), pine(), .6), [box(t, (0, -7 + k * 4.6, 5), (56, .9, 42 - k * 2), sg(), .2, "glass") for k in range(4)], [box(t, (x, 0, 4), (3, 23, 6), pine(), .4) for x in (-25, 25)], [rope(t, curve([(x, -13, 4), (x, -12, 30), (x, -8, 49), (x, 8, 44), (x, 13, 20), (x, 13, 4)], 7), .5, cord()) for x in (-17, 17)])
M["lamp-herbs"] = lambda t: (crate_of(t, 52, 38, 16, pine(), gd(), lambda k, p, g: sack(t, (p[0], p[1], p[2] - 2), 13, 12, sacking("#c9bda0", "#e0d6bc"), k + 1, lav()), 3, None, .35, 9, 5), at(t, (0, -26, 0), lambda: [t.tube(curve([(x, -4, .4), (x * 1.1, 0, .8), (x * 1.8, 5, .6)], 5), np.interp(np.arange(11), [0, 5, 10], [.12, .2, .7]), leaf("#7f8c74", "#a8b49a"), 6, flat=.5) for x in np.linspace(-3, 3, 13)]))


def quilts(t): [at(t, (0, 0, z), lambda k=k: (folded(t, 54, 38, 13, silk(*c), 2, k + 2), [rod(t, (-26, y, 13.2), (26, y, 13.2), .16, gd(), 5) for y in np.arange(-14, 30, 7)])) for k, (z, c) in enumerate(((0, ("#e8dcc0", "#fbf4e2")), (13.4, ("#c8b8dc", "#e6dcf0"))))]
M["feather-quilts"] = quilts


M["bat-fruit"] = lambda t: (t.turned(curve([[14, 0], [17, 3], [19, 11], [20, 12], [18.6, 12], [16, 3], [.05, 1]], 4), wicker("#2a262c", "#4a444e"), 60), t.tube([(19 * math.cos(a), 0, 12 + 20 * math.sin(a)) for a in np.linspace(0, math.pi, 30)], .9, wicker("#2a262c", "#4a444e"), 9), heap(t, (0, 0, 9), 30, 30, 8, 34, lambda k, p, g: (lump(t, p, 3.4, k, plain("#14111c", .22, 0., "#2a2238"), (1, 1, 1.05), .04, 20), t.tube([(p[0], p[1], p[2] + 3.3), (p[0] + .4, p[1], p[2] + 4.6)], .2, bark(), 5)), 4), at(t, (13, -21, 3.2), lambda: (lump(t, (0, 0, 0), 3.3, 4, plain("#14111c", .22, 0., "#2a2238"), (1, 1, .95), .03, 24), at(t, (0, -2.0, 0), lambda: t.turned([[.05, 1.3], [2.6, 1.2], [2.7, 1.0]], plain("#d8dce4", .15, 0., "#ffffff"), 24), (0, -1, .3)))))
M["prayer-ribbons"] = lambda t: [at(t, (x, y, z), lambda k=k: t.sheet([[((2.6 + a * .16) * math.cos(a), (2.6 + a * .16) * math.sin(a), h) for h in (0, 5)] for a in np.linspace(0, TAU * 5, 90)], silk(*[("#c0402c", "#dc6444"), ("#e0b02c", "#f6d264"), ("#a894c4", "#d8c8ec"), ("#e8dcc0", "#fbf4e2"), ("#3a7a8a", "#64a8b4")][k % 5]), smooth=85) or t.turned([[7.7, 0], [7.8, .1], [7.8, 4.9], [7.7, 5], [2.4, 5], [2.4, 0], [7.7, 0]], silk(*[("#c0402c", "#dc6444"), ("#e0b02c", "#f6d264"), ("#a894c4", "#d8c8ec"), ("#e8dcc0", "#fbf4e2"), ("#3a7a8a", "#64a8b4")][k % 5]), 40)) for k, (x, y, z) in enumerate([(-17, -9, 0), (0, -9, 0), (17, -9, 0), (-17, 8, 0), (0, 8, 0), (17, 8, 0), (-9, 0, 5.1), (9, 0, 5.1), (0, 1, 10.2)])]
M["clear-varnish"] = lambda t: jars(t, 6, 15, plain("#c98a2c", .03, 0., "#f0c060"), "#fff4dc", tin_m(), hay=False)
M["night-orchids"] = lambda t: [at(t, (x, y, 0), lambda k=k: plant(t, leaf("#22362c", "#3c5a44"), leaf("#3a5a3c", "#5a7a50"), 9, 24, (cream(), grains("#2a1c12", "#4a3422", 8), 7, 9), k + 2, .5, plain(("#e8dcf8", "#5a3a94", "#f4e4c4")[k], .4, 0., ("#ffffff", "#8a64c8", "#fff8e8")[k]))) for k, (x, y) in enumerate(((-15, 3), (14, 5), (0, -13)))]
M["smoked-glass"] = lambda t: (setattr(t, "glass", "#6a4422"), case(t, 40, 28, 9, pine(), gd(), lav(), lambda z: [at(t, (-13 + (k % 6) * 5.2, 0, z + 5.6), lambda: (t.turned(curve([[.02, .7], [4, .5], [5.6, 0], [4, -.5], [.02, -.7]], 4), sg(), 40, "glass"), ring(t, 5.6, .16, gd(), many=40, sides=6)), (1, 0, .12)) for k in range(6)]))


def books_(t): [at(t, (x, y, z), lambda k=k: book(t, 20, 26, 3.2, cloth(("#6a5a8c", "#c0402c", "#2f5a6a", "#d8a83a", "#4a6a3a")[k % 5], ("#8a78ac", "#d8604a", "#4a7c8c", "#ecc560", "#688a54")[k % 5], 6), paper("#f0e6cc", "#dccca4"), None), (0, 0, 1), a) for k, (x, y, z, a) in enumerate(((-12, 0, 0, .04), (-12.4, .3, 3.3, -.06), (-11.8, 0, 6.6, .08), (12, 1, 0, -.05), (12.4, .6, 3.3, .1)))]; at(t, (12, 0, 6.7), lambda: (t.sheet([[(x, y, .3 + 1.6 * math.sin(min(1, abs(x) / 5) * 1.57) * math.exp(-abs(x) / 16)) for y in (-13, 0, 13)] for x in np.linspace(-19, 19, 34)], paper("#f4ecd6", "#e0d2ac"), smooth=80), at(t, (9, 0, 1.6), lambda: [wing(t, scales("#c98a3a", "#f0c878", 5, .7), 6.6, 8, (q * .3, 0, 0), q, .12, plain("#5a3a94", .6)) for q in (-1, 1)])), (0, 0, 1), .06)
M["storybooks"] = books_
M["perfumed-oil"] = lambda t: (setattr(t, "glass", "#f8e8f0"), case(t, 32, 22, 8, cream_box(), gd(), lav(), lambda z: [at(t, (-11 + k * 5.5, 0, z), lambda k=k: (bottle(t, curve([[1.6, 0], [2.4, 1.6], [2.2, 4.4], [.7, 6.6], [.7, 8.2]], 4), sg(), .14, 28), t.turned(curve([[.02, .2], [2.0, 1.6], [2.0, 4], [.02, 4.2]], 3), plain(("#e8b040", "#d890b0", "#a8c880", "#c0a0e0", "#f0d890")[k], .03), 22), t.ball((0, 0, 9.2), 1.0, amb(), many=16, squash=(1, 1, 1.4)))) for k in range(5)]))
def cream_box(): return paint("#e6d9ba", "#f0e6cc", "#a8864f", .4, .7)


def black_mirrors(t):
    for k, (x, y, a) in enumerate(((-13, 0, .12), (13, 3, -.12))):
        with t.moved(shift(x, y, 1) @ turn("Z", a) @ turn("X", -.16) @ shift(0, 0, 21) @ turn("X", math.pi / 2)): t.plate([(11 * math.cos(b), 19 * math.sin(b)) for b in np.arange(50) / 50 * TAU], 1.0, plain("#050507", .03, 0., "#0b0b10"), bevel=.2); t.tube([(11.4 * math.cos(b), 19.4 * math.sin(b), .2) for b in np.arange(60) / 60 * TAU], .95, blackw(), 9, closed=True); [t.tube(curve([(11.4 * math.cos(b), 19.4 * math.sin(b), .8), (13.6 * math.cos(b + .1), 22 * math.sin(b + .1), 1), (13 * math.cos(b + .25), 21 * math.sin(b + .25), .8)], 5), np.linspace(.7, .15, 11), blackw(), 8) for b in np.arange(9) / 9 * TAU]
        with t.moved(shift(x, y + 5, 0) @ turn("Z", a)): box(t, (0, 0, 0), (12, 12, 1.4), blackw(), .3)
M["spinning-tops"] = lambda t: (setattr(t, "glow", AMBER), [at(t, (x, y, 0), lambda k=k: (t.turned(curve([[.05, 0], [.4, .8], [5, 5.6], [6, 7.4], [5, 9.2], [1.4, 10.4], [.7, 11], [.7, 14], [1.2, 14.6], [.05, 15]], 4), paint(*(("#b8402c", "#c8543a"), ("#d8a02c", "#e8b84a"), ("#6a5a9c", "#8474b4"), ("#2f6a6a", "#4a8a88"))[k % 4], "#c9ab7c", .35, .6), 44), [ring(t, 5.9, .28, gd(), (0, 0, 7.4), many=44, sides=7)], [t.ball((4.6 * math.cos(a), 4.6 * math.sin(a), 9.3), .4, gd(), "glow", 8) for a in np.arange(7) / 7 * TAU]), n) for k, (x, y, n) in enumerate(((-12, 4, (.10, .1, 1)), (10, 6, (-.3, .2, 1)), (0, -10, (.05, -.2, 1)), (15, -8, (.75, -.4, .55))))])
# Explorer's things
M["lamp-staff"] = lambda t: (setattr(t, "glow", AMBER), setattr(t, "glass", "#ffd48a"), staff(t, pine(), 104, 1.0, lambda: (t.turned(curve([[1.0, -2], [1.6, 0], [3.4, 1.6], [3.6, 2.2], [.05, 2.4]], 4), gd(), 30), t.ball((0, 0, 5.4), 1.7, gd(), "glow", 20), t.turned(curve([[3.3, 2.2], [3.5, 5], [2.4, 8.4]], 4), gd(), 36, "glass"), t.turned(curve([[2.6, 8.2], [3.2, 8.6], [1, 10.6], [.05, 12]], 4), gd(), 30), [t.tube(curve([(3.4 * math.cos(a), 3.4 * math.sin(a), 2), (3.9 * math.cos(a), 3.9 * math.sin(a), 5), (2.6 * math.cos(a), 2.6 * math.sin(a), 8.6)], 4), .2, gd(), 6) for a in np.arange(5) / 5 * TAU]), gd()), setattr(t, "held", ("bar", (0, 4, 1.6))))


def glide(t): [wing(t, silk("#d8c498", "#f4e8c8"), 34, 40, (q * 3, 6, 3), q, .10, amb(), gd()) for q in (-1, 1)]; [wing(t, silk("#c8b0d8", "#e8dcf0"), 25, 30, (q * 3, -8, 2), q, .10, amb(), gd()) for q in (-1, 1)]; t.tube(curve([(0, 20, 3), (0, 4, 4), (0, -14, 3)], 7), 1.9, leather("#8a6a44", "#6a4c2c"), 12, flat=.5); [t.tube(curve([(q * 1.6, 14, 4), (q * 6, 8, 8), (q * 5, -4, 7), (q * 1.6, -8, 4)], 7), .8, leather("#8a6a44", "#6a4c2c"), 8, flat=.3) for q in (-1, 1)]; t.held = None
M["glide-cloak"] = glide


def feeler(t): t.tube(arc(7.2, -.3, math.pi + .3, 34, 0, 0, 1), .5, gd(), 9, flat=1.6); [(lambda C: (t.tube(C, np.linspace(.3, .08, len(C)), gd(), 7), [t.tube(curve([tuple(C[j]), tuple(C[j] + np.array([p * 1.4, .2, .5]) * (1.3 - j / len(C))), tuple(C[j] + np.array([p * 2.2, .1, 1.3]) * (1.3 - j / len(C)))], 3), np.linspace(.10, .03, 7), gd(), 4) for j in range(5, len(C) - 1, 2) for p in (-1, 1)]))(curve([(q * 3, 6.6, 1.4), (q * 4.2, 7.4, 6), (q * 6.4, 8, 11), (q * 9.6, 8, 14)], 9)) for q in (-1, 1)]; t.ball((0, 7.4, 1.4), .9, amb(), many=16); t.held = ("palm",)
M["feeler"] = feeler
M["wood-map"] = lambda t: chart(t, 22, 17, paper("#17151a", "#242028"), plain("#4a444e", .4), plain("#8a7a4a", .4), 12, None, (.3, .4), .8)
M["keepers-key"] = lambda t: (key(t, gd(), "none", 9, ((.05, .9), (.4, .6), (.7, .9))), setattr(t, "glow", AMBER), ring(t, 1.0, .22, gd(), (0, -.2, .6), many=26, sides=8), t.ball((0, 1.9, .7), .75, gd(), "glow", 18, (1, 1.8, .9)), [t.tube(curve([(q * .8, .4, .6), (q * 1.5, 1.6, .6), (q * .5, 3.4, .6)], 5), np.linspace(.24, .06, 11), gd(), 7) for q in (-1, 1)])
M["wing-balm"] = lambda t: tin(t, 3.2, 2.2, gd(), None, cream(), wax("#f0d480", "#fbe8b0"))
M["nectar-flask"] = lambda t: (flask(t, 4, 15, cream(), pine(), gd(), loop=gd()), setattr(t, "held", ("palm",)))
M["warm-wool"] = lambda t: (setattr(t, "glow", AMBER), folded(t, 34, 24, 8, _wool("#d8a85a", "#f0cc88"), 5, 4), t.tube(curve([(15, -10, 8), (18, -13, 6), (19.6, -14, 4)], 5), .4, cord(), 7), t.ball((20, -14.2, 4.4), .7, gd(), "glow", 12, (1, 1, 1.6)), None)
M["whisper-line"] = lambda t: (at(t, (0, 0, 0), lambda: reel(t, 2.4, 2.0, dark(), metal("#8a8a94", "#c4c4cc", "#ffffff", "#2a2a30", "#5a5a60", .05, .2))), setattr(t, "held", ("palm",)))


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
warm_ = lambda: plain("#ffd888", .2)
GOLDEN = dict(color="#fff0c8", edge="#ffa03a", bright=2.6)
def spun(t, r, h, z=0., open_=.0, s=None, skin="solid"): t.turned(curve([[.05, z], [r * .55, z + h * .05], [r * .96, z + h * .30], [r, z + h * .52], [r * .74, z + h * .84], [max(.05, r * open_), z + h]], 7), (s or cocoon)(), 50, skin, bend=lambda R, z_, a, n: (R * (1 + .025 * math.sin(5 * a + z_)), z_))
def wick(t, z, h, r=.8): t.turned(curve([[.05, z], [r, z + h * .22], [r * .6, z + h * .6], [.05, z + h]], 6), warm_(), 20, "glow")
def feelers(t, z, l, r=.16): [(t.tube(curve([(0, 0, z), (q * l * .30, -l * .10, z + l * .55), (q * l * .85, -l * .10, z + l * .82)], 7), np.linspace(r, r * .4, 15), dawnchitin(), 6), [t.tube([(q * l * (.30 + .55 * u), -l * .10, z + l * (.55 + .27 * u)), (q * l * (.30 + .55 * u) - q * l * .06, -l * .10, z + l * (.55 + .27 * u) + l * .15)], [r * .45, r * .15], dawnchitin(), 4) for u in np.linspace(.1, 1, 7)]) for q in (-1, 1)]


def late_guest(t):
    """A cocoon with its side let open, and the wick inside. One edge is scorched."""
    t.glow = GOLDEN; f = lambda u, a: (5.2 * math.sin(math.pi * min(.97, .10 + u * .84)) ** .8 * math.cos(a), 5.2 * math.sin(math.pi * min(.97, .10 + u * .84)) ** .8 * math.sin(a), 1 + 18 * u); a0 = lambda u: -math.pi / 2 + 1.0 * math.sin(math.pi * u) ** .8 + .02
    G = [[f(u, a) for a in np.linspace(a0(u), 1.5 * math.pi - (a0(u) + math.pi / 2), 40)] for u in np.linspace(.02, 1, 28)]; t.sheet(ways.solid(G, .3), cocoon(), round_v=True, smooth=85); [t.tube([r[k] for r in G], .22, dawnchitin() if k else plain("#1c120e", .9), 7) for k in (0, -1)]; wick(t, 5, 9, 1.7); t.tube([(0, 0, 1.6), (0, 0, 5.4)], .5, dawnchitin(), 8); way.wing(t, (0, 4.4, 10), 6, 6.4, 0, .5); t.tube(curve([(0, 0, 18.6), (0, 0, 21), (2.4, 0, 23), (0, 0, 25), (-2, 0, 23.4)], 7), np.linspace(.6, .2, 29), dawnchitin(), 8); t.held = ("bar", (0, 0, 25))
M["lamp-of-the-guest"] = late_guest


def tin_song(t):
    """Four wings beaten out of tin by somebody who had never done it, round a flame that shines through every dent."""
    t.glow = dict(color="#fff6d8", edge="#ffcf5a", bright=3.4); s = tin_m(); wick(t, 3.4, 9, 2.0); t.turned(curve([[.05, 0], [3.8, .2], [4.2, 1.2], [2.0, 3], [.05, 3.2]], 4), s, 9, smooth=20)
    for k in range(4):
        a0 = k * TAU / 4 + .2; f = lambda u, v: ((4.6 + 1.4 * math.sin(u * 3) + .16 * math.sin(u * 17 + v * 9 + k)) * math.cos(a0 + v * .62 * (.5 + .5 * math.sin(math.pi * u))), (4.6 + 1.4 * math.sin(u * 3) + .16 * math.sin(u * 17 + v * 9 + k)) * math.sin(a0 + v * .62 * (.5 + .5 * math.sin(math.pi * u))), 1.6 + (14 + 1.4 * math.cos(v * 2)) * u); G = [[f(u, v) for v in np.linspace(-1, 1, 12)] for u in np.linspace(0, 1, 16)]; t.sheet(ways.solid(G, .16), s, round_v=True, smooth=30); [t.tube(curve([f(.15, 0), f(.5, v), f(.95, v * 1.0)], 5), .16, s, 5) for v in (-.7, 0, .7)]; g = random.Random(k); [t.ball(tuple(np.array(f(g.uniform(.2, .9), g.uniform(-.7, .7))) * np.array([1.02, 1.02, 1])), .24, warm_(), "glow", 7) for _ in range(6)]
    t.tube(curve([(-5.4, 0, 14), (-4, 0, 20), (0, 0, 22), (4, 0, 20), (5.4, 0, 14)], 7), .26, s, 7); t.held = ("bar", (0, 0, 22))
M["lamp-without-oil"] = tin_song


def first_dance(t):
    """Too splendid: two rows of gilded wings, enamel eyes, and eleven years old."""
    t.glow = GOLDEN; g = gd(); wick(t, 8, 10, 2.2); t.turned(curve([[.05, 0], [6.4, 0], [6.8, .8], [4, 2.2], [1.8, 4], [2.4, 7], [.05, 8]], 5), g, 48); [way.wing(t, (3.0 * math.cos(a), 3.0 * math.sin(a), 6), 13 if k % 2 else 9, 5.4 if k % 2 else 4.4, a - math.pi / 2, 1.5, False) for k, a in enumerate(np.arange(6) / 6 * TAU)]; ring(t, 6.0, .5, g, (0, 0, 8.4), many=60, sides=9); [t.ball((6.2 * math.cos(a), 6.2 * math.sin(a), 8.4), .85, amb(), many=16) for a in np.arange(12) / 12 * TAU]; [t.tube(curve([(6 * math.cos(a), 6 * math.sin(a), 8.4), (8.4 * math.cos(a), 8.4 * math.sin(a), 6.6), (7.6 * math.cos(a), 7.6 * math.sin(a), 4.4)], 5), .12, g, 5) for a in np.arange(12) / 12 * TAU]; t.tube(curve([(0, 0, 17), (0, 0, 22), (2.8, 0, 25), (0, 0, 28), (-2.6, 0, 25.4)], 7), np.linspace(.6, .3, 29), g, 9); t.held = ("bar", (0, 0, 28))
M["painted-lamp"] = first_dance


def dusk_ringer(t):
    """Four thin wings of bronze on one stem: moved, they sing against each other. The striker between them is wrapped in cloth."""
    b = metal("#a8743a", "#d09a58", "#ffe0a8", "#3a200e", "#8a5a7a", .2, .24, .2)
    for k in range(4): a = k * TAU / 4; s = 1 - .10 * k; f = lambda u, v: ((1.2 + 8.4 * s * math.sin(u * 1.5)) * math.cos(a + v * .58 * math.sin(math.pi * min(.99, .15 + .8 * u))), (1.2 + 8.4 * s * math.sin(u * 1.5)) * math.sin(a + v * .58 * math.sin(math.pi * min(.99, .15 + .8 * u))), 19 - 15 * s * u - 1.2 * v * v * u); G = [[f(u, v) for v in np.linspace(-1, 1, 14)] for u in np.linspace(0, 1, 20)]; t.sheet(ways.solid(G, .34), b, round_v=True, smooth=85); t.tube([r[0] for r in G] + [r[-1] for r in G[::-1]], .26, gd(), 7); [t.tube([f(u, v) for u in np.linspace(.05, .97, 12)], .13, gd(), 5) for v in (-.5, 0, .5)]
    t.turned(curve([[.05, 18], [1.9, 18.4], [1.4, 20.4], [.05, 21.4]], 4), gd(), 26); rod(t, (0, 0, 19), (0, 0, 7), .35, gd()); t.ball((0, 0, 6.4), 1.9, lav(), many=24); ring(t, 1.3, .26, cocoon(), (0, 0, 8.0), many=22, sides=6); feelers(t, 21, 6, .2); ring(t, 1.6, .3, gd(), (0, 0, 22.6), (0, 1, 0), 26, 8); t.held = ("bar", (0, 0, 24))
M["bell-of-dusk"] = dusk_ringer


def signal(t): t.glow = GOLDEN; spun(t, 2.5, 6.6, 0, .0, wingskin); [t.tube([(2.56 * math.cos(a) * math.sin(c), 2.56 * math.sin(a) * math.sin(c), 3.4 - 3.3 * math.cos(c)) for a in np.linspace(b, b + .5, 7)], .22, warm_(), 7, "glow") for c in (1.1, 1.5, 1.9) for b in np.arange(4) / 4 * TAU + c]; way.wing(t, (0, .6, 5.0), 4.4, 3.4, 0, .4, False); feelers(t, 6.2, 3); t.held = ("palm",)
M["letter-in-light"] = signal


def eater(t):
    """Two black wings folded over what they hold; it shines out where they meet."""
    t.glow = dict(color="#fffdf4", edge="#ffd46a", bright=4.0); t.ball((0, 0, 10), 6.0, warm_(), "glow", 40, (1, 1, 1.35))
    for q in (0, 1): f = lambda u, v: ((7.6 * math.sin(math.pi * min(.985, .05 + .93 * u)) ** .75) * math.cos(q * math.pi + v * 1.50), (7.6 * math.sin(math.pi * min(.985, .05 + .93 * u)) ** .75) * math.sin(q * math.pi + v * 1.50), .6 + 20 * u); G = [[f(u, v) for v in np.linspace(-1, 1, 26)] for u in np.linspace(0, 1, 26)]; t.sheet(ways.solid(G, .5), plain("#0d0a12", .16, 0., "#1e1626"), round_v=True, smooth=85); [t.tube([f(u, v) for u in np.linspace(0, 1, 20)], .26, dawnchitin(), 6) for v in (-1, -.55, 0, .55, 1)]
    feelers(t, 20, 8, .3); [t.tube(curve([(3 * math.cos(a), 3 * math.sin(a), 2.4), (6 * math.cos(a), 6 * math.sin(a), 2.0), (6.4 * math.cos(a), 6.4 * math.sin(a), 0)], 4), np.linspace(.5, .2, 9), dawnchitin(), 7) for a in np.arange(4) / 4 * TAU + .78]; t.held = ("stem", 18)
M["star-swallower"] = eater


def pillow(t): spun(t, 8, 7, 0, .0); [t.tube([(8.1 * math.sin(c) * math.cos(a + c * .5), 8.1 * math.sin(c) * math.sin(a + c * .5), 3.5 - 3.6 * math.cos(c)) for c in np.linspace(.2, 2.9, 18)], .14, dawnchitin(), 5) for a in np.arange(5) / 5 * TAU]; way.wing(t, (0, -1, 6.8), 7, 5, .3, .10, False); t.held = ("palm",)
M["dream-pillow"] = pillow


def globes(t):
    """Each a round of silk over ribs; three are lit, the rest lie flat like shut wings."""
    t.glow = GOLDEN
    for x, y, r in ((-13, 5, 9), (11, 8, 8), (4, -11, 6.6)):
        with t.moved(shift(x, y, 0)):
            t.ball((0, 0, r), r * .97, plain("#ffdc98", .5), "glow", 40, (1, 1, .92)); [t.tube([(r * math.sin(c) * math.cos(a + .9 * math.cos(c)), r * math.sin(c) * math.sin(a + .9 * math.cos(c)), r - r * .93 * math.cos(c)) for c in np.linspace(.12, 3.02, 26)], r * .030, dawnchitin(), 6) for a in np.arange(10) / 10 * TAU]
            for z, k in ((.12, -1), (1.86, 1)): t.turned(curve([[.05, r * z], [r * .3, r * (z + .02 * k)], [r * .5, r * (z - .07 * k)]], 3), wingskin(), 36)
            feelers(t, r * 1.86, r * .5, r * .02)
    for k in range(5): way.wing(t, (-26, -9, .4 + k * .5), 15, 10, -.6 + k * .12, .02, False)
    t.held = None
M["paper-lanterns"] = globes


def slippers(t):
    """For feet that hardly touch: a petal of silk, open at the heel, tied with a wing."""
    for x, y, a, c in ((-14, 4, .1, ("#c0402c", "#dc6444")), (-5, 5, -.05, ("#c0402c", "#dc6444")), (4.6, 1, .3, ("#e0b02c", "#f6d264")), (13.6, 4, .2, ("#e0b02c", "#f6d264")), (22, -4, .6, ("#a894c4", "#d8c8ec"))): _slipper(t, x, y, a, c)
    t.held = None
def _slipper(t, x, y, a, c, long=1.):
    with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(long, 4)): s = silk(*c); w = lambda u: 3.7 * math.sin(math.pi * min(.985, .06 + .90 * u)) ** .62 * (.70 + .34 * u); f = lambda u, v: (w(u) * math.sin(v), -11 + 22 * u + (1.6 * u ** 6), 1.2 - math.cos(v) * (1.2 + (3.6 if u > .55 else 1.4 + 2.2 * max(0, (u - .3) / .25)) * (abs(v) / 2.9) ** 1.5) + 2.6 * u ** 5); V = lambda u: 2.95 if u > .62 else 1.75 + 1.2 * max(0, (u - .45) / .17) ** 2; G = [[f(u, v * V(u) / 2.95) for v in np.linspace(-2.95, 2.95, 30)] for u in np.linspace(0, 1, 34)]; t.sheet(ways.solid(G, .22), s, round_v=True, smooth=85); [t.tube([r[k] for r in G], .15, gd(), 6) for k in (0, -1)]; way.wing(t, (0, -9.0, 3.4), 6.4, 4.6, math.pi, .7, False); t.ball((0, 11.6, 4.0), .6, amb(), many=12)
M["dancing-shoes"] = slippers
def her_shoe(t): _slipper(t, 0, 0, 0, ("#d8d2ea", "#f4f0ff")); heap(t, (0, 0, .1), 12, 20, .2, 40, lambda k, p, g: t.ball(p, .14, plain("#c8c8d0", .6), many=6), 2); t.held = ("palm",)
M["lunaras-shoe"] = her_shoe


def wax_eggs(t): t.glow = GOLDEN; g = random.Random(5); [at(t, (x, y, z), lambda k=k, r=r: (t.turned(curve([[.05, -r * .8], [r * .7, -r * .62], [r, 0], [r * .74, r * .7], [.05, r * .92]], 5), wax_(), 34, bend=lambda R, z_, a, n: (R * (1 + .02 * math.sin(6 * a + k)), z_)), [t.tube([(r * 1.0 * math.sin(c) * math.cos(a + c), r * 1.0 * math.sin(c) * math.sin(a + c), -r * .86 * math.cos(c)) for c in np.linspace(.3, 2.8, 14)], r * .035, wax("#d9b45a", "#c89a3a"), 5) for a in np.arange(4) / 4 * TAU]), (g.gauss(0, .3), g.gauss(0, .3), 1), g.uniform(0, 6)) for k, (x, y, z, r) in enumerate([(-15 + 10 * (k % 4), -8 + 10 * (k // 4) , 4.6, 5.4) for k in range(12)] + [(-10 + 10 * (k % 3), -3 + 10 * (k // 3), 12, 5.2) for k in range(6)])]; t.held = None
M["wax-tablets"] = wax_eggs


def four_hands(t):
    """Two wings back to back, strung from edge to edge: two on each side can play."""
    for x, y, a, s in ((-15, 5, .25, 1.), (15, -2, -.3, .86)):
        with t.moved(shift(x, y, 0) @ turn("Z", a) @ Matrix.Scale(s, 4)):
            for q in (-1, 1): A = curve([(0, 0, 2), (q * 8, 0, 6), (q * 15, 0, 18), (q * 15.6, 0, 31), (q * 10, 0, 40), (q * 4.6, 0, 37)], 9); t.tube(A, np.interp(np.arange(len(A)), [0, 20, len(A) - 1], [1.7, 1.1, .4]), dawnchitin(), 10); B = curve([(0, 0, 2), (q * 1.0, 0, 14), (q * 1.4, 0, 27), (q * 4.6, 0, 37)], 9); t.tube(B, np.linspace(1.2, .5, len(B)), dawnchitin(), 9); [t.tube([tuple(A[int(8 + k * 2.9)]), tuple(B[int(3 + k * 1.95)])], .10, gd(), 4) for k in range(12)]; G = [[tuple(np.array([0, .5, 0]) + A[k] * (1 - v) + B[int(k * (len(B) - 1) / (len(A) - 1))] * v) for v in np.linspace(0, .16, 4)] for k in range(0, len(A), 2)]; t.sheet(ways.solid(G, .3), wingskin(), round_v=True, smooth=80)
            t.turned(curve([[.05, 0], [6, 0], [6.4, .8], [2.6, 2.4], [.05, 3]], 4), dawnchitin(), 34); t.ball((0, -1.0, 4), 1.1, amb(), many=16)
    t.held = None
M["small-harps"] = four_hands


def black_mirrors(t):
    for k, (x, y, s) in enumerate(((-15, 5, 1.), (15, 7, .9), (1, -9, .78))):
        with t.moved(shift(x, y, 0) @ turn("Z", (-.2, .25, 0)[k]) @ Matrix.Scale(s, 4)): O = [(10.4 * math.cos(a) * (1 + .10 * math.cos(2 * a)), 21 + 14.5 * math.sin(a) * (1 - .10 * math.sin(a))) for a in np.arange(64) / 64 * TAU]; at(t, (0, 0, 0), lambda: (t.plate(O, 1.1, plain("#07060a", .03, 0., "#100c16"), bevel=.2), t.tube([(a_, b_, 0) for a_, b_ in O], .8, dawnchitin(), 8, closed=True)), (0, -1, .16)); way.wing(t, (0, 2.6, 25), 17, 20, 0, .9); [t.tube(curve([(q * 4, 0, 8), (q * 8, -4, 4), (q * 9, -7, 0)], 5), np.linspace(1.0, .4, 11), dawnchitin(), 8) for q in (-1, 1)]; t.tube(curve([(0, 2, 8), (0, 8, 4), (0, 12, 0)], 5), np.linspace(1.0, .4, 11), dawnchitin(), 8)
    t.held = None
M["unlit-mirrors"] = black_mirrors


def moon_glasses(t):
    """Two amber eyes on one stem, held by feelers behind the ears."""
    t.glass = "#e8962c"
    for q in (-1, 1): E = [(q * 3.7 + 3.3 * math.cos(a), 0, 3.4 + 3.7 * math.sin(a) * (1 + .10 * math.cos(a) * q)) for a in np.arange(50) / 50 * TAU]; t.sheet([[(q * 3.7 + (p[0] - q * 3.7) * k, -.9 * (1 - k * k), 3.4 + (p[2] - 3.4) * k) for p in E] for k in (.02, .5, .8, 1.)], plain("#eee", .04), "glass", round_v=True, smooth=85); t.tube(E, .34, dawnchitin(), 8, closed=True); t.tube(curve([(q * 6.9, 0, 4.4), (q * 8.4, 3, 5.2), (q * 8.2, 11, 4.8), (q * 7.4, 14.6, 2.0)], 7), np.linspace(.34, .16, 22), dawnchitin(), 7); t.tube(curve([(q * .6, -.1, 4.6), (q * 1.8, -.6, 8.4), (q * 4.4, -.6, 10)], 6), np.linspace(.22, .08, 13), dawnchitin(), 6)
    t.tube(curve([(-.8, 0, 4.2), (0, -.4, 4.9), (.8, 0, 4.2)], 5), .4, dawnchitin(), 8); t.ball((0, -.6, 4.9), .42, amb(), many=12); t.held = ("palm",)
M["dark-spectacles"] = moon_glasses


def logs_of_night(t):
    g = random.Random(4); [(lambda C: t.tube(C, 4.4 * (1 + .10 * np.sin(np.arange(len(C)) * .8 + k)), plain("#0b090d", .8, 0., "#19141c"), 11))(curve([(-38 + g.uniform(-4, 4), y, z), (-13, y + g.uniform(-1.6, 1.6), z + g.uniform(-.8, .8)), (13, y + g.uniform(-1.6, 1.6), z), (38 + g.uniform(-4, 4), y, z)], 8)) for k, (y, z) in enumerate(((-10, 4.4), (0, 4.4), (10, 4.4), (-5, 12), (5, 12), (0, 19.4)))]; [t.tube([(x + math.sin(a), 16.4 * math.cos(a) * (1 - .3 * max(0, math.sin(a))), 11 + 13.6 * math.sin(a) * (1 if math.sin(a) > 0 else .80)) for a in np.arange(50) / 50 * TAU], .8, cocoon(), 7, closed=True) for x in (-20, 0, 20)]; t.held = None
M["dark-wood"] = logs_of_night


def black_wings(t):
    """Its boards and its leaves are the wings of something that never saw a lamp."""
    b = lambda: plain("#0a090c", .30, 0., "#1a161e")
    for k in range(9): f = lambda u, v, k=k: (-7.4 + 15.4 * u * (.86 + .14 * math.sin(v * 2.2 + .6)), -11 + 22 * (v * .5 + .5) * (.72 + .28 * math.sin(min(1, u + .2) * 1.7)) + 2.6 * (1 - u), .3 + k * .42 + .12 * math.sin(u * 5 + v * 3 + k)); G = [[f(u, v) for v in np.linspace(-1, 1, 13)] for u in np.linspace(0, 1, 15)]; t.sheet(ways.solid(G, .30 if k in (0, 8) else .14), b(), round_v=True, smooth=70); k in (0, 8) and [t.tube([r[j] for r in G], np.linspace(.26, .10, 15), dawnchitin(), 6) for j in (0, 3, 6, 9, 12)]
    t.tube([(-7.4, y, 2.0 + .3 * math.sin(y)) for y in np.linspace(-9, 12, 26)], [1.5 + .25 * (k % 2) for k in range(26)], dawnchitin(), 11); t.held = ("palm",)
M["book-of-the-dark"] = black_wings
M["lamp-shard"] = lambda t: (t.plate([(-3, -3.4), (2.2, -4), (4, .4), (1.4, 4.4), (-1, 2.4), (-3.6, 3)], .5, plain("#5a2a9c", .04, 0., "#8450c8"), bevel=.10), setattr(t, "held", ("palm",)))


def night_paint(t):
    t.glow = dict(color="#fff6c8", edge="#e8d060", bright=1.0)
    for x, y, o in ((-12, 6, 0), (12, 6, 0), (0, -10, 1)):
        with t.moved(shift(x, y, 0)): way.tub(t, 19, 19, 15, .76); t.sheet([[(q * 8.3 * math.cos(a), q * 8.3 * math.sin(a), 11.6 + .15 * math.sin(3 * a + q * 7)) for a in np.arange(36) / 36 * TAU] for q in np.linspace(.02, 1, 8)], plain("#f0e6a0", .3), "glow", round_v=True, flip=True)
    t.tube(curve([(14, -14, .6), (20, -10, .8), (26, -9, .6)], 5), np.linspace(.4, .6, 11), dawnchitin(), 8); at(t, (13, -14.6, .6), lambda: t.turned(curve([[.05, 0], [.9, .6], [.7, 2.0], [.05, 3.4]], 5), cocoon(), 16), (-1, -.6, 0)); t.held = None
M["glow-paint"] = night_paint
FINE = {"lamp-of-the-east", "lamp-of-the-guest", "lamp-without-oil", "painted-lamp", "lunaras-feather", "lunaras-shoe", "moon-in-a-box", "snuffer", "book-of-the-dark", "bell-of-dusk"}
if __name__ == "__main__": every(M, FINE)
