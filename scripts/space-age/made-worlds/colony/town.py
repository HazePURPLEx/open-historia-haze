# Open Historia — made worlds: a small human colony one can walk through, inside and out, for the trial of building on foot (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Not part of the game. The street of nave.py stands at 0, 0 as there; round it lie its outer walls, the lock at its near end, the open ground to its right where he may build, the landing place and what stands further off.
# SCENE=town: all that never moves, and the doors (zones 3 to 6). SCENE=house: the glasshouse that is built, and the machine that prints it (zones 3 to 9), alone on the sand. bake.py gives both their light.
from scipy.interpolate import CubicSpline
from scipy.spatial import ConvexHull
import nave
from nave import *
from hard import *
SUN = (14., 9.); nave.SUN = SUN; OPEN, LONG, WATER = nave.OPEN, nave.LONG, -60.
OUT, NEAR, FAR, LOCK = 9.0, -12.3, 48., -16.6     # the outer walls; where they begin and end; how far out the lock comes
FIELD = (15., 45., -22., 36.)                      # the free ground: from, to (across), from, to (ahead)
PAD = (8., -38.)                                   # the landing place
HOUSE = (9., 14., 4.6)                             # the glasshouse: wide, long, high
ENDS = 9                                           # the zone of the sand that runs out into the land (street.js draws it see-through towards its edge)
INNER, OUTER = 7, 8                                # what lies deep in the shops, and what stands outside the walls: the one can't be seen from outside, the other not from the street (trial/try.js leaves it out there)
PARK = (37., 30.)                                  # where the machine stands when there is nothing to do
SAND, STONE_, HULLED, DARK = lin("#b0623a"), lin("#94492f"), lin("#d5d1c8"), lin("#3a3d42")
WHITE = np.array([1., .93, .82])
BLUE, OCHRE, RUST, INK, CREAM, FRAME, PAINT = lin("#4a5868"), lin("#a07c42"), lin("#84452f"), lin("#23262c"), lin("#c4b9a3"), lin("#b5afa4"), WORN   # Out here the sun and the sand have been at every colour.
HULLED = lin("#aaa59b"); TAN = lin("#a98a72")
# The ways wheels and boots have pressed into the sand: (how wide, whether wheels made it, along which points).
ROADS = ((3.8, 1, ((16., -36.), (17., -30.), (14.2, -25.), (13.8, -16.), (13.7, -6.), (13.4, 8.), (13.7, 24.), (13.4, 40.), (11., 53.), (6., 62.), (3., 74.))), (4., 1, ((14.5, -30.5), (21., -30.5), (24.5, -26.8), (30., -25.8), (47., -24.8), (54., -18.), (56., 0.), (56.5, 20.), (56., 34.), (59., 42.))),
         (4.6, 1, ((47., 28.), (52., 36.), (52., 60.), (50., 84.), (42., 106.), (36., 118.))), (4.6, 1, ((52., 70.), (62., 92.), (70., 116.), (78., 138.))), (4., 1, ((56., 30.), (70., 34.), (84., 46.), (88., 56.))), (3.6, 1, ((14., -22.), (5., -21.5), (-6., -22.), (-13., -20.5), (-20.3, -12.), (-20.5, 12.), (-19., 30.), (-20.5, 46.), (-20., 58.))),
         (2.6, 0, ((-20.5, 3.), (-32., 4.), (-41., 7.))), (2.6, 0, ((-20.5, -10.), (-30., -14.), (-37., -15.5))), (2.6, 0, ((-20.5, 44.), (-28., 49.), (-32.5, 51.))), (2.6, 0, ((-20., 58.), (-19., 72.), (-21., 82.))), (3.4, 1, ((3., 74.), (-6., 70.), (-20., 58.))), (4.4, 1, ((-13., -20.5), (-30., -30.), (-52., -44.), (-86., -56.), (-130., -62.))), (4., 1, ((36., 118.), (52., 122.), (70., 134.), (78., 138.))), (2.4, 0, ((5., -30.), (2., -24.), (0., -18.))))

# --- The ground --------------------------------------------------------------------------------------------------------------------------------------
def ripples(x, y):
    """Fine ones, a metre from one to the next; only where the sand is made fine enough for them."""
    return np.sin((x * .35 + y) * 6.3 + 1.2 * np.sin(x * .8) + .8 * np.sin(y * .37)) * smooth(0., 8., np.minimum(np.minimum(x + 14., 48. - x), np.minimum(y + 48., 40. - y)))


def level(x, y, fine=1.):
    """Sand with ripples, its foot at the walls and at the landing place level. trial/ground.js has the same sum."""
    f = .07 * np.sin(x * .23 + 1.1) * np.sin(y * .19) + .05 * np.sin(x * .11 - y * .07); r = .010 * fine * ripples(x, y); wall = np.maximum(np.maximum(np.abs(x) - 9.6, -16.9 - y), y - 49.); pad = np.hypot(x - PAD[0], y - PAD[1]) - 8.4; k = smooth(0., 5., np.minimum(wall, pad)); return -.012 + (f + r + .05) * k
def z_(x, y): return float(level(np.array(x, float), np.array(y, float)))


def trodden(x, y):
    """How far the sand has been pressed down there (0 to 1), how deep in the track of a wheel it lies, and how much of what was pushed aside."""
    flat, track, berm = np.zeros_like(x), np.zeros_like(x), np.zeros_like(x)
    for wide, wheels, path in ROADS:
        path = np.array(path, float); fine = np.linspace(0, len(path) - 1, (len(path) - 1) * 6 + 1); k = np.arange(len(path)); q = np.stack([CubicSpline(k, path[:, c])(fine) for c in (0, 1)], 1); near, off = np.full(x.shape, 1e9), np.zeros(x.shape); box = (x > q[:, 0].min() - 6) & (x < q[:, 0].max() + 6) & (y > q[:, 1].min() - 6) & (y < q[:, 1].max() + 6)
        if not box.any(): continue
        X_, Y_ = x[box], y[box]; d_, o_ = near[box], off[box]
        for a, b in zip(q[:-1], q[1:]): l = b - a; m = np.hypot(*l); t = np.clip(((X_ - a[0]) * l[0] + (Y_ - a[1]) * l[1]) / m ** 2, 0, 1); d = np.hypot(X_ - a[0] - l[0] * t, Y_ - a[1] - l[1] * t); o = ((X_ - a[0]) * l[1] - (Y_ - a[1]) * l[0]) / m; o_ = np.where(d < d_, o, o_); d_ = np.minimum(d_, d)
        wob = .35 * np.sin(X_ * .31 + Y_ * .23) + .2 * np.sin(X_ * .83 - Y_ * .61); flat[box] = np.maximum(flat[box], smooth(wide * .62, wide * .34, d_ + wob * .5) * (.75 + .25 * np.sin(X_ * .17 + Y_ * .21)))
        berm[box] = np.maximum(berm[box], np.exp(-((d_ + wob * .5 - wide * .74) / (wide * .16)) ** 2))
        if wheels: o_ = o_ + .18 * np.sin(X_ * .4 + Y_ * .3); track[box] = np.maximum(track[box], np.exp(-((np.abs(o_) - .78) / .24) ** 2) * (d_ < wide))
    return flat, track, berm


def sand(n, sheets, holes=()):
    g = n.r
    for z, x0, x1, y0, y1, s in sheets:
        n.zone = z; x, y = np.meshgrid(np.linspace(x0, x1, int(round((x1 - x0) / s)) + 1), np.linspace(y0, y1, int(round((y1 - y0) / s)) + 1), indexing="ij"); e = .02; h = level(x, y); soft = lambda x, y: level(x, y, 0.); h_ = soft(x, y); nn = unit(np.stack([-(soft(x + e, y) - h_) / e, -(soft(x, y + e) - h_) / e, np.ones_like(x)], -1)); i = np.arange(x.size).reshape(x.shape); cx, cy = (x[:-1, :-1] + x[1:, 1:]) / 2, (y[:-1, :-1] + y[1:, 1:]) / 2; keep = np.ones(cx.shape, bool)
        for a0, a1, b0, b1 in holes: keep &= ~((cx > a0) & (cx < a1) & (cy > b0) & (cy < b1))
        a, b, d, q = i[:-1, :-1][keep], i[1:, :-1][keep], i[:-1, 1:][keep], i[1:, 1:][keep]; walked = 0
        for px, py, wide in ((0., -20., 3.), (4., -28., 3.5), (15., -16., 4.5), (23., -31., 6.), (48., 27., 6.)): walked = np.maximum(walked, np.exp(-((x - px) ** 2 + (y - py) ** 2) / wide ** 2))
        flat, track, berm = trodden(x, y); c = SAND[None, None] * (.94 + .13 * np.sin(x * .31 + 1.7 * np.sin(y * .17)) * np.sin(y * .23 + 1.1 * np.sin(x * .13)) + .16 * berm * (1 - flat))[..., None] * (1 + .08 * g.normal(0, 1, x.shape))[..., None]
        c = mix(c, lin("#54301f"), np.clip(np.maximum(flat * .68, walked * .22) + track * .26, 0, .92)[..., None])   # (Pressed sand is duller and darker than loose sand.)
        far_ = .30 + .70 * smooth(150., 6., np.minimum(np.minimum(x + 200., 200. - x), np.minimum(y + 200., 230. - y)) + 14. * np.sin(x * .05) * np.sin(y * .043)); c = c * mix(np.ones(3), np.array([1.9, 2.1, 1.75]), far_[..., None])   # (Further out it takes on the colour of the land it lies on.)
        n.add(np.stack([x, y, h], -1).reshape(-1, 3), nn.reshape(-1, 3), np.concatenate([np.stack([a, b, q], 1), np.stack([a, q, d], 1)]), c.reshape(-1, 3), SAND_, .95)


def bank(n, line, high, wide, shut=True, foot=0., deep=.10):
    """Sand blown up against something: line: x, y all along its foot; high, wide: numbers, or one for each point. Its outer edge goes under the ground (`deep`)."""
    line = np.asarray(line, float); m = len(line); q = np.vstack([line[-1:], line, line[:1]]) if shut else np.vstack([line[:1], line, line[-1:]]); d = unit(q[2:] - q[:-2]); out = np.stack([d[:, 1], -d[:, 0]], 1); high, wide = np.broadcast_to(high, (m,)), np.broadcast_to(wide, (m,)); last = m if shut else m - 1
    if shut: line, out, high, wide = [np.concatenate([v, v[:1]]) for v in (line, out, high, wide)]
    g = lambda u, c: np.interp(u * last, np.arange(last + 1), c); f = lambda u, v: (g(u, line[:, 0]) + g(u, out[:, 0]) * (g(u, wide) * v - .12), g(u, line[:, 1]) + g(u, out[:, 1]) * (g(u, wide) * v - .12), foot + g(u, high) * (1 - v) ** 1.8 * (1 - .12 * np.sin(v * 9)) - deep * v)
    n.sheet(f, max(12, last * 2), 9, SAND * .95, SAND_, rough=.95); face(n, way=(0, 0, 1))


