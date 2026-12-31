"""The green Liss' ships in space: they are grown on the reefs, not built. Bells in tiers with a lit gallery under each, baskets woven of glass for pearls as large as houses, two halves of a shell with decks between them, a round body full of lances.
python green_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import naiun_fleet as n_; from naiun_fleet import *
b.RIM, b.HEART, b.HAZE = [.52, 1.0, .74], [1.0, 1.0, .92], [.16, .42, .28]
b.MATS.update({"gold": ((.90, .72, .40), .28, .62, .03, .06), "ivory": ((.90, .87, .77), .34, .04, .03, .05), "ivory2": ((.68, .66, .54), .38, .04, 0, .06), "bark": ((.235, .195, .14), .62, .02, 0, .06), "jade": ((.20, .38, .24), .26, .12, 0, .06), "jade2": ((.15, .29, .20), .28, .12, 0, .06), "moss": ((.17, .27, .09), .85, 0, 0, .14), "coral": ((.70, .50, .44), .42, 0, .03, .10), "rose": ((.86, .66, .56), .40, 0, .04, .08), "teal": ((.12, .42, .37), .34, .04, .04, .10), "amber": ((.80, .47, .14), .16, .10, .05, .06), "plum": ((.36, .13, .20), .20, .10, .02, .08), "soil": ((.115, .095, .06), .8, 0, 0, .1), "pool": ((.10, .42, .42), .06, .2, .10, 0),
    "gun": ((.095, .115, .075), .45, .25, 0, .2), "gun2": ((.19, .205, .13), .42, .3, 0, .18), "ink": ((.022, .030, .018), .55, .1, 0, .1), "steel": ((.60, .54, .36), .32, .6, 0, .1), "copper": ((.50, .36, .18), .36, .5, 0, .12), "shell": ((.82, .79, .68), .34, .04, 0, .05), "metal": ((.78, .64, .38), .3, .6, 0, .06), "rib": ((.82, .79, .68), .34, .04, 0, .05), "rib2": ((.52, .52, .36), .40, .04, 0, .08), "nacre": ((.86, .80, .68), .2, .2, .02, .04),
    "cyan": ((.62, 1, .84), .4, 0, .74, .1), "violet": ((1, .76, .56), .4, 0, .70, .1), "warm": ((1, .86, .66), .5, 0, .60, .15), "cool": ((.80, 1, .62), .5, 0, .58, .15), "dimlit": ((.60, .62, .30), .5, 0, .42, 0), "deep glass": ((.07, .17, .10), .06, .2, .12, 0)})
def line_of(points): p = np.asarray(points, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); return CubicSpline(d / d[-1], p) if len(p) > 2 else (lambda t: p[0] + (p[1] - p[0]) * t)
def stone(p, size, v=0.0, lit=0.0):
    """What coral leaves behind: cream, full of pores, rose and at last coral towards its living end."""
    a, e = noise(p, .7 / size), noise(np.asarray(p) + 5, 5.0 / size); c_ = mixed(mixed((.66, .56, .47), (.92, .87, .76), min(1, .25 + .9 * a)), (.86, .62, .54), min(1, max(0, v * 1.5 - .35))); return (*mixed(c_, (.30, .21, .18), min(1, max(0, (e - .60) * 3.4)) * .6), .52, .02, .035 + lit)
def coral(p, way, l, r, deep, g, many=2, spread=.62, v=0.0, step=.2):
    """A branch that forks and forks again; its ends live and glow a little."""
    p, way = np.asarray(p, float), unit(np.asarray(way, float)); a = unit(np.cross(way, g.normal(size=3))); q = p + way * l * .5 + a * l * .07; e = p + way * l; k = 1.0 if deep else .92
    limb([p, q, e], lambda t: (lambda z: (z, z))(r * lerp(1, .86 * k, t)), lambda u, t, w: stone(w, r * 2.2, v + step * t, .05 + .14 * max(0, v + step * t - .6)), (.13, .27, 1), 7, 5)
    if not deep: disc(e, way, ((r * .82, -r * .3), (r * .80, r * .10), (r * .52, r * .52), (r * .05, r * .70)), "rose", 7, 70), disc(e, way, ((r * .34, r * .55), (r * .28, r * .80), (r * .04, r * .9)), "violet", 5); return
    if b.FAR and deep < 2: return
    t0 = g.random() * T
    for i in range(many): t = t0 + T * i / many + g.normal() * .3; c = np.cross(way, a); coral(e - way * r * .2, way + (a * C(t) + c * S(t)) * spread * (.8 + .4 * g.random()), l * (.68 + .22 * g.random()), r * .82, deep - 1, g, many, spread, v + step, step)
def tier(n, y0, r0, y1, r1, flare=.10, lap=.10, part=8, nv=22, rows=(), dark=0.0, form=1.0, turn=0.0):
    """One tier of a bell that looks along y: from the ring (y0, r0) down to its hem (y1, r1), `n` ribs of gold, glass that swells between them, lobes at the hem. `rows`: at which heights windows stand."""
    def P(u, v, g=0.0): a = T * u + turn; e = abs(2 * ((u * n) % 1) - 1); k = S(math.pi / 2 * v ** form); r = lerp(r0, r1, k) * (1 + .040 * (1 - e ** 2) * min(1, v * 3)) + flare * r1 * v ** 7 + g; y = y0 - (y0 - y1) * (1 - C(math.pi / 2 * v)) ** .92 - lap * r1 * v ** 9 * (1 - e ** 2.4) - .02 * r1 * v; return np.array([S(a) * r, y, C(a) * r])
    size = r1
    def look(u, v, p):
        q = (u * n) % 1; e = abs(2 * q - 1); a, c = noise(p, 2.2 / size), noise(np.asarray(p) + 9, 9 / size); vein = band(v * 9 + 1.5 * e ** 1.4 + .5 * a, .035, .09) * (1 - e ** 6); c_ = mixed(mixed((.065, .19, .185), (.20, .44, .39), min(1, max(0, .15 + .75 * v + .9 * (a - .5) + .5 * (c - .5)))), (.52, .66, .54), .62 * vein); c_ = mixed(c_, (.05, .06, .05), dark)
        rib_ = max(0, (e - .93) / .07); c_ = mixed(c_, (.74, .68, .48), rib_); h = max(0, (v - .80) * 5); c_ = mixed(c_, (.80, .74, .60), min(1, max(0, v - .70) * 5) * (.85 - .25 * e)); c_ = mixed(c_, (.74, .56, .50), min(1, max(0, v - .87 + .05 * (1 - e)) * 8) * .92); return (*c_, .24 + .12 * c, .06, .02 + .16 * vein * (.4 + .6 * v) + .10 * h)
    cap(P, np.array([0, y1 - r1 * .5, 0]), n * part, nv, look)
    # Under it: pale skin that takes the light of the gallery, with folds.
    under = lambda u, v: P(1 - u, v, -.018 * size) - np.array([0, .012 * size, 0]); p_ = lambda u, v: under(u, v); o = np.array([0, y1 - r1 * .5, 0]); inward = np.cross(p_(.6 / n, .5) - p_(.4 / n, .5), p_(.5 / n, .6) - p_(.5 / n, .4)) @ (p_(.5 / n, .5) - o) < 0
    skin(under if inward else (lambda u, v: under(1 - u, v)), n * 4, nv // 2, lambda u, v, p: (lambda e: (*mixed(mixed((.62, .36, .28), (.86, .74, .55), .5 + .5 * C(T * 2 * e)), (.70, .50, .44), max(0, v - .7) * 2), .45, .02, .16 * (1 - .75 * v) + .03))(abs(2 * ((u * n) % 1) - 1)), False)
    for i in range(n):
        if b.FAR and i % 2: continue
        pipe([P(i / n, v, .004 * size) for v in np.linspace(.0, .97, 5 if b.FAR else 15)], size * .0085, "gold", 7)
        if b.FAR: continue
        disc(P((i + .5) / n, .995), (P((i + .5) / n, 1) - P((i + .5) / n, .93)), ((.018 * size, -.01 * size), (.020 * size, .008 * size), (.012 * size, .022 * size), (.002 * size, .028 * size)), "violet", 12, 80)
        for v in rows:
            for q in np.linspace(.18, .82, 9 if n < 30 else 6): p = P((i + q) / n, v); w = unit(np.cross(P((i + q) / n + .002, v) - p, P((i + q) / n, v + .01) - p)); w = w if w @ (p - o) > 0 else -w; k = size * .0175; h = noise((i * 1.7, q * 9, v * 31), 1.0); w_ = .30 * (1 - .5 * abs(2 * q - 1) ** 2); disc(p, w, ((1.10 * k, -.04 * k), (1.03 * k, .07 * k)), "gold", 9, wide=w_, up=(0, 1, 0)); disc(p, w, ((.90 * k, .085 * k), ), "deep glass" if h < .42 else "cool" if h < .47 else "warm", 9, wide=w_, up=(0, 1, 0))
    if not b.FAR:
        # (Floors: a sill of gold under each row of windows; between the ribs the edges of the years it took to grow.)
        for v in rows: pipe([P(u, v + .062, .001 * size) for u in np.linspace(0, 1, n * 6 + 1)], size * .0022, "gold", 3)
        for i in range(n): [pipe([P((i + .04 + .92 * q) / n, v + .020 * S(math.pi * q), .0006 * size) for q in np.linspace(0, 1, 9)], size * .0013, "jade", 3) for v in (.20, .30, .81, .87)]
    if not b.FAR: pipe([P(u, 1, 0) for u in np.linspace(0, 1, n * part + 1)], size * .010, "rose", 5)
    return P
def gallery(y, r, h, n, wall=.90):
    """An open storey between two tiers: white columns that spread like cups, a lit wall behind them with doors, people's lamps on the rail."""
    with at(0, y, 0): hoop(r * .50, r * 1.05, -h * .5 - .10 * h, -h * .5, "ivory", ch=.02 * h, sides=n if not b.FAR else 16); hoop(r * wall * .92, r * wall, -h * .5, h * .5, "warm" if b.FAR else "nacre", sides=n if not b.FAR else 16)
    if b.FAR: return
    with at(0, y, 0): hoop(r * 1.02, r * 1.04, -h * .16, -h * .12, "gold", sides=n)
    for i in range(n):
        a = T * i / n; e = np.array([S(a), 0, C(a)]); o = e * r + (0, y, 0)
        with at(*(o - (0, h * .5, 0))): turned([(h * .13, 0), (h * .07, h * .12), (h * .055, h * .5), (h * .09, h * .80), (h * .24, h * .97), (h * .30, h)], "ivory", sides=8, soft=60)
        a += T / n / 2; e = np.array([S(a), 0, C(a)]); disc(e * r * wall + (0, y - .06 * h, 0), e, ((.30 * h, -.02 * h), (.29 * h, .03 * h), (.24 * h, .03 * h)), "gold", 12, wide=1.0); disc(e * r * wall + (0, y - .06 * h, 0), e, ((.24 * h, .045 * h), (.1 * h, .06 * h)), "warm" if i % 5 else "cyan", 12)
