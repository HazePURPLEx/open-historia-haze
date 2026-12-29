"""The loader that carries cases across landing fields and yards, as fine shapes: python3 loader.py - <folder> [part ...]
4.0 metres long with its forks and 1.9 wide, one seat under a guard, a weight behind that holds the balance, and a case on its forks. Its front is +z, its wheels stand at y 0. bake.py makes it light and paints it (../suits/bake.py). Wheels, seat, belts and yoke are the runabout's."""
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

# --- What it has of the runabout's: a wheel (the front one on the left; the others are this one) and its seat, one step higher and in the middle.
TO_WHEEL, TO_SEAT, TO_YOKE = v(-0.10, 0, -0.36), v(-small.SEAT, 0.30, -0.10), v(small.SEAT, 0.30, -0.10)
for name in ("tyre", "rim", "hub"): part(name, small.AROUND[0] + TO_WHEEL, small.AROUND[1] + TO_WHEEL, 0.0038)(lambda p, f=small.PARTS[name][0]: f(p - TO_WHEEL))
for name in ("seats", "seat-frames", "belts"): part(name, np.array(small.PARTS[name][1], F) + TO_SEAT, np.array(small.PARTS[name][2], F) + TO_SEAT, small.PARTS[name][3])(lambda p, f=small.PARTS[name][0]: f(p - TO_SEAT))
part("yoke", np.array(small.PARTS["yoke"][1], F) + TO_YOKE, np.array(small.PARTS["yoke"][2], F) + TO_YOKE, 0.0028)(lambda p: small.yoke(p - TO_YOKE))
def about(p): return small.about(p - TO_WHEEL)
WHEEL_Z, BACK = 0.70, -1.72

# --- The body: a low box between the wheels, a step on either side, and the weight behind.
@part("body", (-0.66, 0.24, -0.80), (0.66, 0.94, 1.12), 0.0050)
def body(p):
    q = even(p); f = smax(box(p, (0, 0.555, 0.14), (0.54, 0.275, 0.88), 0.045), -(p[:, Y] - 0.26 - 0.35 * np.maximum(0, p[:, Z] - 0.75)), 0.02); f = np.maximum(f, -np.maximum(np.hypot(p[:, Y] - 0.43, p[:, Z] - WHEEL_Z) - 0.50, 0.50 - q[:, X])); f = groove(f, np.where(q[:, X] > 0.48, patch(p[:, Z] + 0.10, p[:, Y] - 0.60, 0.24, 0.150, 0.04), 1), 0.0034, 0.006); f = groove(f, np.where(p[:, Y] < 0.80, p[:, Y] - 0.40, 1), 0.0030, 0.006)
    deck = np.maximum(box(p, (0, 0.834, 0.45), (0.42, 0.006, 0.26), 0.003), 0.0035 - np.abs((p[:, Z] + p[:, X]) % 0.036 - 0.018)); return low(f, deck, box(q, (0.548, 0.665, -0.10), (0.010, 0.012, 0.05), 0.005))
@part("steps", (0.50, 0.24, -0.46), (0.84, 0.44, 0.24), 0.0040, True)
def steps(p): f = box(p, (0.655, 0.34, -0.10), (0.150, 0.016, 0.27), 0.006); f = np.maximum(f, -box(np.stack([(p[:, X] + 0.025) % 0.05 - 0.025, p[:, Y], (p[:, Z] + 0.04) % 0.08 - 0.04], 1), (0, 0.34, 0), (0.015, 0.05, 0.028), 0.006) - 9 * ((np.abs(p[:, X] - 0.655) > 0.115) | (np.abs(p[:, Z] + 0.10) > 0.235))); return low(f, rod(p, (0.52, 0.34, 0.12), (0.80, 0.34, 0.12), 0.020), rod(p, (0.52, 0.34, -0.32), (0.80, 0.34, -0.32), 0.020), pipe(p, [(0.52, 0.42, 0.12), (0.60, 0.33, 0.12), (0.80, 0.33, 0.12)], 0.013))
def heavy(p):
    x, y, z = np.abs(p[:, X]), p[:, Y], p[:, Z]; f = smax(smax(x - 0.60, np.abs(y - 0.72) - 0.40, 0.09), smax(-1.62 - z + 0.42 * np.maximum(0, y - 0.72) ** 1.5, z + 0.74, 0.09), 0.10); f = smax(f, 0.72 * x - 0.70 * z - 1.46, 0.05); return np.maximum(f, -np.maximum(np.hypot(y - 0.43, z - WHEEL_Z - BACK) - 0.505, 0.44 - x))
