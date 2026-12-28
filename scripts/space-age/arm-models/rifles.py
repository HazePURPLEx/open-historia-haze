"""Makes the rifles of the "Sci-Fi Rifles Catalog" (neetu1985.com on Meshy, CC0: eighteen bare shapes in one file) into weapons one can hold: python3 rifles.py <rifle> <catalog.glb> <folder to write to>
The shapes come with no colours at all, so what each is made of is worked out here, spot by spot: materials.py has what the materials are, catalog.py which part of which rifle is made of what."""
import json, os, struct, sys
import numpy as np, trimesh
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector
from lay import light, reach, smooth, write, SIZE
from materials import bent, dressed, edge
from catalog import RIFLES

name, glb, out = sys.argv[1:4]
R = RIFLES[name]
raw = open(glb, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; doc = json.loads(raw[20:20 + n]); blob = raw[28 + n:]; prim = doc["meshes"][0]["primitives"][0]


def accessor(k):
    a = doc["accessors"][k]; v = doc["bufferViews"][a["bufferView"]]; w = {"SCALAR": 1, "VEC3": 3}[a["type"]]
    return np.frombuffer(blob, {5126: "<f4", 5125: "<u4"}[a["componentType"]], a["count"] * w, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, w)


# The one rifle out of the eighteen: the piece that hangs together round the spot catalog.py names.
P, I = accessor(prim["attributes"]["POSITION"]).astype(np.float64), accessor(prim["indices"]).reshape(-1, 3).astype(np.int64)
_, piece = connected_components(coo_matrix((np.ones(len(I) * 2), (np.r_[I[:, 0], I[:, 1]], np.r_[I[:, 1], I[:, 2]])), shape=(len(P),) * 2), False)
near = cKDTree(P[:, :2]).query(R["near"])[1]; ids, tris = np.unique(I[piece[I[:, 0]] == piece[near]], return_inverse=True); P, tris = P[ids], tris.reshape(-1, 3)


def round_(at, t, times):
    """Takes the crumbs off its edges without making it thinner."""
    many = len(at); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); near = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(many, many)).tocsr(); near.data[:] = 1; near = diags(1 / np.maximum(np.asarray(near.sum(1)).ravel(), 1)) @ near
    for _ in range(times): at = at + 0.5 * (near @ at - at); at = at - 0.53 * (near @ at - at)
    return at, near


# Millimetres in the game's own directions: x right, y up, z back, 0 where the web of the thumb lies.
S, (hx, hy), T = R["scale"], R["hold"], R["thin"]
P, _ = round_(P, tris, 3); P, tris = trimesh.remesh.subdivide_loop(P, tris, 1); P, _ = round_(P, tris, R.get("soft", 6)); few = (P, tris); P, tris = trimesh.remesh.subdivide_loop(P, tris, 1)
to = lambda q: np.stack([-q[:, 2] * S * T, (q[:, 1] - hy) * S, (q[:, 0] - hx) * S], 1)
own = to(P); way = smooth(own, tris); _, near = round_(own, tris, 0)
# How far each spot stands out (an edge) or lies in (a corner), seen over a few millimetres, and how much of the light around reaches it.
bulge = -((near @ own - own) * way).sum(1)
for _ in range(R.get("wide", 5)): bulge = near @ bulge
bulge /= np.percentile(np.abs(bulge), 97)
at = to(few[0]); face = smooth(at, few[1]); ray = RayMeshIntersector(trimesh.Trimesh(at, few[1], process=False), scale_to_box=False); luck = np.random.default_rng(5); open_ = np.zeros(len(at)); many = 40
for _ in range(many):
    d = luck.normal(size=at.shape); d = face + d / np.linalg.norm(d, axis=1, keepdims=True); d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); start = at + face * 0.4; hit = ray.intersects_first(start, d); far = np.full(len(at), 1e9); ok = hit >= 0; far[ok] = np.linalg.norm(at[few[1][hit[ok]]].mean(1) - start[ok], axis=1); open_ += np.clip(far / 70, 0, 1)
