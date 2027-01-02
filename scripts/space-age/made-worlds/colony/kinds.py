# Open Historia — made worlds: the other eleven buildings of a small human colony, each known at one glance (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Not part of the game. Today's designs (walk/city.js, human/furnish.js) made anew for the town of town.py: earth walls that lean in, worn steel, little paint, warm lamps.
# Each stands with its middle at 0, 0 and its door towards -y, as hall() does; trial/outlines.js has the same sizes. SCENE=<kind> WAY=<degrees>: one of them alone on the sand, for its light.
# Zones: 3 walls and earth, 4 steel, 5 glass, 6 what grows. While it is built they come in this order, the first two from below.
import os
import town
from town import *

ROOF, PALE_, BARREL, DEEPRED, PALEST = lin("#8a5a44"), lin("#b3aca0"), lin("#8f8a7f"), np.array([1., .12, .05]), lin("#cdbb9c")
RED_, SEA = lin("#7d4632"), lin("#3f5a68")


# --- What several of them have -------------------------------------------------------------------------------------------------------------------------
def body(n, x0, x1, y0, y1, high, lean=.085, holes=(), foot=-.4, r=None, sides="frbl", lid=None, dusty=1.7, rim=True, mended=(), step=.3, sand_=True, dye=RED):
    """A house cast from earth like a loaf: thick walls that lean in, round corners, a pale brow, a round shoulder up to its flat roof; sand blown up round it. What `at_wall` needs: its corners below and above."""
    d = lean * (high - max(foot, 0)); a, b = (x0, x1, y0, y1), (x0 + d, x1 - d, y0 + d, y1 - d); thin = min(x1 - x0, y1 - y0); r = min(1.15, thin * .3) if r is None else r; up = min(.8, high * .24) if rim else .0; zs = high - up; t = (zs - foot) / (high - foot); c = tuple(mix(p, q, t) for p, q in zip(a, b)); n.zone = 3; mass(n, a, c, foot, zs, sides, holes, r, step, step, dye, dusty, mended)
    many = [max(3, int(round(v / .4))) for v in (c[1] - c[0], c[3] - c[2])] * 2; mid = ((c[0] + c[1]) / 2, (c[2] + c[3]) / 2); deep = min(1.3, thin * .3); lines = lambda into: quad(c[0] + into, c[1] - into, c[2] + into, c[3] - into, max(.0005, min(r - into * .8, thin / 2 - into)), many)[0]
    along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(lines(0.), axis=0), axis=1))]); m = len(along) - 1
    def sweep(rows, dye_, mat, rough):
        """One skin along rows of (height, how far in)."""
        q = np.stack([lines(into) for _, into in rows], 1); z = np.array([k for k, _ in rows], float); far = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(np.array(rows, float), axis=0).T))]); k = np.linspace(0, 1, len(rows))
        def at_(g, u, v): a, b = np.broadcast_arrays(np.clip(u, 0, 1) * m, np.clip(v, 0, 1) * (len(rows) - 1)); i, k = np.minimum(a.astype(int), m - 1), np.minimum(b.astype(int), len(rows) - 2); return mix(mix(g[i, k], g[i + 1, k], a - i), mix(g[i, k + 1], g[i + 1, k + 1], a - i), b - k)   # (Between its points too: which way it faces is felt out from there.)
        Z, A, F = np.broadcast_to(z, q.shape[:2]), np.broadcast_to(along[:, None], q.shape[:2]), np.broadcast_to(far, q.shape[:2]); n.sheet(lambda u, v: (at_(q[..., 0], u, v), at_(q[..., 1], u, v), at_(Z, u, v)), m, len(rows) - 1, dye_, mat, rough=rough, uv=lambda u, v: (at_(A, u, v), at_(F, u, v))); outward(n, (*mid, zs - 1.))
    earth = lin("#a25e3e") if dye is RED else dye
    if rim: sweep([(zs - .02, .3), (zs - .02, -.13), (zs + .21, -.15), (zs + .25, .12)], PALEST, PLASTER, .75); w = np.linspace(0, np.pi / 2, 7); sweep([(zs + .2 + (up - .2) * np.sin(k), .03 + deep * (1 - np.cos(k))) for k in w], earth, PRINT, .88)
    edge_ = lines(deep + .03 if rim else 0.); half = np.array([c[1] - c[0], c[3] - c[2]]) / 2; spine = np.array(mid) + np.clip(edge_ - mid, -(half - half.min()), half - half.min()); on_ = lambda g, u: np.interp(u * m, np.arange(m + 1), g)   # (Its flat roof: from the shoulder in to the line along its middle.)
    n.sheet(lambda u, v: (*[mix(on_(edge_[:, o], u), on_(spine[:, o], u), v) for o in (0, 1)], high + .05 * v), m, 4, earth * .96, PRINT, rough=.9, uv=lambda u, v: [mix(on_(edge_[:, o], u), on_(spine[:, o], u), v) for o in (0, 1)]); face(n, way=(0, 0, 1))
    if foot < .5:
        row(n, (x0 + .4, y0 + .4), (x1 - .4, y0 + .4), .5, .6); row(n, (x0 + .4, y1 - .4), (x1 - .4, y1 - .4), .5, .6); row(n, (x0 + .4, y0 + .4), (x0 + .4, y1 - .4), .5, .6); row(n, (x1 - .4, y0 + .4), (x1 - .4, y1 - .4), .5, .6)
        if sand_: q = quad(*a, r, [max(3, int(v / .6)) for v in (x1 - x0, y1 - y0)] * 2)[0][:-1]; i = np.arange(len(q)); shut_ = np.ones(len(q)); [np.minimum(shut_, smooth(.5, 1.5, np.hypot(np.maximum(0, np.abs(q[:, 0] - h[1]) - max(0, h[3] - 1.4) / 2 - .5), q[:, 1] - (y0 if h[0] == "f" else y1))), out=shut_) for h in holes if h[0] in "fb" and h[2] < .3]; bank(n, q, (.30 + .12 * np.sin(i * .7 + x0) + .06 * np.sin(i * 1.9)) * shut_, (1.1 + .3 * np.sin(i * .5 + y0)) * (.35 + .65 * shut_), True, 0., .26)
    return a, b, max(foot, 0), high, foot


@contextlib.contextmanager
def at_wall(n, made, side, m, z):
    """In the face of a block: `m` along it, `z` up."""
    a, b, _, high, foot = made; t = (z - foot) / (high - foot); k = "fbrl".index(side); v = [mix(a[2], b[2], t), mix(a[3], b[3], t), mix(a[1], b[1], t), mix(a[0], b[0], t)][k]
    with at(n, *((m, v) if k < 2 else (v, m)), z, (HERE, BACKW, RIGHT, LEFT)[k]): yield


def eye(n, w, h, t=.17, deep=.56, out=.10, dye=STEELY, mat=HULL):
    """A window in a sleeve of steel, a plate over it that keeps falling sand off: port() of hard.py with fewer points, for there are many of them."""
    dye = dye * n.r.uniform(.85, 1.1); y = deep / 2 - out
    for s in (-1, 1): n.box((s * (w / 2 + t / 2), y, h / 2), (t, deep, h + 2 * t), .025, dye, mat, 1, .5, even=.4); n.box((0, y, h / 2 + s * (h / 2 + t / 2)), (w + .02, deep, t), .025, dye, mat, 1, .5, even=.4); [n.ball((s * (w / 2 + t * .55), -out - .002, h / 2 + q * (h / 2 + t * .5)), .022, IRON, STEEL, 3, .4, k=(1, .7, 1)) for q in (-1, 0, 1)]
    f = deep - out - .10; lit = n.r.uniform(1.5, 2.8); n.sheet(lambda u, v: ((u - .5) * w, f + .03 + 0 * u, v * h), 4, 6, CREAM, GLOW, glow=lambda u, v: tuple(c * lit * (.6 + .5 * v) for c in WARM)); face(n, way=(0, -1, 0)); [n.box((x, f, h / 2), (.05, .05, h), .008, SOOT, PAINT, 1, .6) for x in (-w / 2 + .025, 0., w / 2 - .025)]; [n.box((0, f, z), (w, .05, .05), .008, SOOT, PAINT, 1, .6) for z in (.025, h - .025)]
    down = n.r.choice([0., 0., .3, .5]); down and n.sheet(lambda u, v: ((u - .5) * (w - .03), f - .09 - .02 * np.abs(np.sin(v * down * h * np.pi / .07)), h * (1 - down * v)), 3, max(4, int(down * h / .024)), GREY * .8, HULL, rough=.5); down and face(n, way=(0, -1, 0))
    with at(n, 0, -out - .10, h + t + .05, np.pi / 2, 1., .42): n.box((.0, 0, 0), (.50, w + 2 * t + .16, .035), .012, dye * .9, HULL, 1, .5, even=.3)


def panes(n, made, holes):
    """Deep windows in those holes, blinds drawn, light behind them."""
    for s, m, z, w, h in holes:
        with at_wall(n, made, s, m, z): n.zone = 3; eye(n, w, h, .20, .62, .16, PALEST, PLASTER)
def way_in(n, made, x, dye=STEELY, w=1.05, power=40.):
    """Its door: the same short round lock as at the houses."""
    with at_wall(n, made, "f", x, 0.): D.porch_(n, -.35, dye, 1.5)
def door_hole(x, w=1.05): return ("f", x, 0., w + .34, gate(w + .56)[1].max() - .16, .30)


def truss(n, a, b, w=.6, dye=OCHRE, r=.045, bays=None, w1=None, up=(0, 0, 1)):
    """Four long bars with a zigzag between them, from a to b."""
    a, b = np.array(a, float), np.array(b, float); l = np.linalg.norm(b - a); d = (b - a) / l; u = np.array(up, float); u = np.array([0, 1., 0]) if abs(d @ u) > .95 else u; x = unit(np.cross(d, u)); y = np.cross(x, d); bays = bays or max(2, int(round(l / w / 1.1))); w1 = w if w1 is None else w1; c = [x + y, y - x, -x - y, x - y]; p = lambda k, t: a + d * l * t + c[k % 4] * mix(w, w1, t) / 2
    for k in range(4): n.tube([p(k, 0), p(k, 1)], r, 7, dye, PAINT, .42)
    for i in range(bays):
        t0, t1 = i / bays, (i + 1) / bays
        for k in range(4): n.tube([p(k + (i + k) % 2, t0), p(k + 1 - (i + k) % 2, t1)], r * .55, 5, dye, PAINT, .45); n.tube([p(k, t1), p(k + 1, t1)], r * .5, 5, dye, PAINT, .45)
def shoe(n, x, y, s=.9): n.box((x, y, .10), (s, s, .7), .05, TAN, PLASTER, 2, .8, even=.4); n.box((x, y, .48), (s * .6, s * .6, .06), .012, IRON, STEEL, 1, .5); [n.ball((x + a * s * .22, y + b * s * .22, .52), .03, IRON, STEEL, 4) for a in (-1, 1) for b in (-1, 1)]; stop(n, x, y, s * .6, 2.5)


