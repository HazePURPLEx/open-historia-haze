# Open Historia — made worlds: a piece of the Hurn's main street in their red canyon (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# What stands in it and where. x to the right, y ahead (the street runs along it to the Great Hold), z up; he stands at 0, 0. The aim: docs/design/races/cities/pictures/hurn-4-main-street.jpg. bake.py beside it draws it or works its light out.
# Two colours of light only: fire, and the blue of the night. Surfaces: black iron, cooled lava, old bronze, red rock, dark red leather.
import numpy as np
from clay import *

LAMPS, STOPS = [], []
LIT = 1.                        # how bright lamps and windows burn; bake.py sets it for the hour (what is melted or burns in the forge always glows)
OPEN, LONG = 16.8, 64.          # (OPEN: bake.py lays the Liss' bridge from here; at 16.8 it lies inside a wall, where nobody walks.) LONG: how far he can walk
LAVA = -.30                     # how high the iron stands in its channel
GAP = (.9, 3.4)                 # the floor is open here; the kerbs close it up to the channel
GROUNDS = [(-9.4, GAP[0], -9., 70., 250, 1970), (GAP[1], 9.4, -9., 70., 146, 1970), (-34., 34., 70., 214., 340, 720)]

IRON, IRON2, COAL, BRONZE, GOLDEN = lin("#363230"), lin("#48423e"), lin("#201c1a"), lin("#705433"), lin("#b07c36")
WORN = lin("#a39a90")
LAVAROCK, LEATHER, ROCKS = lin("#5a4136"), lin("#671a14"), [lin(h) for h in ("#5c3026", "#7d4636", "#6b392d", "#8c5746", "#623429", "#7f4a3b")]
FIRE, WARM, WHITEHOT = np.array([1., .40, .085]), np.array([1., .60, .23]), np.array([1., .74, .36])
HOUSES = [lin("#7a1a14"), lin("#b8a988"), lin("#1c4466"), lin("#a87624"), lin("#285a3b")]   # the five houses: Dhorn, Ovrane, Keld, Varr, Durrow


# ---------------------------------------------------------------- photographed surfaces (src/Game/Space/made/street/real.js; the same names in the same order stand in hurnSurfaces.js)
REAL = ("forged", "worn", "painted", "bronze", "rust", "plates", "cliff", "blocks", "concrete", "granite", "wool", "leather", "smudges")
class Net(Net):
    """Every shape is of a photographed surface too: the one named in `real`, or the one that suits its stuff and colour."""
    real = None
    def add(self, p, n, t, dye, mat=CLAY, rough=.45, *more, **other):
        super().add(p, n, t, dye, mat, rough, *more, **other); q = self.parts[-1]; d = q["dye"].mean(0); red, k = d[0] / max(d[2], 1e-4), _h(len(self.parts), 3., 77); name = self.real
        if name is None and mat == STEEL: name = "bronze" if red > 2.6 and d[1] > .05 or red > 4.5 and d[1] > .02 else "forged" if k < .62 else "worn" if k < .84 else "painted"
        if name is None and mat == CLAY: name = "leather" if red > 4 and d[0] > .05 else "forged" if d.max() < .03 else "concrete"
        if name is None and mat == ROCK: name = "cliff"
        q["real"] = np.full(len(q["p"]), 0 if name is None or mat in (GLOW, GLASS, PANES, STONE) else (64 if mat in (STEEL, GOLD) else 32) + REAL.index(name), "u1"); return self


# ---------------------------------------------------------------- noise, the same every time
def _h(i, j, s): x = np.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return x - np.floor(x)
def noise(x, y, s=0):
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); i, j = np.floor(x), np.floor(y); f, g = x - i, y - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    return mix(mix(_h(i, j, s), _h(i + 1, j, s), f), mix(_h(i, j + 1, s), _h(i + 1, j + 1, s), f), g)
def fbm(x, y, s=0, n=4): return sum(noise(x * 2. ** k, y * 2. ** k, s + k) * .5 ** k for k in range(n)) / (2 - .5 ** (n - 1))
def ramp(t, cs, at=None): at = np.linspace(0, 1, len(cs)) if at is None else at; return tuple(np.interp(t, at, [c[k] for c in cs]) for k in range(3))


# ---------------------------------------------------------------- things of iron
def plate(n, a, b, c, d, t=.04, ch=.02, dye=IRON, mat=STEEL, rough=.38, glow=None, even=.4, rim=True):
    """An armour plate on four corners (seen from outside against the clock), t thick, its edges cut aslant."""
    a, b, c, d = (np.asarray(q, float) for q in (a, b, c, d)); out = unit(np.cross(b - a, d - a) + np.cross(c - b, a - b) * 1e-6); w, h = max(np.linalg.norm(b - a), np.linalg.norm(c - d), 1e-3), max(np.linalg.norm(d - a), np.linalg.norm(c - b), 1e-3); cu, cv = min(ch / w, .3), min(ch / h, .3)
    P = lambda u, v: (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v; mu, mv = (max(1, int(np.ceil(l / even))) + 1 for l in (w, h)); U, V = np.linspace(cu, 1 - cu, mu), np.linspace(cv, 1 - cv, mv); u, v = np.meshgrid(U, V, indexing="ij"); p = [(P(u[..., None], v[..., None]) + out * t).reshape(-1, 3)]; m = [np.broadcast_to(out, p[0].shape)]
    i = np.arange(u.size).reshape(u.shape); q, r, s, e = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); tri = [np.stack([q, r, e], 1), np.stack([q, e, s], 1)]; at = u.size
    if t > 0 and ch > 0 and rim:
        eu, ev = unit(b - a), unit(d - a)
        for U2, V2, U3, V3, way_ in ((U, 0 * U + cv, U, 0 * U, -ev), (0 * V + 1 - cu, V, 0 * V + 1, V, eu), (U[::-1], 0 * U + 1 - cv, U[::-1], 0 * U + 1, ev), (0 * V + cu, V[::-1], 0 * V, V[::-1], -eu)):
            k = len(U2); p += [P(U3[:, None], V3[:, None]), P(U2[:, None], V2[:, None]) + out * t]; m += [np.broadcast_to(unit(out + way_ * .9), (2 * k, 3))]; j = np.arange(k - 1) + at; tri += [np.stack([j, j + 1, j + k + 1], 1), np.stack([j, j + k + 1, j + k], 1)]; at += 2 * k
    dye = lin(dye); many = sum(len(q) for q in p); dye = np.broadcast_to(dye, (many, 3)) * 1.
    if mat == STEEL and at > u.size: q = np.concatenate(p)[u.size:]; k = np.repeat(np.array([0, 1.] * 4), [len(q_) for v_ in (U, V, U, V) for q_ in (v_, v_)])[:, None] * .75 * smooth(.25, .7, fbm(q.sum(1) * 2.3, q[:, 2] * 3.1 - q[:, 0], 91))[:, None]; dye[u.size:] = mix(dye[u.size:], WORN, k)   # (bare metal where hands and feet have rubbed an edge)
    return n.add(np.concatenate(p), np.concatenate(m), np.concatenate(tri), dye, mat, rough, glow)


def bar(n, a, b, w, h, dye=IRON, mat=STEEL, rough=.4, glow=None, up=(0, 0, 1.), even=.6):
    """A beam from a to b, w wide and h high."""
    a, b = np.asarray(a, float), np.asarray(b, float); d = unit(b - a); up = np.asarray(up, float); up = up if abs(d @ up) < .95 else np.array([0, 1., 0]); s = unit(np.cross(d, up)) * w / 2; t = unit(np.cross(s, d)) * h / 2; c = min(w, h) * .12
    for p, q in ((s + t, s - t), (s - t, -s - t), (-s - t, -s + t), (-s + t, s + t)): plate(n, a + q, b + q, b + p, a + p, 0, c, dye, mat, rough, glow, even)
    for e, sg in ((a, 1), (b, -1)): plate(n, e - s * sg - t, e - s * sg + t, e + s * sg + t, e + s * sg - t, 0, c, dye, mat, rough, glow, 2)
    return n


def light(n, a, b, w, k=3., c=WARM): d = unit(np.asarray(b, float) - a); return n.tube([a, mix(np.asarray(a, float), np.asarray(b, float), .5), b], w, 5, c, GLOW, glow=c * k * LIT)
def lamp(at, power, size=.12, c=(1., .52, .20)): LAMPS.append((np.array(at, float), power, size, tuple(c)))
def bend(*rows, many=40):
    """A smooth way through points."""
    q = np.array(rows, float); m = len(q); t = np.linspace(0, m - 1, many); i = np.clip(t.astype(int), 0, m - 2); f = (t - i)[:, None]; g = lambda k: np.where(((i + k) < 0)[:, None], 2 * q[0] - q[1], np.where(((i + k) >= m)[:, None], 2 * q[-1] - q[-2], q[np.clip(i + k, 0, m - 1)])); a, b, c, d = g(-1), g(0), g(1), g(2); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)


def horn(n, way_, r, dye=IRON, sides=20, rings=26, flat=.62, ridge=.05, many=120, tip=.04):
    """A horn: thick at its foot, grown in rings, a point at its end."""
    p = bend(*way_, many=many); t = np.linspace(0, 1, many); q = (t * rings) % 1; thick = r * ((1 - t) ** .72 * (1 - tip) + tip) * (1 + ridge * (1 - q) ** 2 * (1 - t ** 3)); m = len(n.parts); n.tube(p, thick, sides, dye, STEEL, .60, flat=flat); k = .86 + .24 * (1 - q) ** 1.5; n.parts[m]["dye"] = (np.repeat(k, sides + 1)[:, None] * mix(np.asarray(dye), LAVAROCK, .08)).astype("f"); return p, thick


def rivets(n, a, b, every=.28, r=.016, dye=BRONZE, out=(0, 0, 1.)):
    a, b = np.asarray(a, float), np.asarray(b, float); m = max(2, int(np.linalg.norm(b - a) / every) + 1)
    for k in np.linspace(0, 1, m): n.ball(a + (b - a) * k, r, dye, STEEL, 4, .35)


def stop(n, *lines, high=3.):
    """What holds him: circles along lines (x0, y0, x1, y1, radius), or single ones (x, y, radius). Written as the game has them: x, z = -y, radius, foot, height."""
    for row in lines:
        rows = [row] if len(row) == 3 else [(x, y, row[4]) for x, y in zip(*(np.linspace(row[k], row[k + 2], max(2, int(np.hypot(row[2] - row[0], row[3] - row[1]) / max(row[4] * .9, .12)) + 1)) for k in (0, 1)))]
        for x, y, r in rows: p, _ = n.world(np.array([[x, y, 0.]]), np.array([[0, 0, 1.]])); STOPS.append([round(float(p[0, 0]), 2), round(float(-p[0, 1]), 2), round(r, 2), round(float(p[0, 2]), 2), high])


