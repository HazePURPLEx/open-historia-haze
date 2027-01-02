# Open Historia — made worlds: how the Hurn's forge looks when people work in it (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# The first corner of the street in full: armour on its ribs, a second layer of front over the opening, the signs, and everything the smiths use and leave about. street.py `forge` calls it, within its own frame: X along the street (0 is the far end), D into the forge (0 is the street's edge), z up.
# Real things come from things.npz (things.py, Poly Haven, CC0); the rest is drawn here.
import os
import numpy as np
from clay import *
import street as S

BRONZE, GOLDEN = S.BRONZE * .5, S.GOLDEN * .55   # (old bronze: what is polished shines enough by itself)
_held = None
def thing(n, name, at, turn=0., k=1., real="forged", tint=(1., .86, .74), own=.55, dim=1., metal=True, roll=0.):
    """A real thing on its foot at `at`. own: how much of its own colour it keeps; tint: which way the rest goes."""
    global _held; _held = _held or dict(np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "things.npz"))); q = lambda key: _held[f"{name}.{key}"]; c = (q("c") / 255.) ** 2; l = c @ np.array((.25, .6, .15)); dye = np.clip((c * own + l[:, None] * np.array(tint) * (1 - own)) * dim, .004, .8)
    was, n.real = n.real, real; n.push(at, turn, k, roll); n.add(q("p").astype(float), q("n") / 127., q("t").astype("i4"), dye, STEEL if metal else CLAY, .42); n.pop(); n.real = was; return n


def chain(n, a, b, sag=0., link=.075, r=.0085, dye=None):
    """A chain from a to b, its links each a quarter turned to the last."""
    a, b = np.asarray(a, float), np.asarray(b, float); long = np.linalg.norm(b - a) + sag; m = max(2, int(long / (link * .74))); t = (np.arange(m) + .5) / m; mid = a + (b - a) * t[:, None]; mid[:, 2] -= 4 * sag * t * (1 - t); d = unit(np.gradient(np.vstack([a, mid, b]), axis=0)[1:-1]); w = np.linspace(0, TAU, 9)[:-1]; dye = S.IRON2 if dye is None else dye
    for i in range(m):
        s = unit(np.cross(d[i], (1., .3, .1))); u = np.cross(d[i], s); s = s if i % 2 else u; n.tube(mid[i] + d[i] * (np.cos(w) * link * .62)[:, None] + s * (np.sin(w) * link * .32)[:, None], r, 5, dye, STEEL, .4, shut=True)


def hook(n, at, k=1.):
    x, y, z = at; n.ball((x, y, z), .045 * k, BRONZE, STEEL, 6, .4); n.tube(S.bend((x, y, z), (x, y, z - .10 * k), (x + .07 * k, y, z - .19 * k), (x, y, z - .27 * k), (x - .08 * k, y, z - .20 * k), many=16), np.linspace(.020, .007, 16) * k, 7, S.IRON2, STEEL, .35)


def scales(n, way, r, first, last, many=6):
    """Armour on a rib: plates one over the other like scales, each drawn to a point below and edged with bronze. way: its points (X, D, z); r: its thickness at each."""
    for j in range(many):
        i = int(round(S.mix(first, last, j / max(1, many - 1)))); c, d = way[i], unit(way[i + 1] - way[i - 1]); o = np.array([0, -d[2], d[1]]); long = np.linalg.norm(way[last] - way[first]) / many * 1.35; R = r[i] * 1.12; tone = S.mix(S.IRON, S.LAVAROCK, .15 + .3 * S._h(j, way[0][0], 9))
        def at(a, v, out=0.): z = (v - .5) * long - (1 - v) * .16 * (1 - np.abs(a / 1.75) ** 1.3); q = R * (1.20 - .18 * v) + out; return tuple(c[k] + d[k] * z + ((1., 0, 0)[k] * np.sin(a) + o[k] * np.cos(a) * .86) * q for k in range(3))
        n.real = "worn" if j % 2 else "forged"; n.sheet(lambda u, v: at((u - .5) * 3.5, v), 16, 4, lambda u, v: tuple(S.mix(tone[k] * .8, .15, .7 * np.exp(-v * 11)) * np.ones_like(u) for k in range(3)), STEEL, False, .42); n.real = None
        a = np.linspace(-1.75, 1.75, 19); n.tube(np.stack(at(a, 0 * a, .006), -1), .013, 6, BRONZE, STEEL, .38)
        for e in (-1.2, 1.2): n.ball([float(q) for q in at(np.array(e), np.array(.28), .006)], .020, BRONZE, STEEL, 5, .4)


