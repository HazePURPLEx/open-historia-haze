"""A bust's painted face made to live: its eyes and lips are cut open, eyeballs, lids' edges, lashes, teeth and tongue put in, and every way the face can move written down as one offset for each point.
python face.py <bust.npz: V, T, lab> <front.npz: how deep and in which colour the fine model lies, seen from in front> <who.json> <out.npz>"""
import json, sys, numpy as np
from scipy.ndimage import map_coordinates
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components, dijkstra
from scipy.sparse.linalg import splu
bust, front, who, out = sys.argv[1:5]; it = json.load(open(who))["face"]; d = np.load(bust); V, T, lab = d["V"].astype(float), d["T"].astype(int), d["lab"].astype(int); g = np.load(front); X0, Z1, ST = g["X"][0, 0], g["Z"][0, 0], g["X"][0, 1] - g["X"][0, 0]; DEEP = g["D"]
if json.load(open(who)).get("trim"): x_, y_, r_, z_ = json.load(open(who))["trim"]; k = ~((lab == 0) & (np.hypot(V[T][..., 0] - x_, V[T][..., 1] - y_) > r_).any(1) & (V[T][..., 2] < z_).all(1)); T, lab = T[k], lab[k]   # (shoulders that her clothes hide)
if json.load(open(who)).get("calm"):   # (making a model light leaves a few tiny folds in the skin: they are smoothed out. A number: only so far from her middle, so that earrings stay)
    wide_ = 9 if json.load(open(who))["calm"] is True else json.load(open(who))["calm"]
    for _ in range(12):
        n_ = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); n_ /= np.maximum(np.linalg.norm(n_, axis=1, keepdims=True), 1e-15); at_ = np.zeros_like(V); [np.add.at(at_, T[:, k], n_) for k in range(3)]; at_ /= np.maximum(np.linalg.norm(at_, axis=1, keepdims=True), 1e-9); long_ = max((np.linalg.norm(V[T[:, k]] - V[T[:, k - 1]], axis=1) for k in range(3)), key=lambda a: a.sum()); fold = (lab == 0) & (np.abs(V[T].mean(1)[:, 0]) < wide_) & (((at_[T] * n_[:, None]).sum(2).min(1) < 0.45) | (np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) < 0.06 * long_ ** 2)); i_ = np.unique(T[fold]); E_ = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; E_ = np.r_[E_, E_[:, ::-1]]; c_ = np.maximum(np.bincount(E_[:, 0], minlength=len(V)), 1)[:, None]; m_ = np.zeros_like(V); np.add.at(m_, E_[:, 0], V[E_[:, 1]]); clean = np.ones(len(V), bool); clean[np.unique(T[lab != 0])] = False; i_ = i_[clean[i_]]; V[i_] += (m_[i_] / c_[i_] - V[i_]) * 0.7; print("folds", len(i_), end=" ")
for x_, z_, r_ in json.load(open(who)).get("pits", []):   # (a pit or a nick read off a picture: the skin there is drawn smooth)
    c_ = np.unique(T[lab == 0]); c_ = c_[(np.hypot(V[c_, 0] - x_, V[c_, 2] - z_) < r_) & (V[c_, 1] < -0.08)]; E_ = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; E_ = np.r_[E_, E_[:, ::-1]]
    for _ in range(40): n_ = np.bincount(E_[:, 0], minlength=len(V)); at_ = np.stack([np.bincount(E_[:, 0], V[E_[:, 1], k], minlength=len(V)) for k in range(3)], 1) / np.maximum(n_, 1)[:, None]; V[c_] = at_[c_]
