# Open Historia — the things of the Thrum, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python thrum.py <folder> [names, as a pattern] [size of its pictures]. Black shell, dark wax, red light; and what is left of those who met them.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kinds import *
from run import every
from lights import *
from ways import wear

wear("thrum", globals())

RED = dict(color="#ffb0a0", edge="#e01010", bright=2.4)
DIM = dict(color="#ff8a70", edge="#b00c0c", bright=1.2)
ch = lambda: carapace(.35)
cg = lambda: carapace(.2)
cop = lambda: carapace(.5)
bw = lambda: earth.wax("#1a1014", "#3a2026")
pw = oldbone
rj = lambda: plain("#8a0c10", .05, 0., "#c02018")
res = lambda: plain("#0c0a0c", .06, 0., "#1c1418")
sk = lambda: cloth("#6a686c", "#8f8d92", 11, .55, .6)
mem = lambda: flesh("#5a3a34", "#8a5a4c", .2, "#3a1210")
rk = lambda: rock("#5c564e", "#847c70")
pearl_in = lambda: nacre()
tn = lambda: metal("#7c8084", "#a4a8aa", "#d8dadc", "#241f1a", "#7a4a26", .8, .4, .8)
stl = lambda: steel("#6d7174", "#8f9396", .4)
wd = lambda: wood("#6a4c2e", "#8f6c44")
lea = lambda: leather("#4a3220", "#2a1a10")
gob = old_gold
M = {}


def plate_of_shell(t, x, y, z, w, d, h, s, seed=1, spines=0, skin="solid", inside=None):
    """One domed plate of shed shell: pointed behind, a ridge down the middle, hollow under."""
    g = random.Random(seed); f = g.uniform(0, 6); W = lambda u: (math.sin(math.pi * min(1, .08 + u * .86)) ** .55) * (1 - .30 * u); U, V = np.linspace(0, 1, 26), np.linspace(-1, 1, 24)
    P = lambda k: [[(x + v * w / 2 * W(u) * (1 if k else .985), y - d / 2 + d * u, z + h * (1 - abs(v) ** 2.2) * (math.sin(math.pi * (.12 + .8 * u)) ** .7) + .10 * h * math.exp(-(v / .10) ** 2) + .03 * h * math.sin(u * 22 + 2 * abs(v) + f) - (0 if k else .05 * h + .16)) for v in V] for u in U]
    t.sheet(P(1), s, skin, smooth=70, flip=True); t.sheet(P(0), inside or s, smooth=70); a, b = P(1), P(0); rim = lambda q: [*q[0], *[r[-1] for r in q[1:]], *q[-1][::-1][1:], *[r[0] for r in q[::-1][1:-1]]]; t.sheet([rim(a), rim(b)], s, round_v=True, smooth=40); t.sheet([rim(b), rim(a)], s, round_v=True, smooth=40)
    [at(t, (x, y - d / 2 + d * u, z + h * (math.sin(math.pi * (.12 + .8 * u)) ** .7) * 1.05), lambda: t.turned([[.05, h * .5], [h * .05, h * .3], [h * .16, 0], [.05, 0]], s, 10), (0, .7, 1)) for u in np.linspace(.2, .8, spines)]


def claw(t, at_, long, s, spin=0., tip=None, hook=.9):
    with t.moved(shift(*at_) @ turn("Z", spin)): t.tube(curve([(0, 0, long * .10), (long * .30, 0, long * .22), (long * .70, 0, long * .22 * hook), (long * .98, 0, long * .02)], 8), [long * v for v in (*np.linspace(.115, .10, 8), *np.linspace(.095, .055, 9), *np.linspace(.05, .006, 8))], s, 16, flat=.75); t.ball((-long * .01, 0, long * .10), long * .13, s, many=20, squash=(.8, 1.1, 1)); [t.ball((long * .05, q * long * .08, long * .13), long * .05, s, many=10) for q in (-1, 1)]


def paintedshell(t): 
    with t.moved(turn("X", math.pi) @ shift(0, 0, -7)): plate_of_shell(t, 0, 0, 0, 24, 30, 7, ch(), 3, 0, inside=chitin("#3a2c28", "#6a5448", .4))
    s = bone(); f = lambda x, y: (x, y, 7 - 0 - 7 * (1 - abs(x / 11.4) ** 2.2) * (math.sin(math.pi * (.12 + .8 * (((y + 15) / 30)))) ** .7) + .72); g = random.Random(4); t.tube([f(3.0 * math.cos(a) + g.uniform(-.1, .1), 3.0 * math.sin(a) + g.uniform(-.1, .1)) for a in np.arange(34) / 34 * TAU], .20, s, 5, closed=True); [t.tube([f((3.9 + g.uniform(-.2, .3)) * math.cos(a), (3.9 + g.uniform(-.2, .3)) * math.sin(a)), f(5.2 * math.cos(a), 5.2 * math.sin(a)), f((6.5 + g.uniform(-.8, .6)) * math.cos(a + .05), (6.5 + g.uniform(-.8, .6)) * math.sin(a + .05))], .17, s, 5) for a in np.arange(13) / 13 * TAU]; t.held = None
M["painted-shell"] = paintedshell
M["row-of-stones"] = lambda t: (lump(t, (0, 0, 1.1), 7, 4, pw(), (1.6, .42, .24), .08, 40), box(t, (0, 0, 2.2), (0.1, .1, .1), pw(), .02), [lump(t, (x, 0, 2.9 + r * .25), r, k, stone(("#8f8a80", "#6a6e74", "#a8887a", "#74806f", "#c0b8a8", "#5c5a60", "#94785c")[k], "#3c3a38"), (1.05, 1, .8), .08, 26, smooth=85) for k, (x, r) in enumerate(((-8.6, .6), (-6.9, .8), (-4.8, 1.0), (-2.4, 1.2), (.5, 1.45), (3.9, 1.7), (7.9, 2.0)))], setattr(t, "held", ("palm",)))
M["borrowed-hum"] = lambda t: (setattr(t, "glow", DIM), t.turned(curve([[.05, .8], [1.9, 1], [2.8, 2.6], [2.3, 4.4], [1, 6.4], [.05, 8]], 7), plain("#8a3c10", .03, 0., "#c8661c"), 44), t.tube([((np.interp(1.8 + a * .22, [1.8, 2.6, 4.4, 6.4], [2.5, 2.8, 2.3, 1.0]) + .08) * math.cos(a), (np.interp(1.8 + a * .22, [1.8, 2.6, 4.4, 6.4], [2.5, 2.8, 2.3, 1.0]) + .08) * math.sin(a), 1.8 + a * .22) for a in np.linspace(0, 17, 110)], .08, rj(), 6, "glow"), [claw(t, (3.6 * math.cos(a), 3.6 * math.sin(a), -.1), 3.2, ch(), a + math.pi, hook=1.3) for a in np.arange(3) / 3 * TAU], setattr(t, "held", ("palm",)))


