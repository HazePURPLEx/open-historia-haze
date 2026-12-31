# Open Historia — made worlds: the edge of a human colony, where he picks the spot for the next building on foot (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# A picture for the plan of new colonies; nothing of the game. x to the right, y ahead, z up; he stands at 0, 0, on the sand. Built from the pieces of nave.py. bake.py draws it: SCENE=edge python bake.py …
import nave
from nave import *
from clay import *
SUN = (20., 8.); OPEN, LONG, WATER = 7.45, 74., -60.; LAMPS, STOPS = nave.LAMPS, nave.STOPS
SAND, STONE_ = lin("#b0623a"), lin("#94492f")


def hump(x, y):
    """Sand: low ripples, wheel tracks, level where people build."""
    f = .06 * np.sin(x * .23 + 1.1) * np.sin(y * .19) + .05 * np.sin(x * .11 - y * .07); r = .010 * np.sin((x * .35 + y) * 6.3 + 1.2 * np.sin(x * .8) + .8 * np.sin(y * .37)); t = 0
    for a in (-.85, .85): q = x - a + 2.1 + .9 * np.sin(y * .05); t = t - .045 * np.exp(-(q / .17) ** 2) * (1 + .3 * np.sin(y * 21)) + .02 * np.exp(-((np.abs(q) - .29) / .09) ** 2)
    return .18 + f + r + t


def shaded(x, y, feet=((-.75, 6.3), (-1.75, 6.7), (-9.6, 15.6), (17.4, 29.5))):
    """The long shade of whoever stands there in the picture: the engine puts people in later, so the sand has to know."""
    a = np.radians(SUN[0]); k = np.ones_like(x)
    for fx, fy in feet: l = -(x - fx) * np.sin(a) - (y - fy) * np.cos(a); w = (x - fx) * np.cos(a) - (y - fy) * np.sin(a); r = .17 + .035 * np.maximum(l, 0); k = k - .62 * np.exp(-(w / r) ** 2) * smooth(-.18, .05, l) * np.exp(-np.maximum(l, 0) / 5.5)
    return k


def rock(n, x, y, s):
    """A stone broken along a few planes, half in the sand."""
    g = n.r; m = 9 if s < .1 else 22; u, v = np.meshgrid(np.linspace(0, TAU, m * 2 + 1), np.linspace(0, np.pi, m + 1), indexing="ij"); p = np.stack([np.cos(u) * np.sin(v), np.sin(u) * np.sin(v), np.cos(v)], -1).reshape(-1, 3); f = unit(g.normal(0, 1, (13, 3))); d = g.uniform(.55, .85, 13); k = np.maximum(p @ f.T, 1e-3) / d; w = k.argmax(1); far = 1 / np.maximum(k.max(1), 1.); nn = np.where((k.max(1) > 1)[:, None], f[w], p); size = np.array([g.uniform(.9, 1.5), 1, g.uniform(.6, .9)]) * s; i = np.arange((m * 2 + 1) * (m + 1)).reshape(m * 2 + 1, m + 1); a, b, c, e = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel()
    n.push((x, y, float(hump(np.array(x), np.array(y))) + s * .12), g.uniform(0, 6)); dye = mix(STONE_, SAND, g.uniform()) * g.uniform(.55, 1.05); n.add(p * far[:, None] * size, unit(nn / size), np.concatenate([np.stack([a, e, b], 1), np.stack([a, c, e], 1)]), dye * (.85 + .3 * np.sin(p @ f[0] * 9)[:, None] ** 2), CLAY, .9); n.pop()


def ghost(n, x0, x1, y0, y1, high):
    """What will stand there, in thin lines of light."""
    c = np.array([.42, .85, 1.]) * 1.5; line = lambda p, r=.014: n.tube(p, r, 5, "#bfe8ff", GLOW, glow=c); mid, w = (x0 + x1) / 2, (x1 - x0) / 2; z = lambda x, y: hump(x, y) + .1
    for y in np.linspace(y0, y1, 8): a = np.linspace(0, np.pi, 29); line(np.stack([mid - np.cos(a) * w, np.full(29, y), .6 + high * np.sin(a) ** .8], -1), .02 if y in (y0, y1) else .010)
    for q in np.linspace(0, np.pi, 9): line([[mid - np.cos(q) * w, y0, .6 + high * np.sin(q) ** .8], [mid - np.cos(q) * w, y1, .6 + high * np.sin(q) ** .8]], .010)
    for x in (x0, x1):
        for y in (y0, y1): line([[x, y, .05], [x, y, .62]], .03)
    for k in range(5): y = mix(y0 + 1.2, y1 - 1.2, k / 4); line([[x0 + 1., y - .4, .8], [x1 - 1., y - .4, .8], [x1 - 1., y + .4, .8], [x0 + 1., y + .4, .8], [x0 + 1., y - .4, .8]], .009)


