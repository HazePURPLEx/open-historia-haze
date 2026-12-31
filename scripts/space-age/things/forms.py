# Open Historia — forms that many things share: boxes, casks, sacks, bottles, books, shells (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Each adds itself to a Thing (shape.py). Centimetres, z up, the foot at 0 unless it says otherwise.
import math
import random
import numpy as np
from shape import TAU, Matrix, Vector, curve, shift, turn

circle = lambda r, n=40, x=0., y=0., z=0., k=1.: [(x + r * math.cos(a), y + r * k * math.sin(a), z) for a in np.arange(n) / n * TAU]
flat = lambda r, n=32, x=0., y=0., k=1.: [(x + r * math.cos(a), y + r * k * math.sin(a)) for a in np.arange(n) / n * TAU]
towards = lambda way: Vector(way).to_track_quat("Z", "Y").to_matrix().to_4x4()


def box(t, at, size, stuff, bevel=None, skin="solid"):
    """`at`: the middle of its foot."""
    x, y, z = at; w, d, h = size; b = bevel if bevel is not None else min(w, d, h) * .08
    with t.moved(shift(x, y, z + h / 2)): t.plate([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], h, stuff, bevel=min(b, min(w, d, h) * .45), skin=skin)


def ring(t, r, thick, stuff, at=(0, 0, 0), way=(0, 0, 1), many=48, sides=10, skin="solid"):
    with t.moved(shift(*at) @ towards(way)): t.tube(circle(r, many), thick, stuff, sides, closed=True, skin=skin)


def rod(t, a, b, r, stuff, sides=12, skin="solid"): t.tube([tuple(np.asarray(a, float) + (np.asarray(b, float) - np.asarray(a, float)) * k) for k in (0, .5, 1)], r, stuff, sides, skin=skin)


def rope(t, path, r, stuff, strands=3, winds=.9, closed=False):
    """Strands wound round each other along a path. `winds`: turns for each `r` * 10 of its length."""
    P = np.asarray(path, float); d = np.linalg.norm(np.diff(P, axis=0), axis=1); far = np.concatenate([[0], np.cumsum(d)]); n = max(12, int(far[-1] / (r * .9))); s = np.linspace(0, far[-1], n); C = np.stack([np.interp(s, far, P[:, k]) for k in range(3)], 1); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = np.cross(T[0], [.3, .2, 1.]); u /= np.linalg.norm(u); U = []
    for q in T: u = u - q * u.dot(q); u /= np.linalg.norm(u); U.append(u.copy())
    U = np.array(U); V = np.cross(T, U)
    for k in range(strands): a = TAU * k / strands + s / (r * 10) * winds * TAU; t.tube(C + (U * np.cos(a)[:, None] + V * np.sin(a)[:, None]) * r * .52, r * .56, stuff, 6)


def coil(t, r, thick, stuff, turns=5, at=(0, 0, 0), layers=1):
    x, y, z = at; line = []
    for l in range(layers):
        for a in np.linspace(0, TAU * turns, int(22 * turns)): line.append((x + (r - l * thick * 1.8 + .12 * math.sin(a * 1.7)) * math.cos(a), y + (r - l * thick * 1.8 + .12 * math.cos(a * 2.3)) * math.sin(a), z + thick + (a / TAU if l % 2 == 0 else turns - a / TAU) * thick * 1.75))
    rope(t, line, thick, stuff)


