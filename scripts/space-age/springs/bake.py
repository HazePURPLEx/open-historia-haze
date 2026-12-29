# Open Historia — the maps of the world of hot springs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 bake.py <folder>      (needs numpy and Pillow; made for public/space/worlds/springs)
# Writes base.webp (its stone, and the colours that living films lay round every spring) and heights.webp, as Game/Space/world/worldMaps.js reads them. Where the land lies lower than SEA there is water.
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
def eyes(p, few): # Round springs: how far off the nearest is, counted in its own width.
    i = np.floor(p).astype(np.int64); f = p - i; best = np.full(p.shape[:-1], 9., np.float32)
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for z in (-1, 0, 1):
                c = np.array([x, y, z]); at = i + c; r = np.stack([h3(at), h3(at + np.array([71, 3, 11])), h3(at + np.array([5, 97, 29]))], -1); d = np.linalg.norm(c + .2 + .6 * r - f, axis=-1) / (.16 + .30 * r[..., 0] ** 2); best = np.minimum(best, np.where(h3(at + 31) > few, 9, d))
    return best
def part(rows):
    lat = np.pi / 2 - (rows + .5) / H * np.pi; lon = (np.arange(W) + .5) / W * 2 * np.pi - np.pi; la, lo = np.meshgrid(lat, lon, indexing="ij"); p = np.stack([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)], -1).astype(np.float32)
    h, torn, fine = hill(p), f3(p * 24, 5) - .5, f3(p * 70, 4) - .5
    # Where the land lies low the springs have run together into seas; elsewhere they lie one by one, large and small.
    lake = 1 + (h - .425) / .055 + torn * .42; bent = p + .085 * push(p, (7, 3, 6), 5); low = ss(.62, .50, h)
    at = np.minimum(lake, np.minimum(eyes(bent * 4.2, .42) + torn * .8 + (1 - low) * .1, np.minimum(eyes(bent * 10.5 + 3, .34) + torn * .95 + (1 - low) * .55, np.minimum(eyes(bent * 27 + 9, .42) + torn * .9 + .2 + (1 - low) * .9, eyes(bent * 61 + 5, .5) + torn * .7 + .25 + (1 - ss(.50, .66, f3(p * 5 + 40, 4))) * 1.6)))); at = np.maximum(at, 0)
    # Chalk in steps, and films of amber and rust round each spring.
    up = h * 34 + torn * 1.2; k = up - np.floor(up); edge = ss(0, .25, k) * ss(1, .65, k); land = lay(np.broadcast_to(np.float32([.60, .52, .41]), p.shape), [.86, .82, .74], ss(.36, .66, h + torn * .12 + fine * .10)); land = land * np.float32([1.05, 1, .90]) * (.66 * (.74 + .30 * edge) * (.86 + .55 * (f3(p * 15, 4) - .3)))[..., None]
    land = lay(land, [.64, .41, .15], ss(.50, .72, f3(p * 6 + 20, 5) + torn * .25) * .42)
    e = at + torn + fine; ring = lay(np.broadcast_to(np.float32([.70, .67, .52]), p.shape), [.84, .62, .22], ss(1.0, 1.05, at)); ring = lay(ring, [.68, .38, .085], ss(1.06, 1.24, at + (torn + fine) * .12)); ring = lay(ring, [.42, .185, .05], ss(1.22, 1.50, at + (torn + fine) * .25)); ring = ring * .8; col = ring + (land - ring) * ss(0, 1, (at + fine * .7 + torn * .5 - 1.2) / (.55 + 1.1 * n3(p * 7)))[..., None]
    # (The ground goes through the sea's level at an even slope: whoever reads between two points of the map finds a smooth coast.)
    # Heights: wide treads with steep falls between them, higher the further from the water.
    tread = np.floor(up) + .22 * k + .78 * ss(.55, .95, k); dry = SEA + 4 + 360 * (1 - np.exp(-np.maximum(0, at - 1) / .5)) + np.maximum(0, tread - 14) * 235 * ss(1, 1.7, at) + fine * 260 * ss(1, 1.5, at)
    in_ = 1 - np.minimum(1, at); wet = SEA - 4 - (1500 * in_ + 2100 * in_ ** 2); return col, np.where(at < 1, wet, np.maximum(dry, SEA + 4 + 300 * np.minimum(.5, np.maximum(0, at - 1)))), at
with Pool() as crew: all_ = crew.map(part, [np.arange(n, n + ROWS) for n in range(0, H, ROWS)])
col, high, at = (np.concatenate([one[n] for one in all_]) for n in range(3)); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
code = np.clip(np.round((high + 8000) / 8), 0, 4095).astype(int); save = lambda name, rows, **how: Image.fromarray(np.stack(rows, -1).round().clip(0, 255).astype(np.uint8)).save(f"{out}/{name}.webp", method=6, **how)
save("base", [255 * np.clip(col[..., c], 0, 1) ** (1 / 2.2) for c in range(3)], quality=88); save("heights", [(code >> 4).astype(float), (code & 15) * 17., code * 0.], lossless=True)
c = np.cos(np.pi / 2 - (np.arange(H) + .5) / H * np.pi)[:, None]; print("sea", round(float(((at < 1) * c).sum() / (c.sum() * W)), 3), "highest", high.max(), "middle", np.median(high))
