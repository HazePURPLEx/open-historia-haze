"""A ship built plate by plate, for the ones seen from close by: no scan and no picture on it, so nothing of it blurs however near one comes.
Metres: x to the right, y ahead, z up. Every plate has its own thickness, a gap round it and an edge that catches the light. `save(key, out, table)` writes the file src/Game/Space/fly/found.js reads."""
import json, math, numpy as np, mapbox_earcut, numba
from contextlib import contextmanager
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
from shapely.geometry import LineString, Polygon
from shapely.ops import split

METRES = 6.4  # of src/runtime/space/shipSizes.js
MATS, made, stack = {}, [], [np.eye(4)]  # MATS: name -> (colour as on a screen, rough, how much of a metal, light of its own, how much one plate differs from the next)
dice = np.random.default_rng(7)

@contextmanager
def at(x=0, y=0, z=0, turn=0, tilt=0, roll=0):
    """`turn` round z, `tilt` round x, `roll` round y, in degrees."""
    c = lambda a: (math.cos(math.radians(a)), math.sin(math.radians(a))); (a, b), (d, e), (f, g) = c(turn), c(tilt), c(roll)
    m = np.eye(4); m[:3, :3] = np.array([[a, -b, 0], [b, a, 0], [0, 0, 1]]) @ np.array([[f, 0, g], [0, 1, 0], [-g, 0, f]]) @ np.array([[1, 0, 0], [0, d, -e], [0, e, d]]); m[:3, 3] = x, y, z; stack.append(stack[-1] @ m); yield; stack.pop()
@contextmanager
def twice():
    """What is made in here is there on the left as well."""
    first = len(made); yield
    for v, n, t, l, part in made[first:]: made.append((v * (-1, 1, 1), n * (-1, 1, 1), t[:, ::-1], l, part))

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
def emit(points, faces, mat, soft=52, tone=None, part="rest"):
    """A solid out of flat faces. Faces that meet at less than `soft` degrees run into each other, the larger one winning: so a narrow edge looks rounded and the plate stays flat."""
    v = np.asarray(points, float); m = stack[-1]; v = v @ m[:3, :3].T + m[:3, 3]; tris, which, normals = [], [], []
    for f in faces:
        f = list(f); q = v[f]; n = np.cross(q, np.roll(q, -1, 0)).sum(0) / 2
        if n @ n < 1e-14: continue
        tris += [(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)]; which += [len(normals)] * (len(f) - 2) * 3; normals.append(n)
    if not tris: return
    t = np.array(tris); _, at_ = np.unique(np.round(v, 5), axis=0, return_inverse=True); at_ = at_.ravel(); corner = at_[t.ravel()]; n = _soft(corner, np.array(which), np.array(normals), len(v), math.cos(math.radians(soft)))
    key = np.concatenate([corner[:, None], np.round(n * 60).astype(int)], 1); _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); c, rough, metal, light, vary = MATS[mat]; k = 1 + (dice.random() * 2 - 1) * vary if tone is None else tone
    look = np.array([*(np.clip(np.array(c) * k, 0, 1)), np.clip(rough + (dice.random() - 0.5) * vary, 0, 1), metal, light]); made.append((v[t.ravel()][first], n[first], back.reshape(-1, 3), np.tile(look, (len(first), 1)), part))

