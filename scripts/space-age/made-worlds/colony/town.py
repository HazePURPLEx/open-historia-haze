# Open Historia — made worlds: a small human colony one can walk through, inside and out, for the trial of building on foot (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Not part of the game. The street of nave.py stands at 0, 0 as there; round it lie its outer walls, the lock at its near end, the open ground to its right where he may build, the landing place and what stands further off.
# SCENE=town: all that never moves, and the doors (zones 3 to 6). SCENE=house: the glasshouse that is built, and the machine that prints it (zones 3 to 9), alone on the sand. bake.py gives both their light.
from scipy.spatial import ConvexHull
import nave
from nave import *
SUN = (14., 9.); nave.SUN = SUN; OPEN, LONG, WATER = nave.OPEN, nave.LONG, -60.
OUT, NEAR, FAR, LOCK = 9.0, -12.3, 48., -16.6     # the outer walls; where they begin and end; how far out the lock comes
FIELD = (15., 45., -22., 36.)                      # the free ground: from, to (across), from, to (ahead)
PAD = (8., -38.)                                   # the landing place
HOUSE = (9., 14., 4.6)                             # the glasshouse: wide, long, high
PARK = (39.5, 30.)                                 # where the machine stands when there is nothing to do
SAND, STONE_, HULLED, DARK = lin("#b0623a"), lin("#94492f"), lin("#d5d1c8"), lin("#3a3d42")
WHITE = np.array([1., .93, .82])


# --- The ground --------------------------------------------------------------------------------------------------------------------------------------
def ripples(x, y):
    """Fine ones, a metre from one to the next; only where the sand is made fine enough for them."""
    return np.sin((x * .35 + y) * 6.3 + 1.2 * np.sin(x * .8) + .8 * np.sin(y * .37)) * smooth(0., 8., np.minimum(np.minimum(x + 14., 48. - x), np.minimum(y + 48., 40. - y)))


def level(x, y):
    """Sand with ripples, its foot at the walls and at the landing place level. trial/ground.js has the same sum."""
    f = .07 * np.sin(x * .23 + 1.1) * np.sin(y * .19) + .05 * np.sin(x * .11 - y * .07); r = .010 * ripples(x, y); wall = np.maximum(np.maximum(np.abs(x) - 9.6, -16.9 - y), y - 49.); pad = np.hypot(x - PAD[0], y - PAD[1]) - 8.4; k = smooth(0., 5., np.minimum(wall, pad)); return -.012 + (f + r + .05) * k
def z_(x, y): return float(level(np.array(x, float), np.array(y, float)))


def sand(n, sheets, holes=()):
    g = n.r
    for z, x0, x1, y0, y1, s in sheets:
        n.zone = z; x, y = np.meshgrid(np.linspace(x0, x1, int(round((x1 - x0) / s)) + 1), np.linspace(y0, y1, int(round((y1 - y0) / s)) + 1), indexing="ij"); e = .02; h = level(x, y); nn = unit(np.stack([-(level(x + e, y) - h) / e, -(level(x, y + e) - h) / e, np.ones_like(x)], -1)); i = np.arange(x.size).reshape(x.shape); cx, cy = (x[:-1, :-1] + x[1:, 1:]) / 2, (y[:-1, :-1] + y[1:, 1:]) / 2; keep = np.ones(cx.shape, bool)
        for a0, a1, b0, b1 in holes: keep &= ~((cx > a0) & (cx < a1) & (cy > b0) & (cy < b1))
        a, b, d, q = i[:-1, :-1][keep], i[1:, :-1][keep], i[:-1, 1:][keep], i[1:, 1:][keep]; walked = 0
        for px, py, wide in ((0., -20., 3.), (4., -28., 3.5), (15., -16., 4.5), (24., 2., 7.), (23., -31., 6.), (13., 20., 4.)): walked = np.maximum(walked, np.exp(-((x - px) ** 2 + (y - py) ** 2) / wide ** 2))
        c = SAND[None, None] * ((.80 + .22 * np.sin(x * .31 + 1.7 * np.sin(y * .17)) * np.sin(y * .23 + 1.1 * np.sin(x * .13)) + .10 * ripples(x, y)) * (1 - .16 * walked))[..., None] * (1 + .10 * g.normal(0, 1, x.shape))[..., None]
        far_ = .22 + .78 * smooth(150., 6., np.minimum(np.minimum(x + 200., 200. - x), np.minimum(y + 200., 230. - y)) + 14. * np.sin(x * .05) * np.sin(y * .043)); c = c * mix(np.ones(3), np.array([1.9, 2.1, 1.75]), far_[..., None])   # (Further out it takes on the colour of the land it lies on.)
        n.add(np.stack([x, y, h], -1).reshape(-1, 3), nn.reshape(-1, 3), np.concatenate([np.stack([a, b, q], 1), np.stack([a, q, d], 1)]), c.reshape(-1, 3), SAND_, .95)


def bank(n, line, high, wide, shut=True, foot=0., deep=.10):
    """Sand blown up against something: line: x, y all along its foot; high, wide: numbers, or one for each point. Its outer edge goes under the ground (`deep`)."""
    line = np.asarray(line, float); m = len(line); q = np.vstack([line[-1:], line, line[:1]]) if shut else np.vstack([line[:1], line, line[-1:]]); d = unit(q[2:] - q[:-2]); out = np.stack([d[:, 1], -d[:, 0]], 1); high, wide = np.broadcast_to(high, (m,)), np.broadcast_to(wide, (m,)); last = m if shut else m - 1
    if shut: line, out, high, wide = [np.concatenate([v, v[:1]]) for v in (line, out, high, wide)]
    g = lambda u, c: np.interp(u * last, np.arange(last + 1), c); f = lambda u, v: (g(u, line[:, 0]) + g(u, out[:, 0]) * (g(u, wide) * v - .12), g(u, line[:, 1]) + g(u, out[:, 1]) * (g(u, wide) * v - .12), foot + g(u, high) * (1 - v) ** 1.8 * (1 - .12 * np.sin(v * 9)) - deep * v)
    n.sheet(f, max(12, last * 2), 9, SAND * .95, SAND_, rough=.95); face(n, way=(0, 0, 1))


def rock(n, x, y, s, zone=None):
    """A stone broken along a few planes, half in the sand, sand against its foot."""
    g = n.r; big = s > .3; m = 6 if s < .1 else 14 if not big else 34; u, v = np.meshgrid(np.linspace(0, TAU, m * 2 + 1), np.linspace(0, np.pi, m + 1), indexing="ij"); p = np.stack([np.cos(u) * np.sin(v), np.sin(u) * np.sin(v), np.cos(v)], -1).reshape(-1, 3)
    pts = unit(g.normal(0, 1, (26 if big else 12, 3))) * g.uniform(.72, 1.08, (26 if big else 12, 1)); hull = ConvexHull(pts); f = hull.equations[:, :3]; d = np.maximum(-hull.equations[:, 3], .12); k = np.maximum(p @ f.T, 1e-3) / d; w = k.argmax(1); far = 1 / k.max(1); nn = f[w]
    if big: rough = .035 * np.sin(p @ g.normal(0, 9, 3) + 2) * np.sin(p @ g.normal(0, 13, 3)); far = far * (1 + rough); soft = np.exp(k * 26 - k.max(1, keepdims=True) * 26); nn = unit(soft @ f)
    size = np.array([g.uniform(1., 1.6), 1, g.uniform(.65, .95)]) * s; i = np.arange((m * 2 + 1) * (m + 1)).reshape(m * 2 + 1, m + 1); a, b, c, e = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); turn = g.uniform(0, 6); z = z_(x, y); dye = mix(STONE_, SAND, g.uniform()) * g.uniform(.5, .95)
    with at(n, x, y, z + s * (.22 if big else .12), turn): n.add(p * far[:, None] * size, unit(nn / size), np.concatenate([np.stack([a, e, b], 1), np.stack([a, c, e], 1)]), dye * (.85 + .3 * np.sin(p @ f[0] * 9)[:, None] ** 2), RUBBLE if s > .06 else CLAY, .9)
    if big:
        w = np.linspace(0, TAU, 25)[:-1]; q = np.stack([np.cos(w), np.sin(w), -.28 + 0 * w], 1); q = unit(q); r = (1 / (np.maximum(q @ f.T, 1e-3) / d).max(1))[:, None] * q[:, :2] * size[:2] * .97; c_, s_ = np.cos(turn), np.sin(turn); bank(n, np.stack([x + r[:, 0] * c_ - r[:, 1] * s_, y + r[:, 0] * s_ + r[:, 1] * c_], 1), s * (.20 + .16 * np.cos(w - 1.2)), s * (.75 + .35 * np.cos(w - 1.2)), foot=z, deep=.05)


def heap(n, x, y, r, high, seed=0.):
    """Sifted sand for the printer."""
    z = z_(x, y); f = lambda u, v: r * v * (1 + .07 * np.sin(u * TAU * 3 + seed) + .03 * np.sin(u * TAU * 11)); n.sheet(lambda u, v: (x + np.cos(u * TAU) * f(u, v), y + np.sin(u * TAU) * f(u, v), z + high * (np.sqrt((1 - v) ** 2 + .006) - .078) * (1 + .05 * np.sin(u * TAU * 7 + v * 6) * v) - .05 * v), 54, 22, SAND * 1.02, SAND_, rough=.95, shut=True); face(n, way=(0, 0, 1)); stop(n, x, y, r * .8, high)


# --- Things of metal ----------------------------------------------------------------------------------------------------------------------------------
def pipe(n, path, r=.09, dye=HULLED, every=2.4, mat=HULL):
    """A pipe with rings where its pieces meet."""
    path = np.asarray(path, float); n.tube(path, r, 10, dye, mat, .4)
    for a, b in zip(path[:-1], path[1:]):
        l = np.linalg.norm(b - a); d = (b - a) / max(l, 1e-6)
        for k in np.arange(every / 2, l, every): q = a + d * k; n.tube([q - d * .035, q + d * .035], r * 1.32, 10, IRON, STEEL, .4)
    for q in path[1:-1]: n.ball(q, r * 1.22, IRON, STEEL, 7, .4)
def bolts(n, r, many, z=0., size=.02): [n.ball((np.cos(a) * r, np.sin(a) * r, z), size, IRON, STEEL, 4) for a in np.linspace(0, TAU, many + 1)[:-1]]
def light(n, x, y, z, power=0., r=.10, glow=9.): n.lathe([(-.02, 0), (-.02, r * 1.35), (.05, r * 1.35), (.09, r * .8), (.10, 0)], 16, DARK, PAINT, (x, y, z), .4); n.ball((x, y, z - .03), r, CREAM, GLOW, 7, glow=WARM * glow, k=(1, 1, .7)); power and lamp(n, x, y, z - .22, power, .15)
def bulkhead(n, z=0., power=0., x=0.):
    """A lamp in a cage on a wall."""
    n.box((x, -.05, z), (.20, .10, .30), .03, DARK, PAINT, 2, .5); n.ball((x, -.13, z), .085, CREAM, GLOW, 7, glow=WARM * 10, k=(1, .8, 1.35)); [n.tube([[x + s * .06, -.10, z - .13], [x + s * .06, -.22, z - .05], [x + s * .06, -.22, z + .05], [x + s * .06, -.10, z + .13]], .008, 4, DARK, PAINT) for s in (-1, 1)]; n.tube([[x - .09, -.10, z], [x, -.225, z], [x + .09, -.10, z]], .008, 4, DARK, PAINT); power and lamp(n, x, -.5, z, power, .15)
def drum(n, x, y, z=0., dye=BLUE, lies=0.):
    with at(n, x, y, z + (.3 if lies else 0), lies, 1., np.pi / 2 if lies else 0.): h0 = -.44 if lies else 0; n.lathe([(h0, 0), (h0, .28), (h0 + .02, .30), (h0 + .28, .29), (h0 + .30, .305), (h0 + .32, .29), (h0 + .57, .29), (h0 + .59, .305), (h0 + .61, .29), (h0 + .86, .30), (h0 + .88, .28), (h0 + .86, .27), (h0 + .86, 0)], 22, dye, PAINT, rough=.4)
def reel(n, x, y, z, turn=0., dye=OCHRE):
    """Cable on a wooden wheel."""
    with at(n, x, y, z + .52, turn, 1., np.pi / 2):
        for s in (-1, 1): n.lathe([(s * .27, 0), (s * .27, .52), (s * .32, .52), (s * .32, 0)][::s], 28, WOOD, WOODEN, rough=.7); bolts(n, .16, 6, s * .325)
        for k in range(9): n.tube(ring(.36, 26, -.24 + k * .06), .032, 5, dye * n.r.uniform(.8, 1.1), PAINT, .5, shut=True)
def box_(n, x, y, z, w, d, h, turn=0., dye=HULLED, mat=HULL, r=.04):
    with at(n, x, y, z, turn): n.box((0, 0, h / 2), (w, d, h), r, dye, mat, 2, .45, even=.5)


