"""The Velune's ships in space: wings of coloured glass in thin gilded ribs, lit by the lanterns they carry. The body between them slender, of dark lacquer with a strip of amber let in; feelers like a moth's ahead, streamers behind.
python velune_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import hurn_fleet as h_; from hurn_fleet import *
b.RIM, b.HEART, b.HAZE = [1.0, .56, .20], [1.0, .90, .70], [.55, .26, .08]
b.MATS.update({"amber": ((.96, .60, .26), .14, 0, .34, .10), "honey": ((1, .74, .40), .14, 0, .42, .10), "rose": ((.62, .27, .17), .14, 0, .20, .12), "violet": ((.25, .13, .25), .14, .05, .10, .14), "dusk": ((.115, .08, .17), .12, .15, .04, .16), "milk": ((.95, .86, .68), .16, 0, .36, .08), "lead": ((.50, .37, .21), .34, .75, 0, .12), "gold": ((.88, .66, .33), .28, .7, .04, .10),
    "shell": ((.205, .145, .255), .22, .22, 0, .14), "shell2": ((.27, .185, .30), .24, .22, 0, .14), "cream": ((.80, .74, .66), .38, .05, 0, .08), "sea": ((1, .60, .20), .14, 0, .46, .22), "pale": ((.56, .49, .47), .4, .15, 0, .12), "gun": ((.15, .115, .155), .4, .35, 0, .22), "gun2": ((.27, .205, .225), .38, .4, 0, .2), "ink": ((.035, .024, .04), .5, .15, 0, .1), "steel": ((.60, .46, .28), .32, .75, 0, .12), "copper": ((.52, .30, .16), .34, .75, 0, .15), "iron": ((.205, .145, .255), .22, .22, 0, .14),
    "cyan": ((1, .66, .26), .4, 0, .82, .10), "warm": ((1, .74, .38), .5, 0, .62, .2), "cool": ((1, .84, .58), .5, 0, .60, .2), "dimlit": ((.72, .46, .20), .5, 0, .42, 0)})
# (The glass of a wing from its root to its hem: from what a lantern shines through to what the night does.)
HUES = (((1, .79, .46), .42), ((1, .69, .34), .38), ((.95, .56, .24), .32), ((.84, .42, .18), .26), ((.66, .30, .16), .20), ((.46, .20, .17), .15), ((.31, .145, .215), .11), ((.205, .115, .225), .075), ((.125, .08, .17), .045), ((.07, .05, .10), .02)); b.MATS.update({f"glass {n}": (tone, .13, .05, light, .12) for n, (tone, light) in enumerate(HUES)})
def glazed(Q, m, up):
    """A pane that is seen, and shines, on both its sides."""
    G = [np.asarray(Q(u, v), float) for v in (0, .5, 1) for u in (0, .5, 1)]; n = unit(np.cross(G[2] - G[0], G[6] - G[0])); k = b.dice.random() * .16 + .92; F = [(a, a + 1, a + 4, a + 3) for a in (0, 1, 3, 4)]; b.emit([g + n * up for g in G], F, m, soft=80, tone=k); b.emit([g - n * up for g in G], [f[::-1] for f in F], m, soft=80, tone=k)
FORE = (((0, .10), (.12, .22), (.35, .40), (.65, .46), (.88, .36), (1, .20)), ((0, -.20), (.15, -.26), (.40, -.24), (.70, -.16), (.90, -.06), (1, .10)))
HIND = (((0, .16), (.20, .20), (.50, .12), (.80, -.10), (1, -.42)), ((0, -.24), (.20, -.52), (.45, -.74), (.70, -.84), (.88, -.80), (1, -.60)))
KEEN = (((0, .16), (.15, .22), (.40, .10), (.70, -.20), (1, -.62)), ((0, -.16), (.20, -.20), (.45, -.24), (.75, -.42), (1, -.70)))
def wing(x, y, z, span, raised, shape_=FORE, fan=7, rows=6, bend=.16, r=1.0, tint=0, spots=True, droop=0.0):
    """A wing: ribs that spread from its root, thin ones across, and in every field between them a pane of glass, amber where the lanterns shine, dark violet along its hem. `span` how far it reaches, `raised` how steeply (degrees), `shape_` where its two edges lie (a share of the span out, how far ahead)."""
    lead, trail = along(*shape_[0]), along(*shape_[1]); A = D(raised); y_ = lambda u, s: lerp(lead(s), trail(s), u)
    def P(u, s): a = A * (1 - .35 * s) - droop * s; o = bend * S(math.pi * min(1, s * .9 + .05)) + .025 * S(u * math.pi) ; return np.array([x + span * (s * C(A) + .10 * s * s * S(A) - o * S(A) * .5), y + span * y_(u, s), z + span * (s * S(A) - .10 * s * s * C(A) + o * C(A) * .6)])
    if b.FAR:
        for s0, s1, m in ((.02, .40, "honey"), (.40, .74, "amber"), (.74, .97, "violet")):
            for e in (1, -1): patch(lambda u, v, e=e: P(u if e > 0 else 1 - u, lerp(s0, s1, v)), m, .02, 0, 0, 3, 2, .01, tone=1)
        pipe([P(0, s) for s in np.linspace(0, 1, 5)], max(.5, r * .5), "gold", 4); return P
    us = np.linspace(0, 1, fan + 1); us = us ** 1.15; e_ = span * .0022 * r; dice = b.dice
    for i in range(fan):
        cut = np.clip(np.linspace(.03, .985, rows + 1) + np.concatenate([[0], (dice.random(rows - 1) - .5) * .5 / rows, [0]]) + (.35 / rows if i % 2 else 0) * np.concatenate([[0], np.ones(rows - 1), [0]]), 0, .985)
        for j in range(rows):
            s0, s1 = cut[j], cut[j + 1]; mid, across_ = (s0 + s1) / 2, (us[i] + us[i + 1]) / 2; hem = max(mid, .62 * across_ + .12 + max(0, across_ - .8) * 1.2 if across_ > .5 else 0, .62 - 2.2 * across_ if across_ < .16 else 0); far = math.hypot((across_ - .42) * .55, mid - (.70 if shape_ is FORE else .62)) if spots else 9
            m = "milk" if far < .045 else ("glass 9" if far < .10 else ("glass 2" if far < .145 else f"glass {int(min(9, max(0, (hem - .10) * 10.5 + tint * .5 + (dice.random() - .5) * 1.1)))}"))
            g = .006; Q = lambda u, v, s0=s0, s1=s1, i=i: P(lerp(us[i] + g, us[i + 1] - g, u), lerp(s0 + g * .7, s1 - g * .7, v)); glazed(Q, m, e_ * .3)
            if j: pipe([P(lerp(us[i], us[i + 1], t), s0) for t in (0, .5, 1)], e_ * 1.0, "lead", 4)
    for i, u in enumerate(us): pipe([P(u, s) for s in np.linspace(0, .99, 13)], e_ * (4.2 if i == 0 else (1.7 if i % 2 else 2.2)), "gold" if i in (0, fan) else "lead", 6 if i == 0 else 4)
    pipe([P(u, .985) for u in np.linspace(0, 1, 9)], e_ * 2.4, "gold", 4)
    # (Where it joins the body: a hinge with gilded clasps.)
    for s in (.03, .10): pipe([P(u, s) + np.array([0, 0, e_]) for u in np.linspace(0, 1, 7)], e_ * 4.0, "gun2", 6)
    for s in np.linspace(.12, .92, 7): q = P(0, s); block(*q, e_ * 10, e_ * 7, e_ * 10, "gold", e_)
    return P
def lantern(x, y, z, r, h=1.5, hang=0.0, mat="honey"):
    """A lantern: eight panes in a gilded cage, a roof over it that turns up at its corners, a drop below; `hang`: how long its chain is."""
    s = 8; ring = lambda k, q: [(x + r * k * C(a), y + r * k * S(a), z + r * q) for a in np.linspace(0, T, s, endpoint=False) + T / 16]
    loft([ring(.62, -h), ring(.92, -h * .3), ring(.92, h * .4), ring(.70, h)], mat, soft=10)
    if b.FAR: loft([ring(1.05, h), ring(.2, h * 1.6)], "gun2", soft=20); return
    loft([ring(.5, h * .92), ring(1.22, h * .98), ring(1.12, h * 1.10), ring(.55, h * 1.42), ring(.22, h * 1.9), ring(.05, h * 2.3)], "shell2", soft=20); loft([ring(.05, -h * 1.75), ring(.20, -h * 1.45), ring(.42, -h * 1.12), ring(.78, -h * 1.04), ring(.72, -h * .92), ring(.4, -h * .9)], "gold", soft=20)
    for k in range(s): a, o = [np.array([ring(q, w)[k]]) [0] for q, w in ((.94, -h * .3), (.94, h * .4))]; pipe([ring(.64, -h)[k], a, o, ring(.72, h)[k]], r * .07, "gold", 4)
    loft([ring(.98, h * .02), ring(1.0, h * .10), ring(.9, h * .10), ring(.9, h * .02)], "gold", soft=20)
    if hang: pipe([(x, y, z + r * h * 2.2), (x, y, z + r * h * 2.2 + hang)], r * .09, "gold", 4)
def plume(points, r, long, n=14):
    """A feeler like a moth's: a bent stem with a comb on each side."""
    p = np.asarray(points, float); f = CubicSpline(np.linspace(0, 1, len(p)), p); horn(points, r, "gold", .9, 12)
    if b.FAR: return
    for i in range(n):
        t = .14 + .80 * i / n; q, w = f(t), unit(f(min(1, t + .02)) - f(t - .02)); side_ = unit(np.cross(w, (0, 0, 1))); l = long * S(math.pi * (.15 + .8 * i / n)) ** .8
        for s in (-1, 1): horn([q, q + side_ * s * l * .5 + w * l * .28 + (0, 0, l * .06), q + side_ * s * l * .85 + w * l * .66], r * .42, "lead", .5, 4)
