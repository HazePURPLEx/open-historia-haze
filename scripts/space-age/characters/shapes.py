"""Tools for making clothes out of points and faces, for under.py and gown.py. What is made goes into `low` (light) and `high` (fine): name -> [(points, faces, what it is made of)]."""
import json, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
soft = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def person(path):
    d = json.load(open(path)); zup = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1); J = {k: zup(np.array([v]))[0] for k, v in d["bones"].items()}; got = {}
    for k, v in d["pieces"].items():
        P = zup(np.array(v["pos"]).reshape(-1, 3)); W = np.zeros((len(P), len(d["names"]))); np.add.at(W, (np.repeat(np.arange(len(P)), 4), np.array(v["bone"])), np.array(v["pull"])); got[k] = dict(P=P, F=np.array(v["ix"]).reshape(-1, 3), UV=np.array(v["uv"]).reshape(-1, 2), W=W / W.sum(1, keepdims=True))
    return got, J, d["names"]
def weld(P, F, *more):
    q, first, inv = np.unique(np.round(P / 1e-5).astype(int), axis=0, return_index=True, return_inverse=True); F = inv.ravel()[F]; ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); return (P[first], F[ok], *[m[first] for m in more])
def used(P, F, *more): u, i = np.unique(F, return_inverse=True); return (P[u], i.reshape(-1, 3), *[m[u] for m in more])
def normals(P, F): n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P); [np.add.at(N, F[:, k], n) for k in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
def eased(P, F, times, much=0.5, keep=None):
    E = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; E = np.r_[E, E[:, ::-1]]; c = np.maximum(np.bincount(E[:, 0], minlength=len(P)), 1)[:, None]; k = np.ones(len(P)) if keep is None else keep
    for _ in range(times): m = np.zeros_like(P); np.add.at(m, E[:, 0], P[E[:, 1]]); P = P + (m / c - P) * (much * k)[:, None]
    return P
def grid(rows, closed=True):
    """Rows of points -> one skin. rows: (r, n, 3)."""
    r, n = rows.shape[:2]; i = np.arange(r - 1)[:, None] * n; j = np.arange(n if closed else n - 1)[None]; k = (j + 1) % n; a, b, c, d = (i + j).ravel(), (i + k).ravel(), (i + n + k).ravel(), (i + n + j).ravel(); return rows.reshape(-1, 3), np.r_[np.c_[a, b, c], np.c_[a, c, d]]
def closed_over(P, F, inside):
    """The hole whose middle `inside` picks, closed with a skin that runs on as smoothly as it can from what is round it."""
    from scipy.sparse import coo_matrix, diags; from scipy.sparse.linalg import spsolve
    way = {}; E = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; have = set(map(tuple, E.tolist())); [way.__setitem__(b, a) for a, b in have if (b, a) not in have]; left = set(way); hole = None
    while left:
        a = left.pop(); loop = [a]
        while (n := way[loop[-1]]) in left: left.discard(n); loop.append(n)
        if inside(P[loop].mean(0)): hole = loop
    n, k, base = len(hole), 14, len(P); ids = np.r_[[hole], base + np.arange(n * (k - 1)).reshape(k - 1, n)]; tip = base + n * (k - 1); mid = P[hole].mean(0); Q = np.r_[P, np.concatenate([P[hole] + (mid - P[hole]) * i / k for i in range(1, k)]), [mid]]; j = np.arange(n); m = (j + 1) % n; add_ = [np.r_[np.c_[ids[i, j], ids[i, m], ids[i + 1, m]], np.c_[ids[i, j], ids[i + 1, m], ids[i + 1, j]]] for i in range(k - 1)] + [np.c_[ids[-1, j], ids[-1, m], np.full(n, tip)]]; G = np.r_[F, np.concatenate(add_)]
    for _ in range(3):   # (cotangent weights, taken anew from the shape so far)
        c = np.zeros((len(G), 3))
        for a in range(3): u, v = Q[G[:, (a + 1) % 3]] - Q[G[:, a]], Q[G[:, (a + 2) % 3]] - Q[G[:, a]]; c[:, a] = np.clip((u * v).sum(1) / np.maximum(np.linalg.norm(np.cross(u, v), axis=1), 1e-9), 0.05, 20) / 2
        I, K, w = np.concatenate([G[:, (a + 1) % 3] for a in range(3)]), np.concatenate([G[:, (a + 2) % 3] for a in range(3)]), c.T.ravel(); A = coo_matrix((np.r_[w, w], (np.r_[I, K], np.r_[K, I])), shape=(len(Q),) * 2).tocsr(); d = np.asarray(A.sum(1)).ravel(); L = diags(d) - A; B = (L @ diags(1 / np.maximum(d, 1e-9)) @ L).tocsr(); free = np.arange(base, len(Q)); held = np.arange(base); Q[free] = spsolve(B[free][:, free].tocsc(), -(B[free][:, held] @ Q[held]))
    return Q, G
def lighter(P, F, to): import fast_simplification as fs; q, _ = weld(P, F); a, b = fs.simplify(q.astype(np.float32), _.astype(np.int32), target_count=to, agg=3); return a.astype(float), b
def tree(P, F): return BVHTree.FromPolygons(P.tolist(), F.tolist())
def ring(t, at, axis, ahead, n, far=0.4, off=0.0, outside=False):
    """Points round `at`, where rays from outside towards the axis meet the skin `t`; the first lies towards `ahead`."""
    a = unit(axis); u = np.asarray(ahead, float); u = unit(u - a * (u @ a)); v = np.cross(a, u); o = []
    for x in np.linspace(0, 2 * np.pi, n, endpoint=False): d = u * np.cos(x) + v * np.sin(x); h = (t.ray_cast(Vector(at + d * far), Vector(-d), far) if outside else t.ray_cast(Vector(at), Vector(d), far))[0]; o.append(np.array(h) + d * off if h is not None else np.full(3, np.nan))
    o = np.array(o); bad = np.isnan(o[:, 0])
    if bad.any(): i = np.arange(n); o[bad] = np.stack([np.interp(i[bad], i[~bad], o[~bad, k], period=n) for k in range(3)], 1)
    return o
def dome(at, n, r, high):
    n = unit(n); u = unit(np.cross(n, [0.3, 0.2, 0.9])); v = np.cross(n, u); rows = [[at + r * np.cos(e) * (np.cos(x) * u + np.sin(x) * v) + n * high * np.sin(e) for x in np.linspace(0, 2 * np.pi, 12, endpoint=False)] for e in (-0.25, 0.25, 0.75, 1.15, 1.5)]; return grid(np.array(rows))
low, high = {}, {}   # name: list of (P, F, what it is made of)
def add(to, name, P, F, stuff): to.setdefault(name, []).append((np.asarray(P, float), np.asarray(F, int), stuff))
def strap(name, line, N, wide, thick, closed=True, studs=0.0135, stud=0.0033, both=True):
    """A strap along `line`, with `N` pointing off the cloth: into both; its studs into the fine one alone."""
    L, N = np.asarray(line, float), np.asarray(N, float); N /= np.linalg.norm(N, axis=1, keepdims=True); d = (np.roll(L, -1, 0) - np.roll(L, 1, 0)) if closed else np.gradient(L, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); S = np.cross(N, d)
    for to, shape in ((low, [(-1, -0.6), (-0.94, 1), (0.94, 1), (1, -0.6)]), (high, [(-1, -0.6), (-0.99, 0.55), (-0.93, 0.95), (-0.86, 1), (-0.80, 0.80), (-0.74, 1), (0.74, 1), (0.80, 0.80), (0.86, 1), (0.93, 0.95), (0.99, 0.55), (1, -0.6)])):
        if to is high or both: P, F = grid(np.array([L + S * a * wide / 2 + N * b * thick for a, b in shape]), closed); add(to, name, P, F, "strap")
    if not studs: return
    P = np.r_[L, L[:1]] if closed else L; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; many = max(1, round(s[-1] / studs)); NN = np.r_[N, N[:1]] if closed else N
    for x in (np.arange(many) + 0.5) / many * s[-1]: at, n = (np.array([np.interp(x, s, q[:, k]) for k in range(3)]) for q in (P, NN)); add(high, name, *dome(at + unit(n) * thick, n, stud, stud * 0.62), "metal")
def one_skin(sheets, box, step=0.0035):
    """One closed skin round open sheets (points, faces) that lie side by side or over each other with gaps between, inside `box` (lowest, highest corner)."""
    from scipy.ndimage import binary_dilation, binary_erosion, binary_fill_holes, gaussian_filter; from scipy.spatial import cKDTree; from skimage.measure import marching_cubes
    lo, hi = np.array(box[0], float), np.array(box[1], float); size = np.ceil((hi - lo) / step).astype(int); full = np.zeros(size, bool); pts = []
    for P, F in sheets:
        A = P[F]; many = np.maximum(2, np.ceil(np.linalg.norm(A - np.roll(A, 1, 1), axis=2).max(1) / (step * 0.7)).astype(int) + 1)
        for m in np.unique(many): i, j = np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 1, m), indexing="ij"); k = i + j < 1.0001; w = np.stack([i[k], j[k], 1 - i[k] - j[k]], 1); pts.append(np.einsum("wk,fkc->fwc", w, A[many == m]).reshape(-1, 3))
    pts = np.concatenate(pts); i = np.floor((pts - lo) / step).astype(int); i = i[((i >= 0) & (i < size)).all(1)]; full[tuple(i.T)] = True; full = binary_dilation(full, iterations=2); solid = full.copy()
    for axis in (0, 2):   # (every slice across an arm, and across the body, is a closed ring)
        for k in range(size[axis]): at_ = (slice(None),) * axis + (k,); solid[at_] |= binary_fill_holes(full[at_])
    solid = binary_erosion(solid, iterations=2, border_value=1); v, f, _, _ = marching_cubes(np.pad(gaussian_filter(solid.astype(np.float32), 1.0), 1), 0.5); v = lo + (v - 0.5) * step; f = f.astype(int); n = normals(v, f)
    if (np.cross(v[f[:, 1]], v[f[:, 2]]) * v[f[:, 0]]).sum() < 0: f = f[:, ::-1]; n = -n
    d, k = cKDTree(pts).query(v, workers=-1); go = ((pts[k] - v) * n).sum(1) * (d < step * 2); return eased(v + n * go[:, None], f, 6, 0.5), f
