# Open Historia — the maps of the sulphur moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 bake.py <folder>      (needs numpy and Pillow; made for public/space/worlds/sulphur)
# Writes base.webp (its colours; the fourth of them: what glows by itself, as in Game/Space/zoom/madeMaps.js) and heights.webp, as Game/Space/world/worldMaps.js reads them.
import os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

W, H, ROWS = 2048, 1024, 64
def ss(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def lay(c, to, t): return c + (np.asarray(to, np.float32) - c) * t[..., None]
def h3(i): # i: whole numbers, [..., 3]
    q = i.astype(np.int64).astype(np.uint32); n = q[..., 0] * np.uint32(374761393) + q[..., 1] * np.uint32(668265263) + q[..., 2] * np.uint32(2147483647); n = (n ^ (n >> np.uint32(13))) * np.uint32(1274126177); return ((n ^ (n >> np.uint32(16))) >> np.uint32(8)).astype(np.float32) / 16777216
def n3(p):
    i = np.floor(p); f = p - i; f = f * f * (3 - 2 * f); i = i.astype(np.int64); o = lambda a, b, c: h3(i + np.array([a, b, c])); x, y, z = f[..., 0], f[..., 1], f[..., 2]
    return mix(mix(mix(o(0, 0, 0), o(1, 0, 0), x), mix(o(0, 1, 0), o(1, 1, 0), x), y), mix(mix(o(0, 0, 1), o(1, 0, 1), x), mix(o(0, 1, 1), o(1, 1, 1), x), y), z)
def f3(p, k):
    a, s, n = .5, 0, 0
    for _ in range(k): s = s + a * n3(p); n += a; p = p * 2.03 + 5; a *= .5
    return s / n
def push(p, k, n): return np.stack([f3(p * k[0], n), f3(p * k[0] + k[1], n), f3(p * k[0] + k[2], n)], -1) - .5
def hill(p): return f3((p + .35 * push(p, (1.3, 7, 13), 3)) * 2.1, 8)
def spots(p, few, least, more): # Lone things, one here and there: how far off the nearest is, counted in its own width, and its own two throws.
    i = np.floor(p).astype(np.int64); f = p - i; best = np.full(p.shape[:-1], 9., np.float32); own = np.zeros(p.shape[:-1] + (2,), np.float32)
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for z in (-1, 0, 1):
                c = np.array([x, y, z]); at = i + c; r = np.stack([h3(at), h3(at + np.array([71, 3, 11])), h3(at + np.array([5, 97, 29]))], -1); d = np.linalg.norm(c + .2 + .6 * r - f, axis=-1) / (least + more * r[..., 0] ** 2); d = np.where(h3(at + 31) > few, 9, d); near = d < best; best = np.where(near, d, best); own = np.where(near[..., None], np.stack([h3(at + 53), h3(at + 91)], -1), own)
    return best, own
def part(rows):
    lat = np.pi / 2 - (rows + .5) / H * np.pi; lon = (np.arange(W) + .5) / W * 2 * np.pi - np.pi; la, lo = np.meshgrid(lat, lon, indexing="ij"); p = np.stack([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)], -1).astype(np.float32)
    h, torn, fine = hill(p), f3(p * 24, 5) - .5, f3(p * 70, 4) - .5; bent = p + .10 * push(p, (6, 3, 7), 5); wide = f3(bent * 2.6 + 9, 6); mid = f3(bent * 7 + 21, 6)
    # Provinces: sulphur, the frost that falls back on it, and what the heat has turned to rust; towards the poles it is dark and brown.
    col = lay(np.broadcast_to(np.float32([.80, .60, .20]), p.shape), [.62, .35, .10], ss(.47, .64, wide + torn * .22)); col = lay(col, [.88, .81, .57], ss(.50, .63, mid + torn * .30 + fine * .12) * .85); col = lay(col, [.55, .50, .20], ss(.54, .68, f3(bent * 4.1 + 50, 5) + torn * .2) * .45)
    cold = ss(.70, .97, np.abs(p[..., 1]) + torn * .30 + (mid - .5) * .25); col = lay(col, [.34, .19, .10], cold * .78)
    # Lakes of lava, large and small, each sunk into the plain; round many of them a ring that their fountains have laid, red or white, and black tongues of what ran over.
    high = (h - .5) * 3600 + torn * 130; fire = np.zeros(h.shape, np.float32)
    for scale, few, least, more, deep, move, rings in ((5.2, .30, .075, .10, 1900, 0, 1), (11.5, .32, .070, .10, 1300, 7, .75), (25., .22, .075, .13, 900, 19, .12)):
        q = (p + (.030 / scale * 5.2) * push(p, (scale * 2.2, 5, 11), 4)) * scale + move; d, own = spots(q, few, least, more); d = d + torn * .55 + fine * .35; ring = own[..., 0]
        red = np.exp(-((d - 1.9 - ring) / .85) ** 2) * (ring < .42 * rings) + .8 * np.exp(-np.maximum(0, d - 1) / .55); col = lay(col, [.50, .13, .045], np.clip(red * (.70 + .9 * torn), 0, .88)); col = lay(col, [.93, .90, .78], np.clip(np.exp(-((d - 2.4 - own[..., 1]) / (.55 + .5 * own[..., 1])) ** 2) * (ring > 1 - .34 * rings) * (.62 + 1.6 * torn + 1.2 * fine), 0, .8))
        run = ss(.55, .60, f3(bent * scale * 3.1 + 70, 5) + .16 * (1.5 - d)) * ss(2.9, 1.0, d); col = lay(col, [.085, .066, .055], run * .9)
        in_ = ss(1.04, .94, d); col = lay(col, [.050, .042, .040], in_); high = high - deep * (.55 * ss(1.08, .97, d) + .45 * ss(.86, .76, d)) + run * 60; fire = np.maximum(fire, in_ * (own[..., 1] > .35) * np.clip(np.exp(-((d - .90) / .055) ** 2) + ss(.045, .0, np.abs(f3(p * scale * 13 + 5, 4) - .5)) * .8, 0, 1))
    # Mountains stand alone: blocks of old crust, tipped up, a cliff on one side.
    q = (p + .010 * push(p, (15, 5, 11), 4)) * 7.3 + 40; d, own = spots(q, .30, .12, .16); a = own[..., 0:1] * 6.283; tip = .5 + .5 * np.sin(own[..., 0] * 6.283 + 9 * (p[..., 0] + p[..., 2]) * 1.0); up = ss(1.0, .35, d + torn * .5) * (.55 + .45 * tip); up = up * (1 - ss(.0, .5, fire)); high = high + up * (2600 + 4800 * own[..., 1]) * (.8 + 1.0 * np.abs(torn) * 2); col = lay(col, [.56, .47, .30], ss(.05, .35, up) * .8); col = col * (1 + .35 * ss(.1, .5, up) * (torn * 3))[..., None]
    col = col * np.float32([1.08, .98, .68]); return np.clip(col * (.80 + .55 * (f3(p * 38, 5) - .3))[..., None], 0, 1), high, fire
with Pool() as crew: all_ = crew.map(part, [np.arange(n, n + ROWS) for n in range(0, H, ROWS)])
col, high, fire = (np.concatenate([one[n] for one in all_]) for n in range(3)); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
code = np.clip(np.round((high + 8000) / 8), 0, 4095).astype(int); save = lambda name, rows, **how: Image.fromarray(np.stack(rows, -1).round().clip(0, 255).astype(np.uint8)).save(f"{out}/{name}.webp", method=6, **how)
lit = np.maximum(col, 0) ** (1 / 2.2) * 255; hot = np.float32([240, 104, 22]); lit = lit + (hot - lit) * (fire * .85)[..., None]
save("base", [lit[..., 0], lit[..., 1], lit[..., 2], 255 - 135 * fire], quality=88, exact=True); save("heights", [(code >> 4).astype(float), (code & 15) * 17., code * 0.], lossless=True)
print("lowest", high.min(), "middle", np.median(high), "highest", high.max())
