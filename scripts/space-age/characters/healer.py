"""The rest of a bust with bare shoulders and leather straps: a healer's long dress hung from those straps, laced leather above and heavy wool below, leather caps on her shoulders, an apron with the signs from her forehead, a belt with pouches, vials and a bunch of herbs, linen wound round her forearms, hands and boots.
python healer.py <face.npz> <bare.json> <boots.json> <who.json: "slim"> <out.npz>      Each piece light and fine, with how much each bone pulls it, as robe.py writes them."""
import bpy, json, sys, numpy as np
from mathutils import Vector
from scipy.ndimage import gaussian_filter, gaussian_filter1d, maximum_filter, map_coordinates as read_at
from scipy.spatial import cKDTree
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from hand import hand; from shapes import *; from stance import stand; import skirt as chains
face, bare, boots, who, out = sys.argv[1:6]; globals().update(stand(bare, boots)); it = json.load(open(who)); f_ = np.load(face); rng = np.random.default_rng(23); SLIM = it["slim"]
SILVER, THREAD = (0.56, 0.57, 0.62), (0.30, 0.29, 0.36); ARMS = [at[b + s] for b in ("arm", "fore", "hand") for s in "LR"]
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
FV, FT, FL = f_["V"], f_["T"], f_["lab"]; hers = tree(FV, FT[(FL != 1) & (FV[FT][..., 2] < 1.47).all(1)])
def cord(name, line, N, thick, stuff="thread", C=THREAD, closed=False, sides=8):   # (thread laid on: `thick` may run along the line)
    L, N = np.asarray(line, float), norm(np.asarray(N, float)); d = (np.roll(L, -1, 0) - np.roll(L, 1, 0)) if closed else np.gradient(L, axis=0); S_ = np.cross(N, norm(d)); thick = np.broadcast_to(np.asarray(thick, float), len(L)); e = np.linspace(0, 2 * np.pi, sides, endpoint=False); rows = np.stack([L + (S_ * np.cos(x) + N * np.sin(x)) * thick[:, None] for x in np.r_[e, e[:1]]]); p, g = grid(rows, closed); g = facing(p, g, np.tile(L, (sides + 1, 1))); fine(name, p, g, stuff, np.tile(C, (len(p), 1)))
def ball(m, n):   # (a pearl of size one, `m` rows, `n` round)
    e = np.linspace(-0.5 * np.pi, 0.5 * np.pi, m); a = np.linspace(0, 2 * np.pi, n, endpoint=False); p, g = grid(np.stack([np.stack([np.cos(x) * np.cos(a), np.cos(x) * np.sin(a), np.full(n, np.sin(x))], 1) for x in e])); return p, facing(p, g, np.zeros(3))
SMALL, ROUND_, LIGHT = ball(6, 8), ball(14, 20), ball(6, 9)
def pearls(name, O, size, C=SILVER, form=SMALL, stuff="bead", to="fine", X=None):
    O = np.asarray(O, float).reshape(-1, 3); size = np.broadcast_to(np.asarray(size, float), len(O)); p, g = form; P_ = (O[:, None] + p[None] * size[:, None, None]).reshape(-1, 3); G = (g[None] + (np.arange(len(O)) * len(p))[:, None, None]).reshape(-1, 3); C = np.asarray(C, float); C = np.tile(C, (len(O), 1)) if C.ndim == 1 else C
    if to == "fine": fine(name, P_, G, stuff, np.repeat(C, len(p), 0))
    else: piece(name, P_, G, np.repeat(X, len(p), 0))
def along(line, step):   # (places at even steps along a line)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]; m = max(2, round(s[-1] / step)); return np.stack([np.interp((np.arange(m) + 0.5) / m * s[-1], s, line[:, k]) for k in range(line.shape[1])], 1)
def tube(name, line, thick, sides, stuff=None, C=None, X=None, N=None):   # (a round cord: into the light body, or with `stuff` into the fine one)
    L = np.asarray(line, float); d = norm(np.gradient(L, axis=0)); N = norm(np.cross(d, [0.31, 0.2, 0.93])) if N is None else N; S_ = np.cross(N, d); thick = np.broadcast_to(np.asarray(thick, float), len(L)); e = np.linspace(0, 2 * np.pi, sides, endpoint=False); p, g = grid(np.stack([L + (S_ * np.cos(x) + N * np.sin(x)) * thick[:, None] for x in np.r_[e, e[:1]]]), False); g = facing(p, g, np.tile(L, (sides + 1, 1)))
    if stuff: fine(name, p, g, stuff, None if C is None else np.tile(C, (len(p), 1)))
    else: piece(name, p, g, X(p))
# --- how far the dress stands from her middle, row by row, all the way round ---
TOP, WAIST, LOW, NZ, NA = 1.4535, 1.165, 0.035, 280, 720; zs = np.linspace(TOP, LOW, NZ); an = np.linspace(-np.pi, np.pi, NA, endpoint=False); mid = lambda z: np.interp(z, [0, 0.5, 0.95, 1.12, 1.25, 1.40, 1.45], [-0.015, -0.028, -0.035, -0.040, -0.038, -0.030, -0.025])
hips = tree(np.r_[B, VB], np.r_[F[(arms[F] < 0.2).all(1)], VF + len(B)]); reach = np.zeros((NZ, NA))
for i, z in enumerate(zs):
    for j, a in enumerate(an): d = np.array([np.sin(a), -np.cos(a), 0]); c = np.array([0, mid(z), z]); h = hips.ray_cast(Vector(c + d * 0.6), Vector(-d), 0.6)[0]; reach[i, j] = max(0.02, (np.array(h) - c) @ d) if h is not None else 0.02
