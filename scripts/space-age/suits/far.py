"""Makes the shape for far off of a thing anew, out of the one for near by: python3 far.py <thing.glb> [triangles wanted, as many as it had]. Run it after bake.py.
It gets three small pictures of its own (-far-skin, -far-bumps, -far-rough, as bake.py has them), taken off the near shape, so that nobody sees one shape change into the other. A colour at each point can't do that:
a large panel has points at its edges only, where all is dark, and between points a colour can fall under 0, which is no number to a graphics card, and the glow spreads round it.
Every direction has a length, for the same reason; where one of the near shape has none, it is mended.
Needs node with meshoptimizer 1.x, numpy, scipy, opencv-python-headless and xatlas."""
import json, os, struct, subprocess, sys, tempfile
import cv2, numpy as np, xatlas
from scipy.spatial import cKDTree

target = sys.argv[1]; stem = target[:-4]; raw = open(target, "rb").read(); long = struct.unpack("<I", raw[12:16])[0]; doc = json.loads(raw[20:20 + long]); start = 28 + long; F = np.float64; SKIN, OTHER = 1024, 512
TYPE = {5120: "i1", 5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; WIDE = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}; norm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
def read(n): one = doc["accessors"][n]; w = WIDE[one["type"]]; return np.frombuffer(raw, TYPE[one["componentType"]], one["count"] * w, start + doc["bufferViews"][one["bufferView"]]["byteOffset"]).reshape(-1, w).copy()
near, far = (m["primitives"][0] for m in doc["meshes"]); A = {k: read(n) for k, n in near["attributes"].items()}; index = read(near["indices"]).reshape(-1, 3).astype(np.int64); parts = doc["meshes"][0]["extras"]["parts"]; wanted = int(sys.argv[2]) if len(sys.argv) > 2 else doc["accessors"][far["indices"]]["count"] // 3
at, uv = A["POSITION"].astype(F), A["TEXCOORD_0"] / 65535

def faces(P, I): return np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
bad = np.flatnonzero(np.linalg.norm(A["NORMAL"][:, :3].astype(F), axis=1) < 60)
for p in bad: n = faces(at, index[(index == p).any(1)]).sum(0); n = n / np.linalg.norm(n) if np.linalg.norm(n) > 1e-14 else np.array([0, 1, 0]); A["NORMAL"][p, :3] = np.round(n * 127)
way = norm(A["NORMAL"][:, :3].astype(F))

# A part that stands more than once is made once: its copies have the same places in the picture, one after the other.
once = {}
for name, s0, many in parts:
    own = np.unique(index[s0 // 3:(s0 + many) // 3]); a, b = own[0], own[-1] + 1; u = A["TEXCOORD_0"][a:b]; times = next(k for k in range(min(24, many // 3), 0, -1) if (b - a) % k == 0 and many % (3 * k) == 0 and (u.reshape(k, -1) == u[: (b - a) // k].ravel()).all()); size = (b - a) // times; copies = []
    for k in range(times): o = a + k * size; side = float(np.sign(A["NORMAL"][o, 3]) or 1) * float(np.sign(A["NORMAL"][a, 3]) or 1); copies.append((side, at[o] - at[a] * (side, 1, 1), o)); assert np.abs(at[o:o + size] - (at[a:a + size] * (side, 1, 1) + copies[-1][1])).max() < 1e-4, name
    I = index[s0 // 3:s0 // 3 + many // 3 // times] - a; assert I.min() >= 0 and I.max() < size, name; once[name] = dict(P=at[a:a + size], N=way[a:a + size], uv=uv[a:a + size], I=I, copies=copies, size=size)

with tempfile.TemporaryDirectory() as d:
    json.dump([[n, len(f["copies"])] for n, f in once.items()], open(f"{d}/list.json", "w"))
    for n, f in once.items(): V, back = np.unique(np.round(f["P"] * 1e5).astype(np.int64), axis=0, return_inverse=True); I = back.reshape(-1)[f["I"]]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 2] != I[:, 0])]; f["V"] = V / 1e5; f["V"].astype("<f4").tofile(f"{d}/{n}.pos"); I.astype("<u4").tofile(f"{d}/{n}.idx")
    said = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "far.mjs"), d, str(wanted)], check=True, capture_output=True, text=True).stdout.strip(); low = {n: np.fromfile(f"{d}/{n}.low", "<u4").reshape(-1, 3).astype(np.int64) for n in once}

