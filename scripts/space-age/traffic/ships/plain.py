"""The Ordin's traffic (bare metal, straight, no windows, everything at its measure) and the Ouranth's (a handful of great hoops without a seam).
python plain.py <public/space-age/fleet-ships> [which] [quick]"""
import sys; from hullwork import *
b.MATS.update({"bare": ((.50, .52, .54), .38, .6, 0, .05), "bare2": ((.43, .45, .47), .42, .6, 0, .05), "dim": ((.27, .285, .30), .46, .5, 0, .06), "deep": ((.12, .125, .135), .5, .4, 0, .1), "black": ((.03, .032, .036), .6, .3, 0, 0), "cold": ((.80, .93, 1), .4, 0, 1, 0), "code": ((.55, .80, 1), .4, 0, .7, .1), "stamp": ((0, 0, 0), .5, .1, 0, 0), "steel": ((.60, .62, .64), .3, .8, 0, .04), "burnt": ((.30, .31, .33), .35, .85, 0, .1), "slate": ((.24, .25, .27), .46, .5, 0, .06)})
def slab_(x0, x1, y0, y1, z0, z1, size=2.0, mats=("bare", "bare", "bare2"), sides="tbrlfa", ch=.12, open_=""): armoured(x0, x1, y0, y1, z0, z1, mats, size, sides, .05, open_, nu=2, nv=2, steps=.0, uneven=0)
def line_of_light(a, q, w=.05, up=(0, 0, 1), mat="cold"):
    a, q = np.asarray(a, float), np.asarray(q, float); s = unit(np.cross(q - a, up)) * w; patch(flat(a + s, a - s, q - s, q + s), mat, .03, .005, 0)
def drive(x, y, z, w, h):
    """Its engine: a square mouth with a grid in it."""
    block(x, y + .5, z, w, 1.0, h, "dim", .08); block(x, y + .02, z, w * .86, .2, h * .86, "black", .02)
    if not b.FAR: [block(x - w * .4 + w * .8 * i / 6, y - .06, z, .05, .16, h * .84, "steel", .01) for i in range(7)]; [block(x, y - .04, z - h * .4 + h * .8 * i / 4, w * .84, .14, .05, "steel", .01) for i in range(5)]
    pane(flat((x - w * .4, y - .0, z - h * .4), (x + w * .4, y - .0, z - h * .4), (x + w * .4, y - .0, z + h * .4), (x - w * .4, y - .0, z + h * .4)), "code", .1)
def bar():
    """A carrier: a keel with a frame at every measure, and the same box in each of its places."""
    slab_(-.8, .8, -17, 15, -.8, .8, 1.6); [line_of_light((s * .4, -16.6, .87), (s * .4, 14.6, .87), .04) for s in (-1, 1)]
    for i, y in enumerate(np.arange(-14, 13, 4.5)):
        for x in (-2.55, 2.55):
            for z in (-2.55, 2.55): slab_(x - 1.6, x + 1.6, y + .1, y + 4.1, z - 1.6, z + 1.6, 1.6); sx, sz = np.sign(x), np.sign(z); block(x + sx * 1.64, y + 2.1, z, .06, 2.6, .9, "stamp", .01) if (i * 3 + (x > 0) * 2 + (z > 0)) % 7 == 0 else None; line_of_light((x, y + .6, z + 1.67), (x, y + 1.5, z + 1.67), .06, mat="code") if z > 0 else None
    for y in np.arange(-14.2, 14, 4.5):
        for s in (-1, 1): block(s * 4.3, y, 0, .28, .3, 9.0, "slate", .04); block(0, y, s * 4.3, 9.0, .3, .28, "slate", .04)
        block(0, y, 0, 8.4, .2, .3, "slate", .04); block(0, y, 0, .3, .2, 8.4, "slate", .04)
    slab_(-3.0, 3.0, 14.4, 16.6, -3.0, 3.0, 2.0); slab_(-1.6, 1.6, 16.6, 18, -1.6, 1.6, 1.6); [line_of_light((-1.2, 18.06, z), (1.2, 18.06, z), .05, (0, 1, 0)) for z in (-.8, 0, .8)]; slab_(-3.4, 3.4, -18, -14.8, -3.4, 3.4, 2.2); [drive(x, -18.9, z, 2.6, 2.6) for x in (-1.6, 1.6) for z in (-1.6, 1.6)]
