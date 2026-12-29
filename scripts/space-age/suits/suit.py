"""The suit people wear where there is no air, as fine shapes: python3 suit.py <him.json> <folder> [part ...]
One family: white and grey plates over dark cloth, small orange marks, thin blue light. Every part is a shape of its own (`PARTS`), made for the side x > 0 and drawn on both where it says so.
What it writes, bake.py makes light and paints."""
import os, sys, time
import numpy as np
from field import *

B = Body(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True); J = B.J; PARTS = {}
S, E, W, H, K, A = (J[k] for k in ("upperarm01.L", "lowerarm01.L", "wrist.L", "upperleg01.L", "lowerleg01.L", "foot.L")); X, Y, Z = 0, 1, 2
UP_ARM, FORE, THIGH, SHIN = Limb(S, E, (0.6, 0.5, 0.6)), Limb(E, W, (0.6, 0.9, -0.2)), Limb(H, K, (0.25, 0, 1)), Limb(K, A, (0.15, 0, 1))
NECK, NECK_WAY, HEAD = v(0, 1.606, 0.012), unit(v(0, 0.97, 0.26)), v(0, 1.764, 0.030); WAIST = v(0, 1.135, 0.030)
def part(name, lo, hi, h, pair=False):
    def keep(f): PARTS[name] = (f, lo, hi, h, pair); return f
    return keep