def shutter(n, w, h, dye=GREY, up=0.):
    """A gate that rolls up, its face at y 0 by its foot; up: how far."""
    for s in (-1, 1): n.box((s * (w / 2 + .17), .10, h / 2), (.34, .66, h + .1), .04, STEELY, HULL, 2, .5, even=.35); [n.ball((s * (w / 2 + .17), -.235, q), .024, IRON, STEEL, 4) for q in np.arange(.3, h, .55)]
    n.box((0, .06, h + .22), (w + .9, .74, .46), .05, STEELY * .9, HULL, 2, .5, even=.4); n.box((0, -.325, h + .22), (w * .72, .03, .16), .01, OCHRE, PAINT, 1, .5, even=.4); low = up * h; f = lambda z: .035 * np.abs(np.sin(z * np.pi / .26)) ** .6
    n.sheet(lambda u, v: ((u - .5) * w, .20 - f(mix(low, h, v)), mix(low, h, v)), max(4, int(w / .3)), int((h - low) / .045), dye, HULL, rough=.5, uv=lambda u, v: ((u - .5) * w, v * h)); face(n, way=(0, -1, 0)); n.box((0, .17, low + .07), (w, .12, .16), .03, SOOT, PAINT, 1, .6, even=.4)
    n.box((0, .0, -.06), (w + .3, .9, .16), .02, IRON, STEEL, 1, .6, even=.4)


def ribbed(n, x, y, r, z0, z1, many, dye=GREY, mat=HULL, out=.05):
    """A drum of plates with upright ribs."""
    n.lathe([(z0, r), (z1, r)], 48, dye, mat, (x, y, 0), .45, evened=max(2, int((z1 - z0) / .35)))
    for a in np.linspace(0, TAU, many + 1)[:-1]: n.box((x + np.cos(a) * r, y + np.sin(a) * r, (z0 + z1) / 2), (out * 2, .07, z1 - z0), .012, dye * .8, mat, 1, .5, turn=a, even=.6)
def band(n, x, y, r, z, high=.14, dye=STEELY, mat=HULL, out=.05, sides=48): n.lathe([(z, r - .02), (z + .01, r + out), (z + high - .01, r + out), (z + high, r - .02)], sides, dye, mat, (x, y, 0), .5)
def wheel(n, x, y, z, r=.24, dye=RUST, up="y"):
    hoop(n, (x, y, z), r, .022, dye, PAINT, up, 20, 6)
    for a in (.4, .4 + np.pi / 2): c, s = np.cos(a) * r, np.sin(a) * r; p = np.array([[-c, 0, -s], [c, 0, s]]) if up == "y" else np.array([[-c, -s, 0], [c, s, 0]]) if up == "z" else np.array([[0, -c, -s], [0, c, s]]); n.tube(p + [x, y, z], .014, 5, dye, PAINT)
