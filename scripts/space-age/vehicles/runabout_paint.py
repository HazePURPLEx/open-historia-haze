"""What the runabout is made of: `look(part, places, directions, edges, shade)` for bake.py."""
import numpy as np
import runabout as s
from field import F, step, v
from made import *

SAFE, SEATS, PAD = hue("#cf5f1d"), hue("#4a4e52"), hue("#2b2d2f")
def coat(name): return {"spring": [0, 255, 0, 0], "hooks": [0, 255, 0, 0]}.get(name, [255 if name in ("nose", "sides", "guards", "bed") else 0, 0, 0, 0])
def dusty(name, p, n, ao, luck):
    y = p[:, 1]; low = step(1.05, 0.10, y); up = np.clip(n[:, 1], 0, 1); return np.clip(low ** 1.3 * (0.22 + 0.70 * luck) + 0.55 * up ** 2 * step(0.30, 0.65, luck) + 0.35 * step(0.8, 0.35, ao) * low + 0.14 * step(0.5, 0.75, luck) + {"tyre": 0.28, "floor": 0.40, "rim": 0.10, "arms": 0.2, "guards": 0.12, "frame": 0.25, "lamps": -0.4, "tail-lamps": -0.3, "lamp-bar": -0.2}.get(name, 0) * (0.4 + luck), 0, 1)

