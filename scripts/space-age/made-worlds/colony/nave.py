# Open Historia — made worlds: the main street of a human colony under glass, on a red desert (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# x to the right, y ahead (the street runs along it), z up. town.py puts it in its place and builds round it; bake.py beside this works its light out. The things in it are in making.py.
# Its look: walls printed out of the world's own red ground, layer on layer, with pale lime round every opening; blue doors, awnings and cloth; painted tiles; bamboo, which grows there quickly; a long vault of glass over all of it, and gardens under it.
from making import *

OPEN, LONG = 7.45, 50.          # half the width of the floor that has a picture of its own for its light, and how long it is
X, HIGH, BACK = 5.2, 4.7, 7.6   # where the walls of the street stand; how high its lower storey is; where the walls of the upper one stand
TOP, RISE, BAY = 8.4, 7.4, 6.0  # where the vault begins, how much it rises, how far its ribs stand apart
Y0 = -12.; BAYS = np.arange(Y0, LONG - 3, BAY)
WHAT = {-1: ("work", "library", "seeds", "bakery", "tailor", "barber", "store", "pottery", "clinic", "canteen"), 1: ("pottery", "store", "clinic", "canteen", "bakery", "work", "library", "seeds", "tailor", "barber")}


def pier(y, z, fat, z0, z1): return fat * np.clip(np.cos((y % BAY) / BAY * TAU) - .55, 0, 1) ** .6 / .62 * (1 - .45 * (z - z0) / (z1 - z0))
def printed(n, side, x, y0, y1, z0, z1, holes=(), fat=.30, step=.15, dye=RED, high=.115, foot=0., dusty=0., bend=None):
    """A wall laid down by a machine, with thick rounded piers every bay. holes: (middle, foot, width, height to where its round top begins); each is cut a little too wide, the lime round it hides that. foot: a band of lime so high; dusty: how high the sand has blown up against it. bend(z): the wall goes round, so far from its middle at that height; y is then the way along it at z 0."""
    nz, ny = max(2, int(round((z1 - z0) / high))), max(2, int(round((y1 - y0) / step))); y, z = np.meshgrid(np.linspace(y0, y1, ny + 1), np.linspace(z0, z1, nz + 1), indexing="ij"); drift = .020 * np.sin(y * 1.7 + z * 1.3) * np.sin(z * 1.1 + y * .23) + .010 * np.sin(y * 4.1 + z * .7); p_ = pier(y, z, fat, z0, z1); out = p_ + drift
    e = 1e-3; slope = lambda a, b: (a - b) / (2 * e); f = lambda y, z: pier(y, z, fat, z0, z1) + .020 * np.sin(y * 1.7 + z * 1.3) * np.sin(z * 1.1 + y * .23) + .010 * np.sin(y * 4.1 + z * .7); nn = unit(np.stack([np.full_like(y, -side), -np.clip(slope(f(y + e, z), f(y - e, z)), -3, 3), -slope(f(y, z + e), f(y, z - e))], -1)); p = np.stack([side * (x - out), y, z], -1)
    tone = smooth(-.3, .9, np.sin(z * 1.9 + .35 * np.sin(y * .31) + 1.3 * np.sin(y * .07))); c = mix(dye, PALE if dye is RED else dye * 1.1, .55 * tone[..., None]) * (1 - .18 * smooth(.7, 0, z - z0))[..., None]
    if dusty: c = mix(c, lin("#b0623a") * 1.15, (smooth(1., .15, (z - z0) / dusty + .35 * np.sin(y * .9) * np.sin(y * .37)) * .8)[..., None])
    i = np.arange(y.size).reshape(y.shape); keep = np.ones((ny, nz), bool); cy, cz = (y[:-1, :-1] + y[1:, 1:]) / 2, (z[:-1, :-1] + z[1:, 1:]) / 2; more = .10
    for m, f_, w, h in holes: r = w / 2 + more; keep &= ~((np.abs(cy - m) < r) & (cz > f_ - (more if f_ > .1 else .5)) & (cz < f_ + h + np.sqrt(np.maximum(0, r ** 2 - (cy - m) ** 2)) * .92))
    a, b, d, q = i[:-1, :-1][keep], i[1:, :-1][keep], i[:-1, 1:][keep], i[1:, 1:][keep]; t = np.concatenate([np.stack([a, b, q], 1), np.stack([a, q, d], 1)]); t = t[:, ::-1] if side > 0 else t
    if bend: r0 = float(bend(np.array(0.))); r = bend(z) - side * (p[..., 0] - side * x); a = y / r0; lean = (bend(z + e) - bend(z - e)) / (2 * e); u = unit(np.stack([-side * nn[..., 0], nn[..., 1], nn[..., 2] - lean], -1)); p = np.stack([np.cos(a) * r, np.sin(a) * r, z], -1); nn = np.stack([np.cos(a) * u[..., 0] - np.sin(a) * u[..., 1], np.sin(a) * u[..., 0] + np.cos(a) * u[..., 1], u[..., 2]], -1)
    n.add(p.reshape(-1, 3), nn.reshape(-1, 3), t, c.reshape(-1, 3), PRINT, .85, uv=np.stack([y, z], -1).reshape(-1, 2))
    if foot:
        cuts = sorted((m - w / 2 - .20, m + w / 2 + .20) for m, f_, w, h in holes if f_ < .1); a = y0
        for b, nxt in [*cuts, (y1, y1)]:
            if b - a > .05: s = np.array([[-.02, 0], [.045, 0], [.045, .72], [.030, .93], [-.02, 1.]]); n.sheet(lambda u, v: (side * (x - pier(mix(a, b, u), z0 + .1, fat, z0, z1) - .02 - np.interp(v * 4, range(5), s[:, 0])), mix(a, b, u), z0 + foot * np.interp(v * 4, range(5), s[:, 1])), max(4, int((b - a) / .1)), 8, LIME * .92, PLASTER, rough=.8); face(n, way=(-side, 0, .2))
            a = nxt