# ---------------------------------------------------------------- the channel of iron
def middle(y): y = np.asarray(y, float); return 2.15 + .42 * np.cos((y + 4) / 12.) * smooth(75, 40, y)
HALF = .46
GRATES = (8.5, 23.5, 38.5, 53.5)   # where he can cross


def channel(n):
    """Kerbs of iron plates on both sides, a lip that the fire lights, and the gratings."""
    edges = np.arange(-9., 70.01, 1.58)
    for s, x0 in ((-1, GAP[0]), (1, GAP[1])):
        for y0, y1 in zip(edges, edges[1:]):
            a, b = y0 + .012, y1 - .012; m0, m1 = middle(a) + s * (HALF + .30), middle(b) + s * (HALF + .30); o, e = x0 - s * -.06, x0 - s * -.06; q = [(o, a, .0), (m0 - s * .0, a, .0), (m1, b, .0), (e, b, .0)]; q = q if s < 0 else [q[1], q[0], q[3], q[2]]; plate(n, *q, .022, .03, mix(IRON, COAL, n.r.uniform(0, .6)), STEEL, n.r.uniform(.26, .42), even=.25)
            i0, i1 = middle(a) + s * HALF, middle(b) + s * HALF; q = [(m0 - s * .012, a, 0), (i0, a, 0), (i1, b, 0), (m1 - s * .012, b, 0)]; q = q if s < 0 else [q[1], q[0], q[3], q[2]]; plate(n, *q, .075, .035, IRON2, STEEL, .34, even=.2); [n.ball(((m0 + i0) / 2, a + d, .078), .020, BRONZE, STEEL, 4, .35) for d in (.16, .78, 1.40)]
    n.sheet(lambda u, v: (middle(mix(-9, 70, u)) - HALF - .005 + .05 * v, mix(-9, 70, u), .07 - .75 * v), 420, 5, LAVAROCK, CLAY, True, .8); n.sheet(lambda u, v: (middle(mix(-9, 70, u)) + HALF + .005 - .05 * v, mix(-9, 70, u), .07 - .75 * v), 420, 5, LAVAROCK, CLAY, False, .8)
    for x0, s in ((GAP[0] - .06, -1), (GAP[1] + .06, 1)): n.sheet(lambda u, v: ((lambda e, m: mix(e, m, v) if s < 0 else mix(m, e, v))(x0, middle(mix(-9, 70, u)) + s * (HALF + .01)), mix(-9, 70, u), -.035 + 0 * u), 160, 2, COAL, CLAY, True, .9)   # (under the plates, so that the fire doesn't shine through their seams)
    for y in GRATES:
        m = float(middle(y)); W = 1.15
        for e in (-1, 1): bar(n, (m - HALF - .34, y + e * W, .055), (m + HALF + .34, y + e * W, .055), .16, .12, IRON2, rough=.34)
        for e in (-1, 1): bar(n, (m + e * (HALF + .24), y - W, .055), (m + e * (HALF + .24), y + W, .055), .16, .12, IRON2, rough=.34)
        for x in np.linspace(-HALF - .1, HALF + .1, 13): bar(n, (m + x, y - W, .06), (m + x, y + W, .06), .030, .085, IRON, rough=.34, even=.2)
        for d in (-.4, .4): bar(n, (m - HALF - .2, y + d, .04), (m + HALF + .2, y + d, .04), .05, .05, IRON, rough=.34)
    last = -9.
    for y in (*GRATES, 72.):
        ys = np.arange(last, y - 1.15, .42); [stop(n, (float(middle(q)), float(q), .44)) for q in ys]; last = y + 1.2
    for y in np.arange(-8, 69, 2.1): lamp((float(middle(y)), y, .10), 5.2, .35, (1., .36, .07))


# ---------------------------------------------------------------- the tram
RED, SIGN = LEATHER, lin("#6d5233")
def profile(k=0.):
    """Its side from the sill to the middle of the roof: (out from the middle, height)."""
    return np.array([(1.42, .34), (1.56, .62), (1.60, 1.06), (1.56, 2.30), (1.40, 2.78), (1.02, 3.14), (.50, 3.30), (0, 3.34)])


def car(n, long, doors, front=False, back=False, inside=True):
    """One wagon along y from 0 to long; its right side (+x) is the street's. doors: where they begin, each 1.7 wide."""
    P = profile(); cuts = sorted({0., long, *[d + o for d in doors for o in (0., 1.7)]}); D = {d for d in doors}; away = 0
    for s in (1, -1):
        put = lambda k, y, o=0.: (s * (P[k][0] + o), y, P[k][1]); order = lambda q: q if s > 0 else [q[1], q[0], q[3], q[2]]
        for y0, y1 in zip(cuts, cuts[1:]):
            door = s > 0 and y0 in D
            m = max(1, round((y1 - y0) / 1.5)); ys = np.linspace(y0, y1, m + 1)
            for a, b in zip(ys, ys[1:]):
                a, b = a + .014, b - .014
                if not door:
                    plate(n, *order([put(0, a), put(0, b), put(1, b), put(1, a)]), .03, .02, COAL); plate(n, *order([put(1, a), put(1, b), put(2, b), put(2, a)]), .05, .03, mix(IRON, LAVAROCK, n.r.uniform(0, .5)), rough=n.r.uniform(.28, .45), even=.25)
                    z0, z1 = P[2][1] + .03, P[3][1] - .04   # (the window in its frame)
                    f = lambda y, z, o=0.: (s * (np.interp(z, P[:, 1][:5], P[:, 0][:5]) + o), y, z); q = [f(a, z0), f(b, z0), f(b, z1), f(a, z1)]; fr = .075
                    for c0, c1 in (((a, z0), (b, z0)), ((a, z1), (b, z1)), ((a, z0), (a, z1)), ((b, z0), (b, z1))): bar(n, f(*c0), f(*c1), .07, .07, IRON, rough=.3, even=.5)
                    if not inside: plate(n, *order(q), .0, .01, COAL, CLAY, .3, glow=WARM * .5)
                    else: n.sheet(lambda u, v: (s * (np.interp(mix(z0, z1, v), P[:, 1][:5], P[:, 0][:5]) - .01), mix(a + fr, b - fr, u), mix(z0, z1, v)), 3, 2, COAL, GLASS, s < 0, .03)
                plate(n, *order([put(3, a), put(3, b), put(4, b), put(4, a)]), .05, .03, mix(IRON, COAL, n.r.uniform(0, .6)), rough=n.r.uniform(.28, .42), even=.25)
                for k in (4, 5, 6): plate(n, *order([put(k, a), put(k, b), put(k + 1, b), put(k + 1, a)]), .03, .03, mix(IRON, COAL, .5), rough=.45, even=.4)
        if s > 0:
            light(n, (1.63, .1, 2.44), (1.63, long - .1, 2.44), .018, 2.6)
            for y0, y1 in zip(cuts, cuts[1:]):
                if y0 in D: continue
                light(n, (1.655, y0 + .15, .80), (1.655, y1 - .15, .80), .020, 2.4); [plate(n, (1.60, y, .88), (1.60, y + .09, .88), (1.60, y + .20, 1.02), (1.60, y + .11, 1.02), .08, .01, BRONZE, rough=.3) for y in np.arange(y0 + .2, y1 - .4, .22)] if y1 - y0 < 3 else None
    # The spine of scales along its roof.
    for y in np.arange(.2, long - .3, .46): plate(n, (-.30, y, 3.30), (.30, y, 3.30), (.20, y + .56, 3.46), (-.20, y + .56, 3.46), .05, .03, mix(IRON, BRONZE, .12), rough=.36)
    for d in doors:
        # (Open doors: the leaves are pushed to both sides, a bronze frame, a lit sill, a step.)
        for y, e in ((d, -1), (d + 1.7, 1)): bar(n, (1.60, y, .34), (1.56, y, 2.56), .12, .14, BRONZE, rough=.3); light(n, (1.66, y - e * .085, .5), (1.62, y - e * .085, 2.4), .011, 2.2); plate(n, (1.68, y + min(e * .80, 0), .5), (1.68, y + max(e * .80, 0), .5), (1.66, y + max(e * .80, 0), 2.35), (1.66, y + min(e * .80, 0), 2.35), .035, .03, IRON2, rough=.3)
        for y, e in ((d, -1), (d + 1.7, 1)):   # (each leaf: a dark pane in a bronze frame, a ribbed foot)
            a, b = sorted((y + e * .08, y + e * .72)); f = lambda q, z: (float(np.interp(z, (.5, 2.35), (1.72, 1.70))), q, z); plate(n, f(a, 1.22), f(b, 1.22), f(b, 2.18), f(a, 2.18), .0, .05, COAL * .5, rough=.1, even=.3); [bar(n, f(*c0), f(*c1), .035, .035, BRONZE, rough=.35, even=.4) for c0, c1 in (((a, 1.22), (b, 1.22)), ((a, 2.18), (b, 2.18)), ((a, 1.22), (a, 2.18)), ((b, 1.22), (b, 2.18)))]; [bar(n, f(a, z), f(b, z), .03, .05, COAL, rough=.5, even=.4) for z in (.66, .78, .90, 1.02)]
        bar(n, (1.56, d, 2.56), (1.56, d + 1.7, 2.56), .16, .14, BRONZE, rough=.3); plate(n, (1.28, d, .36), (1.96, d, .30), (1.96, d + 1.7, .30), (1.28, d + 1.7, .36), .03, .02, IRON2, rough=.35); light(n, (1.97, d + .06, .29), (1.97, d + 1.64, .29), .016, 3.); plate(n, (1.96, d, .04), (1.96, d + 1.7, .04), (1.96, d + 1.7, .27), (1.96, d, .27), .0, .01, COAL)
        lamp((1.85, d + .85, 2.35), 9., .2); n.tube([(1.30, d + .30, .36), (1.30, d + .30, 1.4), (1.30, d + .30, 2.72)], .024, 9, GOLDEN, GOLD, .2)
    if inside:
        n.sheet(lambda u, v: (mix(-1.45, 1.30, u), mix(.1, long - .1, v), .36 + 0 * u), 7, int(long * 3), lin("#6a4c3b"), CLAY, False, .4); n.sheet(lambda u, v: (1.38 * np.cos(u * np.pi), mix(.05, long - .05, v), 2.35 + .78 * np.sin(u * np.pi)), 14, int(long * 2), lin("#7d685a"), CLAY, False, .6)
        for x in (-.5, .5): light(n, (x, .3, 3.0), (x, long - .3, 3.0), .032, 5., WHITEHOT)
        for y in np.arange(1.2, long, 2.4): lamp((0, y, 2.7), 13., .25, (1., .62, .30))
        for s in (-1, 1):
            for y in np.arange(.5, long - .9, .95):
                if s > 0 and any(d - .75 < y < d + 1.75 for d in doors): continue
                x = s * 1.02; n.box((x, y + .4, .80), (.62, .80, .14), .06, RED, CLAY, 3, .42, even=.3); n.box((s * 1.34, y + .4, 1.20), (.13, .80, .74), .06, RED, CLAY, 3, .42, even=.3); [bar(n, (x, y + e, .37), (x, y + e, .74), .05, .5, IRON, up=(0, 1, 0)) for e in (.06, .74)]
            n.tube([(s * .72, .3, 2.42), (s * .72, long / 2, 2.42), (s * .72, long - .3, 2.42)], .024, 7, GOLDEN, CLAY, .9)   # (Dull: a thin polished bar glitters in the game.)
            for y in np.arange(.8, long - .5, .62): n.tube([(s * .72, y, 2.42), (s * .72, y, 2.24)], .012, 5, RED, CLAY, .5); w = np.linspace(0, TAU, 13); n.tube(np.stack([0 * w + s * .72, y + .075 * np.sin(w), 2.17 + .08 * np.cos(w)], -1), .015, 5, GOLDEN, CLAY, .9, shut=False)
        for y in np.arange(2.4, long, 3.4): n.tube([(0, y, .36), (0, y, 1.6), (0, y, 3.05)], .022, 8, GOLDEN, GOLD, .2)
    # Under it: what it glides on, and the ends.
    plate(n, (1.42, .2, .10), (1.42, long - .2, .10), (1.42, long - .2, .36), (1.42, .2, .36), .0, .02, COAL); light(n, (1.30, .3, .12), (1.30, long - .3, .12), .02, 1.6, FIRE)
    for y, e in ((0., -1), (long, 1)):
        if (e < 0 and front): continue
        for a, b in zip(range(len(P) - 1), range(1, len(P))): q = [(-P[a][0], y, P[a][1]), (P[a][0], y, P[a][1]), (P[b][0], y, P[b][1]), (-P[b][0], y, P[b][1])]; plate(n, *(q if e < 0 else [q[1], q[0], q[3], q[2]]), .0, .01, COAL, rough=.5, even=.8)


