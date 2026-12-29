"""The closed rover people drive far in, as fine shapes: python3 cruiser.py - <folder> [part ...]
5.4 metres long and 2.5 wide, six wheels, a cabin with air in it, a hatch on either side, and two ports behind where suits hang outside. Its front is +z, its wheels stand at y 0. bake.py makes it light and paints it (../suits/bake.py). Its wheels are the runabout's, larger."""
import os, sys, time
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "suits"))
from field import *
import runabout as small
from runabout import X, Y, Z, TURN, even, groove, lean, low, patch, pipe

PARTS = {}
def part(name, lo, hi, h, pair=False):
    def keep(f): PARTS[name] = (f, lo, hi, h, pair); return f
    return keep
sides_ = lambda p: np.abs(p[:, X])

# --- Wheels: the front one on the left side; all six are this one.
K, WHEEL = F(1.24), v(1.06, 0.533, 1.80)
def as_small(p): return (p - WHEEL) / K + small.WHEEL
AROUND = (WHEEL - v(0.25, 0.56, 0.56), WHEEL + v(0.25, 0.56, 0.56))
for name in ("tyre", "rim", "hub"): part(name, *AROUND, 0.0042)(lambda p, f=small.PARTS[name][0]: f(as_small(p)) * K)
@part("arms", (0.40, 0.30, 1.55), (1.02, 1.12, 2.40), 0.0042)
def arms(p):
    f = smin(rod(p, (0.70, 0.86, 2.24), (0.86, 0.56, 1.84), 0.058, 0.044), disc(p, (0.85, 0.533, 1.80), (1, 0, 0), 0.098, 0.075, 0.01), 0.05); f = low(f, disc(p, (0.70, 0.86, 2.24), (1, 0, 0), 0.082, 0.085, 0.008), disc(p, (0.70, 0.86, 2.24), (1, 0, 0), 0.040, 0.100, 0.004)); f = groove(f, np.where(p[:, Z] > 1.98, p[:, Y] - 0.86 + 0.75 * (2.24 - p[:, Z]), 1), 0.012, 0.010)
    return low(f, rod(p, (0.80, 0.62, 1.80), (0.73, 1.06, 1.86), 0.026), disc(p, (0.80, 0.60, 1.80), (1, 0, 0), 0.044, 0.036), box(p, (0.62, 0.86, 2.20), (0.14, 0.07, 0.06), 0.02))
@part("damper", (0.68, 0.62, 1.70), (0.86, 1.10, 1.98), 0.0034)
def damper(p):
    a, b = v(0.795, 0.66, 1.805), v(0.735, 1.03, 1.855); w = unit(b - a); long = np.linalg.norm(b - a); q = p - a; t = q @ w; s = np.cross(w, v(0, 0, 1)); c = np.cross(w, s); r, g = np.hypot(q @ s, q @ c), np.arctan2(q @ c, q @ s); k = t / long * 6.5 - g / TURN; near = ((k + 0.5) % 1 - 0.5) * long / 6.5
    return low(np.maximum(np.hypot(r - 0.056, near) - 0.0115, np.maximum(-t, t - long)), disc(p, a, w, 0.070, 0.010), disc(p, b, w, 0.070, 0.010))

# --- The hull.
def wide(y): return 0.80 + 0.285 * step(1.06, 1.34, y) - 0.30 * step(1.55, 2.75, y)
SLOPE = unit(v(0, 0.50, 1.0)); GLASS_AT = v(0, 1.36, 2.20) # (the windscreen: where its foot is, and which way it looks)
def hull(p, off=0.0):
    x, y, z = sides_(p), p[:, Y], p[:, Z]; f = smax(x - wide(y), y - 2.36 + 0.05 * x * x, 0.22); f = smax(f, 0.70 - y, 0.10); screen = (p - GLASS_AT) @ SLOPE
    ahead = smax(smax(screen, z - 2.30 + 0.10 * x * x, 0.10), z + 0.62 * (0.98 - y) - 2.28, 0.10); corner = 0.80 * x + 0.60 * z + 0.24 * (y - 1.36) - 2.015; f = smax(smax(f, ahead, 0.09), corner, 0.07); return smax(f, -2.20 - z, 0.10) - off
