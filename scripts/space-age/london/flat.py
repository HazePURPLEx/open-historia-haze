# Open Historia — London: the room over a shop where the opening begins (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python flat.py <folder with prints.json> [samples]      writes flat.bin. The room: x -1.9 to 1.9, y 0 to 4.6 (the window), its floor at 0, the street 4.2 m below. light.py works out its light, once.
import os
import sys
import numpy as np
from forms import BOARDS, CLOTH, GLASS, GLOW, METAL, PAINT, PANES, PLASTER, PRINT, RED, RENDER, ROAD, SIGN, SLAB, STOCK, TILE, Town, save
import things as T
from clay import unit, mix, smooth, lin, TAU

FOLDER, SAMPLES = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 48; T.prints(FOLDER)
W, D, H, STREET = 1.9, 4.6, 2.72, -4.2; HOLE = (-.72, .62, .96, 2.30); t = Town(3); t.wet = 0.
WALL, TRIM, WOOD, DARK = "#b9ae98", "#bfb8a6", "#6f5a46", "#4a3a2c"
place = lambda f, at, turn=0., k=1., *a, **q: (t.push(at, turn, k), f(t, *a, **q), t.pop())

# ---- the shell of the room
e = .004; t.face((-W + e, e, 0), (W - e, e, 0), (W - e, D - e, 0), (-W + e, D - e, 0), "#6f5c4a", BOARDS, .62, even=.035); t.face((-W + e, D - e, H), (W - e, D - e, H), (W - e, e, H), (-W + e, e, H), "#c4bdad", PLASTER, .9, even=.06)
t.wall(-W + e, W - e, e, H - e, D, [HOLE], WALL, PLASTER, .85, even=.04); worn = [len(t.parts) - 1]; t.wall(-W - .4, W + .4, -.4, H + .4, D + .03, [(HOLE[0] - .02, HOLE[1] + .02, HOLE[2] - .03, HOLE[3] + .02)], "#1a1612", STOCK, .9, even=.8); t.wall(-W - .4, W + .4, -.4, H + .4, D + .035, [(HOLE[0] - .02, HOLE[1] + .02, HOLE[2] - .03, HOLE[3] + .02)], "#6d5a48", STOCK, .9, even=.8, flip=True); t.block(-W - .05, W + .05, -.05, D + .03, -.4, -.012, "#0a0908", skip="bu"); [t.block(*q, "#0a0908", skip="u") for q in ((-W - .05, -W - .012, -.05, D + .03, -.02, H + .05), (W + .012, W + .05, -.05, D + .03, -.02, H + .05), (-W - .05, W + .05, -.05, D + .03, H + .012, H + .05), (-W - .05, W + .05, -.10, -.06, -.02, H + .05))]; a, b, c, d = HOLE; t.reveal(HOLE, D, .115, "#c6bfae", PAINT, .6, foot=False); t.wet = 1.; t.reveal((a, b, c, d), D + .115, .10, "#2e2823", RED, .8); t.wet = 0.
t.face((-W, e, e), (-W, D - e, e), (-W, D - e, H - e), (-W, e, H - e), WALL, PLASTER, .85, even=.03); worn.append(len(t.parts) - 1); t.face((W, D - e, e), (W, e, e), (W, e, H - e), (W, D - e, H - e), WALL, PLASTER, .85, even=.03); worn.append(len(t.parts) - 1); t.wall(-W, W, 0, H, 0, [(-1.32, -.50, 0, 2.02)], WALL, PLASTER, .85, even=.07, flip=True)
def skirt(p, q):
    p, q = np.array(p, float), np.array(q, float); w = unit(q - p); n = np.array([w[1], -w[0]]) * -1; rows = np.array([(0, .016), (.10, .016), (.112, .013), (.120, .013), (.128, .006), (.132, 0)]); k = np.arange(6); m = max(2, int(np.linalg.norm(q - p) / .06))
    t.sheet(lambda u, v: (*(p[i] + (q - p)[i] * u + n[i] * np.interp(v * 5, k, rows[:, 1]) for i in range(2)), np.interp(v * 5, k, rows[:, 0])), m, 10, TRIM, PAINT, rough=.45)
for p, q in (((-.44, 0), (W, 0)), ((W, 0), (W, D)), ((W, D), (-W, D)), ((-W, D), (-W, 3.42)), ((-W, 1.10), (-W, 0)), ((-W, 0), (-1.38, 0))): skirt(p, q)

# (Damp under the ceiling and beside the window, grease over the cooker, scuffs by the bed, a pale place where a picture hung; paint that comes off at the skirting.)
f1, f2, f3, f4 = (T.noise(300 + k, 16) for k in range(4))
def years(part):
    p = part["p"].astype(float); a, z = np.where(np.abs(part["n"][:, 0]) > .5, p[:, 1], p[:, 0] + 7.), p[:, 2]; left, right, front = p[:, 0] < -W + .01, p[:, 0] > W - .01, p[:, 1] > D - .01; n = .5 * f1(a * 2.1, z * 2.1) + .3 * f2(a * 5.3, z * 5.3) + .2 * f3(a * 12., z * 12.)
    def damp(d, wide): q = d + wide * n; inside = smooth(.02, -.10, q); edge = np.exp(-(q / .022) ** 2); return 1 - .20 * inside - .24 * edge
    k = 1 - .10 * np.clip(n + .1, 0, 1) - .16 * smooth(.55, .05, z) * (.5 + .5 * f2(a * 7, z * 3)); tint = np.ones((len(p), 3))
    corner = np.hypot(np.where(right | left, D - p[:, 1], W - np.abs(p[:, 0])) / 1.0, (H - z) / .75); k *= damp(corner - .62, .55); k *= np.where(front, damp(np.hypot((p[:, 0] - .75) / .5, (z - .62) / .55) - .55, .5), 1.); tint *= 1 - np.array([.05, .10, .24]) * smooth(.95, .3, corner + .4 * n)[:, None]
    k *= np.where(left, 1 - .30 * np.exp(-(((p[:, 1] - 3.15) / .42) ** 2 + ((z - 1.45) / .42) ** 2)) * (.7 + .6 * f2(a * 4, z * 1.5)), 1.); k *= np.where(right, 1 - .26 * np.exp(-((z - .68) / .16) ** 2) * smooth(1.2, 1.7, p[:, 1]) * (.55 + .9 * np.clip(f3(a * 6, z * 22), 0, 1)), 1.)
    pale = smooth(.012, -.012, np.maximum(np.abs(p[:, 1] - 3.18) - .17, np.abs(z - 1.62) - .23)) * right; rim = np.exp(-(np.maximum(np.abs(p[:, 1] - 3.18) - .17, np.abs(z - 1.62) - .23) / .02) ** 2) * right; part["dye"] = (part["dye"] * (k * (1 + .22 * pale) * (1 - .12 * rim))[:, None] * tint).astype("f")
