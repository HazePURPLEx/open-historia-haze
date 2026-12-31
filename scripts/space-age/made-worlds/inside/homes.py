# Open Historia — made worlds: homes of the Liss one can buy, from outside and from inside (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Each stands by itself on a terrace over the water: shaped round the middle of its floor, x to the right as he looks in at its door, z inwards, metres. `front` is what one sees from outside, `room` what is in it; both are lit in one go,
# so that the light of the rooms falls out on the terrace. Where it stands, what it costs and what stops him in it: src/Game/Space/made/doings/liss/homes.js. What floor it stands on, trees and water are the city's own.
import numpy as np
import homely as H
import parts as P
import rooms as R
import train
from art import place
from clay import TURN, blend, lin, luck

GOLD, PEARL, DARK, TEAL, NIGHT, STONE, LIT, WARM = P.GOLD, "#f4f0e6", P.DARK, P.TEAL, "#0f3a45", "#10292d", "#8ff2ea", "#ffe2b4"
arc = P.arc
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def facing(k, about):
    """Lets the last sheet face a point."""
    s = k.sheets[-1]; M, T = k.stack[-1]
    if np.einsum("ij,ij->i", s["n"], (M @ np.asarray(about, float) + T) - s["p"]).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]


def bush(k, x, z, h=1.5, seed=1, pot=PEARL):
    """A plant of the house in a round pot, broad leaves below and slender ones over them."""
    with k.at((x, 0, z)): k.lathe([[0, .16], [.03, .20], [.26, .27], [.42, .23], [.46, .21], [.455, .18], [.40, .16], [.40, 0]], "glaze", pot, 30, soft=2, small=False); k.lathe([[.455, .215], [.468, .20], [.458, .185]], "gold", GOLD, 30); blades(k, (0, .38, 0), 9, h * .52, .15, seed, seed % 2, .9); blades(k, (0, .38, 0), 12, h * .80, .075, seed + 3, 2 if seed % 2 else 0, .7)


class outside:
    """(`with outside(k):` what is made in it belongs to the outside.)"""
    def __init__(self, k): self.k = k
    def __enter__(self): self.was = self.k.part; self.k.part = "front"
    def __exit__(self, *e): self.k.part = self.was


# What grows. -------------------------------------------------------------------------------------------------------------------------------------------------
GREENS = [blend([[0, "#0d3a2a"], [.5, "#2f7d45"], [1, "#9ccb62"]]), blend([[0, "#0f3f38"], [.5, "#2a7f66"], [1, "#8ccfa0"]]), blend([[0, "#1c4a22"], [.5, "#5b9440"], [1, "#c9dc7a"]])]


def blades(k, at, many=12, long=1.0, wide=.22, seed=1, hue=0, flop=1.0):
    """Broad leaves that rise from one foot and bend over, a fold along the middle of each."""
    x0, y0, z0 = at; dye = GREENS[hue % 3]
    for n in range(many):
        a = n * 2.39996 + seed; t = (n + .5) / many; l = long * (.7 + .5 * luck(n, seed)); up = np.interp(t, [0, 1], [1.25, .35]); w = wide * (.75 + .5 * luck(n, seed, 3)); tip = luck(n, seed, 7); c, s = np.cos(a), np.sin(a); b = flop * (.55 + .5 * luck(n, seed, 5))
        def fn(u, v): r = l * (np.cos(up) * v + .10 * v * v * b); y = l * (np.sin(up) * v - .52 * b * v ** 2.4); q = (u - .5) * 2; h = w * np.sin(np.pi * np.clip(v, .02, 1) ** .62 * .985) ** .85 * (v > .02) + .008; return x0 + c * r - s * q * h, y0 + y + .30 * h * np.abs(q), z0 + s * r + c * q * h
        k.sheet(fn, 4, 7, "leaf", lambda u, v: dye(np.clip(.12 + .55 * v + .30 * tip - .28 * np.exp(-((u - .5) / .06) ** 2) + .12 * np.abs(u - .5), 0, 1)), out=(0, 1, 0), small=True)


def blossom(k, at, r=.09, dye="#ff7aa6", face=(0, .6, -1), seed=0):
    """Five petals round a gold heart."""
    f = np.asarray(face, float); f /= np.linalg.norm(f); e = np.cross(f, [0.1, 1, 0.05]); e /= np.linalg.norm(e); g = np.cross(e, f); o = np.asarray(at, float); a0, b0 = lin(dye), lin("#ffe9ec")
    for n in range(5):
        a = n * TURN / 5 + seed; d, q = e * np.cos(a) + g * np.sin(a), g * np.cos(a) - e * np.sin(a); k.sheet(lambda u, v, d=d, q=q: tuple(o[i] + d[i] * r * v + q[i] * (u - .5) * r * 1.05 * np.sin(np.pi * np.clip(.08 + .84 * v, 0, 1)) ** .7 + f[i] * r * (.34 * v - .30 * v * v) for i in range(3)), 2, 3, "leaf", lambda u, v: a0 + (b0 - a0) * (np.clip(1 - v * 1.6, 0, 1) ** 2)[:, None], out=tuple(f), small=True)
    k.ball(tuple(o + f * r * .10), r * .16, "gold", "#ffcf6a", 6, 4)


def flowers(k, at, many=7, wide=.5, high=.5, dye="#ff7aa6", seed=1, r=.09, face=(0, .5, -1)):
    for n in range(many): a = n * 2.39996 + seed; q = wide * ((n + .5) / many) ** .5; blossom(k, (at[0] + np.cos(a) * q, at[1] + high * (.7 + .4 * luck(n, seed)) - .25 * (q / wide) ** 2 * high, at[2] + np.sin(a) * q), r * (.8 + .4 * luck(n, seed, 2)), dye, (np.cos(a) * .5 + face[0], face[1], np.sin(a) * .3 + face[2]), n)


def vine(k, at, long=1.0, seed=1, many=3, spread=.22, leaf=.085, dye=None):
    """What hangs over an edge: thin stems, leaf after leaf on both sides."""
    x0, y0, z0 = at; dye = dye or GREENS[seed % 3]
    for n in range(many):
        l = long * (.55 + .6 * luck(n, seed)); dx, dz = (luck(n, seed, 2) - .5) * 2 * spread, (luck(n, seed, 3) - .5) * spread; p = lambda t: (x0 + dx * (1 + .2 * t) + .05 * np.sin(t * 5 + n), y0 + .06 * np.sin(np.minimum(t * 6, np.pi)) - l * t, z0 + dz + .05 * np.sin(t * 4 + n * 2)); k.tube([p(t) for t in arc(7)], .006, "leaf", "#33603e", 3, 6, small=True)
        for q in range(int(5 + l * 13)):
            t = .03 + .97 * q / (4 + l * 13); c = p(t); b = q * 2.4 + n; s = leaf * (1.15 - .5 * t) * (.8 + .5 * luck(q, n, seed)); d = np.array([np.cos(b), -.55, np.sin(b)]); e = np.array([-np.sin(b), 0, np.cos(b)]); tip = luck(q, n, seed + 3)
            k.sheet(lambda u, v, c=c, d=d, e=e, s=s: tuple(c[i] + d[i] * v * s * 1.5 + e[i] * (u - .5) * 1.25 * s * np.sin(np.pi * np.clip(.10 + .88 * v, 0, 1)) ** .7 + ((np.abs(u - .5) * .3 - .25 * v * v) * s if i == 1 else 0) for i in range(3)), 2, 2, "leaf", lambda u, v, tip=tip: dye(np.clip(.25 + .4 * v + .4 * tip, 0, 1)), out=(0, 1, .2), small=True)


def bougain(k, at, long=.8, seed=1, dye="#e0338a", many=5):
    """The same in bloom: papery flowers in heaps."""
    x0, y0, z0 = at; vine(k, at, long, seed, 2, .16)
    for n in range(many * 9): t = luck(n, seed) ** .7; a = n * 2.4; w = .20 * np.sin(np.pi * np.clip(.15 + .8 * t, 0, 1)); blossom(k, (x0 + np.cos(a) * w, y0 + .05 - long * .8 * t, z0 + np.sin(a) * w * .7), .062, dye if luck(n, 2) > .3 else "#f25fa8", (np.cos(a), .4, np.sin(a)), n)


def planter(k, path, high=.46, wide=.72, seed=1, blooms=("#ff7aa6", "#ff9a6a"), tall=1.0, every=.62):
    """A long white bed along a path [(x, z), …]: gold on its rim, a line of light at its foot, full of leaves."""
    ease = lambda u: (lambda e: np.where(u < .22, e * (1 - np.cos(u / .22 * np.pi / 2)), np.where(u > .78, 1 - e * (1 - np.cos((1 - u) / .22 * np.pi / 2)), e + (1 - 2 * e) * (u - .22) / .56)))(min(.45, wide * .5 / long)); p = np.array(path, float); step = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; long = step[-1]; on = lambda t: np.stack([np.interp(t * long, step, p[:, i]) for i in (0, 1)], -1); side = lambda t: (lambda d: np.stack([-d[:, 1], d[:, 0]], -1) / np.linalg.norm(d, axis=1)[:, None])(on(np.minimum(1, np.asarray(t) + .01)) - on(np.maximum(0, np.asarray(t) - .01))); many = max(8, int(long / .4))
    # (Its section, from the foot outside over the rim to the soil.)
    prof = np.array([[.40, 0], [.40, .05], [.47, high * .5], [.50, high - .05], [.49, high], [.42, high], [.40, high - .07]]) * [wide / 1.0, 1]
    round_ = lambda t: (np.clip(np.minimum(t, 1 - t) * long / (wide * .5), 0, 1), )[0]
    for e in (-1, 1):
        def fn(u, v, e=e): m = v * (len(prof) - 1); y = np.interp(m, range(len(prof)), prof[:, 1]); u = ease(u); o = np.interp(m, range(len(prof)), prof[:, 0]) * np.sqrt(1 - (1 - round_(u)) ** 2 + 1e-6); q = on(u) + side(u) * (e * o)[:, None]; return q[:, 0], y, q[:, 1]
        c = on(np.array([.5]))[0] + side(np.array([.5]))[0] * e * 3; k.sheet(fn, many + 8, len(prof) - 1, "pearl", PEARL, small=False); s = k.sheets[-1]; mid = k.stack[-1][0] @ np.array([*on(np.array([.5]))[0][:1], .2, on(np.array([.5]))[0][1]]) + k.stack[-1][1]
        d = (k.stack[-1][0] @ np.array([side(np.array([.5]))[0][0] * e, 0, side(np.array([.5]))[0][1] * e])); low = s["v"] < .5
        if (s["n"][low] @ d).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
        t = ease(arc(many + 9)); o = np.sqrt(1 - (1 - round_(t)) ** 2 + 1e-6)[:, None]; k.tube([(a, high + .002, b) for a, b in on(t) + side(t) * e * wide * .50 * o], .013, "gold", GOLD, 5, many + 8); g = lambda u, v: (lambda u: on(u) + side(u) * (e * (wide * .415 + .012) * np.sqrt(1 - (1 - round_(u)) ** 2 + 1e-6))[:, None])(ease(u)); k.sheet(lambda u, v: (g(u, v)[:, 0], .025 + .03 * v, g(u, v)[:, 1]), many + 8, 1, "glow", lin(LIT, 3.2)); s = k.sheets[-1]
        if (s["n"] @ d).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    k.sheet(lambda u, v: (lambda u: (lambda q: (q[:, 0], high - .075 + 0 * u, q[:, 1]))(on(u) + side(u) * ((v - .5) * wide * .82 * np.sqrt(1 - (1 - round_(u)) ** 2 + 1e-6))[:, None]))(ease(u)), many + 8, 1, "rough", "#3a2b20", out=(0, 1, 0), small=False)
    n = 0; t = .3
    while t < long - .2:
        q = on(np.array([t / long]))[0]; e = side(np.array([t / long]))[0] * (luck(n, seed) - .5) * wide * .35; at = (q[0] + e[0], high - .09, q[1] + e[1]); kind = (n + seed) % 4
        if kind == 0: blades(k, at, 11, .95 * tall * (.8 + .4 * luck(n, seed, 2)), .15, n + seed, 0)
        elif kind == 1: P.leafy(k, at, 9, .55 * tall, n + seed, GREENS[1], False, .15); flowers(k, at, 6, .30, .50 * tall, blooms[n % len(blooms)], n + seed, .085, (0, .8, -.2))
        elif kind == 2: blades(k, at, 13, .70 * tall, .055, n + seed, 2, 1.5)
        else: blades(k, at, 8, .62 * tall, .21, n + seed, 1, .8)
        for w in (-1, 1):
            if luck(n, seed, w + 5) > .45: d = side(np.array([t / long]))[0] * w * wide * .47; vine(k, (q[0] + d[0], high, q[1] + d[1]), .34, n * 3 + seed + w, 2, .16, .07)
        t += every * (.8 + .5 * luck(n, seed, 4)); n += 1


