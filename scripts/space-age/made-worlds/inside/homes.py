# Open Historia — made worlds: homes of the Liss one can buy, from outside and from inside (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Each stands by itself on a terrace over the water: shaped round the middle of its floor, x to the right as he looks in at its door, z inwards, metres. `front` is what one sees from outside, `room` what is in it; both are lit in one go,
# so that the light of the rooms falls out on the terrace. Where it stands, what it costs and what stops him in it: src/Game/Space/made/doings/liss/homes.js. What floor it stands on, trees and water are the city's own.
import numpy as np
import homely as H
import parts as P
import seahome as S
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
        i = int(a * 199); x1, y1 = OVER[0][i], OVER[1][i]; d = np.hypot(x1, y1 - y - .1); f = .62 / max(.62, d); n_ = S.Grown(k, i, .8); x0, y0 = x1 * f, y + .10 + (y1 - y - .1) * f * .8; side = np.array([-(y1 - y0), x1 - x0]); p_ = lambda t, o=0.: (x0 + (x1 - x0) * t + side[0] * (.07 * np.sin(t * 6.3) + o * t ** 2), z, y0 + (y1 - y0) * t + side[1] * (.07 * np.sin(t * 6.3) + o * t ** 2))
        for o in (0., .16): t = arc(14, .0 if o == 0 else .45, 1.0); n_.tube(np.stack([np.broadcast_to(c, t.shape) for c in (p_(t, 0.) if o == 0 else tuple(a_ + (b_ - a_) * smooth(.45, 1., t) for a_, b_ in zip(p_(t, 0.), p_(t, o))))], -1), .020 - .008 * t, 7, S.NACRE, S.PEARL, .2)


def hull(k):
    """Its inside: floor, walls, the grooved ceiling with ribs, light behind a ledge."""
    S.plates(k, [(-W, FRONT + .02), (W, FRONT + .02), (W, BACK), (-W, BACK)], (-.3, -.6))
    for a, b in zip(BAY, BAY[1:]):
        g = 4; dent = lambda v, g=g: .055 * np.abs(np.sin(v * g * np.pi)) ** .8; k.sheet(lambda u, v, a=a, b=b: (*bow(.14 + .72 * u, dent(v)), a + (b - a) * v), 44, g * 6, "shell", "#f7efdf", small=False); facing(k, (0, 1.5, (a + b) / 2))
        for q in range(1, g): k.tube([(*(float(c) for c in bow(np.array(u), -.006)), a + (b - a) * q / g) for u in arc(33, .17, .83)], .011, "calm", "#e9c9b8", 4, 32)
    # (Its walls stand in folds up to the ledge; behind the ledge the shell of the roof begins.)
    for e in (-1, 1): S.folds(k, [(e * W, FRONT + .06), (e * W, BACK - .06)], SPRING + .02, e, cove=.20)
    for z, u0, u1 in ((z, .14, .86) for z in BAY[1:-1]):
        cut = lambda u: u0 + (u1 - u0) * u; prof = lambda v: (np.interp(v, [0, .12, .5, .88, 1], [0, .13, .15, .13, 0]), np.interp(v, [0, .12, .5, .88, 1], [-.13, -.11, 0, .11, .13])); k.sheet(lambda u, v, z=z, cut=cut: (*bow(cut(u), -prof(v)[0]), z + prof(v)[1]), 60, 8, "pearl", PEARL, small=False); facing(k, (0, 1.5, z)); k.tube([(*(float(c) for c in bow(np.array(u), -.156)), z) for u in arc(49, u0 + .002, u1 - .002)], .016, "calm", "#e9c9b8", 6, 48)
    for e in (-1, 1): k.box((e * (W + .01), SPRING - .10, FRONT + .1), (e * (W - .22), SPRING - .02, BACK - .1), "shell", PEARL, r=.03, small=False); k.box((e * (W - .212), SPRING - .02, FRONT + .1), (e * (W - .230), SPRING + .045, BACK - .1), "gold", GOLD, r=.005, small=False); k.flat((e * (W - .03), SPRING - .012, FRONT + .15), (e * (W - .03), SPRING - .012, BACK - .15), (e * (W - .16), SPRING - .012, FRONT + .15), "glow", lin("#ffdca6", 6.5), out=(0, 1, 0))


def put(k, x, z, turn, make, *a, y=0., seed=1, fine=.62, zone=1, **more):
    """Sets a thing of the family where it belongs: it looks to +z, or as far round as `turn` says."""
    with k.at((x, y, z), turn): return make(S.Grown(k, seed, fine, zone), *a, **more)


