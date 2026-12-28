"""Makes the rifles of the "Sci-Fi Rifles Catalog" (neetu1985.com on Meshy, CC0: eighteen bare shapes in one file) into weapons of the peoples who carry them: python3 rifles.py <rifle> <catalog.glb> <folder to write to>
The shapes come with no colours at all, so what each is made of is worked out here, spot by spot: materials.py has what the materials are, peoples.py which part of which rifle is made of what."""
import json, os, struct, sys
import numpy as np, trimesh
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector
from lay import light, reach, smooth, write, SIZE
from materials import bent, dressed
from peoples import RIFLES

name, glb, out = sys.argv[1:4]
R = RIFLES[name]
raw = open(glb, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; doc = json.loads(raw[20:20 + n]); blob = raw[28 + n:]; prim = doc["meshes"][0]["primitives"][0]


def accessor(k):
    a = doc["accessors"][k]; v = doc["bufferViews"][a["bufferView"]]; w = {"SCALAR": 1, "VEC3": 3}[a["type"]]
    return np.frombuffer(blob, {5126: "<f4", 5125: "<u4"}[a["componentType"]], a["count"] * w, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, w)


# The one rifle out of the eighteen: the piece that hangs together round the spot peoples.py names.
P, I = accessor(prim["attributes"]["POSITION"]).astype(np.float64), accessor(prim["indices"]).reshape(-1, 3).astype(np.int64)
_, piece = connected_components(coo_matrix((np.ones(len(I) * 2), (np.r_[I[:, 0], I[:, 1]], np.r_[I[:, 1], I[:, 2]])), shape=(len(P),) * 2), False)
near = cKDTree(P[:, :2]).query(R["near"])[1]; ids, tris = np.unique(I[piece[I[:, 0]] == piece[near]], return_inverse=True); P, tris = P[ids], tris.reshape(-1, 3)


def round_(at, t, times):
    """Takes the crumbs off its edges without making it thinner."""
    many = len(at); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); near = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(many, many)).tocsr(); near.data[:] = 1; near = diags(1 / np.maximum(np.asarray(near.sum(1)).ravel(), 1)) @ near
    for _ in range(times): at = at + 0.5 * (near @ at - at); at = at - 0.53 * (near @ at - at)
    return at, near


# Millimetres in the game's own directions: x right, y up, z back, 0 where the web of the thumb lies.
S, (hx, hy) = R["scale"], R["hold"]
P, _ = round_(P, tris, 3); P, tris = trimesh.remesh.subdivide_loop(P, tris, 1); P, _ = round_(P, tris, R.get("soft", 6)); few = (P, tris); P, tris = trimesh.remesh.subdivide_loop(P, tris, 1)
to = lambda q: np.stack([-q[:, 2] * S, (q[:, 1] - hy) * S, (q[:, 0] - hx) * S], 1)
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

os.makedirs(out, exist_ok=True); metres = (own / 1000).astype(np.float32); model = lambda q: np.stack([q[:, 2] / S + hx, q[:, 1] / S + hy, -q[:, 0] / S], 1)
part = np.zeros(len(tris), int); names = ["body"]
told, data, low = light(metres, tris, part, names, dict(body=R.get("many", 16000)))
new = dict(colour=np.zeros((SIZE, SIZE, 3), np.uint8), faces=np.zeros((SIZE, SIZE, 3), np.float32), surface=np.zeros((SIZE, SIZE, 3), np.uint8), glow=np.zeros((SIZE, SIZE, 3), np.uint8)); full = np.zeros((SIZE, SIZE), bool)
for k, one in enumerate(low):
    seen, tri, bary = reach(metres, tris[part == k], one); T = tris[part == k][tri]; mix = lambda q: np.einsum("nk,nkd->nd", bary, q[T]) if q.ndim == 2 else (q[T] * bary).sum(1); full |= seen
    p, n_ = mix(own), mix(way); n_ /= np.maximum(np.linalg.norm(n_, axis=1, keepdims=True), 1e-9)
    colour, rough, metal, glow, high = dressed(R, model(p), p, n_, mix(bulge), np.clip(mix(open_), 0, 1))
    new["colour"][seen] = np.clip(colour, 0, 1) * 255; new["surface"][seen] = np.stack([rough * 0, np.clip(rough, 0.05, 1) * 255, np.clip(metal, 0, 1) * 255], 1); new["glow"][seen] = np.clip(glow, 0, 1) * 255; new["faces"][seen] = bent(high, p, n_)
print("dressed"); write(out, name, told, data, full, new)
