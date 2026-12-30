"""The mast that keeps a camp in touch, as fine shapes: python3 aerial.py - <folder> [part ...]
8.4 metres high on a bolted foot: a pole in three lengths with rungs up its back, a cabinet at the height of a hand, and on top a dish, a drum, two rods, what measures the wind, and a red lamp. Its front is +z. bake.py makes it light and paints it (../suits/bake.py)."""
import os, sys, time
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "suits"))
from field import *
from made import clouds
from runabout import X, Y, Z, even, groove, low, patch, pipe

PARTS = {}
def part(name, lo, hi, h, pair=False):
    def keep(f): PARTS[name] = (f, lo, hi, h, pair); return f
    return keep

TOP, JOINTS = 7.55, (0.42, 3.05, 5.55)
def thick(y): return np.interp(y, [0.0, 3.04, 3.06, 5.54, 5.56, TOP], [0.105, 0.098, 0.078, 0.072, 0.054, 0.048]).astype(F)
def turned(p, many):
    """The same all round, `many` times."""
    a = np.arctan2(p[:, X], p[:, Z]); w = 2 * np.pi / many; a = (a + w / 2) % w - w / 2; r = np.hypot(p[:, X], p[:, Z]); return np.stack([r * np.sin(a), p[:, Y], r * np.cos(a)], 1).astype(F)
@part("foot", (-0.64, 0.0, -0.64), (0.64, 0.62, 0.64), 0.0052)
def foot(p):
    y, r = p[:, Y], np.hypot(p[:, X], p[:, Z]); slab = smax(smax(np.maximum(np.abs(p[:, X]), np.abs(p[:, Z])) - 0.60, (np.abs(p[:, X]) + np.abs(p[:, Z])) * 0.7071 - 0.70, 0.02), np.abs(y - 0.055) - 0.055, 0.02); slab = slab + 0.004 * step(0.64, 0.80, clouds(p, 40, 5)); plate = np.maximum(r - 0.37, np.abs(y - 0.124) - 0.013)
    q, e = turned(p, 8), turned(p, 6); bolts = low(np.maximum(np.hypot(e[:, X], e[:, Z] - 0.315) - 0.014, y - 0.215), np.maximum(np.maximum(np.abs(e[:, X]) * 0.866 + np.abs(e[:, Z] - 0.315) * 0.5, np.abs(e[:, Z] - 0.315)) - 0.026, np.abs(y - 0.152) - 0.015), np.maximum(np.hypot(e[:, X], e[:, Z] - 0.315) - 0.034, np.abs(y - 0.139) - 0.003))
    web = np.maximum(np.maximum(np.abs(q[:, X]) - 0.006, 0.09 - q[:, Z]), np.maximum((q[:, Z] - 0.10) * 0.80 + (y - 0.40) * 0.60, np.maximum(0.13 - y, q[:, Z] - 0.33))); sleeve = np.maximum(r - 0.128, np.abs(y - 0.26) - 0.14); return low(slab, plate, bolts, web, sleeve)
@part("pole", (-0.19, 0.38, -0.19), (0.19, 7.62, 0.19), 0.0050)
def pole(p):
    y, r = p[:, Y], np.hypot(p[:, X], p[:, Z]); f = np.maximum(r - thick(y), np.maximum(0.39 - y, y - TOP))
    for j in JOINTS:
        w = float(np.interp(j, [0, 3.0, 5.6], [0.165, 0.150, 0.118])); e = turned(p, 8); f = low(f, np.maximum(r - w, np.abs(np.abs(y - j) - 0.0135) - 0.0115), np.maximum(np.hypot(e[:, X], e[:, Z] - w + 0.026) - 0.0105, np.abs(y - j) - 0.040))
    for j in (1.02, 1.62, 6.20, 6.95): f = low(f, np.maximum(r - thick(y) - 0.010, np.abs(y - j) - 0.022))
    return f
@part("rungs", (-0.26, 0.60, -0.30), (0.26, 6.10, -0.02), 0.0050)
def rungs(p):
    y = p[:, Y]; k = np.clip(np.round((y - 0.80) / 0.30), 0, 17); q = np.stack([np.abs(p[:, X]), y - 0.80 - 0.30 * k, p[:, Z]], 1); f = pipe(q, [(0.0, 0, -0.205), (0.150, 0, -0.205), (0.178, 0.0, -0.180), (0.150, 0.0, -0.060), (0.05, 0, -0.03)], 0.0105); return f
