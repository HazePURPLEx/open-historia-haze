"""The old soldier: a fighter that has been hit, mended and flown again. No two sides of it are the same."""
import numpy as np
from kit import *
from paint import Paint
CREAM, RUST, INK, YELLOW, STEELBLUE = (0.50, 0.47, 0.40), (0.33, 0.065, 0.028), (0.03, 0.032, 0.036), (0.52, 0.30, 0.03), (0.13, 0.17, 0.2)
BODY = Hull([dict(y=7.75, w=0.62, t=0.40, b=0.48, z=-0.12, e=3.2), dict(y=7.35, w=0.76, t=0.52, b=0.6, z=-0.1, e=3), dict(y=5.9, w=0.92, t=0.66, b=0.78, z=-0.05), dict(y=4.2, w=1.02, t=0.8, b=0.9), dict(y=2.0, w=1.08, t=0.98, b=0.96), dict(y=0.4, w=1.1, t=1.12, b=0.98), dict(y=-2.5, w=1.08, t=1.05, b=0.98), dict(y=-5.2, w=0.92, t=0.86, b=0.84, z=0.05), dict(y=-6.9, w=0.66, t=0.6, b=0.55, z=0.12, e=3)], 2.9)
POD = Hull([dict(y=2.7, w=0.62, t=0.60, b=0.62, x=1.72, z=0.12, e=2.3), dict(y=2.2, w=0.72, t=0.7, b=0.72, x=1.74, z=0.12, e=2.3), dict(y=0.0, w=0.80, t=0.80, b=0.8, x=1.78, z=0.12, e=2.4), dict(y=-3.6, w=0.80, t=0.80, b=0.78, x=1.78, z=0.12, e=2.3), dict(y=-6.0, w=0.70, t=0.70, b=0.70, x=1.76, z=0.12, e=2)], 2.3)
WING = Wing([dict(x=2.35, z=0.05, front=1.75, back=-3.3, thick=0.52), dict(x=4.6, z=-0.12, front=1.2, back=-2.75, thick=0.40), dict(x=7.0, z=-0.32, front=0.55, back=-2.2, thick=0.26)])
TOP = Hull([dict(y=5.35, w=0.34, t=0.05, b=0.3, z=0.62, e=2.4), dict(y=4.75, w=0.52, t=0.50, b=0.3, z=0.66, e=2.6), dict(y=3.9, w=0.60, t=0.78, b=0.3, z=0.72, e=2.7), dict(y=2.7, w=0.60, t=0.82, b=0.3, z=0.8, e=2.7), dict(y=1.75, w=0.54, t=0.60, b=0.3, z=0.9, e=2.6), dict(y=1.45, w=0.5, t=0.5, b=0.3, z=0.95, e=2.6)], 2.6)
FIN = Wing([dict(x=0, z=0.75, front=-2.7, back=-6.5, thick=0.3), dict(x=0, z=2.0, front=-4.1, back=-6.95, thick=0.22), dict(x=0, z=3.15, front=-5.35, back=-7.3, thick=0.12)])
def paint(path):
    p = Paint(CREAM, 4); r = p.r
    p.under(-0.42, STEELBLUE, wave=0.05); p.poly("low", [(-9, -9), (9, -9), (9, 9), (-9, 9)], STEELBLUE)
    p.band(6.35, 6.95, RUST); p.band(6.15, 6.25, RUST); p.poly("top", [(-0.42, 6.4), (0.42, 6.4), (0.30, 9), (-0.30, 9)], INK)  # (dark before the glass, so that the sun does not blind him)
    p.poly("top", [(4.9, -9), (5.7, -9), (5.7, 9), (4.9, 9)], RUST); p.poly("top", [(5.85, -9), (5.95, -9), (5.95, 9), (5.85, 9)], RUST); p.poly("top", [(-9, -9), (-4.62, -9), (-4.62, 9), (-9, 9)], (0.15, 0.052, 0.034))
    p.text("top", -5.75, -1.05, 0.95, "C-31", (0.5, 0.48, 0.42)); p.poly("top", [(-7.3, 0.95), (-6.35, 0.95), (-7.3, -0.3)], (0.42, 0.40, 0.36)); p.text("top", 3.55, -0.6, 1.0, "07", INK)
    for v in ("left", "right"):
        p.poly(v, [(-3.6, -9), (-5.05, 9), (-6.3, 9), (-4.85, -9)], RUST) if False else None; p.poly(v, [(-4.5, 1.35), (-7.4, 1.35), (-7.4, 1.95), (-4.5, 1.95)], RUST); p.text(v, -5.95, 1.0, 0.42, "07", INK)
        p.text(v, 4.35, 0.12, 0.19, "KESTREL", INK); [p.poly(v, [(3.55 - i * 0.13, 0.03), (3.59 - i * 0.13, 0.03), (3.59 - i * 0.13, 0.24), (3.55 - i * 0.13, 0.24)], INK) for i in range(4)]; p.brush(v, [(3.63, 0.07), (3.07, 0.21)], (0.017, 0.014), INK); [p.poly(v, [(2.85 - i * 0.13, 0.03), (2.89 - i * 0.13, 0.03), (2.89 - i * 0.13, 0.24), (2.85 - i * 0.13, 0.24)], INK) for i in range(3)]
        # A kestrel on her nose, done by hand with a wide brush.
        c = (0.36, 0.13, 0.04); a, b = 5.35, 0.02
        p.brush(v, [(a + 0.05, b + 0.08), (a - 0.10, b + 0.02), (a - 0.34, b - 0.07)], (0.055, 0.07, 0.03), c); p.brush(v, [(a - 0.32, b - 0.06), (a - 0.62, b - 0.17)], (0.03, 0.05), INK); p.brush(v, [(a + 0.07, b + 0.10), (a + 0.12, b + 0.10)], (0.05, 0.03), (0.16, 0.18, 0.2))
        p.brush(v, [(a - 0.06, b + 0.05), (a + 0.05, b + 0.25), (a - 0.22, b + 0.42), (a - 0.55, b + 0.46)], (0.06, 0.075, 0.05, 0.008), c); p.brush(v, [(a - 0.10, b), (a - 0.05, b - 0.17), (a - 0.30, b - 0.30), (a - 0.58, b - 0.33)], (0.05, 0.06, 0.04, 0.008), c)
        p.dirty(v, 5.9, -0.42, 2.4, 0.10, 0.6); p.dirty(v, -4.6, 0.1, 3.0, 0.9, 1.0); p.dirty(v, 1.2, 0.35, 2.2, 0.10, 0.7); p.dirty(v, -1.0, -0.1, 3.4, 0.14, 0.75); p.dirty(v, 2.6, 0.2, 1.8, 0.5, 0.35)
    for x in (-1.78, 1.78): p.dirty("top", x, -4.0, 3.2, 0.85, 1.0); p.dirty("low", x, -4.0, 3.2, 0.9, 1.0)
    for x, y, l, w, m in ((3.1, 0.9, 3.2, 0.12, 0.6), (-3.0, 0.7, 3.0, 0.16, 0.8), (-4.1, 0.4, 2.6, 0.07, 0.7), (0.5, 1.2, 4.5, 0.12, 0.7), (-0.4, 0.2, 5, 0.18, 0.7), (4.2, 0.6, 2.4, 0.06, 0.5), (6.6, 0.4, 2.2, 0.25, 0.6), (-6.7, 0.4, 2.2, 0.3, 0.8)): p.dirty("top", x, y, l, w, m)
    # Where something burned across her, from the left wing over the spine.
    for i in range(16): t = i / 15; p.dirty("top", -3.9 + 3.6 * t, 0.1 - 1.6 * t + r.normal(0, 0.08), 0.9 + 0.9 * r.random(), 0.16 + 0.12 * r.random(), 0.75)
    p.save(path)
