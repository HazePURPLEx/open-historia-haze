"""A whole gown on our own body for somebody of whom there is only a head: scales of black iron over heavy cloth, worked with the lace of her own crown (lace.py).
python gown.py <lace.npz> <bare.json> <boots.json> <face.npz> <out.npz>      Each piece as light points and faces (with how much each bone pulls them) and fine ones, as bake.py and rig.py want them."""
import bpy, json, sys, numpy as np
from mathutils import Matrix, Quaternion, Vector
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates as read_at
from scipy.spatial import cKDTree
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from hand import hand; from shapes import *; import shapes, skirt as chains
def map_coordinates(a, at_, **k): at_ = np.broadcast_arrays(*[np.asarray(v, float) for v in at_]); return read_at(a, [np.atleast_1d(v).ravel() for v in at_], **k).reshape(at_[0].shape)
lace, bare, boots, face, out = sys.argv[1:6]; her, J, names = person(bare); shod, J2, _ = person(boots); P, F, W = weld(her["body"]["P"], her["body"]["F"], her["body"]["W"]); orn = np.load(lace); rng = np.random.default_rng(4)
BONES = ["hips", "spine", "chest", "neck", "head"] + [b + s for s in "LR" for b in ("clav", "arm", "fore", "hand", "leg", "shin", "foot")] + chains.NAMES; at = {b: i for i, b in enumerate(BONES)}
# The soles of her boots are three centimetres high: her legs are that much shorter, so that her head stays where it is.
SOLE = J2["foot.L"][2] - J["foot.L"][2]; ANK, HIP = J["foot.L"][2], J["upperleg01.L"][2] - 0.02
def raised(p, low=0.0): p = np.array(p, float); q = np.atleast_2d(p); k = 1 - np.clip((q[:, 2] - ANK) / (HIP - ANK), 0, 1); q[:, 2] += SOLE * k * (1 - low) - SOLE * (1 - k) * low; return q.reshape(p.shape)   # (low 1: what was made for the boots' height)
J = {k: raised(v) for k, v in J.items()}; P = raised(P)
def trunk(p): z = p[:, 2]; a, c = soft(z, 1.05, 1.20), soft(z, 1.20, 1.38); X = np.zeros((len(p), len(BONES))); X[:, at["hips"]] = 1 - a; X[:, at["spine"]] = a * (1 - c); X[:, at["chest"]] = a * c; return X
def ours(p, W):
    own = np.zeros((len(p), len(BONES)))
    for i, n in enumerate(names):
        s = n[-1]; b = next((o for k, o in (("clavicle", "clav"), ("shoulder", "clav"), ("upperarm", "arm"), ("lowerarm", "fore"), ("wrist", "hand"), ("finger", "hand"), ("metacarpal", "hand"), ("upperleg", "leg"), ("lowerleg", "shin"), ("foot", "foot"), ("toe", "foot"), ("metatarsal", "foot")) if n.startswith(k)), None)
        if b and n[-2] == ".": own[:, at[b + s]] += W[:, i]
    own += trunk(p) * np.maximum(0, 1 - own.sum(1))[:, None]; return own / own.sum(1, keepdims=True)
own = ours(P, W)
# (our body has gaps under its clothes; a swimsuit of ours, `bare.json`'s second piece, gives the shape there)
VP, VF, VW = weld(her["under"]["P"], her["under"]["F"], her["under"]["W"]); VP = raised(VP); vown = ours(VP, VW)
# Our body stands with its arms held away. She stands with hers down, and everything is made on her as she stands.
turn = lambda a, b: np.array(Quaternion(Vector(unit(a)).rotation_difference(Vector(unit(b)))).to_matrix()); about = lambda ax, a: np.array(Matrix.Rotation(a, 3, Vector(unit(ax)))); M = {b: (np.eye(3), np.zeros(3)) for b in BONES}; SHAPE = {}; joints = {}
for s, side in ((1, "L"), (-1, "R")):
    c, a, e, w = (J[f"{k}.{side}"] for k in ("clavicle", "upperarm01", "lowerarm01", "wrist")); Rc = about([0, s, 0], np.radians(5)); a2 = c + Rc @ (a - c); Ra = turn(e - a, [s * 0.17, 0.03, -1]); e2 = a2 + Ra @ (e - a); down = unit([s * 0.11, -0.17, -1]); Rf = turn(w - e, down); w2 = e2 + Rf @ (w - e)
    thumb = Rf @ (J[f"finger1-1.{side}"] - w); thumb -= down * (thumb @ down); want = np.array([-s * 0.10, -1, 0]); want -= down * (want @ down); x = np.arctan2(np.cross(unit(thumb), unit(want)) @ down, unit(thumb) @ unit(want)); M["clav" + side] = (Rc, c - Rc @ c); M["arm" + side] = (Ra, a2 - Ra @ a); M["fore" + side] = (Rf, e2 - Rf @ e); M["hand" + side] = (about(down, x) @ Rf, w2 - about(down, x) @ Rf @ w); SHAPE[side] = dict(a=a2, e=e2, w=w2, down=down, twist=x, was=(e, w), long=np.linalg.norm(w - e)); joints |= {f"clav{side}": c, f"arm{side}": a2, f"elbow{side}": e2, f"hand{side}": w2, f"tip{side}": w2 + down * 0.14}; print(side, "arm turned", round(np.degrees(x)), "elbow", e2.round(3), "wrist", w2.round(3))
def stood(p, X):
    q = np.zeros_like(p)
    for b in BONES: R, t = M[b]; q += X[:, at[b]][:, None] * (p @ R.T + t)
    for side, o in SHAPE.items():   # (the forearm's turn is spread along it)
        k = X[:, at["fore" + side]]; t = np.clip((p - o["was"][0]) @ unit(o["was"][1] - o["was"][0]) / o["long"], 0, 1); R, tr = M["fore" + side]; r = p @ R.T + tr - o["e"]; a = o["twist"] * soft(t, 0.1, 1.0); d = o["down"]; ca, sa = np.cos(a)[:, None], np.sin(a)[:, None]; new = r * ca + np.cross(d, r) * sa + d * (r @ d)[:, None] * (1 - ca); q += k[:, None] * (new - r)
    return q
