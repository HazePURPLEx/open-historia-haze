# Open Historia — made worlds: what stands, hangs and lies inside houses (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Furniture and goods, each made of clay.py's sheets round its own foot at 0. None knows which house or city it is in: colours and what a sheet of it shows come from whoever sets it down (liss.py).
import numpy as np
from art import place
from clay import TURN, blend, lin, luck

GOLD, BRONZE, PEARL, CREAM, GREEN, DARK, TEAL = "#e2b768", "#a9793a", "#eceee8", "#ddd6c6", "#17393d", "#12262a", "#1d6a6e"
arc = lambda n, a=0., b=1.: np.linspace(a, b, n)


def ledge(k, x0, x1, z, y, deep, thick=0.035, mat="stone", dye=PEARL, rim=GOLD, face=-1):
    """A shelf along x whose front edge lies at z; behind the edge it goes in by `deep` (face -1: he looks at it from smaller z)."""
    d = -face * deep; k.box((x0, y - thick, z), (x1, y, z + d), mat, dye, r=0.008, small=False); k.box((x0, y - thick - 0.004, z + face * 0.008), (x1, y + 0.004, z - face * 0.004), "gold", rim, r=0.004, small=True)


def moulding(k, path, dye=PEARL, mat="shell", size=1.0, many=1, out=None): k.swept([[0, 0], [0.05, 0.0], [0.055, 0.02], [0.03, 0.035], [0.03, 0.06], [0.018, 0.075], [0.018, 0.09], [0, 0.095]] if size == 1.0 else [[a * size, b * size] for a, b in [[0, 0], [0.05, 0.0], [0.055, 0.02], [0.03, 0.035], [0.03, 0.06], [0.018, 0.075], [0.018, 0.09], [0, 0.095]]], path, mat, dye, many, out)


def fluted(k, a, b, y0, y1, out, mat="shell", dye=PEARL, every=0.09, deep=0.018):
    """A fluted panel from a to b (x, z), y0 to y1 high."""
    a, b, o = np.array(a, float), np.array(b, float), np.array(out, float); l = np.hypot(*(b - a)); n = max(2, int(round(l / every))); f = lambda u: deep * (np.abs(np.sin(u * n * np.pi)) ** 0.7)
    k.sheet(lambda u, v: (a[0] + (b - a)[0] * u + o[0] * f(u), y0 + (y1 - y0) * v, a[1] + (b - a)[1] * u + o[1] * f(u)), k.less(n * 6, 4), 1, mat, dye, out=(o[0], 0, o[1]), small=False)


def niche(k, x, y0, y1, z, wide, deep=0.34, shelves=3, back=TEAL, wall=PEARL, lit="#ffe2b0", fill=None, top=0.42, field=None):
    """An arched recess in a wall at z that he looks at from smaller z; shelves of stone with a gold edge, light hidden over each. `fill(shelf, x0, x1, y, z)` sets things on them. `field`: the wall round it, [from x, to x, from y, to y]."""
    h = y1 - y0; w = wide / 2; r = min(w, top * h); edge = lambda t: (np.where(t < .3, -w, np.where(t > .7, w, -w * np.cos((np.clip(t, .3, .7) - .3) / .4 * np.pi))), np.where(t < .3, y0 + (h - r) * t / .3, np.where(t > .7, y0 + (h - r) * (1 - t) / .3, y1 - r + r * np.sin((np.clip(t, .3, .7) - .3) / .4 * np.pi))))
    k.sheet(lambda u, v: (x + edge(u)[0], edge(u)[1], z + deep * v), k.less(44, 14), 2, "shell", wall, away=None, out=None, small=False); s = k.sheets[-1]
    M, T = k.stack[-1]; mid = M @ np.array([x, (y0 + y1) / 2, z + deep / 2]) + T
    if np.einsum("ij,ij->i", s["n"], mid - s["p"]).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    if field:
        a, b, c, d = field; q = lambda t: np.clip((t - .3) / .4, 0, 1); k.sheet(lambda u, v: (x + edge(u)[0] + (np.where(u < .3, a, np.where(u > .7, b, a + (b - a) * q(u))) - x - edge(u)[0]) * v, edge(u)[1] + (np.where(u < .3, y0 + (d - y0) * u / .3, np.where(u > .7, y0 + (d - y0) * (1 - u) / .3, d)) - edge(u)[1]) * v, z + 0 * u), k.less(44, 14), 1, "shell", wall, out=(0, 0, -1), small=False); k.flat((a, c, z), (b, c, z), (a, y0, z), "shell", wall, out=(0, 0, -1), small=False)
    k.sheet(lambda u, v: (x + edge(u)[0] * v, y0 + (edge(u)[1] - y0) * v, z + deep + 0 * u), k.less(44, 14), 1, "art", "#ffffff" if back is None else back, out=(0, 0, -1), small=False, uv=lambda u, v: place("panel", 0.02)(0.5 + 0.5 * edge(u)[0] / w * v, (edge(u)[1] - y0) * v / h * .96)); k.tube([(x + a, b, z - 0.012) for a, b in zip(*edge(arc(41)))], 0.018, "gold", GOLD, k.less(7, 4), k.less(44, 14))
    for n in range(shelves):
        y = y0 + 0.02 + n * (h - r * .55) / shelves if shelves > 1 else y0 + 0.02
        if n: ledge(k, x - w + 0.004, x + w - 0.004, z + 0.035, y, deep - 0.04, 0.026)
        else: k.box((x - w, y0 - 0.03, z - 0.05), (x + w, y0 + 0.02, z + deep), "stone", PEARL, r=0.01, small=False)
        if n: k.flat((x - w + .03, y - .032, z + .06), (x + w - .03, y - .032, z + .06), (x - w + .03, y - .032, z + .085), "glow", lin(lit, 5.0), out=(0, -1, 0))
        if fill: fill(n, x - w + 0.03, x + w - 0.03, y, z + 0.05 + (deep - 0.06) / 2)
    k.sheet(lambda u, v: (x + edge(.32 + .36 * u)[0] * .93, edge(.32 + .36 * u)[1] - .02, z + 0.03 + 0.02 * v), 18, 1, "glow", lin(lit, 5.0), out=(0, -1, 0))