unit = lambda a: a / (np.linalg.norm(a) + 1e-12)
def patch(P, mat, th=0.05, ch=0.018, gap=0.02, nu=2, nv=2, deep=0.05, lift=0.0, **more):
    """One plate on any surface P(u, v), u and v from 0 to 1: a gap round it, an edge taken off, its side going down."""
    e = 1e-3; mid = lambda u, v: np.asarray(P(u, v), float); lu = np.linalg.norm(mid(1, .5) - mid(0, .5)) + 1e-9; lv = np.linalg.norm(mid(.5, 1) - mid(.5, 0)) + 1e-9; ch = min(ch, lu * 0.2, lv * 0.2, max(th, 0.004) * 0.9)
    if lu < gap * 3 or lv < gap * 3: return
    def normal(u, v): a, b, c, d = np.clip([u + e, u - e, v + e, v - e], 0, 1); n = np.cross(mid(a, v) - mid(b, v), mid(u, c) - mid(u, d)); return unit(n) if n @ n > 1e-18 else unit(np.cross(mid(.6, .5) - mid(.4, .5), mid(.5, .6) - mid(.5, .4)))
    def ring(inset, up):
        a, b = inset / lu, inset / lv; us, vs = np.linspace(a, 1 - a, nu), np.linspace(b, 1 - b, nv); path = [(u, vs[0]) for u in us[:-1]] + [(us[-1], v) for v in vs[:-1]] + [(u, vs[-1]) for u in us[:0:-1]] + [(us[0], v) for v in vs[:0:-1]]; return [mid(u, v) + normal(u, v) * up for u, v in path]
    k = 2 * (nu - 1) + 2 * (nv - 1); V = ring(gap / 2, lift - deep) + ring(gap / 2, lift + th - ch) + ring(gap / 2 + ch, lift + th); F = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(2) for i in range(k)]
    if nu == nv == 2: F.append((2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 3))
    else:
        i0 = gap / 2 + ch; us, vs = np.linspace(i0 / lu, 1 - i0 / lu, nu), np.linspace(i0 / lv, 1 - i0 / lv, nv); s = len(V); V += [mid(u, v) + normal(u, v) * (lift + th) for u in us for v in vs]; F += [(s + i * nv + j, s + (i + 1) * nv + j, s + (i + 1) * nv + j + 1, s + i * nv + j + 1) for i in range(nu - 1) for j in range(nv - 1)]
    emit(V, F, mat, **more)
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
        one = one.simplify(0.004); out, holes = flush(one); rings = [out, *holes]; V, F = [], []
        for ring in rings:
            k, s = len(ring), len(V); inner = pushed(ring, ch); hi, lo = top(*ring.T), low(*ring.T); V += [(*p, z) for p, z in zip(ring, lo)] + [(*p, z - ch) for p, z in zip(ring, hi)] + [(*p, z) for p, z in zip(inner, top(*inner.T))]; F += [(s + j * k + i, s + j * k + (i + 1) % k, s + (j + 1) * k + (i + 1) % k, s + (j + 1) * k + i) for j in range(2) for i in range(k)]
        ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
        for level, turned in ((2, False), (0, True)) if bottom else ((2, False),):
            q = [np.array(r) if level == 0 else pushed(r, ch) for r in rings]; a = np.concatenate(q); T = mapbox_earcut.triangulate_float64(a, ends).reshape(-1, 3); e, g = a[T[:, 1]] - a[T[:, 0]], a[T[:, 2]] - a[T[:, 0]]; s = e[:, 0] * g[:, 1] - e[:, 1] * g[:, 0]; T[(s < 0) != turned] = T[(s < 0) != turned][:, ::-1]; h = top(*a.T) if level else low(*a.T); s = len(V); V += [(*p, z) for p, z in zip(a, h)]; F += [tuple(s + t) for t in T]
        emit(V, F, mat, **more)
def surface(points):
    """How high it lies at x, y, through points (y, x, z)."""
    p = np.array(points, float); q = p[:, [1, 0]]; inside, near = LinearNDInterpolator(q, p[:, 2]), NearestNDInterpolator(q, p[:, 2])
    def high(x, y): z = np.asarray(inside(x, y), float); return np.where(np.isnan(z), near(x, y), z)
    return high
