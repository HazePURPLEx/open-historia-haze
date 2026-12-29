"""The Bastion, built plate by plate over the lines it always had (fly/ships.js): a small warship thirty metres long, a trench of works down each side, a house with a bridge on its back, two boxes of missiles before that, three engines. White over dark works, a band of blue, orange at its rims.
python bastion.py <out folder> [quick]     gives bastion.bin, read by src/Game/Space/fly/found.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import build as b, cruiser as c
import kestrel as k
from raptor import sized
from kestrel import DARK, WHITE, lamp, shell, skin
from build import at, twice, flat, block, loft, glow, works, slab, patch, part_of, pipe, hoop, turned, louvres_
M = b.METRES
# At `y`: half its width, how high its deck is, how deep its keel, half its width in the trench.
HULL = [(17.2, .22, .34, .42, .12), (14.1, .93, .70, 1.00, .62), (11.5, 1.50, 1.00, 1.50, 1.12), (2.5, 2.70, 1.36, 2.24, 2.20), (-8.9, 2.95, 1.50, 2.38, 2.42), (-13.0, 2.44, 1.24, 1.94, 1.95)]
def cut(y): r = HULL[::-1]; return [float(np.interp(y, [q[0] for q in r], [q[n] for q in r])) for n in (1, 2, 3, 4)]
upper = lambda y, g=0.0: (lambda w, up, low, t: [(x, y, z) for x, z in ((w + g, .26), (w + g, .44), (w * .60, up + g), (-w * .60, up + g), (-w - g, .44), (-w - g, .26), (-w * .5, .20), (w * .5, .20))])(*cut(y))
lower = lambda y, g=0.0: (lambda w, up, low, t: [(x, y, z) for x, z in ((w * .98 + g, -.46), (w * .98 + g, -.28), (w * .5, -.20), (-w * .5, -.20), (-w * .98 - g, -.28), (-w * .98 - g, -.46), (-w * .42, -low - g), (w * .42, -low - g))])(*cut(y))
face = lambda A, B, j: flat(*[np.array(q) for q in (A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j])])
YS = [17.2, 14.1, 11.5, 7.0, 2.5, -3.2, -8.9, -13.0]
def hull():
    def deck(i, j, P, long):
        if j == 2: skin(P, WHITE, long, 1.35, 1 if i < 2 else 2 if i < 3 else 3, .05)
        elif j in (1, 3): skin(P, WHITE, long, 1.3, 1, .05)
        elif j in (0, 4): patch(P, "pale", .035, .01, .02, max(2, int(long)), 1)
        elif j in (5, 7): skin(P, DARK, long, 1.6, 1, .02)
    def keel(i, j, P, long):
        if j in (0, 4): patch(P, "pale", .035, .01, .02, max(2, int(long)), 1)
        elif j in (5, 7): skin(P, WHITE if i < 5 else DARK, long, 1.5, 1 if i < 2 else 2, .05)
        elif j == 6: skin(P, DARK, long, 1.4, 1 if i < 2 else 2, .045)
    shell([upper(y) for y in YS], deck, .97); shell([lower(y) for y in YS], keel, .97)
    # The trench: works, and rooms with their lights on behind them.
    loft([[(t, y, .30), (-t, y, .30), (-t, y, -.32), (t, y, -.32)] for y in YS for t in (cut(y)[3],)], "black", soft=10)
    for s in (-1, 1):
        for y0, y1 in zip(YS[1:], YS[2:]):
            a, e = cut(y0)[3] + .01, cut(y1)[3] + .01; P = flat(*[(s * x, y, z) for x, y, z in ((a, y0, -.28), (a, y0, .28), (e, y1, .28), (e, y1, -.28))][::s]); works(part_of(P, .04, .96, .01, .99), .30)
            for q in np.arange(.12, .95, .19): x = a + (e - a) * q + .16; y = y0 + (y1 - y0) * q; g = [(s * x, y + d, z) for d, z in ((.24, .02), (.24, .13), (-.24, .13), (-.24, .02))]; block(s * (x - .09), y, .075, .16, .62, .22, "dark", .02); lit = b.dice.random(); glow(flat(*(g if s > 0 else g[::-1])), .35 + .45 * lit, .012, False) if lit > .35 else None
    # Bands: its owner's round the bow, a line of orange behind it, another before the engines. A cap at the tip.
    for y0, y1, m in ((9.4, 8.2, "side"), (8.05, 7.85, "orange"), (-11.7, -11.95, "orange")):
        for ring_, js in ((upper, (0, 1, 2, 3, 4)), (lower, (0, 4, 5, 7))): A, B = ring_(y0, .012), ring_(y1, .012); [patch(face(A, B, j), m, .06, .012, 0) for j in js]
    tip = lambda y, q: [(x * q, y, z * q) for x, z in ((.20, -.36), (.24, 0), (.18, .30), (-.18, .30), (-.24, 0), (-.20, -.36))]; loft([tip(17.7, .55), tip(17.66, .8), tip(17.3, 1.15), tip(16.7, 1.55)], "orange", soft=20); glow(flat((.10, 17.71, -.03), (-.10, 17.71, -.03), (-.10, 17.71, .05), (.10, 17.71, .05)), 1)
def fittings():
    """What stands on its deck and hangs under its keel."""
    z = lambda y: cut(y)[1]
    for y, w, l in ((12.6, .7, .9), (6.6, 1.1, .8), (-1.4, 0, 0)):
        if w: block(0, y, z(y) + .01, w, l, .10, "pale", .025); block(0, y, z(y) + .06, w * .72, l * .72, .05, "dark", .015)
    for s in (-1, 1):
        for y in (10.6, 5.2, 1.2): lamp(flat(*[(s * x, y + d, z(y) + .035) for x, d in ((.55, .20), (.35, .20), (.35, -.20), (.55, -.20))][::s]), .9, .02)
        pipe([(s * cut(y)[0] * .56, y, z(y) + .10) for y in np.linspace(13.4, .8, 14)], .022, "steel", 6)
        for y in np.linspace(13.0, 1.2, 9): pipe([(s * cut(y)[0] * .56, y, z(y) - .02), (s * cut(y)[0] * .56, y, z(y) + .10)], .018, "steel", 6)
        # Its flanks: a hatch for people, a round port for boats' hoses, the arms of its anchor lights.
        for y in (-1.2, -5.8): w, up, low, t = cut(y); m = np.array([s * w * .80, y, (up + .44) / 2 + .02]); lean = np.degrees(np.arctan2(up - .44, w * .40)); 
        for y in (-1.2, -5.8):
            w, up, low, t = cut(y)
            with at(s * w * .80, y, (up + .44) / 2 + .03, roll=s * np.degrees(np.arctan2(up - .44, w * .40))): block(0, 0, 0, .74, 1.3, .08, "pale", .03); louvres_(flat((.28, .52, .055), (-.28, .52, .055), (-.28, -.52, .055), (.28, -.52, .055)), 5)
        # Below: two long boxes of works beside the keel, a lamp between them.
        for y0, y1 in ((4.6, 1.0), (-1.0, -6.5)): block(s * .55, (y0 + y1) / 2, -cut((y0 + y1) / 2)[2] - .05, .60, y0 - y1, .22, "slate", .04); works(flat((s * .55 + .24, y0 - .2, -cut(y0)[2] - .17 - (cut((y0 + y1) / 2)[2] - cut(y0)[2])), (s * .55 - .24, y0 - .2, -cut(y0)[2] - .17 - (cut((y0 + y1) / 2)[2] - cut(y0)[2])), (s * .55 - .24, y1 + .2, -cut((y0 + y1) / 2)[2] - .17), (s * .55 + .24, y1 + .2, -cut((y0 + y1) / 2)[2] - .17)), .4)
def house():
    """On its back: a long low house, on that the bridge with its windows, masts, a turret behind."""
    ring_ = lambda y, w, z0, z1, f=.80: [(w, y, z0), (w, y, z0 + (z1 - z0) * .45), (w * f, y, z1), (-w * f, y, z1), (-w, y, z0 + (z1 - z0) * .45), (-w, y, z0), (-w * .5, y, z0 - .05), (w * .5, y, z0 - .05)]
    R = [ring_(-.4, .90, 1.30, 1.72), ring_(-1.7, 1.28, 1.36, 2.18), ring_(-9.6, 1.42, 1.44, 2.24), ring_(-11.6, 1.10, 1.28, 1.72)]
    shell(R, lambda i, j, P, long: None if j in (5, 6, 7) else works(part_of(P, .10, .9, .02, .98), .30) if j in (0, 4) and i == 1 else skin(P, WHITE, long, 1.15, 2 if j == 2 else 1, .045), .96)
    for s in (-1, 1):
        for n, y in enumerate(np.arange(-2.3, -9.0, -.62)):
            if n % 4 == 3: continue
            w = 1.28 + .14 * (-1.7 - y) / 7.9; a, e = np.array([s * (w + .012), y, 1.86]), np.array([s * (w * .985), y, 1.97]); q = [a + [0, .19, 0], a - [0, .19, 0], e - [0, .19, 0], e + [0, .19, 0]]; glow(flat(*(q if s < 0 else q[::-1])), .75, .055, False)
    # The bridge, its wings, a band of windows ahead and to its sides.
    B = [ring_(-3.9, .55, 2.15, 2.60), ring_(-4.7, .84, 2.15, 3.25), ring_(-7.4, .80, 2.15, 3.25), ring_(-8.6, .50, 2.15, 2.55)]
    shell(B, lambda i, j, P, long: None if j in (5, 6, 7) else skin(P, WHITE, long, 1.0, 1, .045), .95)
    top = [(-4.05, .95), (-4.05, -.95), (-4.7, -1.42), (-5.9, -1.42), (-6.4, -.9), (-6.4, .9), (-5.9, 1.42), (-4.7, 1.42)]; slab([(y, x, 3.14) for y, x in top], thick=.08, mat="dark", step=0, fine=False, sharp=1); loft([[(x * q, -5.2 + (y + 5.2) * q, z) for y, x in top] for z, q in ((3.45, .94), (3.44, .965), (3.10, .965), (3.09, .94))], "black", soft=20); slab([(y, x, 3.56) for y, x in top], (), [[(9, 0), (-9, 0)], [(-5.3, 9), (-5.3, -9)]], .13, mat="white", ch=.03, gap=.03, step=.004, fine=False, sharp=1)
    edge = [np.array([x, y]) * (1, 1) for y, x in top]; mid = np.array([0, -5.2])
    for n in (7, 0, 1, 2, 6):
        p, q = edge[n], edge[(n + 1) % 8]; p, q = mid + (p - mid) * .972, mid + (q - mid) * .972; many = max(1, round(np.linalg.norm(q - p) / .36))
        for m in range(many): u0, u1 = (m + .10) / many, (m + .90) / many; A, E = p + (q - p) * u0, p + (q - p) * u1; glow(flat((A[0], A[1], 3.20), (E[0], E[1], 3.20), (E[0], E[1], 3.36), (A[0], A[1], 3.36)), .9, .02, m == many // 2)
    A, E = ring_(-7.55, .84, 2.2, 3.27), ring_(-7.85, .775, 2.2, 3.10); [patch(face(A, E, j), "side", .05, .012, 0) for j in (0, 1, 2, 3, 4)]
    # Masts, a dish, a ball that sees all round.
    pipe([(.20, -6.3, 3.5), (.20, -6.4, 4.7), (.20, -6.45, 5.7)], .035, "steel", 8); pipe([(-.32, -6.8, 3.2), (-.32, -6.9, 4.7)], .028, "steel", 8); block(.20, -6.42, 4.75, .9, .08, .06, "steel", .015); block(.20, -6.42, 5.15, .56, .08, .05, "steel", .015); block(.20, -6.38, 4.35, .22, .26, .3, "slate", .03)
    with at(-.62, -5.3, 3.62), at(tilt=90): turned([(.20, -.02), (.24, .10), (.17, .27), (.02, .32)], "pale", sides=20)
    # Behind the bridge: vents, and a small turret that shoots at missiles.
    louvres_(flat((.70, -8.8, 2.27), (-.70, -8.8, 2.27), (-.70, -9.5, 2.28), (.70, -9.5, 2.28)), 5); turret(-10.7, 1.98, .72)
def turret(y, z, q):
    with at(0, y, z), sized(q):
        foot = [(.92, -.1), (.92, .10), (.84, .16), (.05, .16)]
        with at(tilt=90): turned(foot, "dark", sides=28)
        R = [[(w, y_, .16), (w, y_, .16 + h * .5), (w * .7, y_, .16 + h), (-w * .7, y_, .16 + h), (-w, y_, .16 + h * .5), (-w, y_, .16), (-w * .5, y_, .14), (w * .5, y_, .14)] for y_, w, h in ((.85, .46, .30), (.2, .72, .56), (-.75, .60, .50))]
        shell(R, lambda i, j, P, long: None if j in (5, 6, 7) else skin(P, WHITE, long, .8, 1, .04), .94)
        for s in (-1, 1): barrel = [(.115, .55), (.115, 1.3), (.07, 1.36), (.07, 2.55), (.10, 2.6), (.10, 2.95), (.05, 2.97)]; at_ = at(s * .24, 0, .40); at_.__enter__(); turned(barrel, "steel", sides=16); hoop(.10, .13, 1.0, 1.12, "orange", sides=16); at_.__exit__(None, None, None)
def fins():
    for d, th, m in ((-.05, .10, "dark"), (.06, .10, "white"), (-.16, .10, "white")):
        g = 0 if m == "dark" else .06; out = [(-6.7 - g, 2.45, -.80 + d), (-9.5 - g, 4.62, -1.66 + d), (-12.7 + g, 4.62, -1.66 + d), (-11.9 + g, 2.45, -.80 + d)]; slab(out, (), [] if m == "dark" else [[(-9.4, 0), (-10.6, 9)], [(9, 3.5), (-99, 3.5)]], th, mat=m, step=0, fine=False, sharp=1, ch=.02, gap=.03)
    block(4.68, -11.1, -1.70, .12, 3.0, .34, "side", .03); lamp(flat((4.75, -10.4, -1.76), (4.75, -11.0, -1.76), (4.75, -11.0, -1.62), (4.75, -10.4, -1.62)), 1, .02)
def engines():
    for x, y, q in ((1.54, -14.2, .58), (-1.54, -14.2, .58), (0, -14.5, .74)):
        with at(x, y, 0), sized(q): c.engine(1.25, 3.0, 12, 2); c.ring_of_light(0, 1.02, -.12, True, 40)
def stern(): works(flat((-2.3, -13.03, -.9), (2.3, -13.03, -.9), (2.2, -13.03, .85), (-2.2, -13.03, .85)), .42)
def missiles():
    """A box of six on either side, their noses showing; `x` 1.09, its foot at z 1.2: found.js puts it on other hulls too."""
    with at(1.09, 1.6, 1.376):
        ring_ = lambda y, w, h: [(w, y, -.20), (w, y, h * .72), (w * .82, y, h), (-w * .82, y, h), (-w, y, h * .72), (-w, y, -.20), (-w * .5, y, -.26), (w * .5, y, -.26)]
        shell([ring_(2.62, .84, .90), ring_(1.0, .88, .94), ring_(-1.4, .88, .94), ring_(-3.3, .62, .34)], lambda i, j, P, long: skin(P, DARK if j == 6 else WHITE, long, .95, 2 if j == 2 and i < 2 else 1, .04), .95)
        A, B = ring_(1.95, .885, .945), ring_(1.6, .89, .95); [patch(face(A, B, j), "side", .055, .012, 0) for j in range(5)]
        # Its mouth: a frame of orange, a dark plate, six tubes with what waits in them.
        lip = lambda y, q: [(x * q, y, .32 + (z - .32) * q) for x, _, z in ring_(0, .84, .90)[:6]]; loft([lip(2.60, .86), lip(2.78, .90), lip(2.80, 1.0), lip(2.56, 1.045)], "orange", (False, False), soft=20); patch(flat((.74, 2.66, -.14), (-.74, 2.66, -.14), (-.74, 2.66, .80), (.74, 2.66, .80)), "deep", .02, .01, 0)
        for x in (-.46, 0, .46):
            for z in (.09, .56):
                with at(x, 2.64, z): hoop(.165, .215, -.05, .13, "steel", sides=20); turned([(.15, -.2), (.15, .02), (.12, .14), (.06, .24), (.01, .27)], "pale", sides=16); hoop(.13, .158, -.02, .02, "orange", sides=16)
        louvres_(flat((.50, -.2, .985), (-.50, -.2, .985), (-.50, -1.2, .985), (.50, -1.2, .985)), 6)
        for y in (1.1, -.9): block(0, y, -.30, 1.1, .5, .22, "burnt", .03)
        lamp(flat((.93, .7, .12), (.93, .1, .12), (.93, .1, .24), (.93, .7, .24)), .9, .02)
if __name__ == "__main__":
    def say(f, kind=0, *a): n, lit = len(b.made), len(b.lamps); f(*a); kind and b.piece(n, kind, lit); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    with twice(): say(fins); say(missiles, 1)
    for f in (hull, fittings, house, stern): say(f)
    say(engines, 2); say(turret, 4, 8.7, cut(8.7)[1] + .08, .85); say(turret, 4, 5.0, cut(5.0)[1] + .10, 1.0)
    allv = np.concatenate([m[0] for m in b.made]); print("\nfrom", allv.min(0).round(2), "to", allv.max(0).round(2))
    there = lambda x, y, z: [round(v / M, 4) for v in (x, z, -y)]
    TABLE = {"long": 4.8, "soot": [1.3, 2.1], "glow": 6.0, "engines": [{"at": there(x, y, 0), "r": r, "long": l} for x, y, r, l in ((1.54, -14.07, .111, .8), (-1.54, -14.07, .111, .8), (0, -14.33, .142, 1))], "muzzles": [there(s * 1.09, 4.5, 1.70) for s in (1, -1)]}
    print(TABLE); b.save("bastion", sys.argv[1], TABLE, "quick" in sys.argv, 1.4)