# (Where the panes lie: before him, beside that at the two corners, and one on each side.)
def panes(p):
    x, y, z = sides_(p), p[:, Y], p[:, Z]; up = (y - 1.36) * 1.118; ahead = np.where(z > 1.5, patch(x, up - 0.445, 0.515, 0.375, 0.07), 9); a = (0.60 * x - 0.80 * z) + 0.985; near = np.where((z > 1.10) & (x > 0.55), patch(a + 0.105 * (y - 1.75), y - 1.755, 0.205, 0.315, 0.06), 9)
    side = np.where(x > 0.6, patch(z + 0.40, y - 1.755, 0.265, 0.285, 0.07), 9); return ahead, near, side
HATCH = v(0, 1.50, 0.46)
def hatch(p): return np.where(sides_(p) > 0.5, patch(p[:, Z] - HATCH[Z], p[:, Y] - HATCH[Y], 0.375, 0.660, 0.17), 9)
@part("hull", (-1.14, 0.62, -2.28), (1.14, 2.44, 2.40), 0.0078)
def hull_(p):
    x, y, z = sides_(p), p[:, Y], p[:, Z]; f = hull(p); shell = np.maximum(f, -(f + 0.034)); cut = np.minimum.reduce(panes(p)); shell = smax(shell, -(cut - 0.012), 0.010) # (the openings, a finger wider than the glass)
    d = hatch(p); shell = groove(shell, d, 0.0060, 0.016); port = np.hypot(p[:, Z] - HATCH[Z], y - 1.83); shell = np.where(x > 0.5, np.maximum(shell, -(port - 0.135)), shell)
    # (Joints of its plates: round it before and behind the hatch, along it under the panes, over the roof.)
    on = d > 0.05; line = lambda t: np.where(on, t, 1); shell = groove(shell, line(np.minimum(np.minimum(np.abs(z + 0.80), np.abs(z + 1.44)), np.where(y > 1.2, np.abs(z - 1.02), 1))), 0.0036, 0.007); shell = groove(shell, line(np.where((y > 1.0) & (z < 1.9), y - 1.355, 1)), 0.0036, 0.007); shell = groove(shell, np.where(y > 2.2, np.minimum(np.abs(np.abs(x) - 0.52), np.abs(z - 0.62)), 1), 0.0036, 0.007)
    for at, w, h in ((-1.12, 0.22, 0.20),): shell = groove(shell, np.where((x > 0.5), patch(z - at, y - 1.62, w, h, 0.05), 1), 0.0040, 0.008)
    slots = np.where((x > 0.5), patch(z + 1.78, (y - 1.72 + 0.03) % 0.06 - 0.03, 0.26, 0.013, 0.010), 9); slots = np.maximum(slots, np.abs(y - 1.72) - 0.175); return np.maximum(shell, -np.maximum(slots, -(f + 0.022)))
@part("glass", (-1.12, 1.30, -0.76), (1.12, 2.36, 2.34), 0.0075)
def glass(p): cut = np.minimum.reduce(panes(p)); f = hull(p, -0.013); return np.maximum(np.maximum(f, -(f + 0.018)), cut - 0.017)
@part("seals", (-1.14, 1.28, -0.76), (1.14, 2.38, 2.36), 0.0055)
def seals(p): cut = np.minimum.reduce(panes(p)); return np.hypot(np.maximum(np.abs(cut - 0.004) - 0.012, 0), hull(p, 0.001)) - 0.0075
@part("hatches", (0.55, 0.78, 0.0), (1.14, 2.24, 0.92), 0.0046, True)
def hatches(p):
    x, y, z = p[:, X], p[:, Y], p[:, Z]; f = hull(p); d = hatch(p); port = np.hypot(z - HATCH[Z], y - 1.83); rim = np.maximum(np.abs(port - 0.150) - 0.021, np.abs(f - 0.010) - 0.012); rim = smax(rim, -9 * np.ones_like(rim), 0.001); pane = np.maximum(port - 0.137, np.abs(f + 0.006) - 0.007)
    press = np.maximum(np.abs(patch(z - HATCH[Z], y - 1.20, 0.24, 0.215, 0.07) + 0.016) - 0.012, np.abs(f - 0.002) - 0.007); edge = np.maximum(np.abs(d + 0.030) - 0.016, np.abs(f - 0.003) - 0.009); g = low(rim, pane, press, edge)
    k = np.abs(p - v(0, 0, 0)); bolts = np.maximum(np.hypot(((np.arctan2(y - 1.83, z - HATCH[Z]) / TURN * 10) % 1 - 0.5) * TURN / 10 * 0.150, port - 0.150) - 0.0085, np.abs(f - 0.022) - 0.006); g = low(g, bolts)
    for h in (1.10, 1.86): e = x - wide(np.full_like(y, h)); g = np.minimum(g, low(box(np.stack([e, y - h, z - 0.045], 1), (0.012, 0, 0), (0.024, 0.055, 0.052), 0.010), rod(np.stack([e, y - h, z - 0.045], 1), (0.034, -0.065, 0.0), (0.034, 0.065, 0.0), 0.017)))
    e = x - wide(np.full_like(y, 1.50)); q = np.stack([e, y - 1.50, z - 0.72], 1); return low(g, disc(q, (0.016, 0, 0), (1, 0, 0), 0.046, 0.016), rod(q, (0.040, 0, 0), (0.040, 0.02, -0.17), 0.0155), rod(q, (0.0, 0, 0), (0.042, 0, 0), 0.017))
