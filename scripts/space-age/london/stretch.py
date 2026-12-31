# Open Historia — London: the way from the player's flat to the first stretch of Kingsland Road, as one place (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# made-worlds/street/bake.py works out its light: python ../made-worlds/street/bake.py lay <folder> --of stretch --samples 14      The folder needs signs.json and prints.json (signs.py, prints.py).
# x to the right, y ahead (south, to the bridge), z up; the game's z is -y. The road's middle is x = 0, its kerbs at 4.6 m, the houses' fronts at 8.4 m: closer than on the map, one lane each way, so that the lit windows of both sides stand round whoever walks here. He lives on the right (x > 0): a door between two shops, a stair, the flat over the restaurant.
import os
import sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forms import ASPHALT, BOARDS, CLOTH, FLOOD, GLASS, GLOW, GRANITE, METAL, PAINT, PANES, PLASTER, PRINT, RED, RENDER, ROAD, SIGN, SLAB, SLATE, STOCK, TILE, Town  # noqa: E402
import clay  # noqa: E402
import things as T  # noqa: E402
import shops as S  # noqa: E402
import home as H  # noqa: E402
from traffic import traffic, FROM, TO  # noqa: E402
from clay import lin, mix, TAU  # noqa: E402

F, K, UP, BEGIN, END, FAR = 8.4, 4.6, .13, -24., 46., 420.
WATER, STONES = None, .13   # (no sea; the plane the wet ground mirrors in)
# The grounds that light and game have as a picture each: from where to where, how many dots of light, how high, of what (kind in forms.py).
GROUNDS = [(-K, K, BEGIN, END + 26, 140, 990, 0., ROAD), (K + .15, F + .9, BEGIN, END + 26, 100, 1200, UP, SLAB), (-F - .9, -K - .15, BEGIN, END + 26, 70, 990, UP, SLAB)]
# What each thing is to the light (kinds of clay.py). The game gets forms.py's own number: `look` in the file.
AS = np.zeros(20, "u1"); AS[[METAL]] = clay.STEEL; AS[[GLOW, SIGN]] = clay.CLAY; AS[GLASS] = clay.GLASS; AS[CLOTH] = clay.CLAY; AS[PANES] = clay.ROCK
SKY = (.021, .027, .043), (.044, .045, .055)   # over him, and low down over the town: blue, as rain clouds over a lit city are
LAMPS, STOPS, HALOS, RUNS = [], [], [], []
ROOMS = (2, 3), (4.5, 15.6, -1.2, 4.6)   # his house: its zones (home.py), and between where the lamps are that light it (the nearest of the street are among them)
# Where the shops stand: name, width, kind, paint, wall, floors, awning, notices, more.
HERE = [("pearl", 5.4, "travel", "#1b2f4c", (RED, "#8f5240"), 2, None, ("fares",), dict(shut=True, painted=True, shine=.0)), ("nails", 4.6, "barber", "#7d6a6e", (STOCK, "#94805f"), 2, None, ("open",), dict(shine=.5, back=.3)), ("cafe", 5.4, "cafe", "#22242a", (STOCK, "#a08a68"), 2, None, (), dict(shine=.8)), "home",
        ("bep", 6.2, "restaurant", "#10261f", (RED, "#8a4a38"), 2, None, ("open", "menu"), dict(shine=1.25, back=.45, painted=True)), ("slow", 5.2, "cafe", "#1b1d20", (STOCK, "#94805f"), 2, None, ("board",), dict(shut=True, shine=.10, back=0.)), "lane", ("canal", 6.6, "grocer", "#16351f", (STOCK, "#a08a68"), 2, ("#1c5a34", "#cfcab8"), ("open", "phone"), dict(shine=.62, back=.5, bright=.42)),
        ("tony", 5.0, "barber", "#5a1c1a", (STOCK, "#8f7a58"), 2, None, ("hny", "cut"), dict(shine=.45, back=.25)), ("marlow", 6.4, "ironmonger", "#16352a", (STOCK, "#a8906c"), 2, None, ("keys",), dict(shine=.22, back=.12)), ("art", 6.2, "art", "#7a2218", (RED, "#8f5240"), 2, None, ("hny",), dict(shine=.5, back=.25))]
