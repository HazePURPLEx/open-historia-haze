"""The Cruiser, built plate by plate as the Orionis is, by the same hands: white armour in long sweeps over dark polished works, and engines in cages of hoops. Its outline, and where everything sits on it, were measured off the one
out of the armada he found. Written in lengths of three metres; it is 180 m long.
python cruiser.py <out folder> [quick]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, numpy as np
from shapely.geometry import Polygon
import build as b
from build import at, twice, works, patch, glow, pane, flat, part_of, clad, sheet, slab, block, armoured, loft, turned, hoop, pieces, pipe, emit
b.MATS.update({"white": ((.80, .815, .84), .26, 0, 0, .025), "pale": ((.66, .69, .73), .36, .1, 0, .05), "dark": ((.115, .125, .15), .17, .85, 0, .25), "deep": ((.15, .16, .185), .38, .7, 0, .2), "steel": ((.52, .55, .60), .24, .95, 0, .08), "bright": ((.74, .77, .82), .16, 1, 0, .05), "black": ((.05, .054, .062), .6, .3, 0, 0), "blue": ((.17, .20, .25), .2, .9, 0, .08), "burnt": ((.25, .235, .235), .32, .95, 0, .15), "red": ((.75, .12, .07), .5, 0, 0, .05), "grey": ((.45, .48, .51), .36, .3, 0, .14), "slate": ((.33, .355, .385), .32, .45, 0, .16), "orange": ((.91, .467, .18), .45, 0, 0, .04),
    "side": (b.SIDE, .3, 0, 0, 0), "blaze": ((.45, .75, 1.0), .5, 0, .8, 0), "warm": ((.80, .91, 1.0), .5, 0, .42, .12), "cool": ((.62, .82, 1.0), .5, 0, .42, .1)})
DARK, GREY = ("dark", "dark", "deep"), ("grey", "grey", "slate", "slate", "deep"); U = 3.0; b.stack[0] = np.diag([U, U, U, 1.0]); b.EDGE, b.GAP, b.STEP, b.SWEEP, b.ROUND, b.SEAM, b.SMALL = .8, .8, .8, .45, 5, .014, 1.5
length = lambda P: (np.linalg.norm(np.subtract(P(1, .5), P(0, .5))), np.linalg.norm(np.subtract(P(.5, 1), P(.5, 0))))
def deck(P, rows=1, share=.7, w=.55, h=.26, gap=.32, frame=True):
    """Rows of lit windows over a surface, u along them: two metres each, some of them dark, in groups as rooms are."""
    lu, lv = length(P); n = int(lu / (w + gap)); on = True
    if n < 1: return
    for r in range(rows):
        v0 = (r + .5) / rows - h / lv / 2; v1 = v0 + h / lv
        if frame: patch(part_of(P, 0, 1, max(0, v0 - .1 / lv), min(1, v1 + .1 / lv)), "deep", .03, .02, 0)
        if b.FAR: continue
        for i in range(n):
            on = b.dice.random() < share if b.dice.random() < .45 else on
            if on: u = (i + .5) / n; pane(part_of(P, u - w / lu / 2, u + w / lu / 2, v0, v1), "cool" if b.dice.random() < .16 else "warm", .045)
def lamp(P, much=1.0): patch(P, "deep", .08, .02, .03); glow(part_of(P, .1, .9, .2, .8), much, .09, False)

# ---- the hull: how wide and how high it is along its length. (y; half its width on top, its height there; its width at the waterline; its belly's half width, and how low that lies)
HULL = np.array([(30, .5, -4.0, 1.0, .5, -5.3), (29, 1.0, -3.6, 1.9, 1.0, -5.7), (24, 2.0, -2.95, 3.4, 1.9, -6.4), (18, 2.9, -2.35, 4.7, 2.8, -7.0), (12, 3.6, -1.9, 5.7, 3.4, -7.4), (5.4, 4.0, -1.5, 6.4, 3.8, -7.8), (0, 4.2, -.5, 6.6, 3.9, -8.0), (-6, 4.2, .5, 6.6, 4, -8.2), (-14, 4.0, .5, 6.4, 4, -8.2), (-20, 3.6, -.9, 6.2, 3.9, -8.2), (-26, 3.2, -1.5, 5.8, 3.6, -8.1)])[::-1]
sec = lambda y: [np.interp(y, HULL[:, 0], HULL[:, k]) for k in range(1, 6)]
UP, DOWN = -4.05, -4.95  # the trench along its waterline, all round the ship
def hull(ys=(-26, -23, -20, -17, -14, -10, -6, -3, 0, 2.7, 5.4, 8.7, 12, 15, 18, 21, 24, 26.5, 29), fore=5.4, plate=1.6, rows=0):
    """From one of `ys` to the next. Before `fore` white armour lies over it (so only what stands open there is made); behind it is plated grey, with `rows` of windows in its slope."""
    for y0, y1 in zip(ys, ys[1:]):
        (a0, z0, w0, c0, d0), (a1, z1, w1, c1, d1) = sec(y0), sec(y1); q = lambda p0, p1, r0, r1: flat((p0[0], y0, p0[1]), (r0[0], y0, r0[1]), (r1[0], y1, r1[1]), (p1[0], y1, p1[1])); k = max(1, round((y1 - y0) / plate))
        top = q((0, z0 - .28), (0, z1 - .28), (a0, z0 - .06), (a1, z1 - .06)); slope = q((a0, z0 - .06), (a1, z1 - .06), (w0, UP), (w1, UP))
        if y0 >= fore: works(part_of(top, 0, .5, 0, 1), 1.1); patch(part_of(top, .5, 1, 0, 1), "black", 0, 0, 0); patch(slope, "black", 0, 0, 0)
        else: clad(top, GREY, 3, k, .05, .03, .03, .06); works(part_of(slope, 0, .22, 0, 1), 1.0); clad(part_of(slope, .22, .62 if rows else 1, 0, 1), GREY, 1 if rows else 2, k, .06, .03, .03, .08); rows and (deck(lambda u, v, P=slope: P(.94 - .3 * v, u), rows, .7), clad(part_of(slope, .95, 1, 0, 1), GREY, 1, k, .06, .03, .03, .08))
        # The trench: two floors of windows and machines, set in under the armour.
        t = flat((w0 - .42, y0, DOWN), (w1 - .42, y1, DOWN), (w1 - .42, y1, UP), (w0 - .42, y0, UP)); patch(t, "black", 0, 0, 0)
        for x0, x1, z in ((w0, w1, UP), (w0, w1, DOWN)): s = 1 if z == DOWN else -1; f = flat((x0 - .42, y0, z), (x0 + .02, y0, z), (x1 + .02, y1, z), (x1 - .42, y1, z)); patch(f if s > 0 else (lambda u, v, f=f: f(1 - u, v)), "deep", .0, 0, 0)
        kind = int(b.dice.integers(3)) if ys[0] + 2 < y0 < ys[-1] - 3 else 1
        if kind == 1: works(part_of(t, 0, .4, 0, 1), .8); deck(part_of(t, .42, 1, .05, .95), 2, .75)
        elif kind == 2: deck(part_of(t, 0, .7, .05, .95), 2, .7); works(part_of(t, .72, 1, 0, 1), .7)
        else: lamp(part_of(t, .06, .94, .32, .68)); deck(part_of(t, .02, .98, .72, 1), 1, .6, h=.2)
        low = q((w0, DOWN), (w1, DOWN), (c0, d0), (c1, d1)); belly = q((c0, d0), (c1, d1), (0, d0 - .25), (0, d1 - .25))
        [patch(low, 'black', 0, 0, 0), clad(belly, GREY, 2, max(1, k // 2), .05, .03, .03, .08) if rows else patch(belly, 'black', 0, 0, 0)] if y0 >= fore else [clad(low, GREY, 2, k, .06, .03, .03, .04), clad(belly, GREY, 2, k, .05, .03, .03, .08)]
        if y0 < fore: deck(part_of(low, .30, .36, .04, .96) if False else (lambda u, v, low=low: low(.42 - .1 * v, u)), 1, .5)
def across(line, z, step=.0): return [(y, x, z(y, x)) for y, x in line]
# How the armour lies over it: from the waterline up, swelling a little between.
def shell(y, x):
    a, z, w, *_ = sec(y)
    if x <= a: return z + .34 - .10 * (x / a) ** 2
    t = min(1, (x - a) / max(.2, w - a)); return z + .24 + (UP + .10 - z - .24) * t ** 1.25
def plates(outline, cuts=(), holes=(), mat="white", thick=.3, hatches=(), step=1.3, **more):
    """White armour over the hull, as high as `shell` says: points of that all over it, so that it swells as one."""
    ys, xs = [q[0] for q in outline], [q[1] for q in outline]; line = [(y, x, shell(y, x)) for y, x in outline]; whole = Polygon(outline); from shapely.geometry import Point
    inner = [(y, x, shell(y, x)) for y in np.arange(min(ys) + .6, max(ys), 1.5) for x in np.arange(min(xs) + .3, max(xs), .75) if whole.contains(Point(y, x)) and whole.exterior.distance(Point(y, x)) > .3]
    return slab(line, inner, cuts, thick, mat, .05, .06, holes, .02, soft=.004, hatches=hatches, other="pale", **more)
def side(y): return sec(y)[2]
def prow():
    edge = lambda y, d=0.0: (y, side(y) + .06 - d)
    # From the tip back to the shoulders, in two sweeps either side of the open spine, with the band of whoever owns it across both.
    fore = [(29.7, .28), (29.2, 1.55), edge(27), edge(24), edge(20.5), edge(17), edge(15.3), (14.9, 3.4), (15.0, 1.5), (20, 1.25), (25, .85), (28.4, .42)]
    cuts = [[(30, 1.05), (24, 2.3), (18, 3.2), (14, 3.65)], [(25.6, 0), (24.6, 6)], [(21.6, 0), (20.4, 6)], [(17.9, 0), (17.2, 6)]]
    plates(fore, cuts, [[(23.4, 1.55), (23.2, 1.95), (21.9, 2.1), (21.9, 1.55)], [(19.4, 3.7), (19.2, 4.1), (18.2, 4.3), (18.25, 3.9)]], hatches=((26.6, 1.3, .6, .3, 100), (19.6, 2.2, .7, .35, 95)))
    band = lambda y0, y1: [(y0, 1.5), (y0 - .06, 3.4), edge(y0 + .25), edge(y1 + .3), (y1, 3.4), (y1 + .06, 1.55)]
    plates(band(14.75, 12.95), [[(16, 3.42), (11, 3.75)]], mat="side", fine=False); plates(band(12.35, 11.98), mat="side", fine=False); plates(band(11.86, 11.62), mat="orange", fine=False)
    aft = [(11.3, 1.6), (11.25, 3.4), edge(11.5), edge(9), edge(6.2), (4.6, 5.9), (3.7, 5.0), (3.1, 4.3), (3.4, 3.0), (5.2, 2.2), (8, 1.75)]
    plates(aft, [[(13, 3.8), (8, 3.95), (2, 4.3)], [(8.3, 0), (7.4, 7)]], [[(9.9, 2.3), (9.8, 3.1), (8.9, 3.15), (8.9, 2.25)]], hatches=((6.0, 3.1, .7, .35, 95),))
def cheeks():
    """The same from below: white from the waterline down to the belly, on its fore half."""
    under = lambda y, x: (lambda s: -s[4] + .36 - .1 * (x / s[3]) ** 2 if x <= s[3] else -s[4] + .26 + (-DOWN + s[4] - .24) * min(1, (x - s[3]) / max(.2, s[2] - s[3])) ** 1.25)(sec(y))
    global shell; was = shell; shell = under; edge = lambda y: (y, side(y) + .06)
    with at(roll=180):
        with at(0, 0, 0):
            m = b.stack.pop(); b.stack.append(m @ np.diag([-1.0, 1, 1, 1])); first = len(b.made)
            plates([(29.6, .3), (29.2, 1.5), edge(27), edge(24), edge(20), edge(16), (15.4, 4.0), (16.6, 2.8), (19, 1.4), (24, .75)], [[(30, .9), (22, 2.0), (15, 3.0)], [(24.6, 0), (23.4, 6)], [(20.6, 0), (19.2, 6)]])
            plates([(14.7, 3.0), (14.4, 4.2), edge(14.9), edge(11), edge(7.5), (6.2, 5.6), (7, 4.4), (9, 3.3), (12, 2.5)], [[(10.8, 2), (9.8, 7)]], [[(12.4, 3.6), (12.3, 4.3), (11.5, 4.4), (11.5, 3.6)]])
            plates([(3.8, 4.6), (4.6, 5.6), edge(5.4), edge(0), edge(-7), edge(-13), (-14.6, 5.9), (-13.4, 5.0), (-6, 4.6)], [[(-.6, 3), (.4, 7)], [(-5.2, 3), (-4.2, 7)], [(-9.8, 3), (-8.8, 7)]])
            for i in range(first, len(b.made)): v, n, t, look, part = b.made[i]; b.made[i] = (v, -n, t[:, ::-1], look, part)
    shell = was
def nose():
    """Its tip: a dark mouth between two lips of white, with light in it."""
    pts = lambda z, d: [(-1.85 + d, 26.5, z), (1.85 - d, 26.5, z), (2.0 - d, 28.6, z), (1.45 - d * .8, 29.7 - d, z), (.5, 30.7 - d, z), (-.5, 30.7 - d, z), (-1.45 + d * .8, 29.7 - d, z), (-2.0 + d, 28.6, z)]
    loft([pts(-5.98, .8), pts(-5.6, .16), pts(DOWN, 0)], "white", soft=20); loft([pts(DOWN, .5), pts(UP, .5)], "black", (False, False), soft=20); loft([pts(UP, 0), pts(-3.62, .14), pts(-3.3, .75)], "white", soft=20)
    for x0, y0, x1, y1 in ((.06, 30.24, .46, 30.2), (-.46, 30.2, -.06, 30.24), (.62, 30.05, 1.02, 29.62), (-1.02, 29.62, -.62, 30.05)): glow(flat((x1, y1, -4.72), (x0, y0, -4.72), (x0, y0, -4.3), (x1, y1, -4.3)), 1, .06)

# ---- the spine: an open way along its back, with what turns its guns standing in it
SEATS = [(20.2, 1.0), (9.6, 1.2)]
def spine():
    for y, r in SEATS:
        z = float(sec(y)[1]); with_ = at(0, y, z - .1, tilt=90)
        with with_:
            turned([(r + .25, 0), (r + .25, -.32), (r + .16, -.42), (r - .1, -.42), (r - .16, -.36), (.01, -.36)][::-1], "steel", sides=40); turned([(r - .3, -.37), (r - .3, -.46), (r - .38, -.5), (.01, -.5)][::-1], "dark", sides=32)
    for y0, y1 in ((22.4, 24.6), (13.2, 15.0), (11.0, 11.8), (6.4, 8.0)): z = float(sec((y0 + y1) / 2)[1]); [glow(flat((s * .62 - .07, y0, z - .08), (s * .62 + .07, y0, z - .08), (s * .62 + .07, y1, z - .02), (s * .62 - .07, y1, z - .02)), 1, .05, False) for s in (-1, 1)]
    for y, w, l, h in ((25.6, .6, 1.3, .3), (13.9, .55, 1.1, .4), (7.2, .6, 1.3, .55), (5.0, .8, 1.5, .7)): z = float(sec(y)[1]); block(0, y, z - .1, w * 2, l, h, "dark", .06); block(0, y, z + h / 2 - .06, w * 1.3, l * .7, .12, "steel", .04)

# ---- amidships: white mantles rising to the tower, and a shoulder on each side of it
def mantle():
    plates([(3.0, .9), (2.6, 2.7), (1.6, 4.4), (1.2, 5.6), (-1.0, 5.4), (-1.6, 4.3), (-6, 4.1), (-13.5, 4.1), (-16.4, 3.6), (-19.6, 3.2), (-19.2, 2.2), (-15.6, 2.7), (-4, 2.75), (-1.0, 2.2), (.6, .8)], [[(-.2, 0), (.5, 6)], [(-3.4, 2), (-3.0, 5)], [(-7.6, 2), (-7.2, 5)], [(-11.8, 2), (-11.4, 5)], [(-15.6, 2), (-15.2, 5)]], [[(-9.8, 3.1), (-9.8, 3.7), (-8.6, 3.7), (-8.6, 3.1)]], thick=.5, hatches=((-5.4, 3.4, .8, .4, 90),))
def pod(y0, y1, x0, x1, z0, z1, mouth=True, bare=2):
    """A house of works at its side, white over it and dark beneath; lit along its outer wall, and open ahead."""
    L = y1 - y0; z1 -= .36; armoured(x0, x1, y0, y1, z0, z1, GREY, 1.6, "bfa", .06); out = flat((x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)); k = max(1, round(L / 3)); block((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0 - .05, L - .05, z1 - z0 - .05, "black", .01)
    t = b.parted(k, .3); H = z1 - z0
    for i in range(k):
        q = part_of(out, t[i] + .01, t[i + 1] - .01, 0, 1); deck(part_of(q, .04, .96, .55, .92 if H > 1.6 else .95), 2 if H > 2.2 else 1, .7); (works if (i + bare) % 2 else lambda P: clad(P, GREY, 2, 1, .1, .03, .03, .08))(part_of(q, 0, 1, .02, .48))
    if mouth: f = flat((x1 - .25, y1, z0 + .3), (x0 + .25, y1, z0 + .3), (x0 + .25, y1, z1 - .35), (x1 - .25, y1, z1 - .35)); patch(f, "black", .09, .02, 0); glow(part_of(f, .04, .96, .1, .9), .8, .11, False); [patch(part_of(f, u - .02, u + .02, 0, 1), "orange" if u in (.02, .98) else "steel", .2, .02, 0) for u in (.02, .34, .66, .98)]
    z1 += .36; c = .34; top = [(y1 + .45, x0 + .1, z1 + .02), (y1 + .75, x0 + (x1 - x0) * .55, z1), (y1 - .1, x1 - .12, z1 - .16), (y1 - .9, x1 + .16, z1 - .26), (y0 + .9, x1 + .16, z1 - .26), (y0 + .1, x1 - .2, z1 - .12), (y0 - .2, x0 + (x1 - x0) * .55, z1), (y0 - .2, x0 + .1, z1 + .02)]; inner = [(y, x, z1 + h) for y, h in ((y0 + 1.0, .24), ((y0 + y1) / 2, .3), (y1 - .8, .24)) for x in (x0 + .2, x0 + (x1 - x0) * .6)] + [(y, x1 - .4, z1 + .14) for y in (y0 + 1.2, (y0 + y1) / 2, y1 - 1.2)]
    slab(top, inner, [[(y, x0 - 1), (y + .5, x1 + 1)] for y in np.linspace(y0, y1, max(2, round(L / 3)) + 1)[1:-1]] + [[(y0 - 1, x1 - c - .5), (y1 + 1, x1 - c - .7)]], .42, "white", .05, .06, step=.012, soft=.02, sharp=14)
def shoulders():
    pod(-11.4, -1.6, 5.2, 8.3, -3.6, -.75, True); pod(-19.6, -13.6, 5.0, 8.0, -3.7, -1.9, True, 1)
    for y in (-9.8, -7.0, -4.2): works(flat((4.1, y - .9, .32), (5.3, y - .9, -.5), (5.3, y + .9, -.5), (4.1, y + .9, .32)), 1.0)
    for y0, y1, x1 in ((-10.6, -4.6, 11.4), (-19.4, -15.4, 10.9)):  # its docks, out on arms
        pod(y0, y1, 8.9, x1, -6.0, -3.9, True, 0)
        for y in np.arange(y0 + .7, y1, 1.6): block(8.2, y, -4.7, 1.8, .5, .7, "dark", .08); block(8.2, y, -4.25, 1.8, .24, .14, "steel", .03)
        for z, r in ((-5.4, .13), (-5.05, .09), (-4.1, .07)): pipe([(6.4, y0 + .4, z), (8.4, y0 + .4, z - .05), (8.55, y0 + .8, z), (8.55, y1 - .8, z), (8.4, y1 - .4, z - .05), (6.4, y1 - .4, z)], r, "burnt" if r < .1 else "steel", 8)
    pod(3.4, 8.2, 6.1, 8.2, -5.6, -4.2, True, 0)

# ---- the tower
def tier(p0, z0, p1, z1, mat="white", rows=0, dark=(), th=.06, share=.75):
    """A storey: walls from one outline (x, y) up to the next, its corners to the right as one goes along it, windows in `rows`."""
    n = len(p0)
    for i in range(n):
        a, c = p0[i], p0[(i + 1) % n]; e, g = p1[i], p1[(i + 1) % n]; P = flat((*a, z0), (*c, z0), (*g, z1), (*e, z1)); lu, lv = length(P)
        if lu < .1: continue
        if i in dark: works(P, 1.0); continue
        if rows and lu > .9: clad(part_of(P, 0, 1, 0, .22), mat, max(1, round(lu / 2)), 1, th, .03, .03, .02); clad(part_of(P, 0, 1, .80, 1), mat, max(1, round(lu / 2.6)), 1, th, .03, .03, .02); patch(P, "black", 0, 0, 0); deck(part_of(P, .03, .97, .24, .78), rows, share, .5, .24, .3)
        else: clad(P, mat, max(1, round(lu / 2)), max(1, round(lv / 1.2)), th, .03, .03, .02)
def plan(y0, y1, w, front, back, cut=.6): return [(w, y0 + cut), (w, y1 - front * .6), (w * .62, y1 - front * .12), (0, y1), (-w * .62, y1 - front * .12), (-w, y1 - front * .6), (-w, y0 + cut), (-w + cut, y0), (w - cut, y0)]
def roof(p, z, mat="white", th=.12, inset=0.0):
    q = Polygon(p).buffer(-inset); k = b.dice.random() * .01; sheet(q, lambda x, y: 0 * x + z + th + k, lambda x, y: 0 * x + z - .2, mat, .05)
def tower():
    A, B, C = plan(-14.2, -1.6, 2.7, 3.4, 1), plan(-13.4, -2.8, 2.35, 3.0, 1), plan(-12.4, -4.2, 2.0, 2.4, 1)
    tier(A, .3, B, 1.7, "white", 1); roof(B, 1.7); tier(plan(-12.9, -3.6, 2.05, 2.8, 1), 1.75, C, 3.2, "white", 2); roof(plan(-12.6, -3.7, 2.2, 2.6, 1), 3.2)
    D, E = plan(-10.9, -4.9, 1.55, 2.0, 1), plan(-10.6, -5.3, 1.4, 1.8, 1); tier(D, 3.3, E, 4.3, "dark", 0, (0, 5, 7)); F = plan(-10.7, -4.2, 1.95, 2.0, 1)  # the bridge: a long band of glass under a white brow
    for i in range(6): a, c = F[i], F[i + 1]; P = flat((*np.multiply(a, (.96, 1)), 4.3), (*np.multiply(c, (.96, 1)), 4.3), (*c, 4.95), (*a, 4.95)); patch(P, "black", 0, 0, 0); lu = length(P)[0]; n = max(1, round(lu / .62)); [pane(part_of(P, (j + .08) / n, (j + .92) / n, .18, .86), "warm" if b.dice.random() < .8 else "cool", .03) for j in range(n) if not b.FAR]; b.FAR and pane(part_of(P, .05, .95, .3, .7), "warm", .03)
    roof(plan(-10.9, -3.9, 2.15, 2.0, 1), 4.93, "orange", .07); roof(plan(-10.9, -3.9, 2.12, 2.0, 1), 5.0, "white", .25); roof(plan(-10.2, -5.4, 1.5, 1.4, 1), 5.25, "white", .22); loft([[(x, y, 4.3) for x, y in F], [(x, y, 4.34) for x, y in F]], "deep", soft=20); loft([[(x, y, 4.9) for x, y in F], [(x, y, 4.96) for x, y in F]], "deep", soft=20)
    # Behind the bridge: what listens and what calls.
    with at(0, -9.0, 5.5):
        loft([[(s * w, y, z) for s, y in ((1, -.5), (1, .5), (-1, .5), (-1, -.5))] for z, w in ((0, .5), (1.6, .28), (3.6, .09))], "steel", soft=20)
        for z, w in ((1.5, 1.5), (2.3, 1.1), (3.0, .7)): block(0, 0, z, w * 2, .1, .1, "steel", .02); [block(s * w, 0, z + .16, .16, .16, .36, "dark", .03) for s in (-1, 1)]
        pipe([(0, 0, 3.5), (0, 0, 5.0)], .05, "steel", 6)
    for s in (-1, 1):
        pipe([(s * 1.3, -10.2, 5.1), (s * 1.3, -10.3, 7.4)], .04, "steel", 6); pipe([(s * 1.55, -6.4, 5.1), (s * 1.6, -6.5, 6.5)], .035, "steel", 6)
        with at(s * 1.05, -7.6, 5.75): turned([(.01, .0), (.3, .05), (.55, .2), (.72, .45)][::-1], "pale", sides=24); turned([(.75, .45), (.58, .15), (.3, -.05), (.01, -.1)][::-1][::-1], "steel", sides=24); block(0, -.1, -.25, .16, .2, .5, "dark", .03)
        glow(flat((s * .9 - .12, -12.95, 2.1), (s * .9 + .12, -12.95, 2.1), (s * .9 + .12, -12.75, 3.0), (s * .9 - .12, -12.75, 3.0)), .8, .1, False)

# ---- the stern: great engines in cages of white hoops, and the block that holds them
def ring_of_light(r0, r1, y, core=False, n=40):
    rs = np.linspace(r1, r0, 5); t = np.radians(np.linspace(0, 360, n, endpoint=False)); v = np.array([(r * math.sin(a), y, r * math.cos(a)) for r in rs for a in t]); e = np.repeat(np.clip(1 - (rs - r0) / (r1 - r0), 0, 1) if core else np.clip(1 - np.abs(rs - (r0 + r1) / 2) / (r1 - r0) * 2, 0, 1) ** .8, n)[:, None]; m = b.stack[-1]; F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n) for i in range(4) for j in range(n)]; F += [(a, c, c - (c % n) + a % n) for a, _, c in F]; F = [q[::-1] for q in F]
    look = np.concatenate([(np.array(b.RIM) * (.8, .93, 1) if b.RIM[2] == 1 else np.array(b.RIM)) * (1 - e) + np.array(b.HEART) * e, np.tile([.5, 0], (len(v), 1)), .25 + .75 * e], 1); b.made.append((v @ m[:3, :3].T + m[:3, 3], np.tile(m[:3, :3] @ [0, -1, 0], (len(v), 1)), np.array(F), look, "far" if b.FAR else "rest"))
def engine(r, long, cells=12, hoops=3):
    """One of its engines, its axis along y, its mouth at y 0: a drum with cells of works in it, white hoops round that, and a mouth of petals with its light deep inside."""
    round_ = lambda q, a0, a1, y0, y1: (lambda u, v: (lambda a: (q * r * math.sin(a), y0 + (y1 - y0) * v, q * r * math.cos(a)))(math.radians(a0 + (a1 - a0) * u))); turned([(.8 * r, 0), (.98 * r, .15), (1.0 * r, long * .2), (1.0 * r, long), (.7 * r, long + .3 * r)], "black", sides=30)
    ys = np.linspace(.12, long, hoops + 1)
    if b.FAR:
        turned([(1.06 * r, .1), (1.06 * r, long)], "slate", sides=12); [hoop(1.0 * r, 1.17 * r, y - .02, y + .34, "white", sides=10) for y in ys[:-1]]; turned([(.8 * r, .4 * r), (.8 * r, -.1 * r), (1.0 * r, 0)], "burnt", sides=14); ring_of_light(.0, .80 * r, .5 * r, True, 14); return
    for y0, y1 in zip(ys, ys[1:]):
        for i in range(cells): a0, a1 = 360 * i / cells + 2, 360 * (i + 1) / cells - 2; m = y0 + (y1 - y0) * (.4 + .3 * b.dice.random()); patch(round_(1.0, a0, a1, y0 + .3, m), DARK[b.dice.integers(3)], .12, .03, .04); patch(round_(1.0, a0, a1, m + .05, y1 - .1), "burnt" if b.dice.random() < .3 else "dark", .07 + .1 * b.dice.random(), .03, .04); (i + round(y0)) % 3 == 0 and not b.FAR and glow(round_(1.0, (a0 + a1) / 2 - 4, (a0 + a1) / 2 + 4, y0 + .4, m - .1), .9, .13, False)
        for a0, a1 in pieces(6, 1.2): hoop(1.0 * r, 1.17 * r, y0 - .02, y0 + .34, "white", a0, a1, .05, sides=30)
    for i in range(0, cells, 2): a = 360 * i / cells; hoop(1.0 * r, 1.12 * r, .3, long, "pale" if i % 4 else "steel", a - 2.6, a + 2.6, .04)
    for a0, a1 in pieces(12, 1.5): turned([(1.0 * r, .0), (.98 * r, -.16 * r), (.93 * r, -.20 * r), (.82 * r, .12 * r), (.80 * r, .45 * r), (1.0 * r, .45 * r)], "burnt", a0, a1, 24, True)
    turned([(.81 * r, .4 * r), (.78 * r, .8 * r)][::-1], "burnt", sides=32); ring_of_light(.44 * r, .80 * r, .78 * r, n=28); turned([(.34 * r, .06 * r), (.38 * r, .02 * r), (.43 * r, .06 * r), (.46 * r, .8 * r)], "bright", sides=24); ring_of_light(.0, .36 * r, .5 * r, True, 20)
    for i in range(0 if b.FAR else 12): t = 360 * i / 12; patch(lambda u, v, t=t: (lambda q, a: (q * math.sin(a), .62 * r - .3 * r * v, q * math.cos(a)))(r * (.42 + .38 * u), math.radians(t + 10 * v)), "steel", .02, .008, 0, 3, 2, .02)
def stern():
    with twice():
        with at(3.95, -30, -6.1): engine(1.62, 6.6)
        with at(6.95, -29.2, -4.55): engine(.72, 4.2, 8, 2)
        slab([(-19.4, 2.0, -.5), (-19.2, 3.6, -.55), (-20.4, 5.0, -1.4), (-22.6, 5.9, -2.3), (-26.8, 5.7, -2.7), (-27.6, 4.6, -2.3), (-26.2, 3.4, -1.45), (-25.2, 2.3, -.95), (-22.4, 1.7, -.6)], [(-22, 3.4, -.75), (-24.5, 3.9, -1.2), (-24.5, 5.0, -2.0)], [[(-21.4, 1), (-20.8, 7)], [(-24.2, 1), (-23.4, 7)], [(-19, 4.2), (-28, 4.3)]], .45, "white", .05, .06, [[(-23.2, 3.0), (-23.2, 3.8), (-22.2, 3.8), (-22.2, 3.0)]], .02, soft=.01)
        slab([(-24.0, 5.9, -3.0), (-23.6, 7.4, -3.4), (-24.6, 7.9, -3.7), (-27.2, 7.9, -3.7), (-28.0, 7.0, -3.4), (-27.4, 6.0, -3.1)], (), [[(-25.6, 5), (-25.4, 9)]], .4, "white", .05, .06, soft=.01)
        armoured(1.6, 5.6, -28.2, -19.5, -3.6, -2.5, GREY, 1.6, "rlfa", .06, open_="a"); armoured(.4, 2.2, -28.4, -20, -8.0, -5.0, GREY, 1.6, "ra", .06, open_="a"); armoured(5.6, 7.7, -27.6, -20, -6.6, -4.9, GREY, 1.6, "tbfar", .06, open_="ar")
        for x, z, w, h in ((2.4, -3.05, 1.0, .5), (4.6, -3.05, 1.0, .5), (1.3, -5.9, .9, .4), (1.3, -7.2, .9, .4)): lamp(flat((x - w / 2, -28.45, z - h / 2), (x + w / 2, -28.45, z - h / 2), (x + w / 2, -28.45, z + h / 2), (x - w / 2, -28.45, z + h / 2)))
    with at(0, -30, -3.7): engine(1.15, 6.2, 10, 3)
    tier(plan(-26.6, -18.4, 1.75, 1.6, 1), -1.2, plan(-26.2, -18.9, 1.45, 1.4, 1), .15, "white", 1); roof(plan(-26.2, -18.9, 1.5, 1.4, 1), .15); clad(flat((-1, -25.4, .3), (1, -25.4, .3), (1, -20, .3), (-1, -20, .3)), DARK, 2, 4, .08, .03, .05)

# ---- the keel, and the white fin under it
def keel():
    pod_ = [(-17, 1.2), (-15.6, 2.1), (-6.5, 2.1), (-3.6, 1.3), (-2.6, .4)]
    for (y0, a0), (y1, a1) in zip(pod_, pod_[1:]):
        P = flat((a0 * .7, y0, -10.0), (a1 * .7, y1, -10.0), (a1, y1, -8.2), (a0, y0, -8.2)); lu = length(P)[0]
        if lu > 5: clad(part_of(P, 0, 1, 0, .4), "white", 4, 1, .1, .04, .05, .02); deck(part_of(P, .02, .98, .42, .98), 2, .7)
        else: clad(P, "white", 1, 2, .1, .04, .05, .02)
        clad(flat((0, y0, -10.1), (0, y1, -10.1), (a1 * .7, y1, -10.0), (a0 * .7, y0, -10.0)), DARK, max(1, round(lu / 2)), 1, .06, .03, .04, .08)
    patch(flat((0, -17, -10.1), (.84, -17, -10.0), (1.2, -17, -8.2), (0, -17, -8.2)), "dark", .05, .03, .03)

def all_of_it():
    def run(*fs):
        for f in fs: n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    with twice(): run(hull, prow, cheeks, mantle, shoulders, keel)
    run(nose, spine, tower, stern); print()
if __name__ == "__main__":
    all_of_it()
    b.FAR = True; b.dice = np.random.default_rng(7); all_of_it(); b.FAR = False
    there = lambda x, y, z: [round(v * U / b.METRES, 4) for v in (x, z, -y)]; size = lambda q: round(q * U / b.METRES, 4); BLUE = [.45, .72, 1.0]
    TABLE = {"long": 28.125, "soot": [2.6, 5.0], "glow": 0, "bare": True, "engines": [{"at": there(x, y, z), "r": size(r), "long": 2, "tint": BLUE} for x, y, z, r in ((3.95, -28.6, -6.1, 1.05), (-3.95, -28.6, -6.1, 1.05), (6.95, -28.6, -4.55, .46), (-6.95, -28.6, -4.55, .46), (0, -29, -3.7, .74))],
        "lamps": [{"at": there(11.5, -7.6, -4.6), "tint": [.3, 1, .45]}, {"at": there(-11.5, -7.6, -4.6), "tint": [1, .16, .08]}, {"at": there(0, -9, 10.6), "tint": [1, .16, .08]}, {"at": there(0, -8, -10.3), "tint": [.9, .95, 1]}]}
    print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far"))
    b.save("navy-cruiser", sys.argv[1], TABLE, "quick" in sys.argv, 9)
