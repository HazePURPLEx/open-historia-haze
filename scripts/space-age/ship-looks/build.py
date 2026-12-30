"""A ship built plate by plate, for the ones seen from close by: no scan and no picture on it, so nothing of it blurs however near one comes.
Metres: x to the right, y ahead, z up. Every plate has its own thickness, a gap round it and an edge that catches the light. `save(key, out, table)` writes the file src/Game/Space/fly/found.js reads."""
import json, math, numpy as np, mapbox_earcut, numba
from contextlib import contextmanager
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator, RBFInterpolator
from shapely.geometry import LineString, Polygon
from shapely.ops import split

METRES = 6.4  # of src/runtime/space/shipSizes.js
MATS, made, lamps, stack = {}, [], [], [np.eye(4)]  # MATS: name -> (colour as on a screen, rough, how much of a metal, light of its own, how much one plate differs from the next)
dice = np.random.default_rng(7)
RIM, HEART, HAZE = [.10, .45, 1.0], [.80, .96, 1.0], [.05, .22, .55]  # its light: at the edge of it, in the middle, and as a haze in the air before it
PALE = 0.0  # how open a pale plate lies at the least, where another one covers a corner of it: else its shade is drawn over the whole of it like a smudge
SHINES = .6  # how bright a light of a warm colour must be to fall on the plates round it
FAR = False  # while it is on, what is made is the ship as it is seen from far off: its large forms, without edges, gaps and small things
STEP, SWEEP, ROUND, SEAM, SMALL = 0.55, 0.22, 8, 0.004, 0.7  # how finely armour bends, how finely its outline runs, how many sides a cable has, half a hair-thin seam, and how long one of its works is
EDGE, GAP = 0.35, 0.45  # how much of an edge is taken off and how wide a gap stands, of what is written: a hair of light, a centimetre or two of dark

@contextmanager
def at(x=0, y=0, z=0, turn=0, tilt=0, roll=0):
    """`turn` round z, `tilt` round x, `roll` round y, in degrees."""
    c = lambda a: (math.cos(math.radians(a)), math.sin(math.radians(a))); (a, b), (d, e), (f, g) = c(turn), c(tilt), c(roll)
    m = np.eye(4); m[:3, :3] = np.array([[a, -b, 0], [b, a, 0], [0, 0, 1]]) @ np.array([[f, 0, g], [0, 1, 0], [-g, 0, f]]) @ np.array([[1, 0, 0], [0, d, -e], [0, e, d]]); m[:3, 3] = x, y, z; stack.append(stack[-1] @ m); yield; stack.pop()
@contextmanager
def twice():
    """What is made in here is there on the left as well."""
    first, lit = len(made), len(lamps); yield
    for v, n, t, l, part in made[first:]: made.append((v * (-1, 1, 1), n * (-1, 1, 1), t[:, ::-1], l, part))
    for (x, y, z), *rest in lamps[lit:]: lamps.append(((-x, y, z), *rest))

@numba.njit(cache=True)
def _soft(corner, face, normal, points, limit):
    n = len(corner); start = np.zeros(points + 1, np.int64); out = np.empty((n, 3))
    for c in corner: start[c + 1] += 1
    for i in range(points): start[i + 1] += start[i]
    fill = start.copy(); row = np.empty(n, np.int64)
    for i in range(n): row[fill[corner[i]]] = i; fill[corner[i]] += 1
    long = np.sqrt((normal ** 2).sum(1)) + 1e-12
    for i in range(n):
        s = np.zeros(3); a = normal[face[i]]
        for k in range(start[corner[i]], start[corner[i] + 1]):
            b = normal[face[row[k]]]
            if (a * b).sum() > limit * long[face[i]] * long[face[row[k]]]: s += b
        out[i] = s / (np.sqrt((s ** 2).sum()) + 1e-12)
    return out
ROLES = {}  # which of its materials take the colours of a design: 1 its first, 2 its second
def _whole(look): return np.pad(look, ((0, 0), (0, 7 - look.shape[1])))
def piece(first, kind, lit=None):
    """All that was made since `first`, and every lamp since `lit`, is a piece of its own: 1 a gun, 2 an engine, so that a design can have others there."""
    for n in range(len(lamps) if lit is None else lit, len(lamps)): lamps[n] = (*lamps[n][:3], kind)
    for n in range(first, len(made)): v, m, t, look, part = made[n]; made[n] = (v, m, t, _whole(look) + (0, 0, 0, 0, 0, 0, 4 * kind), part)
