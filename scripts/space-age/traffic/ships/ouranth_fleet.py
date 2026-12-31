"""The Ouranth's ships in space: standing stones. Pale stone in large quiet faces, carved in a few places only, gold in its joints, and in the heart of each a small sun. The great one is a front of tall stones in a broken wheel; the trader a row of gates on a floor like a lying moon; the watch a crescent with a lance; a single one of them a drop that hangs in a ring.
python ouranth_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import liss_fleet as k; from liss_fleet import *
b.RIM, b.HEART, b.HAZE = [1.0, .66, .24], [1.0, .93, .74], [.55, .34, .10]
b.MATS.update({"stone": ((.86, .82, .735), .50, .02, 0, .035), "stone2": ((.735, .69, .605), .58, .02, 0, .04), "pale stone": ((.90, .87, .80), .42, .02, 0, .03), "old": ((.40, .355, .295), .78, .02, 0, .16), "night": ((.105, .095, .10), .5, .15, 0, .2), "lapis": ((.05, .085, .20), .30, .25, .02, .2), "gold": ((.88, .66, .32), .30, .75, .03, .10),
    "gun": ((.19, .165, .15), .5, .35, 0, .22), "gun2": ((.31, .27, .225), .5, .35, 0, .2), "ink": ((.03, .026, .026), .6, .15, 0, .1), "steel": ((.60, .50, .34), .34, .75, 0, .12), "copper": ((.46, .32, .17), .36, .7, 0, .15), "shell": ((.90, .87, .80), .42, .02, 0, .03), "shell2": ((.735, .69, .605), .58, .02, 0, .04), "sun": ((1, .92, .74), .4, 0, .80, .02), "cut": ((.40, .355, .30), .8, 0, 0, .06),
    "cyan": ((1, .76, .36), .5, 0, .80, .14), "warm": ((1, .82, .52), .5, 0, .60, .2), "cool": ((1, .86, .60), .5, 0, .62, .2), "dimlit": ((.70, .55, .30), .5, 0, .40, 0)})
STONE = ("stone", "stone", "pale stone", "stone", "stone2", "stone")
def curve(q): return q if callable(q) else (along(*q) if isinstance(q, (tuple, list)) else (lambda v: q))
# The corners of a stone cut across: (to the side, ahead), from its ridge ahead round to starboard.
CUT = ((0, 1), (.74, .46), (1, 0), (.74, -.46), (0, -1), (-.74, -.46), (-1, 0), (-.74, .46))
def stone(foot, head, w, d, x=0, y=0, courses=9, size=1.0, mats=STONE, slit=(), rooms=(), rows=2, th=.5, gilt=True, faces=range(8), carved=()):
    """A standing stone from height `foot` to `head`: `w` half as wide and `d` half as deep as it is at every height, `x` and `y` where its middle lies. In a few large quiet blocks with hardly a line between them; `carved`: the blocks that are worked in relief; gold let into its ridges; `slit`: the faces a line of light runs up in, `rooms`: those with windows."""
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
            if n in carved and lu > 3 * size: patch(Q, mats[-2], lift * .2, .06 * size, .03 * size, 2, 3); relief(Q, size, lift)
            else: patch(Q, mats[int(kinds[n] * len(mats))], lift, .10 * size, .035 * size, 2, 5); grain(Q, lift, size, (i + n) % 5 == 1)
        # (Bands of gold where one length of it stands on the next.)
        for q in [cut[n + e] for n in carved for e in (0, 1) if n + e < courses]: patch(part_of(F, .0, 1, q - .10 * size / (head - foot) * 4, q + .10 * size / (head - foot) * 4), "gold", th * 1.55, .05 * size, 0)
    if gilt: [pipe([E(i, v) + np.array([CUT[i][0], CUT[i][1], 0]) * th * .7 for v in np.linspace(.02, .98, 18)], .17 * size, "gold", 4) for i in (0, 4)]
    return E
def raised(Q, up): return lambda u, v: np.asarray(Q(u, v), float) + unit(np.cross(np.subtract(Q(1, v), Q(0, v)), np.subtract(Q(u, 1), Q(u, 0)))) * up
def grain(Q, lift, size, written=False):
    """A quiet face from close by: hairlines where its blocks meet, and on a few of them a line of signs."""
    lu, lv = c.length(Q)
    if b.FAR or lu < 1.6 * size: return
    O, n = raised(Q, lift), max(1, round(lv / (5.5 * size)))
    for j in range(1, n): v = j / n; pane(part_of(O, .03, .97, v - .035 * size / lv, v + .035 * size / lv), "cut", .03 * size)
    for j in range(n): u = .5 if j % 2 else .34; lu > 4 * size and pane(part_of(O, u - .035 * size / lu, u + .035 * size / lu, j / n + .004, (j + 1) / n - .004), "cut", .03 * size)
    if written: script(O, size)
def relief(Q, size, lift):
    """What they carve, where they carve: a row of tall doors with round heads, one laid on the other, a thread of light in the innermost."""
    lu, lv = c.length(Q); many = max(1, round(lu / (3.4 * size)))
    for j in range(many):
        N = part_of(Q, (j + .10) / many, (j + .90) / many, .06, .94)
        for k_, (e, o, m) in enumerate(((0, lift * .35, "stone"), (.15, lift * .75, "pale stone"), (.29, lift * 1.0, "night"))):
            q = lambda u, v, e=e: N(.5 + (u - .5) * (1 - 2 * e) * (1 if v < .72 else math.sqrt(max(.0004, 1 - ((v - .72) / .28) ** 2))), e * .35 + v * (1 - e * .60))
            patch(q, m, o + .08 * size * k_, .06 * size, 0, 2, 9)
        patch(lambda u, v: N(.5 + (u - .5) * .10, .20 + .52 * v), "cyan", lift + .24 * size, .02 * size, 0)
def script(Q, size, side_=.12):
    """What they write on it: one line of signs from top to bottom, cut in, each a hand high beside so large a stone."""
    lu, lv = c.length(Q); g = .42 * size
    if b.FAR or lu < 2.2 * size: return
    for i in range(int(lv * .7 / (g * 1.7))):
        v = .15 + i * g * 1.7 / lv; k_ = b.dice.integers(4); u = side_
        for du, dv, w_, h_ in (((0, 0, 1, .22), (0, .5, .22, .5)), ((0, 0, .25, 1), (.45, .3, .5, .22)), ((0, .7, 1, .22), (.35, 0, .25, .6)), ((0, 0, .9, .2), (0, .4, .9, .2)))[k_]: pane(part_of(Q, u + du * g / lu, u + (du + w_) * g / lu, v + dv * g / lv, v + (dv + h_) * g / lv), "cut", .03 * size)
def wheel(R, a0, a1, wide, thick, seed=0, x=0, y=0, z=0, turn=0, lean=0, size=1.0, teeth=(), carved=(), long=1.6, even=False):
    """A piece of a carved wheel that stands along the way it flies, from a0 to a1 (degrees, 0 ahead, 90 above): `wide` from its inner to its outer rim, narrow at both ends. Its light runs along the inside, its teeth stand outward."""
    with at(x, y, z, turn, 0, lean):
        half = lambda q: wide / 2 if even else wide / 2 * (.16 + .84 * S(math.pi * min(1, max(0, q))) ** .55); deep = lambda q: thick / 2 if even else thick / 2 * (.30 + .70 * S(math.pi * min(1, max(0, q))) ** .5)
        def G(q, r, s): a = D(lerp(a0, a1, q)); rad = R + half(q) * r; return np.array([deep(q) * s, C(a) * rad, S(a) * rad])
        n = max(4, round(R * D(a1 - a0) / (wide * long))) if not b.FAR else max(3, round((a1 - a0) / 24)); qs = np.linspace(0, 1, 2 * n + 1 if not b.FAR else n + 1)
        ring = ((-1, .30), (-.55, 1), (.62, .92), (1, .42), (1, -.42), (.62, -.92), (-.55, -1), (-1, -.30)); loft([[tuple(G(q, r * .95, s * .90)) for r, s in ring][::-1] for q in qs], "stone2" if b.FAR else "night", soft=24)
        if b.FAR: [patch(lambda u, v, s=s: G(u if s < 0 else 1 - u, lerp(-.55, .62, v), s * lerp(1, .92, v)), "stone", .1, nu=n + 1, nv=2, tone=1) for s in (-1, 1)]; patch(lambda u, v: G(1 - u, -1, lerp(-.3, .3, v)), "cyan", .1, nu=n + 1, nv=2); return
        turn_ = lambda s, f: (lambda u, v: f(u if s < 0 else 1 - u, v)); dice = b.dice
        for i in range(n):
            q0, q1 = i / n + .004, (i + 1) / n - .004; big = half((q0 + q1) / 2) * 2
            for s in (-1, 1):
                side = turn_(s, lambda u, v: G(lerp(q0, q1, u), lerp(-.55, .62, v), s * lerp(1, .92, v))); k_ = (i * 7 + seed) % 5
                if i in carved: patch(side, "stone2", .05 * size, .05, .05, 4, 2); [patch(part_of(side, (j + .14) / 5, (j + .86) / 5, .12, .88), "stone", .34 * size, .08 * size, 0, 2, 2) for j in range(5)]; [patch(part_of(side, (j + .40) / 5, (j + .60) / 5, .26, .74), "gold", .48 * size, .04 * size, 0) for j in range(5)]
                else: patch(side, "stone" if (i + seed) % 4 else "pale stone", .45 * size, .10 * size, .03 * size, 7, 4); grain(side, .45 * size, size * .8, i % 3 == 1)
                clad(turn_(s, lambda u, v: G(lerp(q0, q1, u), lerp(.62, 1, v), s * lerp(.92, .42, v))), STONE, 1, 1, th=.35 * size, ch=.08 * size, gap=.06 * size, steps=.2 * size, base=None); clad(turn_(-s, lambda u, v: G(lerp(q0, q1, u), lerp(-.55, -1, v), s * lerp(1, .30, v))), STONE, 1, 1, th=.30 * size, ch=.08 * size, gap=.06 * size, steps=.2 * size, base=None)
            patch(lambda u, v: G(lerp(q0, q1, u), 1, lerp(-.42, .42, v)), "stone2", .2 * size, .06, .06, 3, 2); patch(lambda u, v: G(lerp(q1, q0, u), -1, lerp(-.30, .30, v)), "night", .05, .02, 0, 3, 2); patch(lambda u, v: G(lerp(q1, q0, lerp(.06, .94, u)), -1.0, lerp(-.12, .12, v)), "cyan", .12 * size, .03, 0, 3, 2)
            if i in teeth: q = (q0 + q1) / 2; l = big * .9; w_ = (q1 - q0) * .22; loft([[tuple(G(q + e * w_ * m, 1 + o, s * m * .5)) for e, s in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for o, m in ((-.08, 1), (.10, .92), (l / half(q) * .7, .42), (l / half(q), .06))], "pale stone", soft=16); [patch(lambda u, v, e=e: G(q + e * w_ * 1.02 * (1 if e > 0 else 1), 1.10 + .3 * v, .3 * (u - .5)), "gold", .1, .03, 0) for e in (1,)]
        for q0, q1 in ((-.004, .018), (.982, 1.004)): loft([[tuple(G(q, r * 1.03, s * 1.05)) for r, s in ring][::-1] for q in (q0, q1)], "gold", soft=20)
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

def sun(x, y, z, r, rays=12):
    """The light in the heart of it: a globe in three rings of gold, one within the other, none in the same way."""
    with at(x, y, z):
        s = 10 if b.FAR else 28; turned([(max(.001, r * S(t)), -r * C(t)) for t in np.linspace(0, math.pi, 6 if b.FAR else 14)], "sun", sides=s)
        for k_, (turn, tilt) in enumerate(((0, 90), (70, 30), (-55, 55))):
            with at(0, 0, 0, turn, tilt): R = r * (1.42 + .26 * k_); hoop(R, R + .14 * r, -.07 * r, .07 * r, "gold", ch=.02 * r, sides=14 if b.FAR else 44); [block(S(a) * (R + .07 * r), 0, C(a) * (R + .07 * r), .20 * r, .26 * r, .20 * r, "gold", .04 * r) for a in np.linspace(0, T, rays // 2 + 1)[:-1]] if not b.FAR else 0
def temple():
    """The great one, 380 m high: seven stones stand before and behind one another as in the front of a cathedral, the middle one split from top to bottom with light in the gap; a wheel, broken in five, goes round them along the way they fly, and before the gap, in the heart of it, hangs a small sun."""
    tall = lambda h, l, top, mid, low: ((-l, .4), (-l * .55, low), (0, mid), (h * .5, mid * .92), (h * .82, top), (h, .3))
    def side():
        # The middle one, in two halves, hollowed where they face each other.
        for n, (x0, y0, h, l, w, d, z_) in enumerate(((7.4, 6, 238, 196, 6.2, 19, 0), (25, -12, 176, 150, 7.0, 14.5, 0), (43, -34, 122, 112, 6.2, 11.5, 0), (57, -58, 76, 78, 4.8, 8.5, 0))):
            stone(-l, h, tall(h, l, w * .66, w, w * .74), tall(h, l, d * .58, d, d * .70), ((-l, x0 * .72), (0, x0), (h, x0 * .80)), ((-l, y0 - 10), (0, y0), (h, y0 - 16)), courses=(9, 7, 5, 4)[n], size=1.9, th=.8, slit=(5,) if n == 0 else (), rooms=(1,) if n == 0 else (), carved=((3, 6), (3,), (2,), ())[n], faces=range(8) if n < 1 else (7, 0, 1, 2, 3, 4))
        # What joins them low down and high up, though not all the way: lintels.
        for x0, x1, y0, y1, z0, h_ in ((9, 27, -2, -18, 62, 7), (27, 45, -18, -38, 26, 6), (9, 27, -4, -20, -74, 6), (44, 58, -40, -60, -30, 5), (27, 45, -20, -40, -66, 5)):
            loft([[(x, y + e * 4.2, z0 + f * h_ / 2 - 3 * S(math.pi * t)) for e, f in ((-1, -1), (1, -1), (1.25, .3), (.9, 1), (-.9, 1), (-1.25, .3))] for t, x, y in ((0, x0, y0), (.5, (x0 + x1) / 2, (y0 + y1) / 2), (1, x1, y1))], "stone2", soft=16)
            for e in (-1, 1): F = lambda u, v, e=e: (lambda t: (lerp(x0, x1, t), lerp(y0, y1, t) + e * lerp(5.2, 3.9, v), z0 + lerp(.15, .5, v) * h_ - 3 * S(math.pi * t)))(1 - u if e > 0 else u); rows_of_windows(part_of(F, .12, .88, -.6, .8), 3, 1.0, .8, .8, .7, "night")
        heart(17, -30, -8, 9.0, 9); heart(16, -28, -48, 6.0, 7); heart(35, -48, -10, 5.5, 7)
        [block(x, y, z, 14, 16, 7, "gun2", .5) for x, y, z in ((16, -14, -8), (15, -14, -48), (33, -34, -10))]
        # Pillars of light between the two halves and their neighbours.
        wheel(118, 16, 72, 17, 9, 0, x=15, y=-22, z=6, size=2.2, carved=(2,)); wheel(122, 196, 262, 18, 9, 1, x=15, y=-22, z=6, size=2.2, carved=(2,))
    twice_(side)
    wheel(140, 96, 176, 24, 12, 1, y=-22, z=6, size=2.0, carved=(2, 3), teeth=(1, 4)); wheel(138, 276, 322, 19, 10, 0, y=-22, z=6, size=2.0, carved=(1,)); wheel(140, 330, 368, 15, 9, 1, y=-22, z=6, size=2.0, carved=(1,)); sun(0, 34, 8, 12, 16)
    # In the gap: a line of light from top to bottom, hung with what they keep.
    for z0 in np.arange(-150, 190, 17.0 if not b.FAR else 60): block(0, 4 - abs(z0) * .03, z0, 1.5, 9 - abs(z0) * .03, 13 if not b.FAR else 50, "cyan", .3); (hoop_at(0, 4 - abs(z0) * .03, z0 + 8.5, 4.6) if not b.FAR else None)
def hoop_at(x, y, z, r):
    with at(x, y, z, tilt=90): hoop(r * .72, r, -.5, .5, "gold", ch=.1, sides=14)
def pilgrim():
    """What brings and takes what little they need, 96 m long: a temple without walls. Five gates of standing stones one behind another on a floor bent like the moon on its back; in the middle gate the light, in the others what it carries, in urns of gold and blue."""
    deep = along((-48, .2), (-36, 3.0), (0, 5.4), (36, 3.0), (48, .2)); w = along((-48, .3), (-34, 6.4), (0, 9.4), (32, 6.0), (48, .3)); z = lambda y: 18 * (y / 48) ** 2 - 14
    # The floor: a crescent of a few great blocks, its underside round, a line of light along its keel.
    P = lambda y, a: np.array([C(D(a)) * w(y), y, z(y) + (S(D(a)) * deep(y) if a < 0 else 0)]); cuts = np.linspace(-48, 48, 10 if not b.FAR else 5)
    loft([[tuple(P(y, a) * (.97, 1, 1) - (0, 0, .15)) for a in np.linspace(-180, 0, 9)][::-1] for y in np.linspace(-47.8, 47.8, 21 if not b.FAR else 7)], "stone2", soft=30)
    for i in range(len(cuts) - 1):
        for a0, a1 in ((-180, -128), (-128, -96), (-84, -52), (-52, 0)): patch(lambda u, v, i=i: P(lerp(cuts[i], cuts[i + 1], v), lerp(a1, a0, u)), "pale stone" if (i + (a0 > -90)) % 3 == 0 else "stone", .24, .08, .03, 4, 4) or grain(lambda u, v, i=i: P(lerp(cuts[i], cuts[i + 1], v), lerp(a1, a0, u)), .24, .8, i % 3 == 1 and a0 in (-180, -52)) if not b.FAR else patch(lambda u, v, i=i: P(lerp(cuts[i], cuts[i + 1], v), lerp(a1, a0, u)), "stone", .1, tone=1, nu=2, nv=2)
        patch(lambda u, v, i=i: P(lerp(cuts[i], cuts[i + 1], .03 + .94 * v), lerp(-86, -94, u)), "gold", .30, .05, 0, 2, 4)
        patch(lambda u, v, i=i: (lerp(-1, 1, u) * w(lerp(cuts[i], cuts[i + 1], v)) * .96, lerp(cuts[i], cuts[i + 1], v), z(lerp(cuts[i], cuts[i + 1], v)) + .02), "stone2" if i % 2 else "stone", .22, .06, .03, 2, 4)
    for s in (-1, 1): pipe([(s * (w(y) + .12), y, z(y) + .05) for y in np.linspace(-47, 47, 40 if not b.FAR else 8)], .20 if not b.FAR else .5, "gold", 5)
    # The gates.
    for k_, (y, h, x) in enumerate(((-29, 15, 3.8), (-15, 21, 4.8), (0, 27, 7.2), (15, 21, 4.8), (29, 15, 3.8))):
        z0 = z(y); wide = 1.15 + .025 * h
        for s in (-1, 1): stone(z0 - .3, z0 + h, along((z0 - .3, wide * 1.1), (z0 + h, wide * .78)), along((z0 - .3, wide * 1.5), (z0 + h, wide * 1.0)), along((z0 - .3, s * x), (z0 + h, s * x * .80)), y, courses=3, size=.55, th=.20, carved=(1,) if k_ == 2 else ())
        # Its lintel: one block, longer than the gate, turned up at both ends.
        L = x * .8 + wide * 1.9; line = lambda x_: z0 + h + 1.5 * (x_ / L) ** 2; xs = np.linspace(-L, L, 9 if not b.FAR else 4); hh = lambda x_: (1.35 + .02 * h) * (1 - .55 * (x_ / L) ** 2); dd = lambda x_: wide * 1.35 * (1 - .35 * (x_ / L) ** 2)
        loft([[(x_, y + e * dd(x_), line(x_) + f * hh(x_)) for e, f in ((-.86, 0), (.86, 0), (1, .25), (1, .85), (.86, 1), (-.86, 1), (-1, .85), (-1, .25))] for x_ in xs], "pale stone", soft=30)
        if not b.FAR: [pipe([(x_, y + e * (dd(x_) + .04), line(x_) + hh(x_) * .55) for x_ in xs], .13, "gold", 4) for e in (-1, 1)]
        if k_ == 2: sun(0, y, z0 + 13.5, 2.35)
        else:
            for x_, r in ((-1.7, 1.25), (1.7, 1.25)):
                with at(x_, y, z0 + .3, tilt=90): turned([(.5 * r, 0), (.6 * r, .15 * r), (1.0 * r, 1.2 * r), (1.02 * r, 1.9 * r), (.72 * r, 2.7 * r), (.44 * r, 2.95 * r), (.56 * r, 3.2 * r), (.02, 3.45 * r)], "lapis" if (k_ + (x_ > 0)) % 2 else "gold", sides=10 if b.FAR else 24); hoop(.98 * r, 1.09 * r, 1.4 * r, 1.62 * r, "gold", ch=.03, sides=24) if not b.FAR else 0
    twice_(lambda: (heart(3.0, -35, z(-35) - 3.6, 1.8, 9), block(3.0, -30, z(-30) - 3.2, 2.2, 6, 1.6, "stone2", .3)))
def warder():
    """Those who watch, 42 m: a crescent of white stone with its horns ahead, one lance of stone through the middle of it, and where they cross the light that sees."""
    R = 15; half = lambda q: 3.5 * S(math.pi * min(1, max(0, q))) ** .8 + .10; ang = lambda q: D(lerp(62, 298, q)); thick = lambda q: .35 * half(q) + .08
    # (`q` from its upper horn round behind to its lower one; `r` from its inner to its outer edge; both edges keen.)
    G = lambda q, r, s: np.array([thick(q) * s * (1 - r * r) ** .5 if abs(r) < 1 else 0, C(ang(q)) * (R - 1.3 * half(q) + half(q) * r) + 5, S(ang(q)) * (R - 1.3 * half(q) + half(q) * r)])
    n = 12 if not b.FAR else 5; loft([[tuple(G(q, r, s)) for r, s in ((-.97, 0), (-.5, .9), (.5, .9), (.97, 0), (.5, -.9), (-.5, -.9))][::-1] for q in np.linspace(0, 1, 2 * n + 1)], "stone2", soft=20)
    for i in range(n):
        q0, q1 = i / n + .0015, (i + 1) / n - .0015
        for s in (-1, 1):
            for r0, r1 in ((-1, -.34), (-.28, 1)): Q = lambda u, v, s=s, r0=r0, r1=r1, q0=q0, q1=q1: G(lerp(q0, q1, u if s < 0 else 1 - u), lerp(r0, r1, v), s); patch(Q, "gold" if r0 == -1 and i % 3 == 1 else ("pale stone" if i % 2 else "stone"), .12, .05, .02, 5, 5) or (r0 == -.28 and grain(Q, .12, .5, i % 4 == 1)) if not b.FAR else patch(Q, "stone", .06, nu=3, nv=3, tone=1)
            pipe([G(q, -.31, s) + (s * .06, 0, 0) for q in np.linspace(q0, q1, 5)], .09, "cyan", 4) if not b.FAR else 0
    pipe([G(q, -1, 0) for q in np.linspace(.02, .98, 40 if not b.FAR else 9)], .12, "gold", 5)
    # The lance.
    with at(0, 0, 0, tilt=-90): stone(-22, 20, along((-22, .05), (-6, 1.25), (4, 1.5), (13, .9), (20, .12)), along((-22, .05), (-6, 1.05), (4, 1.3), (13, .8), (20, .1)), 0, 0, courses=5, size=.34, th=.13, carved=(2,))
    twice_(lambda: (block(1.5, -7, 0, 1.6, 5.5, .7, "stone2", .15), heart(2.5, -9.6, 0, 1.0, 8)))
    sun(0, 6.2, 0, 2.1)
def thought():
    """One of them, or the thought of one, abroad, 20 m high: a drop of white stone that hangs in a ring, a small sun in its breast."""
    R = 7.6; n = 9 if not b.FAR else 5
    for i in range(n): wheel(R, 360 * i / n + 1.5 + 90, 360 * (i + 1) / n - 1.5 + 90, 1.15 if i else 1.6, .62, i % 2, size=.16, long=3.2, carved=(0,) if i in (0, 3, 6) else (), even=True)
    f = along((-10, .03), (-6.4, .55), (-1.5, 1.9), (1.6, 2.05), (4.4, 1.2), (6.0, .3)); g = lambda z: f(z) * 1.25
    for s in (-1, 1):
        # (Two halves, a hand's breadth apart, the light between them.)
        H = lambda a, z: np.array([s * (.16 + C(D(a)) * f(z) * .72), S(D(a)) * g(z), z]); zs = (-9.8, -4.6, .4, 3.4, 5.9)
        loft([[tuple(H(a, z) * (.97, .97, 1)) for a in np.linspace(-90, 90, 9)][::s] for z in np.linspace(-9.8, 5.9, 12 if not b.FAR else 6)], "stone2", soft=30)
        for j in range(4):
            for a0, a1 in ((-90, -18), (-18, 18), (18, 90)): patch(lambda u, v, j=j, a0=a0, a1=a1: H(lerp(a0, a1, u if s > 0 else 1 - u), lerp(zs[j], zs[j + 1], v)), "stone" if a0 == -18 else "pale stone", .07, .04, .02, 5, 5) or grain(lambda u, v: H(lerp(a0, a1, u if s > 0 else 1 - u), lerp(zs[j], zs[j + 1], v)), .07, .26, a0 == 18 and j == 2) if not (a0 == -18 and j == 1) else relief(lambda u, v: H(lerp(a0, a1, u if s > 0 else 1 - u), lerp(zs[1], zs[2], v)), .22, .06)
        pipe([H(90, z) for z in np.linspace(-9.6, 5.8, 20)], .07, "gold", 4); pipe([H(-90, z) for z in np.linspace(-9.6, 5.8, 20)], .07, "gold", 4)
    block(0, 0, -.4, .16, 3.0, 6, "cyan", .05); sun(0, 3.3, .9, .86, 8); heart(0, -2.6, 0, .74, 7)
ALL = {"great": (temple, 380, 440, [(17, -30, -8, 7.2), (16, -28, -48, 4.8), (35, -48, -10, 4.4)], [(0, 34, 8, 20, (1, .72, .34))] + [(0, 6, z, 9, (1, .72, .34)) for z in (-90, 90)]), "pilgrim": (pilgrim, 96, 96, [(3.0, -35, -8.0, 1.5)], [(0, 0, -.5, 5.5, (1, .72, .34))]), "warder": (warder, 42, 42, [(2.5, -9.6, 0, .8)], [(0, 6.2, 0, 4, (1, .72, .34))]), "thought": (thought, 20, 20, [(0, -2.6, 0, .6)], [(0, 3.3, .9, 1.8, (1, .72, .34))])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"ouranth-{name}", make, metres, long, sys.argv[1], (1, .74, .34), engines, lights[0] if lights else (), (1, .70, .32), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True, seams=.16)