soft = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
deep = lambda x, z: map_coordinates(DEEP, np.broadcast_arrays(np.atleast_1d((Z1 - np.asarray(z)) / ST), np.atleast_1d((np.asarray(x) - X0) / ST)), order=1, mode="nearest").reshape(np.broadcast(x, z).shape)
line = lambda pts: (lambda P: (lambda x: np.interp(x, P[:, 0], P[:, 1])))(np.array(sorted(map(tuple, pts))))
sheet = lambda P: (np.abs(P[:, 0]) < 0.072) & (P[:, 2] > 1.585) & (P[:, 2] < 1.775) & (np.abs(P[:, 1] - deep(P[:, 0], P[:, 2])) < np.where((np.abs(P[:, 0] - (MOUTH[0][0] + MOUTH[-1][0]) / 2) < 0.032) & (np.abs(P[:, 2] - lips(P[:, 0])) < 0.012), 0.004, np.where(it.get("lashes_stand", False) & (np.abs(np.abs(P[:, 0]) - 0.034) < it.get("stand_wide", 0.022)) & (np.abs(P[:, 2] - it["eyes"][0]["up"][0][1]) < 0.022), 0.0045, 0.0012)))   # (what one sees from in front: the face, not what hangs behind it)
def split(V, T, lab, mark):
    """New points in the middle of the marked edges. mark: {(a, b): point}."""
    new, V = {}, list(V); T2, L2 = [], []
    for k, p in mark.items(): new[k] = len(V); V.append(p)
    key = lambda a, b: (a, b) if a < b else (b, a)
    for t, l in zip(T, lab):
        m = [new.get(key(t[i], t[(i + 1) % 3])) for i in range(3)]; n = sum(x is not None for x in m)
        if n == 0: T2.append(t); L2.append(l); continue
        if n == 3: q = [(t[0], m[0], m[2]), (m[0], t[1], m[1]), (m[2], m[1], t[2]), (m[0], m[1], m[2])]
        elif n == 1: i = next(i for i in range(3) if m[i] is not None); a, b, c = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; q = [(a, m[i], c), (m[i], b, c)]
        else:
            i = next(i for i in range(3) if m[i] is None); a, b, c = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; p, r = m[(i + 1) % 3], m[(i + 2) % 3]; q = [(p, c, r)]; q += [(a, b, p), (a, p, r)] if np.linalg.norm(V[a] - V[p]) < np.linalg.norm(V[b] - V[r]) else [(a, b, r), (b, p, r)]
        T2 += q; L2 += [l] * len(q)
    return np.array(V), np.array(T2, int), np.array(L2, int)
def edges(T): E = np.sort(np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]], 1); return np.unique(E, axis=0)
MOUTH, EYES = it["mouth"], it["eyes"]; lips = line(MOUTH); mx0, mx1 = MOUTH[0][0], MOUTH[-1][0]; mid = (mx0 + mx1) / 2; half = (mx1 - mx0) / 2; ups, lows = [line(e["up"]) for e in EYES], [line(e["low"]) for e in EYES]; ends = [(e["up"][0][0], e["up"][-1][0]) for e in EYES]
# Finer there, following the fine model.
for turn in range(9):
    on = sheet(V); E = edges(T); E = E[on[E].all(1)]; m = V[E].mean(1); l = np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1); want = np.full(len(E), 0.0070); u = np.hypot((m[:, 0] - mid) / (half * 1.45), (m[:, 2] - lips(m[:, 0])) / 0.016); want = np.where(u < 1, 0.0022, np.where(u < 1.6, 0.0042, want))
    for (a, b), up, lo in zip(ends, ups, lows): h = (up(m[:, 0]) + lo(m[:, 0])) / 2; u = np.hypot((m[:, 0] - (a + b) / 2) / ((b - a) * 0.68), (m[:, 2] - h) / 0.0125); want = np.where(u < 1, 0.0015, np.where(u < 1.5, 0.0032, want))
    long_ = l > want * 1.3
    if not long_.any(): break
    p = m[long_].copy(); near = np.abs(deep(p[:, 0], p[:, 2]) - p[:, 1]) < 0.003; p[near, 1] = deep(p[near, 0], p[near, 2]); V, T, lab = split(V, T, lab, {tuple(e): q for e, q in zip(E[long_], p)})
print("finer", len(T))
def cut(V, T, lab, f, ok):
    """Cuts the skin along f = 0 wherever `ok` holds for the crossing."""
    on = sheet(V); v = f(V); near = on & (np.abs(v) < 1e-5); v = np.where(near, 1e-5, v); E = edges(T); E = E[on[E].all(1) & (v[E[:, 0]] * v[E[:, 1]] < 0)]; mark = {}
    for a, b in E: k = v[a] / (v[a] - v[b]); p = V[a] + (V[b] - V[a]) * k; p[1] = deep(p[0], p[2]) if abs(deep(p[0], p[2]) - p[1]) < 0.004 else p[1]; (ok(p) and mark.__setitem__((a, b), p))
    n = len(V); V, T, lab = split(V, T, lab, mark); return V, T, lab, np.arange(n, len(V)), np.r_[v, np.zeros(len(V) - n)]   # (and on which side each point lies)