@part("cable", (-0.06, 0.10, 0.02), (0.26, 7.30, 0.26), 0.0042)
def cable(p):
    y = p[:, Y]; r = lambda h: float(np.interp(h, [0, 3.04, 5.56, TOP], [0.112, 0.092, 0.068, 0.058])); path = [(0.08, 0.14, 0.24), (0.09, 0.30, 0.20)] + [(0.66 * (r(h) + b), h, 0.75 * (r(h) + b)) for h, b in ((0.42, 0.066), (0.70, 0.004), (1.7, 0.004), (2.9, 0.012), (3.05, 0.062), (3.2, 0.008), (4.4, 0.004), (5.4, 0.010), (5.55, 0.050), (5.7, 0.006), (6.6, 0.004), (7.25, 0.004))]; f = pipe(p, path, 0.0125)
    k = np.clip(np.round((y - 0.9) / 0.62), 0, 10) * 0.62 + 0.9; c = np.interp(k, [0, 3.04, 5.56, TOP], [0.112, 0.092, 0.068, 0.058]) + 0.004; return low(f, np.maximum(np.hypot(p[:, X] - 0.66 * c, p[:, Z] - 0.75 * c) - 0.0165, np.abs(y - k) - 0.010))
BOX = (0.0, 1.32, 0.205)
@part("cabinet", (-0.27, 0.94, 0.06), (0.27, 1.76, 0.38), 0.0038)
def cabinet(p):
    q = p - v(*BOX); f = box(q, (0, 0, 0), (0.205, 0.285, 0.095), 0.022); door = patch(q[:, X], q[:, Y], 0.180, 0.258, 0.022); f = np.maximum(f, -np.maximum(np.abs(door) - 0.0032, 0.086 - q[:, Z])); glass = np.maximum(patch(q[:, X] - 0.0, q[:, Y] - 0.140, 0.115, 0.066, 0.010), 0.088 - q[:, Z]); f = np.maximum(f, -glass)
    roof = box((q - v(0, 0.312, 0.012)) @ np.array([[1, 0, 0], [0, 0.985, -0.174], [0, 0.174, 0.985]], F), (0, 0, 0), (0.232, 0.008, 0.130), 0.005); s = np.stack([q[:, X], (q[:, Y] + 0.150) % 0.026 - 0.013, q[:, Z]], 1); slots = np.where(np.abs(q[:, Y] + 0.150) < 0.075, box(s, (-0.06, 0, 0.097), (0.085, 0.0045, 0.010), 0.003), 9); f = np.maximum(f, -slots)
    hinge = np.stack([q[:, X], np.abs(q[:, Y]), q[:, Z]], 1); f = low(f, roof, rod(hinge, (-0.196, 0.15, 0.098), (-0.196, 0.20, 0.098), 0.009), box(q, (0.135, -0.02, 0.100), (0.012, 0.045, 0.008), 0.004), rod(q, (0.135, -0.055, 0.112), (0.135, 0.015, 0.112), 0.0075))
    for h in (-0.2, 0.2): f = low(f, box(q, (0, h, -0.11), (0.13, 0.020, 0.012), 0.004), np.maximum(np.maximum(np.abs(np.hypot(q[:, X], p[:, Z]) - 0.112) - 0.006, np.abs(q[:, Y] - h) - 0.018), 0))
    for k, x in enumerate((-0.10, -0.04, 0.03)): f = low(f, rod(q, (x, -0.34, -0.02), (x, -0.27, -0.02), 0.013), pipe(q, [(x, -0.33, -0.02), (x * 0.8, -0.37, -0.05), (x * 0.5, -0.36, -0.10)], 0.008))
    return f

