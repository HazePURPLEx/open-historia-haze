# Open Historia — made worlds: the weapon shop of the Liss (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# A hall as wide as a whole house: behind the shell mouth of its front (src/Game/Space/made/doings/liss/fronts.js), 17 wide, 17 deep. Shaped in the measures of that house: x to the right as he looks in, z from the front, metres; laid down with its middle at z 10.
# The weapons themselves are not in it: they are the real ones and are hung in by doings/showArms.js at ARMS_SHOWN (doings/liss/rooms.js). What stops him: doings/liss/solid.js ARMS. Whatever is moved here moves there too.
import numpy as np
import parts as P
from art import place
from clay import TURN, lin, luck

GOLD, BRONZE, PEARL, DARK, TEAL = P.GOLD, P.BRONZE, P.PEARL, P.DARK, P.TEAL
arc = P.arc
X, Z0, ZB, SPRING, HIGH, MID = 8.3, 1.98, 18.8, 3.08, 6.3, 10.0
RIBS, BAYS = (2.16, 3.2, 6.8, 10.4, 14.0, 17.6), (5.0, 8.6, 12.2)
NIGHT, STONE, LIT, WARM = "#0f3a45", "#10292d", "#a8f4ec", "#ffeed8"


def vault(x_, y0=SPRING, y1=HIGH, w=X):
    a = np.pi * (1 - x_); c, s = np.cos(a), np.sin(a); return np.sign(c) * np.abs(c) ** .5 * w, y0 + (y1 - y0) * np.maximum(s, 0) ** .7


def turned(k, about):
    """Lets the last sheet face a point."""
    s = k.sheets[-1]; M, T = k.stack[-1]
    if np.einsum("ij,ij->i", s["n"], (M @ np.asarray(about, float) + T) - s["p"]).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]


# Small things of the trade. ----------------------------------------------------------------------------------------------------------------------------------
def cell(k, h=.16, r=.026, lit=LIT):
    """What feeds a weapon: a tube of glass with light in it between two caps of gold."""
    k.lathe([[0, 0], [0, r], [.012, r * 1.12], [.030, r * 1.12], [.034, r * .9]], "gold", GOLD, 12); k.lathe([[.034, r * .46], [h - .034, r * .46]], "glow", lin(lit, 3.4), 8); k.lathe([[.034, r * .92], [h - .034, r * .92]], "glass", "#dff6f2", 12); k.lathe([[h - .034, r * .9], [h - .030, r * 1.12], [h - .014, r * 1.12], [h, r * .7], [h, 0]], "gold", GOLD, 12)


def cells(k, many=5, w=.42, lit=LIT):
    """Cells in a block that fills them."""
    k.box((-w / 2, 0, -.07), (w / 2, .06, .07), "lacquer", NIGHT, r=.014, small=True); k.box((-w / 2 - .003, .046, -.073), (w / 2 + .003, .054, .073), "gold", GOLD, r=.002, small=True); k.flat((-w / 2 + .03, .016, -.0715), (w / 2 - .03, .016, -.0715), (-w / 2 + .03, .026, -.0715), "glow", lin(lit, 3.5), out=(0, 0, -1))
    for n in range(many):
        with k.at((-w / 2 + (n + .5) * w / many, .056, 0)): cell(k, .15 + .03 * (n % 2), .026, lit)


def chest(k, w=.34, h=.17, d=.22, dye=NIGHT, label=0):
    """A case for one weapon or its cells: corners and clasps of gold, a paper on it that says what is in it."""
    k.box((-w / 2, 0, -d / 2), (w / 2, h, d / 2), "lacquer", dye, r=.018, small=True); k.box((-w / 2 - .002, h * .60, -d / 2 - .002), (w / 2 + .002, h * .65, d / 2 + .002), "gold", GOLD, r=.002, small=True)
    for e in (-1, 1): k.box((e * w * .30 - .016, h * .50, -d / 2 - .008), (e * w * .30 + .016, h * .74, -d / 2), "gold", GOLD, r=.004, small=True); [k.box((e * (w / 2 - .028), y, -d / 2 - .003), (e * (w / 2 + .003), y + .028, -d / 2 + .03), "gold", GOLD, r=.004, small=True) for y in (-.001, h - .027)]
    k.flat((-w * .17, h * .12, -d / 2 - .0015), (w * .17, h * .12, -d / 2 - .0015), (-w * .17, h * .50, -d / 2 - .0015), "print", "#ffffff", out=(0, 0, -1), uv=place(f"label{label % 8}"), small=True); k.tube([(-w * .16, h, 0), (-w * .14, h + .035, 0), (w * .14, h + .035, 0), (w * .16, h, 0)], .008, "gold", GOLD, 6, 9)


def sight(k, l=.20):
    """A glass to aim through, on its foot."""
    with k.at((0, .085, 0), 0, 1, np.pi / 2): k.lathe([[-l / 2, .020], [-l / 2, .034], [-l * .34, .036], [-l * .28, .022], [l * .22, .021], [l * .30, .029], [l / 2, .031], [l / 2, .022]], "steel", "#8f9da0", 16, small=True); k.lathe([[-l * .33, .0365], [-l * .30, .034]], "gold", GOLD, 16); k.lathe([[-l / 2 + .006, .024], [-l / 2 + .010, 0]], "glow", lin(LIT, 1.4), 14)
    k.box((-.05, 0, -.03), (.05, .012, .03), "gold", GOLD, r=.004, small=True); k.box((-.008, .012, -.010), (.008, .068, .010), "gold", GOLD, r=.003, small=True)


