"""The traffic of those who grow their ships: the Thrum (one brood round one carrier), the Naiun (beasts of a dark sea with light in them), the green Liss (seeds, gourds and beetles of wood and leaf) and the Velune (moths and lanterns).
python grown.py <public/space-age/fleet-ships> [people or ship] [quick]"""
import sys; from hullwork import *
S, C, T = math.sin, math.cos, 2 * math.pi
band = lambda x, w=.12, soft=.1: 1 - smoothly(w, w + soft, abs((x + .5) % 1 - .5))
def ring(R, y, n, a0=0.0): return [(a, np.array([S(a) * R, y, C(a) * R])) for a in np.linspace(0, T, n + 1)[:-1] + a0]
def both(f):
    with twice(): f()

def mantle(P, mats, around, along, t0=.03, t1=.97, u0=0.0, u1=1.0, th=.05, **more):
    """Plates, scales or strips of bark over a body that `limb` gave, between two of its angles."""
    if not b.FAR: [clad(lambda u, v, i=i: P(u0 + (u1 - u0) * (i + 1 - u) / around, t0 + (t1 - t0) * v), mats, 1, along, base=None, nu=3, nv=3, th=th, **{"gap": .05, "steps": .03, **more}) for i in range(around)]
def ribbed(P, cells, ribs, mats, r=.05, rib="rib", th=.03, n=3):
    """A sheet P(u, v) as an insect's wing or a leaf has it: stiff ribs, and between them panes. `cells`: [(four corners as (u, v), material)]; `ribs`: [[(u, v), ...]]."""
    for q, mat in cells:
        f = flat(*[(*c_, 0) for c_ in q]); g = lambda u, v, f=f: P(*f(u, v)[:2]); patch(g, mat, th, .01, .03, n, n, .0); patch(lambda u, v, g=g: g(1 - u, v), mat, th * .5, .01, .03, n, n, .0)
    for i, line in enumerate(ribs): pipe([P(*c_) for c_ in line], r * (1.7 if i == 0 else 1), rib, 5)

# --- The Thrum: wet black and dark purple, plates of bone over red flesh.
BLACK, PURPLE, BONE, FLESH, EMBER = (.075, .06, .085), (.20, .10, .22), (.74, .66, .55), (.42, .07, .06), (1, .16, .06)
def chitin(ribs=9, bone=.0, wet=.16):
    def look(u, v, p): k = band(v * ribs, .06, .12) * .8; h = noise(p, .5); up = smoothly(.1, .8, S(u * T)); c = mixed(mixed(BLACK, PURPLE, h * .8), BONE, bone * up * smoothly(.35, .6, h)); c = mixed(c, FLESH, k * (1 - up * .7)); return (*c, wet + .3 * k + .25 * bone * up, .12, .10 * k)
    return look
raw = lambda u, v, p: (*mixed(FLESH, (.62, .20, .14), noise(p, .8)), .3, 0, .10 + .30 * smoothly(.55, .9, noise(p, 1.3)))
def claw(points, r, look=None, up=(0, 0, 1)): limb(points, lambda t: (r * (1 - t) ** .8 + .015, r * .7 * (1 - t) ** .8 + .015), look or chitin(5, .9), up, 8, 16)
def on_(points, size):
    """For `shell`: how wide, how high and how far up the body is that `limb` makes of these."""
    ys, zs = [q[1] for q in points], [q[2] for q in points]; return lambda y: (*size(float(np.interp(y, ys, np.linspace(0, 1, len(ys)))))[:2], float(np.interp(y, ys, zs)))
def shell(y0, y1, w, h, lift=0.0, mats=(BONE, BLACK), like=None, n=5):
    """Plates over its back, one over the next. `like`(y): how wide, how high and how far up its body is there, for plates that lie close on it."""
    n = 2 if b.FAR else n
    for i in range(n):
        a, e = y1 + (y0 - y1) * i / n, max(min(y0, y1), y1 + (y0 - y1) * (i + (1.25 if like else 1.45)) / n)
        def close(u, v): y = a + (e - a) * v; wide, high, up = like(y); out = 1.035 + .05 * v; return np.array([wide * out * S((u - .5) * 2.5), y - .5 * abs(u - .5), high * out * C((u - .5) * 2.5) + up])
        k = S(math.pi * (.16 + .68 * (i + .5) / n)); skin(close if like else lambda u, v: np.array([w * k * S((u - .5) * 2.5) * (.55 + .45 * v), a + (e - a) * v - .5 * abs(u - .5), h * k * C((u - .5) * 2.5) * (.86 + .22 * v) + lift]), 14, 6, lambda u, v, p: (*mixed(mixed(mats[0], np.array(mats[0]) * .6, noise(p, .6)), mats[1], smoothly(.55, 1, v) * .8 + .5 * band(u * 7, .03, .05) * v), .34, .05, 0), False, True)
def drone_():
    limb([(0, -3.2, .1), (0, -1.4, .3), (0, .8, .2), (0, 2.6, -.1)], spindle(1.05, .8, .42), chitin(7, 0)); shell(-2.8, 2.3, 0, 0, 0, like=on_([(0, -3.2, .1), (0, -1.4, .3), (0, .8, .2), (0, 2.6, -.1)], spindle(1.05, .8, .42)))
    def side():
        claw([(.7, 1.2, -.2), (1.9, 2.4, -.4), (1.6, 4.0, -.7), (.7, 4.9, -.8)], .30); claw([(.9, -.4, .1), (2.4, -.6, .6), (3.0, -2.4, .3)], .24); claw([(.8, -1.4, -.2), (2.0, -2.2, -.7), (2.2, -4.0, -1.4)], .2); bead(.52, 2.0, .28, .15, EMBER, 1)
        skin(lambda u, v: np.array([.5 + 3.0 * v * (.55 + .45 * S(math.pi * u)), .6 - 3.6 * u - 1.0 * v, .7 + .9 * v]), 8, 8, lambda u, v, p: (*mixed((.38, .16, .13), (.15, .07, .12), band(u * 6 + v, .08, .08)), .2, .1, .10), False, True)
    both(side); [limb([(0, -2.6, .1), (0, -4.2, .5), (0, -5.6, 1.5)], spindle(.34, .34, .25), chitin(6, .4), nu=8, nv=14)]; bead(0, -3.2, .0, .4, EMBER, .9)
def mule():
    """It carries a piece of a broken moon home, held in its legs."""
    limb([(0, -8.5, .6), (0, -4, 2.2), (0, 2, 2.4), (0, 7.5, 1.0), (0, 9.5, .2)], spindle(3.0, 2.0, .5), chitin(11, 0)); shell(-7.9, 8.4, 0, 0, 0, like=on_([(0, -8.5, .6), (0, -4, 2.2), (0, 2, 2.4), (0, 7.5, 1.0), (0, 9.5, .2)], spindle(3.0, 2.0, .5)), n=8); rock = lambda u, v: (lambda d: d * (3.5 + 1.0 * noise(d * 2.0) + .5 * noise(d * 5)) * (1, 1.45, .9) + (0, -.6, -2.6))(np.array([S(math.pi * v) * C(u * T), S(math.pi * v) * S(u * T), C(math.pi * v)])); skin(rock, 22, 16, lambda u, v, p: (*mixed((.30, .27, .25), (.17, .15, .145), noise(p, .9)), .9, .05, .6 * smoothly(.80, .9, noise(p, .55)) * 0))
    def side():
        for i, y in enumerate((5.4, 2.4, -.8, -4.0)): claw([(2.0, y, 1.8), (5.0, y + .6, .8), (5.4, y + .2, -2.4), (3.2, y - .2, -5.2)], .52)
        claw([(1.6, 7.5, .6), (3.0, 10.2, .4), (1.2, 12.6, -.4)], .5); [bead(.9 + .3 * i, 7.9 - .5 * i, 1.35, .16, EMBER, 1) for i in range(3)]
    both(side)
    for x in (-1.4, 1.4): limb([(x, -7.4, .9), (x * 1.3, -9.6, .7)], lambda t: (.8 + .1 * t, .8 + .1 * t), raw, nu=12, nv=6); bead(x * 1.28, -9.5, .7, .62, EMBER, .9, 10)
