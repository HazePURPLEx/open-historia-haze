# Open Historia — London: things that stand about in its rooms and shops (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Each is a function of a Town (forms.py) and is made to be looked at from arm's length: rounded edges, backs, undersides. Metres; x to the right, y ahead, z up; every thing stands on z = 0 and looks to low y.
import json
import os
import numpy as np
from forms import BOARDS, CLOTH, GLASS, GLOW, METAL, PAINT, PRINT, TILE
from clay import unit, mix, smooth, TAU

AT = {}
def prints(folder, sheet="prints"): AT.update(json.load(open(os.path.join(folder, f"{sheet}.json"))))
def of(name, part=(0, 0, 1, 1)): l, t, r, b = AT[name]; w, h = r - l, b - t; return ((l + part[0] * w, t + part[3] * h), (l + part[2] * w, t + part[1] * h))


def noise(seed, cells=8):
    """Soft even noise over the plane, repeats after `cells`."""
    g = np.random.default_rng(seed).uniform(-1, 1, (cells, cells))
    def f(x, y):
        i, j = np.floor(x).astype(int), np.floor(y).astype(int); a, b = x - i, y - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b); q = lambda m, n: g[m % cells, n % cells]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b
    return f


def slab(t, x0, x1, y0, y1, z0, z1, r, dye, mat=PAINT, rough=.5, even=0, seg=3, glow=None, skip="", bend=None):
    """A box with rounded edges. even: metres between its points. bend: changes where its points lie."""
    lo, hi = np.array([x0, y0, z0], float), np.array([x1, y1, z1], float); r = min(r, *(hi - lo) / 2 * .999); e = r * (1 - np.tan(np.linspace(np.pi / 4, 0, seg + 1)))
    def line(a, b): inner = b - a - 2 * r; m = max(1, int(np.ceil(inner / even))) if even else 1; return np.concatenate([a + e, np.linspace(a + r, b - r, m + 1)[1:-1], (b - e)[::-1]])
    L = [line(a, b) for a, b in zip(lo, hi)]
    for ax, end, tag in ((0, 0, "l"), (0, 1, "r"), (1, 0, "f"), (1, 1, "b"), (2, 0, "u"), (2, 1, "t")):
        if tag in skip: continue
        a, b = [(1, 2), (2, 0), (0, 1)][ax]; u, v = np.meshgrid(L[a], L[b], indexing="ij"); p = np.empty((*u.shape, 3)); p[..., a], p[..., b], p[..., ax] = u, v, (hi if end else lo)[ax]; q = np.clip(p, lo + r, hi - r); n = unit(p - q); p = (q + n * r).reshape(-1, 3); n = n.reshape(-1, 3)
        i = np.arange(u.size).reshape(u.shape); A, B, C, D = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel(); T = np.concatenate([np.stack([A, B, C], 1), np.stack([A, C, D], 1)]); T = T if end else T[:, ::-1]
        if bend: p = bend(p)
        t.add(p, n, T, dye, mat, rough, glow, t.skinned(p, n) if mat != METAL else np.stack([u.ravel(), v.ravel()], 1))
    return t


def paper(t, name, w, h, at=(0, 0, 0), turn=0., curl=.004, seed=0, back="#e6e2d8", part=(0, 0, 1, 1), rough=.75):
    """A sheet lying down, its corners a little up; its top away from him."""
    f = noise(seed + 50); (l, b), (r, o) = of(name, part); t.push(at, turn); z = lambda u, v: .0012 + curl * (np.abs(2 * u - 1) ** 3 * (.5 + .5 * f(v * 2, u)) + np.abs(2 * v - 1) ** 3 * (.5 + .5 * f(u * 2 + 3, v)))
    t.sheet(lambda u, v: (w * (u - .5), h * (v - .5), z(u, v)), 14, 14, "#ffffff", PRINT, rough=rough, uv=lambda u, v: (mix(l, r, u), mix(b, o, v))); t.sheet(lambda u, v: (w * (u - .5), h * (v - .5), z(u, v) - .0004), 14, 14, back, PAINT, flip=True, rough=.8); t.pop()


def hung(t, name, w, h, y, x, z, back="#d8d4ca", curl=.006):
    """A sheet pinned to a wall that looks to low y."""
    (l, b), (r, o) = of(name); d = lambda u, v: y - .002 - curl * np.abs(2 * u - 1) ** 2.5 * (1 - v) ** 1.5; t.sheet(lambda u, v: (x + w * (u - .5), d(u, v), z + h * (v - .5)), 16, 20, "#ffffff", PRINT, rough=.62, uv=lambda u, v: (mix(l, r, u), mix(b, o, v)))
    for a in (-1, 1): t.push((x + a * (w / 2 - .012), y - .004, z + h / 2 - .012)); t.sheet(lambda u, v: (.0045 * np.cos(u * TAU) * np.cos(v * np.pi / 2), -.004 * np.sin(v * np.pi / 2), .0045 * np.sin(u * TAU) * np.cos(v * np.pi / 2)), 12, 4, "#b03a2c", rough=.3); t.pop()


def screw(t, x, y, z, r=.0022, way="z"):
    """The head of a screw with its cross."""
    f = {"z": lambda a, b, c: (x + a, y + b, z + c), "y": lambda a, b, c: (x + a, y - c, z + b), "x": lambda a, b, c: (x + c, y + a, z + b), "-x": lambda a, b, c: (x - c, y + b, z + a)}[way]
    t.sheet(lambda u, v: f(r * np.sin(v * np.pi / 2) * np.cos(u * TAU), r * np.sin(v * np.pi / 2) * np.sin(u * TAU), r * .5 * np.cos(v * np.pi / 2)), 12, 4, "#8b8d90", METAL, rough=.3)
    for k in (0, 1): a, b = (r * .7, r * .16) if k else (r * .16, r * .7); P = np.array([f(*q) for q in ((-a, -b, r * .52), (a, -b, r * .52), (a, b, r * .52), (-a, b, r * .52))], float); n = np.cross(P[1] - P[0], P[3] - P[0]); t.add(P, np.tile(unit(n), (4, 1)), [[0, 1, 2], [0, 2, 3]], "#0c0c0d", PAINT, .8)


def wire(t, points, r, dye, rough=.35, sides=8, even=60):
    """A wire through these points, bent softly."""
    from scipy.interpolate import CubicSpline
    q = np.array(points, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1) + 1e-5)]); t.tube(CubicSpline(s, q)(np.linspace(0, s[-1], even)), r, sides, dye, PAINT, rough); return t


