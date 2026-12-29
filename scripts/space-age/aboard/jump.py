"""Open Historia: the owner's jump drive core (a Meshy model, 2026) as the game reads it (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
python3 jump.py <file.glb> <out, without ending> [triangles, 70000] [size of the pictures, 2048]
Gives <out>.bin as src/Game/Space/aboard/things.js reads it, and its three pictures. Its shape is made light by lighter.mjs beside it. Needs numpy and opencv-python-headless."""
import json, os, struct, subprocess, sys, tempfile
import cv2, numpy as np
src, out = sys.argv[1:3]; most, size = int(sys.argv[3]) if len(sys.argv) > 3 else 70000, int(sys.argv[4]) if len(sys.argv) > 4 else 2048
raw = open(src, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; doc = json.loads(raw[20:20 + n]); blob = memoryview(raw)[28 + n:]
def view(k): v = doc["bufferViews"][k]; o = v.get("byteOffset", 0); return blob[o:o + v["byteLength"]]
def accessor(k): a = doc["accessors"][k]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]; return np.frombuffer(view(a["bufferView"]), {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]], a["count"] * w, a.get("byteOffset", 0)).reshape(-1, w)
prim = doc["meshes"][0]["primitives"][0]; mat = doc["materials"][0]; pbr = mat["pbrMetallicRoughness"]
P, N, UV = (accessor(prim["attributes"][k]).astype("<f4") for k in ("POSITION", "NORMAL", "TEXCOORD_0")); I = accessor(prim["indices"]).astype("<u4").reshape(-1); print("came with", len(P), len(I) // 3)
with tempfile.TemporaryDirectory() as d:
    for name, a in (("pos", P), ("attr", np.concatenate([N, UV], 1)), ("idx", I)): np.ascontiguousarray(a).tofile(f"{d}/{name}")
    subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "lighter.mjs"), d, str(most)], check=True); I = np.fromfile(f"{d}/low", "<u4")
used, I = np.unique(I, return_inverse=True); P, N, UV = P[used], N[used], UV[used]; lo, hi = P.min(0), P.max(0); P = P - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]; low, wide = P.min(0), float(np.ptp(P, 0).max())
# Small marks that only look like letters are taken off its plates: (degrees round it and how high, from and to), the same on its other side. JUMP DRIVE and the numbers of its rings are kept.
MARKS = ((-6.5, 6.5, 0.655, 0.710), (-6.5, 6.5, -0.405, -0.368), (20, 36, -0.490, -0.430), (72, 110, 0.835, 0.885))
def spots(S):
    """Where on the core each dot of its picture lies."""
    at = np.full((S, S, 3), np.nan, "f4"); t = UV * S - 0.5
    for q in I.reshape(-1, 3):
        a, b, c = t[q]; lo_, hi_ = np.maximum(np.floor(t[q].min(0)).astype(int), 0), np.minimum(np.ceil(t[q].max(0)).astype(int), S - 1); X, Y = np.meshgrid(np.arange(lo_[0], hi_[0] + 1), np.arange(lo_[1], hi_[1] + 1)); d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9: continue
        u, w = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d, ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d; ok = (u > -0.3) & (w > -0.3) & (u + w < 1.3); at[Y[ok], X[ok]] = P[q[0]] + u[ok][:, None] * (P[q[1]] - P[q[0]]) + w[ok][:, None] * (P[q[2]] - P[q[0]])
    return at
at = spots(size); round_ = np.degrees(np.arctan2(at[..., 0], at[..., 2])); off = np.zeros((size, size), bool)
for a0, a1, y0, y1 in MARKS:
    for way in (0, 180): off |= (np.abs((round_ - way - (a0 + a1) / 2 + 180) % 360 - 180) < (a1 - a0) / 2) & (at[..., 1] > y0) & (at[..., 1] < y1)
for name, slot, good in (("base", pbr["baseColorTexture"], 90), ("nor", mat["normalTexture"], 90), ("mr", pbr["metallicRoughnessTexture"], 82)):
    im = cv2.imdecode(np.frombuffer(view(doc["images"][doc["textures"][slot["index"]]["source"]]["bufferView"]), np.uint8), cv2.IMREAD_COLOR); print(name, im.shape)
    if im.shape[0] != size: im = cv2.resize(im, (size, size), interpolation=cv2.INTER_AREA)
    if name == "base": f = im.astype("f4"); off &= (f.max(-1) - f.min(-1) < 60) & (np.hypot(at[..., 0], at[..., 2]) > 0.2); much = f.mean(-1); dark = np.median(f[off & (much < np.percentile(much[off], 45))], 0); worn = off & (much > dark.mean() * 1.12); worn = cv2.dilate(worn.astype("u1"), np.ones((3, 3))) > 0; worn &= off; print("marks", off.sum(), worn.sum(), dark)
    if name == "base": im[worn] = np.clip(dark + np.random.default_rng(3).normal(0, 2.5, (worn.sum(), 1)), 0, 255)
    if name == "nor": im[worn] = (255, 128, 128)
    cv2.imwrite(f"{out}-{name}.webp", im, [cv2.IMWRITE_WEBP_QUALITY, good])
places = np.zeros((len(P), 4), "<u2"); places[:, :3] = np.round((P - low) / wide * 65535); ways = np.zeros((len(P), 4), "i1"); ways[:, :3] = np.round(N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6) * 127); marks = np.round(np.clip(UV, 0, 1) * 65535).astype("<u2"); print("uv", UV.min(), UV.max())
head = json.dumps({"points": len(P), "corners": len(I), "low": low.round(5).tolist(), "wide": round(wide, 5), "parts": [len(I)]}).encode(); head += b" " * (-len(head) % 4)
open(f"{out}.bin", "wb").write(struct.pack("<I", len(head)) + head + places.tobytes() + ways.tobytes() + marks.tobytes() + I.astype("<u4" if len(P) > 65535 else "<u2").tobytes()); print("points", len(P), "triangles", len(I) // 3, "size", np.ptp(P, 0))