rims = []; opened = {}
for i, (up, lo, (a, b)) in enumerate(zip(ups, lows, ends)):
    f = lambda P: np.where((P[:, 0] > a) & (P[:, 0] < b), np.minimum(up(P[:, 0]) - P[:, 2], P[:, 2] - lo(P[:, 0])), -1e-4 - np.maximum(a - P[:, 0], P[:, 0] - b)); V, T, lab, new, v = cut(V, T, lab, f, lambda p: True); inner = sheet(V)[T].all(1) & (v[T] > 0).any(1); T, lab = T[~inner], lab[~inner]; rims.append(new)
V, T, lab, new, v = cut(V, T, lab, lambda P: P[:, 2] - lips(P[:, 0]), lambda p: mx0 < p[0] < mx1); below = (v[T] < 0).any(1) & np.isin(T, new).any(1); twin = {int(k): len(V) + n for n, k in enumerate(new)}; V = np.r_[V, V[new]]; T[below] = np.vectorize(lambda k: twin.get(int(k), int(k)))(T[below]); lipU, lipL = np.array(new), np.array([twin[int(k)] for k in new]); order = np.argsort(V[lipU, 0]); lipU, lipL = lipU[order], lipL[order]
u, inv = np.unique(T, return_inverse=True); back = np.full(len(V), -1); back[u] = np.arange(len(u)); V, T = V[u], inv.reshape(-1, 3); lipU, lipL = back[lipU], back[lipL]; rims = [back[r][back[r] >= 0] for r in rims]; on = sheet(V); n0 = len(V); print("open", len(T), "lips", len(lipU), "rims", [len(r) for r in rims])
# The face's skin all belongs to one picture: eyes, lips and brows too.
hair = np.zeros(len(V), bool); hair[T[lab != 0]] = True; P = V; box = on & (np.abs(P[:, 0] - mid) < it.get("box", 0.053)) & (P[:, 2] < it["brow"]) & ~((P[:, 2] < it["chin"] + 0.02) & (P[:, 1] > it.get("collar", 9)) & ((P[:, 2] < it["chin"] - 0.005) | (np.abs(P[:, 0]) > 0.045))); lab[box[T].all(1)] = 0
from scipy.sparse.csgraph import connected_components
def islands(which, least):
    k = np.flatnonzero(which); F = T[k]; c = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(n0,) * 2), False)[1][F[:, 0]]; return k[np.bincount(c)[c] < least]
under_ = P[T].mean(1); lab[(lab == 2) & (np.abs(under_[:, 0]) < 0.045) & (under_[:, 1] < -0.05) & (under_[:, 2] > it["chin"] - 0.006)] = 0; lab[islands(lab != 0, 60)] = 0; lab[islands(lab == 0, 12)] = 1; strands = np.zeros(len(V), bool); strands[T[lab != 0]] = True
E = edges(T); w = np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1); G = coo_matrix((w, (E[:, 0], E[:, 1])), shape=(n0,) * 2).tocsr(); away = dijkstra(G, directed=False, indices=np.flatnonzero(strands), min_only=True, limit=0.05); away[np.isinf(away)] = 0.05; free = soft(away, 0.0005, 0.009)
for x_, z_, r_ in it.get("pits", []):   # (the same for a crumple that cutting the eyes open has left beside them)
    c_ = np.flatnonzero(on & (np.hypot(V[:, 0] - x_, V[:, 2] - z_) < r_)); c_ = np.setdiff1d(c_, np.concatenate(rims)); E_ = np.r_[E, E[:, ::-1]]; n_ = np.maximum(np.bincount(E_[:, 0], minlength=len(V)), 1)[:, None]
    for _ in range(60): at_ = np.stack([np.bincount(E_[:, 0], V[E_[:, 1], k], minlength=len(V)) for k in range(3)], 1) / n_; V[c_] = at_[c_]
