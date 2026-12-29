"""Open Historia: somewhere to sit (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE)."""
from shell import *

def room():
    rnd = random.Random(5); shell(); door(2.28)
    # A deep seat along the left wall, on a white foot with a shelf under it.
    box((0.50, 2.75, 0.20), (0.86, 2.36, 0.12), stuff("plate", WHITE), 0.03); box((0.46, 2.75, 0.07), (0.70, 2.2, 0.14), stuff("rubber", DARK), 0.01); box((0.93, 2.75, 0.20), (0.012, 2.30, 0.03), stuff("plate", ORANGE), 0.003)
    for k in range(3): pillow((0.55, 1.98 + k * 0.77, 0.37), (0.80, 0.775, 0.26), stuff("cloth", "#6f7377"), puff=0.30, seed=k); pillow((0.19, 1.98 + k * 0.77, 0.70), (0.26, 0.765, 0.52), stuff("cloth", "#6f7377"), roll=0.12, puff=0.38, seed=k + 9)
    pillow((0.40, 1.78, 0.68), (0.17, 0.44, 0.42), stuff("knit", "#c4531f"), turn=-0.35, roll=0.35, puff=0.8, seed=21); pillow((0.38, 3.50, 0.67), (0.16, 0.42, 0.40), stuff("knit", "#d8cdb8"), turn=0.30, roll=0.35, puff=0.8, seed=22); pillow((0.44, 3.17, 0.62), (0.15, 0.36, 0.33), stuff("knit", "#38434d"), turn=0.1, roll=0.5, puff=0.8, seed=23)
    # A blanket thrown over the end of it.
    me = bpy.data.meshes.new("throw"); V, F, n, m_ = [], [], 40, 26
    for i in range(n + 1):
        for j in range(m_ + 1):
            a, y = i / n * 1.45, 2.36 + j / m_ * 0.52; p = (0.10 + a * 0.10, 0.98 - a * 0.03) if a < 0.12 else (0.34 + min(a - 0.12, 0.62) * 0.98, 0.0) if False else None
            if a < 0.45: x, z = 0.33 + 0.06 * (a / 0.45), 0.985 - a * 1.0
            elif a < 1.00: x, z = 0.39 + (a - 0.45) * 1.04, 0.530 - 0.02 * math.sin((a - 0.45) * 5)
            else: x, z = 0.975 + 0.02 * math.sin((a - 1.0) * 6), 0.515 - (a - 1.0)
            w = Vector((x * 3, y * 9, z * 2)); e = 0.014 * noise.noise(w) + 0.012 * math.sin(y * 38 + a * 3 + 2 * noise.noise(Vector((a * 3, y * 2, 0)))); V.append((x + e, y + 0.03 * a * (j / m_ - 0.5), z + abs(e) * 0.8 + 0.008))
    for i in range(n):
        for j in range(m_): p = i * (m_ + 1) + j; F.append((p, p + 1, p + m_ + 2, p + m_ + 1))
    me.from_pydata(V, [], F); me.update(); o = put("throw", me, stuff("knit", "#b9b2a4"), True); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.014; o.modifiers.new("u", "SUBSURF").render_levels = 1
    # A niche over it: things they brought along, lit from above.
    box((0.055, 2.75, 1.62), (0.10, 2.2, 0.06), stuff("plate", WHITE), 0.012); box((0.13, 2.75, 1.60), (0.22, 2.2, 0.030), stuff("plate", WHITE), 0.008); box((0.13, 2.75, 2.06), (0.22, 2.2, 0.030), stuff("plate", WHITE), 0.008); box((0.21, 2.75, 2.040), (0.02, 2.1, 0.010), stuff("glow", "#ffbf80", 8.0), 0.002)
    for y in (1.66, 2.75, 3.84): box((0.13, y, 1.83), (0.21, 0.026, 0.46), stuff("plate", WHITE), 0.006)
    y = 1.72
    for k in range(13): w, h = 0.022 + 0.022 * rnd.random(), 0.20 + 0.10 * rnd.random(); box((0.12, y + w / 2, 1.617 + h / 2), (0.15, w - 0.002, h), stuff("cloth", rnd.choice(["#7a2f1b", "#2e3f4e", "#b8ac94", "#4b4f45", "#c7793a", "#22262b", "#8d9499"])), 0.003); y += w
    rod((0.13, 2.36, 1.70), 0.055, 0.17, stuff("gloss", "#c9c5bb"), edge=0.02, r2=0.040); plant((0.13, 2.36, 1.78), 0.24, 3, 14, 0.014, 0.8); pillow((0.13, 2.55, 1.665), (0.13, 0.15, 0.10), stuff("cast", "#7d6a58"), puff=0.7, seed=5, crease=0.03)
    for k, h in enumerate((0.10, 0.14, 0.08)): rod((0.13, 2.90 + k * 0.10, 1.617 + h / 2), 0.034, h, stuff("gloss", ("#d9551c", "#e2dfd6", "#3a4a58")[k]), edge=0.008)
    box((0.10, 3.42, 1.76), (0.018, 0.34, 0.25), stuff("plate", DARK), 0.006, tilt=0); box((0.112, 3.42, 1.76), (0.008, 0.29, 0.20), stuff("gloss", "#8a4a2c"), 0.002); rod((0.13, 3.72, 1.69), 0.05, 0.14, stuff("metal", "#b08a4a"), edge=0.02)
    # The rug, and a low table on it with what was left there.
    rug = box((1.62, 2.72, 0.012), (1.42, 2.30, 0.024), stuff("knit", "#a8573a"), 0.010)
    for k in range(5): box((1.62, 1.72 + k * 0.50, 0.0255), (1.42, 0.05 if k % 2 else 0.12, 0.004), stuff("knit", "#d8cbb4" if k % 2 else "#5b2f22"), 0.001)
    box((1.60, 2.72, 0.38), (0.62, 1.06, 0.035), stuff("plate", WHITE), 0.016); box((1.60, 2.72, 0.355), (0.58, 1.02, 0.018), stuff("plate", DARK), 0.006)
    for sx in (-1, 1): tube([(1.60 + sx * 0.25, 2.28, 0.03), (1.60 + sx * 0.25, 2.30, 0.35)], 0.014, stuff("metal", STEEL)); tube([(1.60 + sx * 0.25, 3.16, 0.03), (1.60 + sx * 0.25, 3.14, 0.35)], 0.014, stuff("metal", STEEL)); tube([(1.60 + sx * 0.25, 2.28, 0.04), (1.60 + sx * 0.25, 3.16, 0.04)], 0.012, stuff("metal", STEEL))
    for (x, y, hue) in ((1.45, 2.42, "#e2dfd6"), (1.72, 2.94, "#d9551c")): rod((x, y, 0.445), 0.042, 0.095, stuff("gloss", hue), edge=0.008); rod((x, y, 0.4935), 0.036, 0.003, stuff("gloss", "#2a1408"), edge=0.001)
    box((1.72, 2.52, 0.403), (0.17, 0.25, 0.010), stuff("gloss", "#14181c"), 0.004, turn=0.4); box((1.72, 2.52, 0.4095), (0.15, 0.225, 0.002), stuff("glow", "#9ccdf2", 0.9), 0, turn=0.4)
    rod((1.47, 2.92, 0.425), 0.13, 0.05, stuff("gloss", "#d5cfc0"), edge=0.012, r2=0.15)
    for k in range(5): a = k * 1.256; pillow((1.47 + 0.065 * math.cos(a), 2.92 + 0.065 * math.sin(a), 0.468), (0.075, 0.075, 0.07), stuff("gloss", ("#a8221a", "#c8742a", "#7f9a2c")[k % 3]), puff=0.97, seed=k, crease=0.002)
    # The right wall grows salad and herbs under its own lamps: what is green in a colony is alive.
    x = W - 0.17
    for y in (1.02, 2.98): box((x, y, 1.20), (0.30, 0.035, 2.06), stuff("plate", WHITE), 0.01)
    for n, z in enumerate((0.36, 0.98, 1.60)):
        box((x, 2.0, z), (0.30, 1.94, 0.11), stuff("plate", WHITE), 0.02); box((x - 0.152, 2.0, z), (0.008, 1.90, 0.022), stuff("plate", ORANGE), 0.002); box((x, 2.0, z + 0.052), (0.24, 1.86, 0.02), stuff("cast", "#3a2a20"), 0.004); box((x, 2.0, z + 0.565), (0.10, 1.80, 0.020), stuff("glow", "#ffe2c8", 10.0), 0.004)
        for k in range(8): bush((x + 0.02 * rnd.random(), 1.18 + k * 0.235, z + 0.06), 0.115 + 0.05 * rnd.random(), n * 20 + k, 90, 0.06 if n != 1 else 0.035, ("#3c7a2c", "#4d8f37", "#6a9a3c") if n != 2 or k % 3 else ("#6a2432", "#7f3040", "#4d6a2c"))
    box((x, 2.0, 2.24), (0.32, 2.00, 0.07), stuff("plate", WHITE), 0.02); tube([(x - 0.10, 3.03, 0.30), (x - 0.10, 3.06, 1.2), (x - 0.10, 3.03, 2.2)], 0.012, stuff("plate", BLUE))
    # A large plant in the corner by the door, a lamp to read by, and boots that were left.
    rod((1.42, 4.80, 0.20), 0.17, 0.40, stuff("cast", "#c9b9a4"), edge=0.03, r2=0.21); rod((1.42, 4.80, 0.385), 0.185, 0.02, stuff("cast", "#2c2019")); plant((1.42, 4.80, 0.39), 1.05, 8, 22, 0.050, 0.75)
    tube([(0.26, 4.42, 0.02), (0.26, 4.42, 1.50), (0.36, 4.34, 1.78), (0.62, 4.16, 1.76)], 0.013, stuff("metal", "#3a3f44")); rod((0.26, 4.42, 0.02), 0.15, 0.03, stuff("metal", "#3a3f44"), edge=0.008); rod((0.66, 4.13, 1.70), 0.15, 0.14, stuff("plate", WHITE), edge=0.01, r2=0.07); rod((0.66, 4.13, 1.632), 0.125, 0.006, stuff("glow", "#ffbe7c", 14.0))
    # What hangs on the far wall: their old home, and a coat on a hook.
    frame(0.78, 1.92, 0.98, 0.66, 0.05, D - 0.005, 0.04, 0.030, stuff("plate", DARK)); box((0.78, D - 0.018, 1.92), (0.93, 0.012, 0.61), stuff("glow", "#1b3550", 0.35), 0); rod((0.70, D - 0.028, 1.86), 0.20, 0.008, stuff("glow", "#5b9ad0", 0.9), "y", 0.001)
    lamp((0.66, 4.13, 1.60), (0.2, 0.2), "#ffbe7c", 9, (0, 0, 0))
