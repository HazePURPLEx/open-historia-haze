# Open Historia — the corner of the Ordin's street: the armoury's first seven bays, its counter, the roof edge over it and the wall before it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Every measure here is the game's (ordinPlan.js): the wall's front at x 5.6, the window from y 0.78 to 4.6, seven bays of 2.4 from z -2 to -18.8, the counter from z -7.4 to -13.4.
import math
import random
import numpy as np
from shapes import Heap, V

NAMES = ["steel", "dark", "white", "pale", "rubber", "stone", "ink", "lamp", "dot", "black", "foam", "cloth", "gun", "void", "chalk", "bright", "grey", "coat", "glove", "shell", "lens"]
M = {n: i for i, n in enumerate(NAMES)}
E, LOW, HIGH, BAY, Z0, BAYS = 5.6, .78, 4.6, 2.4, -2.0, 7
Z1 = Z0 - BAY * BAYS
SORTS = ["parts", "suit", "rifles", "rifles", "rifles", "suit", "suit"]
ROWS = [(.86, 2.06), (2.08, 3.28), (3.30, 4.50)]
RIFLE = 1.2


def script(h, at, u, v, n, seed, tall, mat="ink", many=6, k=.6):
    """A line in the writing of the Ordin: upright strokes of three heights, some cut, some with a dot. From `at` along u, `tall` high along v, lifted off along n."""
    rnd = random.Random(seed); at, u, v, n = (np.asarray(w, float) for w in (at, u, v, n)); x = 0; w = tall * .115
    def dab(x0, x1, y0, y1): a = at + n * .0020; h.quad(a + u * x0 + v * y0, a + u * x1 + v * y0, a + u * x1 + v * y1, a + u * x0 + v * y1, M[mat], .25, 0, n)
    for _ in range(many):
        for _ in range(rnd.choice((2, 3, 3, 4))):
            sort = rnd.random(); top = rnd.choice((1, 1, .72)) * tall; low = rnd.choice((0, 0, .28)) * tall
            if sort < .25: mid = (top + low) / 2; dab(x, x + w, low, mid - w * .6); dab(x, x + w, mid + w * .6, top)
            elif sort < .4: dab(x, x + w, low + w * 2.2, top); dab(x, x + w, low, low + w)
            else: dab(x, x + w, low, top)
            x += w * 2.3
        x += w * 2.6
    return x


def screw(h, p, n, r=.006, mat="steel"):
    p, n = np.asarray(p, float), np.asarray(n, float); h.turned(p, p + n * r, [(0, r), (r * .35, r), (r * .6, r * .8), (r * .6, r * .42), (r * .3, r * .38), (r * .3, 1e-5)], M[mat], 8, .3, .5)


def case(h, x, y, z, w=.34, d=.56, t=.17, seed=1, turn=0, open_=False):
    """A silver case, lying, its handle to -x: two shells with ribs, a dark joint, latches, corners."""
    c, s = math.cos(turn), math.sin(turn)
    def mv(p, n): R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); return p @ R.T + (x, y, z), n @ R.T
    B = lambda a, b, m, r=.006, **k: h.box(a, b, M[m], r, map=mv, k=1.6, **k)
    feet = .008
    for sx in (-1, 1):
        for sz in (-1, 1): B((sx * (w / 2 - .05) - .018, 0, sz * (d / 2 - .06) - .018), (sx * (w / 2 - .05) + .018, feet, sz * (d / 2 - .06) + .018), "rubber", .002)
    half = t * .55; B((-w / 2, feet, -d / 2), (w / 2, feet + half, d / 2), "bright", .012, edge=.5); B((-w / 2 + .004, feet + half, -d / 2 + .004), (w / 2 - .004, feet + half + .007, d / 2 - .004), "rubber", .001)
    for i in range(5):
        zz = -d / 2 + d * (i + .5) / 5
        for sx in (-1,): B((-w / 2 - .003, feet + .02, zz - .028), (-w / 2 + .001, feet + half - .014, zz + .028), "bright", .002)
    lid0 = feet + half + .007
    if not open_:
        B((-w / 2, lid0, -d / 2), (w / 2, feet + t, d / 2), "bright", .012, edge=.5)
        for i in range(4): zz = -d / 2 + d * (i + .5) / 4; B((-w / 2 + .03, feet + t - .001, zz - .05), (w / 2 - .03, feet + t + .004, zz + .05), "bright", .003, no="b")
    else:
        B((-w / 2 + .012, feet + half + .0072, -d / 2 + .012), (w / 2 - .012, feet + half + .009, d / 2 - .012), "foam", .001)
        # (The lid stands up at the back, a little past upright.)
        a = math.radians(102); ca, sa = math.cos(a), math.sin(a); hx, hy = w / 2, lid0
        def lid(p, n): q = p.copy(); dx, dy = p[:, 0] - hx, p[:, 1]; q[:, 0] = hx + dx * ca + dy * sa; q[:, 1] = hy - dx * sa + dy * ca; m = n.copy(); m[:, 0] = n[:, 0] * ca + n[:, 1] * sa; m[:, 1] = -n[:, 0] * sa + n[:, 1] * ca; return mv(q, m)
        h.box((-w / 2, .012, -d / 2), (w / 2, t * .42, d / 2), M["bright"], .010, map=lid, k=1.6); h.box((-w / 2 + .015, .004, -d / 2 + .015), (w / 2 - .015, .0125, d / 2 - .015), M["foam"], .001, map=lid)
    for zz in (-d * .3, d * .3): B((-w / 2 - .010, feet + half - .030, zz - .022), (-w / 2 + .001, feet + half + .034, zz + .022), "pale", .003); B((-w / 2 - .013, feet + half + .004, zz - .014), (-w / 2 - .009, feet + half + .026, zz + .014), "dark", .0015)
    hy = feet + half + .006
    for zz in (-.075, .075): B((-w / 2 - .034, hy - .010, zz - .008), (-w / 2 + .001, hy + .010, zz + .008), "dark", .003)
    B((-w / 2 - .042, hy - .011, -.083), (-w / 2 - .022, hy + .011, .083), "rubber", .007)
    for sx in (-1, 1):
        for sz in (-1, 1): B((sx * (w / 2 - .016) - .02, feet + .002, sz * (d / 2 - .016) - .02), (sx * (w / 2 - .016) + .02, feet + half * .55, sz * (d / 2 - .016) + .02), "dark", .008)


