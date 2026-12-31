# Open Historia — made worlds: the restaurant of the Liss (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# A hall as wide as a whole house behind its three round openings (src/Game/Space/made/doings/liss/fronts.js), shaped in the measures of that house as arms.py is: x to the right as he looks in, z from the front, metres; laid down with its middle at z 10.
# The sea behind the far wall moves and is not in it: doings/liss/rooms.js. The tables stand at FOOD_TABLES and the dishes on the counter at FOOD_SHOWN there; what stops him: doings/liss/solid.js FOOD. Whatever is moved here moves there too.
import numpy as np
import arms as A
import homes as H
import parts as P
from art import place
from clay import TURN, blend, lin, luck

GOLD, BRONZE, PEARL, DARK, TEAL, STONE, LIT = P.GOLD, P.BRONZE, P.PEARL, P.DARK, P.TEAL, A.STONE, A.LIT
WARM, SAND, SEA, CORAL = "#ffdcaa", "#eadcc2", "#12454c", "#c8643f"
arc, X, SPRING, HIGH, MID, vault, turned = P.arc, A.X, A.SPRING, A.HIGH, A.MID, A.vault, A.turned
Z0, ZB, RIBS, TABLES = 1.92, 18.62, (2.14, 3.1, 7.3, 11.5, 15.0, 18.45), [(-6.2, 5.2), (-6.2, 9.4), (6.2, 5.2), (6.2, 9.4)]
# (Tables for two in the middle of the hall; their chairs stand NEAR before and behind them. And the chairs along the window.)
PAIRS, NEAR, ALONG = [(e * x, z) for e in (-1, 1) for x, z in ((2.9, 5.1), (2.9, 8.0), (2.9, 10.9))], .82, (5.15, 5.95, 6.75, 7.55)


def swimmer(k, l=.3, dye="#ffd9a0", mat="glaze", bend=.25):
    """A small fish that swims along -z: body, tail and fins, thin as glass."""
    c = lin(dye) if isinstance(dye, str) else dye
    k.sheet(lambda u, v: (np.cos(u * TURN) * l * .11 * np.sin(np.clip(v * .96 + .04, 0, 1) * np.pi) ** .7 * (1 - .25 * v) + bend * l * (v - .3) ** 2, np.sin(u * TURN) * l * .22 * np.sin(np.clip(v * .96 + .04, 0, 1) * np.pi) ** .8 * (1 - .3 * v), (v - .45) * l), k.less(10, 5), k.less(9, 5), mat, lambda u, v: c * (.75 + .5 * (np.sin(u * TURN) > 0))[:, None], away=(0, 0, 0), small=False)
    for e in (-1, 1): k.sheet(lambda u, v: (bend * l * (.25 + .3 * u + .1) ** 2, e * u * l * (.10 + .20 * v), l * (.50 + .30 * u + .06 * v)), 3, 2, mat, c, out=(1, 0, 0), small=False); k.sheet(lambda u, v: (bend * l * (.25 + .3 * u + .1) ** 2, e * u * l * (.10 + .20 * v), l * (.50 + .30 * u + .06 * v)), 3, 2, mat, c, out=(-1, 0, 0), small=False)
    for o in (1, -1): k.sheet(lambda u, v: (.004 * o, l * (.16 + .16 * v * np.sin(u * np.pi)), l * (-.15 + .5 * u + .12 * v)), 4, 1, mat, c, out=(o, 0, 0), small=False)


def kelp(k, h=1.2, seed=0, dye=None):
    """A blade of weed that stands in the water."""
    g = blend([[0, "#0d3a34"], [.6, "#2a8a70"], [1, "#b8e8b8"]]) if dye is None else dye; p = seed * 1.7
    for q in range(3):
        a = p + q * 2.1; w = .035 + .02 * luck(q, seed); top = h * (.65 + .35 * luck(q, seed, 2)); x0 = .05 * np.cos(a); k.sheet(lambda u, v: (x0 + .09 * np.sin(v * 5 + a) * v + (u - .5) * w * 2 * np.sin(np.clip(v * .94 + .05, 0, 1) * np.pi) ** .5 * (1 + .3 * np.sin(v * 40)), v * top, .03 * np.cos(v * 4 + a) + .02 * q), 2, 14, "leaf", lambda u, v: g(v), out=(0, 0, -1), small=False)


def coral(k, r=.16, dye=CORAL, seed=0):
    """A fan of coral: arms that part and part again."""
    c0, c1 = lin(dye), lin("#ffe3cc")
    def grow(p, a, l, w, n):
        q = p + np.array([np.sin(a), np.cos(a), .12 * np.sin(a * 5 + n)]) * l; k.tube([p, (p + q) / 2 + [.02 * l * n, 0, 0], q], lambda t: w * (1 - .3 * t), "matte", c0 + (c1 - c0) * (1 - n / 3), 5, 2, small=False)
        if n: [grow(q, a + s * (.36 + .2 * luck(n, s, seed)), l * .78, w * .68, n - 1) for s in (-1, 1)]
    for s in (-.5, .05, .55): grow(np.array([s * r * .2, 0., 0.]), s, r * .55, r * .085, 3)