def nose(n):
    """Its head, towards him (-y): a slanting pane under a great horn, slashes of light, gills."""
    P = profile(); L = 3.3
    def at(u, v):   # u: round the front from the far side to the street's; v: 0 the sill, 1 the roof
        a = (u - .5) * np.pi; z = mix(.34, 3.30, v); w = np.interp(z, P[:, 1][:7], P[:, 0][:7]); lean = 1.75 * smooth(.12, 1., v); k = 3.4; c, s = np.cos(a), np.sin(a); rr = (np.abs(c) ** k + np.abs(s) ** k) ** (-1 / k); return s * rr * w, -c * rr * (L - lean), z
    f = lambda u, v, o=0.: np.array([float(q) for q in at(np.array(u), np.array(v))]) * [1 + o, 1 + o * .6, 1]
    bands = [(0, .15, COAL), (.15, .33, IRON), (.33, .44, IRON2), (.78, .88, IRON), (.88, 1., mix(IRON, COAL, .5))]; us = np.linspace(.0, 1., 13)
    for k, (v0, v1, dye) in enumerate(bands):
        for a, b in zip(us[::4], us[4::4]): a, b = a + .004, b - .004; n.sheet(lambda u, v: at(mix(a, b, u), mix(v0 + .005, v1 - .005, v)), 12, 4, mix(dye, COAL, .45), STEEL, False, .42 + .05 * (k % 2))
    n.sheet(lambda u, v: tuple(c * q for c, q in zip(at(u, v), (.975, .975, 1.))), 24, 8, COAL * .4, CLAY, False, .8)   # (What one sees in the seams.)
    for a, b in zip(us[::3], us[3::3]): w = np.linspace(a + .004, b - .004, 2); n.sheet(lambda u, v: at(mix(w[0], w[1], u), mix(.445, .775, v)), 14, 10, lin("#0c0b0d"), STEEL, False, .05)   # (Panes so dark that one sees only what they mirror.)
    for u in us[1:-1:3]: n.tube([f(u, .44, .01), f(u, .61, .01), f(u, .78, .01)], .035, 6, IRON, STEEL, .3)
    for a, b in ((.60, .97), (.40, .03)):
        for v, e in ((.40, 0), (.235, .05)): t = np.linspace(a + (e if a > .5 else -e), b, 14); n.tube(np.stack([f(u, v + .05 * k, .035) for u, k in zip(t, np.linspace(0, 1, 14))]), .030 if v > .3 else .022, 6, WHITEHOT, GLOW, glow=WHITEHOT * LIT * (6 if v > .3 else 3))
    for k in range(6):   # gills
        for a, b in ((.86, .96), (.14, .04)): n.tube(np.stack([f(u, .17 + .022 * k + .03 * w, .03) for u, w in zip(np.linspace(a, b, 5), np.linspace(0, 1, 5))]), .020, 5, COAL, STEEL, .3)
    # The horn: it springs from over the door, runs forward along the roof's edge and bends down and out past the pane.
    for s in (1, -1): horn(n, [(s * 1.05, 2.9, 3.42), (s * 1.34, 1.3, 3.30), (s * 1.56, -.6, 3.16), (s * 1.66, -2.0, 2.94), (s * 1.50, -3.2, 2.90), (s * 1.18, -4.1, 3.10)], .40, mix(IRON, COAL, .2), rings=30, flat=.50, ridge=.018, many=110)
    lamp((1.3, -4.2, 1.2), 7., .4); stop(n, (-1.4, -2.0, 1.4, -2.0, .55), (0, -1., 1.1))


def tram(n, x, y):
    """Three wagons at the kerb. x: its street side stands 1.6 to the right of its middle."""
    n.push((x, y, .0)); nose(n); z = n.zone
    for k, (at, long, doors) in enumerate(((0., 11.4, (1.7, 7.6)), (11.9, 11.4, (2.2, 7.6)), (23.8, 11.4, (2.2, 7.6)))): n.push((0, at, 0)); n.zone = min(z + (k > 0), 2); car(n, long, doors, front=k == 0); stop(n, *[(1.35, a + .2, 1.35, b - .2, .30) for a, b in zip((0, *[d + 1.7 for d in doors]), (*doors, long)) if b - a > .5], (-1.45, 0, -1.45, long, .25), *[(1.02 * s, q, 1.02 * s, r, .30) for s, q, r in ((-1, .6, long - .5),)], (-1.3, .0, 1.3, .0, .2), (-1.3, long, 1.3, long, .2)); n.pop()
    for at in (11.65, 23.55): n.box((0, at, 1.75), (2.6, .55, 2.7), .2, COAL, CLAY, 3, .7, even=.6)
    n.zone = z; n.pop()


# ---------------------------------------------------------------- horns over the street, banners, lamps
def gate(n, y, half=8.6, high=12.5, k=1.):
    """Two giant horns, one from each side, with small lamps along their inner edge."""
    for s in (-1, 1):
        rows = [(s * (half + .2), y, -.5), (s * (half + .7), y, high * .28), (s * (half + .1), y, high * .55), (s * (half - 2.1), y, high * .80), (s * (half - 5.0), y, high)]; p, r = horn(n, rows, 1.15 * k * 1.3, mix(IRON, COAL, .3), 24, 30, .60, .014, 150, .03)
        d = unit(np.gradient(p, axis=0)); inner = np.cross(d, np.array([0, 1., 0])) * -s; inner = unit(inner)
        for q in np.linspace(.10, .80, 13): i = int(q * 149); c = p[i] + np.array([0, -.62 * r[i], 0]); e = d[i] * .26; w = n.fine; plate(n, c - e - inner[i] * .07 + [0, .01, 0], c - e + inner[i] * .07 + [0, .01, 0], c + e + inner[i] * .07 + [0, .01, 0], c + e - inner[i] * .07 + [0, .01, 0], .03, .01, WHITEHOT, GLOW, glow=WHITEHOT * 6. * LIT) if s > 0 else plate(n, c - e + inner[i] * .07 + [0, .01, 0], c - e - inner[i] * .07 + [0, .01, 0], c + e - inner[i] * .07 + [0, .01, 0], c + e + inner[i] * .07 + [0, .01, 0], .03, .01, WHITEHOT, GLOW, glow=WHITEHOT * 6. * LIT)
        # (Its foot: a ring of plates, riveted.)
        x, K = s * (half + .25), 1.3 * k
        for a in range(10): w0, w1 = a / 10 * TAU, (a + 1) / 10 * TAU; g = lambda w, q, z: (x + np.cos(w) * q, y + np.sin(w) * q * .9, z); plate(n, g(w0 + .03, 1.75 * K, 0), g(w1 - .03, 1.75 * K, 0), g(w1 - .03, 1.40 * K, 1.25), g(w0 + .03, 1.40 * K, 1.25), .07, .05, mix(IRON, BRONZE, .10 + .12 * (a % 2)), rough=.36, even=.3); plate(n, g(w0 + .03, 1.40 * K, 1.25), g(w1 - .03, 1.40 * K, 1.25), g(w1 - .03, .8 * K, 1.5), g(w0 + .03, .8 * K, 1.5), .04, .03, COAL, rough=.4)
        stop(n, (x, y, 1.75 * K)); lamp((x - s * 1.9, y - 1.6, 1.0), 20, .3); lamp((s * (half - 3.), y - .9, high * .80), 12, .3)


def banner(n, at, wide, long, colour, turn=0., swallow=True):
    """Cloth that hangs from a bar, its foot cut to points, edged with gold."""
    n.push(at, turn); c = np.asarray(colour); fold = lambda u, v: .07 * np.sin(u * TAU * 2.2 + v * 2.) * (.35 + .65 * v) + .03 * np.sin(u * TAU * 5 + v * 5); foot = lambda u: long * (1 - .20 * (1 - np.abs(u - .5) * 2) ** 1.0) if swallow else long * (.84 + .16 * (1 - np.abs(u - .5) * 2))
    dye = lambda u, v: tuple(np.where((np.abs(u - .5) > .455) | (v > .955), g, q * (.82 + .30 * fbm(u * 7, v * 22, 3))) for q, g in zip(c, GOLDEN * .8))
    for flip in (False, True): n.sheet(lambda u, v: ((u - .5) * wide, fold(u, v) + (-.006 if flip else .006), -v * foot(u)), 26, 30, dye, CLAY, flip, .8, sway=lambda u, v: .9 * v ** 1.5)
    bar(n, (-wide * .56, 0, .03), (wide * .56, 0, .03), .07, .07, BRONZE, rough=.3); [n.tube([(s * wide * .56, 0, .03), (s * wide * .62, 0, .10), (s * wide * .64, 0, .24)], [.04, .03, .008], 7, BRONZE, STEEL, .3) for s in (-1, 1)]; n.pop()


def mast(n, x, y, high, arm, colours, long=4.2, wide=1.25):
    """An iron mast with an arm towards the street and a banner on it."""
    for z0, z1, w in ((0, high * .4, .42), (high * .4, high * .8, .34), (high * .8, high, .26)): bar(n, (x, y, z0), (x, y, z1), w, w, mix(IRON, COAL, .4), up=(0, 1., 0), even=1.)
    horn(n, [(x, y, high - .2), (x + np.sign(arm) * .2, y, high + .7), (x + np.sign(arm) * .9, y, high + 1.25)], .17, IRON, 10, 8, .8, many=24); bar(n, (x, y, high - .5), (x + arm, y, high - .5), .14, .20, IRON); k = len(colours)
    for i, c in enumerate(colours): banner(n, (x + arm * (i + .62) / k, y, high - .64), wide, long, c)
    light(n, (x + np.sign(arm) * .23, y - .2, .8), (x + np.sign(arm) * .19, y - .2, high * .38), .014, 2.2); stop(n, (x, y, .34))


