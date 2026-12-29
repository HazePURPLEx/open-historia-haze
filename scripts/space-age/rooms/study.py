"""Open Historia: where they work at home (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE)."""
from shell import *

def room():
    rnd = random.Random(31); shell(floor="#43474a", back="#9c8672"); door(2.42)
    white, dark, steel, brass, wood = stuff("plate", WHITE), stuff("plate", DARK), stuff("metal", STEEL), stuff("metal", "#b08a4a"), stuff("cloth", "#7a4e2c")
    # The desk before the far wall, its screens to the window: one wide, one upright, and what lies about when somebody works.
    box((0.98, 4.62, 0.735), (1.72, 0.80, 0.04), wood, 0.012); box((0.98, 4.62, 0.708), (1.64, 0.74, 0.02), dark, 0.004); box((0.30, 4.66, 0.36), (0.36, 0.66, 0.70), white, 0.012)
    for z in (0.17, 0.40, 0.61): box((0.30, 4.322, z), (0.33, 0.016, 0.20), white, 0.005); box((0.30, 4.310, z + 0.07), (0.20, 0.012, 0.012), stuff("plate", ORANGE), 0.003)
    for y in (4.30, 4.94): tube([(1.72, y, 0.01), (1.76, y, 0.70)], 0.018, steel)
    for x, z, w, h, seed in ((0.90, 1.16, 0.96, 0.52, 4), (1.62, 1.17, 0.36, 0.58, 9)): box((x, 4.93, z), (w + 0.03, 0.035, h + 0.03), dark, 0.010); picture(screen(seed), x, z, w, h, 4.910, 1.6); rod((x, 4.95, 0.84), 0.018, 0.20, steel); box((x, 4.92, 0.762), (0.24, 0.16, 0.012), steel, 0.004)
    lamp((0.90, 4.88, 1.16), (0.9, 0.5), "#8fd0ff", 3.0, (-math.pi / 2, 0, 0))
    box((0.92, 4.44, 0.765), (0.44, 0.14, 0.016), stuff("plate", "#cfd2d0"), 0.006)
    for i in range(13):
        for j in range(4): box((0.735 + i * 0.031, 4.395 + j * 0.030, 0.777), (0.026, 0.025, 0.008), stuff("plate", ORANGE if (i, j) == (12, 0) else WHITE), 0.003)
    pillow((1.24, 4.42, 0.772), (0.065, 0.11, 0.035), dark, puff=0.85, crease=0); rod((0.50, 4.48, 0.80), 0.042, 0.095, stuff("gloss", "#d9551c"), edge=0.008); rod((0.50, 4.48, 0.8485), 0.036, 0.003, stuff("gloss", "#2a1408"), edge=0.001)
    for k in range(5): box((1.46 + 0.02 * rnd.random(), 4.46 + 0.02 * rnd.random(), 0.758 + k * 0.004), (0.21, 0.30, 0.0025), stuff("cloth", "#e8e3d6"), 0, turn=0.25 * (rnd.random() - 0.4))
    tube([(1.40, 4.40, 0.783), (1.52, 4.50, 0.783)], 0.005, stuff("plate", ORANGE))
    rod((0.24, 4.86, 0.768), 0.09, 0.025, dark, edge=0.006); tube([(0.24, 4.86, 0.78), (0.20, 4.88, 1.12)], 0.009, brass); tube([(0.20, 4.88, 1.12), (0.42, 4.66, 1.32)], 0.009, brass); rod((0.44, 4.64, 1.29), 0.075, 0.12, stuff("plate", "#c4531f"), edge=0.008, r2=0.035); rod((0.44, 4.64, 1.232), 0.062, 0.005, stuff("glow", "#ffbe7c", 14.0)); lamp((0.44, 4.64, 1.22), (0.1, 0.1), "#ffbe7c", 6)
    # The chair, turned away a little as if somebody had just got up.
    t, cx, cy = 0.55, 1.12, 3.72; R = lambda x, y: (cx + x * math.cos(t) - y * math.sin(t), cy + x * math.sin(t) + y * math.cos(t))
    for k in range(5): a = k * 1.2566 + 0.3; tube([(cx, cy, 0.10), (cx + 0.29 * math.cos(a), cy + 0.29 * math.sin(a), 0.07)], 0.016, steel); rod((cx + 0.30 * math.cos(a), cy + 0.30 * math.sin(a), 0.032), 0.032, 0.04, stuff("rubber", DARK), "x", 0.006)
    rod((cx, cy, 0.26), 0.026, 0.34, steel); pillow((cx, cy, 0.47), (0.52, 0.50, 0.12), stuff("cloth", "#3a434a"), turn=t, puff=0.45, seed=1, crease=0.006); x, y = R(0, -0.25); pillow((x, y, 0.86), (0.48, 0.11, 0.62), stuff("cloth", "#3a434a"), turn=t, tilt=0.12, puff=0.45, seed=2, crease=0.006); tube([R(0, -0.18) + (0.40,), R(0, -0.31) + (0.45,), R(0, -0.32) + (0.80,)], 0.018, steel)
    for s in (-1, 1): tube([R(s * 0.24, 0) + (0.42,), R(s * 0.30, 0) + (0.50,), R(s * 0.30, 0) + (0.66,)], 0.012, steel); x, y = R(s * 0.30, 0.02); box((x, y, 0.675), (0.055, 0.26, 0.03), stuff("rubber", DARK), 0.012, turn=t)
    # Books from the floor to the slant of the wall, all down the left side, with things between them.
    for y in (0.72, 1.62, 2.52, 3.42): box((0.15, y, 1.16), (0.27, 0.03, 2.30), wood, 0.004)
    box((0.03, 2.07, 1.16), (0.02, 2.70, 2.28), stuff("cloth", "#5e3a20"), 0)
    for n, z in enumerate((0.09, 0.47, 0.83, 1.19, 1.55, 1.91, 2.30)):
        box((0.15, 2.07, z), (0.27, 2.72, 0.024), wood, 0.003)
        if n == 6: continue
        box((0.262, 2.07, z + (0.335 if n else 0.355)), (0.012, 2.66, 0.008), stuff("glow", "#ffc48a", 2.4), 0.001)
        for k in range(3):
            y = 0.76 + k * 0.90
            if (n, k) in ((3, 1), (1, 2), (4, 0)):
                books(0.14, y, z + 0.012, 0.36, n * 7 + k, (0.19, 0.27))
                if n == 3: rod((0.15, y + 0.60, z + 0.03), 0.055, 0.03, brass, edge=0.006); pillow((0.15, y + 0.60, z + 0.165), (0.20, 0.20, 0.20), stuff("cast", "#a8502c"), puff=1.0, seed=4, crease=0.004); tube([(0.15, y + 0.60 + 0.115 * math.cos(a), z + 0.165 + 0.115 * math.sin(a)) for a in [-1.5 + j * 0.3 for j in range(11)]], 0.005, brass)
                elif n == 1: box((0.15, y + 0.60, z + 0.12), (0.22, 0.34, 0.20), stuff("knit", "#b8a888"), 0.02)
                else: rod((0.15, y + 0.55, z + 0.075), 0.05, 0.12, stuff("gloss", "#c4531f"), edge=0.01, r2=0.065); plant((0.15, y + 0.55, z + 0.13), 0.20, 7, 14, 0.012, 1.2)
            else: books(0.14, y, z + 0.012, 0.83, n * 7 + k, (0.19, 0.29))
    # On the right the map of a coast in relief, a long low chest, and a deep chair to read in.
    frame(2.25, 1.62, 1.62, 0.98, 0.04, W - 0.02, 0.05, 0.028, dark, wall="right")
    me = bpy.data.meshes.new("land"); V, F, n, m_ = [], [], 110, 70
    for i in range(n + 1):
        for j in range(m_ + 1): u, v = i / n, j / m_; q = Vector((u * 3.3, v * 2.1, 4)); h = max(0.0, noise.fractal(q, 0.9, 2.1, 7) * 0.5 + 0.18 * math.sin(u * 3 + v * 2) + 0.02); V.append((W - 0.025 - 0.055 * h, 1.47 + u * 1.56, 1.16 + v * 0.92))
    for i in range(n):
        for j in range(m_): p = i * (m_ + 1) + j; F.append((p, p + 1, p + m_ + 2, p + m_ + 1))
    me.from_pydata(V, [], F); me.update(); put("land", me, stuff("cast", "#b07a52"), True); box((W - 0.027, 2.25, 1.62), (0.006, 1.56, 0.92), stuff("plate", "#4f93a8"), 0)
    for k, (y, z) in enumerate(((1.92, 1.50), (2.42, 1.78), (2.80, 1.42))): rod((W - 0.075, y, z), 0.016, 0.02, stuff("glow", "#ff7a2e", 6.0), "x", 0.004)
    box((W - 0.05, 2.25, 2.20), (0.05, 1.30, 0.03), dark, 0.006); box((W - 0.058, 2.25, 2.182), (0.03, 1.24, 0.008), stuff("glow", "#ffcf9a", 9.0), 0.001)
    box((W - 0.22, 2.60, 0.27), (0.40, 1.50, 0.40), white, 0.014); box((W - 0.22, 2.60, 0.482), (0.42, 1.54, 0.024), wood, 0.005); box((W - 0.22, 2.60, 0.035), (0.34, 1.40, 0.07), stuff("rubber", DARK), 0.004)
    for k in range(3): box((W - 0.427, 2.10 + k * 0.50, 0.27), (0.016, 0.485, 0.36), white, 0.005); box((W - 0.438, 2.10 + k * 0.50, 0.41), (0.010, 0.22, 0.012), stuff("plate", ORANGE), 0.002)
    # (A rocket of their own making on the chest, and rolled plans in a tub.)
    x, y = W - 0.22, 2.16; rod((x, y, 0.70), 0.042, 0.30, white, edge=0.006); rod((x, y, 0.91), 0.042, 0.12, stuff("plate", ORANGE), edge=0.004, r2=0.004); rod((x, y, 0.53), 0.026, 0.05, steel, edge=0.004, r2=0.018)
    for k in range(4): a = k * 1.5708 + 0.5; box((x + 0.055 * math.cos(a), y + 0.055 * math.sin(a), 0.565), (0.05, 0.006, 0.09), stuff("plate", ORANGE), 0.002, turn=a)
    rod((x, y, 0.50), 0.07, 0.012, dark, edge=0.003); books(x, 2.72, 0.494, 0.42, 77, (0.18, 0.25), 0.18, 0.02); rod((x, 2.50, 0.555), 0.05, 0.12, stuff("gloss", "#8fa09c"), edge=0.01)
    rod((W - 0.24, 3.66, 0.22), 0.13, 0.42, stuff("knit", "#8a7560"), edge=0.02, r2=0.15)
    for k in range(6): a = k * 1.05; tube([(W - 0.24 + 0.05 * math.cos(a), 3.66 + 0.05 * math.sin(a), 0.10), (W - 0.26 + 0.11 * math.cos(a), 3.66 + 0.11 * math.sin(a), 0.74 + 0.10 * rnd.random())], 0.020, stuff("cloth", "#e8e3d6" if k % 3 else "#a9c9d2"))
    t, cx, cy = 2.35, 2.42, 1.10; R = lambda x, y: (cx + x * math.cos(t) - y * math.sin(t), cy + x * math.sin(t) + y * math.cos(t)); pillow((cx, cy, 0.34), (0.66, 0.66, 0.24), stuff("cloth", "#a34a22"), turn=t, puff=0.4, seed=11, crease=0.010); x, y = R(0, -0.32); pillow((x, y, 0.66), (0.70, 0.20, 0.70), stuff("cloth", "#a34a22"), turn=t, tilt=0.22, puff=0.45, seed=12, crease=0.010)
    for s in (-1, 1): x, y = R(s * 0.36, -0.02); pillow((x, y, 0.47), (0.15, 0.62, 0.24), stuff("cloth", "#a34a22"), turn=t, puff=0.45, seed=13 + s, crease=0.008)
    for a in (0.785, 2.356, 3.927, 5.498): tube([(cx + 0.26 * math.cos(a + t), cy + 0.26 * math.sin(a + t), 0.24), (cx + 0.32 * math.cos(a + t), cy + 0.32 * math.sin(a + t), 0.01)], 0.014, wood)
    # A dark rug, a lamp on a tall foot, and a ship that hangs from the ceiling.
    box((1.45, 2.42, 0.012), (1.50, 1.90, 0.024), stuff("knit", "#2e3f4e"), 0.010); [box((1.45, 1.62 + k * 0.40, 0.0255), (1.50, 0.035, 0.004), stuff("knit", "#c9bda6"), 0.001) for k in range(5)]
    x, y, z = 1.40, 2.55, 2.52
    for s in (-1, 1): tube([(x + s * 0.14, y, z + 0.05), (x + s * 0.14, y, H - 0.06)], 0.0015, steel)
    rod((x, y, z), 0.062, 0.56, white, "x", 0.01); rod((x - 0.33, y, z), 0.062, 0.12, stuff("plate", ORANGE), "x", 0.006, r2=0.02).rotation_euler = (0, -math.pi / 2, 0); rod((x + 0.31, y, z), 0.050, 0.07, steel, "x", 0.004)
    for k in range(3): rod((x - 0.12 + k * 0.14, y, z), 0.0645, 0.016, dark, "x", 0.002)
    for s in (-1, 1): box((x + 0.06, y + s * 0.21, z), (0.18, 0.32, 0.008), stuff("gloss", "#22405c"), 0.002); box((x + 0.06, y + s * 0.21, z), (0.19, 0.33, 0.005), steel, 0.001)
