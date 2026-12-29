# python -I apart.py <file.glb> <out folder> <names, left to right, top row first>   Takes a Meshy file that holds several things apart: one .npz to each, and the file's pictures beside them.
import struct, json, sys, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
src, out, names = sys.argv[1], sys.argv[2], sys.argv[3].split(","); d = open(src, "rb").read(); n, _ = struct.unpack_from("<II", d, 12); j = json.loads(d[20:20 + n]); b = 28 + n
def take(i, t, k): a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; return np.frombuffer(d, t, a["count"] * k, b + v["byteOffset"] + a.get("byteOffset", 0)).reshape(-1, k)
it = j["meshes"][0]["primitives"][0]; P, U, F = take(it["attributes"]["POSITION"], np.float32, 3), take(it["attributes"]["TEXCOORD_0"], np.float32, 2), take(it["indices"], np.uint32, 1).reshape(-1, 3)
for i, name in enumerate(("colour", "rough", "slopes")): v = j["bufferViews"][j["images"][i]["bufferView"]]; open(f"{out}/{name}.{j['images'][i]['mimeType'][6:]}", "wb").write(d[b + v["byteOffset"]:b + v["byteOffset"] + v["byteLength"]])
seen, one = np.unique(np.round(P * 2e5).astype(np.int64), axis=0, return_inverse=True); W = one.ravel()[F]; m = len(seen); lab = connected_components(coo_matrix((np.ones(len(W) * 2), (np.r_[W[:, 0], W[:, 1]], np.r_[W[:, 1], W[:, 2]])), shape=(m, m)), False)[1]; of = lab[W[:, 0]]
count = np.bincount(of, minlength=lab.max() + 1); Q = seen / 2e5; low = np.full((len(count), 3), 9.0); high = -low; np.minimum.at(low, lab, Q); np.maximum.at(high, lab, Q); mid = (low + high) / 2
big = np.argsort(-count)[:len(names)]; rows = sorted(big, key=lambda k: -mid[k][1]); per = -(-len(names) // 3 if len(names) == 9 else -len(names) // 2) if len(names) > 1 else 1; near = np.array([big[np.argmin(np.linalg.norm(np.maximum(0, np.maximum(low[big] - mid[k], mid[k] - high[big])), axis=1) + 1e-3 * np.linalg.norm(mid[big] - mid[k], axis=1))] for k in range(len(count))])
print([(int(k), mid[k].round(2).tolist()) for k in rows])
spec = json.loads(sys.argv[4]) if len(sys.argv) > 4 else None   # (where each one's middle is, if they don't stand in even rows)
for name, k in (zip(names, sorted(big, key=lambda k: (-round(mid[k][1] / 0.38), mid[k][0]))) if not spec else [(name, big[np.argmin(np.linalg.norm(mid[big][:, :2] - spec[name], axis=1))]) for name in names]):
    f = near[of] == k; used, G = np.unique(F[f], return_inverse=True); print(name, int(f.sum()), mid[k].round(2).tolist()); np.savez(f"{out}/{name}.npz", P=P[used], U=U[used], F=G.reshape(-1, 3).astype(np.int32))
