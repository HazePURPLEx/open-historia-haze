"""The half a bust hasn't got: our own body's legs, forearms and hands (body-out.mjs, `rest`), dressed to go with the bust's own clothes.
python under.py <bust.npz: V, T in metres, z up, front -y> <bare.json> <boots.json> <out.npz>      Each piece as light points and faces, and the same with its studs and straps, which bust-bake.py draws on to the light one."""
import bpy, json, sys, numpy as np
from mathutils import Matrix, Quaternion, Vector
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from hand import hand; from shapes import *
bust, bare, boots, out = sys.argv[1:5]
d_ = np.load(bust); BV, BT = d_["V"].astype(float), d_["T"]; bust_tree = tree(BV, BT); her, J, names = person(bare); shod, J2, _ = person(boots); Z = lambda k: J[k]
P, F, W = weld(her["body"]["P"], her["body"]["F"], her["body"]["W"]); has = lambda *w: np.array([any(n.startswith(k) for k in w) for n in names])
WAIST = np.array([0.0, -0.054, 1.184]); SOLE = np.array([0, 0, J["foot.L"][2] - J2["foot.L"][2]])   # (the boots' soles lift the body: the body stands as high as in its boots)
P = P - SOLE; J = {k: v - SOLE for k, v in J.items()}
# Trousers: the legs' own skin, evened out and a little thicker.
legs = W[:, has("lowerarm", "wrist", "finger", "metacarpal")].sum(1) < 0.3
f = F[legs[F].all(1) & (P[F][..., 2].min(1) > 0.34) & (P[F][..., 2].max(1) < 1.23) & (np.abs(P[F][..., 0]).max(1) < 0.24)]; p, f = closed_over(*used(P, f), lambda m: 0.95 < m[2] < 1.15); p = eased(p, f, 14); p = p + normals(p, f) * 0.0045; k = 1 - 0.18 * soft(p[:, 2], 1.09, 1.17); p[:, :2] = WAIST[:2] + (p[:, :2] - WAIST[:2]) * k[:, None]; add(low, "trousers", *lighter(p, f, 3400), "cloth"); add(high, "trousers", p, f, "cloth"); trousers = tree(p, f)
# Boots: ours, with a studded edge at the top and two buckled straps.
b = shod["shoes"]; bp, bf = b["P"].copy(), b["F"]; add(low, "boots", *lighter(bp, bf, 5200), "boot"); add(high, "boots", bp, bf, "boot"); wb, wf = weld(bp, bf); shaft = tree(wb, wf)
for s, side in ((1, "L"), (-1, "R")):
    knee, ankle = J[f"lowerleg01.{side}"], J[f"foot.{side}"]; a = unit(knee - ankle); inside = lambda z: ankle + a * (z - ankle[2]) / a[2]
    for z, wide, tilt in ((0.519, 0.040, 0.0), (0.405, 0.016, 0.10), (0.155, 0.017, -0.30)):
        ax = unit(a + np.array([0, tilt, 0])); r = ring(shaft, inside(z), ax, [0, -1, 0], 40, 0.11, 0.0008, True); N = r - r.mean(0); N -= ax * (N @ ax)[:, None]; strap("boots", r + N / np.linalg.norm(N, axis=1, keepdims=True) * 0.0008, N, wide, 0.0018)
        if z < 0.45:   # (a silver ring with its pin, on the outside of the leg)
            i = 30 if s < 0 else 10; at = r[i]; n = unit(N[i]); u = unit(np.cross(n, ax)); q = []
            for t in np.linspace(0, 2 * np.pi, 24, endpoint=False): m = at + n * 0.0036 + (np.cos(t) * u + np.sin(t) * ax) * wide * 0.72; q.append([m + (np.cos(e) * (np.cos(t) * u + np.sin(t) * ax) + np.sin(e) * n) * 0.0021 for e in np.linspace(0, 2 * np.pi, 8, endpoint=False)])
            q = np.array(q); q = np.concatenate([q, q[:1]]); g, h = grid(q); add(high, "boots", g, h, "metal"); add(low, "boots", *grid(q[::3][:, ::2]), "metal")