OVER = [("day", 7.6, "grocer", "#2a4a66", (RED, "#8f5240"), 2, None, ("open",), dict(bright=.3, shine=.55)), ("cross", 5.0, "travel", "#20304f", (STOCK, "#a8906c"), 2, None, (), dict(shut=True, painted=True, shine=0.)), ("hanh", 5.2, "restaurant", "#8a201a", (STOCK, "#94805f"), 2, None, ("open",), dict(painted=True)), ("lahore", 6.0, "restaurant", "#7a3a16", (RENDER, "#b0a894"), 2, None, ("open",), dict(painted=True, shine=.8)),
        ("marlow", 5.2, "ironmonger", "#2c2c30", (STOCK, "#8f7a58"), 2, None, (), dict(shut=True, shine=0.)), ("anatolia", 6.2, "restaurant", "#5a1a16", (STOCK, "#a8906c"), 2, None, ("open",), dict(painted=True, shine=1.1)), ("que", 6.0, "restaurant", "#4a3524", (STOCK, "#8f7a58"), 2, None, ("open",), dict(painted=True, shine=.7)), ("nails", 4.6, "barber", "#6d5a5e", (RED, "#8a4a38"), 2, None, (), dict(shut=True, shine=.12)), ("cafe", 6.0, "cafe", "#2a2a2e", (STOCK, "#94805f"), 2, None, ("open",), dict()), ("art", 6.0, "art", "#2c3a34", (RED, "#8f5240"), 2, None, (), dict(shine=.35)), ("day", 8.0, "grocer", "#24303a", (STOCK, "#8f7a58"), 2, None, (), dict(bright=.2, shine=.4)), ("hanh", 5.4, "restaurant", "#3a1614", (STOCK, "#94805f"), 2, None, ("open",), dict(painted=True, shine=.7)), ("tony", 5.0, "barber", "#1f3a5a", (RED, "#8f5240"), 2, None, (), dict(shut=True, shine=.1)), ("lahore", 6.2, "restaurant", "#26382c", (STOCK, "#a8906c"), 2, None, ("open",), dict(painted=True, shine=.6))]
DOOR = .53   # half as wide as the part of the house his own door has
HOME = 2.45  # where along the street the middle of the flat lies
STOREY = 3.54  # how high its floor


def shutter(t, w, down=1.35):
    """A steel shutter before a shop, drawn down to `down` metres over the pavement."""
    top = 2.62; m = int((top - down) / .075); t.sheet(lambda u, v: (mix(.24, w - .24, u), -.055 - .012 * np.sin(v * m * TAU), mix(top, down, v)), 2, m * 6, "#565a5e", METAL, rough=.45); T.slab(t, .22, w - .22, -.075, -.035, down - .06, down, .008, "#3d4043", METAL, .4, even=.4)


def side(t, rows, y, s, lite):
    """One side of the street, shop after shop. -> where each stands"""
    spots = {}
    for n, row in enumerate(rows):
        if row == "home": spots["home"] = (y, y + DOOR * 2); y += DOOR * 2; continue
        if row == "lane": spots["lane"] = (y, y + 3.2); y += 3.2; continue
        name, w, kind, paint, wall, floors, awning, extra, more = row; more = dict(more); shut = more.get("shut"); t.push((s * F, y + w if s > 0 else y, UP), -np.pi / 2 if s > 0 else np.pi / 2)
        # (Over the restaurant is his flat: its window is a hole here.)
        if name == "bep" and s > 0: m = y + w - HOME; more.update(windows=[1.45, m], home=(m - .62, m + .72, STOREY + .96 - UP, STOREY + 2.30 - UP, 1))
        S.shop(t, w - .02, name, kind, paint, wall, floors, 1, awning, lite, n + 40 * (s > 0), extra=() if shut else extra, **more); shut and shutter(t, w - .02, 1.42 if name == "slow" else .03); t.pop(); spots.setdefault(name, (y, y + w)); y += w
    return spots, y


