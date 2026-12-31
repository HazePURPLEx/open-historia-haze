# Open Historia — the things of the Ouranth, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python ouranth.py <folder> [names, as a pattern] [size of its pictures]. Mother of pearl, white stone, soft gold, warm light.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from run import every
from lights import *
from ways import wear

wear("ouranth", globals())

STAR = dict(color="#fff6dc", edge="#ffc860", bright=2.8)
WARM = dict(color="#fff0d0", edge="#ffbe6a", bright=1.8)
go = ringgold
lf = lambda: plain("#d9a540", .28, .35, "#f2cc78")   # leaf: so thin that it shows its colour more than what it mirrors
ogo = old_gold
pe = nacre
ws = lambda: petal(.7)
wh = lambda: petal(.5)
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
M["unopened-letter"] = lambda t: (t.tube([(x, 0, 2.6) for x in (-13, -12.6, 0, 12.6, 13)], [2.0, 2.3, 2.3, 2.3, 2.0], earth.black_iron(), 34, smooth=40), [ring(t, 2.45, .3, earth.iron(.3), (x, 0, 2.6), (1, 0, 0), 40, 8) for x in (-11, -5, 5, 11)], [t.ball((q * 13.3, 0, 2.6), 1.5, earth.black_iron(), many=20, squash=(.5, 1, 1)) for q in (-1, 1)], [t.tube([(x, 2.55 * math.cos(a), 2.6 + 2.55 * math.sin(a)) for a in np.arange(30) / 30 * TAU], .5, rib("#8a1a14"), 6, flat=.3, closed=True) for x in (-.6, .6)], at(t, (0, -2.4, 3.6), lambda: (t.turned(curve([[.05, .9], [1.5, .9], [1.7, 1.2], [2.3, .7], [2.5, 0]], 3), wax("#8a1a14", "#b02a20"), 32), [t.tube([(0, 0, .95), (1.1 * math.cos(a), 1.1 * math.sin(a), .95)], .13, wax("#6a120e"), 5) for a in np.arange(6) / 6 * TAU]), (0, -1, .6)), [box(t, (q * 8, 0, 0), (1.6, 5, 1.2), pe(), .3) for q in (-1, 1)], setattr(t, "held", ("bar", (0, 0, 2.6))))


def crown(t, m, dots, broken=True): 
    n = 9; t.turned([[8.6, 0], [9.1, 0], [9.3, .4], [9.2, 2.6], [8.7, 3], [8.5, 2.6], [8.6, 0]], m, 72, smooth=40)
    for k in range(n): a = k / n * TAU; h = 9.4 if k % 3 == 0 else 6.6; c, s = math.cos(a), math.sin(a); f = lambda u, z, r=8.9: (r * math.cos(a + u), r * math.sin(a + u), z); t.tube(curve([f(-.34, 2.8), f(-.13, h * .55), f(0, h)], 5), np.linspace(.62, .34, 11), m, 9); t.tube(curve([f(.34, 2.8), f(.13, h * .55), f(0, h)], 5), np.linspace(.62, .34, 11), m, 9); t.ball(f(0, h + .7), .95 if k % 3 == 0 else .7, dots, many=16); t.ball(f(0, 1.5, 9.4), .62, dots, many=14)
    t.held = ("palm",)


def footprint(t):
    s = ws(); W, D = 26, 44; foot = lambda x, y: max(math.exp(-(((x - .6) / 4.6) ** 4 + ((y + 11) / 6.0) ** 4)), math.exp(-(((x + 1.6 + .02 * y) / 3.6) ** 4 + ((y - 0) / 9) ** 4)), math.exp(-(((x + .2) / 6.4) ** 4 + ((y - 9) / 6.4) ** 4)), *[math.exp(-(((x - a) / b) ** 2 + ((y - c) / b) ** 2) ** 1.6) for a, c, b in ((-4.8, 17.2, 2.4), (-1.0, 18.2, 1.8), (2.1, 17.6, 1.6), (4.7, 16.0, 1.5), (6.6, 13.8, 1.3))])
    X, Y = np.linspace(-W / 2, W / 2, 84), np.linspace(-D / 2, D / 2, 130); top = [[(x, y, 6 - 2.6 * foot(x, y) - (.5 if max(abs(x) / (W / 2), abs(y) / (D / 2)) > .985 else 0)) for y in Y] for x in X]; t.sheet(top, s, smooth=60, flip=True)
    B = [(x, -D / 2, 5.5) for x in X] + [(W / 2, y, 5.5) for y in Y[1:]] + [(x, D / 2, 5.5) for x in X[::-1][1:]] + [(-W / 2, y, 5.5) for y in Y[::-1][1:-1]]; t.sheet([[(x * k, y * k, z) for x, y, _ in B] for k, z in ((1, 5.5), (1, .6), (.97, 0), (.02, 0))], s, round_v=True, smooth=25, flip=True); t.held = None
M["half-a-step"] = footprint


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
M["rejected-gift"] = lambda t: (box(t, (0, 0, 0), (13, 13, 9), _gift("#5a2a4a", "#c89a4a"), .25), [t.sheet([[(u, y, z) if w else (y, u, z) for u in (-.9, .9)] for y, z in ((-6.6, 0), (-6.62, 9.05), (0, 9.12), (6.62, 9.05), (6.6, 0))], rib("#d8b04a", "#ecd080"), smooth=20, flip=bool(w)) for w in (0, 1)], [t.sheet([[((q * 4.6 * math.sin(math.pi * u) * .9 + q * .1), v * (1.2 * math.sin(math.pi * u) + .2), 9.4 + 2.4 * u * math.sin(math.pi * u) * 1.4 + (1.6 * u if u < .5 else 1.6 * (1 - u))) for v in (-1, -.3, .3, 1)] for u in np.linspace(0, 1, 18) for b in (0,)], rib("#d8b04a", "#ecd080"), smooth=85) for q in (-1, 1)], t.ball((0, 0, 9.8), .9, rib("#d8b04a", "#ecd080"), many=14), setattr(t, "held", ("palm",)))
def _gift(a, b): s = Stuff("giftwrap"); x = s.cells(.55, "Distance"); c = s.mix(s.step(x, .30, .34), b, a); c = s.mix(s.sum("MULTIPLY", s.step(x, .12, .16), 1.), a, c); n = s.noise(.4, 6); c = s.mix(s.sum("MULTIPLY", s.step(n, .5, .8), .4), c, "#d8c8a8"); return s.done(c, .5, 0., n, .1)