def shell(h, k, sort, rnd):
    """One bay behind the glass."""
    c = Z0 - BAY * (k + .5); a, b = c - BAY / 2, c + BAY / 2; X0, deep = E + .05, 1.42 if sort == "suit" else 1.1; back = E + deep; Q, B = h.quad, lambda p, q, m, r=.004, **kw: h.box(p, q, M[m], r, **kw)
    # The wall between two bays, its front edge of steel.
    B((X0 + .03, LOW, b - .022), (back, HIGH, b - .0005), "white", .002, no="tbes"); B((X0 + .03, LOW, a + .0005), (back, HIGH, a + .022), "white", .002, no="tben")
    B((X0, LOW, a + .0005), (X0 + .03, HIGH, a + .026), "pale", .003, no="tb"); B((X0, LOW, b - .026), (X0 + .03, HIGH, b - .0005), "pale", .003, no="tb")
    a, b = a + .022, b - .022
    Q((X0, LOW, a), (X0, LOW, b), (back, LOW, b), (back, LOW, a), M["white"], out=(0, 1, 0)); Q((X0, HIGH, a), (back, HIGH, a), (back, HIGH, b), (X0, HIGH, b), M["white"], out=(0, -1, 0))
    # The long lamp, in a channel of its own.
    for x in (.14, .33): B((E + x, HIGH - .035, a), (E + x + .012, HIGH, b), "pale", .002, no="tns")
    Q((E + .152, HIGH - .006, a + .01), (E + .33, HIGH - .006, a + .01), (E + .33, HIGH - .006, b - .01), (E + .152, HIGH - .006, b - .01), M["lamp"], .3, out=(0, -1, 0))
    if sort == "suit":
        # The back of it: upright panels with dark joints, a rack of cables, two columns of light.
        Q((back, LOW, a), (back, LOW, b), (back, HIGH, b), (back, HIGH, a), M["grey"], .4, out=(-1, 0, 0)); w = (b - a) / 5
        for i in range(5): B((back - .035, LOW + .02, a + w * i + .005), (back - .004, HIGH - .03, a + w * (i + 1) - .005), "white", .005, no="e")
        for s in (a + w + .001, b - w - .001): B((back - .062, LOW + .25, s - .034), (back - .036, HIGH - .25, s + .034), "pale", .004, no="e"); Q((back - .0635, LOW + .28, s - .016), (back - .0635, LOW + .28, s + .016), (back - .0635, HIGH - .28, s + .016), (back - .0635, HIGH - .28, s - .016), M["lamp"], .3, out=(-1, 0, 0))
        # Where the body stands: two plates, a ring of light between them, and the arm that holds it from behind.
        px = E + .64; h.turned((px, LOW, c), (px, LOW + .25, c), [(0, .58), (.05, .58), (.06, .57), (.06, .53)], M["dark"], 48); h.turned((px, LOW, c), (px, LOW + .25, c), [(.058, .535), (.088, .535)], M["lamp"], 48, .5); h.turned((px, LOW, c), (px, LOW + .25, c), [(.088, .53), (.088, .555), (.096, .563), (.168, .563), (.176, .555), (.176, .49), (.171, .485), (.171, 1e-5)], M["pale"], 48)
        for i in range(12): g = i / 12 * math.tau; screw(h, (px + math.cos(g) * .522, LOW + .176, c + math.sin(g) * .522), (0, 1, 0), .009)
        B((back - .16, LOW + .40, c - .07), (back - .036, LOW + 2.5, c + .07), "dark", .008); 
        for y in (LOW + 1.18, LOW + 1.62): B((px + .20, y - .03, c - .035), (back - .15, y + .03, c + .035), "steel", .006); h.rod((px + .28, y, c - .06), (px + .28, y, c + .06), .038, M["dark"], 16, .004)
        for i, dz in enumerate((-.30, -.24, .24, .31)): h.rope([(back - .05, HIGH - .6 - .1 * i, c + dz * 1.5), (back - .09, LOW + 2.45, c + dz * 1.4), (back - .2, LOW + 2.1 - .07 * i, c + dz * .9), (px + .32, LOW + 1.5 - .08 * i, c + dz * .35), (px + .17, LOW + 1.42 - .05 * i, c + dz * .2)], .011 + .003 * (i % 2), M["rubber"])
        # A panel that says how it does, beside it.
        B((X0 + .30, LOW + .95, a + .001), (X0 + .56, LOW + 1.50, a + .03), "dark", .005, no="n"); Q((X0 + .32, LOW + 1.12, a + .0315), (X0 + .54, LOW + 1.12, a + .0315), (X0 + .54, LOW + 1.47, a + .0315), (X0 + .32, LOW + 1.47, a + .0315), M["black"], out=(0, 0, 1))
        for i in range(6): script(h, (X0 + .335, LOW + 1.43 - i * .05, a + .032), (1, 0, 0), (0, 1, 0), (0, 0, 1), k * 31 + i, .026, "chalk", 2 + i % 2)
        for i in range(4): B((X0 + .335 + i * .05, LOW + .99, a + .03), (X0 + .37 + i * .05, LOW + 1.04, a + .038), "rubber", .003)
        # Spare hands and plates on a narrow shelf.
        B((X0 + .25, LOW + 1.9, b - .24), (X0 + 1.1, LOW + 1.92, b - .001), "pale", .003); 
        for i in range(4): x = X0 + .34 + i * .2; B((x, LOW + 1.921, b - .19), (x + .13, LOW + 2.0 + .03 * (i % 2), b - .05), "dark" if i % 3 else "bright", .012); B((x + .03, LOW + 2.0 + .03 * (i % 2), b - .15), (x + .10, LOW + 2.035 + .03 * (i % 2), b - .09), "rubber", .006)
        for i in range(2): h.rod((X0 + .3 + .75 * i, LOW + 1.90, b - .2), (X0 + .3 + .75 * i, LOW + 1.72, b - .01), .008, M["steel"])
        return
    front, rest = E + .42, back
    Q((front, LOW, a), (front, LOW, b), (front, ROWS[0][0], b), (front, ROWS[0][0], a), M["white"], out=(-1, 0, 0))
    cells = [(a, c - .012), (c + .012, b)]
    if sort == "parts": cells = [(a, c - .012), (c + .012, b)]
    for r, (y0, y1) in enumerate(ROWS):
        # A shelf board, its edge of steel with a slot of light under it.
        B((front + .008, y0 - .02, a), (rest, y0, b), "white", .002, no="ensb"); B((front - .012, y0 - .042, a), (front + .010, y0 + .010, b), "pale", .003, no="ns")
        if r: Q((front + .012, y0 - .0215, a + .01), (front + .075, y0 - .0215, a + .01), (front + .075, y0 - .0215, b - .01), (front + .012, y0 - .0215, b - .01), M["lamp"], .3, out=(0, -1, 0)); B((front + .078, y0 - .034, a), (front + .084, y0 - .02, b), "pale", .001, no="tns")
        if r == 2: B((front - .012, y1, a), (front + .010, HIGH, b), "pale", .003, no="tns"); Q((front + .012, y1 + .001, a), (front + .075, y1 + .001, a), (front + .075, y1 + .001, b), (front + .012, y1 + .001, b), M["lamp"], .3, out=(0, -1, 0)); Q((front + .01, y1 + .002, a), (rest, y1 + .002, a), (rest, y1 + .002, b), (front + .01, y1 + .002, b), M["white"], out=(0, -1, 0))
        for side, (za, zb) in enumerate(cells):
            if side == 0: B((front - .010, y0 + .010, c - .012), (rest, y1 - .02, c + .012), "white", .003, no="tbe", tops={"w": M["pale"]})
            Q((rest, y0, za), (rest, y0, zb), (rest, y1 - .02, zb), (rest, y1 - .02, za), M["white"], out=(-1, 0, 0))
            if sort == "rifles": rack(h, k, r, side, za, zb, y0, y1, front, rest, rnd)
            else: parts(h, r, side, za, zb, y0, y1, front, rest, rnd)


RACKED = []  # (Where a rifle stands: which, x, y, z.)
GONE = {(3, 1, 0, 1), (4, 0, 1, 2), (2, 2, 0, 0), (4, 2, 1, 0)}