def door(t):
    """The front of his house: brick, his own door with the light over it, four bells. x along the front, y into the house, as in shops.py."""
    w = DOOR * 2; H = 10.27; a, b = .10, w - .10; top = 2.52; t.wall(0, w, 0, H, .06, [(a, b, 0, top), (.24, w - .24, STOREY - UP + .96, STOREY - UP + 2.3), (.24, w - .24, 7.42, 8.95)], "#8a4a38", RED, .85, even=.25); t.reveal((a, b, 0, top), .06, .16, "#b9b2a2", RENDER, foot=False)
    for z0, z1 in ((STOREY - UP + .96, STOREY - UP + 2.3), (7.42, 8.95)): t.reveal((.24, w - .24, z0, z1), .06, .14, "#c9c3b4"); T.slab(t, .18, w - .18, -.02, .10, z0 - .09, z0, .012, "#cfc8b8", RENDER, .7, seg=2); T.slab(t, .16, w - .16, .035, .10, z1, z1 + .20, .008, "#8a4a34", RENDER, .7, seg=1); [T.slab(t, *q, .004, "#dcd6c8", PAINT, .4, seg=1) for q in ((.24, .29, .17, .205, z0, z1), (w - .29, w - .24, .17, .205, z0, z1), (.24, w - .24, .17, .205, z0, z0 + .05), (.24, w - .24, .17, .205, (z0 + z1) / 2 - .02, (z0 + z1) / 2 + .02), (.24, w - .24, .17, .205, z1 - .05, z1))]; t.face((.28, .19, z0 + .04), (w - .28, .19, z0 + .04), (w - .28, .19, z1 - .04), (.28, .19, z1 - .04), "#e8efee", GLASS, .04); t.face((.1, .5, z0 - .2), (w - .1, .5, z0 - .2), (w - .1, .5, z1 + .1), (.1, .5, z1 + .1), "#6d5a44", GLOW, .9, glow=(.30, .17, .075) if z0 < 6 else (.006, .007, .010))
    T.slab(t, -.02, w + .02, -.10, .10, H - .55, H - .40, .02, "#bdb6a4", RENDER, .7, even=.5, seg=2); T.slab(t, 0, w, .0, .30, H, H + .08, .015, "#bdb6a4", RENDER, .7, even=.5, seg=2); t.face((0, .3, H), (w, .3, H), (w, 8, H), (0, 8, H), "#26272a")
    # (The frame, a window over the door, the step worn hollow in its middle.)
    for x0, x1 in ((a, a + .07), (b - .07, b)): T.slab(t, x0, x1, .12, .20, 0, top, .008, "#1d2a3a", PAINT, .35, even=.25, seg=2)
    T.slab(t, a, b, .12, .20, top - .07, top, .008, "#1d2a3a", PAINT, .35, seg=2); T.slab(t, a, b, .12, .20, 2.05, 2.12, .008, "#1d2a3a", PAINT, .35, seg=2); t.face((a + .07, .16, 2.12), (b - .07, .16, 2.12), (b - .07, .16, top - .07), (a + .07, .16, top - .07), "#e6ddc4", GLASS, .1); t.sheet(lambda u, v: (mix(a, b, u), mix(-.16, .30, v), .055 - .012 * np.sin(np.pi * u) ** 2), 16, 8, "#8d8a84", GRANITE, rough=.55); t.face((a, -.16, 0), (b, -.16, 0), (b, -.16, .055), (a, -.16, .055), "#7d7a74", GRANITE, .6)
    for k in range(4): z = 1.60 - k * .055; T.slab(t, b + .012, b + .072, .030, .062, z, z + .045, .004, "#9a9c9e", METAL, .3, seg=2); t.lathe([(0, 0), (0, .009), (.004, .008)], 14, "#d9d3c4", at=(0, 0, 0)) if False else t.ball((b + .058, .028, z + .022), .008, "#d9d3c4", PAINT, 8, .4)
    T.slab(t, w / 2 - .13, w / 2 + .13, -.10, .06, 2.66, 2.80, .02, "#2a2c2f", PAINT, .4, seg=2); t.face((w / 2 - .10, .0, 2.658), (w / 2 + .10, .0, 2.658), (w / 2 + .10, -.085, 2.658), (w / 2 - .10, -.085, 2.658), "#ffffff", GLOW, glow=(13, 8.6, 4.4)); t.lamp((w / 2, -.10, 2.60), .8, (1., .72, .42), .05)


def leaf_of_door(t, w=.72, h=2.02, dye="#1d2a3a"):
    """His front door: four panels, a letter slot, a number, a brass knob. Hinge at x = 0, looks to low y."""
    T.slab(t, 0, w, 0, .042, 0, h, .004, dye, PAINT, .28, even=.12, seg=2)
    for f in (-1, 1):
        y = -.001 if f < 0 else .043
        for x0, x1, z0, z1 in ((.09, w / 2 - .03, .16, .86), (w / 2 + .03, w - .09, .16, .86), (.09, w / 2 - .03, 1.12, 1.88), (w / 2 + .03, w - .09, 1.12, 1.88)): [T.slab(t, *q, .004, dye, PAINT, .28, seg=2) for q in ((x0, x1, *sorted((y, y + f * .012)), z0, z0 + .02), (x0, x1, *sorted((y, y + f * .012)), z1 - .02, z1), (x0, x0 + .02, *sorted((y, y + f * .012)), z0, z1), (x1 - .02, x1, *sorted((y, y + f * .012)), z0, z1), (x0 + .05, x1 - .05, *sorted((y, y + f * .009)), z0 + .05, z1 - .05))]
    T.slab(t, w / 2 - .13, w / 2 + .13, -.008, .0, .97, 1.03, .003, "#b08d45", METAL, .25, seg=2); t.ball((w - .07, -.05, 1.02), .028, "#b08d45", METAL, 14, .2); t.bar([(w - .07, -.03, 1.02), (w - .07, 0, 1.02)], .010, 10, "#b08d45", rough=.2); t.lathe([(-.002, 0), (-.002, .024), (.002, .026)], 24, "#b08d45", METAL, (w - .07, 0, 1.24), .25)


def flake(t, x, y, z, seed, r=.44):
    """A star of small lights on a lamp post, for the time round New Year; seen from both ways along the street."""
    t.bar([(x - .5, y, z), (x + .5, y, z)], .012, 8, "#17191b", rough=.4); line = lambda a, b: t.tube(np.stack([mix(a[0], b[0], np.linspace(0, 1, 6)), np.full(6, y - .02), mix(a[1], b[1], np.linspace(0, 1, 6))], 1), .008, 5, "#ffffff", GLOW, glow=(11, 7.4, 3.6))
    for k in range(6 + 2 * (seed % 2)):
        a = k * TAU / (6 + 2 * (seed % 2)) + TAU / 4; p = lambda d, w=0.: (x + r * d * np.cos(a) - r * w * np.sin(a), z + r * d * np.sin(a) + r * w * np.cos(a)); line(p(.10), p(1.))
        for d, w in ((.45, .22), (.70, .16)): line(p(d), p(d + w, w)); line(p(d), p(d + w, -w))


