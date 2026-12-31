# Open Historia — London: the shapes its places are put together from (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# On top of made-worlds/street/clay.py: x to the right, y ahead, z up, metres. `sway` of its Net says here how much rain lies on a thing (0 inside, 1 in the open). Places of pictures (uv) are metres.
import gzip
import json
import os
import sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "made-worlds", "street"))
from clay import Net, lin, mix, smooth, unit, TAU  # noqa: E402

# What a thing is made of: 1 to 10 are the squares of skins.py in their order. look.js knows the same numbers.
PAINT, STOCK, RED, RENDER, ASPHALT, SLAB, SLATE, BOARDS, TILE, PLASTER, GRANITE, METAL, SIGN, PRINT, GLOW, PANES, GLASS, ROAD, CLOTH, FLOOD = range(20)


class Town(Net):
    """`wet`: how much rain lies on what comes next. `lamps`: [where, power, colour, size, inside]."""
    def __init__(self, seed=1): super().__init__(seed); self.wet = 1.; self.lamps = []; self.stops = []

    def add(self, *a, **k):
        if len(a) > 8 and a[8] is None: a = (*a[:8], self.wet, *a[9:])
        elif len(a) < 9 and k.get("sway") is None: k["sway"] = self.wet
        mat = a[4] if len(a) > 4 else k.get("mat", 0)
        if getattr(self, "own", False) and 1 <= mat <= 10:
            uv = self.skinned(np.asarray(a[0], float), np.asarray(a[1], float)); a = (*a[:7], uv, *a[8:]) if len(a) > 7 else a
            if len(a) <= 7: k["uv"] = uv
        return super().add(*a, **k)

    # (A bent sheet or a box has no place on a skin of its own: it takes it from where it lies, in metres, looked at from the side it faces.)
    def sheet(self, *a, **k): self.own = True; super().sheet(*a, **k); self.own = False; return self
    def box(self, *a, **k): self.own = True; super().box(*a, **k); self.own = False; return self
    def skinned(self, p, n):
        a = np.abs(n); up = a[:, 2] >= np.maximum(a[:, 0], a[:, 1]) - 1e-6; side = ~up & (a[:, 0] > a[:, 1]); return np.where(up[:, None], p[:, [0, 1]], np.where(side[:, None], p[:, [1, 2]], p[:, [0, 2]]))

    def put(self, p): return self.world(np.array([p], float), np.array([[0, 0, 1.]]))[0][0]
    def lamp(self, at, power, colour=(1., .72, .42), size=.08, inside=False): self.lamps.append((self.put(at), power, tuple(colour), size, inside)); return self

    def face(self, a, b, c, d, dye, mat=PAINT, rough=.6, glow=None, uv=None, even=0, on=(0, 0)):
        """Four corners, seen from the side where they go round against the clock. even: so many metres between its points. uv: ((u0, v0), (u1, v1)) of a picture, else metres."""
        a, b, c, d = (np.array(q, float) for q in (a, b, c, d)); w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); nu, nv = (max(1, int(np.ceil(l / even))) if even else 1 for l in (w, h)); u, v = (q.ravel() for q in np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij")); U, V = u[:, None], v[:, None]
        p = (a * (1 - U) + b * U) * (1 - V) + (d * (1 - U) + c * U) * V; n = unit(np.cross(b - a, d - a)); i = np.arange((nu + 1) * (nv + 1)).reshape(nu + 1, nv + 1); q, r, s, t = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel()
        at = np.stack([u * w + on[0], v * h + on[1]], 1) if uv is None else np.stack([mix(uv[0][0], uv[1][0], u), mix(uv[0][1], uv[1][1], v)], 1); return self.add(p, np.tile(n, (len(p), 1)), np.concatenate([np.stack([q, r, s], 1), np.stack([q, s, t], 1)]), dye, mat, rough, glow, at)

    def block(self, x0, x1, y0, y1, z0, z1, dye, mat=PAINT, rough=.6, glow=None, even=0, skip=""):
        """A plain box. skip: sides nobody sees, of f(ront, low y) b(ack) l(eft) r(ight) t(op) u(nder)."""
        f = lambda *q, on=(0, 0): self.face(*q, dye, mat, rough, glow, even=even, on=on)
        if "f" not in skip: f((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), on=(x0, z0))
        if "b" not in skip: f((x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1), on=(-x1, z0))
        if "l" not in skip: f((x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1), on=(-y1, z0))
        if "r" not in skip: f((x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1), on=(y0, z0))
        if "t" not in skip: f((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1), on=(x0, y0))
        if "u" not in skip: f((x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0), on=(x0, -y1))
        return self

    def wall(self, x0, x1, z0, z1, y, holes, dye, mat, rough=.8, even=.3, on=(0, 0), flip=False):
        """An upright wall that looks to low y, with square holes [(x0, x1, z0, z1)] in it."""
        def line(a, b, cuts):
            c = np.unique(np.round(np.clip([a, b, *cuts], a, b), 4)); return np.concatenate([np.linspace(p, q, max(1, int(np.ceil((q - p) / even))) + 1)[:-1] for p, q in zip(c[:-1], c[1:])] + [[b]])
        X, Z = line(x0, x1, [v for h in holes for v in h[:2]]), line(z0, z1, [v for h in holes for v in h[2:]]); u, v = np.meshgrid(X, Z, indexing="ij"); i = np.arange(u.size).reshape(u.shape); mx, mz = np.meshgrid((X[:-1] + X[1:]) / 2, (Z[:-1] + Z[1:]) / 2, indexing="ij"); keep = np.ones(mx.shape, bool)
        for a, b, c, d in holes: keep &= ~((mx > a) & (mx < b) & (mz > c) & (mz < d))
        q, r, s, t = (k[keep] for k in (i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:])); T = np.concatenate([np.stack([q, r, s], 1), np.stack([q, s, t], 1)]); T = T[:, ::-1] if flip else T; used, T = np.unique(T, return_inverse=True); P = np.stack([u.ravel(), np.full(u.size, y), v.ravel()], 1)[used]
        return self.add(P, np.tile([0, 1. if flip else -1., 0], (len(P), 1)), T.reshape(-1, 3), dye, mat, rough, None, np.stack([P[:, 0] + on[0], P[:, 2] + on[1]], 1))

    def reveal(self, hole, y, deep, dye, mat=RENDER, rough=.8, foot=True):
        """The four sides of a hole in a wall."""
        a, b, c, d = hole; f = lambda *q: self.face(*q, dye, mat, rough, even=.4); f((a, y, c), (a, y + deep, c), (a, y + deep, d), (a, y, d)); f((b, y + deep, c), (b, y, c), (b, y, d), (b, y + deep, d)); f((a, y + deep, d), (b, y + deep, d), (b, y, d), (a, y, d))
        if foot: f((a, y, c), (b, y, c), (b, y + deep, c), (a, y + deep, c))

    def rise(self, poly, z0, z1, dye, mat, rough=.7, roof=None, glow=None, seed=0.):
        """A house out of its outline on the map: walls and a flat roof."""
        q = np.array(poly, float); q = q[:-1] if np.allclose(q[0], q[-1]) else q; area = np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]); q = q if area > 0 else q[::-1]; u = 0
        for a, b in zip(q, np.roll(q, -1, 0)):
            l = np.linalg.norm(b - a)
            if l < .05: continue
            self.face((*a, z0), (*b, z0), (*b, z1), (*a, z1), dye, mat, rough, glow, uv=((u, z0), (u + l, z1))); u += np.ceil(l / 3.) * 3.
        from mapbox_earcut import triangulate_float64 as cut
        t = cut(q, np.array([len(q)], "u4")).reshape(-1, 3).astype("i4"); self.add(np.hstack([q, np.full((len(q), 1), z1)]), np.tile([0, 0, 1.], (len(q), 1)), t if self._up(q, t) else t[:, ::-1], "#26272a" if roof is None else roof, PAINT, .8)
    @staticmethod
    def _up(q, t): a, b, c = (q[t[:, i]] for i in range(3)); return np.sum((b - a)[:, 0] * (c - a)[:, 1] - (b - a)[:, 1] * (c - a)[:, 0]) > 0

    def bar(self, path, r, sides, dye, mat=METAL, rough=.4, **k): return self.tube(path, r, sides, dye, mat, rough, **k)
    def turned(self, rows, sides, dye, mat=PAINT, at=(0, 0, 0), rough=.5, glow=None): return self.lathe(rows, sides, dye, mat, at, rough, glow)
    def stop(self, *box): self.stops.append(box)


