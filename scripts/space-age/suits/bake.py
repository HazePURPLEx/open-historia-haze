"""Makes the fine shapes of suit.py light and paints them: python3 bake.py <him.json> <folder of suit.py> <out.glb> [size of the pictures, 2048]
Out comes one shape with everything on it, which bones it hangs on, and three pictures beside it: -skin (colour), -bumps (which way it faces in red and green; in blue where dust lies, up to 0.45, and what glows, from 0.55), -rough (shade, how dull, how much metal).
Needs node with meshoptimizer, numpy, scipy, scikit-image, opencv-python-headless, xatlas, trimesh and embreex."""
import json, os, struct, subprocess, sys, tempfile, time
import cv2, trimesh, xatlas
from trimesh.ray.ray_pyembree import RayMeshIntersector
from suit import *
import paint

folder, target, SIZE = sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 2048
begun = time.time(); say = lambda *a: print(*a, f"{time.time() - begun:.0f}s", flush=True); norm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
# How many triangles each may have, and how fine its picture is beside the others.
MANY = {"cloth": (4200, 0.80), "elbow": (900, 0.8), "knee-ribs": (1100, 0.8), "ankle-ribs": (420, 0.7), "shoulder-ribs": (620, 0.7), "waist-ribs": (1300, 0.7), "chest": (2800, 1.0), "neck-ring": (1500, 0.8), "arm-ring": (420, 0.8), "waist-ring": (900, 0.7), "harness-straps": (520, 1.0), "loops": (160, 0.7), "chest-box": (1300, 1.6), "hose": (900, 0.7), "pack": (1500, 0.85), "tank": (600, 0.8), "pack-top": (620, 0.8), "mast": (60, 0.4), "helmet": (2500, 1.05), "helmet-rim": (1000, 0.9), "shade": (800, 0.7), "helmet-sides": (800, 1.2), "shoulder": (900, 1.0), "arm-band": (300, 1.0), "forearm": (800, 1.1), "wrist-ring": (420, 0.8), "arm-screen": (420, 1.5), "glove": (2600, 1.1), "belt": (420, 0.8), "belt-things": (1000, 0.9), "thigh": (560, 1.0), "thigh-straps": (620, 0.8), "knee": (640, 1.0), "shin": (560, 1.0), "shin-straps": (320, 0.8), "boot": (900, 0.8), "boot-plates": (1000, 0.9), "sole": (900, 0.7)}

def around(V, T):
    c = V[T]; n = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], n)
    return norm(N)
def spread(V, T, x, times):
    """A value at points, evened out over the shape."""
    e = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; many = np.bincount(e.ravel(), minlength=len(V)).astype(F); x = x.astype(F)
    for _ in range(times):
        o = np.zeros_like(x)
        for a, b in ((0, 1), (1, 0)): np.add.at(o, e[:, a], x[e[:, b]])
        x = 0.4 * x + 0.6 * (o.T / np.maximum(many, 1)).T
    return x
def lighter(shapes, most):
    """As few triangles as asked (lighter.mjs), and no holes: { name: (V, T) }."""
    with tempfile.TemporaryDirectory() as d:
        json.dump([[n, most[n]] for n in shapes], open(f"{d}/list.json", "w"))
        for n, (V, T) in shapes.items(): V.astype("<f4").tofile(f"{d}/{n}.pos"); T.astype("<u4").tofile(f"{d}/{n}.idx")
        subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "lighter.mjs"), d], check=True); out = {}
        for n, (V, _) in shapes.items(): I = np.fromfile(f"{d}/{n}.low", "<u4").reshape(-1, 3).astype(np.int64); of, I = np.unique(I, return_inverse=True); out[n] = (V[of].astype(F), I.reshape(-1, 3))
    return out