def plate(b, near, far, region, e=0.006): return smax(np.abs(b - (near + far) / 2) - (far - near) / 2, region, e)
def patch(x, y, w, h, r): q = np.stack([np.abs(x) - (w - r), np.abs(y) - (h - r)], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def groove(f, line, wide=0.0022, deep=0.0025): return np.maximum(f, -np.maximum(np.abs(line) - wide, -(f + deep)))
def curve(y, *rows): rows = np.array(rows); return np.stack([np.interp(y, rows[:, 0], rows[:, k]) for k in range(1, rows.shape[1])], 0)

# --- Cloth: the soft layer. It is padded, so it swells between what holds it, and lies in folds that gather there and where it bends.
class Folds:
    """`many` folds along a limb between two places: each a ridge that runs round it for a while, a little slanting, bowed, higher on one side."""
    def __init__(self, limb, luck, many, t0, t1, girth, tight=(), high=0.0048):
        r = np.random.default_rng(luck); self.limb, self.girth = limb, girth; t = r.uniform(t0, t1, many)
        if len(tight): near = r.random(many) < 0.6; t = np.where(near, np.clip(np.array(tight)[r.integers(0, len(tight), many)] + r.normal(0, 0.024, many), t0, t1), t)
        self.rows = np.stack([t, r.uniform(-np.pi, np.pi, many), r.normal(0, 0.42, many), r.uniform(0.024, 0.068, many), r.uniform(0.0050, 0.0105, many), r.uniform(0.45, 1.0, many) * high, r.normal(0, 3.2, many)], 1).astype(F)
    def __call__(self, p):
        t, a, _ = self.limb(p); up = np.zeros(len(p), F); down = np.zeros(len(p), F)
        for t0, a0, slant, long, wide, high, bow in self.rows:
            m = np.flatnonzero(np.abs(t - t0) < 0.075); u = ((a[m] - a0 + np.pi) % (2 * np.pi) - np.pi) * self.girth; near = np.abs(u) < long * 1.6; m, u = m[near], u[near]; d = t[m] - t0 - slant * u - bow * u * u; end = np.exp(-(u / long) ** 4); w = wide * (1 + 0.35 * u / long)
            np.maximum.at(up, m, high * end * np.exp(-(np.where(d > 0, d, d * 1.7) / w) ** 2)); np.maximum.at(down, m, 0.55 * high * end * np.exp(-((d + 1.7 * w) / (0.8 * w)) ** 2))
        return up - down
GIRTH = 0.085; STRAPS = dict(thigh=(0.165, 0.292), shin=(0.150, 0.272), arm=(0.182,))
FOLDS = [(THIGH, Folds(THIGH, 3, 78, -0.03, 0.44, 0.098, (0.140, 0.190, 0.270, 0.318, 0.37)), -0.05, 0.40), (SHIN, Folds(SHIN, 8, 66, 0.05, 0.40, 0.066, (0.08, 0.128, 0.172, 0.25, 0.294, 0.34)), 0.07, 0.38), (UP_ARM, Folds(UP_ARM, 5, 30, 0.09, 0.27, 0.060, (0.155, 0.210), 0.0040), 0.12, 0.23), (FORE, Folds(FORE, 9, 30, 0.03, 0.24, 0.045, (0.05, 0.19), 0.0035), 0.05, 0.22)]
even_ = Body(sys.argv[1], even=0.020)
def ripple(p, k, s): q = p * F(k) + F(s); return np.sin(q[:, 0] + 1.7 * np.sin(q[:, 1] * 0.7 + s)) * np.sin(q[:, 1] * 1.1 + 1.3 * np.sin(q[:, 2] * 0.8)) * np.sin(q[:, 2] + q[:, 0] * 0.4 + 0.5)
def swell(t, *held): # (how far it swells between the straps that hold it)
    d = np.min([np.abs(t - h) for h in held], 0); return step(0.008, 0.050, d)
@part("cloth", (-0.012, 0.13, -0.20), (0.60, 1.56, 0.26), 0.0030, True)
def cloth(p):
    y = p[:, Y]; tt, _, _ = THIGH(p); ts, _, _ = SHIN(p); ta, _, _ = UP_ARM(p); tf, _, _ = FORE(p); arm = p[:, X] > np.where(y > 0.98, 0.215, 0.32); q = p.copy(); f = even_(p)
    o = np.where(arm, 0.0175 + 0.004 * swell(ta, 0.182, 0.10, UP_ARM.long), np.where(y > 1.02, 0.018, np.where(ts > 0, 0.0195 + 0.0065 * swell(ts, 0.0, 0.03, 0.150, 0.272, 0.37), 0.0185 + 0.0050 * swell(tt, 0.165, 0.292, 0.40, -0.02))))
    m = np.flatnonzero(np.abs(f - 0.025) < 0.035); h = np.zeros(len(p), F)
    for limb, folds, t0, t1 in FOLDS:
        k = m[arm[m] == (limb in (UP_ARM, FORE))]; t, _, _ = limb(p[k]); w = step(t0 - 0.02, t0 + 0.02, t) * step(t1 + 0.02, t1 - 0.02, t)
        if limb is THIGH: w = w * step(0.06, -0.02, SHIN(p[k])[0] + 0.0)
        if limb is UP_ARM: w = w * step(0.02, -0.02, FORE(p[k])[0])
        held = STRAPS["thigh"] if limb is THIGH else STRAPS["shin"] if limb is SHIN else STRAPS["arm"] if limb is UP_ARM else (); g = w > 0; k, w, t = k[g], w[g], t[g]; h[k] += folds(p[k]) * w * (np.min([step(0.012, 0.024, np.abs(t - s)) for s in held], 0) if held else 1)
    h[m] += 0.0014 * ripple(p[m], 46, 1.0); f = f - o - h; f = smax(f, ts - (SHIN.long - 0.02), 0.004); f = smax(f, np.where(p[:, X] > 0.30, tf - (FORE.long - 0.01), -1.0), 0.004); return smax(f, y - 1.54, 0.004)
# Ribs where it bends: elbow, knee, ankle, and the waist.
def ribs(limb, at, half, off, deep, pitch, arch=0.0):
    def f(p): t, a, r = limb(p); s = t - at + arch * np.cos(a); return smax(B(p) - off - deep * np.abs(np.cos(np.pi * s / pitch)) ** 0.7, np.abs(s) - half, 0.006)
    return f
part("elbow", E - v(.13, .13, .13), E + v(.13, .13, .13), 0.0022, True)(lambda p: np.maximum(ribs(UP_ARM, UP_ARM.long - 0.004, 0.062, 0.0225, 0.006, 0.0155)(p), (p - E) @ unit(FORE.w + UP_ARM.w) - 0.075))
part("knee-ribs", K - v(.14, .12, .14), K + v(.14, .12, .14), 0.0022, True)(ribs(SHIN, 0.0, 0.082, 0.0235, 0.007, 0.0182))
part("ankle-ribs", A - v(.12, .02, .12), A + v(.12, .14, .12), 0.0022, True)(ribs(SHIN, SHIN.long - 0.052, 0.040, 0.021, 0.006, 0.0150))
part("shoulder-ribs", S - v(.06, .17, .13), S + v(.17, .10, .13), 0.0022, True)(lambda p: np.maximum(ribs(UP_ARM, 0.092, 0.050, 0.026, 0.006, 0.0165)(p), 0.02 - p[:, X] + 0.13))
def waist_line(p): return curve(p[:, Y], (1.02, .176, .128, .018), (1.10, .172, .128, .026), (1.16, .172, .130, .032), (1.24, .180, .138, .036))
def oval(p, w, d, zc, n=2.5): x, z = np.abs(p[:, X]) / w, np.abs(p[:, Z] - zc) / d; r = (x ** n + z ** n + 1e-9) ** (1 / n); return (r - 1) * np.minimum(w, d) * 1.06
@part("waist-ribs", (-.22, 1.0, -.16), (.22, 1.20, .20), 0.0026)
def waist_ribs(p): w, d, zc = waist_line(p); return smax(oval(p, w - 0.012, d - 0.012, zc) - 0.008 * np.abs(np.cos(np.pi * (p[:, Y] - 1.09) / 0.021)) ** 0.7, np.abs(p[:, Y] - 1.095) - 0.072, 0.005)

# --- The hard chest and back.
def trunk(p):
    w, d, zc, n = curve(p[:, Y], (1.10, .170, .128, .032, 2.6), (1.17, .172, .130, .032, 2.6), (1.26, .184, .143, .034, 2.7), (1.36, .206, .156, .026, 2.8), (1.45, .218, .152, .014, 2.8), (1.52, .208, .138, .008, 2.7), (1.565, .172, .126, .010, 2.4), (1.64, .120, .112, .012, 2.0))
    return oval(p, w, d, zc, n)
AW = unit(UP_ARM.w * 0.5 + v(0.5, 0, 0.06)); HOLE = S + AW * 0.004 + v(0.0, -0.002, 0.004) # (the opening for the arm looks out more than the arm does, so that no edge stands up when it hangs)
def chest_line(p):
    y, z, x = p[:, Y], p[:, Z], np.abs(p[:, X]); front = z > 0.03; neck = (p - NECK) @ NECK_WAY
    f = trunk(p); f = np.maximum(f, neck - 0.004); lift = 0.012 * step(0.02, 0.10, z) * step(1.20, 1.27, y) * step(1.50, 1.42, y) * step(0.165, 0.13, x); f = f - lift # (a raised breastplate)
    q = np.stack([x, p[:, Y], z], 1); h = (q - HOLE) @ AW; far = np.linalg.norm(q - HOLE - h[:, None] * AW, axis=1); f = smin(f, smax(far - 0.101, np.maximum(h + 0.002, -0.040 - h), 0.010), 0.050); f = smax(f, -np.maximum(far - 0.087, -0.02 - h), 0.006); return smax(f, 1.158 - y, 0.012)
@part("chest", (-.32, 1.14, -.17), (.32, 1.65, .23), 0.0024)
def chest(p):
    x, y, z = np.abs(p[:, X]), p[:, Y], p[:, Z]; f = chest_line(p); g = f
    side = np.abs(z - 0.012 - 0.18 * (y - 1.30)) # (where the front meets the back, at the ribs)
    f = groove(f, np.where(x > 0.08, side, 1), 0.0020, 0.005); f = groove(f, np.where(z > 0.03, x - (0.118 + 0.25 * np.maximum(0, y - 1.40)), 1), 0.0014, 0.0022); f = groove(f, np.where(z > 0.05, y - 1.262 + 0.10 * x, 1), 0.0014, 0.0022)
    f = np.where((z > 0.03) & (y > 1.44), np.maximum(f, -np.maximum(patch(x - 0.085, y - 1.482 - 0.25 * (x - 0.085), 0.024, 0.0045, 0.002), -(g + 0.005))), f) # (two slots under the collar)
    return f
@part("neck-ring", (-.19, 1.53, -.17), (.19, 1.68, .19), 0.0016)
def neck_ring(p):
    q = p - NECK; h = q @ NECK_WAY; far = np.linalg.norm((q - h[:, None] * NECK_WAY) * v(1, 1, 0.97), axis=1); f = smax(np.abs(far - 0.132) - 0.012, np.abs(h - 0.002) - 0.0095, 0.004); f = smin(f, smax(np.abs(far - 0.136) - 0.013, np.abs(h - 0.021) - 0.0062, 0.003), 0.002)
    a = np.arctan2(q[:, X], q[:, Z]); w = (a / (np.pi / 8) + 0.5) % 1 - 0.5; f = np.minimum(f, np.maximum(np.abs(w) * (np.pi / 8) * far - 0.009, np.maximum(np.abs(far - 0.147) - 0.008, np.abs(h - 0.006) - 0.007))); return f
@part("arm-ring", S - v(.13, .16, .13), S + v(.15, .12, .13), 0.0016, True)
def arm_ring(p):
    q = p - HOLE; h = q @ AW; far = np.linalg.norm(q - h[:, None] * AW, axis=1); f = smax(np.abs(far - 0.0970) - 0.0090, np.abs(h - 0.004) - 0.011, 0.004); return groove(f, h - 0.006, 0.0015, 0.004)
@part("waist-ring", (-.21, 1.13, -.14), (.21, 1.19, .20), 0.0016)
def waist_ring(p): w, d, zc = waist_line(p); f = smax(np.abs(oval(p, w + 0.004, d + 0.004, zc)) - 0.009, np.abs(p[:, Y] - 1.160) - 0.013, 0.004); return groove(f, p[:, Y] - 1.160, 0.0016, 0.004)

@part("harness-straps", (.03, 1.17, -.19), (.24, 1.62, .23), 0.0018, True)
def harness(p):
    y, z = p[:, Y], p[:, Z]; g = trunk(p) - 0.012 * step(0.02, 0.10, z) * step(1.20, 1.27, y) * step(1.50, 1.42, y) * step(0.165, 0.13, np.abs(p[:, X])); line = p[:, X] - (0.118 + 0.05 * step(1.42, 1.25, y) * (z > 0) + 0.0 * z); f = smax(np.abs(g - 0.0032) - 0.0028, np.abs(line) - 0.0165, 0.0015); f = np.maximum(f, np.maximum(1.185 - y, -0.13 - z)); f = np.maximum(f, 0.103 - np.linalg.norm(np.cross(p - HOLE, AW), axis=1))
    return np.minimum(f, plate(g, 0.004, 0.0125, np.where(z > 0.05, patch(line, y - 1.425, 0.0215, 0.022, 0.004), 1), 0.002))
@part("loops", (.05, 1.36, .12), (.15, 1.46, .25), 0.0013, True)
def loops(p): return tube(p, [(0.066, 1.440, 0.150), (0.066, 1.436, 0.188), (0.070, 1.408, 0.202), (0.074, 1.384, 0.190), (0.074, 1.380, 0.160)], 0.0062)[0]
# What he has on his chest: a box with a screen and wheels, hoses from it round to the pack.
CHEST = v(0, 1.322, 0.190); TILT = np.array([[1, 0, 0], [0, 0.985, -0.17], [0, 0.17, 0.985]], F).T
@part("chest-box", (-.13, 1.24, .12), (.13, 1.41, .27), 0.0013)
def chest_box(p):
    q = (p - CHEST) @ TILT; f = box(q, (0, 0, 0), (0.084, 0.047, 0.026), 0.009); f = np.maximum(f, -box(q, (-0.024, 0.008, 0.029), (0.046, 0.026, 0.006), 0.003)); f = groove(f, q[:, Z] - 0.004, 0.0011, 0.003)
    for k, r in ((0.044, 0.0125), (0.044, 0.0)): f = np.minimum(f, disc(q, (0.052, 0.017, 0.026), (0, 0, 1), 0.0135, 0.010)) if r else f
    a = np.arctan2(q[:, Y] - 0.017, q[:, X] - 0.052); f = np.maximum(f, -np.maximum(np.abs(np.hypot(q[:, X] - 0.052, q[:, Y] - 0.017) - 0.0145) - 0.0016 * (np.cos(a * 14) > 0.2), 0.028 - q[:, Z]))
    for k in range(3): f = np.minimum(f, box(q, (0.036 + 0.0165 * k, -0.017, 0.028), (0.0058, 0.0075, 0.0045), 0.002))
    for k in range(5): f = np.minimum(f, box(q, (-0.062 + 0.019 * k, -0.031, 0.027), (0.0068, 0.0040, 0.003), 0.0015))
    for s in (-1, 1): f = np.minimum(f, disc(q, (s * 0.088, -0.014, 0.0), (1, 0, 0), 0.0155, 0.010)); f = np.minimum(f, disc(q, (s * 0.100, -0.014, 0.0), (1, 0, 0), 0.0125, 0.010))
    return f
def hose_line(p): return tube(p, [(0.094, 1.306, 0.189), (0.135, 1.290, 0.182), (0.182, 1.268, 0.130), (0.205, 1.250, 0.050), (0.196, 1.235, -0.050), (0.150, 1.225, -0.150), (0.115, 1.225, -0.200)], 0.0)
@part("hose", (.07, 1.18, -.23), (.24, 1.35, .22), 0.0017, True)
def hose(p): f, s = hose_line(p); return f - 0.0125 - 0.0016 * np.cos(s * 2 * np.pi / 0.0085)
# The pack: air, cooling and power.
PACK = v(0, 1.375, -0.222)
@part("pack", (-.23, 1.08, -.35), (.23, 1.68, -.10), 0.0022)
def pack(p):
    q = p - PACK; x, y, z = np.abs(q[:, X]), q[:, Y], q[:, Z]; taper = 0.020 * step(0.12, 0.26, y); f = box(np.stack([x + taper, y, z], 1), (0, 0, 0), (0.158, 0.232, 0.070), 0.030); g = f; back = z < -0.02
    f = np.minimum(f, smax(box(q, (0, 0.035, -0.066), (0.098, 0.140, 0.014), 0.012), -1.0 + 0 * x, 0.004)); f = groove(f, np.where(back, patch(q[:, X], y - 0.035, 0.101, 0.143, 0.014), 1), 0.0016, 0.006); f = groove(f, np.where(back, y - 0.115, 1) + 0 * x, 0.0012, 0.0025); f = groove(f, y + 0.135, 0.0018, 0.004); f = groove(f, np.where(x > 0.10, z + 0.008, 1), 0.0018, 0.004)
    for k in range(6): f = np.maximum(f, -box(q, (0, -0.158 - k * 0.0115, -0.074), (0.070, 0.0030, 0.012), 0.002)) # (where the heat goes out)
    f = np.maximum(f, -box(np.stack([x, y, z], 1), (0.164, 0.06, -0.012), (0.012, 0.085, 0.030), 0.006)); return f
@part("tank", (.10, 1.13, -.33), (.24, 1.55, -.14), 0.0018, True)
def tank(p):
    f = rod(p, (0.176, 1.215, -0.226), (0.176, 1.425, -0.226), 0.036); f = groove(f, p[:, Y] - 1.40, 0.0014, 0.0025); f = np.minimum(f, disc(p, (0.176, 1.466, -0.226), (0, 1, 0), 0.015, 0.016)); f = np.minimum(f, disc(p, (0.176, 1.489, -0.226), (0, 1, 0), 0.021, 0.007))
    for y in (1.255, 1.375): f = np.minimum(f, np.maximum(rod(p, (0.176, 1.2, -0.226), (0.176, 1.45, -0.226), 0.0395), np.abs(p[:, Y] - y) - 0.009))
    return f
@part("pack-top", (-.17, 1.56, -.31), (.17, 1.70, -.13), 0.0016)
def pack_top(p):
    f, _ = tube(p, [(-0.085, 1.590, -0.225), (-0.080, 1.638, -0.228), (0, 1.650, -0.230), (0.080, 1.638, -0.228), (0.085, 1.590, -0.225)], 0.0085); x = np.stack([np.abs(p[:, X]), p[:, Y], p[:, Z]], 1)
    f = np.minimum(f, box(x, (0.118, 1.612, -0.205), (0.021, 0.021, 0.026), 0.006)); return np.maximum(f, -disc(x, (0.118, 1.614, -0.178), (0, 0, 1), 0.0145, 0.006))
@part("mast", (-.17, 1.58, -.28), (-.09, 2.02, -.20), 0.0015)
def mast(p): f = rod(p, (-0.136, 1.60, -0.246), (-0.136, 2.0, -0.252), 0.0030, 0.0022); return np.minimum(f, rod(p, (-0.136, 1.60, -0.246), (-0.136, 1.66, -0.246), 0.0075))

# --- The helmet: a white shell with a wide window, a rim, lamps on both sides, and a shade that is pushed up.
def bowl(p, r, k=0.0): q = (p - HEAD) / (v(0.158, 0.186, 0.182) + F(r)); return (np.linalg.norm(q, axis=1) - 1) * (0.172 + r)
def window(p, more=0.0):
    q = p - HEAD; a = np.arctan2(np.abs(q[:, X]), q[:, Z]); e = np.arctan2(q[:, Y], np.hypot(q[:, X], q[:, Z])); return patch(a * 0.17, (e + 0.055) * 0.18, 0.235 + more, 0.122 + more, 0.080 + more)
CUT = lambda p: (NECK - p) @ NECK_WAY + 0.024
@part("helmet", (-.20, 1.58, -.20), (.20, 2.0, .26), 0.0022)
def helmet(p):
    x, q = np.abs(p[:, X]), p - HEAD; f = bowl(p, 0.013); f = smin(f, np.maximum(bowl(p, 0.021), x - 0.026 - 0.01 * step(0, 0.2, q[:, Y])), 0.006); f = groove(f, np.where(q[:, Z] < 0.08, x - 0.050, 1), 0.0014, 0.0025); f = groove(f, np.where(q[:, Z] < 0.02, q[:, Y] + 0.045, 1), 0.0014, 0.0025)
    f = np.maximum(f, -bowl(p, 0.004)); f = smax(f, -window(p), 0.005); return smax(f, CUT(p), 0.004)
@part("helmet-rim", (-.20, 1.60, -.08), (.20, 1.94, .27), 0.0017)
def helmet_rim(p): return smax(smax(np.abs(bowl(p, 0.010)) - 0.0095, np.abs(window(p, 0.004)) - 0.009, 0.005), CUT(p), 0.003)
@part("visor", (-.19, 1.60, -.10), (.19, 1.93, .25), 0.0050)
def visor(p): return np.maximum(np.maximum(np.abs(bowl(p, 0.0035)) - 0.004, window(p, 0.003)), CUT(p))
@part("shade", (-.21, 1.75, -.14), (.21, 2.01, .27), 0.0024)
def shade(p):
    q = p - HEAD; e = np.arctan2(q[:, Y] + 0.02, q[:, Z] + 0.02); f = np.abs(bowl(p, 0.0275)) - 0.0024; return smax(smax(f, np.abs(e - 1.06) * 0.20 - 0.066 + 0.10 * np.maximum(0, np.abs(q[:, X]) - 0.09), 0.003), np.abs(q[:, X]) - 0.165, 0.004)
@part("helmet-sides", (.13, 1.64, -.10), (.24, 1.88, .19), 0.0014, True)
def helmet_sides(p):
    at = HEAD + v(0.176, 0.0, -0.022); f = disc(p, at, (1, 0, 0), 0.041, 0.016, 0.006); f = groove(f, np.linalg.norm((p - at)[:, 1:], axis=1) - 0.026, 0.0012, 0.003); f = np.minimum(f, disc(p, at + v(0.017, 0, 0), (1, 0, 0), 0.013, 0.005))
    f = smin(f, box(p, HEAD + v(0.176, 0.056, 0.036), (0.0165, 0.0185, 0.046), 0.009), 0.012); return np.maximum(f, -box(p, HEAD + v(0.176, 0.056, 0.085), (0.012, 0.0140, 0.007), 0.004))

# --- Arms
@part("shoulder", S - v(.08, .20, .14), S + v(.19, .12, .14), 0.0020, True)
def shoulder(p):
    t, a, r = UP_ARM(p); q = p - S; k = np.clip(q @ UP_ARM.w, 0, 0.16); r = np.linalg.norm(q - k[:, None] * UP_ARM.w, axis=1); f = np.abs(r - 0.1165 + 0.13 * k) - 0.0055 # (round the joint itself, so that it turns with the arm and no gap opens under it)
    f = smax(f, smax(np.abs(a) * 0.085 - 0.128, np.maximum(t - 0.138, -0.040 - (p - HOLE) @ AW), 0.030), 0.005); f = groove(f, t - 0.116, 0.0015, 0.003); return np.maximum(f, 0.100 - p[:, X])
@part("arm-band", S + v(.02, -.24, -.12), S + v(.24, 0, .12), 0.0020, True)
def arm_band(p): t, a, r = UP_ARM(p); return plate(B(p), 0.020, 0.0275, np.abs(t - 0.182) - 0.019, 0.004)
@part("forearm", E + v(-.09, -.24, -.10), E + v(.25, .12, .28), 0.0018, True)
def forearm(p):
    t, a, r = FORE(p); L = FORE.long; f = plate(B(p), 0.0205, 0.0290, np.abs(t - L * 0.49) - L * 0.245, 0.005); f = groove(f, np.abs(a) * r - 0.052, 0.0014, 0.004); return groove(f, t - L * 0.36, 0.0013, 0.0025)
@part("wrist-ring", W - v(.10, .10, .10), W + v(.10, .10, .10), 0.0014, True)
def wrist_ring(p): t, a, r = FORE(p); f = smax(np.abs(r - 0.0475) - 0.0085, np.abs(t - FORE.long * 0.835) - 0.0125, 0.004); return groove(f, t - FORE.long * 0.835, 0.0014, 0.004)
ARM_UP = FORE.u; ARM_SIDE = FORE.s; CUFF = FORE.a + FORE.w * FORE.long * 0.50
@part("arm-screen", CUFF - v(.09, .06, .09), CUFF + v(.11, .11, .11), 0.0012)
def arm_screen(p): q = (p - CUFF) @ np.stack([ARM_SIDE, FORE.w, ARM_UP], 1); f = box(q, (0, 0, 0.0755), (0.032, 0.046, 0.0075), 0.004); f = np.maximum(f, -box(q, (0, 0.005, 0.0845), (0.0265, 0.032, 0.004), 0.002)); f = np.minimum(f, box(q, (0, 0, 0.066), (0.027, 0.040, 0.008), 0.002)); return np.minimum(f, box(q, (0.0, -0.0365, 0.083), (0.018, 0.0035, 0.0025), 0.001))
@part("glove", W - v(.08, .19, .09), W + v(.13, .10, .19), 0.0013, True)
def glove(p):
    t, a, r = FORE(p); L = FORE.long; f = B(p, True) - 0.0042 - 0.006 * step(L + 0.03, L - 0.02, t); f = smin(f, smax(np.abs(B(p) - 0.0125) - 0.004, np.abs(t - L * 0.965) - 0.026, 0.004), 0.010); return smax(f, L * 0.86 - t, 0.004)

# --- Hips and legs
@part("belt", (-.23, .99, -.18), (.23, 1.09, .22), 0.0018)
def belt(p): b = even_(p) - 0.022; return smax(np.abs(b - 0.0015) - 0.0040, np.abs(p[:, Y] - 1.036 - 0.14 * (p[:, Z] - 0.02)) - 0.021, 0.002)
@part("belt-things", (.05, .90, -.17), (.27, 1.08, .20), 0.0018, True)
def belt_things(p):
    turn = lambda a: np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]], F).T; f = 9.0
    for at, a, half in (((0.196, 1.000, 0.072), 0.95, (0.040, 0.050, 0.019)), ((0.215, 1.000, -0.030), 1.66, (0.036, 0.044, 0.019)), ((0.105, 1.010, -0.125), 2.75, (0.046, 0.040, 0.020))):
        q = (p - v(*at)) @ turn(a); g = box(q, (0, 0, 0), half, 0.010); g = np.minimum(g, box(q, (0, half[1] * 0.55, 0.0035), (half[0] + 0.003, half[1] * 0.46, half[2]), 0.008)); g = np.minimum(g, box(q, (0, half[1] * 0.10, half[2] + 0.003), (0.009, 0.011, 0.004), 0.002)); f = np.minimum(f, g)
    return f