def bolt(x, y, z, r=0.022, mat="steel"): t = np.linspace(0, 2 * np.pi, 6, endpoint=False); emit([(x + k * r * math.cos(a), y + k * r * math.sin(a), z + h) for k, h in ((1, -.01), (.8, .009)) for a in t], [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)] + [tuple(range(6, 12))], mat)
def finer(q):
    """A wide plate comes in parts: cut across its length by hair-thin seams, now and then one of them lengthwise again."""
    box_ = np.array(q.minimum_rotated_rectangle.exterior.coords)[:4]; a, b = box_[1] - box_[0], box_[2] - box_[1]; o = box_[0]; a, b, o = (a, b, o) if a @ a > b @ b else (b, -a, box_[1]); long, wide = np.linalg.norm(a), np.linalg.norm(b); out = [q]; n = int(long / 0.95 + dice.random() * .6)
    for t in parted(max(1, n), .5)[1:-1]: k = (dice.random() - .5) * .25; line = LineString([o + a * (t + k * .3) - b * .2, o + a * (t - k * .3) + b * 1.2]); out = [g for p in out for g in split(p, line).geoms]
    if wide > .75: line = lambda t: LineString([o + b * t - a * .2, o + b * t + a * 1.2]); out = [g for p in out for g in (split(p, line(.3 + .4 * dice.random())).geoms if dice.random() < .45 else [p])]
    return [g.buffer(-.006, join_style="mitre") for g in out if g.area > .004]
def slab(outline, inner=(), cuts=(), thick=0.25, mat="white", ch=0.03, gap=0.03, holes=(), level=0.07, step=0.012, foot=None, fine=True, other="pale"):
    """Armour laid over the ship: its outline and points on it as (y, x, z), cut along lines of (y, x) into plates with a gap between. A plate that is nearly even is made even."""
    whole = Polygon([(x, y) for y, x, _ in outline]).buffer(0); high = surface([*outline, *inner]); pieces = [whole]
    for h in holes: pieces = [p.difference(Polygon([(x, y) for y, x in h])) for p in pieces]
    for c in cuts: line = LineString([(x, y) for y, x in c]); pieces = [g for p in pieces for g in split(p, line).geoms if g.geom_type == "Polygon"]
    low = foot or (lambda x, y: high(x, y) - thick)
    for p in pieces:
        p = p.buffer(-gap / 2, join_style="mitre")
        for q in getattr(p, "geoms", [p]):
            if q.is_empty or q.area < 0.004: continue
            a = np.array(q.exterior.coords[:-1]); z = high(*a.T); A = np.c_[a, np.ones(len(a))]; k = np.linalg.lstsq(A, z, rcond=None)[0]; up = dice.random() * step
            top = (lambda x, y, k=k, up=up: k[0] * x + k[1] * y + k[2] + up) if abs(A @ k - z).max() < level else (lambda x, y, up=up: high(x, y) + up); parts = finer(q) if fine and q.area > .3 else [q]
            for one in parts:
                if one.geom_type != "Polygon" or one.is_empty: continue
                sheet(one, top, low, other if len(parts) > 2 and dice.random() < .13 else mat, min(ch, .014) if len(parts) > 1 else ch)
                inner = one.buffer(-.075, join_style="mitre").simplify(.05)
                if fine and one.area > .12 and inner.geom_type == "Polygon":
                    for x, y in list(inner.exterior.coords)[:-1][:6]: bolt(x, y, float(top(np.array([x]), np.array([y]))[0]), .013)

