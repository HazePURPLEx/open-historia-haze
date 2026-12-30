"""The fighter of the player's own fleets, built by us after the Cruiser: white plates over dark works, cool light, a band in the colour of whoever owns it. A broad flat nose, two engines close at its sides, wings that sweep ahead and hang a little, each with a short heavy gun. 14 m long, written in metres. It flies by the dozen, so it is made of few plates.
python fighter.py <out folder> [quick]     gives navy-fighter.bin, read by src/Game/Space/ships/fleetShips.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, numpy as np
from contextlib import contextmanager
import build as b, cruiser as c
from build import at, twice, clad, flat, block, loft, glow, works, slab, patch, part_of, pipe, hoop, turned
b.stack[0] = np.eye(4); b.PALE = .72; b.MATS.update({"orange": ((.91, .455, .18), .42, .05, 0, .04), "eye": ((.018, .035, .055), .07, .3, 0, 0)})
WHITE, DARK = ("white",) * 6 + ("pale",), ("dark", "slate", "deep")
@contextmanager
def sized(k): b.stack.append(b.stack[-1] @ np.diag([k, k, k, 1.0])); yield; b.stack.pop()

# At `y`: half its width, how high its back is, how deep its belly, and where its middle lies.
HULL = [(6.9, .46, .10, .12, -.24), (5.7, .66, .25, .26, -.14), (3.9, .86, .46, .42, -.03), (1.2, .98, .62, .52, 0), (-2.2, 1.06, .66, .54, 0), (-4.7, .86, .52, .44, 0)]
def ring(w, up, low, z): return [(w, z - .04), (w * .97, z + up * .26), (w * .50, z + up), (-w * .50, z + up), (-w * .97, z + up * .26), (-w, z - .04), (-w * .56, z - low), (w * .56, z - low)]
def hull():
    rings = [[np.array([x, y, z]) for x, z in ring(*q)] for y, *q in HULL]; mid = lambda m: np.array([0, 0, m[4]]); loft([[(p - mid(m)) * (.965, 1, .95) + mid(m) for p in r] for r, m in zip(rings, HULL)], "black", soft=10)
    for i in range(5):
        long = HULL[i][0] - HULL[i + 1][0]
        for j in range(8):
            P = flat(rings[i][j], rings[i][(j + 1) % 8], rings[i + 1][(j + 1) % 8], rings[i + 1][j])
            if j in (0, 4): works(part_of(P, .05, .95, .01, .99), .8) if i in (1, 2) else clad(P, DARK, 1, 2, .03, .012, .02, .01, None); continue
            if i == 2 and j == 2: continue  # (there the glass is)
            if j in (1, 2, 3): clad(P, WHITE, 1, max(1, round(long / 1.3)), .035, .014, .022, .008, None)
            else: clad(P, DARK, 1, max(1, round(long / 1.5)), .03, .012, .02, .012, None)
    (y0, *A), (y1, *B) = HULL[:2]; lip = lambda y, k: [(x * k, y, (z + .2) * k - .2) for x, z in ring(*[p + (q - p) * (y0 - y) / (y0 - y1) for p, q in zip(A, B)])]; loft([lip(6.92, .80), lip(6.98, 1.0), lip(6.86, 1.10), lip(6.52, 1.09)], "orange", soft=20)
    with at(0, 6.96, -.24): block(0, 0, 0, .56, .08, .10, "black", .02); glow(flat((.24, .05, -.022), (-.24, .05, -.022), (-.24, .05, .022), (.24, .05, .022)), .9)
    works(flat((-.66, -4.72, -.20), (.66, -4.72, -.20), (.60, -4.72, .20), (-.60, -4.72, .20)), .4); glow(flat((-.30, -4.74, .30), (.30, -4.74, .30), (.30, -4.74, .36), (-.30, -4.74, .36)), .8)
    with twice(): works(flat((.50, 5.60, .115), (.18, 5.60, .135), (.18, 4.95, .235), (.50, 4.95, .215)), .4)
def glass():
    """The pilot's place: dark glass drawn out to the back, a frame round it and two across."""
    S = [(4.35, .10, .33, .40), (3.9, .30, .42, .66), (3.2, .44, .50, .94), (2.3, .50, .55, 1.10), (1.3, .48, .58, 1.06), (.55, .40, .60, .90)]; n = 5 if b.FAR else 11
    arc = lambda w, lo, hi, d=0.0: [((w + d) * math.copysign(abs(math.sin(a)) ** .8, a), lo + (hi - lo + d) * max(0, math.cos(a)) ** .8) for a in np.linspace(-math.pi / 2, math.pi / 2, n)][::-1]
    loft([[(x, y, z) for x, z in arc(w, lo, hi)] for y, w, lo, hi in S], "eye", soft=60, tone=1)
    if b.FAR: return
    for y in (3.55, 1.75):
        w, lo, hi = (float(np.interp(-y, [-q[0] for q in S], [q[k] for q in S])) for k in (1, 2, 3)); loft([[(x, y + d, z) for x, z in arc(w, lo, hi, .022)] for d in (.05, -.05)], "steel", soft=60, tone=1)
    for s in (-1, 1): loft([[(s * (w + .02 + q), y, lo + z) for q, z in ((0, -.10), (.05, -.10), (.03, .07), (-.03, .07))][::s] for y, w, lo, _ in S], "orange", soft=20)
