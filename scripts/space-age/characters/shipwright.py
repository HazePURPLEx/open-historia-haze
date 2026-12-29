"""The rest of a bust that was sawn off at the chest and the shoulders, on our own body: her plates go on down to the waist with the same gold seams, and under them sleeves, a coat open in front, trousers and boots.
python shipwright.py <face.npz> <bare.json> <boots.json> <who.json: "seams"> <out.npz>      Each piece light and fine, with how much each bone pulls it, as gown.py writes them."""
import bpy, json, sys, numpy as np
from mathutils import Vector
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates as read_at
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from hand import hand; from shapes import *; from stance import stand; import skirt as chains
face, bare, boots, who, out = sys.argv[1:6]; globals().update(stand(bare, boots)); it = json.load(open(who)); f_ = np.load(face); rng = np.random.default_rng(6); GOLD = (0.56, 0.34, 0.12); ARMS = [at[b + s] for b in ("arm", "fore", "hand") for s in "LR"]
def smooth_at(a, at_): at_ = np.broadcast_arrays(*[np.asarray(v, float) for v in at_]); return read_at(a, [np.atleast_1d(v).ravel() for v in at_], order=1, mode="nearest").reshape(at_[0].shape)
def edges(F): return np.unique(np.sort(np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1), axis=0)
def inner(P, F): E = np.sort(np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1); e, c = np.unique(E, axis=0, return_counts=True); k = np.ones(len(P)); k[np.unique(e[c == 1])] = 0; return k
def cord(name, line, N, thick, closed=True, light=0, X=None):   # (a round gold bead; `light`: into the light model too, with so many sides)
    L, N = np.asarray(line, float), np.asarray(N, float); N = N / np.linalg.norm(N, axis=1, keepdims=True); d = (np.roll(L, -1, 0) - np.roll(L, 1, 0)) if closed else np.gradient(L, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); S = np.cross(N, d)
    for sides, to in ((12, "fine"), (light, "light")):
        if not sides: continue
        e = np.linspace(0, 2 * np.pi, sides, endpoint=False); rows = np.stack([L + (S * np.cos(x) + N * np.sin(x)) * thick * (1.04 if to == "light" else 1) for x in np.r_[e, e[:1]]]); p, g = grid(rows, closed); g = facing(p, g, np.tile(L, (sides + 1, 1)))
        if to == "fine": fine(name, p, g, "gold", np.tile(GOLD, (len(p), 1)))
        else: piece(name, p, g, X)
def facing(p, g, middle): n = np.cross(p[g[:, 1]] - p[g[:, 0]], p[g[:, 2]] - p[g[:, 0]]); m = middle[g].mean(1) if np.ndim(middle) == 2 else middle; return g[:, ::-1] if (n * (p[g].mean(1) - m)).sum() < 0 else g
# --- cloth over trunk and arms, drawn to lie just under what the bust brings along ---
sp, sf = one_skin([(P, F[(P[F][..., 2] > 0.95).all(1)]), (VP, VF)], ([-0.75, -0.30, 0.95], [0.75, 0.25, 1.62])); sX = (lambda d, i: (np.r_[own, vown][i] * (1 / (d + 0.002))[..., None]).sum(1) / (1 / (d + 0.002)).sum(1)[:, None])(*cKDTree(np.r_[P, VP]).query(sp, k=6)); sp = stood(sp, sX)
past = np.max([(sp - o["e"]) @ o["down"] / o["long"] - 9 * (np.sign(sp[:, 0]) != np.sign(o["e"][0])) for o in SHAPE.values()], 0); a_ = sX[:, ARMS].sum(1); use = ((past[sf] < 1.03) | (a_[sf] < 0.5)).all(1) & ((sp[sf][..., 2].min(1) > 1.095) | (a_[sf].min(1) > 0.6)) & (sp[sf][..., 2].max(1) < 1.545) & ~((np.hypot(sp[sf][..., 0], sp[sf][..., 1] + 0.01) < 0.062) & (sp[sf][..., 2] > 1.47)).any(1)
p, f, X = used(sp, sf[use], sX); p = eased(p, f, 6, 0.5, inner(p, f)); a_ = X[:, ARMS].sum(1); flat = eased(p, f, 60, 0.5, inner(p, f)); valley = soft(np.abs(p[:, 0]), 0.075, 0.03) * soft(p[:, 1], -0.05, -0.09) * soft(p[:, 2], 1.28, 1.34) * (1 - soft(p[:, 2], 1.45, 1.49)); p = p + (flat - p) * (0.85 * valley)[:, None]; base = p + normals(p, f) * 0.0042; base = eased(base, f, 3, 0.5, inner(p, f))
FV, FT, FL = f_["V"], f_["T"], f_["lab"]; worn = FT[FL == 2]; m_ = FV[worn].mean(1); strip = (np.abs(m_[:, 0]) > 0.105) & (m_[:, 1] > -0.055) & (m_[:, 2] < 1.45); hers = tree(FV, worn[~strip]);   # (a strip of the sawn edge runs through under her arms: that goes)
rim_e = np.sort(np.r_[worn[:, [0, 1]], worn[:, [1, 2]], worn[:, [2, 0]]], 1); re_, rc = np.unique(rim_e, axis=0, return_counts=True); border = np.unique(re_[rc == 1]); near_border = cKDTree(FV[border])
mid = lambda z: np.interp(z, [0.99, 1.12, 1.25, 1.40, 1.5], [-0.045, -0.040, -0.035, -0.040, -0.03])
known = np.zeros(len(base), bool); D = np.zeros_like(base)
for i in np.flatnonzero((base[:, 2] > 1.33) & (base[:, 2] < 1.505) & ((a_ < 0.5) | ((a_ < 0.9) & (base[:, 2] > 1.43)))):   # (along the ray from the middle of her body: where her plates lie there)
    c = np.array([0, mid(base[i, 2]), base[i, 2]]); r = base[i] - c; far = np.linalg.norm(r); d = r / far; h = hers.ray_cast(Vector(c + d * (far - 0.05)), Vector(d), 0.11)
    if h[0] is None: continue
    q = np.array(h[0]); known[i] = True; D[i] = q - d * 0.0032 - base[i]