def shoe(n, X, D):
    """What a rib stands on: an eight-sided block in steps, its bolts, worn bright where feet knock against it."""
    n.push((X, D, 0), TAU / 16); n.real = "forged"; n.lathe([(0, .50), (.09, .50), (.13, .46), (.15, .42), (.46, .39), (.48, .43), (.56, .43), (.60, .38), (.74, .33), (.76, .2)], 8, lambda u, v: tuple(S.mix(c, .13, .6 * np.exp(-((v - .15) / .04) ** 2) + .5 * np.exp(-((v - .62) / .04) ** 2)) * np.ones_like(u) for c in S.IRON), STEEL, rough=.42); n.real = None
    for a in np.arange(8) * TAU / 8 + TAU / 16: n.ball((np.cos(a) * .44, np.sin(a) * .44, .125), .026, BRONZE, STEEL, 5, .4)
    n.pop()


def sign(n, at, k=1.):
    """The smiths' sign over the street: a round shield on a bent arm, a horned head over an anvil on both sides, lit from above."""
    X, D, z = at; n.tube(S.bend((X, D + 1.5, z + 1.1), (X, D + .9, z + 1.25), (X, D + .2, z + 1.15), (X, D - .1, z + .98), many=18), .035, 8, S.IRON2, STEEL, .4); n.tube(S.bend((X, D + 1.5, z + .55), (X, D + 1., z + .75), (X, D + .55, z + 1.18), many=12), .022, 7, BRONZE, STEEL, .4); [chain(n, (X, D + e, z + 1.12 - .05 * (e < 0)), (X, D + e, z + .70)) for e in (-.06, .46)]
    w = np.linspace(0, TAU, 37); D += .2
    for s in (-1, 1): n.real = "worn"; n.sheet(lambda u, v: (X + s * (.045 + .03 * (1 - v ** 2)), D + np.cos(u * TAU) * .62 * v, z + .10 + np.sin(u * TAU) * .62 * v), 28, 5, S.mix(S.IRON, S.HOUSES[0], .5), STEEL, s < 0, .45, shut=True); n.real = None
    n.tube(np.stack([0 * w[:-1] + X, D + np.cos(w[:-1]) * .63, z + .10 + np.sin(w[:-1]) * .63], -1), .045, 9, BRONZE, STEEL, .38, shut=True)
    for s in (-1, 1):
        x = X + s * .09; P = lambda *q: [(x, D + a, z + b) for a, b in q]
        for e in (-1, 1): n.tube(S.bend(*P((e * .05, .18), (e * .20, .26), (e * .34, .22), (e * .36, .44)), many=14), np.linspace(.050, .008, 14), 7, GOLDEN, STEEL, .4)
        n.ball((x, D, z + .14), .09, GOLDEN, STEEL, 8, .4, k=(.5, .9, 1.35)); n.box((x, D, z - .17), (.06, .46, .09), .015, GOLDEN, STEEL, 2, .4); n.box((x, D, z - .30), (.06, .16, .18), .015, GOLDEN, STEEL, 2, .4); n.box((x, D, z - .40), (.06, .30, .06), .012, GOLDEN, STEEL, 2, .4)
    n.box((X, D, z + .82), (.34, .22, .05), .015, S.IRON2, STEEL, 2, .4); [S.light(n, (X + s * .10, D - .09, z + .785), (X + s * .10, D + .09, z + .785), .016, 5.) for s in (-1, 1)]; [S.lamp((X + s * .45, D, z + .75), 7., .1) for s in (-1, 1)]


def cage(n, at, drop=.6, power=28.):
    """A lamp in a cage of bars, on a chain."""
    x, y, z = at; chain(n, (x, y, z), (x, y, z - drop), 0., .06, .007); z -= drop; n.lathe([(.0, .03), (-.03, .10), (-.05, .17), (-.07, .17), (-.07, .05)], 14, S.IRON2, STEEL, (x, y, z), .4); n.ball((x, y, z - .20), .072, S.WARM, GLOW, 8, glow=S.WHITEHOT * 7 * S.LIT, k=(1, 1, 1.35))
    for a in np.arange(7) / 7 * TAU: c, s = np.cos(a), np.sin(a); n.tube(S.bend((x + c * .13, y + s * .13, z - .07), (x + c * .15, y + s * .15, z - .2), (x + c * .10, y + s * .10, z - .34), (x, y, z - .38), many=9), .008, 5, BRONZE, STEEL, .4)
    for q in (.16, .27): w = np.linspace(0, TAU, 17)[:-1]; n.tube(np.stack([x + np.cos(w) * .147, y + np.sin(w) * .147, 0 * w + z - q], -1), .007, 5, BRONZE, STEEL, .4, shut=True)
    S.lamp((x, y, z - .52), power, .12, (1., .60, .28))


