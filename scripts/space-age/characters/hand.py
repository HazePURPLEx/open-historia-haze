"""A better hand out of our body's own: slimmer, softly closed over all three joints of each finger, with knuckles, tendons, creases and nails. Used by under.py.
Our body's hand is made of few and flat faces and has blocks for nails. Here it is made rounder, its fingertips are given a shape of their own, and each finger is bent along a curve instead of at a hinge.
hand(P, F, W, names, J, side) -> {"light": (P, F, kinds), "fine": (P, F, kinds, C)} in the body's own place; C is how much lighter or redder each point is; kinds are "skin" and "nail"."""
from copy import copy
import bpy, numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
soft = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
unit = lambda v: np.asarray(v, float) / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
bump = lambda d, wide: np.exp(-(np.asarray(d) / wide) ** 2)
# How far each joint of each finger is closed in all, in degrees, from the back of the hand on: knuckle, middle joint, last joint. A hand at rest closes more towards the little finger.
CLOSED = {2: (6, 14, 18), 3: (10, 17, 21), 4: (14, 20, 23), 5: (17, 21, 24)}
APART = {2: 1.0, 3: 0.0, 4: -0.5, 5: 0.0}   # (degrees to the thumb's side)
SLIM = {1: 0.88, 2: 0.86, 3: 0.86, 4: 0.86, 5: 0.86}
LONG = 1.07
NAIL = {1: 1.18, 2: 0.98, 3: 1.04, 4: 0.98, 5: 0.80}
def turned(axis, angle):   # (angles in radians, one matrix for each)
    a = np.atleast_1d(angle)[:, None, None]; x, y, z = unit(axis); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * (K @ K)
def normals(P, F): n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P); [np.add.at(N, F[:, k], n) for k in range(3)]; return unit(N)
def squares(F):   # (two faces that follow each other and share an edge were one square)
    out, i = [], 0
    while i < len(F):
        if i + 1 < len(F) and len(both := set(F[i]) & set(F[i + 1])) == 2 and set(F[i]) != set(F[i + 1]): a = [int(v) for v in F[i]]; k = next(j for j in range(3) if a[j] not in both); out.append([a[k], a[(k + 1) % 3], int(next(v for v in F[i + 1] if v not in both)), a[(k + 2) % 3]]); i += 2
        else: out.append(F[i].tolist()); i += 1
    return out
def rounder(P, F, more, times):
    """The same skin with each face parted `times` over, rounded; `more` (numbers at the points) is parted with it."""
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new("h"); me.from_pydata(P.tolist(), [], squares(F)); o = bpy.data.objects.new("h", me); bpy.context.scene.collection.objects.link(o)
    for i in range(more.shape[1]): me.attributes.new(f"m{i}", "FLOAT", "POINT").data.foreach_set("value", more[:, i].astype(np.float32))
    m = o.modifiers.new("s", "SUBSURF"); m.levels = times; m.render_levels = times; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); Q = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get("co", Q); T = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get("vertices", T); M = np.empty((len(e.vertices), more.shape[1]), np.float32)
    for i in range(more.shape[1]): v = np.empty(len(M), np.float32); e.attributes[f"m{i}"].data.foreach_get("value", v); M[:, i] = v
    return Q.reshape(-1, 3).astype(float), T.reshape(-1, 3), M.astype(float)
def smoothed(P, F, times, much):
    E = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; E = np.r_[E, E[:, ::-1]]; c = np.maximum(np.bincount(E[:, 0], minlength=len(P)), 1)[:, None]
    for _ in range(times): m = np.zeros_like(P); np.add.at(m, E[:, 0], P[E[:, 1]]); P = P + (m / c - P) * much[:, None]
    return P
