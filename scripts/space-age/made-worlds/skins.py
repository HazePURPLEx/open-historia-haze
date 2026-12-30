# Open Historia — bakes the surfaces of made worlds into one picture (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 scripts/space-age/made-worlds/skins.py
# Each surface is a row of four grey squares: how it leans east, how it leans south, how light it is, how high it lies. Middle grey is level and average, so that a world's
# own colours stay what its description says. Sand, gravel, rock and bark come from scans the game already has (CC0); stone, plaster, wood, cloth and grass are drawn here,
# and those of empty worlds (snow, ice, salt, plates, crust, slate) in skinsWild.py.
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ROOT = os.path.join(HERE, "../../.."); SIZE = 512; rng = np.random.default_rng(7)
NAMES = ["sand", "grass", "rock", "gravel", "stone", "plaster", "wood", "bark", "cloth"]
open_ = lambda p: np.asarray(Image.open(os.path.join(ROOT, "public", p)).convert("RGB"), np.float32) / 255
small = lambda a: np.asarray(Image.fromarray(np.float32(a)).resize((SIZE, SIZE), Image.LANCZOS))
even = lambda a, k=0.18: np.clip(0.5 + (a - a.mean()) / (a.std() + 1e-6) * k, 0, 1)

def soft(cells, stretch=(1, 1), power=1.0, turns=5):
    """Noise that repeats, by its waves."""
    fy, fx = np.meshgrid(np.fft.fftfreq(SIZE) * SIZE, np.fft.fftfreq(SIZE) * SIZE, indexing="ij"); r = np.hypot(fx * stretch[0], fy * stretch[1]); r[0, 0] = 1
    f = np.fft.fft2(rng.standard_normal((SIZE, SIZE))) * np.where(r < cells, 1 / cells, 1 / r) ** (1 + power); f[0, 0] = 0; a = np.real(np.fft.ifft2(f)); return (a - a.mean()) / a.std()
def leans(h, k): return np.clip(0.5 + (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * k, 0, 1), np.clip(0.5 + (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * k, 0, 1)
def scan(name):
    a = open_(f"space-age/ground/{name}.webp")[:, :, 0]; n = a.shape[0] // 2; return [small(q) for q in (a[:n, :n], a[:n, n:], a[n:, :n], a[n:, n:])]
def ours(h, light, k): return [*leans(h, k), light, even(h, 0.22)]

def sand():
    x, y, l, h = scan("sand"); return [np.clip(0.5 + (x - x.mean()) * 1.5, 0, 1), np.clip(0.5 + (y - y.mean()) * 1.5, 0, 1), even(l, 0.13), h]
def rock():
    x, y, l, h = scan("rock"); return [x, y, even(l, 0.20), h]
def gravel():
    x, y, l, h = scan("crust"); return [np.clip(0.5 + (x - x.mean()) * 2, 0, 1), np.clip(0.5 + (y - y.mean()) * 2, 0, 1), even(l, 0.18), h]
def bark():
    a = np.stack([small(open_("space-age/wild/bark.webp")[:, :, c]) for c in range(3)], 2); return [a[:, :, 0], a[:, :, 1], even(a[:, :, 2], 0.2), even(a[:, :, 2], 0.22)]
def stone():
    # Worn slabs: fine pores, some larger pits, faint veins.
    fine, wide = soft(60, power=0.4), soft(5, power=1.4); pits = np.clip(soft(38, power=0.8) - 1.45, 0, 1); veins = np.exp(-np.abs(soft(4, (1, 2.4), 1.3)) * 26); h = 0.10 * fine + 0.25 * wide - 1.5 * pits - 0.35 * veins
    return ours(h, even(0.55 * fine + 0.28 * wide - 2.0 * pits - 0.7 * veins, 0.10), 0.55)
def plaster():
    # Laid on by hand: broad strokes, hairline cracks, places where it has worn.
    strokes = soft(9, (1, 3), 1.2) + 0.8 * soft(9, (3, 1), 1.2); fine = soft(90, power=0.3); cracks = np.exp(-np.abs(soft(5, power=1.1)) * 42) * (soft(3, power=1.6) > 0.5); worn = np.clip(soft(6, power=1.0) - 1.1, 0, 0.6); h = 0.45 * strokes + 0.05 * fine - 1.2 * cracks - 0.9 * worn
    return ours(h, even(0.45 * strokes + 0.25 * fine - 2.0 * cracks - 1.6 * worn + 0.35 * soft(3, power=1.6), 0.09), 0.55)
def wood():
    # The grain runs down the picture.
    u = np.linspace(0, 1, SIZE, endpoint=False)[None, :]; bent = soft(3, (1, 5), 1.6) * 0.06; rings = np.sin((u * 14 + bent * 14) * 2 * np.pi) * 0.5 + np.sin((u * 33 + bent * 33) * 2 * np.pi) * 0.3; fibre = soft(120, (1, 26), 0.2); splits = np.clip(soft(30, (1, 16), 0.7) - 1.9, 0, 1); h = 0.25 * rings + 0.30 * fibre - 2.2 * splits
    return ours(h, even(0.6 * rings + 0.55 * fibre - 3.2 * splits + 0.6 * soft(4, (1, 3), 1.4), 0.15), 0.40)
def cloth():
    y, x = np.mgrid[0:SIZE, 0:SIZE] / SIZE * 2 * np.pi * 40; over = (np.sin(x / 2) * np.sin(y / 2) > 0); a = np.abs(np.sin(x)) ** 0.6, np.abs(np.sin(y)) ** 0.6; h = np.where(over, a[0], a[1]) + 0.12 * soft(70, power=0.3); return ours(h, even(0.8 * h + 0.35 * soft(6, power=1.2) + 0.25 * soft(80, (1, 12), 0.3), 0.10), 0.30)
def grass():
    # Blades from above, the longest last.
    h = np.zeros((SIZE, SIZE), np.float32); light = np.full((SIZE, SIZE), 0.15, np.float32)
    for n in range(15000):
        t0 = n / 15000; x, y, a, l, s = rng.random() * SIZE, rng.random() * SIZE, rng.random() * 6.28, 14 + 22 * rng.random(), rng.random()
        for w in (-1, 0, 1):
            t = np.linspace(0, 1, 30); b = a + t * (s - 0.5) * 1.6; px = (x + np.cos(b) * l * t - np.sin(b) * w * (1 - t) * 0.9).astype(int) % SIZE; py = (y + np.sin(b) * l * t + np.cos(b) * w * (1 - t) * 0.9).astype(int) % SIZE; h[py, px] = 0.3 * t0 + 0.7 * t; light[py, px] = (0.35 + 0.65 * t0) * (0.45 + 0.55 * t) * (0.8 + 0.4 * s)
    return ours(h * 0.9, even(light + 0.05 * soft(5, power=1.2), 0.17), 0.45)

if __name__ == "__main__":
    from skinsWild import WILD
    out = np.concatenate([np.concatenate([np.clip(q, 0, 1) for q in make()], 1) for make in [*(globals()[name] for name in NAMES), *WILD.values()]], 0); to = os.path.join(ROOT, "public/space-age/made/skins.webp")
    Image.fromarray((out * 255).round().astype(np.uint8)).save(to, quality=58, method=6); print(to, out.shape, os.path.getsize(to) // 1024, "KB")
