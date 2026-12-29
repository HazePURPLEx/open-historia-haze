"""Takes some of the loose pieces out of a model of many: python3 pick.py <file.glb> <out.glb> [piece ...]
A piece is a point in it (x,y,z, in the model's own units) that lies nearest to its middle; `large` is the large crate of the cargo set, which lies on a lamp and touches it. For light.py, which gives those few a picture to themselves. Needs numpy and scipy."""
import json, struct, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

src, out, wanted = sys.argv[1], sys.argv[2], [np.array([float(v) for v in (one if one != "large" else "-0.133,-0.002,-0.664").split(",")]) for one in sys.argv[3:]]
raw = open(src, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; doc = json.loads(raw[20:20 + n]); blob = raw[28 + n:]
def view(k): v = doc["bufferViews"][k]; return blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
def accessor(k, w, kind): a = doc["accessors"][k]; return np.frombuffer(view(a["bufferView"]), kind, a["count"] * w, a.get("byteOffset", 0)).reshape(-1, w)
prim = doc["meshes"][0]["primitives"][0]; P, N = (accessor(prim["attributes"][k], 3, "<f4") for k in ("POSITION", "NORMAL")); UV = accessor(prim["attributes"]["TEXCOORD_0"], 2, "<f4"); I = accessor(prim["indices"], 1, "<u4").reshape(-1, 3).astype(np.int64)
_, of = np.unique(np.round(P * 1e5).astype(np.int64), axis=0, return_inverse=True); of = of.reshape(-1); J = of[I]; many = of.max() + 1
_, group = connected_components(coo_matrix((np.ones(len(J) * 2), (np.r_[J[:, 0], J[:, 0]], np.r_[J[:, 1], J[:, 2]])), (many, many)), directed=False); group = group[of]
low, high = np.full((group.max() + 1, 3), 9.0), np.full((group.max() + 1, 3), -9.0); np.minimum.at(low, group, P); np.maximum.at(high, group, P); mid, size = (low + high) / 2, np.linalg.norm(high - low, axis=1); large = np.flatnonzero(size > 0.1)
if not wanted: [print(np.round(mid[k], 3).tolist(), np.round((high - low)[k], 3).tolist()) for k in large[np.argsort(-size[large])]]; sys.exit()
own = [large[np.argmin(np.linalg.norm(mid[large] - w, axis=1))] for w in wanted]
# (Loose bits that lie within a piece go with it.)
keep = np.zeros(len(size), bool)
for k in own: keep |= ((mid > low[k] - 0.004) & (mid < high[k] + 0.004)).all(1) & (size <= size[k])
T = I[keep[group[I[:, 0]]]]
if "large" in sys.argv: x, y, z = P[T].mean(1).T; lamp = group[T[:, 0]] == own[sys.argv[3:].index("large")]; T = T[~lamp | ((z < -0.62) & ((y > 0.047) | ((y > 0.026) & (np.hypot(x + 0.184, z + 0.566) > 0.115))))]
used, new = np.unique(T, return_inverse=True); T = new.reshape(-1, 3); images = [view(i["bufferView"]) for i in doc["images"]]
views, body = [], b""
for one in [T.astype("<u4").tobytes(), P[used].tobytes(), UV[used].tobytes(), N[used].tobytes(), *images]: views.append({"buffer": 0, "byteOffset": len(body), "byteLength": len(one)}); body += one + b"\0" * (-len(one) % 4)
doc.update({"buffers": [{"byteLength": len(body)}], "bufferViews": views, "images": [{"bufferView": 4 + k, "mimeType": i["mimeType"]} for k, i in enumerate(doc["images"])], "accessors": [{"bufferView": 0, "componentType": 5125, "count": T.size, "type": "SCALAR"}, *[{"bufferView": k, "componentType": 5126, "count": len(used), "type": w} for k, w in ((1, "VEC3"), (2, "VEC2"), (3, "VEC3"))]]})
prim.update({"attributes": {"POSITION": 1, "TEXCOORD_0": 2, "NORMAL": 3}, "indices": 0})
head = json.dumps(doc).encode(); head += b" " * (-len(head) % 4); open(out, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(head) + len(body)) + struct.pack("<II", len(head), 0x4E4F534A) + head + struct.pack("<II", len(body), 0x004E4942) + body); print(len(T), "triangles")