even = lambda r: (r + np.roll(r[..., ::-1], 1, -1)) / 2; blur = lambda a, s: gaussian_filter(a, s, mode=("nearest", "wrap")); reach = even(blur(np.max([np.roll(reach, k, 1) for k in range(-6, 7, 3)], 0), (3, 10))) + 0.010; reach *= 1 - 0.11 * np.exp(-((zs[:, None] - 1.170) / 0.075) ** 2)   # (nothing of the body under it is drawn: a slight waist)
ring0 = np.full(NA, np.nan)
for j, a in enumerate(an): d = np.array([np.sin(a), -np.cos(a), 0]); got = [(np.array(h) - c) @ d for z in (1.4465, 1.4485, 1.4505, 1.4525) for c in [np.array([0, mid(z), z])] for h in [hers.ray_cast(Vector(c), Vector(d), 0.25)[0]] if h is not None]; ring0[j] = max(got) if got else np.nan
ok = ~np.isnan(ring0); ring0 = np.interp(an, an[ok], ring0[ok], period=2 * np.pi); ring0 = np.minimum(ring0, 0.133 / np.maximum(np.abs(np.sin(an)), 0.3)); ring0 = np.minimum(ring0, np.where(np.cos(an) < 0, 1 / np.sqrt((np.abs(np.sin(an)) / 0.132) ** 2.6 + (np.abs(np.cos(an)) / 0.112) ** 2.6) ** (2 / 2.6), 9)); ring0 = gaussian_filter1d(ring0, 5, mode="wrap") + 0.0045
t = np.clip((TOP - zs) / (TOP - WAIST), 0, 1)[:, None]; w_ = np.argmin(np.abs(zs - WAIST)); print("round her chest", ring0[[NA // 2, 3 * NA // 4, 0]].round(3), "waist", reach[w_, [NA // 2, 3 * NA // 4, 0]].round(3))
upper = ring0[None] * (1 - soft(t, 0.05, 1.0)) + (reach[w_][None] + 0.004) * soft(t, 0.05, 1.0) + 0.012 * np.exp(-((zs[:, None] - 1.345) / 0.055) ** 2) * np.clip(np.cos(an), 0, 1)[None] ** 0.7
down_ = np.clip((WAIST - zs) / (WAIST - LOW), 0, 1)[:, None]; full = np.maximum.accumulate(np.where(down_ > 0, reach, 0), 0); wide = 1 / np.sqrt((np.sin(an) / 0.300) ** 2 + (np.cos(an) / np.where(np.cos(an) > 0, 0.270, 0.365)) ** 2)[None]; k = soft(down_, 0.10, 1.15) / soft(1, 0.10, 1.15); full = np.maximum(full, full * (1 - k) + wide * k); shape_ = np.where(down_ > 0, np.maximum(full, reach[w_] + 0.004), upper); keep_ = shape_[:14].copy(); shape_ = blur(shape_, (7, 5)); shape_[:14] = keep_ * np.linspace(1, 0, 14)[:, None] + shape_[:14] * np.linspace(0, 1, 14)[:, None]
easy = soft(zs, 0.62, 0.86) * (1 - soft(zs, 1.12, 1.20)); shape_ += (blur(shape_, (24, 5)) - shape_) * easy[:, None]; short = np.maximum(0, reach + 0.003 - shape_) * (down_ > 0); shape_ += blur(np.max([np.roll(short, k, 0) for k in range(-26, 27, 2)], 0), (13, 9)) * soft(down_, 0.0, 0.06)
def field(a, z, x): i = np.interp(-np.asarray(z, float), -zs, np.arange(NZ)); return smooth_at(np.pad(a, ((0, 0), (3, 3)), mode="wrap"), [i, (np.asarray(x, float) + np.pi) % (2 * np.pi) / (2 * np.pi) * NA + 3])
D_, A_ = np.meshgrid(down_[:, 0], an, indexing="ij"); calm = 0.25 + 0.75 * soft(np.abs(A_), 0.25, 0.75); wave = np.sin(11 * A_ + 1.3 * np.sin(2 * A_ + 0.9) + 0.6 * np.sin(5 * A_ + 2)); wave = np.sign(wave) * np.abs(wave) ** 0.8; folds = 0.029 * soft(D_, 0.10, 1.1) * wave * calm; gathers = 0.0030 * np.sin(38 * A_ + 1.9 * np.sin(3 * A_)) * soft(D_, 0.0, 0.03) * (1 - soft(D_, 0.12, 0.50)) * (0.3 + 0.7 * calm)
SEAMS = [-2.75, -2.05, -1.30, -0.62, 0.62, 1.30, 2.05, 2.75]; sunk = np.zeros_like(A_)   # (the bodice is sewn from leather panels: a groove at each seam, and the leather swells a little between them)
for s_ in SEAMS: d = (A_ - (s_ + 0.16 * np.sign(s_) * soft(Zg := np.repeat(zs[:, None], NA, 1), 1.18, 1.44) * (abs(s_) < 1))) * shape_; sunk += -0.0022 * np.exp(-(d / 0.0024) ** 2) + 0.0010 * np.exp(-((np.abs(d) - 0.0075) / 0.004) ** 2)
sunk *= (zs[:, None] > WAIST - 0.02); LOOSE = np.maximum(shape_ + folds, np.where(down_ > 0, reach, 0) + 0.002); pin = np.exp(-((zs[:, None] - WAIST + 0.002) / 0.034) ** 4); LOOSE = LOOSE * (1 - pin) + shape_[w_][None] * pin; FINE_ = LOOSE + gathers + sunk
lay = lambda z, a: 0.020 * soft(-np.cos(a), 0.15, 0.80) * soft(np.asarray(z, float), 1.36, 1.4535) -0.014 * (0.5 - 0.5 * np.cos(a)) * soft(-np.asarray(z, float), -0.5, -0.03) - 0.006 * np.exp(-(np.asarray(a) / 0.5) ** 2) * soft(np.asarray(z, float), 1.43, 1.4535)
def on(z, a, w=0.0, f=None):
    z, a, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (z, a, w)]); r = field(FINE_ if f is None else f, z, a) + w; y = mid(z) + 0.030 * (0.5 - 0.5 * np.cos(a)) * soft(-z, -0.6, -0.03); return np.stack([r * np.sin(a), y - r * np.cos(a), z + lay(z, a)], -1)
def off(z, a, f=None): u = on(z, np.asarray(a) + 0.012, 0, f) - on(z, np.asarray(a) - 0.012, 0, f); v = on(np.minimum(np.asarray(z) + 0.004, TOP), a, 0, f) - on(np.maximum(np.asarray(z) - 0.004, LOW), a, 0, f); return norm(np.cross(u, v))
heart = lambda p: np.stack([0 * p[:, 0], mid(p[:, 2]), p[:, 2]], 1); DOWN = (1.02, 0.54, 0.035); joints |= chains.joints(lambda z, k: on(z, chains.ROUND[k], 0, shape_), DOWN); hung = lambda p: chains.pulled(p, lambda z: mid(z), DOWN, at, len(BONES))
def swung(p): X = hung(p); k = soft(p[:, 2], WAIST - 0.04, WAIST + 0.02)[:, None]; return X * (1 - k) + trunk(p) * k
UNROLLED = {}
def unrolled(name, p, r_, gores): q = p.reshape(r_, -1, 3); a = np.pad(np.cumsum(np.linalg.norm(np.diff(q, axis=1), axis=2), 1), ((0, 0), (1, 0))); d = np.pad(np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=2), 0), ((1, 0), (0, 0))); UNROLLED[name] = np.stack([a, np.repeat(d.mean(1)[:, None], a.shape[1], 1), np.repeat(np.arange(a.shape[1])[None], r_, 0), np.full(a.shape, gores)], -1).reshape(-1, 4)
ROWS, COLS = 38, 109; zl = np.r_[TOP + 0.0, TOP + (LOW - TOP) * np.linspace(0.006, 1, ROWS - 1) ** 1.03]; al = np.linspace(-np.pi, np.pi, COLS); Z_, C_ = np.meshgrid(zl, al, indexing="ij"); inner_ = on(np.full(COLS, TOP), al, -0.0050, LOOSE) - [0, 0, 0.004]; p, g = grid(np.concatenate([inner_[None], on(Z_, C_, 0, LOOSE)]), False); piece("robe", p, facing(p, g, heart(p)), swung(p)); unrolled("robe", p, ROWS + 1, 9)
for z0, z1, n, stuff in ((TOP, WAIST - 0.012, 260, "dusk"), (WAIST - 0.004, LOW, 560, "night")): Z_, C_ = np.meshgrid(np.linspace(z0, z1, n), np.linspace(-np.pi, np.pi, 1700), indexing="ij"); p, g = grid(on(Z_, C_), False); fine("robe", p, facing(p, g, heart(p)), stuff)
a = np.linspace(-np.pi, np.pi, 900, endpoint=False); cord("robe", on(np.full(900, TOP - 0.0015), a, 0.0002), off(np.full(900, TOP - 0.004), a), 0.0034, "hide", closed=True)   # (a rolled edge of the same brown leather as her straps)
def stitches(name, z, a, N=None, step=0.0052, size=0.0008, C=THREAD, f=None, w=0.0004):   # (single stitches along a line)
    q = on(z, a, w, f); q = along(np.c_[q, z, a], step / 2)[:, :5]; m = len(q) // 2; p0, p1 = q[0:2 * m:2], q[1:2 * m:2]
    for u, v in zip(p0, p1): L_ = np.linspace(u[:3], v[:3], 4); n_ = np.tile(norm(np.array([u[0], u[1] - mid(u[2]), 0]))[None], (4, 1)); cord(name, L_, n_, size, "thread", C, sides=5)