def emit(points, faces, mat, soft=52, tone=None, part="rest"):
    """A solid out of flat faces. Faces that meet at less than `soft` degrees run into each other, the larger one winning: so a narrow edge looks rounded and the plate stays flat."""
    part = "far" if FAR else part; v = np.asarray(points, float); m = stack[-1]; v = v @ m[:3, :3].T + m[:3, 3]; tris, which, normals = [], [], []
    for f in faces:
        f = list(f); q = v[f]; n = np.cross(q, np.roll(q, -1, 0)).sum(0) / 2
        if n @ n < 1e-14: continue
        tris += [(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)]; which += [len(normals)] * (len(f) - 2) * 3; normals.append(n)
    if not tris: return
    t = np.array(tris); _, at_ = np.unique(np.round(v, 5), axis=0, return_inverse=True); at_ = at_.ravel(); corner = at_[t.ravel()]; n = _soft(corner, np.array(which), np.array(normals), len(v), math.cos(math.radians(soft)))
    key = np.concatenate([corner[:, None], np.round(n * 60).astype(int)], 1); _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); c, rough, metal, light, vary = MATS[mat]; k = 1 + (dice.random() * 2 - 1) * vary if tone is None else tone
    look = np.array([*(np.clip(np.array(c) * k, 0, 1)), np.clip(rough + (dice.random() - 0.5) * vary, 0, 1), metal, light, ROLES.get(mat, 0)]); made.append((v[t.ravel()][first], n[first], back.reshape(-1, 3), np.tile(look, (len(first), 1)), part))

unit = lambda a: a / (np.linalg.norm(a) + 1e-12)
def patch(P, mat, th=0.05, ch=0.018, gap=0.02, nu=2, nv=2, deep=0.05, lift=0.0, **more):
    """One plate on any surface P(u, v), u and v from 0 to 1: a gap round it, an edge taken off, its side going down."""
    e = 1e-3; mid = lambda u, v: np.asarray(P(u, v), float); lu = np.linalg.norm(mid(1, .5) - mid(0, .5)) + 1e-9; lv = np.linalg.norm(mid(.5, 1) - mid(.5, 0)) + 1e-9; ch = min(ch * EDGE, lu * 0.2, lv * 0.2, max(th, 0.004) * 0.9); gap = gap * GAP if gap < .1 else gap
    if lu < gap * 3 or lv < gap * 3: return
    if FAR:
        if lu * lv > .3: q = [mid(*c) for c in ((0, 0), (1, 0), (1, 1), (0, 1))]; n = unit(np.cross(q[1] - q[0], q[3] - q[0]) + np.cross(q[2] - q[1], q[0] - q[1])); emit([c + n * (lift + th) for c in q], [(0, 1, 2, 3)], mat, **more)
        return
    def normal(u, v): a, b, c, d = np.clip([u + e, u - e, v + e, v - e], 0, 1); n = np.cross(mid(a, v) - mid(b, v), mid(u, c) - mid(u, d)); return unit(n) if n @ n > 1e-18 else unit(np.cross(mid(.6, .5) - mid(.4, .5), mid(.5, .6) - mid(.5, .4)))
    def ring(inset, up):
        a, b = inset / lu, inset / lv; us, vs = np.linspace(a, 1 - a, nu), np.linspace(b, 1 - b, nv); path = [(u, vs[0]) for u in us[:-1]] + [(us[-1], v) for v in vs[:-1]] + [(u, vs[-1]) for u in us[:0:-1]] + [(us[0], v) for v in vs[:0:-1]]; return [mid(u, v) + normal(u, v) * up for u, v in path]
    k = 2 * (nu - 1) + 2 * (nv - 1); V = ring(gap / 2, lift - deep) + ring(gap / 2, lift + th - ch) + ring(gap / 2 + ch, lift + th); F = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(2) for i in range(k)]
    if nu == nv == 2: F.append((2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 3))
    else:
        i0 = gap / 2 + ch; us, vs = np.linspace(i0 / lu, 1 - i0 / lu, nu), np.linspace(i0 / lv, 1 - i0 / lv, nv); s = len(V); V += [mid(u, v) + normal(u, v) * (lift + th) for u in us for v in vs]; F += [(s + i * nv + j, s + (i + 1) * nv + j, s + (i + 1) * nv + j + 1, s + i * nv + j + 1) for i in range(nu - 1) for j in range(nv - 1)]
    emit(V, F, mat, **more)