def red_lamp(n, x, y, z, r=.09): n.ball((x, y, z), r, "#ff5a3a", GLOW, 7, glow=DEEPRED * 14); n.lathe([(z - r * 1.6, r * .8), (z - r * .6, r * .8), (z - r * .5, 0)], 10, DARK, PAINT, (x, y, 0), .5)
def elbow(a, b, c, r=.5, m=7):
    """Three points, the corner between them rounded."""
    a, b, c = [np.array(q, float) for q in (a, b, c)]; p, q = b + unit(a - b) * r, b + unit(c - b) * r; t = np.linspace(0, 1, m)[:, None]; return np.concatenate([a[None], (1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q, c[None]])
def glazed(n, x0, x1, y0, y1, z, high, bays=5, dye=FRAME, drop=0.):
    """A round roof of glass over a garden: arches across, panes between them; its ends of glass too."""
    w = (x1 - x0) / 2; m = (x0 + x1) / 2; f = lambda u: (m - np.cos(u * np.pi) * w, z + high * np.sin(u * np.pi) ** .8); k = np.linspace(0, 1, 21); n.zone = 4
    for y in np.linspace(y0, y1, bays + 1): x, h = f(k); n.tube(np.stack([x, np.full(21, y), h], -1), .05, 7, dye, PAINT, .4)
    for u in (0., .22, .5, .78, 1.): x, h = f(np.array(u)); n.tube([[float(x), y0, float(h)], [float(x), y1, float(h)]], .035 if 0 < u < 1 else .06, 6, dye, PAINT, .4)
    for y in (y0, y1): n.tube([[m, y, z], [m, y, z + high]], .035, 6, dye, PAINT, .4)
    n.zone = 5; n.sheet(lambda u, v: (f(u)[0], mix(y0, y1, v), f(u)[1]), 24, bays * 2, "#e8f4f4", GLASS)
    for y in (y0, y1): n.sheet(lambda u, v: (f(u)[0], y + 0 * u, mix(z, f(u)[1], v)), 24, 2, "#e8f4f4", GLASS)
def greens(n, x0, x1, y0, y1, z, many, size=.3):
    """A bed full of plants."""
    n.zone = 4; n.sheet(lambda u, v: (mix(x0, x1, u), mix(y0, y1, v), z + .03 * np.sin(u * 9) * np.sin(v * 13)), 6, 8, lin("#3a261c"), RUBBLE, rough=.95); face(n, way=(0, 0, 1)); n.zone = 6
    for _ in range(many): x, y, k = n.r.uniform(x0 + .2, x1 - .2), n.r.uniform(y0 + .2, y1 - .2), n.r.uniform(.7, 1.3); L.mound(n, (x, y, z + .18 * k), size * k, .3 * k, 40, .12, 0.) if n.r.uniform() < .6 else L.broad(n, (x, y, z + .02), size * 1.5 * k, 10, lin(pick(n, *GREENS)), 1.1)


# --- The eleven ---------------------------------------------------------------------------------------------------------------------------------------------
def water(n):
    """Two great tanks, the height of the water to be read on them; before them the house of the pumps, its pipes as thick as a man."""
    n.zone = 4
    for s in (-1, 1):
        x, y, r, h = s * 3.45, 3.3, 3.0, 7.0; n.zone = 3; n.lathe([(-.4, r + .55), (.5, r + .42), (.9, r + .30), (.95, r - .1)], 56, RED, PRINT, (x, y, 0), .88, evened=8); w = ring(r + .5, 40)[:, :2] + [x, y]; i = np.arange(40); bank(n, w, .30 + .12 * np.sin(i * .9), 1.1 + .3 * np.sin(i * .5), True, 0., .26); n.zone = 4
        n.lathe([(.9, r), (h, r)], 72, lambda u, v: tuple(c * (1 - .18 * (np.sin(u * TAU * 9 + np.sin(v * 5)) > .86) * smooth(1., .4, v)) for c in PALE_), HULL, (x, y, 0), .42, evened=18); n.lathe([(h, r), (h + .55, r * .90), (h + .95, r * .62), (h + 1.12, r * .3), (h + 1.16, 0)], 72, PALE_ * .96, HULL, (x, y, 0), .42, evened=14)
        for q in (.95, 2.5, 4.2, 5.7): band(n, x, y, r, q, .10, STEELY, sides=64)
        band(n, x, y, r, 6.3, .5, SEA, PAINT, .03, 64); band(n, x, y, r, h - .05, .16, STEELY, sides=64)
        rail(n, [(x + np.cos(a) * r * .84, y + np.sin(a) * r * .84, h + .6) for a in np.linspace(0, TAU, 17)], .9, OCHRE); n.lathe([(h + 1.1, .42), (h + 1.35, .42), (h + 1.4, .3), (h + 1.4, 0)], 20, IRON, STEEL, (x, y, 0), .4); stop(n, x, y, r + .4, 8.)
        with at(n, x, y, 0, s * 1.0): ladder(n, 0, -r - .16, .3, h + .8, .46); [hoop(n, (0, -r - .42, q), .36, .016, OCHRE, PAINT, "z", 20, 5) for q in np.arange(2.5, h + .6, .9)]; [n.tube([[a * .36, -r - .42, 2.5], [a * .36, -r - .42, h + .5]], .012, 5, OCHRE, PAINT) for a in (-1, 1)]
        with at(n, x, y, 0, -s * .12):   # The glass in which one sees how full it is.
            n.tube([[0, -r - .16, 3.9], [0, -r - .16, 6.2]], .045, 8, HULLED, STEEL); n.ball((0, -r - .16, 6.2), .10, IRON, STEEL, 6); n.box((0, -r - .04, 5.1), (.5, .05, 2.3), .01, LIME, PAINT, 1, .6, even=.5); n.tube([[0, -r - .17, 3.9], [0, -r - .17, 3.9 + (1.7 if s > 0 else 1.2)]], .07, 8, "#6fc4ff", GLOW, glow=np.array([.15, .55, 1.]) * 2.2); [n.box((.14, -r - .075, q), (.16, .02, .03), .004, INK, PAINT, 1) for q in np.linspace(4.1, 6.1, 6)]
    h_ = [("f", -4.2, 1.5, 1.3, .55), ("f", 4.2, 1.5, 1.3, .55), ("l", -4.2, 1.3, .8, .7), ("r", -4.2, 1.3, .8, .7)]; low = body(n, -5.9, 5.9, -6.6, -1.5, 3.5, .08, [door_hole(0.)] + h_, mended=(("f", 2.3, 2.5, .9, .6),)); panes(n, low, h_); way_in(n, low, 0., SEA); n.zone = 4
    for s in (-1, 1):   # From the tanks over the roof and down before the wall into the ground.
        for k, x in enumerate((1.75, 2.75)): x *= s; n.tube(np.concatenate([elbow((x, 1.0, 4.2), (x, -6.75, 4.2), (x, -6.75, 2.), .7), [[x, -6.75, -.4]]]), .34, 16, SEA if k else HULLED, PAINT if k else HULL, .42); [n.tube([[x, q - .05, 4.2], [x, q + .05, 4.2]], .44, 16, IRON, STEEL, .4) for q in (-5., -2.6, .2)]; [n.tube([[x, -6.75, q - .05], [x, -6.75, q + .05]], .44, 16, IRON, STEEL, .4) for q in (.55, 2.6)]; n.box((x, -4., 3.72), (.5, .3, .4), .03, IRON, STEEL, 1, .5); stop(n, x, -6.75, .4)
        wheel(n, s * 1.75, -7.28, 1.5, .30, RUST); n.tube([[s * 1.75, -6.75, 1.5], [s * 1.75, -7.28, 1.5]], .05, 7, IRON, STEEL); wheel(n, s * 2.75, -7.28, 1.5, .30, RUST); n.tube([[s * 2.75, -6.75, 1.5], [s * 2.75, -7.28, 1.5]], .05, 7, IRON, STEEL)
    vent(n, -4.6, -4., 3.5, .25, 1.0); vent(n, 4.7, -3.4, 3.5, .2, .8); pipe(n, [(-.9, 3.3, 5.0), (.9, 3.3, 5.0)], .14, HULLED, 9.); pipe(n, [(-.9, 3.3, 1.8), (.9, 3.3, 1.8)], .2, SEA, 9., PAINT); light(n, 0, 1.0, 5.6, 40.); n.tube([[0, 3.3, 5.0], [0, 3.3, 5.8], [0, 1.0, 5.75]], .03, 6, IRON, STEEL)


def power(n):
    """The reactor: a cone of thick earth, tall fins all round that give off its heat, glowing where they meet it; before it the house the current goes out from."""
    cx, cy = 0., 2.9; n.zone = 3; R = lambda z: np.interp(z, [0, 3, 7, 9.6], [4.1, 3.45, 2.75, 2.55]); rows = [(z, float(R(max(z, 0)))) for z in np.linspace(-.4, 9.6, 40)]; n.lathe(rows, 96, lambda u, v: tuple(c * (1. - .22 * smooth(.3, .9, np.sin(u * TAU * 7 + np.sin(v * 9))) * v) for c in RED), PRINT, (cx, cy, 0), .88); outward(n, (cx, cy, 4.)); stop(n, cx, cy, 4.3, 9.); i = np.arange(44); bank(n, ring(4.1, 44)[:, :2] + [cx, cy], .34 + .12 * np.sin(i * .9), 1.2, True, 0., .26)
    n.zone = 4; n.lathe([(9.55, 2.5), (9.6, 2.75), (9.95, 2.75), (10.0, 2.55), (10.0, 1.9), (9.4, 1.75), (9.4, 0)], 64, STEELY, HULL, (cx, cy, 0), .5); n.ball((cx, cy, 9.45), 1.5, "#ffb070", GLOW, 12, glow=np.array([1., .42, .12]) * 2.2, k=(1, 1, .18)); lamp(n, cx, cy, 10.3, 70., .8)
    for a in np.linspace(0, TAU, 4)[:-1]: n.tube([[cx + np.cos(a) * 2.65, cy + np.sin(a) * 2.65, 9.9], [cx + np.cos(a) * 1.3, cy + np.sin(a) * 1.3, 10.9], [cx, cy, 11.]], .07, 7, IRON, STEEL)
    n.lathe([(10.85, 0), (10.9, 1.5), (11.0, 1.55), (11.35, .4), (11.4, 0)], 40, STEELY, HULL, (cx, cy, 0), .5); red_lamp(n, cx, cy, 11.6)
    for k, a in enumerate(np.linspace(0, TAU, 13)[:-1] + TAU / 24):   # The fins.
        with at(n, cx, cy, 0, a - np.pi / 2):
            out = lambda z: float(R(z)) + 1.05 - .05 * z
            for s in (-1, 1): n.sheet(lambda u, v: (s * .05 + 0 * u, mix(R(mix(1.1, 8.3, v)) - .05, R(mix(1.1, 8.3, v)) + 1.05 - .05 * mix(1.1, 8.3, v), u), mix(1.1, 8.3, v)), 4, 18, BARREL, HULL, rough=.5, uv=lambda u, v: (u, v * 7.2)); face(n, way=(s, 0, 0))
            n.tube([[0, out(z), z] for z in np.linspace(1.1, 8.3, 9)], .075, 7, STEELY, HULL, .45); n.tube([[0, float(R(1.1)) - .1, 1.1], [0, out(1.1), 1.1]], .06, 6, STEELY, HULL, .45); n.tube([[0, float(R(8.3)) - .1, 8.3], [0, out(8.3), 8.3]], .06, 6, STEELY, HULL, .45)
            for z in (2.6, 4.6, 6.6): n.box((0, float(R(z)) + .03, z), (.40, .10, .5), .03, IRON, STEEL, 1, .5); n.box((0, float(R(z)) + .085, z), (.26, .02, .34), .005, "#ffb070", GLOW, 1, glow=np.array([1., .40, .10]) * 6.)
    for z in (1.0, 8.3): band(n, cx, cy, float(R(z)), z, .16, STEELY, sides=72)
    h_ = [("l", -4.6, 1.3, .7, .7), ("r", -4.6, 1.3, .7, .7), ("f", 3.3, 1.5, 1.1, .5)]; low = body(n, -4.8, 4.8, -6.9, -2.2, 3.3, .08, [door_hole(0.)] + h_, mended=(("f", -2.6, 1.1, .8, .6),)); panes(n, low, h_); way_in(n, low, 0., OCHRE); n.zone = 4
    with at(n, 0, -4.5, 3.3):   # What the current leaves by: glazed rings on a frame, three thick wires.
        for x in (-3.2, 0., 3.2):
            n.box((x, 0, .45), (1.3, 1.5, 1.0), .06, BARREL, HULL, 2, .5, even=.4); [n.box((x + s * .72, 0, .45), (.10, 1.2, .8), .02, STEELY, HULL, 1, .5, even=.4) for s in (-1, 1)]; [n.box((x + s * .80, q, .45), (.05, .06, .74), .01, STEELY, HULL, 1) for s in (-1, 1) for q in np.linspace(-.5, .5, 6)]
            for q in (-.45, 0, .45): n.lathe([(.9, .06)] + [(z + e, k) for z in np.linspace(.98, 1.6, 6) for e, k in ((0, .06), (.02, .15), (.05, .15), (.08, .07))] + [(1.72, .07), (1.78, 0)], 14, RUST * .8, PAINT, (x, q, 0), .25)
        for q in (-.45, 0, .45): t = np.linspace(-3.2, 3.2, 33); n.tube(np.stack([t, np.full(33, q), 1.78 - .22 * np.abs(np.sin(t / 3.2 * np.pi))], -1), .028, 6, INK, PAINT); n.tube([[3.2, q, 1.78], [4.3, q * .8, 1.2], [4.95, q * .6, -1.2], [5.1, q * .6, -3.6]], .03, 6, INK, PAINT)
    with at_wall(n, low, "f", 2.05, 1.75): n.box((0, -.06, 0), (1.0, .05, 1.0), .02, OCHRE, PAINT, 1, .5); n.sheet(lambda u, v: (np.interp(u * 5, range(6), (.12, -.22, .02, -.16, .26, -.02)) * 1. + (v - .5) * .16, -.095 + 0 * u, np.interp(u * 5, range(6), (.36, .02, .04, -.38, .04, .06))), 10, 1, INK, PAINT); face(n, way=(0, -1, 0))
    for s in (-1, 1):
        for k in range(3): pipe(n, [(s * (2.0 + k * .45), -2.0, .4 + k * .5), (s * (1.5 + k * .35), -.6, .4 + k * .5)], .13, HULLED if k else RUST, 9.)


def mine(n):
    """The tower over the shaft, its two wheels against the sky; the house of the winch, the belt, and what came up."""
    sx, sy, h = -2.6, 3.4, 13.2; n.zone = 3; body(n, sx - 2.3, sx + 2.3, sy - 2.3, sy + 2.3, 1.2, .10, lid=ROOF); n.zone = 4; n.sheet(lambda u, v: (sx + (u - .5) * 2.2, sy + (v - .5) * 2.2, 1.24 + 0 * u), 6, 6, "#0a0605", PAINT, rough=1.); face(n, way=(0, 0, 1)); [n.box((sx + a * 1.2, sy, 1.32), (.18, 2.58, .22), .02, OCHRE, PAINT, 1, .5, even=.4) for a in (-1, 1)]; [n.box((sx, sy + a * 1.2, 1.32), (2.4, .18, .22), .02, OCHRE, PAINT, 1, .5, even=.4) for a in (-1, 1)]
    legs = [(sx + a * 1.75, sy + b * 1.75) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; tops = [(sx + a * .85, sy + b * .85) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; lv = np.linspace(1.2, h, 7); p = lambda k, z: np.array([*mix(np.array(legs[k % 4]), np.array(tops[k % 4]), (z - 1.2) / (h - 1.2)), z])
    for k in range(4):
        n.tube([p(k, z) for z in lv], .13, 8, PALE_, PAINT, .45)
        for a, b in zip(lv[:-1], lv[1:]): n.tube([p(k, a), p(k + 1, b)], .06, 6, PALE_, PAINT, .45); n.tube([p(k + 1, a), p(k, b)], .06, 6, PALE_, PAINT, .45); n.tube([p(k, b), p(k + 1, b)], .07, 6, PALE_, PAINT, .45)
    n.box((sx, sy, h + .08), (2.5, 2.9, .18), .03, IRON, STEEL, 1, .5, even=.5); rail(n, [(sx - 1.2, sy - 1.4, h + .15), (sx + 1.2, sy - 1.4, h + .15), (sx + 1.2, sy + 1.4, h + .15), (sx - 1.2, sy + 1.4, h + .15), (sx - 1.2, sy - 1.4, h + .15)], 1.0, OCHRE)
    for x in (sx - .45, sx + .45):   # Its wheels.
        c = (x, sy, h + 1.55); hoop(n, c, 1.15, .085, RUST, PAINT, "x", 40, 8); hoop(n, c, 1.02, .04, IRON, STEEL, "x", 40, 6); n.tube([[x - .14, sy, h + 1.55], [x + .14, sy, h + 1.55]], .2, 12, IRON, STEEL); [n.tube([[x, sy, h + 1.55], [x, sy + np.cos(a) * 1.05, h + 1.55 + np.sin(a) * 1.05]], .032, 5, RUST, PAINT) for a in np.linspace(0, TAU, 9)[:-1]]
        n.tube([[x, sy - 1.13, h + 1.4], [x + 1.0, -3.4, 4.6]], .028, 5, INK, PAINT); n.tube([[x, sy + .0, 1.3], [x, sy + .0, h + .5]], .028, 5, INK, PAINT)
    for s in (-1, 1): n.tube([[sx + s * .98, sy - .9, h + .15], [sx + s * .98, sy, h + 1.6], [sx + s * .98, sy + .9, h + .15]], .075, 7, PALE_, PAINT, .45)
    n.tube([[sx - 1., sy, h + 1.55], [sx + 1., sy, h + 1.55]], .07, 8, IRON, STEEL); red_lamp(n, sx + 1.2, sy + 1.4, h + 1.3); light(n, sx, sy - 1.5, h - .15, 30.); light(n, sx, sy - 2.0, 4.1, 50.); n.tube([[sx, sy - 1.2, 4.4], [sx, sy - 2., 4.2]], .03, 5, IRON, STEEL)
    for a in (-1, 1): n.tube([[sx + a * .9, sy + .4, h - .2], [sx + a * 1.5, sy - 5.6, .5]], .10, 7, PALE_, PAINT, .45) if a < 0 else None
    h_ = [("f", 2.9, 1.3, .8, .7), ("l", -4.6, 1.3, .8, .7)]; low = body(n, -4.9, 4.4, -6.9, -2.4, 3.9, .08, [door_hole(0.), ("f", -2.9, 0., 2.7, 2.6)] + h_, mended=(("f", 1.5, 3.0, .9, .5),)); panes(n, low, h_); way_in(n, low, 0., RUST)
    with at_wall(n, low, "f", -2.9, 0.): n.zone = 4; shutter(n, 2.4, 2.45, BARREL)
    n.box((-1.1, -4.3, 4.35), (1.9, 2.2, 1.0), .05, BARREL, HULL, 2, .5, even=.5); n.box((-1.1, -3.2, 4.55), (1.3, .1, .5), .02, SOOT, PAINT, 1); vent(n, 2.6, -4., 3.9, .24, 1.1)
    a, b = (-.9, 3.4, 2.1), (4.6, 1.9, 6.3); truss(n, a, b, .8, OCHRE, .05)   # The belt, up to where it falls.
    d = np.array(b) - a; f = lambda u, v: (a[0] + d[0] * v + (u - .5) * .2, a[1] + d[1] * v + (u - .5) * .9, a[2] + d[2] * v + .47 + .06 * (2 * u - 1) ** 2); n.sheet(f, 6, 24, INK, PAINT, rough=.9); face(n, way=(0, 0, 1)); [n.ball([c + o for c, o in zip(f(np.array(.5), np.array(v)), (n.r.normal(0, .04), n.r.normal(0, .15), .08))], n.r.uniform(.10, .19), SAND * n.r.uniform(.45, .8), RUBBLE, 5, .9, k=(1.2, .9, .8)) for v in np.linspace(.04, .96, 26)]
    for v, x in ((.62, 0), (.93, 0)): q = [a[k] + d[k] * v for k in range(3)]; [n.tube([[q[0], q[1] + s * .35, q[2] - .4], [q[0], q[1] + s * .8, -.1]], .07, 7, OCHRE, PAINT, .45) for s in (-1, 1)]; n.tube([[q[0], q[1] - .6, q[2] * .5], [q[0], q[1] + .6, q[2] * .5]], .04, 6, OCHRE, PAINT, .45); stop(n, q[0], q[1], .8)
    n.zone = 3; g = lambda u, v: 2.9 * v * (1 + .07 * np.sin(u * TAU * 3) + .03 * np.sin(u * TAU * 11)); n.sheet(lambda u, v: (3.9 + np.cos(u * TAU) * g(u, v), 3.4 + np.sin(u * TAU) * g(u, v) * 1.1, 3.0 * (np.sqrt((1 - v) ** 2 + .006) - .078) * (1 + .05 * np.sin(u * TAU * 7 + v * 6) * v) - .22 * v), 60, 22, SAND * .62, SAND_, rough=.95, shut=True); face(n, way=(0, 0, 1)); stop(n, 3.9, 3.4, 2.3, 3.)
    for _ in range(26): t, v = n.r.uniform(0, TAU), n.r.uniform(.35, 1.08); s = n.r.uniform(.07, .24); n.ball((3.9 + np.cos(t) * 2.9 * v, 3.4 + np.sin(t) * 3.1 * v, max(.0, 3.0 * (1 - v)) + s * .2), s, STONE_ * n.r.uniform(.45, .8), RUBBLE, 5, .9, k=(1.2, .9, .8))


def works(n):
    """Three long vaults side by side, glass along their ridges; the gate of the middle one half up, light falling out; two chimneys."""
    for x in (-4.75, 4.75): D.vaulted(n, x, 2.2, -6.3, 6.3, 4.7)
    D.vaulted(n, 0., 3.05, -6.9, 6.7, 6.5, front=False); y = -6.2; h = 6.5; half = 3.05; top = lambda u: np.sin(u * np.pi) ** .72 * h; n.zone = 3
    gate_ = lambda u: 3.5 * (np.abs(np.cos(u * np.pi) * half) < 2.0); n.sheet(lambda u, v: (-np.cos(u * np.pi) * half, y + 0 * u, mix(np.minimum(gate_(u), top(u)), top(u), v) - .02), 120, 10, D.EARTH, PRINT, rough=.88, uv=lambda u, v: (-np.cos(u * np.pi) * half, mix(gate_(u), top(u), v))); face(n, way=(0, -1, 0)); [n.box((s * 2.15, y - .02, 1.6), (.42, .7, 3.8), .10, PALEST, PLASTER, 2, .75, even=.35) for s in (-1, 1)]; n.box((0, y - .02, 3.62), (4.7, .7, .44), .10, PALEST, PLASTER, 2, .75, even=.35)
    for x in (-1.0, 1.0):
        with at(n, x, y - .46, 4.35): eye(n, .95, .7, .18, .5, .06, PALEST, PLASTER)
    with at(n, 0, y, 0.): n.zone = 4; shutter(n, 3.7, 3.1, BARREL, .52); n.zone = 3; n.sheet(lambda u, v: ((u - .5) * 4.2, .0 + v * 5.2, .11 + 0 * u), 10, 12, TAN * .8, PLASTER); face(n, way=(0, 0, 1)); [(n.sheet(lambda u, v: (s * 2.05 + 0 * u, .2 + u * 5., v * 3.3), 10, 8, RED * .8, PRINT, rough=.9), face(n, way=(-s, 0, 0))) for s in (-1, 1)]; n.sheet(lambda u, v: ((u - .5) * 4.1, 5.2 + 0 * u, v * 3.3), 10, 8, RED * .8, PRINT, rough=.9); face(n, way=(0, -1, 0)); n.zone = 4; lamp(n, 0, 2., 2.9, 90., .4); [n.box((x, 2.9, .5), (1., 1.3, 1.), .05, d, HULL, 2, .5, even=.4) for x, d in ((-1.2, OCHRE), (1.1, BARREL))]
    row(n, (-half, y), (-2.0, y), .4, .5); row(n, (2.0, y), (half, y), .4, .5);
    with at(n, -4.75, 0): D.porch_(n, -6.75, BLUE, 1.6)
    n.zone = 4
    for s in (-1, 1):
        for y in (-3.2, 0., 3.2):
            with at(n, s * 6.93, y, 1.15, RIGHT if s > 0 else LEFT): eye(n, 1.2, .75, .18, .6, .26, PALEST, PLASTER)
        line = np.stack([np.full(24, s * 6.95), np.linspace(-6.1, 6.1, 24)[::s]], 1); i = np.arange(24); bank(n, line, (.38 + .12 * np.sin(i * .8 + s)) * np.minimum(1, np.minimum(i, i[::-1]) / 3), 1.2 + .3 * np.sin(i * .5), False, 0., .26)
    for x, y, hh in ((-4.4, 5.0, 13.2), (-2.5, 5.3, 11.6)):   # Chimneys.
        n.lathe([(2.5, .66), (hh - .4, .5), (hh - .38, .6), (hh, .6), (hh + .02, .44), (hh - .8, .42), (hh - .8, 0)], 32, lambda u, v: tuple(c * (1 - .55 * smooth(.62, .74, v)) for c in HULLED), HULL, (x, y, 0), .5, evened=40); [band(n, x, y, float(np.interp(q, [2.5, hh], [.66, .5])), q, .12, IRON, STEEL, .05, 32) for q in np.arange(5.6, hh - 1, 1.9)]; band(n, x, y, .52, hh - 1.9, .5, OCHRE, PAINT, .025, 32); red_lamp(n, x + .55, y, hh + .15, .07)
        with at(n, x, y, 0, -.5): ladder(n, 0, -.78, 6., hh - .5, .36)
    for x, y in ((3.3, -7.4), (6.9, -5.6)): drum(n, x, y, 0, pick(n, BLUE, RUST, OCHRE)); stop(n, x, y, .34, .9)


def lab(n):
    """Where they look at the sky: a turning dome of plates, open along one slit, the eye in it; a dish beside; rooms of earth below."""
    cx, cy, r = 0., 1.9, 5.4
    with at(n, cx, cy): n.zone = 3; D.cast(n, [(-.5, 6.45), (.1, 6.3), (.6, 6.15), (.95, 6.05)], dusty=1.3); D.drifts(n, 6.25, 2., 2.4); D.bands(n, 6.0, .95, 1.0, 2.9); n.zone = 3; D.lip(n, 6.0, 1.95); D.cast(n, [(2.2, 6.03), (2.5, 5.98), (2.8, 5.8), (3.0, 5.45), (3.05, 5.2)]); n.zone = 4
    n.lathe([(2.9, r + .05), (3.5, r + .05), (3.55, r + .22), (3.8, r + .22), (3.85, r)], 96, STEELY, HULL, (cx, cy, 0), .5, evened=10); [n.box((cx + np.cos(a) * (r + .2), cy + np.sin(a) * (r + .2), 3.38), (.22, .30, .22), .03, IRON, STEEL, 1, .4, turn=a) for a in np.linspace(0, TAU, 25)[:-1]]
    look_, half = -1.9, .085; f = lambda a, e, k=1.: (cx + np.cos(a) * np.cos(e) * r * k, cy + np.sin(a) * np.cos(e) * r * k, 3.85 + np.sin(e) * r * .96 * k); rim = lambda e: np.minimum(.95 / np.maximum(np.cos(e) * r, .96), np.pi / 2)   # (The slit is equally wide from below to the top.)
    for s in (0, 1): n.sheet(lambda u, v: f(mix(look_ + rim(v * 1.5), look_ + TAU - rim(v * 1.5), u), v * 1.5, 1. if s == 0 else .965), 110, 34, PALE_ * (1. if s == 0 else .45), HULL, rough=.42, uv=lambda u, v: (u * TAU * r * .8, v * 1.5 * r)); outward(n, (cx, cy, 3.)) if s == 0 else face(n, (cx, cy, 4.))
    for e in np.linspace(0, 1.3, 6): a = np.linspace(look_ + float(rim(np.array(e))), look_ + TAU - float(rim(np.array(e))), 61); n.tube(np.stack(f(a, np.full(61, e), 1.004), -1), .035, 5, STEELY, HULL, .45)
    for a in np.linspace(look_, look_ + TAU, 17)[1:-1]: e = np.linspace(0, 1.3, 14); n.tube(np.stack(f(np.full(14, a), e, 1.003), -1), .03, 5, STEELY, HULL, .45)
    for s in (-1, 1): e = np.linspace(0, 1.5, 22); n.tube(np.stack(f(look_ + s * rim(e), e, 1.012), -1), .10, 7, OCHRE, PAINT, .45)
    n.lathe([(r * .96 + 3.82, .62), (r * .96 + 3.90, .60), (r * .96 + 3.98, .3), (r * .96 + 3.99, 0)], 26, STEELY, HULL, (cx, cy, 0), .5)
    t = np.array([np.cos(look_) * np.cos(.72), np.sin(look_) * np.cos(.72), np.sin(.72)]); o = np.array([cx, cy, 4.7]); q = lambda k: o + t * k   # The eye.
    n.tube([q(-1.2), q(1.2), q(5.4)], [.62, .62, .55], 28, HULLED, HULL, .4); [n.tube([q(k), q(k + .16)], .68, 28, OCHRE if k > 4 else IRON, PAINT if k > 4 else STEEL, .4) for k in (.1, 1.9, 3.6, 5.1)]; x = unit(np.cross(t, [0, 0, 1.])); y = np.cross(x, t); n.sheet(lambda u, v: tuple(q(5.43)[k] + (x[k] * np.cos(u * TAU) + y[k] * np.sin(u * TAU)) * .5 * v for k in range(3)), 30, 4, "#9fd0ff", GLOW, rough=.1, glow=lambda u, v: tuple(c * (.25 + .5 * v) for c in (.25, .55, 1.)), shut=True); face(n, way=tuple(t)); lamp(n, cx, cy, 5.2, 60., .5); n.lathe([(2.9, 1.5), (4.3, .9), (4.5, 0)], 24, IRON, STEEL, (cx, cy, 0), .5)
    front = body(n, -2.6, 2.6, -6.9, -3.6, 3.0, .07, [door_hole(0.), ("l", -5.2, 1.3, .7, .7), ("r", -5.2, 1.3, .7, .7)], sides="frl"); panes(n, front, [("l", -5.2, 1.3, .7, .7), ("r", -5.2, 1.3, .7, .7)]); way_in(n, front, 0., CREAM * .8); n.zone = 4
    with at(n, 1.1, -5.2, 3.0, .7):   # The dish.
        n.tube([[0, 0, 0], [0, 0, 1.5]], .10, 9, IRON, STEEL); g = lambda u, v, o=0.: (np.cos(u * TAU) * 1.15 * v, -.15 - .40 * v * v + o + np.sin(u * TAU) * 0., 1.9 + np.sin(u * TAU) * 1.15 * v); [(n.sheet(lambda u, v: g(u, v, .03 * o), 36, 8, CREAM if o == 0 else FRAME, PAINT, rough=.45, shut=True), face(n, way=(0, 2 * o - 1, 0))) for o in (0, 1)]; [n.tube([[np.cos(a) * 1., -.5, 1.9 + np.sin(a) * 1.], [0, -1.3, 1.9]], .014, 5, IRON, STEEL) for a in (.5, 2.6, 4.7)]; n.ball((0, -1.3, 1.9), .09, IRON, STEEL, 7); n.tube([[0, -.15, 1.9], [0, .1, 1.5]], .09, 8, IRON, STEEL)
    n.tube([[-1.7, -4.6, 3.], [-1.7, -4.6, 5.6]], .03, 6, FRAME, PAINT); [n.tube([[-1.7 + np.cos(a) * .3, -4.6 + np.sin(a) * .3, 5.6], [-1.7, -4.6, 5.6]], .012, 5, IRON, STEEL) for a in (0., 2.1, 4.2)]; [n.ball((-1.7 + np.cos(a) * .3, -4.6 + np.sin(a) * .3, 5.6), .06, OCHRE, PAINT, 6) for a in (0., 2.1, 4.2)]; vent(n, -1.3, -6.0, 3.0, .15, .7)
    with at(n, 0, 8.5, .5, BACKW): radiator(n, 2.4, 1.3, GREY)


def shipyard(n):
    """A ship being built: her ribs, the plates that are on already, the scaffold round her, and the great crane that goes over all of it."""
    n.zone = 3
    for s in (-1, 1): body(n, s * 5.7 - .75, s * 5.7 + .75, -6.8, 6.8, 1.1, .10, r=.16, lid=ROOF); n.zone = 4; n.box((s * 5.7, 0, 1.16), (.16, 13.2, .14), .02, IRON, STEEL, 1, .4, even=.5)
    n.sheet(lambda u, v: (mix(-4.9, 4.9, u), mix(-6.9, 6.9, v), .11 + 0 * u), 20, 28, TAN * .72, PLASTER, rough=.85, uv=lambda u, v: (u * 9.8, v * 13.8)); n.zone = 3; face(n, way=(0, 0, 1)); n.zone = 4
    for y in (-2.2, 2.6):   # Two crane frames that go together on the rails.
        for s in (-1, 1): [truss(n, (s * 5.7, y + o * 1.25, 1.6), (s * 5.7, y + o * .35, 12.9), .55, OCHRE, .05) for o in (-1, 1)]; n.box((s * 5.7, y, 1.5), (.55, 3.4, .42), .05, IRON, STEEL, 2, .5, even=.5); [n.box((s * 5.7, y + o * 1.3, 1.34), (.30, .55, .34), .06, DARK, PAINT, 2, .6) for o in (-1, 1)]
        truss(n, (-6.6, y, 13.4), (6.6, y, 13.4), 1.0, OCHRE, .06)
    for x in (-5.7, 5.7): truss(n, (x, -2.2, 13.4), (x, 2.6, 13.4), .7, OCHRE, .05)
    n.box((1.2, .2, 14.15), (2.0, 5.6, .5), .06, BARREL, HULL, 2, .5, even=.5); n.box((1.2, .2, 14.7), (1.5, 2., .7), .08, HULLED, HULL, 2, .5, even=.5); [n.tube([[1.2 + a, .2 + b, 13.9], [1.2 + a * .3, .2 + b * .3, 8.7]], .022, 5, INK, PAINT) for a in (-.4, .4) for b in (-.4, .4)]; n.box((1.2, .2, 8.5), (.6, .6, .5), .08, OCHRE, PAINT, 2, .45); n.tube([[1.2, .2, 8.3], [1.2, .2, 8.0], [1.42, .2, 7.85], [1.2, .2, 7.65], [1.05, .2, 7.8]], .05, 7, IRON, STEEL); [red_lamp(n, x, y, 14.15, .08) for x in (-6.5, 6.5) for y in (-2.2, 2.6)]
    n.box((5.0, -2.2, 12.1), (1.1, 1.1, 1.3), .08, HULLED, HULL, 2, .5, even=.4); n.sheet(lambda u, v: (mix(4.55, 5.45, u), -2.77 + 0 * u, mix(11.9, 12.6, v)), 4, 4, "#ffe0b0", GLOW, glow=WARM * .9); face(n, way=(0, -1, 0))
    prof = lambda y: np.interp(y, [-6.4, -5.6, -4.2, -2., 1., 4.5, 6.2], [.9, 1.55, 2.15, 2.55, 2.6, 2.4, 2.0]); zc = 3.9   # Her body lies along y, her nose towards the door.
    def skin(y0, y1, a0, a1, dye, m=40, k=10, inner=True):
        for o in ((0, 1) if inner else (0,)): n.sheet(lambda u, v: (np.sin(mix(a0, a1, u)) * (prof(mix(y0, y1, v)) - .05 * o), mix(y0, y1, v), zc - np.cos(mix(a0, a1, u)) * (prof(mix(y0, y1, v)) - .05 * o)), m, k, dye * (1 if o == 0 else .5), HULL, rough=.4, uv=lambda u, v: (mix(a0, a1, u) * 2.5, mix(y0, y1, v))); (outward if o == 0 else face)(n, (0, (y0 + y1) / 2, zc))
    skin(2.9, 6.2, 0, TAU, PALE_, 80, 12); skin(.6, 2.9, -1.9, 1.9, PALE_ * .93, 56, 8); skin(-1.6, .6, -1.2, 1.5, PALE_ * .88, 40, 8); skin(-3.6, -1.6, -.75, .9, PALE_ * .9, 26, 8); band_ = lambda y, r, d: n.tube([[0, y - .22, zc], [0, y + .22, zc]], r, 60, d, PAINT, .45)
    for y in np.linspace(-5.6, 6.1, 14): a = np.linspace(0, TAU, 49)[:-1]; q = float(prof(y)) - .10; n.tube(np.stack([np.sin(a) * q, np.full(48, y), zc - np.cos(a) * q], -1), .065, 6, STEELY, HULL, .45, shut=True)
    for a in np.linspace(0, TAU, 13)[:-1]: y = np.linspace(-6.4, 6.1, 18); n.tube(np.stack([np.sin(a) * (prof(y) - .16), y, zc - np.cos(a) * (prof(y) - .16)], -1), .045, 5, STEELY, HULL, .45)
    a = np.linspace(0, TAU, 41); n.sheet(lambda u, v: (np.sin(u * TAU) * (prof(4.2) + .012), mix(3.9, 4.5, v), zc - np.cos(u * TAU) * (prof(mix(3.9, 4.5, v)) + .012)), 72, 2, OCHRE, PAINT, rough=.45); outward(n, (0, 4.2, zc))
    with at(n, 0, 6.2, zc): [n.lathe([(0, 0), (.0, r * .9), (.35, r * .5), (.5, r * .55), (1.05, r)], 26, IRON, STEEL, rough=.4) for r in ()]
    for x, z in ((-.95, zc - .5), (.95, zc - .5), (0., zc + 1.0)):
        with at(n, x, 6.1, z): n.sheet(lambda u, v: (np.cos(u * TAU) * np.interp(v, [0, .3, 1], [.35, .30, .66]), v * 1.0, np.sin(u * TAU) * np.interp(v, [0, .3, 1], [.35, .30, .66])), 26, 8, IRON, STEEL, rough=.4, shut=True); outward(n, (0, .5, 0))
    n.sheet(lambda u, v: (np.cos(u * TAU) * 1.98 * v, 6.15 + 0 * u, zc + np.sin(u * TAU) * 1.98 * v), 48, 6, SOOT, HULL, rough=.6, shut=True); face(n, way=(0, 1, 0))
    for y in (-3.6, -.6, 2.4, 5.2): q = float(prof(y)); n.box((0, y, .55), (3.6, .5, 1.1), .06, BARREL * .8, HULL, 2, .5, even=.5); [n.tube([[s * 1.5, y, 1.0], [s * 1.9, y, zc - np.sqrt(max(.1, q * q - 1.9 ** 2)) + .1]], .12, 8, IRON, STEEL) for s in (-1, 1)]
    for s in (-1, 1):   # Scaffold.
        x0, x1 = s * 3.15, s * 4.25
        for y in np.linspace(-5.2, 5.6, 6): [n.tube([[x, y, 0], [x, y, 6.9]], .04, 6, FRAME, STEEL, .45) for x in (x0, x1)]; [n.tube([[x0, y, z], [x1, y, z]], .03, 5, FRAME, STEEL, .45) for z in (2., 4., 6.)]
        for z in (2., 4., 6.): n.box(((x0 + x1) / 2, .2, z + .06), (1.0, 11., .05), .008, WOOD * .8, WOODEN, 1, .8, even=.6); n.tube([[x1, -5.2, z + .95], [x1, 5.6, z + .95]], .025, 5, OCHRE, PAINT); n.tube([[x1, -5.2, z + .5], [x1, 5.6, z + .5]], .02, 5, OCHRE, PAINT)
        [n.tube([[x1, a, z], [x1, a + 2.16, z + 2.]], .025, 5, FRAME, STEEL, .45) for k, z in enumerate((0., 2., 4.)) for a in (-5.2, 1.28)]; row(n, (s * 3.7, -5.3), (s * 3.7, 5.7), .6, .7, 7.); [light(n, x0, y, 5.9, 34., .09) for y in (-3., 3.4)]; light(n, x0, .2, 1.9, 26., .09)
    row(n, (0, -3.8), (0, 5.6), 1.7, 1.2); [stop(n, s * 5.7, y, .8) for s in (-1, 1) for y in np.linspace(-6.4, 6.4, 12)]; [n.ball((*q, zc + .05), .09, "#cfe4ff", GLOW, 7, glow=np.array([.6, .8, 1.]) * 40) for q in ((1.72, -1.72),)]; lamp(n, 2.1, -2.0, zc + .1, 30., .1)


def port_(n):
    """A place for ships: slabs burnt dark in the middle, a ring of lamps, the arm with the fuel, and a small tower to watch from."""
    n.zone = 3; r = 7.4; dye = lin("#8b7466")
    for k in range(3):
        r0, r1 = (.0, 2.3, 4.7)[k], (2.26, 4.66, r)[k]; many = (1, 10, 16)[k]
        for q in range(many): a0, a1 = q * TAU / many + k * .2, (q + 1) * TAU / many + k * .2; g = .02 / max(r1, 1.) if many > 1 else 0; tone = dye * n.r.uniform(.84, 1.12); n.sheet(lambda u, v: (np.cos(mix(a0 + g, a1 - g, u)) * mix(r0, r1, v), np.sin(mix(a0 + g, a1 - g, u)) * mix(r0, r1, v), .104 + 0 * u), 64 if many == 1 else 14, 12, lambda u, v: tuple(c * (1 - .6 * np.exp(-(mix(r0, r1, v) / 2.0) ** 2)) * (1 - .25 * np.exp(-((mix(r0, r1, v) - 3.0) / .9) ** 2)) for c in tone), PLASTER, rough=.8, shut=many == 1); face(n, way=(0, 0, 1))
    n.lathe([(-.4, r + .75), (.09, r + .66), (.13, r + .58), (.13, r + .12), (.11, r + .04), (.07, r)], 96, lin("#7d6e62"), PLASTER, rough=.9); n.sheet(lambda u, v: (np.cos(u * TAU) * (r + .05) * v, np.sin(u * TAU) * (r + .05) * v, .055 + 0 * u), 40, 4, INK * .5, CLAY, shut=True); face(n, way=(0, 0, 1)); w = np.linspace(0, TAU, 65)[:-1]; bank(n, np.stack([np.cos(w), np.sin(w)], 1) * (r + .72), .10 + .05 * np.sin(w * 5), .9, True, 0., .26); n.zone = 4
    n.sheet(lambda u, v: (np.cos(u * TAU) * mix(6.05, 6.32, v), np.sin(u * TAU) * mix(6.05, 6.32, v), .112 + 0 * u), 120, 1, CREAM * .62, PAINT, rough=.8, shut=True); face(n, way=(0, 0, 1)); [(n.sheet(lambda u, v: (np.cos(a + (u - .5) * .20) * mix(6.6, 7.05, v), np.sin(a + (u - .5) * .20) * mix(6.6, 7.05, v), .113 + 0 * u), 6, 1, OCHRE * .9, PAINT, rough=.8), face(n, way=(0, 0, 1))) for a in np.linspace(0, TAU, 17)[:-1]]
    for s in (-1, 1): n.sheet(lambda u, v: (s * 1.1 + (u - .5) * .34, (v - .5) * 3.4, .114 + 0 * u), 2, 10, CREAM * .62, PAINT, rough=.8); face(n, way=(0, 0, 1))
    n.sheet(lambda u, v: ((u - .5) * 1.9, (v - .5) * .34, .114 + 0 * u), 8, 2, CREAM * .62, PAINT, rough=.8); face(n, way=(0, 0, 1))
    for a in np.linspace(0, TAU, 13)[:-1] + .13: q = (np.cos(a) * (r + .34), np.sin(a) * (r + .34), .12); n.lathe([(0, .17), (.05, .17), (.10, .12), (.10, 0)], 16, DARK, PAINT, q, .5); n.ball((q[0], q[1], q[2] + .10), .085, CREAM, GLOW, 7, glow=WARM * 8, k=(1, 1, .8)); lamp(n, q[0], q[1], .5, 7., .1)
    with at(n, 6.25, 6.25): D.turret(n, 1.72, 6.2); D.bands(n, 1.62, 3.9, .8, 0., 4); D.lip(n, 1.62, 4.68, .12, .2); D.porch_(n, -2.15, OCHRE, 1.4)
    n.zone = 4; mid = 6.25   # Its tower; round its head glass that leans out.
    rows = [(6.2, octa(1.35, 1.35, .55)), (6.9, octa(1.55, 1.55, .62)), (8.3, octa(2.0, 2.0, .8))]; n.push((mid, mid, 0)); facets(n, rows[:2], PALE_, HULL, .5); facets(n, [(8.3, octa(2.1, 2.1, .85)), (8.55, octa(2.15, 2.15, .86)), (8.8, octa(1.6, 1.6, .65))], PALE_, HULL, .5)
    for k in range(8):
        a, b, c, d = rows[1][1][k], rows[1][1][(k + 1) % 8], rows[2][1][k], rows[2][1][(k + 1) % 8]; n.tube([[*a, 6.9], [*c, 8.3]], .05, 7, SOOT, PAINT, .5); n.sheet(lambda u, v: (mix(mix(a[0], b[0], u), mix(c[0], d[0], u), v) * .985, mix(mix(a[1], b[1], u), mix(c[1], d[1], u), v) * .985, mix(6.9, 8.3, v)), 8, 6, "#ffe0b0", GLOW, rough=.1, glow=lambda u, v: tuple(q * (.9 + 1.4 * v) for q in WARM)); outward(n, (0, 0, 7.6))
    vent(n, -.6, .5, 8.8, .14, .6); n.tube([[.5, .4, 8.8], [.5, .4, 11.6]], .03, 6, FRAME, PAINT); red_lamp(n, .5, .4, 11.7); [n.tube([[.5, .4 - o, z], [.5, .4 + o, z]], .016, 5, FRAME, PAINT) for z, o in ((10., .5), (10.5, .4), (11., .3))]; n.pop()
    with at(n, mid, mid, 0, LEFT): ladder(n, 0, -1.62, .3, 7.2, .4)
    with at(n, -6.2, 5.9, 0, .78):   # The arm with the fuel.
        n.zone = 3; n.box((0, 0, .2), (1.7, 1.7, 1.2), .08, TAN, PLASTER, 2, .8, even=.4); n.zone = 4; stop(n, 0, 0, 1.1); truss(n, (0, 0, .8), (0, 0, 7.4), .8, OCHRE, .055); truss(n, (0, .9, 6.6), (0, -4.6, 6.2), .55, OCHRE, .045); n.box((0, 1.0, 6.5), (.9, .7, .8), .06, IRON, STEEL, 2, .5, even=.4); t = np.linspace(0, 1, 16)
        n.tube([[.35, .3, .6], [.35, .3, 6.2], [.3, -.4, 6.95], [.25, -4.3, 6.55]], .09, 9, SEA, PAINT, .5); n.tube(np.stack([.25 + 0 * t, -4.3 - .5 * np.sin(t * np.pi), 6.55 - 4.4 * t], -1), .075, 8, INK, PAINT, .6); n.lathe([(1.75, .13), (2.1, .16), (2.25, .09)], 14, OCHRE, PAINT, (.25, -4.3, 0), .45); light(n, 0, -4.7, 6.0, 50.); red_lamp(n, 0, 0, 7.6, .08)
    tank(n, -6.9, -6.4, .95, 2.6, HULLED); tank(n, 6.7, -6.6, .8, 2.2, HULLED); pipe(n, [(-6.9, -5.4, .35), (-7.9, -3.6, .22), (-8.3, .0, .22), (-7.6, 3.6, .22), (-6.8, 5.2, .4)], .08, SEA, 2.2, PAINT)


def garrison(n):
    """A small fort: thick walls that lean in, a tower at each corner with what guards it, one heavy gate; the yard inside, and the long house of the soldiers."""
    R_ = 6.1; gap_ = 2.1 / R_; on = lambda u: mix(-np.pi / 2 + gap_, -np.pi / 2 + TAU - gap_, u); wall = [(-.45, R_ + .45), (.5, R_ + .22), (2.0, R_ + .05), (3.3, R_ - .08)]; n.zone = 3   # The round wall, open where its gate stands.
    for rows, out_, dye in ((wall, True, D.EARTH), ([(.0, R_ - 1.35), (3.5, R_ - 1.35)], False, D.EARTH * .92)):
        z_, r_ = np.array(rows).T; z0, z1 = z_[0], z_[-1]; n.sheet(lambda u, v: (np.cos(on(u)) * np.interp(mix(z0, z1, v), z_, r_), np.sin(on(u)) * np.interp(mix(z0, z1, v), z_, r_), mix(z0, z1, v)), 110, 14, lambda u, v: tuple(c * (1 - .28 * smooth(.45, .95, np.sin(u * 71 + np.sin(v * 6)) * .6 + .5 * np.sin(u * 29)) * v) for c in dye), PRINT, rough=.88, uv=lambda u, v: (u * 34., mix(z0, z1, v))); (outward if out_ else face)(n, (0, 0, 1.5))
    for r0, r1, za, zb, way_ in ((R_ + .07, R_ + .09, 3.28, 3.58, None), (R_ - .6, R_ + .07, 3.28, 3.28, -1), (R_ - .30, R_ + .09, 3.58, 3.58, 1), (R_ - .30, R_ - .30, 3.58, 3.44, 0), (R_ - 1.35, R_ - .30, 3.44, 3.44, 1)):
        n.sheet(lambda u, v: (np.cos(on(u)) * mix(r0, r1, v), np.sin(on(u)) * mix(r0, r1, v), mix(za, zb, v)), 110, 2, PALEST if way_ != 1 or r0 > R_ - 1 else TAN, PLASTER, rough=.75, uv=lambda u, v: (u * 34., v * .5)); outward(n, (0, 0, 3.4)) if way_ is None else face(n, way=(0, 0, way_)) if way_ else face(n, (0, 0, 3.5))
    q = on(np.linspace(0, 1, 60)); i = np.arange(60); bank(n, np.stack([np.cos(q), np.sin(q)], 1) * (R_ + .4), .34 + .12 * np.sin(i * .9), 1.1 + .25 * np.sin(i * .5), False, 0., .26); [stop(n, np.cos(k) * (R_ - .6), np.sin(k) * (R_ - .6), .75) for k in on(np.linspace(0, 1, 46))]; n.zone = 3
    gate_ = body(n, -2.5, 2.5, -7.1, -4.5, 5.0, .07, [("f", 0., 0., 2.9, 3.1)], mended=(("f", -1.8, 3.9, .7, .6),)); n.zone = 4
    with at_wall(n, gate_, "f", 0., 0.):
        n.zone = 4; n.box((0, .3, 3.2), (3.3, .9, .36), .05, STEELY, HULL, 2, .5, even=.4); [n.box((s * 1.56, .3, 1.55), (.32, .9, 3.1), .05, STEELY, HULL, 2, .5, even=.4) for s in (-1, 1)]
        for s in (-1, 1): n.box((s * .72, .38, 1.52), (1.42, .22, 3.0), .03, GREY * .85, HULL, 2, .5, even=.3); [n.box((s * .72, .24, z), (1.3, .10, .22), .02, STEELY, HULL, 1, .5, even=.4) for z in (.5, 1.5, 2.5)]; [n.ball((s * .72 + x, .18, z), .035, IRON, STEEL, 4) for x in (-.5, 0., .5) for z in (.5, 1.5, 2.5)]; n.tube([[s * .20, .20, .85], [s * .20, .14, .9], [s * .20, .14, 1.35], [s * .20, .20, 1.4]], .025, 6, IRON, STEEL)
        [n.sheet(lambda u, v: (mix(-1.35 + k * .45, -1.15 + k * .45, u) + v * .2, .262 + 0 * u, mix(2.62, 2.92, v)), 1, 1, OCHRE, PAINT) or face(n, way=(0, -1, 0)) for k in range(6)]
    with at_wall(n, gate_, "f", 0., 3.45): n.box((0, -.05, .25), (1.7, .06, .62), .02, INK, PAINT, 1, .6, even=.4); [n.sheet(lambda u, v: (x + (u - .5) * .36 * (1 - v), -.09 + 0 * u, .02 + v * .44), 2, 4, OCHRE, PAINT) or face(n, way=(0, -1, 0)) for x in (-.5, 0., .5)]
    light(n, -1.95, -7.0, 3.55, 46.); light(n, 1.95, -7.0, 3.55, 46.)
    for k, (sx, sy) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        cx, cy = sx * 4.45, sy * 4.45; a = np.arctan2(sy, sx) + np.pi / 2
        with at(n, cx, cy):
            D.turret(n, 1.75, 6.3); n.zone = 4; n.sheet(lambda u, v: (np.cos(u * TAU) * 1.625, np.sin(u * TAU) * 1.625, mix(4.35, 4.62, v)), 60, 2, "#0a0807", PAINT, rough=1., shut=True); outward(n, (0, 0, 4.5)); D.lip(n, 1.58, 4.62, .15, .14); [n.box((np.cos(q) * 1.62, np.sin(q) * 1.62, 4.48), (.12, .34, .30), .03, STEELY, HULL, 1, .5, turn=q, even=.5) for q in np.linspace(0, TAU, 13)[:-1]]; n.zone = 4
        with at(n, cx, cy, 6.3, a):
            n.lathe([(-.05, .95), (.18, .95), (.22, .8), (.35, .8)], 32, IRON, STEEL, rough=.45)
            if sy < 0:   # Guns in front,
                facets(n, [(.35, octa(.78, .85, .28)), (.95, octa(.66, .70, .24)), (1.12, octa(.45, .5, .16))], BARREL, HULL, .5); [(n.tube([[s * .22, -.5, .68], [s * .22, -1.9, .78]], .065, 10, SOOT, HULL, .4), n.tube([[s * .22, -1.75, .77], [s * .22, -2.0, .787]], .10, 10, IRON, STEEL, .4)) for s in (-1, 1)]; n.box((0, -.72, .72), (.72, .25, .34), .05, STEELY, HULL, 2, .5); n.box((.3, .1, 1.2), (.22, .34, .18), .04, SOOT, PAINT, 1)
            else:   # great lamps behind.
                n.tube([[0, 0, .3], [0, 0, .7]], .10, 9, IRON, STEEL); [n.tube([[s * .5, 0, .65], [s * .5, 0, 1.15]], .05, 7, IRON, STEEL) for s in (-1, 1)]; n.tube([[-.5, 0, .68], [.5, 0, .68]], .05, 7, IRON, STEEL); n.sheet(lambda u, v: (np.cos(u * TAU) * .42 * np.interp(v, [0, .2, 1], [0, .8, 1]), .35 - v * .75, 1.15 + np.sin(u * TAU) * .42 * np.interp(v, [0, .2, 1], [0, .8, 1])), 28, 8, BARREL, HULL, rough=.45, shut=True); outward(n, (0, 0, 1.15)); n.sheet(lambda u, v: (np.cos(u * TAU) * .38 * v, -.36 + 0 * u, 1.15 + np.sin(u * TAU) * .38 * v), 24, 3, CREAM, GLOW, glow=WHITE * 7, shut=True); face(n, way=(0, -1, 0))
        rail(n, [(cx + a * 1.05, cy + b * 1.05, 6.5) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))], .55, OCHRE) if sy > 0 else None
    n.zone = 3; n.sheet(lambda u, v: (np.cos(u * TAU) * 4.9 * v, np.sin(u * TAU) * 4.9 * v, .05 + 0 * u), 48, 12, TAN * .8, PLASTER, rough=.85, shut=True, uv=lambda u, v: (np.cos(u * TAU) * 4.9 * v, np.sin(u * TAU) * 4.9 * v)); face(n, way=(0, 0, 1)); 
    with at(n, .5, 1.5): D.pebble(n, 2.55, 1, dye=BLUE)
    n.zone = 4; vent(n, 1.5, 2.6, 3.6, .15, .7)
    n.tube([[-2.4, -1.5, 0], [-2.4, -1.5, 9.6]], [.075, .045], 8, FRAME, PAINT, .45); n.ball((-2.4, -1.5, 9.65), .09, OCHRE, PAINT, 7); shoe(n, -2.4, -1.5, .6); f = lambda u, v, o=0.: (-2.36 + u * 2.3, -1.5 + .16 * np.sin(u * 7.) * u + o, mix(8.0, 9.4, v) - .10 * u * u); [(n.sheet(lambda u, v: f(u, v, o), 40, 28, lambda u, v: tuple(np.where(u < .62 * (1 - 2 * np.abs(v - .5)), a, b) for a, b in zip(CREAM, RUST)), CLOTH, rough=.9), face(n, way=(0, np.sign(o), 0))) for o in (-.006, .006)]
    for k in range(3): crate(n, (2.9, -2.9 + k * .95, .05), (.8, .7, .55), .05 * k, ("lid",), BARREL); stop(n, 2.9, -2.9 + k * .95, .5, .7)


def setattr_(n, made, hole):
    """A slit to look and shoot through: a plate of steel in the wall, dark within."""
    s, m, z, w, h = hole
    with at_wall(n, made, s, m, z): n.zone = 4; n.sheet(lambda u, v: ((u - .5) * (w + .2), .35 + 0 * u, mix(-.1, h + .1, v)), 4, 2, "#0a0807", PAINT, rough=1.); face(n, way=(0, -1, 0)); [n.box((0, .12, h / 2 + q * (h / 2 + .09)), (w + .44, .5, .18), .025, STEELY, HULL, 2, .5, even=.4) for q in (-1, 1)]; [n.box((q * (w / 2 + .12), .12, h / 2), (.2, .5, h + .3), .025, STEELY, HULL, 1, .5) for q in (-1, 1)]


def park(n):
    """A garden under a dome: trees, grass, a pond, a bench; its frame lies on the glass like a net."""
    r, h = 7.7, 6.9; n.zone = 3; cy = .9; rows = [(-.45, r + .30), (.2, r + .24), (.85, r + .16)]; a0 = -np.pi / 2; gap_ = 1.25 / r
    f = lambda u: mix(a0 + gap_, a0 + TAU - gap_, u); n.sheet(lambda u, v: (np.cos(f(u)) * np.interp(v, [0, .5, 1], [q[1] for q in rows]), cy + np.sin(f(u)) * np.interp(v, [0, .5, 1], [q[1] for q in rows]), mix(-.45, .85, v)), 150, 8, lambda u, v: tuple(c * (.9 + .1 * np.sin(u * 60)) for c in RED), PRINT, rough=.88, uv=lambda u, v: (u * TAU * r, v * 1.3)); outward(n, (0, cy, .2)); n.sheet(lambda u, v: (np.cos(f(u)) * (r - .28), cy + np.sin(f(u)) * (r - .28), mix(-.1, .85, v)), 120, 5, RED * .9, PRINT, rough=.88, uv=lambda u, v: (u * TAU * r, v)); face(n, (0, cy, .3)); n.sheet(lambda u, v: (np.cos(f(u)) * mix(r - .34, r + .24, v), cy + np.sin(f(u)) * mix(r - .34, r + .24, v), .88 + .05 * np.sin(v * np.pi)), 140, 3, LIME * .8, PLASTER, rough=.75, uv=lambda u, v: (u * 48, v * .6)); face(n, way=(0, 0, 1))
    w = f(np.linspace(0, 1, 60)); i = np.arange(60); bank(n, np.stack([np.cos(w), np.sin(w)], 1) * (r + .25) + [0, cy], .30 + .12 * np.sin(i * .9), 1.2 + .2 * np.sin(i * .4), False, 0., .26); [stop(n, np.cos(a) * r, cy + np.sin(a) * r, .5) for a in f(np.linspace(0, 1, 70))]
    n.zone = 4; dome = lambda a, e, k=1.: (np.cos(a) * np.cos(e) * r * k, cy + np.sin(a) * np.cos(e) * r * k, .9 + np.sin(e) * h * k); es = np.linspace(0, np.pi / 2, 7); many = 18
    P = [[np.array([float(c) for c in dome(a0 + (k + .5 * (j % 2)) * TAU / many, e)]) for k in range(many)] for j, e in enumerate(es[:-1])] ; top = np.array([float(c) for c in dome(0., np.pi / 2)])
    bar = lambda a, b, t=.042: n.tube([a, (a + b) / 2, b], t, 6, FRAME, PAINT, .42)
    for j in range(6):
        for k in range(many):
            if j < 5: up = (k + (j % 2)) % many; bar(P[j][k], P[j + 1][up]); bar(P[j][k], P[j + 1][(up - 1) % many])
            else: bar(P[j][k], top) if k % 2 == 0 else None
            bar(P[j][k], P[j][(k + 1) % many], .05 if j == 0 else .038); n.ball(P[j][k], .075, IRON, STEEL, 5)
    n.lathe([(h + .78, 1.0), (h + .95, 1.0), (h + 1.0, .7), (h + 1.3, .6), (h + 1.35, 0)], 30, STEELY, HULL, (0, cy, 0), .5); red_lamp(n, 0, cy, h + 1.5, .08)
    n.zone = 5; q = []; v_, t_ = [], []
    def tri(a, b, c): k = len(v_); v_.extend([a, b, c]); t_.append([k, k + 1, k + 2])
    for j in range(6):
        for k in range(many):
            nx = (k + 1) % many
            if j < 5: up = (k + (j % 2)) % many; tri(P[j][k], P[j][nx], P[j + 1][up]); tri(P[j + 1][(up - 1) % many], P[j][k], P[j + 1][up])
            else: tri(P[j][k], P[j][nx], top)
    V, T = np.array(v_) * 1., np.array(t_); N = unit(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])); mid = np.array([0, cy, 2.]); N = np.where(((V[T[:, 0]] - mid) * N).sum(-1, keepdims=True) < 0, -N, N); n.add(V, np.repeat(N, 3, 0), T, "#e8f4f4", GLASS)
    front = body(n, -1.9, 1.9, -8.9, -6.1, 3.2, .05, [door_hole(0.)], sides="frl", r=.4); way_in(n, front, 0., GREENS_); n.zone = 3
    n.sheet(lambda u, v: (np.cos(u * TAU) * (r - .2) * v, cy + np.sin(u * TAU) * (r - .2) * v, .10 + .10 * np.sin(u * TAU * 2) * v * (1 - v) + 0 * u), 70, 26, lambda u, v: tuple(mix(a, b, np.clip(.5 + .5 * np.sin(u * 31) * np.sin(v * 23), 0, 1)) for a, b in zip(lin("#55702c"), lin("#6f8738"))), SAND_, rough=.95, shut=True); face(n, way=(0, 0, 1))
    way_ = np.array([(0., -6.4), (.3, -4.2), (1.6, -2.2), (2.6, .2), (2.0, 2.8), (.2, 4.4), (-2., 5.6)]); k = np.arange(7); q = CubicSpline(k, way_)(np.linspace(0, 6, 60)); d = unit(np.gradient(q, axis=0)); n.sheet(lambda u, v: (np.interp(v * 59, range(60), q[:, 0]) + np.interp(v * 59, range(60), d[:, 1]) * (u - .5) * 1.3, np.interp(v * 59, range(60), q[:, 1]) - np.interp(v * 59, range(60), d[:, 0]) * (u - .5) * 1.3, .215 + 0 * u), 6, 59, TAN * 1.1, PLASTER, rough=.85, uv=lambda u, v: (u * 1.3, v * 14)); face(n, way=(0, 0, 1))
    px, py = -2.5, .9; w = lambda u: 1.9 + .25 * np.sin(u * TAU * 2 + 1) + .15 * np.sin(u * TAU * 3); n.sheet(lambda u, v: (px + np.cos(u * TAU) * w(u) * v, py + np.sin(u * TAU) * w(u) * v, .23 + 0 * u), 44, 6, "#1f4a58", GLAZED, rough=.05, shut=True); face(n, way=(0, 0, 1)); [n.ball((px + np.cos(a) * (w(a / TAU) + .05), py + np.sin(a) * (w(a / TAU) + .05), .2), n.r.uniform(.14, .26), TAN * n.r.uniform(.7, 1.1), RUBBLE, 6, .9, k=(1.2, 1, .8)) for a in np.linspace(0, TAU, 27)[:-1]]
    n.zone = 6
    for x, y, hh, rr in ((-4.3, 4.6, 4.3, 1.5), (4.3, 3.9, 4.6, 1.6), (4.9, -1.0, 3.6, 1.3), (-5.2, -1.6, 3.6, 1.25), (.4, 6.4, 3.7, 1.3), (-2.6, -3.9, 3.0, 1.05)): tree(n, (x, y, .15), hh, rr, "#e08a2c", 9, 190)
    for _ in range(46):
        a, q = n.r.uniform(0, TAU), np.sqrt(n.r.uniform(.05, .93)) * (r - .6); x, y = np.cos(a) * q, cy + np.sin(a) * q
        if np.hypot(x - px, y - py) < 2.4 or np.hypot(way_[:, 0] - x, way_[:, 1] - y).min() < 1.3: continue
        L.mound(n, (x, y, .32), n.r.uniform(.22, .42), .3, 42, .12, 0.)
    n.zone = 4; n.push((3.9, 1.3, .2), LEFT); bench(n, 0, 0, 1.7); n.pop(); [(n.tube([[x, y, .1], [x, y, 2.5], [x, y - .1, 2.6]], .035, 7, IRON, STEEL), light(n, x, y - .1, 2.45, 46., .12)) for x, y in ((1.0, -3.6), (3.5, 2.9), (-4.4, 2.6))]; lamp(n, 0, cy, 5.2, 130., 1.2)


