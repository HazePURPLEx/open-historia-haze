# Open Historia — made worlds: houses for a red world, cast round from its own earth, as one meets them on foot (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Not part of the game. The shapes of grow/homes.js, which shows them from the air, made for eye height with the means of town.py: thick rounded shells, windows as deep bands under a brow, light from above, sand against their feet.
# Each stands with its middle at 0, 0 and its door towards -y. kinds.py has them in its list; zones as there.
from kinds import *

EARTH, BROW = lin("#9c5638"), lin("#cdbb9c")   # (The earth of the town's own walls: `mass` has the same.)


def cast(n, rows, dye=EARTH, sides=None, dusty=0., runs=.35, fine=.2, mat=PRINT):
    """A round wall laid down by a machine, along rows of (height, radius) from below; what has run down it is darker, and sand has blown up it `dusty` metres high."""
    q = np.array(rows, float); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); wide = q[:, 1].max(); m = max(2, int(round(s[-1] / fine))); sides = sides or int(np.clip(wide * TAU / .34, 28, 110)); w = n.r.uniform(0, 9); z0, z1 = q[0, 0], q[-1, 0]
    at_ = lambda u, v: (np.interp(v * s[-1], s, q[:, 0]), np.interp(v * s[-1], s, q[:, 1]) + .020 * np.sin(u * TAU * 5 + v * 4 + w) * np.sin(v * 7 + w))
    def look(u, v):
        z, a = at_(u, v)[0], u * TAU * wide; tone = smooth(-.3, .9, np.sin(z * 1.9 + .5 * np.sin(u * TAU * 2 + w))); c = mix(dye, dye * np.array([1.16, 1.24, 1.3]), .45 * tone[..., None]); run = smooth(.45, .95, np.sin(u * TAU * 17 + np.sin(z * 2 + w)) * .6 + .5 * np.sin(u * TAU * 7 + w)) * smooth(0., .8, v); c = c * (1 - runs * run[..., None])
        if dusty: c = mix(c, lin("#b0623a") * 1.1, (smooth(1., .1, (z - max(z0, 0.)) / dusty + .35 * np.sin(u * TAU * 9 + w) * np.sin(u * TAU * 4)) * .8)[..., None])
        return c[..., 0], c[..., 1], c[..., 2]
    n.sheet(lambda u, v: (np.cos(u * TAU) * at_(u, v)[1], np.sin(u * TAU) * at_(u, v)[1], at_(u, v)[0]), sides, m, look, mat, rough=.88, shut=True, uv=lambda u, v: (u * TAU * wide, v * s[-1])); return n


def lip(n, r, z, out=.14, high=.24, dye=BROW):
    """The pale brow over a band of windows: what keeps falling sand and the high sun off."""
    for a, b, m in (((z, r - .46), (z, r + out), 3), ((z, r + out), (z + high, r + out + .02), 2), ((z + high, r + out + .02), (z + high + .05, r - .04), 2)):
        n.sheet(lambda u, v: (np.cos(u * TAU) * mix(a[1], b[1], v), np.sin(u * TAU) * mix(a[1], b[1], v), mix(a[0], b[0], v)), int(np.clip(r * TAU / .34, 28, 110)), m, dye * (.8 if a[0] == b[0] else 1.), PLASTER, rough=.75, shut=True, uv=lambda u, v: (u * TAU * r, v * .4)); (face(n, way=(0, 0, -1)) if a[0] == b[0] else outward(n, (0, 0, z)) if a[1] == r + out else face(n, way=(0, 0, 1)))