@part("weight", (-0.66, 0.28, -1.68), (0.66, 1.16, -0.66), 0.0050)
def weight(p):
    x, y, z = np.abs(p[:, X]), p[:, Y], p[:, Z]; f = heavy(p); shell = groove(f, np.where(y > 0.6, z + 1.18, 1), 0.0045, 0.012); grille = np.maximum(patch(x, (y - 0.86 + 0.026) % 0.052 - 0.026, 0.30, 0.012, 0.010), np.abs(y - 0.86) - 0.13); shell = np.maximum(shell, -np.maximum(np.where(z < -1.3, grille, 9), -(f + 0.030))); eye = np.where(z < -1.3, patch(x, y - 0.53, 0.090, 0.055, 0.02), 9); shell = np.maximum(shell, -np.maximum(eye, -(f + 0.080)))
    return low(shell, rod(p, (0, 0.44, -1.575), (0, 0.62, -1.575), 0.019), box(np.stack([np.abs(x - 0.38), y, z], 1), (0.0, 1.128, -0.96), (0.055, 0.012, 0.11), 0.006))
@part("guards", (0.56, 0.60, 0.10), (1.00, 1.00, 1.30), 0.0042)
def guards(p): l, r, a = about(p); f = smax(smax(np.abs(r - 0.497 + 0.4 * np.maximum(0, np.abs(l) - 0.14)) - 0.0085, np.abs(l) - 0.178, 0.004), 0.250 - np.sin(a) * r, 0.004); lip = np.maximum(np.hypot(np.abs(l) - 0.178, r - 0.485) - 0.0105, 0.250 - np.sin(a) * r); return low(f, lip)

# --- Over his head: a guard of four posts and bars, lamps, and a lamp that turns.
@part("cage", (-0.60, 0.80, -0.92), (0.60, 2.34, 0.94), 0.0056)
def cage(p):
    q = even(p); f = pipe(q, [(0.50, 0.82, 0.86), (0.50, 1.20, 0.80), (0.485, 1.90, 0.56), (0.460, 2.19, 0.42), (0.45, 2.235, 0.28), (0.45, 2.24, -0.72)], 0.027); f = low(f, pipe(q, [(0.52, 1.02, -0.84), (0.51, 1.60, -0.82), (0.46, 2.16, -0.78), (0.42, 2.24, -0.76), (0.0, 2.25, -0.76)], 0.027), rod(q, (0.455, 2.225, 0.34), (0, 2.225, 0.34), 0.024), disc(q, (0.50, 0.838, 0.857), (0, 1, 0), 0.050, 0.014), disc(q, (0.52, 1.115, -0.84), (0, 1, 0), 0.050, 0.014))
    slat = np.stack([(p[:, X] + 0.0675) % 0.135 - 0.0675, p[:, Y], p[:, Z]], 1); slats = np.where(q[:, X] < 0.40, box(slat, (0, 2.235, -0.21), (0.010, 0.026, 0.54), 0.005), 9); return low(f, slats, rod(q, (0.497, 1.38, 0.735), (0.51, 1.38, -0.825), 0.017) + np.where(p[:, X] > 0, 9, 0))