# --- The top.
DISH = v(0.0, 6.58, 0.30); LOOKS = unit(v(0.30, 0.42, 1.0))
def of_dish(p): q = p - DISH; along = q @ LOOKS; side = np.sqrt(np.maximum(0, (q * q).sum(1) - along ** 2)); return along, side
@part("dish", (-0.62, 5.90, -0.06), (0.62, 7.16, 0.92), 0.0056)
def dish(p):
    a, r = of_dish(p); bowl = np.maximum(np.abs(a - 0.62 * r * r) * 0.80 - 0.0065, r - 0.48); rim = np.hypot(r - 0.48, a - 0.62 * 0.48 ** 2) - 0.0125; back = np.maximum(r - 0.085, np.abs(a + 0.040) - 0.045); f = low(bowl, rim, back); u = unit(np.cross(LOOKS, v(0, 1, 0))); w = np.cross(u, LOOKS); tip = DISH + LOOKS * 0.40
    for k in range(3): t = 2.0944 * k + 0.5236; f = low(f, rod(p, DISH + (u * np.cos(t) + w * np.sin(t)) * 0.455 + LOOKS * 0.128, tip, 0.0070))
    q = p - DISH; f = low(f, np.maximum(r - 0.050, np.abs(a - 0.415) - 0.045), rod(p, DISH - LOOKS * 0.06, (0, 6.50, 0.12), 0.030), disc(p, (0, 6.50, 0.115), (1, 0, 0), 0.055, 0.060, 0.008), np.maximum(np.maximum(np.hypot(p[:, X], p[:, Z]) - 0.082, np.abs(p[:, Y] - 6.50) - 0.055), 0.05 - np.hypot(p[:, X], p[:, Z]))); return low(f, rod(p, (0, 6.50, 0.05), (0, 6.50, 0.12), 0.032))
@part("arms", (-0.86, 7.14, -0.22), (0.86, 8.42, 0.22), 0.0046)
def arms(p):
    f = rod(p, (-0.72, 7.24, 0), (0.72, 7.24, 0), 0.021); f = low(f, box(p, (0, 7.24, 0), (0.07, 0.050, 0.075), 0.012), disc(even(p), (0.72, 7.24, 0), (1, 0, 0), 0.026, 0.008, 0.003), rod(even(p), (0.03, 7.10 + 0.06, 0), (0.40, 7.235, 0), 0.010))
    for x, tall in ((-0.66, 1.05), (0.42, 0.72)): f = low(f, rod(p, (x, 7.25, 0), (x, 7.25 + tall, 0), 0.0068), rod(p, (x, 7.22, 0), (x, 7.42, 0), 0.0165), np.linalg.norm(p - v(x, 7.25 + tall, 0), axis=1) - 0.012)
    c = v(0.68, 7.56, 0); f = low(f, rod(p, (0.68, 7.25, 0), c, 0.011), disc(p, c, (0, 1, 0), 0.026, 0.026, 0.006))
    for k in range(3): t = 2.0944 * k + 0.4; e = c + v(np.cos(t) * 0.115, 0, np.sin(t) * 0.115); n = v(-np.sin(t), 0, np.cos(t)); q = p - e; d = np.linalg.norm(q, axis=1); f = low(f, rod(p, c, e, 0.0052), np.maximum(np.abs(d - 0.036) - 0.0036, q @ n))
    return f
@part("drum", (-0.22, 7.50, -0.22), (0.22, 8.02, 0.22), 0.0042)
def drum(p): y, r = p[:, Y], np.hypot(p[:, X], p[:, Z]); f = smax(r - 0.150, np.abs(y - 7.72) - 0.150, 0.045); f = groove(f, y - 7.60, 0.004, 0.006); return low(f, np.maximum(r - 0.105, np.abs(y - 7.555) - 0.030), rod(p, (0, 7.85, 0), (0, 7.925, 0), 0.030), disc(p, (0, 7.90, 0), (0, 1, 0), 0.047, 0.010, 0.004))
@part("beacon", (-0.07, 7.90, -0.07), (0.07, 8.06, 0.07), 0.0026)
def beacon(p): y, r = p[:, Y], np.hypot(p[:, X], p[:, Z]); return low(smax(r - 0.038, np.abs(y - 7.955) - 0.045, 0.024), disc(p, (0, 7.913, 0), (0, 1, 0), 0.046, 0.006, 0.003), np.maximum(np.abs(turned(p, 4)[:, X]) - 0.0022, np.maximum(np.abs(r - 0.043) - 0.0025, np.abs(y - 7.96) - 0.045)))

# --- What bake.py asks.
STANDS = True # (it darkens the ground it stands on)
MANY = {"foot": (2200, 1.1), "pole": (2200, 0.75), "rungs": (1700, 0.4), "cable": (900, 0.4), "cabinet": (1700, 1.5), "dish": (2100, 0.8), "arms": (1500, 0.6), "drum": (420, 0.8), "beacon": (300, 1.0)}
HIDES = {"cable": ()}
def painter(): import aerial_paint; return aerial_paint

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[3:] or PARTS:
        f, lo, hi, h, pair = PARTS[name]; s = time.time(); V, T = shape(f, np.array(lo, F), np.array(hi, F), h); np.savez(f"{out}/{name}.npz", V=V, T=T, pair=pair); print(name, len(T), round(time.time() - s, 1), flush=True)