def air(n):
    """Three tall towers that draw the thin air in between their legs and clean it; before them the house with the great fans."""
    for k, x in enumerate((-4.75, 0., 4.75)):
        cy, hh = 2.9, (11.6, 12.8, 11.6)[k]; R = lambda z: np.interp(z, [1.7, 4., 7.5, hh - 2., hh], [2.15, 1.85, 1.42, 1.36, 1.55]); n.zone = 3; zs = np.linspace(1.7, hh, 48); n.sheet(lambda u, v: (x + np.cos(u * TAU) * R(mix(1.7, hh, v)), cy + np.sin(u * TAU) * R(mix(1.7, hh, v)), mix(1.7, hh, v)), 72, 48, lambda u, v: tuple(c * (1 - .28 * smooth(.35, .95, np.sin(u * TAU * 6 + np.sin(v * 8 + k))) * v) * (1. + .05 * k) for c in RED), PRINT, rough=.88, shut=True, uv=lambda u, v: (u * 10., v * (hh - 1.7))); outward(n, (x, cy, 6.))
        n.lathe([(-.4, 2.5), (.25, 2.45), (.35, 2.3), (.35, 1.7), (.1, 1.6), (.1, 0)], 56, TAN, PLASTER, (x, cy, 0), .8, evened=12); i = np.arange(36); bank(n, ring(2.45, 36)[:, :2] + [x, cy], .16 + .06 * np.sin(i * .9), .9, True, 0., .26); n.zone = 4; stop(n, x, cy, 2.3, 9.)
        for q in range(14): a, b, c = [(q + o) * TAU / 14 for o in (0, .5, 1)]; n.tube([[x + np.cos(a) * 2.2, cy + np.sin(a) * 2.2, .3], [x + np.cos(b) * 2.1, cy + np.sin(b) * 2.1, 1.75]], .07, 7, STEELY, HULL, .45); n.tube([[x + np.cos(b) * 2.1, cy + np.sin(b) * 2.1, 1.75], [x + np.cos(c) * 2.2, cy + np.sin(c) * 2.2, .3]], .07, 7, STEELY, HULL, .45)
        band(n, x, cy, 2.12, 1.62, .22, STEELY, sides=64); band(n, x, cy, float(R(7.5)), 7.4, .16, STEELY, sides=56); n.lathe([(hh - .1, 1.56), (hh - .08, 1.70), (hh + .16, 1.70), (hh + .2, 1.5), (hh - .7, 1.3), (hh - .7, 0)], 56, STEELY, HULL, (x, cy, 0), .5)
        n.lathe([(.35, .3), (1.4, .3), (1.5, 0)], 16, IRON, STEEL, (x, cy, 0), .4); [n.sheet(lambda u, v: (x + np.cos(a + (u - .5) * .5) * mix(.28, 1.75, v), cy + np.sin(a + (u - .5) * .5) * mix(.28, 1.75, v), 1.05 + (u - .5) * .42), 3, 5, OCHRE, PAINT, rough=.5) or face(n, way=(0, 0, 1)) for a in np.linspace(0, TAU, 8)[:-1]]; lamp(n, x, cy - 1.2, .8, 16., .3)
        w = np.linspace(0, TAU, 25); rail(n, [(x + np.cos(a) * 1.64, cy + np.sin(a) * 1.64, hh + .15) for a in w[::3]], .8, OCHRE); red_lamp(n, x, cy - 1.6, hh + 1.1, .08)
        with at(n, x, cy, 0, .5 * (k - 1)): [n.tube([[s * .2, -float(R(z)) - .16, z] for z in np.linspace(1.9, hh + .9, 14)], .024, 6, OCHRE, PAINT) for s in (-1, 1)]; [n.tube([[-.2, -float(R(z)) - .16, z], [.2, -float(R(z)) - .16, z]], .014, 5, OCHRE, PAINT) for z in np.arange(2.1, hh + .8, .32)]
    h_ = [("l", -4.2, 1.3, .8, .7), ("r", -4.2, 1.3, .8, .7)]; low = body(n, -7.0, 7.0, -6.6, -1.2, 3.8, .07, [door_hole(0.)] + h_, mended=(("f", 6.2, 1.1, .8, .7),)); panes(n, low, h_); way_in(n, low, 0., CREAM * .8); n.zone = 4
    for x in (-4.9, -2.45, 2.45, 4.9):   # The fans.
        with at_wall(n, low, "f", x, 2.0):
            for z0, y0, r0, r1 in ((0, -.02, .95, 1.12),): n.sheet(lambda u, v: (np.cos(u * TAU) * np.interp(v, [0, .25, .5, .75, 1], [1.14, 1.14, 1.08, .96, .94]), np.interp(v, [0, .25, .5, .75, 1], [.25, -.26, -.32, -.30, .1]), np.sin(u * TAU) * np.interp(v, [0, .25, .5, .75, 1], [1.14, 1.14, 1.08, .96, .94])), 48, 8, STEELY, HULL, rough=.5, shut=True); outward(n, (0, .2, 0))
            n.sheet(lambda u, v: (np.cos(u * TAU) * .96 * v, .02 + 0 * u, np.sin(u * TAU) * .96 * v), 36, 4, "#0c0a09", PAINT, rough=1., shut=True); face(n, way=(0, -1, 0)); [n.sheet(lambda u, v: (np.cos(a + (u - .5) * .62 + v * .25) * mix(.16, .90, v), -.07 - (u - .5) * .12, np.sin(a + (u - .5) * .62 + v * .25) * mix(.16, .90, v)), 4, 6, BARREL, HULL, rough=.45) or face(n, way=(0, -1, 0)) for a in np.linspace(0, TAU, 8)[:-1]]
            n.ball((0, -.12, 0), .17, OCHRE, PAINT, 9, k=(1, .6, 1)); [hoop(n, (0, -.25, 0), q, .012, IRON, STEEL, "y", 32, 4) for q in (.3, .52, .74)]; [n.tube([[-np.cos(a) * .97, -.26, -np.sin(a) * .97], [np.cos(a) * .97, -.26, np.sin(a) * .97]], .012, 4, IRON, STEEL) for a in np.linspace(0, np.pi, 5)[:-1]]
    for x in (-4.75, 0., 4.75): n.tube(elbow((x, 1.2, 3.0), (x, -2.6, 5.0), (x, -2.6, 3.6), .9), .5, 18, HULLED, HULL, .42); [n.tube([[x, -2.6, 3.75], [x, -2.6, 3.95]], .6, 18, IRON, STEEL)]
    vent(n, -2.4, -4.4, 3.8, .24, 1.0); vent(n, 2.4, -4.4, 3.8, .24, 1.0)