fine, low = {}, {}
for name in MANY:
    z = np.load(f"{folder}/{name}.npz"); V, T = z["V"], z["T"]; N = around(V, T); e = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; many = np.bincount(e.ravel(), minlength=len(V)).astype(F); L = np.zeros_like(V)
    for a, b in ((0, 1), (1, 0)): np.add.at(L, e[:, a], V[e[:, b]] - V[e[:, a]])
    edge = -(L / np.maximum(many, 1)[:, None] * N).sum(1) / PARTS[name][3] ** 2 * 0.004 # (over 0 on an edge, under 0 in a groove)
    fine[name] = dict(V=V, T=T, N=N, edge=spread(V, T, edge, 3), pair=bool(z["pair"]))
low = lighter({n: (f["V"], f["T"]) for n, f in fine.items()}, {n: m for n, (m, _) in MANY.items()}); say("light", sum(len(i) for _, i in low.values()), "triangles of", sum(len(f["T"]) for f in fine.values()))

# What lies inside something else is never seen: left out.
def inside(name, q):
    f, lo, hi, _, pair = PARTS[name]; lo, hi = np.array(lo), np.array(hi); r = q.copy()
    if pair: r[:, X] = np.abs(r[:, X])
    m = ((r > lo) & (r < hi)).all(1); d = np.ones(len(q), F)
    if m.any(): d[m] = f(r[m])
    return d
HIDES = {"cloth": ("chest", "belt", "forearm", "arm-band", "wrist-ring", "elbow", "shoulder-ribs", "waist-ribs", "boot", "knee-ribs", "ankle-ribs"), "chest": ("pack",), "knee-ribs": ("knee",), "boot": ("sole", "boot-plates"), "shin-straps": ("shin",), "thigh-straps": ("thigh",), "helmet": ("helmet-rim",), "glove": ("wrist-ring",), "harness-straps": ("pack", "chest"), "belt": ("belt-things",), "ankle-ribs": ("boot",), "pack": ("chest",), "tank": ("pack",), "waist-ribs": ("belt",), "arm-ring": ("chest",), "shoulder-ribs": ("chest",)}
for name, over in HIDES.items():
    P, I = low[name]; hid = np.zeros(len(P), bool)
    for one in over: hid |= inside(one, P) < -0.0025
    low[name] = (P, I[~hid[I].all(1)])
say("what is seen", sum(len(i) for _, i in low.values()))

# The light shape: one direction for each corner, smooth but not over an edge; then its picture is laid out.
atlas = xatlas.Atlas(); order = []
for name, (P, I) in low.items():
    c = P[I]; n = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); size = np.linalg.norm(n, axis=1); I, n = I[size > 1e-13], n[size > 1e-13]; flat = norm(n); at = I.ravel(); by = np.argsort(at, kind="stable"); cut = np.flatnonzero(np.r_[True, np.diff(at[by]) != 0, True]); corner = np.zeros((len(at), 3)); bend = np.cos(np.radians(50))
    for s, e in zip(cut[:-1], cut[1:]): own = by[s:e]; f = own // 3; corner[own] = (flat[f] @ flat[f].T > bend) @ n[f]
    corner = norm(corner); _, one, back = np.unique(np.round(np.c_[P[at], corner] * 8192).astype(np.int64), axis=0, return_index=True, return_inverse=True); Q, M, I2 = P[at][one].astype(F), corner[one].astype(F), back.reshape(-1, 3)
    atlas.add_mesh(Q * F(MANY[name][1]), I2.astype(np.uint32), M); order.append((name, Q, M))
charts, pack_ = xatlas.ChartOptions(), xatlas.PackOptions(); charts.max_iterations = 2; charts.normal_deviation_weight = 1.0; pack_.resolution = SIZE; pack_.padding = 4; pack_.bilinear = True; pack_.bruteForce = False; atlas.generate(charts, pack_); say("laid out: scraps", atlas.chart_count, "pages", atlas.atlas_count, "filled", round(atlas.utilization, 2))
assert atlas.atlas_count == 1