def rolled(k, line, prof, mat, dye, many=40, cap=.2, soft=4, ribs=0, deep=.05, small=False):
    """Something soft or round drawn along a line (t) -> (x, z), its section a shut ring [[outwards, up], …], both ends round. `ribs`: sewn into so many parts."""
    r = np.array(prof, float); m = len(r); w = arc(m * soft + 1, 0, m)[:-1]; i = w.astype(int); f = (w - i)[:, None]; g = lambda n: r[n % m]; ring = .5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * f + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * f ** 2 + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * f ** 3); ring = np.vstack([ring, ring[:1]]); mid = r.mean(0); n = len(ring) - 1
    fine = lambda t: np.array([line(q) for q in np.atleast_1d(t)], float); t = arc(401); q = fine(t); step = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; long = step[-1]; d = np.gradient(q, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
    # (Closer together towards the ends, where it is round.)
    c = min(.45, cap / long); ease = lambda u: np.where(u < .2, c * (1 - np.cos(np.clip(u / .2, 0, 1) * np.pi / 2)), np.where(u > .8, 1 - c * (1 - np.cos(np.clip((1 - u) / .2, 0, 1) * np.pi / 2)), c + (1 - 2 * c) * (u - .2) / .6))
    def fn(u, v):
        e = ease(u) * long; a = [np.interp(e, step, one) for one in (q[:, 0], q[:, 1], d[:, 0], d[:, 1])]; h = np.sqrt(np.clip(1 - (1 - np.clip(np.minimum(e, long - e) / cap, 0, 1)) ** 2, 1e-5, 1)); h = h * (1 - deep * np.abs(np.cos(e / long * ribs * np.pi)) ** 8 if ribs else 1); o = mid[0] + (np.interp(v * n, range(n + 1), ring[:, 0]) - mid[0]) * h; y = mid[1] + (np.interp(v * n, range(n + 1), ring[:, 1]) - mid[1]) * h; return a[0] - a[3] * o, y, a[1] + a[2] * o
    k.sheet(fn, many, n, mat, dye, small=small); s = k.sheets[-1]; M, T = k.stack[-1]; i = np.clip((ease(s["u"]) * 400).astype(int), 0, 400); c = np.stack([q[i, 0] - d[i, 1] * mid[0], np.full(len(i), mid[1]), q[i, 1] + d[i, 0] * mid[0]], 1) @ M.T + T
    if np.einsum("ij,ij->i", s["n"], s["p"] - c).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]


def sofa(k, dye="#1f7a7c", r=2.0, wide=.80):
    """A quarter ring of soft parts on a white foot, light under it; one sits at -z of it."""
    line = lambda o=0: lambda t: ((lambda a: (np.sin(a) * (r + o), r * .30 - r + np.cos(a) * (r + o)))((t - .5) * 2 * wide))
    rolled(k, line(), [[-.44, .13], [-.44, .27], [.40, .27], [.40, .13]], "pearl", PEARL, 44, .14, 4); rolled(k, line(-.12), [[-.42, .28], [-.44, .40], [-.30, .47], [.18, .46], [.24, .36], [.20, .27]], "velvet", dye, 82, .20, 3, 9, .07); rolled(k, line(), [[.08, .30], [.14, .62], [.22, .86], [.36, .90], [.44, .78], [.42, .50], [.40, .28]], "velvet", dye, 122, .24, 3, 15, .09)
    k.sheet(lambda u, v: (np.sin((.5 - u) * 1.9 * wide) * (r - .34 + .68 * v), .125 + 0 * u, r * .30 - r + np.cos((.5 - u) * 1.9 * wide) * (r - .34 + .68 * v)), 30, 1, "glow", lin(LIT, 2.6), out=(0, -1, 0))
    for q, (a, d) in enumerate(((-.66, "#d98a66"), (-.54, PEARL), (.60, "#8ed0c8"), (.04, "#e2c25a"))):
        with k.at((np.sin(a) * (r - .02), .66, r * .30 - r + np.cos(a) * (r - .02)), a, 1, -.30, (.5 - luck(q, 3)) * .5): rolled(k, lambda t: ((t - .5) * .44, 0), [[-.085, 0], [0, .20], [.085, 0], [0, -.20]], "velvet", d, 26, .19, 3)


def bed(k):
    """Two broad, its shell behind it at z 0, its foot at -z: soft white, and a throw over it that falls to both sides."""
    k.box((-.98, .20, -2.12), (.98, .30, .02), "pearl", PEARL, r=.045, small=False); k.flat((-.86, .195, -2.0), (.86, .195, -2.0), (-.86, .195, -.1), "glow", lin(LIT, 3.2), out=(0, -1, 0)); rolled(k, lambda t: (0, -.02 - 2.06 * t), [[-.94, .32], [-.96, .48], [-.90, .58], [0, .60], [.90, .58], [.96, .48], [.94, .32], [0, .30]], "cloth", "#f7f3ea", 40, .12, 4); q = np.array([[-1.01, .20], [-1.0, .50], [-.93, .612], [0, .632], [.93, .612], [1.0, .50], [1.01, .20]]); long = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    def over(z0, z1, dye, lift=0.0, mat="velvet", seed=0, drop=1.0):
        c = lin(dye); fall = lambda u: np.clip(np.abs(2 * u - 1) * 1.7 - .95, 0, 1); fold = lambda u, v: fall(u) * .018 * np.sin(v * 21 + seed + 1.5 * np.sin(v * 5)); x = lambda u: np.interp(u * long[-1], long, q[:, 0]); y = lambda u: np.interp(u * long[-1], long, q[:, 1]); k.sheet(lambda u, v: (x(u) * (1 + lift * .3) + np.sign(u - .5) * (fold(u, v) + .075 * fall(u)), np.where(fall(u) > 0, .6 - (.6 - y(u)) * drop, y(u)) + lift + .008 * np.sin(u * 17 + v * 9 + seed) * (1 - fall(u)), z0 + (z1 - z0) * v + .02 * np.sin(u * 7 + seed)), 56, 40, mat, lambda u, v: c * (.90 + 5.0 * fold(u, v))[:, None], out=(0, 1, 0), small=False)
    over(-2.02, -.92, "#1f6f74", .010); over(-1.02, -.80, "#e9c98a", .030, "silk", 2)
    for x, y, z, t, d in ((-.46, .70, -.26, -.38, "#fbf8ef"), (.46, .70, -.26, -.38, "#fbf8ef"), (-.40, .75, -.46, -.55, "#d98a66"), (.42, .75, -.46, -.55, "#8ed0c8")):
        with k.at((x, y, z), .06 * x, 1, t): rolled(k, lambda t, w=.70 if d == "#fbf8ef" else .44: ((t - .5) * w, 0), [[-.10, 0], [0, .20], [.10, 0], [0, -.20]], "silk" if d == "#fbf8ef" else "velvet", d, 28, .15, 3)
    for n in range(9): a = np.pi * (n + .5) / 9; k.sheet(lambda u, v, a=a: (np.cos(a + (u - .5) * .345) * 1.28 * v * (1 + .035 * np.sin(np.pi * u)), .42 + np.sin(a + (u - .5) * .345) * 1.38 * v * (1 + .035 * np.sin(np.pi * u)), .06 - .085 * np.sin(np.pi * u) ** .7 * (.3 + .7 * v)), 8, 8, "velvet", "#efdfc4" if n % 2 else "#dcb98a", out=(0, 0, -1), small=False)
    k.tube([(np.cos(a) * 1.315, .42 + np.sin(a) * 1.415, .05) for a in arc(41, 0, np.pi)], .020, "gold", GOLD, 7, 40)


# The house with the bent roof. -------------------------------------------------------------------------------------------------------------------------------
W, SPRING, HIGH, FRONT, BACK = 5.2, 2.35, 5.15, -6.2, 6.4
THICK, DOOR, WIDE, BEAM = .40, 1.25, 2.6, 3.02
BAY = (FRONT, -3.70, -1.20, 1.30, 3.85, BACK)
HOLES = {-1: ((-5.67, -3.10), (1.35, 3.85)), 1: ()}


def bow(u, o=0.0, w=W, high=HIGH, foot=0.0):
    """Its outline as one looks in: up the left wall, over, and down the right one; `o`: so far outside it."""
    u = np.asarray(u, float); a = np.pi * (1 - np.clip((u - .14) / .72, 0, 1)); c, s = np.cos(a), np.sin(a); x = np.sign(c) * np.abs(c) ** .74 * (w + o); y = SPRING + (high + o - SPRING) * np.maximum(s, 0) ** .86; return x, np.where(u < .14, foot + (SPRING - foot) * u / .14, np.where(u > .86, foot + (SPRING - foot) * (1 - u) / .14, y))


def rise(u): return np.clip((bow(u)[1] - .4) / (HIGH - .4), 0, 1)
def lip(u, end): return (FRONT - .75 - 1.75 * rise(u) ** 1.5) if end < 0 else (BACK + .75 + 2.1 * rise(u) ** 1.5)


def roof(k):
    """White shell in eight parts, each swelling a little between seams of gold, its two ends drawn out over the doors like a visor."""
    N = 8; swell = lambda v: .13 * np.abs(np.sin(v * N * np.pi)) ** .62; z = lambda u, v: lip(u, -1) + (lip(u, 1) - lip(u, -1)) * v
    k.sheet(lambda u, v: (*bow(u, THICK + swell(v)), z(u, v)), 60, N * 8, "shell", PEARL, small=False); facing(k, (0, 1, 0)); s = k.sheets[-1]; s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    for q in range(1, N): k.tube([(*(float(c) for c in bow(np.array(u), THICK + .018)), float(z(np.array(u), q / N))) for u in arc(49, .002, .998)], .028, "gold", GOLD, 6, 48)
    # The two rims: thick and round, gold along the edge, turquoise light just inside it.
    for e in (-1, 1):
        k.sheet(lambda u, v, e=e: (*bow(u, THICK / 2 + (THICK / 2 + .02) * np.cos(v * np.pi)), lip(u, e) + e * .20 * np.sin(v * np.pi)), 72, 8, "pearl", PEARL, out=(0, 0, e), small=False)
        for o, d in ((THICK * .86, .115), (.10, .155)): k.tube([(*(float(c) for c in bow(np.array(u), o)), float(lip(np.array(u), e) + e * d)) for u in arc(73, .001, .999)], .024, "gold", GOLD, 6, 72)
        k.sheet(lambda u, v, e=e: (*bow(u, -.012), lip(u, e) - e * (.10 + .07 * v)), 72, 1, "glow", lin(LIT, 5.0)); facing(k, (0, 1, lip(np.array(.5), e)))
        # Its underside, from the rim to the glass: grooved like the inside of a shell.
        g, end = (FRONT, -1) if e < 0 else (BACK, 1); dent = lambda u: .05 * np.abs(np.sin((u - .5) * 15 * np.pi)) ** .8 * smooth(0, .10, np.minimum(u, 1 - u)); k.sheet(lambda u, v, e=e, g=g: (*bow(u, dent(u) * np.sin(np.pi * np.clip(v, 0, 1)) ** .5), g + (lip(u, e) - g) * v), 120, 6, "shell", "#f6ecd8", small=False); facing(k, (0, 1.4, g + e * .8))
        for q in range(-6, 7):
            u = .5 + q / 15.0
            if .10 < u < .90: k.tube([(*(float(c) for c in bow(np.array(u), -.004)), float(g + (lip(np.array(u), e) - g) * t)) for t in arc(5, .02, .96)], .010, "gold", GOLD, 5, 4)
        k.sheet(lambda u, v, e=e, g=g: (*bow(.16 + .68 * u, -.03), g + e * (.05 + .07 * v)), 60, 1, "glow", lin(WARM, 7.0)); facing(k, (0, 1.4, g + e * .3))