def feather(t, long=42):
    s = pe(); C = lambda u: (3.0 * math.sin(u * 2.2) - 1, -long / 2 + long * u, 1.2 + 2.4 * math.sin(u * math.pi)); t.tube([C(u) for u in np.linspace(0, 1, 30)], np.linspace(.42, .06, 30), wh(), 9)
    for q in (-1, 1):
        for k in range(46): u = .16 + .82 * k / 46; w = 5.0 * math.sin(math.pi * min(1, (u - .1) * 1.02)) ** .6 * (1 if (k * 7 + (q > 0) * 3) % 23 else .7); c = C(u); t.tube(curve([c, (c[0] + q * w * .6, c[1] + 1.5, c[2] + .3), (c[0] + q * w, c[1] + 4.2, c[2] - .2)], 3), [.52, .56, .6, .56, .5, .34, .06], s, 4, flat=.16)
    t.held = ("stem", 4)
M["feather-of-pearl"] = feather
def bell(t, s, k=1., clap=True, band=None): t.turned([(r * k, z * k) for r, z in curve([[6.2, 0], [6.8, .1], [6.6, .8], [5.4, 3], [4.6, 7], [3.6, 9.6], [1.6, 10.8], [.05, 11]], 5)], s, 56); t.turned([(r * k, z * k) for r, z in curve([[.05, 10.2], [3.2, 9.2], [4.2, 7], [5.0, 3], [6.2, 0]], 5)], s, 56); clap and t.ball((0, 0, 1.4 * k), 1.3 * k, s, many=18); at(t, (0, 0, 12.4 * k), lambda: ring(t, 1.7 * k, .42 * k, s, many=30, sides=9), (0, 1, 0)); band and t.tube([(5.5 * k * math.cos(a), 5.5 * k * math.sin(a), 3 * k) for a in np.arange(50) / 50 * TAU], .2 * k, band, 7, closed=True)
M["thin-gold-sheet"] = lambda t: ([t.sheet([[(x, y, .8 + .7 * math.sin(x * .7 + y * .3) + .5 * math.sin(y * .9) + 1.4 * max(0, (x + y) / 14) ** 2 + o) for y in np.linspace(-8, 8, 34)] for x in np.linspace(-8, 8, 34)], lf(), smooth=85, flip=o == 0) for o in (0, .05)], setattr(t, "held", ("palm",)))
M["robbers-map"] = lambda t: sheet_map(t, 22, 17, paper("#e0d2a8", "#c0a872"), [(plain("#2a2018", .8), .06, P, C) for P, C in (([(-.85, -.7), (.5, -.7), (.5, .7), (-.85, .7)], True), ([(-.4, -.7), (-.4, .1)], False), ([(.05, .7), (.05, -.2)], False), ([(-.85, .3), (-.6, .3)], False))] + [(plain("#a8281c", .6), .08, P, C) for P, C in (([(-.7, -.9), (-.7, .1), (-.2, .5), (-.1, -.4), (.25, -.45), (.25, .4)], False), ([(.17, .3), (.33, .5)], False), ([(.33, .3), (.17, .5)], False))] + [(ogo(), .05, [(-.8 + k * .16, -.86 + .04 * (k % 2)) for k in range(9)], False)], .6, 7)
def _goldpearl(): s = Stuff("goldpearl"); n = s.noise(.5, 3); c = s.mix(n, "#d8a850", "#f8e0a8"); return s.done(c, .12, .25, n, .01)


def wing(t):
    t.turned(curve([[.05, 0], [9, 0], [10.4, 1.2], [9.6, 3.4], [6, 4.6], [.05, 4.8]], 5), go(), 60); t.tube([(8.2 * math.cos(a), 8.2 * math.sin(a), 4.1) for a in np.arange(60) / 60 * TAU], .5, pe(), 9, closed=True); t.ball((0, 0, 5), 3.6, pe(), many=36, squash=(1, 1, .7))
    for k, a in enumerate(np.linspace(.35, 2.5, 7)): l = 26 - abs(k - 2.4) * 3.0; t.tube(curve([(6 * math.cos(a), 6 * math.sin(a), 3), (l * .55 * math.cos(a), l * .55 * math.sin(a), 5.6), (l * math.cos(a - .22), l * math.sin(a - .22), 2.2)], 7), [*np.linspace(1.9, 1.7, 5), *np.linspace(1.6, .25, 10)], pe() if k % 2 else go(), 12, flat=.55)
    t.tube(curve([(-6, -4, 3), (-13, -9, 4), (-20, -11, 2)], 6), np.linspace(3, 1.8, 13), go(), 20); [ring(t, r, .4, pe(), p, (1, .5, 0), 34, 8) for r, p in ((3.0, (-9.6, -6.8, 3.6)), (2.5, (-15, -9.8, 3.4)))]; t.held = None


# Trade