def tool(k, n, h=.17):
    """A small tool: a grip of dark wood or stone, a shank of steel, each with another end."""
    k.lathe([[0, .006], [.008, .013], [.05, .010], [.08, .013], [.088, .006]], "wood" if n % 2 else "glaze", "#5a3a22" if n % 2 else TEAL, 9); k.lathe([[.086, .008], [.096, .008]], "gold", GOLD, 9); k.lathe([[.096, .0042], [h, .0034]], "steel", "#b9c3c4", 7)
    if n % 3 == 0: k.box((-.012, h, -.002), (.012, h + .03, .002), "steel", "#b9c3c4", r=.0015, small=True)
    elif n % 3 == 1: k.lathe([[h, .012], [h + .008, .015], [h + .016, .012]], "steel", "#b9c3c4", 10)
    else: k.lathe([[h, .0036], [h + .03, 0]], "gold", GOLD, 7)


# The hall. ---------------------------------------------------------------------------------------------------------------------------------------------------
def shell_room(k):
    n, m = 8, 8; w, d = 2 * X / n, (ZB - 1.86) / m
    for i in range(n):
        for j in range(m): a, b = i % 2, j % 2; k.flat((-X + i * w, 0, 1.86 + j * d), (-X + (i + 1) * w, 0, 1.86 + j * d), (-X + i * w, 0, 1.86 + (j + 1) * d), "polish", "#35586a", out=(0, 1, 0), small=False, uv=lambda u, v, a=a, b=b: place("marble", .004)(1 - u if a else u, 1 - v if b else v))
    for i in range(1, n): k.box((-X + i * w - .010, -.004, 1.86), (-X + i * w + .010, .003, ZB), "gold", GOLD, r=.002, small=False)
    for j in range(1, m): k.box((-X, -.004, 1.86 + j * d - .010), (X, .003, 1.86 + j * d + .010), "gold", GOLD, r=.002, small=False)
    k.flat((-9.98, -.004, 1.25), (9.98, -.004, 1.25), (-9.98, -.004, 1.87), "stone", STONE, out=(0, 1, 0), nu=8, small=False); k.flat((-3.2, .004, -.25), (3.2, .004, -.25), (-3.2, .004, 1.87), "art", "#c9d6d6", out=(0, 1, 0), small=False, uv=place("marble", .004)); k.box((-3.2, -.004, 1.84), (3.2, .010, 1.88), "gold", GOLD, r=.003, small=False)
    # In its middle a great round of inlaid stone, shells all the way about, gold and a line of light round it.
    with k.at((0, 0, 8.0)):
        many = 12; polar = lambda u, r: (np.cos(u) * r, .008 + 0 * u, np.sin(u) * r)
        for q in range(many): k.sheet(lambda u, v, q=q: polar((q + u) * TURN / many, 1.36 + 1.30 * v), 10, 3, "polish", "#ffffff", out=(0, 1, 0), small=False, uv=lambda u, v, q=q: place("floor", .0006)(1 - u if q % 2 else u, v))
        k.sheet(lambda u, v: polar(u * TURN, 1.30 * v), 48, 3, "polish", "#e8f0ee", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(.5 + .45 * np.cos(u * TURN) * v, .5 + .45 * np.sin(u * TURN) * v))
        for r, w_ in ((1.33, .045), (2.69, .045), (4.7, .03)): k.lathe([[0, r + w_], [.013, r + w_ * .8], [.013, r - w_ * .8], [0, r - w_]], "gold", GOLD, 96, small=False)
        k.lathe([[.006, 2.80], [.012, 2.79], [.012, 2.77], [.006, 2.76]], "line", lin(LIT, 4.0), 96); P.ring(k, .34, LIT)
    # Along both sides: a base of drawers, tall arches in deep blue, a ledge that hides light, ribs of white between.
    for e in (-1, 1):
        k.box((e * (X + .02), 0, 1.86), (e * (X - .05), .14, ZB), "stone", STONE, r=.01, small=False); k.flat((e * X, .14, 1.86), (e * X, .14, ZB), (e * X, .80, 1.86), "lacquer", NIGHT, out=(-e, 0, 0), nu=6, small=False); k.box((e * (X + .02), .80, 1.86), (e * (X - .07), .845, ZB), "stone", PEARL, r=.012, small=False); k.box((e * X, .785, 1.86), (e * (X - .06), .80, ZB), "gold", GOLD, r=.004, small=False); k.flat((e * (X - .053), .108, 1.9), (e * (X - .053), .108, ZB), (e * (X - .053), .136, 1.9), "line", lin(LIT, 3.6), out=(-e, 0, 0))
        k.box((e * (X + .02), SPRING - .13, 1.86), (e * (X - .26), SPRING - .03, ZB), "shell", PEARL, r=.035, small=False); k.box((e * (X - .25), SPRING - .03, 1.86), (e * (X - .27), SPRING + .06, ZB), "gold", GOLD, r=.007, small=False); k.flat((e * (X - .04), SPRING - .02, 1.95), (e * (X - .04), SPRING - .02, ZB - .05), (e * (X - .19), SPRING - .02, 1.95), "glow", lin(WARM, 5.5), out=(0, 1, 0)); k.flat((e * (X - .10), SPRING - .134, 2.4), (e * (X - .10), SPRING - .134, ZB - .1), (e * (X - .14), SPRING - .134, 2.4), "line", lin("#fff0d8", 4.0), out=(0, -1, 0))
        for a, b in zip(RIBS[1:-1], RIBS[2:]):
            for i in range(4):
                for y0, y1 in ((.20, .46), (.49, .75)): z0, z1 = a + .24 + i * (b - a - .48) / 4 + .02, a + .24 + (i + 1) * (b - a - .48) / 4 - .02; k.box((e * (X + .01), y0, z0), (e * (X - .030), y1, z1), "lacquer", "#1a5460", r=.012, small=False); k.tube([(e * (X - .030), (y0 + y1) / 2, (z0 + z1) / 2 + q) for q in (-.09, .09)], .009, "gold", GOLD, 7, 1); k.box((e * (X - .029), y1 - .035, z0 + .03), (e * (X - .032), y1 - .029, z1 - .03), "gold", GOLD, r=.001, small=True)
        for z in BAYS: arch(k, e, z)
        stores(k, e, 15.8)
        with k.at((e * X, 0, 2.70), e * np.pi / 2): k.flat((-.52, .845, 0), (.52, .845, 0), (-.52, SPRING, 0), "shell", PEARL, out=(0, 0, -1), small=False); P.fluted(k, (-.36, -.005), (.36, -.005), .98, 2.72, (0, -1), "pearl", PEARL, .10, .022); [k.box((-.38, y, -.03), (.38, y + .02, .0), "gold", GOLD, r=.004, small=True) for y in (.965, 2.72)]
        with k.at((e * X, 0, 18.2), e * np.pi / 2): k.flat((-.66, .845, 0), (.66, .845, 0), (-.66, SPRING, 0), "shell", PEARL, out=(0, 0, -1), small=False)
        for z in RIBS:
            k.box((e * (X + .05), 0, z - .17), (e * (X - .20), SPRING + .03, z + .17), "pearl", PEARL, r=.05, small=False); k.box((e * X, 0, z - .20), (e * (X - .24), .30, z + .20), "stone", STONE, r=.02, small=False); k.box((e * X, .30, z - .19), (e * (X - .225), .325, z + .19), "gold", GOLD, r=.006, small=False)
            for q in (-.11, .11): k.box((e * (X - .195), .36, z + q - .008), (e * (X - .208), SPRING, z + q + .008), "gold", GOLD, r=.003, small=False)
            # (A shell of glass with light in it on every rib.)
            with k.at((e * (X - .21), 2.18, z)): k.lathe([[-.20, .02], [-.17, .035], [.14, .035], [.17, .02]], "glow", lin("#fff0d8", 3.4), 10); k.lathe([[-.23, .0], [-.22, .045], [-.19, .055]], "gold", GOLD, 14); k.lathe([[.16, .055], [.19, .045], [.20, 0]], "gold", GOLD, 14); k.lathe([[-.19, .054], [.16, .054]], "glass", "#fff6e8", 14)
    # The ceiling: between two ribs it is grooved like the inside of a shell, and light climbs up it from the ledges.
    prof = lambda v: (np.interp(v, [0, .12, .5, .88, 1], [0, .20, .23, .20, 0]), np.interp(v, [0, .12, .5, .88, 1], [-.17, -.15, 0, .15, .17]))
    for a, b in zip(RIBS, (*RIBS[1:], ZB + .1)):
        g = max(1, int(round((b - a) / .6))); dent = lambda v: .085 * np.abs(np.sin(v * g * np.pi)) ** .8
        k.sheet(lambda u, v, a=a, b=b, dent=dent: (vault(u)[0] * (1 + dent(v) / X), vault(u)[1] + dent(v) * np.sin(np.pi * u) ** .3, a + (b - a) * v), 56, g * 8, "shell", "#e9e8df", small=False); turned(k, (0, 1.5, (a + b) / 2))
        for q in range(1, g): k.tube([(vault(u)[0] * (1 - .012 / X), vault(u)[1] - .012, a + (b - a) * q / g) for u in arc(41, .03, .97)], .010, "gold", GOLD, 5, 40)
    for z in RIBS:
        k.sheet(lambda u, v, z=z: (vault(u)[0] * (1 - prof(v)[0] / X), vault(u)[1] - prof(v)[0] * np.sin(np.pi * u) ** .3, z + prof(v)[1]), 60, 8, "pearl", PEARL, small=False); turned(k, (0, 1.5, z))
        for q in (-.11, .11): k.tube([(vault(u)[0] * (1 - .226 / X), vault(u)[1] - .226 * np.sin(np.pi * u) ** .3, z + q) for u in arc(49, .001, .999)], .011, "gold", GOLD, 5, 48)
    # Over the glass of the front, seen from inside: white, with a fan of gold; and beside it, where the hall is narrower than its front, a picture of light for the street.
    k.sheet(lambda u, v: (vault(u)[0], np.minimum(3.96, vault(u)[1]) * (1 - v) + vault(u)[1] * v, Z0 + 0 * u), 60, 4, "shell", PEARL, out=(0, 0, 1), small=False); k.box((-X, 3.93, Z0 - .02), (X, 4.0, Z0 + .10), "gold", GOLD, r=.02, small=False)
    for t in arc(15, .12, .88): x, y = vault(np.array(t)); k.tube([(x * .22, 4.0, Z0 + .02), (x * .965, 4.0 + (y - 4.0) * .94, Z0 + .02)], .010, "gold", GOLD, 5, 1)
    k.tube([(np.cos(a) * 1.75, 4.0 + np.sin(a) * .62, Z0 + .02) for a in arc(25, 0, np.pi)], .016, "gold", GOLD, 6, 24)
    for e in (-1, 1): k.flat((e * (X - .05), 0, Z0), (e * 9.98, 0, Z0), (e * (X - .05), 4.05, Z0), "lacquer", NIGHT, out=(0, 0, -1), small=False); k.flat((min(e * 8.5, e * 9.75), .75, Z0 - .035), (max(e * 8.5, e * 9.75), .75, Z0 - .035), (min(e * 8.5, e * 9.75), 3.3, Z0 - .035), "screen", lin(LIT, 1.6), out=(0, 0, -1), uv=place("plan", .003), small=False); k.box((e * 8.44, .69, Z0 - .018), (e * 9.81, 3.36, Z0 + .01), "gold", GOLD, r=.01, small=False)