E = edges(f); w = 1 / np.maximum(np.linalg.norm(base[E[:, 0]] - base[E[:, 1]], axis=1), 5e-4); A = coo_matrix((np.r_[w, w], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(base),) * 2).tocsr(); step = np.median(1 / w); size = (step / 0.055) ** 2 * np.asarray(A.sum(1)).ravel() / 4; hold = size + (np.where(a_ > 0.6, 1e3, 0) + 1e3 * soft(base[:, 2], 1.505, 1.535)) * (~known); free = np.flatnonzero(~known); fx = np.flatnonzero(known); D[free] = splu((diags(np.asarray(A.sum(1)).ravel() + hold) - A).tocsr()[free][:, free].tocsc()).solve(A[free][:, fx] @ D[fx]); print("under her plates", known.sum(), "moved by up to", np.linalg.norm(D[known], axis=1).max().round(3), "median", np.median(np.linalg.norm(D[known], axis=1)).round(4))
base = base + D; base = eased(base, f, 4, 0.5, inner(p, f) * ~known)
bare_ = lambda p, f: f[~((p[f][..., 2] > 1.472) & (np.abs(p[f][..., 0]) < 0.098) & (p[f][..., 1] < 0.03)).any(1)]   # (her own collar is there)
short = lambda p, f: bare_(p, f)[(np.max([(p - o["e"]) @ o["down"] / o["long"] - 9 * (np.sign(p[:, 0]) != np.sign(o["e"][0])) for o in SHAPE.values()], 0)[bare_(p, f)] < 0.975).all(1)]; q, g = lighter(base, f, 8600); g = short(q, g); d, i = cKDTree(base).query(q, k=4); w = 1 / (d + 1e-4); piece("bodice", q, g, (X[i] * w[..., None]).sum(1) / w.sum(1)[:, None]); fine("bodice", base - normals(base, f) * 0.0008, (lambda g: g[(a_[g] < 0.12).all(1)])(short(base, f)), "hide"); fine("bodice", base - normals(base, f) * 0.0008, (lambda g: g[(a_[g] >= 0.12).any(1) & (a_[g] < 0.6).all(1)])(short(base, f)), "sea"); fine("sleeves", base, (lambda g: g[(a_[g] > 0.45).any(1)])(short(base, f)), "sea"); of_arm = (lambda t: lambda q: a_[t.query(q)[1]])(cKDTree(base))
# --- her plates, on down to the waist ---
torso = tree(*used(base, f[(a_[f] < 0.45).all(1)])[:2]); NZ, NA = 150, 720; zs = np.linspace(1.100, 1.560, NZ); an = np.linspace(-np.pi, np.pi, NA, endpoint=False); R = np.full((NZ, NA), np.nan)
for i, z in enumerate(zs):
    for j, a in enumerate(an): d = np.array([np.sin(a), -np.cos(a), 0]); c = np.array([0, mid(z), z]); h = torso.ray_cast(Vector(c + d * 0.45), Vector(-d), 0.45)[0]; R[i, j] = (np.array(h) - c) @ d if h is not None else np.nan
ok = ~np.isnan(R) & (R > 0.03); blur = lambda a, s: gaussian_filter(a, s, mode=("nearest", "wrap")); R = np.where(ok, R, 0); full = blur(R, (4, 8)) / np.maximum(blur(ok.astype(float), (4, 8)), 1e-3); R = np.where(ok, R, full); R = blur(R, (1.0, 2.0))
def on_trunk(z, a, w=0.0):
    z, a, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (z, a, w)]); r = smooth_at(np.pad(R, ((0, 0), (3, 3)), mode="wrap"), [np.interp(z, zs, np.arange(NZ)), (a + np.pi) % (2 * np.pi) / (2 * np.pi) * NA + 3]) + w; return np.stack([r * np.sin(a), mid(z) - r * np.cos(a), z], -1)
def off_trunk(z, a): e = 0.004; u, v = on_trunk(z, a + 0.02) - on_trunk(z, a - 0.02), on_trunk(np.asarray(z) + e, a) - on_trunk(np.asarray(z) - e, a); n = np.cross(u, v); return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
Zg, Ag = np.meshgrid(zs, an, indexing="ij"); open_ = (of_arm(on_trunk(Zg, Ag).reshape(-1, 3)).reshape(NZ, NA) < 0.30) & (Zg < 1.502); open_ = gaussian_filter(open_.astype(float), (2.5, 6), mode=("nearest", "wrap")); on = lambda z, a: smooth_at(np.pad(open_, ((0, 0), (3, 3)), mode="wrap"), [np.interp(z, zs, np.arange(NZ)), (np.asarray(a) + np.pi) % (2 * np.pi) / (2 * np.pi) * NA + 3]) > 0.5
wrapped = lambda a: (np.asarray(a) + np.pi) % (2 * np.pi) - np.pi; SEAMS = [(np.radians(a), low_) for a, low_ in it["seams"]["down"]]; LEVELS = it["seams"]["round"]; level = lambda l, a: l[0] - l[1] * np.maximum(0, 1 - np.abs(wrapped(a + 0.07)) / 0.62) - 0.012 * np.cos(a) * (np.cos(a) > 0); ends_at = lambda a, low_: level(LEVELS[low_], a) if low_ < len(LEVELS) else 0 * np.asarray(a) + 1.09; edge_a = lambda z, a: np.min([np.where(z > ends_at(a0, low_), np.abs(wrapped(a - a0)), 9.0) for a0, low_ in SEAMS], 0)
z_, a__ = np.meshgrid(np.linspace(1.104, 1.555, 420), np.linspace(-np.pi, np.pi, 1700, endpoint=False), indexing="ij"); away_ = np.minimum(edge_a(z_, a__) * 0.125, np.min([np.abs(z_ - level(l, a__)) for l in LEVELS], 0)); puff = 0.0022 * (1 - np.exp(-away_ / 0.0065)); pl = on_trunk(z_, a__, 0.0006 + puff); n1, n2 = z_.shape; g_, h_ = grid(pl); keep = on(z_, a__).ravel(); h_ = facing(g_, h_, np.stack([0 * z_, mid(z_), z_], -1).reshape(-1, 3)); fine("bodice", g_, h_[keep[h_].all(1)], "pearl")
near_her = cKDTree(np.r_[FV[worn].mean(1), FV[worn].reshape(-1, 3)])
def runs(z, a, thick, name="bodice"):   # (a bead along a line on her trunk, wherever there are plates)
    k = on(z, a) & (near_her.query(on_trunk(z, a, 0.0012))[0] > 0.0042); s = np.flatnonzero(np.diff(np.r_[0, k.astype(int), 0]))
    for a0, a1 in zip(s[::2], s[1::2]):
        if a1 - a0 > 6: cord(name, on_trunk(z[a0:a1], a[a0:a1], 0.0012), off_trunk(z[a0:a1], a[a0:a1]), thick, False)
