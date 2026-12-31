# Open Historia — the things of the Ouranth, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python ouranth.py <folder> [names, as a pattern] [size of its pictures]. Mother of pearl, white stone, soft gold, warm light.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from run import every
from hurn import _r
from velune import shoe

STAR = dict(color="#fff6dc", edge="#ffc860", bright=2.8)
WARM = dict(color="#fff0d0", edge="#ffbe6a", bright=1.8)
go = lambda: metal("#c8963c", "#e6bc64", "#fff2c8", "#4a3212", "#a08648", .03, .16, .03, .7)
lf = lambda: plain("#d9a540", .28, .35, "#f2cc78")   # leaf: so thin that it shows its colour more than what it mirrors
ogo = old_gold
pe = nacre
ws = lambda: stone("#f4f1ea", "#ddd6c8")
wh = lambda: glaze("#f2eee4", "#fbf9f4", None, .2, .14)
fel = lambda: cloth("#e4dfd2", "#f4f1e8", 3, .97)
clo = lambda: cloth("#f0ece0", "#fdfcf6", 9, .7, .5)
rib = lambda c, d=None: cloth(c, d, 7, .6, .4)
clay = lambda: rock("#a0603a", "#c08254", "#5a3018", .92, 1.4)
wd = lambda: wood("#8a6a44", "#b0906a")
RIBS = ("#a8281c", "#2c6a9a", "#d8a02c", "#3a7a4a", "#6a3a8a", "#e8e0cc", "#1c1c20", "#c86a3a", "#3a9a92", "#8a1c4a", "#8a8f94")
M = {}


def horse(t):
    pebble_plinth(t); c = clay()
    def body():
        t.ball((0, 0, 17), 4.6, c, many=30, squash=(1.55, .82, .9)); t.ball((-4.4, 0, 17.6), 3.9, c, many=26); t.ball((4.8, 0, 17.6), 3.7, c, many=26); t.tube(curve([(5.2, 0, 18.4), (8.2, 0, 22.4), (9.6, 0, 26.4)], 6), np.linspace(3.1, 1.9, 13), c, 18); t.tube(curve([(8.8, 0, 26.2), (11.4, 0, 25.6), (13.8, 0, 23.4)], 5), np.linspace(2.1, 1.25, 11), c, 16); t.ball((13.9, 0, 23.3), 1.3, c, many=16); [t.tube([(8.8, q * .9, 27.2), (8.6, q * 1.2, 29.6)], [.7, .2], c, 9) for q in (-1, 1)]; t.tube(curve([(8.6, 0, 28), (6.4, 0, 26.6), (4.6, 0, 22.4), (3, 0, 20.4)], 5), np.linspace(.9, .5, 16), c, 10); t.tube(curve([(-7.6, 0, 19.4), (-10.4, 0, 18), (-11, 0, 12)], 5), np.linspace(1.1, .5, 11), c, 12)
        [t.tube(curve([(x, y, 16), (x + d, y * 1.15, 10), (x + d * .4, y * 1.2, 4)], 5), np.linspace(1.9, 1.15, 11), c, 14) for x, y, d in ((-5.2, 2.2, -.7), (-5, -2.2, .3), (5.2, -2.1, .6))]; t.tube([(5.0, 2.1, 16), (5.5, 2.3, 12.6)], [1.8, 1.3], c, 14)
    t.melted(body, .34, 4, 9000, c); t.ball((11.4, -1.75, 25.9), .34, plain("#2a1408", .8), many=10); t.ball((11.4, 1.75, 25.9), .34, plain("#2a1408", .8), many=10); [t.ball((x, -3.5 - .05 * k, z), .55, rock("#6a3a20", "#7a4628", None, .95), many=8, squash=(1, .16, 1.3)) for k, (x, z) in enumerate(((-3, 18), (0, 16.4), (3, 18.6)))]; t.held = None
def pebble_plinth(t): t.turned([[.05, 0], [13, 0], [13.6, .4], [13.2, 1.2], [11.6, 1.6], [11.4, 2.6], [11.8, 3.2], [11.4, 3.8], [.05, 3.8]], pe(), 72, smooth=40); t.tube([(13.3 * math.cos(a), 13.3 * math.sin(a), .8) for a in np.arange(80) / 80 * TAU], .26, go(), 7, closed=True)
M["clay-horse"] = horse
M["unopened-letter"] = lambda t: (t.tube([(x, 0, 2.6) for x in (-13, -12.6, 0, 12.6, 13)], [2.0, 2.3, 2.3, 2.3, 2.0], black_iron(), 34, smooth=40), [ring(t, 2.45, .3, iron(.3), (x, 0, 2.6), (1, 0, 0), 40, 8) for x in (-11, -5, 5, 11)], [t.ball((q * 13.3, 0, 2.6), 1.5, black_iron(), many=20, squash=(.5, 1, 1)) for q in (-1, 1)], [t.tube([(x, 2.55 * math.cos(a), 2.6 + 2.55 * math.sin(a)) for a in np.arange(30) / 30 * TAU], .5, rib("#8a1a14"), 6, flat=.3, closed=True) for x in (-.6, .6)], at(t, (0, -2.4, 3.6), lambda: (t.turned(curve([[.05, .9], [1.5, .9], [1.7, 1.2], [2.3, .7], [2.5, 0]], 3), wax("#8a1a14", "#b02a20"), 32), [t.tube([(0, 0, .95), (1.1 * math.cos(a), 1.1 * math.sin(a), .95)], .13, wax("#6a120e"), 5) for a in np.arange(6) / 6 * TAU]), (0, -1, .6)), [box(t, (q * 8, 0, 0), (1.6, 5, 1.2), pe(), .3) for q in (-1, 1)], setattr(t, "held", ("bar", (0, 0, 2.6))))
M["song-in-amber"] = lambda t: (setattr(t, "glow", WARM), setattr(t, "glass", "#ffcf7a"), t.turned(curve([[.05, 1.6], [2.4, 1.8], [3.7, 3.6], [3.3, 6], [1.6, 8.6], [.05, 10.4]], 7), plain("#c87414", .03, 0., "#f0a838"), 48), t.tube([((np.interp(3.2 + a * .3, [3.2, 3.6, 6, 8.6], [3.55, 3.7, 3.3, 1.6]) + .1) * math.cos(a), (np.interp(3.2 + a * .3, [3.2, 3.6, 6, 8.6], [3.55, 3.7, 3.3, 1.6]) + .1) * math.sin(a), 3.2 + a * .3) for a in np.linspace(0, 17, 130)], .09, go(), 7, "glow"), t.turned(curve([[.05, .2], [5, 0], [6.6, .8], [6.2, 2.0], [3.6, 2.3], [.05, 1.6]], 5), rib("#7a1c24", "#9a2c34"), 44, bend=lambda r, z, a, n: (r * (1 + .10 * math.cos(4 * a)), z)), [t.ball((6.9 * math.cos(a), 6.9 * math.sin(a), 1), .6, go(), many=10) for a in np.arange(4) / 4 * TAU], setattr(t, "held", ("palm",)))