def arch(k, e, z):
    """A deep arch in the side wall where one weapon hovers before a fan of gold: under it a ring of light, beside it its cells, a glass to aim through and its paper."""
    def fill(_n, x0, x1, y, q):
        with k.at((0, y, q - .03)): k.box((-.80, 0, -.15), (.80, .035, .15), "velvet", "#0d3440", r=.014, small=False); k.box((-.806, .004, -.156), (.806, .014, .156), "gold", GOLD, r=.003, small=False)
        with k.at((0, y + .036, q - .03), 0, (2.1, 1, .36)): P.ring(k, .28, LIT, .40)
        # (Light that rises behind it, and a fan raised in gold before that.)
        b = q + .23; low, up = lin("#7fe9e4", .62), lin("#1d6a78", .30); k.sheet(lambda u, v: (-np.cos(u * np.pi) * (.42 + .84 * v), y + .02 + np.sin(u * np.pi) ** .8 * (.42 + 1.24 * v) * np.clip(1.62 / 1.66, 0, 1), b + .012 + 0 * u), 40, 8, "line", lambda u, v: low + (up - low) * (v ** .8)[:, None], out=(0, 0, -1))
        for a in arc(9, .22, np.pi - .22): c, d = np.cos(a), np.sin(a); t = min(1.20 / max(abs(c), 1e-6), 1.72 / d if abs(c) < .3 else 1.45); k.tube([(c * .42, y + .02 + d * .42, b), (c * t, y + .02 + d * t, b)], .007, "gold", GOLD, 5, 1)
        for r in (.42, .98): k.tube([(np.cos(a) * r, y + .02 + np.sin(a) * r, b) for a in arc(33, .02, np.pi - .02)], .009, "gold", GOLD, 5, 32)
        with k.at((-.97, y, q - .02), .1): cells(k, 4, .26)
        with k.at((.99, y, q + .06), -.5): sight(k)
        with k.at((.93, y, q - .13), -.15): P.card(k, .13)
    with k.at((e * X, 0, z), e * np.pi / 2): P.niche(k, 0, .90, 2.80, 0, 2.52, .54, 1, "#1d5a68", PEARL, "#fff0d8", fill, .40, (-1.80, 1.80, .845, SPRING))


