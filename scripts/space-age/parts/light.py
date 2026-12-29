"""Makes one of the owner's finds (a Meshy .glb of hundreds of thousands of triangles, its picture in thousands of scraps) light: python3 light.py <file.glb> <out.glb> <triangles> [size of the pictures, 2048] [a name in PAINTS]
It gets fewer triangles and a picture laid out anew; the shape that is lost with the triangles is kept in the map of bumps. What comes out goes through make.mjs like any other model.
Needs numpy, scipy (cargo), opencv-python-headless, xatlas, embreex, trimesh, and node with meshoptimizer (in node_modules)."""
import json, os, struct, subprocess, sys, tempfile
import cv2, numpy as np, trimesh, xatlas
from trimesh.ray.ray_pyembree import RayMeshIntersector

src, out, most, SIZE = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]) if len(sys.argv) > 4 else 2048
raw = open(src, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; doc = json.loads(raw[20:20 + n]); blob = raw[28 + n:]
def view(k): v = doc["bufferViews"][k]; return blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
def accessor(k):
    a = doc["accessors"][k]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
    return np.frombuffer(view(a["bufferView"]), {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]], a["count"] * w, a.get("byteOffset", 0)).reshape(-1, w)
def picture(slot): return cv2.cvtColor(cv2.imdecode(np.frombuffer(view(doc["images"][doc["textures"][slot["index"]]["source"]]["bufferView"]), np.uint8), cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)
prim = doc["meshes"][0]["primitives"][0]; mat = doc["materials"][0]; pbr = mat["pbrMetallicRoughness"]
P, N, UV = (accessor(prim["attributes"][k]).astype(np.float64) for k in ("POSITION", "NORMAL", "TEXCOORD_0")); I = accessor(prim["indices"]).reshape(-1, 3).astype(np.int64)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)

# --- Repainted, where the owner's find has to fit the people it goes to. `plain`: where lettering and badges were, in thousandths of the picture; then where raised letters stand on its two sides (x and y, from and to), which are pressed flat.
WHITE, ORANGE = np.array([222, 226, 229.0]), np.array([228, 84, 20.0])
def robot(im):
    c = im.astype(np.float64); blue = np.clip((c[..., 2] - c[..., 0] - 24) / 50, 0, 1)[..., None]; red = np.clip((c[..., 0] - c[..., 2] - 50) / 50, 0, 1)[..., None]; light = np.minimum(1, c[..., 2:3] / 215)
    return (c * (1 - blue - red) + WHITE * light * blue + ORANGE * red).astype(np.uint8)
PAINTS = {"robot": (robot, WHITE, [[474, 646, 512, 730], [467, 852, 506, 934], [64, 362, 99, 442], [623, 920, 662, 1000], [2, 846, 22, 918], [111, 846, 133, 918], [138, 846, 160, 918], [243, 846, 264, 918], [553, 254, 582, 288], [555, 314, 594, 350], [228, 298, 261, 337], [186, 798, 217, 832], [48, 793, 84, 827]], [[-0.265, 0.03, 0.42, 0.235], [-0.2, 0.295, 0.36, 0.392]])}
# The cargo set, from army green to the white, grey and orange of what people bring along. What lies in the cracks and where hands wore it stays dark. `X`: where each dot is, for each piece has a coat of its own.
GREY, SLATE = np.array([178, 184, 189.0]), np.array([126, 135, 143.0])
def cargo(im, X, three):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    one = np.unique(np.round(V2 * 2e4).astype(np.int64), axis=0, return_inverse=True)[1].reshape(-1); J = one[F2]; bits = connected_components(coo_matrix((np.ones(len(J) * 2), (np.r_[J[:, 0], J[:, 0]], np.r_[J[:, 1], J[:, 2]])), (one.max() + 1,) * 2), directed=False)[1][one]
    mids = np.array([[(V2[bits == k, d].min() + V2[bits == k, d].max()) / 2 for d in (0, 2)] for k in range(bits.max() + 1)]); of = bits[three[:, 0]]; is_ = lambda x, z, far=0.03: np.isin(of, np.flatnonzero(np.linalg.norm(mids - np.array([x, z]), axis=1) < far))
    c = im.astype(np.float64); step = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))[:, None]; low, high = c.min(1), c.max(1); lum = c @ np.array([0.3, 0.6, 0.1]); warm = step(0.38, 0.6, (high - low) / np.maximum(high, 1)) * (c[:, 0] >= high - 1)[:, None] * step(50, 90, high)
    coat = np.tile(WHITE, (len(c), 1)); coat[is_(0.13, 0.758) | is_(-0.667, -0.568, 0.1)] = GREY; coat[is_(0.236, 0.682) & (X[:, 1] < -0.168)] = SLATE; coat[is_(-0.1, -0.7, 0.2) & (X[:, 1] > 0.146) & (X[:, 1] < 0.158)] = [255, 138, 58]
    for (px, pz), share in (((-0.648, -0.769), 0.3), ((0.754, -0.777), 0.24), ((-0.11, -0.123), 0.36), ((0.283, -0.588), 0.2)):
        its = is_(px, pz, 0.02)
        if its.any(): y = X[:, 1]; foot = y[its].min(); coat[its & (y < foot + (y[its].max() - foot) * share)] = SLATE
    coat[is_(-0.593, 0.743, 0.02)] = GREY; painted = coat * (0.74 + 0.26 * step(30, 105, lum)) * (0.92 + 0.08 * step(135, 220, lum)); mix = step(12, 46, lum); return ((c * 0.9 * (1 - mix) + painted * mix) * (1 - warm) + ORANGE * (0.45 + 0.55 * step(30, 120, high)) * warm).clip(0, 255).astype(np.uint8)