def glass(k, z, e, door, beam):
    """One end of it: glass in gold from side to side, open in the middle; over the beam a fan. `e`: which way is out."""
    edge = lambda u: bow(u, -.02); y = beam
    k.tube([(float(a), float(b), z) for a, b in zip(*edge(arc(61)))], .055, "gold", GOLD, 8, 60); wide = float(np.interp(y, bow(arc(200, .14, .5))[1], -bow(arc(200, .14, .5))[0]))
    k.box((-wide, y - .10, z - .11), (wide, y + .10, z + .11), "pearl", PEARL, r=.05, small=False)
    for d in (-1, 1): k.box((-wide, y - .115, z + d * .11 - .006), (wide, y - .09, z + d * .11 + .006), "gold", GOLD, r=.004, small=False); k.box((-wide, y + .09, z + d * .11 - .006), (wide, y + .115, z + d * .11 + .006), "gold", GOLD, r=.004, small=False)
    # The door: two white posts that carry an arch of light.
    for s in (-1, 1):
        k.box((s * door, 0, z - .15), (s * (door + .20), y - .06, z + .15), "pearl", PEARL, r=.06, small=False); [k.box((s * (door + .085), .02, z + d * .152 - .004), (s * (door + .115), y - .1, z + d * .152 + .004), "gold", GOLD, r=.003, small=False) for d in (-1, 1)]; k.box((s * (door - .004), .05, z - .02), (s * (door + .01), y - .12, z + .02), "line", lin(LIT, 4.0), r=.003, small=False)
        a, b = door + .20, W - .03; k.box((s * a, 0, z - .10), (s * b, .34, z + .10), "pearl", PEARL, r=.03, small=False); k.box((s * a, .335, z - .11), (s * b, .36, z + .11), "gold", GOLD, r=.006, small=False)
        for w in arc(2 if b - a < 3 else 3, a + (b - a) / (2 if b - a < 3 else 3), b)[:-1]: k.box((s * w - .022, .34, z - .03), (s * w + .022, y - .08, z + .03), "gold", GOLD, r=.01, small=False)
        k.flat((s * a, .36, z), (s * b, .36, z), (s * a, y - .1, z), "glass", "#dff2f0", out=(0, 0, e), nu=2)
    top = lambda u, v: (lambda p: (p[0] * v, y + .1 + (p[1] - y - .1) * v, z + 0 * u))((lambda a: (np.interp(a, np.linspace(0, 1, 200), OVER[0]), np.interp(a, np.linspace(0, 1, 200), OVER[1])))(u)); t = arc(4000, .14, .86); q = bow(t, -.02); up = q[1] > y; OVER = [np.interp(np.linspace(0, 1, 200), np.linspace(0, 1, up.sum()), q[i][up]) for i in (0, 1)]
    k.sheet(top, 40, 1, "glass", "#dff2f0", out=(0, 0, e)); k.tube([(np.cos(a) * .62, y + .10 + np.sin(a) * .42, z) for a in arc(17, 0, np.pi)], .020, "gold", GOLD, 6, 16); k.sheet(lambda u, v: (np.cos(u * np.pi) * .60 * v, y + .10 + np.sin(u * np.pi) * .40 * v, z - e * .004), 16, 1, "pearl", "#f3e2c6", out=(0, 0, e), small=True)
    for a in arc(11)[1:-1]:
        i = int(a * 199); x1, y1 = OVER[0][i], OVER[1][i]; d = np.hypot(x1, y1 - y - .1); f = .62 / max(.62, d); k.tube([(x1 * f, y + .10 + (y1 - y - .1) * f * .8, z), (x1, y1, z)], .018, "gold", GOLD, 6, 1)


def hull(k):
    """Its inside: floor, walls, the grooved ceiling with ribs, light behind a ledge."""
    H.boards(k, [(-W, -2.62), (W, -2.62), (W, BACK), (-W, BACK)], "chevron", long=.65)
    k.sheet(lambda u, v: (lambda x: (x, .016 + 0 * u, FRONT + .05 + (3.55 + .55 * np.sin(np.pi * u)) * v))(-W + 2 * W * u), 24, 1, "art", "#f2ead8", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(u, v)); k.tube([(-W + 2 * W * u, .018, FRONT + .05 + 3.55 + .55 * np.sin(np.pi * u)) for u in arc(25)], .012, "gold", GOLD, 5, 24)
    for a, b in zip(BAY, BAY[1:]):
        g = 4; dent = lambda v, g=g: .055 * np.abs(np.sin(v * g * np.pi)) ** .8; k.sheet(lambda u, v, a=a, b=b: (*bow(.14 + .72 * u, dent(v)), a + (b - a) * v), 44, g * 6, "shell", "#f7efdf", small=False); facing(k, (0, 1.5, (a + b) / 2))
        for q in range(1, g): k.tube([(*(float(c) for c in bow(np.array(u), -.006)), a + (b - a) * q / g) for u in arc(33, .17, .83)], .008, "gold", GOLD, 4, 32)
        for e in (-1, 1):
            # (Where a niche is let into the wall, its own field is the wall.)
            cuts = sorted({a, b, *(z for lo, hi in HOLES[e] for z in (lo, hi) if a < z < b)})
            for z0, z1 in zip(cuts, cuts[1:]):
                hole = any(lo - 1e-6 <= z0 and z1 <= hi + 1e-6 for lo, hi in HOLES[e])
                if hole: k.flat((e * W, SPRING - .1, z0), (e * W, SPRING - .1, z1), (e * W, SPRING, z0), "calm", H.WALL, out=(-e, 0, 0), nu=2, small=False)
                else: H.panelled(k, (e * W, z0), (e * W, z1), 0, SPRING, (-e, 0), plain=z1 - z0 < .6)
            k.box((e * W, 0, a), (e * (W - .035), .14, b), "pearl", PEARL, r=.01, small=False); k.box((e * W, .14, a), (e * (W - .038), .155, b), "gold", GOLD, r=.003, small=False)
    for z, u0, u1 in ((BAY[1], .14, 1), (BAY[2], 0, 1), (BAY[3], 0, .86), (BAY[4], 0, 1)):
        cut = lambda u: u0 + (u1 - u0) * u; prof = lambda v: (np.interp(v, [0, .12, .5, .88, 1], [0, .13, .15, .13, 0]), np.interp(v, [0, .12, .5, .88, 1], [-.13, -.11, 0, .11, .13])); k.sheet(lambda u, v, z=z, cut=cut: (*bow(cut(u), -prof(v)[0]), z + prof(v)[1]), 60, 8, "pearl", PEARL, small=False); facing(k, (0, 1.5, z)); [k.tube([(*(float(c) for c in bow(np.array(u), -.148)), z + q) for u in arc(49, u0 + .002, u1 - .002)], .009, "gold", GOLD, 5, 48) for q in (-.07, .07)]
    for e in (-1, 1): k.box((e * (W + .01), SPRING - .10, FRONT + .1), (e * (W - .22), SPRING - .02, BACK - .1), "shell", PEARL, r=.03, small=False); k.box((e * (W - .212), SPRING - .02, FRONT + .1), (e * (W - .230), SPRING + .045, BACK - .1), "gold", GOLD, r=.005, small=False); k.flat((e * (W - .03), SPRING - .012, FRONT + .15), (e * (W - .03), SPRING - .012, BACK - .15), (e * (W - .16), SPRING - .012, FRONT + .15), "glow", lin("#ffdca6", 6.5), out=(0, 1, 0))


def kitchen(k):
    """Along the left wall behind the glass: drawers in deep blue, a top of stone, arched shelves, and an island with bread and fruit on it."""
    with k.at((-W, 0, -3.72), -np.pi / 2):
        w, y, d = 1.95, .93, .62; k.box((-w, .10, -d), (w, y - .05, 0), "lacquer", NIGHT, r=.02, small=False); k.box((-w + .03, 0, -d + .06), (w - .03, .11, 0), "stone", STONE, r=.01, small=False); k.box((-w - .03, y - .05, -d - .03), (w + .03, y, 0), "stone", "#f4f2ea", r=.016, small=False); k.box((-w - .02, y - .064, -d - .022), (w + .02, y - .05, -d), "gold", GOLD, r=.004, small=False); k.flat((-w + .05, .098, -d + .07), (w - .05, .098, -d + .07), (-w + .05, .098, -d + .10), "line", lin(LIT, 3.6), out=(0, -1, 0))
        for i in range(6):
            a = -w + i * w / 3
            for q0, q1 in ((.15, .48), (.51, .84)): k.box((a + .02, q0, -d - .018), (a + w / 3 - .02, q1, -d + .01), "lacquer", "#1a5460", r=.012, small=False); k.tube([(a + w / 6 - .10, q1 - .07, -d - .035), (a + w / 6 + .10, q1 - .07, -d - .035)], .009, "gold", GOLD, 7, 1)
        def fill(n, x0, x1, yy, z): R.wares(k, x0, x1, yy, z, n * 5 + 3)
        P.niche(k, -.55, 1.12, 2.22, 0, 2.1, .30, 2, "#cfe3dd", "#efe6d4", "#ffe2b0", fill, .40, (-w, .62, .93, SPRING - .1)); k.flat((.62, .93, -.004), (w, .93, -.004), (.62, SPRING - .1, -.004), "art", "#ffffff", out=(0, 0, -1), small=False, uv=place("shells"))
        # (Three rings of heat, a basin with a bent tap, what stands about.)
        for x, z in ((.92, -.40), (1.32, -.40), (1.12, -.18)):
            with k.at((x, y, z)): k.lathe([[.001, .13], [.004, .125], [.004, .115]], "gold", GOLD, 26); k.lathe([[.0035, .112], [.0035, .098]], "glow", lin("#ff9a5a", 2.4), 26)
        with k.at((.92, y + .004, -.40)): P.bowl(k, .12, .11, "gold", "#b98a4a")
        with k.at((-1.25, y, -.32)): k.lathe([[.003, .24], [.006, .235], [-.10, .19], [-.12, .05], [-.12, 0]], "gold", "#e8c88a", 36)
        k.tube([(-1.25, y, -.06), (-1.25, y + .30, -.06), (-1.25, y + .38, -.14), (-1.25, y + .33, -.25), (-1.25, y + .27, -.26)], .016, "gold", GOLD, 9, 14)
        for i, (x, h, c) in enumerate(((-1.78, .30, "#1d6a5c"), (-1.68, .24, "#c9a83a"), (.16, .28, "#b5533a"))):
            with k.at((x, y, -.16)): P.bottle(k, h, .042, c, i)
        with k.at((-.45, y, -.28), .3): P.basket(k, .19, .10)
        with k.at((-.42, y + .09, -.30), 1.2): P.loaf_shell(k, .13, 2)
        for i in range(3):
            with k.at((1.70, y + i * .028, -.30)): P.bowl(k, .13, .05, dye=[PEARL, "#d98a66", TEAL][i])
    with k.at((-2.05, 0, -3.72)):
        a, b, y = .42, 1.12, .93; ring = lambda u, o: (lambda t: (np.sign(np.cos(t)) * np.abs(np.cos(t)) ** .62 * (a + o), np.sign(np.sin(t)) * np.abs(np.sin(t)) ** .42 * (b + o)))(u * TURN); f = lambda u: -.016 * np.abs(np.cos(u * 34 * np.pi)) ** 5
        for rows, mat, dye in (([[0, -.08], [.12, -.08]], "stone", STONE), ([[.13, .0], [.145, .03], [.17, .03], [.18, 0]], "gold", GOLD), ([[y - .12, .01], [y - .105, .045], [y - .07, .045], [y - .055, .02]], "gold", GOLD), ([[y - .055, .03], [y - .05, .085], [y - .012, .092], [y, .078]], "stone", "#f4f2ea")): k.sheet(lambda u, v, rows=rows: (lambda m: (ring(u, np.interp(m, range(len(rows)), [r[1] for r in rows]))[0], np.interp(m, range(len(rows)), [r[0] for r in rows]), ring(u, np.interp(m, range(len(rows)), [r[1] for r in rows]))[1]))(v * (len(rows) - 1)), 72, len(rows) - 1, mat, dye, away=(0, .5, 0), small=False)
        k.sheet(lambda u, v: (ring(u, f(u))[0], .13 + (y - .24) * v, ring(u, f(u))[1]), 204, 1, "pearl", PEARL, away=(0, .5, 0), small=False); k.sheet(lambda u, v: (ring(u, -.06 + .05 * v)[0], .125 + 0 * u, ring(u, -.06 + .05 * v)[1]), 72, 1, "glow", lin(LIT, 4.0), out=(0, -1, 0)); k.sheet(lambda u, v: (ring(u, .078)[0] * v, y + 0 * u, ring(u, .078)[1] * v), 60, 3, "art", "#ffffff", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .01)(.5 + ring(u, .07)[1] * v / 2.6, .5 + ring(u, .07)[0] * v / 2.6))
        with k.at((0, y, -.55)): P.stand(k, .19, .12); P.heap(k, .16, .125, lambda n: P.fruit_round(k, .048, "#e0a13e", "#e86a4a") if n % 2 else P.fruit_urchin(k, .046), 12, .05)
        with k.at((.02, y, .15), .4): P.cake(k, .12, .07)
        for x, z in ((.18, .55), (-.12, .62)):
            with k.at((x, y, z)): P.cup(k)
        with k.at((-.20, y, .42)): P.bottle(k, .30, .045, "#c9a83a", 3)
    for z in (-4.35, -3.72, -3.09):
        with k.at((-1.12, 0, z)): k.lathe([[0, .19], [.015, .19], [.03, .05], [.55, .032], [.60, .05]], "gold", GOLD, 20); k.lathe([[.60, .17], [.63, .205], [.68, .205], [.71, .17], [.712, 0]], "velvet", "#c9714f", 26, soft=2)
    for z in (-4.45, -3.72, -2.99): P.lamp_bubble(k, (-2.05, 1.98, z), .13); k.tube([(-2.05, 2.13, z), (-2.05, float(np.interp(-2.05, *bow(arc(400, .14, .5)))) , z)], .006, "gold", GOLD, 4, 1)


def dining(k):
    x, z = 2.75, -3.85
    with H.lifted(k, .018): R.rug(k, x, z, 1.75, "floor2")
    with k.at((x, 0, z)):
        P.disc(k, .82, .74)
        for n in range(4):
            a = n * TURN / 4 + .78
            with k.at((np.cos(a) * 1.22, 0, np.sin(a) * 1.22), -a + np.pi): R.chair(k)
            with k.at((np.cos(a) * .57, .74, np.sin(a) * .57), -a + np.pi * 1.5, .88): H.setting(k, ["#d98a66", "#e2c25a"][n % 2])
        with k.at((0, .74, 0)): H.bouquet(k, .26, .088, "#1b6a70", seed=2)
    P.hoop(k, (x, 2.55, z), .62, "#ffdca6", 5.5); P.hoop(k, (x, 2.80, z), .36, "#ffdca6", 5.5)
    with k.at((W, 0, z), np.pi / 2): R.picture(k, 0, 1.62, 2.1, 1.05, "tide", z=0)
    bush(k, 4.62, -5.55, 1.7, 3); bush(k, 4.65, -2.15, 1.4, 7, TEAL)


