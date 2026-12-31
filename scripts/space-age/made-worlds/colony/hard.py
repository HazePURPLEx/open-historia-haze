# Open Historia — made worlds: the hard outside of a colony: thick leaning walls, deep windows, plates of steel (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# For town.py. Each thing stands in a frame of its own as in making.py: x across, y going in, z up; whoever looks at it stands on the side of -y.
from making import *

GREY, SOOT, STEELY = lin("#8d8981"), lin("#26272a"), lin("#5b5d60")


# --- Walls ------------------------------------------------------------------------------------------------------------------------------------------
def quad(x0, x1, y0, y1, r, many):
    """A rectangle with round corners as one line of points, from the left end of its front on to the right; many: into how many pieces each of its sides is cut. Also which side each piece belongs to (corners to both beside them), and which way is out."""
    p, side, out = [], [], []; mids = ((x1 - r, y0 + r), (x1 - r, y1 - r), (x0 + r, y1 - r), (x0 + r, y0 + r)); ends = (((x0 + r, y0), (x1 - r, y0)), ((x1, y0 + r), (x1, y1 - r)), ((x1 - r, y1), (x0 + r, y1)), ((x0, y1 - r), (x0, y0 + r)))
    for k in range(4):
        a, b = np.array(ends[k], float); t = np.linspace(0, 1, many[k] + 1); w = (k - 1) * np.pi / 2; o = np.array([np.cos(w), np.sin(w)]); p += list(a + (b - a) * t[:, None]); out += [o] * len(t); side += [(k,)] * many[k]
        q = w + np.linspace(0, np.pi / 2, 6)[1:-1]; p += [np.array(mids[k]) + r * np.array([np.cos(v), np.sin(v)]) for v in q]; out += [np.array([np.cos(v), np.sin(v)]) for v in q]; side += [(k, (k + 1) % 4)] * 5
    return np.array(p + p[:1]), side, np.array(out + out[:1])