def brazier(n, x, y, high=2.5, power=19.):
    """A lamp of the street: three small horns that hold a bowl of fire."""
    for k in range(3): a = k / 3 * TAU + .5; c, s = np.cos(a), np.sin(a); horn(n, [(x + c * .30, y + s * .30, 0), (x + c * .12, y + s * .12, high * .5), (x + c * .20, y + s * .20, high * .86), (x + c * .42, y + s * .42, high * 1.10)], .075, mix(IRON, BRONZE, .2), 8, 14, 1., many=34)
    n.lathe([(0, .44), (.10, .44), (.16, .34), (.18, 0)], 12, IRON2, STEEL, (x, y, 0), .36); n.lathe([(high * .80, 0), (high * .82, .14), (high * .90, .27), (high * .96, .31), (high * .95, .26), (high * .92, .0)], 18, BRONZE, STEEL, (x, y, 0), .3)
    for k in range(9): a = k * 2.4; q = .15 * np.sqrt(k / 9); n.ball((x + np.cos(a) * q, y + np.sin(a) * q, high * .95), .075, COAL, GLOW, 5, .5, glow=LIT * mix(FIRE * 2.2, WHITEHOT * 6, _h(k, x, 2)))
    lamp((x, y, high + .22), power, .16); stop(n, (x, y, .42))


# ---------------------------------------------------------------- walls with windows
def flank(n, x, s, d, h, near=True):
    """What a side wall of iron carries: posts, belts, rivets and a few lit slits. It lies at x and looks to s."""
    m = max(1, round(d / 1.5)); X = x + s * .05; ys = np.linspace(.1, d - .1, m + 1); zs = np.linspace(.12, h - .12, max(2, round(h / 1.7)) + 1)
    for y in ys: bar(n, (X, y, 0), (X, y, h), .18, .16, mix(IRON, COAL, .3), rough=.45, up=(0, 1., 0), even=1.)
    for z in zs: bar(n, (X + s * .02, 0, z), (X + s * .02, d, z), .10, .14, mix(IRON, BRONZE, .2), rough=.42, even=1.)
    if not near: return
    for i, (a, b) in enumerate(zip(ys, ys[1:])):
        for k, (e, f) in enumerate(zip(zs, zs[1:])):
            rivets(n, (x + s * .03, a + .18, e + .16), (x + s * .03, b - .18, e + .16), .24, .018); y = (a + b) / 2
            if k % 2 == 1: light(n, (x + s * .05, y, e + .35), (x + s * .05, y, f - .25), .035, 2.2)
            else: [bar(n, (x + s * .03, y + o, e + .34), (x + s * .03, y + o, f - .2), .05, .05, COAL, up=(0, 1., 0), even=2) for o in (-.24, 0, .24)]


def door(n, x, w, h, seed=0):
    """A house's door in its front (y 0, looking to -y): iron leaves under a pointed bow of bronze, a lit slit between them, a lamp, a step."""
    hw = w / 2; t = np.linspace(-1, 1, 15); top = lambda q: h * (.74 + .26 * (1 - np.abs(q) ** 1.6)); n.tube(np.stack([x + t * (hw + .05), 0 * t - .16, top(t)], -1), .07, 8, BRONZE, STEEL, .4); [bar(n, (x + s * (hw + .05), -.16, 0), (x + s * (hw + .05), -.16, h * .74), .14, .16, BRONZE, rough=.4, up=(0, 1., 0), even=.5) for s in (-1, 1)]
    n.sheet(lambda u, v: (x + (u - .5) * w, -.05 + 0 * u, v * top((u - .5) * 2)), 10, 8, mix(HOUSES[seed % 3], COAL, .55), STEEL, False, .55); light(n, (x, -.08, .25), (x, -.08, h * .9), .014, 2.)
    for s in (-1, 1): [rivets(n, (x + s * hw * .2, -.06, z), (x + s * hw * .85, -.06, z), .16, .020) for z in (.35, h * .30, h * .55)]; n.tube([(x + s * hw * .18, -.14, h * .38), (x + s * hw * .18, -.16, h * .44), (x + s * hw * .18, -.14, h * .50)], .022, 6, GOLDEN, CLAY, .8)
    n.box((x, -.34, .05), (w + .5, .56, .12), .03, IRON2, STEEL, 2, .5, even=.4); n.ball((x, -.34, h + .16), .085, WARM, GLOW, 6, glow=WARM * 4 * LIT); bar(n, (x, 0, h + .28), (x, -.36, h + .28), .05, .05, BRONZE)


def front(n, w, h, d=3., floors=2, bays=None, glow=1., horns=True, near=False, seed=0):
    """A house of iron, its front at y 0 looking to -y, w wide: ribs from foot to roof, tall narrow windows between them, a lit eave, two horns."""
    bays = bays or max(2, round(w / 1.5)); b = w / bays; fh = h / floors; dye = lambda k: mix(IRON, [COAL, LAVAROCK, BRONZE][int(k * 3) % 3], .25 * k); ev = .5 if near else 2.
    n.sheet(lambda u, v: ((u - .5) * w, 0 * u, v * h), max(2, int(w / (.6 if near else 1.6))), max(2, int(h / (.6 if near else 1.6))), lin("#45372f"), CLAY, False, .7)
    for s in (-1, 1): q = [(s * w / 2, 0, 0), (s * w / 2, d, 0), (s * w / 2, d, h), (s * w / 2, 0, h)]; plate(n, *(q if s > 0 else [q[1], q[0], q[3], q[2]]), .0, .05, IRON, rough=.5, even=1.2); flank(n, s * w / 2, s, d, h, near)
    plate(n, (-w / 2, 0, h), (w / 2, 0, h), (w / 2, d, h), (-w / 2, d, h), .0, .05, COAL, rough=.6, even=1.5)
    for i in range(bays + 1): x = -w / 2 + i * b; bar(n, (x, -.10, 0), (x, -.10, h + .25 + .35 * (i % 2)), .20, .34, dye(_h(i, seed, 1)), rough=.4, up=(0, 1., 0), even=ev)
    for f in range(floors):
        z = f * fh; bar(n, (-w / 2, -.16, z + fh), (w / 2, -.16, z + fh), .34, .22, mix(IRON, BRONZE, .18), rough=.36, even=ev)
        for i in range(bays):
            x, k = -w / 2 + (i + .5) * b, _h(i + seed * 3.1, f, 5); on = k > .28; c = mix(FIRE, WHITEHOT, (.08 if near else .35) + (.3 if near else .6) * _h(i, f, seed + 9)); g = glow * (.17 if near else 1.) * (1.1 + 1.9 * _h(i, f + seed, 7)) if on else .03; ww, z0, z1 = b - .52, z + fh * .22, z + fh * .86
            if ww < .15: continue
            if near and f == 0 and ww > .6 and (i == int(_h(seed, 1, 12) * bays) or bays > 6 and i == int(_h(seed, 2, 13) * bays)): door(n, x, ww, min(2.6, fh * .86), seed); plate(n, (x - ww / 2, -.05, min(2.6, fh * .86) + .5), (x + ww / 2, -.05, min(2.6, fh * .86) + .5), (x + ww / 2, -.05, z + fh - .3), (x - ww / 2, -.05, z + fh - .3), .05, .06, mix(IRON, BRONZE, .3), rough=.5, even=.4) if fh > 3.7 else None; continue
            if near: plate(n, (x - ww / 2, -.05, z + .18), (x + ww / 2, -.05, z + .18), (x + ww / 2, -.05, z0 - .14), (x - ww / 2, -.05, z0 - .14), .04, .05, mix(IRON, LAVAROCK, .2 + .5 * _h(i, f, seed + 4)), rough=.5, even=.4) if z0 - z > .5 else None; rivets(n, (x - ww * .4, -.10, z0 - .22), (x + ww * .4, -.10, z0 - .22), .15, .016) if z0 - z > .5 else None
            else: bar(n, (x - ww / 2, -.05, mix(z0, z1, .55)), (x + ww / 2, -.05, mix(z0, z1, .55)), .07, .05, COAL, even=3); bar(n, (x, -.05, z0), (x, -.05, z1), .06, .05, COAL, up=(0, 1, 0), even=3)
            n.sheet(lambda u, v: (x + (u - .5) * ww, -.03 + 0 * u, mix(z0, z1, v)), 2, 4 if near else 2, COAL, GLOW, False, .4, glow=lambda u, v: tuple(q * g * LIT * (.35 + .9 * v) for q in c))
            if near: [bar(n, (x + e * ww / 6, -.06, z0), (x + e * ww / 6, -.06, z1), .03, .04, COAL, up=(0, 1, 0), even=2) for e in (-1, 1)]; [bar(n, (x - ww / 2, -.06, mix(z0, z1, q)), (x + ww / 2, -.06, mix(z0, z1, q)), .035, .05, IRON, even=2) for q in (.22, .48, .74)]; [n.tube(bend((x + e * ww * .5, -.08, mix(z0, z1, .74)), (x + e * ww * .22, -.09, mix(z0, z1, .80)), (x, -.08, z1), many=7), .022, 5, BRONZE, STEEL, .35) for e in (-1, 1)]; plate(n, (x - ww / 2 - .05, -.20, z0 - .10), (x + ww / 2 + .05, -.20, z0 - .10), (x + ww / 2 + .05, -.02, z0), (x - ww / 2 - .05, -.02, z0), .02, .02, BRONZE, rough=.35)
    light(n, (-w / 2 + .1, -.34, h - .13), (w / 2 - .1, -.34, h - .13), .022 if near else .05, 2.4 * glow)
    if horns: [horn(n, [(s * w * .44, .2, h), (s * w * .52, .1, h + w * .10), (s * w * .48, 0, h + w * .22), (s * w * .36, -.1, h + w * .30)], max(.14, w * .035), IRON, 10, 9, .8, many=30 if near else 14) for s in (-1, 1)]


def stack(n, x, y, z, h, r, seed=0):
    """A chimney with rings."""
    n.lathe([(0, r * 1.25), (h * .08, r * 1.2), (h * .1, r), (h * .5, r * .94), (h * .52, r * 1.1), (h * .56, r * 1.1), (h * .58, r * .92), (h * .92, r * .88), (h * .94, r * 1.08), (h, r * 1.08), (h, r * .8), (h * .9, 0)], 14, mix(IRON, COAL, .4), STEEL, (x, y, z), .5); p, _ = n.world(np.array([[x, y, z + h]], float), np.array([[0, 0, 1.]])); PLUMES.append([round(float(p[0, 0]), 1), round(float(-p[0, 1]), 1), round(float(p[0, 2]), 1), round(float(r), 2)])
