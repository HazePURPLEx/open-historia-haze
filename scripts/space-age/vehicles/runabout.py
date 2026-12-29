"""The open runabout people in suits drive short ways in, as fine shapes: python3 runabout.py - <folder> [part ...]
3.4 metres long and 2 wide, two seats with room for the packs on their backs, a cage, a bed with cases. Its front is +z, its wheels stand at y 0. bake.py makes it light and paints it (../suits/bake.py)."""
import os, sys, time
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "suits"))
from field import *

PARTS = {}; X, Y, Z = 0, 1, 2; TURN = 2 * np.pi
def part(name, lo, hi, h, pair=False):
    def keep(f): PARTS[name] = (f, lo, hi, h, pair); return f
    return keep
def even(p): q = p.copy(); q[:, X] = np.abs(q[:, X]); return q
def patch(x, y, w, h, r): q = np.stack([np.abs(x) - (w - r), np.abs(y) - (h - r)], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def groove(f, line, wide=0.004, deep=0.004): return np.maximum(f, -np.maximum(np.abs(line) - wide, -(f + deep)))
def lean(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], F) # (columns: across, up, ahead, leaning back for a over 0)
def low(*fs): return np.minimum.reduce(fs)
def pipe(p, pts, r): return tube(p, pts, r)[0]

# --- A wheel: a tyre that needs no air, with cleats, on a cast rim. All four are this one.
WHEEL, R = v(0.86, 0.43, 1.06), 0.43; COGS = 24
def about(p): q = p - WHEEL; return q[:, X], np.hypot(q[:, Y], q[:, Z]), np.arctan2(q[:, Y], q[:, Z])
AROUND = (WHEEL - v(0.20, 0.45, 0.45), WHEEL + v(0.20, 0.45, 0.45))
@part("tyre", *AROUND, 0.0035)
def tyre(p):
    l, r, a = about(p); side = np.abs(l); crown = 0.408 - 0.9 * np.maximum(0, side - 0.06) ** 2 / 0.09 * 0.25
    f = smax(smax(r - crown, 0.292 - r, 0.010), side - 0.142 + 0.55 * np.maximum(0, r - 0.375) ** 2 / 0.05, 0.030)
    f = groove(f, r - 0.366, 0.0022, 0.004); f = groove(f, r - 0.318, 0.0022, 0.004) # (rings on its flank)
    for sign, shift in ((1, 0.0), (-1, 0.5)): # (cleats in two rows that reach past the middle in turn)
        s = l * sign; t = ((a / TURN * COGS + shift + 1.25 * np.maximum(0, s) * 1.6) % 1 - 0.5) * TURN * 0.42 / COGS; wide = 0.0165 + 0.05 * np.maximum(0, s - 0.03); lug = smax(smax(np.abs(t) - wide, np.maximum(-0.010 - s, s - 0.150), 0.006), smax(r - 0.431 + 0.35 * np.maximum(0, s - 0.09), 0.352 + 0.30 * np.maximum(0, 0.14 - s) - r, 0.006), 0.006); f = smin(f, lug, 0.006)
    return f
@part("rim", *AROUND, 0.0030)
def rim(p):
    l, r, a = about(p); barrel = smax(np.abs(r - 0.284 - 0.010 * step(0.10, 0.13, np.abs(l))) - 0.010, np.abs(l) - 0.137, 0.005); deep = 0.028 + 0.062 * step(0.27, 0.10, r)
    dish = smax(np.abs(l - deep) - 0.011, r - 0.286, 0.004); k = (a / TURN * 7) % 1 - 0.5; arc = k * TURN / 7 * r; dish = smax(dish, -patch(arc, r - 0.196, 0.030 + 0.22 * np.maximum(0, r - 0.14), 0.052, 0.020), 0.006)
    ribs = smax(smax(np.abs((((a / TURN * 7 + 0.5) % 1) - 0.5) * TURN / 7 * r) - 0.007, np.abs(l - deep - 0.014) - 0.010, 0.004), np.maximum(r - 0.272, 0.100 - r), 0.004); f = low(barrel, smin(dish, ribs, 0.012))
    j = ((a / TURN * 7) % 1 - 0.5) * TURN / 7 * 0.108; bolt = np.maximum(np.hypot(j, r - 0.108) - 0.0125, np.abs(l - 0.105) - 0.012); return low(f, bolt)