PAINTS["cargo"] = (lambda im: im, None, [], [])
paint, coat, plain, letters = PAINTS[sys.argv[5]] if len(sys.argv) > 5 else (lambda im: im, None, [], [])
def wiped(im, hue):
    im = im.copy(); h, w_ = im.shape[:2]
    for x0, y0, x1, y1 in plain: im[y0 * h // 1000:y1 * h // 1000, x0 * w_ // 1000:x1 * w_ // 1000] = hue
    return im

sides = []
for x0, y0, x1, y1 in letters:
    for way in (1, -1):
        in_ = (P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (N[:, 2] * way > 0.3) & (P[:, 2] * way > 0.3); sheet = lambda q: np.c_[q[:, :2], np.ones(len(q))]
        for _ in range(12): lie = np.linalg.lstsq(sheet(P[in_]), P[in_, 2], rcond=None)[0]; off = P[:, 2] - sheet(P) @ lie; in_ = in_ & (np.abs(off) < max(0.006, 2 * np.abs(off[in_]).mean()))
        near = (P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (np.abs(off) < 0.07); print("letters", near.sum(), "points, off by", np.abs(off[near]).max().round(3)); P[near, 2] = sheet(P[near]) @ lie; N[near] = unit(np.array([-lie[0], -lie[1], 1]) * way); sides.append((x0, y0, x1, y1, lie))

# --- Fewer triangles: the points that lie at the same place are one, whatever scrap of the picture they belong to.
key = np.round(P * 2e4).astype(np.int64); _, first, of = np.unique(key, axis=0, return_index=True, return_inverse=True); of = of.reshape(-1)
W = P[first]; J = of[I]; J = J[(J[:, 0] != J[:, 1]) & (J[:, 1] != J[:, 2]) & (J[:, 0] != J[:, 2])]
with tempfile.TemporaryDirectory() as d:
    W.astype("<f4").tofile(f"{d}/a.pos"); J.astype("<u4").tofile(f"{d}/a.idx")
    code = """import fs from "node:fs"; import { MeshoptSimplifier as S } from "meshoptimizer"; await S.ready; const [d, most] = [process.argv[1], Number(process.argv[2])], read = (f, K) => { const b = fs.readFileSync(`${d}/${f}`); return new K(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const at = read("a.pos", Float32Array); let all = read("a.idx", Uint32Array), off = 0; for (const how of [["LockBorder"], [], ["Prune"]]) { if (all.length <= most * 3) break; [all, off] = S.simplify(all, at, 3, most * 3, 0.06, how); console.log(how.join() || "plain", all.length / 3, off.toFixed(4)); } fs.writeFileSync(`${d}/a.low`, Buffer.from(all.buffer, all.byteOffset, all.byteLength));"""
    print(subprocess.run(["node", "--input-type=module", "-e", code, d, str(most)], cwd=os.path.dirname(os.path.abspath(__file__)), check=True, capture_output=True, text=True).stdout)
    L = np.fromfile(f"{d}/a.low", "<u4").reshape(-1, 3).astype(np.int64)

# --- Which way each corner faces: smooth, but not over an edge.
A, B, C = (W[L[:, k]] for k in range(3)); flat = np.cross(B - A, C - A); size = np.linalg.norm(flat, axis=1); L, flat, size = L[size > 1e-14], flat[size > 1e-14], size[size > 1e-14]; face = unit(flat)
order = np.argsort(L.ravel(), kind="stable"); at = L.ravel()[order]; starts = np.flatnonzero(np.r_[True, at[1:] != at[:-1]]); ends = np.r_[starts[1:], len(at)]; corner = np.zeros((len(L) * 3, 3)); COS = np.cos(np.radians(42))
for s, e in zip(starts, ends):
    own = order[s:e]; f = own // 3; near = face[f] @ face[f].T > COS; corner[own] = near @ flat[f]
corner = unit(corner)
pts = np.concatenate([W[L.ravel()], corner], 1); _, one, back = np.unique(np.round(pts * 4096).astype(np.int64), axis=0, return_index=True, return_inverse=True); V, VN, F = pts[one, :3], pts[one, 3:], back.reshape(-1, 3)

# --- A picture laid out anew
atlas = xatlas.Atlas(); atlas.add_mesh(V.astype(np.float32), F.astype(np.uint32), VN.astype(np.float32)); charts, pack = xatlas.ChartOptions(), xatlas.PackOptions(); charts.max_iterations = 2; charts.normal_deviation_weight = 1.2; pack.resolution = SIZE; pack.padding = 4; pack.bilinear = True; atlas.generate(charts, pack)
of_, F2, uv = atlas[0]; F2 = F2.astype(np.int64); V2, N2 = V[of_], unit(VN[of_]); print("scraps", atlas.chart_count, "pages", atlas.atlas_count, "points", len(V2), "triangles", len(F2)); uv = uv.astype(np.float64)

# --- Every dot of it: where it lies on the light shape
who = np.full((SIZE, SIZE), -1, np.int64); weigh = np.zeros((SIZE, SIZE, 3), np.float32)
for t, (a, b, c) in enumerate(uv[F2] * SIZE):
    lo = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, SIZE); area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if abs(area) < 1e-9: continue
    x, y = np.meshgrid(np.arange(lo[0], hi[0]) + 0.5, np.arange(lo[1], hi[1]) + 0.5); s = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area; r = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area; m = (s >= -1e-4) & (r >= -1e-4) & (s + r <= 1.0001)
    if m.any(): j, i = np.nonzero(m); j += lo[1]; i += lo[0]; who[j, i] = t; weigh[j, i] = np.stack([1 - s[m] - r[m], s[m], r[m]], 1)
jy, ix = np.nonzero(who >= 0); t = who[jy, ix]; w = weigh[jy, ix].astype(np.float64)[:, :, None]; tri = F2[t]; X = (V2[tri] * w).sum(1); Y = unit((N2[tri] * w).sum(1)); print("dots", len(X))

# --- What the owner's own shape has there: straight in from a little way out, else straight out.
span = np.linalg.norm(P.max(0) - P.min(0)); hit = RayMeshIntersector(trimesh.Trimesh(P, I, process=False)); found = np.full(len(X), -1, np.int64); where = np.zeros_like(X)
for reach in (0.006, 0.02, 0.05):
    left = np.flatnonzero(found < 0)
    if not len(left): break
    o = X[left] + Y[left] * span * reach; tris, rays, spots = hit.intersects_id(o, -Y[left], multiple_hits=False, return_locations=True); good = np.linalg.norm(spots - X[left][rays], axis=1) < span * reach * 1.05; found[left[rays[good]]] = tris[good]; where[left[rays[good]]] = spots[good]
print("found", (found >= 0).mean()); ok = found >= 0; T = I[found[ok]]; p0, p1, p2 = (P[T[:, k]] for k in range(3)); e1, e2, q = p1 - p0, p2 - p0, where[ok] - p0
d00, d01, d11, d20, d21 = (e1 * e1).sum(1), (e1 * e2).sum(1), (e2 * e2).sum(1), (q * e1).sum(1), (q * e2).sum(1); den = np.where(np.abs(d00 * d11 - d01 * d01) < 1e-30, 1e-30, d00 * d11 - d01 * d01); v, u = np.clip((d11 * d20 - d01 * d21) / den, 0, 1), np.clip((d00 * d21 - d01 * d20) / den, 0, 1)
bary = np.stack([1 - v - u, v, u], 1)[:, :, None]; st = (UV[T] * bary).sum(1); nn = unit((N[T] * bary).sum(1))
def look(im): h, w_ = im.shape[:2]; return np.concatenate([cv2.remap(im, (st[k:k + 30000, 0] * w_ - 0.5).astype(np.float32).reshape(-1, 1), (st[k:k + 30000, 1] * h - 0.5).astype(np.float32).reshape(-1, 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).reshape(-1, 3) for k in range(0, len(st), 30000)])
def frame(p, uvs, normal):
    a, b = p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]; c, d_ = uvs[:, 1] - uvs[:, 0], uvs[:, 2] - uvs[:, 0]; det = c[:, 0] * d_[:, 1] - d_[:, 0] * c[:, 1]; sign = np.where(det < 0, -1.0, 1.0)[:, None]
    along = (a * d_[:, 1:2] - b * c[:, 1:2]) * sign; up = (b * c[:, 0:1] - a * d_[:, 0:1]) * sign; along = unit(along - normal * (along * normal).sum(1, keepdims=True)); up = unit(up - normal * (up * normal).sum(1, keepdims=True)); return along, up
skin, rough = look(wiped(paint(picture(pbr["baseColorTexture"])), coat)), look(picture(pbr["metallicRoughnessTexture"]))
if "normalTexture" in mat: m = look(wiped(picture(mat["normalTexture"]), (128, 128, 255))).astype(np.float64) / 127.5 - 1; along, up = frame(P[T], UV[T], nn); nn = unit(along * m[:, :1] - up * m[:, 1:2] + nn * m[:, 2:]) # (glTF: v runs down the picture, green up it)
along, up = frame(V2[tri[ok]], uv[tri[ok]], Y[ok]); bump = np.stack([(nn * along).sum(1), -(nn * up).sum(1), np.maximum(0.05, (nn * Y[ok]).sum(1))], 1); bump = np.round((unit(bump) + 1) * 127.5)

for x0, y0, x1, y1, lie in sides: q = X[ok]; on = (q[:, 0] > x0) & (q[:, 0] < x1) & (q[:, 1] > y0) & (q[:, 1] < y1) & (np.abs(q[:, 2] - np.c_[q[:, :2], np.ones(len(q))] @ lie) < 0.02); skin[on] = coat; bump[on] = (128, 128, 255); rough[on] = np.median(rough[on], 0)

if sys.argv[5:] == ["cargo"]: skin = cargo(skin, X[ok], tri[ok])
if paint is robot: dark = skin.max(1) < 110; rough[dark, 1] = np.maximum(rough[dark, 1], 200); rough[dark, 2] = np.minimum(rough[dark, 2], 40) # (Its tracks are rubber.)

def lay(values, empty):
    im = np.zeros((SIZE, SIZE, 3), np.uint8); im[:] = empty; has = np.zeros((SIZE, SIZE), np.uint8); im[jy[ok], ix[ok]] = values; has[jy[ok], ix[ok]] = 1
    for _ in range(12):
        grown = cv2.dilate(has, np.ones((3, 3), np.uint8)); new = (grown > 0) & (has == 0); total = cv2.blur(im.astype(np.float32) * has[:, :, None], (3, 3)); many = cv2.blur(has.astype(np.float32), (3, 3)); im[new] = np.clip(total[new] / np.maximum(many[new], 1e-6)[:, None], 0, 255); has = grown
    return cv2.imencode(".png", cv2.cvtColor(im, cv2.COLOR_RGB2BGR))[1].tobytes()
blocks = [F2.astype("<u4").tobytes(), V2.astype("<f4").tobytes(), uv.astype("<f4").tobytes(), N2.astype("<f4").tobytes(), lay(skin, 128), lay(rough, (0, 128, 0)), lay(bump, (128, 128, 255))]
views, body = [], b""
for one_ in blocks: views.append({"buffer": 0, "byteOffset": len(body), "byteLength": len(one_)}); body += one_ + b"\0" * (-len(one_) % 4)
made = {"asset": {"version": "2.0"}, "buffers": [{"byteLength": len(body)}], "bufferViews": views, "accessors": [{"bufferView": 0, "componentType": 5125, "count": F2.size, "type": "SCALAR"}, {"bufferView": 1, "componentType": 5126, "count": len(V2), "type": "VEC3", "min": V2.min(0).tolist(), "max": V2.max(0).tolist()}, {"bufferView": 2, "componentType": 5126, "count": len(V2), "type": "VEC2"}, {"bufferView": 3, "componentType": 5126, "count": len(V2), "type": "VEC3"}],
        "images": [{"bufferView": k, "mimeType": "image/png"} for k in (4, 5, 6)], "textures": [{"source": k} for k in range(3)], "materials": [{"pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicRoughnessTexture": {"index": 1}}, "normalTexture": {"index": 2}}], "meshes": [{"primitives": [{"attributes": {"POSITION": 1, "TEXCOORD_0": 2, "NORMAL": 3}, "indices": 0, "material": 0}]}], "nodes": [{"mesh": 0}], "scenes": [{"nodes": [0]}], "scene": 0}
head = json.dumps(made).encode(); head += b" " * (-len(head) % 4); open(out, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(head) + len(body)) + struct.pack("<II", len(head), 0x4E4F534A) + head + struct.pack("<II", len(body), 0x004E4942) + body); print("written", len(body) >> 20, "MB")