def stores(k, e, z):
    """Behind the counter: shelves with what goes over it."""
    def fill(n, x0, x1, y, q):
        for i in range(6):
            t = luck(i, n, e + 3); x = x0 + (i + .5) * (x1 - x0) / 6
            with k.at((x, y, q), (t - .5) * .12):
                if (i + n) % 3 == 0: cells(k, 5, .34, LIT if (i + n) % 2 else "#ffc98a")
                elif (i * 2 + n) % 5 == 1: sight(k, .22)
                else:
                    chest(k, .35, .15 + .05 * t, .24, [NIGHT, PEARL, "#1a5460", "#7a4a2a"][(i + n * 3) % 4], i + n * 2)
                    if t > .6 and n < 3:
                        with k.at((0, .15 + .05 * t, 0), .1): chest(k, .27, .10, .19, ["#1a5460", NIGHT, PEARL][(i + n) % 3], i + 3)
    with k.finely(.8), k.at((e * X, 0, z), e * np.pi / 2): P.niche(k, 0, .90, 2.86, 0, 2.9, .44, 4, "#1d5a68", PEARL, WARM, fill, .20, (-1.80, 1.80, .845, SPRING))


def behind(k):
    """The far wall: a great shell of mother of pearl lit from behind and from below, three arches beside it on each side for what the guard carries, and under it the bench where weapons are mended."""
    k.sheet(lambda u, v: (vault(u)[0], SPRING + (vault(u)[1] - SPRING) * v, ZB + 0 * u), 60, 3, "shell", PEARL, out=(0, 0, -1), small=False); k.flat((-4.80, .0, ZB), (4.80, .0, ZB), (-4.80, SPRING, ZB), "shell", PEARL, out=(0, 0, -1), nu=6, small=False)
    for e in (-1, 1):
        for q in (5.3, 6.3, 7.3):
            def fill(_n, x0, x1, y, w):
                low, up = lin("#7fe9e4", .62), lin("#1d6a78", .30); k.sheet(lambda u, v: (e * q + (u - .5) * .74, y + 1.86 * v, w + .176 + 0 * u), 2, 12, "line", lambda u, v: low + (up - low) * (v ** .8)[:, None], out=(0, 0, -1))
                with k.at((e * q, y, w - .02)): P.ring(k, .15, LIT, .24)
            P.niche(k, e * q, .66, 2.76, ZB, .80, .44, 1, "#1d5a68", PEARL, "#fff0d8", fill, .30, (e * q - .5, e * q + .5, .0, SPRING))
            k.box((e * q - .43, .16, ZB - .03), (e * q + .43, .56, ZB), "lacquer", NIGHT, r=.012, small=False); k.tube([(e * q - .12, .37, ZB - .035), (e * q + .12, .37, ZB - .035)], .009, "gold", GOLD, 7, 1)
        k.flat((e * 7.8, 0, ZB), (e * X, 0, ZB), (e * 7.8, SPRING, ZB), "shell", PEARL, out=(0, 0, -1), small=False); k.box((e * 4.8, 0, ZB - .035), (e * X, .12, ZB), "stone", STONE, r=.01, small=False); k.box((e * 4.72, 0, ZB - .10), (e * 4.84, SPRING, ZB), "pearl", PEARL, r=.03, small=False)
    k.box((-X, SPRING - .06, ZB - .10), (X, SPRING + .02, ZB), "shell", PEARL, r=.03, small=False); k.box((-X, SPRING - .075, ZB - .105), (X, SPRING - .06, ZB - .02), "gold", GOLD, r=.004, small=False)
    # The shell: thirteen ribs that swell and meet at its foot.
    N, R, y0 = 13, 3.05, 1.56
    def shell(u, v):
        t = u * N; w = np.abs(np.sin(t * np.pi)) ** .75; r = .30 + (R - .30) * v; r = r * (1 + .055 * w * v ** 3); a = np.pi * (1 - u) * 1.0; return np.cos(a) * r, y0 + np.sin(a) * r * 1.06, ZB - .10 - .36 * (1 - v ** 2.2) ** .8 - .15 * w * v ** .8
    b0, b1 = lin("#e9b77a"), lin("#f6f1e6"); k.sheet(shell, N * 12, 26, "pearl", lambda u, v: b0 + (b1 - b0) * np.clip(v * 1.5 + .12 * np.abs(np.sin(u * N * np.pi)), 0, 1)[:, None], out=(0, 0, -1), small=False)
    for q in range(1, N): k.tube([np.array(shell(np.array(q / N), np.array(v))) - [0, 0, .012] for v in arc(17, .02, 1)], lambda t: .010 + .010 * t, "gold", GOLD, 6, 16)
    edge = [np.array(shell(np.array(u), np.array(1.0))) for u in arc(N * 8 + 1)]; k.tube(edge, .026, "gold", GOLD, 7, N * 8); k.sheet(lambda u, v: (-np.cos(u * np.pi) * (R + .10 + .10 * v), y0 + np.sin(u * np.pi) * (R + .10 + .10 * v) * 1.06, ZB - .035 + 0 * u), 72, 1, "glow", lin(WARM, 6.0), out=(0, 0, -1))
    k.tube([(-np.cos(a) * (R + .30), y0 + np.sin(a) * (R + .30) * 1.06, ZB - .03) for a in arc(65, 0, np.pi)], .035, "gold", GOLD, 8, 64); k.ball((0, y0 + .06, ZB - .50), (.30, .27, .12), "pearl", "#f3e2c6", 28, 14, small=False)
    # (Rays of gold go on from it to the ceiling, dots of light at their ends.)
    for q in range(1, N):
        a = np.pi * (1 - q / N); c, d = np.cos(a), np.sin(a); far = next((t for t in np.arange(3.9, 9, .02) if abs(c * t) > 7.6 or y0 + d * t > np.interp(c * t, *vault(np.array(arc(81)))) - .34), 3.9)
        if y0 + d * 4.0 > SPRING + .1 and far > 4.2: k.tube([(c * 3.92, y0 + d * 3.92, ZB - .012), (c * far, y0 + d * far, ZB - .012)], .011, "gold", GOLD, 6, 1); k.ball((c * far, y0 + d * far, ZB - .02), .035, "glow", lin("#fff0d8", 3.4), 10, 6)
    k.tube([(x * .955, y0 + (y - y0) * .925, ZB - .012) for x, y in zip(*vault(np.array(arc(61, .08, .92))))], .012, "gold", GOLD, 6, 60)
    k.flat((-4.70, .95, ZB - .03), (4.70, .95, ZB - .03), (-4.70, 1.50, ZB - .03), "lacquer", NIGHT, out=(0, 0, -1), nu=6, small=False); k.box((-4.72, 1.49, ZB - .16), (4.72, 1.54, ZB), "stone", PEARL, r=.012, small=False); k.box((-4.72, 1.478, ZB - .165), (4.72, 1.49, ZB - .13), "gold", GOLD, r=.003, small=False); k.flat((-4.6, 1.476, ZB - .11), (4.6, 1.476, ZB - .11), (-4.6, 1.476, ZB - .08), "line", lin("#fff0d8", 5.0), out=(0, -1, 0))
    # The bench.
    y, z0 = .96, 18.02; k.box((-4.55, .12, z0 + .05), (4.55, y - .05, ZB), "lacquer", NIGHT, r=.02, small=False); k.box((-4.5, 0, z0 + .12), (4.5, .13, ZB), "stone", STONE, r=.01, small=False); k.box((-4.62, y - .05, z0), (4.62, y, ZB - .02), "stone", "#f4f2ea", r=.016, small=False); k.box((-4.60, y - .064, z0 + .012), (4.60, y - .05, z0 + .03), "gold", GOLD, r=.004, small=False); k.flat((-4.4, y - .066, z0 + .06), (4.4, y - .066, z0 + .06), (-4.4, y - .066, z0 + .09), "line", lin("#fff0d8", 4.0), out=(0, -1, 0))
    for i in range(10):
        a = -4.45 + i * .89
        for q0, q1 in ((.18, .50), (.53, .86)): k.box((a + .03, q0, z0 + .03), (a + .86, q1, z0 + .07), "lacquer", "#1a5460", r=.012, small=False); k.tube([(a + .34, (q0 + q1) / 2, z0 + .025), (a + .55, (q0 + q1) / 2, z0 + .025)], .009, "gold", GOLD, 7, 1)
    with k.at((-3.75, y, z0 + .36), .1): cells(k, 7, .62)
    with k.at((-3.05, y, z0 + .40), -.1): chest(k, .46, .20, .28, PEARL, 3)
    with k.at((-3.03, y + .20, z0 + .40), .15): chest(k, .32, .12, .22, "#1a5460", 1)
    # (A weapon taken apart on dark cloth: barrel, coil, grip, bolts in a row; a lamp with a lens bent over it.)
    k.box((-2.42, y, z0 + .10), (-1.02, y + .010, z0 + .60), "velvet", "#0d3440", r=.004, small=False)
    with k.at((-1.95, y + .045, z0 + .24), 0, 1, np.pi / 2): k.lathe([[-.36, .014], [-.36, .026], [-.30, .030], [-.28, .020], [.10, .020], [.12, .034], [.30, .034], [.33, .022], [.33, .012]], "steel", "#a9b7b8", 14); [k.lathe([[q, .038], [q + .012, .040], [q + .024, .038]], "gold", GOLD, 14) for q in (.13, .17, .21, .25)]
    with k.at((-1.40, y + .012, z0 + .30), .5): k.box((-.03, 0, -.10), (.03, .034, .10), "pearl", PEARL, r=.014); k.box((-.10, 0, .06), (.03, .034, .12), "pearl", PEARL, r=.014)
    for i in range(6):
        with k.at((-2.28 + i * .10, y + .010, z0 + .48)): k.lathe([[0, .016], [.010, .018], [.028, .010], [.034, .010], [.036, 0]], "gold" if i % 2 else "steel", GOLD if i % 2 else "#b9c3c4", 10)
    with k.at((-1.30, y + .010, z0 + .47)): k.lathe([[0, .045], [.010, .05], [.022, .045], [.024, .02]], "gold", GOLD, 20); k.ball((0, .034, 0), .026, "glow", lin(LIT, 2.4), 12, 7)
    k.tube([(-.80, y, z0 + .50), (-.80, y + .32, z0 + .50), (-1.05, y + .56, z0 + .40), (-1.45, y + .52, z0 + .30)], .014, "gold", GOLD, 8, 14)
    with k.at((-.80, y, z0 + .50)): k.lathe([[0, .10], [.014, .10], [.024, .03], [.03, .016]], "gold", GOLD, 20)
    with k.at((-1.47, y + .47, z0 + .29)): k.lathe([[0, .115], [.02, .125], [.045, .115]], "gold", GOLD, 26); k.lathe([[.020, .112], [.012, .06], [.010, 0]], "glass", "#e4f6f4", 26); k.lathe([[.036, .110], [.036, .098]], "glow", lin("#fff0d8", 6.0), 26)
    # (Tools upright in a block, oils, cloths.)
    with k.at((.98, y, z0 + .42)):
        k.box((-.40, 0, -.06), (.40, .07, .06), "wood", "#5a3a22", r=.012, small=True); k.box((-.404, .058, -.064), (.404, .066, .064), "gold", GOLD, r=.002, small=True)
        for i in range(11):
            with k.at((-.35 + i * .07, .045, (.018 if i % 2 else -.018)), i * 1.3, .9 + .25 * luck(i, 4)): tool(k, i)
    for i, (d, h) in enumerate((("#b7772f", .20), ("#1d7f84", .26), ("#d9b26a", .17))):
        with k.at((1.66 + i * .15, y, z0 + .42 - .05 * (i % 2))): P.bottle(k, h, .044, d, i)
    with k.at((2.26, y, z0 + .38), .1): P.folded(k, 4, .28, .22, ["#f1ede2", "#1d7f84"], seed=9)
    with k.at((3.02, y, z0 + .36), -.12): chest(k, .60, .16, .30, NIGHT, 5)
    with k.at((3.75, y, z0 + .38), .12): cells(k, 6, .54, "#ffc98a")
    # (Plans of weapons, drawn in light over both ends of it.)
    for x, a in ((-3.4, .10), (3.4, -.10)):
        with k.at((x, 0, z0 + .30), a), k.moving(0, .012): k.flat((-.62, 1.66, 0), (.62, 1.66, 0), (-.62, 2.28, 0), "screen", lin("#c9fff8", 1.7), out=(0, 0, -1), uv=place("plan2", .003), small=True); k.flat((-.62, 1.66, .004), (.62, 1.66, .004), (-.62, 2.28, .004), "lacquer", NIGHT, out=(0, 0, 1), small=True); k.box((-.63, 1.645, -.005), (.63, 1.657, .005), "gold", GOLD, r=.002, small=True)