@part("hub", *AROUND, 0.0030)
def hub(p): l, r, a = about(p); f = smax(r - 0.078 + 0.10 * np.maximum(0, l - 0.10), np.abs(l - 0.085) - 0.045, 0.010); f = np.maximum(f, -np.maximum(r - 0.046, 0.122 - l)); return groove(low(f, smax(r - 0.150, np.abs(l + 0.055) - 0.045, 0.012)), l + 0.055, 0.003, 0.006)
# What it hangs on: two arms, a spring round its damper, a hose.
@part("arms", (0.28, 0.26, 0.72), (0.86, 0.92, 1.40), 0.0035)
def arms(p):
    f = 9; q = p.copy(); q[:, Z] = 1.06 + np.abs(p[:, Z] - 1.06)
    for y0, y1, z0, r in ((0.40, 0.335, 1.24, 0.021), (0.585, 0.53, 1.20, 0.017)): f = np.minimum(f, smin(rod(q, (0.36, y0, z0), (0.74, y1, 1.075), r), rod(q, (0.735, y1, 1.06), (0.80, y1, 1.06), 0.036), 0.02)); f = np.minimum(f, disc(q, (0.36, y0, z0), (0, 0, 1), 0.034, 0.030))
    return low(f, box(q, (0.775, 0.43, 1.06), (0.030, 0.125, 0.045), 0.015), rod(p, (0.44, 0.86, 1.06), (0.66, 0.37, 1.06), 0.022), disc(p, (0.44, 0.86, 1.06), (0, 0, 1), 0.040, 0.045))
LOW_, TOP_ = v(0.655, 0.385, 1.06), v(0.462, 0.810, 1.06)
@part("spring", (0.38, 0.32, 0.96), (0.76, 0.90, 1.16), 0.0028)
def spring(p):
    w = unit(TOP_ - LOW_); long = np.linalg.norm(TOP_ - LOW_); q = p - LOW_; t = q @ w; s = np.cross(w, v(0, 0, 1)); a = np.arctan2(q @ v(0, 0, 1), q @ s); r = np.hypot(q @ v(0, 0, 1), q @ s); turns = 7.5; k = t / long * turns - a / TURN; near = ((k + 0.5) % 1 - 0.5) * long / turns
    f = np.maximum(np.hypot(r - 0.052, near) - 0.0100, np.maximum(-t, t - long)); return low(f, disc(p, LOW_, w, 0.066, 0.010), disc(p, TOP_, w, 0.066, 0.010))

# --- The frame under it, and the plates.
@part("frame", (-0.70, 0.27, -1.75), (0.70, 0.66, 1.75), 0.0050)
def frame(p):
    q = even(p); f = box(p, (0, 0.47, 0), (0.33, 0.085, 1.50), 0.02); f = low(f, box(p, (0, 0.405, 0), (0.64, 0.030, 0.60), 0.012), rod(q, (0.345, 0.37, -1.52), (0.345, 0.37, 1.52), 0.030)); f = np.maximum(f, -patch(q[:, X] * 0 + (p[:, Z] % 0.30) - 0.15, p[:, X], 0.09, 0.22, 0.03) * 1.0 - 9 * (p[:, Y] > 0.40))
    for z in (-1.38, -0.70, 0.70, 1.38): f = np.minimum(f, box(p, (0, 0.40, z), (0.40, 0.035, 0.035), 0.010))
    return low(f, rod(q, (0.33, 0.44, 0.62), (0.62, 0.44, 0.56), 0.028), rod(q, (0.33, 0.44, -0.62), (0.62, 0.44, -0.56), 0.028))
