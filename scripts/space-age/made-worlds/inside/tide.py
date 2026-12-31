# Open Historia — made worlds: the dance club of the Liss (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# A hall 37 wide, 20 deep and 8.6 high behind the rings of its door (src/Game/Space/made/doings/liss/fronts.js), shaped in the measures of its house as arms.py is: x to the right as he looks in, z from the front, metres; laid down with its middle at z 10.
# What goes with the music isn't in it: the floor, the rings over it, the rays, the lines of light in the walls and on the pipes and the sea behind them are doings/liss/rooms.js `clubRoom`; its coloured lamps, which go round over the floor with the music, light this hall too: `dance` below, [x, z, how far from the middle], src/Game/Space/made/inside/insides.js. What stops him: doings/liss/solid.js CLUB. Whatever is moved here moves there too.
import numpy as np
import arms as A
import parts as P
import plate as T
from art import place
from clay import TURN, blend, lin, luck

GOLD, BRONZE, PEARL, DARK, TEAL, STONE, LIT = P.GOLD, P.BRONZE, P.PEARL, P.DARK, P.TEAL, A.STONE, A.LIT
WARM, NIGHT, DEEP, WINE = "#ffc88a", "#0d2a32", "#173f4a", "#7a2f36"
arc, turned, MID = P.arc, A.turned, A.MID
X, Z0, ZB, SPRING, HIGH = 18.35, 1.95, 20.75, 3.5, 8.75
RIBS, SEATS = (2.1, 3.3, 7.5, 11.7, 15.9, 20.0), (5.4, 9.6, 13.8)
vault = lambda u: A.vault(u, SPRING, HIGH, X)


