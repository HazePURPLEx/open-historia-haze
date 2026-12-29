"""The Kestrel, built plate by plate over the lines it always had (fly/ships.js, for a design of his own and from far away): the thin nose, the two engines at its sides, the wings swept ahead with a gun at the end of each, the two fins. White over dark works with a band of blue, like the Cruiser. 16 m long, written in metres.
python kestrel.py <out folder> [quick]     gives kestrel.bin, read by src/Game/Space/fly/found.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import build as b, cruiser as c, raptor
from raptor import sized
from build import at, twice, clad, flat, block, loft, glow, works, slab, patch, part_of, pipe, hoop, turned
b.MATS["side"] = ((.27, .43, .64), .3, 0, 0, .03); b.ROLES.update(white=1, pale=1, side=2, orange=2)  # (what a design of his own paints)
WHITE, DARK = ("white",) * 6 + ("pale",), ("dark", "slate", "deep")

def shell(R, how, inner=.955, ends=(True, True)):
    """A body through rings of eight points: black inside, and `how(i, j, P, long)` for every field of its skin."""
    R = [np.array(r, float) for r in R]; loft([(r - r.mean(0)) * (inner, 1, inner) + r.mean(0) for r in R], "black", ends, soft=10)
    for i, (A, B) in enumerate(zip(R, R[1:])):
        for j in range(8): how(i, j, flat(A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j]), A[0][1] - B[0][1])
def skin(P, mats, long, each=1.2, rows=1, th=.035): clad(P, mats, rows, max(1, round(long / each)), th, .012, .018, .007, None)
def lamp(P, much=1.0, up=.02): patch(P, "deep", up + .02, .008, .02); glow(part_of(P, .12, .88, .22, .78), much, up + .03, False)

# At `y`: half its width, how high its back is, how deep its belly, where its middle lies.
HULL = [(9.25, .20, .11, .13, -.20), (7.36, .55, .29, .35, -.13), (5.6, .79, .46, .50, -.07), (3.84, 1.02, .64, .64, 0), (0, 1.34, .92, .77, 0), (-3.97, 1.28, .94, .70, 0), (-6.0, .80, .60, .46, 0)]
def ring(y, w, up, low, z): return [(x, y, z + q) for x, q in ((w, -.13 * up - .03), (w * .97, up * .30), (w * .50, up), (-w * .50, up), (-w * .97, up * .30), (-w, -.13 * up - .03), (-w * .52, -low), (w * .52, -low))]
def hull():
    def how(i, j, P, long):
        if j in (0, 4):  # (along its side: a seam of works, under white)
            if i in (1, 2, 3): works(part_of(P, .02, .98, .02, .60), .5); skin(part_of(P, 0, 1, .62, 1), WHITE, long, 1.0, 1, .05)
            else: skin(P, DARK, long, .9)
        elif j == 2: (None if i == 3 else works(part_of(P, .3, .7, .50, .94), .42) if i == 4 else None); i in (3, 4) or skin(P, WHITE, long, .9)
        elif j in (1, 3): skin(P, WHITE, long, 1.0, 1 if i < 2 else 2)
        else: skin(P, DARK, long, 1.0, 1 if i < 2 else 2, .03)
    shell([ring(*q) for q in HULL], how)
    # Its nose: a cap of orange, a small eye in it, two fine feelers.
    (y0, *A), (y1, *B) = HULL[:2]; lip = lambda y, k: [(x * k, y, (z + .2) * k - .2) for x, _, z in ring(y, *[p + (q - p) * (y0 - y) / (y0 - y1) for p, q in zip(A, B)])]; loft([lip(9.30, .62), lip(9.34, .92), lip(9.22, 1.16), lip(8.86, 1.12)], "orange", soft=20)
    with at(0, 9.33, -.20): block(0, 0, 0, .20, .05, .08, "black", .015); glow(flat((.075, .03, -.018), (-.075, .03, -.018), (-.075, .03, .018), (.075, .03, .018)), .9)
    # Its stern, between the engines.
    with at(0, -6.0, 0): works(flat((-.60, -.02, -.26), (.60, -.02, -.26), (.54, -.02, .26), (-.54, -.02, .26)), .3); glow(flat((-.26, -.05, .36), (.26, -.05, .36), (.26, -.05, .42), (-.26, -.05, .42)), .8)
def sides():
    side = lambda y0, y1: (lambda A, B: flat(A[0], A[1], B[1], B[0]))(*[np.array(ring(y, *[float(np.interp(-y, [-q[0] for q in HULL], [q[k] for q in HULL])) for k in (1, 2, 3, 4)])) for y in (y0, y1)])
    for y in (6.6, 5.0, 4.3): lamp(part_of(side(y, y - .34), 0, 1, .16, .48), 1, .06)
    for (y0, y1), m in (((7.34, 6.92), "side"), ((6.86, 6.74), "orange")):  # (the band across its nose)
        A, B = [np.array(ring(y, *[float(np.interp(-y, [-q[0] for q in HULL], [q[k] for q in HULL])) for k in (1, 2, 3, 4)])) for y in (y0, y1)]; [patch(flat(A[j], A[j + 1], B[j + 1], B[j]), m, .055, .012, .004) for j in (0, 1)]; patch(flat(A[2], (0, y0, A[2][2]), (0, y1, B[2][2]), B[2]), m, .055, .012, 0)
def glass():
    """The Raptor's own glass, with whoever flies it, set on this one's back."""
    first, lamps = len(b.made), len(b.lamps); raptor.dome(); by = np.array([0, -.42, .37])
    for n in range(first, len(b.made)): v, *rest = b.made[n]; b.made[n] = (v + by, *rest)
    for n in range(lamps, len(b.lamps)): p, *rest = b.lamps[n]; b.lamps[n] = (tuple(np.array(p) + by), *rest)
    # The brow ahead of it, where the glass meets the nose.
    loft([[(-.12, 4.7, .52), (.12, 4.7, .52), (.12, 4.7, .56), (-.12, 4.7, .56)], [(-.30, 3.95, .56), (.30, 3.95, .56), (.22, 3.95, .78), (-.22, 3.95, .78)], [(-.36, 3.55, .56), (.36, 3.55, .56), (.28, 3.55, .84), (-.28, 3.55, .84)]][::-1], "deep", soft=10)
def spine():
    """Behind the glass: a ridge, white over its sides, works along its top, a mast and a vent."""
    r = lambda y, w, h: [(w, y, .72), (w * .74, y, h), (-w * .74, y, h), (-w, y, .72)]; R = [r(.46, .60, 1.44), r(-1.0, .58, 1.42), r(-2.9, .50, 1.27), r(-4.6, .32, 1.08), r(-5.6, .18, .84)]; loft([[(x * .95, y, z - .025) for x, y, z in q] for q in R], "black", soft=10)
    for i, (A, B) in enumerate(zip(R, R[1:])):
        for j in (0, 1, 2):
            P = flat(A[j], A[j + 1], B[j + 1], B[j]); long = A[0][1] - B[0][1]
            if j == 1 and i in (1, 2): works(part_of(P, .12, .88, .03, .97), .34); [patch(part_of(P, u, u + .10, 0, 1), "white", .05, .012, 0) for u in (0, .90)]
            else: skin(P, WHITE, long, .95, 1, .04)
    A, B = r(.44, .615, 1.455), r(.16, .615, 1.455); [patch(flat(np.array(A[j]), np.array(A[j + 1]), np.array(B[j + 1]), np.array(B[j])), "orange", .03, .01, 0) for j in (0, 1, 2)]
    pipe([(.14, -3.7, 1.15), (.14, -3.85, 1.55), (.14, -4.05, 2.05)], .013, "steel", 6); pipe([(-.12, -3.9, 1.12), (-.12, -4.0, 1.5)], .010, "steel", 6)

# ---- an engine at each side: a mouth ahead that draws in, light behind
def house():
    r = lambda y, w, h: [(x, y, q) for x, q in ((w, -h * .42), (w, h * .42), (w * .60, h), (-w * .60, h), (-w, h * .42), (-w, -h * .42), (-w * .60, -h), (w * .60, -h))]
    with at(2.05, 0, 0):
        def how(i, j, P, long):
            if j == 0:
                if i == 1: works(part_of(P, .03, .97, .30, .97), .34); skin(part_of(P, 0, 1, 0, .28), WHITE, long, 1.1)
                else: skin(P, DARK, long, .8)
            elif j in (1, 2, 3): skin(P, WHITE, long, 1.05, 1 if j == 2 else 1, .04)
            else: skin(P, DARK, long, 1.1)
        shell([r(1.80, .50, .47), r(.64, .74, .70), r(-3.84, .80, .76), r(-5.75, .62, .60)], how, .95, (False, True))
        lip = lambda y, k: [(x * k, y, z * k) for x, _, z in r(0, .50, .47)]; loft([lip(1.72, 1.10), lip(1.92, 1.07), lip(1.92, .84), lip(1.45, .80)], "orange", (False, False), soft=20); loft([lip(1.80, .82), lip(.9, .70)][::-1], "black", (True, False), soft=10)
        for k in (-.26, -.09, .09, .26): block(k, 1.60, 0, .03, .28, .74, "burnt", .008)
        with at(0, 1.18, 0): turned([(.30, 0), (.001, .02)], "blaze", sides=24, tone=1)
        for y in (-.35, -2.75): block(0, y, .735 + .012 * (-y), .46, .62, .05, "pale", .02); block(0, y, .77 + .012 * (-y), .30, .42, .03, "dark", .012)
        lamp(flat((.77, -4.6, .02), (.735, -5.1, .02), (.735, -5.1, .16), (.77, -4.6, .16)), 1, .04)
        for y in (-1.45, -1.62): hoop_ = r(y, .83, .79); below = r(y - .10, .83, .79); [patch(flat(np.array(hoop_[j]), np.array(hoop_[j + 1]), np.array(below[j + 1]), np.array(below[j])), "side" if y > -1.5 else "orange", .02, .008, 0) for j in (1, 2, 3)]
        with at(0, -6.55, 0), sized(.42): first = len(b.made); c.engine(1.25, 2.6, 12, 2); c.ring_of_light(0, 1.02, -.12, True, 40); b.piece(first, 2)

# ---- the wing, swept ahead, and the gun at its end
FORE, AFT, HIGH = (lambda x: -.13 + .600 * (x - 2.56)), (lambda x: -5.2 + 1.02 * (x - 2.56)), (lambda x: -.02 - .1016 * (x - 2.56))
def wing():
    up = lambda q, d=0.0: [(y, x, HIGH(x) + d) for y, x in q]; part = lambda a, e, f=0.0, t=0.0: [(FORE(a) - f, a), (FORE(e) - f, e), (AFT(e) + t, e), (AFT(a) + t, a)]
    slab(up(part(2.5, 7.62, .05, .05), -.05), thick=.12, mat="dark", step=0, fine=False, sharp=1)
    lead = lambda a, e: [(FORE(a), a), (FORE(e), e), (FORE(e) - .34, e), (FORE(a) - .42, a)]
    for a, e, m in ((2.62, 4.55, "white"), (4.60, 5.22, "side"), (5.27, 5.42, "orange"), (5.47, 7.50, "white")):
        inner = part(a, e, .40, .52 if m == "white" else 0); slab(up(lead(a, e) if m == "white" else part(a, e), .015), thick=.07, mat="pale" if m == "white" else m, ch=.016, gap=.02, step=.004, fine=False, sharp=1)
        if m != "white": continue
        slab(up(inner, .015), (), [[(-9, a + (e - a) * .5), (9, a + (e - a) * .52)], [(FORE(a) - 2.1, a - 1), (FORE(e) - 1.5, e + 1)]], .07, mat="white", ch=.016, gap=.02, step=.005, sharp=1)
        slab(up([(AFT(a) + .46, a), (AFT(e) + .46, e), (AFT(e), e), (AFT(a), a)], .0), (), [[(-9, (a + e) / 2), (9, (a + e) / 2)]], .055, mat="slate", other="deep", ch=.012, gap=.02, step=.004, fine=False, sharp=1)  # (what it steers with)
    for a, e in ((2.62, 5.42), (5.47, 7.50)): slab(up(part(a, e, .06, .06), -.17), (), [[(-9, (a + e) / 2), (9, (a + e) / 2)]], .045, mat="slate", other="deep", ch=.01, gap=.02, sharp=1)
    for x, k, w, l in ((3.4, .40, .40, .30), (4.1, .62, .26, .34), (6.0, .46, .30, .24), (6.9, .58, .26, .30)): y = FORE(x) + (AFT(x) - FORE(x)) * k; block(x, y, HIGH(x) + .03, w, l, .03, "pale", .012); block(x, y, HIGH(x) + .05, w * .62, l * .55, .02, "dark", .01)
    y = lambda x: AFT(x) + .20; glow(flat((3.0, y(3.0) - .03, HIGH(3.0) + .02), (4.3, y(4.3) - .03, HIGH(4.3) + .02), (4.3, y(4.3) + .03, HIGH(4.3) + .02), (3.0, y(3.0) + .03, HIGH(3.0) + .02)), .8, .012, False)
def gun():
    r = lambda y, w, h: [(x, y, z) for x, z in ((w, -h * .45), (w, h * .45), (w * .5, h), (-w * .5, h), (-w, h * .45), (-w, -h * .45), (-w * .5, -h), (w * .5, -h))]
    with at(7.78, 0, -.58):
        def how(i, j, P, long):
            if j == 0 and i == 1: works(part_of(P, .10, .90, .08, .92), .28)
            else: skin(P, "orange" if i == 0 and j < 4 else WHITE if j in (0, 1, 2, 3, 4) else DARK, long, .9, 1, .02)
        shell([r(4.05, .17, .17), r(3.60, .25, .25), r(-.2, .27, .27), r(-1.0, .15, .15)], how, .93)
        turned([(.001, 6.50), (.045, 6.50), (.05, 6.62), (.10, 6.62), (.115, 6.56), (.115, 6.12), (.075, 6.06), (.075, 5.2), (.105, 5.15), (.105, 4.0)][::-1], "steel", sides=24)
        for y in (4.25, 4.55, 4.85): hoop(.10, .145, y - .05, y + .05, "burnt", sides=24)
        for a in range(0, 360, 90): x, z = .118 * np.sin(np.radians(a + 45)), .118 * np.cos(np.radians(a + 45)); pipe([(x, 4.0, z), (x, 5.12, z)], .014, "deep", 6)
        lamp(flat((.27, 3.0, .02), (.27, 2.55, .02), (.27, 2.55, .11), (.27, 3.0, .11)), 1, .03)
def fin():
    """Two, on the engines, leaning out, the band across them too."""
    H = lambda a: .40 + 2.45 * a; F = lambda a, e, f=0.0, t=0.0: [(-3.2 - 2.35 * a - f, H(a)), (-3.2 - 2.35 * e - f, H(e)), (-6.3 - .85 * e + t, H(e)), (-6.3 - .85 * a + t, H(a))]
    for roll, s in ((118, -1), (-62, 1)):
        with at(2.0, 0, .16, roll=roll):
            f = lambda q, d: [(y, h * s, d) for y, h in q]
            if s > 0: slab(f(F(0, .99, .04, .04), .035), thick=.07, mat="dark", step=0, fine=False, sharp=1)
            for a, e, m in ((0, .54, "white"), (.56, .72, "side"), (.735, .765, "orange"), (.78, 1, "white")):
                slab(f(F(a, e, 0, .62 if m == "white" else 0), .06), (), [[(-9, (H(a) + H(e)) / 2 * s), (9, (H(a) + H(e)) / 2 * s)]] if a == 0 else (), .05, mat=m, ch=.014, gap=.018, step=.004, fine=a == 0, sharp=1)
                if m == "white": lo, hi = -6.3 - .85 * a, -6.3 - .85 * e; slab(f([(lo + .58, H(a)), (hi + .58, H(e)), (hi, H(e)), (lo, H(a))], .055), thick=.04, mat="slate", ch=.012, gap=.018, step=.004, fine=False, sharp=1)
def below():
    z = lambda y: -float(np.interp(-y, [-q[0] for q in HULL], [q[3] - q[4] for q in HULL])) - .04
    for y, l, w, m in ((5.2, 1.0, .30, "slate"), (2.6, 1.7, .44, "dark"), (-.4, 1.5, .50, "slate"), (-3.0, 1.6, .46, "dark")): q = flat((w, y - l / 2, z(y - l / 2)), (-w, y - l / 2, z(y - l / 2)), (-w, y + l / 2, z(y + l / 2)), (w, y + l / 2, z(y + l / 2))); patch(q, "steel", .04, .014, .01); patch(part_of(q, .10, .48, .06, .94), m, .055, .01, .01); patch(part_of(q, .52, .90, .06, .94), m, .055, .01, .01); [patch(part_of(q, u, u + .06, .02, .10), "bright", .07, .006, 0) for u in (.20, .74)]
    for y in (3.75, .95): lamp(flat((.18, y - .12, z(y) - .02), (-.18, y - .12, z(y) - .02), (-.18, y + .12, z(y) - .02), (.18, y + .12, z(y) - .02)), .8, .02)
if __name__ == "__main__":
    with twice():
        for f in (sides, house, wing, gun, fin): n = len(b.made); f(); f is gun and b.piece(n, 1); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    for f in (hull, spine, glass, below): n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    allv = np.concatenate([m[0] for m in b.made]); print("\nfrom", allv.min(0).round(2), "to", allv.max(0).round(2))
    there = lambda x, y, z: [round(v / b.METRES, 4) for v in (x, z, -y)]
    TABLE = {"long": 2.5, "soot": [.5, 1.05], "glow": 6.0, "engines": [{"at": there(s * 2.05, -6.45, 0), "r": .08, "long": .85} for s in (1, -1)], "muzzles": [there(s * 7.78, 6.65, -.58) for s in (1, -1)]}
    print(TABLE); b.save("kestrel", sys.argv[1], TABLE, "quick" in sys.argv, 1.0)