def hunter():
    limb([(0, -5.5, .2), (0, -2, .6), (0, 2.6, .3), (0, 6.4, -.5)], spindle(1.2, .8, .4), chitin(10, .1)); shell(-5, 5.4, 0, 0, 0, like=on_([(0, -5.5, .2), (0, -2, .6), (0, 2.6, .3), (0, 6.4, -.5)], spindle(1.2, .8, .4)), n=7)
    def side(): claw([(.8, .4, .3), (3.4, 1.6, 1.0), (4.2, 5.0, .4), (2.4, 9.0, -.6)], .52); claw([(.8, -1.4, .2), (3.8, -2.6, 1.2), (5.0, -6.6, 1.0)], .44); claw([(.6, -2.2, -.2), (2.2, -4.4, -1.4), (2.4, -8.0, -2.6)], .32); claw([(.4, 4.0, -.6), (.9, 6.6, -1.4), (.4, 8.4, -1.3)], .24); [bead(.46 + .12 * i, 4.6 - .5 * i, .32 + .1 * i, .12, EMBER, 1) for i in range(3)]
    both(side); claw([(0, -3.6, .8), (0, -5.8, 2.6), (0, -8.8, 3.2)], .42); bead(0, -5.5, .2, .5, EMBER, .9)
def hive():
    """The spine their carriers feed at. In half lengths of the game: berths at -30, -10, 10 and 30."""
    limb([(0, 0, -47), (.8, .4, -30), (-.6, .5, -10), (.5, -.6, 10), (-.5, .2, 30), (0, 0, 46)], lambda t: (lambda k: (k, k))((1.1 + 1.5 * S(math.pi * t) ** .6) * (1 + .13 * S(t * 150)) + .7 * band(t * 4 + .1, .1, .2)), chitin(46, .5), (0, 1, 0), 18, 130)
    for i, z in enumerate(np.arange(-40, 41, 4.0)):
        if b.FAR and i % 3: continue
        for a in (.7, 2.4, 3.9, 5.5): o = np.array([S(a + i), C(a + i), 0]); claw([o * 2.0 + (0, 0, z), o * 4.6 + (0, 0, z + 1.6), o * 5.0 + (0, 0, z + 4.4)], .5, None, (.3, .2, 1))
        if i % 2 and not b.FAR: o = np.array([S(i * 1.9), C(i * 1.9), 0]); q = o * 2.3 + (0, 0, z + 1.4); skin(lambda u, v: q + 1.15 * np.array([S(math.pi * v) * C(u * T), S(math.pi * v) * S(u * T), 1.4 * C(math.pi * v)]), 12, 10, lambda u, v, p: (*mixed((.9, .26, .12), (.35, .07, .06), noise(p, 2)), .25, 0, .35))
    for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            for x in (-7, 0, 7): claw([(x * .15, 2, -8.4), (x * .8, 7.5, -8.8), (x * 1.1, 13.5, -6.6), (x * 1.1, 16.4, -2.0)], 1.0, chitin(9, .8)); limb([(x * .2, 1.8, -7.2), (x * .85, 6.0, -7.6), (x, 9.6, -6.6)], lambda t: (.55 - .2 * t, .55 - .2 * t), raw, nu=8, nv=14); bead(x, 9.8, -6.5, .5, EMBER, .8)

# --- The Naiun: dark water, mauve and blue, light from inside.
DEEP, MAUVE, SEA, GLOWS = (.035, .10, .17), (.36, .24, .44), (.10, .34, .46), (.30, .85, 1)
def hide(spots=8, belly=.8, lit=.8):
    def look(u, v, p):
        up = S(u * T); h = noise(p, .5); c = mixed(mixed(DEEP, SEA, h * .7), MAUVE, smoothly(.0, -.9, up) * belly); line = band((u * 2) % 1 + .5 * 0, .025, .03) * smoothly(.05, .2, v) * smoothly(1, .8, v); k = line * .45 * lit; c = mixed(c, GLOWS, k); return (*c, .16, .10, .02 + .9 * k)
    return look
SCALE = ((.15, .32, .42), (.04, .10, .17))
def web(w0, tones=(DEEP, MAUVE)): return lambda u, v, p: (*mixed(mixed(tones[0], tones[1], v * .8 + .2 * noise(p, .8)), GLOWS, .75 * band(u * w0, .03, .05) * (1 - v * .5)), .2, .05, .04 + .55 * band(u * w0, .03, .05) * (1 - v * .6))
def lantern():
    limb([(0, -2.6, 0), (0, -.8, .15), (0, 1.0, .1), (0, 2.4, -.05)], spindle(.72, .95, .62), hide(5)); 
    def side(): skin(lambda u, v: np.array([.45 + 2.1 * v, .9 - 1.9 * u - 1.1 * v * v, -.1 + .5 * S(v * 2.6) * (1 - u * .5)]), 8, 8, web(5), False, True); bead(.55, 1.5, .25, .13, GLOWS, 1)
    both(side); skin(lambda u, v: np.array([0, -2.0 - 1.9 * v - .5 * abs(u - .5), (u - .5) * (1.0 + 2.6 * v)]), 10, 6, web(7), False, True); shell(-2.0, 1.7, .78, 1.0, .12, SCALE); bead(0, 2.35, .1, .3, (.75, 1, .95), 1, 10)
def whale():
    """It carries what they trade in its throat, where it shines."""
    limb([(0, -15, .6), (0, -8, .4), (0, 0, .2), (0, 8, .1), (0, 14.5, -.6)], spindle(3.7, 2.9, .64, 1.15, .05), hide(12, 1.0), nu=22, nv=48); shell(-12.4, 13.2, 0, 0, 0, SCALE, on_([(0, -15, .6), (0, -8, .4), (0, 0, .2), (0, 8, .1), (0, 14.5, -.6)], spindle(3.7, 2.9, .64, 1.15, .05)), 9)
    if not b.FAR: [skin(lambda u, v, i=i: np.array([S(u * T) * (3.45 - abs(i) * .33) * .28 + i * .95, -4 + 12.5 * v, -2.2 - 1.1 * S(math.pi * v) * (1 - .06 * i * i) + C(u * T) * .30]), 8, 24, lambda u, v, p: (*mixed((.16, .42, .52), GLOWS, S(math.pi * v)), .2, 0, .55 * S(math.pi * v) ** .6)) for i in range(-2, 3)]
    def side():
        skin(lambda u, v: np.array([3.0 + 6.6 * v, 5.0 - 3.6 * u - 5.2 * v ** 1.6, -.9 - 1.0 * v + 1.2 * S(v * 3)]), 10, 14, web(5), False, True); skin(lambda u, v: np.array([.2 + 4.8 * v, -13.4 - 2.4 * u * (1 - .5 * v) - 2.6 * v ** 1.7, .6 + .5 * v]), 8, 10, web(5), False, True); bead(3.0, 8.6, .5, .28, (.8, 1, 1), 1, 10); [bead(3.45 - .02 * i * i, 5.5 - 2.4 * i, 1.0, .15, GLOWS, 1) for i in range(6)]
    both(side); skin(lambda u, v: np.array([0, 1.5 - 4.4 * u - 3.2 * v, 2.6 + 2.7 * v * (1 - .3 * u)]), 8, 8, web(5), False, True)
