"""Open Historia: makes the pictures the game reads out of what draw.py drew (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
python3 lay.py <folder> <out> <living> [more]     Needs `pip install OpenEXR opencv-python-headless`.
<room>-colour.webp: the colour of things (its square). <room>-light.webp, grey, two beside each other: what the day throws on a dot, and what its lamps do.
<room>-near.webp, exact: how deep in the room it lies, in steps of 2048; red is the upper eight bits, green the lower three. 0 at the window and 1 at the far wall, evenly in 1 / (distance to the eye), as human/homeRooms.js reads it."""
import sys, numpy as np, cv2, OpenEXR
D, SIDE = 5.2, 768
def read(path):
    c = {k: v.pixels for part in OpenEXR.File(path).parts for k, v in part.channels.items()}; one = next(v for k, v in c.items() if "Combined" in k); far = next(v for k, v in c.items() if "Depth" in k)
    return one[..., :3].astype(np.float32), far.reshape(far.shape[0], far.shape[1], -1)[..., 0].astype(np.float32)
folder, out, *names = sys.argv[1:]
for name in names:
    day, far = read(f"{folder}/{name}-day.exr"); night, _ = read(f"{folder}/{name}-night.exr"); fit = lambda x, how=cv2.INTER_AREA: cv2.resize(x, (SIDE, SIDE), interpolation=how if x.shape[0] >= SIDE else cv2.INTER_LINEAR)
    day, night = np.clip(day * 0.40 / day.mean(), 0, 4), np.clip(night * 0.40 / night.mean(), 0, 4); both = day + night; ld, ln = day.max(-1), night.max(-1); colour = both / np.maximum(ld + ln, 1e-4)[..., None]
    # (A wall far from the light is not black for that: what is hardly lit takes its colour from round it.)
    much = np.clip((ld + ln) / 0.05, 0, 1)[..., None]; colour = colour * much + cv2.GaussianBlur(colour, (0, 0), 6) * (1 - much); depth = np.clip((1 - D / np.clip(far, D, 2 * D)) * 2, 0, 1)
    pack = lambda x: np.round(255 * np.clip(x, 0, 1)).astype(np.uint8); cv2.imwrite(f"{out}/{name}-colour.webp", pack(np.sqrt(fit(colour)))[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 96])
    grey = np.hstack([pack(np.sqrt(fit(ld) / 4)), pack(np.sqrt(fit(ln) / 4))]); cv2.imwrite(f"{out}/{name}-light.webp", grey, [cv2.IMWRITE_WEBP_QUALITY, 92])
    n = np.round(fit(depth, cv2.INTER_NEAREST) * 2047).astype(np.int32); cv2.imwrite(f"{out}/{name}-near.webp", np.stack([0 * n, (n & 7) << 5, n >> 3], -1).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 101]); print(name, depth.min(), depth.max(), ld.mean(), ln.mean())
