"""The barrier that keeps wheels off a yard, as fine shapes: python3 barrier.py - <folder> [part ...]
3.4 metres long, 0.8 wide at its foot and 1.2 high: a block cast from the ground of the place, plates of steel bolted on both faces, a rail on top, hooks to hang one on the next, and a lamp at each end. It stands along x. bake.py makes it light and paints it (../suits/bake.py)."""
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

LONG = 1.62
def wide(y): return np.interp(y, [0.0, 0.17, 0.50, 1.02], [0.385, 0.385, 0.200, 0.142]).astype(F)
def lean_(y): return np.where(y < 0.17, 1.0, np.where(y < 0.50, 0.872, 0.994)).astype(F)
def face(p): return (np.abs(p[:, Z]) - wide(p[:, Y])) * lean_(p[:, Y])
def cast(p):
    x, y = np.abs(p[:, X]), p[:, Y]; f = smax(smax(face(p), x - LONG, 0.030), np.abs(y - 0.51) - 0.51, 0.030)
    return smax(f, -smax(np.abs(x - 0.62) - 0.19, y - 0.115, 0.03), 0.02)  # (Room for the forks of a loader.)
@part("block", (-1.66, 0.0, -0.42), (1.66, 1.06, 0.42), 0.0060)
def block(p):
    x, y = np.abs(p[:, X]), p[:, Y]; f = groove(cast(p), x, 0.007, 0.008); f = groove(f, np.where(y < 0.4, y - 0.27, 1), 0.004, 0.005)
    pits = clouds(p, 46, 5); return f + 0.0035 * step(0.66, 0.80, pits) + 0.0022 * (clouds(p, 14, 9) - 0.5) + 0.016 * step(0.70, 0.86, clouds(p, 9, 21)) * step(0.05, 0.0, np.minimum(LONG - x, 0.40 - np.abs(p[:, Z]) + 9 * (y > 0.2)))

# --- What is bolted on: three plates to a side, a cap of steel on each end with a hook or an eye, and straps over the top.
AT = (-1.045, 0.0, 1.045)
def beside(p): return np.stack([p[:, X] - np.array(AT, F)[np.clip(np.round(p[:, X] / 1.045).astype(int) + 1, 0, 2)], p[:, Y], np.abs(p[:, Z])], 1)
@part("plates", (-1.60, 0.50, -0.26), (1.60, 1.00, 0.26), 0.0046)
def plates(p):
    q = beside(p); out = face(p); u, h = q[:, X], q[:, Y] - 0.755; f = smax(np.abs(out - 0.012) - 0.011, patch(u, h, 0.490, 0.205, 0.045), 0.004); sunk = patch(u, h, 0.36, 0.115, 0.03); f = np.maximum(f, -np.maximum(sunk, 0.0175 - out)); bead = np.maximum(np.abs(np.abs(u) - 0.18) - 0.008, np.abs(h) - 0.095); return low(f, smax(np.abs(out - 0.017) - 0.0045, bead, 0.004))
@part("caps", (1.52, 0.02, -0.44), (1.78, 1.08, 0.44), 0.0046)
def caps(p):
    x, y = p[:, X], p[:, Y]; shell = np.maximum(np.maximum(smax(face(p) - 0.014, np.abs(y - 0.535) - 0.505, 0.03), 1.565 - x), x - 1.640); shell = np.maximum(shell, -np.maximum(face(p) - 0.0, x - 1.616)); f = low(shell, box(p, (1.655, 0.58, 0), (0.018, 0.34, 0.075), 0.008)); f = low(f, box(p, (1.638, 0.24, 0), (0.012, 0.012, 0.31), 0.004))
    for h in (0.36, 0.80): f = low(f, ring(p, (1.700, h, 0), (0, 1, 0), 0.043, 0.0125), box(p, (1.672, h, 0), (0.012, 0.030, 0.050), 0.006))
    return f
@part("hooks", (1.60, 0.24, -0.08), (1.80, 1.00, 0.08), 0.0032)
def hooks(p):
    f = rod(p, (1.700, 0.27, 0), (1.700, 0.90, 0), 0.0165); return low(f, disc(p, (1.700, 0.905, 0), (0, 1, 0), 0.030, 0.010, 0.004), ring(p, (1.700, 0.950, 0), (0, 0, 1), 0.026, 0.0065))
@part("rail", (-1.52, 0.98, -0.12), (1.52, 1.24, 0.12), 0.0040)
def rail(p):
    q = even(p); f = pipe(q, [(0.0, 1.170, 0), (1.32, 1.170, 0), (1.42, 1.160, 0), (1.455, 1.10, 0), (1.460, 1.00, 0)], 0.0215); s = np.stack([np.abs(np.abs(p[:, X]) - 0.545), p[:, Y], p[:, Z]], 1); f = low(f, rod(s, (0, 1.00, 0), (0, 1.165, 0), 0.016), disc(s, (0, 1.026, 0), (0, 1, 0), 0.042, 0.008, 0.003), disc(q, (1.460, 1.026, 0), (0, 1, 0), 0.046, 0.008, 0.003)); return f
@part("lamps", (1.12, 1.00, -0.10), (1.36, 1.16, 0.10), 0.0030)
def lamps(p):
    q = p - v(1.24, 1.072, 0); f = smax(box(q, (0, 0, 0), (0.090, 0.042, 0.062), 0.014), -9 * np.ones(len(p), F), 0.001); glass = np.maximum(patch(q[:, 0], q[:, 1], 0.076, 0.029, 0.010), np.abs(q[:, 2]) - 0.0665); return low(f, glass, box(q, (0, -0.044, 0), (0.11, 0.006, 0.045), 0.003))

# --- What bake.py asks.
STANDS = True # (it darkens the ground it stands on)
COPIES = {n: [(1, 0, 0, 0), (-1, 0, 0, 0)] for n in ("caps", "hooks", "lamps")}
MANY = {"block": (3600, 1.0), "plates": (3000, 1.0), "caps": (1700, 1.0), "hooks": (700, 0.8), "rail": (1300, 1.0), "lamps": (420, 1.1)}
HIDES = {"plates": (), "caps": ("block",), "rail": ()}
def painter(): import barrier_paint; return barrier_paint

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[3:] or PARTS:
        f, lo, hi, h, pair = PARTS[name]; s = time.time(); V, T = shape(f, np.array(lo, F), np.array(hi, F), h); np.savez(f"{out}/{name}.npz", V=V, T=T, pair=pair); print(name, len(T), round(time.time() - s, 1), flush=True)