def mass(n, base, top, z0, z1, sides="frbl", holes=(), r=.16, step=.2, high=.2, dye=RED, dusty=1.6, mended=(), lid=None, mat=PRINT, runs=.48):
    """A thick wall laid down by a machine that leans in as it rises. base, top: (x0, x1, y0, y1) at z0 and at z1. sides: which are made, front, right, back, left. holes: (side, where along it, foot, wide, high[, corners cut off so far]). dusty: how high the sand has blown up it; mended: (side, where, height of its middle, wide, high): places filled in later with other earth; runs: how dark what has run down it is."""
    many = [max(2, int(round((base[1] - base[0]) / step))), max(2, int(round((base[3] - base[2]) / step)))] * 2; a, side, o = quad(*base, r, many); b, _, _ = quad(*top, min(r, (top[1] - top[0]) / 2.2, (top[3] - top[2]) / 2.2), many); m, nz = len(a), max(2, int(round((z1 - z0) / high))); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(a, axis=0), axis=1))]); t = np.linspace(0, 1, nz + 1)
    z = np.broadcast_to(z0 + (z1 - z0) * t, (m, nz + 1)); S = np.broadcast_to(s[:, None], z.shape); p = np.empty((m, nz + 1, 3)); p[..., :2] = a[:, None] + (b - a)[:, None] * t[None, :, None]; p[..., 2] = z; along = p[..., 0] + p[..., 1]
    wave = .022 * np.sin(along * 1.3 + z * 1.1) * np.sin(z * .9 + along * .21) + .012 * np.sin(along * 3.7 + z * .6); p[..., :2] += o[:, None] * wave[..., None]
    du, dv = np.gradient(p, axis=0), np.gradient(p, axis=1); du[[0, -1]] = (p[1] - p[-2])[None]; nn = unit(np.cross(du, dv)); nn = np.where((nn[..., :2] * o[:, None]).sum(-1, keepdims=True) < 0, -nn, nn)
    tone = smooth(-.3, .9, np.sin(z * 1.9 + .35 * np.sin(along * .31) + 1.3 * np.sin(along * .07 + base[0]))); earth = lin("#9c5638") if dye is RED else dye; c = mix(earth, lin("#b87a54") if dye is RED else dye * 1.1, .5 * tone[..., None]) * (1 - .16 * smooth(.9, 0, z - z0))[..., None]
    g = np.random.default_rng(int(abs(base[0] * 31 + base[2] * 17 + z0 * 7)) + 5); knots = g.uniform(0, 1, int(s[-1] / .22) + 3); run = smooth(.55, .95, np.interp(S / .22, np.arange(len(knots)), knots)) * smooth(-.25 * (z1 - z0), 0, z - z1 + .12 * (z1 - z0) * np.sin(S * 3.1)); dark = runs * run
    sides_ = ["frbl"[k] for k in range(4)]; mine = np.zeros((m, 4), bool)
    for k in range(m - 1): mine[k, list(side[k])] = True; mine[k + 1, list(side[k])] = True
    keep = np.array([any(sides_[k] in sides for k in e) for e in side])[:, None] & np.ones((m - 1, nz), bool); cx, cy, cz = [(p[:-1, :-1, k] + p[1:, 1:, k]) / 2 for k in range(3)]
    for w, m_, f, wide, h, *cut in holes:
        k = "frbl".index(w); on = np.array([k in e for e in side])[:, None]; q, Q = (cx, p[..., 0]) if w in "fb" else (cy, p[..., 1]); over = .08; dx, up = np.abs(q - m_) - wide / 2 - over, cz - f - h - over; keep &= ~(on & (dx < 0) & (up < 0) & (cz > f - (over if f > .1 else .6)) & (dx + up < -(cut[0] if cut else 0)))
        under = np.clip(f - p[..., 2], 0, 9); dark = dark + mine[:, k][:, None] * (f > .4) * runs * 1.25 * np.exp(-((np.abs(Q - m_) - wide * .36) / .13) ** 2) * smooth(0, .12, under) * np.exp(-under / 1.1)
    blot = smooth(.25, .9, np.sin(along * .43 + base[2]) * np.sin(z * .57 + along * .17 + base[0]) + .35 * np.sin(along * 1.7 + z * 2.3)); c = mix(c * (1 - np.clip(dark + .16 * blot, 0, .70))[..., None], lin("#8f7f70") * .8, (.22 * blot * (1 - dark))[..., None])
    for w, m_, f, wide, h in mended: k = "frbl".index(w); Q = p[..., 0] if w in "fb" else p[..., 1]; d = np.maximum(np.abs(Q - m_) - wide / 2 + .12 * np.sin(z * 5.), np.abs(z - f) - h / 2 + .10 * np.sin(Q * 4.)); c = mix(c, lin("#8d7868") * 1.05, (mine[:, k][:, None] * smooth(.12, -.06, d) * .8)[..., None])
    if dusty: c = mix(c, lin("#b0623a") * 1.1, (smooth(1., .1, (z - max(z0, 0.)) / dusty + .4 * np.sin(along * .9) * np.sin(along * .37)) * .85)[..., None])
    i = np.arange(z.size).reshape(z.shape); q = [i[:-1, :-1][keep], i[1:, :-1][keep], i[:-1, 1:][keep], i[1:, 1:][keep]]; f = np.concatenate([np.stack([q[0], q[1], q[3]], 1), np.stack([q[0], q[3], q[2]], 1)]); n.add(p.reshape(-1, 3), nn.reshape(-1, 3), f, c.reshape(-1, 3), mat, .88, uv=np.stack([S, z], -1).reshape(-1, 2))
    if lid is not None: mid = b[:-1].mean(0); g_ = lambda u, k: np.interp(u * (m - 1), np.arange(m), b[:, k]); n.sheet(lambda u, v: (mix(mid[0], g_(u, 0), v), mix(mid[1], g_(u, 1), v), z1 + 0 * u), m - 1, 6, lid, PLASTER, rough=.9, shut=True); face(n, way=(0, 0, 1))
    return n


def edge(n, x0, x1, y0, y1, z, high=.22, out=.07, dye=STEELY, sides="frbl", mat=HULL):
    """A rail of steel round the top of a wall, in pieces."""
    for w, a, b, y in (("f", x0, x1, y0), ("b", x0, x1, y1), ("r", y0, y1, x1), ("l", y0, y1, x0)):
        if w not in sides: continue
        m = max(1, int(round((b - a) / 2.4))); s = -1 if w in "fl" else 1
        for k in range(m):
            q0, q1 = a + (b - a) * k / m, a + (b - a) * (k + 1) / m; q, l = (q0 + q1) / 2, q1 - q0 - .02; n.box((q, y + s * (out - .11), z + high / 2 - .06) if w in "fb" else (y + s * (out - .11), q, z + high / 2 - .06), (l, .28, high) if w in "fb" else (.28, l, high), .025, dye * (.92 + .16 * ((k * 7) % 3) / 2), mat, 2, .5, even=.35)


