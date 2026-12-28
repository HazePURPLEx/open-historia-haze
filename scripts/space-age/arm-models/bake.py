"""Makes a weapon the owner found (a Meshy .glb of hundreds of thousands of triangles) light enough to be held in the game: python3 bake.py <weapon> <file.glb> <folder to write to>
Needs numpy, numba, scipy, opencv-python-headless, pillow, xatlas, embreex, trimesh, and node with meshoptimizer. What it knows of each weapon is in weapons.py.
Every shape that is lost with the triangles is kept in a map of the way each spot faces, in the weapon's own directions, so no tangents are needed. How the game reads it: src/Game/Space/arms/made.js."""
import json, os, struct, sys
import cv2, numpy as np
from lay import filled, light, paint, reach, write, SIZE
from weapons import WEAPONS

name, glb, out = sys.argv[1:4]
W = WEAPONS[name]
raw = open(glb, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; doc = json.loads(raw[20:20 + n]); blob = raw[28 + n:]


def view(k):
    v = doc["bufferViews"][k]; return blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]


def accessor(k):
    a = doc["accessors"][k]; kind = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
    return np.frombuffer(view(a["bufferView"]), kind, a["count"] * w, a.get("byteOffset", 0)).reshape(-1, w)


def picture(slot, size):
    im = cv2.imdecode(np.frombuffer(view(doc["images"][doc["textures"][slot["index"]]["source"]]["bufferView"]), np.uint8), cv2.IMREAD_COLOR)[:, :, ::-1]
    return im if im.shape[0] == size else cv2.resize(im, (size, size), interpolation=cv2.INTER_AREA if im.shape[0] > size else cv2.INTER_LINEAR)


BIG = 4096
prim = doc["meshes"][0]["primitives"][0]; mat = doc["materials"][0]; pbr = mat["pbrMetallicRoughness"]
P, N, UV, I = accessor(prim["attributes"]["POSITION"]).astype(np.float64), accessor(prim["attributes"]["NORMAL"]).astype(np.float64), accessor(prim["attributes"]["TEXCOORD_0"]).astype(np.float64), accessor(prim["indices"]).reshape(-1, 3).astype(np.int64)
colour, surface, bumps = picture(pbr["baseColorTexture"], BIG).copy(), picture(pbr["metallicRoughnessTexture"], BIG).copy(), picture(mat["normalTexture"], BIG)


def mix(values, who, u, v, spots):
    t = I[who[spots]]; a, b = u[spots][:, None], v[spots][:, None]; return values[t[:, 0]] * a + values[t[:, 1]] * b + values[t[:, 2]] * (1 - a - b)


# Where each spot of the pictures lies on the weapon, and which way it faces: the shape's own way, and the bumps on it.
who, u, v = paint(UV * BIG, I, np.zeros(len(P)), BIG, BIG); spots = who >= 0
at = np.zeros((BIG, BIG, 3), np.float32); at[spots] = mix(P, who, u, v, spots); plain = np.zeros((BIG, BIG, 3), np.float32); plain[spots] = mix(N, who, u, v, spots); plain /= np.maximum(np.linalg.norm(plain, axis=2, keepdims=True), 1e-9)
e1, e2, d1, d2 = P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]], UV[I[:, 1]] - UV[I[:, 0]], UV[I[:, 2]] - UV[I[:, 0]]; det = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; det = np.where(np.abs(det) < 1e-18, 1e-18, det)[:, None]
along, down = (e1 * d2[:, 1:] - e2 * d1[:, 1:]) / det, (e2 * d1[:, :1] - e1 * d2[:, :1]) / det
n_ = plain[spots]; t_ = along[who[spots]]; t_ = t_ - n_ * (t_ * n_).sum(1, keepdims=True); t_ /= np.maximum(np.linalg.norm(t_, axis=1, keepdims=True), 1e-9); up = -down[who[spots]]; b_ = np.cross(n_, t_); b_ *= np.sign((b_ * up).sum(1, keepdims=True)); m = bumps[spots].astype(np.float32) / 127.5 - 1
faces = np.zeros((BIG, BIG, 3), np.float32); q = t_ * m[:, :1] + b_ * m[:, 1:2] + n_ * np.maximum(m[:, 2:], 0.05); faces[spots] = q / np.linalg.norm(q, axis=1, keepdims=True); del n_, t_, b_, m, q, up
print("laid out")

SIDES = dict(left=((0, 1), 2, 1), right=((0, 1), 2, -1), top=((0, 2), 1, 1))