z = np.linspace(TOP - 0.012, WAIST + 0.03, 500)
for s_ in SEAMS:
    a = s_ + 0.16 * np.sign(s_) * soft(z, 1.18, 1.44) * (abs(s_) < 1); r_ = field(shape_, z, a); [stitches("robe", z, a + w / r_) for w in (-0.0058, 0.0058)]
# She laces it in front herself.
eyes_ = np.linspace(TOP - 0.024, WAIST + 0.040, 9); gap = 0.0165; r_ = lambda z: field(shape_, z, 0 * np.asarray(z)); z = np.linspace(TOP - 0.004, WAIST + 0.02, 400); [cord("robe", on(z, s * 0.0065 / r_(z), 0.0002), off(z, s * 0.0065 / r_(z)), 0.0021, "dusk") for s in (1, -1)]
for i, z0 in enumerate(eyes_):
    for s in (1, -1):
        o = on(np.array([z0]), np.array([s * gap / float(r_(z0))]), 0.0008); pearls("robe", o, 0.0036, SILVER, ROUND_, "silver")
        if i + 1 < len(eyes_): v = np.linspace(0, 1, 26); z = z0 + (eyes_[i + 1] - z0) * v; x = s * gap * (1 - 2 * v); lift = 0.0020 + 0.0022 * np.sin(np.pi * v) + (0.0016 if s > 0 else 0) * np.exp(-((v - 0.5) / 0.16) ** 2); cord("robe", on(z, x / r_(z), lift), off(z, x / r_(z)), 0.0016, "linen")
# Along the hem the row of dots and slanting squares she has on her cheeks.
z = np.full(2600, LOW + 0.030); a = np.linspace(-np.pi, np.pi, 2600, endpoint=False); [cord("robe", on(z + w, a, 0.0003), off(z + w, a), 0.0013, closed=True) for w in (0, 0.052)]; O = along(np.c_[on(z + 0.026, a, 0), a], 0.036); n_ = len(O)
def slab(name, z0, a0, w, h, lean, f=None, lift=0.0, stuff="silver", C=SILVER):   # (a small slanting square laid on)
    r0 = float(field(shape_, z0, a0)); u, v = np.meshgrid(np.linspace(-1, 1, 9), np.linspace(-1, 1, 9), indexing="ij"); high_ = 0.0011 * np.minimum(1, 6 * (1 - np.maximum(np.abs(u), np.abs(v)))) ** 0.6 - 0.0003; p, g = grid(on(z0 + v * h / 2, a0 + (u * w / 2 + v * lean * h / 2) / r0, high_ + lift, f), False); fine(name, p, facing(p, g, heart(p)), stuff, np.tile(C, (len(p), 1)))