def squid():
    """Their folk travel in its mantle, behind a skin one sees the light through."""
    limb([(0, 7.5, 0), (0, 3.6, 0), (0, -.5, 0), (0, -4.2, 0)], lambda t: (.12 + 1.75 * S(min(1, t * 1.25) * math.pi / 2) ** .8 * (1 - .25 * smoothly(.8, 1, t)), .12 + 1.45 * S(min(1, t * 1.25) * math.pi / 2) ** .8 * (1 - .25 * smoothly(.8, 1, t))), lambda u, v, p: (lambda k: (*mixed(mixed(MAUVE, DEEP, .5 + .5 * S(u * T)), GLOWS, k), .15, .05, .05 + .75 * k))(.5 * band(v * 14, .03, .05) * smoothly(.2, .4, v)), nu=22, nv=40)
    def side(): skin(lambda u, v: np.array([.5 + 2.9 * v * S(math.pi * (.15 + .7 * u)), 6.8 - 4.0 * u, .15 * S(v * 4)]), 10, 8, web(6), False, True); bead(1.45, -3.6, .2, .30, (.8, 1, 1), 1, 10)
    both(side)
    for i, (a, o) in enumerate(ring(.95, -4.0, 8, .3)): limb([o * (1, 1, .8), o * (1.5, 1, 1.2) + (0, -2.6 - .5 * (i % 2), 0), o * (1.1, 1, .9) + (.3 * S(i), -5.6 - (i % 3) * .6, .2 * C(i * 2)), o * (.6, 1, .5) + (.5 * S(i * 2), -8.4 - (i % 3), 0)], lambda t: (.26 * (1 - t) + .02, .26 * (1 - t) + .02), hide(9, .3, .9), nu=7, nv=22)
def orca():
    limb([(0, -5.2, .2), (0, -2, .3), (0, 1.8, .2), (0, 5.4, -.4)], spindle(1.25, 1.15, .6), hide(7, 1)); shell(-4.2, 4.7, 0, 0, 0, SCALE, on_([(0, -5.2, .2), (0, -2, .3), (0, 1.8, .2), (0, 5.4, -.4)], spindle(1.25, 1.15, .6)), 7)
    def side(): skin(lambda u, v: np.array([.8 + 3.6 * v, 2.6 - 2.0 * u - 2.8 * v ** 1.5, -.3 - .5 * v]), 8, 10, web(4), False, True); claw([(.5, 4.4, -.5), (1.3, 6.6, -.4), (.5, 8.4, -.6)], .2, hide(4, 1, .9)); bead(.85, 3.1, .45, .16, (.8, 1, 1), 1); skin(lambda u, v: np.array([.1 + 2.4 * v, -4.6 - 1.2 * u * (1 - .4 * v) - 1.5 * v ** 1.6, .2 + .3 * v]), 6, 8, web(4), False, True)
    both(side); skin(lambda u, v: np.array([0, .8 - 2.2 * u - 2.4 * v, 1.2 + 2.3 * v * (1 - .3 * u)]), 6, 8, web(4), False, True)
def reef():
    """A stalk of coral with four leaves that hold their ships. In half lengths of the game: berths at -30, -10, 10 and 30."""
    coral = lambda u, v, p: (lambda h, k: (*mixed(mixed((.16, .13, .25), (.42, .25, .42), h), GLOWS, k), .55, 0, .04 + .8 * k))(noise(p, .35), 0)
    limb([(0, 0, -47), (-.6, .7, -28), (.7, -.4, -8), (-.5, -.4, 12), (.4, .6, 30), (0, 0, 45)], lambda t: (lambda k: (k, k))((.4 + 2.2 * S(math.pi * (.08 + .84 * t)) ** .5) * (1 + .10 * S(t * 90)) + .8 * band(t * 4 + .1, .08, .2)), coral, (0, 1, 0), 22, 150)
    for i in range(6 if b.FAR else 26): z = -42 + 84 * ((i * .618) % 1); a = i * 2.4; o = np.array([S(a), C(a), 0]); l = 2.4 + 2.6 * ((i * .37) % 1); limb([o * 1.8 + (0, 0, z), o * (2 + l * .5) + (0, 0, z + l * .7), o * (1.8 + l * .6) + (.5, 0, z + l * 1.7)], lambda t: (.5 * (1 - t * .6), .5 * (1 - t * .6)), coral, (.3, .2, 1), 8, 14); bead(*(o * (1.8 + l * .6) + (.5, 0, z + l * 1.75)), .34, GLOWS, .9)
    for a, o in ring(1, 0, 9): q = np.array([o[0], o[2], 0]); limb([q * .6 + (0, 0, 43), q * 3.4 + (0, 0, 49), q * 5.4 + (0, 0, 46 + S(a * 3))], lambda t: (.45 * (1 - t) + .05, .45 * (1 - t) + .05), coral, (0, 0, 1), 7, 16)
    for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            def P(u, v): t, w = v, (u - .5) * 2; r = 9.5 * S(math.pi * min(1, .10 + .88 * t)) ** .7; return np.array([w * r, 1.8 + 15.4 * t, -8.4 + 1.2 * S(t * 3) + 2.4 * w * w * S(math.pi * t) + 1.8 * t * t])
            skin(P, 22, 24, lambda u, v, p: (lambda k: (*mixed(mixed((.05, .16, .22), MAUVE, abs(u - .5) * 1.5), GLOWS, k), .25, .05, .05 + .75 * k))(max(band(u + .5, .010, .012), .7 * band(v * 9 - abs(u - .5) * 5, .05, .06) * (1 - v * .4))), False, True); [bead(*(P(u, v) + (0, 0, .4)), .36, (.7, 1, .95), 1) for u in (.04, .96) for v in (.3, .55, .8)]