def rock(n, x, y, s, zone=None):
    """A stone broken along a few planes, half in the sand, sand against its foot."""
    g = n.r; big = s > .3; m = 5 if s < .1 else 9 if not big else 28; u, v = np.meshgrid(np.linspace(0, TAU, m * 2 + 1), np.linspace(0, np.pi, m + 1), indexing="ij"); p = np.stack([np.cos(u) * np.sin(v), np.sin(u) * np.sin(v), np.cos(v)], -1).reshape(-1, 3)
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
def face_(z): return .064 * (z + .3)   # how far the outer wall has leant in at that height
def bay(n, kind, m, phase):
    """What belongs to one piece of the outer wall, in its own frame (front to -y, its middle at x 0, y 0 the wall's foot). First run (n None): the openings; they are cut out of the wall. (across, foot, wide, high, corners cut off)"""
    low = dict(A=[(0., 1.55, 1.0, .75)], C=[(1.35, 1.5, .7, .7)], F=[(-.9, 0., 1.15, 1.95, .2)]).get(kind, []); up = dict(A=[(0., 5.7, 1.7, .6)], B=[(-1.25, 5.6, .8, .75), (1.25, 5.6, .8, .75)], C=[(1.2, 5.6, .8, .75)], E=[(0., 5.6, 1.9, .65)], F=[(1.0, 5.6, .8, .75)]).get(kind, [])
    if n is None: return [(x, z, w + (.04 if z else 0), h, *c) for x, z, w, h, *c in low + up]
    for x, z, w, h, *c in low + up:
        with at(n, x, face_(z), z): hatch(n, .95, dye=pick(n, OCHRE, GREY)) if z == 0. else port(n, w, h, bars=3 if w > 1.5 else 1, shut=pick(n, 0., 0., .35))
    for q in range(1 + phase % 2): x, z = n.r.uniform(-1.6, 1.6), n.r.choice([.75, 3.7, 7.7]); kind in "CD" or plate(n, x, z, n.r.uniform(.5, 1.), n.r.uniform(.4, .7), face_(z) - .02, lean=-.064)
    if kind in "BE":   # what cools the machines behind it
        with at(n, .2, face_(1.) - .42, .75): radiator(n, 3.2 if kind == "B" else 2.2, 2.1, GREY if kind == "B" else STEELY * 1.2, .8)
        for s, z in ((-1, .75), (1, 2.85)): x = .2 + s * (1.6 if kind == "B" else 1.1); pipe(n, [(x, face_(1.) - .42, z), (x + s * .22, face_(1.) - .42, z), (x + s * .22, .3, z)], .05, HULLED)
        block(n, -1.5, 1.9, -.5, .1, 3., .25)
    if kind == "E": box_(n, -1.75, -.30, -.1, .8, .8, 1.25, 0); n.lathe([(0, 0), (0, .27), (.05, .27), (.06, .23), (.06, 0)], 24, IRON, STEEL, (-1.75, -.30, 1.15), .4); [n.tube([[-1.75 - .23, -.30 + q, 1.22], [-1.75 + .23, -.30 + q, 1.22]], .008, 4, IRON, STEEL) for q in np.linspace(-.15, .15, 5)]; block(n, -2.15, -1.35, -.7, 0, 1.2)
    if kind == "C":
        y = lambda z: face_(z) - .32; ladder_(n, -1.35, y, 9.2)
        for q, r in ((-.35, .10), (-.02, .07), (.25, .07)): t = 4.9 if q < -.3 else 3.9 - q; pipe(n, [(q, -.26, -.18), (q, face_(t) - .24, t), (q, face_(t) + .2, t)], r, [HULLED, OCHRE, HULLED][int(q * 10 + 4) % 3], 1.5); [n.box((q, face_(z) - .10, z), (r * 3, .26, .05), .01, IRON, STEEL, 1) for z in (.9, 2.5)]
        hoop(n, (-.35, -.42, 1.35), .13, .014, OCHRE, PAINT, "y", 24, 6); [n.tube([[-.35 - np.cos(a) * .13, -.42, 1.35 - np.sin(a) * .13], [-.35 + np.cos(a) * .13, -.42, 1.35 + np.sin(a) * .13]], .009, 5, OCHRE, PAINT) for a in (.4, .4 + np.pi / 2)]; n.tube([[-.35, -.20, 1.35], [-.35, -.44, 1.35]], .022, 8, IRON, STEEL); block(n, -.5, .4, -.4, 0, 3., .2); stop(n, -1.35, -.25, .34, 9.); box_(n, .66, -.08, .9, .34, .30, .6, 0, OCHRE, PAINT); n.tube([[.66, -.08, .92], [.66, -.08, -.15]], .03, 7, IRON, STEEL)
    if kind == "D":   # a room of steel that hangs on the wall, on struts
        y = face_(5.9) - .62; n.box((0, y, 5.95), (3.5, 1.5, 2.3), .14, HULLED * .82, HULL, 4, .5, even=.22); [n.box((s * 1.78, y - .1, 5.95), (.10, 1.2, 2.0), .03, STEELY, HULL, 1, .5, even=.3) for s in (-1, 1)]; n.box((0, y, 4.74), (3.3, 1.35, .16), .03, SOOT, HULL, 1, .6, even=.3); n.box((0, y - .05, 7.16), (3.66, 1.7, .10), .03, STEELY, HULL, 1, .5, even=.3)
        with at(n, 0, y - .75, 5.75): port(n, 2.3, .85, bars=3, deep=.14, out=.16, thick=.16)
        for s in (-1, 1): n.tube([[s * 1.4, y - .45, 4.72], [s * 1.4, face_(3.1) + .1, 3.1]], .07, 8, IRON, STEEL); n.tube([[s * 1.4, y + .3, 4.72], [s * 1.4, face_(3.7) + .1, 3.7]], .05, 7, IRON, STEEL); n.box((s * 1.4, face_(3.1), 3.05), (.30, .10, .40), .02, IRON, STEEL, 1)
        vent(n, -1.0, y, 7.2, .16, .7); pipe(n, [(1.2, y + .1, 4.70), (1.2, face_(4.2) - .2, 4.2), (1.2, -.16, -.2)], .06, HULLED); box_(n, -.6, -.28, -.1, 1.3, .7, 1.05, 0, GREY); [n.box((-.6 + q * .22, -.64, .5), (.10, .03, .5), .01, SOOT, PAINT, 1) for q in range(-2, 3)]; block(n, -1.25, .05, -.65, .1, 1.1, .25)


def ladder_(n, x, y, high):
    """Rungs up the wall inside a cage; y(z): where it stands."""
    zs = np.arange(.25, high, .30)
    for s in (-1, 1): n.tube([[x + s * .25, y(z), z] for z in (0., high * .5, high)], .024, 6, OCHRE, PAINT); [n.tube([[x + s * .25, y(z), z], [x + s * .25, y(z) + .5, z]], .018, 5, OCHRE, PAINT) for z in (1., 3.6, 6.2, 8.4)]
    [n.tube([[x - .25, y(z), z], [x + .25, y(z), z]], .014, 5, STEELY, STEEL) for z in zs]; [hoop(n, (x, y(z) - .32, z), .36, .014, OCHRE, PAINT, "z", 20, 5) for z in np.arange(2.6, high - .2, .95)]; [n.tube([[x + np.cos(a) * .36, y(z) - .32 + np.sin(a) * .36, z] for z in (2.6, high - .35)], .010, 4, OCHRE, PAINT) for a in (-2.4, -1.57, -.7)]


LETTERS = dict(F=[[(0, 0), (0, 1)], [(0, 1), (.55, 1)], [(0, .52), (.45, .52)]], I=[[(0, 0), (0, 1)]], R=[[(0, 0), (0, 1)], [(0, 1), (.32, 1), (.50, .92), (.55, .76), (.50, .60), (.32, .52), (0, .52)], [(.28, .52), (.58, 0)]], S=[[(.52, .86), (.42, .97), (.28, 1.), (.12, .96), (.03, .84), (.06, .68), (.20, .57), (.36, .48), (.52, .38), (.57, .23), (.49, .07), (.32, 0), (.15, .02), (.02, .13)]], T=[[(.3, 0), (.3, 1)], [(0, 1), (.6, 1)]], L=[[(0, 1), (0, 0), (.5, 0)]], G=[[(.60, .84), (.48, .96), (.32, 1), (.14, .93), (.03, .74), (0, .5), (.03, .26), (.14, .07), (.32, 0), (.50, .04), (.62, .16), (.62, .44), (.38, .44)]], H=[[(0, 0), (0, 1)], [(.58, 0), (.58, 1)], [(0, .5), (.58, .5)]])
WIDTH = dict(F=.55, I=0., R=.58, S=.57, T=.6, L=.5, G=.62, H=.58)
def words(n, text, high=.55, dye=BLUE):
    """The colony's name, bent out of pipe, in front of a wall (its middle at 0)."""
    long = sum((WIDTH[c] * .92 + .30 if c != " " else .55) for c in text) - .30; x = -long / 2
    for c in text:
        if c == " ": x += .55; continue
        for line in LETTERS[c]: q = np.array(line, float); n.tube(np.stack([(x + q[:, 0] * .92) * high, np.full(len(q), -.11), q[:, 1] * high], 1), .036, 8, dye, PAINT, .45); [n.tube([[(x + a * .92) * high, -.11, b * high], [(x + a * .92) * high, .05, b * high]], .012, 5, IRON, STEEL) for a, b in (line[0], line[-1])]
        x += WIDTH[c] * .92 + .30


WALL = OUT + .6   # its foot; at the top it stands at OUT
def drift(n, a, b, high, wide=1.1, ends=.5, free=""):
    """Sand blown up along a wall from a to b (what is outside lies to the right of the way), higher in the corners at its ends. free: which of its ends lie open ("a", "b"): there it runs out flat."""
    a, b = np.array(a, float), np.array(b, float); l = np.linalg.norm(b - a); t = np.linspace(0, 1, max(6, int(l / .25)) + 1); k = np.exp(-t * l / .8) * ("a" not in free) + np.exp(-(1 - t) * l / .8) * ("b" not in free); out = min(1.1, l * .5); low = smooth(0, out, t * l) if "a" in free else 1.; low = low * (smooth(0, out, (1 - t) * l) if "b" in free else 1.)
    bank(n, a + (b - a) * t[:, None], (high * (.75 + .25 * np.sin(t * l * 1.1 + a[0])) + ends * k * n.r.uniform(.7, 1.1)) * low, (wide * (.85 + .2 * np.sin(t * l * .8 + a[1])) + ends * k * .8) * (.25 + .75 * low), False, -.02 - .0 * l)