for s, low_ in SEAMS: z = np.linspace(max(1.105, float(ends_at(s, low_))), 1.50, 260); runs(z, np.full(260, s), 0.0017)
from skimage.measure import find_contours
for q in find_contours(np.pad(open_, ((0, 0), (0, 0))), 0.5):   # (round the armholes)
    z, a = np.interp(q[:, 0], np.arange(NZ), zs), an[0] + q[:, 1] * (an[1] - an[0]); k = (z < 1.485) & (z > 1.12) & (near_her.query(on_trunk(z, a, 0.0012))[0] > 0.0042)
    z, a = [gaussian_filter1d(v, 3) for v in (z, a)]; e_ = np.flatnonzero(np.diff(np.r_[0, k.astype(int), 0]))
    for a0, a1 in zip(e_[::2], e_[1::2]):
        if a1 - a0 > 15: cord("bodice", on_trunk(z[a0:a1], a[a0:a1], 0.0012), off_trunk(z[a0:a1], a[a0:a1]), 0.0022, False)
for l in LEVELS: a = np.linspace(-np.pi, np.pi, 1400); runs(level(l, a), a, 0.0017)
# Where the bust was sawn a gold edge runs along it.
S_ = {}; [S_.setdefault(int(x), []).append(int(y)) for a, b in re_[rc == 1] for x, y in ((a, b), (b, a))]
cuts = [np.array(c) for c in it["place"]["cuts"]]; seen = set(); loops = []
for s in S_:
    if s in seen: continue
    lp = [s]; seen.add(s)
    while True:
        n = [q for q in S_[lp[-1]] if q not in seen]
        if not n: break
        lp.append(n[0]); seen.add(n[0])
    loops.append(lp)
loops = [FV[l] for l in loops if np.linalg.norm(np.diff(FV[l], axis=0), axis=1).sum() > 0.12]; print("edges of the bust", [(len(l), l.min(0).round(2).tolist(), l.max(0).round(2).tolist()) for l in loops])
FN = normals(FV, FT); nt = cKDTree(FV[np.unique(worn)]); ni = np.unique(worn)
for l in loops[:1]:   # (the sawn edge itself; the others lie under her hair)
    l = np.roll(l, -int(np.argmax(l[:, 1])), 0); l = l[~((l[:, 1] > 0.045) & (l[:, 2] < 1.52)) & (l[:, 2] < 1.50) & ~((l[:, 1] > -0.078) & (l[:, 2] < 1.43)) & (of_arm(l) < 0.55)]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(l, axis=0), axis=1))]; m = max(12, int(s[-1] / 0.006)); L = np.stack([np.interp(np.linspace(0, s[-1], m), s, l[:, k]) for k in range(3)], 1); ring_ = np.linalg.norm(l[0] - l[-1]) < 0.02; L = gaussian_filter1d(L, 1.6, axis=0, mode="wrap" if ring_ else "nearest"); L = L[:-1] if ring_ else L; ring_ = ring_ and np.linalg.norm(L[0] - L[-1]) < 0.02; N = FN[ni[nt.query(L)[1]]]; N = gaussian_filter1d(N, 3, axis=0, mode="wrap" if ring_ else "nearest"); N /= np.linalg.norm(N, axis=1, keepdims=True); 
    cord("rim", L, N, 0.0026, ring_, light=6)
