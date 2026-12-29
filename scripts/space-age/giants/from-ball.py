# Open Historia: the clouds of a giant that came as a 3D ball, laid out flat for public/space/giants/. (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# The ball itself isn't used in the game: only the colour of each place on it, west to east from 180 degrees, north down. The seams of its picture are closed from the colours beside them.
#   python3 scripts/space-age/giants/from-ball.py ball.glb 4096 out.webp
# Needs numpy, scipy and Pillow.
import io
import json
import struct
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, map_coordinates

Image.MAX_IMAGE_PIXELS = None
source, W, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
H, TWICE = W // 2, 2

with open(source, "rb") as file:
    file.read(12); size, _ = struct.unpack("<II", file.read(8)); its = json.loads(file.read(size)); file.read(8); data = file.read()


def view(n):
    one = its["bufferViews"][n]; at = one.get("byteOffset", 0); return data[at:at + one["byteLength"]]


def numbers(n):
    one = its["accessors"][n]; wide = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[one["type"]]; kind = {5123: "<u2", 5125: "<u4", 5126: "<f4"}[one["componentType"]]
    return np.frombuffer(view(one["bufferView"]), kind, one["count"] * wide, one.get("byteOffset", 0)).reshape(-1, wide)


part = its["meshes"][0]["primitives"][0]; place = numbers(part["attributes"]["POSITION"]).astype(np.float64); on = numbers(part["attributes"]["TEXCOORD_0"]).astype(np.float64); three = numbers(part["indices"]).reshape(-1, 3)
look = its["materials"][part["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]; picture = Image.open(io.BytesIO(view(its["images"][its["textures"][look]["source"]]["bufferView"]))).convert("RGB")
# (Never finer than what is wanted of it: averaged down first, or its grain would shimmer.)
wanted = 4096 if W <= 4096 else picture.width; picture = np.asarray(picture.resize((wanted, wanted), Image.LANCZOS) if picture.width > wanted else picture, np.float32)

# --- Every small three-cornered piece, as it lies on a sheet, filled with where it is on its picture. Three sheets: the map itself, and one looked at from straight over each pole, where a map is all stretch.
way = place / np.linalg.norm(place, axis=1, keepdims=True); lat = np.degrees(np.arcsin(np.clip(way[:, 1], -1, 1))); lng = np.degrees(np.arctan2(way[:, 0], way[:, 2]))
CAP = 74


def laid(X, Y, w, h, round_, which):
    where = np.full((h, w, 2), np.nan, np.float32)
    for a, b, c in three[which]:
        xs, ys = X[[a, b, c]].copy(), Y[[a, b, c]]
        if round_ and xs.max() - xs.min() > w / 2: xs[xs < w / 2] += w
        area = (xs[1] - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (ys[1] - ys[0])
        if abs(area) < 1e-9: continue
        x0, x1, y0, y1 = int(np.floor(xs.min() - .5)), int(np.ceil(xs.max() + .5)), max(0, int(np.floor(ys.min() - .5))), min(h - 1, int(np.ceil(ys.max() + .5)))
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        k1 = ((gx - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (gy - ys[0])) / area; k2 = ((xs[1] - xs[0]) * (gy - ys[0]) - (gx - xs[0]) * (ys[1] - ys[0])) / area; k0 = 1 - k1 - k2
        inside = (k0 >= -1e-4) & (k1 >= -1e-4) & (k2 >= -1e-4)
        if inside.any(): where[gy[inside].astype(int), gx[inside].astype(int) % w] = k0[inside, None] * on[a] + k1[inside, None] * on[b] + k2[inside, None] * on[c]
    got = ~np.isnan(where[..., 0]); at = [np.where(got, where[..., 1], 0) * wanted - .5, np.where(got, where[..., 0], 0) * wanted - .5]
    sheet = np.stack([map_coordinates(picture[..., k], at, order=1, mode="nearest") for k in range(3)], -1)
    if not got.all(): near = distance_transform_edt(~got, return_distances=False, return_indices=True); sheet = sheet[near[0], near[1]]
    return sheet


high = np.abs(lat)[three].max(1); w, h = W * TWICE, H * TWICE
flat = laid((lng + 180) / 360 * w, (90 - lat) / 180 * h, w, h, True, high < 85).reshape(H, TWICE, W, TWICE, 3).mean((1, 3))
SIDE = W // 2; la = np.radians(90 - (np.arange(H) + .5) / H * 180); lo = np.radians((np.arange(W) + .5) / W * 360 - 180)
for up in (1, -1):
    rows = np.nonzero(up * np.degrees(la) > CAP)[0]; far = np.sin(np.radians(90 - CAP + 4)); half = SIDE / 2
    sheet = laid(half + way[:, 0] / far * half, half + way[:, 2] / far * half, SIDE, SIDE, False, (up * lat)[three].min(1) > CAP - 3)
    y, x = np.meshgrid(la[rows], lo, indexing="ij"); at = [half + np.cos(y) * np.cos(x) / far * half - .5, half + np.cos(y) * np.sin(x) / far * half - .5]
    k = np.clip((up * np.degrees(y) - CAP) / 3, 0, 1)[..., None]; flat[rows] = flat[rows] * (1 - k) + np.stack([map_coordinates(sheet[..., n], at, order=1, mode="nearest") for n in range(3)], -1) * k

# --- At the poles a flat map is all stretch: each row is made as smooth as the ball is there, so that no star of lines shows from far off.
for row in range(H):
    much = int(min(W / 2, 0.7 / max(1e-3, np.cos((0.5 - (row + 0.5) / H) * np.pi))))
    if much > 1: wide = 2 * (much // 2) + 1; line = np.concatenate([flat[row, -wide:], flat[row], flat[row, :wide]]); sums = np.cumsum(np.concatenate([np.zeros((1, 3)), line]), 0); flat[row] = ((sums[wide:] - sums[:-wide]) / wide)[wide // 2 + 1:][:W]
Image.fromarray(np.clip(flat + .5, 0, 255).astype(np.uint8)).save(out, quality=86, method=6)