def cell():
    """What brings their folk up and down: a hexagon drawn out, lit only along its edges."""
    P = [(3.0 * math.cos(a), 1.9 * math.sin(a)) for a in np.radians(np.arange(0, 360, 60))]
    for i in range(6): (x0, z0), (x1, z1) = P[i], P[(i + 1) % 6]; q = flat((x1, -10, z1), (x0, -10, z0), (x0, 8, z0), (x1, 8, z1)); clad(q, ("bare", "bare", "bare2"), 2, 8, .07, uneven=0, steps=0); r = flat((x1, 8, z1), (x0, 8, z0), (x0 * .42, 12, z0 * .42), (x1 * .42, 12, z1 * .42)); clad(r, ("bare2", "bare"), 2, 2, .07, uneven=0, steps=0); pipe([(x0 * 1.02, -10, z0 * 1.02), (x0 * 1.02, 8, z0 * 1.02), (x0 * .44, 12, z0 * .44)], .10, "cold" if i in (0, 3) else "steel", 6)
    loft([[(x * .42, 12.02, z * .42) for x, z in P][::-1], [(x * .3, 12.03, z * .3) for x, z in P][::-1]], "deep"); [drive(x, -11, 0, 1.7, 1.7) for x in (-1.3, 1.3)]; loft([[(x * .98, -10.02, z * .98) for x, z in P[::-1]], [(x * .98, -9.9, z * .98) for x, z in P[::-1]]], "dim")
    for y in (-7, -1, 5): [block((P[i][0] + P[(i + 1) % 6][0]) / 2 * 1.02, y, (P[i][1] + P[(i + 1) % 6][1]) / 2 * 1.05, .5, .5, .22, "dim", .04) for i in range(6)]
    block(0, 3, 1.75, 1.6, 2.6, .12, "stamp", .01)
def unit_():
    """One of them, going to its work: a wedge with one line of light."""
    q = [(-1.6, -4, 0), (1.6, -4, 0), (0, 5, 0)]; V = [(-1.7, -4, -.5), (1.7, -4, -.5), (1.7, -4, .5), (-1.7, -4, .5), (-.12, 5.2, -.08), (.12, 5.2, -.08), (.12, 5.2, .08), (-.12, 5.2, .08)]; clad(flat(V[3], V[2], V[6], V[7]), ("bare", "bare2"), 2, 5, .05, uneven=0, steps=0); clad(flat(V[1], V[0], V[4], V[5]), ("bare2", "dim"), 2, 5, .05, uneven=0, steps=0); clad(flat(V[2], V[1], V[5], V[6]), "dim", 1, 5, .04, uneven=0, steps=0); clad(flat(V[0], V[3], V[7], V[4]), "dim", 1, 5, .04, uneven=0, steps=0)
    line_of_light((0, -3.4, .54), (0, 3.6, .24), .05); slab_(-.55, .55, -3.2, .2, .45, .95, .8); drive(0, -4.8, 0, 2.6, .8); [slab_(s * 1.9 - .16, s * 1.9 + .16, -4.6, -.6, -1.1, 1.1, 1.2) for s in (-1, 1)]; [line_of_light((s * 1.9, -4.4, 1.17), (s * 1.9, -.8, 1.17), .04, mat="code") for s in (-1, 1)]
def rule():
    """Those who keep order: three blades set at a third of a turn, and one white eye."""
    for a in (90, 210, 330):
        with at(roll=a): A, B_, C, D = (1.0, -5, 0), (4.4, -4, 0), (3.6, 1.5, 0), (1.0, 6, 0); clad(flat((1.0, -5, .22), (4.4, -4, .10), (3.6, 1.5, .10), (.9, 6, .16)), ("bare", "bare2"), 3, 4, .05, base="black", uneven=0, steps=0); clad(flat((4.4, -4, -.10), (1.0, -5, -.22), (.9, 6, -.16), (3.6, 1.5, -.10)), ("bare2", "dim"), 3, 4, .05, base="black", uneven=0, steps=0); pipe([(4.42, -4.1, 0), (3.62, 1.5, 0), (.9, 6.2, 0)], .11, "cold", 6); block(4.42, -4.6, 0, .4, 1.9, .5, "dim", .05)
    turned([(.5, 7.4), (.95, 6.4), (1.15, 4), (1.2, -4.6), (.9, -5.4)][::-1], "bare", sides=6, soft=20); turned([(.01, 7.5), (.48, 7.42)][::-1], "cold", sides=12); drive(0, -6.2, 0, 1.4, 1.4)
def quay():
    """A column of one measure with four shelves at theirs. In half lengths of the game: berths at -30, -10, 10 and 30, ten to one side or the other."""
    slab_(-2.0, 2.0, -2.0, 2.0, -46, 46, 4.0); [slab_(x - .5, x + .5, y - .5, y + .5, -44, 44, 5.5, ("dim", "deep")) for x in (-2.6, 2.6) for y in (-2.6, 2.6)]
    for x, y, up in ((2.12, 0, (1, 0, 0)), (-2.12, 0, (1, 0, 0)), (0, 2.12, (0, 1, 0)), (0, -2.12, (0, 1, 0))): line_of_light((x, y, -43), (x, y, 43), .14, up); line_of_light((x, y, 43), (x, y, -43), .14, up)
    for z in np.arange(-40, 41, 10): slab_(-3.4, 3.4, -3.4, 3.4, z - .5, z + .5, 3.4)
    for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            low = -6.2; slab_(-13, 13, 5.6, 14.4, low - .8, low, 3.0); slab_(-1.8, 1.8, 2.0, 5.6, low - .8, low, 2.0); [line_of_light((-12.6, y, low + .06), (12.6, y, low + .06), .10, mat="cold") for y in (6.2, 13.8)]; [block(x, y, low + .5, .9, .9, 1.0, "dim", .06) for x in np.arange(-10.8, 11, 5.4) for y in (6.9, 13.1)]
            slab_(-12.6, 12.6, 2.6, 3.3, -3.4, 3.4, 2.8, ("bare2", "dim")); block(0, 3.3, 0, 8, .1, 1.2, "stamp", .01)

