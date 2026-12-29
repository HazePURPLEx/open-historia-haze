"""For a model that is a head alone, hollow underneath: a neck and shoulders grow out of its own jaw, from our body, in its own skin colour. What comes out is one big model again, for bust.py.
python neck.py <head.glb> <bare.json of body-out.mjs> <who.json: "place", "hollow"> <out.glb>
"hollow": where the hole is, seen from below, in the model's own numbers: its middle [x, z], half its width and depth [a, b]; "rim": how high its edge lies, [degrees from the front, height] ...; "ring": the height in metres at which our own neck takes over, in front, and how much higher it lies for each metre further back; "down": how far down the skin goes on."""
import bpy, json, struct, sys, cv2, numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from hand import rounder
glb, bare, who, out = sys.argv[1:5]; it = json.load(open(who)); place, hole = it["place"], it["hollow"]; soft = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1)); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
raw = open(glb, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n]); B = memoryview(raw)[28 + n:]
def numbers(i): a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; c = {"VEC3": 3, "VEC2": 2, "SCALAR": 1}[a["type"]]; x = np.frombuffer(B, {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]], a["count"] * c, v.get("byteOffset", 0) + a.get("byteOffset", 0)); return x.reshape(-1, c) if c > 1 else x
prim = j["meshes"][0]["primitives"][0]; P, U, I = numbers(prim["attributes"]["POSITION"]).astype(float), numbers(prim["attributes"]["TEXCOORD_0"]).astype(float), numbers(prim["indices"]).reshape(-1, 3).astype(int); pics = [cv2.imdecode(np.frombuffer(B, np.uint8, j["bufferViews"][i["bufferView"]]["byteLength"], j["bufferViews"][i["bufferView"]].get("byteOffset", 0)), 1) for i in j["images"]]; H, W = pics[0].shape[:2]
_, first, inv = np.unique(np.round(P / 2e-6).astype(np.int64), axis=0, return_index=True, return_inverse=True); F = inv.ravel()[I]; Q = P[first]; n0 = len(Q); print("points", n0, "faces", len(F), flush=True)
S, (ey, ez), (ax, az) = place["size"], place["eyes"], place["axis"]; to = lambda p: np.stack([(p[:, 0] - ax) * S, -(p[:, 2] - az) * S, ez + S * (p[:, 1] - ey)], 1); back = lambda p: np.stack([p[:, 0] / S + ax, (p[:, 2] - ez) / S + ey, -p[:, 1] / S + az], 1)
# The hollow goes: along its edge the skin is cut, and what then hangs on nothing is left out.
(cx, cz), (ra, rb) = hole["middle"], hole["half"]; way = lambda p: np.degrees(np.arctan2((p[:, 0] - cx) / ra, (p[:, 2] - cz) / rb)); far = lambda p: np.hypot((p[:, 0] - cx) / ra, (p[:, 2] - cz) / rb); rim = np.array(hole["rim"], float); high = lambda a: np.interp(np.abs(a), rim[:, 0], rim[:, 1])
C = pics[0][..., ::-1].astype(float); uc = U[I].mean(1); col = C[(uc[:, 1] * H).astype(int).clip(0, H - 1), (uc[:, 0] * W).astype(int).clip(0, W - 1)]; q = Q[F]; N = unit(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])); m = q.mean(1); d = m[:, [0, 2]] - [cx, cz]; inward = -(N[:, [0, 2]] * unit(d)).sum(1); r, a = far(m), way(m)
wall = (r < 1.13) & (m[:, 1] > high(a) - 0.03) & (((inward > 0.5) & (r > 0.8)) | ((N[:, 1] < -0.15) & (m[:, 1] > hole["roof"]))) & (col[:, 0] - col[:, 2] > 12) & (m[:, 1] < 0.7)
def pieces(F): c = connected_components(coo_matrix((np.ones(2 * len(F)), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(n0, n0)), False)[1][F[:, 0]]; return c, np.bincount(c)
i = np.flatnonzero(wall); c, many = pieces(F[i]); wall[:] = False; wall[i[c == many.argmax()]] = True; i = np.flatnonzero(~wall); c, many = pieces(F[i]); G = i[c == many.argmax()]; print("the hollow", wall.sum(), "left", len(G), "pieces", np.sort(many)[::-1][:5], flush=True); r, h = far(Q), Q[:, 1] - high(way(Q))
# The edge, point after point.
def edge(F, near):   # (the shortest way round along open edges; where they break off, over to the nearest)
    from scipy.sparse.csgraph import dijkstra
    E = np.sort(np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1); E, c = np.unique(E[:, 0].astype(np.int64) * n0 + E[:, 1], return_counts=True); E = E[c == 1]; E = np.stack([E // n0, E % n0], 1); E = E[near[E].all(1)]; k, i = np.unique(E, return_inverse=True); E = i.reshape(-1, 2); X = Q[k]; jump = np.array(sorted(cKDTree(X).query_pairs(0.02))).reshape(-1, 2); part = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(len(k),) * 2), False)[1]; jump = jump[part[jump[:, 0]] != part[jump[:, 1]]]; w = lambda E, by: np.linalg.norm(X[E[:, 0]] - X[E[:, 1]], axis=1) * by + 1e-7; A = np.r_[E, jump]; l = np.r_[w(E, 1), w(jump, 60)]
    t = way(X); over = np.abs(t[A[:, 0]] - t[A[:, 1]]) > 180; g = coo_matrix((l[~over], (A[~over, 0], A[~over, 1])), shape=(len(k),) * 2).tocsr(); o = np.flatnonzero(over); best = (np.inf, None)
    for e in o[np.argsort(l[o])][:12]:
        p, q = A[e]; d, back_ = dijkstra(g, directed=False, indices=p, return_predecessors=True)
        if d[q] + l[e] < best[0]:
            line, at = [q], q
            while at != p: at = back_[at]; line.append(at)
            best = (d[q] + l[e], line)
    print("edge", len(best[1]), "long", round(best[0], 3)); return k[np.array(best[1])]
loop = edge(F[G], (np.abs(h) < 0.08) & (r < 1.16)); a = way(Q[loop]); step = np.linalg.norm(np.diff(Q[loop], axis=0), axis=1); print("largest step", step.max().round(4), "heights", {int(k): round(float(Q[loop][np.abs(a - k) < 6, 1].mean()), 3) for k in range(-180, 180, 30) if (np.abs(a - k) < 6).any()})
full = np.unwrap(np.radians(a))
if full[-1] < full[0]: loop = loop[::-1]

# Our own neck: rows of points round it, one for each point of the edge.
from mathutils import Vector; from mathutils.bvhtree import BVHTree
d = json.load(open(bare)); b = next(iter(d["pieces"].values())); X = np.array(b["pos"]).reshape(-1, 3); X = np.stack([X[:, 0], -X[:, 2], X[:, 1]], 1); body = BVHTree.FromPolygons(X.tolist(), np.array(b["ix"]).reshape(-1, 3).tolist()); bones = {k: (v[0], -v[2], v[1]) for k, v in d["bones"].items()}
L = to(Q[loop]); n = len(L); t = np.radians(way(Q[loop])); t = np.unwrap(t); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(gaussian_filter1d(L, 6, axis=0, mode="wrap"), axis=0), axis=1))]; sg = np.sign(t[-1] - t[0]); lin = t[0] + sg * s_ / (s_[-1] + 1e-3) * 2 * np.pi; t = lin + gaussian_filter1d(t - lin, 14, mode="wrap"); t = sg * np.maximum.accumulate(sg * t + np.arange(n) * 1e-7)   # (always on round, never back)
lay = lambda q: np.stack([np.interp(q, *(lambda o: (np.r_[t[o] - 2 * np.pi, t[o], t[o] + 2 * np.pi], np.tile(L[o, k], 3)))(np.argsort(t))) for k in range(3)], 1)
even = np.linspace(0, 2 * np.pi, 720, endpoint=False); O = lay(even); O = gaussian_filter1d(O, 8, axis=0, mode="wrap"); at = lambda rows, q: np.stack([np.interp(np.mod(q, 2 * np.pi), np.r_[even, 2 * np.pi], np.r_[rows[:, k], rows[:1, k]]) for k in range(3)], 1)
ks = sorted((k for k in bones if k in ("spine_05", "neck_01", "neck_02", "neck_03", "head", "neck01", "neck02", "neck03", "spine05")), key=lambda k: bones[k][2]); mid = np.array([bones[k] for k in ks]); middle = lambda z: np.interp(z, mid[:, 2], mid[:, 1]); print("neck bones", ks, mid.round(3).tolist())
def ring(front, tilt):
    o = []
    for q in even:
        y = middle(front); z = front + tilt * (0.05 - np.cos(q) * 0.05); c = Vector((0, middle(z), z)); hit = body.ray_cast(c, Vector((np.sin(q), -np.cos(q), 0)), 0.3)[0]; o.append(tuple(hit) if hit else (np.nan,) * 3)
    o = np.array(o); bad = np.isnan(o[:, 0]); i = np.arange(len(o)); o[bad] = np.stack([np.interp(i[bad], i[~bad], o[~bad, k], period=len(o)) for k in range(3)], 1) if bad.any() else o[bad]; return gaussian_filter1d(o, 2, axis=0, mode="wrap")