def hall(k):
    """Walls and ceiling: dark ribs like a whale's, gold along them, between them the grooves of a shell; along both sides a base of dark flutes and a ledge that hides light."""
    for e in (-1, 1):
        k.box((e * (X + .02), 0, Z0), (e * (X - .07), .16, ZB), "stone", STONE, r=.01, small=False); P.fluted(k, (e * (X - .02), Z0), (e * (X - .02), ZB), .16, 1.10, (-e, 0), "lacquer", NIGHT, .18, .026); k.box((e * (X + .02), 1.10, Z0), (e * (X - .10), 1.16, ZB), "stone", "#c9d2d0", r=.014, small=False); k.box((e * X, 1.08, Z0), (e * (X - .075), 1.10, ZB), "gold", GOLD, r=.004, small=False)
        k.box((e * (X + .02), SPRING - .15, Z0), (e * (X - .34), SPRING - .03, ZB), "lacquer", DEEP, r=.04, small=False); k.box((e * (X - .33), SPRING - .03, Z0), (e * (X - .35), SPRING + .08, ZB), "gold", GOLD, r=.008, small=False); k.flat((e * (X - .05), SPRING - .02, 2.1), (e * (X - .05), SPRING - .02, ZB - .1), (e * (X - .26), SPRING - .02, 2.1), "glow", lin("#6fe6e0", 4.2), out=(0, 1, 0))
        with k.at((e * X, 0, 2.7), e * np.pi / 2): k.flat((-.72, 1.13, 0), (.72, 1.13, 0), (-.72, SPRING, 0), "shell", DEEP, out=(0, 0, -1), small=False)
        with k.at((e * X, 0, 18.3), e * np.pi / 2): k.flat((-2.45, 1.13, 0), (2.45, 1.13, 0), (-2.45, SPRING, 0), "shell", DEEP, out=(0, 0, -1), small=False); [k.tube([(x + .10 * np.sin(y * 3 + x * 2), y, -.02) for y in arc(17, 1.3, 3.2)], .013, "gold", GOLD, 6, 16) for x in np.arange(-2.0, 2.1, .25)]
        for z in RIBS:
            k.box((e * (X + .05), 0, z - .24), (e * (X - .30), SPRING + .03, z + .24), "pearl", "#dfe6e4", r=.07, small=False); k.box((e * X, 0, z - .28), (e * (X - .35), .34, z + .28), "stone", STONE, r=.02, small=False); k.box((e * X, .34, z - .27), (e * (X - .335), .37, z + .27), "gold", GOLD, r=.006, small=False); [k.box((e * (X - .295), .42, z + q - .010), (e * (X - .31), SPRING, z + q + .010), "gold", GOLD, r=.003, small=False) for q in (-.15, .15)]
            if 3 < z < 19:
                with k.at((e * (X - .30), 2.3, z), e * np.pi / 2): k.lathe([[-.34, .02], [-.30, .05], [.26, .05], [.30, .02]], "glow", lin(WARM, 3.2), 10); [k.lathe([[y - .05, .03], [y - .03, .085], [y + .03, .085], [y + .05, .03]], "gold", GOLD, 16) for y in (-.34, 0, .30)]; k.lathe([[-.31, .075], [.28, .075]], "glass", "#fff0dc", 14)
    prof = lambda v: (np.interp(v, [0, .12, .5, .88, 1], [0, .28, .34, .28, 0]), np.interp(v, [0, .12, .5, .88, 1], [-.24, -.21, 0, .21, .24]))
    for a, b in zip(RIBS, (*RIBS[1:], ZB + .3)):
        g = max(1, int(round((b - a) / 1.05))); dent = lambda v: .16 * np.abs(np.sin(v * g * np.pi)) ** .8
        k.sheet(lambda u, v, a=a, b=b, dent=dent: (vault(u)[0] * (1 + dent(v) / X), vault(u)[1] + dent(v) * np.sin(np.pi * u) ** .3, a + (b - a) * v), 64, g * 8, "shell", lambda u, v: lin(DEEP) + (lin("#5f8f94") - lin(DEEP)) * (np.abs(np.sin(np.pi * u)) ** 2 * .55)[:, None], small=False); turned(k, (0, 1.5, (a + b) / 2))
        for q in range(1, g): k.tube([(vault(u)[0] * (1 - .014 / X), vault(u)[1] - .014, a + (b - a) * q / g) for u in arc(49, .02, .98)], .014, "gold", GOLD, 5, 48)
    for z in RIBS:
        k.sheet(lambda u, v, z=z: (vault(u)[0] * (1 - prof(v)[0] / X), vault(u)[1] - prof(v)[0] * np.sin(np.pi * u) ** .3, z + prof(v)[1]), 72, 8, "pearl", "#dfe6e4", small=False); turned(k, (0, 1.5, z)); [k.tube([(vault(u)[0] * (1 - .325 / X), vault(u)[1] - .325 * np.sin(np.pi * u) ** .3, z + q) for u in arc(57, .001, .999)], .014, "gold", GOLD, 5, 56) for q in (-.15, .15)]