def block(x, y, z, w, l, h, mat, ch=0.02, **more):
    """A box round x, y, z, its edges taken off."""
    ch = min(ch, w / 3, l / 3, h / 3); r = lambda i, k: [(x + a * (w / 2 - i), y + b * (l / 2 - i), k) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; V = r(ch, z - h / 2) + r(0, z - h / 2 + ch) + r(0, z + h / 2 - ch) + r(ch, z + h / 2); emit(V, [(j * 4 + i, j * 4 + (i + 1) % 4, (j + 1) * 4 + (i + 1) % 4, (j + 1) * 4 + i) for j in range(3) for i in range(4)] + [(3, 2, 1, 0), (12, 13, 14, 15)], mat, **more)
def armoured(x0, x1, y0, y1, z0, z1, mats="dark", size=0.7, sides="tbrlfa", th=0.04, **more):
    """A box shut with plates: top, bottom, right, left, fore, aft."""
    q = lambda x, y, z: (x, y, z); X, Y, Z = x1 - x0, y1 - y0, z1 - z0; n = lambda l: max(1, round(l / size)); block((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, X, Y, Z, "black", 0.01)
    face = {"t": (flat(q(x0, y0, z1), q(x1, y0, z1), q(x1, y1, z1), q(x0, y1, z1)), n(X), n(Y)), "b": (flat(q(x1, y0, z0), q(x0, y0, z0), q(x0, y1, z0), q(x1, y1, z0)), n(X), n(Y)), "r": (flat(q(x1, y0, z0), q(x1, y1, z0), q(x1, y1, z1), q(x1, y0, z1)), n(Y), n(Z)), "l": (flat(q(x0, y1, z0), q(x0, y0, z0), q(x0, y0, z1), q(x0, y1, z1)), n(Y), n(Z)), "f": (flat(q(x1, y1, z0), q(x0, y1, z0), q(x0, y1, z1), q(x1, y1, z1)), n(X), n(Z)), "a": (flat(q(x0, y0, z0), q(x1, y0, z0), q(x1, y0, z1), q(x0, y0, z1)), n(X), n(Z))}
    for s in sides: clad(*face[s][:1], mats, *face[s][1:], th=th, base=None, **more)
def loft(rings, mat, ends=(True, True), shut=True, **more):
    k = len(rings[0]); V = np.concatenate([np.asarray(r, float) for r in rings]); F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(rings) - 1) for j in range(k if shut else k - 1)]; F += [tuple(range(k))[::-1]] * bool(ends[0]) + [tuple(range((len(rings) - 1) * k, len(rings) * k))] * bool(ends[1]); emit(V, F, mat, **more)
def turned(line, mat, a0=0, a1=360, sides=64, shut=False, **more):
    """Round the y axis from a0 to a1, in degrees from above to the right, through pairs (radius, y), its outside on the left as one goes along it. `shut`: the line runs back into itself."""
    whole = a1 - a0 >= 360; n = max(2, round(sides * (a1 - a0) / 360)); t = np.radians(np.linspace(a0, a1, n + 1)[:n if whole else n + 1]); k = len(line); V = [(r * math.sin(a), y, r * math.cos(a)) for a in t for r, y in line]; m = len(t)
    F = [(i * k + j, ((i + 1) % m) * k + j, ((i + 1) % m) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(m if whole else m - 1) for j in range(k if shut else k - 1)]
    if shut and not whole: F += [tuple(range(k)), tuple(range((m - 1) * k, m * k))[::-1]]
    emit(V, F, mat, **more)
def hoop(r0, r1, y0, y1, mat, a0=0, a1=360, ch=0.03, r2=None, **more):
    """A band of metal from radius r0 to r1 (at its far end to r2), its edges taken off."""
    r2 = r2 or r1; turned([(r1 - ch, y0), (r1, y0 + ch), (r2, y1 - ch), (r2 - ch, y1), (r0, y1), (r0, y0)], mat, a0, a1, shut=True, **more)
def pieces(n, gap=1.0, start=0.0): return [(start + 360 * i / n + gap / 2, start + 360 * (i + 1) / n - gap / 2) for i in range(n)]
def round_box(w, h, r, n=5): return [(sx * (w - r) + r * math.cos(a + q), sz * (h - r) + r * math.sin(a + q)) for sx, sz, q in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, 1.5 * math.pi)) for a in np.linspace(0, math.pi / 2, n)]
def pipe(points, r, mat, sides=8):
    p = np.asarray(points, float); t = np.gradient(p, axis=0); a = unit(np.cross(t[0], (0.13, 0.2, 1))); w = np.linspace(0, 2 * np.pi, sides, endpoint=False); rings = []
    for q, d in zip(p, t): d = unit(d); a = unit(a - d * (a @ d)); b = np.cross(d, a); rings.append(q + r * (np.cos(w)[:, None] * a + np.sin(w)[:, None] * b))
    loft(rings, mat, soft=60)