def look(name, p, n, edge, ao):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; ax = np.abs(x); glow = np.zeros(len(p), F); screw = None; two = lambda a, b, t: mix(np.tile(a, (len(p), 1)) if a.ndim == 1 else a, b, np.asarray(t).astype(F)); m = None
    if name == "nose":
        band = (np.abs(ax - 0.300) < 0.030) & (y > 0.68) & (z < 1.52); m = plated(p, n, edge, ao, two(two(WHITE, GREY, y < 0.645), SAFE, band & (y > 0.645)), 1.0, 0.06); inner = (s.hood(p) < -0.011); m["colour"][inner] = hue("#2c2f31"); m["rough"][inner] = 0.85; m["metal"][inner] = 0
        screw = lambda q: screws(np.abs(q[:, 0]), q[:, 2], [(0.205, 0.90), (0.205, 1.32), (0.205, 1.11), (0.030, 0.885), (0.030, 1.335)]) + 9 * (q[:, 1] < 0.68)
    elif name == "guards": m = plated(p, n, edge, ao, two(WHITE, DARK, np.abs(x - 0.86) > 0.166), 1.2); l, r, a = s.about(p); under = r < 0.4925; m["colour"][under] = m["colour"][under] * 0.35 + 0.02; screw = lambda q: (lambda l, r, a: screws(np.abs(l), a, [(0.110, 0.9), (0.110, np.pi - 0.9)]) + 9 * (r < 0.495))(*s.about(q))
    elif name == "sides": m = plated(p, n, edge, ao, two(two(WHITE, SAFE, (np.abs(y - 0.475) < 0.020) & (x > 0.70)), DARK, y > 0.566), 1.4); screw = lambda q: screws(np.abs(np.abs(q[:, 2]) - 0.30), q[:, 1], [(0.030, 0.525), (0.030, 0.425), (0.245, 0.525), (0.245, 0.425)]) + 9 * (q[:, 0] < 0.70)
    elif name == "bed":
        out = (ax > 0.592) | (z < -1.638); inside = (ax < 0.580) & (z > -1.63) & (z < -0.65) & (y > 0.62); m = plated(p, n, edge, ao, two(two(two(WHITE, GREY, inside), DARK, y > 0.860), SAFE, (np.abs(y - 0.672) < 0.022) & out), 1.4); screw = lambda q: screws(np.abs(q[:, 0]), q[:, 1], [(0.44, 0.82), (0.44, 0.62), (0.35, 0.82), (0.35, 0.62)]) + 9 * (q[:, 2] > -1.63)
    elif name == "tyre": m = made_of(p, n, edge, ao, hue("#2a2a2b"), 0.90, 0.0, 0.45, hue("#4b4845")); m["high"] = lambda q: 0.0012 * (clouds(q, 160, 3, 2) - 0.5)
    elif name == "rim": l, r, a = s.about(p); bolts = (np.abs(r - 0.108) < 0.014) & (l > 0.100); m = plated(p, n, edge, ao, two(two(hue("#a9adb0"), DARK, l < -0.02), STEEL, bolts), 1.3); m["metal"] = np.where(bolts, 0.9, np.maximum(m["metal"], 0.35))
    elif name == "hub": l, r, a = s.about(p); cap = l > 0.045; m = plated(p, n, edge, ao, two(hue("#4a4e52"), SAFE, cap), 1.2)
    elif name in ("arms", "frame"): m = plated(p, n, edge, ao, hue("#45494d"), 1.2); m["metal"] = np.maximum(m["metal"], 0.25)
    elif name == "spring": w = s.unit(s.TOP_ - s.LOW_); m = plated(p, n, edge, ao, SAFE, 0.6)
    elif name == "lamps": q = p - v(0.225, 0.665, 1.565); r = np.hypot(q[:, 0], q[:, 1]); lens = (r < 0.0585) & (q[:, 2] > 0.004); m = made_of(p, n, edge, ao, DARK, 0.5, 0.0, 0.5, BARE); m["colour"][lens] = (0.93, 0.96, 1.0); m["rough"][lens] = 0.1; glow = np.where(lens, 0.75, 0); ring_ = (~lens) & (q[:, 2] > 0.046); m["colour"][ring_] = STEEL; m["metal"][ring_] = 0.95; m["rough"][ring_] = 0.35
    elif name == "floor": mat = (y > 0.5205) & (np.abs(ax - 0.32) < 0.216) & (np.abs(z - 0.34) < 0.222); tunnel = (y > 0.523) & (ax < 0.075); m = plated(p, n, edge, ao, two(hue("#5d6165"), GREY, tunnel), 1.2); m["colour"][mat] = PAD * 1.1; m["rough"][mat] = 0.9
    elif name == "bumper": drum = (np.hypot(y - 0.545, z - 1.67) < 0.058) & (ax < 0.093); m = plated(p, n, edge, ao, DARK, 1.3); m["metal"] = np.maximum(m["metal"], 0.3); m["colour"][drum] = STEEL * 0.85; m["metal"][drum] = 0.85; m["rough"][drum] = 0.5
    elif name in ("hooks",): m = plated(p, n, edge, ao, SAFE, 1.3)
    elif name == "seats":
        side = np.abs(ax - s.SEAT) > 0.172; m = cloth(p, n, edge, ao, SEATS); m["colour"] = np.where(side[:, None], m["colour"] * (PAD / SEATS), m["colour"]); m["rough"] = np.where(side, 0.72, m["rough"])
    elif name == "belts": f = s.strap_at(p); clip = (np.abs(ax - s.SEAT) < 0.038) & (np.abs(z + 0.235) < 0.042) & (y > 0.803); m = made_of(p, n, edge, ao, hue("#b5581f"), 0.85, 0.0, 0.3); m["high"] = lambda q: 0.0005 * np.sin((q[:, 1] + q[:, 2]) * 2 * np.pi / 0.0042); m["colour"][clip] = hue("#2b2e31"); m["rough"][clip] = 0.45
    elif name in ("seat-frames", "cage"): m = made_of(p, n, edge, ao, hue("#5a5e62") if name == "cage" else hue("#4a4d50"), 0.50, 0.55, 0.8, BARE); 
    elif name == "grips": m = made_of(p, n, edge, ao, PAD, 0.88, 0.0, 0.5)
    elif name == "dash":
        q = (p - s.DASH) @ s.DASH_WAY; u, h, d = q[:, 0], q[:, 1], q[:, 2]; m = made_of(p, n, edge, ao, hue("#34383b"), 0.62, 0.0, 0.7, BARE); shown = np.zeros(len(p), bool)
        for at, w, k in ((0.0, 0.146, 0.052), (-0.325, 0.086, 0.046)): on = (np.abs(u - at) < w) & (np.abs(h) < k) & (d < -0.045) & (d > -0.0525); art = drawn((u - at) / w, h / k); m["colour"][on] = art[on]; m["rough"][on] = 0.12; m["metal"][on] = 0; shown |= on
        glow = np.where(shown, 1.0, 0); k = np.clip(((u - 0.215) / 0.042 + 0.5).astype(int), 0, 5); key = (d < -0.061) & (u > 0.19) & (h < -0.01); knob = (d < -0.061) & (u > 0.19) & (h > 0.01); m["colour"][key] = np.array([SAFE, hue("#b9bcbd"), hue("#b9bcbd"), hue("#b9bcbd"), hue("#5cb3f2"), SAFE], F)[k[key]] * 0.9; m["colour"][knob] = STEEL * 0.7; m["metal"][knob] = 0.8
    elif name == "yoke": q = (p - s.YOKE) @ s.lean(0.42); hand = (np.abs(q[:, 0]) > 0.122) & (q[:, 1] > -0.05); button = q[:, 1] > 0.0985; m = made_of(p, n, edge, ao, hue("#303336"), 0.60, 0.0, 0.8, BARE); m["rough"][hand] = 0.88; m["colour"][button] = SAFE
    elif name == "lamp-bar": lens = (np.abs(np.abs(ax - 0.2025) - 0.1025) < 0.083) & (np.abs(y - 2.135) < 0.029) & (z > 0.118) & (z < 0.1262); m = made_of(p, n, edge, ao, DARK, 0.5, 0.2, 0.6, BARE); m["colour"][lens] = (0.93, 0.96, 1.0); m["rough"][lens] = 0.12; glow = np.where(lens, 0.85, 0)
    elif name == "tail-lamps": lens = (np.abs(x - 0.505) < 0.0545) & (np.abs(y - 0.755) < 0.0305) & (z < -1.675); m = made_of(p, n, edge, ao, DARK, 0.5, 0.0, 0.5, BARE); m["colour"][lens] = (0.80, 0.07, 0.04); m["rough"][lens] = 0.15; glow = np.where(lens, 0.6, 0)
    elif name == "cases": big = x < 0.045; m = plated(p, n, edge, ao, two(hue("#b9bcbd"), SAFE * 0.95, ~big), 1.4)
    elif name == "latches": m = made_of(p, n, edge, ao, hue("#3a3d40"), 0.55, 0.5, 0.9, BARE)
    elif name == "lashings": buckle = y > 1.0225; m = made_of(p, n, edge, ao, WEB, 0.86, 0.0, 0.5); m["high"] = lambda q: 0.00055 * np.sin((q[:, 0] + q[:, 1] + q[:, 2]) * 2 * np.pi / 0.0045); m["colour"] = mix(m["colour"], hue("#2b2e31"), buckle.astype(F))
    elif name == "air": valve = x > 0.485; band = np.abs(np.abs(x - 0.295) - 0.085) < 0.0125; m = plated(p, n, edge, ao, two(two(hue("#c9ccce"), DARK, band), STEEL, valve), 1.2); m["metal"] = np.where(valve, 0.9, m["metal"])
    elif name == "spade": blade = z < -1.18; handle = (z > -0.94); m = made_of(p, n, edge, ao, hue("#3b3e41"), 0.6, 0.2, 0.8, BARE); m["colour"] = np.where(blade[:, None], STEEL * 0.8, m["colour"]); m["metal"] = np.where(blade, 0.9, m["metal"]); m["colour"] = np.where((z > -0.60)[:, None], SAFE, m["colour"])
    elif name in ("mast", "lines"): m = made_of(p, n, edge, ao, RUBBER, 0.7, 0.0, 0.5)
    lit = glow > 0
    if screw is not None:
        r = screw(p) * 0.55; on = r < 0.0045; m["colour"] = mix(m["colour"], STEEL * 0.72, on.astype(F)); m["metal"] = np.where(on, 0.9, m["metal"]); m["rough"] = np.where(on, 0.45, m["rough"]); m["colour"] = mix(m["colour"], DIRT * 0.5, np.exp(-((r - 0.0056) / 0.0011) ** 2) * 0.7); m["high"] = lambda q: 1.8 * screw_high(screw(q) * 0.55)
    m["dust"] = dusty(name, p, n, ao, clouds(p, 11, 77)) * (1 - lit); m["glow"] = glow; m["colour"] = np.clip(m["colour"], 0, 1); return m
def cloth(p, n, edge, ao, base):
    m = made_of(p, n, edge, ao, base, 0.90, 0.0); rub = step(0.05, 0.55, edge + (clouds(p, 30, 2) - 0.45) * 0.9); m["colour"] = mix(m["colour"], np.clip(base * 1.5 + 0.03, 0, 1), rub * 0.5); m["colour"] = mix(m["colour"], DIRT * 0.8, step(0.50, 0.78, clouds(p, 9, 50)) * 0.35); m["high"] = lambda q: 0.0004 * np.sin(q[:, 0] * 2 * np.pi / 0.006) * np.sin((q[:, 1] + q[:, 2]) * 2 * np.pi / 0.006) + 0.004 * (clouds(q, 26, 8, 2) - 0.5); return m