def container(n, x, y, turn=0., dye=BLUE, open_=False, long=6.05, z=None):
    """What came with the ship: a long steel box, its sides in folds."""
    w, h = 2.44, 2.55; z = z_(x, y) + .02 if z is None else z
    with at(n, x, y, z, turn):
        fold = lambda t: .034 * np.clip(2.2 * np.sin(t * TAU / .28), -1, 1)
        for s in (-1, 1):
            n.sheet(lambda u, v: (s * (w / 2 - .05 + fold((u - .5) * long)), (u - .5) * (long - .2), mix(.14, h - .10, v)), int(long / .035), 5, dye, PAINT, rough=.45, uv=lambda u, v: ((u - .5) * long, v * h)); face(n, way=(s, 0, 0)); [n.box((s * (w / 2 - .06), 0, q), (.12, long, .15 if q < 1 else .11), .015, dye * .85, PAINT, 1, .5, even=.6) for q in (.085, h - .055)]
        n.sheet(lambda u, v: ((u - .5) * (w - .1), (v - .5) * (long - .1), h - .05 + fold((v - .5) * long) * .6), 5, int(long / .035), dye * 1.05, PAINT, rough=.55); face(n, way=(0, 0, 1))
        for s in (-1, 1):
            for t in (-1, 1): n.box((s * (w / 2 - .06), t * (long / 2 - .06), h / 2), (.13, .13, h), .015, dye * .8, PAINT, 1, .5, even=.6); [n.box((s * (w / 2 - .08), t * (long / 2 - .08), q), (.18, .18, .12), .012, IRON, STEEL, 1) for q in (.06, h - .06)]
            n.box((0, s * (long / 2 - .06), h - .055), (w, .12, .11), .015, dye * .85, PAINT, 1, .5); n.box((0, s * (long / 2 - .06), .085), (w, .12, .15), .015, dye * .85, PAINT, 1, .5)
        n.sheet(lambda u, v: ((u - .5) * (w - .2), long / 2 - .05 + fold(u * w), mix(.14, h - .1, v)), 60, 5, dye, PAINT, rough=.45); face(n, way=(0, 1, 0))
        if open_:
            n.sheet(lambda u, v: ((u - .5) * (w - .2), long / 2 - .3 + 0 * u, mix(.14, h - .1, v)), 8, 8, dye * .5, PAINT); face(n, way=(0, -1, 0)); n.box((0, 0, .13), (w - .15, long - .2, .04), .01, WOOD * .7, WOODEN, 1, .8, even=.4)
            for s in (-1, 1): n.sheet(lambda u, v: (s * (w / 2 - .12), mix(-long / 2 + .1, long / 2 - .3, u), mix(.14, h - .1, v)), 30, 8, dye * .55, PAINT); face(n, way=(-s, 0, 0))
            for k in range(3): crate(n, (-.78, -1.9 + k * 1.1, .15), (.5, .8, .4), .05 * k, ("lid",)); crate(n, (.79, -2.2 + k * 1.3, .15), (.5, .9, .5), 0, ("lid",)); (crate(n, (-.78, -1.85 + k * 1.1, .575), (.46, .6, .34), .04, ("lid",)) if k != 1 else sack(n, -.81, -.8, .575, .9, .3))
            light(n, 0, -long / 2 + 1., h - .2, 16.)
        for s in (-1, 1):   # its doors, with their long bars
            with at(n, s * (w / 2 - .06), -long / 2 + .02, 0, s * 1.95 if open_ else 0): n.box((-s * .575, 0, h / 2 + .02), (1.13, .06, h - .26), .012, dye, PAINT, 1, .45, even=.4); [(n.tube([[-s * q, -.055, .12], [-s * q, -.055, h - .1]], .018, 6, FRAME, STEEL), n.box((-s * q, -.055, 1.1), (.05, .05, .16), .01, IRON, STEEL, 1), n.tube([[-s * q, -.08, 1.05], [-s * (q + .22), -.08, 1.02]], .011, 5, FRAME, STEEL)) for q in (.30, .86)]
        for s in (-1, 1): bank(n, [(s * w / 2, q) for q in np.linspace(-long / 2, long / 2, 9)[::-s]], .16 + .08 * np.sin(np.arange(9) * 2.1 + x), .7, False, -.02)
        if open_: [row(n, (s * w / 2, -long / 2), (s * w / 2, long / 2), .16, .3, 2.6) for s in (-1, 1)]; row(n, (-w / 2, long / 2 - .1), (w / 2, long / 2 - .1), .2, .3, 2.6); block(n, -1.12, -.52, -2.3, .7, 1.1); block(n, .55, 1.1, -2.6, .85, .7); [row(n, (s * w / 2, -long / 2), (s * (w / 2 + .42), -long / 2 - 1.05), .1, .2, 2.6) for s in (-1, 1)]
        else: block(n, -w / 2, w / 2, -long / 2, long / 2, 2.6, .5)


def tank(n, x, y, r=1.2, h=3.2, dye=HULLED):
    z = z_(x, y); n.lathe([(.35, 0), (.36, r * .5), (.50, r * .86), (.72, r), (h - .3, r), (h - .08, r * .86), (h + .06, r * .5), (h + .10, 0)], 44, dye, HULL, (x, y, z), .35, evened=30); [n.lathe([(q, r * 1.0), (q + .01, r * 1.025), (q + .07, r * 1.025), (q + .08, r)], 44, OCHRE if k == 1 else IRON, PAINT if k == 1 else STEEL, (x, y, z), .4) for k, q in enumerate((.74, h * .62, h - .42))]
    for a in np.linspace(0, TAU, 5)[:-1] + .4: c, s = np.cos(a), np.sin(a); n.box((x + c * r * .86, y + s * r * .86, z + .33), (.14, .14, .75), .02, IRON, STEEL, 1, .4, turn=a); n.box((x + c * r * .86, y + s * r * .86, z), (.34, .34, .06), .01, PALE, PLASTER, 1, .7, turn=a)
    with at(n, x, y, z, RIGHT): ladder(n, 0, -r - .12, .2, h + .3, .4); n.lathe([(h + .06, 0), (h + .06, .24), (h + .22, .24), (h + .25, .20), (h + .25, 0)], 20, IRON, STEEL)
    stop(n, x, y, r + .05, h); bank(n, ring(r * .92, 20)[:, :2] + [x, y], .16, .7, foot=z - .02)


def solar(n, x, y, long=12., turn=0.):
    """A row of panels that lean to the sun, on legs."""
    z = z_(x, y); tilt = np.radians(34); w = 3.24; c, s = np.cos(tilt), np.sin(tilt)
    with at(n, x, y, z, turn):
        put = lambda q, up=0.: (q * c + up * s, .95 + w * .28 + 0 * q - q * s + up * c)   # q: from its upper edge (−) to its lower one
        for k in (0, 1): n.sheet(lambda u, v: (put((v - .5) * w, .02 if k == 0 else -.02)[0], (u - .5) * long, put((v - .5) * w, .02 if k == 0 else -.02)[1]), int(long / .3), 10, lin("#1b2a55") if k == 0 else FRAME * .7, SOLAR if k == 0 else PAINT, rough=.2, uv=lambda u, v: ((u - .5) * long, v * w)); face(n, way=(s, 0, c) if k == 0 else (-s, 0, -c))
        edge = [put(-w / 2), put(w / 2)]; n.tube([[edge[a][0], b * long / 2, edge[a][1]] for a, b in ((0, -1), (0, 1), (1, 1), (1, -1))], .03, 6, FRAME, PAINT, .4, shut=True)
        for q in np.arange(-long / 2 + .8, long / 2, 2.6):
            a, b, m = put(-w * .42, -.06), put(w * .42, -.06), put(0., -.06); n.tube([[a[0], q, a[1]], [b[0], q, b[1]]], .035, 6, IRON, STEEL); n.tube([[m[0], q, m[1]], [m[0], q, -.1]], .06, 8, IRON, STEEL); n.tube([[m[0], q, .45], [a[0] * .8, q, a[1] * .87]], .03, 6, IRON, STEEL); n.lathe([(-.05, .26), (.10, .24), (.12, .10), (.12, 0)], 14, PALE, PLASTER, (m[0], q, 0), .8)
        for q in (-w * .3, w * .3): a = put(q, -.09); n.tube([[a[0], -long / 2, a[1]], [a[0], long / 2, a[1]]], .03, 6, IRON, STEEL)
        n.tube([[0, long / 2 - .5, .9], [0, long / 2 + .2, .5], [0, long / 2 + .4, -.05]], .02, 5, INK, PAINT); row(n, (0, -long / 2 + .3), (0, long / 2 - .3), .75, .8, 2.4)


def mast(n, x, y, high=17.):
    """Holds the colony's dish and its lights."""
    z = z_(x, y); r = lambda q: mix(.85, .16, q); corner = [(np.cos(a), np.sin(a)) for a in np.linspace(0, TAU, 4)[:-1] + .5]; levels = np.linspace(0, 1, 13)
    with at(n, x, y, z):
        for cx, cy in corner: n.tube([[cx * r(q), cy * r(q), q * high] for q in levels], .05, 7, FRAME, PAINT, .4); n.box((cx * .85, cy * .85, .05), (.5, .5, .35), .03, PALE, PLASTER, 1, .8)
        for k in range(12):
            for i in range(3): a, b = corner[i], corner[(i + 1) % 3]; q, w = levels[k], levels[k + 1]; n.tube([[a[0] * r(q), a[1] * r(q), q * high], [b[0] * r(w), b[1] * r(w), w * high]], .022, 5, FRAME, PAINT, .4); n.tube([[a[0] * r(w), a[1] * r(w), w * high], [b[0] * r(w), b[1] * r(w), w * high]], .018, 5, FRAME, PAINT, .4)
        with at(n, .1, -.2, high * .72, .5, 1., 0.):
            n.push((0, -.5, 0)); f = lambda u, v, o=0.: (np.cos(u * TAU) * 1.25 * v, -.35 - .42 * v * v + o, np.sin(u * TAU) * 1.25 * v)
            for o in (0, 1): n.sheet(lambda u, v: f(u, v, .025 * o), 36, 8, CREAM if o == 0 else FRAME, PAINT, rough=.4, shut=True); face(n, way=(0, -1 + 2 * o, 0))
            [n.tube([[np.cos(a) * 1.1, -.72, np.sin(a) * 1.1], [0, -1.5, 0]], .014, 5, IRON, STEEL) for a in (.5, 2.6, 4.7)]; n.ball((0, -1.5, 0), .09, IRON, STEEL, 7); n.tube([[0, -.33, 0], [0, .4, 0]], .08, 8, IRON, STEEL); n.pop()
        for q in (.45, .58, .9): n.tube([[-.5, 0, high * q], [-.5, 0, high * q + 1.4]], .022, 6, FRAME, PAINT); n.tube([[0, 0, high * q + .3], [-.5, 0, high * q + .3]], .018, 5, IRON, STEEL)
        n.tube([[0, 0, high], [0, 0, high + 2.2]], .025, 6, FRAME, PAINT); n.ball((0, 0, high + .1), .12, "#ff5a3a", GLOW, 7, glow=np.array([1., .12, .05]) * 14); stop(n, 0, 0, .95, 6.); box_(n, 1.6, .6, 0, .9, .6, 1.3, .2); stop(n, 1.6, .6, .55, 1.4); n.tube([[1.4, .5, .6], [.9, .3, .1], [.3, .1, .2], [.1, 0, 2.]], .02, 5, INK, PAINT)