def servo(t, dye="#1d1f24", horn=0.):
    """A small motor with its flanges, its lid and its white arm. 40 x 20 x 38 mm; its axis up at the origin."""
    slab(t, -.010, .030, -.010, .010, -.038, 0, .0012, dye, rough=.42); slab(t, -.0175, .0375, -.010, .010, -.0125, -.010, .0008, dye, rough=.42); slab(t, -.0102, .0302, -.0102, .0102, -.030, -.0293, .0002, "#0a0a0b", rough=.6)
    t.lathe([(0, .0072), (.002, .0072), (.002, .0035), (.0045, .0035), (.0045, 0)], 24, "#c8c9c4", PAINT, rough=.4); (l, b), (r, o) = of("servo"); t.face((-.004, -.01035, -.027), (.024, -.01035, -.027), (.024, -.01035, -.015), (-.004, -.01035, -.015), "#dddddd", PRINT, .5, uv=((l, b), (r, o)))
    t.push((0, 0, .0045), horn); t.sheet(lambda u, v: ((.0055 + (.017 * np.abs(np.cos(u * TAU)) ** 8)) * np.cos(u * TAU) * v, (.0055 - .001 * np.abs(np.cos(u * TAU))) * np.sin(u * TAU) * v, .0016 * np.minimum(1, (1 - v) * 8)), 48, 8, "#e8e7e0", rough=.4); screw(t, 0, 0, .0014, .0018); t.pop()
    for x in (-.0145, .0345):
        for y in (-.005, .005): screw(t, x, y, -.0100, .0016)