def pipes(n, rows, r, dye, flange=1.1, real="rust"):
    """A pipe along points, with rings where its lengths meet."""
    p = np.array(rows, float); q = []
    for i, c in enumerate(p):
        if 0 < i < len(p) - 1: a, b = unit(p[i - 1] - c), unit(p[i + 1] - c); q += [c + a * r * 2 * (1 - t) ** 2 + b * r * 2 * t ** 2 for t in np.linspace(0, 1, 7)]
        else: q.append(c)
    n.real = real; n.tube(np.array(q), r, 12, dye, STEEL, .5)
    for a, b in zip(p, p[1:]):
        long = np.linalg.norm(b - a); d = (b - a) / long
        for t in np.arange(r * 3, long - r * 2, flange): c = a + d * t; n.tube([c - d * .025, c - d * .024, c + d * .024, c + d * .025], [r, r * 1.35, r * 1.35, r], 12, S.mix(dye, BRONZE, .4), STEEL, .45)
    n.real = None


def valve(n, at, r=.11, way=(0, -1., 0)):
    c, d = np.asarray(at, float), np.asarray(way, float); u = unit(np.cross(d, (0, 0, 1.))); v = np.cross(u, d); w = np.linspace(0, TAU, 21)[:-1]; n.tube([c - d * .12, c], .016, 6, S.IRON2, STEEL, .4); n.tube(c + u * np.cos(w)[:, None] * r + v * np.sin(w)[:, None] * r, .014, 7, S.HOUSES[0] * 1.6, STEEL, .5, shut=True); [n.tube([c - (u * np.cos(a) + v * np.sin(a)) * r, c + (u * np.cos(a) + v * np.sin(a)) * r], .009, 5, S.HOUSES[0] * 1.6, STEEL, .5) for a in (0, 1.05, 2.09)]


def cloth(n, x0, x1, D, top, low, dye, seed=0):
    """A cloth over an edge: folds that widen downwards, a worn hem."""
    n.real = "wool"; f = lambda u, v: .012 + .030 * v * np.sin(u * 19 + seed + np.sin(v * 3)) ** 2; hem = lambda u: low + .05 * (S.noise(u * 9, seed, 5) - .5)
    for flip in (False, True): n.sheet(lambda u, v: (S.mix(x0, x1, u) + .02 * np.sin(v * 5 + seed), D - f(u, v) + (.004 if flip else 0), S.mix(top, hem(u), v)), 40, 12, lambda u, v: tuple(c * (.75 + .5 * np.sin(u * 19 + seed + np.sin(v * 3)) ** 2) * (1 + 2.2 * ((v > .84) & (v < .90))) for c in dye), CLAY, not flip, .9)
    n.sheet(lambda u, v: (S.mix(x0, x1, u), D + .25 * v - .012, top + .006 + .008 * np.sin(u * 19 + seed) * (1 - v)), 30, 6, dye, CLAY, False, .9); n.real = None


def helm(n, at, k=1.):
    """A helm with two small horns: a dome with a ridge, a brim, a guard over nose and cheeks."""
    was, n.real = n.real, "worn"; n.push(at, .3, k); n.lathe([(0, .125), (.02, .128), (.03, .116), (.12, .118), (.19, .098), (.235, .060), (.255, .0)], 20, S.IRON2, STEEL, (0, 0, 0), .34); n.tube(S.bend((0, -.128, .06), (0, -.112, .17), (0, -.03, .262), (0, .07, .24), (0, .122, .10), many=16), .012, 6, BRONZE, STEEL, .36); n.lathe([(.022, .117), (.028, .126), (.046, .126), (.052, .117)], 20, BRONZE, STEEL, (0, 0, 0), .36)
    for s in (-1, 1): n.tube(S.bend((s * .10, 0, .14), (s * .19, -.01, .16), (s * .235, -.03, .23), (s * .22, -.05, .33), many=14), np.linspace(.030, .003, 14), 9, S.LAVAROCK, CLAY, .5); n.tube([(s * .108, 0, .142), (s * .125, 0, .147)], .036, 10, BRONZE, STEEL, .36)
    n.pop(); n.real = was