def build(burn=0.6):
    d = np.random.default_rng(12); BODY.mesh("skin", holes=[(1.95, 4.95, 0, 0.082)])
    # Her face: a flat nose with two lamps that are not a pair, and what she sees with between them.
    with at(0, 7.75, -0.14):
        turned([(0.001, 0.02), (0.30, 0.02), (0.33, 0.0), (0.33, -0.1)], "dark", 0, -0.02); turned([(0.001, 0.09), (0.13, 0.075), (0.2, 0.02)], "visor", 0, -0.02)
        turned([(0.17, 0.0), (0.17, 0.11), (0.145, 0.11), (0.14, 0.02), (0.001, 0.0)], "steel", 0.40, 0.03); turned([(0.001, 0.05), (0.135, 0.045)], "white-lamp", 0.40, 0.03); turned([(0.12, 0.0), (0.12, 0.09), (0.1, 0.09), (0.095, 0.02), (0.001, 0.0)], "copper", -0.42, 0.02); turned([(0.001, 0.045), (0.09, 0.04)], "warm-lamp", -0.42, 0.02); [box(a, 0.03, -0.27, 0.035, 0.05, 0.16, "black", 0.005) for a in np.linspace(-0.28, 0.28, 7)]
    pipe([(-0.5, 7.3, 0.36), (-0.5, 8.0, 0.4), (-0.5, 8.35, 0.4)], 0.016, "steel")
    # The cockpit: a tub, a seat, somebody in it, and glass in a riveted frame with one pane from another ship.
    box(0, 3.35, 0.1, 1.0, 3.1, 0.06, "dark"); [box(s * 0.52, 3.35, 0.45, 0.05, 3.1, 0.75, "dark") for s in (-1, 1)]; box(0, 1.98, 0.6, 1.0, 0.08, 1.1, "dark"); box(0, 4.9, 0.35, 1.0, 0.08, 0.6, "dark")
    with at(0, 3.05, 0.42): pilot(); seat(); panel(0.85); [box(s * 0.42, 0.3, 0.12, 0.16, 0.9, 0.12, "dark", 0.02) for s in (-1, 1)]; [box(s * 0.4, 0.05 + i * 0.12, 0.19, 0.03, 0.03, 0.02, ("amber", "screen2", "red-lamp")[i % 3], 0.002) for s in (-1, 1) for i in range(6)]; pipe([(0.2, -0.32, 1.1), (0.3, -0.5, 0.9), (0.3, -0.7, 0.5)], 0.03, "black")
    TOP.mesh("glass", 72, 0.08, holes=[(2.72, 3.55, 0.88, 0.075), (1.4, 5.4, 0.5, 0.21)], ends=(False, False)); TOP.plate(2.72, 3.55, 0.805, 0.955, "glass-old", 0.004, bevel=0, deep=0.004)
    for y in (5.0, 4.45, 3.55, 2.72, 1.95): TOP.plate(y - 0.035, y + 0.035, -0.29, 0.29, "skin-worn", 0.022, bevel=0.006)
    for v in (-0.285, -0.195, -0.045, 0.045, 0.195, 0.285): TOP.plate(1.5, 5.3, v - 0.007, v + 0.007, "skin-worn", 0.02, bevel=0.005)
    TOP.plate(1.45, 1.95, -0.28, 0.28, "skin", 0.02)
    # Her spine: pipes laid over it because there was no time to put them back inside.
    for i, (v, m) in enumerate(((0.018, "copper"), (0.032, "black"), (-0.022, "steel"))): BODY.pipe([(1.35, v * 0.4), (0.7, v), (-1.2, v * 1.2), (-2.4, v * 0.8), (-3.6, v * 1.9)], 0.028 - 0.005 * i, m, 0.055)
    for u in (0.5, -0.7, -1.9): BODY.plate(u - 0.05, u + 0.05, -0.045, 0.045, "steel", 0.09)
    for a in (dict(u=0.0, v=0.09, k="green", w=0.7, l=0.9), dict(u=-3.3, v=-0.12, k="alu", w=0.8, l=0.6), dict(u=5.4, v=0.13, k="alu", w=0.6, l=0.5), dict(u=6.1, v=-0.2, k="primer", w=0.5, l=0.7)): BODY.plate(a["u"], a["u"] + a["l"], a["v"], a["v"] + a["w"] / BODY.girth, a["k"], 0.014, bevel=0.004, cut=0.1)
    with on(BODY.frame(-2.9, 0.0)): vent(0.5, 0.9, 7)
    with on(BODY.frame(6.0, 0.02)): jets()
    with on(BODY.frame(1.1, 0.06)): whip(1.3, lean=0.5)
    with on(BODY.frame(0.75, -0.055)): whip(0.8, lean=0.3)
    both(lambda s: BODY.plate(-0.6, 0.35, 0.14 + 0.02 * s, 0.22, "skin", 0.02)); both(lambda s: [cyl(BODY.P(2.2 + i * 0.36, 0.33) + BODY.normal(2.2 + i * 0.36, 0.33) * -0.03, BODY.P(2.2 + i * 0.36, 0.33) + BODY.normal(2.2 + i * 0.36, 0.33) * 0.02, 0.05, "black") for i in range(4)])
    with left():
        for i in range(3):
            with on(BODY.frame(3.1, 0.24 + i * 0.05, 90)): rungs(1, 0.3)
    # Two engines, and only the left one is hers. The other came out of something bigger, and its cover never fitted.
    with left():
        POD.mesh("skin", ends=(False, True)); turned([(0.64, 2.7), (0.66, 2.78), (0.6, 2.86), (0.54, 2.72), (0.54, 1.9), (0.001, 1.9)], "steel", 1.72, 0.12); [box(1.72, 2.62, 0.12 + z, 1.05, 0.25, 0.022, "dark", 0.004) for z in np.linspace(-0.42, 0.42, 9)]; POD.plate(-2.6, -1.5, 0.03, 0.2, "alu", 0.016, cut=0.08); POD.plate(0.5, 1.25, 0.1, 0.24, "primer", 0.014, cut=0.08); POD.plate(-4.6, -3.9, 0.06, 0.3, "alu", 0.03)
        with on(POD.frame(-0.4, 0.05)): vent(0.5, 1.1, 8)
        with on(POD.frame(1.6, 0.0)): jets()
        with at(1.76, -6.0, 0.12): nozzle(0.68, 1.35, "orange", petals=20, shut=0.8, flame=0.75)
    POD.mesh("skin", holes=[(-4.35, 0.75, 0.10, 0.155)], ends=(False, True)); inner = Hull([dict(y=y, w=0.6, t=0.6, b=0.6, x=1.78, z=0.12) for y in (-5.5, -2, 1.5)], 2.0); inner.mesh("dark", 40, 0.4)
    for y in (-4.1, -3.0, -1.9, -0.8, 0.3): turned([(0.61, y - 0.05), (0.70, y - 0.05), (0.70, y + 0.05), (0.61, y + 0.05)], "steel", 1.78, 0.12, 40)
    for j, v in enumerate((-0.02, 0.05, 0.13, 0.21)):
        for y in (-3.55, -2.45, -1.35, -0.25):
            with on(inner.frame(y, v)): clutter(d, 0.42, 0.85, 6)
    for v, m, r in ((0.02, "copper", 0.035), (0.09, "steel", 0.05), (0.17, "black", 0.03), (0.2, "copper", 0.022)): inner.pipe([(0.65, v), (-1, v + 0.015), (-2.4, v - 0.02), (-4.2, v + 0.01)], r, m, 0.13)
    turned([(0.60, 2.7), (0.70, 2.82), (0.62, 2.9), (0.5, 2.7), (0.5, 1.9), (0.001, 1.9)], "alu", 1.72, 0.12); turned([(0.001, 3.05), (0.12, 2.98), (0.24, 2.7), (0.26, 2.2)], "burnt", 1.72, 0.12); [box(1.72 + 0.37 * math.cos(a), 2.5, 0.12 + 0.37 * math.sin(a), 0.03, 0.3, 0.03, "steel") for a in np.linspace(0, 6.28, 12, endpoint=False)]
    with on(POD.frame(1.6, 0.0)): jets()
    with at(1.76, -5.9, 0.12): turned([(0.70, 0.3), (0.86, 0.05), (0.9, -0.5), (0.86, -0.6), (0.72, -0.62)], "alu"); nozzle(0.78, 1.15, "orange", petals=14, shut=0.9, flame=0.85)
    both(lambda s: [ram(POD.P(-0.6 - i * 1.9, 0.77), BODY.P(-0.2 - i * 1.9, 0.27), 0.05) for i in range(3)])
    # Wings. The left one ends in half a wing of somebody else's.
    WING.mesh("skin", 0, 0.73); WING.mesh("skin", 0.75, 1, 0.1, 2.3, bend=4); WING.mesh("skin-worn", 0.75, 1, 2.36, 4.5, bend=-6)
    for s in (0.7, 1.7, 2.8, 3.9):
        with on(WING.frame(s, 0.72)): box(0, 0, 0.03, 0.09, 0.5, 0.1, "steel", 0.02)
    WING.plate(1.0, 1.7, 0.2, 0.42, "alu", 0.012, cut=0.05); WING.plate(3.1, 3.5, 0.45, 0.7, "green", 0.012); WING.plate(0.05, 0.8, 0.1, 0.62, "skin", 0.018)
    with on(WING.frame(2.25, 0.5)): hatch(0.5, 0.7, "skin")
    with left():
        cutat = 2.2; WING.mesh("skin", 0, 0.73, 0, cutat); WING.mesh("skin-worn", 0.75, 1, 0.1, cutat, bend=9); WING.mesh("skin-worn", 0, 0.70, cutat + 0.05, None, thin=0.9); WING.mesh("dark", 0.72, 0.98, cutat + 0.15, 4.45, bend=3)
        for c in np.linspace(0.06, 0.64, 7):
            with on(WING.frame(cutat + 0.02, c)): box(0, 0, 0.01, 0.42, 0.16, 0.035, "alu", 0.008); [cyl((x, 0, 0.02), (x, 0, 0.045), 0.018, "steel", sides=8) for x in (-0.15, 0.15)]
        for c in np.linspace(0.1, 0.6, 5):
            with on(WING.frame(cutat + 0.02, -c)): box(0, 0, 0.01, 0.42, 0.2, 0.04, "alu", 0.008)
        WING.plate(0.7, 1.5, 0.3, 0.55, "alu", 0.012, cut=0.06); WING.plate(1.2, 1.9, 0.08, 0.24, "primer", 0.016); WING.pipe([(1.9, 0.35), (2.3, 0.33), (2.9, 0.36), (3.2, 0.3)], 0.02, "black", 0.04)
        for i, s in enumerate((3.05, 3.4)):
            with on(WING.frame(s, 0.3 + 0.2 * i)): cyl((0, 0, -0.02), (0, 0, 0.004), 0.05, "black"); [box(0.05 * math.cos(a), 0.05 * math.sin(a), 0.006, 0.03, 0.02, 0.01, "alu", 0.0) for a in np.linspace(0, 6.28, 7)]
        with at(3.6, -0.7, -0.75): bottle(3.4, 0.34, "green"); box(0, 0.2, 0.78, 0.1, 1.2, 0.3, "steel")
    # A gun at the end of each.
    def tip(s):
        g = Hull([dict(y=2.3, w=0.17, t=0.2, b=0.2, x=7.12, z=-0.33), dict(y=1.6, w=0.27, t=0.3, b=0.3, x=7.12, z=-0.33), dict(y=-1.4, w=0.3, t=0.33, b=0.33, x=7.12, z=-0.33), dict(y=-2.7, w=0.16, t=0.2, b=0.18, x=7.12, z=-0.31)], 3.4); g.mesh("skin" if s > 0 else "grey"); g.plate(0.0, 1.2, 0.02, 0.24, "dark" if s > 0 else "alu", 0.02)
        with at(7.12, 1.9, -0.33): gun(3.3, 0.085)
        with on(g.frame(-0.7, 0.0)): vent(0.26, 0.8, 6)
        g.pipe([(1.5, 0.3), (0.4, 0.27), (-1.0, 0.31)], 0.025, "copper", 0.03)
        with at(7.43, -0.9, -0.33, ry=90): lamp_("green-lamp" if s > 0 else "red-lamp", 0.05)
    both(tip); FIN.mesh("skin", 0, 0.7); FIN.mesh("skin-worn", 0.72, 1, 0.15, 2.1, bend=-5); turned([(0.03, -7.6), (0.09, -7.3), (0.1, -5.9), (0.03, -5.3)], "skin", 0, 3.2)
    with at(0, -7.6, 3.2, rx=90): lamp_("white-lamp", 0.04)
    with on(FIN.frame(0.6, 0.35)): hatch(0.4, 0.5, "alu")
    low = Wing([dict(x=0, z=-0.75, front=-3.4, back=-6.0, thick=0.2), dict(x=0, z=-1.55, front=-4.7, back=-5.7, thick=0.12)]); low.mesh("skin"); box(0, -7.0, 0.12, 0.7, 0.3, 0.6, "dark"); [cyl((x, -7.0, 0.12), (x, -7.3, 0.12), 0.1, "burnt", 0.17, caps=False) for x in (-0.18, 0.18)]
LIGHTS = [((0, 3.75, 1.02), 7, (0.45, 0.75, 1.0)), ((0, 2.5, 1.35), 5, (1, 0.66, 0.36))]
CLOSE = ((-3.9, 8.6, 1.9), (-0.25, 3.7, 0.35), 40)
