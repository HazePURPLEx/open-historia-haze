"""What furniture is built from: boxes with soft edges, turned shapes, bent tubes, cushions, panels. A Mesh gathers them: corners in metres, a colour, what each is made of."""
import numpy as np
RAD = np.pi / 180
rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]

class Mesh:
    def __init__(self): self.v, self.f, self.uv, self.c, self.k, self.s, self.n = [], [], [], [], [], [], 0
    def add(self, v, f, kind, colour, uv=None, crease=38):
        v, f = np.asarray(v, float).reshape(-1, 3), np.asarray(f, int)
        if f.shape[1] == 4: f = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
        a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; ok = np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-10; f = f[ok]
        self.v.append(v); self.f.append(f + self.n); self.uv.append(np.full((len(v), 2), np.nan) if uv is None else np.asarray(uv, float)); self.c.append(np.tile(rgb(colour), (len(v), 1))); self.k += [kind] * len(f); self.s += [crease] * len(f); self.n += len(v); return self
    def join(self, m, at=(0, 0, 0), yaw=0, tip=(0, 0, 0), size=1):
        """Another mesh, turned (tip: x then z, then yaw about up) and put there."""
        R = rot(*tip) ; R = rot(0, yaw) @ R
        for v, uv, c in zip(m.v, m.uv, m.c): self.v.append(v @ R.T * size + np.array(at)); self.uv.append(uv); self.c.append(c)
        self.f += [f + self.n for f in m.f]; self.k += m.k; self.s += m.s; self.n += m.n; return self
    def baked(self):
        """Corners as they are drawn: split where the surface turns sharply or a material or a UV side changes. → dict"""
        V, F, UV, C = np.concatenate(self.v), np.concatenate(self.f), np.concatenate(self.uv), np.concatenate(self.c); K, S = np.array(self.k), np.array(self.s, float)
        N = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); A = np.linalg.norm(N, axis=1, keepdims=True); U = N / np.maximum(A, 1e-20); key = np.round(V * 2e4).astype(np.int64); _, at = np.unique(key, axis=0, return_inverse=True); at = at.ravel()
        order = np.argsort(at[F].ravel(), kind="stable"); who = at[F].ravel()[order]; cut = np.flatnonzero(np.diff(who)) + 1; near = np.split(order, cut); nor = np.zeros((len(F) * 3, 3))
        for g in near:
            t = g // 3; u = U[t]; w = N[t]; lim = np.cos(S[t] * RAD); m = (u @ u.T) >= lim[:, None]; nor[g] = m @ w
        nor /= np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-20); p, col, uv = V[F].reshape(-1, 3), C[F].reshape(-1, 3), UV[F].reshape(-1, 2)
        bare = np.isnan(uv[:, 0]); side = np.argmax(np.abs(np.repeat(U, 3, 0)), 1); own = np.stack([np.where(side == 0, p[:, 2], p[:, 0]), np.where(side == 1, p[:, 2], p[:, 1])], 1); uv = np.where(bare[:, None], own, uv)
        kind = np.repeat(K, 3); names = sorted(set(K.tolist())); ki = np.array([names.index(k) for k in kind]); q = np.concatenate([np.round(p * 1e5), np.round(nor * 60), np.round(uv * 1e4), col, ki[:, None]], 1).astype(np.int64); _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); inv = inv.ravel().reshape(-1, 3)
        return dict(p=p[first], n=nor[first], uv=uv[first], c=col[first], groups=[(k, inv[K == k]) for k in names])

def rot(x=0, y=0, z=0):
    x, y, z = x * RAD, y * RAD, z * RAD; cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])