# --- how it moves ---
moves = {}; P = V[:n0]; x, z = P[:, 0] - mid, P[:, 2]; upper = z >= lips(P[:, 0]); isL = np.zeros(n0, bool); isL[lipL] = True; upper &= ~isL; isU = np.zeros(n0, bool); isU[lipU] = True; upper |= isU; q = np.unique(T[isU[T].any(1)]); upper[q[~isL[q]]] = True; q = np.unique(T[isL[T].any(1)]); upper[q[~isU[q]]] = False; zl = lips(P[:, 0]); skin = np.zeros(n0, bool); skin[T[lab == 0]] = True
one = (on & ~upper & (np.abs(x) < 0.020) & (z > it["chin"] - 0.004) & (z < zl - 0.009)) | isL; zero = strands | ~skin | (z < it["chin"] - 0.050) | (upper & on & (z > zl - 0.001) & (np.abs(x) < half * 0.8)) | (z > zl + 0.030); fixed = one | zero; L = coo_matrix((1 / np.maximum(np.r_[w, w], 2e-4), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n0,) * 2).tocsr(); A = (diags(np.asarray(L.sum(1)).ravel() + 1e-6) - L).tocsr(); fr = np.flatnonzero(~fixed); fx = np.flatnonzero(fixed); jaw = np.where(isL, np.clip(1 - (np.abs(x) / half) ** 2.3, 0, 1) ** 0.62, one.astype(float));   # (the lower lip hangs in a bow between the corners)
jaw[fr] = splu(A[fr][:, fr].tocsc()).solve(-(A[fr][:, fx] @ jaw[fx])); jaw = np.clip(jaw, 0, 1)
hinge = np.array([0, it["hinge"][0], it["hinge"][1]])
def drop(Q, w, deg=9.0): a = np.radians(deg) * np.asarray(w)[:, None]; r = Q - hinge; y, z_ = r[:, 1:2], r[:, 2:3]; return np.c_[np.zeros(len(Q)), (y * np.cos(a) - z_ * np.sin(a) - y), (y * np.sin(a) + z_ * np.cos(a) - z_)]   # (the front, -y, goes down)
if it.get("threads"):   # (thin threads left between the lips would be drawn out when she opens her mouth: away with them)
    o_ = P + drop(P, jaw); n1, n2 = (np.max([np.linalg.norm(q_[T[:, k]] - q_[T[:, k - 1]], axis=1) for k in range(3)], 0) for q_ in (P, o_)); k_ = on[T].any(1) & (n2 > 3 * n1) & (n2 > 0.0045) & (np.abs(P[T].mean(1)[:, 0] - mid) < half * 1.02); print("threads", k_.sum()); T, lab = T[~k_], lab[~k_]