# Forearms and hands: ours, turned until they hang on from the sleeves.
tints = {}
for s, side in ((1, "L"), (-1, "R")):
    E0, W0 = J[f"lowerarm01.{side}"], J[f"wrist.{side}"]; elbow = np.array([s * 0.198, 0.018 if s < 0 else 0.002, 1.247]); down = unit([s * 0.10, -0.17, -1]); was = unit(W0 - E0); arm = [n for n in names if n.endswith(f".{side}") and n.startswith(("lowerarm", "wrist", "finger", "metacarpal"))]; on = W[:, [names.index(n) for n in arm]].sum(1)
    A = np.array(Quaternion(Vector(was).rotation_difference(Vector(down))).to_matrix()); thumb = A @ (J[f"finger1-1.{side}"] - W0); thumb -= down * (thumb @ down); want = np.array([-s * 0.10, -1, 0]); want -= down * (want @ down); turn = np.arctan2(np.cross(unit(thumb), unit(want)) @ down, unit(thumb) @ unit(want)); A = np.array(Matrix.Rotation(turn, 3, Vector(down))) @ A
    q = (P - E0) @ A.T + elbow; R = lambda v: (np.asarray(v) - E0) @ A.T + elbow; wrist = R(W0); t = ((q - elbow) @ down) / np.linalg.norm(W0 - E0)
    made = hand(P, F, W, names, J, side)
    for to, which in ((low, "light"), (high, "fine")):
        hp, hf, kind, tint = made[which]; hp = R(hp); ht = (hp - elbow) @ down; c = elbow + down * ht[:, None]; hp = c + (hp - c) * (1 - 0.26 * (1 - soft(ht / 0.2735, 0.955, 1.14)))[:, None]   # (it goes into the cuff)
        ok = (ht[hf] > 0.2735 * 0.86).all(1); parts = [(ok & (kind == n), what) for n, what in ((0, "skin"), (1, "nail"))]
        for on_, what in parts:
            p_, f_, t_ = used(hp, hf[on_], tint)
            if which == "light" and what == "skin": p_, f_ = lighter(p_, f_, 4200); t_ = np.zeros(len(p_))
            add(to, f"hand{side}", p_, f_, what); which == "fine" and tints.setdefault(f"hand{side}", []).append(t_)
    arm_f = F[(on[F] > 0.6).all(1) & (t[F].min(1) > -0.1) & (t[F].max(1) < 1.12)]; ap, af = used(q, arm_f); at_ = tree(eased(ap, af, 4), af); T_ = np.r_[np.linspace(-0.02, 0.98, 16), 0.985]; rows = []
    for x in T_: c = elbow + down * 0.2735 * x; r = ring(at_, c, down, [0, -1, 0], 36); c = r.mean(0); r = c + (r - c) * np.interp(x, [0, 0.10, 0.30], [0.74, 0.86, 1]); n = r - c; n /= np.linalg.norm(n, axis=1, keepdims=True); ang = np.linspace(0, 2 * np.pi, 36, endpoint=False); fold = 0.0011 * np.sin(2 * ang + 26 * x + s) * np.sin(41 * x) * (1 - soft(x, 0.6, 0.75)); rows.append(r + n * (0.0036 + 0.002 * soft(x, 0.05, 0.3) * (1 - soft(x, 0.3, 0.6)) + fold - (0.0035 if x > 0.981 else 0))[:, None])
    rows = np.array(rows); g, h = grid(rows); add(low, f"sleeve{side}", g, h, "cloth"); fine = np.array([[np.interp(y, T_, rows[:, i, k]) for i in range(36) for k in range(3)] for y in np.linspace(T_[0], T_[-1], 60)]).reshape(60, 36, 3); add(high, f"sleeve{side}", *grid(fine), "cloth")
    for x, wide in ((0.945, 0.020), (0.60, 0.014)): c = elbow + down * 0.2735 * x; r = np.array([[np.interp(x, T_, rows[:, i, k]) for k in range(3)] for i in range(36)]); n = r - r.mean(0); n -= down * (n @ down)[:, None]; strap(f"sleeve{side}", r + unit(n[0]) * 0, n, wide, 0.0015)
    line = np.array([[np.interp(x, T_, rows[:, 9 if s < 0 else 27, k]) for k in range(3)] for x in np.linspace(0.12, 0.92, 24)]); n = line - (elbow + down * 0.2735 * np.linspace(0.12, 0.92, 24)[:, None]); n -= down * (n @ down)[:, None]; strap(f"sleeve{side}", line, n, 0.012, 0.0008, closed=False, studs=0.02, stud=0.0024, both=False)
    J[f"elbow{side}"], J[f"hand{side}"], J[f"tip{side}"] = elbow, wrist, wrist + down * 0.14