# --- The street's outer walls ---------------------------------------------------------------------------------------------------------------------------
LEFTS, RIGHTS = "ADCAEBADAC", "BAFCDAEBAD"            # what kind of piece stands in each bay, from the near end
def bay(n, kind, m, phase):
    """What belongs to one piece of the outer wall, in its own frame (front to -y, its middle at x 0). First run (n None): the openings; they are cut out of the wall. (across, foot, wide, high to its round top)"""
    if kind == "A": low, up = [(-.95, 1.25, .95, .85), (.95, 1.25, .95, .85)], [(-1.45, 5.35, .8, .85), (0, 5.35, .8, 1.15), (1.45, 5.35, .8, .85)]
    elif kind == "B": low, up = [(0, 1.05, 2.5, .55)], [(-1.2, 5.3, 1.05, 1.0), (1.2, 5.3, 1.05, 1.0)]
    elif kind == "C": low, up = [(1.35, 1.35, .8, .7)], [(-.2, 5.4, .8, .9), (1.35, 5.4, .8, .9)]
    elif kind == "D": low, up = [(-1.45, 1.25, .7, .8), (1.45, 1.25, .7, .8)], []
    elif kind == "E": low, up = [], [(0, 5.25, 2.6, .55)]
    else: low, up = [(-.9, 0., 1.15, 1.35)], [(-.9, 5.35, .95, .95), (1.1, 5.35, .95, .95)]
    if n is None: return low + up, ([(x, 1.55, .84) for x in (-1.5, 0., 1.5)] if kind == "E" else [])
    for x, z, w, h in low + up:
        with at(n, x, 0, z):
            if z == 0.:   # a small door for whoever mends things
                reveal(n, arched(w, h, 36), .20, .10, .40); q, zz = leafed(w, h); n.sheet(lambda u, v: (np.interp(u, np.linspace(0, 1, len(q)), q) * v, .24 - .02 * smooth(.86, .80, v), .9 + (np.interp(u, np.linspace(0, 1, len(zz)), zz) - .9) * v), 60, 14, OCHRE, PAINT, rough=.45); face(n, way=(0, -1, 0)); hoop(n, (0, .20, 1.35), .15, .025, IRON, STEEL, "y", 22, 6); n.sheet(lambda u, v: (np.cos(u * TAU) * .14 * v, .205 + 0 * u, 1.35 + np.sin(u * TAU) * .14 * v), 22, 2, (.4, 1., 0), ROOM, uv=lambda u, v: (np.cos(u * TAU) * .14 * v, .5 + np.sin(u * TAU) * .14 * v), shut=True); face(n, way=(0, -1, 0)); hoop(n, (.32, .14, .95), .09, .016, IRON, STEEL, "y", 16, 5); n.tube([[.32, .22, .95], [.32, .14, .95]], .02, 6, IRON, STEEL); [n.box((-.5, .19, k), (.06, .06, .18), .012, IRON, STEEL, 1) for k in (.5, 1.5)]; n.box((0, -.28, .03), (1.5, .62, .14), .03, LIME * .85, PLASTER, 2, .7); [n.box((0, .20, k), (.95, .03, .07), .01, OCHRE * .8, PAINT, 1, .5) for k in (.35, .62)]
            elif w > 2: window(n, w, h, bars="many" if z < 4 else "wide", wide=.22, out=.12)
            else: window(n, w, h, pick(n, BLUE, BLUE, BLUE, OCHRE) if z < 4 else BLUE, bars=pick(n, "cross", "three", "cross"), wide=.17, out=.10)
            if z > 4 and w < 1.1 and kind in "BC":   # shutters of metal, for when the dust comes
                for s in (-1, 1):
                    n.box((s * (w / 2 + .43), -.10, h * .62), (.46, .035, h * 1.25), .012, OCHRE if kind == "C" else BLUE, PAINT, 1, .5, even=.4); [n.box((s * (w / 2 + .43), -.125, h * .62 + q), (.38, .02, .05), .008, (OCHRE if kind == "C" else BLUE) * .85, PAINT, 1, .5) for q in np.linspace(-h * .5, h * .5, 6)]
    if kind == "E":
        for x in (-1.5, 0., 1.5):
            with at(n, x, 0, 1.55): porthole(n, .42)
        box_(n, -.75, -.42, .25, 1.0, .6, .85, 0); n.lathe([(0, 0), (0, .30), (.05, .30), (.06, .26), (.06, 0)], 24, IRON, STEEL, (-.75, -.42, 1.10), .4); [n.tube([[-.75 - .26, -.42 + q, 1.17], [-.75 + .26, -.42 + q, 1.17]], .008, 4, IRON, STEEL) for q in np.linspace(-.15, .15, 5)]; pipe(n, [(-.2, -.35, .6), (.25, -.35, .6), (.25, .1, .6)], .06); block(n, -1.25, -.25, -.75, 0, 1.2)
    if kind == "C":
        ladder(n, -1.35, -.30, .25, 9.2, .5); [n.tube([[-1.35 + s * .25, -.30, z], [-1.35 + s * .25, .1, z]], .018, 5, OCHRE, PAINT) for s in (-1, 1) for z in (1., 3.6, 6.2, 8.6)]; [hoop(n, (-1.35, -.62, z), .36, .014, OCHRE, PAINT, "z", 20, 5) for z in np.arange(2.6, 9., .75)]; [n.tube([[-1.35 + np.cos(a) * .36, -.62 + np.sin(a) * .36, 2.6], [-1.35 + np.cos(a) * .36, -.62 + np.sin(a) * .36, 8.85]], .010, 4, OCHRE, PAINT) for a in (-2.4, -1.57, -.7)]
        for q, r in ((-.35, .10), (-.02, .07), (.25, .07)): pipe(n, [(q, -.26, -.18), (q, -.26, 4.9 if q < -.3 else 3.9 - q), (q, .12, 4.9 if q < -.3 else 3.9 - q)], r, [HULLED, OCHRE, HULLED][int(q * 10 + 4) % 3], 1.5); [n.box((q, -.10, z), (r * 3, .24, .05), .01, IRON, STEEL, 1) for z in (.9, 2.5)]
        hoop(n, (-.35, -.46, 1.35), .13, .014, OCHRE, PAINT, "y", 24, 6); [n.tube([[-.35 - np.cos(a) * .13, -.46, 1.35 - np.sin(a) * .13], [-.35 + np.cos(a) * .13, -.46, 1.35 + np.sin(a) * .13]], .009, 5, OCHRE, PAINT) for a in (.4, .4 + np.pi / 2)]; n.tube([[-.35, -.26, 1.35], [-.35, -.48, 1.35]], .022, 8, IRON, STEEL); n.lathe([(1.20, .10), (1.22, .135), (1.48, .135), (1.50, .10)], 20, IRON, STEEL, (-.35, -.26, 0), .4); block(n, -.5, .4, -.4, 0, 3., .2); stop(n, -1.35, -.25, .34, 9.); box_(n, .66, -.12, .9, .34, .26, .6, 0, OCHRE, PAINT); n.tube([[.66, -.12, .92], [.66, -.12, -.15]], .03, 7, IRON, STEEL)
    if kind == "D":   # half a round tower that hangs on the wall, green behind its glass
        r, z0, z1 = 1.32, 4.55, 7.35; b = lambda z: r + 0 * z; eyes = [(a * r, 5.15, .88, 1.0) for a in (-1.02, 0, 1.02)]
        with at(n, 0, .12, 0, -np.pi / 2):
            printed(n, -1, 0., -np.pi / 2 * r, np.pi / 2 * r, z0, z1, eyes, 0., .12, bend=b)
            for a in (-1.02, 0, 1.02):
                with at(n, np.cos(a) * r, np.sin(a) * r, 5.15, a + np.pi / 2): window(n, .88, 1.0, wide=.13, out=.07, who=50 + int(a), home=1., drawn=0.)
        n.lathe([(z0 - .95, 0), (z0 - .92, .20), (z0 - .62, .52), (z0 - .22, 1.10), (z0 - .02, 1.36), (z0 + .05, 1.44), (z0 + .13, 1.44), (z0 + .16, 1.34)], 44, LIME, PLASTER, (0, .12, 0), .7, evened=30); n.lathe([(z1 - .06, 1.36), (z1 - .02, 1.46), (z1 + .08, 1.48), (z1 + .14, 1.40), (z1 + .42, 1.12), (z1 + .68, .62), (z1 + .78, .16), (z1 + .95, .07), (z1 + 1.15, .02), (z1 + 1.16, 0)], 44, BLUE, PAINT, (0, .12, 0), .45, evened=36); n.lathe([(z1 - .08, 1.38), (z1 - .04, 1.47), (z1 + .04, 1.47)], 44, LIME, PLASTER, (0, .12, 0), .7); n.ball((0, .12, z1 + 1.18), .06, IRON, STEEL, 7)
        n.box((0, -.42, .40), (1.6, .55, .10), .03, LIME, PLASTER, 2, .7, even=.4); [n.box((s * .6, -.42, .16), (.22, .45, .5), .03, RED, PLASTER, 2, .8) for s in (-1, 1)]; block(n, -.8, .8, -.7, -.1, .5, .25)


def band(n, side, x, a, b, z, high, out, fat, z0, z1, dye=LIME, mat=PLASTER):
    """A line of lime along a printed wall that follows its piers."""
    s = np.array([[-.12, 0], [out * .6, 0], [out, .18], [out, .72], [out * .7, .95], [-.12, 1.]]); n.sheet(lambda u, v: (side * (x + pier(mix(a, b, u), z, fat, z0, z1) + .02 + np.interp(v * 5, range(6), s[:, 0])), mix(a, b, u), z + high * np.interp(v * 5, range(6), s[:, 1])), int((b - a) / .16), 10, dye, mat, rough=.7); face(n, way=(side, 0, .3))


LETTERS = dict(F=[[(0, 0), (0, 1)], [(0, 1), (.55, 1)], [(0, .52), (.45, .52)]], I=[[(0, 0), (0, 1)]], R=[[(0, 0), (0, 1)], [(0, 1), (.32, 1), (.50, .92), (.55, .76), (.50, .60), (.32, .52), (0, .52)], [(.28, .52), (.58, 0)]], S=[[(.52, .86), (.42, .97), (.28, 1.), (.12, .96), (.03, .84), (.06, .68), (.20, .57), (.36, .48), (.52, .38), (.57, .23), (.49, .07), (.32, 0), (.15, .02), (.02, .13)]], T=[[(.3, 0), (.3, 1)], [(0, 1), (.6, 1)]], L=[[(0, 1), (0, 0), (.5, 0)]], G=[[(.60, .84), (.48, .96), (.32, 1), (.14, .93), (.03, .74), (0, .5), (.03, .26), (.14, .07), (.32, 0), (.50, .04), (.62, .16), (.62, .44), (.38, .44)]], H=[[(0, 0), (0, 1)], [(.58, 0), (.58, 1)], [(0, .5), (.58, .5)]])
WIDTH = dict(F=.55, I=0., R=.58, S=.57, T=.6, L=.5, G=.62, H=.58)
def words(n, text, high=.55, dye=BLUE):
    """The colony's name, bent out of pipe, in front of a wall (its middle at 0)."""
    long = sum((WIDTH[c] * .92 + .30 if c != " " else .55) for c in text) - .30; x = -long / 2
    for c in text:
        if c == " ": x += .55; continue
        for line in LETTERS[c]: q = np.array(line, float); n.tube(np.stack([(x + q[:, 0] * .92) * high, np.full(len(q), -.11), q[:, 1] * high], 1), .040, 8, dye, PAINT, .3); [n.tube([[(x + a * .92) * high, -.11, b * high], [(x + a * .92) * high, .05, b * high]], .012, 5, IRON, STEEL) for a, b in (line[0], line[-1])]
        x += WIDTH[c] * .92 + .30


def tower(n, x, y, r, high, eyes, dome=1.):
    """A round corner. eyes: (which way, how high, wide, high)."""
    with at(n, x, y):
        b = lambda z: r * (1 + .10 * smooth(2.2, -.3, z)); printed(n, -1, 0., -np.pi * r * 1.1, np.pi * r * 1.1, -.4, high, [(a * r * 1.1, z, w * 1.08, h) for a, z, w, h in eyes], 0., .13, dye=RED * .96, dusty=2.2, bend=b)
        for a, z, w, h in eyes:
            with at(n, np.cos(a) * r, np.sin(a) * r, z, a + np.pi / 2): window(n, w, h, wide=.15, out=.09, bars="cross")
        for z in (4.55,): n.lathe([(z, r - .05), (z, r + .05), (z + .03, r + .08), (z + .16, r + .08), (z + .19, r + .04), (z + .19, r - .05)], 56, LIME, PLASTER, rough=.7)
        n.lathe([(high - .10, r - .05), (high - .08, r + .10), (high + .02, r + .16), (high + .16, r + .16), (high + .22, r + .06), (high + .22, r * .95)], 56, LIME, PLASTER, rough=.7); d = np.linspace(0, np.pi / 2, 12); n.lathe([(high + .2 + np.sin(q) * r * .62 * dome, np.cos(q) * r * .97) for q in d], 56, BLUE, PAINT, rough=.4, evened=20)
        for a in np.linspace(0, TAU, 13)[:-1]: n.tube([[np.cos(a) * np.cos(q) * r * .985, np.sin(a) * np.cos(q) * r * .985, high + .2 + np.sin(q) * r * .635 * dome] for q in d[:-1]], .022, 5, BLUE * .8, PAINT, .4)
        t = high + .2 + r * .62 * dome; n.lathe([(t - .06, .24), (t + .10, .22), (t + .14, .30), (t + .22, .30), (t + .30, .12), (t + .8, .03), (t + .82, 0)], 20, IRON, STEEL, rough=.4); stop(n, 0, 0, r + .12, high); w = np.linspace(0, TAU, 41)[:-1]; bank(n, np.stack([np.cos(w), np.sin(w)], 1) * r * 1.09, .28 + .12 * np.sin(w * 2 + x), .9, foot=-.03)


def shell(n):
    """What the street looks like from outside: red walls with small warm windows, a tower at each corner, and its two ends."""
    high = TOP + .35; mids = np.arange(NEAR + 3.3, FAR, BAY)
    for side, kinds in ((-1, LEFTS), (1, RIGHTS)):
        for k in range(0, len(mids), 2):
            n.zone = 1; a, b = (NEAR if k == 0 else mids[k] - 3.), min(mids[k] + 9., FAR + .3); holes = []
            for j in (k, k + 1): some, eyes = bay(None, kinds[j], 0, 0); holes += [(mids[j] + side * x, z, w, h) for x, z, w, h in some] + [(mids[j] + side * x, z + r, 2 * r, .001) for x, z, r in [(x, z, q / 2) for x, z, q in eyes]]
            printed(n, -side, -OUT, a, b, -.3, high, [h for h in holes if h[3] > .01], .52, .15, dusty=1.5)
            for j in (k, k + 1):
                with at(n, side * OUT, mids[j], 0, RIGHT * side): bay(n, kinds[j], mids[j], j)
        n.zone = 1; band(n, side, OUT, NEAR, FAR + .2, 4.52, .20, .10, .52, -.3, high); band(n, side, OUT, NEAR, FAR + .2, high - .12, .34, .14, .52, -.3, high); cap(n, side * (BACK * 1.10 - .35), side * (OUT + .15), NEAR, FAR + .3, high + .2, LIME * .85, PLASTER, 6, 160)
        q = np.arange(NEAR + 2., FAR - 1.5, .5); bank(n, [(side * (OUT + float(pier(np.array(y), -.2, .52, -.3, high))), y) for y in q[::-side]], (.26 + .14 * np.sin(q * .9 + side) + .10 * np.sin(q * 2.3))[::-side].clip(.06), (.9 + .3 * np.sin(q * .7))[::-side], False, -.02)
        for y in np.arange(-6., 44., 6.):   # On each pier a lamp or a spout; on the roof what the air of the street needs.
            with at(n, side * (OUT + .50), y, 0, RIGHT * side):
                if int(y / 6) % 2 == 0: bulkhead(n, 3.3, 24. if side > 0 or y < 20 else 0.)
                else: n.tube([[0, .2, 4.35], [0, -.22, 4.30], [0, -.30, 4.18]], .06, 8, IRON, STEEL)
            if int(y / 6) % 3 == 1: box_(n, side * 8.72, y + 2.6, high + .15, .8, 1.5, .8); n.lathe([(0, .16), (.6, .16), (.6, .28), (.75, .28), (.9, 0)], 16, IRON, STEEL, (side * 8.7, y + 4.4, high + .15), .4)
        # (From one little door to the next a pipe on feet, low along the wall.)
        for a, b in (((-10.2, 0.6), (5.2, 12.), (17.2, 30.2), (35., 46.4)) if side > 0 else ((-10.2, 11.6), (17., 23.5), (26., 34.4), (38., 46.4))):
            x = side * (OUT + .98)
            for r, z, o in ((.10, .34, 0.), (.065, .60, .03)): pipe(n, [(side * OUT, a, z), (x + o, a, z), (x + o, b, z), (side * OUT, b, z)], r, OCHRE if r < .1 else HULLED)
            for y in np.arange(a + .9, b, 2.2): n.box((x, y, .20), (.34, .12, .5), .02, PALE, PLASTER, 1, .8); n.box((x, y, .47), (.10, .06, .3), .01, IRON, STEEL, 1)
            row(n, (x, a + .1), (x, b - .1), .24, .4, .8)
        row(n, (side * (OUT + .1), NEAR), (side * (OUT + .1), FAR), .55, .6, 9.); [stop(n, side * (OUT + .25), y, .5, 9.) for y in np.arange(-6., 44., 6.)]
        tower(n, side * 9.9, NEAR - .9, 2.0, 10.4, [((-np.pi / 2 + side * a) if a is not None else 0., z, .8, .85) for z in (1.35, 5.4, 7.8) for a in (0., .95)] + [((0. if side > 0 else np.pi) + .15 * side * -1, z, .8, .85) for z in (3.4, 6.6)]); tower(n, side * 9.75, FAR + .95, 1.5, 9.6, [(np.pi / 2, z, .75, .8) for z in (1.4, 5.4)] + [((0. if side > 0 else np.pi), 5.4, .75, .8)], .9)
    # Its far end beside the glass: walls, so that the rooms' backs don't show through it.
    with at(n, 0, FAR + .1, 0, RIGHT):
        for s in (-1, 1): printed(n, -1, 0., s * (X - .1) if s > 0 else -OUT, OUT if s > 0 else -(X - .1), -.3, HIGH, (), 0., .16, dusty=1.2); printed(n, -1, 0., s * BACK if s > 0 else -OUT, OUT if s > 0 else -BACK, HIGH, high, (), 0., .16)
    for s in (-1, 1):
        for y, way in ((FAR + .12, 1),): n.box((s * (X - .14), y - .06, HIGH / 2), (.22, .5, HIGH), .06, LIME, PLASTER, 3, .7, even=.3); n.box((s * (X + OUT - .1) / 2, y + .02, HIGH + .02), (OUT - X + .4, .34, .22), .05, LIME, PLASTER, 2, .7, even=.3)
        with at(n, s * 7.1, FAR + .1, 1.25, BACKW): n.box((0, -.12, .4), (1.5, .24, .9), .04, HULLED, HULL, 2, .4); [n.box((0, -.25, .12 + q * .14), (1.3, .03, .05), .01, IRON, STEEL, 1) for q in range(5)]
    row(n, (-OUT, FAR + .1), (OUT, FAR + .1), .5); q = np.linspace(-8., 8., 41); bank(n, np.stack([q, 0 * q + FAR + .24], 1)[::-1], .22 + .10 * np.sin(q * 1.3), .9, False, -.02)
    # The near end, seen from both sides, with the way out.
    n.zone = 0; low = [(-6.0, 1.3, 1.0, .9), (-4.1, 1.3, 1.0, .9), (4.1, 1.3, 1.0, .9), (6.0, 1.3, 1.0, .9)]; ups = [(-6.0, 5.3, 1.0, 1.0), (-4.1, 5.3, 1.0, 1.0), (4.1, 5.3, 1.0, 1.0), (6.0, 5.3, 1.0, 1.0)]
    for y, s, some in ((NEAR, 1, low + ups), (NEAR + .5, -1, [(-3.6, 1.2, 1.3, .8), (3.6, 1.2, 1.3, .8)] + [(m, 5.2, 1.1, 1.1) for m in (-5.6, -2.8, 0., 2.8, 5.6)])):
        with at(n, 0, y, 0, RIGHT): printed(n, s, 0., -9., 9., -.3 if s > 0 else 0, high, [(0., 0., 2.2, 1.6)] + [(-x, z, w, h) for x, z, w, h in some], .0, .14, foot=0. if s > 0 else .3, dusty=1.4 if s > 0 else 0.)
        for x, z, w, h in some:
            with at(n, x, y, z, HERE if s > 0 else BACKW): window(n, w, h, wide=.17, out=.10, deep=.24, bars="cross" if w < 1.2 else "three")
    with at(n, 0, NEAR, 0, HERE):
        for z, h, o in ((4.52, .20, .10), (high - .14, .36, .14)): n.box((0, 0, z + h / 2), (16.4, .14 + o * 2, h), .05, LIME, PLASTER, 2, .7, even=.3)
        n.box((0, -.03, 7.25), (6.0, .12, 1.25), .05, LIME, PLASTER, 2, .7, even=.25); [n.sheet(lambda u, v: (mix(-2.95, 2.95, u), -.095 + 0 * u, z + .155 * v), 40, 2, CREAM, GLAZED, rough=.15, uv=lambda u, v: (mix(-2.945, 2.945, u), .155 * v)) and face(n, way=(0, -1, 0)) for z in (6.66, 7.69)]
        with at(n, 0, -.06, 6.97): words(n, "FIRST LIGHT", .56)
        for x in (-2.6, 0, 2.6): n.tube([[x, 0, 8.20], [x, -.45, 8.25], [x, -.55, 8.10]], .018, 6, INK, PAINT); light(n, x, -.55, 8.03, 26. if x == 0 else 14., .08)
    n.box((0, NEAR + .52, 4.6), (2 * X - .7, .18, .22), .05, LIME, PLASTER, 2, .7, even=.3)
    f = lambda x: RISE * np.maximum(0, 1 - (x / (BACK * 1.10)) ** 2) ** .46
    n.sheet(lambda u, v: (mix(-1, 1, u) * BACK * 1.10, NEAR + .25 + 0 * u, TOP + v * f(mix(-1, 1, u) * BACK * 1.10)), 40, 2, "#e8f4f4", GLASS); [n.tube([[x, NEAR + .25, TOP], [x, NEAR + .25, TOP + float(f(np.array(x)))]], .08, 6, FRAME, PAINT, .4) for x in np.linspace(-6.4, 6.4, 7)]; cap(n, -OUT, OUT, NEAR - .05, NEAR + .55, high + .18, LIME * .9, PLASTER, 40, 3)
    for s in (-1, 1): row(n, (s * 1.45, NEAR + .25), (s * 9., NEAR + .25), .45)