def board(t, w=.085, h=.056, seed=1, dye="#0f4a3a"):
    """A circuit board: chips with legs, sockets, small parts, lines of tin, a light."""
    r = np.random.default_rng(seed); slab(t, 0, w, 0, h, 0, .0016, .0004, dye, rough=.35); z = .0016
    for n in range(34):   # (The lines on it.)
        x, y = r.uniform(.004, w - .004), r.uniform(.004, h - .004); a = r.uniform(.006, .022); q = (x, min(w - .003, x + a), y, y + .0004) if n % 2 else (x, x + .0004, y, min(h - .003, y + a)); t.face((q[0], q[2], z + .0001), (q[1], q[2], z + .0001), (q[1], q[3], z + .0001), (q[0], q[3], z + .0001), "#2c7a5c", rough=.3)
    def chip(x, y, a, b, legs):
        slab(t, x, x + a, y, y + b, z + .0008, z + .0032, .0003, "#141416", rough=.5); t.lathe([(0, .0006), (.0001, .0006)], 10, "#3a3a3c", at=(x + .0016, y + .0016, z + .0032))
        for k in range(legs): v = x + (k + .5) * a / legs; [t.block(v - .0003, v + .0003, *sorted((y0, y0 + d)), z, z + .0014, "#b9babd", METAL, .3) for y0, d in ((y, -.0014), (y + b, .0014))]
    chip(w * .36, h * .34, .015, .013, 11); chip(w * .12, h * .22, .010, .006, 7); chip(w * .70, h * .60, .008, .006, 6)
    for x0, y0, n in ((.006, h - .0045, int((w - .012) / .00254)), (.006, .0045, int((w - .03) / .00254))):
        slab(t, x0, x0 + n * .00254, y0 - .00127, y0 + .00127, z, z + .0085, .0002, "#101012", rough=.5)
        for k in range(n): v = x0 + (k + .5) * .00254; t.face((v - .0005, y0 - .0005, z + .00855), (v + .0005, y0 - .0005, z + .00855), (v + .0005, y0 + .0005, z + .00855), (v - .0005, y0 + .0005, z + .00855), "#3e3424", rough=.8)
    slab(t, -.003, .012, h * .42, h * .42 + .012, z, z + .0105, .0006, "#a9abad", METAL, .28); t.face((-.00305, h * .42 + .010, z + .002), (-.00305, h * .42 + .002, z + .002), (-.00305, h * .42 + .002, z + .0085), (-.00305, h * .42 + .010, z + .0085), "#0b0b0c")
    for n in range(4): t.lathe([(0, .0032), (.0085, .0032), (.0088, .0030), (.0088, 0)], 18, "#202a48" if n % 2 else "#a5a7a9", PAINT if n % 2 else METAL, (w * .82 + (n % 2) * .008, h * .2 + n // 2 * .010, z), .35)
    for n in range(26): x, y = r.uniform(.012, w - .012), r.uniform(.010, h - .012); slab(t, x, x + .002, y, y + .0011, z, z + .0007, .0001, ("#8a6a48", "#1c1c1e", "#c9c6bd")[n % 3], rough=.4, seg=1)
    slab(t, w * .60, w * .60 + .002, h * .78, h * .78 + .0012, z, z + .0009, .0001, "#ffffff", GLOW, glow=(.4, 7., 1.2), seg=1)


def robot(t):
    """Half of a small helper: frame, head with two eyes, one arm; the other lies beside it with its wires out."""
    al = dict(mat=METAL, rough=.30); plate = lambda *q: slab(t, *q, .0009, "#b4b7ba", **al)
    slab(t, -.085, .085, -.060, .060, .010, .016, .002, "#b4b7ba", **al)
    for x in (-.07, .07):
        for y in (-.045, .045): t.lathe([(0, .008), (.002, .010), (.008, .010), (.010, .007)], 20, "#17181a", at=(x, y, 0), rough=.8)
    for x in (-.074, .068):   # (Its sides, cut out to be light.)
        for y0, y1, z0, z1 in ((-.050, -.036, .016, .200), (.036, .050, .016, .200), (-.036, .036, .016, .030), (-.036, .036, .184, .200), (-.036, .036, .100, .112)): plate(x, x + .006, y0, y1, z0, z1)
        for y in (-.043, .043):
            for z in (.024, .106, .192): screw(t, x + (.006 if x > 0 else 0), y, z, .0026, "x" if x > 0 else "-x")
    plate(-.074, .074, -.050, .050, .200, .206); slab(t, -.060, .060, -.020, .034, .018, .058, .003, "#2b2f36", rough=.45); (l, b), (r, o) = of("pack"); t.face((-.04, -.0203, .026), (.01, -.0203, .026), (.01, -.0203, .050), (-.04, -.0203, .050), "#ffffff", PRINT, .4, uv=((l, b), (r, o)))
    t.push((-.045, -.030, .115), 0); t.push((0, 0, 0)); board(t, .090, .056, 3); t.pop(); t.pop()
    for x in (-.040, .040):
        for y in (-.026, .020): t.bar([(x, y, .058), (x, y, .115)], .0022, 10, "#c79a4a", rough=.3)
    # Neck and head
    t.push((0, 0, .240)); servo(t, horn=.4); t.pop(); t.bar([(0, 0, .244), (0, 0, .262)], .009, 24, "#8e9195", rough=.3)
    slab(t, -.052, .052, -.036, .036, .262, .334, .012, "#a39f92", rough=.42, seg=6); slab(t, -.046, .046, -.0385, -.034, .272, .324, .006, "#101216", rough=.12, seg=4)
    for x in (-.021, .021):
        t.push((x, -.038, .299)); y = lambda q: -q
        for rows, c, m, ro in (([(0, .0135), (.006, .0135), (.0075, .0125), (.0075, .0105), (.004, .0098)], "#7d8084", METAL, .25), ([(.004, .0098), (.0052, .0075), (.0060, .004), (.0062, 0)], "#0a1016", PAINT, .04)):
            w = np.array(rows); t.sheet(lambda u, v: (np.interp(v * (len(w) - 1), np.arange(len(w)), w[:, 1]) * np.cos(u * TAU), -np.interp(v * (len(w) - 1), np.arange(len(w)), w[:, 0]), np.interp(v * (len(w) - 1), np.arange(len(w)), w[:, 1]) * np.sin(u * TAU)), 40, 12, c, m, rough=ro)
        t.pop()
    for x in (-.044, .044): [screw(t, x, -.0362, z, .0018, "y") for z in (.268, .328)]
    t.bar([(.034, .010, .334), (.034, .010, .372)], .0011, 8, "#2a2b2e", rough=.4); t.lathe([(0, .0011), (.002, .0034), (.0045, .0034), (.0065, 0)], 14, "#c24a30", at=(.034, .010, .372), rough=.35)
    # The arm it has: shoulder, upper arm of two rails, elbow, hand with two fingers. It is held out, open.
    t.push((.092, 0, .176), 0); t.push((0, 0, 0), 0, 1, np.pi / 2); servo(t, horn=1.2); t.pop(); t.pop()
    for y in (-.013, .013): t.bar([(.104, y, .176), (.150, y - .035, .132), (.176, y - .060, .112)], .0042, 14, "#b4b7ba", rough=.28)
    t.push((.182, -.066, .114), -.9); servo(t, "#26282e", .2); t.pop()
    for y in (-.009, .009): t.bar([(.186, y - .074, .118), (.196, y - .118, .134), (.200, y - .146, .144)], .0034, 12, "#b4b7ba", rough=.28)
    slab(t, .184, .216, -.176, -.144, .136, .154, .004, "#d9d6cb", rough=.42)
    for x, w in ((.190, -.010), (.210, .010)): t.bar([(x, -.176, .145), (x + w, -.194, .149), (x + w * 1.1, -.214, .147), (x + w * .3, -.232, .143)], [.0042, .0044, .004, .0034], 14, "#3a3d43", PAINT, .55)
    # Wires
    for n, c in enumerate(("#b5261e", "#1b1b1d", "#d7b324", "#2b5fae", "#e2e0d8", "#2f8a4a")): y = -.022 + n * .0045; wire(t, [(.030, y, .128), (.052, y - .010, .150 + n * .003), (.066, y, .172), (.082, y * .4, .182), (.094, y * .3, .164)], .0009, c); wire(t, [(-.035, y, .126), (-.055, y - .022, .146), (-.078, y - .03, .150 - n * .004), (-.100, y * 1.5 - .012, .120 - n * .008), (-.112 - n * .004, y * 2 - .02, .070), (-.118 - n * .009, y * 2.4 - .03, .012), (-.140 - n * .010, y * 2.4 - .045, .0015)], .0009, c); t.bar([(-.140 - n * .010, y * 2.4 - .045, .0015), (-.146 - n * .010, y * 2.4 - .049, .0013)], .0004, 6, "#c98a52", rough=.3)
    wire(t, [(.012, .020, .205), (.018, .030, .225), (.014, .030, .250), (.010, .026, .268)], .0016, "#19191b")


def arm(t):
    """Its other arm, not on yet."""
    t.push((0, 0, .012), .3, 1, np.pi / 2); servo(t, horn=.6); t.pop()
    for y in (-.012, .012): t.bar([(.03, y, .012), (.10, y, .012)], .0042, 14, "#b4b7ba", rough=.28)
    t.push((.116, 0, .030)); servo(t, "#26282e", 2.1); t.pop(); slab(t, .100, .150, -.014, .014, .0, .0025, .0006, "#b4b7ba", METAL, .3)
    for n, c in enumerate(("#b5261e", "#1b1b1d", "#d7b324")): wire(t, [(.125, -.01, .006 + n * .002), (.15, -.03 - n * .004, .002), (.185, -.022 - n * .009, .0015), (.21, -.045 - n * .010, .0014)], .0009, c)


def lamp(t, dye="#2d4a44", on=(1., .66, .34), to=(0, -.18), much=.5):
    """A jointed desk lamp, its shade towards `to`; gives where its bulb is."""
    t.lathe([(0, .088), (.004, .092), (.012, .092), (.018, .086), (.024, .030), (.030, .014), (.040, .014), (.042, 0)], 48, dye, rough=.35); a, b, c = np.array([0, 0, .040]), np.array([-to[0] * .55, -to[1] * .62, .285]), np.array([to[0], to[1], .455]); side = unit(np.array([to[1], -to[0], 0.]))
    for p, q in ((a, b), (b, c)):
        for s in (-.010, .010): t.bar([p + side * s, q + side * s], .0036, 10, "#a9acb0", rough=.25)
        n = np.linspace(0, 1, 150); axis = unit(q - p); e = np.cross(axis, side); w = n * TAU * 26; at = p + np.outer(mix(.10, .52, n), q - p) + np.outer(np.cos(w), side) * .0052 + np.outer(np.sin(w), e) * .0052 + e * .012; t.tube(at, .0008, 5, "#8f9295", METAL, .3)
    for p in (a, b, c): t.bar([p - side * .018, p + side * .018], .0082, 18, "#1f2022", PAINT, .4)
    h = c + np.array([to[0], to[1], 0]) * .12 + np.array([0, 0, -.006]); lean = unit(np.array([to[0] * .8, to[1] * .8, -.42 * 1.0])); e1 = side; e2 = np.cross(lean, e1); out = np.array([(-.050, .016), (-.046, .024), (-.020, .028), (.0, .034), (.050, .064), (.098, .080), (.100, .081)]); inn = np.array([(.100, .0795), (.050, .062), (.0, .032), (-.018, .024), (-.020, 0)])
    for rows, d, f in ((out, dye, False), (inn, "#a8a598", True)):
        k = np.arange(len(rows)); q = lambda u, v: h[None, None] + lean * np.interp(v * k[-1], k, rows[:, 0])[..., None] + (e1 * np.cos(u * TAU)[..., None] + e2 * np.sin(u * TAU)[..., None]) * np.interp(v * k[-1], k, rows[:, 1])[..., None]
        t.sheet(lambda u, v: np.moveaxis(q(u, v), -1, 0), 48, 24, d, PAINT, flip=False, rough=.32 if not f else .6)
    bulb = h + lean * .042; ball = np.array([(-.050, .010), (-.030, .013), (-.012, .022), (.004, .027), (.018, .024), (.027, .012), (.029, 0)]); k = np.arange(len(ball)); q = lambda u, v: bulb[None, None] + lean * np.interp(v * 6, k, ball[:, 0])[..., None] + (e1 * np.cos(u * TAU)[..., None] + e2 * np.sin(u * TAU)[..., None]) * np.interp(v * 6, k, ball[:, 1])[..., None]
    t.sheet(lambda u, v: np.moveaxis(q(u, v), -1, 0), 24, 18, "#ffffff", GLOW, glow=tuple(v * 13 for v in on)); t.lamp(tuple(bulb + lean * .045), much, on, .024, True); wire(t, [(.0, .088, .010), (.02, .14, .003), (.09, .20, .003), (.12, .30, .003)], .0028, "#1a1a1c")


def mug(t, dye="#c9c4b6", full=.7, h=.095, r=.041, inside="#e8e4d8"):
    t.lathe([(0, 0), (.001, r - .006), (.003, r - .003), (.012, r), (h - .003, r), (h, r - .0015), (h - .002, r - .0035), (.010, r - .005), (.008, 0)], 56, dye, rough=.22); a = np.linspace(-1.25, 1.25, 28); t.tube(np.stack([r - .002 + .030 * np.cos(a) - .004, 0 * a, h * .5 + .033 * np.sin(a)], 1), .0052, 14, dye, PAINT, .22, flat=1.)
    if full: t.lathe([(h * full, r - .0045), (h * full, 0)], 40, "#2a1408", rough=.05); t.lathe([(h * full + .0002, r - .0044), (h * full + .009, r - .0044)], 40, "#a8866a", rough=.4)


def kettle(t):
    """Steel, with a black foot, lid and handle."""
    t.lathe([(0, .082), (.004, .086), (.016, .086), (.018, .080)], 56, "#141416", rough=.4); t.lathe([(.018, .080), (.022, .084), (.10, .080), (.17, .068), (.195, .060), (.199, .056)], 72, "#b9bbbd", METAL, rough=.16, evened=20); t.lathe([(.199, .057), (.206, .054), (.212, .040), (.216, .014), (.226, .012), (.232, .015), (.236, .012), (.238, 0)], 48, "#141416", rough=.35)
    P = np.array([(.066, .165), (.096, .200), (.122, .195), (.128, .150), (.120, .085), (.100, .050), (.080, .045)]); wire(t, [(x, 0, z) for x, z in P], .0098, "#141416", .4, 18, 48); t.tube([(-.055, 0, .128), (-.076, 0, .150), (-.094, 0, .176), (-.104, 0, .190)], [.021, .017, .0125, .0115], 26, "#b9bbbd", METAL, .17); t.tube([(-.1035, 0, .1893), (-.1042, 0, .1902)], [.0095, .0095], 20, "#0b0b0c", PAINT, .8)
    t.lathe([(0, .10), (.004, .102), (.012, .098), (.014, 0)], 56, "#101012", at=(0, 0, -.014), rough=.45); wire(t, [(0, .10, -.008), (.03, .16, -.010), (.06, .20, -.011), (-.02, .235, -.011), (-.09, .225, -.011), (-.16, .19, -.009), (-.175, .19, .06), (-.172, .19, .18)], .003, "#101012")
    for z in (.05, .075, .10, .125): t.block(.0795 - (z - .05) * .06, .0815 - (z - .05) * .06, -.003, .003, z, z + .001, "#1a1a1a")


def frame(t, name="photo", w=.105, h=.137, lean=.22):
    """A photograph without a frame, leaning back against what stands behind it."""
    (l, b), (r, o) = of(name); c, s = np.cos(lean), np.sin(lean); g = lambda d: (lambda u, v: (w * (u - .5), h * v * s + d - .0035 * np.sin(np.pi * u), h * v * c)); t.sheet(g(0), 10, 10, "#ffffff", PRINT, rough=.22, uv=lambda u, v: (mix(l, r, u), mix(b, o, v))); t.sheet(g(.0005), 10, 10, "#dcd8cc", PAINT, flip=True, rough=.7)


def framed(t, w=.135, h=.176, lean=.24):
    """Mum's photograph in a dark wooden frame that stands by itself; the picture is one piece of its own, so that it can follow the player's looks."""
    c, s = np.cos(lean), np.sin(lean); at = lambda x, z, d=0.: (x, z * s - d * c, z * c + d * s); e, b = .017, .010   # (`d`: towards who looks)
    for x0, x1, z0, z1 in ((-w / 2 - e, w / 2 + e, 0, e), (-w / 2 - e, w / 2 + e, h + e, h + 2 * e), (-w / 2 - e, -w / 2, e, h + e), (w / 2, w / 2 + e, e, h + e)):
        q = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]; i = [(x0 + .003, z0 + .003), (x1 - .003, z0 + .003), (x1 - .003, z1 - .003), (x0 + .003, z1 - .003)]; f = dict(dye="#4a2c1a", mat=PAINT, rough=.35, even=.01); t.face(*(at(*p, b) for p in i), **f)
        for k in range(4): a, o = q[k], q[(k + 1) % 4]; t.face(at(*a, -.006), at(*o, -.006), at(*i[(k + 1) % 4], b), at(*i[k], b), **f)
    q = [(-w / 2 - e, 0), (w / 2 + e, 0), (w / 2 + e, h + 2 * e), (-w / 2 - e, h + 2 * e)]; t.face(*(at(*p, -.006) for p in q[::-1]), "#2a1a10", PAINT, .8, even=.03); t.bar([at(0, h * .7, -.006), (0, h * .7 * s + .075, .002)], .006, 8, "#2a1a10", PAINT, .8)
    (l, b0), (r, o) = of("photo"); t.sheet(lambda u, v: at(w * (u - .5), e + h * v, .001), 6, 8, "#ffffff", PRINT, rough=.10, uv=lambda u, v: (mix(l, r, u), mix(b0, o, v)))


def envelope(t, w=.229, h=.162):
    """A closed envelope lying with its flap up; nothing is written on it."""
    f = noise(81); z = lambda u, v: .0022 + .0016 * np.sin(np.pi * u) * np.sin(np.pi * v) + .0010 * f(u * 3, v * 3); paper = dict(dye="#cdbd98", mat=PAINT, rough=.75); t.sheet(lambda u, v: (w * (u - .5), h * (v - .5), z(u, v)), 24, 18, **paper)
    t.sheet(lambda u, v: (w * (u - .5) * v, h * (.5 - (1 - v) * .62) , z(.5 + (u - .5) * v, 1 - (1 - v) * .62) + .0009), 20, 16, "#d6c7a3", PAINT, rough=.75); t.tube(np.stack([w * np.array([-.5, -.03, 0, .03, .5]), h * np.array([.5, -.105, -.12, -.105, .5]), np.array([.0032, .0052, .0053, .0052, .0032])], 1), .0005, 4, "#8f7f5e", PAINT, .9)
    for q in (((-.5, -.5), (.5, -.5)), ((.5, -.5), (.5, .5)), ((.5, .5), (-.5, .5)), ((-.5, .5), (-.5, -.5))): (a, b), (c, d) = q; t.face((a * w, b * h, 0), (c * w, d * h, 0), (c * w, d * h, .0024), (a * w, b * h, .0024), "#b7a883", PAINT, .8)


def keys(t):
    """A ring with three keys and a leather tag, lying as it was put down."""
    n = np.linspace(0, TAU, 40); t.tube(np.stack([.014 * np.cos(n), .014 * np.sin(n), .003 + 0 * n], 1), .0011, 7, "#c2c3c4", METAL, .2)
    for a, l, dye in ((.3, .034, "#b99a4c"), (1.0, .038, "#b4b6b8"), (1.75, .030, "#b4b6b8")):
        t.push((.014 * np.cos(a), .014 * np.sin(a), .002 + .001 * a), a - np.pi / 2); t.lathe([(0, .0125), (.0018, .0125), (.0018, 0)], 24, dye, METAL, (0, .012, 0), .22); T_ = dict(dye=dye, mat=METAL, rough=.22); slab(t, -.0032, .0032, .020, .022 + l, 0, .0018, .0004, **T_); [slab(t, .0030, .0030 + (.0030, .0018, .0036, .0022)[k], .030 + k * .0055, .0335 + k * .0055, 0, .0018, .0003, **T_) for k in range(4)]; t.pop()
    t.push((-.014, -.004, .003), 2.2); slab(t, -.011, .011, .002, .060, 0, .0028, .0012, "#5a3018", rough=.55, seg=3); t.pop()


def label(t):
    """A small paper label on a string, tied to the robot; it lies at its feet."""
    slab(t, -.013, .013, -.024, .022, 0, .0008, .0003, "#d9ceb2", rough=.8, seg=1); t.lathe([(.0009, .0028), (.0011, .0028), (.0011, .0012)], 14, "#a8845a", PAINT, (0, .016, 0), .7); wire(t, [(0, .016, .001), (.004, .034, .012), (-.004, .050, .034), (-.010, .062, .060)], .0006, "#b9a684")


def watch(t):
    """An old steel watch lying on its side strap, ten to twelve."""
    t.lathe([(0, 0), (.0, .017), (.002, .0195), (.0075, .0195), (.0095, .0178), (.0095, .0165), (.0080, .0160)], 56, "#c2c3c4", METAL, rough=.2); t.lathe([(.0080, .0162), (.0080, 0)], 48, "#e9e3d0", rough=.4)
    for n in range(12): a = n * TAU / 12; c, s = np.sin(a), np.cos(a); q = lambda r, w: (c * r + s * w, s * r - c * w, .0082); t.face(q(.0118, .0004), q(.0118, -.0004), q(.0148, -.0004), q(.0148, .0004), "#1b1b1d")
    for a, l, w in ((-10 / 60 * TAU, .0125, .0005), (-(10 / 60) / 12 * TAU, .0085, .0007), (.35 * TAU, .0128, .00018)): c, s = np.sin(a), np.cos(a); q = lambda r, e: (c * r + s * e, s * r - c * e, .0086); t.face(q(-.002, w), q(-.002, -w), q(l, -w * .5), q(l, w * .5), "#141416" if w > .0002 else "#a32a20")
    t.bar([(.019, 0, .005), (.0225, 0, .005)], .002, 12, "#c2c3c4", rough=.25); leather = "#3a2214"
    for s in (-1, 1): t.sheet(lambda u, v: (.0085 * (1 - .18 * v) * (2 * u - 1), s * (.0185 + .070 * v), .0045 + .010 * np.sin(v * np.pi * .9) - .003 * v), 6, 22, leather, CLOTH, flip=s < 0, rough=.55, uv=lambda u, v: (u * .017, v * .07)); t.sheet(lambda u, v: (.0085 * (1 - .18 * v) * (2 * u - 1), s * (.0185 + .070 * v), .0025 + .010 * np.sin(v * np.pi * .9) - .003 * v), 6, 22, "#6d4a30", CLOTH, flip=s > 0, rough=.8, uv=lambda u, v: (u * .017, v * .07))


def tin(t, name, r=.037, h=.108, turn=0.):
    (l, b), (q, o) = of(name); t.lathe([(0, 0), (0, r - .002), (.001, r), (.003, r)], 48, "#b9bbbd", METAL, rough=.25); t.lathe([(h - .003, r), (h - .0005, r), (h, r - .001), (h - .003, r - .003), (h - .003, 0)], 48, "#b9bbbd", METAL, rough=.25); t.push((0, 0, 0), turn); t.sheet(lambda u, v: (r * np.sin(u * TAU), -r * np.cos(u * TAU), .003 + (h - .006) * v), 64, 6, "#ffffff", PRINT, rough=.35, uv=lambda u, v: (mix(l, q, np.clip(np.abs(((u + .5) % 1) * 1.0), 0, 1)), mix(b, o, v))); t.pop()


def pack(t, name, w, h, d, side="#a3372a"): slab(t, -w / 2, w / 2, 0, d, 0, h, .0012, side, rough=.5, skip="f"); t.face((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h), "#ffffff", PRINT, .45, uv=of(name))


def jar(t, r=.045, h=.13, fill="#b98a48", full=.6, seed=0):
    """Glass with a lid; what is in it lies uneven."""
    f = noise(seed); t.lathe([(.002, 0), (.004, r - .005), (h * full, r - .004)], 40, fill, rough=.8); t.sheet(lambda u, v: ((r - .004) * v * np.cos(u * TAU), (r - .004) * v * np.sin(u * TAU), h * full + .006 * f(v * 3 * np.cos(u * TAU) + 5, v * 3 * np.sin(u * TAU) + 5)), 28, 8, fill, rough=.85); t.lathe([(0, 0), (0, r - .003), (.003, r), (h - .018, r), (h - .008, r - .006), (h, r - .006)], 44, "#dfe8e6", GLASS, rough=.05); t.lathe([(h - .004, r - .004), (h + .012, r - .004), (h + .014, r - .006), (h + .014, 0)], 40, "#b28a3a", METAL, rough=.35)


def books(t, wide, names=range(12), high=(.18, .25), deep=.14, seed=0, lean=True):
    """A row of books from x = 0; every one with covers, pages and its own back."""
    r = np.random.default_rng(seed); x = 0; dyes = ["#27415f", "#a33a2a", "#d9cfb4", "#2f4a3a", "#1d1f27", "#c99a3a", "#c8c9c6", "#5a3a5e", "#8a8d90", "#6e2430", "#e2ddcf", "#2b6a7a"]; names = list(names); n = 0
    while True:
        k = names[n % len(names)]; w, h, d = r.uniform(.018, .042), r.uniform(*high), deep * r.uniform(.86, 1.)
        if x + w > wide: break
        y = r.uniform(0, .012); c = dyes[k % 12]; [slab(t, a, a + .0022, y, y + d, 0, h, .0006, c, rough=.55, seg=1) for a in (x, x + w - .0022)]; t.block(x + .0022, x + w - .0022, y + .006, y + d - .004, .003, h - .004, "#e4dcc6", rough=.9); (l, b), (q, o) = of("spines", (k / 12, 0, (k + 1) / 12, 1)); t.sheet(lambda u, v: (x + w * u, y + .003 - .005 * np.sin(np.pi * u), h * v), 8, 2, "#ffffff", PRINT, rough=.5, uv=lambda u, v: (mix(l, q, u), mix(b, o, v))); x += w + .0006; n += 1
    return x


def meter(t):
    """A yellow measuring device with its dial and two leads."""
    slab(t, -.042, .042, -.082, .082, 0, .034, .010, "#d39a1c", rough=.5, seg=5); slab(t, -.034, .034, -.074, .074, .030, .0362, .004, "#1b1c1f", rough=.45); slab(t, -.028, .028, .034, .066, .0355, .0372, .001, "#8c9a84", rough=.1); 
    for n, (x, segs) in enumerate(((-.012, "abcdef"), (.002, "abcdef"), (.016, "bc"))):
        s = dict(a=(0, .009, .007, 0), d=(0, -.009, .007, 0), g=(0, 0, .007, 0), b=(.004, .0045, 0, .007), c=(.004, -.0045, 0, .007), e=(-.004, -.0045, 0, .007), f=(-.004, .0045, 0, .007))
        for q in segs: u, v, a, b = s[q]; t.block(x + u - max(a, .0014) / 2, x + u + max(a, .0014) / 2, .050 + v - max(b, .0014) / 2, .050 + v + max(b, .0014) / 2, .0372, .03735, "#16201a", skip="u")
    t.lathe([(.036, .020), (.043, .019), (.044, .017), (.044, 0)], 44, "#2a2b2f", at=(0, -.002, 0), rough=.4); slab(t, -.0022, .0022, -.018, .014, .043, .049, .001, "#3a3b40", rough=.4); t.block(-.0006, .0006, .004, .014, .049, .0493, "#f2f0e6")
    for n in range(20): a = (n - 9.5) * .27; t.push((np.sin(a) * .025, np.cos(a) * .025 - .002, .0363), -a); t.block(-.0005, .0005, -.0015, .0015, 0, .0002, "#e6e4da"); t.pop()
    for x, c in ((-.012, "#17171a"), (.012, "#b3241c")): t.lathe([(.036, .0055), (.048, .0050), (.050, .0030)], 18, c, at=(x, -.060, 0), rough=.4); wire(t, [(x, -.060, .048), (x * 1.2, -.075, .058), (x * 3, -.120, .030), (x * 7 + .02, -.150, .003), (x * 9 + .09, -.110, .0022), (x * 8 + .16, -.150, .003)], .0019, c); t.tube([(x * 8 + .16, -.150, .005), (x * 8 + .24, -.185, .006), (x * 8 + .262, -.194, .006)], [.0042, .0046, .0026], 14, c, PAINT, .4); t.bar([(x * 8 + .262, -.194, .006), (x * 8 + .280, -.202, .005)], .0009, 8, "#c2a45a", rough=.25)


def iron(t):
    """A soldering iron in its stand, with a sponge."""
    slab(t, -.05, .05, -.09, .05, 0, .016, .004, "#23252a", rough=.5); f = noise(4); t.sheet(lambda u, v: (-.032 + .064 * u, -.078 + .045 * v, .0165 + .007 * np.minimum(1, np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) * 9) + .0012 * f(u * 9, v * 9)), 26, 20, lambda u, v: (.55 - .3 * (np.hypot(u - .4, v - .5) < .2), .38 - .2 * (np.hypot(u - .4, v - .5) < .2), .08 + 0 * u), rough=.95)
    n = np.linspace(0, 1, 340); w = n * TAU * 15; r = .0175 + .004 * n; o, d = np.array([0, .02, .030]), unit(np.array([0, .62, .62])); e = np.cross(d, [1., 0, 0]); at = o + np.outer(n * .105, d) + np.outer(np.cos(w) * r, [1., 0, 0]) + np.outer(np.sin(w) * r, e); t.tube(at, .0014, 6, "#a4a6a8", METAL, .3); t.bar([(0, .02, .016), (0, .018, .034)], .004, 10, "#8d8f92")
    p = lambda s: tuple(o + d * s); t.tube([p(.02), p(.045), p(.05), p(.11)], [.0008, .0028, .0034, .0036], 14, "#8a8580", METAL, .4); t.tube([p(.11), p(.112), p(.120), p(.135), p(.20), p(.235), p(.245)], [.006, .011, .0115, .0095, .0112, .0085, .004], 22, "#1f4a86", PAINT, .4); wire(t, [p(.245), p(.29), tuple(np.array(p(.31)) + [.03, .03, -.05]), (.06, .27, .02), (.13, .30, .003), (.24, .31, .003)], .0028, "#17171a")