def bar(k, r, z, A, half=.42, HI=1.02, dye=PEARL, mat="pearl", lit=LIT, fine=(6, 10)):
    """A counter bent towards whoever comes, round at both ends: grooved, over a dark foot with light under it, a wide top of marble. Its middle line goes round (0, z), `r` from it, `A` to both sides. Gives back (a, o) => the place on its top at the angle a, o nearer to him."""
    L, C = 2 * A * r, np.pi * half; whole = 2 * L + 2 * C
    def line(u, o=0.0):
        s = (np.asarray(u, float) % 1.0) * whole; h = half + o; a1 = -A + s / r; a2 = A - (s - L - C) / r; f = s < L; c = (s >= L) & (s < L + C); b = (s >= L + C) & (s < 2 * L + C); t = np.where(c, (s - L) / half, (s - 2 * L - C) / half); m = np.where(f, a1, np.where(b, a2, np.where(c, A, -A))); w = np.where(f, r + h, np.where(b, r - h, r)); x, q = np.sin(m) * w, z - np.cos(m) * w
        # (Round an end: from the front over the side to the back.)
        cap = np.where(c, 1, -1); out = np.where(c | ~(f | c | b), 1.0, 0.0); ang = np.where(c, np.pi / 2 - t, np.pi / 2 - t); ox, oz = np.cos(m) * cap, np.sin(m) * cap; fx, fz = np.sin(m), -np.cos(m); s1 = np.where(c, 1, -1); return x + out * h * (np.cos(ang) * ox + np.sin(ang) * fx * s1), q + out * h * (np.cos(ang) * oz + np.sin(ang) * fz * s1)
    mid = (0, .5, z - r + .06); n = int(whole / .11); f = lambda u: -.022 * np.abs(np.cos(u * n * np.pi)) ** 6
    ringed = lambda rows, mat, dye, many, small=False: (k.sheet(lambda u, v: (line(u, np.interp(v * (len(rows) - 1), range(len(rows)), [q[1] for q in rows]))[0], np.interp(v * (len(rows) - 1), range(len(rows)), [q[0] for q in rows]), line(u, np.interp(v * (len(rows) - 1), range(len(rows)), [q[1] for q in rows]))[1]), many, len(rows) - 1, mat, dye, away=mid, small=small))
    ringed([[0, -.08], [.13, -.08]], "stone", STONE, 100); k.sheet(lambda u, v: (line(u, -.075 + .06 * v)[0], .135 + 0 * u, line(u, -.075 + .06 * v)[1]), 120, 1, "glow", lin(lit, 5.0), out=(0, -1, 0))
    k.sheet(lambda u, v: (line(u, f(u) + .05 * np.sin(v * 3.0) ** 2 * (1 - v) + .03 * v ** 4)[0], .14 + (HI - .24) * v, line(u, f(u) + .05 * np.sin(v * 3.0) ** 2 * (1 - v) + .03 * v ** 4)[1]), n * fine[0], fine[1], mat, dye, away=mid, small=False)
    ringed([[.14, .0], [.15, .035], [.175, .035], [.185, .0]], "gold", GOLD, 120); ringed([[HI - .115, .02], [HI - .10, .055], [HI - .07, .055], [HI - .055, .03]], "gold", GOLD, 120)
    ringed([[HI - .055, .03], [HI - .050, .085], [HI - .015, .095], [HI, .080]], "stone", "#f4f2ea", 120)
    # (Its top, from the edge to a line along its middle.)
    def top(u, v): x, q = line(u, .080); a = np.clip(np.arctan2(x, z - q), -A, A); return x + (np.sin(a) * r - x) * v, HI + 0 * u, q + (z - np.cos(a) * r - q) * v
    k.sheet(top, 120, 4, "art", "#ffffff", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(.5 + top(u, v)[0] / max(7.2, 2.3 * r * np.sin(A) + 1), .5 + (top(u, v)[2] - (z - r) - .11) / 7.2))
    return lambda a, o=0.0: ((np.sin(a) * (r + o), HI, z - np.cos(a) * (r + o)), a)


