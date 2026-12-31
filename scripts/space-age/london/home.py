# Open Historia — London: the house he lives in, from the flat over the restaurant down to his front door (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# In the street's own measures (stretch.py): x to the right, away from the road; y ahead, to the bridge; z up. A stair one metre wide between two shops, the landing behind the flat. Every number that a walker needs is given back beside the shapes: how high the floor is, what is solid, where the doors hang.
import numpy as np
from forms import BOARDS, CLOTH, GLOW, METAL, PAINT, PLASTER, PRINT, TILE, Town
import things as T
from clay import lin, mix, smooth
from room import room

X0, XB, XT, XE = 8.62, 10.25, 14.3, 15.3     # the front wall's inner side; where the stair begins and ends; the landing's end
Y0, Y1, YL = -.48, .48, 2.15                     # the stair's walls; how far the landing goes
FOOT, STEPS, LOW, BEAM = .185, 18, 2.75, 10.95   # the hall's floor, how many steps; its ceiling, and up to where that goes
FLAT, FLOOR, KNEE = 2, 3, 4                      # zones: the house inside, the flat's door, the front door
DOORS = dict(flat=dict(zone=3, hinge=(13.26 + .027, 1.13), swing=1.66), front=dict(zone=4, hinge=(8.58, .36), swing=1.62))   # (`swing`: how far it turns when it stands open, seen from above, against the clock)


def base(x, storey): return FOOT + (storey - FOOT) * np.clip((x - XB) / (XT - XB), 0, 1)