@part("lamps", (0.22, 2.18, 0.34), (0.50, 2.46, 0.62), 0.0028, True)
def lamps(p): q = p - v(0.355, 2.335, 0.46); f = box(q, (0, 0, 0), (0.088, 0.062, 0.050), 0.018); f = np.maximum(f, -box(q, (0, 0, 0.055), (0.076, 0.050, 0.020), 0.010)); fins = np.maximum(box(q, (0, 0, -0.054), (0.070, 0.048, 0.012), 0.003), 0.004 - np.abs(q[:, X] % 0.022 - 0.011)); return low(f, box(q, (0, 0, 0.030), (0.072, 0.046, 0.010), 0.006), fins, rod(q, (0, -0.10, -0.02), (0, -0.05, 0), 0.016), box(q, (0, -0.095, -0.03), (0.030, 0.012, 0.03), 0.005))
@part("beacon", (-0.42, 2.22, -0.72), (-0.24, 2.46, -0.54), 0.0026)
def beacon(p): at = (-0.33, 2.30, -0.63); return low(disc(p, (-0.33, 2.262, -0.63), (0, 1, 0), 0.060, 0.022, 0.006), smax(disc(p, (-0.33, 2.33, -0.63), (0, 1, 0), 0.048, 0.055, 0.02), -9 * np.ones(len(p), F), 0.001), ring(p, (-0.33, 2.300, -0.63), (0, 1, 0), 0.050, 0.004))

# --- What he works with: a panel, two levers, the mast with its chains, the carriage, the forks.
@part("panel", (-0.46, 0.82, 0.50), (0.46, 1.50, 0.90), 0.0036)
def panel(p):
    q = (p - v(0, 1.335, 0.60)) @ lean(0.42); f = smax(patch(q[:, 0], q[:, 1], 0.36, 0.085, 0.04), np.abs(q[:, 2]) - 0.050, 0.018); f = np.maximum(f, -np.maximum(patch(q[:, 0] + 0.20, q[:, 1], 0.106, 0.060, 0.012), q[:, 2] + 0.038)); f = np.minimum(f, np.maximum(patch(q[:, 0] + 0.20, q[:, 1], 0.100, 0.054, 0.008), np.abs(q[:, 2] + 0.032) - 0.010))
    for i in range(5): f = np.minimum(f, disc(q, (0.08 + 0.050 * i, 0.028, -0.050), (0, 0, 1), 0.014, 0.012, 0.003)); f = np.minimum(f, box(q, (0.08 + 0.050 * i, -0.032, -0.050), (0.015, 0.018, 0.011), 0.004))
    return low(f, smax(box(p, (0, 1.06, 0.70), (0.15, 0.26, 0.055), 0.03), -9 * np.ones(len(p), F), 0.001))
@part("levers", (0.20, 1.02, -0.14), (0.46, 1.42, 0.30), 0.0028)
def levers(p):
    f = box(p, (0.335, 1.115, 0.08), (0.060, 0.070, 0.20), 0.022)
    for k in range(3): z = -0.02 + 0.085 * k; f = low(f, rod(p, (0.335, 1.16, z), (0.335, 1.295, z + 0.030), 0.0075), np.linalg.norm(p - v(0.335, 1.310, z + 0.034), axis=1) - 0.0215, disc(p, (0.335, 1.186, z), (0, 1, 0), 0.022, 0.010, 0.004))
    return f
MAST = 1.16
@part("mast", (-0.44, 0.08, 1.02), (0.44, 2.62, 1.34), 0.0052)
def mast(p):
    q = even(p); y = p[:, Y]; tall = lambda f, a, b: np.maximum(f, np.maximum(a - y, y - b)); outer = low(box(np.stack([q[:, X], 0 * y, p[:, Z]], 1), (0.385, 0, MAST), (0.012, 1, 0.062), 0.004), box(np.stack([q[:, X], 0 * y, np.abs(p[:, Z] - MAST)], 1), (0.362, 0, 0.055), (0.034, 1, 0.008), 0.003)); inner = low(box(np.stack([q[:, X], 0 * y, p[:, Z]], 1), (0.300, 0, MAST), (0.011, 1, 0.046), 0.004), box(np.stack([q[:, X], 0 * y, np.abs(p[:, Z] - MAST)], 1), (0.318, 0, 0.040), (0.026, 1, 0.007), 0.003))
    f = low(tall(outer, 0.12, 2.42), tall(inner, 0.16, 2.56)); f = low(f, box(p, (0, 2.385, MAST - 0.05), (0.395, 0.040, 0.016), 0.006), box(p, (0, 0.28, MAST - 0.05), (0.395, 0.055, 0.016), 0.006), box(p, (0, 1.35, MAST - 0.062), (0.395, 0.035, 0.012), 0.005), box(p, (0, 2.525, MAST), (0.315, 0.035, 0.030), 0.008))
    for x in (0.13,): f = low(f, rod(q, (x, 0.24, MAST - 0.01), (x, 1.36, MAST - 0.01), 0.036), rod(q, (x, 1.36, MAST - 0.01), (x, 2.50, MAST - 0.01), 0.020), disc(q, (x, 1.36, MAST - 0.01), (0, 1, 0), 0.043, 0.024), disc(q, (0.215, 2.50, MAST + 0.005), (1, 0, 0), 0.050, 0.012))
    return f