def counter(n, high=.93, wide=1.0, r=2.0, k=.82, food=True):
    """Where one cooks and hands over: the bent lip of a shell, he who cooks stands in its middle; on it embers, water that stands up, what there is to eat."""
    n.push((0, 0, 0), 0., k); top = S.G.bar(n, r, (-wide, wide), (0, 0), high / k, .8); was, n.fine = n.fine, n.fine * .8
    n.push(top(-wide * .72, -.42)); S.hearth(n, .24); n.pop(); n.push(top(wide * .74, -.44)); S.G.spring(n, .24, .50); n.pop()
    if food:
        for i, w in enumerate((-.30, .02, .34)):
            n.push(top(w * wide, -.40)); S.G.scallop(n, .17, .055, [S.NACRE, S.SEAFOAM, S.BLUSH][i], 13, .012)
            if i == 0: [S.G.lantern(n, (np.cos(b) * .078 * (j > 0), np.sin(b) * .078 * (j > 0), .022 + (j == 0) * .035), .044, "ember") for j, b in enumerate(np.arange(6) * TURN / 5)]
            elif i == 1: [S.G.starpod(n, (np.cos(b) * .066, np.sin(b) * .066, .022), .060, ["deep", "rose", "jade"][j], b) for j, b in enumerate((.3, 2.4, 4.5))]
            else: S.G.grapes(n, (0, 0, .022), .10, 26, "jade")
            n.pop()
        for i, w in enumerate((-.52, .52)): S.G.cupshell(n, top(w * wide, -.24), .13, [S.TIDE, S.HONEY][i], turn=i * 2.)
    n.fine = was
    for w in arc(9, -wide, wide): S._stop(n, (np.sin(w) * (r - .45), -np.cos(w) * (r - .45), .50))
    n.pop()


def seats(k, x, z, r, many, start=0., sort=0, scale=.98):
    for i in range(many): a = start + i * TURN / many; put(k, x + np.sin(a) * r, z + np.cos(a) * r, a + np.pi, lambda n, i=i: (n.push((0, 0, 0), 0., scale), S.G.seat(n, sort=(sort + i) % 3), S._stop(n, (0, 0, .34)), n.pop()), fine=.42, seed=i + 1)


def table(k, x, z, r=.55, high=.74, laid=1., seed=0, turn=0., fine=.45): put(k, x, z, turn, lambda n: (S.G.table(n, r, high, laid, seed), S._stop(n, (0, 0, r))), fine=fine, seed=seed + 1)
def jelly(k, x, y, z, r=.62, sort=0, power=9., seed=1): put(k, x, z, seed * .7, S.medusa, r, sort, power, y=y, seed=seed, fine=.5)
def settee(k, x, z, turn, wide=1.5, bend=2.1, silk=0, sort=0, parts=5): put(k, x, z, turn, S.cradle, wide, .50, .34, .46, sort, silk, int(wide * 26), bend=bend, segs=parts, lights=3)
def lounge(k, x, z, turn, silk=3, sort=0): put(k, x, z, turn, S.cradle, .42, 1.02, .30, .42, sort, silk, 24, 2.2, square=.95, pads=13, lights=2)
def hanging(k, at, long=1., seed=1, many=3, spread=.22, sort=None, wide=.05):
    """What hangs over an edge: wavy bands, here and there a drop of light."""
    S.G.ribbons(S.Grown(k, seed, .6), [(at[0] + (luck(n, seed, 2) - .5) * 2 * spread, at[2] + (luck(n, seed, 3) - .5) * spread, at[1]) for n in range(many)], long, sort or ["jade", "deep", "jade", "rose"][seed % 4], wide, .22, False)
def beds(k, path, wide=.8, seed=1, rich=.4, piece=2.3, fine=.34):
    """Beds along a way [(x, z), …]: one lip of a shell after the other, grown full."""
    p = np.array(path, float); q = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; many = max(1, int(round(q[-1] / piece))); on = lambda t: np.array([np.interp(t * q[-1], q, p[:, i]) for i in (0, 1)])
    for i in range(many): a, b = on((i + .04) / many), on((i + .96) / many); d = b - a; m = (a + b) / 2; put(k, m[0], m[1], float(np.arctan2(*d)), S.G.garden, float(np.hypot(*d)), wide, rich, [("jade", "rose", "deep"), ("deep", "ember", "jade"), ("jade", "ivory", "rose")][(i + seed) % 3], seed=seed * 7 + i, fine=fine, zone=1)


# (The hull is walled in folds below the ledge; hull() has them.)
def kitchen(k):
    """Behind the glass on the left: a wall of hollows with food in them, before it the bent counter and small high seats."""
    z = -3.70; put(k, -W + .02, z, -np.pi / 2, S.reef, 2.7, 2.16, "home", ("food", "vases", "food"), .50, 2, fine=.42); put(k, -W + .10, z, -np.pi / 2, counter, fine=.5, wide=.88)
    for i, a in enumerate((-.62, 0., .62)): put(k, -W + .10 + np.cos(a) * 1.98, z + np.sin(a) * 1.98, 0, S.perch, .62, 1, i, fine=.5)
    for i, (x, dz) in enumerate(((-3.45, -.85), (-3.25, 0), (-3.45, .85))): put(k, x, z + dz, 0, lambda n, i=i: S.G.floats(n, (0, 0, 2.05), .14, i % 2), fine=.6)
    S.G.LAMPS.append((np.array([-3.2, 1.9, z]), 26., .25, S.G.PEACH))