def tree(t, x, y, seed, high=3.0):
    """A bare plane tree in the pavement, wet and black."""
    r = np.random.default_rng(seed); t.block(x - .5, x + .5, y - .5, y + .5, UP + .001, UP + .012, "#1b1613", ROAD, .9, even=.2)
    def grow(at, way, long, wide, deep):
        n = np.linspace(0, 1, 5 if deep else 9); bend = r.normal(0, .16, 3) * long; line = at + np.outer(n, way) * long + np.outer(n * n, bend); t.tube(line, np.linspace(wide, wide * .66, len(n)), (12, 9, 7, 5, 4, 3)[deep], ("#3b362e", "#2c2822")[deep > 1], PAINT, .5)
        if deep == 5: return
        for k in range(3 if deep in (0, 1, 3) else 2): w = way + r.normal(0, .50 + .04 * deep, 3) + [0, 0, .22 - .05 * deep]; w /= np.linalg.norm(w); grow(line[-1] if k < 2 or not deep else line[-2], w, long * r.uniform(.56, .74), wide * .60, deep + 1)
    grow(np.array([x, y, UP]), np.array([r.normal(0, .03), r.normal(0, .03), 1.]), high, .125, 0); STOPS.append([x, y, .2, UP, 3.])


def outside(t):
    """The pavements' edges, lines on the road, what stands about, and the houses further on."""
    r = np.random.default_rng(8)
    for s in (-1, 1):
        a, b = sorted((s * K, s * (K + .15))); t.block(a, b, BEGIN, END + 26, 0, UP + .004, "#8d8a84", GRANITE, .6, even=.5, skip="fbu"); [t.block(a - .002, b + .002, y - .004, y + .004, .01, UP + .005, "#3a3936", GRANITE, skip="fbu") for y in np.arange(BEGIN + 1, END + 26, .92)]
        for d, w in ((.28, .05), (.42, .05)): x = s * (K - d); t.face((x - w / 2, BEGIN, .004), (x + w / 2, BEGIN, .004), (x + w / 2, END + 26, .004), (x - w / 2, END + 26, .004), "#8a221c", PAINT, .5, even=.8)
    for y in np.arange(BEGIN + 1, END + 25, 6.): t.face((-.05, y, .004), (.05, y, .004), (.05, y + 2., .004), (-.05, y + 2., .004), "#c9c6bc", PAINT, .5, even=.6)
    for x, y in ((2.1, 6.), (-1.9, 19.), (2.3, 33.), (-2.2, -9.)): t.lathe([(.002, 0), (.004, .30), (.0, .32)], 40, "#4a4b4d", METAL, (x, y, .002), .5); [t.block(x - .2, x + .2, y - .004 + k * .06, y + .004 + k * .06, .004, .007, "#1c1c1d") for k in range(-3, 4)]
    for y in (-10., 3., 16., 29., 42.): [(t.block(*sorted((s * (K - .02), s * (K - .42))), y, y + .45, .001, .006, "#2a2b2d", METAL, .5), [t.block(*sorted((s * (K - .05), s * (K - .39))), y + .03 + k * .05, y + .055 + k * .05, .006, .008, "#0a0a0b") for k in range(8)]) for s in (-1, 1)]
    # Street lamps: tall, with a flat head that hangs over the road.
    for n, (s, y) in enumerate(((-1, -22.), (1, -9.), (-1, 4.), (1, 17.), (-1, 30.), (1, 43.), (-1, 56.))):
        x = s * (K + .55); t.lathe([(0, .13), (.02, .14), (.95, .115), (1.02, .085), (1.06, .068), (8.0, .045)], 20, "#17191b", METAL, (x, y, UP), .4, evened=26); T.wire(t, [(x, y, UP + 8.0), (x - s * .3, y, UP + 8.42), (x - s * 1.3, y, UP + 8.55)], .032, "#17191b", .4, 10, 16); T.slab(t, *sorted((x - s * 1.15, x - s * 1.85)), y - .14, y + .14, UP + 8.48, UP + 8.60, .03, "#26282a", rough=.4); a, b = sorted((x - s * 1.22, x - s * 1.78)); t.face((a, y + .10, UP + 8.475), (b, y + .10, UP + 8.475), (b, y - .10, UP + 8.475), (a, y - .10, UP + 8.475), "#ffffff", GLOW, glow=(50, 27, 10)); flake(t, x - s * .52, y, UP + 5.4, n); t.lamp((x - s * 1.5, y, UP + 8.3), 34, (1., .57, .25), .2); HALOS.append([x - s * 1.5, y, UP + 8.4, 2.6, 1., .54, .22]); STOPS.append([x, y, .16, UP, 8.])
    # Lights over the street, small, warm, every fifth one coloured.
    for n, y in enumerate((-6., 9.5, 24., 38.5)): u = np.linspace(0, 1, 54); q = np.stack([mix(-F, F, u), y + 0 * u, 7.6 - 1.4 * np.sin(np.pi * u)], 1); t.tube(q, .009, 4, "#151515", PAINT, .6); [t.lathe([(-.05, 0), (-.032, .030), (.012, .030), (.045, .012)], 8, "#ffffff", GLOW, tuple(p - [0, 0, .06]), glow=((20, 11.5, 4.6), (20, 11.5, 4.6), (16, 3, 2), (20, 11.5, 4.6), (3, 12, 5))[(k + n) % 5]) for k, p in enumerate(q[1:-1:1])]
    for y, s in ((-6.5, 1), (13., 1), (22., -1), (35., 1), (3., -1)):   # (Bins.)
        x = s * (K + .75); t.push((x, y, UP)); t.lathe([(0, .27), (.03, .29), (.80, .29), (.84, .31), (.88, .31), (.90, .28), (1.05, .25), (1.10, .12), (1.11, 0)], 36, "#17181a", rough=.35); t.lathe([(.60, .293), (.64, .293)], 36, "#b08d35", METAL, rough=.3); t.face((-.13 * s * -1, -.292, .84), (.13 * s * -1, -.292, .84), (.13 * s * -1, -.292, .97), (-.13 * s * -1, -.292, .97), "#050505"); t.pop(); STOPS.append([x, y, .32, UP, 1.1])
    for k, (x, y) in enumerate(((-K - .8, -4.5), (-K - .8, 9.5), (-K - .8, 25.), (K + .8, 38.), (-K - .8, 40.))): tree(t, x, y, 60 + k)
    # Further on: houses to the end of the street, and over them the City's towers.
    t.zone = 1
    for s in (-1, 1):
        y = SPOTS["ends"][0 if s > 0 else 1]; q = np.random.default_rng(3 + s)
        while y < FAR:
            w, h = q.uniform(5.5, 11), q.choice([9.8, 10.6, 11.5, 13.2]); dye = q.choice(["#7a6a52", "#7a4a3a", "#6a5a48", "#8a8274", "#5f5246"]); c = [(s * F, y + w - .05), (s * F, y)] if s > 0 else [(s * F, y), (s * F, y + w - .05)]; t.face((*c[0], UP), (*c[1], UP), (*c[1], UP + h), (*c[0], UP + h), dye, PANES, 1., uv=((0, 0), (round(w / 2.3) * 2.3, h)), even=1.6 if y < 130 else 4.); a, b = sorted((s * F, s * (F + 9))); t.block(a, b, y, y + w, UP + h, UP + h + .4, "#5b564c", RENDER, .8); t.block(a, b, y, y + w, 0, UP + h, dye, RED, .9, skip="tu" + ("l" if s > 0 else "r")); a, b = sorted((s * F, s * (F - .3))); t.block(a, b, y, y + w, UP + 3.6, UP + 3.95, "#4a463f", RENDER, .8); y += w
            [(t.block(*sorted((s * (F + 1.2), s * (F + 2.2))), y - w + e, y - w + e + 1.4, UP + h, UP + h + 1.9, "#6a4a3a", RED, .9), [t.lathe([(0, .11), (.34, .09), (.36, .11), (.40, .11)], 10, "#8a5a40", at=(s * (F + 1.7), y - w + e + .3 + g * .4, UP + h + 1.9)) for g in range(3)]) for e in q.uniform(.5, w - 1.5, 1)]
        for k in range(1, 13): y = 56 + k * 26 + (0 if s < 0 else 13); x = s * (K + .55); t.lathe([(0, .1), (8, .05)], 8, "#17191b", METAL, (x, y, UP)); t.face((x - s * 1.2 - .3, y + .1, UP + 8.4), (x - s * 1.2 + .3, y + .1, UP + 8.4), (x - s * 1.2 + .3, y - .1, UP + 8.4), (x - s * 1.2 - .3, y - .1, UP + 8.4), "#ffffff", GLOW, glow=(50, 27, 10)); t.face((x - s * 1.2 - .3, y - .1, UP + 8.38), (x - s * 1.2 + .3, y - .1, UP + 8.38), (x - s * 1.2 + .3, y - .11, UP + 8.48), (x - s * 1.2 - .3, y - .11, UP + 8.48), "#ffffff", GLOW, glow=(24, 13, 5)); k < 4 and t.lamp((x - s * 1.5, y, UP + 8.3), 34, (1., .57, .25), .2); HALOS.append([x - s * 1.5, y, UP + 8.4, 2.6, 1., .54, .22])
    t.face((-F, END + 26, UP * .5), (F, END + 26, UP * .5), (F, FAR, UP * .5), (-F, FAR, UP * .5), "#4a4b4e", ROAD, .7, even=6.)
    for x, y, w, d, h in ((-46, 1250, 34, 34, 202), (24, 1420, 40, 40, 180), (-8, 1700, 44, 44, 225), (62, 1500, 40, 36, 160), (-90, 1350, 40, 40, 118), (18, 1150, 36, 30, 105)): t.face((x - w / 2, y, 0), (x + w / 2, y, 0), (x + w / 2, y, h), (x - w / 2, y, h), "#3f4a55", PANES, .5, uv=((0, 0), (w, h))); t.block(x - .8, x + .8, y + 3, y + 4, h, h + 1.6, "#ffffff", GLOW, glow=(16, 1.4, .8)); t.face((x + w / 2 * (-1 if x > 0 else 1), y + (d if x > 0 else 0), 0), (x + w / 2 * (-1 if x > 0 else 1), y + (0 if x > 0 else d), 0), (x + w / 2 * (-1 if x > 0 else 1), y + (0 if x > 0 else d), h), (x + w / 2 * (-1 if x > 0 else 1), y + (d if x > 0 else 0), h), "#36404a", PANES, .5, uv=((0, 0), (d, h)))
    t.zone = 0