def spool(t, r=.022, h=.030): t.lathe([(0, .006), (0, r), (.002, r), (.0025, r * .72), (h - .0025, r * .72), (h - .002, r), (h, r), (h, .006)], 40, "#2c4f8c", rough=.4); [t.tube(np.stack([r * .74 * np.cos(a := np.linspace(0, TAU, 40)), r * .74 * np.sin(a), z + 0 * a], 1), .0006, 5, "#b9bbbe", METAL, .22) for z in np.arange(.0035, h - .003, .0012)]; wire(t, [(r * .74, 0, h * .5), (r * 1.3, .02, h * .7), (r * 2.2, .015, .02), (r * 3, .03, .001)], .0004, "#b9bbbe")
def driver(t, dye="#b32a1e", l=.19): t.tube([(0, 0, .010), (.004, 0, .010), (.012, 0, .0105), (.05, 0, .011), (.078, 0, .0085), (.084, 0, .0085)], [.004, .0088, .0100, .0098, .0066, .0050], 16, dye, PAINT, .3); t.bar([(.084, 0, .010), (l - .006, 0, .007)], .0028, 12, "#a9acae", rough=.22); t.tube([(l - .006, 0, .007), (l, 0, .0068)], [.0028, .0009], 10, "#77797b", METAL, .3)


