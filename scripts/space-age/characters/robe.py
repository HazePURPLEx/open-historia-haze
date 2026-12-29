"""The rest of a bust in a silk top: a long robe of the same cream silk from under the breast to the ground, open in front over deep sea-coloured silk, worked with threads and pearls that branch like coral, a girdle of pearls, close sleeves, hands and shoes.
python robe.py <face.npz> <bare.json> <boots.json> <who.json: "slim"> <out.npz>      Each piece light and fine, with how much each bone pulls it, as gown.py writes them."""
import bpy, json, sys, numpy as np
from mathutils import Vector
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates as read_at
from scipy.spatial import cKDTree
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from hand import hand; from shapes import *; from stance import stand; import skirt as chains
face, bare, boots, who, out = sys.argv[1:6]; globals().update(stand(bare, boots)); it = json.load(open(who)); f_ = np.load(face); rng = np.random.default_rng(11); SLIM = it["slim"]
THREAD, PEARL, PINK = (0.60, 0.56, 0.45), (0.74, 0.69, 0.64), (0.72, 0.27, 0.31); ARMS = [at[b + s] for b in ("arm", "fore", "hand") for s in "LR"]
def smooth_at(a, at_): at_ = np.broadcast_arrays(*[np.asarray(v, float) for v in at_]); return read_at(a, [np.atleast_1d(v).ravel() for v in at_], order=1, mode="nearest").reshape(at_[0].shape)
def inner(P, F): E = np.sort(np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1); e, c = np.unique(E, axis=0, return_counts=True); k = np.ones(len(P)); k[np.unique(e[c == 1])] = 0; return k
def facing(p, g, middle): n = np.cross(p[g[:, 1]] - p[g[:, 0]], p[g[:, 2]] - p[g[:, 0]]); m = middle[g].mean(1) if np.ndim(middle) == 2 else middle; return g[:, ::-1] if (n * (p[g].mean(1) - m)).sum() < 0 else g
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
# --- her body is slimmer than ours: the trunk drawn in, the arms thinner and nearer ---
near_in, thin, trunk_x, trunk_y = SLIM["in"], SLIM["arm"], SLIM["x"], SLIM["y"]; shift = {s: np.array([(-1 if s == "L" else 1) * near_in, 0, 0]) for s in "LR"}
for s in "LR":
    o = SHAPE[s]
    for k in "aew": o[k] = o[k] + shift[s]
    joints[f"arm{s}"], joints[f"elbow{s}"], joints[f"hand{s}"] = o["a"], o["e"], o["w"]; joints[f"tip{s}"] = joints[f"tip{s}"] + shift[s]
def slim(p, X):
    a = X[:, ARMS].sum(1); mid = np.array([0, -0.035, 0]); t = p.copy(); t[:, :2] = mid[:2] + (p[:, :2] - mid[:2]) * [trunk_x, trunk_y]; q = p.copy()
    for s, sg in (("L", 1), ("R", -1)):
        o = SHAPE[s]; k = np.sign(p[:, 0]) == sg; r = p[k] + shift[s]; best = np.full(k.sum(), 9.0); foot = np.zeros_like(r)
        for c, d in ((o["a"], o["e"]), (o["e"], o["w"]), (o["w"], o["w"] + o["down"] * 0.25)): u = np.clip((r - c) @ (d - c) / ((d - c) @ (d - c)), 0, 1); m = c + u[:, None] * (d - c); far = np.linalg.norm(r - m, axis=1); g = far < best; best[g] = far[g]; foot[g] = m[g]
        q[k] = foot + (r - foot) * np.interp((r - o["e"]) @ o["down"] / o["long"], [0, 0.95, 1.1], [thin, thin * 1.06, 1.0])[:, None]
    return t * (1 - a)[:, None] + q * a[:, None]
B, VB = slim(B, own), slim(VB, vown)
FV, FT, FL = f_["V"], f_["T"], f_["lab"]; hers = tree(FV, FT[(FL == 2) & (np.abs(FV[FT][..., 0]) < 0.137).all(1)])
def cord(name, line, N, thick, stuff="thread", C=THREAD, closed=False, sides=8):   # (thread laid on: `thick` may run along the line)
    L, N = np.asarray(line, float), norm(np.asarray(N, float)); d = (np.roll(L, -1, 0) - np.roll(L, 1, 0)) if closed else np.gradient(L, axis=0); S_ = np.cross(N, norm(d)); thick = np.broadcast_to(np.asarray(thick, float), len(L)); e = np.linspace(0, 2 * np.pi, sides, endpoint=False); rows = np.stack([L + (S_ * np.cos(x) + N * np.sin(x)) * thick[:, None] for x in np.r_[e, e[:1]]]); p, g = grid(rows, closed); g = facing(p, g, np.tile(L, (sides + 1, 1))); fine(name, p, g, stuff, np.tile(C, (len(p), 1)))