def front(k):
    """Seen from inside: round the door a great shell of ribs in pearl, on both sides a picture of tides in gold behind a low garden."""
    r0, h0 = 3.42, 3.95; m = lambda a, r, h: (-np.cos(a) * r, np.maximum(0, np.sin(a)) ** .8 * h)
    k.sheet(lambda u, v: (lambda p, q: (p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v, Z0 + 0 * u))(m(u * np.pi, r0, h0), (vault(u)[0], np.where((u < .001) | (u > .999), 0, vault(u)[1]))), 90, 6, "shell", DEEP, out=(0, 0, 1), small=False)
    for e in (-1, 1): k.flat((e * r0, 0, Z0 - .004), (e * X, 0, Z0 - .004), (e * r0, SPRING + 1.2, Z0 - .004), "shell", DEEP, out=(0, 0, 1), nu=6, small=False)
    N = 15; k.sheet(lambda u, v: (lambda w, p: (p[0], p[1], Z0 + .06 + .22 * np.sin(np.clip(v, 0, 1) * np.pi) + .10 * w * v))(np.abs(np.sin(u * N * np.pi)) ** .7, m(u * np.pi, r0 + 1.5 * v * (1 + .07 * np.abs(np.sin(u * N * np.pi)) ** .7 * v), h0 + 1.5 * v * (1 + .07 * np.abs(np.sin(u * N * np.pi)) ** .7 * v))), N * 8, 10, "pearl", lambda u, v: lin("#f2c79a") + (lin("#eef2ee") - lin("#f2c79a")) * np.clip(v * 1.4, 0, 1)[:, None], out=(0, 0, 1), small=False)
    k.tube([(*(float(c) for c in m(a, r0 + .02, h0 + .02)), Z0 + .05) for a in arc(65, 0, np.pi)], .05, "gold", GOLD, 8, 64); k.tube([(*(float(c) for c in m(a, r0 + 1.62, h0 + 1.62)), Z0 + .03) for a in arc(65, 0, np.pi)], .022, "gold", GOLD, 6, 64); k.sheet(lambda u, v: (*m(u * np.pi, r0 + 1.66 + .07 * v, h0 + 1.66 + .07 * v), Z0 + .02 + 0 * u), 80, 1, "glow", lin(WARM, 4.0), out=(0, 0, 1))
    for e in (-1, 1):
        x0, x1 = (6.3, 17.2); k.flat((min(e * x0, e * x1), 1.25, Z0 + .012), (max(e * x0, e * x1), 1.25, Z0 + .012), (min(e * x0, e * x1), 4.3, Z0 + .012), "art", "#ffffff", out=(0, 0, 1), nu=6, nv=3, uv=place("tide"), small=False)
        for a, b, c, d in ((x0 - .06, x1 + .06, 1.17, 1.27), (x0 - .06, x1 + .06, 4.28, 4.38), (x0 - .06, x0 + .04, 1.17, 4.38), (x1 - .04, x1 + .06, 1.17, 4.38)): k.box((e * a, c, Z0), (e * b, d, Z0 + .06), "gold", GOLD, r=.02, small=False)
        k.box((e * (x0 - .1), 0, Z0), (e * (x1 + .1), .72, Z0 + .62), "stone", NIGHT, r=.05, small=False); k.box((e * (x0 - .12), .70, Z0), (e * (x1 + .12), .75, Z0 + .65), "gold", GOLD, r=.012, small=False); k.box((e * (x0 - .05), .74, Z0 + .04), (e * (x1 + .05), .76, Z0 + .58), "rough", "#16241c", r=.004, small=False)
        for i in range(12):
            with k.finely(.6), k.at((e * (x0 + .4 + i * .92), .74, Z0 + .32), i): (P.leafy(k, (0, 0, 0), 9, .62 + .3 * luck(i, 3), i + (e > 0) * 20, hang=False, wide=.17) if i % 3 else [T.kelp(k, 1.0 + .5 * luck(i, q), i * 3 + q) for q in range(3)])