def rack(h, k, r, side, za, zb, y0, y1, front, rest, rnd):
    B = lambda p, q, m, e=.004, **kw: h.box(p, q, M[m], e, **kw); x = rest - .20; kind = "slab" if (k + r) % 2 else "lintel"
    # Grooves across the back, for hanging things on.
    for i in range(5): y = y0 + .14 + i * .215; h.quad((rest - .0012, y, za + .03), (rest - .0012, y, zb - .03), (rest - .0012, y + .014, zb - .03), (rest - .0012, y + .014, za + .03), M["void"], .3, out=(-1, 0, 0)); B((rest - .005, y + .014, za + .03), (rest - .001, y + .018, zb - .03), "pale", .001, no="e")
    # The tray they stand in, and the bar with its clamps.
    B((x - .075, y0 + .001, za + .035), (x + .075, y0 + .05, zb - .035), "dark", .005); B((x - .055, y0 + .046, za + .05), (x + .055, y0 + .054, zb - .05), "rubber", .002)
    B((x + .072, y0 + .70, za + .008), (x + .100, y0 + .745, zb - .008), "steel", .004, no="ns"); w = (zb - za - .07) / 3
    for s in (za + .05, zb - .05): B((x + .100, y0 + .69, s - .03), (rest - .001, y0 + .755, s + .03), "dark", .004, no="e")
    for i in range(3):
        z = za + .035 + w * (i + .5); gone = (k, r, side, i) in GONE
        for s in (-1, 1): B((x - .034, y0 + .705, z + s * .034 - .008), (x + .074, y0 + .74, z + s * .034 + .008), "dark", .003); B((x - .030, y0 + .707, z + s * .0235 - .0035), (x + .030, y0 + .738, z + s * .0235 + .0035), "rubber", .002)
        B((x - .088, y0 + .012, z - .06), (x - .0755, y0 + .040, z + .06), "pale", .002); script(h, (x - .0885, y0 + .019, z - .050), (0, 0, 1), (0, 1, 0), (-1, 0, 0), k * 100 + r * 10 + side * 3 + i, .014, "ink", 2)
        h.quad((x - .0892, y0 + .0235, z + .046), (x - .0892, y0 + .0235, z + .054), (x - .0892, y0 + .0315, z + .054), (x - .0892, y0 + .0315, z + .046), M["void" if gone else "dot"], .3, out=(-1, 0, 0))
        if not gone: RACKED.append((kind, x, y0 + .054 + (.172 if kind == "slab" else .184) * RIFLE, z))


def parts(h, r, side, za, zb, y0, y1, front, rest, rnd):
    B = lambda p, q, m, e=.004, **kw: h.box(p, q, M[m], e, **kw)
    if r == 0:
        # Drawers; one stands open.
        cols, rows = 3, 5; w, t = (zb - za) / cols, (y1 - y0 - .03) / rows
        for i in range(cols):
            for j in range(rows):
                out = .24 if (side, i, j) == (1, 1, 3) else .05 if (side, i, j) == (0, 2, 1) else 0; z = za + w * i; y = y0 + .004 + t * j; x = front + .05 - out
                B((x, y + .003, z + .003), (x + .018, y + t - .003, z + w - .003), "pale", .003, no="" if out else "e"); B((x - .018, y + t * .62, z + w * .25), (x - .012, y + t * .62 + .012, z + w * .75), "steel", .002)
                for s in (.27, .73): B((x - .013, y + t * .62 + .001, z + w * s - .006), (x + .001, y + t * .62 + .011, z + w * s + .006), "steel", .002)
                script(h, (x - .0003, y + t * .25, z + w * .28), (0, 0, 1), (0, 1, 0), (-1, 0, 0), i * 7 + j * 3 + side * 50, .020, "ink", 2)
                if out > .1:
                    B((x + .018, y + .004, z + .008), (front + .3, y + .010, z + w - .008), "pale", .002)
                    for s in (z + .008, z + w - .014): B((x + .018, y + .010, s), (front + .3, y + t * .7, s + .006), "pale", .002)
                    for n in range(4): h.rod((x + .05 + n * .052, y + .010, z + .09), (x + .05 + n * .052, y + .15, z + .09), .019, M["gun" if n % 2 else "bright"], 14, .004); h.rod((x + .05 + n * .052, y + .010, z + .2), (x + .05 + n * .052, y + .13, z + .2), .019, M["bright" if n % 3 else "rubber"], 14, .004)
        h.quad((front + .066, y0, za), (front + .066, y0, zb), (front + .066, y1 - .02, zb), (front + .066, y1 - .02, za), M["void"], .2, out=(-1, 0, 0))
    elif r == 1:
        if side == 0:
            for n in range(5): B((front + .07, y0 + .001, za + .05 + n * .215), (front + .33, y0 + .26, za + .22 + n * .215), "gun" if n % 2 else "dark", .014); B((front + .062, y0 + .10, za + .10 + n * .215), (front + .0705, y0 + .17, za + .17 + n * .215), "pale", .003); script(h, (front + .0615, y0 + .115, za + .108 + n * .215), (0, 0, 1), (0, 1, 0), (-1, 0, 0), n + 400, .03, "ink", 1); h.rope([(front + .10, y0 + .258, za + .10 + n * .215), (front + .13, y0 + .31, za + .11 + n * .215), (front + .24, y0 + .31, za + .11 + n * .215), (front + .28, y0 + .258, za + .10 + n * .215)], .006, M["rubber"])
            B((front + .03, y0 + .56, za + .01), (rest, y0 + .58, zb - .001), "pale", .003, no="e")
            for n in range(9): h.rod((front + .12, y0 + .581, za + .09 + n * .115), (front + .12, y0 + .581 + .22 + .06 * (n % 3 == 0), za + .09 + n * .115), .036, M[("bright", "dark", "pale")[n % 3]], 20, .006); h.rod((front + .12, y0 + .80 + .06 * (n % 3 == 0), za + .09 + n * .115), (front + .12, y0 + .83 + .06 * (n % 3 == 0), za + .09 + n * .115), .017, M["rubber"], 12, .003)
        else:
            case(h, front + .30, y0, za + .32, seed=3); case(h, front + .30, y0 + .185, za + .32, seed=4); case(h, front + .28, y0, za + .86, d=.42, seed=5)
            B((front + .03, y0 + .60, za), (rest, y0 + .62, zb - .01), "pale", .003, no="e")
            for n in range(2):
                for j in range(3): B((front + .08, y0 + .621 + j * .13, za + .08 + n * .52), (front + .40, y0 + .742 + j * .13, za + .54 + n * .52), "grey" if (n + j) % 2 else "dark", .010); script(h, (front + .0795, y0 + .655 + j * .13, za + .13 + n * .52), (0, 0, 1), (0, 1, 0), (-1, 0, 0), n * 9 + j + 70, .034, "chalk", 3)
    else:
        for n in range(4):
            z = za + .16 + n * .26; h.turned((front + .22, y0, z), (front + .22, y0 + 1, z), [(0, .07), (.01, .075), (.03, .07), (.05, .03), (.17, .025), (.18, .05), (.19, 1e-5)], M["steel"], 20)
            # (A helmet on each stand: a smooth black shell with a dark pane.)
            H = [(-.012 + .30 * math.sin(t) * .5 + .15, .125 * math.cos(t) ** .6 if t > 0 else .125) for t in np.linspace(0, math.pi / 2 - .02, 9)]; h.turned((front + .22, y0 + .17, z), (front + .22, y0 + 1, z), [(0, .085), (.02, .11), (.06, .122)] + [(d - .03, q) for d, q in H] + [(H[-1][0] - .029, 1e-5)], M["dark"], 28)
            B((front + .090, y0 + .255, z - .078), (front + .20, y0 + .315, z + .078), "black", .03)
        for n in range(3): B((front + .5, y0 + .001, za + .06 + n * .35), (rest - .03, y0 + .62 - .1 * n, za + .34 + n * .35), "grey", .012)


