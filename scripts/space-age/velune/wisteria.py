# python wisteria.py <folder with slab-0..3-colour.png and -lean.png> <out folder>   The hanging flowers of the Velune's trees: four slices of the owner's model (Moonlit Wisteria Tree, CC0) seen from the front become two pictures, one under the other, in the colours of their dusk; and the same of the way each point of them leans.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import label, gaussian_filter
src, out = sys.argv[1:3]; TOP, LOW = 40, 1640
def slice_(n):
    c = np.asarray(Image.open(f"{src}/slab-{n}-colour.png").convert("RGBA")).astype(np.float32) / 255; l = np.asarray(Image.open(f"{src}/slab-{n}-lean.png").convert("RGBA")).astype(np.float32) / 255
    a = c[..., 3]; lab, k = label(a > 0.3); size = np.bincount(lab.ravel()); a = a * (size[lab] > 3200) * (lab > 0); return c[TOP:LOW, :, :3], a[TOP:LOW], l[TOP:LOW, :, :3]
def over(front, back):
    a, b = front[1][..., None], back[1][..., None]; w = a + b * (1 - a); return tuple(np.where(w > 0, (f * a + g * b * (1 - a)) / np.maximum(w, 1e-4), 0) for f, g in ((front[0], back[0] * 0.8), (front[2], back[2]))) + (w[..., 0],)
rows = []
for f, b in ((0, 1), (2, 3)):
    c, lean, a = over(slice_(f), slice_(b)); v = c.max(2); s = (v - c.min(2)) / (v + 1e-5); soft = gaussian_filter(v * a, 9) / np.maximum(gaussian_filter(a, 9), 1e-3); bloom = np.clip((soft - 0.33) / 0.16, 0, 1)[..., None]; y = np.linspace(0, 1, len(c))[:, None, None]
    lit = np.clip(v / 0.62, 0, 1.25)[..., None]; leaf = np.array([0.47, 0.44, 0.56]) * (1 - 0.25 * y); flower = np.array([0.86, 0.80, 0.92]) * (1 - y * 0.4) + np.array([0.95, 0.88, 0.84]) * y * 0.4; tone = (leaf * (1 - bloom) + flower * bloom) * (0.35 + 0.75 * lit)
    # (What lies round the cut keeps the colour beside it, or its edge would go dark.)
    for wide in (2, 6, 20): k = np.maximum(gaussian_filter(a, wide), 1e-4)[..., None]; soft_ = np.stack([gaussian_filter(tone[..., n] * a, wide) for n in range(3)], 2) / k; rest = (a < 0.5)[..., None] & (k > 0.02); tone = np.where(rest & (a[..., None] < 0.3), soft_, tone); 
    rows.append((np.concatenate([tone, a[..., None]], 2), np.where(a[..., None] > 0.02, lean, 0.5)))
save = lambda k, name, **how: Image.fromarray((np.clip(np.concatenate([r[k] for r in rows], 0), 0, 1) * 255).round().astype(np.uint8)).resize((768, 2048), Image.LANCZOS).save(f"{out}/{name}.webp", method=6, **how)
save(0, "wisteria", quality=82, exact=True, alpha_quality=85); save(1, "wisteria-slopes", quality=78)