def lamp_bubble(k, at, r=0.15, dye="#ffdca4", strong=7.0):
    """A lamp of blown glass that floats by itself, a cap of gold on it."""
    x, y, z = at
    with k.at((x, 0, z)):
        k.lathe([[y + r * .78, r * .33], [y + r * .98, r * .30], [y + r * 1.22, r * .10], [y + r * 1.24, 0]], "gold", GOLD, 14); k.ball((0, y + .02, 0), r * .42, "glow", lin(dye, strong), 12, 8); k.sheet(lambda u, v: (np.cos(u * TURN) * np.sin(v * np.pi * .9 + .001) * r, y - np.cos(v * np.pi * .9) * r, np.sin(u * TURN) * np.sin(v * np.pi * .9 + .001) * r), k.less(22, 8), k.less(11, 5), "glass", "#fff2dc", away=(0, y, 0))


def leafy(k, at, many, long, seed=1, dye=None, hang=True, wide=0.10):
    """Leaves on threads: they hang from a bowl, or stand up out of it."""
    dye = dye or blend([[0, "#123f38"], [.6, "#2f7a62"], [1, "#9cc9a4"]])
    for n in range(many):
        a = n * 2.39996 + seed; l = long * (.55 + .6 * luck(n, seed)); o = .10 + .16 * luck(n, seed, 2); x0, y0, z0 = at; pts = [(x0 + np.cos(a) * o * t ** .6, y0 + (.10 * np.sin(t * 3) - l * t ** 1.5 if hang else l * t * (1 - .25 * t)), z0 + np.sin(a) * o * (t ** .6 if hang else t * 1.6 * long)) for t in arc(6)]; k.tube(pts, 0.0035, "leaf", "#3b6a4e", 3, 5)
        for q in range(int(4 + l * 11)):
            t = .16 + .84 * q / (3 + l * 11); i = min(4, int(t * 5)); f = t * 5 - i; c = np.array(pts[i]) * (1 - f) + np.array(pts[i + 1]) * f; b = a + q * 2.1 + luck(q, n, seed); s = wide * (.55 + .5 * luck(q, n, seed + 4)); tip = luck(n, q, seed + 7)
            d = np.array([np.cos(b), -.35 if hang else .45, np.sin(b)]); e = np.array([-np.sin(b), 0, np.cos(b)]); k.sheet(lambda u, v, c=c, d=d, e=e, s=s: tuple(c[j] + d[j] * v * s + e[j] * (u - .5) * s * .62 * np.sin(np.clip(v * .93 + .07, 0, 1) * np.pi) ** .8 + (0 if j != 1 else (-.35 * v * v * s + abs(u - .5) * .22 * s)) for j in range(3)), 2, 3, "leaf", lambda u, v, tip=tip: dye(np.clip(.15 + .5 * v + .3 * tip + .15 * np.abs(u - .5), 0, 1)), out=(0, 1, 0), small=True)


# Goods. ------------------------------------------------------------------------------------------------------------------------------------------------------
def bottle(k, h=.30, r=.042, dye="#1d6a5c", label=0, stopper=GOLD, shape=0):
    s = [[[0, .8], [.01, 1], [.55, 1], [.66, .85], [.74, .36], [.93, .30], [.935, .40], [.965, .40], [.97, .28]], [[0, .55], [.02, .7], [.18, 1.15], [.40, 1.0], [.62, .45], [.90, .30], [.91, .42], [.95, .42]], [[0, .9], [.01, 1.1], [.30, 1.15], [.44, .95], [.55, .32], [.94, .27], [.95, .38], [.98, .36]]][shape]
    k.lathe([[y * h, q * r] for y, q in s], "glaze", dye, 16, soft=2); k.lathe([[h * .955, r * .26], [h * .96, r * .34], [h * 1.02, r * .36], [h * 1.07, r * .20], [h * 1.075, 0]], "gold", stopper, 12)
    if label is not None: a, b = ((.14, .46), (.22, .36), (.06, .28))[shape]; q = (1.02, 1.12, 1.18)[shape]; k.sheet(lambda u, v: (np.cos(1.57 - (u - .5) * 3.6) * r * q, h * (a + (b - a) * v), -np.sin(1.57 - (u - .5) * 3.6) * r * q), k.less(12, 5), 1, "print", "#ffffff", away=(0, h * .3, 0), uv=place(f"label{label % 8}"))