# One direction for each corner, smooth but not over an edge (as in bake.py); then its picture is laid out.
atlas = xatlas.Atlas(); order = []
for name, I in low.items():
    P = once[name]["V"]; n = faces(P, I); big = np.linalg.norm(n, axis=1); I, n = I[big > 1e-10], n[big > 1e-10]; flat = norm(n); c = I.ravel(); by = np.argsort(c, kind="stable"); cut = np.flatnonzero(np.r_[True, np.diff(c[by]) != 0, True]); corner = np.zeros((len(c), 3))
    if not len(I): continue
    for s, e in zip(cut[:-1], cut[1:]): own = by[s:e]; f = own // 3; corner[own] = (flat[f] @ flat[f].T > np.cos(np.radians(50))) @ n[f]
    corner = norm(corner); _, one, back = np.unique(np.round(np.c_[P[c], corner] * 8192).astype(np.int64), axis=0, return_index=True, return_inverse=True); Q, M = P[c][one], corner[one]; atlas.add_mesh(Q.astype(np.float32), back.reshape(-1, 3).astype(np.uint32), M.astype(np.float32)); order.append((name, Q, M))
charts, pack = xatlas.ChartOptions(), xatlas.PackOptions(); charts.max_iterations = 2; charts.max_cost = 4; pack.resolution = OTHER; pack.padding = 2; pack.bilinear = True; atlas.generate(charts, pack); W, H = atlas.width, atlas.height