B = stood(P, own); VB = stood(VP, vown); skin = cKDTree(np.r_[B, VB]); both = np.r_[own, vown]; pull = lambda p, n=6: (lambda d, i: (both[i] * (1 / (d + 0.002))[..., None]).sum(1) / (1 / (d + 0.002)).sum(1)[:, None])(*skin.query(p, k=n)); arms = own[:, [at[b + s] for b in ("arm", "fore", "hand") for s in "LR"]].sum(1); hands = own[:, [at["handL"], at["handR"]]].sum(1)
put = {}
def piece(name, P, F, X=None): put.setdefault(name, []).append(pull(P) if X is None else X); add(low, name, P, F, "x")
tints = {}
def fine(name, P, F, stuff, C=None): add(high, name, P, F, stuff); tints.setdefault(name, []).append(np.zeros((len(P), 3)) if C is None else np.repeat(np.asarray(C, float).reshape(-1, 1), 3, 1) if np.ndim(C) == 1 else C)
LACE = {n: tuple(orn[f"{n}/{k}"] for k in "PFCG") for n in ("crown", "drop", "leaf")}
import fast_simplification as fs
def thin(n, to): p, f, c, g = LACE[n]; a, b = fs.simplify(p.astype(np.float32), f.astype(np.int32), target_count=to, agg=2); i = cKDTree(p).query(a)[1]; return a.astype(float), b, c[i], g[i]
SMALL = thin("leaf", 5200); 
def gild(name, p, f, c, g): red = (g[f].mean(1) > 0.5); fine(name, p, f[~red], "gild", c); red.any() and fine(name, p, f[red], "gem", c)
def laid(orn_, o, across, up_, off, size=1.0, spin=0.0, press=1.0):
    p, f, c, g = orn_; u, v, w = p.T * size; w = w * press; u, v = u * np.cos(spin) - v * np.sin(spin), u * np.sin(spin) + v * np.cos(spin); return o + u[:, None] * across + v[:, None] * up_ + w[:, None] * off, f, c, g
def inner(P, F): E = np.sort(np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1); e, c = np.unique(E, axis=0, return_counts=True); k = np.ones(len(P)); k[np.unique(e[c == 1])] = 0; return k   # (all but the edge)
# --- the dress above the hips: cloth on arms and shoulders, scales from the bust down ---
sp, sf = one_skin([(P, F[(P[F][..., 2] > 0.95).all(1)]), (VP, VF)], ([-0.75, -0.30, 0.95], [0.75, 0.25, 1.62])); sX = (lambda d, i: (np.r_[own, vown][i] * (1 / (d + 0.002))[..., None]).sum(1) / (1 / (d + 0.002)).sum(1)[:, None])(*cKDTree(np.r_[P, VP]).query(sp, k=6)); sp = stood(sp, sX)
past = np.max([(sp - o["e"]) @ o["down"] / o["long"] - 9 * (np.sign(sp[:, 0]) != np.sign(o["e"][0])) for o in SHAPE.values()], 0); sa_ = sX[:, [at[b + s] for b in ("arm", "fore", "hand") for s in "LR"]].sum(1); use = ((past[sf] < 1.03) | (sa_[sf] < 0.5)).all(1) & ((sp[sf][..., 2].min(1) > 1.095) | (sa_[sf].min(1) > 0.6)) & (sp[sf][..., 2].max(1) < 1.585) & ~((np.hypot(sp[sf][..., 0], sp[sf][..., 1] + 0.01) < 0.05) & (sp[sf][..., 2] > 1.50)).any(1)
p, f, X = used(sp, sf[use], sX); p = eased(p, f, 6, 0.5, inner(p, f)); a_ = X[:, [at[b + s] for b in ("arm", "fore", "hand") for s in "LR"]].sum(1); n = normals(p, f); scaled = (1 - soft(a_, 0.05, 0.4)) * (1 - soft(p[:, 2], 1.47, 1.50))
flat = eased(p, f, 60, 0.5, inner(p, f)); valley = soft(np.abs(p[:, 0]), 0.075, 0.03) * soft(p[:, 1], -0.05, -0.09) * soft(p[:, 2], 1.28, 1.34) * (1 - soft(p[:, 2], 1.45, 1.49)); p = p + (flat - p) * (0.85 * valley)[:, None]   # (the cloth goes straight from one side to the other)
base = p + n * (0.0040 + 0.0025 * scaled)[:, None]; base = eased(base, f, 3, 0.5, inner(p, f)); short = lambda p, f: f[(np.max([(p - o["e"]) @ o["down"] / o["long"] - 9 * (np.sign(p[:, 0]) != np.sign(o["e"][0])) for o in SHAPE.values()], 0)[f] < 0.975).all(1)]; q, g = lighter(base, f, 9200); g = short(q, g); d, i = cKDTree(base).query(q, k=4); w = 1 / (d + 1e-4); piece("bodice", q, g, (X[i] * w[..., None]).sum(1) / w.sum(1)[:, None]); fine("bodice", base - normals(base, f) * (0.0022 * scaled)[:, None], short(base, f), "wool")   # (the sleeves end inside the cuffs)
fine("sleeves", base, (lambda g: g[(a_[g] > 0.15).any(1)])(short(base, f)), "wool"); of_arm = (lambda t: lambda q: a_[t.query(q)[1]])(cKDTree(base))   # (what the arms are drawn from: without the scales of her side)
body_ = (a_[f] < 0.35).all(1); torso = tree(*used(base, f[body_])[:2])
def scale(o, across, down_, off, wide, long_, stand):   # (one scale: a shield with a ridge, its lower end standing off a little)
    v, u = np.meshgrid(np.linspace(0, 1, 9), np.linspace(-1, 1, 9), indexing="ij"); half = wide / 2 * np.clip(1 - np.clip((v - 0.45) / 0.55, 0, 1) ** 2.2, 0.03, 1); x = u * half; h = stand * v + wide * 0.10 * (1 - u * u) + 0.0006 * np.exp(-(u / 0.13) ** 2) * (1 - v ** 3); rim = np.maximum(np.abs(u) ** 5, soft(v, 0.72, 1.0)); pts = o + (x[..., None] * across + (v * long_)[..., None] * down_ + h[..., None] * off); return pts.reshape(-1, 3), rim.ravel()