# The hall. ---------------------------------------------------------------------------------------------------------------------------------------------------
def shell_room(k):
    n, m = 8, 8; w, d = 2 * X / n, (ZB - 1.86) / m
    for i in range(n):
        for j in range(m): a, b = i % 2, j % 2; k.flat((-X + i * w, 0, 1.86 + j * d), (-X + (i + 1) * w, 0, 1.86 + j * d), (-X + i * w, 0, 1.86 + (j + 1) * d), "polish", "#a8aca0", out=(0, 1, 0), small=False, uv=lambda u, v, a=a, b=b: place("floor2", .0006)(1 - u if a else u, 1 - v if b else v))
    k.flat((-9.98, -.004, 1.25), (9.98, -.004, 1.25), (-9.98, -.004, 1.87), "stone", STONE, out=(0, 1, 0), nu=8, small=False); k.box((-9.2, -.004, 1.85), (9.2, .009, 1.89), "gold", GOLD, r=.003, small=False)
    with k.at((0, 0, 7.4)):
        polar = lambda u, r, y=.008: (np.cos(u) * r, y + 0 * u, np.sin(u) * r); many = 16
        k.sheet(lambda u, v: polar(u * TURN, 1.42 + 1.62 * v), 96, 3, "polish", "#2c5a60", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(.5 + .48 * np.cos(u * TURN) * (.47 + .53 * v), .5 + .48 * np.sin(u * TURN) * (.47 + .53 * v)))
        k.sheet(lambda u, v: polar(u * TURN, 1.40 * v, .010), 48, 3, "polish", "#e2dccf", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(.5 + .3 * np.cos(u * TURN) * v, .5 + .3 * np.sin(u * TURN) * v))
        # (Waves of gold laid into the dark ring, one behind the other.)
        for q in range(many):
            a = q * TURN / many
            for s in (.0, .5, 1.0): k.sheet(lambda u, v, a=a, s=s: polar(a + (u - .5) * TURN / many + (0 if s != .5 else TURN / many / 2), 1.62 + s * .92 + .26 * np.sin(u * np.pi) + (v - .5) * .022, .0125), 10, 1, "gold", GOLD, out=(0, 1, 0), small=False)
        for r, w_ in ((1.41, .035), (3.05, .05)): k.lathe([[0, r + w_], [.014, r + w_ * .8], [.014, r - w_ * .8], [0, r - w_]], "gold", GOLD, 96, small=False)
        k.lathe([[.006, 3.16], [.012, 3.15], [.012, 3.13], [.006, 3.12]], "line", lin(WARM, 4.0), 96)
    for e in (-1, 1):
        # (A base of dark green stone in flutes, a rail of white and gold, a ledge that hides light, ribs of white.)
        k.box((e * (X + .02), 0, 1.86), (e * (X - .06), .14, ZB), "stone", STONE, r=.01, small=False); P.fluted(k, (e * (X - .02), 1.9), (e * (X - .02), ZB), .14, 1.10, (-e, 0), "lacquer", SEA, .15, .022); k.box((e * (X + .02), 1.10, 1.86), (e * (X - .08), 1.15, ZB), "stone", PEARL, r=.012, small=False); k.box((e * X, 1.085, 1.86), (e * (X - .065), 1.10, ZB), "gold", GOLD, r=.004, small=False)
        k.box((e * (X + .02), SPRING - .13, 1.86), (e * (X - .26), SPRING - .03, ZB), "shell", PEARL, r=.035, small=False); k.box((e * (X - .25), SPRING - .03, 1.86), (e * (X - .27), SPRING + .06, ZB), "gold", GOLD, r=.007, small=False); k.flat((e * (X - .04), SPRING - .02, 1.95), (e * (X - .04), SPRING - .02, ZB - .05), (e * (X - .19), SPRING - .02, 1.95), "glow", lin(WARM, 4.2), out=(0, 1, 0))
        for z in (5.2, 9.4): sea_window(k, e, z)
        cellar(k, e, 13.25); stores(k, e, 16.72)
        with k.at((e * X, 0, 2.62), e * np.pi / 2): k.flat((-.55, 1.12, 0), (.55, 1.12, 0), (-.55, SPRING, 0), "shell", SAND, out=(0, 0, -1), small=False)
        for z in RIBS:
            k.box((e * (X + .05), 0, z - .17), (e * (X - .20), SPRING + .03, z + .17), "pearl", PEARL, r=.05, small=False); k.box((e * X, 0, z - .20), (e * (X - .24), .30, z + .20), "stone", STONE, r=.02, small=False); k.box((e * X, .30, z - .19), (e * (X - .225), .325, z + .19), "gold", GOLD, r=.006, small=False); [k.box((e * (X - .195), .36, z + q - .008), (e * (X - .208), SPRING, z + q + .008), "gold", GOLD, r=.003, small=False) for q in (-.11, .11)]
            # (On each rib a shell that holds a light.)
            with k.at((e * (X - .20), 2.02, z), e * np.pi / 2): k.sheet(lambda u, v: (np.sin((u - .5) * 2.4) * v * .20, np.cos((u - .5) * 2.4) * v * .24 * (1 + .05 * np.abs(np.sin(u * 7 * np.pi)) * v), -.03 - .10 * v ** 1.6 + .015 * np.abs(np.sin(u * 7 * np.pi)) * v), 42, 5, "pearl", lambda u, v: lin("#ffd2a0") + (lin(PEARL) - lin("#ffd2a0")) * v[:, None], out=(0, 0, -1), small=False); k.ball((0, .035, -.10), .05, "glow", lin("#ffdca4", 6), 12, 8); k.lathe([[-.05, 0], [-.04, .03], [-.01, .045], [0, .03]], "gold", GOLD, 14)
    # The ceiling, grooved like a shell between ribs, light climbing up it.
    prof = lambda v: (np.interp(v, [0, .12, .5, .88, 1], [0, .20, .23, .20, 0]), np.interp(v, [0, .12, .5, .88, 1], [-.17, -.15, 0, .15, .17]))
    for a, b in zip(RIBS, (*RIBS[1:], ZB + .1)):
        g = max(1, int(round((b - a) / .7))); dent = lambda v: .09 * np.abs(np.sin(v * g * np.pi)) ** .8
        k.sheet(lambda u, v, a=a, b=b, dent=dent: (vault(u)[0] * (1 + dent(v) / X), vault(u)[1] + dent(v) * np.sin(np.pi * u) ** .3, a + (b - a) * v), 52, g * 7, "shell", "#efe6d2", small=False); turned(k, (0, 1.5, (a + b) / 2))
        for q in range(1, g): k.tube([(vault(u)[0] * (1 - .012 / X), vault(u)[1] - .012, a + (b - a) * q / g) for u in arc(37, .03, .97)], .010, "gold", GOLD, 5, 36)
    for z in RIBS:
        k.sheet(lambda u, v, z=z: (vault(u)[0] * (1 - prof(v)[0] / X), vault(u)[1] - prof(v)[0] * np.sin(np.pi * u) ** .3, z + prof(v)[1]), 56, 8, "pearl", PEARL, small=False); turned(k, (0, 1.5, z)); [k.tube([(vault(u)[0] * (1 - .226 / X), vault(u)[1] - .226 * np.sin(np.pi * u) ** .3, z + q) for u in arc(45, .001, .999)], .011, "gold", GOLD, 5, 44) for q in (-.11, .11)]
    # The front from inside: white round its three openings, a ring of gold about each; and where the hall is narrower than the openings, a panel for the street.
    def hole(u, x, o): t = np.asarray(u, float) * 3; r = 2.75; s = np.clip(t - 1, 0, 1) * np.pi; return np.where(t < 1, x - r - o, np.where(t > 2, x + r + o, x - np.cos(s) * (r + o))), np.where(t < 1, 2.26 * t, np.where(t > 2, 2.26 * (3 - t), 2.26 + np.sin(s) * (1.98 + o)))
    for x in (-6.5, 0, 6.5):
        k.sheet(lambda u, v: (lambda p, q: (np.clip(p[0] + (q[0] - p[0]) * v, -X, X), p[1] + (q[1] - p[1]) * v, Z0 + 0 * u))(hole(u, x, .03), (lambda t: (np.where(t < 1, x - 3.25, np.where(t > 2, x + 3.25, x - 3.25 + 6.5 * np.clip(t - 1, 0, 1))), np.where(t < 1, 4.9 * t, np.where(t > 2, 4.9 * (3 - t), 4.9))))(np.asarray(u) * 3)), 60, 2, "shell", SAND, out=(0, 0, 1), small=False)
        k.tube([(float(p), float(q), Z0 + .02) for p, q in (hole(np.array(t), x, .10) for t in arc(61)) if abs(p) < X], .022, "gold", GOLD, 6, 60)
    k.sheet(lambda u, v: (vault(u)[0], np.minimum(4.88, vault(u)[1]) * (1 - v) + vault(u)[1] * v, Z0 + 0 * u), 60, 3, "shell", SAND, out=(0, 0, 1), small=False); k.box((-7.7, 4.86, Z0 - .02), (7.7, 4.92, Z0 + .08), "gold", GOLD, r=.02, small=False)
    for e in (-1, 1): P.fluted(k, (e * (X - .04), Z0), (e * 9.98, Z0), .02, 4.9, (0, -1), "lacquer", SEA, .15, .022); [k.box((e * (X - .04), y, Z0 - .04), (e * 9.98, y + .03, Z0), "gold", GOLD, r=.006, small=False) for y in (.30, 3.0)]