def cap(n, x0, x1, y0, y1, z, dye, mat=CLAY, a=10, b=10, rough=.7): n.sheet(lambda u, v: (mix(x0, x1, u), mix(y0, y1, v), z + 0 * u), a, b, dye, mat, False, rough); face(n, way=(0, 0, 1))
def fronts(side): return -RIGHT * side   # which way a front of the street looks: towards its middle


def tree(n, at_, high=3.6, r=1.15, fruit_="#f08a1c", many=11, leaves=150):
    """An orange tree: a bent stem, round crowns of leaves, fruit."""
    x, y, z = at_; g = n.r; lean = g.uniform(-.25, .25, 2); stem = lambda k: np.array([x + lean[0] * k ** 1.5 + .05 * np.sin(k * 5), y + lean[1] * k ** 1.5, z + (high - r) * k]); k = np.linspace(0, 1, 9); bark = lin("#6b4a34"); n.tube([stem(q) for q in k], .085 * (1 - .45 * k), 9, bark, WOODEN, .85); top = stem(1.)
    for q in range(many):
        a, e = q * 2.4, g.uniform(-.25, .95); d = np.array([np.cos(a) * np.sqrt(1 - e * e), np.sin(a) * np.sqrt(1 - e * e), e]) * r * g.uniform(.55, .8); c = top + d + [0, 0, r * .3]; n.tube([stem(.82), mix(stem(.95), c, .55) - [0, 0, .06], c], [.04, .025, .01], 5, bark, WOODEN, .85); L.mound(n, c, r * .50, r * .42, leaves, .115, 0., -.7)
        for _ in range(3 if fruit_ else 0): w = g.normal(0, 1, 3); w[2] = -abs(w[2]) * .6; n.ball(c + unit(w) * r * .44, .052, lin(fruit_) * g.uniform(.9, 1.1), CLAY, 6, .35)