def before(t):
    """What stands before the shops on his side: fruit under the awning, the cafe's board, the barber's pole, a bicycle stand, black sacks for the morning; and the lane."""
    y0, y1 = SPOTS["canal"]
    for k in range(6):
        for row in range(2): x = F - .42 - row * .34; z = UP + (.62 if row == 0 else .36); t.push((x, y0 + 1.95 + k * .56, z), -np.pi / 2); S.crate(t, .50, .32, .13); S.fruit(t, ("orange", "apple", "lemon", "tomato", "lime", "onion")[(k + row * 2) % 6], .46, .27, .05, k + row * 9); t.pop(); a = F - .90 + (1 - row) * .32; t.block(a, a + .32, y0 + 1.66 + k * .56, y0 + 2.22 + k * .56, z - .12, z, "#3a5a42", rough=.7, even=.12); [T.slab(t, a - .012, a, y0 + 1.68 + k * .56 + q * .092, y0 + 1.755 + k * .56 + q * .092, UP, z, .004, "#6d5a3c", BOARDS, .75, even=.12, seg=1) for q in range(6)]; row and (t.push((F - .93, y0 + 1.94 + k * .56, UP + .40), -np.pi / 2), S.price(t, k % 4), t.pop())
    STOPS.extend([F - .5, y0 + 1.7 + k * .45, .48, UP, 1.] for k in range(8))
    yb = SPOTS["tony"][0] + .1; t.push((F - .24, yb, UP + 2.2)); t.lathe([(-.02, 0), (-.02, .06), (.02, .065), (.03, .05)], 28, "#b9bbbd", METAL, rough=.2); t.sheet(lambda u, v: (.05 * np.cos(u * TAU), .05 * np.sin(u * TAU), .03 + .62 * v), 40, 50, "#ffffff", GLOW, glow=lambda u, v: tuple(1.5 * np.select([(u * 2 + v * 5) % 1 < .25, ((u * 2 + v * 5) % 1 > .5) & ((u * 2 + v * 5) % 1 < .75)], [lin("#b8231c")[n], lin("#1f4a9a")[n]], lin("#f2efe6")[n]) for n in range(3)), shut=True); t.lathe([(.65, .05), (.66, .065), (.70, .06), (.74, .03), (.75, 0)], 28, "#b9bbbd", METAL, rough=.2); t.bar([(0, 0, .0), (.22, 0, .0)], .014, 10, "#b9bbbd"); t.pop()
    yq = SPOTS["slow"][0] + 1.; [t.tube([(K + .5, yq + k * .9, UP), (K + .5, yq + k * .9, UP + .72), (K + .54, yq + k * .9, UP + .80), (K + 1.16, yq + k * .9, UP + .80), (K + 1.2, yq + k * .9, UP + .72), (K + 1.2, yq + k * .9, UP)], .024, 12, "#8f9295", METAL, .3) for k in range(3)]; STOPS.extend([K + .5 + q * .35, yq + k * .9, .08, UP, .9] for k in range(3) for q in range(3))
    for k, (x, y, q) in enumerate(((K + .9, 23.4, .27), (K + 1.35, 23.7, .24), (K + 1.0, 23.95, .22), (-K - 1., 12.5, .27), (-K - 1.4, 12.9, .24))): f, g = T.noise(200 + k), T.noise(210 + k); b = lambda u, v: q * np.interp(v, [0, .1, .45, .8, .9, .95, 1], [.6, .95, 1.05, .62, .16, .17, .30]) * (1 + .16 * f(u * 8 % 8, v * 4) + .10 * np.abs(g(u * 16 % 8, v * 7))); t.sheet(lambda u, v: (x + b(u, v) * np.cos(u * TAU), y + b(u, v) * np.sin(u * TAU), UP + q * 2.3 * v * (1 + .05 * f(u * 8 % 8, 3.))), 56, 36, "#0e0f11", PAINT, rough=.25, shut=True); STOPS.append([x, y, q, UP, .6])
    # The lane between the cafe and the grocer: brick on both sides, wet setts, one lamp far in.
    a, b = SPOTS["lane"]; t.face((F + .9, a, UP - .02), (F + 34, a, UP - .02), (F + 34, b, UP - .02), (F + .9, b, UP - .02), "#4a4b4e", ROAD, .7, even=.5); t.push((0, b, 0)); t.wall(F, F + 34, 0, 9.4, 0, [], "#a08a68", STOCK, .85, even=.5); t.pop(); t.push((0, a, 0)); t.wall(F, F + 34, 0, 9.4, 0, [], "#8f7a58", STOCK, .85, even=.5, flip=True); t.pop(); t.face((F + 34, b, 0), (F + 34, a, 0), (F + 34, a, 7), (F + 34, b, 7), "#7a4a3a", RED, .85, even=.5)
    t.lamp((F + 9, b - .5, 3.9), 5, (1., .60, .28), .10); T.slab(t, F + 8.88, F + 9.12, b - .30, b, 3.95, 4.05, .02, "#26282a", rough=.4); t.ball((F + 9, b - .24, 3.90), .085, "#ffffff", GLOW, 10, glow=(26, 14.5, 6)); t.bar([(F + 4, b - .07, 0), (F + 4, b - .07, 9)], .055, 12, "#1c1d1f", PAINT, .4); HALOS.append([F + 9, b - .24, 3.9, .9, 1., .58, .28]); [(T.slab(t, F + 5.2 + k * .75, F + 5.8 + k * .75, a + .06, a + .72, UP + .02, UP + 1.02, .03, ("#1f3a2c", "#2a2c2f", "#3a2a20")[k], PAINT, .4, even=.15), T.slab(t, F + 5.17 + k * .75, F + 5.83 + k * .75, a + .03, a + .78, UP + 1.02, UP + 1.10, .03, ("#1f3a2c", "#2a2c2f", "#3a2a20")[k], PAINT, .35, even=.15), STOPS.append([F + 5.5 + k * .75, a + .4, .42, UP, 1.1])) for k in range(3)]


