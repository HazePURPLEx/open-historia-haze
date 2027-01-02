"""Makes fine shapes light and paints them: python3 bake.py <what the thing is made round: him.json, or -> <folder of its shapes> <out.glb> [size of the pictures, 2048] [the thing: suit.py, or a file like ../vehicles/runabout.py]
The thing says: PARTS, MANY, HIDES, `painter` (look and coat), and if it has them COPIES (where a part stands more than once: [side, x, y, z]), `aside(part)` (what throws no shade on it), SOFT, and for what hangs on bones B and `hangs`.
Out comes one shape with everything on it, which bones it hangs on, and three pictures beside it: -skin (colour), -bumps (which way it faces in red and green; in blue where dust lies, up to 0.45, and what glows, from 0.55), -rough (shade, how dull, how much metal).
Then run far.py on it: the shape for far off made here has colours at its points only and is not drawn; far.py makes the one that is.
Needs node with meshoptimizer, numpy, scipy, scikit-image, opencv-python-headless, xatlas, trimesh and embreex."""
import importlib, json, os, struct, subprocess, sys, tempfile, time
import cv2, trimesh, xatlas
from trimesh.ray.ray_pyembree import RayMeshIntersector
from field import *

folder, target, SIZE = sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 2048; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
path = os.path.abspath(sys.argv[5]) if len(sys.argv) > 5 else os.path.join(sys.path[0], "suit.py"); sys.path.insert(0, os.path.dirname(path)); thing = importlib.import_module(os.path.basename(path)[:-3]); PARTS, MANY, HIDES, paint = thing.PARTS, thing.MANY, thing.HIDES, thing.painter()
aside, SOFT, COPIES, hangs = getattr(thing, "aside", lambda name: ()), getattr(thing, "SOFT", ()), getattr(thing, "COPIES", {}), getattr(thing, "hangs", None)
begun = time.time(); say = lambda *a: print(*a, f"{time.time() - begun:.0f}s", flush=True); norm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)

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
    fine[name] = dict(V=V, T=T, N=N, edge=spread(V, T, edge, 3), pair=bool(z["pair"]), at=COPIES.get(name, [(1, 0, 0, 0), (-1, 0, 0, 0)] if z["pair"] else [(1, 0, 0, 0)]))
low = lighter({n: (f["V"], f["T"]) for n, f in fine.items()}, {n: m for n, (m, _) in MANY.items()}); say("light", sum(len(i) for _, i in low.values()), "triangles of", sum(len(f["T"]) for f in fine.values()))