def shut_in(points, tris, shine, v, n, reach=1.6, rays=72):
    """How open it lies at every corner, 0 to 1, and how much of the ship's own lamps falls on it."""
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector  # (bpy brings mathutils)
    tree = BVHTree.FromPolygons(points.tolist(), tris.tolist()); i = np.arange(rays) + 0.5; z = np.sqrt(1 - i / rays); a = i * 2.39996; q = np.stack([np.sqrt(i / rays) * np.cos(a), np.sqrt(i / rays) * np.sin(a), z], 1); out = np.empty((len(v), 2)); shine = shine.tolist()
    for k, (p, m) in enumerate(zip(v, n)):
        x = unit(np.cross(m, (0, 0, 1) if abs(m[2]) < 0.9 else (1, 0, 0))); d = q[:, :1] * x + q[:, 1:2] * np.cross(m, x) + q[:, 2:] * m; o = Vector(p + m * 0.012); s = g = 0.0
        for w in d.tolist():
            _, _, face, far = tree.ray_cast(o, Vector(w), reach)
            if far is None: s += 1
            else: s += (far / reach) ** 0.8; g += shine[face]
        out[k] = s / rays, min(1, g / rays * 2.5)
    return out
def _shut(job): return shut_in(*job)
def save(key, out, table, quick=False):
    from multiprocessing import Pool
    game = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1); parts = {p: [m for m in made if m[4] == p] for p in ("rest", "glass")}; joined, count = {}, 0
    for p, rows in parts.items():
        if not rows: continue
        start = np.cumsum([0] + [len(r[0]) for r in rows]); joined[p] = [np.concatenate([r[k] for r in rows]) for k in (0, 1, 3)] + [np.concatenate([r[2] + s for r, s in zip(rows, start)])]
    v, n, look, t = joined["rest"]; big = max(abs(q[0]).max() for q in joined.values()) / METRES * 1.02; data = b""; table = {**table, "big": big, "built": True, "parts": {}}
    if quick: open_ = {p: np.tile([1.0, 0.0], (len(q[0]), 1)) for p, q in joined.items()}
    else:
        half = v[:, 0] >= -1e-6; idx = np.flatnonzero(half); cut = [idx[i::4] for i in range(4)]
        with Pool(4) as pool: got = pool.map(_shut, [(v, t, look[t[:, 0], 5], v[c], n[c]) for c in cut]); o = np.empty((len(idx), 2)); [o.__setitem__(slice(i, None, 4), g) for i, g in enumerate(got)]
        a = np.tile([1.0, 0.0], (len(v), 1)); a[idx] = o; look_up = {k: q for k, q in zip(map(tuple, np.round(np.c_[v[idx], n[idx]], 3).tolist()), o.tolist())}; rest = np.flatnonzero(~half); a[rest] = [look_up.get(k, [0.7, 0]) for k in map(tuple, np.round(np.c_[v[rest] * (-1, 1, 1), n[rest] * (-1, 1, 1)] + 0.0, 3).tolist())]; open_ = {"rest": a, "glass": np.tile([1.0, 0.0], (len(joined["glass"][0]) if "glass" in joined else 0, 1))}
    for p, (v, n, look, t) in joined.items():
        a = np.empty(len(v), [("at", "<i2", 3), ("n", "i1", 3), ("x", "i1"), ("rest", "u1", 8)]); a["at"] = np.round(game(v) / METRES / big * 32767); a["n"] = np.round(game(n) * 127); a["x"] = 0; a["rest"][:, :6] = np.round(np.clip(look, 0, 1) * 255); a["rest"][:, 6:] = np.round(open_[p] * 255)
        table["parts"][p] = {"at": len(data), "points": len(a), "corners": int(t.size)}; data += a.tobytes(); data += t.astype("<u4").tobytes(); count += len(t)
    head = json.dumps(table).encode(); head += b" " * (-len(head) % 4); open(f"{out}/{key}.bin", "wb").write(len(head).to_bytes(4, "little") + head + data); print("DONE", key, count, "faces", {p: q["points"] for p, q in table["parts"].items()}, round((len(head) + len(data)) / 1e6, 2), "MB")