# --- The green Liss: bark, seed and leaf.
BARK, HEARTWOOD, LEAF, YOUNG, SAP = (.27, .19, .12), (.56, .38, .20), (.12, .30, .08), (.46, .60, .16), (.75, 1, .35)
def bark(k=14): return lambda u, v, p: (lambda h, g: (*mixed(mixed(BARK, HEARTWOOD, h * .8), (.10, .075, .05), g), .62 - .2 * h, 0, .02))(noise(p, .7), .7 * band(u * k + S(v * 11 + u * 6) * .35, .08, .14))
def gourd(k=10, lit=.0): return lambda u, v, p: (lambda g, h: (*mixed(mixed((.62, .43, .18), (.34, .40, .13), h), (.20, .13, .06), g), .32, 0, .03 + lit * h))(band(u * k, .05, .10), noise(p, .45))
def leaf_(u, v, p): k = max(band(u + .5, .018, .02), .6 * band(v * 8 - abs(u - .5) * 4, .04, .05)); return (*mixed(mixed(LEAF, YOUNG, .25 + .5 * noise(p, .5)), (.78, .80, .38), k), .42, 0, .05 + .16 * k)
def leaf(foot, tip, w, up=(0, 0, 1), curl=.25, nu=10, nv=14, many=7):
    f, t = np.asarray(foot, float), np.asarray(tip, float); way = t - f; long = np.linalg.norm(way); s = unit(np.cross(way, up)); n = np.cross(s, way / long); P = lambda u, v: f + way * v + s * (u - .5) * 2 * w * S(math.pi * min(1, .04 + .95 * v)) ** .8 + n * (long * curl * S(v * 2.6) - w * .5 * abs(2 * u - 1) ** 2 * curl * 2)
    if b.FAR or many < 2: skin(P, nu, nv, leaf_, False, True); return
    skin(P, 8, 12, leaf_, False, True)
    cut = lambda i, a: min(1, max(0, i / many * .95 + .03 + (.10 * a if 0 < i < many else 0))); ribbed(P, [(((.5, cut(i, 0)), (.5 + s_ * .5, cut(i, 1)), (.5 + s_ * .5, cut(i + 1, 1)), (.5, cut(i + 1, 0)))[::s_], ("leaf", "leaf", "young")[int(b.dice.integers(3))]) for i in range(many) for s_ in (-1, 1)], [[(.5, 0), (.5, .3), (.5, .6), (.5, .99)], *[[(.5, cut(i, 0)), (.5 + s_ * .25, cut(i, .5)), (.5 + s_ * .5, cut(i, 1))] for i in range(1, many) for s_ in (-1, 1)]], None, .028 * w, "vein", n=2 if many < 6 else 3)
def leaf_plate(P, many=11, across=3):
    """A great leaf one can land on."""
    cut = lambda i, a: min(1, max(0, i / many * .97 + .02 + (.10 * a if 0 < i < many else 0))); x = lambda j, s_: .5 + s_ * .5 * j / across; ribbed(P, [(((x(j, s_), cut(i, j / across)), (x(j + 1, s_), cut(i, (j + 1) / across)), (x(j + 1, s_), cut(i + 1, (j + 1) / across)), (x(j, s_), cut(i + 1, j / across)))[::s_], ("leaf", "leaf", "young")[int(b.dice.integers(3))]) for i in range(many) for j in range(across) for s_ in (-1, 1)], [[(.5, v) for v in np.linspace(0, .99, 12)], *[[(.5 + s_ * .5 * a, cut(i, a)) for a in np.linspace(0, 1, 6)] for i in range(1, many) for s_ in (-1, 1)], [(0, v) for v in np.linspace(.02, .99, 20)], [(1, v) for v in np.linspace(.02, .99, 20)]], None, .13, "vein", .08, 2)
def samara():
    """A seed with one wing, as they fall from a maple."""
    limb([(0, 2.8, 0), (0, 1.2, 0), (0, -1.0, 0)], spindle(.78, .63, .5), rind(8, 1), nu=26, nv=16, bend=lambda a, t: 1 + .05 * C(a * 8)); leaf((0, .3, .2), (.2, -5.0, 1.8), 1.15, (0, .1, 1), .12); both(lambda: leaf((.3, .6, 0), (3.4, -2.2, .5), .75)); bead(0, 2.3, .28, .2, SAP, 1); both(lambda: bead(.5, 1.5, .25, .13, SAP, 1))
def rind(ribs, k):
    """The skin of a gourd that ripened out in the light: folds, flames of green along them, a net of pale cork, and scars."""
    def look(u, v, p):
        fold = .5 + .5 * C(u * T * ribs); ripe = ((.80, .50, .15), (.86, .68, .34), (.76, .36, .11), (.62, .60, .22))[k % 4]; c = mixed(mixed(ripe, np.asarray(ripe) * (.78, .66, .55), .8 * noise(p, .5)), np.asarray(ripe) * (.55, .40, .35), .75 * (1 - fold)); torn = noise((p[0] * 1.5, p[1] * 2.6 + k, p[2] * 1.5), 1.0); flame = smoothly(.10, .26, (1 - fold) * .75 + .55 * (torn - .5) + .22 * abs(2 * v - 1) ** 2 - .22); c = mixed(c, mixed((.10, .20, .05), (.28, .38, .10), noise(p, 1.1)), .92 * flame)
        net = max(smoothly(.075, .0, abs(noise(p, 1.5) - .5)), smoothly(.06, .0, abs(noise(np.asarray(p)[[2, 0, 1]] + k, 2.1) - .52))); c = mixed(c, (.80, .70, .47), .62 * net); return (*c, .40 + .3 * net - .1 * fold, 0, .01)
    return look
def wood(ribs=9, moss=.5):
    """Bark: deep furrows that run and part, pale on their ridges, moss on its back."""
    def look(u, v, p):
        x = u * ribs + 1.1 * noise((p[0] * .3, p[1] * .55, p[2] * .3), 1.0); far = abs((x % 1) - .5) * 2; h = noise(p, 1.6); c = mixed(mixed((.20, .13, .085), (.46, .34, .22), h * .8 + .2 * far), (.055, .038, .028), smoothly(.42, .05, far)); c = mixed(c, (.24, .33, .08), moss * smoothly(.35, .8, S(u * T)) * smoothly(.40, .62, noise(p, .7))); return (*c, .82, 0, .01)
    return look
def knot(P, u, t, r, tone, light=1.0):
    """A hole in it with a lip of cork round it, and light from inside."""
    if b.FAR: return
    p = P(u, t); n = unit(np.cross(P(u + .01, t) - P(u - .01, t), P(u, t + .01) - P(u, t - .01))); n = n if n @ (p - P(u + .5, t)) > 0 else -n; x = unit(np.cross(n, (0, 1, .1))); y = np.cross(n, x); q = lambda a, k, up: p + (x * C(a) + y * S(a) * 1.35) * r * k + n * up
    skin(lambda i, j: q(i * T, 1.6 - .74 * j, .05 + r * (.42 * S(j * 2.4) - .30 * (1 - j))), 9, 3, lambda i, j, p_: (*mixed((.62, .50, .32), (.22, .14, .08), j), .7, 0, .02), True, True, plain=True); skin(lambda i, j: q(i * T, 1.0 * (1 - j), .06 + r * .12), 9, 1, lambda i, j, p_: (*mixed(tone, (1, .98, .80), j), .4, 0, light), True, True, plain=True)
