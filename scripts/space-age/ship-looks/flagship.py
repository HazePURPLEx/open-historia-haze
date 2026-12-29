"""The Flagship, built plate by plate by the same hands as the Cruiser and out of the same parts (cruiser.py): a gun as long as its bow, a hull of its own on either side with a landing deck in it, and a tower twice as high.
Written in lengths of three metres; it is 315 m long.
python flagship.py <out folder> [quick]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import build as b, cruiser as c
from build import at, twice, works, patch, glow, flat, part_of, clad, slab, block, armoured, loft, turned, hoop, pieces, pipe
b.SMALL, b.ROUND = 2.2, 4
from cruiser import DARK, GREY, U, deck, lamp, plates, pod, tier, plan, roof, engine, sec, side

# (y; half its width on top, its height there; its width at the waterline; its belly's half width, and how low that lies)
c.HULL = np.array([(47, 2.3, -2.3, 3.1, 1.9, -7.4), (42, 3.1, -1.6, 4.4, 2.7, -8.3), (34, 4.2, -.8, 6.2, 3.8, -9.6), (24, 5.2, 0, 7.8, 4.8, -10.8), (12, 5.8, .7, 8.8, 5.4, -11.6), (0, 6, 1.4, 9.2, 5.8, -12.2), (-14, 6, 2.0, 9.2, 5.8, -12.4), (-28, 5.6, 1.6, 8.8, 5.6, -12.2), (-38, 5.0, .6, 8.0, 5.2, -11.6), (-44, 4.6, -.4, 7.4, 4.8, -11.0)])[::-1]
YS = (-44, -40, -36, -32, -28, -24, -20, -16, -12, -8, -4, 0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 43.5, 47)
edge = lambda y, d=0.0: (y, side(y) + .06 - d)

def gun():
    """Its great gun: a barrel out of its bow, held in white rings, with the light of it between them."""
    with at(0, 0, -4.7):
        turned([(2.5, 44), (2.5, 47.6), (2.1, 48.2), (1.05, 48.2)][::-1], "deep", sides=28); turned([(1.0, 46), (1.0, 51.6), (1.12, 51.7), (1.12, 52.6), (.95, 52.7), (.7, 52.5), (.62, 49)][::-1], "dark", sides=28)
        for y, r, long in ((47.9, 2.45, .9), (49.5, 2.1, .7), (51.0, 1.75, .6)):
            for a0, a1 in pieces(4, 3): hoop(r - .42, r, y, y + long, "white", a0 + 45, a1 + 45, .05, sides=36)
            turned([(1.02, y + .1), (1.16, y + .16), (1.16, y + long - .16), (1.02, y + long - .1)][::-1], "blaze", sides=28)
            for a in (0, 90, 180, 270): s, k = np.sin(np.radians(a)), np.cos(np.radians(a)); block(s * (r / 2 + .4), y + long / 2, k * (r / 2 + .4), .26 + abs(s) * (r - 1.2), long * .6, .26 + abs(k) * (r - 1.2), "steel", .03)
        hoop(2.03, 2.12, 49.62, 49.8, "orange", sides=36)
        with at(0, 52.0, 0, turn=180): c.ring_of_light(.0, .66, 0, True, 20)
def bow():
    fore = [(47.3, .3), (47.2, 1.6), edge(46.6), edge(42), edge(36), edge(30), edge(25.5), (25, 5.2), (25.2, 2.2), (32, 2.0), (40, 1.5), (46, .9)]
    plates(fore, [[(48, 1.5), (42, 2.7), (34, 3.9), (24, 5.0)], [(43.2, 0), (42, 9)], [(38.8, 0), (37.4, 9)], [(34.2, 0), (32.8, 9)], [(29.8, 0), (28.6, 9)]], [[(40.8, 2.0), (40.6, 2.6), (39.4, 2.8), (39.4, 2.0)], [(32, 5.2), (31.6, 5.9), (30.4, 6.1), (30.5, 5.4)], [(27.6, 3.2), (27.4, 4.2), (26.2, 4.3), (26.2, 3.2)]], hatches=((36.4, 2.7, .8, .4, 95), (31.4, 3.1, .8, .4, 95)), step=1.6)
    band = lambda y0, y1: [(y0, 2.2), (y0 - .06, 5.2), edge(y0 + .25), edge(y1 + .3), (y1, 5.2), (y1 + .06, 2.3)]
    plates(band(24.7, 22.0), [[(26, 5.3), (20, 5.5)]], mat="side", fine=False); plates(band(21.2, 20.7), mat="side", fine=False); plates(band(20.55, 20.2), mat="orange", fine=False)
    aft = [(19.8, 2.3), (19.7, 5.3), edge(20), edge(15), edge(10), edge(5), (3.4, 8.6), (2.2, 7.2), (1.6, 6.0), (2.0, 4.4), (4.2, 3.2), (9, 2.6)]
    plates(aft, [[(22, 5.6), (12, 5.8), (0, 6.1)], [(15.6, 0), (14.4, 10)], [(10.8, 0), (9.6, 10)], [(6.2, 0), (5.4, 10)]], [[(18, 3.4), (17.9, 4.5), (16.7, 4.6), (16.7, 3.4)], [(13.2, 6.4), (13.1, 7.1), (11.8, 7.2), (11.8, 6.5)]], hatches=((8.2, 4.2, .9, .45, 95), (12.6, 3.7, .8, .4, 95)), step=1.6)
def below():
    """The same on its belly."""
    under = lambda y, x: (lambda s: -s[4] + .36 - .1 * (x / s[3]) ** 2 if x <= s[3] else -s[4] + .26 + (-c.DOWN + s[4] - .24) * min(1, (x - s[3]) / max(.2, s[2] - s[3])) ** 1.25)(sec(y)); was, c.shell = c.shell, under
    with at(roll=180):
        m = b.stack.pop(); b.stack.append(m @ np.diag([-1.0, 1, 1, 1])); first = len(b.made)
        plates([(47.2, .3), (47.1, 1.6), edge(46.4), edge(41), edge(35), edge(28), (26.4, 6.4), (26.6, 5.2), *[(y, .86 * float(sec(y)[3])) for y in (28, 31, 34, 37, 40, 43)], (45.6, 1.2)], [[(48, 1.2), (36, 3.2), (26, 5.2)], [(41.6, 0), (40.2, 9)], [(36, 0), (34.6, 9)], [(31.2, 0), (29.8, 9)]], step=1.6)
        plates([(25, 5.2), (24.6, 6.8), edge(25.4), edge(19), edge(12), (10.6, 7.8), (10.4, 6.2), *[(y, .86 * float(sec(y)[3])) for y in (12, 15, 18, 21, 23.6)]], [[(18.2, 2), (17, 10)]], [[(21.6, 5.4), (21.5, 6.3), (20.4, 6.4), (20.4, 5.5)]], step=1.6)
        plates([(6, 6.6), (7, 8.0), edge(8), edge(0), edge(-10), edge(-20), (-22, 8.4), (-22, 6.4), *[(y, .9 * float(sec(y)[3])) for y in (-20, -15, -10, -5, 0, 4)]], [[(1, 4), (2, 10)], [(-5.4, 4), (-4.4, 10)], [(-11.4, 4), (-10.4, 10)], [(-16.6, 4), (-15.8, 10)]], step=1.6)
        for i in range(first, len(b.made)): v, n, t, look, part = b.made[i]; b.made[i] = (v, -n, t[:, ::-1], look, part)
        b.stack[-1] = m
    c.shell = was

SEATS = [(36.5, 1.35), (28.6, 1.45), (13, 1.5)]
def spine():
    for y, r in SEATS:
        with at(0, y, float(sec(y)[1]) - .1, tilt=90): turned([(r + .25, 0), (r + .25, -.32), (r + .16, -.42), (r - .1, -.42), (r - .16, -.36), (.01, -.36)][::-1], "steel", sides=40)
    for y0, y1 in ((39.4, 43.6), (31.4, 33.8), (15.6, 18.8), (7.6, 10.4)): z0, z1 = float(sec(y0)[1]), float(sec(y1)[1]); [glow(flat((s * .9 - .08, y0, z0 - .06), (s * .9 + .08, y0, z0 - .06), (s * .9 + .08, y1, z1 - .06), (s * .9 - .08, y1, z1 - .06)), 1, .06, False) for s in (-1, 1)]
    for y, w, l, h in ((44.6, .8, 1.6, .4), (32.6, .7, 1.4, .5), (24, .9, 2.2, .6), (21, .8, 1.6, .5), (9.2, 1.0, 2.2, .7), (5.6, 1.2, 2.2, .9)): z = float(sec(y)[1]); block(0, y, z - .1, w * 2, l, h, "dark", .06); block(0, y, z + h / 2 - .06, w * 1.3, l * .7, .12, "steel", .04)
def mantle():
    plates([(1.4, 1.3), (.8, 3.8), (-.4, 6.2), (-1, 7.6), (-4.0, 7.4), (-5, 6.0), (-14, 5.8), (-26, 5.7), (-31, 5.2), (-35.6, 4.6), (-35, 3.6), (-29, 4.1), (-9, 4.3), (-3.6, 3.4), (-1.4, 1.2)], [[(-2.4, 0), (-1.4, 9)], [(-7.4, 3), (-6.8, 8)], [(-12.6, 3), (-12, 8)], [(-17.8, 3), (-17.2, 8)], [(-23, 3), (-22.4, 8)], [(-28.6, 3), (-28, 8)]], [[(-15.4, 4.6), (-15.4, 5.3), (-14, 5.3), (-14, 4.6)], [(-25.6, 4.6), (-25.6, 5.3), (-24.2, 5.3), (-24.2, 4.6)]], thick=.6, hatches=((-9.8, 5.0, .9, .4, 90), (-20.2, 5.0, .9, .4, 90)), step=1.6)
# A ring of eight points round a hull at its side: its outer wall first, from below up, then over its back.
eight = lambda x0, x1, z0, z1, k, y, lean=0.0: [np.array([x, y + lean * (z - (z0 + z1) / 2), z]) for x, z in ((x1, z0 + k), (x1, z1 - k), (x1 - k, z1), (x0 + k, z1), (x0, z1 - k), (x0, z0 + k), (x0 + k, z0), (x1 - k, z0))]
def around(A, B, how):
    """`how(j, P)` for each of the eight fields between two such rings, A behind B."""
    for j in range(8): how(j, flat(A[j], B[j], B[(j + 1) % 8], A[(j + 1) % 8]))
def bay():
    """The mouth of its landing deck: a bow of plates that leans ahead over it, and behind that a room one sees into, lit from its ceiling."""
    A, B, C = eight(12.5, 17.95, -8.35, -2.2, .5, -1.6), eight(12.4, 18.1, -8.5, -2.0, 1.1, 1.6, .10), eight(12.9, 17.6, -8.0, -2.5, 1.2, 4.0, .30)
    skin = lambda j, P: clad(P, DARK if j in (5, 6) else "white", 1 if j % 2 else 2, 2, .16, .04, .05, .03); around(A, B, skin); around(B, C, skin)
    I, J = eight(13.5, 17.0, -7.4, -3.1, .9, 3.85, .30), eight(13.5, 17.0, -7.4, -3.1, .9, -.92)
    for j in range(8):
        n = (j + 1) % 8; patch(flat(C[j], I[j], I[n], C[n]), "orange" if j in (1, 2, 3) else "slate", .10, .03, 0); wall = flat(I[j], J[j], J[n], I[n])
        if j in (0, 4): works(part_of(wall, .04, .96, .04, .96), 1.0)
        else: clad(wall, DARK, 1, 4, .05, .02, .03, .02)
    end = flat((17.0, -.85, -7.4), (13.5, -.85, -7.4), (13.5, -.85, -3.1), (17.0, -.85, -3.1)); patch(end, "deep", .05, .02, 0)
    for u0, u1, v0, v1, much in ((.10, .34, .12, .52, .55), (.38, .62, .12, .52, .9), (.66, .90, .12, .52, .4), (.20, .80, .66, .74, .7)): q = part_of(end, u0, u1, v0, v1); patch(q, "steel", .12, .02, 0); glow(part_of(q, .08, .92, .10, .90), much, .13, False)
    for x in (14.4, 16.1): glow(flat((x + .10, -.8, -3.17), (x + .10, 3.4, -3.17), (x - .10, 3.4, -3.17), (x - .10, -.8, -3.17)), 1, .02, x > 16)
    for j in (0, 4):  # (and a line of light along each of its walls)
        wall = flat(I[j], J[j], J[(j + 1) % 8], I[(j + 1) % 8]); [glow(part_of(wall, u, u + .2, .62, .68), .9, .10, False) for u in (.08, .40, .72)]
    for x in (14.2, 15.25, 16.3): patch(flat((x + .05, -.8, -7.33), (x - .05, -.8, -7.33), (x - .05, 3.2, -7.33), (x + .05, 3.2, -7.33)), "orange", .02, .005, 0)
def doors(x0, x1, y, z0, z1, much=(.35, .9, .55)):
    """The mouth of a smaller deck: three doors in a frame, each open as far as it happens to be, with the light of what lies behind."""
    f = flat((x1 - .2, y, z0), (x0 + .2, y, z0), (x0 + .2, y, z1), (x1 - .2, y, z1)); patch(f, "deep", .09, .02, 0)
    for n, (q, up) in enumerate(zip(much, (.42, .88, .60))):
        u0, u1 = .04 + n * .32, .04 + n * .32 + .28; patch(part_of(f, u0, u1, .06, .94), "slate", .14, .03, 0); g = part_of(f, u0 + .03, u1 - .03, .10, .10 + .80 * up); patch(g, "black", .16, .02, 0); glow(part_of(g, .04, .96, .04, .30), q, .17, n == 1); glow(part_of(g, .10, .90, .86, .94), q * .8, .17, False)
    patch(part_of(f, 0, 1, .955, 1), "orange", .2, .02, 0)
def cheeks():
    """What takes the box out of that hull: its lower edge leaning in, ribs over its wall, and a waist behind that runs into its engine."""
    clad(flat((16.4, -37.4, -10.3), (16.4, -10.5, -10.3), (17.9, -7.6, -8.35), (17.9, -38.6, -8.35)), "white", 1, 9, .18, .04, .06, .03)
    for y in (-34.2, -25.6, -17.0, -8.4):
        loft([[(17.7, y - w, z), (17.7 + d, y - w * .6, z), (17.7 + d, y + w * .6, z), (17.7, y + w, z)] for z, w, d in ((-8.6, .55, .40), (-6.4, .62, .62), (-3.4, .62, .62), (-2.35, .55, .30))], "white", soft=20); lamp(flat((18.34, y - .16, -5.9), (18.34, y + .16, -5.9), (18.34, y + .16, -5.1), (18.34, y - .16, -5.1)))
    A, B = eight(13.0, 17.4, -7.4, -3.0, 1.2, -42.2), eight(12.55, 17.9, -8.2, -2.3, .5, -38.8); around(A, B, lambda j, P: clad(P, DARK if j in (5, 6, 7) else "white", 1, 1, .14, .04, .05, .03))
def beside():
    """A hull of its own on either side of it, held by arms: a landing deck open ahead, guns on its back, an engine behind."""
    pod(-39, -1, 12.6, 17.8, -8.2, -2.2, False, 1); bay(); cheeks()
    pod(-34, -9, 13.4, 17.0, -10.2, -8.3, True, 0)
    wall = lambda z0, z1: flat((17.86, -37.6, z0), (17.86, -2.4, z0), (17.86, -2.4, z1), (17.86, -37.6, z1)); clad(wall(-8.3, -6.5), "white", 12, 1, .22, .04, .05, .03); patch(wall(-6.42, -6.2), "orange", .12, .02, 0)
    for y0, y1 in ((-33, -27), (-21, -15), (-9, -4)):
        armoured(8.4, 12.9, y0, y1, -5.9, -3.5, GREY, 1.8, "tbfa", .06); slab([(y0 - .3, 8.6, -3.05), (y1 + .3, 8.6, -3.05), (y1 - .2, 12.9, -2.75), (y0 + .2, 12.9, -2.75)], (), [[(y0 - 1, 10.8), (y1 + 1, 10.8)]], .4, "white", .05, .06, step=.012, soft=.02, sharp=14)
        for z in (-6.3, -6.7): pipe([(8.0, y0 + 1, z), (13.2, y0 + 1, z)], .14, "steel", 8); pipe([(8.0, y1 - 1, z), (13.2, y1 - 1, z)], .1, "burnt", 8)
    for y in np.arange(-26, -21.5, 1.7): works(flat((8.9, y - .8, -4.2), (12.6, y - .8, -4.2), (12.6, y + .8, -4.2), (8.9, y + .8, -4.2)), 1.2)
    pod(3.4, 14.8, 8.6, 11.8, -7.4, -3.6, False, 0); doors(8.6, 11.8, 14.8, -7.2, -4.2); pod(17.4, 24.2, 7.6, 9.9, -6.6, -4.2, False, 1); doors(7.6, 9.9, 24.2, -6.4, -4.8, (.8, .3, .5))
def tower():
    A, B, C = plan(-33, -4.6, 4.3, 5.2, 1.6, 1), plan(-32.2, -6, 3.9, 4.8, 1.6, 1), plan(-31, -8.4, 3.4, 4.0, 1.4, .9)
    tier(A, 1.6, B, 3.6, "white", 2); roof(B, 3.6); tier(plan(-31.4, -7.4, 3.5, 4.4, 1.4, .9), 3.65, C, 5.6, "white", 3); roof(plan(-31.2, -7.8, 3.6, 4.2, 1.4, .9), 5.6)
    m = b.stack[-1]; b.stack[-1] = m @ np.array([[1.25, 0, 0, 0], [0, 1.25, 0, -4.2], [0, 0, 1.25, 5.3], [0, 0, 0, 1]]); c.tower(); b.stack[-1] = m
    tier(plan(-30.6, -22.4, 2.4, 2, 1), 5.7, plan(-30.2, -23, 2.1, 1.8, 1), 7.4, "white", 2); roof(plan(-30.4, -22.8, 2.25, 1.8, 1), 7.4); [pipe([(s * 1.4, -28.4, 7.4), (s * 1.5, -28.6, 11.2)], .07, "steel", 6) for s in (-1, 1)]
def stern():
    with twice():
        with at(4.1, -52.2, -2.6): engine(2.35, 9.0, 10, 4)
        with at(4.1, -52.2, -8.8): engine(2.35, 9.0, 10, 4)
        with at(15.2, -45.4, -5.2): engine(2.2, 7.0, 10, 3)
        armoured(1.2, 7.4, -46.4, -38, -11.6, .2, GREY, 2.2, "ra", .06, open_="a"); armoured(13.2, 17.2, -39.6, -38, -7.6, -2.8, GREY, 1.6, "tbrla", .06)
        slab([(-34.8, 2.4, .9), (-34.4, 5.0, .75), (-36, 7.2, -.6), (-39.4, 8.3, -2.0), (-45.4, 8.0, -2.4), (-46.6, 6.4, -1.4), (-44.6, 4.4, .1), (-43, 2.8, .5), (-39, 2.0, .8)], [(-39, 4.6, .55), (-42, 5.2, -.05), (-42, 6.8, -1.1)], [[(-37.8, 1), (-37, 10)], [(-41.6, 1), (-40.8, 10)], [(-34, 5.8), (-47, 5.9)]], .5, "white", .05, .06, [[(-40.2, 3.6), (-40.2, 4.6), (-39, 4.6), (-39, 3.6)]], .02, soft=.01)
        for x, z, w, h in ((2.6, -.7, 1.3, .6), (6.4, -5.7, .9, .5)): lamp(flat((x - w / 2, -46.5, z - h / 2), (x + w / 2, -46.5, z - h / 2), (x + w / 2, -46.5, z + h / 2), (x - w / 2, -46.5, z + h / 2)))
    with at(0, -50.6, -5.7): engine(1.5, 7.4, 8, 3)
    tier(plan(-44.6, -34, 2.3, 2, 1.2), .6, plan(-44.2, -34.8, 2.0, 1.8, 1.2), 2.5, "white", 2); roof(plan(-44.2, -34.8, 2.05, 1.8, 1.2), 2.5)
def keel():
    line = [(-30, 1.8), (-28, 3.0), (-10, 3.0), (-6, 1.9), (-4.6, .6)]
    for (y0, a0), (y1, a1) in zip(line, line[1:]):
        P = flat((a0 * .7, y0, -15.6), (a1 * .7, y1, -15.6), (a1, y1, -12.3), (a0, y0, -12.3)); lu = c.length(P)[0]
        if lu > 5: clad(part_of(P, 0, 1, 0, .34), "white", 6, 1, .1, .04, .05, .02); deck(part_of(P, .02, .98, .36, .98), 3, .7)
        else: clad(P, "white", 1, 2, .1, .04, .05, .02)
        clad(flat((0, y0, -15.7), (0, y1, -15.7), (a1 * .7, y1, -15.6), (a0 * .7, y0, -15.6)), DARK, max(1, round(lu / 2.4)), 1, .06, .03, .04, .08)
    patch(flat((0, -30, -15.7), (1.26, -30, -15.6), (1.8, -30, -12.3), (0, -30, -12.3)), "dark", .05, .03, .03)

def all_of_it():
    def run(*fs):
        for f in fs: n = len(b.made); f(); print(getattr(f, "__name__", "hull"), sum(len(m[2]) for m in b.made[n:]), end="  ")
    with twice(): run(lambda: c.hull(YS, 1.5, 3.4, 2), bow, below, mantle, beside, keel)
    run(gun, spine, tower, stern); print()
if __name__ == "__main__":
    all_of_it(); b.FAR = True; b.dice = np.random.default_rng(7); all_of_it(); b.FAR = False
    there = lambda x, y, z: [round(v * U / b.METRES, 4) for v in (x, z, -y)]; size = lambda q: round(q * U / b.METRES, 4); BLUE = [.45, .72, 1.0]; both = lambda x, y, z, r: [(x, y, z, r), (-x, y, z, r)]
    TABLE = {"long": 49.21875, "soot": [2.6, 5.0], "glow": 0, "bare": True, "engines": [{"at": there(x, y, z), "r": size(r), "long": 2, "tint": BLUE} for x, y, z, r in (*both(4.1, -50.2, -2.6, 1.52), *both(4.1, -50.2, -8.8, 1.52), *both(15.2, -43.5, -5.2, 1.42), (0, -49.3, -5.7, .97))],
        "lamps": [{"at": there(18.1, -12, -5), "tint": [.3, 1, .45]}, {"at": there(-18.1, -12, -5), "tint": [1, .16, .08]}, {"at": there(0, -15.4, 18.5), "tint": [1, .16, .08]}, {"at": there(0, -12, -16), "tint": [.9, .95, 1]}]}
    print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far"))
    b.save("navy-flagship", sys.argv[1], TABLE, "quick" in sys.argv, 9)