@part("rails", (0.70, 0.95, -0.10), (1.24, 2.30, 1.02), 0.0044, True)
def rails(p):
    f = 9
    for z in (-0.03, 0.95): at = lambda y, o: (float(wide(F(y))) + o, y, z); f = np.minimum(f, pipe(p, [at(1.36, -0.02), at(1.40, 0.055), at(1.60, 0.062), at(1.88, 0.062), at(2.02, 0.055), at(2.06, -0.03)], 0.0155)); f = low(f, disc(p, at(1.36, 0.004), (1, 0, 0), 0.030, 0.010), disc(p, at(2.06, 0.0), (1, 0, 0), 0.030, 0.012))
    return f
@part("steps", (0.72, 0.28, 0.14), (1.18, 0.98, 0.90), 0.0042, True)
def steps(p):
    f = 9; q = p.copy(); q[:, Z] = np.abs(p[:, Z] - 0.52)
    for y, x in ((0.60, 0.98), (0.34, 1.06)): t = np.maximum(box(p, (x, y, 0.52), (0.105, 0.014, 0.235), 0.006), -box(np.stack([p[:, X], p[:, Y], (p[:, Z] + 0.03) % 0.06 - 0.03], 1), (x, y, 0), (0.070, 0.05, 0.016), 0.008)); f = np.minimum(f, t)
    return low(f, pipe(q, [(0.80, 0.90, 0.245), (0.90, 0.74, 0.245), (1.00, 0.56, 0.245), (1.06, 0.33, 0.245)], 0.0175))

# --- Under it and round it.
@part("frame", (-0.80, 0.52, -2.30), (0.80, 0.80, 2.24), 0.0075)
def frame(p): q = even(p); f = box(q, (0.44, 0.665, -0.02), (0.075, 0.075, 2.10), 0.018); f = low(f, box(p, (0, 0.70, 0), (0.62, 0.030, 1.95), 0.012)); f = np.minimum(f, box(np.stack([p[:, X], p[:, Y], np.abs(p[:, Z] + 0.02) % 0.62 - 0.31], 1), (0, 0.665, 0), (0.56, 0.055, 0.045), 0.012)); return low(f, box(p, (0, 0.615, -0.55), (0.30, 0.080, 0.62), 0.05))
@part("guards", (0.80, 0.86, 1.16), (1.30, 1.22, 2.46), 0.0052)
def guards(p):
    q = p - WHEEL; l, r = q[:, X], np.hypot(q[:, Y], q[:, Z]); f = smax(smax(np.abs(r - 0.622 + 0.4 * np.maximum(0, np.abs(l) - 0.15)) - 0.0095, np.abs(l + 0.02) - 0.205, 0.005), 0.40 - q[:, Y], 0.005); lip = np.maximum(np.hypot(l - 0.185, r - 0.606) - 0.0125, 0.40 - q[:, Y]); return groove(low(f, lip), l - 0.140, 0.0030, 0.004)