SF = grid(np.zeros((9, 9, 3)), False)[1][:, ::-1]
def scales(name, places, wide, long_, stand=0.0021):
    Ps, Cs, Fs = [], [], []
    for k, (o, across, down_, off) in enumerate(places): t = rng.normal(0, 0.03); a = unit(across + down_ * t); p_, c_ = scale(o, a, unit(down_ - a * (down_ @ a)), off, wide, long_, stand * rng.uniform(0.85, 1.2)); Ps.append(p_); Cs.append(c_ * rng.uniform(0.35, 1.0) + rng.uniform(0, 0.12)); Fs.append(SF + 81 * k)
    P_, F_ = np.concatenate(Ps), np.concatenate(Fs); fine(name, P_, F_, "iron", np.concatenate(Cs)); print(name, "scales", len(places))
WIDE, LONG = 0.0165, 0.0185; places = []; axis = lambda z: np.interp(z, [0.99, 1.12, 1.25, 1.40, 1.5], [-0.045, -0.040, -0.035, -0.040, -0.03]); top = lambda x: 1.470 + 0.016 * soft(np.abs(x), 0.02, 0.085) - 0.35 * np.maximum(0, np.abs(x) - 0.10)
for r_, z in enumerate(np.arange(1.100, 1.490, 0.0118)):
    dense = [torso.ray_cast(Vector((0.45 * np.sin(a), axis(z) - 0.45 * np.cos(a), z)), Vector((-np.sin(a), np.cos(a), 0)), 0.45)[:2] for a in np.linspace(0, 2 * np.pi, 361)]; ok = np.array([h is not None for h, _ in dense])
    if ok.sum() < 150: continue
    pts = np.array([h if h is not None else (np.nan,) * 3 for h, _ in dense]); nor = np.array([m if m is not None else (np.nan,) * 3 for _, m in dense]); i = np.arange(361); pts, nor = (np.stack([np.interp(i, i[ok], a[ok, k]) for k in range(3)], 1) for a in (pts, nor)); nor = gaussian_filter1d(nor, 2.5, axis=0, mode="wrap"); pts[:, :2] = gaussian_filter1d(pts[:, :2], 1.5, axis=0, mode="wrap")
    s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; many = 2 * round(s_[-1] / WIDE / 0.90 / 2)
    for x in (np.arange(many) + 0.5 * (r_ % 2)) / many * s_[-1]:
        o, m = (np.array([np.interp(x, s_, a[:, k]) for k in range(3)]) for a in (pts, nor)); m = unit(m); near_ = np.interp(x, s_, ok.astype(float)) > 0.6
        if near_ and o[2] < top(o[0]) and of_arm(o) < 0.42: dn = np.array([0, 0, -1.0]); dn = unit(dn - m * (dn @ m)); places.append((o - m * 0.0012 - dn * LONG * 0.35, unit(np.cross(m, dn)), dn, m))
scales("bodice", places, WIDE, LONG)
# --- the skirt: from the waist over the hips and out, in deep folds, to the ground ---
hips = tree(np.r_[B, VB], np.r_[F[(arms[F] < 0.2).all(1)], VF + len(B)]); COLS, ROWS, Z0, Z1 = 128, 30, 1.120, 0.040; ang = np.linspace(0, 2 * np.pi, COLS, endpoint=False); zs = Z0 + (Z1 - Z0) * np.linspace(0, 1, ROWS) ** 1.05; back = 0.5 - 0.5 * np.cos(ang); reach = np.zeros((ROWS, COLS)); mids = np.zeros((ROWS, 2))
for r_, z in enumerate(zs):
    t = (Z0 - z) / (Z0 - Z1); mids[r_] = (0, np.interp(z, [0, 0.5, 0.95, 1.2], [-0.02, -0.03, -0.035, -0.040]))
    for c_, a in enumerate(ang): d = np.array([np.sin(a), -np.cos(a), 0]); c = np.array([*mids[r_], z]); h = hips.ray_cast(Vector(c + d * 0.6), Vector(-d), 0.6)[0]; reach[r_, c_] = max(0.02, (np.array(h) - c) @ d) if h is not None else 0.02