def bastion(n, side, y0, y1, out, high, tier=0., eyes=(), foot=-.3):
    """A corner of the building: solid earth, thick below, with what the air inside needs on its flat top."""
    x = lambda a, b: tuple(sorted((side * a, side * b))); w = "r" if side > 0 else "l"; d = .13 * high; a, b = (*x(8.9, out), y0, y1), (*x(8.9, out - d * .8), y0 + d, y1 - d * .8)
    mass(n, a, b, foot, high, "fb" + w, [e for e in eyes if e[2] < high], .22, dusty=2.4, mended=((w, (y0 + y1) / 2 + .8, high * .62, 1.3, .9), ("f", side * (out - 1.2), high * .55, .8, 1.1)), lid=lin("#8a5a44")); edge(n, *b, high, sides="fb" + w); row(n, (side * 9.3, y0 + .5), (side * (out - .5), y0 + .5), .5, high=high); row(n, (side * (out - .5), y0 + .5), (side * (out - .5), y1 - .5), .5, high=high); row(n, (side * 9.3, y1 - .5), (side * (out - .5), y1 - .5), .5, high=high)
    for e in eyes:
        t = (e[2] - foot) / (high - foot)
        if e[0] == "f":
            with at(n, e[1], y0 + d * t, e[2]): port(n, *e[3:5])
        else:
            with at(n, side * (out - d * .8 * t), e[1], e[2], RIGHT * side): port(n, *e[3:5])
    if tier: c = (b[0] + (.5 if side < 0 else .1), b[1] - (.5 if side > 0 else .1), b[2] + .6, b[3] - .5); f = (c[0] + .22, c[1] - .22, c[2] + .25, c[3] - .2); mass(n, c, f, high - .05, high + tier, r=.15, dusty=0, mended=(("f", (c[0] + c[1]) / 2 - .3, high + tier * .6, .7, .5),), lid=lin("#8a5a44")); edge(n, *f, high + tier); b = f
    p, q = (side * out, y0), (side * out, y1); drift(n, (side * 8.9, y0), p, .5, free="b") if side > 0 else drift(n, p, (side * 8.9, y0), .5, free="a"); drift(n, p, q, .45, 1.3, free="ab") if side > 0 else drift(n, q, p, .45, 1.3, free="ab"); return b


def shell(n):
    """What the street looks like from outside: thick red walls that lean in, buttresses, few deep windows, and its two ends."""
    high = TOP + .35; mids = np.arange(NEAR + 3.3, FAR, BAY); soil = lin("#8a5a44")
    for side, kinds in ((-1, LEFTS), (1, RIGHTS)):
        n.zone = 1; w = "r" if side > 0 else "l"
        for k in range(0, len(mids), 2):
            a, b = (NEAR if k == 0 else mids[k] - 3.), min(mids[k] + 9., FAR + .3); holes = [(w, mids[j] + side * x, *rest) for j in (k, k + 1) for x, *rest in bay(None, kinds[j], 0, 0)]; g = n.r
            mass(n, (*sorted((side * (WALL - 1.), side * WALL)), a - .02, b + .02), (*sorted((side * (OUT - 1.), side * (OUT + .02))), a - .02, b + .02), -.3, high, w, holes, .015, .2, .2, dusty=1.5, mended=[(w, g.uniform(a + 1, b - 1), g.uniform(1., 7.5), g.uniform(.7, 1.8), g.uniform(.4, 1.2)) for _ in range(4)])
            for j in (k, k + 1):
                with at(n, side * WALL, mids[j], 0, RIGHT * side): bay(n, kinds[j], mids[j], j)
        for q in np.arange(NEAR + 1.5, FAR, 3.): n.box((side * (WALL - face_(4.5) + .02), q, 4.55), (.26, 2.98, .16), .02, STEELY, HULL, 1, .5, even=.3)   # A tray for cables between the storeys, and the rail at the top.
        for k, z in enumerate((.12, .19, .26)): n.tube([[side * (WALL - face_(4.6) + .06 + .025 * k), q, 4.60 + .02 * np.sin(q * 2.1 + k) + .02 * k] for q in np.arange(NEAR + .4, FAR, .75)], .022, 5, (SOOT, OCHRE, SOOT)[k], PAINT, .6)
        edge(n, side * OUT - .5, side * OUT + .5, NEAR, FAR + .3, high, .26, .08 - .5, sides=w); cap(n, side * (BACK * 1.10 - .35), side * (OUT + .02), NEAR, FAR + .3, high + .1, soil, PLASTER, 6, 160)
        for y in np.arange(-6., 44., 6.):   # A buttress every six metres; on every second a lamp; on the roof what the air of the street needs.
            i = int(round(y / 6))
            with at(n, side * WALL, y, 0, RIGHT * side):
                prop(n, 1.25, 1.15, 6.6 if i % 2 else 7.6)
                if i % 2 == 0:
                    with at(n, 0, -.86): bulkhead(n, 3.3, 24. if side > 0 or y < 20 else 0.)
            for a, b in ((y - 5.4, y - .6),): drift(n, *(((side * WALL, a), (side * WALL, b)) if side > 0 else ((side * WALL, b), (side * WALL, a))), .22, .8, .35)
            if i % 3 == 1: box_(n, side * 8.62, y + 2.6, high + .1, .8, 1.5, .9, 0, GREY); vent(n, side * 8.6, y + 4.4, high + .1, .18, 1.1)
            if i % 3 == 2:
                with at(n, side * 8.6, y + 3., high + .35, RIGHT * side): radiator(n, 3.4, 1.15, GREY, .3)
        for a, b in (((-7.6, 0.6), (5.2, 12.), (17.2, 30.2), (35., 45.4)) if side > 0 else ((-7.6, 11.6), (17., 23.5), (26., 34.4), (38., 45.4))):   # (From one little door to the next a pipe on feet, low along the wall and through the buttresses.)
            x = side * (WALL + .55)
            for r, z, o in ((.10, .34, 0.), (.065, .60, .03)): pipe(n, [(side * (WALL - .3), a, z), (x + side * o, a, z), (x + side * o, b, z), (side * (WALL - .3), b, z)], r, OCHRE if r < .1 else HULLED)
            for y in np.arange(a + .9, b, 2.2): n.box((x, y, .20), (.34, .12, .5), .02, TAN, PLASTER, 1, .8); n.box((x, y, .47), (.10, .06, .3), .01, IRON, STEEL, 1)
            row(n, (x, a + .1), (x, b - .1), .26, .4, .8)
        row(n, (side * (OUT + .1), NEAR), (side * (OUT + .1), FAR), .55, .6, 9.)
    bastion(n, 1, FAR - 1.4, FAR + 2.2, 11., 6.4, 0., (("r", FAR + .4, 3.3, .8, .7),)); bastion(n, -1, FAR - 1.4, FAR + 2.2, 11., 7.4, 1.6, (("l", FAR + .4, 3.3, .8, .7),)); vent(n, 9.7, FAR + .2, 6.4, .3, 1.3)
    # Its far end beside the glass: walls, so that the rooms' backs don't show through it.
    for s in (-1, 1):
        x = lambda a, b: tuple(sorted((s * a, s * b))); mass(n, (*x(X - .1, OUT), FAR - .5, FAR + .55), (*x(X - .1, OUT), FAR - .5, FAR + .2), -.3, HIGH, "b", (), .02, dusty=1.4, mended=(("b", s * 7.8, 2.9, 1.1, .7),)); mass(n, (*x(BACK, OUT), FAR - .5, FAR + .2), (*x(BACK, OUT), FAR - .5, FAR + .1), HIGH, high, "b", (), .02, dusty=0)
        n.box((s * (X - .14), FAR + .16, HIGH / 2), (.30, .9, HIGH), .05, STEELY, HULL, 3, .5, even=.3); n.box((s * (X + OUT - .1) / 2, FAR + .10, HIGH + .02), (OUT - X + .4, .5, .22), .04, STEELY, HULL, 2, .5, even=.3)
        with at(n, s * 7.1, FAR + .42, 1.25, BACKW): n.box((0, -.12, .4), (1.5, .34, .9), .04, GREY, HULL, 2, .5); [n.box((0, -.30, .12 + q * .14), (1.3, .03, .05), .01, IRON, STEEL, 1) for q in range(5)]
        drift(n, *(((9., FAR + .55), (5.4, FAR + .55)) if s > 0 else ((-5.4, FAR + .55), (-9., FAR + .55))), .3, .9, free="b" if s > 0 else "a")
    row(n, (-OUT, FAR + .1), (OUT, FAR + .1), .55); q = np.linspace(-5.2, 5.2, 27); bank(n, np.stack([q, 0 * q + FAR + .24], 1)[::-1], .20 + .08 * np.sin(q * 1.3), .9, False, -.02)
    front(n, high)


