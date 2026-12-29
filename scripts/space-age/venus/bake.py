# Open Historia: the maps of Venus for public/venus/, from the owner's golden ball laid flat. (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
#   python3 scripts/space-age/giants/from-ball.py golden-venus.glb 4096 ball.png
#   python3 scripts/space-age/venus/bake.py ball.png public/mars/clouds.webp public/venus
# base.webp     its ground, without the grain of the ball's paint (world/globeGl.js and fly/planet.js give it one of their own); how clear it is says how hot: its golden veins glow after dark
# heights.webp  as worldMaps.js reads heights. Its veins are valleys, so the first water runs in them; its dark places are mountains. As much of it lies under each height as on Mars (SPREAD in worldMaps.js)
# rivers.webp   red its veins, green how damp the ground gets; clouds.webp   red the clouds it has once it has cooled (those of Mars), green its torn golden clouds of today
# Needs numpy, scipy and Pillow.
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, median_filter

source, mars, out = sys.argv[1:4]
W, H = 2048, 1024
SPREAD = [(0, -7500), (0.014, -5000), (0.092, -4000), (0.232, -3000), (0.323, -2000), (0.364, -1500), (0.5, 300), (0.8, 2300), (0.99, 7500), (1, 12000)]
dice = np.random.default_rng(2017)
lng, lat = np.meshgrid((np.arange(W) + 0.5) / W * 2 * np.pi - np.pi, np.pi / 2 - (np.arange(H) + 0.5) / H * np.pi)
round_ = lambda a, s: gaussian_filter(a, (s, s), mode=("nearest", "wrap"))
part = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
byte = lambda a: np.clip(np.round(a), 0, 255).astype(np.uint8)


def cloudy(x, y, z, turns):
    total, size, whole = 0, 1.0, 0
    for _ in range(turns):
        total = total + size * map_coordinates(dice.random((32, 32, 32)), [x + 40, y + 40, z + 40], order=1, mode="grid-wrap"); whole += size
        size *= 0.55; x, y, z = x * 2.03, y * 2.03, z * 2.03
    return total / whole


# (Turned till the place where most of its veins meet is Aphrodite, where he comes down first: spots.js.)
ball = np.asarray(Image.open(source).convert("RGB"), np.float32); ball = np.roll(ball, round(ball.shape[1] * 79.6 / 360), 1)
paint = np.dstack([gaussian_filter(median_filter(ball[..., k], 5, mode="wrap"), 1.3, mode=("nearest", "wrap")) for k in range(3)])
small = np.asarray(Image.fromarray(byte(paint)).resize((W, H), Image.LANCZOS), np.float32); light = small @ np.array([0.3, 0.59, 0.11], np.float32)
# (Near the poles its paint is smeared round: there it counts less.)
sure = part(86, 70, np.abs(np.degrees(lat))); vein = part(14, 52, light - round_(light, 40)) * sure; dark = part(8, 34, round_(light, 60) - round_(light, 5)) * sure

ball_ = [np.cos(lat) * np.cos(lng), np.sin(lat), np.cos(lat) * np.sin(lng)]
broad = cloudy(*[one * 2.1 for one in ball_], 6); ground = (broad - broad.mean()) / broad.std() - 1.1 * round_(vein, 16) / 0.35 * 0.5 - 0.9 * round_(vein, 2.5) + 1.5 * round_(dark, 9) + 0.25 * (light - round_(light, 12)) / 20 * (1 - vein)
order = np.argsort(ground, axis=None); share = np.cos(lat).ravel()[order]; under = np.cumsum(share) / share.sum(); metres = np.empty(W * H, np.float32); metres[order] = np.interp(under, *zip(*SPREAD)); metres = round_(metres.reshape(H, W), 0.8)
n = np.clip(np.round((np.round(metres / 16) * 16 + 8000) / 8), 0, 4095).astype(int)
Image.fromarray(np.dstack([byte(n >> 4), byte((n & 15) * 17), byte(n * 0)])).save(f"{out}/heights.webp", lossless=True, quality=100, method=6)
damp = np.clip(round_((metres < -1900).astype(np.float32), 30) * 1.4 + round_(vein, 8) * 0.5, 0, 1)
Image.fromarray(np.dstack([byte(round_(vein, 1) * 150), byte(damp * 255), byte(damp * 0)])).save(f"{out}/rivers.webp", quality=78, method=6)

# (Begun a quarter round, so that a gap stands over Aphrodite.) Its clouds go round it in four days, far faster than its ground: drawn out into long streaks that are swept back from its middle to its poles.
swept = lng + 1.5 * np.abs(np.sin(lat)) ** 1.6; thin_ = np.cos(lat); bend = cloudy(np.cos(swept) * 1.7 * thin_, np.sin(lat) * 3.4, np.sin(swept) * 1.7 * thin_, 4) - 0.5; swept = swept + bend * 1.1; up = np.sin(lat) + bend * 0.32
fine = cloudy(np.cos(swept) * 2.4 * thin_, up * 15, np.sin(swept) * 2.4 * thin_, 6); wide = cloudy(np.cos(swept) * 1.5 * thin_, up * 5, np.sin(swept) * 1.5 * thin_, 4); torn = fine * 0.5 + wide * 0.5
rank = np.empty(W * H, np.float32); order = np.argsort(torn, axis=None); share = np.cos(lat).ravel()[order]; rank[order] = np.cumsum(share) / share.sum()
later = np.asarray(Image.open(mars).convert("RGB").resize((W, H), Image.BICUBIC), np.float32)
Image.fromarray(np.dstack([byte(later[..., 0]), byte(np.roll(rank.reshape(H, W), W // 4, 1) * 255), byte(damp * 255)])).save(f"{out}/clouds.webp", quality=74, method=6)

hot = np.asarray(Image.fromarray(byte(round_(vein ** 1.5, 0.8) * 255)).resize((paint.shape[1], paint.shape[0]), Image.BICUBIC), np.float32) / 255
Image.fromarray(np.dstack([byte(paint), byte(255 - 62 * hot)])).save(f"{out}/base.webp", quality=80, alpha_quality=60, method=6)
