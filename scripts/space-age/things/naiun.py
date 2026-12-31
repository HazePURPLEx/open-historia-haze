# Open Historia — the things of the Naiun, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python naiun.py <folder> [names, as a pattern] [size of its pictures]. Coral, ice, mauve and deep blue, light from inside.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from kinds import _hay
from run import every
from lights import *
import ways
from ways import wear

wear("naiun", globals())

SEA = dict(color="#d4f4ff", edge="#2a7fe0", bright=2.2)
mauve = lambda: coral("#b98ab0", "#8a5a8c")
redc = lambda: coral("#c2362c", "#8f1f1c")
ice = lambda: crystal("#bfe0ee", "#eef9ff", .07)
old_ice = lambda: crystal("#6fb0d4", "#c4e6f4", .10)
deep = lambda: deepskin("#0e1a44", "#2c2a6c", 2.6, "#4adcff", .7)
si, P = silver, nacre
kelp = lambda: leaf("#2f4a34", "#5a7a48")
grass = lambda: sacking("#7a8a5c", "#9cac78")
reefw = deepskin
blk = abyss
fin = lambda c="#6a5a9c", d="#a89ad0": cloth(c, d, 6, .5, .7)
M = {}


def branch(t, s, at_, way, r, left, g, turns=5):
    line = [np.array(at_, float)]; w = np.array(way, float); w /= np.linalg.norm(w)
    for _ in range(turns): w = w + np.array([g.gauss(0, .16), g.gauss(0, .16), g.gauss(.05, .10)]); w /= np.linalg.norm(w); line.append(line[-1] + w * r * 1.6)
    f = curve(line, 3); t.tube(f, np.linspace(r, r * .78, len(f)) * (1 + .1 * np.sin(np.arange(len(f)) * 1.9)), s, 10)
    if left:
        for q in (-1, 1): v = np.cross(w, [g.gauss(0, 1), g.gauss(0, 1), .3]); v /= np.linalg.norm(v); branch(t, s, line[-1] - w * r * .5, w + v * q * g.uniform(.5, .9), r * .78, left - 1, g, turns)
    else: t.ball(tuple(line[-1]), r * .9, s, many=10)


def comb(t):
    c, i = mauve(), ice(); g = random.Random(4)
    def body(): t.tube(curve([(-6, 0, 1), (-3, 1.4, 1.1), (0, 1.8, 1.2), (3, 1.4, 1.1), (6, 0, 1)], 6), 1.0, c, 12); [branch(t, c, (x, 1.6 - abs(x) * .16, 1.2), (x * .10, 1, .1), .5, 1, g, 3) for x in (-4.4, -1.6, 1.4, 4.2)]
    t.melted(body, .16, 4, 7000, c); [t.tube(curve([(x, .8, 1), (x * .97, -3, .8), (x * .92, -7.4, .5)], 5), np.linspace(.42, .10, 11), i if k == 4 else c, 9) for k, x in enumerate(np.linspace(-5.2, 5.2, 7))]; t.ball((0, 2.4, 1.9), .5, P(), "pearl", 18); t.held = ("palm",)
M["oressas-comb"] = comb


def ice_letter(t):
    t.glass = "#c8ecfa"; i = ice()
    with t.moved(shift(0, 0, 13) @ turn("X", math.pi / 2 - .12)): t.plate([(-9, -12), (-2, -12.6), (8.6, -11.6), (9.4, 3), (8.4, 11.6), (1, 12.4), (-8.6, 11.8), (-9.6, 1)], 1.6, i, bevel=.25); g = random.Random(2); [t.tube([(x, y + .5 * math.sin(x * 3.1 + y) * abs(math.sin(x * 1.3)), .86) for x in np.linspace(-6.4, g.uniform(3.5, 6.4), 70)], .13, plain("#2c5878", .6), 5) for y in (7, 3.4, -.4, -4.2)]; [rod(t, (-6.4, -.6 + e, .9), (6, .2 - e, .9), .12, plain("#2c5878", .6), 5) for e in (-.5, .4)]
    lump(t, (0, 1.4, 1.6), 7.4, 4, old_ice(), (1.3, .8, .32), .25, 26, facets=7, smooth=22)
M["othrauns-letter"] = ice_letter


def two_crown(t):
    c, i, s = mauve(), ice(), si(); g = random.Random(7)
    for q, m in ((-1, c), (1, i)):
        x = q * 9.4; ring(t, 8.2, .7, s, (x, 0, 1), many=56, sides=9)
        for k in range(11):
            a = TAU * k / 11 + (0 if q < 0 else math.pi)
            if abs(math.cos(a) + q) < .35: continue
            if q < 0: branch(t, c, (x + 8.2 * math.cos(a), 8.2 * math.sin(a), 1.4), (math.cos(a) * .25, math.sin(a) * .25, 1), .62, 1, g, 3)
            else: gem(t, (x + 8.2 * math.cos(a), 8.2 * math.sin(a), 1.2), .9, g.uniform(4, 7.6), 5, i, way=(math.cos(a) * .2, math.sin(a) * .2, 1))
    t.ball((0, -5, 1.6), 1.1, P(), "pearl", 22); t.ball((0, 5, 1.6), 1.1, P(), "pearl", 22)
M["two-tailed-crown"] = two_crown
M["eye-of-the-leviathan"] = lambda t: (t.ball((0, 0, 9), 9, plain("#d8cfe6", .10, 0., "#b8a8d0"), many=54, squash=(1, .82, 1)), at(t, (0, -5.4, 9), lambda: (t.turned(curve([[.02, 3.2], [3, 2.8], [5.4, 1.4], [6.2, -.4]], 5), crystal("#4a2a8c", "#a070e0", .05), 48), at(t, (0, 0, 2.6), lambda: t.plate([(.9 * math.cos(a) * (1 - .3 * abs(math.sin(a))), 4.4 * math.sin(a)) for a in np.arange(30) / 30 * TAU], 1.3, plain("#040406", .04), bevel=.1)), [t.tube([(r * math.cos(a), r * math.sin(a), h) for r, h in ((1.4, 3.05), (3, 2.85), (5, 1.75))], .05, plain("#d8b8ff", .3), 4) for a in np.arange(26) / 26 * TAU]), (0, -1, 0)), t.turned(curve([[.05, 0], [7, 0], [7.6, .8], [6.6, 2.4], [.05, 2]], 4), blk(), 40))


def harp(t):
    b = bone(); s = si(); t.tube(curve([(-26, 0, 6), (-30, 0, 40), (-24, 0, 84), (-4, 0, 112), (16, 0, 106), (22, 0, 94)], 12), np.interp(np.arange(61), [0, 25, 60], [4.6, 3.6, 2.2]), b, 18); t.tube(curve([(-26, 0, 6), (0, 0, 10), (18, 0, 40), (24, 0, 94)], 12), np.linspace(6, 2.6, 37), b, 20); t.tube(curve([(22, 0, 94), (28, 0, 100), (32, 0, 95), (28, 0, 90)], 6), np.linspace(2.4, .8, 19), b, 12); A = curve([(-26, 0, 6), (0, 0, 10), (18, 0, 40), (24, 0, 94)], 12); B = curve([(-26, 0, 6), (-30, 0, 40), (-24, 0, 84), (-4, 0, 112), (16, 0, 106), (22, 0, 94)], 12)
    for k in range(19): a, c = A[int(3 + k * 1.6)], B[int(12 + k * 2.1)]; rod(t, tuple(a), tuple(c), .16, s, 5); t.ball(tuple(c + np.array([0, -2.6, 0])), .7, s, many=8)
    t.turned(curve([[.05, 0], [14, 0], [15, 1.6], [10, 4], [.05, 5]], 4), mauve(), 44)


