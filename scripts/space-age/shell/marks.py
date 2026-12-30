# Open Historia: makes the picture of what the Ouranth grow their city from. (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# It is grown here out of numbers, nothing is taken from anywhere, and it repeats without a seam. Read by src/Game/Space/walk/shell/marks.js.
#   python3 scripts/space-age/shell/marks.py
# grown.webp: old bone, seen along its fibres (they run up the picture): ridges that wander, finer ones on them, pits drawn out long, and the lines of its growth across. Red and green: which way it leans; blue: how high.
import os
import numpy as np
from PIL import Image

N = 1024
OUT = os.path.join(os.path.dirname(__file__), "../../../public/space-age/shell")
fy = np.fft.fftfreq(N)[:, None]; fx = np.fft.rfftfreq(N)[None, :]
rng = np.random.default_rng(31); Y, X = np.indices((N, N)).astype(float)


def blur(a, across, along):
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * np.pi ** 2 * ((across * fx) ** 2 + (along * fy) ** 2)), s=(N, N))


def even(a):
    lo, hi = np.percentile(a, [0.5, 99.5]); return np.clip((a - lo) / (hi - lo), 0, 1)


def strands(across, along):
    return even(blur(rng.standard_normal((N, N)), across, along) - blur(rng.standard_normal((N, N)), across * 2.2, along) * 0.4)


def bent(a, by):
    x = X + by; i = np.floor(x).astype(int); f = x - i; r = Y.astype(int); return a[r, i % N] * (1 - f) + a[r, (i + 1) % N] * f


wander = (even(blur(rng.standard_normal((N, N)), 90, 110)) - 0.5) * 74 + (even(blur(rng.standard_normal((N, N)), 30, 60)) - 0.5) * 20
ridge = 1 - np.abs(strands(11, 210) * 2 - 1) ** 1.3; fibre = strands(4.2, 120); fine = strands(1.5, 46); part = even(blur(rng.standard_normal((N, N)), 60, 60))
high = bent(0.50 * ridge + 0.34 * fibre + 0.20 * fine, wander)
grown = 0.5 + 0.5 * np.sin(2 * np.pi * (19 * Y / N) + 5.0 * even(blur(rng.standard_normal((N, N)), 80, 50)) + 0.9 * even(blur(rng.standard_normal((N, N)), 14, 14)))
high = high + 0.045 * part * grown ** 3
pit = bent(even(blur(rng.standard_normal((N, N)), 2.1, 9)), wander); high = high - 0.34 * np.clip((pit - 0.80) / 0.12, 0, 1) * np.clip(part * 2 - 0.6, 0, 1)
high = even(high); k = 9.0; dx = np.roll(high, -1, 1) - np.roll(high, 1, 1); dy = np.roll(high, -1, 0) - np.roll(high, 1, 0); l = np.sqrt((dx * k) ** 2 + (dy * k) ** 2 + 1)
Image.fromarray(np.uint8(np.clip(np.stack([-dx * k / l * 0.5 + 0.5, dy * k / l * 0.5 + 0.5, high], -1), 0, 1) * 255 + 0.5)).save(os.path.join(OUT, "grown.webp"), quality=88, method=6)
