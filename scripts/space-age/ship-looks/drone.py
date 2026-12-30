"""The space police's drone, built by us after their corvette: a straight-edged black wedge with nobody in it, swept wings with the white band across them, a square pod at each tip, two green engines and a green slit it looks out of. 8 m long, written in metres.
python drone.py <out folder> [quick]     gives drone.bin, read by src/Game/Space/ships/fleetShips.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from contextlib import contextmanager
import numpy as np
import build as b, cruiser as c
from build import at, twice, clad, flat, block, loft, glow, works, slab, patch, part_of, pipe
from cruiser import engine
b.MATS.update({"white": ((.86, .875, .89), .34, 0, 0, .03), "pale": ((.72, .74, .76), .36, .1, 0, .05), "plate": ((.20, .213, .225), .42, .25, 0, .18), "dark": ((.145, .156, .167), .34, .4, 0, .2), "gun": ((.33, .355, .38), .40, .4, 0, .10), "deep": ((.10, .108, .12), .42, .5, 0, .2), "slate": ((.22, .235, .25), .44, .3, 0, .15), "grey": ((.25, .27, .29), .42, .3, 0, .14), "black": ((.028, .031, .035), .6, .2, 0, 0), "eye": ((.02, .05, .03), .08, .3, 0, 0), "lens": ((.05, .30, .09), .06, .2, .35, 0), "burn": ((.16, .62, .22), .4, 0, .8, 0)})
b.RIM, b.HEART, b.HAZE = [.10, .82, .16], [.72, 1, .72], [.03, .30, .05]
b.stack[0] = np.eye(4)
@contextmanager
def sized(k): b.stack.append(b.stack[-1] @ np.diag([k, k, k, 1.0])); yield; b.stack.pop()

# At `y`: half its width, how high its back is, how deep its belly, and where its middle lies.
HULL = [(4.0, .30, .10, .12, -.10), (3.1, .56, .24, .20, -.06), (1.1, .94, .52, .34, 0), (-1.4, 1.12, .64, .42, 0), (-2.9, 1.0, .56, .38, 0)]
def ring(w, up, low, z): return [(w, z - .02), (w * .98, z + up * .30), (w * .52, z + up), (-w * .52, z + up), (-w * .98, z + up * .30), (-w, z - .02), (-w * .58, z - low), (w * .58, z - low)]
def small_things(P, wide, long):
    """What one sees from close by: lids with their latches, rows of bolts, a handle, a vent."""
    if b.FAR: return
    n = b.unit(np.cross(P(1, .5) - P(0, .5), P(.5, 1) - P(.5, 0))); e = lambda u, v, w, l: part_of(P, u - w / wide / 2, u + w / wide / 2, v - l / long / 2, v + l / long / 2); up = lambda u, v, h: P(u, v) + n * h
    for v in np.arange(.45 / long, 1 - .4 / long, 1.15 / long):
        u = b.dice.uniform(.26, .74); kind = b.dice.integers(4)
        if wide < .45: continue
        if kind == 0: patch(e(u, v, .36, .28), "slate", .058, .012, 0); patch(e(u, v, .28, .20), "deep", .068, .01, 0); [patch(e(u + k * .09 / wide, v + .085 / long, .03, .03), "grey", .076, .006, 0) for k in (-1, 1)]
        elif kind == 1: works(lambda a, c, q=e(u, v, .30, .16): q(a, c) + n * .05, .2)
        elif kind == 2: pipe([up(u - .1 / wide, v, .04), up(u - .1 / wide, v, .10), up(u + .1 / wide, v, .10), up(u + .1 / wide, v, .04)], .010, "grey", 6)
        else: [patch(e(u + k * .07 / wide, v, .028, .028), "grey", .058, .006, 0) for k in (-2, -1, 0, 1, 2)]
def hull():
    rings = [[np.array([x, y, z]) for x, z in ring(*q)] for y, *q in HULL]; loft([[(p - (0, 0, m[4])) * (.965, 1, .95) + (0, 0, m[4]) for p in r] for r, m in zip(rings, HULL)], "black", soft=10)
    for i in range(4):
        for j in range(8):
            P = flat(rings[i][j], rings[i][(j + 1) % 8], rings[i + 1][(j + 1) % 8], rings[i + 1][j]); wide = np.linalg.norm(P(1, 1) - P(0, 1)); long = np.linalg.norm(P(0, 1) - P(0, 0))
            if j in (0, 4) and 0 < i < 3: works(part_of(P, .06, .94, .02, .98), .5); continue  # (its sides stand open: vents, cables and lids in a long trough)
            if j == 2 and i == 0: continue
            clad(P, ["plate", "dark", "gun"], max(1, round(wide / .62)), max(1, round(long / .95)), .035, .02, .026, .012, None, uneven=.45); (i, j) == (1, 2) or small_things(P, wide, long)
    r = rings[0]; q = flat(r[4], r[1], r[2], r[3]); loft([[tuple(p) for p in r], [tuple((p - (0, 0, -.1)) * (.8, 1, .7) + (0, .12, -.1)) for p in r]][::-1], "gun", soft=10)
def eye():
    """What it sees with: a slope of dark glass with a slit of light across it, under a brow of white."""
    a, d = HULL[0], HULL[1]; zf, zb = a[4] + a[2], d[4] + d[2]; P = flat((-.16, 4.0, zf), (.16, 4.0, zf), (.29, 3.1, zb), (-.29, 3.1, zb)); patch(P, "eye", .02, .02, .02); patch(part_of(P, 0, 1, .90, 1), "white", .06, .02, 0)
    with at(0, 2.66, .28, tilt=-108):  # (its great lens, where another ship has its pilot, and two small ones beside it; their axis is y, their front at the lower end)
        for x, y, r in ((0, 0, .33), (.40, .10, .085), (-.40, .10, .085)):
            with at(x, y, -.34 if r < .2 else 0):
                b.hoop(r * .80, r * 1.22, -.16, .20, "gun", sides=36); b.hoop(r * .72, r * .84, -.12, .20, "deep", sides=36); b.turned([(r * .82 * np.sin(t), -.11 * np.cos(t) - .02) for t in np.linspace(.001, np.pi / 2, 7)], "lens", sides=36, soft=80, tone=1); b.turned([(.001, -.142), (r * .34, -.128)], "burn", sides=24, soft=80, tone=1)
    with at(0, 4.14, -.10): glow(lambda u, v: np.array([.19 - .38 * u, 0, -.028 + .056 * v]), 1)
    for s in (-1, 1):  # its lamps, one either side under the nose
        with at(s * .2, 3.7, -.27): block(0, 0, 0, .13, .42, .10, "gun", .03); glow(lambda u, v: np.array([.045 - .09 * u, .215, -.03 + .06 * v]), .8, halo=False)
def back():
    """A low spine down its back with the force's white shield on it, two fins and what it hears with."""
    loft([[(x, y, z) for x, z in ((w, .50), (w * .62, h), (-w * .62, h), (-w, .50))] for y, w, h in ((1.0, .20, .56), (.3, .40, .82), (-2.3, .44, .90), (-3.0, .34, .72))], "plate", soft=10); works(flat((.24, -.2, .855), (-.24, -.2, .855), (-.24, -.75, .865), (.24, -.75, .865)), .3)
    shape = [(-1.02, 0), (-1.10, .23), (-1.62, .20), (-1.96, 0), (-1.62, -.20), (-1.10, -.23)]; slab([(y, x, .915) for y, x in shape], thick=.05, mat="white", step=0, fine=False); slab([(y * .62 - .54, x * .55, .935) for y, x in shape], thick=.05, mat="black", step=0, fine=False)
    glow(flat((-.045, -1.72, .945), (.045, -1.72, .945), (.045, -1.34, .945), (-.045, -1.34, .945)), .7, halo=False)
    pipe([(.12, -2.5, .85), (.12, -2.62, 1.2), (.12, -2.75, 1.62)], .014, "gun")