@part("skirts", (0.62, 0.72, -2.24), (1.14, 1.32, 2.2), 0.0062, True)
def skirts(p):
    # (Boxes between the wheels, with a lid each.)
    f = 9
    for z, w in ((1.00, 0.145),): b = box(p, (0.86, 0.90, z), (0.17, 0.135, w), 0.035); b = groove(b, np.where(p[:, X] > 0.95, patch(p[:, Z] - z, p[:, Y] - 0.90, w - 0.035, 0.095, 0.03), 1), 0.0035, 0.006); f = np.minimum(f, b); f = low(f, box(p, (1.032, 0.945, z), (0.010, 0.012, 0.045), 0.005))
    return f
@part("nose", (-1.02, 0.52, 2.02), (1.02, 1.24, 2.72), 0.0055)
def nose(p):
    q = even(p); f = pipe(q, [(0, 0.80, 2.60), (0.50, 0.80, 2.585), (0.78, 0.81, 2.47), (0.88, 0.83, 2.24)], 0.044); f = low(f, pipe(q, [(0, 1.10, 2.55), (0.42, 1.10, 2.54), (0.52, 1.05, 2.545), (0.55, 0.80, 2.575)], 0.024), rod(q, (0.40, 0.70, 2.02), (0.40, 0.78, 2.58), 0.034), rod(q, (0.20, 0.80, 2.60), (0.20, 1.10, 2.55), 0.018))
    drum = disc(p, (0, 0.86, 2.42), (1, 0, 0), 0.078, 0.150); a = p[:, X] % 0.014 - 0.007; drum = np.where(np.abs(p[:, X]) < 0.124, np.minimum(drum + 0.016, np.hypot(np.hypot(p[:, Y] - 0.86, p[:, Z] - 2.42) - 0.063, a) - 0.0066), drum); return low(f, drum, box(q, (0.172, 0.86, 2.42), (0.026, 0.090, 0.090), 0.014), box(p, (0, 0.762, 2.40), (0.24, 0.014, 0.17), 0.005))
LAMP = v(0.66, 1.03, 2.262)
@part("lamps", (0.48, 0.86, 2.10), (0.84, 1.20, 2.40), 0.0036, True)
def lamps(p):
    q = p - LAMP; r = np.hypot(q[:, X], q[:, Y]); f = smax(r - 0.118, np.abs(q[:, Z] + 0.03) - 0.075, 0.012); f = np.maximum(f, -np.maximum(r - 0.100, 0.0 - q[:, Z])); g = np.maximum(np.linalg.norm(q * v(1, 1, 1.7), axis=1) - 0.099, -q[:, Z] - 0.01); return low(f, g, ring(p, LAMP + v(0, 0, 0.044), (0, 0, 1), 0.110, 0.008))

# --- On its roof: lamps, a rack with cases, a dish and masts, a folded sheet that shines.
@part("lamp-bar", (-0.66, 2.28, 1.02), (0.66, 2.52, 1.40), 0.0042)
def lamp_bar(p):
    q = even(p); at = 1.21; f = box(p, (0, 2.435, at), (0.60, 0.056, 0.060), 0.020)
    for x in (0.105, 0.305, 0.495): f = np.maximum(f, -box(q, (x, 2.435, at + 0.066), (0.088, 0.042, 0.022), 0.012)); f = np.minimum(f, box(q, (x, 2.435, at + 0.040), (0.082, 0.036, 0.014), 0.009))
    return low(f, np.maximum(box(p, (0, 2.435, at - 0.066), (0.56, 0.044, 0.014), 0.003), 0.005 - np.abs(p[:, X] % 0.030 - 0.015)), rod(q, (0.40, 2.30, at - 0.02), (0.40, 2.42, at - 0.01), 0.022))
