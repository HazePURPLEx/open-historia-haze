#!/usr/bin/env python3
# Makes public/space-age/made/underfoot/*.webp, the ground at one's feet on the made worlds (src/Game/Space/made/join/underfoot.js), out of photographed surfaces of Poly Haven and ambientCG, all CC0 (README.md).
#   python3 -I underfoot.py <folder with the 1k jpg files> <where to>
# Three squares a picture, one under the other: its colours against their own mean (linear, 0.4 is the mean, kept as their root), so that a world's own colour can lie on it; how it leans east and south, and how much light
# gets into its hollows; how high it lies. `keep`: how much of its own colours stays; `even`: how much of its broad light and dark is taken out, so that it isn't seen to begin anew.
import os, sys
import numpy as np
from PIL import Image

SRC, OUT, S = sys.argv[1], sys.argv[2], 1024
RIM = 8  # each square goes on a little past its edges, so that packing doesn't smear one into the next
GROUNDS = {
    "sand": ("dense_sand", 0.5, 0.8), "gravel": ("rock_ground_02", 0.35, 0.9), "rock": ("Rock030", 0.45, 0.7), "slate": ("dark_rock_02", 0.4, 0.8),
    "plates": ("rock_boulder_cracked", 0.45, 0.8), "crust": ("rocks_ground_08", 0.4, 0.8), "salt": ("mud_cracked_dry_03", 0.15, 0.9), "snow": ("Snow010A", 0.3, 0.9),
    "ice": ("Ice004", 0.6, 0.6), "scree": ("river_small_rocks", 0.6, 0.8), "ledge": ("rocks_ground_06", 0.5, 0.55), "grass": ("sparse_grass", 0.5, 0.8),
}


def blur(a, s):
    f = np.fft.fftfreq(a.shape[0])
    return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s) ** 2 * (f[:, None] ** 2 + f[None, :] ** 2))))


def load(file, mode):
    return np.asarray(Image.open(os.path.join(SRC, file)).convert(mode).resize((S, S), Image.LANCZOS)).astype(float) / 255


os.makedirs(OUT, exist_ok=True)
for name, (of, keep, even) in GROUNDS.items():
    acg = os.path.isdir(os.path.join(SRC, of))
    its = (lambda part: f"{of}/{of}_1K-JPG_{part}.jpg") if acg else (lambda part: f"{of}_{part}_1k.jpg")
    c, n, h = load(its("Color" if acg else "diff"), "RGB"), load(its("NormalGL" if acg else "nor_gl"), "RGB") * 2 - 1, load(its("Displacement" if acg else "disp"), "L")
    c = np.where(c < 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    light = c @ [0.3, 0.59, 0.11]
    c = c / c.reshape(-1, 3).mean(0) * light.mean()
    light = c @ [0.3, 0.59, 0.11]
    c = light[..., None] * (1 - keep) + c * keep
    c = c / (np.maximum(blur(light, 110), 0.01) ** even * light.mean() ** (1 - even))[..., None]
    c *= 0.4 / (c @ [0.3, 0.59, 0.11]).mean()
    high = h - blur(h, 160) * 0.8
    high = np.clip(0.5 + (high - high.mean()) / (high.std() * 5), 0, 1)
    open_ = np.clip(1 + (high - blur(high, 7)) * 1.5 + (high - blur(high, 26)) * 0.9, 0.25, 1)
    nz = np.maximum(n[..., 2], 0.3)
    a, b = n[..., 0] / nz, -n[..., 1] / nz
    a, b = a - a.mean(), b - b.mean()
    rows = [np.sqrt(np.clip(c, 0, 1)), np.dstack([a / 4 + 0.5, b / 4 + 0.5, open_]), np.repeat(high[..., None], 3, -1)]
    path = os.path.join(OUT, f"{name}.webp")
    Image.fromarray((np.clip(np.vstack([np.pad(one, ((RIM, RIM), (RIM, RIM), (0, 0)), 'wrap') for one in rows]), 0, 1) * 255 + 0.5).astype(np.uint8)).save(path, quality=80, method=6)
    print(name, of, os.path.getsize(path) // 1024, "KB, leans", a.std().round(3), "light", (c @ [0.3, 0.59, 0.11]).std().round(3))