M["flute-of-breath"] = lambda t: (t.tube([(x, 0, 1.2) for x in np.linspace(-19, 19, 30)], .95, si(), 20), [t.ball((x, -.3, 2.05), .42, plain("#0a0a0c", .9), many=12, squash=(1, 1, .3)) for x in (-15, -4, -.6, 2.8, 6.2, 9.6, 13)], ring(t, .62, .16, si(), (-15, -.3, 2.1), many=20, sides=6), [ring(t, 1.05, .22, mauve() if abs(x) > 12 else P(), (x, 0, 1.2), (1, 0, 0), 26, 8) for x in (-18.6, -11, -9.8, 18.6)], setattr(t, "held", ("bar", (15, 0, 1.2))))
# Loot
M["tide-coin"] = lambda t: ([at(t, (x, y, .3 + z), lambda k=k: t.turned(curve([[.35, .3], [.9, .42], [1.7, .2], [1.8, 0], [1.6, -.15], [.35, -.1], [.35, .3]], 3), shell("#c9a4c0", "#8a6090", "#ecdcea"), 30, bend=lambda r, z_, a, n: (r * (1 + .03 * math.cos(9 * a)), z_)), (.1 * (k % 3 - 1), .08, 1)) for k, (x, y, z) in enumerate(((0, 0, 0), (3, .8, 0), (-2.6, 1.6, 0), (1.2, -2.8, 0), (.6, .8, .5), (-1.4, -1.4, .4), (3.4, -2.2, 0)))], t.tube(curve([(-5, 3, .2), (-2.6, 1.6, .5), (0, 0, .6), (1.4, .9, 1.1), (3, .8, .6), (5.6, 2, .2)], 6), .07, cord(), 5))
M["glow-kelp"] = lambda t: (setattr(t, "glow", SEA), [(lambda C: (t.sheet([[tuple(p + np.array([-.3 * b * w, b * w, .10 * abs(b)])) for b in (-1, -.5, 0, .5, 1)] for p, w in zip(C, np.interp(np.arange(len(C)), [0, 6, len(C) - 1], [.3, 1.6, .1]))], kelp(), smooth=80), t.sheet([[tuple(p + np.array([-.3 * b * w, b * w, .10 * abs(b) - .05])) for b in (-1, -.5, 0, .5, 1)] for p, w in zip(C, np.interp(np.arange(len(C)), [0, 6, len(C) - 1], [.3, 1.6, .1]))], kelp(), smooth=80, flip=True), t.tube(C + np.array([0, 0, .12]), np.linspace(.22, .04, len(C)), kelp(), 7, "glow"), [t.ball(tuple(C[j] + np.array([.2, q, .25])), .42, kelp(), "glow", 12) for j, q in ((5, 1.0), (10, -1.0), (15, .8))]))(curve([(-9, y, .4), (-3, y + d, 1.0), (4, y - d, .5), (11, y + d * 1.6, .3)], 8)) for y, d in ((-2.4, .8), (0, -1), (2.6, 1.2))], setattr(t, "held", ("palm",)))
M["air-pearl"] = lambda t: (setattr(t, "glass", "#d8f2ff"), scallop(t, 3.4, shell("#dfe4ea", "#9ab0c4"), (0, 0, 0), 11, .3), heap(t, (0, 0, 1.1), 3.6, 3.2, 1.0, 11, lambda k, p, g: (t.ball(p, .62, si(), "glass", 18), t.ball((p[0] + .1, p[1], p[2] + .1), .2, plain("#ffffff", .1), many=8)), 3), setattr(t, "held", ("palm",)))
M["coral-key"] = lambda t: (key(t, redc(), "ring", 8, ((.1, .7), (.5, 1.0)), None, .34), (lambda g: [branch(t, redc(), (0, 1.4, .6), (q * .6, 1, .1), .34, 1, g, 3) for q in (-1, 1)])(random.Random(3)))
M["sea-biscuit"] = lambda t: ([at(t, (x, y, z), lambda: (t.turned(curve([[.05, 0], [3.6, 0], [3.9, .5], [3.6, 1.0], [.05, 1.1]], 4), grains("#b7ab92", "#d6ccb4", 3, .9), 40), [t.ball((1.7 * math.cos(a), 1.7 * math.sin(a), 1.08), .16, plain("#5a5040", .95), many=6, squash=(1, 1, .3)) for a in np.arange(6) / 6 * TAU]), n) for x, y, z, n in ((0, 0, 0, (0, 0, 1)), (.3, .2, 1.1, (.05, 0, 1)), (5.6, -3, 1.9, (.8, -.5, .55)))], setattr(t, "held", ("palm",)))
M["ice-needle"] = lambda t: (gem(t, (0, 0, .7), .5, 13, 5, ice(), way=(1, .06, .01)), t.tube([(-.6, 0, .7), (1.4, .1, .7)], .66, si(), 14), rope(t, curve([(-.8, 0, .7), (-3, 2, .3), (-1, 4, .3), (3, 3.6, .3)], 8), .14, cord()), setattr(t, "held", ("palm",)))
M["sailors-braid"] = lambda t: (rope(t, curve([(-9, 1, .7), (-3, -.8, .7), (3, .8, .7), (8, -.6, .7)], 10), .75, leather("#5a3a20", "#8a6038"), 3, 1.4), [ring(t, .82, .16, sacking("#2f4c6a", "#47708c"), (x, y, .7), (1, 0, 0), 20, 5) for x, y in ((-8.8, 1), (7.8, -.5))], t.tube(curve([(8, -.6, .7), (10, -.2, .5), (11.6, -1.4, .3)], 5), np.linspace(.7, .15, 11), leather("#5a3a20", "#8a6038"), 9), ring(t, 1.0, .2, old_gold(), (-1, 0, .8), (1, .1, 0), 26, 7), setattr(t, "held", ("palm",)))
M["squid-lantern"] = lambda t: (setattr(t, "glow", dict(color="#d8f6ff", edge="#2c62f0", bright=2.0)), setattr(t, "glass", "#cfe8f4"), bottle(t, curve([[4.6, 0], [5.4, .6], [5.4, 11], [3.2, 13], [3.0, 15]], 4), si(), .28, 44), at(t, (0, 0, 14.6), lambda: cork(t, (0, 0, 0), 2.8, 2.6, reefw())), ring(t, 3.2, .3, bronze(.7), (0, 0, 14.8), many=40, sides=7), t.ball((0, 0, 8.2), 2.0, si(), "glow", 22, (1, 1, 1.5)), [t.tube(curve([(.8 * math.cos(a), .8 * math.sin(a), 6), (2.4 * math.cos(a), 2.4 * math.sin(a), 4), (3.2 * math.cos(a + .6), 3.2 * math.sin(a + .6), 1.6 + math.sin(a * 3))], 5), np.linspace(.5, .1, 11), plain("#a86a9c", .15, 0., "#d8a0cc"), 8) for a in np.arange(7) / 7 * TAU], [t.ball((q * 1.3, -1.5, 7.2), .5, plain("#08080c", .05), many=12) for q in (-1, 1)], setattr(t, "held", ("palm",)))
M["pressure-stone"] = lambda t: (lump(t, (0, 0, 3), 4.6, 6, blk(), (1.2, 1, .66), .10, 40), t.tube([(5.55 * math.cos(a), 4.6 * math.sin(a), 3 + .5 * math.sin(2 * a)) for a in np.arange(50) / 50 * TAU], .2, crystal("#3a6ab0", "#8fc4f0"), 7, closed=True), setattr(t, "held", ("palm",)))