def crown(t, m, dots, broken=True): 
    n = 9; t.turned([[8.6, 0], [9.1, 0], [9.3, .4], [9.2, 2.6], [8.7, 3], [8.5, 2.6], [8.6, 0]], m, 72, smooth=40)
    for k in range(n): a = k / n * TAU; h = 9.4 if k % 3 == 0 else 6.6; c, s = math.cos(a), math.sin(a); f = lambda u, z, r=8.9: (r * math.cos(a + u), r * math.sin(a + u), z); t.tube(curve([f(-.34, 2.8), f(-.13, h * .55), f(0, h)], 5), np.linspace(.62, .34, 11), m, 9); t.tube(curve([f(.34, 2.8), f(.13, h * .55), f(0, h)], 5), np.linspace(.62, .34, 11), m, 9); t.ball(f(0, h + .7), .95 if k % 3 == 0 else .7, dots, many=16); t.ball(f(0, 1.5, 9.4), .62, dots, many=14)
    t.held = ("palm",)
M["glass-crown"] = lambda t: (setattr(t, "glass", "#ffd98a"), crown(t, plain("#e0b050", .05, .5, "#f4d080"), plain("#f0ece4", .12)), t.tube([(8.9 * math.cos(a), 8.9 * math.sin(a), 3.4 + 1.2 * math.sin(a * 9)) for a in np.arange(90) / 90 * TAU], .3, plain("#e0a83c", .03), 8, "glass", closed=True))


def hourglass(t):
    t.glow = STAR; t.glass = "#fdf6e6"; [t.turned([[.05, z], [8.6, z], [9.2, z + .4], [9.2, z + 1.6], [8.6, z + 2.0], [.05, z + 2]], wh(), 56, smooth=40) for z in (0, 40)]; [t.tube([(9.25 * math.cos(a), 9.25 * math.sin(a), z) for a in np.arange(64) / 64 * TAU], .3, go(), 8, closed=True) for z in (1, 41)]; [(t.tube(curve([(7.4 * math.cos(a), 7.4 * math.sin(a), 2), (8.1 * math.cos(a + .25), 8.1 * math.sin(a + .25), 21), (7.4 * math.cos(a + .5), 7.4 * math.sin(a + .5), 40)], 8), .42, go(), 10)) for a in np.arange(3) / 3 * TAU]
    t.turned(curve([[5.6, 2.2], [6.2, 6], [5.4, 13], [2, 18.6], [.55, 21], [2, 23.4], [5.4, 29], [6.2, 36], [5.6, 39.8]], 6), wh(), 56, "glass"); t.turned(curve([[.05, 2.2], [5.4, 2.3], [5.9, 6], [5.4, 9], [.05, 12]], 5), grains("#e4b850", "#fce4a0", 12, .6), 40); t.turned(curve([[.05, 22.6], [1.4, 23.4], [4.6, 28.6], [5.4, 32], [.05, 31.2]], 5), grains("#e4b850", "#fce4a0", 12, .6), 40); t.ball((0, 0, 16.4), .3, go(), "glow", 12); t.held = None
M["sand-that-falls-up"] = hourglass


def footprint(t):
    s = ws(); W, D = 26, 44; foot = lambda x, y: max(math.exp(-(((x - .6) / 4.6) ** 4 + ((y + 11) / 6.0) ** 4)), math.exp(-(((x + 1.6 + .02 * y) / 3.6) ** 4 + ((y - 0) / 9) ** 4)), math.exp(-(((x + .2) / 6.4) ** 4 + ((y - 9) / 6.4) ** 4)), *[math.exp(-(((x - a) / b) ** 2 + ((y - c) / b) ** 2) ** 1.6) for a, c, b in ((-4.8, 17.2, 2.4), (-1.0, 18.2, 1.8), (2.1, 17.6, 1.6), (4.7, 16.0, 1.5), (6.6, 13.8, 1.3))])
    X, Y = np.linspace(-W / 2, W / 2, 84), np.linspace(-D / 2, D / 2, 130); top = [[(x, y, 6 - 2.6 * foot(x, y) - (.5 if max(abs(x) / (W / 2), abs(y) / (D / 2)) > .985 else 0)) for y in Y] for x in X]; t.sheet(top, s, smooth=60, flip=True)
    B = [(x, -D / 2, 5.5) for x in X] + [(W / 2, y, 5.5) for y in Y[1:]] + [(x, D / 2, 5.5) for x in X[::-1][1:]] + [(-W / 2, y, 5.5) for y in Y[::-1][1:-1]]; t.sheet([[(x * k, y * k, z) for x, y, _ in B] for k, z in ((1, 5.5), (1, .6), (.97, 0), (.02, 0))], s, round_v=True, smooth=25, flip=True); t.held = None
M["half-a-step"] = footprint
M["gold-breath"] = lambda t: (setattr(t, "glow", STAR), setattr(t, "glass", "#fdf4e4"), (t.turned(curve([[.05, 0], [2.8, 0], [3.2, .5], [2.0, 1.4], [1.4, 2.0]], 4), pe(), 44), bottle(t, [[1.4, 2.0], [4.4, 5], [5, 8], [3.6, 11.4], [1.3, 13.4], [1.2, 15.6], [1.6, 16.2]], pe(), .2)), [t.tube([(r * math.cos(b + q), r * math.sin(b + q), 7.4 + 2.6 * math.sin(b * .5 + q)) for b, r in [(b, .4 + 2.6 * abs(math.sin(b * .33 + q))) for b in np.linspace(0, 11, 70)]], np.abs(np.sin(np.linspace(0, math.pi, 70))) * .30 + .01, go(), 7, "glow") for q in (0, 2.1, 4.2)], [t.tube(curve([(5.0 * math.cos(a), 5.0 * math.sin(a), 7.8), (4.4 * math.cos(a + .3), 4.4 * math.sin(a + .3), 10.6), (1.5 * math.cos(a + .8), 1.5 * math.sin(a + .8), 13.2)], 6), .24, go(), 7) for a in np.arange(4) / 4 * TAU], t.turned([[.05, 16], [1.5, 16], [1.9, 16.6], [1.2, 17.6], [.7, 18.6], [.05, 19]], go(), 30), setattr(t, "held", ("stem", 14)))


def twoshell(t):
    t.glow = STAR
    with t.moved(turn("Z", math.pi)):
        scallop(t, 7, pe(), (0, 0, .2), 15, .40)
        with t.moved(shift(0, -7, 2.6) @ turn("X", .42) @ shift(0, 7, -2.6)): scallop(t, 7, pe(), (0, 0, 5.4), 15, -.40)
    t.ball((0, 0, 2.9), 2.3, go(), "glow", 26); t.held = ("palm",)
