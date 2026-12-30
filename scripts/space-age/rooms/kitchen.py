"""Open Historia: where they cook and eat (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE)."""
from shell import *

def room():
    rnd = random.Random(11); shell(floor="#6d6a64", back="#a8917a"); door(2.36)
    white, dark, steel, brass, top = stuff("plate", WHITE), stuff("plate", DARK), stuff("metal", STEEL), stuff("metal", "#b08a4a"), stuff("cast", "#3b3a39")
    # The kitchen runs down the left wall: cupboards on a dark foot, a slab cast from the ground on them.
    box((0.30, 2.62, 0.06), (0.52, 3.30, 0.12), stuff("rubber", DARK), 0.01); box((0.32, 2.62, 0.49), (0.60, 3.32, 0.74), white, 0.02)
    for k in range(6):
        y = 0.96 + (k + 0.5) * 0.553; low = k in (1, 4)
        for z, h in (((0.36, 0.46), (0.72, 0.22)) if not low else ((0.24, 0.22), (0.48, 0.22), (0.72, 0.22))): box((0.632, y, z), (0.022, 0.540, h), stuff("plate", WHITE if k != 2 else "#c9cbc8"), 0.006); box((0.650, y, z + h / 2 - 0.028), (0.014, 0.40, 0.012), stuff("plate", ORANGE), 0.003)
    box((0.33, 2.62, 0.885), (0.66, 3.36, 0.045), top, 0.008); box((0.055, 2.62, 1.18), (0.03, 3.32, 0.54), stuff("gloss", "#8fa09c"), 0.004)
    for j in range(12): box((0.071, 0.96 + (j + 0.5) * 0.277, 1.18), (0.004, 0.004, 0.54), stuff("rubber", "#59625f"), 0)
    for z in (1.045, 1.18, 1.315): box((0.071, 2.62, z), (0.004, 3.32, 0.004), stuff("rubber", "#59625f"), 0)
    # Cupboards over it, one of them open, with light under them.
    for k in range(6):
        y = 0.96 + (k + 0.5) * 0.553
        if k in (1, 4): continue
        box((0.21, y, 1.80), (0.34, 0.545, 0.62), white, 0.012); box((0.386, y, 1.80), (0.016, 0.530, 0.60), white, 0.006); box((0.398, y, 1.525), (0.012, 0.38, 0.012), stuff("plate", ORANGE), 0.003)
    for k in (1, 4):
        y = 0.96 + (k + 0.5) * 0.553; box((0.05, y, 1.80), (0.02, 0.545, 0.62), white, 0.004)
        for z in (1.50, 1.80, 2.10): box((0.20, y, z), (0.32, 0.545, 0.022), white, 0.005)
        for j in range(5): h = 0.10 + 0.07 * rnd.random(); rod((0.20, y - 0.20 + j * 0.10, 1.512 + h / 2), 0.040, h, stuff("gloss", rnd.choice(["#c9b48c", "#8a4a2c", "#5d6b3c", "#d8cfbd", "#7a2f1b"])), edge=0.006); rod((0.20, y - 0.20 + j * 0.10, 1.515 + h), 0.037, 0.016, brass, edge=0.004)
        for j in range(4): rod((0.20, y - 0.19 + j * 0.125, 1.816 + 0.022), 0.055, 0.045, stuff("gloss", "#dcd8cc"), edge=0.008, r2=0.062); rod((0.20, y - 0.19 + j * 0.125, 1.816 + 0.065), 0.055, 0.045, stuff("gloss", "#c4531f" if j % 2 else "#dcd8cc"), edge=0.008, r2=0.062)
    box((0.30, 2.62, 1.478), (0.03, 3.20, 0.010), stuff("glow", "#ffcf9a", 9.0), 0.002)
    # Sink and tap, the two rings of the hob, a pot that steams on one of them, a kettle.
    box((0.35, 1.78, 0.905), (0.40, 0.50, 0.012), steel, 0.02); box((0.35, 1.78, 0.908), (0.34, 0.44, 0.012), stuff("metal", "#4a4f53"), 0.03); tube([(0.13, 1.78, 0.90), (0.13, 1.78, 1.20), (0.20, 1.78, 1.27), (0.31, 1.78, 1.24), (0.32, 1.78, 1.18)], 0.013, steel); tube([(0.13, 1.88, 0.90), (0.13, 1.88, 0.99), (0.18, 1.90, 1.00)], 0.010, steel)
    box((0.35, 3.10, 0.911), (0.50, 0.62, 0.008), stuff("gloss", "#0c0e10"), 0.006)
    for y, on in ((2.95, True), (3.25, False)):
        tube([(0.35 + 0.10 * math.cos(a), y + 0.10 * math.sin(a), 0.917) for a in [k * 0.3927 for k in range(17)]], 0.004, stuff("glow", "#ff5a1e", 5.0) if on else stuff("metal", "#4a4f53"))
    rod((0.35, 2.95, 1.00), 0.125, 0.15, steel, edge=0.012); rod((0.35, 2.95, 1.082), 0.128, 0.016, stuff("metal", "#c8cdd0"), edge=0.005); rod((0.35, 2.95, 1.105), 0.016, 0.03, dark, edge=0.005)
    for s in (-1, 1): tube([(0.35, 2.95 + s * 0.122, 1.03), (0.35, 2.95 + s * 0.165, 1.035), (0.39, 2.95 + s * 0.165, 1.035), (0.39, 2.95 + s * 0.120, 1.03)], 0.007, dark)
    rod((0.33, 3.27, 0.965), 0.13, 0.05, stuff("rubber", "#1b1d1f"), edge=0.01, r2=0.145); tube([(0.46, 3.30, 0.975), (0.70, 3.42, 1.01)], 0.012, stuff("cloth", "#8a5a34"))
    box((0.33, 2.36, 0.925), (0.30, 0.42, 0.022), stuff("cloth", "#a87443"), 0.008, turn=0.12); pillow((0.31, 2.30, 0.985), (0.13, 0.26, 0.11), stuff("cast", "#a8662c"), turn=0.2, puff=0.85, seed=3, crease=0.012); box((0.40, 2.47, 0.940), (0.03, 0.24, 0.004), steel, 0.001, turn=0.1); tube([(0.41, 2.54, 0.945), (0.42, 2.63, 0.945)], 0.010, dark)
    for k in range(3): pillow((0.27 + 0.05 * (k % 2), 2.48 + 0.055 * k, 0.965), (0.062, 0.062, 0.058), stuff("gloss", ("#b3261a", "#b3261a", "#7f9a2c")[k]), puff=0.95, seed=k, crease=0.002)
    # A rail with spoons and pans, herbs in pots on the slab.
    tube([(0.10, 2.70, 1.40), (0.10, 3.55, 1.40)], 0.007, brass)
    for k, long in enumerate((0.22, 0.26, 0.20, 0.24, 0.23)): y = 2.76 + k * 0.085; tube([(0.11, y, 1.40), (0.11, y, 1.40 - long)], 0.005, steel); pillow((0.112, y, 1.39 - long), (0.012, 0.05, 0.075), steel, puff=0.9, seed=k, crease=0)
    for k in range(2): y = 3.30 + k * 0.17; tube([(0.11, y, 1.40), (0.11, y, 1.27)], 0.006, steel); rod((0.11, y, 1.19), 0.075 + 0.012 * k, 0.03, brass, "x", edge=0.006)
    for k in range(3): y = 3.78 + k * 0.16; rod((0.20, y, 0.965), 0.050, 0.11, stuff("cast", ("#c06a3c", "#d8cdb8", "#8d9499")[k]), edge=0.01, r2=0.062); bush((0.20, y, 1.02), 0.085, k + 40, 70, 0.045 if k else 0.03, ("#3c7a2c", "#4d8f37", "#6a9a3c"))
    # The cold cupboard at the end, with a towel over its handle and small drawings held by magnets.
    box((0.35, 4.72, 1.08), (0.66, 0.78, 2.06), white, 0.03); box((0.688, 4.72, 1.40), (0.03, 0.74, 1.30), stuff("plate", "#c4531f"), 0.016); box((0.688, 4.72, 0.42), (0.03, 0.74, 0.60), stuff("plate", "#c4531f"), 0.016); tube([(0.70, 4.44, 1.00), (0.745, 4.44, 1.02), (0.745, 4.44, 1.62), (0.70, 4.44, 1.64)], 0.012, steel); box((0.708, 4.86, 1.70), (0.004, 0.16, 0.21), stuff("cloth", "#e3ddcf"), 0, tilt=0.05); box((0.708, 4.68, 1.62), (0.004, 0.13, 0.17), stuff("cloth", "#9fc0c9"), 0, tilt=-0.08); pillow((0.752, 4.44, 1.14), (0.035, 0.17, 0.30), stuff("cloth", "#d8cdb8"), puff=0.4, seed=8, crease=0.02)
    # The table on the right, laid for two, with a lamp low over it.
    box((2.42, 2.40, 0.745), (0.84, 1.42, 0.035), stuff("cloth", "#9a6a3e"), 0.016); box((2.42, 2.40, 0.715), (0.74, 1.30, 0.03), dark, 0.006)
    for a in (-1, 1): tube([(2.42 - 0.30, 2.40 + a * 0.58, 0.01), (2.42 - 0.24, 2.40 + a * 0.50, 0.71)], 0.016, steel); tube([(2.42 + 0.30, 2.40 + a * 0.58, 0.01), (2.42 + 0.24, 2.40 + a * 0.50, 0.71)], 0.016, steel)
    for a, hue in ((-1, "#c4531f"), (1, "#c4531f")): stool(2.36, 2.40 + a * 1.00, stuff("cloth", hue), 0.3 * a)
    stool(1.78, 2.55, stuff("cloth", "#38434d"), 0.2)
    for a in (-1, 1):
        y = 2.40 + a * 0.46; box((2.40, y, 0.765), (0.44, 0.32, 0.004), stuff("knit", "#38434d"), 0.001); rod((2.40, y, 0.773), 0.125, 0.012, stuff("gloss", "#dcd8cc"), edge=0.004, r2=0.135); rod((2.40, y, 0.795), 0.060, 0.035, stuff("gloss", "#c4531f"), edge=0.006, r2=0.082); rod((2.40, y, 0.812), 0.070, 0.004, stuff("gloss", "#b0702c"), edge=0.001)
        tube([(2.22, y - 0.08, 0.772), (2.22, y + 0.08, 0.772)], 0.004, steel); rod((2.62, y + 0.10, 0.815), 0.032, 0.095, stuff("gloss", "#8fb4b8"), edge=0.006, r2=0.036)
    rod((2.44, 2.40, 0.80), 0.10, 0.07, stuff("cast", "#8a7560"), edge=0.012, r2=0.15)
    for k in range(6): a = k * 1.05; pillow((2.44 + 0.07 * math.cos(a), 2.40 + 0.07 * math.sin(a), 0.85), (0.078, 0.078, 0.072), stuff("gloss", ("#c8742a", "#b3261a", "#d9a52c")[k % 3]), puff=0.96, seed=k, crease=0.002)
    tube([(2.42, 2.40, H - 0.10), (2.42, 2.40, 1.74)], 0.005, dark); rod((2.42, 2.40, 1.66), 0.21, 0.17, stuff("plate", "#c4531f"), edge=0.012, r2=0.06); rod((2.42, 2.40, 1.582), 0.185, 0.006, stuff("glow", "#ffc07c", 12.0)); lamp((2.42, 2.40, 1.55), (0.3, 0.3), "#ffc07c", 26)
    # On the right wall a shelf with bowls and a clock without numbers; a crate of vegetables by the door.
    box((W - 0.14, 2.40, 1.46), (0.24, 1.30, 0.030), stuff("cloth", "#9a6a3e"), 0.006); box((W - 0.045, 2.40, 1.43), (0.03, 1.24, 0.012), stuff("glow", "#ffcf9a", 5.0), 0.002)
    for k, (r, h, hue) in enumerate(((0.09, 0.07, "#dcd8cc"), (0.05, 0.16, "#3a4a58"), (0.065, 0.10, "#c4531f"), (0.04, 0.22, "#8a7560"), (0.10, 0.06, "#8fa09c"))): rod((W - 0.15, 1.86 + k * 0.25, 1.475 + h / 2), r * 0.8, h, stuff("gloss", hue), edge=0.008, r2=r)
    plant((W - 0.15, 2.61, 1.69), 0.22, 5, 9, 0.012, 0.6); rod((W - 0.05, 3.60, 1.95), 0.17, 0.04, dark, "x", 0.01); rod((W - 0.074, 3.60, 1.95), 0.15, 0.006, stuff("plate", WHITE), "x", 0.002)
    for a, long in ((0.7, 0.085), (2.5, 0.12)): tube([(W - 0.08, 3.60, 1.95), (W - 0.08, 3.60 + long * math.sin(a), 1.95 + long * math.cos(a))], 0.004, dark)
    box((1.36, 4.86, 0.16), (0.46, 0.40, 0.30), stuff("cloth", "#8a5a34"), 0.01)
    for k in range(14): pillow((1.20 + 0.105 * (k % 4), 4.74 + 0.10 * (k // 4), 0.32 + 0.02 * rnd.random()), (0.10, 0.10, 0.095), stuff("gloss", rnd.choice(["#b3261a", "#7f9a2c", "#c8742a", "#5b2a52", "#d9a52c"])), puff=0.93, seed=k, crease=0.006)
    frame(1.36, 1.86, 0.62, 0.62, 0.05, D - 0.005, 0.04, 0.026, dark); box((1.36, D - 0.02, 1.86), (0.57, 0.01, 0.57), stuff("cloth", "#d8cdb8"), 0); rod((1.36, D - 0.028, 1.90), 0.15, 0.008, stuff("cloth", "#c4531f"), "y", 0.001); box((1.36, D - 0.028, 1.70), (0.42, 0.008, 0.05), stuff("cloth", "#38434d"), 0)
    # A rack by the window: water, boxes of dry food, jars.
    x = W - 0.19
    for y in (0.62, 1.42): 
        for dx in (-0.14, 0.14): tube([(x + dx, y, 0.0), (x + dx, y, 1.86)], 0.011, dark)
    for n, z in enumerate((0.14, 0.56, 0.98, 1.40, 1.84)):
        box((x, 1.02, z), (0.34, 0.84, 0.022), stuff("cloth", "#9a6a3e"), 0.004)
        if n == 0:
            for k in range(3): rod((x, 0.78 + k * 0.24, z + 0.17), 0.095, 0.31, stuff("gloss", "#a9c9d2"), edge=0.03); rod((x, 0.78 + k * 0.24, z + 0.34), 0.035, 0.05, stuff("plate", ORANGE), edge=0.006)
        elif n == 4: plant((x, 0.86, z + 0.10), 0.34, 14, 18, 0.018, 0.95); rod((x, 0.86, z + 0.06), 0.075, 0.11, stuff("cast", "#c06a3c"), edge=0.01, r2=0.09); box((x, 1.22, z + 0.08), (0.24, 0.30, 0.14), stuff("knit", "#b8a888"), 0.02)
        else:
            y = 0.68
            while y < 1.32:
                w, h = 0.07 + 0.07 * rnd.random(), 0.14 + 0.16 * rnd.random()
                if rnd.random() < 0.5: rod((x - 0.03, y + w / 2, z + 0.011 + h / 2), w / 2, h, stuff("gloss", rnd.choice(["#c9b48c", "#8a4a2c", "#5d6b3c", "#a9c9d2"])), edge=0.006); rod((x - 0.03, y + w / 2, z + 0.02 + h), w / 2 - 0.003, 0.018, steel, edge=0.004)
                else: box((x - 0.03, y + w / 2, z + 0.011 + h / 2), (0.22, w, h), stuff("cloth", rnd.choice(["#c4531f", "#d8cdb8", "#38434d", "#8fa09c"])), 0.006); box((x - 0.142, y + w / 2, z + h * 0.55), (0.004, w * 0.7, h * 0.35), stuff("cloth", "#e3ddcf"), 0)
                y += w + 0.015
