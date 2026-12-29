"""Open Historia: where they meet, a floor's other room behind the glass of a tower and of the government (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE)."""
from made import *
from office import chair

def room():
    rnd = random.Random(57); white, dark, steel, brass, wood = stuff("plate", WHITE), stuff("plate", DARK), stuff("metal", STEEL), stuff("metal", "#b08a4a"), stuff("cloth", "#8a5a34")
    # Long boards along the room with a rug of thick wool on them; the left wall is planted, the right one is cast like the house.
    box((W / 2, D / 2, -0.05), (W + 0.4, D + 0.4, 0.06), stuff("rubber", "#0f1113"), 0)
    for i in range(18):
        y = -0.3 - 0.9 * rnd.random()
        while y < D: l = 1.5 + rnd.random(); box((W * (i + 0.5) / 18, y + l / 2, -0.012), (W / 18 - 0.003, l - 0.003, 0.024), stuff("cloth", ("#8b6642", "#7c5a39", "#967049", "#83603d")[rnd.randrange(4)]), 0.002); y += l
    box((W / 2, 2.55, 0.008), (2.95, 4.05, 0.016), stuff("knit", "#59646a"), 0.006); [box((W / 2 + s * 1.36, 2.55, 0.0175), (0.05, 4.02, 0.004), stuff("knit", "#c4531f"), 0) for s in (-1, 1)]
    for k in range(9): box((W + 0.06, D / 2, 0.19 + k * 0.378), (0.14 + 0.006 * (k % 3), D, 0.372), stuff("cast", "#a8917a"), 0.02)
    for x in (0.02, W - 0.02): box((x, D / 2, 0.05), (0.04, D, 0.10), stuff("rubber", DARK), 0.005)
    box((W / 2, D / 2, H + 0.02), (W, D, 0.06), stuff("rubber", "#15181b"), 0); tube([(0.5, 0, H - 0.09), (0.5, D, H - 0.09)], 0.05, steel); tube([(W - 0.45, 0, H - 0.08), (W - 0.45, D, H - 0.08)], 0.035, stuff("plate", ORANGE))
    for j in range(22): box((W / 2, D * (j + 0.5) / 22, H - 0.20), (W, 0.035, 0.11), stuff("cloth", "#9a7650"), 0.004)
    # The left wall: white plates, and in a dark frame a bed of moss and leaves as tall as a man, with its own light from above.
    for j in range(6): box((-0.03, D * (j + 0.5) / 6, H / 2), (0.08, D / 6 - 0.008, H), white if j not in (0, 5) else wood, 0.008)
    y0, y1, z0, z1 = 1.10, 4.40, 0.55, 2.75; box((0.05, (y0 + y1) / 2, (z0 + z1) / 2), (0.10, y1 - y0, z1 - z0), stuff("rubber", "#1c2017"), 0.004)
    for y in (y0, y1): box((0.09, y, (z0 + z1) / 2), (0.20, 0.04, z1 - z0 + 0.04), dark, 0.006)
    for z in (z0, z1): box((0.09, (y0 + y1) / 2, z), (0.20, y1 - y0 + 0.04, 0.04), dark, 0.006)
    box((0.20, (y0 + y1) / 2, z1 - 0.035), (0.03, y1 - y0 - 0.1, 0.012), stuff("glow", "#fff1d8", 9.0), 0.001); lamp((0.34, (y0 + y1) / 2, z1 - 0.02), (0.12, 3.0), "#fff1d8", 26, (0, 0.35, 0))
    for k in range(132): a, b = (k % 12 + 0.5 + 0.5 * (k // 12 % 2) - 0.25) / 12, (k // 12 + 0.5) / 11; bush((0.11, y0 + 0.08 + a * (y1 - y0 - 0.16), z0 + 0.06 + b * (z1 - z0 - 0.22)), 0.17 + 0.05 * rnd.random(), 100 + k, 56, 0.055 + 0.03 * rnd.random(), (("#3c7a2c", "#4d8f37", "#2c5f24", "#6a9a3c"), ("#28522a", "#356b38", "#20452a"), ("#7a9a3a", "#93ad4a", "#5d8030"))[int(noise.noise(Vector((a * 3.1, b * 2.2, 4))) * 2.4 + 1.5) % 3])
    # The far wall: boards of wood, and in them a wide screen with the world they look after and what is measured there.
    for i in range(9): box((W * (i + 0.5) / 9, D + 0.02, H / 2), (W / 9 - 0.008, 0.06, H), wood, 0.006)
    y = D - 0.05; box((W / 2, y, 1.72), (3.30, 0.08, 1.36), dark, 0.03); box((W / 2, y - 0.036, 1.72), (3.20, 0.012, 1.26), stuff("gloss", "#050709"), 0.01); picture(earth(), W / 2 - 0.90, 1.72, 1.38, 0.92, y - 0.046, 1.3); picture(screen(51), W / 2 + 0.66, 2.02, 1.70, 0.50, y - 0.046, 1.3); picture(screen(52), W / 2 + 0.22, 1.42, 0.80, 0.50, y - 0.046, 1.2); picture(screen(53), W / 2 + 1.10, 1.42, 0.80, 0.50, y - 0.046, 1.2)
    lamp((W / 2, y - 0.12, 1.72), (3.0, 1.1), "#9fd4ff", 9, (-math.pi / 2, 0, 0)); box((W / 2, y - 0.03, 2.52), (3.3, 0.03, 0.03), stuff("glow", "#ffe2bf", 8.0), 0.002); box((W / 2, D - 0.22, 0.42), (3.0, 0.40, 0.50), white, 0.012); box((W / 2, D - 0.22, 0.685), (3.06, 0.43, 0.028), dark, 0.006)
    for k in range(4): box((W / 2 - 1.125 + k * 0.75, D - 0.428, 0.42), (0.735, 0.016, 0.44), stuff("plate", "#cfd1ce"), 0.005); box((W / 2 - 1.125 + k * 0.75, D - 0.440, 0.60), (0.24, 0.010, 0.012), stuff("plate", ORANGE), 0.002)
    for x, h, seed in ((W / 2 - 1.36, 0.42, 71), (W / 2 + 1.36, 0.36, 72)): rod((x, D - 0.22, 0.77), 0.085, 0.15, stuff("cast", "#c06a3c"), edge=0.01, r2=0.10); plant((x, D - 0.22, 0.84), h, seed, 18, 0.024, 0.9)
    # The table: one thick slab of wood with round ends on two feet of steel, a strip of brass down its middle, and what lies on it.
    cx, cy, half, long = W / 2, 2.55, 0.56, 1.52
    box((cx, cy, 0.735), (2 * half, 2 * (long - half * 0.55), 0.05), wood, 0.014); [box((cx, cy + s * (long - half * 0.55 + 0.10), 0.735), (2 * half * 0.93, 0.24, 0.05), wood, 0.014) for s in (-1, 1)]; [box((cx, cy + s * (long - half * 0.55 + 0.27), 0.735), (2 * half * 0.76, 0.14, 0.05), wood, 0.014) for s in (-1, 1)]
    box((cx, cy, 0.7615), (0.09, 2.2, 0.004), brass, 0.001)
    for s in (-1, 1): box((cx, cy + s * 0.80, 0.36), (0.10, 0.34, 0.70), steel, 0.02); box((cx, cy + s * 0.80, 0.030), (0.62, 0.40, 0.028), dark, 0.01)
    for k in range(4):
        for s in (-1, 1): out = (k, s) == (1, 1); chair(cx + s * (half + (0.62 if out else 0.30)), cy - 1.05 + k * 0.70, (-s) * -1.5708 + (0.7 if out else 0.16 * (rnd.random() - 0.5) * 2), "#a34a22" if (k + (s > 0)) % 4 else "#3a434a")
    for k in range(4):
        for s in (-1, 1):
            x, y = cx + s * 0.36, cy - 1.05 + k * 0.70
            if (k, s) in ((0, -1), (2, 1), (3, -1)): box((x, y, 0.768), (0.20, 0.29, 0.010), dark, 0.004, turn=0.1 * s); box((x, y, 0.7735), (0.18, 0.27, 0.002), stuff("glow", "#7fb8d8", 0.9), 0, turn=0.1 * s)
            else: [box((x + 0.02 * rnd.random(), y, 0.7625 + 0.003 * n), (0.21, 0.29, 0.0025), stuff("cloth", "#e8e3d6"), 0, turn=0.25 * (rnd.random() - 0.5)) for n in range(3)]; tube([(x - 0.05, y - 0.04, 0.775), (x + 0.03, y + 0.09, 0.775)], 0.004, stuff("plate", ORANGE), 8)
            rod((x - s * 0.14, y + 0.17, 0.804), 0.036, 0.086, stuff("gloss", ("#e2dfd6", "#d9551c", "#e2dfd6", "#8fa09c")[(k * 2 + (s > 0)) % 4]), edge=0.008)
    for y, r in ((cy - 0.50, 0.13), (cy + 0.62, 0.11)): rod((cx, y, 0.785), r, 0.045, stuff("cast", "#d8cdb8"), edge=0.012, r2=r * 1.15); bush((cx, y, 0.83), r * 1.05, int(y * 10), 90, 0.035)
    rod((cx, cy + 0.08, 0.87), 0.050, 0.22, stuff("glass"), edge=0.01)
    # Three wide rings of light hang over it, one lower than the next.
    for y, z, r in ((cy - 0.95, H - 0.95, 0.36), (cy + 0.05, H - 0.80, 0.46), (cy + 1.05, H - 0.95, 0.36)):
        ring = lambda q, h: [(cx + q * math.cos(a), y + q * math.sin(a), h) for a in [n * 0.19635 for n in range(33)]]; tube(ring(r, z), 0.022, dark); tube(ring(r, z - 0.018), 0.012, stuff("glow", "#ffe0b8", 11.0)); [tube([(cx + r * math.cos(a), y + r * math.sin(a), z), (cx, y, H - 0.14)], 0.0025, steel, 6) for a in (0.5, 2.6, 4.7)]; lamp((cx, y, z - 0.05), (2 * r * 0.7, 2 * r * 0.7), "#ffe0b8", 26)
    # On the cast wall coats on brass hooks, a narrow shelf with cups, and a round clock with three hands.
    for k in range(6): rod((W - 0.05, 0.80 + k * 0.17, 1.72), 0.012, 0.08, brass, "x", 0.003); rod((W - 0.095, 0.80 + k * 0.17, 1.72), 0.022, 0.012, brass, "x", 0.003)
    box((W - 0.02, 1.225, 1.72), (0.02, 1.08, 0.09), wood, 0.004)
    for k, hue in ((1, "#c4531f"), (4, "#59646a")): drape("coat", stuff("cloth", hue), 26, 40, lambda u, v, k=k: (W - 0.13 - 0.07 * math.sin(math.pi * u) * (0.5 + v), 0.80 + k * 0.17 + (u - 0.5) * (0.16 + 0.34 * v ** 0.6), 1.73 - 0.98 * v), 0.03, k, 0.012)
    rod((W - 0.035, 3.10, 1.95), 0.24, 0.05, dark, "x", 0.01); rod((W - 0.063, 3.10, 1.95), 0.215, 0.006, stuff("gloss", "#e8e3d6"), "x", 0.002)
    for n in range(12): a = n * 0.5236; box((W - 0.068, 3.10 + 0.185 * math.sin(a), 1.95 + 0.185 * math.cos(a)), (0.004, 0.012, 0.012), dark, 0)
    for a, l, w, m in ((2.0, 0.11, 0.014, dark), (5.0, 0.16, 0.010, dark), (3.4, 0.17, 0.005, stuff("plate", ORANGE))): tube([(W - 0.072, 3.10, 1.95), (W - 0.072, 3.10 + l * math.sin(a), 1.95 + l * math.cos(a))], w / 2, m, 8)
    box((W - 0.12, 4.30, 1.42), (0.22, 1.10, 0.028), wood, 0.005); box((W - 0.12, 4.30, 1.80), (0.22, 1.10, 0.028), wood, 0.005); box((W - 0.21, 4.30, 1.783), (0.012, 1.04, 0.008), stuff("glow", "#ffd9ae", 6.0), 0.001); books(W - 0.12, 3.80, 1.814, 0.60, 91, (0.22, 0.28), 0.18, 0.05)
    for k in range(6): rod((W - 0.14 + 0.05 * (k % 2), 3.92 + k * 0.11, 1.474), 0.034, 0.08, stuff("gloss", ("#e2dfd6", "#d9551c", "#8fa09c")[k % 3]), edge=0.007)
    rod((W - 0.42, 0.40, 0.22), 0.18, 0.44, stuff("cast", "#d5cfc0"), edge=0.03, r2=0.23); rod((W - 0.42, 0.40, 0.425), 0.205, 0.02, stuff("cast", "#2c2019")); plant((W - 0.42, 0.40, 0.43), 1.15, 18, 28, 0.055, 0.8)