def ball(m, n):   # (a pearl of size one, `m` rows, `n` round)
    e = np.linspace(-0.5 * np.pi, 0.5 * np.pi, m); a = np.linspace(0, 2 * np.pi, n, endpoint=False); p, g = grid(np.stack([np.stack([np.cos(x) * np.cos(a), np.cos(x) * np.sin(a), np.full(n, np.sin(x))], 1) for x in e])); return p, facing(p, g, np.zeros(3))
SMALL, ROUND_, LIGHT = ball(6, 8), ball(14, 20), ball(6, 9)
def pearls(name, O, size, C=PEARL, form=SMALL, stuff="bead", to="fine", X=None):
    O = np.asarray(O, float).reshape(-1, 3); size = np.broadcast_to(np.asarray(size, float), len(O)); p, g = form; P_ = (O[:, None] + p[None] * size[:, None, None]).reshape(-1, 3); G = (g[None] + (np.arange(len(O)) * len(p))[:, None, None]).reshape(-1, 3); C = np.asarray(C, float); C = np.tile(C, (len(O), 1)) if C.ndim == 1 else C
    if to == "fine": fine(name, P_, G, stuff, np.repeat(C, len(p), 0))
    else: piece(name, P_, G, np.repeat(X, len(p), 0))
def along(line, step):   # (places at even steps along a line)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]; m = max(2, round(s[-1] / step)); return np.stack([np.interp((np.arange(m) + 0.5) / m * s[-1], s, line[:, k]) for k in range(line.shape[1])], 1)
# --- how far the silk stands from her middle, row by row, all the way round ---
TOP, LOW, NZ, NA = 1.372, 0.030, 260, 720; zs = np.linspace(TOP, LOW, NZ); an = np.linspace(-np.pi, np.pi, NA, endpoint=False); mid = lambda z: np.interp(z, [0, 0.5, 0.95, 1.12, 1.25, 1.40], [-0.015, -0.028, -0.035, -0.040, -0.037, -0.035])
hips = tree(np.r_[B, VB], np.r_[F[(arms[F] < 0.2).all(1)], VF + len(B)]); reach = np.zeros((NZ, NA))
for i, z in enumerate(zs):
    for j, a in enumerate(an): d = np.array([np.sin(a), -np.cos(a), 0]); c = np.array([0, mid(z), z]); h = hips.ray_cast(Vector(c + d * 0.6), Vector(-d), 0.6)[0]; reach[i, j] = max(0.02, (np.array(h) - c) @ d) if h is not None else 0.02