def bed(n, x, y, long, wide=1.2, high=.46):
    """A raised bed: painted tiles round it, a board to sit on along its edge."""
    r = wide / 2; h = long / 2 - r; a = np.linspace(0, np.pi, 17); line = np.concatenate([np.stack([np.cos(a) * r, np.sin(a) * r + h], 1), np.stack([-np.cos(a) * r, -np.sin(a) * r - h], 1)]); line = np.vstack([line, line[:1]]); far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]); per = lambda u: (np.interp(u * far[-1], far, line[:, 0]), np.interp(u * far[-1], far, line[:, 1])); mid = (x, y, high / 2); all_ = round(far[-1] / .31) * .31
    for z0, z1, o, dye, mat in ((0, .10, 1.035, LIME * .8, PLASTER), (.10, high, 1.0, CREAM, GLAZED)): n.sheet(lambda u, v: (x + per(u)[0] * o, y + per(u)[1] * (1 + (o - 1) * wide / long), mix(z0, z1, v)), 110, 4, dye, mat, rough=.3, shut=True, uv=lambda u, v: (u * all_, mix(z0, z1, v) - .10)); outward(n, mid)
    n.sheet(lambda u, v: (x + per(u)[0] * mix(1., 1.035, v), y + per(u)[1] * mix(1., 1 + .035 * wide / long, v), .10 + 0 * u), 110, 1, LIME * .8, PLASTER, shut=True); face(n, way=(0, 0, 1)); rows = ((1.0, high), (1.09, high), (1.10, high + .012), (1.10, high + .040), (1.08, high + .052), (.70, high + .052), (.68, high + .04), (.68, high - .06))
    for k in range(7): a0, b0 = rows[k]; a1, b1 = rows[k + 1]; n.sheet(lambda u, v: (x + per(u)[0] * mix(a0, a1, v), y + per(u)[1] * mix(a0, a1, v), mix(b0, b1, v)), 110, 3 if k == 4 else 1, BAMBOO * 1.05, WOODEN, rough=.5, shut=True, uv=lambda u, v: (mix(a0, a1, v) * r, u * all_)); face(n, way=(0, 0, 1)) if k == 4 else outward(n, mid) if k != 6 else face(n, mid)
    n.sheet(lambda u, v: (x + per(u)[0] * .69 * v, y + per(u)[1] * .69 * v, high - .05 + .05 * (1 - v)), 60, 5, lin("#4a2f22"), RUBBLE, rough=.95, shut=True); face(n, way=(0, 0, 1)); row(n, (x, y - long / 2 + .6), (x, y + long / 2 - .6), .64, .4, .9)


def rail(n, side, x, y0, y1, z, high=1.0):
    """Bamboo: two long canes, and thin ones upright."""
    for h, r in ((high, .034), (.12, .026)): n.tube([[side * x, y, z + h + .006 * np.sin(y * 3)] for y in np.linspace(y0, y1, int((y1 - y0) / .8) + 2)], r, 7, BAMBOO, WOODEN, .4)
    for y in np.arange(y0 + .06, y1, .125): n.tube([[side * x, y, z + .10], [side * x, y + .01, z + high]], .0125, 5, BAMBOO * n.r.uniform(.75, 1.15), WOODEN, .5)
    for y in np.arange(y0, y1 + .1, BAY / 2): n.tube([[side * x, y, z - .05], [side * x, y, z + high + .09]], .042, 8, BAMBOO * .85, WOODEN, .4); [n.tube(ring(.05, 10) + [side * x, y, z + h], .012, 4, INK, PAINT, .7, shut=True) for h in (high, .12)]


def awning(n, side, y, wide, z=2.95, out=1.55, dye=BLUE, stripes=True):
    """Cloth on two poles, drawn tight, its edge cut in waves."""
    x0 = X - .30; f = lambda u, v: (side * (x0 - out * v), y + (u - .5) * wide, z - .52 * v - .07 * np.sin(np.pi * v) + .02 * np.sin(u * 21) * v); hue = (lambda u, v: tuple(np.where((np.floor(u * 11) % 2 == 0), a, b) for a, b in zip(dye, CREAM))) if stripes else dye
    for k in (0, 1): n.sheet(lambda u, v: (f(u, v)[0], f(u, v)[1], f(u, v)[2] - .012 * k), 66, 8, hue, CLOTH, rough=.8, sway=lambda u, v: v * .12); face(n, way=(0, 0, 1 - 2 * k))
    for k in (0, 1): n.sheet(lambda u, v: (side * (x0 - out + .004 * k), y + (u - .5) * wide, z - .52 + .02 * np.sin(u * 21) - v * (.13 + .06 * np.abs(np.sin(np.pi * u * 11)))), 66, 3, hue, CLOTH, rough=.8, sway=.14); face(n, way=(-side + 2 * k * side, 0, 0))
    for s in (-1, 1): q = y + s * wide * .49; n.tube([[side * (x0 - out), q, 0], [side * (x0 - out), q, z - .50]], .028, 8, BAMBOO, WOODEN, .4); n.lathe([(0, .11), (.05, .10), (.09, .05), (.14, .034)], 16, IRON, STEEL, (side * (x0 - out), q, 0), .5); n.tube([[side * (x0 - out), q, z - .52], [side * x0, q, z - .02]], .016, 6, BAMBOO, WOODEN, .5); stop(n, side * (x0 - out), q, .12, 2.4)