def front(n, high):
    """The near end with the way out: a foot of earth as thick as a man is tall, a set-back storey over it, buttresses up both, and the lock between them."""
    n.zone = 0; y = NEAR; f0, f1 = y - 2.4, y - 1.25; deck = 4.3; soil = lin("#8a5a44"); lowly = [(s * 6.4, 1.55, .95, .8) for s in (-1, 1)]; ups = [(-6.3, 5.75, 1.5, .62), (6.3, 5.75, 1.5, .62)]
    mass(n, (-9.4, 9.4, f0, y), (-9.4, 9.4, f1, y), -.3, deck, "f", [("f", x, z, w, h) for x, z, w, h in lowly] + [("f", 0., 0., 3.6, 3.6)], .02, dusty=2.2, mended=(("f", -8., 2.8, 1.2, .9), ("f", 4.95, 3.2, .7, 1.3), ("f", 7.9, 1.9, .9, 1.6)))
    mass(n, (-9.3, 9.3, y - .32, y + .3), (-9.3, 9.3, y - .02, y + .3), deck - .1, high, "f", [("f", x, z, w, h) for x, z, w, h in ups], .02, dusty=0, mended=(("f", -7.9, 7.4, 1.3, .8), ("f", 4.7, 5.3, .8, .7), ("f", -4.6, 7.0, .7, 1.2)))
    cap(n, -9.4, 9.4, f1 - .02, y, deck, soil, PLASTER, 60, 5); edge(n, -9.3, 9.3, f1, y, deck, .24, .05, sides="f"); edge(n, -9.1, 9.1, y - .02, y + .5, high, .30, .10, sides="f"); cap(n, -OUT, OUT, y - .05, y + .55, high + .14, soil, PLASTER, 40, 3)
    lean = lambda z: f0 + (f1 - f0) * (z + .3) / (deck + .3)
    for k, (x, z, w, h) in enumerate(lowly):
        with at(n, x, lean(z), z): port(n, w, h, 7 + k * 9, 1., .0)
    for k, (x, z, w, h) in enumerate(ups):
        with at(n, x, y - .32 + .30 * (z - deck + .1) / (high - deck + .1), z): port(n, w, h, 23 + k * 7, 1., .15, bars=3, shut=.4 * k)
    # The inner side of that wall, as the street sees it.
    some = [(-3.6, 1.2, 1.3, .8), (3.6, 1.2, 1.3, .8)] + [(m, 5.2, 1.1, 1.1) for m in (-5.6, -2.8, 0., 2.8, 5.6)]
    with at(n, 0, y + .5, 0, RIGHT): printed(n, -1, 0., -9., 9., 0, high, [(0., 0., 2.2, 1.6)] + [(-x, z, w, h) for x, z, w, h in some], .0, .14, foot=.3)
    for x, z, w, h in some:
        with at(n, x, y + .5, z, BACKW): window(n, w, h, wide=.17, out=.10, deep=.24, bars="cross" if w < 1.2 else "three")
    n.box((0, y + .52, 4.6), (2 * X - .7, .18, .22), .05, lin("#e9d9bf"), PLASTER, 2, .7, even=.3)
    # Buttresses, each with its foot in the sand; what blows up against them.
    for x, d, w, t in ((-4.25, 2.0, 1.25, 8.1), (4.25, 2.0, 1.25, 8.1), (-8.45, 1.5, 1.2, 6.7)):
        with at(n, x, f0 + .02): mass(n, (-w / 2, w / 2, -d, 2.7), (-w * .36, w * .36, 1.35 if t > 7 else .85, 2.7), -.3, t, "frl", (), .13, dusty=1.7, mended=(("f", 0., t * .55, .6, .8),)); q = 1.35 if t > 7 else .85; n.box((0, (q + 2.45) / 2, t + .06), (w * .72 + .16, 2.55 - q, .16), .03, STEELY, HULL, 2, .5, even=.3); row(n, (0, -d + w * .4), (0, .2), w * .52, .5, t)
    for a, b in ((-7.8, -4.9), (4.9, 8.9)): drift(n, (a, f0), (b, f0), .30, 1.2, .55)
    for x in (-4.25, 4.25): drift(n, (x - .8, f0 - 2.0), (x + .8, f0 - 2.0), .30, .8, 0., free="ab")
    row(n, (-9.4, f0 + .45), (-3., f0 + .45), .5, .6, 9.); row(n, (3., f0 + .45), (9.4, f0 + .45), .5, .6, 9.); row(n, (-X, y + .3), (-1.45, y + .3), .45); row(n, (X, y + .3), (1.45, y + .3), .45)
    # The corners: one high, with stacks; one low, with plates that give off heat.
    b = bastion(n, -1, y - 3.2, y + 3.6, 11.9, 7.0, 2.7, (("f", -10.3, 3.9, .75, .7), ("l", y + .4, 2.2, .85, .7), ("l", y + .4, 5.2, .85, .55))); t = 9.7
    for k, (u, v, r, h) in enumerate(((.3, .28, .30, 1.5), (.3, .62, .30, 1.15), (.72, .45, .20, 2.2))): vent(n, mix(b[0], b[1], u), mix(b[2], b[3], v), t, r, h, STEELY if k < 2 else GREY)
    box_(n, -9.8, y - 2.05, 7.0, 1.2, .55, .7, 0, GREY); n.ball((mix(b[0], b[1], .72), mix(b[2], b[3], .45), t + 2.36), .07, "#ff5a3a", GLOW, 6, glow=np.array([1., .12, .05]) * 14)
    b = bastion(n, 1, y - 2.9, y + 3.6, 11.7, 5.6, 0., (("f", 10.3, 2.2, .8, .7), ("r", y + .4, 2.2, .85, .7)))
    for k in range(3):
        with at(n, 10.05, b[2] + .75 + k * 1.25, 5.9): radiator(n, 1.75, 2.0, GREY, .3)
    pipe(n, [(9.0, y - .5, 6.1), (9.0, b[2] + .3, 6.1), (9.0, b[2] + .3, 5.85)], .08, HULLED); pipe(n, [(9.05, b[2] + .75, 5.95), (9.05, b[2] + 3.3, 5.95)], .07, HULLED)
    # Along the ledge and down the wall: pipes, cables, machines, a rail.
    for r, z, o, dye in ((.12, 4.62, -.62, HULLED), (.12, 4.62, -.92, HULLED), (.06, 4.90, -.50, OCHRE)): pipe(n, [(-9.2, y + o, z), (-4.95, y + o, z)], r, dye, 1.8); pipe(n, [(4.95, y + o, z), (8.9, y + o, z)], r, dye, 1.8)
    for q in (-8.6, -7.2, -5.8, 5.6, 7.0, 8.4): n.box((q, y - .72, deck + .14), (.12, .75, .34), .02, IRON, STEEL, 1)
    for x, r, dye in ((-5.35, .11, HULLED), (-5.65, .07, OCHRE), (5.30, .09, HULLED)): pipe(n, [(x, lean(-.2) - .22, -.2), (x, lean(deck) - .22, deck + .25), (x, y - .75, deck + .33)], r, dye, 1.3); [n.box((x, lean(z) - .10, z), (r * 3, .28, .05), .01, IRON, STEEL, 1) for z in (.9, 2.2, 3.5)]
    n.lathe([(0, 0), (.02, .20), (.05, .22), (.05, 0)], 20, OCHRE, PAINT, (-5.65, lean(1.3) - .50, 1.3), .5); box_(n, 7.75, lean(1.) - .28, .75, .7, .42, 1.0, 0, GREY); [n.tube([[7.75 + q, lean(.6) - .26, .8], [7.75 + q, lean(-.2) - .2, -.2]], .03, 6, SOOT, PAINT) for q in (-.2, 0., .2)]
    with at(n, -7.55, lean(1.) - .30, .62): radiator(n, 1.0, 1.7, STEELY * 1.2, .7)
    plate(n, -6.2, 3.55, .9, .55, lean(3.55) - .02, lean=-.24); plate(n, 8.3, 3.3, .6, .8, lean(3.3) - .02, lean=-.24); plate(n, -4.9, 5.1, .5, .6, y - .30, lean=-.07); plate(n, 7.9, 7.6, 1.0, .5, y - .10, lean=-.07)
    # The colony's name on a plate of steel between the inner buttresses.
    n.box((0, y - .20, 7.30), (6.4, .16, 1.46), .03, STEELY * .62, HULL, 2, .6, even=.22); [n.box((0, y - .31, 7.30 + s * .69), (6.4, .06, .07), .012, STEELY, HULL, 1, .5, even=.3) for s in (-1, 1)]; [n.ball((s * 3.08, y - .31, 7.30 + q), .035, IRON, STEEL, 5) for s in (-1, 1) for q in (-.45, 0, .45)]
    with at(n, 0, y - .25, 6.90): words(n, "FIRST LIGHT", .74, lin("#d8cdb6"))
    for x in (-2.3, 0, 2.3): n.tube([[x, y - .2, 8.12], [x, y - .82, 8.24], [x, y - .90, 8.12]], .022, 6, SOOT, PAINT); light(n, x, y - .90, 8.06, 30. if x == 0 else 18., .09)
    # The end of the glass vault: a heavy bow of steel and the posts that hold it.
    f = lambda x: RISE * np.maximum(0, 1 - (x / (BACK * 1.10)) ** 2) ** .46; bow = lambda s, k: (-BACK * 1.10 * k * np.cos(np.pi * s), TOP + .05 + RISE * k * np.sin(np.pi * s) ** .92)
    for k0, k1, y0, y1, way in ((1.045, 1.045, -.10, .55, 1), (.955, .955, -.10, .55, -1), (.955, 1.045, -.10, -.10, 0), (.955, 1.045, .55, .55, 2)):
        n.sheet(lambda u, v: (bow(u, mix(k0, k1, v))[0], y + mix(y0, y1, v), bow(u, mix(k0, k1, v))[1]), 90, 3, STEELY, HULL, rough=.5, uv=lambda u, v: (v * .6, u * 26.)); (outward if way == 1 else lambda n, m: face(n, m) if way == -1 else face(n, way=(0, -1 if way == 0 else 1, 0)))(n, (0, y + .2, TOP + 1.))
    for s in np.linspace(.04, .96, 24): a, b = bow(s, .965), bow(s, 1.035); [n.ball((mix(a[0], b[0], q), y - .11, mix(a[1], b[1], q)), .028, IRON, STEEL, 4) for q in (.1, .9)]
    n.sheet(lambda u, v: (mix(-1, 1, u) * BACK * 1.10, y + .25 + 0 * u, TOP + v * f(mix(-1, 1, u) * BACK * 1.10)), 40, 2, "#e8f4f4", GLASS)
    for x in np.linspace(-6.4, 6.4, 7): t = TOP + float(f(np.array(x))); n.box((x, y + .20, (TOP + t) / 2), (.14, .26, t - TOP), .02, STEELY, HULL, 1, .5, even=.3)
    for z in (10.9, 13.2): w = BACK * 1.08 * (1 - ((z - TOP) / RISE) ** 2.17) ** .5; n.box((0, y + .20, z), (2 * w, .18, .12), .02, STEELY, HULL, 1, .5, even=.3)


def leafed(w, h):
    """The line all round a door that fills an arched opening."""
    q, z, _ = arched(w, h, 30); return np.concatenate([q, np.linspace(w / 2, -w / 2, 9)[1:]]), np.concatenate([z, np.zeros(8)])


def between(n, a, b, y, way, dye=LIME, m=60, k=8, mat=PLASTER):
    """What lies between two arches in a wall across: a, b: what `arched` gives."""
    (q0, z0, _), (q1, z1, _) = a, b; g = lambda u, c: np.interp(u, np.linspace(0, 1, len(c)), c); n.sheet(lambda u, v: (mix(g(u, q0), g(u, q1), v), y + 0 * u, mix(g(u, z0), g(u, z1), v)), m, k, dye, mat, rough=.7); face(n, way=(0, way, 0))


def wing(n, s, y):
    """Half of a heavy door of steel whose upper corner is cut off, a small round window in it: its inner edge at x 0, the rest to the side s."""
    top = lambda x: np.minimum(2.50, 3.12 - np.asarray(x, float)); r = .15; rim = np.array([0, .008, .02, .05, .08, .10])   # (Points on a grid, so that lamps leave no star round the window; those next to its edge go onto it.)
    xs = np.concatenate([rim, np.linspace(.13, .89, 30), 1.02 - rim[::-1]])
    q, z = np.meshgrid(xs, np.arange(len(rim) + 77 + len(rim)), indexing="ij"); t = top(q); k = np.clip((z - len(rim)) / 76., 0, 1); z = np.where(z < len(rim), rim[np.minimum(z, len(rim) - 1).astype(int)], np.where(z < len(rim) + 77, .13 + k * (t - .26), t - rim[::-1][np.clip(z - len(rim) - 77, 0, len(rim) - 1).astype(int)]))
    d = np.hypot(q - .5, z - 1.62); near = np.abs(d - r) < .016; q, z = np.where(near, .5 + (q - .5) * r / np.maximum(d, .01), q), np.where(near, 1.62 + (z - 1.62) * r / np.maximum(d, .01), z); i = np.arange(q.size).reshape(q.shape); keep = np.hypot((q[:-1, :-1] + q[1:, 1:]) / 2 - .5, (z[:-1, :-1] + z[1:, 1:]) / 2 - 1.62) > r; a, b, c, e = i[:-1, :-1][keep], i[1:, :-1][keep], i[:-1, 1:][keep], i[1:, 1:][keep]
    edge = lambda x, h: np.minimum(np.minimum(x, 1.02 - x), np.minimum(h, top(x) - h)); off = lambda x, h: .060 - .018 * smooth(.10, .08, edge(x, h)) * smooth(.008, .02, edge(x, h)) - .03 * smooth(.008, 0., edge(x, h)); h = .004; gx, gz = [np.clip(v, -1.2, 1.2) for v in ((off(q + h, z) - off(q - h, z)) / (2 * h), (off(q, z + h) - off(q, z - h)) / (2 * h))]
    for f in (-1, 1):
        n.add(np.stack([s * q, y + f * off(q, z), z], -1).reshape(-1, 3), np.stack([-s * gx, f + 0 * gx, -gz], -1).reshape(-1, 3), np.concatenate([np.stack([a, b, e], 1), np.stack([a, e, c], 1)])[:, ::(1 if s * f < 0 else -1)], lin("#6e7274"), PAINT, .55, uv=np.stack([q, z], -1).reshape(-1, 2))
        hoop(n, (s * .5, y + f * .06, 1.62), r + .012, .028, IRON, STEEL, "y", 28, 7); [n.ball((s * .5 + np.cos(q) * (r + .055), y + f * .064, 1.62 + np.sin(q) * (r + .055)), .012, IRON, STEEL, 4) for q in np.linspace(0, TAU, 11)[:-1]]
        n.box((s * .5, y + f * .062, .22), (.86, .02, .26), .008, HULLED, HULL, 1, .4, even=.2); [n.box((s * .51, y + f * .068, z), (.88, .05, .10), .015, lin("#595d60"), PAINT, 1, .5, even=.2) for z in (.62, 1.16, 2.02)]; n.box((s * .51, y + f * .062, .89), (.90, .02, .16), .006, OCHRE, PAINT, 1, .6, even=.2); n.tube([[s * .12, y + f * .06, .98], [s * .12, y + f * .12, 1.0], [s * .12, y + f * .12, 1.38], [s * .12, y + f * .06, 1.40]], .016, 7, HULLED, STEEL, .3)
    n.sheet(lambda u, v: (s * .5 + np.cos(u * TAU) * r * v, y + 0 * u, 1.62 + np.sin(u * TAU) * r * v), 26, 1, "#e8f4f4", GLASS); n.sheet(lambda u, v: (s * .5 + np.cos(u * TAU) * r, y + (v - .5) * .12, 1.62 + np.sin(u * TAU) * r), 28, 2, DARK, PAINT, shut=True); face(n, (s * .5, y, 1.62))
    n.sheet(lambda u, v: (0 * u + s * .004, y + (u - .5) * .12, v * 2.50), 3, 12, INK, PAINT, rough=.6); face(n, way=(-s, 0, 0))