def bands(n, r, z, high=1.0, free=0., piers=3, lively=.62):
    """Windows right round the house, set back under its brow. free: how far to both sides of the door there are none."""
    many = int(round(TAU * r / 1.35 / piers)) * piers; inner = r - .42; step = TAU / many; a0 = -np.pi / 2 + step / 2
    n.sheet(lambda u, v: (np.cos(u * TAU) * mix(r + .05, inner - .05, v), np.sin(u * TAU) * mix(r + .05, inner - .05, v), z + 0 * u), many * 4, 2, BROW * .85, PLASTER, rough=.8, shut=True, uv=lambda u, v: (u * TAU * r, v * .5)); face(n, way=(0, 0, 1))
    if free: d = free / r + step * 1.1; n.sheet(lambda u, v: (np.cos(-np.pi / 2 + mix(-d, d, u)) * (r - .03), np.sin(-np.pi / 2 + mix(-d, d, u)) * (r - .03), z + high * v), 14, 5, EARTH * .95, PRINT, rough=.88, uv=lambda u, v: (u * 2 * d * r, v * high)); outward(n, (0, 0, z + .5))   # (Beside the door the wall is whole.)
    for k in range(many):
        a = a0 + k * step; off = abs((a + np.pi / 2 + np.pi) % TAU - np.pi); big = k % piers == 0
        if off * r < free: continue
        with at(n, np.cos(a) * r, np.sin(a) * r, z, a + np.pi / 2):   # Its frame: x along the wall, y inwards.
            if big: n.box((0, .16, high / 2), (.46, .72, high + .06), .09, EARTH * n.r.uniform(.86, 1.), PRINT, 2, .88, even=.3)
            else: n.box((0, .30, high / 2), (.07, .16, high), .015, STEELY, HULL, 1, .5, even=.5)
        b = a + step
        if abs((b + np.pi / 2 + np.pi) % TAU - np.pi) * r < free: continue
        kind = n.r.uniform(); arc = lambda u, q=inner: (np.cos(mix(a, b, u)) * q, np.sin(mix(a, b, u)) * q); hang = n.r.choice([.22, .30, .36, .6]); lit = n.r.uniform(.45, 1.15) if kind < lively else .10; down = n.r.choice([0., 0., .25, .45]) if kind < lively else 0.
        n.sheet(lambda u, v: (*arc(u), z + v * high), 18, 6, CREAM if kind < lively else "#20262c", GLOW, glow=lambda u, v: tuple(c * lit * (.35 + .75 * v) * np.where(np.abs(u - .5) > hang, .42 + .16 * np.sin(u * 95), 1.) for c in WARM)); face(n, (0, 0, z + .5)); q = n.parts[-1]; q["n"] = -q["n"]; q["t"] = q["t"][:, ::-1]
        if down: n.sheet(lambda u, v: (*arc(u, inner + .05), z + high * (1 - v * down)), 4, 6, GREY * .9, HULL, rough=.5); outward(n, (0, 0, z + .5))
        x, y = arc(np.array([0., .5, 1.]), inner + .03); n.tube(np.stack([x, y, np.full(3, z + .06)], 1), .035, 5, STEELY, HULL)