reach = np.median([np.roll(reach, k, 1) for k in range(-3, 4)], 0); reach = np.maximum(reach, np.roll(reach[:, ::-1], 1, 1)); t = ((Z0 - zs) / (Z0 - Z1))[:, None]; hang = np.maximum.accumulate(gaussian_filter(reach, (0.8, 5), mode=("nearest", "wrap")) + 0.012, 0); wide = 1 / np.sqrt((np.sin(ang) / 0.330) ** 2 + (np.cos(ang) / np.where(np.cos(ang) > 0, 0.300, 0.420)) ** 2); k = soft(t, 0.10, 1.25) / soft(1, 0.10, 1.25); r = hang[:1] * 0 + np.maximum(hang, hang + (wide - hang) * k); r = gaussian_filter(r, (1.5, 3), mode=("nearest", "wrap"))
plain_r = r; front = 1 - soft(np.abs((ang + np.pi) % (2 * np.pi) - np.pi), 0.22, 0.55); fold = np.sin(15 * ang + 0.9 * np.sin(2 * ang) + 0.5 * np.sin(5 * ang + 1)); fold = np.sign(fold) * np.abs(fold) ** 0.8; r = r + (0.030 * t ** 1.15 * fold + 0.0022 * soft(t, 0, 0.08) * np.sin(31 * ang)) * (1 - 0.85 * front); r = np.maximum(r, reach + 0.010); low_z = 0.012 * back * t   # (a little longer behind)
rows = np.stack([mids[:, :1] + r * np.sin(ang), mids[:, 1:] - r * np.cos(ang) + 0.03 * t * back, np.repeat(zs[:, None], COLS, 1) - low_z], 2)
DOWN = (1.02, 0.54, 0.035); centre = lambda z: np.interp(z, zs[::-1], mids[::-1, 1])
def hung(z, k): i = np.interp(-z, -zs, np.arange(ROWS)); q = map_coordinates(np.pad(plain_r, ((0, 0), (4, 4)), mode="wrap"), [i, k * COLS / chains.MANY + 4], order=1, mode="nearest").item(); a = chains.ROUND[k]; return np.array([q * np.sin(a), centre(z) - q * np.cos(a), z])
joints |= chains.joints(hung, DOWN); swung = lambda p: chains.pulled(p, centre, DOWN, at, len(BONES))   # (cloth goes with the bones of the skirt)
sp, sf = grid(rows); sf = sf[:, ::-1]; piece("skirt", sp, sf, swung(sp)); N1, N2 = 330, 1400
def on_skirt(i, k):   # (a point of the cloth: i rows down, k columns round)
    return np.stack([map_coordinates(np.pad(rows[..., c], ((0, 0), (4, 4)), mode="wrap"), [np.asarray(i, float), np.asarray(k, float) % COLS + 4], order=3, mode="nearest") for c in range(3)], -1)
I, K = np.meshgrid(np.linspace(0, ROWS - 1, N1), np.linspace(0, COLS, N2, endpoint=False), indexing="ij"); cloth = on_skirt(I, K); cp, cf = grid(cloth); fine("skirt", cp, cf[:, ::-1], "wool")
def frame(fn, i, k, e=0.05): o = fn(i, k); a = fn(i, k + e) - fn(i, k - e); d = fn(min(i + e, ROWS - 1), k) - fn(i - e, k); a = unit(a); n_ = unit(np.cross(a, -d)); return o, a, unit(np.cross(n_, a)), n_   # (across, up, off)
hem = on_skirt(np.full(2000, ROWS - 1.0), np.linspace(0, COLS, 2000, endpoint=False)); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[hem, hem[:1]], axis=0), axis=1))]; many = 2 * round(s_[-1] / 0.0285 / 2)
for j_ in range(many):
    k = np.interp((j_ + 0.5) / many * s_[-1], s_, np.linspace(0, COLS, 2001)); o, a, u_, n_ = frame(on_skirt, ROWS - 1 - (1.62 if j_ % 2 else 1.22), k); gild("skirt", *laid(SMALL, o - n_ * 0.0012, a, u_, n_, 0.70 if j_ % 2 else 1.05, np.pi, 0.42))
def cord(name, line, N, thick, closed=True, C=(0.46, 0.33, 0.19), lowly=False, X=None):   # (a twisted bronze cord)
    L = np.asarray(line, float); N = np.asarray(N, float); N = N / np.linalg.norm(N, axis=1, keepdims=True); d = (np.roll(L, -1, 0) - np.roll(L, 1, 0)) if closed else np.gradient(L, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); S_ = np.cross(N, d); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; e = np.linspace(0, 2 * np.pi, 10, endpoint=False); rr = [L + (S_ * np.cos(x) + N * np.sin(x)) * (thick * (1 + 0.22 * np.sin(2 * x + s / thick * 1.3)))[:, None] for x in e]; p_, f_ = grid(np.array(rr + rr[:1]), closed); fine(name, p_, f_, "gild", np.tile(C, (len(p_), 1)))
for up_, th in ((3.05, 0.0021), (0.25, 0.0026)): k = np.linspace(0, COLS, 1800, endpoint=False); i = np.full(1800, ROWS - 1 - up_); o = on_skirt(i, k); d = on_skirt(i, k + 0.05) - on_skirt(i, k - 0.05); e = on_skirt(i + 0.05, k) - on_skirt(i - 0.05, k); cord("skirt", o, np.cross(d, -e), th)
# In front a long panel of scales, edged with cord, down from the girdle.
PR, PC = 26, 8; half = lambda t: 0.052 + 0.030 * t; ptop, pend = 1.105, 0.235
def on_panel(t, u):   # (t 0 above .. 1 at the point, u -1 .. 1)
    t, u = np.broadcast_arrays(np.asarray(t, float), np.asarray(u, float)); z = ptop + (pend - ptop) * t - 0.055 * (1 - np.abs(u)) * soft(t, 0.80, 1.0); i = np.interp(-z, -zs, np.arange(ROWS)); x = u * half(t); q = on_skirt(i, x / np.interp(z, zs[::-1], r[::-1, 0]) / (2 * np.pi) * COLS)
    o = q.copy(); o[..., 0] = x; o[..., 1] -= 0.0075; o[..., 2] = z; return o
T, U_ = np.meshgrid(np.linspace(0, 1, PR), np.linspace(-1, 1, PC + 1), indexing="ij"); pl = on_panel(T, U_); pp, pf = grid(pl, False); pf = pf[:, ::-1] if np.cross(pp[pf[0, 1]] - pp[pf[0, 0]], pp[pf[0, 2]] - pp[pf[0, 0]])[1] > 0 else pf; off_ = np.array([0, -0.0015, 0]); piece("panel", pp + off_, pf, swung(pp)); T, U_ = np.meshgrid(np.linspace(0, 1, 120), np.linspace(-1, 1, 40), indexing="ij"); fp, ff = grid(on_panel(T, U_), False); fine("panel", fp, ff, "wool"); places = []
for r_, z in enumerate(np.arange(0.012, 0.985, 0.0150)):
    many = max(3, round(2 * half(z) / 0.0190)); us = (np.arange(many + 1 + r_ % 2) - 0.5 * (r_ % 2)) / many * 2 - 1; us = us * (1 - 0.0125 / half(z))
    for u in us[np.abs(us) < 0.93]: o = on_panel(z, u); a = unit(on_panel(z, u + 0.02) - on_panel(z, u - 0.02)); d = unit(on_panel(min(z + 0.01, 1), u) - on_panel(max(z - 0.01, 0), u)); n_ = unit(np.cross(d, a)); n_ = n_ if n_[1] < 0 else -n_; places.append((o + n_ * 0.0006 - d * 0.008, a, d, n_))