near = {n: RayMeshIntersector(trimesh.Trimesh(f["V"], f["T"], process=False)) for n, f in fine.items()}
# Shade: how much of the sky a place sees, with all parts and both sides standing there.
sky = lambda without: (lambda all_: (lambda off: RayMeshIntersector(trimesh.Trimesh(np.concatenate([a for a, _ in all_]), np.concatenate([b + o for (_, b), o in zip(all_, off)]), process=False)))(np.cumsum([0] + [len(a) for a, _ in all_])))([(f["V"] * (v(s, 1, 1)), f["T"] if s > 0 else f["T"][:, ::-1]) for n, f in fine.items() if n not in without for s in ((1, -1) if f["pair"] else (1,))])
CAP = ("shoulder", "arm-band"); LEGS = ("thigh", "shin", "thigh-straps", "shin-straps"); world, open_, bare_ = sky(()), sky(CAP), sky(CAP + LEGS) # (a cap slides off what it covers as soon as the arm hangs, and not every role has plates on the legs: no shade from those)
SOFT = ("cloth", "shoulder-ribs", "elbow", "knee-ribs", "waist-ribs", "ankle-ribs") # (what moves out of the shade when he bends)
rng = np.random.default_rng(4); golden = np.arange(40) + 0.5; phi, cz = golden * 2.39996, np.sqrt(1 - golden / 40); DIRS = np.stack([np.cos(phi) * np.sqrt(1 - cz ** 2), np.sin(phi) * np.sqrt(1 - cz ** 2), cz], 1)
def shaded(p, n, world):
    a = norm(np.cross(n, np.where(np.abs(n[:, :1]) > 0.8, v(0, 1, 0), v(1, 0, 0)))); b = np.cross(n, a); turn = rng.uniform(0, 6.283, len(p)); seen = np.zeros(len(p), F)
    for d in DIRS:
        x, y = d[0] * np.cos(turn) - d[1] * np.sin(turn), d[0] * np.sin(turn) + d[1] * np.cos(turn); way = a * x[:, None] + b * y[:, None] + n * d[2]; hit = world.intersects_any(p + n * 0.0015, way); seen += ~hit
    return seen / len(DIRS)

who = np.full((SIZE, SIZE), -1, np.int32); pic = {k: np.zeros((SIZE, SIZE, c), F) for k, c in (("skin", 3), ("bumps", 3), ("rough", 3))}; pic["bumps"][:] = (0.5, 0.5, 0); mesh = []
def frame(p, uv, n):
    a, b = p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]; c, d = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]; det = c[:, 0] * d[:, 1] - d[:, 0] * c[:, 1]; s = np.where(det < 0, -1.0, 1.0)[:, None]; along = (a * d[:, 1:2] - b * c[:, 1:2]) * s; up = (b * c[:, 0:1] - a * d[:, 0:1]) * s
    return norm(along - n * (along * n).sum(1, keepdims=True)), norm(up - n * (up * n).sum(1, keepdims=True))