for i, q in enumerate(O):
    if i % 3 == 0: slab("robe", LOW + 0.056, q[3], 0.017, 0.022, 0.5 if (i // 3) % 2 else -0.5)
    else: pearls("robe", on(np.array([LOW + 0.056 + (0.007 if i % 3 == 1 else -0.007)]), np.array([q[3]]), 0.0002), 0.0037 if i % 3 == 1 else 0.0028, SILVER, SMALL, "silver")
# --- the apron ---
Az0, Az1 = WAIST + 0.004, 0.330; OVER = np.maximum(blur(LOOSE, (6, 16)), LOOSE + 0.001) + 0.0065; half_ = lambda z: 0.078 + 0.040 * soft(-np.asarray(z, float), -Az0, -Az1); foot = lambda u: 0.030 * np.abs(u) ** 2.2   # (its lower corners are rounded)
def apron(u, v, w=0.0): z = Az0 + (Az1 + foot(u) - Az0) * v; return z, u * half_(z) / field(shape_, z, 0 * z), w
for r_, c_, to in ((20, 13, "light"), (420, 260, "fine")):
    V_, U_ = np.meshgrid(np.linspace(0, 1, r_), np.linspace(-1, 1, c_), indexing="ij"); z, a, _ = apron(U_, V_); body_ = on(z, a, 0, OVER); rim_ = lambda k: np.concatenate([body_[:, :1] + (body_[:, :1] - body_[:, 1:2]) * 0 - off(z[:, :1], a[:, :1], OVER) * k, body_, body_[:, -1:] - off(z[:, -1:], a[:, -1:], OVER) * k], 1); q = rim_(0.0045); q = np.concatenate([q, q[-1:] - np.concatenate([off(z[-1:, :1], a[-1:, :1], OVER), off(z[-1:], a[-1:], OVER), off(z[-1:, -1:], a[-1:, -1:], OVER)], 1) * 0.0045]); p, g = grid(q, False); g = facing(p, g, heart(p)); piece("apron", p, g, swung(p)) if to == "light" else fine("apron", p, g, "smock")
for w in (0.0060, 0.0100):   # (two rows of stitches round its edge)
    v = np.linspace(0.02, 1, 500)
    for s in (1, -1): z, a, _ = apron(s * (1 - w / 0.10) * np.ones(500), v * (1 - w / 0.83)); stitches("apron", z, a, f=OVER)
    z, a, _ = apron(np.linspace(-1 + w / 0.10, 1 - w / 0.10, 300), np.full(300, 1 - w / 0.83)); stitches("apron", z, a, f=OVER)
def sign(x, y, z0=0.800, big=1.0): z = z0 + np.asarray(y, float) * big; return z, np.asarray(x, float) * big / field(shape_, z, 0 * z)
def drawn(points, thick, taper=True, closed=False):   # (a line of the sign, rounded through its points)
    P_ = np.array(points, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P_, axis=0), axis=1))]; from scipy.interpolate import PchipInterpolator; v = np.linspace(0, s[-1], 60); q = np.stack([PchipInterpolator(s, P_[:, k])(v) for k in (0, 1)], 1); th = thick * (np.sin(np.pi * np.clip(v / s[-1], 0.03, 0.97)) ** 0.7 if taper else 1); z, a = sign(q[:, 0], q[:, 1]); cord("apron", on(z, a, 0.0002, OVER), off(z, a, OVER), th, "silver", SILVER)
for s in (1, -1): drawn([(s * 0.017, 0.118), (s * 0.013, 0.080), (s * 0.026, 0.050), (s * 0.057, 0.018)], 0.0052); drawn([(s * 0.057, 0.018), (s * 0.034, 0.012), (s * 0.018, -0.006), (s * 0.010, -0.040)], 0.0042); drawn([(s * 0.057, 0.018), (s * 0.030, 0.026), (s * 0.014, 0.040)], 0.0026)
e = np.linspace(0, 2 * np.pi, 60, endpoint=False); z, a = sign(0.0125 * np.sin(e), 0.012 + 0.0125 * np.cos(e)); cord("apron", on(z, a, 0.0002, OVER), off(z, a, OVER), 0.0024, "silver", SILVER, closed=True)
def dots(xy, size): q = np.array(xy, float); z, a = sign(q[:, 0], q[:, 1]); pearls("apron", on(z, a, 0.0001, OVER), size, SILVER, ROUND_ if len(q) < 12 else SMALL, "silver")
dots([(0, 0.090), (0, 0.070), (0, 0.052)], [0.0042, 0.0034, 0.0050]); dots([(0, y) for y in np.linspace(-0.030, -0.150, 8)], np.linspace(0.0056, 0.0022, 8)); dots([(s * x, 0.004 - 5.5 * (x - 0.05) ** 2 * 2 - 0.022 * (x - 0.03) / 0.05) for s in (1, -1) for x in np.linspace(0.028, 0.080, 7)], np.tile(np.linspace(0.0038, 0.0022, 7), 2))
for k in range(5):
    u = -0.72 + 0.36 * k; z, a, _ = apron(np.array(u), np.array(0.90)); slab("apron", float(z), float(a), 0.017, 0.020, 0.5 * (1 if k % 2 else -1), OVER)
    if k < 4: z, a, _ = apron(np.array([u + 0.18, u + 0.18]), np.array([0.888, 0.912])); pearls("apron", on(z, a, 0.0001, OVER), [0.0034, 0.0026], SILVER, SMALL, "silver")