# What lies inside something else is never seen: left out.
def inside(name, q):
    f, lo, hi, _, pair = PARTS[name]; lo, hi = np.array(lo), np.array(hi); r = q.copy()
    if pair: r[:, 0] = np.abs(r[:, 0])
    m = ((r > lo) & (r < hi)).all(1); d = np.ones(len(q), F)
    if m.any(): d[m] = f(r[m])
    return d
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
sky = lambda without: (lambda all_: (lambda off: RayMeshIntersector(trimesh.Trimesh(np.concatenate([a for a, _ in all_]), np.concatenate([b + o for (_, b), o in zip(all_, off)]), process=False)))(np.cumsum([0] + [len(a) for a, _ in all_])))([(f["V"] * (v(s, 1, 1)) + v(*to), f["T"] if s > 0 else f["T"][:, ::-1]) for n, f in fine.items() if n not in without for s, *to in f["at"]]); skies = {}
def under(name): skies.setdefault(tuple(aside(name)), None); skies[tuple(aside(name))] = skies[tuple(aside(name))] or sky(aside(name)); return skies[tuple(aside(name))]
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
    some = rng.permutation(len(pos))[: max(1500, len(pos) // 14)]; ao = shaded(where[some] + v(*f["at"][0][1:]), n[some], under(name)); at6 = np.c_[where, n * 0.03]; far, i = cKDTree(at6[some]).query(at6, k=8, workers=-1); far = 1 / (far + 1e-4); ao = (ao[i] * far).sum(1) / far.sum(1)
    ao = np.maximum(ao, 0.5) if name in SOFT else ao; look = paint.look(name, where, n.astype(F), edge, ao); EPS = F(0.0007); along, up = frame(P[tri], uv[tri], nor)
    if look.get("high") is not None: h0 = look["high"](where); du = (look["high"](where + (along * EPS).astype(F)) - h0) / EPS; dv = (look["high"](where + (up * EPS).astype(F)) - h0) / EPS; n = norm(n - along * np.clip(du, -1.2, 1.2)[:, None] - up * np.clip(dv, -1.2, 1.2)[:, None])
    who[jy, ix] = k; pic["skin"][jy, ix] = look["colour"]; pic["rough"][jy, ix] = np.stack([ao, look["rough"], look["metal"]], 1); b = np.stack([(n * along).sum(1), (n * up).sum(1), np.maximum(0.05, (n * nor).sum(1))], 1); b = norm(b); pic["bumps"][jy, ix] = np.stack([b[:, 0] * 0.5 + 0.5, b[:, 1] * 0.5 + 0.5, np.where(look["glow"] > 0, 0.55 + 0.45 * look["glow"], 0.45 * look["dust"])], 1)
say("painted")
# Out over the edge of each scrap, so that no seam shows.
bare = who < 0; _, lab = cv2.distanceTransformWithLabels(bare.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); at = np.zeros(lab.max() + 1, np.int64); at[lab[~bare]] = np.flatnonzero(~bare); src = at[lab]
stem = target[:-4]
for name, im in pic.items(): im = im.reshape(-1, im.shape[2])[src.ravel()].reshape(im.shape); im = np.clip(np.round(im * 255), 0, 255).astype(np.uint8)[::-1]; cv2.imwrite(f"{stem}-{name}.webp", cv2.cvtColor(im, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 90 if name != "bumps" else 93])

# All of it in one shape; which bones each part hangs on, if it hangs on any.
other = np.array([] if not hangs else [thing.BONE[b[:-2] + ".R"] if b.endswith(".L") else thing.BONE[b[:-2] + ".L"] if b.endswith(".R") else k for k, b in enumerate(thing.B.bones)])
def whole(pieces):
    """Every part where it stands, as one shape: `pieces` [(name, points, directions, uv or colours, triangles)]."""
    rows = {k: [] for k in ("P", "N", "UV", "J", "W", "C")}; index, start, groups, many = [], 0, [], 0
    for name, P, N, uv, I in pieces:
        full = hangs(name, P) if hangs else np.eye(1, 4, dtype=F).repeat(len(P), 0); top = np.argsort(-full, 1)[:, :4]; w = np.take_along_axis(full, top, 1); w /= w.sum(1, keepdims=True); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); s0 = many
        for s, *to in fine[name]["at"]:
            rows["P"].append(P * v(s, 1, 1) + v(*to)); rows["N"].append(np.r_["1", np.round(N * v(s, 1, 1) * 127), np.full((len(P), 1), s)].astype(np.int8)); rows["UV"].append(uv); rows["J"].append((top if s > 0 or not hangs else other[top]).astype(np.uint8)); rows["W"].append(w8.astype(np.uint8)); rows["C"].append(np.full((len(P), 4), paint.coat(name), np.uint8)); index.append((I if s > 0 else I[:, ::-1]).ravel() + start); start += len(P); many += I.size
        groups.append([name, s0, many - s0])
    return {k: np.concatenate(a) for k, a in rows.items()}, np.concatenate(index).astype(np.uint32), groups
near_ = whole([(n, P, N, np.round(uv * 65535).astype(np.uint16), I) for n, P, N, uv, I in mesh])
# For far off: a tenth of the triangles, and a colour at each point in place of the pictures (its fourth number is the dust).
plain = lighter({n: (f["V"], f["T"]) for n, f in fine.items() if n in {m[0] for m in mesh}}, {n: max(12, int(m * getattr(thing, "FAR", 0.11))) for n, (m, _) in MANY.items()}); afar = []
for name, (P, I) in plain.items():
    f = fine[name]; _, i = cKDTree(f["V"]).query(P, workers=-1); N = f["N"][i]; ao = shaded(P + v(*f["at"][0][1:]), N, under(name)); ao = np.maximum(ao, 0.5) if name in SOFT else ao; J = np.asarray(I).reshape(-1, 3)
    # (Its points lie on the edges, where all is worn and dark: a point's colour is what lies round it, from a few dozen places on each of its triangles.)
    e = rng.dirichlet((1, 1, 1), (len(J), 32)).astype(F); on = np.einsum("tkc,tcd->tkd", e, P[J]).reshape(-1, 3); _, i = cKDTree(f["V"]).query(on, workers=-1); shade = np.einsum("tkc,tc->tk", e, ao[J]).reshape(-1); look = paint.look(name, on.astype(F), f["N"][i], f["edge"][i], shade); big = np.repeat(np.linalg.norm(np.cross(P[J[:, 1]] - P[J[:, 0]], P[J[:, 2]] - P[J[:, 0]]), axis=1) + 1e-9, 32)
    full = np.c_[np.clip(look["colour"] * (0.72 + 0.28 * shade)[:, None], 0, 1), look["dust"]]; c = np.zeros((len(P), 4)); much = np.zeros(len(P)); at_ = np.repeat(J, 32, axis=0); by = e.reshape(-1, 3) ** 2 * big[:, None]
    for k in range(3): np.add.at(much, at_[:, k], by[:, k]); np.add.at(c, at_[:, k], full * by[:, k, None])
    c /= np.maximum(much, 1e-12)[:, None]; afar.append((name, P, N, np.round(c * 255).astype(np.uint8), I))
afar = whole(afar); say("points", len(near_[0]["P"]), "triangles", len(near_[1]) // 3, "far", len(afar[1]) // 3, "drawn")
# What stands on the ground darkens it: how much of the sky each place under it and round it has left, as a picture seen from above (-under), and where that lies (x and z of two corners).
under_ = None
if getattr(thing, "STANDS", False):
    P = near_[0]["P"]; lo, hi = P.min(0)[[0, 2]] - 0.8, P.max(0)[[0, 2]] + 0.8; many = np.round((hi - lo) / 0.03).astype(int); gx, gz = np.meshgrid(lo[0] + (np.arange(many[0]) + 0.5) / many[0] * (hi[0] - lo[0]), lo[1] + (np.arange(many[1]) + 0.5) / many[1] * (hi[1] - lo[1])); q = np.stack([gx.ravel(), np.full(gx.size, 0.004), gz.ravel()], 1).astype(F)
    left = shaded(q, np.tile(v(0, 1, 0), (len(q), 1)), sky(())).reshape(gx.shape).astype(F); left = cv2.GaussianBlur(left, (0, 0), 1.6); out = np.minimum(np.minimum(gx - lo[0], hi[0] - gx), np.minimum(gz - lo[1], hi[1] - gz)); shade_ = np.clip(1 - left, 0, 1) * step(0, 0.7, out); cv2.imwrite(f"{stem}-under.webp", np.round(255 * shade_).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); under_ = [round(float(c), 3) for c in (*lo, *hi)]
blob, views, accs = b"", [], []
def add(a, comp, kind, goal, **more):
    global blob; raw = a.tobytes(); views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(raw), "target": goal}); accs.append({"bufferView": len(views) - 1, "componentType": comp, "count": len(a), "type": kind, **more}); blob += raw + b"\0" * (-len(raw) % 4); return len(accs) - 1
