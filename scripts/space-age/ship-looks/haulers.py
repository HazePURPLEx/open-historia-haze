"""The ships that work for a living, built plate by plate by the same hands as the Cruiser and out of the same parts (cruiser.py): the Freighter with its stacks of containers, the Ark with a garden under glass along its back,
and the Builder with its cranes. Written in lengths of three metres; they are 190, 230 and 155 m long.
python haulers.py <freighter|ark|builder> <out folder> [quick]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, numpy as np
import build as b, cruiser as c
from build import at, twice, works, patch, glow, pane, flat, part_of, clad, slab, block, armoured, loft, turned, hoop, pieces, pipe
from cruiser import DARK, GREY, U, deck, lamp, plates, pod, tier, plan, roof, engine, sec, side
b.MATS.update({"box": ((.60, .62, .64), .5, .1, 0, .10), "box-dark": ((.17, .19, .22), .5, .3, 0, .12), "box-blue": ((.13, .24, .37), .5, .15, 0, .12), "box-orange": ((.70, .33, .12), .5, .1, 0, .10), "leaf": ((.24, .44, .15), .8, 0, .02, .30), "lawn": ((.27, .43, .16), .85, 0, .03, .15), "bark": ((.25, .17, .11), .8, 0, 0, .1), "water": ((.16, .42, .52), .12, 0, .04, 0), "amber": ((.86, .55, .13), .42, .1, 0, .06)})
edge = lambda y, d=0.0: (y, side(y) + .06 - d)
def underneath(make):
    """What `make` lays on its back is laid on its belly."""
    under = lambda y, x: (lambda s: -s[4] + .34 - .1 * (x / s[3]) ** 2 if x <= s[3] else -s[4] + .24 + (-c.DOWN + s[4] - .22) * min(1, (x - s[3]) / max(.2, s[2] - s[3])) ** 1.25)(sec(y)); was, c.shell = c.shell, under
    with at(roll=180):
        m = b.stack.pop(); b.stack.append(m @ np.diag([-1.0, 1, 1, 1])); first = len(b.made); make()
        for i in range(first, len(b.made)): v, n, t, look, part = b.made[i]; b.made[i] = (v, -n, t[:, ::-1], look, part)
        b.stack[-1] = m
    c.shell = was
def lip(y, r=1.0, k=1.0):
    """The tip of a bow at `y`: a dark mouth between two lips of white, with lamps in it."""
    a, z, w, e, d = sec(y); pts = lambda q, h: [(-w * q, y - .4, h), (w * q, y - .4, h), (w * q * .96, y + .7 * k, h), (w * q * .6, y + 1.5 * k, h), (-w * q * .6, y + 1.5 * k, h), (-w * q * .96, y + .7 * k, h)]
    loft([pts(.72, d + .1), pts(.96, d + .55), pts(1, c.DOWN)], "white", soft=20); loft([pts(.86, c.DOWN), pts(.86, c.UP)], "black", (False, False), soft=20); loft([pts(1, c.UP), pts(.94, z - .2), pts(.66, z + .16)], "white", soft=20)
    for s in (-1, 1): glow(flat((s * w * .3 + .34, y + 1.36 * k, c.DOWN + .16), (s * w * .3 - .34, y + 1.36 * k, c.DOWN + .16), (s * w * .3 - .34, y + 1.36 * k, c.UP - .16), (s * w * .3 + .34, y + 1.36 * k, c.UP - .16)), 1, .02)
def house(y, z, k=1.0, floors=1):
    """A bridge: a storey or two of windows under white roofs, and a mast."""
    m = b.stack[-1]; b.stack[-1] = m @ np.array([[k, 0, 0, 0], [0, k, 0, y], [0, 0, k, z], [0, 0, 0, 1]])
    A, B = plan(-3.4, 3.4, 2.5, 2.2, .8), plan(-3.0, 2.8, 2.2, 2.0, .8); h = 1.15 * floors; tier(A, 0, B, h, "white", floors); roof(B, h); D = plan(-2.2, 2.0, 1.75, 1.6, .7)
    for i in range(9):
        a, e = D[i], D[(i + 1) % 9]; P = flat((*np.multiply(a, (.95, .97)), h + .1), (*np.multiply(e, (.95, .97)), h + .1), (*e, h + .85), (*a, h + .85)); patch(P, "black", 0, 0, 0); lu = c.length(P)[0]; n = max(1, round(lu / .55)); [pane(part_of(P, (j + .08) / n, (j + .92) / n, .2, .85), "warm", .03) for j in range(n) if not b.FAR and i < 7]; b.FAR and i < 7 and pane(part_of(P, .05, .95, .3, .7), "warm", .03)
    F = plan(-2.5, 2.3, 1.98, 1.7, .8); roof(F, h + .82, "orange", .06); roof(plan(-2.5, 2.3, 1.95, 1.7, .8), h + .88, "white", .22)
    pipe([(0, -1.5, h + 1), (0, -1.6, h + 3.4)], .05, "steel", 6); block(0, -1.52, h + 2.1, 1.5, .1, .1, "steel", .02); block(0, -1.55, h + 2.7, .9, .1, .1, "steel", .02); [pipe([(s * 1.2, -1.8, h + 1), (s * 1.3, -1.9, h + 2.2)], .035, "steel", 6) for s in (-1, 1)]; b.stack[-1] = m
def truss(x, y0, y1, z, r=.11, w=.9, h=.9, step=1.7):
    """An open girder along y."""
    for sx in (-1, 1):
        for sz in (-1, 1): block(x + sx * w / 2, (y0 + y1) / 2, z + sz * h / 2, r * 2.2, y1 - y0, r * 2.2, "steel", .03)
    if b.FAR: return
    ys = np.arange(y0, y1 + .01, step)
    for a, e in zip(ys, ys[1:]):
        for s in (-1, 1): pipe([(x + s * w / 2, a, z - h / 2), (x + s * w / 2, e, z + h / 2)], r * .7, "burnt", 5); pipe([(x - s * w / 2, a, z + s * h / 2), (x + s * w / 2, e, z + s * h / 2)], r * .7, "burnt", 5)
def container(x0, x1, y0, y1, z0, z1, mat, faces):
    """A steel box with ribbed walls: only the walls one sees are ribbed."""
    X, Y, Z = (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2; block(X, Y, Z, x1 - x0 - .08, y1 - y0 - .1, z1 - z0 - .08, mat, .06)
    if b.FAR: return
    q = lambda *p: p; walls = {"r": flat(q(x1 - .04, y0 + .12, z0 + .1), q(x1 - .04, y1 - .12, z0 + .1), q(x1 - .04, y1 - .12, z1 - .1), q(x1 - .04, y0 + .12, z1 - .1)), "t": flat(q(x1 - .1, y0 + .12, z1 - .04), q(x1 - .1, y1 - .12, z1 - .04), q(x0 + .1, y1 - .12, z1 - .04), q(x0 + .1, y0 + .12, z1 - .04)), "b": flat(q(x0 + .1, y0 + .12, z0 + .04), q(x0 + .1, y1 - .12, z0 + .04), q(x1 - .1, y1 - .12, z0 + .04), q(x1 - .1, y0 + .12, z0 + .04))}
    for f in faces:
        n = 11; named = b.dice.random() < .5 and f == "r"
        for i in range(n):
            if named and i in (7, 8, 9): continue
            patch(part_of(walls[f], (i + .2) / n, (i + .8) / n, .06, .94), mat, .05, .03, 0)
        if named: patch(part_of(walls[f], 7.2 / n, 9.8 / n, .25, .8), "box" if mat != "box" else "box-dark", .05, .02, 0)
    for y in (y0 + .16, y1 - .16):
        for z in (z0 + .14, z1 - .14): block(x1 - .06, y, z, .16, .24, .2, "dark", .02)
def seat_of(y, z, r):
    with at(0, y, z, tilt=90): turned([(r + .25, 0), (r + .25, -.32), (r + .16, -.42), (r - .1, -.42), (r - .16, -.36), (.01, -.36)][::-1], "steel", sides=32)

# ---- the Freighter
def freighter():
    c.UP, c.DOWN = -1.4, -2.5; c.HULL = np.array([(30.6, .8, -.75, 1.35, .8, -3.2), (28.6, 1.5, .1, 2.4, 1.5, -4.0), (25, 2.5, 1.5, 4.0, 2.6, -5.0), (20, 3.0, 2.3, 4.8, 3.2, -5.4), (16, 3.1, 2.5, 5.0, 3.3, -5.5)])[::-1]
    bays = np.linspace(-17.6, 15.6, 6); mats = ("box", "box", "box-dark", "box-dark", "box-blue", "box-blue", "box-orange")
    def bow():
        c.hull((16, 18, 20.2, 22.4, 24.6, 26.8, 28.8, 30.4), 10); plates([(30.3, .06), (30.1, 1.1), edge(28.6), edge(25.4), (25, 2.6), (25.2, .06)], [[(27.8, 0), (27.2, 6)]]); plates([(24.6, .06), (24.4, 2.6), edge(24.8), edge(22.8), (22.4, 3.0), (22.6, .06)], mat="side", fine=False); plates([(22.35, .06), (22.15, 3.0), edge(22.5), edge(22.2), (21.8, 3.0), (22.0, .06)], mat="orange", fine=False)
        plates([(21.5, .06), (21.3, 3.0), edge(21.7), edge(16.2), (16.2, 3.2), (16.2, .06)], [[(22, 3.1), (16, 3.2)], [(18.9, 0), (18.6, 6)]], [[(20.4, 3.7), (20.3, 4.2), (19.4, 4.3), (19.4, 3.7)]], hatches=((17.4, 2.4, .7, .35, 95),))
        underneath(lambda: (plates([(30.3, .06), (30.1, 1.1), edge(28.4), edge(24), (23.4, 3.2), (23.6, .06)], [[(27.2, 0), (26.4, 6)]]), plates([(22.8, .06), (22.6, 3.2), edge(23.2), edge(16.2), (16.2, .06)], [[(23, 3.3), (16, 3.4)], [(19.6, 0), (19, 6)]])))
        pod(17, 21.4, 4.9, 6.5, -3.4, -.9, True); armoured(.1, 4.9, 15.2, 16.1, -5.2, 2.3, GREY, 1.6, "tbra", .06, open_="a")
    def hold():
        armoured(.02, .95, -18, 15.4, -1.0, 1.0, DARK, 2.0, "tb", .05, open_="tb"); truss(0, -18, 15.4, 4.75, w=1.1, h=.7); truss(0, -18, 15.4, -4.75, w=1.1, h=.7)
        for i, y in enumerate(bays):  # white frames, with lamps on their shoulders
            for z in (5.35, -5.35): block(2.7, y, z, 5.6, .75, .5, "white", .1); block(2.7, y, z - math.copysign(.32, z), 5.3, .5, .2, "steel", .04)
            block(5.45, y, 0, .5, .75, 10.2, "white", .1); block(5.74, y, 0, .1, .4, 7.4, "orange", .03); block(5.16, y, 0, .2, .5, 9.8, "steel", .04)
            for z in (4.4, -4.4): loft([[(5.2, y - .3, z + math.copysign(.95, z)), (5.2, y + .3, z + math.copysign(.95, z)), (4.2, y + .3, z + math.copysign(.95, z)), (4.2, y - .3, z + math.copysign(.95, z))], [(5.2, y - .3, z - math.copysign(.05, z)), (5.2, y + .3, z - math.copysign(.05, z)), (5.1, y + .3, z - math.copysign(.05, z)), (5.1, y - .3, z - math.copysign(.05, z))]][::1 if z < 0 else -1], "steel", soft=20)
            for z in (3.2, -3.2): glow(flat((5.72, y - .2, z - .5), (5.72, y + .2, z - .5), (5.72, y + .2, z + .5), (5.72, y - .2, z + .5)), .9, .06, False)
        for a, e in zip(bays, bays[1:]):
            y0, y1 = a + .5, e - .5; full = b.dice.random(20)
            for k in range(5):
                z0 = -4.7 + k * 1.88
                for j, (x0, x1) in enumerate(((1.1, 3.05), (3.1, 5.05))):
                    if j and full[k * 2 + j] < .10: continue
                    container(x0, x1, y0, y1, z0, z0 + 1.84, mats[int(b.dice.integers(len(mats)))], ("r" if j else "") + ("t" if k == 4 else "") + ("b" if k == 0 else "") if j or k in (0, 4) else ("r" if full[k * 2 + 1] < .10 else ""))
    def back():
        armoured(.02, 4.7, -24.6, -18.2, -4.6, 4.4, GREY, 1.7, "rfa", .06, open_="fa")
        slab([(-18.0, .06, 4.95), (-18.0, 3.4, 4.9), (-18.4, 4.9, 4.3), (-22.4, 5.3, 4.1), (-25.2, 4.6, 4.3), (-25.8, 2.4, 4.8), (-25.6, .06, 4.9)], [(-21, 2.4, 5.0)], [[(-20.4, 0), (-20.2, 7)], [(-23, 0), (-22.8, 7)], [(-17, 3.0), (-26, 3.0)]], .5, "white", .05, .06, [[(-21.4, 1.4), (-21.4, 2.3), (-20.6, 2.3), (-20.6, 1.4)]], soft=.02)
        for z0, z1 in ((.6, 3.6), (-3.8, -.8)): pod(-24.2, -18.6, 4.6, 6.2, z0, z1, False, 1)
        with at(3.1, -31.4, 2.35): engine(1.75, 7.2, 10, 3)
        with at(3.1, -31.4, -2.35): engine(1.75, 7.2, 10, 3)
        with at(7.3, -24.8, 0):  # a tank on either side
            turned([(.01, -1.2), (.7, -1.0), (1.05, -.5), (1.15, 0), (1.15, 6), (1.05, 6.5), (.7, 7.0), (.01, 7.2)], "pale", sides=36); [hoop(1.1, 1.26, y, y + .26, "steel", sides=36) for y in (.4, 2.9, 5.4)]; hoop(1.12, 1.2, 1.4, 1.9, "orange", sides=36)
    def middle():
        lip(30.2); house(20, 2.6, 1.0, 2); seat_of(27, .95, .7)
        with at(0, -30.4, 0): engine(1.1, 6.2, 8, 3)
        house(-21.6, 5.1, .8, 1); block(0, -21.4, 0, 1, 6, 9, "black", .02)
    return (bow, hold, back), (middle,), dict(name="hauler-freighter", metres=190, engines=[(3.1, -29.6, 2.35, 1.15), (-3.1, -29.6, 2.35, 1.15), (3.1, -29.6, -2.35, 1.15), (-3.1, -29.6, -2.35, 1.15), (0, -29.4, 0, .72)], lamps=[(6.6, 19, -2.2, "green"), (-6.6, 19, -2.2, "red"), (0, 18.4, 8.4, "red"), (0, -23, 8, "red")], soot=(3.0, 5.4))

# ---- the Ark
def tree(x, y, z, h):
    pipe([(x, y, z), (x, y, z + h * .5)], .07 * h, "bark", 5)
    if b.FAR and b.dice.random() < .5: return
    for _ in range(1 if b.FAR else 3):
        r = h * (.24 + .16 * b.dice.random()); q = np.array([x, y, z + h * (.55 + .3 * b.dice.random())]) + (b.dice.random(3) - .5) * h * .35; n = 5 if b.FAR else 7; loft([[tuple(q + r * np.array([math.sin(a) * math.sin(t), math.cos(a) * math.sin(t), -math.cos(t)]) * (1 + .22 * (b.dice.random() - .5))) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)][::-1] for t in (.35, 1.1, 1.9, 2.7)], "leaf", soft=70)
def ark():
    c.UP, c.DOWN = -1.0, -2.1; c.GREY = ("white", "white", "pale", "white"); c.HULL = np.array([(37.2, .8, -.55, 1.4, .8, -2.9), (34.6, 1.8, .2, 3.0, 1.8, -4.0), (29, 3.0, 1.1, 4.8, 3.1, -5.4), (21, 3.7, 1.6, 5.9, 4.1, -6.4), (6, 4.0, 1.8, 6.4, 4.5, -6.8), (-20, 4.0, 1.8, 6.3, 4.5, -6.7), (-30, 3.6, 1.5, 5.6, 4.0, -6.1)])[::-1]
    y0, y1, wide, high, base = -23.5, 16.5, 3.3, 3.3, 1.95; vault = lambda a, y, q=1.0: (wide * q * math.sin(a), y, base + .3 + high * q * math.cos(a)); ground = lambda x, y: base + .32 + .10 * math.sin(y * .7 + 1.3 * x) * math.cos(x * 1.1)
    def bow():
        c.hull((-30, -26.6, -23.2, -19.8, -16.4, -13, -9.6, -6.2, -2.8, .6, 4, 7.4, 10.8, 14.2, 17.6, 21, 24, 27, 30, 32.6, 35, 37), 17.6, 1.8, 3)
        plates([(36.9, .06), (36.7, 1.1), edge(35), edge(30), edge(26.6), (26.2, 3.2), (26.4, .06)], [[(37, .9), (26, 1.6)], [(33.4, 0), (32.4, 7)], [(30, 0), (29.2, 7)]], hatches=((31.4, 2.2, .7, .35, 95),))
        plates([(25.9, .06), (25.7, 3.2), edge(26.1), edge(24), (23.6, 3.5), (23.8, .06)], mat="side", fine=False); plates([(23.5, .06), (23.3, 3.5), edge(23.7), edge(23.3), (22.9, 3.5), (23.1, .06)], mat="orange", fine=False)
        plates([(22.6, .06), (22.4, 3.6), edge(22.8), edge(17.8), (17.8, 3.8), (17.8, .06)], [[(23, 3.6), (17, 3.8)], [(20, 0), (19.6, 8)]])
        underneath(lambda: (plates([(36.9, .06), (36.7, 1.1), edge(35), edge(29), (28.4, 3.4), (28.6, .06)], [[(33, 0), (32, 7)]]), plates([(27.8, .06), (27.6, 3.4), edge(28.2), edge(18), (18, .06)], [[(28, 3.4), (18, 4.2)], [(24.4, 0), (23.6, 8)], [(21, 0), (20.4, 8)]])))
        for a, e in ((-21, -14), (-12.4, -5.4), (-3.8, 3.2), (4.8, 11.8)): pod(a, e, 6.3, 7.9, -3.9, -1.9, True, 0)  # its boats, in their cradles
        for y in np.arange(-26, 17, 3.4): patch(flat((side(y) * .985, y - 1.5, c.UP + .18), (side(y) * .985, y + 1.5, c.UP + .18), (side(y) * .97, y + 1.5, c.UP + .42), (side(y) * .97, y - 1.5, c.UP + .42)), "orange", .06, .02, .02)
    def back():
        armoured(.02, 5.0, -32.2, -29.6, -5.8, 1.4, GREY, 1.8, "tbra", .06, open_="a")
        slab([(-24.6, 2.2, 2.2), (-24.4, 4.2, 1.95), (-26, 5.6, .8), (-30, 6.0, -.4), (-32.6, 5.4, .3), (-33.4, 3.4, 1.7), (-33, 1.6, 2.1), (-28, 1.9, 2.3)], [(-29, 3.8, 1.75)], [[(-27.4, 0), (-27, 8)], [(-30.4, 0), (-30, 8)]], .5, "white", .05, .06, soft=.02)
        with at(3.0, -38.4, -.6): engine(1.95, 7.0, 10, 3)
        with at(3.0, -38.4, -4.9): engine(1.95, 7.0, 10, 3)
    def garden():
        """A long garden under a vault of glass: lawns, trees, a stream, and houses with somebody at home."""
        for s in (-1, 1): block(s * (wide + .12), (y0 + y1) / 2, base + .1, .55, y1 - y0 + .8, .7, "white", .08); block(s * (wide + .42), (y0 + y1) / 2, base + .14, .08, y1 - y0, .16, "orange", .02)
        for y in (y0 - .3, y1 + .3): block(0, y, base + .1, wide * 2 + .8, .55, .7, "white", .08)
        nx, ny = (4, 14) if b.FAR else (14, 90); xs, ys = np.linspace(-wide, wide, nx), np.linspace(y0, y1, ny); stream = lambda y: .9 * math.sin(y * .33) + .3 * math.sin(y * .9); V = [(x, y, ground(x, y) - (.22 if abs(x - stream(y)) < .42 else 0)) for x in xs for y in ys]; b.emit(V, [(i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1) for i in range(nx - 1) for j in range(ny - 1)], "lawn", soft=80, tone=1)
        if not b.FAR: b.emit([(stream(y) + s * .55, y, ground(stream(y), y) - .10) for y in ys for s in (-1, 1)], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(ny - 1)], "water", soft=80, tone=1)
        for y in np.arange(y0 + 1.2, y1 - 1, 3.9):  # homes
            x = -math.copysign(1.95, stream(y)); z = ground(x, y) - .05; block(x, y, z + .32, 1.0, 1.5, .66, "white", .05); block(x, y, z + .72, 1.2, 1.7, .12, "orange" if b.dice.random() < .3 else "slate", .03)
            if not b.FAR: [pane(flat((x + s * .5, y + s * (e - .16), z + .2), (x + s * .5, y + s * (e + .16), z + .2), (x + s * .5, y + s * (e + .16), z + .5), (x + s * .5, y + s * (e - .16), z + .5)), "warm", .02) for s in (-1, 1) for e in (-.42, 0, .42)]
        for _ in range(110):
            x, y = (b.dice.random() * 2 - 1) * (wide - .45), y0 + .6 + b.dice.random() * (y1 - y0 - 1.2); near = abs((y - y0 - 1.2) % 3.9 - 1.95) < .9
            if abs(x - stream(y)) > .75 and (near or abs(x + math.copysign(1.95, stream(y))) > .95): tree(x, y, ground(x, y) - .05, .8 + 1.0 * b.dice.random() * (1 - .5 * abs(x) / wide))
        arcs = np.linspace(-math.pi / 2, math.pi / 2, 9 if b.FAR else 21); ribs = np.linspace(y0, y1, 9 if b.FAR else 17)
        for i, y in enumerate(ribs): big = i % 4 == 0; pipe([vault(a, y) for a in arcs], (.2 if b.FAR else .17 if big else .085), "white" if big else "steel", 4 if b.FAR else 6)
        if not b.FAR:
            for a in np.radians((-72, -54, -36, -18, 18, 36, 54, 72)): pipe([vault(a, y) for y in ribs], .035, "steel", 5)
        block(0, (y0 + y1) / 2, base + .3 + high, .7, y1 - y0, .22, "white", .06); [glow(flat((.2, a, base + .16 + high), (-.2, a, base + .16 + high), (-.2, e, base + .16 + high), (.2, e, base + .16 + high)), 1, .0, False) for a, e in zip(ribs[::2], ribs[1::2])]
        for y in (y0, y1):
            for a in np.radians((-60, -30, 0, 30, 60)): pipe([(vault(a, y)[0], y, base + .3), vault(a, y)], .05, "steel", 5)
    def middle():
        lip(36.8, k=.9); house(20.6, 1.9, 1.25, 2); house(-28.2, 2.0, 1.15, 1)
        with at(0, -37.4, -2.7): engine(1.15, 5.6, 8, 3)
    return (bow, back), (garden, middle), dict(name="hauler-ark", metres=230, engines=[(s * 3.0, -36.6, z, 1.28) for s in (-1, 1) for z in (-.6, -4.9)] + [(0, -36.4, -2.7, .74)], lamps=[(6.6, 14, -1.5, "green"), (-6.6, 14, -1.5, "red"), (0, 18.6, 9.0, "red"), (0, -30, 8.4, "red")], soot=(3.6, 6.4))

# ---- the Builder
def limb(p, q, w, mat="white"):
    """A length of a crane from `p` to `q`: a girder between two cheeks of plate, a ram along it."""
    p, q = np.array(p, float), np.array(q, float); long = np.linalg.norm(q - p); d = (q - p) / long
    with at(*p, turn=math.degrees(math.atan2(-d[0], d[1])), tilt=math.degrees(math.asin(d[2]))):
        truss(0, .4, long - .4, 0, r=.08, w=w * .62, h=w * .8, step=1.1)
        for s in (-1, 1): loft([[(s * w * .5 + e * .07, y, z * w * k) for e, z in ((-1, -.5), (1, -.5), (1, .5), (-1, .5))] for y, k in ((.2, 1.0), (long * .4, 1.12), (long - .3, .62))], mat, soft=20)
        pipe([(0, .3, w * .72), (0, long * .55, w * .66)], w * .13, "steel", 10); pipe([(0, long * .5, w * .66), (0, long * .86, w * .5)], w * .075, "bright", 8)
def joint(p, r, w):
    with at(p[0] - w / 2, p[1], p[2], turn=-90): turned([(.01, 0), (r * .9, 0), (r, .08), (r, w - .08), (r * .9, w), (.01, w)], "dark", sides=28); hoop(r * .98, r * 1.10, w * .3, w * .7, "orange", sides=28)
def builder():
    c.UP, c.DOWN = -1.1, -2.2; c.HULL = np.array([(24.2, .9, -.6, 1.5, .9, -3.0), (21.6, 1.9, .3, 3.0, 1.9, -4.0), (17, 2.7, 1.1, 4.3, 2.9, -4.9), (10, 3.2, 1.6, 5.0, 3.4, -5.4), (-4, 3.3, 1.7, 5.2, 3.6, -5.5), (-17, 3.1, 1.6, 4.9, 3.4, -5.2)])[::-1]
    def bow():
        c.hull((-17, -14, -11, -8, -5, -2, 1, 4, 7, 10, 12.6, 15, 17.4, 19.6, 21.8, 24), 9, 1.7, 1)
        plates([(23.9, .06), (23.7, 1.2), edge(22), edge(18), edge(16.4), (16, 2.7), (16.2, .06)], [[(20.4, 0), (19.6, 6)]]); plates([(15.7, .06), (15.5, 2.8), edge(15.9), edge(13.4), (13, 3.0), (13.2, .06)], mat="amber", cuts=[[(14.6, 0), (14.4, 6)]]); plates([(12.7, .06), (12.5, 3.0), edge(12.9), edge(9.2), (9.2, .06)], [[(13, 2.0), (9, 2.0)]], [[(11.6, 3.5), (11.5, 4.2), (10.4, 4.3), (10.4, 3.5)]])
        underneath(lambda: (plates([(23.9, .06), (23.7, 1.2), edge(22), edge(16), (15.4, 3.0), (15.6, .06)], [[(20, 0), (19.2, 6)]]), plates([(14.8, .06), (14.6, 3.0), edge(15.2), edge(9.2), (9.2, .06)], [[(15, 3), (9, 3.4)]])))
        plates([(8.6, 2.5), (8.6, 3.6), edge(8.4), edge(4.6), (4.2, 3.4), (4.4, 2.5)], mat="amber"); plates([(3.8, 2.5), (3.8, 3.6), edge(3.6), edge(-4), edge(-11), (-11.6, 3.4), (-11.4, 2.5)], [[(.4, 2), (.8, 7)], [(-3.4, 2), (-3, 7)], [(-7.4, 2), (-7, 7)]])
        for y0, y1 in ((-14.6, -7.6), (-6.2, .8)): pod(y0, y1, 5.0, 7.0, -4.6, -2.0, True, 1)
    def cranes():
        """Two long arms, one on either side, folded forward: a shoulder, an elbow, and a head with tools."""
        a, e, f = (6.0, 6.2, -.2), (9.0, 13.6, 1.6), (7.4, 21.6, -1.2)
        armoured(4.4, 6.8, 4.2, 8.2, -2.6, -1.0, DARK, 1.2, "tbrfa", .06); joint(a, 1.15, 1.9); limb(a, e, 1.35); joint(e, .85, 1.5); limb(e, f, 1.0, "amber"); joint(f, .6, 1.1)
        with at(f[0], f[1] + .3, f[2] - .2, tilt=-14):
            turned([(.01, 0), (.62, .1), (.7, .3), (.7, 1.4), (.5, 1.7), (.01, 1.72)], "dark", sides=24); hoop(.68, .8, .5, .95, "orange", sides=24)
            for t in (30, 150, 270): s, k = math.sin(math.radians(t)), math.cos(math.radians(t)); pipe([(s * .5, 1.3, k * .5), (s * .5, 2.5, k * .5)], .10, "steel", 8); block(s * .5, 2.5, k * .5, .3, .34, .3, "burnt", .04)
            with at(0, 1.74, 0, turn=180): c.ring_of_light(0, .3, 0, True, 16)
        for y, z in ((-9.6, 1.7), (-3.2, 1.8)): pipe([(4.4, y, 1.0), (5.6, y, .2), (6.2, y, -1.4)], .14, "steel", 8)
    def back():
        armoured(.02, 4.6, -20.2, -16.8, -5.0, 1.5, GREY, 1.7, "tbra", .06, open_="a"); slab([(-14.4, 1.2, 2.2), (-14.4, 3.4, 1.95), (-16, 5.0, .6), (-19, 5.2, .2), (-20.8, 4.0, 1.5), (-21, 1.6, 2.1)], [(-17.6, 3, 1.95)], [[(-17.6, 0), (-17.2, 7)]], .5, "white", .05, .06, soft=.02)
        with at(2.7, -25.8, -1.9): engine(2.2, 6.4, 12, 3)
    def yard():
        """Along its back: tanks of seed and gas between frames, and the great dish."""
        for i, y in enumerate((5.6, .8, -4.0)):
            with at(0, y, 1.9, tilt=90):
                prof = [(2.1 * math.sin(t), 2.1 * math.cos(t) * .92) for t in np.linspace(1.62, .02, 12)]; turned([(2.1, -.4), *prof], "pale", sides=20 if b.FAR else 40); hoop(2.05, 2.34, -.3, .16, "white", sides=40); hoop(2.0, 2.2, .5, .68, "orange", sides=40); hoop(1.24, 1.42, 1.54, 1.66, "steel", sides=36); turned([(.5, 1.86), (.5, 2.2), (.3, 2.3), (.01, 2.3)], "dark", sides=20)
                b.FAR or [pipe([(2.14 * math.sin(t) * math.sin(q), 2.14 * math.cos(t) * .92, 2.14 * math.sin(t) * math.cos(q)) for t in np.linspace(1.5, .3, 8)], .05, "steel", 5) for q in np.radians(np.arange(0, 360, 60))]
        for y in (3.2, -1.6, -6.6): block(0, y, 2.2, 6.0, .4, .5, "amber", .08); [pipe([(s * 2.8, y, 2.2), (s * 2.8, y, 3.6)], .09, "steel", 6) for s in (-1, 1)]
        with at(0, -10.6, 1.8, tilt=90): turned([(1.7, 0), (1.6, .5), (1.0, .8), (.8, 2.4), (.01, 2.4)], "white", sides=32); hoop(.98, 1.16, .9, 1.1, "orange", sides=32)
        joint((0, -10.6, 4.5), .6, 1.7)
        with at(0, -10.6, 4.7, turn=24, tilt=52):
            bowl = [(4.0 * t, 1.0 + 1.35 * t * t) for t in np.linspace(.04, 1, 10)]; turned(bowl, "deep", sides=48); turned([(r, y - .14) for r, y in bowl][::-1], "white", sides=48); hoop(3.92, 4.12, 2.2, 2.42, "steel", sides=48); turned([(.7, -.3), (.9, .9), (.01, 1.0)], "dark", sides=24)
            for r in (1.4, 2.6): hoop(r, r + .06, 1.03 + 1.35 * (r / 4) ** 2, 1.12 + 1.35 * (r / 4) ** 2, "steel", sides=40)
            for t in (0, 120, 240): s, k = math.sin(math.radians(t)), math.cos(math.radians(t)); pipe([(3.6 * s, 2.1, 3.6 * k), (.2 * s, 4.6, .2 * k)], .06, "steel", 6)
            turned([(.01, 4.2), (.36, 4.25), (.36, 4.8), (.01, 4.9)], "orange", sides=18)
    def middle():
        lip(23.8, k=.9); house(11.0, 1.8, 1.0, 1)
        with at(0, -24.6, -4.0): engine(.9, 4.6, 8, 2)
        with at(0, -24.6, .3): engine(.9, 4.6, 8, 2)
    return (bow, cranes, back), (yard, middle), dict(name="hauler-builder", metres=155, engines=[(2.7, -23.9, -1.9, 1.45), (-2.7, -23.9, -1.9, 1.45), (0, -23.8, -4, .58), (0, -23.8, .3, .58)], lamps=[(7.2, -3, -3, "green"), (-7.2, -3, -3, "red"), (0, 9.4, 6.4, "red"), (7.4, 24, -1.6, "white"), (-7.4, 24, -1.6, "white")], soot=(2.2, 4.4))

KINDS = {"freighter": freighter, "ark": ark, "builder": builder}
if __name__ == "__main__":
    pairs, middle, told = KINDS[sys.argv[1]]()
    def all_of_it():
        with twice():
            for f in pairs: n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
        for f in middle: n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]))
    all_of_it(); b.FAR = True; b.dice = np.random.default_rng(7); all_of_it(); b.FAR = False
    ys = np.concatenate([m[0][:, 1] for m in b.made]) / U; print("from", ys.min(), "to", ys.max(), "metres", (ys.max() - ys.min()) * U)
    there = lambda x, y, z: [round(v * U / b.METRES, 4) for v in (x, z, -y)]; BLUE = [.45, .72, 1.0]; TINT = {"green": [.3, 1, .45], "red": [1, .16, .08], "white": [.9, .95, 1]}
    TABLE = {"long": told["metres"] / b.METRES, "soot": list(told["soot"]), "glow": 0, "bare": True, "engines": [{"at": there(x, y, z), "r": round(r * U / b.METRES, 4), "long": 2, "tint": BLUE} for x, y, z, r in told["engines"]], "lamps": [{"at": there(x, y, z), "tint": TINT[t]} for x, y, z, t in told["lamps"]]}
    print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far")); b.save(told["name"], sys.argv[2], TABLE, "quick" in sys.argv, 9)