def cloth(n, y, x0, x1, z0, z1, sag, wide, dye, dye2=None):
    f = lambda u, v: (mix(x0, x1, u), y + (v - .5) * wide + .10 * np.sin(u * 9 + y), mix(z0, z1, u) - sag * 4 * u * (1 - u) + .05 * np.sin(v * 6 + u * 14)); hue = dye if dye2 is None else (lambda u, v: tuple(np.where(np.abs(v - .5) > .32, a, b) for a, b in zip(dye2, dye)))
    for k in (0, 1): n.sheet(lambda u, v: (f(u, v)[0], f(u, v)[1], f(u, v)[2] - .012 * k), 46, 10, hue, CLOTH, rough=.85, sway=lambda u, v: .35 * np.sin(np.pi * u), glow=lambda u, v: tuple(np.asarray(c) * .16 * g for c, g in zip(dye, (1.1, .72, .5)))); face(n, way=(0, 0, 1 - 2 * k))


def vault(n, y0, y1):
    """Ribs of pale painted steel, long bars, and glass between; at its feet a gutter with a line of light."""
    prof = lambda s: (BACK * 1.10 * -np.cos(np.pi * s) , TOP + RISE * np.sin(np.pi * s) ** .92); s = np.linspace(0, 1, 49)
    for y in np.arange(y0, y1 + .1, BAY):
        x, z = prof(s); n.tube(np.stack([x, np.full(49, y), z], -1), .15, 8, FRAME, PAINT, .4); x2, z2 = prof(np.linspace(.04, .96, 45)); n.tube(np.stack([x2 * .945, np.full(45, y), z2 - .42 * np.sin(np.linspace(.04, .96, 45) * np.pi) - .02], -1), .055, 6, FRAME, PAINT, .4)
        for q in np.linspace(.08, .92, 22): a, b = prof(q), prof(q + .019); n.tube([[a[0], y, a[1]], [b[0] * .945, y, b[1] - .42 * np.sin(np.pi * (q + .019))]], .02, 4, FRAME, PAINT, .4)
    for q in np.linspace(.0, 1, 15): x, z = prof(np.array(q)); n.tube([[float(x), y, float(z)] for y in np.arange(y0, y1 + .1, BAY / 2)], .055 if .02 < q < .98 else .16, 6, FRAME, PAINT, .4)
    for y in np.arange(y0, y1, BAY): n.sheet(lambda u, v: (prof(u)[0] * 1.004, mix(y, y + BAY, v), prof(u)[1] * 1.004), 40, 2, "#e8f4f4", GLASS)


def end(n, y):
    """The street ends in a wall of glass, the desert beyond it: a bench and beds along its foot."""
    f = lambda x: TOP + RISE * np.maximum(0, 1 - (x / (BACK * 1.10)) ** 2) ** .46; side = X - .12
    for x in np.linspace(-BACK, BACK, 9): n.tube([[x, y, 1. if abs(x) < X else HIGH], [x, y, float(f(np.array(x)))]], .075, 8, FRAME, PAINT, .4)
    for z in (4.6, 8.4, 12.): w = BACK * np.sqrt(max(0, 1 - ((z - TOP) / RISE) ** 2.1)) if z > TOP else BACK if z > HIGH else side; n.tube([[-w, y, z], [w, y, z]], .06, 6, FRAME, PAINT, .4)
    n.sheet(lambda u, v: (mix(-BACK, BACK, u), y + 0 * u, mix(HIGH - .1, f(mix(-BACK, BACK, u)), v)), 8, 2, "#e8f4f4", GLASS); n.sheet(lambda u, v: (mix(-side, side, u), y + 0 * u, mix(1.05, HIGH, v)), 8, 2, "#e8f4f4", GLASS)
    for z in (1.9, 2.8, 3.7): n.tube([[-side, y, z], [side, y, z]], .022, 6, FRAME, PAINT, .4)
    n.push((0, y - .22, 0), RIGHT); printed(n, 1, 0., -side, side, 0, 1.0, (), 0., foot=.22); n.pop(); n.push((0, y + .22, 0), RIGHT); printed(n, -1, 0., -side, side, -.3, 1.0, (), 0., dusty=.7); n.pop()
    n.box((0, y, 1.03), (side * 2, .62, .07), .03, LIME, PLASTER, 2, .6, even=.5); [bench(n, x, y - .62, 2.2, BACKW + np.pi) for x in (-1.6, 1.6)]; [pot(n, x, y - .55, 0, .30, .5, plant="broad") for x in (-3.4, 0., 3.4)]; [stop(n, x, y - .55, .34, .9) for x in (-3.4, 0., 3.4)]; row(n, (-X, y), (X, y), .38)