def bodied(f_rx, f_rz, z, y0, y1, th, size, rows=(3, 2), cols=10, holes=0, amber=.32, small=2.0):
    """Its body: dark lacquer in four long plates with gilded edges, amber let into the upper ones, and between them the machines and the light."""
    n = lambda q, k: (lambda y: q(y) + k)
    with at(0, 0, 0):
        core(y0, y1, lambda y: f_rx(y) * .90, lambda y: f_rz(y) * .90, 0, z, sectors=8, rings=max(5, cols * 2 // 3), dense=.42, light=.34, small=small); L = y1 - y0
        petal(y0, y1, 90, along((y0, 12), (y0 + L * .2, 42), (y1 - L * .25, 40), (y1, 10)), n(f_rx, th), n(f_rz, th * 1.5), 0, z, th=th, rows=rows[0], cols=cols, edge=size, inlay=amber, holes=holes)
        petal(y0 + L * .03, y1 - L * .02, -90, along((y0 + L * .03, 8), (y0 + L * .3, 36), (y1 - L * .25, 34), (y1 - L * .02, 8)), n(f_rx, th), n(f_rz, th * 1.4), 0, z, th=th, rows=rows[1], cols=cols, edge=size, inlay=amber * .7)
        with twice(): petal(y0 + L * .05, y1 - L * .01, along((y0, -4), (y1, -2)), along((y0 + L * .05, 5), (y0 + L * .3, 24), (y1 - L * .3, 22), (y1 - L * .01, 6)), n(f_rx, th * 1.5), n(f_rz, th), 0, z, th=th, rows=rows[1], cols=cols, edge=size, holes=holes)
def streamer(points, w, m="amber"):
    """What trails behind: a ribbon of glass in a gilded hem."""
    p = np.asarray(points, float); f = CubicSpline(np.linspace(0, 1, len(p)), p); g = lambda u, v: f(v) + np.array([1, 0, .25]) * (u - .5) * w * (1 - .75 * v) * (.6 + .4 * S(math.pi * v)); n = 7 if not b.FAR else 2
    for i in range(n): q = part_of(g, 0, 1, i / n + .004, (i + 1) / n - .004); k = ("honey", m, m, "rose", "violet", "violet", "dusk")[i % 7]; patch(q, k, .02 * w, .01 * w, 0, 2, 3, 0); patch(lambda u, v, q=q: q(1 - u, v), k, .02 * w, .01 * w, 0, 2, 3, 0)
    [pipe([g(u, v) for v in np.linspace(0, 1, 12)], .05 * w, "gold", 4) for u in (0, 1)]

def lamplighter():
    """The great one, 430 m: four pairs of wings one behind the other over a body as long as a street, and under it four and twenty lanterns, each as large as a house: what is in them is what they trade in."""
    rx, rz = along((-150, 3), (-120, 9), (-60, 14), (20, 16), (90, 14), (135, 9), (165, 3.4)), along((-150, 3), (-120, 7), (-60, 11), (20, 12.5), (90, 11), (135, 7.5), (165, 3)); bodied(rx, rz, 0, -150, 165, 1.0, .5, (4, 3), 17, .95, .34, 6)
    with twice():
        for y, span, up, sh, t in ((88, 128, 38, FORE, 0), (38, 104, 20, HIND, 1), (-26, 100, 44, FORE, 2), (-76, 84, 22, HIND, 0)): wing(9, y, 6, span, up, sh, 12, 11, r=1.1, tint=t)
        # Rows of rooms along its flanks, over the lanterns.
        rows_of_windows(lambda u, v: round_(rx(lerp(-96, 128, u)) * .985, rz(lerp(-96, 128, u)) * .985, lerp(-96, 128, u), D(lerp(24, 42, v))), 3, 1.2, 1.1, 1.0, .8)
        # The rack below: a gilded beam on both sides, and lanterns in two rows from it.
        beam = lambda y: np.array([9.5 + 3 * S(math.pi * (y + 130) / 260), y, -15 - 3 * S(math.pi * (y + 130) / 260)]); pipe([beam(y) for y in np.linspace(-118, 128, 16)], .9, "gold", 6)
        for i in range(12): y = -108 + i * 20.4; lantern(*(beam(y) + (0, 0, -15.5)), 6.0, 1.3, 1.5, ("honey", "amber", "honey")[i % 3]); pipe([beam(y), (4, y, -9)], .6, "lead", 5)
        plume([(3, 160, 2), (15, 186, 13), (30, 206, 30), (40, 210, 52)], 1.5, 13, 18); horn([(3, 150, -4), (7, 176, -9), (2, 198, -10)], 2.6, "gold", .6, 10)
        turbine(8.5, -150, 0, 5.4, 38, 3, 14, .8); streamer([(7, -132, 8), (12, -168, 13), (15, -200, 12), (22, -238, 20)], 9); streamer([(12, -116, 2), (24, -150, 2), (34, -180, -4), (40, -214, -3)], 7, "rose")
        lens(3.0, 163, .5, 1.5)
    turbine(0, -156, 7, 4.4, 34, 2, 12, .7)
    # A tower for whoever steers it: three storeys under roofs that turn up.
    for k, (z0, w) in enumerate(((13.5, 7.4), (20.4, 5.6), (26.4, 3.9))):
        with at(0, 104 - k * 1.0, z0, tilt=90): s = 8 if b.FAR else 16; turned([(w, -.5), (w * .96, 4.8)], "gun", sides=s); [rows_of_windows(lambda u, v, a=a: (lambda t: (w * 1.0 * S(t), lerp(.5, 4.4, v), w * 1.0 * C(t)))(D(a + 43 * (u if False else 1 - u))), 2, .8, 1.0, .5, .9) for a in range(0, 360, 45)]; turned([(w * .8, 4.7), (w * 1.42, 5.1), (w * 1.30, 5.7), (w * .95, 6.5), (w * .7, 7.6)][::1], "shell2", sides=s); hoop(w * 1.36, w * 1.46, 4.9, 5.3, "gold", ch=.05, sides=s)
    lantern(0, 101, 37.5, 2.6, 1.5)
def barge():
    """The trader, 92 m: one pair of great wings and one of small ones, eight lanterns in its rack. What lies at the candle."""
    rx, rz = along((-34, 1), (-26, 2.6), (-8, 4.4), (12, 4.6), (26, 3.0), (36, 1)), along((-34, .9), (-26, 2.2), (-8, 3.6), (12, 3.8), (26, 2.6), (36, .9)); bodied(rx, rz, 0, -34, 36, .35, .16, (3, 2), 9, .45, .34, 1.5)
    with twice():
        wing(2.6, 13, 2.2, 27, 64, FORE, 10, 10, r=1.3, bend=.12); wing(2.8, -5, 1.6, 21, 46, HIND, 9, 8, r=1.3, tint=1)
        rows_of_windows(lambda u, v: round_(rx(lerp(-20, 26, u)) * .985, rz(lerp(-20, 26, u)) * .985, lerp(-20, 26, u), D(lerp(24, 42, v))), 2, .6, .55, .45, .8); pipe([(3.4, y, -5.2) for y in (-20, 0, 24)], .28, "gold", 6)
        for i in range(4): y = -15 + i * 11.6; lantern(3.4, y, -10.1, 2.0, 1.3, .5, ("honey", "amber", "honey", "honey")[i]); pipe([(3.4, y, -5.2), (1.4, y, -2.8)], .2, "lead", 5)
        plume([(1, 34.6, .6), (3.6, 41, 4), (7, 45.6, 9), (9, 46, 14)], .42, 3.6, 13); horn([(.8, 32, -1), (2, 38.6, -2.4), (.6, 43.6, -2.6)], .7, "gold", .6, 9); turbine(2.4, -34, 0, 1.55, 11, 2, 12, .8); streamer([(1.8, -30, 2), (3, -38, 3.4), (4.4, -46, 3.2), (6.4, -56, 5.4)], 2.4)
    with at(0, 21, 3.6, tilt=90): turned([(2.0, -.2), (1.9, 2.0)], "gun", sides=12); [rows_of_windows(lambda u, v, a=a: (lambda t: (2.0 * S(t), lerp(.1, 1.8, v), 2.0 * C(t)))(D(a + 58 * (1 - u))), 2, .4, .5, .25, .9) for a in range(0, 360, 60)]; turned([(1.6, 1.9), (2.9, 2.1), (2.6, 2.5), (1.5, 3.0), (.4, 4.6), (.05, 6.2)], "shell2", sides=14); hoop(2.76, 2.96, 2.0, 2.2, "gold", ch=.03, sides=14)
def lamp_():
    """Where their folk travel, 56 m: a long lantern of a body, glass from end to end, and four wings half folded over it."""
    rx, rz = along((-20, .9), (-14, 2.6), (-2, 3.7), (10, 3.2), (20, 1.0)), along((-20, .9), (-14, 2.8), (-2, 4.1), (10, 3.4), (20, 1.0)); core(-20, 20, lambda y: rx(y) * .86, lambda y: rz(y) * .86, sectors=8, rings=6, dense=.2, light=.2, small=1.0); out = lambda f, k: (lambda y: f(y) + k)
    if b.FAR: loft([[tuple(round_(rx(y), rz(y), y, a)) for a in np.linspace(T, 0, 10, endpoint=False)] for y in (-19, -8, 4, 19)], "honey", soft=60)
    else:
        for i in range(18):
            for j in range(15): a0, a1, y0, y1 = 20 * i, 20 * (i + 1), lerp(-17, 17, j / 15), lerp(-17, 17, (j + 1) / 15); patch(lambda u, v: round_(rx(lerp(y0, y1, v)), rz(lerp(y0, y1, v)), lerp(y0, y1, v), D(a1 + (a0 - a1) * u)), f"glass {int(min(6, abs(j - 7) * .55 + b.dice.random() * 1.6))}", .10, .04, .16, 2, 2)
            pipe([round_(rx(y) + .12, rz(y) + .12, y, D(20 * i)) for y in np.linspace(-19.5, 19.5, 12)], .13 if i % 3 == 0 else .06, "gold", 4)
        for y in np.linspace(-17, 17, 10): pipe([round_(rx(y) + .14, rz(y) + .14, y, a) for a in np.linspace(0, T, 25)], .15 if y % 2 else .10, "gold", 4)
    petal(-20, 20.6, 90, along((-20, 10), (-8, 34), (8, 32), (20.6, 8)), out(rx, .4), out(rz, .6), th=.28, rows=3, cols=7, edge=.13); petal(-19, 20, -90, along((-19, 10), (-8, 30), (8, 28), (20, 8)), out(rx, .4), out(rz, .6), th=.28, rows=2, cols=7, edge=.13)
    with twice():
        wing(1.8, 8, 3.0, 22, 52, FORE, 9, 9, r=1.3, tint=0); wing(2.0, -4, 2.4, 17, 28, HIND, 8, 7, r=1.3, tint=1); plume([(.8, 19.6, .6), (2.6, 24, 3), (4.8, 27, 6.4), (6, 27.2, 9.6)], .30, 2.4, 11); turbine(1.5, -20.4, 0, .95, 6.4, 2, 11, .7); streamer([(1.2, -18, 1.4), (2, -23, 2.2), (3, -28, 2.0), (4.4, -34, 3.4)], 1.5)
    [lantern(0, y, -7.4, .85, 1.3, .6) for y in (-8, 0, 8)]
def guard():
    """Those who watch, 40 m: narrow wings swept back like a hawk moth's, a keen dark body, a lens under its brow, three stings."""
    rx, rz = along((-15, .5), (-8, 1.6), (2, 1.9), (10, 1.2), (17, .3)), along((-15, .5), (-8, 1.3), (2, 1.5), (10, 1.0), (17, .3)); bodied(rx, rz, 0, -15, 17, .16, .08, (2, 1), 7, 0, .30, .8)
    with twice():
        wing(1.2, 6, .6, 21, 16, KEEN, 8, 9, r=1.3, tint=2, bend=.10); wing(1.2, -2, .3, 12, -14, KEEN, 6, 6, r=1.4, tint=0, bend=.06); horn([(.9, 9, -.5), (1.9, 15, -1.2), (1.1, 22.4, -1.4)], .42, "gold", .5, 10); horn([(1.6, 3, 1.0), (4.6, 9, 1.7), (6.0, 17, 1.3)], .5, "iron", .35, 11); plume([(.4, 16, .5), (1.4, 18.4, 1.8), (2.8, 19.4, 3.6)], .16, 1.2, 8); turbine(1.1, -15, 0, .82, 4.6, 2, 11, .7); streamer([(.8, -13, .9), (1.5, -17, 1.5), (2.4, -21, 1.3)], .9, "rose")
    lens(0, 13.5, .9, .42); horn([(0, -11, 1.2), (0, -17, 3.0), (0, -24, 3.6)], .5, "gold", .7, 10)
def moth():
    """One of them, abroad for the evening, 17 m: four wings of glass, a small furred body, a lantern held before it."""
    rx, rz = along((-6, .2), (-3, .8), (1, .95), (4, .6), (6, .2)), along((-6, .2), (-3, .75), (1, .9), (4, .6), (6, .2)); f = shape(rx, rz, sharp=1.0); core(-6, 6, lambda y: rx(y) * .9, lambda y: rz(y) * .9, sectors=6, rings=4, dense=.3, light=.4, small=.4)
    petal(-6, 6, 90, along((-6, 12), (-2, 60), (3, 56), (6, 14)), lambda y: rx(y) + .06, lambda y: rz(y) + .10, th=.08, rows=2, cols=6, edge=.045, inlay=.3); petal(-6, 6, -90, along((-6, 12), (-2, 50), (3, 46), (6, 14)), lambda y: rx(y) + .06, lambda y: rz(y) + .10, th=.08, rows=2, cols=5, edge=.045, mats=("shell2", "shell"))
    with twice(): wing(.5, 1.6, .5, 9.4, 32, FORE, 8, 7, r=1.7, tint=0); wing(.5, -.8, .3, 7.2, 12, HIND, 7, 6, r=1.7, tint=1); plume([(.3, 5.6, .3), (1.1, 7.2, 1.2), (2.0, 8.0, 2.6)], .10, .9, 8); turbine(.42, -6, 0, .32, 1.9, 1, 9, .6)
    lantern(0, 5.0, -2.0, .55, 1.25, .5)
def candle():
    """The candle, 340 m high: a stalk of lacquer and amber, four leaves of glass with lanterns along their hems for the ships to lie over, and at its head the great light. Berths as plan.js QUAY has them."""
    R = along((-168, .8), (-140, 3.6), (-110, 5.4), (0, 5.0), (110, 5.4), (128, 7.4), (136, 5))
    with at(0, 0, 0, tilt=90):
        core(-150, 128, lambda y: R(y) * .88, lambda y: R(y) * .88, sectors=8, rings=16, dense=.36, light=.34, small=5)
        for y0, y1 in ((-166, -112), (-110, -50), (-46, 14), (18, 76), (80, 132)):
            for j in range(4): petal(y0, y1, 45 + 90 * j, along((y0, 12), (y0 + 12, 36), (y1 - 12, 34), (y1, 12)), lambda y: R(y) + 1.0, lambda y: R(y) + 1.0, th=.5, rows=2, cols=7, edge=.24, inlay=.34, holes=.8)
        for y in (-111, -48, 16, 78): hoop(R(y), R(y) + 2.0, y - 1.2, y + 1.2, "gold", ch=.3, sides=10 if b.FAR else 28)
    for z0, k in ((134, 1.0), (145, .82)):
        with at(0, 0, z0, tilt=90): s = 10 if b.FAR else 24; w = 10 * k; turned([(w * .8, -1), (w, 0), (w * .96, 7)], "gun", sides=s); [rows_of_windows(lambda u, v, a=a: (lambda t: (w * 1.0 * S(t), lerp(.8, 6.6, v), w * 1.0 * C(t)))(D(a + 43 * (1 - u))), 3, 1.0, 1.1, .5, .88) for a in range(0, 360, 45)]; turned([(w * .8, 6.9), (w * 1.5, 7.4), (w * 1.36, 8.3), (w * .98, 9.4), (w * .7, 11)], "shell2", sides=s); hoop(w * 1.44, w * 1.54, 7.1, 7.7, "gold", ch=.1, sides=s)
    lantern(0, 0, 163, 6.4, 1.2)
    for z0, g in ((-96, -1), (-32, 1), (32, -1), (96, 1)):
        with at(0, 0, z0, 0 if g > 0 else 180):
            # (A leaf: two wings laid flat, foot to foot, under where the ship lies; lanterns on stems along its hem.)
            for s in (-1, 1):
                with at(0, 6, -21.5, 90 if s > 0 else 90): wing(6 if s > 0 else 6, 0, 0, 50, 3, (((0, .10), (.2, .30), (.6, .84), (1, .92)), ((0, -.10), (.2, -.30), (.6, -.84), (1, -.92))), 12, 10, r=1.3, bend=-.03, tint=1) if s > 0 else None
            pipe([(0, 5, -34), (0, 14, -25), (0, 34, -22.4), (0, 56, -21)], 1.2, "gold", 7)
            for x in (-1, 1): pipe([(x * 2, 5, -32), (x * 18, 20, -24.4), (x * 36, 40, -22), (x * 45, 54, -21)], .8, "gold", 6)
            for x, y in ((-44, 57), (-26, 58), (-9, 58.6), (9, 58.6), (26, 58), (44, 57)): pipe([(x, y - 1, -21), (x * 1.02, y + 3, -18), (x * 1.02, y + 3.4, -12)], .32, "gold", 5); lantern(x * 1.02, y + 3.4, -9.4, 1.3, 1.3)
ALL = {"great": (lamplighter, 430, 450, [(8.5, -150, 0, 4.4), (0, -156, 7, 3.6)], [(s * 14, y, -30, 9, (1, .60, .22)) for s in (-1, 1) for y in (90, 30, -30, -90)]), "barge": (barge, 92, 102, [(2.4, -34, 0, 1.3)], [(0, y, -9, 4, (1, .60, .22)) for y in (16, -12)]), "lamp": (lamp_, 56, 62, [(1.5, -20.4, 0, .8)], [(0, 0, 0, 4.6, (1, .62, .26))]), "guard": (guard, 40, 46, [(1.1, -15, 0, .68)]), "moth": (moth, 17, 17, [(.42, -6, 0, .27)], [(0, 5, -2, 1.0, (1, .62, .26))]), "candle": (candle, 344, 344, [], [(0, 0, 163, 11, (1, .62, .26))])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"velune-{name}", make, metres, long, sys.argv[1], (1, .54, .16), engines, lights[0] if lights else (), (1, .58, .20), shines=(.62, .36, .16), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True, seams=.10)