def ring_at(p): return p
@part("thigh", H + v(-.10, -.40, -.14), H + v(.20, .0, .21), 0.0022, True)
def thigh(p):
    t, a, r = THIGH(p); a = a - 0.0; u = (-a - 0.14) * 0.112; f = plate(even_(p), 0.0345, 0.0435, patch(u, t - 0.228 + 0.16 * u, 0.082, 0.112, 0.030), 0.005); f = groove(f, np.abs(u + 0.004) - 0.046, 0.0014, 0.0025); return groove(f, t - 0.265 + 0.16 * u, 0.0014, 0.0025)
@part("thigh-straps", H + v(-.13, -.40, -.16), H + v(.18, .0, .17), 0.0020, True)
def thigh_straps(p):
    t, a, r = THIGH(p); b = even_(p); f = smax(np.abs(b - 0.0240) - 0.0026, np.minimum(np.abs(t - 0.165), np.abs(t - 0.292)) - 0.0165, 0.0015); q = THIGH.a; g = 9.0
    for h in (0.165, 0.292): g = np.minimum(g, plate(b, 0.024, 0.0335, patch((-a - 1.45) * 0.11, t - h, 0.021, 0.0205, 0.004), 0.002))
    return np.minimum(f, g)
@part("knee", K + v(-.10, -.12, .0), K + v(.12, .13, .18), 0.0018, True)
def knee(p):
    t, a, r = SHIN(p); u = a * 0.082; dome = 0.016 * np.sqrt(np.maximum(0, 1 - (u / 0.075) ** 2 - ((t + 0.002) / 0.09) ** 2)); f = smax(np.abs(B(p) - 0.040 - dome * 0.5) - 0.0055 - dome * 0.5, patch(u, t + 0.002, 0.063, 0.074, 0.030), 0.006)
    return groove(f, np.where(np.abs(u) < 0.042, np.abs((t + 0.002 + 0.0095) % 0.019 - 0.0095), 1) - 0.0008, 0.0016, 0.0030)