# The coat goes on below the bust's belt: two skirts that part in front, wider towards the hem, with a pointed edge like the shoulder pieces.
N_, R_ = 108, 20; edge = ring(bust_tree, WAIST, [0, 0, -1], [0, -1, 0], 180); mid = WAIST; ang = np.linspace(0, 2 * np.pi, 180, endpoint=False); rad_ = np.linalg.norm(edge[:, :2] - mid[:2], axis=1); way = np.arctan2(edge[:, 0] - mid[0], -(edge[:, 1] - mid[1])) % (2 * np.pi); o = np.argsort(way)
from scipy.ndimage import gaussian_filter, gaussian_filter1d, maximum_filter, median_filter; rad_ = rad_[o]; way = way[o]; o = np.arange(180); rad_ = gaussian_filter1d(median_filter(rad_, 25, mode='wrap'), 3, mode='wrap'); top = lambda a: np.interp(a % (2 * np.pi), way[o], rad_[o], period=2 * np.pi)
def coat(cols, count):
    R, A, Z, Y = [], [], np.empty(0), []; need = []
    for t in np.linspace(0, 1, count):
        gap = np.radians(3 + 33 * t ** 0.85); a = gap + (2 * np.pi - 2 * gap) * cols; back = 0.5 - 0.5 * np.cos(a); z = 1.190 - t * (0.53 + 0.05 * back); k = (soft(t, -0.25, 1.05) - soft(0, -0.25, 1.05)) / (1 - soft(0, -0.25, 1.05)); wide = np.sqrt(1 / ((np.sin(a) / (0.208 + 0.014 * back)) ** 2 + (np.cos(a) / (0.170 + 0.030 * back)) ** 2)); r = top(a) - 0.0035 * (1 - soft(t, 0.0, 0.04)); r = r + (wide - r) * k
        r = r + 0.0125 * t ** 1.2 * np.sin(11 * a + 0.8 * np.sin(2 * a + 1)) + 0.005 * t * np.sin(19 * a + 2); shift = 0.03 * t * back; row = []
        for x, zz, sh, rr in zip(a, z, shift, r):   # (how far out the legs reach there)
            d = np.array([np.sin(x), -np.cos(x), 0]); c = np.array([mid[0], mid[1] + sh, zz]); h = trousers.ray_cast(Vector(c + d * 0.42), Vector(-d), 0.42)[0]; row.append(max(0.0, (np.array(h) - c) @ d + 0.009 - rr) if h is not None else 0.0)
        R.append(r); A.append(a); Y.append((z, shift)); need.append(row)
    # Leather hangs: it goes out over the widest place, the same on both sides, and falls from there instead of following the body in again.
    need = np.array(need); need = np.maximum(need, need[:, ::-1]); full = np.array(R) + gaussian_filter(maximum_filter(need, (3, 17), mode="nearest"), (2.6, 7), mode="nearest") * soft(np.linspace(0, 1, count), 0.0, 0.12)[:, None]
    r = np.maximum.accumulate(full, 0); r = full + (gaussian_filter(r, (1.6, 3), mode="nearest") - full) * soft(np.linspace(0, 1, count), 0.03, 0.22)[:, None]; 
    r = r + gaussian_filter(np.maximum(0, np.array(R) + need - 0.004 - r), (1.2, 4), mode="nearest") * 1.6; a = np.array(A); return np.stack([mid[0] + r * np.sin(a), mid[1] + np.array([y[1] for y in Y]) - r * np.cos(a), np.array([y[0] for y in Y])], 2)
