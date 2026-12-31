# Open Historia — made worlds: what people of a colony make and use, each thing for itself (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Shaped by hand in numbers with stuff.py. A thing stands in a frame of its own: x across, y going in (whoever looks at it stands on the side of -y), z up. nave.py and town.py put them where they belong.
import contextlib
import importlib.util
import os
import sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../street"))
from stuff import *
_spec = importlib.util.spec_from_file_location("liss_street", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../street/street.py")); L = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(L)   # (Its plants.)

for _k, _v in COLOURS.items(): globals()[_k] = lin(_v)
WARM = np.array([1., .60, .28]); L.LEAFY[:] = [lin(h) for h in ("#4c7f34", "#6a9a3c", "#8db04a", "#3c6a30")]
LAMPS, STOPS = [], []                                 # lights; what stops him: x, z, r, foot, high
GREENS = ("#6fa03c", "#8dbb4a", "#5d8f3a", "#a9b84e")
RIGHT, LEFT, HERE, BACKW = np.pi / 2, -np.pi / 2, 0., np.pi   # which way a front looks: to +x, to -x, to -y (towards him), to +y


@contextlib.contextmanager
def at(n, x=0., y=0., z=0., turn=0., k=1., roll=0.):
    n.push((x, y, z), turn, k, roll)
    try: yield
    finally: n.pop()


def place(n, *p): return n.world(np.array([p], float), np.zeros((1, 3)))[0][0]
def lamp(n, x, y, z, power, size=.12): LAMPS.append((place(n, x, y, z), power, size))
def stop(n, x, y, r, high=3., foot=0.): q = place(n, x, y, foot); STOPS.append([round(float(q[0]), 2), round(float(-q[1]), 2), round(float(r), 2), round(float(q[2]), 2), round(float(high), 2)])
def row(n, a, b, r=.45, every=.5, high=6., foot=0.):
    a, b = np.array(a, float), np.array(b, float); m = max(1, int(np.ceil(np.linalg.norm(b - a) / every)))
    for k in np.linspace(0, 1, m + 1): stop(n, *(a + (b - a) * k), r, high, foot)
def block(n, x0, x1, y0, y1, high=1.1, r=.3):
    """All of a table, a chest, a counter."""
    r = min(r, max(.12, min(x1 - x0, y1 - y0) / 2)); a = np.linspace(x0 + r, x1 - r, max(1, int(np.ceil((x1 - x0 - 2 * r) / (r * 1.3))) + 1)) if x1 - x0 > 2 * r + .02 else [(x0 + x1) / 2]; b = np.linspace(y0 + r, y1 - r, max(1, int(np.ceil((y1 - y0 - 2 * r) / (r * 1.3))) + 1)) if y1 - y0 > 2 * r + .02 else [(y0 + y1) / 2]
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            if i in (0, len(a) - 1) or j in (0, len(b) - 1): stop(n, x, y, r, high)


def face(n, to=None, way=None):
    """The sheet made last looks to a point, or a way (else its light would be taken on its back)."""
    q = n.parts[-1]; p = q["p"]; w = n.world(np.array([to], float), np.zeros((1, 3)))[0] - p if to is not None else np.broadcast_to(n.world(np.zeros((1, 3)), np.array([way], float))[1], p.shape)
    if (unit(w) * q["n"]).sum() < 0: q["n"] = -q["n"]; q["t"] = q["t"][:, ::-1]


def outward(n, mid):
    face(n, mid); q = n.parts[-1]; q["n"] = -q["n"]; q["t"] = q["t"][:, ::-1]


def pick(n, *some): return some[n.r.integers(0, len(some))]
def tint(n, c, much=.15): return lin(c) * n.r.uniform(1 - much, 1 + much)
def ring(r, m=24, z=0., turn=0.): w = np.linspace(0, TAU, m + 1)[:-1] + turn; return np.stack([np.cos(w) * r, np.sin(w) * r, np.full(m, z)], -1)
def hoop(n, mid, r, thick, dye, mat=PAINT, up="x", m=24, sides=6, rough=.4):
    """A ring that stands: up says which way its axle lies."""
    w = np.linspace(0, TAU, m + 1)[:-1]; a, b, o = np.cos(w) * r, np.sin(w) * r, 0 * w; x, y, z = mid; n.tube(np.stack([x + o, y + a, z + b] if up == "x" else [x + a, y + o, z + b] if up == "y" else [x + a, y + b, z + o], -1), thick, sides, dye, mat, rough, shut=True)


# --- Openings ------------------------------------------------------------------------------------------------------------------------------------------
def arched(w, h, m=40, k=.92, foot=8):
    """The line round an opening, from its left foot over the top to its right foot: across, up, and which way is out."""
    a = np.linspace(np.pi, 0, m); r = w / 2; z0 = np.linspace(0, h, foot + 1)[:-1]; x = np.concatenate([np.full(foot, -r), np.cos(a) * r, np.full(foot, r)]); z = np.concatenate([z0, h + np.sin(a) * r * k, z0[::-1]]); o = np.concatenate([np.tile([-1., 0], (foot, 1)), np.stack([np.cos(a), np.sin(a)], 1), np.tile([1., 0], (foot, 1))]); return x, z, o


def rounded(r, m=48): a = np.linspace(np.pi * 1.5, -np.pi * .5, m); return np.cos(a) * r, r + np.sin(a) * r, np.stack([np.cos(a), np.sin(a)], 1)


def reveal(n, line, wide=.24, out=.10, deep=.55, dye=LIME, mat=PLASTER, rough=.7):
    """Thick smooth lime round an opening, and its sides going in; line: what `arched` or `rounded` gives."""
    q, z, o = line; s = np.array([[-.05, -deep], [-.05, -deep * .5], [-.05, -.02], [-.035, out * .6], [0, out * .95], [.04, out], [wide - .06, out], [wide - .01, out * .75], [wide + .01, out * .3], [wide + .02, -.2]]); k = len(s) - 1; far = np.concatenate([[0], np.cumsum(np.hypot(np.diff(q), np.diff(z)))]); g = lambda u, c: np.interp(u * far[-1], far, c)
    def put(u, v): a, b = np.interp(v * k, np.arange(k + 1), s[:, 0]), np.interp(v * k, np.arange(k + 1), s[:, 1]); b = b + .008 * np.sin(u * far[-1] * 5.3 + v * 3) * (b > 0); return g(u, q) + g(u, o[:, 0]) * a, -b, g(u, z) + g(u, o[:, 1]) * a
    n.sheet(put, max(40, int(far[-1] / .075)), k * 2, dye, mat, False, rough); face(n, (float(np.mean(q)), -3., float(np.mean(z)))); return n


def pane(n, line, dye, deep=.30, bars="cross", who=None, home=None, drawn=None, frame=.042):
    """Glass in a frame, and the room behind it (earthen.js looks into it)."""
    q, z, o = line; high, w = float(z.max()), float(q.max() - q.min()); y = deep; g = n.r; who = g.integers(1, 62) if who is None else who; home = (g.choice([.25, .7, 1., 1.]) if home is None else home); drawn = g.choice([0, 0, .15, .35, .8]) if drawn is None else drawn
    shut = abs(q[0] - q[-1]) < 1e-6; n.tube(np.stack([q[:-1] if shut else q, np.full(len(q) - shut, y), z[:-1] if shut else z], -1) * [.97, 1, 1], frame, 6, dye, PAINT, .4, shut=shut)
    if not shut: n.box((0, y, .02), (w, .09, .07), .015, dye, PAINT, 1, .4)
    top = lambda x: float(np.interp(x, q[np.argsort(q, kind="stable")], z[np.argsort(q, kind="stable")])) if not shut else w / 2 + np.sqrt(max(0, (w / 2) ** 2 - x * x)); low = lambda x: 0. if not shut else w / 2 - np.sqrt(max(0, (w / 2) ** 2 - x * x))
    xs, zs = {"cross": ([0], [high * .52]), "three": ([-w / 6, w / 6], [high * .60]), "many": (np.linspace(-w / 2, w / 2, max(3, int(w / .42)) + 1)[1:-1], np.arange(.45, high - .25, .45)), "low": ([0], []), "none": ([], []), "wide": (np.linspace(-w / 2, w / 2, max(2, int(w / .8)) + 1)[1:-1], [high * .55])}[bars]
    for x in xs: n.tube([[x, y, low(x)], [x, y, top(x) - .01]], .022, 6, dye, PAINT, .4)
    for h in zs: e = w / 2 if not shut and h < z[len(z) // 5] else w / 2 * np.sqrt(max(.02, 1 - ((h - (high - w / 2 * .92 if not shut else w / 2)) / (w / 2)) ** 2)) if h > (high - w / 2 * .92 if not shut else 0) else w / 2; n.tube([[-e, y, h], [e, y, h]], .022, 6, dye, PAINT, .4)
    if shut: n.sheet(lambda u, v: (np.cos(u * TAU) * w / 2 * v, y + .03 + 0 * u, w / 2 + np.sin(u * TAU) * w / 2 * v), 32, 2, (who / 63, home, drawn), ROOM, False, .1, WARM * .30 * home, uv=lambda u, v: (np.cos(u * TAU) * w / 2 * v, .25 + w / 2 + np.sin(u * TAU) * w / 2 * v), shut=True)
    else: n.sheet(lambda u, v: ((u - .5) * w, y + .03 + 0 * u, v * high), 8, 8, (who / 63, home, drawn), ROOM, False, .1, WARM * .30 * home, uv=lambda u, v: ((u - .5) * w, v * high))
    face(n, way=(0, -1, 0)); return n


def window(n, w=1.1, h=1.0, dye=BLUE, wide=.17, out=.09, deep=.42, bars="cross", sill=True, lime=LIME, **k):
    line = arched(w, h, 26, foot=4); reveal(n, line, wide, out, deep, lime); pane(n, line, dye, deep - .12, bars, **k)
    if sill: n.box((0, -.05, -.045), (w + wide * 2 + .06, .34, .09), .03, lime, PLASTER, 2, .6)
def porthole(n, r=.42, dye=OCHRE, **k): line = rounded(r); reveal(n, line, .10, .07, .36, IRON, HULL, .4); pane(n, line, dye, .22, "none", **k); [n.ball((np.cos(a) * (r + .05), -.075, r + np.sin(a) * (r + .05)), .016, IRON, STEEL, 4) for a in np.linspace(0, TAU, 13)[:-1]]


def slab(n, x, y, z, w, d, h, dye, mat=PAINT, rough=.7):
    """A box with sharp edges, for what is small and there in numbers: its foot at z."""
    k = np.array([[a, b, c] for a in (-.5, .5) for b in (-.5, .5) for c in (0., 1.)]) * [w, d, h] + [x, y, z]; p, nn, uv = [], [], []
    for ax, s, (i, j, l, m) in ((0, -1, (0, 1, 3, 2)), (0, 1, (4, 6, 7, 5)), (1, -1, (0, 4, 5, 1)), (1, 1, (2, 3, 7, 6)), (2, 1, (1, 5, 7, 3))): p += [k[i], k[j], k[l], k[m]]; v = np.zeros(3); v[ax] = s; nn += [v] * 4; o = [q for q in range(3) if q != ax]; uv += [k[q][o] for q in (i, j, l, m)]
    n.add(np.array(p), np.array(nn), np.concatenate([[[q, q + 1, q + 2], [q, q + 2, q + 3]] for q in range(0, 20, 4)]), dye, mat, rough, uv=np.array(uv) + n.off())


# --- Small things ------------------------------------------------------------------------------------------------------------------------------------
def jar(n, x, y, z, r=.06, h=.2, dye=None, lid=True):
    dye = dye if dye is not None else tint(n, pick(n, LIME, BLUE, RED, OCHRE, "#5f8a5a", CREAM, "#7a4a34")); n.lathe([(0, 0), (0, r * .8), (h * .12, r), (h * .62, r * 1.02), (h * .82, r * .72), (h * .88, r * .74), (h * .88, 0)], 14, dye, PAINT, (x, y, z), .25, evened=9)
    if lid: n.lathe([(h * .87, r * .8), (h * .93, r * .8), (h, r * .5), (h, 0)], 12, WOOD, WOODEN, (x, y, z), .6)
def bottle(n, x, y, z, r=.035, h=.27, dye=None): dye = dye if dye is not None else lin(pick(n, "#2f5a3a", "#7a3a1c", "#24406a", "#8a8f6a", "#c8b48a")); n.lathe([(0, 0), (0, r), (h * .58, r), (h * .74, r * .42), (h * .97, r * .36), (h, r * .44), (h, 0)], 12, dye, PAINT, (x, y, z), .12, evened=9); n.lathe([(h * .16, r * 1.02), (h * .46, r * 1.02)], 12, CREAM * n.r.uniform(.7, 1), PAINT, (x, y, z), .8)
def tin(n, x, y, z, r=.05, h=.12): c = tint(n, pick(n, OCHRE, BLUE, RED, "#4f7a4a", CREAM)); n.lathe([(0, 0), (0, r), (.008, r), (h - .008, r), (h, r * .98), (h, 0)], 14, IRON, STEEL, (x, y, z), .3); n.lathe([(h * .1, r * 1.012), (h * .9, r * 1.012)], 14, c, PAINT, (x, y, z), .6)
def books(n, x0, x1, y, z, deep=.20, dyes=(RED, BLUE, OCHRE, LIME, "#4f6a4a", "#6a3a4a")):
    x = x0
    while x < x1 - .02:
        w, h = n.r.uniform(.018, .05), n.r.uniform(.17, .29); lean = n.r.uniform() < .06; c = tint(n, pick(n, *dyes), .25)
        with at(n, x + w / 2, y, z, 0, 1., .22 if lean else 0): slab(n, 0, 0, 0, w * .94, deep * n.r.uniform(.82, 1), h, c)
        x += w + (.07 if lean else 0) + (n.r.uniform(.05, .2) if n.r.uniform() < .05 else 0)
def folded(n, x, y, z, w=.30, d=.26, many=5, dyes=(BLUE, OCHRE, CREAM, RED, "#5f7a5a")):
    h = 0
    for _ in range(many): t = n.r.uniform(.028, .05); n.box((x + n.r.normal(0, .005), y + n.r.normal(0, .005), z + h + t / 2), (w * n.r.uniform(.94, 1), d, t), t * .46, tint(n, pick(n, *dyes)), CLOTH, 1, .9); h += t
def loaf(n, x, y, z, k=1., turn=0.):
    """A long loaf: dark gold on top, pale where it lay, cut across three times before it went in, so that it tore open there."""
    g = n.r; dark = lin("#a8642a") * g.uniform(.85, 1.15); gold, crumb, flour = lin("#d39a4e"), lin("#f0d6a0"), lin("#ead9bd"); L_, W, H = .135 * g.uniform(.94, 1.06), .058, .078; cuts = np.array([-.52, 0., .52])
    def put(u, v, colour=False):
        a, t = u * TAU, np.pi * v; ends = np.sin(t) ** .62; along = -np.cos(t); c, s_ = np.cos(a), np.sin(a); up = np.maximum(s_, 0); slit = np.exp(-((along[..., None] - cuts - .42 * c[..., None]) / .070) ** 2).sum(-1) * smooth(.05, .45, up) * smooth(1., .85, np.abs(along)); lip = np.exp(-((along[..., None] - cuts - .14 - .42 * c[..., None]) / .045) ** 2).sum(-1) * smooth(.05, .45, up)
        if colour: m = mix(mix(flour * .8, gold, smooth(-.35, .25, s_)[..., None]), dark, (smooth(.15, .8, s_) * .85)[..., None]); m = mix(m, crumb, np.clip(slit * 1.15, 0, 1)[..., None]); m = mix(m, dark * .55, np.clip(lip * .7, 0, 1)[..., None]); return tuple(np.moveaxis(m, -1, 0))
        r = 1 - .13 * slit + .05 * lip; return along * L_ * (1 + 0 * r), c * W * ends * r, .5 * H + np.where(s_ > 0, s_ * H * .56, s_ * H * .5) * ends * r
    with at(n, x, y, z, turn, k): n.sheet(put, 24, 40, lambda u, v: put(u, v, True), PLASTER, rough=.75, shut=True); outward(n, (0, 0, .04))
def bun(n, x, y, z, r=.045): d = lin("#b06a2c") * n.r.uniform(.8, 1.15); n.sheet(lambda u, v: (x + np.cos(u * TAU) * np.sin(np.pi * v) * r, y + np.sin(u * TAU) * np.sin(np.pi * v) * r, z + r * .62 - np.cos(np.pi * v) * r * .62), 10, 8, lambda u, v: tuple(mix(lin("#e2b878")[k], d[k], smooth(.35, .75, v)) for k in range(3)), PLASTER, rough=.6, shut=True); outward(n, (x, y, z + r * .6))
def bowls(n, x, y, z, r=.09, many=4, dye=None): c = dye if dye is not None else tint(n, pick(n, LIME, BLUE, CREAM, PALE)); n.lathe([(0, 0)] + [(q * .03 + (0 if q == 0 else .025), r * (.55 if q == 0 else 1) - .003 * (q % 2)) for q in range(many + 1)] + [(many * .03 + .02, r * .9), (many * .03 - .01, r * .3), (many * .03 - .01, 0)], 18, c, PAINT, (x, y, z), .3)
def basket(n, x, y, z, r=.17, h=.16, fill=None):
    f = lambda v: r * (.76 + .28 * v); n.sheet(lambda u, v: (x + np.cos(u * TAU) * f(v) * (1 + .018 * np.sin(u * TAU * 14) * np.sign(np.sin(v * 25))), y + np.sin(u * TAU) * f(v) * (1 + .018 * np.sin(u * TAU * 14) * np.sign(np.sin(v * 25))), z + h * v), 56, 10, BAMBOO * .85, WOODEN, rough=.7, shut=True); outward(n, (x, y, z)); n.tube(ring(r * 1.04, 22) + [x, y, z + h], .012, 5, BAMBOO * .75, WOODEN, .7, shut=True); n.sheet(lambda u, v: (x + np.cos(u * TAU) * f(.6) * v, y + np.sin(u * TAU) * f(.6) * v, z + h * .55 + 0 * u), 14, 1, INK * .3, CLAY, shut=True); face(n, way=(0, 0, 1))
    if fill:
        for q in range(int(26 * (r / .17) ** 2)): a, b = q * 2.4, r * .84 * np.sqrt((q % 13 + .5) / 13); fill(n, x + np.cos(a) * b, y + np.sin(a) * b, z + h * .62 + (q >= 13) * .05 + .03 * (1 - b / r))
def fruit(*dyes, r=.042):
    def put(n, x, y, z): n.ball((x, y, z + r * .6), r * n.r.uniform(.9, 1.1), tint(n, pick(n, *dyes)), CLAY, 6, .3, k=(1, 1, .92))
    return put
def sack(n, x, y, z, k=1., turn=0., dye="#c9ad7c", lies=False):
    with at(n, x, y, z, turn, k):
        c = tint(n, dye, .1)
        if lies: n.sheet(lambda u, v: (np.cos(u * TAU) * .40 * np.sin(v * np.pi) ** .38 * (1 - .06 * np.sin(u * TAU * 2)), np.sin(u * TAU) * .24 * np.sin(v * np.pi) ** .38, .10 - .10 * np.cos(v * np.pi) + .012 * np.sin(u * 19 + v * 5)), 30, 14, c, CLOTH, rough=.95, shut=True); outward(n, (0, 0, .1)); [n.box((s * .40, 0, .10), (.05, .26, .03), .012, c * .9, CLOTH, 1) for s in (-1, 1)]
        else: n.lathe([(0, 0), (0, .17), (.04, .23), (.2, .25), (.40, .22), (.50, .13), (.53, .07), (.60, .12), (.62, .10), (.56, 0)], 24, c, CLOTH, rough=.95, evened=16, ruffle=lambda u, v: 1 + .05 * np.sin(u * TAU * 5 + v * 4) + .10 * np.sin(u * TAU * 9) * smooth(.75, .9, v)); hoop(n, (0, 0, .53), .075, .012, BAMBOO * .7, WOODEN, "z", 12, 5)
def coil(n, x, y, z, r=.2, many=4, dye=BAMBOO, thick=.017): t = np.linspace(0, TAU * many, many * 16); n.tube(np.stack([x + np.cos(t) * (r - t * .0012), y + np.sin(t) * (r - t * .0012), z + thick + t / TAU * thick * 1.3], -1), thick, 5, dye, WOODEN, .8)
def cup(n, x, y, z, dye=None): n.lathe([(0, 0), (0, .032), (.05, .042), (.082, .044), (.078, .037), (.012, .03), (.012, 0)], 14, dye if dye is not None else pick(n, CREAM, BLUE, OCHRE, LIME), PAINT, (x, y, z), .25); hoop(n, (x + .048, y, z + .045), .02, .006, CREAM, PAINT, "y", 10, 4)
def teapot(n, x, y, z, dye=BLUE): n.lathe([(0, 0), (0, .06), (.03, .10), (.09, .11), (.14, .075), (.15, .03), (.165, .035), (.185, .012), (.19, 0)], 20, dye, PAINT, (x, y, z), .2, evened=16); n.tube([[x - .09, y, z + .06], [x - .15, y, z + .10], [x - .18, y, z + .155]], [.022, .015, .012], 7, dye, PAINT, .2); hoop(n, (x + .115, y, z + .08), .045, .009, BAMBOO, WOODEN, "y", 14, 5)
def pot(n, x, y, z, r=.24, h=.42, dye=None, plant=None):
    dye = dye if dye is not None else [RED, PALE, LIME, BLUE][n.r.integers(0, 4)]; kind = PAINT if dye is BLUE else PLASTER; n.lathe([(0, 0), (0, r * .66), (h * .06, r * .70), (h * .35, r * .95), (h * .72, r), (h * .86, r * .90), (h * .89, r * 1.0), (h * .97, r * 1.02), (h, r * .98), (h, r * .84), (h * .86, r * .78), (h * .86, 0)], 22, dye, kind, (x, y, z), .5, evened=17)
    if plant == "broad": L.broad(n, (x, y, z + h * .8), r * 3.6, 12)
    elif plant == "bush": L.mound(n, (x, y, z + h * .95), r * 1.5, r * 1.6, 130, .085, .03)
    elif plant == "herb": L.mound(n, (x, y, z + h * .95), r * 1.2, r * 1.2, 46, .05, .10)


def shelf_of(n, x0, x1, y, z, *what):
    """One board full of things: what may stand there, several in a row of each."""
    x = x0 + .05
    while x < x1 - .06:
        k = pick(n, *what); m = n.r.integers(2, 6)
        if k == "jars":
            r, h, c = n.r.uniform(.045, .075), n.r.uniform(.14, .26), tint(n, pick(n, LIME, BLUE, RED, OCHRE, "#5f8a5a", CREAM))
            for _ in range(m):
                if x + r * 2 > x1: break
                jar(n, x + r, y + n.r.normal(0, .012), z, r, h, c * n.r.uniform(.92, 1.08)); x += r * 2.15
        elif k == "bottles":
            for _ in range(m + 2):
                if x + .08 > x1: break
                bottle(n, x + .04, y + n.r.normal(0, .02), z, n.r.uniform(.03, .038), n.r.uniform(.22, .30)); x += .085
        elif k == "tins":
            r = n.r.uniform(.04, .06)
            for q in range(m):
                if x + r * 2 > x1: break
                tin(n, x + r, y, z, r, .11); (n.r.uniform() < .6) and tin(n, x + r, y, z + .11, r, .11); x += r * 2.1
        elif k == "books": e = min(x1, x + n.r.uniform(.3, .8)); books(n, x, e, y, z); x = e + .03
        elif k == "cloth": folded(n, x + .15, y, z, .27, .25, n.r.integers(3, 7)); x += .33
        elif k == "bowls": r = n.r.uniform(.07, .10); bowls(n, x + r, y, z, r, n.r.integers(2, 6)); x += r * 2.2
        elif k == "basket": basket(n, x + .15, y, z, .135, .13, pick(n, fruit("#d8361f", "#e2502a", r=.034), fruit("#f08a1c", "#e8c22a", r=.034), fruit("#8a5a34", "#a8743e", r=.030), fruit("#7fb52e", "#a8cf3c", r=.032))); x += .32
        elif k == "loaves":
            for _ in range(m):
                if x + .15 > x1: break
                loaf(n, x + .08, y, z, 1., 1.57 + n.r.normal(0, .1)); x += .155
        elif k == "plant": pot(n, x + .09, y, z, .07, .11, plant="herb"); x += .22
        elif k == "boxes": w, h = n.r.uniform(.14, .26), n.r.uniform(.1, .24); n.box((x + w / 2, y, z + h / 2), (w, .22, h), .006, tint(n, pick(n, WOOD, BAMBOO)), WOODEN, 1, .7); n.box((x + w / 2, y - .112, z + h * .5), (w * .5, .004, h * .4), .001, CREAM * .8, PAINT, 1, .8); x += w + .03
        elif k == "raw": r, h = n.r.uniform(.05, .09), n.r.uniform(.12, .24); n.lathe([(0, 0), (0, r * .6), (h * .4, r), (h * .75, r * .6), (h, r * .75), (h, r * .6), (h * .8, 0)], 16, tint(n, pick(n, "#b98a66", "#c79a78", "#a4714e"), .1), PLASTER, (x + r, y, z), .8, evened=12); x += r * 2.2
        else: break
        if n.r.uniform() < .30: x += n.r.uniform(.04, .22)


def rack(n, x, y, wide, rows, what, deep=.32, post=True, mat=WOOD):
    """Shelves against a wall that stands at y (behind them)."""
    for k, h in enumerate(rows): n.box((x, y - deep / 2 - .01, h - .018), (wide, deep, .036), .006, mat * n.r.uniform(.9, 1.1), WOODEN, 1, .6, even=.13); shelf_of(n, x - wide / 2 + .03, x + wide / 2 - .03, y - deep / 2, h, *(what[k % len(what)] if isinstance(what[0], tuple) else what))
    if post: [n.box((x + s * (wide / 2 - .02), y - deep / 2 - .01, (rows[-1] + .35) / 2), (.045, deep, rows[-1] + .35), .008, mat * .85, WOODEN, 1, .7, even=.5) for s in (-1, 1)]


def crate(n, at_, size=(.62, .42, .26), turn=0., fill=None, dye=WOOD):
    a, b, h = size
    with at(n, *at_, turn):
        for s in (-1, 1):
            for k in range(3): z = h * (k + .5) / 3; n.box((0, s * b / 2, z), (a, .018, h / 3 * .82), .005, dye * n.r.uniform(.8, 1.2), WOODEN, 1, .75); n.box((s * a / 2, 0, z), (.018, b, h / 3 * .82), .005, dye * n.r.uniform(.8, 1.2), WOODEN, 1, .75)
            for t in (-1, 1): n.box((s * (a / 2 - .02), t * (b / 2 - .02), h / 2), (.03, .03, h), .005, dye * .7, WOODEN, 1, .8)
        n.box((0, 0, .02), (a, b, .02), .004, dye * .6, WOODEN, 1, .8)
        if fill:
            kind, *dyes = fill
            if kind == "round":
                r = .052 if len(dyes) < 3 else .068; nx, ny = max(1, int(a / (r * 1.95))), max(1, int(b / (r * 1.95)))
                for q in range(nx * ny + (nx - 1) * (ny - 1)): up = q >= nx * ny; i, j = (q % nx, q // nx) if not up else ((q - nx * ny) % (nx - 1) + .5, (q - nx * ny) // (nx - 1) + .5); n.ball(((i + .5) / nx * (a - .04) - a / 2 + .02 + n.r.normal(0, .004), (j + .5) / ny * (b - .04) - b / 2 + .02 + n.r.normal(0, .004), h - .03 + up * r * 1.2), r * n.r.uniform(.9, 1.08), lin(dyes[n.r.integers(0, len(dyes))]) * n.r.uniform(.85, 1.1), CLAY, 6, .3, k=(1, 1, .93))
            elif kind == "leaf":
                for q in range(6): L.broad(n, ((q % 3 - 1) * a * .29, (q // 3 - .5) * b * .46, h - .10), .30, 13, lin(dyes[q % len(dyes)]), 1.3)
            elif kind == "lid": n.box((0, 0, h + .008), (a + .02, b + .02, .022), .005, dye, WOODEN, 1, .7)


def pendant(n, x, y, z, r=.2, drop=1., power=26., dye=BLUE):
    n.tube([[x, y, z + drop], [x, y, z + r * .9]], .008, 4, INK, PAINT); n.lathe([(r * .9, 0), (r * .9, r * .14), (r * .78, r * .20), (r * .62, r * .42), (r * .16, r * .9), (0, r)], 26, dye, PAINT, (x, y, z), .22, evened=12); outward(n, (x, y, z)); n.lathe([(.012, r * .96), (r * .55, r * .42), (r * .8, .01)], 22, CREAM, CLAY, (x, y, z), .5, evened=6, glow=WARM * 1.2); n.ball((x, y, z + r * .14), r * .26, CREAM, GLOW, 7, glow=WARM * 9)
    if power: lamp(n, x, y, z - .12, power)


def lantern(n, x, y, z, r=.24, power=0.):
    """Woven from bamboo, a light in it."""
    prof = lambda v: r * (.42 + .62 * np.sin(np.pi * np.clip(v, .04, .96)) ** .8); n.sheet(lambda u, v: (x + np.cos(u * TAU) * prof(v) * .93, y + np.sin(u * TAU) * prof(v) * .93, z + (v - .5) * r * 2.3), 16, 9, CREAM, GLOW, glow=lambda u, v: tuple(c * (1.15 + 1.05 * np.sin(np.pi * v)) for c in WARM), shut=True)
    for k in range(7): v = (k + .5) / 7; w = np.linspace(0, TAU, 17)[:-1]; n.tube(np.stack([x + np.cos(w) * prof(v), y + np.sin(w) * prof(v), np.full(16, z + (v - .5) * r * 2.3)], -1), .009, 4, BAMBOO * .8, WOODEN, .6, shut=True)
    for k in range(10): v = np.linspace(.02, .98, 8); n.tube(np.stack([x + np.cos(k * TAU / 10) * prof(v) * 1.01, y + np.sin(k * TAU / 10) * prof(v) * 1.01, z + (v - .5) * r * 2.3], -1), .008, 4, BAMBOO * .8, WOODEN, .6)
    if power: lamp(n, x, y, z, power, .2)


def stool(n, x, y, z=0., dye=BAMBOO):
    n.lathe([(.43, 0), (.43, .155), (.445, .17), (.465, .17), (.472, .155), (.472, 0)], 20, dye, WOODEN, (x, y, z), .5)
    for k in range(4): a = k * TAU / 4 + x * 3; c, s = np.cos(a), np.sin(a); n.tube([[x + c * .12, y + s * .12, z + .44], [x + c * .165, y + s * .165, z]], .015, 6, dye * .85, WOODEN, .5)
    n.tube(ring(.145, 16) + [x, y, z + .20], .010, 5, dye * .8, WOODEN, .5, shut=True)
def table(n, x, y, r=.42, dye=BLUE, laid=True):
    n.lathe([(.700, 0), (.700, r - .03), (.712, r), (.735, r), (.742, r - .01), (.742, 0)], 32, dye, PAINT, (x, y, 0), .3, evened=18); n.tube([[x, y, .02], [x, y, .7]], .03, 8, IRON, STEEL); n.lathe([(0, .24), (.02, .23), (.045, .06), (.05, 0)], 22, IRON, STEEL, (x, y, 0), .4)
    if laid:
        for k in range(3): a = k * 2.1 + x + n.r.uniform(-.3, .3); qx, qy = x + np.cos(a) * r * .55, y + np.sin(a) * r * .55; [cup, lambda n, x, y, z: bowls(n, x, y, z, .07, 1), lambda n, x, y, z: teapot(n, x, y, z, pick(n, BLUE, OCHRE, RED))][(k + int(y)) % 3](n, qx, qy, .742)
        jar(n, x, y, .742, .035, .10, LIME, False); L.mound(n, (x, y, .87), .06, .08, 18, .035, .6)
    for k in range(3): a = k * 2.1 + .8 + y; stool(n, x + np.cos(a) * (r + .32), y + np.sin(a) * (r + .32))
def chair(n, x, y, turn=0., dye=BLUE):
    with at(n, x, y, 0, turn):
        n.box((0, 0, .44), (.42, .42, .035), .012, dye, PAINT, 1, .5)
        for a in (-.18, .18): n.tube([[a, .18, 0], [a, .19, .44], [a * 1.02, .24, .88]], .016, 6, dye * .8, PAINT, .4); n.tube([[a, -.18, 0], [a, -.17, .44]], .016, 6, dye * .8, PAINT, .4)
        for h in (.62, .74, .86): n.box((0, .215 + (h - .6) * .1, h), (.38, .018, .07), .007, dye, PAINT, 1, .5)
def bench(n, x, y, long=1.8, turn=0., dye=BAMBOO, solid=True):
    with at(n, x, y, 0, turn):
        for q in (-.13, 0, .13): n.box((0, q, .45), (long, .115, .035), .010, dye * n.r.uniform(.85, 1.1), WOODEN, 1, .6, even=.4)
        for h in (.68, .82): n.box((0, .22, h), (long, .03, .11), .010, dye * n.r.uniform(.85, 1.1), WOODEN, 1, .6, even=.4)
        for s in (-1, 1): n.tube([[s * (long / 2 - .2), -.18, 0], [s * (long / 2 - .2), -.16, .43], [s * (long / 2 - .2), .18, .43], [s * (long / 2 - .2), .235, .9]], .018, 6, INK, PAINT, .4); n.tube([[s * (long / 2 - .2), .19, .43], [s * (long / 2 - .2), .26, 0]], .018, 6, INK, PAINT, .4)
        if solid: block(n, -long / 2, long / 2, -.2, .26, .9, .23)
def ladder(n, x, y, z0, z1, wide=.42, dye=OCHRE):
    for s in (-1, 1): n.tube([[x + s * wide / 2, y, z] for z in np.linspace(z0, z1, 5)], .022, 7, dye, PAINT, .4)
    for z in np.arange(z0 + .25, z1 - .1, .29): n.tube([[x - wide / 2, y, z], [x + wide / 2, y, z]], .014, 6, dye, PAINT, .4)
def bicycle(n, x, y, turn=0., dye=OCHRE, basket_=True, roll=.12):
    with at(n, x, y, 0, turn, 1., roll):
        for q in (-.52, .52): hoop(n, (0, q, .34), .34, .018, INK * .5, PAINT, "x", 34); hoop(n, (0, q, .34), .318, .008, FRAME, STEEL, "x", 30, 4, .3); hoop(n, (0, q, .34), .03, .02, IRON, STEEL, "x", 10, 5); [n.tube([[0, q, .34], [0, q + np.cos(a) * .32, .34 + np.sin(a) * .32]], .0028, 3, FRAME, STEEL) for a in np.linspace(0, TAU, 17)[:-1]]
        for a, b in (((0, -.52, .34), (0, -.18, .80)), ((0, -.52, .34), (0, -.05, .30)), ((0, -.05, .30), (0, -.20, .92)), ((0, -.05, .30), (0, .36, .82)), ((0, -.18, .80), (0, .36, .84)), ((0, .52, .34), (0, .34, .98))): n.tube([a, b], .018, 7, dye, PAINT, .25)
        hoop(n, (.05, -.05, .30), .085, .008, IRON, STEEL, "x", 18, 5); n.tube([[.05, -.05, .30], [.07, .05, .17]], .009, 5, IRON, STEEL); n.box((.11, .05, .165), (.09, .05, .02), .006, INK, PAINT, 1); n.tube([[-.05, -.05, .30], [-.07, -.15, .43]], .009, 5, IRON, STEEL); n.box((-.11, -.15, .435), (.09, .05, .02), .006, INK, PAINT, 1)
        n.tube([[-.27, .30, 1.0], [-.1, .35, .99], [0, .34, .98], [.1, .35, .99], [.27, .30, 1.0]], .013, 6, IRON, STEEL); [n.tube([[s * .27, .30, 1.0], [s * .19, .325, .995]], .019, 7, WOOD, WOODEN) for s in (-1, 1)]; n.sheet(lambda u, v: ((v - .5) * (.07 + .09 * u), -.09 - .26 * u, .955 - .035 * (2 * v - 1) ** 2), 10, 8, WOOD * .5, WOODEN); face(n, way=(0, 0, 1)); n.box((0, -.22, .935), (.10, .24, .03), .014, WOOD * .45, WOODEN, 2, .5)
        if basket_: crate(n, (0, .66, .62), (.38, .30, .22), 0, ("leaf", *GREENS[:2]), BAMBOO)
        for q in (-.52, .52): w = np.linspace(.3, 2.9, 14); n.sheet(lambda u, v: ((v - .5) * .055, q + np.cos(mix(.35, 2.8, u)) * .375, .34 + np.sin(mix(.35, 2.8, u)) * .375), 16, 2, dye, PAINT); face(n, (0, q, 3.))


# --- Signs that hang over the doors ------------------------------------------------------------------------------------------------------------------
def signs(n, sort, x=0., y=0., z=0., dye=BLUE):
    """A round board on an iron arm, seen by whoever comes along the street; what hangs on it says what is made there."""
    n.tube([[x, y + .5, z + .62], [x, y - .52, z + .62]], .018, 7, INK, PAINT, .4); n.tube([[x, y + .42, z + .25], [x, y - .1, z + .36], [x, y - .36, z + .61]], .011, 6, INK, PAINT, .4); [n.tube([[x, y + q, z + .62], [x, y + q * .92 - .01, z + .33]], .005, 4, IRON, STEEL) for q in (-.42, -.02)]
    y -= .22; r = .36; n.push((x, y, z), 0, 1., np.pi / 2); n.lathe([(-.022, 0), (-.022, r - .02), (0, r), (.022, r - .02), (.022, 0)], 40, dye, PAINT, rough=.4); [n.lathe([(s * .022, r - .06), (s * .032, r - .05), (s * .032, r - .035), (s * .022, r - .025)], 40, LIME, PAINT, rough=.4) for s in (-1, 1)]; n.pop()
    P = lambda *pts: np.array(pts, float); c = lambda cx, cz, rr, a0=0., a1=TAU, m=22: np.stack([cx + np.cos(np.linspace(a0, a1, m)) * rr, cz + np.sin(np.linspace(a0, a1, m)) * rr], 1)
    line = {"bakery": [c(0, -.02, .19, np.pi, 0), P((-.19, -.02), (-.15, -.10), (.15, -.10), (.19, -.02)), P((-.09, .12), (-.05, .02)), P((0, .15), (.03, .03)), P((.09, .12), (.11, .02))], "tailor": [c(-.09, -.13, .06), c(.09, -.13, .06), P((-.06, -.08), (.09, .20)), P((.06, -.08), (-.09, .20))], "library": [P((0, -.12), (-.10, -.08), (-.21, -.10), (-.21, .10), (-.10, .12), (0, .08), (.10, .12), (.21, .10), (.21, -.10), (.10, -.08), (0, -.12)), P((0, -.12), (0, .08))], "pottery": [P((-.07, .18), (-.05, .12), (-.14, .02), (-.12, -.12), (-.06, -.17), (.06, -.17), (.12, -.12), (.14, .02), (.05, .12), (.07, .18), (-.07, .18)), P((-.135, .0), (.135, .0))], "clinic": [P((-.06, .18), (.06, .18), (.06, .06), (.18, .06), (.18, -.06), (.06, -.06), (.06, -.18), (-.06, -.18), (-.06, -.06), (-.18, -.06), (-.18, .06), (-.06, .06), (-.06, .18))], "barber": [P((-.18, .10), (.18, .10), (.18, .03), (-.18, .03), (-.18, .10))] + [P((q, .03), (q, -.13)) for q in np.linspace(-.17, .17, 8)], "seeds": [P((0, -.18), (0, .02)), c(-.10, .02, .10, -.1, 1.6, 10), P((0, .02), (-.02, .13), (-.14, .17), (-.17, .06), (-.08, .0), (0, .02)), P((0, -.05), (.03, .06), (.15, .10), (.17, -.01), (.08, -.07), (0, -.05))], "canteen": [P((-.13, .08), (.11, .08), (.07, -.10), (-.09, -.10), (-.13, .08)), c(.13, .01, .055, -1.4, 1.5, 12), P((-.17, -.14), (.15, -.14)), P((-.06, .12), (-.03, .16), (-.06, .20)), P((.03, .12), (.06, .16), (.03, .20))], "work": [c(0, 0, .18), c(0, 0, .04)] + [P((np.cos(a) * .04, np.sin(a) * .04), (np.cos(a) * .18, np.sin(a) * .18)) for a in np.linspace(0, TAU, 9)[:-1]], "store": [P((-.16, .05), (-.11, -.14), (.11, -.14), (.16, .05), (-.16, .05)), c(0, .05, .13, 0, np.pi), P((-.14, -.03), (.14, -.03))]}[sort]
    for s in (-1, 1): [n.tube(np.stack([np.full(len(q), x + s * .028), y + s * q[:, 0], z + q[:, 1]], 1), .012, 5, LIME, PAINT, .4) for q in line]


# --- Rooms behind the arches ------------------------------------------------------------------------------------------------------------------------
DEEP_, TALL = 3.0, 3.5     # how far they go in from the inner side of the wall (.4), how high
SORTS = dict(bakery="#e6c48c", tailor="#8fa39a", library="#c78a5a", pottery="#d9b48a", clinic="#e8e2d2", barber="#6f8f9c", seeds="#e2d6b4", canteen="#c9683e", work="#b9a27c", store="#dcb268")


def room(n, w, sort, power=13., dyes=(BLUE, OCHRE, LIME)):
    """A room one can go into: w: how wide its arch is. Its front is at y 0; its floor lies already."""
    g = n.r; a = w / 2 + .35; y0, y1 = .38, .4 + DEEP_ - .45; wall = lin(SORTS[sort]) * .9; tiled = sort in ("canteen", "clinic", "bakery", "barber"); dado = 1.25 if tiled else 0.
    n.sheet(lambda u, v: (mix(-a, a, u), y1 + 0 * u, mix(dado, TALL, v)), 26, 16, wall, PLASTER, rough=.8); face(n, way=(0, -1, 0))
    for s in (-1, 1): n.sheet(lambda u, v: (s * a + 0 * u, mix(y0 - .2, y1, u), mix(dado, TALL, v)), 18, 16, wall, PLASTER, rough=.8); face(n, way=(-s, 0, 0))
    if tiled:
        n.sheet(lambda u, v: (mix(-a, a, u), y1 - .015 + 0 * u, dado * v), 26, 8, CREAM, GLAZED, rough=.15, uv=lambda u, v: (mix(-a, a, u), dado * v)); face(n, way=(0, -1, 0)); n.box((0, y1 - .02, dado + .02), (2 * a, .05, .05), .015, BLUE, PAINT, 2, .3)
        for s in (-1, 1): n.sheet(lambda u, v: (s * (a - .015) + 0 * u, mix(y0 - .2, y1, u), dado * v), 18, 8, CREAM, GLAZED, rough=.15, uv=lambda u, v: (mix(y0, y1, u), dado * v)); face(n, way=(-s, 0, 0)); n.box((s * (a - .02), (y0 + y1) / 2, dado + .02), (.05, y1 - y0, .05), .015, BLUE, PAINT, 2, .3)
    n.sheet(lambda u, v: (mix(-a, a, u), mix(y0 - .2, y1, v), TALL + 0 * u), 22, 14, WOOD * .8, WOODEN); face(n, way=(0, 0, -1))
    for q in np.arange(-a + .28, a, .55): n.box((q, (y0 + y1) / 2, TALL - .09), (.11, y1 - y0 + .3, .15), .02, WOOD * g.uniform(.85, 1.1), WOODEN, 1, .7, even=.5)
    row(n, (-a - .1, y1 + .2), (a + .1, y1 + .2), .3); [row(n, (s * (a + .22), y0), (s * (a + .22), y1), .3) for s in (-1, 1)]
    lamp(n, 0, 1.35, 2.75, power * .55, .5)   # (What the walls throw back into the corners.)
    pend = lambda *some: [(pendant(n, x, y, z, r, TALL - z, 0, c), lamp(n, x, y, z - .12, power * p)) for x, y, z, r, c, p in some]; two = lambda c: pend((-.27 * w, 1.1, 2.4, .21, c, 1.), (.27 * w, 1.1, 2.4, .21, c, 1.)); R = a - .02
    counter = lambda x0, x1, y, dye, top=BAMBOO, d=.55: (n.box(((x0 + x1) / 2, y, .47), (x1 - x0, d, .94), .02, dye, PAINT, 2, .5, even=.3), [n.box(((x0 + x1) / 2 + q, y - d / 2 - .008, .5), ((x1 - x0) / max(1, round((x1 - x0) / .6)) - .09, .02, .66), .008, dye * 1.12, PAINT, 1, .5) for q in ((np.arange(max(1, round((x1 - x0) / .6))) + .5) / max(1, round((x1 - x0) / .6)) - .5) * (x1 - x0)], n.box(((x0 + x1) / 2, y - .02, .965), (x1 - x0 + .10, d + .14, .045), .014, top, WOODEN, 1, .4, even=.085), block(n, x0, x1, y - d / 2, y + d / 2, 1.))
    if sort == "bakery":
        # An oven of its own, its mouth full of embers.
        with at(n, .15, y1 - .05): n.sheet(lambda u, v: (np.cos(u * np.pi) * .95 * np.cos(v * np.pi / 2) ** .7, -np.sin(u * np.pi) * .85 * np.cos(v * np.pi / 2) ** .7, .82 + 1.15 * np.sin(v * np.pi / 2)), 34, 18, LIME * .95, PLASTER, rough=.8); outward(n, (0, 0, 1.)); n.box((0, -.42, .41), (1.95, .92, .82), .05, RED, PRINT, 2, .8, even=.12)
        with at(n, .15, y1 - .86, .90): reveal(n, arched(.56, .16, 20, foot=3), .11, .05, .5, DEEP, PLASTER); n.sheet(lambda u, v: ((u - .5) * .56, .30 + 0 * u, v * .44), 8, 8, INK, GLOW, glow=lambda u, v: (1.0 * np.exp(-v * 2.2), .34 * np.exp(-v * 2.8), .06 * np.exp(-v * 4))); face(n, way=(0, -1, 0)); n.sheet(lambda u, v: ((u - .5) * .56, mix(.0, .32, v), 0 * u), 8, 5, DEEP * .3, CLAY); face(n, way=(0, 0, 1)); [n.ball((g.uniform(-.2, .2), g.uniform(.1, .28), .02), .035, INK, GLOW, 4, glow=np.array([1., .3, .05]) * g.uniform(.6, 3)) for _ in range(12)]; lamp(n, 0, -.12, .15, 6., .1)
        n.box((.15, y1 - .35, 2.6), (.42, .42, 1.8), .04, LIME * .9, PLASTER, 2, .8, even=.3); block(n, -.85, 1.15, y1 - .95, y1, 2.)
        rack(n, -a + .52, y1, .84, (.5, .9, 1.3, 1.7, 2.1), ("loaves",)); block(n, -a, -a + .95, y1 - .35, y1, 2.); counter(-.2, a - .1, .95, BLUE); [loaf(n, -.05 + k * .17, .95 + (k % 2) * .12, .99, 1.1, 1.4 + g.normal(0, .15)) for k in range(5)]; basket(n, 1.05, .93, .99, .20, .14, bun); basket(n, 1.5, .98, .99, .17, .13, bun)
        [sack(n, *q) for q in ((-a + .32, y0 + .55, 0, .95), (-a + .34, y0 + 1.02, 0, .9, .6))]; stop(n, -a + .32, y0 + .8, .42, .6); two(OCHRE); [n.tube([[R - .03, q, 1.0], [R - .05, q + .05, 2.5]], .013, 6, WOOD, WOODEN) for q in (1.6, 1.75)]; n.box((R - .04, 1.62, 2.55), (.02, .22, .32), .008, WOOD, WOODEN, 1)
    elif sort == "tailor":
        for k in range(5):   # rolls of cloth, one over the other
            for j in range(6 - k % 2): c = tint(n, pick(n, BLUE, OCHRE, RED, CREAM, "#5f7a5a", "#7a3a52", "#c98a9a")); n.push((-a + .4 + j * .21 + (k % 2) * .1, y1 - .45, .16 + k * .185), 0, 1.); n.tube([[0, -.42, 0], [0, .38, 0]], .092, 12, c, CLOTH, .9); n.tube([[0, -.47, 0], [0, .42, 0]], .02, 6, WOOD, WOODEN); n.sheet(lambda u, v: (np.cos(u * TAU) * .092 * v, -.42 + 0 * u, np.sin(u * TAU) * .092 * v), 14, 3, lambda u, v: tuple(q * (.6 + .4 * np.sin(v * 30)) for q in c), CLOTH, shut=True); face(n, way=(0, -1, 0)); n.pop()
        block(n, -a, -a + 1.4, y1 - .9, y1, 1.1); rack(n, .75, y1, a * 2 - 2.2, (1.35, 1.8, 2.25), ("cloth",), post=False)
        n.box((.8, 1.35, .82), (1.7, .85, .05), .012, BAMBOO, WOODEN, 1, .5, even=.3); [n.box((.8 + s * .78, 1.35 + t * .36, .40), (.06, .06, .80), .01, BAMBOO * .8, WOODEN, 1) for s in (-1, 1) for t in (-1, 1)]; block(n, -.05, 1.65, .92, 1.78, .9); f = lambda u, v: (.35 + .75 * u, 1.05 + .5 * v, .862 + .008 * np.sin(u * 14 + v * 5)); n.sheet(f, 22, 10, BLUE, CLOTH, rough=.9); face(n, way=(0, 0, 1)); n.sheet(lambda u, v: (.35 + .75 * u, 1.05 - .10 * np.sin(v * 1.5) - .015 * np.sin(u * 25) * v, .852 - .5 * v), 26, 10, BLUE, CLOTH, rough=.9); face(n, way=(0, -1, 0))
        with at(n, 1.35, 1.35, .845): n.box((0, 0, .03), (.38, .17, .06), .02, INK, PAINT, 2, .25); n.box((.14, 0, .15), (.09, .11, .22), .03, INK, PAINT, 2, .25); n.box((-.02, 0, .25), (.36, .09, .08), .03, INK, PAINT, 2, .25); n.tube([[-.17, 0, .22], [-.17, 0, .06]], .008, 5, IRON, STEEL); hoop(n, (.20, 0, .20), .065, .012, OCHRE, PAINT, "x", 18)
        with at(n, -a + .45, 1.0): n.lathe([(.82, 0), (.82, .12), (.9, .155), (1.05, .13), (1.2, .165), (1.38, .19), (1.46, .14), (1.52, .06), (1.60, .05), (1.62, 0)], 22, OCHRE, CLOTH, rough=.9, evened=24, ruffle=lambda u, v: 1 + .22 * np.abs(np.cos(u * TAU))); n.tube([[0, 0, .82], [0, 0, .05]], .02, 7, WOOD, WOODEN); [n.tube([[0, 0, .10], [np.cos(q) * .24, np.sin(q) * .24, .02]], .015, 5, WOOD, WOODEN) for q in (0, 2.1, 4.2)]; n.sheet(lambda u, v: (np.cos(u * TAU) * (.13 + .20 * v + .02 * np.sin(u * TAU * 9) * v), np.sin(u * TAU) * (.13 + .20 * v + .02 * np.sin(u * TAU * 9) * v), .92 - .5 * v), 44, 10, CREAM, CLOTH, shut=True); outward(n, (0, 0, .7)); stop(n, 0, 0, .30, 1.6)
        stool(n, .75, 2.05); two(LIME)
    elif sort == "library":
        rack(n, 0, y1, 2 * a - .06, (.12, .47, .82, 1.17, 1.52, 1.87, 2.22), ("books",), .26); [rack_side(n, s, a, y0 + .55, y1 - .35, (.12, .47, .82, 1.17, 1.52, 1.87), ("books", "books", "books", "boxes")) for s in (-1, 1)]; block(n, -a, a, y1 - .3, y1, 2.4)
        n.lathe([(.68, 0), (.68, .52), (.70, .55), (.73, .55), (.74, .53), (.74, 0)], 36, WOOD, WOODEN, (0, 1.45, 0), .4, evened=20); n.lathe([(0, .30), (.03, .28), (.08, .07), (.66, .06), (.68, .12)], 20, WOOD * .8, WOODEN, (0, 1.45, 0)); stop(n, 0, 1.45, .55, .8); [chair(n, np.sin(q) * .82, 1.45 - np.cos(q) * .82, q + np.pi, d) for q, d in ((-.7, BLUE), (.9, OCHRE), (2.5, BLUE))]
        n.ball((.12, 1.5, .93), .14, lin("#3a6a8a"), PAINT, 12, .3); hoop(n, (.12, 1.5, .93), .165, .008, OCHRE, STEEL, "y", 24, 5); n.lathe([(.74, .08), (.76, .07), (.775, .02), (.78, 0)], 14, OCHRE, STEEL, (.12, 1.5, 0)); n.sheet(lambda u, v: (-.38 + .28 * u, 1.28 + .2 * v, .748 + .025 * np.abs(np.sin(u * TAU))), 12, 3, CREAM, PAINT, rough=.9); face(n, way=(0, 0, 1)); books(n, -.18, .0, 1.72, .742); pend((0, 1.45, 2.15, .30, INK, 2.6),); [lamp(n, q, 1.5, 2.6, 7., .4) for q in (-1., 1.)]
    elif sort == "pottery":
        with at(n, a - .72, y1 - .68): n.lathe([(0, .62), (1.1, .62), (1.45, .52), (1.68, .30), (1.75, .14), (3.4, .13)], 30, RED, PRINT, rough=.85, evened=40); stop(n, 0, 0, .68, 2.)
        with at(n, a - .92, y1 - 1.27, .22, -.35): reveal(n, arched(.44, .26, 20, foot=3), .09, .05, .3, DEEP, PLASTER); n.sheet(lambda u, v: ((u - .5) * .44, .2 + 0 * u, v * .46), 6, 6, INK, GLOW, glow=lambda u, v: (1.3 * np.exp(-v * 1.5), .45 * np.exp(-v * 2), .08 * np.exp(-v * 3))); face(n, way=(0, -1, 0)); lamp(n, 0, -.15, .2, 5., .1)
        rack(n, -.75, y1, 2 * a - 1.7, (.45, .9, 1.35, 1.8, 2.25), (("raw",), ("raw",), ("jars", "bowls"), ("raw", "bowls"), ("jars", "bowls"))); block(n, -a, a - 1.45, y1 - .35, y1, 2.2)
        with at(n, -.35, 1.2): n.lathe([(.0, .30), (.08, .30), (.12, .10), (.62, .09), (.64, .27), (.67, .28), (.68, 0)], 28, WOOD, WOODEN); n.lathe([(.68, .07), (.70, .10), (.78, .14), (.88, .13), (.95, .09), (.99, .10), (.99, .085), (.90, .08)], 26, lin("#a06a48"), PLASTER, rough=.25, evened=22); stop(n, 0, 0, .34, .7)
        stool(n, -.35, 1.82); n.box((-a + .35, 1.05, .37), (.55, .5, .74), .02, WOOD, WOODEN, 1, .7, even=.3); block(n, -a, -a + .63, .8, 1.3, .8); [n.ball((-a + .35 + dx, 1.05 + dy, .80), .08, lin("#a06a48"), PLASTER, 7, .5, k=(1, 1, .75)) for dx, dy in ((-.1, 0), (.1, .06))]; [bowls(n, a - .3 - k * .24, .75, 0, .11 + .01 * k, 6 - k) for k in range(2)]; two(RED)
    elif sort == "clinic":
        rack(n, -a + .75, y1, 1.4, (1.0, 1.4, 1.8, 2.2), ("bottles", "tins", "boxes", "jars"), mat=CREAM); n.box((-a + .75, y1 - .24, .45), (1.42, .44, .9), .02, CREAM, PAINT, 2, .35, even=.3); [n.box((-a + .41 + k * .68, y1 - .47, .5), (.60, .02, .7), .01, LIME, PAINT, 1, .3) for k in range(2)]; [n.box((-a + .62 + k * .26, y1 - .49, .62), (.02, .02, .14), .006, IRON, STEEL, 1) for k in range(2)]; block(n, -a, -a + 1.46, y1 - .5, y1, 2.2)
        with at(n, .85, y1 - .55): n.box((0, 0, .58), (1.75, .68, .12), .05, CREAM, CLOTH, 3, .9, even=.2); n.box((-.68, 0, .69), (.34, .52, .10), .045, CREAM, CLOTH, 3, .9); n.box((.30, -.0, .655), (1.05, .72, .04), .018, lin("#5f9a86"), CLOTH, 2, .9, even=.2); [n.tube([[s * .8, t * .28, 0], [s * .8, t * .28, .53]], .018, 6, FRAME, STEEL) for s in (-1, 1) for t in (-1, 1)]; n.tube([[-.86, -.30, .3], [-.86, -.30, 1.0], [-.86, .30, 1.0], [-.86, .30, .3]], .017, 7, FRAME, STEEL); block(n, -.9, .9, -.36, .36, .75)
        n.tube([[-.25, y1 - .98, 2.62], [a, y1 - .98, 2.62]], .014, 6, IRON, STEEL); n.sheet(lambda u, v: (.05 + .85 * u, y1 - .98 + .045 * np.sin(u * 40), 2.6 - 2.25 * v), 70, 8, lin("#cfe0d6"), CLOTH, rough=.95, sway=lambda u, v: v * .15); face(n, way=(0, -1, 0)); n.sheet(lambda u, v: (.05 + .85 * u, y1 - .97 + .045 * np.sin(u * 40), 2.6 - 2.25 * v), 70, 8, lin("#cfe0d6"), CLOTH, rough=.95, sway=lambda u, v: v * .15); face(n, way=(0, 1, 0))
        counter(-a + .1, -.1, .95, lin("#5f9a86"), CREAM); [bottle(n, -a + .4 + k * .1, .95, .99) for k in range(4)]; bowls(n, -.45, .9, .99, .10, 2, CREAM); pend((-.27 * w, 1.1, 2.4, .22, CREAM, 1.), (.27 * w, 1.2, 2.5, .22, CREAM, 1.2))
    elif sort == "barber":
        n.box((0, y1 - .03, 1.75), (2 * a - .5, .03, .85), .01, FRAME * .8, STEEL, 1, .42); [n.box((0, y1 - .04, 1.75 + s * .45), (2 * a - .4, .05, .05), .015, OCHRE, PAINT, 1, .3) for s in (-1, 1)]; [n.box((s * (a - .22), y1 - .04, 1.75), (.05, .05, .95), .015, OCHRE, PAINT, 1, .3) for s in (-1, 1)]
        n.box((0, y1 - .20, .98), (2 * a - .3, .38, .05), .014, CREAM, PAINT, 2, .25, even=.3); shelf_of(n, -a + .3, a - .3, y1 - .16, 1.005, "bottles", "jars", "tins", "bowls"); block(n, -a, a, y1 - .4, y1, 1.)
        for x in (-.75, .75):
            with at(n, x, y1 - 1.0): n.lathe([(0, .30), (.03, .29), (.06, .07), (.42, .06), (.44, .20)], 24, FRAME, STEEL, rough=.2); n.box((0, 0, .50), (.52, .50, .12), .05, lin("#8a2f26"), PAINT, 3, .35); n.box((0, -.26, .85), (.50, .10, .62), .045, lin("#8a2f26"), PAINT, 3, .35); n.box((0, -.28, 1.24), (.26, .08, .16), .04, lin("#8a2f26"), PAINT, 3, .35); [(n.box((s * .30, .0, .70), (.07, .40, .05), .02, INK, PAINT, 2, .3), n.tube([[s * .30, -.18, .70], [s * .27, -.18, .5]], .016, 6, FRAME, STEEL)) for s in (-1, 1)]; n.box((0, .40, .2), (.34, .16, .03), .01, FRAME, STEEL, 1); stop(n, 0, -.05, .38, 1.2)
        bench(n, -a + .32, 1.0, 1.0, RIGHT, WOOD); [n.box((R - .03, .95, 1.55 + k * .5), (.03, .36, .42), .01, OCHRE, PAINT, 1) for k in range(2)]; [n.box((R - .05, .95, 1.55 + k * .5), (.02, .30, .36), .005, c, PAINT, 1, .8) for k, c in enumerate((CREAM, PALE))]; two(BLUE)
    elif sort == "seeds":
        pink = np.array([1., .72, .86]) * 5
        for q in (-1, 1): rack(n, q * a * .5, y1, a - .06, (.40, 1.0, 1.6, 2.2), ("plant",), .36, mat=CREAM); [n.box((q * a * .5, y1 - .2, z), (a - .3, .05, .025), .008, CREAM, GLOW, 1, glow=pink) for z in (.93, 1.53, 2.13)]
        [lamp(n, q, y1 - .5, 1.5, 9., .3) for q in (-1, 1)]; block(n, -a, a, y1 - .4, y1, 2.4); counter(-.6, a - .1, .95, LIME); [pot(n, -.35 + k * .36, .97, .99, .11, .17, plant=("broad", "herb", "bush")[k % 3]) for k in range(6)]
        n.box((-a + .24, 1.3, .8), (.40, 1.2, 1.6), .02, WOOD, WOODEN, 1, .7, even=.4); [(n.box((-a + .45, .82 + j * .24, .18 + i * .20), (.02, .21, .17), .006, WOOD * g.uniform(.95, 1.3), WOODEN, 1), n.ball((-a + .47, .82 + j * .24, .18 + i * .20), .014, OCHRE, STEEL, 5), n.box((-a + .463, .82 + j * .24, .225 + i * .20), (.004, .08, .035), .001, CREAM, PAINT, 1)) for i in range(7) for j in range(5)]; block(n, -a, -a + .46, .7, 1.9, 1.7); two(OCHRE)
    elif sort == "canteen":
        rack(n, -a * .45, y1, a * 1.0, (1.42, 1.85, 2.28), ("bowls", "bottles", "jars", "bowls"), post=False); n.box((-a * .45, y1 - .3, .46), (a * 1.05, .56, .92), .02, RED, PAINT, 2, .5, even=.3); n.box((-a * .45, y1 - .3, .94), (a * 1.08, .6, .04), .012, FRAME, STEEL, 1, .3, even=.3); block(n, -a, .15, y1 - .6, y1, 1.)
        for x, r, c in ((-a * .78, .15, "#b06a3a"), (-a * .42, .18, "#c8ccd0"), (-a * .08, .13, "#b06a3a")): n.lathe([(0, 0), (0, r), (.02, r * 1.02), (.21, r * 1.02), (.215, r * 1.07), (.225, r * 1.07), (.23, r * .8), (.255, r * .3), (.27, .02), (.30, .02), (.30, 0)], 26, lin(c), GOLD if c[1] == "b" else STEEL, (x, y1 - .3, .96), .25); [n.tube([[x + s * r, y1 - .3, 1.12], [x + s * (r + .06), y1 - .3, 1.13], [x + s * r, y1 - .3, 1.15]], .010, 5, IRON, STEEL) for s in (-1, 1)]
        counter(-a + .1, a - .75, 1.0, lin("#9a3f24"), CREAM); [cup(n, -a + .45 + k * .13, .9, .99) for k in range(6)]; teapot(n, .15, 1.05, .99, OCHRE); basket(n, .55, 1.0, .99, .16, .12, bun); bowls(n, -.35, 1.08, .99, .10, 5)
        n.box((a - .45, y1 - .035, 1.7), (.75, .03, 1.0), .008, INK * .35, PAINT, 1, .8); n.box((a - .45, y1 - .03, 1.7), (.83, .02, 1.08), .01, WOOD, WOODEN, 1); [n.tube([[a - .72, y1 - .055, 2.05 - k * .12], [a - .72 + g.uniform(.25, .5), y1 - .055, 2.05 - k * .12]], .007, 4, CREAM, PAINT, .9) for k in range(7)]; two(OCHRE); [n.tube([[-a * .9 + k * .16, y1 - .2, 2.72], [-a * .9 + k * .16, y1 - .2, 2.66]], .004, 4, IRON, STEEL) for k in range(6)]
    elif sort == "work":
        n.box((-.3, y1 - .42, .84), (2 * a - 1.1, .72, .08), .015, WOOD, WOODEN, 2, .6, even=.3); [n.box((-.3 + s * (a - .75), y1 - .42 + t * .28, .40), (.09, .09, .80), .01, WOOD * .8, WOODEN, 1) for s in (-1, 1) for t in (-1, 1)]; n.box((-.3, y1 - .42, .25), (2 * a - 1.3, .6, .03), .008, WOOD * .8, WOODEN, 1); block(n, -a + .2, a - .85, y1 - .8, y1, .9); shelf_of(n, -a + .4, a - 1., y1 - .4, .27, "boxes", "tins", "boxes")
        n.box((-.3, y1 - .025, 1.75), (2 * a - 1.2, .03, 1.15), .01, lin("#7f9bb8"), PAINT, 1, .6, even=.4)
        for k in range(12): x = -a + .55 + k * (2 * a - 1.7) / 11; l = g.uniform(.22, .5); kind = k % 4; n.tube([[x, y1 - .06, 2.2], [x, y1 - .06, 2.2 - l]], .013, 6, pick(n, WOOD, OCHRE, IRON), WOODEN if kind == 0 else PAINT, .5); n.box((x, y1 - .065, 2.2 - l), ((.12, .03, .05), (.035, .02, .12), (.05, .02, .05), (.09, .03, .07))[kind], .006, IRON, STEEL, 1, .35); n.tube([[x - .02, y1 - .04, 2.21], [x + .02, y1 - .08, 2.21]], .004, 4, IRON, STEEL)
        with at(n, -.55, y1 - .45, .88): n.box((0, 0, .05), (.16, .3, .09), .015, IRON, STEEL, 1, .5); n.box((0, -.13, .14), (.18, .05, .12), .012, IRON, STEEL, 1, .5); n.box((0, -.03, .14), (.18, .05, .12), .012, IRON, STEEL, 1, .5); n.tube([[-.10, -.24, .10], [.10, -.24, .10]], .008, 5, IRON, STEEL)
        with at(n, .45, 1.05, .30, .4): bicycle(n, 0, 0, RIGHT, RED, False, 0.)
        for s in (-1, 1): n.tube([[.45 - .1, 1.05, 1.35], [.45 - .1 + s * .3, 1.05 + .25 * s, 0]], .018, 6, OCHRE, PAINT)
        block(n, -.35, 1.25, .85, 1.25, 1.2); [hoop(n, (R - .06 - .05 * k, .9 + .1 * k, 1.75), .33, .018, INK * .5, PAINT, "x", 30) for k in range(3)]; n.tube([[R, .9, 2.05], [R - .25, .95, 2.05]], .012, 5, IRON, STEEL); n.box((a - .32, y1 - .3, .5), (.55, .45, 1.0), .02, RED, PAINT, 1, .35, even=.3); [n.box((a - .32, y1 - .535, .18 + k * .2), (.48, .02, .17), .006, RED * 1.15, PAINT, 1, .35) for k in range(5)]; [n.box((a - .32, y1 - .555, .22 + k * .2), (.2, .02, .015), .004, FRAME, STEEL, 1) for k in range(5)]; block(n, a - .6, a, y1 - .53, y1, 1.); coil(n, -a + .35, .75, 0, .2, 6); two(BLUE)
    else:   # a store
        rack(n, 0, y1, 2 * a - .06, (.30, .72, 1.14, 1.56, 1.98, 2.4), (("boxes", "basket"), ("tins", "jars", "cloth"), ("jars", "bottles", "tins"), ("bowls", "jars", "cloth"), ("bottles", "tins", "boxes"), ("boxes", "basket", "cloth"))); block(n, -a, a, y1 - .35, y1, 2.5); rack_side(n, 1, a, 1.5, y1 - .35, (.35, .8, 1.25, 1.7, 2.15), ("jars", "tins", "boxes", "bottles")); counter(-.3, a - .1, .95, BLUE)
        with at(n, .3, .95, .99): n.box((0, 0, .02), (.26, .20, .04), .012, INK, PAINT, 1, .3); n.tube([[0, 0, .04], [0, 0, .30]], .010, 6, OCHRE, STEEL); n.tube([[-.18, 0, .27], [.18, 0, .30]], .007, 5, OCHRE, STEEL); [(n.lathe([(0, .02), (.012, .07), (.02, .085), (.012, .075), (.006, 0)], 16, OCHRE, GOLD, (s * .18, 0, .10 + .015 * s)), [n.tube([[s * .18, 0, .285 + .015 * s], [s * .18 + np.cos(q) * .07, np.sin(q) * .07, .12 + .015 * s]], .002, 3, IRON, STEEL) for q in (0, 2.1, 4.2)]) for s in (-1, 1)]
        jar(n, .75, .95, .99, .08, .22, LIME); jar(n, .95, .9, .99, .08, .22, OCHRE); jar(n, 1.15, .96, .99, .08, .22, RED); [sack(n, *q) for q in ((-a + .32, .75, 0, 1.), (-a + .34, 1.25, 0, .95, .8), (-a + .8, .95, 0, .8, .3))]; stop(n, -a + .4, 1., .5, .6); [basket(n, -a + .3 + 0 * k, 1.75 + k * .4, 0, .2, .22, pick(n, fruit("#8a5a34", "#a8743e"), fruit("#d8361f", "#e2502a"))) for k in range(2)]; stop(n, -a + .3, 1.95, .35, .4); two(OCHRE)


def rack_side(n, s, a, y0, y1, rows, what):
    """Shelves along a side wall."""
    with at(n, s * a, (y0 + y1) / 2, 0, -s * RIGHT): rack(n, 0, 0, y1 - y0, rows, what, .24); block(n, -(y1 - y0) / 2, (y1 - y0) / 2, -.26, 0, 2.)