class Finger:
    """One finger's middle line, from inside the palm to its tip, as it is and as it is to be."""
    def __init__(s, k, J, tip, frame, wrist, skin):
        s.k = k; ahead, first, palm = frame; j = [J[i] for i in (1, 2, 3)]; back = unit(j[0] - wrist) if k > 1 else unit(j[1] - j[0]); pts = np.array([j[0] - back * 0.034, *j, tip]) if k > 1 else np.array([j[0] - back * 0.012, *j, tip]); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); at = np.r_[0, np.cumsum(seg)]; n = 400; s.u = np.linspace(0, at[-1], n); C = np.stack([np.interp(s.u, at, pts[:, c]) for c in range(3)], 1)
        for _ in range(4 if k > 1 else 0):   # (the joints given aren't in the middle of the finger: the line goes through the middle of its skin)
            i = cKDTree(C).query(skin)[1]; w = np.bincount(i, minlength=n).astype(float); off = skin - C[i]; mean = lambda v: gaussian_filter1d(np.bincount(i, v, minlength=n), 9, mode="nearest") / np.maximum(gaussian_filter1d(w, 9, mode="nearest"), 1e-3); O = np.stack([mean(off[:, c]) for c in range(3)], 1); T_ = unit(np.gradient(C, axis=0)); O -= T_ * (O * T_).sum(1)[:, None]; C = C + O * 0.7 * (soft(s.u, at[1 + (k == 1)] + 0.006, at[1 + (k == 1)] + 0.014) * (1 - soft(s.u, at[-1] - 0.004, at[-1])))[:, None]
        if k > 1:   # (and seen from the back it is straight)
            over = unit(np.cross(ahead, palm)); m = s.u > at[1] + 0.012; x = C @ over; y = np.polyval(np.polyfit(s.u[m], x[m], 1), s.u); C = C + over * ((y - x) * soft(s.u, at[1] - 0.004, at[1] + 0.016))[:, None]
        step = s.u[1]; r = 0.0045 / step; ends = 2 * C[:1] - C[1:120][::-1], 2 * C[-1:] - C[-120:-1][::-1]; s.C = gaussian_filter1d(np.r_[ends[0], C, ends[1]], r, axis=0)[119:119 + n]; s.at = at[1:4]; s.end = at[-1]; s.T = unit(np.gradient(s.C, axis=0)); s.step = step
        s.flex = unit(unit(np.cross(s.T[int(at[2] / step)], palm)) * 0.3 + unit(np.cross(ahead, palm)) * 0.7) if k > 1 else unit(np.cross(s.T[int(at[2] / step)], unit(first * -0.55 + palm * 0.75)))   # (turning about it closes the finger)
        s.back = unit(np.cross(s.flex, s.T))    # out of the back of the finger
        s.back = -s.back   # (closing goes the other way)
        s.side = unit(np.cross(s.T, s.back)); s.tree = cKDTree(s.C)
        # (a fingertip is wider than it is thick: that says which way its back really looks)
        i, d, b, a, _ = s.place(skin); at_ = (s.u[i] > s.at[2]) & (s.u[i] < s.at[2] + 0.6 * (s.end - s.at[2])); w, v = np.linalg.eigh(np.cov(np.stack([a[at_], b[at_]]))); wide = v[:, 1] * np.sign(v[0, 1]); roll = np.arctan2(wide[1], wide[0]); t = (soft(s.u, s.at[0], s.at[1]) * roll)[:, None]; s.back, s.side = s.back * np.cos(t) - s.side * np.sin(t), s.side * np.cos(t) + s.back * np.sin(t)
    def place(s, P): i = s.tree.query(P)[1]; d = P - s.C[i]; return i, d, (d * s.back[i]).sum(1), (d * s.side[i]).sum(1), (d * s.T[i]).sum(1)
    def bend(s, turns, long_, start):
        """turns: for each joint an axis and an angle (degrees), given out softly round the joint. -> where the middle line goes, and how what is round it turns."""
        R = np.tile(np.eye(3), (len(s.u), 1, 1))
        for at, (axis, angle), wide in zip(s.at, turns, (0.030, 0.021, 0.015) if s.k > 1 else (0.030, 0.024, 0.018)): R = R @ turned(axis, np.radians(angle) * soft(s.u, at - wide / 2, at + wide / 2))
        grow = 1 + (long_ - 1) * soft(s.u, s.at[0] - 0.005, s.at[0] + 0.012); d = np.gradient(s.C, axis=0) * grow[:, None]; new = np.einsum("nij,nj->ni", R, d); C = np.cumsum(new, 0); C = C - C[start] + s.C[start]; return C, R