def ribbon(points, wide, face, fold, many, tone=0.0, nu=8, nv=90, r=.2):
    """An arm of thin skin, folded along both hems like lace, a cord of light in its middle."""
    f = line_of(points); W = wide if callable(wide) else along((0, wide * .35), (.12, wide), (.55, wide * .75), (1, .03 * wide)); face = np.asarray(face, float); way = lambda t: unit(f(min(1, t + .01)) - f(max(0, t - .01)))
    def P(u, v): e = 2 * u - 1; g = way(v); s = unit(np.cross(g, face)); m = np.cross(s, g); w = float(W(v)); a = abs(e); return f(v) + s * e * w * (1 - .12 * S(many * T * v) ** 2 * a) + m * (fold * w * a ** 1.5 * S(many * T * v + (1.3 if e > 0 else 0) + a) + .30 * w * a * a)
    def look(u, v, p): e = abs(2 * u - 1); n = noise(p, 1.4 / float(W(.3))); c_ = mixed(mixed((.60, .56, .40), (.66, .47, .41), min(1, e * 1.25 + .5 * (n - .5))), (.90, .72, .61), max(0, e - .84) * 5); c_ = mixed(c_, (.15, .33, .25), tone * (1 - e) + .55 * max(0, .5 - e)); return (*c_, .40, .03, .03 + .10 * max(0, e - .84) * 5 + .06 * n * (1 - e))
    hw.THIN = r * .8; skin(P, nu, nv, look, False, True, plain=False); pipe([P(.5, v) for v in np.linspace(0, .985, 10 if b.FAR else 40)], r, "ivory", 5); pipe([P(.5, v) - np.cross(unit(np.cross(way(v), face)), way(v)) * r * 1.0 for v in np.linspace(.02, .97, 8 if b.FAR else 40)], r * .55, "cyan", 4)
    if not b.FAR: [pipe([P(q, v) for v in np.linspace(0, 1, nv)], r * .42, "rose", 4) for q in (0, 1)]
    return P