def counter(k):
    """On it a case of glass, a slate of light, and the ring over which a weapon hangs in the air."""
    put = bar(k, 6.2 - .29, 13.6 + 6.2, .475 - .065)
    # (The case: dark velvet, cells, glasses to aim through, clasps of gold.)
    p, a = put(.27, .04)
    with k.at(p, a * -1):
        w, d, h = .72, .25, .30; k.box((-w - .02, 0, -d - .02), (w + .02, .035, d + .02), "gold", GOLD, r=.008, small=False); k.box((-w, .03, -d), (w, .045, d), "velvet", "#0d3440", r=.006, small=False)
        for c0, c1, c2, o in (((-w, .04, -d), (w, .04, -d), (-w, h, -d), (0, 0, -1)), ((-w, .04, -d), (-w, .04, d), (-w, h, -d), (-1, 0, 0)), ((w, .04, -d), (w, .04, d), (w, h, -d), (1, 0, 0)), ((-w, h, -d), (w, h, -d), (-w, h, d), (0, 1, 0))): k.flat(c0, c1, c2, "glass", "#e4f4f2", out=o)
        for q in (-1, 1): k.box((-w - .007, h - .007, q * d - .007), (w + .007, h + .007, q * d + .007), "gold", GOLD, r=.003, small=True); k.box((q * w - .007, h - .007, -d), (q * w + .007, h + .007, d), "gold", GOLD, r=.003, small=True); [k.box((q * w - .007, .03, t * d - .007), (q * w + .007, h, t * d + .007), "gold", GOLD, r=.003, small=True) for t in (-1, 1)]
        k.flat((-w + .02, h - .010, -d + .02), (w - .02, h - .010, -d + .02), (-w + .02, h - .010, -d + .035), "glow", lin("#fff0d8", 5.0), out=(0, -1, 0))
        for i, x in enumerate((-.56, -.30, -.02, .28, .56)):
            with k.at((x, .046, .02), .3 * (-1) ** i): (cells(k, 4, .22, LIT) if i in (0, 3) else sight(k, .19) if i in (1, 4) else chest(k, .24, .11, .16, "#1a5460", 2))
    p, a = put(-.115, -.02)
    with k.at(p, -a): P.ring(k, .25, LIT, .55)
    p, a = put(-.40, .02)
    with k.at(p, -a + .1): P.till(k)
    p, a = put(.06, .03)
    with k.at(p, -a): k.box((-.24, 0, -.17), (.24, .012, .17), "velvet", "#0d3440", r=.005, small=False); k.box((-.246, .002, -.176), (.246, .007, .176), "gold", GOLD, r=.002, small=True)
    p, a = put(-.27, .20)
    with k.at(p, -a): P.card(k, .16)