@part("rack", (-0.84, 2.26, -1.92), (0.84, 2.62, 0.52), 0.0054)
def rack(p):
    q = even(p); f = pipe(q, [(0.0, 2.555, 0.42), (0.58, 2.555, 0.42), (0.70, 2.55, 0.32), (0.71, 2.55, -0.70), (0.70, 2.55, -1.72), (0.58, 2.555, -1.82), (0.0, 2.555, -1.82)], 0.0205)
    for z in (0.10, -0.70, -1.50): f = low(f, rod(q, (0.0, 2.425, z), (0.71, 2.425, z), 0.016), rod(q, (0.708, 2.25, z), (0.708, 2.55, z), 0.018), box(q, (0.700, 2.292, z), (0.045, 0.022, 0.050), 0.008))
    for x in (0.0, 0.24, 0.48): f = np.minimum(f, box(q, (x, 2.442, -0.70), (0.030, 0.008, 1.08), 0.004))
    return f
CASES = (((-0.36, 2.590, -0.24), (0.30, 0.135, 0.42)), ((0.34, 2.560, -0.10), (0.25, 0.105, 0.30)), ((0.36, 2.600, -1.36), (0.28, 0.145, 0.34)))
@part("cases", (-0.70, 2.42, -1.74), (0.70, 2.77, 0.24), 0.0056)
def cases(p):
    f = np.full(len(p), 9, F)
    for at, half in CASES:
        q = p - v(*at); w, h, d = half; g = box(p, at, half, 0.032); g = groove(g, q[:, 1] - h * 0.42, 0.0040, 0.008); m = np.abs(q); rib = np.maximum(box(p, at, (w + 0.008, h - 0.04, d + 0.008), 0.010), np.minimum(np.abs((q[:, 0] + 0.07) % 0.14 - 0.07) + 9 * (m[:, 0] > w - 0.05), np.abs((q[:, 2] + 0.075) % 0.15 - 0.075) + 9 * (m[:, 2] > d - 0.05)) - 0.014); rib = np.where(q[:, 1] < h * 0.25, rib, 9); f = low(f, g, rib, box(np.stack([m[:, 0], q[:, 1], m[:, 2]], 1), (w * 0.55, h * 0.36, d + 0.007), (0.026, 0.038, 0.010), 0.004))
    return f
@part("straps", (-0.72, 2.40, -1.76), (0.72, 2.79, 0.26), 0.0042)
def straps(p):
    f = np.full(len(p), 9, F)
    for (at, half), zs in zip(CASES, ((-0.46, -0.02), (-0.10,), (-1.52, -1.20))):
        b = box(p, at, tuple(k + 0.009 for k in half), 0.032)
        for z in zs: f = low(f, np.maximum(np.abs(b - 0.0035) - 0.0036, np.abs(p[:, Z] - z) - 0.026), box(p, (at[0] + 0.10, at[1] + half[1] + 0.012, z), (0.042, 0.013, 0.036), 0.006))
    return f
@part("roll", (-0.68, 2.42, -1.70), (0.02, 2.72, -1.00), 0.0046)
def roll(p):
    # (Two rolls: a tent against the sun, and matting for soft ground.)
    f = 9
    for z, r in ((-1.18, 0.098), (-1.42, 0.112)):
        q = p - v(-0.33, 2.452 + r, z); d = np.hypot(q[:, Y], q[:, Z]); a = np.arctan2(q[:, Y], q[:, Z]); g = smax(d - r - 0.004 * np.sin(q[:, X] * 41 + 2 * np.sin(a * 2)) - 0.003 * np.sin(a * 5 + q[:, X] * 9), np.abs(q[:, X]) - 0.300, 0.014); wind = np.abs(((d - a / TURN * 0.022) / 0.022) % 1 - 0.5) * 0.022; g = np.maximum(g, -np.maximum(0.004 - wind, np.where(np.abs(q[:, X]) > 0.285, -1, 1))) if False else g
        for x in (-0.18, 0.18): g = smin(np.maximum(g, -np.maximum(np.abs(q[:, X] - x) - 0.020, (r - 0.010) - d)), np.maximum(np.abs(d - r + 0.004) - 0.004, np.abs(q[:, X] - x) - 0.017), 0.004)
        f = np.minimum(f, g)
    return f