def hand(P, F, W, names, J, side):
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; s_ = 1 if side == "L" else -1; J = {k[:-2]: v for k, v in J.items() if k.endswith(f".{side}")}; has = lambda *w: np.array([n.endswith(f".{side}") and n.startswith(w) for n in names]); wrist = J["wrist"]
    on = W[:, has("wrist", "finger", "metacarpal", "lowerarm")].sum(1); keep = (on[F] > 0.6).all(1) & (np.linalg.norm(P[F].mean(1) - wrist, axis=1) < 0.25) & ((P[F].mean(1) - wrist) @ unit(J["finger3-1"] - wrist) > -0.062); u, i = np.unique(F[keep], return_inverse=True); f = i.reshape(-1, 3); fw = np.stack([W[u][:, has(f"finger{k}")].sum(1) for k in range(1, 6)], 1); p = P[u]
    ahead = unit(J["finger3-1"] - wrist); palm = unit(np.cross(ahead, unit(J["finger2-1"] - J["finger5-1"]))); palm = palm * np.sign(palm @ [-s_, 0, 0]); first = np.cross(palm, ahead); first = unit(first * np.sign(first @ (J["finger2-1"] - J["finger5-1"]))); frame = (ahead, first, palm); fingers = {}
    for k in range(1, 6): j = {i: J[f"finger{k}-{i}"] for i in (1, 2, 3)}; way = unit(j[3] - j[2]); mine = p[fw[:, k - 1] > 0.9]; far = (mine - j[3]) @ way; far = np.linalg.norm(mine - j[3], axis=1) * (far > 0); end = mine[far > 0.90 * far.max()].mean(0); end = j[3] + unit(end - j[3]) * far.max() * 0.97; fingers[k] = Finger(k, j, end, frame, wrist, mine)
    def shaped(times):
        q, t, w = rounder(p, f, fw, times); w = np.clip(w, 0, 1); own = w.argmax(1) + 1; most = w.max(1); info = {}
        # The fingertips: the blocks of nails go, and each becomes round, a little flatter below its nail.
        for k, g in fingers.items():
            m = np.flatnonzero((own == k) & (most > 0.5)); i, d, b, a, l = g.place(q[m]); u_ = g.u[i]; from_ = g.at[2] + 0.16 * (g.end - g.at[2]); ring = (u_ > from_ - 0.004) & (u_ < from_ + 0.002); rb, ra, rp = np.percentile(b[ring], 97), (np.percentile(a[ring], 97) - np.percentile(a[ring], 3)) / 2 * 0.93, -np.percentile(b[ring], 3) * (0.95 if k > 1 else 1.12); tip = u_ > from_; ang = np.arctan2(a, b); rad = np.hypot(a, b); R = np.where(b > 0, 1 / np.sqrt((np.cos(ang) / (rb * 0.94)) ** 2 + (np.sin(ang) / ra) ** 2), 1 / np.sqrt((np.cos(ang) / (rp * 1.04)) ** 2 + (np.sin(ang) / ra) ** 2)); L = g.end - (0.0066 if k > 1 else 0.0064) * NAIL[k]; R = R * (1 - (0.10 if k > 1 else 0.02) * np.clip((u_ - from_) / (L - from_), 0, 1)); off = (np.percentile(a[ring], 97) + np.percentile(a[ring], 3)) / 2; new = g.C[i] + g.side[i] * (off * (1 - soft(u_, from_, L)))[:, None] + R[:, None] * (g.back[i] * np.cos(ang)[:, None] + g.side[i] * np.sin(ang)[:, None])
            c0 = int(L / g.step); v = q[m] - g.C[c0]; vb, va, vt = v @ g.back[c0], v @ g.side[c0], v @ g.T[c0]; cap = vt > 0; ang2 = np.arctan2(va, vb); th = np.arctan2(np.hypot(va, vb), np.maximum(vt, 0)); R2 = np.where(vb > 0, 1 / np.sqrt((np.cos(ang2) / (rb * 0.94)) ** 2 + (np.sin(ang2) / ra) ** 2), 1 / np.sqrt((np.cos(ang2) / (rp * 1.04)) ** 2 + (np.sin(ang2) / ra) ** 2)) * (0.90 if k > 1 else 1.02); far = ((np.abs(np.cos(th)) / (g.end - L)) ** 2.3 + (np.sin(th) / R2) ** 2.3) ** (-1 / 2.3); round_ = g.C[c0] + (g.T[c0] * np.cos(th)[:, None] + (g.back[c0] * np.cos(ang2)[:, None] + g.side[c0] * np.sin(ang2)[:, None]) * np.sin(th)[:, None]) * far[:, None]; new = np.where(cap[:, None], round_, new); tip = (u_ > from_) | cap; k_ = soft(u_, from_ - 0.004, from_ + 0.005)[:, None]; q[m] = np.where(tip[:, None] | (k_ > 0), q[m] * (1 - k_) + new * k_, q[m])
        near = np.zeros(len(q))
        for k, g in fingers.items(): m = own == k; i = g.place(q[m])[0]; near[m] = soft(g.u[i], g.at[2] + 0.1 * (g.end - g.at[2]), g.at[2] + 0.45 * (g.end - g.at[2])) * (most[m] > 0.5)
        q = smoothed(q, t, 2 * 2 ** max(0, times - 1), near * 0.5); return q, t, w, own, most
    def relief(q, t, w, own, most):
        """Knuckles, tendons, creases: how far each point stands out, and how much redder or lighter it is there."""
        n = normals(q, t); h = np.zeros(len(q)); red = np.zeros(len(q)); back = soft(-(n @ palm), 0.15, 0.6); front = soft(n @ palm, 0.1, 0.6); r = (q - wrist) @ first; a = (q - wrist) @ ahead; heads = {k: J[f"finger{k}-1"] for k in range(2, 6)}
        for k, c in heads.items():
            cr, ca = (c - wrist) @ first, (c - wrist) @ ahead; x = np.clip(a / ca, 0, 1.05); line = cr * (0.30 + 0.70 * x ** 0.9); fade = soft(a, 0.012, 0.030) * (1 - soft(a, ca - 0.004, ca + 0.004)); h += 0.00050 * bump(r - line, 0.0023) * fade * back * {2: 0.8, 3: 1.0, 4: 0.9, 5: 0.7}[k]; d = np.hypot(r - cr, (a - ca) * 0.85); h += 0.0014 * bump(d, 0.0062) * back; red += 0.55 * bump(d, 0.0075) * back
        for k in (2, 3, 4): m = (heads[k] + heads[k + 1]) / 2; d = np.hypot((r - (m - wrist) @ first) * 1.5, (a - (m - wrist) @ ahead) * 0.55); h -= 0.0010 * bump(d, 0.0055) * back
        for pts, deep in (((( -0.020, 0.030), (-0.014, 0.046), (-0.017, 0.062), (-0.010, 0.074)), 0.00016), (((0.004, 0.026), (0.001, 0.042), (0.008, 0.056), (0.006, 0.068)), 0.00013)):   # (two veins)
            pts = np.array(pts); y = np.linspace(pts[0, 1], pts[-1, 1], 60); c = np.interp(y, pts[:, 1], pts[:, 0]); c = gaussian_filter1d(c, 5); d = np.abs(r - np.interp(a, y, c)); h += deep * bump(d, 0.0013) * back * soft(a, y[0], y[0] + 0.01) * (1 - soft(a, y[-1] - 0.01, y[-1]))
        w1 = fingers[1]
        for k, g in fingers.items():
            m = np.flatnonzero((own == k) & (most > 0.35)); i, d, b, side, l = g.place(q[m]); u_ = g.u[i]; f_ = soft(most[m], 0.35, 0.8); rad = np.maximum(np.hypot(b, side), 1e-5); up = soft(b / rad, 0.1, 0.8); down = soft(-b / rad, 0.0, 0.7); wob = 0.00025 * np.sin(side * 900 + k * 2) + 0.00012 * np.sin(side * 2300 + k)
            for j, (at, big) in enumerate(zip(g.at[1:], (1.0, 0.6))):
                h[m] += (0.00055 * big * bump(u_ - at, 0.0055) * up + 0.00025 * big * bump(u_ - at, 0.006)) * f_; red[m] += 0.5 * big * bump(u_ - at, 0.006) * up * f_
                for o in ((-0.0036, -0.0017, 0.0002, 0.0021, 0.0040) if j == 0 else (-0.0014, 0.0004, 0.0022)): line = bump(u_ - at - o - wob - 0.0010 * (side / rad) ** 2 * np.sign(o), 0.00042); h[m] -= 0.00030 * big * line * up * f_; red[m] += 0.05 * line * up * f_
                for o in ((-0.0009, 0.0012) if j == 0 else (0.0,)): line = bump(u_ - at - o - wob * 0.6, 0.00055); h[m] -= 0.00042 * line * down * f_; red[m] += 0.22 * line * down * f_
            if k > 1: line = bump(u_ - g.at[0] - 0.0215 + (0.003 if k == 5 else 0), 0.0006); h[m] -= 0.00045 * line * down * f_
            h[m] += 0.0004 * bump(u_ - (g.at[2] + g.end) / 2, 0.006) * down * f_; red[m] += 0.45 * soft(u_, g.at[2] + 0.004, g.end - 0.002) * f_ * (0.5 + 0.5 * down)
            for x0, much in (((g.at[1] + g.at[2]) / 2, 0.0003),) if k > 1 else (): h[m] += much * bump(u_ - x0, 0.007) * down * f_
        for pts in (((0.030, 0.066), (0.012, 0.062), (0.004, 0.046), (0.004, 0.024)), ((0.030, 0.070), (0.010, 0.062), (-0.008, 0.050), (-0.022, 0.046)), ((0.016, 0.083), (0.004, 0.074), (-0.012, 0.070), (-0.030, 0.071))):   # (the lines of the palm)
            pts = np.array(pts); c = np.stack([gaussian_filter1d(np.interp(np.linspace(0, 3, 160), np.arange(4), pts[:, e]), 14, mode="nearest") for e in (0, 1)], 1); d, i = cKDTree(c).query(np.c_[r, a]); e = np.minimum(i, 159 - i) / 30; h -= 0.0005 * bump(d, 0.0007) * front * np.clip(e, 0, 1) * (most < 0.75); red += 0.2 * bump(d, 0.0009) * front
        return n * h[:, None], red
    def posed(q, w, own, most):
        def slimmer(q, own): r, a, d = (q - wrist) @ first, (q - wrist) @ ahead, (q - wrist) @ palm; k = soft(a, -0.03, 0.02) * own; return q + first * ((0.004 - r) * 0.09 * k)[:, None] - palm * (d * 0.10 * k)[:, None]
        q = slimmer(q, 1 - soft(w[:, 0], 0.2, 0.9))   # (across, and a little thinner; the middle lines of the fingers go with it)
        out = q.copy(); total = np.zeros(len(q)); add = np.zeros_like(q)
        for k, g in fingers.items():
            g = slim[k] = copy(g)
            if k > 1: g.C = slimmer(g.C, 1.0); g.T = unit(np.gradient(g.C, axis=0)); g.back = unit(g.back - g.T * (g.back * g.T).sum(1)[:, None]); g.side = unit(np.cross(g.T, g.back)); g.tree = cKDTree(g.C)
            m = np.flatnonzero(w[:, k - 1] > 0.002); i, d, b, side, l = g.place(q[m]); start = int(max(0, g.at[0] - 0.016) / g.step)
            if k > 1:
                seg = [unit(g.C[int(min(e, g.end - g.step) / g.step)] - g.C[int(s0 / g.step)]) for s0, e in ((0.0, g.at[0] - 0.008), (g.at[0] + 0.008, g.at[1] - 0.006), (g.at[1] + 0.006, g.at[2] - 0.004), (g.at[2] + 0.004, g.end))]; seg[0] = ahead * 0.5 + unit(J[f"finger{k}-1"] - wrist) * 0.5; flat = lambda v: unit(v - g.flex * (v @ g.flex)); have = [np.degrees(np.arctan2(np.cross(flat(x), flat(y)) @ g.flex, flat(x) @ flat(y))) for x, y in zip(seg, seg[1:])]; turns = [(g.flex, CLOSED[k][j] - have[j]) for j in range(3)]; swing = turned(np.cross(ahead, first), np.radians(APART[k]))[0]
            else: turns = list(THUMB(frame, g)); swing = np.eye(3)
            C, R = g.bend(turns, LONG if k > 1 else 1.10, start); thin = 1 - (1 - SLIM[k]) * soft(g.u[i], g.at[0] - 0.002, g.at[0] + 0.022); new = C[i] + np.einsum("nij,nj->ni", R[i], d * thin[:, None]); past = soft(g.u[i], g.at[0] - 0.012, g.at[0] + 0.008)[:, None]; pivot = g.C[int(g.at[0] / g.step)]; new = new * (1 - past) + (pivot + (new - pivot) @ swing.T) * past; g.now = (C, R, swing, pivot); add[m] += new * w[m, k - 1:k]; total[m] += w[m, k - 1]
        rest = np.clip(1 - total, 0, 1)[:, None]; return (add + q * rest) / np.maximum(total[:, None] + rest, 1e-9)
    def nails():
        """A nail of its own for each finger: a thin plate, bent across and a little along, almond at its end."""
        Ps, Fs, base = [], [], 0; out = []
        for k, g in slim.items():
            size = NAIL[k]; long_, half = 0.0116 * size, 0.0043 * size; i0 = int((g.end - (0.0106 if k > 1 else 0.0116) * size) / g.step); out.append((k, i0, long_, half))
        return out
    slim = {}; low = shaped(1); fine = shaped(3); res = {}
    for name, (q, t, w, own, most), deep in (("light", low, 0.75), ("fine", fine, 1.0)):
        h, red = relief(q, t, w, own, most); n = posed(q + h * deep, w, own, most); P_, T_, C_, kinds = [n], [t], [red], [np.zeros(len(t), int)]; N = normals(n, t)
        for k, i0, long_, half in nails():
            g = slim[k]; C, R, swing, pivot = g.now; m = np.flatnonzero((own == k) & (most > 0.5)); tree = cKDTree(n[m]); rows, cols = (7, 7) if name == "light" else (40, 34); y, x = np.meshgrid(np.linspace(0, 1, rows), np.linspace(-1, 1, cols), indexing="ij"); wide = half * np.where(y < 0.62, 0.90 + 0.10 * np.sin(np.pi * np.clip(y / 0.62, 0, 1) / 2), np.sqrt(np.clip(1 - ((y - 0.62) / 0.40) ** 2, 0.02, 1))); start = -0.0011 * (1 - x ** 2) * (1 - y); at = C[i0]; r0 = R[i0]; T = swing @ r0 @ g.T[i0]; B = swing @ r0 @ g.back[i0]; S = swing @ r0 @ g.side[i0]; at = pivot + swing @ (at - pivot)
            # (it follows the skin of the back of the fingertip, a little flatter; the skin under it gives way, and stands up a little round its root and sides)
            Y = y * long_ + start; X = x * wide; v = n[m] - at; vt, vs, vb = v @ T, v @ S, v @ B; on_ = (vb > 0.0005) & (vt > -0.003) & (vt < long_ * 0.80) & (np.abs(vs) < half * 1.05); form = lambda t_, s_: np.stack([np.ones_like(t_), t_ / long_, (t_ / long_) ** 2, s_ / half, (s_ / half) ** 2], -1); fit = np.linalg.lstsq(form(vt[on_], vs[on_]), vb[on_], rcond=None)[0]; fit[2] = min(fit[2], -0.0002); lies = lambda t_, s_: form(np.minimum(t_, long_ * 0.75), s_) @ fit + np.maximum(t_ / long_ - 0.75, 0) * (fit[1] + 1.5 * fit[2]) + 0.00028
            Z = lies(Y, X) - 0.00045 * (1 - soft(y, 0.0, 0.10)) - 0.00022 * np.abs(x) ** 6
            fy = np.clip((vt + 0.0011) / (long_ + 0.0011), 0, 1); w_ = half * np.where(fy < 0.62, 0.90 + 0.10 * np.sin(np.pi * np.clip(fy / 0.62, 0, 1) / 2), np.sqrt(np.clip(1 - ((fy - 0.62) / 0.40) ** 2, 0.02, 1))); root = -0.0011 * (1 - np.clip(vs / w_, -1, 1) ** 2); out_ = np.maximum(np.abs(vs) - w_, root - vt); z_ = lies(np.maximum(vt, 0), np.clip(vs, -half, half)); near_ = (vb > 0) & (vt < long_ * 0.95) & (vt > -0.006); under_ = near_ & (out_ < 0); vb2 = np.where(under_, np.minimum(vb, z_ - 0.00012 - 0.00040 * soft(-out_, 0, 0.0008)), vb + np.where(near_, 0.00030 * bump(out_ - 0.0006, 0.0008), 0)); n[m] += B * (vb2 - vb)[:, None]; q_ = (at + T * Y[..., None] + S * X[..., None] + B * Z[..., None]).reshape(-1, 3); under = q_ - B * (0.0018 if name == "light" else 0.0007); a_ = np.arange(rows * cols).reshape(rows, cols); quad = lambda a: np.concatenate([np.stack([a[:-1, :-1], a[1:, :-1], a[1:, 1:]], -1).reshape(-1, 3), np.stack([a[:-1, :-1], a[1:, 1:], a[:-1, 1:]], -1).reshape(-1, 3)]); o = quad(a_); rim = np.r_[a_[:, 0], a_[-1, 1:], a_[::-1, -1][1:], a_[0, ::-1][1:]]; low_ = np.arange(len(rim)) + rows * cols; e = np.arange(len(rim) - 1); wall = np.r_[np.c_[rim[e], low_[e], low_[e + 1]], np.c_[rim[e], low_[e + 1], rim[e + 1]]]; q_ = np.r_[q_, under[rim]]; o = np.r_[o, wall]; nn = np.cross(q_[o[0, 1]] - q_[o[0, 0]], q_[o[0, 2]] - q_[o[0, 0]]) @ B
            if nn < 0: o = o[:, ::-1]
            c = np.r_[np.where(y > 0.80, -0.8, 0.15).ravel() - 0.35 * bump(Y - 0.0002, 0.0016).ravel(), np.zeros(len(rim))]; T_.append(o + sum(map(len, P_))); P_.append(q_); C_.append(c); kinds.append(np.ones(len(o), int))
        T_ = np.concatenate(T_); P_ = np.concatenate(P_); body = T_[: len(t)]; centre = n.mean(0)
        if ((np.cross(P_[body[:, 1]] - P_[body[:, 0]], P_[body[:, 2]] - P_[body[:, 0]]) * (P_[body].mean(1) - centre)).sum(1)).mean() < 0: T_[: len(t)] = body[:, ::-1]
        res[name] = (P_, T_, np.concatenate(kinds), np.concatenate(C_))
    return res