for k, (name, Q, M) in enumerate(order):
    of, I, uv = atlas[k]; I = I.astype(np.int64); P, N = Q[of], M[of]; uv = uv.astype(np.float64); mesh.append((name, P, N, uv, I)); f = fine[name]
    # every dot of its scraps: which triangle, and where on it
    jy, ix, tr, wt = [], [], [], []
    for t, (a, b, c) in enumerate(uv[I] * SIZE):
        lo = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, SIZE); area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(area) < 1e-9: continue
        x, y = np.meshgrid(np.arange(lo[0], hi[0]) + 0.5, np.arange(lo[1], hi[1]) + 0.5); s = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area; r = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area; m = (s >= -1e-4) & (r >= -1e-4) & (s + r <= 1.0001); j, i = np.nonzero(m)
        jy.append(j + lo[1]); ix.append(i + lo[0]); tr.append(np.full(len(j), t)); wt.append(np.stack([1 - s[m] - r[m], s[m], r[m]], 1))
    jy, ix, tr, wt = (np.concatenate(a) for a in (jy, ix, tr, wt)); w = wt[:, :, None]; tri = I[tr]; pos = (P[tri] * w).sum(1); nor = norm((N[tri] * w).sum(1)); found = np.full(len(pos), -1, np.int64); where = pos.copy(); lim = max(0.004, PARTS[name][3] * 2.5)
    for reach in (lim, 0.012, 0.03):
        left = np.flatnonzero(found < 0)
        if not len(left): break
        tris, rays, spots = near[name].intersects_id(pos[left] + nor[left] * reach, -nor[left], multiple_hits=False, return_locations=True); good = np.linalg.norm(spots - pos[left][rays], axis=1) < reach * 1.05; found[left[rays[good]]] = tris[good]; where[left[rays[good]]] = spots[good]
    miss = found < 0
    if miss.any(): _, near_v = cKDTree(f["V"]).query(pos[miss]); first = np.zeros(len(f["V"]), np.int64); first[f["T"].ravel()] = np.repeat(np.arange(len(f["T"])), 3); found[miss] = first[near_v]
    T = f["T"][found]; p0, p1, p2 = (f["V"][T[:, q]] for q in range(3)); e1, e2, q = p1 - p0, p2 - p0, where - p0; d00, d01, d11, d20, d21 = (e1 * e1).sum(1), (e1 * e2).sum(1), (e2 * e2).sum(1), (q * e1).sum(1), (q * e2).sum(1); den = d00 * d11 - d01 * d01; den = np.where(np.abs(den) < 1e-30, 1e-30, den); vv, uu = np.clip((d11 * d20 - d01 * d21) / den, 0, 1), np.clip((d00 * d21 - d01 * d20) / den, 0, 1); bary = np.stack([np.clip(1 - vv - uu, 0, 1), vv, uu], 1)
    n = norm((f["N"][T] * bary[:, :, None]).sum(1)); edge = (f["edge"][T] * bary).sum(1); where = where.astype(F)
    # shade, worked out on some of the dots and evened out over the rest (never from the back of a thin part to its front)
    some = rng.permutation(len(pos))[: max(1500, len(pos) // 14)]; ao = shaded(where[some], n[some], world if name in CAP else bare_ if name in SOFT or name.endswith("-straps") else open_); at6 = np.c_[where, n * 0.03]; far, i = cKDTree(at6[some]).query(at6, k=8, workers=-1); far = 1 / (far + 1e-4); ao = (ao[i] * far).sum(1) / far.sum(1)
    ao = np.maximum(ao, 0.5) if name in SOFT else ao; look = paint.look(name, where, n.astype(F), edge, ao); EPS = F(0.0007); along, up = frame(P[tri], uv[tri], nor)
    if look.get("high") is not None: h0 = look["high"](where); du = (look["high"](where + (along * EPS).astype(F)) - h0) / EPS; dv = (look["high"](where + (up * EPS).astype(F)) - h0) / EPS; n = norm(n - along * np.clip(du, -1.2, 1.2)[:, None] - up * np.clip(dv, -1.2, 1.2)[:, None])
    who[jy, ix] = k; pic["skin"][jy, ix] = look["colour"]; pic["rough"][jy, ix] = np.stack([ao, look["rough"], look["metal"]], 1); b = np.stack([(n * along).sum(1), (n * up).sum(1), np.maximum(0.05, (n * nor).sum(1))], 1); b = norm(b); pic["bumps"][jy, ix] = np.stack([b[:, 0] * 0.5 + 0.5, b[:, 1] * 0.5 + 0.5, np.where(look["glow"] > 0, 0.55 + 0.45 * look["glow"], 0.45 * look["dust"])], 1)
say("painted")
# Out over the edge of each scrap, so that no seam shows.
bare = who < 0; _, lab = cv2.distanceTransformWithLabels(bare.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); at = np.zeros(lab.max() + 1, np.int64); at[lab[~bare]] = np.flatnonzero(~bare); src = at[lab]
stem = target[:-4]
for name, im in pic.items(): im = im.reshape(-1, im.shape[2])[src.ravel()].reshape(im.shape); im = np.clip(np.round(im * 255), 0, 255).astype(np.uint8)[::-1]; cv2.imwrite(f"{stem}-{name}.webp", cv2.cvtColor(im, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 90 if name != "bumps" else 93])

# Which bones each part hangs on.
BONE = {b: k for k, b in enumerate(B.bones)}
def on_body(p, k=14):
    q = p.copy(); left = q[:, X] < 0; far, i = B.tree.query(q, k=k, workers=-1); w = 1 / (far + 0.004) ** 2; w /= w.sum(1, keepdims=True); full = np.zeros((len(p), len(B.bones)), F); ids = B.used[i]
    for a in range(k):
        for c in range(4): np.add.at(full, (np.arange(len(p)), B.si[ids[:, a], c]), w[:, a] * B.sw[ids[:, a], c])
    return full
def rigid(p, **bones): full = np.zeros((len(p), len(B.bones)), F); [full.__setitem__((slice(None), BONE[k.replace("_", ".")]), w) for k, w in bones.items()]; return full
def between(p, t, a, b): full = np.zeros((len(p), len(B.bones)), F); full[:, BONE[a]] = 1 - t; full[:, BONE[b]] += t; return full
CORE = "spine02"; STIFF = ("chest", "neck-ring", "arm-ring", "waist-ring", "harness-straps", "loops", "chest-box", "hose", "pack", "tank", "pack-top", "mast", "helmet", "helmet-rim", "helmet-sides", "shade")
def hangs(name, p):
    if name in STIFF: return rigid(p, **{CORE: 1})
    if name in ("belt", "belt-things"): return rigid(p, root=1)
    if name == "waist-ribs": return between(p, step(1.03, 1.155, p[:, Y]), "root", CORE)
    if name == "shoulder-ribs": return between(p, step(0.045, 0.125, UP_ARM(p)[0]), CORE, "upperarm02.L")
    if name == "shoulder": return rigid(p, **{CORE: 0.45, "upperarm02_L": 0.55})
    if name == "arm-band": return rigid(p, upperarm02_L=1)
    if name == "elbow": t = step(-0.055, 0.055, (p - E) @ unit(FORE.w + UP_ARM.w)); return between(p, t, "upperarm02.L", "lowerarm01.L")
    if name in ("forearm", "arm-screen"): return rigid(p, lowerarm01_L=0.6, lowerarm02_L=0.4)
    if name == "wrist-ring": return rigid(p, lowerarm02_L=1)
    if name in ("thigh", "thigh-straps"): return rigid(p, upperleg02_L=1)
    if name == "knee-ribs": return between(p, step(-0.07, 0.07, SHIN(p)[0]), "upperleg02.L", "lowerleg01.L")
    if name == "knee": return rigid(p, upperleg02_L=0.5, lowerleg01_L=0.5)
    if name in ("shin", "shin-straps"): return rigid(p, lowerleg01_L=0.5, lowerleg02_L=0.5)
    if name in ("boot", "boot-plates", "sole"): q = p.copy(); q[:, Y] = np.maximum(q[:, Y], 0.035); t = step(0.120, 0.160, q[:, Z]); foot_ = between(q, t, "foot.L", "toe.L"); up = step(0.10, 0.17, q[:, Y])[:, None]; return foot_ * (1 - up) + rigid(q, lowerleg02_L=1) * up
    full = on_body(p)
    if name == "cloth":
        arm = p[:, X] > np.where(p[:, Y] > 0.98, 0.215, 0.32); full[arm] = 0; ta = UP_ARM(p)[0]; tf = FORE(p)[0]; a = between(p, step(0.02, 0.12, ta), CORE, "upperarm02.L"); a = a * (1 - step(-0.05, 0.05, tf))[:, None] + between(p, step(0.05, 0.2, tf), "lowerarm01.L", "lowerarm02.L") * step(-0.05, 0.05, tf)[:, None]; full[arm] = a[arm]
        leg = ~arm & (p[:, Y] < 0.60); ts = SHIN(p)[0]; full[leg] = between(p, step(-0.07, 0.07, ts), "upperleg02.L", "lowerleg01.L")[leg]; mid = np.isin(np.arange(len(B.bones)), [k for b, k in BONE.items() if b.endswith(".R")]); full = np.where(mid & (p[:, X:X + 1] > 0.02), 0, full)
    return full
rows = {k: [] for k in ("P", "N", "UV", "J", "W", "C")}; index, start, groups = [], 0, []; other = np.array([BONE[b[:-2] + ".R"] if b.endswith(".L") else BONE[b[:-2] + ".L"] if b.endswith(".R") else k for k, b in enumerate(B.bones)])
for name, P, N, uv, I in mesh:
    full = hangs(name, P); top = np.argsort(-full, 1)[:, :4]; w = np.take_along_axis(full, top, 1); w /= w.sum(1, keepdims=True); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); s0 = sum(len(i) for i in index)
    for s in ((1, -1) if fine[name]["pair"] else (1,)):
        rows["P"].append(P * v(s, 1, 1)); rows["N"].append(np.r_["1", np.round(N * v(s, 1, 1) * 127), np.full((len(P), 1), s)].astype(np.int8)); rows["UV"].append(np.round(uv * 65535).astype(np.uint16)); rows["J"].append((top if s > 0 else other[top]).astype(np.uint8)); rows["W"].append(w8.astype(np.uint8)); rows["C"].append(np.full((len(P), 4), paint.coat(name), np.uint8)); index.append((I if s > 0 else I[:, ::-1]).ravel() + start); start += len(P)
    groups.append([name, s0, sum(len(i) for i in index) - s0])
rows = {k: np.concatenate(a) for k, a in rows.items()}; index = np.concatenate(index).astype(np.uint32); say("points", start, "triangles", len(index) // 3, "drawn")
blob, views, accs = b"", [], []
def add(a, comp, kind, goal, **more):
    global blob; raw = a.tobytes(); views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(raw), "target": goal}); accs.append({"bufferView": len(views) - 1, "componentType": comp, "count": len(a), "type": kind, **more}); blob += raw + b"\0" * (-len(raw) % 4); return len(accs) - 1
P = rows["P"].astype(F); uv2 = np.zeros((len(P), 2), np.uint16); uv2[:] = rows["UV"]
attr = {"POSITION": add(P, 5126, "VEC3", 34962, min=P.min(0).tolist(), max=P.max(0).tolist()), "NORMAL": add(rows["N"][:, :4], 5120, "VEC4", 34962, normalized=True), "TEXCOORD_0": add(uv2, 5123, "VEC2", 34962, normalized=True), "JOINTS_0": add(rows["J"], 5121, "VEC4", 34962), "WEIGHTS_0": add(rows["W"], 5121, "VEC4", 34962, normalized=True), "_COAT": add(rows["C"], 5121, "VEC4", 34962, normalized=True)}
doc = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": "suit"}], "meshes": [{"primitives": [{"attributes": attr, "indices": add(index, 5125, "SCALAR", 34963)}], "extras": {"bones": B.bones, "parts": groups, "joints": {b: [round(float(c), 5) for c in j] for b, j in B.J6.items()}}}], "bufferViews": views, "accessors": accs, "buffers": [{"byteLength": len(blob)}]}
j = json.dumps(doc, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); open(target, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(blob), 0x004E4942) + blob); say("written", target)