def home(t, storey, home_, front):
    """`storey`: how high the flat's floor is; `home_`: where its middle lies along the street; `front`: the x of the houses' fronts."""
    # The room, turned so that its window looks on the street.
    own = room(Town(3)); back = front + 4.66 + .2; turned = lambda p: np.stack([-p[:, 1], p[:, 0], p[:, 2]], 1)
    for part in own.parts: t.parts.append({**part, "p": (turned(part["p"]) + [back, home_, storey]).astype("f"), "n": turned(part["n"]).astype("f"), "zone": np.where(part["zone"] == 1, 3, FLAT).astype(part["zone"].dtype)})
    for at, power, hue, size, inside in own.lamps: t.lamps.append((np.array([back - at[1], home_ + at[0], storey + at[2]]), power, hue, size, inside))
    was, t.wet, t.zone = t.wet, 0., FLAT; top = storey + 2.62; rise = (storey - FOOT) / STEPS; go = (XT - XB) / STEPS; xw = back + .04; f, g, h = T.noise(501, 16), T.noise(502, 16), T.noise(503, 16)
    CREAM, GREEN, WOOD = lin("#b3a88c"), lin("#3d4a3e"), "#4a3626"
    # (Two paints on the walls, the lower one up to where hands go: shiny, scuffed by bags; the line between them follows the stair.)
    def paint(dye, x, z, low):
        n = .5 * f(x * 1.7, z * 1.7) + .3 * g(x * 5, z * 5) + .2 * h(x * 13, z * 13); k = 1 - .16 * np.clip(n + .2, 0, 1); k = k * (1 - .35 * np.clip(g(x * 3, z * 24) - .25, 0, 1)) if low else k * (1 - .22 * smooth(.35, 0, top - z)); return tuple(c * k for c in dye)
    def side(x0, x1, y, faces, ceiling, hem=1.06):
        """A piece of a wall along the stair. faces: 1: looks to high y."""
        m = max(2, int((x1 - x0) / .05)); foot = lambda x: base(x, storey); X = lambda u: mix(x0, x1, u)
        t.sheet(lambda u, v: (X(u), y, mix(foot(X(u)) - .02, np.minimum(foot(X(u)) + hem, ceiling), v)), m, 20, lambda u, v: paint(GREEN, X(u), foot(X(u)) + v * hem, True), PLASTER, flip=faces > 0, rough=.38)
        if ceiling > base(x0, storey) + hem + .05: t.sheet(lambda u, v: (X(u), y, mix(np.minimum(foot(X(u)) + hem, ceiling), ceiling, v)), m, 34, lambda u, v: paint(CREAM, X(u), mix(foot(X(u)) + hem, ceiling, v), False), PLASTER, flip=faces > 0, rough=.8); t.sheet(lambda u, v: (X(u), y + faces * .006 * np.sin(np.pi * v), foot(X(u)) + hem - .012 + .024 * v), m, 4, WOOD, PAINT, flip=faces > 0, rough=.4)
    side(X0, BEAM, Y0, 1, LOW); side(BEAM, XE, Y0, 1, top); side(X0, BEAM, Y1, -1, LOW); side(BEAM, xw + .06, Y1, -1, top); side(xw + .06, XT, Y1, -1, storey - .02)
    # The hall: old tiles, a mat, the ceiling, the wall round his front door seen from inside.
    q = lambda *c, dye, mat=PAINT, rough=.7, even=.12, **k: t.face(*c, dye, mat, rough, even=even, **k); step = .165
    for i in range(int((XB - X0 + .3) / step) + 1):
        for j in range(6): a, b = X0 - .28 + i * step, Y0 + j * (Y1 - Y0) / 6; e = .0025; t.face((a + e, b + e, FOOT), (min(a + step, XB) - e, b + e, FOOT), (min(a + step, XB) - e, b + .16 - e, FOOT), (a + e, b + .16 - e, FOOT), ("#8d8672", "#2b2724")[(i + j) % 2] if (i * 7 + j * 3) % 11 else "#6e2f26", TILE, .32)
    t.block(X0 - .3, XB, Y0, Y1, FOOT - .05, FOOT - .002, "#1c1a18", skip="u"); q((X0, Y1, LOW), (BEAM, Y1, LOW), (BEAM, Y0, LOW), (X0, Y0, LOW), dye="#b5ab93", mat=PLASTER, rough=.9); q((BEAM, Y0, LOW), (BEAM, Y1, LOW), (BEAM, Y1, top), (BEAM, Y0, top), dye="#b3a88c", mat=PLASTER, rough=.85)
    t.push((X0, 0, 0), np.pi / 2); t.wall(Y0, Y1, FOOT - .02, LOW, 0, [(-.43, .43, FOOT - .02, 2.65)], "#b3a88c", PLASTER, .85, even=.08); t.pop()
    T.cloth(t, lambda u, v: (8.82 + .42 * v, -.30 + .60 * u, FOOT + .014 + .002 * f(u * 9, v * 9)), 60, 40, "#5a4630", (.6, .42), rough=1.); t.block(8.82, 9.24, -.30, .30, FOOT, FOOT + .013, "#33271a", CLOTH, 1., skip="tu")
    # (Post nobody has taken up; the box with the meters; a pipe under the ceiling; what the landlord has to say.)
    for k, (x, y, a, name) in enumerate(((9.02, .12, .4, "bill"), (9.15, -.10, 1.9, "college"), (9.36, .24, 2.7, "bill"))): T.paper(t, name, .11, .21, (x, y, FOOT + .016 + .002 * k), a, .006, 20 + k)
    T.slab(t, 9.44, 9.86, Y1 - .15, Y1, 1.72, 2.26, .008, "#8b8675", PAINT, .5, even=.06); T.slab(t, 9.47, 9.83, Y1 - .158, Y1 - .148, 1.75, 2.23, .004, "#958f7d", PAINT, .45); t.bar([(9.8, Y1 - .165, 1.99), (9.8, Y1 - .15, 1.99)], .012, 12, "#b9bbbd", rough=.3); t.bar([(X0, Y1 - .05, LOW - .07), (BEAM - .02, Y1 - .05, LOW - .07)], .017, 12, "#a89f88", PAINT, .5); t.bar([(9.64, Y1 - .05, 2.26), (9.64, Y1 - .05, LOW - .07)], .012, 10, "#a89f88", PAINT, .5)
    t.push((10.1, Y1, 0)); T.hung(t, "quiet", .21, .297, 0, 0, FOOT + 1.52); t.pop()
    # (Round the leaf of his front door, seen from the hall: its frame, and over it a pane of milk glass that the lamp outside shines through.)
    for a, b, c, d in ((Y0, -.352, FOOT - .02, 2.65), (.366, Y1, FOOT - .02, 2.65), (-.36, .37, 2.205, 2.27), (-.36, .37, 2.58, 2.65)): T.slab(t, X0 - .022, X0 + .026, a, b, c, d, .006, "#cfc7b2", PAINT, .4, even=.08)
    q((X0 - .01, -.36, 2.26), (X0 - .01, .37, 2.26), (X0 - .01, .37, 2.59), (X0 - .01, -.36, 2.59), dye="#cfc4a8", mat=GLOW, glow=(.34, .21, .10))
    # The stair: painted boards, worn in the middle, a runner held by thin brass rods; the rail for a hand.
    for k in range(STEPS):
        x, z = XB + k * go, FOOT + k * rise; q((x, Y1, z), (x, Y0, z), (x, Y0, z + rise - .02), (x, Y1, z + rise - .02), dye="#4b3a2b", mat=BOARDS, rough=.5, even=.08); T.slab(t, x - .022, x + go, Y0, Y1, z + rise - .030, z + rise, .009, "#5a4634", BOARDS, .45, even=.06); t.bar([(x + .006, -.33, z + .010), (x + .006, .33, z + .010)], .0045, 8, "#b08d45", rough=.25)
    way = [(XB - .004, FOOT)]
    for k in range(STEPS): x, z = XB + k * go, FOOT + (k + 1) * rise; way += [(x - .005, z - .034), (x - .028, z - .026), (x - .030, z - .006), (x - .020, z + .005), (x + go - .008, z + .005)]
    way = np.array(way); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(way, axis=0).T))]); s /= s[-1]; stripe = lambda u: np.abs(u - .5)
    dyes = [lin(c) for c in ("#5c1f1c", "#8a7a52", "#2a2320")]; m = 14 * STEPS
    T.cloth(t, lambda u, v: (np.interp(v, s, way[:, 0]), mix(-.30, .30, u), np.interp(v, s, way[:, 1])), 40, m, lambda u, v: tuple(np.select([stripe(u) > .46, stripe(u) > .40, stripe(u) > .385], [dyes[2][i], dyes[1][i], dyes[2][i]], dyes[0][i]) * (1 - .30 * np.exp(-((u - .5) / .22) ** 2) * (.6 + .5 * f(u * 6, v * 60))) for i in range(3)), (.6, 7.), rough=1., flip=True)
    r0 = np.linspace(XB - .15, XT - .1, 30); t.tube(np.stack([r0, 0 * r0 + Y0 + .065, base(r0, storey) + .90], 1), .021, 14, "#3a2719", PAINT, .28); [T.wire(t, [(x, Y0, base(x, storey) + .80), (x, Y0 + .05, base(x, storey) + .82), (x, Y0 + .065, base(x, storey) + .885)], .007, "#b08d45", .3, 8, 10) for x in np.linspace(XB + .1, XT - .4, 5)]
    # The landing: boards, its walls, the rail over the stair, another door that stays shut.
    for a, b, c, d in ((xw, XE, Y1, YL), (XT, XE, Y0, Y1)): q((a, c, storey), (b, c, storey), (b, d, storey), (a, d, storey), dye="#57442f", mat=BOARDS, rough=.5, even=.06)
    q((BEAM, Y1, top), (XE, Y1, top), (XE, Y0, top), (BEAM, Y0, top), dye="#b5ab93", mat=PLASTER, rough=.9); q((xw, YL, top), (XE, YL, top), (XE, Y1, top), (xw, Y1, top), dye="#b5ab93", mat=PLASTER, rough=.9)
    def plain(at, turn, wide, holes=()):
        """A wall of the landing in both paints."""
        t.push(at, turn); t.wall(0, wide, 0, 1.06, 0, [(a, b, 0, min(1.06, d)) for a, b, d in holes], "#3d4a3e", PLASTER, .38, even=.06); t.wall(0, wide, 1.06, 2.62, 0, [(a, b, 1.06, d) for a, b, d in holes if d > 1.06], "#b3a88c", PLASTER, .8, even=.08); edges = [0] + [v for a, b, _ in holes for v in (a - .08, b + .08)] + [wide]; [T.slab(t, a, b, -.007, 0, 1.048, 1.072, .003, WOOD, PAINT, .4, even=.2) for a, b in zip(edges[::2], edges[1::2]) if b - a > .02]; t.pop()
    plain((xw, Y1, storey), np.pi / 2, YL - Y1, [(home_ - 1.32 - Y1, home_ - .50 - Y1, 2.02)]); plain((xw, YL, storey), 0, XE - xw); plain((XE, YL, storey), -np.pi / 2, YL - Y0)
    t.push((XE, 1.62, storey), -np.pi / 2); T.slab(t, 0, .80, -.012, .03, 0, 2.02, .004, "#5d2b25", PAINT, .4, even=.08); [T.slab(t, a, b, -.020, -.010, c, d, .005, "#54261f", PAINT, .4, even=.1) for a, b, c, d in ((.09, .37, .18, .90), (.43, .71, .18, .90), (.09, .37, 1.06, 1.86), (.43, .71, 1.06, 1.86))]; [T.slab(t, a, b, -.024, .02, c, d, .006, "#c9c0a8", PAINT, .45, even=.1) for a, b, c, d in ((-.075, 0, 0, 2.09), (.80, .875, 0, 2.09), (0, .80, 2.02, 2.09))]; t.ball((.07, -.055, 1.0), .026, "#b08d45", METAL, 12, .3); t.bar([(.07, -.05, 1.0), (.07, -.01, 1.0)], .010, 10, "#b08d45", rough=.3); t.pop()
    t.push((xw + .10, Y1 + .0, storey)); wide = XT - xw - .10; T.slab(t, wide - .035, wide + .035, -.035, .035, 0, 1.06, .006, "#3a2719", PAINT, .35, even=.1); t.ball((wide, 0, 1.09), .038, "#3a2719", PAINT, 14, .3); [t.lathe([(0, .016), (.08, .016), (.12, .022), (.16, .014), (.45, .019), (.74, .013), (.80, .020), (.92, .016)], 12, "#a89f88", PAINT, (x, 0, 0), .45) for x in np.arange(.06, wide - .06, .115)]; t.tube([(-.10, 0, .94), (wide, 0, .94)], .024, 14, "#3a2719", PAINT, .28); t.pop()
    # Light: a round lamp in the hall, a bulb under a paper shade on the landing; and what the walls of the stair hand on, as a large soft light between them (few rays find their way down there).
    t.lamp((12.4, 0, storey + 1.15), .30, (1., .72, .44), .38, True)
    t.lathe([(LOW - .005, .13), (LOW - .03, .135), (LOW - .045, .12)], 32, "#b9b4a4", PAINT, (9.65, 0, 0), .5); t.sheet(lambda u, v: (9.65 + .118 * np.cos(u * 2 * np.pi) * np.sin(v * np.pi / 2), .118 * np.sin(u * 2 * np.pi) * np.sin(v * np.pi / 2), LOW - .045 - .055 * np.cos(v * np.pi / 2)), 32, 10, "#ffffff", GLOW, glow=(5.2, 3.5, 1.9)); t.lamp((9.65, 0, LOW - .16), .62, (1., .70, .40), .10, True)
    t.bar([(14.8, .9, top), (14.8, .9, top - .42)], .003, 8, "#d8d4c8", PAINT, .5); t.sheet(lambda u, v: (14.8 + .15 * np.cos(u * 2 * np.pi) * np.sin(np.pi * mix(.08, .92, v)), .9 + .15 * np.sin(u * 2 * np.pi) * np.sin(np.pi * mix(.08, .92, v)), top - .55 - .15 * np.cos(np.pi * mix(.08, .92, v)) * (1 + .02 * np.sin(v * 60))), 32, 36, "#ffffff", GLOW, glow=(2.6, 1.75, .95), shut=True); t.lamp((14.8, .9, top - .78), .55, (1., .72, .42), .13, True)
    t.wet, t.zone = was, 0


