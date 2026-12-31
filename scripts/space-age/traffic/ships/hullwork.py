"""What the ships of every people's traffic are put together from: a body told by its sections, shut with plates, and rows of windows, rails and fins on it. The plates themselves are those of scripts/space-age/ship-looks/build.py.
A ship is a function that makes it; `ship(...)` makes it twice, as it is from close by and from far off, and writes its file."""
import math, os, sys, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../ship-looks")); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as b, cruiser as c, pack
from build import at, twice, works, patch, glow, flat, block, armoured, loft, pipe, clad, turned, hoop, pieces, part_of, emit, pane, unit
from scipy.interpolate import CubicSpline, PchipInterpolator
pack.hook(b)
ENGINE = dict(b.MATS)

def oval(w, up, down, power=2.0, n=13):
    """The right half of a section: `w` its half width, `up` and `down` how high and low it goes; power 2 a circle, more is squarer, less is keener."""
    out = []
    for a in np.linspace(0, math.pi, n): s, k = math.sin(a), math.cos(a); out.append((w * abs(s) ** (2 / power), (up if k > 0 else down) * abs(k) ** (2 / power) * (1 if k > 0 else 1)))
    return [(x, z if i <= n // 2 else -abs(z)) for i, (x, z) in enumerate(out)]
class Body:
    """`rows`: [(y, [(x, z)], (how far to the side, how high))], from behind to ahead: points of its right half from the middle of its back to the middle of its belly. `soft`: it runs smoothly from one to the next."""
    def __init__(self, rows, soft=True, whole=False):
        rows = sorted(rows, key=lambda r: r[0]); self.ys = np.array([r[0] for r in rows], float); pts = np.array([r[1] for r in rows], float); self.n = pts.shape[1]; self.lo, self.hi = self.ys[0], self.ys[-1]
        if len(rows) > 2 and soft: self.f = PchipInterpolator(self.ys, pts)
        else: self.f = lambda y: np.stack([[np.interp(y, self.ys, pts[:, k, a]) for a in (0, 1)] for k in range(self.n)])
    def at(self, y, s, k=1.0):
        """At `y`, `s` of its half way round (0 the back, 1 the belly)."""
        p = self.f(min(max(y, self.lo), self.hi)); s = min(max(s, 0), .999999) * (self.n - 1); j = int(s); q = p[j] + (p[j + 1] - p[j]) * (s - j); return np.array([q[0] * k, y, q[1] * k])
    def out(self, y, s, e=.02): return unit(np.cross(self.at(y, min(s + e, .999)) - self.at(y, max(s - e, .001)), self.at(y + e, s) - self.at(y - e, s)))
    def side(self, y0, y1, s0, s1, up=0.0): return lambda u, v: self.at(y0 + (y1 - y0) * v, s0 + (s1 - s0) * u) + (self.out(y0 + (y1 - y0) * v, s0 + (s1 - s0) * u) * up if up else 0)
    def core(self, mat="black", k=.975, ends=True):
        ys = np.linspace(self.lo, self.hi, 5 if b.FAR else 14); half = [np.linspace(0, 1, 7 if b.FAR else 15)][0]; loft([[tuple(self.at(y, s, k)) for s in half[::-1]] + [tuple(self.at(y, s, k) * (-1, 1, 1)) for s in half[1:-1]] for y in ys], mat, soft=30)
    def skin(self, y0, y1, s0, s1, mats, rows=2, cols=4, **more):
        """Plates over a part of it. Made on the right: `twice` has the left."""
        if b.FAR:
            for i in range(max(1, rows // 2)):
                for j in range(max(1, cols // 3)): R, C = max(1, rows // 2), max(1, cols // 3); patch(self.side(y0 + (y1 - y0) * j / C, y0 + (y1 - y0) * (j + 1) / C, s0 + (s1 - s0) * i / R, s0 + (s1 - s0) * (i + 1) / R), mats if isinstance(mats, str) else mats[0], more.get("th", .05), tone=1)
            return
        clad(self.side(y0, y1, s0, s1), mats, rows, cols, **{"base": None, "nu": 3, "nv": 3, **more})
    def panes(self, y0, y1, s, n, w=.5, h=.02, mat="warm", up=.12, frame="deep", dark=.18):
        """A row of windows along it, each in its frame; some of them dark."""
        for i in range(n if not b.FAR else max(1, n // 4)):
            many = n if not b.FAR else max(1, n // 4); y = y0 + (y1 - y0) * (i + .5) / many; l = (y1 - y0) / many * w / 2; P = self.side(y - l, y + l, s - h, s + h, up)
            if not b.FAR: patch(self.side(y - l * 1.25, y + l * 1.25, s - h * 1.5, s + h * 1.5, up - .05), frame, .03, .02, 0)
            pane(P, "black" if b.dice.random() < dark and not b.FAR else mat, .03)
    def rail(self, y0, y1, s, r=.1, mat="steel", up=.08, sides=6):
        n = 4 if b.FAR else max(4, round(abs(y1 - y0) / .8)); pipe([self.at(y, s) + self.out(y, s) * up for y in np.linspace(y0, y1, n)], max(r, .2) if b.FAR else r, mat, 4 if b.FAR else sides)
    def belt(self, y, w=.3, up=.1, mat="steel", s0=0, s1=1, n=14):
        """A band round it."""
        n = 6 if b.FAR else n; [patch(self.side(y - w / 2, y + w / 2, s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n), mat, up, .03, 0, 3 if not b.FAR else 2, 2, tone=1) for i in range(n)]
def fin(root0, root1, tip0, tip1, th=.3, mats=("white",), rows=3, cols=3, edge=None, **more):
    """A thin wing between two lines: its foot from root0 (behind) to root1 (ahead), its end from tip0 to tip1. Plates on both sides, and a rim along its edges."""
    r0, r1, t0, t1 = (np.asarray(q, float) for q in (root0, root1, tip0, tip1)); n = unit(np.cross(t0 - r0, r1 - r0)) * th / 2
    for s in (1, -1): q = [p + n * s * k for p, k in ((r0, 1), (t0, .4), (t1, .4), (r1, 1))]; P = flat(*q) if s > 0 else flat(q[0], q[3], q[2], q[1]); patch(P, mats[0], .04, tone=1) if b.FAR else clad(P, mats, rows if s > 0 else cols, cols if s > 0 else rows, base="black", **more)
    if edge: [pipe([p, (p + q) / 2, q], max(.2, th * .4) if b.FAR else th * .36, edge, 4 if b.FAR else 6) for p, q in ((r1, t1), (t1, t0), (t0, r0))]
def sail(P, th, mats, rows=3, cols=6, edge=None, r=.1, nu=3, nv=3):
    """A bent sheet P(u, v) with plates on both its sides."""
    e = 1e-3; n_ = lambda u, v: unit(np.cross(np.subtract(P(min(1, u + e), v), P(max(0, u - e), v)), np.subtract(P(u, min(1, v + e)), P(u, max(0, v - e))))); A, B = (lambda u, v: np.asarray(P(u, v), float) + n_(u, v) * th / 2), (lambda u, v: np.asarray(P(1 - u, v), float) - n_(1 - u, v) * th / 2)
    for Q in (A, B): [patch(part_of(Q, i / 2, (i + 1) / 2, j / 3, (j + 1) / 3), mats[0], .03, tone=1) for i in range(2) for j in range(3)] if b.FAR else clad(Q, mats, rows, cols, base="black", nu=nu, nv=nv)
    if edge:
        for f in (lambda t: P(0, t), lambda t: P(t, 1), lambda t: P(1, 1 - t), lambda t: P(1 - t, 0)): pipe([f(t) for t in np.linspace(0, 1, 5 if b.FAR else 12)], max(.2, r) if b.FAR else r, edge, 4 if b.FAR else 6)
def lamp(x, y, z, r, mat="warm", cage="steel", h=1.0):
    """A lantern: a light in a cage."""
    with at(x, y, z, tilt=90):
        turned([(r * .8, -h * r), (r * .9, h * r)], mat, sides=10 if not b.FAR else 6)
        if b.FAR: return
        for q in (-h * r, h * r): turned([(.02, q - .2 * r), (r * .8, q - .2 * r), (r * 1.15, q), (r * .8, q + .2 * r), (.02, q + .2 * r)], cage, sides=12)
        [block(math.sin(a) * r, 0, math.cos(a) * r, r * .16, 2 * h * r, r * .16, cage, .01) for a in np.radians(np.arange(0, 360, 60))]
def fires(rows): return [(s * x, y, z, r) for x, y, z, r in rows for s in ((-1, 1) if x else (1,))]

def ship(key, make, metres, long, out, fire=(1, .5, .14), engines=(), cast=(1, .42, .1), reach=None, seed=7, **more):
    """`make()` makes it, `long` lengths of its own long; it is `metres` long in truth. `engines`: [(x, y, z, r)] in its own lengths."""
    U = metres / long; b.made.clear(); b.lamps.clear(); b.stack[:] = [np.diag([U, U, U, 1.0])]
    for far in (False, True): b.FAR = far; b.dice = np.random.default_rng(seed); make()
    b.FAR = False; ys = np.concatenate([m[0] for m in b.made]) / pack.METRES; half = [round(float(max(abs(ys[:, k].min()), abs(ys[:, k].max()))), 2) for k in (0, 2, 1)]; faces = {p: sum(len(m[2]) for m in b.made if m[4] == p) for p in ("rest", "far")}
    k = U / pack.METRES; table = {"long": metres / pack.METRES, "soot": [99, 100], "glow": 0, "bare": True, "forged": True, "cast": list(cast), "engines": [{"at": [round(x * k, 4), round(z * k, 4), round(-y * k, 4)], "r": round(r * k, 4), "long": 1.6, "tint": list(fire)} for x, y, z, r in fires(engines)], "lamps": [], **more}
    b.lamps.clear(); print(key, "half", half, faces); b.save(key, out, table, "quick" in sys.argv, reach or max(1.2, metres * .06), True)