def cells(t, n, r, high, s, seed=1, full=(), stuff_=None, skin="solid", tilt=0):
    g = random.Random(seed); pts = [(r * 1.78 * (q + p / 2), r * 1.54 * p, q, p) for q in range(-n, n + 1) for p in range(-n, n + 1) if abs(q + p) <= n]
    for k, (x, y, q, p) in enumerate(pts):
        h = high * g.uniform(.86, 1.08); H = lambda R, z: [(x + R * math.cos(a), y + R * math.sin(a), z) for a in np.arange(6) / 6 * TAU + math.pi / 6]; t.sheet([H(r * 1.03, 0), H(r * 1.03, h - .3), H(r * .98, h), H(r * .84, h), H(r * .78, h - .4), H(r * .74, high * .3), H(.05, high * .24)], s, round_v=True, smooth=30, flip=True)
        if (q, p) in full: at(t, (x, y, 0), lambda: t.turned([[r * .80, h * .74], [r * .72, h * .80], [r * .4, h * .88], [.05, h * .9]], stuff_, 18, skin))
    None


M["empty-cell"] = lambda t: (cells(t, 1, 4.6, 9, pw(), 3), lump(t, (0, 0, 1.4), 8, 3, pw(), (1.35, 1.25, .2), .14, 36), t.ball((0, 0, 3.4), 2.2, pw(), many=22, squash=(1, 1, .34)), setattr(t, "held", ("palm",)))
M["doorknob"] = lambda t: (at(t, (0, 0, 0), lambda: (t.turned([[.05, 0], [3.0, 0], [3.2, .2], [2.9, .6], [1.3, 1.0], [1.1, 1.6], [1.1, 2.8], [1.6, 3.2], [2.8, 3.9], [3.2, 5.2], [2.9, 6.5], [1.8, 7.2], [.9, 7.35], [.8, 7.2], [.05, 7.2]], earth.brass(.35), 52, smooth=50), [t.ball((2.4 * math.cos(a), 2.4 * math.sin(a), .5), .34, earth.iron(.5), many=10, squash=(1, 1, .5)) for a in np.arange(3) / 3 * TAU + .3])), rod(t, (0, 0, 0), (0, 0, -3.4), .55, earth.iron(.7), 4), setattr(t, "held", ("stem", 2)))


def chain(t):
    g = gob(); P = [(9.4 * math.cos(a) * (1 + .03 * math.sin(3 * a)), 11 * math.sin(a), .8) for a in np.linspace(math.radians(-68), math.radians(236), 26)]
    for k in range(len(P) - 1):
        if k == 6: continue
        a, b = np.array(P[k]), np.array(P[k + 1]); m = (a + b) / 2; d = b - a; w = math.atan2(d[1], d[0]); n = np.linalg.norm(d); at(t, tuple(m), (lambda: t.tube([(n * .72 * math.cos(q), .82 * math.sin(q), 0) for q in np.arange(18) / 18 * TAU], .3, g, 8, closed=True)), (0, 0, 1) if k % 2 else (0, 0, 1), w) if k % 2 else at(t, tuple(m), lambda: (box(t, (0, 0, -.4), (n * .95, 2.3, .8), g, .25), t.ball((0, 0, .5), .5, plain("#7a1c1c", .06), many=12, squash=(1, 1, .5))), (0, 0, 1), w)
    def medal(): O = [(4.4 * math.cos(a), 4.4 * math.sin(a)) for a in np.linspace(math.radians(8), math.radians(300), 50)] + [(1.6 + 1.0 * math.cos(b), -1.9 + 1.0 * math.sin(b)) for b in np.linspace(math.radians(200), math.radians(110), 7)] + [(2.8 + .9 * math.cos(b), -.9 + .9 * math.sin(b)) for b in np.linspace(math.radians(190), math.radians(70), 6)]; t.plate(O, .8, g, bevel=.12); [t.tube(curve(q, 4), .2, g, 6) for q in ([(-2.4, -2, .5), (-2.4, 1, .5)], [(-.9, -2.4, .5), (-.9, 2.4, .5)], [(.6, -1, .5), (.6, 1.2, .5)], [(-3, -2.2, .5), (.8, -2.6, .5)])]
    at(t, (0, -15.4, .8), medal); t.held = None
M["mayors-chain"] = chain


def moonstone(t): s = grains("#c8b06a", "#e4d090", 1.2, .85); pts = lump; at(t, (0, 0, 0), lambda: _bitten(t, s)); at(t, (0, -9.4, .2), lambda: box(t, (0, 0, 0), (9, 6, .1), paper("#f2ead4", "#d8c8a0", "#2a2018", 1.1, .5, 0), .02), (0, -.06, 1), .12); at(t, (3, -10.6, .4), lambda: t.turned([[.05, 0], [.9, 0], [.9, .15], [.05, .2]], wax("#8a1a14", "#b02a20"), 18)); t.held = ("palm",)
def _bitten(t, s):
    B = [(5.0 * math.cos(a) * .9 + 3.4, 5.4 * math.sin(a) * .5 - 3.6, 5.4 + .9 * math.cos(a * 2)) for a in np.linspace(math.radians(120), math.radians(290), 5)]; n = 66; L = []
    for b in np.linspace(.0006, math.pi - .0006, 50):
        row = []
        for a in np.arange(n) / n * TAU: d = np.array([math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)]); r = 6.2 * (1 + .06 * math.sin(3 * a + 2 * b) + .05 * math.sin(5 * b + 1.7 * a)); p = d * r * np.array([1.2, 1, .8]); c = min(1, max(0, math.dist(p, (4.6, -4.8, 3.4)) / 5.8)); push = (1 - c ** 2) ** .5 if c < 1 else 0; p = p * (1 - .66 * push) + .16 * push * np.array([math.sin(a * 14), math.cos(b * 15), 0]); row.append((p[0], p[1], p[2] + 4.6))
        L.append(row)
    t.sheet(L[::-1], s, round_v=True, smooth=70)