for k in worn: years(t.parts[k])
r = np.random.default_rng(44)
for x, y, z, q, way in ((-W, .62, .20, .10, 1), (-W, 3.72, .30, .16, 1), (-W, 4.40, 2.30, .15, 1), (W, .85, .24, .15, -1), (W, 1.20, .17, .08, -1), (W, 4.32, .28, .16, -1), (W, 4.38, 2.42, .13, -1), (.95, D, .24, .12, 0), (-1.30, D, .26, .14, 0), (1.55, D, .20, .12, 0), (.86, D, .80, .10, 0), (1.42, D, 2.44, .13, 0)):
    s0 = int(r.integers(1000)); g1, g2 = T.noise(s0), T.noise(s0 + 1); rad = lambda u: q * (1 + .34 * g1(u * 8 % 8, 1.) + .20 * g2(u * 16 % 8 * 1., 2.) + .08 * g1(u * 40 % 8, 3.)); flip = way >= 0
    at = (lambda c1, c2, o: (x + way * o, y + c1, z + c2)) if way else (lambda c1, c2, o: (x + c1, y - o, z + c2)); f0 = lambda lift: (lambda u, v: at(rad(u) * v * np.cos(u * TAU), rad(u) * 1.2 * v * np.sin(u * TAU), .0008 + lift * (v > .93) * (1 + .8 * g2(u * 16 % 8, 5.))))
    t.sheet(f0(0), 70, 8, "#a99d86", PLASTER, flip=flip, rough=.95); t.sheet(lambda u, v: at(rad(u) * mix(.98, 1.10, v) * np.cos(u * TAU), rad(u) * 1.2 * mix(.98, 1.10, v) * np.sin(u * TAU), .0010 + .0055 * (1 - v) * np.clip(.4 + g2(u * 16 % 8, 7.), 0, 1)), 70, 3, "#c4bba5", PAINT, flip=flip, rough=.7)
# ---- the window: two sashes with bars, wet glass, a sill that has been painted too often
y0 = D + .10
def sash(z0, z1, y, bars):
    f = dict(dye="#d3cdbd", mat=PAINT, rough=.38, even=.06); r = .006
    T.slab(t, a, a + .052, y, y + .042, z0, z1, r, **f); T.slab(t, b - .052, b, y, y + .042, z0, z1, r, **f); T.slab(t, a + .05, b - .05, y, y + .042, z0, z0 + .060, r, **f); T.slab(t, a + .05, b - .05, y, y + .042, z1 - .044, z1, r, **f)
    for k in range(1, bars): x = mix(a + .05, b - .05, k / bars); T.slab(t, x - .010, x + .010, y + .004, y + .038, z0 + .055, z1 - .04, .006, **f)
    t.wet = 1.; t.face((a + .05, y + .022, z0 + .055), (b - .05, y + .022, z0 + .055), (b - .05, y + .022, z1 - .04), (a + .05, y + .022, z1 - .04), "#e8efee", GLASS, .04, uv=((a, z0), (b, z1))); t.wet = 0.
m = (c + d) / 2; sash(c - .004, m + .022, y0 - .05, 2); sash(m - .022, d, y0, 2); t.push(((a + b) / 2, y0 - .055, m + .024)); T.slab(t, -.028, .028, -.004, .018, 0, .012, .003, "#b08d45", METAL, .3); T.slab(t, .004, .034, -.012, -.002, .004, .010, .002, "#b08d45", METAL, .3); t.pop()
for x in (a + .30, b - .30): t.push((x, y0 - .052, c + .045)); T.slab(t, -.035, .035, -.014, 0, 0, .010, .003, "#b08d45", METAL, .3); t.pop()
T.slab(t, a - .07, b + .07, D - .055, D + .115, c - .034, c, .012, "#d6d0c1", PAINT, .4, even=.03)
for x0, x1, z0, z1 in ((a - .085, a - .002, c, d + .085), (b + .002, b + .085, c, d + .085), (a - .002, b + .002, d + .002, d + .085)): T.slab(t, x0, x1, D - .022, D + .004, z0, z1, .008, TRIM, PAINT, .45, even=.05)
# ---- curtains, never matched, half open
pole = D - .095; t.bar([(a - .34, pole, d + .16), (b + .34, pole, d + .16)], .011, 18, "#3a2a1e", PAINT, .4)
for x in (a - .35, b + .35): t.lathe([(-.026, 0), (-.02, .016), (0, .024), (.02, .016), (.026, 0)], 24, "#3a2a1e", PAINT, (x, pole, d + .16), .4)
def curtain(x0, x1, folds, seed, dye, z0):
    f = T.noise(seed); top = d + .150
    def at(u, v): s = 1 - v; amp = .022 + .020 * s; w = u * folds * TAU + 1.3 * f(u * 4, v * 1.5); return x0 + (x1 - x0) * (u + .012 * np.sin(w * 1.0 + 1.1)) + .05 * s * f(u * 3 + 9, v * 2) * .4, pole + amp * np.sin(w) + .014 * f(u * 9, v * 3) * s, mix(z0, top, v) + .006 * np.sin(w) * (v < .01)
    T.cloth(t, at, 200, 46, dye, (abs(x1 - x0) * 2.2, top - z0)); T.cloth(t, lambda u, v: (lambda p: (p[0], p[1] + .0016, p[2]))(at(u, v)), 200, 46, dye, (abs(x1 - x0) * 2.2, top - z0), flip=True)
    for k in range(folds): x = mix(x0, x1, (k + .5) / folds); n = np.linspace(0, TAU, 25); t.tube(np.stack([x + 0 * n, pole + .017 * np.cos(n), d + .158 + .017 * np.sin(n)], 1), .0018, 6, "#8d8f92", METAL, .3)
curtain(a - .30, a + .10, 7, 3, "#6d4a3c", .80); curtain(b - .04, b + .32, 6, 8, "#6d4a3c", .80)
# ---- a plant that has not been watered; the sill's things
t.push((b - .22, D + .035, c)); t.lathe([(0, .030), (.002, .033), (.055, .043), (.057, .047), (.072, .048), (.073, .044), (.060, .041), (.060, 0)], 40, "#a4583a", rough=.85); r = np.random.default_rng(4)
for n in range(16): q, l, h = r.uniform(0, TAU), r.uniform(.05, .11), r.uniform(.03, .13); c1, s1 = np.cos(q), np.sin(q) * .35; T.wire(t, [(0, 0, .058), (c1 * l * .4, s1 * l * .4, .06 + h), (c1 * l, s1 * l, .06 + h * .55), (c1 * l * 1.35, s1 * l * 1.35, .06 + h * .05)], .0011, "#6b6a3a", .8, 5, 14); g = np.array([c1 * l * 1.2, s1 * l * 1.2, .06 + h * .3]); t.sheet(lambda u, v: (g[0] + (c1 * (u - .5) * .05), g[1] + s1 * (u - .5) * .05 + .009 * (v - .5) * np.sin(np.pi * u), g[2] - .03 * (u - .5) + .011 * (v - .5) * np.sin(np.pi * u) + .004 * np.cos(v * 6)), 8, 5, "#7a7038" if n % 3 else "#8f5c2c", rough=.75)
t.pop()

# ---- the workbench under the window
BZ = .74; bx0, bx1, by0, by1 = -1.02, 1.02, 3.90, 4.555
for k in range(4): y = by0 + k * (by1 - by0) / 4; T.slab(t, bx0, bx1, y + .0008, y + (by1 - by0) / 4 - .0008, BZ - .036, BZ, .004, ("#7a6450", "#705a47", "#806a56", "#6c5845")[k], BOARDS, .55, even=.012)
t.block(bx0 + .01, bx1 - .01, by0 + .01, by1 - .01, BZ - .044, BZ - .030, "#3a2c20", PAINT, .8, even=.15)
for x in (bx0 + .05, bx1 - .05):
    for y in (by0 + .06, by1 - .05): T.slab(t, x - .030, x + .030, y - .030, y + .030, 0, BZ - .036, .005, "#5f4a38", PAINT, .55, even=.08)