def prop(n, deep, wide, high, foot=-.3, dye=RED, r=.12, thin=.70, back=.35, cap_=True):
    """A buttress: thick at its foot, leaning on the wall behind it (which is at y 0)."""
    t = .42; mass(n, (-wide / 2, wide / 2, -deep, back), (-wide / 2 * thin, wide / 2 * thin, -t, back), foot, high, "frl", (), r, .2, .22, dye, 1.5, (), None, PRINT, .45)
    if cap_: n.box((0, -t / 2 + .1, high + .05), (wide * thin + .16, t + .42, .14), .03, STEELY, HULL, 2, .5, even=.3); [n.ball((s * wide * thin * .40, -t + .02, high + .125), .025, IRON, STEEL, 5) for s in (-1, 1)]
    row(n, (0, -deep + wide * .45), (0, -.1), wide * .52, wide * .5, high)


# --- Openings ---------------------------------------------------------------------------------------------------------------------------------------
def gate(w, h=1.55, m=30, cut=None, foot=8):
    """The line round an opening whose upper corners are cut off, as `arched` gives it."""
    H = h + .92 + (w - 2.) / 2; c = .42 + (w - 2.) * .20 if cut is None else cut; r = w / 2; path = np.array([(-r, H - c), (-r + c, H), (r - c, H), (r, H - c)]); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); t = np.unique(np.concatenate([np.linspace(0, l[-1], m - 2), l[1:3]])); t = np.linspace(0, l[-1], m) if len(t) != m else t
    q = np.stack([np.interp(t, l, path[:, k]) for k in (0, 1)], 1); d = 2. ** -.5; o = np.where(t[:, None] < l[1] - 1e-6, [[-d, d]], np.where(t[:, None] > l[2] + 1e-6, [[d, d]], [[0., 1.]])); o[np.abs(t - l[1]) < 1e-6] = unit(np.array([-d, d + 1])); o[np.abs(t - l[2]) < 1e-6] = unit(np.array([d, d + 1])); o[0] = unit(np.array([-1 - d, d])); o[-1] = unit(np.array([1 + d, d]))
    z0 = np.linspace(0, H - c, foot + 1)[:-1]; return np.concatenate([np.full(foot, -r), q[:, 0], np.full(foot, r)]), np.concatenate([z0, q[:, 1], z0[::-1]]), np.concatenate([np.tile([-1., 0], (foot, 1)), o, np.tile([1., 0], (foot, 1))])


def collar(n, rows, dye, mat=HULL, rough=.45, m=70):
    """Frames of steel one behind the other round a gate: rows of (how wide, how far in[, its colour])."""
    for a, b in zip(rows[:-1], rows[1:]):
        (q0, z0, _), (q1, z1, _) = gate(a[0]), gate(b[0]); g = lambda u, c: np.interp(u, np.linspace(0, 1, len(c)), c); own = a[2] if len(a) > 2 else dye; flat = abs(a[0] - b[0]) < 1e-6
        n.sheet(lambda u, v: (mix(g(u, q0), g(u, q1), v), mix(a[1], b[1], v), mix(g(u, z0), g(u, z1), v)), m, max(1, int(abs(b[1] - a[1]) / .12)) if flat else 2, own, mat, rough=rough, uv=lambda u, v: (u * 8.4, v * max(abs(b[1] - a[1]), abs(b[0] - a[0]) / 2))); face(n, (0, (a[1] + b[1]) / 2, 1.3)) if flat and a[1] < b[1] else outward(n, (0, (a[1] + b[1]) / 2, 1.3)) if flat else face(n, way=(0, -1, 0))