def front(h):
    """What one sees of the wall from the street: the window's posts and its head, the wall under it."""
    B = lambda p, q, m, r=.004, **kw: h.box(p, q, M[m], r, **kw)
    for k in range(BAYS + 1):
        z = Z0 - BAY * k; lo, hi = (z - .03, z + .03)
        B((E - .075, LOW - .01, lo), (E - .004, HIGH + .02, hi), "steel", .006, no="tb"); B((E + .016, LOW, lo + .004), (E + .049, HIGH, hi - .004), "dark", .002, no="tb")
        for s in (-1, 1): B((E - .004, LOW, z + s * .030 - .006), (E + .008, HIGH, z + s * .030 + .006), "rubber", .002, no="tb")
        for y in (LOW + .06, LOW + .11, 2.60, 2.69, HIGH - .11, HIGH - .06): screw(h, (E - .075, y, z), (-1, 0, 0), .008)
        script(h, (E - .0752, 1.56, z - .017), (0, 0, 1), (0, 1, 0), (-1, 0, 0), k + 900, .030, "ink", 1, .3)
    # The sill: a bent plate that sheds water, and the light under it.
    h.drawn([(E - .13, .705), (E + .05, .705), (E + .05, .778), (E - .01, .778), (E - .13, .752)], lambda x, y, l: (x, y, l), Z1, Z0, M["steel"], .006, mats={2: M["steel"]})
    h.quad((E - .112, .7035, Z1 + .02), (E - .068, .7035, Z1 + .02), (E - .068, .7035, Z0 - .02), (E - .112, .7035, Z0 - .02), M["lamp"], .3, out=(0, -1, 0))
    for i in range(BAYS * 2):
        # Under it plates of brushed steel, each held by four screws; every third is a grille.
        a, b = Z0 - 1.2 * (i + 1) + .004, Z0 - 1.2 * i - .004; B((E - .055, .135, a), (E - .01, .700, b), "steel", .005, no="e", k=1.2)
        for y in (.17, .66):
            for z in (a + .035, b - .035): screw(h, (E - .055, y, z), (-1, 0, 0), .008)
        if i % 3 == 1:
            h.quad((E - .0562, .24, a + .22), (E - .0562, .24, b - .22), (E - .0562, .58, b - .22), (E - .0562, .58, a + .22), M["void"], .3, out=(-1, 0, 0))
            for j in range(11): y = .25 + j * .030; h.drawn([(E - .074, y - .006), (E - .056, y + .012), (E - .056, y + .016), (E - .076, y - .004)], lambda x, y, l: (x, y, l), a + .22, b - .22, M["steel"], .001, 1, k=.7)
            for z in (a + .215, b - .215): B((E - .079, .235, z - .008), (E - .055, .585, z + .008), "steel", .003, no="e")
            for y in (.232, .588): B((E - .079, y - .008, a + .207), (E - .055, y + .008, b - .207), "steel", .003, no="e")
        elif i % 4 == 0: script(h, (E - .0555, .30, a + .10), (0, 0, 1), (0, 1, 0), (-1, 0, 0), i + 40, .050, "ink", 4)
    B((E - .030, 0, Z1), (E, .135, Z0), "dark", .003, no="eb"); B((E - .050, .0, Z1), (E - .030, .03, Z0), "rubber", .004, no="eb")
    # The head over the glass: a beam with a line of light, bay numbers, little vents, and what hangs on it.
    B((E - .10, HIGH + .02, Z1), (E + .05, 5.10, Z0), "steel", .006, no="etns"); B((E - .125, HIGH + .02, Z1), (E - .10, HIGH + .075, Z0), "dark", .004, no="ens"); B((E - .125, 5.02, Z1), (E - .10, 5.10, Z0), "dark", .004, no="ets")
    h.quad((E - .1262, HIGH + .034, Z1), (E - .1262, HIGH + .034, Z0), (E - .1262, HIGH + .060, Z0), (E - .1262, HIGH + .060, Z1), M["lamp"], .3, out=(-1, 0, 0))
    for k in range(BAYS):
        c = Z0 - BAY * (k + .5); B((E - .112, 4.74, c - .27), (E - .10, 4.97, c + .27), "dark", .004, no="e"); script(h, (E - .1122, 4.79, c - .20), (0, 0, 1), (0, 1, 0), (-1, 0, 0), k * 3 + 11, .125, "lamp", 2, 1)
        for s in (-1, 1):
            for j in range(6): z = c + s * (.55 + j * .045); h.quad((E - .1012, 4.79, z - .010), (E - .1012, 4.79, z + .010), (E - .1012, 4.93, z + .010), (E - .1012, 4.93, z - .010), M["void"], .3, out=(-1, 0, 0))
            screw(h, (E - .10, 4.80, c + s * 1.12), (-1, 0, 0), .009); screw(h, (E - .10, 4.94, c + s * 1.12), (-1, 0, 0), .009)
        # (Where two plates of it meet.)
        h.quad((E - .1020, 4.68, c - 1.2), (E - .1020, 4.68, c - 1.194), (E - .1020, 5.02, c - 1.194), (E - .1020, 5.02, c - 1.2), M["void"], .3, out=(-1, 0, 0))