def hood(p, off=0.0): # (the nose: high at the driver's feet, low in front)
    x, y, z = np.abs(p[:, X]), p[:, Y], p[:, Z]; t = np.clip((z - 0.55) / 1.08, 0, 1.2); wide = 0.60 - 0.235 * step(0.0, 0.45, t) - 0.03 * t; top = 0.985 - 0.10 * t - 0.23 * t ** 2.4 - 0.10 * (x / 0.5) ** 2; return smax(smax(x - wide, y - top, 0.085), smax(0.50 - y, np.maximum(0.55 - z, z - 1.60 + 0.35 * np.maximum(0, y - 0.62)), 0.03), 0.040) - off
@part("nose", (-0.66, 0.46, 0.50), (0.66, 1.04, 1.66), 0.0042)
def nose(p):
    q = even(p); f = hood(p); shell = np.maximum(f, -np.maximum(f + 0.016, p[:, Z] - 1.30)); x, y, z = q[:, X], p[:, Y], p[:, Z]
    shell = groove(shell, np.where((z > 0.86) & (z < 1.36) & (y > 0.66), x - 0.235, 1), 0.0030, 0.006); shell = groove(shell, np.where((x < 0.238) & (y > 0.66), np.minimum(np.abs(z - 0.86), np.abs(z - 1.36)), 1), 0.0030, 0.006); shell = groove(shell, np.where(z < 1.5, y - 0.645, 1), 0.0028, 0.005)
    shell = np.maximum(shell, -disc(q, (0.225, 0.665, 1.60), (0, 0.10, 1), 0.079, 0.075)); vents = [box(q, (0.085, 0.93 - 0.021 * k - 0.0, 1.00 + 0.062 * k), (0.085, 0.030, 0.011), 0.006, lean(-0.7)) for k in range(4)]; shell = np.maximum(shell, -np.maximum(low(*vents), -(f + 0.013))); return shell
@part("lamps", (0.10, 0.55, 1.46), (0.34, 0.78, 1.68), 0.0025, True)
def lamps(p): q = p - v(0.225, 0.665, 1.565); r = np.hypot(q[:, X], q[:, Y]); f = smax(r - 0.073, np.abs(q[:, Z]) - 0.055, 0.008); f = np.maximum(f, -np.maximum(r - 0.060, 0.030 - q[:, Z])); glass = np.maximum(np.linalg.norm(q * v(1, 1, 1.9), axis=1) - 0.0615, -q[:, Z]); return low(f, glass + 0.0, ring(p, (0.225, 0.665, 1.618), (0, 0, 1), 0.067, 0.006))
@part("sides", (0.52, 0.34, -0.68), (0.76, 0.66, 0.68), 0.0040, True)
def sides(p): f = box(p, (0.665, 0.475, 0), (0.050, 0.092, 0.575), 0.028); f = groove(f, np.abs(p[:, Z]) - 0.30, 0.0028, 0.005); step_ = np.maximum(box(p, (0.665, 0.572, 0), (0.040, 0.006, 0.20), 0.003), 0.004 - np.abs((p[:, Z] + p[:, X]) % 0.036 - 0.018)); return low(f, step_)
@part("floor", (-0.66, 0.40, -0.66), (0.66, 0.60, 0.72), 0.0050)
def floor(p): f = box(p, (0, 0.500, 0.02), (0.618, 0.020, 0.62), 0.008); mat = np.maximum(box(even(p), (0.32, 0.522, 0.34), (0.215, 0.007, 0.22), 0.003), 0.0035 - np.abs(p[:, X] % 0.03 - 0.015)); return low(f, mat, box(p, (0, 0.56, 0.0), (0.070, 0.055, 0.52), 0.02))
@part("bed", (-0.68, 0.52, -1.72), (0.68, 0.92, -0.58), 0.0045)
def bed(p):
    q = even(p); z = p[:, Z] + 1.14; outer = box(p, (0, 0.725, -1.14), (0.60, 0.150, 0.51), 0.035); inner = box(p, (0, 0.86, -1.14), (0.572, 0.235, 0.482), 0.020); f = smax(outer, -inner, 0.005)
    under = np.maximum(np.hypot(p[:, Y] - 0.43, np.abs(z - 0.08) * 1.0) - 0.50, 0.44 - q[:, X]); f = np.maximum(f, -under) # (room for the wheels)
    rib = np.minimum(np.abs(np.abs(z) - 0.17), np.abs(np.abs(z) - 0.42)) - 0.018; ribs = np.maximum(box(q, (0.606, 0.79, -1.14), (0.012, 0.072, 0.49), 0.004), rib); f = low(f, np.where(p[:, Y] > 0.735, ribs, 9)); f = low(f, box(q, (0.604, 0.878, -1.14), (0.020, 0.014, 0.525), 0.006), box(p, (0, 0.878, -1.655), (0.62, 0.014, 0.020), 0.006), box(p, (0, 0.878, -0.628), (0.62, 0.014, 0.020), 0.006))
    gate = groove(f, np.where(p[:, Z] < -1.62, q[:, X] - 0.40, 1), 0.0030, 0.006); return gate