def leafed(w, h):
    """The line all round a door that fills an arched opening."""
    q, z, _ = arched(w, h, 30); return np.concatenate([q, np.linspace(w / 2, -w / 2, 9)[1:]]), np.concatenate([z, np.zeros(8)])


def between(n, a, b, y, way, dye=LIME, m=60, k=8, mat=PLASTER):
    """What lies between two arches in a wall across: a, b: what `arched` gives."""
    (q0, z0, _), (q1, z1, _) = a, b; g = lambda u, c: np.interp(u, np.linspace(0, 1, len(c)), c); n.sheet(lambda u, v: (mix(g(u, q0), g(u, q1), v), y + 0 * u, mix(g(u, z0), g(u, z1), v)), m, k, dye, mat, rough=.7); face(n, way=(0, way, 0))


def wing(n, s, y):
    """Half of a round-topped door of blue steel, a round window in it: its inner edge at x 0, the rest to the side s."""
    top = lambda x: 1.55 + .95 * np.sqrt(np.maximum(0, 1 - (x / 1.06) ** 2)); r = .23; rim = np.array([0, .008, .02, .05, .08, .10])   # (Points on a grid, so that lamps leave no star round the window; those next to its edge go onto it.)
    xs = np.concatenate([rim, np.linspace(.13, .89, 30), 1.02 - rim[::-1]])
    q, z = np.meshgrid(xs, np.arange(len(rim) + 77 + len(rim)), indexing="ij"); t = top(q); k = np.clip((z - len(rim)) / 76., 0, 1); z = np.where(z < len(rim), rim[np.minimum(z, len(rim) - 1).astype(int)], np.where(z < len(rim) + 77, .13 + k * (t - .26), t - rim[::-1][np.clip(z - len(rim) - 77, 0, len(rim) - 1).astype(int)]))
    d = np.hypot(q - .5, z - 1.62); near = np.abs(d - r) < .016; q, z = np.where(near, .5 + (q - .5) * r / np.maximum(d, .01), q), np.where(near, 1.62 + (z - 1.62) * r / np.maximum(d, .01), z); i = np.arange(q.size).reshape(q.shape); keep = np.hypot((q[:-1, :-1] + q[1:, 1:]) / 2 - .5, (z[:-1, :-1] + z[1:, 1:]) / 2 - 1.62) > r; a, b, c, e = i[:-1, :-1][keep], i[1:, :-1][keep], i[:-1, 1:][keep], i[1:, 1:][keep]
    edge = lambda x, h: np.minimum(np.minimum(x, 1.02 - x), np.minimum(h, top(x) - h)); off = lambda x, h: .060 - .018 * smooth(.10, .08, edge(x, h)) * smooth(.008, .02, edge(x, h)) - .03 * smooth(.008, 0., edge(x, h)); h = .004; gx, gz = [np.clip(v, -1.2, 1.2) for v in ((off(q + h, z) - off(q - h, z)) / (2 * h), (off(q, z + h) - off(q, z - h)) / (2 * h))]
    for f in (-1, 1):
        n.add(np.stack([s * q, y + f * off(q, z), z], -1).reshape(-1, 3), np.stack([-s * gx, f + 0 * gx, -gz], -1).reshape(-1, 3), np.concatenate([np.stack([a, b, e], 1), np.stack([a, e, c], 1)])[:, ::(1 if s * f < 0 else -1)], BLUE, PAINT, .52, uv=np.stack([q, z], -1).reshape(-1, 2))
        hoop(n, (s * .5, y + f * .06, 1.62), r + .012, .028, IRON, STEEL, "y", 28, 7); [n.ball((s * .5 + np.cos(q) * (r + .055), y + f * .064, 1.62 + np.sin(q) * (r + .055)), .012, IRON, STEEL, 4) for q in np.linspace(0, TAU, 11)[:-1]]
        n.box((s * .5, y + f * .062, .22), (.86, .02, .26), .008, HULLED, HULL, 1, .4, even=.2); n.box((s * .52, y + f * .062, .86), (.80, .024, .075), .010, OCHRE, PAINT, 1, .4); n.tube([[s * .12, y + f * .06, .98], [s * .12, y + f * .12, 1.0], [s * .12, y + f * .12, 1.38], [s * .12, y + f * .06, 1.40]], .016, 7, HULLED, STEEL, .3)
    n.sheet(lambda u, v: (s * .5 + np.cos(u * TAU) * r * v, y + 0 * u, 1.62 + np.sin(u * TAU) * r * v), 26, 1, "#e8f4f4", GLASS); n.sheet(lambda u, v: (s * .5 + np.cos(u * TAU) * r, y + (v - .5) * .12, 1.62 + np.sin(u * TAU) * r), 28, 2, DARK, PAINT, shut=True); face(n, (s * .5, y, 1.62))
    n.sheet(lambda u, v: (0 * u + s * .004, y + (u - .5) * .12, v * 2.54), 3, 12, INK, PAINT, rough=.6); face(n, way=(-s, 0, 0))


def lock(n):
    """Two doors and a short round way between them."""
    n.zone = 0; w, h = 2.1, 1.5; a, b = LOCK, NEAR; mid = (0, (a + b) / 2, 1.2); far = 2 * h + np.pi * w
    n.sheet(lambda u, v: (mix(-w, w, u), mix(a - .04, b + .24, v), .016 + 0 * u), 16, 24, DARK, PAINT, rough=.6); face(n, way=(0, 0, 1))
    for x in np.arange(-w + .1, w, .10): n.box((x, (a + b) / 2, .012), (.012, b - a - .2, .03), .003, IRON, STEEL, 1, .5, even=.6)
    for q in np.arange(a + .2, b, .30): n.box((0, q, .014), (2 * w - .1, .012, .022), .003, IRON, STEEL, 1, .5, even=.6)
    line = lambda u: np.interp(u * far, [0, h, h + np.pi * w, far], [0, 1, 2, 3])
    def tun(k): return lambda u, v: (np.where(line(u) < 1, -w * k, np.where(line(u) > 2, w * k, -w * k * np.cos(np.clip(line(u) - 1, 0, 1) * np.pi))), mix(a, b, v), np.where(line(u) < 1, h * line(u), np.where(line(u) > 2, h * (3 - line(u)), h + w * k * np.sin(np.clip(line(u) - 1, 0, 1) * np.pi))))
    n.sheet(tun(1.10), 90, 26, RED, PRINT, rough=.85, uv=lambda u, v: (mix(a, b, v), u * far)); outward(n, mid); n.sheet(tun(1.), 80, 24, LIME, PLASTER, rough=.7); face(n, mid)
    for y in (a + .02, (a + b) / 2, b - .25):   # Ribs of steel round it, inside and out.
        for k, r in ((.985, .045), (1.115, .07)): q = np.linspace(0, 1, 50); x, _, z = tun(k)(q, 0 * q); n.tube(np.stack([x, np.full(50, y), z], -1), r, 7, FRAME if k < 1 else LIME, PAINT if k < 1 else PLASTER, .4)
    way = arched(2.0, 1.55, 30); out = arched(2 * w * 1.10, h, 30, 1.)
    between(n, out, way, a - .02, -1); between(n, out, way, b - .3, -1); between(n, out, way, a + .3, 1)
    with at(n, 0, a - .02, 0): reveal(n, arched(2.0, 1.55, 44), .26, .10, .05, BLUE, PAINT, .4); q, z, o = arched(2.62, 1.55, 60); l = np.concatenate([[0], np.cumsum(np.hypot(np.diff(q), np.diff(z)))]); g = lambda u, c: np.interp(u * l[-1], l, c); n.sheet(lambda u, v: (g(u, q) + g(u, o[:, 0]) * .155 * v, -.03 + 0 * u, g(u, z) + g(u, o[:, 1]) * .155 * v), 120, 2, CREAM, GLAZED, rough=.15, uv=lambda u, v: (u * round(l[-1] / .31) * .31, .155 * v)); face(n, way=(0, -1, 0)); n.box((0, -.55, .02), (3.1, 1.3, .16), .05, LIME * .85, PLASTER, 2, .75, even=.25); n.box((0, -.55, .105), (2.0, .8, .02), .005, IRON, STEEL, 1, .5, even=.3)
    light(n, 0, a - .42, 3.02, 90., .13, 12.); n.tube([[0, a, 3.2], [0, a - .42, 3.18]], .03, 6, IRON, STEEL); [light(n, 0, q, h + w - .12, 34., .12) for q in (a + 1.1, b - 1.2)]
    for y0, y1, w_, dye in ((b - .32, b + .17, 1.94, LIME), (b + .33, b + .52, 1.94, LIME), (b + .15, b + .35, 2.10, INK), (a - .03, a + .07, 1.96, LIME), (a + .21, a + .32, 1.96, LIME), (a + .05, a + .23, 2.10, INK)): q, z, _ = arched(w_, 1.55, 30); n.sheet(lambda u, v: (np.interp(u, np.linspace(0, 1, len(q)), q), mix(y0, y1, v), np.interp(u, np.linspace(0, 1, len(z)), z)), 60, 5, dye, rough=.7); face(n, mid)   # (The sides of both openings, and the dark slit out of which the wings come.)
    for y, to in ((b + .165, 1), (b + .335, -1), (a + .065, 1), (a + .215, -1)): between(n, arched(1.92, 1.55, 30), arched(2.16, 1.55, 30), y, to, INK, 60, 2, PAINT)
    with at(n, 0, b + .5, 0, BACKW): reveal(n, arched(2.0, 1.55, 44), .28, .10, .06)
    # A bench, lockers and air on one side, tanks and hoses on the other.
    with at(n, w - .42, (a + b) / 2, 0, LEFT):
        for k in range(4): x = -1.35 + k * .9; n.box((x, 0, 1.0), (.84, .46, 1.9), .03, HULLED if k != 2 else OCHRE, HULL if k != 2 else PAINT, 2, .4, even=.4); [n.box((x, -.235, 1.5 + q * .07), (.4, .012, .025), .004, DARK, PAINT, 1) for q in range(4)]; n.tube([[x + .3, -.23, .95], [x + .3, -.27, .97], [x + .3, -.27, 1.12], [x + .3, -.23, 1.14]], .012, 5, IRON, STEEL)
        block(n, -1.8, 1.8, -.25, .3, 2.)
    with at(n, -w + .32, (a + b) / 2, 0, RIGHT):
        for k in range(5): x = -1.5 + k * .34; n.lathe([(.12, 0), (.12, .10), (.16, .14), (1.05, .14), (1.16, .09), (1.20, .035), (1.30, .035), (1.31, 0)], 18, OCHRE if k % 2 else BLUE, PAINT, (x, 0, 0), .35, evened=14); n.tube([[x, 0, 1.28], [x + .04, .05, 1.5], [x + .1, .10, 1.62]], .012, 5, IRON, STEEL)
        n.box((-.82, 0, .06), (1.9, .36, .12), .02, IRON, STEEL, 1); n.tube([[-1.7, -.16, .8], [.05, -.16, .8]], .018, 6, IRON, STEEL); n.box((1.05, .0, .45), (1.5, .40, .07), .02, BAMBOO, WOODEN, 2, .5, even=.4); [n.box((1.05 + s * .6, 0, .22), (.06, .34, .44), .01, IRON, STEEL, 1) for s in (-1, 1)]; [n.lathe([(0, 0), (0, .10), (.02, .13), (.10, .12), (.13, .09), (.14, 0)], 16, CREAM, PAINT, (1.05 + q, 0, .49), .3) for q in (-.4, .35)]; n.lathe([(0, 0), (.02, .13), (.12, .16), (.24, .13), (.29, .05), (.295, 0)], 22, CREAM, PAINT, (1.05, 0, .49), .25); [n.sheet(lambda u, v: (1.05 + q + np.sin((u - .5) * 2.1) * k, -np.cos((u - .5) * 2.1) * k, .49 + h * mix(.34, .76, v)), 14, 6, DARK, PAINT, rough=.06) and face(n, way=(0, -1, 0)) for q, k, h in ((0., .162, .29), (-.4, .128, .14), (.35, .128, .14))]; block(n, -1.75, .1, -.18, .3, 1.3, .22); block(n, .3, 1.8, -.2, .3, .6, .24)
        n.box((1.05, .22, 1.45), (.7, .06, .45), .02, DARK, PAINT, 1); [n.box((1.05 + q * .2, .185, 1.47), (.14, .02, .2), .004, lin(c), GLOW, 1, glow=np.array(gl)) for q, c, gl in ((-1, "#ffd9a0", (.9, .5, .2)), (0, "#bff0d0", (.2, .8, .4)), (1, "#ffd9a0", (.9, .5, .2)))]
    for s in (-1, 1): row(n, (s * w * 1.08, a), (s * w * 1.08, b), .30, .4, 4.); row(n, (s * 1.42, a + .1), (s * 2.3, a + .1), .40, .3, 4.); w_ = np.linspace(a, b - .2, 12); bank(n, np.stack([np.full(12, s * w * 1.10), w_ if s > 0 else w_[::-1]], 1), .34, 1.0, False, -.02)
    for k, y in enumerate((a + .14, NEAR + .25)):   # The doors: two wings each, which draw aside into the wall.
        for s in (-1, 1): n.zone = 3 + 2 * k + (s > 0); wing(n, s, y)
    n.zone = 0