def porch_(n, y, dye=STEELY, deep=2.4, lamp_=True):
    """The lock of a house, a short vault that sticks out: its face at `y`."""
    with at(n, 0, y, 0):
        n.zone = 3; w = 1.28; h = 1.32; n.sheet(lambda u, v: (np.cos(u * np.pi) * w, mix(0, deep, v), h + np.sin(u * np.pi) * w), 34, int(deep / .22), EARTH, PRINT, rough=.85, uv=lambda u, v: (v * deep, u * 4.0)); outward(n, (0, deep / 2, 1.2))
        for s in (-1, 1): n.sheet(lambda u, v: (s * w + 0 * u, mix(0, deep, u), mix(-.35, h, v)), int(deep / .25), 9, EARTH * .97, PRINT, rough=.85, uv=lambda u, v: (u * deep, v * 1.7)); outward(n, (0, deep / 2, .8))
        between(n, arched(2 * w, h, 30, 1.), arched(1.2, 1.35, 30), 0., -1, BROW)
        reveal(n, arched(1.2, 1.35, 30), .17, .09, .35, STEELY, HULL, .5); q, zz = leafed(1.2, 1.35); n.sheet(lambda u, v: (np.interp(u, np.linspace(0, 1, len(q)), q) * v, .2 + 0 * u, .9 + (np.interp(u, np.linspace(0, 1, len(zz)), zz) - .9) * v), 40, 10, dye, PAINT, rough=.55, uv=lambda u, v: (np.interp(u, np.linspace(0, 1, len(q)), q) * v, .9 + (np.interp(u, np.linspace(0, 1, len(zz)), zz) - .9) * v)); face(n, way=(0, -1, 0))
        hoop(n, (0, .18, 1.42), .20, .03, IRON, STEEL, "y", 22, 6); n.sheet(lambda u, v: (np.cos(u * TAU) * .19 * v, .17 + 0 * u, 1.42 + np.sin(u * TAU) * .19 * v), 20, 2, CREAM, GLOW, glow=lambda u, v: tuple(c * 1.6 for c in WARM), shut=True); face(n, way=(0, -1, 0)); hoop(n, (.40, .12, 1.0), .08, .014, IRON, STEEL, "y", 14, 5)
        for wide, y0, y1, out_ in ((2 * w + .18, -.14, .12, True), (2 * w - .3, -.14, .02, False)):   # A pale rim round its mouth, down to the ground.
            q, zz, _ = arched(wide, h, 30, 1.); g = lambda u, c: np.interp(u, np.linspace(0, 1, len(c)), c); n.sheet(lambda u, v: (g(u, q), mix(y0, y1, v), g(u, zz)), 60, 2, BROW, PLASTER, rough=.75); (outward if out_ else face)(n, (0, 0, 1.))
        between(n, arched(2 * w + .18, h, 30, 1.), arched(2 * w - .3, h, 30, 1.), -.14, -1, BROW, 60, 2)
        n.box((0, -.55, .04), (2.0, 1.1, .18), .04, TAN, PLASTER, 2, .75, even=.3); n.zone = 4
        if lamp_: n.tube([[0, .0, 2.72], [0, -.42, 2.80], [0, -.50, 2.72]], .022, 6, IRON, STEEL); light(n, 0, -.50, 2.64, 40., .10)
        row(n, (-w, .1), (-w, deep), .3, .4); row(n, (w, .1), (w, deep), .3, .4); stop(n, 0, .5, .7)


def drifts(n, r, seed=0., free=1.5, high=.42):
    """Sand blown up against a round foot; none before the door."""
    gap_ = free / r; w = np.linspace(-np.pi / 2 + gap_, -np.pi / 2 + TAU - gap_, max(28, int(r * 9))); i = np.arange(len(w)); ends = np.minimum(1, np.minimum(i, i[::-1]) / 4); bank(n, np.stack([np.cos(w), np.sin(w)], 1) * r, (high + .16 * np.sin(w * 3 + seed) + .05 * np.sin(w * 11)) * (.3 + .7 * ends), 1.1 + .35 * np.sin(w * 2 + seed), False, 0., .26); [stop(n, np.cos(a) * (r - .2), np.sin(a) * (r - .2), .45) for a in np.linspace(0, TAU, max(10, int(r * 8)) + 1)[:-1]]


