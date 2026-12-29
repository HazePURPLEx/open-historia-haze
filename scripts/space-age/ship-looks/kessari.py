"""A great trader of the Kessari, built plate by plate as the Cruiser is, out of the same parts: bronze plates between rails of brass, sand on its two crescents, a low dome of brass, and orange lamps.
Its outline was measured off one of the owner's finds. Written in lengths of three metres; it is 170 m long.
python kessari.py <out folder> [quick]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, numpy as np
from contextlib import contextmanager
from scipy.interpolate import CubicSpline
import build as b, cruiser as c
from build import at, twice, works, patch, glow, pane, flat, part_of, clad, slab, block, armoured, loft, turned, hoop, pieces, pipe
from cruiser import DARK, GREY, U, deck, plates, tier, plan, roof, engine, sec, side, length
b.MATS.update({"white": ((.47, .325, .215), .42, .22, 0, .10), "pale": ((.56, .405, .26), .44, .22, 0, .08), "grey": ((.34, .235, .17), .46, .4, 0, .16), "slate": ((.26, .18, .135), .44, .4, 0, .16), "dark": ((.15, .105, .08), .26, .85, 0, .25), "deep": ((.125, .09, .07), .45, .6, 0, .2),
    "steel": ((.62, .45, .21), .34, .8, 0, .12), "bright": ((.86, .65, .32), .26, .85, 0, .05), "burnt": ((.42, .235, .13), .34, .95, 0, .15), "black": ((.035, .026, .02), .6, .3, 0, 0), "red": ((.14, .35, .53), .35, 0, 0, .05), "blue": ((.12, .31, .49), .22, .25, 0, .10), "orange": ((.80, .60, .29), .30, .8, 0, .05),
    "brass": ((.80, .60, .29), .30, .8, 0, .06), "gold": ((.72, .51, .23), .32, .7, 0, .10), "sand": ((.76, .645, .47), .5, .1, 0, .07), "blaze": ((1.0, .74, .40), .5, 0, .8, 0), "warm": ((1.0, .78, .48), .5, 0, .5, .12), "cool": ((1.0, .68, .34), .5, 0, .5, .1)})
b.RIM, b.HEART, b.HAZE = [1.0, .72, .38], [1.0, .93, .72], [.50, .23, .06]; b.ROUND = 6
c.UP, c.DOWN = -3.3, -4.4
# (y; half its width on top, its height there; its width at the waterline; its belly's half width, and how low that lies)
c.HULL = np.array([(27.6, .45, -2.9, 1.0, .75, -5.1), (26, .75, -2.7, 1.5, 1.1, -5.4), (22, 1.35, -2.0, 2.3, 1.6, -5.85), (17, 1.9, -1.25, 3.1, 2.0, -6.2), (12, 2.2, -.7, 3.5, 2.3, -6.5), (8, 2.2, -.3, 3.6, 2.4, -6.7), (4, 2.5, .15, 4.3, 2.8, -6.8), (0, 2.9, .6, 5.6, 3.4, -7.0), (-6, 3.0, .8, 6.2, 3.7, -7.0), (-14, 2.9, .7, 6.0, 3.7, -7.0), (-20, 2.5, .3, 5.0, 3.3, -6.7)])[::-1]
YS = (-20, -17.4, -14.8, -12.2, -9.6, -7, -4.4, -1.8, .8, 3.2, 5.6, 8, 10.5, 13, 15.5, 18, 20.5, 23, 25.2, 27.4)
edge = lambda y, d=0.0: (y, side(y) + .06 - d)

def rail(points, r=.11, mat="brass", sides=6):
    """A rail of brass along a line of points (x, y, z)."""
    p = np.asarray(points, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); n = max(3, int(d[-1] / (2.2 if b.FAR else .5))); pipe(CubicSpline(d, p)(np.linspace(0, d[-1], n)) if len(p) > 2 else p, max(r, .2) if b.FAR else r, mat, 4 if b.FAR else sides)
def round_plate(outline, cuts=(), holes=(), mat="white", hatches=(), rails=True, **more):
    """Armour on its hull with a rail of brass round it."""
    plates(outline, cuts, holes, mat, hatches=hatches, **more)
    if rails: q = [(x, y, float(c.shell(y, x)) + .02) for y, x in b.flowing(outline, step=1.0)]; pipe([*q, q[0]], .2 if b.FAR else .085, "brass", 4 if b.FAR else 6)
def light(r, y=0.0, n=20):
    """A round light, seen from behind along its axis."""
    c.ring_of_light(0, r, y, True, n)
@contextmanager
def set_on(p, out):
    """Sitting at `p` on a surface that faces `out`: what is seen from behind along y looks out of it."""
    y = -np.asarray(out, float) / np.linalg.norm(out); x = np.cross(y, (0, 0, 1)) if abs(y[2]) < .95 else np.cross(y, (0, 1, 0)); x /= np.linalg.norm(x); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, np.cross(x, y), p; b.stack.append(b.stack[-1] @ m); yield; b.stack.pop()
def eye(r, lit=True):
    """A round lamp in rings of brass and enamel, its axis along y, looking back along it."""
    turned([(r * .98, .1), (r * .98, -.05), (r * .62, -.03), (r * .60, .1)], "blue", sides=40); hoop(r * .92, r * 1.08, -.16, .1, "brass", sides=40); hoop(r * .56, r * .68, -.14, .1, "brass", sides=32)
    if lit: light(r * .57, -.03)
    else: turned([(r * .56, -.02), (.01, -.10)], "dark", sides=24)
    if not b.FAR: [block(math.sin(a) * r * .8, -.07, math.cos(a) * r * .8, .10, .08, .10, "brass", .02) for a in np.radians(np.arange(0, 360, 45))]

def prow():
    fore = [(27.5, .22), (27.2, .95), edge(25), edge(21), edge(17), edge(13.6), (13.2, 2.4), (13.4, .9), (18, .75), (23, .5)]
    round_plate(fore, [[(28, .5), (22, 1.35), (13, 2.2)], [(24.4, 0), (23.6, 5)], [(20.6, 0), (19.6, 5)], [(17, 0), (16.2, 5)]], [[(18.6, 1.15), (18.4, 1.6), (17.2, 1.7), (17.2, 1.1)]], hatches=((22, .95, .5, .25, 95),))
    round_plate([(12.7, .9), (12.5, 2.4), edge(12.9), edge(10.4), (10.1, 2.4), (10.0, .95)], mat="sand", cuts=[[(13, 2.1), (9, 2.1)]])
    round_plate([(9.6, .95), (9.7, 2.3), edge(9.9), edge(7), edge(4.6), (3.6, 3.6), (3.2, 2.4), (4.6, 1.2)], [[(7.2, 0), (6.4, 5)], [(10, 2.2), (2, 2.6)]], hatches=((5.6, 1.8, .5, .25, 95),))
    # (An inlay of enamel down its nose, and lamps on the band.)
    for y0, y1, x in ((23.4, 19.4, .30), (17.8, 14.2, .36)): z0, z1 = float(sec(y0)[1]), float(sec(y1)[1]); patch(flat((.04, y1, z1 + .02), (x, y1, z1 + .02), (x, y0, z0 + .02), (.04, y0, z0 + .02)), "blue", .1, .02, 0)
    for y in (12.0, 11.3, 10.6): x = side(y) * .74; z = float(c.shell(y, x)); glow(flat((x - .16, y - .16, z + .05), (x + .16, y - .16, z), (x + .16, y + .16, z), (x - .16, y + .16, z + .05)), .8, .06, False)
def below():
    under = lambda y, x: (lambda s: -s[4] + .32 - .1 * (x / s[3]) ** 2 if x <= s[3] else -s[4] + .22 + (-c.DOWN + s[4] - .2) * min(1, (x - s[3]) / max(.2, s[2] - s[3])) ** 1.25)(sec(y)); was, c.shell = c.shell, under
    with at(roll=180):
        m = b.stack.pop(); b.stack.append(m @ np.diag([-1.0, 1, 1, 1])); first = len(b.made)
        round_plate([(27.4, .03), (27.2, 1.0), edge(25), edge(20), edge(15), (14.4, 2.6), (14.6, .03), (20, .03)], [[(24.6, 0), (23.8, 5)], [(20.8, 0), (19.8, 5)], [(17.4, 0), (16.6, 5)]])
        round_plate([(13.4, 2.0), (13.8, 2.8), edge(13.8), edge(9), edge(5.4), (4.6, 4.0), (5.6, 2.9), (9, 2.4)], [[(9.8, 1), (9, 6)]])
        round_plate([(3, 3.4), (3.8, 4.4), edge(3.6), edge(-4), edge(-12), (-13.4, 5.4), (-12.4, 4.6), (-4, 4.4)], [[(-.6, 2), (.2, 7)], [(-4.6, 2), (-3.8, 7)], [(-8.8, 2), (-8, 7)]])
        for i in range(first, len(b.made)): v, n, t, look, part = b.made[i]; b.made[i] = (v, -n, t[:, ::-1], look, part)
        b.stack[-1] = m
    c.shell = was
    for y0, y1 in zip(YS, YS[1:]):
        if 3 < y0 < 15: (_, _, _, a0, d0), (_, _, _, a1, d1) = sec(y0), sec(y1); works(flat((a0, y0, d0), (0, y0, d0 - .25), (0, y1, d1 - .25), (a1, y1, d1)), 1.0)
def nose():
    ring = lambda q, y, z: [(q * math.sin(a), y, z + q * 1.12 * math.cos(a)) for a in np.radians(np.arange(0, 360, 20))]
    loft([ring(q, y, z) for q, y, z in ((1.05, 26.8, -3.95), (.98, 27.6, -4.0), (.72, 28.3, -4.05), (.5, 28.5, -4.05))], "brass", soft=50)
    for y in (26.9, 27.5):
        with at(0, y, -3.98): hoop(.98, 1.12, 0, .16, "burnt", sides=24)
    with at(0, 28.52, -4.05, turn=180): light(.42)

def mantle():
    """Its shoulders: sand and bronze from behind the neck out to where the crescents grow from it."""
    round_plate([(2.9, 1.5), (2.7, 3.2), (2.4, 4.6), edge(1.4), edge(-1), (-1.8, 5.0), (-2.0, 3.6), (-.6, 2.2)], [[(3, 3.2), (-2.4, 3.6)]], mat="sand")
    round_plate([(-2.4, 3.3), (-2.4, 4.4), (-2.6, 5.4), edge(-3.4), edge(-7), edge(-9), (-9.4, 5.0), (-9.4, 3.2)], [[(-5.8, 2), (-5.4, 7)]], hatches=((-4.4, 4.0, .6, .3, 95),))
    for y, r in ((-1, .62), (-7.4, .72)):
        x = 4.35; z = float(c.shell(y, x)); lean = 24
        with at(x, y, z + .2, roll=lean):
            with at(tilt=-90): eye(r)
def dome():
    """A low dome of brass on a ring of lamps."""
    wide, long, high, y0, z0 = 2.5, 3.5, 2.5, -4.9, .75; at_ = lambda a, q, h: (wide * q * math.sin(a), y0 + long * q * math.cos(a), z0 + h)
    ring = lambda q, h: [at_(a, q, h) for a in np.linspace(0, 2 * math.pi, 20 if b.FAR else 72, endpoint=False)][::-1]
    loft([ring(1.16, 0), ring(1.16, .34), ring(1.12, .38)], "white", soft=30); loft([ring(1.10, .3), ring(1.10, .62), ring(1.06, .68), ring(.9, .7)], "brass", soft=30); loft([ring(1.02, .5), ring(1.02, 1.02)], "deep", soft=40); loft([ring(1.08, 1.0), ring(1.10, 1.1), ring(1.06, 1.18), ring(.9, 1.2)], "brass", soft=40)
    n = 24; T = 1.12
    for i in range(n):
        a0, a1 = 2 * math.pi * (i + .22) / n, 2 * math.pi * (i + .78) / n; pane(lambda u, v, a0=a0, a1=a1: at_(a0 + (a1 - a0) * u, 1.03, .72 + .24 * v), "warm", .02)
    skin = lambda q: (high - .55) * (1 - q ** 2.3) ** .62
    bands = ((1.0, .80, "gold", 24), (.785, .74, "blue", 24), (.725, .38, "gold", 12), (.365, .30, "blue", 12), (.285, .12, "gold", 6))
    for q0, q1, mat, k in bands:
        for i in range(k):
            a0, a1 = 2 * math.pi * (i + (0 if b.FAR else .03)) / k, 2 * math.pi * (i + (1 if b.FAR else .97)) / k; patch(lambda u, v, q0=q0, q1=q1, a0=a0, a1=a1: (lambda q, a: at_(a, q, T + skin(q)))(q0 + (q1 - q0) * v, a0 + (a1 - a0) * (1 - u)), mat, .05, .03, .0, 2 if b.FAR else 4, 2 if b.FAR else 5, .05, soft=60)
    if b.FAR: return
    for i in range(12): a = 2 * math.pi * i / 12; pipe([at_(a, q, T + skin(q) + .05) for q in np.linspace(.98, .13, 14)], .05, "brass", 6)
    for q in (.79, .73, .37, .29): pipe([at_(a, q, T + skin(q) + .05) for a in np.linspace(0, 2 * math.pi, 60)], .035, "brass", 6)
    with at(0, y0, z0 + T + skin(0) - .06, tilt=-90): eye(.42)

def back():
    """The long round back behind it: bronze staves under hoops of brass, with cargo holds open between."""
    r, y0, y1 = 2.35, -20.2, -9.2
    with at(0, 0, .75):
        stave = lambda a0, a1, y0, y1: (lambda u, v: (lambda a: (r * math.sin(a), y0 + (y1 - y0) * v, r * math.cos(a)))(math.radians(a0 + (a1 - a0) * u)))
        turned([(r - .04, y1), (r - .04, y0)][::-1], "black", -100, 100, 40); ys = np.linspace(y0, y1, 6)
        for k, (a, e) in enumerate(zip(ys, ys[1:])):
            for i in range(9):
                a0, a1 = -99 + 22 * i, -99 + 22 * (i + 1); P = stave(a0 + .6, a1 - .6, a + .34, e - .06)
                if i in (3, 5) and k % 2: patch(P, "blue", .05, .03, .02, 5, 2, soft=50)
                elif i in (1, 7) or (k % 2 and i == 4): works(part_of(P, .04, .96, .02, .98), .8)
                else: clad(P, ("white", "white", "grey", "pale"), 1, 2, .07, .03, .02, .03, None, 5, 2, soft=50)
            hoop(r - .05, r + .20, a - .02, a + .30, "brass", -100, 100, .05, sides=48); hoop(r - .05, r + .27, a + .08, a + .20, "burnt", -100, 100, .04, sides=48)
        hoop(r - .3, r + .24, y1 - .05, y1 + .3, "brass", -100, 100, .06, sides=48)
        for y in ys[1:-1:2]:
            for s in (-1, 1):
                with at(0, y + 1.1, 0, roll=s * 66):
                    with at(0, 0, r + .06, tilt=-90): eye(.42)

# ---- the crescents: (along; x, y, z of its middle; half its width; how thick it is above and below)
CREST = np.array([(0, 5.0, -12.6, -.9, 4.0, .8, 1.5), (4.4, 9.4, -14.6, -.8, 4.3, 1.0, 1.7), (8.8, 13.6, -14.4, -1.5, 3.9, 1.15, 1.8), (13.2, 17.0, -11.4, -2.6, 3.2, 1.15, 1.6), (18, 18.3, -6.6, -3.5, 2.5, 1.0, 1.35), (23.2, 18.0, -1.4, -4.2, 1.85, .82, 1.05), (28.2, 16.5, 3.5, -4.75, 1.35, .62, .8), (32.4, 14.5, 7.3, -5.1, 1.0, .5, .6), (35.2, 12.9, 9.7, -5.25, .8, .42, .5)]); CREST[:, 0] /= CREST[-1, 0]
run = CubicSpline(CREST[:, 0], CREST[:, 1:])
def on_crest(s, w, up=1, lift=0.0):
    """Where on a crescent: `s` along it, `w` across it from its inner edge (-1) to its outer (1), above or below."""
    x, y, z, half, hi, lo = run(s); dx, dy, *_ = run(s, 1); k = math.hypot(dx, dy); ox, oy = dy / k, -dx / k; q = max(0.0, 1 - abs(w) ** 2.2) ** .75
    return (x + ox * w * half, y + oy * w * half, z + up * (.34 * min(1, half / 1.6) + (hi if up > 0 else lo) * q + lift))
def crescents():
    n = 18; ss = np.linspace(.03, 1, n + 1); top = lambda a, e, w0, w1: (lambda u, v: on_crest(a + (e - a) * u, w0 + (w1 - w0) * v)); low = lambda a, e, w0, w1: (lambda u, v: on_crest(a + (e - a) * u, w1 + (w0 - w1) * v, -1))
    turn = lambda P, up=True: P if np.cross(np.subtract(P(.6, .5), P(.4, .5)), np.subtract(P(.5, .6), P(.5, .4)))[2] * (1 if up else -1) > 0 else (lambda u, v: P(1 - u, v))
    for i, (a, e) in enumerate(zip(ss, ss[1:])):
        d = .004; more = dict(nu=3, nv=4, soft=60); thin = i > 14
        # Above: sand towards the ship, bronze over the crest, enamel and works outside it.
        clad(turn(top(a, e, -.97, -.30)), "sand", 1, 1, .10, .03, .03, .02, **more); clad(turn(top(a, e, -.22, .30)), ("white", "white", "pale"), 1, 1 if thin else 2, .12, .03, .03, .03, **more)
        if thin or i % 6 == 5: clad(turn(top(a, e, .38, .97)), "white", 1, 1, .10, .03, .03, .02, **more)
        elif i % 3 == 1: clad(turn(top(a, e, .38, .66)), "blue", 1, 1, .08, .03, .03, .01, **more); clad(turn(top(a, e, .70, .97)), "white", 1, 1, .10, .03, .03, .02, **more)
        else: patch(turn(top(a, e, .36, .66)), "black", 0, 0, 0, 3, 3); works(turn(top(a + d, e - d, .39, .65)), .9); clad(turn(top(a, e, .70, .97)), "white", 1, 1, .10, .03, .03, .02, **more)
        # Its edge: a dark trench with lit windows outside, bare works inside.
        for w, out in ((1, 1), (-1, -1)):
            Q = lambda u, v, a=a, e=e, w=w: (lambda p, q: tuple(np.asarray(q) * (1 - v) + np.asarray(p) * v))(on_crest(a + (e - a) * u, w * .985), on_crest(a + (e - a) * u, w * .985, -1)); P = Q if (np.cross(np.subtract(Q(1, .5), Q(0, .5)), np.subtract(Q(.5, 1), Q(.5, 0)))[:2] @ (np.subtract(on_crest((a + e) / 2, w), on_crest((a + e) / 2, 0))[:2])) > 0 else (lambda u, v, Q=Q: Q(1 - u, v))
            patch(P, "deep", 0, 0, 0)
            if w > 0 and i % 6 != 5: deck(part_of(P, .03, .97, .2, .8), 1, .72, .5, .26, .3, False)
        # Below: dark plates and works.
        clad(turn(low(a, e, -.97, -.1), False), GREY, 1, 2, .07, .03, .03, .03, **more); (works if i % 3 == 0 and not thin else lambda P: clad(P, GREY, 1, 2, .07, .03, .03, .03, **more))(turn(low(a, e, -.04, .97), False))
    fine = np.linspace(.03, 1, 14 if b.FAR else 60)
    for w, up, r in ((-1.0, 1, .15), (1.0, 1, .15), (1.0, -1, .13), (-1.0, -1, .13), (-.26, 1, .10), (.34, 1, .10)): pipe([on_crest(s, w, up, .06 if abs(w) < 1 else 0) for s in fine], .2 if b.FAR else r, "brass", 4 if b.FAR else 7)
    # Where it ends: cut off square in a cap of brass, with a lamp in it.
    x, y, z, half, hi, lo = run(1); dx, dy, *_ = run(1, 1); ang = math.degrees(math.atan2(-dx, dy))
    with at(x, y, z, turn=ang):
        oval = lambda q, y: [(q * (half + .12) * math.sin(a), y, -.05 + q * (.34 * half / 1.6 + .5) * 1.05 * math.cos(a)) for a in np.radians(np.arange(0, 360, 15))][::-1]
        loft([oval(1, -.5), oval(1, .1), oval(.86, .36), oval(.7, .42)], "brass", soft=40); [glow(flat((s * .42 + .2, .46, -.2), (s * .42 - .2, .46, -.2), (s * .42 - .2, .46, .14), (s * .42 + .2, .46, .14)), .9, .02, False) for s in (-1, 1)]
    for s, w, r in ((.36, .0, 1.05), (.60, .02, .62), (.80, .02, .42)):
        p, q = np.array(on_crest(s, w)), on_crest(s, w, 1, .1); m = np.cross(np.subtract(on_crest(s, w + .1), on_crest(s, w - .1)), np.subtract(on_crest(s + .01, w), on_crest(s - .01, w))); m = m / np.linalg.norm(m) * (1 if m[2] > 0 else -1)
        with set_on(p + m * (.12 + .13 * r), m): eye(r)
def tails():
    """A short sail trailing off either shoulder."""
    line = [(-15.6, 14.6, -1.2), (-16.4, 16.6, -2.0), (-18.6, 16.4, -2.2), (-22.6, 13.8, -2.5), (-23.2, 12.6, -2.4), (-21.4, 11.6, -1.9), (-18.6, 11.6, -1.4)]; slab(line, [(-18, 14, -1.3)], [[(-18.6, 10), (-18.0, 18)], [(-20.8, 10), (-20.2, 18)]], .8, "white", .05, .06, soft=.02); rail([(x, y, z + .02) for y, x, z in [*line, line[0]]], .12)

def beside():
    """Holds and guns between its hull and the crescents."""
    c.pod(-8.6, 1.2, 6.6, 9.0, -4.9, -2.4, True); c.pod(3.0, 6.8, 5.0, 6.6, -4.9, -3.3, True, 0)
    for x, z in ((8.2, -5.5), (7.2, -5.7)):
        with at(x, 0, z): turned([(.01, 5.6), (.24, 5.6), (.30, 5.4), (.30, 4.9), (.2, 4.8), (.2, -1), (.42, -1.2), (.42, -5), (.01, -5)], "dark", sides=16); [hoop(.2, .34, y, y + .24, "brass", sides=18) for y in (4.0, 2.4, .8, -.8)]
    for y0, y1 in ((-18.6, -14.4), (-13.4, -10.2)):
        armoured(3.6, 7.2, y0, y1, -3.0, .1, GREY, 1.5, "tbrfa", .06, open_="r"); rail([(3.7, y1, .2), (7.2, y1, .2), (7.2, y0, .2), (3.7, y0, .2)], .1)
def lanterns():
    """Two slim towers with a lit storey at their top, and a mast behind each."""
    for x, y, h, k in ((4.7, -10.6, 5.2, 1.0), (4.4, -15.4, 4.0, .8)):
        with at(x, y, .0, tilt=90):
            prof = lambda *q: turned([(r * k, z * h / 5) for r, z in q], "white", sides=28)
            prof((1.15, 0), (1.15, .5), (1.0, .62), (.8, .7), (.72, 2.6), (.62, 2.7)); [hoop(.7 * k, w * k, z * h / 5, (z + .16) * h / 5, "brass", sides=28) for z, w in ((.5, 1.22), (.72, .98), (1.6, .84), (2.55, .90))]
            turned([(.5 * k, 2.7 * h / 5), (.5 * k, 3.5 * h / 5)], "warm", sides=20); b.FAR or [block(math.sin(a) * .56 * k, 3.1 * h / 5, math.cos(a) * .56 * k, .12 * k, .8 * h / 5, .12 * k, "brass", .02) for a in np.radians(np.arange(0, 360, 45))]
            turned([(.86 * k, 3.5 * h / 5), (.9 * k, 3.62 * h / 5), (.7 * k, 3.86 * h / 5), (.34 * k, 4.05 * h / 5), (.12 * k, 4.12 * h / 5)], "gold", sides=28); pipe([(0, 4.1 * h / 5, 0), (0, 5.6 * h / 5, 0)], .06, "brass", 6)
def stern():
    with twice():
        with at(6.0, -27.6, .7): engine(2.0, 7.4, 12, 4); turned([(2.02, 7.4), (2.0, 8.3), (1.7, 9.2), (1.1, 9.8), (.01, 10.0)], "white", sides=36); hoop(1.7, 2.16, 7.3, 7.7, "brass", sides=40); hoop(1.5, 1.86, 9.0, 9.14, "brass", sides=36)
        with at(2.7, -25.4, -3.7): engine(1.45, 5.8, 10, 3)
        # A sail of plates standing on either great engine.
        wall = lambda s: (lambda u, v: (6 + s * (.62 - .40 * v), -24.0 + 3.4 * u * (1 - .55 * v) - 4.0 * v, 2.5 + 5.0 * v)); W = [lambda u, v: wall(1)(u, v), lambda u, v: wall(-1)(1 - u, v)]
        for P in W: clad(part_of(P, .04, .96, 0, .97), ("white", "white", "pale"), 2, 4, .06, .03, .03, .02); patch(part_of(P, .36, .64, .30, .86), "blue", .12, .03, 0)
        for u in (0, 1): e = lambda v, s: wall(s)(u, v); q = flat(e(0, 1 if u else -1), e(0, -1 if u else 1), e(1, -1 if u else 1), e(1, 1 if u else -1)); patch((lambda a, d, q=q: q(1 - a, d)), "deep", .04, .02, 0)
        for s in (-1, 1): [rail([wall(s)(u, v) for v in (0, .5, 1)], .11) for u in (0, 1)]
        block(6, -26.6, 7.55, .7, 1.9, .34, "brass", .08); glow(flat((5.75, -27.58, 7.42), (6.25, -27.58, 7.42), (6.25, -27.58, 7.68), (5.75, -27.58, 7.68)), 1, .03, False)
        armoured(.6, 5.0, -22.4, -19.4, -6.0, .2, GREY, 1.6, "tbrfa", .06, open_="a")
    with at(0, -24.6, 1.5): engine(1.0, 4.4, 8, 2)
    with at(0, -23.6, -1.1): engine(.8, 3.4, 8, 2)

def all_of_it():
    def run_(*fs):
        for f in fs: n = len(b.made); f(); print(getattr(f, "__name__", "hull"), sum(len(m[2]) for m in b.made[n:]), end="  ")
    with twice(): run_(lambda: c.hull(YS, 3.4, 1.6), prow, below, mantle, crescents, tails, beside, lanterns)
    run_(nose, dome, back, stern); print()
if __name__ == "__main__":
    all_of_it(); b.FAR = True; b.dice = np.random.default_rng(7); all_of_it(); b.FAR = False
    there = lambda x, y, z: [round(v * U / b.METRES, 4) for v in (x, z, -y)]; size = lambda q: round(q * U / b.METRES, 4); FIRE = [1, .5, .14]; both = lambda x, y, z, r: [(x, y, z, r), (-x, y, z, r)]
    TABLE = {"long": 26.5625, "soot": [2.6, 5.0], "glow": 0, "bare": True, "cast": [1, .42, .10], "engines": [{"at": there(x, y, z), "r": size(r), "long": 2, "tint": FIRE} for x, y, z, r in (*both(6, -25.9, .7, 1.3), *both(2.7, -24.2, -3.7, .95), (0, -23.8, 1.5, .64), (0, -23.0, -1.1, .52))],
        "lamps": [{"at": there(s * 4.7, -10.6, 5.9), "tint": [1, .5, .12]} for s in (-1, 1)] + [{"at": there(s * 12.6, 10.4, -5), "tint": [1, .5, .12]} for s in (-1, 1)]}
    print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far"))
    b.save("sovereign", sys.argv[1], TABLE, "quick" in sys.argv, 9)
