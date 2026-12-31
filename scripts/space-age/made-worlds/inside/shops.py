# Open Historia — made worlds: the shops along the streets of the Liss one looks into and doesn't enter (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Units as in liss.py: 10 wide, glass at z 1.8, 8.4 deep. Their doors are shut. Which stand where: worlds/liss-city.js. Lighter than those one walks into: what lies far back has few points.
# Four kinds of front (`facade`): "wide" one bow over all of it, "arches" three of one size, "round" a window like a full moon beside the door, "pair" a wide window and a door.
import numpy as np
import arms as A
import parts as P
from art import place
from clay import TURN, blend, lin, luck

GOLD, BRONZE, PEARL, GREEN, DARK, TEAL = P.GOLD, P.BRONZE, P.PEARL, P.GREEN, P.DARK, P.TEAL
NIGHT, STONE, LIT, WARM = A.NIGHT, A.STONE, "#a8f4ec", "#ffe2b0"
X, Z0, Z1, SPRING, TOP = 4.62, 1.8, 10.2, 3.0, 3.98
arc = P.arc


def L():
    import liss
    return liss


def bow(t, w, h, r, y0):
    a = np.clip((t - .3) / .4, 0, 1) * np.pi; up = h - r; return np.where(t < .3, -w, np.where(t > .7, w, -np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .8 * w)), np.where(t < .3, y0 + (up - y0) * t / .3, np.where(t > .7, y0 + (up - y0) * (1 - t) / .3, up + r * np.sin(a) ** .8))


def facade(k, form, dye=PEARL, mat="pearl", base=GREEN, glow="#fff0dc", sign=0, band="#0e2529"):
    """`form`: which holes there are: [x, half as wide, high, how high its bow, from y] and each hole's own field of wall, from x to x. A door goes down to the ground."""
    k.part = "front"; zf = Z0; moon = None
    holes = dict(wide=[(0, 4.45, 3.74, 1.25, .0, -5, 5)], arches=[(-3.32, 1.38, 3.62, 1.15, .52, -5, -1.66), (0, 1.38, 3.62, 1.15, .0, -1.66, 1.66), (3.32, 1.38, 3.62, 1.15, .52, 1.66, 5)], round=[(3.05, 1.0, 3.2, .85, .0, 1.35, 5)], pair=[(-2.95, 1.0, 3.2, .85, .0, -5, -1.72), (1.6, 2.95, 3.66, .8, .52, -1.72, 5)])[form]
    def frame(line, field, mid, n=60):
        """The wall round a hole out to its field, its side towards the room, the lip, two lines of gold, light in the lip."""
        k.sheet(lambda u, v: (lambda p, q, f, g, e, lip: (p + (f - p) * e, q + (g - q) * e, zf - .16 + .14 * lip ** 2 - .05 * np.sin(np.clip(v * 3, 0, 1) * np.pi)))(*line(u, 0), *field(u, TOP), np.clip(v * 1.25 - .25, 0, 1), np.clip(1 - v * 5, 0, 1)), n, 10, mat, dye, out=(0, 0, -1), small=False)
        k.sheet(lambda u, v: (lambda p, q, f, g: (p + (f - p) * v, q + (g - q) * v, zf + .16 + 0 * u))(*line(u, 0), *field(u, 4.42)), n, 2, "shell", PEARL, out=(0, 0, 1), small=False)
        k.sheet(lambda u, v: (*line(u, 0), zf - .03 + .22 * v), n, 2, mat, dye, small=False); A.turned(k, mid)
        for o, rr, zz in ((0, .018, -.085), (.13, .008, -.215)): k.tube([(*(float(q) for q in line(np.array(t), o)), zf + zz) for t in arc(n + 1)], rr, "gold", GOLD, 6, n)
        k.sheet(lambda u, v: (*line(u, -.012), zf + .10 + .03 * v), n, 1, "glow", lin(glow, 3.4))
    for x, w, h, r, y0, a, b in holes:
        line = lambda t, o, x=x, w=w, h=h, r=r, y0=y0: (lambda p, q: (p + x, q))(*bow(np.asarray(t, float), w + o, h + o, r + o * .5, y0)); q = lambda t: np.clip((t - .3) / .4, 0, 1)
        frame(line, lambda t, top, a=a, b=b, y0=y0: (np.where(t < .3, a, np.where(t > .7, b, a + (b - a) * q(t))), np.where(t < .3, y0 + (top - y0) * t / .3, np.where(t > .7, y0 + (top - y0) * (1 - t) / .3, top))), (x, h * .5, zf))
        k.sheet(lambda u, v: (line(u, 0)[0], y0 + (line(u, 0)[1] - y0) * v, zf + .015 + 0 * u), 40, 1, "glass", "#dff2f0", out=(0, 0, -1))
        door = x if y0 == 0 else None; up = h - r
        if door is not None:
            d = min(w, 1.05); k.box((x - w, -.004, zf - .20), (x + w, .012, zf + .20), "gold", BRONZE, r=.005, small=False)
            for e in (-1, 1): k.box((x + e * d - .03 * e, 0, zf - .03), (x + e * d + .02 * e, 2.62, zf + .06), "gold", BRONZE, r=.006, small=True); k.box((x + e * .012, .02, zf - .012), (x + e * .045, 2.60, zf + .02), "gold", BRONZE, r=.004, small=True); k.tube([(x + e * (.12 + .10 * np.sin(t)), 1.05 + .34 * np.cos(t), zf - .06) for t in arc(13, 0, np.pi)], .014, "gold", GOLD, 6, 12)
            k.box((x - d, 2.60, zf - .03), (x + d, 2.66, zf + .06), "gold", BRONZE, r=.006, small=True); k.box((x - d, .0, zf - .015), (x + d, .10, zf + .03), "gold", BRONZE, r=.006, small=True); k.box((x - .82, 0, zf - 1.37), (x + .82, .008, zf - .43), "matte", DARK, r=.003, small=False); k.flat((x - .80, .010, zf - 1.35), (x + .80, .010, zf - 1.35), (x - .80, .010, zf - .45), "print", "#ffffff", out=(0, 1, 0), uv=place("mat"), small=False)
        posts = [-3.0, -1.05, 1.05, 3.0] if form == "wide" else [-1.0, 1.0] if w > 2 else [] if door is not None else [0]
        for p in posts: k.box((x + p - .014, y0, zf - .02), (x + p + .014, up, zf + .03), "gold", BRONZE, r=.006, small=True)
        k.box((x - w, up - .018, zf - .025), (x + w, up + .018, zf + .035), "gold", BRONZE, r=.008, small=True)
        for t in arc(9 if w > 2 else 7, .33, .67): p, o = (float(c) for c in line(np.array(t), 0)); k.tube([(x + (p - x) * .30, up + (o - up) * .30, zf + .005), (p, o, zf + .005)], .009, "gold", BRONZE, 5, 1)
        k.tube([(x + (float(line(np.array(t), 0)[0]) - x) * .30, up + (float(line(np.array(t), 0)[1]) - up) * .30, zf + .005) for t in arc(17, .3, .7)], .012, "gold", BRONZE, 6, 16)
        if y0 > 0: skirt(k, a, b, base)
    if form == "round":
        cx, cy, R = -1.75, 2.08, 1.76; a, b = -5, 1.35
        for s in (1, -1):
            line = lambda t, o, s=s: (cx - np.cos(np.asarray(t, float) * np.pi) * (R + o), cy + s * np.sin(np.asarray(t, float) * np.pi) * (R + o)); q = lambda t: np.clip((t - .3) / .4, 0, 1)
            frame(line, lambda t, top, s=s: (np.where(t < .3, a, np.where(t > .7, b, a + (b - a) * q(t))), cy + ((top if s > 0 else 0) - cy) * np.where(t < .3, t / .3, np.where(t > .7, (1 - t) / .3, 1))), (cx, cy, zf), 48)
        k.sheet(lambda u, v: (cx + np.cos(u * TURN) * R * v, cy + np.sin(u * TURN) * R * v, zf + .015 + 0 * u), 48, 1, "glass", "#dff2f0", out=(0, 0, -1)); ring_ = lambda r, w_: k.tube([(cx + np.cos(t) * r, cy + np.sin(t) * r, zf + .005) for t in arc(48, 0, TURN * 47 / 48)], w_, "gold", BRONZE, 6, 48, shut=True); ring_(.52, .012)
        for t in range(12): c, s = np.cos(t * TURN / 12), np.sin(t * TURN / 12); k.tube([(cx + c * .52, cy + s * .52, zf + .005), (cx + c * R, cy + s * R, zf + .005)], .009, "gold", BRONZE, 5, 1)
        k.box((a, 0, zf - .30), (b, .16, zf - .05), "stone", base, r=.012, small=False)
        # (Three small round cases between window and door, like bubbles that rise: light behind a blossom of gold.)
        for q, (x, y, r) in enumerate(((1.02, 1.12, .27), (1.16, 1.92, .36), (1.00, 2.74, .24))):
            z = zf - .165; k.sheet(lambda u, v: (x + np.cos(u * TURN) * r * v, y + np.sin(u * TURN) * r * v, z - .004 + 0 * u), 32, 1, "line", lambda u, v: lin("#5fc8c8", .55) + (lin("#0f4a55", .5) - lin("#5fc8c8", .55)) * v[:, None], out=(0, 0, -1)); k.sheet(lambda u, v: (x + np.cos(u * TURN) * (r + .05 * np.cos(v * np.pi)), y + np.sin(u * TURN) * (r + .05 * np.cos(v * np.pi)), z - .07 * np.sin(v * np.pi) ** .8), 40, 8, "gold", GOLD, away=(x, y, z + .01), small=False); k.tube([(x + np.cos(t) * r * .30, y + np.sin(t) * r * .30, z - .03) for t in arc(24, 0, TURN * 23 / 24)], .008, "gold", GOLD, 6, 24, shut=True)
            for t in range(8): a_ = t * TURN / 8; k.tube([(x + np.cos(a_ + o) * r * f, y + np.sin(a_ + o) * r * f, z - .03) for o, f in ((0, .30), (.30, .62), (0, .98), )], .006, "gold", GOLD, 5, 6); k.tube([(x + np.cos(a_ - o) * r * f, y + np.sin(a_ - o) * r * f, z - .03) for o, f in ((0, .30), (.30, .62), (0, .98))], .006, "gold", GOLD, 5, 6)
    # The band with their writing, and a lamp on an arm at both ends.
    k.sheet(lambda u, v: (-5.0 + 10 * u, np.interp(v, [0, .06, .12, .88, .94, 1], [TOP - .02, TOP, TOP + .04, 4.80, 4.86, 4.92]), zf - np.interp(v, [0, .06, .12, .88, .94, 1], [.05, .24, .20, .20, .26, .26])), 4, 12, "lacquer", band, out=(0, 0, -1), small=False)
    for y in (TOP + .045, 4.815): k.tube([(-5.0, y, zf - .215), (5.0, y, zf - .215)], .012, "gold", GOLD, 6, 1)
    L().word(k, dict(round=-1.75, pair=1.6).get(form, 0), 4.42, zf - .245, .42, sign, 7, glow)
    # (Where two shops meet: a slim pillar of white with a shell of light on it.)
    for e in (-1, 1):
        with k.at((e * 4.86, 0, zf - .20)): k.lathe([[0, .13], [.05, .13], [.09, .10], [.14, .075], [3.60, .07], [3.72, .09], [3.84, .13], [3.97, .14]], "pearl", PEARL, 14, small=False); k.lathe([[3.50, .078], [3.52, .088], [3.54, .078]], "gold", GOLD, 14); k.lathe([[2.10, .078], [2.13, .115], [2.42, .115], [2.45, .078]], "glow", lin(glow, 3.0), 12); [k.lathe([[y, .118], [y + .02, .124], [y + .04, .08]], "gold", GOLD, 12) for y in (2.08, 2.42)]
    k.part = "room"