def casts(t):
    p = lambda: plain("#ece6d8", .8, 0., "#f8f4ea"); box(t, (0, 0, 0), (62, 30, 2.4), wd(), .3)
    at(t, (-19, 2, 2.4), lambda: (t.turned([[.05, 0], [6, 0], [6, 2], [3.4, 3]], p(), 36, smooth=40), t.turned(curve([[2.6, 3], [2.4, 8], [4, 11], [4.6, 15], [3.8, 19], [.05, 21]], 5), p(), 36, bend=lambda r, z, a, n: (r * (1 - .12 * abs(math.cos(a)) * (z > 10)), z)), t.ball((0, -4.4, 14.4), .8, p(), many=14, squash=(.7, 1, 1.4)), [t.ball((q * 1.6, -3.9, 15.8), .6, p(), many=12) for q in (-1, 1)]))
    at(t, (0, 2, 2.4), lambda: t.turned(curve([[.05, 0], [3.4, 0], [3, 1], [6.4, 7], [6.8, 12], [4, 17], [3, 20], [4.4, 22], [3.8, 22], [2.4, 20], [.05, 19]], 5), p(), 48)); at(t, (19, 2, 2.4), lambda: (t.turned([[.05, 0], [6, 0], [6, 1.6], [.05, 1.6]], p(), 36, smooth=30), creature(t, p(), 4.4, (1.3, .8, .9), (0, 0, 1.6), 1.2, p(), None, 3))); t.held = None
M["copies-of-gifts"] = casts
M["gold-foil"] = lambda t: [at(t, (x, y, z), lambda k=k: (box(t, (0, 0, 0), (13, 13, .3), leather("#6a1c1c", "#4a1212"), .08), box(t, (0, 0, .3), (12, 12, 1.2), paper("#f4e4c4", "#e8d0a0"), .04), [box(t, (0, 0, .4 + j * .28), (12.2, 12.2, .05), lf(), .01) for j in range(4)], box(t, (0, 0, 1.5), (13, 13, .3), leather("#6a1c1c", "#4a1212"), .08) if k < 7 else t.sheet([[(u, v, 2.1 + .4 * math.sin(u * .8) * math.sin(v * .6)) for v in np.linspace(-6, 6, 16)] for u in np.linspace(-6, 6, 16)], lf(), smooth=85, flip=True)), (0, 0, 1), random.Random(k).uniform(-.1, .1)) for k, (x, y, z) in enumerate([(-15, 0, z) for z in (0, 2, 4)] + [(0, 0, z) for z in (0, 2, 4, 6)] + [(15, 0, 0)])] and None


def felt_(): return cloth("#e8e4d8", "#f6f3ea", 3, .97)
M["scholars-notes"] = lambda t: (lambda g: ([at(t, (g.uniform(-1.2, 1.2) - 12, g.uniform(-1.2, 1.2), k * .5), lambda k=k: box(t, (0, 0, 0), (17, 23, .44), paper(("#efe6cc", "#e4d8b4", "#f6f0de")[k % 3], "#d0c092", "#2a241c" if k == 23 else None, 1.1, .5, 1), .02), (0, 0, 1), g.gauss(0, .06)) for k in range(24)], [at(t, (g.uniform(-1.2, 1.2) + 10, g.uniform(-1.2, 1.2) + 1, k * .5), lambda k=k: box(t, (0, 0, 0), (17, 23, .44), paper(("#efe6cc", "#e4d8b4", "#f6f0de")[k % 3], "#d0c092", "#2a241c" if k == 15 else None, 1.1, .5, 1), .02), (0, 0, 1), g.gauss(0, .06)) for k in range(16)], box(t, (10, 1, 8), (9, 6, 3), ws(), .5), [t.tube([(x, -12.6, -.1), (x, -12.6, 12.4), (x, 12.6, 12.4), (x, 12.6, -.1)], .3, cord(), 6) for x in (-12,)]))(random.Random(6))