def pebble(n, r, floors, h=2.85, door=True, dye=None, crown=True, earth=None):
    """A round house, each storey a smaller stone on the one below."""
    earth = EARTH * n.r.uniform(.9, 1.08) if earth is None else earth; wide = lambda k: r * np.sqrt(max(.05, 1 - (k / (floors + .8)) ** 2)); n.zone = 3; cast(n, [(-.5, r * 1.07), (.1, r * 1.045), (.55, r * 1.02), (.85, r)], earth, dusty=1.3); drifts(n, r * 1.03, r, 1.5 if door else 0.)
    for k in range(floors):
        z, w, up = .85 + k * h, wide(k), wide(k + 1); up = min(w * .93, up); n.zone = 3; bands(n, w, z, 1.0, 1.45 if door and not k else 0.); n.zone = 3; lip(n, w, z + 1.0); t = np.linspace(0, 1, 9); q = z + 1.27 + (h - 1.27) * np.sin(t * np.pi / 2) ** .9; cast(n, [(a, mix(w + .03, up, 1 - np.cos(c * np.pi / 2))) for a, c in zip(q, t)], earth * (1 + .03 * (k % 2)))
    z, w = .85 + floors * h, min(wide(floors - 1) * .93, wide(floors)); n.zone = 3
    if crown:
        cast(n, [(z, w), (z + w * .16, w * .84), (z + w * .25, w * .58)], earth); n.lathe([(z + w * .20, w * .66), (z + w * .24, w * .68), (z + w * .24 + .22, w * .66), (z + w * .24 + .24, w * .52), (z + w * .2, w * .5)], 44, BROW, PLASTER, rough=.7); y, q = z + w * .24 + .12, w * .55
        n.zone = 3; n.sheet(lambda u, v: (np.cos(u * TAU) * q * np.cos(v * np.pi / 2), np.sin(u * TAU) * q * np.cos(v * np.pi / 2), y + q * .5 * np.sin(v * np.pi / 2)), 30, 7, CREAM, GLOW, glow=lambda u, v: tuple(c * (.55 + .25 * v) for c in WARM), shut=True); n.zone = 4
        for a in np.linspace(0, TAU, 9)[:-1]: b = np.linspace(0, np.pi / 2, 7); n.tube(np.stack([np.cos(a) * (q + .03) * np.cos(b), np.sin(a) * (q + .03) * np.cos(b), y + (q * .5 + .03) * np.sin(b)], 1), .035, 5, FRAME, PAINT)
        n.ball((0, 0, y + q * .5 + .03), .11, IRON, STEEL, 6); hoop(n, (0, 0, y + q * .36), q * .72, .03, FRAME, PAINT, "z", 30, 5)
    if door: porch_(n, -r - 1.25, pick(n, BLUE, OCHRE, GREY, SEA) if dye is None else dye)
    return wide, z


def climbs(n, r, z, a, dye=HULLED, thick=.055):
    """Two pipes up the side of a house and over its first brow."""
    for k, (d, c) in enumerate(((0., dye), (.16 / r * 1.4, SEA))): x, y = np.cos(a + d), np.sin(a + d); n.zone = 4; pipe(n, [(x * (r + .30), y * (r + .30), -.3), (x * (r + .30), y * (r + .30), z - .3 * k), (x * (r - .5), y * (r - .5), z + .35 - .3 * k)], thick * (1 - .2 * k), c, 1.3)
def chest(n, r, a, *what):
    """What stands against its wall: a tank, drums, boxes."""
    for k, one in enumerate(what):
        b = a + k * 1.25 / r; x, y = np.cos(b) * (r + .95), np.sin(b) * (r + .95); n.zone = 4
        if one == "tank": n.lathe([(-.1, .50), (.12, .52), (1.35, .52), (1.55, .36), (1.62, 0)], 26, HULLED, HULL, (x, y, 0), .45, evened=10); band(n, x, y, .52, .9, .12, OCHRE, PAINT)
        if one == "drum": drum(n, x, y, 0., pick(n, BLUE, OCHRE, RUST))
        if one == "box": box_(n, x, y, 0., 1.0, .7, .8, b + np.pi / 2)
        stop(n, x, y, .6, 1.4)


# --- The houses -----------------------------------------------------------------------------------------------------------------------------------------
def small(n): pebble(n, 3.3, 1); climbs(n, 3.3, 2.1, .5); chest(n, 3.4, 2.5, "tank"); n.zone = 4; vent(n, 1.5, 1.1, 3.6, .14, .8)
def round_(n): wide, z = pebble(n, 4.5, 2); climbs(n, 4.5, 2.1, 2.7); chest(n, 4.6, .35, "drum", "box"); n.zone = 4; vent(n, -1.3, 2.0, z, .16, .8); n.tube([[1.7, 1.6, z - .1], [1.7, 1.6, z + 2.3]], .025, 6, FRAME, PAINT); red_lamp(n, 1.7, 1.6, z + 2.35, .06)
def tall(n): wide, z = pebble(n, 5.4, 4); climbs(n, 5.4, 2.1, .2); chest(n, 5.5, 2.9, "tank", "tank"); n.zone = 4; vent(n, -1.0, 1.6, z + .1, .16, .7); n.tube([[1.3, 1.3, z - .1], [1.3, 1.3, z + 3.0]], .03, 6, FRAME, PAINT); red_lamp(n, 1.3, 1.3, z + 3.05, .07)


