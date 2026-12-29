"""The Raptor, built plate by plate over the lines of the model he found: its outline and where everything sits were measured off that one, 14 m long. White over dark works, with orange at its tips and rims alone.
python raptor.py <out folder> [quick]     gives raptor.bin, read by src/Game/Space/fly/found.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, numpy as np
from contextlib import contextmanager
from scipy.interpolate import PchipInterpolator
import build as b, cruiser as c
from build import at, twice, works, patch, glow, flat, part_of, clad, slab, block, armoured, loft, turned, hoop, pipe, emit
from cruiser import engine
b.stack[0] = np.eye(4); b.PALE = .72; b.MATS.update({"orange": ((.91, .455, .18), .42, .05, 0, .04), "glass": ((.02, .05, .075), .1, .2, 0, 0)})
DARK = ("dark", "dark", "deep"); WHITE = ("white",) * 7 + ("pale",)
@contextmanager
def sized(k): b.stack.append(b.stack[-1] @ np.diag([k, k, k, 1.0])); yield; b.stack.pop()
def lamp(P, much=1.0, frame="deep", th=.012): patch(P, frame, th + .02, .008, .02); patch(part_of(P, .08, .92, .14, .86), "black", th + .022, .003, 0); glow(part_of(P, .11, .89, .2, .8), much, th + .03)

# ---- its nose, from the tip to its shoulders: five points of its right half at each `y`, from the middle of its back down to its belly
NOSE = [(7.0, (.15, -.30), (.17, -.35), (.20, -.45), (.19, -.58), (.11, -.72)), (6.72, (.19, -.21), (.25, -.28), (.31, -.42), (.29, -.60), (.16, -.80)), (5.4, (.27, .07), (.42, -.05), (.67, -.32), (.63, -.55), (.36, -.97)), (4.0, (.33, .40), (.60, .22), (1.06, -.22), (1.0, -.50), (.55, -1.05)), (2.5, (.64, .47), (.95, .36), (1.50, -.11), (1.44, -.50), (.80, -1.08)), (1.9, (.64, .48), (1.0, .38), (1.66, -.08), (1.6, -.50), (.86, -1.08))]
P3 = lambda i, j: np.array([NOSE[i][j + 1][0], NOSE[i][0], NOSE[i][j + 1][1]])
def nose():
    for i in range(1, 5):
        q = lambda j: flat(P3(i + 1, j), P3(i + 1, j + 1), P3(i, j + 1), P3(i, j)); long = NOSE[i][0] - NOSE[i + 1][0]; n = max(1, round(long / .55))
        clad(q(0), WHITE, 1, n, .035, .012, .016, .006, None); clad(q(1), WHITE, 1 if i == 1 else 2, n, .04, .014, .018, .006, None); clad(q(3), ("deep", "dark", "slate"), 1 if i == 1 else 2, n, .025, .01, .018, .01, None)
        works(q(2), .34)
    side = flat(P3(3, 2), P3(3, 3), P3(2, 3), P3(2, 2)); [lamp(part_of(side, .22, .78, v, v + .2), 1, th=.05) for v in (.12, .40, .68)]; side = flat(P3(4, 2), P3(4, 3), P3(3, 3), P3(3, 2)); [lamp(part_of(side, .22, .78, v, v + .16), 1, th=.05) for v in (.25, .62)]
    for y0, y1 in ((3.9, 4.45),): block(.66, (y0 + y1) / 2, -1.04, .34, y1 - y0, .2, "orange", .05); block(.66, (y0 + y1) / 2 - .1, -1.12, .2, .3, .12, "deep", .03)
def nose_middle():
    whole = lambda i, k=1.0: [(x * k, NOSE[i][0], (z + .35) * k - .35) for x, z in NOSE[i][1:]] + [(-x * k, NOSE[i][0], (z + .35) * k - .35) for x, z in NOSE[i][:0:-1]]
    loft([whole(i, .955) for i in range(5, 0, -1)], "black", soft=10); loft([whole(1, 1.05), [(x, y + .04, z) for x, y, z in whole(1, 1.05)], [(x, y - .03, z) for x, y, z in whole(0, 1.0)], [(x, y, z) for x, y, z in whole(0, .86)]], "orange", soft=20)
    with at(0, 7.0, -.50): block(0, -.01, 0, .17, .08, .15, "black", .02); glow(flat((.055, .036, -.05), (-.055, .036, -.05), (-.055, .036, .05), (.055, .036, .05)), .9)
    for i in range(1, 4):
        a, e = P3(i, 0), P3(i + 1, 0); q = flat(e * (-1, 1, 1), e, a, a * (-1, 1, 1)); n = max(1, round((a[1] - e[1]) / .5)); i == 2 or clad(q, WHITE, 1, n, .03, .012, .016, .004, None) if i < 3 else None
        if i == 2: patch(part_of(q, .04, .96, .02, .98), "deep", .02, .01, .01); lamp(part_of(q, .16, .84, .10, .44), 1, "orange"); lamp(part_of(q, .16, .84, .50, .84), 1, "orange")
    for i in range(1, 5): a, e = P3(i, 4), P3(i + 1, 4); clad(flat(e, e * (-1, 1, 1), a * (-1, 1, 1), a), ("deep", "dark", "slate"), 2 if i > 1 else 1, 2, .025, .01, .018, .008, None)

# ---- its shoulders: white over them, the mouths that draw in ahead, open works along their sides
TOP = [(2.62, 1.50, -.02), (2.42, .70, .44), (-1.42, .70, .50), (-1.52, 1.35, .42), (-1.52, 2.30, .16), (1.32, 2.32, .06), (2.12, 1.92, .0)]
def shoulder():
    r = lambda y, w: [(0, y, .34), (.9, y, .28), (min(w, 1.4), y, .16), (w, y, -.06), (w, y, -.52), (1.5, y, -.74), (.85, y, -.92), (0, y, -.92)]; loft([r(y, w) for y, w in ((-1.45, 2.2), (1.2, 2.2), (1.95, 1.72))], "black", soft=10)
    slab(TOP, [(0, 1.38, .40), (1.8, 1.2, .34)], [[(3, 1.42), (1.0, 1.40), (-2, 1.42)], [(1.45, 1.2), (1.05, 2.6)], [(.25, 1.2), (.0, 2.6)], [(-.75, 1.2), (-.95, 2.6)], [(1.9, .5), (1.75, 1.45)]], .10, ch=.02, gap=.022, step=.008, hatches=[(.62, 1.88, .30, .22, 8)], holes=[[(-.12, 1.58), (-.12, 2.10), (-.62, 2.10), (-.62, 1.58)]]); works(flat((1.55, -.66, .30), (2.13, -.66, .15), (2.13, -.08, .15), (1.55, -.08, .28)), .22)
    high = slab([(1.80, .80, .50), (1.74, 1.14, .47), (1.35, 1.36, .45), (-1.05, 1.34, .50), (-1.28, 1.10, .55), (-1.28, .80, .58)], (), [[(1.1, .5), (1.0, 1.6)], [(.1, .5), (-.1, 1.6)]], .12, ch=.025, gap=.02, step=.006, mat="white"); block(1.06, -.32, .62, .30, 1.10, .16, "white", .06); block(1.06, -.32, .70, .2, .8, .06, "deep", .02); lamp(flat((1.0, -.62, .73), (1.12, -.62, .73), (1.12, -.18, .73), (1.0, -.18, .73)), 1, th=.002); block(1.06, .34, .60, .24, .22, .12, "orange", .04)
    wall = flat((2.24, -1.45, -.52), (2.24, 1.22, -.52), (2.24, 1.22, .0), (2.24, -1.45, .0)); works(part_of(wall, 0, 1, .04, .96), .32); [lamp(part_of(wall, u, u + .10, .42, .66), 1, th=.05) for u in (.70, .84)]
    # The mouth: a dark throat with blades in it, a rim of orange, light deep inside.
    a, e = np.array([1.60, 2.42, 0]), np.array([2.26, 1.34, 0]); m = lambda u, v, back=0.0: tuple(e + (a - e) * u + (-.18 * back, -.85 * back, 0) + np.array([0, 0, -.50 + .50 * v])); q = lambda u, v: m(u, v); patch(lambda u, v: m(u, v, .35), "black", 0, 0, 0); glow(lambda u, v: m(.12 + .76 * u, .30 + .4 * v, .32), .9, .01); [patch(flat(m(k, .06, .3), m(k + .035, .06, .3), m(k + .035, .94, .3), m(k, .94, .3)), "burnt", .10, .01, 0) for k in np.linspace(.08, .88, 9)]
    for u0, u1, v0, v1 in ((-.05, 1.05, -.12, .03), (-.05, 1.05, .95, 1.06), (-.06, .03, 0, 1), (.97, 1.06, 0, 1)): patch(part_of(q, u0, u1, v0, v1), "orange", .10, .03, 0, deep=.35)
    # Below: dark armour, two feet and a keel.
    belly = [(2.2, -.50), (1.5, -.80), (.86, -.98)]
    for (x0, z0), (x1, z1) in zip(belly, belly[1:]): clad(flat((x0, -1.45, z0), (x1, -1.45, z1), (x1, 1.25, z1), (x0, 1.25, z0)), ("slate", "dark", "grey", "steel"), 1, 3, .03, .012, .02, .012, None); k0, k1 = min(x0, 1.62), min(x1, 1.62); clad(flat((x0, 1.27, z0), (x1, 1.27, z1), (k1 * .99, 1.95, z1), (k0, 1.95, z0)), "slate", 1, 1, .03, .012, .02, .012, None)
    block(1.18, -.35, -.98, .30, 1.10, .16, "slate", .05); block(1.18, -.35, -1.06, .16, .7, .05, "deep", .02); lamp(flat((1.24, .30, -.93), (1.12, .30, -.955), (1.12, .95, -.955), (1.24, .95, -.93)), .9, th=.04)
    q = flat((2.24, -1.50, -.50), (1.60, -1.50, -.74), (1.60, -1.50, .30), (2.24, -1.50, .10)); works(q, .3); block(1.92, -1.62, -.18, .34, .24, .30, "deep", .04)
    with at(1.98, -2.12, .02): hoop(0, .13, 0, .55, "steel", sides=24); hoop(.05, .17, .36, .56, "orange", sides=24); hoop(.06, .15, -.06, .05, "burnt", sides=24)
def keel():
    for x, y, w, l in ((.36, -.62, .46, .70), (-.36, -.62, .46, .70), (0, .12, .5, .30), (0, 2.28, .52, .62), (0, 3.1, .34, .5)):  # (the doors of its legs, and lids)
        z = -1.02 if y < 2 else -1.09; q = flat((x + w / 2, y - l / 2, z), (x - w / 2, y - l / 2, z), (x - w / 2, y + l / 2, z), (x + w / 2, y + l / 2, z)); patch(q, "grey", .035, .012, .01); patch(part_of(q, .12, .88, .10, .90), "slate", .045, .01, .01); [patch(part_of(q, u, u + .08, .02, .12), "steel", .06, .008, 0) for u in (.18, .74)]
    armoured(-.66, .66, .42, 1.76, -1.16, -.96, "white", 1.3, "brlfa", .03); lamp(flat((.26, .80, -1.19), (-.26, .80, -1.19), (-.26, 1.36, -1.19), (.26, 1.36, -1.19)), .9, "steel", .02); clad(flat((.86, -2.0, -.98), (-.86, -2.0, -.98), (-.86, 1.9, -1.0), (.86, 1.9, -1.0)), ("slate", "dark", "grey", "steel"), 2, 4, .025, .012, .02, .01, None)
    armoured(-.52, .52, -2.02, -1.4, -.98, .42, DARK, .4, "tbrla", .03)
    for z, w, y in ((.62, .40, -2.44), (-.42, .40, -2.10)):  # (two small mouths, one over the other)
        o = lambda k, y_: [(w * k * math.cos(a), y_, z + w * .88 * k * math.sin(a)) for a in np.radians(np.arange(22.5, 382.5, 45))]; loft([o(1.0, y + .42), o(1.0, y), o(.9, y - .06), o(.72, y + .02), o(.60, y + .26)], "steel", (True, True), soft=20); k = b.stack[-1]
        with at(0, y + .23, z): c.ring_of_light(0, .56 * w, 0, True, 20); hoop(.20 * w, .30 * w, -.12, .04, "burnt", sides=20)

# ---- the ridge behind the glass
def spine():
    r = lambda y, w0, w1, z0, z1: [(-w0, z0), (-w0 * .97, z0 + (z1 - z0) * .55), (-w1, z1), (w1, z1), (w0 * .97, z0 + (z1 - z0) * .55), (w0, z0)]; S = [(.85, .64, .40, .46, 1.12), (-.1, .65, .42, .48, 1.11), (-1.3, .65, .42, .48, 1.04), (-2.18, .60, .38, .46, .97)]; at_ = lambda i: [np.array([x, S[i][0], z]) for x, z in r(*S[i])]; loft([[tuple(p * (.96, 1, 1) - (0, 0, .03)) for p in at_(i)] for i in range(4)][::-1], "black", soft=10)
    for i in range(3):
        A, B = at_(i + 1), at_(i)
        for j in range(5): clad(flat(A[j], A[j + 1], B[j + 1], B[j]), "white" if j != 2 else ("white", "pale"), 1, 1 if i == 0 else 2, .035, .014, .018, .004, None)
    for y in (.84, -.62): A = [np.array([x, y, z]) for x, z in r(y, .655, .43, .47, np.interp(y, (-1.3, -.1, .85), (1.04, 1.11, 1.12)))]; [patch(flat(A[j] - (0, .05, 0), A[j + 1] - (0, .05, 0), A[j + 1] + (0, .05, 0), A[j] + (0, .05, 0)), "orange" if y > 0 else "steel", .055, .012, 0) for j in range(5)]
    lamp(flat((-.14, -1.75, 1.03), (.14, -1.75, 1.03), (.14, -1.05, 1.08), (-.14, -1.05, 1.08)), 1, "steel", .02); pipe([(.2, -.2, 1.12), (.2, -.32, 1.35), (.2, -.5, 1.62)], .010, "steel", 6)

# ---- the glass, and whoever flies it
SILL = [(.85, .62, .50, 1.13), (1.5, .635, .49, 1.15), (2.2, .62, .48, 1.10), (2.9, .54, .45, .90), (3.4, .43, .42, .71), (3.8, .30, .40, .54), (4.02, .16, .39, .43)]
def dome():
    k = np.array(SILL); w, lo, hi = (PchipInterpolator(k[:, 0], k[:, i]) for i in (1, 2, 3)); R = math.pi / 2; P = lambda y, a, out=0.0: ((w(y) + out) * math.copysign(abs(math.sin(a)) ** .8, a), y, lo(y) + (hi(y) - lo(y) + out) * max(0, math.cos(a)) ** .8); skin = lambda y0, y1, a0, a1, out=0.0: (lambda u, v: P(y0 + (y1 - y0) * v, a0 + (a1 - a0) * u, out))
    ys, an = np.linspace(.85, 4.02, 26), np.linspace(-R, R, 25); emit([P(y, a) for y in ys for a in an], [(i * 25 + j, i * 25 + j + 1, i * 25 + j + 26, i * 25 + j + 25) for i in range(25) for j in range(24)], "glass", soft=60, part="glass", tone=1)
    for y, d in ((.90, .05), (2.30, .035)): patch(skin(y - d, y + d, -R, R), "steel", .03, .01, 0, 20, 2, .04)
    for s in (-1, 1): patch(skin(.85, 4.0, R - .10, R) if s > 0 else skin(.85, 4.0, -R, -R + .10), "orange", .025, .008, 0, 2, 20, .04)
    clad(flat((-.52, .95, .10), (.52, .95, .10), (.34, 3.5, .22), (-.34, 3.5, .22)), DARK, 3, 5, .015, .006, .012, .006); patch(flat((.5, .95, .1), (-.5, .95, .1), (-.5, .95, .95), (.5, .95, .95)), "deep", .02, .008, 0)
    for s in (-1, 1):
        pipe([(s * (float(w(y)) - .06), y, .46) for y in np.linspace(1.0, 3.7, 10)], .02, "steel", 8); q = [(s * (float(w(y)) - .10 + d), y, .47 + d * .3) for y, d in ((1.2, 0), (1.2, .035), (2.1, .035), (2.1, 0))]; glow(flat(*q[::s]), 1)
    crew = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "flyer.npz")); b.made.append((crew["at"] / 2000 + [0, 1.62, .17], crew["n"] / 127, crew["faces"].astype(int), np.concatenate([crew["look"][:, :5] / 255, np.zeros((len(crew["at"]), 1))], 1), "rest"))
    block(0, 1.22, .60, .44, .12, .74, "burnt", .04); block(0, 1.62, .13, .46, .7, .12, "burnt", .04); block(0, 2.9, .36, .60, .30, .18, "dark", .04)
    # Before the pilot: a shelf with three pictures of light on it, one more either side, a stick and a lever.
    for x, w_ in ((-.21, .17), (0, .21), (.21, .17)): q = flat((x - w_ / 2, 2.44, .47), (x + w_ / 2, 2.44, .47), (x + w_ / 2, 2.60, .63), (x - w_ / 2, 2.60, .63)); patch(q, "deep", .03, .01, 0); glow(part_of(q, .08, .92, .10, .90), .55 if x else .7, .034, False)
    block(0, 2.62, .47, .64, .20, .20, "dark", .04)
    for s in (-1, 1): q = flat(*[(s * (.30 + d), y, .30 + d * .8) for y, d in ((1.75, 0), (1.75, .16), (2.35, .12), (2.35, 0))][::s]); patch(q, "deep", .03, .01, 0); glow(part_of(q, .12, .60, .15, .85), .5, .034, False); [patch(part_of(q, .70, .78, k, k + .07), "red" if k > .6 else "steel", .05, .006, 0) for k in (.2, .35, .5, .65)]
    pipe([(0, 2.16, .16), (0, 2.13, .34), (0, 2.08, .44)], .016, "steel", 8); block(0, 2.075, .47, .045, .05, .11, "burnt", .012); pipe([(-.27, 1.95, .34), (-.27, 2.0, .46)], .014, "steel", 8); block(-.27, 2.01, .48, .05, .07, .05, "orange", .012); q = flat((-.27, 2.62, .36), (.27, 2.62, .36), (.27, 2.74, .60), (-.27, 2.74, .60)); patch(q, "deep", .03, .012, 0); [glow(part_of(q, u, u + .27, .2, .85), .45, .034, False) for u in (.06, .37, .68)]

# ---- the wing: a thick root with a mouth in it, then a blade that hangs down and sweeps ahead to its gun
def root():
    r = lambda x, y0, y1, z0, z1: [(x, y1, z0 + .1), (x, y1, z1 - .1), (x, y1 - .14, z1), (x, y0 + .3, z1), (x, y0, z1 - .14), (x, y0, z0 + .14), (x, y0 + .3, z0), (x, y1 - .14, z0)]; A, B, C = r(2.26, -1.5, 1.16, -.52, .06), r(3.40, -1.75, .34, -.56, .08), r(3.86, -1.35, -.28, -.40, -.02); loft([[tuple(np.array(p) * (1, .985, .96)) for p in s] for s in (A, B, C)][::-1], "black", soft=10)
    slab([(1.22, 2.34, .10), (.40, 3.38, .12), (-.24, 3.86, .02), (-1.36, 3.86, .02), (-1.78, 3.38, .11), (-1.55, 2.34, .14)], (), [[(.85, 2.2), (.05, 3.5), (-.35, 4)], [(-.4, 2.2), (-.55, 4)], [(2, 2.86), (-.5, 2.92), (-2, 2.86)]], .09, ch=.02, gap=.02, step=.008, hatches=[(-.95, 3.14, .24, .16, 0), (.05, 2.62, .22, .2, 0)]); slab([(1.20, 2.34, -.52), (.36, 3.38, -.54), (-.26, 3.84, -.40), (-1.34, 3.84, -.40), (-1.74, 3.38, -.54), (-1.5, 2.34, -.52)], (), [[(-.3, 2.2), (-.5, 4)], [(2, 2.86), (-2, 2.86)]], .06, mat="slate", other="deep")
    a, e = np.array([2.36, 1.10, 0]), np.array([3.38, .30, 0]); q = lambda u, v: tuple(e + (a - e) * u + (.05, .06, -.44 + .44 * v)); patch(q, "orange", .05, .03, 0); patch(part_of(q, .10, .90, .20, .80), "black", .055, .004, 0); glow(part_of(q, .16, .84, .30, .70), 1, .06); [patch(part_of(q, k, k + .03, .2, .8), "burnt", .09, .008, 0) for k in np.linspace(.18, .80, 7)]
    patch(flat((3.80, -.26, -.42), (3.36, .32, -.50), (3.36, .32, .06), (3.80, -.26, -.02)), "dark", .02, .01, .01); works(flat((3.84, -1.34, -.40), (3.84, -.28, -.40), (3.84, -.28, -.02), (3.84, -1.34, -.02)), .3)
    q = flat((3.80, -1.62, -.44), (2.5, -1.80, -.44), (2.5, -1.80, .0), (3.80, -1.62, .0)); works(q, .3)
    with at(3.84, -.80, -.17): turned([(.001, -.62), (.14, -.60), (.17, -.5), (.17, .42), (.13, .5), (.001, .52)], "steel", sides=28); [hoop(.15, .20, y - .05, y + .05, "burnt", sides=28) for y in (-.3, 0, .3)]
def blade():
    z = lambda x: -.10 - .36 * (x - 3.8); out = [(2.12, 4.72), (2.12, 4.96), (1.62, 5.06), (-.42, 5.46), (-1.12, 5.40), (-1.50, 5.30), (-2.86, 3.94), (-3.12, 3.86), (-3.14, 3.62), (-2.86, 3.52), (-1.05, 3.92), (-.55, 3.98), (-.10, 4.26), (1.60, 4.52)]; up = lambda q, d=0.0: [(y, x, z(x) + d) for y, x in q]
    # The core, dark, a little inside of its white.
    m = np.array(out).mean(0); slab(up([tuple(m + (np.array(p) - m) * .985) for p in out], -.05), thick=.12, mat="dark", ch=.02, fine=False, sharp=20)
    white = [(1.58, 4.54), (1.58, 5.05), (-.42, 5.44), (-1.12, 5.38), (-1.50, 5.28), (-2.80, 3.98), (-2.80, 3.56), (-1.05, 3.94), (-.55, 4.0), (-.10, 4.28)]; cut = [[(.62, 4.0), (.50, 5.8)], [(-.40, 4.0), (-.46, 5.8)], [(-1.05, 3.5), (-1.15, 5.8)], [(-1.98, 3.4), (-1.92, 5.2)], [(1.7, 4.86), (-.44, 5.02), (-1.2, 4.94), (-3, 3.72)]]
    slab(up(white, .02), (), cut, .06, ch=.018, gap=.018, step=.006, sharp=20, hatches=[(-.10, 4.66, .16, .26, 0), (-1.55, 4.42, .22, .14, 45)]); slab(up(white, -.18), (), cut[:4], .05, mat="slate", other="deep", ch=.012, gap=.018, sharp=20)
    for tip in ([(2.14, 4.71), (2.14, 4.97), (1.64, 5.07), (1.64, 4.52)], [(-2.86, 3.97), (-3.14, 3.88), (-3.16, 3.60), (-2.86, 3.51)]): slab(up(tip, .035), thick=.24, mat="orange", ch=.03, fine=False, sharp=10)
    q = lambda y0, x0, y1, x1, w=.045: flat(*[(x, y, z(x) + .03) for x, y in ((x0, y0), (x0 + w, y0), (x1 + w, y1), (x1, y1))]); glow(q(-.36, 4.36, 1.0, 4.60), 1, .012); glow(q(-1.02, 4.16, -.46, 4.22), 1, .012)
    pipe([(3.8, -.55, -.14), (4.1, -.62, -.30), (4.4, -.70, -.42)], .05, "steel", 10); pipe([(3.8, -1.05, -.14), (4.1, -1.08, -.30), (4.4, -1.1, -.42)], .035, "burnt", 10)
def gun():
    block(4.62, .85, -.60, .24, .9, .18, "deep", .03)
    with at(4.62, 0, -.66):
        turned([(.001, .35), (.10, .36), (.125, .42), (.125, 1.30), (.10, 1.36), (.09, 1.40)], "deep", sides=28); [hoop(.11, .14, y - .025, y + .025, "steel", sides=28) for y in (.55, .8, 1.05, 1.28)]; turned([(.09, 1.36), (.09, 1.95), (.055, 2.0)], "burnt", sides=24); turned([(.048, 1.95), (.048, 2.62)], "steel", sides=20); turned([(.05, 2.58), (.082, 2.61), (.082, 2.78), (.07, 2.80), (.04, 2.80), (.035, 2.6)], "steel", sides=24)
        for a in range(0, 360, 60): x, y = .10 * math.sin(math.radians(a)), .10 * math.cos(math.radians(a)); pipe([(x, 1.42, y), (x, 1.92, y)], .012, "steel", 6)

# ---- two fins, swept far back
FIN = [(-1.30, .22), (-2.5, .56), (-5.2, .68), (-6.95, .54), (-6.98, .38), (-6.40, .28), (-5.12, -.52), (-4.90, -.74), (-3.62, -.62), (-3.50, -.18), (-2.2, -.24), (-1.5, -.22)]
def fin():
    for s in (1, -1):
        with at(2.66, 0, 0, roll=s * 90 - 8):
            f = lambda pts, h: [(y, -z * s, h) for y, z in pts][::-s if s > 0 else 1]; m = np.array([-4.0, 0.1])
            s > 0 and slab(f([tuple(m + (np.array(p) - m) * .985) for p in FIN], .07), thick=.14, mat="dark", ch=.02, fine=False, sharp=20)
            white = [(-1.6, .28), (-2.5, .53), (-5.15, .655), (-5.95, .59), (-5.62, .02), (-5.1, -.08), (-3.9, .04), (-2.2, -.05), (-1.6, -.05)]; slab(f(white, .11), (), [[(-2.6, -2 * s), (-2.75, 2 * s)], [(-3.75, -2 * s), (-4.05, 2 * s)], [(-4.85, -2 * s), (-5.2, 2 * s)]], .05, ch=.018, gap=.018, step=.006, sharp=20)
            low = [(-3.72, -.10), (-4.95, -.20), (-5.45, -.10), (-5.10, -.48), (-4.88, -.70), (-3.70, -.58)]; slab(f(low, .10), (), [[(-4.3, -2 * s), (-4.5, 2 * s)]], .04, mat="slate", other="deep", ch=.012, gap=.018, sharp=20)
            slab(f([(-6.05, .60), (-6.96, .55), (-6.99, .37), (-6.40, .27), (-5.85, .10)], .115), thick=.10, mat="orange", ch=.03, fine=False, sharp=10)
    with at(2.66, 0, 0, roll=82): glow(flat((.02, -3.0, .115), (.02, -4.9, .115), (-.025, -4.9, .115), (-.025, -3.0, .115)), .9)
def drive():
    with at(1.03, -3.50, -.41):
        with sized(.36): engine(1.25, 5.4, 12, 3)
if __name__ == "__main__":
    there = lambda x, y, z: [round(v / b.METRES, 4) for v in (x, z, -y)]
    TABLE = {"long": 2.1875, "soot": [.24, .60], "glow": 6.0, "engines": [{"at": there(k * 1.03, -3.42, -.41), "r": .0562, "long": .9375} for k in (1, -1)], "muzzles": [[.7219, -.1031, -.4375], [-.7219, -.1031, -.4375]]}
    with twice():
        for f in (nose, shoulder, root, blade, gun, fin, drive): n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    for f in (nose_middle, keel, spine, dome): n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    b.save("raptor", sys.argv[1], TABLE, "quick" in sys.argv, 1.0)