def sea_window(k, e, z, X=X, SPRING=SPRING, wall=PEARL):
    """Behind a table: an arch like a window into the sea, weed and coral in it, small fish that hang in the light."""
    def fill(_n, x0, x1, y, q):
        b = q + .20; lo, hi = lin("#8ff0e4", .95), lin("#12586a", .45); k.sheet(lambda u, v: (-1.24 + 2.48 * u, y + 1.52 * v, b + 0 * u), 2, 10, "line", lambda u, v: lo + (hi - lo) * (v ** .7)[:, None], out=(0, 0, -1))
        k.sheet(lambda u, v: (-1.22 + 2.44 * u, y + (.05 + .05 * np.sin(u * 9 + z)) * (1 - (1 - v) ** 2), q - .20 + .40 * v), 24, 4, "rough", "#d9c39a", out=(0, 1, 0), small=False)
        for i in range(9):
            with k.at((-1.10 + i * .27 + .06 * luck(i, int(z)), y + .04, q + .02 + .10 * luck(i, 3))): kelp(k, (.55 + .75 * abs(np.cos(i * 1.1 + z))) * (.75 if abs(i - 4) > 3 else 1), i + int(z * 3))
        for i, (x, s, d) in enumerate(((-.72, .34, CORAL), (.30, .28, "#e8b26a"), (.88, .36, "#d9826a"))):
            with k.at((x, y + .06, q - .06), i): coral(k, s, d, i + int(z))
        for i in range(6): k.ball((-1.05 + i * .42 + .1 * luck(i, 7), y + .06, q - .13), .035 + .03 * luck(i, 8), "matte", ["#6f8f8c", "#e6d8bc", "#3f6a6a"][i % 3], 9, 5, .7)
        with k.finely(.7), k.moving(0, .035):
            for i in range(4):
                with k.at((-.8 + i * .5, y + .55 + .22 * np.sin(i * 2.2 + z), q - .05), 1.45 if (i + int(z)) % 2 else -1.45): swimmer(k, .20 + .06 * (i % 2), ["#ffb45a", "#fff0d8", "#ff8a5a"][(i + int(z)) % 3])
    with k.at((e * X, 0, z), e * np.pi / 2): P.niche(k, 0, 1.22, 2.80, 0, 2.62, .56, 1, SEA, wall, WARM, fill, .55, (-2.10, 2.10, 1.12, SPRING))