def plugboard(t, w=.165, h=.055, seed=2):
    r = np.random.default_rng(seed); slab(t, 0, w, 0, h, 0, .009, .001, "#e9e6dc", rough=.45); t.face((.003, h / 2 - .0015, .0091), (w - .003, h / 2 - .0015, .0091), (w - .003, h / 2 + .0015, .0091), (.003, h / 2 + .0015, .0091), "#b9b5a8")
    P, T = [], []
    for i in range(60):
        for j in range(12): x, y = .0076 + i * .00254, .0045 + j * .00254 + (.0095 if j > 5 else .0035) + (.0028 if j > 10 else 0) - (.0028 if j < 1 else 0); b = len(P); P += [(x - .0005, y - .0005, .00915), (x + .0005, y - .0005, .00915), (x + .0005, y + .0005, .00915), (x - .0005, y + .0005, .00915)]; T += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    t.add(P, np.tile([0, 0, 1.], (len(P), 1)), T, "#3a3834", PAINT, .8)
    for y in (.0018, h - .0018): t.face((.004, y - .0003, .0091), (w - .004, y - .0003, .0091), (w - .004, y + .0003, .0091), (.004, y + .0003, .0091), "#b3241c")
    slab(t, .050, .070, h / 2 - .0032, h / 2 + .0032, .0098, .0135, .0004, "#131315", rough=.5)
    for n in range(13): a, b = r.uniform(.01, w - .01), r.uniform(.01, w - .01); y0, y1 = r.uniform(.006, h - .006, 2); z = .016 + r.uniform(0, .02); wire(t, [(a, y0, .009), (a, y0, .014), (mix(a, b, .5), mix(y0, y1, .5) - .004, z + .006), (b, y1, .014), (b, y1, .009)], .0008, ("#b5261e", "#1b1b1d", "#d7b324", "#2b5fae", "#e2e0d8", "#2f8a4a", "#c9642a")[n % 7], even=26, sides=6)
    for n in range(3): x = .09 + n * .018; t.lathe([(0, .0026), (.0040, .0026), (.0056, .0018), (.0064, 0)], 14, ("#8a1712", "#8a1712", "#1c7a33")[n], at=(x, .036, .014), rough=.15); [t.bar([(x + q, .036, .009), (x + q, .036, .0145)], .0003, 5, "#b9bbbe") for q in (-.0012, .0012)]