def spine():
    """Behind the glass: a low ridge, white, with a run of open works along its top and a mast."""
    r = lambda y, w, h: [(w, y, .48), (w * .72, y, h), (-w * .72, y, h), (-w, y, .48)]; R = [r(.62, .40, .93), r(-.8, .46, 1.0), r(-3.0, .42, .90), r(-4.5, .26, .60)]; loft([[(x * .95, y, z - .02) for x, y, z in q] for q in R], "black", soft=10)
    for A, B in zip(R, R[1:]):
        for j in (0, 1, 2): P = flat(A[j], A[j + 1], B[j + 1], B[j]); works(part_of(P, .10, .90, .02, .98), .6) if j == 1 and A[0][1] < 0 and A[0][1] > -1 else clad(P, WHITE, 1, 1, .03, .014, .02, .006, None)
    pipe([(.18, -3.3, .85), (.18, -3.45, 1.25), (.18, -3.6, 1.7)], .014, "steel", 6)

# ---- its engines: a long square-shouldered house at each side, a mouth ahead that draws in, light behind
def house():
    r = lambda y, w, h, z=0.0: [(x, y, z + q) for x, q in ((w, -h * .45), (w, h * .5), (w * .55, h), (-w * .55, h), (-w, h * .5), (-w, -h * .45), (-w * .55, -h), (w * .55, -h))]
    with at(1.62, 0, -.10):
        R = [r(1.95, .50, .50), r(.9, .60, .60), (r(-2.2, .64, .64)), r(-4.5, .52, .52)]; loft([[(x * .95, y, z * .95) for x, y, z in q] for q in R], "black", (False, True), soft=10)
        for i, (A, B) in enumerate(zip(R, R[1:])):
            long = A[0][1] - B[0][1]
            for j in range(8):
                P = flat(A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j])
                if j == 0 and i == 1: works(part_of(P, .06, .94, .02, .40), .7); clad(part_of(P, 0, 1, .42, 1), DARK, 1, 1, .03, .012, .02, .01, None); continue
                clad(P, WHITE if j in (0, 1, 2, 3) else DARK, 1, max(1, round(long / 1.5)), .035, .014, .022, .008, None)
        lip = lambda y, k: [(x * k, y, z * k) for x, _, z in r(0, .50, .50)]; loft([lip(1.90, 1.08), lip(2.06, 1.06), lip(2.06, .84), lip(1.6, .80)], "orange", (False, False), soft=20); loft([lip(1.95, .82), lip(1.1, .70)][::-1], "black", (True, False), soft=10)
        if not b.FAR:
            for k in (-.24, 0, .24): block(k, 1.72, 0, .035, .30, .80, "burnt", .01)
            with at(0, 1.30, 0): turned([(.30, 0), (.001, .02)], "blaze", sides=20, tone=1)
        glow(flat((.655, -4.0, -.02), (.69, -2.5, -.02), (.69, -2.5, .06), (.655, -4.0, .06)), .9)
        if b.FAR: turned([(.36, -4.85), (.46, -4.75), (.46, -4.2)], "slate", sides=10); turned([(.001, -4.72), (.36, -4.72)], "blaze", sides=10, tone=1); return
        with at(0, -4.85, 0), sized(.34): c.engine(1.25, 3.2, 8, 2); c.ring_of_light(0, 1.02, -.12, True, 32)  # (light to the edge of its mouth, or a black sickle shows from aslant)

# ---- the wing, the band across it, and the gun it carries
HIGH = lambda x: .02 - .115 * (x - 2.1)
def wing():
    fore, aft = (lambda t: (.35 + 1.75 * t, 2.1 + 4.6 * t)), (lambda t: (-3.9 + 3.6 * t, 2.1 + 4.6 * t)); up = lambda q, d=0.0: [(y, x, HIGH(x) + d) for y, x in q]; part = lambda a, e: [fore(a), fore(e), aft(e), aft(a)]
    slab(up([(y + (-.05 if n < 2 else .05), x) for n, (y, x) in enumerate(part(0, .995))], -.05), thick=.12, mat="dark", step=0, fine=False, sharp=1)
    for a, e, m in ((0, .30, "white"), (.31, .45, "side"), (.46, .50, "orange"), (.51, .93, "white")): slab(up(part(a, e), .01), (), [[(-2.35, 1.5), (1.0, 8)]] + ([[(-.7, 1.5), (.35, 4)]] if a == 0 else []) if m == "white" else (), .06, mat=m, ch=.016, gap=.02, step=.005, fine=False, sharp=1)
    for a, e in ((.02, .45), (.51, .93)): slab(up(part(a, e), -.17), thick=.04, mat="slate", ch=.01, gap=.02, fine=False, sharp=1)
    # Its tip: a short upright plate with a lamp in it.
    x = 6.72; tip = lambda q, d, m: loft([[(x + k, y, z) for y, z in q] for k in (d, -d)], m, soft=10); tip([(1.62, -.62), (-.15, -.62), (-.65, .02), (.68, .02)], .07, "white"); tip([(2.55, -.62), (1.66, -.62), (.72, .02), (1.05, .02)], .075, "orange"); glow(flat((x + .085, .0, -.42), (x + .085, 1.15, -.42), (x + .085, 1.05, -.35), (x + .085, .0, -.35)), .9)
    if b.FAR: return
    for t, k in ((.14, .60), (.66, .42), (.82, .66)):  # (lids on it)
        (y0, x0), (y1, x1) = fore(t), aft(t); y = y0 + (y1 - y0) * k; block(x0, y, HIGH(x0) + .02, .34, .24, .03, "pale", .012); block(x0, y, HIGH(x0) + .037, .22, .13, .02, "dark", .01)