@part("chains", (0.18, 0.50, 1.10), (0.25, 2.56, 1.24), 0.0024, True)
def chains(p): k = np.floor(p[:, Y] / 0.030); odd = (k % 2 == 0); t = p[:, Y] % 0.030 - 0.015; plate = box(np.stack([np.abs(p[:, X] - 0.215) - np.where(odd, 0.0115, 0.0060), t, p[:, Z] - MAST - 0.052], 1), (0, 0, 0), (0.0026, 0.0142, 0.0085), 0.002); pin = np.hypot((p[:, Y] + 0.015) % 0.030 - 0.015, p[:, Z] - MAST - 0.052) - 0.0042; return np.maximum(low(plate, np.maximum(pin, np.abs(p[:, X] - 0.215) - 0.0165)), np.maximum(0.55 - p[:, Y], p[:, Y] - 2.50))
UP = 0.30 # (how high the forks are)
@part("carriage", (-0.66, 0.24, 1.16), (0.66, 1.42, 1.36), 0.0046)
def carriage(p):
    q = even(p); f = low(box(p, (0, UP + 0.10, 1.262), (0.56, 0.050, 0.024), 0.008), box(p, (0, UP + 0.42, 1.262), (0.56, 0.050, 0.024), 0.008), box(q, (0.300, UP + 0.27, 1.235), (0.028, 0.27, 0.035), 0.008)); bars = np.maximum(rod(np.stack([(p[:, X] + 0.10) % 0.20 - 0.10, p[:, Y], p[:, Z]], 1), (0, UP + 0.45, 1.262), (0, UP + 1.05, 1.262), 0.0105), q[:, X] - 0.52)
    return low(f, pipe(q, [(0.0, UP + 1.06, 1.262), (0.48, UP + 1.06, 1.262), (0.555, UP + 1.00, 1.262), (0.560, UP + 0.42, 1.262)], 0.0185), bars)
@part("forks", (0.16, 0.24, 1.24), (0.42, 0.86, 2.44), 0.0040, True)
def forks(p): z = p[:, Z]; thin = 0.024 - 0.015 * step(1.55, 2.40, z); arm = np.maximum(smax(np.abs(p[:, Y] - UP + 0.02 - (0.024 - thin)) - thin, np.abs(p[:, X] - 0.285) - 0.062 + 0.045 * step(2.25, 2.42, z), 0.006), np.maximum(1.29 - z, z - 2.42)); up = box(p, (0.285, UP + 0.21, 1.312), (0.062, 0.265, 0.024), 0.008); return low(smin(arm, up, 0.05), box(p, (0.285, UP + 0.475, 1.285), (0.050, 0.022, 0.045), 0.006))
@part("hoses", (-0.30, 0.50, 0.96), (0.02, 2.56, 1.24), 0.0032)
def hoses(p): return low(pipe(p, [(-0.03, 0.70, 1.00), (-0.03, 0.90, 1.09), (-0.03, 1.60, 1.11), (-0.03, 2.40, 1.11), (-0.03, 2.47, 1.16), (-0.03, 2.40, 1.20), (-0.03, 1.30, 1.20), (-0.03, 0.78, 1.21)], 0.0125), pipe(p, [(-0.07, 0.70, 1.00), (-0.07, 0.92, 1.09), (-0.07, 1.60, 1.11), (-0.07, 2.42, 1.11), (-0.07, 2.49, 1.16), (-0.07, 2.42, 1.20), (-0.07, 1.30, 1.20), (-0.07, 0.78, 1.21)], 0.0125), box(p, (-0.05, 1.62, 1.105), (0.050, 0.020, 0.018), 0.005), box(p, (-0.05, 1.00, 1.095), (0.050, 0.020, 0.022), 0.005))