def street(quick=False):
    n = Net(11); LAMPS.clear(); STOPS.clear()
    n.sheet(lambda u, v: (mix(-7.5, OPEN + .05, u), mix(-9., LONG, v), -.9 + 0 * u), 4, 4, lin("#8b8b8a"), STONE, False, .2, uv=lambda u, v: (mix(-7.5, OPEN + .05, u), mix(-9., LONG, v)))
    # The sand: fine near him, coarser further off; it runs out under the land of the world.
    g = n.r; tone = lambda x, y: SAND[None, None] * (.80 + .22 * np.sin(x * .31 + 1.7 * np.sin(y * .17)) * np.sin(y * .23 + 1.1 * np.sin(x * .13)) + .10 * np.sin((x * .35 + y) * 6.3 + 1.2 * np.sin(x * .8) + .8 * np.sin(y * .37)))[..., None] * (1 + .10 * g.normal(0, 1, x.shape))[..., None] * shaded(x, y)[..., None]
    for z, x0, x1, y0, y1, s in ((0, -12, 12, -4, 16, .07), (1, -40, -12, -4, 60, .4), (1, 12, 44, -4, 60, .22), (1, -12, 12, 16, 60, .13), (2, -160, 160, 60, 190, 2.)):
        n.zone = z; x, y = np.meshgrid(np.linspace(x0, x1, int((x1 - x0) / s) + 1), np.linspace(y0, y1, int((y1 - y0) / s) + 1), indexing="ij"); e = .02; h = hump(x, y); nn = unit(np.stack([-(hump(x + e, y) - h) / e, -(hump(x, y + e) - h) / e, np.ones_like(x)], -1)); i = np.arange(x.size).reshape(x.shape); a, b, d, q = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); n.add(np.stack([x, y, h], -1).reshape(-1, 3), nn.reshape(-1, 3), np.concatenate([np.stack([a, b, q], 1), np.stack([a, q, d], 1)]), tone(x, y).reshape(-1, 3), CLAY, .95)
    for q in range(520): r = 2.5 + 46 * g.uniform() ** 1.3; a = g.uniform(-.95, .95); x, y = np.sin(a) * r, np.cos(a) * r; n.zone = 0 if y < 16 else 1; rock(n, x, y, .018 + .16 * g.uniform() ** 5 * (1 + r / 20) + r * .0012)
    for x, y, s in ((-4.6, 8.2, .62), (-5.5, 8.9, .34), (-3.9, 8.7, .2), (7.6, 7.2, .4), (8.3, 6.9, .22), (-3.2, 4.3, .15), (3.1, 5.2, .13), (15., 22., .9), (16.2, 21.3, .5)): n.zone = 0 if y < 16 else 1; rock(n, x, y, s)
    # The street under glass, from outside: its foot out of red print, a door of its own towards him.
    n.zone = 1; n.push((-17.5, 18.5, 0), .20); L0 = 62.
    for side in (-1, 1): n.push((0, 0, 0)); nave.printed(n, -side, -9.3, 0, L0, -.4, 3.4, [(y, 1.0, 1.7, .7) for y in np.arange(3, L0 - 1, 6.)], .4, 3, .2, 5); n.pop()
    for y in np.arange(3, L0 - 1, 6.): n.sheet(lambda u, v: (9.0 + 0 * u, y + (u - .5) * 1.8, .95 + 1.7 * v), 6, 8, CREAM, GLOW, False, glow=WARM * 1.5)
    prof = lambda s: (-9.3 * np.cos(np.pi * s), 3.3 + 9. * np.sin(np.pi * s) ** .92)
    for y in np.arange(0, L0 + .1, 6.): x, z = prof(np.linspace(0, 1, 41)); n.tube(np.stack([x, np.full(41, y), z], -1), .2, 8, FRAME, CLAY, .4)
    for q in np.linspace(0, 1, 13): x, z = prof(np.array(q)); n.tube([[float(x), y, float(z)] for y in np.arange(0, L0 + .1, 6.)], .08 if .02 < q < .98 else .24, 6, FRAME, CLAY, .4)
    for y in np.arange(0, L0 - 1, 6.): n.sheet(lambda u, v: (prof(u)[0], mix(y, y + 6, v), prof(u)[1]), 32, 2, "#e8f4f4", GLASS)
    cap(n, -8.8, 8.8, 0, L0, .1, RED, CLAY, False, 20, 60); cap(n, -8.8, -2.2, 0, L0, 4.2, PALE, CLAY, False, 8, 60); n.sheet(lambda u, v: (-2.2 + 0 * u, L0 * u, 4.2 * v), 60, 10, LIME, CLAY, False, .7); nave.face(n, way=(1, 0, 0))
    for k, y in enumerate(np.arange(2., L0, 3.1)): L.mound(n, (g.uniform(3.2, 6.8), y, 3.2 + g.uniform(0, 1.2)), g.uniform(1.2, 1.9), g.uniform(1.2, 2.), 150, .34, 0.); n.tube([[5, y, 0], [5, y, 3.]], .12, 5, WOOD, CLAY); lamp((1., y, 5.2), 120., .4); n.ball((1., y, 5.2), .3, CREAM, GLOW, 7, glow=WARM * 5)
    for side in (-1, 1): n.lathe([(z, .62 + .03 * float(bead(np.array(z)))) for z in np.linspace(-.3, 4.1, 190)] + [(4.15, .55), (4.2, 0)], 26, RED * .9, CLAY, (side * 9.2, .1, 0), .85)
    # Its near end: a wall of print with the lock in it.
    x = np.linspace(-9.3, 9.3, 60); n.sheet(lambda u, v: (mix(-9.3, 9.3, u), -.02 - .03 * bead(v * 4.) + 0 * u, 4. * v), 60, 170, lambda u, v: tuple(c * (.45 + .55 * bead(v * 4.)) for c in RED), CLAY, False, .85); nave.face(n, way=(0, -1, 0)); n.sheet(lambda u, v: (mix(-9.3, 9.3, u), 0 * u, 4. + v * np.maximum(0, 9. * np.sqrt(np.maximum(0, 1 - (2 * u - 1) ** 2)) ** .98 - .7)), 40, 3, "#e8f4f4", GLASS)
    for q in np.linspace(-7.5, 7.5, 7): n.tube([[q, 0, 4.], [q, 0, 3.3 + 9. * np.sqrt(1 - (q / 9.3) ** 2)]], .09, 6, FRAME, CLAY, .4)
    n.push((4.4, -2.4, 0)); n.sheet(lambda u, v: (np.cos(u * np.pi) * 2.0, mix(-1.6, 2.4, v), 1.4 + 2.0 * np.sin(u * np.pi)), 40, 30, lambda u, v: tuple(c * (.5 + .5 * bead(v * 4.)) for c in RED), CLAY, False, .85); nave.outward(n, (0, 0, 1.)); [(n.sheet(lambda u, v: (s * 2.0 + 0 * u, mix(-1.6, 2.4, u), 1.4 * v), 10, 40, lambda u, v: tuple(c * (.5 + .5 * bead(v * 1.4)) for c in RED), CLAY, s < 0, .85), nave.outward(n, (0, 0, .7))) for s in (-1, 1)]
    n.sheet(lambda u, v: (np.cos(u * np.pi) * 1.95 * v, -1.5 + 0 * u, 1.4 + 1.95 * v * np.sin(u * np.pi)), 30, 8, LIME, CLAY, False, .6); nave.face(n, way=(0, -1, 0)); n.box((0, -1.5, .7), (3.9, .12, 1.4), .02, LIME, CLAY, 2, .6); n.box((0, -1.6, 1.25), (1.7, .16, 2.5), .16, BLUE, CLAY, 4, .4); n.box((0, -1.70, 1.65), (.62, .05, .5), .1, CREAM, GLOW, 3, glow=WARM * 5); n.ball((0, -1.9, 3.75), .14, CREAM, GLOW, 8, glow=WARM * 16); lamp((0, -2.4, 3.6), 60., .15); n.pop(); n.pop()
    # The marked ground, and what will stand on it.
    x0, x1, y0, y1 = 1.4, 11.4, 11.5, 27.; peg = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    for k, (x, y) in enumerate(peg): n.zone = 0 if y < 16 else 1; b = peg[(k + 1) % 4]; z = hump(x, y); n.tube([[x, y, z - .05], [x, y, z + 1.05]], .03, 7, BAMBOO, CLAY, .5); n.sheet(lambda u, v: (x + .42 * u, y + .05 * np.sin(u * 7), z + 1.02 - .28 * v - .05 * u), 10, 5, OCHRE, CLAY, False, .8, sway=lambda u, v: u * .5); nave.face(n, way=(0, -1, 0)); q = np.linspace(0, 1, 9); n.tube(np.stack([mix(x, b[0], q), mix(y, b[1], q), .62 + .06 - .24 * q * (1 - q) * 1.5 + 0 * q], -1), .008, 4, CREAM, CLAY)
    n.zone = 1; ghost(n, x0 + .5, x1 - .5, y0 + .7, y1 - .7, 5.4)
    # A machine that prints: rails, a frame on wheels, the head at the wall it lays; for the building begun last week.
    n.push((25.5, 34., 0), -.08); 
    for s in (-1, 1): n.tube([[s * 7., -9, .12], [s * 7., 11, .12]], .09, 6, IRON, STEEL); n.tube([[s * 7., -2, .2], [s * 7., -2, 7.4]], .16, 8, OCHRE, CLAY, .35); n.tube([[s * 7., -3.3, .3], [s * 7., -2, 3.4], [s * 7., -.7, .3]], .10, 7, OCHRE, CLAY, .35); [n.lathe([(-.1, 0), (-.1, .26), (.1, .26), (.1, 0)], 16, INK, CLAY, (s * 7., y, .3)) for y in (-3.3, -.7)]
    for z in (6.9, 7.5): n.tube([[-7.2, -2, z], [7.2, -2, z]], .10, 7, OCHRE, CLAY, .35)
    for q in np.linspace(-7, 6.4, 12): n.tube([[q, -2, 6.9], [q + .6, -2, 7.5]], .04, 5, OCHRE, CLAY, .35)
    n.box((-2.2, -2, 6.4), (.9, .9, 1.1), .08, CREAM, CLAY, 3, .4); n.tube([[-2.2, -2, 6.], [-2.2, -2, 2.5]], .07, 7, IRON, STEEL); n.lathe([(0, .03), (.3, .14), (.5, .14)], 12, IRON, STEEL, (-2.2, -2, 2.1)); n.ball((-2.2, -2.5, 6.1), .12, CREAM, GLOW, 7, glow=np.array([1., .95, .85]) * 14); lamp((-2.2, -2.6, 5.9), 90., .1)
    for side in (-1, 1): nave.printed(n, side, 4.6, -5, 9, 0, 2.1, [(1.5, 0, 2.2, 3.)], .3, 5 + side, .2, 5); nave.printed(n, -side, -5.05, -5, 9, 0, 2.1, [(1.5, 0, 2.2, 3.)], .3, 5 + side, .2, 5)
    n.sheet(lambda u, v: (mix(-5., 5., u), -5 + 0 * u - .03 * bead(v * 2.1), 2.1 * v), 40, 90, lambda u, v: tuple(c * (.45 + .55 * bead(v * 2.1)) for c in RED), CLAY, False, .85); nave.face(n, way=(0, -1, 0)); n.pop()
    # Sacks of ground, crates and a small carrier by the marked place.
    n.zone = 0
    for k, (x, y, z, t) in enumerate(((-1.6, 10.2, 0, .2), (-.85, 10.35, 0, -.1), (-1.2, 10.25, .32, .1), (-2.2, 10.9, 0, .5))): crate(n, (x, y, hump(np.array(x), np.array(y)) + z), (.7, .5, .3), t, ("leaf", "#6fa03c", "#8dbb4a") if k == 2 else None)
    for x in np.linspace(-.6, .8, 5): n.tube([[x, 9.4, .10], [x + .05, 13.2, .12]], .035, 7, FRAME, CLAY, .4)
    # Further off: glasshouses that stand already, the ship.
    n.zone = 2; glasshouse(n, (14., 92.), 34., 12., 6.5, -.3); glasshouse(n, (33., 98.), 34., 12., 6.5, -.3); rocket(n, (62., 176., 0), 36.)
    for a in np.linspace(0, TAU, 13)[:-1]: n.ball((62 + np.cos(a) * 20, 176 + np.sin(a) * 20, .5), .4, CREAM, GLOW, 6, glow=WARM * 14)
    return n