gap, who = cKDTree(at).query(own, 4, workers=-1); w = 1 / (gap + 0.05); open_ = ((open_ / many)[who] * w).sum(1) / w.sum(1)
for _ in range(14): open_ = near @ open_
print("shape ready:", len(tris), "triangles")

os.makedirs(out, exist_ok=True); metres = (own / 1000).astype(np.float32); model = lambda q: np.stack([q[:, 2] / S + hx, q[:, 1] / S + hy, -q[:, 0] / (S * T)], 1)
# What comes off to be loaded is a part of its own, and both sides of the cut are closed.
part, names, many = np.zeros(len(tris), int), ["body"], dict(body=R.get("many", 16000)); H = R["hand"]
if "mag" in H:
    q = model(own)[:, :2]; part = (edge(q[tris].mean(1), np.asarray(H["mag"], np.float64), True) < 0).astype(int); names.append("mag"); many["mag"] = 2500; many["body"] -= 1500
    e = np.concatenate([tris[part == 1][:, k] for k in ([0, 1], [1, 2], [2, 0])]); other = np.concatenate([tris[part == 0][:, k] for k in ([1, 0], [2, 1], [0, 2])]); rim = np.array(sorted(set(map(tuple, e)) & set(map(tuple, other)))); mid = len(own)
    own = np.vstack([own, own[rim[:, 0]].mean(0)]); way = np.vstack([way, [0, 1, 0]]); bulge, open_ = np.append(bulge, 0), np.append(open_, 0.1); tris = np.vstack([tris, np.c_[rim[:, ::-1], np.full(len(rim), mid)], np.c_[rim, np.full(len(rim), mid)]]); part = np.concatenate([part, np.ones(len(rim), int), np.zeros(len(rim), int)]); metres = (own / 1000).astype(np.float32)
told, data, low = light(metres, tris, part, names, many)
# Where the hands, the eye and the muzzle are, in millimetres: forwards and up, as arms/models.js has them.
f = lambda p: [round((hx - p[0]) * S, 1), round((p[1] - hy) * S, 1)]; told["hand"] = dict(muzzle=f(H["muzzle"]), sight=f(H["sight"])[::-1], fore=f(H["fore"]), dot=H.get("dot", ""), scope=H.get("scope", False), bore=H.get("bore", 0), down=[-0.2, -1] if "mag" in H else None, eject=[round(float(own[:, 0].max()) * 0.6, 1), *f(H["eject"])[::-1]] if "eject" in H else None)
new = dict(colour=np.zeros((SIZE, SIZE, 3), np.uint8), faces=np.zeros((SIZE, SIZE, 3), np.float32), surface=np.zeros((SIZE, SIZE, 3), np.uint8), glow=np.zeros((SIZE, SIZE, 3), np.uint8)); full = np.zeros((SIZE, SIZE), bool)
for k, one in enumerate(low):
    seen, tri, bary = reach(metres, tris[part == k], one); ends = tris[part == k][tri]; mix = lambda q: np.einsum("nk,nkd->nd", bary, q[ends]) if q.ndim == 2 else (q[ends] * bary).sum(1); full |= seen
    p, n_ = mix(own), mix(way); n_ /= np.maximum(np.linalg.norm(n_, axis=1, keepdims=True), 1e-9)
    colour, rough, metal, glow, high = dressed(R, model(p), p, n_, mix(bulge), np.clip(mix(open_), 0, 1))
    new["colour"][seen] = np.clip(colour, 0, 1) * 255; new["surface"][seen] = np.stack([rough * 0, np.clip(rough, 0.05, 1) * 255, np.clip(metal, 0, 1) * 255], 1); new["glow"][seen] = np.clip(glow, 0, 1) * 255; new["faces"][seen] = bent(high, p, n_)
print("dressed"); write(out, name, told, data, full, new)
