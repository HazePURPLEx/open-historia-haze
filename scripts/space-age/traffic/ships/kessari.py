"""The Kessari's traffic: a market that flies. Traders with a dome of brass and bales on their deck, small round tugs that pull whatever will hang on a chain, stalls under awnings, a caravan of lit houses, and the tower of galleries they all come to.
python kessari.py <public/space-age/fleet-ships> [which] [quick]"""
import sys; from hullwork import *; import importlib.util
_s = importlib.util.spec_from_file_location("great", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../ship-looks/kessari.py")); great = importlib.util.module_from_spec(_s); _s.loader.exec_module(great); eye, engine = great.eye, c.engine
b.MATS.update({"cloth": ((0, 0, 0), .85, 0, 0, 0), "warm": ((1, .60, .22), .5, 0, .72, .25), "lit": ((1, .52, .14), .5, 0, .95, .05), "linen": ((.74, .63, .46), .9, 0, 0, .1), "madder": ((.50, .17, .10), .85, 0, 0, .14), "teal": ((.10, .34, .36), .8, 0, 0, .14), "ochre": ((.70, .46, .16), .85, 0, 0, .14), "wood": ((.36, .22, .13), .7, 0, 0, .25)})
BRONZE, SAND, CLOTHS = ("white", "white", "grey", "pale"), ("sand", "sand", "pale"), ("cloth", "madder", "teal", "ochre", "linen", "cloth")
pick = lambda names: names[int(b.dice.integers(len(names)))]
def dome(x, y, z, r, h=.8, ribs=10, mat="gold", lit=True):
    """A low dome of brass on a drum of lit windows, with a point on it."""
    with at(x, y, z, tilt=90):
        turned([(r, -.02), (r, .34 * r)], "warm" if lit else "white", sides=24)
        for i in range(0 if b.FAR else 16): a = math.radians(i * 22.5); block(math.sin(a) * r, .17 * r, math.cos(a) * r, .13 * r, .34 * r, .13 * r, "brass", .02)
        line = [(r * 1.12 * math.cos(t), .34 * r + r * h * math.sin(t)) for t in np.linspace(0, math.pi / 2 * .97, 4 if b.FAR else 9)]; hoop(r * .98, r * 1.18, .30 * r, .42 * r, "brass", sides=28); turned(line, mat, sides=28, soft=60)
        if not b.FAR: [pipe([(math.sin(a) * q * 1.02, y_, math.cos(a) * q * 1.02) for q, y_ in line], .035 * r, "brass", 5) for a in np.radians(np.arange(0, 360, 360 / ribs))]
        turned([(.10 * r, (.34 + h) * r - .04 * r), (.13 * r, (.42 + h) * r), (.04 * r, (.52 + h) * r), (.02 * r, (.85 + h) * r), (.0, (.86 + h) * r)], "brass", sides=10)
def crescent(points, w, mats=SAND, rim="brass", n=22):
    """A horn of plates along a bent line, widest a third of the way, brass along its edges; closed on the left by `twice`."""
    p = np.asarray(points, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); f = CubicSpline(d / d[-1], p); g = f.derivative(); size = lambda t: w * (.35 + .65 * math.sin(math.pi * min(1, t * .8 + .22))) * (1 - max(0, t - .55) ** 1.5 * 2.9) + .03
    def P(u, t): o = f(t); way = unit(g(t)); up = unit(np.array([0, 0, 1.]) - way * way[2]); side_ = np.cross(way, up); a = u * 2 * math.pi; k = size(t); return o + side_ * math.cos(a) * k + up * math.sin(a) * k * .62
    if b.FAR: [patch(lambda u, v, i=i, j=j: P((i + 1 - u) / 4, (j + v) / 4), mats[0], .02, tone=1) for i in range(4) for j in range(4)]; return
    loft([[tuple(P(k / 10, t) * 1.0) for k in range(10)] for t in np.linspace(0, 1, n)], "deep", soft=60)
    for i in range(4): clad(lambda u, v, i=i: P((i + 1 - u) / 4, .01 + .97 * v), mats, 1, 9, base=None, nu=4, nv=4, th=w * .07, gap=.05)
    for u in (0, .5): pipe([P(u, t) + (P(u, t) - f(t)) * .10 for t in np.linspace(.0, .99, 26)], w * .075, rim, 6)
    for t in (.12, .34, .58): hoop_ = [tuple(f(t) + (P(k / 14, t) - f(t)) * 1.14) for k in range(14)]; pipe([*hoop_, hoop_[0]], w * .08, rim, 5)
def bale(x, y, z, w, l, h, mat=None):
    """Goods in cloth, with ropes round them."""
    mat = mat or pick(CLOTHS); block(x, y, z + h / 2, w, l, h, mat, min(w, l, h) * .5)
    if not b.FAR: [block(x, y + q * l, z + h / 2, w * 1.03, .06 * l + .03, h * 1.02, "wood", .02) for q in (-.25, .25)]; block(x, y, z + h / 2, .06 * w + .03, l * 1.03, h * 1.04, "wood", .02)
def awning(x0, x1, y0, y1, z, sag=.35, slope=.5, mats=("cloth", "linen"), strips=6):
    """Cloth on poles, in strips, hanging a little between them."""
    P = lambda u, v: np.array([x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z - sag * math.sin(math.pi * u) * .6 - slope * abs(2 * u - 1) ** 2]); n = 2 if b.FAR else strips
    for i in range(n):
        Q = part_of(P, 0, 1, i / n, (i + 1) / n); patch(Q, mats[i % len(mats)], .05, .01, 0, 7 if not b.FAR else 2, 2, .02); patch(lambda u, v, Q=Q: Q(1 - u, v) - np.array([0, 0, .06]), mats[i % len(mats)], .02, .01, 0, 7, 2, .02)
        if not b.FAR:
            for u in (0, 1): q = [P(u, (i + k) / n) for k in (0, 1)]; dn = np.array([0, 0, -.32]); f = flat(q[0] + dn, q[1] + dn, q[1], q[0]) if u else flat(q[1] + dn, q[0] + dn, q[0], q[1]); patch(f, mats[(i + 1) % len(mats)], .03, .01, 0)
def string(p, q, n, drop=.8, r=.13):
    """Lanterns on a line between two points."""
    p, q = np.asarray(p, float), np.asarray(q, float); f = lambda t: p + (q - p) * t - np.array([0, 0, drop * 4 * t * (1 - t)]); b.FAR or pipe([f(t) for t in np.linspace(0, 1, 12)], .035, "wood", 4)
    for i in range(1, n): o = f(i / n); block(*(o - (0, 0, r * 1.2)), r * 1.5, r * 1.5, r * 2.1, "lit", r * .6)
def gallery(r, y, lit=True, wide=1.25, awnings=0):
    """Seen along its axis: a balcony with a rail, a lit storey behind it."""
    turned([(r, y - .55 * r), (r * wide, y - .1 * r), (r * wide, y), (r * .98, y)], "white", sides=36); hoop(r * wide * .97, r * wide * 1.03, y - .06 * r, y + .05 * r, "brass", sides=36)
    if lit: turned([(r * 1.005, y + .05 * r), (r * 1.005, y + .42 * r)], "warm", sides=30)
    if b.FAR: return
    for i in range(24): a = math.radians(i * 15); block(math.sin(a) * r * 1.01, y + .24 * r, math.cos(a) * r * 1.01, .09 * r, .4 * r, .09 * r, "brass" if i % 3 == 0 else "grey", .02); block(math.sin(a) * r * wide, y + .12 * r, math.cos(a) * r * wide, .025 * r, .22 * r, .025 * r, "brass", .01)
    pipe([(math.sin(a) * r * wide, y + .23 * r, math.cos(a) * r * wide) for a in np.linspace(0, 2 * math.pi, 41)], .022 * r, "brass", 5)

def trader():
    B = Body([(-16.5, oval(2.6, 1.0, 2.4, 2.6)), (-13, oval(3.6, 1.6, 3.3, 2.8)), (-3, oval(4.2, 1.2, 4.0, 2.8)), (7, oval(3.7, 1.2, 3.4, 2.6)), (13, oval(2.0, 1.7, 1.9, 2.2)), (16.6, oval(.75, 2.4, -.2, 2)), (18, oval(.25, 3.0, -1.6, 2))]); B.core("deep")
    with twice():
        B.skin(-16.4, 17, .42, 1, BRONZE, 4, 11, th=.09, gap=.05); B.skin(-16.4, 17, .30, .42, SAND, 1, 9, th=.16, gap=.05); B.skin(6.4, 17, 0, .30, BRONZE, 2, 5, th=.08); B.skin(-12, 6.4, 0, .30, ("wood", "wood", "grey"), 3, 12, th=.05)
        [B.rail(-16.2, 17.2, s, .12, "brass", .18) for s in (.30, .42)]; B.panes(-14.8, 10, .49, 26, .5, .016, "warm", .12, "brass", .25); B.panes(-11, 6, .60, 13, .4, .014, "warm", .12, "brass", .3)
        for y in (-13, -7, -1, 5, 10.5): B.belt(y, .3, .2, "brass", .42, 1, 8)
        crescent([(3.6, -14.6, -.6), (7.4, -9.5, -.2), (8.6, -2, 0), (6.6, 6.5, .2), (4.6, 12.4, .5)], 1.35)
        for y, x in ((-10.5, 6.9), (-3.0, 8.4), (3.0, 7.6)): block((x + 3.8) / 2, y, -.3, x - 3.2, .8, .55, "grey", .08); block((x + 3.8) / 2, y, -.3, .4, 1.1, .8, "brass", .04)
        with at(2.0, -17.0, -.6): engine(1.35, 2.4, 10, 2)
        for x in (3.9,): [block(x, y, 1.75, .12, .12, 1.4, "brass", .02) for y in np.arange(-6.8, 7.3, 1.4)]; pipe([(x, -6.8, 2.4), (x, 0, 2.4), (x, 7, 2.4)], .07, "brass", 5)
    # Goods on its deck, as they came.
    for y in np.arange(-6.0, 6.6, 1.75):
        x = -2.9
        while x < 2.6: w = .9 + 1.1 * b.dice.random(); h = .8 + .9 * b.dice.random(); bale(x + w / 2, y, 1.15, w * .94, 1.55, h); (b.dice.random() < .5) and bale(x + w / 2 + .1, y + .1, 1.15 + h, w * .7, 1.15, .7); x += w
    awning(-3.6, 3.6, .8, 6.4, 5.0); [block(x, y, 2.9, .13, .13, 3.6, "brass", .02) for x in (-3.5, 3.5) for y in (1.0, 6.2)]
    dome(0, -11.6, 1.2, 3.0, .72); [string((s * 3.1, -9.4, 3.2), (s * 3.3, 1.0, 4.4), 8) for s in (-1, 1)]; dome(0, -15.0, 1.0, 1.1, 1.0, 8, "white", False)
    pipe([(0, -7.6, 1.2), (0, -7.6, 6.0)], .13, "brass", 8); lamp(0, -7.6, 6.4, .5, "lit", "brass", 1.2); string((0, -7.6, 5.9), (0, 6.3, 5.1), 9, .9); pipe([(0, 16.6, 2.2), (0, 18.6, 3.6), (0, 19.0, 5.0), (0, 18.0, 5.7), (0, 17.2, 5.0)], .24, "brass", 8); lamp(0, 17.3, 4.0, .6, "lit", "brass", 1.2)

def tug():
    B = Body([(-3.4, oval(1.1, 1.0, 1.0)), (-1.8, oval(1.9, 1.75, 1.7)), (.4, oval(2.0, 1.85, 1.8)), (2.2, oval(1.5, 1.4, 1.4)), (3.0, oval(1.0, .95, .95))]); B.core("deep")
    with twice():
        B.skin(-3.4, 3.0, 0, 1, BRONZE, 5, 4, th=.09, gap=.05); B.skin(-1.2, .8, .44, .60, "cloth", 1, 1, th=.13); [B.belt(y, .22, .22, "brass", 0, 1, 10) for y in (-2.6, .9)]; B.panes(-2.2, .6, .36, 4, .55, .035, "warm", .15, "brass", .1)
        with at(2.5, -1.8, -.6): engine(.62, 1.9, 8, 2)
        block(2.0, -.9, -.6, .8, .7, .4, "grey", .05); pipe([(1.2, 2.4, -.9), (1.8, 3.6, -1.2), (1.4, 4.6, -.9)], .13, "brass", 6)
    with at(0, 3.25, 0, turn=180): eye(1.15)
    dome(0, -.4, 1.62, .8, .8, 8); string((0, -.4, 3.0), (0, -3.4, 1.0), 3, .1); y = -3.6
    # What hangs on its chain.
    for i, (w, l, h) in enumerate(((1.9, 1.9, 1.7), (1.5, 1.6, 1.9), (1.8, 1.5, 1.2))):
        pipe([(0, y, -.2), (0, y - .7, -.35), (0, y - 1.3, -.2)], .09, "deep", 5); y -= 1.2 + l / 2; x, z = (-.35, .3, .1)[i], (0, -.4, .3)[i]; bale(x, y, z - h / 2, w, l, h, ("cloth", "ochre", "teal")[i]); [block(x, y + q, z, w * 1.08, .12, h * 1.1, "brass", .03) for q in (-l / 2 + .1, l / 2 - .1)]; y -= l / 2

def stall():
    """A shop on a raft: whoever wants something comes alongside."""
    with at(tilt=90): turned([(.3, -1.5), (2.2, -.9), (3.7, -.1), (3.8, .12), (.02, .14)], "grey", sides=8, soft=20); hoop(3.62, 3.95, -.14, .22, "brass", sides=8); turned([(.02, -2.1), (.8, -1.9), (.95, -1.3), (.4, -1.2)], "lit", sides=12)
    awning(-3.3, 3.3, -2.5, 2.5, 3.6, .5, .9, ("cloth", "linen"), 6); awning(-1.7, 1.7, 2.2, 4.0, 2.7, .2, .4, ("cloth", "ochre"), 3)
    for x in (-3.1, 3.1): [block(x, y, 1.5, .13, .13, 3.0, "brass", .02) for y in (-2.3, 2.3)]; string((x, -2.3, 2.7), (x, 2.3, 2.7), 5, .3, .15)
    for i in range(9): a = i / 9 * 6.28; r = 1.9 + .5 * b.dice.random(); w = .6 + .6 * b.dice.random(); bale(math.sin(a) * r, math.cos(a) * r, .14, w, w * .9, .5 + .7 * b.dice.random())
    block(0, 0, .75, 1.6, 1.0, 1.2, "wood", .08); lamp(0, 0, 2.2, .3, "lit", "brass")
    with twice():
        with at(2.9, -3.1, -.7): engine(.5, 1.6, 8, 2)

def caravan():
    """Houses on a chain: folk who travel together."""
    for i, (y, r) in enumerate(((8.6, 2.9), (0, 3.3), (-8.6, 3.0))):
        B = Body([(y - r * 1.12, oval(r * .5, r * .42, r * .46)), (y - r * .7, oval(r * .9, r * .75, r * .8)), (y, oval(r, r * .8, r * .9)), (y + r * .7, oval(r * .9, r * .75, r * .8)), (y + r * 1.12, oval(r * .5, r * .42, r * .46))]); B.core("deep")
        with twice(): B.skin(y - r * 1.1, y + r * 1.1, .0, .34, SAND, 2, 6, th=.09, gap=.05); B.skin(y - r * 1.1, y + r * 1.1, .56, 1, BRONZE, 3, 6, th=.09, gap=.05); B.panes(y - r * .86, y + r * .86, .45, 11, .56, .055, "warm", .02, "brass", .15); B.rail(y - r * .95, y + r * .95, .36, .10, "brass", .16); B.rail(y - r * .95, y + r * .95, .545, .10, "brass", .16); B.skin(y - r * .5, y + r * .5, .60, .72, "cloth", 1, 1, th=.14)
        dome(0, y, r * .74, r * .55, .8, 10, "gold" if i == 1 else "white"); [string((s * r * .5, y - r * .7, r * .95), (s * r * .5, y + r * .7, r * .95), 5, .4, .14) for s in (-1, 1)]
        if i: pipe([(0, y + r * 1.0, -.2), (0, y + r * 1.0 + 1.6, -.2)], .55, "deep", 10); [hoop_at(0, y + r * 1.12 + k, -.2, .72) for k in (.1, .6, 1.1)]
    with at(0, 12.1, -.2, turn=180): eye(1.2)
    with twice():
        with at(3.0, -10.6, -1.5): engine(1.05, 4.2, 10, 3)
        block(2.4, -8.6, -1.5, 1.4, 1.6, .7, "grey", .08); crescent([(2.6, -10.8, .8), (5.4, -5, 1.0), (5.2, 4, .9), (3.4, 10.6, .6)], .62)
def hoop_at(x, y, z, r):
    with at(x, y, z): hoop(r * .8, r, 0, .26, "brass", sides=16)

def watch():
    """Those who keep order: two crescents round one great lamp."""
    B = Body([(-5.6, oval(1.0, .8, .8)), (-3.4, oval(1.7, 1.3, 1.3)), (.2, oval(1.6, 1.25, 1.2)), (2.6, oval(1.2, 1.1, 1.1))]); B.core("deep")
    with twice():
        B.skin(-5.6, 2.6, 0, 1, ("blue", "white", "white", "grey"), 5, 4, th=.09, gap=.05); [B.belt(y, .22, .2, "brass", 0, 1, 10) for y in (-3.6, -.6, 2.0)]; B.panes(-3.2, .8, .32, 5, .55, .04, "warm", .14, "brass", .1)
        crescent([(1.2, -4.6, 0), (3.9, -2.4, .3), (4.6, 2.2, .2), (2.9, 7.4, 0)], .85); crescent([(.8, -3.6, -1.0), (2.2, -1.6, -2.2), (2.4, 2.2, -2.5), (1.4, 5.2, -2.3)], .5, ("blue", "blue", "teal"))
        with at(1.0, -6.0, 0): engine(.78, 1.8, 8, 2)
        block(2.9, -1.2, .2, 2.0, .7, .4, "grey", .05)
    with at(0, 2.9, 0, turn=180): eye(1.25)
    dome(0, -1.4, 1.05, .8, .8, 8); crescent([(0, -4.2, .9), (0, -5.4, 2.8), (0, -7.4, 4.4)], .45, ("blue", "blue", "teal"))

def quay():
    """The tower of galleries. In half lengths of the game: berths at -30, -10, 10 and 30, ten to one side or the other."""
    with at(tilt=90):
        turned([(.05, -47), (.5, -44), (1.6, -41), (2.5, -36), (2.7, -20), (2.4, 0), (2.7, 20), (2.4, 34), (1.8, 38)], "white", sides=32)
        for y in np.arange(-34, 37, 2.4 if not b.FAR else 9): hoop(2.4, 2.98, y, y + .3, "brass", sides=28)
        if not b.FAR:
            for y in np.arange(-33.2, 36, 2.4):
                for a in np.arange(0, 360, 30): (b.dice.random() < .62) and pane(lambda u, v, a=a, y=y: (lambda t: (2.74 * math.sin(t), y + 1.1 * v, 2.74 * math.cos(t)))(math.radians(a + 9 * u)), "warm", .06)
        for y, r in ((-38, 2.6), (-20, 3.6), (0, 4.2), (20, 3.6), (36.5, 3.2)): gallery(r, y); gallery(r * .86, y + 2.0, True, 1.2)
    dome(0, 0, 39.4, 2.9, .9, 12); lamp(0, 0, 45.6, .8, "lit", "brass", 1.3); lamp(0, 0, -47.6, 1.0, "lit", "brass", 1.3)
    for z, a0 in ((0, 40), (20, 100), (-20, 10)):
        for a in (a0, a0 + 180):
            with at(0, 0, z, a): awning(-2.2, 2.2, 3.6, 6.6, 2.6, .3, .5, ("cloth", "linen") if a0 != 100 else ("teal", "linen"), 5); block(0, 5.0, -.35, 4.6, 3.6, .3, "wood", .05); [block(x, 6.4, 1.1, .12, .12, 2.6, "brass", .02) for x in (-2.0, 2.0)]; [bale(-1.6 + i * .95, 5.6, -.2, .8, .9, .6 + .5 * b.dice.random()) for i in range(4)]
    for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            low = -7.4; armoured(-1.7, 1.7, 2.3, 9.2, low - .8, low, ("wood", "wood", "grey"), 1.6, "tbrlf", .06); P = lambda q: [(math.sin(t) * q, 10 + math.cos(t) * q * .52, 0) for t in np.linspace(0, 2 * math.pi, 9)[:-1]]
            loft([[(x, y, low - 1.0) for x, y, _ in P(6.6)], [(x, y, low - .15) for x, y, _ in P(8.4)], [(x, y, low) for x, y, _ in P(8.4)]], "wood", soft=20); ring = [(x, y, low + .1) for x, y, _ in P(8.45)]; pipe([*ring, ring[0]], .26, "brass", 6)
            for x, y, _ in P(8.0): block(x, y, low + 1.0, .16, .16, 1.9, "brass", .02); lamp(x, y, low + 2.2, .30, "lit", "brass", 1.2)
            top = P(8.0); [string((*top[i][:2], low + 1.8), (*top[(i + 1) % 8][:2], low + 1.8), 5, .4, .14) for i in range(8)]
            for i in range(7): bale(-5.4 + i * 1.8 + .4 * b.dice.random(), 10 + (1.6 if i % 2 else -1.6), low, 1.2, 1.3, .8 + .8 * b.dice.random())
            for x in (-1.4, 1.4): pipe([(x, 2.4, low - 5.6), (x * 1.6, 6.0, low - 3.4), (x * 2.2, 9.6, low - 1.0)], .30, "brass", 8); pipe([(x, 2.5, low + 11), (x * 2.0, 7.0, low + 4.6), (x * 3.4, 12.6, low + .2)], .09, "brass", 5)

ALL = {"trader": (trader, 104, 37, [(2.0, -16.4, -.6, .95)], [(0, 17.3, 4.0, 1.7, (1, .42, .10)), (0, -7.6, 6.4, 1.5, (1, .42, .10))]), "tug": (tug, 38, 16, [(2.5, -1.4, -.6, .44)], [(0, 3.4, 0, 2.2, (1, .46, .12))]), "stall": (stall, 36, 8, [(2.9, -2.8, -.7, .36)], [(0, 0, 2.2, 1.6, (1, .42, .10)), (0, 0, -1.7, 1.8, (1, .42, .10))]), "caravan": (caravan, 74, 27, [(3.0, -9.9, -1.5, .74)], [(0, 12.3, -.2, 2.2, (1, .46, .12))]), "watch": (watch, 34, 15.4, [(1.0, -5.5, 0, .55)], [(0, 3.1, 0, 2.3, (1, .46, .12))]), "quay": (quay, 300, 94, [], [(0, 0, 45.6, 4, (1, .42, .10)), (0, 0, -47.6, 4, (1, .42, .10)), *[(s * 7, 10 * w, z - 5, 2.2, (1, .42, .10)) for z, w in ((-30, -1), (-10, 1), (10, -1), (30, 1)) for s in (-1, 1)]])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"kessari-{name}", make, metres, long, sys.argv[1], (1, .5, .14), engines, lights[0] if lights else (), (1, .42, .10))