M["moon-cheese"] = moonstone
M["queens-milk"] = lambda t: (setattr(t, "glow", RED), cells(t, 1, 3.6, 7, bw(), 5, {(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (1, -1), (-1, 1)}, rj(), "glow"), lump(t, (0, 0, 1.2), 6.4, 5, bw(), (1.35, 1.3, .22), .2, 40), setattr(t, "held", ("palm",)))
M["queens-tooth"] = lambda t: (setattr(t, "glass", "#f0e4dc"), t.tube(curve([(0, 27, 5), (0, 14, 6.6), (0, 0, 6.6), (0, -8, 5.8)], 8), [*np.linspace(5.6, 4.9, 5), *np.linspace(4.8, 2.9, 20)], _tooth(), 36, flat=.8), t.tube(curve([(0, -8, 5.8), (0, -18, 4.2), (0, -28, 1.2)], 9), np.linspace(2.9, .12, 19), crystal("#6a5048", "#f0e6de", .05), 36, flat=.8), [t.tube(curve([(q * 3.4, 25, 5), (q * 4.4, 30, 3.4), (q * 2.4, 34, 1.2)], 5), np.linspace(2.6, .7, 11), _tooth(), 16) for q in (-1, 1)], [t.tube(curve([(4.8 * math.cos(a), 24, 6 + 3.6 * math.sin(a)), (3.9 * math.cos(a), 6, 6.8 + 2.9 * math.sin(a)), (2.6 * math.cos(a), -7, 6 + 1.9 * math.sin(a))], 6), np.linspace(.34, .1, 13), _tooth(), 6) for a in np.arange(9) / 9 * TAU])
def _tooth(): s = Stuff("tooth"); n = s.noise(.5, 7, .6, stretch=(3, .3, 3)); c = s.mix(s.step(n, .3, .75), "#0a0809", "#3a2a26"); return s.done(c, .16, 0., n, .10)


def organ(t): s = flesh("#6a686c", "#8f8a8c", .6, "#4a4448"); t.sheet([[((6.0 * math.sin(b) ** .8 * (1 + .10 * math.sin(5 * a + b * 2) + .04 * math.sin(11 * a))) * math.cos(a), 7.4 * math.sin(b) ** .8 * (1 + .10 * math.sin(5 * a + b * 2)) * math.sin(a) + 1.4 * math.cos(b), 2.4 - 2.4 * math.cos(b) * (1 + .12 * math.sin(3 * a))) for a in np.arange(80) / 80 * TAU] for b in np.linspace(.0006, math.pi - .0006, 34)], s, round_v=True, smooth=85); [t.tube(curve([(x, 5, 2.4), (x * 1.6, 9, 2.6), (x * 1.1 + q, 12, .8)], 5), np.linspace(1.2, .5, 11), s, 12) for x, q in ((-2, -1), (1.6, 2))]; [t.tube(curve([(5.4 * math.cos(a), 6 * math.sin(a), 3.3), (3 * math.cos(a + .3), 3.4 * math.sin(a + .3), 4.6), (.6 * math.cos(a), .6 * math.sin(a), 4.9)], 5), np.linspace(.26, .1, 11), flesh("#4a4448", "#5c5458"), 6) for a in (.4, 1.9, 3.5, 5.0)]; t.held = ("palm",)
M["silence-gland"] = organ
# Loot
M["shed-claw"] = lambda t: (claw(t, (-5, 0, 0), 13, ch()), setattr(t, "held", ("palm",)))
M["glow-spit"] = lambda t: (setattr(t, "glow", RED), lump(t, (0, 0, .5), 4.4, 3, rk(), (1.2, 1, .3), .2, 30), t.turned(curve([[2.6, 1.4], [2.4, 2.0], [1.4, 2.9], [.05, 3.2]], 5), rj(), 36, "glow", bend=lambda r, z, a, n: (r * (1 + .10 * math.sin(3 * a + 1)), z)), [t.ball((x, y, 1.7), r, rj(), "glow", 14, (1, 1, .6)) for x, y, r in ((3.1, 1.2, .5), (-2.8, -1.5, .4), (2.2, -2.4, .3))], setattr(t, "held", ("palm",)))
M["wax-plug"] = lambda t: (lump(t, (0, 0, 2), 3.6, 6, bw(), (1.1, 1, .62), .16, 34), [t.tube(curve([(-2.6 + k * 1.5, -3.2, 2.2), (-2.4 + k * 1.5, -2.4, 3.6), (-2.2 + k * 1.4, -.6, 4.2)], 4), [.5, .6, .62, .6, .55, .5, .44, .36, .2], wax("#38241a", "#523626"), 9) for k in range(4)], setattr(t, "held", ("palm",)))


def bittenplate(t):
    g = random.Random(4); O = [(-20, -14), (8, -14)]; y = -14.; x = 9.
    while y < 13: r = g.uniform(2.6, 3.6); O += [(x + g.uniform(-1, 2.4) - r * math.sin(b) * 1.05, y + r - r * math.cos(b)) for b in np.linspace(.05, math.pi - .05, 7)]; y += 2 * r * .97
    O += [(8, 14), (-20, 14)]; t.plate(O, 1.4, steel("#7d8388", "#a3a9ad", .3), [flat(.7, 12, a, b) for a, b in ((-17, -11), (-17, 11), (-17, 0))], .12); [box(t, (-8, y_, .7), (20, 1.4, .8), stl(), .15) for y_ in (-9, 9)]; [box(t, (x_, 0, .7), (1.6, 24, .1), paint("#c8a02c"), .02) for x_ in (-13,)]; t.held = None
M["half-eaten-plate"] = bittenplate


def tincan(t): tin(t, 4, 10, tn(), None, None); t.held = ("palm",)
M["survivors-tin"] = lambda t: (t.turned([[.05, 0], [3.9, 0], [4.1, .25], [3.9, .5], *[[3.85 + (.12 if k % 2 else 0), 1.4 + k * .5] for k in range(13)], [3.9, 8.6], [4.1, 8.8], [4.1, 9.1], [3.8, 9.1], [3.7, .6], [.05, .5]], tn(), 48, smooth=45), at(t, (0, 4.0, 9.1), lambda: (t.turned([[.05, 0], [3.7, 0], [3.8, .12], [3.7, .24], [.05, .24]], tn(), 40), [box(t, (-2.0 + (k % 5) * .8 + (0 if k < 5 else .4), .9 if k < 5 else -1.1, .24), (.14, 1.5, .05), plain("#1c1814", .8), .01) for k in range(9)]), (0, -1, .35)), t.tube(curve([(1.6, -1, 1), (2.6, -1.6, 9), (3.6, -2.2, 14)], 7), np.linspace(.3, .42, 15), stl(), 9, flat=.5), t.ball((3.8, -2.3, 15), 1.3, stl(), many=20, squash=(1, .35, 1.4)), setattr(t, "held", ("palm",)))
M["feeler-tip"] = lambda t: (t.tube(curve([(-9, 0, .6), (-4, 1, 1.8), (2, 0, 3.4), (7, -2, 3.2), (9, -4, 1.6), (8, -5.4, .8)], 9), [(.85 - .012 * k) * (1.18 if k % 4 == 0 else .94) for k in range(46)], ch(), 14), (lambda P: [t.tube([tuple(p), tuple(p + np.array([.3 * math.sin(k), 1.3 * math.cos(k * 2.4), 1.3 * math.sin(k * 2.4)]))], [.06, .01], ch(), 4) for k, p in enumerate(P)])(curve([(-9, 0, .6), (-4, 1, 1.8), (2, 0, 3.4), (7, -2, 3.2), (9, -4, 1.6), (8, -5.4, .8)], 9)[4:-4]), setattr(t, "held", ("palm",)))


def egg(t):
    n = 72; edge = lambda a: 1.62 + .16 * math.sin(7 * a) + .10 * math.sin(13 * a + 1) - .34 * math.cos(a)
    for k, s in ((1, leather("#3a2a26", "#5a4038")), (.95, pearl_in())): t.sheet([[(7 * k * math.sin(b * edge(a)) * math.cos(a), 7 * k * math.sin(b * edge(a)) * math.sin(a), 8.6 - 8.6 * k * math.cos(b * edge(a)) + 0) for a in np.arange(n) / n * TAU] for b in np.linspace(.02, 1, 30)], s, round_v=True, smooth=80, flip=k < 1)
    t.tube([(6.85 * math.sin(edge(a)) * math.cos(a), 6.85 * math.sin(edge(a)) * math.sin(a), 8.6 - 8.4 * math.cos(edge(a))) for a in np.arange(n) / n * TAU], .26, leather("#2a1c18"), 7, closed=True); t.held = ("palm",)
M["egg-shell"] = egg


def namestone(t): lump(t, (0, 0, 2.2), 7, 8, rk(), (1.25, .9, .34), .22, 34, facets=7, smooth=25); z = lambda x, y: 4.55; L = {"I": [((0, 0), (0, 1))], "W": [((0, 1), (.2, 0), (.4, .7), (.6, 0), (.8, 1))], "A": [((0, 0), (.3, 1), (.6, 0)), ((.12, .4), (.48, .4))], "S": [((.55, .9), (.2, 1), (.05, .72), (.5, .36), (.4, .02), (0, .1))], "H": [((0, 0), (0, 1)), ((.5, 0), (.5, 1)), ((0, .5), (.5, .5))], "E": [((.5, 1), (0, 1), (0, 0), (.5, 0)), ((0, .5), (.4, .5))], "R": [((0, 0), (0, 1), (.45, .9), (.42, .55), (0, .5), (.5, 0))], "M": [((0, 0), (.05, 1), (.35, .4), (.65, 1), (.7, 0))]}; box(t, (0, 0, 3.0), (13.6, 8.6, 1.6), rk(), .8); d = plain("#1a1612", .95); w = lambda s, x0, y0, k: [t.tube([(x0 + i * k * 1.0 + a * k, y0 + b * k, 4.62) for a, b in p], .11, d, 5) for i, c in enumerate(s) if c in L for p in L[c]]; w("I WAS", -5.4, 1.4, 1.9); w("HERE", -4.6, -1.2, 1.9); w("MAR", -2.4, -3.6, 1.7); t.held = ("palm",)
M["name-in-the-wall"] = namestone


def eyes(t, r=4.2, many=40, z=4):
    t.ball((0, 0, z), r * .93, ch(), many=30); g = (1 + 5 ** .5) / 2
    for k in range(many): b = math.acos(1 - 1.5 * (k + .5) / many); a = TAU * k / g; d = np.array([math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)]); t.ball(tuple(d * r * .9 + np.array([0, 0, z])), r * .24 * (1 if k % 5 else 1.25), plain("#6a0a0c", .03, 0., "#b81c18"), many=14)