scales("panel", places, 0.0200, 0.0225, 0.0026); e = np.r_[np.c_[np.linspace(0, 1, 260), np.full(260, -1.0)], np.c_[np.ones(120), np.linspace(-1, 1, 122)[1:-1]], np.c_[np.linspace(1, 0, 260), np.full(260, 1.0)]]; ln = on_panel(e[:, 0], e[:, 1]); ln = gaussian_filter1d(ln, 1.0, axis=0, mode="nearest"); cord("panel", ln + [0, -0.0030, 0], np.tile([0, -1.0, 0], (len(ln), 1)), 0.0030, False)
o = on_panel(0.955, 0.0); gild("panel", *laid(LACE["drop"], o + [0, -0.0032, 0.004], np.array([1.0, 0, 0]), unit([0, 0.0, 1]), np.array([0, -1.0, 0]), 1.25))
# --- the girdle: the front of her crown turned over, and its lace round to the back ---
LINE_ = 1.128; gr = np.array([np.array(torso.ray_cast(Vector((0, axis(LINE_), LINE_)), Vector((np.sin(a), -np.cos(a), 0)), 0.4)[0]) for a in ang]); gr = (gr + gr[(-np.arange(COLS)) % COLS] * [-1, 1, 1]) / 2; gr[:, :2] = gaussian_filter1d(gr[:, :2], 2, axis=0, mode="wrap"); out_ = gr - [0, axis(LINE_), LINE_]; out_[:, 2] = 0; out_ /= np.linalg.norm(out_, axis=1, keepdims=True); gs = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[gr, gr[:1]], axis=0), axis=1))]; girth = gs[-1]; drop_ = lambda s: -0.012 * np.exp(-(s / 0.10) ** 2)   # (it dips in front)
above = np.array([np.linalg.norm(np.array(torso.ray_cast(Vector((0, axis(LINE_), LINE_ + 0.019)), Vector((np.sin(a), -np.cos(a), 0)), 0.4)[0])[:2] - [0, axis(LINE_)]) for a in ang]); narrower = gaussian_filter1d(np.clip(np.linalg.norm(gr[:, :2] - [0, axis(LINE_)], axis=1) - above, 0, 0.02), 3, mode="wrap") * 0.9; print("the waist draws in by up to", narrower.max().round(4))   # (its upper edge follows her waist)
def on_girdle(s, v, w): s = np.asarray(s, float); q = [np.interp(s % girth, gs, np.r_[a[:, k], a[:1, k]]) for a in (gr, out_) for k in range(3)]; o, n_ = np.stack(q[:3], -1), np.stack(q[3:], -1); far = np.where(np.abs(s) > girth / 2, girth - np.abs(s), np.abs(s)); return o + n_ * (np.asarray(w)[..., None] + 0.0095 + (0.016 + 0.010 * soft(far, 0.18, 0.40))[..., None] * soft(-np.asarray(v), -0.012, np.where(far > 0.15, 0.022, 0.035))[..., None] - (np.interp(s % girth, gs, np.r_[narrower, narrower[:1]]) * np.clip(np.asarray(v) / 0.019, 0, 1.6))[..., None]) + np.stack([0 * s, 0 * s, np.asarray(v) + drop_(far)], -1)
tall = lambda far: 0.019 + 0.012 * np.exp(-(far / 0.07) ** 2); S_ = np.linspace(0, girth, 97)[:-1]; far = np.minimum(S_, girth - S_); point = lambda far: 0.052 * np.clip(1 - far / 0.075, 0, 1) ** 1.15   # (its point in front)
VS = np.array([1.0, 0.9, 0.0, -0.9, -1.0]); gl = np.stack([on_girdle(S_, np.where(v > 0, v * tall(far), v * (tall(far) + point(far))), np.full(96, -0.004 if abs(v) == 1 else 0.0030)) for v in VS]); g_, h_ = grid(gl); piece("girdle", g_, h_[:, ::-1], trunk(g_)); S2 = np.linspace(0, girth, 901)[:-1]; f2 = np.minimum(S2, girth - S2); V2 = np.r_[1.0, np.linspace(0.96, -0.96, 40), -1.0]; g_, h_ = grid(np.stack([on_girdle(S2, np.where(v > 0, v * tall(f2), v * (tall(f2) + point(f2))), np.full(900, -0.004 if abs(v) == 1 else 0.0012)) for v in V2])); fine("girdle", g_, h_[:, ::-1], "boot")
p_, f_, c_, g_ = LACE["crown"]; size = 1.32; cu, cv, cw = p_.T * size; gild("girdle", on_girdle(cu, -cv - 0.017, cw * 0.55 + 0.0010), f_[:, ::-1], c_, g_); end = np.ptp(cu) / 2; step = 0.0535; many = round((girth - 2 * end) / step)
for j_ in range(many):
    p_, f_, c_, g_ = SMALL; s = end + (j_ + 0.5) / many * (girth - 2 * end); sg = 1 if s < girth / 2 else -1; u, v, w = p_.T; gild("girdle", on_girdle(s + sg * v * 0.86, u * 0.95 * (1 if sg > 0 else -1), w * 0.45 + 0.0005), f_, c_, g_)