PLUMES = []


def arcade(n, x, y0, y1, deep=5.5, high=4.6):
    """The feast hall: a row of arches open to the street (it lies at x and looks to -x), tables and fire inside, a lit gallery above."""
    bays = max(1, round((y1 - y0) / 4.)); b = (y1 - y0) / bays; n.push((x, y1, 0), -np.pi / 2); w = y1 - y0   # (now along +x: back down the street; its front looks to -y)
    n.sheet(lambda u, v: (u * w, deep + 0 * u, v * high), int(w / .8), 7, lin("#7d5a48"), CLAY, False, .7); n.sheet(lambda u, v: (u * w, v * deep, .03 + 0 * u), int(w / .6), 9, lin("#5a473d"), CLAY, False, .35); n.sheet(lambda u, v: (u * w, v * deep, high + 0 * u), int(w / .8), 7, lin("#7a5644"), CLAY, True, .7)
    for i in range(bays + 1):
        X = i * b; bar(n, (X, .12, 0), (X, .12, high * .56), .46, .40, IRON, up=(0, 1., 0), even=.4); plate(n, (X - .24, -.10, .0), (X + .24, -.10, .0), (X + .18, -.10, high * .5), (X - .18, -.10, high * .5), .05, .04, mix(IRON, BRONZE, .2), rough=.33, even=.3); light(n, (X, -.17, .5), (X, -.17, high * .46), .012, 2.4); stop(n, (X, .1, .36)); bar(n, (X, deep - .1, 0), (X, deep - .1, high), .3, .3, IRON, up=(0, 1., 0))
        if i < bays:
            a = np.linspace(0, np.pi, 21); hw, rise, foot = b / 2 - .20, high * .40, high * .56
            for o, r, dye, mat in ((0, .13, IRON, STEEL), (-.13, .035, BRONZE, STEEL)): n.tube(np.stack([X + b / 2 - np.cos(a) * hw, 0 * a + o, foot + np.sin(a) ** .8 * rise], -1), r, 9, dye, mat, .33)
            n.tube(np.stack([X + b / 2 - np.cos(a) * (hw - .17), 0 * a - .02, foot + np.sin(a) ** .8 * (rise - .15)], -1), .018, 5, WARM, GLOW, glow=WARM * 3.4 * LIT)
            n.sheet(lambda u, v: (X + b / 2 - np.cos(u * np.pi) * hw, 0 * u - .02, mix(foot + np.sin(u * np.pi) ** .8 * rise, high + .1, v)), 20, 2, mix(IRON, LAVAROCK, .4), STEEL, False, .45)
            lamp((X + b / 2, deep * .5, high - .7), 130., .3, (1., .62, .30)); n.lathe([(0, .1), (.05, .34), (.16, .40), (.2, .34), (.2, 0)], 14, BRONZE, STEEL, (X + b / 2, deep * .5, high - 1.15), .3); n.tube([(X + b / 2, deep * .5, high - .95), (X + b / 2, deep * .5, high)], .015, 5, BRONZE, STEEL, .3); n.sheet(lambda u, v: (X + b / 2 + np.cos(u * TAU) * .32 * v, deep * .5 + np.sin(u * TAU) * .32 * v, high - .94 + 0 * u), 12, 2, FIRE, GLOW, False, glow=WHITEHOT * 5 * LIT, shut=True)
            table(n, (X + b / 2, 2.5), b * .80, seed=i + int(y0))
            plate(n, (X + b / 2 - .9, deep - .04, .9), (X + b / 2 + .9, deep - .04, .9), (X + b / 2 + .9, deep - .04, 3.4), (X + b / 2 - .9, deep - .04, 3.4), .04, .05, HOUSES[(i + 1) % 5] * .8, CLAY, .8, even=.3)
    stop(n, (0, deep - .3, w, deep - .3, .3), (0, .4, 0, deep, .3), (w, .4, w, deep, .3))
    for X in (.03, w - .03): plate(n, *([(X, deep, 0), (X, 0, 0), (X, 0, high), (X, deep, high)] if X < 1 else [(X, 0, 0), (X, deep, 0), (X, deep, high), (X, 0, high)]), .03, .03, IRON, even=.8); plate(n, *([(X, 0, 0), (X, deep, 0), (X, deep, high), (X, 0, high)] if X < 1 else [(X, deep, 0), (X, 0, 0), (X, 0, high), (X, deep, high)]), .03, .03, lin("#7d5a48"), CLAY, even=.8)
    flank(n, 0, -1, deep, high); flank(n, w, 1, deep, high)
    # The gallery over it, and a second, lower row of arches set back.
    bar(n, (-.2, -.25, high + .2), (w + .2, -.25, high + .2), .9, .34, mix(IRON, BRONZE, .16), rough=.34, even=.5); light(n, (0, -.62, high + .03), (w, -.62, high + .03), .018, 3.)
    for X in np.arange(.3, w, .42): bar(n, (X, -.60, high + .36), (X, -.60, high + 1.25), .035, .035, IRON, up=(0, 1, 0), even=2)
    bar(n, (-.1, -.60, high + 1.28), (w + .1, -.60, high + 1.28), .09, .08, BRONZE, rough=.3, even=1.); n.push((w / 2, 1.3, high + .35)); front(n, w, 3.1, 4., 1, max(3, round(w / 1.5)), 1.15, False, True, int(y0)); n.pop(); [lamp((X, .2, high + 2.6), 16., .3) for X in np.arange(2., w, 4.)]
    for X in np.linspace(.4, w - .4, bays + 1): horn(n, [(X, .9, high + 3.4), (X, .2, high + 4.1), (X, -.9, high + 4.2), (X, -1.7, high + 3.7)], .17, mix(IRON, BRONZE, .1), 10, 10, .7, many=26)
    n.pop()


def table(n, at, long, seed=0):
    """A heavy table with a trough of fire down its middle, plates and cups, high chairs of iron and red leather."""
    n.push((*at, 0)); bar(n, (-long / 2, 0, .88), (long / 2, 0, .88), 1.15, .11, lin("#3a241a"), CLAY, .5, even=.25); [bar(n, (s * long * .36, 0, 0), (s * long * .36, 0, .84), .22, .8, IRON, up=(0, 1, 0)) for s in (-1, 1)]; bar(n, (-long * .42, 0, .955), (long * .42, 0, .955), .24, .05, BRONZE, rough=.3); stop(n, (-long / 2 + .3, 0, long / 2 - .3, 0, .55), high=1.)
    for k in range(int(long * 7)): x = (k + .5) / int(long * 7) * long * .8 - long * .4; n.ball((x, .04 * np.sin(k * 2.3), .99), .045, COAL, GLOW, 4, .5, glow=LIT * mix(FIRE * 2, WHITEHOT * 5, _h(k, seed, 4)))
    lamp((0, 0, 1.25), 14., .3)
    for k, x in enumerate(np.linspace(-long * .40, long * .40, max(2, int(long / .8)))):
        for s in (-1, 1):
            n.lathe([(0, .0), (.008, .13), (.025, .16), (.015, .11), (.012, 0)], 14, BRONZE, STEEL, (x, s * .38, .94), .35); n.ball((x, s * .38, .975), .075, lin("#6b2c14"), CLAY, 5, .5, k=(1.2, .8, .5)); n.lathe([(0, .035), (.02, .03), (.1, .05), (.16, .055), (.16, .045), (.1, 0)], 9, GOLDEN, GOLD, (x + .2, s * .30, .94), .25)
            c = s * .86; n.box((x, c, .52), (.52, .48, .10), .04, LEATHER, CLAY, 2, .45, even=.3); n.box((x, c + s * .22, 1.02), (.48, .08, .84), .035, LEATHER, CLAY, 2, .45, even=.3)
            for e in (-1, 1): bar(n, (x + e * .25, c + s * .25, 0), (x + e * .25, c + s * .29, 1.56), .05, .06, IRON, up=(0, 1, 0), even=2); bar(n, (x + e * .25, c - s * .2, 0), (x + e * .25, c - s * .2, .48), .05, .05, IRON, up=(0, 1, 0), even=2); n.tube([(x + e * .25, c + s * .29, 1.54), (x + e * .30, c + s * .31, 1.70), (x + e * .24, c + s * .30, 1.84)], [.035, .026, .005], 6, IRON, STEEL, .35)
    n.pop()