def sleeping(k):
    """Behind a bent screen on the right: the bed under its shell, and a view of the water from it."""
    z = .78; line = lambda u: (W - .02 - 2.75 * u + .0 * u, -1.42 - .30 * np.sin(np.pi * .5 * np.clip(u, 0, 1)) + 1.05 * np.clip((u - .72) / .28, 0, 1) ** 2); n = 19; f = lambda u: .032 * np.abs(np.sin(u * n * np.pi)) ** .7
    for e in (-1, 1): k.sheet(lambda u, v, e=e: (line(u)[0], .10 + 2.16 * v, line(u)[1] + e * (.050 + f(u))), n * 9, 1, "shell", "#e9dcc2" if e > 0 else PEARL, out=(0, 0, e), small=False)
    for y0, y1, o in ((0, .10, .09), (2.24, 2.32, .09)): k.sheet(lambda u, v, y0=y0, y1=y1, o=o: (lambda m: (line(u)[0], np.interp(m, range(6), [y0, y0, y1, y1, y0, y0]), line(u)[1] + np.interp(m, range(6), [0, -o, -o, o, o, 0])))(v * 5), 40, 5, "gold" if y0 else "pearl", GOLD if y0 else PEARL, out=None, away=(3.6, (y0 + y1) / 2, -1.4), small=False)
    e1 = [float(c) for c in line(np.array(1.0))]; k.box((e1[0] - .07, 0, e1[1] - .09), (e1[0] + .07, 2.38, e1[1] + .09), "pearl", PEARL, r=.05, small=False); k.ball((e1[0], 2.52, e1[1]), .12, "glow", lin("#ffe2b4", 5.0), 18, 10)
    with H.lifted(k): R.rug(k, 3.1, z + .1, 1.75, "shells")
    with k.at((W - .10, 0, z), np.pi / 2): bed(k)
    for q in (-1.42, 1.42):
        with k.at((W - .48, 0, z + q)): P.disc(k, .27, .52, .04)
        P.lamp_bubble(k, (W - .48, 1.18, z + q), .14)
    with k.at((W - .48, .52, z - 1.42)): P.bowl(k, .07, .06, dye=TEAL)
    with k.at((W - .52, .52, z + 1.36), .4): k.box((-.09, 0, -.07), (.09, .03, .07), "cloth", "#1d6a6e", r=.004, small=True); k.box((-.08, .03, -.06), (.08, .055, .065), "cloth", "#d98a66", r=.004, small=True)
    with k.at((2.35, 0, z), np.pi / 2): k.box((-.80, .30, -.20), (.80, .44, .20), "velvet", "#c9714f", r=.07, small=False, nseg=2); [k.box((x - .03, 0, -.14), (x + .03, .31, .14), "gold", GOLD, r=.012, small=True) for x in (-.6, .6)]; k.box((-.1, .44, -.19), (.30, .475, .19), "cloth", PEARL, r=.015, small=True)
    P.hoop(k, (3.0, 3.35, z), .55, "#ffdca6", 5.0)


def tub(k):
    """A round basin of white shell, warm water with petals in it, light at its foot."""
    k.lathe([[0, .84], [.06, .86], [.07, .80]], "gold", GOLD, 56, small=False); k.lathe([[.030, .90], [.055, .88]], "glow", lin(LIT, 4.5), 56); k.lathe([[.07, .84], [.22, .98], [.42, 1.06], [.56, 1.10], [.60, 1.08], [.605, 1.02], [.58, .98]], "pearl", PEARL, 120, soft=4, ruffle=lambda a, v: 1 + .018 * np.abs(np.cos(a * 15)) * np.clip(1.2 - v * 1.4, 0, 1), small=False); k.lathe([[.60, 1.085], [.612, 1.06], [.605, 1.03]], "gold", GOLD, 60)
    k.lathe([[.58, .98], [.40, .94], [.20, .80], [.14, .5], [.13, 0]], "pearl", "#9fe6e0", 56, soft=3, small=False); k.lathe([[.47, .955], [.44, .948]], "glow", lin("#6ff0e6", 4.0), 56); k.sheet(lambda u, v: (np.cos(u * TURN) * .965 * v, .50 + .004 * np.sin(v * 22 + np.sin(u * TURN * 2) * 1.2), np.sin(u * TURN) * .965 * v), 48, 14, "water", "#bff4f0", out=(0, 1, 0))
    # (The game shows water as something clear that mirrors: its colour is a light under it.)
    k.sheet(lambda u, v: (np.cos(u * TURN) * .955 * v, .47 + 0 * u, np.sin(u * TURN) * .955 * v), 40, 4, "glow", lambda u, v: np.array(lin("#4fd2cc", .62))[None] * (1.25 - .75 * v)[:, None], out=(0, 1, 0), small=False)
    k.tube([(1.02, .60, .35), (1.02, .92, .35), (.94, 1.02, .32), (.78, 1.0, .27), (.74, .93, .26)], .020, "gold", GOLD, 9, 14)
    for n in range(9): a, q = n * 2.4, .30 + .55 * luck(n, 3); blossom(k, (np.cos(a) * q, .512, np.sin(a) * q), .05, "#ffb0c4", (0, 1, 0), n)



def bath(k):
    """By the glass, with the water of the sea before it: a round basin of white shell, warm water in it, light at its foot."""
    x, z = 3.55, 4.55
    with H.lifted(k): R.rug(k, x - .1, z, 1.55, "floor2")
    with k.at((x, 0, z)): tub(k)
    with k.at((2.02, 0, 5.35)): P.pouf(k, .27, .42, PEARL)
    with k.at((2.02, .42, 5.35), .3): P.folded(k, 4, .30, .24, [PEARL, "#8ed0c8", "#e8b9a0"], seed=4)
    bush(k, 4.75, 3.05, 1.8, 5); bush(k, 4.78, 5.85, 1.3, 6, "#d98a66")


def living(k):
    x, z = -2.75, 2.75
    with H.lifted(k): R.rug(k, x, z, 2.05, "shells")
    with k.at((x, 0, z - 1.55), np.pi):
        sofa(k)
        for q, (a, d) in enumerate(((-.40, "#e8d8bd"), (.30, "#d98a66"), (.44, "#efe4cc"))):
            with k.at((np.sin(a) * 1.92, .66, 2.0 * .30 - 2.0 + np.cos(a) * 1.92), a, 1, -.32, .10 * (q - 1)): H.cushion(k, .42 - .03 * q, d)
    with k.at((x + .05, 0, z + .35)): P.disc(k, .62, .38)
    with k.at((x - .15, .38, z + .25)): P.bowl(k, .16, .09, dye="#d98a66"); P.heap(k, .12, .07, lambda n: P.fruit_round(k, .042, "#8fae3c", "#e8b23a"), 7, .043)
    with k.at((x + .30, .38, z + .45), .3): H.lying_book(k)
    with k.at((x - .02, .38, z + .66), .5): H.tray(k)
    for a, b, t in ((-1.45, 1.55, .75), (1.35, 1.60, 2.4)):
        with k.at((x + a, 0, z + b), t, 1.08): R.chair(k)
    with k.at((-W, 0, 2.60), -np.pi / 2): P.niche(k, 0, .62, 2.22, 0, 2.1, .30, 3, "#1d5a62", "#efe6d4", "#ffe2b0", lambda n, a, b, y, w: (H.shops.books(k, a + .03, a + (b - a) * (.62 if n % 2 else .45), y, w, .30, n + 21, .19), H.P_things(k, a + (b - a) * (.66 if n % 2 else .5), b, y, w, n * 3 + 2)), .34, (-1.25, 1.25, .16, SPRING - .1)); k.box((-1.05, .16, -.03), (1.05, .54, 0), "lacquer", NIGHT, r=.012, small=False); k.tube([(-.14, .36, -.035), (.14, .36, -.035)], .009, "gold", GOLD, 7, 1)
    with k.at((-W + .10, 0, .05), -np.pi / 2): P.mirror(k, .92, 2.05)
    P.hoop(k, (x, 3.15, z), .80, "#ffdca6", 5.0); P.hoop(k, (x, 3.42, z), .46, "#ffdca6", 5.0)
    with k.at((-4.70, 0, 4.85), .35): H.floor_lamp(k)
    bush(k, -4.70, 5.75, 1.9, 9); bush(k, -4.72, 1.0, 1.5, 11, TEAL)


def drapes(k):
    for z, e in ((FRONT + .22, 1), (BACK - .22, -1)):
        for s in (-1, 1): P.curtain(k, *sorted((s * (W - .28), s * (W - 1.05))), .03, BEAM - .16, z, "#f3e9d6", 7, "silk")


def around(k):
    """What stands about it on its terrace."""
    for e in (-1, 1):
        planter(k, [(e * (W + 1.12), -6.4), (e * (W + 1.12), 0), (e * (W + 1.12), 6.6)], .48, .95, 3 + e, tall=1.15); planter(k, [(e * (DOOR + 1.05 + 2.4 * t), FRONT - 1.05 - .55 * np.sin(np.pi * t * .9)) for t in arc(7)], .42, .72, 8 + e, ("#ff8f6a", "#ff7aa6"), .72)
        for n, u in enumerate((.17, .205, .24, .275, .31, .36)):
            u = u if e < 0 else 1 - u
            for end in (-1, 1): x, y = bow(np.array(u), THICK * .8); vine(k, (float(x), float(y) + .03, float(lip(np.array(u), end)) + end * .10), .55 + .75 * luck(n, e, end + 3), n + 7 * end + e, 3, .20)
    for u in (.155, .185, .215): x, y = bow(np.array(u), THICK * .8); bougain(k, (float(x), float(y) + .06, float(lip(np.array(u), -1)) - .14), .95, int(u * 200))
    # The doorstep: a half round of pale stone with a line of gold, a mat with a word of welcome.
    k.sheet(lambda u, v: (np.cos(u * np.pi) * 2.5 * v, .012 + 0 * u, FRONT - .16 - np.sin(u * np.pi) * 2.6 * v), 40, 3, "art", "#f4ecdc", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(.5 + .48 * np.cos(u * np.pi) * v, .98 * np.sin(u * np.pi) * v)); k.tube([(np.cos(a) * 2.5, .012, FRONT - .16 - np.sin(a) * 2.6) for a in arc(41, 0, np.pi)], .018, "gold", GOLD, 5, 40); k.flat((-.75, .018, FRONT - 1.15), (.75, .018, FRONT - 1.15), (-.75, .018, FRONT - .45), "print", "#ffffff", out=(0, 1, 0), small=False, uv=place("mat"))
    # Behind it: two beds to lie on by the water, a table between them, a low fire.
    for e in (-1, 1):
        with k.at((e * 5.6, 0, 11.4), e * .42): lounger(k)
    with k.at((5.0, 0, 9.6)): P.disc(k, .30, .42, .04)
    with k.at((5.0, .42, 9.6)): P.bottle(k, .28, .042, "#c9a83a", 1)
    with k.at((4.86, .42, 9.52)): P.cup(k, .034, .08, "#8ed0c8")
    with k.at((-5.0, 0, 9.4)): k.lathe([[0, .30], [.04, .32], [.10, .20], [.24, .30], [.36, .46], [.40, .47], [.40, .42], [.34, .36], [.33, 0]], "pearl", PEARL, 44, soft=3, small=False); k.lathe([[.395, .475], [.412, .46], [.40, .42]], "gold", GOLD, 44); [k.ball((np.cos(q * 2.4) * .06 * q ** .7, .40 + .03 * (q % 3), np.sin(q * 2.4) * .06 * q ** .7), .055, "glow", lin(["#ffb060", "#ff8a4a", "#ffd090"][q % 3], 5.0), 9, 6) for q in range(12)]


def lounger(k):
    """A long seat bent in one sweep: a white shell and soft cushions on it; its head at -z."""
    zs, ys = [np.convolve(np.pad(np.interp(arc(61), [0, .30, .50, .76, 1], q), 5, "reflect", reflect_type="odd"), np.ones(11) / 11, "valid") for q in ([-1.0, -.42, -.05, .55, 1.05], [.98, .50, .36, .43, .35])]; at = lambda v: (np.interp(v, arc(61), zs), np.interp(v, arc(61), ys))
    def body(w, y0, y1, mat, dye, v0=0.0, v1=1.0, ribs=0): ring = np.array([[-w, y0], [-w * 1.03, (y0 + y1) / 2], [-w * .94, y1], [0, y1 + .012], [w * .94, y1], [w * 1.03, (y0 + y1) / 2], [w, y0], [0, y0], [-w, y0]]); end = lambda v: np.sqrt(np.clip(1 - (1 - np.clip(np.minimum(v, 1 - v) * 22, 0, 1)) ** 2, .02, 1)); k.sheet(lambda u, v: (np.interp(u * 8, range(9), ring[:, 0]) * (.55 + .45 * end(v)), at(v0 + (v1 - v0) * v)[1] + (y0 + y1) / 2 + (np.interp(u * 8, range(9), ring[:, 1]) - (y0 + y1) / 2) * end(v) * (1 - .22 * np.abs(np.cos(v * ribs * np.pi)) ** 10 if ribs else 1), at(v0 + (v1 - v0) * v)[0]), 20, 78 if ribs else 28, mat, dye, away=(0, .42, .1), small=False)
    body(.36, -.07, .0, "pearl", PEARL); body(.32, .0, .09, "velvet", "#f3ead8", .02, .98, 11); k.lathe([[0, .27], [.02, .27], [.05, .10], [.31, .08]], "gold", GOLD, 30)
    with k.at((0, at(np.array(.10))[1] + .15, at(np.array(.10))[0] - .02), 0, 1, .75): rolled(k, lambda t: ((t - .5) * .46, 0), [[-.10, 0], [0, .075], [.10, 0], [0, -.075]], "velvet", "#1f7a7c", 18, .10, 4)