M["ember-of-the-star"] = twoshell
M["shadow-of-the-star"] = lambda t: (lump(t, (0, 0, 2.6), 4.6, 5, stone("#c4c4c8", "#8f9098"), (1.15, .95, .58), .06, 44, smooth=85), setattr(t, "held", ("palm",)))
M["thread-of-gold"] = lambda t: (setattr(t, "glow", dict(color="#fff0c0", edge="#e8b050", bright=.7)), t.tube(curve([(-9, 0, .6), (-6, 2, 5), (-2, -1, 9), (3, -2, 8), (5, 2, 4.4), (1, 4, 3.4), (-2, 1, 6), (1, -3, 12), (6, -1, 14), (10, 2, 12)], 14), .12, go(), 9, "glow"), [t.ball(p, .2, go(), many=10) for p in ((-9, 0, .6), (10, 2, 12))], setattr(t, "held", ("palm",)))
# Loot
M["pearl-splinter"] = lambda t: (gem_splinter(t), setattr(t, "held", ("palm",)))
def gem_splinter(t): g = random.Random(4); a = [(-7, -1.6), (-3, -2.6), (2, -2.1), (8, .1), (4, 1.6), (0, 2.6), (-5, 2.1)]; t.plate(a, 1.9, pe(), bevel=.35)
M["gold-dust-phial"] = lambda t: (setattr(t, "glass", "#f4f0e4"), bottle(t, [[1.6, 0], [1.9, .3], [1.9, 6], [.9, 7.2], [.8, 8], [1.1, 8.4]], plain("#eee", .05), .13, 36), t.turned(curve([[.05, .3], [1.6, .4], [1.7, 2.8], [.8, 3.5], [.05, 3.2]], 4), grains("#d8a03a", "#ffe49a", 20, .35), 30), t.tube(curve([(.6, .3, 3.2), (.9, -.6, 4.6), (-.2, -.9, 5.6), (.3, .2, 6.2)], 8), .035, plain("#3a2414", .5), 5), cork(t, (0, 0, 7.8), .85, 1.4, wood("#9a7448", "#b89464")), setattr(t, "held", ("palm",)))
M["warm-pebble"] = lambda t: (lump(t, (0, 0, 1.5), 2.9, 2, stone("#f6f2ea", "#e4d8c4"), (1.1, .9, .55), .05, 38, smooth=85), setattr(t, "held", ("palm",)))
M["pilgrims-crumbs"] = lambda t: (loaf(t, _crust(), grains("#e8d4a4", "#f4e6c0", 5, .9), 8, 3, 4), setattr(t, "held", ("palm",)))
def _crust(): s = Stuff("crust"); n = s.noise(.5, 6, .6); c = s.mix(s.step(n, .3, .7), "#a8682a", "#e0b068"); c = s.mix(s.sum("MULTIPLY", s.step(s.noise(6, 6), .5, .7), .6), c, "#f6ecd8"); return s.done(c, .85, 0., n, .2)


def ribs_on(t, at_, colours, long=14, seed=1):
    g = random.Random(seed)
    for k, c in enumerate(colours): a = k / len(colours) * TAU + g.uniform(-.2, .2); l = long * g.uniform(.7, 1.1); P = curve([(at_[0], at_[1], at_[2]), (at_[0] + math.cos(a) * 2.4, at_[1] + math.sin(a) * 2.4, at_[2] - l * .3), (at_[0] + math.cos(a + .4) * 2.4, at_[1] + math.sin(a + .4) * 2.4, at_[2] - l * .7), (at_[0] + math.cos(a) * 3.4, at_[1] + math.sin(a) * 3.4, at_[2] - l)], 5); t.tube(P, .7, rib(c), 6, flat=.14)
M["pilgrims-staff"] = lambda t: (t.tube(curve([(0, 0, 0), (.6, .2, 40), (-.6, .3, 90), (.2, 0, 140)], 9), [1.2 + .12 * math.sin(k * 1.7) for k in range(28)], wood("#7a5c3a", "#a08058"), 16), t.tube(curve([(.2, 0, 139), (3, 0, 146), (0, 0, 152), (-3.6, 0, 147), (-1.4, 0, 142)], 7), np.linspace(1.1, .5, 29), wood("#7a5c3a", "#a08058"), 12), t.turned([[.05, -3], [.5, -2], [1.5, 0], [1.5, 5], [1.3, 5.4]], ogo(), 22), ribs_on(t, (0, 0, 138), RIBS, 30, 3), ring(t, 1.35, .35, cord(), (.1, 0, 138), many=26, sides=7), setattr(t, "held", ("bar", (0, 0, 96))))
M["lamp-of-a-visitor"] = lambda t: (setattr(t, "glow", dict(color="#ffe8b0", edge="#ff9a3a", bright=2.8)), t.turned(curve([[.05, 0], [2.8, 0], [3, .4], [2, 1], [4.8, 2.4], [5.2, 3.6], [4, 4.8], [1.6, 5.2], [1.4, 4.7], [.05, 4.6]], 4), clay(), 44), t.tube(curve([(4, 0, 3.4), (6.6, 0, 4), (8.4, 0, 5)], 4), np.linspace(1.6, 1.0, 9), clay(), 18), t.tube(curve([(-4.6, 0, 3), (-7.6, 0, 4), (-7, 0, 6), (-3.4, 0, 4.8)], 5), .6, clay(), 9), t.tube([(8.2, 0, 4.8), (8.7, 0, 6)], .22, plain("#1c1410", .9), 7), at(t, (8.7, 0, 5.9), lambda: t.turned(curve([[.05, 0], [.62, .8], [.5, 1.8], [.05, 3.6]], 5), go(), 18, "glow"), (.1, 0, 1)), setattr(t, "held", ("palm",)))
M["guidebook"] = lambda t: (box(t, (0, 0, 0), (11, 16, .9), paper("#f0ead8", "#dcd2b8"), .1), [box(t, (0, 0, z), (11.4, 16.4, .16), cloth("#e8e0cc", "#f6f1e4", 6), .05) for z in (-.1, .85)], ring(t, 2.4, .12, go(), (0, 1.6, 1.05), many=40, sides=7), t.tube([(0, y, 1.05) for y in (-6, 7)], .08, go(), 6), setattr(t, "held", ("page",)))
M["white-mortar"] = lambda t: (pot(t, [[4.4, 0], [5, .5], [5.2, 5], [5.6, 5.6]], wh(), 48, thick=.45), t.turned(curve([[.05, 5.2], [1.4, 5.6], [2.6, 4.6], [4, 5.2], [5, 4.7]], 5), plain("#f6f2e8", .7, 0., "#ffffff"), 40, bend=lambda r, z, a, n: (r, z + .25 * math.sin(3 * a + r))), at(t, (2.4, -.6, 6), lambda: (t.plate([(-1.4, -4), (1.4, -4), (.5, 0), (-.5, 0)], .16, go(), bevel=.03), t.tube([(0, 0, 0), (0, 2, .3), (0, 6.4, .3)], [.3, .6, .5], wd(), 10)), (.3, -.75, .5), .4), setattr(t, "held", ("palm",)))
M["scholars-lens"] = lambda t: (setattr(t, "glass", "#f4f8f4"), at(t, (0, -4, 1), lambda: (t.turned([[3.6, -.5], [4.2, -.5], [4.4, 0], [4.2, .5], [3.6, .5], [3.6, -.5]], go(), 60, smooth=40), t.turned(curve([[.02, .8], [2, .6], [3.6, 0], [2, -.6], [.02, -.8]], 4), plain("#eee", .02), 44, "glass"))), t.tube(curve([(0, .3, 1), (0, 2, 1), (0, 9, 1)], 6), [.5, .55, .5, .42, .4, .45, .55, .62, .6, .55, .5, .46, .4], pe(), 14), t.ball((0, 9.4, 1), .7, go(), many=16), t.ball((0, .8, 1), .75, go(), many=16), setattr(t, "held", ("bar", (0, 6, 1))))
M["rejected-gift"] = lambda t: (box(t, (0, 0, 0), (13, 13, 9), _gift("#5a2a4a", "#c89a4a"), .25), [t.sheet([[(u, y, z) if w else (y, u, z) for u in (-.9, .9)] for y, z in ((-6.6, 0), (-6.62, 9.05), (0, 9.12), (6.62, 9.05), (6.6, 0))], rib("#d8b04a", "#ecd080"), smooth=20, flip=bool(w)) for w in (0, 1)], [t.sheet([[((q * 4.6 * math.sin(math.pi * u) * .9 + q * .1), v * (1.2 * math.sin(math.pi * u) + .2), 9.4 + 2.4 * u * math.sin(math.pi * u) * 1.4 + (1.6 * u if u < .5 else 1.6 * (1 - u))) for v in (-1, -.3, .3, 1)] for u in np.linspace(0, 1, 18) for b in (0,)], rib("#d8b04a", "#ecd080"), smooth=85) for q in (-1, 1)], t.ball((0, 0, 9.8), .9, rib("#d8b04a", "#ecd080"), many=14), setattr(t, "held", ("palm",)))
def _gift(a, b): s = Stuff("giftwrap"); x = s.cells(.55, "Distance"); c = s.mix(s.step(x, .30, .34), b, a); c = s.mix(s.sum("MULTIPLY", s.step(x, .12, .16), 1.), a, c); n = s.noise(.4, 6); c = s.mix(s.sum("MULTIPLY", s.step(n, .5, .8), .4), c, "#d8c8a8"); return s.done(c, .5, 0., n, .1)