def long_(n, half=3.9, long=7.0):
    """A long vault, half sunk: a skin of earth on ribs, glass along its ridge and at its ends."""
    h = 4.5; f = lambda t, k=1.: (-np.cos(t * np.pi) * half * k, np.maximum(0, np.sin(t * np.pi)) ** .8 * h * k); earth = EARTH * n.r.uniform(.92, 1.06); n.zone = 3
    for a, b in ((0., .42), (.58, 1.)):
        w = n.r.uniform(0, 9)
        def look(u, v): z = f(mix(a, b, u))[1]; tone = smooth(-.3, .9, np.sin(z * 1.9 + .5 * np.sin(v * 7 + w))); run = smooth(.4, .95, np.sin(v * 41 + np.sin(z * 2)) * .6 + .5 * np.sin(v * 17 + w)); c = mix(earth, earth * np.array([1.16, 1.24, 1.3]), .45 * tone[..., None]) * (1 - .28 * run[..., None]); c = mix(c, lin("#b0623a") * 1.1, (smooth(1., .1, z / 1.3 + .3 * np.sin(v * 23 + w)) * .8)[..., None]); return c[..., 0], c[..., 1], c[..., 2]
        n.sheet(lambda u, v: (f(mix(a, b, u))[0], mix(-long, long, v), f(mix(a, b, u))[1] - .02), 22, int(long * 2 / .3), look, PRINT, rough=.88, uv=lambda u, v: (v * 2 * long, mix(a, b, u) * 11.)); outward(n, (0, 0, .5))
    n.sheet(lambda u, v: (f(mix(.42, .58, u))[0] * .99, mix(-long, long, v), f(mix(.42, .58, u))[1] - .07), 6, 24, CREAM, GLOW, glow=lambda u, v: tuple(c * (.55 + .2 * np.sin(v * 31)) for c in WARM)); face(n, way=(0, 0, 1)); n.zone = 4
    for t in (.42, .58): x, z = f(np.array(t)); n.box((float(x), 0, float(z) + .02), (.22, 2 * long, .16), .04, STEELY, HULL, 1, .5, even=.4)
    for y in np.linspace(-long, long, 9)[1:-1]: x, z = f(np.linspace(.42, .58, 5)); n.tube(np.stack([x, np.full(5, y), z], 1), .035, 5, FRAME, PAINT)
    n.zone = 3; t = np.linspace(0, 1, 29)
    for k, y in enumerate(np.linspace(-long, long, 6)): x, z = f(t, 1.015); rim = k in (0, 5); n.tube(np.stack([x, np.full(29, y), z - (.35 * (np.abs(t - .5) > .499))], 1), .24 if rim else .17, 10, BROW if rim else earth * .9, PLASTER if rim else PRINT, .8)
    for s in (-1, 1):   # The ends: a wall of light behind bars, set back under the rim.
        y = s * (long - .75); n.sheet(lambda u, v: (f(u)[0] * .98, y + 0 * u, mix(1.0, np.maximum(1.0, f(u)[1]), v)), 30, 8, CREAM, GLOW, glow=lambda u, v: tuple(c * (.75 + .35 * np.sin(u * 19) * np.sin(u * 7)) * (.5 + .5 * v) for c in WARM)); face(n, way=(0, s, 0)); n.sheet(lambda u, v: (mix(-half, half, u), y + s * .06 + 0 * u, mix(-.35, 1.02, v)), 26, 7, earth, PRINT, rough=.88, uv=lambda u, v: (u * 2 * half, v * 1.4)); face(n, way=(0, s, 0)); n.box((0, y + s * .08, 1.04), (2 * half - .3, .34, .12), .03, BROW, PLASTER, 1, .75, even=.35)
        for x in (-2.6, -1.3, 0., 1.3, 2.6): top = h * (1 - (x / half) ** 2) ** .4; n.box((x, y + s * .05, (1. + top) / 2), (.11, .18, top - 1.), .02, STEELY, HULL, 1, .5, even=.5)
        n.box((0, y + s * .05, 2.75), (2 * half * .78, .18, .11), .02, STEELY, HULL, 1, .5, even=.5)
    for s in (-1, 1):
        for y in (-3.9, 0., 3.9):
            with at(n, s * (half * .99 + .10), y + .55, 1.0, RIGHT if s > 0 else LEFT): eye(n, 1.15, .75, deep=.56, out=.30); n.box((0, .36, .84), (1.45, .5, .17), .03, STEELY, HULL, 1, .5, even=.4)
        line = np.stack([np.full(24, s * (half + .02)), np.linspace(-long + .2, long - .2, 24)[::s]], 1); i = np.arange(24); bank(n, line, (.38 + .12 * np.sin(i * .8 + s)) * np.minimum(1, np.minimum(i, i[::-1]) / 3), 1.2 + .3 * np.sin(i * .5), False, 0., .26); row(n, (s * (half - .25), -long), (s * (half - .25), long), .45, .6)
    row(n, (-half, long - .7), (half, long - .7), .45, .6); row(n, (-half, -long + .7), (half, -long + .7), .45, .6); porch_(n, -long - .7, pick(n, BLUE, OCHRE, GREY)); n.zone = 4; vent(n, 1.9, 3.6, 3.7, .17, 1.1)
    with at(n, -half - 1.0, 5.2): n.lathe([(-.1, .50), (.12, .52), (1.35, .52), (1.55, .36), (1.62, 0)], 26, HULLED, HULL, rough=.45, evened=10); stop(n, 0, 0, .6, 1.5)