def wing():
    """Swept back, thin, in three rows of plates, with the white band where the corvette has its own."""
    top = [(.75, .92, .20), (-1.35, 2.92, .02), (-2.75, 2.92, .02), (-2.45, .98, .20)]; edge = lambda y0, x0, y1, x1, t: (y0 + (y1 - y0) * t, x0 + (x1 - x0) * t); fore, aft = (lambda t: edge(.75, .92, -1.35, 2.92, t)), (lambda t: edge(-2.45, .98, -2.75, 2.92, t)); high = lambda x: .20 - .18 * (x - .92) / 2.0
    for t0, t1, m, up in ((0, .40, "plate", 0), (.415, .545, "white", .012), (.56, .60, "white", .012), (.615, 1, "plate", 0)):
        q = [fore(t0), fore(t1), aft(t1), aft(t0)]; cuts = [[(-.95 - .2 * t0, .5), (-1.55 - .2 * t0, 3.2)]] if m == "plate" else []; cuts += [[(y_, .5), (y_ - .9, 3.2)] for y_ in (.35,)] if m == "plate" else []; slab([(y, x, high(x) + up) for y, x in q], cuts=cuts, thick=.05, mat=m, step=.01, fine=False, sharp=1); slab([(y, x, high(x) - .11) for y, x in q], cuts=cuts, thick=.05, mat=m, step=.006, fine=False, sharp=1)
    q = [fore(.0), fore(1), aft(1), aft(0)]; slab([(y - .05 * (y > -2) + .05 * (y < -2), x, high(x) - .035) for y, x in q], thick=.09, mat="gun", step=0, fine=False, sharp=1)
    for t, k in ((.18, .34), (.30, .62), (.76, .5), (.88, .3)):  # (lids and bolts on it)
        (y0, x0), (y1, x1) = fore(t), aft(t); x, y = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k; block(x, y, high(x) + .012, .24, .20, .035, "gun", .012); block(x, y, high(x) + .030, .17, .13, .02, "deep", .01); [block(x + q * .16, y, high(x) + .012, .026, .026, .03, "grey", .008) for q in (-1, 1)]
    for t in (.12, .74): (y, x), (y1, x1) = aft(t), aft(t + .14); block((x + x1) / 2, (y + y1) / 2 - .03, high(x) - .06, abs(x1 - x) * .9, .10, .10, "deep", .02)
