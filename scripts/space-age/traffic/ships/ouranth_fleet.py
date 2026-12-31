"""The Ouranth's ships in space: standing stones. Tall blades of pale stone, cut in courses, side by side and nothing between them but light; round them pieces of a great carved wheel that nothing holds. They fly upright, and seem to stand still.
python ouranth_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import liss_fleet as k; from liss_fleet import *
b.RIM, b.HEART, b.HAZE = [1.0, .66, .24], [1.0, .93, .74], [.55, .34, .10]
b.MATS.update({"stone": ((.70, .655, .57), .66, .02, 0, .10), "stone2": ((.625, .58, .50), .70, .02, 0, .10), "pale stone": ((.765, .73, .655), .56, .02, 0, .08), "old": ((.40, .355, .295), .78, .02, 0, .16), "night": ((.105, .095, .10), .5, .15, 0, .2), "lapis": ((.05, .085, .20), .30, .25, .02, .2), "gold": ((.88, .66, .32), .30, .75, .03, .10),
    "gun": ((.19, .165, .15), .5, .35, 0, .22), "gun2": ((.31, .27, .225), .5, .35, 0, .2), "ink": ((.03, .026, .026), .6, .15, 0, .1), "steel": ((.60, .50, .34), .34, .75, 0, .12), "copper": ((.46, .32, .17), .36, .7, 0, .15), "shell": ((.765, .73, .655), .56, .02, 0, .08), "shell2": ((.625, .58, .50), .70, .02, 0, .10),
    "cyan": ((1, .76, .36), .5, 0, .80, .14), "warm": ((1, .82, .52), .5, 0, .60, .2), "cool": ((1, .86, .60), .5, 0, .62, .2), "dimlit": ((.70, .55, .30), .5, 0, .40, 0)})
STONE = ("stone", "stone", "pale stone", "stone", "stone2", "stone")
def curve(q): return q if callable(q) else (along(*q) if isinstance(q, (tuple, list)) else (lambda v: q))
# The corners of a stone cut across: (to the side, ahead), from its ridge ahead round to starboard.
CUT = ((0, 1), (.74, .46), (1, 0), (.74, -.46), (0, -1), (-.74, -.46), (-1, 0), (-.74, .46))
def stone(foot, head, w, d, x=0, y=0, courses=9, size=1.0, mats=STONE, slit=(), rooms=(), rows=2, th=.5, gilt=True, faces=range(8)):
    """A standing stone from height `foot` to `head`: `w` half as wide and `d` half as deep as it is at every height, `x` and `y` where its middle lies. In courses of blocks, one a little prouder than the next; gold let into its ridges; `slit`: the faces a line of light runs up in, `rooms`: those with windows."""
    w, d, x, y = (curve(q) for q in (w, d, x, y)); E = lambda i, v: (lambda z: np.array([x(z) + CUT[i % 8][0] * w(z), y(z) + CUT[i % 8][1] * d(z), z]))(lerp(foot, head, v))
    levels = np.linspace(0, 1, 5) if b.FAR else np.linspace(0, 1, 13); loft([[tuple(lerp(E(i, v), np.array([x(lerp(foot, head, v)), y(lerp(foot, head, v)), lerp(foot, head, v)]), .03)) for i in range(7, -1, -1)][::-1] for v in levels], "stone2" if b.FAR else "night", soft=20)
    if b.FAR: [patch(lambda u, v, i=i: lerp(E(i + 1, v), E(i, v), u), mats[i % 2], .06 * size, tone=1) for i in faces]; return E
    cut = np.sort(np.concatenate([[0, 1], (np.arange(1, courses) + .5 * (b.dice.random(courses - 1) - .5)) / courses]))
    kinds, lifts = b.dice.random(courses), b.dice.random(courses)
    for i in faces:
        F = lambda u, v, i=i: lerp(E(i + 1, v), E(i, v), u)
        for n in range(courses):
            Q = part_of(F, 0, 1, cut[n], cut[n + 1]); lu, lv = c.length(Q); lift = th * (.5 + .7 * lifts[n]); inner = .14 < cut[n] and cut[n + 1] < .90
            if lu < .3 * size: patch(Q, mats[0], th * .4, .05 * size, .02); continue
            if i in rooms and inner and n % 2: patch(part_of(Q, 0, .16, 0, 1), mats[1], lift, .06 * size, .03 * size); patch(part_of(Q, .84, 1, 0, 1), mats[1], lift, .06 * size, .03 * size); rows_of_windows(part_of(Q, .18, .82, .03, .97), max(2, round(lv / (3.2 * size))), .8 * size, .85 * size, .9 * size, .55, "night"); continue
            if i in slit and inner:
                [patch(part_of(Q, a, e, .0, 1), mats[n % 2], lift, .06 * size, .03 * size) for a, e in ((0, .36), (.64, 1))]; patch(part_of(Q, .36, .64, 0, 1), "night", .04 * size, .02, 0); patch(part_of(Q, .455, .545, .06, .94), "cyan", .07 * size, .02 * size, 0); [patch(part_of(Q, .38, .62, q - .012, q + .012), "gold", lift * .8, .03 * size, 0) for q in (.06, .5, .94)]; continue
            k_ = kinds[n]
            if k_ < .34 and lu > 3 * size: patch(Q, mats[1], lift * .3, .06 * size, .03 * size); [patch(part_of(Q, (j + .2) / 4, (j + .8) / 4, .05, .95), mats[0], lift + .10 * size, .05 * size, 0, 2, 3) for j in range(4)]
            elif k_ < .42 and lu > 3 * size and i % 2: patch(Q, "night", .02, .01, .03 * size); clad(part_of(Q, .06, .94, .05, .95), ("old", "lapis", "gun2"), 3, 3, th=.18 * size, ch=.05 * size, gap=.10 * size, steps=.3 * size, base=None)
            else: clad(Q, mats, 1 if k_ > .72 or lu < 5 * size else rows, max(1, round(lv / (lu + .1) * .7)), th=lift, ch=.08 * size, gap=.05 * size, steps=.10 * size, base=None)
        # (Bands of gold where one length of it stands on the next.)
        for q in cut[2:-1:3]: patch(part_of(F, .0, 1, q - .10 * size / (head - foot) * 4, q + .10 * size / (head - foot) * 4), "gold", th * 1.55, .05 * size, 0)
    if gilt: [pipe([E(i, v) + np.array([CUT[i][0], CUT[i][1], 0]) * th * .7 for v in np.linspace(.02, .98, 18)], .17 * size, "gold", 4) for i in (0, 4)]
    return E
def wheel(R, a0, a1, wide, thick, seed=0, x=0, y=0, z=0, turn=0, lean=0, size=1.0, teeth=True):
    """A piece of a carved wheel that stands along the way it flies, from a0 to a1 (degrees, 0 ahead, 90 above): `wide` from its inner to its outer rim, narrow at both ends. Its light runs along the inside, its teeth stand outward."""
    with at(x, y, z, turn, 0, lean):
        half = lambda q: wide / 2 * (.16 + .84 * S(math.pi * min(1, max(0, q))) ** .55); deep = lambda q: thick / 2 * (.30 + .70 * S(math.pi * min(1, max(0, q))) ** .5)
        def G(q, r, s): a = D(lerp(a0, a1, q)); rad = R + half(q) * r; return np.array([deep(q) * s, C(a) * rad, S(a) * rad])
        n = max(4, round(R * D(a1 - a0) / (wide * .9))) if not b.FAR else max(3, round((a1 - a0) / 24)); qs = np.linspace(0, 1, 2 * n + 1 if not b.FAR else n + 1)
        ring = ((-1, .30), (-.55, 1), (.62, .92), (1, .42), (1, -.42), (.62, -.92), (-.55, -1), (-1, -.30)); loft([[tuple(G(q, r * .97, s * .97)) for r, s in ring][::-1] for q in qs], "stone2" if b.FAR else "night", soft=24)
        if b.FAR: [patch(lambda u, v, s=s: G(u if s < 0 else 1 - u, lerp(-.55, .62, v), s * lerp(1, .92, v)), "stone", .1, nu=n + 1, nv=2, tone=1) for s in (-1, 1)]; patch(lambda u, v: G(1 - u, -1, lerp(-.3, .3, v)), "cyan", .1, nu=n + 1, nv=2); return
        turn_ = lambda s, f: (lambda u, v: f(u if s < 0 else 1 - u, v)); dice = b.dice
        for i in range(n):
            q0, q1 = i / n + .004, (i + 1) / n - .004; big = half((q0 + q1) / 2) * 2
            for s in (-1, 1):
                side = turn_(s, lambda u, v: G(lerp(q0, q1, u), lerp(-.55, .62, v), s * lerp(1, .92, v))); k_ = (i * 7 + seed) % 5
                if k_ == 1 and big > 3 * size: patch(side, "stone2", .05 * size, .05, .05); patch(part_of(side, .06, .94, .06, .20), "pale stone", .5 * size, .08 * size, 0); patch(part_of(side, .06, .94, .80, .94), "pale stone", .5 * size, .08 * size, 0); rows_of_windows(part_of(side, .06, .94, .24, .76), max(2, round(big * .3 / (1.5 * size))), .8 * size, .75 * size, .8 * size, .6, "night")
                elif k_ == 3: patch(side, "night", .03, .01, .05); clad(part_of(side, .05, .95, .05, .95), ("lapis", "old", "gold", "gun2"), 3, 3, th=.22 * size, ch=.05 * size, gap=.12 * size, steps=.3 * size, base=None)
                else: patch(side, "stone", .22 * size, .06 * size, .06 * size, 4, 2); [patch(part_of(side, (j + .2) / 4, (j + .8) / 4, .10, .90), ("pale stone", "stone")[j % 2], (.40 + .25 * dice.random()) * size, .08 * size, 0, 2, 2) for j in range(4)]
                clad(turn_(s, lambda u, v: G(lerp(q0, q1, u), lerp(.62, 1, v), s * lerp(.92, .42, v))), STONE, 1, 1, th=.35 * size, ch=.08 * size, gap=.06 * size, steps=.2 * size, base=None); clad(turn_(-s, lambda u, v: G(lerp(q0, q1, u), lerp(-.55, -1, v), s * lerp(1, .30, v))), STONE, 1, 1, th=.30 * size, ch=.08 * size, gap=.06 * size, steps=.2 * size, base=None)
            patch(lambda u, v: G(lerp(q0, q1, u), 1, lerp(-.42, .42, v)), "stone2", .2 * size, .06, .06, 3, 2); patch(lambda u, v: G(lerp(q1, q0, u), -1, lerp(-.30, .30, v)), "night", .05, .02, 0, 3, 2); patch(lambda u, v: G(lerp(q1, q0, lerp(.06, .94, u)), -1.0, lerp(-.12, .12, v)), "cyan", .12 * size, .03, 0, 3, 2)
            if teeth and i % 2 == seed % 2 and .12 < (q0 + q1) / 2 < .88: q = (q0 + q1) / 2; l = big * (.9 if i % 4 == seed % 4 else .5); w_ = (q1 - q0) * .30; loft([[tuple(G(q + e * w_ * m, 1 + o, s * m * .5)) for e, s in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for o, m in ((-.08, 1), (.10, .92), (l / half(q) * .7, .42), (l / half(q), .06))], "pale stone", soft=16); [patch(lambda u, v, e=e: G(q + e * w_ * 1.02 * (1 if e > 0 else 1), 1.10 + .3 * v, .3 * (u - .5)), "gold", .1, .03, 0) for e in (1,)]
        for s in (-1, 1):
            for r in (-.55, .62): pipe([G(q, r, s * (1.0 if r < 0 else .93)) + np.array([s * .30 * size, 0, 0]) for q in np.linspace(.03, .97, 3 * n)], .16 * size, "gold", 4)
def heart(x, y, z, r, petals=9):
    """What they steer by, and what drives them: a light in a bowl of gold, leaves of stone about it. Its mouth looks behind."""
    with at(x, y, z):
        s = 12 if b.FAR else 36; turned([(.02, 1.5 * r), (.42 * r, 1.36 * r), (.80 * r, .95 * r), (1.0 * r, .35 * r), (1.02 * r, 0), (.92 * r, -.06 * r), (.80 * r, .3 * r)][::-1], "gun2", sides=s)
        if b.FAR: turned([(.86 * r, .1 * r), (.02, .1 * r)], "cyan", sides=10); return
        turned([(.02, .66 * r), (.36 * r, .64 * r), (.80 * r, .5 * r), (.90 * r, .02)][::-1], "ink", sides=s); c.ring_of_light(.50 * r, .84 * r, .40 * r, n=36); c.ring_of_light(0, .38 * r, .30 * r, True, 24)
        [hoop(q * r, (q + .09) * r, e * r, (e + .10) * r, "gold", ch=.02 * r, sides=s) for q, e in ((.90, -.08), (.44, .22))]
        for i in range(petals): a = T * i / petals; o, w_ = np.array([S(a), 0, C(a)]), np.array([C(a), 0, -S(a)]); loft([[tuple(o * r * rad + (0, r * yy, 0) + w_ * r * ww * e + o * r * t) for e, t in ((-1, 0), (0, .07), (1, 0), (0, -.05))][::-1] for rad, yy, ww in ((1.02, .95, .10), (1.14, .50, .26), (1.16, -.05, .22), (1.06, -.55, .10), (1.0, -.80, .02))], "pale stone" if i % 2 else "stone", soft=30)
        for i in range(12): a = D(30 * i + 15); bits(lambda u, v, a=a: (lambda t: (lerp(.98, .62, v) * r * S(t), lerp(.42, 1.15, v) * r, lerp(.98, .62, v) * r * C(t)))(a + .22 * (u - .5) * 2), .22 * r)

def temple():
    """The great one, 380 m high: seven stones stand before and behind one another as in the front of a cathedral, the middle one split from top to bottom with light in the gap; a carved wheel, broken in five, goes round them along the way they fly."""
    tall = lambda h, l, top, mid, low: ((-l, .4), (-l * .55, low), (0, mid), (h * .5, mid * .92), (h * .82, top), (h, .3))
    def side():
        # The middle one, in two halves, hollowed where they face each other.
        for n, (x0, y0, h, l, w, d, z_) in enumerate(((7.4, 6, 238, 196, 6.2, 19, 0), (25, -12, 176, 150, 7.0, 14.5, 0), (43, -34, 122, 112, 6.2, 11.5, 0), (57, -58, 76, 78, 4.8, 8.5, 0))):
            stone(-l, h, tall(h, l, w * .66, w, w * .74), tall(h, l, d * .58, d, d * .70), ((-l, x0 * .72), (0, x0), (h, x0 * .80)), ((-l, y0 - 10), (0, y0), (h, y0 - 16)), courses=(17, 12, 9, 7)[n], size=1.9, th=.8, slit=(5,) if n == 0 else ((1,) if n < 3 else ()), rooms=(1,) if n in (0, 1) else (2,), rows=1, faces=range(8) if n < 1 else (7, 0, 1, 2, 3, 4))
        # What joins them low down and high up, though not all the way: lintels.
        for x0, x1, y0, y1, z0, h_ in ((9, 27, -2, -18, 62, 7), (27, 45, -18, -38, 26, 6), (9, 27, -4, -20, -74, 6), (44, 58, -40, -60, -30, 5), (27, 45, -20, -40, -66, 5)):
            loft([[(x, y + e * 4.2, z0 + f * h_ / 2 - 3 * S(math.pi * t)) for e, f in ((-1, -1), (1, -1), (1.25, .3), (.9, 1), (-.9, 1), (-1.25, .3))] for t, x, y in ((0, x0, y0), (.5, (x0 + x1) / 2, (y0 + y1) / 2), (1, x1, y1))], "stone2", soft=16)
            for e in (-1, 1): F = lambda u, v, e=e: (lambda t: (lerp(x0, x1, t), lerp(y0, y1, t) + e * lerp(5.2, 3.9, v), z0 + lerp(.15, .5, v) * h_ - 3 * S(math.pi * t)))(1 - u if e > 0 else u); rows_of_windows(part_of(F, .12, .88, -.6, .8), 3, 1.0, .8, .8, .7, "night")
        heart(17, -30, -8, 9.0, 9); heart(16, -28, -48, 6.0, 7); heart(35, -48, -10, 5.5, 7)
        [block(x, y, z, 14, 16, 7, "gun2", .5) for x, y, z in ((16, -14, -8), (15, -14, -48), (33, -34, -10))]
        # Pillars of light between the two halves and their neighbours.
        wheel(118, 16, 72, 17, 9, 0, x=15, y=-22, z=6, size=2.4); wheel(122, 196, 262, 18, 9, 1, x=15, y=-22, z=6, size=2.4)
    twice_(side)
    wheel(140, 96, 176, 24, 12, 1, y=-22, z=6, size=2.0); wheel(138, 276, 322, 19, 10, 0, y=-22, z=6, size=2.0); wheel(140, 330, 368, 15, 9, 1, y=-22, z=6, size=2.0)
    # In the gap: a line of light from top to bottom, hung with what they keep.
    for z0 in np.arange(-150, 190, 17.0 if not b.FAR else 60): block(0, 4 - abs(z0) * .03, z0, 1.5, 9 - abs(z0) * .03, 13 if not b.FAR else 50, "cyan", .3); (hoop_at(0, 4 - abs(z0) * .03, z0 + 8.5, 4.6) if not b.FAR else None)
def hoop_at(x, y, z, r):
    with at(x, y, z, tilt=90): hoop(r * .72, r, -.5, .5, "gold", ch=.1, sides=14)
def pilgrim():
    """What brings and takes what little they need, 96 m high and 74 long: three stones, a wheel in two pieces, a floor between them where what it carries stands in the open."""
    t_ = lambda h, l, top, mid, low: ((-l, .12), (-l * .55, low), (0, mid), (h * .5, mid * .9), (h * .82, top), (h, .1))
    stone(-40, 54, t_(54, 40, 1.9, 3.0, 2.0), t_(54, 40, 3.8, 6.4, 4.2), 0, ((-40, 5), (0, 9), (54, 2)), courses=13, size=.66, th=.3, slit=(2, 6), rooms=(1, 7))
    def side():
        stone(-30, 34, t_(34, 30, 1.4, 2.2, 1.5), t_(34, 30, 2.8, 4.6, 3.0), ((-30, 6), (0, 8.6), (34, 7)), ((-30, -8), (0, -5), (34, -12)), courses=9, size=.6, th=.28, slit=(1,), rooms=(2,))
        [loft([[(x, y + e * 1.5, z0 + f * 1.1) for e, f in ((-1, -1), (1, -1), (1.3, .3), (.8, 1), (-.8, 1), (-1.3, .3))] for x, y in ((1.5, 7), (8, -5))], "stone2", soft=16) for z0 in (12, -13)]; heart(4.6, -14, -3.5, 2.6, 9); block(4.6, -9.5, -3.5, 3.6, 8, 2.4, "gun2", .2); block(4.6, -4, -3.5, 2.6, 6, 1.6, "gun", .2)
        [block(3.6 + .1 * i, 1.5 - 4.4 * i, -11.2 + .9 * (i % 2), 3.2, 3.4, 2.6 + 1.6 * (i % 2), m, .25) for i, m in enumerate(("lapis", "old", "gold", "lapis"))]
    twice_(side); wheel(31, 98, 186, 6.4, 3.2, 1, y=-3, z=4, size=.75); wheel(31, 270, 336, 5.4, 2.8, 0, y=-3, z=4, size=.75); wheel(29, 14, 62, 4.6, 2.6, 0, y=-3, z=4, size=.75)
    patch(flat((-6.2, -13, -12.9), (6.2, -13, -12.9), (5.0, 6, -12.9), (-5.0, 6, -12.9)), "stone2", .5, .1, 0); loft([[(-w, y, -13.4), (w, y, -13.4), (w * .7, y, -14.4), (-w * .7, y, -14.4)][::-1] for y, w in ((-13.4, 6.4), (6.4, 5.0))], "stone2", soft=10)
def warder():
    """Those who watch, 42 m high: one keen stone with an eye in it, and half a wheel behind like the horns of a moon."""
    t_ = lambda h, l, top, mid, low: ((-l, .06), (-l * .55, low), (0, mid), (h * .45, mid * .8), (h, .05))
    stone(-19, 23, t_(23, 19, .8, 1.35, .8), t_(23, 19, 1.8, 3.4, 1.9), 0, ((-19, -1), (0, 5), (23, -3)), courses=9, size=.34, th=.14, slit=(2, 6), rooms=())
    def side(): stone(-11, 13, t_(13, 11, .5, .85, .5), t_(13, 11, 1.2, 2.2, 1.2), ((-11, 2.4), (0, 3.2), (13, 2.8)), ((-11, -4), (0, -1), (13, -5.4)), courses=6, size=.3, th=.13, slit=(2,)); heart(1.7, -4.6, .2, 1.05, 8); block(1.7, -2.6, .2, 1.6, 3.4, 1.0, "gun2", .1)
    twice_(side); wheel(14.5, 112, 172, 3.0, 1.5, 1, y=2, z=1, size=.36); wheel(14.5, 190, 250, 2.8, 1.4, 0, y=2, z=1, size=.36); lens(0, 8.9, 1.0, .95)
def thought():
    """One of them, or the thought of one, abroad, 20 m high: a sliver of stone, a second beside it, and a ring's worth of carving about a small light."""
    t_ = lambda h, l, mid: ((-l, .04), (-l * .5, mid * .7), (0, mid), (h * .5, mid * .74), (h, .04))
    stone(-8, 12, t_(12, 8, .72), t_(12, 8, 1.7), ((-8, .3), (0, 0), (12, .2)), ((-8, .6), (0, 2.0), (12, -1.6)), courses=8, size=.2, th=.09, slit=(2, 6)); stone(-6, 5.6, t_(5.6, 6, .5), t_(5.6, 6, 1.1), ((-6, 1.1), (5.6, 1.5)), ((-6, -1), (0, -.6), (5.6, -2.4)), courses=5, size=.2, th=.08, slit=(1,)); stone(-4.6, 7.4, t_(7.4, 4.6, .45), t_(7.4, 4.6, 1.0), ((-4.6, -1.1), (7.4, -1.5)), ((-4.6, -1.2), (0, -.8), (7.4, -3.0)), courses=5, size=.2, th=.08, slit=(7,))
    wheel(6.6, 104, 176, 1.5, .8, 1, y=1, z=1, size=.24); wheel(6.6, 214, 268, 1.3, .7, 0, y=1, z=1, size=.24); heart(0, -2.6, -.6, .78, 7)
ALL = {"great": (temple, 380, 440, [(17, -30, -8, 7.2), (16, -28, -48, 4.8), (35, -48, -10, 4.4)], [(0, 6, z, 9, (1, .72, .34)) for z in (-90, 0, 90)]), "pilgrim": (pilgrim, 96, 96, [(4.6, -14, -3.5, 2.1)]), "warder": (warder, 42, 42, [(1.7, -4.6, .2, .85)]), "thought": (thought, 20, 20, [(0, -2.6, -.6, .62)])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"ouranth-{name}", make, metres, long, sys.argv[1], (1, .74, .34), engines, lights[0] if lights else (), (1, .70, .32), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True, seams=.16)