def skirt(k, a, b, base):
    zf = Z0; ys = [0, .10, .12, .42, .50, .52]; at = [0, .1, .2, .75, .9, 1]
    k.sheet(lambda u, v: (a + (b - a) * u, np.interp(v, at, ys), zf - np.interp(v, at, [.30, .30, .26, .22, .26, .02])), k.less(8, 1), 10, "stone", base, out=(0, 0, -1), small=False); k.box((a, .505, zf - .28), (b, .54, zf + .30), "stone", PEARL, r=.012, small=False); k.tube([(a, .435, zf - .245), (b, .435, zf - .245)], .010, "gold", GOLD, 6, 1)


# What several of them have. ------------------------------------------------------------------------------------------------------------------------------------
def walls(k, fill, shelves=4, back=None, lit=WARM, zs=(3.3, 5.9, 8.62)):
    """Three arches in each side wall. `fill(which)` gives what fills one."""
    for e in (-1, 1):
        for q, z in enumerate(zs):
            with k.finely(.6), k.at((e * X, 0, z), e * np.pi / 2): P.niche(k, 0, .98, 2.76, 0, 1.98, .36, shelves, back, fill=fill(q * 2 + (e > 0)), field=(-1.31, 1.31, .92, SPRING), lit=lit)


def far(k, xs, wide, fill, shelves=4, back=None, lit=WARM, y0=.98, y1=2.76, deep=.30):
    """Arches in the far wall."""
    for n, x in enumerate(xs): 
        with k.finely(.7): P.niche(k, x, y0, y1, Z1 - deep, wide, deep - .02, shelves, back, fill=fill(n), field=(x - wide / 2 - .14, x + wide / 2 + .14, .0, SPRING), lit=lit)
    for x in [xs[0] - wide / 2 - .14] + [x + wide / 2 + .14 for x in xs]: k.box((x - .07, 0, Z1 - deep - .06), (x + .07, SPRING, Z1), "pearl", PEARL, r=.025, small=False)
    k.box((-X, SPRING - .05, Z1 - deep - .08), (X, SPRING + .03, Z1), "shell", PEARL, r=.03, small=False); k.box((-X, SPRING - .065, Z1 - deep - .085), (X, SPRING - .05, Z1 - .02), "gold", GOLD, r=.004, small=False)
    for a, b in ((-X, xs[0] - wide / 2 - .14), (xs[-1] + wide / 2 + .14, X)): k.flat((a, 0, Z1 - deep - .012), (b, 0, Z1 - deep - .012), (a, SPRING, Z1 - deep - .012), "shell", PEARL, out=(0, 0, -1), small=False)


def step(k, x0, x1, z=2.42, high=.42, w=.62):
    """A white step in the window, for the best."""
    k.box((x0, 0, z - w / 2), (x1, high, z + w / 2), "pearl", PEARL, r=.02, small=False); k.box((x0 - .03, high, z - w / 2 - .03), (x1 + .03, high + .035, z + w / 2 + .03), "stone", PEARL, r=.01, small=False); k.box((x0 - .034, high + .006, z - w / 2 - .036), (x1 + .034, high + .016, z - w / 2 - .028), "gold", GOLD, r=.003, small=True); return high + .035


def stool(k, dye=TEAL, h=.62):
    k.lathe([[0, .19], [.015, .19], [.03, .05], [.06, .022], [h - .10, .022], [h - .07, .12]], "gold", GOLD, 18); k.lathe([[h - .09, .10], [h - .08, .175], [h - .03, .19], [h, .17], [h + .005, 0]], "velvet", dye, 20, soft=2)


def vase(k, h=.4, r=.12, dye=TEAL, sort=0, mat="glaze", rim=GOLD):
    p = [[[0, .5], [.05, .55], [.35, 1], [.62, .8], [.82, .34], [.94, .38], [1, .5]], [[0, .4], [.04, .5], [.5, .62], [.8, 1], [.93, .9], [1, .7]], [[0, .55], [.1, .85], [.3, 1], [.5, .7], [.65, .22], [.9, .18], [1, .34]], [[0, .7], [.05, .8], [.2, .5], [.35, .42], [.6, .8], [.85, 1], [1, .92]]][sort % 4]
    k.lathe([[a * h, b * r] for a, b in p] + [[h * .985, p[-1][1] * r * .86], [h * .7, p[-1][1] * r * .5]], mat, dye, 22, soft=3); k.lathe([[h * .97, p[-1][1] * r * 1.0], [h * .985, p[-1][1] * r * 1.07], [h * 1.006, p[-1][1] * r * 1.05], [h * 1.008, p[-1][1] * r * .9]], "gold", rim, 20)


def books(k, x0, x1, y, z, h=.26, seed=0, d=.17, lean=.12):
    """A row of books, each only its back and its top; now and then some lie flat or something else stands between."""
    dyes = ["#1d5a5e", "#7a2f2a", "#c9b27a", "#e9e2d2", "#2f4a6a", "#8a5a2a", "#12343c", "#5f7f5a", "#b5653a"]; x = x0; n = 0; zf = z - d / 2
    while x < x1 - .02:
        q = luck(n, seed, 1); w = .022 + .030 * luck(n, seed, 2); t = h * (.72 + .28 * luck(n, seed, 3)); n += 1
        if q < .035 and x + .16 < x1:
            for i in range(4): k.box((x + .005, y + i * .034, zf), (x + .20 - .02 * luck(i, n), y + i * .034 + .032, z + d / 2), "cloth", dyes[(n + i) % 9], r=.004, small=True)
            x += .22; continue
        c = lin(dyes[int(luck(n, seed, 4) * 9) % 9], .8 + .4 * luck(n, seed, 5)); s = zf + .025 * luck(n, seed, 6); w = min(w, x1 - x)
        k.flat((x, y, s), (x + w - .002, y, s), (x, y + t, s), "silk", c, out=(0, 0, -1), small=True); k.flat((x, y + t, s), (x + w - .002, y + t, s), (x, y + t, z + d / 2), "matte", "#e6dcc0", out=(0, 1, 0), small=True)
        for f in ((.80, .84), (.16, .19)): k.flat((x + .001, y + t * f[0], s - .0015), (x + w - .003, y + t * f[0], s - .0015), (x + .001, y + t * f[1], s - .0015), "gold", GOLD, out=(0, 0, -1), small=True)
        x += w


def dome(k, r=.16, h=.34):
    """A bell of glass on a foot of gold."""
    k.lathe([[0, r * 1.1], [.014, r * 1.1], [.02, r]], "gold", GOLD, 22); k.sheet(lambda u, v: (np.cos(u * TURN) * r * np.cos(np.clip(v * 2 - 1, 0, 1) * np.pi / 2), np.where(v < .5, .018 + (h - r) * v * 2, h - r + r * np.sin(np.clip(v * 2 - 1, 0, 1) * np.pi / 2)), np.sin(u * TURN) * r * np.cos(np.clip(v * 2 - 1, 0, 1) * np.pi / 2)), 22, 10, "glass", "#e4f6f4", away=(0, h / 2, 0)); k.ball((0, h + .015, 0), .016, "gold", GOLD, 8, 5)


def blossom(k, r=.06, dye="#e9f4ee", heart="#ffcf7a", petals=6):
    b = lin(dye)
    for q in range(petals):
        a = q * TURN / petals; c, s = np.cos(a), np.sin(a); k.sheet(lambda u, v, c=c, s=s: (c * v * r - s * (u - .5) * r * .9 * np.sin(np.clip(v * .9 + .1, 0, 1) * np.pi) ** .7, r * (.55 * v ** 1.5 - .15 * np.abs(u - .5)), s * v * r + c * (u - .5) * r * .9 * np.sin(np.clip(v * .9 + .1, 0, 1) * np.pi) ** .7), 2, 3, "leaf", lambda u, v: b * (.55 + .5 * v)[:, None], out=(0, 1, 0), small=True)
    k.ball((0, r * .12, 0), r * .2, "glow", lin(heart, 1.6), 6, 4)