M["hunters-eye"] = lambda t: (eyes(t), t.tube(curve([(0, 0, 1), (.4, 0, -.4), (2.6, .6, -.2), (5, .2, .4)], 6), np.linspace(1.1, .2, 19), mem(), 12), setattr(t, "held", ("palm",)))
M["acid-sac"] = lambda t: (t.sheet([[(4.2 * math.sin(b) ** .85 * (1 + .05 * math.sin(4 * a)) * math.cos(a), 5.4 * math.sin(b) ** .85 * math.sin(a), 3.2 - 3.2 * math.cos(b)) for a in np.arange(56) / 56 * TAU] for b in np.linspace(.0006, math.pi - .0006, 28)], flesh("#b89a1c", "#e0d060", .08, "#7a6a14"), round_v=True, smooth=85), t.tube([(4.2 * math.sin(b) ** .85 * 1.01, 0, 3.2 - 3.25 * math.cos(b)) for b in np.linspace(.1, 3.0, 20)], .26, mem(), 7), [t.tube([(4.2 * math.sin(b) ** .85 * .99, -.6, 3.2 - 3.3 * math.cos(b)), (4.2 * math.sin(b) ** .85 * 1.08, 0, 3.2 - 3.3 * math.cos(b)), (4.2 * math.sin(b) ** .85 * .99, .6, 3.2 - 3.3 * math.cos(b))], .12, mem(), 5) for b in np.linspace(.5, 2.7, 9)], t.tube(curve([(0, 5, 3), (0, 7, 3.6), (.6, 8.6, 2.6)], 5), np.linspace(1.3, .6, 11), mem(), 14), setattr(t, "held", ("palm",)))
def shellcape(t): 
    for r in range(6):
        for k in range(5 + r): n = 5 + r; a = (k - (n - 1) / 2) * (30 + r * 2) / n; plate_of_shell(t, a, 17 - r * 6.4, 1.2 + (5 - r) * .5 - .03 * abs(a) - .002 * a * a, 7.4, 10.4, 2.0, ch() if (k + r) % 3 else cg(), k + r * 9)
    [rod(t, (-15 - r, 20 - r * 6.4, .6), (15 + r, 20 - r * 6.4, .6), .25, cord(), 5) for r in range(6)]; t.tube(curve([(-9, 23, 2), (0, 27, 3), (9, 23, 2)], 7), 1.0, lea(), 8, flat=.4); t.held = None
M["carapace-cloak"] = shellcape
M["sleep-spore"] = lambda t: ((lambda s: ([t.sheet([[(3.2 * math.sin(b) * math.cos(a) * (1 + .06 * math.cos(6 * a)) * k, (3.2 * math.sin(b) * math.sin(a) * (1 + .06 * math.cos(6 * a)) * k), 4.4 - 4.4 * k * math.cos(b)) for a in np.arange(60) / 60 * TAU] for b in np.linspace(.02, 2.2, 26)], s, round_v=True, smooth=80, flip=k < 1) for k in (1, .94)], [t.tube(curve([(2.6 * math.cos(a), 2.6 * math.sin(a), 6.8), (3.4 * math.cos(a), 3.4 * math.sin(a), 8.4), (4.4 * math.cos(a), 4.4 * math.sin(a), 8.8)], 4), np.linspace(.9, .1, 9), s, 8, flat=.3) for a in np.arange(6) / 6 * TAU]))(bark("#3a3430", "#6a6058")), t.turned(curve([[.05, 6.2], [1.6, 5.8], [2.7, 5.0]], 3)[::-1], grains("#8a888a", "#bcbabc", 16, .98), 34), (lambda g: [t.ball((g.gauss(0, 3.4), g.gauss(0, 3.4), .12), g.uniform(.05, .14), grains("#8a888a", "#bcbabc", 16, .98), many=6) for _ in range(40)])(random.Random(3)), setattr(t, "held", ("palm",)))
M["deserters-diary"] = lambda t: (earth.book(t, 10, 15, 2.2, earth.leather("#5a4028", "#33220f"), earth.paper("#d8c8a0", "#b8a474"), None), t.tube([(x, y, z) for x, y, z in ((-5.2, 0, -.1), (5.2, 0, -.1), (5.3, 0, 2.4), (-5.2, 0, 2.4))], .3, lea(), 6, flat=.4, closed=True), t.tube([(3.2, -6, 2.6), (3.2, 5, 2.6)], .3, wd(), 6), claw(t, (-3, 4, 2.3), 4, ch(), -.6), setattr(t, "held", ("page",)))
M["royal-jelly"] = lambda t: (setattr(t, "glow", RED), t.turned([[.05, 0], [1.2, 0], [1.3, .2], [1.7, 2.8], [1.95, 3.0], [1.95, 3.3], [1.6, 3.3], [1.5, 2.6], [.05, 2.5]], earth.silver(), 36, smooth=40), t.turned(curve([[1.55, 2.9], [1.3, 3.6], [.7, 4.0], [.05, 4.1]], 4), rj(), 30, "glow"), setattr(t, "held", ("palm",)))
M["signal-crystal"] = lambda t: (setattr(t, "glow", dict(color="#ffb8a8", edge="#e02020", bright=.9)), crystals(t, crystal("#5a0a10", "#e8322c", .05), 9, 9, 1.4, None, "solid", 3), lump(t, (0, 0, .7), 3.6, 5, rk(), (1.2, 1, .4), .25, 24), t.turned([[.05, 2], [.4, 2.2], [.3, 7], [.05, 7.6]], rj(), 6, "glow", smooth=15), setattr(t, "held", ("palm",)))
M["silk-of-the-nest"] = lambda t: ((lambda g: [t.tube([tuple(np.array([(4.6 + g.uniform(-.2, .5)) * math.cos(a), (4.6 + g.uniform(-.2, .5)) * math.sin(a) * math.cos(q) , (4.6) * math.sin(a) * math.sin(q) * .72 + 3.4])) for a in np.arange(34) / 34 * TAU], .24, sk(), 5, closed=True) for q in np.linspace(0, math.pi, 34)])(random.Random(2)), t.ball((0, 0, 3.4), 4.4, sk(), many=26, squash=(1, 1, .72)), t.tube(curve([(4, -2, 1), (7, -5, .3), (3, -8, .3), (-3, -7.4, .3), (-6, -9, .3)], 8), .2, sk(), 6), setattr(t, "held", ("palm",)))
def papers_tied(t): g = random.Random(3); [at(t, (g.uniform(-.5, .5), g.uniform(-.5, .5), k * .16), lambda k=k: box(t, (0, 0, 0), (14, 20, .13), earth.paper(("#e4dcc0", "#d8ccaa", "#ece6d2")[k % 3], "#c0b088", "#2a2820" if k == 11 else None, 1.8, .7, 1), .02), (0, 0, 1), g.gauss(0, .05)) for k in range(12)]; [t.tube(P, .16, earth.cord(), 5, closed=True) for P in ([(-7.6, 0, 0), (7.6, 0, 0), (7.6, 0, 2.15), (-7.6, 0, 2.15)], [(0, -10.6, 0), (0, 10.6, 0), (0, 10.6, 2.15), (0, -10.6, 2.15)])]; t.held = ("page",)
M["customs-amnesty"] = papers_tied