# --- The landing place and the ways ----------------------------------------------------------------------------------------------------------------------
def lander(n, x, y):
    """His own small ship: a round hull on four legs, a stair let down."""
    with at(n, x, y, .03):
        n.lathe([(1.62, 0), (1.62, 1.2), (1.72, 1.9), (2.0, 2.3), (2.35, 2.55), (3.0, 2.72), (3.4, 2.74), (4.2, 2.64), (5.0, 2.34), (5.8, 1.82), (6.4, 1.28), (6.8, .84), (6.86, .80)], 72, HULLED, HULL, rough=.32, evened=60); n.lathe([(1.60, 0), (1.60, 1.4), (1.66, 1.92), (1.93, 2.31)], 60, DARK, PAINT, rough=.7, evened=10); n.lathe([(2.92, 2.70), (2.94, 2.76), (3.20, 2.78), (3.22, 2.72)], 72, OCHRE, PAINT, rough=.4); n.lathe([(6.84, .82), (6.86, .90), (7.0, .90), (7.05, .80), (7.25, .5), (7.32, .2), (7.33, 0)], 40, IRON, STEEL, rough=.35, evened=14)
        for a in np.linspace(0, TAU, 13)[:-1] + .13: n.tube([[np.cos(a) * r, np.sin(a) * r, z] for z, r in ((3.35, 2.76), (4.2, 2.66), (5.0, 2.36), (5.8, 1.84), (6.4, 1.30), (6.8, .86))], .022, 5, HULLED * .9, HULL, .3)
        a0 = 1.35
        for k in range(8):
            a = k * TAU / 8 + a0 + TAU / 16
            with at(n, np.cos(a) * 2.445, np.sin(a) * 2.445, 4.72, a + np.pi, 1., -.36), at(n, turn=-np.pi / 2):   # (They lean as the hull does.)
                hoop(n, (0, -.035, 0), .30, .055, IRON, STEEL, "y", 40, 8); hoop(n, (0, -.03, 0), .385, .03, HULLED * .8, HULL, "y", 40, 6); [n.ball((np.cos(q) * .335, -.09, np.sin(q) * .335), .015, FRAME, STEEL, 4) for q in np.linspace(0, TAU, 13)[:-1]]
                n.sheet(lambda u, v: (np.cos(u * TAU) * .29 * v, -.035 + 0 * u, np.sin(u * TAU) * .29 * v), 32, 3, (.3 + .02 * k, 1., 0.), ROOM, uv=lambda u, v: (np.cos(u * TAU) * .29 * v, .9 + np.sin(u * TAU) * .29 * v), shut=True); face(n, way=(0, -1, 0))
        for k in range(4):   # legs, each with a foot, a strut and a shock absorber; small thrusters over them
            a = k * TAU / 4 + .6
            with at(n, 0, 0, 0, a + np.pi / 2):
                n.tube([[0, -2.35, 2.55], [0, -3.55, .30]], .13, 12, HULLED, HULL, .35); n.tube([[0, -2.9, 1.52], [0, -3.62, .17]], .085, 10, IRON, STEEL, .25); [n.tube([[s * .75, -1.75, 1.95], [0, -3.35, .62]], .055, 8, IRON, STEEL, .35) for s in (-1, 1)]; n.lathe([(0, 0), (0, .56), (.05, .58), (.10, .50), (.16, .20), (.26, .14), (.30, 0)], 26, IRON, STEEL, (0, -3.65, .0), .45); pipe(n, [(.16, -2.5, 2.3), (.16, -3.1, 1.1)], .02, INK, 9., PAINT); stop(n, 0, -3.5, .5, 2.)
                n.box((0, -2.80, 3.75), (.62, .26, .46), .08, DARK, PAINT, 3, .5); [n.lathe([(0, .05), (.12, .10), (.13, .09), (.02, .03)], 12, IRON, STEEL, (s * .16, -2.92, 3.40), .4) for s in (-1, 1)]
        for a in (0.9, 2.99, 5.09): x_, y_ = np.cos(a) * .82, np.sin(a) * .82; n.lathe([(1.64, .16), (1.5, .20), (1.22, .36), (.86, .50), (.84, .48), (1.2, .33), (1.5, .16)], 26, IRON, STEEL, (x_, y_, 0), .4, evened=16); n.ball((x_, y_, 1.42), .16, INK, PAINT, 6)
        with at(n, 0, 0, 0, a0 + np.pi / 2):   # The hatch and its stair, on the side that looks to the colony.
            n.box((0, -2.66, 3.62), (1.36, .30, 2.16), .12, IRON, STEEL, 4, .4, even=.3); n.box((0, -2.80, 3.62), (1.14, .10, 1.94), .10, INK, PAINT, 4, .45, even=.3); n.sheet(lambda u, v: ((u - .5) * .92, -2.862 + 0 * u, mix(2.72, 4.50, v)), 8, 14, (.30, 1., 0.), ROOM, uv=lambda u, v: ((u - .5) * .92, v * 1.78)); face(n, way=(0, -1, 0))
            n.box((.92, -2.78, 3.6), (.26, .10, .40), .03, DARK, PAINT, 2); n.box((.92, -2.835, 3.66), (.14, .02, .12), .004, "#bff0d0", GLOW, 1, glow=np.array([.3, .9, .5])); n.box((0, -3.05, 2.44), (1.2, .62, .06), .015, IRON, STEEL, 1, .5, even=.3)
            for k in range(9): n.box((0, -3.42 - k * .245, 2.44 - (k + 1) * .245), (1.0, .27, .035), .008, IRON, STEEL, 1, .45, even=.4); n.box((0, -3.55 - k * .245, 2.455 - (k + 1) * .245), (1.0, .03, .03), .006, OCHRE, PAINT, 1)
            for s in (-1, 1): n.tube([[s * .53, -3.25, 2.40], [s * .53, -5.62, .05]], .05, 6, HULLED, HULL, .4); n.tube([[s * .53, -2.8, 3.42], [s * .53, -3.35, 3.40], [s * .53, -5.60, 1.02], [s * .53, -5.66, .10]], .026, 8, OCHRE, PAINT, .4); [n.tube([[s * .53, q, 5.65 + q + .02], [s * .53, q, 6.72 + q]], .018, 6, OCHRE, PAINT, .4) for q in (-3.4, -4.1, -4.8, -5.4)]
            row(n, (0, -2.5), (0, -5.35), .5); light(n, 0, -2.98, 4.86, 60., .09)
        n.tube([[.9, .3, 6.2], [1.1, .35, 8.6]], .018, 6, FRAME, PAINT); n.tube([[-.7, .8, 6.3], [-.7, .8, 7.4]], .03, 6, IRON, STEEL); n.sheet(lambda u, v: (-.7 + np.cos(u * TAU) * .36 * v, .8 - .10 - .10 * v * v, 7.45 + np.sin(u * TAU) * .36 * v), 24, 4, CREAM, PAINT, shut=True); face(n, way=(0, -1, 0)); stop(n, 0, 0, 2.3, 7.)


def pad(n):
    x, y = PAD; n.zone = 0; r = 8.2; dye = lin("#8b7466")
    for k in range(3):   # slabs in three rings, printed and joined
        r0, r1 = (.0, 2.9, 5.6)[k], (2.86, 5.56, 7.55)[k]; many = (1, 10, 16)[k]
        for q in range(many): a0, a1 = q * TAU / many + k * .2, (q + 1) * TAU / many + k * .2; g = .02 / max(r1, 1.) if many > 1 else 0; tone = dye * n.r.uniform(.84, 1.12); n.sheet(lambda u, v: (x + np.cos(mix(a0 + g, a1 - g, u)) * mix(r0, r1, v), y + np.sin(mix(a0 + g, a1 - g, u)) * mix(r0, r1, v), .034 + 0 * u), 64 if many == 1 else 14, 12, lambda u, v: tuple(c * (1 - .55 * np.exp(-(mix(r0, r1, v) / 2.2) ** 2)) * (1 - .25 * np.exp(-((mix(r0, r1, v) - 3.4) / .9) ** 2)) for c in tone), PLASTER, rough=.8, shut=many == 1); face(n, way=(0, 0, 1))
    n.lathe([(-.12, 8.32), (.02, 8.26), (.06, 8.18), (.06, 7.72), (.04, 7.58), (.0, 7.55)], 96, HULLED * .85, HULL, (x, y, 0), .5); n.sheet(lambda u, v: (x + np.cos(u * TAU) * 7.6 * v, y + np.sin(u * TAU) * 7.6 * v, .010 + 0 * u), 40, 4, INK * .5, CLAY, shut=True); face(n, way=(0, 0, 1))
    n.sheet(lambda u, v: (x + np.cos(u * TAU) * mix(6.35, 6.62, v), y + np.sin(u * TAU) * mix(6.35, 6.62, v), .040 + 0 * u), 120, 1, CREAM * .8, PAINT, rough=.8, shut=True); face(n, way=(0, 0, 1))
    for q in range(16): a = q * TAU / 16 + .05; n.sheet(lambda u, v: (x + np.cos(a + (u - .5) * .20) * mix(6.85, 7.3, v), y + np.sin(a + (u - .5) * .20) * mix(6.85, 7.3, v), .041 + 0 * u), 6, 1, OCHRE * .9, PAINT, rough=.8); face(n, way=(0, 0, 1))
    for a in np.linspace(0, TAU, 13)[:-1]: q = (x + np.cos(a) * 7.95, y + np.sin(a) * 7.95, .05); n.lathe([(0, .17), (.05, .17), (.10, .12), (.10, 0)], 16, DARK, PAINT, q, .5); n.ball((q[0], q[1], .15), .085, CREAM, GLOW, 7, glow=WARM * 8, k=(1, 1, .8))
    w = np.linspace(0, TAU, 81)[:-1]; bank(n, np.stack([np.cos(w), np.sin(w)], 1) * 8.34 + [x, y], .10 + .04 * np.sin(w * 5), .8, foot=-.02, deep=.05); lander(n, x, y)


def way(n, path, wide=1.7):
    """Slabs of printed stone laid in the sand, one after the other, a few sunk."""
    g = n.r; path = np.array(path, float); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); s = .3
    while s < l[-1] - .2:
        p = np.array([np.interp(s, l, path[:, k]) for k in (0, 1)]); q = np.array([np.interp(min(s + .3, l[-1]), l, path[:, k]) for k in (0, 1)]); d = unit(q - p); t = np.arctan2(d[1], d[0]) - np.pi / 2
        for o in (-.44, .44):
            if g.uniform() < .10: continue
            c = p + np.array([d[1], -d[0]]) * o * wide / 1.7 * 1.0 + g.normal(0, .025, 2); n.box((c[0], c[1], z_(*c) + g.uniform(-.022, .012)), (.80 * wide / 1.7, .56, .07), .02, lin("#a98a72") * g.uniform(.8, 1.1), PLASTER, 2, .8, turn=t + g.normal(0, .04))
        s += .64


def post(n, x, y, power=34., high=2.5):
    z = z_(x, y)
    with at(n, x, y, z): n.lathe([(-.1, .20), (.10, .18), (.14, .09), (.16, .055)], 16, PALE, PLASTER, rough=.8); n.tube([[0, 0, .1], [0, 0, high], [-.10, 0, high + .16], [-.42, 0, high + .20]], [.045, .04, .035, .03], 8, IRON, STEEL, .4); light(n, -.44, 0, high + .10, power, .10); n.box((0, 0, .95), (.12, .10, .22), .02, OCHRE, PAINT, 1, .4); stop(n, 0, 0, .14, 2.6)


