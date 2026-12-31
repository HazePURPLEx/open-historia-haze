# Open Historia — made worlds: shapes for places whose light is worked out beforehand (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# All as arrays, in metres: x to the right, y ahead, z up. One Net holds everything: points, where they face, colour, what they are made of, how rough, the light they give of themselves, and how much the wind moves them.
import numpy as np

# What a point is made of. street.js draws each of them.
CLAY, GOLD, GLOW, LEAF, GLASS, PANES, STONE, SHELL, STEEL, ROCK, PEARL = range(11)
TAU = np.pi * 2


def lin(h):
    if not isinstance(h, str): return np.asarray(h, float)
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def unit(v, axis=-1): return v / np.maximum(np.linalg.norm(v, axis=axis, keepdims=True), 1e-9)
def mix(a, b, k): return a + (b - a) * k
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


class Net:
    def __init__(self, seed=1): self.parts = []; self.frames = []; self.r = np.random.default_rng(seed); self.zone = 0; self.fine = 1.   # (fine: how close together the points of bent sheets lie)

    # Where the next shapes stand: turned by `turn` round z, made `k` times as large, put to `at`.
    def push(self, at=(0, 0, 0), turn=0., k=1., roll=0.): self.frames.append((np.array(at, float), turn, k, roll)); return self
    def pop(self): self.frames.pop(); return self
    def world(self, p, n):
        for at, t, k, o in reversed(self.frames):
            if o: c, s = np.cos(o), np.sin(o); m = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); p, n = p @ m, n @ m
            c, s = np.cos(t), np.sin(t); m = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); p = (p * k) @ m + at; n = n @ m
        return p, n

    def add(self, p, n, t, dye, mat=CLAY, rough=.45, glow=None, uv=None, sway=None, same=None):
        m = len(p); p, n = self.world(np.asarray(p, float), np.asarray(n, float)); full = lambda v, w: np.broadcast_to(np.asarray(v, float), (m, w)).astype("f") if w > 1 else np.broadcast_to(np.asarray(v, float), (m,)).astype("f")
        self.parts.append(dict(p=p.astype("f"), n=unit(n).astype("f"), t=np.asarray(t, "i4"), dye=full(lin(dye), 3), mat=np.full(m, mat, "u1"), rough=full(rough, 1), glow=full(0 if glow is None else glow, 3), uv=(np.zeros((m, 2), "f") if uv is None else np.asarray(uv, "f")), sway=full(0 if sway is None else sway, 1), zone=np.full(m, self.zone, "u1"), same=(np.zeros(m, "i4") if same is None else same.astype("i4")))); return self

    def sheet(self, at, nu, nv, dye, mat=CLAY, flip=False, rough=.45, glow=None, sway=None, uv=None, two=False, shut=False, lit=None):
        """A bent sheet: at(u, v) -> x, y, z (arrays). dye, glow and sway may be functions of (u, v) too. shut: its two ends in u meet. lit(i, j): in which row of points (0 to nu) each takes its light, for grooves."""
        if self.fine != 1. and lit is None: nu, nv = (k if k < 7 else max(6, int(round(k * self.fine))) for k in (nu, nv))
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); f = lambda a, b: np.stack(np.broadcast_arrays(*[np.asarray(c, float) for c in at(a, b)], a)[:3], -1).astype(float); p = f(u, v); e = 1e-3
        wrap = (lambda a: a) if shut else (lambda a: np.clip(a, 0, 1)); n = np.cross(f(wrap(u + e), v) - f(wrap(u - e), v), f(u, np.clip(v + e, 0, 1)) - f(u, np.clip(v - e, 0, 1))); bad = np.linalg.norm(n, axis=-1) < 1e-10
        if bad.any(): q = f(np.clip(u, .004, .996), np.clip(v, .004, .996)); a, b = np.clip(u, .004, .996), np.clip(v, .004, .996); n2 = np.cross(f(a + e, b) - f(a - e, b), f(a, b + e) - f(a, b - e)); n[bad] = n2[bad]
        n = unit(n) * (-1 if flip else 1); i = np.arange((nu + 1) * (nv + 1)).reshape(nu + 1, nv + 1); a, b, c, d = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); t = np.concatenate([np.stack([a, b, d], 1), np.stack([a, d, c], 1)]); t = t[:, ::-1] if flip else t
        call = lambda w, wide: None if w is None else (np.stack(np.broadcast_arrays(*w(u, v), u)[:3], -1).reshape(-1, 3) if wide == 3 else np.broadcast_to(w(u, v), u.shape).reshape(-1)) if callable(w) else w
        return self.add(p.reshape(-1, 3), n.reshape(-1, 3), t, call(dye, 3) if callable(dye) else dye, mat, call(rough, 1), call(glow, 3), np.stack(uv(u, v), -1).reshape(-1, 2) if uv else np.stack([u, v], -1).reshape(-1, 2), call(sway, 1), None if lit is None else (i[lit(np.arange(nu + 1))] - i).ravel())

    def tube(self, path, r, sides, dye, mat=GOLD, rough=.28, glow=None, shut=False, sway=None, flat=1.):
        """A round bar along points; r: a number or one for each point; flat: pressed together across."""
        q = np.asarray(path, float); m = len(q); r = np.broadcast_to(np.asarray(r, float), (m,)); d = unit(np.roll(q, -1, 0) - np.roll(q, 1, 0)) if shut else unit(np.gradient(q, axis=0)); a = np.zeros_like(q); up = np.array([0, 0, 1.]) if abs(d[0, 2]) < .9 else np.array([1., 0, 0]); a[0] = unit(np.cross(d[0], up))
        for i in range(1, m): a[i] = unit(a[i - 1] - d[i] * np.dot(a[i - 1], d[i]))
        b = np.cross(d, a); w = np.linspace(0, TAU, sides + 1); n = a[:, None] * np.cos(w)[None, :, None] + b[:, None] * np.sin(w)[None, :, None] * flat; p = q[:, None] + n * r[:, None, None]
        rows = m + (1 if shut else 0); 
        if shut: p, n = np.concatenate([p, p[:1]]), np.concatenate([n, n[:1]])
        i = np.arange(rows * (sides + 1)).reshape(rows, sides + 1); s, t, c, e = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); tri = np.concatenate([np.stack([s, c, e], 1), np.stack([s, e, t], 1)]); long = np.linspace(0, 1, rows); uv = np.stack(np.broadcast_arrays(w[None, :] / TAU, long[:, None]), -1).reshape(-1, 2)
        return self.add(p.reshape(-1, 3), n.reshape(-1, 3), tri, dye, mat, rough, glow, uv, None if sway is None else np.repeat(np.concatenate([np.broadcast_to(sway, (m,)), np.broadcast_to(sway, (m,))[:1]])[:rows], sides + 1))

    def lathe(self, rows, sides, dye, mat=CLAY, at=(0, 0, 0), rough=.45, glow=None, evened=None, ruffle=None):
        """A turned thing: rows of (height, radius)."""
        q = np.array(rows, float); 
        if evened: s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); k = np.linspace(0, s[-1], evened + 1); q = np.stack([np.interp(k, s, q[:, 0]), np.interp(k, s, q[:, 1])], 1)
        m = len(q) - 1; x0, y0, z0 = at
        def f(u, v): j = v * m; h, r = np.interp(j, np.arange(m + 1), q[:, 0]), np.interp(j, np.arange(m + 1), q[:, 1]); r = r * (ruffle(u, v) if ruffle else 1); return x0 + np.cos(u * TAU) * r, y0 + np.sin(u * TAU) * r, z0 + h
        return self.sheet(f, sides, m, dye, mat, rough=rough, glow=glow, shut=True)

    def ball(self, at, r, dye, mat=CLAY, n=12, rough=.4, glow=None, k=(1, 1, 1)):
        x0, y0, z0 = at; return self.sheet(lambda u, v: (x0 + r * k[0] * np.cos(u * TAU) * np.sin(v * np.pi), y0 + r * k[1] * np.sin(u * TAU) * np.sin(v * np.pi), z0 - r * k[2] * np.cos(v * np.pi)), n * 2, n, dye, mat, rough=rough, glow=glow, shut=True)

    def box(self, at, size, r=.03, dye="#eee", mat=CLAY, n=3, rough=.45, glow=None, turn=0., even=0):
        """A box with round edges; `at` is its middle; even: so many metres between its points on the flat parts (for light)."""
        h = np.array(size, float) / 2; r = min(r, h.min() * .999); self.push(at, turn)
        for ax in range(3):
            i, j = (ax + 1) % 3, (ax + 2) % 3
            for s in (-1, 1):
                line = lambda l: np.unique(np.concatenate([-l + r - r * np.cos(np.linspace(0, np.pi / 2, n + 1)), np.linspace(-l + r, l - r, max(2, int(np.ceil(2 * l / even)) + 1 if even else 2)), l - r + r * np.sin(np.linspace(0, np.pi / 2, n + 1))]).round(6)); a, b = line(h[i]), line(h[j]); A, B_ = np.meshgrid(a, b, indexing="ij"); q = np.zeros(A.shape + (3,)); q[..., ax] = s * h[ax]; q[..., i] = A; q[..., j] = B_; c = np.clip(q, -(h - r), h - r); d = unit(q - c); p = c + d * r; g = np.arange(A.size).reshape(A.shape); w, x, y, z = g[:-1, :-1].ravel(), g[1:, :-1].ravel(), g[:-1, 1:].ravel(), g[1:, 1:].ravel(); t = np.concatenate([np.stack([w, x, z], 1), np.stack([w, z, y], 1)]); self.add(p.reshape(-1, 3), d.reshape(-1, 3), t if s > 0 else t[:, ::-1], dye, mat, rough, glow, np.stack([A, B_], -1).reshape(-1, 2))
        return self.pop()

    def many(self, shape, at, ahead, up, size, dye, mat=LEAF, rough=.35, sway=0., glow=None, tip=None, bow=None):
        """One small shape many times over. shape: (points with x across, y along, z out; triangles; normals; shade for each point). ahead, up: which way each lies."""
        p, t, n, k = shape; m = len(at); at, a, w = np.asarray(at, float), unit(np.asarray(ahead, float)), np.asarray(up, float); x = unit(np.cross(a, w)); w = np.cross(x, a); s = np.broadcast_to(np.asarray(size, float), (m,))[:, None, None]; put = lambda q: q[None, :, 0:1] * x[:, None] + q[None, :, 1:2] * a[:, None] + q[None, :, 2:3] * w[:, None]
        P = at[:, None] + put(p) * s; N = put(n); T = (t[None] + (np.arange(m) * len(p))[:, None, None]).reshape(-1, 3); dye = np.broadcast_to(np.asarray(dye, float), (m, 3)); D = dye[:, None] * k[None, :, None] if tip is None else mix(dye[:, None], np.asarray(tip)[None, None], np.clip(k, 0, 1)[None, :, None]); sw = np.broadcast_to(np.asarray(sway, float), (m,))[:, None] * np.ones(len(p))[None]
        return self.add(P.reshape(-1, 3), N.reshape(-1, 3), T, D.reshape(-1, 3), mat, rough, glow, np.tile(p[:, :2] + [1, 0], (m, 1)), sw.reshape(-1), np.tile(len(p) - 1 - np.arange(len(p)), m) if len(p) < 9 else None)   # (A small leaf takes its light at its last point, in its middle.)

    def joined(self, keep=None):
        some = [q for q in self.parts if keep is None or keep(q)]; at = np.cumsum([0] + [len(q["p"]) for q in some]); out = {key: np.concatenate([q[key] for q in some]) for key in some[0] if key != "t"}; out["t"] = np.concatenate([q["t"] + o for q, o in zip(some, at)]); return out


def leaf(nu=2, nv=4, wide=.36, fold=.18, droop=.25, shape=None, notch=0.):
    """One leaf along y, its stem at 0: folded along its middle and bent down to its tip."""
    u, v = np.meshgrid(np.linspace(-1, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); w = (shape(v) if shape else np.sin(np.pi * np.clip(v, 0, 1) ** .75) ** .85 * (1 - .15 * v)) * wide; w = np.maximum(w, .004); x = u * w; y = v - notch * np.abs(u) * (1 - v) * .5; z = np.abs(u) * w * fold * 2 - droop * v ** 2; p = np.stack([x, y, z], -1); du = np.gradient(p, axis=0); dv = np.gradient(p, axis=1); n = unit(np.cross(du, dv)); i = np.arange(u.size).reshape(u.shape); a, b, c, d = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); t = np.concatenate([np.stack([a, b, d], 1), np.stack([a, d, c], 1)]); k = .80 + .25 * v + .28 * (np.abs(u) < .01); return p.reshape(-1, 3), t, n.reshape(-1, 3), k.ravel()