def dining(k):
    x, z = 2.95, -3.75; put(k, x, z, .3, S.bloom_rug, 1.75, ("#7c4a4e", "#b9807a", "#e6c2b0", "#f3e6d8"), 17); table(k, x, z, .72, .74, 1., 1); seats(k, x, z, 1.18, 4, .75, 0); jelly(k, x, 2.95, z, .72, 0, 16, 2)
    put(k, W - .24, z, np.pi / 2, S.wall_pool, .52, 1, y=1.55); put(k, 4.6, -5.45, 0, S.potted, 1.75, 1, fine=.45, seed=3); put(k, 4.62, -2.02, 0, S.potted, 1.3, 0, fine=.45, seed=4)


def sleeping(k):
    """On the right behind a veil: the bed under its open shell, and a view of the water from it."""
    z = .78; put(k, W - 1.55, z, -np.pi / 2, S.clam_bed, 0, 0, fine=.6); put(k, 3.6, -1.32, 0, S.veil, 2.9, 2.75, 33, "ivory", 3, fine=.6); [S._stop(S.Grown(k), (x, -1.32, .16)) for x in arc(8, 2.3, 5.0)]
    for q in (-1.52, 1.52): put(k, W - .62, z + q, 0, S.lantern_weed, 1.15, fine=.55, seed=int(q * 2) + 5); S._stop(S.Grown(k), (W - .62, z + q, .2))
    put(k, 1.95, z + .2, 0, S.urchin, .30, .36, 1); put(k, 3.1, z, 0, S.bloom_rug, 1.95, ("#355a6e", "#6f9fb0", "#bcd6d6", "#f0e6da"), 21)
    jelly(k, 3.2, 3.5, z, .66, 1, 10, 4)


def bath(k):
    """By the glass, with the water of the sea before it."""
    x, z = 3.55, 4.55; put(k, x, z, .6, S.pool, 1.06); S._stop(S.Grown(k), (x, z, 1.12)); put(k, 1.98, 5.35, 0, S.urchin, .27, .40, 3); put(k, 4.72, 2.98, 0, S.potted, 1.8, 0, fine=.45, seed=7, second="deep"); put(k, 4.72, 5.86, 0, S.potted, 1.2, 2, fine=.45, seed=8, sort="rose", second="ember")


def living(k):
    x, z = -2.75, 2.75; put(k, x, z + .2, 0, S.bloom_rug, 2.15); settee(k, x, z - 1.35, 0, 1.55, 2.2); table(k, x, z + .55, .58, .36, .8, 2)
    for i, (a, b) in enumerate(((-1.5, 1.75), (1.4, 1.75))): put(k, x + a, z + b, float(np.arctan2(-a, -b * .7)), S.cradle, .37, .37, .38, .44, i + 1, i + 1, 20, seed=i + 3)
    put(k, -W + .02, 2.60, -np.pi / 2, S.reef, 2.5, 2.16, "home", ("vases", "jewels"), .50, 4, fine=.42); put(k, -W + .30, .02, -np.pi / 2, S.still_water, .44, .94, fine=.6); S._stop(S.Grown(k), (-W + .3, .02, .4))
    jelly(k, x, 3.45, z + .1, .95, 0, 22, 5); put(k, -4.62, 4.86, .3, S.lantern_weed, 1.7, seed=6); S._stop(S.Grown(k), (-4.62, 4.86, .2)); put(k, -4.62, 5.75, 0, S.potted, 1.9, 1, fine=.45, seed=9, second="ember"); put(k, -4.72, .98, 0, S.potted, 1.0, 2, fine=.45, seed=11)


def drapes(k):
    for z in (FRONT + .24, BACK - .24):
        for s in (-1, 1): put(k, s * (W - .72), z, 0, S.veil, .86, BEAM - .14, 11, "ivory", int(z) + s, fine=.6)


