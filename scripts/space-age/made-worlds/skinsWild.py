# Open Historia — the surfaces of empty made worlds (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# For skins.py, which joins them to the others: each gives how it leans east and south, how light it is, how high it lies. All are drawn here and repeat on every side.
import numpy as np

SIZE = 512; rng = np.random.default_rng(41); Y, X = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) / SIZE
even = lambda a, k=0.18: np.clip(0.5 + (a - a.mean()) / (a.std() + 1e-6) * k, 0, 1)

def soft(cells, stretch=(1, 1), power=1.0):
    fy, fx = np.meshgrid(np.fft.fftfreq(SIZE) * SIZE, np.fft.fftfreq(SIZE) * SIZE, indexing="ij"); r = np.hypot(fx * stretch[0], fy * stretch[1]); r[0, 0] = 1
    f = np.fft.fft2(rng.standard_normal((SIZE, SIZE))) * np.where(r < cells, 1 / cells, 1 / r) ** (1 + power); f[0, 0] = 0; a = np.real(np.fft.ifft2(f)); return (a - a.mean()) / a.std()
def leans(h, k): return np.clip(0.5 + (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * k, 0, 1), np.clip(0.5 + (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * k, 0, 1)
def step(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def moved(a, dx, dy):
    """The picture `a` taken from beside each place (in parts of the whole), so that straight lines bend."""
    x, y = (X + dx) * SIZE, (Y + dy) * SIZE; i, j = np.floor(x).astype(int), np.floor(y).astype(int); f, g = x - i, y - j; at = lambda p, q: a[q % SIZE, p % SIZE]
    return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g
def cells(many, stretch=1.0, bend=0.012, jag=0.004):
    """Broken into `many` by `many` pieces: how far from the nearest crack (in parts of a piece), and which piece."""
    px, py = X + bend * soft(4, power=1.4) + jag * soft(24, power=1.3), Y + bend * soft(4, power=1.4) + jag * soft(24, power=1.3); own = rng.random((many, many, 2)); i, j = np.floor(px * many).astype(int), np.floor(py * many).astype(int)
    d1 = np.full((SIZE, SIZE), 9.0); d2 = d1.copy(); who = np.zeros((SIZE, SIZE), int); near = np.zeros((SIZE, SIZE, 2)); ways = [(a, b) for a in range(-2, 3) for b in range(-2, 3)]
    for a, b in ways:
        q, r = (i + a) % many, (j + b) % many; cx, cy = i + a + own[r, q, 0] - px * many, (j + b + own[r, q, 1] - py * many) * stretch; d = np.hypot(cx, cy); first = d < d1; who = np.where(first, r * many + q, who); near[..., 0] = np.where(first, cx, near[..., 0]); near[..., 1] = np.where(first, cy, near[..., 1]); d1 = np.minimum(d1, d)
    edge = np.full((SIZE, SIZE), 9.0)
    for a, b in ways:
        q, r = (i + a) % many, (j + b) % many; cx, cy = i + a + own[r, q, 0] - px * many, (j + b + own[r, q, 1] - py * many) * stretch; dx, dy = cx - near[..., 0], cy - near[..., 1]; l = np.hypot(dx, dy); edge = np.where(l > 1e-4, np.minimum(edge, ((cx + near[..., 0]) * dx + (cy + near[..., 1]) * dy) / (2 * np.maximum(l, 1e-4))), edge)
    return edge, who, near
def told(h, light, k, high=0.22): return [*leans(h, k), light, even(h, high)]

def snow():
    # Pressed by the wind into low steps that all point one way, with a skin of fine grains.
    wide = moved(soft(5, (2.4, 1), 1.5), 0.02 * soft(5), 0.02 * soft(5)); ridges = step(-0.2, 1.4, wide) * 1.2 + 0.35 * soft(16, (2.8, 1), 1.0); fine = soft(110, power=0.1); h = 0.5 * ridges + 0.05 * fine
    return told(h, even(0.5 * ridges + 0.10 * fine + 0.2 * soft(3, power=1.6), 0.07), 1.3)
def ice():
    # Smooth, with white cracks that cross each other at all depths, and strings of small bubbles.
    out = np.zeros((SIZE, SIZE))
    for many, much, thin in [(3, 1.0, 0.020), (5, 0.55, 0.022), (9, 0.28, 0.03)]:
        edge, who, _ = cells(many, bend=0.03, jag=0.006); out = np.maximum(out, much * np.exp(-np.maximum(edge, 0) / thin) * step(-0.9, 0.5, soft(4, power=1.2)))
    bubbles = step(2.1, 2.7, soft(70, power=0.5)) * step(0.1, 0.9, soft(4, power=1.4)); veils = 0.20 * step(-0.2, 1.8, soft(7, power=1.6)); h = 0.10 * soft(6, power=1.5) - 0.35 * out
    return [*leans(h, 0.8), np.clip(0.36 + 0.55 * out + 0.35 * bubbles + veils, 0, 1), np.clip(out + 0.6 * bubbles, 0, 1)]
def salt():
    # Pans of white crust whose rims were pushed up against each other.
    edge, who, _ = cells(4, bend=0.02, jag=0.006); small, _, _ = cells(17, bend=0.01, jag=0.003); tone = rng.random(16)[who]; rim = np.exp(-(np.maximum(edge, 0) / 0.055) ** 1.3); crack = np.exp(-np.maximum(edge, 0) / 0.010); grains = soft(90, power=0.2); knobs = step(0.3, 1.9, soft(38, power=0.6)); h = 2.2 * rim - 2.0 * crack + 0.5 * knobs + 0.12 * grains - 0.35 * np.exp(-np.maximum(small, 0) / 0.08) * (1 - rim)
    return told(h, even(0.9 * rim - 2.2 * crack + 0.5 * tone + 0.35 * knobs + 0.16 * grains - 0.35 * np.exp(-np.maximum(small, 0) / 0.05), 0.11), 0.42)
def plates():
    # Mud that dried, or rock that shrank: flat pieces with open cracks between them.
    edge, who, near = cells(6, bend=0.02, jag=0.007); inner, _, _ = cells(15, bend=0.015, jag=0.005); tone = rng.random(36)[who]; open_ = 1 - step(0.015, 0.075, edge); fine_ = (1 - step(0.0, 0.06, inner)) * 0.35 * step(-0.2, 0.8, soft(5, power=1.3)); curl = 0.5 * np.exp(-np.maximum(edge - 0.05, 0) / 0.16); grains = soft(80, power=0.3); h = curl - 3.2 * open_ - 1.0 * fine_ + 0.10 * grains + 0.25 * soft(9, power=1.1)
    return [*leans(h, 0.42), even(0.8 * tone - 3.0 * open_ - 1.2 * fine_ + 0.22 * grains + 0.3 * soft(6), 0.15), np.clip(1 - open_ - 0.6 * fine_, 0, 1) * (0.72 + 0.28 * tone)]
def crust():
    # Ropes of lava that froze while it still ran, in tongues over one another, torn open here and there.
    edge, who, near = cells(3, stretch=1.5, bend=0.05, jag=0.008); turn = rng.random(9)[who] * 6.283; d = np.hypot(near[..., 0] * np.cos(turn) - near[..., 1] * np.sin(turn) + 0.7, (near[..., 0] * np.sin(turn) + near[..., 1] * np.cos(turn)) * 0.6); ropes = np.abs(np.sin((d * 7 + soft(3, power=2.2) * 0.9 + 0.10 * soft(12, power=1.6)) * np.pi)) ** 0.7; bubbles = step(1.5, 2.4, soft(60, power=0.4)); torn = 1 - step(0.010, 0.075, edge); inner, _, _ = cells(8, bend=0.03, jag=0.008); splits = (1 - step(0.0, 0.055, inner)) * step(0.1, 0.9, soft(4, power=1.3)); rise = np.minimum(1, np.maximum(edge, 0) * 5) ** 0.6; h = 1.4 * rise + 0.55 * ropes * (0.4 + 0.6 * step(-1, 1, soft(4))) - 1.6 * torn - 1.3 * splits - 0.5 * bubbles + 0.10 * soft(70, power=0.4)
    return [*leans(h, 0.50), even(0.7 * ropes + 0.5 * rise - 1.3 * torn - 1.0 * splits - 0.7 * bubbles + 0.2 * soft(60, power=0.3) + 0.4 * soft(4), 0.15), np.clip(1 - torn - 0.9 * splits, 0, 1) * (0.7 + 0.3 * ropes)]
def slate():
    # Flat flakes lying over each other, each tipped its own way.
    h = np.zeros((SIZE, SIZE)); light = h.copy()
    for many, low, k in [(7, 0.0, 1.0), (12, 0.5, 0.7), (21, 0.9, 0.45)]:
        edge, who, near = cells(many, stretch=1.7, bend=0.004, jag=0.0012); a = rng.random((many * many, 3)); lies = a[who, 0] < (1.0 if many == 7 else 0.55); tip = (near[..., 0] * (a[who, 1] - 0.5) + near[..., 1] * (a[who, 2] - 0.5)) * 1.1; top = low + k * (0.6 * a[who, 1] + tip); over = lies & (edge > 0.03); h = np.where(over, np.maximum(h, top) * 0.35 + top * 0.65, h - 0.12 * (edge < 0.03)); light = np.where(over, 0.5 + 0.9 * (a[who, 2] - 0.5) + 0.6 * tip, light - 0.35 * (edge < 0.03))
    return told(h * 1.4 + 0.06 * soft(60, power=0.3), even(light + 0.10 * soft(40, (1, 6), 0.5) + 0.06 * soft(90, power=0.2), 0.15), 0.40)

WILD = {"snow": snow, "ice": ice, "salt": salt, "plates": plates, "crust": crust, "slate": slate}

if __name__ == "__main__":
    # For looking at them alone, lit from the left: python3 skinsWild.py <picture.png>
    import sys
    from PIL import Image
    rows = []
    for name, make in WILD.items(): x, y, l, h = make(); rows.append(np.concatenate([np.clip(l * (0.55 + 1.6 * (x - 0.5) + 1.1 * (y - 0.5) + 0.45), 0, 1), l, h], 1))
    Image.fromarray((np.concatenate([np.concatenate(rows[:3], 0), np.concatenate(rows[3:], 0)], 1) * 255).astype(np.uint8)).save(sys.argv[1])
