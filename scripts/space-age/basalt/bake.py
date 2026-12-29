# Open Historia — the maps of the world of black columns, and the picture of its twin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 bake.py <folder>      (needs numpy and Pillow; made for public/space/worlds/basalt)
# Writes base.webp and heights.webp, as Game/Space/world/worldMaps.js reads them (where the land lies lower than SEA there is sea), and twin.webp: the world that stands in its sky.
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
def ridge(p, k): return 1 - np.abs(2 * f3(p, k) - 1)
def part(rows):
    lat = np.pi / 2 - (rows + .5) / H * np.pi; lon = (np.arange(W) + .5) / W * 2 * np.pi - np.pi; la, lo = np.meshgrid(lat, lon, indexing="ij"); p = np.stack([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)], -1).astype(np.float32)
    # Volcanoes stand in long bent rows where the floor of the sea is torn, one island large, the next only a rim over the water.
    bent = p + .10 * push(p, (3, 3, 11), 5); torn, fine = f3(p * 26, 5) - .5, f3(p * 80, 4) - .5; rows_ = ss(.74, .97, ridge(bent * 2.3 + 4, 4)); swell = f3(bent * 3.1 + 9, 6); level = -2.15 + 2.5 * rows_ * ss(.38, .62, swell) * ss(.33, .56, f3(bent * 9 + 50, 4)) + 4.4 * np.maximum(0, f3(bent * 12 + 20, 5) - .46) + torn * 1.35 + fine * .55
    # Round every island lies a wide shelf, where sea and land hardly differ in height: there the finer ground of the game cuts its own coasts (Game/Space/open/columns.js).
    up, down = np.maximum(0, level), np.maximum(0, -level); high = np.where(level > 0, 300 * np.minimum(1, up) + 2600 * ss(.7, 2.6, up + fine) * np.maximum(.12, ridge(p * 21 + 30, 5) ** 2), -330 * np.minimum(1, down) - 2600 * ss(.8, 2.4, down)) + 60 * fine * ss(2, .8, down); high = SEA + np.where(down > 1, np.round(high / 32) * 32, high) # (The deep floor in coarse steps: nobody sees it, and the file stays small.)
    # Black stone where it is young, brown and grey where it has weathered, rust in the lee, ash on the heights, and a pale line of salt along every shore.
    old = f3(p * 11 + 7, 6) + .5 * torn; land = lay(np.broadcast_to(np.float32([.030, .033, .037]), p.shape), [.105, .098, .088], ss(.40, .64, old)); land = lay(land, [.185, .095, .045], .62 * ss(.55, .70, f3(p * 17 + 40, 6) + fine * .4)); land = lay(land, [.24, .235, .225], .60 * ss(1.0, 2.1, up + torn)); land = lay(land, [.36, .34, .30], .55 * ss(.13, .0, up + fine * .2)); land = land * (.92 + .7 * fine + .5 * torn)[..., None]
    sea = lay(np.broadcast_to(np.float32([.040, .150, .125]), p.shape), [.006, .040, .046], ss(.0, 1.1, down)); return np.where((level < 0)[..., None], sea, land), high, np.where(high < SEA, .5, 1.5)
def twin(rows): # Dry and red, with old dark seas of lava and pale dust.
    lat = np.pi / 2 - (rows + .5) / H * np.pi; lon = (np.arange(W) + .5) / W * 2 * np.pi - np.pi; la, lo = np.meshgrid(lat, lon, indexing="ij"); p = np.stack([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)], -1).astype(np.float32)
    bent = p + .16 * push(p, (2, 3, 11), 5); big, some, fine = f3(bent * 1.7 + 12, 7), f3(bent * 6 + 5, 6), f3(p * 40, 5) - .5; c = lay(np.broadcast_to(np.float32([.27, .125, .070]), p.shape), [.62, .42, .27], ss(.40, .60, big * .7 + some * .3)); c = lay(c, [.80, .67, .52], .65 * ss(.54, .70, some + fine * .3)); c = lay(c, [.085, .048, .038], .85 * ss(.50, .40, big + .25 * (some - .5) + fine * .12)); lad = np.abs(la) * 180 / np.pi; c = lay(c, [.88, .86, .84], ss(74, 80, lad + 30 * fine + 24 * (some - .5)))
    return c * np.float32([1.02, .74, .50]) * (.84 + .55 * fine + .32 * (some - .3))[..., None] # (As red as it is when one flies past it.)
with Pool() as crew: all_ = crew.map(part, [np.arange(n, n + ROWS) for n in range(0, H, ROWS)]); other = np.concatenate(crew.map(twin, [np.arange(n, n + ROWS) for n in range(0, H, ROWS)]))
col, high, at = (np.concatenate([one[n] for one in all_]) for n in range(3)); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
code = np.clip(np.round((high + 8000) / 8), 0, 4095).astype(int); save = lambda name, rows, **how: Image.fromarray(np.stack(rows, -1).round().clip(0, 255).astype(np.uint8)).save(f"{out}/{name}.webp", method=6, **how)
save("base", [255 * np.clip(col[..., c], 0, 1) ** (1 / 2.2) for c in range(3)], quality=88); save("heights", [(code >> 4).astype(float), (code & 15) * 17., code * 0.], lossless=True)
c = np.cos(np.pi / 2 - (np.arange(H) + .5) / H * np.pi)[:, None]; print("sea", round(float(((at < 1) * c).sum() / (c.sum() * W)), 3), "highest", high.max(), "middle", np.median(high))
Image.fromarray((255 * np.clip(other, 0, 1) ** (1 / 2.2)).round().astype(np.uint8)).resize((1024, 512), Image.LANCZOS).save(f"{out}/twin.webp", quality=88, method=6)