T.slab(t, bx0 + .08, bx1 - .08, by0 + .045, by0 + .068, BZ - .125, BZ - .036, .003, "#5f4a38", PAINT, .55, even=.05); T.slab(t, bx0 + .08, bx1 - .08, by1 - .06, by1 - .04, BZ - .125, BZ - .036, .003, "#5f4a38", PAINT, .55, even=.1); T.slab(t, bx0 + .06, bx1 - .06, by0 + .09, by1 - .08, .16, .18, .003, "#65513e", BOARDS, .6, even=.05)
# (A mat for cutting where he works, scratched.)
T.slab(t, -.44, .20, 3.935, 4.335, BZ, BZ + .0028, .001, "#1f4a40", PAINT, .62, even=.012); lines = "#7fa394"
for k in range(13): x = -.42 + k * .05; t.block(x - .0003, x + .0003, 3.95, 4.32, BZ + .0028, BZ + .0030, lines, rough=.7, skip="uflrb")
for k in range(8): y = 3.955 + k * .05; t.block(-.43, .19, y - .0003, y + .0003, BZ + .0028, BZ + .0030, lines, rough=.7, skip="uflrb")
place(T.robot, (-.10, 4.235, BZ + .003), .34, .92); place(T.lamp, (.43, 4.40, BZ), 0, 1., to=(-.22, -.155), much=.34)
place(T.arm, (-.30, 4.02, BZ + .003), .25); place(T.meter, (.33, 4.06, BZ), -.22, .92); place(T.iron, (.70, 4.30, BZ), .1); place(T.spool, (.60, 4.10, BZ), 2.4)
place(T.plugboard, (-.62, 4.10, BZ), .12); place(T.tray, (-.86, 4.30, BZ), .05); place(T.driver, (-.12, 3.985, BZ + .003), .55); place(T.driver, (.02, 3.965, BZ + .003), .20, .8, dye="#c08a1e", l=.17); place(T.pliers, (.115, 4.05, BZ + .003), 1.9)
place(T.mug, (-.70, 3.985, BZ), 2.6, dye="#38556b"); T.paper(t, "plan", .297, .210, (.71, 3.995, BZ), .16, .010, 1); T.paper(t, "bill", .21, .297, (.90, 4.22, BZ), -.12, .008, 2); T.paper(t, "college", .21, .297, (.885, 4.10, BZ + .003), .20, .010, 3)
# (The telephone lies face up: ten to twelve.)
t.push((.215, 3.955, BZ), -.18); T.slab(t, -.034, .034, -.066, .066, 0, .0078, .0036, "#15161a", rough=.25, seg=4); t.face((-.0305, -.057, .0080), (.0305, -.057, .0080), (.0305, .057, .0080), (-.0305, .057, .0080), "#ffffff", SIGN, .06, glow=(.45, .50, .60), uv=T.of("phone")); t.lamp((0, 0, .06), .003, (.55, .68, 1.), .02, True); t.pop()
# (Rings a mug has left, crumbs of solder, screws that got away.)
for x, y in ((-.585, 3.965), (-.62, 4.02)): n = np.linspace(0, 5.6, 60); t.sheet(lambda u, v: (x + (.037 + .003 * v) * np.cos(u * 5.7), y + (.037 + .003 * v) * np.sin(u * 5.7), BZ + .0003 + 0 * u), 60, 1, "#4a2f1a", rough=.35, flip=True)
r = np.random.default_rng(12)
for n in range(46): x, y, q = r.uniform(-.42, .30), r.uniform(3.94, 4.30), r.uniform(0, TAU); (t.bar([(x, y, BZ + .0042), (x + .008 * np.cos(q), y + .008 * np.sin(q), BZ + .0042)], .0011, 6, "#b4b6b8", rough=.25) if n % 3 else t.bar([(x, y, BZ + .0034), (x + .004 * np.cos(q), y + .004 * np.sin(q), BZ + .005), (x + .012 * np.cos(q + .6), y + .012 * np.sin(q + .6), BZ + .0034)], .0004, 5, ("#b5261e", "#2b5fae", "#d7b324", "#e2e0d8")[n % 4], PAINT))
# (Under the bench: boxes of parts, a coil of cable.)
def crate(x0, y0, w, d2, h, dye): f = dict(dye=dye, mat=PAINT, rough=.6, even=.06); T.slab(t, x0, x0 + w, y0, y0 + d2, .18, .186, .002, **f); [T.slab(t, *q, .18, .18 + h, .003, **f) for q in ((x0, x0 + .008, y0, y0 + d2), (x0 + w - .008, x0 + w, y0, y0 + d2), (x0, x0 + w, y0, y0 + .008), (x0, x0 + w, y0 + d2 - .008, y0 + d2))]
crate(-.86, 4.02, .42, .30, .20, "#3f6a86"); crate(-.36, 4.04, .36, .28, .16, "#8c2f28"); crate(.28, 4.02, .48, .32, .24, "#a88a5a"); r = np.random.default_rng(3)
for n in range(34): x, y, z, k = r.uniform(-.80, -.52), r.uniform(4.06, 4.26), .21 + r.uniform(0, .16), n % 4; t.push((x, y, z), r.uniform(0, 6), 1, r.uniform(-.6, .6)); (T.servo(t), T.slab(t, 0, .07, 0, .05, 0, .02, .004, "#26282c"), T.slab(t, 0, .10, 0, .012, 0, .012, .001, "#b4b7ba", METAL, .3), T.board(t, seed=n))[k]; t.pop()
place(T.chair, (-.20, 3.52, 0), .35)
# (A jumper over the chair's back.)
t.push((-.20, 3.52, 0), .35); f = T.noise(30); T.cloth(t, lambda u, v: (.23 * (2 * u - 1) * (1 + .10 * np.abs(2 * v - 1)), -.255 + .046 * np.cos(np.clip((v - .5) * 9, -np.pi / 2 - .3, np.pi / 2 + .3)) * 0 + (.034 + .012 * f(u * 5, v * 6)) * np.tanh((v - .5) * 16) * 1.35 + .012 * np.sin(u * 19 + 3 * f(v * 4, u * 2)) * np.abs(2 * v - 1), .885 - .36 * np.abs(2 * v - 1) ** 1.12 * (1 + .12 * f(u * 3, v * 2)) + .010 * f(u * 6, v * 5)), 90, 90, "#3b4654", (.5, .8)); [T.wire(t, [(s * .20, -.215, .845), (s * .262, -.20, .74), (s * .268, -.19, .58), (s * .255, -.175, .44), (s * .262, -.17, .36)], np.interp(np.linspace(0, 1, 60), [0, .2, 1], [.040, .047, .036]) * (1 + .07 * np.sin(np.linspace(0, 40, 60))), "#3b4654", .9, 22) for s in (-1, 1)]; [part.update(mat=np.full_like(part["mat"], CLOTH), uv=part["uv"] * np.array([.28, .5], "f")) for part in t.parts[-2:]]; t.pop()

# ---- the kitchen along the left wall
kx, ky0, ky1, KZ = -1.30, 1.12, 3.40, .90; T.slab(t, -W, kx + .012, ky0 - .01, ky1 + .01, KZ - .036, KZ, .006, "#7d7060", PAINT, .33, even=.013); t.block(-W, kx - .03, ky0, ky1, .10, KZ - .036, "#a9a596", PAINT, .5, even=.12, skip="lbt"); t.block(-W, kx - .08, ky0 + .01, ky1 - .01, 0, .10, "#2a2826", PAINT, .7, even=.12, skip="lbt")
for k in range(4):   # (Doors, one hangs a little low.)
    y1, y2 = ky0 + .012 + k * (ky1 - ky0) / 4, ky0 + (k + 1) * (ky1 - ky0) / 4 - .006; drop = -.006 if k == 2 else 0; T.slab(t, kx - .030, kx - .010, y1, y2, .108 + drop, KZ - .045 + drop, .004, "#b8b3a2", PAINT, .42, even=.05); T.slab(t, kx - .012, kx - .008, y1 + .05, y2 - .05, .16 + drop, KZ - .10 + drop, .003, "#afaa99", PAINT, .42, even=.05); y = y2 - .035 if k % 2 == 0 else y1 + .035; T.wire(t, [(kx - .011, y, .70 + drop), (kx + .012, y, .705 + drop), (kx + .012, y, .795 + drop), (kx - .011, y, .80 + drop)], .0045, "#9a9c9e", .3, 10, 20)
