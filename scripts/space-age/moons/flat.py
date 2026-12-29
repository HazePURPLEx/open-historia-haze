# python -I flat.py <a ball.glb> <out.webp> [width]   Lays the colours of a ball out flat, north on top, what looks along +z in the middle.
import io, json, struct, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
Image.MAX_IMAGE_PIXELS = None
src, out, wide = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1536
b = open(src, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 28 + n; view = lambda i: j["bufferViews"][i]
def take(k, c): a = j["accessors"][k]; t = {5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]; return np.frombuffer(b, t, a["count"] * c, o + view(a["bufferView"]).get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, c)
it = j["meshes"][0]["primitives"][0]; P, U, F = take(it["attributes"]["POSITION"], 3), take(it["attributes"]["TEXCOORD_0"], 2), take(it["indices"], 1).reshape(-1, 3).astype(int)
v = view(j["images"][0]["bufferView"]); C = np.asarray(Image.open(io.BytesIO(b[o + v["byteOffset"]:o + v["byteOffset"] + v["byteLength"]])).convert("RGB")).astype(np.float32); h, w = C.shape[:2]
high = wide // 2; total = np.zeros((high, wide, 3), np.float64); count = np.zeros((high, wide)); dice = np.random.default_rng(1)
for _ in range(12):   # (Thrown at it at random, a few hundred times to each of its faces, and what falls on one dot goes together.)
    a = dice.random((len(F), 120, 2)); m = a.sum(2) > 1; a[m] = 1 - a[m]; mix = lambda T: (T[F][:, None, 0] + (T[F][:, None, 1] - T[F][:, None, 0]) * a[..., :1] + (T[F][:, None, 2] - T[F][:, None, 0]) * a[..., 1:]).reshape(-1, T.shape[1])
    p, u = mix(P), mix(U); p = p / np.linalg.norm(p, axis=1, keepdims=True); x = ((np.arctan2(p[:, 0], p[:, 2]) / (2 * np.pi) + 0.5) * wide).astype(int) % wide; y = ((0.5 - np.arcsin(p[:, 1].clip(-1, 1)) / np.pi) * high).astype(int).clip(0, high - 1); c = C[(u[:, 1] * h).astype(int).clip(0, h - 1), (u[:, 0] * w).astype(int).clip(0, w - 1)]
    at = y * wide + x; count += np.bincount(at, minlength=high * wide).reshape(high, wide)
    for k in range(3): total[..., k] += np.bincount(at, c[:, k], minlength=high * wide).reshape(high, wide)
soft = np.stack([gaussian_filter(total[..., k], 1.2, mode="wrap") for k in range(3)], -1) / np.maximum(gaussian_filter(count, 1.2, mode="wrap"), 1e-3)[..., None]; own = np.where(count[..., None] > 0, total / np.maximum(count, 1)[..., None], soft)
Image.fromarray(own.clip(0, 255).astype(np.uint8)).save(out, quality=84, method=6); print("empty", int((count == 0).sum()), "of", high * wide)