@part("shin", K + v(-.10, -.46, -.10), K + v(.16, .0, .15), 0.0022, True)
def shin(p):
    t, a, r = SHIN(p); u = a * 0.075; f = plate(even_(p), 0.0275, 0.0365 + 0.004 * step(0.018, 0.0, np.abs(u)), patch(u, t - 0.212, 0.098 - 0.10 * np.maximum(0, t - 0.2), 0.112, 0.026), 0.005); f = groove(f, t - 0.142 - 0.15 * np.abs(u), 0.0014, 0.0025); return groove(f, np.where(t > 0.142, np.abs(u) - 0.045, 1), 0.0014, 0.0025)
@part("shin-straps", K + v(-.12, -.40, -.13), K + v(.16, .0, .12), 0.0020, True)
def shin_straps(p): t, a, r = SHIN(p); return smax(np.abs(even_(p) - 0.0215) - 0.0026, np.minimum(np.abs(t - 0.150), np.abs(t - 0.272)) - 0.0145, 0.0015)
# Boots: a soft shaft, a toe cap, a strap over the instep and a deep sole.
def foot(p, off): f = B(p) - off; q = p.copy(); q[:, Y] = np.maximum(q[:, Y], 0.040); return np.where(p[:, Y] < 0.040, B(q) - off, f)
@part("boot", A + v(-.10, -.15, -.13), A + v(.12, .10, .24), 0.0020, True)
def boot(p): t, a, r = SHIN(p); return smax(smax(foot(p, 0.0165), 0.004 - p[:, Y], 0.004), p[:, Y] - 0.205, 0.004)
@part("boot-plates", A + v(-.11, -.15, -.13), A + v(.13, .10, .25), 0.0020, True)
def boot_plates(p):
    y, z = p[:, Y], p[:, Z]; b = foot(p, 0); toe = plate(b, 0.017, 0.0235, np.maximum(0.118 - z + 0.45 * (y - 0.05), 0.012 - y), 0.005); heel = plate(b, 0.017, 0.0235, np.maximum(z + 0.012 + 0.25 * (y - 0.05), np.maximum(y - 0.125, 0.012 - y)), 0.005); cuff = plate(B(p), 0.0185, 0.0265, np.abs(y - 0.192 - 0.10 * (z - 0.02)) - 0.016, 0.004)
    strap = plate(b, 0.017, 0.0215, np.abs((z - 0.060) * 0.80 - (0.105 - y) * 0.60) - 0.0155, 0.002); return np.minimum(np.minimum(toe, heel), np.minimum(cuff, np.maximum(strap, 0.02 - y)))