def THUMB(frame, g):
    """The thumb: brought in from its root to lie before the first finger, its nail turned outwards, a little bent at both joints."""
    ahead, first, palm = frame; lies = g.T[int((g.at[1] + g.at[2]) / 2 / g.step)]; goal = unit(ahead * 0.88 + first * 0.24 + palm * 0.28); axis, angle = unit(np.cross(lies, goal)), np.degrees(np.arccos(np.clip(lies @ goal, -1, 1))); return (axis, angle * 0.72), (g.flex, 8), (g.flex, 14)
if __name__ == "__main__":   # python hand.py <bare.json> <out.npz>: the right hand alone, to look at
    import json, sys
    d = json.load(open(sys.argv[1])); zup = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1); J = {k: zup(np.array([v]))[0] for k, v in d["bones"].items()}; b = d["pieces"]["body"]; P = zup(np.array(b["pos"]).reshape(-1, 3)); W = np.zeros((len(P), len(d["names"]))); np.add.at(W, (np.repeat(np.arange(len(P)), 4), np.array(b["bone"])), np.array(b["pull"])); _, i, v = np.unique(np.round(P / 1e-5).astype(int), axis=0, return_index=True, return_inverse=True); F = v.ravel()[np.array(b["ix"]).reshape(-1, 3)]
    r = hand(P[i], F, W[i] / W[i].sum(1, keepdims=True), d["names"], J, "R"); np.savez(sys.argv[2], wrist=J["wrist.R"], **{f"{k}/{n}": a for k, v in r.items() for n, a in zip("PTKC", v)}); print({k: len(v[1]) for k, v in r.items()})