def jar(k, h=.20, r=.062, fill="#d8842c", lid=GOLD, label=0, lumps=True):
    """Glass with something in it: what is in it is there, the glass round it too."""
    k.lathe([[.006, r * .86], [h * .1, r * .92], [h * .72, r * .92], [h * .76, r * .5], [h * .77, 0]], "wet", (lambda u, v: lin(fill) * (.55 + .8 * luck(np.floor(u * 11), np.floor(v * 9)))[:, None]) if lumps else fill, 14, soft=3); k.lathe([[0, r * .9], [.008, r], [h * .80, r], [h * .90, r * .86]], "glass", "#dff3f0", 16); k.lathe([[h * .88, r * .94], [h * .90, r * .98], [h * .98, r * .98], [h * 1.0, r * .9], [h * 1.01, r * .22], [h * 1.05, r * .20], [h * 1.10, r * .24], [h * 1.13, 0]], "gold", lid, 16)
    if label is not None: k.sheet(lambda u, v: (np.sin((u - .5) * 2.4) * r * 1.02, h * (.24 + .36 * v), -np.cos((u - .5) * 2.4) * r * 1.02), 8, 1, "print", "#ffffff", away=(0, h * .3, 0), uv=place(f"label{label % 8}"))


def loaf_shell(k, r=.12, seed=0):
    """Bread wound like a sea snail."""
    crust = blend([[0, "#7a3b12"], [.45, "#c27a2e"], [.8, "#e3ab5a"], [1, "#f3d79c"]]); turns = 2.35
    def fn(u, v): t = u; a = -t * turns * TURN + seed; R = r * (1 - .80 * t); w = r * .36 * (1 - .62 * t) * np.minimum(1, t * 14 + .25) ** .5; c = v * TURN; return np.cos(a) * (R * .70 + np.cos(c) * w), .30 * r + t * r * .62 + np.sin(c) * w * .95 + 0 * u, np.sin(a) * (R * .70 + np.cos(c) * w)
    k.sheet(fn, k.less(46, 14), k.less(10, 5), "crust", lambda u, v: crust(np.clip(.42 + .38 * np.sin(v * TURN) + .22 * np.cos(u * turns * TURN * 7) * (np.sin(v * TURN) > 0) + .1 * (luck(u, v) - .5), 0, 1))); s = k.sheets[-1]; M, T = k.stack[-1]; mid = M @ np.array([0, r * .3, 0]) + T
    if np.einsum("ij,ij->i", s["n"], s["p"] - mid).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]


def loaf_long(k, l=.34, r=.055, seed=0):
    crust = blend([[0, "#6d3410"], [.5, "#b86f28"], [.85, "#dfa552"], [1, "#f6e2b4"]]); k.sheet(lambda u, v: ((v - .5) * l, r * .62 + np.sin(u * TURN) * r * .80 * np.sin(np.clip(v, .002, .998) * np.pi) ** .45, np.cos(u * TURN) * r * np.sin(np.clip(v, .002, .998) * np.pi) ** .45), k.less(14, 6), k.less(22, 8), "crust", lambda u, v: crust(np.clip(.35 + .30 * np.sin(u * TURN) + .5 * (np.abs(np.modf(v * 5 + .16 * np.cos(u * TURN))[0] - .5) < .16) * (np.sin(u * TURN) > .2) + .12 * (luck(u, v, seed) - .5), 0, 1)), away=(0, r * .62, 0))


def fruit_urchin(k, r=.055, dye="#c9452e", tip="#f4c15a", ribs=9):
    c = blend([[0, dye], [.75, dye], [1, tip]]); k.sheet(lambda u, v: (np.cos(u * TURN) * np.sin(v * np.pi) * r * (1 + .10 * np.abs(np.cos(u * TURN * ribs / 2)) - .1), r * .88 - np.cos(v * np.pi) * r * .86 + .0 * u, np.sin(u * TURN) * np.sin(v * np.pi) * r * (1 + .10 * np.abs(np.cos(u * TURN * ribs / 2)) - .1)), k.less(ribs * 3, 8), k.less(8, 5), "skin", lambda u, v: c(np.clip(.9 * v ** 3 + .28 * (1 - np.abs(np.cos(u * TURN * ribs / 2))), 0, 1)), away=(0, r * .88, 0)); k.tube([(0, r * 1.68, 0), (r * .1, r * 1.9, 0), (r * .3, r * 2.05, 0)], r * .07, "leaf", "#4d6a3a", 3, 2)
    for n in range(3): a = n * 2.09 + r * 90; k.sheet(lambda u, v, a=a: (np.cos(a) * v * r * .7 - np.sin(a) * (u - .5) * r * .4 * np.sin(np.clip(v + .06, 0, 1) * np.pi), r * 1.72 + .10 * r * np.sin(v * 3), np.sin(a) * v * r * .7 + np.cos(a) * (u - .5) * r * .4 * np.sin(np.clip(v + .06, 0, 1) * np.pi)), 1, 2, "leaf", "#5f8f4c", out=(0, 1, 0))


def fruit_star(k, r=.06, dye="#e8b23a", tip="#8fae3c"):
    c = blend([[0, tip], [.5, dye], [1, dye]]); k.sheet(lambda u, v: (np.cos(u * TURN) * np.sin(v * np.pi) ** .8 * r * (.62 + .38 * np.cos(u * TURN * 2.5) ** 2), r * .75 - np.cos(v * np.pi) * r * .75, np.sin(u * TURN) * np.sin(v * np.pi) ** .8 * r * (.62 + .38 * np.cos(u * TURN * 2.5) ** 2)), k.less(30, 10), k.less(8, 5), "skin", lambda u, v: c(np.clip(1.6 * (1 - np.cos(u * TURN * 2.5) ** 2) + .3 * v, 0, 1)), away=(0, r * .7, 0))