for row in range(4):   # (White tiles above it, one missing.)
    for k in range(23):
        if (row, k) in ((2, 17), (3, 18)): continue
        y, z = ky0 + .003 + k * .0995, KZ + .004 + row * .0995; T.slab(t, -W - .002, -W + .007, y, y + .0965, z, z + .0965, .0025, ("#cdc9ba", "#c9c4b3", "#d0ccbf", "#c6c2b2")[(k * 7 + row * 3) % 4], PAINT, .16, even=.05, seg=2, skip="l")
t.face((-W + .001, ky0, KZ), (-W + .001, ky1, KZ), (-W + .001, ky1, KZ + .40), (-W + .001, ky0, KZ + .40), "#7d7668", PAINT, .9, even=.1)
# (Sink, its tap drips; dishes.)
sx0, sx1, sy0, sy1 = -1.79, -1.42, 1.34, 1.80; steel = dict(mat=METAL, rough=.24); T.slab(t, sx0 - .05, sx1 + .05, sy0 - .05, sy1 + .42, KZ, KZ + .004, .002, "#aeb0b1", even=.03, skip="u", **steel)
def bowl(u, v): q = np.interp(v, [0, .06, .9, 1], [1, .97, .90, .0]); z = np.interp(v, [0, .06, .86, .93, 1], [0, -.006, -.150, -.158, -.160]); w = u * TAU; e = .28; s = lambda k: np.sign(k) * np.abs(k) ** e; return (sx0 + sx1) / 2 + (sx1 - sx0) / 2 * q * s(np.cos(w)), (sy0 + sy1) / 2 + (sy1 - sy0) / 2 * q * s(np.sin(w)), KZ + .0046 + z
t.sheet(lambda u, v: (lambda p: (p[0], p[1], KZ + .0045 + (p[2] - KZ - .0046) * 0))(bowl(u, v)), 80, 6, "#3c3d3e", METAL, flip=True, rough=.35); t.lathe([(0, .024), (.004, .022), (.03, .014), (.05, .013)], 24, "#b9bbbd", METAL, (-1.83, 1.57, KZ + .004), .15); T.wire(t, [(-1.83, 1.57, KZ + .05), (-1.83, 1.57, KZ + .20), (-1.80, 1.57, KZ + .255), (-1.74, 1.57, KZ + .265), (-1.69, 1.57, KZ + .235), (-1.685, 1.57, KZ + .205)], .0095, "#b9bbbd", .12, 18, 40)
for s in (-1, 1): t.bar([(-1.83, 1.57 + s * .05, KZ + .03), (-1.83, 1.57 + s * .085, KZ + .04)], .008, 12, "#b9bbbd", rough=.15); t.lathe([(0, .008), (.006, .016), (.018, .016), (.022, .010), (.022, 0)], 8, "#c5c7c8", METAL, (-1.83, 1.57 + s * .088, KZ + .036), .15)
for k in range(9): y = 1.90 + k * .034; t.bar([(-1.78, y, KZ + .008), (-1.46, y, KZ + .006)], .003, 8, "#c3c5c6", rough=.2)
for k, (r0, c0) in enumerate(((.105, "#d9d6cb"), (.105, "#d3cfc2"), (.085, "#54718a"))): t.push((-1.62, 1.97 + k * .068, KZ + .010 + r0), 0); t.sheet(lambda u, v: (r0 * v * np.cos(u * TAU), .020 * v ** 2.5 - .010 + .15 * r0 * v * np.sin(u * TAU), r0 * v * np.sin(u * TAU)), 48, 12, c0, rough=.18); t.sheet(lambda u, v: (r0 * v * np.cos(u * TAU), .020 * v ** 2.5 - .0145 + .15 * r0 * v * np.sin(u * TAU), r0 * v * np.sin(u * TAU)), 48, 12, c0, flip=True, rough=.18); t.pop()
# (Two rings to cook on, a pan; the kettle with Mum's photo against it and Dad's watch beside it.)
T.slab(t, -1.78, -1.42, 3.02, 3.34, KZ, KZ + .012, .005, "#18181a", PAINT, .12, even=.03); [t.lathe([(.012, 0), (.0125, q), (.0128, q), (.012, q + .002)], 48, "#38383b", at=(-1.60, y, KZ), rough=.3) for y in (3.10, 3.26) for q in (.055, .068)]
t.push((-1.60, 3.20, KZ + .013)); t.lathe([(0, 0), (0, .082), (.004, .088), (.075, .092), (.078, .094), (.079, .090), (.006, .086), (.004, 0)], 56, "#7d7f82", METAL, rough=.35); t.tube([(.092, 0, .066), (.13, .0, .074), (.27, .0, .086)], [.008, .010, .012], 14, "#1b1b1d", PAINT, .45); t.pop()
place(T.kettle, (-1.66, 2.60, KZ + .014), -2.3); t.push((-1.555, 2.575, KZ), np.pi / 2 + .10); T.frame(t); t.pop(); place(T.watch, (-1.43, 2.66, KZ), 1.15); place(T.mug, (-1.47, 2.80, KZ), .4, dye="#b8402e", full=0); t.push((-1.80, 2.32, KZ), np.pi / 2 - .1); T.pack(t, "tea", .13, .095, .08); t.pop(); t.push((-1.80, 2.86, KZ), np.pi / 2 + .2); T.tin(t, "beans"); t.pop()
# (A shelf over it: jars, tins, plates.)
T.slab(t, -W, -W + .20, 1.30, 3.30, 1.60, 1.622, .003, WOOD, BOARDS, .5, even=.035); [(T.slab(t, -W, -W + .012, y - .012, y + .012, 1.42, 1.60, .003, "#2a2a2c"), T.slab(t, -W, -W + .17, y - .012, y + .012, 1.588, 1.60, .003, "#2a2a2c"), t.bar([(-W + .008, y, 1.44), (-W + .15, y, 1.592)], .005, 10, "#2a2a2c", PAINT, .5)) for y in (1.55, 3.05)]
SH = 1.622; x = -W + .10
for y, f, q in ((1.42, "#c9a066", .7), (1.54, "#e6dcc4", .45), (1.66, "#7a4626", .8)): t.push((x, y, SH)); T.jar(t, .046, .135, f, q, int(y * 100)); t.pop()
for k, (y, n1, z) in enumerate(((1.82, "beans", 0), (1.905, "soup", 0), (1.86, "beans", .108), (2.00, "soup", 0))): t.push((x, y, SH + z), np.pi / 2 + (.5, -.3, .2, .9)[k]); T.tin(t, n1); t.pop()
t.push((x, 2.16, SH), np.pi / 2 + .1); T.pack(t, "rice", .12, .17, .06, "#e4dcc4"); t.pop()
for k in range(6): t.lathe([(0, .05), (.004, .055), (.016, .112), (.018, .112), (.007, .055), (.006, 0)], 48, "#d9d6cb" if k % 3 else "#54718a", PAINT, (x + .015 * (k == 5), 2.42, SH + k * .008), .18)
for k, c0 in enumerate(("#c9c4b6", "#3f5e4a", "#b8402e")): place(T.mug, (x, 2.66 + k * .115, SH), -.6 + k * .5, 1., c0, 0)
place(lambda t: (t.lathe([(0, 0), (0, .034), (.003, .037), (.16, .037), (.19, .020), (.23, .0145), (.232, .0145)], 40, "#4a2c10", GLASS, rough=.05), t.lathe([(.225, .016), (.250, .016), (.252, 0)], 24, "#b3241c", rough=.35)), (x, 3.12, SH))
# (What has been left about: a spoon, a ring of tea, crumbs, a loaf in its bag, the pan in the sink, cans.)
t.push((-1.42, 2.90, KZ), 2.1); T.spoon(t); t.pop(); r = np.random.default_rng(31)
for y, q in ((2.79, 5.2), (2.48, 4.1)): n = -1.50 + .03 * (q > 5); t.sheet(lambda u, v: (n + (.036 + .0035 * v) * np.cos(u * q + 1), y + (.036 + .0035 * v) * np.sin(u * q + 1), KZ + .0004 + 0 * u), 60, 1, "#5f4c38", rough=.2, flip=True)
for n in range(90): x, y, q = -1.36 - .30 * r.uniform() ** 1.5, r.normal(2.70, .16), r.uniform(.0006, .0022); t.push((x, y, KZ), r.uniform(0, 6)); T.slab(t, 0, q * 1.6, 0, q, 0, q * .8, q * .3, ("#b08850", "#d6b27c", "#7a5226")[n % 3], rough=.9, seg=1); t.pop()
f = T.noise(91); t.push((-1.70, 2.12 + .02, KZ + .012), .2); t.pop(); place(T.mug, (-1.55, 1.50, KZ - .155), 1.9, 1., "#8a9a5b", 0); t.push((-1.64, 1.66, KZ - .150), .4, 1, .5); t.lathe([(0, 0), (0, .085), (.004, .090), (.010, .108), (.012, .108), (.007, .088), (.006, 0)], 48, "#d9d6cb", rough=.18); t.pop()
t.push((-1.83, 2.98, KZ), .3); T.can(t, "#1f5a3a"); t.pop(); t.push((-1.77, 2.95, KZ), 1.3); T.can(t, "#1f5a3a", .5); t.pop()
for k in range(5): t.push((-1.60 + .02 * (k % 2), 1.46 + .006 * k, KZ - .152 + k * .013), k, 1, .05 * (k % 3 - 1)); t.lathe([(0, 0), (0, .075), (.004, .080), (.011, .102), (.013, .102), (.008, .080), (.007, 0)], 44, ("#d9d6cb", "#cbc6b8", "#54718a")[k % 3], rough=.2); t.pop()
t.push((-1.52, 1.68, KZ - .150), .4, 1, .3); t.lathe([(0, 0), (0, .070), (.004, .075), (.09, .080), (.092, .078), (.008, .072), (.008, 0)], 44, "#7d7f82", METAL, rough=.4); t.tube([(.08, 0, .08), (.14, 0, .10), (.24, 0, .12)], [.007, .009, .011], 12, "#1b1b1d", PAINT, .45); t.pop(); [(t.push((-1.70 + .03 * k, 1.42 + .02 * k, KZ - .10), 1.2 + .5 * k, 1, 1.0), T.spoon(t), t.pop()) for k in range(3)]
t.push((-1.50, 1.17, KZ), .15); T.pizza(t); t.pop(); t.push((-1.52, 1.18, KZ + .040), -.25); T.slab(t, -.10, .10, -.075, .075, 0, .05, .006, "#d8d6d0", PAINT, .5, bend=lambda p: p * np.array([1, 1, 1]) + np.stack([0 * p[:, 0], 0 * p[:, 0], .006 * np.sin(p[:, 0] * 30)], 1)); t.pop(); t.push((-1.42, 2.02, KZ + .012), .5); T.heap(t, .06, .09, .03, 190, lin("#8fa0a0")); t.pop()
place(T.mug, (-1.40, 2.30, KZ), 1.1, 1., "#38556b", .3); place(T.mug, (-1.50, 2.38, KZ), 2.9, 1., "#c9c4b6", 0); t.push((-1.74, 2.46, KZ), .4); T.can(t, "#2a4a7a", .4); t.pop()
# (A towel on the door.)
f = T.noise(12); T.cloth(t, lambda u, v: (kx + .014 + .006 * np.sin(u * 14 + 2 * f(v * 2, 1.)) * (1 - v) + .004 * f(u * 5, v * 5), 2.02 + .22 * (u + .06 * (1 - v) * f(v * 2, 5.)), .34 + .47 * v), 44, 50, lambda u, v: tuple(np.where((np.abs((v * 9) % 1 - .5) < .16) & (v < .4), p, q) for p, q in zip(lin("#8e2f2a"), lin("#cbc5b4"))), (.3, .5))

