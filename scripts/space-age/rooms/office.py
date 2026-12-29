"""Open Historia: where people work in the towers and for the government (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE)."""
from made import *

def chair(cx, cy, t, hue="#3a434a"):
    R = lambda x, y, z: (cx + x * math.cos(t) - y * math.sin(t), cy + x * math.sin(t) + y * math.cos(t), z); steel, m = stuff("metal", STEEL), stuff("cloth", hue)
    for k in range(5): a = k * 1.2566 + t; tube([(cx, cy, 0.10), (cx + 0.28 * math.cos(a), cy + 0.28 * math.sin(a), 0.07)], 0.015, steel); rod((cx + 0.29 * math.cos(a), cy + 0.29 * math.sin(a), 0.030), 0.030, 0.035, stuff("rubber", DARK), "x", 0.006)
    rod((cx, cy, 0.26), 0.025, 0.34, steel); pillow((cx, cy, 0.47), (0.50, 0.48, 0.09), m, turn=t, puff=0.40, seed=1, crease=0.004); o = pillow(R(0, -0.24, 0.80), (0.46, 0.08, 0.54), m, turn=t, tilt=0.10, puff=0.40, seed=2, crease=0.004); tube([R(0, -0.10, 0.42), R(0, -0.30, 0.45), R(0, -0.30, 0.78)], 0.017, steel)
    for s in (-1, 1): tube([R(s * 0.20, 0, 0.43), R(s * 0.29, 0, 0.50), R(s * 0.29, 0, 0.64)], 0.011, steel); box(R(s * 0.29, 0.01, 0.655), (0.05, 0.24, 0.028), stuff("rubber", DARK), 0.011, turn=t)