even = lambda r: (r + np.roll(r[..., ::-1], 1, -1)) / 2; blur = lambda a, s: gaussian_filter(a, s, mode=("nearest", "wrap")); reach = even(blur(np.max([np.roll(reach, k, 1) for k in range(-6, 7, 3)], 0), (3, 10))) + 0.011
ring0 = np.full(NA, np.nan)
for j, a in enumerate(an): d = np.array([np.sin(a), -np.cos(a), 0]); got = [(np.array(h) - c) @ d for z in (1.366, 1.370, 1.374, 1.380) for c in [np.array([0, mid(z), z])] for h in [hers.ray_cast(Vector(c), Vector(d), 0.25)[0]] if h is not None]; ring0[j] = max(got) if got else np.nan
ok = ~np.isnan(ring0); ring0 = np.interp(an, an[ok], ring0[ok], period=2 * np.pi); ring0 = np.minimum(ring0, 0.128 / np.maximum(np.abs(np.sin(an)), 0.3)); ring0 = gaussian_filter1d(even(ring0[None])[0], 8, mode="wrap"); print("her waist", reach[np.argmin(np.abs(zs - 1.2)), [NA // 2, 3 * NA // 4, 0]].round(3), "under her breast", ring0[[NA // 2, 3 * NA // 4, 0]].round(3), "our body there", reach[0, [NA // 2, 3 * NA // 4, 0]].round(3))
WAIST = 1.185; t = np.clip((TOP - zs) / (TOP - WAIST), 0, 1)[:, None]; w_ = np.argmin(np.abs(zs - WAIST)); upper = ring0[None] * (1 - soft(t, 0.02, 1.0)) + (reach[w_][None] + 0.004) * soft(t, 0.02, 1.0); upper = np.maximum(upper, reach - 0.05 * (1 - soft(t, 0, 0.5))); down_ = np.clip((WAIST - zs) / (WAIST - LOW), 0, 1)[:, None]; full = np.maximum.accumulate(np.where(down_ > 0, reach, 0), 0)
wide = 1 / np.sqrt((np.sin(an) / 0.305) ** 2 + (np.cos(an) / np.where(np.cos(an) > 0, 0.290, 0.440)) ** 2)[None]; full = np.maximum(full, full * (1 - soft(down_, 0.12, 1.15) / soft(1, 0.12, 1.15)) + wide * soft(down_, 0.12, 1.15) / soft(1, 0.12, 1.15)); shape_ = np.where(down_ > 0, np.maximum(full, reach[w_] + 0.004), upper); shape_ = blur(shape_, (7, 5)); easy = soft(zs, 0.62, 0.86) * (1 - soft(zs, 1.13, 1.24)); shape_ += (blur(shape_, (24, 5)) - shape_) * easy[:, None]; short = np.maximum(0, reach + 0.003 - shape_) * (down_ > 0); shape_ += blur(np.max([np.roll(short, k, 0) for k in range(-26, 27, 2)], 0), (13, 9)) * soft(down_, 0.0, 0.06)   # (it falls over her hips in one line, without a ledge)
def field(a, z, x): i = np.interp(-np.asarray(z, float), -zs, np.arange(NZ)); return smooth_at(np.pad(a, ((0, 0), (3, 3)), mode="wrap"), [i, (np.asarray(x, float) + np.pi) % (2 * np.pi) / (2 * np.pi) * NA + 3])
# The robe is open in front: how far, and how its folds fall.
opening = lambda z: 0.006 + 0.150 * soft((1.335 - np.asarray(z, float)) / 1.30, 0.0, 1.12) + 0.010 * soft(-np.asarray(z, float), -0.5, 0.0); half = lambda z: opening(z) / field(shape_, z, 0 * np.asarray(z, float))
D_, A_ = np.meshgrid(np.clip((TOP - zs) / (TOP - LOW), 0, 1), an, indexing="ij"); Zg = np.repeat(zs[:, None], NA, 1); from_edge = (np.abs(A_) - half(zs)[:, None]) * shape_; calm = soft(from_edge, 0.030, 0.115)
wave = np.sin(12 * A_ + 1.1 * np.sin(2 * A_ + 0.6) + 0.5 * np.sin(5 * A_ + 1)); wave = np.sign(wave) * np.abs(wave) ** 0.85; folds = 0.032 * soft(D_, 0.16, 1.15) ** 1.1 * wave * calm; gathers = 0.0022 * np.sin(46 * A_ + 1.7 * np.sin(3 * A_)) * soft(D_, 0.0, 0.03) * (1 - soft(D_, 0.10, 0.42)) * (0.25 + 0.75 * calm)
LOOSE = np.maximum(shape_ + folds, np.where(down_ > 0, reach, 0) + 0.002); lay = lambda z, a: -0.018 * (0.5 - 0.5 * np.cos(a)) * soft(-np.asarray(z, float), -0.5, -0.03); FINE_ = LOOSE + gathers
def on(z, a, w=0.0, f=None):
    z, a, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (z, a, w)]); r = field(FINE_ if f is None else f, z, a) + w; y = mid(z) + 0.035 * (0.5 - 0.5 * np.cos(a)) * soft(-z, -0.6, -0.03); return np.stack([r * np.sin(a), y - r * np.cos(a), z + lay(z, a)], -1)
def off(z, a, f=None): u = on(z, np.asarray(a) + 0.012, 0, f) - on(z, np.asarray(a) - 0.012, 0, f); v = on(np.minimum(np.asarray(z) + 0.004, TOP), a, 0, f) - on(np.maximum(np.asarray(z) - 0.004, LOW), a, 0, f); return norm(np.cross(u, v))
DOWN = (1.02, 0.54, 0.035); centre = lambda z: mid(z) + 0.0 * z
def hung(z, k): return on(z, chains.ROUND[k], 0, shape_)
joints |= chains.joints(hung, DOWN); swung = lambda p: chains.pulled(p, centre, DOWN, at, len(BONES))
AROUND = lambda z, c: half(z) + (2 * np.pi - 2 * half(z)) * np.asarray(c, float)   # (c 0 her left edge, round behind her, to 1 the right edge)
ROWS, COLS = 34, 132; zl = TOP + (LOW - TOP) * np.linspace(0, 1, ROWS) ** 1.05; cl = np.linspace(0, 1, COLS); Z_, C_ = np.meshgrid(zl, cl, indexing="ij"); W_ = np.zeros_like(Z_); sheet = on(Z_, AROUND(Z_, C_), W_, LOOSE); edge0, edge1 = on(zl, AROUND(zl, 0.0) + 0.012 / field(shape_, zl, 0 * zl), -0.009, LOOSE), on(zl, AROUND(zl, 1.0) - 0.012 / field(shape_, zl, 0 * zl), -0.009, LOOSE)
p, g = grid(np.concatenate([edge0[:, None], sheet, edge1[:, None]], 1), False); g = facing(p, g, np.stack([0 * p[:, 0], mid(p[:, 2]), p[:, 2]], 1)); piece("robe", p, g, swung(p))
zf = np.linspace(TOP, LOW, 620); cf = np.linspace(0, 1, 1700); Z_, C_ = np.meshgrid(zf, cf, indexing="ij"); p, g = grid(on(Z_, AROUND(Z_, C_)), False); fine("robe", p, facing(p, g, np.stack([0 * p[:, 0], mid(p[:, 2]), p[:, 2]], 1)), "silk")
UNROLLED = {}   # (how the cloth lies flat, for bake.py: across, down, and which gore each point is in)
def unrolled(name, p, r_, gores): q = p.reshape(r_, -1, 3); a = np.pad(np.cumsum(np.linalg.norm(np.diff(q, axis=1), axis=2), 1), ((0, 0), (1, 0))); d = np.pad(np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=2), 0), ((1, 0), (0, 0))); UNROLLED[name] = np.stack([a, np.repeat(d.mean(1)[:, None], a.shape[1], 1), np.repeat(np.arange(a.shape[1])[None], r_, 0), np.full(a.shape, gores)], -1).reshape(-1, 4)
unrolled("robe", low["robe"][0][0], ROWS, 9)
# --- under it, in the opening: deep silk in narrow pleats ---
UNDER = shape_ - 0.0125; pleat = 0.0042 * np.sin(an * 44)[None] * soft(D_, 0.05, 0.45); UNDER2 = UNDER + pleat; span = lambda z: half(z) + 0.055 / field(shape_, z, 0 * np.asarray(z, float))
for r_, c_, f, to in ((26, 40, UNDER2, "light"), (420, 620, UNDER2, "fine")):
    z = np.linspace(TOP, LOW + 0.004, r_); Z_, U_ = np.meshgrid(z, np.linspace(-1, 1, c_), indexing="ij"); p, g = grid(on(Z_, U_ * span(Z_), 0, f), False); g = facing(p, g, np.stack([0 * p[:, 0], mid(p[:, 2]), p[:, 2]], 1)); piece("under", p, g, swung(p)) if to == "light" else fine("under", p, g, "deep"); to == "light" and unrolled("under", p, r_, 2)