def feather(t, long=42):
    s = pe(); C = lambda u: (3.0 * math.sin(u * 2.2) - 1, -long / 2 + long * u, 1.2 + 2.4 * math.sin(u * math.pi)); t.tube([C(u) for u in np.linspace(0, 1, 30)], np.linspace(.42, .06, 30), wh(), 9)
    for q in (-1, 1):
        for k in range(46): u = .16 + .82 * k / 46; w = 5.0 * math.sin(math.pi * min(1, (u - .1) * 1.02)) ** .6 * (1 if (k * 7 + (q > 0) * 3) % 23 else .7); c = C(u); t.tube(curve([c, (c[0] + q * w * .6, c[1] + 1.5, c[2] + .3), (c[0] + q * w, c[1] + 4.2, c[2] - .2)], 3), [.52, .56, .6, .56, .5, .34, .06], s, 4, flat=.16)
    t.held = ("stem", 4)
M["feather-of-pearl"] = feather
def bell(t, s, k=1., clap=True, band=None): t.turned([(r * k, z * k) for r, z in curve([[6.2, 0], [6.8, .1], [6.6, .8], [5.4, 3], [4.6, 7], [3.6, 9.6], [1.6, 10.8], [.05, 11]], 5)], s, 56); t.turned([(r * k, z * k) for r, z in curve([[.05, 10.2], [3.2, 9.2], [4.2, 7], [5.0, 3], [6.2, 0]], 5)], s, 56); clap and t.ball((0, 0, 1.4 * k), 1.3 * k, s, many=18); at(t, (0, 0, 12.4 * k), lambda: ring(t, 1.7 * k, .42 * k, s, many=30, sides=9), (0, 1, 0)); band and t.tube([(5.5 * k * math.cos(a), 5.5 * k * math.sin(a), 3 * k) for a in np.arange(50) / 50 * TAU], .2 * k, band, 7, closed=True)
M["quiet-bell"] = lambda t: (bell(t, go(), 1., True, pe()), setattr(t, "held", ("bar", (0, 0, 13))))
M["thin-gold-sheet"] = lambda t: ([t.sheet([[(x, y, .8 + .7 * math.sin(x * .7 + y * .3) + .5 * math.sin(y * .9) + 1.4 * max(0, (x + y) / 14) ** 2 + o) for y in np.linspace(-8, 8, 34)] for x in np.linspace(-8, 8, 34)], lf(), smooth=85, flip=o == 0) for o in (0, .05)], setattr(t, "held", ("palm",)))
M["robbers-map"] = lambda t: sheet_map(t, 22, 17, paper("#e0d2a8", "#c0a872"), [(plain("#2a2018", .8), .06, P, C) for P, C in (([(-.85, -.7), (.5, -.7), (.5, .7), (-.85, .7)], True), ([(-.4, -.7), (-.4, .1)], False), ([(.05, .7), (.05, -.2)], False), ([(-.85, .3), (-.6, .3)], False))] + [(plain("#a8281c", .6), .08, P, C) for P, C in (([(-.7, -.9), (-.7, .1), (-.2, .5), (-.1, -.4), (.25, -.45), (.25, .4)], False), ([(.17, .3), (.33, .5)], False), ([(.33, .3), (.17, .5)], False))] + [(ogo(), .05, [(-.8 + k * .16, -.86 + .04 * (k % 2)) for k in range(9)], False)], .6, 7)
M["seal-of-passage"] = lambda t: (t.turned(curve([[.05, 0], [2.8, 0], [3.1, .3], [2.8, .7], [2.3, .55], [.05, .55]], 4), pe(), 56), t.tube([(2.9 * math.cos(a), 2.9 * math.sin(a), .62) for a in np.arange(56) / 56 * TAU], .14, go(), 7, closed=True), [t.tube(curve([(-1.6 + .3 * k, -1.5 + k * .8, .62), (0, -1.1 + k * .8, .66), (1.6 - .3 * k, -1.5 + k * .8, .62)], 5), .12, go(), 7) for k in range(4)], setattr(t, "held", ("palm",)))
M["gallery-key"] = lambda t: ((t.tube([(0, y, 1.6) for y in (-17, 12)], 1.15, go(), 18), ring(t, 4.4, 1.1, go(), (0, 17, 1.6), many=50, sides=14), [t.tube(curve([(q * 4.4, 17, 1.6), (q * 2, 18, 1.6), (0, 21.4, 1.6)], 4), .5, go(), 8) for q in (-1, 1)], t.ball((0, 17, 1.6), 1.7, pe(), many=22), [ring(t, 1.5, .45, go(), (0, y, 1.6), (0, 1, 0), 28, 9) for y in (12, 9.8, -8.6)], [box(t, (2.6 + w / 2 - 1.8, y, .9), (w, 1.4, 1.4), go(), .15) for y, w in ((-15.8, 5), (-13.4, 3.4), (-11, 5))]), setattr(t, "held", ("bar", (0, 4, 1.6))))
M["dream-of-a-sleeper"] = lambda t: (setattr(t, "glow", dict(color="#fff0c8", edge="#e8b060", bright=.8)), t.ball((0, 0, 1.7), 1.7, _goldpearl(), many=44), t.turned(curve([[.05, .3], [2.4, 0], [3.6, .5], [3.2, 1.0], [1.6, .9]], 4), rib("#e8e0d0", "#faf6ec"), 36, bend=lambda r, z, a, n: (r * (1 + .08 * math.sin(5 * a)), z)), setattr(t, "held", ("palm",)))
def _goldpearl(): s = Stuff("goldpearl"); n = s.noise(.5, 3); c = s.mix(n, "#d8a850", "#f8e0a8"); return s.done(c, .12, .25, n, .01)
M["pilgrims-heart"] = lambda t: (setattr(t, "glow", STAR), setattr(t, "glass", "#eaf6f8"), t.turned(curve([[.05, 0], [1.6, 0], [2.2, .9], [1.8, 2.0], [.05, 2.6]], 6), plain("#eee", .01), 40, "glass"), t.ball((0, 0, 1.1), .4, go(), "glow", 14), t.turned(curve([[.05, -.3], [2.4, -.2], [3.8, .5], [4, .7], [3.7, .7], [2.2, .05], [.05, -.02]], 4), pe(), 44), setattr(t, "held", ("palm",)))