def fan(t):
    s, f = si(), fin("#4a6ab0", "#a4c4ec"); A = np.linspace(-1.05, 1.05, 10); [rod(t, (0, -7, 1), (15 * math.sin(a) * .98, -7 + 15 * math.cos(a), 1 + .3 * (k % 2)), .2, s, 6) for k, a in enumerate(A)]; D = np.linspace(-1.05, 1.05, 60); top = [[((4 + r * 10.6) * math.sin(a), -7 + (4 + r * 10.6) * math.cos(a) * (1 + .03 * math.cos(a * 26)), 1 + .45 * math.sin(a * 13.5) * (.3 + r)) for a in D] for r in np.linspace(0, 1, 8)]; t.sheet(top, f, smooth=60); t.sheet([[(x, y, z - .06) for x, y, z in r] for r in top], f, smooth=60, flip=True); t.ball((0, -7, 1), .7, P(), "pearl", 18); t.tube(curve([(0, -7.4, 1), (1.4, -10, .5), (.2, -13, .3)], 6), .2, cord(), 6); t.held = ("palm",)
M["trench-chart"] = lambda t: ([rope(t, curve([(-9 + k * 2.6, 8, .5), (-8.6 + k * 2.4 + math.sin(k), 0, .4), (-9 + k * 2.6 + math.cos(k * 2), -8, .5)], 9), .22, grass()) for k in range(8)], [rope(t, curve([(-10, 7 - k * 3.4, .7), (0, 7.4 - k * 3.4 + math.sin(k * 2), .6), (10.4, 6.6 - k * 3.4, .7)], 10), .22, grass()) for k in range(5)], [t.ball((x, y, .9), r, shell(c, "#8a6a70"), many=14, squash=(1, 1, .6)) for x, y, r, c in ((-6, 3.6, .8, "#e4d6bd"), (-1, .4, .6, "#c9a4c0"), (3.6, -3, .9, "#e4d6bd"), (6.4, 3.4, .5, "#d8dce4"), (-4, -5.6, .6, "#c9a4c0"))], t.ball((3.6, -3, 1.6), .4, redc(), many=10), setattr(t, "held", ("page",)))
M["sting-gland"] = lambda t: (setattr(t, "glow", dict(color="#e0f0ff", edge="#3a5cff", bright=1.0)), lump(t, (0, 0, 1.9), 2.2, 5, flesh("#2a4a9c", "#6a94e0", .10, "#142a6a"), (1.4, 1, .85), .10, 30), t.tube(curve([(2.8, 0, 1.9), (4.4, .6, 1.4), (6, -.2, .7)], 5), np.linspace(.6, .08, 11), flesh("#2a4a9c", "#6a94e0", .10, "#142a6a"), 10), t.ball((6.2, -.3, .5), .26, si(), "glow", 10), ring(t, .7, .12, cord(), (3.0, 0, 1.9), (1, .1, -.1), 18, 5), setattr(t, "held", ("palm",)))


def clam(t):
    s, i = shell("#a8a496", "#6d7470", "#d8d4c4", .5), P(); scallop(t, 26, s, (0, 0, 3), 9, .34, thick=.09)
    with t.moved(shift(0, -26, 12) @ turn("X", .62) @ shift(0, 26, 0) @ Matrix.Diagonal((1, 1, -1, 1))): scallop(t, 26, s, (0, 0, -12), 9, .34, thick=.09)
    t.ball((0, 0, 9), 15, flesh("#b0607a", "#e8a8b8", .12, "#8a2a4a"), many=36, squash=(1.1, 1, .3)); t.ball((4, 6, 14), 3, i, "pearl", 26)