def ring_(n, R=6.0):
    """Homes dug into their own bank of earth like a small crater: windows look out over the bank, and in its lee a garden under glass."""
    earth = EARTH * .98; n.zone = 3; cast(n, [(-.4, R + 2.6), (.10, R + 2.15), (.75, R + 1.1), (1.25, R + .12)], SAND * .9, runs=.08, mat=SAND_); bands(n, R, 1.25, 1.0, 1.5); n.zone = 3; lip(n, R, 2.25); cast(n, [(2.52, R + .03), (2.95, R - .05), (3.5, R - .5), (3.95, R - 1.15)], earth); r = R - 1.3; z = 3.98
    n.lathe([(z - .06, r + .18), (z + .20, r + .18), (z + .22, r - .12), (1.6, r - .12)], 60, BROW, PLASTER, rough=.7, evened=14); n.sheet(lambda u, v: (np.cos(u * TAU) * (r - .1) * v, np.sin(u * TAU) * (r - .1) * v, 2.6 + .08 * np.sin(u * TAU * 3) * v), 48, 10, lambda u, v: tuple(mix(a, b, np.clip(.5 + .5 * np.sin(u * 31) * np.sin(v * 13), 0, 1)) for a, b in zip(lin("#55702c"), lin("#6f8738"))), SAND_, rough=.95, shut=True); face(n, way=(0, 0, 1)); [stop(n, np.cos(a) * (R + .9), np.sin(a) * (R + .9), .75) for a in np.linspace(0, TAU, 49)[:-1]]
    high = 2.5; on = lambda a, e: (np.cos(a) * np.cos(e) * r, np.sin(a) * np.cos(e) * r, z + .2 + np.sin(e) * high); n.zone = 4
    for a in np.linspace(0, TAU, 13)[:-1]: b = np.linspace(0, np.pi / 2, 9); n.tube(np.stack(np.broadcast_arrays(*on(a, b)), 1), .05, 6, FRAME, PAINT, .42)
    for e in (.02, .42, .85): x, y, q = on(np.linspace(0, TAU, 41), e); n.tube(np.stack(np.broadcast_arrays(x, y, q), 1), .04, 6, FRAME, PAINT, .42)
    n.ball((0, 0, z + .2 + high), .2, IRON, STEEL, 7); n.zone = 5; n.sheet(lambda u, v: on(u * TAU, v * np.pi / 2), 48, 10, "#e8f4f4", GLASS, shut=True); outward(n, (0, 0, z)); n.zone = 6
    for x, y, hh, q in ((-1.6, 1.4, 3.0, 1.15), (1.9, .9, 2.8, 1.05), (.1, -1.9, 2.6, 1.0)): tree(n, (x, y, 2.6), hh, q, "#e08a2c", 8, 130)
    for _ in range(16): a, q = n.r.uniform(0, TAU), np.sqrt(n.r.uniform(.1, .9)) * (r - .6); L.mound(n, (np.cos(a) * q, np.sin(a) * q, 2.8), n.r.uniform(.25, .5), .35, 40, .12, 0.)
    lamp(n, 0, 0, 5.0, 90., .8); porch_(n, -R - 2.5, BLUE, 3.6)