# --- threads and pearls that branch like coral ---
def sprig(length, bend, depth=0, side=1):
    """One stem from (0, 0) upwards with its branches: [(points (n, 2), thickness)], and the pearls at the tips [(place, size)]."""
    n = max(8, int(length / 0.0022)); a = np.cumsum(rng.normal(0, 0.055, n)) + bend * np.linspace(0, 1, n); d = length / n; q = np.r_[[[0, 0]], np.cumsum(np.stack([np.sin(a), np.cos(a)], 1) * d, 0)]; lines, tips = [(q, 0.0030 * 0.72 ** depth)], [(q[-1], 0.0040 * 0.86 ** depth)]
    if depth < 2 and length > 0.022:
        many = max(2, int(length / (0.040 if depth == 0 else 0.026)))
        for k in range(many):
            t = (k + 0.9) / (many + 0.7); i = int(t * n); side = -side; lines2, tips2 = sprig(length * (0.50 - 0.26 * t) * rng.uniform(0.85, 1.12), -side * rng.uniform(0.35, 0.95), depth + 1, side); b = a[min(i, n - 1)] + side * rng.uniform(0.60, 0.90); R = np.array([[np.cos(b), np.sin(b)], [-np.sin(b), np.cos(b)]]); lines += [(q[i] + l @ R.T, th) for l, th in lines2]; tips += [(q[i] + p_ @ R.T, s_) for p_, s_ in tips2]
    return lines, tips
flare = lambda t: np.interp(t, [0.88, 0.93, 0.972, 0.990], [0.0008, 0.0014, 0.0036, 0.0050]) - 0.0008   # (her cuffs open a little)
def sew(name, lines, tips, put_, pink=0.30):   # (put_(x, y, w) -> place, and off_(x, y))
    where, away = put_
    for l, th in lines:
        if len(l) < 4: continue
        t = np.linspace(1, 0.55, len(l)); L_ = where(l[:, 0], l[:, 1], 0.0004); good = ~np.isnan(L_[:, 0]); 
        if good.sum() > 4: cord(name, L_[good], away(l[good, 0], l[good, 1]), (th * t)[good])
    if tips: q = np.array([p_ for p_, _ in tips]); O = where(q[:, 0], q[:, 1], 0.0012); k = ~np.isnan(O[:, 0]); C = np.where((rng.uniform(size=len(q)) < pink)[:, None], PINK, PEARL); pearls(name, O[k], np.array([s_ for _, s_ in tips])[k], C[k])
def patch(z0, a0, turn=0.0):   # (a flat drawing laid on the robe: up is up, `turn` leans it)
    r0 = lambda z: field(shape_, z, a0); c, s = np.cos(turn), np.sin(turn)
    def zx(x, y): u, v = x * c + y * s, -x * s + y * c; z = z0 + v; return z, a0 + u / r0(z)
    def where(x, y, w): z, a = zx(x, y); o = on(z, a, w); lost = (z < LOW + 0.004) | (z > TOP - 0.05) | (np.abs((a + np.pi) % (2 * np.pi) - np.pi) < half(z) + 0.004); return np.where(lost[..., None], np.nan, o)
    return where, lambda x, y: off(*zx(x, y))