def one(rows, index, groups, far):
    P = rows["P"].astype(F); look = {"_LOOK": add(rows["UV"], 5121, "VEC4", 34962, normalized=True)} if far else {"TEXCOORD_0": add(rows["UV"], 5123, "VEC2", 34962, normalized=True)}
    attr = {"POSITION": add(P, 5126, "VEC3", 34962, min=P.min(0).tolist(), max=P.max(0).tolist()), "NORMAL": add(rows["N"], 5120, "VEC4", 34962, normalized=True), **look, **({"JOINTS_0": add(rows["J"], 5121, "VEC4", 34962), "WEIGHTS_0": add(rows["W"], 5121, "VEC4", 34962, normalized=True)} if hangs else {}), "_COAT": add(rows["C"], 5121, "VEC4", 34962, normalized=True)}
    return {"primitives": [{"attributes": attr, "indices": add(index, 5125, "SCALAR", 34963)}], "extras": {"parts": groups, **({"under": under_} if under_ else {}), **({"bones": thing.B.bones, "joints": {b: [round(float(c), 5) for c in j] for b, j in thing.B.J6.items()}} if hangs else {})}}
called = os.path.basename(target)[:-4]; doc = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0, 1]}], "nodes": [{"mesh": 0, "name": called}, {"mesh": 1, "name": f"{called}-far"}], "meshes": [one(*near_, False), one(*afar, True)], "bufferViews": views, "accessors": accs}; doc["buffers"] = [{"byteLength": len(blob)}]
j = json.dumps(doc, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); open(target, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(blob), 0x004E4942) + blob); say("written", target)
