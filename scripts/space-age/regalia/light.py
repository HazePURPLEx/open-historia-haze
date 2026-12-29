"""The owner's lion throne and eagle crown (Meshy models, 2026) as the game reads them: python3 light.py <file.glb> <out, without ending> <metres high> [size of the pictures, 2048] ["level": its lower edge is laid flat]
Gives <out>.glb (the shape alone, its foot at 0) and three pictures beside it, read by src/Game/Space/human/regalia.js. The models are light enough as they are: only their pictures were heavy.
Needs numpy and opencv-python-headless."""
import json, struct, sys
import cv2, numpy as np
src, out, high, size = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]) if len(sys.argv) > 4 else 2048
raw = open(src, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; doc = json.loads(raw[20:20 + n]); blob = raw[28 + n:]
def view(k): v = doc["bufferViews"][k]; o = v.get("byteOffset", 0); return blob[o:o + v["byteLength"]]
def accessor(k): a = doc["accessors"][k]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]; return np.frombuffer(view(a["bufferView"]), {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]], a["count"] * w, a.get("byteOffset", 0)).reshape(-1, w)
prim = doc["meshes"][0]["primitives"][0]; mat = doc["materials"][0]; pbr = mat["pbrMetallicRoughness"]
P, N, UV = (accessor(prim["attributes"][k]).astype("<f4") for k in ("POSITION", "NORMAL", "TEXCOORD_0")); I = accessor(prim["indices"]).astype("<u4").reshape(-1)
if "level" in sys.argv:
    # (The crown leans in its file: the lowest points all round are brought into one plane.)
    for _ in range(4):
        c = (P.min(0) + P.max(0)) / 2; a = np.floor((np.arctan2(P[:, 0] - c[0], P[:, 2] - c[2]) / np.pi + 1) * 16).astype(int) % 32; low = np.array([P[a == q][P[a == q][:, 1].argmin()] for q in range(32)])
        fit = np.linalg.lstsq(np.c_[low[:, 0], low[:, 2], np.ones(32)], low[:, 1], rcond=None)[0]; far = np.abs(low @ [fit[0], -1, 0] + low[:, 2] * fit[1] + fit[2]); fit = np.linalg.lstsq(np.c_[low[:, 0], low[:, 2], np.ones(32)][far <= np.median(far) * 2], low[:, 1][far <= np.median(far) * 2], rcond=None)[0]
        up = np.array([-fit[0], 1, -fit[1]]); up /= np.linalg.norm(up); side = np.cross(up, [0, 0, 1.0]); side /= np.linalg.norm(side); R = np.stack([side, up, np.cross(side, up)]); P = P @ R.T; N = (N @ R.T).astype("<f4"); print("leant", np.degrees(np.arccos(up[1])).round(2))
lo, hi = P.min(0), P.max(0); k = high / (hi[1] - lo[1]); P = ((P - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * k).astype("<f4")
for name, slot, good in (("skin", pbr["baseColorTexture"], 88), ("bumps", mat["normalTexture"], 90), ("rough", pbr["metallicRoughnessTexture"], 82)):
    im = cv2.imdecode(np.frombuffer(view(doc["images"][doc["textures"][slot["index"]]["source"]]["bufferView"]), np.uint8), cv2.IMREAD_COLOR)
    if im.shape[0] != size: im = cv2.resize(im, (size, size), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f"{out}-{name}.webp", im, [cv2.IMWRITE_WEBP_QUALITY, good])
parts = [np.asarray(a).tobytes() for a in (P, N, UV, I)]; at, views = 0, []
for b in parts: views.append({"buffer": 0, "byteOffset": at, "byteLength": len(b)}); at += len(b)
acc = [{"bufferView": 0, "componentType": 5126, "count": len(P), "type": "VEC3", "min": P.min(0).tolist(), "max": P.max(0).tolist()}, {"bufferView": 1, "componentType": 5126, "count": len(N), "type": "VEC3"}, {"bufferView": 2, "componentType": 5126, "count": len(UV), "type": "VEC2"}, {"bufferView": 3, "componentType": 5125, "count": len(I), "type": "SCALAR"}]
head = json.dumps({"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0}], "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3}]}], "accessors": acc, "bufferViews": views, "buffers": [{"byteLength": at}]}).encode(); head += b" " * (-len(head) % 4); body = b"".join(parts)
open(f"{out}.glb", "wb").write(struct.pack("<4sII", b"glTF", 2, 28 + len(head) + len(body)) + struct.pack("<I4s", len(head), b"JSON") + head + struct.pack("<I4s", len(body), b"BIN\0") + body); print("points", len(P), "triangles", len(I) // 3, "size", np.ptp(P, 0))