# --- the belt and what hangs from it ---
BELT = LOOSE + 0.0025 + (OVER - LOOSE) * (1 - soft(np.abs(an), 0.75, 1.05))[None]; BELT = blur(BELT, (4, 10)) + 0.002; bz0, bz1 = WAIST + 0.022, WAIST - 0.026
def belt(z, a, w=0.0): dip = -0.010 * np.cos(np.asarray(a)) ; return on(np.asarray(z) + 0 * np.asarray(a), a, w, BELT) + np.stack([0 * dip, 0 * dip, dip], -1)
r1 = np.repeat(np.max(BELT[(zs < bz0 - 0.004) & (zs > bz1 + 0.010)], 0)[None], NZ, 0); BELT = np.where((zs[:, None] < bz0 + 0.03) & (zs[:, None] > bz1 - 0.03), r1, BELT)
for m, to in ((72, "light"), (1200, "fine")):
    a = np.linspace(-np.pi, np.pi, m, endpoint=False); rows = [(bz0 - 0.001, -0.008), (bz0, 0.0010), (bz0 - 0.003, 0.0028), (bz1 + 0.003, 0.0028), (bz1, 0.0010), (bz1 + 0.001, -0.008)]; p, g = grid(np.stack([belt(np.full(m, z), a, w) for z, w in rows])); piece("belt", p, facing(p, g, heart(p)), trunk(p)) if to == "light" else fine("belt", p, facing(p, g, heart(p)), "strap")
a = np.linspace(-np.pi, np.pi, 1500, endpoint=False)
for z in (bz0 - 0.0065, bz1 + 0.0065):
    q = along(belt(np.full(1500, z), a, 0.0031), 0.0030); [cord("belt", np.linspace(q[i], q[i + 1], 4), np.tile(norm(np.array([q[i][0], q[i][1] + 0.04, 0])), (4, 1)), 0.0008, "thread", THREAD, sides=5) for i in range(0, len(q) - 1, 2)]
def buckle():
    e = np.linspace(0, 2 * np.pi, 80, endpoint=False); x, z = np.sign(np.cos(e)) * np.abs(np.cos(e)) ** 0.45 * 0.027, np.sign(np.sin(e)) * np.abs(np.sin(e)) ** 0.45 * 0.031; r0 = float(field(BELT, WAIST, 0.0)); c = 0.5 * (bz0 + bz1); L_ = belt(c + z, x / r0, 0.0062); N_ = np.tile([0, -1.0, 0], (80, 1)); cord("buckle", L_, N_, 0.0042, "silver", SILVER, closed=True, sides=12); i = np.arange(0, 80, 5); q = np.stack([L_[i] + (np.cross(N_[i], norm((np.roll(L_, -1, 0) - np.roll(L_, 1, 0))[i])) * np.cos(x_) + N_[i] * np.sin(x_)) * 0.0045 for x_ in np.linspace(0, 2 * np.pi, 5)[:4]]); p, g = grid(np.r_[q, q[:1]]); g = facing(p, g, np.tile(L_[i], (5, 1))); piece("buckle", p, g, trunk(p)); v = np.linspace(-1, 1, 12); L_ = belt(np.full(12, c), v * 0.029 / r0, 0.0072 + 0.0030 * (1 - v ** 2)); tube("buckle", L_, 0.0030, 10, "silver", SILVER); tube("buckle", L_[::3], 0.0033, 4, X=trunk)
buckle()
def pouch(a0, w, h, deep, name):   # (a soft bag with a flap and a silver stud)
    c = belt(np.array([bz1 + 0.012]), np.array([a0]))[0]; n_ = norm(np.array([np.sin(a0), -np.cos(a0), 0.0])); x_ = np.array([np.cos(a0), np.sin(a0), 0.0]); lean = norm(on(np.array([bz1 - h * 0.8]), np.array([a0]), 0, BELT)[0] - on(np.array([bz1]), np.array([a0]), 0, BELT)[0]); lean = norm(lean + 0.0 * n_)
    def shell(u, v, fat): sag = np.sin(np.pi * np.clip(v, 0, 1) ** 0.8) ; ww = w / 2 * (0.86 + 0.18 * sag); e = np.asarray(u) * np.pi; return c + x_ * (ww * np.sign(np.sin(e)) * np.abs(np.sin(e)) ** 0.7)[..., None] + n_ * (deep * (0.45 + 0.55 * sag) * (0.5 + 0.5 * np.sign(np.cos(e)) * np.abs(np.cos(e)) ** 0.7) * fat + 0.002)[..., None] + lean * (h * np.asarray(v))[..., None]
    for r_, c_, to in ((7, 12, "light"), (70, 120, "fine")):
        v, u = np.meshgrid(np.linspace(0, 1, r_), np.linspace(-1, 1, c_, endpoint=False), indexing="ij"); q = shell(u, v, 1 + (0.05 * np.sin(5 * u * np.pi + 3 * v) * np.sin(np.pi * v) if to == "fine" else 0)); low_ = q[-1].mean(0) + lean * 0.006; q = np.concatenate([q, (q[-1:] - low_) * 0.55 + low_, np.repeat(low_[None, None], c_, 1)]); p, g = grid(q); g = facing(p, g, q[:-1].reshape(-1, 3).mean(0)); piece(name, p, g, swung(p)) if to == "light" else fine(name, p, g, "hide")
        u, v = np.meshgrid(np.linspace(-0.60, 0.60, 40 if to == "fine" else 8), np.linspace(-0.05, 0.60, 40 if to == "fine" else 5), indexing="ij"); v = v - 0.16 * np.abs(u / 0.6) ** 2.5 * np.clip(v / 0.6, 0, 1); q = shell(u, np.clip(v, 0, 1), 1.0) + n_ * 0.0032 + lean * (np.minimum(v, 0) * h)[..., None]; p, g = grid(q, False); g = facing(p, g, c + lean * h * 0.4 - n_ * 0.02); piece(name, p, g, swung(p)) if to == "light" else fine(name, p, g, "strap")
    u = np.linspace(-0.57, 0.57, 60); v = 0.575 - 0.16 * np.abs(u / 0.6) ** 2.5 * 0.96; q = shell(u, v, 1.0) + n_ * 0.0036; [cord(name, np.linspace(q[i], q[i + 1], 4), np.tile(n_, (4, 1)), 0.0008, "thread", THREAD, sides=5) for i in range(0, 58, 2)]; o = shell(np.array([0.0]), np.array([0.50]), 1.0) + n_ * 0.0034; pearls(name, o, 0.0058, SILVER, ROUND_, "silver")