top, tilt = hole["ring"]; many = int((top - hole["down"]) / 0.0011); own = np.array([ring(z, tilt * (1 - soft((top - z) / (top - hole["down"]), 0, 1))) for z in np.linspace(top, hole["down"], many)]); print("our neck", own.shape, "first row front, side, back", own[0][[0, 180, 360]].round(3).tolist(), "edge there", O[[0, 180, 360]].round(3).tolist())
# From the edge over to it: off along the under side of the jaw, in along the neck.
E1 = own[0]; T1 = unit(gaussian_filter1d(own[3] - own[0], 6, axis=0, mode="wrap")); inwards = np.stack([-np.sin(even), np.cos(even), 0 * even], 1); chin = soft(np.cos(even), 0.1, 0.9)[:, None]; T0 = unit(inwards * (0.25 + 0.9 * chin) + np.array([0, 0, -1.0]) * (0.75 - 0.35 * chin)); long = np.linalg.norm(E1 - O, axis=1)[:, None]; steps = max(24, int(long.max() / 0.0011)); u = np.linspace(0, 1, steps, endpoint=False)[:, None, None]
over = (2 * u**3 - 3 * u**2 + 1) * O + (u**3 - 2 * u**2 + u) * long * T0 * hole.get("round", 1.1) + (-2 * u**3 + 3 * u**2) * E1 + (u**3 - u**2) * long * T1; rows = np.concatenate([over, own]); print("gap", (long.min() * 1000).round(1), "to", (long.max() * 1000).round(1), "mm, rows", len(rows))
R = np.array([at(r_, t) for r_ in rows]); left = (L - R[0])[None] * np.exp(-np.arange(len(rows)) / 5.0)[:, None, None]; R = R + left; R[0] = L; m_ = len(R)
new = back(R[1:].reshape(-1, 3)); ids = np.r_[loop[None], n0 + np.arange((m_ - 1) * n).reshape(m_ - 1, n)]; i, k = np.meshgrid(np.arange(m_ - 1), np.arange(n), indexing="ij"); i, k = i.ravel(), k.ravel(); k1 = (k + 1) % n; A, B_, C_, D_ = ids[i, k], ids[i, k1], ids[i + 1, k1], ids[i + 1, k]; T = np.r_[np.c_[A, C_, B_], np.c_[A, D_, C_]]
Q = np.r_[Q, new]; q = Q[T[: len(T) // 2]]; nn = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); out_ = (nn[:, [0, 2]] * (q.mean(1)[:, [0, 2]] - [cx, cz])).sum(1)
if np.median(out_) < 0: T = T[:, ::-1]
# Where the two meet, eased.
zone = np.zeros(len(Q), bool); near = cKDTree(Q[loop]).query(Q, distance_upper_bound=0.022, workers=-1)[0]; zone = near < 0.02; FF = np.r_[F[G], T]; e = np.r_[FF[:, [0, 1]], FF[:, [1, 2]], FF[:, [2, 0]]]; e = np.r_[e, e[:, ::-1]]; e = e[zone[e[:, 0]]]; c = np.maximum(np.bincount(e[:, 0], minlength=len(Q)), 1)[:, None]; much = (0.6 * (1 - soft(near, 0.004, 0.02)))[:, None]; much[~zone] = 0
for _ in range(40): s_ = np.zeros_like(Q); np.add.at(s_, e[:, 0], Q[e[:, 1]]); Q = Q + (s_ / c - Q) * much
# Long hair falls behind her shoulders, not into them: "behind" metres back, all of it below the second height and none above the first.
if hole.get("behind"): much_, z0, z1 = hole["behind"]; q = to(Q[:n0]); q[:, 1] += much_ * (1 - soft(q[:, 2], z1, z0)) * soft(q[:, 1], -0.035, 0.0) * (near[:n0] > 0.022); Q[:n0] = back(q)
# Its picture: the jaw's own skin colour going on, with the cheek's fine grain, on a strip put under the model's.
f = F[G]; m = Q[f].mean(1); gc = col[G]; a = np.radians(way(m)) % (2 * np.pi); d = cKDTree(Q[loop]).query(m, distance_upper_bound=0.05, workers=-1)[0]; it_ = place["skin"]; sk = (gc[:, 0] - gc[:, 2] > it_[0] + 8) & (gc.mean(1) > it_[1]) & (d < 0.03); w = np.minimum(np.abs(a), 2 * np.pi - np.abs(a)) < np.radians(75); sk &= w; print("skin at the jaw", sk.sum(), "colour", np.median(gc[sk], 0))
bins = 360; b = (a[sk] / (2 * np.pi) * bins).astype(int) % bins; tone = np.array([np.median(gc[sk][b == q], 0) if (b == q).sum() > 20 else np.full(3, np.nan) for q in range(bins)]); bad = np.isnan(tone[:, 0]); i = np.arange(bins); tone[bad] = np.stack([np.interp(i[bad], i[~bad], tone[~bad, k], period=bins) for k in range(3)], 1); tone = gaussian_filter1d(tone, 5, axis=0, mode="wrap"); flat = np.median(gc[sk], 0)
SH = H // 2; rng = np.random.default_rng(3); v = (np.arange(SH) + 0.5) / SH; way_down = np.cumsum(np.r_[0, np.linalg.norm(np.diff(R, axis=0), axis=2).mean(1)]); way_down /= way_down[-1]; base = np.stack([np.interp(np.arange(W) / W * bins, np.arange(bins + 1), np.r_[tone[:, k], tone[:1, k]]) for k in range(3)], 1)[None]; g = soft(v, 0.05, 0.5)[:, None, None]; skin = base * (1 - g) + flat * g
grain = lambda s: (lambda x: x / x.std())(gaussian_filter(rng.normal(size=(SH, W)), s, mode="wrap")); skin = skin * (1 + 0.012 * grain(1.0) + 0.012 * grain(6) + 0.015 * grain(30))[..., None] + np.array([1.5, -0.6, -0.8]) * grain(18)[..., None]
mats = j["materials"][prim["material"]]; pick = lambda s: j["textures"][s["index"]]["source"]; ci = pick(mats["pbrMetallicRoughness"]["baseColorTexture"]); mr = mats["pbrMetallicRoughness"].get("metallicRoughnessTexture"); nt = mats.get("normalTexture"); uvs = U[I[G[sk]]].mean(1); px = lambda im: im[(uvs[:, 1] * im.shape[0]).astype(int).clip(0, im.shape[0] - 1), (uvs[:, 0] * im.shape[1]).astype(int).clip(0, im.shape[1] - 1)]
bump = grain(0.9) * 0.6 + grain(2.2) * 0.5; dy, dx = np.gradient(bump); fine = np.stack([np.ones_like(bump) * 255, 128 + dy * 7, 128 + dx * 7], 2)
strip = {ci: skin[..., ::-1]}
if mr: strip[pick(mr)] = np.ones((SH, W, 3)) * np.median(px(pics[pick(mr)]), 0)
if nt: strip[pick(nt)] = fine
j["images"] = [dict(im) for im in j["images"]]; blobs = []
for q, im in enumerate(pics):
    im = cv2.resize(im, (W, H)) if im.shape[:2] != (H, W) else im; blobs.append(cv2.imencode(".png", np.vstack([im, strip.get(q, np.zeros((SH, W, 3))).clip(0, 255).astype(np.uint8)]), [cv2.IMWRITE_PNG_COMPRESSION, 1])[1].tobytes())
Ua = U.copy(); Ua[:, 1] *= H / (H + SH); gu = np.stack(np.broadcast_arrays((np.r_[t, t[0] + sg * 2 * np.pi] / (2 * np.pi))[None], (H + 1 + way_down * (SH - 2))[:, None] / (H + SH)), 2)
gu = gu.reshape(-1, 2)
# (one column more than points: the last lies on the first again, with its own place in the picture)
cols = n + 1; ii = np.r_[np.c_[i_ := np.repeat(np.arange(m_ - 1), n), i_ + 1, i_], np.c_[i_, i_ + 1, i_ + 1]]; kk = np.r_[np.c_[k_ := np.tile(np.arange(n), m_ - 1), k_ + 1, k_ + 1], np.c_[k_, k_, k_ + 1]]; idg = ii * cols + kk; pos = np.concatenate([ids, ids[:, :1]], 1).ravel()
if np.median(out_) < 0: idg = idg[:, ::-1]
P2 = np.r_[Q[inv.ravel()], Q[pos]].astype("<f4"); U2 = np.r_[Ua, gu].astype("<f4"); I2 = np.r_[I[G], idg + len(P)].astype("<u4"); u_, iv = np.unique(I2, return_inverse=True); P2, U2, I2 = P2[u_], U2[u_], iv.reshape(-1, 3).astype("<u4"); q = Q[np.r_[F[G], T]]; nf = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); N = np.zeros_like(Q); [np.add.at(N, np.r_[F[G], T][:, k], nf) for k in range(3)]; N = unit(N); own_ = np.r_[inv.ravel(), pos][u_]; N2 = N[own_].astype("<f4")
parts = [P2.tobytes(), N2.tobytes(), U2.tobytes(), I2.tobytes(), *blobs]; views, o = [], 0; whole = b""
for p in parts: views.append({"buffer": 0, "byteOffset": o, "byteLength": len(p)}); o += len(p) + (-len(p)) % 4
whole = b"".join(p + b"\0" * ((-len(p)) % 4) for p in parts)
g = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0}], "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}], "materials": [mats], "textures": j["textures"], "images": [{"bufferView": 4 + q, "mimeType": "image/png"} for q in range(len(blobs))], "samplers": j.get("samplers", [{}]), "accessors": [{"bufferView": 0, "componentType": 5126, "count": len(P2), "type": "VEC3", "min": P2.min(0).tolist(), "max": P2.max(0).tolist()}, {"bufferView": 1, "componentType": 5126, "count": len(P2), "type": "VEC3"}, {"bufferView": 2, "componentType": 5126, "count": len(P2), "type": "VEC2"}, {"bufferView": 3, "componentType": 5125, "count": I2.size, "type": "SCALAR"}], "bufferViews": views, "buffers": [{"byteLength": len(whole)}]}
h = json.dumps(g).encode(); h += b" " * ((-len(h)) % 4); open(out, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(h) + len(whole)) + struct.pack("<II", len(h), 0x4E4F534A) + h + struct.pack("<II", len(whole), 0x4E4942) + whole); print("written", len(P2), len(I2))