# ---- the bed along the right wall, slept in
bw0, by2, by3 = .98, 1.42, 3.46
for x in (bw0 + .03, W - .05):
    for y in (by2 + .04, by3 - .04): T.slab(t, x - .025, x + .025, y - .025, y + .025, 0, .30 if y < 3 else .86, .004, "#4c3b2d", PAINT, .5, even=.1)
T.slab(t, bw0, W - .02, by2, by2 + .03, .20, .34, .004, "#4c3b2d", BOARDS, .5, even=.05); T.slab(t, bw0, W - .02, by3 - .035, by3 - .010, .50, .84, .006, "#4c3b2d", BOARDS, .5, even=.04); T.slab(t, bw0, bw0 + .025, by2, by3, .20, .33, .004, "#4c3b2d", BOARDS, .5, even=.05)
f, g = T.noise(41), T.noise(42); T.slab(t, bw0 + .03, W - .03, by2 + .03, by3 - .04, .30, .475, .05, "#c2c4c4", CLOTH, .9, even=.03, seg=5, bend=lambda p: p + np.stack([0 * p[:, 0], 0 * p[:, 0], (p[:, 2] > .4) * (.006 * f(p[:, 0] * 9, p[:, 1] * 6) + .010 * np.maximum(0, g(p[:, 0] * 5 + p[:, 1] * 3, p[:, 1] * 2)) ** 2)], 1))
def pillow(at, w, l, h, turn, seed, dye):
    f = T.noise(seed); t.push(at, turn)
    for s in (1, -1): T.cloth(t, lambda u, v: (lambda a, b: (w * a * (1 - .06 * b * b), l * b * (1 - .06 * a * a), h / 2 + s * h * .5 * ((1 - a ** 4) * (1 - b ** 4)) ** .55 * (1 + .16 * f(a * 2 + 3, b * 2 + 3)) + .007 * np.sin(9 * a + 5 * f(b * 2, a * 2)) * np.abs(b) ** 2 * (1 - b ** 6)))(2 * u - 1, 2 * v - 1), 50, 40, dye, (w * 2, l * 2), flip=s < 0)
    t.pop()
pillow((1.44, 3.18, .465), .33, .21, .15, .10, 5, "#d2d3cf"); pillow((1.50, 3.05, .53), .30, .20, .13, -.35, 6, "#aab6bd")
# (The duvet, thrown back: deep folds.)
f, g, q = T.noise(51), T.noise(52), T.noise(53)
def duvet(u, v):
    x, y = u, v; w1 = f(x * 2.3 + 1, y * 3.1); w2 = g(x * 4.1 + w1, y * 5.0 + 2); ridge = lambda k: (1 - np.abs(np.sin(k))) ** 1.7; folds = .055 * ridge(6.5 * x + 4.2 * y + 2.4 * w1) + .030 * ridge(13 * y - 6 * x + 3 * w2) + .014 * q(x * 9, y * 11)
    X = mix(bw0 - .055, W - .06, x) + .03 * w1; Y = mix(1.36, 2.72, y) + .16 * x * y + .06 * w2 * y; over = smooth(.14, 0, x); top = .505 + .075 * smooth(.05, .3, y) + folds + .10 * np.exp(-((y - .93) / .07) ** 2) * (.6 + .4 * w1); edge = smooth(0, .05, y); return X - .03 * over + .02 * np.sin(y * 30 + 3 * w1) * over, Y, mix(top, .20 + .05 * w1 + .02 * np.sin(y * 26), over) * edge + (1 - edge) * (.30 + .04 * w1)