SPOTS = {}


def lies(j): return (j["n"][:, 2] > .9) & (np.abs(j["p"][:, 2]) < .2) & (np.abs(j["p"][:, 0]) < F - .4) & np.isin(j["look"], (PAINT, METAL, GRANITE, ROAD, SLAB)) & (j["wet"] > .5)
def placed(j, uv):
    """Where each point lies on its square or sheet. Sheets are 16 wide here, so that they keep their sharpness beside walls of many metres; what needs no place has none."""
    uv = uv.astype(float).copy(); sheet = np.isin(j["look"], (SIGN, PRINT)); uv[sheet] *= 16; uv[~sheet & ~np.isin(j["look"], (*range(1, 11), PANES, ROAD, CLOTH))] = 0; return uv
def named():
    """Spots a story asks for by name: where, in the game's measures, and which way whoever stands there looks (0: back up the street, pi: down to the bridge)."""
    back = F + 4.86; R = lambda x, y, z, turn: [back - y, STOREY + z, -(HOME + x), turn]; W, E, S, pi = -np.pi / 2, np.pi / 2, np.pi, np.pi   # (R: from the room's own measures)
    at = dict(bed=R(.72, 2.4, 0, E), desk=R(.35, 3.5, 0, W), window=R(-.55, 3.62, 0, W), photo=R(-.50, 4.33, .74, 0), watch=R(-.62, 4.02, .75, 0), robot=R(-.10, 4.235, .74, 0), letter=R(.42, 4.03, .75, 0), keys=R(.72, 4.00, .75, 0), flatdoor=R(-.91, .45, 0, E), stairtop=[14.75, STOREY, 0., W], stairfoot=[9.9, H.FOOT, 0., W], frontdoor=[9.35, H.FOOT, 0., W],
              reflection=[7.35, UP, -9.2, S], buzz=[6.9, UP, -20.5, S], group=[5.8, UP, -26.5, 0], stranger=[7.2, UP, -33.5, 0], end=[6.7, UP, -44., S])
    return {k: [round(float(v), 3) for v in q] for k, q in at.items()}


