"""The Anvil, built plate by plate over the lines it always had (fly/ships.js): a broad middle, an armoured side left and right of it with slabs that stand off, and the long gun between them. White over dark works, a band of blue, orange at its rims.
python anvil.py <out folder> [quick]     gives anvil.bin, read by src/Game/Space/fly/found.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import build as b, cruiser as c, raptor
import kestrel as k
from raptor import sized
from kestrel import DARK, WHITE, lamp, shell, skin
from build import at, twice, flat, block, loft, glow, works, slab, patch, part_of, pipe, hoop, turned, louvres_

# At `y`: half its width, how high its back is, how deep its belly.
eight = lambda y, w, up, low, x=0.0, z=0.0, f=.62: [(x + p, y, z + q) for p, q in ((w, -.40 * low), (w, .40 * up), (w * f, up), (-w * f, up), (-w, .40 * up), (-w, -.40 * low), (-w * f, -low), (w * f, -low))]
quad = lambda A, B, j: flat(*[np.array(q) for q in (A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j])])
MIDDLE = [(3.2, 1.54, .77, 1.02), (1.28, 2.30, 1.73, 1.54), (-4.8, 2.56, 1.98, 1.66), (-8.0, 2.18, 1.41, 1.28)]
FLANK = [(8.64, .32, .30, .52, 3.20, -.38), (6.72, .96, .83, 1.05, 3.46, -.19), (1.28, 1.35, 1.41, 1.47, 3.84, 0), (-6.08, 1.45, 1.54, 1.47, 3.97, 0), (-8.45, 1.22, 1.28, 1.22, 3.84, 0)]
def middle():
    def how(i, j, P, long):
        if j == 2 and i == 1: [skin(part_of(P, u0, u1, 0, 1), WHITE, long, 1.1) for u0, u1 in ((0, .27), (.73, 1))]; works(part_of(P, .29, .71, .52, .98), .5)
        elif j == 2: skin(P, WHITE, long, 1.0, 3, .05)
        elif j in (1, 3): skin(P, WHITE, long, 1.1, 1, .05)
        elif j in (0, 4): works(part_of(P, .05, .95, .02, .98), .55) if i else skin(P, DARK, long, .8)
        elif j == 6: skin(P, DARK, long, 1.2, 3, .04)
        else: skin(P, DARK, long, 1.1, 1, .04)
    shell([eight(*q) for q in MIDDLE], how, .96)
    # Its brow: a plate of orange over the gun, a row of small lights under it.
    A, B = eight(3.22, 1.56, .80, 1.02), eight(2.86, 1.71, .98, 1.12); [patch(quad(A, B, j), "orange", .05, .014, 0) for j in (1, 2, 3)]
    for x in (-.62, 0, .62): glow(flat((x + .20, 3.23, .34), (x - .20, 3.23, .34), (x - .20, 3.23, .46), (x + .20, 3.23, .46)), .9, .03)
    # Its stern, between and round the two small engines: works, a light, two vents.
    works(flat((-1.9, -8.02, -.9), (1.9, -8.02, -.9), (1.7, -8.02, .95), (-1.7, -8.02, .95)), .42)
    y = -8.04; glow(flat((-.30, y - .04, 1.02), (.30, y - .04, 1.02), (.30, y - .04, 1.10), (-.30, y - .04, 1.10)), .8)
    # Behind the glass a ridge, with a mast and two lids.
    R = [[(w, y, 1.7), (w * .8, y, h), (-w * .8, y, h), (-w, y, 1.7)] for y, w, h in ((-2.0, .62, 2.86), (-3.4, .62, 2.84), (-5.2, .50, 2.62), (-6.6, .30, 2.10))]; loft([[(x * .95, y, z - .03) for x, y, z in q] for q in R], "black", soft=10)
    for i, (A, B) in enumerate(zip(R, R[1:])):
        for j in (0, 1, 2):
            P = flat(*[np.array(q) for q in (A[j], A[j + 1], B[j + 1], B[j])]); works(part_of(P, .14, .86, .05, .95), .3) if j == 1 and i == 1 else skin(P, "orange" if i == 0 and False else WHITE, A[0][1] - B[0][1], .9, 1, .045)
    A, B = [[(x * 1.03, y + d, z + .015) for x, y, z in R[0]] for d in (.02, -.26)]; [patch(flat(*[np.array(q) for q in (A[j], A[j + 1], B[j + 1], B[j])]), "orange", .035, .012, 0) for j in (0, 1, 2)]
    pipe([(.22, -4.6, 2.6), (.22, -4.8, 3.3), (.22, -5.1, 4.0)], .018, "steel", 6); pipe([(-.18, -4.9, 2.6), (-.18, -5.0, 3.2)], .014, "steel", 6)
    for s in (-1, 1):
        for y in (-3.3, -5.6): block(s * 1.42, y, 1.93 - .006 * abs(y + 4), .52, .9, .06, "pale", .02); block(s * 1.42, y, 1.965, .36, .66, .03, "dark", .012)
def glass():
    """The Raptor's own glass, with whoever flies it, set on this one's back."""
    first, lamps = len(b.made), len(b.lamps); raptor.dome(); by = np.array([0, -2.75, 1.52])
    for n in range(first, len(b.made)): v, *rest = b.made[n]; b.made[n] = (v + by, *rest)
    for n in range(lamps, len(b.lamps)): p, *rest = b.lamps[n]; b.lamps[n] = (tuple(np.array(p) + by), *rest)
    # A collar of white round it, from the hull's back up to its sill, longer before it than beside it.
    sill = [(y - 2.75, w + .035, lo + 1.50) for y, w, lo, hi in raptor.SILL] + [(1.31, .10, 1.905)]; top = lambda y: 1.73 + .25 * (1.28 - y) / 6.08 if y < 1.28 else 1.73 - .5 * (y - 1.28)
    right = [(-1.96, .98), (.55, .98), (1.62, .62)]; rim = [(y, x, top(y) + .035) for y, x in right]; rim = rim + [(y, -x, z) for y, x, z in rim[::-1]]
    slab(rim, [(y, x * s, z) for y, x, z in sill for s in (-1, 1)], [[(-.62, 9), (-.62, -9)], [(.62, 9), (.62, -9)], [(9, 0), (1.2, 0)]], .16, mat="white", ch=.03, gap=.03, holes=[[(y, x) for y, x, _ in sill] + [(y, -x) for y, x, _ in sill[::-1]]], step=.004, fine=False, sharp=1)

# ---- its sides
def flank():
    R = [eight(y, w, up, low, x, z) for y, w, up, low, x, z in FLANK]
    def how(i, j, P, long):
        if j == 0: works(part_of(P, .05, .95, .04, .96), .6) if i in (1, 2) else skin(P, WHITE if i == 0 else DARK, long, .9)
        elif j in (1, 2): skin(P, WHITE, long, 1.05, 2 if j == 2 and i else 1, .05)
        elif j == 3: skin(P, WHITE if i == 0 else DARK, long, 1.0, 1, .04)
        elif j == 4: works(part_of(P, .05, .95, .05, .95), .55) if i in (1, 2) else skin(P, DARK, long, .9)
        else: skin(P, DARK, long, 1.2, 1, .04)
    shell(R, how, .955)
    # Its bow: a cap of orange, a slit of light, two lamps on its cheek.
    lip = lambda y, q: [(3.20 + (x - 3.20) * q, y, -.38 + (z + .38) * q) for x, _, z in R[0]]; loft([lip(8.70, .70), lip(8.74, .95), lip(8.62, 1.14), lip(8.22, 1.42)], "orange", soft=20); glow(flat((3.36, 8.75, -.44), (3.04, 8.75, -.44), (3.04, 8.75, -.36), (3.36, 8.75, -.36)), 1)
    A, B = [eight(y, *[float(np.interp(-y, [-q[0] for q in FLANK], [q[n] for q in FLANK])) for n in (1, 2, 3, 4, 5)]) for y in (5.9, 5.3)]; [patch(quad(A, B, j), "side", .075, .016, 0) for j in (0, 1, 2, 3)]
    A, B = [eight(y, *[float(np.interp(-y, [-q[0] for q in FLANK], [q[n] for q in FLANK])) for n in (1, 2, 3, 4, 5)]) for y in (5.22, 5.08)]; [patch(quad(A, B, j), "orange", .075, .014, 0) for j in (0, 1, 2, 3)]
    # The slabs that stand off its side, each on two feet, the middle one with the band of its owner.
    lean = lambda y: 5.32 + .04 * (6 - y) / 6
    for n, (y0, y1) in enumerate(((4.75, 1.55), (1.25, -2.25), (-2.55, -6.15))):
        with at(lean((y0 + y1) / 2) + .12, 0, 0, roll=90):
            f = lambda q, d=0.0: [(y, -h, d) for y, h in q]; top = lambda t: [(y0 - .30, t), (y1 + .30, t)]; out = [(y0, -.72), (y0, .72), (y0 - .42, 1.16), (y1 + .42, 1.16), (y1, .72), (y1, -.72), (y1 + .42, -1.16), (y0 - .42, -1.16)]
            slab(f(out, -.06), thick=.10, mat="dark", step=0, fine=False, sharp=1); mid = (y0 + y1) / 2
            band = [(mid + .42, 1.12), (mid + .42, -1.12), (mid - .42, -1.12), (mid - .42, 1.12)][::-1]
            if n == 1:
                slab(f([(y0, -.72), (y0, .72), (y0 - .42, 1.16), (mid + .46, 1.16), (mid + .46, -1.16), (y0 - .42, -1.16)], .06), (), [[(-9, 0), (9, 0)]], .11, mat="white", ch=.03, gap=.03, step=.006, sharp=1); slab(f([(mid - .62, -1.16), (mid - .62, 1.16), (y1 + .42, 1.16), (y1, .72), (y1, -.72), (y1 + .42, -1.16)], .06), (), [[(-9, 0), (9, 0)]], .11, mat="white", ch=.03, gap=.03, step=.006, sharp=1)
                slab(f([(mid + .42, -1.16), (mid + .42, 1.16), (mid - .40, 1.16), (mid - .40, -1.16)], .065), thick=.11, mat="side", ch=.03, gap=.02, step=.004, fine=False, sharp=1); slab(f([(mid - .43, -1.16), (mid - .43, 1.16), (mid - .58, 1.16), (mid - .58, -1.16)], .065), thick=.11, mat="orange", ch=.02, gap=.02, step=.004, fine=False, sharp=1)
            else: slab(f(out, .06), (), [[(-9, .38), (9, .38)], [(-9, -.42), (9, -.42)], [(mid + .3, 9), (mid + .3, -9)]], .11, mat="white", ch=.03, gap=.03, step=.008, sharp=1)
            for y in (y0 - .55, y1 + .55): block(-.60, y, .12, .16, .34, .05, "slate", .02); block(.62, y, .12, .16, .34, .05, "slate", .02)
        for y in (y0 - .7, y1 + .7): block(5.18, y, .35, .5, .22, .22, "burnt", .03); block(5.18, y, -.42, .5, .22, .22, "burnt", .03)
    for y in (1.40, -2.40): lamp(flat((5.10, y + .10, -.55), (5.10, y - .10, -.55), (5.10, y - .10, .55), (5.10, y + .10, .55)), 1, .10)
    # On its back: a long house of vents, a lid ahead of it, a rail with lamps.
    z = lambda y: float(np.interp(-y, [-q[0] for q in FLANK], [q[2] for q in FLANK]))
    for y0, y1 in ((-.4, -2.7), (-2.95, -5.25)): m = (y0 + y1) / 2; block(3.93, m, z(m) + .10, 1.10, y0 - y1, .30, "pale", .05); louvres_(flat((4.33, y0 - .22, z(m) + .255), (3.53, y0 - .22, z(m) + .255), (3.53, y1 + .22, z(m) + .255), (4.33, y1 + .22, z(m) + .255)), 7)
    block(3.80, 2.0, z(2.0) + .02, .9, 1.1, .08, "pale", .025); block(3.80, 2.0, z(2.0) + .07, .62, .8, .04, "dark", .015)
    for y in (.7, .35): block(3.80, y, z(y) + .04, 1.1, .10, .08, "slate", .02)
    # Below: two long keels of works and a lamp.
    for y0, y1 in ((4.2, .6), (.2, -5.6)): works(flat((3.45, y0, -1.38), (4.15, y0, -1.38), (4.15, y1, -1.50), (3.45, y1, -1.50))if False else flat((4.2, y0, -1.34), (3.4, y0, -1.34), (3.4, y1, -1.50), (4.2, y1, -1.50)), .5)
    # The two engines of this side.
    first = len(b.made)
    with at(3.97, -9.72, .13), sized(.70): c.engine(1.25, 2.6, 12, 2); c.ring_of_light(0, 1.02, -.12, True, 40)
    with at(1.09, -9.10, .13), sized(.50): c.engine(1.25, 2.6, 12, 2); c.ring_of_light(0, 1.02, -.12, True, 40)
    b.piece(first, 2)
    # (What carries it to the middle.)
    for y in (.4, -3.2, -6.6): block(2.55, y, .1, .9, .8, 1.5, "dark", .06); block(2.55, y, .92, .8, .56, .10, "pale", .03)

# ---- the gun: two rails, the coils that hold them, light only between the two
def gun():
    """Its middle at 0, its breech at y 3.2 to 6, its muzzle at y 13.8. (As fly/design.js sets it on any hull: found.js `gun`.)"""
    HIGH, Z = lambda y: .30 + .34 * (13.8 - y) / 11.6, -.32
    with at(0, 0, Z):
        with twice():
            box = lambda y, x, w, h: [(x + w, y, -h * .72), (x + w, y, h * .72), (x + w * .5, y, h), (x - w * .5, y, h), (x - w, y, h * .72), (x - w, y, -h * .72), (x - w * .5, y, -h), (x + w * .5, y, -h)]
            def how(i, j, P, long):
                if j == 4: patch(P, "deep", .02, .01, 0)
                elif j == 0: skin(part_of(P, 0, .30, 0, 1), WHITE, long, 1.1, 1, .03); works(part_of(P, .34, .66, .02, .98), .28); skin(part_of(P, .70, 1, 0, 1), DARK, long, 1.1, 1, .03)
                else: skin(P, WHITE if j in (1, 2, 3) else DARK, long, 1.1, 1, .03)
            shell([box(13.72, .55, .17, .27), box(12.6, .56, .22, .40), box(2.4, .66, .32, .62)], how, .92)
            lip = lambda y, q: [(.55 + (x - .55) * q, y, z * q) for x, _, z in box(0, .55, .17, .27)]; loft([lip(13.80, .72), lip(13.84, .95), lip(13.74, 1.18), lip(13.38, 1.32)], "orange", soft=20)
            q = lambda k, y: [(x, y, z) for x, z in ((.55 + .105 * k, .20 * k), (.55 - .105 * k, .20 * k), (.55 - .105 * k, -.20 * k), (.55 + .105 * k, -.20 * k))]; patch(flat(*q(1, 13.845)), "deep", .02, .01, 0); glow(flat(*q(.42, 13.86)), .9, .03)
            # (Hot along its inner side, a thin line.)
            for y in np.arange(4.4, 13.0, 1.34): w = .335 - .010 * (y - 4); glow(flat((w, y, .10), (w, y + .96, .10), (w, y + .96, -.10), (w, y, -.10)), 1, .05)
        for n in range(7):
            y = 11.5 - n * 1.34; w, h = .86 + n * .035, HIGH(y) + .20; hoop_ = lambda q, d: [(w * q, y + d, -h * q * .6), (w * q, y + d, h * q * .6), (w * q * .72, y + d, h * q), (-w * q * .72, y + d, h * q), (-w * q, y + d, h * q * .6), (-w * q, y + d, -h * q * .6), (-w * q * .72, y + d, -h * q), (w * q * .72, y + d, -h * q)]
            loft([hoop_(.80, .24), hoop_(.97, .22), hoop_(1.0, .16), hoop_(1.0, -.16), hoop_(.97, -.22), hoop_(.80, -.24)], "dark", (False, False), soft=20)
            A, B = hoop_(1.0, .13), hoop_(1.0, -.13); [patch(quad(A, B, j), "pale" if n % 2 else "slate", .035, .012, .02) for j in (1, 2, 3)]; [block(s * (w + .03), y, 0, .10, .20, .26, "burnt", .02) for s in (-1, 1)]
        # The breech: a drum in a house, cables from it to the coils.
        house = [eight(y, w, h, h) for y, w, h in ((3.5, .98, .74), (3.0, 1.18, .92), (-.8, 1.18, .92), (-2.0, .80, .66))]
        shell(house, lambda i, j, P, long: works(part_of(P, .08, .92, .06, .94), .34) if j in (0, 4) and i == 1 else skin(P, WHITE if j in (1, 2, 3) else DARK, long, .95, 1, .04), .95)
        A, B = eight(3.02, 1.20, .94, .94), eight(2.80, 1.20, .94, .94); [patch(quad(A, B, j), "side", .05, .012, 0) for j in range(8)]
        for s in (-1, 1): pipe([(s * 1.0, 3.4, .35), (s * 1.06, 4.6, .52), (s * 1.02, 6.2, .50), (s * .98, 7.4, .46)], .035, "burnt", 8); pipe([(s * 1.0, 3.4, -.30), (s * 1.08, 5.0, -.48), (s * 1.0, 6.2, -.46)], .028, "steel", 8)
if __name__ == "__main__":
    with twice(): n = len(b.made); flank(); print("flank", sum(len(m[2]) for m in b.made[n:]), end="  ")
    for f in (middle, glass, gun): n, lit = len(b.made), len(b.lamps); f(); f is gun and b.piece(n, 1, lit); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    allv = np.concatenate([m[0] for m in b.made]); print("\nfrom", allv.min(0).round(2), "to", allv.max(0).round(2))
    there = lambda x, y, z: [round(v / b.METRES, 4) for v in (x, z, -y)]
    TABLE = {"long": 3.6, "soot": [.6, 1.5], "glow": 6.0, "engines": [{"at": there(s * x, y, .13), "r": r, "long": l} for s in (1, -1) for x, y, r, l in ((3.97, -9.55, .134, .95), (1.09, -8.98, .096, .7))], "muzzles": [there(0, 13.9, -.32)]}
    print(TABLE); b.save("anvil", sys.argv[1], TABLE, "quick" in sys.argv, 1.4)