def ground(k, r):
    """What it stands on: it is not kept, only the light it throws back is."""
    k.part = "street"; k.sheet(lambda u, v: (np.cos(u * TURN) * r * v, -.012 + 0 * u, np.sin(u * TURN) * r * v), 40, 4, "stone", "#8f9a9a", out=(0, 1, 0), small=False); k.part = "room"


# The villa under the shell. -----------------------------------------------------------------------------------------------------------------------------------
# A great fan of eleven parts that rises from its hinge at the back and leans out over the terrace; under it one round room behind glass, before it a table, and a pool along the edge of the terrace.
FAN, HINGE, RING = 11, np.array([0, 0, 8.6]), 15.5


def fan(a, t, o=0.0):
    """The shell: `a` from side to side (0 to 1), `t` from the hinge to the rim, `o`: so far outside it."""
    a, t = np.broadcast_arrays(np.asarray(a, float), np.asarray(t, float)); b = (a - .5) * np.pi; s, c = np.sin(b), np.maximum(np.cos(b), 0); high = .02 + 8.7 * c ** .92; R = np.stack([9.6 * s, high, 3.0 - 10.2 * c], -1); C = np.stack([8.4 * s, high * 1.07, 9.4 - 1.2 * s ** 2], -1); k = t[..., None]
    p = (1 - k) ** 2 * HINGE + 2 * k * (1 - k) * C + k * k * R; d = p - np.array([0, 1.2, 1.5]); return p + (np.asarray(o, float) / np.maximum(np.linalg.norm(d, axis=-1), 1e-6))[..., None] * d


swell = lambda a: np.abs(np.sin(np.asarray(a, float) * FAN * np.pi)) ** .62
rim = lambda a: 1 + .055 * swell(a)
_all = fan(*np.meshgrid(arc(241), arc(161)), -.16).reshape(-1, 3)
def under(x, z):
    """How high the shell is over a spot of the floor, on its inside."""
    d = np.hypot(_all[:, 0] - x, _all[:, 2] - z); near = np.argsort(d)[:6]; return float(_all[near, 1].max()) if d[near[0]] < .5 else 0.0
front = lambda s: (9.15 * np.sin(s * np.pi / 2), 3.2 - 5.6 * np.cos(s * np.pi / 2))


def shell(k):
    three = lambda p: (p[..., 0], p[..., 1], p[..., 2])
    with outside(k):
        k.sheet(lambda u, v: three(fan(u, v * rim(u), .10 + .26 * swell(u) * np.minimum(1, v * 2.5))), FAN * 10, 40, "shell", PEARL, away=(0, 1.2, 1.5), small=False)
        for q in range(1, FAN): k.tube([tuple(fan(q / FAN, t, .13)) for t in arc(41, .10, 1.0)], .045, "gold", GOLD, 7, 40)
        # The rim, thick and round, gold along it and a line of light on its inner side.
        n = FAN * 12; edge = lambda u, o: fan(u, rim(u), o)
        k.sheet(lambda u, v: three(edge(u, .12 + (.24 * swell(u) + .16) * np.cos(v * np.pi) - .08) + np.stack([0 * u, .02 * np.sin(v * np.pi), -.16 * np.sin(v * np.pi)], -1)), n, 8, "pearl", PEARL, out=(0, .2, -1), small=False); k.tube([tuple(edge(u, .12 + .30 * swell(u)) + [0, .02, -.10]) for u in arc(n + 1)], .035, "gold", GOLD, 6, n); k.sheet(lambda u, v: three(fan(u, rim(u) - .012 - .010 * v, -.155)), n, 1, "glow", lin(LIT, 5.0), away=(0, 1.2, -3), small=False); s = k.sheets[-1]; s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
        # The hinge: a round knot the parts grow out of.
        with k.at((0, 0, 9.0)): k.lathe([[0, 1.75], [.30, 1.80], [.75, 1.55], [1.15, 1.05], [1.35, .55], [1.40, 0]], "pearl", PEARL, 48, soft=3, small=False); k.lathe([[.26, 1.83], [.36, 1.82]], "glow", lin(LIT, 3.5), 48); k.lathe([[1.12, 1.12], [1.18, 1.06]], "gold", GOLD, 48)
    # Its inside: grooved the same way, warm light washing up from the walls.
    k.sheet(lambda u, v: three(fan(u, .06 + (v * .94) * rim(u) - .01 * v, -.16 + .20 * swell(u) * np.minimum(1, v * 2.5) * .8)), FAN * 10, 36, "shell", "#f6ebd6", away=(0, 1.2, 1.5), small=False); s = k.sheets[-1]; s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    for q in range(1, FAN): k.tube([tuple(fan(q / FAN, t, -.17)) for t in arc(31, .12, .985)], .022, "gold", GOLD, 5, 30)
    # (Two slender ribs in each part, and bows across them where the shell grew: they catch the light.)
    skin_ = lambda a, t: fan(a, .06 + t * .94 * float(rim(np.array(a))) - .01 * t, -.16 + .16 * float(swell(np.array(a))) * min(1, t * 2.5) - .012)
    for q in range(FAN):
        for o in (.30, .70): k.tube([tuple(float(c) for c in skin_((q + o) / FAN, t)) for t in arc(26, .16, .97)], .020, "calm", "#fbf6ea", 6, 40, small=False)
    for t in (.34, .56, .78): k.tube([tuple(float(c) for c in skin_(a, t)) for a in arc(FAN * 12 + 1, .012, .988)], .016, "calm", "#fbf6ea", 6, FAN * 12, small=False); k.tube([tuple(float(c) for c in skin_(a, t + .008)) for a in arc(FAN * 12 + 1, .012, .988)], .005, "gold", GOLD, 4, FAN * 12)


def pane(k):
    """The glass, from one foot of the shell round to the other: gold bars up to the shell, open in the middle."""
    many = 17; ends = np.linspace(-.93, .93, many + 1); beam = 3.05; top = {float(s): under(*front(s)) for s in arc(200, -.95, .95)}; tall = lambda s: float(np.interp(s, list(top), list(top.values()))); gap = 1.45
    with outside(k):
        for n, s in enumerate(ends):
            x, z = front(s)
            if abs(x) > gap + .3: k.box((x - .035, 0, z - .035), (x + .035, tall(s) + .1, z + .035), "gold", GOLD, r=.012, small=False)
        for e in (-1, 1): z = float(front(np.arcsin(gap / 9.15) / np.pi * 2)[1]); k.box((e * gap - .10, 0, z - .12), (e * gap + .10, beam, z + .12), "pearl", PEARL, r=.05, small=False); k.box((e * gap - e * .115 - .008, .05, z - .02), (e * gap - e * .115 + .008, beam - .05, z + .02), "glow", lin(LIT, 5.0), r=.002, small=True)
        lim = [s for s in arc(200, -.95, .95) if tall(s) > beam - .30]; k.tube([(*[float(front(s)[0])], beam, float(front(s)[1])) for s in np.linspace(lim[0], lim[-1], 60)], .085, "pearl", PEARL, 10, 60); k.tube([(float(front(s)[0]), beam - .02, float(front(s)[1]) - .085) for s in np.linspace(lim[0], lim[-1], 60)], .018, "gold", GOLD, 6, 60)
        mid = np.arcsin(gap / 9.15) / np.pi * 2
        for s0, s1, low in ((-.95, -mid, 0), (mid, .95, 0), (-mid, mid, beam)): k.sheet(lambda u, v, s0=s0, s1=s1, low=low: (lambda s: (front(s)[0], low + (np.interp(s, list(top), list(top.values())) + .05 - low) * v, front(s)[1]))(s0 + (s1 - s0) * u), 40, 1, "glass", "#ffffff", out=(0, 0, -1), small=False)
        k.tube([(float(front(s)[0]), .05, float(front(s)[1])) for s in np.linspace(-.95, -mid, 40)], .05, "gold", GOLD, 6, 40); k.tube([(float(front(s)[0]), .05, float(front(s)[1])) for s in np.linspace(mid, .95, 40)], .05, "gold", GOLD, 6, 40)
    foot = fan(1.0, arc(80)); back = lambda x: np.interp(np.abs(x), foot[:, 0], foot[:, 2])
    H.boards(k, [(float(front(s)[0]), float(front(s)[1])) for s in np.linspace(-.985, .985, 41)] + [(q, float(back(q)) + .30) for q in np.linspace(9.0, -9.0, 41)], "chevron", long=.75, wide=.13)
    for e in (-1, 1): k.tube([(e * (q[0] - .20), .07, q[2] - .12) for q in foot[2:-1:3]], .075, "pearl", PEARL, 10, 60, small=False)
    # (Warm light up the walls from behind it.)
    for e in (-1, 1): k.tube([(e * (q[0] - .17), .165, q[2] - .09) for q in foot[4:-6:3]], .022, "glow", lin(WARM, 9.0), 6, 60, small=False)


def worktop(k, w=1.7):
    """A kitchen without a wall: drawers in deep blue under a top of stone, its back a low white screen with things on it. Its back at z 0."""
    y, d = .93, .62; k.box((-w, .10, -d), (w, y - .05, 0), "lacquer", NIGHT, r=.02, small=False); k.box((-w + .03, 0, -d + .06), (w - .03, .11, 0), "stone", STONE, r=.01, small=False); k.box((-w - .03, y - .05, -d - .03), (w + .03, y, .02), "stone", "#f4f2ea", r=.016, small=False); k.box((-w - .02, y - .064, -d - .022), (w + .02, y - .05, -d), "gold", GOLD, r=.004, small=False); k.box((-w - .03, .02, .02), (w + .03, y + .30, .12), "pearl", PEARL, r=.04, small=False); k.flat((-w, y + .27, .015), (w, y + .27, .015), (-w, y + .25, .015), "line", lin(WARM, 4.0), out=(0, 0, -1)); n = int(round(w * 1.55)) * 2
    for i in range(n):
        a = -w + 2 * i * w / n
        for q0, q1 in ((.15, .48), (.51, .84)): k.box((a + .02, q0, -d - .018), (a + 2 * w / n - .02, q1, -d + .01), "lacquer", "#1a5460", r=.012, small=False); k.tube([(a + w / n - .10, q1 - .07, -d - .035), (a + w / n + .10, q1 - .07, -d - .035)], .009, "gold", GOLD, 7, 1)
    for x, z in ((.72, -.40), (1.12, -.40), (.92, -.18)):
        with k.at((x, y, z)): k.lathe([[.001, .13], [.004, .125], [.004, .115]], "gold", GOLD, 26); k.lathe([[.0035, .112], [.0035, .098]], "glow", lin("#ff9a5a", 2.4), 26)
    with k.at((-.95, y, -.32)): k.lathe([[.003, .24], [.006, .235], [-.10, .19], [-.12, .05], [-.12, 0]], "gold", "#e8c88a", 36)
    k.tube([(-.95, y, -.06), (-.95, y + .26, -.06), (-.95, y + .34, -.14), (-.95, y + .30, -.25), (-.95, y + .24, -.26)], .016, "gold", GOLD, 9, 14)
    for i, (x, h, c) in enumerate(((-1.52, .30, "#1d6a5c"), (-1.42, .24, "#c9a83a"), (.30, .28, "#b5533a"), (1.52, .22, "#8ed0c8"))):
        with k.at((x, y, -.16)): P.bottle(k, h, .042, c, i)
    with k.at((-.25, y, -.30), .3): P.basket(k, .19, .10); 
    with k.at((-.25, y + .09, -.30), 1.2): P.loaf_shell(k, .13, 2)