def brow(h, z0=-18.0, z1=6.0):
    """The roof edge that leans out over the window: its plates, the light in its underside, pipes, a gutter, an eye, a hanging sign."""
    B = lambda p, q, m, r=.004, **kw: h.box(p, q, M[m], r, **kw); at = lambda x, y, l: (E + x, y, l)
    many = round((z1 - z0) / 2.4)
    for i in range(many):
        a, b = z0 + 2.4 * i + .004, z0 + 2.4 * (i + 1) - .004
        # (Front: two plates one over the other, set apart by a groove that holds the light.)
        h.drawn([(-1.50, 5.16), (-1.44, 5.16), (-1.44, 6.33), (-1.62, 6.33), (-1.62, 5.31)], at, a, b, M["dark"], .012, skip=(1, 2)); h.drawn([(-1.62, 6.47), (-1.44, 6.47), (-.84, 7.50), (-.90, 7.60), (-1.62, 6.55)], at, a, b, M["dark"], .012, skip=(1,))
        for z in (a + .08, b - .08, (a + b) / 2):
            for y in (5.40, 6.24): screw(h, (E - 1.62, y, z), (-1, 0, 0), .013, "dark")
        for j in range(3): h.drawn([(-1.637, 5.62 + j * .16), (-1.619, 5.62 + j * .16), (-1.619, 5.68 + j * .16), (-1.637, 5.68 + j * .16)], at, a + .16, b - .16, M["dark"], .006, skip=(1,))
    B((E - 1.45, 6.3275, z0), (E - 1.44, 6.4675, z1), "void", 0, no="ensb"); B((E - 1.60, 6.34, z0), (E - 1.44, 6.352, z1), "pale", .002, no="ens"); h.quad((E - 1.50, 6.405, z0), (E - 1.50, 6.405, z1), (E - 1.50, 6.435, z1), (E - 1.50, 6.435, z0), M["lamp"], .3, out=(-1, 0, 0)); B((E - 1.495, 6.36, z0), (E - 1.445, 6.47, z1), "dark", .003, no="ens")
    h.quad((E - .9, 7.6, z0), (E - .9, 7.6, z1), (E + .6, 7.75, z1), (E + .6, 7.75, z0), M["dark"], .5, out=(0, 1, 0))
    # Underneath: panels in rows, a trough for the long lamp, slots to breathe through, small lamps by the wall.
    for x0, x1, wide in ((-1.435, -.98, 1.2), (-.42, .0, 1.2)):
        n = round((z1 - z0) / wide)
        for i in range(n):
            a = z0 + wide * i + .003; b = a + wide - .006
            if x0 > -1 and b < Z0 + .1 and a > Z1: x_ = -.13
            else: x_ = x1
            B((E + x0, 5.130, a), (E + x_, 5.16, b), "grey", .004, no="t")
            for z in (a + .04, b - .04): screw(h, (E + x0 + .04, 5.130, z), (0, -1, 0), .007); screw(h, (E + x_ - .04, 5.130, z), (0, -1, 0), .007)
            if x0 < -1 and i % 2: 
                for j in range(8): zz = a + .30 + j * .08; h.quad((E + x0 + .10, 5.1288, zz), (E + x1 - .10, 5.1288, zz), (E + x1 - .10, 5.1288, zz + .022), (E + x0 + .10, 5.1288, zz + .022), M["void"], .3, out=(0, -1, 0))
            elif x0 > -1: m = (a + b) / 2; h.turned((E - .26, 5.1305, m), (E - .26, 5.0, m), [(0, .055), (.006, .052), (.010, .046), (.004, .040)], M["pale"], 20); h.turned((E - .26, 5.1305, m), (E - .26, 5.0, m), [(.003, .040), (.0035, 1e-5)], M["lamp"], 16, .4)
    for x in (-.98, -.43): B((E + x, 5.115, z0), (E + x + .012, 5.25, z1), "steel", .003, no="tns")
    for x in (-.968, -.43): h.quad((E + x, 5.16, z0), (E + x, 5.16, z1), (E + x + (.18 if x < -.9 else -.18), 5.245, z1), (E + x + (.18 if x < -.9 else -.18), 5.245, z0), M["white"], .5, out=(.3 if x < -.9 else -.3, -1, 0))
    h.quad((E - .79, 5.244, z0), (E - .61, 5.244, z0), (E - .61, 5.244, z1), (E - .79, 5.244, z1), M["lamp"], .3, out=(0, -1, 0))
    for i in range(many * 2): z = z0 + .6 + 1.2 * i; B((E - .975, 5.135, z - .006), (E - .425, 5.18, z + .006), "steel", .002)
    # Gutter, pipes along the corner, boxes they run through, an eye that watches.
    h.drawn([(-1.66, 5.17), (-1.45, 5.17), (-1.45, 5.10), (-1.645, 5.10)], at, z0, z1, M["steel"], .010, skip=(1,))
    for i, (x, y, r) in enumerate(((-.10, 5.085, .016), (-.145, 5.092, .011), (-.055, 5.09, .010))): pass
    for i, y in enumerate((5.065, 5.030)): h.rod((E - .145, y, Z1 + .05), (E - .145, y, Z0 + 3.0), .011 + .004 * i, M["dark" if i else "steel"], 10, caps=False)
    for i in range(16): z = Z1 + .5 + i * 1.2; B((E - .165, 5.008, z - .012), (E - .124, 5.082, z + .012), "pale", .003)
    for z in (-6.35, -13.9, -1.2): B((E - .21, 4.985, z - .09), (E - .124, 5.10, z + .09), "dark", .008); [screw(h, (E - .21, 5.0 + .085 * s, z + .07 * t), (-1, 0, 0), .005) for s in (0, 1) for t in (-1, 1)]
    for z in (-5.2, -15.2):
        h.turned((E - 1.22, 5.13, z), (E - 1.22, 4.8, z), [(0, .06), (.012, .06), (.018, .05), (.018, .018), (.09, .018)], M["pale"], 20); h.turned((E - 1.22, 5.045, z), (E - 1.22, 4.8, z), [(0, .03), (.004, .07), (.03, .075), (.042, .070), (.042, .062)], M["dark"], 24); h.turned((E - 1.22, 5.003, z), (E - 1.22, 4.8, z), [(0, .062), (.02, .058), (.04, .044), (.054, .022), (.058, 1e-5)], M["black"], 24)
    # The sign across the way of those who walk, seen from both ends of the street.
    z = -6.25; B((E - 1.36, 4.06, z - .035), (E - .40, 4.66, z + .035), "dark", .008)
    for x in (-1.2, -.56): h.rod((E + x, 4.655, z), (E + x, 5.135, z), .010, M["steel"]); B((E + x - .05, 5.118, z - .04), (E + x + .05, 5.131, z + .04), "pale", .003)
    for s in (-1, 1):
        u = (s, 0, 0); o = E - .88 - s * .40; zz = z + s * .035; w = script(h, (o, 4.33, zz), u, (0, 1, 0), (0, 0, s), 5, .21, "lamp", 3, 1); script(h, (o, 4.20, zz), u, (0, 1, 0), (0, 0, s), 9, .06, "chalk", 7)
        a_ = np.array((o + s * .02, 4.115, zz + s * .0012)); h.quad(a_, a_ + (s * .78, 0, 0), a_ + (s * .78, .012, 0), a_ + (0, .012, 0), M["lamp"], .3, out=(0, 0, s))


