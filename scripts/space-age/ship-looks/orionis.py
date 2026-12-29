"""The Orionis, built plate by plate over the lines of the model he found: its outline, its colours and where everything sits were measured off that one, 32 m long.
python orionis.py <out folder> [quick]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, math, numpy as np
from shapely.geometry import Polygon
import build as b
from build import at, twice, works, patch, glow, flat, part_of, clad, sheet, slab, block, armoured, loft, turned, hoop, pieces, round_box, pipe, emit
b.MATS.update({"white": ((.80, .815, .84), .26, 0, 0, .02), "pale": ((.66, .69, .73), .36, .1, 0, .05), "dark": ((.115, .125, .15), .17, .85, 0, .25), "deep": ((.15, .16, .185), .38, .7, 0, .2), "steel": ((.52, .55, .60), .24, .95, 0, .08), "bright": ((.74, .77, .82), .16, 1, 0, .05), "black": ((.05, .054, .062), .6, .3, 0, 0), "blue": ((.17, .20, .25), .2, .9, 0, .08), "burnt": ((.25, .235, .235), .32, .95, 0, .15),
    "amber": ((.95, .58, .12), .5, 0, 0, .05), "red": ((.75, .12, .07), .5, 0, 0, .05), "ink": ((.20, .22, .25), .5, 0, 0, .05)})
S = "steel"; DARK = ("dark", "dark", "deep")

def lamp(P, much=1.0, frame="deep", th=0.02):
    """A light behind a frame, on a surface."""
    patch(P, frame, th + 0.03, 0.012, 0.03); patch(part_of(P, .1, .9, .14, .86), "black", th + 0.032, 0.004, 0); glow(part_of(P, .13, .87, .2, .8), much, th + 0.05)
def louvres(P, n, mat="burnt", th=0.05):
    for i in range(n): patch(part_of(P, 0, 1, (i + .1) / n, (i + .72) / n), mat, th, 0.012, 0.0)

# ---- the two great engines, each in a cage of hoops: the axis runs along y
def light_ring(r0, r1, y, core=False, back=False, n=96):
    """A ring of light round the axis: hottest along its middle, or at its heart."""
    rs = np.linspace(r1, r0, 7); t = np.radians(np.linspace(0, 360, n, endpoint=False)); v = np.array([(r * math.sin(a), y, r * math.cos(a)) for r in rs for a in t]); e = np.repeat(np.clip(1 - (rs - r0) / (r1 - r0), 0, 1) ** 1.2 if core else np.clip(1 - np.abs(rs - (r0 + r1) / 2) / (r1 - r0) * 2, 0, 1) ** .8, n)[:, None]; m = b.stack[-1]; F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n) for i in range(6) for j in range(n)]; F += [(a, c, c - (c % n) + a % n) for a, _, c in F]; F = np.array(F); F = F if back else F[:, ::-1]
    # (Both ways round: it is only ever seen from one side.)
    look = np.concatenate([np.array([.08, .42, 1.0]) * (1 - e) + np.array([.80, .96, 1.0]) * e, np.tile([.5, 0], (len(v), 1)), .25 + .75 * e], 1); b.made.append((v @ m[:3, :3].T + m[:3, 3], np.tile(m[:3, :3] @ [0, -1 if back else 1, 0], (len(v), 1)), F, look, "rest"))
    k = 1 if core else 18; mid = 0 if core else (r0 + r1) / 2
    for a in np.linspace(0, 2 * math.pi, k, endpoint=False): b.lamps.append((tuple(m[:3, :3] @ [mid * math.sin(a), y + (-.1 if back else .1), mid * math.cos(a)] + m[:3, 3]), (r1 - r0) * (3.2 if core else 3.6), (.05, .22, .55) if core else (.035, .16, .42)))
def engine():
    round_ = lambda r0, a0, a1, y0, y1, r1=None: (lambda u, v: (lambda a, r: (r * math.sin(a), y0 + (y1 - y0) * v, r * math.cos(a)))(math.radians(a0 + (a1 - a0) * u), r0 + ((r1 or r0) - r0) * v)); N = 14; cells = [(i * 360 / N + 180 / N, (i + 1) * 360 / N + 180 / N) for i in range(N)]; side = lambda a: min(abs((a - k + 180) % 360 - 180) for k in (90, 270)) < 13
    turned([(1.30, -13.95), (1.50, -13.9), (1.66, -13.3), (1.66, -9.1), (1.3, -8.9)], "black")  # the drum the cells stand on
    for a0, a1 in cells:
        m = (a0 + a1) / 2; g = 1.6
        if side(m): continue
        for y0, y1 in ((-11.98, -11.46), (-11.42, -10.94)): patch(round_(1.66, a0 + 5.5, a1 - 5.5, y0, y1), DARK[b.dice.integers(3)], 0.12, 0.03, 0.03, 4, 2)
        patch(round_(1.66, a0 + 9, a1 - 9, -11.3, -11.08), "burnt", 0.15, 0.01, 0, 3, 2)
        # Fore: a machine in a cell, with its light; aft: another; and the slanting ones at the very back.
        for y0, y1, l in ((-10.25, -9.98, 0), (-9.92, -9.42, 1), (-9.36, -9.12, 0)): patch(round_(1.66, a0 + 4, a1 - 4, y0, y1), "dark" if l else "deep", 0.16 if l else 0.05, 0.03, 0.03, 4, 2)
        lamp(round_(1.80, m - 4, m + 4, -9.82, -9.52)); patch(round_(1.66, a0 + 4, a1 - 4, -13.22, -13.02), "deep", 0.05, 0.02, 0.02, 4, 2); patch(round_(1.66, a0 + 5, a1 - 5, -12.98, -12.66), "dark", 0.14, 0.03, 0.02, 4, 2); lamp(round_(1.79, m - 4.5, m + 4.5, -12.93, -12.71))
        patch(round_(1.38, a0 + 4.5, a1 - 4.5, -14.02, -13.56, 1.66), "dark", 0.09, 0.03, 0.02, 4, 2); lamp(round_(1.44, m - 5, m + 5, -13.92, -13.66, 1.6))
    for i, (a0, a1) in enumerate(cells):  # the bars between them, from hoop to hoop
        if side(a0 + 13) and side(a0 - 13): continue
        w = 3.6; white = i % 2 == 0
        hoop(1.6, 1.93, -12.1, -10.8, "white" if white else "pale", a0 - w, a0 + w, 0.035); hoop(1.6, 1.95 if white else 1.88, -10.4, -9.1, "white" if white else "steel", a0 - w * .9, a0 + w * .9, 0.035); hoop(1.6, 1.86, -13.3, -12.5, "burnt", a0 - 2.4, a0 + 2.4, 0.03); hoop(1.32, 1.52, -14.12, -13.42, "steel", a0 - 2.6, a0 + 2.6, 0.03, 1.86)
    for n, (a0, a1) in enumerate(pieces(7, .8)):
        for r, y0, y1, mat, ch in ((2.05, -10.86, -10.36, "white", .05), (2.05, -12.54, -12.04, "white", .05), (1.93, -13.5, -13.26, "steel", .04), (1.6, -14.26, -14.06, "pale", .035)): hoop(1.4 if r > 1.7 else 1.26, r + b.dice.random() * .008, y0, y1, mat, a0, a1, ch, sides=176)
        for y in (-10.61, -12.29): 
            for a in (a0 + 3, a1 - 3): hoop(1.9, 2.075, y - .035, y + .035, "steel", a - 1, a + 1, .012)
        hoop(1.5, 2.06, -9.16, -8.86, "white", a0, a1, .05, sides=176); hoop(1.45, 2.03, -8.82, -8.5, "steel", a0, a1, .05, 1.76, sides=176)
    # Ahead: a ring of light round the mouth, and the blades that draw in.
    turned([(1.74, -8.52), (1.74, -8.46), (1.52, -8.44), (1.49, -8.5), (1.49, -8.62)], "steel", sides=96); light_ring(1.27, 1.51, -8.60); turned([(1.27, -8.66), (1.27, -8.52), (1.24, -8.5), (1.15, -8.58), (0.95, -9.2), (0.9, -9.6)], "dark", sides=96); turned([(0.95, -9.5), (0.01, -9.5)], "black", sides=48)
    turned([(0.42, -9.5), (0.42, -9.05), (0.3, -8.85), (0.2, -8.82), (0.17, -8.86)], "steel", sides=40); light_ring(.004, .18, -8.855, True)
    for i in range(22):
        t = 360 * i / 22; P = lambda u, v, t=t: (lambda r, a: (r * math.sin(a), -9.42 + .34 * v, r * math.cos(a)))(.36 + .66 * u, math.radians(t + 13 * v)); patch(P, "burnt", .012, .004, 0, 3, 2, .012)
    for i, (a0, a1) in enumerate(pieces(N, 1.0)):
        m = (a0 + a1) / 2; face = lambda a, c, r0, r1, y=-14.262: (lambda u, v: (lambda t, q: (q * math.sin(t), y, q * math.cos(t)))(math.radians(a + (c - a) * u), r0 + (r1 - r0) * v))
        if side(m): continue
        if i % 2: patch(face(m - 5, m + 5, 1.37, 1.51), "deep", .012, .006, 0, 4, 2); glow(face(m - 4, m + 4, 1.395, 1.485, -14.277), 1, .002)
        elif i in (4, 12): [patch(face(m + d - 1.1, m + d + 1.1, 1.36, 1.52), "steel", .014, .008, 0) for d in (-6, -2, 2, 6)]
    # Behind: the white ring, a wall of petals going in, the blades with their light behind them, and the small hot mouth in the middle.
    for a0, a1 in pieces(28, .8): turned([(1.26, -14.1), (1.26, -14.2), (1.23, -14.24), (1.08, -13.98), (1.04, -13.8), (1.04, -13.6), (1.3, -13.6), (1.3, -14.1)], "burnt", a0, a1, 112, True)
    for a0, a1 in pieces(14, 3): hoop(1.12, 1.17, -14.17, -14.09, "bright", a0 + 9, a1 - 9, .012)
    turned([(1.06, -13.75), (1.06, -13.2)][::-1], "burnt"); light_ring(.62, 1.05, -13.23, back=True)
    for i in range(26):
        t = 360 * i / 26; P = lambda u, v, t=t: (lambda r, a: (r * math.sin(a), -13.72 + .42 * v, r * math.cos(a)))(.58 + .47 * u, math.radians(t + 9 * v)); patch(P, S, .014, .005, 0, 3, 2, .014)
    turned([(.5, -14.02), (.55, -14.07), (.60, -14.05), (.64, -13.9), (.64, -13.3)], "bright", sides=56); turned([(.42, -13.35), (.44, -13.7), (.5, -14.02)], "burnt", sides=56); light_ring(.0, .43, -13.4, True, True); turned([(.02, -13.86), (.10, -13.8), (.2, -13.6), (.24, -13.38)], "burnt", sides=32)
    for s in (90, 270):  # the arms that hold it: two rails, and between them what drives it
        with at(roll=s - 90):
            for z in (-.42, .42):
                for y0, y1 in ((-14.3, -13.98), (-13.95, -12.13), (-12.1, -10.45), (-10.42, -8.9)): block(2.06, (y0 + y1) / 2, z, .72, y1 - y0 - .02, .13, "steel" if y1 > -12.12 else "blue", .03)
            block(1.82, -11.6, 0, .4, 5.3, .8, "black", .01); face = lambda y0, y1, x=2.02, h=.33: flat((x, y0, -h), (x, y1, -h), (x, y1, h), (x, y0, h))
            for y0, y1, kind in ((-12.05, -11.6, 1), (-11.55, -11.05, 0), (-10.98, -10.5, 1), (-10.42, -10.2, 0), (-10.14, -9.5, 1), (-9.42, -9.0, 1)):
                patch(face(y0, y1), "dark" if kind else "deep", .1 if kind else .03, .03, .03)
                if kind: patch(face(y0 + .06, y1 - .06, 2.10, .07), "black", .035, .01, 0); glow(face(y0 + .08, y1 - .08, 2.14, .05), 1, .004)
                else: louvres(face(y0 + .03, y1 - .03, 2.02, .3), 4)
            for y in (-12.08, -11.01, -10.17): block(2.1, y, 0, .5, .05, .74, S, .012)
            for y0, y1 in ((-13.98, -13.42), (-12.58, -12.12)): block(2.12, (y0 + y1) / 2, 0, .62, y1 - y0, .74, "blue", .05)
            for y, l in ((-13.3, .1), (-13.08, .16), (-12.82, .22)): block(2.02, y, 0, .3, l, .5, "deep", .02); 
            glow(face(-13.4, -12.6, 2.10, .10)); block(2.12, -13.0, -.37, .6, .86, .05, "blue", .015); block(2.12, -13.0, .37, .6, .86, .05, "blue", .015)
            # Its end, seen from behind: a plate across the ring, with a light in a frame.
            for z in (-.32, .32): block(1.72, -14.27, z, 1.36, .2, .12, S, .03)
            block(1.7, -14.2, 0, 1.3, .16, .56, "blue", .03); q = lambda x0, x1, h=.2, y=-14.28: flat((x0, y, -h), (x1, y, -h), (x1, y, h), (x0, y, h)); lamp(q(1.86, 2.3)); [patch(q(x, x + .1, .2), "steel", .03, .01, 0) for x in (1.2, 1.34, 1.48)]; patch(q(1.62, 1.8, .22), "deep", .02, .01, 0)

# ---- what lies between them: the block with the two small engines, in three rows of armour
EIGHT = [(0, .72), (1.05, .72), (1.92, .42), (2.32, -.2), (2.36, -1.08), (1.95, -1.75), (1.1, -2.28), (0, -2.38)]
def ring(k, y, d=0.0): return [np.array([x * k + (d if x else 0), y, (z + .8) * k - .8]) for x, z in EIGHT]
def rear_block():
    for k0, k1, y0, y1, th, mat in ((.80, .88, -15.95, -15.08, .13, "dark"), (.89, .96, -14.98, -14.08, .13, "dark"), (.95, 1.0, -13.96, -13.05, .13, "dark"), (.93, .95, -12.98, -12.5, .08, "deep")):
        A, B = ring(k0, y0), ring(k1, y1)
        for i in range(7):
            P = flat(A[i], A[i + 1], B[i + 1], B[i])
            if i in (0, 6): patch(P, mat, th, .035, .05)
            else: patch(part_of(P, 0, .5, 0, 1), mat, th, .035, .05) if i in (2, 4) else patch(P, mat, th, .035, .05); (patch(part_of(P, .5, 1, 0, 1), DARK[b.dice.integers(3)], th - .02, .035, .05) if i in (2, 4) else None)
            if (y0, i) in ((-15.95, 1), (-14.98, 3)): [patch(part_of(P, .3, .7, v, v + .06), "steel", th + .012, .008, 0) for v in (.3, .42, .54)]
            if (y0, i) in ((-14.98, 1), (-13.96, 3)): patch(part_of(P, .2, .8, .22, .72), "deep", th + .015, .012, 0); louvres(part_of(P, .25, .75, .27, .67), 6, "burnt", th + .03)
            if (y0, i) in ((-15.95, 3), (-13.96, 5)): patch(part_of(P, .22, .5, .3, .7), "dark", th + .02, .015, 0); [patch(part_of(P, .58, .72, v, v + .1), "steel", th + .015, .008, 0) for v in (.32, .56)]
            if th > .1 and i == 2: patch(part_of(P, .12, .38, .3, .7), "burnt", th + .02, .015, 0)
    for k, y0, y1 in ((.80, -15.1, -14.96), (.87, -14.1, -13.94), (.9, -13.07, -12.96)):  # light between the rows
        A, B = ring(k, y0), ring(k, y1)
        for i in range(7): patch(flat(A[i], A[i + 1], B[i + 1], B[i]), "deep", .01, .004, 0); i in (0, 1, 5) and glow(part_of(flat(A[i], A[i + 1], B[i + 1], B[i]), .12, .88, .1, .9), .7, .02)
def stern():
    full = lambda k, y: [p for p in ring(k, y)] + [p * (-1, 1, 1) for p in ring(k, y)[-2:0:-1]]
    core = [full(.86, -12.4), full(.84, -14.0), full(.76, -15.3), full(.745, -15.72)]; loft(core, "black", (False, False), soft=20)
    # Its face, with two mouths cut into it.
    out = np.array(full(.745, -15.72))[:, [0, 2]]; mouth = lambda s, g=0.0: [(s * .93 + x, z - .66) for x, z in round_box(.80 + g, .60 + g, .30 + g)]; f = Polygon(out).difference(Polygon(mouth(1, .04))).difference(Polygon(mouth(-1, .04)))
    with at(0, -15.72, 0, tilt=90): sheet(f, lambda x, y: 0 * x + .03, lambda x, y: 0 * x - .1, "deep", .01, False)
def small_engine():
    M = lambda g, y: [(.93 + x, y, z - .66) for x, z in round_box(.80 + g, .60 + g, max(.06, .30 + g), 6)]
    loft([M(.10, -15.6), M(.10, -15.9), M(.07, -16.0), M(.02, -16.02), M(-.04, -15.95), M(-.07, -15.75)], S, (False, False)); loft([M(-.07, -15.77), M(-.10, -15.76), M(-.10, -15.70), M(-.16, -15.1), M(-.2, -14.7)], "burnt", (False, False)); light = lambda w, h, y, m: glow(flat((.93 - w, y, -.66 - h), (.93 + w, y, -.66 - h), (.93 + w, y, -.66 + h), (.93 - w, y, -.66 + h)), m); light(.62, .42, -14.72, .6)
    N = lambda g, y: [(.93 + x, y, z - .66) for x, z in round_box(.50 + g, .32 + g, .16 + max(g, -.1), 5)]
    loft([N(.05, -15.0), N(.05, -15.5), N(.02, -15.56), N(-.03, -15.54), N(-.07, -15.35), N(-.1, -14.9)], "steel", (False, False)); light(.42, .24, -14.86, 1)
    for z in np.linspace(-1.05, -.27, 6): block(.93, -14.95, z, 1.3, .3, .035, "burnt", .01)
    for x in (.3, .6, 1.26, 1.56): block(x, -14.95, -.66, .035, .26, 1.0, "burnt", .01)

# ---- the beams from the block out to the engines, and the deck above them
def pylon():
    armoured(2.0, 5.05, -11.15, -8.9, .55, 1.02, DARK, .8, open_="rlfat"); armoured(1.9, 5.0, -12.9, -8.6, -2.02, -1.52, ("dark", "deep"), .8, open_="rlfa"); armoured(2.0, 4.95, -12.5, -8.7, -1.2, -.62, DARK, .7, open_="rlfa")
    block(3.4, -10.6, -.4, 3.2, 4.2, 1.5, "black", .02)
    for x in (2.75, 3.2, 4.15, 4.62): block(x, -12.86, -.35, .07, .1, 1.9, S, .015)
    for z0, z1, y in ((-.55, -.44, -12.95), (.44, .53, -13.0), (-1.5, -1.40, -12.98)): block(3.45, y, z0 / 2 + z1 / 2, 3.1, .22, z1 - z0, "pale" if z0 > 0 else S, .025)
    back = lambda x0, x1, z0, z1, y: flat((x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)); lamp(back(3.3, 4.05, -1.12, -.7, -12.53)); lamp(back(4.7, 5.0, -1.12, -.7, -12.53)); lamp(back(2.4, 2.7, -1.12, -.7, -12.53), .5); louvres(back(3.3, 4.05, -.3, .3, -12.72), 9); louvres(back(4.2, 4.55, -.3, .3, -12.72), 9); clad(back(2.3, 3.12, -.38, .38, -12.74), DARK, 2, 2); 
    for z, r in ((-.02, .055), (.14, .04), (-.2, .04)): pipe([(2.2, -12.8, z), (2.9, -12.9, z), (4.2, -12.9, z), (5.1, -12.8, z)], r, "burnt")
    # Ahead of the beams: pipes with light in them, over to the engines.
    for z, r, m in ((.36, .10, "steel"), (-.32, .10, "steel"), (.52, .05, "burnt"), (-.46, .05, "burnt")): pipe([(2.2, -8.35, z), (3.0, -8.25, z), (4.3, -8.3, z), (5.2, -8.6, z)], r, m, 12)
    for x0, x1 in ((2.35, 3.08), (3.3, 4.0), (4.22, 4.9)): q = flat((x1, -8.38, -.20), (x0, -8.38, -.20), (x0, -8.38, .24), (x1, -8.38, .24)); patch(q, "black", .01, .004, 0); glow(part_of(q, 0, 1, .12, .5), 1, .05); glow(part_of(q, .1, .9, .62, .86), .7, .05)
    for x in (2.24, 3.19, 4.11, 5.0): block(x, -8.28, .02, .12, .5, 1.05, "dark", .03)
    # White over it: from the block to the engine's cage.
    slab([(-12.35, 1.55, .5), (-11.2, 1.55, .58), (-11.35, 2.3, .62), (-11.45, 2.75, .64), (-11.6, 4.0, .5), (-11.7, 5.2, .3), (-12.95, 5.12, .32), (-12.55, 4.55, .42), (-12.72, 4.05, .49), (-12.55, 2.75, .6), (-12.2, 2.2, .6)], (), [[(-14, 2.72), (-10, 2.72)], [(-14, 4.08), (-10, 4.08)], [(-11.95, 2.72), (-11.95, 5.4)]], .16, foot=None, holes=[[(-12.55, 4.14), (-12.55, 4.5), (-12.02, 4.46), (-12.02, 4.14)]])

# ---- white blades that rise to the back
def blade(top, low, mats):
    """`top`: its upper face, from the tip on; `low`: the same corners where it stands. White above and inside, dark behind."""
    n = len(top); clad(flat(*top), "white", 1, 3, .02, .02, .02, .008, None, uneven=.5); emit([*top, *low], [(0, 1, 2, 3)] + [(4 + i, 4 + (i + 1) % 4, (i + 1) % 4, i) for i in range(4)], "black")
    for i in range(n): a, c = top[i], top[(i + 1) % n]; e, g = low[i], low[(i + 1) % n]; clad(flat(e, g, c, a), mats[i], 3 if np.linalg.norm(np.subtract(a, c)) > 1.5 else 1, 1 if mats[i] == "white" else 2, .02, .018, .02, .01, None)
def tail():
    blade([(2.08, -11.1, 3.08), (2.62, -11.0, 3.08), (2.42, -6.75, 1.62), (1.62, -6.4, 1.84)], [(1.45, -8.9, 1.42), (2.42, -9.0, 1.3), (2.38, -6.6, 1.2), (1.55, -6.3, 1.3)], ("dark", "dark", "white", "white"))
    blade([(5.17, -11.12, 1.65), (5.68, -11.0, 1.65), (4.42, -9.05, 1.26), (3.35, -9.0, 1.27)], [(4.4, -10.1, 1.02), (5.0, -10.0, 1.02), (4.35, -8.95, 1.02), (3.3, -8.9, 1.02)], ("dark", "dark", "white", "white"))
    slab([(-11.15, 3.6, 1.2), (-10.92, 4.2, 1.14), (-9.62, 3.3, 1.24), (-8.9, 2.55, 1.32), (-9.9, 2.5, 1.27)], (), [[(-10.45, 2.6), (-10.2, 4.0)]], .2)
    slab([(-9.05, 3.3, 1.27), (-9.05, 4.42, 1.26), (-7.75, 3.45, 1.36), (-6.4, 2.5, 1.45), (-6.55, 2.36, 1.5), (-9.0, 2.47, 1.32)], (), [[(-9.2, 3.38), (-6.4, 2.38)], [(-7.75, 2.2), (-7.75, 3.6)]], .3)
def deck():
    armoured(-.78, .78, -13.72, -8.9, .55, 1.38, DARK, .75, "trla", open_="rl"); q = flat((-.62, -13.78, .78), (.62, -13.78, .78), (.62, -13.78, 1.3), (-.62, -13.78, 1.3)); patch(q, "burnt", .02, .02, 0); [lamp(part_of(q, u, u + .28, .2, .8)) for u in (.06, .36, .66)]
    for y in np.arange(-13.2, -9.4, .62): block(0, y, 1.45, .7, .3, .05, "steel", .015); block(0, y, 1.48, .5, .12, .05, "burnt", .012)

# ---- the body, dark, from the engines to the prow
ROWS = [(-12.4, 1.0, 1.30, 2.0, .6, -1.3, 1.6, -2.1), (-8.9, .9, 1.30, 2.1, .5, -1.3, 1.7, -2.12), (-6.0, 1.0, 1.5, 2.2, .6, -1.3, 1.8, -2.12), (-3.0, 1.1, 1.2, 2.1, .5, -1.2, 1.9, -2.12), (-.6, 1.2, .72, 2.0, .35, -1.2, 1.9, -2.12), (2.0, 1.2, .55, 1.95, .2, -1.2, 1.85, -2.12), (4.4, 1.15, .22, 1.7, -.05, -1.2, 1.7, -2.12), (7.0, .85, -.32, 1.2, -.45, -1.2, 1.3, -2.12), (9.3, .5, -.95, .85, -1.0, -1.35, .9, -2.0)]
def body():
    line = lambda q: [(0, q[0], q[2]), (q[1], q[0], q[2]), (q[3], q[0], q[4]), (q[3], q[0], q[5]), (q[6], q[0], q[7])]
    for n, (p, q) in enumerate(zip(ROWS, ROWS[1:])):
        A, B = line(p), line(q); k = max(2, round((q[0] - p[0]) / .85))
        for i in range(4):
            if i == 0 and -1 < p[0] < 7: patch(flat(A[0], A[1], B[1], B[0]), "deep", .01, .004, 0); continue
            if i == 2 and p[0] < 2: works(flat(A[i], A[i + 1], B[i + 1], B[i]), .8); continue
            clad(flat(A[i], A[i + 1], B[i + 1], B[i]), DARK, 2 if i in (1, 2) else 1, k, .04, .016, .03, .03)
    q = line(ROWS[-1]); patch(flat(*[(x, y, z) for x, y, z in ((0, 9.3, -1.95), (.85, 9.3, -1.95), (.85, 9.3, -1.0), (0, 9.3, -1.0))][::-1]), "deep", .02, .01, 0)
    # Along its flank, where one sees in between the white: pipes, and lights in their frames.
    for y0, y1, z, m in ((-8.0, -7.1, .02, 1), (-6.9, -6.0, .02, 1), (-5.6, -4.8, .6, .5), (-1.4, -.6, .1, 1), (2.9, 3.7, -.3, .5)): lamp(flat((2.24, y0, z - .16), (2.24, y1, z - .16), (2.24, y1, z + .16), (2.24, y0, z + .16)), m)
    for z, d, m in ((-.34, .05, "burnt"), (-.48, .04, "steel"), (-.6, .05, "burnt")): pipe([(2.22 + d, y, z) for y in (-8.6, -7, -5, -4.2)], d, m)
    K = [(-10.6, 1.0, .95), (-9.6, 1.15, .95), (5.6, 1.15, .95), (6.35, 1.05, .8)]  # the keel under it
    for (y0, a0, c0), (y1, a1, c1) in zip(K, K[1:]):
        n = max(1, round((y1 - y0) / 1.3)); lo = [-3.04 + (.5 if y < -10 else .0) + (.35 if y > 6 else 0) for y in (y0, y1)]; clad(flat((c0, y0, lo[0]), (c1, y1, lo[1]), (a1, y1, -2.1), (a0, y0, -2.1)), DARK, n, 1, .04, .02, .035); clad(flat((0, y0, lo[0]), (0, y1, lo[1]), (c1, y1, lo[1]), (c0, y0, lo[0])), DARK, n, 1, .04, .02, .035)
        if n > 3: [glow(flat((c0 + .1, y, -2.66), (c0 + .1, y + .9, -2.66), (c0 + .14, y + .9, -2.5), (c0 + .14, y, -2.5)), .8, .03) for y in (-1.9, -.95)]
    patch(flat((.8, 6.36, -2.68), (0, 6.36, -2.68), (0, 6.36, -2.1), (1.04, 6.36, -2.1)), "dark", .03, .02, 0); patch(flat((0, -10.61, -2.54), (.95, -10.61, -2.54), (1.0, -10.61, -2.1), (0, -10.61, -2.1)), "dark", .03, .02, 0)

# ---- the wings and the two prongs: a dark body with a band of machines round its edge, and white armour over it
EDGE = [(-3.75, 6.45), (-2.2, 6.3), (1.0, 5.55), (4.2, 4.75), (5.6, 4.3), (7.4, 3.7), (8.4, 3.3), (9.3, 3.05), (11.0, 2.55), (13.0, 1.95), (14.0, 1.65), (15.4, 1.05), (15.95, .6)]
INNER = [(15.3, .5), (11.0, .62), (10.2, .75), (9.35, .9)]
LOW = [(-4, 1.5, -2.12), (-4, 6.5, -2.10), (0, 5.8, -2.16), (0, 1.5, -2.14), (4, 4.8, -2.26), (5, 1.5, -2.2), (9, 3, -2.42), (9, .8, -2.35), (13, 2, -2.56), (13, .5, -2.55), (16, .5, -2.45), (16, 1.0, -2.45)]
HIGH = [(-3.8, 2.0, -.45), (-3.8, 3.0, -.55), (-3.8, 4.6, -.95), (-3.8, 6.45, -1.68), (-2.2, 6.3, -1.60), (0, 2.0, -.45), (0, 3.2, -.42), (0, 4.4, -.75), (1, 5.55, -1.5), (3, 2, -.8), (3, 3.6, -.9), (3, 4.5, -1.15), (4.2, 4.75, -1.5), (5, 2.3, -.72), (5.6, 4.3, -1.52), (7, 1.7, -.55), (7, 3.1, -1.0), (7.4, 3.7, -1.5), (9, 1.1, -.62), (9, 2.4, -1.05), (9.3, 3.05, -1.5), (11, .62, -1.05), (11, 1.85, -1.3), (11, 2.55, -1.62), (13, .55, -1.5), (13, 1.5, -1.72), (13, 1.95, -1.9), (14, 1.65, -2.2), (15.95, .6, -2.4), (15.3, .5, -2.38)]
def band(a, c, z0, z1, shine):
    """Machines in a row, from a to c (y, x), in the gap between what is above and below."""
    a, c = np.array([a[1], a[0]], float), np.array([c[1], c[0]], float); long = np.linalg.norm(c - a); n = max(1, round(long / .42)); t = b.parted(n, .5); w = lambda k, z: (*(a + (c - a) * k), z)
    P = flat(w(0, z0), w(1, z0), w(1, z1), w(0, z1)); patch(P, "black", 0, 0, 0)
    for s0, s1 in shine:
        lo, hi = max(s0, min(a[1], c[1])), min(s1, max(a[1], c[1])); u = lambda y: (y - a[1]) / (c[1] - a[1])
        if hi - lo > .15: q = part_of(P, u(lo), u(hi), 0, 1); patch(q, "dark", .02, .01, 0); glow(part_of(q, .01, .99, .34, .66), 1, .06, k=(13, 5)); glow(part_of(q, .01, .99, .08, .16), .6, .06, False, (13, 3)); [patch(part_of(q, x - .012, x + .012, 0, 1), "deep", .1, .01, 0) for x in np.linspace(0, 1, 2 + round((hi - lo) / .8))]
    for i in range(n):
        q = part_of(P, t[i], t[i + 1], 0, 1); m = (a + (c - a) * (t[i] + t[i + 1]) / 2)[1]; kind = 9 if any(s0 - .1 < m < s1 + .1 for s0, s1 in shine) else int(b.dice.integers(6))
        if kind == 9: continue
        elif kind == 0: louvres(lambda u, v, q=q: q(v, u), 5, "burnt", .1)
        elif kind == 1: patch(q, "dark", .16, .03, .05); glow((lambda u, v, q=q: np.add(q(.25 + .5 * u, .36 + .28 * v), np.cross(np.subtract(q(1, 0), q(0, 0)), (0, 0, 1)) / np.linalg.norm(np.subtract(q(1, 0), q(0, 0))) * .165)))
        elif kind == 2: patch(q, "deep", .1, .03, .06); patch(part_of(q, .2, .8, .55, .9), "steel", .13, .015, 0); patch(part_of(q, .2, .8, .12, .45), "burnt", .13, .015, 0)
        elif kind == 3: [patch(part_of(q, u, u + .2, 0, 1), "steel", .14, .02, 0) for u in (.08, .4, .72)]
        else: patch(q, DARK[b.dice.integers(3)], .06 + .1 * b.dice.random(), .03, .05)
def wing():
    low, high = b.surface(LOW), b.surface(HIGH); whole = Polygon([(x, y) for y, x in [(-3.75, 1.7), *EDGE, *INNER, (9.2, 1.0), (7, 1.0), (4, 1.4)]]).buffer(0); grid = [[(y, 0), (y + .35 * (-1) ** i, 7)] for i, y in enumerate((-2.3, -.7, .9, 2.4, 3.9, 5.5, 7.1, 8.6, 10.2, 11.8, 13.3, 14.6))]
    def plates(shape, up, down, mat, cuts, lift=0.0, ch=.02, gap=.03):
        parts = [shape]
        for c in cuts: parts = [g for p in parts for g in b.split(p, b.LineString([(x, y) for y, x in c])).geoms]
        for p in parts: k = b.dice.random() * .02; sheet(p.buffer(-gap / 2, join_style="mitre"), lambda x, y, k=k: up(x, y) + lift + k, down, mat if isinstance(mat, str) else mat[b.dice.integers(len(mat))], ch)
    sheet(whole.buffer(-.34, join_style="mitre"), lambda x, y: high(x, y) - .06, lambda x, y: low(x, y) + .06, "black", .01)
    plates(whole, high, lambda x, y: high(x, y) - .13, DARK, [*grid, [(-4, 4.4), (1, 4.6), (8, 2.6), (13, 1.3), (17, .8)], [(-4, 3), (3, 3.0), (9, 1.7), (13, .9), (17, .6)]])
    with at(roll=180):  # (its belly, laid on from below)
        under = Polygon([(-x, y) for x, y in np.array(whole.exterior.coords)]).buffer(0); neg = lambda f: (lambda x, y: -f(-np.asarray(x), y)); up = neg(low); plates(under, up, lambda x, y: up(x, y) - .16, ("dark", "dark", "deep"), [[(y, 0), (y - .3 * (-1) ** i, -7)] for i, y in enumerate((-1.9, .2, 2.6, 4.7, 6.9, 9.0, 11.2, 13.4))] + [[(-4, -3.9), (4, -3.3), (12, -1.3), (17, -.7)]])
    for x, y, w, l in ((3.1, -1.3, .5, .7), (2.7, .8, .4, .8), (4.3, 1.6, .35, .7), (3.0, 4.6, .3, .8), (5.2, -.6, .4, .5)):
        z = float(high(np.array([x]), np.array([y]))[0]); gx, gy = (float(high(np.array([x + .1]), np.array([y]))[0]) - z) / .1, (float(high(np.array([x]), np.array([y + .1]))[0]) - z) / .1; q = lambda a, c: (x + a, y + c, z + gx * a + gy * c + .03); f = flat(q(-w / 2, -l / 2), q(w / 2, -l / 2), q(w / 2, l / 2), q(-w / 2, l / 2)); patch(f, "deep", .02, .012, 0); louvres(part_of(f, .12, .88, .1, .9), 6, "burnt", .045)
    rim = np.array([(x, y) for y, x in [(-3.75, 2.1), *EDGE, *INNER]]); inside = [(p[1], p[0]) for p in b.pushed(rim, .2)]; inside[0] = (-3.55, 2.1); inside[-1] = (9.35, 1.1)
    for a, c in zip(inside, inside[1:]):
        x, y = np.array([a[1], c[1]]), np.array([a[0], c[0]]); z0, z1 = float(low(x, y).max()) + .15, float(high(x, y).min()) - .12
        if z1 - z0 > .12: band(a, c, z0, z1, ((5.9, 7.1), (9.7, 12.5)) if c[0] > a[0] else ())
def armour():
    wide = slab([(-3.8, 2.4, -.36), (-2.9, 2.45, -.1), (-1.8, 2.6, -.06), (0, 3.1, -.19), (1.2, 3.5, -.28), (3, 3.5, -.64), (4.4, 3.0, -.8), (5.2, 2.4, -.38), (7, 1.75, -.27), (8.5, 1.25, -.28), (10.2, .75, -.66), (10.45, 1.1, -.66), (13, .95, -1.2), (15.95, .6, -2.26), (15.5, 1.0, -2.2), (14, 1.7, -2.06), (13, 1.6, -1.42), (11, 1.9, -1.0), (9, 2.55, -.74), (6.9, 3.4, -1.08), (6.6, 3.9, -1.3), (5.5, 4.4, -1.3), (4, 4.75, -1.24), (3, 4.5, -.92), (.1, 4.45, -.52), (-.3, 5.0, -.83), (-2.1, 6.3, -1.38), (-3.65, 6.5, -1.62), (-3.0, 5.0, -.85), (-2.75, 4.0, -.5), (-3.1, 3.6, -.45), (-3.55, 3.0, -.37)],
        [(-1, 4.2, -.45), (1.5, 4.0, -.5), (3, 4.0, -.72), (5, 3.4, -.7), (7, 2.5, -.5), (9, 1.8, -.45), (11, 1.4, -.8), (13, 1.3, -1.28), (-2.5, 5.2, -.92)],
        [[(-4.4, 5.75), (-3.2, 5.65), (-.2, 3.95), (2.2, 3.95), (4.9, 3.5), (8, 2.2), (13.1, 1.3), (17, .8)], [(-.4, 2.6), (-2.6, 7)], [(4.9, 2), (2.5, 5.4)], [(10.4, .3), (7.8, 4)], [(14.0, .2), (12.6, 3)]], .22, hatches=((-1.2, 3.5, .42, .2, 95), (5.75, 2.55, .42, .2, 112)), holes=[[(-2.85, 2.9), (-2.75, 3.75), (-2.1, 3.95), (-2.1, 3.0)], [(6.95, 2.05), (6.85, 2.35), (7.45, 2.2), (7.5, 1.95)], [(9.15, 1.4), (9.05, 1.62), (9.7, 1.5), (9.75, 1.32)], [(11.6, 1.05), (11.6, 1.2), (12.2, 1.18), (12.2, 1.04)]])
    side = slab([(-6.05, 1.2, 1.83), (-5, 1.74, 1.45), (-4, 1.8, 1.45), (-2.5, 2.4, .8), (-1.8, 2.55, .66), (0, 2.6, .6), (1, 2.5, .6), (2.95, 2.25, .42), (2.95, 1.85, .45), (1.7, 1.75, .88), (1.5, 1.5, .96), (0, 1.62, 1.0), (-1.5, 1.8, .9), (-2, 1.7, 1.0), (-3, 1.36, 1.46)], [(-1, 2.1, .85), (1, 2.0, .88), (-3.5, 1.7, 1.38)], [[(-1.6, 1.3), (-2.9, 2.9)], [(1.9, 1.3), (.2, 3)]], .42, hatches=((-.6, 2.1, .4, .2, 90),), ch=.035, holes=[[(-3.5, 1.72), (-3.42, 1.95), (-2.95, 2.02), (-3.0, 1.78)]])
    slab([(-2.95, 2.3, .12), (-2.75, 2.8, .0), (.6, 3.05, -.02), (1.1, 2.6, .1), (-.6, 2.45, .16)], (), [[(-1.2, 2), (-1.0, 4)]], .14)
    slab([(4.2, 1.72, .16), (7.1, 1.28, -.3), (9.45, .62, -.86), (9.4, .34, -.82), (7.2, .98, -.2), (4.4, 1.36, .28)], (), [[(5.9, 0), (6.1, 2)], [(7.9, 0), (8.05, 2)]], .16)
    for x, y, t, k in ((4.08, -2.75, 100, 0), (2.62, -2.6, 10, 1), (3.5, -.2, 95, 2), (3.75, 2.24, 88, 1), (2.5, 6.4, 112, 1), (1.7, 9.95, 105, 1), (1.05, 13.4, 95, 2)): sign(wide, x, y, t, k)
    for x, y, t, k in ((1.62, -4.4, 90, 0), (2.0, 1.32, 80, 1)): sign(side, x, y, t, k)
def spine():
    top = [(-8.25, 0, 1.55), (-8.2, .5, 1.6), (-7.95, .85, 1.68), (-7.85, 1.12, 1.58), (-6, 1.18, 1.84), (-3, 1.33, 1.5), (-1.2, .45, 1.45), (-.85, 0, 1.3)]; hole = [(-7.05, 0), (-6.5, .65), (-5.9, .74), (-3.4, .56), (-2.2, 0)]
    slab([*top, *[(y, x, z) for (y, x), z in zip(hole[::-1], (1.6, 1.68, 1.8, 1.86, 1.94))]], (), [[(-7.4, -.1), (-7.4, .05), (-7.7, 2)], [(-5.2, .3), (-3.6, 2)]], .34, ch=.035)
def ring_up(r0, r1, z):
    from build import at as at_
    with at_(0, -5.3, 0, tilt=90): light_ring(r0, r1, z, n=64)
def sign(high, x, y, turn, kind):
    """A small sign painted on: hatching, a few lines nobody reads from here, an arrow."""
    a, c = math.cos(math.radians(turn)), math.sin(math.radians(turn)); P = lambda u, v, big=.7: (lambda X, Y: (X, Y, float(high(np.array([X]), np.array([Y]))[0]) + .026))(x + (u * a - v * c) * big, y + (u * c + v * a) * big); bar = lambda u0, v0, u1, v1, mat, lean=0.0: patch(lambda u, v: P(u0 + (u1 - u0) * u + lean * v, v0 + (v1 - v0) * v), mat, .002, 0, 0, deep=.004)
    if kind == 0: [bar(q * .055, 0, q * .055 + .03, .06, "amber", .03) for q in range(7)]
    elif kind == 1: [bar(0, -q * .03, [.26, .2, .23, .12][q], -q * .03 + .012, "ink") for q in range(4)]; bar(-.08, -.09, -.03, .012, "red")
    else: bar(0, 0, .03, .16, "ink"); bar(-.035, .16, .065, .175, "ink"); bar(-.015, .175, .045, .2, "ink")
def middle():
    # The disc in the middle of its back, and the machinery round it.
    round_ = lambda r, z, n=48: [(r * math.sin(a), -5.3 - r * math.cos(a), z) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    loft([round_(.98, 1.4), round_(.98, 1.86), round_(.95, 1.9), round_(.86, 1.92), round_(.83, 1.88)], "steel", (False, False)); loft([round_(.84, 1.87), round_(.76, 1.87)], "deep", (False, False)); ring_up(.76, .84, 1.885); loft([round_(.77, 1.84), round_(.77, 1.93), round_(.74, 1.96), round_(.5, 2.03), round_(.25, 2.05)], "deep", (False, True))
    for i in range(12):
        a = math.radians(i * 30 + 15); q = lambda r, d, z: (r * math.sin(a + d), -5.3 + r * math.cos(a + d), z); patch(flat(q(.7, -.22, 1.965), q(.7, .22, 1.965), q(.32, .2, 2.045), q(.32, -.2, 2.045)), "dark" if i % 3 else "steel", .02, .01, .015)
    for y in (-6.75, -6.45, -3.95, -3.5, -3.05, -2.65): block(0, y, 1.5, max(.3, 1.0 - abs(y + 5.3) * .25), .2, .16, "burnt", .03)
def guns():
    y = 1.0; armoured(4.62, 5.18, .6, 3.0, -2.5, -2.02, ("dark", "deep"), .5, "rlfab"); block(4.9, 1.8, -2.55, .3, 1.8, .1, "steel", .03)
    with at(4.9, 0, -2.26):
        turned([(.17, 2.9), (.17, 3.25), (.13, 3.32), (.13, 3.9), (.1, 3.95)], "steel", sides=24); turned([(.085, 3.9), (.085, 5.75)], "burnt", sides=20); turned([(.06, 5.7), (.12, 5.74), (.12, 6.3), (.1, 6.36), (.06, 6.36), (.05, 6.0)], "steel", sides=24)
        for q in (4.3, 4.6, 4.9, 5.2): turned([(.08, q - .05), (.13, q - .03), (.13, q + .03), (.08, q + .05)], "steel", sides=20)
        for a in (0, 120, 240): x, z = .16 * math.sin(math.radians(a)), .16 * math.cos(math.radians(a)); pipe([(x, 3.0, z), (x, 5.76, z)], .022, "burnt", 6)

# ---- the glass over those who fly it
SILL = [(-.9, .98, .98, 1.30), (.2, 1.1, .82, 1.34), (1.0, 1.13, .70, 1.38), (2.0, 1.14, .56, 1.38), (3.0, 1.12, .42, 1.30), (4.0, 1.07, .27, 1.16), (5.0, .98, .10, .95), (6.0, .84, -.08, .66), (7.0, .64, -.28, .27), (8.0, .36, -.50, -.18), (8.65, .10, -.62, -.52)]
def dome():
    from scipy.interpolate import PchipInterpolator
    k = np.array(SILL); w, lo, hi = (PchipInterpolator(k[:, 0], k[:, i]) for i in (1, 2, 3)); P = lambda y, a, out=0.0: ((w(y) + out) * math.sin(a), y, lo(y) + (hi(y) - lo(y) + out) * math.cos(a) ** .9 if math.cos(a) > 1e-9 else lo(y)); skin = lambda y0, y1, a0, a1, out=0.0: (lambda u, v: P(y0 + (y1 - y0) * v, a0 + (a1 - a0) * u, out)); R = math.pi / 2
    for y0, y1 in ((-.9, 0), (0, .95)): [patch(skin(y0, y1, a, c, .02), "dark" if i % 2 else "deep", .05, .016, .025, 6, 3) for i, (a, c) in enumerate(((-R, -.55), (-.55, .55), (.55, R)))]
    ys, an = np.linspace(1.0, 8.65, 26), np.linspace(-R, R, 25); emit([P(y, a) for y in ys for a in an], [(i * 25 + j, i * 25 + j + 1, i * 25 + j + 26, i * 25 + j + 25) for i in range(25) for j in range(24)], "glass", soft=60, part="glass", tone=1)
    for y, d in ((1.0, .1), (3.1, .05), (5.4, .06), (7.2, .06)): patch(skin(y - d, y + d, -R, R, .0), "steel", .045, .014, 0, 16, 2, .05)
    for s in (-1, 1): patch(skin(1.0, 8.6, s * R - .07 if s > 0 else -R, R if s > 0 else -R + .07), "steel", .04, .012, 0, 2, 20, .05); patch(skin(1.0, 7.2, s * .5 - .03, s * .5 + .03), "steel", .03, .01, 0, 2, 16, .04)
    # Inside: a dark tub, and light along its sides.
    for s in (-1, 1):
        pipe([(s * (float(w(y)) - .09), y, float(lo(y)) + .07) for y in np.linspace(1.3, 6.9, 14)], .012, "steel", 6); [glow(flat(*[(s * (float(w(y)) - .16 + d), y, float(lo(y)) + .075 + d * .3) for y, d in ((y0, 0), (y0, .06), (y0 + 1.3, .06), (y0 + 1.3, 0))][::1 if s > 0 else -1]), 1, .0) for y0 in (1.3, 2.75, 4.2, 5.65)]; pipe([(s * (float(w(y)) - .12), y, float(lo(y)) + .02) for y in np.linspace(1.2, 7.2, 14)], .04, "steel", 8)
    clad(flat((-.85, 1.2, .50), (.85, 1.2, .50), (.75, 5.6, .02), (-.75, 5.6, .02)), DARK, 3, 5, .02, .01, .02, .01); patch(flat((.95, 1.1, .4), (-.95, 1.1, .4), (-.8, 1.1, 1.2), (.8, 1.1, 1.2)), "deep", .02, .01, 0)
    crew = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "flyer.npz"))  # (the two who fly it, whom he found too: soldier.py)
    for s in (-1, 1):
        b.made.append((crew["at"] / 2000 + [s * .5, 3.05, .27], crew["n"] / 127, crew["faces"].astype(int), np.concatenate([crew["look"][:, :5] / 255 * [1, 1, 1, 1, 1], np.zeros((len(crew["at"]), 1))], 1), "rest"))
        x = s * .5; block(x, 2.62, .72, .52, .13, .72, "burnt", .05); block(x, 2.6, 1.12, .3, .12, .14, "deep", .04); [block(x + d * .3, 2.98, .50, .07, .62, .07, "steel", .02) for d in (-1, 1)]
        q = flat((x - .36, 3.95, .46), (x + .36, 3.95, .46), (x + .36, 4.12, .82), (x - .36, 4.12, .82)); patch(q, "deep", .05, .02, 0); [glow(part_of(q, u, u + .27, .2, .85), .45, .056, False) for u in (.06, .37, .68)]; block(x, 4.35, .5, .74, .45, .3, "dark", .05); pipe([(x, 3.7, .35), (x, 3.6, .62)], .025, "steel", 8)

b.MATS["glass"] = ((.02, .05, .075), .1, .2, 0, 0)
there = lambda x, y, z: [round(v / b.METRES, 4) for v in (x, z, -y)]
TABLE = {"long": 5.0, "soot": [1.15, 2.6], "glow": 6.0, "engines": [{"at": there(k * x, y, z), "r": r, "long": l} for x, y, z, r, l in ((6.93, -14.0, -.93, .15, 2.03), (.93, -15.3, -.66, .085, 1.25)) for k in (1, -1)], "muzzles": [[0.7656, -0.35, -1.0], [-0.7656, -0.35, -1.0]]}
with twice():
    with at(6.93, 0, -.93): engine()
    small_engine(); rear_block(); pylon(); tail(); body(); wing(); armour(); spine(); guns()
stern(); deck(); middle(); dome()
b.save("orionis", sys.argv[1], TABLE, "quick" in sys.argv)