def back_cupboard(k, dye="#1a5460", mat="lacquer", many=11, z=Z1 - .62):
    k.box((-4.4, .10, z + .03), (4.4, .92, Z1 - .28), mat, dye, r=.012, small=False); k.box((-4.4, 0, z + .08), (4.4, .11, Z1 - .28), "stone", STONE, r=.01, small=False); k.box((-4.44, .92, z), (4.44, .96, Z1 - .26), "stone", "#f4f2ea", r=.012, small=False)
    for i in range(many): a = -4.36 + i * 8.72 / many; k.box((a + .02, .15, z + .012), (a + 8.72 / many - .02, .87, z + .04), mat, dye, r=.012, small=False, skip="lrdub"); k.tube([(a + 4.36 / many - .06, .74, z), (a + 4.36 / many + .06, .74, z)], .008, "gold", GOLD, 6, 1)
    return .96, z


# The shops. ----------------------------------------------------------------------------------------------------------------------------------------------------
def tea(k):
    """A tea bar: a long bar with kettles of gold, stools before it, round tables that float, cups on them, leaves in tins to the ceiling."""
    L().room(k, wall="#eadfca", base=GREEN, floor="floor2", sides=False); facade(k, "wide", glow="#ffe6b8", sign=21); c = ["#1d6a5c", "#c8643f", "#e8d8b0", "#17454f"]
    def tins(which):
        def fill(n, x0, x1, y, z):
            m = 8 if n else 4
            for i in range(m):
                q = luck(i, n, which + 4); x = x0 + (i + .5) * (x1 - x0) / m
                with k.finely(.45), k.at((x, y, z), q * 6): P.tin(k, .056, .13, (i + n * 3 + which) % 8) if n and i % 5 != 4 else P.jar(k, .16, .055, ["#7a4a22", "#5f7f3a", "#a8362a"][(i + which) % 3], label=None) if n else vase(k, .30, .13, c[(i + which) % 4], i)
        return fill
    walls(k, tins, 4); far(k, (-3.1, 0, 3.1), 2.6, tins, 4, y0=1.12, y1=2.80); y, z = back_cupboard(k, "#6b4a2c", "wood")
    for i in range(16):
        with k.finely(.5), k.at((-4.1 + i * .55, y, z + .16)): P.cup(k, .045, .08, [PEARL, TEAL][i % 2])
    L().counter(k, -3.6, 3.6, 7.35, dye="#1c5a5c"); y = 1.05
    for x in (-2.5, -1.75, 2.2):
        with k.at((x, y, 7.78)): k.lathe([[0, .10], [.02, .12], [.05, .06], [.09, .11], [.20, .17], [.34, .16], [.44, .09], [.47, .10], [.49, .05], [.54, .02], [.57, .028], [.60, 0]], "gold", GOLD, 30, soft=3); k.tube([(.15, .22, 0), (.25, .28, 0), (.27, .40, 0), (.33, .43, 0)], .016, "gold", GOLD, 7, 10); k.tube([(-.14, .36, 0), (-.27, .34, 0), (-.27, .18, 0), (-.16, .16, 0)], .012, "gold", GOLD, 7, 10); k.lathe([[.0, .125], [.012, .125]], "glow", lin("#ffb060", 3), 20)
    for i, x in enumerate((-.95, -.4, .15)):
        with k.at((x, y, 7.68)): P.stand(k, .16, .10 + .06 * (i % 2)); 
        with k.at((x, y + .10 + .06 * (i % 2), 7.68)): P.cake(k, .115, .07, top=["#c65f3c", "#2f8f8a", "#e9d9b0"][i], seed=i); dome(k, .15, .26)
    with k.at((.95, y, 7.75), .2): P.till(k)
    for i in range(6):
        with k.at((-2.9 + i * 1.16, 0, 6.95)): stool(k, ["#c8643f", TEAL][i % 2], .70)
    for i, (x, zz) in enumerate(((-3.0, 4.0), (0.0, 4.75), (3.0, 4.0))):
        with k.finely(.75), k.at((x, 0, zz), i * .8):
            P.disc(k, .52, .74)
            for q in range(3):
                a = q * TURN / 3 + .5
                with k.at((np.cos(a) * .92, 0, np.sin(a) * .92)): P.pouf(k, .27, .44, ["#c8643f", TEAL, "#d9b26a"][(q + i) % 3])
                with k.at((np.cos(a) * .32, .74, np.sin(a) * .32)): P.cup(k, .042, .06); k.lathe([[0, .075], [.006, .08], [.008, .05]], "glaze", PEARL, 14)
            with k.at((0, .74, 0)): k.lathe([[0, .06], [.03, .09], [.08, .10], [.13, .05], [.14, .02], [.16, .02], [.165, 0]], "glaze", ["#1d6a5c", PEARL, "#c8643f"][i], 20, soft=2); k.tube([(.08, .06, 0), (.15, .10, 0), (.17, .14, 0)], .012, "glaze", GOLD, 6, 6)
        with k.moving(0, .02): P.lamp_bubble(k, (x, 2.55 + .15 * (i == 1), zz), .19)
    for x in (-2.6, -1.3, 0, 1.3, 2.6): P.lamp_bubble(k, (x, 2.62 + .12 * np.cos(x * 2), 7.5), .11)
    for x, zz in ((-4.1, 2.45), (4.1, 2.45)):
        with k.at((x, 0, zz)): vase(k, .62, .22, TEAL, 0); P.leafy(k, (0, .55, 0), 12, .95, int(x), hang=False, wide=.16)


