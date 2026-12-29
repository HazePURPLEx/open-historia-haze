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
# Turned upside down single strands of it are flowers that stand in the meadow: seven on one picture, each on a thin stem.
a = np.concatenate([np.clip(r[0], 0, 1) for r in rows], 0); a = np.asarray(Image.fromarray((a * 255).round().astype(np.uint8)).resize((768, 2048), Image.LANCZOS)); one = Image.new("RGBA", (512, 512), (120, 112, 140, 0)); from PIL import ImageDraw; pen = ImageDraw.Draw(one)
SPIKES = [(425, 205, 490, 690), (322, 292, 408, 528), (330, 1290, 392, 1590), (532, 1575, 592, 1845), (425, 205, 490, 690), (322, 292, 408, 528), (532, 1575, 592, 1845)]
for n, (box, x, high) in enumerate(zip(SPIKES, (70, 150, 212, 285, 352, 420, 468), (330, 200, 250, 215, 270, 170, 235))):
    s = Image.fromarray(a).crop(box).transpose(Image.FLIP_TOP_BOTTOM); s = s if n % 2 else s.transpose(Image.FLIP_LEFT_RIGHT); w = round(high * 0.62 * (box[2] - box[0]) / (box[3] - box[1]) * 1.25); s = np.asarray(s.resize((w, round(high * 0.62)), Image.LANCZOS)).copy()
    v = np.linspace(0, 1, s.shape[0])[:, None]; u = np.abs(np.linspace(-1, 1, w))[None]; ragged = np.random.default_rng(n).normal(0, 1, (s.shape[0], 1)); ragged = gaussian_filter(ragged, (3, 0)) * 0.22; s[..., 3] = (s[..., 3] * (u < np.sqrt(np.clip((1.02 - v) / 0.22, 0, 1)) * 0.93 + ragged - 0.05)).astype(np.uint8)
    foot, neck = 256 + (x - 256) * 0.8, 512 - high * 0.45; stem = lambda y: foot + (x - foot) * np.clip((512 - y) / (512 - neck), 0, 1); pen.line([(foot, 512), (x, neck), (x, neck - 14)], fill=(98, 108, 112, 255), width=4, joint="curve")
    for k in range(7): y = 508 - (508 - neck) * k / 7.5; side = 1 if (k + n) % 2 else -1; long = 34 - 3 * k; c = stem(y); pen.polygon([(c, y + 2), (c + side * long * 0.45, y - long * 0.42), (c + side * long, y - long * 0.62), (c + side * long * 0.5, y - long * 0.18)], fill=(84 + 5 * k, 100 + 4 * k, 104, 255))
    one.alpha_composite(Image.fromarray(s), (max(0, x - w // 2), 512 - high))
one.save(f"{out}/meadow-flower.webp", quality=84, method=6, exact=True, alpha_quality=88)