def port(n, w=.8, h=.8, who=None, home=1., drawn=None, hood=True, bars=1, deep=.50, thick=.22, out=.10, shut=0.):
    """A deep window in a sleeve of steel, set into a wall whose face is at y 0 by its foot: bolted flange, thick glass far in, a plate over it that keeps falling sand off. shut: how far its slats are down."""
    g = n.r; who = g.integers(1, 62) if who is None else who; drawn = g.choice([0, 0, .15, .35]) if drawn is None else drawn; t = thick; d = deep + .16; y = d / 2 - out; dye = STEELY * g.uniform(.85, 1.1)
    for s in (-1, 1): n.box((s * (w / 2 + t / 2), y, h / 2), (t, d, h + 2 * t), .03, dye, HULL, 2, .5, even=.25); n.box((0, y, h / 2 + s * (h / 2 + t / 2)), (w + .02, d, t), .03, dye, HULL, 2, .5, even=.25)
    a, b = w / 2 + t * .55, h / 2 + t * .55
    for x, z in [(s * a, h / 2 + q * b) for s in (-1, 1) for q in np.linspace(-1, 1, max(3, int(h / .3) + 2))] + [(q * a, h / 2 + s * b) for s in (-1, 1) for q in np.linspace(-1, 1, max(3, int(w / .3) + 2))[1:-1]]: n.ball((x, -out - .002, z), .020, IRON, STEEL, 4, .4, k=(1, .7, 1))
    f = deep - out - .08; n.sheet(lambda u, v: ((u - .5) * w, f + .03 + 0 * u, v * h), 6, 6, (who / 63, home, drawn), ROOM, False, .1, WARM * .30 * home, uv=lambda u, v: ((u - .5) * w, 1.02 + v * h)); face(n, way=(0, -1, 0))
    for s in (-1, 1): n.box((s * (w / 2 - .025), f, h / 2), (.06, .07, h), .01, SOOT, PAINT, 1, .6, even=.3); n.box((0, f, h / 2 + s * (h / 2 - .025)), (w, .07, .06), .01, SOOT, PAINT, 1, .6, even=.3)
    for x in np.linspace(-w / 2, w / 2, bars + 2)[1:-1]: n.box((x, f, h / 2), (.045, .06, h), .01, SOOT, PAINT, 1, .6, even=.3)
    if shut: [n.box((0, f - .16, h - .04 - k * .075), (w - .02, .05, .066), .012, GREY * .8, HULL, 1, .5, even=.3) for k in range(int(shut * h / .075))]
    if hood:
        with at(n, 0, -out - .10, h + t + .05, np.pi / 2, 1., .42): n.box((.0, 0, 0), (.50, w + 2 * t + .16, .035), .012, dye * .9, HULL, 2, .5, even=.3)
        for s in (-1, 1): n.tube([[s * (w / 2 + t * .7), -out - .24, h + t - .06], [s * (w / 2 + t * .7), -out, h + t * .5]], .014, 5, IRON, STEEL)


def hatch(n, w=.95, h=1.0, dye=STEELY, deep=.36):
    """A small heavy door for whoever mends things, its face at y 0 by its foot."""
    collar(n, [(w + .56, .30), (w + .56, -.16), (w + .10, -.16), (w + .10, .02), (w, .02), (w, deep)], STEELY * .8); q, z, _ = gate(w, 1.55); g = lambda u, c: np.interp(u, np.linspace(0, 1, len(c)), c); mid = z.max() / 2
    n.sheet(lambda u, v: (g(u, q) * v, deep - .10 + 0 * u, mid + (g(u, z) - mid) * v), 60, 10, dye, PAINT, rough=.55, uv=lambda u, v: (g(u, q) * v, mid + (g(u, z) - mid) * v)); face(n, way=(0, -1, 0)); top = z.max()
    for k in (.32, 1.02, top - .34): n.box((0, deep - .13, k), (w - .16, .06, .10), .015, dye * .85, PAINT, 1, .5, even=.2)
    hoop(n, (0, deep - .25, .70), .15, .018, IRON, STEEL, "y", 20, 6); n.tube([[0, deep - .10, .70], [0, deep - .26, .70]], .028, 8, IRON, STEEL); [n.tube([[-np.cos(a) * .15, deep - .25, .70 - np.sin(a) * .15], [np.cos(a) * .15, deep - .25, .70 + np.sin(a) * .15]], .010, 5, IRON, STEEL) for a in (.3, .3 + np.pi / 2)]; [n.box((-w / 2 + .04, deep - .15, k), (.12, .10, .18), .02, IRON, STEEL, 1) for k in (.5, top - .55)]
    n.box((0, -.30, .03), (w + .5, .60, .12), .02, IRON, STEEL, 1, .6, even=.3)


# --- What a wall carries ----------------------------------------------------------------------------------------------------------------------------
def plate(n, x, z, w, h, y=0., dye=GREY, lean=0.):
    """A sheet of steel bolted over a leak, what it was sealed with pressed out round it."""
    with at(n, x, y, z, np.pi / 2, 1., lean):
        n.box((0, 0, 0), (.03, w + .12, h + .12), .012, lin("#4a3a32"), PLASTER, 1, .9, even=.3); n.box((-.03, 0, 0), (.035, w, h), .010, dye * n.r.uniform(.8, 1.05), HULL, 1, .5, even=.2)
        for a in (-1, 1): [n.ball((-.05, a * (w / 2 - .06), q), .016, IRON, STEEL, 4) for q in np.linspace(-h / 2 + .06, h / 2 - .06, max(2, int(h / .22) + 1))]; [n.ball((-.05, q, a * (h / 2 - .06)), .016, IRON, STEEL, 4) for q in np.linspace(-w / 2 + .06, w / 2 - .06, max(2, int(w / .22) + 1))[1:-1]]