def string(points, r, every, m="violet"):
    """A thread with drops of light on it, the largest at its end."""
    f = line_of(points); pipe([f(t) for t in np.linspace(0, 1, 6 if b.FAR else 26)], r, "ivory2", 4)
    for i in range(every if not b.FAR else 2): t = (i + 1) / (every if not b.FAR else 2); k = r * (1.9 if t < 1 else 3.6); g = unit(f(t) - f(t - .02)); disc(f(t) - g * k, g, ((k * .2, 0), (k * .85, k * .45), (k, k), (k * .85, k * 1.55), (k * .2, k * 2)), m if i % 3 else "cyan", 7, 80)
def driver(x, y, z, r, long, n=11):
    """What drives it: light out of a cup of shell, ribs of gold on it, a ring of lace round its root."""
    turbine(x, y, z, r, long, 2, 14, .9)
    if b.FAR: return
    with at(x, y, z):
        P = lambda u, v: (lambda a, k: np.array([S(a) * k, r * (1.5 - 2.3 * v), C(a) * k]))(T * u, r * (1.02 + .20 * S(math.pi * (.15 + .5 * v)) + .30 * v ** 4) * (1 + .035 * abs(C(math.pi * n * u)))); cap(P, np.array([0, r * .3, 0]), n * 6, 10, lambda u, v, p: (*mixed(mixed((.10, .25, .19), (.76, .70, .54), .5 + .5 * S(v * 26 + noise(p, 2 / r) * 2)), (.70, .50, .44), max(0, v - .75) * 4), .34, .05, .02)); pipe([P(u, 1) for u in np.linspace(0, 1, n * 6 + 1)], r * .035, "rose", 5)
        hoop(r * .98, r * 1.16, r * 1.42, r * 1.62, "gold", ch=.03 * r, sides=26)