def glow(P, much=1.0, up=0.0, halo=True, k=(6, 5)):
    """Light from inside: white hot in the middle, deep in colour at its rim, and a haze of it in the air before it."""
    p_ = lambda *a: np.asarray(P(*a), float); lu, lv = np.linalg.norm(p_(1, 0) - p_(0, 0)), np.linalg.norm(p_(0, 1) - p_(0, 0)); s = min(lu, lv) / 2; row = lambda l: np.array([0, .5 * s / l, s / l, 1 - s / l, 1 - .5 * s / l, 1]) if s / l < .499 else np.array([0, .25, .5, .5, .75, 1])
    if FAR: pane(P, "blaze", up + .02) if lu * lv > .1 else None; return
    us, vs = row(lu), row(lv); k = (6, 6); q = np.array([[P(u, v) for v in vs] for u in us], float); n = unit(np.cross(p_(1, .5) - p_(0, .5), p_(.5, 1) - p_(.5, 0))); m = stack[-1]; v = (q.reshape(-1, 3) + n * up) @ m[:3, :3].T + m[:3, 3]
    e = np.array([[min(1, min(u, 1 - u) * lu / s, min(w, 1 - w) * lv / s) for w in vs] for u in us]).ravel()[:, None]; look = np.concatenate([np.array(RIM) * (1 - e) + np.array(HEART) * e, np.tile([.5, 0], (len(v), 1)), (.22 + .78 * e) * much], 1)
    t = [(i * k[1] + j, (i + 1) * k[1] + j, (i + 1) * k[1] + j + 1) for i in range(k[0] - 1) for j in range(k[1] - 1)]; t += [(a, c + 0, c - k[1]) for a, _, c in t]; made.append((v, np.tile(n @ m[:3, :3].T, (len(v), 1)), np.array(t), look, "rest"))
    if halo:
        for i in range(max(1, round(max(lu, lv) / max(.5, 2.2 * s * 2)))): w = (i + .5) / max(1, round(max(lu, lv) / max(.5, 2.2 * s * 2))); at_ = (np.asarray(P(w, .5) if lu > lv else P(.5, w)) + n * (up + s * .6)) @ m[:3, :3].T + m[:3, 3]; lamps.append((tuple(at_), max(.18, s * 5.5), tuple(np.array(HAZE) * much)))
def pane(P, mat, up=.03):
    """One lit window: a flat piece of light."""
    q = np.array([P(*c) for c in ((0, 0), (1, 0), (1, 1), (0, 1))], float); emit(q + unit(np.cross(q[1] - q[0], q[3] - q[0])) * up, [(0, 1, 2, 3)], mat)