def wing(t):
    t.turned(curve([[.05, 0], [9, 0], [10.4, 1.2], [9.6, 3.4], [6, 4.6], [.05, 4.8]], 5), go(), 60); t.tube([(8.2 * math.cos(a), 8.2 * math.sin(a), 4.1) for a in np.arange(60) / 60 * TAU], .5, pe(), 9, closed=True); t.ball((0, 0, 5), 3.6, pe(), many=36, squash=(1, 1, .7))
    for k, a in enumerate(np.linspace(.35, 2.5, 7)): l = 26 - abs(k - 2.4) * 3.0; t.tube(curve([(6 * math.cos(a), 6 * math.sin(a), 3), (l * .55 * math.cos(a), l * .55 * math.sin(a), 5.6), (l * math.cos(a - .22), l * math.sin(a - .22), 2.2)], 7), [*np.linspace(1.9, 1.7, 5), *np.linspace(1.6, .25, 10)], pe() if k % 2 else go(), 12, flat=.55)
    t.tube(curve([(-6, -4, 3), (-13, -9, 4), (-20, -11, 2)], 6), np.linspace(3, 1.8, 13), go(), 20); [ring(t, r, .4, pe(), p, (1, .5, 0), 34, 8) for r, p in ((3.0, (-9.6, -6.8, 3.6)), (2.5, (-15, -9.8, 3.4)))]; t.held = None
M["wing-joint"] = wing


def look(t):
    t.turned(curve([[.05, 0], [7, 0], [7.6, .4], [7.2, 1.1], [6.4, .9], [.05, .8]], 4), go(), 72); H = lambda x, y: 1.5 * math.exp(-((x / 3.2) ** 2 + (y / 4.2) ** 2) ** 2) + .8 * math.exp(-((x / .55) ** 2 + ((y + .2) / 1.5) ** 2)) + .35 * math.exp(-((x / 1.1) ** 2 + ((y + 2.2) / .35) ** 2)) - .5 * sum(math.exp(-(((x - q * 1.35) / .9) ** 2 + ((y - .9) / .5) ** 2)) for q in (-1, 1)); n = 60; t.sheet([[(k * 6 * math.cos(a), k * 6 * math.sin(a), .84 + H(k * 6 * math.cos(a), k * 6 * math.sin(a)) * (1 - k ** 8)) for a in np.arange(n) / n * TAU] for k in np.linspace(1, .01, 40)], go(), round_v=True, smooth=85); [(t.ball((q * 1.35, .9, 1.75), .62, pe(), many=22, squash=(1.2, .7, .5)), t.ball((q * 1.35, .9, 2.04), .24, plain("#2a1a08", .05), many=12, squash=(1, 1, .4))) for q in (-1, 1)]; [t.ball((6.9 * math.cos(a), 6.9 * math.sin(a), 1.1), .32, pe(), many=10) for a in np.arange(16) / 16 * TAU]; t.held = ("palm",)
M["eye-that-opened"] = look
# Trade
M["pearl-tiles"] = lambda t: (lambda g: [at(t, (x + g.uniform(-.4, .4), y + g.uniform(-.4, .4), z * 2.3), lambda k=k: t.plate([(8.4 * math.cos(a + math.pi / 6), 8.4 * math.sin(a + math.pi / 6)) for a in np.arange(6) / 6 * TAU], 2.0, pe(), bevel=.3), (0, 0, 1), g.uniform(-.05, .05)) for k, (x, y, z) in enumerate([(x, y, z) for x, y, h in ((-16, -8, 6), (0, -8, 5), (16, -8, 7), (-8, 7, 7), (8, 7, 6)) for z in range(h)])])(random.Random(3))


def casts(t):
    p = lambda: plain("#ece6d8", .8, 0., "#f8f4ea"); box(t, (0, 0, 0), (62, 30, 2.4), wd(), .3)
    at(t, (-19, 2, 2.4), lambda: (t.turned([[.05, 0], [6, 0], [6, 2], [3.4, 3]], p(), 36, smooth=40), t.turned(curve([[2.6, 3], [2.4, 8], [4, 11], [4.6, 15], [3.8, 19], [.05, 21]], 5), p(), 36, bend=lambda r, z, a, n: (r * (1 - .12 * abs(math.cos(a)) * (z > 10)), z)), t.ball((0, -4.4, 14.4), .8, p(), many=14, squash=(.7, 1, 1.4)), [t.ball((q * 1.6, -3.9, 15.8), .6, p(), many=12) for q in (-1, 1)]))
    at(t, (0, 2, 2.4), lambda: t.turned(curve([[.05, 0], [3.4, 0], [3, 1], [6.4, 7], [6.8, 12], [4, 17], [3, 20], [4.4, 22], [3.8, 22], [2.4, 20], [.05, 19]], 5), p(), 48)); at(t, (19, 2, 2.4), lambda: (t.turned([[.05, 0], [6, 0], [6, 1.6], [.05, 1.6]], p(), 36, smooth=30), creature(t, p(), 4.4, (1.3, .8, .9), (0, 0, 1.6), 1.2, p(), None, 3))); t.held = None