def homes(n):
    """What one builds: three round houses grown together and a garden under glass, one door for all."""
    earth = EARTH * 1.0
    with at(n, -1.7, 2.5): pebble(n, 4.35, 3, door=False, earth=earth)
    with at(n, 3.65, -.6): pebble(n, 2.95, 2, door=False, earth=earth * 1.07)
    with at(n, 0., -3.4): pebble(n, 2.75, 1, dye=BLUE, earth=earth * .94)
    x, y, r, h = 4.15, 4.7, 2.35, 2.5
    with at(n, x, y):
        n.zone = 3; cast(n, [(-.4, r + .2), (.3, r + .12), (.75, r + .05)], earth, dusty=1.2); drifts(n, r + .15, 2., 0., .3); n.lathe([(.72, r + .12), (.86, r + .12), (.88, r - .2), (.4, r - .2)], 44, BROW, PLASTER, rough=.7); greens(n, -r * .62, r * .62, -r * .62, r * .62, .62, 18); n.zone = 6; tree(n, (0, .2, .5), 2.4, .9, "#e08a2c", 7, 110); n.zone = 4; on = lambda a, e: (np.cos(a) * np.cos(e) * r, np.sin(a) * np.cos(e) * r, .84 + np.sin(e) * h)
        for a in np.linspace(0, TAU, 9)[:-1]: n.tube(np.stack(np.broadcast_arrays(*on(a, np.linspace(0, np.pi / 2, 8))), 1), .04, 6, FRAME, PAINT, .42)
        for e in (.02, .5, .95): n.tube(np.stack(np.broadcast_arrays(*on(np.linspace(0, TAU, 33), e)), 1), .035, 6, FRAME, PAINT, .42)
        n.zone = 5; n.sheet(lambda u, v: on(u * TAU, v * np.pi / 2), 36, 8, "#e8f4f4", GLASS, shut=True); outward(n, (0, 0, 1.)); lamp(n, 0, 0, 2.6, 30., .4)
    n.zone = 4; vent(n, -2.9, 4.2, 9.5, .16, .8); n.tube([[-.4, 3.6, 9.3], [-.4, 3.6, 12.2]], .025, 6, FRAME, PAINT); red_lamp(n, -.4, 3.6, 12.25, .06)