def lump(t, at, r, seed, stuff, squash=(1, 1, .8), rough=.22, many=22, skin="solid", smooth=60, facets=0):
    """A stone, a loaf, a lump of anything. `facets`: broken flat on so many sides."""
    g = random.Random(seed); f = [(Vector((g.gauss(0, 1), g.gauss(0, 1), g.gauss(0, 1))).normalized(), g.uniform(1.5, 4.5), g.uniform(0, 6), g.uniform(.3, 1)) for _ in range(7)]; cuts = [(Vector((g.gauss(0, 1), g.gauss(0, 1), g.gauss(0, 1))).normalized(), g.uniform(.62, .9)) for _ in range(facets)]; L = []
    for th in np.linspace(.02, math.pi - .02, many // 2 + 2):
        row = []
        for a in np.arange(many) / many * TAU:
            d = Vector((math.sin(th) * math.cos(a), math.sin(th) * math.sin(a), -math.cos(th))); k = 1 + rough * sum(w * math.sin(d.dot(v) * q + p) for v, q, p, w in f) / 2.4
            for v, c in cuts:
                e = d.dot(v)
                if e > .05: k = min(k, c / e)
            row.append((at[0] + d.x * r * k * squash[0], at[1] + d.y * r * k * squash[1], at[2] + d.z * r * k * squash[2]))
        L.append(row)
    return t.sheet(L, stuff, skin, round_v=True, smooth=smooth)


def gem(t, at, r, high, sides, stuff, skin="solid", way=(0, 0, 1), foot=.2):
    """A crystal: straight sides and a point."""
    with t.moved(shift(*at) @ towards(way)): t.turned([[.01, -foot * r], [r * .75, 0], [r, high * .12], [r * .92, high * .68], [r * .05, high]], stuff, sides, skin, smooth=12)


def bottle(t, line, stuff, thick=.18, many=48, skin="glass", smooth=80):
    """A vessel open at the top, out of its outer line [[r, z], …] from the foot up: with an inside."""
    inner = [[max(.02, r - thick), z + (thick if k == 0 else 0)] for k, (r, z) in enumerate(line)]; t.turned([[.02, line[0][1]], *line, *inner[::-1], [.02, line[0][1] + thick]], stuff, many, skin, smooth=smooth)


def cork(t, at, r, high, stuff): t.turned([[.02, 0], [r * .9, 0], [r, high * .15], [r * 1.05, high * .9], [r * .95, high], [.02, high]], stuff, 24) if at == (0, 0, 0) else _at(t, at, lambda: cork(t, (0, 0, 0), r, high, stuff))
def _at(t, at, make, way=(0, 0, 1), spin=0.):
    with t.moved(shift(*at) @ towards(way) @ turn("Z", spin)): make()


at = _at


def cask(t, r, h, wood, iron, staves=16, bulge=.13, hoops=(.08, .24, .76, .92), lid=True):
    """Standing on its end."""
    for k in range(staves):
        a0, a1 = TAU * k / staves + .012, TAU * (k + 1) / staves - .012; L = []
        for u in np.linspace(0, 1, 9): q = r * (1 - bulge + bulge * math.sin(math.pi * u) ** .8); z = u * h; L.append([(q * math.cos(a), q * math.sin(a), z) for a in np.linspace(a0, a1, 4)] + [((q - r * .10) * math.cos(a), (q - r * .10) * math.sin(a), z) for a in np.linspace(a1, a0, 4)])
        t.sheet(L, wood, round_v=True, smooth=30)
    for u in hoops: q = r * (1 - bulge + bulge * math.sin(math.pi * u) ** .8); t.turned([[q * .99, u * h - h * .03], [q * 1.025, u * h - h * .03], [q * 1.03, u * h + h * .03], [q * .99, u * h + h * .03]], iron, 48, smooth=30)
    for z in ((h * .035, h * .965) if lid else (h * .035,)):
        n = 5; q = r * (1 - bulge) * .93
        for k in range(n): x0, x1 = -q + 2 * q * k / n, -q + 2 * q * (k + 1) / n; m = (x0 + x1) / 2; s = math.sqrt(max(.01, q * q - m * m)); box(t, (m, 0, z - h * .012), (x1 - x0 - .06, 2 * s, h * .025), wood, .05)


def crate(t, w, d, h, wood, nail=None, slats=4, gap=.35, top=False, posts=True, thick=None):
    """Open at the top (`top`: shut), of slats round four posts."""
    k = thick or min(w, d) * .035; each = h / slats
    for n in range(slats):
        z = n * each
        for s in (-1, 1): box(t, (0, s * (d / 2 - k / 2), z), (w, k, each - gap), wood, k * .15); box(t, (s * (w / 2 - k / 2), 0, z), (k, d - 2 * k, each - gap), wood, k * .15)
    many = max(3, int(d / (h / slats)));
    for n in range(many): box(t, (0, -d / 2 + (n + .5) * d / many, .02), (w - 2 * k, d / many - gap, k), wood, k * .15)
    if top:
        for n in range(many): box(t, (0, -d / 2 + (n + .5) * d / many, h), (w, d / many - gap, k), wood, k * .15)
    if posts:
        p = k * 1.7
        for x in (-1, 1):
            for y in (-1, 1): box(t, (x * (w / 2 - k - p / 2), y * (d / 2 - k - p / 2), k), (p, p, h - k), wood, p * .1)
    if nail:
        for n in range(slats):
            for x in (-1, 1):
                for s in (-1, 1): t.ball((x * (w / 2 - k * 1.9), s * d / 2, (n + .5) * each), k * .28, nail, many=8, squash=(1, .5, 1)); t.ball((x * w / 2, s * (d / 2 - k * 1.9), (n + .5) * each), k * .28, nail, many=8, squash=(.5, 1, 1))


def sack(t, at, w, h, stuff, seed=1, tie=None, open_=False):
    """A full sack, tied at its neck, or `open_` with its rim rolled down."""
    g = random.Random(seed); f = [g.uniform(0, 6) for _ in range(6)]; L = []; prof = [(.02, 0), (.62, 0), (.9, .06), (1, .2), (.98, .42), (.88, .6)] + ([(.80, .72), (.86, .80), (.94, .80), (.95, .73), (.88, .70)] if open_ else [(.62, .74), (.26, .82), (.17, .86), (.24, .92), (.40, 1.0), (.30, .99), (.05, .90)])
    for r, z in curve([(a, b, 0) for a, b in prof], 4)[:, :2]:
        L.append([(at[0] + r * w / 2 * (1 + .07 * math.sin(2 * a + f[0] + z * 3) + .05 * math.sin(3 * a + f[1]) + (.16 * abs(math.sin(5 * a + f[2])) * min(1, max(0, (z - .55) * 4)) if not open_ else .03 * math.sin(7 * a + f[3]))) * math.cos(a), at[1] + r * w / 2 * .82 * (1 + .07 * math.sin(2 * a + f[4] + z * 2) + .05 * math.sin(3 * a + f[5])) * math.sin(a), at[2] + max(0, z) * h * (1 + .02 * math.sin(3 * a + f[1]))) for a in np.arange(40) / 40 * TAU])
    t.sheet(L, stuff, round_v=True, smooth=70)
    if tie and not open_: t.tube([(at[0] + w * .10 * math.cos(a), at[1] + w * .085 * math.sin(a), at[2] + h * .855 + .012 * h * math.sin(a / 3)) for a in np.linspace(0, TAU * 3, 60)], w * .014, tie, 6)


def book(t, w, d, h, cover, pages, clasp=None):
    box(t, (0, 0, 0), (w, d, h * .1), cover, h * .04); box(t, (0, 0, h * .9), (w, d, h * .1), cover, h * .04); box(t, (w * .02, 0, h * .1), (w * .94, d * .95, h * .8), pages, h * .02); t.sheet([[(-w / 2 - .12 * h * math.cos(a) * 1.4 + .02, y, h / 2 + h / 2 * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 9)] for y in np.linspace(-d / 2, d / 2, 12)], cover, smooth=60)
    for y in (-.32, -.1, .1, .32): rod(t, (-w / 2 - .17 * h, y * d, h * .1), (-w / 2 - .17 * h, y * d, h * .9), h * .05, cover, 8)
    if clasp:
        for y in (-.28, .28): box(t, (w / 2 + .02 * h, y * d, h * .02), (h * .10, d * .10, h * .96), clasp, h * .03); box(t, (w * .40, y * d, h * .97), (w * .22, d * .10, h * .07), clasp, h * .02)
        for x in (-1, 1):
            for y in (-1, 1): box(t, (x * w * .45, y * d * .455, h * .965), (w * .10, d * .09, h * .07), clasp, h * .02)


def scroll(t, long, r, paper, rod_=None, tie=None, open_=0., seed=1):
    """Lies along x. `open_`: how much of the sheet lies unrolled before it."""
    L = []; turns = 3.2
    for a in np.linspace(0, TAU * turns, 70): q = r * (.45 + .55 * a / (TAU * turns)); L.append([(x, -q * math.sin(a), r - q * math.cos(a) * 1.) for x in (-long / 2, -long / 6, long / 6, long / 2)])
    if open_:
        for k in np.linspace(.05, 1, 12): L.append([(x, -open_ * k, .06 + .25 * r * (k ** 6) + .05 * math.sin(k * 9 + seed)) for x in (-long / 2, -long / 6, long / 6, long / 2)])
    t.sheet(L, paper, smooth=70); t.sheet([[(p[0], p[1], p[2] + .04) for p in row] for row in L], paper, smooth=70, flip=True)
    if rod_: rod(t, (-long / 2 - r * .8, 0, r), (long / 2 + r * .8, 0, r), r * .28, rod_); [t.ball((s * (long / 2 + r * .9), 0, r), r * .42, rod_, many=16) for s in (-1, 1)]
    if tie: [ring(t, r * 1.05, r * .07, tie, (x, 0, r), (1, 0, 0), 28, 6) for x in (-.12 * r, .12 * r)]


def coin(t, at, r, stuff, seed=0, mark=5, lean=(0, 0)):
    with t.moved(shift(*at) @ turn("Z", seed * 1.7) @ turn("X", lean[0]) @ turn("Y", lean[1])):
        h = r * .13; t.turned([[.02, 0], [r * .92, 0], [r, h * .3], [r, h * .7], [r * .92, h], [r * .82, h * .82], [.02, h * .84]], stuff, 32, smooth=40)
        if mark: t.tube([(r * .5 * math.cos(a) * (1 + .22 * math.cos(mark * a)), r * .5 * math.sin(a) * (1 + .22 * math.cos(mark * a)), h * .86) for a in np.arange(60) / 60 * TAU], r * .05, stuff, 6, closed=True)


def heap(t, at, wide, deep, high, many, make, seed=1):
    """Lets `make(k, (x, y, z), luck)` lay many small things in a heap."""
    g = random.Random(seed)
    for k in range(many):
        a, q = g.uniform(0, TAU), math.sqrt(g.random()); x, y = wide / 2 * q * math.cos(a), deep / 2 * q * math.sin(a); make(k, (at[0] + x, at[1] + y, at[2] + high * (1 - q ** 1.6) * g.uniform(.55, 1)), g)


def conch(t, stuff, long=30., wide=.32, turns=6., spikes=0, lip=1.35, skin="solid"):
    """A sea shell. Lies along x with its mouth to the front and its point at -x."""
    L = []; n = int(turns * 26)
    for k in range(n + 1):
        u = k / n; a = TAU * turns * u + .9; grow = math.exp(2.9 * (u - 1)); q = long * wide * grow; r = q * .54; late = max(0, (u - .86) / .14); r *= 1 + (lip - 1) * late ** 1.5; x = -long * .5 + long * (.70 * grow ** .52 - .13); row = []
        for b in np.arange(28) / 28 * TAU:
            e = q * .50 + r * math.cos(b) * (1 + .34 * spikes * max(0, math.cos(b - .75)) ** 6 * max(0, math.cos(a * 3)) ** 4); long_ = r * (1.12 + .95 * late * max(0, math.sin(b)) + .5 * max(0, math.sin(b)) * grow); row.append((x + long_ * math.sin(b), e * math.cos(a), e * math.sin(a)))
        L.append(row)
    return t.sheet(L, stuff, skin, round_v=True, smooth=80)


def scallop(t, r, stuff, at=(0, 0, 0), ribs=13, deep=.28, m=None, skin="solid", thick=.05):
    """Half a fan shell, open side up, its hinge to the front."""
    A = np.linspace(-1.42, 1.42, ribs * 5 + 1); rows = []
    for side in (0, 1):
        L = []
        for q in np.linspace(.02, 1, 15):
            row = []
            for a in A: far = 2 * r * max(.05, math.cos(a)) ** .62 * q * (.97 + .03 * math.cos(a / 1.42 * math.pi * ribs)); x, y = far * math.sin(a) * .92, far * math.cos(a) - r; row.append((at[0] + x, at[1] + y, at[2] + r * deep * ((x * x + y * y) / (r * r)) ** 1.1 + r * .030 * q * math.cos(a / 1.42 * math.pi * ribs) + side * r * thick))
            L.append(row)
        rows.append(L)
    t.sheet(rows[0] + rows[1][::-1], stuff, skin, smooth=60)
    for s in (-1, 1): t.sheet([[(at[0] + s * r * x, at[1] - r * (1 + y), at[2] + r * deep * 1.05 + z) for x, y in ((0, -.10), (.34, -.13), (.36, .02), (0, .05))] for z in (0, r * thick)], stuff, skin, smooth=30)


def drape(t, w, d, stuff, high, seed=1, thick=.12, many=46):
    """A cloth lying over something: `high(x, y)` is how high it lies."""
    X, Y = np.linspace(-w / 2, w / 2, many), np.linspace(-d / 2, d / 2, max(12, int(many * d / w))); top = [[(x, y, high(x, y) + thick) for y in Y] for x in X]; t.sheet(top, stuff, smooth=80); t.sheet([[(x, y, high(x, y)) for y in Y] for x in X], stuff, smooth=80, flip=True)


def folded(t, w, d, h, stuff, layers=5, seed=1, at=(0, 0, 0)):
    """A folded cloth: layers with round folds at the front."""
    g = random.Random(seed); each = h / layers
    for k in range(layers):
        x0 = g.uniform(-.15, .15); z = at[2] + k * each; L = []
        for x in np.linspace(-w / 2, w / 2, 14): L.append([(at[0] + x + x0, at[1] - d / 2 + yy + .08 * math.sin(x * .9 + k), zz + .10 * math.sin(x * .6 + k * 2) * each) for yy, zz in [(each * .55 * (1 - math.sin(a)), z + each * .5 - each * .46 * math.cos(a)) for a in np.linspace(0, math.pi, 7)] + [(d * .5, z + each * .96), (d, z + each * .94), (d, z + each * .5), (d, z + each * .04), (d * .5, z + each * .04)]])
        t.sheet(L, stuff, round_v=True, smooth=60)


def rolled(t, long, r, stuff, core=None, turns=4):
    """A roll of cloth lying along x, its end hanging a little."""
    L = [];
    for a in np.linspace(0, TAU * turns, 100): q = r * (.25 + .75 * a / (TAU * turns)); L.append([(x, q * math.sin(a), r + q * math.cos(a) * -1) for x in np.linspace(-long / 2, long / 2, 8)])
    L += [[(x, -k * r * 1.5, .1 + .08 * math.sin(x * .7 + k * 5)) for x in np.linspace(-long / 2, long / 2, 8)] for k in np.linspace(.05, 1, 8)]; t.sheet(L, stuff, smooth=80); t.sheet([[(p[0], p[1], p[2] + .09) for p in row] for row in L], stuff, smooth=80, flip=True)
    if core: rod(t, (-long / 2 - .8, 0, r), (long / 2 + .8, 0, r), r * .24, core, 16)


def tag(t, at, w, h, stuff, string, to=None):
    with t.moved(shift(*at)): t.plate([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h * .3), (w * .25, h / 2), (-w * .25, h / 2), (-w / 2, h * .3)], .12, stuff, [flat(w * .08, 10, 0, h * .32)], .03)
    if to: t.tube(curve([(at[0], at[1] + h * .32, at[2]), tuple((np.array(at) + np.array(to)) / 2 + [0, 0, .3]), to], 6), .06, string, 5)