@part("guards", (0.62, 0.70, 0.44), (1.08, 1.00, 1.68), 0.0040)
def guards(p): l, r, a = about(p); f = smax(smax(np.abs(r - 0.497 + 0.4 * np.maximum(0, np.abs(l) - 0.14)) - 0.0075, np.abs(l) - 0.178, 0.004), 0.300 - np.sin(a) * r + 0.0, 0.004); lip = np.maximum(np.hypot(np.abs(l) - 0.178, r - 0.485) - 0.0095, 0.300 - np.sin(a) * r); f = groove(low(f, lip), np.abs(l) - 0.135, 0.0025, 0.003); return f
@part("bumper", (-0.70, 0.36, 1.44), (0.70, 0.86, 1.92), 0.0040)
def bumper(p):
    q = even(p); f = pipe(q, [(0, 0.46, 1.80), (0.34, 0.46, 1.79), (0.52, 0.47, 1.68), (0.58, 0.48, 1.50)], 0.034); f = low(f, pipe(q, [(0.0, 0.78, 1.78), (0.13, 0.78, 1.78), (0.17, 0.74, 1.79), (0.18, 0.46, 1.79)], 0.020), rod(q, (0.27, 0.44, 1.48), (0.27, 0.46, 1.79), 0.026))
    drum = disc(p, (0, 0.545, 1.67), (1, 0, 0), 0.056, 0.115); a = p[:, X] % 0.011 - 0.0055; drum = np.where(np.abs(p[:, X]) < 0.092, np.minimum(drum + 0.012, np.hypot(np.hypot(p[:, Y] - 0.545, p[:, Z] - 1.67) - 0.045, a) - 0.0052), drum); return low(f, drum, box(q, (0.135, 0.545, 1.67), (0.022, 0.070, 0.070), 0.012), box(p, (0, 0.475, 1.67), (0.16, 0.012, 0.10), 0.004))
@part("hooks", (0.20, 0.34, 1.72), (0.38, 0.52, 1.94), 0.0022, True)
def hooks(p): return low(np.maximum(ring(p, (0.30, 0.43, 1.862), (1, 0, 0), 0.040, 0.0115), -1), box(p, (0.30, 0.445, 1.822), (0.018, 0.026, 0.020), 0.006))

# --- Where they sit: two seats, the cage, what he steers by.
SEAT, BACK = 0.325, lean(0.20)
@part("seats", (0.02, 0.58, -0.68), (0.64, 1.52, 0.22), 0.0038, True)
def seats(p):
    x, y, z = p[:, X] - SEAT, p[:, Y], p[:, Z]; f = box(p, (SEAT, 0.735, -0.09), (0.235, 0.062, 0.255), 0.045, lean(0.10)); f = smin(f, box(np.stack([np.abs(x), y, z], 1), (0.218, 0.765, -0.09), (0.038, 0.060, 0.235), 0.034, lean(0.10)), 0.03); f = groove(f, np.where(np.abs(x) < 0.17, (z + 0.09 + 0.045) % 0.09 - 0.045, 1), 0.004, 0.008)
    q = (p - v(SEAT, 1.10, -0.475)) @ BACK; u, h, d = q[:, 0], q[:, 1], q[:, 2]; b = box(q, (0, 0, 0), (0.225, 0.330, 0.040), 0.035); b = smin(b, box(np.stack([np.abs(u), h, d], 1), (0.208, -0.02, 0.045), (0.036, 0.260, 0.055), 0.032), 0.03); b = groove(b, np.where(np.abs(u) < 0.165, (h + 0.045) % 0.09 - 0.045, 1), 0.004, 0.008); head = box(q, (0, 0.372, 0.008), (0.120, 0.052, 0.042), 0.035); return low(f, b, head)