def fruit_round(k, r=.05, dye="#5aa8a0", blush="#e58a5a"):
    a, b = lin(dye), lin(blush); k.lathe([[0, .001], [.02 * r, r * .4], [r * .45, r * .92], [r * .95, r], [r * 1.45, r * .82], [r * 1.72, r * .34], [r * 1.64, r * .06], [r * 1.60, 0]], "skin", lambda u, v: a + (b - a) * np.clip(.5 + .8 * np.sin(u * TURN) * np.sin(v * 3), 0, 1)[:, None], 14, soft=1); k.tube([(0, r * 1.6, 0), (r * .12, r * 1.95, r * .05)], r * .05, "leaf", "#5b4a2a", 4, 1)


def bunch(k, long=.22, r=.014, dye="#2f8f86", tip="#c5eadb", seed=1, many=30):
    """Sea grapes: small clear beads round a stem."""
    a, b = lin(dye), lin(tip); k.tube([(0, 0, 0), (.01, -long * .5, .01), (0, -long, 0)], .004, "leaf", "#3c6a50", 5, 4)
    for n in range(many): t = (n + .5) / many; g = n * 2.39996 + seed; w = (.055 * np.sin(np.pi * (.12 + .80 * t)) ** .8); q = r * (.8 + .45 * luck(n, seed)); m = luck(n, seed, 5); k.ball((np.cos(g) * w, -long * t, np.sin(g) * w), q, "wet", lambda u, v, m=m: a + (b - a) * np.clip(.15 + .55 * m + .4 * v, 0, 1)[:, None], 5, 3)


def fish(k, l=.34, dye=(1, 1, 1), bend=.12, seed=0, light=False):
    """Whole, with scales, lying on its side along x: its head at -x. `light`: only a picture of light."""
    first = len(k.sheets)
    w = lambda t: np.interp(t, [0, .06, .18, .38, .60, .80, .90, .93], [.012, .075, .125, .150, .115, .050, .030, .028]) * l; mid = lambda t: bend * l * np.sin(t * 3.0) * .5
    k.sheet(lambda u, v: ((v * .93 - .5) * l, w(v * .93) * .42 * (1 + np.sin(u * TURN)), mid(v) + np.cos(u * TURN) * w(v * .93)), k.less(14, 8), k.less(20, 8), "wet", dye, away=(0, .02, 0), small=True); s = k.sheets[-1]; s["mat"] = "art"; s["dye"] = np.broadcast_to(np.asarray(dye, float), s["p"].shape).copy(); s["uv"] = np.stack(place("fish")(s["v"], .5 + .5 * np.cos(s["u"] * TURN)), -1)
    f = blend([[0, "#2b6d76"], [1, "#d9b468"]]); fin = lambda p, q, a, b: k.sheet(lambda u, v: tuple(np.array(p)[j] * (1 - u) * (1 - v) + np.array(q)[j] * u * (1 - v) + np.array(a)[j] * (1 - u) * v + np.array(b)[j] * u * v for j in range(3)), k.less(6, 2), 3, "wet", lambda u, v: f(np.clip(v * .8 + .25 * (np.sin(u * 40) > 0), 0, 1)), out=(0, 1, 0))
    x = .42 * l; h = .022; fin((x, h, mid(1) - .03 * l), (x, h, mid(1) + .03 * l), (x + .17 * l, h * .5, mid(1) - .17 * l), (x + .15 * l, h * .5, mid(1) + .15 * l)); fin((-.20 * l, h * 1.4, .13 * l), (.16 * l, h * 1.4, .11 * l), (-.05 * l, h, .24 * l), (.22 * l, h, .17 * l)); fin((-.08 * l, .13 * l, -.02 * l), (-.03 * l, .13 * l, .03 * l), (.10 * l, .10 * l, -.07 * l), (.12 * l, .10 * l, .0)); k.ball((-.425 * l, w(.075) * .83, .012 * l), .017 * l, "wet", "#0a1012", 8, 5); k.ball((-.425 * l, w(.075) * .80, .012 * l), (.026 * l, .012 * l, .026 * l), "gold", GOLD, 10, 4)
    if light:
        for s in k.sheets[first:]: s["mat"] = "holo"; s["dye"] = np.broadcast_to(lin("#8ff5ea", 1.6), s["p"].shape).copy()


def crab(k, r=.10, dye="#c2512f"):
    c = blend([[0, "#6e2413"], [.5, dye], [1, "#f0a878"]]); k.sheet(lambda u, v: (np.cos(u * TURN) * np.sin(v * np.pi) * r * (1.25 + .10 * np.cos(u * TURN * 9)), r * .30 - np.cos(v * np.pi) * r * .34, np.sin(u * TURN) * np.sin(v * np.pi) * r * .88), k.less(36, 12), k.less(10, 5), "wet", lambda u, v: c(np.clip(.25 + .5 * v + .25 * luck(np.floor(u * 26), np.floor(v * 12)), 0, 1)), away=(0, r * .3, 0))
    for s in (-1, 1):
        for n in range(4): a = -.5 + n * .42; k.tube([(s * r * 1.05, r * .3, np.sin(a) * r * .6), (s * r * 1.7, r * .75, np.sin(a) * r * 1.2), (s * r * 2.15, .005, np.sin(a) * r * 1.9)], lambda t: r * .10 * (1.15 - t), "wet", dye, 5, 4)
        k.tube([(s * r * .8, r * .3, -r * .6), (s * r * 1.35, r * .5, -r * 1.05), (s * r * .95, r * .35, -r * 1.55)], lambda t: r * (.12 + .10 * t), "wet", dye, 7, 6); k.ball((s * r * .72, r * .36, -r * 1.75), (r * .24, r * .2, r * .42), "wet", dye, 10, 6)


