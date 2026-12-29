"""The Hurn have one kind of light, fire orange: what is red or pink in the pictures of their ships (public/space-age/fleet-ships/<key>-colour.webp) becomes it. Kept: how bright and how strong each spot is.
Run: python3 scripts/space-age/races/fire-orange.py shadow demon
`key:hue` gives it another light, a deep one: sleek:356 is Jiro Ash's red."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

FROM, TO = 285 / 360, 19 / 360
for asked in sys.argv[1:]:
    key, _, hue_ = asked.partition(":")
    AT = int(hue_) / 360 if hue_ else 19 / 360
    file = Path(__file__).resolve().parents[3] / f"public/space-age/fleet-ships/{key}-colour.webp"
    a = np.asarray(Image.open(file).convert("RGB")).astype(np.float32) / 255
    high, low = a.max(-1), a.min(-1)
    span = high - low
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    hue = np.where(high == r, ((g - b) / np.maximum(span, 1e-6)) % 6, np.where(high == g, (b - r) / np.maximum(span, 1e-6) + 2, (r - g) / np.maximum(span, 1e-6) + 4)) / 6
    red = (span > 0.02) & ((hue >= FROM) | (hue < (TO if not hue_ else 45 / 360)))
    new = np.stack([high, low + span * (AT * 6), low], -1) if not hue_ else np.stack([high, low * 0.3, low * 0.3 + span * 0.07], -1)
    out = np.where(red[..., None], new, a)
    Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(file, quality=90, method=6)
    print(key, f"{red.mean():.3f}", file.stat().st_size)
