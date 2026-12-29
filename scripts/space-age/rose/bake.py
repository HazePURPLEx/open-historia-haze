# Open Historia — the maps of the world of rose salt lakes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 bake.py <folder>      (needs numpy and Pillow; made for public/space/worlds/rose)
# Writes base.webp (its salt, and the lines the brine has left round its lakes) and heights.webp, as Game/Space/world/worldMaps.js reads them. Where the land lies lower than SEA there is brine.
import os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

W, H, SEA, ROWS = 2048, 1024, -1900.0, 64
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
def part(rows):
    lat = np.pi / 2 - (rows + .5) / H * np.pi; lon = (np.arange(W) + .5) / W * 2 * np.pi - np.pi; la, lo = np.meshgrid(lat, lon, indexing="ij"); p = np.stack([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)], -1).astype(np.float32)
    bent = p + .05 * push(p, (6, 3, 11), 5); h, torn, fine = hill(bent * 2.1 + 3), f3(p * 24, 5) - .5, f3(p * 70, 4) - .5
    # Basins of brine, large ones and strings of small ones; what lies between them is a plain of salt.
    small = f3(bent * 13 + 4, 5); level = (h - .515) / .15 + (small - .5) * 1.1 + torn * .42 + fine * .18; wet = np.maximum(0, -level)
    # Every shore the brine ever had is still there, as a line round it: cream, white and rose by turns.
    up = np.maximum(0, level); rings = up * 7 + torn * .25; k = rings - np.floor(rings); turn = h3(np.floor(rings).astype(np.int64)[..., None] * np.array([1, 3, 7])); far = np.exp(-up * 1.5)
    land = lay(np.broadcast_to(np.float32([.80, .77, .72]), p.shape), [.93, .91, .88], ss(.35, .65, f3(p * 9 + 7, 5) + torn * .5)); land = lay(land, [.80, .52, .47], np.minimum(1, far * 1.5) * (.12 + .80 * turn) * ss(0, .2, k)); land = lay(land, [.70, .33, .32], .75 * np.exp(-up * 9))
    land = lay(land, [.62, .50, .45], .55 * ss(.53, .68, f3(p * 5 + 20, 6) + fine * .3) * (1 - far * .6)); land = land * (.72 * (.90 + .22 * fine + .28 * torn) * (.9 + .16 * ss(0, .16, k)))[..., None]
    # (Under the brine: what little of the ground a map still shows there.)
    deep = lay(np.broadcast_to(np.float32([.56, .19, .21]), p.shape), [.30, .055, .085], ss(.1, 1.1, wet)); col = np.where((level < 0)[..., None], deep, land)
    # Heights: the plain hardly rises over the brine (but evenly, or every shore shows the squares of this map); far from it stand hills of old salt.
    hills = ss(.75, 1.7, up + torn * .8) * (260 + 1500 * np.maximum(0, f3(p * 17 + 30, 6) - .38)); high = np.where(level < 0, SEA - 230 * np.minimum(1.1, wet), SEA + 60 * np.minimum(1, up) + 40 * np.minimum(1, up * 5) + hills); return col, high, np.where(level < 0, .5, 1.5)
with Pool() as crew: all_ = crew.map(part, [np.arange(n, n + ROWS) for n in range(0, H, ROWS)])
col, high, at = (np.concatenate([one[n] for one in all_]) for n in range(3)); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
code = np.clip(np.round((high + 8000) / 8), 0, 4095).astype(int); save = lambda name, rows, **how: Image.fromarray(np.stack(rows, -1).round().clip(0, 255).astype(np.uint8)).save(f"{out}/{name}.webp", method=6, **how)
save("base", [255 * np.clip(col[..., c], 0, 1) ** (1 / 2.2) for c in range(3)], quality=88); save("heights", [(code >> 4).astype(float), (code & 15) * 17., code * 0.], lossless=True)
c = np.cos(np.pi / 2 - (np.arange(H) + .5) / H * np.pi)[:, None]; print("sea", round(float(((at < 1) * c).sum() / (c.sum() * W)), 3), "highest", high.max(), "middle", np.median(high))
