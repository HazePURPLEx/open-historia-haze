# earth-lights.py <earth_night_4096.jpg>: how brightly the Earth is lit at night, for public/earth/lights.webp (its CREDITS.txt says whose picture it is).
# One number a point, as the eye sees it: the lights without the dark blue of the ground they were taken over, which fly/earth.js paints itself.
import os, sys, numpy as np
from PIL import Image

a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(np.float32)
light = np.clip((np.maximum(a[..., 0], a[..., 1]) - 20) / 225, 0, 1)
Image.fromarray((light * 255 + 0.5).astype(np.uint8)).save(os.path.join(os.path.dirname(__file__), "../../public/earth/lights.webp"), quality=80, method=6)