def basket(k, r=.20, h=.13, sort="weave"):
    k.lathe([[0, r * .80], [h, r], [h + .006, r * .985], [.02, r * .77], [.018, 0]], "print", "#ffffff", 26, uv=lambda u, v: place("weave", .001)(np.modf(u * 6)[0], np.clip(v * 2.2, 0, 1)), small=False); a = arc(k.less(40, 14) + 1) * TURN; k.tube([(np.cos(t) * r, h + .006 + .006 * np.sin(t * 20), np.sin(t) * r) for t in a[:-1]], .013, "crust", "#a97a3c", 5, len(a) - 1, shut=True)


def heap(k, r, y, what, many, size, seed=1, layers=3):
    """Things heaped in a round bowl or basket: rings that grow smaller upwards."""
    n = 0
    for q in range(layers):
        R = r * (1 - q / layers) - size * .9; count = max(1, int(TURN * max(R, .001) / (size * 2.02))) if R > size * .6 else 1
        for i in range(count):
            if n >= many: return
            a = TURN * i / count + q * .6 + seed
            with k.at((np.cos(a) * max(R, 0), y + q * size * 1.25, np.sin(a) * max(R, 0)), luck(n, seed) * 6, 1, (luck(n, seed, 2) - .5) * .9, (luck(n, seed, 3) - .5) * .9): what(n)
            n += 1
        if q == 0 and R > size * 2.4:
            for i in range(max(1, int(TURN * (R - size * 2) / (size * 2.1)))):
                a = TURN * i / max(1, int(TURN * (R - size * 2) / (size * 2.1))) + seed
                with k.at((np.cos(a) * (R - size * 2), y + size * .5, np.sin(a) * (R - size * 2)), luck(i, seed) * 6): what(n)
                n += 1


def bowl(k, r=.12, h=.07, mat="glaze", dye=PEARL, rim=GOLD): k.lathe([[0, r * .34], [.008, r * .36], [.012, r * .30], [h * .4, r * .74], [h, r], [h + .004, r * .985], [h * .5, r * .72], [.02, r * .3], [.018, 0]], mat, dye, 24); k.lathe([[h - .002, r * 1.004], [h + .006, r * 1.0], [h + .006, r * .975]], "gold", rim, 24)


def stand(k, r=.17, h=.16, dye=PEARL): k.lathe([[0, r * .5], [.012, r * .48], [.02, r * .14], [h * .55, r * .08], [h * .8, r * .14], [h - .012, r * .95], [h - .004, r], [h, r * .98], [h, 0]], "glaze", dye, 26); k.lathe([[h - .014, r * .97], [h - .004, r * 1.012], [h + .002, r * 1.0]], "gold", GOLD, 26)


def cake(k, r=.11, h=.07, dye="#e9d2ae", top="#2f8f8a", seed=0):
    k.lathe([[0, r * .96], [.004, r], [h * .86, r], [h, r * .93], [h, 0]], "matte", dye, 24); t = lin(top); k.sheet(lambda u, v: (np.cos(u * TURN) * r * (1.015), h * (1.01 - v * (.35 + .28 * np.abs(np.sin(u * TURN * 5 + seed)) ** 2)), np.sin(u * TURN) * r * 1.015), 40, 2, "wet", t, away=(0, h * .5, 0)); k.lathe([[h * 1.0, r * 1.012], [h * 1.05, r * .96], [h * 1.05, 0]], "wet", t, 28)
    for n in range(9): a = n * TURN / 9; k.ball((np.cos(a) * r * .74, h * 1.13, np.sin(a) * r * .74), .013, "wet", ["#f08a4a", "#f7ead0"][n % 2], 9, 6)


def cup(k, r=.035, h=.075, dye=PEARL): k.lathe([[0, r * .6], [.004, r * .66], [h * .3, r * .9], [h, r], [h + .002, r * .94], [h * .35, r * .8], [.01, 0]], "glaze", dye, 14); k.lathe([[h - .003, r * 1.01], [h + .003, r * .99]], "gold", GOLD, 14)


def card(k, w=.10, lean=-.35): k.sheet(lambda u, v: ((u - .5) * w, .006 + v * w * .5 * np.cos(lean), v * w * .5 * np.sin(-lean)), 1, 1, "print", "#ffffff", out=(0, .3, -1), uv=lambda u, v: place("card")(u, v), small=True); k.box((-w * .52, 0, -.006), (w * .52, .008, .012), "gold", GOLD, r=.002, small=True)


def tin(k, r=.05, h=.10, label=2): k.lathe([[0, r * .97], [.004, r], [h * .80, r]], "print", "#ffffff", 20, uv=lambda u, v: place(f"label{label % 8}")(u, v)); k.lathe([[h * .80, r * 1.03], [h * .82, r * 1.04], [h * .97, r * 1.04], [h, r * .98], [h, 0]], "gold", GOLD, 20)


def parcel(k, w=.20, h=.12, d=.15, dye="#ffffff", band=TEAL):
    k.box((-w / 2, 0, -d / 2), (w / 2, h, d / 2), "matte", "#eadfc8" if dye == "#ffffff" else dye, r=.004, small=True); k.box((-.012, -.001, -d / 2 - .002), (.012, h + .002, d / 2 + .002), "silk", band, r=.001, small=True); k.box((-w / 2 - .002, h * .4, -.012), (w / 2 + .002, h * .4 + .02, d / 2 + .002), "silk", band, r=.001, small=True)
    for s in (-1, 1): k.tube([(0, h, 0), (s * .035, h + .028, .01), (s * .05, h + .012, .0), (0, h + .002, 0)], .006, "silk", band, 6, 10, flat=.4)


