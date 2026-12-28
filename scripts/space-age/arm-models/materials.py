"""What the rifles are made of (rifles.py). Every material is worked out from where a spot lies, in millimetres, so nothing has a seam. Colours are as they are seen (sRGB), 0 to 1."""
import numba, numpy as np

MIX = np.uint32


@numba.njit(cache=True)
def luck(x, y, z, seed):
    h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 974634777) & 0xFFFFFFFF; h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF; h = ((h ^ (h >> 16)) * 2246822519) & 0xFFFFFFFF; return ((h ^ (h >> 15)) & 0xFFFFFF) / 16777215.0


@numba.njit(parallel=True, cache=True)
def clouds(p, size, seed):
    """Soft noise, 0 to 1; `size`: how many millimetres one cloud is wide, in each direction."""
    out = np.empty(len(p), np.float32)
    for i in numba.prange(len(p)):
        a, b, c = p[i, 0] / size[0], p[i, 1] / size[1], p[i, 2] / size[2]; x, y, z = int(np.floor(a)), int(np.floor(b)), int(np.floor(c)); u, v, w = a - x, b - y, c - z; u, v, w = u * u * (3 - 2 * u), v * v * (3 - 2 * v), w * w * (3 - 2 * w); t = 0.0
        for k in range(8):
            q, r, s = k & 1, (k >> 1) & 1, (k >> 2) & 1; t += luck(x + q, y + r, z + s, seed) * (u if q else 1 - u) * (v if r else 1 - v) * (w if s else 1 - w)
        out[i] = t
    return out


@numba.njit(parallel=True, cache=True)
def cells(p, size, seed):
    """Broken into pieces: how far it is to the nearest crack between two of them, in millimetres, and a number of the piece's own."""
    out, own = np.empty(len(p), np.float32), np.empty(len(p), np.float32)
    for i in numba.prange(len(p)):
        a, b, c = p[i, 0] / size, p[i, 1] / size, p[i, 2] / size; x, y, z = int(np.floor(a)), int(np.floor(b)), int(np.floor(c)); f, g, mine = 9.0, 9.0, 0.0; fx = fy = fz = gx = gy = gz = 0.0
        for q in range(x - 1, x + 2):
            for r in range(y - 1, y + 2):
                for s in range(z - 1, z + 2):
                    k, l, m = q + luck(q, r, s, seed), r + luck(q, r, s, seed + 1), s + luck(q, r, s, seed + 2); d = (k - a) ** 2 + (l - b) ** 2 + (m - c) ** 2
                    if d < f: g, gx, gy, gz = f, fx, fy, fz; f, fx, fy, fz = d, k, l, m; mine = luck(q, r, s, seed + 3)
                    elif d < g: g, gx, gy, gz = d, k, l, m
        far = np.sqrt((fx - gx) ** 2 + (fy - gy) ** 2 + (fz - gz) ** 2) + 1e-9; out[i] = (g - f) / (2 * far) * size; own[i] = mine
    return out, own