def gun():
    """Under the wing: a long square housing, white over dark, its works open at the side, and one short thick barrel in a guard."""
    r = lambda y, w, h: [(x, y, z) for x, z in ((w, -h * .5), (w, h * .5), (w * .5, h), (-w * .5, h), (-w, h * .5), (-w, -h * .5), (-w * .5, -h), (w * .5, -h))]
    with at(4.6, 0, -.66):
        R = [r(3.75, .24, .20), r(3.2, .34, .31), r(-1.4, .36, .34), r(-2.5, .20, .20)]; loft([[(x * .95, y, z * .95) for x, y, z in q] for q in R], "black", soft=10)
        for i, (A, B) in enumerate(zip(R, R[1:])):
            for j in range(8):
                P = flat(A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j])
                if j == 0 and i == 1: works(part_of(P, .05, .95, .30, .98), .5); clad(part_of(P, 0, 1, 0, .28), "white", 1, 1, .02, .012, .02, .004, None)
                elif j not in (4, 6): clad(P, "orange" if i == 0 and j < 4 else WHITE if j < 4 else DARK, 1, 3 if i == 1 else 1, .02, .012, .02, .006, None)
        turned([(.001, 4.62), (.055, 4.62), (.065, 4.78), (.115, 4.78), (.115, 4.45), (.09, 4.40), (.09, 3.6)], "steel", sides=8 if b.FAR else 16)
        block(0, 3.95, -.0, .30, .42, .24, "burnt", .03); block(0, 4.25, .12, .10, .5, .05, "deep", .015); block(0, 4.25, -.12, .10, .5, .05, "deep", .015)
def fin():
    """Two, on the engines, leaning out; the band goes across them as well."""
    F = lambda a, e: [(-2.7 - 1.9 * a, .42 + 1.75 * a), (-2.7 - 1.9 * e, .42 + 1.75 * e), (-4.75 - 1.2 * e, .42 + 1.75 * e), (-4.75 - 1.2 * a, .42 + 1.75 * a)]
    for roll, s in ((112, -1), (-68, 1)):
        with at(1.72, 0, -.05, roll=roll):
            f = lambda a, e, d: [(y, h * s, d) for y, h in F(a, e)]
            if s > 0: slab(f(0, .99, .035), thick=.07, mat="dark", step=0, fine=False, sharp=1)
            for a, e, m in ((.0, .52, "white"), (.54, .74, "side"), (.76, 1, "white")): slab(f(a, e, .06), thick=.05, mat=m, ch=.014, gap=.018, step=.004, fine=False, sharp=1)
def below():
    for y, l, m in ((3.1, 1.0, "slate"), (.2, 1.5, "dark"), (-2.4, 1.3, "slate")): z = -float(np.interp(-y, [-q[0] for q in HULL], [q[3] - q[4] for q in HULL])) - .05; q = flat((.30, y - l / 2, z), (-.30, y - l / 2, z), (-.30, y + l / 2, z), (.30, y + l / 2, z)); patch(q, "steel", .04, .014, .01); patch(part_of(q, .14, .86, .08, .92), m, .055, .01, .01)
    if not b.FAR: glow(flat((.12, 1.2, -.60), (-.12, 1.2, -.60), (-.12, 1.9, -.58), (.12, 1.9, -.58)), .8)
if __name__ == "__main__":
    def all_of_it():
        with twice():
            for f in (house, wing, gun, fin): n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
        for f in (hull, glass, spine, below): n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    all_of_it(); b.FAR = True; b.dice = np.random.default_rng(7); all_of_it(); b.FAR = False
    allv = np.concatenate([m[0] for m in b.made]); print("from", allv.min(0).round(2), "to", allv.max(0).round(2)); print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far"))
    there = lambda x, y, z: [round(v / b.METRES, 4) for v in (x, z, -y)]
    TABLE = {"long": round(14 / b.METRES, 4), "soot": [0, 0], "glow": 0, "bare": True, "blades": True, "engines": [{"at": there(s * 1.62, -4.95, -.10), "r": .0562, "long": 1.2, "tint": [.45, .72, 1]} for s in (-1, 1)]}
    b.save("navy-fighter", sys.argv[1], TABLE, "quick" in sys.argv, 1.2)