def gourd_ship():
    """What the forest ripened, on its way: gourds on a stem, held by vines, with leaves that drink the sun and light in every hollow."""
    AMBER = (1, .72, .28); way = [(0, -15, .8), (0, -7, 0), (.3, 1, .3), (0, 9, 0), (0, 15, 1.6)]; stem = limb(way, lambda t: (.80 - .3 * t + .30 * band(t * 5, .1, .2), .75 - .3 * t + .25 * band(t * 5, .1, .2)), wood(9), nu=30, nv=80, bend=lambda a, t: 1 + .07 * C(a * 9 + 3 * S(t * 9)) + .06 * S(a * 4 - t * 23))
    for i, (y, r) in enumerate(((-9.4, 2.3), (-3.6, 2.8), (2.6, 2.6), (8.2, 1.9))):
        for s in (-1, 1):
            c_ = np.array([s * (r * .92 + .2), y + s * .5, -.9]); many = 10 + (i + (s > 0)) % 3; neck = .42 + .05 * S(i * 2.3 + s); fat = spindle(r * .94, r * .92, neck); G = limb([c_ + (0, -r * 1.35, .3), c_ + (0, -.4, 0), c_ + (0, r * 1.25, .2)], fat, rind(many, i * 3 + s), nu=round(many * 3.4), nv=22, bend=lambda a, t: 1 + .055 * (abs(C(a * many / 2)) - .5) * 2 * S(math.pi * t) ** .5 + .02 * S(a * 3 + t * 11 + i))
            limb([(0, y + s * .4, .3), (s * r * .5, y + s * .5, r * .5), tuple(c_ + (0, -.2, r * .8))], lambda t: (.34 - .10 * t,) * 2, wood(5), nu=10, nv=12)
            # (Its ends: a cap of cork with points behind, and a dry flower ahead.)
            for end, side in ((c_ + (0, -r * 1.33, .3), -1), (c_ + (0, r * 1.23, .2), 1)):
                limb([end + (0, -side * r * .16, 0), end + (0, side * .18, .02), end + (0, side * .75, .22)], lambda t: (.52 * (1 - t) ** .8 * r * .4 + .10,) * 2, wood(6, 0), nu=12, nv=7)
                if not b.FAR: [limb([end + (C(a) * r * .10, -side * .05, S(a) * r * .10), end + (C(a) * r * .34, -side * r * .20, S(a) * r * .34), end + (C(a + .2) * r * .60, -side * r * .40, S(a + .2) * r * .60)], lambda t: (.15 * (1 - t) ** .8 + .015,) * 2, wood(4, 0), nu=5, nv=5) for a in np.linspace(0, T, 6)[:-1] + i]
            if b.FAR: continue
            # (The vines that hold it, wound about it and grown fast to the stem; and its people's windows, in rows that follow its folds.)
            mid = c_ + (0, 0, .1); on = lambda u, t, k=1.035: mid + (G(u, t) - mid) * k
            for a0, turn in ((.02, .55), (.35, -.62), (.68, .5)): line = [on(a0 + turn * w, .16 + .68 * w, 1.03 + .012 * S(w * 19)) for w in np.linspace(0, 1, 11)]; limb(line, lambda t: (.13 - .05 * t,) * 2, wood(4, .8), (.2, .3, 1), 5, 22); [leaf(line[j], line[j] + unit(line[j] - mid) * .55 + (0, -.75 + .3 * S(j * 3 + i), .25), .30, line[j] - mid, .2, 4, 5, 1) for j in (2, 5, 8)]
            out = 0 if s > 0 else .5
            for row, (du, size) in enumerate(((.055, .20), (-.055, .17), (.165, .13))):
                for j in range(5):
                    if (i * 5 + row * 3 + j * 7 + (s > 0)) % 6: knot(G, out + s * du, .26 + .115 * j + .03 * (row % 2), size * r / 2.6, AMBER if (j + row) % 4 else SAP, .95)
        leaf((0, y - 1, .6), ((-1) ** i * 2.2, y - 4.2, 5.4), 2.1, (.2, 1, .5), .16); leaf((0, y + .8, .6), (-(-1) ** i * 1.6, y - 1.2, 4.0), 1.2, (.1, 1, .4), .2); bead(0, y + 2.6, .95, .26, SAP, 1)
        if not b.FAR: limb([(0, y + 2.2, .5), (.2, y + 3.2, 1.6), (.0, y + 2.6, 2.3), (-.3, y + 2.2, 1.8), (-.1, y + 2.5, 1.5)], lambda t: (.09 * (1 - t) + .02,) * 2, wood(3, .9), nu=5, nv=16)
    both(lambda: leaf((.3, -11, .4), (8.2, -14.5, 2.2), 2.2)); both(lambda: leaf((.3, 5, .6), (7.4, 1.0, 4.0), 1.9)); both(lambda: limb([(.3, 12.6, .9), (1.8, 15.4, .8), (1.0, 18, .2)], lambda t: (.30 * (1 - t) + .03,) * 2, wood(4), nu=8, nv=14)); limb([(0, 14.8, 1.55), (0, 16.4, 2.2), (.1, 18.2, 3.2)], lambda t: (.50 * (1 - t) ** .7 + .03,) * 2, wood(6), nu=9, nv=10)
    # (Its foot, where it was cut from the tree: the rings of its years, and the sap that still drives it.)
    skin(lambda u, v: np.array([0, -15.02 + .35 * v * v, .8]) + np.array([C(u * T) * 1.08, 0, S(u * T)]) * (1.12 * (1 - v) + .02), 22, 9, lambda u, v, p: (*mixed(mixed((.50, .36, .20), (.26, .16, .09), band(v * 5, .12, .2)), SAP, smoothly(.55, .8, v)), .7, 0, .95 * smoothly(.55, .8, v)), True, True, plain=not b.FAR); [bead(x, -15.3, .8 + z, .42, SAP, 1, 8) for x, z in ((-.62, .1), (.62, .1), (0, -.6))]
def pod():
    """A pod with a row of lights: whoever lives in the trees goes in it."""
    mantle(limb([(0, -7.4, 1.0), (0, -3.6, .1), (0, 1.6, -.1), (0, 6.8, 1.0)], spindle(1.9, 1.6, .5), lambda u, v, p: (lambda k, h: (*mixed(mixed((.20, .36, .10), (.44, .50, .16), h), (.12, .20, .06), k), .34, 0, .04))(band(u * 4, .03, .05), noise(p, .5)), nu=26, nv=36, bend=lambda a, t: 1 + .10 * abs(S(t * 22)) * abs(C(a))), ("husk", "husk", "husk2"), 10, 9, th=.07)
    both(lambda: [bead(1.72 * S(math.pi * (.5 + (y - .2) / 15)) ** .8, y, .35, .24, SAP, 1, 10) for y in np.arange(-4.4, 5, 1.55)]); both(lambda: leaf((.6, -4.0, .9), (5.2, -7.2, 3.0), 1.4)); leaf((0, -5.4, 1.6), (0, -9.8, 5.0), 1.5, (0, 1, .4)); limb([(0, 6.4, .9), (0, 8.2, 2.0), (0, 8.4, 3.4), (0, 7.4, 3.5)], lambda t: (.2 * (1 - t) + .03, .2 * (1 - t) + .03), bark(4), nu=6, nv=16)
def beetle():
    """Those who watch the wood."""
    green = lambda u, v, p: (*mixed((.10, .30, .16), (.48, .50, .14), noise(p, .6)), .16, .55, .02); mantle(limb([(0, -3.8, 0), (0, -1.4, .25), (0, 1.6, .15), (0, 4.0, -.2)], spindle(1.45, .95, .45), bark(12)), ("bark", "bark2"), 9, 5, th=.06)
    def side():
        skin(lambda u, v: np.array([.06 + 1.6 * S(u * 1.45) * S(math.pi * (.12 + .82 * v)) ** .6 + .7 * v * u, 1.8 - 5.8 * v, .25 + 1.15 * C(u * 1.45) * S(math.pi * (.14 + .8 * v)) ** .6 + .5 * v]), 10, 14, green, False, True); W = lambda u, v: np.array([.06 + 1.6 * S(u * 1.45) * S(math.pi * (.12 + .82 * v)) ** .6 + .7 * v * u, 1.8 - 5.8 * v, .30 + 1.15 * C(u * 1.45) * S(math.pi * (.14 + .8 * v)) ** .6 + .5 * v]); b.FAR or clad(lambda u, v: W(1 - u, v), ("chafer", "chafer", "chafer2"), 4, 6, base=None, nu=3, nv=3, th=.05); leaf((.6, .2, .6), (5.4, -3.2, 1.6), 1.1); claw([(.5, 3.2, -.1), (1.7, 5.0, .2), (.9, 7.0, 0)], .22, bark(4)); claw([(1.1, .8, -.2), (2.5, 1.4, -.9), (2.3, 3.2, -1.7)], .18, bark(4)); bead(.62, 3.0, .32, .17, SAP, 1)
    both(side); claw([(0, 3.0, .3), (0, 4.8, 1.0), (0, 6.6, 2.6)], .28, bark(4)); bead(0, -3.8, .1, .4, SAP, .9)