def library(k):
    """Books and maps: shelves to the ledge on all sides, a ladder of gold, a globe with rings that floats, open books that circle round it."""
    L().room(k, wall="#e3d8c0", base="#5a3a22", floor="floor", sides=False); facade(k, "round", "#efe6d4", "pearl", "#3a2a1c", "#ffe2b0", 33, "#2a1c12")
    def row(which):
        def fill(n, x0, x1, y, z):
            if n and (n + which) % 5 == 2: 
                m = (x0 + x1) / 2; books(k, x0, m - .17, y, z, .27, n + which * 9)
                with k.finely(.6), k.at((m, y, z)): vase(k, .27, .11, [TEAL, "#c8643f", PEARL][which % 3], n + which)
                books(k, m + .17, x1, y, z, .25, n + which * 9 + 50)
            else: books(k, x0, x1, y, z, .29, n + which * 9)
        return fill
    walls(k, row, 5, "#c9a878"); far(k, (-3.2, 3.2), 2.3, row, 5, "#c9a878", y0=.40); y = 0
    k.box((-1.85, .55, Z1 - .30), (1.85, 2.90, Z1 - .24), "gold", GOLD, r=.02, small=False); k.flat((-1.78, .62, Z1 - .305), (1.78, .62, Z1 - .305), (-1.78, 2.83, Z1 - .305), "art", "#ffffff", out=(0, 0, -1), nu=6, nv=3, uv=place("tide"), small=False)
    for q in (0, .42): k.tube([(-2.0 + q, 0, 9.0), (-2.0 + q, 2.95, 9.72)], .018, "gold", GOLD, 7, 1)
    for i in range(9): t = (i + .7) / 9.6; k.tube([(-2.0, 2.95 * t, 9.0 + .72 * t), (-1.58, 2.95 * t, 9.0 + .72 * t)], .012, "gold", GOLD, 6, 1)
    # (A long table with maps under a glass edge, lamps with green shades, a seat.)
    k.box((-1.6, .70, 7.4), (2.0, .76, 8.3), "wood", "#7a4a2a", r=.012, small=False); k.box((-1.62, .705, 7.38), (2.02, .72, 8.32), "gold", GOLD, r=.004, small=False)
    for x in (-1.45, 1.85):
        with k.at((x, 0, 7.85)): k.lathe([[0, .26], [.04, .25], [.08, .07], [.5, .06], [.70, .20]], "wood", "#6b4022", 20, soft=2)
    k.flat((-.6, .765, 7.55), (.7, .765, 7.55), (-.6, .765, 8.15), "print", "#ffffff", out=(0, 1, 0), uv=place("plan2"), small=False)
    for x in (-1.1, 1.4):
        with k.at((x, .76, 7.95)): k.lathe([[0, .09], [.015, .085], [.03, .02], [.30, .014]], "gold", GOLD, 16); k.lathe([[.30, .16], [.36, .13], [.42, .05], [.43, 0]], "glaze", "#1d6a5c", 22, soft=2); k.lathe([[.305, .145], [.30, .02]], "glow", lin("#ffd79a", 4), 18)
    with k.at((.2, 0, 6.75)): P.pouf(k, .36, .42, "#7a2f2a")
    # The globe.
    with k.at((-1.3, 0, 4.5)):
        P.ring(k, .42, WARM, .7)
        with k.moving(1.6, .02): k.ball((0, 1.55, 0), .46, "glaze", lambda u, v: (lambda n: lin("#1d6a72") + (lin("#d9c08a") - lin("#1d6a72")) * np.clip(n * 9 - 5.4, 0, 1)[:, None])(np.sin(u * 12.57 + 2.2 * np.sin(v * 9)) * np.sin(v * 7 + 1.3 * np.sin(u * 6.283 * 3)) * np.sin(v * np.pi) + .25 * np.sin(u * 37.7) * np.sin(v * 17)), 60, 32); [k.tube([(np.cos(a) * .53 * np.cos(q), 1.55 + np.sin(a) * .53, np.cos(a) * .53 * np.sin(q)) for a in arc(48, 0, TURN * 47 / 48)], .010, "gold", GOLD, 6, 48, shut=True, about=(0, 1.55, 0)) for q in (0, .9)]; k.sheet(lambda u, v: (np.cos(u * TURN) * (.62 + .10 * v), 1.55 + .22 * np.cos(u * TURN), np.sin(u * TURN) * (.62 + .10 * v)), 48, 1, "gold", GOLD, out=(0, 1, 0))
        with k.moving(-1.1, .03):
            for q in range(5):
                a = q * TURN / 5
                with k.at((np.cos(a) * 1.12, 1.62 + .22 * np.sin(a * 2), np.sin(a) * 1.12), -a - np.pi / 2, 1, -.5): [k.sheet(lambda u, v, e=e: (e * u * .15, .035 * np.sin(u * np.pi) + .012, (v - .5) * .21), 6, 1, "matte", "#f1e8d0", out=(0, 1, 0), small=True) for e in (-1, 1)]; k.box((-.155, -.004, -.11), (.155, .006, .11), "cloth", ["#7a2f2a", "#1d5a5e", "#2f4a6a"][q % 3], r=.003, small=True)
    y = step(k, -3.4, 1.0)
    for i, x in enumerate((-3.0, -2.2, -1.3, -.4, .5)):
        with k.at((x, y, 2.45), .2 * (-1) ** i):
            if i % 2: [k.box((-.12 + .01 * q, q * .045, -.09), (.12 - .012 * q, q * .045 + .042, .09), "cloth", ["#7a2f2a", "#1d5a5e", "#c9b27a", "#2f4a6a"][(q + i) % 4], r=.004, small=True) for q in range(5)]
            else:
                with k.at((0, .02, 0), 0, 1, -.35): k.box((-.15, 0, -.01), (.15, .40, .02), "cloth", ["#1d5a5e", "#7a2f2a", "#12343c"][i // 2 % 3], r=.005, small=True); k.flat((-.10, .10, -.012), (.10, .10, -.012), (-.10, .32, -.012), "print", "#ffffff", out=(0, 0, -1), uv=place(["paper", "cloth1", "paper"][i // 2 % 3]), small=True)
    for x, yy, zz, r in ((-1.3, 3.2, 4.5, .62), (.9, 3.05, 7.8, .45)):
        with k.at((x, 0, zz)), k.moving(0, .02): P.hoop(k, (0, yy, 0), r)
    with k.at((3.4, 0, 5.2)): P.pouf(k, .42, .44, "#1c6c70")
    with k.at((3.9, 0, 3.0)): vase(k, .7, .22, "#7a3b1a", 1); [k.tube([(0, .4, 0), (.05 * np.cos(q * 2), .98 + .1 * luck(q), .05 * np.sin(q * 2))], .022, "matte", "#efe4c8", 8, 1) for q in range(6)]


def medicine(k):
    """Medicine: a wall of little drawers, jars that glow, two tall columns of glass in which something bubbles, leaves under bells."""
    L().room(k, wall="#e2ece8", base="#1c5f63", cove="#e8fff6", floor="floor2", sides=False); facade(k, "arches", base="#1c5f63", glow="#e4fff8", sign=45, band="#0f3f44"); juice = ["#5fd8c8", "#ffc26a", "#9ae06a", "#ff8f7a", "#8fd8ff"]
    def jars(which):
        def fill(n, x0, x1, y, z):
            m = 7 if n else 3
            for i in range(m):
                x = x0 + (i + .5) * (x1 - x0) / m
                with k.finely(.42), k.at((x, y, z)):
                    if not n: dome(k, .17, .36); P.leafy(k, (0, .02, 0), 3, .24, i + which, hang=False, wide=.09)
                    elif (i + n + which) % 3 == 0: vial(i + n + which)
                    else: P.jar(k, .18, .058, ["#e8f4ee", "#c9e2d0", "#e2c25a", "#8fbfa8"][(i * 3 + which) % 4], label=(i + n) % 8)
        return fill
    def vial(q, h=.26): c = juice[q % 5]; k.lathe([[0, .052], [.01, .058], [.12, .056], [.17, .018], [h, .016], [h + .006, .026]], "glass", "#eafaf6", 14); k.lathe([[.012, .046], [.10, .048], [.105, 0]], "glow", lin(c, 1.5), 12); k.lathe([[h, .018], [h + .03, .024], [h + .035, 0]], "gold", GOLD, 9)
    walls(k, jars, 4, lit="#e8fff6"); far(k, (-2.85, 0, 2.85), 2.3, jars, 4, lit="#e8fff6", y0=1.32, y1=2.86)
    z = Z1 - .62; k.box((-4.4, 0, z), (4.4, 1.26, Z1 - .28), "pearl", PEARL, r=.012, small=False); k.box((-4.44, 1.26, z - .03), (4.44, 1.30, Z1 - .26), "stone", "#f4f2ea", r=.012, small=False)
    for i in range(20):
        for j in range(5): a = -4.34 + i * .434; b = .10 + j * .23; k.box((a + .012, b, z - .014), (a + .422, b + .21, z + .01), "lacquer", ["#dfe8e4", "#1c5f63"][(i + j) % 7 == 0], r=.008, small=True, skip="lrdub"); k.ball((a + .217, b + .10, z - .024), .014, "gold", GOLD, 6, 4)
    # (The columns.)
    for x in (-3.55, 3.55):
        with k.at((x, 0, 7.4)):
            for y0, y1 in ((0, .34), (2.75, 3.05)): k.lathe([[y0, .34], [y0 + .04, .36], [y1 - .05, .32], [y1, .30]], "pearl", PEARL, 30, small=False); k.lathe([[y1 - .02, .305], [y1, .312], [y1 + .02, .30]], "gold", GOLD, 30)
            k.lathe([[.34, .28], [2.75, .28]], "glass", "#e4fbf6", 28, small=False); k.lathe([[.36, .235], [2.73, .235]], "holo", lambda u, v: lin(["#5fd8c8", "#ffc26a"][x > 0], .55) * (.35 + .65 * (1 - v))[:, None], 24)
            for q in range(4):
                with k.moving(2.0 + q, .10): [k.ball((np.cos(q * 2 + i) * .11, .6 + q * .5 + i * .17, np.sin(q * 2 + i) * .11), .02 + .022 * luck(q, i), "glow", lin(["#c9fff4", "#ffe6b0"][x > 0], 2.0), 8, 5) for i in range(3)]
    L().counter(k, -2.4, 2.4, 6.55, .75, floats=True); y = 1.05
    with k.at((-1.6, y, 6.9)): P.scales(k)
    with k.at((1.75, y, 6.95), .2): P.till(k)
    for i, x in enumerate((-.95, -.4, .15, .7)):
        with k.at((x, y, 6.86 + .08 * (i % 2))): dome(k, .15, .38) if i % 2 == 0 else P.ring(k, .11, beam=.3); (P.leafy(k, (0, .02, 0), 4, .26, i, hang=False, wide=.10) if i % 2 == 0 else None)
        if i % 2:
            with k.at((x, y + .16, 6.94)), k.moving(3, .012): vial(i + 1, .24)
    with k.finely(.6), k.at((0, 0, 4.3)):
        with k.finely(1.5): L().island(k, .78)
        for q in range(9): 
            with k.at((np.cos(q * TURN / 9) * .56, .80, np.sin(q * TURN / 9) * .56)): vial(q, .28)
        for q in range(6):
            with k.at((np.cos(q * TURN / 6) * .24, 1.166, np.sin(q * TURN / 6) * .24)): P.jar(k, .15, .05, "#e8f4ee", label=q)
    for x in (-3.3, 3.3):
        y = step(k, x - 1.1, x + 1.1)
        for i in range(3):
            with k.finely(.8), k.at((x - .72 + i * .72, y, 2.42)): (dome(k, .22, .52), P.leafy(k, (0, .03, 0), 6, .38, i + 9, hang=False, wide=.13)) if i == 1 else (P.stand(k, .17, .12), [vial_at(k, vial, q) for q in range(4)])
    # (A leaf drawn in light over the counter.)
    with k.at((0, 2.35, 6.9)), k.moving(2.2, .02): g = lin("#7ff0c8", 1.3); leaf = [(np.sin(t * np.pi) * .24, -.42 + .84 * t, 0) for t in arc(21)]; [k.tube([(e * a, b, 0) for a, b, _ in leaf], .010, "holo", lambda u, v: np.broadcast_to(g, (len(u), 3)), 6, 20) for e in (-1, 1)]; k.tube([(0, -.55, 0), (0, .42, 0)], .008, "holo", lambda u, v: np.broadcast_to(g, (len(u), 3)), 6, 1); [k.tube([(0, -.25 + q * .13, 0), (e * .17 * np.sin((q + 1.5) / 6.5 * np.pi), -.15 + q * .13, 0)], .006, "holo", lambda u, v: np.broadcast_to(g, (len(u), 3)), 5, 1) for q in range(5) for e in (-1, 1)]
    for x, zz, r in ((-1.6, 5.6, .42), (1.6, 5.6, .42), (0, 4.3, .55)):
        with k.at((x, 0, zz)), k.moving(0, .02): P.hoop(k, (0, 3.05, 0), r, "#f0fff8")


def vial_at(k, vial, q):
    with k.at((np.cos(q * 1.57) * .09, .12, np.sin(q * 1.57) * .09)): vial(q, .24)


def shipyard(k):
    """Parts for ships: a turbine that floats and turns, rings and coils on the wall, cells that glow, plans on glass."""
    L().room(k, wall="#c6d2d4", base=NIGHT, cove="#dff4ff", floor="floor", sides=False); facade(k, "wide", "#17343e", "lacquer", NIGHT, "#c9f4ff", 57, "#0a1c22")
    def wheel(r, blades=12, dye="#a9b7b8", y=0): k.lathe([[-.05, r * .92], [-.07, r], [.07, r], [.05, r * .92], [-.05, r * .92]], "steel", dye, 36); [k.lathe([[q, r * 1.005], [q + .012, r * 1.02], [q + .024, r * 1.005]], "gold", GOLD, 36) for q in (-.045, .02)]; k.lathe([[-.10, 0], [-.09, r * .16], [.05, r * .20], [.12, r * .08], [.14, 0]], "gold", GOLD, 18, soft=2); [k.sheet(lambda u, v, a=a: (np.cos(a + (u - .5) * .34) * (r * .18 + r * .75 * v), (u - .5) * .10 * (1.3 - v), np.sin(a + (u - .5) * .34) * (r * .18 + r * .75 * v)), 3, 4, "steel", "#cfd9da", out=(0, 1, 0), small=True) for a in (q * TURN / blades for q in range(blades))]
    def coil(r, h, dye=BRONZE, n=9): k.tube([(np.cos(t * TURN * n) * r, h * t, np.sin(t * TURN * n) * r) for t in arc(n * 10 + 1)], r * .12, "gold", dye, 5, n * 10); k.lathe([[-.01, r * .8], [-.01, r * 1.2], [.01, r * 1.2]], "lacquer", NIGHT, 16); k.lathe([[h - .01, r * 1.2], [h + .01, r * 1.2], [h + .012, 0]], "lacquer", NIGHT, 16); k.lathe([[0, r * .5], [h, r * .5]], "glow", lin(LIT, 1.6), 10)
    def shelf(which):
        def fill(n, x0, x1, y, z):
            for i in range(4):
                x = x0 + (i + .5) * (x1 - x0) / 4; q = (i * 3 + n * 2 + which) % 5
                with k.finely(.45), k.at((x, y, z), (luck(i, n, which) - .5) * .3):
                    if q == 0: A.cells(k, 4, .30, LIT)
                    elif q == 1: coil(.075, .22)
                    elif q == 2: A.chest(k, .32, .17, .22, [NIGHT, PEARL, "#1a5460"][(i + n) % 3], i + n)
                    elif q == 3:
                        with k.at((0, .15, 0), 0, 1, 0, 0), k.at((0, 0, 0), 0, 1, np.pi / 2 - .25): wheel(.15, 8)
                    else: gauge(k, .11, i)
        return fill
    walls(k, shelf, 3, "#1d5a68", "#e8f8ff"); k.box((-4.4, .96, Z1 - .30), (4.4, SPRING, Z1 - .02), "lacquer", NIGHT, r=.02, small=False); k.box((-4.44, SPRING - .03, Z1 - .32), (4.44, SPRING + .02, Z1 - .02), "gold", GOLD, r=.008, small=False)
    for i, (x, y, r) in enumerate(((-3.6, 2.05, .62), (-2.35, 2.35, .42), (-2.3, 1.45, .32), (2.35, 1.5, .34), (2.4, 2.38, .40), (3.6, 2.0, .62))):
        with k.at((x, y, Z1 - .42), 0, 1, np.pi / 2): wheel(r, 14 if r > .5 else 10, ["#a9b7b8", "#d9c08a"][i % 2])
        k.sheet(lambda u, v, x=x, y=y, r=r: (x + np.cos(u * TURN) * (r + .05 + .02 * v), y + np.sin(u * TURN) * (r + .05 + .02 * v), Z1 - .305 + 0 * u), 36, 1, "line", lin(LIT, 2.4), out=(0, 0, -1))
    for x0, x1, y0, y1 in ((-1.55, 1.55, 1.30, 2.75),): k.flat((x0, y0, Z1 - .33), (x1, y0, Z1 - .33), (x0, y1, Z1 - .33), "screen", lin("#c9fff8", 1.7), out=(0, 0, -1), uv=place("plan2", .003), small=False); k.box((x0 - .04, y0 - .04, Z1 - .325), (x1 + .04, y1 + .04, Z1 - .30), "gold", GOLD, r=.008, small=False)
    y, z = back_cupboard(k, "#1a5460")
    for i in range(9):
        with k.finely(.7), k.at((-4.0 + i, y, z + .16), .1 * (-1) ** i): [lambda: A.cells(k, 5, .36, "#ffc98a"), lambda: coil(.09, .24), lambda: gauge(k, .13, i)][i % 3]()
    # What is best: an engine's heart, tilted, over its ring of light.
    with k.at((0, 0, 4.7)):
        k.lathe([[0, .95], [.10, .97], [.13, .94], [.13, 0]], "stone", "#1d5a68", 48, small=False); k.lathe([[.03, .975], [.05, .975]], "glow", lin(LIT, 4), 48)
        with k.at((0, .13, 0)): P.ring(k, .55, LIT, 1.0)
        with k.moving(6.0, .03), k.at((0, 1.62, 0)):
            for q, (r, yy) in enumerate(((.72, 0), (.60, .28), (.60, -.28))):
                with k.at((0, yy, 0)): wheel(r, 16 if not q else 12, ["#cfd9da", "#a9b7b8", "#a9b7b8"][q])
            k.lathe([[-.62, .10], [-.50, .20], [-.34, .26], [.34, .26], [.50, .18], [.72, .06], [.80, 0]], "pearl", PEARL, 28, soft=2); [k.lathe([[q, .268], [q + .03, .268]], "glow", lin(LIT, 4), 28) for q in (-.12, .10)]
    L().counter(k, -2.2, 2.2, 7.3, .75, dye="#d5dede"); y = 1.05
    with k.at((1.5, y, 7.7), .2): P.till(k)
    with k.at((-1.5, y, 7.66), .15): A.chest(k, .5, .2, .3, NIGHT, 4)
    for i in range(3):
        with k.at((-.75 + i * .6, y, 7.65)): [lambda: coil(.10, .26), lambda: gauge(k, .15, 2), lambda: A.cells(k, 5, .4)][i]()
    for e in (-1, 1):
        for q, (dx, yy, s) in enumerate(((0, 0, 1.7), (.1, .32, 1.3), (-.05, .55, .9))):
            with k.at((e * (3.5 + dx * .5), yy * 1.0, 3.0 + .1 * q), .2 * e + q * .2, s * 1.1): A.chest(k, .42, .18 if q else .17, .30, [NIGHT, PEARL, "#1a5460"][q], q + 2)
        with k.at((e * 2.2, 0, 2.75)): coil(.24, .95, n=11)
        k.tube([(e * (3.9 + .14 * np.cos(t)), 2.0 + .34 * np.sin(t) * (1 + .02 * t), 6.9 + .012 * t) for t in arc(90, 0, TURN * 4)], .022, "lacquer", "#c8643f" if e > 0 else "#d9b26a", 6, 89)
    for x in (-2.4, 0, 2.4):
        with k.at((x, 0, 6.0)), k.moving(0, .015): P.hoop(k, (0, 3.12, 0), .42, "#e8f8ff")


def gauge(k, r=.12, seed=0):
    """A round dial on a foot."""
    k.box((-.05, 0, -.04), (.05, .02, .04), "gold", GOLD, r=.004, small=True)
    with k.at((0, r + .03, 0), 0, 1, np.pi / 2): k.lathe([[-.03, r * .9], [-.035, r], [.03, r], [.03, 0]], "gold", GOLD, 24); k.lathe([[-.028, r * .88], [-.028, 0]], "glow", lin("#bff7f0", .7), 22)
    a = luck(seed, 3) * 4 - 2; k.box((-.004, r + .03, -.036), (.004, r + .03 + r * .7, -.032), "lacquer", "#c8402a", r=.001, small=True, skip="lrdub"); [k.flat((np.sin(q) * r * .74 - .003, r + .024 + np.cos(q) * r * .74, -.032), (np.sin(q) * r * .74 + .003, r + .024 + np.cos(q) * r * .74, -.032), (np.sin(q) * r * .74 - .003, r + .036 + np.cos(q) * r * .74, -.032), "lacquer", DARK, out=(0, 0, -1), small=True) for q in np.arange(-2.2, 2.3, .44)]


def glass(k):
    """Blown glass: vases and bottles in every colour of water before walls of light, lamps like drops from the ceiling."""
    L().room(k, wall="#dbe6e4", base="#12404a", cove="#dffaf4", floor="floor", sides=False); facade(k, "pair", "#1b5560", "lacquer", "#0f3a45", "#dffaf0", 69, "#0a2a30"); hue = [blend([[0, a], [.22, b], [.45, c], [.8, b], [1, a]]) for a, b, c in (("#0a3f4a", "#1d8a8c", "#8fe0d4"), ("#10284a", "#2a6a9a", "#9fd0e8"), ("#6a2c10", "#c8792e", "#ffe0a0"), ("#4a8a88", "#a8dcd4", "#f2fbf6"), ("#4a1a16", "#a8432e", "#ffb48a"), ("#0c3a2c", "#2a7a58", "#bfe8b0"), ("#1a2a30", "#5a7a80", "#e8d8b0"))]; hue = [(lambda u, v, g=g: g(v)) for g in hue]
    def shine(x0, x1, y0, y1, z, out=(0, 0, -1)): a, b = lin("#bff4ec", .75), lin("#3a9aa0", .35); k.sheet(lambda u, v: (x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z + 0 * u), 2, 10, "line", lambda u, v: a + (b - a) * v[:, None], out=out)
    def shelf(which):
        def fill(n, x0, x1, y, z):
            if not n: shine(x0 + .04, x1 - .04, 1.02, 2.42, z + .13)
            m = 5
            for i in range(m):
                q = luck(i, n, which + 2)
                with k.finely(.5), k.at((x0 + (i + .5) * (x1 - x0) / m, y, z), q * 6): vase(k, .24 + .16 * q, .07 + .05 * luck(i, n, which), hue[(i * 2 + n + which) % 7], i + n + which, "glaze") if (i + n) % 3 else P.bottle(k, .32, .05, hue[(i + which) % 7], None, shape=(i + n) % 3)
        return fill
    walls(k, shelf, 3); far(k, (-2.9, 0, 2.9), 2.5, shelf, 3, y0=.98, y1=2.82); y, z = back_cupboard(k)
    for i in range(12):
        with k.finely(.6), k.at((-4.1 + i * .74, y, z + .17), i): vase(k, .34 + .2 * luck(i, 8), .11, hue[(i * 3) % 7], i)
    L().counter(k, -3.6, -.4, 7.0, .75, floats=True)
    with k.at((-1.0, 1.05, 7.4), .2): P.till(k)
    for i in range(4):
        with k.at((-3.2 + i * .52, 1.05, 7.35)): P.ring(k, .13, beam=.2); 
        with k.at((-3.2 + i * .52, 1.12, 7.35)), k.moving(3 - i, .012): vase(k, .32, .11, hue[i + 1], i)
    for j, (x, zz) in enumerate(((1.6, 4.3), (-1.4, 4.9), (2.9, 6.9))):
        with k.finely(.7), k.at((x, 0, zz), j):
            with k.finely(1.4): L().island(k, .74)
            for q in range(6): 
                with k.at((np.cos(q * TURN / 6) * .52, .80, np.sin(q * TURN / 6) * .52), q): vase(k, .30 + .16 * luck(q, j), .11, hue[(q * 2 + j) % 7], q + j)
            for q in range(5): 
                with k.at((np.cos(q * TURN / 5) * .24, 1.166, np.sin(q * TURN / 5) * .24), q): P.bottle(k, .26, .045, hue[(q + j * 2) % 7], None, shape=q % 3)
    # (Drops of glass with light in them, in a long swarm under the ceiling.)
    for i in range(22):
        a = i * 2.39996; r = .28 * i ** .62; x, zz = .6 + np.cos(a) * r * 1.4, 5.0 + np.sin(a) * r; yy = 2.55 + .85 * luck(i, 5); c = ["#ffdca4", "#bff4ec", "#ffc27a", "#9fdcff"][i % 4]
        with k.finely(.6): k.tube([(x, yy + .16, zz), (x, 4.1, zz)], .003, "gold", GOLD, 3, 1); P.lamp_bubble(k, (x, yy, zz), .09 + .06 * luck(i, 3), c, 4.5)
    y = step(k, -.9, 4.1)
    for i, x in enumerate((-.5, .25, 1.0, 1.75, 2.5, 3.2, 3.8)):
        with k.at((x, y, 2.42 + .08 * (-1) ** i), i): vase(k, [.62, .40, .78, .46][i % 4], [.17, .20, .15, .22][i % 4], hue[(i * 3 + 1) % 7], i)


def garden(k):
    """Flowers: a living wall with blossoms that glow, bowls that hang full of green, a tree of coral under a bell of glass, pots to the door."""
    L().room(k, wall="#dde8da", base="#1f5a44", cove="#f4ffe0", floor="floor2", sides=False); facade(k, "arches", "#d5e8de", "pearl", "#1f5a44", "#f0ffe0", 81, "#12382c"); tint = ["#f6f1e4", "#ffb48a", "#8fe0dc", "#ff8f7a", "#ffe08a"]
    def pots(which):
        def fill(n, x0, x1, y, z):
            for i in range(4):
                with k.finely(.5), k.at((x0 + (i + .5) * (x1 - x0) / 4, y, z), i): vase(k, .15, .10, [TEAL, PEARL, "#c8643f", "#e8d8b0"][(i + n + which) % 4], 3); P.leafy(k, (0, .13, 0), 2, .22, i + n * 3 + which, hang=False, wide=.12); (lambda: [blossom_at(k, tint[(i + n + which) % 5], q, .20) for q in range(2)])() if (i + which) % 2 else None
        return fill
    walls(k, pots, 3, "#7fa890")
    # The living wall.
    zb = Z1 - .10; k.box((-4.3, .70, zb - .02), (4.3, SPRING - .05, zb + .06), "rough", "#123a2c", r=.02, small=False); k.box((-4.36, .62, zb - .22), (4.36, .72, zb + .06), "stone", PEARL, r=.02, small=False); k.box((-4.36, SPRING - .06, zb - .10), (4.36, SPRING + .02, zb + .06), "gold", GOLD, r=.01, small=False); g = blend([[0, "#0f3a2c"], [.5, "#2f7a52"], [1, "#a8cf8a"]])
    for i in range(760):
        x = -4.2 + 8.4 * luck(i, 1); yy = .78 + 2.1 * luck(i, 2); s = .13 + .15 * luck(i, 3); a = luck(i, 4) * 1.6 - .8; tip = .2 + .5 * (.5 + .5 * np.sin(x * 1.7 + yy * 2.2)) + .3 * luck(i, 5)
        c, d = np.sin(a), -np.cos(a); k.sheet(lambda u, v, x=x, yy=yy, s=s, c=c, d=d, i=i: (x + c * v * s + d * -(u - .5) * s * .6 * np.sin(np.clip(v * .9 + .08, 0, 1) * np.pi), yy + d * v * s + c * (u - .5) * s * .6 * np.sin(np.clip(v * .9 + .08, 0, 1) * np.pi), zb - .04 - .16 * np.sin(v * 2.0) - .05 * luck(i, 6)), 2, 2, "leaf", lambda u, v, tip=tip: g(np.clip(tip - .25 + .4 * v, 0, 1)), out=(0, .3, -1), small=True)
    for i in range(46):
        with k.at((-4.1 + 8.2 * luck(i, 11), .9 + 1.9 * luck(i, 12), zb - .22), 0, 1, -np.pi / 2 + .2): blossom(k, .07 + .06 * luck(i, 13), tint[i % 5])
    # The tree under its bell.
    with k.at((0, 0, 4.7)):
        k.lathe([[0, .82], [.12, .84], [.30, .70], [.42, .74], [.45, .72]], "stone", "#2a6a58", 48, small=False, soft=2); k.lathe([[.44, .735], [.46, .745], [.48, .72]], "gold", GOLD, 48); k.lathe([[.45, .70], [.50, .5], [.52, 0]], "rough", "#1c3a2a", 30)
        def grow(p, a, b, long, r, n):
            q = p + np.array([np.cos(a) * np.sin(b), np.cos(b), np.sin(a) * np.sin(b)]) * long; m = (p + q) / 2 + np.array([.04 * np.cos(a * 3), 0, .04 * np.sin(a * 3)]) * long * 2; k.tube([p, m, q], lambda t: r * (1 - .45 * t), "pearl", "#f3d9c8" if n else "#ffb48a", 6, 4)
            if n: [grow(q, a + s * (1.1 + luck(n, s)), min(1.25, b + .28 + .2 * luck(s, n)), long * .74, r * .56, n - 1) for s in (-1, 0, 1)]
            else: k.ball(q, .020, "glow", lin(["#ffd9a0", "#bff4ec"][int(abs(a * 7)) % 2], 2.6), 6, 4)
        for q in range(3): grow(np.array([0., .5, 0.]), q * TURN / 3 + .4, .24, .42, .05, 3)
        k.sheet(lambda u, v: (np.cos(u * TURN) * .70 * np.cos(np.clip(v * 2 - 1, 0, 1) * np.pi / 2), np.where(v < .5, .48 + 1.05 * v * 2, 1.53 + .60 * np.sin(np.clip(v * 2 - 1, 0, 1) * np.pi / 2)), np.sin(u * TURN) * .70 * np.cos(np.clip(v * 2 - 1, 0, 1) * np.pi / 2)), 40, 14, "glass", "#e4f6f0", away=(0, 1.2, 0)); k.ball((0, 2.16, 0), .04, "gold", GOLD, 12, 8)
    L().counter(k, -2.6, 2.6, 7.5, .75, dye="#e8e2d0")
    with k.at((1.9, 1.05, 7.9), .2): P.till(k)
    for i in range(5):
        with k.finely(.7), k.at((-2.1 + i * .82, 1.05, 7.86), i): vase(k, .28, .10, [PEARL, TEAL, "#c8643f"][i % 3], i % 2); [stem(k, tint[(i + q) % 5], q, .30) for q in range(7)]
    for e in (-1, 1):
        y = step(k, e * 3.32 - 1.15, e * 3.32 + 1.15)
        for i in range(4):
            with k.finely(.6), k.at((e * 3.32 - .84 + i * .56, y, 2.42), i): vase(k, .26, .13, [TEAL, "#e8d8b0", "#c8643f", PEARL][(i + (e > 0)) % 4], i); [stem(k, tint[(i + q // 3) % 5], q, .34, 1.35) for q in range(8)]
        for i, (x, zz, h) in enumerate(((3.6, 4.6, .55), (3.2, 5.3, .38), (3.9, 6.6, .62), (2.4, 6.3, .34))):
            with k.finely(.55), k.at((e * x, 0, zz), i): vase(k, h, h * .42, [PEARL, "#c8643f", TEAL, "#e8d8b0"][(i + (e > 0)) % 4], 1); P.leafy(k, (0, h * .9, 0), 8, .7, i + 5, hang=False, wide=.17)
    for i, (x, zz, yy) in enumerate(((-3.0, 3.6, 2.75), (3.0, 3.6, 2.75), (-1.7, 6.2, 2.9), (1.7, 6.2, 2.9), (0, 7.8, 2.85))):
        with k.finely(.55), k.at((x, yy, zz)): P.bowl(k, .19, .12, "glaze", [TEAL, PEARL][i % 2]); k.tube([(0, .10, 0), (0, 1.35, 0)], .005, "gold", GOLD, 4, 1); P.leafy(k, (0, .11, 0), 8, .62, i * 3)
    for x, zz in ((-1.7, 4.4), (1.7, 4.4)):
        with k.at((x, 0, zz)), k.moving(0, .02): P.hoop(k, (0, 3.1, 0), .42, "#f4ffe0")


def blossom_at(k, dye, q, h):
    with k.at((.05 * np.cos(q * 2.6), .13 + h, .05 * np.sin(q * 2.6)), q, 1, .3): k.tube([(0, -h, 0), (0, 0, 0)], .003, "leaf", "#3b6a4e", 3, 1); blossom(k, .055, dye)


def stem(k, dye, q, h, s=1.0):
    a = q * 2.39996; o = .055 + .10 * (q % 3) / 2; x, y, z = np.cos(a) * o, .24 + h * (.7 + .3 * luck(q, 6)), np.sin(a) * o; k.tube([(0, .2, 0), (x * .5, y * .65 + .06, z * .5), (x, y, z)], .003, "leaf", "#3b6a4e", 3, 3)
    with k.at((x, y, z), a, s, .35): blossom(k, .058, dye)


def pearls(k):
    """Pearls and gold: a great shell that holds one pearl, necklaces on busts in lit arches, cases with velvet, all in the dark of deep water."""
    L().room(k, wall="#1b4a55", base="#0c2a32", cove="#ffe2b8", floor="floor", sides=False); facade(k, "round", "#14414c", "lacquer", "#0c2a32", "#ffe6c0", 93, "#0a2228")
    def bust(h=.42, dye="#0d3440", q=0): k.lathe([[0, .10], [.012, .10], [.02, .03], [.07, .025]], "gold", GOLD, 16); k.lathe([[.06, .03], [.10, .115], [.20, .135], [.27, .11], [.31, .055], [.40, .048], [h, .05], [h + .004, 0]], "velvet", dye, 20, soft=2); string(.118, .285, 24 + q % 4 * 2, .010 + .002 * (q % 3), q)
    def string(r, y, n, s, q):
        for i in range(n):
            a = i * TURN / n
            if np.sin(a) > .35: continue
            front_ = np.clip(-np.sin(a), 0, 1); k.ball((np.cos(a) * r * (1 - .05 * front_), y - (.10 + .02 * (q % 3)) * front_ ** 1.6, np.sin(a) * r * 1.02 - .012 * front_), s * (1 + .5 * front_ ** 4), "pearl" if q % 4 != 3 else "gold", ["#fbf3e6", "#cfe8e6", "#f6d9c8", GOLD][q % 4], 5, 4)
    def lone(which):
        def fill(n, x0, x1, y, z):
            for i in range(3 if n else 2):
                with k.finely(.55), k.at((x0 + (i + .5) * (x1 - x0) / (3 if n else 2), y, z), 0, .95 if n else 1.15): bust(.36, ["#0d3440", "#efe6d6"][(i + n + which) % 2], i + n * 2 + which) if (i + n) % 3 != 2 else (P.stand(k, .16, .10), ring_heap(k))
        return fill
    walls(k, lone, 3, "#2a7a86"); 
    def one(n):
        def fill(_n, x0, x1, y, z):
            with k.at(((x0 + x1) / 2, y, z)): P.ring(k, .20, WARM, .4)
            with k.at(((x0 + x1) / 2, y + .16, z), 0, 1.5): bust(.42, ["#0d3440", "#efe6d6"][n % 2], n)
        return fill
    far(k, (-3.45, -1.725, 0, 1.725, 3.45), 1.42, one, 1, "#2f8a94", y0=1.15, y1=2.80); y, z = back_cupboard(k, "#0f3a45", many=9)
    # The great shell.
    with k.at((-1.4, 0, 4.9)):
        k.lathe([[0, .62], [.05, .63], [.09, .30], [.45, .22], [.62, .40], [.70, .44]], "gold", GOLD, 40, soft=2, small=False); k.lathe([[.09, .60], [.11, .59]], "glow", lin(WARM, 4), 40)
        with k.moving(1.2, 0):
            for along, face, long, wide in (((0, .10, -.995), (0, .995, .10), .98, 1.0), ((0, .93, .37), (0, .37, -.93), 1.02, 1.04)):
                def valve(u, v, along=np.array(along), face=np.array(face), long=long, wide=wide):
                    a = (u - .5) * 2.7; rib = np.abs(np.sin(u * 11 * np.pi)); far_ = v * long * (1 + .06 * rib * v); s_, c_ = np.sin(a) * far_ * wide, np.cos(a) * far_; o = .30 * v ** 2.2 - .06 * rib * v; p = np.array([0, .80, .46])[:, None] + along[:, None] * c_ + face[:, None] * o; return s_ + p[0], p[1], p[2]
                k.sheet(valve, 66, 9, "pearl", lambda u, v: lin("#f6cdb4") + (lin("#f4f6f0") - lin("#f6cdb4")) * np.clip(v * 1.2, 0, 1)[:, None], out=face, small=False)
            k.ball((0, 1.10, -.06), .22, "pearl", "#fdf6ec", 36, 20, small=False)
        with k.at((0, 0, 0)), k.moving(0, .02): P.hoop(k, (0, 2.85, 0), .62, "#ffe6c0")
    # Cases on slim legs, velvet in them.
    for j, (x, zz, w) in enumerate(((1.3, 4.2, .75), (3.0, 5.4, .62), (1.2, 6.2, .75))):
        with k.at((x, 0, zz), [-.1, -.5, .1][j]):
            for e in (-1, 1): k.tube([(e * (w - .12), 0, 0), (e * (w - .12), .82, 0)], .022, "gold", GOLD, 8, 1); k.box((e * (w - .12) - .12, 0, -.2), (e * (w - .12) + .12, .02, .2), "gold", GOLD, r=.006, small=True)
            k.box((-w, .82, -.27), (w, .90, .27), "lacquer", "#0f3a45", r=.02, small=False); k.box((-w + .03, .895, -.24), (w - .03, .915, .24), "velvet", "#0d3440", r=.006, small=False); L().case(k, -w, w, -.27, .27, .90, .26)
            for i in range(5):
                with k.at((-w + .16 + i * (2 * w - .32) / 4, .915, .02)): ring_heap(k, .6) if i % 2 else [k.ball((np.cos(a) * .06, .010, np.sin(a) * .085), .0095, "pearl", ["#fbf3e6", "#cfe8e6", "#f6d9c8"][i // 2 % 3], 6, 4) for a in arc(18, 0, TURN * 17 / 18)]
    L().counter(k, -2.9, .2, 7.6, .7, dye="#1d5a68")
    with k.at((-.3, 1.05, 7.95), .2): P.till(k)
    with k.at((-1.6, 1.05, 7.9)): P.disc(k, .22, .05, .02, lit=WARM); 
    with k.at((-1.6, 1.10, 7.9)): bust(.42, "#efe6d6", 1)
    y = step(k, -3.3, -.2, high=.62)
    for i, x in enumerate((-2.95, -2.35, -1.75, -1.15, -.55)):
        with k.at((x, y, 2.42)): bust(.46, ["#0d3440", "#efe6d6"][i % 2], i + 2) if i % 2 == 0 else (P.stand(k, .17, .14), ring_heap(k, 1, .14))
    for x, zz, r in ((1.3, 4.2, .45), (3.0, 5.4, .36), (1.2, 6.2, .42), (-1.4, 7.8, .5)):
        with k.at((x, 0, zz)), k.moving(0, .015): P.hoop(k, (0, 3.0, 0), r, "#ffe6c0")


def ring_heap(k, s=1.0, y=.10):
    """Rings and clasps of gold, a stone in each."""
    for q in range(5):
        a = q * 2.4
        with k.at((np.cos(a) * .07 * s, (y if s == 1 else 0) + .022, np.sin(a) * .07 * s), a, 1, np.pi / 2 - .3): k.tube([(np.cos(t) * .020, 0, np.sin(t) * .020) for t in arc(14, 0, TURN * 13 / 14)], .0035, "gold", GOLD, 5, 14, shut=True); k.ball((0, .0, -.024), .008, "glaze", ["#1d8a8c", "#c8503a", "#2f6fa8", "#e8f4ee"][q % 4], 6, 4)


def music(k):
    """Instruments: harps grown like shells, an organ of golden pipes over the far wall, drums, lutes, a wreath of chimes that turns."""
    L().room(k, wall="#efe4d2", base="#5a2f22", floor="floor2", sides=False); facade(k, "pair", PEARL, "pearl", "#5a2f22", "#ffdca8", 105, "#2c1712"); wood = ["#8a4a24", "#5a2f1c", "#b5753a"]
    def lute(q=0, s=1.0):
        with k.at((0, 0, 0), 0, s): k.ball((0, .16, 0), [.13, .16, .055], "wood", wood[q % 3], 20, 12); k.sheet(lambda u, v: (np.cos(u * TURN) * .034 * v, .17 + np.sin(u * TURN) * .034 * v, -.057 + 0 * u), 16, 1, "lacquer", DARK, out=(0, 0, -1), small=True); k.box((-.016, .28, -.045), (.016, .68, -.020), "wood", wood[(q + 1) % 3], r=.006, small=True); k.ball((0, .70, -.03), [.03, .035, .016], "gold", GOLD, 9, 6); [k.tube([(o, .07, -.064), (o, .68, -.052)], .0014, "gold", GOLD, 3, 1) for o in (-.009, -.003, .003, .009)]
    def drum(r, h, q=0): k.lathe([[0, r * .92], [h * .1, r], [h * .5, r * 1.06], [h * .9, r], [h, r * .97]], "wood", wood[q % 3], 26, soft=2, small=False); [k.lathe([[y, r * 1.0], [y + .015, r * 1.03], [y + .03, r * 1.0]], "gold", GOLD, 26) for y in (h * .08, h * .88)]; k.lathe([[h, r * .97], [h + .008, r * .9], [h + .006, 0]], "matte", "#f1e6d0", 26); [k.tube([(np.cos(a) * r * 1.03, h * .1, np.sin(a) * r * 1.03), (np.cos(a + .15) * r * 1.09, h * .5, np.sin(a + .15) * r * 1.09), (np.cos(a + .3) * r * 1.03, h * .9, np.sin(a + .3) * r * 1.03)], .004, "gold", GOLD, 4, 2) for a in arc(12, 0, TURN * 11 / 12)]
    def harp(h=1.7, q=0):
        pts = [(.55 * np.sin(t * 2.3) - .42, .06 + h * (1 - np.cos(t * 2.0)) / 1.42, 0) for t in arc(26, 0, 1)]; k.tube(pts, lambda t: .055 - .025 * t, "wood" if q % 2 else "pearl", wood[0] if q % 2 else PEARL, 10, 30); tip = np.array(pts[-1]); neck = [(tip[0], tip[1], 0), (tip[0] + .20, tip[1] + .13, 0), (tip[0] + .48, tip[1] + .10, 0), (tip[0] + .74, tip[1] - .12, 0)]; k.tube(neck, .038, "gold", GOLD, 10, 18); foot = [(-.46, .05, 0), (0, .03, 0), (tip[0] + .74, .10, 0)]; k.tube([(tip[0] + .74, tip[1] - .12, 0), (tip[0] + .80, h * .5, 0), (tip[0] + .70, .10, 0)], lambda t: .03 + .035 * t, "wood", wood[(q + 1) % 3], 10, 16); k.tube(foot, .05, "gold", GOLD, 9, 12)
        for i in range(17): t = (i + 1) / 18; a = np.array(foot[0]) + (np.array(foot[2]) - np.array(foot[0])) * t; j = t * 3; f = int(min(2, j)); b = np.array(neck[f]) + (np.array(neck[f + 1]) - np.array(neck[f])) * (j - f); k.tube([(a[0], .10, 0), (b[0], b[1], 0)], .0022, "gold", "#f0d090", 3, 1)
    def hung(which):
        def fill(n, x0, x1, y, z):
            for i in range(3):
                x = x0 + (i + .5) * (x1 - x0) / 3
                with k.finely(.7), k.at((x, y, z), .1 * (-1) ** i): lute(i + which, .98) if not n else ([lambda: drum(.13, .20, i), lambda: horn(k), lambda: bells(k)][(i + which + n) % 3])()
        return fill
    walls(k, hung, 2, "#c98a5a"); y, z = back_cupboard(k, "#5a2f1c", "wood")
    # The organ.
    k.box((-3.6, .96, Z1 - .50), (3.6, 1.30, Z1 - .02), "wood", wood[0], r=.02, small=False); k.box((-3.64, 1.29, Z1 - .53), (3.64, 1.33, Z1), "gold", GOLD, r=.008, small=False); N = 33
    for i in range(N):
        t = abs(i - (N - 1) / 2) / ((N - 1) / 2); h = 1.0 + 1.35 * (1 - t) ** 1.0 * (1 - .12 * np.cos(i * np.pi)) + .15 * np.cos(t * 9); x = -3.35 + i * 6.7 / (N - 1); r = .060 + .025 * (1 - t)
        with k.at((x, 1.33, Z1 - .28 + .07 * (i % 2))): k.lathe([[0, r * .4], [.12, r], [h, r], [h + .004, r * .8], [h - .1, r * .75]], "gold", GOLD if i % 2 else "#e6d2a0", 14, small=False); k.box((-r * .5, .16, -r - .004), (r * .5, .20, -r + .02), "lacquer", DARK, r=.002, small=True)
    k.sheet(lambda u, v: (-3.5 + 7 * u, 1.34 + .02 * v, Z1 - .46 + 0 * u), 1, 1, "glow", lin(WARM, 4), out=(0, 0, -1))
    with k.at((-1.5, 0, 4.7), .5): harp(1.75, 0); 
    with k.at((1.5, 0, 5.3), -.4): harp(1.45, 1)
    with k.at((3.3, 0, 7.0), -.8): harp(1.2, 0)
    for i, (x, zz, r, h) in enumerate(((-3.6, 3.6, .30, .62), (-3.2, 4.3, .22, .45), (3.5, 4.3, .34, .5), (-3.5, 6.6, .38, .4))):
        with k.at((x, 0, zz)): drum(r, h, i)
    L().counter(k, -1.6, 1.6, 7.6, .7)
    with k.at((1.1, 1.05, 7.95), .2): P.till(k)
    with k.at((-.9, 1.05, 7.9)): bells(k, 1.6)
    with k.at((.1, 1.05, 7.95), .3): horn(k, 1.5)
    y = step(k, -.9, 4.1)
    for i, x in enumerate((-.4, .4, 1.2, 2.0, 2.8, 3.6)):
        with k.at((x, y, 2.45), .15 * (-1) ** i, 1.25): [lambda: lute(i, .95), lambda: horn(k, 1.3), lambda: drum(.17, .24, i)][i % 3]()
    with k.at((0, 0, 4.4)), k.moving(1.0, .02):
        P.hoop(k, (0, 3.18, 0), .72, "#ffe2b8")
        for i in range(24): a = i * TURN / 24; h = .22 + .34 * abs(np.sin(i * .9)); x, zz = np.cos(a) * .72, np.sin(a) * .72; k.tube([(x, 3.14, zz), (x, 3.05, zz)], .002, "gold", GOLD, 3, 1); k.tube([(x, 3.05, zz), (x, 3.05 - h, zz)], .014, "gold", "#f0d090", 7, 1)
    for x, zz in ((-2.8, 5.6), (2.8, 5.6), (0, 7.4)): P.lamp_bubble(k, (x, 2.85, zz), .16)


def horn(k, s=1.0):
    """A shell with a mouth of gold, to be blown."""
    with k.at((0, .10 * s, 0), 0, s):
        def fn(u, v): t = v; a = t * 2.6 * TURN; R = .10 * (1 - .82 * t); w = .075 * (1 - .85 * t); c = u * TURN; return np.cos(a) * (R * .55 + np.cos(c) * w) - .02, np.sin(a) * (R * .55 + np.cos(c) * w), .16 * t - .06 + np.sin(c) * w
        k.sheet(fn, 12, 40, "pearl", lambda u, v: lin("#f6e2cc") + (lin("#c98a6a") - lin("#f6e2cc")) * v[:, None], small=True)
    k.box((-.07 * s, 0, -.05 * s), (.07 * s, .02 * s, .05 * s), "wood", "#5a2f1c", r=.005, small=True); k.box((-.008 * s, .02 * s, -.008 * s), (.008 * s, .05 * s, .008 * s), "gold", GOLD, r=.002, small=True)


def bells(k, s=1.0):
    """Five bells in a frame."""
    with k.at((0, 0, 0), 0, s):
        k.tube([(-.16, 0, 0), (-.16, .24, 0), (-.10, .29, 0), (.10, .29, 0), (.16, .24, 0), (.16, 0, 0)], .009, "wood", "#5a2f1c", 7, 20)
        for i in range(5): x = -.115 + i * .0575; r = .026 - .003 * i; k.tube([(x, .285, 0), (x, .23, 0)], .0015, "gold", GOLD, 3, 1); ball_bell(k, x, .23, r)


def ball_bell(k, x, y, r):
    with k.at((x, y, 0)): k.lathe([[-r * 2.4, r * 1.15], [-r * 2.1, r * .95], [-r * .8, r * .75], [-r * .1, r * .3], [0, 0]], "gold", GOLD, 12)


lamps = lambda *rows, colour="#ffe4c2": [dict(at=(x, y, z), power=p, colour=colour, size=.3) for x, y, z, p in rows]
STREET = dict(
    tea=dict(make=tea, lamps=lamps((-3.0, 2.5, 4.0, 26), (0, 2.6, 4.75, 26), (3.0, 2.5, 4.0, 26), (-2, 2.5, 7.2, 26), (2, 2.5, 7.2, 26))),
    library=dict(make=library, lamps=lamps((-1.3, 3.0, 4.5, 44), (.9, 2.9, 7.6, 40), (3.0, 2.9, 5.0, 24), (-3.2, 2.9, 7.4, 22))),
    medicine=dict(make=medicine, lamps=lamps((-1.6, 2.9, 5.6, 34), (1.6, 2.9, 5.6, 34), (0, 2.9, 4.0, 30), (0, 2.9, 8.2, 26), colour="#fff2e2")),
    shipyard=dict(make=shipyard, lamps=lamps((-2.4, 2.95, 6.0, 40), (0, 3.0, 5.8, 36), (2.4, 2.95, 6.0, 40), (0, 2.9, 3.0, 30), (0, 2.9, 8.7, 24), colour="#fff0e0")),
    glass=dict(make=glass, lamps=lamps((1.6, 2.6, 4.3, 34), (-1.4, 2.6, 4.9, 34), (2.4, 2.6, 7.0, 26), (-2.4, 2.6, 7.0, 26), (1.4, 2.8, 2.6, 18), colour="#ffecd6")),
    garden=dict(make=garden, lamps=lamps((-1.8, 2.95, 4.4, 40), (1.8, 2.95, 4.4, 40), (-1.8, 2.7, 7.6, 32), (1.8, 2.7, 7.6, 32), (0, 1.2, 4.7, 8), colour="#fff0d8")),
    pearls=dict(make=pearls, lamps=lamps((-1.4, 2.7, 4.6, 44), (1.3, 2.8, 4.2, 40), (3.0, 2.8, 5.4, 30), (0, 2.8, 7.4, 44), (-1.7, 2.6, 2.6, 18), colour="#ffe9cc")),
    music=dict(make=music, lamps=lamps((-1.4, 2.9, 4.2, 40), (1.6, 2.9, 4.8, 40), (0, 2.8, 7.4, 34), (1.8, 2.8, 2.6, 18), (0, 2.6, 8.9, 16))),
)
for one in STREET.values(): one.update(counter=None, sheet=768)