def heart(t):
    s = ch(); t.sheet([[(4.6 * math.sin(b) ** .8 * (1 + .07 * abs(math.sin(5 * a)) + .12 * math.cos(a)) * math.cos(a), 4.0 * math.sin(b) ** .8 * (1 + .07 * abs(math.sin(5 * a))) * math.sin(a), 5.2 - 5.2 * math.cos(b) * (1 - .1 * math.cos(a))) for a in np.arange(100) / 100 * TAU] for b in np.linspace(.0006, math.pi - .0006, 36)], s, round_v=True, smooth=70); [t.tube([(4.9 * math.sin(b) ** .8 * math.cos(a) * 1.03, 4.25 * math.sin(b) ** .8 * math.sin(a) * 1.03, 5.2 - 5.2 * math.cos(b)) for a in np.arange(50) / 50 * TAU], .30, s, 7, closed=True) for b in (.9, 1.35, 1.8, 2.25)]; [t.tube(curve([(x, y, 9.4), (x * 1.6, y * 1.6, 12), (x * 2.6, y * 2, 12.6)], 5), np.linspace(1.2, .8, 11), s, 14) for x, y in ((1.6, .6), (-1.5, .8), (.1, -1.6))]; t.held = ("palm",)
M["armoured-heart"] = heart
def regrowing(t):
    t.glow = DIM; plate_of_shell(t, 0, 0, 0, 17, 22, 3.4, cg(), 5); on = lambda x, y: (x, y, .16 + 3.4 * max(0, 1 - (abs(x) / (8.5 * math.sin(math.pi * min(1, .08 + (y + 11) / 22 * .86)) ** .55 * (1 - .3 * (y + 11) / 22))) ** 2.2) * math.sin(math.pi * (.12 + .8 * (y + 11) / 22)) ** .7)
    [t.tube([on(q * (1 + 4.6 * u), -8 + k * 4.2 + 2.2 * u + .3 * math.sin(u * 7 + k)) for u in np.linspace(0, 1, 14)], np.linspace(.17, .05, 14), rj(), 6, "glow") for q in (-1, 1) for k in range(4)]; t.held = ("palm",)