def field(n):
    """The free ground: canes with small flags at its edge, a cord between them."""
    x0, x1, y0, y1 = FIELD; line = [(x0, y) for y in np.arange(y0, y1 + .1, 9.67)] + [(x, y1) for x in np.arange(x0 + 10, x1 + .1, 10.)] + [(x1, y) for y in np.arange(y1 - 9.67, y0 - .1, -9.67)] + [(x, y0) for x in np.arange(x1 - 10, x0 + 1, -10.)]
    for k, (x, y) in enumerate(line):
        n.zone = 1; z = z_(x, y); n.tube([[x, y, z - .05], [x, y, z + 1.05]], .028, 7, BAMBOO, WOODEN, .5)
        for f in (0, 1): n.sheet(lambda u, v: (x + .42 * u, y + .05 * np.sin(u * 7) + .004 * f, z + 1.02 - .28 * v - .05 * u), 10, 5, OCHRE, CLOTH, rough=.8, sway=lambda u, v: u * .5); face(n, way=(0, -1 + 2 * f, 0))
        b = line[(k + 1) % len(line)]; q = np.linspace(0, 1, 15); zb = z_(*b)
        if not (abs(x - x0) < .1 and abs(b[0] - x0) < .1): n.tube(np.stack([mix(x, b[0], q), mix(y, b[1], q), mix(z, zb, q) + .62 - .5 * q * (1 - q)], -1), .008, 4, CREAM, PAINT)


def yard(n):
    """Where things from the ship are kept until somebody needs them; and what stands about by the walls."""
    n.zone = 0; Z = z_
    container(n, 27.4, -36.6, .06, BLUE); container(n, 24.3, -36.9, .02, OCHRE, True); container(n, 30.8, -33.5, 1.45, RED * 1.05); container(n, 27.5, -36.5, .10, lin("#b9b4a6"), z=2.60 + Z(27.4, -36.6))
    for k, (x, y, d) in enumerate(((21.2, -35.2, BLUE), (20.55, -35.5, BLUE), (20.9, -34.55, OCHRE), (20.2, -34.8, BLUE), (19.6, -35.3, RED))): drum(n, x, y, Z(x, y), d); stop(n, x, y, .32, .9)
    drum(n, 19.2, -33.8, Z(19.2, -33.8), OCHRE, 1.1); stop(n, 19.2, -33.8, .42, .6)
    for x, y, t in ((21.7, -29.5, .3), (22.9, -29.0, 1.2)): reel(n, x, y, Z(x, y), t, OCHRE if t < 1 else INK); stop(n, x, y, .55, 1.)
    for j in range(3):   # sacks on a pallet
        for i in range(3 - (j == 2)): [sack(n, 26.6 + i * .86 - .8, -28.8 + q * .52, Z(26.6, -28.8) + .16 + j * .19, 1., (j % 2) * .06 + n.r.normal(0, .04), lies=True) for q in (-.5, .5)]
    n.box((26.6, -28.8, Z(26.6, -28.8) + .13), (2.7, 1.2, .03), .006, WOOD, WOODEN, 1, .8, even=.4); [n.box((26.6 + q, -28.8, Z(26.6, -28.8) + .06), (.10, 1.2, .12), .01, WOOD * .8, WOODEN, 1) for q in (-1.2, 0, 1.2)]; block(n, 25.3, 27.9, -29.4, -28.2, .8, .35)
    low = Z(17.5, -29.2); [n.box((x, -29.4 + (x - 15.6) * .053 + .30, low + .05), (.14, 1.1, .16), .012, WOOD * .8, WOODEN, 1, .8, even=.3) for x in (16.3, 18.7)]   # (Pipes, on two beams.)
    for k in range(5): q = k if k < 3 else k - 3 + .5; n.tube([[15.6, -29.4 + q * .24 + .06, low + .24 + (k > 2) * .19], [19.4, -29.2 + q * .24 + .06, low + .24 + (k > 2) * .19]], .11, 14, HULLED, HULL, .4)
    row(n, (15.7, -29.1), (19.3, -28.9), .4, .5, .5)
    for k, (x, y, w, d, h, t) in enumerate(((23.0, -33.0, 1.1, .8, .7, .2), (22.6, -32.0, .8, .6, .5, -.3), (23.05, -33.0, .8, .6, .45, .3), (29., -29.6, 1.2, .9, .8, .1))): crate(n, (x, y, Z(x, y) + (.71 if k == 2 else 0)), (w, d, h), t, ("lid",)); k == 2 or stop(n, x, y, .62, 1.)
    with at(n, 25.0, -31.4, Z(25., -31.4), .3):   # a bench for work, out in the open
        n.box((0, 0, .88), (2.2, .8, .06), .015, WOOD, WOODEN, 1, .7, even=.4); [n.box((s * .95, t * .3, .43), (.08, .08, .86), .01, WOOD * .8, WOODEN, 1) for s in (-1, 1) for t in (-1, 1)]; n.box((0, 0, .30), (2.0, .6, .03), .01, WOOD * .9, WOODEN, 1); n.box((-.7, .05, 1.02), (.34, .24, .2), .02, OCHRE, PAINT, 1); n.tube([[-.8, .05, 1.16], [-.78, .05, 1.2], [-.62, .05, 1.2], [-.6, .05, 1.16]], .012, 5, IRON, STEEL); n.tube([[.1, -.2, .93], [.7, .05, .93]], .02, 6, IRON, STEEL); n.tube([[.0, .15, .93], [.45, .22, .93]], .015, 6, OCHRE, PAINT); n.box((.8, .1, .99), (.22, .22, .16), .02, DARK, PAINT, 1); coil(n, .15, 0, .32, .22, 4, INK); block(n, -1.1, 1.1, -.4, .4, 1., .3)
    heap(n, 49.6, 31., 2.6, 1.75); heap(n, 52.4, 27.8, 1.9, 1.25, 2.); heap(n, 48.4, 26.4, 1.2, .75, 4.)
    # A stand for flags before the door, a case for what is planted next, pots of the first seedlings behind glass.
    for k, (x, y, z, t) in enumerate(((3.6, -14.3, 0, .1), (4.4, -14.2, 0, -.1), (3.95, -14.25, .31, .05), (5.3, -14.5, 0, .4))): crate(n, (x, y, z), (.7, .5, .3), t, ("lid",)); stop(n, x, y, .45, .5)
    with at(n, -4.6, -15.4, z_(-4.6, -15.4)):
        n.lathe([(-.1, .42), (.14, .38), (.20, .12), (.22, .07)], 24, PALE, PLASTER, rough=.8); n.tube([[0, 0, .1], [0, 0, 7.2]], [.06, .035], 9, FRAME, PAINT, .35); n.ball((0, 0, 7.26), .08, OCHRE, PAINT, 8, .3); stop(n, 0, 0, .3, 3.); hue = lambda u, v: tuple(np.where(v < .34, a, np.where(v < .66, b, c)) for a, b, c in zip(BLUE, CREAM, RED * 1.1))
        for f in (0, 1): n.sheet(lambda u, v: (.05 + 2.3 * u, .16 * np.sin(u * 8 + v) * u + .006 * f, 7.05 - 1.35 * v - .10 * u * u), 40, 16, hue, CLOTH, rough=.85, sway=lambda u, v: u * .9); face(n, way=(0, -1 + 2 * f, 0))
    # On the left side: water and air in tanks, and rows of panels that take the sun.
    for k, y in enumerate((24.4, 27.4, 30.4)): tank(n, -12.6, y, 1.2, 3.2 + .4 * (k == 1)); pipe(n, [(-11.5, y, .55), (-10.2, y, .55), (-9.2, y, .55)], .08)
    for k, x in enumerate((-17.5, -23.5, -29.5)): [solar(n, x, y, 11.7) for y in (-6., 8.)]
    box_(n, -14.2, 15.6, z_(-14.2, 15.6) - .05, 1.8, 1.1, 1.9, .05); [n.box((-14.2 + q * .4, 15.03, 1.2), (.3, .02, .5), .01, DARK, PAINT, 1) for q in (-1, 0, 1)]; block(n, -15.1, -13.3, 15., 16.2, 2., .4); mast(n, -15.2, -17.4)
    pipe(n, [(-14.2, 15., .22), (-13.0, 14., .12), (-10.8, 13.2, .12), (-9.2, 13.2, .3)], .05, INK, 9., PAINT)
    # On the right, by the wall.
    for y, k in ((3.2, 0), (15.6, 1), (33.2, 2)):
        for q in range(2 + k % 2): crate(n, (11.0 + .1 * q, y - .5 + q * .95, z_(11., y)), (.8, .8, .55), .1 * q, ("lid",)); stop(n, 11.0, y - .5 + q * .95, .5, .7)
    drum(n, 11.1, 16.9, z_(11.1, 16.9), BLUE); stop(n, 11.1, 16.9, .32, .9)


def hut(n, x, y, r, seed=0):
    """A round house of the first years, printed in one go; its door looks to the town."""
    a = np.arctan2(-14. - y, 11. - x); z = z_(x, y) - .05; g = np.random.default_rng(seed + 3); b = lambda q: r * np.maximum(1e-4, 1 - (np.clip(q, 0, r * .8599) / (r * .86)) ** 2.3) ** .5; top = r * .78; eyes = [(da * r, 1.35, .84, .001) for da in (-1.25, -.65, .65, 1.25, 2.3, -2.3)]
    with at(n, x, y, z, a):
        printed(n, -1, 0., -np.pi * r, np.pi * r, -.3, top, [(0., 0., 1.5, 1.5)] + [(m, f, w * 1.02, h) for m, f, w, h in eyes], 0., .20, dye=RED * g.uniform(.85, 1.1), dusty=1.8, bend=b)
        for m, f, w, h in eyes:
            da = m / r; rz = float(b(np.array(f)))
            with at(n, np.cos(da) * rz * .985, np.sin(da) * rz * .985, f - .46, da + np.pi / 2): porthole(n, .46, FRAME)
        rt = float(b(np.array(top))); n.lathe([(top - .1, rt + .02), (top - .05, rt + .16), (top + .10, rt + .16), (top + .16, rt), (top + .16, rt * .9), (top + .45, rt * .62), (top + .62, rt * .2), (top + .64, 0)], 40, LIME, PLASTER, rough=.7, evened=24); n.lathe([(top + .5, .3), (top + 1.2, .3), (top + 1.25, .42), (top + 1.4, .42), (top + 1.6, 0)], 18, IRON, STEEL, rough=.4)
        for k in range(3): da = 1.75 + k * .1; pipe(n, [(np.cos(da) * float(b(np.array(q))) * 1.01 + np.cos(da) * .1, np.sin(da) * float(b(np.array(q))) * 1.01 + np.sin(da) * .1, q) for q in np.linspace(.0, top, 9)], .05, HULLED, 1.6) if k != 1 else None
        with at(n, r * .985, 0, 0, np.pi / 2):   # Its own small lock, sticking out.
            n.sheet(lambda u, v: (np.cos(u * np.pi) * 1.25, mix(-1.7, .8, v), 1.35 + np.sin(u * np.pi) * 1.25), 40, 14, RED, PRINT, rough=.85, uv=lambda u, v: (v * 2.5, u * 3.9)); outward(n, (0, 0, 1.2)); [(n.sheet(lambda u, v: (s * 1.25 + 0 * u, mix(-1.7, .8, u), mix(-.2, 1.35, v)), 14, 12, RED, PRINT, rough=.85, uv=lambda u, v: (u * 2.5, v)), outward(n, (0, 0, .8))) for s in (-1, 1)]
            between(n, arched(2.5, 1.35, 30, 1.), arched(1.2, 1.35, 30), -1.7, -1)
            with at(n, 0, -1.7, 0): reveal(n, arched(1.2, 1.35, 30), .17, .09, .35, BLUE, PAINT, .4); q, zz = leafed(1.2, 1.35); n.sheet(lambda u, v: (np.interp(u, np.linspace(0, 1, len(q)), q) * v, .2 + 0 * u, .9 + (np.interp(u, np.linspace(0, 1, len(zz)), zz) - .9) * v), 40, 10, pick(n, BLUE, OCHRE), PAINT, rough=.4); face(n, way=(0, -1, 0)); hoop(n, (0, .18, 1.35), .20, .03, IRON, STEEL, "y", 22, 6); n.sheet(lambda u, v: (np.cos(u * TAU) * .19 * v, .19 + 0 * u, 1.35 + np.sin(u * TAU) * .19 * v), 22, 2, (.5, 1., 0), ROOM, uv=lambda u, v: (np.cos(u * TAU) * .19 * v, .5 + np.sin(u * TAU) * .19 * v), shut=True); face(n, way=(0, -1, 0)); hoop(n, (.4, .12, 1.0), .08, .014, IRON, STEEL, "y", 14, 5); n.box((0, -.5, .06), (1.9, 1.0, .16), .04, LIME * .85, PLASTER, 2, .75, even=.3)
            light(n, 0, -2.0, 2.72, 40., .10); n.tube([[0, -1.7, 2.82], [0, -2.0, 2.80]], .02, 5, IRON, STEEL)
            [row(n, (s * 1.2, -1.6), (s * 1.2, .5), .3, .4) for s in (-1, 1)]; stop(n, 0, -1.4, .9)
        w = np.linspace(.36, TAU - .36, 44); bank(n, np.stack([np.cos(w), np.sin(w)], 1) * r * 1.0, .45 + .2 * np.sin(w * 3 + seed), 1.5, False, -.02); stop(n, 0, 0, r + .05, r)
    for k in range(3): da = a + (-1.) ** k * (.55 + .2 * k); q = (x + np.cos(da) * (r + 1.3), y + np.sin(da) * (r + 1.3)); [lambda: drum(n, *q, z_(*q), pick(n, BLUE, OCHRE)), lambda: box_(n, *q, z_(*q) - .03, 1.1, .7, .9, da), lambda: crate(n, (*q, z_(*q)), (.9, .7, .5), da, ("lid",))][(k + seed) % 3](); stop(n, *q, .6, 1.)