def room():
    rnd = random.Random(41); white, dark, steel, brass, wood = stuff("plate", WHITE), stuff("plate", DARK), stuff("metal", STEEL), stuff("metal", "#b08a4a"), stuff("cloth", "#8a5a34")
    # Carpet in squares, a strip of pale stone along the window; the left wall is cast like the house, the right one is panelled.
    box((W / 2, D / 2, -0.05), (W + 0.4, D + 0.4, 0.06), stuff("rubber", "#0f1113"), 0)
    for i in range(9):
        for j in range(11): box((W * (i + 0.5) / 9, D * (j + 0.5) / 11, -0.012), (W / 9 - 0.002, D / 11 - 0.002, 0.024), stuff("knit" if j else "cast", ("#3b4148", "#42494f", "#383d43")[(i * 5 + j * 3) % 3] if j else "#b9b3a8"), 0.002)
    for k in range(9): box((-0.06, D / 2, 0.19 + k * 0.378), (0.14 + 0.006 * (k % 3), D, 0.372), stuff("cast", "#a8917a"), 0.02)
    for j in range(6): box((W + 0.03, D * (j + 0.5) / 6, H / 2), (0.08, D / 6 - 0.008, H), wood if j in (2, 3) else white, 0.008)
    for x in (0.02, W - 0.02): box((x, D / 2, 0.05), (0.04, D, 0.10), stuff("rubber", DARK), 0.005)
    # A ceiling of slats with three long lights, and the pipes behind them.
    box((W / 2, D / 2, H + 0.02), (W, D, 0.06), stuff("rubber", "#15181b"), 0); tube([(0.5, 0, H - 0.09), (0.5, D, H - 0.09)], 0.05, steel); tube([(W - 0.45, 0, H - 0.08), (W - 0.45, D, H - 0.08)], 0.035, stuff("plate", ORANGE))
    for j in range(22): box((W / 2, D * (j + 0.5) / 22, H - 0.20), (W, 0.035, 0.11), stuff("cloth", "#9a7650"), 0.004)
    for x in (0.95, W / 2, W - 0.95): box((x, D / 2, H - 0.285), (0.09, D - 0.5, 0.045), dark, 0.006); box((x, D / 2, H - 0.310), (0.065, D - 0.56, 0.010), stuff("glow", "#ffe2bf", 7.0), 0.002)
    # The far wall is glass in a dark frame, and behind it the bright passage with a door across.
    y = D - 0.32
    for x in (0.03, 1.30, 2.55, 3.52, W - 0.03): box((x, y, 1.30), (0.05, 0.07, 2.60), dark, 0.005)
    for z in (0.04, 2.10, 2.60): box((W / 2, y, z), (W, 0.07, 0.05), dark, 0.005)
    box((W / 2, y, 2.98), (W, 0.10, 0.74), white, 0.004); box((3.03, y - 0.05, 1.06), (0.02, 0.05, 0.60), brass, 0.006); box((3.46, y - 0.01, 1.05), (0.07, 0.05, 2.0), dark, 0.005); box((2.61, y - 0.01, 1.05), (0.07, 0.05, 2.0), dark, 0.005)
    for x, w in ((0.665, 1.22), (1.925, 1.20), (4.00, 0.92)): box((x, y - 0.002, 1.05), (w, 0.006, 0.20), stuff("cloth", "#c9d2d6"), 0); box((x, y - 0.004, 1.17), (w, 0.007, 0.012), stuff("plate", ORANGE), 0)
    for k in range(9): box((W / 2, D + 0.02, 0.19 + k * 0.378), (W, 0.05, 0.372), stuff("cast", "#c9bba6"), 0.012)
    box((3.03, D - 0.02, 1.05), (0.92, 0.04, 2.08), stuff("plate", "#c4531f"), 0.02); box((1.20, D - 0.03, 1.70), (0.90, 0.03, 0.60), dark, 0.008); picture(screen(21), 1.20, 1.70, 0.86, 0.56, D - 0.047, 1.2); box((W / 2, D - 0.16, 2.55), (W, 0.10, 0.02), stuff("glow", "#fff0dc", 9.0), 0.002)
    # Down the left wall two places to work, back to back with a low screen between, each with its lamp and its own things.
    for n, cy in enumerate((1.72, 3.62)):
        box((0.50, cy, 0.735), (0.84, 1.62, 0.036), white, 0.012); box((0.50, cy, 0.712), (0.78, 1.56, 0.018), dark, 0.004)
        for a in (-1, 1): box((0.50, cy + a * 0.76, 0.36), (0.70, 0.035, 0.70), dark, 0.006)
        box((0.22, cy - 0.52, 0.40), (0.38, 0.42, 0.56), stuff("plate", "#c9cbc8"), 0.01); box((0.414, cy - 0.52, 0.52), (0.012, 0.22, 0.014), stuff("plate", ORANGE), 0.002)
        for a, seed in ((-0.36, 30 + n), (0.36, 34 + n)):
            im = screen(seed); t = 1.5708 - a * 0.5; o = box((0.17 + abs(a) * 0.10, cy + a, 1.13), (0.66, 0.030, 0.40), dark, 0.010, turn=t); p = picture(im, 0, 0, 0.63, 0.37, 0, 1.7); p.location = (0.17 + abs(a) * 0.10 + 0.019 * math.sin(t), cy + a - 0.019 * math.cos(t), 1.13); p.rotation_euler = (0, 0, t); rod((0.15 + abs(a) * 0.10, cy + a, 0.86), 0.016, 0.22, steel); box((0.17 + abs(a) * 0.10, cy + a, 0.760), (0.16, 0.22, 0.012), steel, 0.004)
        lamp((0.32, cy, 1.13), (0.4, 1.3), "#8fd0ff", 2.0, (0, -math.pi / 2, 0)); box((0.62, cy, 0.763), (0.14, 0.42, 0.016), stuff("plate", "#cfd2d0"), 0.006)
        for i in range(4):
            for j in range(12): box((0.575 + i * 0.030, cy - 0.17 + j * 0.031, 0.775), (0.025, 0.026, 0.008), stuff("plate", ORANGE if (i, j) == (0, 11) else WHITE), 0.003)
        pillow((0.62, cy + 0.32, 0.770), (0.11, 0.065, 0.033), dark, puff=0.85, crease=0); rod((0.40, cy - 0.66, 0.80), 0.040, 0.092, stuff("gloss", ("#d9551c", "#e2dfd6")[n]), edge=0.008); chair(1.22, cy + (0.10 if n else -0.12), 1.95 if n else 1.2)
        for k in range(6): box((0.62 + 0.03 * rnd.random(), cy + 0.60 + 0.02 * rnd.random(), 0.757 + k * 0.004), (0.21, 0.29, 0.003), stuff("cloth", "#e8e3d6" if k % 3 else "#c4531f"), 0, turn=0.4 * (rnd.random() - 0.5))
    box((0.50, 2.67, 0.98), (0.80, 0.045, 0.52), stuff("cloth", "#8fa09c"), 0.012); rod((0.20, 0.99, 0.84), 0.075, 0.16, stuff("cast", "#c06a3c"), edge=0.01, r2=0.09); plant((0.20, 0.99, 0.91), 0.42, 4, 16, 0.022, 0.9)
    # Over them a long shelf with folders, and a map of the world they are on, pressed out of one sheet.
    box((0.14, 2.60, 1.62), (0.24, 3.40, 0.028), wood, 0.005); box((0.25, 2.60, 1.602), (0.012, 3.30, 0.010), stuff("glow", "#ffd9ae", 5.0), 0.001)
    for k, y in enumerate((1.00, 2.22, 3.30)): books(0.14, y, 1.634, 0.78, 60 + k, (0.24, 0.30), 0.20, 0.04)
    rod((0.14, 1.96, 1.72), 0.05, 0.17, stuff("gloss", "#8fa09c"), edge=0.012, r2=0.03); rod((0.14, 4.18, 1.70), 0.075, 0.13, stuff("cast", "#d8cdb8"), edge=0.01, r2=0.09); plant((0.14, 4.18, 1.76), 0.30, 9, 14, 0.016, 1.3)
    # On the right a round table where they talk things over: a small model of a dome on it, cups, papers.
    cx, cy = 3.28, 2.35; rod((cx, cy, 0.73), 0.62, 0.036, wood, edge=0.012); rod((cx, cy, 0.705), 0.57, 0.018, dark, edge=0.004); rod((cx, cy, 0.36), 0.045, 0.68, steel); rod((cx, cy, 0.015), 0.32, 0.024, dark, edge=0.008)
    for k, a in enumerate((0.5, 2.35, 3.9, 5.3)): chair(cx + 0.92 * math.cos(a), cy + 0.92 * math.sin(a), a + 1.5708 + (0.3 if k == 1 else 0), "#a34a22")
    rod((cx, cy, 0.755), 0.24, 0.014, stuff("cast", "#a8714c"), edge=0.003)
    for i in range(1, 5):
        a = i / 5 * 1.5708; tube([(cx + 0.20 * math.cos(a) * math.cos(b), cy + 0.20 * math.cos(a) * math.sin(b), 0.762 + 0.17 * math.sin(a)) for b in [j * 0.3927 for j in range(17)]], 0.0022, steel)
    for j in range(12): b = j * 0.5236; tube([(cx + 0.20 * math.cos(a) * math.cos(b), cy + 0.20 * math.cos(a) * math.sin(b), 0.762 + 0.17 * math.sin(a)) for a in [q * 0.2618 for q in range(7)]], 0.0022, steel)
    for k in range(9): a, r = k * 2.4, 0.04 + 0.014 * k; h = 0.03 + 0.05 * rnd.random(); box((cx + r * math.cos(a), cy + r * math.sin(a), 0.762 + h / 2), (0.035, 0.030, h), white, 0.002, turn=a)
    for a, hue in ((1.2, "#e2dfd6"), (3.2, "#d9551c"), (4.7, "#e2dfd6")): rod((cx + 0.45 * math.cos(a), cy + 0.45 * math.sin(a), 0.793), 0.038, 0.088, stuff("gloss", hue), edge=0.008)
    for k in range(4): a = 0.4 + 1.5 * k; box((cx + 0.40 * math.cos(a), cy + 0.40 * math.sin(a), 0.7505 + 0.002 * k), (0.21, 0.29, 0.003), stuff("cloth", "#e8e3d6"), 0, turn=a + 0.4)
    rod((cx, cy, H - 0.75), 0.30, 0.05, dark, edge=0.01); rod((cx, cy, H - 0.777), 0.28, 0.006, stuff("glow", "#ffe2bf", 7.0)); tube([(cx, cy, H - 0.72), (cx, cy, H - 0.1)], 0.005, dark); lamp((cx, cy, H - 0.80), (0.4, 0.4), "#ffe2bf", 24)
    # On the right wall a wide picture of the land from above, under its own light; low cupboards below; a tall plant by the glass.
    x = W - 0.02; box((x, 2.35, 1.72), (0.04, 1.90, 1.00), dark, 0.008); me = bpy.data.meshes.new("land"); V, F, n, m_ = [], [], 130, 70
    for i in range(n + 1):
        for j in range(m_ + 1): u, v = i / n, j / m_; h = noise.fractal(Vector((u * 4.1, v * 2.2, 9)), 0.8, 2.1, 7) * 0.35 + 0.30; c = min([1.0] + [math.hypot((u - a) * 1.9, v - b) / r for a, b, r in ((0.3, 0.4, 0.16), (0.62, 0.62, 0.10), (0.78, 0.30, 0.13))]); h += -0.35 * (1 - c ** 2) if c < 1 else 0; V.append((x - 0.030 - 0.11 * max(0, h), 1.42 + u * 1.86, 1.24 + v * 0.96))
    for i in range(n):
        for j in range(m_): p = i * (m_ + 1) + j; F.append((p, p + 1, p + m_ + 2, p + m_ + 1))
    me.from_pydata(V, [], F); me.update(); put("land", me, stuff("cast", "#b8744a"), True)
    for y, z in ((1.98, 1.60), (2.60, 1.86), (2.94, 1.52)): rod((x - 0.075, y, z), 0.015, 0.02, stuff("glow", "#66b8ff", 6.0), "x", 0.004)
    box((x - 0.06, 2.35, 2.32), (0.05, 1.50, 0.03), dark, 0.006); box((x - 0.07, 2.35, 2.302), (0.03, 1.44, 0.008), stuff("glow", "#ffe2bf", 9.0), 0.001)
    box((W - 0.23, 4.20, 0.42), (0.42, 1.50, 0.78), white, 0.012); box((W - 0.23, 4.20, 0.822), (0.45, 1.54, 0.026), wood, 0.006)
    for k in range(3): box((W - 0.446, 3.70 + k * 0.50, 0.42), (0.016, 0.485, 0.72), stuff("plate", "#cfd1ce"), 0.005); box((W - 0.457, 3.70 + k * 0.50, 0.70), (0.010, 0.20, 0.012), stuff("plate", ORANGE), 0.002)
    box((W - 0.22, 4.62, 0.97), (0.26, 0.30, 0.27), dark, 0.02); rod((W - 0.24, 4.62, 0.90), 0.045, 0.09, stuff("gloss", "#2a1408"), edge=0.006); box((W - 0.356, 4.62, 1.05), (0.006, 0.12, 0.03), stuff("glow", BLUE, 2.0), 0)
    for k in range(5): rod((W - 0.20 + 0.05 * (k % 2), 4.10 + k * 0.075, 0.875), 0.032, 0.08, stuff("gloss", "#e2dfd6"), edge=0.006)
    rod((W - 0.40, 0.62, 0.24), 0.19, 0.48, stuff("cast", "#d5cfc0"), edge=0.03, r2=0.24); rod((W - 0.40, 0.62, 0.465), 0.215, 0.02, stuff("cast", "#2c2019")); plant((W - 0.40, 0.62, 0.47), 1.25, 8, 30, 0.055, 0.75)