def more(j):
    """What else the game wants to know: which look (street/wet.js), lamps with a haze round them, where rain doesn't fall."""
    turn = lambda q: [round(float(q[0]), 2), round(float(q[2]), 2), round(float(-q[1]), 2), *[round(float(v), 3) for v in q[3:]]]; y0, y1 = SPOTS["canal"]
    fronts = [(1, -170, -.43), (1, .43, SPOTS["lane"][0]), (1, SPOTS["lane"][1], END + 60), (-1, -170, END + 60)]; a, b = SPOTS["lane"]
    walls = [[*sorted((s * (F - .03), s * (F + .22))), y0_, y1_, -1, 9] for s, y0_, y1_ in fronts] + [[F + .2, F + 34, a - .3, a, -1, 9], [F + .2, F + 34, b, b + .3, -1, 9], [F + 34, F + 34.3, a, b, -1, 9], *H.solids(STOREY, HOME, F)]
    box = lambda q: [round(float(v), 3) for v in ((q[0] + q[1]) / 2, -(q[2] + q[3]) / 2, (q[1] - q[0]) / 2, (q[3] - q[2]) / 2, q[4], q[5])]
    return dict(look="wet", boxes=[box(q) for q in walls], floors=[[round(float(v), 3) for v in (q[0], q[1], -q[3], -q[2], q[4], q[5])] for q in H.floors(STOREY)], doors=[dict(zone=d["zone"], hinge=[round(d["hinge"][0], 3), round(-d["hinge"][1], 3)], swing=d["swing"]) for d in H.DOORS.values()], moves=RUNS, run=[FROM, TO], named=named(), plane=STONES, sheets="prints", halos=[turn(h) for h in HALOS], shops=[turn([s * (F - .4), sum(SPOTS[n]) / 2, 1.9, w, *c]) for s, n, w, c in ((1, "bep", 5., (1., .6, .3)), (1, "canal", 6., (.92, .97, 1.)), (1, "tony", 3.5, (1., .88, .7)), (1, "cafe", 3., (1., .64, .34)))], stops=[[round(x, 2), round(-y, 2), r, z, h] for x, y, r, z, h in STOPS], dry=[[F - 1.75, F + .1, -y1, -y0, 2.75], [F - .05, 60, -200, 200, 99]], spots={k: [round(float(q), 2) for q in v] for k, v in SPOTS.items()}, walls=[-F, F, K, UP])