pouch(1.02, 0.078, 0.088, 0.040, "pouches"); pouch(-1.32, 0.066, 0.074, 0.036, "pouches"); pouch(1.72, 0.058, 0.066, 0.034, "pouches")
VIOLET = [(0.30, 0.07, 0.62), (0.16, 0.10, 0.60), (0.34, 0.06, 0.60), (0.24, 0.05, 0.66)]
for i, a0 in enumerate((-0.44, -0.565, -0.69, -0.815)):   # (vials stuck through loops on the belt)
    o = belt(np.array([bz0]), np.array([a0]), 0.0110)[0]; n_ = norm(np.array([np.sin(a0), -np.cos(a0), 0.0])); d = norm(np.array([0, 0, -1.0]) + n_ * 0.03); prof = [(0.020, 0.0), (0.020, 0.0048), (0.012, 0.0052), (0.0115, 0.0072), (0.008, 0.0072), (0.004, 0.0052), (-0.002, 0.0086), (-0.044, 0.0086), (-0.0495, 0.0060), (-0.051, 0.0)]; x_ = norm(np.cross(d, n_)); y_ = np.cross(d, x_)
    for sides, to in ((7, "light"), (28, "fine")):
        e = np.linspace(0, 2 * np.pi, sides, endpoint=False); q = np.stack([o - d * h_ + (x_ * np.cos(e)[:, None] + y_ * np.sin(e)[:, None]) * r_ for h_, r_ in prof]); p, g = grid(q); g = facing(p, g, o); 
        if to == "light": piece("vials", p, g, trunk(p)); continue
        cork = p[g].mean(1) @ -d > o @ -d + 0.0078; fine("vials", *used(p, g[cork]), "hide"); p2, g2 = used(p, g[~cork]); lv = (p2 - o) @ -d; fine("vials", p2, g2, "vial", np.array(VIOLET[i])[None] * np.where(lv > -0.012 - 0.004 * i, 0.30, 1.0)[:, None])
    v = np.linspace(-1.45, 1.45, 24)
    for sides, to in ((24, "fine"), (6, "light")):
        v = np.linspace(-1.5, 1.5, sides); arc = lambda z: o + d * z + (x_ * np.sin(v)[:, None] * 0.0112 + n_ * (np.cos(v)[:, None] * 0.0112)); p, g = grid(np.stack([arc(0.014), arc(0.030)]), False); g = facing(p, g, o + d * 0.022); piece("vials", p, g, trunk(p)) if to == "light" else fine("vials", p, g, "strap")
# A bunch of dried herbs, heads down.
o = belt(np.array([bz1 + 0.006]), np.array([-1.86]), 0.012)[0]; n_ = norm(np.array([np.sin(-1.86), -np.cos(-1.86), 0.0])); x_ = np.array([np.cos(-1.86), np.sin(-1.86), 0.0]); d = norm(np.array([0, 0, -1.0]) + n_ * 0.16)
for k in range(46):
    e, q = rng.uniform(0, 2 * np.pi), np.sqrt(rng.uniform(0, 1)); far = (x_ * np.cos(e) + n_ * np.sin(e)) * q; le = rng.uniform(0.115, 0.150); v = np.linspace(0, 1, 9)[:, None]; L_ = o + d * le * v + far * (0.0065 * (1 - v) ** 2 + 0.004 + 0.026 * v ** 1.6); tube("herbs", L_, 0.0009, 5, "thread", (0.13, 0.14, 0.065)); m = 13; w = np.linspace(0.62, 1.0, m); at_ = np.stack([np.interp(w, v[:, 0], L_[:, j]) for j in range(3)], 1) + rng.normal(0, 0.0014, (m, 3)); pearls("herbs", at_, rng.uniform(0.0016, 0.0030, m), np.array([0.17, 0.10, 0.30]) * rng.uniform(0.7, 1.25, (m, 1)), SMALL, "thread")