def behind_bar(k):
    """Behind the bar, all along the left: three great arches with shelves before a wall of amber light, bottles, carafes and glasses on them; and the bench where they mix."""
    juice = ["#5fe0dc", "#ffb95a", "#ff6a2a", "#b8e87a", "#ffe08a"]
    xw = -17.05
    def fill(which):
        def put(n, x0, x1, y, q):
            if not n: a, b = lin("#ffb45a", .85), lin("#a8501c", .30); k.sheet(lambda u, v: (x0 + (x1 - x0) * u, y + 1.72 * v, q + .21 + 0 * u), 2, 10, "line", lambda u, v: a + (b - a) * v[:, None], out=(0, 0, -1))
            m = [16, 17, 16, 15][n]
            for i in range(m):
                t = luck(i, n, which + 7)
                with k.finely(.5), k.at((x0 + (i + .5) * (x1 - x0) / m, y, q), i * 1.3):
                    s = (i // 4 + n + which) % 4
                    if s < 2: P.bottle(k, .28 + .10 * t, .046, ["#1d6a5c", "#7a3b1a", "#2f6a72", "#c9b27a", "#a8432e"][(i // 2 + n) % 5], None if i % 2 else i, shape=(i // 2) % 3)
                    elif s == 2: c = juice[(i // 4 + n) % 5]; k.lathe([[0, .046], [.01, .058], [.10, .060], [.18, .026], [.26, .020], [.28, .03]], "glass", "#eafaf6", 14, soft=2); k.lathe([[.012, .046], [.09, .052], [.11, 0]], "glow", lin(c, 1.5), 12)
                    else: k.lathe([[0, .034], [.004, .032], [.008, .005], [.09, .005], [.12, .034], [.19, .038]], "glass", "#eefaf8", 10); k.lathe([[.188, .0385], [.194, .0375]], "gold", GOLD, 10)
        return put
    for i, z in enumerate((6.0, 10.0, 14.0)):
        with k.at((xw, 0, z), -np.pi / 2): P.niche(k, 0, 1.02, 3.24, 0, 3.5, .40, 4, "#7a4418", "#dfe6e4", "#ffcf8a", fill(i), .30, (-2.0, 2.0, .90, SPRING + .12))
    for z in (4.0, 8.0, 12.0, 16.0): k.box((xw - .5, 0, z - .16), (xw + .10, SPRING + .10, z + .16), "pearl", "#dfe6e4", r=.05, small=False); k.box((xw, .3, z - .10), (xw + .115, SPRING, z - .08), "gold", GOLD, r=.003, small=False); k.box((xw, .3, z + .08), (xw + .115, SPRING, z + .10), "gold", GOLD, r=.003, small=False)
    k.box((-X, SPRING + .02, 3.84), (xw + .16, SPRING + .20, 16.16), "lacquer", DEEP, r=.04, small=False); k.box((-X, SPRING + .19, 3.82), (xw + .18, SPRING + .22, 16.18), "gold", GOLD, r=.01, small=False)
    for z, s in ((3.86, -1), (16.14, 1)): k.flat((-X, 0, z), (xw + .1, 0, z), (-X, SPRING + .1, z), "lacquer", DEEP, out=(0, 0, s), small=False)
    # (The bench.)
    k.box((xw - .1, .12, 4.16), (xw + .10, .88, 15.84), "lacquer", NIGHT, r=.012, small=False); k.box((xw - .1, .88, 4.16), (xw + .16, .93, 15.84), "stone", "#d9dedc", r=.012, small=False)
    for i in range(14): a = 4.24 + i * .83; k.box((xw + .09, .18, a), (xw + .115, .82, a + .77), "lacquer", "#1a5460", r=.012, small=False, skip="ludfb"); k.tube([(xw + .12, .72, a + .28), (xw + .12, .72, a + .49)], .009, "gold", GOLD, 6, 1)
    # The bar: flutes of dark green between lines of gold, a top of stone round at its edge, light under it and at its foot.
    x, n = -13.78, 78; k.sheet(lambda u, v: (x - .10 + .035 * np.abs(np.sin(u * n * np.pi)) ** .6 + .10 * v ** 5, .16 + .78 * v, 3.86 + 12.28 * u), n * 4, 6, "lacquer", "#1f5a5c", out=(1, 0, 0), small=False); k.box((-14.62, 0, 3.92), (x - .16, .17, 16.08), "stone", STONE, r=.01, small=False); k.flat((x - .09, .155, 3.95), (x - .09, .155, 16.05), (x - .15, .155, 3.95), "glow", lin(WARM, 5), out=(0, -1, 0))
    for y in (.18, .86): k.box((x - .10, y, 3.84), (x - .03 + .06 * (y > .5), y + .025, 16.16), "gold", GOLD, r=.006, small=False)
    k.box((-14.62, .16, 3.86), (-14.55, .95, 16.14), "lacquer", NIGHT, r=.01, small=False); [k.box((-14.6, .16, z - .02), (x - .02, .95, z + .02), "lacquer", "#1f5a5c", r=.012, small=False) for z in (3.86, 16.14)]
    k.box((-14.74, .955, 3.70), (-13.58, 1.02, 16.30), "stone", "#f1efe6", r=.028, small=False, nseg=3); k.box((-14.75, .935, 3.69), (-13.57, .957, 16.31), "gold", GOLD, r=.008, small=False); k.flat((-13.66, .932, 3.8), (-13.66, .932, 16.2), (-13.72, .932, 3.8), "line", lin(WARM, 5), out=(0, -1, 0))
    def drink(c, tall): (k.lathe([[0, .034], [.004, .032], [.008, .005], [.075, .005], [.10, .030], [.16, .037]], "glass", "#eefaf8", 14), k.lathe([[.088, .012], [.10, .027], [.135, .033], [.136, 0]], "glow", lin(c, 1.5), 12)) if tall else (k.lathe([[0, .034], [.01, .038], [.11, .042]], "glass", "#eefaf8", 14), k.lathe([[.012, .032], [.075, .036], [.076, 0]], "glow", lin(c, 1.4), 12))
    for i in range(22):
        z = 4.3 + i * .545 + .12 * luck(i, 2); s = i % 5
        with k.finely(.8), k.at((-13.95 - .30 * luck(i, 5), 1.02, z), i):
            if s in (0, 2): drink(juice[i % 5], s == 0)
            elif s == 1: P.bowl(k, .13, .07, "glaze", [TEAL, "#c8643f"][i % 2]); [k.ball((np.cos(b * 2.4) * .045 * np.sqrt(b), .075 + .02 * (b < 3), np.sin(b * 2.4) * .045 * np.sqrt(b)), .032, "wet", ["#e8b23a", "#8fae3c", "#c9452e"][b % 3], 9, 6) for b in range(7)]
            elif s == 3: k.lathe([[0, .042], [.01, .048], [.15, .055], [.16, .05], [.20, .030], [.23, .032], [.245, 0]], "gold", GOLD, 18)
            else: P.lamp_bubble(k, (0, .13, 0), .075, "#ffcf8a", 5)
    with k.at((-14.35, 1.02, 7.3), -np.pi / 2 - .2): P.till(k)
    for i in range(9):
        with k.at((-13.0, 0, 4.8 + i * 1.3)): k.lathe([[0, .20], [.02, .205], [.035, .18], [.06, .035], [.30, .028], [.62, .030], [.66, .14]], "gold", GOLD, 22); k.tube([(np.cos(a) * .15, .26, np.sin(a) * .15) for a in arc(24, 0, TURN * 23 / 24)], .010, "gold", GOLD, 5, 24, shut=True); k.lathe([[.655, .15], [.665, .195], [.71, .205], [.745, .185], [.762, .12], [.765, 0]], "velvet", [WINE, "#1f6a6e"][i % 2], 60, ruffle=lambda a, v: 1 - .03 * np.abs(np.cos(a * 8)) ** 4, soft=2)


def stage(k):
    """Three steps of dark stone with an edge of gold, and on them what is played: two drums, a ring of strings, an organ whose pipes stand along all of the far wall."""
    zz = 21.0
    for r, y, top in ((6.6, .25, 6.0), (6.0, .5, 5.4), (5.4, .75, 0)):
        k.sheet(lambda u, v: (-np.cos(u * np.pi) * (r - .012), y - .25 * (1 - v), zz - np.sin(u * np.pi) * (r - .012) * .62), 64, 1, "lacquer", NIGHT, away=(0, 0, zz), small=False); k.tube([(-np.cos(a) * (r - .02), y - .012, zz - np.sin(a) * (r - .02) * .62) for a in arc(65, 0, np.pi)], .018, "gold", GOLD, 7, 64)
        k.sheet(lambda u, v: (-np.cos(u * np.pi) * (top + (r - .02 - top) * v), y + 0 * u, zz - np.sin(u * np.pi) * (top + (r - .02 - top) * v) * .62), 64, 2 if top else 5, "art", "#4a7a80", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(.5 - .48 * np.cos(u * np.pi) * (top + (r - top) * v) / 6.6, .95 - .85 * np.sin(u * np.pi) * (top + (r - top) * v) / 6.6))
    # The far wall: a frame like a wave round the sea, the pipes before it.
    k.sheet(lambda u, v: (vault(u)[0], SPRING + (vault(u)[1] - SPRING) * v, ZB + .28 + 0 * u), 70, 4, "shell", DEEP, out=(0, 0, -1), small=False); k.flat((-X, 0, ZB + .28), (X, 0, ZB + .28), (-X, SPRING, ZB + .28), "shell", DEEP, out=(0, 0, -1), nu=10, small=False)
    for e in (-1, 1): k.flat((e * X, 0, ZB - .1), (e * X, 0, ZB + .3), (e * X, SPRING + .02, ZB - .1), "shell", DEEP, out=(-e, 0, 0), small=False)
    for k_ in range(39):
        x = -9.5 + k_ * .5; h = 1.6 + 3.4 * np.exp(-((x / 4.6) ** 2)) + .5 * np.sin(k_ * 1.9)
        with k.finely(.8), k.at((x, .75, 20.4)): dye = ["#d9b878", GOLD, "#b8c4c2"][k_ % 3]; k.lathe([[-.02, .05], [.16, .135], [h - .02, .135], [h, .16], [h + .05, .165], [h + .07, .13], [h + .02, .11]], "gold" if k_ % 3 < 2 else "steel", dye, 16, small=False); k.box((-.07, .24, -.142), (.07, .32, -.12), "lacquer", DARK, r=.004, small=True); k.lathe([[.40, .137], [.42, .146], [.44, .137]], "gold", GOLD, 16)
    k.box((-9.9, 0, 20.12), (9.9, .74, 20.70), "wood", "#4a2a1c", r=.03, small=False); k.box((-9.94, .73, 20.08), (9.94, .77, 20.72), "gold", GOLD, r=.012, small=False)
    for y in (3.86, 7.5): k.tube([(x, y + (.18 * np.sin(x * .66) if y > 5 else 0), 20.86) for x in arc(49, -9.62, 9.62)], .07, "gold", GOLD, 8, 48)
    for e in (-1, 1): k.tube([(e * 9.62, 3.86, 20.86), (e * 9.70, 5.6, 20.86), (e * 9.62, 7.5 + .18 * np.sin(e * 9.62 * .66), 20.86)], .07, "gold", GOLD, 8, 12)
    for e in (-1, 1):
        with k.at((e * 2.6, .75, 18.7)):
            k.lathe([[0, .34], [.04, .42], [.25, .47], [.5, .50], [.72, .47], [.84, .43]], "pearl", PEARL, 120, ruffle=lambda a, v: 1 - .03 * np.abs(np.cos(a * 12)) ** 4, soft=3, small=False); [k.lathe([[y, r], [y + .02, r + .022], [y + .04, r]], "gold", GOLD, 36) for y, r in ((.02, .41), (.80, .445))]; k.lathe([[.84, .43], [.862, .42], [.866, .20], [.866, 0]], "matte", "#efe3cc", 36); k.lathe([[.868, .12], [.868, 0]], "gold", GOLD, 24)
            for i in range(12): a = i * TURN / 12; k.tube([(np.cos(a) * .45, .80, np.sin(a) * .45), (np.cos(a + .13) * .515, .45, np.sin(a + .13) * .515), (np.cos(a + .26) * .42, .06, np.sin(a + .26) * .42)], .006, "gold", GOLD, 4, 4)
    with k.at((0, 1.72, 18.9)):
        k.tube([(np.cos(a) * .97, np.sin(a) * .97, 0) for a in arc(57, -.6, 3.75)], lambda t: .045 + .03 * np.sin(t * np.pi), "gold", GOLD, 10, 56); k.lathe([[-.97, .34], [-.95, .34], [-.91, .10], [-.70, .06], [-.50, .30]], "gold", GOLD, 24); k.tube([(-.80, -.52, 0), (0, -.55, 0), (.80, -.52, 0)], .05, "pearl", PEARL, 10, 8)


def ground(k):
    """The floor: polished dark stone, and round the place where they dance (that itself lights up, rooms.js) four rows of waves in gold and pearl, like rings in water."""
    n, m = 10, 6; w, d = 2 * X / n, (21.0 - 1.9) / m
    for i in range(n):
        for j in range(m): a, b = i % 2, j % 2; k.flat((-X + i * w, 0, 1.9 + j * d), (-X + (i + 1) * w, 0, 1.9 + j * d), (-X + i * w, 0, 1.9 + (j + 1) * d), "polish", "#2a5058", out=(0, 1, 0), small=False, uv=lambda u, v, a=a, b=b: place("marble", .004)(1 - u if a else u, 1 - v if b else v))
    with k.at((0, 0, 10.4)):
        many = 36; polar = lambda a, r, y: (np.cos(a) * r, y + 0 * a, np.sin(a) * r)
        for q in range(many):
            for row in range(3):
                a = (q + row * .5) * TURN / many; k.sheet(lambda u, v, a=a, row=row: polar(a + (u - .5) * TURN / many, 6.72 + row * .42 + .20 * np.sin(u * np.pi) + (v - .5) * .026, .006), 10, 1, "gold", GOLD, out=(0, 1, 0), small=False)
        k.sheet(lambda u, v: polar(u * TURN, 6.52 + .10 * v, .005), 120, 1, "pearl", PEARL, out=(0, 1, 0), small=False)
    k.box((-3.4, -.004, 1.93), (3.4, .010, 2.0), "gold", GOLD, r=.003, small=False)


def corners(k):
    """In both far corners tall columns of glass with light in them in which bubbles rise."""
    for e in (-1, 1):
        for i, (x, top) in enumerate(((11.0, 6.2), (13.4, 5.4), (15.8, 4.6))):
            with k.at((e * x, 0, 20.35)):
                for y0, y1 in ((0, .5), (top, top + .45)): k.lathe([[y0, .44], [y0 + .06, .46], [y1 - .06, .42], [y1, .38]], "pearl", "#dfe6e4", 32, small=False); k.lathe([[y1 - .03, .385], [y1, .40], [y1 + .03, .38]], "gold", GOLD, 32)
                k.lathe([[.5, .36], [top, .36]], "glass", "#e4fbf6", 28, small=False); c = ["#4fe0dc", "#ffb45a", "#8ff0c8"][(i + (e > 0)) % 3]; k.lathe([[.52, .30], [top - .02, .30]], "holo", lambda u, v: lin(c, .85) * (.25 + .75 * (1 - v))[:, None], 24); [k.ball((np.cos(j * 2.4) * .16, .7 + (top - .9) * luck(j, i, 4), np.sin(j * 2.4) * .16), .03 + .035 * luck(j, i), "glow", lin(c, 2.2), 8, 5) for j in range(16)]; k.lathe([[.505, .33], [.52, .30]], "glow", lin(c, 5), 28)


def jelly(k, r=.35, dye="#8ff0ea", seed=0):
    """A jellyfish of glass with light in it."""
    c = lin(dye); wob = lambda a: 1 + .05 * np.cos(a * 8)
    k.sheet(lambda u, v: (np.cos(u * TURN) * r * np.sin(v * 1.75) * wob(u * TURN), r * .85 * np.cos(v * 1.75), np.sin(u * TURN) * r * np.sin(v * 1.75) * wob(u * TURN)), k.less(32, 12), k.less(9, 5), "holo", lambda u, v: c * (.30 + .95 * v ** 2.5)[:, None], away=(0, 0, 0)); k.sheet(lambda u, v: (np.cos(u * TURN) * r * .52 * np.sin(v * 1.6), r * (.25 + .40 * np.cos(v * 1.6)), np.sin(u * TURN) * r * .52 * np.sin(v * 1.6)), k.less(18, 8), k.less(6, 4), "glow", c * 1.5, away=(0, .2 * r, 0))
    k.tube([(np.cos(a) * r * .985 * wob(a), -.15 * r, np.sin(a) * r * .985 * wob(a)) for a in arc(33, 0, TURN * 32 / 33)], r * .025, "glow", c * 2.6, 4, 33, shut=True)
    for i in range(12):
        a = i * TURN / 12 + seed; l = r * (1.6 + 1.6 * luck(i, seed)); q = r * (.45 + .45 * (i % 2)); k.tube([(np.cos(a) * q * (1 - .35 * t) + .12 * r * np.sin(t * 6 + i), -.15 * r - l * t, np.sin(a) * q * (1 - .35 * t) + .12 * r * np.cos(t * 5 + i)) for t in arc(9)], lambda t: r * .03 * (1 - .8 * t), "holo", lambda u, v: c * (1.2 * (1 - v) ** 1.5 + .1)[:, None], 4, 8)


def swarm(k):
    """In the air: jellyfish of light that go slowly round the rings, and one over every table and along the bar."""
    dyes = ["#7fe8e4", "#ffc27a", "#a8f4d8", "#ffd9a8"]
    for ring, (many, r, y, way) in enumerate(((7, 8.4, 5.4, .55), (6, 11.6, 6.3, -.4))):
        with k.at((0, 0, 10.4)), k.moving(way, .10):
            for i in range(many):
                a = i * TURN / many + ring; z = np.sin(a) * r * (.72 if r > 9 else .82)
                with k.finely(.8), k.at((np.cos(a) * r, y + .7 * np.sin(i * 2.1 + ring), z)): jelly(k, .42 + .22 * luck(i, ring), dyes[(i + ring) % 4], i)
    for z in SEATS:
        with k.at((14.6, 2.75, z)), k.moving(1.2, .05): jelly(k, .30, "#ffc27a", int(z))
    with k.moving(0, .03):
        for i in range(9):
            with k.at((-14.2, 2.72 + .14 * np.sin(i * 1.9), 4.8 + i * 1.3)), k.finely(.8): jelly(k, .19, dyes[(i % 2)], i)


def tide(k):
    with k.at((0, 0, -MID)):
        ground(k); hall(k); front(k); behind_bar(k); stage(k); corners(k); swarm(k)
        for q, z in enumerate(SEATS): T.seats(k, 14.6, z, q * 2 + 1 if q != 1 else 0, lamp=False, dye=[WINE, "#1f6a6e", WINE][q]); T.sea_window(k, 1, z, X, SPRING, "#dfe6e4")
    # (For its light and its reflection only: the sea that moves behind the pipes is rooms.js.)
    k.part = "street"; a, b = lin("#0e5f70", 1.1), lin("#58dfe6", 1.3); k.sheet(lambda u, v: (-9.5 + 19 * u, 3.9 + 3.5 * v, 20.9 - MID + 0 * u), 1, 8, "line", lambda u, v: a + (b - a) * v[:, None], out=(0, 0, -1), small=True); k.flat((-30, -.01, -22), (30, -.01, -22), (-30, -.01, 2.0 - MID), "rough", "#8f9a9c", out=(0, 1, 0), small=True); k.part = "room"


at_ = lambda x, y, z: (x, y, z - MID)
HALL = dict(tide=dict(make=tide, sheet=2048, box=dict(lo=[-X, 0, 1.95 - MID], hi=[X, 8.4, ZB - MID], mid=[0, 2.2, 10.2 - MID], near=[120, 130], dance=[0, 10.4 - MID, 5], grain=1024), lamps=[dict(at=at_(0, 5.0, 10.4), power=260, colour="#cdeeee", size=1.2), dict(at=at_(0, 3.2, 17.6), power=150, colour="#c4f0ee", size=.5)]
    + [dict(at=at_(x, 6.4, z), power=110, colour="#bfe8ea", size=.8) for x in (-10.5, 10.5) for z in (5.5, 15.5)] + [dict(at=at_(-14.2, 2.4, z), power=60, colour="#ffc88a", size=.25) for z in (5.4, 8.6, 11.8, 14.9)] + [dict(at=at_(-15.8, 2.6, z), power=36, colour="#ffc88a", size=.25) for z in (7, 13)] + [dict(at=at_(14.6, 2.3, z), power=50, colour="#ffc88a", size=.25) for z in SEATS] + [dict(at=at_(e * 11.6, 3.4, 3.2), power=80, colour="#ffdcb0", size=.4) for e in (-1, 1)] + [dict(at=at_(e * 13.4, 3.0, 19.4), power=60, colour="#9ff0ea", size=.4) for e in (-1, 1)]))