def tree():
    """A tree that stands in nothing, with four great leaves. In half lengths of the game: berths at -30, -10, 10 and 30."""
    limb([(0, 0, -40), (.9, -.5, -24), (-.8, .5, -6), (.7, .4, 12), (-.4, -.6, 28), (0, 0, 42)], lambda t: (lambda k: (k, k))(2.7 - 1.3 * t + .5 * band(t * 4 + .1, .1, .2)), wood(14), (0, 1, 0), 56, 130, bend=lambda a, t: 1 + .10 * S(a * 5 + t * 14))
    for i in range(9 if not b.FAR else 4): a = i * 2.4; o = np.array([S(a), C(a), 0]); limb([(0, 0, -37), o * 3.4 + (0, 0, -42), o * 3.0 + (S(i) * 1.5, C(i) * 1.5, -50 - 3 * S(i * 3))], lambda t: (1.0 * (1 - t) + .06, 1.0 * (1 - t) + .06), bark(6), (0, 1, .1), 8, 20)
    for i in range(16 if not b.FAR else 6):
        a = i * 2.4; o = np.array([S(a), C(a), 0]); r = 3.5 + 6.5 * ((i * .618) % 1); z = 40 + 5 * S(i * 1.7); limb([(0, 0, 36), o * r * .5 + (0, 0, z - 1), o * r + (0, 0, z + 1)], lambda t: (.6 * (1 - t) + .1, .6 * (1 - t) + .1), bark(5), (.1, .1, 1), 7, 14)
        for j in range(3): q = o * r * (.7 + .15 * j) + (0, 0, z + .2); d = np.array([S(a + j * 2.1), C(a + j * 2.1), .5 - .3 * j]); leaf(q, q + d * 5.2, 1.9, (0, 0, 1), .2, 6, 8, 5)
    for i in range(0 if b.FAR else 22): a = i * 2.4; z = -34 + 68 * ((i * .618) % 1); o = np.array([S(a), C(a), 0]); bead(*(o * 2.9 + (0, 0, z)), .34, SAP, 1); i % 2 and leaf(o * 2.2 + (0, 0, z), o * 6.0 + (0, 0, z + 1.6), 1.3, (0, 0, 1), .2, 6, 8)
    for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            limb([(0, 1.4, -10), (0, 6, -9.0), (0, 11, -8.0)], lambda t: (.9 - .5 * t, .9 - .5 * t), bark(6), nu=9, nv=16); skin(lambda u, v: np.array([(u - .5) * 19 * S(math.pi * min(1, .08 + .9 * v)) ** .7, 1.6 + 16.2 * v, -8.2 + 1.6 * S(v * 2.8) + 3.2 * (2 * u - 1) ** 2 * S(math.pi * v)]), 22, 24, leaf_, False, True) if b.FAR else leaf_plate(lambda u, v: np.array([(u - .5) * 19 * S(math.pi * min(1, .08 + .9 * v)) ** .7, 1.6 + 16.2 * v, -8.2 + 1.6 * S(v * 2.8) + 3.2 * (2 * u - 1) ** 2 * S(math.pi * v)])); [bead(x, y, -6.2, .42, SAP, 1) for x in (-5.5, 5.5) for y in (6.5, 10, 13.5)]

# --- The Velune: cream and lavender, lamplight, wings.
CREAM, LAV, DUSK, AMBER = (.84, .77, .66), (.56, .52, .61), (.25, .22, .29), (1, .66, .30)
WINGS = [[("cream",), ("cream", "cream", "pearl_"), ("pearl_", "cream"), ("lav", "pearl_"), ("dusk", "lav"), ("dusk",)], [("lav",), ("lav", "dusk"), ("dusk", "lav"), ("dusk", "night"), ("night", "dusk"), ("night",)]]
b.MATS.update({"cream": ((.84, .78, .67), .5, 0, .02, .10), "pearl_": ((.72, .67, .66), .42, .1, .02, .12), "lav": ((.50, .46, .55), .46, .1, .01, .14), "dusk": ((.24, .21, .28), .5, .1, 0, .2), "night": ((.12, .105, .16), .5, .1, 0, .2), "amber": ((1, .55, .20), .5, 0, .8, .1), "ring": ((.09, .075, .10), .5, .1, 0, .1), "rib": ((.66, .58, .46), .4, .4, 0, .08), "gilt": ((.78, .62, .36), .32, .7, 0, .06), "glim": ((1, .56, .22), .5, 0, .55, .2)})
b.MATS.update({"leaf": ((.17, .36, .10), .46, 0, .05, .28), "young": ((.36, .50, .14), .44, 0, .06, .22), "vein": ((.58, .60, .26), .5, 0, .10, .1), "bark": ((.25, .175, .11), .8, 0, 0, .35), "bark2": ((.33, .23, .14), .75, 0, 0, .3), "rind": ((.48, .33, .13), .42, 0, 0, .22), "rind2": ((.36, .34, .11), .42, 0, 0, .22), "husk": ((.16, .27, .08), .40, 0, 0, .22), "husk2": ((.24, .34, .11), .40, 0, 0, .22), "chafer": ((.06, .22, .12), .2, .65, 0, .3), "chafer2": ((.24, .30, .08), .2, .65, 0, .3)})
def silk(rays=9, eye=True):
    def look(u, v, p): k = band(u * rays, .035, .05) * .8; o = math.hypot((u - .5) / .17, (v - .64) / .13); e = (1 - smoothly(.35, .6, o)) if eye else 0; k = max(k, .9 * smoothly(.62, .8, o) * (1 - smoothly(1, 1.25, o))) if eye else k; c = mixed(mixed(CREAM, LAV, smoothly(.15, .8, v)), DUSK, max(k * .7, smoothly(.86, .97, v) * .9)); c = mixed(c, AMBER, e); return (*c, .55, 0, .06 + .10 * (1 - v) + .6 * e)
    return look
paper = lambda k=12, lit=.55: (lambda u, v, p: (lambda g, w: (*mixed(mixed((1, .72, .40), (1, .50, .20), noise(p, .7)), (.42, .30, .24), max(g, w)), .7, 0, lit * (1 - .9 * max(g, w))))(band(u * k, .04, .05), band(v * 7, .03, .04)))
fur = lambda u, v, p: (*mixed(CREAM, LAV, .5 * band(v * 8, .2, .2) + .3 * noise(p, 1.2)), .8, 0, .04)
def glim_(at_, r, tall=1.25):
    """A lantern: paper with a flame in it, between ribs and two caps of gilt."""
    c_ = np.array(at_, float); q = lambda u, v, k=1.0: c_ + r * k * np.array([S(math.pi * v) * C(u * T), S(math.pi * v) * S(u * T), tall * C(math.pi * v)]); skin(q, 10, 8, lambda u, v, p: (*mixed((1, .52, .20), (1, .80, .52), S(math.pi * v) ** 2), .7, 0, .35 + .4 * S(math.pi * v) ** 2), heart=lambda v: c_, plain=True)
    if b.FAR: return
    [pipe([q(i / 8, v, 1.03) for v in np.linspace(.06, .94, 7)], r * .045, "gilt", 4) for i in range(8)]
    for s_ in (-1, 1): block(*(c_ + (0, 0, s_ * r * tall * .98)), r * .7, r * .7, r * .22, "gilt", r * .1)