@numba.njit(parallel=True, cache=True)
def edge(q, line, shut):
    """How far it is to a line of points, less than nothing inside of it where it is shut."""
    out = np.empty(len(q), np.float32); many = len(line)
    for i in numba.prange(len(q)):
        x, y = q[i, 0], q[i, 1]; best, inside = 1e18, False
        for k in range(many if shut else many - 1):
            ax, ay = line[k]; bx, by = line[(k + 1) % many]; dx, dy = bx - ax, by - ay; t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy + 1e-18); t = min(1.0, max(0.0, t)); best = min(best, (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2)
            if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax: inside = not inside
        out[i] = -np.sqrt(best) if shut and inside else np.sqrt(best)
    return out


def noise(p, size, seed=0, deep=3):
    size = np.broadcast_to(np.asarray(size, np.float64), 3).copy(); out, much = 0, 0
    for k in range(deep): out = out + clouds(p, size / 2.03 ** k, seed + 17 * k) * 0.55 ** k; much += 0.55 ** k
    return out / much


def step(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


mix = lambda a, b, t: a + (np.asarray(b, np.float32) - a) * (t[:, None] if np.ndim(a) == 2 else t)
flat = lambda color, many: np.tile(np.asarray(color, np.float32), (many, 1))
shade = lambda c, v: c * v[:, None]


def scratches(p, seed=0):
    """Fine lines from years of use, 0 to 1."""
    out = np.zeros(len(p), np.float32)
    for k, (a, b) in enumerate(((0.35, 0.94), (-0.6, 0.8), (0.95, 0.3), (0.05, 1.0))): q = np.stack([p[:, 0], a * p[:, 1] - b * p[:, 2], b * p[:, 1] + a * p[:, 2]], 1); v = clouds(q, np.array([40.0, 0.55, 45.0]), seed + k); out = np.maximum(out, step(0.90, 0.97, v) * step(0.45, 0.7, noise(q, 30, seed + 9 + k, 2)))
    return out


# Each material: (height in millimetres at p, how it looks). `s` has p, n, edge (0 to 1: stands out), hollow (0 to 1: lies in), open (0 to 1: light reaches it), q (the model's own measures).
def steel(color=(0.40, 0.41, 0.43), rough=0.34, seed=1, heat=None):
    def look(s):
        p = s["p"]; v = noise(p, (30, 30, 60), seed); c = shade(flat(color, len(p)), 0.82 + 0.36 * v); r = rough + 0.22 * (noise(p, 9, seed + 1) - 0.5) + 0.10 * (v - 0.5)
        if heat is not None: t = step(heat[1], heat[0], s["q"][:, 0]) + 0.18 * (v - 0.5); c = mix(c, (0.52, 0.41, 0.24), step(0.1, 0.4, t) * 0.75); c = mix(c, (0.26, 0.33, 0.52), step(0.45, 0.8, t) * 0.8); c = mix(c, (0.13, 0.14, 0.16), step(0.85, 1.05, t) * 0.8)
        t = scratches(p, seed); return mix(c, (0.72, 0.72, 0.72), np.maximum(t * 0.5, s["edge"] * 0.55)), r - 0.1 * s["edge"], np.ones(len(p)), None
    return (lambda p: 0.012 * clouds(p, np.array([0.7, 0.7, 14.0]), seed) - 0.03 * scratches(p, seed)), look


def painted(color, under=(0.33, 0.33, 0.34), rough=0.55, worn=1.0, seed=20, grain=0.02, metal=0.0):
    """A hard coat over steel, rubbed off where hands and doorways get at it."""
    def off(p, edge): return step(0.62, 0.72, edge * 0.80 * worn + 0.75 * (noise(p, 4.5, seed, 5) - 0.5) + 0.6 * (noise(p, 60, seed + 5, 2) - 0.5))

    def look(s):
        p = s["p"]; v = noise(p, 45, seed + 2); c = shade(flat(color, len(p)), 0.88 + 0.24 * v) * (1 - 0.10 * noise(p, 1.6, seed + 3, 2)[:, None]); gone = np.maximum(off(p, s["edge"]), 0.75 * scratches(p, seed) * step(0.35, 0.6, v)); steel_ = shade(flat(under, len(p)), 0.8 + 0.7 * noise(p, 5, seed + 4))
        return mix(c, steel_, gone), mix(rough + 0.16 * (noise(p, 12, seed + 6) - 0.5), 0.34, gone), mix(np.full(len(p), metal, np.float32), 1.0, gone), None
    return (lambda p: grain * noise(p, 1.4, seed + 7, 2) - 0.03 * scratches(p, seed)), look


def rubber(color=(0.055, 0.056, 0.06), size=2.6, deep=0.28, seed=40):
    """Grips and pads: little raised diamonds."""
    def diamonds(p): a, b = (p[:, 2] + p[:, 1] * 0.8) / size, (p[:, 2] - p[:, 1] * 0.8) / size; return np.minimum(np.abs(a - np.floor(a) - 0.5), np.abs(b - np.floor(b) - 0.5)) * 2

    def look(s):
        p = s["p"]; d = step(0.05, 0.4, diamonds(p)); c = shade(flat(color, len(p)), (0.6 + 0.6 * d) * (0.85 + 0.4 * noise(p, 25, seed))); return mix(c, (0.20, 0.19, 0.18), 0.35 * s["edge"] * d + 0.25 * step(0.5, 0.8, noise(p, 14, seed + 2)) * d), 0.82 - 0.2 * s["edge"], np.zeros(len(p)), None
    return (lambda p: deep * step(0.05, 0.4, diamonds(p))), look


def pearl(seed=60, waves=1.0):
    """The inside of a shell: white, and a breath of sea green, gold and rose as it turns; fine lines like the growth of one."""
    def rings(p): return p[:, 1] * 0.55 + p[:, 2] * 0.10 + np.abs(p[:, 0]) * 0.35 + 10 * noise(p, (60, 60, 110), seed, 2)

    def look(s):
        p, n = s["p"], s["n"]; t = noise(p, (38, 38, 80), seed + 1) + 0.35 * n[:, 1] + 0.25 * n[:, 2] + 0.05 * rings(p) * 0.4; tint = 0.5 + 0.5 * np.cos(6.283 * (t[:, None] * 1.3 + np.array([0.0, 0.36, 0.62]))); c = flat((0.90, 0.905, 0.90), len(p)) * (0.915 + 0.11 * tint)
        return shade(c, 0.93 + 0.1 * noise(p, 7, seed + 3)), 0.17 + 0.12 * noise(p, 16, seed + 4), np.full(len(p), 0.12), None

    def high(p): r = rings(p) / 3.1; return waves * 0.075 * np.minimum(1, 7 * np.abs(r - np.floor(r) - 0.5)) * step(0.42, 0.6, noise(p, 70, seed + 8, 2))
    return high, look


def pale(color=(0.88, 0.855, 0.80), rough=0.27, seed=80):
    """Pale metal, a little gold in it, brushed along the weapon."""
    def look(s):
        p = s["p"]; c = shade(flat(color, len(p)), 0.86 + 0.24 * noise(p, (12, 12, 60), seed)); return mix(c, (0.96, 0.94, 0.88), 0.6 * s["edge"]), rough + 0.16 * (noise(p, (1.2, 1.2, 40), seed + 1, 2) - 0.4), np.ones(len(p)), None
    return (lambda p: 0.018 * clouds(p, np.array([0.8, 0.8, 22.0]), seed + 2)), look


def fired(seed=100, wide=0.8, size=30, much=0.40, color=(0.050, 0.046, 0.046), hot=1.0):
    """Black iron, beaten by hand, with the fire it was made in still in its cracks."""
    def bend(p): return p + 7 * np.stack([noise(p, 13, seed + k, 3) - 0.5 for k in (1, 2, 3)], 1)

    def cracks(p): far, _ = cells(bend(p), size, seed); here = step(much + 0.14, much - 0.14, 1 - noise(p, 55, seed + 5, 2)); return far, here

    def look(s):
        p = s["p"]; far, here = cracks(p); w = wide * np.clip(3.2 * noise(p, 26, seed + 6, 3) - 0.75, 0.15, 3); core = step(w, w * 0.25, far) * here; halo = step(w * 5, 0, far) * here
        c = shade(flat(color, len(p)), 0.6 + 1.0 * noise(p, 11, seed + 7, 4)); c = mix(c, (0.46, 0.36, 0.26), step(0.35, 0.9, s["edge"]) * 0.75); c = mix(c, (0.16, 0.05, 0.02), halo * 0.7); heat = np.clip(core * hot, 0, 1); glow = flat((0.95, 0.24, 0.02), len(p)) * (heat[:, None]) + flat((0.05, 0.36, 0.10), len(p)) * (heat[:, None] ** 4) + flat((0.26, 0.045, 0.0), len(p)) * (halo[:, None] ** 2.2 * 0.55 * hot)
        return mix(c, (0.9, 0.4, 0.1), core), 0.40 + 0.3 * (noise(p, 8, seed + 8) - 0.35) - 0.12 * s["edge"], np.full(len(p), 0.85) * (1 - core), glow

    def high(p):
        far, here = cracks(p); beat, _ = cells(p, 8.5, seed + 30); return 0.35 * np.sqrt(np.clip(beat / 4, 0, 1)) + 0.22 * noise(p, 4, seed + 9, 3) - 1.1 * step(wide * 2.2, 0, far) * here
    return high, look


def bronze(seed=130):
    """Dark bronze bands, rubbed bright on their edges, black in their corners."""
    def look(s):
        p = s["p"]; v = noise(p, 10, seed, 4); c = mix(flat((0.30, 0.195, 0.10), len(p)), (0.13, 0.095, 0.07), 0.8 * step(0.2, 0.8, v)); c = mix(c, (0.80, 0.58, 0.32), step(0.2, 0.8, s["edge"]) * 0.85); return c, 0.42 + 0.25 * (v - 0.5) - 0.15 * s["edge"], np.full(len(p), 0.95), None
    return (lambda p: 0.2 * noise(p, 6, seed + 1, 4)), look


def leather(color=(0.115, 0.07, 0.045), wide=13.0, slant=0.6, seed=150):
    """A strap wound round it, one turn over the next."""
    def turn(p): t = (p[:, 1] + p[:, 2] * slant + p[:, 0] * 0.3) / wide; return t - np.floor(t)

    def look(s):
        p = s["p"]; t = turn(p); v = noise(p, 6, seed, 4); c = shade(flat(color, len(p)), (0.65 + 0.7 * v) * (0.45 + 0.55 * step(0, 0.16, t))); return mix(c, (0.34, 0.23, 0.15), 0.6 * step(0.82, 0.96, t) * v + 0.3 * s["edge"]), 0.62 + 0.25 * (v - 0.5), np.zeros(len(p)), None
    return (lambda p: 1.1 * step(0, 0.14, turn(p)) * (0.75 + 0.25 * turn(p)) + 0.18 * noise(p, 2.2, seed + 1, 3)), look


def lit(color, high=1.0, seed=170, dim=0.5):
    """Light behind it, brighter where it lies deep."""
    def look(s):
        p = s["p"]; v = noise(p, (5, 5, 30), seed); return shade(flat(color, len(p)), 0.25 + 0.1 * v), np.full(len(p), 0.25), np.zeros(len(p)), flat(color, len(p)) * (high * (dim + (1 - dim) * step(0.2, 0.8, s["hollow"] * 0.6 + v * 0.7)))[:, None]
    return (lambda p: 0.05 * noise(p, 5, seed, 2)), look


def wood(color=(0.27, 0.165, 0.09), seed=220):
    """Living wood, rubbed smooth by hands: its rings run the length of it, darker where it was a branch."""
    def rings(p): q = p + 9 * np.stack([noise(p, (60, 60, 160), seed + k, 2) - 0.5 for k in (1, 2, 3)], 1); return np.hypot(q[:, 0] * 1.4, q[:, 1] + 24) / 3.4 + 0.012 * q[:, 2]

    def look(s):
        p = s["p"]; r = rings(p); r = r - np.floor(r); fibre = noise(p, (0.9, 0.9, 26), seed + 5, 2); c = shade(flat(color, len(p)), (0.86 + 0.30 * step(0.0, 0.75, r) * step(1.0, 0.85, r)) * (0.72 + 0.5 * fibre)); c = mix(c, (0.60, 0.40, 0.21), 0.45 * s["edge"]); return c, 0.40 + 0.22 * (fibre - 0.4), np.zeros(len(p)), None
    return (lambda p: 0.05 * noise(p, (0.9, 0.9, 26), seed + 5, 2) + 0.05 * np.abs(rings(p) % 1 - 0.5)), look


def leaf(color=(0.115, 0.205, 0.075), seed=240, glow=(0.62, 0.95, 0.30), much=0.5):
    """Leaves grown close over it, each with its veins; a little of the forest's light runs in them."""
    def ribs(p): far, own = cells((p + 5 * np.stack([noise(p, 24, seed + k, 2) - 0.5 for k in (7, 8, 9)], 1)) * np.array([1.0, 1.0, 0.30]), 15.0, seed); t = (p[:, 2] * 0.55 + np.abs(p[:, 1] * 0.9) + own * 40) / 3.4; return far, own, np.abs(t - np.floor(t) - 0.5) * 2

    def look(s):
        p = s["p"]; far, own, t = ribs(p); vein = step(0.16, 0.02, t); rim = step(0.9, 0.1, far); c = shade(flat(color, len(p)), 0.70 + 0.5 * own + 0.45 * (noise(p, 7, seed + 4) - 0.5)); c = mix(c, (0.33, 0.33, 0.11), 0.45 * vein + 0.45 * step(0.55, 0.95, own)); c = mix(c, (0.06, 0.09, 0.035), rim * 0.55)
        here = step(0.52, 0.72, noise(p, 48, seed + 6, 2)); return c, 0.42 + 0.2 * (own - 0.5), np.zeros(len(p)), flat(glow, len(p)) * (much * here * (rim * 0.8 + vein * 0.25))[:, None]

    def high(p): far, own, t = ribs(p); return 0.8 * step(0, 2.6, far) + 0.6 * own - 0.14 * step(0.2, 0, t)
    return high, look


def bare(color=(0.56, 0.57, 0.58), rough=0.36, seed=260, wide=0.9):
    """Bare metal as it left the mill, no paint and no sign: the marks of the tool, plate after plate, and the grey of a very long time."""
    def look(s):
        p = s["p"]; _, own = cells(p * np.array([0.3, 1.0, 0.5]), 46.0, seed); v = noise(p, (18, 18, 40), seed + 1, 4); c = shade(flat(color, len(p)), 0.70 + 0.24 * own + 0.34 * (v - 0.35)); c = mix(c, (0.30, 0.285, 0.265), 0.55 * step(0.55, 0.75, noise(p, 24, seed + 2, 4))); c = mix(c, (0.78, 0.78, 0.77), 0.75 * s["edge"] + 0.35 * scratches(p, seed)); return c, rough + 0.20 * (noise(p, 14, seed + 3, 4) - 0.4) + 0.12 * (own - 0.5) - 0.1 * s["edge"], np.ones(len(p)), None

    def high(p): t = p[:, 2] / wide; far, own = cells(p * np.array([0.3, 1.0, 0.5]), 46.0, seed); return 0.018 * np.abs(t - np.floor(t) - 0.5) * 2 - 0.03 * scratches(p, seed) + 0.10 * noise(p, 6, seed + 4, 3) - 0.28 * step(0.8, 0.2, far)
    return high, look


def brass(color=(0.66, 0.47, 0.20), seed=280, green=0.6):
    """Brass that has been through many hands: bright where they held it, brown and green where they didn't."""
    def look(s):
        p = s["p"]; v = noise(p, 16, seed, 4); old = np.clip(step(0.42, 0.68, v) + 0.7 * s["hollow"] - 0.8 * s["edge"], 0, 1); c = shade(flat(color, len(p)), 0.8 + 0.35 * noise(p, (3, 3, 30), seed + 1)); c = mix(c, (0.23, 0.145, 0.07), old * 0.8); rust = np.clip(green * step(0.56, 0.72, noise(p, 9, seed + 2, 4) + 0.18 * s["hollow"]) * (1 - s["edge"]), 0, 1); c = mix(c, (0.20, 0.40, 0.34), rust * 0.75); c = mix(c, (0.90, 0.72, 0.40), 0.8 * s["edge"])
        return c, 0.28 + 0.30 * old + 0.3 * rust - 0.06 * s["edge"], 1 - 0.75 * rust, None
    return (lambda p: 0.10 * noise(p, 7, seed + 3, 4) + 0.012 * clouds(p, np.array([0.7, 0.7, 16.0]), seed) - 0.03 * scratches(p, seed)), look


def enamel(color, seed=300, gold=(0.72, 0.52, 0.22)):
    """Coloured enamel laid between thin wires of gold."""
    def wire(p): far, own = cells(p + 5 * np.stack([noise(p, 20, seed + k, 2) - 0.5 for k in (1, 2, 3)], 1), 12.0, seed + 4); return step(0.75, 0.35, far), own

    def look(s): p = s["p"]; w, own = wire(p); c = shade(flat(color, len(p)), 0.65 + 0.7 * own + 0.25 * (noise(p, 3, seed) - 0.5)); return mix(c, gold, w), mix(np.full(len(p), 0.16, np.float32), 0.3, w), w, None
    return (lambda p: 0.22 * wire(p)[0]), look


def deep_glass(color=(0.012, 0.035, 0.075), light=(0.10, 0.62, 1.0), seed=320, much=1.0):
    """Dark glass with light far inside it, like what lives in deep water."""
    def drift(p): q = p + 16 * np.stack([noise(p, 34, seed + k, 3) - 0.5 for k in (1, 2, 3)], 1); return np.abs(noise(q, (26, 26, 70), seed + 5, 4) - 0.5) * 2

    def look(s):
        p, n = s["p"], s["n"]; d = drift(p); thread = step(0.075, 0.0, d); mist = step(0.42, 0.0, d); star = step(0.6, 0.15, dots(p, 9.0, seed + 11)); glow = flat(light, len(p)) * (much * (0.75 * thread + 0.16 * mist ** 2))[:, None] + flat((0.65, 0.95, 1.0), len(p)) * (much * 0.9 * star * step(0.35, 0.6, noise(p, 40, seed + 12)))[:, None]
        return mix(flat(color, len(p)), (0.03, 0.12, 0.20), mist * 0.6), 0.17 + 0.05 * noise(p, 12, seed + 7), np.full(len(p), 0.1), glow
    return (lambda p: 0.10 * noise(p, 22, seed + 8, 2)), look


@numba.njit(parallel=True, cache=True)
def dots(p, size, seed):
    """How far it is to the nearest of many points strewn through it, in millimetres."""
    out = np.empty(len(p), np.float32)
    for i in numba.prange(len(p)):
        a, b, c = p[i, 0] / size, p[i, 1] / size, p[i, 2] / size; x, y, z = int(np.floor(a)), int(np.floor(b)), int(np.floor(c)); f = 9.0
        for q in range(x - 1, x + 2):
            for r in range(y - 1, y + 2):
                for s in range(z - 1, z + 2): f = min(f, (q + luck(q, r, s, seed) - a) ** 2 + (r + luck(q, r, s, seed + 1) - b) ** 2 + (s + luck(q, r, s, seed + 2) - c) ** 2)
        out[i] = np.sqrt(f) * size
    return out


def lacquer(color, seed=340, worn=0.7):
    """Many coats of lacquer, polished: deep, with the black under it where it is rubbed through."""
    def look(s): p = s["p"]; gone = step(0.62, 0.74, s["edge"] * 0.8 * worn + 0.7 * (noise(p, 4, seed, 5) - 0.5) + 0.5 * (noise(p, 60, seed + 1, 2) - 0.5)); c = shade(flat(color, len(p)), 0.85 + 0.3 * noise(p, 40, seed + 2)); return mix(c, (0.36, 0.35, 0.34), gone), 0.21 + 0.09 * noise(p, 9, seed + 3) + 0.2 * gone, gone * 0.9, None
    return (lambda p: 0.04 * noise(p, 14, seed + 4, 2) - 0.03 * scratches(p, seed)), look


def glass(color=(0.03, 0.07, 0.10)):
    def look(s): n = s["n"]; t = step(-0.6, 0.9, n[:, 1] + 0.4 * n[:, 0]); return mix(flat(color, len(n)), (0.10, 0.28, 0.33), t * 0.7), np.full(len(n), 0.06), np.full(len(n), 0.3), None
    return (lambda p: np.zeros(len(p), np.float32)), look


def dressed(R, q, p, n, bulge, open_):
    """Every spot of one rifle: its colour, how rough and how much metal, what shines, and how high it stands (a function, for the way it faces)."""
    q = q.astype(np.float64); p = p.astype(np.float64); S = R["scale"]; side = np.abs(q[:, 2]); s = dict(p=p, q=q, n=n, edge=step(0.35, 1.5, bulge), hollow=np.clip(step(0.25, 1.4, -bulge) * 0.6 + step(0.62, 0.15, open_) * 0.7, 0, 1), open=open_)
    which = np.zeros(len(q), np.int16); lines = []
    for k, (name, shape, *more) in enumerate(R["parts"]):
        more = more[0] if more else {}; d = edge(q[:, :2], np.asarray(shape, np.float64), True); hit = (d < 0) & (side >= more.get("from_", 0)) & (side <= more.get("to", 9)); hit &= (n[:, 2] * more["faces"] > 0.55) if "faces" in more else True; hit &= (open_ < more["deep"]) if "deep" in more else True; which[hit] = k + 1
        if more.get("seam", True) and "deep" not in more: lines.append((np.asarray(shape, np.float64), True, more.get("seam_wide", 0.7), 0.7, more.get("from_", 0)))
    for shape, wide, deep in R.get("cuts", []): lines.append((np.asarray(shape, np.float64), False, wide, deep, 0))
    made = [R["base"]] + [R["made"][name] for name, *_ in R["parts"]]; colour, rough, metal, glow = np.zeros((len(q), 3), np.float32), np.zeros(len(q), np.float32), np.zeros(len(q), np.float32), np.zeros((len(q), 3), np.float32); mine = [(np.nonzero(which == k)[0], of) for k, of in enumerate(made)]
    for ids, (_, look) in mine:
        if not len(ids): continue
        c, r, m, g = look({key: v[ids] for key, v in s.items()}); colour[ids], rough[ids], metal[ids] = c, r, m
        if g is not None: glow[ids] = g

    def cut(at):
        """The seams between its parts and the lines cut into it, and its screws."""
        qq = np.stack([at[:, 2] / S + R["hold"][0], at[:, 1] / S + R["hold"][1]], 1); h = np.zeros(len(at), np.float32)
        for line, shut, wide, deep, least in lines: d = np.abs(edge(qq, line, shut)) * S; h = np.minimum(h, -deep * step(wide, wide * 0.35, d) * (np.abs(at[:, 0]) / (S * R["thin"]) >= least * 0.9))
        for x, y, r in R.get("screws", []):
            d = np.hypot(qq[:, 0] - x, qq[:, 1] - y) * S; slot = np.maximum.reduce([np.abs((qq[:, 0] - x) * np.cos(a) + (qq[:, 1] - y) * np.sin(a)) * S for a in (0.3, 1.347, 2.394)]); h = np.where(d < r * 1.25, np.where(d < r, np.where(slot < r * 0.42, -0.9, 0.25 * step(r, r * 0.8, d)), -0.5), h)
        return h

    def high(at):
        out = cut(at)
        for ids, (up, _) in mine:
            if len(ids): out[ids] += up(at[ids])
        return out

    h = cut(p); low = np.clip(-h / 0.7, 0, 1)
    # What gathers in corners and cuts, and the shade there.
    dirt = np.clip(0.85 * s["hollow"] * (0.6 + 0.8 * noise(p, 9, 300)) * R.get("dirt", 1) + low * 0.8, 0, 1) * (1 - np.clip(glow.max(1) * 1.5, 0, 1)); colour = mix(colour, R.get("grime", (0.05, 0.045, 0.04)), dirt * 0.8); rough = mix(rough, 0.8, dirt * 0.6); metal = metal * (1 - 0.6 * dirt); colour *= (0.55 + 0.45 * step(0.05, 0.75, open_))[:, None]
    return colour, rough, metal, glow, high


def bent(high, p, n, e=0.22):
    """Which way each spot faces once its heights are counted in."""
    p = p.astype(np.float64); g = np.stack([(high(p + d) - high(p - d)) / (2 * e) for d in np.eye(3) * e], 1); g = np.clip(g, -1.6, 1.6); g -= n * (g * n).sum(1, keepdims=True); out = n - g; return out / np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-9)