@part("seat-frames", (0.02, 0.50, -0.74), (0.64, 1.50, 0.24), 0.0034, True)
def seat_frames(p): q = p.copy(); q[:, X] = SEAT + np.abs(p[:, X] - SEAT); f = low(rod(q, (SEAT + 0.17, 0.53, 0.12), (SEAT + 0.17, 0.67, 0.10), 0.014), rod(q, (SEAT + 0.17, 0.53, -0.28), (SEAT + 0.17, 0.66, -0.28), 0.014), pipe(q, [(SEAT + 0.17, 0.655, 0.13), (SEAT + 0.17, 0.655, -0.25), (SEAT + 0.17, 0.72, -0.44), (SEAT + 0.165, 1.10, -0.545), (SEAT + 0.12, 1.42, -0.605)], 0.0145)); b = (p - v(SEAT, 1.10, -0.475)) @ BACK; return low(f, box(b, (0, 0, -0.050), (0.195, 0.290, 0.008), 0.004), rod(b, (0.07, 0.30, -0.02), (0.07, 0.36, -0.01), 0.008), rod(b, (-0.07, 0.30, -0.02), (-0.07, 0.36, -0.01), 0.008))
def strap_at(p): q = (p - v(SEAT, 1.10, -0.475)) @ BACK; return q[:, 0], q[:, 1], q[:, 2]
@part("belts", (0.06, 0.72, -0.62), (0.62, 1.44, 0.20), 0.0026, True)
def belts(p):
    u, h, d = strap_at(p); f = seats(p); on = np.maximum(np.abs(f - 0.0035) - 0.0030, np.where((d > 0.0) & (h > -0.33) & (h < 0.325), np.abs(np.abs(u) - 0.085 - 0.045 * step(0.30, -0.30, h)) - 0.024, 9)); lap = np.maximum(np.abs(f - 0.0035) - 0.0030, np.where((p[:, Y] > 0.74) & (p[:, Z] > -0.40), np.abs(p[:, Z] + 0.235 - 0.25 * np.abs(p[:, X] - SEAT)) - 0.024, 9)); clip = box(p, (SEAT, 0.822, -0.235), (0.036, 0.016, 0.040), 0.008); return low(on, lap, clip)
@part("cage", (-0.70, 0.44, -1.72), (0.70, 2.12, 0.78), 0.0058)
def cage(p):
    q = even(p); r = 0.0245; f = pipe(q, [(0.625, 0.50, 0.60), (0.625, 0.98, 0.56), (0.605, 1.55, 0.34), (0.560, 1.97, 0.10), (0.520, 2.045, -0.08), (0.520, 2.055, -0.62)], r); f = low(f, pipe(q, [(0.615, 0.50, -0.60), (0.615, 1.10, -0.62), (0.590, 1.80, -0.64), (0.540, 2.02, -0.64), (0.42, 2.068, -0.64), (0.0, 2.075, -0.64)], r), pipe(q, [(0.548, 1.99, 0.06), (0.44, 2.045, 0.05), (0.0, 2.06, 0.05)], r))
    f = low(f, pipe(q, [(0.575, 1.90, -0.64), (0.575, 1.72, -0.80), (0.585, 0.90, -1.56)], r * 0.86), rod(q, (0.606, 1.42, -0.63), (0.0, 1.42, -0.63), 0.019), rod(p, (0.52, 2.055, -0.62), (-0.52, 2.055, 0.05), 0.016), rod(q, (0.622, 1.03, 0.545), (0.0, 1.03, 0.545), 0.019))
    for at, way in (((0.625, 0.545, 0.60), (0, 1, 0)), ((0.615, 0.545, -0.60), (0, 1, 0)), ((0.583, 0.93, -1.535), (0, -0.82, 0.58))): f = np.minimum(f, disc(q, at, way, 0.044, 0.020))
    return f