def inside(box, side):
    (a, b), out_, sign = SIDES[side]; return spots & (at[..., a] > box[0]) & (at[..., a] < box[2]) & (at[..., b] > box[1]) & (at[..., b] < box[3]) & (plain[..., out_] * sign > 0.45)


# Lettering comes off: the place is looked at straight from the side, what is around it is carried over it, and that goes back into the pictures.
FINE = 2600
for side, boxes in W["clean"].items():
    (a, b), out_, sign = SIDES[side]
    for box in boxes:
        pad = 0.02; lo = np.array([box[0] - pad, box[1] - pad]); wide, high = [int((box[k + 2] - box[k] + 2 * pad) * FINE) for k in (0, 1)]
        xy = (P[:, [a, b]] - lo) * FINE; near = (xy[I].max(1) > 0).all(1) & (xy[I].min(1) < [wide, high]).all(1) & (N[I[:, 0], out_] * sign > 0.2)
        J = I[near]; w2, u2, v2 = paint(xy, J, P[:, out_] * sign, high, wide); ok = w2 >= 0; T = J[np.maximum(w2, 0)]; A, B = u2[..., None], v2[..., None]; uv = UV[T[..., 0]] * A + UV[T[..., 1]] * B + UV[T[..., 2]] * (1 - A - B)
        mx, my = (uv[..., 0] * BIG - 0.5).astype(np.float32), (uv[..., 1] * BIG - 0.5).astype(np.float32); look = lambda im: cv2.remap(im, mx, my, cv2.INTER_LINEAR)
        c, s, f = look(colour), look(surface), look(((faces + 1) * 127.5).astype(np.uint8)); bad = np.zeros((high, wide), np.uint8); p = int(pad * FINE); bad[p:high - p, p:wide - p] = 255
        core = bad > 0; ring = ok & ~core; grey = cv2.cvtColor(c, cv2.COLOR_RGB2GRAY).astype(np.float32); base = np.median(grey[ring]) if ring.any() else 0
        bad[~ok] = 255; new = [cv2.inpaint(im, bad, 5, cv2.INPAINT_TELEA) for im in (c, s, f)]
        # (The grain of what is round it, so that the place doesn't look rubbed clean.)
        grain = (c.astype(np.float32) - cv2.GaussianBlur(c, (0, 0), 6))[ring]; noise = float(np.clip(np.percentile(np.abs(grain), 60), 0, 4)); rough = np.random.default_rng(7).normal(0, noise, (high, wide, 1)); new[0] = np.clip(cv2.GaussianBlur(new[0], (0, 0), 3) + cv2.GaussianBlur(rough, (0, 0), 1)[..., None] * 1.6, 0, 255).astype(np.uint8); new[1], new[2] = cv2.GaussianBlur(new[1], (0, 0), 3), cv2.GaussianBlur(new[2], (0, 0), 3)
        hit = inside(box, side); X, Y = ((at[hit][:, [a, b]] - lo) * FINE - 0.5).astype(np.float32).T; back = lambda im: cv2.remap(im, X.reshape(-1, 1).copy(), Y.reshape(-1, 1).copy(), cv2.INTER_LINEAR)[:, 0] if len(X) < 32000 else np.concatenate([cv2.remap(im, X[k:k + 32000].reshape(-1, 1).copy(), Y[k:k + 32000].reshape(-1, 1).copy(), cv2.INTER_LINEAR)[:, 0] for k in range(0, len(X), 32000)])
        colour[hit], surface[hit] = back(new[0]), back(new[1]); way = back(new[2]).astype(np.float32) / 127.5 - 1; faces[hit] = way / np.linalg.norm(way, axis=1, keepdims=True)
if W["screens"]:
    for side, view_ in W["screen_at"].items():
        xs = [view_(*p, *p) for p in W["screens"][side]]; box = [min(q[0] for q in xs) - 0.006, min(q[1] for q in xs) - 0.006, max(q[0] for q in xs) + 0.006, max(q[1] for q in xs) + 0.006]; hit = inside(box, side) & (colour.max(2) < 60) | inside([box[0] + 0.03, box[1] + 0.008, box[2] - 0.03, box[3] - 0.008], side); colour[hit] = 5; surface[hit] = [255, 40, 0]
if "dark" in W:
    x0, y0, x1, y1 = W["dark"]; rgb = colour / 255.0; hit = spots & (at[..., 0] > x0) & (at[..., 0] < x1) & (at[..., 1] > y0) & (at[..., 1] < y1) & (rgb[..., 2] > rgb[..., 0] * 1.35) & (rgb[..., 2] > 0.12); colour[cv2.dilate(hit.astype(np.uint8), np.ones((7, 7))) > 0] = [26, 28, 31]