def flat(a, b, c, d): a, b, c, d = (np.asarray(q, float) for q in (a, b, c, d)); return lambda u, v: (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v
def part_of(P, u0, u1, v0, v1): return lambda u, v: P(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v)
def parted(n, uneven=0.35): w = 1 + (dice.random(n) * 2 - 1) * uneven; return np.concatenate([[0], np.cumsum(w) / w.sum()])
def clad(P, mats, rows=2, cols=3, th=0.05, ch=0.016, gap=0.022, steps=0.03, base="black", nu=2, nv=2, bare=0.0, uneven=0.35, **more):
    """A surface shut with plates, `rows` along u and about `cols` along v in each; `mats` one name or several to draw from. `bare`: how many are left out, where one sees in."""
    mats = [mats] if isinstance(mats, str) else mats
    if base: patch(P, base, 0, 0, 0, max(2, rows + 1) if nu > 2 else 2, max(2, cols + 1) if nv > 2 else 2, 0.01)
    r = parted(rows, uneven)
    for i in range(rows):
        k = max(1, cols + int(dice.integers(-1, 2))) if cols > 2 else cols; c = parted(k, uneven)
        for j in range(k):
            if dice.random() < bare: continue
            patch(part_of(P, r[i], r[i + 1], c[j], c[j + 1]), mats[int(dice.integers(len(mats)))], th + dice.random() * steps, ch, gap, nu, nv, **more)

def flush(shape):
    """`shape`'s outline and holes, each the way round a face goes."""
    out = np.array(shape.exterior.coords[:-1]); out = out if shape.exterior.is_ccw else out[::-1]; return out, [(lambda q, c: q[::-1] if c else q)(np.array(h.coords[:-1]), h.is_ccw) for h in shape.interiors]
def pushed(ring, by):
    """Every corner of it moved inwards, on the side its face lies."""
    e = np.roll(ring, -1, 0) - ring; e /= np.linalg.norm(e, axis=1)[:, None] + 1e-12; n = np.stack([-e[:, 1], e[:, 0]], 1); p = np.roll(n, 1, 0); return ring + (n + p) / np.maximum(1 + (n * p).sum(1), 0.4)[:, None] * by
def sheet(shape, top, low, mat, ch=0.02, bottom=True, **more):
    """A plate of any outline seen from above, with holes: `top(x, y)` and `low(x, y)` say how high it lies."""
    for one in getattr(shape, "geoms", [shape]):
        if one.is_empty or one.area < 1e-3: continue
        ch_ = ch * EDGE; one = one.simplify(0.004); over = getattr(top, "over", None); one = lying(one, over.mesh, over.spots) if over else one; out, holes = flush(one); rings = [out, *holes]; V, F = [], []
        for ring in rings:
            k, s = len(ring), len(V); inner = pushed(ring, ch_); hi, lo = top(*ring.T), low(*ring.T); V += [(*p, z) for p, z in zip(ring, lo)] + [(*p, z - ch_) for p, z in zip(ring, hi)] + [(*p, z) for p, z in zip(inner, top(*inner.T))]; F += [(s + j * k + i, s + j * k + (i + 1) % k, s + (j + 1) * k + (i + 1) % k, s + (j + 1) * k + i) for j in range(2) for i in range(k)]
        ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
        for level, turned in ((2, False), (0, True)) if bottom else ((2, False),):
            if over and level:
                face = Polygon(pushed(rings[0], ch_), [pushed(r, ch_) for r in rings[1:]]).buffer(0)
                for t in over.spots[over.mesh]:
                    for g in getattr(met := face.intersection(Polygon(t)), "geoms", [met]):
                        if g.geom_type != "Polygon" or g.area < 1e-6: continue
                        a = np.array(g.exterior.coords[:-1]); a = a if g.exterior.is_ccw else a[::-1]; s = len(V); V += [(*p, z) for p, z in zip(a, top(*a.T))]
                        if g.convex_hull.area - g.area < 1e-6 and not g.interiors: F.append(tuple(range(s, s + len(a))))
                        else: hs = [a, *(np.array(h.coords[:-1]) for h in g.interiors)]; a = np.concatenate(hs); V[s:] = [(*p, z) for p, z in zip(a, top(*a.T))]; T = mapbox_earcut.triangulate_float64(a, np.cumsum([len(h) for h in hs]).astype(np.uint32)).reshape(-1, 3); e, g_ = a[T[:, 1]] - a[T[:, 0]], a[T[:, 2]] - a[T[:, 0]]; w = e[:, 0] * g_[:, 1] - e[:, 1] * g_[:, 0] < 0; T[w] = T[w][:, ::-1]; F += [tuple(s + t_) for t_ in T]
                continue
            q = [np.array(r) if level == 0 else pushed(r, ch_) for r in rings]; a = np.concatenate(q); T = mapbox_earcut.triangulate_float64(a, ends).reshape(-1, 3); e, g = a[T[:, 1]] - a[T[:, 0]], a[T[:, 2]] - a[T[:, 0]]; s = e[:, 0] * g[:, 1] - e[:, 1] * g[:, 0]; T[(s < 0) != turned] = T[(s < 0) != turned][:, ::-1]; h = top(*a.T) if level else low(*a.T); s = len(V); V += [(*p, z) for p, z in zip(a, h)]; F += [tuple(s + t) for t in T]
        emit(V, F, mat, **more)
        if hasattr(over, "faces") and len(stack) == 1 and len(made):  # (its top is lit as the smooth thing it is, not by the pieces it is made of)
            v, n, *_ = made[-1]; v = v / stack[0][0, 0]; up = over.faces(v[:, 0], v[:, 1]); on = (abs(v[:, 2] - top(v[:, 0], v[:, 1])) < 2e-3) & ((n * up).sum(1) > .75); n[on] = up[on]
def surface(points, soft=None, step=None):
    """How high it lies at x, y, through points (y, x, z). `soft`: run smoothly from one to the next, not in facets."""
    p = np.array(points, float); q = p[:, [1, 0]]; step = step or (4 if FAR else STEP)
    if soft is None: inside, near = LinearNDInterpolator(q, p[:, 2]), NearestNDInterpolator(q, p[:, 2]); high = lambda x, y: (lambda z: np.where(np.isnan(z), near(x, y), z))(np.asarray(inside(x, y), float)); high.mesh, high.spots = inside.tri.simplices, q; return high
    bent = RBFInterpolator(q, p[:, 2], smoothing=soft, kernel="thin_plate_spline"); lo, up = q.min(0) - step, q.max(0) + step; n = np.ceil((up - lo) / step).astype(int) + 1; spots = np.stack(np.meshgrid(lo[0] + np.arange(n[0]) * step, lo[1] + np.arange(n[1]) * step, indexing="ij"), -1).reshape(-1, 2); z = bent(spots); k = n[1]
    mesh = np.array([t for i in range(n[0] - 1) for j in range(k - 1) for a in [i * k + j] for t in ((a, a + k, a + k + 1), (a, a + k + 1, a + 1))])
    def high(x, y):
        x, y = np.asarray(x, float), np.asarray(y, float); u, v = np.clip((x - lo[0]) / step, 0, n[0] - 1.001), np.clip((y - lo[1]) / step, 0, k - 1.001); i, j = u.astype(int), v.astype(int); f, g = u - i, v - j; a = i * k + j; A, B, C, D = z[a], z[a + k], z[a + k + 1], z[a + 1]; return np.where(f >= g, A + (B - A) * f + (C - B) * g, A + (C - D) * f + (D - A) * g)
    def faces(x, y): e = .02; f = lambda a, c: bent(np.stack([a, c], 1)); n = np.stack([f(x - e, y) - f(x + e, y), f(x, y - e) - f(x, y + e), np.full(len(x), 2 * e)], 1); return n / np.linalg.norm(n, axis=1)[:, None]
    high.mesh, high.spots, high.faces = mesh, spots, faces; return high
def finer(q):
    """A long plate comes in two or three: cut across by hair-thin seams, all swept back the same way."""
    box_ = np.array(q.minimum_rotated_rectangle.exterior.coords)[:4]; a, b = box_[1] - box_[0], box_[2] - box_[1]; o = box_[0]; a, b, o = (a, b, o) if a @ a > b @ b else (b, -a, box_[1]); long = np.linalg.norm(a); out = [q]
    if a[1] < 0: a, b, o = -a, -b, o + a + b
    if b[0] < 0: o, b = o + b, -b
    for t in parted(max(1, round(long / 2.1)), .3)[1:-1]: out = [g for p in out for g in split(p, LineString([o + a * t - b * .2 + unit(a) * .28, o + a * t + b * 1.2 - unit(a) * .28])).geoms]
    return [h for g in out if g.area > .004 for h in (lambda k: getattr(k, "geoms", [k]))(g.buffer(-SEAM, join_style="mitre"))]
def lying(q, mesh, spots):
    """The outline of `q` with a corner wherever it goes over a crease of what it lies on."""
    out = [np.array(ring.coords) for ring in (q.exterior, *q.interiors)]; edges = np.array(sorted({tuple(sorted((t[i], t[(i + 1) % 3]))) for t in mesh for i in range(3)})); A, B = spots[edges[:, 0]], spots[edges[:, 1]]; rings = []
    for r in out:
        ring = []
        for p, c in zip(r[:-1], r[1:]):
            d, e = c - p, B - A; w = d[0] * e[:, 1] - d[1] * e[:, 0]; w = np.where(abs(w) < 1e-12, 1e9, w); g = A - p; t = (g[:, 0] * e[:, 1] - g[:, 1] * e[:, 0]) / w; k = (g[:, 0] * d[1] - g[:, 1] * d[0]) / w; ring += [p] + [p + d * x for x in np.unique(np.round(t[(t > .002) & (t < .998) & (k > 0) & (k < 1)], 3))]
        rings.append(ring)
    return Polygon(rings[0], rings[1:])
def flowing(line, sharp=48, step=None, shut=True):
    """A line through points (y, x, ...) as one sweep, but for its real corners, where it turns by more than `sharp` degrees."""
    step = step or SWEEP; p = np.array([q[:2] for q in line], float); n = len(p); way = lambda i: unit(p[(i + 1) % n] - p[i % n]); bends = lambda i: (shut or 0 < i < n - 1) and way(i - 1) @ way(i) > math.cos(math.radians(sharp)); out = []
    for i in range(n if shut else n - 1):
        a, c = p[i], p[(i + 1) % n]; long = np.linalg.norm(c - a); k = max(1, math.ceil(long / step)); lean = lambda j: unit(way(j - 1) / max(.1, np.linalg.norm(p[j % n] - p[j - 1])) + way(j) / max(.1, np.linalg.norm(p[(j + 1) % n] - p[j % n]))); A = lean(i) * long if bends(i) else c - a; C = lean((i + 1) % n) * long if bends((i + 1) % n) else c - a; k = 1 if not bends(i) and not bends((i + 1) % n) else k
        out += [(2 * t ** 3 - 3 * t * t + 1) * a + (t ** 3 - 2 * t * t + t) * A + (3 * t * t - 2 * t ** 3) * c + (t ** 3 - t * t) * C for t in np.arange(k) / k]
    return [tuple(q) for q in out] + ([] if shut else [tuple(p[-1])])

def slab(outline, inner=(), cuts=(), thick=0.25, mat="white", ch=0.03, gap=0.03, holes=(), step=0.008, foot=None, fine=True, other="pale", soft=0.02, hatches=(), sharp=48):
    """Armour laid over the ship: its outline and points on it as (y, x, z), cut along lines of (y, x) into plates with a gap between."""
    if FAR: cuts, holes, hatches, fine, gap = (), (), (), False, 0
    whole = Polygon([(x, y) for y, x in flowing(outline, sharp, step=3 if FAR else None)]).buffer(0); whole = whole.intersection(Polygon([(0, -99), (99, -99), (99, 99), (0, 99)])) if min(q[1] for q in outline) >= 0 else whole; cuts = [flowing(c, shut=False) for c in cuts]; high = surface([*outline, *inner], soft); pieces = [whole]
    for h in holes: pieces = [p.difference(Polygon([(x, y) for y, x in h])) for p in pieces]
    for c in cuts: line = LineString([(x, y) for y, x in c]); pieces = [g for p in pieces for g in split(p, line).geoms if g.geom_type == "Polygon"]
    for y, x, l, w, turn in hatches:  # (small lids in it, each with a hair of a gap round it)
        c, d = math.cos(math.radians(turn)), math.sin(math.radians(turn)); lid = Polygon([(x + a * c - e * d, y + a * d + e * c) for a, e in ((-l / 2, -w / 2 + .04), (-l / 2 + .04, -w / 2), (l / 2 - .04, -w / 2), (l / 2, -w / 2 + .04), (l / 2, w / 2 - .04), (l / 2 - .04, w / 2), (-l / 2 + .04, w / 2), (-l / 2, w / 2 - .04))]); near = min([lid.distance(LineString([(x_, y_) for y_, x_ in q])) for q in cuts] + [lid.distance(whole.exterior) if whole.contains(lid) else 0]); assert near > .05, (y, x, near); pieces = [g for p in pieces for g in getattr(p.difference(lid.buffer(.003)), "geoms", [p.difference(lid.buffer(.003))])]
        top = lambda x, y: high(x, y) + .006; sheet(lid, top, lambda x, y: high(x, y) - .05, mat, .008, False)
    low = foot or (lambda x, y: high(x, y) - thick)
    for p in pieces:
        p = p.buffer(-gap / 2, join_style="mitre")
        for q in getattr(p, "geoms", [p]):
            if q.is_empty or q.area < 0.004: continue
            up = dice.random() * step; parts = finer(q) if fine and q.area > .3 else [q]
            for one in parts:
                if one.geom_type != "Polygon" or one.is_empty: continue
                k = up + dice.random() * .003; top = lambda x, y, k=k: high(x, y) + k; top.over = high; sheet(one, top, low, other if len(parts) > 2 and dice.random() < .1 else mat, ch)
    return high

def block(x, y, z, w, l, h, mat, ch=0.02, **more):
    """A box round x, y, z, its edges taken off."""
    if FAR and max(w, l, h) < 1: return
    ch = min(ch * EDGE, w / 3, l / 3, h / 3); r = lambda i, k: [(x + a * (w / 2 - i), y + b * (l / 2 - i), k) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; V = r(ch, z - h / 2) + r(0, z - h / 2 + ch) + r(0, z + h / 2 - ch) + r(ch, z + h / 2); emit(V, [(j * 4 + i, j * 4 + (i + 1) % 4, (j + 1) * 4 + (i + 1) % 4, (j + 1) * 4 + i) for j in range(3) for i in range(4)] + [(3, 2, 1, 0), (12, 13, 14, 15)], mat, **more)
def armoured(x0, x1, y0, y1, z0, z1, mats="dark", size=0.7, sides="tbrlfa", th=0.04, open_="", **more):
    """A box shut with plates: top, bottom, right, left, fore, aft."""
    q = lambda x, y, z: (x, y, z); X, Y, Z = x1 - x0, y1 - y0, z1 - z0; n = lambda l: max(1, round(l / size)); block((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, X, Y, Z, "black", 0.01)
    face = {"t": (flat(q(x0, y0, z1), q(x1, y0, z1), q(x1, y1, z1), q(x0, y1, z1)), n(X), n(Y)), "b": (flat(q(x1, y0, z0), q(x0, y0, z0), q(x0, y1, z0), q(x1, y1, z0)), n(X), n(Y)), "r": (flat(q(x1, y0, z0), q(x1, y1, z0), q(x1, y1, z1), q(x1, y0, z1)), n(Y), n(Z)), "l": (flat(q(x0, y1, z0), q(x0, y0, z0), q(x0, y0, z1), q(x0, y1, z1)), n(Y), n(Z)), "f": (flat(q(x1, y1, z0), q(x0, y1, z0), q(x0, y1, z1), q(x1, y1, z1)), n(X), n(Z)), "a": (flat(q(x0, y0, z0), q(x1, y0, z0), q(x1, y0, z1), q(x0, y0, z1)), n(X), n(Z))}
    for s in sides: works(face[s][0], SMALL) if s in open_ else clad(*face[s][:1], mats, *face[s][1:], th=th, base=None, **more)
def loft(rings, mat, ends=(True, True), shut=True, **more):
    k = len(rings[0]); V = np.concatenate([np.asarray(r, float) for r in rings]); F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(rings) - 1) for j in range(k if shut else k - 1)]; F += [tuple(range(k))[::-1]] * bool(ends[0]) + [tuple(range((len(rings) - 1) * k, len(rings) * k))] * bool(ends[1]); emit(V, F, mat, **more)
def turned(line, mat, a0=0, a1=360, sides=64, shut=False, **more):
    """Round the y axis from a0 to a1, in degrees from above to the right, through pairs (radius, y), its outside on the left as one goes along it. `shut`: the line runs back into itself."""
    sides = min(sides, 20) if FAR else sides; whole = a1 - a0 >= 360; n = max(2, round(sides * (a1 - a0) / 360)); t = np.radians(np.linspace(a0, a1, n + 1)[:n if whole else n + 1]); k = len(line); V = [(r * math.sin(a), y, r * math.cos(a)) for a in t for r, y in line]; m = len(t)
    F = [(i * k + j, ((i + 1) % m) * k + j, ((i + 1) % m) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(m if whole else m - 1) for j in range(k if shut else k - 1)]
    if shut and not whole: F += [tuple(range(k)), tuple(range((m - 1) * k, m * k))[::-1]]
    emit(V, F, mat, **more)
def hoop(r0, r1, y0, y1, mat, a0=0, a1=360, ch=0.03, r2=None, **more):
    """A band of metal from radius r0 to r1 (at its far end to r2), its edges taken off."""
    r2, ch = r2 or r1, ch * EDGE; turned([(r1 - ch, y0), (r1, y0 + ch), (r2, y1 - ch), (r2 - ch, y1), (r0, y1), (r0, y0)], mat, a0, a1, shut=True, **more)
def pieces(n, gap=1.0, start=0.0): gap *= GAP; return [(start + 360 * i / n + gap / 2, start + 360 * (i + 1) / n - gap / 2) for i in range(n)]
def round_box(w, h, r, n=5): return [(sx * (w - r) + r * math.cos(a + q), sz * (h - r) + r * math.sin(a + q)) for sx, sz, q in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, 1.5 * math.pi)) for a in np.linspace(0, math.pi / 2, n)]
def pipe(points, r, mat, sides=None):
    sides = sides or ROUND
    if FAR and r < .2: return
    p = np.asarray(points, float); t = np.gradient(p, axis=0); a = unit(np.cross(t[0], (0.13, 0.2, 1))); w = np.linspace(0, 2 * np.pi, sides, endpoint=False); rings = []
    for q, d in zip(p, t): d = unit(d); a = unit(a - d * (a @ d)); b = np.cross(d, a); rings.append(q + r * (np.cos(w)[:, None] * a + np.sin(w)[:, None] * b))
    loft(rings, mat, soft=60)