def forge(n, x, y0, y1, deep=8., high=6.2):
    """The open forge: a vault on ribs like horns; a crucible on a crane pours into its mould, a furnace burns at the back, anvils and a counter of worn iron stand at the street."""
    from works import helm, works
    n.push((x, y1, 0), -np.pi / 2); w = y1 - y0; ribs = 5; n.real = "plates"
    n.sheet(lambda u, v: (u * w, v * deep, .03 + 0 * u), int(w / .22), 36, lin("#4d3f38"), CLAY, False, .4); n.real = None; n.sheet(lambda u, v: (u * w, deep + 0 * u, v * high * .8), int(w / .5), 10, lin("#4e3a2f"), CLAY, False, .8)
    arc = lambda t, o=0.: (deep * (.46 - .54 * np.cos(t * np.pi)) - .3, (high + o) * np.sin(np.clip(t, 0, 1) * np.pi) ** .55)   # (from the street over the roof to the back wall)
    for i in range(ribs):
        X = i / (ribs - 1) * w; t = np.linspace(.0, .97, 44); yy, zz = arc(t); q = np.stack([0 * t + X, yy, zz], -1); m = .20 * (1.15 - .45 * t); n.tube(q, m, 14, mix(IRON, COAL, .35), STEEL, .62, flat=.7); stop(n, (X, arc(np.array(.02))[0] + .1, .42))
        for k in range(13, 40, 4): c = q[k]; d = unit(q[k + 1] - q[k]); o = np.array([0, -d[2], d[1]]); c = c + o * m[k] * .98 if d[2] > -2 else c; plate(n, c - d * .16 + [-.05, 0, 0], c - d * .16 + [.05, 0, 0], c + d * .16 + [.05, 0, 0], c + d * .16 + [-.05, 0, 0], .02, .01, WHITEHOT, GLOW, glow=WHITEHOT * 3.5 * LIT)
    for i in range(ribs - 1):
        X0, X1 = i / (ribs - 1) * w + .22, (i + 1) / (ribs - 1) * w - .22; ts = np.linspace(.27, .97, 10)
        for a, b in zip(ts, ts[1:]):
            (p0, z0), (p1, z1) = arc(a + .006), arc(b - .006); plate(n, (X0, p0, z0), (X1, p0, z0), (X1, p1, z1), (X0, p1, z1), .06, .05, mix(IRON, LAVAROCK, n.r.uniform(0, .5)), rough=n.r.uniform(.3, .5), even=.6); plate(n, (X1, p0, z0 - .05), (X0, p0, z0 - .05), (X0, p1, z1 - .05), (X1, p1, z1 - .05), .0, .03, lin("#4a372d"), CLAY, .7, even=.5)
        p0, z0 = arc(.27); light(n, (X0, p0 - .05, z0 - .07), (X1, p0 - .05, z0 - .07), .022, 3.2)
    for flip in (False, True): n.sheet(lambda u, v: (0 * u + (0. if flip else .03), arc(u * .97)[0], arc(u * .97)[1] * v), 40, 14, lin("#4f3b30"), CLAY, flip, .6)   # (Shut at its far end only: whoever comes up the street looks in.)
    for i in range(ribs): X = i / (ribs - 1) * w; t = np.linspace(.0, .97, 44); yy, zz = arc(t); q = np.stack([0 * t + X, yy, zz], -1); m = .20 * (1.15 - .45 * t); n.tube(q[9:13], m[9:13] * 1.12, 14, BRONZE, STEEL, .5, flat=.72)
    # (Its far wall, which one sees from the start: posts, belts, and the smiths' sign, a horned head over an anvil.)
    for t in (.24, .36, .47, .58, .70, .82): Y, Z = arc(np.array(t)); bar(n, (.10, Y, 0), (.10, Y, Z - .1), .16, .14, IRON, rough=.5, up=(0, 1., 0), even=.5)
    for Z in (1.05, 2.55): bar(n, (.13, .5, Z), (.13, deep - .5, Z), .10, .13, mix(IRON, BRONZE, .4), rough=.45, even=.5)
    for e in (-1, 1): Y = deep * .5; o = lambda q: q if e < 0 else [q[1], q[0], q[3], q[2]]; plate(n, *o([(.22, Y + e * .95, 4.75), (.22, Y, 4.0), (.22, Y, 3.45), (.22, Y + e * 1.1, 4.35)]), .08, .05, BRONZE, rough=.45, even=.3); plate(n, *o([(.22, Y + e * .34, 2.9), (.22, Y, 2.9), (.22, Y, 3.45), (.22, Y + e * .16, 3.45)]), .08, .05, BRONZE, rough=.45, even=.3)
    # The furnace: a great mouth of fire in the back wall, with teeth.
    F = w * .63; n.sheet(lambda u, v: (F + (u - .5) * 2.6, deep - .08 + 0 * u, .7 + v * 1.9 * np.sin(np.clip(u, .02, .98) * np.pi) ** .4), 24, 10, FIRE, GLOW, False, glow=lambda u, v: tuple(c * (.25 + 2.6 * (1 - v) ** 1.5 * fbm(u * 6, v * 5, 3)) for c in mix(FIRE, WHITEHOT, .3))); a = np.linspace(0, np.pi, 24); n.tube(np.stack([F - np.cos(a) * 1.45, 0 * a + deep - .15, .6 + 2.15 * np.sin(a) ** .6], -1), .22, 10, LAVAROCK, CLAY, .8); bar(n, (F - 1.6, deep - .3, .55), (F + 1.6, deep - .3, .55), .7, .35, IRON); [horn(n, [(F + e, deep - .2, 2.7), (F + e, deep - .32, 2.25), (F + e * .94, deep - .30, 1.95)], .12, LAVAROCK, 8, 5, 1., many=14) for e in np.linspace(-.85, .85, 6)]; lamp((F, deep - 1.3, 1.7), 520., .5, (1., .44, .13)); [lamp((X, 5.6, 3.1), 190., .4, (1., .66, .36)) for X in (w * .22, w * .80)]
    for e in (-1.9, 1.9): n.lathe([(0, .42), (.3, .42), (.34, .30), (4.4, .30), (4.5, .38), (4.7, .38)], 16, IRON2, STEEL, (F + e, deep - .4, 0), .4)
    # The crane, the crucible and the iron that runs from it.
    C, D = w * .13, 2.9; bar(n, (.2, D, 5.0), (w - .2, D, 5.0), .30, .42, IRON2, even=.6); n.box((C, D, 4.72), (.9, .6, .34), .05, mix(IRON, BRONZE, .25), STEEL, 2, .35, even=.4); [n.tube([(C + e, D, 4.6), (C + e, D, 3.75)], .035, 6, BRONZE, STEEL, .3) for e in (-.55, .55)]
    n.push((C, D, 3.45), 0, 1., -.30); n.lathe([(-.72, 0), (-.72, .46), (-.60, .60), (.30, .74), (.34, .82), (.48, .82), (.48, .66), (.34, .62)], 24, mix(IRON, COAL, .5), STEEL, (0, 0, 0), .5); [n.lathe([(z, .66 + .11 * (z + .6)), (z + .02, .73 + .11 * (z + .6)), (z + .11, .73 + .11 * (z + .6)), (z + .13, .66 + .11 * (z + .6))], 24, BRONZE, STEEL, rough=.35) for z in (-.45, .05)]; n.sheet(lambda u, v: (np.cos(u * TAU) * .64 * v, np.sin(u * TAU) * .64 * v, .36 + 0 * u), 20, 4, FIRE, GLOW, False, glow=WHITEHOT * 9, shut=True); n.sheet(lambda u, v: (mix(.55, 1.05, u), (v - .5) * .34 * (1 - .4 * u), .46 - .06 * np.sin(v * np.pi) + .02 * u), 6, 6, IRON2, STEEL, False, .4); n.pop()
    t = np.linspace(0, 1, 16); n.tube(np.stack([C + .92 + .10 * t, 0 * t + D, mix(3.55, .98, t ** 1.0)], -1), .060 + .028 * (1 - t) ** 2 + .006 * np.sin(t * 30), 9, WHITEHOT, GLOW, glow=WHITEHOT * 13, sway=.12 * t); lamp((C + 1.0, D - .5, 2.3), 260., .3, (1., .54, .19)); M = C + 1.05
    n.box((M, D, .48), (1.3, 1.0, .9), .06, LAVAROCK, CLAY, 2, .8, even=.3); n.sheet(lambda u, v: (M + (u - .5) * 1.0, D + (v - .5) * .7, .945 + 0 * u), 8, 6, FIRE, GLOW, False, glow=lambda u, v: tuple(c * (4 + 7 * np.exp(-((u - .5) ** 2 + (v - .5) ** 2) * 9)) for c in mix(FIRE, WHITEHOT, .4))); stop(n, (M, D, .72)); stop(n, (F - 1.4, deep - .5, F + 1.4, deep - .5, .5), (0, deep, w, deep, .3), (0, .2, 0, deep, .25), (w, 2.9, w, deep, .25))
    # Anvils, billets that still glow, a trough, a rack of tools, the counter.
    for X, D_ in ((w * .50, 3.0), (w * .82, 4.2)): n.real = "worn"; n.lathe([(0, .36), (.5, .30), (.55, .34)], 12, lin("#3a241a"), CLAY, (X, D_, 0), .7); n.box((X, D_, .66), (.34, .30, .22), .03, IRON, STEEL, 2, .35); n.box((X, D_, .86), (.74, .28, .18), .03, IRON2, STEEL, 2, .28); horn(n, [(X + .36, D_, .87), (X + .62, D_, .89), (X + .86, D_, .94)], .10, IRON2, 9, 2, 1., 0., 10); n.box((X - .05, D_, .972), (.42, .06, .045), .01, FIRE, GLOW, 1, glow=FIRE * 5); lamp((X, D_, 1.25), 7., .1, (1., .4, .1)); stop(n, (X, D_, .45)); n.real = None
    n.real = "forged"; bar(n, (w * .06, .95, .99), (w * .80, .95, .99), .74, .12, mix(IRON, COAL, .4), rough=.34, even=.25); n.real = None; [plate(n, (X, .62, .04), (X + w * .74 / 7 - .03, .62, .04), (X + w * .74 / 7 - .03, .62, .92), (X, .62, .92), .05, .04, mix(IRON, LAVAROCK, n.r.uniform(.1, .6)), rough=.38, even=.25) for X in np.arange(7) * w * .74 / 7 + w * .06]; light(n, (w * .06, .55, .90), (w * .80, .55, .90), .013, 2.6); stop(n, (w * .06, .95, w * .80, .95, .42), high=1.05); plate(n, (w * .80, 1.3, .04), (w * .06, 1.3, .04), (w * .06, 1.3, .92), (w * .80, 1.3, .92), .02, .03, COAL, even=.6)
    for k, X in enumerate(np.linspace(w * .10, w * .74, 7)):   # (on it: blades, a helm with horns, bowls of glowing glass)
        if k % 3 == 0: [n.tube([(X + e - .05, .75, 1.07), (X + e, 1.0, 1.075), (X + e + .03, 1.22, 1.07)], [.022, .030, .004], 4, lin("#9a948e"), STEEL, .18, flat=.3) for e in (0, .12, .24)]
        elif k % 3 == 1: helm(n, (X, .95, 1.052))
        else: n.lathe([(0, .10), (.03, .11), (.05, .07), (.22, .09), (.26, .05)], 12, BRONZE, STEEL, (X, .95, 1.05), .3); n.ball((X, .95, 1.19), .075, FIRE, GLOW, 7, glow=FIRE * 4)
    for k, X in enumerate(np.linspace(w * .08, w * .38, 9)): n.tube([(X, deep - .12, 1.0), (X, deep - .14, 2.3 + .2 * (k % 3))], .022, 5, lin("#4a2f20"), CLAY, .6); n.box((X, deep - .16, 2.35 + .2 * (k % 3)), (.20, .10, .13), .02, IRON2, STEEL, 1, .35)
    bar(n, (w * .05, deep - .1, 1.9), (w * .41, deep - .1, 1.9), .1, .1, BRONZE)
    for s in (0, 1): horn(n, [(w * s, -.25, high * .62), (w * s, -.9, high * .86), (w * s, -1.2, high * 1.12), (w * s, -.5, high * 1.42)], .34, mix(IRON, COAL, .2), 14, 16, .7, many=50)
    works(n, w, deep, high, arc, ribs)
    n.pop()