DISH, DISH_WAY = v(-0.42, 2.60, 0.74), unit(v(-0.25, 0.80, 0.52))
@part("dish", (-0.80, 2.24, 0.40), (-0.06, 2.96, 1.10), 0.0042)
def dish(p):
    q = p - DISH; t = q @ DISH_WAY; r = np.linalg.norm(q - t[:, None] * DISH_WAY, axis=1); bowl = np.maximum(np.abs(t - 0.75 * r * r) - 0.006, r - 0.270); f = low(bowl, np.maximum(np.hypot(r - 0.270, t - 0.055) - 0.010, -1), disc(p, DISH - DISH_WAY * 0.035, DISH_WAY, 0.062, 0.038, 0.01), rod(p, (-0.42, 2.26, 0.74), DISH - DISH_WAY * 0.05, 0.028), disc(p, (-0.42, 2.335, 0.74), (0, 1, 0), 0.074, 0.030, 0.008)); tip = DISH + DISH_WAY * 0.24
    a = np.cross(DISH_WAY, v(1, 0, 0)); a = unit(a); b = np.cross(DISH_WAY, a)
    for k in range(3): w = a * np.cos(k * TURN / 3) + b * np.sin(k * TURN / 3); f = np.minimum(f, rod(p, DISH + w * 0.245 + DISH_WAY * 0.045, tip, 0.0062))
    return low(f, disc(p, tip, DISH_WAY, 0.030, 0.026, 0.006))
@part("masts", (0.50, 2.24, -2.06), (0.74, 4.02, -1.80), 0.0052)
def masts(p): return low(rod(p, (0.62, 2.28, -1.93), (0.62, 2.46, -1.93), 0.030), rod(p, (0.62, 2.46, -1.93), (0.60, 4.0, -1.98), 0.0120, 0.0070), disc(p, (0.62, 2.47, -1.93), (0, 1, 0), 0.040, 0.016), disc(p, (0.612, 3.10, -1.95), (0, 1, 0), 0.020, 0.030))

# --- Behind: the two ports a suit hangs on from outside, a ledge to stand on, lamps, air.
PORT = v(0.42, 1.52, -2.20)
@part("ports", (0.06, 0.92, -2.44), (0.78, 2.12, -2.10), 0.0044, True)
def ports(p):
    q = p - PORT; d = patch(q[:, X], q[:, Y], 0.270, 0.440, 0.13); back = q[:, Z]; f = smax(np.abs(d) - 0.034, np.abs(back + 0.03) - 0.075, 0.012); door = smax(d + 0.030, np.abs(back + 0.010) - 0.045, 0.010); door = groove(door, np.abs(patch(q[:, X], q[:, Y] - 0.02, 0.165, 0.300, 0.07)), 0.005, 0.010); f = low(f, door); a = np.arctan2(q[:, Y], q[:, X])
    for x, y in ((-0.300, 0.24), (-0.300, -0.24), (0.300, 0.24), (0.300, -0.24)): f = np.minimum(f, low(box(q, (x, y, -0.085), (0.032, 0.046, 0.032), 0.010), rod(q, (x * 0.9, y, -0.12), (x * 0.9, y + 0.10, -0.12), 0.011)))
    return low(f, pipe(q, [(-0.12, 0.20, -0.05), (-0.12, 0.20, -0.115), (0.0, 0.20, -0.125), (0.12, 0.20, -0.115), (0.12, 0.20, -0.05)], 0.0135), disc(q, (0, -0.10, -0.060), (0, 0, 1), 0.070, 0.014), disc(q, (0, -0.10, -0.080), (0, 0, 1), 0.040, 0.014))
@part("ledge", (-0.96, 0.52, -2.74), (0.96, 1.30, -2.08), 0.0056)
def ledge(p):
    q = even(p); f = box(p, (0, 0.70, -2.42), (0.86, 0.020, 0.24), 0.008); f = np.maximum(f, -box(np.stack([(p[:, X] + 0.04) % 0.08 - 0.04, p[:, Y], (p[:, Z] + 0.05) % 0.10 - 0.05], 1), (0, 0.70, 0), (0.028, 0.05, 0.036), 0.008) - 9 * ((q[:, X] > 0.80) | (np.abs(p[:, Z] + 2.42) > 0.19))); edge = pipe(q, [(0, 0.70, -2.665), (0.76, 0.70, -2.665), (0.865, 0.70, -2.58), (0.87, 0.70, -2.16)], 0.026)
    return low(f, edge, rod(q, (0.52, 0.66, -2.14), (0.52, 0.70, -2.64), 0.026), pipe(q, [(0.84, 0.70, -2.62), (0.86, 1.02, -2.60), (0.86, 1.20, -2.50), (0.85, 1.24, -2.18)], 0.018))