def works(P, small=0.7):
    """What stands open on a ship: vents, cables under clamps, lids with latches, boxes at two or three depths, side by side over a surface."""
    if FAR: patch(P, "deep", .02); return
    lu, lv = np.linalg.norm(np.subtract(P(1, .5), P(0, .5))), np.linalg.norm(np.subtract(P(.5, 1), P(.5, 0)))
    if lu < lv: works(lambda u, v: P(1 - v, u), small); return
    if lv > small * 1.7: k = .42 + .16 * dice.random(); works(part_of(P, 0, 1, 0, k), small); works(part_of(P, 0, 1, k, 1), small); return
    n = unit(np.cross(np.subtract(P(1, .5), P(0, .5)), np.subtract(P(.5, 1), P(.5, 0)))); lift = lambda Q, h: (lambda u, v: np.asarray(Q(u, v), float) + n * h); patch(P, "black", 0, 0, 0); t = parted(max(1, round(lu / small)), .5); last = -1
    for a, c in zip(t, t[1:]):
        w = (c - a) * lu; q = part_of(P, a + .012 / lu, c - .012 / lu, .02, .98); kind = last
        while kind == last: kind = int(dice.choice(6, p=(.2, .2, .2, .16, .12, .12)))
        last = kind; e = lambda m: (m / w, 1 - m / w, m / lv, 1 - m / lv)
        if kind == 0:  # a vent, deep in its frame
            for f in ((0, 1, 0, .12), (0, 1, .88, 1), (0, .08, .12, .88), (.92, 1, .12, .88)): patch(part_of(q, *f), "deep", .07, .02, 0)
            louvres_(part_of(q, .1, .9, .15, .85), max(4, round(lv / .07)))
        elif kind == 1:  # cables along it, held by clamps
            for v, r_, m in ((.2, .034, "burnt"), (.36, .024, "steel"), (.5, .04, "deep"), (.68, .024, "red" if dice.random() < .25 else "burnt"), (.82, .032, "deep")): Q = lift(q, r_ + .004); pipe([Q(u, v + (.02 if 0 < u < 1 else 0)) for u in (0, .33, .66, 1)], r_, m)
            for u in ((.25, .75) if w > .5 else (.5,)): patch(part_of(q, u - .035 / w, u + .035 / w, .08, .92), "steel", .088, .014, 0)
        elif kind == 2:  # a lid with two latches
            patch(q, "dark", .06, .03, .03); patch(part_of(q, *e(.07)), "dark", .078, .02, .0, lift=.0); [patch(part_of(q, u - .03 / w, u + .03 / w, .03, .03 + .09 / lv), "steel", .1, .012, 0) for u in (.25, .75)]
        elif kind == 3:  # boxes, and a pipe from one to the next
            patch(q, "deep", .02, .01, .02); k = .3 + .3 * dice.random(); patch(part_of(q, .06, k, .14, .8), "steel", .12, .03, 0); patch(part_of(q, k + .08, .94, .3, .9), "dark", .17, .03, 0); patch(part_of(q, k + .14, .88, .4, .78), "burnt", .185, .012, 0); Q = lift(q, .06); pipe([Q(k * .6, .5), Q(k + .04, .2), Q(.8, .16), Q(1, .16)], .026, "burnt")
        elif kind == 4:  # rows of small fins
            patch(q, "deep", .03, .015, .02); m = max(3, round(w / .11)); [patch(part_of(q, (i + .28) / m, (i + .72) / m, .12, .88), "burnt" if i % 2 else "steel", .09, .012, 0) for i in range(m)]
        else: patch(part_of(q, 0, 1, 0, .58), "dark", .1, .03, .02); patch(part_of(q, 0, 1, .62, 1), "deep", .05, .03, .02); patch(part_of(q, .12, .3, .7, .9), "steel", .07, .01, 0)