def around(k):
    """What stands about it on its terrace."""
    for e in (-1, 1):
        beds(k, [(e * (W + 1.12), -6.4), (e * (W + 1.12), 0), (e * (W + 1.12), 6.6)], .92, 3 + e); beds(k, [(e * (DOOR + 1.05 + 2.4 * t), FRONT - 1.05 - .55 * np.sin(np.pi * t * .9)) for t in arc(7)], .66, 8 + e)
        for n, u in enumerate((.17, .205, .24, .275, .31, .36)):
            u = u if e < 0 else 1 - u
            for end in (-1, 1): x, y = bow(np.array(u), THICK * .8); hanging(k, (float(x), float(y) + .03, float(lip(np.array(u), end)) + end * .10), .9 + .8 * luck(n, e, end + 3), n + 7 * end + e + 20, 7, .30)
    for u in (.155, .185, .215): x, y = bow(np.array(u), THICK * .8); hanging(k, (float(x), float(y) + .06, float(lip(np.array(u), -1)) - .14), 1.3, int(u * 200), 8, .3, "rose", .07)
    # The doorstep: plates that have grown before the door. Behind the house two to lie on by the water, a table between them, embers to sit by.
    S.plates(k, [(np.cos(a) * 2.5, FRONT - .16 - np.sin(a) * 2.6) for a in arc(25, 0, np.pi)], (0, FRONT - .2), .36, .014)
    for e in (-1, 1): lounge(k, e * 5.6, 11.4, -e * .42, 3 if e < 0 else 0, 0)
    table(k, 5.0, 9.4, .32, .42, 0., 3); put(k, -5.0, 9.2, 0, lambda n: (n.push((0, 0, 0), 0., 2.0), S.hearth(n, .22), n.pop(), S._stop(n, (0, 0, .47))), fine=.6)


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
            if abs(x) > gap + .3: h = tall(s) + .1; t = arc(18); S.Grown(k, n, .9).tube(np.stack([x + .06 * np.sin(t * 5 + n), z + .02 * np.sin(t * 7 + n), h * t], -1), .034 - .012 * np.sin(np.pi * t), 8, S.NACRE, S.PEARL, .2)
        for e in (-1, 1): z = float(front(np.arcsin(gap / 9.15) / np.pi * 2)[1]); k.box((e * gap - .10, 0, z - .12), (e * gap + .10, beam, z + .12), "pearl", PEARL, r=.05, small=False); k.box((e * gap - e * .115 - .008, .05, z - .02), (e * gap - e * .115 + .008, beam - .05, z + .02), "glow", lin(LIT, 5.0), r=.002, small=True)
        lim = [s for s in arc(200, -.95, .95) if tall(s) > beam - .30]; k.tube([(*[float(front(s)[0])], beam, float(front(s)[1])) for s in np.linspace(lim[0], lim[-1], 60)], .085, "pearl", PEARL, 10, 60); k.tube([(float(front(s)[0]), beam - .02, float(front(s)[1]) - .085) for s in np.linspace(lim[0], lim[-1], 60)], .018, "gold", GOLD, 6, 60)
        mid = np.arcsin(gap / 9.15) / np.pi * 2
        for s0, s1, low in ((-.95, -mid, 0), (mid, .95, 0), (-mid, mid, beam)): k.sheet(lambda u, v, s0=s0, s1=s1, low=low: (lambda s: (front(s)[0], low + (np.interp(s, list(top), list(top.values())) + .05 - low) * v, front(s)[1]))(s0 + (s1 - s0) * u), 40, 1, "glass", "#ffffff", out=(0, 0, -1), small=False)
        k.tube([(float(front(s)[0]), .05, float(front(s)[1])) for s in np.linspace(-.95, -mid, 40)], .05, "gold", GOLD, 6, 40); k.tube([(float(front(s)[0]), .05, float(front(s)[1])) for s in np.linspace(mid, .95, 40)], .05, "gold", GOLD, 6, 40)
    foot = fan(1.0, arc(80)); back = lambda x: np.interp(np.abs(x), foot[:, 0], foot[:, 2])
    S.plates(k, [(float(front(s)[0]), float(front(s)[1])) for s in np.linspace(-.985, .985, 41)] + [(q, float(back(q)) + .30) for q in np.linspace(9.0, -9.0, 41)], (0, 3.0), .50)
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
    # In the middle the long seat, round a low table, before all of the view.
    put(k, 0, 3.0, 0, S.bloom_rug, 2.75); settee(k, 0, 4.9, np.pi, 2.2, 2.9, parts=7); table(k, 0, 2.75, .68, .38, 1., 1)
    for x in (-1.9, 1.9): put(k, x, 1.55, float(np.arctan2(-x, 1.3)), S.cradle, .38, .38, .38, .46, 1 if x < 0 else 2, 1 if x < 0 else 2, 20, seed=int(x) + 5)
    for y, r, x, z, q in ((4.55, 1.15, 0, 3.3, 0), (5.5, .62, -1.5, 4.3, 1), (5.15, .50, 1.55, 2.5, 0)): jelly(k, x, y, z, r, q, 34 * r ** 2, int(y * 9))
    # By the glass on the right somebody sits and looks out: a deep shell, a light that has grown beside it.
    put(k, 5.35, -.15, -2.35, S.cradle, .46, .50, .38, .62, 2, 0, 24, seed=8); put(k, 6.25, .62, .4, S.lantern_weed, 1.75, seed=9); S._stop(S.Grown(k), (6.25, .62, .2)); table(k, 4.35, -.55, .27, .50, 0., 2); put(k, 5.0, -1.12, 0, S.urchin, .26, .32, 1)
    # On the left the bed under its open shell, and the bath by the glass.
    put(k, -5.35, 4.30, np.pi - .55, S.clam_bed, 0, 0, fine=.6); put(k, -5.1, 3.7, 0, S.bloom_rug, 2.2, ("#7c4a4e", "#b9807a", "#e6c2b0", "#f3e6d8"), 23)
    for x, z in ((-7.05, 3.35), (-3.62, 5.05)): put(k, x, z, 0, S.lantern_weed, 1.15, fine=.55, seed=int(x * 3)); S._stop(S.Grown(k), (x, z, .2))
    put(k, -5.0, .35, 1.1, S.pool, 1.10); S._stop(S.Grown(k), (-5.0, .35, 1.16)); put(k, -3.40, -.55, 0, S.urchin, .27, .38, 3)
    # On the right somebody cooks: hollows with food in them before the shell, the bent counter round him, small high seats.
    put(k, 5.75, 5.30, .62, S.reef, 2.7, 2.05, "home", ("food", "vases", "food"), .50, 2, fine=.42); put(k, 5.75 - np.sin(.62) * .30, 5.30 - np.cos(.62) * .30, .62, counter, fine=.5)
    for a in (-.66, -.22, .22, .66): q = .62 + np.pi + a; put(k, 5.58 + np.sin(q) * 2.02, 5.06 + np.cos(q) * 2.02, 0, S.perch, .62, 1, int(a * 3) + 2, fine=.5)
    for i, a in enumerate((-.5, 0, .5)): q = .62 + np.pi + a; put(k, 5.58 + np.sin(q) * 1.35, 5.06 + np.cos(q) * 1.35, 0, lambda n, i=i: S.G.floats(n, (0, 0, 2.05 + .12 * (i % 2)), .15, i % 2), fine=.6)
    S.G.LAMPS.append((np.array([4.8, 1.95, 4.0]), 26., .25, S.G.PEACH))
    for x, z, h, q, c, d in ((7.75, 2.2, 1.7, 1, "jade", "rose"), (2.75, 6.75, 2.2, 1, "deep", "ember"), (-2.75, 6.75, 1.9, 0, "jade", "rose"), (-7.7, 1.55, 1.3, 2, "rose", "ember"), (3.0, -1.35, 1.2, 0, "deep", "rose")): put(k, x, z, 0, S.potted, h, q, .30, c, d, fine=.45, seed=int(x * 3) + 30)
    for a in range(1, FAN): n_ = S.Grown(k, a, .8); [S.drop(n_, tuple(float(fan(a / FAN, t, -.23)[c]) for c in (0, 2, 1)), .030 + .022 * np.sin(np.pi * (t - .30) / .34), S.HONEY * .6 + .4, 3.2, 1.2, 7) for t in arc(9, .30, .64)]; p = fan(a / FAN, .46, -.55); S.G.LAMPS.append((p, 9., .3, S.G.PEACH))
    with outside(k):
        # Before it: the table under the rim, two to lie on by the pool, what hangs from the shell and grows along its feet.
        table(k, 5.7, -5.0, .85, .74, 1., 0); seats(k, 5.7, -5.0, 1.38, 5, .3, 1); jelly(k, 5.7, 3.15, -5.0, 1.0, 0, 14, 11)
        for x, z, t in ((-2.6, -8.6, .45), (-.6, -9.6, .15)): lounge(k, x, z, t + np.pi, 3 if x < -2 else 0, 1)
        table(k, -1.55, -8.35, .28, .42, 0., 4)
        for e in (-1, 1):
            foot = fan(.5 + e * .5, arc(9, .30, .97)); beds(k, [(float(p[0] + e * .95), float(p[2] + .55)) for p in foot], .92, 3 + e); beds(k, [(e * (8.6 - 2.4 * t), .15 - 2.6 * t) for t in arc(6)], .66, 8 + e)
        for n, u in enumerate((.09, .14, .18, .23, .29, .36, .44, .56, .63, .71, .77, .82, .86, .91)): p = fan(u, float(rim(u)), .18); hanging(k, tuple(float(c) for c in p), 1.0 + 1.0 * luck(n, 5), n + 30, 8, .34)
        for u in (.11, .20, .80, .89): p = fan(u, float(rim(u)), .2); hanging(k, tuple(float(c) for c in p), 1.4, int(u * 200), 8, .3, "rose", .07)
        S.plates(k, [(np.cos(a) * 2.5, -2.5 - np.sin(a) * 2.4) for a in arc(25, 0, np.pi)], (0, -2.5), .36, .014)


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
                if thick > -.35: hanging(k, (float(x), y + .84, float(z)), .9 + .9 * max(0, thick) + .5 * luck(q, n, 3), q + n * 40, 4 + 4 * int(thick > .3), .60 if thick > .3 else .42, None, .07)
                if thick > .1: S.G.bush(S.Grown(k, q + n * 9, .6, 1), (float(x) * .985, float(z), y + .70), .48, .50, 9, ["jade", "deep", "jade", "ivory"][q % 4], ["rose", "ember", "ivory"][q % 3], False, .3)
                if thick > .9 and q % 3 == 0: hanging(k, (float(x), y + .88, float(z)), 1.3, q + n * 5, 8, .4, "rose", .09)
        # The garden on the roof.
        y = LEVELS[-1]; k.sheet(lambda u, v: (lambda q: (q[0] * v, y + .10 + 0 * u, MIDDLE + (q[1] - MIDDLE) * v))(balcony(a_(u), 3, -.10)), 80, 4, "rough", "#3d5a38", out=(0, 1, 0), small=False)
        for q in range(22):
            a = q * 2.4; r = .30 + .62 * np.sqrt(luck(q, 91)); x, z = balcony(np.array(a), 3, -.6); at = (float(x) * r, MIDDLE + (float(z) - MIDDLE) * r, y + .10); n_ = S.Grown(k, q + 70, .6, 1)
            if q % 3 == 0: S.G.belltree(n_, at, 2.4 + 1.6 * luck(q, 92), ["rose", "deep", "ember"][q % 9 // 3], 1.1, False, .8)
            elif q % 3 == 1: S.G.bush(n_, at, .85, .9, 14, ["jade", "deep"][q % 2], "rose", False)
            else: S.G.plume(n_, at, 1.5, 7, ["jade", "ivory"][q % 2], near=False)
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
    # (A wall across it parts the living room from the bed and the bath; one goes through between two strands of pearl.)
    M0, M1, G0, G1 = 3.30, 3.66, -1.30, .30; f0 = float(front_(X)); w, mid = (G1 - G0) / 2, (G0 + G1) / 2
    S.plates(k, [A, B, C, D, (X, back), (-X, back)], (2.9, .6)); S.tide_ceiling(k, (-X, front_, X, back), high, [(3.0, .55), (-2.0, .3), (2.75, 5.2), (-3.5, 5.4)])
    # Its walls: folds from the floor up into the ceiling.
    S.folds(k, [(-X, f0), (-X, M0), (G0 - .02, M0)], high, -1); S.folds(k, [(G1 + .02, M0), (X, M0), (X, f0)], high, -1)
    S.folds(k, [(G0 - .02, M1), (-X, M1), (-X, back), (X, back), (X, M1), (G1 + .02, M1)], high, -1, dye=("#8fb0ab", "#cfe0d8", "#eef0e6", "#fbf6ef"), light=(.45, .95, .88))
    H.arch(k, G0, G1, M0, M1, high, 1.95, "#f3e6da")
    for z in (M0, M1): put(k, mid, z, 0, S.gate, w, 1.95, high - .32, fine=.8)
    # A wall of hollows along the living room: what they keep of their life.
    put(k, (G1 + X) / 2 + .12, M0 - .03, 0, S.reef, 4.1, 2.42, "home", ("vases", "jewels", "vases"), .56, 3, fine=.42)
    # Left, cooking: hollows with food in them, the bent counter round him who cooks; then the table under its light.
    z = .55; put(k, -X + .02, z, -np.pi / 2, S.reef, 2.5, 2.2, "home", ("food", "vases", "food"), .50, 2, fine=.42); put(k, -X + .12, z, -np.pi / 2, counter, fine=.5, wide=.86)
    for i, d in enumerate((-.7, .7)): put(k, -X + 1.42, z + d, 0, lambda n, i=i: S.G.floats(n, (0, 0, 2.02), .14, i % 2), fine=.6)
    tx, tz = -1.95, .10; table(k, tx, tz, .58, .74, 1., 1, fine=.5); seats(k, tx, tz, .98, 4, .78, 0, .94); jelly(k, tx, 2.72, tz, .66, 0, 12, 2)
    # By the way to the bed: a round of water on the wall, something that grows below it.
    put(k, -3.55, M0 - .24, 0, S.wall_pool, .55, 0, y=1.62); put(k, -4.72, 2.62, 0, S.potted, 1.55, 1, fine=.45, seed=3); put(k, -2.3, M0 - .52, 0, S.potted, .95, 2, .24, fine=.45, seed=5)
    # Right, living: the long seat with its back to the hollows, a deep shell, a light that has grown beside it.
    x, z = 3.05, .55; put(k, x, z - .1, 0, S.bloom_rug, 2.1); settee(k, x, z + 1.10, np.pi, 1.55, 2.2); table(k, x, z - .35, .55, .36, .8, 0)
    put(k, X - 1.05, -1.25, -.95, S.cradle, .42, .44, .38, .56, 2, 2, 22, seed=8); put(k, X - .42, -1.98, .5, S.lantern_weed, 1.7, seed=9); S._stop(S.Grown(k), (X - .42, -1.98, .2)); put(k, 1.45, -1.05, 0, S.urchin, .29, .36, 1)
    put(k, X - .24, .55, np.pi / 2, S.wall_pool, .50, 1, y=1.65); jelly(k, x, 2.80, z - .1, .86, 0, 20, 5)
    # What hangs at the glass, where it meets walls and posts.
    for (x0, z0), (x1, z1) in ((A, B), (C, D)):
        d = np.array([x1 - x0, z1 - z0]) / np.hypot(x1 - x0, z1 - z0)
        for t in (.12, .88): put(k, x0 + (x1 - x0) * t - d[1] * .24, z0 + (z1 - z0) * t + d[0] * .24, float(np.arctan2(-d[1], d[0])), S.veil, .66, beam - .08, 9, "ivory", int(t * 9), fine=.6)
    # Behind, right: the bed under its open shell.
    bx = 2.95; put(k, bx, back - 1.62, np.pi, S.clam_bed, 0, 0, fine=.6); put(k, bx, back - 2.0, 0, S.bloom_rug, 2.0, ("#355a6e", "#6f9fb0", "#bcd6d6", "#f0e6da"), 21)
    for q in (-1.62, 1.62): put(k, bx + q, back - .60, 0, S.lantern_weed, 1.15, fine=.55, seed=int(q * 2) + 7); S._stop(S.Grown(k), (bx + q, back - .60, .2))
    put(k, X - .45, 4.45, np.pi / 2, S.still_water, .44, .94, fine=.6); S._stop(S.Grown(k), (X - .4, 4.45, .4)); jelly(k, bx, 2.78, 5.0, .62, 1, 9, 6)
    # Left, behind a veil: the bath, and where one washes.
    put(k, -.95, 5.75, np.pi / 2, S.veil, 2.3, 2.85, 27, "deep", 4, fine=.6); [S._stop(S.Grown(k), (-.95, z_, .16)) for z_ in arc(8, 4.7, 6.85)]
    put(k, -3.45, 5.40, 2.2, S.pool, 1.06); S._stop(S.Grown(k), (-3.45, 5.40, 1.12)); table(k, -X + .62, 5.35, .30, .84, 0., 5); put(k, -X + .26, 5.35, -np.pi / 2, S.still_water, .27, .33, 1.22, fine=.5)
    put(k, -1.72, 6.55, 0, S.urchin, .25, .38, 3)
    for i, (d, q) in enumerate(((-2.3, 4.2), (-4.7, 6.5))): put(k, d, q, 0, lambda n, i=i: S.G.floats(n, (0, 0, 2.2 - .2 * i), .15, 1 - i), fine=.6); S.G.LAMPS.append((np.array([d, 1.95 - .2 * i, q]), 9., .15, S.G.PEACH))
    for px, pz, h, q, c, d in ((X - .52, 2.62, 1.0, 2, "jade", "rose"), (-X + .55, -1.75, 1.7, 0, "jade", "rose"), (-.45, 6.6, 1.6, 1, "jade", "rose"), (-5.35, 6.62, 1.2, 2, "deep", "rose"), (.95, 4.15, .9, 0, "deep", "ember"), (5.42, 6.62, 1.7, 1, "jade", "ember")): put(k, px, pz, 0, S.potted, h, q, .27, c, d, fine=.45, seed=int(px * 7) + 60)


def flats(k):
    ground(k, 15.8); V = corners(); house(k, V); flat(k, V)
    with outside(k):
        # Its piece of garden: beds to both sides of the way in, two to lie on, a table for two.
        for e in (-1, 1): beds(k, [(e * (1.9 + 6.4 * t), -7.2 + 1.9 * t ** 2) for t in arc(9)], .84, 21 + e); beds(k, [(e * (10.9 + .5 * np.sin(np.pi * t)), -1.8 + 8.6 * t) for t in arc(9)], .88, 25 + e)
        for x, t in ((3.0, .30), (4.9, .45)): lounge(k, x, -5.15, t + np.pi, 3 if x < 4 else 0, 0)
        table(k, -3.6, -4.95, .47, .74, 1., 2); seats(k, -3.6, -4.95, .90, 2, 1.2, 1); S.plates(k, [(-1.5, -4.95), (1.5, -4.95), (1.85, -3.6), (-1.85, -3.6)], (0, -3.6), .36, .014)


def shore(k):
    with outside(k):
        roof(k); glass(k, FRONT, -1, DOOR, BEAM); glass(k, BACK, 1, WIDE, BEAM); around(k)
    ground(k, 19)
    hull(k); kitchen(k); dining(k); sleeping(k); bath(k); living(k); drapes(k)


def sharper(make, lamps):
    """The picture of light has only so much room: more of it for what one stands close to. `lamps`: those of the family's things are added to them."""
    own_ = list(lamps)
    def own(k):
        S.STOPS.clear(); S.G.LAMPS.clear(); make(k); lamps[:] = own_; S.settled(k, lamps); k.stops = list(S.STOPS)
        for s in k.sheets:
            s["dense"] = .45 if s["part"] == "front" else 1.0
            if s["part"] == "room" and s["mat"] == "shell": s["mat"] = "calm"
            if s["mat"] == "mirror": s["dye"] = np.broadcast_to(lin("#cfdcd8"), s["dye"].shape).copy()
    return own


# (What the lamps' light is made whiter by when it is drawn, so that white walls stay white; `airy`: how much of the evening's blue comes in at the windows. insides.js)
PALE = [.93, 1.03, 1.34]
lamp = lambda x, y, z, power, colour="#ffe0b4", size=.35: dict(at=(x, y, z), power=power, colour=colour, size=size)
HOMES = dict(shore=dict(make=shore, sheet=2048, box=dict(lo=[-W, 0, FRONT], hi=[W, 4.4, BACK], mid=[0, 1.7, 0], near=[140, 155], dim=.62, pale=PALE, airy=20), lamps=[
    lamp(2.75, 2.35, -3.85, 46), lamp(-2.05, 1.7, -3.7, 30), lamp(-2.75, 2.9, 2.75, 60), lamp(3.0, 3.0, .78, 34), lamp(3.5, 2.9, 4.6, 26), lamp(0, 3.6, -1.0, 40, size=.6),
    # (Under both rims, and soft light on the shell from the terrace, as its lanterns give it.)
    lamp(0, 3.9, -8.0, 60), lamp(-3.2, 2.6, -7.6, 18), lamp(3.2, 2.6, -7.6, 18), lamp(0, 3.9, 8.3, 70), lamp(-9.6, 1.6, -5, 60, "#ffd9a0", .5), lamp(9.6, 1.6, -5, 60, "#ffd9a0", .5), lamp(-9.6, 1.6, 5, 60, "#bff0ea", .5), lamp(9.6, 1.6, 5, 60, "#bff0ea", .5), lamp(-5, 4.5, -13, 110, "#ffe2b8", .8), lamp(6, 7.5, -12, 110, "#ffe2b8", .8)]),
    villa=dict(make=villa, sheet=2048, box=dict(lo=[-8.6, 0, -2.4], hi=[8.6, 6.4, 8.2], mid=[0, 1.9, 2.6], near=[140, 155], dim=.7, pale=PALE, airy=11), lamps=[
    lamp(0, 4.3, 3.3, 85, size=.4), lamp(-5.2, 2.5, 3.2, 22, size=.2), lamp(-6.65, .98, 3.9, 6, "#ffd9a0", .08), lamp(-3.85, .98, 5.0, 6, "#ffd9a0", .08), lamp(-5.0, 2.6, .5, 24, size=.2), lamp(4.7, 1.8, 2.9, 30, size=.15), lamp(5.0, 2.7, 4.2, 22, size=.2), lamp(5.95, 1.42, .35, 10, "#ffd9a0", .1), lamp(0, 3.4, -.6, 24, size=.4),
    # (Under the rim, and soft light on the shell from round about.)
    lamp(0, 4.6, -4.8, 110, size=.6), lamp(5.7, 3.2, -5.0, 46), lamp(-5.0, 3.0, -4.4, 40), lamp(-9.6, 1.4, -8.4, 40, "#9ff0e6", .5), lamp(-12, 2.2, 5, 90, "#ffd9a0", .6), lamp(12, 2.2, 5, 90, "#ffd9a0", .6), lamp(-7, 3.0, 13.6, 90, "#bff0ea", .6), lamp(7, 3.0, 13.6, 90, "#bff0ea", .6), lamp(9, 8.0, -13, 160, "#ffe2b8", .9), lamp(-9, 8.0, -13, 130, "#ffe2b8", .9)]),
    flats=dict(make=flats, sheet=2048, box=dict(lo=[-5.6, 0, -3.4], hi=[5.6, 3.1, 7.1], mid=[0, 1.6, 0.6], near=[140, 155], dim=.9, pale=PALE, airy=20), lamps=[
    lamp(-2.70, 1.75, .20, 26, size=.12), lamp(3.05, 2.30, .55, 26, size=.3), lamp(4.35, 1.45, -1.45, 11, "#ffd9a0", .1), lamp(-4.42, 1.10, 3.02, 5, "#ffd9a0", .08), lamp(2.75, 2.3, 5.1, 20, size=.3), lamp(1.33, .95, 6.6, 5, "#ffd9a0", .08), lamp(4.17, .95, 6.6, 5, "#ffd9a0", .08), lamp(-3.5, 2.2, 4.9, 22, size=.2), lamp(-5.45, 1.75, 5.4, 6, size=.15),
    # (Under the lowest band, along the storeys, and from the garden round about.)
    lamp(-4.5, 2.7, -4.6, 26), lamp(4.5, 2.7, -4.6, 26), *[lamp(x, y + 2.3, z, 24) for y in LEVELS[:3] for x, z in ((-6.5, -4.4), (0, -4.8), (6.5, -4.4), (-12, 3), (12, 3), (0, 10.8))], lamp(-9, 3, -13, 90, "#ffd9a0", .6), lamp(9, 3, -13, 90, "#bff0ea", .6), lamp(-14.5, 5, 6, 80, "#bff0ea", .6), lamp(14.5, 5, 6, 80, "#ffd9a0", .6), lamp(0, 11, -15, 260, "#ffe2b8", 1.2)]))
for _one in HOMES.values(): _one["make"] = sharper(_one["make"], _one["lamps"])


# (`python3 homes.py <file.js>`: what of all that stands in and about them is solid, for made/kitHomes.js; x the other way round, as the game has it.)
if __name__ == "__main__":
    import json
    import sys
    from clay import Clay
    rows = {}
    for name, one in HOMES.items(): k = Clay(); one["make"](k); rows[name] = [[round(-x, 2) + 0.0, z, r] for x, z, r in k.stops]
    open(sys.argv[1], "w").write("/*! Open Historia — made worlds: what of the things in the homes of the Liss is solid © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */\n// Made by scripts/space-age/made-worlds/inside/homes.py, never edited: x, z, how wide, in metres.\nexport const HOME_STOPS = Object.freeze({\n" + "".join(f"  {name}: {json.dumps(some)},\n" for name, some in rows.items()) + "});\n"); print({name: len(some) for name, some in rows.items()})
