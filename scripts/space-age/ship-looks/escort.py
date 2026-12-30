"""The Scout, built plate by plate by the same hands as the Cruiser and out of the same parts (cruiser.py): slim, with a great lens in its bow and one under its belly, a low bridge with a wide dish behind it, and two engines out on short wings.
Written in lengths of three metres; it is 100 m long.
python escort.py <out folder> [quick]     gives navy-escort.bin, read by src/Game/Space/ships/fleetShips.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import build as b, cruiser as c
from build import at, twice, works, patch, glow, flat, part_of, clad, slab, block, armoured, loft, turned, hoop, pieces, pipe, pane
from cruiser import DARK, GREY, U, deck, lamp, plates, pod, tier, plan, roof, engine, sec, side
b.MATS["eye"] = ((.018, .035, .055), .07, .3, 0, 0)

# (y; half its width on top, its height there; its width at the waterline; its belly's half width, and how low that lies)
c.HULL = np.array([(15.6, .42, -.62, .92, .5, -2.05), (13.6, .72, -.42, 1.35, .8, -2.3), (10, 1.08, -.1, 1.9, 1.15, -2.6), (5.5, 1.42, .2, 2.35, 1.45, -2.85), (1, 1.6, .5, 2.6, 1.6, -3.0), (-5, 1.6, .7, 2.6, 1.6, -3.0), (-10, 1.45, .4, 2.4, 1.5, -2.9), (-13.4, 1.25, 0, 2.1, 1.35, -2.7)])[::-1]
c.UP, c.DOWN = -.92, -1.74
YS = (-13.4, -11, -8.6, -6.2, -3.8, -1.4, 1, 3.4, 5.8, 8.2, 10.6, 12.8, 14.6, 15.6)
edge = lambda y, d=0.0: (y, side(y) + .06 - d); armour = lambda *a, **k: plates(*a, thick=.2, **k)

def bow():
    armour([(15.7, .16), (15.5, .7), edge(15.0), edge(12.6), edge(10), edge(7.2), (6.8, 1.35), (6.9, .5), (10, .45), (14, .25)], [[(16, .4), (12, .85), (6, 1.35)], [(13.3, 0), (12.7, 4)], [(10.4, 0), (9.7, 4)]], [[(9.2, .62), (9.1, 1.0), (8.2, 1.05), (8.2, .62)]], hatches=((11.6, .66, .42, .22, 98),))
    band = lambda y0, y1: [(y0, .5), (y0 - .04, 1.35), edge(y0 + .16), edge(y1 + .18), (y1, 1.4), (y1 + .04, .55)]
    armour(band(6.55, 5.45), mat="side", fine=False); armour(band(5.2, 5.0), mat="side", fine=False); armour(band(4.92, 4.76), mat="orange", fine=False)
    armour([(4.55, .6), (4.5, 1.4), edge(4.7), edge(3), edge(1), (-.4, 2.4), (-1.0, 1.75), (-.8, 1.1), (1.2, .8)], [[(5, 1.45), (-1, 1.6)], [(2.3, 0), (1.8, 4)]], hatches=((3.4, .95, .42, .22, 95),))
def below():
    under = lambda y, x: (lambda s: -s[4] + .28 - .08 * (x / s[3]) ** 2 if x <= s[3] else -s[4] + .20 + (-c.DOWN + s[4] - .18) * min(1, (x - s[3]) / max(.2, s[2] - s[3])) ** 1.25)(sec(y)); was, c.shell = c.shell, under
    with at(roll=180):
        m = b.stack.pop(); b.stack.append(m @ np.diag([-1.0, 1, 1, 1])); first = len(b.made)
        armour([(15.6, .16), (15.4, .7), edge(14.9), edge(12), edge(8.6), (8.2, 1.6), (8.6, .7), (12, .4)], [[(12.6, 0), (12.0, 4)], [(16, .5), (8, 1.2)]])
        armour([(7.9, .9), (7.7, 1.7), edge(8.1), edge(5), edge(1.8), (1.2, 2.0), (1.5, 1.3), (4.6, 1.2)], [[(4.9, 0), (4.3, 4)]])
        armour([(.6, 1.6), (.9, 2.1), edge(1.2), edge(-3), edge(-8.5), (-9.2, 2.0), (-8.6, 1.5), (-4, 1.6)], [[(-1.6, 1), (-1.1, 4)], [(-5.2, 1), (-4.7, 4)]])
        for i in range(first, len(b.made)): v, n, t, look, part = b.made[i]; b.made[i] = (v, -n, t[:, ::-1], look, part)
        b.stack[-1] = m
    c.shell = was
    for y0, y1 in zip(YS, YS[1:]):
        if y0 >= 1: (_, _, _, c0, d0), (_, _, _, c1, d1) = sec(y0), sec(y1); (works if y0 in (3.4, 10.6) else lambda P: clad(P, GREY, 2, 2, .05, .03, .03, .06))(flat((c0, y0, d0 + .02), (0, y0, d0 - .23), (0, y1, d1 - .23), (c1, y1, d1 + .02)))
def lens(r):
    """What it sees with, along y: a ring of white in four, a band of light, and dark glass that swells out of it."""
    for a0, a1 in pieces(4, 3): hoop(r * .98, r * 1.26, -.42, .20, "white", a0 + 45, a1 + 45, .04, sides=40)
    hoop(r * .84, r * 1.0, -.40, .12, "deep", sides=40); turned([(r * .98, -.5), (r * .98, .06)], "black", sides=30)
    with at(0, .135, 0, turn=180): c.ring_of_light(r * .84, r * .98, 0, n=40)
    turned([(r * .86 * np.sin(t), -.02 + r * .42 * np.cos(t)) for t in np.linspace(np.pi / 2, .001, 5 if b.FAR else 11)], "eye", sides=40, soft=80, tone=1)
    if not b.FAR: hoop(r * .40, r * .47, r * .34, r * .40, "steel", sides=36)
    with at(0, r * .425, 0, turn=180): c.ring_of_light(0, r * .24, 0, True, 24)
def face():
    """Its bow: the lens, held between the two lips of its hull."""
    pts = lambda z, k, y: [(-.92 * k, 15.2, z), (.92 * k, 15.2, z), (.80 * k, y - .35, z), (.42 * k, y, z), (-.42 * k, y, z), (-.80 * k, y - .35, z)]
    loft([pts(-2.32, .60, 16.0), pts(-2.14, .98, 16.35), pts(-1.98, 1.04, 16.4)], "white", soft=20); loft([pts(-1.98, .86, 16.1), pts(-.72, .86, 16.1)], "black", (False, False), soft=20); loft([pts(-.72, 1.04, 16.4), pts(-.52, .96, 16.3), pts(-.34, .60, 15.9)], "white", soft=20)
    with at(0, 16.42, -1.35): lens(.52)
    for s in (-1, 1): glow(flat((s * .84 - .10, 16.18, -1.62), (s * .84 + .02, 16.12, -1.62), (s * .84 + .02, 16.12, -1.06), (s * .84 - .10, 16.18, -1.06)) if s < 0 else flat((s * .84 - .02, 16.12, -1.62), (s * .84 + .10, 16.02, -1.62), (s * .84 + .10, 16.02, -1.06), (s * .84 - .02, 16.12, -1.06)), .9, .03, False)
def back():
    for y0, y1 in ((11.2, 13.4), (7.6, 9.2), (1.8, 3.8)): z0, z1 = float(sec(y0)[1]), float(sec(y1)[1]); [glow(flat((s * .26 - .05, y0, z0 - .06), (s * .26 + .05, y0, z0 - .06), (s * .26 + .05, y1, z1 - .04), (s * .26 - .05, y1, z1 - .04)), .9, .05, False) for s in (-1, 1)]
    for y, w, l, h in ((10.3, .32, .9, .3), (6.0, .40, 1.2, .34), (.2, .5, 1.4, .5)): z = float(sec(y)[1]); block(0, y, z - .02, w * 2, l, h, "dark", .05); block(0, y, z + h / 2, w * 1.3, l * .7, .10, "steel", .03)
    z = float(sec(6)[1])  # (one gun, small and twin)
    with at(0, 6.0, z + .28): loft([[(x, y, h) for x, y in ((.42, -.6), (.42, .3), (.24, .7), (-.24, .7), (-.42, .3), (-.42, -.6))] if h < .3 else [(x, y, h) for x, y in ((.32, -.5), (.32, .15), (.2, .45), (-.2, .45), (-.32, .15), (-.32, -.5))] for h in (0, .26, .42)], "white", soft=20); [turned([(.055, .5), (.055, 1.9), (.075, 1.9), (.075, 2.15), (.03, 2.15)], "deep", sides=10) for _ in (0,)]; [pipe([(s * .16, .4, .20), (s * .16, 2.1, .24)], .055, "steel", 10) for s in (-1, 1)]
def mantle():
    """White over its middle, rising to the bridge."""
    armour([(-1.4, .5), (-1.5, 1.6), (-1.9, 2.3), (-4, 2.35), (-7.6, 2.3), (-10.6, 1.9), (-12.6, 1.5), (-12.4, .9), (-9.6, 1.0), (-3.4, 1.1)], [[(-4.2, 0), (-3.8, 4)], [(-7.0, 0), (-6.6, 4)], [(-10, 0), (-9.7, 4)]], [[(-8.8, 1.3), (-8.8, 1.75), (-7.9, 1.75), (-7.9, 1.3)]], hatches=((-5.6, 1.7, .5, .24, 90),))
def wing():
    """A short wing with an engine house at its end."""
    armoured(2.3, 4.1, -9.6, -5.6, -1.62, -1.02, GREY, 1.2, "tbfa", .05); slab([(-5.0, 2.2, -.62), (-5.5, 4.2, -.72), (-9.5, 4.2, -.72), (-10.2, 2.2, -.62)], (), [[(-7.4, 1), (-7.5, 5)]], .22, "white", .04, .05, step=.01, soft=.02, sharp=14); slab([(-5.0, 2.25, -.60), (-5.24, 3.2, -.65), (-5.60, 3.2, -.65), (-5.36, 2.25, -.60)], (), (), .2, "orange", .03, .03, step=.02, fine=False, sharp=10)
    pod(-11.0, -4.0, 4.1, 5.7, -2.15, -.55, True, 0); clad(flat((5.7, -10.9, -2.16), (4.1, -10.9, -2.16), (4.1, -4.1, -2.16), (5.7, -4.1, -2.16)), "white", 1, 3, .08, .03, .04, .02)
    for z, r in ((-1.75, .07), (-1.86, .05)): pipe([(2.2, -6.4, z), (4.2, -6.4, z)], r, "steel" if r > .06 else "burnt", 8)
    with at(4.9, -13.1, -1.42): engine(.72, 2.6, 8, 2)
def tower():
    A, B = plan(-9.2, -2.2, 1.25, 1.5, .5, .4), plan(-8.8, -2.9, 1.05, 1.3, .5, .4); tier(A, .7, B, 1.55, "white", 1); roof(B, 1.55, th=.09)
    C, D = plan(-7.9, -3.2, .95, 1.2, .5, .35), plan(-7.7, -3.5, .86, 1.1, .5, .35); F = plan(-7.8, -2.9, 1.14, 1.2, .5, .35)
    for i in range(6): a, e = F[i], F[i + 1]; P = flat((*np.multiply(a, (.94, 1)), 1.66), (*np.multiply(e, (.94, 1)), 1.66), (*e, 2.12), (*a, 2.12)); patch(P, "black", 0, 0, 0); lu = c.length(P)[0]; n = max(1, round(lu / .55)); [pane(part_of(P, (j + .08) / n, (j + .92) / n, .16, .86), "warm", .02) for j in range(n)] if not b.FAR else pane(P, "warm", .02)
    tier(C, 1.55, D, 2.1, "dark", 0, (6, 7, 8)); roof(plan(-8.0, -2.6, 1.26, 1.25, .5, .35), 2.10, "orange", .05); roof(plan(-8.0, -2.62, 1.24, 1.25, .5, .35), 2.15, "white", .18); roof(plan(-7.4, -3.9, .8, .9, .5, .3), 2.33, "white", .14)
    # Behind the bridge: a wide dish on a stalk, looking ahead and up, and a mast.
    loft([[(s * w, y0 + y, z) for s, y in ((1, -w), (1, w), (-1, w), (-1, -w))] for z, w, y0 in ((.7, .55, -10.2), (1.9, .32, -10.0), (2.7, .2, -9.8))], "white", soft=20); block(0, -9.75, 2.75, .7, .5, .34, "steel", .05)
    with at(0, -9.5, 3.15, tilt=38):
        R = 1.75; line = [(R * k, -.06 + .62 * k * k) for k in (.001, .25, .5, .72, .9, 1.0)]
        for i, (a0, a1) in enumerate(pieces(12, 1.2)): turned([(max(r, .12), y) for r, y in line][::-1], "white" if i % 6 else "pale", a0, a1, sides=60, tone=1); turned([(max(r, .12), y - .07) for r, y in line], "slate", a0, a1, sides=60, tone=1)
        hoop(R * .97, R * 1.035, .52, .64, "orange", sides=60); hoop(.10, .26, -.12, .06, "steel", sides=20)
        for a in (0, 120, 240): s, k = np.sin(np.radians(a)), np.cos(np.radians(a)); pipe([(s * R * .72, .27, k * R * .72), (0, 1.42, 0)], .035, "steel", 6)
        turned([(.001, 1.30), (.13, 1.34), (.13, 1.60), (.001, 1.66)], "dark", sides=16)
        with at(0, 1.28, 0): c.ring_of_light(0, .10, 0, True, 14)
    pipe([(0, -7.2, 2.4), (0, -7.3, 5.6)], .045, "steel", 8); [block(0, -7.24, z, w, .07, .07, "steel", .015) for z, w in ((3.5, 1.5), (4.2, 1.1), (4.8, .7))]; [pipe([(s * .9, -7.4, 2.4), (s * .95, -7.5, 3.8)], .03, "steel", 6) for s in (-1, 1)]
def stern():
    with twice():
        with at(1.12, -16.6, -1.5): engine(.98, 3.8, 10, 3)
        armoured(.1, 2.0, -13.9, -10.5, -2.55, -.1, GREY, 1.1, "ra", .05, open_="a"); slab([(-11.6, .5, .32), (-11.5, 1.35, .22), (-12.2, 1.95, -.32), (-14.2, 1.9, -.50), (-14.5, 1.3, -.2), (-14.2, .5, .05)], (), [[(-12.9, 0), (-12.6, 3)]], .3, "white", .04, .05, step=.012, soft=.01)
        lamp(flat((.35, -13.98, -.46), (.95, -13.98, -.46), (.95, -13.98, -.24), (.35, -13.98, -.24)))
def under():
    """The second lens, under its belly, in a white blister."""
    with at(0, 3.0, -3.3, tilt=-90): turned([(1.15, -.5), (1.05, -.05), (.8, .12)], "white", sides=32, soft=60); lens(.62)
    for (y0, a0), (y1, a1) in zip([(-11, .5), (-9.6, 1.0), (-3.4, 1.0), (-1.8, .4)], [(-9.6, 1.0), (-3.4, 1.0), (-1.8, .4)]):
        with twice(): P = flat((a0 * .7, y0, -3.95), (a1 * .7, y1, -3.95), (a1, y1, -3.05), (a0, y0, -3.05)); lu = c.length(P)[0]; clad(part_of(P, 0, 1, 0, .42), "white", max(1, round(lu / 1.6)), 1, .07, .03, .04, .02); deck(part_of(P, .02, .98, .46, .98), 1, .7); clad(flat((0, y0, -4.0), (0, y1, -4.0), (a1 * .7, y1, -3.95), (a0 * .7, y0, -3.95)), DARK, max(1, round(lu / 1.6)), 1, .05, .03, .04, .04)

def all_of_it():
    def run(*fs):
        for f in fs: n = len(b.made); f(); print(getattr(f, "__name__", "hull"), sum(len(m[2]) for m in b.made[n:]), end="  ")
    with twice(): run(lambda: c.hull(YS, 1.0, 1.2, 0), bow, below, mantle, wing)
    run(face, back, tower, stern, under); print()
if __name__ == "__main__":
    all_of_it(); b.FAR = True; b.dice = np.random.default_rng(7); all_of_it(); b.FAR = False
    there = lambda x, y, z: [round(v * U / b.METRES, 4) for v in (x, z, -y)]; size = lambda q: round(q * U / b.METRES, 4); BLUE = [.45, .72, 1.0]; both = lambda x, y, z, r: [(x, y, z, r), (-x, y, z, r)]
    TABLE = {"long": 15.625, "soot": [1.4, 2.8], "glow": 0, "bare": True, "engines": [{"at": there(x, y, z), "r": size(r), "long": 2, "tint": BLUE} for x, y, z, r in (*both(1.12, -15.76, -1.5, .63), *both(4.9, -12.5, -1.42, .46))],
        "lamps": [{"at": there(5.95, -7.5, -1.3), "tint": [.3, 1, .45]}, {"at": there(-5.95, -7.5, -1.3), "tint": [1, .16, .08]}, {"at": there(0, -7.3, 5.7), "tint": [1, .16, .08]}]}
    allv = np.concatenate([m[0] for m in b.made]); print("metres from", allv.min(0).round(1), "to", allv.max(0).round(1), "near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far"))
    b.save("navy-escort", sys.argv[1], TABLE, "quick" in sys.argv, 5)