def tray(t, w=.20, d=.13, h=.032, nx=4, ny=3, seed=6):
    """A tray of small parts: screws, nuts, springs, each in its own place."""
    r = np.random.default_rng(seed); e = .0014; slab(t, 0, w, 0, d, 0, .002, .0006, "#33506b", rough=.35); [slab(t, x - e / 2, x + e / 2, 0, d, .001, h, .0005, "#33506b", rough=.35, seg=1) for x in np.linspace(e, w - e, nx + 1)]; [slab(t, 0, w, y - e / 2, y + e / 2, .001, h - .001, .0005, "#33506b", rough=.35, seg=1) for y in np.linspace(e, d - e, ny + 1)]
    for i in range(nx):
        for j in range(ny):
            for _ in range(24 if (i + j) % 3 else 14):
                x, y, z, a = (i + r.uniform(.2, .8)) * w / nx, (j + r.uniform(.2, .8)) * d / ny, .003 + r.uniform(0, .012), r.uniform(0, TAU); c, s = np.cos(a), np.sin(a); k = (i * 2 + j) % 4
                if k == 0: t.bar([(x, y, z), (x + c * .009, y + s * .009, z + .001)], .0011, 6, "#b4b6b8", rough=.25); t.tube([(x, y, z), (x - c * .0012, y - s * .0012, z), (x - c * .002, y - s * .002, z)], [.0026, .0025, .001], 8, "#b4b6b8", METAL, .25)
                elif k == 1: b = np.linspace(0, TAU, 7); t.tube(np.stack([x + .0028 * np.cos(b), y + .0028 * np.sin(b), z + 0 * b], 1), .0012, 6, "#c9a24a", METAL, .25)
                elif k == 2: b = np.linspace(0, 7 * TAU, 50); t.tube(np.stack([x + c * b * .00022 + s * .0016 * np.cos(b), y + s * b * .00022 - c * .0016 * np.cos(b), z + .002 + .0016 * np.sin(b)], 1), .0003, 4, "#a9abad", METAL, .25)
                else: slab(t, x, x + .006, y, y + .003, z, z + .002, .0003, ("#1b1b1d", "#8a6a48", "#d9d4c4")[int(r.integers(3))], rough=.4, seg=1)