for v, sg in ((1, 1), (-1, -1)): s = np.linspace(0, girth, 1000, endpoint=False); fr_ = np.minimum(s, girth - s); L_ = on_girdle(s, v * (tall(fr_) + (point(fr_) if v < 0 else 0)) * 0.95, np.full(1000, 0.0022)); cord("girdle", L_, on_girdle(s, 0 * s, 0 * s + 0.01) - on_girdle(s, 0 * s, 0 * s), 0.0022)
# --- a standing collar, and her stone below it ---
f_ = np.load(face); nv = f_["V"][np.unique(f_["T"][f_["lab"] == 0])]; nv = nv[(nv[:, 2] > 1.52) & (nv[:, 2] < 1.67)]; COL = 72; ca = np.linspace(0, 2 * np.pi, COL, endpoint=False); neck = tree(f_["V"], f_["T"][f_["lab"] == 0]); mid = lambda z: np.interp(z, [1.53, 1.57, 1.62], [-0.004, -0.018, -0.036])
def collar(v, a): z = (1.527 + 0.022 * (0.5 - 0.5 * np.cos(a))) * (1 - v) + v * (1.579 + 0.042 * (0.5 - 0.5 * np.cos(a)) + 0.006 * np.cos(2 * a)); return z
VC = np.linspace(0, 1, 7); base_r = np.zeros((7, COL))
for r_, v in enumerate(VC):
    for c_, a in enumerate(ca): z = collar(v, a); h = neck.ray_cast(Vector((0, mid(z), z)), Vector((np.sin(a), -np.cos(a), 0)), 0.25)[0]; base_r[r_, c_] = np.hypot(h[0], h[1] - mid(z)) if h is not None else np.nan