stripe = lambda u, v: tuple(np.where(np.abs((u * 26) % 1 - .5) < .055, p, q2) * (1 + .10 * f(u * 5, v * 6)) for p, q2 in zip(lin("#6f7b86"), lin("#46525e"))); T.cloth(t, duvet, 260, 300, stripe, (1.1, 1.6)); T.cloth(t, lambda u, v: (lambda p: (p[0], p[1], p[2] - .012))(duvet(u, v)), 60, 90, "#aab2b8", (1.1, 1.6), flip=True)
# (A crate by it: books, a glass of water, a wind-up clock.)
cx, cy = 1.20, 3.74; [T.slab(t, cx - .20, cx + .40, cy - .17, cy + .15, z, z + .014, .002, "#a07a4c", BOARDS, .7, even=.05) for z in (0, .33)]; [T.slab(t, x, x + .014, cy - .17, cy + .15, 0, .34, .002, "#a07a4c", BOARDS, .7, even=.05) for x in (cx - .20, cx + .386)]; t.push((cx - .18, cy - .12, .014)); T.books(t, .40, range(3, 12), (.17, .24), .17, 4); t.pop()
CZ = .344; t.push((cx + .02, cy - .01, CZ), .3)
for k, (w, d2, h, c0) in enumerate(((.17, .24, .034, "#2f4a3a"), (.155, .225, .026, "#a33a2a"), (.13, .20, .020, "#c99a3a"))): z = (0, .035, .062)[k]; t.push((0, 0, z), (0, .12, -.2)[k]); T.slab(t, -w / 2, w / 2, -d2 / 2, d2 / 2, 0, .002, .0006, c0, rough=.5); T.slab(t, -w / 2, w / 2, -d2 / 2, d2 / 2, h - .002, h, .0006, c0, rough=.5); t.block(-w / 2 + .004, w / 2 - .003, -d2 / 2 + .003, d2 / 2 - .003, .002, h - .002, "#e4dcc6", rough=.9, even=.05); T.slab(t, -w / 2 - .001, -w / 2 + .002, -d2 / 2, d2 / 2, 0, h, .0008, c0, rough=.5); t.pop()
t.pop(); t.push((cx + .25, cy + .03, CZ)); t.lathe([(0, 0), (0, .030), (.004, .032), (.115, .037), (.115, .035), (.008, .030), (.008, 0)], 44, "#dfe8e6", GLASS, rough=.04); t.lathe([(.008, 0), (.0085, .029), (.070, .033), (.0702, 0)], 40, "#cfe0e2", GLASS, rough=.02); t.pop()

# (A life gone on without tidying: clothes on the bed and over its foot, mugs and plates by it, crisps, a towel, bags.)
t.push((1.18, 1.72, .56), .8); T.heap(t, .22, .20, .085, 140, lin("#8a8578")); t.pop(); t.push((1.62, 1.56, .55), -.4); T.heap(t, .20, .26, .09, 150, lin("#5a2a2a"), lin("#26282c")); t.pop(); t.push((1.02, 1.30, 0), .3); T.heap(t, .30, .22, .10, 160, lin("#2f3a34")); t.pop(); t.push((.52, 1.22, 0), 1.9); T.heap(t, .22, .30, .07, 170, lin("#6a6f78")); t.pop()
place(T.mug, (.80, 3.12, 0), 2.2, 1., "#c9c4b6", .35); place(T.mug, (.70, 3.24, 0), .7, 1., "#b8402e", .15); t.push((.78, 2.92, .001), .4); t.lathe([(0, 0), (0, .085), (.004, .090), (.012, .112), (.014, .112), (.008, .090), (.007, 0)], 48, "#d9d6cb", rough=.2); r = np.random.default_rng(61); [t.push((*r.normal(0, .035, 2), .009), r.uniform(0, 6)) and (T.slab(t, 0, q, 0, q * .8, 0, q * .5, q * .2, ("#b08850", "#7a5226", "#a03a22")[k % 3], rough=.9, seg=1), t.pop()) for k, q in enumerate(r.uniform(.002, .008, 40))]; t.pop(); t.push((.74, 2.90, .016), 1.1); T.spoon(t); t.pop()
for k, (x, y, a, q) in enumerate(((.88, 2.60, 1.3, .3), (.72, 2.66, 2.0, .6), (.93, 2.44, .2, 0))): t.push((x, y, .0), a); (T.can(t, ("#8a2a22", "#1f5a3a", "#2a4a7a")[k], q) if k == 2 else (t.push((0, 0, .032), 0, 1, np.pi / 2), T.can(t, ("#8a2a22", "#1f5a3a")[k], q), t.pop())); t.pop()
# ---- on the walls: the lecture's poster, the calendar; books on a board over the bed; the heater that is off
t.push((W, 2.35, 0), -np.pi / 2); T.hung(t, "poster", .42, .588, 0, -.42, 1.52); t.pop(); t.push((-W, 3.92, 0), np.pi / 2); T.hung(t, "calendar", .24, .335, 0, .10, 1.55); t.pop()
t.push((W, 1.78, 1.46), -np.pi / 2); T.slab(t, -.46, .46, -.19, 0, -.022, 0, .003, WOOD, BOARDS, .5, even=.035); t.push((-.42, -.165, 0)); w = T.books(t, .66, (3, 0, 8, 4, 10, 1, 6, 2, 11, 7, 9, 5), (.17, .25), .15, 9); t.pop(); t.push((-.42 + w + .015, -.16, 0), 0, 1, -.26); T.books(t, .035, (5,), (.22, .23), .14, 3); t.pop(); [(T.slab(t, x - .012, x + .012, -.17, 0, -.034, -.022, .003, "#2a2a2c"), T.slab(t, x - .012, x + .012, -.012, 0, -.18, -.022, .003, "#2a2a2c")) for x in (-.36, .36)]; t.pop()
t.push((-W + .055, 4.02, .14), np.pi / 2)
for k in range(9): x = -.36 + k * .09; [T.slab(t, x - .036, x + .036, y, y + .028, 0, .58, .012, "#c3bdab", PAINT, .4, even=.08) for y in (-.045, .002)]
for z in (.05, .53): t.bar([(-.38, -.010, z), (.38, -.010, z)], .016, 14, "#c3bdab", PAINT, .4)
t.bar([(.38, -.010, .05), (.44, -.010, .05), (.44, -.010, -.14)], .008, 12, "#a8703c", rough=.35); T.slab(t, .40, .48, -.050, .030, .020, .080, .012, "#dcd8cc", rough=.4); t.pop()