@part("grips", (0.56, 1.10, 0.28), (0.68, 1.56, 0.62), 0.0030, True)
def grips(p): f = rod(p, (0.622, 1.18, 0.495), (0.609, 1.44, 0.395), 0.0315); t = (p - v(0.622, 1.18, 0.495)) @ unit(v(-0.013, 0.26, -0.10)); return groove(f, (t + 0.0105) % 0.021 - 0.0105, 0.0022, 0.0035)
DASH, DASH_WAY = v(0, 1.035, 0.565), lean(0.42)
@part("dash", (-0.56, 0.90, 0.36), (0.56, 1.24, 0.74), 0.0034)
def dash(p):
    q = (p - DASH) @ DASH_WAY; u, h, d = q[:, 0], q[:, 1], q[:, 2]; f = smax(patch(u, h, 0.500, 0.082, 0.045), np.abs(d) - 0.060, 0.020)
    for at, w, k in ((0.0, 0.150, 0.056), (-0.325, 0.090, 0.050)): f = np.maximum(f, -np.maximum(patch(u - at, h, w + 0.006, k + 0.006, 0.012), d + 0.048)); f = np.minimum(f, np.maximum(patch(u - at, h, w, k, 0.008), np.abs(d + 0.040) - 0.010))
    for i in range(6): f = np.minimum(f, disc(q, (0.215 + 0.042 * i, 0.028, -0.060), (0, 0, 1), 0.013, 0.012, 0.003)); f = np.minimum(f, box(q, (0.215 + 0.042 * i, -0.030, -0.060), (0.013, 0.017, 0.011), 0.004))
    return low(f, box(even(p), (0.30, 0.985, 0.62), (0.030, 0.06, 0.05), 0.01))
YOKE = v(-SEAT, 1.10, 0.300)
@part("yoke", (-0.54, 0.86, 0.14), (-0.10, 1.26, 0.60), 0.0026)
def yoke(p):
    q = (p - YOKE) @ lean(0.42); m = np.stack([np.abs(q[:, 0]), q[:, 1], q[:, 2]], 1); f = low(rod(q, (0, -0.005, 0.01), (0, -0.045, 0.30), 0.021), box(q, (0, 0.0, 0), (0.060, 0.038, 0.022), 0.012), pipe(m, [(0.045, 0.0, 0.0), (0.11, -0.008, 0.0), (0.140, 0.02, 0.0)], 0.012)); grip = rod(m, (0.143, -0.030, 0.004), (0.150, 0.085, -0.010), 0.0205); grip = groove(grip, (q[:, 1] + 0.009) % 0.018 - 0.009, 0.0020, 0.0030); return low(f, grip, disc(m, (0.151, 0.110, -0.013), (0, 0, 1), 0.012, 0.012))

# --- On it: a bar of lamps, two cases under straps, air, a spade, a mast, red lamps behind.
@part("lamp-bar", (-0.46, 2.02, 0.0), (0.46, 2.22, 0.19), 0.0028)
def lamp_bar(p):
    q = even(p); f = box(p, (0, 2.135, 0.085), (0.415, 0.050, 0.045), 0.018)
    for x in (0.10, 0.305): f = np.maximum(f, -box(q, (x, 2.135, 0.135), (0.090, 0.036, 0.018), 0.010)); f = np.minimum(f, box(q, (x, 2.135, 0.112), (0.084, 0.030, 0.012), 0.008))
    fins = np.maximum(box(p, (0, 2.135, 0.030), (0.38, 0.040, 0.014), 0.003), 0.004 - np.abs(p[:, X] % 0.024 - 0.012)); return low(f, fins, box(q, (0.30, 2.085, 0.055), (0.016, 0.035, 0.022), 0.006))