def lagoon(k):
    """A pool along the edge of the terrace, bent as the edge is; its water runs over the outer side, under the rail and down."""
    A0, A1, r0, r1 = -1.40, -.30, 10.9, 14.7; way = lambda u: A0 + (A1 - A0) * u; end = lambda u: np.sqrt(np.clip(1 - (1 - np.clip(np.minimum(u, 1 - u) * 5.6, 0, 1)) ** 2, 1e-4, 1)); mid, half = (r0 + r1) / 2, (r1 - r0) / 2; at = lambda u, q, y: (np.sin(way(u)) * (mid + q * half * end(u)), y + 0 * u, -np.cos(way(u)) * (mid + q * half * end(u))); ease = lambda u: .5 - .5 * np.cos(np.pi * u)
    with outside(k):
        k.sheet(lambda u, v: at(ease(u), 2 * v - 1, .34 + .004 * np.sin(v * 30 + u * 60)), 90, 16, "water", "#7fe6e0", out=(0, 1, 0), small=False); k.sheet(lambda u, v: at(ease(u), 2 * v - 1, .24), 60, 8, "glow", lambda u, v: np.array(lin("#2fb9b4", .50))[None] * (.7 + .7 * v)[:, None], out=(0, 1, 0), small=False)
        for q0, side in ((-1, -1), (1, 1)):
            prof = [[0, .30], [.03, .36], [.36, .34], [.44, .26], [.455, .10], [.42, 0], [.05, -.02]] if side < 0 else [[0, .30], [.28, .30], [.335, .20], [.34, 0], [.05, -.02]]; f = lambda u, v, side=side, prof=prof: (lambda m: at(ease(u), side * (1 + np.interp(m, range(len(prof)), [p[1] for p in prof]) / half), np.interp(m, range(len(prof)), [p[0] for p in prof])))(v * (len(prof) - 1)); k.sheet(f, 90, len(prof) - 1, "pearl", PEARL, away=None, small=False); s = k.sheets[-1]; c = np.stack(at(s["u"], side * 1.12, .2), 1)
            if np.einsum("ij,ij->i", s["n"], s["p"] - c).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
        k.sheet(lambda u, v: at(ease(u), -.985, .10 + .06 * v), 90, 1, "glow", lin(LIT, 4.5), out=None, away=(0, .2, 0), small=False); k.sheet(lambda u, v: at(ease(u), -1 - .372 / half, .03 + .035 * v), 90, 1, "glow", lin(LIT, 4.0), out=None, away=(-9, .2, -9), small=False)
        # (What runs over: a thin sheet down the outer side, and on beyond the edge of the terrace.)
        fall = lambda u: (A0 + .16 + (A1 - A0 - .32) * u); k.sheet(lambda u, v: (np.sin(fall(u)) * (15.62 + .7 * v ** .6), -.25 - 7.5 * v ** 1.2, -np.cos(fall(u)) * (15.62 + .7 * v ** .6)), 60, 16, "water", "#dff6f4", away=(0, -3, 0), small=False)


def villa(k):
    ground(k, RING); shell(k); pane(k); lagoon(k)
    # In the middle the seats, round a low table, before all of the view.
    with H.lifted(k): R.rug(k, 0, 3.0, 2.3, "shells")
    with k.at((0, 0, 4.7)):
        sofa(k, "#1f7a7c", 2.5, .86)
        for q, (a, d) in enumerate(((-.42, "#e8d8bd"), (-.30, "#d98a66"), (.34, "#efe4cc"), (.72, "#d98a66"))):
            with k.at((np.sin(a) * 2.42, .66, 2.5 * .30 - 2.5 + np.cos(a) * 2.42), a, 1, -.32, .10 * (q % 3 - 1)): H.cushion(k, .42 - .02 * q, d)
    with k.at((0, 0, 2.7)): P.disc(k, .72, .38)
    with k.at((-.15, .38, 2.6)): P.bowl(k, .18, .09, dye="#d98a66"); P.heap(k, .13, .07, lambda n: P.fruit_round(k, .042, "#8fae3c", "#e8b23a"), 8, .043)
    with k.at((.36, .38, 2.86), .3): H.lying_book(k)
    with k.at((.02, .38, 2.98), .6): H.tray(k)
    # A corner more, by the glass on the right: a deep chair to read in, its lamp, a small table.
    with k.at((5.45, 0, -.15), 1.05): H.armchair(k)
    with k.at((6.30, 0, .55), 2.6): H.floor_lamp(k)
    with k.at((4.98, 0, -.98)): P.disc(k, .22, .52, .04)
    with k.at((4.98, .52, -.98), .4): H.lying_book(k, "#c9824a", s=.8)
    with k.at((4.35, 0, .28)): P.pouf(k, .27, .36, "#c9714f")
    for x, t in ((-1.75, .9), (1.75, -.9)):
        with k.at((x, 0, 1.75), t + np.pi, 1.08): R.chair(k)
    for r, y in ((1.35, 5.1), (.95, 4.8), (.55, 4.55)): P.hoop(k, (0, y, 3.4), r, "#ffdca6", 5.0)
    # On the left the bed under its shell, and the bath by the glass.
    with H.lifted(k): R.rug(k, -5.3, 3.3, 1.9, "shells")
    with k.at((-5.3, 0, 5.1), -.35): bed(k)
    for x, z in ((-6.65, 3.9), (-3.85, 5.0)):
        with k.at((x, 0, z)): P.disc(k, .27, .52, .04)
        with k.at((x, .52, z)): H.table_lamp(k, .38, "#d98a66" if x < -5 else "#1b6a70")
    with k.at((0, .018, 0)): R.rug(k, -5.0, .35, 1.5, "floor2")
    with k.at((-5.0, 0, .45), 1.1): tub(k)
    with k.at((-3.45, 0, -.45)): P.pouf(k, .27, .42, PEARL)
    with k.at((-3.45, .42, -.45), .3): P.folded(k, 4, .30, .24, [PEARL, "#8ed0c8", "#e8b9a0"], seed=4)
    # On the right somebody cooks: drawers along the shell, a round bar before them.
    with k.at((5.55, 0, 5.05), .62): worktop(k)
    with k.at((4.6, 0, 2.9)):
        k.lathe([[0, .52], [.10, .56], [.12, .50], [.78, .44], [.86, .74], [.90, .88], [.93, .90], [.94, .88], [.94, 0]], "stone", "#f4f2ea", 64, soft=2, small=False); k.lathe([[.855, .765], [.875, .84]], "gold", GOLD, 64); k.lathe([[.045, .57], [.075, .57]], "glow", lin(LIT, 4.0), 64)
        with k.at((-.1, .94, .1)): P.stand(k, .19, .12); P.heap(k, .16, .125, lambda n: P.fruit_round(k, .048, "#e0a13e", "#e86a4a") if n % 2 else P.fruit_urchin(k, .046), 12, .05)
        with k.at((.42, .94, -.30), .4): P.cake(k, .11, .07)
        with k.at((-.52, .94, .42)): H.bouquet(k, .24, .08, "#1b6a70", seed=5)
        for a in (2.6, 3.3): 
            with k.at((np.sin(a) * .6, .94, np.cos(a) * .6)): P.cup(k)
        for a in (2.3, 3.14, 3.98, 4.8):
            with k.at((np.sin(a) * 1.28, 0, np.cos(a) * 1.28)): k.lathe([[0, .19], [.015, .19], [.03, .05], [.55, .032], [.60, .05]], "gold", GOLD, 20); k.lathe([[.60, .17], [.63, .205], [.68, .205], [.71, .17], [.712, 0]], "velvet", "#c9714f", 26, soft=2)
    for a in (0, 2.1, 4.2): x, z = 4.6 + np.cos(a) * .45, 2.9 + np.sin(a) * .45; P.lamp_bubble(k, (x, 2.05 + .16 * a / 2.1, z), .13); k.tube([(x, 2.20 + .16 * a / 2.1, z), (x, under(x, z), z)], .006, "gold", GOLD, 4, 1)
    bush(k, 7.7, 2.3, 1.5, 3); bush(k, 2.6, 6.9, 1.9, 5, TEAL); bush(k, -2.5, 6.8, 1.8, 9); bush(k, -7.7, 2.2, 1.3, 7, "#d98a66"); bush(k, 3.1, -.95, 1.3, 11)
    for a in range(1, FAN): p, q = fan(a / FAN, .42, -.20), fan(a / FAN, .47, -.20); k.tube([tuple(p + (q - p) * t) for t in (0, .5, 1)], .05, "glow", lin(WARM, 6.0), 6, 2, small=False)
    with outside(k):
        # Before it: the table under the rim, two beds by the pool, plants that hang from the shell and grow along its feet.
        with k.at((5.7, 0, -5.0)):
            P.disc(k, .95, .74)
            for n in range(5):
                a = n * TURN / 5 + .3
                with k.at((np.cos(a) * 1.35, 0, np.sin(a) * 1.35), -a + np.pi): R.chair(k)
                with k.at((np.cos(a) * .68, .74, np.sin(a) * .68), -a + np.pi * 1.5, .9): H.setting(k, ["#d98a66", "#e2c25a"][n % 2])
            with k.at((0, .74, 0)): H.bouquet(k, .27, .09, "#1b6a70", seed=4)
        for x, z, t in ((-2.6, -8.6, .45), (-.6, -9.6, .15)):
            with k.at((x, 0, z), t + np.pi): lounger(k)
        with k.at((-1.65, 0, -8.6)): P.disc(k, .28, .42, .04)
        with k.at((-1.65, .42, -8.6)): P.bottle(k, .28, .042, "#c9a83a", 1)
        for e in (-1, 1):
            foot = fan(.5 + e * .5, arc(9, .30, .97)); planter(k, [(float(p[0] + e * .95), float(p[2] + .55)) for p in foot], .48, .95, 3 + e, tall=1.1); planter(k, [(e * (8.6 - 2.4 * t), .15 - 2.6 * t) for t in arc(6)], .42, .72, 8 + e, ("#ff8f6a", "#ff7aa6"), .72)
        for n, u in enumerate((.09, .14, .18, .23, .29, .36, .44, .56, .63, .71, .77, .82, .86, .91)): p = fan(u, float(rim(u)), .18); vine(k, tuple(float(c) for c in p), .7 + .9 * luck(n, 5), n + 30, 3, .24)
        for u in (.11, .20, .80, .89): p = fan(u, float(rim(u)), .2); bougain(k, tuple(float(c) for c in p), 1.0, int(u * 200))
        k.sheet(lambda u, v: (np.cos(u * np.pi) * 2.5 * v, .012 + 0 * u, -2.5 - np.sin(u * np.pi) * 2.4 * v), 40, 3, "art", "#f4ecdc", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(.5 + .48 * np.cos(u * np.pi) * v, .98 * np.sin(u * np.pi) * v)); k.tube([(np.cos(a) * 2.5, .012, -2.5 - np.sin(a) * 2.4) for a in arc(41, 0, np.pi)], .018, "gold", GOLD, 5, 40)


# The round house with the planted balconies, and the flat on its garden side that is for sale. ---------------------------------------------------------------
LEVELS, SIDES, MIDDLE = (3.5, 6.75, 10.0, 13.25), 14, 3.0


def oval(a, wide, deep): c, s = np.cos(a), np.sin(a); return np.sign(s) * np.abs(s) ** .82 * wide, MIDDLE - np.sign(c) * np.abs(c) ** .82 * deep
def corners():
    """The walls of it stand on fourteen sides of one length; the middle one looks to the front."""
    a = arc(4001, 0, TURN); x, z = oval(a, 10.6, 6.5); l = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]; at = ((np.arange(SIDES) - .5) / SIDES % 1) * l[-1]; return [(float(np.interp(q, l, x)), float(np.interp(q, l, z))) for q in at]
def balcony(a, n, o=0.0):
    """The edge of the balconies of one storey: it swings out and in, each storey at another place."""
    k = 1 + .035 * np.cos(a * 5 + n * 1.9); x, z = oval(a, (12.6 + o) * k, (8.5 + o) * k); return x, z


def lit_window(k, wide, y0, y1, seed, field):
    """An arched window with somebody at home: warm light, curtains, a lamp or a plant. The wall round it is `field`."""
    deep, h, w = .75, y1 - y0, wide / 2; r = min(w, .46 * h); was, k.fine = k.fine, .5; P.niche(k, 0, y0, y1, 0, wide, deep, 1, "#f0d3a0", PEARL, "#ffe2b0", None, .46, field); tone = lin(["#ffcd92", "#ffd6a2", "#ffc68a", "#ffdcb0"][seed % 4], [.86, 1.0, .74, .92][(seed * 3) % 4])
    edge = lambda u: (-w + 2 * w * u, y1 - r + r * np.sqrt(np.clip(1 - np.clip((np.abs(2 * u - 1) * w - (w - r)) / r, 0, 1) ** 2, 0, 1)))
    k.sheet(lambda u, v: (edge(u)[0], y0 + (edge(u)[1] - y0) * v, deep - .02 + 0 * u), 12, 4, "glow", lambda u, v: np.array(tone)[None] * (.45 + .75 * v ** 1.4 + .25 * np.exp(-((u - .5) * 3) ** 2))[:, None], out=(0, 0, -1), small=False)
    for e in (-1, 1):
        if luck(seed, e + 2) > .25: b = .16 + .22 * luck(seed, e + 5); k.sheet(lambda u, v, e=e, b=b: (e * (w - .03 - b * w * u), y0 + .02 + (y1 - y0 - .30 - .22 * h * (1 - u)) * v, .16 + .035 * np.sin(u * 19) + 0 * v), 16, 1, "cloth", "#efe2c8", out=(0, 0, -1), small=True)
    kind = seed % 5
    if kind in (0, 3):
        with k.at((.3 * w, y0 + .02, .38)): k.lathe([[0, .10], [.04, .12], [.20, .13], [.21, .10], [.21, 0]], "glaze", TEAL, 14); blades(k, (0, .2, 0), 7, .8, .10, seed, seed % 3, .8)
    elif kind == 1: P.lamp_bubble(k, (-.25 * w, y0 + .62 * h, .40), .13)
    elif kind == 2: P.lamp_bubble(k, (.35 * w, y0 + .50 * h, .45), .16)
    k.tube([(0, y0, .02), (0, y1, .02)], .018, "gold", GOLD, 5, 1); k.fine = was