# ---- the door, his coat on its hook, light under it from the stairs
dx0, dx1, DH = -1.32, -.50, 2.02; t.push((0, 0, 0)); T.slab(t, dx0 + .004, dx1 - .004, -.045, -.008, .010, DH - .004, .003, "#8f8a78", PAINT, .42, even=.06)
for x0, x1, z0, z1 in ((.10, .37, .22, .92), (.45, .72, .22, .92), (.10, .37, 1.06, 1.86), (.45, .72, 1.06, 1.86)): T.slab(t, dx0 + x0, dx0 + x1, -.012, -.0055, z0, z1, .005, "#868170", PAINT, .42, even=.06); [T.slab(t, dx0 + p, dx0 + q, -.010, .001, r0, s0, .005, "#99937f", PAINT, .42, even=.1) for p, q, r0, s0 in ((x0 - .02, x0, z0 - .02, z1 + .02), (x1, x1 + .02, z0 - .02, z1 + .02), (x0, x1, z0 - .02, z0), (x0, x1, z1, z1 + .02))]
for x0, x1, z0, z1 in ((dx0 - .075, dx0, 0, DH + .075), (dx1, dx1 + .075, 0, DH + .075), (dx0, dx1, DH, DH + .075)): T.slab(t, x0, x1, -.05, .020, z0, z1, .007, TRIM, PAINT, .45, even=.07)
t.face((dx0, -.02, .001), (dx1, -.02, .001), (dx1, -.02, .010), (dx0, -.02, .010), "#ffffff", GLOW, glow=(2.2, 1.5, .8)); t.lathe([(0, .024), (.004, .024), (.006, .010), (.03, .010), (.036, .024), (.052, .028), (.062, .020), (.064, 0)], 36, "#b08d45", METAL, (0, 0, 0), .3) if 0 else t.sheet(lambda u, v: (dx1 - .06 + np.interp(v * 7, range(8), [.024, .024, .010, .010, .024, .028, .020, 0]) * np.cos(u * TAU), -.008 + np.interp(v * 7, range(8), [0, .004, .006, .03, .036, .052, .062, .064]), 1.0 + np.interp(v * 7, range(8), [.024, .024, .010, .010, .024, .028, .020, 0]) * np.sin(u * TAU)), 36, 42, "#b08d45", METAL, flip=True, rough=.3); t.pop()
# (The coat: dark wool, by its loop, sleeves hanging.)
hx, hz = -.20, 1.78; T.slab(t, hx - .16, hx + .16, 0, .018, hz - .03, hz + .03, .004, WOOD, BOARDS, .5); [T.wire(t, [(hx + k, .018, hz), (hx + k, .05, hz - .012), (hx + k, .070, hz + .010), (hx + k, .066, hz + .030)], .005, "#8d8f92", .3, 10, 18) for k in (-.10, 0, .10)]
f, g = T.noise(61), T.noise(62); wool = "#23262d"
def coat(u, v):
    s = 1 - v; w = np.interp(s, [0, .05, .12, .25, .6, 1], [.045, .10, .165, .185, .215, .25]); deep = np.interp(s, [0, .08, .3, 1], [.035, .06, .085, .105]); q = u * TAU; fold = 1 + (.10 + .16 * s) * np.sin(q * 5 + 2.4 * f(s * 2.2, u * 3)) * smooth(.02, .3, s) + .05 * g(u * 9, s * 6); return hx + w * np.cos(q) * fold, .055 + deep * (1 + .85 * np.sin(q) * fold) * .62, hz + .01 - 1.02 * s - .01 * np.cos(q * 5) * (s > .99)
T.cloth(t, coat, 150, 90, wool, (1.3, 1.05), flip=True)
for s in (-1, 1): p = np.array([(hx + s * .13, .10, hz - .10), (hx + s * .205, .115, hz - .22), (hx + s * .225, .13, hz - .42), (hx + s * .215, .145, hz - .60), (hx + s * .205, .15, hz - .70)]); from_ = t.parts.__len__(); T.wire(t, p, np.interp(np.linspace(0, 1, 60), [0, .2, .6, 1], [.045, .062, .056, .058]) * (1 + .06 * np.sin(np.linspace(0, 26, 60)) * np.linspace(0, 1, 60)), wool, .9, 26); [part.update(mat=np.full_like(part["mat"], CLOTH), uv=part["uv"] * np.array([.35, .62], "f")) for part in t.parts[from_:]]
T.cloth(t, lambda u, v: (hx + (.060 + .022 * v) * np.cos(mix(.3, np.pi - .3, u) * -1 + np.pi) * 1.05, .085 + (.055 + .02 * v) * np.sin(mix(.3, np.pi - .3, u)), hz - .01 - .075 * v + .016 * np.sin(u * np.pi)), 30, 10, "#1c1f25", (.2, .08))
# (Boots by the door, a mat; a rug by the bed; a bulb nobody has turned on.)
for k, x in enumerate((-.12, .06)):
    t.push((x, .16, 0), .15 - .25 * k); sole = lambda u: (.046 + .006 * np.cos(u * TAU * 1) * 0) ; t.sheet(lambda u, v: ((.043 + .008 * np.sin(u * TAU)) * np.cos(u * TAU) * np.interp(v, [0, .12, .45, .7, 1], [1.05, 1.06, 1, .92, .98]), (.135 * np.sin(u * TAU)) * np.interp(v, [0, .12, .45, .7, 1], [1.02, 1.03, .96, .52, .50]) + np.interp(v, [0, .45, .7, 1], [0, 0, -.060, -.066]), np.interp(v, [0, .12, .45, .7, 1], [0, .026, .075, .115, .22])), 40, 40, lambda u, v: tuple(np.where(v < .12, p, q) for p, q in zip(lin("#141210"), lin("#3a2a20"))), CLOTH, rough=.5, uv=lambda u, v: (u * .4, v * .25)); [T.wire(t, [(-.026, .055 - k2 * .017, .072 + k2 * .013), (0, .062 - k2 * .017, .092 + k2 * .013), (.026, .055 - k2 * .017, .075 + k2 * .013)], .002, "#8a7a5a", .8, 6, 10) for k2 in range(5)]; t.pop()
f = T.noise(71); rug = [lin(v) for v in ("#6e2f28", "#a08a62", "#26394a", "#6e2f28")]
T.cloth(t, lambda u, v: (-.10 + 1.0 * (u - .5) * 1.1, 2.35 + 1.55 * (v - .5), .009 + .003 * f(u * 5, v * 6) + .014 * np.exp(-((v - .16 - .1 * u) / .02) ** 2)), 230, 330, lambda u, v: (lambda e: tuple(np.select([e < .05, e < .085, (np.abs((u * 6) % 1 - .5) + np.abs((v * 8) % 1 - .5)) < .26], [rug[2][i], rug[1][i], rug[1][i] * .8], rug[0][i]) for i in range(3)))(np.minimum(np.minimum(u, 1 - u) * 1.1, np.minimum(v, 1 - v) * 1.5)), (1.1, 1.55), 1.)
t.bar([(0, 2.4, H), (0, 2.4, H - .34)], .003, 8, "#d8d4c8", PAINT, .5); t.lathe([(-.024, 0), (-.012, .040), (-.0, .042)], 32, "#d8d4c8", PAINT, (0, 2.4, H), .5); t.lathe([(-.144, 0), (-.142, .012), (-.13, .027), (-.105, .030), (-.075, .018), (-.055, .013), (-.05, .016), (0, .013)], 32, "#d9d5c6", PAINT, (0, 2.4, H - .33), .15)
# (The floor: clothes where they fell, the takeaway's box, drawings thrown away, books in a pile.)
t.push((.62, 2.02, 0), .5); T.heap(t, .27, .24, .085, 100, lin("#8f3b30"), lin("#c9c0ac")); t.pop(); t.push((.80, 1.58, 0), 1.2); T.heap(t, .25, .34, .075, 110, lin("#2c3a52")); t.pop(); t.push((-.92, 1.62, 0), -.3); T.pizza(t); t.pop(); t.push((-.90, 1.60, .044), .5, 1, .02); T.can(t, "#8a2a22"); t.pop()
for k, (x, y, q) in enumerate(((-.72, 3.55, .035), (-.60, 3.66, .030), (-.86, 3.72, .038), (.42, 3.62, .033), (.55, 3.40, .036), (-.66, 3.36, .028))): t.push((x, y, 0), k); T.ball_of_paper(t, q, 120 + k); t.pop()
t.push((.70, 3.72, 0), .25); [(t.push((0, 0, z), a), T.slab(t, -.09, .09, -.125, .125, 0, .0022, .0006, c0, rough=.5), T.slab(t, -.09, .09, -.125, .125, h - .002, h, .0006, c0, rough=.5, even=.04), t.block(-.086, .088, -.121, .121, .002, h - .002, "#e4dcc6", rough=.9, even=.06), T.slab(t, -.091, -.088, -.125, .125, 0, h, .0008, c0, rough=.5), t.pop()) for z, h, a, c0 in ((0, .036, 0, "#27415f"), (.037, .028, .3, "#d9cfb4"), (.066, .040, -.15, "#6e2430"), (.107, .024, .5, "#2b6a7a"))]; t.pop()
T.paper(t, "plan", .297, .210, (.10, 3.18, .001), .7, .014, 9); T.paper(t, "plan", .297, .210, (-.42, 3.16, .001), -.4, .018, 10)
# (A T-shirt at the bed's foot.)
f = T.noise(81); T.cloth(t, lambda u, v: (.62 + .34 * (u - .5) + .06 * f(v * 3, u * 3), 1.10 + .42 * (v - .5) + .05 * f(u * 3 + 4, v * 3), .008 + .050 * np.abs(T.noise(82)(u * 5, v * 5)) ** .8 * np.sin(np.pi * np.clip(u, 0, 1)) ** .4 * np.sin(np.pi * v) ** .4), 70, 80, "#8c8a80", (.5, .6))