def pod():
    """At the tip of the wing: a long square box, blunt before and behind, with a barrel under it."""
    with at(3.04, -1.75, -.02):
        r = lambda y, w, h: [(x, y, z) for x, z in ((w, -h * .55), (w, h * .55), (w * .5, h), (-w * .5, h), (-w, h * .55), (-w, -h * .55), (-w * .5, -h), (w * .5, -h))]; loft([r(1.55, .12, .10), r(1.20, .19, .17), r(-1.10, .21, .20), r(-1.45, .15, .14)], "plate", soft=10)
        for y in (.86, -.72): loft([r(y + .06, .215, .205), r(y - .06, .215, .205)], "gun", soft=10)
        glow(lambda u, v: np.array([.06 - .12 * u, 1.565, -.035 + .07 * v]), .9); patch(flat((.212, -.45, -.05), (.212, .55, -.05), (.206, .55, .06), (.212, -.45, .06)), "white", .012, .01, 0); glow(flat((.226, -.36, -.012), (.226, .46, -.012), (.226, .46, .022), (.226, -.36, .022)), .7, halo=False)
        with at(0, .55, -.25): block(0, -.35, 0, .14, .9, .14, "gun", .03); b.hoop(0, .045, .1, 1.05, "deep", sides=20); b.hoop(.018, .062, 1.0, 1.2, "gun", sides=20)
def drives():
    white = b.MATS["white"]; b.MATS["white"] = b.MATS["gun"]  # (white is for its marks alone)
    with at(.50, -3.05, .06), sized(.30): engine(1.25, 3.4, 10, 3)
    b.MATS["white"] = white
    with at(.50, -2.93, .06):
        b.turned([(.172, 0), (.296, 0)][::-1], "burn", sides=40); b.turned([(.30, -.012), (.17, -.012)], "burn", sides=40)
        for k in range(14):  # (dark vanes before its light)
            with at(0, -.02, 0, roll=360 * k / 14): block(0, 0, .235, .022, .07, .15, "deep", .008)
        b.hoop(.225, .243, -.06, -.02, "deep", sides=36)
if __name__ == "__main__":
    def all_of_it():
        with twice(): wing(); pod(); drives()
        hull(); eye(); back(); block(0, -2.86, .06, 1.5, .1, .6, "black")
    all_of_it(); b.FAR = True; b.dice = np.random.default_rng(7); all_of_it(); b.FAR = False
    ys = np.concatenate([m[0][:, 1] for m in b.made]); print("from", ys.min(), "to", ys.max())
    there = lambda x, y, z: [round(v / b.METRES, 4) for v in (x, z, -y)]
    TABLE = {"long": round(8 / b.METRES, 4), "soot": [0, 0], "glow": 0, "bare": True, "forged": True, "cast": [.10, .82, .16], "engines": [{"at": there(s * .5, -2.99, .06), "r": round(.125 / b.METRES, 4), "long": 2, "tint": [.25, 1, .4]} for s in (-1, 1)], "lamps": []}
    print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far")); b.save("drone", sys.argv[1], TABLE, "quick" in sys.argv, 1.4)