cols = np.linspace(0, 1, N_ + 1); rows = coat(cols, R_); rows += (gaussian_filter1d(rows, 1.6, axis=1, mode="nearest") - rows) * soft(np.linspace(0, 1, R_), 0.1, 0.6)[:, None, None] * soft(np.minimum(cols, 1 - cols), 0.0, 0.03)[None, :, None]; flat = lambda R: (lambda g, h: (g, h[:, ::-1]))(*grid(R, False)); add(low, "coat", *flat(rows), "cloth")
# Where the coat lies over them, her trousers keep eight millimetres under it.
over = tree(*flat(rows))
def below(P):
    P = P.copy()
    for i in np.flatnonzero((P[:, 2] < 1.17) & (P[:, 2] > 0.64)):
        t = (1.190 - P[i, 2]) / 0.58; c = np.array([mid[0], mid[1] + 0.03 * t * (P[i, 1] > mid[1]), P[i, 2]]); d = P[i] - c; far = np.linalg.norm(d); h = over.ray_cast(Vector(c), Vector(d / max(far, 1e-6)), 0.5)[3]
        if h is not None and far > h - 0.008: P[i] = c + d / far * (h - 0.008)
    return P
for to in (low, high): to["trousers"] = [(below(P_), F_, s_) for P_, F_, s_ in to["trousers"]]
# What is worked into its leather: panels sewn together, and a band of leaves above the hem, like those on her shoulders and in her hair.
from scipy.ndimage import map_coordinates
n1, n2 = 460, 1400; I, K = np.meshgrid(np.linspace(0, R_ - 1, n1), np.linspace(0, N_, n2), indexing="ij"); fine = np.stack([map_coordinates(rows[..., k], [I, K], order=3, mode="nearest") for k in range(3)], 2); du, dv = np.gradient(fine, axis=1), np.gradient(fine, axis=0); X = np.cumsum(np.linalg.norm(du, axis=2), 1); X -= X[:, n2 // 2][:, None]; Y = np.cumsum(np.linalg.norm(dv, axis=2)[::-1], 0)[::-1]; NN = np.cross(du, dv); NN /= np.linalg.norm(NN, axis=2, keepdims=True); NN *= np.sign((NN * (fine - [0, -0.045, 0]))[..., :2].sum(2, keepdims=True)); deep = np.zeros((n1, n2))
for c in (0.13, 0.30, 0.5, 0.70, 0.87): d = (K / N_ - c) * X[-1, -1] * 2; deep += 0.0011 * np.exp(-((d - 0.0035) / 0.0028) ** 2) - 0.0016 * np.exp(-(d / 0.0013) ** 2)
def leaf(x, y, at, turn, long_, wide): c, s_ = np.cos(turn), np.sin(turn); p, q = ((x - at[0]) * c + (y - at[1]) * s_) / long_, -(x - at[0]) * s_ + (y - at[1]) * c; on = (p > 0) & (p < 1); w = wide * np.sin(np.pi * np.clip(p, 0, 1) ** 0.75) + 1e-6; return np.where(on, np.sqrt(np.clip(1 - (q / w) ** 2, 0, 1)) * 0.0019 - 0.0011 * np.exp(-(q / 0.0009) ** 2) + 0.00035 * np.sin((p * long_ - np.abs(q) * 0.8) / 0.0042 * 2 * np.pi) * (np.abs(q) < w), 0)
wave = 0.092; x = (X + wave * 50) % wave; mid_y = 0.064; stem = lambda x: mid_y + 0.009 * np.sin(2 * np.pi * x / wave); work = 0.0012 * np.exp(-((Y - stem(x)) / 0.0016) ** 2)
for k in range(-1, 2):
    for at, turn, long_, wide in ((0.10, 1.05, 0.026, 0.0075), (0.32, -0.75, 0.034, 0.0090), (0.52, 0.55, 0.026, 0.0070), (0.60, -1.05, 0.026, 0.0075), (0.82, 0.75, 0.034, 0.0090), (1.02, -0.55, 0.026, 0.0070)): o_ = at * wave; work = np.maximum(work, leaf(x, Y, (o_ + k * wave, float(stem(o_))), turn, long_, wide))
band = soft(Y, 0.026, 0.028) * (1 - soft(Y, 0.100, 0.102)); deep = deep * (1 - band) + band * (work - 0.0005) + 0.0010 * np.exp(-((Y - 0.105) / 0.0022) ** 2); fine = fine + NN * deep[..., None]; add(high, "coat", *flat(fine), "cloth")
def off(points): return points - np.c_[np.zeros(len(points)), np.full(len(points), -0.045), points[:, 2]]
hem = np.array([rows[-1, j] + (rows[-2, j] - rows[-1, j]) * 0.45 for j in range(N_ + 1)]); strap("coat", hem, off(hem), 0.019, 0.0014, closed=False, both=False)
for i in (0, -1): line = rows[:, i] + (rows[:, 1 if i == 0 else -2] - rows[:, i]) * 0.75; strap("coat", line, off(line), 0.018, 0.0014, closed=False, both=False)
# A narrow second belt where the bust ends, with one of its silver clasps.
hip = ring(bust_tree, WAIST - [0, 0, 0.0], [0, 0, -1], [0, -1, 0], 96); a_ = np.linspace(0, 2 * np.pi, 96, endpoint=False); hip[:, :2] = mid[:2] + np.stack([np.sin(a_), -np.cos(a_)], 1) * top(a_)[:, None]; hip[:, 2] = 1.181 - 0.010 * (0.5 + 0.5 * np.cos(np.linspace(0, 2 * np.pi, 96, endpoint=False))); n = hip - np.c_[np.zeros(96), np.full(96, WAIST[1]), hip[:, 2]]; n /= np.linalg.norm(n, axis=1, keepdims=True); hip = hip + n * 0.0035
for _ in range(4): hip = (hip * 2 + np.roll(hip, 1, 0) + np.roll(hip, -1, 0)) / 4
strap("belt", hip, n, 0.023, 0.0022); c = hip[0] + n[0] * 0.004
for r0, r1, y in ((0.0, 0.0165, 0.0055), (0.0105, 0.0135, 0.0080), (0.0, 0.0062, 0.0088)):
    x = np.linspace(0, 2 * np.pi, 32, endpoint=False); u, v = np.array([1, 0, 0]), np.array([0, 0, 1]); rr = [(r1, -0.004), (r1, y - 0.0016), (r1 - 0.0016, y), (r0 + 0.0016 if r0 else 0.0004, y), (r0 if r0 else 0.0002, y - (0.0016 if r0 else 0))]; q = np.array([[c + (np.cos(a) * u + np.sin(a) * v) * R + np.array([0, -1, 0]) * h for a in x] for R, h in rr]); g, h = grid(q); add(high, "belt", g, h, "metal")
    if r1 > 0.016: add(low, "belt", *grid(q[:, ::2]), "metal")
save = {"names": np.array(list(low)), "joints": json.dumps({k: list(map(float, v)) for k, v in J.items()})}
for to, tag in ((low, "low"), (high, "high")):
    for name, parts in to.items():
        base, Ps, Fs, S = 0, [], [], []
        for p, f, stuff in parts: Ps.append(p); Fs.append(f + base); base += len(p); S += [stuff] * len(f)
        save[f"{tag}/{name}/P"], save[f"{tag}/{name}/F"], save[f"{tag}/{name}/S"] = np.concatenate(Ps), np.concatenate(Fs), np.array(S)
        print(tag, name, base, len(S))
save |= {f"high/{n}/C": np.concatenate(t) for n, t in tints.items()}   # (where a hand is redder or lighter)
np.savez(out, **save)