def radiator(n, w, h, dye=GREY, legs=0.):
    """Fins that give off the heat of the machines, in a frame, a pipe in and one out."""
    fold = lambda x: .045 * np.abs(((x / .11) % 1.) * 2 - 1) * 2 - .045
    for s in (-1, 1): n.sheet(lambda u, v: ((u - .5) * w, s * .05 + fold((u - .5) * w), v * h), int(w / .055), 4, dye * .8, HULL, rough=.5); face(n, way=(0, s, 0)); n.box((s * w / 2, 0, h / 2), (.08, .20, h + .14), .015, STEELY, HULL, 1, .5, even=.3); n.tube([[-w / 2 - .02, 0, h / 2 + s * h / 2], [w / 2 + .02, 0, h / 2 + s * h / 2]], .055, 8, STEELY, HULL, .45)
    for q in np.linspace(-w / 2, w / 2, max(2, int(w / 1.1) + 1))[1:-1]: n.box((q, -.09, h / 2), (.05, .05, h), .01, STEELY, HULL, 1, .5, even=.3)
    if legs: [n.tube([[s * (w / 2 - .1), 0, -legs], [s * (w / 2 - .1), 0, 0]], .04, 7, IRON, STEEL) for s in (-1, 1)]


def vent(n, x, y, z, r=.22, h=1.0, dye=STEELY):
    n.lathe([(0, r * 1.35), (.06, r * 1.35), (.08, r), (h - .30, r), (h - .28, r * 1.12), (h - .24, r * 1.12), (h - .22, r * .9), (h - .10, r * .9), (h - .12, r * 1.6), (h - .04, r * 1.6), (h + .08, r * .7), (h + .10, 0)], 22, dye, HULL, (x, y, z), .5)


def rail(n, path, high=1.0, dye=GREY):
    """A railing of pipe."""
    path = np.array(path, float); [n.tube(path + [0, 0, k * high], .022, 6, dye, PAINT, .5) for k in (1., .55)]
    for a, b in zip(path[:-1], path[1:]):
        for q in np.linspace(0, 1, max(1, int(np.linalg.norm(b - a) / 1.3)) + 1): c = a + (b - a) * q; n.tube([c, c + [0, 0, high]], .024, 6, dye, PAINT, .5)


def octa(x, y, c): return np.array([(x - c, -y), (x, -y + c), (x, y - c), (x - c, y), (-x + c, y), (-x, y - c), (-x, -y + c), (-x + c, -y)])
def facets(n, rows, dye, mat=HULL, rough=.45, step=.24, lid=True):
    """Flat plates round a body: rows of (height, its corners). dye may be a function of x, y, z."""
    mid = np.mean([[*q.mean(0), z] for z, q in rows], axis=0)
    for (z0, a), (z1, b) in zip(rows[:-1], rows[1:]):
        for k in range(len(a)):
            j = (k + 1) % len(a); w = np.linalg.norm(a[j] - a[k]); l = np.hypot(z1 - z0, np.linalg.norm((b[k] + b[j] - a[k] - a[j]) / 2)); f = lambda u, v: (mix(mix(a[k][0], a[j][0], u), mix(b[k][0], b[j][0], u), v), mix(mix(a[k][1], a[j][1], u), mix(b[k][1], b[j][1], u), v), mix(z0, z1, v))
            n.sheet(f, max(2, int(w / step)), max(1, int(l / step)), (lambda u, v: tuple(np.moveaxis(dye(*np.broadcast_arrays(*f(u, v))), -1, 0))) if callable(dye) else dye, mat, rough=rough, uv=lambda u, v: (u * w + k * 1.7, z0 + v * l)); outward(n, tuple(mid))
    for z, q, s in ((rows[0][0], rows[0][1], -1), (rows[-1][0], rows[-1][1], 1)):
        if lid: c = q.mean(0); r = np.vstack([q, q[:1]]); g = lambda u, k: np.interp(u * len(q), np.arange(len(q) + 1), r[:, k]); n.sheet(lambda u, v: (mix(c[0], g(u, 0), v), mix(c[1], g(u, 1), v), z + 0 * u), len(q) * 5, 6, (dye(np.zeros(1), np.zeros(1), np.full(1, z))[0] if callable(dye) else dye), mat, rough=rough); face(n, way=(0, 0, s))