@part("sole", A + v(-.12, -.17, -.14), A + v(.14, -.05, .26), 0.0018, True)
def sole(p):
    q = p.copy(); q[:, Y] = 0.036; f = smax(B(q) - 0.0265 + 0.10 * np.maximum(0, 0.01 - p[:, Y]), np.maximum(p[:, Y] - 0.026, -0.030 - p[:, Y]), 0.005); f = groove(f, p[:, Y] - 0.010, 0.0014, 0.0025); z = p[:, Z]
    lug = np.abs((z + 0.4 + 0.35 * np.abs(p[:, X] - A[0])) % 0.030 - 0.015) - 0.0045; return np.maximum(f, -np.maximum(lug, p[:, Y] + 0.017))

# --- What bake.py asks.
# How many triangles each may have, and how fine its picture is beside the others.
MANY = {"cloth": (4200, 0.80), "elbow": (900, 0.8), "knee-ribs": (1100, 0.8), "ankle-ribs": (420, 0.7), "shoulder-ribs": (620, 0.7), "waist-ribs": (1300, 0.7), "chest": (2800, 1.0), "neck-ring": (1500, 0.8), "arm-ring": (420, 0.8), "waist-ring": (900, 0.7), "harness-straps": (520, 1.0), "loops": (160, 0.7), "chest-box": (1300, 1.6), "hose": (900, 0.7), "pack": (1500, 0.85), "tank": (600, 0.8), "pack-top": (620, 0.8), "mast": (60, 0.4), "helmet": (2500, 1.05), "helmet-rim": (1000, 0.9), "shade": (800, 0.7), "helmet-sides": (800, 1.2), "shoulder": (900, 1.0), "arm-band": (300, 1.0), "forearm": (800, 1.1), "wrist-ring": (420, 0.8), "arm-screen": (420, 1.5), "glove": (2600, 1.1), "belt": (420, 0.8), "belt-things": (1000, 0.9), "thigh": (560, 1.0), "thigh-straps": (620, 0.8), "knee": (640, 1.0), "shin": (560, 1.0), "shin-straps": (320, 0.8), "boot": (900, 0.8), "boot-plates": (1000, 0.9), "sole": (900, 0.7)}
HIDES = {"cloth": ("chest", "belt", "forearm", "arm-band", "wrist-ring", "elbow", "shoulder-ribs", "waist-ribs", "boot", "knee-ribs", "ankle-ribs"), "chest": ("pack",), "knee-ribs": ("knee",), "boot": ("sole", "boot-plates"), "shin-straps": ("shin",), "thigh-straps": ("thigh",), "helmet": ("helmet-rim",), "glove": ("wrist-ring",), "harness-straps": ("pack", "chest"), "belt": ("belt-things",), "ankle-ribs": ("boot",), "pack": ("chest",), "tank": ("pack",), "waist-ribs": ("belt",), "arm-ring": ("chest",), "shoulder-ribs": ("chest",)}
SOFT = ("cloth", "shoulder-ribs", "elbow", "knee-ribs", "waist-ribs", "ankle-ribs") # (what moves out of the shade when he bends)
CAP, LEGS = ("shoulder", "arm-band"), ("thigh", "shin", "thigh-straps", "shin-straps")
def aside(name): return () if name in CAP else CAP + LEGS if name in SOFT or name.endswith("-straps") else CAP # (a cap slides off what it covers as soon as the arm hangs, and not every role has plates on the legs: no shade from those)
def painter(): import paint; return paint
BONE = {b: k for k, b in enumerate(B.bones)}
def on_body(p, k=14):
    q = p.copy(); left = q[:, X] < 0; far, i = B.tree.query(q, k=k, workers=-1); w = 1 / (far + 0.004) ** 2; w /= w.sum(1, keepdims=True); full = np.zeros((len(p), len(B.bones)), F); ids = B.used[i]
    for a in range(k):
        for c in range(4): np.add.at(full, (np.arange(len(p)), B.si[ids[:, a], c]), w[:, a] * B.sw[ids[:, a], c])
    return full