def basket(f, r, y0, y1, m, wire, rings, wind=.9, tone="ivory", skirts=4):
    """A tube woven of glass: threads wound to both sides, rings between, outside a frill that climbs round it."""
    at_ = lambda y, a, g=0.0: f(y) + np.array([S(a), 0, C(a)]) * (float(r(y)) + g); ys = np.linspace(y0, y1, 9 if b.FAR else 40)
    for q in (-1, 1):
        for i in range(m if not b.FAR else m // 2): pipe([at_(y, T * i / (m if not b.FAR else m // 2) + q * wind * T * (y - y0) / (y1 - y0), .4 * wire * q) for y in ys], wire, tone if (i + (q > 0)) % 3 else "rib2", 5)
    if not b.FAR: [pipe([at_(y, a) for a in np.linspace(0, T, 34)], wire * .8, "ivory2", 4) for y in np.linspace(y0, y1, rings)]
    for i in range(skirts):
        P = lambda u, v, i=i: (lambda y, a, h: at_(y, a, wire + h * v) + np.array([0, .35 * h * v * S(u * 60 + v), 0]))(lerp(y0 + 1, y1 - 1, u), T * (i / skirts + 1.05 * u), .30 * float(r(lerp(y0, y1, u))) * S(math.pi * (.08 + .88 * u)) ** .6); hw.THIN = wire * .5
        skin(P, 96, 6, lambda u, v, p: (*mixed(mixed((.17, .35, .27), (.72, .64, .47), v * .8), (.70, .50, .44), max(0, v - .6) * 2.4), .38, .04, .02 + .10 * max(0, v - .7)), False, True)
        if not b.FAR: pipe([P(u, 1) for u in np.linspace(0, 1, 97)], wire * .55, "rose", 4)
    return at_
def pearl(p, r, tones, seed=0, straps=3):
    """A pearl as large as a house: nacre in clouds, held in straps of gold."""
    first = len(b.made); p = np.asarray(p, float); n = 10 if b.FAR else 34
    with at(*p, tilt=90): turned([(max(.01, r * S(t)), -r * C(t)) for t in np.linspace(0, math.pi, 6 if b.FAR else 19)], "nacre", sides=n, soft=80)
    x, y, z = (np.asarray(q, float) for q in tones); dyed(first, lambda v: (lambda k, h: x * (1 - k)[:, None] + y * k[:, None] + (z - y) * (np.clip(h - .5, 0, 1) * 1.7)[:, None])(np.clip((cloudy((v - p) * (1, 1, 2.2), 1.1 / r, 4, seed) - .28) * 2.0, 0, 1), cloudy(v - p, 2.6 / r, 3, seed + 5)))
    if not b.FAR: 
        for i in range(straps):
            with at(*p, turn=180 * i / straps + 20 * seed): hoop(r * 1.005, r * 1.045, -r * .035, r * .035, "gold", ch=.008 * r, sides=36)

def bell():
    """The great one, 415 m: a bell in four tiers, 200 m across, a town in the galleries between them; behind it eight arms of lace, and in their middle a woven shaft with what drives it."""
    n = 18
    with at(0, 0, 0):
        tier(9, 215, .5, 196, 26, .10, .16, 10, 12, (.62,)); gallery(193, 24, 6.5, 30); tier(n, 190, 25, 164, 52, .09, .12, 7, 12, (.54, .70)); gallery(159, 47, 8, 52); tier(n, 155, 49, 122, 78, .08, .11, 8, 14, (.46, .60, .74)); gallery(116, 70, 9, 72); tier(n * 2, 111, 73, 62, 95, .10, .10, 7, 13, (.40, .55, .70))
        disc((0, 214, 0), (0, 1, 0), ((3.4, -3), (3.6, 1.2), (2.4, 2.6)), "gold", 20); globe(0, 219, 0, 3.6, True)
    # The dark under it, and a ceiling full of lamps.
    with at(0, 0, 0): turned([(94, 66), (70, 84), (40, 92), (13, 80), (11, 60)], "jade2", sides=40 if not b.FAR else 12, soft=60)
    g = np.random.default_rng(5)
    for i in range(130 if not b.FAR else 0): a, q = i * 2.39996, 16 + 72 * math.sqrt((i + .5) / 130); y = float(np.interp(q, (13, 40, 70, 94), (80, 92, 84, 66))) - .4; disc((S(a) * q, y, C(a) * q), (0, -1, 0), ((1.5, 0), (1.3, .5), (.9, .7)), "gold", 8); disc((S(a) * q, y - .5, C(a) * q), (0, -1, 0), ((.95, 0), (.6, .5), (.1, .7)), ("warm", "cyan", "violet")[i % 3], 8)
    r = along((-138, 9), (-120, 12.5), (-60, 9.5), (0, 9.5), (60, 13), (84, 20)); f = lambda y: np.array([0, y, 0.0]); basket(f, r, -134, 82, 12, .62, 34, 1.4, "ivory", 3)
    with at(0, 0, 0): turned([(float(r(y)) * .70, y) for y in np.linspace(-134, 82, 12)], "gun2", sides=20 if not b.FAR else 8, soft=60)
    for y in range(-124, 74, 11):
        if b.FAR: break
        for i in range(8): a = T * (i + .5 * (y % 2)) / 8; e = np.array([S(a), 0, C(a)]); disc(e * float(r(y)) * .70 + (0, y, 0), e, ((1.0, -.1), (.9, .4), (.4, .6)), "warm" if i % 3 else "cyan", 10)
    driver(0, -146, 0, 12, 34, 15); twice_(lambda: [driver(20, -96, z, 6.0, 24, 11) for z in (12, -12)]); twice_(lambda: [limb([(20, -74, z), (15, -58, z * .8), (7, -44, z * .4)], lambda t: (3.4, 3.4), lambda u, v, p: stone(p, 6.0, .3 * (1 - v)), (0, .1, 1), 12, 14) for z in (12, -12)])
    for i in range(8):
        a = T * (i + .5) / 8; e = np.array([S(a), 0, C(a)]); s = np.array([C(a), 0, -S(a)]); k = (1.0, .82)[i % 2]; ribbon([e * 60 + (0, 76, 0), e * 58 + (0, 20, 0), e * 50 + s * 9 + (0, -60 * k, 0), e * 44 - s * 5 + (0, -140 * k, 0), e * (50 if i % 2 else 38) + s * 8 + (0, -218 * k, 0)], (19, 14)[i % 2], e, .46, (15, 12)[i % 2], .3 * (i % 2), 8, 84, .75)
    for i in range(16): a = T * (i + .25) / 16; e = np.array([S(a), 0, C(a)]); s = np.array([C(a), 0, -S(a)]); l = 90 + 34 * (i * 5 % 4); string([e * 90 + (0, 60, 0), e * 88 + s * 4 + (0, 60 - l * .5, 0), e * 80 - s * 3 + (0, 60 - l, 0)], .55, 9)
def trader():
    """The merchant, 112 m: a basket woven of glass, a little bent, in it a row of pearls, each the size of a house, each full of something; a sieve closes it ahead, behind stands a tuft of glass hair that steers it."""
    r = along((-36, 4.4), (-24, 7.0), (0, 10.0), (24, 10.6), (36, 9.0)); f = lambda y: np.array([0, y, 5.5 * (y / 46) ** 2 - 2.0]); at_ = basket(f, r, -36, 36, 14, .30, 19, .80, "ivory", 4)
    tones = (((.80, .74, .60), (.90, .72, .61), (.96, .90, .80)), ((.12, .36, .33), (.38, .66, .56), (.86, .92, .74)), ((.70, .32, .26), (.90, .62, .48), (.98, .88, .72)), ((.72, .70, .60), (.90, .87, .76), (.62, .84, .76)), ((.62, .40, .14), (.88, .68, .34), (1, .92, .70)))
    for i, (y, R) in enumerate(((-24.5, 5.6), (-11.4, 6.8), (3.4, 7.6), (19.0, 7.7), (32.2, 5.4))): pearl(f(y), R, tones[i], i)
    # The keel in it: a way with lamps along which the pearls are brought in.
    P = lambda u, v: (lambda y: at_(y, D(180 + lerp(-34, 34, u)), .15))(lerp(-36, 36, v)); cap(P, np.array([0, 0, 4]), 12, 40, lambda u, v, p: stone(p, 5.0, .25)); [disc(at_(y, D(180 + a), .15), at_(y, D(180 + a), 1) - at_(y, D(180 + a), 0), ((.62, -.1), (.58, .3), (.42, .36)), "gold", 12) for y in np.arange(-33, 35, 4.2) for a in (-20, 20)] if not b.FAR else 0; [disc(at_(y, D(180 + a), .5), at_(y, D(180 + a), 1) - at_(y, D(180 + a), 0), ((.42, 0), (.3, .12), (.05, .2)), "warm" if a > 0 else "cyan", 10) for y in np.arange(-33, 35, 4.2) for a in (-20, 20)] if not b.FAR else 0
    # Ahead: the lip and the sieve, with the house of those who steer it in the middle.
    lip = f(36); way = unit(f(37) - f(35)); e_ = np.array([1.0, 0, 0]); u_ = np.cross(e_, way); O = lambda a, k, h: lip + (e_ * S(a) + u_ * C(a)) * k + way * h
    for q in (-1, 1):
        for i in range(12 if not b.FAR else 6): pipe([O(T * i / (12 if not b.FAR else 6) + q * .9 * t, 9.0 * C(t * math.pi / 2 * .74), 9.6 * S(t * math.pi / 2 * .74)) for t in np.linspace(0, 1, 9)], .26, "ivory", 5)
    L = lambda u, v: O(T * u, 8.7 + 1.9 * S(math.pi * v) + .5 * v * abs(S(T * 7 * u)), -1.4 + 3.6 * v); cap(L, lip, 84, 10, lambda u, v, p: (*mixed((.17, .35, .27), (.70, .50, .44), v ** 1.4), .36, .04, .03 + .05 * v)); pipe([L(u, 1) for u in np.linspace(0, 1, 85)], .16, "rose", 4)
    with at(*O(0, 0, 8.6)): turned([(4.6, -1.6), (4.8, -.4), (4.0, .5), (3.3, .9)], "ivory", sides=26 if not b.FAR else 8, soft=50); turned([(3.3, .85), (3.0, 2.1), (1.9, 3.1), (.02, 3.5)], "cool" if b.FAR else "deep glass", sides=26 if not b.FAR else 8, soft=80)
    if not b.FAR:
        with at(*O(0, 0, 8.6)): [pipe([(S(a) * 3.36 * C(t), .9 + 2.7 * S(t), C(a) * 3.36 * C(t)) for t in np.linspace(0, math.pi / 2 - .1, 7)], .10, "gold", 4) for a in np.linspace(0, T, 10)[:-1]]; [lamp(S(a) * 1.7, 1.6, C(a) * 1.7, .35, "warm", "gold", .8) for a in (0, 2.1, 4.2)]
    # Behind: the tuft, and what drives it.
    back = f(-36); g = np.random.default_rng(3)
    with at(*back):
        turned([(4.6, 1.2), (5.0, 0), (4.4, -2.4), (3.0, -5.0), (2.6, -6.2)], "jade2", sides=26 if not b.FAR else 8, soft=50); hoop(4.7, 5.3, -.5, .6, "gold", ch=.1, sides=30 if not b.FAR else 8)
        for i in range(54 if not b.FAR else 12): a = i * 2.39996; k = .35 + .65 * g.random(); e = np.array([S(a), 0, C(a)]); l = 15 + 8 * g.random(); pipe([e * 3.6 + (0, -2, 0), e * (4.4 + 2.0 * k) + (0, -l * .45, .1 * k), e * (4.2 + 6.6 * k ** 2) + (0, -l, .8 * k)], .085 if not b.FAR else .2, ("ivory", "cyan", "ivory2", "ivory")[i % 4], 3); disc(e * (4.2 + 6.6 * k ** 2) + (0, -l, .8 * k), (0, -1, 0), ((.16, -.1), (.20, .1), (.05, .34)), "violet", 5) if not b.FAR else 0
        driver(0, -8.6, 0, 2.3, 9, 11)
    twice_(lambda: (driver(6.6, -33, -4.6, 1.5, 6.6, 9), limb([(6.6, -27.5, -4.6), (6.2, -23, -3.4), (5.2, -18, -2.0)], lambda t: (.95, .95), lambda u, v, p: stone(p, 2.0, .4 * (1 - v)), (0, .1, 1), 10, 12)))
def fan():
    """Where folk travel, 36 m across: the two halves of a ribbed shell, open ahead; between them three decks with all their lamps, at both lips a hem of lace full of small eyes of light."""
    L, H, y0, n, top = 35.0, 8.6, -18.0, 15, D(64)
    def P(u, v, g, k=0.0): a = lerp(-top, top, u); q = abs(2 * u - 1); w = abs(S(math.pi * n * u)); l = L * v * (1 - .10 * q ** 2) * (1 + .020 * w * v); return np.array([S(a) * l, y0 + C(a) * l, g * (H * S(math.pi * (.03 + .74 * v)) ** .85 * (1 - .72 * q ** 2.4) + (.62 * w * v ** .7 - .2 + .07 * S(v * v * 68)) * (1 - .4 * q) + .5 + k)])
    def look(u, v, p):
        w = abs(S(math.pi * n * u)); a = noise(p, .22); k = .5 + .5 * S(v * v * 34 + 2.2 * a); c_ = mixed(mixed((.10, .27, .21), (.78, .72, .56), min(1, max(0, .15 + .55 * k + .45 * (v - .4)))), (.80, .53, .44), min(1, max(0, (v - .58) * 1.9)) * (.45 + .55 * k)); c_ = mixed(c_, (.10, .10, .08), .62 * (1 - w) ** 3); return (*c_, .34 + .1 * a, .04, .012)
    for g in (-1, 1):
        cap(lambda u, v: P(u, lerp(.05, 1, v), g), np.array([0, 2.0, 0]), n * 8, 40, look); I = lambda u, v: P(u, lerp(.05, 1, v), g, -.42); m = np.array([0, 2.0, g * 200.0]); cap(I, m, n * 4, 16, lambda u, v, p: (*mixed((.70, .46, .37), (.90, .82, .66), v), .30, .06, .10))
        pipe([P(u, 1, g, -.2) for u in np.linspace(0, 1, n * 8 + 1 if not b.FAR else 16)], .30, "rose", 6)
        M = lambda u, v: P(lerp(.03, .97, u), 1.0, g, -.5) + (lambda a: np.array([S(a) * 2.6 * v, C(a) * 2.6 * v, -g * (.9 * v - .55 * v * S(u * 88 + v * 2))]))(lerp(-top, top, u)); hw.THIN = .05; skin(M, 150, 6, lambda u, v, p: (*mixed((.62, .36, .30), (.93, .78, .67), v), .42, .02, .05 + .10 * v), False, True)
        for i in range(38 if not b.FAR else 6): q = (i + .5) / (38 if not b.FAR else 6); o = P(lerp(.03, .97, q), 1.0, g, -1.0); a = lerp(-top, top, q); disc(o + (S(a) * .5, C(a) * .5, 0), (S(a), C(a), 0), ((.30, -.2), (.30, .1), (.24, .16)), "gold", 10), disc(o + (S(a) * .5, C(a) * .5, 0), (S(a), C(a), 0), ((.22, .1), (.17, .26), (.03, .33)), "cyan" if i % 3 else "violet", 10, 80)
    # The decks between.
    for i, z in enumerate((-4.9, -1.65, 1.6)):
        k_ = (.80, .92, .84)[i]; E = lambda u, q, h, k=k_: (lambda a: np.array([S(a) * L * k * q * (1 - .10 * (2 * u - 1) ** 2), y0 + C(a) * L * k * q * (1 - .10 * (2 * u - 1) ** 2), z + h]))(lerp(-top * .80, top * .80, u)); wall = lambda u, v: E(u, .90, lerp(.25, 2.95, v)); m = np.array([0, 0, z + 1.0])
        cap(wall, m, 60 if not b.FAR else 12, 4, lambda u, v, p: (*mixed((.52, .42, .32), (.84, .74, .58), v), .4, .02, .16) if not b.FAR else (1, .82, .60, .4, 0, .4))
        for j in range(37 if not b.FAR else 0): u = (j + .5) / 37; o = E(u, .90, 1.42 if j % 3 else 1.30); w_ = unit(o - np.array([0, y0, o[2]])); k = .62 if j % 3 else .80; disc(o, w_, ((k * 1.16, -.05), (k * 1.14, .07), (k * .98, .07)), "gold", 14, wide=.62, up=(0, 0, 1)); s_ = np.array([w_[1], -w_[0], 0]); cap(lambda u, v, o=o, k=k, s_=s_, w_=w_: o + w_ * .11 + (s_ * C(T * u) * .62 + np.array([0, 0, 1]) * S(T * u)) * k * (.03 + .97 * v), o - w_ * 9, 14, 1, lambda u, v, p, j=j: (*mixed((1, .90, .74), (.92, .70, .48), v), .4, 0, 0 if j % 7 == 3 else .46 if j % 3 else .60))
        cap(lambda u, v: E(u, .97, lerp(-.35, .25, v)), m, 48, 2, lambda u, v, p: (.80, .77, .66, .34, .04, .02)); cap(lambda u, v: E(u, lerp(.3, .97, v), .25), np.array([0, 0, z - 90.0]), 40, 4, lambda u, v, p: (.36, .27, .19, .5, .02, .08)); cap(lambda u, v: E(u, lerp(.3, .97, v), -.35), np.array([0, 0, z + 90.0]), 40, 4, lambda u, v, p: (.62, .52, .40, .5, .02, .06))
        if b.FAR: continue
        pipe([E(u, .965, 1.05) for u in np.linspace(0, 1, 50)], .06, "gold", 4)
        for j in range(23): o = E((j + .5) / 23, .945, .2); pipe([o, o + (0, 0, .85)], .045, "gold", 4); 
        for j in range(12):
            with at(*E((j + .5) / 12, .93, .25), tilt=90): turned([(.26, 0), (.13, .3), (.11, 1.4), (.18, 2.2), (.52, 2.72), (.62, 2.8)], "ivory", sides=9, soft=60)
    # The hinge, with its two ears, and what drives it.
    limb([(-9.5, y0 + 1.6, 0), (0, y0 - .4, 0), (9.5, y0 + 1.6, 0)], lambda t: (lambda k: (k, k * 1.15))(1.1 + 1.9 * S(math.pi * t) ** .7), lambda u, v, p: stone(p, 2.6, .25), (0, 0, 1), 18, 30)
    def side():
        driver(6.0, y0 - 4.2, 0, 1.6, 6.4, 9)
        ribbon([(8.6, y0 + 1.5, 0), (13, y0 - 3, .5), (16.5, y0 - 9.5, 1.6), (18, y0 - 17, 1.0)], along((0, 1.0), (.3, 2.1), (1, .1)), (0, 0, 1), .45, 6, .2, 8, 46, .14)
    twice_(side); driver(0, y0 - 4.8, 0, 1.7, 7, 9)
def lances():
    """Those who keep order, 44 m: a dark round body in five parts, studded, and out of it lances, five long ones that look where it looks; between them the eye of the great light."""
    n = 5; r = lambda t: 4.3 * S(t) ** .85; Y = lambda t: 4.0 * C(t) - 4.0
    for i in range(n * 2):
        wide_ = i % 2 == 0; a0 = T * (i // 2 + (0 if wide_ else .64)) / n; da = T * (.64 if wide_ else .36) / n
        P = lambda u, v, a0=a0, da=da, wide_=wide_: (lambda a, t: np.array([S(a) * r(t), Y(t), C(a) * r(t)]) * (1 + (.10 if wide_ else .02) * S(math.pi * u) * S(t), 1, 1 + (.10 if wide_ else .02) * S(math.pi * u) * S(t)))(a0 + da * u, lerp(.36, math.pi - .36, v))
        for j in range(7 if not b.FAR else 3): J = 7 if not b.FAR else 3; plate_(part_of(P, 0, 1, j / J, (j + 1) / J), np.array([0, -4.0, 0]), ("jade2", "gun", "jade2")[(i + j) % 3] if wide_ else "ivory2", .16, .06, .04, 7 if wide_ else 4, 3)
        if b.FAR: continue
        for j in range(7):
            for u in ((.28, .72) if wide_ else (.5,)):
                p = P(u, (j + .5) / 7); w = unit(p - np.array([0, -4.0, 0]))
                if wide_: k = .42 * S(lerp(.36, math.pi - .36, (j + .5) / 7)) + .12; disc(p + w * .14, w, ((k * 1.3, -.05), (k * 1.1, .14), (k * .62, .22), (k * .5, .42), (k * .05, .56)), "ivory2", 10, 60)
                else: disc(p + w * .15, w, ((.22, -.05), (.2, .08), (.05, .16)), "cyan" if j % 2 else "violet", 8)
    for i in range(n):
        a = T * (i + .32) / n; e = np.array([S(a), 0, C(a)]); o = np.array([0, -2.6, 0]) + e * 4.25
        disc(o - e * .3, unit(e + np.array([0, .8, 0])), ((1.35, -.4), (1.35, .2), (1.0, .7), (.75, .8)), "gold", 18)
        way = [o, o + e * .9 + (0, 1.5, 0), o + e * .9 + (0, 8.0, 0), o - e * .6 + (0, 18, 0), o - e * 2.4 + (0, 29, 0)]; size = along((0, .60), (.06, .50), (.4, .40), (1, .025))
        limb(way, lambda t: (float(size(t)), float(size(t))), lambda u, v, p: (*mixed(mixed((.05, .10, .095), (.20, .34, .30), .5 + .5 * C(T * 9 * u)), (.84, .72, .60), max(0, v - .45) * 1.8), .24, .16, .10 * max(0, v - .8) * 5), (.1, .2, 1), 36, 30, bend=lambda q, t: 1 + .10 * C(9 * q))
        if not b.FAR: c_ = line_of(way); [disc(c_(t), c_(t + .01) - c_(t - .01), ((float(size(t)) * 1.0, -.16), (float(size(t)) * 1.32, -.10), (float(size(t)) * 1.32, .10), (float(size(t)) * 1.0, .16)), "gold", 14) for t in (.10, .24, .27, .46, .64, .66)]
        for q, l in ((.5, 9.5), (-.5, 9.5)):
            a2 = a + q * T / n; e2 = np.array([S(a2), 0, C(a2)]); o2 = np.array([0, -6.4, 0]) + e2 * 3.5
            if q > 0: limb([o2, o2 + e2 * 3.4 - (0, 2.6, 0), o2 + e2 * 5.6 - (0, 9.0, 0)], lambda t: (lambda k: (k, k))(.42 * (1 - t) + .04), lambda u, v, p: (*mixed((.055, .10, .085), (.60, .52, .36), band(v * 7, .04, .03)), .3, .1, 0), (.1, .2, 1), 8, 18)
        for q in (-1, 1): s = np.array([C(a), 0, -S(a)]); o3 = np.array([0, -4.6, 0]) + e * 3.9 + s * q * 1.5; limb([o3, o3 + e * 2.6 + s * q * 1.0 + (0, 1.4, 0), o3 + e * 3.8 + s * q * 1.6 + (0, 5.4, 0)], lambda t: (lambda k: (k, k))(.24 * (1 - t) + .02), lambda u, v, p: (*mixed((.07, .12, .10), (.80, .44, .33), v), .3, .1, 0), (.1, .2, 1), 6, 10)
    with at(0, -.4, 0): turned([(2.2, -.9), (2.35, .2), (1.9, .9), (1.6, .8)], "gold", sides=28 if not b.FAR else 8); turned([(1.6, .7), (1.3, 1.5), (.7, 2.0), (.02, 2.1)], "deep glass", sides=28 if not b.FAR else 8, soft=80); turned([(.62, 1.9), (.55, 2.15), (.02, 2.35)], "cyan", sides=18 if not b.FAR else 6, soft=80)
    driver(0, -10.6, 0, 1.7, 7, 9)
    if not b.FAR: [string([np.array([S(a), 0, C(a)]) * 2.0 + (0, -8.0, 0), np.array([S(a), 0, C(a)]) * 3.0 + (0, -11.5, 0), np.array([S(a), 0, C(a)]) * 2.6 + (0, -16, 0)], .06, 5) for a in np.linspace(.3, .3 + T, 6)[:-1]]
def small():
    """The smallest, 20 m: a little bell, in it one round room with somebody at home, five short arms behind."""
    tier(12, 7.0, 2.25, 4.2, 3.5, .08, .12, 7, 9); gallery(3.7, 3.0, .9, 18); tier(12, 3.3, 3.1, -1.6, 4.7, .10, .15, 8, 14, (.34, .46)); globe(0, 6.9, 0, 2.15, False)
    with at(0, 0, 0): hoop(2.12, 2.62, 6.9, 7.5, "gold", ch=.08, sides=34 if not b.FAR else 8); turned([(4.2, -1.4), (3.2, .2), (1.5, -.2), (1.2, -1.6), (.9, -2.6)], "ivory2", sides=26 if not b.FAR else 7, soft=60)
    if not b.FAR: [pipe([(S(a) * 2.2 * C(t), 6.95 + 2.22 * S(t), C(a) * 2.2 * C(t)) for t in np.linspace(.1, 1.25, 7)], .045, "gold", 5) for a in np.linspace(0, T, 7)[:-1]]; [disc((S(a) * .7, 9.02, C(a) * .7), (0, 1, 0), ((.10, 0), (.08, .06)), "gold", 6) for a in np.linspace(0, T, 7)[:-1]]; hoop(.62, .78, 8.98, 9.10, "gold", ch=.02, sides=20)
    driver(0, -3.6, 0, .95, 4.2, 9)
    for i in range(5): a = T * (i + .5) / 5; e = np.array([S(a), 0, C(a)]); s = np.array([C(a), 0, -S(a)]); ribbon([e * 3.0 + (0, 2.4, 0), e * 3.3 + (0, -1, 0), e * 2.9 + s * .5 + (0, -5.0, 0), e * (3.4 - .8 * (i % 2)) - s * .3 + (0, -9.6 + (i % 2), 0)], .95, e, .45, 5, .2 * (i % 2), 8, 40, .07)
    for i in range(10 if not b.FAR else 0): a = T * i / 10; e = np.array([S(a), 0, C(a)]); string([e * 4.7 + (0, -1.6, 0), e * 4.7 + (0, -3.4, 0), e * 4.4 + (0, -5.0 - .8 * (i % 3), 0)], .035, 4)
def quay():
    """The reef, 350 m high: a trunk of coral grown out of three, a bell over it as large as the great ship's upper tiers, branches above and below, and four halves of shells, each large enough for a ship to lie over. Berths as plan.js QUAY has them."""
    r = along((-150, 3.4), (-120, 6.6), (0, 6.0), (110, 5.0), (140, 4.0)); R = along((-150, 1.5), (-120, 5.6), (0, 5.4), (110, 4.4), (140, 2.0)); k_ = lambda i: (lambda z: np.array([C(T * (i / 3 + z / 170)) * R(z), S(T * (i / 3 + z / 170)) * R(z), z])); g = np.random.default_rng(8)
    for i in range(3):
        limb([k_(i)(z) for z in np.linspace(-150, 140, 26)], lambda t: (lambda k: (k * (1 + .05 * S(t * 84)), k * (1 + .05 * S(t * 66 + 2))))(float(r(lerp(-150, 140, t)))), lambda u, v, p: (lambda c_: (*(np.array(c_[:3]) * (.80 + .20 * C(T * 7 * u + v * 60))), *c_[3:]))(stone(p, 11.0, .22 + .5 * abs(2 * v - 1) ** 3)), (.1, 1, .05), 20, 120); pipe([k_(i)(z) + np.array([C(T * (i / 3 + z / 170)), S(T * (i / 3 + z / 170)), 0]) * (r(z) + .1) for z in np.linspace(-140, 132, 90 if not b.FAR else 16)], .30, "cyan", 4)
        for z in np.arange(-136, 130, 6.5):
            if b.FAR or min(abs(z - q) for q in (-128, -64, 0, 64, 118)) < 4: continue
            for q in (-.7, 0, .7): a = T * (i / 3 + z / 170) + q; e = np.array([C(a), S(a), 0]); o = k_(i)(z) + e * float(r(z)) * 1.02; disc(o, e, ((.95, -.4), (.9, .3), (.66, .36)), "gold", 9); disc(o, e, ((.66, .3), (.4, .5), (.05, .55)), "ink" if g.random() < .3 else "warm", 9)
    for z, k in ((-128, 11.0), (-64, 12.6), (0, 12.6), (64, 12.0), (118, 10.2)):
        with at(0, 0, z, tilt=90): hoop(k - 2, k, -1.0, 1.0, "gold", ch=.3, sides=40 if not b.FAR else 10); hoop(k, k + 3.2, -.35, .35, "ivory", ch=.1, sides=40 if not b.FAR else 10); [turned([(k + 3.0, .9), (k + 3.15, .9), (k + 3.15, 1.15), (k + 3.0, 1.15)], "gold", sides=40)] if not b.FAR else 0
    for i in range(9): a = T * i / 9 + .2; e = np.array([C(a), S(a), 0]); coral(e * 5 + (0, 0, -142 + 4 * (i % 3)), e * (.55 + .5 * (i % 2)) + (0, 0, -.8), 15, 3.8, 3 if i % 3 else 4, g, spread=.75, v=.3)
    for i in range(8): a = T * i / 8; e = np.array([C(a), S(a), 0]); coral(e * 5 + (0, 0, 124 - 3 * (i % 2)), e * 1.0 + (0, 0, .42 - .2 * (i % 2)), 11, 2.4, 3, g, spread=.75, v=.4)
    with at(0, 0, 0, tilt=90): tier(9, 186, .4, 172, 15, .10, .15, 10, 12, (.6,)); gallery(169.4, 14, 5, 24); tier(18, 167, 14.6, 140, 38, .10, .12, 8, 18, (.42, .56, .70)); turned([(37, 142), (24, 150), (8, 148), (6, 138)], "jade2", sides=36 if not b.FAR else 10, soft=60); disc((0, 186.5, 0), (0, 1, 0), ((1.8, -1), (1.9, .8), (1.0, 1.6)), "gold", 14); globe(0, 189, 0, 2.2, True)
    for i in range(18): a = T * (i + .5) / 18; e = np.array([C(a), S(a), 0]); l = 9 + 6 * (i * 5 % 3); string([e * 36 + (0, 0, 139), e * 36.4 + (0, 0, 139 - l * .5), e * 35.6 + (0, 0, 139 - l)], .24, 6)
    # Four halves of shells.
    low, n = -27.0, 17
    for z0, g_ in ((-96, -1), (-32, 1), (32, -1), (96, 1)):
        with at(0, 0, z0, 0 if g_ > 0 else 180):
            def P(u, v, e=0.0): a = lerp(-D(80), D(80), u); q = abs(2 * u - 1); w = abs(S(math.pi * n * u)); l = (46 * (1 - .10 * q ** 2) + .8 * w) * v + 7; return np.array([S(a) * l * .92, 4 + C(a) * l, low + 3.0 * v ** 5 + .55 * w * v - e])
            look = lambda u, v, p: (lambda w, a, k: (*mixed(mixed(mixed((.24, .40, .32), (.84, .78, .62), min(1, .20 + .55 * k + .4 * v)), (.80, .54, .45), max(0, v - .70) * 2.6 * (.5 + .5 * k)), (.12, .13, .10), .5 * (1 - w) ** 3), .36, .04, .015))(abs(S(math.pi * n * u)), noise(p, .07), .5 + .5 * S(v * v * 40 + 2 * noise(p, .07)))
            cap(P, np.array([0, 28, low - 300.0]), n * 8, 26, look); cap(lambda u, v: P(u, v, 1.0 + 2.6 * (1 - v)), np.array([0, 28, low + 300.0]), n * 6, 12, lambda u, v, p: (*mixed((.12, .27, .21), (.72, .40, .31), v), .42, .03, .01)); pipe([P(u, 1, .4) for u in np.linspace(0, 1, n * 8 + 1 if not b.FAR else 13)], .72, "rose", 6)
            [light_(P((i + .5) / n, .93) + (0, 0, .1), (0, 0, 1), .70, "cyan" if i % 2 else "violet") for i in range(n if not b.FAR else 0)]
            limb([(0, 5, low - 26), (0, 14, low - 19), (0, 26, low - 9), (0, 33, low - 2.4)], along((0, 4.6), (.5, 3.2), (1, 5.4)) and (lambda t: (lambda k: (k * 1.25, k * .8))(float(along((0, 4.6), (.5, 3.2), (1, 5.2))(t)))), lambda u, v, p: stone(p, 7.0, .2), (0, 0, 1), 18, 30); [limb([(0, 9, low - 22), (q * 10, 20, low - 13), (q * 22, 27, low - 1.6)], lambda t: (2.2 - .7 * t, 2.0 - .7 * t), lambda u, v, p: stone(p, 5.0, .3), (0, 0, 1), 12, 24) for q in (-1, 1)]
            if b.FAR: continue
            for i, (x, y, h) in enumerate(((-36, 16, 9), (36.5, 17, 10), (-33, 27, 6), (33.5, 28, 6.5))): coral((x, y, low - .3), (0, 0, 1), h * .46, h * .12, 3, g, spread=.55, v=.3)
LI, WA = (.72, 1, .52), (1, .74, .46)
ALL = {"great": (bell, 415, 440, [(0, -146, 0, 9.6), (20, -96, 12, 4.8), (20, -96, -12, 4.8)], [(0, 74, 0, 34, WA)]), "gourd": (trader, 112, 112, [(0, -44.6, 1.4, 1.8), (6.6, -33, -4.6, 1.2)], [(0, y, 0, 8, WA) for y in (-4, 11.5, 26)]), "pod": (fan, 34, 58, [(6.0, -22.2, 0, 1.25), (0, -22.8, 0, 1.3)], [(0, 12, 0, 12, WA)]), "beetle": (lances, 44, 44, [(0, -10.6, 0, 1.35)], []), "samara": (small, 20, 20, [(0, -3.6, 0, .76)], [(0, 6.5, 0, 2.6, LI)]), "tree": (quay, 350, 350, [], [(0, s * 32, z - 20, 8, WA) for z, s in ((-96, -1), (-32, 1), (32, -1), (96, 1))])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"green-{name}", make, metres, long, sys.argv[1], (.78, 1, .50), engines, lights[0] if lights else (), (.6, .8, .34), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True, seams=.10)