def box(at, size, kind, colour, r=.006, seg=1, bend=None, grain=None):
    """A box about its middle `at`, its edges rounded by r. `bend(p)`: moves its corners afterwards. `grain`: which way (0, 1, 2) the wood runs."""
    m, half = Mesh(), np.array(size, float) / 2; r, seg = min(r, half.min() * .999), min(seg, 3); fine = bend is not None
    def ticks(h): e = [-h + r * (1 - np.cos(a)) for a in np.linspace(0, np.pi / 2, seg + 1)] if r > 0 else [-h]; mid = list(np.linspace(-h + r, h - r, (max(2, int(h * 2 / .07)) if fine else 2)))[1:-1]; return np.array(e + mid + [-x for x in e[::-1]])
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3; B, C = np.meshgrid(ticks(half[b]), ticks(half[c]), indexing="ij"); nb, nc = B.shape
        for s in (-1, 1):
            p = np.zeros((nb * nc, 3)); p[:, a] = s * half[a]; p[:, b] = B.ravel(); p[:, c] = C.ravel(); inner = np.clip(p, -(half - r), half - r); d = p - inner; L = np.linalg.norm(d, axis=1, keepdims=True)
            q = np.where(L > 1e-9, inner + d / np.maximum(L, 1e-9) * r, p); i = np.arange((nb - 1) * nc).reshape(nb - 1, nc)[:, :-1].ravel(); f = np.stack([i, i + nc, i + nc + 1, i + 1], 1); f = f if s > 0 else f[:, ::-1]
            uv = None
            if grain is not None: o = [x for x in range(3) if x != a]; u = grain if grain in o else o[0]; w = [x for x in o if x != u][0]; uv = np.stack([q[:, u] + at[0] * 1.7 + at[1], q[:, w] + a * .21 + at[2]], 1)
            if bend: q = bend(q)
            m.add(q + np.array(at), f, kind, colour, uv, 60)
    return m

def turned(profile, kind, colour, n=28, at=(0, 0, 0), crease=38, squash=None):
    """A shape turned about its upright: profile [[radius, height] ...] from the bottom up, outside first."""
    p = np.array(profile, float); n = n if p[:, 0].max() > .07 else min(n, 14); a = np.linspace(0, 2 * np.pi, n + 1); v = np.stack([np.outer(p[:, 0], np.sin(a)), np.outer(p[:, 1], np.ones(n + 1)), np.outer(p[:, 0], np.cos(a))], 2).reshape(-1, 3); k = len(p)
    if squash: v = squash(v)
    i = (np.arange(k - 1)[:, None] * (n + 1) + np.arange(n)).ravel(); f = np.stack([i, i + 1, i + n + 2, i + n + 1], 1); run = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); R = max(p[:, 0].max(), .01)
    return Mesh().add(v + np.array(at), f, kind, colour, np.stack([np.tile(a * R, k), np.repeat(run, n + 1)], 1), crease)

def tube(path, r, kind, colour, n=8, ends=True, closed=False):
    """A round bar along a path; r may change along it."""
    P = np.array(path, float); k = len(P); r = np.broadcast_to(r, k); T = np.gradient(P, axis=0) if not closed else np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9); up = np.array([0, 1., 0]) if abs(T[0][1]) < .9 else np.array([1., 0, 0]); x = np.cross(up, T[0]); x /= np.linalg.norm(x); a = np.linspace(0, 2 * np.pi, n + 1); v = []
    for i in range(k): x = x - T[i] * (x @ T[i]); x /= np.linalg.norm(x); y = np.cross(T[i], x); v.append(P[i] + r[i] * (np.outer(np.cos(a), x) + np.outer(np.sin(a), y)))
    v = np.concatenate(v); m = k if closed else k - 1; i = (np.arange(m)[:, None] * (n + 1) + np.arange(n)).ravel(); f = np.stack([i, i + 1, i + n + 2, i + n + 1], 1) % (k * (n + 1)); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); out = Mesh().add(v, f, kind, colour, np.stack([np.repeat(L, n + 1), np.tile(a * r.max(), k)], 1), 50)
    if ends and not closed:
        for j, s in ((0, -1), (k - 1, 1)): ring = v[j * (n + 1):(j + 1) * (n + 1) - 1]; c = np.concatenate([ring, [P[j]]]); q = np.arange(n); f = np.stack([q, (q + 1) % n, np.full(n, n)], 1); out.add(c, f if s > 0 else f[:, ::-1], kind, colour)
    return out