# --- a guard on each shoulder, two plates one over the other, that hides where the bust was sawn ---
covered = [np.flatnonzero(FL == 2)[strip]]; hers_and = tree(np.r_[base, FV], np.r_[f, worn + len(base)])
for s, side in ((1, "L"), (-1, "R")):
    c0 = np.array([s * 0.118, 0.012, 1.470]); side_ = unit(np.array([s, 0, 0.16])); fwd = np.array([0, -1.0, 0]); up = np.cross(fwd, side_); up = up if up[2] > 0 else -up   # (from inside the shoulder: t 0 over the top .. 1 down the arm, u -1 back .. 1 front)
    aim = lambda t, u: (lambda e, b: np.cos(b)[..., None] * (np.cos(e)[..., None] * side_ + np.sin(e)[..., None] * up) + np.sin(b)[..., None] * fwd)(np.radians(78 - 112 * np.asarray(t, float)), np.radians(66 * np.asarray(u, float) * (1 - 0.10 * np.asarray(t, float))) + 0.05)
    n_ = 41; Tg, Ug = np.meshgrid(np.linspace(-0.05, 1.05, n_), np.linspace(-1.06, 1.06, n_), indexing="ij"); d_ = aim(Tg, Ug); hit = np.full((n_, n_), np.nan)
    for i in range(n_):
        for j in range(n_): h = hers_and.ray_cast(Vector(c0 + d_[i, j] * 0.17), Vector(-d_[i, j]), 0.17); hit[i, j] = (np.array(h[0]) - c0) @ d_[i, j] if h[0] is not None else 0.03
    dome_ = np.maximum(hit, gaussian_filter(hit, 6, mode="nearest")); dome_ = np.maximum(gaussian_filter(dome_, 2.5, mode="nearest"), hit) + 0.004; dome_ = gaussian_filter(dome_, 1.5, mode="nearest"); on_cap = lambda t, u, w=0.0: (lambda t, u, w: c0 + aim(t, u) * (smooth_at(dome_, [(t + 0.05) / 1.10 * (n_ - 1), (u + 1.06) / 2.12 * (n_ - 1)]) + w)[..., None])(*np.broadcast_arrays(*[np.asarray(v, float) for v in (t, u, w)]))
    m_ = FV[worn].mean(1) - c0; far_ = np.linalg.norm(m_, axis=1); e_ = np.degrees(np.arctan2(m_ @ up, m_ @ side_)); b_ = np.degrees(np.arcsin(np.clip(m_ @ fwd / far_, -1, 1))); t_ = (78 - e_) / 112; u_ = (b_ - 2.9) / 62; covered.append(np.flatnonzero(FL == 2)[(t_ > 0.10) & (t_ < 0.93) & (np.abs(u_) < 0.86) & (far_ > 0.05)])   # (what the bust has under the guard)
    for t0, t1, lift, thick in ((0.50, 1.0, 0.0030, 0.0024), (0.0, 0.64, 0.0085, 0.0028)):
        bow = lambda t, u, t0=t0, t1=t1: t0 + (t1 - t0) * np.asarray(t) - 0.10 * (1 - np.cos(np.asarray(u) * 1.25)) * np.asarray(t); name = f"guard{side}"; T_, U_ = np.meshgrid([0, 0, 0.12, 0.3, 0.5, 0.7, 0.88, 1, 1.0], [-1, -1, -0.8, -0.5, -0.2, 0.2, 0.5, 0.8, 1, 1], indexing="ij"); w = np.full(T_.shape, lift + 0.0008); w[0] = w[-1] = w[:, 0] = w[:, -1] = lift - 0.0045; g_, h_ = grid(on_cap(bow(T_, U_), U_, w), False); X_ = np.zeros((len(g_), len(BONES))); held = (0.12 + 0.82 * soft(bow(T_, U_), 0.12, 0.72)).ravel(); X_[:, at["clav" + side]] = 1 - held; X_[:, at["arm" + side]] = held; piece(name, g_, facing(g_, h_, c0), X_)
        T_, U_ = np.meshgrid(np.linspace(0, 1, 170), np.linspace(-1, 1, 260), indexing="ij"); lines = [-0.36, 0.36]; close = np.minimum.reduce([(1 - np.abs(U_)) * 0.09, T_ * 0.08, (1 - T_) * 0.08] + [np.abs(U_ - x) * 0.09 for x in lines]); g_, h_ = grid(on_cap(bow(T_, U_), U_, lift + 0.0024 * (1 - np.exp(-close / 0.006))), False); fine(name, g_, facing(g_, h_, c0), "pearl")
        e = np.r_[np.c_[np.linspace(0.01, 0.985, 120), np.full(120, -0.985)], np.c_[np.full(240, 0.985), np.linspace(-0.985, 0.985, 240)][1:], np.c_[np.linspace(0.985, 0.01, 120), np.full(120, 0.985)][1:], np.c_[np.full(240, 0.01), np.linspace(0.985, -0.985, 240)][1:-1]]; ln = gaussian_filter1d(on_cap(bow(e[:, 0], e[:, 1]), e[:, 1], lift + 0.0012), 1.5, axis=0, mode="wrap"); cord(name, ln, ln - c0, thick)
        for x in lines: t_ = np.linspace(0.01, 0.985, 160); ln = on_cap(bow(t_, 0 * t_ + x), 0 * t_ + x, lift + 0.0012); cord(name, ln, ln - c0, 0.0019, False)