def cellar(k, e, z):
    """What is drunk here: carafes with light in them, bottles that lie and stand, glasses on their heads."""
    juice = ["#5fe0dc", "#ffb95a", "#ff8a6a", "#b8e87a"]
    def fill(n, x0, x1, y, q):
        m = [9, 9, 10, 8][n]
        for i in range(m):
            x = x0 + (i + .5) * (x1 - x0) / m
            with k.finely(.6), k.at((x, y, q), i * 1.3):
                if n == 0: P.bottle(k, .34, .052, ["#1d6a5c", "#7a3b1a", "#17454f"][i % 3], i, shape=i % 3)
                elif n == 1: c = juice[(i // 3 + (e > 0)) % 4]; k.lathe([[0, .05], [.01, .062], [.10, .066], [.18, .03], [.27, .022], [.30, .034]], "glass", "#eafaf6", 16, soft=2); k.lathe([[.012, .05], [.09, .058], [.115, 0]], "glow", lin(c, 1.7), 14); k.lathe([[.27, .026], [.275, .030], [.285, .026]], "gold", GOLD, 12)
                elif n == 2: k.lathe([[0, .034], [.004, .032], [.008, .005], [.09, .005], [.12, .034], [.19, .038]], "glass", "#eefaf8", 12); k.lathe([[.188, .0385], [.194, .0375]], "gold", GOLD, 12)
                else: P.bottle(k, .30, .045, ["#c9b27a", "#1d6a5c", "#7a3b1a", "#2f6a72"][(i * 3) % 4], i + 2, shape=(i + 1) % 3)
    with k.at((e * X, 0, z), e * np.pi / 2): P.niche(k, 0, 1.22, 2.84, 0, 2.7, .40, 4, "#7a4a2a", PEARL, WARM, fill, .30, (-1.75, 1.75, 1.12, SPRING))


def stores(k, e, z):
    """Beside the kitchen: bowls in piles, jars, herbs, baskets of what the sea gives."""
    def fill(n, x0, x1, y, q):
        for i in range(7):
            x = x0 + (i + .5) * (x1 - x0) / 7; t = (i + n * 2 + (e > 0)) % 5
            with k.finely(.45), k.at((x, y, q), i):
                if t == 0: [P.bowl(k, .13 - .004 * j, .06, "glaze", [PEARL, TEAL][(i + j) % 2]) if j == 3 else k.lathe([[.018 * j, .06], [.018 * j + .03, .12], [.018 * j + .034, .125]], "glaze", [PEARL, TEAL][(i + j) % 2], 20) for j in range(4)]
                elif t == 1: P.jar(k, .22, .075, ["#d8842c", "#7a9a4a", "#b8402a", "#e8d3a0"][(i + n) % 4], label=i)
                elif t == 2: P.bowl(k, .14, .07, "glaze", TEAL); P.leafy(k, (0, .07, 0), 6, .26, i + n * 3, hang=False, wide=.10)
                elif t == 3: P.bowl(k, .15, .07, "wood", "#8a5a2a"); [k.ball((np.cos(a) * .075, .085, np.sin(a) * .075), .04, "wet", ["#c9452e", "#e8b23a", "#5aa8a0"][(i + n) % 3], 9, 6) for a in arc(6, 0, TURN * 5 / 6)]; k.ball((0, .125, 0), .042, "wet", ["#c9452e", "#e8b23a", "#5aa8a0"][(i + n) % 3], 9, 6)
                else: P.tin(k, .07, .17, i + n)
    with k.at((e * X, 0, z), e * np.pi / 2): P.niche(k, 0, 1.22, 2.84, 0, 2.7, .40, 4, "#1d5a5e", PEARL, WARM, fill, .30, (-1.75, 1.75, 1.12, SPRING))


def seats(k, x, z, q, dye=None):
    """A seat of velvet bent round its table, its back like a scallop: high in the middle, in grooves; the table a round stone in the air, laid for four."""
    turn = np.pi / 2 if x < 0 else -np.pi / 2; dye = dye or ["#1f6a6e", "#b4553a"][q % 2]; N = 15
    def at(u, o, y): a = turn + np.pi + (u - .5) * np.pi * 1.25; return x + np.sin(a) * (1.15 + o), y, z - np.cos(a) * (1.15 + o)
    rib = lambda u: np.abs(np.sin(u * N * np.pi)); tall = lambda u: .92 + .34 * np.sin(np.pi * u) ** 1.3
    # (Foot, seat, back; then what the back shows to the wall, and its edge of gold.)
    k.sheet(lambda u, v: at(u, np.interp(v, [0, 1], [-.20, -.22]), .02 + .12 * v), 40, 1, "stone", STONE, away=(x + (1.4 if x < 0 else -1.4) * -1, .3, z), small=False); turned(k, (x, .1, z))
    k.sheet(lambda u, v: at(u, np.interp(v, [0, .14, .3, .45, .8, 1], [-.24, -.30, -.29, -.22, .05, .22]) - .012 * rib(u) * (v < .4), np.interp(v, [0, .14, .3, .45, .8, 1], [.13, .22, .36, .455, .475, .46])), N * 6, 12, "velvet", dye, small=False); turned(k, (x, 1.6, z))
    k.sheet(lambda u, v: at(u, .20 + .16 * v ** 1.5 - .055 * rib(u) ** .7 * np.sin(np.clip(v * .9 + .1, 0, 1) * np.pi) ** .5, .44 + (tall(u) * (1 + .035 * rib(u) * v) - .44) * v), N * 6, 10, "velvet", lambda u, v: lin(dye) * (.62 + .45 * rib(u) ** .6)[:, None], small=False); turned(k, (x, 1.2, z))
    k.sheet(lambda u, v: at(u, .43 - .03 * (1 - v), .02 + (tall(u) - .02) * v), 48, 3, "lacquer", SEA, small=False); turned(k, (x, .5, z)); k.sheets[-1]["n"] = -k.sheets[-1]["n"]; k.sheets[-1]["q"] = k.sheets[-1]["q"][:, ::-1]
    k.tube([tuple(float(c) for c in at(np.array(t), .395, tall(np.array(t)) * (1 + .035 * rib(np.array(t))) + .012)) for t in arc(N * 5 + 1)], .036, "gold", GOLD, 7, N * 5); k.tube([tuple(float(c) for c in at(np.array(t), -.265, .135)) for t in arc(41)], .012, "line", lin(WARM, 3.5), 5, 40)
    for u in (0, 1): k.ball(tuple(float(c) for c in at(np.array(float(u)), .39, .925)), .044, "gold", GOLD, 10, 7); k.sheet(lambda p, v, u=u: at(u + 0 * p, -.29 + .725 * p, .03 + v * (np.interp(-.29 + .725 * p, [-.29, -.26, -.22, .05, .19, .22, .28, .36, .435], [.30, .42, .455, .475, .46, .52, .74, .92, .93]) - .03)), 16, 4, "velvet", dye, small=False, away=at(np.array(.5), .1, .3))
    for t, d in ((.24, PEARL), (.76, "#d9b26a")):
        c = at(np.array(t), .13, .60); a = turn + np.pi + (t - .5) * np.pi * 1.25
        with k.at(tuple(float(v) for v in c), -a, 1, .30): k.ball((0, 0, 0), [.20, .17, .075], "silk", d, 18, 10)
    with k.at((x, 0, z), q):
        P.disc(k, .64, .76, lit=WARM)
        with k.at((0, .76, 0)): k.lathe([[0, .075], [.012, .078], [.03, .03], [.05, .04]], "gold", GOLD, 18); k.lathe([[.05, .036], [.10, .062], [.16, .052], [.20, .03]], "glass", "#fff2dc", 16, soft=2); k.ball((0, .10, 0), .022, "glow", lin("#ffcf8a", 7), 9, 6)
        for j in range(4):
            a = j * TURN / 4 + .4; c, s = np.cos(a), np.sin(a)
            with k.finely(.8), k.at((c * .40, .762, s * .40), -a + np.pi / 2):
                k.lathe([[0, .08], [.006, .10], [.012, .135], [.015, .135], [.010, .10], [.0115, 0]], "glaze", [PEARL, "#1f6a6e"][j % 2], 24); k.lathe([[.0125, .137], [.0165, .1355]], "gold", GOLD, 24); [lambda: (P.bunch(k, .15, .012, seed=j + q, many=20)), lambda: [k.ball((.045 * np.cos(b), .03, .045 * np.sin(b)), .026, "wet", ["#e8925a", "#f2d9b0"][i % 2], 9, 6) for i, b in enumerate(arc(5, 0, TURN * .8))], lambda: k.sheet(lambda u, v: (np.cos(u * TURN) * .075 * (1 - v), .012 + .035 * v + .012 * np.sin(u * TURN * 5) * (1 - v), np.sin(u * TURN) * .075 * (1 - v)), 24, 4, "wet", "#c86a3a", away=(0, -.1, 0), small=True), lambda: P.leafy(k, (0, .015, 0), 4, .09, j, hang=False, wide=.05)][(j + q) % 4]()
                for o, l in ((-.165, .15), (.165, .16)): k.box((o - .005, .003, -l / 2), (o + .005, .007, l / 2), "gold", GOLD, r=.002, small=True); k.ball((o, .006, -l / 2), [.012, .003, .022], "gold", GOLD, 8, 4)
            with k.finely(.8), k.at((np.cos(a + .55) * .47, .762, np.sin(a + .55) * .47)): k.lathe([[0, .032], [.004, .030], [.008, .005], [.075, .005], [.10, .030], [.16, .036]], "glass", "#eefaf8", 14); k.lathe([[.088, .012], [.10, .027], [.128, .031], [.129, 0]], "glow", lin(["#5fe0dc", "#ffb14a"][(j + q) % 2], 1.3), 12)


def chair(k, dye):
    """A chair on one gold foot, its back a scallop in grooves. Who sits in it looks to -z."""
    N = 9; rib = lambda u: np.abs(np.sin(u * N * np.pi)); at = lambda u, o, y: (np.sin((u - .5) * 2.7) * (.235 + o), y, np.cos((u - .5) * 2.7) * (.235 + o))
    k.lathe([[0, .20], [.012, .195], [.03, .06], [.06, .028], [.34, .024], [.38, .07], [.40, .16]], "gold", GOLD, 24, soft=2, small=False); k.lathe([[.385, .19], [.40, .235], [.44, .25], [.475, .235], [.488, .15], [.49, 0]], "velvet", dye, 28, soft=2, small=False)
    tall = lambda u: .52 + .36 * np.sin(np.pi * np.clip(u * .94 + .03, 0, 1)) ** .8
    for o, m, out in ((0, "velvet", (0, .8, 0)), (.045, "pearl", None)): k.sheet(lambda u, v: at(u, o + .06 * v ** 1.5 - .018 * rib(u) * (o == 0), .43 + (tall(u) + .012 * rib(u) - .43) * v), N * 4, 5 if o == 0 else 2, m, (lambda u, v: lin(dye) * (.62 + .45 * rib(u) ** .6)[:, None]) if o == 0 else PEARL, small=False); (H.facing(k, (0, .8, -.1)) if o == 0 else H.facing(k, (0, .8, 9)))
    k.tube([tuple(float(c) for c in at(np.array(t), .083, tall(np.array(t)) + .012 * rib(np.array(t)) + .004)) for t in arc(N * 3 + 1)], .017, "gold", GOLD, 5, N * 3)


def served(k, q, r=.27):
    """A place at table: plate, what is on it, gold beside it, a glass, a folded cloth. Whoever eats sits at +z of it."""
    k.lathe([[0, .08], [.006, .10], [.012, .135], [.015, .135], [.010, .10]], "glaze", [PEARL, "#1f6a6e"][q % 2], 26); k.sheet(lambda u, v: (np.cos(u * TURN) * .101 * v, .010 + 0 * u, np.sin(u * TURN) * .101 * v), 20, 1, "glaze", [PEARL, "#1f6a6e"][q % 2], out=(0, 1, 0)); k.lathe([[.0125, .137], [.0165, .1355]], "gold", GOLD, 26)
    if q % 5 == 0: P.bunch(k, .15, .012, seed=q, many=20)
    elif q % 5 == 1: [k.ball((.045 * np.cos(b), .032, .045 * np.sin(b)), .027, "wet", ["#e8925a", "#f2d9b0"][i % 2], 9, 6) for i, b in enumerate(arc(5, 0, TURN * .8))]; P.leafy(k, (0, .02, 0), 3, .07, q, hang=False, wide=.035)
    elif q % 5 == 2: k.tube([(np.cos(t * 8) * (.085 - .065 * t), .024 + .018 * t, np.sin(t * 8) * (.085 - .065 * t)) for t in arc(30)], lambda t: .015 * np.sin(np.clip(t * .9 + .08, 0, 1) * np.pi) ** .5 + .003, "wet", "#d9e8dc", 8, 40); P.leafy(k, (0, .02, 0), 3, .06, q, hang=False, wide=.035)
    elif q % 5 == 3: k.sheet(lambda u, v: (np.cos(u * TURN) * .078 * (1 - v), .012 + .038 * v + .012 * np.sin(u * TURN * 5) * (1 - v), np.sin(u * TURN) * .078 * (1 - v)), 24, 4, "wet", "#c86a3a", away=(0, -.1, 0), small=True); P.leafy(k, (.03, .02, 0), 3, .06, q, hang=False, wide=.03)
    else:
        with k.at((-.06, .015, 0), .4): P.fish(k, .20, seed=q)
    for o, l in ((-.165, .15), (.165, .16)): k.box((o - .005, .003, -l / 2), (o + .005, .007, l / 2), "gold", GOLD, r=.002, small=True); k.ball((o, .006, -l / 2), [.012, .003, .022], "gold", GOLD, 8, 4)
    with k.at((.17, 0, -.15)): k.lathe([[0, .032], [.004, .030], [.008, .005], [.075, .005], [.10, .030], [.16, .036]], "glass", "#eefaf8", 14); k.lathe([[.088, .012], [.10, .027], [.128, .031], [.129, 0]], "glow", lin(["#5fe0dc", "#ffb14a"][q % 2], 1.3), 12)
    with k.at((-.21, .004, .0), .1): k.sheet(lambda u, v: ((u - .5) * .07 * (1 + .3 * v), .012 + .010 * np.sin(u * 9), (v - .5) * .15), 6, 3, "cloth", ["#c8643f", "#2f8f8a"][q % 2], out=(0, 1, 0), small=True)


def shell_lamp(k, h=.24):
    """A small lamp for a table: a scallop of mother of pearl on a gold stem, its light behind it."""
    k.lathe([[0, .062], [.010, .060], [.018, .020], [.03, .009], [h * .62, .008], [h * .66, .016], [h * .68, .008]], "gold", GOLD, 18, soft=2); k.ball((0, h * .80, .0), .026, "glow", lin("#ffd498", 8), 10, 7)
    for e in (-1, 1): k.sheet(lambda u, v: (np.sin((u - .5) * 2.5) * v * .092, h * .62 + np.cos((u - .5) * 2.5) * v * .115 * (1 + .05 * np.abs(np.sin(u * 7 * np.pi)) * v), e * (.036 * np.sin(np.pi * v * .62) + .008 * np.abs(np.sin(u * 7 * np.pi)) * v)), 21, 3, "pearl", lambda u, v: lin("#ffd9a8") + (lin(PEARL) - lin("#ffd9a8")) * v[:, None], out=(0, 0, e))


def vase(k, q):
    """A bud vase, three blossoms in it."""
    k.lathe([[0, .022], [.006, .030], [.05, .034], [.09, .014], [.115, .012], [.125, .018]], "glaze", [SEA, PEARL, CORAL][q % 3], 16, soft=2)
    for n in range(3): a = n * 2.1 + q; h = .20 + .05 * n; k.tube([(0, .11, 0), (.015 * np.cos(a), .11 + (h - .11) * .6, .015 * np.sin(a)), (.05 * np.cos(a), h, .05 * np.sin(a))], .0025, "leaf", "#3f7a4e", 4, 5); H.blossom(k, (.05 * np.cos(a), h, .05 * np.sin(a)), .040, ["#fff4e2", "#ff9a6a", "#ff7aa6"][(q + n) % 3], (np.cos(a) * .5, .8, np.sin(a) * .5), q)


def pair(k, x, z, q):
    """A table for two under a white cloth that falls in folds to the floor's shine, its hem gold."""
    many, R = 12, .47; fold = lambda a: np.cos(a * many + .6 * np.sin(a * 3 + q)); r = lambda a, v: R + .012 + .055 * v + .034 * fold(a) * v ** .8
    with k.at((x, 0, z)):
        k.lathe([[0, .27], [.014, .265], [.035, .08], [.05, .04], [.30, .035]], "gold", GOLD, 28, soft=2, small=False)
        k.sheet(lambda u, v: (np.cos(u * TURN) * (R + .012) * v, .762 - .010 * np.clip((v - .93) / .07, 0, 1) ** 2, np.sin(u * TURN) * (R + .012) * v), 48, 8, "cloth", "#f8f2e6", out=(0, 1, 0), small=False)
        for a, b, m, d, o in ((0, .955, "cloth", None, 0), (.90, .955, "gold", GOLD, .003)): k.sheet(lambda u, v, a=a, b=b, o=o: (lambda w, c: (np.cos(c) * (r(c, w) + o), .752 - .60 * w - .015 * fold(c) * w, np.sin(c) * (r(c, w) + o)))(a + (b - a) * v, u * TURN), many * 7, 6 if m == "cloth" else 1, m, d or (lambda u, v: lin("#f8f2e6") * (.80 + .20 * fold(u * TURN) * v ** .5)[:, None]), away=(0, .4, 0), small=False)
        # (A runner of turquoise silk across it, that falls over both sides.)
        for e in (-1, 1): k.sheet(lambda u, v: (e * np.where(v < .55, v / .55 * (R + .014), R + .018 + .10 * (v - .55)), np.where(v < .55, .7655, .7655 - (v - .55) / .45 * .26 + .02 * np.abs(2 * u - 1)), (u - .5) * .20), 4, 12, "silk", "#2f8f8a", out=(e * .4, 1, 0), small=False); k.sheet(lambda u, v: (e * (R + .064 + .002), .497 + .012 * v + .02 * np.abs(2 * u - 1), (u - .5) * .20), 4, 1, "gold", GOLD, out=(e, 0, 0), small=False)
        with k.at((.0, .767, 0), q): shell_lamp(k)
        with k.at((.20 if q % 2 else -.20, .767, .02), q): vase(k, q)
        with k.finely(.6):
            for n, e in enumerate((1, -1)):
                with k.at((0, .764, e * .265), 0 if e > 0 else np.pi): served(k, q * 2 + n)
        for n, e in enumerate((1, -1)):
            with k.at((0, 0, e * NEAR), (0 if e > 0 else np.pi) + .10 * (luck(q, n) - .5)): chair(k, ["#1f6a6e", "#b4553a", "#c99a3e"][q % 3])


def window(k, e):
    """Along the window a narrow table of pale stone from pier to wall, chairs that look out into the street."""
    x0, x1 = 3.86, 8.28; lo, hi = (x0, x1) if e > 0 else (-x1, -x0); k.box((lo, .735, 1.94), (hi, .775, 2.28), "stone", "#f4f0e6", r=.018, small=False); k.box((lo + .01, .722, 2.255), (hi - .01, .735, 2.275), "gold", GOLD, r=.004, small=False); k.flat((lo + .05, .728, 2.18), (hi - .05, .728, 2.18), (lo + .05, .728, 2.21), "line", lin(WARM, 4.0), out=(0, -1, 0))
    for x in (4.0, 5.9, 7.9): k.sheet(lambda u, v, x=x: (e * x + (u - .5) * .035, .02 + .71 * v, 1.98 + .24 * v ** 3), 1, 10, "gold", GOLD, out=(0, 0, 1), small=False); k.sheet(lambda u, v, x=x: (e * x + (u - .5) * .035, .02 + .71 * v, 1.974 + .24 * v ** 3), 1, 10, "gold", GOLD, out=(0, 0, -1), small=False)
    with k.finely(.6):
        for n, x in enumerate(ALONG):
            with k.at((e * x, .777, 2.15)): served(k, n * 3 + (e > 0))
            with k.at((e * (x + .40), .777, 2.04), n): (shell_lamp(k, .22) if n % 2 == 0 else vase(k, n))
    for n, x in enumerate(ALONG):
        with k.at((e * x, 0, 2.70), .16 * (luck(n, e + 2) - .5)): chair(k, ["#b4553a", "#1f6a6e"][n % 2])


def green(k):
    """What grows in the hall: garlands from ledge and ribs, bowls of leaves that hang in the air over the tables, two bushes by the walls."""
    for e in (-1, 1):
        H.bush(k, e * 7.85, 11.6, 1.75, 3 + e, [SEA, PEARL][e > 0])
        for n, z in enumerate(RIBS[1:]):
            for d in (-.34, .34):
                if z + d < 18.3: H.vine(k, (e * (X - .27), SPRING - .02, z + d), .75 + .45 * luck(n, d > 0, e + 2), n * 5 + (d > 0) + e, 3, .20, .095)
            if n in (0, 1, 2): H.bougain(k, (e * (X - .30), SPRING + .06, z), 1.05, n + 3 * e + 5, ["#ff8a5a", "#fff0da"][(n + (e > 0)) % 2], 3)
    for n, (x, z) in enumerate(PAIRS):
        y = 2.95 + .25 * (n % 3 == 1)
        with k.at((x, y, z)): P.bowl(k, .30, .17, "pearl", PEARL); k.lathe([[.165, .305], [.18, .315], [.195, .305], [.18, .29]], "gold", GOLD, 30); k.ball((0, -.03, 0), .035, "glow", lin("#ffd498", 7), 10, 6); H.blades(k, (0, .10, 0), 9, .42, .12, n, n % 3, 1.2); [H.vine(k, (np.cos(a) * .27, .16, np.sin(a) * .27), .75 + .35 * luck(n, i), n * 7 + i, 2, .10, .085) for i, a in enumerate(arc(6, 0, TURN * 5 / 6))]; (H.flowers(k, (0, .14, 0), 7, .28, .22, ["#fff4e2", "#ff9a6a"][n % 2], n, .075, (0, .4, 0)))
        P.hoop(k, (x, y + .10, z), .42, WARM, 3)


def at_work(k):
    """The kitchen at work: pans that toss what is in them, trays in the air between bench and counter, laden."""
    y, zz = .96, 18.24
    with k.moving(0, .05):
        for n, x in enumerate((-2.4, 2.4)):
            with k.at((x, y + .42, zz - .02), .5 * (n - .5), 1, -.12):
                k.lathe([[0, .12], [.004, .125], [.045, .165], [.048, .160], [.010, .12], [.012, 0]], "steel", "#b98a4e", 28); k.tube([(0, .040, -.16), (0, .06, -.30), (0, .085, -.44)], lambda t: .010 + .005 * t, "wood", "#4a2f1c", 7, 5)
                for i in range(16): a = i * 2.4; r = .09 * np.sqrt((i + .5) / 16); k.ball((np.cos(a) * r, .05 + .26 * luck(i, n) ** 1.3, np.sin(a) * r), [.016 + .012 * luck(i, n, 2), .010, .014], "wet", ["#e8925a", "#4f9a63", "#f2d9b0", "#c9452e"][i % 4], 8, 5)
    with k.moving(0, .03):
        for n, x in enumerate((-4.6, -1.9, 1.9, 4.6)):
            with k.at((x, 1.28 + .10 * (n % 2), 16.35), n):
                k.lathe([[0, .22], [.010, .27], [.020, .275], [.016, .26], [.012, 0]], "gold", GOLD, 32); P.ring(k, .20, LIT)
                with k.finely(.8):
                    for i, a in enumerate(arc(3, 0, TURN * 2 / 3)):
                        with k.at((np.cos(a) * .135, .018, np.sin(a) * .135), a, .72): served_small(k, n * 3 + i)


def served_small(k, q):
    """What goes out to the tables: a bowl of broth, a glass, a small heap of fruit."""
    if q % 3 == 0: P.bowl(k, .13, .08, "glaze", [SEA, PEARL][q % 2]); k.sheet(lambda u, v: (np.cos(u * TURN) * .11 * v, .062 + 0 * u, np.sin(u * TURN) * .11 * v), 20, 2, "wet", "#d9913a", out=(0, 1, 0)); P.leafy(k, (.02, .065, 0), 2, .06, q, hang=False, wide=.03)
    elif q % 3 == 1: k.lathe([[0, .04], [.004, .038], [.008, .006], [.10, .006], [.13, .040], [.21, .046]], "glass", "#eefaf8", 14); k.lathe([[.118, .016], [.13, .036], [.17, .041], [.171, 0]], "glow", lin("#5fe0dc", 1.3), 12)
    else: P.bowl(k, .12, .05, "glaze", PEARL); [k.ball((np.cos(a) * .055, .06, np.sin(a) * .055), .034, "wet", ["#c9452e", "#e8b23a", "#5aa8a0"][i % 3], 9, 6) for i, a in enumerate(arc(5, 0, TURN * .8))]; k.ball((0, .095, 0), .034, "wet", "#e8b23a", 9, 6)


def dishes(k):
    """What lies on the counter and can be bought there: by turns sea grapes, broth, first water and glass eel."""
    for n in range(11):
        a = (n / 10 - .5) * .78; x, z = np.sin(a) * 8.62, 22.4 - np.cos(a) * 8.62; s = n % 4
        with k.at((x, 1.02, z), a * -1):
            if s == 0:
                P.stand(k, .20, .15)
                with k.at((0, .15, 0)): [k.ball((np.cos(b * 2.4) * .035 * np.sqrt(b + 1), .022 + .028 * (b < 9) + .02 * (b < 4), np.sin(b * 2.4) * .035 * np.sqrt(b + 1)), .021, "wet", ["#3fa08c", "#7fd0b0", "#2f8f86"][b % 3], 8, 5) for b in range(24)]
            elif s == 1:
                P.bowl(k, .19, .10, "glaze", [SEA, PEARL][n // 4 % 2]); k.sheet(lambda u, v: (np.cos(u * TURN) * .165 * v, .082 + .002 * np.sin(u * 30) * v, np.sin(u * TURN) * .165 * v), 26, 3, "wet", lambda u, v: lin("#d9913a") + (lin("#e8c07a") - lin("#d9913a")) * v[:, None], out=(0, 1, 0), small=False)
                for b in range(7): k.ball((np.cos(b * 2.4) * .035 * np.sqrt(b + 1), .088, np.sin(b * 2.4) * .035 * np.sqrt(b + 1)), [.020, .010, .020], "wet", ["#f4e2c4", "#c9452e", "#4f9a63"][b % 3], 9, 5)
                P.leafy(k, (.03, .09, .02), 2, .07, n, hang=False, wide=.03)
            elif s == 2: k.lathe([[0, .085], [.012, .10], [.10, .112], [.22, .095], [.31, .036], [.38, .032], [.42, .048]], "glass", "#e4faf8", 24, soft=3); k.lathe([[.014, .088], [.10, .102], [.20, .090], [.215, 0]], "glow", lin("#4fd8d8", .8), 20); k.lathe([[.335, .036], [.345, .042], [.355, .036]], "gold", GOLD, 18); P.ring(k, .13, LIT)
            else:
                k.lathe([[0, .14], [.008, .15], [.018, .20], [.022, .20], [.014, .15], [.0155, 0]], "glaze", PEARL, 32); k.lathe([[.0185, .202], [.0235, .200]], "gold", GOLD, 32)
                k.tube([(np.cos(t * 9) * (.13 - .10 * t), .036 + .018 * t, np.sin(t * 9) * (.13 - .10 * t)) for t in arc(40)], lambda t: .022 * np.sin(np.clip(t * .9 + .08, 0, 1) * np.pi) ** .5 + .003, "wet", lambda u, v: lin("#bfe8e4") + (lin("#f2cfa0") - lin("#bfe8e4")) * (.5 + .5 * np.sin(v * 40))[:, None], 9, 60); P.leafy(k, (.0, .03, .0), 3, .07, n, hang=False, wide=.04)
                for b in range(4): k.ball((np.cos(b * 1.6 + .4) * .165, .026, np.sin(b * 1.6 + .4) * .165), .013, "wet", CORAL, 7, 5)


def kitchen(k):
    """Behind the counter: the sea behind glass in a frame like a wave of gold, weed and coral before it, and under it the bench with its fires."""
    k.sheet(lambda u, v: (vault(u)[0], np.maximum(4.52, SPRING + (vault(u)[1] - SPRING) * 0) * (1 - v) + np.maximum(4.52, vault(u)[1]) * v, ZB + 0 * u), 60, 3, "shell", SAND, out=(0, 0, -1), small=False)
    # (The opening: 15 wide, its upper corners round.)
    x1, y0, y1, r = 7.45, 1.36, 4.42, 1.2
    def edge(u, o=0.0): t = np.asarray(u, float); a = np.pi / 2; q = np.clip((t - .15) / .12, 0, 1) * a; w = np.clip((t - .73) / .12, 0, 1) * a; return np.where(t < .15, -x1 - o, np.where(t < .27, -x1 + r - np.cos(q) * (r + o), np.where(t < .73, -x1 + r + (2 * x1 - 2 * r) * (t - .27) / .46, np.where(t < .85, x1 - r + np.sin(w) * (r + o), x1 + o)))), np.where(t < .15, y0 + (y1 - r - y0) * t / .15, np.where(t < .27, y1 - r + np.sin(q) * (r + o), np.where(t < .73, y1 + o, np.where(t < .85, y1 - r + np.cos(w) * (r + o), y0 + (y1 - r - y0) * (1 - t) / .15))))
    k.sheet(lambda u, v: (lambda p, q: (p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v, ZB + 0 * u))(edge(u), (np.where(u < .15, -X, np.where(u < .27, -X + (X - x1 + r) * (u - .15) / .12, np.where(u < .73, edge(u)[0], np.where(u < .85, x1 - r + (X - x1 + r) * (u - .73) / .12, X)))), np.where(u < .15, y0 + (4.52 - y0) * u / .15, np.where(u < .85, 4.52, y0 + (4.52 - y0) * (1 - u) / .15)))), 100, 1, "shell", SAND, out=(0, 0, -1), small=False)
    for o, w, z in ((0, .055, -.03), (.16, .016, -.012)): k.tube([(*(float(c) for c in edge(np.array(t), o)), ZB + z) for t in arc(121)], w, "gold", GOLD, 8, 120)
    k.sheet(lambda u, v: (*edge(u), ZB + .34 * v), 100, 1, "pearl", PEARL, small=False); turned(k, (0, 2.8, ZB + .2)); k.sheet(lambda u, v: (*edge(u, -.03), ZB + .05 + .05 * v), 100, 1, "glow", lin("#c9fff4", 3.0), small=False); turned(k, (0, 2.8, ZB))
    k.sheet(lambda u, v: (-7.45 + 14.9 * u, 1.36 + (.10 + .10 * np.sin(u * 17) * np.sin(u * 5)) * (1 - (1 - v) ** 2), ZB + .02 + .32 * v), 60, 4, "rough", "#cdb48a", out=(0, 1, 0), small=False); k.sheet(lambda u, v: (-7.45 + 14.9 * u, 1.30 + .07 * v, ZB + .02 + 0 * u), 2, 1, "rough", "#cdb48a", out=(0, 0, -1), small=False)
    for i in range(34):
        x = -7.2 + 14.4 * i / 33 + .15 * luck(i, 5); edge_ = abs(x) / 7.2
        with k.at((x, 1.42, ZB + .12 + .16 * luck(i, 6))): kelp(k, .5 + 1.9 * edge_ ** 2.2 * (.7 + .3 * luck(i, 7)) + .35 * luck(i, 8), i)
    for i, x in enumerate((-6.6, -5.9, -4.7, -3.9, -2.2, -.2, 1.1, 3.1, 3.9, 5.2, 6.3, 6.9)):
        with k.at((x, 1.44, ZB + .12 + .08 * (i % 2)), luck(i, 10) - .5): coral(k, [.62, .34, .46, .24, .38, .26, .20, .50, .28, .40, .66, .36][i], [CORAL, "#e8b26a", "#d9826a", "#8fd0c0"][i % 4], i)
    for i in range(16): k.ball((-7.0 + i * .93 + .3 * luck(i, 12), 1.44, ZB + .10), .07 + .09 * luck(i, 13), "matte", ["#5f827e", "#d9c9a8", "#35605f"][i % 3], 12, 7, .7)
    with k.at((0, 0, ZB + .20)):
        for part in (0, 1):
            with k.moving(0, .05 + .03 * part):
                for q, i in ((q, i) for q in range(part, 5, 2) for i in range(5)):
                    with k.at((-5.2 + q * 2.5, 2.7 + .5 * np.sin(q * 2), 0)), k.at((.42 * (i - 2) + .1 * luck(i, q), .22 * np.sin(i * 2.4 + q), .06 * np.cos(i * 3)), 1.5 if q % 2 else -1.5), k.finely(.7): swimmer(k, .20 + .10 * luck(i, q, 3), ["#ffb45a", "#e8fff8", "#ff8a5a", "#8fe8dc"][q % 4])
    # The bench. ------------------------------------------------------------------------------------------------------------------
    y, z0 = .96, 17.86; zz = z0 + .38; k.box((-7.6, .12, z0 + .05), (7.6, y - .05, ZB), "lacquer", SEA, r=.02, small=False); k.box((-7.55, 0, z0 + .12), (7.55, .13, ZB), "stone", STONE, r=.01, small=False); k.box((-7.68, y - .05, z0), (7.68, y, ZB), "stone", "#f4f2ea", r=.016, small=False); k.box((-7.66, y - .064, z0 + .012), (7.66, y - .05, z0 + .03), "gold", GOLD, r=.004, small=False); k.flat((-7.5, y - .066, z0 + .06), (7.5, y - .066, z0 + .06), (-7.5, y - .066, z0 + .09), "line", lin(WARM, 4.0), out=(0, -1, 0))
    k.flat((-X, 0, ZB - .004), (X, 0, ZB - .004), (-X, 1.37, ZB - .004), "shell", SAND, out=(0, 0, -1), nu=8, small=False); k.flat((-7.6, y, ZB - .02), (7.6, y, ZB - .02), (-7.6, 1.28, ZB - .02), "glaze", TEAL, out=(0, 0, -1), nu=8, small=False); k.box((-7.64, 1.27, ZB - .14), (7.64, 1.32, ZB + .02), "stone", PEARL, r=.012, small=False); k.box((-7.64, 1.256, ZB - .145), (7.64, 1.27, ZB - .11), "gold", GOLD, r=.003, small=False)
    for i in range(17): a = -7.5 + i * 15 / 17; k.box((a + .03, .18, z0 + .03), (a + 15 / 17 - .03, .86, z0 + .07), "lacquer", "#1a5a60", r=.012, small=False, skip="lrdub"); k.tube([(a + .34, .74, z0 + .02), (a + .54, .74, z0 + .02)], .009, "gold", GOLD, 6, 1)
    def fire(x, r=.17): 
        with k.at((x, y, zz)): k.lathe([[0, r + .05], [.008, r + .045], [.010, 0]], "lacquer", DARK, 30, small=False); k.lathe([[.012, r], [.014, r - .012], [.012, r - .03]], "glow", lin("#ff9a4a", 5), 30); k.lathe([[.012, r * .6], [.014, r * .6 - .01], [.012, r * .6 - .02]], "glow", lin("#ffb86a", 4), 24)
    def pot(x, r=.16, h=.20, dye=GOLD, lid=True, up=.016):
        with k.at((x, y + up, zz), x):
            k.lathe([[0, r * .92], [.012, r], [h, r], [h + .008, r * 1.05], [h + .012, r]], "gold", dye, 30, small=False)
            if lid: k.lathe([[h + .012, r * 1.01], [h + .03, r * .8], [h + .045, r * .3], [h + .05, .015], [h + .065, .012], [h + .075, .026], [h + .092, .02], [h + .096, 0]], "gold", dye, 28)
            else: k.sheet(lambda u, v: (np.cos(u * TURN) * r * .97 * v, h - .03 + .004 * np.sin(u * 40) * v, np.sin(u * TURN) * r * .97 * v), 24, 3, "wet", "#d98a3a", out=(0, 1, 0), small=False); [k.ball((np.cos(b * 2.4) * .04 * np.sqrt(b), h - .022, np.sin(b * 2.4) * .04 * np.sqrt(b)), .022, "wet", ["#f4e2c4", "#c9452e", "#4f9a63"][b % 3], 8, 5) for b in range(9)]
            for e in (-1, 1): k.tube([(e * r, h * .66, -.05), (e * (r + .055), h * .74, -.03), (e * (r + .055), h * .74, .03), (e * r, h * .66, .05)], .010, "gold", GOLD, 6, 10)
    for n, x in enumerate((-3.0, -2.4, -1.8, 1.8, 2.4, 3.0)): fire(x); pot(x, [.17, .13, .20][n % 3], [.24, .16, .13][n % 3], [GOLD, "#c8784a", "#c8784a"][n % 3], n % 3 != 2)
    # (Bread, fish on ice, a board with what is being cut, bowls in piles, leaves in pots, spoons on a rail.)
    k.box((-.75, y, zz - .24), (.75, y + .03, zz + .20), "wood", "#8a5a2a", r=.012, small=False)
    with k.at((-.32, y + .035, zz), .3): P.fish(k, .52, seed=2)
    for i in range(7):
        with k.at((.20 + i * .055, y + .032, zz - .02), .2, 1, 1.45): k.lathe([[-.006, .05], [.006, .05]], "wet", ["#e8925a", "#f4c9a0"][i % 2], 14)
    k.box((.10, y + .032, zz - .19), (.42, y + .036, zz - .15), "steel", "#cfd9da", r=.001, small=True); k.box((-.04, y + .031, zz - .185), (.10, y + .048, zz - .155), "wood", "#4a2f1c", r=.006, small=True)
    for e in (-1, 1):
        for i in range(3):
            with k.at((e * (4.0 + i * .40), y, zz)): [k.lathe([[.016 * j, .10], [.016 * j + .012, .145], [.016 * j + .016, .148]], "glaze", [PEARL, TEAL, "#e8d8b0"][(i + j) % 3], 26) for j in range(9 - 2 * i)]
        with k.at((e * 5.5, y, zz), e): P.basket(k, .24, .14); P.heap(k, .20, .13, lambda *_: P.fruit_round(k, .05, ["#5aa8a0", "#e8b23a"][e > 0]), 14, .05)
        with k.at((e * 6.2, y, zz)): P.bowl(k, .17, .15, "glaze", [SEA, CORAL][e > 0]); P.leafy(k, (0, .14, 0), 12, .42, 4 + e, hang=False, wide=.14)
        with k.at((e * 6.9, y, zz), e * -.3): [k.ball((0, .05 + .075 * (j // 3), -.12 + .12 * (j % 3) + .06 * (j // 3)), [.17, .05, .055], "crust", "#c98a4a", 14, 8) for j in range(5)]
        k.tube([(e * 1.0, 1.225, ZB - .10), (e * 3.6, 1.225, ZB - .10)], .010, "gold", GOLD, 7, 1)
        for i in range(8):
            with k.at((e * (1.2 + i * .30), 1.225, ZB - .115)): k.tube([(0, .0, 0), (0, -.17, 0)], .005, "gold", GOLD, 5, 1); k.ball((0, -.19, 0), [.028, .034, .010], "gold", [GOLD, "#c8784a"][i % 2], 10, 6)


def above(k):
    """In the air over the middle: a ball of water that holds together by itself, fish swimming in it; round it a school of fish of glass, and hoops of light."""
    with k.at((0, 0, 7.4)):
        with k.moving(0, .04):
            k.ball((0, 3.42, 0), .82, "glass", "#aef0ea", 48, 28); k.sheet(lambda u, v: (np.cos(u * TURN) * .70 * np.sin(v * np.pi), 3.42 - .70 * np.cos(v * np.pi), np.sin(u * TURN) * .70 * np.sin(v * np.pi)), 30, 16, "holo", lambda u, v: lin("#4fd8d8", .42) * (1.25 - v)[:, None], away=(0, 3.42, 0)); k.ball((0, 3.30, 0), .055, "glow", lin("#fff0c8", 7), 12, 8)
        with k.moving(-3.2, .05):
            for i in range(9):
                a = i * TURN / 9; r = .34 + .16 * (i % 3) / 2
                with k.finely(.8), k.at((np.cos(a) * r, 3.42 + .22 * np.sin(i * 2.6), np.sin(a) * r), -a + np.pi): swimmer(k, .20, ["#ff9a4a", "#fff0d8", "#ff7a4a"][i % 3], bend=.5)
        for n, (many, r, y, way) in enumerate(((26, 2.15, 4.25, 1.1), (34, 3.1, 4.75, .8))):
            with k.moving(-way, .03):
                for i in range(many):
                    a = i * TURN / many + .10 * luck(i, n); s = r + .34 * (luck(i, n, 1) - .5) * 2; h = y + .32 * np.sin(a * 3 + n) + .16 * (luck(i, n, 2) - .5)
                    with k.finely(.6), k.at((np.cos(a) * s, h, np.sin(a) * s), -a + np.pi): swimmer(k, .26 + .12 * luck(i, n, 3), lin(["#ffd9a0", "#a8f4ec", "#ffe9cc"][i % 3], .95), "glow" if i % 3 == 0 else "pearl", bend=.35)
        P.hoop(k, (0, 5.35, 0), 1.9, WARM, 5); P.hoop(k, (0, 5.62, 0), 2.9, WARM, 5)
    with k.moving(0, .015):
        for x, n in ((-4.2 + n * 1.4, n) for n in range(7)):
            with k.at((x, 0, 13.6 + .045 * x * x)): P.lamp_bubble(k, (0, 2.75 + .18 * np.cos(n * 2.2), 0), .15, "#ffd08a", 6)


def plate(k):
    with k.at((0, 0, -MID)):
        shell_room(k); kitchen(k); above(k); put = A.bar(k, 9 - .29, 22.4, .46 - .05, dye=SEA, mat="lacquer", lit=WARM, fine=(4, 7)); dishes(k)
        for q, (x, z) in enumerate(TABLES): seats(k, x, z, q)
        with k.moving(0, .025):
            for x, z in TABLES:
                with k.at((x, 0, z)): P.lamp_bubble(k, (0, 2.42, 0), .20, "#ffd08a", 6); P.hoop(k, (0, 2.42, 0), .34, WARM, 3)
        for q, (x, z) in enumerate(PAIRS): pair(k, x, z, q)
        for e in (-1, 1): window(k, e)
        green(k); at_work(k)
        p, a = put(-.038, -.27)
        with k.at(p, -a + .1): P.till(k)
        p, a = put(.159, -.26)
        with k.at(p, -a): P.card(k, .16)
    # (For its light and its reflection only: the sea that moves is rooms.js.)
    k.part = "street"; low, top = lin("#0e5f70", 1.1), lin("#58dfe6", 1.3); k.sheet(lambda u, v: (-7.5 + 15 * u, 1.3 + 3.2 * v, 18.95 - MID + 0 * u), 1, 8, "line", lambda u, v: low + (top - low) * v[:, None], out=(0, 0, -1), small=True); k.flat((-14, -.01, -22), (14, -.01, -22), (-14, -.01, 1.8 - MID), "rough", "#aeb7b9", out=(0, 1, 0), small=True); k.flat((-14, 4.9, -12), (14, 4.9, -12), (-14, 4.9, 1.8 - MID), "rough", "#c9cdc8", out=(0, -1, 0), small=True); k.part = "room"


at_ = lambda x, y, z: (x, y, z - MID)
HALL = dict(plate=dict(make=plate, sheet=2048, box=dict(lo=[-X, 0, 1.9 - MID], hi=[X, 6.0, ZB - MID], mid=[0, 1.75, 8.2 - MID], near=[120, 130], inlaid=[0, 7.4 - MID, 3.0], bright=.80), lamps=[dict(at=at_(0, 4.0, 7.4), power=32, colour="#ffdcb4", size=.7), dict(at=at_(0, 4.6, 3.6), power=12, colour="#ffdcb4", size=.4), dict(at=at_(0, 3.9, 12.6), power=20, colour="#ffdcb4", size=.4)] + [dict(at=at_(x, 2.1, z), power=38, colour="#ffcf94", size=.25) for x, z in TABLES] + [dict(at=at_(x, 1.35, z), power=11, colour="#ffc888", size=.12) for x, z in PAIRS] + [dict(at=at_(x, 2.0, 2.6), power=14, colour="#ffd8a8", size=.3) for x in (-6, 6)] + [dict(at=at_(x, 2.4, 13.9), power=28, colour="#ffcf94", size=.25) for x in (-2.8, 0, 2.8)] + [dict(at=at_(x, 2.2, 17.4), power=26, colour="#ffdcb0", size=.25) for x in (-5, -1.7, 1.7, 5)] + [dict(at=at_(x, 3.0, 18.3), power=44, colour="#8ff0ea", size=.3) for x in (-4.5, 0, 4.5)]))