# What the near shape shows, dot by dot. (Its pictures lie upside down; each is made smaller first, so that a dot stands for all it covers.)
shown = {k: cv2.resize(cv2.cvtColor(cv2.imread(f"{stem}-{k}.webp"), cv2.COLOR_BGR2RGB)[::-1].astype(np.float32) / 255, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA) for k in ("skin", "bumps", "rough")}
def pick(im, q): h, w = im.shape[:2]; return cv2.remap(im, (q[:, 0] * w - 0.5).astype(np.float32).reshape(-1, 1), (q[:, 1] * h - 0.5).astype(np.float32).reshape(-1, 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).reshape(-1, 3) if len(q) < 32000 else np.concatenate([pick(im, part) for part in np.array_split(q, len(q) // 30000 + 1)])
def frame(p, u, n):
    a, b = p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]; c, d = u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]; s = np.where(c[:, 0] * d[:, 1] - d[:, 0] * c[:, 1] < 0, -1.0, 1.0)[:, None]; along = (a * d[:, 1:2] - b * c[:, 1:2]) * s; up = (b * c[:, 0:1] - a * d[:, 0:1]) * s
    return norm(along - n * (along * n).sum(1, keepdims=True)), norm(up - n * (up * n).sum(1, keepdims=True))
rng = np.random.default_rng(4); SIZE = SKIN * 2; pic = {k: np.zeros((SIZE, SIZE, 3), np.float32) for k in shown}; full = np.zeros((SIZE, SIZE), bool); mesh = []
for k, (name, Q, M) in enumerate(order):
    of, I, u = atlas[k]; I = I.astype(np.int64); P, N, u = Q[of], M[of], u.astype(F); mesh.append((name, P, N, u, I)); f = once[name]; jy, ix, tr, wt = [], [], [], []
    for t, (a, b, c) in enumerate(u[I] * SIZE):
        lo = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, SIZE); area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(area) < 1e-9: continue
        x, y = np.meshgrid(np.arange(lo[0], hi[0]) + 0.5, np.arange(lo[1], hi[1]) + 0.5); s = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area; r = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area; m = (s >= -1e-4) & (r >= -1e-4) & (s + r <= 1.0001); j, i = np.nonzero(m)
        jy.append(j + lo[1]); ix.append(i + lo[0]); tr.append(np.full(len(j), t)); wt.append(np.stack([1 - s[m] - r[m], s[m], r[m]], 1))
    if not jy: continue
    jy, ix, tr, wt = (np.concatenate(a) for a in (jy, ix, tr, wt)); tri = I[tr]; pos = (P[tri] * wt[:, :, None]).sum(1); nor = norm((N[tri] * wt[:, :, None]).sum(1))
    # Places strewn over the near part, about 5 mm from each other; the nearest that looks the same way is what is seen there.
    T = f["I"]; big = np.linalg.norm(faces(f["P"], T), axis=1) / 2; count = int(np.clip(big.sum() / 0.005 ** 2, 4000, 900000)); t = rng.choice(len(T), count, p=big / big.sum()); e = np.sqrt(rng.random(count)); g = rng.random(count); bary = np.stack([1 - e, e * (1 - g), e * g], 1)[:, :, None]
    p, n, q = ((f[key][T[t]] * bary).sum(1) for key in ("P", "N", "uv")); n = norm(n); along, up = frame(f["P"][T[t]], f["uv"][T[t]], n); b = pick(shown["bumps"], q); x, y = b[:, 0] * 2 - 1, b[:, 1] * 2 - 1; n2 = norm(along * x[:, None] + up * y[:, None] + n * np.sqrt(np.maximum(0.02, 1 - x * x - y * y))[:, None])
    _, i = cKDTree(np.c_[p, n * 0.05]).query(np.c_[pos, nor * 0.05], k=4, workers=-1); s, r = pick(shown["skin"], q), pick(shown["rough"], q); seen = norm(n2[i].mean(1)); along, up = frame(P[tri], u[tri], nor); b2 = norm(np.stack([(seen * along).sum(1), (seen * up).sum(1), np.maximum(0.15, (seen * nor).sum(1))], 1))
    pic["skin"][jy, ix] = s[i].mean(1); pic["rough"][jy, ix] = r[i].mean(1); pic["bumps"][jy, ix] = np.stack([b2[:, 0] * 0.5 + 0.5, b2[:, 1] * 0.5 + 0.5, np.median(b[i][:, :, 2], axis=1)], 1); full[jy, ix] = True
# Out over the edge of each scrap, so that no seam shows.
_, lab = cv2.distanceTransformWithLabels((~full).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); to = np.zeros(lab.max() + 1, np.int64); to[lab[full]] = np.flatnonzero(full); src = to[lab].ravel()
for name, im in pic.items(): size = SKIN if name == "skin" else OTHER; im = cv2.resize(im.reshape(-1, 3)[src].reshape(im.shape), (size, size), interpolation=cv2.INTER_AREA); cv2.imwrite(f"{stem}-far-{name}.webp", cv2.cvtColor(np.clip(np.round(im * 255), 0, 255).astype(np.uint8)[::-1], cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 88 if name != "bumps" else 92])

# All of it in one shape. What else a point has (its tints, the bones it hangs on) it takes from the nearest one of the near shape.
rows = {k: [] for k in A}; out, groups, begun, many = [], [], 0, 0
for name, P, N, u, I in mesh:
    s0 = many; f = once[name]; _, i = cKDTree(np.c_[f["P"], f["N"] * 0.02]).query(np.c_[P, N * 0.02])
    for side, off, o in f["copies"]:
        for key in A: rows[key].append((P * (side, 1, 1) + off).astype("<f4") if key == "POSITION" else np.c_[np.round(N * (side, 1, 1) * 127), np.full(len(P), A["NORMAL"][o, 3])].astype("i1") if key == "NORMAL" else np.round(u * 65535).astype("<u2") if key == "TEXCOORD_0" else A[key][o + i])
        out.append((I if side > 0 else I[:, ::-1]).ravel() + begun); begun += len(P); many += I.size
    groups.append([name, s0, many - s0])
light = {k: np.concatenate(a) for k, a in rows.items()}; assert np.linalg.norm(light["NORMAL"][:, :3].astype(F), axis=1).min() > 100
blob, views, accs = b"", [], []
def add(a, like, goal):
    global blob; b = a.tobytes(); views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(b), "target": goal}); one = {"bufferView": len(views) - 1, "componentType": like["componentType"], "count": a.size // WIDE[like["type"]], "type": like["type"]}
    if like.get("normalized"): one["normalized"] = True
    if "min" in like: one.update(min=a.min(0).tolist(), max=a.max(0).tolist())
    accs.append(one); blob += b + b"\0" * (-len(b) % 4); return len(accs) - 1
like = {k: doc["accessors"][n] for k, n in near["attributes"].items()}; tri_ = doc["accessors"][near["indices"]]; put = lambda rows, index: {"attributes": {k: add(rows[k], like[k], 34962) for k in like}, "indices": add(index.astype("<u4").ravel(), tri_, 34963)}
was = doc["accessors"][far["indices"]]["count"] // 3; doc["meshes"][0]["primitives"] = [put(A, index)]; doc["meshes"][1]["primitives"] = [put(light, np.concatenate(out))]; doc["meshes"][1]["extras"]["parts"] = groups; doc.update(bufferViews=views, accessors=accs, buffers=[{"byteLength": len(blob)}])
j = json.dumps(doc, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); open(target, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(blob), 0x004E4942) + blob)
print(os.path.basename(target), f"{len(index)} triangles near, {many // 3} far (was {was}), {begun} points, {said}, page {W}x{H} filled {atlas.utilization:.2f}, {len(bad)} directions mended", flush=True)