def ingots(n, at, rows=(4, 3, 2), turn=0., hot=()):
    n.push(at, turn); k = 0
    for j, m in enumerate(rows):
        for i in range(m):
            x = (i - (m - 1) / 2) * .115; glow = k in hot; z = j * .068; a, b = .050, .036; l = .17
            q = np.array([(s * w, e * (l - (.012 if h else 0)), z + h) for h, w in ((0, a), (.064, b)) for s in (-1, 1) for e in (-1, 1)]) + [x, 0, 0]; dye, mat, more = (S.FIRE, GLOW, S.FIRE * 4.5) if glow else (S.mix(S.IRON2, BRONZE, .9 * (k % 4 == 1)), STEEL, None)
            for f in ((0, 1, 5, 4), (3, 2, 6, 7), (2, 0, 4, 6), (1, 3, 7, 5), (4, 5, 7, 6)): g = q[list(f)]; m_ = unit(np.cross(g[1] - g[0], g[2] - g[0])); c = g.mean(0) - [x, 0, z + .03]; g, m_ = (g, m_) if m_ @ c > 0 else (g[::-1], -m_); n.add(g, np.tile(m_, (4, 1)), [(0, 1, 2), (0, 2, 3)], dye, mat, .35, more)
            k += 1
    n.pop()


def heap(n, at, wide, high, many, what="coal", seed=0):
    """A heap on the floor: coal and slag, some of it still hot, or cut-offs of iron."""
    r = np.random.default_rng(seed + 50); x, y, z = at
    for k in range(many):
        a, q = r.uniform(0, TAU), np.sqrt(r.uniform()) * wide; c = (x + np.cos(a) * q, y + np.sin(a) * q * .75, z + high * (1 - q / wide) * r.uniform(.5, 1.) + .02)
        if what == "coal": hot = r.uniform() < .10; n.ball(c, r.uniform(.03, .075), S.FIRE if hot else S.COAL * r.uniform(.6, 1.6), GLOW if hot else ROCK, 3, .8, glow=S.FIRE * r.uniform(1, 4) if hot else None, k=(1, r.uniform(.6, 1.1), r.uniform(.5, .9)))
        else: n.box((c[0], c[1], c[2]), (r.uniform(.06, .28), r.uniform(.04, .12), r.uniform(.01, .035)), .004, S.mix(S.IRON2, S.LAVAROCK, r.uniform(0, .7)), STEEL, 1, .5, turn=r.uniform(0, TAU))


def blade(n, at, long=.9, way=(0, 0, 1.), flat=(1., 0, 0), dye=None):
    """A sword as it comes from the grindstone: a leaf of bright steel with a ridge, a bar of bronze, a grip in leather, a knob."""
    c, d, s = np.asarray(at, float), unit(np.asarray(way, float)), unit(np.asarray(flat, float)); o = np.cross(d, s); t = np.array([0, .06, .5, .82, 1.]) * long; w = np.array([.026, .030, .024, .030, .001]); m = np.array([.006, .007, .006, .005, .001]); n.real = "worn"
    for e in (-1, 1):
        for f in (-1, 1): p = np.concatenate([c + d * t[:, None] + o * e * m[:, None], c + d * t[:, None] + s * f * w[:, None]]); i = np.arange(4); tri = np.concatenate([np.stack([i, i + 1, i + 6], 1), np.stack([i, i + 6, i + 5], 1)]); N = unit(o * e + s * f * .22); tri = tri if np.cross(p[1] - p[0], p[6] - p[0]) @ N > 0 else tri[:, ::-1]; n.add(p, np.tile(N, (10, 1)), tri, lin("#a9a39b") if dye is None else dye, STEEL, .22)
    n.real = None; n.tube([c - s * .10 - d * .012, c - d * .004, c + s * .10 - d * .012], [.008, .016, .008], 6, BRONZE, STEEL, .35); n.tube([c, c - d * .15], .013, 7, S.LEATHER, CLAY, .7); n.ball(c - d * .17, .022, BRONZE, STEEL, 6, .35)