def porch(n, a):
    """What stands round the outer door (at y a): a block of earth with a deep throat of steel, frame behind frame."""
    f, b, top = a - 1.55, NEAR - 1.2, 4.75; soil = lin("#8a5a44"); y = lambda z: f + .62 * (z + .3) / (top + .3)
    mass(n, (-3.35, 3.35, f, b), (-2.8, 2.8, f + .62, b), -.3, top, "frl", [("f", 0., 0., 3.24, 3.12, .62)], .20, dusty=2., mended=(("f", 2.5, 1.2, .9, .7), ("f", -2.55, 2.8, .7, 1.2)), lid=soil); edge(n, -2.8, 2.8, f + .62, b, top, .26, .08, sides="frl")
    collar(n, [(3.76, f + .75), (3.76, f - .14), (3.12, f - .14, OCHRE * .9), (3.0, f - .14), (3.0, f + .34), (2.78, f + .36), (2.78, f + .74), (2.56, f + .76), (2.56, a - .22), (2.32, a - .20), (2.32, a - .05, SOOT), (2.12, a - .05, SOOT), (2.04, a - .01, SOOT), (1.96, a - .02), (1.96, a + .05)], STEELY)
    q, z, o = gate(3.44, m=26); [n.ball((q[k], f - .155, z[k] + (.12 if k in (0, len(q) - 1) else 0)), .030, IRON, STEEL, 5) for k in range(0, len(q), 2)]
    n.box((0, (f + a) / 2 - .30, .0), (3.0, a - f + .7, .07), .02, SOOT, HULL, 1, .7, even=.3); [n.box((0, u, .040), (2.7, .035, .022), .005, STEELY, STEEL, 1, .6, even=.4) for u in np.arange(f - .5, a - .05, .11)]
    for s in (-1, 1):   # In the throat: lamps on both sides, the cylinders that push the doors, a box to open it with.
        n.box((s * 1.36, f + .55, 1.55), (.05, .10, 1.5), .02, CREAM, GLOW, 1, glow=WARM * 5.); lamp(n, s * 1.05, f + .45, 1.7, 34., .2); n.box((s * 1.385, f + .55, 1.55), (.04, .22, 1.7), .02, SOOT, HULL, 1, .5, even=.3)
        n.tube([[s * 1.22, a - .42, .15], [s * 1.22, a - .42, 1.2]], .075, 12, GREY, HULL, .4); n.tube([[s * 1.22, a - .42, 1.2], [s * 1.22, a - .42, 1.95]], .040, 9, HULLED, STEEL, .2); [n.box((s * 1.25, a - .42, u), (.16, .20, .14), .02, IRON, STEEL, 1) for u in (.12, 1.2, 1.98)]
        row(n, (s * 1.98, f + .3), (s * 1.98, a + .1), .50, .35, 4.7); row(n, (s * 2.8, f + .5), (s * 2.8, b), .55, .5, 4.7); drift(n, *(((3.35, f), (3.35, b - .9)) if s > 0 else ((-3.35, b - .9), (-3.35, f))), .42, 1.1, .3, free="a" if s > 0 else "b"); drift(n, *(((1.9, f), (3.35, f)) if s > 0 else ((-3.35, f), (-1.9, f))), .26, .8, 0., free="ab")
        pipe(n, [(s * 3.0, y(-.2) - .12, -.2), (s * 3.0, y(3.7) - .12, 3.7), (s * 2.3, y(4.) - .10, 4.05), (s * 2.3, y(top) + .4, 5.0), (s * 2.3, NEAR - .9, 5.0)], .085, HULLED if s > 0 else OCHRE, 1.4)
    n.box((2.2, y(1.3) - .10, 1.32), (.36, .22, .52), .03, STEELY, HULL, 2, .5); n.box((2.2, y(1.3) - .22, 1.42), (.22, .02, .16), .005, "#bff0d0", GLOW, 1, glow=np.array([.3, .9, .5]) * .8); [n.box((2.2 + u * .07, y(1.3) - .22, 1.22), (.04, .03, .05), .008, c, PAINT, 1) for u, c in ((-1, OCHRE), (0, GREY), (1, RUST))]
    n.box((0, f + .02, 3.72), (1.5, .34, .20), .04, SOOT, HULL, 2, .5, even=.3); n.box((0, f - .02, 3.61), (1.3, .20, .03), .01, CREAM, GLOW, 1, glow=WARM * 8.); lamp(n, 0, f - .35, 3.45, 90., .2)
    for s in (-1, 1): n.tube([[s * .95, f + .75, top + .36], [s * .95, b - .5, top + .36]], .27, 20, HULLED * .8, HULL, .45); [n.ball((s * .95, u, top + .36), .269, HULLED * .8, HULL, 10, .45, k=(1, .55, 1)) for u in (f + .75, b - .5)]; [n.tube(np.stack([s * .95 + np.cos(w) * .282, np.full(20, u), top + .36 + np.sin(w) * .282], 1), .022, 5, IRON, STEEL, shut=True) for u in (f + 1.3, b - 1.1) for w in (np.linspace(0, TAU, 21)[:-1],)]; [n.box((s * .95, u, top + .08), (.5, .12, .18), .02, IRON, STEEL, 1, .5, even=.3) for u in (f + 1.3, b - 1.1)]
    pipe(n, [(.95, b - .1, top + .36), (.95, NEAR - .3, top + .36)], .06, OCHRE); pipe(n, [(-.95, b - .1, top + .36), (-.95, NEAR - .3, top + .36)], .06, OCHRE); vent(n, 2.2, f + 1.5, top, .17, .8); n.ball((-2.3, f + .9, top + .42), .08, "#ff9a3a", GLOW, 6, glow=np.array([1., .45, .08]) * 9); n.tube([[-2.3, f + .9, top], [-2.3, f + .9, top + .36]], .05, 8, SOOT, PAINT)


def lock(n):
    """Two doors and a short round way between them."""
    n.zone = 0; w, h = 2.1, 1.5; a, b = LOCK, NEAR; mid = (0, (a + b) / 2, 1.2); far = 2 * h + np.pi * w
    n.sheet(lambda u, v: (mix(-w, w, u), mix(a - .04, b + .24, v), .016 + 0 * u), 16, 24, DARK, PAINT, rough=.6); face(n, way=(0, 0, 1))
    for x in np.arange(-w + .1, w, .10): n.box((x, (a + b) / 2, .012), (.012, b - a - .2, .03), .003, IRON, STEEL, 1, .5, even=.6)
    for q in np.arange(a + .2, b, .30): n.box((0, q, .014), (2 * w - .1, .012, .022), .003, IRON, STEEL, 1, .5, even=.6)
    line = lambda u: np.interp(u * far, [0, h, h + np.pi * w, far], [0, 1, 2, 3])
    def tun(k): return lambda u, v: (np.where(line(u) < 1, -w * k, np.where(line(u) > 2, w * k, -w * k * np.cos(np.clip(line(u) - 1, 0, 1) * np.pi))), mix(a, b, v), np.where(line(u) < 1, h * line(u), np.where(line(u) > 2, h * (3 - line(u)), h + w * k * np.sin(np.clip(line(u) - 1, 0, 1) * np.pi))))
    n.sheet(tun(1.), 80, 24, LIME, PLASTER, rough=.7); face(n, mid)
    for y in (a + .02, (a + b) / 2, b - .25):   # Ribs of steel round it, inside and out.
        for k, r in ((.985, .045),): q = np.linspace(0, 1, 50); x, _, z = tun(k)(q, 0 * q); n.tube(np.stack([x, np.full(50, y), z], -1), r, 7, STEELY, HULL, .4)
    way = gate(2.0, m=30); out = arched(2 * w * 1.10, h, 30, 1.)
    between(n, out, way, b - .3, -1); between(n, out, way, a + .3, 1)
    porch(n, a); [light(n, 0, q, h + w - .12, 34., .12) for q in (a + 1.1, b - 1.2)]
    for y0, y1, w_, dye in ((b - .32, b + .17, 1.94, STEELY), (b + .33, b + .52, 1.94, STEELY), (b + .15, b + .35, 2.10, INK), (a - .03, a + .07, 1.96, STEELY), (a + .21, a + .32, 1.96, STEELY), (a + .05, a + .23, 2.10, INK)): q, z, _ = gate(w_, m=30); n.sheet(lambda u, v: (np.interp(u, np.linspace(0, 1, len(q)), q), mix(y0, y1, v), np.interp(u, np.linspace(0, 1, len(z)), z)), 60, 5, dye, rough=.7); face(n, mid)   # (The sides of both openings, and the dark slit out of which the wings come.)
    for y, to in ((b + .165, 1), (b + .335, -1), (a + .065, 1), (a + .215, -1)): between(n, gate(1.92, m=30), gate(2.16, m=30), y, to, INK, 60, 2, PAINT)
    with at(n, 0, b + .5, 0, BACKW): reveal(n, gate(2.0, m=44), .28, .10, .06)
    # A bench, lockers and air on one side, tanks and hoses on the other.
    with at(n, w - .42, (a + b) / 2, 0, LEFT):
        for k in range(4): x = -1.35 + k * .9; n.box((x, 0, 1.0), (.84, .46, 1.9), .03, HULLED if k != 2 else OCHRE, HULL if k != 2 else PAINT, 2, .4, even=.4); [n.box((x, -.235, 1.5 + q * .07), (.4, .012, .025), .004, DARK, PAINT, 1) for q in range(4)]; n.tube([[x + .3, -.23, .95], [x + .3, -.27, .97], [x + .3, -.27, 1.12], [x + .3, -.23, 1.14]], .012, 5, IRON, STEEL)
        block(n, -1.8, 1.8, -.25, .3, 2.)
    with at(n, -w + .32, (a + b) / 2, 0, RIGHT):
        for k in range(5): x = -1.5 + k * .34; n.lathe([(.12, 0), (.12, .10), (.16, .14), (1.05, .14), (1.16, .09), (1.20, .035), (1.30, .035), (1.31, 0)], 18, OCHRE if k % 2 else BLUE, PAINT, (x, 0, 0), .35, evened=14); n.tube([[x, 0, 1.28], [x + .04, .05, 1.5], [x + .1, .10, 1.62]], .012, 5, IRON, STEEL)
        n.box((-.82, 0, .06), (1.9, .36, .12), .02, IRON, STEEL, 1); n.tube([[-1.7, -.16, .8], [.05, -.16, .8]], .018, 6, IRON, STEEL); n.box((1.05, .0, .45), (1.5, .40, .07), .02, BAMBOO, WOODEN, 2, .5, even=.4); [n.box((1.05 + s * .6, 0, .22), (.06, .34, .44), .01, IRON, STEEL, 1) for s in (-1, 1)]; [n.lathe([(0, 0), (0, .10), (.02, .13), (.10, .12), (.13, .09), (.14, 0)], 16, CREAM, PAINT, (1.05 + q, 0, .49), .3) for q in (-.4, .35)]; n.lathe([(0, 0), (.02, .13), (.12, .16), (.24, .13), (.29, .05), (.295, 0)], 22, CREAM, PAINT, (1.05, 0, .49), .25); [n.sheet(lambda u, v: (1.05 + q + np.sin((u - .5) * 2.1) * k, -np.cos((u - .5) * 2.1) * k, .49 + h * mix(.34, .76, v)), 14, 6, DARK, PAINT, rough=.06) and face(n, way=(0, -1, 0)) for q, k, h in ((0., .162, .29), (-.4, .128, .14), (.35, .128, .14))]; block(n, -1.75, .1, -.18, .3, 1.3, .22); block(n, .3, 1.8, -.2, .3, .6, .24)
        n.box((1.05, .22, 1.45), (.7, .06, .45), .02, DARK, PAINT, 1); [n.box((1.05 + q * .2, .185, 1.47), (.14, .02, .2), .004, lin(c), GLOW, 1, glow=np.array(gl)) for q, c, gl in ((-1, "#ffd9a0", (.9, .5, .2)), (0, "#bff0d0", (.2, .8, .4)), (1, "#ffd9a0", (.9, .5, .2)))]
    for s in (-1, 1): row(n, (s * w * 1.08, a), (s * w * 1.08, b), .30, .4, 4.); row(n, (s * 1.42, a + .1), (s * 2.3, a + .1), .40, .3, 4.)
    for k, y in enumerate((a + .14, NEAR + .25)):   # The doors: two wings each, which draw aside into the wall.
        for s in (-1, 1): n.zone = 3 + 2 * k + (s > 0); wing(n, s, y)
    n.zone = 0