def stands(k):
    """Two stands with hoods of glass, for what is best."""
    for x, hood in ((3.1, 1.0), (-3.1, 1.7)):
        with k.at((x, 0, 8.0)):
            k.lathe([[0, .56], [.04, .565], [.075, .54], [.09, .50]], "stone", STONE, 44, small=False); k.lathe([[.092, .505], [.112, .49]], "glow", lin(LIT, 4.5), 44); k.lathe([[.105, .50], [.125, .47], [.135, .44]], "gold", GOLD, 44, small=False)
            k.lathe([[.135, .43], [.22, .34], [.40, .27], [.60, .275], [.76, .37], [.86, .53]], "pearl", PEARL, 144, ruffle=lambda a, v: 1 - .035 * np.abs(np.cos(a * 12)) ** 5, soft=5, small=False); k.lathe([[.85, .53], [.865, .585], [.90, .60], [.925, .59], [.93, .56]], "gold", GOLD, 56, small=False); k.lathe([[.928, .57], [.948, .55], [.95, .30], [.95, 0]], "velvet", "#0d3440", 44, small=False)
            with k.at((0, .95, 0)): P.ring(k, .30, LIT, .30)
            y = .945; top = y + hood; R = .53; k.sheet(lambda u, v: (np.cos(u * TURN) * R * np.cos(np.clip(v * 2 - 1, 0, 1) * np.pi / 2), np.where(v < .5, y + (hood - R * .75) * v * 2, top - R * .75 + R * .75 * np.sin(np.clip(v * 2 - 1, 0, 1) * np.pi / 2)), np.sin(u * TURN) * R * np.cos(np.clip(v * 2 - 1, 0, 1) * np.pi / 2)), 44, 18, "glass", "#e4f6f4", away=(0, 1.3, 0))
            k.lathe([[y - .004, R + .02], [y + .02, R + .018], [y + .026, R - .012]], "gold", GOLD, 56); k.lathe([[top - .012, .06], [top + .004, .055], [top + .02, .018], [top + .05, .026], [top + .072, .018], [top + .078, 0]], "gold", GOLD, 18)