print("lettering off")

# What shines by itself.
rgb = cv2.GaussianBlur(colour, (0, 0), 1).astype(np.float32) / 255; shine = W["glow"](rgb[..., 0], rgb[..., 1], rgb[..., 2]) & spots
for side, boxes in W["dull"].items():
    for box in boxes: shine &= ~inside(box, side)
glow = np.where(shine[..., None], colour, 0).astype(np.uint8)

# Into the game's directions (x right, y up, z back) and metres, and apart into what moves.
S, (hx, hy) = W["scale"] / 1000, W["hold"]
own = np.stack([-P[:, 2] * S, (P[:, 1] - hy) * S, (P[:, 0] - hx) * S], 1).astype(np.float32); turned = np.stack([-faces[..., 2], faces[..., 1], faces[..., 0]], 2)
mid = P[I].mean(1); X, Y, Z = mid.T; line = lambda pts: np.interp(X, [p[0] for p in pts], [p[1] for p in pts]); a, b, c, d, e = W["trigger"]; trigger = (X > a) & (X < c) & (Y > b) & (Y < d) & (np.abs(Z) < e)
f = W["foot"]; mag = (Y < line(f)) & (X > f[0][0]) & (X < f[-1][0]) & (Y < -0.2); a, b, c, d, e = W["hood"]; slide = (Y > line(W["seam"])) & ((np.abs(Z) < W["wide"]) | (Y > line(W["seam"]) + 0.03)) & ~((X < W["barrel"][0]) & (np.hypot(Y - W["barrel"][1], Z) < W["barrel"][2])) & ~((X > a) & (X < c) & (Y > b) & (np.abs(Z) < e))
part = np.where(trigger, 2, np.where(mag, 3, np.where(slide, 1, 0)))
os.makedirs(out, exist_ok=True); told, data, low = light(own, I, part, ["body", "slide", "trigger", "mag"], W["many"])
# Every spot of the new pictures: where it lies on the light one, and from there straight to the full one and to what its pictures say there.
colour, surface, glow, turned = filled(colour, spots, BIG), filled(surface, spots, BIG), filled(glow, spots, BIG), filled(turned, spots, BIG, True).astype(np.float32) / 127.5 - 1
new = dict(colour=np.zeros((SIZE, SIZE, 3), np.uint8), faces=np.zeros((SIZE, SIZE, 3), np.float32), surface=np.zeros((SIZE, SIZE, 3), np.uint8), glow=np.zeros((SIZE, SIZE, 3), np.uint8)); full = np.zeros((SIZE, SIZE), bool)
for k, one in enumerate(low):
    seen, tri, bary = reach(own, I[part == k], one); T = I[part == k][tri]; uv = (UV[T] * bary[..., None]).sum(1); full |= seen
    mx, my = ((uv[:, q] * BIG - 0.5).astype(np.float32) for q in (0, 1)); fill = lambda im: np.concatenate([cv2.remap(im, mx[q:q + 32000].reshape(-1, 1).copy(), my[q:q + 32000].reshape(-1, 1).copy(), cv2.INTER_LINEAR)[:, 0] for q in range(0, len(mx), 32000)])
    new["colour"][seen], new["surface"][seen], new["glow"][seen] = fill(colour), fill(surface), fill(glow); way = fill(turned); new["faces"][seen] = way / np.maximum(np.linalg.norm(way, axis=1, keepdims=True), 1e-6)
pivot = own[np.unique(I[trigger])]; told["pivot"] = [0, round(float(pivot[:, 1].max()), 5), round(float(np.median(pivot[pivot[:, 1] > np.percentile(pivot[:, 1], 90)][:, 2])), 5)]
if W["screens"]:
    told["screens"] = {}
    for side, corners in W["screens"].items():
        sign = SIDES[side][2]; pts = []; box = [W["screen_at"][side](*p, *p)[:2] for p in corners]; cx, cy = np.mean(box, 0); hit = inside([cx - 0.07, cy - 0.025, cx + 0.07, cy + 0.025], side); q = at[hit]; fit = np.linalg.lstsq(np.c_[q[:, :2], np.ones(len(q))], q[:, 2], rcond=None)[0]
        for x, y in box: z = fit @ [x, y, 1] + sign * 0.004; pts.append([round(float(t), 5) for t in (-z * S, (y - hy) * S, (x - hx) * S)])
        told["screens"][side] = pts

write(out, name, told, data, full, new)