M["living-plate"] = regrowing
M["queens-whisper"] = lambda t: (setattr(t, "glass", "#ffe6e0"), setattr(t, "glow", DIM), t.turned(curve([[.05, .6], [1.5, .8], [2.1, 2.2], [1.5, 4.0], [.5, 5.6], [.05, 6.6]], 6), plain("#eee", .02), 40, "glass"), t.tube([(.5 * math.cos(a * 2), .5 * math.sin(a * 2), 1.7 + a * .32) for a in np.linspace(0, 6, 30)], np.sin(np.linspace(.1, 3.0, 30)) * .10 + .01, rj(), 6, "glow"), t.turned(curve([[.05, 0], [2.2, 0], [2.8, .7], [2.4, 1.2], [1.6, .9]], 4), bw(), 30), setattr(t, "held", ("palm",)))
# Trade
M["shed-shell"] = lambda t: (lambda g: [plate_of_shell(t, g.uniform(-3, 3), g.uniform(-2, 2), k * 2.6, 34 + g.uniform(-4, 4), 42 + g.uniform(-5, 5), 6, (ch(), cg(), cop())[k % 3], k + 1, 0) for k in range(7)] + [plate_of_shell(t, 27, -12, 0, 20, 26, 5, ch(), 20)])(random.Random(4))
M["nest-resin"] = lambda t: ([at(t, p, lambda k=k: cask(t, 11, 26, wd(), iron(.6), 16, .12)) for k, p in enumerate(((-13, 3, 0), (13, 3, 0)))], [t.tube(curve([(x, y, 25), (x * 1.04, y - .8, 18), (x * 1.02, y - 1.0, z)], 5), [.4, .6, .7, .8, .8, .8, .9, 1.1, 1.3, 1.2, .5], res(), 10) for x, y, z in ((-15, -8.4, 9), (-9, -8.2, 14), (13, -9, 6))], at(t, (0, -16, 0), lambda: (pot(t, [[6, 0], [6.6, .5], [6.6, 7]], iron(.5), 40, thick=.35), t.turned(curve([[.05, 6.8], [3, 6.4], [6.3, 6.2]], 3), res(), 40), rod(t, (1, 0, 4), (6, -3, 15), .5, wd()))))
M["claw-hooks"] = lambda t: crate_of(t, 52, 36, 14, wd(), iron(.5), lambda k, p, g: claw(t, (p[0] - 4, p[1], p[2] - 1), g.uniform(4, 13), (ch(), ch(), cop())[k % 3], g.uniform(0, 6)), 3, None, .5, 44, 6)
M["red-crystal"] = lambda t: (setattr(t, "glow", dict(color="#ffb8a8", edge="#e02020", bright=.9)), crate(t, 50, 36, 10, wd(), iron(.5), 2, .3), [at(t, (-15 + (k % 4) * 10, -8 + (k // 4) * 15, 4), lambda k=k: (crystals(t, crystal("#5a0a10", "#e8322c", .05), 7, 12, 2.0, None, "solid", k + 1), lump(t, (0, 0, .6), 3.8, k, rk(), (1.1, 1, .4), .25, 18))) for k in range(8)], [t.ball((-15 + (k % 4) * 10, -8 + (k // 4) * 15, 6), .7, rj(), "glow", 10) for k in (1, 6)])
M["glass-eyes"] = lambda t: (box(t, (0, 0, 0), (46, 30, 3), wd(), .3), [at(t, (-14 + k * 14, 0, 3), lambda k=k: (pot(t, [[5, 0], [5.8, .6], [6.4, 8]], plain("#e6e0d4", .2), 44, thick=.35), heap(t, (0, 0, 6.6), 10.6, 10.6, 2.6, 150, lambda j, p, g: t.ball(p, g.uniform(.5, .8), plain(("#6a0a0c", "#8f1210", "#4a0608")[j % 3], .03, 0., "#c82820"), many=9), k + 2))) for k in range(3)])
M["spun-silk-grey"] = lambda t: ([at(t, (0, -9 + k * 9.6 if k < 3 else -4.2 + (k - 3) * 9.6, 0 if k < 3 else 8.4), lambda k=k: roll(t, 50, 4.7, sk() if k % 2 else cloth("#4a484c", "#6c6a70", 11, .5, .7), bone())) for k in range(5)])
M["eaten-ore"] = lambda t: (box(t, (0, 0, 0), (50, 34, 3), wd(), .4), [box(t, (0, q * 16.4, 3), (50, 1.4, 6), wd(), .2) for q in (-1, 1)], [box(t, (q * 24.4, 0, 3), (1.4, 34, 6), wd(), .2) for q in (-1, 1)], (lambda g: [lump(t, (-18.5 + (k % 7) * 6.1 + g.uniform(-.4, .4), -11.4 + ((k // 7) % 5) * 5.7, 6 + (k // 35) * 4.6), g.uniform(2.5, 3.1), k, (metal("#8a8f94", "#b4b9bd", "#f0f4f6", "#1c1e20", "#5a5c60", .1, .2, .3), copper(.15), gob())[(k * 5) % 7 % 3 if k % 4 else 0], (1, 1, .95), .08, 20, facets=0) for k in range(48)])(random.Random(4)))
M["dry-wax"] = lambda t: (slabs(t, 40, 28, 5, bw(), 6, wd(), 4, gap=.3, rot=.04), [at(t, (26, -8 + k * 5, 0), lambda: (t.turned([[.05, 0], [1.7, 0], [1.6, 15 - k * 2], [.05, 15.4 - k * 2]], bw(), 20), t.tube([(0, 0, 15.2 - k * 2), (.2, 0, 16.6 - k * 2)], .14, cord(), 5))) for k in range(4)])
M["shell-buttons-black"] = lambda t: (case(t, 42, 30, 7, wd(), iron(.4), cloth("#d8d0bc", "#ece6d4", 5), lambda z: [plate_of_shell(t, -15 + (k % 6) * 6, -8 + (k // 6) * 8, z + .2, 5.2, 7.4, 1.5, (cg(), cop(), cg(), ch())[k % 4], k) for k in range(18)]))


def acid(t): 
    t.glass = "#d8e4d0"; box(t, (0, 0, 0), (40, 26, 8), wd(), .4); box(t, (0, 0, 7.4), (36, 22, 1.2), grains("#c8b48a", "#e0d0a8", 14, .95), .3)
    for x in (-12, 0, 12): at(t, (x, 0, 7), lambda: (bottle(t, [[4.4, 0], [4.8, .4], [4.8, 10], [4.4, 10.8]], plain("#eee", .05), .2, 40), t.turned(curve([[.05, .8], [2.8, .9], [3.0, 7], [.05, 7.1]], 3), plain("#c8d024", .04, 0., "#e8f070"), 34), bottle(t, [[3.2, .6], [3.3, 9.6], [1.4, 11.4], [1.3, 14]], plain("#eee", .05), .16, 36), t.turned([[.05, 13.4], [1.6, 13.4], [1.9, 14.4], [1.6, 16], [.05, 16.2]], plain("#e8e4d8", .3), 24, smooth=40)))
    [box(t, (x, -13.1, 3), (4, .2, 3), paper("#e8d8a0", "#d0bc7c", "#8a1a14", .7, .5, 0), .02) for x in (-12, 0, 12)]
M["acid-jars"] = acid
M["tunnel-maps"] = lambda t: ([at(t, (0, -11 + (k % 5) * 5.4, (k // 5) * 4.8), lambda k=k: earth.roll(t, 40, 2.5, earth.paper(("#d8c8a0", "#c8b488", "#e4d8b8")[k % 3], "#b09a68"), wd())) for k in range(9)], at(t, (0, -24, 0), lambda: earth.sheet_map(t, 38, 15, earth.paper("#d8c8a0", "#b8a474"), [(plain("#2a2018", .8), .06, P, C) for P, C in (([(-.95, -.3), (-.6, .5), (-.3, .1), (0, .85), (.4, .2), (.6, .5), (.95, -.3)], False), ([(-.95, -.3), (.95, -.3)], False))] + [(plain("#a8281c", .6), .10, [(-.95, -.55 + .0), (-.4, -.1), (.1, -.05), (.5, -.15), (.95, -.5)], False), (plain("#a8281c", .6), .06, [(-.1, -.06), (.05, .4), (.02, .8)], False)], .4, 3)), setattr(t, "held", None))
M["hollow-spines"] = lambda t: ((lambda g: [at(t, (0, y, z), lambda k=k: (t.tube([(-80 + g.uniform(-3, 3), 0, 0), (0, 0, 0), (80 + g.uniform(-3, 3), 0, 0)], 1.7, ch(), 16, ends=False), t.tube([(81, 0, 0), (0, 0, 0), (-81, 0, 0)], 1.35, plain("#1a1416", .6), 14, ends=False))) for k, (y, z) in enumerate([(-7.2 + j * 3.6, 1.8) for j in range(5)] + [(-5.4 + j * 3.6, 4.9) for j in range(4)] + [(-3.6 + j * 3.6, 8) for j in range(3)])])(random.Random(3)), [t.tube([(x, 9.4 * math.cos(a), 4.6 + 5.6 * math.sin(a) + (0 if math.sin(a) > 0 else -.0)) for a in np.arange(34) / 34 * TAU], .5, sacking(), 7, closed=True) for x in (-48, 48)])


def fungus(t): crate(t, 46, 32, 12, wd(), iron(.6), 3, .4); g = random.Random(5); s = grains("#7a7670", "#a8a49c", 5, .95); under = grains("#c8c0ac", "#e0d8c4", 8, .95); [at(t, (-15 + (k % 5) * 7.6 + g.uniform(-1, 1), -9 + (k // 5) * 6.6 + g.uniform(-1, 1), 8 + g.uniform(0, 3)), lambda r=g.uniform(2.6, 4.4): (t.turned(curve([[r * .3, 0], [r * .95, .1 * r], [r, .3 * r], [r * .6, .7 * r], [.05, .82 * r]], 4), s, 26, bend=lambda q, z, a, n: (q * (1 + .10 * math.sin(3 * a + r) + .05 * math.sin(7 * a)), z)), t.turned([[.05, .02], [r * .95, .1 * r]][::-1], under, 24), t.tube([(0, 0, -r * .9), (0, 0, .2)], [r * .38, r * .28], under, 12)), (g.gauss(0, .5), g.gauss(0, .5), 1)) for k in range(20)]
M["spore-bread"] = fungus
M["queens-perfume"] = lambda t: (setattr(t, "glass", "#ffd0c4"), box(t, (0, 0, 0), (30, 18, 4), lac_(), .6), box(t, (0, 0, 3.8), (27, 15, .5), rib_("#7a0c14"), .2), [at(t, (-9 + k * 9, 0, 4), lambda: (bottle(t, [[2.4, 0], [3.4, 1.4], [3.5, 3], [2.2, 5.6], [.8, 7], [.7, 8.4], [1, 8.8]], plain("#eee", .04), .18, 40), t.turned(curve([[.05, .5], [2.8, 1.2], [3.1, 3], [.05, 3.4]], 4), rj(), 32), t.turned(curve([[.05, 8.2], [.9, 8.3], [1.5, 9.8], [.7, 11.6], [.05, 12.4]], 5), ch(), 24))) for k in range(3)])
def lac_(): return paint("#160c0e", "#241416", "#5a4a4a", .16, .4)
def rib_(c): return cloth(c, None, 7, .5, .6)


def hides(t): s = leather("#26242a", "#121014"); [folded(t, 38, 28, 3.0, s if k % 2 else leather("#38363c", "#1c1a1e"), 3, k + 1, (0, 0, k * 3.2)) for k in range(5)]; [t.sheet([[(x, y0 + v, 16 + .7 * math.sin(x * .3 + v * .4) - .02 * max(0, abs(x) - 14) ** 2 * 6 + o) for v in np.linspace(0, 26, 20)] for x in np.linspace(-21, 21, 34)], s, smooth=80, flip=o == 0) for y0 in (-13,) for o in (0, .3)]
M["shadow-leather"] = hides


def uneaten(t):
    earth.crate(t, 56, 38, 14, wd(), earth.iron(.6), 3, .4); box(t, (0, 0, 7), (52, 34, 1), sacking(), .3); b = earth.brass(.4); g = random.Random(5); at(t, (-15, 5, 8), lambda: (t.turned(curve([[7, 0], [7.6, .2], [6, 3], [5, 7.4], [3.4, 9.6], [.05, 10.6]], 5), b, 48), t.turned(curve([[.05, 9.8], [3, 8.8], [4.4, 7], [5.4, 3], [7, 0]], 5), b, 48), at(t, (0, 0, 11.6), lambda: ring(t, 1.6, .4, b), (0, 1, 0))), (.1, -.2, 1)); [at(t, (g.uniform(-22, -2), g.uniform(-14, -6), 8.4 + k * .2), lambda: (t.tube([(0, 0, 0), (0, 8, .3)], [.3, .5], b, 8, flat=.4), t.ball((0, -1.6, .1), 1.4, b, many=16, squash=(1, 1.4, .3))), (g.gauss(0, .1), g.gauss(0, .1), 1), g.uniform(0, 6)) for k in range(12)]
    at(t, (12, 1, 8), lambda: (box(t, (0, 5, 0), (28, 5, 12), earth.wood("#1c1210", "#33201a"), .4), box(t, (0, -1.6, 4), (28, 9, 2), earth.wood("#1c1210", "#33201a"), .2), [box(t, (-12.4 + k * 1.8, -2.4, 6), (1.66, 7, .7), earth.bone(), .12) for k in range(15)], [box(t, (-11.5 + k * 1.8, -.4, 6.6), (.9, 4, .6), plain("#0c0a0a", .2), .1) for k in range(14) if k % 7 not in (2, 6)], [t.tube([(-12 + k * 1.2, 7.4, 12), (-12 + k * 1.2, 7.0, 16 + g.uniform(-3, 1))], .1, b, 5) for k in range(18)]), (0, 0, 1), -.12); at(t, (3, -13, 8.6), lambda: M["doorknob"](t), (1, -.3, .3)); t.held = None
M["moon-relics"] = uneaten


def grubs(t):
    t.glow = RED; t.glass = "#f4e4dc"; box(t, (0, 0, 0), (44, 20, 3), wd(), .4); g = random.Random(3)
    for x in (-14, 0, 14): at(t, (x, 0, 3), lambda: (bottle(t, [[5.4, 0], [5.8, .5], [5.8, 11], [4.6, 13], [4.6, 13.6]], plain("#eee", .04), .24, 40), t.turned([[.05, 13.6], [5, 13.6], [5, 15.4], [.05, 15.6]], tn(), 36, smooth=30), t.turned([[.05, .6], [5.0, .6], [5.0, 1.6], [.05, 1.8]], bark(), 30), [(lambda q, z, a: t.tube([(q[0] + 2.0 * math.cos(a + b), q[1] + 2.0 * math.sin(a + b), z + .5 * b) for b in np.linspace(0, 2.2, 12)], [.5 + .5 * math.sin(math.pi * v) + (.12 if j % 2 else 0) for j, v in enumerate(np.linspace(.08, .92, 12))], rj(), 12, "glow"))((g.uniform(-1.8, 1.8), g.uniform(-1.8, 1.8)), 2.4 + k * 1.7, g.uniform(0, 6)) for k in range(5)]))
M["larva-lamps"] = grubs
M["stone-dust"] = lambda t: [at(t, p, lambda k=k: (sack(t, (0, 0, 0), 22, 22, sacking("#8a7c62", "#a89a7e"), k + 1, None, True), t.turned(curve([[.05, 20.6], [4, 19.6], [9, 17]], 4), grains("#b0aaa0", "#d0cac0", 18, .98), 36))) if k < 2 else at(t, p, lambda: sack(t, (0, 0, 0), 22, 24, sacking("#8a7c62", "#a89a7e"), k + 5, cord())) for k, p in enumerate(((-13, 0, 0), (13, -1, 0), (0, 19, 0), (0, -18, 0)))] and None


def jaws(t):
    box(t, (0, 0, 0), (64, 30, 3), wd(), .4)
    for q in (-1, 1): P = curve([(q * 5, 9, 6), (q * 20, 4, 7), (q * 25, -8, 7), (q * 13, -20, 6.4), (q * 2.4, -24, 6)], 8); R = np.linspace(4.0, .6, len(P)); t.tube(P, R, ch(), 18, flat=.6); [at(t, tuple(np.array(P[j]) * np.array([1, 1, 1]) - np.array([q * R[j] * .8, 0, 0])), lambda r=R[j]: t.turned([[.05, r * 1.7], [r * .12, r * 1.4], [r * .55, 0], [.05, -.2]], ch(), 10), (-q, .15, 0)) for j in range(9, len(P) - 2, 3)]; t.ball((q * 4.6, 10, 6), 4.6, cop(), many=24); box(t, (q * 8, 5, 2.8), (4, 6, 2.6), wd(), .3)
    [rope(t, curve([((q * 18), 5 + 4.6 * math.cos(a), 6 + 5 * math.sin(a)) for a in np.arange(20) / 20 * TAU], 2), .5, sacking()) for q in (-1, 1)]
M["jaw-saws"] = jaws
M["silent-foam"] = lambda t: (box(t, (0, 0, 0), (50, 34, 3), wd(), .4), [at(t, (-12 + (k % 2) * 24, -7.4 + (k // 2 % 2) * 14.8, 3 + (k // 4) * 11), lambda k=k: box(t, (0, 0, 0), (22, 13.4, 10.6), _foam(), 1.2)) for k in range(6)])
def _foam(): s = Stuff("foam"); n = s.cells(1.5, "Distance"); c = s.mix(s.step(n, .1, .6), "#f4f0ea", "#d8d0c6"); return s.done(c, .85, 0., n, .35)
# Explorer's things
M["hum-mask"] = lambda t: ([at(t, (q * 3.4, -2, .9), lambda: (t.turned(curve([[.05, 2.4], [.55, 2.2], [.85, 1.2], [.8, .4], [1.2, .1], [1.2, -.5], [.05, -.6]], 4), bw(), 26), ring(t, .5, .12, cord(), (0, 0, -.8), (0, 1, 0), 16, 6)), (q * .3, -1, .1)) for q in (-1, 1)], t.tube(curve([(-3.4, -1.0, .6), (-6, 3, .2), (0, 6, .2), (6, 3, .2), (3.4, -1.0, .6)], 9), .14, cord(), 6), setattr(t, "held", ("palm",)))


def armour(t):
    s, l = ch(), lea()
    for y0, k_ in ((-1, 1), (1, .97)): pass
    t.sheet([[(r * 1.0 * math.cos(a), r * .66 * math.sin(a), z) for a in np.arange(60) / 60 * TAU] for r, z in curve([[15, 0], [14.4, 10], [15.6, 22], [17.4, 34], [15, 43], [8.4, 47]], 5)], l, round_v=True, smooth=80); t.sheet([[(r * .96 * math.cos(a), r * .62 * math.sin(a), z) for a in np.arange(60) / 60 * TAU] for r, z in curve([[15, 0], [14.4, 10], [15.6, 22], [17.4, 34], [15, 43], [8.4, 47]], 5)], l, round_v=True, smooth=80, flip=True)
    for row, (z, r) in enumerate(((7, 14.8), (15, 15.0), (23, 15.8), (31, 17.0))): [at(t, (r * math.cos(a), r * .66 * math.sin(a), z), lambda k=k: plate_of_shell(t, 0, 0, -.6, 11, 12.4, 2.2, s if (k + row) % 3 else cg(), k + row * 7), (math.cos(a), math.sin(a) / .66, .12), 0) for k, a in enumerate(-math.pi / 2 + (np.arange(9) - 4) * TAU / 9)]
    for q in (-1, 1): at(t, (q * 18.4, 0, 40), lambda: [plate_of_shell(t, 0, 0, -1 - j * 2.0, 15 - j, 17 - j * 1.4, 5, s if j else cg(), j + 3, 3 if j == 0 else 0) for j in range(3)], (q * .8, 0, 1)); 
    t.tube(curve([(15.2, 0, 1.6), (0, -10.2, 1.6), (-15.2, 0, 1.6), (0, 10.2, 1.6)], 9, True), 1.5, lea(), 7, flat=.35, closed=True); t.held = None
M["shell-suit"] = armour
M["red-lamp"] = lambda t: (lantern(t, iron(.5), RED, "#ff5a48", 4, 13, 6, "dome"),)
M["claw-boots"] = lambda t: boots(t, lea(), rubber(), ch(), 24, lambda: [claw(t, (x, y, .4), l, ch(), a, hook=.7) for x, y, l, a in ((-3, -11, 6, -1.9), (0, -12, 6.6, -1.57), (3, -11, 6, -1.25), (0, 10.5, 4.6, 1.57))])
M["fields-map"] = lambda t: earth.chart(t, 34, 26, earth.leather("#b8925c", "#8a6638"), plain("#2a1a10", .8), plain("#a8281c", .6), 17, None, (.45, .3), .7)
M["tremor-plate"] = lambda t: (setattr(t, "glow", DIM), t.turned(curve([[.05, 0], [6, 0], [7.2, .4], [7.4, 1.4], [6.8, 1.5], [5.8, .9], [.05, .5]], 5), ch(), 56), [ring(t, r, .06, bone(), (0, 0, .62 + r * .03), many=50, sides=5) for r in (1.6, 3.2, 4.8)], t.ball((1.1, -.8, 1.1), .8, rj(), "glow", 22, (1.05, 1, .75)), setattr(t, "held", ("palm",)))
M["acid-pen"] = lambda t: (setattr(t, "glass", "#e4ecd4"), t.tube([(0, y, .9) for y in (7, 6.6, 3)], [.6, .8, .8], brass(.2), 20, smooth=40), t.tube([(0, y, .9) for y in (3, -2)], .72, plain("#eee", .04), 24, "glass"), t.tube([(0, y, .9) for y in (2.7, -1.7)], .5, plain("#c8d024", .04, 0., "#e8f070"), 18), t.tube([(0, y, .9) for y in (-2, -4.6, -5.6, -7.2)], [.8, .74, .4, .1], brass(.2), 20, smooth=40), t.tube([(.9, 6.4, 1.2), (1.05, 3.6, 1.2)], .16, brass(.2), 7), [ring(t, .84, .1, brass(.2), (0, y, .9), (0, 1, 0), 26, 7) for y in (3, -2)], setattr(t, "held", ("palm",)))
M["jelly-patch"] = lambda t: (setattr(t, "glow", DIM), t.sheet([[(5.4 * k * math.copysign(abs(math.cos(a)) ** .6, math.cos(a)), 4 * k * math.copysign(abs(math.sin(a)) ** .6, math.sin(a)), .1 + 1.0 * (1 - k ** 4) + .12 * math.sin(a * 5) * k * (1 - k)) for a in np.arange(60) / 60 * TAU] for k in np.linspace(1, .02, 16)], rj(), "glow", round_v=True, smooth=85), box(t, (0, 0, 0), (12.6, 9.6, .22), cloth("#d8d0bc", "#ece6d6", 9), .08), setattr(t, "held", ("palm",)))
M["gatherers-stew"] = lambda t: (t.turned([[.05, 0], [5.4, 0], [5.6, .3], [5.6, 2.6], [5.2, 2.9], [5.2, 3.3], [5.4, 3.5], [5.4, 7.6], [5.6, 7.9], [5.2, 8.1], [5.0, 7.4], [5.0, 6.4]], tn(), 48, smooth=40), t.turned(curve([[5.05, 6.5], [3, 6.7], [.05, 6.8]], 3), plain("#6a3a1c", .25, 0., "#8a5228"), 40), [lump(t, (3.4 * math.cos(k * 2.4) * (.4 + .1 * (k % 6)), 3.4 * math.sin(k * 2.4) * (.4 + .1 * (k % 6)), 6.8), .7, k, plain(("#a84a1c", "#c8a868", "#4a2414")[k % 3], .4), (1.1, 1, .7), .2, 14) for k in range(12)], t.tube([(5.68 * math.cos(a), 5.68 * math.sin(a), 1.4) for a in np.arange(50) / 50 * TAU], .2, copper(.2), 7, closed=True), at(t, (6.6, 4.4, .2), lambda: (t.turned([[.05, 0], [5.2, 0], [5.3, .3], [.05, .3]], tn(), 40), ring(t, .9, .14, tn(), (2.6, 0, .4), many=20, sides=6)), (-.5, -.4, 1)), setattr(t, "held", ("palm",)))
M["resin-gun-line"] = lambda t: (t.tube([(0, y, 3) for y in (9, 8.6, 0, -4, -6)], [1.8, 2.4, 2.4, 2.1, 1.2], brass(.3), 34, smooth=40), [ring(t, 2.5, .3, brass(.3), (0, y, 3), (0, 1, 0), 36, 8) for y in (8, 0)], t.tube([(0, -6, 3), (0, -8.4, 3)], [1.0, .7], ch(), 18), t.ball((0, 4, 4.9), 2.0, flesh("#6a686c", "#8f8a8c", .3, "#4a4448"), many=26, squash=(.8, 1.5, .8)), t.tube(curve([(0, 7, 1.2), (0, 8, -3), (0, 9, -7)], 5), [.9, 1.1, 1.2, 1.2, 1.2, 1.2, 1.2, 1.1, 1.0, .9, .7], lea(), 14), t.tube(curve([(0, 3, 1), (0, 2, -1.4), (0, 4, -2.6), (0, 6.6, -2)], 5), .22, brass(.3), 7), t.tube(curve([(0, -8.4, 3), (.4, -13, 2.2), (-1, -18, -.4), (2, -22, -3)], 7), .16, sk(), 6), setattr(t, "held", ("stem", -4)))
FINE = {"painted-shell", "row-of-stones", "borrowed-hum", "empty-cell", "doorknob", "mayors-chain", "moon-cheese", "queens-milk", "queens-tooth", "silence-gland"}
if __name__ == "__main__": every(M, FINE)