moves["open"] = drop(P, jaw); near = np.exp(-((z - zl) / 0.0135) ** 2) * on * free; side = np.exp(-((np.abs(x) - half) / 0.0125) ** 2) * near; centre = np.exp(-(x / (half * 0.75)) ** 2) * near; O = np.zeros(n0)
moves["round"] = np.c_[-np.sign(x) * 0.0058 * np.minimum(np.abs(x) / (half * 0.8), 1) * np.maximum(side, centre * 0.75), -0.0036 * centre, np.where(upper, 0.0006, -0.0010) * centre]
moves["wide"] = np.c_[np.sign(x) * 0.0034 * side, 0.0010 * side, 0.0017 * side]
moves["lift"] = np.c_[O, O, (0.0024 * upper * np.exp(-((z - zl) / 0.008) ** 2) * on * soft(1 - np.abs(x) / half, 0, 0.5)) * free]
moves["brows"] = np.c_[O, O, 0.0028 * np.exp(-((z - it["brow"] - 0.003) / 0.008) ** 2) * on * free]
balls, blink = [], np.zeros((n0, 3))
LIDS = it.get("lids"); band = np.zeros((n0, 2))   # (lashes the model has as thick paint and ridges on her upper lids: the lid is laid smooth over the ball instead. [how high, how far past the outer corner]. band: how much, how far above the edge)
chord = lambda i, x: np.interp(x, ends[i], [ups[i](ends[i][0]), ups[i](ends[i][1])]); inner_ = lambda i, s: ends[i][1] - s * (ends[i][1] - ends[i][0]) if ends[i][0] < 0 else ends[i][0] + s * (ends[i][1] - ends[i][0]); S_ = np.linspace(0, 1, 60); BOW = np.mean([chord(i, inner_(i, S_)) - lows[i](inner_(i, S_)) - 0.10 * (ups[i](inner_(i, S_)) - lows[i](inner_(i, S_))) for i in range(2)], 0)   # (both eyes shut along one and the same bow)
for i, (up, lo, (a, b)) in enumerate(zip(ups, lows, ends)):
    iris = np.array(EYES[i]["iris"]); s = np.linspace(a + 0.001, b - 0.001, 40); rim = np.r_[np.c_[s, up(s)], np.c_[s, lo(s)]]; y = deep(rim[:, 0], rim[:, 1]); R = it["ball"]; cx, cz = iris[0] + EYES[i].get("aside", 0), iris[1]; reach = np.sqrt(np.maximum(R * R - (rim[:, 0] - cx) ** 2 - (rim[:, 1] - cz) ** 2, 0)); cy = np.percentile(y + reach, 80) + 0.0004; ball = np.array([cx, cy, cz]); balls.append(ball); print("ball", ball.round(4), "in front of the painted eye by", round(float(deep(*iris) - (cy - R)), 5))
    skin_ = R + it.get("lid", 0.0007); hit = lambda q, zz: cy - np.sqrt(np.maximum(skin_ ** 2 - (q - cx) ** 2 - (zz - cz) ** 2, 0)); q = P[:, 0]; at = on & (q > a - 0.002) & (q < b + 0.002); U_, L_ = up(np.clip(q, a, b)), lo(np.clip(q, a, b)); tall = np.maximum(U_ - L_, 0); shut = L_ + 0.10 * tall
    if LIDS:
        high_, past = LIDS; on = on | (skin & (np.abs(P[:, 1] - deep(q, z)) < 0.012) & (np.abs(q - (a + b) / 2) < (b - a) / 2 + past) & (z - U_ > -0.004) & (z - U_ < high_)); at = on & (q > a - 0.002) & (q < b + 0.002); out_ = np.where(a < 0, a - q, q - b); t = z - np.where(tall > 1e-4, U_, up(a) if a < 0 else up(b)); shut = np.where(tall > 1e-4, chord(i, q) - np.interp(np.abs(q - (b if a < 0 else a)) / (b - a), S_, BOW), shut); rim_ = np.zeros(n0, bool); rim_[rims[i]] = True; much = skin * on * (1 - soft(t, high_ * 0.75, high_)) * (1 - soft(out_, past * 0.6, past)) * np.where(out_ > 0, soft(t, -0.0035, -0.001), 1) * np.where(out_ < -(b - a), 0, 1) * ((t >= -1e-6) | (out_ > 0)); edge_ = rim_ & (t > -1e-4) & (tall > 0.002); free_ = (much > 0.02) & ~edge_; P[edge_, 1] = hit(P[edge_, 0], P[edge_, 2]) - 0.0004
        c_ = connected_components(L, False)[1]; tied = np.zeros(c_.max() + 1, bool); tied[c_[~free_]] = True; lone = free_ & ~tied[c_]; P[lone, 1] += 0.006; free_ &= ~lone   # (loose lashes go behind the lid)
        i1, i0 = np.flatnonzero(free_), np.flatnonzero(~free_); P[i1] = splu(A[i1][:, i1].tocsc()).solve(-(A[i1][:, i0] @ P[i0])); C_ = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n0,) * 2).tocsr(); C_ = (diags(np.asarray(C_.sum(1)).ravel() + 1e-6) - C_).tocsr(); w_ = 1 / np.maximum(np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1), 2e-4); A2 = coo_matrix((np.r_[w_, w_], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n0,) * 2).tocsr(); A2 = (diags(np.asarray(A2.sum(1)).ravel() + 1e-6) - A2).tocsr(); B_ = (A2 @ diags(1 / A2.diagonal()) @ A2).tocsr(); P[i1, 1] = splu(B_[i1][:, i1].tocsc()).solve(-(B_[i1][:, i0] @ P[i0, 1])); q, z = P[:, 0], P[:, 2]; U_, L_ = up(np.clip(q, a, b)), lo(np.clip(q, a, b)); tall = np.maximum(U_ - L_, 0); t = z - np.where(tall > 1e-4, U_, up(a) if a < 0 else up(b)); shut = np.where(tall > 1e-4, chord(i, q) - np.interp(np.abs(q - (b if a < 0 else a)) / (b - a), S_, BOW), L_); band[much > 0] = np.c_[much, np.maximum(t, 0)][much > 0]; print("a lid laid smooth", len(i1), "edge", edge_.sum(), "loose", lone.sum())
    above = at & (z >= (U_ + L_) / 2); t = np.maximum(z - U_, 0); k = 1 - soft(t, 0.0, it["crease"]); dz = -(U_ - shut) * k * above; under = at & ~above; t = np.maximum(L_ - z, 0); dz += (shut - L_) * (1 - soft(t, 0, 0.007)) * under; nz = z + dz; ny = np.minimum(P[:, 1], np.where(tall > 1e-4, hit(q, nz), 9)); body = np.where(above | under, 1.0, 0.0) * soft(np.abs(dz), 0, 0.0006); blink += np.c_[O, (ny - P[:, 1]) * body, dz]
