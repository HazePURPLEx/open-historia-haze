"""What the closed rover is made of: `look(part, places, directions, edges, shade)` for bake.py."""
import numpy as np
import cruiser as s, runabout as small, runabout_paint as before
from field import F, step, v
from made import *

SAFE, PANE = hue("#cf5f1d"), hue("#0c1114"); WHEELS = ("tyre", "rim", "hub")
def coat(name): return [255 if name in ("hull", "guards", "skirts", "ports", "hatches") else 0, 0, 0, 0]
def dusty(name, p, n, ao, luck):
    y = p[:, 1]; low = step(1.55, 0.25, y); up = np.clip(n[:, 1], 0, 1); return np.clip(low ** 1.4 * (0.20 + 0.75 * luck) + 0.50 * up ** 2 * step(0.32, 0.66, luck) + 0.30 * step(0.8, 0.35, ao) * low + 0.12 * step(0.5, 0.75, luck) + {"tyre": 0.28, "arms": 0.25, "steps": 0.25, "ledge": 0.25, "frame": 0.3, "guards": 0.12, "lamps": -0.4, "tail-lamps": -0.3, "lamp-bar": -0.2, "glass": -0.10}.get(name, 0) * (0.4 + luck), 0, 1)

def look(name, p, n, edge, ao):
    if name in WHEELS: m = before.look(name, s.as_small(p), n, edge, ao); m["dust"] = dusty(name, p, n, ao, clouds(p, 11, 77)); return m
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; ax = np.abs(x); glow = np.zeros(len(p), F); screw = None; two = lambda a, b, t: mix(np.tile(a, (len(p), 1)) if a.ndim == 1 else a, b, np.asarray(t).astype(F)); m = None
    if name == "hull":
        on = ax > 0.5; low = y < 1.355; band = on & (np.abs(y - 1.262) < 0.040) & (z < 1.93); thin = on & (np.abs(y - 1.200) < 0.007) & (z < 1.93); box = on & (s.patch(z + 1.12, y - 1.62, 0.22, 0.20, 0.05) < 0); m = plated(p, n, edge, ao, two(two(two(WHITE, GREY, (low & (y < 1.14)) | box | ((y > 2.2) & (np.abs(ax) < 0.52) & (z < 0.62))), SAFE, band), DARK, thin), 1.0, 0.06)
        inner = s.hull(p) < -0.024; m["colour"][inner] = hue("#232628"); m["rough"][inner] = 0.9; m["metal"][inner] = 0
        line = on & (np.abs(z + 1.44) < 0.0040) & (np.abs(y - 1.78) < 0.26); glow = np.where(line, 1.0, 0); m["colour"][line] = BLUE
        def screw(q): e = np.abs(q[:, 0]) > 0.6; a = np.abs(np.abs(q[:, 2] + 1.12) - 0.28); return np.where(e, screws(a, q[:, 1], [(0.0, h) for h in (1.42, 1.62, 1.84, 2.04)] + [(0.14, 1.42), (0.14, 1.88)]), screws(np.abs(q[:, 0]), (q[:, 2] + 0.2) % 0.40 - 0.2, [(0.485, 0.0), (0.555, 0.0)]) + 9 * (q[:, 1] < 2.2)) * 0.8
    elif name == "glass": m = made_of(p, n, edge, ao, PANE, 0.07, 0.0, 0.0); m["colour"][:] = PANE; m["rough"] = 0.06 + 0.22 * step(0.55, 0.8, clouds(p, 7, 31)) * step(0.2, 0.9, clouds(p, 30, 12)); m["high"] = None
    elif name in ("seals", "wipers", "masts"): m = made_of(p, n, edge, ao, RUBBER, 0.78, 0.0, 0.5, hue("#505254"))
    elif name == "hatches":
        port = np.hypot(z - s.HATCH[2], y - 1.83); d = s.hatch(p); f = s.hull(p); lens = (port < 0.128); ring_ = (port < 0.175) & ~lens; bar = (z > 0.47) & (np.abs(y - 1.51) < 0.05); hinge = (z < 0.14) & (d > -0.075); m = plated(p, n, edge, ao, two(two(two(WHITE, DARK, ring_), GREY, hinge), SAFE, bar & (f > 0.026)), 1.2); m["colour"][lens] = PANE; m["rough"][lens] = 0.08; m["metal"][lens] = 0; r = np.abs(port - 0.150) < 0.010; bolt = ring_ & (f > 0.0225) & r; m["colour"][bolt] = STEEL; m["metal"][bolt] = 0.9
    elif name in ("rails", "ledge", "steps"): paint_ = SAFE if name == "rails" else DARK; m = made_of(p, n, edge, ao, paint_ if name != "ledge" else hue("#4b4f53"), 0.52, 0.2, 0.9, BARE); m["colour"] = np.where(((name == "ledge") & (y > 0.75))[:, None] if name == "ledge" else np.zeros((len(p), 1), bool), SAFE * (0.85 + 0.3 * clouds(p, 9, 5))[:, None], m["colour"])
    elif name == "frame": m = plated(p, n, edge, ao, hue("#44484c"), 1.2)
    elif name == "arms": pin = np.hypot(y - 0.86, z - 2.24) < 0.042; m = plated(p, n, edge, ao, two(GREY, STEEL, pin), 1.2); m["metal"] = np.where(pin, 0.9, m["metal"])
    elif name == "damper": m = plated(p, n, edge, ao, SAFE, 1.2)
    elif name == "guards": q = p - s.WHEEL; r = np.hypot(q[:, 1], q[:, 2]); m = plated(p, n, edge, ao, two(WHITE, DARK, q[:, 0] > 0.158), 1.2); under = r < 0.615; m["colour"][under] = m["colour"][under] * 0.35 + 0.02
    elif name == "skirts": m = plated(p, n, edge, ao, two(GREY, DARK, (x > 1.028)), 1.3); screw = lambda q: screws(np.abs(q[:, 2] - 1.00), np.abs(q[:, 1] - 0.90), [(0.085, 0.078)]) + 9 * (q[:, 0] < 1.0)
    elif name == "nose": drum = (np.hypot(y - 0.86, z - 2.42) < 0.080) & (ax < 0.125); m = plated(p, n, edge, ao, DARK, 1.3); m["metal"] = np.maximum(m["metal"], 0.3); m["colour"][drum] = STEEL * 0.85; m["metal"][drum] = 0.85; m["rough"][drum] = 0.5
    elif name == "lamps": q = p - s.LAMP; r = np.hypot(q[:, 0], q[:, 1]); lens = (r < 0.097) & (q[:, 2] > -0.004); m = made_of(p, n, edge, ao, DARK, 0.5, 0.0, 0.5, BARE); m["colour"][lens] = (0.93, 0.96, 1.0); m["rough"][lens] = 0.1; glow = np.where(lens, 0.75, 0); ring_ = (~lens) & (q[:, 2] > 0.036); m["colour"][ring_] = STEEL; m["metal"][ring_] = 0.95; m["rough"][ring_] = 0.35
    elif name == "lamp-bar": lens = (np.min([np.abs(ax - k) for k in (0.105, 0.305, 0.495)], axis=0) < 0.081) & (np.abs(y - 2.435) < 0.035) & (z > 1.255) & (z < 1.2655); m = made_of(p, n, edge, ao, DARK, 0.5, 0.2, 0.6, BARE); m["colour"][lens] = (0.93, 0.96, 1.0); m["rough"][lens] = 0.12; glow = np.where(lens, 0.85, 0)
    elif name == "tail-lamps": lens = (np.abs(x - 0.850) < 0.0375) & (z < -2.2395) & (z > -2.2495) & (np.abs(y - 1.70) < 0.155); m = made_of(p, n, edge, ao, DARK, 0.5, 0.0, 0.5, BARE); m["colour"][lens] = np.where((y > 1.755)[:, None], v(0.90, 0.45, 0.08), v(0.80, 0.07, 0.04))[lens]; m["rough"][lens] = 0.15; glow = np.where(lens, 0.6, 0)
    elif name == "rack": m = made_of(p, n, edge, ao, hue("#5a5e62"), 0.50, 0.55, 0.8, BARE)
    elif name == "cases": m = plated(p, n, edge, ao, two(two(hue("#b9bcbd"), SAFE * 0.95, (x > 0) & (z > -0.8)), hue("#5d656b"), z < -0.8), 1.4)
    elif name == "straps": m = made_of(p, n, edge, ao, WEB, 0.86, 0.0, 0.5); m["high"] = lambda q: 0.00055 * np.sin((q[:, 0] + q[:, 1] + q[:, 2]) * 2 * np.pi / 0.0045)
    elif name == "roll": q = p[:, 0] + 0.33; tie = np.abs(np.abs(q) - 0.18) < 0.0175; m = before.cloth(p, n, edge, ao, hue("#8d8069")); far = z < -1.30; m["colour"] = np.where((far & ~tie)[:, None], m["colour"] * (hue("#59605a") / hue("#8d8069")), m["colour"]); m["colour"] = np.where(tie[:, None], hue("#2f3234") * 1.0, m["colour"])
    elif name == "dish": q = p - s.DISH; t = q @ s.DISH_WAY; r = np.linalg.norm(q - t[:, None] * s.DISH_WAY, axis=1); bowl = (r > 0.07) & (t > -0.02) & (t < 0.075); m = plated(p, n, edge, ao, two(two(DARK, WHITE, bowl), SAFE, bowl & (r > 0.262)), 0.8)
    elif name == "ports":
        q = p - s.PORT; d = s.patch(q[:, 0], q[:, 1], 0.270, 0.440, 0.13); m = plated(p, n, edge, ao, two(two(WHITE, SAFE, np.abs(d) < 0.036), DARK, (np.abs(q[:, 0]) > 0.265) & (np.abs(np.abs(q[:, 1]) - 0.24) < 0.06) & (q[:, 2] < -0.05)), 1.2); hold = (q[:, 2] < -0.062) & (d < -0.04) & ((np.abs(q[:, 1] - 0.20) < 0.02) | (np.hypot(q[:, 0], q[:, 1] + 0.10) < 0.075)); m["colour"][hold] = np.tile(DARK, (len(p), 1))[hold]; screw = lambda q_: (lambda q: screws(np.abs(q[:, 0]), np.abs(q[:, 1]), [(0.195, 0.36), (0.200, 0.12)]) + 9 * (q[:, 2] > -0.05))(q_ - s.PORT)
    elif name == "air": valve = y > 1.885; band = np.minimum(np.abs(y - 1.24), np.abs(y - 1.68)) < 0.0165; m = plated(p, n, edge, ao, two(two(hue("#c9ccce"), DARK, band), STEEL, valve), 1.2); m["metal"] = np.where(valve, 0.9, m["metal"])
    if screw is not None:
        r = screw(p) * 0.55; on = r < 0.0045; m["colour"] = mix(m["colour"], STEEL * 0.72, on.astype(F)); m["metal"] = np.where(on, 0.9, m["metal"]); m["rough"] = np.where(on, 0.45, m["rough"]); m["colour"] = mix(m["colour"], DIRT * 0.5, np.exp(-((r - 0.0056) / 0.0011) ** 2) * 0.7); m["high"] = lambda q: 1.8 * screw_high(screw(q) * 0.55)
    m["dust"] = dusty(name, p, n, ao, clouds(p, 11, 77)) * (1 - (glow > 0)); m["glow"] = glow; m["colour"] = np.clip(m["colour"], 0, 1); return m
