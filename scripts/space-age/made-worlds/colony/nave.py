# Open Historia — made worlds: the main street of a human colony under glass, on a red desert (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# A picture of what the owner's own colony could look like on foot; nothing of the game. x to the right, y ahead (the street runs along it), z up; he stands at 0, 0. bake.py beside this draws it or works its light out.
# Its look: walls printed out of the world's own red ground, layer on layer, with pale lime round every opening; blue doors, awnings and cloth; bamboo, which grows there quickly; a long vault of glass over all of it, and gardens under it.
import os
import sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../street"))
from clay import *
import importlib.util
_spec = importlib.util.spec_from_file_location("liss_street", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../street/street.py")); L = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(L)   # (Its plants.)

RED, PALE, DEEP, LIME = lin("#b4603c"), lin("#cf8a5e"), lin("#8c4428"), lin("#e9d9bf")
BLUE, INK, OCHRE, CREAM = lin("#27448f"), lin("#1a2a55"), lin("#d99a35"), lin("#efe4cf")
BAMBOO, WOOD, FRAME, IRON = lin("#cda45a"), lin("#8a5a34"), lin("#dcd6ca"), lin("#5a5f66")
WARM = np.array([1., .60, .28]); WATER = -60.
OPEN, LONG = 7.45, 50.          # half the width of the floor that has a picture of its own for its light, and how long it is
X, HIGH, BACK = 5.2, 4.7, 7.6   # where the walls of the street stand; how high its lower storey is; where the walls of the upper one stand
TOP, RISE, BAY = 8.4, 7.4, 6.0  # where the vault begins, how much it rises, how far its ribs stand apart
SUN = (12., 9.)                  # which way (degrees to the right) and how high it stands
LAMPS, STOPS = [], []
L.LEAFY[:] = [lin(h) for h in ("#4c7f34", "#6a9a3c", "#8db04a", "#3c6a30")]


def lamp(at, power, size=.12): LAMPS.append((np.array(at, float), power, size))
def bead(z, one=.115): return np.abs(np.sin(np.pi * z / one)) ** .55


def face(n, to=None, way=None):
    """The sheet made last looks to a point, or a way (else its light would be taken on its back)."""
    q = n.parts[-1]; p = q["p"]; o = np.zeros(3); w = n.world(np.array([to], float), np.zeros((1, 3)))[0] - p if to is not None else np.broadcast_to(n.world(np.zeros((1, 3)), np.array([way], float))[1], p.shape)
    if (unit(w) * q["n"]).sum() < 0: q["n"] = -q["n"]; q["t"] = q["t"][:, ::-1]


def outward(n, mid, inward=False):
    """The sheet made last looks away from a point (or to it)."""
    face(n, mid); q = n.parts[-1]
    if not inward: q["n"] = -q["n"]; q["t"] = q["t"][:, ::-1]


def printed(n, side, x, y0, y1, z0, z1, holes=(), fat=.30, seed=0, step=.15, fine=5, dye=RED, turn=False):
    """A wall laid down by a machine, bead on bead, with thick rounded piers every bay. holes: (middle, foot, width, height to where its round top begins)."""
    one = .115; nz = int((z1 - z0) / one * fine); ny = max(2, int((y1 - y0) / step)); y, z = np.meshgrid(np.linspace(y0, y1, ny + 1), np.linspace(z0, z1, nz + 1), indexing="ij"); g = np.random.default_rng(seed); ph = g.uniform(0, TAU, 6)
    pier = fat * np.clip(np.cos((y % BAY) / BAY * TAU) - .55, 0, 1) ** .6 / .62 * (1 - .45 * (z - z0) / (z1 - z0)); drift = .012 * np.sin(z * 5.1 + ph[0]) + .010 * np.sin(y * 1.7 + z * 2.3 + ph[1])
    out = pier + drift + .026 * bead(z); px = side * (x - out); p = np.stack([px, y, z], -1)
    e = 1e-3; dz = (.026 * (bead(z + e) - bead(z - e))) / (2 * e); dy = np.gradient(pier, axis=0) / ((y1 - y0) / ny); nn = unit(np.stack([np.full_like(y, -side), -dy, -np.clip(dz, -1.6, 1.6) * 1.0], -1)); row = np.floor(z / one)
    shade = .84 + .16 * np.sin(row * 12.9 + ph[2]) * np.sin(row * 3.7 + ph[3]); tone = smooth(-.3, .9, np.sin(z * 1.9 + .35 * np.sin(y * .31) + ph[4])); c = mix(dye, PALE if dye is RED else dye * 1.1, .55 * tone[..., None]) * shade[..., None] * (.40 + .60 * bead(z)[..., None]) * mix(1., .72, smooth(.9, 0, z - z0))[..., None]
    i = np.arange(y.size).reshape(y.shape); keep = np.ones((ny, nz), bool); cy, cz = (y[:-1, :-1] + y[1:, 1:]) / 2, (z[:-1, :-1] + z[1:, 1:]) / 2
    for m, f, w, h in holes: inside = (np.abs(cy - m) < w / 2) & (cz > f - .01) & (cz < f + h + np.sqrt(np.maximum(0, (w / 2) ** 2 - (cy - m) ** 2)) * .92); keep &= ~inside
    a, b, d, q = i[:-1, :-1][keep], i[1:, :-1][keep], i[:-1, 1:][keep], i[1:, 1:][keep]; t = np.concatenate([np.stack([a, b, q], 1), np.stack([a, q, d], 1)]); t = t[:, ::-1] if side > 0 else t
    n.add(p.reshape(-1, 3), nn.reshape(-1, 3), t, c.reshape(-1, 3), CLAY, .85)


def arched(w, h, m=26, k=.92):
    """The line round an opening, from its left foot over the top to its right foot: across, up, and which way is out."""
    a = np.linspace(np.pi, 0, m); r = w / 2; x = np.concatenate([np.full(7, -r), np.cos(a) * r, np.full(7, r)]); z = np.concatenate([np.linspace(0, h, 8)[:-1], h + np.sin(a) * r * k, np.linspace(h, 0, 8)[1:]]); o = np.concatenate([np.tile([-1., 0], (7, 1)), np.stack([np.cos(a), np.sin(a)], 1), np.tile([1., 0], (7, 1))]); return x, z, o


def surround(n, side, x, m, f, w, h, wide=.24, out=.10, deep=.55, dye=LIME):
    """Pale lime round an opening, thick and smooth, and its sides going in."""
    q, z, o = arched(w, h); s = np.array([[-.05, -deep], [-.05, -.02], [-.03, out * .7], [.03, out], [wide - .05, out], [wide, out * .6], [wide + .02, -.16]]); k = len(s) - 1
    def at(u, v): i = u * (len(q) - 1); j = v * k; g = lambda c: np.interp(i, np.arange(len(q)), c); a, b = np.interp(j, np.arange(k + 1), s[:, 0]), np.interp(j, np.arange(k + 1), s[:, 1]); return side * (x - b), m + g(q) + g(o[:, 0]) * a, f + g(z) + g(o[:, 1]) * a
    n.sheet(at, 40, 18, lambda u, v: tuple(c * (1 - .16 * smooth(.12, 0, np.minimum(u, 1 - u))) for c in dye), CLAY, side < 0, .7); face(n, (side * (x - 3.), m, f + h * .5))


def plate(n, side, x, y0, y1, z0, z1, dye, mat=CLAY, k=10, glow=None, rough=.7): n.sheet(lambda u, v: (side * x + 0 * u, mix(y0, y1, u), mix(z0, z1, v)), k, k, dye, mat, side < 0, rough, glow)
def cap(n, x0, x1, y0, y1, z, dye, mat=CLAY, down=False, a=10, b=10, rough=.7): n.sheet(lambda u, v: (mix(x0, x1, u), mix(y0, y1, v), z + 0 * u), a, b, dye, mat, down, rough)


def pendant(n, at, r=.2, drop=1., power=26., dye=BLUE):
    """An enamelled shade on a cord."""
    x, y, z = at; n.tube([[x, y, z + drop], [x, y, z + r * .9]], .008, 4, INK, CLAY); n.lathe([(0, r), (r * .32, r * .86), (r * .62, r * .42), (r * .9, r * .16), (r * 1.0, 0)], 22, dye, CLAY, at, .22, evened=10); n.lathe([(.012, r * .96), (r * .55, r * .42), (r * .8, .01)], 22, CREAM, CLAY, at, .5, evened=6, glow=WARM * 1.2); n.ball((x, y, z + r * .14), r * .26, CREAM, GLOW, 7, glow=WARM * 9)
    if power: lamp((x, y, z - .12), power)


def lantern(n, at, r=.24, power=0.):
    """Woven from bamboo, a light in it."""
    x, y, z = at; prof = lambda v: r * (.42 + .62 * np.sin(np.pi * np.clip(v, .04, .96)) ** .8); n.sheet(lambda u, v: (x + np.cos(u * TAU) * prof(v) * .93, y + np.sin(u * TAU) * prof(v) * .93, z + (v - .5) * r * 2.3), 16, 9, CREAM, GLOW, glow=lambda u, v: tuple(c * (1.15 + 1.05 * np.sin(np.pi * v)) for c in WARM), shut=True)
    for k in range(7): v = (k + .5) / 7; w = np.linspace(0, TAU, 17)[:-1]; n.tube(np.stack([x + np.cos(w) * prof(v), y + np.sin(w) * prof(v), np.full(16, z + (v - .5) * r * 2.3)], -1), .009, 4, BAMBOO * .8, CLAY, .6, shut=True)
    for k in range(10): v = np.linspace(.02, .98, 8); n.tube(np.stack([x + np.cos(k * TAU / 10) * prof(v) * 1.01, y + np.sin(k * TAU / 10) * prof(v) * 1.01, z + (v - .5) * r * 2.3], -1), .008, 4, BAMBOO * .8, CLAY, .6)
    if power: lamp(at, power, .2)


def crate(n, at, size=(.62, .42, .26), turn=0., fill=None, dye=WOOD):
    """Slats, and what grew here in it."""
    a, b, h = size; n.push(at, turn)
    for s in (-1, 1):
        for k in range(3): z = h * (k + .5) / 3; n.box((0, s * b / 2, z), (a, .018, h / 3 * .82), .005, dye * n.r.uniform(.8, 1.2), CLAY, 1, .75); n.box((s * a / 2, 0, z), (.018, b, h / 3 * .82), .005, dye * n.r.uniform(.8, 1.2), CLAY, 1, .75)
    n.box((0, 0, .02), (a, b, .02), .004, dye * .6, CLAY, 1, .8)
    if fill:
        kind, *dyes = fill
        if kind == "round":
            r = .052 if len(dyes) < 3 else .068; nx, ny = int(a / (r * 1.95)), int(b / (r * 1.95))
            for q in range(nx * ny + (nx - 1) * (ny - 1)): up = q >= nx * ny; i, j = (q % nx, q // nx) if not up else ((q - nx * ny) % (nx - 1) + .5, (q - nx * ny) // (nx - 1) + .5); n.ball(((i + .5) / nx * (a - .04) - a / 2 + .02 + n.r.normal(0, .004), (j + .5) / ny * (b - .04) - b / 2 + .02 + n.r.normal(0, .004), h - .03 + up * r * 1.2), r * n.r.uniform(.9, 1.08), lin(dyes[n.r.integers(0, len(dyes))]) * n.r.uniform(.85, 1.1), CLAY, 6, .3, k=(1, 1, .93))
        else:
            for q in range(6): L.broad(n, ((q % 3 - 1) * a * .29, (q // 3 - .5) * b * .46, h - .10), .30, 13, lin(dyes[q % len(dyes)]), 1.3)
    n.pop()


def pot(n, at, r=.24, h=.42, dye=None, plant=None):
    dye = dye if dye is not None else [RED, PALE, LIME, BLUE][n.r.integers(0, 4)]; n.lathe([(0, 0), (0, r * .66), (h * .35, r * .95), (h * .75, r), (h * .92, r * .86), (h, r * .98), (h, r * .84), (h * .86, r * .74), (h * .86, 0)], 22, dye, CLAY, at, .5, evened=18)
    if plant == "broad": L.broad(n, (at[0], at[1], at[2] + h * .8), r * 3.6, 12)
    elif plant == "bush": L.mound(n, (at[0], at[1], at[2] + h * .95), r * 1.5, r * 1.6, 130, .085, .03)


def stool(n, at): n.lathe([(0, 0), (0, .15), (.02, .16), (.40, .135), (.44, .17), (.46, .17), (.47, 0)], 16, BAMBOO, CLAY, at, .55, evened=10)
def table(n, at, r=.42, dye=BLUE):
    x, y, z = at; n.lathe([(.70, 0), (.70, r - .02), (.715, r), (.735, r), (.745, r - .02), (.745, 0)], 28, dye, CLAY, at, .3); n.tube([[x, y, z], [x, y, z + .7]], .03, 8, IRON, STEEL); n.lathe([(0, .22), (.02, .2), (.03, 0)], 18, IRON, STEEL, at, .4)
    for k in range(3): a = k * 2.1 + x; q = np.array([x + np.cos(a) * r * .5, y + np.sin(a) * r * .5, z + .745]); n.lathe([(0, 0), (0, .035), (.07, .042), (.075, .038), (.01, .03), (.01, 0)], 12, [CREAM, BLUE, OCHRE][k], CLAY, q, .3)
    for k in range(3): a = k * 2.1 + .8 + y; stool(n, (x + np.cos(a) * (r + .32), y + np.sin(a) * (r + .32), z))


def tree(n, at, high=3.6, r=1.15, fruit="#f08a1c", many=11, leaves=150):
    """An orange tree: a bent stem, round crowns of leaves, fruit."""
    x, y, z = at; g = n.r; lean = g.uniform(-.25, .25, 2); stem = lambda k: np.array([x + lean[0] * k ** 1.5 + .05 * np.sin(k * 5), y + lean[1] * k ** 1.5, z + (high - r) * k]); k = np.linspace(0, 1, 9); n.tube([stem(q) for q in k], .085 * (1 - .45 * k), 9, lin("#6b4a34"), CLAY, .85); top = stem(1.)
    for q in range(many):
        a, e = q * 2.4, g.uniform(-.25, .95); d = np.array([np.cos(a) * np.sqrt(1 - e * e), np.sin(a) * np.sqrt(1 - e * e), e]) * r * g.uniform(.55, .8); c = top + d + [0, 0, r * .3]; n.tube([stem(.82), mix(stem(.95), c, .55) - [0, 0, .06], c], [.04, .025, .01], 5, lin("#6b4a34"), CLAY, .85); L.mound(n, c, r * .50, r * .42, leaves, .115, 0., -.7)
        for _ in range(3 if fruit else 0): w = g.normal(0, 1, 3); w[2] = -abs(w[2]) * .6; n.ball(c + unit(w) * r * .44, .052, lin(fruit) * g.uniform(.9, 1.1), CLAY, 6, .35)


def bed(n, at, long, wide=1.2, high=.46, seat=True):
    """A raised bed out of the same red print, a board to sit on along its edge."""
    x, y = at; r = wide / 2; h = long / 2 - r; a = np.linspace(0, np.pi, 17); line = np.concatenate([np.stack([np.cos(a) * r, np.sin(a) * r + h], 1), np.stack([-np.cos(a) * r, -np.sin(a) * r - h], 1)]); line = np.vstack([line, line[:1]]); far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]); per = lambda u: (np.interp(u * far[-1], far, line[:, 0]), np.interp(u * far[-1], far, line[:, 1]))
    nz = int(high / .115 * 5); mid = (x, y, high / 2); n.sheet(lambda u, v: (x + per(u)[0] * (1 + .03 * bead(v * high) / r), y + per(u)[1] * (1 + .03 * bead(v * high) / long * 2), v * high), 96, nz, lambda u, v: tuple(c * (.42 + .58 * bead(v * high)) for c in RED), CLAY, False, .85, shut=True); outward(n, mid)
    for k, (a, b) in enumerate(((1.06, high), (1.06, high + .05), (.70, high + .05), (.70, high - .06))):
        if k: n.sheet(lambda u, v, a0=last[0], b0=last[1]: (x + per(u)[0] * mix(a0, a, v), y + per(u)[1] * mix(a0, a, v) * (1 if k != 1 else 1), mix(b0, b, v)), 96, 2, BAMBOO * 1.05, CLAY, False, .5, shut=True); face(n, way=(0, 0, 1)) if k == 2 else outward(n, mid, k == 3)
        last = (a, b)
    n.sheet(lambda u, v: (x + per(u)[0] * .71 * v, y + per(u)[1] * .71 * v, high - .05 + .05 * (1 - v)), 60, 5, lin("#3a261c"), CLAY, False, .95, shut=True); face(n, way=(0, 0, 1))
    if seat: STOPS.append([x, -y, r, 0, 1.])


def rail(n, side, x, y0, y1, z, high=1.0):
    """Bamboo: two long canes, and thin ones upright, a few crossed."""
    for h, r in ((high, .034), (.12, .026)): n.tube([[side * x, y, z + h + .006 * np.sin(y * 3)] for y in np.linspace(y0, y1, int((y1 - y0) / .8) + 2)], r, 7, BAMBOO, CLAY, .4)
    for y in np.arange(y0 + .06, y1, .125): n.tube([[side * x, y, z + .10], [side * x, y + .01, z + high]], .0125, 5, BAMBOO * n.r.uniform(.75, 1.15), CLAY, .5)
    for y in np.arange(y0, y1 + .1, BAY / 2): n.tube([[side * x, y, z - .05], [side * x, y, z + high + .09]], .042, 8, BAMBOO * .85, CLAY, .4)


def awning(n, side, y, wide, z=2.95, out=1.55, dye=BLUE, stripes=True):
    """Cloth on two poles, drawn tight, its edge cut in waves."""
    x0 = X - .30; f = lambda u, v: (side * (x0 - out * v), y + (u - .5) * wide, z - .52 * v - .07 * np.sin(np.pi * v) + .02 * np.sin(u * 21) * v); hue = (lambda u, v: tuple(np.where((np.floor(u * 11) % 2 == 0), a, b) for a, b in zip(dye, CREAM))) if stripes else dye
    n.sheet(f, 66, 8, hue, CLAY, side > 0, .8, sway=lambda u, v: v * .12); face(n, way=(0, 0, 1)); n.sheet(lambda u, v: (f(u, v)[0], f(u, v)[1], f(u, v)[2] - .012), 66, 8, hue, CLAY, side < 0, .8, sway=lambda u, v: v * .12); face(n, way=(0, 0, -1))
    n.sheet(lambda u, v: (side * (x0 - out), y + (u - .5) * wide, z - .52 + .02 * np.sin(u * 21) - v * (.13 + .06 * np.abs(np.sin(np.pi * u * 11)))), 66, 3, hue, CLAY, side < 0, .8, sway=.14); face(n, way=(-side, 0, 0))
    for s in (-1, 1): n.tube([[side * (x0 - out), y + s * wide * .49, 0], [side * (x0 - out), y + s * wide * .49, z - .50]], .028, 7, BAMBOO, CLAY, .4)


def shelves(n, side, x, y, wide, rows=(.55, 1.05, 1.55, 2.05), what="jars"):
    for h in rows:
        n.box((side * x, y, h), (.34, wide, .035), .008, WOOD, CLAY, 1, .6); k = 0; a = -wide / 2 + .12
        while a < wide / 2 - .1:
            w = n.r.uniform(.055, .10); c = [LIME, BLUE, RED, OCHRE, lin("#5f8a5a"), CREAM][n.r.integers(0, 6)] * n.r.uniform(.8, 1.1); t = n.r.uniform(.14, .32)
            if what == "books" or (what == "jars" and n.r.uniform() < .25): n.box((side * x, y + a, h + .02 + t / 2), (.22, w * .7, t), .006, c, CLAY, 1, .7); a += w * .8
            elif what == "green": L.mound(n, (side * x, y + a + .05, h + .10), .13, .15, 60, .07, 0.); a += .24
            else: n.lathe([(0, 0), (0, w), (t * .6, w * 1.05), (t * .8, w * .5), (t, w * .55), (t, 0)], 12, c, CLAY, (side * x, y + a, h + .02), .35); a += w * 2.3


def room(n, side, y, wide, sort, power=13.):
    """What one sees behind an open arch: a plastered room and somebody's work."""
    a, b, d, h = y - wide / 2 - .35, y + wide / 2 + .35, X + 3.5, 3.5; wall = [LIME, lin("#c98f5f"), lin("#7f9a94"), lin("#d8b27a")][int(abs(y) / BAY) % 4] * .8
    n.sheet(lambda u, v: (side * d + 0 * u, mix(a, b, u), h * v), 24, 18, wall, CLAY, side < 0, .8); face(n, (side * (X + 1), y, 1.7))
    for e, f in ((a, side < 0), (b, side > 0)): n.sheet(lambda u, v: (side * mix(X + .2, d, u), e + 0 * u, h * v), 16, 16, wall, CLAY, f, .8); face(n, (side * (X + 1), y, 1.7))
    n.sheet(lambda u, v: (side * mix(X + .45, d, u), mix(a, b, v), h + 0 * u), 14, 18, WOOD * .8, CLAY, side < 0, .8); face(n, (side * (X + 1), y, 1.7))
    n.push((side * (X + 1.75), b - .22, 0), np.pi / 2); shelves(n, 1, 0, 0, 2.7, what={"seeds": "green", "work": "books"}.get(sort, "jars")); n.pop()
    for q in np.arange(a + .3, b, .55): n.box((side * (X + 2.0), q, h - .09), (3.0, .11, .15), .02, WOOD, CLAY, 1, .7)
    if sort == "store":
        shelves(n, side, d - .22, y, wide * .95, what="jars"); n.box((side * (X + 1.0), y, .48), (.62, wide * .74, .96), .03, BLUE, CLAY, 2, .55); n.box((side * (X + 1.0), y, .985), (.74, wide * .80, .05), .015, BAMBOO, CLAY, 2, .4); [n.lathe([(0, 0), (0, .1), (.2, .11), (.28, .05), (.33, .06), (.33, 0)], 14, [LIME, OCHRE, RED][k % 3], CLAY, (side * (X + .95), y - .7 + k * .42, 1.01), .4) for k in range(4)]
    elif sort == "canteen":
        shelves(n, side, d - .22, y - wide * .2, wide * .5, (1.3, 1.75, 2.2)); n.box((side * (X + 1.2), y, .52), (.6, wide * .84, 1.04), .03, RED, CLAY, 2, .6); n.box((side * (X + 1.2), y, 1.06), (.78, wide * .9, .06), .02, CREAM, CLAY, 2, .3); n.lathe([(0, 0), (0, .24), (.06, .25), (.36, .25), (.38, .22), (.38, 0)], 22, lin("#c8ccd0"), STEEL, (side * (X + 1.2), y + .75, 1.09), .3); n.lathe([(0, 0), (0, .19), (.28, .2), (.30, 0)], 22, lin("#b06a3a"), GOLD, (side * (X + 1.2), y + .22, 1.09), .3)
        for k in range(6): n.lathe([(0, 0), (.0, .05), (.05, .10), (.055, .095), (.01, .045), (.01, 0)], 14, [CREAM, BLUE][k % 2], CLAY, (side * (X + 1.06), y - .95 + k * .19, 1.09), .3)
    elif sort == "seeds":
        for q in (-1, 1): shelves(n, side, d - .22 - (q > 0) * .0, y + q * wide * .26, wide * .44, (.35, .95, 1.55, 2.15), "green"); [n.box((side * (d - .3), y + q * wide * .26, z), (.05, wide * .42, .03), .008, CREAM, GLOW, 1, glow=np.array([1., .72, .86]) * 5) for z in (.90, 1.50, 2.10)]
        n.box((side * (X + 1.1), y, .45), (.7, wide * .6, .9), .03, LIME, CLAY, 2, .6); [pot(n, (side * (X + 1.05), y - .7 + k * .45, .9), .12, .2, plant="broad" if k % 2 else "bush") for k in range(4)]
    else:   # a workshop
        n.box((side * (X + 2.2), y, .86), (.8, wide * .8, .09), .02, WOOD, CLAY, 2, .6); [n.box((side * (X + 2.2 + s * .3), y + q * wide * .34, .42), (.09, .09, .84), .01, WOOD * .8, CLAY, 1, .7) for s in (-1, 1) for q in (-1, 1)]; n.box((side * (d - .06), y, 1.9), (.05, wide * .8, 1.1), .02, BLUE, CLAY, 1, .7)
        for k in range(9): q = y - wide * .34 + k * wide * .085; l = n.r.uniform(.25, .6); n.tube([[side * (d - .12), q, 2.3], [side * (d - .12), q, 2.3 - l]], .014, 5, [IRON, WOOD, OCHRE][k % 3], CLAY, .4); n.box((side * (d - .12), q, 2.3 - l), (.04, .07, .12), .01, IRON, STEEL, 1, .4)
        w = np.linspace(0, TAU, 29)[:-1]; [n.tube(np.stack([np.full(28, side * (X + 2.05)), y - .5 + z + np.cos(w) * .33, 1.26 + np.sin(w) * .33], -1), .018, 6, INK, CLAY, .5, shut=True) for z in (0, .95)]
    for q in (-.27, .27): pendant(n, (side * (X + 1.25), y + q * wide, 2.35), .21, 1.0, power, [BLUE, OCHRE, LIME][int(y) % 3])


def window(n, side, x, m, f, w, h, lit=1.):
    """Glazed, in a blue frame, somebody's lamp behind it."""
    surround(n, side, x, m, f, w, h, .16, .08, .42); k = .30; q, z, o = arched(w, h, 16); n.tube(np.stack([np.full(len(q), side * (x + k)), m + q * .96, f + z * .98], -1), .045, 6, BLUE, CLAY, .4); n.tube([[side * (x + k), m, f], [side * (x + k), m, f + h + w / 2 * .92]], .028, 6, BLUE, CLAY, .4); n.tube([[side * (x + k), m - w / 2, f + h], [side * (x + k), m + w / 2, f + h]], .028, 6, BLUE, CLAY, .4); n.box((side * (x - .06), m, f - .05), (.36, w + .3, .08), .03, LIME, CLAY, 2, .6)
    n.sheet(lambda u, v: (side * (x + .34) + 0 * u, m + (u - .5) * w, f + v * (h + w / 2)), 8, 10, lin("#ffdcae"), GLOW, side < 0, glow=lambda u, v: tuple(c * lit * (.35 + .9 * np.exp(-((u - .45) ** 2 + (v - .62) ** 2) * 7)) for c in WARM))
    for s in (-1, 1):   # shutters of bamboo, folded back
        for j in range(7): n.tube([[side * (x - .10), m + s * (w / 2 + .22 + j * .055), f + .02], [side * (x - .10), m + s * (w / 2 + .22 + j * .055), f + h + .15]], .024, 5, BAMBOO * n.r.uniform(.8, 1.1), CLAY, .5)


def bicycle(n, at, turn=0., dye=OCHRE):
    n.push(at, turn, 1., .12); w = np.linspace(0, TAU, 33)[:-1]
    for y in (-.52, .52): n.tube(np.stack([0 * w, y + np.cos(w) * .34, .34 + np.sin(w) * .34], -1), .018, 6, INK, CLAY, .5, shut=True); [n.tube([[0, y, .34], [0, y + np.cos(a) * .33, .34 + np.sin(a) * .33]], .003, 3, FRAME, STEEL) for a in np.linspace(0, TAU, 13)[:-1]]
    for a, b in (((0, -.52, .34), (0, -.18, .80)), ((0, -.52, .34), (0, -.05, .30)), ((0, -.05, .30), (0, -.20, .92)), ((0, -.05, .30), (0, .36, .82)), ((0, -.18, .80), (0, .36, .84)), ((0, .52, .34), (0, .34, .98))): n.tube([a, b], .018, 7, dye, CLAY, .25)
    n.tube([[-.27, .30, 1.0], [0, .34, .98], [.27, .30, 1.0]], .013, 6, IRON, STEEL); n.box((0, -.22, .94), (.13, .26, .05), .024, INK, CLAY, 2, .5); n.push((0, .66, .62)); crate(n, (0, 0, 0), (.40, .32, .24), 0, ("leaf", "#6fa03c", "#8dbb4a")); n.pop(); n.pop()


def vault(n, y0, y1):
    """Ribs of pale painted steel, long bars, and glass between; at its feet a gutter with a line of light."""
    prof = lambda s: (BACK * 1.10 * -np.cos(np.pi * s) , TOP + RISE * np.sin(np.pi * s) ** .92); s = np.linspace(0, 1, 49)
    for y in np.arange(y0, y1 + .1, BAY):
        x, z = prof(s); n.tube(np.stack([x, np.full(49, y), z], -1), .15, 8, FRAME, CLAY, .4); x2, z2 = prof(np.linspace(.04, .96, 45)); n.tube(np.stack([x2 * .945, np.full(45, y), z2 - .42 * np.sin(np.linspace(.04, .96, 45) * np.pi) - .02], -1), .055, 6, FRAME, CLAY, .4)
        for q in np.linspace(.08, .92, 22): a, b = prof(q), prof(q + .019); n.tube([[a[0], y, a[1]], [b[0] * .945, y, b[1] - .42 * np.sin(np.pi * (q + .019))]], .02, 4, FRAME, CLAY, .4)
    for q in np.linspace(.0, 1, 15): x, z = prof(np.array(q)); n.tube([[float(x), y, float(z)] for y in np.arange(y0, y1 + .1, BAY / 2)], .055 if .02 < q < .98 else .16, 6, FRAME, CLAY, .4)
    for y in np.arange(y0, y1, BAY): n.sheet(lambda u, v: (prof(u)[0] * 1.004, mix(y, y + BAY, v), prof(u)[1] * 1.004), 40, 2, "#e8f4f4", GLASS)


def end(n, y):
    """The street ends in a wall of glass: the desert beyond it."""
    f = lambda x: TOP + RISE * np.maximum(0, 1 - (x / (BACK * 1.10)) ** 2) ** .46
    for x in np.linspace(-BACK, BACK, 9): n.tube([[x, y, 0], [x, y, float(f(np.array(x)))]], .075 if abs(x) > .1 else .10, 6, FRAME, CLAY, .4)
    for z in (1.05, 4.6, 8.4, 12.): w = BACK * (1 if z < TOP else np.sqrt(max(0, 1 - ((z - TOP) / RISE) ** 2.1))); n.tube([[-w, y, z], [w, y, z]], .06, 6, FRAME, CLAY, .4)
    n.sheet(lambda u, v: (mix(-BACK, BACK, u), y + 0 * u, v * f(mix(-BACK, BACK, u))), 8, 2, "#e8f4f4", GLASS); n.box((0, y, .5), (BACK * 2, .5, 1.0), .12, RED, CLAY, 3, .85, even=.5); n.box((0, y, 1.03), (BACK * 2, .62, .07), .03, LIME, CLAY, 2, .6, even=.5)


def cloth(n, y, x0, x1, z0, z1, sag, wide, dye, dye2=None):
    f = lambda u, v: (mix(x0, x1, u), y + (v - .5) * wide + .10 * np.sin(u * 9 + y), mix(z0, z1, u) - sag * 4 * u * (1 - u) + .05 * np.sin(v * 6 + u * 14)); hue = dye if dye2 is None else (lambda u, v: tuple(np.where(np.abs(v - .5) > .32, a, b) for a, b in zip(dye2, dye)))
    for k in (0, 1): n.sheet(lambda u, v: (f(u, v)[0], f(u, v)[1], f(u, v)[2] - .012 * k), 46, 10, hue, CLAY, not k, .85, sway=lambda u, v: .35 * np.sin(np.pi * u), glow=lambda u, v: tuple(np.asarray(c) * .16 * g for c, g in zip(dye, (1.1, .72, .5)))); face(n, way=(0, 0, 1 - 2 * k))


def rocket(n, at, high=34., k=1.):
    """The ship that brought them: steel, standing on its legs."""
    r = high * .10; n.lathe([(high * .10, r * .86), (high * .12, r), (high * .62, r), (high * .78, r * .86), (high * .90, r * .52), (high * .97, r * .2), (high, 0)], 40, lin("#c9c6c2"), STEEL, at, .32, evened=40); n.lathe([(high * .10, 0), (high * .10, r * .86)], 40, INK, CLAY, at, .6); [n.lathe([(high * h, r * 1.012), (high * (h + .012), r * 1.012)], 40, IRON, STEEL, at, .4) for h in (.25, .40, .55)]
    for a in np.linspace(0, TAU, 5)[:-1] + .5: c, s = np.cos(a), np.sin(a); x, y, z = at; n.tube([[x + c * r * .9, y + s * r * .9, z + high * .22], [x + c * r * 1.9, y + s * r * 1.9, z]], .28, 6, IRON, STEEL); n.lathe([(0, .9), (.25, .8), (.3, 0)], 12, IRON, STEEL, (x + c * r * 1.9, y + s * r * 1.9, z), .4)


def glasshouse(n, at, long, wide=13., high=6., turn=0.):
    """Another vault out in the open, green inside and lit."""
    n.push((*at, 0), turn); f = lambda u: (-np.cos(np.pi * u) * wide / 2, high * np.sin(np.pi * u) ** .8 + .6); n.box((0, 0, .4), (wide + .8, long + .8, .9), .2, RED, CLAY, 2, .85)
    for y in np.linspace(-long / 2, long / 2, int(long / 4) + 1): x, z = f(np.linspace(0, 1, 19)); n.tube(np.stack([x, np.full(19, y), z], -1), .13, 5, FRAME, CLAY, .4)
    for q in np.linspace(.1, .9, 7): x, z = f(np.array(q)); n.tube([[float(x), -long / 2, float(z)], [float(x), long / 2, float(z)]], .06, 5, FRAME, CLAY, .4)
    n.sheet(lambda u, v: (f(u)[0], (v - .5) * long, f(u)[1]), 24, 2, "#e8f4f4", GLASS)
    for k in range(int(long * 1.4)): L.mound(n, (n.r.uniform(-wide * .4, wide * .4), n.r.uniform(-long / 2, long / 2), .9), n.r.uniform(.8, 1.5), n.r.uniform(1., 2.6), 34, .62, 0.)
    n.sheet(lambda u, v: ((u - .5) * wide * .5, (v - .5) * long, high * .72 + 0 * u), 2, 12, CREAM, GLOW, True, glow=np.array([1., .74, .62]) * 2.2); n.pop()


def street(quick=False, alone=True):
    """alone: with what is seen of the world round it, for its own picture; else only the street (town.py builds round it)."""
    n = Net(7); LAMPS.clear(); STOPS.clear(); END = LONG - 2; Y0 = -12.
    n.sheet(lambda u, v: (mix(-7.5, OPEN + .05, u), mix(-9., LONG, v), 0 * u), 26, 160, lin("#8b8b8a"), STONE, False, .2, uv=lambda u, v: (mix(-7.5, OPEN + .05, u), mix(-9., LONG, v)))
    # Burnt tiles, each a hair otherwise, a pale row along both sides and down the middle.
    for y0, y1, z, m in ((-9. if alone else -12.4, 15., 0, 4), (15., END, 1, 3)):
        n.zone = z; e = .40; ix, iy = np.meshgrid(np.arange(-14, 14), np.arange(int(y0 / e), int(y1 / e)), indexing="ij"); ix, iy = ix.ravel(), iy.ravel(); g = n.r; k = np.array([0, .05, .95, 1.]) if m == 4 else np.array([.0, .5, 1.]); a, b = np.meshgrid(k, k, indexing="ij"); a, b = a.ravel(), b.ravel(); rim = ((a < .01) | (a > .99) | (b < .01) | (b > .99)); shift = .5 * (iy % 2)
        px = (ix[:, None] + shift[:, None] + .012 + a[None] * .976) * e; py = (iy[:, None] + .012 + b[None] * .976) * e; tilt = g.normal(0, .0035, (len(ix), 2)); pz = .012 - .004 * rim[None] * (m == 4) + 0 * px; nn = np.stack([np.broadcast_to(tilt[:, :1], px.shape), np.broadcast_to(tilt[:, 1:], px.shape), np.ones_like(px)], -1)
        pale = (np.abs(ix + shift) > 11.4) | (np.abs(ix + shift + .5) < .8) & (iy % 6 < 1); base = np.where(pale[:, None], CREAM * .8, mix(lin("#a8593a"), lin("#c57f56"), g.uniform(0, 1, (len(ix), 1)) ** 1.5)) * g.uniform(.82, 1.08, (len(ix), 1)); q = len(k); c = np.array([[i * q + j, (i + 1) * q + j, (i + 1) * q + j + 1, i * q + j, (i + 1) * q + j + 1, i * q + j + 1] for i in range(q - 1) for j in range(q - 1)]).reshape(-1, 3); t = (c[None] + np.arange(len(ix))[:, None, None] * q * q).reshape(-1, 3)
        n.add(np.stack([px, py, pz], -1).reshape(-1, 3), unit(nn).reshape(-1, 3), t, np.repeat(base[:, None], q * q, 1).reshape(-1, 3) * mix(1., .6, (np.tile(rim, len(ix)) * (m == 4))[:, None]), CLAY, .34); cap(n, -5.8, 5.8, y0, y1, .006, lin("#4d3428"), CLAY, False, 40, int((y1 - y0) / .3), .9)
    if not alone: n.zone = 0; [cap(n, side * (X + .25), side * (X + 3.6), Y0, END, .004, lin("#9a7350"), CLAY, side < 0, 14, 200, .8) for side in (-1, 1)]   # (The floors behind the arches.)
    bays = [y for y in np.arange(Y0, END - 1, BAY)]; sorts = {-1: ["work", "store", "canteen", "seeds"], 1: ["seeds", "canteen", "work", "store"]}
    for side in (-1, 1):
        n.zone = 0; wides = [3.7 if k % 3 != 2 else 3.0 for k in range(len(bays))]; low = [(y + BAY / 2, 0, w, 1.75 if w > 3.2 else 2.0) for y, w in zip(bays, wides)]; ups = [(y + BAY / 2 + o, HIGH + 1.15, 1.05, 1.05) for y in bays for o in (-1.25, 1.25)]
        for k in range(0, len(bays), 3):
            n.zone = 0 if bays[k] < 14 else 1; y0, y1 = bays[k] - .04, min(bays[k] + 3 * BAY, END) + .04; near = y0 < 20
            printed(n, side, X, y0, y1, 0, HIGH, low[k:k + 3], .34, 9 * (side > 0), .15 if near else .24, 5 if near else 4); printed(n, side, BACK, y0, y1, HIGH, TOP + .3, ups[2 * k:2 * k + 6], .26, 40 + 9 * (side > 0), .16 if near else .3, 5 if near else 4)
        for k, y in enumerate(bays):
            m = y + BAY / 2; n.zone = 0 if y < 14 else 1; _, f, w, h = low[k]; surround(n, side, X, m, f, w, h); sort = sorts[side][k % 4]; room(n, side, m, w, sort)
            for q in ups[2 * k:2 * k + 2]: window(n, side, BACK, *q, lit=n.r.choice([.5, 1., 1.5]))
        n.zone = 0
        # The terrace on the lower storey: its edge in lime, a rail, and gardens that hang over it.
        for a, b in ((Y0, 18.), (18., END)):
            n.zone = 0 if a < 14 else 1; m = int((b - a) / .3); cap(n, side * (X - .30), side * BACK, a, b, HIGH + .02, PALE * .9, CLAY, side < 0, 6, m); lip = np.array([[.20, -.30], [-.14, -.30], [-.30, -.22], [-.34, -.04], [-.28, .10], [-.10, .13], [.10, .03]]); n.sheet(lambda u, v: (side * (X - .14 + np.interp(v * 6, range(7), lip[:, 0])), mix(a, b, u), HIGH + np.interp(v * 6, range(7), lip[:, 1])), m, 12, LIME, CLAY, side < 0, .65); face(n, way=(-side, 0, .1)); rail(n, side, X - .06, a, b, HIGH + .1)
        for y in np.arange(Y0 + 1, END - 1, 1.15):
            n.zone = 0 if y < 14 else 1; near = y < 18
            if n.r.uniform() < .66: L.mound(n, (side * (X + .30), y, HIGH + .42), .55, n.r.uniform(.4, .85), 130 if near else 46, .13 if near else .23, .16 if n.r.uniform() < .3 else 0.); pot(n, (side * (X + .3), y, HIGH), .28, .42)
            if n.r.uniform() < .42: L.vines(n, [(side * (X - .42), y + d, HIGH + .12) for d in np.linspace(-.35, .35, 6 if near else 3)], n.r.uniform(.6, 1.5), 1. if near else .5, .03, .085 if near else .17)
        for y in np.arange(Y0 + 4, END - 3, 9.): n.zone = 0 if y < 14 else 1; tree(n, (side * (X + 1.35), y + (side > 0) * 4, HIGH), 2.5, .8, "#e8c22a", 8, 90 if y < 20 else 40)
    # Awnings over some of the arches, and what stands before them.
    for side, k, dye, st in ((-1, 2, BLUE, True), (1, 3, OCHRE, False), (-1, 4, OCHRE, True), (1, 5, BLUE, False), (1, 7, BLUE, True), (-1, 8, BLUE, False), (-1, 9, OCHRE, True)): n.zone = 0 if bays[k] < 14 else 1; awning(n, side, bays[k] + BAY / 2, 4.3, dye=dye, stripes=st)
    n.zone = 0; G = [("round", "#d8361f", "#e2502a"), ("leaf", "#6fa03c", "#8dbb4a"), ("round", "#f08a1c", "#f5a030", "#ec7a12"), ("round", "#7a2f5a", "#5f2448"), ("leaf", "#b8c85a", "#7aa040"), ("round", "#e8c22a", "#f0d04a"), ("round", "#7fb52e", "#a8cf3c")]
    # The market at the second arch on the left: steps of crates.
    for r in range(3):
        for q in range(5): crate(n, (-X + .62 + (2 - r) * .46, 1.05 + q * .70, .16 + r * .27), (.44, .64, .22), 0, G[(q * 2 + r * 3) % 7])
        n.box((-X + .62 + (2 - r) * .46, 2.45, (.16 + r * .27) / 2), (.48, 3.6, .15 + r * .27), .02, WOOD * .7, CLAY, 1, .8)
    for q in range(3): pot(n, (-X + 2.05, 4.9 + q * .55, 0), .24 - .03 * q, .44 - .05 * q, plant=["broad", "bush", "broad"][q])
    crate(n, (-X + 2.1, .1, 0), (.62, .46, .3), .3, G[5]); crate(n, (-X + 2.05, .1, .31), (.58, .42, .26), .12, G[2])
    # Tables at the canteen on the right, pots by every pier, bicycles, benches; and beds with orange trees along the middle, on both sides of the view.
    for at in ((3.55, 7.6), (3.25, 10.3), (3.6, 13.)): table(n, (*at, 0), dye=[BLUE, OCHRE, LIME][int(at[1]) % 3])
    for y in (25.4, 43.6): n.zone = 1; table(n, ((3.3 if y > 40 else -3.4), y, 0), dye=[BLUE, OCHRE, LIME][int(y) % 3])
    for k, y in enumerate(bays):
        for side in (-1, 1):
            n.zone = 0 if y < 14 else 1
            if n.r.uniform() < .8: q = n.r.uniform(.2, .32); pot(n, (side * (X - .72), y + .1, 0), q, q * 1.7, plant=["broad", "bush"][k % 2])
            if n.r.uniform() < .5: pot(n, (side * (X - .80), y + .62, 0), .17, .3, plant="bush")
    n.zone = 0; bicycle(n, (4.25, 3.3, 0), .15); n.zone = 1; bicycle(n, (-4.1, 19.6, 0), -.1, BLUE)
    for x, y, l in ((-2.6, 13.4, 4.8), (2.55, 20.6, 4.8), (-2.9, 29.5, 4.8), (2.9, 37.5, 4.8)):
        n.zone = 0 if y < 14 else 1; near = y < 21; bed(n, (x, y), l); tree(n, (x, y - 1.2, .4), n.r.uniform(3.3, 3.9), 1.15, leaves=170 if near else 70); tree(n, (x, y + 1.35, .4), n.r.uniform(3., 3.7), 1.05, leaves=170 if near else 70); [L.mound(n, (x + n.r.uniform(-.2, .2), y - l / 2 + .5 + q * (l - 1) / 6, .42), .32, n.r.uniform(.2, .42), 90 if near else 34, .10 if near else .18, .14) for q in range(7)]
    # Light on wires over the street, and long cloths under the glass that take the edge off the sun.
    for k, y in enumerate(np.arange(3., 34., 6.)):
        n.zone = 0 if y < 14 else 1; x = np.linspace(-X + .3, X - .3, 15); w = lambda x: 5.55 - .55 * (1 - (x / X) ** 2); n.tube(np.stack([x, np.full(15, y), w(x)], -1), .009, 4, INK, CLAY)
        for q in np.linspace(-3.6, 3.6, 5): lantern(n, (q, y, float(w(q)) - .36), .21 + .05 * (int(q * 7 + k) % 2), 14. if y < 40 else 20.)
    for k, y in enumerate(np.arange(6., 31., 6.)): n.zone = 0 if y < 14 else 1; s = 1 if k % 2 else -1; cloth(n, y + .2, -BACK + .4, BACK - .4, 9.0 + .8 * s, 9.0 - .8 * s, 1.0, 1.75, [BLUE, CREAM, OCHRE, CREAM][k % 4], [CREAM, BLUE, None, OCHRE][k % 4])
    n.zone = 1; vault(n, Y0, END); end(n, END)
    if not alone: return n
    # Behind him the street is shut, so that no sky comes in from there.
    n.sheet(lambda u, v: (mix(-9, 9, u), Y0 + 0 * u, 16 * v), 20, 20, PALE, CLAY, True, .8); face(n, way=(0, 1, 0))
    # Outside: glasshouses, the ship on its field, low round houses of the first years.
    n.zone = 2; rocket(n, (5., 176., 0), 36.); w = np.linspace(0, TAU, 49); n.sheet(lambda u, v: (5 + np.cos(u * TAU) * 22 * v, 176 + np.sin(u * TAU) * 26 * v, .25 + 0 * u), 48, 4, lin("#6a5044"), CLAY, False, .9, shut=True); [n.ball((5 + np.cos(a) * 21, 176 + np.sin(a) * 21, .6), .45, CREAM, GLOW, 6, glow=WARM * 14) for a in w[::4]]
    glasshouse(n, (-34., 112.), 58., turn=.10); glasshouse(n, (-52., 150.), 58., turn=.10); glasshouse(n, (52., 150.), 48., turn=-.12)
    for x, y, r in ((-9., 122., 6.), (-20., 138., 5.), (17., 118., 5.5), (36, 150, 6.)):
        n.sheet(lambda u, v: (x + np.cos(u * TAU) * r * np.cos(v * np.pi / 2) ** .8, y + np.sin(u * TAU) * r * np.cos(v * np.pi / 2) ** .8, r * .85 * np.sin(v * np.pi / 2)), 40, 60, lambda u, v: tuple(c * (.55 + .45 * bead(v * 12, 1.)) for c in RED), CLAY, False, .85, shut=True); outward(n, (x, y, 0)); n.ball((x + r * .2, y - r * .93, 1.6), 1.1, CREAM, GLOW, 7, glow=WARM * 5)
    return n


if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), f"{time.time() - t:.1f} s"); [print("zone", z, "points", int((j["zone"] == z).sum())) for z in range(3)]