def wing(foot, long, wide, back, rise, look=None, nu=18, nv=16):
    """One wing of a moth: from a foot out to the side, scalloped behind."""
    f = np.asarray(foot, float); look = look or silk()
    def P(u, v): a = -.55 + 1.75 * u; r = v * (1 - .10 * abs(S(u * 9.4)) * v) * (1 - .25 * abs(u - .35)); return f + (long * r * C(a * .8), -back * v * .5 + wide * r * -S(a), rise * v * (1 - .35 * u) + .06 * long * S(v * 3))
    if b.FAR: skin(P, nu, nv, look, False, True); return
    many, bands = 8, (.06, .30, .50, .68, .83, .93, 1.0); tones = WINGS[1] if look is not None and look.__name__ == "dark" else WINGS[0]; eye_ = (4, 3)
    ribbed(P, [(((i / many, v0), ((i + 1) / many, v0), ((i + 1) / many, v1), (i / many, v1)), "amber" if (i, k) == eye_ else "ring" if abs(i - eye_[0]) <= 1 and abs(k - eye_[1]) <= 1 and (i == eye_[0] or k == eye_[1]) else tones[k][int(b.dice.integers(len(tones[k])))]) for i in range(many) for k, (v0, v1) in enumerate(zip(bands, bands[1:]))], [[(i / many, v) for v in np.linspace(.02, 1, 9)] for i in range(many + 1)] + [[(u, bands[3]) for u in np.linspace(0, 1, 17)]], None, .010 * long, "rib")
def moth():
    mantle(limb([(0, -2.8, -.1), (0, -.8, .1), (0, 1.0, .1), (0, 2.2, 0)], spindle(.5, .5, .6), fur, nu=12, nv=20), ("cream", "pearl_", "lav"), 7, 7, th=.035); both(lambda: wing((.2, .8, .2), 4.2, 2.6, .8, 1.5)); both(lambda: wing((.2, -.4, .1), 2.8, 2.6, 2.2, .7)); both(lambda: limb([(.15, 2.0, .2), (.9, 3.2, .8), (1.9, 3.7, .9)], lambda t: (.05, .12 * S(math.pi * (.1 + .8 * t)) + .02), fur, nu=6, nv=12)); glim_([0, -.3, -.75], .34, 1.25); both(lambda: bead(.26, 2.0, .15, .14, AMBER, 1))
def lantern_barge():
    """Lanterns under three sails of silk: what they trade is mostly light and cloth."""
    mantle(limb([(0, -12.5, 2.2), (0, -8, .2), (0, 0, -.5), (0, 8, .1), (0, 13.5, 3.4)], spindle(2.7, 1.5, .48, 1.2), lambda u, v, p: (lambda k: (*mixed(mixed(LAV, CREAM, smoothly(-.2, .7, S(u * T))), DUSK, k), .5, 0, .03))(max(band(u * 14, .03, .05), .6 * band(v * 18, .03, .05))), nu=28, nv=44), ("cream", "cream", "pearl_", "lav"), 12, 13, th=.08); both(lambda: [pane(flat((2.62 - .017 * y * y, y - .3, .1), (2.62 - .017 * y * y, y + .3, .1), (2.66 - .017 * y * y, y + .3, -.35), (2.66 - .017 * y * y, y - .3, -.35)), "glim", .1) for y in np.arange(-7.5, 8, .9)])
    for y, h, w in ((-7.0, 7.0, 4.2), (-.2, 9.0, 5.2), (6.6, 7.2, 4.0)):
        pipe([(0, y, 0), (0, y, h + 1.4)], .16, "silver", 8); both(lambda: skin(lambda u, v: np.array([.1 + w * v ** .8 * S(math.pi * (.10 + .80 * u)), y - 1.6 * S(math.pi * u) * v - .6 * v, 2.0 + h * u * (1 - .10 * v)]), 14, 12, silk(8, False), False, True) if b.FAR else (lambda P: ribbed(P, [(((i / 9, v0), ((i + 1) / 9, v0), ((i + 1) / 9, v1), (i / 9, v1)), "amber" if (i, k) == (4, 2) else "ring" if abs(i - 4) + abs(k - 2) == 1 else ("cream", "cream", "pearl_", "lav", "dusk")[min(4, k + int(b.dice.random() < .3))]) for i in range(9) for k, (v0, v1) in enumerate(zip((.04, .3, .52, .72, .9), (.3, .52, .72, .9, 1)))], [[(i / 9, v) for v in np.linspace(.02, 1, 7)] for i in range(10)], None, .06, "gilt"))(lambda u, v: np.array([.1 + w * v ** .8 * S(math.pi * (.10 + .80 * u)), y - 1.6 * S(math.pi * u) * v - .6 * v, 2.0 + h * u * (1 - .10 * v)]))); [glim_([s * 1.5, y + 2.6, 2.0], .8, 1.25) for s in (-1, 1)]; bead(0, y, h + 1.6, .28, AMBER, 1)
    glim_([0, 13.4, 4.9], .85, 1.25); both(lambda: [glim_([2.75 - .015 * y * y, y, -1.4], .42, 1.3) for y in np.arange(-6.8, 8, 2.4)]); both(lambda: wing((1.6, -8.5, .8), 7.5, 4.2, 3.0, 1.0))
def ferry():
    """A long lantern with wings: whoever goes home by night sits in the light."""
    paper_ = lambda u, v, p: (lambda k, w: (*mixed(mixed((1, .74, .44), (1, .56, .26), noise(p, .5)), CREAM if k < w else DUSK, max(k, w)), .6, 0, .50 * (1 - max(k, w))))(max(band(v * 11, .05, .05), band(u * 10, .025, .03)) * 0, max(smoothly(.35, .8, S(u * T)), smoothly(-.45, -.8, S(u * T)))); P = limb([(0, -7.6, .3), (0, -3.4, 0), (0, 2.2, 0), (0, 7.4, .3)], spindle(1.8, 1.75, .5), paper_, nu=20, nv=30); mantle(P, ("cream", "cream", "pearl_"), 5, 10, .04, .97, .04, .46, .07); mantle(P, ("lav", "pearl_"), 4, 10, .04, .97, .60, .90, .07)
    if not b.FAR: [pipe([P(u, t) * (1.03, 1, 1.03) for t in np.linspace(.05, .96, 24)], .055, "gilt", 5) for u in (.04, .97, .90, .46, .53, .60)]; [pipe([P(u, t) * (1.03, 1, 1.03) for u in np.linspace(a, a + .14, 5)], .04, "gilt", 5) for t in np.linspace(.08, .94, 15) for a in (.46, .90)]
    both(lambda: wing((1.0, 2.8, 1.0), 6.6, 3.8, 1.6, 2.8)); both(lambda: wing((1.0, -2.0, .6), 4.6, 3.8, 3.6, 1.2)); both(lambda: limb([(.3, 7.0, .6), (1.6, 9.0, 1.8), (3.2, 9.8, 2.0)], lambda t: (.07, .2 * S(math.pi * (.1 + .8 * t)) + .03), fur, nu=6, nv=12)); limb([(0, -7.0, .5), (0, -9.4, 1.2), (0, -11, 2.8)], lambda t: (.3 * (1 - t) + .03, .3 * (1 - t) + .03), fur, nu=8, nv=12)