def louvres_(P, n, mat="burnt", th=0.045): [patch(part_of(P, 0, 1, (i + .1) / n, (i + .66) / n), mat, th, 0.012, 0.0) for i in range(n)]
def shut_in(points, tris, shine, v, n, reach=1.6, rays=72):
    """How open it lies at every corner, 0 to 1, and how much of the ship's own lamps falls on it."""
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector  # (bpy brings mathutils)
    tree = BVHTree.FromPolygons(points.tolist(), tris.tolist()); i = np.arange(rays) + 0.5; z = np.sqrt(1 - i / rays); a = i * 2.39996; q = np.stack([np.sqrt(i / rays) * np.cos(a), np.sqrt(i / rays) * np.sin(a), z], 1); out = np.empty((len(v), 2)); shine = shine.tolist()
    for k, (p, m) in enumerate(zip(v, n)):
        x = unit(np.cross(m, (0, 0, 1) if abs(m[2]) < 0.9 else (1, 0, 0))); d = q[:, :1] * x + q[:, 1:2] * np.cross(m, x) + q[:, 2:] * m; o = Vector(p + m * 0.0075 * reach); s = g = 0.0
        for w in d.tolist():
            _, _, face, far = tree.ray_cast(o, Vector(w), reach)
            if far is None: s += 1
            else: s += (far / reach) ** 0.8; g += shine[face]
        out[k] = s / rays, min(1, g / rays * 2.5)
    return out