# ---------------------------------------------------------------- the canyon
LEDGES = [(0, 0), (11, 1.2), (11.6, 5.8), (24, 7.6), (24.6, 13.), (39, 15.5), (39.8, 21.), (56, 24.), (57, 29.), (78, 34.), (90, 46.)]   # height, and how far back the rock has gone by there
def foot(s, y): y = np.asarray(y, float); return s * (mix(12.5 if s < 0 else 15.5, 52., smooth(66, 190, y)) + 2.6 * (noise(y / 17., s * 3.3, 11) - .5) * smooth(-30, 30, y))
def rock(n, s, y0, y1, nu, far_=False):
    """One side of the canyon: beds of red rock, one over the other, each broken into blocks; its rows of points follow the beds, so that every joint is sharp."""
    hs, bs = np.array([q[0] for q in LEDGES], float), np.array([q[1] for q in LEDGES], float); rng = np.random.default_rng(91 + int(s)); rows, z, bed = [], 0., 0   # rows: height, how far this row steps out, the bed, how dark the joint is
    while z < 90:
        t = rng.uniform(.38, 1.5) * (1 + z / 45) * (1.9 if far_ else 1.); rows += [(z + t * q, o, bed, k) for q, o, k in (((.03, .0, .28), (.14, .30, .9), (.95, .30, 1.12)) if far_ else ((.03, .0, .28), (.11, .33, .9), (.20, .36, .98), *(((.41, .30, .92), (.62, .38, 1.08)) if z < 30 else ()), (.84, .36, 1.06), (.95, .30, 1.14)))]; z += t; bed += 1
    H, O, B, K = (np.array(q, float) for q in zip(*rows)); nv = len(H) - 1; at_ = lambda A, v: np.interp(np.clip(v, 0, 1) * nv, np.arange(nv + 1), A); of = lambda v: B[np.clip(np.rint(np.clip(v, 0, 1) * nv).astype(int), 0, nv)]
    def block(y, b): w = 2.6 + 6. * _h(b, 1., 5); q = y / w + _h(b, 2., 6) * 9; i = np.floor(q); f = q - i; return _h(i, b, 7), np.minimum(f, 1 - f) * w
    def at(u, v):
        y, h, b = mix(y0, y1, u), at_(H, v), of(v); back = np.interp(h, hs, bs); lift = 7 * (noise(y / 38., 1.7, 21 + s) - .5) * smooth(4, 16, h) + .5 * (noise(y / 9., 2.2, 23) - .5) * smooth(0, 4, h); k, e = block(y, b); towers = (np.abs(noise(y / 8.5, h / 46., 5) - .5) * 2) ** .7
        out = back - at_(O, v) - .55 * (k - .5) - .7 * (_h(b, 3., 8) - .5) + .34 * smooth(.17, .0, e) + 3.4 * (towers - .5) * smooth(1, 7, h) + 1.3 * (fbm(y / 2.6, h / 7., 9) - .5) + (0. if far_ else 1.15 * (fbm(y / .9, h / .8, 51, 2) - .5) + .34 * np.exp(-(np.abs(noise(y / 1.3, h / 3.5, 52) - .5) / .06) ** 2)); return foot(s, y) + s * out, y, h + lift - .4
    def dye(u, v):
        y, h, b = mix(y0, y1, u), at_(H, v), of(v); k, e = block(y, b); c = np.stack(ramp(np.clip(.75 * _h(b, 4., 9) + .25 * k, 0, 1), ROCKS), -1); q = at_(K, v) * (.55 + .30 * k + .45 * _h(b, 5., 10) + 2. * (fbm(y / .8, h / .5, 33) - .45)) * (1 - .6 * smooth(.20, .0, e)) * (1 - .5 * np.exp(-(np.abs(noise(y / 1.3, h / 3.5, 52) - .5) / .07) ** 2)); return tuple(np.maximum(c[..., i] * q, .004) for i in range(3))
    n.sheet(at, nu, nv, dye, ROCK, s > 0, .95)


def ledge(s, y, k):
    """A place on the k-th terrace: x of its edge and its height."""
    h, b = LEDGES[2 * k]; return foot(s, y) + s * (b - 3.6), h + 7 * (noise(np.array(y / 38.), 1.7, 21 + s) - .5) - .6


def canyon(n):
    for s in (-1, 1):
        n.zone = 1; rock(n, s, -34, 100, 720); n.zone = 2; rock(n, s, 92, 330, 212, True)
        turn = np.pi / 2 if s < 0 else -np.pi / 2
        for k in (1, 2, 3, 4):
            y = -22. + 5 * k + (3 if s > 0 else 0)
            while y < 250:
                w = n.r.uniform(6.5, 13.) * (1 + .15 * k); mid = y + w / 2; far_ = mid > 70; x, z = ledge(s, mid, k); h = n.r.uniform(4.2, 8.5); n.zone = 2 if far_ else 1; slant = np.arctan2(float(foot(s, mid + 3) - foot(s, mid - 3)), 6.)
                if n.r.uniform() < .84:
                    n.push((float(x), mid, float(z)), turn - slant); front(n, w, h, 7., max(1, round(h / 2.9)), None, 1.25, n.r.uniform() < .55, False, int(mid * 7 + k))
                    # (The walk before it, on brackets, with a rail and its lights.)
                    bar(n, (-w / 2 - 1.5, -1.3, -.15), (w / 2 + 1.5, -1.3, -.15), 2.4, .30, mix(IRON, COAL, .4), even=3.); light(n, (-w / 2 - 1.5, -2.52, -.22), (w / 2 + 1.5, -2.52, -.22), .05, 2.4); bar(n, (-w / 2 - 1.5, -2.42, .95), (w / 2 + 1.5, -2.42, .95), .07, .07, IRON2, even=6); [bar(n, (q, -2.42, 0), (q, -2.42, .95), .06, .06, IRON2, up=(0, 1, 0), even=3) for q in np.arange(-w / 2 - 1.2, w / 2 + 1.5, 1.6 if not far_ else 3.2)]; [horn(n, [(q, .4, -3.6), (q, -1.5, -2.6), (q, -2.3, -.4)], .26, COAL, 8, 5, .7, many=10) for q in (-w * .38, w * .38)]
                    if n.r.uniform() < .30: stack(n, n.r.uniform(-.3, .3) * w, 3., h, n.r.uniform(3.5, 7.), n.r.uniform(.45, .8))
                    n.pop(); c = -s; lamp((float(x) + c * 4.5, mid, float(z) + 2.2), 110. if not far_ else 420., .8, (1., .74, .50))
                    if k < 3 and not far_ and n.r.uniform() < .45: n.push((float(x) + c * 1.35, mid, float(z) - .5), turn); [banner(n, (e, -1.3, 0), 1.4, 5., HOUSES[int(n.r.integers(0, 3))]) for e in (-1.1, 1.1)]; n.pop()
                y += w + n.r.uniform(1.5, 6.)
    n.zone = 1


def crossing(n, y, z, s, long, arch=True):
    """A high way that runs out from one wall of the canyon to a landing in the air."""
    a, b = sorted((float(foot(s, y)) + s * 12, float(foot(s, y)) - s * long)); bar(n, (a, y, z), (b, y, z), 3.6, .9, mix(IRON, COAL, .4), even=4); light(n, (a, y - 1.86, z - .2), (b, y - 1.86, z - .2), .06, 3.); [bar(n, (a, y + e, z + 1.5), (b, y + e, z + 1.5), .1, .1, IRON2, even=9) for e in (-1.7, 1.7)]; [bar(n, (x, y - 1.7, z + .4), (x, y - 1.7, z + 1.5), .08, .08, IRON2, up=(0, 1, 0), even=3) for x in np.arange(a, b, 3.)]
    if arch: t = np.linspace(0, 1, 30); [n.tube(np.stack([mix(a, b, t), 0 * t + y + e, z - 9 + 8.4 * np.sin(t * np.pi) ** .6], -1), .42, 8, COAL, STEEL, .5) for e in (-1.3, 1.3)]; [bar(n, (x, y, z - 9 + 8.4 * np.sin(np.clip((x - a) / (b - a), 0, 1) * np.pi) ** .6), (x, y, z - .3), .25, 2.6, COAL, up=(0, 1, 0), even=5) for x in np.linspace(a + 6, b - 6, 9)]


# ---------------------------------------------------------------- the Great Hold
def hold(n, y=236.):
    """The hall of the throne: pipes of black rock that rise to its middle, two great horns, a sign of bronze, tall lit windows, a gate of fire over broad stairs."""
    K = 1.4; n.push((0, y, 0), 0, K); W = 33.; B = 7.
    for i in range(14): bar(n, (-38 + i * .9, -38 + i * 2.1, .25 + i * .5), (38 - i * .9, -38 + i * 2.1, .25 + i * .5), 4.4, .5, mix(LAVAROCK, COAL, .75), CLAY, .7, even=5)
    for s in (-1, 1): n.push((s * 31, -6, 0)); front(n, 22, 11, 14, 3, 9, 1.5, False, False, 5 + s); n.pop(); [horn(n, [(s * 20, -30 + 7 * k, 0), (s * 21, -30 + 7 * k, 5), (s * 19, -30 + 7 * k, 10)], .9, COAL, 9, 8, .8, many=16) for k in range(3)]
    for row, (back, lift) in enumerate(((0, 0), (4.5, 5.), (9., 9.))):
        for i in range(31):
            k = (i - 15) / 15.; x = k * W * (1 - .10 * row); h = (26 + 20 * (1 - abs(k) ** 1.5) + 5. * _h(i, row, 3)) + lift; yy = back + 9. * abs(k) ** 2.2
            if row == 0 and abs(k) < .12: continue
            r = 1.25 + .25 * _h(i, row, 8); n.lathe([(0, r * 1.35), (B, r * 1.3), (B + .4, r), *[(z, r * (1 - .14 * z / h)) for z in np.linspace(B + 3, h - 3, 9)], (h - .5, r * .86), (h - .1, r * .74), (h, 0)], 7, mix(COAL, IRON, .1 + .5 * _h(i, row, 2)), STEEL, (x, yy, 0), .6)
    for s in (-1, 1):
        horn(n, [(s * 22, 8, 33), (s * 32, 6, 41), (s * 37, 4, 55), (s * 35, 2, 71), (s * 27, 0, 88)], 6.0, mix(IRON, COAL, .25), 26, 26, .8, .012, 130, .02)
        # (Its windows, each of panes between bars.)
        for a in range(3):
            for b in range(15): z = 10.5 + b * 1.28; n.sheet(lambda u, v: (s * 12.3 + (a - 1) * 1.45 + (u - .5) * 1.2, -2.1 + 0 * u, z + v * 1.0), 1, 1, FIRE, GLOW, False, glow=mix(FIRE, WHITEHOT, .55) * LIT * (2.4 + 2.2 * _h(a, b, s)))
        bar(n, (s * 12.3 - 2.5, -2.3, 9.), (s * 12.3 - 2.5, -2.3, 31.5), .6, 1., IRON, up=(0, 1, 0)); bar(n, (s * 12.3 + 2.5, -2.3, 9.), (s * 12.3 + 2.5, -2.3, 31.5), .6, 1., IRON, up=(0, 1, 0))
        # (The sign over the gate: two arms and a stem, like a horned head.)
        q = lambda *r: [(s * x, -4.2, z) for x, z in r]; o = lambda r: r if s > 0 else [r[1], r[0], r[3], r[2]]
        plate(n, *o(q((0, 22.5), (3.0, 25.5), (2.2, 31.), (0, 28.5))), .8, .35, SIGN, rough=.42, even=1., rim=False); plate(n, *o(q((3.0, 25.5), (15.5, 33.), (17.5, 37.5), (2.2, 31.))), .8, .35, SIGN, rough=.42, even=1., rim=False); plate(n, *o(q((0, 14.), (2.6, 9.), (2.4, 24.9), (0, 22.5))), .8, .35, SIGN, rough=.42, even=1., rim=False); plate(n, *o(q((2.6, 9.), (6.4, 7.), (5.0, 11.), (2.5, 15.))), .8, .3, SIGN, rough=.42, even=1., rim=False)
    a = np.linspace(0, np.pi, 30); n.tube(np.stack([-np.cos(a) * 4.0, 0 * a - 3.6, 7 + np.sin(a) ** .8 * 6.4], -1), .55, 9, BRONZE, STEEL, .3); n.sheet(lambda u, v: (-np.cos(u * np.pi) * 3.7, 0 * u - 3., 7 + v * np.sin(np.clip(u, .01, .99) * np.pi) ** .8 * 6.2), 22, 6, FIRE, GLOW, False, glow=lambda u, v: tuple(c * (5.5 - 3 * v) for c in mix(FIRE, WHITEHOT, .7)))
    for x in np.linspace(-34, 34, 12): n.ball((x, -41, 3.2), .7, FIRE, GLOW, 5, glow=WHITEHOT * 8 * LIT); horn(n, [(x, -41, 0), (x, -41, 1.5), (x, -41, 2.9)], .5, COAL, 8, 4, 1., many=8)
    for x, yy, z, p in ((0, -26, 9, 4000), (-24, -34, 12, 11000), (24, -34, 12, 11000), (-38, -24, 14, 13000), (38, -24, 14, 13000), (-38, -18, 46, 20000), (38, -18, 46, 20000), (-22, -34, 42, 9000), (22, -34, 42, 9000), (0, -44, 7, 9000)): lamp((x * K, y + yy * K, z * K), p * K * K, 1.5 * K, (1., .72, .46))
    n.pop()