# Borders: along both edges and the hem two beaded lines with a wavy stem between them.
def border(name, path, inward, wide, bow, big=0.0021):   # (path(s) -> z, a along the edge; inward(z, a, w) -> z, a that much further in)
    z, a = path
    for w, th in ((0.0035, 0.0017), (wide, 0.0015)):
        q = np.stack(inward(z, a, w), 1); cord(name, on(q[:, 0], q[:, 1], 0.0003), off(q[:, 0], q[:, 1]), th); q = np.stack(inward(z, a, w + (0.0042 if w < 0.01 else -0.0042)), 1); m = along(np.c_[on(q[:, 0], q[:, 1], 0.0010), q], 0.0046); pearls(name, m[:, :3], big)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(on(z, a), axis=0), axis=1))]; x = s / bow; mid_, amp = wide * 0.52, wide * 0.24; q = np.stack(inward(z, a, mid_ + amp * np.sin(x)), 1); cord(name, on(q[:, 0], q[:, 1], 0.0003), off(q[:, 0], q[:, 1]), 0.0018)
    for k in range(int(x[-1] / np.pi)):   # (a pearl in each bend, held by two short curls)
        c = (k + 0.5) * np.pi; sg = 1 if k % 2 == 0 else -1; to = mid_ - sg * amp * 0.55
        for side in (-1, 1): v = np.linspace(0, 1, 12); xx = c + side * (1.25 - 0.75 * v ** 1.5); w = mid_ + amp * np.sin(c + side * 1.25) * (1 - v) + (to - sg * amp * 0.10) * v; q = np.stack(inward(np.interp(xx * bow, s, z), np.interp(xx * bow, s, a), w), 1); cord(name, on(q[:, 0], q[:, 1], 0.0003), off(q[:, 0], q[:, 1]), 0.0013 * (1 - 0.35 * v))
        q = np.stack(inward(np.interp([c * bow], s, z), np.interp([c * bow], s, a), np.array([to])), 1); pearls(name, on(q[:, 0], q[:, 1], 0.0012), wide * 0.085, PINK if k % 4 == 1 else PEARL)
HEM = 0.062
for s in (1, -1): z = np.linspace(1.318, LOW + 0.006, 900); border("robe", (z, s * half(z)), lambda z, a, w, s=s: (z, a + s * w / field(shape_, z, 0 * z)), 0.034, 0.0165)
c = np.linspace(0, 1, 3200); z = np.full(3200, LOW); a = AROUND(z, c); keep = (np.abs((a + np.pi) % (2 * np.pi) - np.pi) - half(z)) * field(shape_, z, a) > 0.036; border("robe", (z[keep], a[keep]), lambda z, a, w: (z + w, a), HEM, 0.024, 0.0024)
many = 13
for k in range(many):   # (fronds that grow from the hem, tall and low by turns)
    c = (k + 0.5) / many; z0 = LOW + HEM; a0 = float(AROUND(z0, c * 0.93 + 0.035)); tall_ = (0.44, 0.20, 0.31)[k % 3] * rng.uniform(0.92, 1.08); lines, tips = sprig(tall_, rng.uniform(-0.45, 0.45), 0, 1 if k % 2 else -1); sew("robe", lines, tips, patch(z0, a0))
for s in (1, -1):   # (and from the edges, leaning back over her hips)
    for z0, le, turn in ((1.17, 0.125, 0.75), (0.985, 0.155, 0.95), (0.79, 0.150, 1.0), (0.60, 0.170, 1.0), (0.41, 0.150, 0.95)): lines, tips = sprig(le, -s * 0.5, 1, s); sew("robe", lines, tips, patch(z0, s * (float(half(z0)) + 0.036 / float(field(shape_, z0, 0.0))), s * turn))
Z_ = rng.uniform(0.25, 1.22, 420); a = rng.uniform(-np.pi, np.pi, 420); k = np.abs(a) > half(Z_) + 0.30; pearls("robe", on(Z_[k], a[k], 0.0008), rng.uniform(0.0012, 0.0021, k.sum()))   # (single small pearls strewn between)
# --- the girdle: strings of pearls on a worked band, hiding where the bust was sawn ---
gz0, gz1 = 1.391, 1.334
def band(z, a, w): r = np.where(np.asarray(z) > TOP, ring0[((np.asarray(a) + np.pi) / (2 * np.pi) * NA).astype(int) % NA], field(shape_, np.minimum(z, TOP), a)); r = np.maximum(r, field(shape_, np.minimum(z, TOP), a)) + w; dip = -0.012 * np.exp(-(np.asarray(a) / 0.45) ** 2); return np.stack([r * np.sin(a), mid(z) - r * np.cos(a), z + dip], -1)
a2 = np.linspace(-np.pi, np.pi, 96, endpoint=False); zz = [gz0 - 0.002, gz0, (gz0 + gz1) / 2, gz1, gz1 + 0.002]; ww = [-0.004, 0.0040, 0.0058, 0.0040, -0.004]; p, g = grid(np.stack([band(np.full(96, z), a2, w) for z, w in zip(zz, ww)])); g = facing(p, g, np.stack([0 * p[:, 0], mid(p[:, 2]), p[:, 2]], 1)); piece("girdle", p, g, trunk(p))
a2 = np.linspace(-np.pi, np.pi, 1100, endpoint=False); v = np.linspace(0, 1, 40); p, g = grid(np.stack([band(np.full(1100, gz0 + (gz1 - gz0) * x), a2, 0.0020 + 0.0018 * np.sin(np.pi * x)) for x in v])); fine("girdle", p, facing(p, g, np.stack([0 * p[:, 0], mid(p[:, 2]), p[:, 2]], 1)), "silk")
for z, size, light in ((1.3835, 0.0036, 0), (1.3725, 0.0066, 1), (1.3570, 0.0078, 1), (1.3420, 0.0058, 1)):
    line_ = band(np.full(1100, z), a2, 0.0030 + size * 0.55); O = along(np.r_[line_, line_[:1]], size * 2.03); n_ = len(O); size_ = size * (1 + 0.05 * rng.normal(size=n_)); C = np.array(PEARL) * rng.uniform(0.90, 1.05, (n_, 1)); C[rng.uniform(size=n_) < (0.06 if light else 0)] = PINK
    if light: pearls("strings", O, size_ * 1.02, form=LIGHT, to="light", X=trunk(O)); pearls("strings", O, size_, C, ROUND_)
    else: pearls("girdle", O, size_, C, ROUND_)