moves["blink"] = blink
# --- what is behind the skin ---
VV, TT, LL, MM = [V], [T], [lab], {k: [m] for k, m in moves.items()}; UVS = {}; base = n0; extra = []   # extra: (first point, points, stuff)
def more(P_, F_, stuff, moved):
    global base
    P_, F_ = np.asarray(P_, float), np.asarray(F_, int); VV.append(P_); TT.append(F_ + base); LL.append(np.full(len(F_), stuff)); [MM[k].append(moved.get(k, np.zeros((len(P_), 3)))) for k in MM]; base += len(P_)
def strip(rows, flip=False): r, n = rows.shape[:2]; i = np.arange(r - 1)[:, None] * n; j = np.arange(n - 1)[None]; a, b, c, e = (i + j).ravel(), (i + j + 1).ravel(), (i + n + j + 1).ravel(), (i + n + j).ravel(); F = np.r_[np.c_[a, b, c], np.c_[a, c, e]]; return rows.reshape(-1, 3), F[:, ::-1] if flip else F
for i, r in enumerate(rims):   # (a lid's edge: two millimetres back to the ball, in the skin's own colour)
    a, b = ends[i]; q = V[r]; top = q[:, 2] > (ups[i](q[:, 0]) + lows[i](q[:, 0])) / 2
    for part, flip in ((top, False), (~top, True)):
        k = r[part]; k = k[np.argsort(V[k, 0])]; k = np.r_[[int(r[np.argmin(V[r, 0])])] if V[k[0], 0] > V[r, 0].min() else [], k, [int(r[np.argmax(V[r, 0])])] if V[k[-1], 0] < V[r, 0].max() else []].astype(int); p = V[k]; inward = p + np.array([0, 0.0028, 0]) + np.c_[np.zeros(len(p)), np.zeros(len(p)), np.full(len(p), 0.0003 if not flip else -0.0003)]; more(*strip(np.array([p, inward]), flip), 3, {m: np.r_[MM[m][0][k], MM[m][0][k]] for m in MM})
for i, r in enumerate(rims):   # (pink flesh behind the ball's edge, which shows in the corners alone)
    a, b = ends[i]; q = V[r]; s_ = np.linspace(a, b, 15); rows = []; mv = {k: [] for k in MM}
    for f in np.linspace(0, 1, 5):
        z_ = lows[i](s_) * (1 - f) + ups[i](s_) * f; rows.append(np.c_[s_, deep(s_, z_) + 0.0022, z_]); near_ = np.array([int(r[np.argmin(np.hypot(q[:, 0] - x_, q[:, 2] - z__))]) for x_, z__ in zip(s_, ups[i](s_) if f > 0.5 else lows[i](s_))]); [mv[k].append(MM[k][0][near_] * (f if f > 0.5 else 0 if f == 0.5 else 1 - f) * (1 if k == 'blink' else 0)) for k in MM]
    more(*strip(np.array(rows)), 8, {k: np.concatenate(m) for k, m in mv.items()})
for k, sg in ((lipU, 1), (lipL, -1)):   # (the lips' inner side, and the dark behind)
    p = V[k]; n = len(p); e = np.sin(np.linspace(0, np.pi, n)) ** 0.5; bow = lambda b_, h: p + np.c_[-0.10 * (p[:, 0] - mid) * (b_ > 0.005), b_ * np.ones(n), sg * h * e]; rows = [p, bow(0.0016, 0.0002), bow(0.0036, 0.0016), bow(0.0065, 0.0060), bow(0.016, 0.013), bow(0.034, 0.012), bow(0.048, 0.0), *([bow(0.053, -0.012), bow(0.053, -0.024)] if sg > 0 else [])]; mv = {}
    for m in MM: base_ = MM[m][0][k]; mv[m] = np.concatenate([base_ * f for f in (1, 1, 0.97, 0.9, 0.75, 0.5, 0.35, 0.2, 0.1)[:len(rows)]])
    more(*strip(np.array(rows), sg < 0), 4, mv)