# --- The landing place and the ways ----------------------------------------------------------------------------------------------------------------------
def lander(n, x, y):
    """His own small ship, made for work: tanks in the open round a burnt foot, plates that keep the fire of the engines from them, four heavy legs, an angular cabin with deep slits to look out of, a steep stair let down."""
    a0 = 1.35; HULL_, burnt = lin("#a39e94"), lin("#1c1a19")
    def scorched(x, y, z): k = smooth(3.4, 1.2, z + .35 * np.sin(np.arctan2(y, x) * 9.) * np.sin(np.arctan2(y, x) * 4. + 1.)); return mix(lin("#6b655d"), burnt, k[..., None])
    def plates(x, y, z): a = np.arctan2(y, x); k = .75 * smooth(4.5, 3.1, z + .5 * np.sin(a * 7.) * np.sin(a * 3. + .6)); return mix(HULL_ * (.93 + .07 * np.sin(z * 4.1 + np.round(a * 1.27) * 2.))[..., None], lin("#4d443c"), k[..., None])
    with at(n, x, y, .03, a0 + np.pi / 2):   # (Its front, with the hatch, looks to the colony.)
        # Below: the shield against the heat, the burnt skirt, the engines.
        n.lathe([(1.22, 0), (1.24, 1.0), (1.32, 1.9), (1.50, 2.62), (1.62, 2.72), (1.66, 2.6)], 56, burnt, HULL, rough=.9, evened=26); facets(n, [(1.42, octa(2.98, 2.98, 1.30)), (2.12, octa(2.72, 2.72, 1.18))], scorched, HULL, .8, .2, False); facets(n, [(2.10, octa(2.62, 2.62, 1.12)), (2.16, octa(2.62, 2.62, 1.12))], SOOT, HULL, .8)
        for k in range(8): p, q = octa(3.0, 3.0, 1.31)[[k, (k + 1) % 8]], octa(2.73, 2.73, 1.18)[[k, (k + 1) % 8]]; n.tube([[*p[0], 1.42], [*q[0], 2.13]], .035, 6, SOOT, HULL, .6); n.tube([[*p[0], 1.42], [*p[1], 1.42]], .035, 6, burnt, HULL, .7)
        for q in ((-1.05, -.95), (1.05, -.95), (-1.05, .95), (1.05, .95)): n.lathe([(1.36, .16), (1.16, .20), (.94, .37), (.68, .52), (.50, .60), (.49, .57), (.68, .48), (.94, .33), (1.2, .14)], 30, lin("#2e2a28"), STEEL, (*q, 0), .5, evened=18); [n.lathe([(z, r), (z + .015, r + .022), (z + .03, r)], 26, IRON, STEEL, (*q, 0), .4) for z, r in ((.62, .545), (.84, .435), (1.0, .335))]
        # Between: a dark core, and tanks held in straps on all four sides.
        facets(n, [(2.1, octa(1.55, 1.55, .5)), (3.12, octa(1.55, 1.55, .5))], SOOT, HULL, .7, .35, False)
        for w in (RIGHT, BACKW, LEFT):
            with at(n, 0, 0, 0, w):
                for s in (-1, 1): n.lathe([(2.14, 0), (2.16, .22), (2.24, .40), (2.36, .52), (2.50, .56), (2.76, .56), (2.90, .52), (3.02, .40), (3.09, .22), (3.10, 0)], 34, (HULLED if w != BACKW else OCHRE) * .9, HULL if w != BACKW else PAINT, (s * .62, -1.98, 0), .4, evened=22); [n.lathe([(z, .56), (z, .585), (z + .06, .585), (z + .06, .56)], 34, IRON, STEEL, (s * .62, -1.98, 0), .4) for z in (2.46, 2.74)]
                pipe(n, [(-.62, -2.44, 2.24), (.62, -2.44, 2.24)], .04, HULLED, 9.); pipe(n, [(0, -2.44, 2.24), (0, -2.44, 3.1)], .05, OCHRE, 9.); n.box((0, -2.42, 2.68), (.20, .14, .34), .03, SOOT, HULL, 2, .6)
        for s in (-1, 1): n.box((s * .98, -2.02, 2.62), (.95, 1.0, .9), .06, lin("#5d5850"), HULL, 2, .6, even=.25); [n.box((s * .98, -2.54, 2.42 + q * .13), (.7, .03, .05), .01, SOOT, HULL, 1) for q in range(4)]
        # Over them a deck, and on it the cabin: flat plates, no round thing about it.
        facets(n, [(3.10, octa(2.74, 2.74, 1.20)), (3.30, octa(2.74, 2.74, 1.20))], lin("#5d5850"), HULL, .6, .3); facets(n, [(3.30, octa(2.36, 2.36, .98)), (5.15, octa(2.22, 2.22, .92)), (6.28, octa(1.42, 1.42, .60)), (6.52, octa(1.30, 1.30, .55))], plates, HULL, .45)
        for z, r, c in ((3.34, 2.37, .985), (5.15, 2.235, .925), (6.28, 1.435, .605)): p = octa(r, r, c); [n.tube([[*p[k], z], [*p[(k + 1) % 8], z]], .035, 6, STEELY, HULL, .5) for k in range(8)]
        for a, b, z0, z1 in ((2.375, 2.235, 3.3, 5.15), (2.235, 1.435, 5.15, 6.28)): p, q = octa(a, a, .98 if z0 < 4 else .92), octa(b, b, .92 if z0 < 4 else .60); [n.tube([[*p[k], z0], [*q[k], z1]], .03, 6, STEELY, HULL, .5) for k in range(8)]
        lean = np.arctan2(.80, 1.13)
        for w in (HERE, RIGHT, LEFT):   # Slits of thick glass in the sloping plates, each under a brow of steel.
            with at(n, 0, 0, 0, w), at(n, 0, -1.86, 5.66, np.pi / 2, 1., lean), at(n, turn=-np.pi / 2):
                n.box((0, -.03, 0), (1.78, .14, .72), .04, STEELY * .8, HULL, 2, .5, even=.25); n.sheet(lambda u, v: ((u - .5) * 1.5, -.108 + 0 * u, (v - .5) * .44), 10, 4, (.31, 1., 0.), ROOM, uv=lambda u, v: ((u - .5) * 1.5, .9 + (v - .5) * .44)); face(n, way=(0, -1, 0)); [n.box((q, -.13, 0), (.05, .08, .5), .012, SOOT, HULL, 1, .6) for q in (-.76, -.26, .26, .76)]; [n.box((0, -.13 - .06 * (q > 0), q * .27), (1.7, .10 + .12 * (q > 0), .07), .015, STEELY * .8, HULL, 1, .5, even=.3) for q in (-1, 1)]; [n.ball((s * .85, -.105, q), .02, IRON, STEEL, 4) for s in (-1, 1) for q in (-.28, -.1, .1, .28)]
        for k in range(4):   # On its four cut-off corners small engines that turn it, and plates that can be taken off.
            with at(n, 0, 0, 0, np.pi / 4 + k * np.pi / 2):
                n.box((0, -2.66, 4.45), (.74, .30, .60), .05, SOOT, HULL, 2, .6, even=.25); [n.lathe([(0, .05), (.13, .12), (.14, .10), (.02, .03)], 12, IRON, STEEL, (s * .20, -2.72, 4.02), .5) for s in (-1, 1)]
                for s in (-1, 1):
                    with at(n, s * .36, -2.68, 4.45, 0, 1., s * np.pi / 2): n.lathe([(0, .05), (.13, .11), (.14, .09), (.02, .03)], 12, IRON, STEEL, rough=.5)
                n.box((0, -2.635, 3.68), (1.0, .06, .46), .015, HULL_ * .8, HULL, 1, .5, even=.25); [n.ball((s * .44, -2.67, 3.68 + q * .18), .018, IRON, STEEL, 4) for s in (-1, 1) for q in (-1, 1)]
                # The leg: a beam and two struts outside the skirt, a cylinder that takes the shock, a broad foot.
                n.tube([[0, -2.66, 3.06], [0, -3.52, 1.22]], .16, 8, lin("#6a655d"), HULL, .5); n.box((0, -2.74, 3.0), (.50, .34, .30), .04, SOOT, HULL, 1, .6, even=.3); n.tube([[0, -3.44, 1.42], [0, -3.78, .22]], .095, 12, HULLED, STEEL, .3); n.tube([[0, -3.36, 1.62], [0, -3.56, 1.12]], .20, 10, SOOT, HULL, .5)
                for s in (-1, 1): n.tube([[s * .92, -2.60, 3.02], [s * .06, -3.40, 1.50]], .070, 8, SOOT, HULL, .5); n.box((s * .92, -2.66, 3.02), (.24, .22, .22), .03, SOOT, HULL, 1, .6, even=.3)
                n.lathe([(-.02, 0), (-.02, .66), (.05, .68), (.10, .60), (.15, .26), (.30, .18), (.34, 0)], 8, lin("#4a4038"), HULL, (0, -3.82, 0), .7); pipe(n, [(.19, -2.78, 2.9), (.19, -3.40, 1.55)], .022, SOOT, 9., PAINT); stop(n, 0, -3.66, .55, 2.)
        # The hatch and its stair.
        n.box((0, -2.36, 4.28), (1.42, .30, 1.98), .06, STEELY * .8, HULL, 2, .5, even=.25); n.box((0, -2.50, 4.28), (1.20, .10, 1.80), .05, SOOT, PAINT, 2, .6, even=.25); n.sheet(lambda u, v: ((u - .5) * .92, -2.556 + 0 * u, mix(3.42, 5.10, v)), 8, 14, (.30, 1., 0.), ROOM, uv=lambda u, v: ((u - .5) * .92, v * 1.7)); face(n, way=(0, -1, 0)); [n.ball((s * .66, -2.52, q), .022, IRON, STEEL, 4) for s in (-1, 1) for q in np.linspace(3.45, 5.12, 7)]
        with at(n, .60, -2.55, 4.26, -1.95): n.box((.55, 0, 0), (1.0, .10, 1.72), .04, HULL_ * .8, HULL, 2, .5, even=.25); [n.box((.55, -.07, q), (.84, .04, .08), .012, SOOT, HULL, 1) for q in (-.55, 0, .55)]; hoop(n, (.55, -.12, .28), .13, .016, IRON, STEEL, "y", 18, 5)
        n.box((-.95, -2.46, 4.5), (.26, .12, .40), .03, SOOT, PAINT, 2); n.box((-.95, -2.525, 4.56), (.14, .02, .12), .004, "#bff0d0", GLOW, 1, glow=np.array([.3, .9, .5]) * .8); n.box((0, -2.92, 3.26), (1.3, .66, .07), .015, IRON, STEEL, 1, .5, even=.3)
        for k in range(11): n.box((0, -3.28 - k * .215, 3.24 - (k + 1) * .268), (1.0, .24, .04), .008, IRON, STEEL, 1, .5, even=.4); n.box((0, -3.395 - k * .215, 3.255 - (k + 1) * .268), (1.0, .03, .03), .006, OCHRE, PAINT, 1)
        for s in (-1, 1): n.tube([[s * .54, -3.16, 3.20], [s * .54, -5.70, .04]], .055, 6, STEELY, HULL, .5); n.tube([[s * .54, -2.62, 4.28], [s * .54, -3.22, 4.26], [s * .54, -5.62, 1.10], [s * .54, -5.70, .10]], .026, 8, OCHRE, PAINT, .5); [n.tube([[s * .54, q, 3.20 + (q + 3.16) * 1.244], [s * .54, q, 4.26 + (q + 3.22) * 1.317]], .018, 6, OCHRE, PAINT, .5) for q in (-3.4, -4.1, -4.8, -5.4)]
        row(n, (0, -2.5), (0, -5.35), .5); light(n, 0, -2.70, 5.34, 60., .09)
        with at(n, 0, 2.36, 3.55, BACKW): radiator(n, 2.5, 1.5, GREY)
        for s in (-1, 1): rail(n, [(s * 2.55, -1.0, 3.3), (s * 2.55, 1.0, 3.3)], .8, OCHRE); [n.tube([[s * 1.42, -.45, z], [s * (1.42 + .10), 0, z], [s * 1.42, .45, z]], .02, 6, OCHRE, PAINT) for z in (6.36,)]
        n.lathe([(6.50, .86), (6.54, .92), (6.74, .92), (6.80, .84), (6.80, .66), (6.70, .62), (6.70, 0)], 40, SOOT, HULL, rough=.5, evened=18); [n.box((np.cos(a) * .88, np.sin(a) * .88, 6.80), (.18, .14, .10), .02, IRON, STEEL, 1, turn=a) for a in np.linspace(0, TAU, 7)[:-1]]
        n.tube([[.95, .75, 6.5], [1.05, .85, 8.7]], .018, 6, STEELY, PAINT); n.tube([[-.95, .8, 6.4], [-1.15, .95, 7.3]], .035, 6, IRON, STEEL); n.sheet(lambda u, v: (-1.15 + np.cos(u * TAU) * .40 * v, .95 - .10 - .10 * v * v, 7.35 + np.sin(u * TAU) * .40 * v), 24, 4, CREAM, PAINT, shut=True); face(n, way=(0, -1, 0)); stop(n, 0, 0, 2.3, 7.)