def house(k, V):
    """All of it from outside: walls with their windows, white bands of balconies with green hanging from them, a garden on the roof."""
    mid = lambda i: ((V[i][0] + V[(i + 1) % SIDES][0]) / 2, (V[i][1] + V[(i + 1) % SIDES][1]) / 2); own = {SIDES - 1, 0, 1}
    with outside(k):
        for n, y in enumerate((0, *LEVELS[:-1])):
            top = LEVELS[n] - .30
            for i in range(SIDES):
                if n == 0 and i in own: continue
                (x0, z0), (x1, z1) = V[i], V[(i + 1) % SIDES]; x, z = mid(i); half = np.hypot(x1 - x0, z1 - z0) / 2; d = np.array([x1 - x0, z1 - z0]) / half / 2; into = np.array([-d[1], d[0]]); into = into if np.dot(into, [0 - x, MIDDLE - z]) > 0 else -into
                with k.at((x, 0, z), float(np.arctan2(into[0], into[1]))): lit_window(k, 2.5 if (i + n) % 3 else 1.7, y + .10, y + (2.72 if (i + n) % 3 else 2.5), i * 7 + n * 3, (-half, half, y, top))
            for i in range(SIDES):
                if n or i not in (0, 1): k.tube([(V[i][0], y, V[i][1]), (V[i][0], top, V[i][1])], .13, "pearl", PEARL, 12, 1, small=False)
        a_ = lambda u: u * TURN
        for n, y in enumerate(LEVELS):
            roof_ = n == len(LEVELS) - 1; prof = [[-.30, -.34], [-.06, -.36], [.10, -.26], [.20, 0], [.24, .34], [.20, .66], [.08, .84], [-.06, .82], [-.12, .66], [-.12, .02]]; f = lambda u, v, y=y, n=n: (lambda m: (lambda q: (q[0], y + np.interp(m, range(len(prof)), [p[1] for p in prof]), q[1]))(balcony(a_(u), n, np.interp(m, range(len(prof)), [p[0] for p in prof]))))(v * (len(prof) - 1))
            k.sheet(f, 120, len(prof) - 1, "pearl", PEARL, away=None, small=False); s = k.sheets[-1]; c = np.stack([*balcony(a_(s["u"]), n, .05)], 1); c = np.stack([c[:, 0], np.full(len(c), y + .25), c[:, 1]], 1)
            if np.einsum("ij,ij->i", s["n"], s["p"] - c).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
            line = lambda o, h, n=n, y=y: [(*(lambda q: (float(q[0]), y + h, float(q[1])))(balcony(a, n, o)),) for a in arc(121, 0, TURN)]; k.tube(line(.02, .87), .030, "gold", GOLD, 6, 120, small=False); k.tube(line(.23, .10), .012, "gold", GOLD, 5, 120); k.sheet(lambda u, v, n=n, y=y: (lambda q: (q[0], y - .37 + 0 * u, q[1]))(balcony(a_(u), n, -.22 + .10 * v)), 120, 1, "glow", lin(LIT, 5.0), out=(0, -1, 0), small=False)
            k.sheet(lambda u, v, n=n, y=y: (lambda p, q: (p[0] + (q[0] - p[0]) * v, y - .33 + 0 * u, p[1] + (q[1] - p[1]) * v))(oval(a_(u), 10.2, 6.1), balcony(a_(u), n, -.28)), 120, 2, "shell", "#f4ead6", out=(0, -1, 0), small=False)
            if not roof_: k.sheet(lambda u, v, n=n, y=y: (lambda p, q: (p[0] + (q[0] - p[0]) * v, y + 0 * u, p[1] + (q[1] - p[1]) * v))(oval(a_(u), 10.2, 6.1), balcony(a_(u), n, -.10)), 120, 1, "stone", "#d9d6cc", out=(0, 1, 0), small=False)
            # What grows over the edge: thick in some places, a few strands in others.
            for q in range(26):
                a = (q + .6 * luck(q, n)) / 26 * TURN; x, z = balcony(np.array(a), n, .10); thick = np.sin(a * 3 + n * 2.2) + .5 * np.sin(a * 7 + n)
                if thick > -.35: vine(k, (float(x), y + .84, float(z)), .6 + .8 * max(0, thick) + .4 * luck(q, n, 3), q + n * 40, 2 + 2 * int(thick > .3), .42 if thick > .3 else .30, .135)
                if thick > .1: blades(k, (float(x) * .985, y + .76, float(z)), 6, .85, .17, q + n * 9, q % 3, 1.0)
                if thick > .9 and q % 3 == 0: bougain(k, (float(x), y + .88, float(z)), .9, q + n * 5)
        # The garden on the roof.
        y = LEVELS[-1]; k.sheet(lambda u, v: (lambda q: (q[0] * v, y + .10 + 0 * u, MIDDLE + (q[1] - MIDDLE) * v))(balcony(a_(u), 3, -.10)), 80, 4, "rough", "#3d5a38", out=(0, 1, 0), small=False)
        for q in range(30): a = q * 2.4; r = .30 + .62 * np.sqrt(luck(q, 91)); x, z = balcony(np.array(a), 3, -.6); blades(k, (float(x) * r, y + .10, MIDDLE + (float(z) - MIDDLE) * r), 9, 1.0 + .7 * luck(q, 92), .17, q + 70, q % 3, .8)
        # Round feet under the lowest band.
        for a in (.62, 1.45, 2.3, TURN - .62, TURN - 1.45, TURN - 2.3, np.pi):
            x, z = balcony(np.array(a), 0, -.45)
            with k.at((float(x), 0, float(z))): k.lathe([[0, .30], [.05, .31], [.12, .19], [1.2, .15], [2.6, .17], [3.0, .30], [3.22, .62]], "pearl", PEARL, 24, soft=2, small=False); k.lathe([[.13, .20], [.17, .19]], "gold", GOLD, 24)


def flat(k, V):
    """Three sides of the ground floor, open to the garden: one room for living and cooking, the bed and the bath behind a screen."""
    A, B, C, D = V[SIDES - 1], V[0], V[1], V[2]; X, back, high, beam = float(D[0]), 7.1, 3.12, 2.75; line = [A, B, C, D]; front_ = lambda x: np.interp(x, [p[0] for p in line], [p[1] for p in line])
    with outside(k):
        for (x0, z0), (x1, z1), door in ((A, B, 0), (B, C, 1), (C, D, 0)):
            k.tube([(x0, beam, z0), (x1, beam, z1)], .07, "pearl", PEARL, 10, 1, small=False); k.tube([(x0, beam - .02, z0 - .07), (x1, beam - .02, z1 - .07)], .014, "gold", GOLD, 5, 1); k.sheet(lambda u, v, x0=x0, z0=z0, x1=x1, z1=z1: (x0 + (x1 - x0) * u, beam + .45 * v, z0 + (z1 - z0) * u), 1, 1, "shell", PEARL, out=(0, 0, -1), small=False)
            if door: continue
            k.tube([(x0, .04, z0), (x1, .04, z1)], .04, "gold", GOLD, 6, 1); k.sheet(lambda u, v, x0=x0, z0=z0, x1=x1, z1=z1: (x0 + (x1 - x0) * u, .05 + (beam - .05) * v, z0 + (z1 - z0) * u), 1, 1, "glass", "#ffffff", out=(0, 0, -1), small=False)
            for q in (1 / 3, 2 / 3): k.tube([(x0 + (x1 - x0) * q, 0, z0 + (z1 - z0) * q), (x0 + (x1 - x0) * q, beam, z0 + (z1 - z0) * q)], .024, "gold", GOLD, 6, 1)
        for x, z in (B, C): k.box((x - .09, 0, z - .11), (x + .09, beam, z + .11), "pearl", PEARL, r=.05, small=False); s_ = np.sign(x); k.box((x - s_ * .102 - .006, .05, z - .02), (x - s_ * .102 + .006, beam - .05, z + .02), "glow", lin(LIT, 5.0), r=.002, small=True)
    # (A wall across it parts the living room from the bed and the bath; one goes through under an arch.)
    M0, M1, G0, G1 = 3.30, 3.66, -1.30, .30; R_ = .010
    H.boards(k, [A, B, C, D, (X, back), (-X, back)], "chevron", R_, long=.66)
    k.sheet(lambda u, v: (-X + 2 * X * u, high + 0 * u, front_(-X + 2 * X * u) + (back - front_(-X + 2 * X * u)) * v), 36, 6, "calm", H.CEILING, out=(0, -1, 0), small=False)
    xs = np.arange(-5.25, 5.3, 1.5); H.beams(k, xs, [float(front_(x)) + .05 for x in xs], M0, high); H.beams(k, xs, M1, back, high)
    # Its walls: plaster in frames; where one eats and reads, fluted wood below.
    f0 = float(front_(X)); H.panelled(k, (-X, f0), (-X, M0), 0, high, (1, 0), 4); H.panelled(k, (X, M0), (X, f0), 0, high, (-1, 0), 4, low="lacquer", lowdye="#1f6268"); H.panelled(k, (-X, M0), (G0, M0), 0, high, (0, -1), 3, low="lacquer", lowdye="#1f6268")
    H.panelled(k, (-X, M1), (-X, back), 0, high, (1, 0), 3, dye="#d5e2dc"); H.panelled(k, (-X, back), (-.62, back), 0, high, (0, -1), 4, dye="#d5e2dc"); H.panelled(k, (-.62, back), (X, back), 0, high, (0, -1), 4, plain=True, dye="#e6dac6"); H.panelled(k, (X, M1), (X, back), 0, high, (-1, 0), 2, dye="#e6dac6"); H.panelled(k, (-X, M1), (G0, M1), 0, high, (0, 1), 3, dye="#d5e2dc"); H.panelled(k, (G1, M1), (X, M1), 0, high, (0, 1), 4, dye="#e6dac6")
    H.arch(k, G0, G1, M0, M1, high, 1.95)
    # Books along the living room, in three recesses with a cupboard under each.
    third = (X - G1) / 3
    for n in range(3): H.bookcase(k, G1 + third * (n + .5), third - .38, M0, high, seed=n + 2, half=third / 2)
    # A ledge all round with light over it.
    for p, q in (((-X, f0), (-X, M0)), ((-X, M0), (X, M0)), ((X, M0), (X, f0)), ((-X, M1), (-X, back)), ((-X, back), (X, back)), ((X, back), (X, M1)), ((X, M1), (-X, M1))):
        d = np.array([q[0] - p[0], q[1] - p[1]]); d /= np.hypot(*d); n = np.array([d[1], -d[0]]); w_ = lambda o, y=2.84: [(p[0] + n[0] * o, y, p[1] + n[1] * o), (q[0] + n[0] * o, y, q[1] + n[1] * o)]; k.tube(w_(.075), .05, "calm", PEARL, 8, 1, small=False); k.tube(w_(.128), .008, "gold", GOLD, 5, 1); k.tube(w_(.045, 2.895), .012, "glow", lin(WARM, 9.0), 5, 1, small=False)
    # Left, cooking: drawers along the wall, open shelves over them; and the table under its lamps.
    with k.at((-X + .13, 0, .45), -np.pi / 2): worktop(k, 1.6)
    with k.at((-X, 0, .45), -np.pi / 2):
        for n, y in enumerate((1.62, 2.06)): k.box((-1.45, y - .035, -.26), (1.45, y, -.01), "stone", "#f4f2ea", r=.010, small=False); k.box((-1.46, y - .030, -.268), (1.46, y - .006, -.258), "gold", GOLD, r=.003, small=True); k.flat((-1.4, y - .037, -.10), (1.4, y - .037, -.10), (-1.4, y - .037, -.07), "glow", lin(WARM, 5.0), out=(0, -1, 0)); R.wares(k, -1.42, 1.42, y, -.14, 40 + n * 9)
    tx, tz = -2.70, .20
    with k.at((tx, 0, tz)):
        P.disc(k, .74, .74)
        for n in range(4):
            a = n * TURN / 4 + .78
            with k.at((np.cos(a) * 1.10, 0, np.sin(a) * 1.10), -a + np.pi, .94): R.chair(k)
            with k.at((np.cos(a) * .50, .74, np.sin(a) * .50), -a + np.pi / 2 + np.pi, .84): H.setting(k, ["#d98a66", "#e2c25a"][n % 2])
        with k.at((0, .74, 0)): H.bouquet(k, .25, .085, "#d98a66", seed=3)
    for a in (0, 2.1, 4.2): x, z, y = tx + np.cos(a) * .30, tz + np.sin(a) * .30, 1.95 + .10 * a / 2.1; P.lamp_bubble(k, (x, y, z), .11); k.tube([(x, y + .12, z), (x, high, z)], .005, "gold", GOLD, 4, 1)
    # A long low cupboard under a picture, with what one puts down as one comes in.
    with k.at((-3.60, 0, M0 - .05)):
        H.sideboard(k, 1.15); R.picture(k, 0, 1.92, 1.9, .95, "tide", z=.055)
        with k.at((-.82, .78, -.21)): H.table_lamp(k)
        with k.at((.72, .78, -.21)): H.bouquet(k, .30, .09, "#1b6a70", ("#fff0e4", "#ffd0b0", "#f7e6c4"), 7, 8, .055, 2)
        with k.at((.05, .78, -.20), .3): H.lying_book(k, "#7a2f2a")
        with k.at((.05, .832, -.20)): P.loaf_shell(k, .07, 4)
        with k.at((-.38, .78, -.22)): P.bowl(k, .11, .06, dye="#8ed0c8")
    # Right, living: the seats with their back to the books, a deep chair to read in, a rug under it all.
    x, z = 3.05, .55
    with H.lifted(k): R.rug(k, x, z, 2.05, "shells")
    with k.at((x, 0, z + 1.15)): sofa(k, "#1f7a7c", 1.9, .76)
    with k.at((x, 0, z + 1.15)):
        for q, (a, d) in enumerate(((-.40, "#e8d8bd"), (.40, "#d98a66"), (.24, "#efe4cc"))):
            with k.at((np.sin(a) * 1.80, .66, 1.9 * .30 - 1.9 + np.cos(a) * 1.80), a, 1, -.32, .10 * (q - 1)): H.cushion(k, .42 - .03 * q, d)
    with k.at((x, 0, z - .20)): P.disc(k, .58, .36)
    with k.at((x - .20, .36, z - .16), .4): H.tray(k)
    with k.at((x + .24, .36, z - .34), -.4): H.lying_book(k)
    with k.at((x + .16, .36, z + .16)): P.bowl(k, .11, .06, dye="#d98a66"); P.heap(k, .08, .05, lambda n: P.fruit_round(k, .034, "#8fae3c", "#e8b23a"), 6, .036)
    with k.at((X - .95, 0, -1.05), 2.45): H.armchair(k)
    with k.at((X - .42, 0, -.35)): P.disc(k, .22, .52, .04)
    with k.at((X - .42, .52, -.35), .5): H.lying_book(k, "#c9824a", s=.8)
    with k.at((X - .40, 0, -1.72), np.pi - .55): H.floor_lamp(k)
    with k.at((1.18, 0, -.62)): P.pouf(k, .29, .38, "#c9714f")
    with k.at((X, 0, .95), np.pi / 2): R.picture(k, 0, 1.92, .95, .95, "floor2", z=.055)
    P.hoop(k, (x, 2.62, z), .72, "#ffdca6", 5.0); P.hoop(k, (x, 2.80, z), .44, "#ffdca6", 5.0)
    # Curtains where the glass meets walls and posts.
    slope = float(np.arctan2(C[1] - D[1], D[0] - C[0]))
    for e in (-1, 1):
        with k.at((e * (C[0] + D[0]) / 2, 0, (C[1] + D[1]) / 2 + .24), e * slope):
            for a in (-1, 1): P.curtain(k, *sorted((a * 1.86, a * 1.22)), .03, beam - .06, 0, "#f0e4cf", 6, "silk")
    # Behind, right: the bed.
    with H.lifted(k): R.rug(k, 2.75, 5.35, 1.75, "shells")
    bx = 2.75
    P.fluted(k, (bx - 1.95, back - .014), (bx + 1.95, back - .014), .14, 2.10, (0, -1), "calm", "#c7d8d1", .12, .024); k.box((bx - 1.98, 2.10, back - .06), (bx + 1.98, 2.14, back), "gold", GOLD, r=.008, small=False)
    with k.at((bx, 0, back - .14)): bed(k)
    for q in (-1.42, 1.42):
        with k.at((bx + q, 0, back - .42)): P.disc(k, .25, .52, .04)
        with k.at((bx + q, .52, back - .42)): H.table_lamp(k, .38, "#d98a66" if q < 0 else "#1b6a70")
    with k.at((bx + 1.30, .52, back - .60), .5): H.lying_book(k, "#2f4a6a", s=.6)
    with k.at((bx, 0, back - 2.62)): k.box((-.80, .30, -.20), (.80, .44, .20), "velvet", "#c9714f", r=.07, small=False, nseg=2); [k.box((q - .03, 0, -.14), (q + .03, .31, .14), "gold", GOLD, r=.012, small=True) for q in (-.6, .6)]
    with k.at((bx + .30, .443, back - 2.62), np.pi / 2): H.throw(k, .30, .50, "#f1ede2")
    with k.at((X - .10, 0, 4.75), np.pi / 2): P.mirror(k, .92, 2.05)
    P.hoop(k, (bx, 2.62, 5.1), .55, "#ffdca6", 5.0)
    # Left, behind a screen of three leaves: the bath.
    H.screen(k, (-.75, 7.0), (-.95, 4.75))
    with H.lifted(k): R.rug(k, -3.55, 5.45, 1.62, "floor2")
    with k.at((-3.55, 0, 5.45), 2.2): tub(k)
    with k.at((-X + .02, 0, 5.40), -np.pi / 2): H.washstand(k)
    with k.at((-1.78, 0, 6.42)): P.pouf(k, .25, .40, PEARL)
    with k.at((-1.78, .40, 6.42), .3): P.folded(k, 4, .28, .22, [PEARL, "#8ed0c8", "#e8b9a0"], seed=4)
    with k.at((-3.3, 0, back), 0): R.picture(k, 0, 1.80, 1.45, .97, "shells", "print", z=-.0)
    for q, (px, pz) in enumerate(((-2.15, 4.35), (-4.75, 4.05))): P.lamp_bubble(k, (px, 1.95 + .2 * q, pz), .12); k.tube([(px, 2.08 + .2 * q, pz), (px, high, pz)], .005, "gold", GOLD, 4, 1)
    bush(k, -X + .50, 2.78, 1.7, 3); bush(k, X - .50, 2.70, 1.5, 5, TEAL); bush(k, -X + .55, -1.75, 1.5, 9, "#d98a66"); bush(k, -.35, 6.55, 1.5, 11); bush(k, -5.35, 6.55, 1.8, 13, TEAL); bush(k, 1.05, 4.15, 1.2, 15); bush(k, 5.35, 6.55, 1.5, 17, "#d98a66")