# ---- outside: the street four metres down, the houses over the way, their shops lit
t.zone = 1; t.wet = 1.; far = D + 24.6
t.face((-60, D + 3.4, STREET), (60, D + 3.4, STREET), (60, far - 3.4, STREET), (-60, far - 3.4, STREET), "#4a4b4e", ROAD, .7, even=3.); [t.face((-60, p, STREET + .12), (60, p, STREET + .12), (60, q, STREET + .12), (-60, q, STREET + .12), "#7a7872", SLAB, .7, even=3.) for p, q in ((D + .2, D + 3.4), (far - 3.4, far))]; [t.block(-60, 60, p, p + .15, STREET, STREET + .125, "#77746e", rough=.7) for p in (D + 3.3, far - 3.45)]
import shops as S
near = len(t.parts); x = -14.6; y = far
for n, (name, w, kind, paint, wall, awning) in enumerate((("hanh", 5.2, "restaurant", "#8a1f1a", (STOCK, "#94805f"), None), ("cafe", 5.6, "cafe", "#2a2a2e", (RED, "#8a4a38"), None), ("canal", 6.4, "grocer", "#1c5a34", (STOCK, "#a08a68"), ("#1c5a34", "#e6e2d4")), ("anatolia", 6.0, "restaurant", "#7a1c18", (STOCK, "#8f7a58"), None), ("tony", 5.0, "barber", "#7a1f1c", (RED, "#8f5240"), None))): t.push((x, far, STREET + .12)); S.shop(t, w - .02, name, kind, paint, wall, 2, n % 2, awning, True, n + 70, extra=("open",) if n % 2 == 0 else ("hny",)); t.pop(); x += w
r = np.random.default_rng(5)
for x, end in ((x, 60.), (-60., -14.6)):
    while x < end - 1:
        w, h, b0 = min(r.uniform(5.2, 8.6), end - x), r.choice([9.6, 10.4, 10.4, 12.8]), 0; dye = r.choice(["#6d5a48", "#7a5c46", "#5a4a40", "#8a8578", "#6e3b2e"]); t.face((x, far, STREET), (x + w - .05, far, STREET), (x + w - .05, far, STREET + h), (x, far, STREET + h), dye, PANES, 1., glow=(.03, .02, .012), uv=((0, 0), (round(w / 2.3) * 2.3, h))); t.block(x, x + w, far - .22, far + 8, STREET + h, STREET + h + .35, "#5b564c", rough=.8, skip="b"); x += w
lamps = [(-9., D + 2.7), (13., D + 2.7), (-3.6, far - 2.8), (-24., far - 2.8), (19., far - 2.8)]
for x, y in lamps: s = 1 if y < D + 10 else -1; t.lathe([(0, .11), (1., .09), (1.05, .06), (7.2, .045)], 16, "#1f2224", METAL, (x, y, STREET + .12), .45); T.wire(t, [(x, y, STREET + 7.2), (x, y + s * .3, STREET + 7.65), (x, y + s * 1.3, STREET + 7.75)], .035, "#1f2224", .45, 10, 14); t.block(x - .14, x + .14, *sorted((y + s * 1.1, y + s * 1.8)), STREET + 7.68, STREET + 7.80, "#26282a", rough=.4, skip="u"); t.face((x - .11, y + s * 1.45 + .3, STREET + 7.67), (x + .11, y + s * 1.45 + .3, STREET + 7.67), (x + .11, y + s * 1.45 - .3, STREET + 7.67), (x - .11, y + s * 1.45 - .3, STREET + 7.67), "#ffffff", GLOW, glow=(46, 27, 11)); t.lamp((x, y + s * 1.45, STREET + 7.5), 34, (1., .56, .24), .2)
# (Fairy lights across the street.)
for x0, x1 in ((-7, -3), (6, 9)):
    n = np.linspace(0, 1, 40); q = np.stack([mix(x0, x1, n), mix(D + .6, far - .3, n), STREET + 7.6 - 1.5 * np.sin(np.pi * n)], 1); t.tube(q, .012, 5, "#151515", PAINT, .6); [t.lathe([(-.05, 0), (-.03, .035), (.02, .035), (.05, .01)], 8, "#ffffff", GLOW, tuple(p - [0, 0, .07]), glow=((22, 13, 5), (16, 3, 2), (3, 14, 5), (4, 7, 22))[k % 4]) for k, p in enumerate(q[1:-1])]

j = t.joined(); inside = [l for l in t.lamps if l[4]]; outer = [l for l in t.lamps if not l[4]]
if SAMPLES: import light as L
zone = j["zone"] == 0
# (Orange from the lamps of the street, a cold sky, and from the stairs.)
if SAMPLES: got = L.light(j, [*t.lamps, ((-1.6, D + 5.0, 1.8), 46, (1., .52, .20), .25, True), ((3.4, D + 12, 2.6), 60, (1., .60, .30), .3, True), (( -.9, .10, .02), .002, (1., .7, .4), .02, True)], (.010, .013, .022), SAMPLES, windows=[((-.05, D + .32, 1.63), (1.3, 1.3), (0, -1, -.15), (.58, .66, .92), .55)])
else: got = np.where(np.isin(j["mat"], (GLOW, PANES, SIGN))[:, None], j["glow"], .35)
out = lambda at: [at[0], at[2], -at[1]]
save(os.path.join(FOLDER, "flat.bin"), j, got, dict(plane=STREET, foot=STREET, live=0, prints="prints", dry=-(D + .16), beyond=[-.05, 1.6, -(D + .5)], farther=24.4, lamps=[[*out(p), w, *c] for p, w, c, _, ins in t.lamps if not ins or p[1] < D] + [[x, STREET + 2.1, -(far - 1.5), 6., *hue] for x, hue in ((-11., (1., .62, .32)), (-6., (1., .8, .6)), (-.5, (1., .84, .62)), (5.2, (1., .6, .3)), (10.5, (.85, .92, 1.)))]))