def climb(n, side, y, high=3.4, near=True):
    """A pier with canes on it and something green that climbs them."""
    w = 1.0; at_ = X - .40
    for q in np.linspace(-w / 2, w / 2, 5): n.tube([[side * at_, y + q, .3], [side * (at_ + .10), y + q, high]], .011, 5, BAMBOO, WOODEN, .5)
    for z in np.arange(.5, high, .42): n.tube([[side * (at_ + (z - .3) * .032), y - w / 2 - .05, z], [side * (at_ + (z - .3) * .032), y + w / 2 + .05, z]], .010, 5, BAMBOO * .9, WOODEN, .5)
    for z in np.linspace(.65, high, 9): L.mound(n, (side * (at_ + (z - .3) * .032 - .02), y + n.r.normal(0, .18), z), .34, .30, 44 if near else 22, .085 if near else .13, .18 if n.r.uniform() < .5 else 0.)
    n.box((side * (at_ - .06), y, .18), (.34, 1.05, .36), .02, WOOD, WOODEN, 1, .7, even=.3); L.mound(n, (side * (at_ - .06), y, .36), .3, .16, 40, .07, 0.); stop(n, side * (at_ - .03), y - .28, .28, .5); stop(n, side * (at_ - .03), y + .28, .28, .5)


def washing(n, side, y0, y1, z=2.):
    """A line with clothes on it, on the terrace."""
    q = np.linspace(0, 1, 11); x = side * (X + .55); n.tube(np.stack([np.full(11, x), mix(y0, y1, q), HIGH + z - .12 * np.sin(np.pi * q)], -1), .005, 4, CREAM, PAINT); [n.tube([[x, y, HIGH], [x, y, HIGH + z + .05]], .022, 6, BAMBOO, WOODEN, .5) for y in (y0, y1)]; y = y0 + .3
    while y < y1 - .5:
        w, h = n.r.uniform(.3, .6), n.r.uniform(.45, .85); top = HIGH + z - .12 * np.sin(np.pi * (y - y0) / (y1 - y0)); c = tint(n, pick(n, CREAM, CREAM, BLUE, OCHRE, RED, "#7f9a94", "#c98a9a")); arms = n.r.uniform() < .4
        for k in (0, 1): n.sheet(lambda u, v: (x + .02 * np.sin(u * 9 + v * 4) + .004 * k, y + w / 2 + (u - .5) * w * (1 + .5 * arms * smooth(.32, .22, v)), top - h * v), 10, 10, c, CLOTH, rough=.9, sway=lambda u, v: v * .3); face(n, way=(1 - 2 * k, 0, 0))
        y += w + .12


