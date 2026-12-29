"""What the mast is made of: `look(part, places, directions, edges, shade)` for bake.py."""
import numpy as np
import aerial as s
from field import F, step, v
from made import *

SAFE = hue("#cf5f1d")
def coat(name): return [0, 0, 0, 0]
def dusty(name, p, n, ao, luck):
    y = p[:, 1]; low = step(0.9, 0.0, y); up = np.clip(n[:, 1], 0, 1); return np.clip(low ** 1.6 * (0.30 + 0.75 * luck) + 0.42 * up ** 2 * step(0.32, 0.66, luck) + 0.28 * step(0.8, 0.35, ao) * low + 0.10 * step(0.5, 0.75, luck) - (0.4 if name == "beacon" else 0), 0, 1)

def look(name, p, n, edge, ao):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; r = np.hypot(x, z); glow = np.zeros(len(p), F); screw = None; two = lambda a, b, t: mix(np.tile(a, (len(p), 1)) if a.ndim == 1 else a, b, np.asarray(t).astype(F))
    if name == "foot":
        slab = y < 0.1085; m = plated(p, n, edge, ao, hue("#5b6368"), 1.8); a = clouds(p, 7, 3); stone = step(0.60, 0.70, clouds(p, 120, 4, 2)); cast = (hue("#a39c92") * (1 - 0.3 * step(0.35, 0.7, a))[:, None]) * (1 - 0.35 * stone)[:, None]; m["colour"] = np.where(slab[:, None], cast, m["colour"]); m["metal"] = np.where(slab, 0, m["metal"]); m["rough"] = np.where(slab, 0.92, m["rough"])
        e = s.turned(p, 6); bolt = (np.hypot(e[:, 0], e[:, 2] - 0.315) < 0.036) & (y > 0.138); m["colour"][bolt] = STEEL * 0.72; m["metal"][bolt] = 0.9; m["rough"][bolt] = 0.42; streak = bolt * 0 + step(0.10, 0.0, np.abs(np.hypot(e[:, 0], e[:, 2] - 0.315) - 0.045)) * (~slab) * (~bolt) * step(0.45, 0.65, clouds(p, 30, 2)); m["colour"] = mix(m["colour"], hue("#5e3522"), streak * 0.35)
    elif name == "pole":
        band = (np.abs(y - 1.95) < 0.10) | (np.abs(y - 2.25) < 0.10) | (np.abs(y - 6.05) < 0.16); joint = np.min([np.abs(y - j) for j in s.JOINTS], 0) < 0.0415; m = plated(p, n, edge, ao, two(two(WHITE, SAFE, band), hue("#4a5055"), joint), 1.5); clamp = (np.min([np.abs(y - j) for j in (1.02, 1.62, 6.20, 6.95)], 0) < 0.0225); m["colour"][clamp] = STEEL * 0.7; m["metal"][clamp] = 0.85; m["rough"][clamp] = 0.42
        run = step(0.50, 0.74, clouds(np.stack([np.arctan2(x, z) * 3, y * 0.5, 0 * y], 1), 3, 6)); m["colour"] = mix(m["colour"], DIRT * 0.8, run * 0.30)
    elif name == "rungs": m = plated(p, n, edge, ao, SAFE, 1.6); tread = np.abs(z + 0.205) < 0.02; m["rough"] = np.where(tread, 0.75, m["rough"])
    elif name == "cable": clip = (np.abs((y - 0.9 + 0.31) % 0.62 - 0.31) < 0.0105); m = made_of(p, n, edge, ao, RUBBER, 0.62, 0.0, 0.4); m["colour"][clip] = STEEL * 0.8; m["metal"][clip] = 0.9
    elif name == "cabinet":
        q = p - v(*s.BOX); on = (s.patch(q[:, 0], q[:, 1] - 0.140, 0.113, 0.064, 0.008) < 0) & (q[:, 2] > 0.080) & (q[:, 2] < 0.0905); m = plated(p, n, edge, ao, two(two(WHITE, hue("#4a5055"), (q[:, 2] < -0.099) | (q[:, 1] < -0.288) | (q[:, 1] > 0.292)), SAFE, (np.abs(q[:, 1] - 0.035) < 0.011) & (q[:, 2] > 0.09) & (np.abs(q[:, 0]) < 0.176)), 1.3); art = drawn(q[:, 0] / 0.113, (q[:, 1] - 0.140) / 0.064); m["colour"][on] = art[on]; m["rough"][on] = 0.12; m["metal"][on] = 0; glow = np.where(on, 1.0, 0)
        handle = (np.abs(q[:, 0] - 0.135) < 0.014) & (np.abs(q[:, 1] + 0.02) < 0.062) & (q[:, 2] > 0.0965); m["colour"][handle] = STEEL * 0.8; m["metal"][handle] = 0.9; m["rough"][handle] = 0.36; screw = lambda k: screws(np.abs(k[:, 0] - s.BOX[0]), np.abs(k[:, 1] - s.BOX[1]), [(0.192, 0.272)])
    elif name == "dish": a, d = s.of_dish(p); inside = (a > 0.62 * d * d) & (d < 0.472) & (a < 0.18); bone = (a > 0.05) & (d < 0.42) & (a - 0.62 * d * d > 0.012); m = plated(p, n, edge, ao, two(two(WHITE, SAFE, np.abs(d - 0.48) < 0.0135), hue("#3d4347"), (d < 0.10) & (a < -0.002) | (r < 0.10) | bone), 1.2); rings = np.abs((d % 0.118) - 0.059) < 0.0016; m["colour"] = mix(m["colour"], hue("#8d9396"), (rings & inside & ~bone).astype(F) * 0.7)
    elif name == "arms": thin = (y > 7.43); m = plated(p, n, edge, ao, hue("#59616a"), 1.5); m["colour"][thin] = hue("#d5d8d7"); cup = (np.hypot(x - 0.68, z) > 0.07) & (x > 0.5) & (y > 7.5); m["colour"][cup] = SAFE
    elif name == "drum": m = plated(p, n, edge, ao, two(WHITE, hue("#4a5055"), (y < 7.585) | (y > 7.868)), 0.8)
    elif name == "beacon": dome = (r < 0.0385) & (y > 7.921); m = made_of(p, n, edge, ao, hue("#2b2f32"), 0.5, 0.3, 0.6, BARE); m["colour"][dome] = (0.95, 0.10, 0.05); m["rough"][dome] = 0.15; glow = np.where(dome, 0.9, 0)
    if screw is not None:
        r_ = screw(p) * 0.55; on_ = r_ < 0.0045; m["colour"] = mix(m["colour"], STEEL * 0.70, on_.astype(F)); m["metal"] = np.where(on_, 0.9, m["metal"]); m["rough"] = np.where(on_, 0.45, m["rough"]); m["high"] = lambda q: 1.8 * screw_high(screw(q) * 0.55)
    m["dust"] = dusty(name, p, n, ao, clouds(p, 11, 77)) * (1 - (glow > 0)); m["glow"] = glow; m["colour"] = np.clip(m["colour"], 0, 1); return m