def works(n, w, deep, high, arc, ribs=5):
    """All of it. arc(t): how far in and how high the vault is there."""
    fine = np.linspace(0, .97, 900); fy, fz = arc(fine); went = np.concatenate([[0], np.cumsum(np.hypot(np.diff(fy), np.diff(fz)))]); t = np.interp(np.linspace(0, went[-1], 90), went, fine); yy, zz = arc(t); r = .20 * (1.15 - .45 * t); D0 = float(yy[0]); gap = w / (ribs - 1)
    for i in range(ribs): X = i * gap; way = np.stack([0 * t + X, yy, zz], -1); shoe(n, X, D0 + .04); scales(n, way, r, int(np.argmax(zz > 1.05)), int(np.argmax(zz > 4.5)), 7)
    # A second front over the opening: a beam between the ribs, a skirt of plates under it, iron lattice up to the roof with the fire behind it.
    for i in range(ribs - 1):
        a, b = i * gap + .24, (i + 1) * gap - .24; c = (a + b) / 2; B, Z = -.34, 4.15; n.real = "forged"; S.bar(n, (a, B, Z), (b, B, Z), .26, .34, S.IRON2, rough=.4, even=.3); n.real = None; [S.bar(n, (a, B - .145, Z + e), (b, B - .145, Z + e), .03, .035, BRONZE, rough=.4, even=.5) for e in (-.14, .14)]; S.rivets(n, (a + .1, B - .135, Z), (b - .1, B - .135, Z), .19, .024, out=(0, -1, 0))
        m = 7; u = (b - a) / m
        for k in range(m): x = a + u * (k + .5); h = .34 + .12 * (1 - abs(k - 3) / 3); n.real = ("forged", "worn", "forged", "rust")[(k * 3 + i) % 4]; o = B - .15 - .012 * (k % 2); S.plate(n, (x - u * .52, o, Z - .16 - h * .72), (x + u * .52, o, Z - .16 - h * .72), (x + u * .5, o + .03, Z - .12), (x - u * .5, o + .03, Z - .12), .022, .018, S.mix(S.IRON, S.LAVAROCK, .5 * S._h(k, i, 3)), even=.16); p = np.array([(x - u * .52, o - .022, Z - .16 - h * .72), (x, o - .022, Z - .16 - h), (x + u * .52, o - .022, Z - .16 - h * .72)]); [n.add(p[::e], [(0, e * -1., 0)] * 3, [(0, 1, 2)], S.IRON2, STEEL, .4) for e in (1, -1)]; n.real = None; n.ball((x, o - .03, Z - .24), .016, BRONZE, STEEL, 4, .4)
        for x in np.linspace(a + .12, b - .12, 13): S.bar(n, (x, -.24, Z + .16), (x, .34, 5.18), .035, .05, S.IRON, up=(0, 1., 0), even=.5)
        for q in (.35, .7): S.bar(n, (a, S.mix(-.24, .34, q) - .04, S.mix(Z + .16, 5.18, q)), (b, S.mix(-.24, .34, q) - .04, S.mix(Z + .16, 5.18, q)), .04, .06, BRONZE, rough=.4, even=.5)
        cage(n, (c - .55, -.30, Z - .17), .42 + .12 * (i % 2)); chain(n, (c + .45, -.1, Z - .17), (c + .45, -.1, Z - .9 - .25 * (i % 3))); hook(n, (c + .45, -.1, Z - .92 - .25 * (i % 3)))
        if i % 2: chain(n, (c + .8, .3, 4.9), (b + .9, .5, 4.9), .5)
    sign(n, (gap * 2 + .0, D0 - 1.05, 3.35))
    # The step up from the street: a strip of grating over a drain, its edge worn bright.
    for a, b in ((.3, w * .5), (w * .5, w - .2)): S.bar(n, (a, -.42, .035), (b, -.42, .035), .09, .07, S.mix(S.IRON2, np.array([.3, .28, .25]), .5), rough=.3, even=.3); S.bar(n, (a, .10, .035), (b, .10, .035), .07, .07, S.IRON2, rough=.36, even=.3)
    for x in np.arange(.4, w - .2, .085): S.bar(n, (x, -.38, .040), (x, .07, .040), .022, .045, S.IRON, rough=.4, even=.2)
    n.sheet(lambda u, v: (S.mix(.3, w - .2, u), S.mix(-.4, .08, v), .008 + 0 * u), 60, 2, S.COAL * .5, CLAY, False, .9)
    # The counter: straps, a rail for the foot, a cloth of the house, and what is for sale or being mended on it.
    for x in np.arange(8) * w * .74 / 7 + w * .06 - .015: S.bar(n, (x, .545, .05), (x, .545, .93), .07, .03, BRONZE, rough=.42, up=(0, 1., 0), even=.3); S.rivets(n, (x, .525, .14), (x, .525, .84), .14, .012)
    [n.tube([(w * a, .36, .17), (w * b, .36, .17)], .024, 9, GOLDEN, STEEL, .26) for a, b in ((.19, .265), (.655, .79))]; [n.tube([(w * x, .36, .17), (w * x, .50, .17)], .014, 6, BRONZE, STEEL, .4) for x in (.20, .255, .665, .78)]; cloth(n, w * .285, w * .40, .57, 1.055, .50, S.HOUSES[0] * .9, 1)
    T = 1.052; thing(n, "metal_toolbox", (w * .685, 1.06, T), .3, 1.1, "worn", own=.25, dim=.8); thing(n, "brass_goblets", (w * .150, 1.02, T), .4, .95, "bronze", own=.9); thing(n, "pipe_wrench", (w * .59, .84, T + .02), 1.9, .9, "worn", own=.3, roll=np.pi / 2); thing(n, "adjustable_wrench", (w * .775, .74, T + .015), .7, 1.1, "worn", own=.3, roll=np.pi / 2); ingots(n, (w * .485, 1.10, T), (4, 3, 2), .1); [blade(n, (w * .345 + e, .66, T + .035), .62, (.1, 1., 0), (1., 0, 0)) for e in (.10, .28, .46)]
    # Along the street's edge: what waits to be fetched, and where one sits.
    thing(n, "Barrel_01", (w * .305, -.14, .065), .4, 1., "rust", own=.35); thing(n, "barrel_03", (w * .36, .22, .07), 1.4, .95, "painted", own=.35, tint=(1.1, .6, .5)); thing(n, "old_military_crate", (w * .58, -.02, .07), .06, .78, "worn", own=.25); thing(n, "metal_tool_chest", (w * .575, .0, .30), -.12, .9, "painted", own=.2, tint=(1.3, .55, .45)); thing(n, "metal_stool_01", (w * .155, .05, .07), .2, .85, "worn"); thing(n, "metal_stool_01", (w * .83, .55, .03), 1.2, .85, "worn"); thing(n, "hand_truck", (w * .445, .17, .07), .1, .95, "painted", own=.25)
    S.stop(n, (w * .305, -.14, .42), (w * .36, .22, .42), (w * .53, -.02, w * .63, -.02, .46), (w * .155, .05, .30), (w * .83, .55, .30), (w * .445, .2, .40), high=1.2)
    # Inside: the floor that is worked on, racks, carts, the press, the cask of water, the air for the fire.
    B = deep - .1; thing(n, "worn_metal_rack", (.62, B - 1.2, .03), np.pi / 2, 1.1, "rust"); thing(n, "steel_frame_shelves_01", (.50, B - 2.65, .03), np.pi / 2, 1.05, "worn"); thing(n, "tool_cart", (w * .36, 4.5, .03), .5, 1.05, "painted", own=.25, tint=(1.3, .6, .5)); thing(n, "industrial_storage_cart", (w * .865, 5.9, .03), 1.45, 1., "rust"); thing(n, "portable_welding_cart", (w * .93, B - .6, .03), np.pi, 1.05, "painted", own=.5); thing(n, "barrel_stove", (w * .40, B - .75, .03), .3, 1.15, "rust"); thing(n, "old_military_compressor", (w * .285, B - .95, .03), 1.3, .9, "forged"); thing(n, "metal_trash_can", (w * .945, 3.6, .03), 1.5, .85, "rust"); thing(n, "propane_tank", (w * .865, B - .45, .03), .2, 1.3, "painted", own=.4, tint=(1.3, .55, .45))
    n.real = "worn"; S.bar(n, (w * .155, 5.9, .86), (w * .27, 5.9, .86), .72, .07, S.IRON2, rough=.34, even=.25); n.real = None; [S.bar(n, (w * x, 5.9 + e, .03), (w * x, 5.9 + e, .83), .07, .07, S.IRON, up=(0, 1., 0), even=.5) for x in (.165, .26) for e in (-.28, .28)]; thing(n, "drill_press_01", (w * .195, 5.95, .895), 0., 1., "painted", own=.4); ingots(n, (w * .250, 5.9, .895), (2, 1), 1.5); S.stop(n, (.62, B - 2.9, .62, B - .8, .55), (w * .36, 4.5, .62), (w * .865, 5.3, w * .865, 6.5, .62), (w * .93, B - .6, .55), (w * .40, B - .75, .45), (w * .285, B - 1.4, w * .285, B - .6, .42), (w * .945, 3.3, w * .945, 4., .36), (w * .17, 5.9, w * .26, 5.9, .48), high=2.)
    n.lathe([(0, .0), (.02, .40), (.10, .43), (.14, .43), (.15, .41), (.58, .45), (.60, .48), (.66, .48), (.66, .42), (.50, .41), (.5, 0)], 22, S.LAVAROCK, STEEL, (w * .665, 3.3, .03), .5); n.sheet(lambda u, v: (w * .665 + np.cos(u * TAU) * .42 * v, 3.3 + np.sin(u * TAU) * .42 * v, .585 + .004 * np.sin(u * 40 + v * 20)), 20, 4, lin("#141a1c"), STEEL, False, .06, shut=True); S.stop(n, (w * .665, 3.3, .55)); [n.tube([(w * .665 + .1 * e, 3.05 + .1 * e, .45), (w * .665 + .25 * e, 2.84, 1.28)], .014, 6, S.IRON2, STEEL, .4) for e in (-1, 1)]
    for x, d in ((w * .50, 3.0), (w * .82, 4.2)): n.tube([(x - .30, d - .10, .965), (x + .06, d + .05, 1.0)], .013, 6, lin("#4a2f20"), CLAY, .6); n.box((x + .09, d + .06, 1.0), (.07, .16, .07), .012, S.IRON2, STEEL, 2, .3, turn=.35)   # (a hammer laid down on each anvil)
    heap(n, (w * .63 - 1.25, B - 1.05, .03), .55, .32, 70, "coal", 1); heap(n, (w * .73, B - 1.25, .03), .38, .18, 40, "coal", 2); heap(n, (w * .555, 4.9, .03), .55, .10, 34, "iron", 3); heap(n, (w * .22, 2.0, .03), .5, .05, 16, "iron", 4); S.stop(n, (w * .63 - 1.25, B - 1.05, .5), high=.5); ingots(n, (w * .75, 5.6, .03), (6, 5, 4, 3), .2, (17,)); ingots(n, (w * .75, 5.15, .03), (5, 4), .25); S.stop(n, (w * .75, 5.4, .5), high=.5)
    # What stands on the racks: castings, cans, boxes, rolls of leather, helms.
    for k, (d, z) in enumerate([(y, z) for y in (B - 1.52, B - 1.22, B - .92) for z in (.28, .85, 1.41)]):
        if k % 4 == 0: ingots(n, (.62, d, z + .05), (2, 1), np.pi / 2)
        elif k % 4 == 1: n.lathe([(0, 0), (0, .10), (.05, .13), (.14, .12), (.15, .09), (.06, .08)], 14, S.mix(BRONZE, S.IRON, .3 * (k % 3)), STEEL, (.62, d, z + .05), .4)
        elif k % 4 == 2: thing(n, "metal_jerrycan_green", (.62, d, z + .05), .2, .68, "painted", own=.2, tint=(1.2, .6, .5))
        else: thing(n, "metal_toolbox", (.62, d, z + .05), 1.7, .7, "rust", own=.3)
    for z in (.16, .80, 1.44, 2.06):
        for k, d in enumerate((B - 3.0, B - 2.76, B - 2.52, B - 2.28)): i = int(z * 7) + k; n.real = "leather"; (n.tube([(.32, d, z + .12), (.68, d, z + .12)], .085, 11, S.mix(S.LEATHER, lin("#3a241a"), S._h(i, 1, 4)), CLAY, .7) if i % 3 == 0 else helm(n, (.50, d, z + .02), .8) if i % 3 == 1 else ingots(n, (.50, d, z + .03), (2, 1), .2)); n.real = None
    # The ribs end in the back wall on posts with a plinth, and the wall between is of riveted plates.
    for i in range(ribs): X = float(np.clip(i * gap, .2, w - .2)); S.bar(n, (X, deep - .22, .1), (X, deep - .22, 1.95), .34, .30, S.IRON, rough=.45, up=(0, 1., 0), even=.3); S.bar(n, (X, deep - .24, .0), (X, deep - .24, .28), .48, .40, S.IRON2, rough=.4, up=(0, 1., 0), even=.3); S.bar(n, (X, deep - .24, 1.9), (X, deep - .24, 2.08), .44, .38, BRONZE, rough=.4, up=(0, 1., 0), even=.3)
    for i in range(ribs - 1):
        for j in range(2):
            a, b = i * gap + .2 + j * (gap - .4) / 2, i * gap + .2 + (j + 1) * (gap - .4) / 2
            if a < w * .63 + 1.9 and b > w * .63 - 1.9: continue
            for z0, z1, real in ((.08, 1.2, "plates"), (1.25, 2.5, "rust" if (i + j) % 2 else "forged")): n.real = real; S.plate(n, (a + .03, deep - .05, z0), (b - .03, deep - .05, z0), (b - .03, deep - .05, z1), (a + .03, deep - .05, z1), .03, .025, S.mix(S.IRON2, S.LAVAROCK, .3 + .5 * S._h(i, j, int(z0 * 9))), rough=.5, even=.3); n.real = None; [S.rivets(n, (a + .1, deep - .085, z), (b - .1, deep - .085, z), .16, .013, S.IRON2, out=(0, -1, 0)) for z in (z0 + .07, z1 - .07)]
    # Walls: pipes with their valves, a rack of finished blades, boxes, a shield, cloths.
    pipes(n, [(w * .02, B - .72, 3.15), (w * .437, B - .72, 3.15), (w * .437, B - .72, 2.1)], .085, S.LAVAROCK); pipes(n, [(w * .02, B - .84, 3.42), (w * .44, B - .84, 3.42)], .045, BRONZE, .9, "bronze"); pipes(n, [(w * .845, B - .78, .1), (w * .845, B - .78, 3.3), (w * .99, B - .78, 3.3)], .075, S.LAVAROCK); pipes(n, [(.29, .9, 2.85), (.29, deep - .8, 2.85), (.29, deep - .8, .1)], .06, BRONZE, 1., "bronze"); valve(n, (w * .437, B - .92, 2.6)); valve(n, (w * .845, B - .98, 1.5)); valve(n, (.50, deep - 1.9, 2.85), .11, (1., 0, 0))
    thing(n, "power_box_01", (.36, 1.9, 1.45), np.pi / 2, 1.2, "painted", own=.1, dim=.35); thing(n, "utility_box_02", (w * .925, B - .45, 1.5), np.pi, .8, "worn", own=.2)
    S.bar(n, (.30, 2.7, 1.72), (.30, 4.5, 1.72), .08, .07, BRONZE, rough=.4, even=.4); S.bar(n, (.30, 2.7, 1.00), (.30, 4.5, 1.00), .10, .06, S.IRON, even=.4); [blade(n, (.34, 2.85 + .24 * k, 1.90), .95, (0, .02 * (k % 3 - 1), -1.), (0, 1., 0)) for k in range(7)]
    # Overhead: a wide pipe that takes the smoke, tackle on the beam, loose chains.
    pipes(n, [(.5, 5.6, 5.0), (w * .63, 5.6, 5.0), (w * .63, deep - .75, 5.0)], .24, S.mix(S.IRON, S.LAVAROCK, .4), 1.5); [S.bar(n, (x, 5.6, 5.22), (x, 5.6, 5.75), .03, .03, S.IRON, up=(0, 1., 0)) for x in (1.2, 3.8, 6.2)]
    for x, d, z in ((w * .36, 2.9, 2.5), (w * .68, 2.9, 2.9), (w * .44, 4.2, 3.2)): chain(n, (x, d, 4.75), (x, d, z)); chain(n, (x + .09, d, 4.75), (x + .09, d, z + .35), 0., .05, .006); hook(n, (x, d, z), 1.5); n.box((x + .04, d, 4.66), (.28, .18, .24), .03, S.HOUSES[0], STEEL, 2, .5)
    for k in range(3): a = gap * (k + .55); n.tube(S.bend((a, .7, 5.35), (a + gap * .25, .8, 4.95 - .1 * k), (a + gap * .7, .8, 4.98), (a + gap, .7, 5.35), many=18), .014, 6, S.COAL, CLAY, .7)
    S.lamp((w * .22, 6.3, 2.9), 110., .3, (1., .62, .32)); S.lamp((w * .5, 1.6, 3.2), 170., .3, (1., .62, .32)); S.lamp((w * .10, 4.6, 2.9), 130., .3, (1., .62, .32)); S.lamp((w * .90, 3.4, 3.1), 130., .3, (1., .62, .32))
