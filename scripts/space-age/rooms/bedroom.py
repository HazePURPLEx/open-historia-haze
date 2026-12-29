"""Open Historia: where they sleep (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE)."""
from shell import *

def room():
    rnd = random.Random(23); shell(floor="#55504a", back="#a58d78", blue=False); door(2.52)
    white, dark, steel, brass, wood = stuff("plate", WHITE), stuff("plate", DARK), stuff("metal", STEEL), stuff("metal", "#b08a4a"), stuff("cloth", "#8a5a34")
    # The bed stands with its head to the far wall: a low white frame, a mattress, a quilted head with light behind it.
    cx, y0, y1 = 1.02, 2.92, 5.04; box((cx, (y0 + y1) / 2, 0.20), (1.62, y1 - y0, 0.16), white, 0.03); box((cx, (y0 + y1) / 2 + 0.05, 0.06), (1.44, y1 - y0 - 0.2, 0.12), stuff("rubber", DARK), 0.01); box((cx, y0 - 0.004, 0.20), (1.50, 0.012, 0.022), stuff("plate", ORANGE), 0.003)
    pillow((cx, (y0 + y1) / 2 + 0.02, 0.40), (1.56, y1 - y0 - 0.06, 0.28), stuff("cloth", "#dcd6c8"), puff=0.10, seed=2, crease=0.004)
    box((cx, 5.12, 0.86), (1.98, 0.05, 0.92), wood, 0.02); box((cx, 5.155, 1.36), (1.86, 0.02, 0.03), stuff("glow", "#ffbf80", 9.0), 0.003)
    for i in range(4):
        for j in range(2): pillow((cx - 0.705 + i * 0.47, 5.075, 0.66 + j * 0.42), (0.468, 0.10, 0.418), stuff("cloth", "#8a4a30"), puff=0.35, seed=i * 3 + j, crease=0.004)
    # The cover, not quite straight and thrown back on one side; a knitted blanket over its foot.
    def lies(half, foot, up, back):
        def at(u, v):
            a = (u * 2 - 1) * (half + 0.30); over = max(0.0, abs(a) - half); x = max(-half - 0.02 - over * 0.12, min(half + 0.02 + over * 0.12, a)); s = v * back - foot[1]; z = up - max(0.0, over - 0.03) - max(0.0, -s) + 0.030 * (1 - (a / half) ** 2 if abs(a) < half else 0)
            if over > 0.03: x += math.copysign(0.022 * math.sin(s * 17 + 3 * noise.noise(Vector((s * 2, a, 0)))), a) * min(1, over * 6)
            return (cx + x, foot[0] + max(0.0, s) - (0.03 + 0.014 * math.sin(a * 19 + 2) if s < 0 else 0), z)
        return at
    drape("cover", stuff("cloth", "#b9b6ae"), 64, 60, lies(0.80, (y0, 0.24), 0.585, 1.66), 0.030, 3, 0.030)
    pillow((cx + 0.02, y0 + 1.44, 0.615), (1.60, 0.20, 0.10), stuff("cloth", "#e2dccd"), puff=0.55, seed=6, crease=0.022)
    drape("blanket", stuff("knit", "#c4531f"), 56, 26, lies(0.825, (y0 + 0.20, 0.0), 0.625, 0.62), 0.012, 9, 0.018)
    for k, (x, y, z, w, t, hue) in enumerate(((0.62, 4.74, 0.72, 0.70, 0.05, "#e4dfd2"), (1.42, 4.74, 0.72, 0.70, -0.06, "#e4dfd2"), (0.66, 4.56, 0.74, 0.62, -0.05, "#d3c9b5"), (1.36, 4.57, 0.73, 0.60, 0.10, "#d3c9b5"))): pillow((x, y, z), (w, 0.20, 0.42), stuff("cloth", hue), turn=t, tilt=-0.62, puff=0.72, seed=k + 30, crease=0.022)
    pillow((1.02, 4.38, 0.70), (0.46, 0.15, 0.30), stuff("knit", "#38434d"), turn=0.1, tilt=-0.7, puff=0.75, seed=41, crease=0.014)
    # Beside it on the left a small drum of a table with a lamp, a book and a cup; on the right a shelf in the wall.
    box((1.98, 4.88, 0.40), (0.24, 0.34, 0.03), wood, 0.01); rod((1.98, 4.90, 0.20), 0.02, 0.38, steel); rod((1.98, 4.90, 0.012), 0.10, 0.02, steel, edge=0.004); rod((1.98, 4.92, 0.50), 0.035, 0.16, brass, edge=0.01, r2=0.02); pillow((1.98, 4.92, 0.66), (0.17, 0.17, 0.17), stuff("glow", "#ffc68c", 4.0), puff=1.0, crease=0); lamp((1.98, 4.70, 0.72), (0.12, 0.12), "#ffbe7c", 6, (-0.6, 0, 0)); box((1.95, 4.78, 0.425), (0.12, 0.17, 0.02), stuff("cloth", "#2e3f4e"), 0.003, turn=0.3)
    # A picture over the bed: three moons in a row.
    frame(cx, 2.02, 1.34, 0.62, 0.04, D - 0.005, 0.04, 0.024, dark); box((cx, D - 0.02, 2.02), (1.30, 0.01, 0.58), stuff("cloth", "#26333d"), 0)
    for k, (r, hue) in enumerate(((0.13, "#d8cdb8"), (0.18, "#c4531f"), (0.10, "#8fa09c"))): rod((cx - 0.40 + k * 0.42, D - 0.028, 2.00 + 0.03 * k), r, 0.008, stuff("cloth", hue), "y", 0.001)
    # Wardrobes along the right wall, one with its door slid open: clothes on a rail, boxes, shoes.
    x = W - 0.30
    for y in (1.02, 1.94, 2.86, 3.78): box((x, y, 1.12), (0.58, 0.03, 2.20), white, 0.006)
    for z in (0.05, 2.22): box((x, 2.40, z), (0.60, 2.80, 0.05), white, 0.01)
    box((W - 0.03, 2.40, 1.12), (0.02, 2.76, 2.16), wood, 0)
    for y in (1.48, 3.32):
        box((x - 0.295, y, 1.12), (0.022, 0.90, 2.12), white, 0.006); box((x - 0.309, y + (0.36 if y < 2 else -0.36), 1.12), (0.012, 0.016, 0.60), stuff("plate", ORANGE), 0.003)
        for j in range(9): box((x - 0.309, y, 0.22 + j * 0.225), (0.005, 0.60, 0.010), stuff("plate", GREY), 0.001)
    tube([(x, 1.96, 1.98), (x, 2.84, 1.98)], 0.012, steel); box((x, 2.40, 2.185), (0.40, 0.80, 0.010), stuff("glow", "#ffcf9a", 7.0), 0.002); box((x, 2.40, 0.62), (0.54, 0.88, 0.02), white, 0.004)
    y = 2.03
    for k in range(10):
        hue, long = rnd.choice(["#38434d", "#c4531f", "#d8cdb8", "#5d6b58", "#22262b", "#7a2f1b", "#8d9499"]), 0.72 + 0.42 * rnd.random(); tube([(x, y, 1.98), (x, y, 1.93), (x - 0.10, y, 1.89)], 0.004, steel); pillow((x, y, 1.90 - long / 2), (0.44, 0.065, long), stuff("cloth", hue), puff=0.28, seed=k, crease=0.026, turn=0.08 * (rnd.random() - 0.5)); y += 0.078
    for k in range(3): pillow((x - 0.05, 2.12 + k * 0.27, 0.70), (0.38, 0.24, 0.13), stuff("knit", ("#d8cdb8", "#8fa09c", "#c4531f")[k]), puff=0.3, seed=k, crease=0.012)
    for k in range(4): pillow((x - 0.12, 2.06 + k * 0.105 + 0.10 * (k // 2), 0.13), (0.28, 0.095, 0.10), stuff("rubber", ("#22262b", "#22262b", "#b8ac94", "#b8ac94")[k]), puff=0.55, seed=5, crease=0.004)
    # Near the window on the left: a round mirror, a low chest with a bowl, a chair with a jumper thrown on it.
    box((0.24, 1.52, 0.34), (0.42, 1.10, 0.56), wood, 0.014); box((0.24, 1.52, 0.635), (0.45, 1.14, 0.03), stuff("cast", "#d5cfc0"), 0.008)
    for z in (0.21, 0.47):
        for y in (1.25, 1.79): box((0.456, y, z), (0.018, 0.52, 0.245), stuff("cloth", "#94633a"), 0.004); rod((0.472, y, z), 0.014, 0.02, brass, "x", 0.003)
    rod((0.05, 1.52, 1.50), 0.40, 0.03, brass, "x", 0.006); rod((0.068, 1.52, 1.50), 0.38, 0.010, stuff("metal", "#e4e8ea"), "x", 0.002); rod((0.045, 1.52, 1.50), 0.43, 0.012, stuff("glow", "#ffcf9a", 5.0), "x", 0.002)
    rod((0.24, 1.18, 0.70), 0.05, 0.11, stuff("gloss", "#8fa09c"), edge=0.012, r2=0.035); plant((0.24, 1.18, 0.75), 0.34, 4, 9, 0.012, 0.5); rod((0.26, 1.60, 0.665), 0.10, 0.03, stuff("gloss", "#c4531f"), edge=0.008, r2=0.13); rod((0.18, 1.88, 0.71), 0.022, 0.13, stuff("gloss", "#a9c9d2"), edge=0.006); box((0.30, 1.86, 0.70), (0.05, 0.05, 0.10), stuff("gloss", "#c9b48c"), 0.006)
    # A thick round rug, slippers on it, and a bench at the foot of the bed with a folded blanket.
    rod((1.30, 2.10, 0.014), 0.82, 0.028, stuff("knit", "#c9bda6"), edge=0.010); rod((1.30, 2.10, 0.030), 0.62, 0.004, stuff("knit", "#a8573a"), edge=0.001); rod((1.30, 2.10, 0.0325), 0.56, 0.004, stuff("knit", "#c9bda6"), edge=0.001)
    for k in (0, 1): pillow((1.52 + 0.12 * k, 2.36 + 0.03 * k, 0.065), (0.095, 0.26, 0.07), stuff("cloth", "#38434d"), turn=-0.25 + 0.12 * k, puff=0.7, seed=7, crease=0.004)
    pillow((0.92, 2.00, 0.21), (0.52, 0.52, 0.38), stuff("knit", "#8fa09c"), puff=0.62, seed=17, crease=0.012); box((0.94, 1.98, 0.405), (0.20, 0.26, 0.012), stuff("gloss", "#14181c"), 0.004, turn=0.5); box((0.94, 1.98, 0.412), (0.18, 0.235, 0.002), stuff("glow", "#9ccdf2", 0.8), 0, turn=0.5)
    rod((0.24, 2.44, 0.18), 0.15, 0.36, stuff("cast", "#c9b9a4"), edge=0.03, r2=0.18); rod((0.24, 2.44, 0.35), 0.16, 0.02, stuff("cast", "#2c2019")); plant((0.24, 2.44, 0.35), 0.95, 18, 20, 0.045, 0.7)
    # On the end of the wardrobe: hooks with a gown and a bag, and a narrow ledge.
    box((x, 0.995, 1.12), (0.50, 0.02, 2.04), wood, 0.006); box((x, 0.975, 1.86), (0.44, 0.02, 0.07), white, 0.006)
    for k in range(3): tube([(x - 0.15 + k * 0.15, 0.965, 1.86), (x - 0.15 + k * 0.15, 0.925, 1.855), (x - 0.15 + k * 0.15, 0.92, 1.88)], 0.007, brass)
    pillow((x - 0.13, 0.90, 1.32), (0.30, 0.13, 1.06), stuff("knit", "#8fa09c"), puff=0.30, seed=51, crease=0.030); pillow((x - 0.13, 0.895, 1.22), (0.31, 0.145, 0.05), stuff("knit", "#5f716d"), puff=0.5, seed=52, crease=0.006)
    pillow((x + 0.14, 0.89, 1.40), (0.24, 0.11, 0.28), stuff("cloth", "#8a5a34"), puff=0.45, seed=53, crease=0.008); tube([(x + 0.05, 0.90, 1.52), (x + 0.14, 0.92, 1.85), (x + 0.23, 0.90, 1.52)], 0.008, stuff("cloth", "#5e3a20")); box((x + 0.14, 0.832, 1.44), (0.05, 0.006, 0.04), brass, 0.002)
    box((x, 0.90, 0.42), (0.46, 0.18, 0.03), white, 0.006); [pillow((x - 0.12 + 0.12 * k, 0.90, 0.485), (0.10, 0.17, 0.09), stuff("rubber", "#a34a22"), puff=0.6, seed=5, crease=0.004) for k in (0, 1)]