# --- a coat from the waist to the knee, open in front ---
hips = tree(np.r_[B, VB], np.r_[F[(arms[F] < 0.2).all(1)], VF + len(B)]); COLS, ROWS, Z0, Z1 = 112, 20, 1.128, 0.545; cols = np.linspace(0, 1, COLS + 1); zr = Z0 + (Z1 - Z0) * np.linspace(0, 1, ROWS); rows, plain_r = np.zeros((ROWS, COLS + 1, 3)), np.zeros((ROWS, 361)); mids = np.interp(zr, [0.5, 0.95, 1.2], [-0.03, -0.035, -0.040]); ang = np.linspace(0, 2 * np.pi, 361)
reach = np.array([[max(0.02, (np.array(h) - c) @ d) if (h := hips.ray_cast(Vector((c := np.array([0, y, z])) + (d := np.array([np.sin(a), -np.cos(a), 0])) * 0.6), Vector(-d), 0.6)[0]) is not None else 0.02 for a in ang] for z, y in zip(zr, mids)]); reach = np.maximum(reach, reach[:, ::-1]); hang_ = np.maximum.accumulate(gaussian_filter(reach, (0.8, 9), mode=("nearest", "wrap")) + 0.013, 0); top_r = np.linalg.norm(on_trunk(np.full(361, 1.128), ang)[:, :2] - [0, mid(1.128)], axis=1) + 0.0035; t = np.linspace(0, 1, ROWS)[:, None]; wide = 1 / np.sqrt((np.sin(ang) / 0.262) ** 2 + (np.cos(ang) / np.where(np.cos(ang) > 0, 0.222, 0.268)) ** 2); k = soft(t, 0.05, 1.2) / soft(1, 0.05, 1.2); r = np.maximum(hang_, hang_ + (wide - hang_) * k); r = top_r * (1 - soft(t, 0, 0.12)) + np.maximum(r, top_r) * soft(t, 0, 0.12); plain_r = gaussian_filter(r, (1.0, 5), mode=("nearest", "wrap"))
r = plain_r + 0.016 * t ** 1.2 * np.sin(13 * ang + 0.8 * np.sin(2 * ang)) * soft(np.minimum(ang, 2 * np.pi - ang), 0.25, 0.7); r = np.maximum(r, reach + 0.009 * soft(t, 0.02, 0.1)); gap = lambda t: np.radians(4 + 20 * t ** 0.9)
def on_coat(i, c, w=0.0):   # (i rows down, c 0 .. 1 from one front edge round to the other)
    i, c, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (i, c, w)]); t_ = i / (ROWS - 1); a = gap(t_) + (2 * np.pi - 2 * gap(t_)) * c; q = read_at(r, [i.ravel(), a.ravel() / (2 * np.pi) * 360], order=3, mode="nearest").reshape(i.shape) + w; return np.stack([q * np.sin(a), np.interp(i, np.arange(ROWS), mids) - q * np.cos(a) + 0.02 * t_ * (0.5 - 0.5 * np.cos(a)), np.interp(i, np.arange(ROWS), zr) - 0.02 * t_ * (0.5 - 0.5 * np.cos(a))], -1)
DOWN = (1.02, 0.78, 0.545); centre = lambda z: np.interp(z, zr[::-1], mids[::-1]); hung = lambda z, k: (lambda q, a: np.array([q * np.sin(a), centre(z) - q * np.cos(a), z]))(read_at(plain_r, [[np.interp(-z, -zr, np.arange(ROWS))], [chains.ROUND[k] / (2 * np.pi) * 360]], order=1, mode="nearest").item(), chains.ROUND[k]); joints |= chains.joints(hung, DOWN); swung = lambda p: chains.pulled(p, centre, DOWN, at, len(BONES))
def off_coat(i, c): e = 0.05; ce = 0.002; u = on_coat(i, np.clip(np.asarray(c) + ce, 0, 1)) - on_coat(i, np.clip(np.asarray(c) - ce, 0, 1)); v = on_coat(np.minimum(np.asarray(i) + e, ROWS - 1), c) - on_coat(np.maximum(np.asarray(i) - e, 0), c); n = np.cross(v, u); return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
I, C_ = np.meshgrid(np.arange(ROWS), cols, indexing="ij"); cp, cf = grid(on_coat(I, C_), False); axis = np.stack([0 * cp[:, 0], centre(cp[:, 2]), cp[:, 2]], 1); cf = facing(cp, cf, axis); piece("coat", cp, cf, swung(cp)); I, C_ = np.meshgrid(np.linspace(0, ROWS - 1, 300), np.linspace(0, 1, 1300), indexing="ij"); g_, h_ = grid(on_coat(I, C_), False); h_ = facing(g_, h_, np.stack([0 * g_[:, 0], centre(g_[:, 2]), g_[:, 2]], 1)); fine("coat", g_, h_, "sea")
down = lambda i: ROWS - 1 - i; many = 1600; c = np.linspace(0, 1, many); hem = on_coat(np.full(many, down(0.0)), c); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(hem, axis=0), axis=1))]; waves = round(s[-1] / 0.062)
for up_, th in ((0.18, 0.0026), (2.35, 0.0019)): i = np.full(many, down(up_)); cord("coat", on_coat(i, c, 0.0008), off_coat(i, c), th, False)
for c0 in (0.0035, 0.9965): i = np.linspace(0, down(0.18), 500); cord("coat", on_coat(i, np.full(500, c0), 0.0008), off_coat(i, np.full(500, c0)), 0.0026, False)
# (a wave of the sea that runs up and curls over, again and again along the hem)
u = np.linspace(0, 1, 60); back_ = np.stack([-0.35 + 0.95 * u, 0.02 + 0.80 * soft(u, 0.0, 1.0) ** 1.25], 1); q = np.linspace(0.0, 2.55 * np.pi, 90); rad = 0.30 * (1 - q / q[-1]) ** 0.75 + 0.035; roll = np.stack([0.60 + rad * np.sin(q), 0.82 - 0.30 + rad * np.cos(q)], 1); roll = roll + (back_[-1] - roll[0]); one = gaussian_filter1d(np.r_[back_, roll[1:]], 1.2, axis=0, mode="nearest"); long_ = s[-1] / waves
for k in range(waves): x = (k + 0.42 + one[:, 0] * 0.98) * long_; ok_ = (x > 0.012) & (x < s[-1] - 0.012); c_ = np.interp(x, s, c); i = down(0.42 + one[:, 1] * 1.62); ok_.sum() > 20 and cord("coat", on_coat(i[ok_], c_[ok_], 0.0006), off_coat(i[ok_], c_[ok_]), 0.0017, False)
# --- four plates that hang from the belt over the coat ---
def shield(name, a0, a1, z0, z1):
    hold_ = np.array([[max(0.02, np.linalg.norm(on_coat(np.interp(-z, -zr, np.arange(ROWS)), (a % (2 * np.pi) - gap(np.interp(-z, -zr, np.linspace(0, 1, ROWS)))) / (2 * np.pi - 2 * gap(np.interp(-z, -zr, np.linspace(0, 1, ROWS)))))[:2] - [0, centre(z)])) for a in np.linspace(a0, a1, 25)] for z in np.linspace(z0, z1, 25)]); most = gaussian_filter(np.maximum.accumulate(hold_, 0), (2, 3), mode="nearest"); most = np.maximum(most, hold_)
    def on_it(t, u, w=0.0):   # (t down, u across -1 .. 1; the lower end comes to a point)
        t, u, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (t, u, w)]); z = z0 + (z1 - z0) * t * (1 - 0.30 * np.abs(u) ** 1.7); half = 1 - 0.14 * soft(t, 0.35, 1.0); a = (a0 + a1) / 2 + (a1 - a0) / 2 * u * half; q = smooth_at(most, [(z - z0) / (z1 - z0) * 24, (a - a0) / (a1 - a0) * 24]) + w + 0.0075 * soft(z0 - z, 0.012, 0.036) - 0.0015 + 0.010 * t; return np.stack([q * np.sin(a), centre(z) - q * np.cos(a), z], -1)
    T_, U_ = np.meshgrid(np.r_[0, np.linspace(0, 1, 9), 1], np.r_[-1, np.linspace(-1, 1, 9), 1], indexing="ij"); w = np.full(T_.shape, 0.0012); w[0] = w[-1] = -0.004; w[:, 0] = w[:, -1] = -0.004; g_, h_ = grid(on_it(T_, U_, w), False); ax_ = lambda g: np.stack([0 * g[:, 0], centre(g[:, 2]), g[:, 2]], 1); h_ = facing(g_, h_, ax_(g_)); X_ = swung(g_); piece(name, g_, h_, X_)
    T_, U_ = np.meshgrid(np.linspace(0, 1, 150), np.linspace(-1, 1, 150), indexing="ij"); near_ = np.minimum(np.minimum(1 - np.abs(U_), (1 - T_) * 1.6), np.abs(U_) * 1.0 + 0.0) * 0.06; puff = 0.0026 * (1 - np.exp(-near_ / 0.006)); g_, h_ = grid(on_it(T_, U_, puff), False); fine(name, g_, facing(g_, h_, ax_(g_)), "pearl")
    e = np.r_[np.c_[np.linspace(0, 1, 200), np.full(200, -0.985)], np.c_[np.full(200, 0.99), np.linspace(-0.985, 0.985, 200)][1:], np.c_[np.linspace(1, 0, 200), np.full(200, 0.985)][1:]]; ln = on_it(e[:, 0], e[:, 1], 0.0012); ln = gaussian_filter1d(ln, 1.5, axis=0, mode="nearest"); cord(name, ln, ln - ax_(ln), 0.0026, False); t_ = np.linspace(0.0, 0.985, 160); ln = on_it(t_, 0 * t_, 0.0010); cord(name, ln, ln - ax_(ln), 0.0017, False)