def street():
    """All of it as one net of points, once."""
    global SPOTS
    folder = next((sys.argv[i + 1] for i, a in enumerate(sys.argv) if a == "--sheets"), sys.argv[2]); T.prints(folder, "prints"); t = Town(5); near = [w for w in HERE if w not in ("home", "lane")]
    back = sum(w[1] for w in HERE[:HERE.index("home")]); here, ends = side(t, HERE, -DOOR - back, 1, False); over, far = side(t, OVER, -19.4, -1, True); SPOTS = dict(here, ends=(ends, far)); print({k: tuple(round(float(q), 1) for q in v) for k, v in SPOTS.items()}, flush=True)
    t.push((F, DOOR, UP), -np.pi / 2); door(t); t.push((.17, .16, .055)); t.zone = H.KNEE; leaf_of_door(t); t.zone = 0; t.pop(); t.pop(); H.home(t, STOREY, HOME, F)
    before(t); outside(t)
    # (Behind him the street goes on too: plain houses, seen only when he turns round.)
    t.zone = 1; q = np.random.default_rng(9)
    for s, y in ((1, -DOOR - back), (-1, -19.4)):
        while y > -150: w = q.uniform(6, 10); h = q.choice([9.8, 11.5, 12.6]); y -= w; c = [(s * F, y + w), (s * F, y)] if s > 0 else [(s * F, y), (s * F, y + w)]; t.face((*c[0], UP), (*c[1], UP), (*c[1], UP + h), (*c[0], UP + h), q.choice(["#7a6a52", "#7a4a3a", "#6a5a48"]), PANES, 1., uv=((0, 0), (round(w / 2.3) * 2.3, h)), even=2.); a, b = sorted((s * F, s * (F + 9))); t.block(a, b, y, y + w, UP + h, UP + h + .4, "#5b564c", RENDER, .8)
    t.face((-F, -150, UP * .5), (F, -150, UP * .5), (F, BEGIN, UP * .5), (-F, BEGIN, UP * .5), "#4a4b4e", ROAD, .7, even=6.); [t.lamp((s * 3.6, y, UP + 8.3), 34, (1., .57, .25), .2) for s, y in ((1, -35.), (-1, -48.))]; [HALOS.append([s * 3.6, y, UP + 8.4, 2.6, 1., .54, .22]) for s, y in ((1, -35.), (-1, -48.), (1, -61.), (-1, -74.))]; t.zone = 0; RUNS[:] = traffic(t); [t.lamp((s * 3.6, y, UP + 8.3), 30, (1., .57, .25), .2) for s, y in ((-1, 152.), (1, 170.), (-1, 188.), (1, 206.), (-1, 224.))]   # (over where cars and bus stand while their light is worked out)
    LAMPS.extend((p, w * 39.5 / 2.6, size, hue) for p, w, hue, size, _ in t.lamps if w > 0); return t


if __name__ == "__main__": n = street().joined(); print(f"{len(n['p']):,} points, {len(n['t']):,} triangles, {len(LAMPS)} lamps")