def pliers(t, dye="#a8231c"):
    for s in (-1, 1): wire(t, [(.0, s * .003, .006), (.03, s * .010, .006), (.075, s * .021, .006), (.115, s * .017, .006)], .0046, dye, .35, 12, 24); t.tube([(-.002, s * -.004, .006), (-.018, s * .005, .006), (-.040, s * .0025, .006), (-.056, s * .0012, .006)], [.0055, .0052, .0030, .0014], 10, "#6d7073", METAL, .3)
    t.lathe([(0, .008), (.011, .008), (.012, .0065), (.012, 0)], 20, "#7d8083", METAL, rough=.3)


def cloth(t, at, nu, nv, dye, size, rough=.9, flip=False): return t.sheet(at, nu, nv, dye, CLOTH, flip=flip, rough=rough, uv=lambda u, v: (u * size[0], v * size[1]))


def chair(t, dye="#7a5230"):
    """A plain wooden chair, looking to high y (its back at low y)."""
    w, d, h = .205, .20, .45; slab(t, -w, w, -d, d, h - .022, h, .008, dye, BOARDS, .45, even=.03)
    for x in (-1, 1): t.tube([(x * (w + .012), d - .01, 0), (x * (w - .02), d - .03, h - .02)], [.011, .016], 14, dye, PAINT, .45); wire(t, [(x * (w + .008), -d - .035, 0), (x * (w - .018), -d + .02, h - .02), (x * (w - .015), -d + .010, h + .16), (x * (w - .02), -d - .055, h + .42)], .0135, dye, .45, 14, 30); t.bar([(x * (w - .006), d - .02, .19), (x * (w - .006), -d - .005, .20)], .008, 12, dye, PAINT, .45)
    t.bar([(-w, d - .02, .25), (w, d - .02, .25)], .008, 12, dye, PAINT, .45)
    for z, y in ((h + .19, -d + .004), (h + .29, -d - .020), (h + .39, -d - .045)): t.sheet(lambda u, v: ((w - .016) * (2 * u - 1), y - .022 * np.sin(np.pi * u) - .008 * np.cos(v * TAU), z + .028 * np.sin(v * TAU)), 20, 16, dye, PAINT, rough=.45, shut=False)


