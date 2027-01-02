# Open Historia — shapes with rounded edges, each with its own piece of the picture that holds the light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Used by corner.py. Metres, as in the game: x to the east, y up, z to the south. Every flat side gets a rectangle of its own in the light picture; a rounded edge borrows the light of the side beside it.
import math
import bpy  # noqa: F401 (brings mathutils)
import numpy as np

V = lambda *a: np.array(a, float)
unit = lambda v: v / (np.linalg.norm(v) or 1)


class Heap:
    """All shapes in one: points, the way they face, of what, how worn, and where their light lies."""
    def __init__(s):
        s.p, s.n, s.m, s.w, s.c, s.t, s.tri, s.charts, s.many = [], [], [], [], [], [], [], [], 0

    def chart(s, w, h, k=1.0):
        s.charts.append((max(w, 0), max(h, 0), k)); return len(s.charts) - 1

    def put(s, p, n, mat, wear, chart, t, tri):
        k = len(p); s.p.append(np.asarray(p, float)); s.n.append(np.asarray(n, float)); s.m += [mat] * k; s.w += list(wear) if np.ndim(wear) else [wear] * k
        s.c += list(chart) if np.ndim(chart) else [chart] * k; s.t.append(np.asarray(t, float)); s.tri.append(np.asarray(tri, int) + s.many); s.many += k

    # ---- flat pieces ----
    def quad(s, a, b, c, d, mat, k=1.0, wear=0, out=None):
        """Four corners, one after another, its good side where they run against the clock."""
        a, b, c, d = (np.asarray(v, float) for v in (a, b, c, d)); n = unit(np.cross(b - a, d - a))
        if out is not None and np.dot(n, out) < 0: b, d, n = d, b, -n
        ch = s.chart((np.linalg.norm(b - a) + np.linalg.norm(c - d)) / 2, (np.linalg.norm(d - a) + np.linalg.norm(c - b)) / 2, k)
        s.put([a, b, c, d], [n] * 4, mat, wear, ch, [(0, 0), (1, 0), (1, 1), (0, 1)], [(0, 1, 2), (0, 2, 3)]); return ch

    def box(s, a, b, mat, r=.004, no="", k=1.0, edge=1.0, map=None, tops=None):
        """A block from corner to corner, its edges rounded by `r`. `no`: sides never seen (w e x-, b t y-, n s z-). `edge`: how worn the edges are. `map`: (points, ways) => both, moved. `tops`: another material for one side, {"t": ...}."""
        a, b = np.minimum(a, b).astype(float), np.maximum(a, b).astype(float); r = min(r, *(b - a) * .45); P = [a, b]; face = {}
        names = {(0, 0): "w", (0, 1): "e", (1, 0): "b", (1, 1): "t", (2, 0): "n", (2, 1): "s"}; pts, nor, mats, wear, ch, t, tri = [], [], [], [], [], [], []
        def add(q, n, m, wr, c, uv): pts.append(q); nor.append(n); mats.append(m); wear.append(wr); ch.append(c); t.append(uv); return len(pts) - 1
        for (ax, side), name in names.items():
            if name in no: continue
            u, v = (ax + 1) % 3, (ax + 2) % 3; n = np.zeros(3); n[ax] = 1 if side else -1; c = s.chart(b[u] - a[u], b[v] - a[v], k); m = (tops or {}).get(name, mat); own = {}
            for iu in (0, 1):
                for iv in (0, 1):
                    q = np.zeros(3); q[ax] = P[side][ax]; q[u] = P[iu][u] + (r if iu == 0 else -r) * 1; q[v] = P[iv][v] + (r if iv == 0 else -r)
                    key = [0, 0, 0]; key[ax] = side; key[u] = iu; key[v] = iv; own[tuple(key)] = add(q, n, m, 0, c, (iu, iv))
            o = [own[tuple(k_)] for k_ in ([(side if i == ax else (x if i == u else y)) for i in range(3)] for x, y in ((0, 0), (1, 0), (1, 1), (0, 1)))]
            if not side: o = o[::-1]
            tri += [(o[0], o[1], o[2]), (o[0], o[2], o[3])]; face[name] = (ax, side, n, c, own, m)
        if r > 1e-6:
            F = list(face.values())
            for i, (ax, sa, na, ca, oa, ma) in enumerate(F):
                for (bx, sb, nb, cb, ob, mb) in F[i + 1:]:
                    if ax == bx: continue
                    cx = 3 - ax - bx; ks = []
                    for e in (0, 1): key = [0, 0, 0]; key[ax] = sa; key[bx] = sb; key[cx] = e; ks.append(tuple(key))
                    q = []
                    for own, n, src in ((oa, na, oa), (ob, nb, ob)):
                        for key in ks: j = own[key]; q.append(add(pts[j], n, ma, edge, ca, t[oa[key]]))
                    A, B, C, D = q; f = np.cross(pts[B] - pts[A], pts[C] - pts[A]); tri += [(A, B, D), (A, D, C)] if np.dot(f, na + nb) > 0 else [(A, D, B), (A, C, D)]
            for key in [(x, y, z) for x in (0, 1) for y in (0, 1) for z in (0, 1)]:
                own = [(n, c, o[key], m) for (_, _, n, c, o, m) in F if key in o]
                if len(own) == 3:
                    q = [add(pts[j], n, own[0][3], edge, own[0][1], t[own[0][2]]) for n, c, j, m in own]; f = np.cross(pts[q[1]] - pts[q[0]], pts[q[2]] - pts[q[0]]); tri.append(tuple(q) if np.dot(f, sum(o[0] for o in own)) > 0 else (q[0], q[2], q[1]))
        if map: pts, nor = map(np.array(pts), np.array(nor))
        k = len(pts); s.p.append(np.array(pts)); s.n.append(np.array(nor)); s.m += mats; s.w += wear; s.c += ch; s.t.append(np.array(t, float)); s.tri.append(np.array(tri, int) + s.many); s.many += k

    # ---- round pieces ----
    def turned(s, a, b, rows, mat, n=16, k=1.0, edge=.6, phase=0):
        """Something turned round the line from a to b: rows of (how far along, in metres, how thick). Sharp where the row bends much."""
        a, b = np.asarray(a, float), np.asarray(b, float); z = unit(b - a); x = unit(np.cross(z, (0, 1, 0) if abs(z[1]) < .9 else (1, 0, 0))); y = np.cross(z, x)
        for (d0, r0), (d1, r1) in zip(rows, rows[1:]):
            L = math.hypot(d1 - d0, r1 - r0)
            if L < 1e-6: continue
            nr, nz = (d1 - d0) / L, -(r1 - r0) / L; ch = s.chart(2 * math.pi * max(r0, r1) if L > .004 else .002, L, k); P, N, T, I = [], [], [], []
            for i in range(n + 1):
                g = phase + i / n * math.tau; w = x * math.cos(g) + y * math.sin(g)
                for (d, r), v in (((d0, r0), 0), ((d1, r1), 1)): P.append(a + z * d + w * r); N.append(w * nr + z * nz); T.append((i / n, v))
            for i in range(n): j = i * 2; I += [(j, j + 2, j + 3), (j, j + 3, j + 1)]
            s.put(P, N, mat, edge if L < .006 else 0, ch, T, I)

    def rod(s, a, b, r, mat, n=12, e=.0015, k=1.0, caps=True):
        L = float(np.linalg.norm(np.asarray(b, float) - a)); e = min(e, r * .5, L * .3); s.turned(a, b, ([(0, 1e-5)] if caps else []) + [(0, r - e), (e, r), (L - e, r), (L, r - e)] + ([(L, 1e-5)] if caps else []), mat, n, k)

    def rope(s, points, r, mat, n=8, fine=6, k=1.0):
        """A cable through the points, soft in its bends."""
        q = [np.asarray(v, float) for v in points]; q = [2 * q[0] - q[1]] + q + [2 * q[-1] - q[-2]]; way = []
        for i in range(1, len(q) - 2):
            for j in range(fine): t = j / fine; way.append(.5 * ((2 * q[i]) + (q[i + 1] - q[i - 1]) * t + (2 * q[i - 1] - 5 * q[i] + 4 * q[i + 1] - q[i + 2]) * t * t + (3 * q[i] - q[i - 1] - 3 * q[i + 1] + q[i + 2]) * t ** 3))
        way.append(q[-2]); way = np.array(way); d = np.gradient(way, axis=0); long = np.r_[0, np.cumsum(np.linalg.norm(np.diff(way, axis=0), axis=1))]; ch = s.chart(max(math.tau * r, .01), long[-1], k); P, N, T, I = [], [], [], []; x = None
        for i, (p, z) in enumerate(zip(way, d)):
            z = unit(z); x = unit(np.cross(z, (0, 1, 0) if abs(z[1]) < .9 else (1, 0, 0))) if x is None else unit(x - z * np.dot(x, z)); y = np.cross(z, x)
            for j in range(n + 1): g = j / n * math.tau; w = x * math.cos(g) + y * math.sin(g); P.append(p + w * r); N.append(w); T.append((j / n, long[i] / long[-1]))
        for i in range(len(way) - 1):
            for j in range(n): A = i * (n + 1) + j; B = A + n + 1; I += [(A, A + 1, B + 1), (A, B + 1, B)]
        s.put(P, N, mat, 0, ch, T, I)

    # ---- drawn pieces ----
    def drawn(s, ring, at, l0, l1, mat, r=.01, fine=3, caps=True, k=1.0, closed=True, edge=.7, mats=None, skip=()):
        """An outline (x, y), against the clock, its corners rounded by r, drawn out from l0 to l1. `at`: (x, y, l) => a point. `mats`: another material for one side, by its number; `skip`: sides left out."""
        ring = [np.asarray(p, float) for p in ring]; m = len(ring); way = lambda v: unit(np.array(at(v[0], v[1], 0), float) - np.array(at(0, 0, 0), float)); sides = [unit(ring[(i + 1) % m] - ring[i]) for i in range(m)]; out = [V(d[1], -d[0]) for d in sides]; cut = []
        for i in range(m):
            a, b = sides[i - 1], sides[i]; lim = min(np.linalg.norm(ring[i] - ring[i - 1]), np.linalg.norm(ring[(i + 1) % m] - ring[i])) * .45; cos = float(np.clip(np.dot(a, b), -1, 1)); cut.append(0 if cos > .9999 or (not closed and i in (0, m - 1)) else min(r * math.tan(math.acos(cos) / 2), lim))
        flip = np.dot(np.cross(np.array(at(*(ring[1]), 0), float) - at(*(ring[0]), 0), np.array(at(*(ring[0]), 1), float) - at(*(ring[0]), 0)), way(out[0])) < 0
        def strip(p, q, n0, n1, mt, wr, c=None):
            P = [at(*p, l0), at(*q, l0), at(*q, l1), at(*p, l1)]; c = s.chart(np.linalg.norm(q - p), abs(l1 - l0), k) if c is None else c; I = [(0, 1, 2), (0, 2, 3)]; s.put(P, [way(n0), way(n1), way(n1), way(n0)], mt, wr, c, [(0, 0), (1, 0), (1, 1), (0, 1)], [t[::-1] for t in I] if flip else I); return c
        edge_ = []
        for i in range(m if closed else m - 1):
            j = (i + 1) % m; p, q = ring[i] + sides[i] * cut[i], ring[j] - sides[i] * cut[j]; mt = (mats or {}).get(i, mat); edge_ += [p, q]
            if i not in skip: strip(p, q, out[i], out[i], mt, 0)
            if cut[j] > 1e-6 and (closed or j < m - 1) and i not in skip:
                a, b = ring[j] - sides[i] * cut[j], ring[j] + sides[j] * cut[j]; row = [(a * (1 - t) ** 2 + 2 * ring[j] * t * (1 - t) + b * t * t, unit(out[i] * (1 - t) + out[j] * t)) for t in np.linspace(0, 1, fine + 1)]; c = s.chart(max(r, .004), abs(l1 - l0), k * .6)
                for (pa, na), (pb, nb) in zip(row, row[1:]): strip(pa, pb, na, nb, mt, edge, c)
        if caps and closed:
            from mathutils import Vector
            from mathutils.geometry import tessellate_polygon
            o = np.array(edge_); tris = tessellate_polygon([[Vector((x, y, 0)) for x, y in o]]); lo, hi = o.min(0), o.max(0); z = unit(np.array(at(0, 0, 1), float) - np.array(at(0, 0, 0), float))
            for l, n in ((l0, -z), (l1, z)):
                l_, n_ = l, n * (1 if l1 > l0 else -1); P = np.array([at(x, y, l_) for x, y in o]); I = []
                for a, b, c in tris: f = np.cross(P[b] - P[a], P[c] - P[a]); I.append((a, b, c) if np.dot(f, n_) > 0 else (a, c, b))
                s.put(P, [n_] * len(o), mat, 0, s.chart(*(hi - lo), k), (o - lo) / np.maximum(hi - lo, 1e-9), I)

    # ---- at the end ----
    def done(s, size, gap=2):
        """Finds every rectangle its place in a picture of size x size, as large as they all fit. Gives points, ways, light places (0 to 1), materials, wear, triangles."""
        area = np.array([(w, h) for w, h, _ in s.charts]); k = np.array([c[2] for c in s.charts]); lo, hi = 1, 4000
        def pack(d):
            w, h = np.ceil(area[:, 0] * k * d) + 1, np.ceil(area[:, 1] * k * d) + 1; w, h = np.clip(w, 2, size - 2 * gap), np.clip(h, 2, size - 2 * gap); turn = h > w; W, H = np.where(turn, h, w), np.where(turn, w, h); order = np.lexsort((-W, -H)); x = y = gap; row = 0; at = np.zeros((len(W), 2))
            for i in order:
                if x + W[i] + gap > size: x = gap; y += row + gap; row = 0
                if row == 0: row = H[i]
                at[i] = x, y; x += W[i] + gap
            return y + row + gap <= size, at, W, H, turn
        for _ in range(26):
            mid = (lo + hi) / 2
            if pack(mid)[0]: lo = mid
            else: hi = mid
        ok, at, W, H, turn = pack(lo); c = np.array(s.c); t = np.concatenate(s.t); u, v = np.where(turn[c], t[:, 1], t[:, 0]), np.where(turn[c], t[:, 0], t[:, 1])
        uv = np.stack([at[c, 0] + .5 + u * (W[c] - 1), at[c, 1] + .5 + v * (H[c] - 1)], 1) / size
        s.density = lo; s.place = lambda i: (at[i], W[i], H[i], turn[i]); return np.concatenate(s.p), np.concatenate(s.n), uv, np.array(s.m), np.array(s.w, float), np.concatenate(s.tri)