for name, a0, a1, z1 in (("shieldA", 14, 58, 0.905), ("shieldB", -58, -14, 0.905), ("shieldC", 64, 116, 0.925), ("shieldD", -116, -64, 0.925)): shield(name, np.radians(a0), np.radians(a1), 1.114, z1)
# --- a broad belt with a gold ring in front ---
LINE_ = 1.128; ga = np.linspace(-np.pi, np.pi, 97)[:-1]; vs_ = np.linspace(0.022, -0.030, 6); belt_r = np.stack([np.maximum(np.linalg.norm(on_trunk(np.full(96, LINE_ + v), ga)[:, :2] - [0, mid(LINE_ + v)], axis=1) + 0.003, np.interp(ga % (2 * np.pi), ang, plain_r[1]) if v < 0.0 else 0) for v in vs_]); belt_r = np.maximum(belt_r, gaussian_filter(belt_r, (1.2, 2.0), mode=("nearest", "wrap"))) + 0.0045
def on_belt(a, v, w): a, v, w = np.broadcast_arrays(*[np.asarray(x, float) for x in (a, v, w)]); dip = -0.010 * np.exp(-(wrapped(a) / 0.5) ** 2); q = smooth_at(np.concatenate([belt_r, belt_r[:, :1]], 1), [np.interp(-(v + dip), -vs_, np.arange(6)), (a % (2 * np.pi) - ga[0]) % (2 * np.pi) / (2 * np.pi) * 96]) + w; return np.stack([q * np.sin(a), mid(LINE_) - q * np.cos(a), LINE_ + v + dip], -1)
prof = [(0.021, -0.010), (0.021, 0.0002), (0.0195, 0.0024), (-0.0195, 0.0024), (-0.021, 0.0002), (-0.021, -0.008)]; g_, h_ = grid(np.stack([on_belt(ga, v, w) for v, w in prof])); ax_ = np.stack([0 * g_[:, 0], np.full(len(g_), mid(LINE_)), g_[:, 2]], 1); piece("belt", g_, facing(g_, h_, ax_), trunk(g_)); a2 = np.linspace(-np.pi, np.pi, 900, endpoint=False); vv = np.linspace(0.021, -0.021, 40); g_, h_ = grid(np.stack([on_belt(a2, v, 0.0018 - 0.0012 * np.exp(-((abs(v) - 0.0150) / 0.0009) ** 2)) for v in vv])); ax_ = np.stack([0 * g_[:, 0], np.full(len(g_), mid(LINE_)), g_[:, 2]], 1); fine("belt", g_, facing(g_, h_, ax_), "hide")
for v in (0.0195, -0.0195): L = on_belt(a2, v, 0.0020); cord("belt", L, L - np.array([0, mid(LINE_), 0]) * [1, 1, 0] - L * [0, 0, 1], 0.0019)
c = on_belt(0.0, 0.0, 0.0052); tt = np.linspace(0, 2 * np.pi, 160, endpoint=False); ringed = lambda r0, n=160: (lambda q: c + np.c_[np.sin(q) * r0, 0 * q, np.cos(q) * r0])(np.linspace(0, 2 * np.pi, n, endpoint=False)); fr = lambda n: np.tile([0, -1.0, 0], (n, 1))
for r0, th in ((0.0265, 0.0036), (0.0165, 0.0018)): cord("buckle", ringed(r0), fr(160), th)
g_, h_ = dome(c + [0, 0.003, 0], [0, -1, 0], 0.0145, 0.0062); fine("buckle", g_, h_, "pearl"); disc = np.stack([c + np.stack([np.sin(tt[::8]) * a, np.full(20, b), np.cos(tt[::8]) * a], 1) for a, b in ((0.0302, 0.006), (0.0300, -0.0022), (0.0255, -0.0040), (0.0170, -0.0022), (0.0120, -0.0028), (0.0004, -0.0040))]); g_, h_ = grid(disc); piece("buckle", g_, facing(g_, h_, c + [0, 0.03, 0]), trunk(g_)); g_, h_ = grid(np.stack([c + np.stack([np.sin(tt) * a, np.full(160, b), np.cos(tt) * a], 1) for a, b in ((0.0285, 0.004), (0.0285, 0.0006), (0.010, 0.0006))])); fine("buckle", g_, facing(g_, h_, c + [0, 0.03, 0]), "hide")
# --- bracers, hands ---
for s, side in ((1, "L"), (-1, "R")):
    o_ = SHAPE[side]; LEN = o_["long"]; arm_t = tree(*used(base, f[(a_[f] > 0.6).all(1) & (np.sign(base[f][..., 0].mean(1)) == s)])[:2]); ts = np.linspace(0.36, 0.985, 9); rr = []
    for t_ in ts: c = o_["e"] + o_["down"] * LEN * t_; r_ = ring(arm_t, c, o_["down"], [0, -1, 0], 32, 0.12); c2 = r_.mean(0); n_ = r_ - c2; l_ = np.linalg.norm(n_, axis=1, keepdims=True); l_ = l_ * 0.5 + l_.mean() * 0.5; rr.append((c2, n_ / np.linalg.norm(n_, axis=1, keepdims=True), l_ + 0.0034 + 0.0045 * soft(t_, 0.75, 0.36) + 0.0015 * soft(t_, 0.85, 0.98)))
    def on_arm(t_, a, w): t_, a, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (t_, a, w)]); i = np.interp(t_, ts, np.arange(9)); k_ = (a % (2 * np.pi)) / (2 * np.pi) * 32; get = lambda arr: smooth_at(np.concatenate([arr, arr[:, :1]], 1), [i, k_]); C = np.stack([np.interp(i, np.arange(9), [q[0][c] for q in rr]) for c in range(3)], -1); N_ = np.stack([get(np.array([q[1][:, c] for q in rr])) for c in range(3)], -1); return C + N_ * (get(np.array([q[2][:, 0] for q in rr])) + w)[..., None]
    outer = np.arctan2(np.array([s, 0, 0]) @ np.cross(o_["down"], unit(np.array([0, -1, 0]) - o_["down"] * (np.array([0, -1, 0]) @ o_["down"]))), 0.35); point = lambda a: 0.36 + 0.10 * (1 - np.exp(-((np.asarray(a) - outer + np.pi) % (2 * np.pi) - np.pi) ** 2 / 0.55)); T0 = lambda v, a: point(a) + (0.985 - point(a)) * v; middle = lambda g: o_["e"] + np.outer((g - o_["e"]) @ o_["down"], o_["down"])
    a3 = np.linspace(0, 2 * np.pi, 28, endpoint=False); g_, h_ = grid(np.stack([on_arm(T0(v, a3), a3, w) for v, w in ((0.0, -0.004), (0.004, 0.0026), (0.25, 0.0022), (0.5, 0.0022), (0.75, 0.0022), (0.985, 0.0026), (1.0, -0.0015), (0.95, -0.0040))])); h1 = facing(g_, h_[: 28 * 2 * 6], middle(g_)); h_ = h_ if (h1 == h_[: len(h1)]).all() else h_[:, ::-1]; X_ = np.zeros((len(g_), len(BONES))); X_[:, at["fore" + side]] = 1; piece("cuff" + side, g_, h_, X_)
    v_, a4 = np.meshgrid(np.linspace(0.0, 1.0, 160), np.linspace(0, 2 * np.pi, 320, endpoint=False), indexing="ij"); lone = np.abs((a4 - outer + np.pi) % (2 * np.pi) - np.pi); band = 1.02; k_ = lone < band; g_, h_ = grid(on_arm(T0(v_, a4), a4, 0.0004)); h_ = facing(g_, h_, middle(g_)); fine("cuff" + side, g_, h_, "hide"); puff = 0.0022 * (1 - np.exp(-np.minimum(np.minimum(v_, 1 - v_) * 0.17, np.maximum(band - lone, 0) * 0.036) / 0.005)); g_, h_ = grid(on_arm(T0(v_, a4), a4, 0.0008 + puff)); h_ = facing(g_, h_, middle(g_)); ins = (k_ & (v_ > 0.02) & (v_ < 0.93)).ravel(); fine("cuff" + side, g_, h_[ins[h_].all(1)], "pearl"); a5 = np.linspace(0, 2 * np.pi, 300, endpoint=False)
    for v in (0.012, 0.985, 0.93): L = on_arm(T0(v, a5), a5, 0.0016); cord("cuff" + side, L, L - middle(L), 0.0019)
    for e in (-band, band, 0.0): v5 = np.linspace(0.012, 0.93, 160); a_5 = np.full(160, outer + e); L = on_arm(T0(v5, a_5), a_5, 0.0016 if e else 0.0026); cord("cuff" + side, L, L - middle(L), 0.0016, False)
    for v in (0.34, 0.66): a_5 = outer + np.linspace(-band, band, 120); L = on_arm(T0(v + 0.05 * np.cos(np.linspace(-np.pi / 2, np.pi / 2, 120)), a_5), a_5, 0.0026); cord("cuff" + side, L, L - middle(L), 0.0014, False)
    made = hand(P, F, W, names, J, side); Rh, tr = M["hand" + side]
    for to, which in ((low, "light"), (high, "fine")):
        hp, hf, kind, tint = made[which]; hp = hp @ Rh.T + tr; ht = (hp - o_["e"]) @ o_["down"]; c = o_["e"] + o_["down"] * ht[:, None]; hp = c + (hp - c) * (1 - 0.20 * (1 - soft(ht / LEN, 0.955, 1.12)))[:, None]; ok_ = (ht[hf] > LEN * 0.86).all(1)
        for n_, what in ((0, "skin"), (1, "nail")):
            p_, g_, t_ = used(hp, hf[ok_ & (kind == n_)], tint)
            if which == "light" and what == "skin": p_, g_ = lighter(p_, g_, 4200); t_ = np.zeros(len(p_))
            add(to, f"hand{side}", p_, g_, what)
            if which == "fine": tints.setdefault(f"hand{side}", []).append(np.repeat(np.clip(np.abs(t_), 0, 1)[:, None], 3, 1))
            else: k = soft(((p_ - o_["e"]) @ o_["down"]) / LEN, 0.955, 1.03); X_ = np.zeros((len(p_), len(BONES))); X_[:, at["hand" + side]] = k; X_[:, at["fore" + side]] = 1 - k; put.setdefault(f"hand{side}", []).append(X_)
