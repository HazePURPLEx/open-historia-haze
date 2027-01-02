# Open Historia — made worlds: photographed surfaces, each as two small pictures (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 scripts/space-age/made-worlds/real.py <folder with the unpacked scans> [names]     needs: pip install pillow numpy
# The scans: ambientCG (names with a number) and Poly Haven, both CC0, 1K-JPG, each map as <id>_1K-JPG_<Color|NormalGL|Roughness|Displacement>.jpg. What src/Game/Space/made/street/real.js reads:
#   <name>.webp       its colour as photographed
#   <name>-lean.webp  four grey squares: how it leans across and up, how rough it is, how high it lies
import os
import sys
import numpy as np
from PIL import Image

TO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/space-age/made/real"); SIZE = 1024
SCANS = {"forged": "Metal063", "worn": "MetalPlates013", "brushed": "Metal009", "painted": "PaintedMetal013", "bronze": "Metal017", "rust": "rusty_metal_05", "plates": "metal_plate_02", "cliff": "cliff_side", "rock": "rock_face", "blocks": "rock_wall_16", "concrete": "Concrete031", "granite": "Granite005A", "asphalt": "Asphalt031", "wool": "poly_wool_herringbone", "leather": "Leather030", "smudges": ("SurfaceImperfections014", "SurfaceImperfections003", "Scratches005")}


def main(folder, names):
    os.makedirs(TO, exist_ok=True); grey = lambda f: np.asarray(Image.open(f).convert("L").resize((SIZE, SIZE), Image.LANCZOS)); there = lambda i, m: next((f for f in (os.path.join(folder, f"{i}_1K-JPG_{m}.jpg"), os.path.join(folder, f"{i}_1K-JPG.jpg")) if os.path.exists(f)), None)
    for name in names:
        scan = SCANS[name]
        if isinstance(scan, tuple):   # (marks that go over anything: red smudges, green streaks that run down, blue scratches)
            Image.fromarray(np.stack([grey(there(i, "Roughness") or there(i, "Color") or next(os.path.join(folder, f) for f in sorted(os.listdir(folder)) if f.startswith(i + "_") and f.endswith(".jpg"))) for i in scan], -1)).save(os.path.join(TO, f"{name}.webp"), quality=84, method=6); four = [np.full((SIZE, SIZE), 128, "u1")] * 4
        else:
            Image.open(there(scan, "Color")).convert("RGB").resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(TO, f"{name}.webp"), quality=84, method=6); n = np.asarray(Image.open(there(scan, "NormalGL")).convert("RGB").resize((SIZE, SIZE), Image.LANCZOS)); d = there(scan, "Displacement"); d = grey(d).astype(float) if d else np.full((SIZE, SIZE), 128.); a, b = np.percentile(d, (1, 99)); d = (np.clip((d - a) / max(b - a, 1e-3), 0, 1) * 255).astype("u1"); four = [n[..., 0], n[..., 1], grey(there(scan, "Roughness")), d]
        Image.fromarray(np.vstack([np.hstack(four[:2]), np.hstack(four[2:])])).save(os.path.join(TO, f"{name}-lean.webp"), quality=80, method=6); print(name, *[os.path.getsize(os.path.join(TO, f"{name}{e}.webp")) >> 10 for e in ("", "-lean")], "KB")


main(sys.argv[1], sys.argv[2:] or list(SCANS))