def scales(k):
    k.box((-.15, 0, -.11), (.15, .05, .11), "lacquer", DARK, r=.015); k.flat((-.10, .012, -.113), (.10, .012, -.113), (-.10, .043, -.113), "screen", lin("#8ff5ea", 1.6), out=(0, 0, -1), uv=lambda u, v: place("till")(.1 + .8 * u, .75 + .16 * v)); k.lathe([[.05, .02], [.13, .014]], "gold", GOLD, 10); k.lathe([[.13, .03], [.135, .10], [.155, .15], [.158, .147], [.142, .09], [.140, 0]], "gold", GOLD, 28)


def till(k):
    """A leaning slate of glass with writing of light, on a foot of gold."""
    k.lathe([[0, .10], [.01, .098], [.018, .03], [.10, .018], [.14, .016]], "gold", GOLD, 18)
    with k.at((0, .20, 0), lean=.45): k.box((-.17, -.115, -.008), (.17, .115, .008), "lacquer", DARK, r=.007); k.flat((.155, -.10, .0095), (-.155, -.10, .0095), (.155, .10, .0095), "screen", lin("#bff7f0", 1.8), out=(0, 0, 1), uv=place("till")); k.box((-.174, -.119, -.005), (.174, .119, .004), "gold", GOLD, r=.004)


# Clothes. ----------------------------------------------------------------------------------------------------------------------------------------------------
GOWN = dict(long=1.32, wide=[(0, .062), (.03, .15), (.06, .19), (.13, .175), (.24, .165), (.37, .125), (.50, .165), (1, .27)], deep=[(0, .05), (.06, .055), (.24, .10), (.37, .075), (.55, .12), (1, .20)], belt=.37, folds=9)
COAT = dict(long=1.08, wide=[(0, .07), (.03, .17), (.07, .215), (.20, .195), (.50, .17), (1, .225)], deep=[(0, .05), (.07, .06), (.3, .105), (.5, .10), (1, .15)], belt=.52, folds=7)
TUNIC = dict(long=.76, wide=[(0, .07), (.05, .16), (.10, .205), (.30, .18), (.60, .155), (1, .20)], deep=[(0, .05), (.10, .06), (.4, .105), (.62, .09), (1, .12)], belt=.62, folds=6)


def garment(k, cut, dye=PEARL, trim=GOLD, mat="silk", print_=None, sleeve=.52, flat=1.0, seed=0, open_=False, bare=False):
    """A gown, coat or tunic that hangs from its shoulders at 0: cloth that falls in folds to a hem with a woven edge. `flat`: how deep it is (on a hanger under 1, on somebody 1)."""
    at = lambda rows, v: np.interp(v, *zip(*rows)); L = cut["long"]; nf = cut["folds"]
    def fn(u, v): a = u * TURN; f = np.clip((v - cut["belt"]) / (1 - cut["belt"]), 0, 1); w = .5 + .5 * np.sin(a * nf + seed + np.sin(a * 2 + seed) * 1.2); g = f ** .8 * (.55 * w - .25) + .05 * np.sin(a * 5 + v * 9 + seed) * (v > .08) * (1 - f) * .5; return np.cos(a) * at(cut["wide"], v) * (1 + g * .45), -v * L + .014 * f * np.sin(a * nf + seed), np.sin(a) * at(cut["deep"], v) * flat * (1 + g * 1.2)
    base = lin(dye) if isinstance(dye, str) else dye; edge = lin(trim)
    def hue(u, v): c = np.broadcast_to(base, (len(u), 3)) * (.90 + .16 * np.sin(u * TURN * nf + seed)[:, None] * np.clip((v - cut["belt"]) * 2, 0, 1)[:, None]); s = (np.abs(v - cut["belt"]) < .016) | (v < .035) | (open_ & (np.abs(u - .75) < .017)); return np.where(s[:, None], edge, c)
    rows = k.less(26, 9); plain = dict(uv=lambda u, v: place(print_, .004)(np.abs(2 * ((u + .25) % 1) - 1), 1 - v)) if print_ else {}
    k.sheet(fn, k.less(nf * 7, 18), rows, "print" if print_ else mat, "#ffffff" if print_ else hue, away=(0, -L / 2, 0), small=True, **plain)
    for v0, v1, r in () if bare else ((.975, .995, 1.012), (cut["belt"] - .012, cut["belt"] + .012, 1.03)): k.sheet(lambda u, v, v0=v0, v1=v1, r=r: (lambda p: (p[0] * r, p[1], p[2] * r))(fn(u, v0 + (v1 - v0) * v)), k.less(nf * 7, 18), 1, "gold", trim, away=(0, -L / 2, 0), small=True)
    if sleeve:
        for s in (-1, 1): k.tube([(s * .14, -.05, 0), (s * .205, -.12, .0), (s * .235, -.12 - sleeve * .5, -.012 * flat), (s * .225, -.12 - sleeve, -.03 * flat)], lambda t: .036 + .030 * t + .008 * np.sin(t * 24 + seed), "matte" if print_ else mat, base if not print_ else lin(dye), 8, 9, flat=.62 + .3 * flat, small=True)