# --- What the larger buildings take from the houses -------------------------------------------------------------------------------------------------------
def vaulted(n, x, half, y0, y1, h, dye=EARTH, ribs=5, front=True):
    """One long vault of earth, glass along its ridge, its ends under pale rims; front: whether its front is a wall of light, else left open."""
    f = lambda t, k=1.: (x - np.cos(t * np.pi) * half * k, np.maximum(0, np.sin(t * np.pi)) ** .72 * h * k); long = y1 - y0; w = n.r.uniform(0, 9); t = np.linspace(0, 1, 29); n.zone = 3
    def look(u, v, a, b): z = f(mix(a, b, u))[1]; tone = smooth(-.3, .9, np.sin(z * 1.9 + .5 * np.sin(v * 7 + w))); run = smooth(.4, .95, np.sin(v * 41 + np.sin(z * 2)) * .6 + .5 * np.sin(v * 17 + w)); c = mix(dye, dye * np.array([1.16, 1.24, 1.3]), .45 * tone[..., None]) * (1 - .28 * run[..., None]); return tuple(np.moveaxis(c, -1, 0))
    for a, b in ((0., .40), (.60, 1.)): n.sheet(lambda u, v: (f(mix(a, b, u))[0], mix(y0, y1, v), f(mix(a, b, u))[1] - .02), 22, int(long / .3), lambda u, v: look(u, v, a, b), PRINT, rough=.88, uv=lambda u, v: (v * long, mix(a, b, u) * (half + h) * 1.5)); outward(n, (x, (y0 + y1) / 2, .5))
    n.sheet(lambda u, v: (f(mix(.40, .60, u))[0], mix(y0, y1, v), f(mix(.40, .60, u))[1] - .08), 8, 30, CREAM, GLOW, glow=lambda u, v: tuple(c * (.75 + .25 * np.sin(v * 31)) for c in WARM)); face(n, way=(0, 0, 1)); n.zone = 4
    for q in (.40, .5, .60): a, z = f(np.array(q)); n.box((float(a), (y0 + y1) / 2, float(z) + .02), (.18, long, .15), .03, STEELY, HULL, 1, .5, even=.4)
    for y in np.linspace(y0, y1, 11)[1:-1]: a, z = f(np.linspace(.40, .60, 7)); n.tube(np.stack([a, np.full(7, y), z], 1), .035, 5, FRAME, PAINT)
    n.zone = 3
    for k, y in enumerate(np.linspace(y0, y1, ribs)): a, z = f(t, 1.012); rim = k in (0, ribs - 1); n.tube(np.stack([a, np.full(29, y), z - .35 * (np.abs(t - .5) > .499)], 1), .26 if rim else .18, 10, BROW if rim else dye * .9, PLASTER if rim else PRINT, .8)
    for s in (-1, 1) if front else (1,):
        y = y0 + .7 if s < 0 else y1 - .7; n.sheet(lambda u, v: (f(u)[0], y + 0 * u, mix(1.1, np.maximum(1.1, f(u)[1]), v)), 30, 8, CREAM, GLOW, glow=lambda u, v: tuple(c * (.75 + .35 * np.sin(u * 19) * np.sin(u * 7)) * (.5 + .5 * v) for c in WARM)); face(n, way=(0, s, 0)); n.sheet(lambda u, v: (x + mix(-half, half, u), y + s * .06 + 0 * u, mix(-.35, 1.12, v)), 20, 7, dye, PRINT, rough=.88, uv=lambda u, v: (u * 2 * half, v * 1.4)); face(n, way=(0, s, 0)); n.box((x, y + s * .08, 1.14), (2 * half - .3, .34, .12), .03, BROW, PLASTER, 1, .75, even=.35)
        for a in np.linspace(-.66, .66, 5) * half: top = h * (1 - (a / half) ** 2) ** .36; n.box((x + a, y + s * .05, (1.1 + top) / 2), (.11, .18, top - 1.1), .02, STEELY, HULL, 1, .5, even=.5)
        n.box((x, y + s * .05, h * .62), (2 * half * .76, .18, .11), .02, STEELY, HULL, 1, .5, even=.5)
    for s in (-1, 1): row(n, (x + s * (half - .3), y0), (x + s * (half - .3), y1), .5, .6)
    row(n, (x - half, y1 - .7), (x + half, y1 - .7), .5, .6); front and row(n, (x - half, y0 + .7), (x + half, y0 + .7), .5, .6)


def turret(n, r, high, dye=EARTH):
    """A round tower that narrows as it rises, a pale brow round its flat top."""
    w = lambda z: r * (1.08 - .16 * np.clip(z / high, 0, 1)); n.zone = 3; cast(n, [(z, float(w(z))) for z in np.linspace(-.4, high - .25, 9)], dye, dusty=1.2); lip(n, float(w(high)), high - .27, .13, .25); n.sheet(lambda u, v: (np.cos(u * TAU) * w(high) * v, np.sin(u * TAU) * w(high) * v, high - .01 + 0 * u), 36, 5, dye * .95, PRINT, rough=.9, shut=True, uv=lambda u, v: (u * 6, v * 2)); face(n, way=(0, 0, 1)); drifts(n, r * 1.06, high, .01, .28); stop(n, 0, 0, r, high)