def pad(n):
    x, y = PAD; n.zone = 0; r = 8.2; dye = lin("#8b7466")
    for k in range(3):   # slabs in three rings, printed and joined
        r0, r1 = (.0, 2.9, 5.6)[k], (2.86, 5.56, 7.55)[k]; many = (1, 10, 16)[k]
        for q in range(many): a0, a1 = q * TAU / many + k * .2, (q + 1) * TAU / many + k * .2; g = .02 / max(r1, 1.) if many > 1 else 0; tone = dye * n.r.uniform(.84, 1.12); n.sheet(lambda u, v: (x + np.cos(mix(a0 + g, a1 - g, u)) * mix(r0, r1, v), y + np.sin(mix(a0 + g, a1 - g, u)) * mix(r0, r1, v), .034 + 0 * u), 64 if many == 1 else 14, 12, lambda u, v: tuple(c * (1 - .55 * np.exp(-(mix(r0, r1, v) / 2.2) ** 2)) * (1 - .25 * np.exp(-((mix(r0, r1, v) - 3.4) / .9) ** 2)) for c in tone), PLASTER, rough=.8, shut=many == 1); face(n, way=(0, 0, 1))
    n.lathe([(-.12, 8.32), (.02, 8.26), (.06, 8.18), (.06, 7.72), (.04, 7.58), (.0, 7.55)], 96, lin("#7d6e62"), PLASTER, (x, y, 0), .9); n.sheet(lambda u, v: (x + np.cos(u * TAU) * 7.6 * v, y + np.sin(u * TAU) * 7.6 * v, .010 + 0 * u), 40, 4, INK * .5, CLAY, shut=True); face(n, way=(0, 0, 1))
    n.sheet(lambda u, v: (x + np.cos(u * TAU) * mix(6.35, 6.62, v), y + np.sin(u * TAU) * mix(6.35, 6.62, v), .040 + 0 * u), 120, 1, CREAM * .62, PAINT, rough=.8, shut=True); face(n, way=(0, 0, 1))
    for q in range(16): a = q * TAU / 16 + .05; n.sheet(lambda u, v: (x + np.cos(a + (u - .5) * .20) * mix(6.85, 7.3, v), y + np.sin(a + (u - .5) * .20) * mix(6.85, 7.3, v), .041 + 0 * u), 6, 1, OCHRE * .8, PAINT, rough=.8); face(n, way=(0, 0, 1))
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
    container(n, 27.4, -36.6, .06, BLUE); container(n, 24.3, -36.9, .02, OCHRE, True); container(n, 30.8, -33.5, 1.45, RUST); container(n, 27.5, -36.5, .10, lin("#8f8a7d"), z=2.60 + Z(27.4, -36.6))
    for k, (x, y, d) in enumerate(((21.2, -35.2, BLUE), (20.55, -35.5, BLUE), (20.9, -34.55, OCHRE), (20.2, -34.8, BLUE), (19.6, -35.3, RUST))): drum(n, x, y, Z(x, y), d); stop(n, x, y, .32, .9)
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
    for k, (x, y, z, t) in enumerate(((5.9, -15.9, 0, .1), (6.7, -15.8, 0, -.1), (6.25, -15.85, .31, .05), (7.7, -16.1, 0, .4))): crate(n, (x, y, z), (.7, .5, .3), t, ("lid",)); stop(n, x, y, .45, .5)
    with at(n, -7.4, -19.6, z_(-7.4, -19.6)):
        n.lathe([(-.1, .42), (.14, .38), (.20, .12), (.22, .07)], 24, PALE, PLASTER, rough=.8); n.tube([[0, 0, .1], [0, 0, 7.2]], [.06, .035], 9, FRAME, PAINT, .35); n.ball((0, 0, 7.26), .08, OCHRE, PAINT, 8, .3); stop(n, 0, 0, .3, 3.); hue = lambda u, v: tuple(np.where(v < .34, a, np.where(v < .66, b, c)) for a, b, c in zip(BLUE * .9, CREAM, RUST))
        for f in (0, 1): n.sheet(lambda u, v: (.05 + 2.3 * u, .16 * np.sin(u * 8 + v) * u + .006 * f, 7.05 - 1.35 * v - .10 * u * u), 40, 16, hue, CLOTH, rough=.85, sway=lambda u, v: u * .9); face(n, way=(0, -1 + 2 * f, 0))
    # On the left side: water and air in tanks, and rows of panels that take the sun.
    for k, y in enumerate((24.4, 27.4, 30.4)): tank(n, -12.6, y, 1.2, 3.2 + .4 * (k == 1)); pipe(n, [(-11.5, y, .55), (-10.2, y, .55), (-9.1, y, .55)], .08)
    for k, x in enumerate((-17.5, -23.5, -29.5)): [solar(n, x, y, 11.7) for y in (-6., 8.)]
    box_(n, -14.2, 15.6, z_(-14.2, 15.6) - .05, 1.8, 1.1, 1.9, .05); [n.box((-14.2 + q * .4, 15.03, 1.2), (.3, .02, .5), .01, DARK, PAINT, 1) for q in (-1, 0, 1)]; block(n, -15.1, -13.3, 15., 16.2, 2., .4); mast(n, -15.2, -17.4)
    pipe(n, [(-14.2, 15., .22), (-13.0, 14., .12), (-10.8, 13.2, .12), (-9.3, 13.2, .3)], .05, INK, 9., PAINT)
    # On the right, by the wall.
    for y, k in ((3.2, 0), (15.6, 1), (33.2, 2)):
        for q in range(2 + k % 2): crate(n, (11.0 + .1 * q, y - .5 + q * .95, z_(11., y)), (.8, .8, .55), .1 * q, ("lid",)); stop(n, 11.0, y - .5 + q * .95, .5, .7)
    drum(n, 11.1, 16.9, z_(11.1, 16.9), BLUE); stop(n, 11.1, 16.9, .32, .9)