# In the middle a sprig of coral like the stalks on her head, and strings of pearls that hang from it over her hips.
o = band(np.array([1.3580]), np.array([0.0]), 0.0125)[0]; stalks = []
for x, le in ((-68, 0.030), (-40, 0.037), (-14, 0.043), (14, 0.043), (40, 0.037), (68, 0.030), (180, 0.034), (152, 0.027), (-152, 0.027)):
    d = np.array([np.sin(np.radians(x)), 0, np.cos(np.radians(x))]); v = np.linspace(0, 1, 7); L_ = o + d * le * v[:, None] + np.array([0, -1, 0]) * (0.006 * np.sin(v * 2.2))[:, None]; stalks.append(L_[-1])
    for sides, to in ((10, "fine"), (4, "light")):
        dd = norm(np.gradient(L_, axis=0)); S_ = np.tile([0, -1.0, 0], (7, 1)); T_ = np.cross(dd, S_); e = np.linspace(0, 2 * np.pi, sides, endpoint=False); th = 0.0021 * (1 - 0.35 * v)[:, None]; p, g = grid(np.stack([L_ + (S_ * np.cos(q) + T_ * np.sin(q)) * th for q in np.r_[e, e[:1]]]), False); g = facing(p, g, np.tile(L_, (sides + 1, 1))); fine("clasp", p, g, "bead", np.tile(PINK, (len(p), 1))) if to == "fine" else piece("clasp", p, g, trunk(p))
O = np.array([*stalks, o + [0, -0.004, 0]]); size = np.r_[[0.0058] * 6, 0.0064, 0.0046, 0.0046, 0.0125]; C = np.array([PINK] * 9 + [PEARL]); pearls("clasp", O, size, C, ROUND_); pearls("clasp", O, size * 1.02, form=LIGHT, to="light", X=trunk(O))
for s in (1, -1):
    for drop_, a1, size in ((0.085, 1.02, 0.0036), (0.150, 1.28, 0.0032)):
        v = np.linspace(0, 1, 300); a = s * (0.10 + (a1 - 0.10) * v); z = 1.338 - drop_ * np.sin(np.pi * v ** 0.85) * 0.92; line_ = on(z, a, 0.0028 + size * 0.75, LOOSE); O = along(line_, size * 2.05); n_ = len(O); pearls("swags", O, size, np.array(PEARL) * rng.uniform(0.92, 1.05, (n_, 1)), ROUND_ if 0 else ball(9, 12)); e = np.linspace(0, 2 * np.pi, 6, endpoint=False); L_ = along(line_, 0.0125); L_ = np.r_[line_[:1], L_, line_[-1:]]; dd = norm(np.gradient(L_, axis=0)); N_ = norm(np.stack([L_[:, 0], L_[:, 1] - mid(L_[:, 2]), 0 * L_[:, 0]], 1)); S_ = np.cross(N_, dd); p, g = grid(np.stack([L_ + (S_ * np.cos(q) + N_ * np.sin(q)) * size * 1.0 for q in np.r_[e, e[:1]]]), False); piece("swags", p, facing(p, g, np.tile(L_, (7, 1))), swung(p))
