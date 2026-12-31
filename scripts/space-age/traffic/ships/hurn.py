"""The Hurn's traffic: iron barges that bring ore and tribute in chests, halls for their folk, small carriers of glowing iron, wardens with two scythes, and the gallows of iron their barges lie at.
python hurn.py <public/space-age/fleet-ships> [which] [quick]"""
import sys; from hullwork import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../ship-looks")); import importlib.util
_s = importlib.util.spec_from_file_location("great", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../ship-looks/hurn.py")); great = importlib.util.module_from_spec(_s); _s.loader.exec_module(great); horn, crack = great.horn, great.crack
b.MATS.update({"paint": ((0, 0, 0), .5, .1, 0, 0), "hot": ((1, .50, .13), .7, 0, .55, .25), "warm": ((1, .50, .17), .5, 0, .62, .3), "iron": ((.36, .325, .30), .5, .15, 0, .26), "plate": ((.41, .37, .335), .52, .15, 0, .2), "rust": ((.43, .265, .175), .64, .1, 0, .25), "slate": ((.27, .235, .21), .5, .15, 0, .2), "deep": ((.19, .165, .15), .52, .15, 0, .2), "dark": ((.23, .20, .175), .46, .2, 0, .25), "bronze": ((.56, .40, .22), .36, .6, 0, .14)})
IRON, DARK, eight = ("iron", "iron", "plate", "slate"), ("dark", "deep", "slate"), lambda w, up, down, k=.55: [(0, up), (w * k, up), (w, up * k), (w, -down * k), (w * k, -down), (0, -down)]
def engine(r, long, cells=10, hoops=2): great.engine(r, long, cells, hoops)
def studs(P, n, r=.09, mat="steel"):
    if not b.FAR: [patch(part_of(P, u - r, u + r, (i + .5) / n - .22 / n, (i + .5) / n + .22 / n), mat, .1, .03, 0) for i in range(n) for u in (.14, .86)]
def chest(x0, x1, y0, y1, z0, z1, kind):
    """An iron chest: walls of plate between straps, and in it ore, glowing ingots, or something under a lid with the mark of its house."""
    armoured(x0, x1, y0, y1, z0, z1 - (0 if kind == 2 else .5), ("iron", "plate", "rust") if kind else ("rust", "iron"), 1.5, "brlfa" + ("t" if kind == 2 else ""), .07)
    for y in (y0 + .35, (y0 + y1) / 2, y1 - .35): block((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0 + .34, .34, z1 - z0 + .3, "deep", .06) if kind == 2 or b.FAR else [block(x, y, (z0 + z1) / 2, .3, .34, z1 - z0 + .1, "deep", .06) for x in (x0 - .05, x1 + .05)]
    for x in (x0, x1): block(x, (y0 + y1) / 2, z1 - .1, .36, y1 - y0 + .3, .36, "steel", .06); block(x, (y0 + y1) / 2, z0 + .1, .36, y1 - y0 + .3, .36, "deep", .06)
    if kind == 2: patch(flat((x1 + .12, y0 + .8, z0 + .8), (x1 + .12, y1 - .8, z0 + .8), (x1 + .12, y1 - .8, z1 - .8), (x1 + .12, y0 + .8, z1 - .8)), "paint", .06, .03, 0); return
    if b.FAR: block((x0 + x1) / 2, (y0 + y1) / 2, z1 - .3, x1 - x0 - .5, y1 - y0 - .5, .6, "hot" if kind else "rust"); return
    if kind: [block(x0 + .55 + (x1 - x0 - 1.1) * i / 2, y0 + .7 + (y1 - y0 - 1.4) * j / 3, z1 - .35 + .16 * ((i + j) % 2), (x1 - x0 - .8) / 3.3, (y1 - y0 - .8) / 4.4, .7, "hot", .12) for i in range(3) for j in range(4)]
    else:
        for _ in range(26): with_rock(x0 + .6 + (x1 - x0 - 1.2) * b.dice.random(), y0 + .6 + (y1 - y0 - 1.2) * b.dice.random(), z1 - .45 + .3 * b.dice.random(), .3 + .35 * b.dice.random())
def with_rock(x, y, z, r):
    with at(x, y, z, b.dice.random() * 360, b.dice.random() * 90): block(0, 0, 0, r * 1.7, r * 1.3, r, "rust" if b.dice.random() < .5 else "slate", r)
def castle(y, z, k=1.0, stem=0):
    """Its bridge: a helmet of iron with slits to look out of, and blades swept back from it."""
    B = Body([(y - 3.4 * k, eight(1.7 * k, 1.9 * k, .4)), (y - .6 * k, eight(2.0 * k, 2.3 * k, .4)), (y + 1.7 * k, eight(1.5 * k, 1.3 * k, .4)), (y + 2.7 * k, eight(.6 * k, .3 * k, .3))], False)
    with at(0, 0, z):
        B.core("deep")
        with twice():
            B.skin(y - 3.4 * k, y + 2.6 * k, 0, .6, IRON, 3, 4, th=.1, nu=2, nv=2); B.panes(y - 3 * k, y + 1.6 * k, .47, 7, .62, .035, "warm", .2, "black", 0)
            horn([(1.5 * k, y - 1.2 * k, 1.5 * k), (2.3 * k, y - 4.0 * k, 2.6 * k), (2.9 * k, y - 7.0 * k, 4.4 * k)], .5 * k, "iron", .5, 9, .3); horn([(1.9 * k, y - 1.6 * k, .7 * k), (3.0 * k, y - 4.0 * k, 1.0 * k), (4.2 * k, y - 6.4 * k, 1.9 * k)], .42 * k, "iron", .5, 9)
        horn([(0, y + 1.6 * k, 1.3 * k), (0, y - 1.5 * k, 2.9 * k), (0, y - 6.0 * k, 4.6 * k)], .6 * k, "paint", .5, 9)

def hauler():
    keel = Body([(-19, eight(1.9, 1.5, 1.9)), (11, eight(1.9, 1.5, 1.9))], False); head = Body([(8.6, eight(3.2, 2.5, 3.0)), (12, eight(3.7, 2.9, 3.5)), (15.6, eight(2.9, 2.0, 3.0)), (18.6, eight(1.5, .5, 2.0)), (20, eight(.45, -.5, 1.4))], False); back = Body([(-19.4, eight(3.9, 2.4, 2.8)), (-17.6, eight(4.3, 2.8, 3.2)), (-13.4, eight(4.3, 2.8, 3.2)), (-12.2, eight(3.3, 2.0, 2.4))], False)
    for q in (keel, head, back): q.core("deep" if q is keel else "black")
    with twice():
        keel.skin(-12.4, 8.6, 0, .36, IRON, 2, 10, th=.08, nu=2, nv=2); keel.skin(-12.4, 8.6, .8, 1, DARK, 1, 8, th=.08, nu=2, nv=2); head.skin(8.6, 15.6, 0, 1, IRON, 6, 4, th=.14, nu=2, nv=2, steps=.08); head.skin(15.6, 19.9, 0, 1, IRON, 5, 3, th=.12, nu=2, nv=2, steps=.08); back.skin(-19.4, -12.2, 0, 1, IRON, 6, 4, th=.14, nu=2, nv=2, steps=.08)
        head.skin(9.4, 13.4, .42, .58, "paint", 1, 1, th=.24, nu=2, nv=2); back.skin(-17.4, -13.6, .42, .58, "paint", 1, 1, th=.24, nu=2, nv=2); head.panes(9.8, 15.4, .29, 6, .6, .02, "warm", .2, "black", 0)
        # The ram: horns to either side of its bow, and a jaw under it.
        horn([(3.3, 9.6, 1.0), (5.3, 13.6, .9), (4.7, 18.0, .2), (3.0, 21.6, -.5)], .95, "iron", .6, 14, .35); horn([(2.9, 10, -2.6), (4.1, 14, -3.3), (2.2, 20.2, -3.0)], .7, "iron", .6, 11, .4); crack((2.2, 15.2, 1.75), (.7, 18.8, .30), .15, (.3, .4, 1))
        kinds = (1, 2, 0, 2, 1)
        for i, y in enumerate((-9.9, -5.7, -1.5, 2.7, 6.6)): chest(2.5, 6.5, y - 1.75, y + 1.75, -2.3, 2.2, kinds[i])
        for y in (-12.0, -7.8, -3.6, .6, 4.65, 8.4): block(4.3, y, 2.5, 5.0, .55, .5, "slate", .1); block(4.3, y, -2.6, 5.0, .55, .5, "slate", .1); block(6.75, y, -.05, .5, .6, 5.6, "iron", .1); horn([(6.8, y, 2.6), (7.3, y - .3, 3.5), (6.9, y - .9, 4.5)], .3, "iron", .7, 6)
        with at(2.35, -19.6, 0): engine(1.75, 3.0, 12, 3)
        for x, z in ((4.2, 1.4), (4.4, -1.6)): horn([(x, -15, z), (x + 1.5, -19, z * 1.3), (x + 1.7, -24, z * 1.7)], .7, "iron", .5, 11, .3)
    with at(0, -19.4, 1.7): engine(.95, 2.0, 8, 2)
    castle(-14.6, 2.8, 1.05); [horn([(0, y - .9, 1.5), (0, y + .5, 2.3), (0, y + 2.0, 2.5)], .5, "iron", .5, 7) for y in (-7.8, -3.6, .6, 4.65)]; horn([(0, 10, 2.9), (0, 15, 3.3), (0, 20.4, 1.5)], .8, "paint", .6, 12)

def hall():
    """Where their folk travel: a long house of iron, its roof of bronze scales, its mark in its house's colour along the wall."""
    B = Body([(-14.4, eight(2.7, 2.6, 2.2)), (-11, eight(3.2, 3.2, 2.7)), (6, eight(3.2, 3.2, 2.7)), (11, eight(2.5, 2.2, 2.4)), (14, eight(1.0, .2, 1.6))], False); B.core()
    with twice():
        B.skin(-14.4, 6, 0, .30, ("bronze", "bronze", "plate"), 3, 14, th=.10, nu=2, nv=2, steps=.10); B.skin(-14.4, 6, .30, .44, IRON, 1, 9, th=.12, nu=2, nv=2); B.skin(-14.4, 6, .60, 1, IRON, 3, 9, th=.10, nu=2, nv=2); B.skin(6, 14, 0, 1, IRON, 6, 4, th=.12, nu=2, nv=2, steps=.07); B.panes(-13.4, 5.6, .52, 17, .55, .045, "warm", .05, "deep", .12)
        for y in np.linspace(-14, 6.2, 6): B.belt(y, .5, .34, "slate", 0, 1, 6); p = B.at(y, .35); horn([p, p + (.7, -.5, .8), p + (.6, -1.5, 2.0)], .34, "iron", .6, 7)
        B.skin(-9.6, -6.6, .62, .78, "paint", 1, 1, th=.2, nu=2, nv=2); B.skin(-1.4, 1.6, .62, .78, "paint", 1, 1, th=.2, nu=2, nv=2)
        horn([(2.4, 7.2, 1.6), (3.9, 10.6, 2.4), (3.4, 14.8, 3.6)], .7, "iron", .6, 11, .35); horn([(1.8, 9, -1.8), (2.4, 12, -2.2), (1.2, 16, -1.7)], .5, "iron", .6, 9)
        with at(3.7, -13.6, -.6): engine(1.35, 5.2, 10, 3)
        block(3.1, -10.6, -.6, 1.4, 2.6, 1.3, "slate", .1)
    [horn([(0, y - .8, 3.1), (0, y + .8, 4.1), (0, y + 2.6, 4.2)], .5, "iron", .5, 7) for y in np.arange(-12, 5, 3.2)]; horn([(0, 7, 2.9), (0, 11, 2.6), (0, 16.4, .5)], .7, "paint", .6, 10)

def spark():
    """One smith and what came out of the fire this morning."""
    B = Body([(-4.4, eight(.9, .9, .9)), (-2.6, eight(1.25, 1.25, 1.1)), (1.2, eight(1.15, 1.1, 1.0)), (3.0, eight(.4, .1, .6))], False); B.core()
    with twice():
        B.skin(-4.4, 3.0, 0, 1, IRON, 5, 4, th=.08, nu=2, nv=2, steps=.06); B.skin(-2.4, .4, .44, .56, "paint", 1, 1, th=.16, nu=2, nv=2); B.panes(-.4, 2.0, .26, 3, .7, .04, "warm", .14, "black", 0)
        horn([(1.1, -1.4, .5), (2.7, .8, .7), (2.5, 3.4, .1), (1.3, 5.6, -.4)], .46, "iron", .6, 10, .35); horn([(1.0, -2.6, -.4), (2.5, -4.2, -.9), (3.2, -6.4, -1.6)], .42, "iron", .5, 8)
    with at(0, -4.8, .1): engine(.85, 1.6, 8, 2)
    block(0, -1.2, -2.0, 1.9, 3.6, 1.2, "slate", .1); [block(0, y, -2.35, 1.5, .95, .95, "hot", .12) for y in (-2.4, -1.2, 0)]; horn([(0, -1, 1.2), (0, -3, 2.2), (0, -5.6, 2.9)], .4, "paint", .5, 8)

def warden():
    """Those who keep order: scales of iron, two scythes ahead, and one red slit it sees with."""
    B = Body([(-8, eight(1.3, 1.0, 1.0)), (-4.5, eight(1.9, 1.6, 1.4)), (1.5, eight(1.6, 1.4, 1.2)), (6, eight(.9, .6, .8)), (9.4, eight(.2, -.1, .25))], False); B.core("black"); g = lambda y, s: B.at(y, s / 6)
    with twice():
        great.clothed(g, -8, 7.2, [(0, 1, 1), (1, 2, 1), (2, 3, 1), (3, 4, 1), (4, 5, 1), (5, 6, 1)], 2.0, 5, (.04, .22)); horn([(1.4, -5.4, .5), (4.6, -2.6, .9), (5.6, 2.6, .4), (3.9, 10.2, -.5)], .95, "iron", .5, 16, .3); horn([(1.5, -4.6, -.5), (3.6, -3.0, -1.3), (4.0, 1.4, -1.9), (2.6, 6.2, -2.1)], .6, "paint", .5, 12)
        horn([(1.3, -5, .9), (2.7, -8, 1.9), (3.6, -12, 3.2)], .62, "iron", .5, 10, .3); crack((.66, 2.0, 1.42), (.2, 7.6, .42), .10, (.2, .3, 1)); glow(flat((1.28, .6, .82), (1.28, 2.6, .74), (1.12, 2.6, 1.0), (1.12, .6, 1.08)), 1, .12, False)
        with at(1.05, -8.6, 0): engine(.95, 2.4, 8, 2)
        block(4.7, -1.4, .6, .5, 3.0, .7, "slate", .06)
    horn([(0, -3, 1.6), (0, -6.5, 3.0), (0, -11, 3.6)], .6, "paint", .5, 9); horn([(0, 4, .9), (0, 7.4, .5), (0, 11.4, -.4)], .5, "iron", .7, 9)

def quay():
    """The gallows: a tower of iron with fire in it and four beams, each with a cradle a barge lies over. In half lengths of the game: berths at -30, -10, 10 and 30, ten to one side or the other."""
    B = Body([(-42, eight(1.6, 1.6, 1.6, .5)), (-36, eight(2.9, 2.9, 2.9, .5)), (36, eight(2.6, 2.6, 2.6, .5)), (40, eight(3.6, 3.6, 3.6, .5)), (43, eight(2.2, 2.2, 2.2, .5))], False)
    with at(0, 0, 0, tilt=90):
        B.core()
        with twice():
            for y0, y1 in zip((-42, -36, -26, -14, -6, 6, 14, 26, 36, 40), (-36, -26, -14, -6, 6, 14, 26, 36, 40, 43)): B.skin(y0 + .3, y1 - .3, 0, 1, IRON, 6, 3, th=.2, nu=2, nv=2, steps=.12, gap=.05)
            for y in (-36, -26, -14, -6, 6, 14, 26, 36): B.belt(y, 1.0, .6, "slate", 0, 1, 6)
            for y0, y1 in ((-25, -15), (-5, 5), (15, 25)): B.panes(y0, y1, .5, 7, .5, .05, "warm", .3, "black", .1); B.panes(y0, y1, .12, 5, .5, .04, "warm", .3, "black", .2)
            for y in (-20, 0, 20): B.skin(y - 4.6, y + 4.6, .28, .36, "paint", 1, 1, th=.3, nu=2, nv=2)
            for s in (.12, .5, .88): p = B.at(41, s); o = B.out(41, s); horn([p, p + o * 2.6 + (0, 3.6, 0), p + o * 1.6 + (0, 9.5, 0)], 1.0, "iron", .7, 12, .35); q = B.at(-37, s); o = B.out(-37, s); horn([q, q + o * 2.0 + (0, -3.6, 0), q + o * .6 + (0, -9.5, 0)], .9, "iron", .7, 12)
    for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            low = -6.6; armoured(-1.5, 1.5, 2.4, 14.5, low - 1.6, low, IRON, 2.4, "tbrlf", .12); [block(0, y, low - .8, 3.5, .7, 2.1, "slate", .12) for y in (4.2, 8.4, 12.6)]; [patch(flat((x - .12, 3, low + .1), (x + .12, 3, low + .1), (x + .12, 14, low + .1), (x - .12, 14, low + .1)), "hot", .04, .02, 0) for x in (-1.0, 1.0)]
            for x in (-7.5, 7.5): armoured(x - .8, x + .8, 5.6, 14.2, low - 1.2, low - .2, IRON, 2.2, "tbrlfa", .1); [horn([(x, y, low - .5), (x, y + g * 1.3, low + 1.4), (x, y + g * .7, low + 3.4)], .6, "iron", .8, 9, .4) for y, g in ((5.2, -1), (14.6, 1))]; block(x, 10, low + .1, .9, 5.0, .5, "burnt", .1)
            armoured(-8, 8, 9.2, 10.8, low - 1.4, low - .5, DARK, 2.0, "tbrlfa", .1)
            for x in (-9.4, 9.4): horn([(x * .83, 10, low - .9), (x, 10, low - .2), (x * 1.18, 10, low + 1.2)], .6, "iron", .7, 8); lamp(x * 1.02, 10, low + 1.6, .42, "hot", "deep", 1.3)
            # The strut that holds it, and chains.
            loft([[(-.8, 2.2, low - 8.4), (.8, 2.2, low - 8.4), (.8, 2.2, low - 6.4), (-.8, 2.2, low - 6.4)][::-1], [(-.5, 11.2, low - 2.4), (.5, 11.2, low - 2.4), (.5, 11.2, low - 1.5), (-.5, 11.2, low - 1.5)][::-1]], "iron", soft=20)
            for x in (-1.2, 1.2): pipe([(x, 2.6, low + 9.6), (x * 1.05, 6.4, low + 3.6), (x * 1.1, 13.6, low + .1)], .13, "burnt", 6)

ALL = {"hauler": (hauler, 112, 40, [(2.35, -18.6, 0, 1.3), (0, -18.8, 1.7, .7)], [(s * 4.5, y, 2.8, 2.6, (1, .22, .04)) for s in (-1, 1) for y in (-9.9, 6.6)]), "hall": (hall, 62, 31, [(3.7, -12.6, -.6, .95)]), "spark": (spark, 22, 11.4, [(0, -4.2, .1, .6)]), "warden": (warden, 40, 23, [(1.05, -7.9, 0, .7)]), "quay": (quay, 282, 88.2, [], [(x, 10 * w, z - 5, 2.4, (1, .24, .05)) for z, w in ((-30, -1), (-10, 1), (10, -1), (30, 1)) for x in (-9.6, 9.6)])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"hurn-{name}", make, metres, long, sys.argv[1], (1, .42, .10), engines, lights[0] if lights else (), (1, .30, .05))