def rocket(n, x, y, high=40., turn=0.):
    """One of the ships that brought them: steel, dark tiles on the side that met the air, standing on its legs; a tower with a lift beside it."""
    r = high * .10; k = high / 40.; z0 = 2.6 * k; body = [(z0, 0), (z0, r * .96), (z0 + .3, r), (high * .66, r), (high * .74, r * .985), (high * .81, r * .91), (high * .87, r * .77), (high * .92, r * .58), (high * .96, r * .36), (high * .985, r * .18), (high, .03), (high + .01, 0)]
    with at(n, x, y, z_(x, y), turn):
        prof = lambda z: np.interp(z, [b[0] for b in body[2:]], [b[1] for b in body[2:]]); hue = lambda u, v: tuple(np.where(np.abs(((u + .25) % 1.) - .5) < .235, a, b) for a, b in zip(DARK * .8, HULLED * .95)); m = 90; zs = np.concatenate([np.linspace(z0, high * .6, 40), np.linspace(high * .6, high, 50)[1:]])
        n.sheet(lambda u, v: (np.cos(u * TAU) * prof(np.interp(v, np.linspace(0, 1, len(zs)), zs)), np.sin(u * TAU) * prof(np.interp(v, np.linspace(0, 1, len(zs)), zs)), np.interp(v, np.linspace(0, 1, len(zs)), zs)), m, len(zs) - 1, hue, HULL, rough=.30, shut=True, uv=lambda u, v: (u * TAU * r, np.interp(v, np.linspace(0, 1, len(zs)), zs))); outward(n, (0, 0, high * .4)); n.lathe([(z0 + .02, 0), (z0, r * .98)], 60, DARK, PAINT, rough=.7)
        for h in (.12, .36, .60): n.lathe([(high * h, r), (high * h + .04, r * 1.018), (high * h + .5, r * 1.018), (high * h + .54, r)], 70, IRON, STEEL, rough=.4)
        for a, q in [(a, .52) for a in np.linspace(0, TAU, 7)[:-1]] + [(0, 0)]: px, py = np.cos(a) * r * q, np.sin(a) * r * q; n.lathe([(z0, .3 * k), (z0 - .5 * k, .4 * k), (z0 - 1.1 * k, .75 * k), (z0 - 1.7 * k, .92 * k), (z0 - 1.68 * k, .88 * k), (z0 - 1.0 * k, .68 * k), (z0 - .3 * k, .2 * k)], 26, IRON, STEEL, (px, py, 0), .35, evened=14)
        for a in np.linspace(0, TAU, 5)[:-1] + np.pi / 4:   # legs
            with at(n, 0, 0, 0, a + np.pi / 2): n.tube([[0, -r * .98, high * .17], [0, -r * 1.75, .5 * k]], .30 * k, 12, HULLED, HULL, .35); [n.tube([[s * r * .4, -r * .90, z0 + .3], [0, -r * 1.62, 1.1 * k]], .16 * k, 9, IRON, STEEL, .35) for s in (-1, 1)]; n.box((0, -r * 1.02, high * .19), (1.0 * k, .8 * k, 3.0 * k), .15 * k, HULLED, HULL, 2, .4, even=.8); n.lathe([(0, 0), (0, 1.25 * k), (.10 * k, 1.28 * k), (.22 * k, 1.0 * k), (.36 * k, .4 * k), (.6 * k, .3 * k), (.62 * k, 0)], 30, IRON, STEEL, (0, -r * 1.80, 0), .45); stop(n, 0, -r * 1.75, 1.3 * k, 4.)
        for s in (-1, 1):   # fins at its sides, high and low
            for z1, z2, out in ((high * .11, high * .25, .62), (high * .75, high * .85, .46)): p0 = float(prof(np.array(z1))) * .97; p1 = float(prof(np.array(z2))) * .97; [(n.sheet(lambda u, v: (s * mix(mix(p0, p1, v), mix(p0 + r * out, p1 + r * out * .55, v), u), t * (.16 * k * (1 - u * .7)), mix(z1, z2, v) - u * high * .014 * (1 - v)), 10, 12, HULLED if t > 0 else DARK, HULL, rough=.35), face(n, way=(0, t, 0))) for t in (-1, 1)]; n.tube([[s * (p0 + r * out), 0, z1 - high * .014], [s * (p1 + r * out * .55), 0, z2]], .07 * k, 7, IRON, STEEL)
        for j, h in enumerate((.63, .66, .69)):
            for a in np.linspace(-.9, .9, 7 - j % 2) + np.pi / 2: q = float(prof(np.array(high * h))); n.sheet(lambda u, v: (np.cos(a) * (q + .03) - np.sin(a) * np.cos(u * TAU) * .34 * k * v, np.sin(a) * (q + .03) + np.cos(a) * np.cos(u * TAU) * .34 * k * v, high * h + np.sin(u * TAU) * .34 * k * v), 20, 2, CREAM, GLOW, glow=WARM * 2.4, shut=True); face(n, way=(np.cos(a), np.sin(a), 0)); w = np.linspace(0, TAU, 21)[:-1]; n.tube(np.stack([np.cos(a) * (q + .04) - np.sin(a) * np.cos(w) * .36 * k, np.sin(a) * (q + .04) + np.cos(a) * np.cos(w) * .36 * k, high * h + np.sin(w) * .36 * k], -1), .05 * k, 5, IRON, STEEL, shut=True)
        n.push((0, r + 4.4 * k, 0)); w = 1.5 * k; h_ = high * .52   # the tower with its lift, and the bridge to the hatch
        for sx in (-w, w):
            for sy in (-w, w): n.tube([[sx, sy, 0], [sx, sy, h_]], .13 * k, 8, OCHRE, PAINT, .4); n.box((sx, sy, .2), (.9 * k, .9 * k, .7), .05, PALE, PLASTER, 1, .8)
        lv = np.linspace(0, h_, 9)
        for z1, z2 in zip(lv[:-1], lv[1:]):
            for (ax, ay), (bx, by) in (((-w, -w), (w, -w)), ((w, -w), (w, w)), ((w, w), (-w, w)), ((-w, w), (-w, -w))): n.tube([[ax, ay, z2], [bx, by, z2]], .07 * k, 6, OCHRE, PAINT, .4); n.tube([[ax, ay, z1], [bx, by, z2]], .05 * k, 5, OCHRE, PAINT, .4)
        n.box((0, 0, h_ * .22), (2.3 * k, 2.3 * k, 2.5 * k), .08, HULLED, HULL, 2, .4, even=.8); n.box((0, -w - 1.5 * k, h_ * .875), (1.3 * k, 3.2 * k, .16), .03, IRON, STEEL, 1, .4, even=.6); [n.tube([[s * .62 * k, -w - 3.0 * k, h_ * .875 + 1.1 * k], [s * .62 * k, -w, h_ * .875 + 1.1 * k]], .04 * k, 5, OCHRE, PAINT) for s in (-1, 1)]; [n.ball((s * w, -w, h_ + .2), .16 * k, "#ff5a3a", GLOW, 6, glow=np.array([1., .12, .05]) * 14) for s in (-1, 1)]; [stop(n, sx, sy, .7) for sx in (-w, w) for sy in (-w, w)]; stop(n, 0, 0, 1.6, 5.); n.pop()
        n.box((0, r * .985, high * .455), (1.7 * k, .4, 2.4 * k), .12, IRON, STEEL, 3, .4); n.box((0, r + .12, high * .455), (1.3 * k, .3, 2.0 * k), .1, OCHRE, PAINT, 3, .4)
        for q in range(12): a = q * TAU / 12; n.lathe([(0, .5), (.12, .5), (.2, .3), (.2, 0)], 12, DARK, PAINT, (np.cos(a) * r * 3.6, np.sin(a) * r * 3.6, .05), .5); n.ball((np.cos(a) * r * 3.6, np.sin(a) * r * 3.6, .3), .24, CREAM, GLOW, 6, glow=WARM * 12)
        n.lathe([(-.3, r * 3.95), (.10, r * 3.85), (.14, r * 3.8), (.14, 0)], 80, lin("#8b7466"), PLASTER, rough=.85, evened=30); stop(n, 0, 0, 2.2, 3.)


# --- Glasshouses --------------------------------------------------------------------------------------------------------------------------------------
def hall(n, wide, long, high, zone=lambda k: k, fine=True):
    """A glasshouse, its middle at 0, 0, its door towards -y."""
    hw, hl = wide / 2, long / 2; f = lambda u: (-np.cos(np.pi * u) * wide / 2, high * np.sin(np.pi * u) ** .8 + 1.0); s_ = 1. if fine else 2.; Z = zone
    n.zone = Z(3)   # Its foot, printed, a metre high, sand blown up against it; the way in, in front.
    for side in (-1, 1): printed(n, -side, -hw, -hl, hl, -.5, .98, (), .0, .16 * s_, dusty=1.1); printed(n, side, hw - .42, -hl, hl, -.4, .98, (), .0, .16 * s_); n.box((side * (hw - .20), 0, 1.02), (.60, long + .1, .12), .04, LIME, PLASTER, 2, .7, even=.3 * s_); row(n, (side * (hw - .2), -hl), (side * (hw - .2), hl), .42, .5, 1.1)
    for y, s in ((-hl, 1), (hl, -1)):
        with at(n, 0, y, 0, RIGHT):
            for a, b in (((-hw, -1.06), (1.06, hw)) if s > 0 else ((-hw, hw),)): printed(n, s, 0., a, b, -.5, .98, (), .0, .16 * s_, dusty=1.1); printed(n, -s, -.40, a, b, -.4, .98, (), .0, .16 * s_)
        for a, b in (((-hw, -1.06), (1.06, hw)) if s > 0 else ((-hw, hw),)): n.box(((a + b) / 2, y + s * .20, 1.02), (b - a + .1, .60, .12), .04, LIME, PLASTER, 2, .7, even=.3 * s_); row(n, (max(a, -hw) + (.3 if a > 0 else 0), y + s * .2), (b - (.3 if b < 0 else 0), y + s * .2), .42, .45, 1.1)
    for s in (-1, 1): n.box((s * 1.10, -hl + .18, 1.32), (.26, .62, 2.70), .05, LIME, PLASTER, 3, .7, even=.25)
    n.box((0, -hl + .18, 2.70), (2.46, .62, .24), .05, LIME, PLASTER, 3, .7, even=.25); n.box((0, -hl - .42, -.10), (2.4, 1.1, .34), .05, LIME * .85, PLASTER, 2, .75, even=.2); n.box((0, -hl - .42, .075), (1.7, .7, .02), .005, IRON, STEEL, 1, .5, even=.3); n.sheet(lambda u, v: (mix(-1.02, 1.02, u), mix(-hl - .1, -hl + .62, v), .035 + 0 * u), 8, 3, IRON, STEEL); face(n, way=(0, 0, 1))
    for x in (-hw, hw):
        for y in (-hl, hl): n.push((x * .985, y * .99, 0)); printed(n, -1, 0., -np.pi * .36, np.pi * .36, -.5, 1.05, (), 0., .1 * s_, dye=RED * .95, dusty=1.1, bend=lambda z: .36 + 0 * z); n.lathe([(1.02, .30), (1.04, .42), (1.14, .43), (1.20, .36), (1.30, .12), (1.31, 0)], 26, LIME, PLASTER, rough=.7); n.pop()
    q = lambda a, b, m: np.linspace(a, b, m); m = 15 if fine else 24; line = np.concatenate([np.stack([q(1.3, hw + .1, 8), np.full(8, -hl - .05)], 1), np.stack([np.full(m, hw + .05), q(-hl, hl, m)], 1), np.stack([q(hw, -hw, 12), np.full(12, hl + .05)], 1), np.stack([np.full(m, -hw - .05), q(hl, -hl, m)], 1), np.stack([q(-hw - .1, -1.3, 8), np.full(8, -hl - .05)], 1)]); i = np.arange(len(line)); bank(n, line, .30 + .11 * np.sin(i * .7) + .06 * np.sin(i * 1.9), 1.25 + .3 * np.sin(i * .5), False, 0., .26)
    n.zone = Z(4); rib = np.linspace(0, 1, 37)   # Ribs and bars.
    for y in np.linspace(-hl + .1, hl - .1, 8 if fine else int(long / 2.8)): x, z = f(rib); n.tube(np.stack([x, np.full(37, y), z], -1), .085, 8, FRAME, PAINT, .4); [n.box((s * (hw - .02), y, 1.10), (.26, .24, .10), .02, IRON, STEEL, 1) for s in (-1, 1)]
    for u in np.linspace(0, 1, 11): x, z = f(np.array(u)); n.tube([[float(x), y, float(z)] for y in np.linspace(-hl + .1, hl - .1, 15)], .04 if .02 < u < .98 else .09, 6, FRAME, PAINT, .4)
    for y in (-hl + .1, hl - .1):
        for x in np.arange(-int(hw / 1.6) * 1.6, hw, 1.6) if not fine else (-3., -1.6, 1.6, 3.): n.tube([[x, y, 1.], [x, y, 1.0 + high * (1 - (x / hw) ** 2) ** .4]], .05, 7, FRAME, PAINT, .4)
        n.tube([[0, y, 2.8 if y < 0 else 1.0], [0, y, 1. + high]], .05, 7, FRAME, PAINT, .4); n.tube([[-hw * .93, y, 2.82], [hw * .93, y, 2.82]], .05, 7, FRAME, PAINT, .4)
    for x in np.linspace(-hw * .55, hw * .55, 3): n.tube([[x, -hl + .1, 1. + high * (1 - (x / hw) ** 2) ** .4 - .10], [x, hl - .1, 1. + high * (1 - (x / hw) ** 2) ** .4 - .10]], .02, 5, IRON, STEEL)   # (Rods inside.)
    n.box((0, -hl + .56, 2.66), (4.4, .09, .12), .015, IRON, STEEL, 1, .4) if fine else None   # (The rail its door hangs on.)
    n.tube([[0, -hl - .10, 3.12], [0, -hl - .55, 3.18], [0, -hl - .62, 3.10]], .02, 6, IRON, STEEL); n.tube([[0, -hl - .1, 3.12], [0, -hl + .1, 3.12]], .02, 6, IRON, STEEL); light(n, 0, -hl - .62, 3.02, 46., .10)
    n.zone = Z(5); n.sheet(lambda u, v: (f(u)[0] * 1.004, mix(-hl + .1, hl - .1, v), f(u)[1]), 30, 14, "#e8f4f4", GLASS)
    for y in (-hl + .1, hl - .1): n.sheet(lambda u, v: (mix(-hw, hw, u) * .985, y + 0 * u, mix(np.where((np.abs(mix(-hw, hw, u)) < 1.06) & (y < 0), 2.8, 1.05), 1.0 + high * np.maximum(1 - mix(-1, 1, u) ** 2, 0) ** .4, v)), 60, 3, "#e8f4f4", GLASS)
    n.zone = Z(9); y = -hl + .56; d = [[-1.05, .10], [1.05, .10], [1.05, 2.56], [-1.05, 2.56]]   # Its door: glass in a blue frame, which draws aside behind the wall.
    for (ax, az), (bx, bz) in zip(d, d[1:] + d[:1]): n.box(((ax + bx) / 2, y, (az + bz) / 2), (abs(bx - ax) + .11, .07, abs(bz - az) + .11), .015, BLUE, PAINT, 2, .35, even=.4)
    for z in (.95,): n.box((0, y, z), (2.1, .06, .09), .012, BLUE, PAINT, 1, .35)
    n.box((0, y, .53), (2.05, .035, .80), .010, OCHRE, PAINT, 1, .4, even=.15); n.box((0, y - .025, .30), (1.9, .02, .30), .006, HULLED, HULL, 1, .4); [n.box((x, y, 1.76), (.045, .05, 1.6), .01, BLUE, PAINT, 1, .35) for x in (-.35, .35)]; n.sheet(lambda u, v: (mix(-1.0, 1.0, u), y + 0 * u, mix(.98, 2.52, v)), 2, 2, "#e8f4f4", GLASS)
    for s in (-1, 1): n.tube([[.86, y + s * .03, 1.05], [.86, y + s * .10, 1.08], [.86, y + s * .10, 1.55], [.86, y + s * .03, 1.58]], .018, 7, HULLED, STEEL, .3)
    [n.tube([[x, y, 2.60], [x, y + .03, 2.70]], .02, 5, IRON, STEEL) for x in (-.7, .7)]
    n.zone = Z(6)   # Beds, what grows in them, lamps, a path of boards.
    n.sheet(lambda u, v: (mix(-hw + .3, hw - .3, u), mix(-hl + .2, hl - .2, v), .03 + 0 * u), 24, 40, lin("#5a3a2a"), RUBBLE, rough=.95); face(n, way=(0, 0, 1))
    for y in np.arange(-hl + .55, hl - .6, .24 * s_): n.box((0, y, .06), (1.5, .20 * s_, .05), .01, WOOD * n.r.uniform(.85, 1.2), WOODEN, 1, .75)
    beds = (-3.05, -1.55, 1.55, 3.05) if fine else np.array([-.40, -.24, .24, .40]) * wide
    for k, x in enumerate(beds):
        for a, b in ((-hl + 1.0, -.4), (.4, hl - .7)):
            w = 1.05 if fine else 1.6
            for s in (-1, 1): [n.box((x + s * w / 2, (a + b) / 2, .16 + j * .17), (.035, b - a, .16), .006, WOOD * n.r.uniform(.85, 1.15), WOODEN, 1, .7, even=.4) for j in range(3)]; n.box((x, (a if s < 0 else b), .30), (w + .04, .035, .50), .006, WOOD, WOODEN, 1, .7, even=.3)
            for s in (-1, 1): [n.box((x + s * (w / 2 + .03), y, .28), (.05, .07, .56), .008, WOOD * .75, WOODEN, 1, .7) for y in np.arange(a + .3, b, 1.6)]
            n.sheet(lambda u, v: (x + (u - .5) * (w - .04), mix(a, b, v), .50 + .03 * np.sin(u * 9) * np.sin(v * 31)), 8, 30, lin("#3a261c"), RUBBLE, rough=.95); face(n, way=(0, 0, 1)); row(n, (x, a + .3), (x, b - .3), .56, .55, .8)
            if not fine: [L.mound(n, (x + n.r.normal(0, .3), y, 1.0), .75, n.r.uniform(.6, 1.3), 40, .34, 0.) for y in np.arange(a + .6, b, 1.1)]; continue
            if k in (0, 3):   # tomatoes on canes
                for y in np.arange(a + .35, b - .2, .62):
                    n.tube([[x, y, .5], [x, y, 2.35]], .016, 5, BAMBOO, WOODEN, .5); [L.mound(n, (x + n.r.normal(0, .05), y + n.r.normal(0, .05), z), .30, .34, 64, .12, 0.) for z in (.95, 1.45, 1.95)]
                    for _ in range(7): c = n.r.uniform(-1, 1, 3); n.ball((x + c[0] * .30, y + c[1] * .26, 1.45 + c[2] * .6), .048, lin(["#d8361f", "#e2502a", "#e8a02a"][n.r.integers(0, 3)]), CLAY, 6, .3)
                n.tube([[x, a + .2, 2.30], [x, b - .2, 2.30]], .012, 5, BAMBOO, WOODEN, .5)
            else:
                for y in np.arange(a + .3, b - .2, .42):
                    for d in (-.24, .24): L.broad(n, (x + d, y, .52), .34, 9, lin(["#6fa03c", "#8dbb4a", "#5d8f3a", "#8a3f5a"][n.r.integers(0, 4)]), 1.2) if n.r.uniform() < .55 else L.mound(n, (x + d, y, .60), .22, .2, 34, .10, 0.)
            n.tube([[x - w * .3, a + .1, .56], [x - w * .3, b - .1, .56]], .014, 5, INK, PAINT)
    for x in (-hw * .5, hw * .5):
        n.box((x, 0, 3.55 if fine else high * .7), (.22, long * .8, .09), .03, FRAME, PAINT, 2, .4, even=.5); n.box((x, 0, (3.55 if fine else high * .7) - .06), (.15, long * .79, .03), .01, CREAM, GLOW, 1, glow=np.array([1., .80, .66]) * 5); [lamp(n, x, y, 3.3 if fine else high * .7 - .3, 26. if fine else 60., .3) for y in np.linspace(-long * .36, long * .36, 5 if fine else 4)]; [n.tube([[x, y, (3.6 if fine else high * .7)], [x, y, 1. + high * (1 - (x / hw) ** 2) ** .4 - .1]], .008, 4, IRON, STEEL) for y in np.linspace(-long * .36, long * .36, 4)]