M["copies-of-gifts"] = casts
M["pilgrim-candles"] = lambda t: ([at(t, (-15 + (k % 5) * 7.5, -7 + (k // 5) * 7.5, 0), lambda k=k: (t.turned(curve([[.05, 0], [3.2, 0], [3.3, .3], [3.2, 15 - k % 3], [2.6, 15.6 - k % 3], [.05, 15.2 - k % 3]], 4), wax("#f4efe0", "#fffcf4"), 32), t.tube([(0, 0, 15 - k % 3), (.1, 0, 16.6 - k % 3)], .16, cord(), 6))) for k in range(15)], box(t, (0, 0, -1.4), (42, 27, 1.4), wd(), .3))
M["gold-foil"] = lambda t: [at(t, (x, y, z), lambda k=k: (box(t, (0, 0, 0), (13, 13, .3), leather("#6a1c1c", "#4a1212"), .08), box(t, (0, 0, .3), (12, 12, 1.2), paper("#f4e4c4", "#e8d0a0"), .04), [box(t, (0, 0, .4 + j * .28), (12.2, 12.2, .05), lf(), .01) for j in range(4)], box(t, (0, 0, 1.5), (13, 13, .3), leather("#6a1c1c", "#4a1212"), .08) if k < 7 else t.sheet([[(u, v, 2.1 + .4 * math.sin(u * .8) * math.sin(v * .6)) for v in np.linspace(-6, 6, 16)] for u in np.linspace(-6, 6, 16)], lf(), smooth=85, flip=True)), (0, 0, 1), random.Random(k).uniform(-.1, .1)) for k, (x, y, z) in enumerate([(-15, 0, z) for z in (0, 2, 4)] + [(0, 0, z) for z in (0, 2, 4, 6)] + [(15, 0, 0)])] and None
M["white-stone"] = lambda t: [at(t, p, lambda: box(t, (0, 0, 0), (28, 17, 13), ws(), .5), (0, 0, 1), a) for p, a in (((-15, 0, 0), .02), ((15, 1, 0), -.03), ((-14, 18.6, 0), -.02), ((15, 19, 0), .02), ((0, 9, 13.1), .06))] and None


def quietbox(t, x, y, a, up): 
    with t.moved(shift(x, y, 0) @ turn("Z", a)): box(t, (0, 0, 0), (18, 14, 9), pe(), .7); [box(t, (0, 0, z), (18.5, 14.5, .7), go(), .2) for z in (0, 8.2)]; box(t, (0, 0, 8.8), (15.6, 11.6, .3), felt_(), .1); at(t, (0, 7, 9) if up else (0, 0, 9.0), lambda: (box(t, (0, 0 if up else 0, 0), (18, 14, 1.8), pe(), .7), t.ball((0, 0, 2.2), 1.2, go(), many=18)), (0, -1.0, .25) if up else (0, 0, 1))
def felt_(): return cloth("#e8e4d8", "#f6f3ea", 3, .97)
M["silence-in-boxes"] = lambda t: (quietbox(t, -13, 4, .1, False), quietbox(t, 13, 3, -.1, False), quietbox(t, 0, -15, .03, True))
M["scholars-notes"] = lambda t: (lambda g: ([at(t, (g.uniform(-1.2, 1.2) - 12, g.uniform(-1.2, 1.2), k * .5), lambda k=k: box(t, (0, 0, 0), (17, 23, .44), paper(("#efe6cc", "#e4d8b4", "#f6f0de")[k % 3], "#d0c092", "#2a241c" if k == 23 else None, 1.1, .5, 1), .02), (0, 0, 1), g.gauss(0, .06)) for k in range(24)], [at(t, (g.uniform(-1.2, 1.2) + 10, g.uniform(-1.2, 1.2) + 1, k * .5), lambda k=k: box(t, (0, 0, 0), (17, 23, .44), paper(("#efe6cc", "#e4d8b4", "#f6f0de")[k % 3], "#d0c092", "#2a241c" if k == 15 else None, 1.1, .5, 1), .02), (0, 0, 1), g.gauss(0, .06)) for k in range(16)], box(t, (10, 1, 8), (9, 6, 3), ws(), .5), [t.tube([(x, -12.6, -.1), (x, -12.6, 12.4), (x, 12.6, 12.4), (x, 12.6, -.1)], .3, cord(), 6) for x in (-12,)]))(random.Random(6))
M["long-incense"] = lambda t: (box(t, (0, 0, 0), (54, 14, 3), wd(), .4), box(t, (0, 0, 2.8), (50, 10, .4), rib("#7a1c24"), .1), [t.tube([(-23, -4.2 + (k % 13) * .7, 3.6 + (k // 13) * .62), (23, -4.2 + (k % 13) * .7, 3.6 + (k // 13) * .62)], .3, (plain("#7a5434", .9), plain("#8f6a44", .9), plain("#5c3c26", .9))[k % 3], 7) for k in range(39)], [box(t, (q * 14, 0, 3.3), (1.6, 10.6, 2.2), rib("#d8b04a"), .1) for q in (-1, 1)])
M["offering-bowls"] = lambda t: ([at(t, (x, y, z), lambda: pot(t, [[3, 0], [3.4, .6], [6.4, 3], [8, 6.4], [8.3, 7.4]], wh(), 56, thick=.34)) for x, y, n in ((-13, 0, 4), (5, 4, 6), (17, -8, 1)) for z in np.arange(n) * 2.2], at(t, (17, -8, 0), lambda: rod(t, (2, 0, 7.8), (12, -3, 8.6), .5, wd())))


def ribbons(t): crate(t, 48, 34, 10, wd(), go(), 2, .3); g = random.Random(7); [at(t, (-16 + (k % 6) * 6.4, -9 + (k // 6) * 9, 3 + (k % 2) * 1.0), lambda k=k: (t.sheet([[((1.0 + .055 * b) * math.cos(b), (1.0 + .055 * b) * math.sin(b), z) for z in (0, 5 + k % 3)] for b in np.linspace(0, TAU * 6, 120)], rib(RIBS[k % 11]), smooth=85), t.turned([[1, 4.95 + k % 3], [3.0, 4.95 + k % 3]], rib(RIBS[k % 11]), 30)), (g.gauss(0, .15), g.gauss(0, .15), 1)) for k in range(18)]; folded(t, 16, 12, 3, _gift("#2c4a7a", "#e0c070"), 4, 3, (12, -5, 10)); folded(t, 13, 12, 2.4, _gift("#7a2430", "#e8d8b8"), 4, 5, (-10, 4, 10)); [t.tube(curve([(x, -12, 9), (x + 1, -17, 11), (x - 1, -19, 5), (x + 2, -20, .3), (x + 6, -22, .3)], 6), .9, rib(c), 6, flat=.12) for x, c in ((-8, "#d8a02c"), (6, "#3a9a92"))]
M["gift-ribbons"] = ribbons
M["warm-lamps"] = lambda t: (setattr(t, "glow", dict(color="#fff2d8", edge="#ffc880", bright=1.5)), [at(t, (x, y, 0), lambda r=r: (t.turned([[.05, 0], [r * .5, 0], [r * .56, .4], [r * .36, 1.6]], go(), 40, smooth=40), t.ball((0, 0, r + .9), r, wh(), "glow", 44))) for x, y, r in ((-13, 2, 8), (6, 4, 9), (16, -9, 6), (-2, -12, 5.4))])
M["pilgrims-stories"] = lambda t: [at(t, p, lambda k=k: book(t, 13 + k % 3, 19 + k % 2 * 2, 2.6 + (k * 7) % 4 * .5, (leather("#6a3a24", "#4a2414"), rib("#2c5a7a"), leather("#8a6a3c", "#5a4020"), rib("#f0e8d4"), leather("#3a4a34", "#22301e"))[k % 5], paper(), None), (0, 0, 1), a) for k, (p, a) in enumerate([((-10, 0, z * 4.4), s) for z, s in ((0, .04), (1, -.07), (2, .1), (3, -.02))] + [((9, 1, z * 4.4), s) for z, s in ((0, -.05), (1, .06), (2, -.1))] + [((2, -19, 0), .5)])] and None
M["dust-of-the-avenue"] = lambda t: ([at(t, (x, y, 0), lambda k=k: (tin(t, 5.6, 7, wh(), None, go(), plain("#faf8f0", .95) if k == 1 else None) if k == 1 else tin(t, 5.6, 7, wh(), None, go()))) for k, (x, y) in enumerate(((-13, 2), (0, -2), (13, 3), (-7, 13), (7, 14)))], folded(t, 13, 10, 1.6, felt_(), 3, 2, (16, -14, 0)))


def clock(t, x, y, a):
    with t.moved(shift(x, y, 0) @ turn("Z", a)): box(t, (0, 0, 0), (15, 8, 2.4), pe(), .5); at(t, (0, 0, 12.6), lambda: (t.turned([[.05, -3], [9.4, -3], [10.2, -2], [10.2, 2], [9.4, 3], [8.6, 2.2], [.05, 2.0]], pe(), 60, smooth=40), t.tube([(9.6 * math.cos(b), 9.6 * math.sin(b), 2.9) for b in np.arange(60) / 60 * TAU], .4, go(), 8, closed=True), [t.ball((7.4 * math.cos(b), 7.4 * math.sin(b), 2.1), .32 if k % 3 else .55, go(), many=10) for k, b in enumerate(np.arange(12) / 12 * TAU)], t.tube([(0, 0, 2.6), (0, 6.6, 2.6)], [.5, .12], go(), 8, flat=.5), t.ball((0, 0, 2.6), .7, go(), many=14)), (0, -1, 0))
M["slow-clocks"] = lambda t: (clock(t, -13, 5, .15), clock(t, 13, 5, -.15), clock(t, 0, -9, 0))
M["star-warmed-wine"] = lambda t: (setattr(t, "glass", "#f8ecd0"), crate(t, 44, 30, 12, wd(), go(), 3, .4), [at(t, (-13 + (k % 3) * 13, -6.6 + (k // 3) * 13, 2), lambda k=k: (bottle(t, [[3.6, 0], [4.6, .6], [5, 6], [4, 11], [1.7, 14], [1.4, 20], [1.9, 20.6]], plain("#eee", .05), .28, 40), t.turned(curve([[.02, .6], [4.1, .9], [4.6, 6], [3.7, 10.6], [.02, 10.7]], 4), plain("#e8b040", .03, 0., "#ffdc80"), 32), t.turned([[.05, 19.6], [1.7, 19.6], [2.0, 21], [1.7, 23], [.05, 23.4]], go(), 24, smooth=40), box(t, (0, -4.9, 4), (4.4, .2, 3.4), paper("#f6f0de", "#e8dcc0"), .04))) for k in range(6)])
M["light-cloth"] = lambda t: (setattr(t, "glow", dict(color="#fffdf4", edge="#fff0d0", bright=1.)), [at(t, (0, -9 + k * 9.6 if k < 3 else -4.2 + (k - 3) * 9.6, 0 if k < 3 else 8.4), lambda: _r(t, 50, 4.7, clo(), go())) for k in range(5)], [t.sheet([[(x, -13.8 - 11 * u, 4.4 * (1 - u) ** 2 + .12 + o + .3 * math.sin(x * .35 + u * 3) * (1 - u * .4)) for x in np.linspace(-24, 24, 26)] for u in np.linspace(0, 1, 14)], clo(), "glow" if o else "solid", smooth=85, flip=o == 0) for o in (0, .1)])


def shards(t):
    crate(t, 50, 36, 14, wd(), go(), 3, .4); g = random.Random(3); S = [glaze("#2c5a8a", "#4a7aac", "#e8e0c8"), clay(), pe(), go(), glaze("#e8e2d0", None, "#6a2a1a"), ogo(), glaze("#3a7a5a", None, "#1c3a2a"), bone()]
    for k in range(46): a0, w = g.uniform(0, 6), g.uniform(.5, 1.5); r, h = g.uniform(3, 6), g.uniform(2.5, 6); s = S[k % 8]; at(t, (g.uniform(-19, 19), g.uniform(-12, 12), 7 + g.uniform(0, 5)), lambda: [t.sheet([[(q * r * (1 + .1 * math.sin(v * 3)) * math.cos(a0 + w * u) - r * math.cos(a0 + w / 2), q * r * (1 + .1 * math.sin(v * 3)) * math.sin(a0 + w * u) - r * math.sin(a0 + w / 2), v * h + .5 * math.sin(u * 9 + k) * v) for u in np.linspace(0, 1, 9)] for v in np.linspace(0, 1, 6)], s, smooth=80, flip=q < 1) for q in (1, .94)], (g.gauss(0, 1), g.gauss(0, 1), g.gauss(0, 1)), g.uniform(0, 6))
    at(t, (-9, 3, 15), lambda: t.turned(curve([[2.0, 0], [2.4, 2], [1.8, 5], [3, 7], [2.6, 7], [1.4, 5], [1.9, 2], [1.6, 0]], 4), S[0], 30), (1, .3, .5)); at(t, (10, -4, 15), lambda: ring(t, 4, .7, go(), many=40), (.3, -.4, 1))
M["broken-gifts"] = shards
M["white-birds"] = lambda t: (cage(t, 50, 34, 40, go(), go(), None, 12), rod(t, (-23, 0, 18), (23, 0, 18), .8, wd()), [bird(t, plain("#f2efe8", .8, 0., "#fffef8"), ogo(), p, 3.6, a) for p, a in (((-14, 0, 19), -1.4), ((-3, 0, 19), -1.8), ((9, 0, 19), -1.2), ((3, -9, 2.6), -1.9), ((-12, 6, 2.6), -.8))])
M["gate-dust"] = lambda t: [at(t, p, lambda k=k: (sack(t, (0, 0, 0), 20, 19, cloth("#e4dcc4", "#f4eedc", 5), k + 2, None, True), t.turned(curve([[.05, 17.4], [4, 16.6], [8.2, 14.6]], 4), grains("#dca83e", "#ffe49a", 14, .35), 40))) for k, p in enumerate(((-12, 0, 0), (12, 2, 0), (0, -17, 0)))] and None


def frames(t):
    for k, (w, h, x) in enumerate(((54, 44, 0), (44, 52, 4), (38, 30, -8))):
        def one():
            for q in (-1, 1): [box(t, (q * (w / 2 - 2), 0, 0), (4, 2.4, h), go(), .8), box(t, (0, 0, h - 4 if q > 0 else 0), (w, 2.4, 4), go(), .8)]
            [t.ball((a * (w / 2 - 2), -1.3, 2 if b < 0 else h - 2), 3.2, go(), many=20, squash=(1, .5, 1)) for a in (-1, 1) for b in (-1, 1)]; [t.ball((u * (w / 2 - 6), -1.4, z), .8, pe(), many=10, squash=(1, .5, 1)) for u in np.linspace(-1, 1, 9) for z in (2, h - 2)]; [t.ball((a * (w / 2 - 2), -1.4, 6 + u * (h - 12)), .8, pe(), many=10, squash=(1, .5, 1)) for u in np.linspace(0, 1, 7) for a in (-1, 1)]
        at(t, (x, 6 - k * 6, 0), one, (0, -.16, 1))
M["empty-frames-gold"] = frames
# Explorer's things
M["soft-shoes"] = lambda t: ([shoe(t, fel(), felt_(), go(), q * 5.4, 0, q * .06, .5) for q in (-1, 1)], setattr(t, "held", None))
M["gold-lantern"] = lambda t: (setattr(t, "glow", WARM), t.ball((0, 0, 7), 5.4, wh(), "glow", 44), t.turned([[.05, 0], [2.4, 0], [2.8, .5], [2.6, 2.2], [3.2, 3]], go(), 36, smooth=40), t.turned(curve([[2.8, 11.4], [2.2, 12.4], [.9, 13.2], [.05, 13.4]], 4), go(), 36), [t.tube(curve([(3 * math.cos(a), 3 * math.sin(a), 2.4), (5.6 * math.cos(a), 5.6 * math.sin(a), 7), (2.8 * math.cos(a), 2.8 * math.sin(a), 11.6)], 8), .18, go(), 7) for a in np.arange(5) / 5 * TAU], t.tube(curve([(0, 0, 13), (0, 0, 17), (2.6, 0, 20), (0, 0, 23), (-2.4, 0, 21)], 8), np.linspace(.42, .22, 33), go(), 9), setattr(t, "held", ("bar", (1, 0, 21.6))))
M["caretakers-ladder"] = lambda t: ([t.tube([(q * 9, 0, 0), (q * 8.4, 0, 100)], [.9, .75], go(), 12) for q in (-1, 1)], [t.tube([(-9 + z * .006, 0, z), (9 - z * .006, 0, z)], .75, pe(), 12) for z in np.arange(8, 100, 11.5)], [ring(t, 1.1, .3, pe(), (q * (9 - z * .006), 0, z), many=22, sides=7) for q in (-1, 1) for z in np.arange(8, 100, 11.5)], [t.ball((q * 8.4, 0, 100.6), 1.3, pe(), many=18) for q in (-1, 1)])
M["avenue-plan"] = lambda t: (sheet_map(t, 40, 8, paper("#f4efe0", "#e4dac0"), [(go(), .10, [(-.94, 0), (.94, 0)], False), (go(), .05, [(-.94, .3), (.94, .3)], False), (go(), .05, [(-.94, -.3), (.94, -.3)], False), (plain("#a8281c", .5), .12, [(.62 + .012 * math.cos(a), .07 * math.sin(a)) for a in np.arange(12) / 12 * TAU], True), (plain("#2a2018", .8), .05, [(.55, -.6), (.57, -.72), (.59, -.58), (.61, -.7), (.63, -.6), (.66, -.68), (.7, -.6)], False)], .4, 3),)
M["star-veil"] = lambda t: ([drape_veil(t)], setattr(t, "held", None))
def drape_veil(t): s = clo(); folded(t, 24, 18, 2.2, s, 5, 3); t.sheet([[(x + .0, -9 - 9 * u, 2.2 * (1 - u) ** 2 + .1 + .5 * abs(math.sin(x * .5)) * (1 - .5 * u)) for x in np.linspace(-11.6, 11.6, 40)] for u in np.linspace(0, 1, 14)], s, smooth=85); t.sheet([[(x + .0, -9 - 9 * u, 2.2 * (1 - u) ** 2 + .02 + .5 * abs(math.sin(x * .5)) * (1 - .5 * u)) for x in np.linspace(-11.6, 11.6, 40)] for u in np.linspace(0, 1, 14)], s, smooth=85, flip=True); [t.ball((x, -18.3, .4), .4, go(), many=10) for x in np.linspace(-11.4, 11.4, 13)]
M["caretakers-salve"] = lambda t: (scallop_box(t), setattr(t, "held", ("palm",)))
def scallop_box(t): t.turned(curve([[.05, 0], [3.4, 0], [4.2, .8], [4.2, 2.4], [3.8, 2.6], [3.6, 2.2], [.05, 2.1]], 4), pe(), 48); t.turned(curve([[.05, 2.6], [1.4, 2.7], [2.6, 2.3], [3.6, 2.3]], 4), wax("#f6f2e6", "#ffffff"), 40); at(t, (4.4, -3.4, .2), lambda: (t.turned(curve([[.05, 1.3], [2.6, 1.1], [4.1, .3], [4.2, 0], [3.9, 0], [.05, .8]], 4), pe(), 48), t.ball((0, 0, 1.7), .7, go(), many=16)), (.16, -.12, 1))
M["pilgrims-pouch"] = lambda t: (sack(t, (0, 4, 0), 13, 14, cloth("#d8cca8", "#ece2c6", 5), 4, rib("#a8281c")), at(t, (-8, -6, 0), lambda: loaf(t, _crust(), None, 4.6, 2, 2)), [lump(t, (2 + (k % 4) * 2.2, -5 - (k // 4) * 2.2, .8), 1.1, k, plain(("#8a3a1c", "#c8782c", "#4a2418")[k % 3], .5), (1.2, 1, .7), .3, 16) for k in range(8)], at(t, (9, -3, .1), lambda: box(t, (0, 0, 0), (4.6, 6, .08), paper("#f6f0de", "#e4d8b8", "#2a2018", 1.1, .5, 1), .02), (0, 0, 1), .3), setattr(t, "held", ("palm",)))
M["tuning-rod"] = lambda t: ([t.tube([(q * 1.7, 3, 1), (q * 1.7, -13, 1)], .62, go(), 12) for q in (-1, 1)], t.tube(curve([(-1.7, 3, 1), (-1.3, 5.2, 1), (0, 6, 1), (1.3, 5.2, 1), (1.7, 3, 1)], 5), .62, go(), 12), t.tube([(0, 6, 1), (0, 14, 1)], [.6, .5], go(), 12), t.tube([(0, 8, 1), (0, 11, 1), (0, 14.4, 1)], [.8, 1.0, .7], pe(), 16), t.ball((0, 14.8, 1), .95, go(), many=16), setattr(t, "held", ("bar", (0, 11, 1))))
M["white-key"] = lambda t: (t.tube(curve([(0, 5, .9), (0, 0, .8), (0, -5, .7), (0, -7, .6)], 7), [*np.linspace(.6, .5, 11), *np.linspace(.5, .3, 11)], pe(), 16), ring(t, 2.2, .55, pe(), (0, 7.2, .9), many=40, sides=11), t.ball((0, 7.2, .9), .8, go(), many=18), ring(t, .75, .2, go(), (0, 4.4, .9), (0, 1, 0), 22, 7), t.ball((0, -7.2, .6), .55, go(), many=14), setattr(t, "held", ("palm",)))
M["breath-pearl"] = lambda t: (t.ball((0, 0, 1.5), 1.05, pe(), many=40), at(t, (0, 0, .4), lambda: scallop(t, 3.4, pe(), deep=.3, ribs=11)), setattr(t, "held", ("palm",)))
FINE = {"clay-horse", "unopened-letter", "song-in-amber", "glass-crown", "sand-that-falls-up", "half-a-step", "gold-breath", "ember-of-the-star", "shadow-of-the-star", "thread-of-gold"}
if __name__ == "__main__": every(M, FINE)