e = np.linspace(0, 2 * np.pi, 9, endpoint=False); q = np.stack([o + d * h_ + (x_ * np.cos(e)[:, None] + n_ * np.sin(e)[:, None]) * r_ for h_, r_ in ((-0.004, 0.009), (0.022, 0.0075), (0.060, 0.0165), (0.110, 0.0300), (0.146, 0.0290), (0.156, 0.004))]); p, g = grid(q); piece("herbs", p, facing(p, g, o + d * 0.08), swung(p)); e = np.linspace(0, 2 * np.pi, 40, endpoint=False)
for h_ in (0.012, 0.016, 0.020, 0.024): cord("herbs", o + d * h_ + (x_ * np.cos(e)[:, None] + n_ * np.sin(e)[:, None]) * 0.0088, x_ * np.cos(e)[:, None] + n_ * np.sin(e)[:, None], 0.0021, "linen", closed=True)
# --- sleeves, linen round the forearms, hands ---
sp, sf = one_skin([(P, F[(P[F][..., 2] > 0.95).all(1)]), (VP, VF)], ([-0.75, -0.30, 0.95], [0.75, 0.25, 1.62])); sX = (lambda d, i: (np.r_[own, vown][i] * (1 / (d + 0.002))[..., None]).sum(1) / (1 / (d + 0.002)).sum(1)[:, None])(*cKDTree(np.r_[P, VP]).query(sp, k=6)); sp = slim(stood(sp, sX), sX); aw = sX[:, ARMS].sum(1); BUST = tree(FV, FT[(FL == 0) | (FL == 2)]); half_x = float(it.get("caps_from", 0.135))
for s, side in ((1, "L"), (-1, "R")):
    o = SHAPE[side]; LEN = o["long"]; past = lambda p: (p - o["e"]) @ o["down"] / LEN; mine = (np.sign(sp[sf][..., 0].mean(1)) == s) & (aw[sf] > 0.45).all(1) & (past(sp)[sf] < 1.02).all(1) & (sp[sf][..., 2] < 1.440).all(1); p, f, X = used(sp, sf[mine], sX); p = eased(p, f, 14, 0.5, inner(p, f)); base = p + normals(p, f) * 0.0045; f = f[(past(base)[f] < 0.950).all(1)]; base, f, X = used(base, f, X); X = np.where(np.isin(np.arange(X.shape[1]), ARMS)[None], X, 0); X /= X.sum(1, keepdims=True)
    q, g = lighter(base, f, 2400); d, i = cKDTree(base).query(q, k=4); w = 1 / (d + 1e-4); piece(f"sleeve{side}", q, g, (X[i] * w[..., None]).sum(1) / w.sum(1)[:, None]); arm_t = tree(base, f); t_ = np.exp(-(past(base) / 0.24) ** 2); wr = 0.0016 * np.sin(past(base) * 52 + 2.6 * np.sin(np.arctan2(base[:, 0] - o["e"][0], base[:, 1] - o["e"][1]) + 0.7)) * t_; fine(f"sleeve{side}", base + normals(base, f) * wr[:, None], f, "slate")
    NT, NP = 60, 72; ts = np.linspace(0.02, 0.940, NT); fwd = norm(np.array([0, -1.0, 0]) - o["down"] * (o["down"] @ [0, -1.0, 0])); out_ = np.cross(o["down"], fwd); out_ = out_ if out_[0] * s > 0 else -out_; ph = np.linspace(-np.pi, np.pi, NP, endpoint=False); Rr = np.zeros((NT, NP)); axis_ = np.array([ring(arm_t, o["e"] + o["down"] * LEN * t_, o["down"], fwd, 24, 0.12, outside=True).mean(0) for t_ in ts]); axis_ = gaussian_filter1d(axis_, 3, axis=0, mode="nearest")
    for i, t_ in enumerate(ts):
        for j, x in enumerate(ph): d = fwd * np.cos(x) + out_ * np.sin(x); h = arm_t.ray_cast(Vector(axis_[i] + d * 0.09), Vector(-d), 0.09)[0]; Rr[i, j] = (np.array(h) - axis_[i]) @ d if h is not None else np.nan
    Rr = np.where(np.isnan(Rr), np.nanmedian(Rr), Rr); Rr = gaussian_filter(Rr, (1.2, 1.2), mode=("nearest", "wrap"))
    def on_arm(t_, x, w=0.0, o=o, axis_=axis_, Rr=Rr, fwd=fwd, out_=out_, LEN=LEN): t_, x, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (t_, x, w)]); i = np.interp(t_, ts, np.arange(NT)); r_ = smooth_at(np.pad(Rr, ((0, 0), (3, 3)), mode="wrap"), [i, (x + np.pi) % (2 * np.pi) / (2 * np.pi) * NP + 3]) + w; c = np.stack([np.interp(t_, ts, axis_[:, k]) for k in range(3)], -1) + o["down"] * (np.maximum(t_ - ts[-1], 0) * LEN)[..., None]; return c + (fwd * np.cos(x)[..., None] + out_ * np.sin(x)[..., None]) * r_[..., None]
    name = f"sleeve{side}"; turns = 9.0; T0, T1 = 0.20, 0.965
    def wound(t_, x): u = (t_ - T0) / (T1 - T0) * turns + s * x / (2 * np.pi) + 0.10 * np.sin(2 * x + t_ * 9) + 0.06 * np.sin(5 * x + t_ * 23); k = u - np.floor(u); return 0.0022 + 0.0035 * soft(t_, 0.86, 0.97) + 0.0016 * (1 - k) ** 0.8 * soft(k, 0.0, 0.05) + 0.00012 * np.sin(u * 40 + 3 * x)   # (each turn lies over the edge of the one before)
    for r_, c_, to in ((13, 20, "light"), (520, 260, "fine")):
        t_, x = np.meshgrid(np.linspace(T0, T1, r_), np.linspace(-np.pi, np.pi, c_, endpoint=False), indexing="ij"); q = on_arm(t_, x, wound(t_, x) if to == "fine" else 0.0034 + 0.0035 * soft(t_, 0.86, 0.97)); q = np.concatenate([on_arm(np.full(c_, T0 + 0.004), x[0], -0.003)[None], q, on_arm(np.full(c_, T1 - 0.004), x[0], -0.003)[None]]); p, g = grid(q); n_ = np.cross(p[g[:, 1]] - p[g[:, 0]], p[g[:, 2]] - p[g[:, 0]]); c = on_arm(np.repeat(np.r_[T0, np.linspace(T0, T1, r_), T1], c_), np.zeros(len(p))) * 0; mid_ = np.stack([q.mean(1)] * c_, 1).reshape(-1, 3); g = facing(p, g, mid_)
        if to == "fine": fine(f"linen{side}", p, g, "linen")
        else: X = np.zeros((len(p), len(BONES))); X[:, at["fore" + side]] = 1; piece(f"linen{side}", p, g, X)
    # Her hand.
    made = hand(P, F, W, names, J, side); R, tr = M["hand" + side]
    for to, which in ((low, "light"), (high, "fine")):
        hp, hf, kind, tint = made[which]; hp = hp @ R.T + tr + shift[side]; ht = (hp - o["e"]) @ o["down"]; c = o["e"] + o["down"] * ht[:, None]; hp = c + (hp - c) * (SLIM["hand"] - SLIM["wrist"] * (1 - soft(ht / LEN, 0.955, 1.14)))[:, None]; hp = o["w"] + (hp - o["w"]) * np.where(ht > LEN, 1.0, 1.0)[:, None]; ok = (ht[hf] > LEN * 0.925).all(1)
        for n_, what in ((0, "skin"), (1, "nail")):
            p_, g_, t_ = used(hp, hf[ok & (kind == n_)], tint)
            if which == "light" and what == "skin": p_, g_ = lighter(p_, g_, 4200); t_ = np.zeros(len(p_))
            add(to, f"hand{side}", p_, g_, what)
            if which == "fine": tints.setdefault(f"hand{side}", []).append(np.repeat(np.clip(np.abs(t_), 0, 1)[:, None], 3, 1))
            else: k = soft(((p_ - o["e"]) @ o["down"]) / LEN, 0.955, 1.03); X = np.zeros((len(p_), len(BONES))); X[:, at["hand" + side]] = k; X[:, at["fore" + side]] = 1 - k; put.setdefault(f"hand{side}", []).append(X)
    # The leather cap on her shoulder: three plates, each over the next, that spring from the strap.
    C0 = np.array([s * (half_x - 0.012), -0.024, 1.428]); el, ph_ = np.radians(np.linspace(-52, 84, 70)), np.radians(np.linspace(-125, 125, 110)); far = np.zeros((70, 110))
    for i, e in enumerate(el):
        for j, x in enumerate(ph_): d = np.array([s * np.cos(e) * np.cos(x), np.cos(e) * np.sin(x), np.sin(e)]); hits = [(np.array(h) - C0) @ d for t in (arm_t, BUST) for h in [t.ray_cast(Vector(C0 + d * 0.16), Vector(-d), 0.16)[0]] if h is not None]; far[i, j] = max(hits) if hits else np.nan
    far = np.where(np.isnan(far), np.nanmedian(far), far); far = np.minimum(far, 0.125); far = gaussian_filter(maximum_filter(np.maximum(far, gaussian_filter(far, 5)), 9), 3.5, mode="nearest")
    def cap(e, x, w): e, x, w = np.broadcast_arrays(*[np.asarray(v, float) for v in (e, x, w)]); r = smooth_at(far, [np.interp(e, el, np.arange(70)), np.interp(x, ph_, np.arange(110))]) + w; return C0 + r[..., None] * np.stack([s * np.cos(e) * np.cos(x), np.cos(e) * np.sin(x), np.sin(e)], -1)
    for k, (e0, e1, x0, x1, w0, w1, pull_) in enumerate(((78, 26, 80, 88, 0.0050, 0.0120, 0.22), (36, -4, 86, 80, 0.0055, 0.0100, 0.50), (6, -34, 78, 60, 0.0045, 0.0080, 0.80))):
        def plate(v, u, w=0.0): v, u = np.broadcast_arrays(np.asarray(v, float), np.asarray(u, float)); bow = 7 * np.cos(u * np.pi / 2) ** 0.8 * v; return cap(np.radians(e0 + (e1 - e0) * v - bow), np.radians(u * np.where(u > 0, 0.93, 1.0) * (x0 + (x1 - x0) * v)), w0 + (w1 - w0) * v ** 1.5 + w)
        def weigh(p): X = np.zeros((len(p), len(BONES))); X[:, at["arm" + side]] = pull_; X[:, at["clav" + side]] = 1 - pull_; return X
        for r_, c_, to in ((5, 13, "light"), (90, 260, "fine")):
            v, u = np.meshgrid(np.linspace(0, 1, r_), np.linspace(-1, 1, c_), indexing="ij"); q = plate(v, u); q = np.concatenate([plate(0.0, u[:1], -0.004), q, plate(0.99, u[:1], -0.0036)]); q = np.concatenate([plate(np.r_[0, np.linspace(0, 1, r_), 0.99][:, None], -0.995, -0.0036), q, plate(np.r_[0, np.linspace(0, 1, r_), 0.99][:, None], 0.995, -0.0036)], 1); p, g = grid(q, False); g = facing(p, g, C0); piece(f"cap{side}", p, g, weigh(p)) if to == "light" else fine(f"cap{side}", p, g, "dusk")
        out_ = lambda q: norm(q - C0); u = np.linspace(-0.985, 0.985, 200); q = plate(np.full(200, 0.985), u, 0.0004); cord(f"cap{side}", q, out_(q), 0.0017, "silver", SILVER); q = along(plate(np.full(200, 0.90), u * 0.97, 0.0004), 0.0028); [cord(f"cap{side}", np.linspace(q[i], q[i + 1], 4), out_(np.linspace(q[i], q[i + 1], 4)), 0.0008, "thread", THREAD, sides=5) for i in range(0, len(q) - 1, 2)]
        pearls(f"cap{side}", plate(np.full(5, 0.52), np.array([-0.86, -0.43, 0, 0.43, 0.86]), 0.0004), 0.0036 if k else 0.0042, SILVER, ROUND_, "silver")