def street():
    n = Net(7); LAMPS.clear(); STOPS.clear(); END = LONG - 2
    n.sheet(lambda u, v: (mix(-7.5, OPEN + .05, u), mix(-9., LONG, v), -.3 + 0 * u), 4, 4, lin("#8b8b8a"), STONE, False, .2, uv=lambda u, v: (mix(-7.5, OPEN + .05, u), mix(-9., LONG, v)))
    for y0, y1, z, s in ((-12.4, 15., 0, .15), (15., END, 1, .24)): n.zone = z; cap(n, -8.75, 8.75, y0, y1, .014, lin("#9a5236"), BRICK, int(17.5 / s), int((y1 - y0) / s), .4)
    for side in (-1, 1):
        wides = [3.7 if k % 3 != 2 else 3.0 for k in range(len(BAYS))]; low = [(y + BAY / 2, 0, w, 1.75 if w > 3.2 else 2.0) for y, w in zip(BAYS, wides)]; turn = fronts(side)
        ups = [[(y + BAY / 2 + o, HIGH + 1.15, 1.05, 1.05) for o in (-1.25, 1.25)] if k % 3 != 1 else [(y + BAY / 2 - 1.4, HIGH + .02, .95, 1.95), (y + BAY / 2 + .9, HIGH + 1.0, 1.9, .8)] for k, y in enumerate(BAYS)]
        for k in range(0, len(BAYS), 2): n.zone = 0 if BAYS[k] < 14 else 1; y0, y1 = BAYS[k] - .04, min(BAYS[k] + 2 * BAY, END) + .04; printed(n, side, X, y0, y1, 0, HIGH, low[k:k + 2], .34, foot=.30); printed(n, side, BACK, y0, y1, HIGH, TOP + .3, sum(ups[k:k + 2], []), .26, .15 if y0 < 20 else .22)
        for k, y in enumerate(BAYS):
            m = y + BAY / 2; n.zone = 0 if y < 14 else 1; _, f, w, h = low[k]; sort = WHAT[side][k]
            with at(n, side * X, m, 0, turn):
                reveal(n, arched(w, h, 56), .24, .10, .62); room(n, w, sort); e = w / 2 + .35   # (The inner side of the wall, round the arch.)
                q, z, _ = arched(w - .1, h - .02, 40); n.sheet(lambda u, v: (mix(np.interp(u, np.linspace(0, 1, len(q)), q), np.clip(np.interp(u, np.linspace(0, 1, len(q)), q) * 3, -e, e), v), .60 + 0 * u, mix(np.interp(u, np.linspace(0, 1, len(z)), z), np.where(np.abs(np.interp(u, np.linspace(0, 1, len(q)), q)) * 3 < e, TALL, np.interp(u, np.linspace(0, 1, len(z)), z) * 1.25), v)), 60, 4, LIME * .8, PLASTER, rough=.8); face(n, way=(0, 1, 0))
                [row(n, (s * (w / 2 + .32), .05), (s * (w / 2 + .32), .5), .32, .4, 4.6) for s in (-1, 1)]; signs(n, sort, w / 2 + .62, -.40, 3.15, pick(n, BLUE, BLUE, INK, RED))
                with at(n, 0, -.03, 4.09): n.sheet(lambda u, v: (mix(-1.86, 1.86, u), -.02 + 0 * u, .31 * v), 30, 3, CREAM, GLAZED, rough=.15, uv=lambda u, v: (mix(-1.86, 1.86, u), .31 * v)); face(n, way=(0, -1, 0)); [n.box((0, -.02, z_), (3.80, .06, .035), .012, LIME, PLASTER, 1, .6, even=.4) for z_ in (-.015, .325)]; [n.box((s * 1.88, -.02, .155), (.035, .06, .34), .012, LIME, PLASTER, 1, .6) for s in (-1, 1)]
            row(n, (side * X, y - .75), (side * X, y + .75), .42, .4, 4.6)
            for q in ups[k]:
                with at(n, side * BACK, q[0], q[1], turn):
                    window(n, q[2], q[3], bars="many" if q[2] < 1 else "wide" if q[2] > 1.5 else "cross", sill=q[1] > HIGH + .5, wide=.16, out=.08)
                    if q[2] in (1.05, 1.9):
                        for s in (-1, 1):
                            for j in range(7): n.tube([[s * (q[2] / 2 + .22 + j * .055), -.10, .02], [s * (q[2] / 2 + .22 + j * .055), -.10, q[3] + .15]], .024, 5, BAMBOO * n.r.uniform(.8, 1.1), WOODEN, .5)
                            for z_ in (.2, q[3] - .05): n.tube([[s * (q[2] / 2 + .18), -.125, z_], [s * (q[2] / 2 + .59), -.125, z_]], .012, 5, BLUE, PAINT)
            if k % 3 == 1 and k < 9:   # a roof of canes over the terrace, leaves on it
                for a in (-1.9, 1.9): n.tube([[side * (X + .25), m + a, HIGH], [side * (X + .25), m + a, HIGH + 2.4]], .045, 7, BAMBOO, WOODEN, .5); n.tube([[side * (X + .0), m + a, HIGH + 2.36], [side * BACK, m + a, HIGH + 2.62]], .038, 7, BAMBOO, WOODEN, .5)
                for a in np.linspace(-2.15, 2.15, 15): n.tube([[side * (X + .0), m + a, HIGH + 2.42], [side * BACK, m + a, HIGH + 2.68]], .018, 5, BAMBOO * n.r.uniform(.8, 1.1), WOODEN, .5)
                for a in np.linspace(-1.9, 1.9, 6): L.mound(n, (side * (X + n.r.uniform(.2, 1.2)), m + a, HIGH + 2.55), .5, .25, 80 if y < 14 else 36, .12 if y < 14 else .2, .15); L.vines(n, [(side * (X + .05), m + a + d, HIGH + 2.4) for d in (-.2, .1)], .7, .7, .1, .10)
                with at(n, side * (X + 1.35), m + 1.2, HIGH): table(n, 0, 0, .36, OCHRE)
            elif k % 3 == 2: washing(n, side, m - 2.4, m + 2.4)
            else: L.broad(n, (side * (X + 1.6), m, HIGH + .4), 1.0, 14); pot(n, side * (X + 1.6), m, HIGH, .3, .45)
        # The terrace on the lower storey: its edge in lime, a rail, and gardens that hang over it.
        for a, b in ((Y0, 18.), (18., END)):
            n.zone = 0 if a < 14 else 1; m = int((b - a) / .3); cap(n, side * (X - .30), side * BACK, a, b, HIGH + .02, PALE * .9, PLASTER, 6, m); lip = np.array([[.20, -.30], [-.14, -.30], [-.30, -.22], [-.34, -.04], [-.28, .10], [-.10, .13], [.10, .03]]); n.sheet(lambda u, v: (side * (X - .14 + np.interp(v * 6, range(7), lip[:, 0])), mix(a, b, u), HIGH + np.interp(v * 6, range(7), lip[:, 1])), m, 12, LIME, PLASTER, rough=.65); face(n, way=(-side, 0, .1)); rail(n, side, X - .06, a, b, HIGH + .1)
        for y in np.arange(Y0 + 1, END - 1, 1.15):
            n.zone = 0 if y < 14 else 1; near = y < 18
            if n.r.uniform() < .66: L.mound(n, (side * (X + .30), y, HIGH + .42), .55, n.r.uniform(.4, .85), 130 if near else 46, .13 if near else .23, .16 if n.r.uniform() < .3 else 0.); pot(n, side * (X + .3), y, HIGH, .28, .42)
            if n.r.uniform() < .42: L.vines(n, [(side * (X - .42), y + d, HIGH + .12) for d in np.linspace(-.35, .35, 6 if near else 3)], n.r.uniform(.5, 1.2), 1. if near else .5, .03, .085 if near else .17)
        for y in np.arange(Y0 + 4, END - 3, 9.): n.zone = 0 if y < 14 else 1; tree(n, (side * (X + 1.35), y + (side > 0) * 4, HIGH), 2.5, .8, "#e8c22a", 8, 90 if y < 20 else 40)
    # Awnings over some of the arches, and what stands before them.
    for side, k, dye, st in ((-1, 2, BLUE, True), (1, 3, OCHRE, False), (-1, 4, OCHRE, True), (1, 5, BLUE, False), (1, 7, BLUE, True), (-1, 8, BLUE, False), (-1, 9, OCHRE, True)): n.zone = 0 if BAYS[k] < 14 else 1; awning(n, side, BAYS[k] + BAY / 2, 4.3, dye=dye, stripes=st)
    n.zone = 0; G = [("round", "#d8361f", "#e2502a"), ("leaf", *GREENS[:2]), ("round", "#f08a1c", "#f5a030", "#ec7a12"), ("round", "#7a2f5a", "#5f2448"), ("leaf", "#b8c85a", "#7aa040"), ("round", "#e8c22a", "#f0d04a"), ("round", "#7fb52e", "#a8cf3c")]
    # The market at the third arch on the left: steps of crates on both sides of its door.
    for y in (.72, 5.28):
        for r in range(3):
            for q in (-.36, .36): crate(n, (-X + .62 + (2 - r) * .46, y + q, .16 + r * .27), (.44, .64, .22), 0, G[(int(y) * 2 + int(q > 0) * 3 + r * 2) % 7])
            n.box((-X + .62 + (2 - r) * .46, y, (.16 + r * .27) / 2), (.48, 1.44, .15 + r * .27), .02, WOOD * .7, WOODEN, 1, .8, even=.4)
        block(n, -X + .38, -X + 1.78, y - .74, y + .74, .9, .36)
    crate(n, (-X + 2.15, .3, 0), (.62, .46, .3), .3, G[5]); crate(n, (-X + 2.1, .3, .31), (.58, .42, .26), .12, G[2]); stop(n, -X + 2.12, .3, .4, .7)
    # Tables at the canteen, plants on the piers, bicycles, benches, beds with orange trees along the middle.
    for x, y in ((3.0, 7.6), (2.85, 10.4)): table(n, x, y, dye=[BLUE, OCHRE, LIME][int(y) % 3]); stop(n, x, y, .45, .9); [stop(n, x + np.cos(k * 2.1 + .8 + y) * .74, y + np.sin(k * 2.1 + .8 + y) * .74, .20, .5) for k in range(3)]
    for x, y in ((-3.0, 43.4), (3.0, 40.6)): n.zone = 1; table(n, x, y, dye=[BLUE, OCHRE, LIME][int(y) % 3]); stop(n, x, y, .45, .9); [stop(n, x + np.cos(k * 2.1 + .8 + y) * .74, y + np.sin(k * 2.1 + .8 + y) * .74, .20, .5) for k in range(3)]
    for k, y in enumerate(BAYS):
        for side in (-1, 1):
            n.zone = 0 if y < 14 else 1; q = (k * 2 + (side > 0)) % 5
            if k == 0 or y in (0., 6.) and side < 0: continue
            if q in (0, 3): climb(n, side, y, near=y < 20)
            elif q == 1: bench(n, side * (X - .75), y, 1.3, fronts(side), OCHRE); 
            else: pot(n, side * (X - .72), y + .1, 0, .27, .46, plant=["broad", "bush"][k % 2]); pot(n, side * (X - .80), y + .62, 0, .17, .3, plant="herb"); stop(n, side * (X - .72), y + .1, .32, .8); stop(n, side * (X - .8), y + .62, .22, .5)
            with at(n, side * (X - .33), y, 3.05, fronts(side)): n.tube([[0, .1, .1], [0, -.16, .2], [0, -.30, .10]], .014, 6, INK, PAINT); n.lathe([(.10, 0), (.10, .02), (.02, .12), (-.0, .13)], 18, INK, PAINT, (0, -.30, -.02), .3); n.ball((0, -.30, -.02), .06, CREAM, GLOW, 7, glow=WARM * 6)
    n.zone = 0; bicycle(n, 3.9, -8.2, .15); stop(n, 3.95, -8.5, .3, 1.); stop(n, 3.9, -7.9, .3, 1.); n.zone = 1; bicycle(n, -4.05, 27.4, -.1, BLUE); stop(n, -4.05, 27.1, .3, 1.); stop(n, -4.05, 27.7, .3, 1.)
    for x, y, l in ((-2.6, 13.4, 4.8), (2.55, 20.6, 4.8), (-2.7, 32.5, 4.8), (2.7, 33.5, 4.8)):
        n.zone = 0 if y < 14 else 1; near = y < 21; bed(n, x, y, l); tree(n, (x, y - 1.2, .4), n.r.uniform(3.3, 3.9), 1.15, leaves=170 if near else 70); tree(n, (x, y + 1.35, .4), n.r.uniform(3., 3.7), 1.05, leaves=170 if near else 70); [L.mound(n, (x + n.r.uniform(-.2, .2), y - l / 2 + .5 + q * (l - 1) / 6, .42), .32, n.r.uniform(.2, .42), 90 if near else 34, .10 if near else .18, .14) for q in range(7)]
    # Light on wires over the street, and long cloths under the glass that take the edge off the sun.
    for k, y in enumerate(np.arange(-9., 46., 6.)):
        n.zone = 0 if y < 14 else 1; x = np.linspace(-X + .3, X - .3, 15); w = lambda x: 5.55 - .55 * (1 - (x / X) ** 2); n.tube(np.stack([x, np.full(15, y), w(x)], -1), .009, 4, INK, PAINT)
        for q in np.linspace(-3.6, 3.6, 5): lantern(n, q, y, float(w(q)) - .36, .21 + .05 * (int(q * 7 + k) % 2), 14.)
    for k, y in enumerate(np.arange(6., 31., 6.)): n.zone = 0 if y < 14 else 1; s = 1 if k % 2 else -1; cloth(n, y + .2, -BACK + .4, BACK - .4, 9.0 + .8 * s, 9.0 - .8 * s, 1.0, 1.75, [BLUE, CREAM, OCHRE, CREAM][k % 4], [CREAM, BLUE, None, OCHRE][k % 4])
    n.zone = 1; vault(n, Y0, END); end(n, END); return n


if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), "stops", len(STOPS), f"{time.time() - t:.1f} s"); [print("kind", z, "triangles", int((j["mat"][j["t"][:, 0]] == z).sum())) for z in np.unique(j["mat"])]
