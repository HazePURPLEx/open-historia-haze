"""What suit.py shapes with: distances in metres, on points (n, 3) of float32. Under 0 is inside."""
import json, os
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

F = np.float32
def v(*c): return np.array(c, F)
def unit(a): return a / np.linalg.norm(a)
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * 0.25
def smax(a, b, k): return -smin(-a, -b, k)
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def box(p, at, half, r=0.01, turn=None):
    q = p - v(*at)
    if turn is not None: q = q @ turn
    q = np.abs(q) - (v(*half) - F(r)); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - F(r)
def rod(p, a, b, r, r2=None):
    a, b = v(*a), v(*b); d = b - a; t = np.clip((p - a) @ d / (d @ d), 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1) - (r if r2 is None else r + (r2 - r) * t)
def disc(p, at, way, r, half, e=0.003):
    q = p - v(*at); w = unit(v(*way)); h = q @ w; far = np.linalg.norm(q - h[:, None] * w, axis=1); return smax(far - r, np.abs(h) - half, e)
def ring(p, at, way, r, tube, flat=1.0):
    q = p - v(*at); w = unit(v(*way)); h = q @ w; far = np.linalg.norm(q - h[:, None] * w, axis=1); return np.hypot(far - r, h / flat) - tube
def tube(p, pts, r):
    """A hose through some places, in a soft bend."""
    pts = np.array(pts, F); n = 14; out = []
    for k in range(len(pts) - 1):
        a, b, c, d = pts[max(0, k - 1)], pts[k], pts[k + 1], pts[min(len(pts) - 1, k + 2)]
        for t in np.linspace(0, 1, n, endpoint=k == len(pts) - 2): out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out = np.array(out, F); far, i = cKDTree(out).query(p, workers=-1); j = np.clip(i, 1, len(out) - 1); best = np.full(len(p), 9, F); along = np.zeros(len(p), F); run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]
    for q in (j - 1, np.minimum(j, len(out) - 2)):
        a, d = out[q], out[q + 1] - out[q]; t = np.clip(((p - a) * d).sum(1) / (d * d).sum(1), 0, 1); f = np.linalg.norm(p - a - t[:, None] * d, axis=1); m = f < best; best[m] = f[m]; along[m] = (run[q] + t * np.linalg.norm(d, axis=1))[m]
    return best - r, along

class Body:
    """The body as a distance: how far a place is from the skin, evened out so that it spans the small hollows."""
    def __init__(self, path, h=0.005, reach=0.13, even=0.011):
        d = json.load(open(path)); self.d = d; kept = f"{path}.{h}.{even}.npy" # (kept beside it: it takes a while)
        P = np.array(d["pos"], F).reshape(-1, 3); T = np.array(d["tri"]).reshape(-1, 3); self.P, self.T = P, T
        self.J = {b: np.array(j[:3], F) for b, j in zip(d["bones"], np.array(d["joints"]).reshape(-1, 6))}; self.J6 = {b: j for b, j in zip(d["bones"], np.array(d["joints"]).reshape(-1, 6))}; self.si = np.array(d["si"]).reshape(-1, 4); self.sw = np.array(d["sw"], F).reshape(-1, 4) / 255; self.bones = d["bones"]
        c = P[T]; n = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); N = np.zeros_like(P)
        for k in range(3): np.add.at(N, T[:, k], n)
        self.N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); used = np.unique(T); S = np.r_[P[used], c.mean(1)]; M = np.r_[self.N[used], n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)]
        self.lo = v(-0.06, -0.09, -0.24); self.h = h; size = (np.array([0.80, 2.05, 0.66]) / h).astype(int); at = np.stack(np.meshgrid(*[np.arange(s) for s in size], indexing="ij"), -1).reshape(-1, 3) * F(h) + self.lo
        (self.tree, self.used) = (cKDTree(P[used]), used)
        if os.path.exists(kept): self.raw, self.f = np.load(kept); return
        tree = cKDTree(S); far, i = tree.query(at, k=6, distance_upper_bound=reach, workers=-1); ok = np.isfinite(far[:, 5]); f = np.full(len(at), reach, F); j = i[ok]; q = at[ok][:, None] - S[j]; side = ((q * M[j]).sum(2) / np.maximum(far[ok], 1e-6)).sum(1); near = np.abs((q[:, 0] * M[j[:, 0]]).sum(1)) * 0.5 + far[ok][:, 0] * 0.5
        f[ok] = np.where(side >= 0, near, -near); hole = ~ok & np.zeros(len(at), bool); f[hole] = -reach; self.raw = f.reshape(size); self.f = gaussian_filter(self.raw, even / h); np.save(kept, np.stack([self.raw, self.f]))
    def __call__(self, p, raw=False):
        q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return map_coordinates(self.raw if raw else self.f, ((q - self.lo) / self.h).T, order=1, mode="nearest").astype(F)

class Limb:
    """Along a limb from a to b: `t` metres from a, `a` how far round it (radians, 0 towards `front`), `r` how far from its middle."""
    def __init__(self, a, b, front): self.a, self.b = a, b; self.long = float(np.linalg.norm(b - a)); self.w = unit(b - a); f = v(*front); self.u = unit(f - (f @ self.w) * self.w); self.s = np.cross(self.w, self.u)
    def __call__(self, p): q = p - self.a; t = q @ self.w; x, y = q @ self.u, q @ self.s; return t, np.arctan2(y, x), np.hypot(x, y)

def shape(f, lo, hi, h):
    """The surface of f in a box, as points and triangles."""
    n = np.ceil((np.array(hi) - lo) / h).astype(int) + 1; axes = [lo[k] + np.arange(n[k]) * h for k in range(3)]; out = np.empty(n, F)
    for k in range(0, n[0], 24): g = np.stack(np.meshgrid(axes[0][k:k + 24], axes[1], axes[2], indexing="ij"), -1).reshape(-1, 3).astype(F); out[k:k + 24] = f(g).reshape(-1, n[1], n[2])
    if out.min() > 0 or out.max() < 0: return np.zeros((0, 3), F), np.zeros((0, 3), int)
    V, T, _, _ = marching_cubes(out, 0, spacing=(h, h, h)); return (V + np.array(lo)).astype(F), T