def counter(h):
    B = lambda p, q, m, r=.004, **kw: h.box(p, q, M[m], r, **kw); z0, z1, x0, x1 = -13.4, -7.4, 3.55, 4.40; at = lambda x, y, l: (x, y, l)
    # The top: one thick plate, its edge drawn down; a strip let into it that is worn bright.
    h.drawn([(x0, .985), (x0 + .055, .985), (x0 + .055, 1.012), (x1, 1.012), (x1, 1.06), (x0, 1.06)], at, z0, z1, M["steel"], .010, k=1.6, edge=1)
    # Light under the edge, the body behind it: plates with open joints, held on a dark frame.
    h.quad((x0 + .060, .984, z0 + .05), (x0 + .060, .984, z1 - .05), (x0 + .095, .984, z1 - .05), (x0 + .095, .984, z0 + .05), M["pale"], .3, out=(0, -1, 0)); h.quad((x0 + .0562, .990, z0 + .05), (x0 + .0562, .990, z1 - .05), (x0 + .0562, 1.008, z1 - .05), (x0 + .0562, 1.008, z0 + .05), M["lamp"], .3, out=(1, 0, 0))
    h.quad((x0 + .0995, .955, z0 + .07), (x0 + .0995, .955, z1 - .07), (x0 + .0995, .985, z1 - .07), (x0 + .0995, .985, z0 + .07), M["lamp"], .3, out=(-1, 0, 0))
    B((x0 + .125, .09, z0 + .05), (x1 - .05, 1.011, z1 - .05), "dark", .004, no="tb")
    for i in range(6):
        a, b = z0 + .06 + i * .98, z0 + .06 + (i + 1) * .98 - .008
        B((x0 + .10, .125, a), (x0 + .126, .945, b), "steel", .006, no="e", k=1.4)
        for y in (.165, .905):
            for z in (a + .04, b - .04): screw(h, (x0 + .10, y, z), (-1, 0, 0), .009)
        if i == 4: script(h, (x0 + .0995, .50, a + .13), (0, 0, 1), (0, 1, 0), (-1, 0, 0), 77, .17, "void", 3, .6); script(h, (x0 + .0995, .40, a + .13), (0, 0, 1), (0, 1, 0), (-1, 0, 0), 78, .05, "void", 6, .5)
        if i in (1, 3):
            # A small door with a lock, and slots for the warmth.
            B((x0 + .092, .22, a + .17), (x0 + .101, .70, b - .17), "steel", .004, no="e", k=1.4); h.turned((x0 + .092, .46, b - .23), (x0, .46, b - .23), [(0, .022), (.006, .022), (.008, .019), (.008, .011), (.002, .010), (.002, 1e-5)], M["pale"], 18)
            for j in range(7): z = a + .26 + j * .055; h.quad((x0 + .0908, .27, z), (x0 + .0908, .27, z + .018), (x0 + .0908, .36, z + .018), (x0 + .0908, .36, z), M["void"], .3, out=(-1, 0, 0))
    for z, s in ((z0 + .035, -1), (z1 - .035, 1)):
        B((x0 + .12, .125, min(z, z + s * .025)), (x1 - .06, .985, max(z, z + s * .025)), "steel", .006, no="s" if s < 0 else "n", k=1.4); B((x0 + .32, .30, min(z + s * .024, z + s * .030)), (x1 - .24, .80, max(z + s * .024, z + s * .030)), "dark", .003, no="s" if s < 0 else "n"); script(h, (x0 + .37 if s > 0 else x1 - .29, .60, z + s * .030), (s, 0, 0), (0, 1, 0), (0, 0, s), 21, .09, "chalk", 1); script(h, (x0 + .37 if s > 0 else x1 - .29, .50, z + s * .030), (s, 0, 0), (0, 1, 0), (0, 0, s), 22, .035, "chalk", 2)
        for y in (.17, .94):
            for x in (x0 + .16, x1 - .10): screw(h, (x, y, z + s * .025), (0, 0, s), .009)
    B((x0 + .16, 0, z0 + .09), (x1 - .09, .09, z1 - .09), "dark", .003, no="tb"); B((x0 + .145, .0, z0 + .08), (x0 + .16, .03, z1 - .08), "rubber", .003, no="eb")
    # A rail for a foot, worn bright.
    for z in np.linspace(z0 + .5, z1 - .5, 5): B((x0 + .03, .125, z - .02), (x0 + .125, .165, z + .02), "dark", .005, no="e")
    h.rod((x0 + .045, .145, z0 + .25), (x0 + .045, .145, z1 - .25), .021, M["bright"], 16, .004, 1.5)
    # Behind it, where the Keeper stands: boards and boxes.
    for y in (.38, .68): B((x1 - .052, y, z0 + .08), (x1 - .012, y + .02, z1 - .08), "pale", .003)
    return x0, x1, 1.06


LYING = []  # (Rifles that lie: which, where, how turned.)