M["false-floor-shell"] = clam
M["healing-water"] = lambda t: (vial(t, plain("#bfe4f4", .02, 0., "#e8faff"), dict(color="#eafcff", edge="#6cc4e8", bright=1.4), si(), 1.8, 10, si()), setattr(t, "glass", "#dff4ff"))
M["customs-coral"] = lambda t: ((lambda g: branch(t, redc(), (0, 0, 2.6), (0, .05, 1), 1.0, 3, g, 3))(random.Random(5)), t.turned(curve([[.05, 0], [3, 0], [3.3, .5], [1.9, 1.4], [1.5, 2.6], [1.3, 3.4], [.05, 3.4]], 4), si(), 40), setattr(t, "held", ("stem", 2)))
M["whale-memory"] = lambda t: (t.sheet([[((.8 + 4.4 * u + (1.0 + 2.2 * u) * math.cos(b)) * math.cos(u * 8.6), (.8 + 4.4 * u + (1.0 + 2.2 * u) * math.cos(b)) * math.sin(u * 8.6), 3.6 + (1.0 + 2.2 * u) * math.sin(b) * .95) for b in np.arange(20) / 20 * TAU] for u in np.linspace(0, 1, 60)], bone(), round_v=True, smooth=80), setattr(t, "held", ("palm",)))
M["breath-of-the-sea"] = lambda t: (setattr(t, "glass", "#d4f0ff"), setattr(t, "glow", dict(color="#f0fcff", edge="#7fd0f4", bright=1.2)), t.turned(curve([[.05, 12], [3, 11.6], [5.6, 9.4], [6.2, 6.6], [5.6, 5.4], [5.2, 6.4], [4.6, 8.6], [2.6, 10.6], [.05, 11]], 5), si(), 48, "glass", bend=lambda r, z, a, n: (r * (1 + .05 * math.cos(8 * a) * (z < 7.4)), z)), [t.tube(curve([(5.2 * math.cos(a), 5.2 * math.sin(a), 5.6), (5.8 * math.cos(a + .2), 5.8 * math.sin(a + .2), 3), (4.8 * math.cos(a + .1), 4.8 * math.sin(a + .1), .4)], 6), np.linspace(.18, .05, 13), si(), 6, "glow") for a in np.arange(12) / 12 * TAU], [t.tube(curve([(.8 * math.cos(a), .8 * math.sin(a), 10.6), (2 * math.cos(a), 2 * math.sin(a), 8), (1.2 * math.cos(a + 1), 1.2 * math.sin(a + 1), 5)], 6), np.linspace(.5, .15, 13), plain("#c8b0e0", .1, 0., "#ead8f8"), 8) for a in np.arange(4) / 4 * TAU], setattr(t, "held", ("palm",)))
M["living-hull"] = lambda t: ((lambda g: ([t.sheet([[(x, y, o + 3 * math.cos(x / 26) * (1 if o else 1) + .5 * math.sin(x * .3 + y * .2)) for y in np.linspace(-22, 22, 22)] for x in (np.linspace(-32, 32, 36) if o else np.linspace(32, -32, 36))], mauve(), smooth=70) for o in (0, 4)], [at(t, (g.uniform(-27, 27), g.uniform(-18, 18), 6.4), lambda q=g.uniform(1, 2.6): t.turned([[q, -.4], [q * .9, q * .3], [q * .55, q * .9], [q * .35, q * .3], [.01, q * .2]], coral("#cfd0bd", "#a8ad96"), 13)) for _ in range(22)], [branch(t, redc(), (x, y, 6), (0, 0, 1), 1.0, 1, g, 3) for x, y in ((-20, 8), (14, -9), (24, 12))], t.tube([(q * 32, y, 4.2 - .0) for q in (1,) for y in np.linspace(-22, 22, 12)], 2.1, mauve(), 9)))(random.Random(8)))
# Trade
M["red-coral"] = lambda t: ((lambda G: crate_of(t, 54, 38, 14, reefw(), bronze(.8), lambda k, p, g: branch(t, redc(), p, (g.gauss(0, 1), g.gauss(0, 1), .4), 1.1, 2, g, 3), 3, None, .5, 13))(0))
M["sea-grass-rope"] = lambda t: [at(t, (x, y, z), lambda: coil(t, 14, 1.6, grass(), 5)) for x, y, z in ((-15, 0, 0), (15, 3, 0), (0, 2, 15))]
M["trench-salt"] = lambda t: (sack(t, (0, 0, 0), 38, 32, grass(), 3, None, True), t.sheet([[(q * 15.6 * math.cos(a), q * 12.8 * math.sin(a), 22.4 + 6 * (1 - q) + .4 * math.sin(5 * a + 8 * q)) for a in np.arange(40) / 40 * TAU] for q in np.linspace(.02, 1, 14)], grains("#101114", "#3a3c42", 5, .3), round_v=True, flip=True), heap(t, (0, 0, 24), 24, 20, 5, 60, lambda k, p, g: gem(t, p, g.uniform(.5, 1.1), g.uniform(.8, 1.8), 4, crystal("#0c0d10", "#2c3036", .15), way=(g.gauss(0, 1), g.gauss(0, 1), 1)), 4))
M["mother-of-ice"] = lambda t: ([at(t, (x, y, z), lambda k=k: lump(t, (0, 0, 9), 12, k + 2, old_ice(), (1.35, .85, .72), .03, 40, facets=8, smooth=18)) for k, (x, y, z) in enumerate(((-17, 0, 0), (17, 3, 0), (0, 1, 10.5)))], [box(t, (0, y, -2), (70, 5, 2), reefw(), .4) for y in (-7, 7)])
M["fin-silk"] = lambda t: [at(t, (0, y, z), lambda c=c: roll(t, 72, 8, fin(*c), si())) for y, z, c in ((-9, 0, ("#5a4a94", "#a898d8")), (9, 0, ("#2f5a94", "#8ab8e0")), (0, 14.4, ("#8a5a94", "#d8a8d4")))]
M["sponges"] = lambda t: (sack(t, (0, 0, 0), 44, 30, rope_net := grass(), 5, None, True), heap(t, (0, 0, 20), 34, 28, 14, 16, lambda k, p, g: lump(t, p, g.uniform(4.6, 7), k, _sponge(), (1.1, 1, .85), .2, 24), 3))
def _sponge(): s = Stuff("sponge"); h = s.step(s.cells(2.2), .1, .4); c = s.mix(s.noise(1), "#c9a04a", "#e8c878"); c = s.mix(s.sum("MULTIPLY", s.sum("SUBTRACT", 1., h), .8), c, "#5a3f16"); return s.done(c, .95, 0., h, .3)
M["pickled-anemone"] = lambda t: crate_of(t, 50, 36, 14, reefw(), bronze(.8), lambda k, p, g: None, 3, None, .2, 0) or [at(t, (-15 + (k % 3) * 15, -8.6 + (k // 3) * 17, 2), lambda k=k: (setattr(t, "glass", "#e4f4e8"), bottle(t, curve([[5.4, 0], [6.2, .8], [6.2, 14], [4.8, 16], [4.8, 18]], 4), si(), .3, 36), t.turned([[.05, 17.4], [5.4, 17.4], [5.4, 20], [.05, 20.2]], bronze(.8), 32, smooth=30), [(lambda x, y, z: (t.ball((x, y, z), 1.3, plain("#d8708c", .2, 0., "#f0a8b8"), many=14), [t.tube(curve([(x, y, z + .8), (x + .9 * math.cos(a), y + .9 * math.sin(a), z + 1.8), (x + 1.5 * math.cos(a), y + 1.5 * math.sin(a), z + 2.4)], 3), np.linspace(.26, .10, 7), plain("#f0a8b8", .2, 0., "#f8d0d8"), 6) for a in np.arange(6) / 6 * TAU]))(2.6 * math.cos(b), 2.6 * math.sin(b), 2 + h) for b, h in ((0, 0), (2.1, 3.4), (4.2, 6.8), (1, 9.4))])) for k in range(6)]
M["sand-dollars"] = lambda t: crate_of(t, 48, 34, 12, reefw(), bronze(.8), lambda k, p, g: at(t, p, lambda: (t.turned(curve([[.05, .9], [2.6, .7], [3.9, .2], [3.8, 0], [.05, .1]], 3), shell("#e8e0cc", "#cbbf9f", "#faf6ea", .7, 1), 26), [t.tube(curve([(.3 * math.cos(a), .3 * math.sin(a), .95), (1.6 * math.cos(a - .16), 1.6 * math.sin(a - .16), .9), (2.4 * math.cos(a), 2.4 * math.sin(a), .8), (1.6 * math.cos(a + .16), 1.6 * math.sin(a + .16), .9)], 3, True), .10, plain("#8a7a5c", .9), 4, closed=True) for a in np.arange(5) / 5 * TAU]), (g.gauss(0, .4), g.gauss(0, .4), 1)), 2, None, .5, 40)
M["ambergris"] = lambda t: case(t, 34, 26, 12, reefw(), bronze(.7), cloth("#2a3a5c", "#3c5078"), lambda z: heap(t, (0, 0, z + 1), 25, 17, 5, 13, lambda k, p, g: lump(t, p, g.uniform(3, 5), k, rock("#8f8a80", "#c8c2b4", "#5a554c", .8), (1.1, 1, .8), .28, 26), 4))


def tank(t):
    t.glass = "#cfeaf4"; b = bronze(.6)
    for x, y in ((-17, 0), (17, 0)):
        with t.moved(shift(x, y, 0)):
            box(t, (0, 0, 0), (30, 24, 4), reefw(), .5); box(t, (0, 0, 4), (27, 21, 24), si(), .5, "glass"); [box(t, (q * 13.4, p * 10.4, 4), (1.4, 1.4, 25), b, .2) for q in (-1, 1) for p in (-1, 1)]; [box(t, (0, p * 10.4, 28), (28, 1.6, 1.6), b, .2) for p in (-1, 1)]; [box(t, (q * 13.4, 0, 28), (1.6, 22, 1.6), b, .2) for q in (-1, 1)]; box(t, (0, 0, 4), (26, 20, 2.6), grains("#d8ccae", "#f0e6cc", 6), .4); g = random.Random(int(x) + 40); [branch(t, coral(*c), (u, v, 6), (0, 0, 1), 1.0, 2, g, 3) for u, v, c in ((-7, 2, ("#d06a5c", "#a83a34")), (0, -3, ("#c88ab4", "#9a5a8c")), (7, 3, ("#e0b45c", "#b8843a")))]
            for u, v, z, a in ((-3, -6, 18, .3), (6, -4, 14, 2.8)): at(t, (u, v, z), lambda: (t.ball((0, 0, 0), 1.7, plain("#e88a2a", .25, 0., "#f4b45c"), many=16, squash=(1.5, .5, 1)), t.sheet([[(-2.3, 0, -.2), (-2.3, 0, .2)], [(-4, 0, -1.4), (-4, 0, 1.4)]], plain("#f4b45c", .3)), t.sheet([[(-2.3, .05, .2), (-2.3, .05, -.2)], [(-4, .05, 1.4), (-4, .05, -1.4)]], plain("#f4b45c", .3)), t.ball((1.7, -.6, .4), .22, plain("#050505", .1), many=8)), (0, 0, 1), a)
M["bubble-glass"] = lambda t: (setattr(t, "glass", "#a8dcec"), case_ := crate(t, 48, 34, 9, reefw(), bronze(.7), 2, .4), [at(t, (-14 + (k % 3) * 14, -8 + (k // 3) * 16, 2), lambda k=k: (bottle(t, curve([[2.4, 0], [5.6, 4], [6.2, 9], [4.4, 14], [2.0, 17], [2.2, 20]], 4), si(), .5, 36), [t.ball((3.4 * math.cos(b * 2.4), 3.4 * math.sin(b * 2.4), 3 + b * .9), .3 + .1 * (b % 3), si(), "glass", 10) for b in range(10)])) for k in range(6)], _hay(t, 42, 28, 2, _reed(), 80, 3, 3))
def _reed(): return wood("#8f9a6a", "#b8c08a", 0, 2.)
M["sea-chests"] = lambda t: (case(t, 52, 34, 26, wood("#3a332a", "#5f5444"), bronze(1.), None), (lambda g: [at(t, (g.uniform(-24, 24), -17.4, g.uniform(3, 24)), lambda q=g.uniform(.7, 1.6): t.turned([[q, -.1], [q * .9, q * .4], [q * .5, q], [q * .3, q * .3], [.01, q * .2]], coral("#cfd0bd", "#a8ad96"), 12), (0, -1, .1)) for _ in range(12)])(random.Random(2)), [branch(t, mauve(), (x, -16, 0), (0, -.4, 1), .9, 1, random.Random(4), 3) for x in (-20, 14)], t.tube(curve([(-27, -10, 29), (-10, -18, 30), (8, -18, 32), (27, -12, 27)], 8), .9, kelp(), 7, flat=.3))
M["pearl-buttons"] = lambda t: ([at(t, (-15 + (k % 3) * 15, -8 + (k // 3) * 16, 0), lambda k=k: (pot(t, [[6, 0], [6.6, 1], [6.8, 8]], reefw(), 32, thick=.5), heap(t, (0, 0, 6), 11, 11, 2.4, 44, lambda j, p, g: at(t, p, lambda: (t.turned([[.05, 0], [.9, 0], [1.0, .16], [.85, .3], [.05, .2]], P(), 14, "pearl"),), (g.gauss(0, .5), g.gauss(0, .5), 1)), k + 1))) for k in range(6)])
M["sleep-jelly"] = lambda t: case(t, 34, 24, 8, si(), P(), fin("#2a3a6c", "#4a62a4"), lambda z: [at(t, (-11 + (k % 4) * 7.4, -5 + (k // 4) * 10, z), lambda: (t.turned(curve([[.05, 1.9], [1.8, 1.6], [2.9, .6], [3.0, 0], [.05, 0]], 4), plain("#a8b8f0", .04, 0., "#dce4ff"), 28), t.ball((0, 0, 1.2), .9, plain("#6a7ad8", .1), many=12))) for k in range(8)])


def dynamo(t):
    b, s = bronze(.5), shell("#d8dce0", "#8aa4b4"); t.turned(curve([[.05, 0], [16, 0], [17, 1.4], [13, 3], [.05, 3]], 4), blk(), 44)
    with t.moved(shift(0, 0, 21) @ turn("X", math.pi / 2)): t.turned(curve([[14.4, -8], [17.4, -5], [18, 0], [17, 6], [13.6, 9], [13, 8.6], [15.8, 5], [16.6, 0], [15.8, -5], [14.4, -8]], 4), s, 56, bend=lambda r, z, a, n: (r * (1 + .025 * math.cos(16 * a)), z)); t.turned(curve([[.05, 5], [2, 4.4], [3, 2], [3, -4], [.05, -5]], 4), b, 30); [t.sheet([[(r * math.cos(a + .05 * r * (1 + .0) + v * .25), r * math.sin(a + .05 * r + v * .25), v * 4) for v in np.linspace(-1, 1, 5)] for r in np.linspace(2.6, 14.6, 9)] + [[(r * math.cos(a + .05 * r + v * .25 + .03), r * math.sin(a + .05 * r + v * .25 + .03), v * 4) for v in np.linspace(-1, 1, 5)] for r in np.linspace(14.6, 2.6, 9)], b, smooth=50) for a in np.arange(7) / 7 * TAU]
    [t.tube(curve([(q * 12, 0, 2), (q * 17, 0, 6), (q * 17.6, 0, 14)], 5), 1.3, b, 9) for q in (-1, 1)]; t.tube(curve([(0, 12, 3), (6, 22, 4), (18, 24, 1)], 7), .8, rubber(), 8)
M["tidal-dynamos"] = dynamo
M["kelp-paper"] = lambda t: [at(t, (x, 0, 0), lambda k=k: (slabs(t, 26, 34, .45, paper("#8f9c6a", "#b8c28e"), 26, None, k + 1, gap=.3, rot=.012), t.tube(curve([(0, -17.6, 0), (0, -17.8, 6), (0, -17, 12.6), (0, 0, 13), (0, 17, 12.6), (0, 17.6, 0)], 4), .4, cord(), 5))) for k, x in enumerate((-15, 15))]
M["sea-honey"] = lambda t: crate_of(t, 46, 32, 12, reefw(), bronze(.7), lambda k, p, g: None, 2, _reed(), .3, 0) or [at(t, (-14 + (k % 3) * 14, -7.4 + (k // 3) * 15, 3.6), lambda: (setattr(t, "glass", "#fff6d8"), bottle(t, curve([[4.2, 0], [5.4, 1.6], [5.6, 7], [3.6, 11], [3.6, 13]], 4), si(), .3, 34), t.turned(curve([[.02, .5], [4.9, 1.8], [5.0, 7], [.02, 7.2]], 3), plain("#f4d478", .03, 0., "#fff0b8"), 28), t.turned([[.05, 12.6], [3.9, 12.6], [3.9, 14.6], [.05, 15]], shell(), 26))) for k in range(6)]
M["anchor-stones"] = lambda t: (box(t, (0, 0, 0), (60, 42, 4), reefw(), .5), [at(t, (x, y, z), lambda k=k: (lump(t, (0, 0, 7.4), 10, k + 2, blk(), (1.1, 1, .72), .05, 36), rope(t, [(11.4 * math.cos(a), 1.5 * math.sin(3 * a), 7.4 + 7.8 * math.sin(a)) for a in np.linspace(0, TAU, 50)], .6, grass()))) for k, (x, y, z) in enumerate(((-17, -8, 4), (10, -9, 4), (-6, 11, 4), (18, 10, 4), (1, 0, 17)))])
# Explorer's things
M["gill-scarf"] = lambda t: ([(lambda C: (t.sheet([[tuple(p + np.array([0, b * 2.6 * (1 + .25 * math.sin(j * .9 + b * 3)), .35 * math.sin(j * .8 + b * 5) + abs(b) * .3])) for b in np.linspace(-1, 1, 9)] for j, p in enumerate(C)], fin("#5a4a94", "#b0a0e0"), smooth=80), t.sheet([[tuple(p + np.array([0, b * 2.6 * (1 + .25 * math.sin(j * .9 + b * 3)), .35 * math.sin(j * .8 + b * 5) + abs(b) * .3 - .1])) for b in np.linspace(-1, 1, 9)] for j, p in enumerate(C)], fin("#5a4a94", "#b0a0e0"), smooth=80, flip=True)))(curve([(-17, y, .8), (-6, y + 2, 1.6), (5, y - 1.6, 1.4), (17, y + 1, .8)], 11)) for y in (-2.4, 2.4)], [t.tube(curve([(x, -4.6, 1.8), (x + .6, 0, 2.5), (x, 4.6, 1.8)], 5), .22, flesh("#b0405a", "#e07a90", .15), 7) for x in np.linspace(-6, 6, 7)], [t.ball((x, 0, 2.4), .7, P(), "pearl", 16) for x in (-9, 9)], setattr(t, "held", ("bar", (-14, 0, 1))))


def tail(t):
    s = scales("#3a4a8c", "#7a90d0", 1.7, .22); f = fin("#4a5aa8", "#b4c4f4"); C = curve([(-34, 0, 9), (-20, 0, 8.4), (0, 1, 7), (18, -1, 5), (32, 1, 3.4)], 10); t.tube(C, np.interp(np.arange(41), [0, 8, 24, 40], [8.4, 8.8, 6, 2.2]), s, 30, ends=False); ring(t, 8.3, .8, si(), (-34, 0, 9), (1, 0, .05), 48, 8); [ring(t, 8.9, .35, si(), (x, 0, 8.7), (1, 0, .04), 48, 6) for x in (-30, -27)]
    for q in (-1, 1): top = [[(30 + u * 24, q * (1 + u * 20 * v) + 1, 3.2 + 1.2 * math.sin(v * 7 + u * 3) * u) for v in np.linspace(.02, 1 - .25 * u, 12)] for u in np.linspace(0, 1, 14)]; t.sheet(top, f, smooth=80, flip=q > 0); t.sheet([[(x, y, z - .16) for x, y, z in r] for r in top], f, smooth=80, flip=q < 0)
    top = [[(-6 + u * 16 + v * 4, 1, 13.4 - u * 5 + v * 7 * math.sin(math.pi * u)) for v in (0, .5, 1)] for u in np.linspace(0, 1, 12)]; t.sheet(top, f, smooth=80); t.sheet([[(x, y + .2, z) for x, y, z in r] for r in top], f, smooth=80, flip=True)
M["swim-tail"] = tail
M["sonar-shell"] = lambda t: (at(t, (0, 0, 3.6), lambda: conch(t, shell("#c4d4dc", "#7a94a8", "#eef4f6"), 12, .36, 5, 0, 1.2)), t.turned([[.05, 0], [3.4, 0], [3.6, .4], [3.2, 1], [.05, 1]], bronze(.6), 34), at(t, (0, -2.6, .9), lambda: t.turned([[.05, 0], [.9, 0], [.9, .4], [.05, .5]], redc(), 18)), setattr(t, "held", ("palm",)))
M["reef-chart"] = lambda t: sheet_map(t, 24, 18, leather("#6c7f92", "#8b9db0"), [(plain("#f0ead8", .8), .08, [(x, .55 - .16 * k + .05 * math.sin(x * 8 + k)) for x in np.linspace(-.9, .9, 40)], False) for k in range(3)] + [(plain("#e0463a", .7), .13, [(x, -.05 + .03 * math.sin(x * 10)) for x in np.linspace(-.94, .94, 40)], False)] + [(plain("#0e1420", .8), .08, land(-.4, -.55, .22, 4), True), (plain("#0e1420", .8), .08, land(.45, -.5, .26, 6), True)], .6, 3)
M["coral-saw"] = lambda t: (setattr(t, "glass", "#d4eef8"), flask(t, 3.6, 12, si(), reefw(), None, "glass", None), t.ball((0, 0, 4.4), .9, metal("#8a9aa8", "#c4d0d8", "#ffffff", "#20303c", "#5a6a74", .1, .2), many=16, squash=(2.0, .5, .9)), t.tube(curve([(1.6, 0, 4.4), (2.4, 0, 4.4), (3.0, 0, 4.3)], 3), np.linspace(.4, .1, 7), silver(), 8), setattr(t, "held", ("palm",)))
M["fish-bread"] = lambda t: ([at(t, (0, y, z), lambda k=k: t.sheet([[(x, v * (2.6 * math.sin(math.pi * min(1, (x + 9.4) / 15.4)) ** .7 + (max(0, x - 5) * .8)), .3 + .12 * math.sin(x * 2 + v * 3) + o) for v in np.linspace(-1, 1, 9)] for x in (np.linspace(-9, 9, 26))], scales("#9a8a6a", "#d4c49c", 3.4, .35), smooth=70, flip=o == 0), (0, 0, 1), a) for k, (y, z, a) in enumerate(((-3, 0, .1), (0, .5, -.12), (3, 1, .15))) for o in (0, .3)], rope(t, [(4.6, 5 * math.cos(a), .9 + 1.3 * math.sin(a)) for a in np.linspace(0, TAU, 40)], .22, grass()), setattr(t, "held", ("palm",)))


# --- Made their own way ------------------------------------------------------------------------------------------------------------------------------------------------
DEEP = dict(color="#d0f8ff", edge="#1a7aff", bright=2.4)
swim = lambda: plain("#b0f0ff", .15)
def fin_of(t, P, Q, s=None, thick=.2, n=8, ruffle=.0):
    """A fin with ribs between two lines."""
    P, Q = curve(P, 6), curve(Q, 6); G = [[tuple(p + (q - p) * v + np.array([0, 0, ruffle * v * math.sin(k * 1.1)])) for v in np.linspace(0, 1, 9)] for k, (p, q) in enumerate(zip(P, Q))]; t.sheet(ways.solid(G, thick), (s or (lambda: abyss("#1a3f9a", "#9a5cc0")))(), round_v=True, smooth=80); [t.tube(G[int(k)], np.linspace(thick * 1.3, thick * .35, 9), deepskin("#2a2466", "#8a5aa8"), 6) for k in np.linspace(0, len(G) - 1, n)]


def salt_light(t):
    """Salt that grew into a twist, and a flame that somebody painted on glass."""
    t.glow = dict(color="#fff0c8", edge="#ff9c30", bright=1.6); t.glass = way.glass; s = crystal("#e6eef0", "#ffffff", .25); t.sheet([[((2.5 - 1.1 * u) * (1 + .22 * math.cos(3 * a + u * 7)) * math.cos(a), (2.5 - 1.1 * u) * (1 + .22 * math.cos(3 * a + u * 7)) * math.sin(a), 1 + 14 * u) for a in np.arange(42) / 42 * TAU] for u in np.linspace(0, 1, 30)] + [[(0, 0, 15.4)] * 42], s, round_v=True, smooth=60); g = random.Random(4); [gem(t, (2.6 * math.cos(a), 2.6 * math.sin(a), .6), .7, g.uniform(1.4, 3.6), 5, s, way=(math.cos(a), math.sin(a), g.uniform(.2, .9))) for a in np.arange(11) / 11 * TAU]
    t.ball((0, 0, 18.6), 3.4, plain("#eee", .03), "glass", 38); t.turned(curve([[.05, 16.2], [.95, 17.6], [.6, 19.4], [.05, 21]], 6), plain("#ffd890", .2), 22, "glow"); [t.tube(curve([(1.6 * math.cos(a), 1.6 * math.sin(a), 13), (3.4 * math.cos(a + .4), 3.4 * math.sin(a + .4), 16.4), (2.9 * math.cos(a + .8), 2.9 * math.sin(a + .8), 20)], 6), np.linspace(.4, .1, 13), deepskin(), 8) for a in np.arange(3) / 3 * TAU]; t.held = ("stem", 8)
M["candle-of-salt"] = salt_light


def hit_once(t):
    """The skin of something from the trench over the bone of something else; one dent in the middle."""
    N = 11; f = lambda a: 1 + .035 * math.cos(N * a); t.sheet([[(r * f(a) * math.cos(a), r * f(a) * math.sin(a), z) for a in np.arange(110) / 110 * TAU] for r, z in curve([(15, 0, 0), (17, 2, 0), (23, 11, 0), (25.4, 20, 0), (24.6, 23, 0)], 6)[:, :2]], deepskin(), round_v=True, smooth=80); t.sheet([[(q * 24.6 * f(a) * math.cos(a), q * 24.6 * f(a) * math.sin(a), 23 - 2.8 * math.exp(-(q / .16) ** 2)) for a in np.arange(110) / 110 * TAU] for q in np.linspace(.01, 1, 26)], abyss("#0e1c4c", "#2a3a7a"), round_v=True, flip=True, smooth=85); t.glow = DEEP
    [t.tube(curve([(24.4 * math.cos(a), 24.4 * math.sin(a), 24.4), (27.4 * math.cos(a), 27.4 * math.sin(a), 20), (22.6 * math.cos(a), 22.6 * math.sin(a), 8), (18 * math.cos(a), 18 * math.sin(a), 0)], 6), np.interp(np.arange(19), [0, 6, 18], [1.0, 1.3, .5]), bone(), 9) for a in np.arange(N) / N * TAU]; ring(t, 24.6, .7, bone(), (0, 0, 23.4), many=80, sides=9); [t.ball((25.4 * math.cos(a), 25.4 * math.sin(a), 15), .8, swim(), "glow", 10) for a in (np.arange(N) + .5) / N * TAU]; [t.tube([((4 + k * 5) * math.cos(a), (4 + k * 5) * math.sin(a), 23.05 - 2.8 * math.exp(-((4 + k * 5) / 24.6 / .16) ** 2)) for a in np.arange(60) / 60 * TAU], .12, swim(), 5, "glow", closed=True) for k in range(1, 4)]; t.held = None
M["drum-of-the-deep"] = hit_once


def one_rib(t):
    """Two ribs of one whale that never stopped leaning on each other; the current goes through what hangs between them."""
    b = bone(); A = curve([(-10, 0, 0), (-30, 0, 30), (-31, 0, 74), (-14, 0, 108), (14, 4, 122)], 12); B = curve([(12, 0, 0), (26, 0, 26), (25, 0, 60), (10, 0, 90), (-20, -4, 116)], 12); t.tube(A, np.interp(np.arange(len(A)), [0, 14, len(A) - 1], [3.2, 4.4, .6]), b, 18); t.tube(B, np.interp(np.arange(len(B)), [0, 14, len(B) - 1], [3.0, 3.8, .5]), b, 18)
    for k in range(17): p, q = A[5 + k * 2 - k // 6], B[4 + k * 2 - k // 6]; t.tube([tuple(p), tuple(q)], .16, si(), 5); t.ball(tuple(p + (q - p) * (.3 + .4 * ((k * 7) % 5) / 4)), .8, P(), "pearl", 10)
    [t.tube(curve([(x, 0, 2.6), (x * 1.3, y * .5, 2), (x * 1.7, y, 0)], 5), np.linspace(2.6, 1.0, 11), mauve(), 10) for x in (-10, 12) for y in (-13, 13)]; lump(t, (1, 0, 3), 9, 4, mauve(), (1.5, .8, .4), .25, 28); fin_of(t, [(-31.5, 0, 40), (-34, 0, 62), (-29, 0, 84)], [(-42, 0, 44), (-46, 0, 72), (-34, 0, 96)], None, .5, 8, .8); t.held = None
M["harp-of-whalebone"] = one_rib


def first_lamp(t): way.lantern(t, r=4.6, h=14)
M["lamp-of-the-first-diver"] = first_lamp


def reef_light(t):
    t.glow = DEEP; t.glass = way.glass; g = random.Random(6); t.turned(curve([[.05, .6], [4.4, 1.2], [6.4, 5.6], [5.6, 10.6], [3.4, 13.4]], 7), plain("#eee", .03), 48, "glass"); lump(t, (0, 0, 1.8), 3.8, 2, mauve(), (1.1, 1.1, .4), .3, 22); [branch(t, swim() if k % 2 else mauve(), (1.6 * math.cos(k * 1.3), 1.6 * math.sin(k * 1.3), 2.2), (.4 * math.cos(k * 1.3), .4 * math.sin(k * 1.3), 1), .55, 1, g, 4) for k in range(5) if k % 2 == 0]; [t.tube(curve([(1.4 * math.cos(b), 1.4 * math.sin(b), 2.4), (2.4 * math.cos(b + .4), 2.4 * math.sin(b + .4), 6), (1.6 * math.cos(b + .7), 1.6 * math.sin(b + .7), 9.6)], 6), np.linspace(.55, .28, 13), swim(), 9, "glow") for b in np.arange(4) / 4 * TAU + .5]
    way.fins(t, 13, 13, 7, 5, .7); t.turned(curve([[3.2, 13], [3.8, 13.8], [2.4, 15.4], [.05, 15.8]], 5), deepskin(), 34); t.tube(curve([(-2.6, 0, 14.6), (-4.6, 0, 18), (0, .8, 21), (4.8, 0, 18.4), (2.6, 0, 14.6)], 8), np.linspace(.5, .3, 33), deepskin(), 9); t.held = ("bar", (0, .8, 21))
M["reef-lamp"] = reef_light


def shoal(t):
    t.glow = DEEP; t.glass = way.glass; g = random.Random(5); t.turned(curve([[.05, 3], [14, 5], [20, 15], [18, 27], [9, 35], [7, 36]], 8), plain("#eee", .03), 58, "glass"); way.fins(t, 40, 40, 18, 7, .6); t.turned(curve([[.05, 1], [9, 1], [13, 4.6], [12, 6], [.05, 6.4]], 5), deepskin(), 44); ring(t, 7.4, .9, deepskin(), (0, 0, 36), many=40, sides=9)
    for k in range(16): a, r, z = g.uniform(0, TAU), 11 * math.sqrt(g.random()), g.uniform(11, 27); lit_ = k % 5 == 0; at(t, (r * math.cos(a), r * math.sin(a), z), lambda lit_=lit_: (t.ball((0, 0, 0), 1.7, swim() if lit_ else abyss("#1a3f9a", "#6a5ac0"), "glow" if lit_ else "solid", 12, (1.7, .5, 1)), t.add([(-2.3, .2, 0), (-2.3, -.2, 0), (-5, 0, 1.9), (-4.2, 0, 0), (-5, 0, -1.9)], [(0, 2, 3), (0, 3, 4), (1, 3, 2), (1, 4, 3), (0, 1, 2), (0, 4, 1)], abyss("#1a3f9a", "#9a5cc0"), "solid", 20)), (0, 0, 1), a + 1.7)
    t.held = None
M["lantern-fish"] = shoal


def cuttings(t):
    t.glass = way.glass; t.glow = DEEP; g = random.Random(3)
    for x, y, r in ((-17, 4, 13), (14, 7, 11.4), (3, -16, 9.6)):
        with t.moved(shift(x, y, 0)): t.ball((0, 0, r * 1.04), r, plain("#eee", .03), "glass", 46); way.fins(t, 2.04 * r, 2.04 * r, r * .9, 5, .55); lump(t, (0, 0, r * .40), r * .62, int(r), grains("#cbb890", "#e8dcba", 9, .9), (1, 1, .3), .1, 22); [branch(t, c(), (u * r, v * r, r * .46), (u * .6, v * .6, 1), r * .052, 1, g, 3) for c, u, v in ((redc, -.22, .1), (mauve, .24, .16), (redc, .06, -.26))]; at(t, (r * .3, -r * .3, r * 1.3), lambda: (t.ball((0, 0, 0), r * .12, plain("#e88a2a", .25, 0., "#f4b45c"), many=14, squash=(1.6, .5, 1)), t.sheet(ways.solid([[(-r * .17 - r * .16 * u, 0, (v - .5) * r * (.04 + .26 * u)) for v in np.linspace(0, 1, 4)] for u in np.linspace(0, 1, 4)], .15), plain("#f4b45c", .3), round_v=True)), (0, 0, 1), x)
    t.held = None
M["tank-corals"] = cuttings


def ice_gift(t):
    """Two halves of ice grown shut like a shell, and something behind it."""
    t.glow = dict(color="#eefaff", edge="#7fc4e8", bright=1.4); i = ice(); f = lambda a: 1 + .06 * math.cos(9 * a)
    for q, z in ((-1, 6.6), (1, 7.2)): t.sheet([[(10.4 * c * f(a) * math.cos(a), 8.6 * c * f(a) * math.sin(a), z + q * 6.4 * math.sqrt(max(0, 1 - c ** 2.4))) for a in np.arange(90) / 90 * TAU] for c in np.linspace(.02, 1, 18)], i, round_v=True, flip=q > 0, smooth=40)
    t.tube([(10.5 * f(a) * math.cos(a), 8.7 * f(a) * math.sin(a), 6.9) for a in np.arange(90) / 90 * TAU], .26, plain("#c8f0ff", .1), 7, "glow", closed=True); g = random.Random(8); [gem(t, (9.4 * math.cos(a), 7.8 * math.sin(a), 3), .8, g.uniform(2, 4.4), 5, i, way=(math.cos(a), math.sin(a), -.35)) for a in np.arange(9) / 9 * TAU]; [t.tube(curve([(-10.4, y, 7), (-12.4, y * .5, 9), (-10.4, y * .2, 9.6)], 5), .4, si(), 8) for y in (-3, 3)]; t.held = None
M["sisters-gift"] = ice_gift


def guards_ring(t): t.sheet([[((1.06 + .30 * math.cos(b)) * math.cos(a), 1.5 + (1.06 + .30 * math.cos(b)) * math.sin(a), .62 * math.sin(b)) for b in np.arange(18) / 18 * TAU] for a in np.linspace(0, TAU, 60)], old_ice(), round_v=True, smooth=80); t.tube([((1.42 + .10 * math.sin(a * 5)) * math.cos(a), 1.5 + (1.42 + .10 * math.sin(a * 5)) * math.sin(a), .34 * math.sin(a * 5)) for a in np.arange(100) / 100 * TAU], .11, si(), 8, closed=True); t.tube([((1.42 + .10 * math.sin(a * 5 + 3.14)) * math.cos(a), 1.5 + (1.42 + .10 * math.sin(a * 5 + 3.14)) * math.sin(a), -.34 * math.sin(a * 5)) for a in np.arange(100) / 100 * TAU], .11, si(), 8, closed=True); [gem(t, (x, 2.9, 0), .20, h, 5, ice(), way=(x * .8, 1, 0)) for x, h in ((-.36, .8), (0, 1.3), (.36, .9))]; t.held = ("palm",)
M["frost-ring"] = guards_ring


def fan(t):
    """One fin of something large and polite, folded out on its own ribs."""
    A = np.linspace(-1.2, 1.2, 14); fin_of(t, [(2.2 * math.sin(a), -7 + 2.2 * math.cos(a), 1) for a in A], [((15 + 1.6 * math.sin(a * 5)) * math.sin(a), -7 + (15 + 1.6 * math.sin(a * 5)) * math.cos(a), 1.6) for a in A], None, .12, 12, .7); t.tube(curve([(0, -5, 1), (0, -8, 1.1), (.6, -11, .9), (-.6, -13, .6)], 7), np.linspace(.95, .25, 22), deepskin(), 10); t.ball((0, -5.4, 1.6), .7, P(), "pearl", 16); t.held = ("bar", (0, -9, 1))
M["envoys-fan"] = fan


def resin(t): way.tub(t, 14, 14, 11, .74); t.turned(curve([[.05, 8.6], [5.4, 8.2]], 2), wax("#8f8468", "#b3a888"), 40); at(t, (1, 0, 7), lambda: t.tube(curve([(0, 0, 0), (.6, 0, 6), (0, 0, 11)], 5), np.linspace(.5, .9, 11), bone(), 9), (.3, -.2, 1)); [at(t, (6.6 * math.cos(a), 6.6 * math.sin(a), z), lambda q=q: t.turned([[q, -.1], [q * .9, q * .4], [q * .5, q], [q * .3, q * .3], [.01, q * .2]], coral("#cfd0bd", "#a8ad96"), 12), (math.cos(a), math.sin(a), .1)) for a, z, q in ((-1.2, 5, .9), (-1.6, 6.4, .6), (-.8, 6.6, .7), (-1.4, 7.6, .5), (.4, 5.6, .8))]; t.held = ("stem", 5)
M["barnacle-resin"] = resin
def patches(t): t.glow = DEEP; way.tub(t, 14, 12, 5, .5); [t.sheet(ways.solid([[(4.4 * u + .3 * k, 3.4 * v, 3.0 + k * .8 + .3 * math.cos(u * 3 + k)) for v in np.linspace(-1, 1, 9)] for u in np.linspace(-1, 1, 11)], .5), plain("#bfe6f4", .05, 0., "#e8faff"), round_v=True, smooth=80) for k in range(4)]; t.held = ("palm",)
M["jelly-bandage"] = patches


def hides(t): [at(t, (0, 0, k * 4.6), lambda k=k: folded(t, 54 - k, 38, 4.5, deepskin(("#2f4a6a", "#3a4a8a", "#24385c")[k % 3], ("#7a94b8", "#8a7ac0", "#5a7aa4")[k % 3], 3.4, "#a0c8e8", .3), 2, k + 5)) for k in range(5)]; fin_of(t, [(-20, -19, 23.4), (-6, -19.4, 23.6), (10, -19, 23.4)], [(-23, -29, 14), (-6, -32, 12), (14, -28, 15)], None, .4, 9, .6); t.held = None
M["ray-leather"] = hides


def ice_suit(t): folded(t, 40, 30, 7, deepskin("#1c2a5c", "#4a5aa0", 3.4, "#7ae8ff", .4), 3, 4); [t.tube(curve([(q * 4, -15.4, 6), (q * 9, -15.6, 3.6), (q * 14, -15.4, 6)], 6), .24, plain("#ffb060", .2), 6, "glow") for q in (-1, 1)]; t.glow = dict(color="#ffe0b0", edge="#ff7a1c", bright=1.6); at(t, (0, 1, 7), lambda: (t.sheet(ways.solid([[((8.4 + 2.4 * u) * math.cos(a), (7.4 + 2.2 * u) * math.sin(a), .4 + 9 * u) for a in np.linspace(-1.1, TAU - 2.05, 40)] for u in np.linspace(0, 1, 8)], .8), deepskin("#1c2a5c", "#4a5aa0", 3.4, "#7ae8ff", .4), round_v=True, smooth=75), way.fins(t, 21, 19, 9, 6, .5))); t.held = None
M["warm-stone-suit"] = ice_suit


def grips(t):
    """Ice, let grow to fit a hand; it holds on to its own kind."""
    for q in (-1, 1):
        with t.moved(shift(q * 9.4, 0, 1.4) @ turn("Z", -q * .15)): t.tube(curve([(-6, 0, 0), (-5.4, -7, 0), (0, -10, .4), (5.4, -7, 0), (6, 0, 0)], 7), 1.4, deepskin(), 12); t.tube([(x, 0, .4) for x in np.linspace(-6.4, 6.4, 9)], 1.1, deepskin(), 12); [gem(t, (x, .4, .4), 1.0, l, 5, old_ice(), way=(x * .03, 1, -.05 - .02 * abs(x))) for x, l in ((-4.8, 8), (-1.6, 10.6), (1.6, 10.6), (4.8, 8))]; way.fins(t, 7, 7, 4, 3, .6, 1.2)
    t.held = ("palm",)
M["ice-claws"] = grips
FINE = {"oressas-comb", "othrauns-letter", "two-tailed-crown", "sisters-gift", "lamp-of-the-first-diver", "eye-of-the-leviathan", "candle-of-salt", "harp-of-whalebone", "drum-of-the-deep", "flute-of-breath"}
if __name__ == "__main__": every(M, FINE)