def rail(k, x0, x1, y, z, what, many, lit="#bdf5ee"):
    """A bar of light with clothes that hang from it by nothing: `what(k, n)` makes the n-th."""
    k.tube([(x0, y, z), (x1, y, z)], .010, "glow", lin(lit, 5.0), 7, 1)
    for x in (x0, x1): k.ball((x, y, z), .022, "gold", GOLD, 9, 6)
    for n in range(many):
        with k.at((x0 + (x1 - x0) * (n + .6) / (many + .2), y - .045, z), .95 + .25 * luck(n, x0, y)): what(k, n)


def ring(k, r=.34, lit="#a8f4ec", beam=0.0):
    """A ring of light set into what one stands on, for whatever hovers over it; `beam`: how high its light can be seen."""
    k.lathe([[0, r + .05], [.012, r + .045], [.016, r + .012]], "gold", GOLD, 36, small=True); k.lathe([[.012, r + .012], [.018, r - .012]], "glow", lin(lit, 5.0), 36); k.lathe([[.010, r - .012], [.011, 0]], "lacquer", "#0d2a2e", 30, small=True)
    if beam: b = lin(lit, .34); k.sheet(lambda u, v: (np.cos(u * TURN) * r * (1 + .10 * v), .02 + beam * v, np.sin(u * TURN) * r * (1 + .10 * v)), 36, 6, "holo", lambda u, v: b * ((1 - v) ** 2.2)[:, None], away=(0, beam / 2, 0))


def disc(k, r=.7, y=.78, thick=.055, top="marble", lit="#a8f4ec"):
    """A table without legs: a round stone that floats, light under its edge."""
    k.lathe([[y - thick - .05, 0], [y - thick - .045, r * .45], [y - thick, r * .90], [y - thick + .008, r * .97]], "pearl", PEARL, 48, soft=2, small=False); k.lathe([[y - thick + .006, r * .93], [y - thick + .016, r * .985]], "glow", lin(lit, 5.0), 48); k.lathe([[y - thick + .016, r * .985], [y - .012, r * 1.004], [y, r]], "gold", GOLD, 48, small=False); k.sheet(lambda u, v: (np.cos(u * TURN) * r * v, y + 0 * u, np.sin(u * TURN) * r * v), 40, 4, "art", "#ffffff", out=(0, 1, 0), small=False, uv=lambda u, v: place(top, .004)(.5 + .42 * np.cos(u * TURN) * v, .5 + .42 * np.sin(u * TURN) * v))


def folded(k, many=5, w=.30, d=.24, dyes=(PEARL, TEAL), h=.034, seed=0, print_=None):
    """Clothes folded and laid on each other, each a little askew."""
    for n in range(many):
        with k.at(((luck(n, seed) - .5) * .014, n * h, (luck(n, seed, 2) - .5) * .014), (luck(n, seed, 3) - .5) * .07): k.box((-w / 2, .001, -d / 2), (w / 2, h - .001, d / 2), "cloth", dyes[int(luck(n, seed, 4) * len(dyes)) % len(dyes)], r=h * .48, small=True); k.box((-w / 2 - .001, h * .42, -d / 2 - .002), (w / 2 + .001, h * .58, -d / 2 + .02), "silk", GOLD if n % 3 == 0 else "#d8cdb8", r=.001, small=True)


def shoe(k, dye=TEAL, l=.25):
    """A soft shoe with a sole of gold, its toe at -z."""
    w = lambda t: np.interp(t, [0, .06, .25, .5, .75, .94, 1], [.004, .026, .043, .036, .030, .028, .012]); up = lambda t: np.interp(t, [0, .08, .30, .45, .60, .85, 1], [.006, .022, .040, .048, .040, .062, .050]); k.sheet(lambda u, v: (np.cos(u * np.pi) * w(v), .012 + np.sin(u * np.pi) * up(v), (v - .5) * l), 9, 14, "silk", dye, away=(0, 0, 0), small=True); k.sheet(lambda u, v: ((u - .5) * 2.1 * w(v), .012 + 0 * u, (v - .5) * l * 1.02), 2, 14, "gold", GOLD, out=(0, 1, 0), small=True); k.ball((0, .034, .055 * l / .25), (.021, .034, .052), "matte", "#1a1512", 9, 5)


def bag(k, dye=TEAL, w=.26, h=.18):
    k.sheet(lambda u, v: (np.sign(np.cos(u * TURN)) * np.abs(np.cos(u * TURN)) ** .45 * w / 2 * (1 - .14 * v), h * v, np.sign(np.sin(u * TURN)) * np.abs(np.sin(u * TURN)) ** .45 * .055 * (1 - .35 * v)), k.less(32, 12), 5, "velvet", dye, away=(0, h / 2, 0), small=True); k.sheet(lambda u, v: (np.sign(np.cos(u * TURN)) * np.abs(np.cos(u * TURN)) ** .45 * w / 2 * .872, h * (.96 + .06 * v), np.sign(np.sin(u * TURN)) * np.abs(np.sin(u * TURN)) ** .45 * .0375), k.less(32, 12), 1, "gold", GOLD, away=(0, h / 2, 0), small=True); k.tube([(np.cos(a) * w * .30, h + np.sin(a) * .10, 0) for a in arc(13, 0, np.pi)], .007, "gold", GOLD, 6, 14); k.ball((0, h * .80, -.047), .014, "gold", GOLD, 9, 6)