def teeth(sg):   # (an arch of single teeth, lightly rounded; the lower ones go with the jaw)
    yl = float(deep(mid, lips(mid))); W_, D_ = 0.0245, 0.031; widths = np.array([4.2, 3.4, 3.9, 3.6, 3.6, 5.0]) if sg > 0 else np.array([2.8, 3.0, 3.5, 3.6, 3.6, 5.2]); widths = widths / 1000; cuts = np.r_[-np.cumsum(widths)[::-1], 0, np.cumsum(widths)]; S = []
    for a, b in zip(cuts[:-1], cuts[1:]): S += [(a + (b - a) * f, 1 - (2 * f - 1) ** 4) for f in (0.03, 0.2, 0.5, 0.8, 0.97)]
    ang = np.linspace(-1.45, 1.45, 400); arc = np.stack([W_ * np.sin(ang), D_ * (1 - np.cos(ang))], 1); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(arc, axis=0), axis=1))]; s -= s[-1] / 2; f = lambda v: np.array([np.interp(v, s, arc[:, 0]), np.interp(v, s, arc[:, 1])]); rows = []; edge = float(lips(mid)) + (-0.0016 if sg > 0 else -0.0032)
    for h, out_ in (((0.0, 0.5), (0.0006, 0.15), (0.004, -0.1), (0.0078, 0.1), (0.0088, 0.5), (0.0125, -0.4), (0.016, 0.2)) if sg > 0 else ((0.0, 0.5), (0.0006, 0.2), (0.003, 0.2), (0.0062, 0.6), (0.0070, 1.2), (0.0082, 2.0), (0.0090, 5.0))):
        row = []
        for v, round_ in S: c, y = f(v); e = f(v + 1e-4) - f(v - 1e-4); n_ = np.array([-e[1], e[0]]); n_ /= np.linalg.norm(n_); n_ = n_ if n_[1] < 0 else -n_; q = np.array([c, y]) + n_ * (round_ * 0.0007 * (h < 0.0085) - out_ * 0.0014); tip = 0.0002 * (1 - round_) * (h < 0.0005); row.append([mid + q[0], yl + (0.0046 if sg > 0 else 0.0072) + q[1], edge + sg * (h + tip)])
        rows.append(row)
    P_, F_ = strip(np.array(rows), sg < 0); more(P_, F_, 5 if sg > 0 else 6, {} if sg > 0 else {"open": drop(P_, np.ones(len(P_)))})
teeth(1); teeth(-1)
t, a = np.meshgrid(np.linspace(0, 1, 9), np.linspace(-1, 1, 9), indexing="ij"); yl = float(deep(mid, lips(mid))); wide = 0.0165 * np.sqrt(np.clip(1 - (1 - t) ** 3.2, 0.0, 1)); q = np.stack([mid + a * wide, yl + 0.010 + 0.036 * t, float(lips(mid)) - 0.0075 + 0.0045 * np.sin(np.pi * np.clip(t * 0.8 + 0.12, 0, 1)) - 0.004 * a * a + 0.0008 * np.abs(a) ** 0.5], 2); P_, F_ = strip(q); more(P_, F_[:, ::-1], 7, {"open": drop(P_, np.full(len(P_), 0.82))})
V, T, lab = np.concatenate(VV), np.concatenate(TT), np.concatenate(LL); np.savez(out, **({"front": g["C"], "front_at": np.array([X0, Z1, ST])} if it.get("own_lids") else {}), V=V, T=T, lab=lab, balls=np.array(balls), band=band, sheet=np.r_[on, np.ones(len(V) - n0, bool)], n0=n0, lids=json.dumps([[r.tolist()] for r in rims]), **{f"move/{k}": np.concatenate(m) for k, m in MM.items()})
print("done", len(V), len(T), np.bincount(lab), {k: round(float(np.linalg.norm(np.concatenate(m), axis=1).max()) * 1000, 1) for k, m in MM.items()})
