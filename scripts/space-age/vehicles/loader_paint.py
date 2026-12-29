"""What the loader is made of: `look(part, places, directions, edges, shade)` for bake.py. What it has of the runabout's is painted as there."""
import numpy as np
import loader as s, runabout_paint as before
from field import F, step, v
from made import *

SAFE = hue("#cf5f1d"); SEAT = ("seats", "seat-frames", "belts"); WHEELS = ("tyre", "rim", "hub")
def coat(name): return [255 if name in ("body", "guards") else 0, 0, 0, 0]
def dusty(name, p, n, ao, luck):
    y = p[:, 1]; low = step(1.20, 0.10, y); up = np.clip(n[:, 1], 0, 1); return np.clip(low ** 1.4 * (0.18 + 0.65 * luck) + 0.45 * up ** 2 * step(0.32, 0.66, luck) + 0.30 * step(0.8, 0.35, ao) * low + 0.12 * step(0.5, 0.75, luck) + {"tyre": 0.28, "steps": 0.3, "rim": 0.10, "lamps": -0.4, "beacon": -0.3, "mast": -0.2, "chains": -0.3}.get(name, 0) * (0.4 + luck), 0, 1)

def look(name, p, n, edge, ao):
    if name in SEAT or name in WHEELS or name == "yoke": m = before.look(name, p - (s.TO_SEAT if name in SEAT else s.TO_YOKE if name == "yoke" else s.TO_WHEEL), n, edge, ao); m["dust"] = dusty(name, p, n, ao, clouds(p, 11, 77)); return m
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; ax = np.abs(x); glow = np.zeros(len(p), F); screw = None; two = lambda a, b, t: mix(np.tile(a, (len(p), 1)) if a.ndim == 1 else a, b, np.asarray(t).astype(F)); m = None
    if name == "body": lid = (ax > 0.52) & (s.patch(z + 0.10, y - 0.60, 0.24, 0.150, 0.04) < 0); m = plated(p, n, edge, ao, two(two(two(WHITE, GREY, lid), DARK, (y < 0.40) | ((y > 0.8285) & (ax < 0.43) & (z > 0.18) & (z < 0.72))), SAFE, (ax > 0.50) & (np.abs(y - 0.785) < 0.018)), 1.4); screw = lambda q: screws(np.abs(q[:, 2] + 0.10), np.abs(q[:, 1] - 0.60), [(0.205, 0.118), (0.29, 0.10)]) + 9 * (np.abs(q[:, 0]) < 0.52)
    elif name == "steps": m = made_of(p, n, edge, ao, hue("#4b4f53"), 0.55, 0.3, 1.0, BARE)
    elif name == "weight":
        # (Bars of orange and dark across the foot of the weight, so that nobody walks into it.)
        foot = (y < 0.60) & (n[:, 2] < 0.35) & (y > 0.40); bars = np.floor((x * np.where(np.abs(n[:, 2]) > 0.5, 1, 0) + z * np.where(np.abs(n[:, 2]) > 0.5, 0, 1) * np.sign(x) + y * 0.9) / 0.105) % 2 == 0; m = plated(p, n, edge, ao, two(two(hue("#5d656b"), SAFE, foot), hue("#1f2224"), foot & bars), 1.5); inner = s.heavy(p) < -0.022; m["colour"][inner] = hue("#17191b"); m["rough"][inner] = 0.9; screw = lambda q: screws(np.abs(q[:, 0]), q[:, 1], [(0.46, 0.98), (0.46, 0.72)]) + 9 * (q[:, 2] > -1.3)
    elif name == "guards": m = plated(p, n, edge, ao, two(WHITE, DARK, s.about(p)[0] > 0.166), 1.2); r = s.about(p)[1]; under = r < 0.4920; m["colour"][under] = m["colour"][under] * 0.35 + 0.02
    elif name == "cage": m = made_of(p, n, edge, ao, hue("#cf5f1d"), 0.55, 0.05, 1.1, BARE)
    elif name == "lamps": q = p - v(0.355, 2.335, 0.46); lens = (ax * 0 + np.abs(q[:, 0]) < 0.0715) & (np.abs(q[:, 1]) < 0.0455) & (q[:, 2] > 0.036) & (q[:, 2] < 0.0412); m = made_of(p, n, edge, ao, DARK, 0.5, 0.2, 0.6, BARE); m["colour"][lens] = (0.93, 0.96, 1.0); m["rough"][lens] = 0.12; glow = np.where(lens, 0.85, 0)
    elif name == "beacon": dome = (y > 2.286) & (np.hypot(x + 0.33, z + 0.63) < 0.0485); m = made_of(p, n, edge, ao, DARK, 0.5, 0.0, 0.5, BARE); m["colour"][dome] = (0.95, 0.42, 0.06); m["rough"][dome] = 0.15; glow = np.where(dome, 0.45, 0)
    elif name == "panel":
        q = (p - v(0, 1.335, 0.60)) @ s.lean(0.42); u, h, d = q[:, 0], q[:, 1], q[:, 2]; m = made_of(p, n, edge, ao, hue("#34383b"), 0.62, 0.0, 0.7, BARE); on = (np.abs(u + 0.20) < 0.0985) & (np.abs(h) < 0.0525) & (d < -0.036) & (d > -0.0445); art = drawn((u + 0.20) / 0.0985, h / 0.0525); m["colour"][on] = art[on]; m["rough"][on] = 0.12; glow = np.where(on, 1.0, 0)
        k = np.clip(((u - 0.08) / 0.050 + 0.5).astype(int), 0, 4); key = (d < -0.0505) & (u > 0.05) & (h < -0.01); knob = (d < -0.0505) & (u > 0.05) & (h > 0.01); m["colour"][key] = np.array([SAFE, hue("#b9bcbd"), hue("#b9bcbd"), hue("#5cb3f2"), SAFE], F)[k[key]] * 0.9; m["colour"][knob] = STEEL * 0.7; m["metal"][knob] = 0.8
    elif name == "levers": ball = y > 1.2885; rod_ = (y > 1.196) & ~ball; m = made_of(p, n, edge, ao, hue("#303336"), 0.62, 0.0, 0.7, BARE); m["colour"][rod_] = STEEL * 0.8; m["metal"][rod_] = 0.9; m["rough"][rod_] = 0.35; k = np.clip(np.round((z - 0.012) / 0.085).astype(int), 0, 2); m["colour"][ball] = np.array([SAFE, hue("#2b2d2f"), hue("#c9ccce")], F)[k[ball]]; m["rough"][ball] = 0.35
    elif name == "mast": rod_ = (np.abs(ax - 0.13) < 0.022) & (y > 1.385) & (y < 2.49); wheel = (np.abs(ax - 0.215) < 0.014) & (y > 2.445) & (np.abs(z - 1.165) < 0.052); m = plated(p, n, edge, ao, hue("#43484c"), 1.6); bright = rod_ | wheel; m["colour"][bright] = STEEL; m["metal"][bright] = 1.0; m["rough"][bright] = 0.22; rub = (np.abs(np.abs(z - s.MAST) - 0.052) < 0.010) & (ax > 0.29) & (n[:, 2] ** 2 > 0.5) & (y < 2.0); m["colour"] = mix(m["colour"], STEEL * 0.85, rub * (0.35 + 0.5 * step(0.35, 0.6, clouds(p, 9, 4)))); m["metal"] = np.where(rub, 0.8, m["metal"])
    elif name == "chains": m = made_of(p, n, edge, ao, hue("#6b6c6b"), 0.42, 0.9, 0.7, STEEL)
    elif name == "carriage": m = plated(p, n, edge, ao, SAFE, 1.8)
    elif name == "forks": m = plated(p, n, edge, ao, hue("#3b3f43"), 2.0); worn = step(1.40, 1.75, z) * (y > s.UP - 0.012) * step(0.30, 0.55, clouds(p, 10, 8)); m["colour"] = mix(m["colour"], STEEL * 0.85, worn * 0.9); m["metal"] = np.maximum(m["metal"], worn * 0.95); m["rough"] = np.where(worn > 0.5, 0.42, m["rough"])
    elif name == "hoses": m = made_of(p, n, edge, ao, RUBBER, 0.6, 0.0, 0.5)
    elif name == "case":
        at, half = s.CASE; q = p - v(*at); m_ = np.abs(q); foot = y < at[1] - half[1] - 0.004; corner = (m_[:, 0] > half[0] - 0.053) & (m_[:, 1] > half[1] - 0.053) & (m_[:, 2] > half[2] - 0.053) | (m_[:, 2] > half[2] + 0.0105) | (m_[:, 0] > half[0] + 0.0105); mark = (q[:, 2] > half[2] - 0.02) & (s.patch(q[:, 0] + 0.30, q[:, 1] + 0.03, 0.095, 0.095, 0.01) < 0); arrow = mark & (((np.abs(q[:, 0] + 0.30) < 0.016) & (np.abs(q[:, 1] + 0.05) < 0.05)) | ((np.abs(q[:, 0] + 0.30) < 0.075 - (q[:, 1] + 0.03) * 1.1) & (q[:, 1] > -0.01) & (q[:, 1] < 0.04)))
        m = plated(p, n, edge, ao, two(two(two(two(hue("#aeb4b6"), hue("#8f7a5c"), foot), DARK, corner), SAFE, (np.abs(q[:, 1] - half[1] * 0.70) < 0.020) & ~corner & ~foot), WHITE, mark & ~arrow), 1.5); m["colour"][arrow] = DARK
    elif name == "straps": buckle = y > s.CASE[0][1] + s.CASE[1][1] + 0.0185; m = made_of(p, n, edge, ao, hue("#b5581f"), 0.86, 0.0, 0.5); m["high"] = lambda q: 0.00055 * np.sin((q[:, 0] + q[:, 1] + q[:, 2]) * 2 * np.pi / 0.0045); m["colour"] = mix(m["colour"], hue("#2b2e31"), buckle.astype(F))
    elif name == "tail-lamps": lens = z < -1.564; m = made_of(p, n, edge, ao, DARK, 0.5, 0.0, 0.5, BARE); m["colour"][lens] = (0.80, 0.07, 0.04); m["rough"][lens] = 0.15; glow = np.where(lens, 0.6, 0)
    if screw is not None:
        r = screw(p) * 0.55; on = r < 0.0045; m["colour"] = mix(m["colour"], STEEL * 0.72, on.astype(F)); m["metal"] = np.where(on, 0.9, m["metal"]); m["rough"] = np.where(on, 0.45, m["rough"]); m["colour"] = mix(m["colour"], DIRT * 0.5, np.exp(-((r - 0.0056) / 0.0011) ** 2) * 0.7); m["high"] = lambda q: 1.8 * screw_high(screw(q) * 0.55)
    m["dust"] = dusty(name, p, n, ao, clouds(p, 11, 77)) * (1 - (glow > 0)); m["glow"] = glow; m["colour"] = np.clip(m["colour"], 0, 1); return m