def hat(k, r=.20, dye="#efe4cc", band=TEAL): k.lathe([[.004, r], [.012, r * .99], [.022, r * .62], [.034, r * .46], [.10, r * .43], [.125, r * .34], [.132, 0]], "crust", dye, 32, ruffle=lambda a, v: 1 + .03 * np.sin(a * 2) * (v < .3), soft=2); k.lathe([[.036, r * .475], [.062, r * .455]], "silk", band, 28)


def mirror(k, w=.95, h=2.1, y0=.14, show=()):
    """A tall dark glass under a bow in a frame of gold. It stands at z 0 and looks to -z. `show`: what is seen in it by turns as pictures of light, each (k) -> ."""
    e = lambda t: (np.where(t < .3, -w / 2, np.where(t > .7, w / 2, -w / 2 * np.cos((np.clip(t, .3, .7) - .3) / .4 * np.pi))), np.where(t < .3, y0 + (h - w / 2 - y0) * t / .3, np.where(t > .7, y0 + (h - w / 2 - y0) * (1 - t) / .3, h - w / 2 + w / 2 * np.sin((np.clip(t, .3, .7) - .3) / .4 * np.pi))))
    k.sheet(lambda u, v: (e(u)[0] * v, y0 + (e(u)[1] - y0) * v, -.012 + 0 * u), 40, 1, "mirror", "#7fa3a5", out=(0, 0, -1), small=True); k.tube([(a, b, -.01) for a, b in zip(*e(arc(49)))], .028, "gold", GOLD, 9, 48); k.tube([(-w / 2, y0, -.01), (w / 2, y0, -.01)], .028, "gold", GOLD, 9, 1); k.tube([(a * 1.13, y0 + (b - y0) * 1.055, -.004) for a, b in zip(*e(arc(49)))], .009, "gold", GOLD, 6, 48)
    for n, one in enumerate(show):
        with k.at((0, 0, -.16)), k.moving(3.0, 0, (n, len(show))): one(k)
    k.lathe([[y0 - .12, w * .42], [y0 - .09, w * .44], [y0 - .07, w * .40]], "gold", GOLD, 30); k.lathe([[y0 - .068, w * .36], [y0 - .066, w * .33]], "glow", lin("#a8f4ec", 5.0), 30)


def curtain(k, x0, x1, y0, y1, z, dye=TEAL, folds=9, mat="velvet", part=0.0, bow=0.0):
    """Heavy cloth from a rail, drawn aside by `part`; gathered in the middle by a band when `bow`."""
    x1 = x0 + (x1 - x0) * (1 - part); b = lin(dye); c = (x0 + x1) / 2
    def fn(u, v): y = y1 + (y0 - y1) * v; q = 1 - bow * np.exp(-((v - .58) / .16) ** 2); return c + (x0 + (x1 - x0) * u - c) * q, y, z + (.045 + .03 * v) * np.sin(u * folds * TURN + .6 * np.sin(u * 9)) * (.6 + .4 * q)
    k.sheet(fn, k.less(folds * 9, 20), 14 if bow else 3, mat, lambda u, v: b * (.72 + .34 * (.5 - .5 * np.sin(u * folds * TURN + .6 * np.sin(u * 9))))[:, None], out=(0, 0, -1), small=False); k.tube([(x0 - .06, y1 + .03, z), (x1 + .06 + (x1 - x0) * part / max(1e-3, 1 - part), y1 + .03, z)], .016, "gold", GOLD, 8, 1)
    if bow: k.sheet(lambda u, v: (c + np.cos(u * TURN) * (x1 - x0) / 2 * (1 - bow) * 1.05, y1 + (y0 - y1) * .58 + (v - .5) * .07, z + np.sin(u * TURN) * .10), 20, 2, "gold", GOLD, away=(c, y1 + (y0 - y1) * .58, z))


def pouf(k, r=.42, h=.42, dye=TEAL):
    k.lathe([[0, r * .82], [.05, r * .84], [.055, r * .80]], "gold", GOLD, 32); b = lin(dye); k.lathe([[.055, r * .86], [.09, r * .97], [h * .55, r], [h * .88, r * .95], [h, r * .72], [h * .985, r * .3], [h * .95, .02], [h * .95, 0]], "velvet", lambda u, v: b * (.7 + .45 * np.abs(np.cos(u * TURN * 9)))[:, None], 54, ruffle=lambda a, v: 1 + .035 * (np.abs(np.cos(a * 9)) - .6) * np.clip(v * 6, 0, 1), soft=2, small=False); k.ball((0, h * .955, 0), (.03, .012, .03), "gold", GOLD, 10, 5)


def hoop(k, at, r=.55, dye="#ffe0b0", strong=5.0):
    """A ring of light in a hoop of gold that floats; it turns with whatever moves it."""
    x, y, z = at; k.sheet(lambda u, v: (x + np.cos(u * TURN) * (r + .028 * np.cos(v * np.pi)), y - .006 - .022 * np.sin(v * np.pi), z + np.sin(u * TURN) * (r + .028 * np.cos(v * np.pi))), 48, 4, "glow", lin(dye, strong), out=(0, -1, 0)); k.sheet(lambda u, v: (x + np.cos(u * TURN) * (r + np.interp(v * 4, range(5), [-.036, -.036, 0, .036, .036])), y + np.interp(v * 4, range(5), [-.012, .02, .034, .02, -.012]), z + np.sin(u * TURN) * (r + np.interp(v * 4, range(5), [-.036, -.036, 0, .036, .036]))), 48, 4, "gold", GOLD, out=(0, 1, 0))