# --- The Ouranth.
WHITE, GOLD = (.86, .845, .81), (.86, .64, .28)
def torus(R, r, look, at_=(0, 0, 0), axis="y", squash=1.0, nu=20, nv=96, twist=0):
    def P(u, v): a, t = u * 2 * math.pi, v * 2 * math.pi; q = R + r * math.cos(a) * (1 + twist * math.sin(3 * t)); z = r * squash * math.sin(a); return np.array(at_) + (np.array([math.sin(t) * q, z, math.cos(t) * q]) if axis == "y" else np.array([math.sin(t) * q, math.cos(t) * q, z]))
    skin(P, nu, nv, look, True, heart=lambda v: np.array(at_) + (np.array([math.sin(v * 6.28318) * R, 0, math.cos(v * 6.28318) * R]) if axis == "y" else np.array([math.sin(v * 6.28318) * R, math.cos(v * 6.28318) * R, 0])), plain=True)
def pearl(lines=(0,)):
    """White without a seam, with hair-thin lines of gold in it that carry a little light."""
    def look(u, v, p):
        k = max((1 - smoothly(.012, .03, abs((u - q + .5) % 1 - .5)) for q in lines), default=0); c = mixed(mixed(WHITE, (.80, .82, .88), noise(p, .25) * .5), GOLD, k); return (*c, .22 + .1 * k, .08 + .75 * k, .03 + .10 * k)
    return look
def hoop_ship():
    """Two hoops, one in the other, and in the middle a light that somebody is."""
    torus(12, .95, pearl((.5, .02)), squash=2.2, nv=120); torus(7.6, .55, pearl((.5,)), (0, 2.2, 0), squash=2.6, nv=96); torus(4.4, .30, pearl((.5,)), (0, 4.0, 0), squash=3.0, nv=72)
    for a in np.radians((90, 210, 330)): p = lambda r, y: (math.sin(a) * r, y, math.cos(a) * r); limb([p(11.4, -.6), p(9.6, .9), p(7.8, 1.8)], lambda t: (.34 - .1 * t, .7 - .2 * t), pearl((.25,)), (0, 1, 0), 10, 14); limb([p(7.3, 2.4), p(5.8, 3.2), p(4.5, 3.8)], lambda t: (.2, .45 - .15 * t), pearl((.25,)), (0, 1, 0), 10, 12); limb([p(12.6, .6), p(13.6, -3), p(13.0, -8.5)], spindle(.32, .7, .3), pearl((.25,)), (0, 1, 0), 10, 18)
    [torus(q, .07, pearl(()), (0, 4.2, 0), x, nv=40, nu=8) for q, x in ((1.5, 'y'), (1.7, 'z'))]; bead(0, 4.2, 0, 1.0, (1, .90, .70), 1, 12); [bead(math.sin(a) * 7.6, 2.2 + 1.5, math.cos(a) * 7.6, .10, (1, .84, .55), 1) for a in np.linspace(0, 6.2832, 13)[:-1]]
def thought():
    """The least of theirs: a leaf of white round a light."""
    for a in (90, 210, 330):
        with at(roll=a): limb([(.7, -3.4, 0), (1.7, -.6, 0), (1.1, 2.4, 0), (.15, 4.4, 0)], spindle(.75, .20, .4), pearl((0, .5)), (0, 0, 1), 14, 26)
    bead(0, .4, 0, .4, (1, .90, .68), 1, 10); torus(1.5, .07, pearl(()), (0, -1.6, 0), nv=48, nu=8)

ORDIN = {"bar": (bar, 116, 37, [(1.6, -18.4, 1.6, .8), (1.6, -18.4, -1.6, .8)]), "cell": (cell, 58, 23, [(1.3, -10.6, 0, .6)]), "unit": (unit_, 24, 10.4, [(0, -4.4, 0, .5)]), "rule": (rule, 36, 14, [(0, -5.8, 0, .5)]), "quay": (quay, 296, 92, [])}
OURANTH = {"hoop": (hoop_ship, 150, 27, [], [(0, 4.2, 0, 3.4, (1, .72, .36))]), "thought": (thought, 26, 8, [], [(0, .4, 0, 1.3, (1, .72, .36))])}
if __name__ == "__main__":
    for people, all_ in (("ordin", ORDIN), ("ouranth", OURANTH)):
        for name, (make, metres, long, engines, *lights) in all_.items():
            if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name, people): continue
            fire = (.62, .85, 1) if people == "ordin" else (1, .86, .6); ship(f"{people}-{name}", make, metres, long, sys.argv[1], fire, engines, lights[0] if lights else (), (.4, .6, .8) if people == "ordin" else (.9, .7, .4), **({} if people == "ordin" else {"smooth": True, "forged": False}))