def things(h):
    """What is on the counter and about it, left as it was being used."""
    B = lambda p, q, m, r=.004, **kw: h.box(p, q, M[m], r, **kw); T = 1.06
    case(h, 3.98, T, -8.02, turn=.03, seed=7); case(h, 3.985, T + .186, -8.03, turn=-.05, seed=8); case(h, 4.0, T, -8.68, turn=.06, seed=9)
    case(h, 3.84, 1.285, -11.9, turn=math.pi / 2, seed=12)  # (Just being handed over.)
    # An open case with its foam.
    case(h, 3.98, T, -13.0, turn=-.03, seed=10, open_=True); B((3.90, T + .112, -13.19), (3.945, T + .135, -12.97), "gun", .006); B((3.99, T + .112, -13.17), (4.05, T + .130, -13.05), "bright", .004); 
    for i in range(4): h.rod((4.0 + .035 * i, T + .111, -12.92), (4.0 + .035 * i, T + .15, -12.92), .011, M["bright" if i % 2 else "gun"], 12, .002)
    # A mat, a rifle taken apart on it, tools in a row, a cloth.
    B((3.66, T, -10.72), (4.20, T + .006, -9.42), "rubber", .003); LYING.append(("lintel", (3.93, T + .037, -10.12)))
    for i, (L, r, m) in enumerate(((.19, .007, "rubber"), (.17, .006, "rubber"), (.21, .008, "bright"), (.15, .005, "rubber"))):
        z = -9.66 + i * .045; h.rod((3.72, T + .006 + r + .003, z), (3.72 + L * .55, T + .006 + r + .003, z), r + .003, M[m], 10, .003); h.rod((3.72 + L * .55, T + .009 + r, z), (3.72 + L, T + .009 + r, z), r * .42, M["bright"], 8, .001)
    for i in range(5): h.rod((4.02 + .038 * i, T + .006, -9.53), (4.02 + .038 * i, T + .014 + .004 * (i % 3), -9.53), .009 + .002 * (i % 2), M["bright"], 12, .002)
    B((3.99, T + .006, -9.66), (4.16, T + .016, -9.60), "pale", .003)
    # (The cloth: a square with soft folds.)
    n = 22; rnd = random.Random(4); wave = lambda u, v: .010 + .008 * math.sin(u * 7 + v * 3) * math.sin(v * 5 + 1) + .010 * max(0, math.sin(u * 4.1 - v * 6.3)) ** 2; g = [[(4.02 + .30 * (u / n - .5) * math.cos(.5) - .24 * (v / n - .5) * math.sin(.5) + .01 * math.sin(v * .9), T + .001 + wave(u / n * 2, v / n * 2), -11.16 + .30 * (u / n - .5) * math.sin(.5) + .24 * (v / n - .5) * math.cos(.5) + .01 * math.sin(u * .7)) for v in range(n + 1)] for u in range(n + 1)]; g = np.array(g); du, dv = np.gradient(g, axis=0), np.gradient(g, axis=1); N = np.cross(dv, du); N /= np.linalg.norm(N, axis=2, keepdims=True); N *= np.sign(N[..., 1:2]); idx = lambda u, v: u * (n + 1) + v; tri = [t for u in range(n) for v in range(n) for t in ((idx(u, v), idx(u, v + 1), idx(u + 1, v + 1)), (idx(u, v), idx(u + 1, v + 1), idx(u + 1, v)))]
    f = np.cross(g[0, 1] - g[0, 0], g[1, 1] - g[0, 0]); tri = tri if f[1] > 0 else [t[::-1] for t in tri]; h.put(g.reshape(-1, 3), N.reshape(-1, 3), M["cloth"], 0, h.chart(.3, .24, 1.5), [(u / n, v / n) for u in range(n + 1) for v in range(n + 1)], tri)
    # The plate that reads: black glass with a ring of light, and the hand reader beside it on its curled cord.
    B((3.68, T, -9.16), (4.02, T + .016, -8.98 + .12), "dark", .005); h.quad((3.70, T + .0172, -9.14), (4.0, T + .0172, -9.14), (4.0, T + .0172, -8.88), (3.70, T + .0172, -8.88), M["black"], out=(0, 1, 0)); h.turned((3.85, T + .0176, -9.01), (3.85, T + 1, -9.01), [(0, .088), (.0002, .080)], M["lamp"], 40, .3, 0); script(h, (3.74, T + .0174, -8.895), (1, 0, 0), (0, 0, -1), (0, 1, 0), 61, .014, "chalk", 3)
    B((4.16, T, -9.16), (4.25, T + .03, -9.05), "dark", .006); B((4.175, T + .03, -9.13), (4.235, T + .20, -9.08), "dark", .012); B((4.13, T + .17, -9.135), (4.245, T + .235, -9.075), "gun", .012); h.quad((4.1288, T + .183, -9.125), (4.1288, T + .183, -9.085), (4.1288, T + .222, -9.085), (4.1288, T + .222, -9.125), M["dot"], .4, out=(-1, 0, 0))
    h.rope([(4.24 + .016 * math.cos(t * 1.9) + .01 * t * 0, T + .030 + .002 * t + .016 * math.sin(t * 1.9), -9.02 + t * .0085) for t in range(40)], .0028, M["rubber"], 6, 3)
    # A screen for the Keeper, its back to the street: a dark slab on a bent foot.
    a = math.radians(17); R = lambda p, n: ((np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]]) @ (p).T).T + (4.14, T + .16, -12.42), (np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]]) @ n.T).T)
    h.box((-.012, 0, -.20), (.012, .28, .20), M["dark"], .005, map=R, k=1.4)
    for i in range(9): h.box((-.0145, .05 + i * .012, -.08), (-.011, .055 + i * .012, .08), M["rubber"], .001, map=R, no="e")
    B((4.02, T, -12.52), (4.26, T + .012, -12.32), "pale", .004); h.drawn([(4.12, T + .012), (4.16, T + .012), (4.185, T + .20), (4.16, T + .20)], lambda x, y, l: (x, y, l), -12.45, -12.39, M["pale"], .006); h.rope([(4.16, T + .17, -12.38), (4.24, T + .06, -12.33), (4.30, T + .012, -12.30), (4.38, T + .008, -12.28), (4.415, .99, -12.27), (4.41, .8, -12.27)], .006, M["rubber"])
    # A lamp on an arm over the mat.
    b_ = (4.31, T, -10.62); h.turned(b_, (4.31, T + 1, -10.62), [(0, .062), (.014, .062), (.020, .056), (.020, .020), (.045, .018), (.045, 1e-5)], M["dark"], 24); elbow, head = (4.36, T + .44, -10.72), (4.02, T + .60, -10.24)
    for s in (-.014, .014): h.rod((4.31, T + .04, -10.62 + s), (elbow[0], elbow[1], elbow[2] + s), .006, M["steel"], 10); h.rod((elbow[0], elbow[1], elbow[2] + s), (head[0], head[1], head[2] + s), .006, M["steel"], 10)
    h.rod((elbow[0], elbow[1], elbow[2] - .026), (elbow[0], elbow[1], elbow[2] + .026), .020, M["dark"], 16, .004); h.rod((head[0], head[1], head[2] - .026), (head[0], head[1], head[2] + .026), .016, M["dark"], 16, .004); B((head[0] - .20, head[1] - .035, head[2] - .035), (head[0] + .03, head[1] - .012, head[2] + .035), "dark", .008); h.quad((head[0] - .185, head[1] - .0370, head[2] - .020), (head[0] + .0, head[1] - .0370, head[2] - .020), (head[0] + .0, head[1] - .0370, head[2] + .020), (head[0] - .185, head[1] - .0370, head[2] + .020), M["lamp"], .5, out=(0, -1, 0))
    # Tokens of steel in a tray, for those who wait.
    B((3.62, T, -11.50), (3.80, T + .012, -11.28), "dark", .004)
    for i in range(3):
        for j in range(4 - i): h.rod((3.665 + i * .045, T + .012 + j * .0052, -11.445 + .055 * (i % 2)), (3.665 + i * .045, T + .0166 + j * .0052, -11.445 + .055 * (i % 2)), .019, M["bright"], 20, .0012)
    # On the ground: long crates by the wall, one on the other, a coil of cable, a grille to drain the water, and the plates where one waits.
    for x, y, z, w, d, t in ((5.12, .0, -15.35, .52, 1.5, .34), (5.14, .345, -15.42, .48, 1.36, .30), (5.10, 0, -17.0, .50, 1.1, .36)):
        B((x - w / 2, y + .03, z - d / 2), (x + w / 2, y + t, z + d / 2), "gun", .014, k=1.3)
        for s in (-1, 1):
            B((x - w / 2 - .012, y, z + s * (d / 2 - .22) - .04), (x + w / 2 + .012, y + t + .008, z + s * (d / 2 - .22) + .04), "dark", .008); B((x - w / 2 - .026, y + t * .45, z + s * .16 - .03), (x - w / 2 + .001, y + t * .62, z + s * .16 + .03), "steel", .004)
        script(h, (x - w / 2 - .0002, y + t * .5, z - d / 2 + .34), (0, 0, 1), (0, 1, 0), (-1, 0, 0), int(z * 10), .07, "chalk", 1); h.quad((x - w / 2 - .0012, y + t * .28, z - d / 2 + .32), (x - w / 2 - .0012, y + t * .28, z + d / 2 - .32), (x - w / 2 - .0012, y + t * .33, z + d / 2 - .32), (x - w / 2 - .0012, y + t * .33, z - d / 2 + .32), M["chalk"], .3, out=(-1, 0, 0))
    h.rope([(5.1 + .20 * math.cos(t * .5), .363 + .016 * (t // 13) + .001 * t, -17.02 + .20 * math.sin(t * .5)) for t in range(44)] + [(4.98, .36, -16.5), (4.86, .30, -16.43), (4.84, .06, -16.42), (4.9, .013, -16.3), (5.3, .013, -16.2), (5.5, .013, -16.22)], .012, M["rubber"], 8, 2)
    for z in range(0, 42):
        # (The drain: a frame of steel, bars across it, dark beneath.)
        zz = -4.0 - z * .36
        if z % 3 == 0: B((3.08, .0045, zz - 1.08 + .004), (3.10, .012, zz - .004), "steel", .002, no="b"); B((3.30, .0045, zz - 1.08 + .004), (3.32, .012, zz - .004), "steel", .002, no="b"); h.quad((3.10, .0062, zz - 1.08), (3.30, .0062, zz - 1.08), (3.30, .0062, zz), (3.10, .0062, zz), M["void"], .2, out=(0, 1, 0)); B((3.08, .0045, zz - .012), (3.32, .0118, zz + .004), "steel", .002, no="b")
        for j in range(9): B((3.10, .0066, zz - .035 - j * .038), (3.30, .0108, zz - .020 - j * .038), "steel", .0015, no="bew", k=.6)
    for i in range(4): z = -9.0 + i * 1.35; h.turned((2.35, .0045, z), (2.35, 1, z), [(0, .17), (.004, .168), (.005, .162), (.005, 1e-5)], M["steel"], 36, edge=1); script(h, (2.27, .0098, z + .02), (1, 0, 0), (0, 0, -1), (0, 1, 0), 300 + i, .05, "void", 1)


def pier(h):
    """The wall south of the window: cast stone, a door of steel, what is fixed beside it."""
    B = lambda p, q, m, r=.004, **kw: h.box(p, q, M[m], r, **kw); X = E - .25; z0, z1 = Z0 + .001, 6.0; cut = [z0, -.62, .62, 2.3, 4.15, z1]
    B((X, 0, z0), (E + .12, 5.12, z0 + .012), "stone", .004, no="etb")
    for i, (a, b) in enumerate(zip(cut, cut[1:])):
        lows = [0, 1.28, 2.56, 3.84, 5.13] if i != 1 else [3.02, 3.84, 5.13]
        for y0, y1 in zip(lows, lows[1:]):
            B((X, y0 + .004, a + .004), (X + .2, y1 - .004, b - .004), "stone", .012, no="e", k=.8)
            for s in (a + .2, b - .2):
                if b - a > 1: h.turned((X - .0008, (y0 + y1) / 2, s), (X + 1, (y0 + y1) / 2, s), [(0, .024), (.0004, 1e-5)], M["void"], 14, .3, 0)
        d = .03 if i != 1 else .075; h.quad((X + d, 0, a), (X + d, 0, b), (X + d, 5.13, b), (X + d, 5.13, a), M["void"], .1, out=(-1, 0, 0))
    for a, b in ((z0 + .001, -.70), (.70, z1)): B((X - .02, 0, a), (X + .001, .36, b), "steel", .005, no="eb")
    # The door: a frame, two plates with a joint, a grip worn bright, hinges, the small lamp over it.
    for s in (-1, 1): B((X - .03, 0, min(s * .62, s * .70)), (X + .10, 3.02, max(s * .62, s * .70)), "steel", .006, no="b")
    B((X - .03, 2.94, -.6199), (X + .10, 3.02, .6199), "steel", .006, no="ns"); B((X + .04, .01, -.615), (X + .09, 2.935, .615), "dark", .005, no="ebt"); B((X + .030, .12, -.53), (X + .041, 1.02, .53), "dark", .006, no="e"); B((X + .030, 1.14, -.53), (X + .041, 2.80, .53), "dark", .006, no="e"); B((X + .026, .02, -.60), (X + .0405, .11, .60), "bright", .003, no="e")
    for y in (1.02, 1.56): B((X - .03, y, .40), (X + .032, y + .03, .43), "steel", .004)
    h.rod((X - .03, .96, .415), (X - .03, 1.65, .415), .015, M["bright"], 14, .003)
    for y in (.4, 1.5, 2.6): h.rod((X + .03, y, -.612), (X + .03, y + .13, -.612), .014, M["steel"], 12)
    script(h, (X + .0295, 2.25, -.40), (0, 0, 1), (0, 1, 0), (-1, 0, 0), 12, .16, "chalk", 2); script(h, (X + .0295, 2.12, -.40), (0, 0, 1), (0, 1, 0), (-1, 0, 0), 13, .05, "chalk", 5)
    B((X - .10, 3.10, -.42), (X + .001, 3.17, .42), "dark", .006, no="e"); h.quad((X - .085, 3.0975, -.40), (X - .03, 3.0975, -.40), (X - .03, 3.0975, .40), (X - .085, 3.0975, .40), M["lamp"], .3, out=(0, -1, 0))
    # Beside it: where one speaks, a pipe with its clamps, a box with a lid, the water pipe from the gutter.
    B((X - .035, 1.28, .84), (X + .001, 1.66, 1.02), "dark", .007, no="e"); h.quad((X - .0362, 1.50, .865), (X - .0362, 1.50, .995), (X - .0362, 1.64, .995), (X - .0362, 1.64, .865), M["black"], out=(-1, 0, 0)); script(h, (X - .0365, 1.575, .88), (0, 0, 1), (0, 1, 0), (-1, 0, 0), 14, .026, "chalk", 2)
    for i in range(5): h.quad((X - .0355, 1.41 + i * .014, .88), (X - .0355, 1.41 + i * .014, .98), (X - .0355, 1.416 + i * .014, .98), (X - .0355, 1.416 + i * .014, .88), M["void"], .3, out=(-1, 0, 0))
    h.turned((X - .035, 1.34, .93), (X - 1, 1.34, .93), [(0, .020), (.006, .020), (.008, .017), (.008, 1e-5)], M["bright"], 18); h.rope([(X - .018, 1.66, .93), (X - .018, 2.6, .93), (X - .018, 4.2, .93), (X - .018, 5.1, .93)], .011, M["steel"])
    for y in (1.9, 2.7, 3.5, 4.3): B((X - .034, y, .905), (X + .001, y + .022, .955), "pale", .003, no="e")
    z = -1.72; h.rod((X - .07, .30, z), (X - .07, 5.11, z), .05, M["steel"], 20, caps=False); h.rope([(X - .07, .34, z), (X - .07, .22, z), (X - .12, .12, z), (X - .20, .07, z)], .05, M["steel"], 20)
    for y in (.5, 1.9, 3.3, 4.7): h.turned((X - .07, y, z), (X - .07, y + 1, z), [(0, .05), (0, .058), (.03, .058), (.03, .05)], M["pale"], 20); B((X - .03, y, z - .025), (X + .001, y + .03, z + .025), "pale", .003, no="e")
    B((X - .14, 1.02, -1.38), (X + .001, 1.74, -.92), "gun", .010, no="e", k=1.3); B((X - .15, 1.06, -1.34), (X - .139, 1.70, -.96), "gun", .006, no="e", k=1.3); h.turned((X - .15, 1.38, -1.00), (X - 1, 1.38, -1.00), [(0, .016), (.005, .016), (.005, 1e-5)], M["bright"], 14); script(h, (X - .1502, 1.52, -1.30), (0, 0, 1), (0, 1, 0), (-1, 0, 0), 15, .07, "chalk", 1); h.rope([(X - .07, 1.74, -1.15), (X - .06, 2.6, -1.15), (X - .06, 4.4, -1.15), (X - .06, 5.1, -1.15)], .014, M["rubber"])
    # A long bench of steel under a niche: nobody has sat on it for a long time.
    B((X - .50, .40, 2.5), (X + .001, .45, 5.4), "steel", .008, no="e", k=1.3)
    for z in (2.7, 5.2): B((X - .44, 0, z - .02), (X - .02, .40, z + .02), "dark", .005, no="tb")
    B((X - .012, 1.05, 2.62), (X + .001, 2.25, 5.28), "dark", .006, no="e"); 
    for i in range(9): script(h, (X - .0122, 2.06 - i * .105, 2.78), (0, 0, 1), (0, 1, 0), (-1, 0, 0), 500 + i, .055, "chalk", 7 + (i * 5) % 6)


def corner():
    h = Heap(); rnd = random.Random(88)
    for k, sort in enumerate(SORTS): shell(h, k, sort, rnd)
    front(h); brow(h); counter(h); things(h); pier(h); return h