base_r = np.minimum(base_r, 0.105); base_r = np.where(np.isnan(base_r), np.nanmedian(base_r), base_r); base_r = gaussian_filter((base_r + np.roll(base_r[:, ::-1], 1, 1)) / 2, (0.7, 2.0), mode=("nearest", "wrap")); base_r = base_r + (0.0055 + 0.0065 * VC ** 2)[:, None]
def on_collar(v, a, w): v, a, w = np.broadcast_arrays(np.asarray(v, float), np.asarray(a, float), np.asarray(w, float)); z = collar(v, a); r_ = map_coordinates(np.pad(base_r, ((0, 0), (3, 3)), mode="wrap"), [np.clip(v, 0, 1) * 6, (a % (2 * np.pi)) / (2 * np.pi) * COL + 3], order=1, mode="nearest") + w; return np.stack([r_ * np.sin(a), mid(z) - r_ * np.cos(a), z], -1)
def necked(p): X = trunk(p); k = 0.9 * soft(p[:, 2], 1.535, 1.61); X *= (1 - k)[:, None]; X[:, at["neck"]] += k; return X
rr = [on_collar(v, ca, w) for v, w in ((0, -0.004), (0.02, 0.0024), (0.35, 0.0024), (0.7, 0.0024), (0.97, 0.0024), (1.0, 0.0008), (0.97, -0.0016), (0.5, -0.0016))]; g_, h_ = grid(np.stack(rr)); piece("collar", g_, h_, necked(g_)); a2 = np.linspace(0, 2 * np.pi, 720, endpoint=False); vv = np.r_[np.linspace(0, 0.98, 60)]; g_, h_ = grid(np.stack([on_collar(v, a2, 0.0010) for v in vv] + [on_collar(1.0, a2, 0.0002), on_collar(0.97, a2, -0.0022), on_collar(0.4, a2, -0.0022)])); fine("collar", g_, h_, "boot"); many = 22
for j_ in range(many): a = (j_ + 0.5) / many * 2 * np.pi; high_ = np.linalg.norm(on_collar(0.98, a, 0) - on_collar(0.03, a, 0)); p_, f__, c_, g__ = SMALL; sz = high_ / np.ptp(p_[:, 1]) * 0.98; u, v, w = p_.T * sz; rad_ = np.interp(a, np.r_[ca, 2 * np.pi], np.r_[base_r[3], base_r[3, 0]]); v_ = 0.5 - v / high_ * 0.98; q_ = on_collar(v_, a + u * 1.15 / rad_, w * 0.35 + 0.0004); gild("collar", q_, f__, c_, g__)
for v, w in ((0.985, 0.0012), (0.03, 0.0020)): L_ = on_collar(v, a2, w); cord("collar", L_, on_collar(v, a2, w + 0.01) - L_, 0.0024)
p_, f__, c_, g__ = LACE["drop"]; size = 1.75; cz = 1.492; u, v, w = p_.T * size; hit = lambda x, z: np.array([(lambda h: h[1] if h is not None else np.nan)(torso.ray_cast(Vector((x_, -0.4, z_)), Vector((0, 1, 0)), 0.5)[0]) for x_, z_ in zip(np.atleast_1d(x), np.atleast_1d(z))]); y0, y1 = (float(hit(0.0, cz + d)[0]) for d in (0.025, -0.03)); lean = np.interp(v, [-0.03, 0.025], [y1, y0]); pend_ = np.stack([u, lean - 0.0060 - w * 1.1, cz + v], 1); gild("jewel", pend_, f__[:, ::1], c_, g__); a, b = fs.simplify(pend_.astype(np.float32), f__.astype(np.int32), target_count=1500, agg=2); piece("jewel", a.astype(float), b, trunk(a.astype(float)))
x = np.linspace(-0.150, 0.150, 420); y = hit(x, top(x)); ok = ~np.isnan(y); L_ = np.stack([x, gaussian_filter1d(np.interp(x, x[ok], y[ok]), 6), top(x)], 1)[ok]; L_ = L_[of_arm(L_) < 0.42]; cord("bodice", L_ + [0, -0.0030, 0.002], np.tile([0, -1.0, 0], (len(L_), 1)), 0.0024, False)   # (a cord along the upper edge of her scales)
# --- three plates of iron on each shoulder, the upper over the lower ---
for s, side in ((1, "L"), (-1, "R")):
    A0 = SHAPE[side]["a"]; ax = unit([s * 0.60, 0.02, -0.80]); up_ = unit([s * 0.80, 0, 0.60]); fr = np.array([0, -1.0, 0]); c0 = A0 + np.array([-s * 0.004, 0.0, -0.010]); whole = tree(base, f); phi = np.linspace(-1.75, 1.75, 23)
    for k, (s0, s1, lift, tip) in enumerate(((0.052, 0.106, 0.0060, 0.020), (0.012, 0.070, 0.0098, 0.022), (-0.045, 0.030, 0.0136, 0.024))):
        T_ = np.linspace(0, 1, 7); R_ = np.zeros((7, 23)); S1 = s1 + tip * np.clip(1 - np.abs(phi / 1.2), 0, 1) ** 1.2
        for i, t_ in enumerate(T_):
            for j_, x in enumerate(phi): d = up_ * np.cos(x) + fr * np.sin(x); c = c0 + ax * (s0 + (S1[j_] - s0) * t_); h = whole.ray_cast(Vector(c + d * 0.16), Vector(-d), 0.16)[0]; R_[i, j_] = (np.array(h) - c) @ d if h is not None else np.nan
        R_ = np.where(np.isnan(R_), np.nanmedian(R_), R_); R_ = np.minimum(R_, 0.100); R_ = gaussian_filter(R_, (1.2, 2.0), mode="nearest"); R_ = np.maximum(R_, R_.max(0) * 0.9) + lift * (0.4 + 0.6 * soft(T_, 0, 0.7))[:, None] + 0.0045 * T_[:, None] ** 2
        def plate(t, x, w=0.0): t, x = np.broadcast_arrays(np.asarray(t, float), np.asarray(x, float)); ji = np.interp(x, phi, np.arange(23)); q = map_coordinates(R_, [t * 6, ji], order=1, mode="nearest") + w; l = np.interp(x, phi, S1); return c0 + ax * (s0 + (l - s0) * t)[..., None] + (up_ * np.cos(x)[..., None] + fr * np.sin(x)[..., None]) * q[..., None]
        T__, X_ = np.meshgrid(np.r_[0, np.linspace(0, 1, 5), 1], np.linspace(-1.75, 1.75, 17), indexing="ij"); w = np.zeros_like(T__); w[0] = w[-1] = -0.0035; w[1:-1] = 0.0012; p_, h_ = grid(plate(T__, X_, w), False); fl = np.median((np.cross(p_[h_[:, 1]] - p_[h_[:, 0]], p_[h_[:, 2]] - p_[h_[:, 0]]) * (p_[h_].mean(1) - c0)).sum(1)) < 0; h_ = h_[:, ::-1] if fl else h_; X = np.zeros((len(p_), len(BONES))); m = (0.10, 0.45, 0.80)[k]; X[:, at["clav" + side]] = m; X[:, at["arm" + side]] = 1 - m; piece("plates" + side, p_, h_, X)
        T__, X_ = np.meshgrid(np.linspace(0, 1, 90), np.linspace(-1.75, 1.75, 300), indexing="ij"); edge = np.minimum(1 - T__, (1.75 - np.abs(X_)) * 0.9); deep = 0.0011 * np.exp(-((edge - 0.16) / 0.018) ** 2) - 0.0009 * np.exp(-((edge - 0.21) / 0.012) ** 2) + 0.0016 * np.exp(-(X_ / 0.05) ** 2) * soft(edge, 0.2, 0.3) + 0.0007 * np.sin(X_ * 26) * soft(edge, 0.24, 0.34) * soft(T__, 0.05, 0.3); p_, h_ = grid(plate(T__, X_, deep), False); h_ = h_[:, ::-1] if fl else h_; wear = np.clip(0.55 * np.exp(-(edge / 0.03) ** 2) + 160 * np.maximum(deep, 0) + gaussian_filter(rng.normal(size=T__.shape), 5) * 0.9, 0, 1); fine("plates" + side, p_, h_, "iron", wear.ravel())
        x = np.linspace(-1.75, 1.75, 400); L_ = plate(np.full(400, 0.985), x, 0.0012); cord("plates" + side, L_, plate(np.full(400, 0.985), x, 0.02) - L_, 0.0022, False)
        for x in np.linspace(-1.35, 1.35, 9): o = plate(0.80 if abs(x) > 0.05 else 0.70, x, 0.0); n_ = unit(plate(0.8, x, 0.01) - plate(0.8, x, 0)); q_, g__ = dome(o, n_, 0.0030, 0.0022); fine("plates" + side, q_, g__, "gild", np.tile((0.46, 0.33, 0.19), (len(q_), 1)))
        if k == 2: o = plate(0.42, 0.0, 0.0006); u_ = unit(plate(0.3, 0, 0) - plate(0.55, 0, 0)); a = unit(plate(0.42, 0.05, 0) - plate(0.42, -0.05, 0)); n_ = unit(np.cross(a, u_)); n_ = n_ if n_ @ up_ > 0 else -n_; gild("plates" + side, *laid(SMALL, o, np.cross(u_, n_), u_, n_, 0.80, 0.0, 0.40))