def ribbons(t): crate(t, 48, 34, 10, wd(), go(), 2, .3); g = random.Random(7); [at(t, (-16 + (k % 6) * 6.4, -9 + (k // 6) * 9, 3 + (k % 2) * 1.0), lambda k=k: (t.sheet([[((1.0 + .055 * b) * math.cos(b), (1.0 + .055 * b) * math.sin(b), z) for z in (0, 5 + k % 3)] for b in np.linspace(0, TAU * 6, 120)], rib(RIBS[k % 11]), smooth=85), t.turned([[1, 4.95 + k % 3], [3.0, 4.95 + k % 3]], rib(RIBS[k % 11]), 30)), (g.gauss(0, .15), g.gauss(0, .15), 1)) for k in range(18)]; folded(t, 16, 12, 3, _gift("#2c4a7a", "#e0c070"), 4, 3, (12, -5, 10)); folded(t, 13, 12, 2.4, _gift("#7a2430", "#e8d8b8"), 4, 5, (-10, 4, 10)); [t.tube(curve([(x, -12, 9), (x + 1, -17, 11), (x - 1, -19, 5), (x + 2, -20, .3), (x + 6, -22, .3)], 6), .9, rib(c), 6, flat=.12) for x, c in ((-8, "#d8a02c"), (6, "#3a9a92"))]
M["gift-ribbons"] = ribbons
M["pilgrims-stories"] = lambda t: [at(t, p, lambda k=k: book(t, 13 + k % 3, 19 + k % 2 * 2, 2.6 + (k * 7) % 4 * .5, (leather("#6a3a24", "#4a2414"), rib("#2c5a7a"), leather("#8a6a3c", "#5a4020"), rib("#f0e8d4"), leather("#3a4a34", "#22301e"))[k % 5], paper(), None), (0, 0, 1), a) for k, (p, a) in enumerate([((-10, 0, z * 4.4), s) for z, s in ((0, .04), (1, -.07), (2, .1), (3, -.02))] + [((9, 1, z * 4.4), s) for z, s in ((0, -.05), (1, .06), (2, -.1))] + [((2, -19, 0), .5)])] and None
M["dust-of-the-avenue"] = lambda t: ([at(t, (x, y, 0), lambda k=k: (tin(t, 5.6, 7, wh(), None, go(), plain("#faf8f0", .95) if k == 1 else None) if k == 1 else tin(t, 5.6, 7, wh(), None, go()))) for k, (x, y) in enumerate(((-13, 2), (0, -2), (13, 3), (-7, 13), (7, 14)))], folded(t, 13, 10, 1.6, felt_(), 3, 2, (16, -14, 0)))


M["star-warmed-wine"] = lambda t: (setattr(t, "glass", "#f8ecd0"), crate(t, 44, 30, 12, wd(), go(), 3, .4), [at(t, (-13 + (k % 3) * 13, -6.6 + (k // 3) * 13, 2), lambda k=k: (bottle(t, [[3.6, 0], [4.6, .6], [5, 6], [4, 11], [1.7, 14], [1.4, 20], [1.9, 20.6]], plain("#eee", .05), .28, 40), t.turned(curve([[.02, .6], [4.1, .9], [4.6, 6], [3.7, 10.6], [.02, 10.7]], 4), plain("#e8b040", .03, 0., "#ffdc80"), 32), t.turned([[.05, 19.6], [1.7, 19.6], [2.0, 21], [1.7, 23], [.05, 23.4]], go(), 24, smooth=40), box(t, (0, -4.9, 4), (4.4, .2, 3.4), paper("#f6f0de", "#e8dcc0"), .04))) for k in range(6)])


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
# Explorer's things
M["soft-shoes"] = lambda t: ([shoe(t, fel(), felt_(), go(), q * 5.4, 0, q * .06, .5) for q in (-1, 1)], setattr(t, "held", None))
M["avenue-plan"] = lambda t: (sheet_map(t, 40, 8, paper("#f4efe0", "#e4dac0"), [(go(), .10, [(-.94, 0), (.94, 0)], False), (go(), .05, [(-.94, .3), (.94, .3)], False), (go(), .05, [(-.94, -.3), (.94, -.3)], False), (plain("#a8281c", .5), .12, [(.62 + .012 * math.cos(a), .07 * math.sin(a)) for a in np.arange(12) / 12 * TAU], True), (plain("#2a2018", .8), .05, [(.55, -.6), (.57, -.72), (.59, -.58), (.61, -.7), (.63, -.6), (.66, -.68), (.7, -.6)], False)], .4, 3),)
M["star-veil"] = lambda t: ([drape_veil(t)], setattr(t, "held", None))
def drape_veil(t): s = clo(); folded(t, 24, 18, 2.2, s, 5, 3); t.sheet([[(x + .0, -9 - 9 * u, 2.2 * (1 - u) ** 2 + .1 + .5 * abs(math.sin(x * .5)) * (1 - .5 * u)) for x in np.linspace(-11.6, 11.6, 40)] for u in np.linspace(0, 1, 14)], s, smooth=85); t.sheet([[(x + .0, -9 - 9 * u, 2.2 * (1 - u) ** 2 + .02 + .5 * abs(math.sin(x * .5)) * (1 - .5 * u)) for x in np.linspace(-11.6, 11.6, 40)] for u in np.linspace(0, 1, 14)], s, smooth=85, flip=True); [t.ball((x, -18.3, .4), .4, go(), many=10) for x in np.linspace(-11.4, 11.4, 13)]
M["caretakers-salve"] = lambda t: (scallop_box(t), setattr(t, "held", ("palm",)))
def scallop_box(t): t.turned(curve([[.05, 0], [3.4, 0], [4.2, .8], [4.2, 2.4], [3.8, 2.6], [3.6, 2.2], [.05, 2.1]], 4), pe(), 48); t.turned(curve([[.05, 2.6], [1.4, 2.7], [2.6, 2.3], [3.6, 2.3]], 4), wax("#f6f2e6", "#ffffff"), 40); at(t, (4.4, -3.4, .2), lambda: (t.turned(curve([[.05, 1.3], [2.6, 1.1], [4.1, .3], [4.2, 0], [3.9, 0], [.05, .8]], 4), pe(), 48), t.ball((0, 0, 1.7), .7, go(), many=16)), (.16, -.12, 1))
M["pilgrims-pouch"] = lambda t: (sack(t, (0, 4, 0), 13, 14, cloth("#d8cca8", "#ece2c6", 5), 4, rib("#a8281c")), at(t, (-8, -6, 0), lambda: loaf(t, _crust(), None, 4.6, 2, 2)), [lump(t, (2 + (k % 4) * 2.2, -5 - (k // 4) * 2.2, .8), 1.1, k, plain(("#8a3a1c", "#c8782c", "#4a2418")[k % 3], .5), (1.2, 1, .7), .3, 16) for k in range(8)], at(t, (9, -3, .1), lambda: box(t, (0, 0, 0), (4.6, 6, .08), paper("#f6f0de", "#e4d8b8", "#2a2018", 1.1, .5, 1), .02), (0, 0, 1), .3), setattr(t, "held", ("palm",)))


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
warm = lambda: plain("#ffe8c0", .2)
halo = lambda t, r, z, tilt=.2, thick=None, seed=0.: way.halo(t, r, z, tilt, thick, seed)
def orb(t, r, z, s=None, skin="solid"): t.ball((0, 0, z), r, s or petal(.3), "pearl" if s is None else skin, 40)
def leaf_of(t, long, wide, s=None, up=.3, bow=.12, edge=True):
    """One petal lying along y from the foot at 0."""
    P = [[(wide * math.sin(math.pi * min(.999, u * .92 + .05)) ** .8 * v, long * u, long * up * u * u + long * bow * v * v * math.sin(math.pi * u)) for v in np.linspace(-1, 1, 9)] for u in np.linspace(0, 1, 16)]; e = max(.08, long * .012); t.sheet([[*r, *[(x * .97, y, z - e) for x, y, z in r[::-1]]] for r in P], (s or petal)(), "pearl", round_v=True, smooth=85); edge and t.tube([r[0] for r in P] + [r[-1] for r in P[::-1]], max(.05, long * .008), ringgold(), 5)


def song(t):
    t.glow = STAR; way.petals(t, 13, 13, 6.4, 5, 1.2, 1.2, .55); at(t, (0, 0, 5.4), lambda: (t.turned(curve([[.05, 0], [1.9, .8], [2.9, 2.8], [2.3, 5.0], [.9, 7.6], [.05, 9.6]], 7), plain("#c87414", .03, 0., "#f0a838"), 44), t.tube([((np.interp(1 + a * .36, [.8, 2.8, 5, 7.6], [1.9, 2.9, 2.3, .9]) + .1) * math.cos(a), (np.interp(1 + a * .36, [.8, 2.8, 5, 7.6], [1.9, 2.9, 2.3, .9]) + .1) * math.sin(a), 1 + a * .36) for a in np.linspace(0, 17.6, 130)], .08, warm(), 6, "glow"))); [halo(t, r, z, q, None, q * 7) for r, z, q in ((5.6, 9, .25), (4.6, 11, -.4), (3.6, 13, .6))]; t.held = ("palm",)
M["song-in-amber"] = song


def crown_(t):
    for k in range(9): a = TAU * k / 9; h = 1.25 if k % 3 == 0 else .85; None; _petal_up(t, 8.6, a, 9.5 * h, .27)
    ring(t, 8.9, .34, ringgold(), (0, 0, 1.6), many=72, sides=8); halo(t, 10.8, 5.4, .14, .13); [at(t, (9.2 * math.cos(a), 9.2 * math.sin(a), 1.4), lambda: gem(t, (0, 0, 0), .75, 2.4, 6, violet_crystal(), foot=1.), (math.cos(a) * .5, math.sin(a) * .5, 1)) for a in (np.arange(9) + .5) / 9 * TAU]; t.held = ("palm",)
def _petal_up(t, r, a, h, w, lean=.22):
    P = [[((r + h * lean * u * u) * math.cos(a + v * w * math.sin(math.pi * min(.999, u * .9 + .10)) ** .8), (r + h * lean * u * u) * math.sin(a + v * w * math.sin(math.pi * min(.999, u * .9 + .10)) ** .8), 1 + h * u) for v in np.linspace(-1, 1, 7)] for u in np.linspace(0, 1, 12)]; t.sheet([[*q, *[(x * .965, y * .965, z) for x, y, z in q[::-1]]] for q in P], petal(), "pearl", round_v=True, smooth=85); t.tube([q[0] for q in P] + [q[-1] for q in P[::-1]], .09, ringgold(), 5)
M["glass-crown"] = crown_


def long_glass(t):
    t.glow = STAR; t.glass = "#fdf6ff"; [halo(t, r, 22, q, .34, s) for r, q, s in ((13.5, .10, 0), (15.2, .9, 1.4), (16.6, -.7, 2.6))]
    for up in (1, -1):
        with t.moved(shift(0, 0, 22) @ Matrix.Diagonal((1, 1, up, 1))): t.turned(curve([[.5, .6], [2.2, 3], [6.2, 9], [6.6, 14], [3.6, 18.6], [.05, 20.4]], 7), plain("#eee", .04), 50, "glass"); [_bud(t, a, 7.0, 21) for a in np.arange(5) / 5 * TAU]; t.turned(curve([[.05, 12.6 if up > 0 else 9], [3, 12.2 if up > 0 else 9.4], [6.2, 11.6 if up > 0 else 10.4], [6.4, 14], [3.4, 18.2], [.05, 19.8]], 5), grains("#e4b850", "#fce4a0", 12, .6), 40)
    t.ball((0, 0, 24.4), .42, warm(), "glow", 12); t.held = None
def _bud(t, a, r, h): f = lambda u: r * 1.06 * math.sin(math.pi * min(1, .30 + u * .72)) ** .8; P = [[(f(u) * math.cos(a + v * .30 * u), f(u) * math.sin(a + v * .30 * u), h * (.42 + .60 * u)) for v in np.linspace(-1, 1, 5)] for u in np.linspace(.02, 1, 12)]; t.sheet([[*q, *[(x * .96, y * .96, z) for x, y, z in q[::-1]]] for q in P], petal(), "pearl", round_v=True, smooth=85); t.tube([q[0] for q in P] + [q[-1] for q in P[::-1]], .13, ringgold(), 5)
M["sand-that-falls-up"] = long_glass
def breath(t): t.glow = STAR; way.petals(t, 11, 11, 9, 6, 1.12, 1.5, .50); orb(t, 2.6, 6.2); [t.tube([(r * math.cos(b + q), r * math.sin(b + q), 9 + b * .95) for b, r in [(b, .5 + 2.2 * abs(math.sin(b * .42 + q))) for b in np.linspace(0, 10, 60)]], np.abs(np.sin(np.linspace(.05, math.pi, 60))) * .22 + .01, warm(), 6, "glow") for q in (0, 2.1, 4.2)]; halo(t, 6.8, 9, .24); halo(t, 5.0, 14, -.3, None, 2.); t.held = ("stem", 1.5)
M["gold-breath"] = breath
# Loot
M["white-mortar"] = lambda t: (way.tub(t, 12, 12, 6, .7), t.turned(curve([[.05, 5.4], [1.6, 5.9], [3.0, 5.0], [5.0, 4.9]], 5), plain("#fbf6fa", .6, 0., "#ffffff"), 40, bend=lambda r, z, a, n: (r, z + .22 * math.sin(3 * a + r))), setattr(t, "held", ("palm",)))
def lens_(t): t.glass = "#fbf4ff"; at(t, (0, -4.6, 1.2), lambda: (t.turned(curve([[.02, .8], [2, .6], [3.6, 0], [2, -.6], [.02, -.8]], 4), plain("#eee", .02), 44, "glass"), ring(t, 3.7, .24, ringgold(), many=60, sides=9), halo(t, 4.7, 0, .28))); [at(t, (0, 9, 1.2), lambda: leaf_of(t, 10.4, 1.1, None, .0, .05), (0, 0, 1), q * .16) for q in (-1, 1)]; at(t, (0, 9.6, 1.2), lambda: gem(t, (0, 0, 0), .6, 2.2, 6, violet_crystal(), way=(0, 1, 0))); t.held = ("bar", (0, 6, 1.2))
M["scholars-lens"] = lens_
def chime(t): halo(t, 8.4, 15, .0, .30); halo(t, 6.0, 17, .34, .16); [at(t, (8.4 * math.cos(a), 8.4 * math.sin(a), 15), lambda k=k: (t.tube([(0, 0, 0), (0, 0, 1.6)], .06, ringgold(), 5), at(t, (0, 0, 1.4), lambda: leaf_of(t, 9.4 - (k % 3) * 1.7, 1.5, None, .02, .12), (1, 0, 0), 0)), (0, 0, -1), a) for k, a in enumerate(np.arange(9) / 9 * TAU)]; t.tube(curve([(0, 0, 15), (0, 0, 19), (.8, 0, 22), (0, 0, 24.4), (-.9, 0, 23)], 6), np.linspace(.22, .34, 25), ringgold(), 8); [t.tube(curve([(8.4 * math.cos(a), 8.4 * math.sin(a), 15), (3.6 * math.cos(a), 3.6 * math.sin(a), 18), (0, 0, 19.6)], 5), .13, ringgold(), 6) for a in np.arange(3) / 3 * TAU]; orb(t, 1.7, 12); t.held = ("bar", (0, 0, 23.4))
M["quiet-bell"] = chime
M["seal-of-passage"] = lambda t: (t.turned(curve([[.05, .2], [1.8, .1], [2.7, .3], [1.8, .8], [.05, .95]], 5), petal(), 56, "pearl"), gem(t, (0, 0, .8), .5, 1.1, 6, violet_crystal(), foot=1.), ring(t, 2.75, .10, ringgold(), (0, 0, .35), many=56, sides=7), halo(t, 3.5, .6, .16), setattr(t, "held", ("palm",)))


def great_key(t): t.glow = STAR; at(t, (0, 0, 2.2), lambda: t.sheet([[(2.3 * math.sin(math.pi * min(.999, u * .98 + .01)) ** 1.6 * (1 + .16 * math.cos(3 * b + u * 9)) * math.cos(b), -19 + 38 * u, 2.3 * math.sin(math.pi * min(.999, u * .98 + .01)) ** 1.6 * (1 + .16 * math.cos(3 * b + u * 9)) * math.sin(b)) for b in np.arange(36) / 36 * TAU] for u in np.linspace(0, 1, 60)], ringgold(), round_v=True, smooth=80)); [at(t, (0, y, 2.2), lambda: ring(t, r, .20, petal(.3), many=60, sides=9, skin="pearl"), (0, 1, q)) for y, r, q in ((6, 4.6, .2), (1, 5.4, -.15), (-4, 4.6, .25))]; at(t, (0, -19, 2.2), lambda: gem(t, (0, 0, -.6), .7, 3.6, 6, violet_crystal(), way=(0, -1, 0))); t.ball((0, 19.4, 2.2), .8, warm(), "glow", 14); t.held = ("bar", (0, 14, 2.2))
M["gallery-key"] = great_key
M["dream-of-a-sleeper"] = lambda t: (way.petals(t, 7.4, 7.4, 3.0, 5, 1.2, 1.1, .55), t.ball((0, 0, 3.2), 1.9, _goldpearl(), many=40), halo(t, 3.0, 3.4, .3), halo(t, 2.6, 3.6, -.5, None, 1.), setattr(t, "held", ("palm",)))
M["pilgrims-heart"] = lambda t: (setattr(t, "glow", STAR), setattr(t, "glass", "#eaf2ff"), way.petals(t, 8, 8, 2.6, 6, 1.3, 1.0, .55), t.turned(curve([[.05, 2.4], [1.5, 2.9], [2.1, 4.2], [1.3, 6.0], [.05, 7.8]], 7), plain("#eee", .01), 44, "glass"), t.ball((0, 0, 4.3), .7, warm(), "glow", 18), halo(t, 3.3, 4.6, .3), setattr(t, "held", ("palm",)))


def wing_(t):
    t.turned(curve([[.05, 0], [6, 0], [7.4, 1.4], [6.4, 4.0], [3, 5.2], [.05, 5.4]], 6), petal(), 60, "pearl"); [halo(t, r, z, q, .4, s) for r, z, q, s in ((8.6, 3, .12, 0), (7.4, 5.0, .4, 2.))]; gem(t, (0, 0, 4.4), 1.6, 4.4, 6, violet_crystal(), foot=1.)
    for k in range(9): a = -.15 + k * .24; l = 34 - abs(k - 3) * 2.8; at(t, (4 * math.cos(a), 4 * math.sin(a), 2.4 + (k % 2) * .5), lambda l=l: leaf_of(t, l, l * .085, None, .10, .05), (0, 0, 1), a - math.pi / 2)
    t.held = None
M["wing-joint"] = wing_
def eye_(t): t.glow = dict(color="#f0d8ff", edge="#8a3cff", bright=2.4); E = lambda k, z: [(9 * k * math.cos(a), 4.6 * k * sgn_(math.sin(a), 1.35), z) for a in np.arange(64) / 64 * TAU]; t.sheet([E(.02, 0), E(.96, 0), E(1.0, .5), E(.92, 1.2), E(.5, 2.2), E(.02, 2.5)], petal(), "pearl", round_v=True, smooth=85); t.tube(E(1.02, .6), .26, ringgold(), 8, closed=True); t.turned(curve([[.05, 3.0], [1.4, 2.8], [2.6, 2.2]], 4), violet_crystal(), 40); ring(t, 2.65, .15, ringgold(), (0, 0, 2.3), many=44, sides=7); t.tube([(0, y, 3.06 - abs(y) * .10) for y in np.linspace(-1.9, 1.9, 9)], np.sin(np.linspace(.2, 2.94, 9)) * .34, plain("#fff", .2), 8, "glow"); halo(t, 10.6, 1.6, .12, .14); t.held = ("palm",)
sgn_ = lambda v, p: math.copysign(abs(v) ** p, v)
M["eye-that-opened"] = eye_
# Trade
def tiles(t): g = random.Random(3); O = [(9.4 * math.cos(a) * (1 + .13 * math.cos(3 * a)), 9.4 * math.sin(a) * (1 + .13 * math.cos(3 * a))) for a in np.arange(48) / 48 * TAU]; [at(t, (x + g.uniform(-.4, .4), y + g.uniform(-.4, .4), .8 + z * 1.9), lambda k=k: (t.plate(O, 1.5, petal(), bevel=.35, skin="pearl"), t.tube([(x_ * .8, y_ * .8, .78) for x_, y_ in O[::2]], .12, ringgold(), 5, closed=True)), (0, 0, 1), (k % 2) * math.pi / 3 + g.uniform(-.05, .05)) for k, (x, y, z) in enumerate([(x, y, z) for x, y, h in ((-18, -8, 6), (1, -11, 4), (19, -6, 7), (-9, 10, 7), (11, 11, 5)) for z in range(h)])]; t.held = None
M["pearl-tiles"] = tiles
def tapers(t): g = random.Random(4); [at(t, (x, y, 0), lambda h=h: (way.petals(t, 9, 9, 4.6, 5, 1.2, 1.1, .5), t.turned(curve([[.05, 1], [1.5, 2], [1.7, h * .4], [1.1, h * .8], [.4, h]], 6), wax("#f8f0f4", "#ffffff"), 28), t.turned(curve([[.05, h + .6], [.75, h + 1.6], [.5, h + 2.8], [.05, h + 4.6]], 5), warm(), 18, "glow"), halo(t, 2.4, h + 2, .25))) for x, y, h in ((-15, 4, 15), (-5, -5, 19), (5, 6, 22), (14, -4, 16), (24, 5, 13))]; t.held = None
M["pilgrim-candles"] = tapers
def pillars(t): [at(t, p, lambda h=h, r=r: (t.sheet([[(r * (1 - .42 * u * u) * math.cos(a) * (1 + .10 * math.cos(3 * a + u * 2)), r * .72 * (1 - .42 * u * u) * math.sin(a) * (1 + .10 * math.cos(3 * a + u * 2)), h * u) for a in np.arange(50) / 50 * TAU] for u in np.linspace(0, 1, 18)] + [[(0, 0, h)] * 50], petal(1.6), "pearl", round_v=True, smooth=80)), (0, 0, 1), a) for p, h, r, a in (((-22, 4, 0), 34, 11, .2), ((0, -4, 0), 44, 13, 1.), ((22, 5, 0), 28, 11, 2.))]; [at(t, (x, y, 0), lambda: halo(t, r, z, q, .3)) for x, y, r, z, q in ((-22, 4, 12, 16, .1), (0, -4, 14, 24, -.12), (22, 5, 12, 12, .14))]; t.held = None
M["white-stone"] = pillars
M["silence-in-boxes"] = lambda t: ([at(t, (x, y, 0), lambda k=k: way.keg(t, 17, 17, 19 - k * 1.5)) for k, (x, y) in enumerate(((-13, 5), (13, 4), (0, -13)))], setattr(t, "held", None))
def reeds(t): t.glow = dict(color="#ffd8a8", edge="#ff7a2a", bright=2.2); way.petals(t, 24, 24, 9, 6, 1.2, 1.25, .55); orb(t, 5, 4.6); g = random.Random(4); [(lambda P: (t.tube(P, np.linspace(.30, .20, len(P)), petal(.2), 7, "pearl"), t.ball(tuple(P[-1]), .42, warm(), "glow", 10)))(curve([(2 * math.cos(a), 2 * math.sin(a), 7), (6 * math.cos(a), 6 * math.sin(a), 24), (11 * math.cos(a + .3), 11 * math.sin(a + .3), 40), (17 * math.cos(a + .6), 17 * math.sin(a + .6), 48 + g.uniform(-4, 3))], 7)) for a in np.arange(11) / 11 * TAU]; halo(t, 11, 20, .16, .22); t.held = None
M["long-incense"] = reeds
def bowls(t): [at(t, (x, y, z), lambda k=k: (way.tub(t, 15, 15, 6.4, .12, dress=False), t.tube([(p[0], p[1], p[2]) for p in way.rim(15, 15, 1.05, 6.4, 1.)], .20, ringgold(), 7, closed=True))) for k, (x, y, z) in enumerate([(-12, 2, z * 3.0) for z in range(4)] + [(8, 6, z * 3.0) for z in range(3)])]; at(t, (9, -13, 0), lambda: (way.tub(t, 17, 17, 6.6, .3), orb(t, 2.2, 5.0))); t.held = None
M["offering-bowls"] = bowls
M["warm-lamps"] = lambda t: ([at(t, (x, y, 0), lambda r=r: way.lantern(t, r=r, h=r * 3.2)) for x, y, r in ((-14, 3, 6.4), (6, 6, 7.4), (15, -11, 5), (-3, -13, 4.2))], setattr(t, "held", None))
def orrery(t, x, y, k): 
    with t.moved(shift(x, y, 0) @ Matrix.Scale(k, 4)): way.petals(t, 12, 12, 5, 5, 1.2, 1.1, .55); t.tube([(0, 0, 3), (0, 0, 10)], [.6, .3], ringgold(), 10); gem(t, (0, 0, 11), 1.5, 5.4, 6, violet_crystal(), foot=1.4); [halo(t, r, 14, q, .24, s) for r, q, s in ((4.4, .3, 0), (6.4, -.22, 1.), (8.4, .12, 2.4))]; t.ball((8.4 * math.cos(1.), 8.4 * math.sin(1.) * .99, 15), .9, petal(), "pearl", 18)
M["slow-clocks"] = lambda t: (orrery(t, -12, 4, 1.), orrery(t, 12, 5, .9), orrery(t, 1, -13, .7), setattr(t, "held", None))
def veil(t):
    t.glow = dict(color="#fffaf4", edge="#f0d8ff", bright=.62)
    for k, (y, w) in enumerate(((-6, 1.), (2, 1.1), (9, .9))): f = lambda u, v: ((u - .5) * 52 * w, y + (v - .5) * 14 + 2.4 * math.sin(u * 5 + k), 2 + 7 * math.sin(math.pi * u) ** 2 * (1 - .5 * abs(v - .5)) + 1.7 * math.sin(v * 13 + u * 4 + k) + k * 1.2); P = [[f(u, v) for v in np.linspace(0, 1, 26)] for u in np.linspace(0, 1, 34)]; t.sheet(P, clo(), "glow", smooth=85); t.sheet([[(a, b, c - .12) for a, b, c in r] for r in P], clo(), smooth=85, flip=True); [t.tube([r[j] for r in P], .16, ringgold(), 5) for j in (0, -1)]
    t.held = None
M["light-cloth"] = veil
def loops(t):
    for k, (w, h, x, y) in enumerate(((20, 48, -14, 6), (17, 40, 10, 0), (12, 28, 26, -8))): E = [(w * sgn_(math.cos(a), 1.) * .5 * (1 - .22 * math.sin(a)), 0, h * .5 + h * .5 * math.sin(a)) for a in np.arange(80) / 80 * TAU]; at(t, (x, y, 0), lambda: (t.tube(E, .95, ringgold(), 12, closed=True), t.tube([(p[0] * .88, -.5, (p[2] - h / 2) * .92 + h / 2) for p in E], .26, petal(), 7, "pearl", closed=True), gem(t, (0, 0, h + .4), .9, 3, 6, violet_crystal(), foot=1.), [_side_leaf(t, w, h, a) for a in (-2.2, -.9)]), (0, -.12, 1), (k - 1) * -.2)
    t.held = None
def _side_leaf(t, w, h, a): p = (w * .5 * math.cos(a) * (1 - .22 * math.sin(a)), -.8, h * .5 + h * .5 * math.sin(a)); at(t, p, lambda: leaf_of(t, h * .24, h * .045, None, .1, .1), (0, -1, .2), 0 if math.cos(a) > 0 else math.pi)
M["empty-frames-gold"] = loops
# Explorer's things
def hanging(t): t.glow = STAR; way.lantern(t, r=4.4, h=14); t.tube(curve([(0, 0, 14), (0, 0, 18), (2.4, 0, 21), (0, 0, 24), (-2.4, 0, 22)], 8), np.linspace(.26, .36, 33), ringgold(), 9); [t.tube(curve([(6.8 * math.cos(a), 6.8 * math.sin(a), 6.2 + 1.6 * math.sin(a)), (3.4 * math.cos(a), 3.4 * math.sin(a), 13), (0, 0, 17.4)], 6), .11, ringgold(), 6) for a in np.arange(3) / 3 * TAU]; t.held = ("bar", (0, 0, 23.4))
M["gold-lantern"] = hanging
def steps(t): t.tube([(0, 0, z) for z in np.linspace(0, 104, 12)], .8, ringgold(), 12); [at(t, (0, 0, 6 + k * 7.4), lambda: leaf_of(t, 17, 3.4, None, .06, .12), (0, 0, 1), k * .62) for k in range(14)]; [halo(t, 3.0, z, .3, .22) for z in (2, 54, 103)]; gem(t, (0, 0, 104), 1.4, 5, 6, violet_crystal(), foot=1.)
M["caretakers-ladder"] = steps
def tuner(t): at(t, (0, -5, 1.6), lambda: gem(t, (0, 0, -8), 1.1, 15, 6, violet_crystal(), way=(0, -1, 0), foot=2.)); [t.tube(curve([(0, 8, 1.6), (q * 2.6, 3, 1.6), (q * 2.8, -6, 1.6), (q * 1.9, -14, 1.6)], 7), np.linspace(.62, .22, 22), ringgold(), 10) for q in (-1, 1)]; at(t, (0, 8, 1.6), lambda: leaf_of(t, 10, 1.1, None, 0, .1)); [at(t, (0, y, 1.6), lambda: ring(t, r, .12, ringgold(), many=44, sides=7), (0, 1, .2)) for y, r in ((-2, 3.4), (-7, 3.4))]; t.held = ("bar", (0, 12, 1.6))
M["tuning-rod"] = tuner
M["white-key"] = lambda t: way.key(t, long=11.)
M["breath-pearl"] = lambda t: (way.petals(t, 7, 7, 2.4, 6, 1.3, 1.0, .55), orb(t, 1.5, 2.5), halo(t, 2.5, 2.6, .3), setattr(t, "held", ("palm",)))
FINE = {"clay-horse", "unopened-letter", "song-in-amber", "glass-crown", "sand-that-falls-up", "half-a-step", "gold-breath", "ember-of-the-star", "shadow-of-the-star", "thread-of-gold"}
if __name__ == "__main__": every(M, FINE)