def hut(n, x, y, r, seed=0):
    """A round house of the first years, printed in one go; its door looks to the town."""
    a = np.arctan2(-14. - y, 11. - x); z = z_(x, y) - .05; g = np.random.default_rng(seed + 3); b = lambda q: r * np.maximum(1e-4, 1 - (np.clip(q, 0, r * .8599) / (r * .86)) ** 2.3) ** .5; top = r * .78; eyes = [(da * r, 1.35, .84, .001) for da in (-1.25, -.65, .65, 1.25, 2.3, -2.3)]
    with at(n, x, y, z, a):
        printed(n, -1, 0., -np.pi * r, np.pi * r, -.3, top, [(0., 0., 1.5, 1.5)] + [(m, f, w * 1.02, h) for m, f, w, h in eyes], 0., .24, high=.23, dye=RED * g.uniform(.85, 1.1), dusty=1.8, bend=b)
        for m, f, w, h in eyes:
            da = m / r; rz = float(b(np.array(f)))
            with at(n, np.cos(da) * rz * .985, np.sin(da) * rz * .985, f - .46, da + np.pi / 2): porthole(n, .40, STEELY)
        rt = float(b(np.array(top))); n.lathe([(top - .1, rt + .02), (top - .05, rt + .16), (top + .10, rt + .16), (top + .16, rt), (top + .16, rt * .9), (top + .45, rt * .62), (top + .62, rt * .2), (top + .64, 0)], 40, lin("#a5876c"), PLASTER, rough=.7, evened=24); n.lathe([(top + .5, .3), (top + 1.2, .3), (top + 1.25, .42), (top + 1.4, .42), (top + 1.6, 0)], 18, IRON, STEEL, rough=.4)
        for k in range(3): da = 1.75 + k * .1; pipe(n, [(np.cos(da) * float(b(np.array(q))) * 1.01 + np.cos(da) * .1, np.sin(da) * float(b(np.array(q))) * 1.01 + np.sin(da) * .1, q) for q in np.linspace(.0, top, 9)], .05, HULLED, 1.6) if k != 1 else None
        with at(n, r * .985, 0, 0, np.pi / 2):   # Its own small lock, sticking out.
            n.sheet(lambda u, v: (np.cos(u * np.pi) * 1.25, mix(-1.7, .8, v), 1.35 + np.sin(u * np.pi) * 1.25), 40, 14, RED, PRINT, rough=.85, uv=lambda u, v: (v * 2.5, u * 3.9)); outward(n, (0, 0, 1.2)); [(n.sheet(lambda u, v: (s * 1.25 + 0 * u, mix(-1.7, .8, u), mix(-.2, 1.35, v)), 14, 12, RED, PRINT, rough=.85, uv=lambda u, v: (u * 2.5, v)), outward(n, (0, 0, .8))) for s in (-1, 1)]
            between(n, arched(2.5, 1.35, 30, 1.), arched(1.2, 1.35, 30), -1.7, -1)
            with at(n, 0, -1.7, 0): reveal(n, arched(1.2, 1.35, 30), .17, .09, .35, STEELY, HULL, .5); q, zz = leafed(1.2, 1.35); n.sheet(lambda u, v: (np.interp(u, np.linspace(0, 1, len(q)), q) * v, .2 + 0 * u, .9 + (np.interp(u, np.linspace(0, 1, len(zz)), zz) - .9) * v), 40, 10, pick(n, BLUE, OCHRE, GREY), PAINT, rough=.55); face(n, way=(0, -1, 0)); hoop(n, (0, .18, 1.35), .20, .03, IRON, STEEL, "y", 22, 6); n.sheet(lambda u, v: (np.cos(u * TAU) * .19 * v, .19 + 0 * u, 1.35 + np.sin(u * TAU) * .19 * v), 22, 2, (.5, 1., 0), ROOM, uv=lambda u, v: (np.cos(u * TAU) * .19 * v, .5 + np.sin(u * TAU) * .19 * v), shut=True); face(n, way=(0, -1, 0)); hoop(n, (.4, .12, 1.0), .08, .014, IRON, STEEL, "y", 14, 5); n.box((0, -.5, .06), (1.9, 1.0, .16), .04, TAN, PLASTER, 2, .75, even=.3)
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
    n = Net(23); LAMPS.clear(); STOPS.clear(); wide, long, high = HOUSE; sand(n, ((0, -30., 30., -30., 30., .3),)); n.parts[-1]["n"][:] = (0, 0, 1.); n.parts[-1]["p"][:, 2] = -.02
    with at(n, turn=int(os.environ.get("WAY", 0)) * np.pi / 2): hall(n, wide, long, high)   # (WAY: which way its door looks, in quarter turns; each has its own light.)
    # The machine: a frame on four wheels that goes along the house; its head goes across.
    n.zone = 7; w = 8.4; keep = len(STOPS)   # (It stands beside for its light; the page puts it where it works.)
    n.push((44., 0, 0))
    for s in (-1, 1):
        n.box((s * w, 0, 3.9), (.30, .34, 6.9), .04, OCHRE, PAINT, 2, .35, even=.4); [n.tube([[s * w, y, .55], [s * w, y * .12, 3.8]], .10, 9, OCHRE, PAINT, .35) for y in (-1.5, 1.5)]; n.box((s * w, 0, .58), (.34, 3.5, .30), .05, IRON, STEEL, 2, .4, even=.4); n.box((s * (w + .32), .1, 1.45), (.36, .8, 1.1), .05, HULLED, HULL, 2, .4, even=.3); n.box((s * (w + .51), .1, 1.65), (.02, .4, .3), .004, DARK, PAINT, 1)
        for y in (-1.45, 1.45):
            with at(n, s * w, y, .42, 0, 1., np.pi / 2): n.lathe([(-.18, 0), (-.18, .32), (-.14, .41), (.14, .41), (.18, .32), (.18, 0)], 30, DARK * .5, PAINT, rough=.85, evened=16); n.lathe([(-.20, 0), (-.20, .19), (.20, .19), (.20, 0)], 18, OCHRE, PAINT, rough=.4); [n.box((np.cos(a) * .405, np.sin(a) * .405, 0), (.05, .035, .32), .008, DARK * .4, PAINT, 1, .9, turn=a) for a in np.linspace(0, TAU, 19)[:-1]]; [bolts(n, .11, 6, q, .016) for q in (-.21, .21)]
        with at(n, s * (w - .18), .28, 0, RIGHT * -s): ladder(n, 0, -.02, .7, 7.2, .34, FRAME)
        light(n, s * (w - .5), -.4, 6.62, 0., .12, 12.)
    for z in (6.9, 7.5): n.box((0, 0, z), (2 * w + .5, .16, .14), .02, OCHRE, PAINT, 1, .35, even=.4)
    for q in np.linspace(-w + .2, w - .7, 20): n.tube([[q, 0, 6.95], [q + .43, 0, 7.45]], .035, 6, OCHRE, PAINT, .35); n.tube([[q, 0, 7.45], [q, 0, 6.95]], .025, 5, OCHRE, PAINT, .35)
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
    n = nave.street(); g = n.r; hides = lambda q, zone: q["zone"].fill(zone) if isinstance(q["zone"], np.ndarray) else q.update(zone=zone)
    for q in n.parts:
        if np.abs(q["p"][:, 0]).min() > 5.15 and q["p"][:, 2].max() < 4.75: hides(q, INNER)
    for part in (shell, lock, pad, field, yard, far):
        first = len(n.parts); part(n); print("  ", part.__name__, sum(len(q["t"]) for q in n.parts), flush=True)
        for q in n.parts[first:] if part in (shell, pad, field, yard) else (): p = q["p"]; p[:, 2].max() < 9.2 and p[:, 1].max() < FAR - .6 and (np.abs(p[:, 0]).min() > 8.6 or p[:, 1].max() < NEAR + .1) and hides(q, OUTER)
    n.zone = 0; way(n, [(5.4, -30.2), (3.2, -26.5), (.9, -22.), (0., -18.7)]); way(n, [(1.4, -20.2), (5.5, -22.), (10.4, -21.2), (12.6, -16.5), (12.9, -8.)]); way(n, [(12.9, -8.), (12.6, 6.), (12.9, 20.), (12.7, 34.), (12.9, 45.)], 1.4); way(n, [(9.8, -29.8), (15., -26.8), (20.5, -27.)], 1.4)
    for x, y in ((3.6, -27.6), (-3.2, -22.5), (3.7, -19.), (13.2, -25.), (14.2, -14.), (14.1, -1.), (14.1, 14.), (14.1, 31.), (24.6, -27.2), (-12.6, 7.), (-20.4, 48.)): post(n, x, y, 34.)
    sand(n, ((0, -14., 48., -48., 40., .25), (1, -14., 48., 40., 60., .4), (1, 48., 80., -48., 60., .5), (1, -52., -14., -48., 60., .5), (ENDS, -52., 104., 60., 164., 1.3), (ENDS, -200., -52., 60., 230., 3.), (ENDS, 104., 200., 60., 230., 3.), (ENDS, -52., 104., 164., 230., 3.), (ENDS, -200., -52., -140., 60., 2.), (ENDS, 80., 200., -140., 60., 3.), (ENDS, -52., 80., -140., -48., 2.)), ((-8.9, 8.9, NEAR - 1.1, FAR + .1), (-2.2, 2.2, LOCK - .1, NEAR)))
    taken = np.array([[s[0], -s[1], s[2]] for s in STOPS])   # Stones; none where he may build, none in a thing that stands there.
    for q in range(1100):
        x, y = g.uniform(-60, 90), g.uniform(-66, 112); s = .03 + .34 * g.uniform() ** 5 + .03 * (abs(x) > 40)
        if abs(x) < 11.8 and -20 < y < 52 or np.hypot(x - PAD[0], y - PAD[1]) < 9.8 or abs(x - 1) < 3 and -36 < y < -12 or 11 < x < 15 and -24 < y < 47 or trodden(np.array([x]), np.array([y]))[0][0] > .05 or (np.hypot(taken[:, 0] - x, taken[:, 1] - y) < taken[:, 2] + s * 1.5 + .3).any(): continue
        if FIELD[0] - 1 < x < FIELD[1] + 1 and FIELD[2] - 1 < y < FIELD[3] + 1: s = min(s, .06)
        n.zone = 0 if -48 < y < 40 and 8 < x < 48 else 1; rock(n, x, y, s)
        if s > .2: stop(n, x, y, s * 1.1, s * .8)
    for x, y, s in ((-7.6, -23., 1.1), (-9.4, -21.8, .6), (-6.6, -24.6, .4), (18.0, -39.5, 1.3), (-13.2, -4.4, .8), (50., -12., 1.9), (52.9, -10.2, 1.0), (49.4, -14.4, .5), (55., 44., 1.7), (57., 42.4, .7), (-15., 34.6, 1.1), (-6., -41., .9), (-4.6, -42.2, .5), (70., 20., 2.6), (74., 23., 1.4), (-34., -36., 2.4), (-31., -38., 1.2), (-30., 30., 1.6), (30., 70., 2.2), (33., 68., 1.)): n.zone = 0 if -48 < y < 40 and x > 8 else 1; rock(n, x, y, s); stop(n, x, y, s * 1.15, s)
    return n


street = {"house": house}.get(os.environ.get("SCENE"), town)
if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), "stops", len(STOPS), f"{time.time() - t:.1f} s"); [print("zone", z, "triangles", int((j["zone"][j["t"][:, 0]] == z).sum())) for z in range(10)]
