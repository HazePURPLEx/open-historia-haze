# Open Historia — the maps of Alpha Centauri IV from the owner's own ball © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 bake.py <ball.png> <folder>      ball.png: from giants/from-ball.py, 4096 wide
# Writes base.webp (its bare land, the clouds painted on it taken off), heights.webp and rivers.webp, as Game/Space/world/worldMaps.js reads them.
# The seas and the clouds are the game's own, so that they move: here is only where the water lies.
# The ball is turned so that every place one can land on it (runtime/space/age/spots.js) is dry, and the three by the shore are by a shore.
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

Image.MAX_IMAGE_PIXELS = None
W, H, SEA, TILT, AXIS, ROUND = 2048, 1024, -1900.0, np.radians(18.19631301304752), 5.469855293663628, 1.8910686256974316
ball, out = Image.open(sys.argv[1]).convert("RGB"), sys.argv[2]; os.makedirs(out, exist_ok=True)
src = np.asarray(ball).astype(np.float32); h, w = src.shape[:2]
lat, lon = np.meshgrid(np.pi / 2 - (np.arange(H) + .5) / H * np.pi, (np.arange(W) + .5) / W * 2 * np.pi - np.pi, indexing="ij")
p = np.stack([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)], -1)
u = np.array([np.cos(AXIS), 0, np.sin(AXIS)]); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); T = np.eye(3) + np.sin(TILT) * K + (1 - np.cos(TILT)) * K @ K
Y = np.array([[np.cos(ROUND), 0, np.sin(ROUND)], [0, 1, 0], [-np.sin(ROUND), 0, np.cos(ROUND)]]); q = p @ (T @ Y).T
at = [(np.pi / 2 - np.arcsin(np.clip(q[..., 1], -1, 1))) / np.pi * h - .5, (np.arctan2(q[..., 0], q[..., 2]) / (2 * np.pi) + .5) * w - .5]
soft_src = nd.gaussian_filter(src, (w / W / 2.4, w / W / 2.4, 0), mode=("nearest", "wrap", "nearest"))
a = np.stack([nd.map_coordinates(soft_src[..., c], at, order=1, mode="grid-wrap") for c in range(3)], -1)

# (Everything is smoothed as wide near the poles as elsewhere, by smoothing it on the ball: a step at a time, wider to the sides the nearer the pole.)
def soft(x, r):
    x = nd.gaussian_filter1d(x, r, axis=0, mode="nearest"); o = np.empty_like(x)
    for y in range(H): o[y] = nd.gaussian_filter1d(x[y], min(W / 6, r / max(.02, np.cos(lat[y, 0]))), axis=0, mode="wrap")
    return o
r, g, b = a[..., 0], a[..., 1], a[..., 2]; most, least = a.max(-1), a.min(-1)
land, sea = r > b + 20, b > r + 34; wet = soft(sea.astype(float), 5) / (soft((land | sea).astype(float), 5) + 1e-6); wet = np.where(land, 0, np.where(sea, 1, wet)); wet = soft(wet, 1.1)
# (Bays, from the nearest coast to where one lands by the shore: two or three degrees are a hundred miles.)
ragged = soft(np.random.default_rng(7).standard_normal((H, W)), 1.6) * 5
for lng, up in ((83.6, -19.1), (-23.3, -34.4), (-80.9, 25.1)):
    i, j = (lng + 180) / 360 * W, (90 - up) / 180 * H; ys, xs = np.nonzero(wet > .5); d = np.hypot((xs - i) * np.cos(np.radians(up)), ys - j); k = d.argmin(); far_ = d[k]; to = np.array([xs[k] - i, ys[k] - j]); X, Y_ = np.meshgrid(np.arange(W) - i, np.arange(H) - j)
    t = np.clip((X * to[0] + Y_ * to[1]) / (to @ to), 2.6 / far_, 1.5); off_ = np.hypot(X - to[0] * t, Y_ - to[1] * t); wet = np.maximum(wet, np.clip(1 - (off_ - ragged) / (3.2 + 7 * t), 0, 1) * 1.0 * (off_ < 30))
under = wet > .5
def far(mask):  # How far each point is from the nearest one that isn't in `mask`, in degrees.
    wide = np.concatenate([mask] * 3, 1); d = nd.distance_transform_edt(wide)[:, W:2 * W]; return np.minimum(d, 400) * 180 / H
inn, off = soft(far(under), 1.2), soft(far(~under), 1.2)