b = shod["shoes"]; bp = raised(b["P"], 1.0); bf = b["F"][(bp[b["F"]][..., 2] < 0.20).all(1)]; q, g = lighter(*used(bp, bf), 1600); piece("boots", q, g, None); fine("boots", *used(bp, bf), "strap")
JO = {**joints, **{J_: J[J_] for J_ in J if J_.startswith(("upperleg01", "lowerleg01", "foot", "toe"))}}
save = {"names": np.array(list(low)), "joints": json.dumps({k: list(map(float, v)) for k, v in JO.items()}), "bones": np.array(BONES), "sizes": json.dumps({"robe": 0.72, "apron": 1.0, "belt": 0.95, "buckle": 1.1, "pouches": 1.0, "vials": 1.2, "herbs": 1.0, "sleeveL": 0.75, "sleeveR": 0.75, "linenL": 1.0, "linenR": 1.0, "handL": 0.70, "handR": 0.70, "capL": 1.0, "capR": 1.0, "boots": 0.25})}
for to, tag in ((low, "low"), (high, "high")):
    for name, parts in to.items():
        n, Ps, Fs, S = 0, [], [], []
        for p, f, stuff in parts: Ps.append(p); Fs.append(f + n); n += len(p); S += [stuff] * len(f)
        save[f"{tag}/{name}/P"], save[f"{tag}/{name}/F"], save[f"{tag}/{name}/S"] = np.concatenate(Ps), np.concatenate(Fs), np.array(S); print(tag, name, n, len(S))
for name in low: save[f"low/{name}/W"] = np.concatenate(put[name])
for name in high: save[f"high/{name}/C"] = np.concatenate(tints[name])
for name, q in UNROLLED.items(): save[f"flat/{name}"] = q
save["far"] = json.dumps({"robe": 0.0055, "apron": 0.0045, "belt": 0.0045, "buckle": 0.004, "pouches": 0.005, "vials": 0.003, "herbs": 0.012, "sleeve": 0.005, "linen": 0.004, "cap": 0.005}); np.savez(out, **save); print("light, all", sum(len(save[f"low/{n}/F"]) for n in low))