# --- trousers and boots ---
legs = arms < 0.3; tp, tf = one_skin([(B, F[legs[F].all(1) & (np.abs(B[F][..., 0]).max(1) < 0.24)]), (VB, VF)], ([-0.25, -0.26, 0.33], [0.25, 0.24, 1.14])); tp, tf = used(tp, tf[((tp[tf][..., 2] > 0.345) & (tp[tf][..., 2] < 1.125)).all(1)]); tp, tf = used(tp, tf[~((tp[tf][..., 2] > 0.74) & (np.arctan2(np.abs(tp[tf][..., 0]), -(tp[tf][..., 1] + 0.035)) > 1.35)).all(1)]);   # (not where the coat always hides them)
tp = eased(tp, tf, 14, 0.5, inner(tp, tf)); tp = tp + normals(tp, tf) * 0.0045; q, g = lighter(tp, tf, 3000); piece("trousers", q, g, (lambda w: w / w.sum(1, keepdims=True))(pull(q) * ~np.isin(np.arange(len(BONES)), ARMS) + 1e-9 * np.eye(len(BONES))[at["hips"]])); fine("trousers", tp, tf, "navy")
b = shod["shoes"]; bp, bf = raised(b["P"], 1.0), b["F"]; q, g = lighter(bp, bf, 5000); piece("boots", q, g, None); fine("boots", bp, bf, "hide"); wb, wf = weld(bp, bf); shaft = tree(wb, wf)
for s, side in ((1, "L"), (-1, "R")):
    knee, ankle = J[f"lowerleg01.{side}"], J[f"foot.{side}"]; ax = unit(knee - ankle)
    for z, th in ((0.517, 0.0026), (0.482, 0.0018), (0.150, 0.0020)): r_ = ring(shaft, ankle + ax * (z - ankle[2]) / ax[2], unit(ax + [0, -0.25 if z < 0.3 else 0, 0]), [0, -1, 0], 60, 0.13, 0.0006, True); r_ = gaussian_filter1d(r_, 1.2, axis=0, mode="wrap"); r_ = np.stack([np.interp(np.linspace(0, 60, 240, endpoint=False), np.arange(61), np.r_[r_[:, k], r_[:1, k]]) for k in range(3)], 1); cord("boots", r_, r_ - r_.mean(0), th)