# --- cuffs: a band of cloth and lace round each wrist ---
for s, side in ((1, "L"), (-1, "R")):
    o_ = SHAPE[side]; ae = used(base, f[(X_ := (cKDTree(base) and a_)[f] > 0.6).all(1) & (np.sign(base[f][..., 0].mean(1)) == s)]); arm_t = tree(*ae[:2]); LEN = o_["long"]; ts = np.linspace(0.70, 0.985, 6); rr = []
    for t_ in ts: c = o_["e"] + o_["down"] * LEN * t_; r_ = ring(arm_t, c, o_["down"], [0, -1, 0], 32, 0.12); print('cuff', t_, r_[0], c) if np.linalg.norm(r_ - r_.mean(0), axis=1).min() < 1e-4 or np.isnan(r_).any() else None; c2 = r_.mean(0); n_ = r_ - c2; l_ = np.linalg.norm(n_, axis=1, keepdims=True); l_ = l_ * 0.35 + l_.mean() * 0.65; n_ /= np.linalg.norm(n_, axis=1, keepdims=True); rr.append((c2, n_, l_ + 0.0030 + 0.0035 * soft(t_, 0.75, 1.0)))
    def on_cuff(t_, a, w): t_, a, w = np.broadcast_arrays(np.asarray(t_, float), np.asarray(a, float), np.asarray(w, float)); i = np.interp(t_, ts, np.arange(6)); k_ = (a % (2 * np.pi)) / (2 * np.pi) * 32; get = lambda arr: map_coordinates(np.concatenate([arr, arr[:, :1]], 1), [i, k_], order=1, mode="nearest"); C_ = np.stack([np.interp(i, np.arange(6), [q[0][c] for q in rr]) for c in range(3)], -1); N_ = np.stack([get(np.array([q[1][:, c] for q in rr])) for c in range(3)], -1); return C_ + N_ * (get(np.array([q[2][:, 0] for q in rr])) + w)[..., None]
    a3 = np.linspace(0, 2 * np.pi, 32, endpoint=False); lows = [on_cuff(t_, a3, w) for t_, w in ((0.70, -0.003), (0.705, 0.0020), (0.80, 0.0020), (0.90, 0.0020), (0.98, 0.0020), (0.985, -0.0015), (0.95, -0.0035))]; p_, h_ = grid(np.stack(lows)); fl = np.median((np.cross(p_[h_[:, 1]] - p_[h_[:, 0]], p_[h_[:, 2]] - p_[h_[:, 0]]) * (p_[h_].mean(1) - (o_["e"] + o_["down"] * LEN * 0.85))).sum(1)[: 32 * 6]) < 0; h_ = h_[:, ::-1] if fl else h_; X = np.zeros((len(p_), len(BONES))); X[:, at["fore" + side]] = 1; piece("cuff" + side, p_, h_, X)
    a4 = np.linspace(0, 2 * np.pi, 256, endpoint=False); p_, h_ = grid(np.stack([on_cuff(t_, a4, 0.0008) for t_ in np.linspace(0.702, 0.982, 40)])); fine("cuff" + side, p_, h_[:, ::-1] if fl else h_, "boot"); many = 9
    for j_ in range(many): a = (j_ + 0.5) / many * 2 * np.pi; p__, f__, c_, g__ = SMALL; long_ = 0.27 * LEN; sz = long_ / np.ptp(p__[:, 1]); u, v, w = p__.T * sz; rad_ = 0.034; q_ = on_cuff(0.842 + v / LEN, a + u * 0.95 / rad_ * (1 if fl else -1), w * 0.40 + 0.0003); gild("cuff" + side, q_, f__, c_, g__)
    for t_ in (0.708, 0.978): L_ = on_cuff(t_, a4, 0.0015); cord("cuff" + side, L_, on_cuff(t_, a4, 0.02) - L_, 0.0019)
    made = hand(P, F, W, names, J, side); R, tr = M["hand" + side]; e0, w0 = o_["was"]
    for to, which in ((low, "light"), (high, "fine")):
        hp, hf, kind, tint = made[which]; hp = hp @ R.T + tr; ht = (hp - o_["e"]) @ o_["down"]; c = o_["e"] + o_["down"] * ht[:, None]; hp = c + (hp - c) * (1 - 0.20 * (1 - soft(ht / LEN, 0.955, 1.12)))[:, None]; ok = (ht[hf] > LEN * 0.86).all(1)
        for n_, what in ((0, "skin"), (1, "nail")):
            p_, g_, t_ = used(hp, hf[ok & (kind == n_)], tint)
            if which == "light" and what == "skin": p_, g_ = lighter(p_, g_, 4200); t_ = np.zeros(len(p_))
            add(to, f"hand{side}", p_, g_, what)
            if which == "fine": tints.setdefault(f"hand{side}", []).append(np.repeat(np.clip(np.abs(t_), 0, 1)[:, None], 3, 1))
            else: k = soft(((p_ - o_["e"]) @ o_["down"]) / LEN, 0.955, 1.03); X = np.zeros((len(p_), len(BONES))); X[:, at["hand" + side]] = k; X[:, at["fore" + side]] = 1 - k; put.setdefault(f"hand{side}", []).append(X)
# --- boots, plain: one sees little more than their tips ---
b = shod["shoes"]; bp = raised(b["P"], 1.0); q, g = lighter(bp, b["F"], 3000); piece("boots", q, g, None); fine("boots", bp, b["F"], "boot")
JO = {**joints, **{k: J[k] for k in J if k.startswith(("upperleg01", "lowerleg01", "foot", "toe"))}}
save = {"names": np.array(list(low)), "joints": json.dumps({k: list(map(float, v)) for k, v in JO.items()}), "bones": np.array(BONES), "sizes": json.dumps({"bodice": 0.95, "skirt": 0.52, "panel": 0.8, "girdle": 1.25, "collar": 1.25, "jewel": 1.6, "platesL": 1.0, "platesR": 1.0, "cuffL": 1.1, "cuffR": 1.1, "handL": 0.62, "handR": 0.62, "boots": 0.35})}
for to, tag in ((low, "low"), (high, "high")):
    for name, parts in to.items():
        n, Ps, Fs, S = 0, [], [], []
        for p, f, stuff in parts: Ps.append(p); Fs.append(f + n); n += len(p); S += [stuff] * len(f)
        save[f"{tag}/{name}/P"], save[f"{tag}/{name}/F"], save[f"{tag}/{name}/S"] = np.concatenate(Ps), np.concatenate(Fs), np.array(S); print(tag, name, n, len(S))
for name in low: save[f"low/{name}/W"] = np.concatenate(put[name])
for name in high: save[f"high/{name}/C"] = np.concatenate(tints[name])
save["far"] = json.dumps({"girdle": 0.016, "collar": 0.008, "cuff": 0.008, "jewel": 0.014, "plates": 0.007}); np.savez(out, **save); print("light, all", sum(len(save[f"low/{n}/F"]) for n in low))