def solids(storey, home_, front):
    """What stops him in the house: [x0, x1, y0, y1, from, to]."""
    back = front + 4.86; R = lambda a, b, c, d, high=9.: [back - d, back - c, home_ + a, home_ + b, storey - .5, storey + high]   # (from the room's own measures)
    return [[X0, 13.33, Y1, Y1 + .06, -1, 9], [X0, XE + .1, Y0 - .06, Y0, -1, 9], [13.33, XT + .03, Y1 - .02, Y1 + .02, -1, 9], [back, back + .05, Y1, home_ - 1.32, 3, 9], [back, back + .05, home_ - .50, home_ + 2, 3, 9], [back, XE, YL, YL + .1, 3, 9], [XE, XE + .1, Y0, YL, 3, 9], R(-2.0, -1.9, 0, 4.6), R(1.9, 2.0, 0, 4.6), R(-1.9, 1.9, 4.6, 4.7),
            R(-1.9, -1.29, 1.11, 3.42, .92), R(.97, 1.9, 1.42, 3.46, .55), R(-1.04, 1.04, 3.88, 4.6, .75), R(-.40, .02, 3.32, 3.72, .9), R(-.44, .06, 0, .20, 1.8)]


def floors(storey):
    """How high he stands: [x0, x1, y0, y1, high at x0, high at x1]."""
    return [[8.34, XB, -.5, .48, FOOT, FOOT], [XB, XT, -.5, .48, FOOT, storey], [XT, 15.5, -.6, 2.3, storey, storey], [13.2, XT, .48, 2.3, storey, storey], [8.5, 13.2, .48, 4.5, storey, storey]]