def portal(n, w=19., h=9.):
    """A closed gate of the street: two leaves of iron plates, fire behind the crack between them, towers at both sides, the horned sign over it."""
    n.sheet(lambda u, v: ((u - .5) * w, .12 + 0 * u, v * h), 30, 14, COAL, CLAY, False, .7); H = 6.6
    for s in (-1, 1):
        for i in range(4):
            for k in range(5):
                x0, x1 = sorted((s * (.10 + i * 1.08), s * (.10 + (i + 1) * 1.08 - .07))); z0, z1 = .15 + k * H / 5, .15 + (k + 1) * H / 5 - .08; plate(n, (x0, -.1, z0), (x1, -.1, z0), (x1, -.1, z1), (x0, -.1, z1), .08, .07, mix(IRON, [COAL, LAVAROCK, BRONZE][(i + 2 * k) % 3], .15 + .25 * _h(i, k, 3 + s)), rough=.42 + .15 * _h(i, k, 8), even=.35); [n.ball((x, -.19, z), .035, BRONZE, STEEL, 5, .45) for x in (x0 + .13, x1 - .13) for z in (z0 + .13, z1 - .13)]
        horn(n, [(s * .9, -.25, 2.0), (s * .6, -.62, 3.2), (s * .75, -.62, 4.4), (s * 1.3, -.25, 5.4)], .15, BRONZE, 12, 12, .8, .015, 40)   # (what one pulls it open by)
        for x, z in ((4.95, h + .8), (8.95, h - .5)): bar(n, (s * x, -.35, 0), (s * x, -.35, z), .95, 1.0, mix(IRON, COAL, .4), rough=.48, up=(0, 1., 0), even=.5); [bar(n, (s * (x - .55), -.40, q), (s * (x + .55), -.40, q), 1.1, .16, mix(IRON, BRONZE, .35), rough=.42, even=.4) for q in (.1, 2.4, 4.7, z)]; light(n, (s * x, -.92, 2.8), (s * x, -.92, 4.4), .035, 3.)
        for k in range(3): plate(n, *(lambda q: q if s > 0 else [q[1], q[0], q[3], q[2]])([(s * 5.6, -.02, .3 + k * 2.4), (s * 8.3, -.02, .3 + k * 2.4), (s * 8.3, -.02, 2.4 + k * 2.4), (s * 5.6, -.02, 2.4 + k * 2.4)]), .08, .08, mix(IRON, LAVAROCK, .2 + .2 * k), rough=.5, even=.4); rivets(n, (s * 5.8, -.13, .5 + k * 2.4), (s * 8.1, -.13, .5 + k * 2.4), .3, .03)
        horn(n, [(s * 4.95, -.35, h + .7), (s * 5.7, -.5, h + 2.2), (s * 5.2, -.7, h + 4.), (s * 3.7, -.8, h + 5.2)], .55, mix(IRON, COAL, .3), 18, 20, .7, .014, 70)
        o = lambda *q: [(s * x, -.45, z) for x, z in (q if s > 0 else (q[1], q[0], q[3], q[2]))]; plate(n, *o((0, 7.6), (2.9, 8.9), (3.3, 9.7), (0, 8.5)), .16, .08, SIGN, rough=.45, even=.4)
    light(n, (0, -.06, .2), (0, -.06, H), .05, 3.5, FIRE); bar(n, (-5.4, -.3, H + .5), (5.4, -.3, H + .5), .9, .62, mix(IRON, COAL, .2), rough=.45, even=.5); rivets(n, (-4.3, -.78, H + .5), (4.3, -.78, H + .5), .4, .045)


# ---------------------------------------------------------------- all of it
def street(seed=5):
    n = Net(seed); LAMPS.clear(); STOPS.clear(); PLUMES.clear()
    # The paving (for a look with Blender only: the game's own floor is laid by bake.py).
    for x0, x1, y0, y1, *_ in GROUNDS: n.sheet(lambda u, v: (mix(x0, x1, u), mix(y0, y1, v), 0 * u), 2, 2, lin("#3b3634"), STONE, False, .22)
    for x0, x1, y0, y1 in ((-60, -9.4, -40, 70), (9.4, 60, -40, 70), (-60, -34, 70, 340), (34, 60, 70, 340), (-34, 34, 214, 340), (-9.4, 9.4, -40, -9)): n.sheet(lambda u, v: (mix(x0, x1, u), mix(y0, y1, v), -.012 + 0 * u), max(3, int((x1 - x0) / 2)), max(3, int((y1 - y0) / 2)), lin("#2a2320"), CLAY, False, .5)
    n.real = "forged"; channel(n); n.real = None; n.zone = 2; n.sheet(lambda u, v: (float(middle(75)) + (u - .5) * .92, mix(70, 182, v), .02 + 0 * u), 2, 120, FIRE, GLOW, False, glow=lambda u, v: tuple(c * (1.2 + 3. * fbm(u * 2, v * 90, 5)) for c in mix(FIRE, WHITEHOT, .15))); [bar(n, (float(middle(75)) + s * .62, 70, .06), (float(middle(75)) + s * .62, 182, .06), .30, .14, IRON2, even=3) for s in (-1, 1)]; [lamp((float(middle(75)), y, .5), 60., .5, (1., .36, .07)) for y in range(74, 180, 9)]
    n.zone = 0; tram(n, -4.75, 7.2); stop(n, (-8.8, -8.4, -8.8, 2.4, .5), (-8.8, 3.2, -5.6, 4.4, .5), (-7.0, 4.4, -7.0, 43.6, .5), (-8.8, 43.6, -6.4, 43.6, .5), (-8.8, 43.6, -8.8, LONG, .5), high=6.)
    forge(n, 6.0, 5.2, 17.6); n.zone = 1; arcade(n, 6.1, 27.6, 47.6); arcade(n, 6.1, 56.4, 68.4); n.zone = 0
    gate(n, 25.2); n.zone = 1; gate(n, 52.); n.zone = 2; gate(n, 84., 10.5, 15., 1.2); gate(n, 122., 15., 20., 1.6); gate(n, 166, 20, 26, 2.)
    # Over the tram: masts with the houses' colours, and behind it a row of houses at the foot of the rock.
    n.zone = 0
    for y, c, l in ((9.4, 0, 3.7), (14.6, 1, 3.7), (19.8, 2, 3.7)): mast(n, -7.5, y, 12.6, 1.5, [HOUSES[c]], l, 1.1)
    n.zone = 1; [mast(n, -7.5, y, 12., 1.5, [HOUSES[c]], 3.6, 1.1) for y, c in ((34.7, 0), (40., 1), (58., 2))]
    k = 0
    for y0, y1 in ((-8.4, 22.7), (27.7, 49.5), (54.5, 69.)):   # (a horn's foot stands in each gap)
        cuts = np.linspace(y0, y1, round((y1 - y0) / 6.4) + 1)
        for c0, c1 in zip(cuts, cuts[1:]): w = c1 - c0 - .06; back = .5 * (k % 3 == 1); n.push((-9.3 - back, (c0 + c1) / 2, 0), np.pi / 2); front(n, w, (4.1, 5.0, 4.5, 5.6)[k % 4], 3., 1, max(2, round(w / (1.45, 1.75, 1.3)[k % 3])), 1.1, k % 2 == 0, True, 40 + k); n.pop(); lamp((-8.0, (c0 + c1) / 2, 3.2), 26., .3); k += 1
    for y0, y1, h, f, e in ((-8.2, -1.3, 7.4, 2, 74), (-1.2, 5.0, 6.0, 2, 72), (17.9, 22.7, 7.2, 2, 71), (47.9, 49.5, 5.4, 1, 73), (54.5, 56.1, 5.4, 1, 75)): w = y1 - y0; n.push((9.2, (y0 + y1) / 2, 0), -np.pi / 2); front(n, w, h, 5., f, max(1, round(w / 1.5)), 1.1, w > 3, True, e); n.pop(); lamp((7.6, (y0 + y1) / 2, 3.), 24 if w > 3 else 12, .3)
    stop(n, (8.9, -9, 8.9, 5.2, .5), (8.9, 17.6, 8.9, 27.6, .5), (8.9, 47.6, 8.9, 56.4, .5))
    for x, y in ((-7.3, 2.3), (4.7, 2.2), (4.7, 19.2), (-2.3, 41.5), (4.7, 33.6), (4.7, 48.9), (-2.3, 53.), (4.7, 61.)): brazier(n, x, y)
    # Where it begins: a closed gate across the street, behind him.
    n.push((0, -8.8, 0), np.pi); portal(n); n.pop(); [lamp((x, -7.4, 3.4), 26., .3) for x in (-5, 1, 6)]; stop(n, (-9, -8.2, 9, -8.2, .5), (-9, LONG, 9, LONG, .5), high=6.)
    for y in np.arange(-4, 70, 9.): lamp((0., y, 21.), 620., 2., (1., .86, .74))
    canyon(n); n.zone = 2; crossing(n, 92, 22, -1, 13); crossing(n, 128, 30, 1, 17); crossing(n, 160, 24, -1, 20); hold(n); return n


if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), "stops", len(STOPS), "chimneys", len(PLUMES), f"{time.time() - t:.1f} s"); [print("zone", z, "points", int((j["zone"] == z).sum())) for z in range(3)]; [print("kind", k, int((j["mat"] == k).sum())) for k in range(11)]; print("bad", int((~np.isfinite(j["p"])).any(1).sum()), int((~np.isfinite(j["n"])).any(1).sum()))