def feet(t, w, d, r, stuff, z=0): [t.ball((x * w / 2, y * d / 2, z + r * .8), r, stuff, many=14) for x in (-1, 1) for y in (-1, 1)]
def rivets(t, points, r, stuff): [t.ball(p, r, stuff, many=8) for p in points]
def knob(t, at, way, r, stuff, teeth=14):
    with t.moved(shift(*at) @ towards(way)): t.turned([[.02, 0], [r * .5, 0], [r * .5, r * .3], [r, r * .4], [r, r * .95], [r * .85, r * 1.1], [.02, r * 1.1]], stuff, teeth * 4, bend=lambda q, z, a, n: (q * (1 + (.05 * math.cos(teeth * a) if q > r * .8 else 0)), z), smooth=40)


def dial(t, at, way, r, rim, face, hand=None, a=.8):
    with t.moved(shift(*at) @ towards(way)):
        t.turned([[.02, 0], [r, 0], [r, r * .35], [r * .9, r * .42], [r * .84, r * .3], [r * .84, r * .2]], rim, 40, smooth=35); t.turned([[.02, r * .2], [r * .85, r * .2]], face, 32)
        for k in range(12): c, s = math.cos(TAU * k / 12), math.sin(TAU * k / 12); rod(t, (r * .66 * c, r * .66 * s, r * .22), (r * .78 * c, r * .78 * s, r * .22), r * .03, rim, 5)
        if hand: rod(t, (0, 0, r * .26), (r * .6 * math.cos(a), r * .6 * math.sin(a), r * .26), r * .04, hand, 6); t.ball((0, 0, r * .26), r * .09, hand, many=10)
