"""The two found pistols in the colours of whose they are (graphics check, 29 Dec 2026): python3 -I tint.py <folder with what lay.py wrote> <folder to write to>
calibrator: humans, so its blue paint becomes orange marks and its light a thin cool blue. hazard: pirates, so rust and soot, a dirty yellow light, worn all over."""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1:3]
load = lambda name: np.asarray(Image.open(f"{src}/{name}.webp").convert("RGB")).astype(np.float32) / 255
def save(name, a, good): Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{out}/{name}.webp", quality=good, method=6)
hexed = lambda c: np.array([int(c[k:k + 2], 16) for k in (1, 3, 5)], np.float32) / 255
def noise(size, cells, seed):
    """Soft spots, the same each time."""
    grid = np.random.default_rng(seed).random((cells, cells)).astype(np.float32); return np.asarray(Image.fromarray(grid).resize((size, size), Image.BICUBIC))
soft = lambda a, lo, hi: np.clip((a - lo) / (hi - lo), 0, 1) ** 2 * (3 - 2 * np.clip((a - lo) / (hi - lo), 0, 1))

# Humans.
c = load("calibrator-colour"); r, g, b = c[..., 0], c[..., 1], c[..., 2]; top = c.max(-1); lit = soft(np.minimum(g, b) - r, 0.25, 0.4); blue = soft(b - np.maximum(r, g), 0.03, 0.14) * (1 - lit)
grey = np.repeat((c @ np.array([0.3, 0.6, 0.1], np.float32))[..., None], 3, -1); bright = soft(top, 0.28, 0.5)
paint = hexed("#e8772e") * np.clip(top * 1.35, 0, 1)[..., None] * bright[..., None] + hexed("#1c2229") * (1 - bright[..., None]); c = c * (1 - blue[..., None]) + paint * blue[..., None]
c = np.where((lit > 0)[..., None], c * (1 - lit[..., None]) + hexed("#5cb3f2") * top[..., None] * lit[..., None], c); haze = soft(c.max(-1) - c.min(-1), 0.1, 0.02); c = c * (1 - haze[..., None]) + np.repeat((c @ np.array([0.3, 0.6, 0.1], np.float32))[..., None], 3, -1) * haze[..., None]
save("calibrator-colour", c, 86); s = load("calibrator-glow"); save("calibrator-glow", s.max(-1)[..., None] * hexed("#5cb3f2"), 86)

# Pirates: rust where dirt gathers, bare steel where hands and holsters rub, and none of the signs that were on it.
c = load("hazard-colour"); top = c.max(-1); size = c.shape[0]; glow = load("hazard-glow"); lights = np.asarray(Image.fromarray(glow.max(-1)).resize((size, size), Image.BILINEAR)); yellow = soft(np.minimum(c[..., 0], c[..., 1]) - c[..., 2], 0.04, 0.12); lit = yellow * soft(lights, 0.1, 0.3)
blur = lambda a, r: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
dark = np.minimum(c @ np.array([0.3, 0.6, 0.1], np.float32), 0.5); dark = dark * (1 - yellow) + 0.2 * yellow; near = blur(dark, 9); broad = noise(size, 14, 3) * 0.6 + noise(size, 40, 4) * 0.4
rust = np.clip(soft(near - dark, 0.0, 0.07) * 0.9 + soft(broad, 0.42, 0.78) * 0.75, 0, 1); bare = soft(dark - near, 0.035, 0.12) * 0.8; light = (dark / 0.24)[..., None]
body = hexed("#2e2a27") * light * (1 - rust[..., None]) + hexed("#57341f") * light * rust[..., None]; body = body * (1 - bare[..., None]) + hexed("#8d857c") * bare[..., None]
save("hazard-colour", body * (1 - lit[..., None]) + hexed("#c9a92c") * top[..., None] * lit[..., None], 84); save("hazard-glow", glow.max(-1)[..., None] * hexed("#e3b52f") * 0.6, 86)
s = load("hazard-surface"); at = np.asarray(Image.fromarray(rust).resize(s.shape[1::-1], Image.BILINEAR)); s[..., 1] = s[..., 1] * (1 - at) + np.maximum(s[..., 1], 0.75) * at; s[..., 2] *= 1 - 0.6 * at; save("hazard-surface", s, 86)