# The land without its clouds: whatever is pale and grey there is filled in from what lies round it.
grey = most - least; cloudy = np.clip((most - 190) / 30, 0, 1) * np.clip((62 - grey) / 22, 0, 1); good = (land & (cloudy < .25)).astype(float); good = np.where(nd.binary_erosion(good > 0, iterations=1), 1.0, 0.0)
filled, trust = np.zeros_like(a), np.zeros((H, W))
for k in (2, 5, 12, 30, 80, 200):
    n = soft(good, k); part = np.clip(n * 4, 0, 1) * (1 - trust)
    for c in range(3): filled[..., c] += part * soft(a[..., c] * good, k) / (n + 1e-6)
    trust += part
filled /= np.maximum(trust, 1e-3)[..., None]; clean = soft(good, 1.0); clean = np.clip(clean * 1.6 - .6, 0, 1)[..., None]
light = a.mean(-1); grain = light - soft(light * good, 6) / (soft(good, 6) + .05); rng = np.random.default_rng(4); own = soft(rng.standard_normal((H, W)), 1.0) * 14 + soft(rng.standard_normal((H, W)), 3) * 34
base = a * clean + (filled + own[..., None]) * (1 - clean)
# (Under water lies pale sand, darker further out.)
sand, floor = np.array([196., 158, 128]), np.array([86., 70, 62]); deep = np.clip(inn / 9, 0, 1)[..., None]; base = base * (1 - soft(under.astype(float), 1.5)[..., None]) + (sand * (1 - deep) + floor * deep) * soft(under.astype(float), 1.5)[..., None]
# (Redder and with more between its light and its dark than on the ball, whose light is painted on it.)
mean = base.mean(-1, keepdims=True); base = np.where(under[..., None], base, (mean + (base - mean) * 1.12 - 128) * 1.1 + 116 + np.array([5., 0, -4])); base = np.clip(base, 0, 255)

# Heights: its coasts are where they are seen, dark rock stands high, and the sea is deepest far from land.
dark = soft(255 - filled.mean(-1), 2.5); dark = (dark - np.percentile(dark[~under], 5)) / np.ptp(np.percentile(dark[~under], [5, 97])); dark = np.clip(dark, 0, 1.2)
rough = np.clip(np.abs(soft(np.abs(np.where(good > 0, grain, 0)), 5)) / 9, 0, 1)
up = SEA + 40 + 1500 * (1 - np.exp(-off / 9)) + (3600 * dark ** 1.7 + 900 * rough) * np.clip(off / 5, 0, 1) - np.clip(grain, -25, 25) * -14 * np.clip(off / 3, 0, 1)
# (Table mountains and the canyons between them, a few points of the map across: the ground on foot is as wild as the map is steep, and these are why its shores have cliffs.)
rock = np.random.default_rng(11).standard_normal((4, H, W)); ridges = sum(m * soft(x, k) / soft(x, k).std() for x, k, m in zip(rock, (1.6, 3.2, 7, 22), (.55, .7, .6, .5))); tables = 1 / (1 + np.exp(-(ridges - .35) * 6)); up += (1250 * tables + 260 * np.clip(ridges, -1, 1)) * np.clip(off / .9, 0, 1) ** .7; up = np.maximum(up, SEA + 18)
# (No shore is like the next: here it falls away at once, there it stays shallow for a hundred miles, and small bays are shallow all over.)
shelf = np.random.default_rng(23).standard_normal((3, H, W)); shelf = sum(m * soft(x, k) / soft(x, k).std() for x, k, m in zip(shelf, (4, 12, 34), (.35, .7, .8))); open_ = np.clip(nd.maximum_filter(inn, 40, mode="wrap") / 14, 0, 1)
fall = np.clip(5.5 * np.exp(shelf * 1.05) * (1.9 - open_), 1.1, 34); down = SEA - 30 - 160 * np.clip(3 - fall, 0, 2) * np.clip(inn / .6, 0, 1) - 4300 * (1 - np.exp(-(inn / fall) ** 1.15)); metres = np.clip(np.where(under, down, np.maximum(up, SEA + 25)), -7900, 12000); metres = np.where(np.minimum(inn, off) < 1, soft(metres, .8), metres)
n = np.clip(np.round((metres + 8000) / 8), 0, 4095).astype(int)
damp = np.clip(1 - off / 7, 0, 1) * .55 + soft((1 - good) * ~under, 8) * .25; flat = np.zeros((H, W)); full = np.full((H, W), 255.)
save = lambda name, *rows, **how: Image.fromarray(np.stack(rows, -1).round().clip(0, 255).astype(np.uint8)).save(f"{out}/{name}.webp", **how)
save("base", *[base[..., c] for c in range(3)], quality=88, method=6)
save("heights", (n >> 4).astype(float), (n & 15) * 17., flat, lossless=True, method=6)
save("rivers", flat, damp * 255, flat, quality=80, method=6)
c = np.cos(lat); print("sea", round(float((under * c).sum() / c.sum()), 3), "highest", metres.max())