GREENS_ = lin("#5b6b3c")
sys.modules.setdefault("kinds", sys.modules[__name__]); import dwellings as D   # (It builds with what stands above.)
TOWNS_OWN = {"small": D.small, "round": D.round_, "tall": D.tall, "long": D.long_, "ring": D.ring_}   # (The houses of the people who live there: one meets them, and builds only `homes`.)
KINDS = {"homes": D.homes, "water": water, "power": power, "mine": mine, "works": works, "lab": lab, "shipyard": shipyard, "port": port_, "garrison": garrison, "park": park, "air": air, **TOWNS_OWN}


def alone(what):
    """One of them, its middle at 0, 0, turned by WAY, on a wide sheet of sand."""
    n = Net(31 + len(what)); LAMPS.clear(); STOPS.clear(); sand(n, ((0, -40., 40., -50., 40., .4),)); n.parts[-1]["n"][:] = (0, 0, 1.); n.parts[-1]["p"][:, 2] = -.02; first = len(n.parts)
    with at(n, turn=np.radians(float(os.environ.get("WAY", 0)))): KINDS[what](n)
    n.parts[0]["mat"][:] = STONE; n.parts[0]["zone"][:] = 0; return n


if __name__ == "__main__":
    import time
    for what in sys.argv[1:] or KINDS:
        t = time.time()
        try: n = alone(what); j = n.joined(lambda q: q is not n.parts[0]); print(f"{what:9} points {len(j['p']):6} triangles {len(j['t']):6} lamps {len(LAMPS):3} stops {len(STOPS):3}  x {j['p'][:, 0].min():.1f} {j['p'][:, 0].max():.1f}  y {j['p'][:, 1].min():.1f} {j['p'][:, 1].max():.1f}  z {j['p'][:, 2].max():.1f}  {time.time() - t:.1f} s")
        except Exception as e: import traceback; print(what, "FAILS"); print("".join(traceback.format_exc().splitlines(True)[-5:])[:900])