# --- close sleeves ---
sp, sf = one_skin([(P, F[(P[F][..., 2] > 0.95).all(1)]), (VP, VF)], ([-0.75, -0.30, 0.95], [0.75, 0.25, 1.62])); sX = (lambda d, i: (np.r_[own, vown][i] * (1 / (d + 0.002))[..., None]).sum(1) / (1 / (d + 0.002)).sum(1)[:, None])(*cKDTree(np.r_[P, VP]).query(sp, k=6)); sp = slim(stood(sp, sX), sX); aw = sX[:, ARMS].sum(1)
for s, side in ((1, "L"), (-1, "R")):
    o = SHAPE[side]; LEN = o["long"]; past = lambda p: (p - o["e"]) @ o["down"] / LEN; mine = (np.sign(sp[sf][..., 0].mean(1)) == s) & (aw[sf] > 0.55).all(1) & (past(sp)[sf] < 1.02).all(1) & (sp[sf][..., 2] < 1.425).all(1); p, f, X = used(sp, sf[mine], sX); p = eased(p, f, 14, 0.5, inner(p, f)); hs = np.linspace(1.30, 1.43, 14); mid = np.array([[0.5 * (p[k][:, a_].min() + p[k][:, a_].max()) for a_ in (0, 1)] for k in (np.abs(p[:, 2] - h_) < 0.008 for h_ in hs)]); mid = np.c_[np.interp(p[:, 2], hs, mid[:, 0]), np.interp(p[:, 2], hs, mid[:, 1])]; p[:, :2] = mid + (p[:, :2] - mid) * (1 - 0.30 * soft(p[:, 2], 1.345, 1.40))[:, None]   # (it ends hidden under her own short sleeve, slim enough not to come out through it)
    base = p + normals(p, f) * 0.0030; f = f[(past(base)[f] < 0.950).all(1)]; base, f, X = used(base, f, X); X = np.where(np.isin(np.arange(X.shape[1]), ARMS)[None], X, 0); X /= X.sum(1, keepdims=True)
    q, g = lighter(base, f, 2700); d, i = cKDTree(base).query(q, k=4); w = 1 / (d + 1e-4); piece(f"sleeve{side}", q, g, (X[i] * w[..., None]).sum(1) / w.sum(1)[:, None]); arm_t = tree(base, f); t_ = np.exp(-(past(base) / 0.20) ** 2); wr = 0.0009 * np.sin(past(base) * 62 + 2.6 * np.sin(np.arctan2(base[:, 0] - o["e"][0], base[:, 1] - o["e"][1]) + 0.7)) * t_; fine(f"sleeve{side}", base + normals(base, f) * wr[:, None], f, "silk")
    NT, NP = 60, 72; ts = np.linspace(0.02, 0.940, NT); fwd = norm(np.array([0, -1.0, 0]) - o["down"] * (o["down"] @ [0, -1.0, 0])); out_ = np.cross(o["down"], fwd); out_ = out_ if out_[0] * s > 0 else -out_; ph = np.linspace(-np.pi, np.pi, NP, endpoint=False); Rr = np.zeros((NT, NP)); axis_ = np.array([ring(arm_t, o["e"] + o["down"] * LEN * t_, o["down"], fwd, 24, 0.12, outside=True).mean(0) for t_ in ts]); axis_ = gaussian_filter1d(axis_, 3, axis=0, mode="nearest")
    for i, t_ in enumerate(ts):
        for j, x in enumerate(ph): d = fwd * np.cos(x) + out_ * np.sin(x); h = arm_t.ray_cast(Vector(axis_[i] + d * 0.09), Vector(-d), 0.09)[0]; Rr[i, j] = (np.array(h) - axis_[i]) @ d if h is not None else np.nan
    Rr = np.where(np.isnan(Rr), np.nanmedian(Rr), Rr); Rr = gaussian_filter(Rr, (1.2, 1.2), mode=("nearest", "wrap"))
    def on_arm(t_, x, w=0.0, o=o, axis_=axis_, Rr=Rr, fwd=fwd, out_=out_, LEN=LEN): t_, x, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (t_, x, w)]); i = np.interp(t_, ts, np.arange(NT)); r_ = smooth_at(np.pad(Rr, ((0, 0), (3, 3)), mode="wrap"), [i, (x + np.pi) % (2 * np.pi) / (2 * np.pi) * NP + 3]) + w; c = np.stack([np.interp(t_, ts, axis_[:, k]) for k in range(3)], -1) + o["down"] * (np.maximum(t_ - ts[-1], 0) * LEN)[..., None]; return c + (fwd * np.cos(x)[..., None] + out_ * np.sin(x)[..., None]) * r_[..., None]
    off_arm = lambda t_, x: norm(on_arm(t_, x, 0.01) - on_arm(t_, x, 0)); name = f"sleeve{side}"; a3 = np.linspace(-np.pi, np.pi, 260, endpoint=False)
    for t_, th in ((0.962, 0.0017), (0.858, 0.0015)): lift = flare(t_); cord(name, on_arm(np.full(260, t_), a3, 0.0003 + lift), off_arm(np.full(260, t_), a3), th, closed=True); t2 = t_ + (-0.017 if t_ > 0.9 else 0.017); L_ = on_arm(np.full(260, t2), a3, 0.0010 + flare(t2)); pearls(name, along(np.r_[L_, L_[:1]], 0.0043), 0.0020)
    wv = 5; w_ = 0.910 + 0.020 * np.sin(a3 * wv); cord(name, on_arm(w_, a3, 0.0003 + flare(w_)), off_arm(w_, a3), 0.0015, closed=True); x = (np.arange(2 * wv) + 0.5) / (2 * wv) * 2 * np.pi - np.pi; pearls(name, on_arm(0.910 - 0.012 * np.sin(x * wv), x, 0.0010 + flare(0.910 - 0.012 * np.sin(x * wv))), 0.0027, np.where((np.arange(2 * wv) % 3 == 0)[:, None], PINK, PEARL))
    for m, to in ((30, "light"), (240, "fine")):   # (a clean cuff over the sleeve's end)
        x = np.linspace(-np.pi, np.pi, m, endpoint=False); rr = [(0.835, -0.003), (0.838, 0.0006), (0.88, 0.0008), (0.93, 0.0014), (0.972, 0.0036), (0.990, 0.0050), (0.992, 0.0030), (0.95, -0.0004)]; p, g = grid(np.stack([on_arm(np.full(m, a), x, w + (0.0006 if to == "light" else 0)) for a, w in rr])); g = g[:, ::-1] if ((np.cross(p[g[:, 1]] - p[g[:, 0]], p[g[:, 2]] - p[g[:, 0]]) * (p[g].mean(1) - axis_[-1])).sum(1)[2 * m:6 * m].sum() < 0) else g
        if to == "fine": fine(name, p, g, "silk")
        else: X = np.zeros((len(p), len(BONES))); X[:, at["fore" + side]] = 1; piece(name, p, g, X)
    rad = float(np.median(Rr[NT // 2:])); 
    for x0, le in ((np.pi / 2, 0.165), (np.pi / 2 - 1.25, 0.10), (np.pi / 2 + 1.25, 0.11), (-np.pi / 2, 0.085)): lines, tips = sprig(le, rng.uniform(-0.3, 0.3), 1, 1); zx = lambda u, v, x0=x0: (0.845 - v / LEN, x0 + u / rad); sew(name, lines, tips, (lambda u, v, w: on_arm(*zx(u, v), w), lambda u, v: off_arm(*zx(u, v))))
    # Her hand.
    made = hand(P, F, W, names, J, side); R, tr = M["hand" + side]
    for to, which in ((low, "light"), (high, "fine")):
        hp, hf, kind, tint = made[which]; hp = hp @ R.T + tr + shift[side]; ht = (hp - o["e"]) @ o["down"]; c = o["e"] + o["down"] * ht[:, None]; hp = c + (hp - c) * (SLIM["hand"] - SLIM["wrist"] * (1 - soft(ht / LEN, 0.955, 1.14)))[:, None]; hp = o["w"] + (hp - o["w"]) * np.where(ht > LEN, 1.0, 1.0)[:, None]; ok = (ht[hf] > LEN * 0.90).all(1)
        for n_, what in ((0, "skin"), (1, "nail")):
            p_, g_, t_ = used(hp, hf[ok & (kind == n_)], tint)
            if which == "light" and what == "skin": p_, g_ = lighter(p_, g_, 4200); t_ = np.zeros(len(p_))
            add(to, f"hand{side}", p_, g_, what)
            if which == "fine": tints.setdefault(f"hand{side}", []).append(np.repeat(np.clip(np.abs(t_), 0, 1)[:, None], 3, 1))
            else: k = soft(((p_ - o["e"]) @ o["down"]) / LEN, 0.955, 1.03); X = np.zeros((len(p_), len(BONES))); X[:, at["hand" + side]] = k; X[:, at["fore" + side]] = 1 - k; put.setdefault(f"hand{side}", []).append(X)
# --- shoes, of which one sees little more than the tips ---
b = shod["shoes"]; bp = raised(b["P"], 1.0); bf = b["F"][(bp[b["F"]][..., 2] < 0.20).all(1)]; q, g = lighter(*used(bp, bf), 1600); piece("boots", q, g, None); fine("boots", *used(bp, bf), "deep")   # (their shafts would only come through the robe)
JO = {**joints, **{k: J[k] for k in J if k.startswith(("upperleg01", "lowerleg01", "foot", "toe"))}}
save = {"names": np.array(list(low)), "joints": json.dumps({k: list(map(float, v)) for k, v in JO.items()}), "bones": np.array(BONES), "sizes": json.dumps({"robe": 0.74, "under": 0.40, "girdle": 0.8, "strings": 0.7, "clasp": 1.2, "swags": 0.9, "sleeveL": 1.0, "sleeveR": 1.0, "handL": 0.62, "handR": 0.62, "boots": 0.22})}
for to, tag in ((low, "low"), (high, "high")):
    for name, parts in to.items():
        n, Ps, Fs, S = 0, [], [], []
        for p, f, stuff in parts: Ps.append(p); Fs.append(f + n); n += len(p); S += [stuff] * len(f)
        save[f"{tag}/{name}/P"], save[f"{tag}/{name}/F"], save[f"{tag}/{name}/S"] = np.concatenate(Ps), np.concatenate(Fs), np.array(S); print(tag, name, n, len(S))
for name in low: save[f"low/{name}/W"] = np.concatenate(put[name])
for name in high: save[f"high/{name}/C"] = np.concatenate(tints[name])
for name, q in UNROLLED.items(): save[f"flat/{name}"] = q
save["far"] = json.dumps({"robe": 0.007, "under": 0.006, "girdle": 0.010, "strings": 0.003, "clasp": 0.004, "swags": 0.005, "sleeve": 0.0065}); np.savez(out, **save); print("light, all", sum(len(save[f"low/{n}/F"]) for n in low))