@part("tail-lamps", (0.74, 1.44, -2.30), (0.98, 1.94, -2.12), 0.0034, True)
def tail_lamps(p): at = (0.850, 1.70, -2.205); f = box(p, at, (0.052, 0.175, 0.040), 0.018); f = np.maximum(f, -box(p, (0.850, 1.70, -2.250), (0.040, 0.160, 0.014), 0.010)); return low(f, *(box(p, (0.850, 1.70 + k * 0.105, -2.236), (0.037, 0.047, 0.012), 0.007) for k in (-1, 0, 1)))
@part("air", (-0.12, 0.98, -2.52), (0.12, 2.10, -2.14), 0.0044)
def air(p):
    f = 9
    for x in (-0.0,): f = np.minimum(f, smin(rod(p, (x, 1.12, -2.31), (x, 1.80, -2.31), 0.088), disc(p, (x, 1.93, -2.31), (0, 1, 0), 0.030, 0.034), 0.025))
    band = np.maximum(np.abs(np.hypot(p[:, X], p[:, Z] + 2.31) - 0.091) - 0.005, np.minimum(np.abs(p[:, Y] - 1.24), np.abs(p[:, Y] - 1.68)) - 0.016); return low(f, band, box(p, (0, 1.24, -2.23), (0.05, 0.016, 0.06), 0.005), box(p, (0, 1.68, -2.23), (0.05, 0.016, 0.06), 0.005), disc(p, (0.0, 1.985, -2.31), (0, 1, 0), 0.044, 0.010))
@part("wipers", (-0.5, 1.30, 1.9), (0.5, 1.95, 2.36), 0.0034)
def wipers(p):
    f = np.full(len(p), 9, F); on = lambda x, up, o: tuple(GLASS_AT + v(x, up * 0.894, -up * 0.447) + SLOPE * o)
    for s in (-1, 1): f = low(f, rod(p, on(s * 0.10, 0.035, 0.02), on(s * 0.34, 0.33, 0.022), 0.0085, 0.006), rod(p, on(s * 0.27, 0.10, 0.004), on(s * 0.40, 0.55, 0.004), 0.0072), disc(p, on(s * 0.10, 0.035, 0.012), tuple(SLOPE), 0.024, 0.016))
    return f

# --- What bake.py asks.
STANDS = True # (it darkens the ground it stands on)
AXLES = (0, -2.52, -3.70)
COPIES = {n: [(s, 0, 0, z) for z in AXLES for s in (1, -1)] for n in ("tyre", "rim", "hub", "arms", "damper", "guards")}
MANY = {"tyre": (3400, 0.9), "rim": (1500, 1.0), "hub": (260, 0.9), "arms": (700, 0.6), "damper": (700, 0.5), "hull": (6500, 0.95), "glass": (900, 0.6), "seals": (1600, 0.5), "hatches": (2600, 0.9), "rails": (420, 0.6), "steps": (900, 0.6), "frame": (700, 0.4), "guards": (420, 0.7), "skirts": (600, 0.7), "nose": (1500, 0.7), "lamps": (420, 0.9), "lamp-bar": (900, 0.8), "rack": (1500, 0.6), "cases": (1700, 0.7), "straps": (700, 0.6), "roll": (1300, 0.8), "dish": (1300, 0.8), "masts": (240, 0.4), "ports": (2200, 0.8), "ledge": (1700, 0.6), "tail-lamps": (300, 0.8), "air": (600, 0.7), "wipers": (260, 0.5)}
HIDES = {"frame": ("hull",), "arms": ("hub",), "hatches": ()}
def painter(): import cruiser_paint; return cruiser_paint

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[3:] or PARTS:
        f, lo, hi, h, pair = PARTS[name]; s = time.time(); V, T = shape(f, np.array(lo, F), np.array(hi, F), h); np.savez(f"{out}/{name}.npz", V=V, T=T, pair=pair); print(name, len(T), round(time.time() - s, 1), flush=True)