def _shut(job): return shut_in(*job)
SIDE = (0, 0, 0)  # the colour of whatever wears the colour of its owner: the game puts that in its place
def save(key, out, table, quick=False, reach=1.6, whole=False):
    from multiprocessing import Pool
    game = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1); parts = {p: [m for m in made if m[4] == p] for p in ("rest", "glass", "far")}; joined, count = {}, 0
    for p, rows in parts.items():
        if not rows: continue
        start = np.cumsum([0] + [len(r[0]) for r in rows]); joined[p] = [np.concatenate([_whole(r[k]) if k == 3 else r[k] for r in rows]) for k in (0, 1, 3)] + [np.concatenate([r[2] + s for r, s in zip(rows, start)])]
    v, n, look, t = joined["rest"]; big = max(abs(q[0]).max() for q in joined.values()) / METRES * 1.02; data = b""; table = {**table, "big": big, "built": True, "parts": {}, "lamps": table.get("lamps") or [{"at": [round(q / METRES, 3) for q in (x, z, -y)], "size": round(size / METRES, 3), "tint": [round(q, 2) for q in tint], **({"of": of[0]} if of else {})} for (x, y, z), size, tint, *of in lamps]}
    if quick: open_ = {p: np.tile([1.0, 0.0], (len(q[0]), 1)) for p, q in joined.items()}
    else:
        half = (v[:, 0] >= -1e-6) | whole; idx = np.flatnonzero(half); cut = [idx[i::4] for i in range(4)]
        with Pool(4) as pool: got = pool.map(_shut, [(v, t, look[t[:, 0], 5] * ((look[t[:, 0], 2] > look[t[:, 0], 0]) | (look[t[:, 0], 5] > SHINES)), v[c], n[c], reach) for c in cut]); o = np.empty((len(idx), 2)); [o.__setitem__(slice(i, None, 4), g) for i, g in enumerate(got)]
        a = np.tile([1.0, 0.0], (len(v), 1)); a[idx] = o; look_up = {k: q for k, q in zip(map(tuple, np.round(np.c_[v[idx], n[idx]], 3).tolist()), o.tolist())}; rest = np.flatnonzero(~half); a[rest] = np.array([look_up.get(k, [0.7, 0]) for k in map(tuple, np.round(np.c_[v[rest] * (-1, 1, 1), n[rest] * (-1, 1, 1)] + 0.0, 3).tolist())]).reshape(-1, 2); open_ = {"rest": a, **{p: np.tile([1.0, 0.0], (len(joined[p][0]), 1)) for p in ("glass", "far") if p in joined}}
    for p, (v, n, look, t) in joined.items():
        a = np.empty(len(v), [("at", "<i2", 3), ("n", "i1", 3), ("x", "i1"), ("rest", "u1", 8)]); a["at"] = np.round(game(v) / METRES / big * 32767); a["n"] = np.round(game(n) * 127); a["x"] = np.where(look[:, :3].sum(1) == 0, 5, look[:, 6]); a["rest"][:, :6] = np.round(np.clip(look[:, :6], 0, 1) * 255); open_[p][:, 0] = np.where(look[:, :3].mean(1) > .55, np.maximum(open_[p][:, 0], PALE), open_[p][:, 0]); a["rest"][:, 6:] = np.round(open_[p] * 255)
        table["parts"]["near" if p == "rest" and "far" in joined else p] = {"at": len(data), "points": len(a), "corners": int(t.size)}; data += a.tobytes(); data += t.astype("<u4").tobytes(); count += len(t)
    head = json.dumps(table).encode(); head += b" " * (-len(head) % 4); open(f"{out}/{key}.bin", "wb").write(len(head).to_bytes(4, "little") + head + data); print("DONE", key, count, "faces", {p: q["points"] for p, q in table["parts"].items()}, round((len(head) + len(data)) / 1e6, 2), "MB")