# --- On the forks: a case on two sleepers, under two straps.
CASE = ((0.02, UP + 0.45, 1.80), (0.52, 0.315, 0.42))
@part("case", (-0.56, 0.24, 1.32), (0.62, 1.14, 2.28), 0.0048)
def case(p):
    at, half = CASE; q = p - v(*at); w, h, d = half; m = np.abs(q); g = box(p, at, half, 0.040); g = groove(g, q[:, 1] - h * 0.48, 0.0042, 0.009); rib = np.maximum(box(p, at, (w + 0.010, h - 0.05, d + 0.010), 0.012), np.minimum(np.abs((q[:, 0] + 0.10) % 0.20 - 0.10) + 9 * (m[:, 0] > w - 0.06), np.abs((q[:, 2] + 0.10) % 0.20 - 0.10) + 9 * (m[:, 2] > d - 0.06)) - 0.018); rib = np.where(q[:, 1] < h * 0.30, rib, 9); corner = np.stack([m[:, 0], m[:, 1], m[:, 2]], 1)
    sleepers = box(np.stack([np.minimum(np.abs(q[:, 0] - 0.44), np.minimum(np.abs(q[:, 0] + 0.44), np.abs(q[:, 0]))), p[:, Y], q[:, 2]], 1), (0, UP + 0.072, 0), (0.050, 0.068, d - 0.01), 0.008); return low(g, rib, box(corner, (w - 0.020, h - 0.020, d - 0.020), (0.032, 0.032, 0.032), 0.012), box(np.stack([m[:, 0], q[:, 1], m[:, 2]], 1), (w * 0.5, h * 0.42, d + 0.009), (0.030, 0.046, 0.012), 0.005), sleepers)
@part("straps", (-0.56, 0.36, 1.32), (0.62, 1.14, 2.28), 0.0040)
def straps(p): at, half = CASE; b = box(p, at, tuple(k + 0.012 for k in half), 0.040); f = np.maximum(np.abs(b - 0.0035) - 0.0036, np.abs(np.abs(p[:, X] - at[0]) - 0.20) - 0.026); return low(f, box(np.stack([np.abs(p[:, X] - at[0]), p[:, Y], p[:, Z]], 1), (0.20, at[1] + half[1] + 0.016, 1.70), (0.036, 0.014, 0.045), 0.006))
@part("tail-lamps", (0.36, 0.98, -1.70), (0.60, 1.10, -1.30), 0.0026, True)
def tail_lamps(p): return low(box(p, (0.475, 1.035, -1.505), (0.062, 0.036, 0.060), 0.012), box(p, (0.475, 1.035, -1.565), (0.050, 0.026, 0.008), 0.005))

# --- What bake.py asks.
STANDS = True # (it darkens the ground it stands on)
COPIES = {n: [(s, 0, 0, z) for z in (0, BACK) for s in (1, -1)] for n in ("tyre", "rim", "hub")}
COPIES["guards"] = [(1, 0, 0, 0), (-1, 0, 0, 0)]
MANY = {"tyre": (2600, 1.0), "rim": (1400, 1.1), "hub": (260, 1.0), "seats": (1500, 0.9), "seat-frames": (600, 0.6), "belts": (700, 0.7), "yoke": (800, 0.9), "body": (2600, 0.9), "steps": (700, 0.7), "weight": (5200, 1.0), "guards": (420, 0.8), "cage": (2000, 0.7), "lamps": (420, 0.8), "beacon": (420, 0.9), "panel": (1300, 1.0), "levers": (900, 0.9), "mast": (2200, 0.8), "chains": (1500, 0.3), "carriage": (1300, 0.7), "forks": (420, 0.9), "hoses": (800, 0.4), "case": (1900, 0.9), "straps": (420, 0.7), "tail-lamps": (160, 0.8)}
HIDES = {"seats": ("body",), "seat-frames": ("seats", "body"), "case": (), "steps": ("body",)}
def painter(): import loader_paint; return loader_paint

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[3:] or PARTS:
        f, lo, hi, h, pair = PARTS[name]; s = time.time(); V, T = shape(f, np.array(lo, F), np.array(hi, F), h); np.savez(f"{out}/{name}.npz", V=V, T=T, pair=pair); print(name, len(T), round(time.time() - s, 1), flush=True)