def rigid(p, **bones): full = np.zeros((len(p), len(B.bones)), F); [full.__setitem__((slice(None), BONE[k.replace("_", ".")]), w) for k, w in bones.items()]; return full
def between(p, t, a, b): full = np.zeros((len(p), len(B.bones)), F); full[:, BONE[a]] = 1 - t; full[:, BONE[b]] += t; return full
CORE = "spine02"; STIFF = ("chest", "neck-ring", "arm-ring", "waist-ring", "harness-straps", "loops", "chest-box", "hose", "pack", "tank", "pack-top", "mast", "helmet", "helmet-rim", "helmet-sides", "shade")
def hangs(name, p):
    if name in STIFF: return rigid(p, **{CORE: 1})
    if name in ("belt", "belt-things"): return rigid(p, root=1)
    if name == "waist-ribs": return between(p, step(1.03, 1.155, p[:, Y]), "root", CORE)
    if name == "shoulder-ribs": return between(p, step(0.045, 0.125, UP_ARM(p)[0]), CORE, "upperarm02.L")
    if name == "shoulder": return rigid(p, **{CORE: 0.45, "upperarm02_L": 0.55})
    if name == "arm-band": return rigid(p, upperarm02_L=1)
    if name == "elbow": t = step(-0.055, 0.055, (p - E) @ unit(FORE.w + UP_ARM.w)); return between(p, t, "upperarm02.L", "lowerarm01.L")
    if name in ("forearm", "arm-screen"): return rigid(p, lowerarm01_L=0.6, lowerarm02_L=0.4)
    if name == "wrist-ring": return rigid(p, lowerarm02_L=1)
    if name in ("thigh", "thigh-straps"): return rigid(p, upperleg02_L=1)
    if name == "knee-ribs": return between(p, step(-0.07, 0.07, SHIN(p)[0]), "upperleg02.L", "lowerleg01.L")
    if name == "knee": return rigid(p, upperleg02_L=0.5, lowerleg01_L=0.5)
    if name in ("shin", "shin-straps"): return rigid(p, lowerleg01_L=0.5, lowerleg02_L=0.5)
    if name in ("boot", "boot-plates", "sole"): q = p.copy(); q[:, Y] = np.maximum(q[:, Y], 0.035); t = step(0.120, 0.160, q[:, Z]); foot_ = between(q, t, "foot.L", "toe.L"); up = step(0.10, 0.17, q[:, Y])[:, None]; return foot_ * (1 - up) + rigid(q, lowerleg02_L=1) * up
    full = on_body(p)
    if name == "cloth":
        arm = p[:, X] > np.where(p[:, Y] > 0.98, 0.215, 0.32); full[arm] = 0; ta = UP_ARM(p)[0]; tf = FORE(p)[0]; a = between(p, step(0.02, 0.12, ta), CORE, "upperarm02.L"); a = a * (1 - step(-0.05, 0.05, tf))[:, None] + between(p, step(0.05, 0.2, tf), "lowerarm01.L", "lowerarm02.L") * step(-0.05, 0.05, tf)[:, None]; full[arm] = a[arm]
        leg = ~arm & (p[:, Y] < 0.60); ts = SHIN(p)[0]; full[leg] = between(p, step(-0.07, 0.07, ts), "upperleg02.L", "lowerleg01.L")[leg]; mid = np.isin(np.arange(len(B.bones)), [k for b, k in BONE.items() if b.endswith(".R")]); full = np.where(mid & (p[:, X:X + 1] > 0.02), 0, full)
    return full

if __name__ == "__main__":
    for name in sys.argv[3:] or PARTS:
        f, lo, hi, h, pair = PARTS[name]; s = time.time(); V, T = shape(f, np.array(lo, F), np.array(hi, F), h); np.savez(f"{out}/{name}.npz", V=V, T=T, pair=pair); print(name, len(T), round(time.time() - s, 1), flush=True)
