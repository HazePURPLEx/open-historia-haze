"""Draws the map of the frozen world, laid out flat: plates of ice, the cracks between them and long, bent fault lines across them.
Its own drawing, from numbers alone. Red: how clean the ice of a plate is; green: how much of a crack lies there (world/moltenMaps.js).
python3 scripts/space-age/ground/frozen-map.py public/space/worlds/frozen.webp"""
import sys
import numpy as np
from PIL import Image

W, H = 2048, 1024
rng = np.random.default_rng(3)
lon = (np.arange(W) + 0.5) / W * 2 * np.pi - np.pi
lat = np.pi / 2 - (np.arange(H) + 0.5) / H * np.pi
P = np.stack([np.outer(np.cos(lat), np.cos(lon)), np.outer(np.cos(lat), np.sin(lon)), np.repeat(np.sin(lat)[:, None], W, 1)], -1).astype(np.float32)


def noise(p, seed):
    table = np.random.default_rng(seed).random((32, 32, 32), dtype=np.float32)
    i = np.floor(p).astype(np.int32); f = p - i; f = f * f * (3 - 2 * f); out = 0
    for n in range(8):
        d = [(n >> k) & 1 for k in range(3)]
        out = out + table[tuple((i[..., k] + d[k]) & 31 for k in range(3))] * np.prod([f[..., k] if d[k] else 1 - f[..., k] for k in range(3)], axis=0)
    return out - 0.5


def many(p, seed, times=4):
    return sum(noise(p * 2 ** n + n * 5, seed + n) * 0.5 ** n for n in range(times))


def soft(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def ball(n):
    v = rng.normal(size=(n, 3)); return (v / np.linalg.norm(v, axis=1, keepdims=True)).astype(np.float32)


def seams(p, n):
    """How far a place is from the edge of its plate, and a number for the plate."""
    first = np.full(p.shape[:2], 9, np.float32); second = first.copy(); which = np.zeros(p.shape[:2], np.int32)
    for k, c in enumerate(ball(n)):
        d = np.sqrt(np.maximum(0, 2 - 2 * (p @ c))); near = d < first
        second = np.where(near, first, np.minimum(second, d)); first = np.where(near, d, first); which = np.where(near, k, which)
    return second - first, rng.random(n)[which]


def floes(p, seed):
    """The same for small ones: one middle in each cube of a grid."""
    i = np.floor(p).astype(np.int32); first = np.full(p.shape[:2], 9, np.float32); second = first.copy()
    where = np.random.default_rng(seed).random((32, 32, 32, 3), dtype=np.float32)
    for n in range(27):
        c = i + np.array([n % 3 - 1, n // 3 % 3 - 1, n // 9 - 1]); d = np.linalg.norm(c + where[c[..., 0] & 31, c[..., 1] & 31, c[..., 2] & 31] - p, axis=-1)
        second = np.minimum(second, np.maximum(first, d)); first = np.minimum(first, d)
    return second - first


bent = P + np.stack([many(P * 4, s, 5) for s in (11, 21, 31)], -1) * 0.13
fine = np.stack([many(P * 14, s, 3) for s in (41, 51, 61)], -1)
wide = many(P * 2.2, 71, 5)
edge, tone = seams(bent, 46)
half = 0.005 + 0.017 * soft(-0.05, 0.42, many(P * 3, 81, 3))
crack = soft(half * 1.5, half * 0.5, edge)
edge2, tone2 = seams(bent + fine * 0.03, 420)
crack = np.maximum(crack, soft(0.009, 0.002, edge2) * 0.55 * soft(-0.1, 0.25, many(P * 3.3, 91, 3)))
# Long faults: arcs that run over plates and all, some of them double.
for k, (axis, along) in enumerate(zip(ball(34), ball(34))):
    off = np.abs(bent @ axis - rng.uniform(-0.5, 0.5) + fine[..., 0] * 0.012)
    reach = soft(0.15, 0.6, P @ along); thick = rng.uniform(0.0025, 0.006)
    line = soft(thick * 1.5, thick * 0.4, np.abs(off - thick * 2.2) if k % 3 == 0 else off)
    crack = np.maximum(crack, line * reach * rng.uniform(0.5, 0.9))
# Where a crack is wide, floes have frozen into it.
broad = soft(0.55, 1.0, crack); inside = soft(0.10, 0.24, floes(P * 26 + fine * 1.2, 5)) * soft(0.0, 0.012, half * 0.75 - edge)
patch = soft(0.10, 0.26, floes(P * 34 + fine * 1.2, 6)) * (1 - soft(0.4, 0.8, crack)) * soft(0.1, 0.3, crack)
crack = crack * (1 - 0.8 * broad * inside) * (1 - 0.9 * patch)
crack *= 0.75 + 0.5 * np.clip(many(P * 20, 101, 3) + 0.5, 0, 1)
clean = np.clip(0.62 + (tone - 0.5) * 0.30 + (tone2 - 0.5) * 0.14 + wide * 0.45 + fine[..., 1] * 0.22 - 0.5 * soft(0.05, 0.0, edge), 0, 1)
out = np.stack([clean, np.clip(crack, 0, 1), np.zeros_like(clean)], -1)
Image.fromarray((out * 255).astype(np.uint8)).save(sys.argv[1], quality=82, method=6)