def guard():
    """Those who keep the night."""
    night = silk(10, True)
    def dark(u, v, p): q = night(u, v, p); return (*mixed(q[:3], (.20, .16, .32), .55), .42, .15, q[5])
    mantle(limb([(0, -4.4, 0), (0, -1.4, .2), (0, 1.8, .2), (0, 4.2, -.1)], spindle(.95, .85, .6), lambda u, v, p: (*mixed((.36, .30, .48), CREAM, .6 * band(v * 7, .16, .1)), .4, .3, .03), nu=16, nv=24), ("dusk", "lav", "pearl_"), 9, 8, th=.05)
    both(lambda: wing((.5, 1.6, .3), 5.4, 3.4, 2.8, 1.9, dark)); both(lambda: wing((.4, -.8, .2), 3.6, 4.4, 4.6, .5, dark)); both(lambda: claw([(.4, 3.6, 0), (1.2, 6.0, .4), (.7, 8.2, .1)], .2, fur)); both(lambda: bead(.46, 3.5, .3, .18, AMBER, 1)); bead(0, -4.5, 0, .36, AMBER, .9)
def candle():
    """A tower of lamps with four open flowers. In half lengths of the game: berths at -30, -10, 10 and 30."""
    limb([(0, 0, -46), (0, 0, -20), (0, 0, 10), (0, 0, 40)], lambda t: (lambda k: (k, k))(.25 + 2.3 * S(math.pi * (.05 + .80 * t)) ** .5 + .5 * band(t * 8.6 + .1, .08, .1)), lambda u, v, p: (lambda k, w: (*mixed(mixed(CREAM, LAV, noise(p, .2)), (1, .62, .28), w), .5, 0, .04 + .75 * w))(0, band(v * 43, .20, .06) * band(u * 9 + .5 * (math.floor(v * 43 + .5) % 2), .16, .06) * smoothly(.06, .1, v)), (0, 1, 0), 45, 190)
    glim_([0, 0, 43.0], 3.1, 1.5); [skin(lambda u, v, a=a: (lambda w, r, z: np.array([S(a) * r + C(a) * w, C(a) * r - S(a) * w, z]))((u - .5) * 3.6 * S(math.pi * min(1, .1 + .86 * v)) ** .7, 1.4 + 6.4 * v, 38.0 + 3.4 * S(v * 2.4)), 8, 12, silk(5, False), False, True) for a in np.linspace(0, T, 8)[:-1]]
    for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            limb([(0, 1.6, -10.4), (0, 6, -10.0), (0, 10, -8.4)], lambda t: (.6 - .2 * t, .9 - .3 * t), fur, nu=10, nv=14)
            for i, a in enumerate(np.linspace(0, T, 10)[:-1]): skin(lambda u, v, a=a: (lambda w, r: np.array([1.1 * (S(a) * r + C(a) * w), 10 + .62 * (C(a) * r - S(a) * w), -8.4 + .06 * r + 1.9 * v ** 3]))((u - .5) * 6.6 * S(math.pi * min(1, .06 + .84 * v)) ** .8, .4 + 8.4 * v), 8, 12, silk(5, False), False, True); q = (1.1 * S(a + .35) * 7.6, 10 + .62 * C(a + .35) * 7.6, -6.9); b.FAR or glim_(q, .55, 1.2)
b.MATS["silver"] = ((.66, .62, .70), .3, .7, 0, .05)

E, G, A_ = (1, .20, .06), (.20, .62, 1), (1, .48, .14); Y = (.55, 1, .22)
ALL = {
    "thrum": ((1, .22, .06), (.9, .2, .08), {"drone": (drone_, 24, 10.5, [], [(0, -3.4, 0, .9, E)]), "mule": (mule, 100, 23, [], [(s * 1.8, -9.7, .7, 1.4, E) for s in (-1, 1)]), "hunter": (hunter, 42, 18, [], [(0, -5.7, .2, 1.1, E)]), "hive": (hive, 298, 93, [], [(0, s * 10, z - 6, 3, E) for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1))])}),
    "naiun": ((.34, .82, 1), (.15, .5, .7), {"lantern": (lantern, 22, 8, [], [(0, 2.4, .1, .9, G)]), "whale": (whale, 118, 32, [], [(0, 2, -3.4, 4.5, G)]), "squid": (squid, 60, 17, [], [(s * 1.45, -3.6, .2, .9, G) for s in (-1, 1)]), "orca": (orca, 38, 14.5, [], [(s * .9, 3.1, .5, .6, G) for s in (-1, 1)]), "reef": (reef, 304, 96, [], [(0, s * 10, z - 5, 5, G) for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1))])}),
    "green": ((.62, 1, .30), (.4, .6, .15), {"samara": (samara, 24, 8, [], [(0, 2.4, .3, .8, Y)]), "gourd": (gourd_ship, 108, 33, [], [(0, y + 2.6, 1.0, 1.1, Y) for y in (-9.4, -3.6, 2.6, 8.2)]), "pod": (pod, 58, 18, [], [(0, 0, .4, 2.6, Y)]), "beetle": (beetle, 34, 11, [], [(0, -4.0, .1, .9, Y)]), "tree": (tree, 312, 100, [], [(x, s * 10, z - 5.6, 2.6, Y) for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)) for x in (-5.5, 5.5)])}),
    "velune": ((1, .72, .42), (.9, .5, .2), {"moth": (moth, 20, 6.5, [], [(0, -.3, -1.0, 1.3, A_)]), "barge": (lantern_barge, 104, 27, [], [(0, 13.4, 4.9, 2.4, A_), *[(s * 1.5, y, 2.0, 2.0, A_) for s in (-1, 1) for y in (-4.4, 2.4, 9.2)]]), "lamp": (ferry, 58, 19, [], [(0, 0, 0, 3.6, A_)]), "guard": (guard, 34, 13, [], [(0, -4.6, 0, .9, A_)]), "candle": (candle, 300, 94, [], [(0, 0, 43, 8, A_), *[(0, s * 10, z - 5, 6, A_) for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1))]])}),
}
# (How each works its skins: hullwork.py GRAIN. In lengths of a ship's own.)
GRAINS = {"thrum": {"deep": .16, "fine": 1.1, "tone": .75, "veins": ((1, .20, .06), .05, .22), "more": 1.7}, "naiun": {"deep": .10, "fine": .9, "tone": .45, "veins": ((.26, .80, 1), .07, .34), "more": 1.8}, "green": {"deep": .06, "fine": .8, "tone": .35, "veins": None, "more": 1.2}, "velune": {"deep": .02, "fine": .8, "tone": .22, "veins": None, "more": 1.3}}
if __name__ == "__main__":
    for people, (fire, cast, rows) in ALL.items():
        for name, (make, metres, long, engines, lights) in rows.items():
            if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name, people): continue
            GRAIN.update(GRAINS[people]); ship(f"{people}-{name}", make, metres, long, sys.argv[1], fire, engines, lights, cast, forged=True)