def save(file, j, light, head):
    """32 bytes for each point: where (12), which way and roughness (4), colour and rain (4), light as a root with its scale (4), place on the picture (8). In pieces of at most 60,000 points by where they lie. Packed (gzip)."""
    turn = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); P, N = turn(j["p"]), turn(j["n"]); byte = lambda v: np.round(np.clip(v, 0, 1) * 255).astype("u1"); glass = j["mat"] == GLASS; parts, out, at = [], [], 0
    def split(t, mid):
        if len(np.unique(t)) <= 60000: return [t]
        m = mid[t[:, 0]]; k = int(np.argmax(m.max(0) - m.min(0))); left = m[:, k] <= np.median(m[:, k]); return [t] if left.all() or not left.any() else split(t[left], mid) + split(t[~left], mid)
    for clear in (False, True):
        for zone in range(int(j["zone"].max()) + 1):
            every = j["t"][(glass[j["t"][:, 0]] == clear) & (j["zone"][j["t"][:, 0]] == zone)]
            for t in split(every, P) if len(every) else []:
                own, t = np.unique(t, return_inverse=True); t = t.reshape(-1).astype("<u4"); m = len(own); l = np.sqrt(np.clip(light[own], 0, 63)); most = np.ceil(np.clip(l.max(1, keepdims=True) / 8, 1 / 255, 1) * 255) / 255
                raw = P[own].astype("<f4").tobytes() + np.hstack([np.round(N[own] * 127).astype("i1").view("u1"), byte(j["rough"][own])[:, None] >> 1]).tobytes() + np.hstack([byte(np.sqrt(np.clip(j["dye"][own], 0, 1))), byte(j["sway"][own])[:, None]]).tobytes() + np.hstack([byte(l / (most * 8)), byte(most)]).tobytes() + np.hstack([j["uv"][own]]).astype("<f4").tobytes() + j["mat"][own].astype("u1").tobytes() + b"\0" * (-m % 4) + t.tobytes()
                parts.append(dict(at=at, many=m, count=int(t.size), clear=clear, zone=zone)); out.append(raw); at += len(raw)
    head = json.dumps(dict(head, parts=parts)).encode(); head += b" " * (-len(head) % 4); raw = np.array([len(head)], "<u4").tobytes() + head + b"".join(out); packed = gzip.compress(raw, 6); open(file, "wb").write(packed); print(f"{file}: {len(P):,} points, {len(j['t']):,} triangles, {len(raw) / 1e6:.1f} MB, packed {len(packed) / 1e6:.1f} MB, {len(parts)} pieces", flush=True)