def cushion(size, kind, colour, puff=.5, seam=None, n=18, pinch=.10, sag=0, r=.05, below=False):
    """An upholstered cushion lying flat about its middle: size (wide, thick, deep). puff: how much of its thickness is dome; r: how round its corners; seam: the colour of the cord round its edge."""
    n = min(n, 14); w, h, d = np.array(size, float) / 2; m = Mesh(); t = np.sin(np.linspace(-np.pi / 2, np.pi / 2, n + 1)); X, Z = np.meshgrid(t, t, indexing="ij"); shape = lambda x: x
    e = lambda x: 1 - np.abs(x) ** 2.6; dome = (np.clip(e(X), 0, 1) * np.clip(e(Z), 0, 1)) ** .42; k = r / min(w, d); cx, cz = np.clip(X * w, -(w - r), w - r), np.clip(Z * d, -(d - r), d - r); dx, dz = X * w - cx, Z * d - cz; L = np.maximum(np.maximum(np.abs(dx), np.abs(dz)), 1e-9) / np.maximum(np.hypot(dx, dz), 1e-9); L = np.where((np.abs(dx) > 0) & (np.abs(dz) > 0), L, 1); x, z = cx + dx * L, cz + dz * L
    x = x * (1 - pinch * .5 * (Z ** 2) * (np.abs(X) ** 3)); z = z * (1 - pinch * .5 * (X ** 2) * (np.abs(Z) ** 3)); i = np.arange(n * (n + 1)).reshape(n, n + 1)[:, :-1].ravel(); f = np.stack([i, i + 1, i + n + 2, i + n + 1], 1); wall = h * (1 - puff)
    for s in ((1, -1) if below or puff > .8 else (1,)):
        y = s * (wall + (h - wall) * dome) - (sag * dome ** 2 if s > 0 else 0); y = np.where(np.isclose(np.maximum(np.abs(X), np.abs(Z)), 1), s * wall, y); v = np.stack([x, y, z], 2).reshape(-1, 3); m.add(v, f if s > 0 else f[:, ::-1], kind, colour, np.stack([x, z], 2).reshape(-1, 2), 70)
    j = np.concatenate([np.arange(n) * (n + 1), n * (n + 1) + np.arange(n), (n - np.arange(n)) * (n + 1) + n, n - np.arange(n)]); ring = np.stack([x, z], 2).reshape(-1, 2)[j]; q = len(j); hs = np.linspace(-1, 1, 5); belly = 1 + .035 * np.cos(hs * np.pi / 2) * (wall > .01)
    v = np.concatenate([np.stack([ring[:, 0] * b, np.full(q, wall * a), ring[:, 1] * b], 1) for a, b in zip(hs, belly)]); a = (np.arange(4)[:, None] * q + np.arange(q)).ravel(); b = (np.arange(4)[:, None] * q + (np.arange(q) + 1) % q).ravel(); run = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(ring, axis=0), axis=1))])
    if wall > .002: m.add(v, np.stack([a, a + q, b + q, b], 1), kind, colour, np.stack([np.tile(run, 5), np.repeat(hs * wall, q)], 1), 70)
    if seam:
        for s in ((1, -1) if below else (1,) if wall > .012 else (0,)): m.join(tube(np.stack([ring[:, 0] * 1.004, np.full(q, s * wall), ring[:, 1] * 1.004], 1), .0042, kind, seam, 5, closed=True))
    return m

def panel(a, b, c, d, kind, colour, uv=None): return Mesh().add([a, b, c, d], [[0, 1, 2, 3]], kind, colour, uv)
def curve(pts, n=10):
    """A smooth line through a few points."""
    P = np.array(pts, float); Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); out = []
    for i in range(len(P) - 1):
        a, b, c, d = Q[i:i + 4]
        for t in np.linspace(0, 1, n, endpoint=False): out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [P[-1]])