def house():
    """The glasshouse he builds, its middle at 0, 0; and the machine."""
    n = Net(23); LAMPS.clear(); STOPS.clear(); wide, long, high = HOUSE; sand(n, ((0, -30., 30., -30., 30., .3),)); n.parts[-1]["n"][:] = (0, 0, 1.); n.parts[-1]["p"][:, 2] = -.02; hall(n, wide, long, high)
    # The machine: a frame on four wheels that goes along the house; its head goes across.
    n.zone = 7; w = 6.4; keep = len(STOPS)   # (It stands beside for its light; the page puts it where it works.)
    n.push((44., 0, 0))
    for s in (-1, 1):
        n.box((s * w, 0, 3.9), (.30, .34, 6.9), .04, OCHRE, PAINT, 2, .35, even=.4); [n.tube([[s * w, y, .55], [s * w, y * .12, 3.8]], .10, 9, OCHRE, PAINT, .35) for y in (-1.5, 1.5)]; n.box((s * w, 0, .58), (.34, 3.5, .30), .05, IRON, STEEL, 2, .4, even=.4); n.box((s * (w + .32), .1, 1.45), (.36, .8, 1.1), .05, HULLED, HULL, 2, .4, even=.3); n.box((s * (w + .51), .1, 1.65), (.02, .4, .3), .004, DARK, PAINT, 1)
        for y in (-1.45, 1.45):
            with at(n, s * w, y, .42, 0, 1., np.pi / 2): n.lathe([(-.18, 0), (-.18, .32), (-.14, .41), (.14, .41), (.18, .32), (.18, 0)], 30, DARK * .5, PAINT, rough=.85, evened=16); n.lathe([(-.20, 0), (-.20, .19), (.20, .19), (.20, 0)], 18, OCHRE, PAINT, rough=.4); [n.box((np.cos(a) * .405, np.sin(a) * .405, 0), (.05, .035, .32), .008, DARK * .4, PAINT, 1, .9, turn=a) for a in np.linspace(0, TAU, 19)[:-1]]; [bolts(n, .11, 6, q, .016) for q in (-.21, .21)]
        with at(n, s * (w - .18), .28, 0, RIGHT * -s): ladder(n, 0, -.02, .7, 7.2, .34, FRAME)
        light(n, s * (w - .5), -.4, 6.62, 0., .12, 12.)
    for z in (6.9, 7.5): n.box((0, 0, z), (2 * w + .5, .16, .14), .02, OCHRE, PAINT, 1, .35, even=.4)
    for q in np.linspace(-w + .2, w - .7, 15): n.tube([[q, 0, 6.95], [q + .43, 0, 7.45]], .035, 6, OCHRE, PAINT, .35); n.tube([[q, 0, 7.45], [q, 0, 6.95]], .025, 5, OCHRE, PAINT, .35)
    n.tube(np.stack([np.linspace(-w, w, 40), np.full(40, .22), 7.62 + .06 * np.sin(np.linspace(0, 40, 40))], -1), .05, 6, INK, PAINT, .6); n.box((0, .02, 7.72), (1.6, .03, .26), .01, CREAM, PAINT, 1)
    n.zone = 8; n.box((0, 0, 6.42), (.92, .92, .96), .10, HULLED, HULL, 4, .4, even=.3); n.box((0, 0, 6.97), (1.1, .34, .22), .03, IRON, STEEL, 1); n.box((0, -.47, 6.55), (.5, .04, .16), .015, OCHRE, PAINT, 2, .4); n.tube([[0, 0, 6.], [0, 0, 1.9]], .075, 10, HULLED, STEEL, .25); n.tube([[.12, .04, 6.0], [.16, .06, 4.], [.11, .03, 2.0]], .035, 7, INK, PAINT, .6); n.lathe([(1.25, .035), (1.55, .15), (1.9, .15), (1.96, .09)], 18, IRON, STEEL, rough=.35); n.ball((0, -.50, 6.12), .10, CREAM, GLOW, 7, glow=np.array([1., .95, .85]) * 12); n.pop()
    del STOPS[keep:]; n.parts[0]["mat"][:] = STONE; return n


# --- All of it ---------------------------------------------------------------------------------------------------------------------------------------------
def far(n):
    """What stands further off: glasshouses of others, the ships that brought them, round houses of the first years."""
    n.zone = 2
    for x, y in ((62., 58.), (80., 74.)):
        with at(n, x, y, z_(x, y) - .02, -.25): hall(n, 12., 34., 5.6, lambda k: 2, False); [stop(n, q, -17. + .3, .3) for q in (-.8, -.3, .3, .8)]
    rocket(n, 34., 128., 42., .3); rocket(n, 80., 152., 36., -.4)
    for k, (x, y, r) in enumerate(((-24., 64., 4.4), (-36., 52., 3.8), (-22., 88., 4.8), (2., 82., 4.0), (-46., 8., 4.4), (-42., -16., 3.8))): n.zone = 1 if r < 4.3 or y < 20 else 2; hut(n, x, y, r, k)


def town():
    n = nave.street(); g = n.r
    for part in (shell, lock, pad, field, yard, far): part(n); print("  ", part.__name__, sum(len(q["t"]) for q in n.parts), flush=True)
    n.zone = 0; way(n, [(5.4, -30.2), (3.2, -26.5), (.9, -22.), (0., -17.7)]); way(n, [(1.4, -20.2), (5.5, -22.), (10.4, -21.2), (12.6, -16.5), (12.9, -8.)]); way(n, [(12.9, -8.), (12.6, 6.), (12.9, 20.), (12.7, 34.), (12.9, 45.)], 1.4); way(n, [(9.8, -29.8), (15., -26.8), (20.5, -27.)], 1.4)
    for x, y in ((3.6, -27.6), (-3.2, -22.5), (3.7, -19.), (13.2, -25.), (14.2, -14.), (14.1, -1.), (14.1, 14.), (14.1, 31.), (24.6, -27.2), (-12.6, 7.), (-20.4, 48.)): post(n, x, y, 34.)
    sand(n, ((0, -14., 48., -48., 40., .2), (1, -14., 48., 40., 60., .3), (1, 48., 80., -48., 60., .5), (1, -52., -14., -48., 60., .5), (2, -200., 200., 60., 230., 3.), (2, -200., -52., -140., 60., 3.), (2, 80., 200., -140., 60., 3.), (2, -52., 80., -140., -48., 2.)), ((-8.9, 8.9, NEAR - .1, FAR + .1), (-2.2, 2.2, LOCK - .1, NEAR)))
    taken = np.array([[s[0], -s[1], s[2]] for s in STOPS])   # Stones; none where he may build, none in a thing that stands there.
    for q in range(1100):
        x, y = g.uniform(-60, 90), g.uniform(-66, 112); s = .03 + .34 * g.uniform() ** 5 + .03 * (abs(x) > 40)
        if abs(x) < 11.8 and -20 < y < 52 or np.hypot(x - PAD[0], y - PAD[1]) < 9.8 or abs(x - 1) < 3 and -36 < y < -12 or 11 < x < 15 and -24 < y < 47 or (np.hypot(taken[:, 0] - x, taken[:, 1] - y) < taken[:, 2] + s * 1.5 + .3).any(): continue
        if FIELD[0] - 1 < x < FIELD[1] + 1 and FIELD[2] - 1 < y < FIELD[3] + 1: s = min(s, .06)
        n.zone = 0 if -48 < y < 40 and 8 < x < 48 else 1; rock(n, x, y, s)
        if s > .2: stop(n, x, y, s * 1.1, s * .8)
    for x, y, s in ((-7.6, -23., 1.1), (-9.4, -21.8, .6), (-6.6, -24.6, .4), (18.0, -39.5, 1.3), (-13.2, -4.4, .8), (50., -12., 1.9), (52.9, -10.2, 1.0), (49.4, -14.4, .5), (55., 44., 1.7), (57., 42.4, .7), (-15., 34.6, 1.1), (-6., -41., .9), (-4.6, -42.2, .5), (70., 20., 2.6), (74., 23., 1.4), (-34., -36., 2.4), (-31., -38., 1.2), (-30., 30., 1.6), (30., 70., 2.2), (33., 68., 1.)): n.zone = 0 if -48 < y < 40 and x > 8 else 1; rock(n, x, y, s); stop(n, x, y, s * 1.15, s)
    row(n, (-X, NEAR + .3), (-1.45, NEAR + .3), .45); row(n, (X, NEAR + .3), (1.45, NEAR + .3), .45)
    return n


street = {"house": house}.get(os.environ.get("SCENE"), town)
if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), "stops", len(STOPS), f"{time.time() - t:.1f} s"); [print("zone", z, "triangles", int((j["zone"][j["t"][:, 0]] == z).sum())) for z in range(10)]