def pizza(t, open_=.0):
    """A flat cardboard box from the takeaway, not quite shut."""
    c = "#a58a62"; slab(t, -.165, .165, -.165, .165, 0, .036, .002, c, rough=.85, even=.03, skip="t"); t.push((0, .165, .036), 0); a = .10; t.sheet(lambda u, v: (.166 * (2 * u - 1), -.332 * v * np.cos(a), .332 * v * np.sin(a) + .004 * np.sin(np.pi * u)), 12, 12, c, rough=.85); t.sheet(lambda u, v: (.166 * (2 * u - 1), -.332 * v * np.cos(a), .332 * v * np.sin(a) + .004 * np.sin(np.pi * u) - .002), 12, 12, "#8f7650", flip=True, rough=.9)
    for r0 in (.09, .098): n = np.linspace(0, TAU, 60); x = r0 * np.cos(n); y = -.166 + r0 * np.sin(n); t.tube(np.stack([x, y * np.cos(a), -y * np.sin(a) * -1 * -1 + .0045 * np.sin(np.pi * (x / .332 + .5)) + .0006], 1), .0016, 5, "#8e2a22", PAINT, .8)
    t.pop()


def ball_of_paper(t, r=.035, seed=0):
    f, g = noise(seed), noise(seed + 9); q = lambda u, v: r * (1 + .28 * np.abs(f(u * 7 % 1 * 7, v * 5)) - .20 * np.abs(g(u * 5 % 1 * 5 + 2, v * 7))); t.sheet(lambda u, v: (q(u, v) * np.cos(u * TAU) * np.sin(v * np.pi), q(u, v) * np.sin(u * TAU) * np.sin(v * np.pi), r * .9 - q(u, v) * np.cos(v * np.pi)), 36, 24, "#e2ded2", rough=.85, shut=True, flip=True)


def heap(t, w, l, h, seed, dye, stripe=None):
    """A piece of clothing dropped on the floor: folds upon folds."""
    f, g, k = noise(seed), noise(seed + 1), noise(seed + 2); e = lambda a: (1 - np.abs(np.sin(a))) ** 1.6
    def at(u, v): a, b = 2 * u - 1, 2 * v - 1; w1 = f(u * 3, v * 3); body = np.maximum(0, 1 - a ** 4) ** .5 * np.maximum(0, 1 - b ** 4) ** .5; z = body * h * (.30 + .45 * e(7 * u + 5 * v + 2.6 * w1) + .30 * e(11 * v - 8 * u + 3 * g(u * 4, v * 4))); return w * a * (1 + .22 * w1) + .05 * g(v * 4, u * 3), l * b * (1 + .20 * k(u * 3, v * 3)) + .05 * f(v * 3 + 2, u * 4), .004 + z
    cloth(t, at, 90, 90, dye if stripe is None else (lambda u, v: tuple(np.where(np.abs((v * 12) % 1 - .5) < .2, p, q) for p, q in zip(stripe, dye))), (w * 2, l * 2))


def spoon(t): t.sheet(lambda u, v: (.016 * np.sin(np.pi * v) ** .7 * (2 * u - 1), .046 * v, .003 + .006 * ((2 * u - 1) ** 2) + .004 * (2 * v - 1) ** 2), 14, 18, "#b9bbbd", METAL, rough=.15); t.tube([(0, .001, .007), (0, -.03, .012), (0, -.09, .005), (0, -.125, .004)], [.0022, .0020, .0030, .0036], 12, "#b9bbbd", METAL, .15, flat=.6)


def can(t, dye="#1f5a3a", crushed=.0): f = noise(7); t.lathe([(0, 0), (.004, .024), (.012, .032), (.104, .032), (.114, .026), (.116, .027), (.114, .024), (.113, 0)], 44, dye, METAL, rough=.3, ruffle=(lambda u, v: 1 - crushed * np.abs(f(u * 6 % 1 * 6, v * 5)) * np.sin(np.pi * v)) if crushed else None, evened=30)