JO = {**joints, **{k: J[k] for k in J if k.startswith(("upperleg01", "lowerleg01", "foot", "toe"))}}
save = {"names": np.array(list(low)), "joints": json.dumps({k: list(map(float, v)) for k, v in JO.items()}), "bones": np.array(BONES), "sizes": json.dumps({"bodice": 0.95, "coat": 0.62, "rim": 0.8, "guardL": 1.1, "guardR": 1.1, "belt": 1.0, "buckle": 1.6, "shieldA": 0.95, "shieldB": 0.95, "shieldC": 0.9, "shieldD": 0.9, "cuffL": 1.05, "cuffR": 1.05, "handL": 0.62, "handR": 0.62, "trousers": 0.32, "boots": 0.55})}
for to, tag in ((low, "low"), (high, "high")):
    for name, parts in to.items():
        n, Ps, Fs, S = 0, [], [], []
        for p_, g_, stuff in parts: Ps.append(p_); Fs.append(g_ + n); n += len(p_); S += [stuff] * len(g_)
        save[f"{tag}/{name}/P"], save[f"{tag}/{name}/F"], save[f"{tag}/{name}/S"] = np.concatenate(Ps), np.concatenate(Fs), np.array(S); print(tag, name, n, len(S))
for name in low: save[f"low/{name}/W"] = np.concatenate(put[name])
for name in high: save[f"high/{name}/C"] = np.concatenate(tints[name])
save["covered"] = np.concatenate(covered); save["far"] = json.dumps({"bodice": 0.007, "belt": 0.008, "buckle": 0.012, "cuff": 0.008, "rim": 0.004, "coat": 0.006, "shield": 0.008, "guard": 0.007}); np.savez(out, **save); print("light, all", sum(len(save[f"low/{n}/F"]) for n in low))