CASES = (((-0.255, 0.835, -1.16), (0.265, 0.175, 0.375)), ((0.295, 0.795, -0.99), (0.215, 0.135, 0.225)))
@part("cases", (-0.56, 0.62, -1.60), (0.56, 1.06, -0.72), 0.0038)
def cases(p):
    f = np.full(len(p), 9, F)
    for at, half in CASES:
        q = p - v(*at); w, h, d = half; g = box(p, at, half, 0.030); g = groove(g, q[:, 1] - h * 0.42, 0.0035, 0.007); m = np.abs(q); rib = np.maximum(box(p, at, (w + 0.007, h - 0.04, d + 0.007), 0.010), np.minimum(np.abs((q[:, 0] + 0.07) % 0.14 - 0.07) + 9 * (m[:, 0] > w - 0.05), np.abs((q[:, 2] + 0.075) % 0.15 - 0.075) + 9 * (m[:, 2] > d - 0.05)) - 0.013); rib = np.where(q[:, 1] < h * 0.25, rib, 9); top = np.maximum(box(p, (at[0], at[1] + h, at[2]), (w - 0.05, 0.007, d - 0.05), 0.003), 0.012 - np.abs((q[:, 2] + 0.05) % 0.10 - 0.05)); g = low(g, rib, top); f = np.minimum(f, g)
    return f
@part("latches", (-0.58, 0.62, -1.60), (0.58, 1.06, -0.72), 0.0030)
def latches(p):
    f = np.full(len(p), 9, F)
    for at, half in CASES:
        q = p - v(*at); w, h, d = half; m = np.stack([np.abs(q[:, 0]), q[:, 1], np.abs(q[:, 2])], 1); f = np.minimum(f, low(box(m, (w * 0.55, h * 0.36, d + 0.007), (0.022, 0.036, 0.009), 0.004), box(m, (w - 0.012, h - 0.012, d - 0.012), (0.022, 0.022, 0.022), 0.012), box(m, (w - 0.012, -h + 0.012, d - 0.012), (0.022, 0.022, 0.022), 0.012), box(m, (w + 0.007, h * 0.36, d * 0.5), (0.009, 0.036, 0.022), 0.004)))
    return f
@part("lashings", (-0.60, 0.70, -1.66), (0.60, 1.07, -0.62), 0.0030)
def lashings(p):
    f = np.full(len(p), 9, F); at, half = CASES[0]; b = box(p, at, (half[0] + 0.008, half[1] + 0.008, half[2] + 0.008), 0.030)
    for z in (-1.35, -0.97): f = np.minimum(f, np.maximum(np.abs(b - 0.003) - 0.0025, np.abs(p[:, Z] - z) - 0.022))
    f = np.minimum(f, box(p, (-0.13, 1.030, -1.35), (0.035, 0.014, 0.030), 0.006)); f = np.minimum(f, box(p, (-0.13, 1.030, -0.97), (0.035, 0.014, 0.030), 0.006)); at, half = CASES[1]; b = box(p, at, (half[0] + 0.008, half[1] + 0.008, half[2] + 0.008), 0.030); return np.minimum(f, np.maximum(np.abs(b - 0.003) - 0.0025, np.abs(p[:, X] - 0.295) - 0.022))
@part("air", (0.06, 0.64, -1.62), (0.56, 0.94, -1.22), 0.0032)
def air(p):
    f = np.full(len(p), 9, F)
    for z in (-1.335, -1.510): f = np.minimum(f, smin(rod(p, (0.17, 0.765, z), (0.42, 0.765, z), 0.078), disc(p, (0.52, 0.765, z), (1, 0, 0), 0.026, 0.028), 0.02)); f = np.minimum(f, np.maximum(np.abs(np.hypot(p[:, Y] - 0.765, p[:, Z] - z) - 0.081) - 0.004, np.abs(np.abs(p[:, X] - 0.295) - 0.085) - 0.012))
    return f