def flats(k):
    ground(k, 15.8); V = corners(); house(k, V); flat(k, V)
    with outside(k):
        # Its piece of garden: beds to both sides of the way in, two to lie on, a mat.
        for e in (-1, 1):
            planter(k, [(e * (1.9 + 6.4 * t), -7.2 + 1.9 * t ** 2) for t in arc(9)], .46, .86, 21 + e, tall=1.1); planter(k, [(e * (10.9 + .5 * np.sin(np.pi * t)), -1.8 + 8.6 * t) for t in arc(9)], .46, .9, 25 + e, ("#ff8f6a", "#ff7aa6"), 1.2)
        for x, t in ((3.0, .30), (4.7, .45)):
            with k.at((x, 0, -5.15), t + np.pi, .92): lounger(k)
        with k.at((-3.6, 0, -4.9)): P.disc(k, .42, .72)
        for a in (.4, 3.5):
            with k.at((-3.6 + np.cos(a) * .86, 0, -4.9 + np.sin(a) * .86), -a + np.pi, .94): R.chair(k)
        k.flat((-.7, .014, -4.75), (.7, .014, -4.75), (-.7, .014, -4.05), "print", "#ffffff", out=(0, 1, 0), small=False, uv=place("mat"))


def shore(k):
    with outside(k):
        roof(k); glass(k, FRONT, -1, DOOR, BEAM); glass(k, BACK, 1, WIDE, BEAM); around(k)
    ground(k, 19)
    hull(k); kitchen(k); dining(k); sleeping(k); bath(k); living(k); drapes(k)


def sharper(make):
    """The picture of light has only so much room: more of it for what one stands close to."""
    def own(k):
        make(k)
        for s in k.sheets:
            s["dense"] = .45 if s["part"] == "front" else 1.0
            if s["part"] == "room" and s["mat"] == "shell": s["mat"] = "calm"
            if s["mat"] == "mirror": s["dye"] = np.broadcast_to(lin("#cfdcd8"), s["dye"].shape).copy()
    return own


# (What the lamps' light is made whiter by when it is drawn, so that white walls stay white; `airy`: how much of the evening's blue comes in at the windows. insides.js)
PALE = [.93, 1.03, 1.34]
lamp = lambda x, y, z, power, colour="#ffe0b4", size=.35: dict(at=(x, y, z), power=power, colour=colour, size=size)
HOMES = dict(shore=dict(make=sharper(shore), sheet=2048, box=dict(lo=[-W, 0, FRONT], hi=[W, 4.4, BACK], mid=[0, 1.7, 0], near=[140, 155], dim=.62, pale=PALE, airy=20), lamps=[
    lamp(2.75, 2.35, -3.85, 46), lamp(-2.05, 1.7, -3.7, 30), lamp(-2.75, 2.9, 2.75, 60), lamp(3.0, 3.0, .78, 34), lamp(3.5, 2.9, 4.6, 26), lamp(0, 3.6, -1.0, 40, size=.6),
    # (Under both rims, and soft light on the shell from the terrace, as its lanterns give it.)
    lamp(0, 3.9, -8.0, 60), lamp(-3.2, 2.6, -7.6, 18), lamp(3.2, 2.6, -7.6, 18), lamp(0, 3.9, 8.3, 70), lamp(-9.6, 1.6, -5, 60, "#ffd9a0", .5), lamp(9.6, 1.6, -5, 60, "#ffd9a0", .5), lamp(-9.6, 1.6, 5, 60, "#bff0ea", .5), lamp(9.6, 1.6, 5, 60, "#bff0ea", .5), lamp(-5, 4.5, -13, 110, "#ffe2b8", .8), lamp(6, 7.5, -12, 110, "#ffe2b8", .8)]),
    villa=dict(make=sharper(villa), sheet=2048, box=dict(lo=[-8.6, 0, -2.4], hi=[8.6, 6.4, 8.2], mid=[0, 1.9, 2.6], near=[140, 155], dim=.7, pale=PALE, airy=11), lamps=[
    lamp(0, 4.3, 3.3, 85, size=.4), lamp(-5.2, 2.5, 3.2, 22, size=.2), lamp(-6.65, .98, 3.9, 6, "#ffd9a0", .08), lamp(-3.85, .98, 5.0, 6, "#ffd9a0", .08), lamp(-5.0, 2.6, .5, 24, size=.2), lamp(4.7, 1.8, 2.9, 30, size=.15), lamp(5.0, 2.7, 4.2, 22, size=.2), lamp(5.95, 1.42, .35, 10, "#ffd9a0", .1), lamp(0, 3.4, -.6, 24, size=.4),
    # (Under the rim, and soft light on the shell from round about.)
    lamp(0, 4.6, -4.8, 110, size=.6), lamp(5.7, 3.2, -5.0, 46), lamp(-5.0, 3.0, -4.4, 40), lamp(-9.6, 1.4, -8.4, 40, "#9ff0e6", .5), lamp(-12, 2.2, 5, 90, "#ffd9a0", .6), lamp(12, 2.2, 5, 90, "#ffd9a0", .6), lamp(-7, 3.0, 13.6, 90, "#bff0ea", .6), lamp(7, 3.0, 13.6, 90, "#bff0ea", .6), lamp(9, 8.0, -13, 160, "#ffe2b8", .9), lamp(-9, 8.0, -13, 130, "#ffe2b8", .9)]),
    flats=dict(make=sharper(flats), sheet=2048, box=dict(lo=[-5.6, 0, -3.4], hi=[5.6, 3.1, 7.1], mid=[0, 1.6, 0.6], near=[140, 155], dim=.9, pale=PALE, airy=20), lamps=[
    lamp(-2.70, 1.75, .20, 26, size=.12), lamp(3.05, 2.30, .55, 26, size=.3), lamp(4.35, 1.45, -1.45, 11, "#ffd9a0", .1), lamp(-4.42, 1.10, 3.02, 5, "#ffd9a0", .08), lamp(2.75, 2.3, 5.1, 20, size=.3), lamp(1.33, .95, 6.6, 5, "#ffd9a0", .08), lamp(4.17, .95, 6.6, 5, "#ffd9a0", .08), lamp(-3.5, 2.2, 4.9, 22, size=.2), lamp(-5.45, 1.75, 5.4, 6, size=.15),
    # (Under the lowest band, along the storeys, and from the garden round about.)
    lamp(-4.5, 2.7, -4.6, 26), lamp(4.5, 2.7, -4.6, 26), *[lamp(x, y + 2.3, z, 24) for y in LEVELS[:3] for x, z in ((-6.5, -4.4), (0, -4.8), (6.5, -4.4), (-12, 3), (12, 3), (0, 10.8))], lamp(-9, 3, -13, 90, "#ffd9a0", .6), lamp(9, 3, -13, 90, "#bff0ea", .6), lamp(-14.5, 5, 6, 80, "#bff0ea", .6), lamp(14.5, 5, 6, 80, "#ffd9a0", .6), lamp(0, 11, -15, 260, "#ffe2b8", 1.2)]))
