"""What the barrier is made of: `look(part, places, directions, edges, shade)` for bake.py."""
import numpy as np
import barrier as s
from field import F, step, v
from made import *

SAFE = hue("#cf5f1d")
def coat(name): return [0, 0, 0, 0]
def dusty(name, p, n, ao, luck):
    y = p[:, 1]; low = step(0.55, 0.0, y); up = np.clip(n[:, 1], 0, 1); return np.clip(low ** 1.3 * (0.22 + 0.70 * luck) + 0.50 * up ** 2 * step(0.30, 0.62, luck) + 0.32 * step(0.85, 0.35, ao) * step(1.1, 0.3, y) + 0.12 * step(0.5, 0.75, luck) + {"lamps": -0.4, "rail": -0.15}.get(name, 0) * (0.4 + luck), 0, 1)

def look(name, p, n, edge, ao):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; ax = np.abs(x); glow = np.zeros(len(p), F); screw = None; two = lambda a, b, t: mix(np.tile(a, (len(p), 1)) if a.ndim == 1 else a, b, np.asarray(t).astype(F))
    if name == "block":
        # (Cast in one piece: clouds in it, stones that show where it is worn, rain that ran down, black rubber where wheels touched it.)
        a, b = clouds(p, 5, 3), clouds(p, 31, 8); m = made_of(p, n, edge * 0.4, ao, hue("#a39c92"), 0.92, 0.0, 0.3, hue("#c3bcb1")); m["colour"] = m["colour"] * (1 - 0.30 * step(0.35, 0.7, a))[:, None]; stone = step(0.60, 0.70, clouds(p, 120, 4, 2)) * step(0.45, 0.62, b); m["colour"] = mix(m["colour"], hue("#5f5a54"), stone * 0.55)
        run = step(0.52, 0.74, clouds(np.stack([x * 9, y * 0.7, z * 0.4], 1), 3, 6)) * step(0.0, 0.3, 1 - np.abs(n[:, 1])); m["colour"] = mix(m["colour"], DIRT * 0.75, run * 0.42); rub = (np.abs(y - 0.33) < 0.13) * step(0.60, 0.72, clouds(np.stack([x * 1.1, y * 14, z * 0], 1), 4, 13)); m["colour"] = mix(m["colour"], hue("#26282a"), rub * 0.55); m["rough"] = np.clip(m["rough"] + 0.06 * (b - 0.5), 0.7, 1)
    elif name == "plates":
        q = s.beside(p); u, h = q[:, 0], q[:, 1] - 0.755; mid = ax < 0.52; bars = np.floor((x * np.sign(z) + y * 0.9) / 0.115) % 2 == 0; m = plated(p, n, edge, ao, two(two(WHITE, SAFE, mid), hue("#1f2224"), mid & bars), 2.0)
        band = ~mid & (np.abs(h + 0.158) < 0.016); m["colour"] = mix(m["colour"], SAFE * 0.9, band.astype(F) * (m["metal"] < 0.4)); screw = lambda q_: (lambda k: screws(np.abs(k[:, 0]), np.abs(k[:, 1] - 0.755), [(0.452, 0.168), (0.226, 0.168)]))(s.beside(q_))
    elif name == "caps": eye = x > 1.665; m = plated(p, n, edge, ao, two(hue("#4a5055"), SAFE, (y > 0.86) & (x < 1.64)), 2.2); m["colour"][eye] = STEEL * 0.62; m["metal"][eye] = 0.9; m["rough"][eye] = 0.42
    elif name == "hooks": m = made_of(p, n, edge, ao, STEEL * 0.8, 0.36, 0.95, 0.5, STEEL)
    elif name == "rail": m = plated(p, n, edge, ao, two(SAFE, hue("#33383c"), y < 1.04), 1.8)
    elif name == "lamps": lens = np.abs(z) > 0.0632; m = made_of(p, n, edge, ao, hue("#2b2f32"), 0.55, 0.1, 0.8, BARE); m["colour"][lens] = (1.0, 0.50, 0.10); m["rough"][lens] = 0.16; glow = np.where(lens, 0.8, 0)
    if screw is not None:
        r = screw(p) * 0.40; on = r < 0.0045; m["colour"] = mix(m["colour"], STEEL * 0.70, on.astype(F)); m["metal"] = np.where(on, 0.9, m["metal"]); m["rough"] = np.where(on, 0.45, m["rough"]); m["colour"] = mix(m["colour"], DIRT * 0.5, np.exp(-((r - 0.0056) / 0.0011) ** 2) * 0.7); m["high"] = lambda q: 1.8 * screw_high(screw(q) * 0.40)
    m["dust"] = dusty(name, p, n, ao, clouds(p, 11, 77)) * (1 - (glow > 0)); m["glow"] = glow; m["colour"] = np.clip(m["colour"], 0, 1); return m