def above(k):
    """What hangs in the air under the ceiling: three hoops of light with drops of glass, and between them their sign for the craft, drawn in light, that slowly turns."""
    for r, y, many, q in ((3.2, 5.10, 28, 0), (2.25, 4.72, 20, 1), (1.35, 4.36, 0, 2)):
        with k.at((0, 0, 8.0)), k.moving(.35 * (-1) ** q, .02):
            P.hoop(k, (0, y, 0), r, "#ffe6c4", 5.5)
            for n in range(many):
                a = n * TURN / many; h = .22 + .30 * abs(np.sin(n * 1.7 + q)); x, z = np.cos(a) * r, np.sin(a) * r
                with k.at((x, y - h, z)): k.tube([(0, .05, 0), (0, h - .02, 0)], .0035, "gold", GOLD, 4, 1); k.lathe([[-.10, 0], [-.085, .034], [-.03, .055], [.03, .030], [.05, .010]], "glass", "#e9fbf8", 12, soft=2); k.ball((0, -.045, 0), .018, "glow", lin("#fff0d8", 6.0), 8, 6); k.lathe([[.035, .026], [.055, .012], [.06, 0]], "gold", GOLD, 10)
    with k.at((0, 3.52, 8.0)), k.moving(1.6, .03):
        c = lin(LIT, 1.5); lines = [[(0, -.62, 0), (0, .62, 0)], [(-.46, .52, 0), (-.40, .05, 0), (-.18, -.28, 0), (0, -.36, 0)], [(.46, .52, 0), (.40, .05, 0), (.18, -.28, 0), (0, -.36, 0)]]
        for l in lines: k.tube(l, .026, "holo", lambda u, v: np.broadcast_to(c, (len(u), 3)), 8, 1 if len(l) == 2 else 18)
        k.tube([(np.cos(a) * .80, np.sin(a) * .80, 0) for a in arc(64, 0, TURN * 63 / 64)], .014, "holo", lambda u, v: np.broadcast_to(c * .7, (len(u), 3)), 6, 64, shut=True)


def arms(k):
    with k.at((0, 0, -MID)): shell_room(k); behind(k); counter(k); stands(k); above(k)
    # (What stands before it and throws light back while the light is laid: the pavement and the arcade's roof.)
    k.part = "street"; k.flat((-14, -.01, -22), (14, -.01, -22), (-14, -.01, 1.8 - MID), "rough", "#aeb7b9", out=(0, 1, 0), small=True); k.flat((-14, 4.9, -12), (14, 4.9, -12), (-14, 4.9, 1.8 - MID), "rough", "#c9cdc8", out=(0, -1, 0), small=True); k.part = "room"


at_ = lambda x, y, z: (x, y, z - MID)
HALLS = dict(arms=dict(make=arms, sheet=2048, box=dict(lo=[-X, 0, 1.9 - MID], hi=[X, 6.0, ZB - MID], mid=[0, 1.75, 8.2 - MID], near=[120, 130], inlaid=[0, 8.0 - MID, 2.66]), lamps=[dict(at=at_(0, 4.3, 8.0), power=210, colour='#fff4e6', size=.6), dict(at=at_(0, 4.6, 3.6), power=80, colour='#fff4e6', size=.4), dict(at=at_(0, 3.9, 13.2), power=110, colour='#fff4e6', size=.4), dict(at=at_(-2.4, 1.6, 17.7), power=16, colour="#ffc68a"), dict(at=at_(2.4, 1.6, 17.7), power=16, colour="#ffc68a"), dict(at=at_(-5.6, 3.6, 15.8), power=32, colour='#fff4e6'), dict(at=at_(5.6, 3.6, 15.8), power=32, colour='#fff4e6')]))