@part("spade", (0.60, 0.72, -1.72), (0.72, 1.02, -0.50), 0.0028)
def spade(p): f = rod(p, (0.655, 0.945, -1.12), (0.655, 0.945, -0.62), 0.0150); q = p - v(0.655, 0.945, -1.36); blade = smax(patch(q[:, Z], q[:, Y], 0.165, 0.098, 0.05), np.abs(q[:, X] - 0.16 * q[:, Y] ** 2 / 0.1) - 0.004, 0.003); grip = low(rod(p, (0.655, 0.905, -0.555), (0.655, 0.985, -0.555), 0.0145), rod(p, (0.655, 0.945, -0.62), (0.655, 0.910, -0.565), 0.010), rod(p, (0.655, 0.945, -0.62), (0.655, 0.980, -0.565), 0.010)); return low(f, blade, grip, box(p, (0.640, 0.930, -0.95), (0.018, 0.036, 0.022), 0.006), box(p, (0.640, 0.930, -1.20), (0.018, 0.036, 0.022), 0.006))
@part("mast", (-0.66, 1.94, -0.72), (-0.40, 3.02, -0.52), 0.0036)
def mast(p): return low(rod(p, (-0.53, 2.04, -0.62), (-0.53, 2.18, -0.62), 0.021), rod(p, (-0.53, 2.18, -0.62), (-0.545, 3.0, -0.66), 0.0085, 0.0050), disc(p, (-0.53, 2.20, -0.62), (0, 1, 0), 0.028, 0.012))
@part("tail-lamps", (0.38, 0.66, -1.74), (0.62, 0.86, -1.60), 0.0024, True)
def tail_lamps(p): f = box(p, (0.505, 0.755, -1.665), (0.068, 0.044, 0.022), 0.010); f = np.maximum(f, -box(p, (0.505, 0.755, -1.69), (0.058, 0.034, 0.012), 0.006)); return low(f, box(p, (0.505, 0.755, -1.672), (0.055, 0.031, 0.010), 0.005))
@part("lines", (0.20, 0.34, -1.40), (0.62, 0.80, 1.40), 0.0036, True)
def lines(p): return low(pipe(p, [(0.35, 0.56, 1.38), (0.47, 0.62, 1.30), (0.60, 0.50, 1.18), (0.61, 0.43, 1.12)], 0.0095), pipe(p, [(0.35, 0.56, -0.76), (0.47, 0.62, -0.84), (0.60, 0.50, -0.96), (0.61, 0.43, -1.00)], 0.0095))

# --- What bake.py asks.
STANDS = True # (it darkens the ground it stands on)
BACK_AXLE = -2.12
COPIES = {**{n: [(1, 0, 0, 0), (-1, 0, 0, 0), (1, 0, 0, BACK_AXLE), (-1, 0, 0, BACK_AXLE)] for n in ("tyre", "rim", "hub", "arms", "spring", "guards")}}
MANY = {"tyre": (3400, 1.0), "rim": (1500, 1.1), "hub": (260, 1.0), "arms": (800, 0.7), "spring": (900, 0.6), "frame": (900, 0.55), "nose": (2200, 1.0), "lamps": (420, 1.0), "sides": (420, 0.8), "floor": (500, 0.6), "bed": (1500, 0.8), "guards": (500, 0.8), "bumper": (1600, 0.8), "hooks": (260, 0.7), "seats": (1500, 0.8), "seat-frames": (600, 0.6), "belts": (700, 0.7), "cage": (2000, 0.75), "grips": (420, 0.8), "dash": (1700, 1.2), "yoke": (900, 1.0), "lamp-bar": (900, 0.9), "cases": (1500, 0.9), "latches": (700, 0.8), "lashings": (420, 0.7), "air": (700, 0.8), "spade": (420, 0.7), "mast": (160, 0.5), "tail-lamps": (180, 0.9), "lines": (420, 0.4)}
HIDES = {"nose": (), "frame": ("floor",), "arms": ("hub", "frame"), "seats": ("floor",), "cases": ("bed",), "air": ("bed",), "seat-frames": ("seats",)}
def painter(): import runabout_paint; return runabout_paint

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[3:] or PARTS:
        f, lo, hi, h, pair = PARTS[name]; s = time.time(); V, T = shape(f, np.array(lo, F), np.array(hi, F), h); np.savez(f"{out}/{name}.npz", V=V, T=T, pair=pair); print(name, len(T), round(time.time() - s, 1), flush=True)
