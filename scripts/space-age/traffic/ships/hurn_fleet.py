"""The Hurn's ships in space, after their black warship: long pointed plates of iron laid over one another, furnace light in the gaps between them, spikes ahead, a keep with horns and small warm windows, red engines with blades.
python hurn_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import sys, importlib.util; import liss_fleet as k; from liss_fleet import *
_s = importlib.util.spec_from_file_location("great", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../ship-looks/hurn.py")); great = importlib.util.module_from_spec(_s); _s.loader.exec_module(great); horn = great.horn
b.RIM, b.HEART, b.HAZE = [1.0, .30, .10], [1.0, .74, .46], [.62, .10, .03]
# (The same pieces as the Liss' ships, in iron: what is shell there is black plate here, and every light a fire.)
b.MATS.update({"shell": ((.33, .34, .37), .42, .30, 0, .30), "shell2": ((.30, .31, .335), .46, .30, 0, .25), "gold": ((.34, .32, .31), .36, .7, 0, .15), "iron": ((.345, .355, .385), .38, .34, 0, .24), "plate": ((.265, .275, .305), .42, .34, 0, .22), "rust": ((.325, .25, .21), .55, .2, 0, .3), "gun": ((.15, .15, .165), .48, .4, 0, .25), "gun2": ((.23, .235, .25), .42, .45, 0, .22), "ink": ((.022, .020, .022), .6, .2, 0, .1), "steel": ((.40, .385, .38), .34, .75, 0, .15), "copper": ((.42, .22, .12), .4, .7, 0, .2),
    "cyan": ((1, .42, .10), .5, 0, .70, .25), "warm": ((1, .62, .28), .5, 0, .62, .25), "cool": ((1, .74, .42), .5, 0, .60, .2), "dimlit": ((.70, .36, .14), .5, 0, .40, 0), "hot": ((1, .46, .10), .6, 0, .62, .35), "white hot": ((1, .74, .36), .6, 0, .85, .15), "crust": ((.13, .085, .07), .8, .05, .03, .4), "paint": ((0, 0, 0), .5, .1, 0, 0), "worn": ((.52, .50, .50), .40, .5, 0, .2), "bronze": ((.45, .31, .18), .36, .7, 0, .14)})
IRON = ("iron", "iron", "plate", "iron", "rust")
def shape(rx, rz, x=0, z=0, sharp=.72, sink=0):
    """A body with shoulders: f(y, a), `a` its way round in degrees (90 its back, 0 its side, -90 its belly)."""
    rx, rz = (q if callable(q) else (lambda y, q=q: q) for q in (rx, rz)); p = lambda v: math.copysign(abs(v) ** sharp, v); mid = z if callable(z) else (lambda y: z)
    return lambda y, a: np.array([x + p(C(D(a))) * rx(y), y, mid(y) + p(S(D(a))) * rz(y)])
def blade(f, y0, y1, tip, s0, s1, mat, lift, th, r, end=1e9):
    """One plate: straight behind, a point ahead, a ridge along it; its fore part stands off, so that the fire under it shows."""
    sm, ym = (s0 + s1) / 2, (y0 + y1) / 2; n = unit(np.cross(f(ym, s1) - f(ym, s0), f(y1, sm) - f(y0, sm))); q = lambda y, s, e: f(min(y, end), s) + n * e; mid = lift[0] + (lift[1] - lift[0]) * (y1 - y0) / (tip - y0)
    out = np.array([q(y0, s0, lift[0]), q(y0, s1, lift[0]), q(y1, s1, mid), q(tip, sm, lift[1]), q(y1, s0, mid)]); heart = out.mean(0); long = np.linalg.norm(out - heart, axis=1)[:, None]; width = np.linalg.norm(out[1] - out[0]); d = min(th * .5, width * .12); inner = lambda k: heart + (out - heart) * np.maximum(.5, 1 - k / long)
    low, edge_, top = inner(th * .5) - n * th, inner(th * .3), inner(th * .3 + d) + n * d * .8; r = min(r, width * .2); R0, R1 = (top[0] + top[1]) / 2 + n * r, (top[2] + top[4]) / 2 * .8 + top[3] * .2 + n * r * 1.15
    V = [*top, *edge_, *low, R0, R1]; F = [(0, 15, 16, 4), (15, 1, 2, 16), (4, 16, 3), (16, 2, 3), (0, 1, 15)] + [(5 + i, 5 + (i + 1) % 5, (i + 1) % 5, i) for i in range(5)] + [(10 + i, 10 + (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)] + [(14, 13, 12, 11, 10)]
    if b.FAR: b.emit(V, F, mat, soft=24); return
    b.emit(V, F[:5] + F[10:], mat, soft=24); b.emit(V, F[5:10], "worn", soft=24)
    # (On every third: a row of small lamps, or a hatch.)
    if width > th * 7 and b.dice.random() < .30:
        A, B_ = (top[0], top[1]) if b.dice.random() < .5 else (top[1], top[0]); w = unit(B_ - A); o = (lambda u, v: (A * .72 + B_ * .28) + (top[2] * .5 + top[4] * .5 - (top[0] + top[1]) / 2) * (.14 + .62 * u) + w * th * 1.1 * v + n * (r * .56 + d * .3)); m = 5 if b.dice.random() < .7 else 1
        [patch(part_of(o if A is top[1] else (lambda u, v: o(u, 1 - v)), (i + .1) / m, (i + (.62 if m > 1 else .4)) / m, 0, .8), "warm" if m > 1 else "gun2", .10 * th, .04 * th, 0) for i in range(m)]
def strakes(f, y0, y1, spans, step, seed, th=.4, lift=(.1, .9), end=1e9, mats=IRON, ridge=None):
    """Rows of such plates over f, from behind to ahead. `spans`: (from, to in degrees, how many side by side)."""
    dice = np.random.default_rng(seed); step = step * (2.2 if b.FAR else 1)
    for a, e, many in spans:
        many = max(1, round(many / 2)) if b.FAR else many
        for i in range(many):
            y = y0 - step * dice.random()
            while y < y1:
                L = step * (.62 + .85 * dice.random()); s0, s1 = a + (e - a) * i / many, a + (e - a) * (i + 1) / many
                if y + L * .7 > y0 + step * .2: blade(f, max(y, y0), y + L * .74, y + L * 1.5, s0, s1, mats[int(dice.random() * len(mats))], (lift[0], lift[1] * (.6 + .8 * dice.random())), th, ridge or th * .9, end)
                y += L
def banner(f, y, long, a, e, th, k=1.06):
    """The colour of its house: one plate among the others, painted."""
    blade(lambda y, s: f(y, s) * (k, 1, k), y, y + long * .62, y + long, a, e, "paint", (th * .6, th * 1.8), th, th * .9)
def spike(points, r, th, seed, mats=IRON):
    """A spike ahead: a tapering body of plates over fire, drawn out into a point."""
    p = np.asarray(points, float); ys = p[:, 1]; X, Z = PchipInterpolator(ys, p[:, 0]), PchipInterpolator(ys, p[:, 2]); y0, y1 = ys[0], ys[-1]; w = lambda y: r * max(.04, 1 - ((y - y0) / (y1 - y0)) ** 1.6)
    f = lambda y, a: np.array([float(X(min(y, y1))) + C(D(a)) * w(min(y, y1)), y, float(Z(min(y, y1))) + S(D(a)) * w(min(y, y1)) * .85])
    loft([[tuple(f(y, a) * (1, 1, 1)) for a in np.linspace(360, 0, 8, endpoint=False)] for y in np.linspace(y0, y1 - .02 * (y1 - y0), 7 if not b.FAR else 3)], "gun", soft=24)
    if not b.FAR: [patch(part_of(lambda u, v, a=a: f(lerp(y0, lerp(y0, y1, .62), v), a - 22 * (u - .5)) * (1, 1, 1), 0, 1, j / 3 + .06, (j + .55) / 3), "hot", .05 * th, .02, 0, 3, 3) for a in (150, 90, 30, -30, -90, -150) for j in range(3)]
    strakes(f, y0, lerp(y0, y1, .72), [(180, 0, 3), (0, -180, 3)], (y1 - y0) * .30, seed, th, (th * .2, th * 1.6), y1, mats); horn([f(lerp(y0, y1, .60), 90) * (0, 1, 0) + (float(X(lerp(y0, y1, .60))), 0, float(Z(lerp(y0, y1, .60)))), (float(X(lerp(y0, y1, .82))), lerp(y0, y1, .82), float(Z(lerp(y0, y1, .82)))), tuple(p[-1])], w(lerp(y0, y1, .6)) * .86, "iron", .85, 7)
def crucible(x, y, z, w, long, h, full=True):
    """What they bring: an iron trough as long as a house, ribbed, and in it metal that still glows under its crust. (`full` False: ore.)"""
    with at(x, y, z):
        lo, up = .62, 1.0; ring = lambda q, s: [(q * w * s, long * s * .5 - (1 - s) * long * .2, 0), (q * w * s, -long * s * .5 + (1 - s) * long * .2, 0)]
        A = lambda s, zz, e=0: [(-w * s + .22 * w, long / 2 * (.86 + .14 * s) + e, zz), (w * s - .22 * w, long / 2 * (.86 + .14 * s) + e, zz), (w * s + e, long / 2 * (.86 + .14 * s) - .22 * w, zz), (w * s + e, -long / 2 * (.86 + .14 * s) + .22 * w, zz), (w * s - .22 * w, -long / 2 * (.86 + .14 * s) - e, zz), (-w * s + .22 * w, -long / 2 * (.86 + .14 * s) - e, zz), (-w * s - e, -long / 2 * (.86 + .14 * s) + .22 * w, zz), (-w * s - e, long / 2 * (.86 + .14 * s) - .22 * w, zz)][::-1]
        t = .05 * w; loft([A(lo, -h), A(lo + .1, -h * .8), A(up, h * .1), A(up, h * .62)], "plate", soft=20); loft([A(up, h * .56, t), A(up, h * .60, 2 * t), A(up, h * .76, 2 * t), A(up, h * .80, t), A(up - .10, h * .80, 0), A(up - .12, h * .50, 0)], "gun2", soft=20)
        P = lambda u, v: (lerp(-.84, .84, u) * w, lerp(-.46, .46, v) * long, h * .60)
        if b.FAR: patch(P, "hot" if full else "rust", .02); return
        if full: patch(P, "white hot", .02, .01, 0, 2, 2); clad(P, ("crust", "crust", "hot"), 3, max(3, round(long / w * 1.8)), th=.05 * w, ch=.02 * w, gap=.06 * w, steps=.05 * w, base=None, nu=2, nv=2)
        else: patch(P, "crust", .02, .01, 0, 2, 2); [block(lerp(-.7, .7, b.dice.random()) * w, lerp(-.42, .42, b.dice.random()) * long, h * (.60 + .16 * b.dice.random()), *(w * (.16 + .22 * b.dice.random(3))), ("rust", "crust", "plate")[int(b.dice.random() * 3)], .05 * w) for _ in range(34)]
        for e in (-1, 1):
            for i in range(5): q = lerp(-.40, .40, i / 4) * long; loft([[(e * (w * (lo + .05) + o), q + s * .05 * w, zz) for o, s, zz in ((0, -1, -h * .95), (0, 1, -h * .95), (.10 * w, 1, -h * .95), (.10 * w, -1, -h * .95))][::e], [(e * (w * up + o), q + s * .05 * w, zz) for o, s, zz in ((0, -1, h * .2), (0, 1, h * .2), (.12 * w, 1, h * .2), (.12 * w, -1, h * .2))][::e], [(e * (w * up + o), q + s * .05 * w, zz) for o, s, zz in ((0, -1, h * .7), (0, 1, h * .7), (.09 * w, 1, h * .7), (.09 * w, -1, h * .7))][::e]], "gun2", soft=20)
            if full: [patch(lambda u, v, i=i: (e * w * (lerp(lo + .1, up, lerp(.35, .62, v)) + .02), lerp(-.30, -.10, u if e > 0 else 1 - u) * long + i * .2 * long, lerp(-h * .8, h * .1, lerp(.35, .62, v))), "hot", .02 * w, .01, 0) for i in range(3)]
def keep(y, z, s, seed=5):
    """The keep it is steered from: three storeys of iron with small windows, blades swept back from it like a crown, and a red slit ahead."""
    rows = [(-7, 5.0, 0, 6.5, 3.4), (-1.5, 4.0, 5.6, 5.0, 2.4), (.5, 2.9, 10.2, 3.6, 1.6)]
    with at(0, y, z):
        for n, (yy, w, zz, l, h) in enumerate(rows):
            q = lambda d, e=0, w=w, l=l, yy=yy, zz=zz: [((w - e) * s * a, (yy + 7 + (l - e) * c_) * s, (zz + d) * s) for a, c_ in ((-.62, 1.0), (.62, 1.0), (1, .5), (1, -.7), (.7, -1), (-.7, -1), (-1, -.7), (-1, .5))]
            loft([q(-3.4, -.6)[::-1], q(0)[::-1], q(h, .7)[::-1], q(h + .3, .2)[::-1], q(h + .75, .3)[::-1], q(h + 1.0, 1.4)[::-1]], "plate", soft=20)
            if b.FAR: continue
            for i in range(8):
                A, B_ = np.array(q(0)[i]), np.array(q(0)[(i + 1) % 8]); A2, B2 = np.array(q(h, .7)[i]), np.array(q(h, .7)[(i + 1) % 8]); P = lambda u, v: lerp(lerp(B_, A, u), lerp(B2, A2, u), v) ; o = unit(np.cross(P(1, .5) - P(0, .5), P(.5, 1) - P(.5, 0)))
                rows_of_windows(lambda u, v: P(.04 + .92 * u, .12 + .72 * v), 2 if n < 2 else 1, .24 * s, .24 * s, .22 * s, .62); block(*(A + o * .02), .34 * s, .34 * s, 1.2 * h * s, "gun2", .05 * s)
        with twice():
            for yy, zz, x, r, l in ((4, 1.0, 4.4, 1.1, 12), (2, 5.8, 3.6, .95, 10), (3, 9.6, 2.6, .8, 9)): horn([(x * s * .8, yy * s, zz * s), (x * s * 1.35, (yy - l * .45) * s, (zz + 1.6) * s), (x * s * 1.55, (yy - l) * s, (zz + 4.6) * s)], r * s, "iron", .5, 9)
            horn([(1.0 * s, 7 * s, 12.2 * s), (1.5 * s, 3 * s, 15 * s), (1.2 * s, -3.5 * s, 19 * s)], .7 * s, "iron", .5, 9)
        glow(flat((-1.5 * s, 11.15 * s, 11.0 * s), (1.5 * s, 11.15 * s, 11.0 * s), (1.5 * s, 11.05 * s, 11.5 * s), (-1.5 * s, 11.05 * s, 11.5 * s)), 1, .1 * s, False) if not b.FAR else None
def crown(x, y, z, r, n, long, th=.5):
    """Blades round the mouth of an engine, open like a thistle."""
    if b.FAR: return
    for i in range(n): a = T * (i + .5) / n; o = np.array([S(a), 0, C(a)]); m = np.array([x, y, z]); horn([m + o * r * 1.0 + (0, long * .8, 0), m + o * r * 1.12 + (0, long * .1, 0), m + o * r * 1.18 - (0, long * .55, 0)], r * 2.4 / n, "iron" if i % 3 else "rust", .45, 6)

def freighter():
    """The great freighter, 430 m: a foundry that travels. Three spikes and a shouldered bow of plates, ten troughs of glowing metal between ribs, a keep on its back and five red engines."""
    core(-160, 108, 12, 10, sectors=10, rings=13, dense=.5, light=.28, small=4)
    rx, rz = along((60, 21), (80, 27), (112, 25), (150, 15), (172, 8)), along((60, 13), (80, 16.5), (112, 15), (150, 9), (172, 5)); f = shape(rx, rz); core(64, 168, lambda y: rx(y) * .88, lambda y: rz(y) * .88, sectors=12, rings=7, dense=.35, light=.42, small=4)
    def side():
        strakes(f, 60, 160, [(90, 8, 4), (-14, -90, 4)], 24, 3, 1.1, (.4, 3.0), 176); F = lambda u, v: f(lerp(66, 150, u), lerp(-13, 7, v)) * (.955, 1, .955); rows_of_windows(F, 5, 1.2, .95, 1.0, .66)
        spike([(17, 118, 0), (19, 160, -1), (12.5, 214, -4)], 7.4, .9, 11); spike([(9, 128, -9), (10, 165, -12), (6, 200, -15)], 5.0, .8, 13)
        for i in range(5):
            y = 44 - i * 30.0; crucible(24, y, -1.5, 9.6, 26, 9.5, i != 2); m = y - 15
            block(16, m, -2, 26, 3.0, 4.2, "gun2", .5); block(34.6, m, -1, 2.6, 3.4, 13, "plate", .5); horn([(35.4, m, 3), (38.6, m - 2, 10), (35.8, m - 6, 19)], 1.9, "iron", .7, 8); horn([(35.0, m, -5), (36.8, m + 1.5, -11), (32, m + 4, -17)], 1.6, "iron", .7, 7)
            if not b.FAR: bits(lambda u, v: (lerp(13, 33, u), lerp(m - 1.4, m + 1.4, v), .2), 2.4); patch(flat((36.0, m - .8, -4.6), (36.0, m + .8, -4.6), (36.0, m + .8, 1.6), (36.0, m - .8, 1.6)), "hot", .1, .03, 0)
        [pipe([(q, 62, zz), (q, -10, zz), (q, -100, zz)], .7, m, 6) for q, zz, m in ((13.4, 3, "copper"), (13.2, -4.5, "steel"), (12.2, 6, "steel"))]
        # The stern: shoulders of plate over the engines.
        g = shape(along((-206, 25), (-170, 31), (-122, 27), (-96, 18)), along((-206, 15), (-170, 18), (-122, 16), (-96, 11)), z=1); strakes(g, -200, -98, [(90, 14, 4), (-12, -90, 3)], 25, 7, 1.1, (.4, 3.2)); core(-190, -100, 24, 14, sectors=12, rings=6, dense=.35, light=.42, small=4); rows_of_windows(lambda u, v: g(lerp(-180, -106, u), lerp(-11, 13, v)) * (.93, 1, .93), 5, 1.2, .95, 1.0, .66)
        turbine(19, -206, 6, 8.8, 44, 3, 20); crown(19, -204, 6, 9.0, 14, 13); turbine(15, -204, -12, 6.4, 36, 2, 16); crown(15, -203, -12, 6.6, 12, 10)
        for a, l in ((28, 62), (-8, 74), (-40, 54)): p = g(-150, a); o = unit(p * (1, 0, 1)); horn([p - o * 3, p + o * 12 + (0, -l * .4, 2), p + o * 17 + (0, -l, 7 if a > 0 else -3)], 4.6, "iron", .4, 11, .3)
        # The mark of its house, on the shoulders.
        [banner(h, y, 34, 66, 40, 1.1) for h, y in ((f, 84), (g, -140))]
        [horn([(0, y, 15.4), (3.0, y - 5, 21), (3.6, y - 14, 27)], 1.7, "iron", .5, 7) for y in (56, 26, -4, -34, -64)]
    twice_(side)
    spike([(0, 128, 9), (0, 168, 9), (0, 216, 3)], 7.8, .9, 17); spine_ = shape(8.5, 5, z=10.5); twice_(lambda: strakes(spine_, -96, 60, [(90, 0, 2)], 15, 21, .8, (.3, 1.6)))
    turbine(0, -208, 14 - 10, 7.4, 44, 3, 18); crown(0, -206, 4, 7.6, 12, 11); keep(-124, 20, 2.1); [lens(x, 172, 0, 0.01, 0) for x in ()]
    if not b.FAR: [pipe([(x, -118, 52), (x * 1.1, -120, 52 + h)], .3, "steel", 5) for x, h in ((0, 20), (4, 12), (-4, 13))]
def hauler():
    """The trader, 112 m: the same foundry in small, with six troughs. What lies at the gallows."""
    core(-40, 26, 3.6, 3.2, sectors=8, rings=7, dense=.5, light=.28, small=1.4); rx, rz = along((14, 6.4), (24, 7.6), (34, 6.0), (45, 2.6)), along((14, 4.6), (24, 5.2), (34, 4.0), (45, 1.8)); f = shape(rx, rz); core(15, 44, lambda y: rx(y) * .87, lambda y: rz(y) * .87, sectors=10, rings=5, dense=.35, light=.42, small=1.4)
    def side():
        strakes(f, 13, 42, [(90, 8, 3), (-14, -90, 3)], 8.6, 3, .36, (.12, 1.0), 46); rows_of_windows(lambda u, v: f(lerp(15, 39, u), lerp(-13, 7, v)) * (.955, 1, .955), 3, .5, .42, .4, .7); spike([(5.2, 28, -.2), (5.8, 40, -.6), (3.6, 56, -1.4)], 2.2, .3, 11)
        for i in range(3):
            y = 7 - i * 11.6; crucible(8.0, y, -.8, 3.7, 10.0, 3.6, i != 1); m = y - 5.8; block(5.5, m, -1, 9, 1.1, 1.5, "gun2", .15); block(12.2, m, -.6, .9, 1.2, 4.8, "plate", .15); horn([(12.4, m, .9), (13.8, m - .8, 3.6), (12.8, m - 2.4, 6.8)], .7, "iron", .7, 7); horn([(12.3, m, -2), (13.2, m + .6, -4.2), (11.2, m + 1.6, -6.4)], .6, "iron", .7, 7)
            if not b.FAR: patch(flat((12.68, m - .3, -1.8), (12.68, m + .3, -1.8), (12.68, m + .3, .6), (12.68, m - .3, .6)), "hot", .04, .02, 0)
        g = shape(along((-54, 7.4), (-44, 9.0), (-34, 7.4), (-27, 4.8)), along((-54, 4.8), (-44, 5.4), (-34, 4.8), (-27, 3.4))); strakes(g, -52, -28, [(90, 14, 3), (-12, -90, 2)], 9, 7, .36, (.12, 1.0)); core(-50, -29, 6.6, 4.2, sectors=10, rings=4, dense=.35, light=.42, small=1.4); rows_of_windows(lambda u, v: g(lerp(-48, -31, u), lerp(-11, 13, v)) * (.93, 1, .93), 3, .5, .42, .4, .7)
        turbine(5.4, -53, .4, 3.1, 14, 2, 14); crown(5.4, -52.4, .4, 3.2, 12, 4.6); banner(f, 18, 13, 66, 38, .4)
        for a, l in ((26, 17), (-24, 16)): p = g(-42, a); o = unit(p * (1, 0, 1)); horn([p - o, p + o * 3.6 + (0, -l * .4, .6), p + o * 5.2 + (0, -l, 2 if a > 0 else -1)], 1.4, "iron", .4, 10, .3)
        [horn([(0, y, 4.6), (.9, y - 1.6, 6.4), (1.1, y - 4.4, 8.2)], .55, "iron", .5, 7) for y in (9, -3, -15)]
    twice_(side); spike([(0, 30, 2.8), (0, 42, 2.8), (0, 58, .8)], 2.4, .3, 17); s_ = shape(2.8, 1.7, z=3.2); twice_(lambda: strakes(s_, -28, 13, [(90, 0, 2)], 5, 21, .3, (.1, .55))); turbine(0, -53, 1.0, 2.2, 12, 2, 12); keep(-37, 5.6, .66)
def warden():
    """Those who keep order, 40 m: a black fang. Three spikes ahead, blades swept forward beside them, a red slit it sees with."""
    rx, rz = along((-16, 2.3), (-7, 3.0), (4, 2.3), (12, 1.0)), along((-16, 1.6), (-7, 2.1), (4, 1.6), (12, .8)); f = shape(rx, rz); core(-16, 11, lambda y: rx(y) * .86, lambda y: rz(y) * .86, sectors=10, rings=7, dense=.4, light=.40, small=.7)
    def side():
        strakes(f, -15.5, 9, [(90, 6, 2), (-10, -90, 2)], 5.2, 3, .17, (.06, .55), 13); spike([(1.9, 2, -.2), (2.5, 9, -.3), (1.7, 19.6, -.7)], .95, .13, 11)
        # A wing: one blade over another, reaching ahead, its edge ground bright.
        for x0, y0, r, z0, m in ((2.4, -9, 1.75, .3, "iron"), (2.6, -11, 1.25, -.5, "rust")): horn([(x0, y0, z0), (x0 + 4.6, y0 + 3.2, z0 + .5), (x0 + 6.6, y0 + 10, z0 + .1), (x0 + 5.2, y0 + 20.5, z0 - 1.0)], r, m, .24, 16, .22)
        if not b.FAR: [patch(lambda u, v, i=i: np.array([4.6 + 1.1 * i + .42 * u, -5.9 + 1.0 * i + .8 * v, .98 + .03 * i]) + (0, 0, 0), "hot", .05, .02, 0) for i in range(3)]
        horn([(1.8, -9, 1.2), (3.6, -14, 2.5), (4.6, -20, 4.6)], .85, "iron", .45, 10, .3); horn([(1.6, -9, -1.2), (2.9, -13, -2.0), (3.4, -18.4, -3.2)], .7, "iron", .45, 9); banner(f, -11, 9, 64, 34, .18, 1.10)
        turbine(1.55, -16, .1, 1.15, 5.4, 2, 12); crown(1.55, -15.8, .1, 1.2, 9, 2.0, .2); glow(flat((.95, 5.4, 1.30), (.35, 7.4, 1.12), (.35, 7.5, .98), (1.10, 5.4, 1.08)), 1, .10, False)
    twice_(side); spike([(0, 4, .9), (0, 10, .9), (0, 20, .2)], .95, .13, 17); horn([(0, -3, 1.9), (0, -8, 3.6), (0, -15, 5.0)], .95, "iron", .35, 9, .3); keep(-7.5, 2.0, .19)
def hall():
    """Where their folk travel, 62 m: a long house of iron, four rows of windows between its plates, a small keep and two engines."""
    rx, rz = along((-28, 4.6), (-18, 6.0), (6, 6.0), (18, 4.4), (28, 1.4)), along((-28, 3.8), (-18, 4.9), (6, 4.8), (18, 3.4), (28, 1.0)); f = shape(rx, rz, sharp=.62); core(-28, 26, lambda y: rx(y) * .84, lambda y: rz(y) * .84, sectors=10, rings=7, dense=.4, light=.35, small=1.1)
    def side():
        strakes(f, -27, 25, [(90, 26, 2), (-22, -90, 2)], 9.0, 3, .30, (.1, .85), 30); F = lambda u, v: f(lerp(-24, 20, u), lerp(-20, 25, v)) * (.975, 1, .975); rows_of_windows(F, 4, .62, .56, .42, .78)
        for i in range(7 if not b.FAR else 3): y = -23 + (6.6 if not b.FAR else 18) * i; p = f(y, 27); horn([f(y, -24) * (1.03, 1, 1.03), f(y, 0) * (1.09, 1, 1), p * (1.05, 1, 1.05), p + (1.0, -1.2, 2.6)], .42, "plate" if i % 2 else "iron", .8, 9)
        spike([(3.4, 12, -.6), (4.0, 20, -1.0), (2.4, 31.5, -1.8)], 1.5, .22, 11); turbine(6.3, -27, -1.2, 1.9, 11, 2, 12); crown(6.3, -26.7, -1.2, 2.0, 10, 3.2); block(4.8, -20, -1.2, 3.6, 5, 1.6, "gun2", .2); [banner(f, y, 10, 66, 42, .3) for y in (-15, 3)]
        horn([(4.4, -16, 2.6), (6.6, -23, 4.4), (7.4, -32, 7.4)], 1.1, "iron", .45, 10, .3)
    twice_(side); spike([(0, 14, 1.8), (0, 22, 1.7), (0, 33, .3)], 1.6, .22, 17); keep(-20, 4.8, .5)
def spark():
    """One smith and what came out of the fire this morning, 22 m: ingots that glow, held in four claws under a small black ship."""
    rx, rz = along((-8, 1.3), (-3, 1.8), (3, 1.4), (8, .5)), along((-8, 1.1), (-3, 1.35), (3, 1.0), (8, .4)); f = shape(rx, rz, z=.9); 
    with at(0, 0, .9): core(-8, 7.4, lambda y: rx(y) * .84, lambda y: rz(y) * .84, sectors=8, rings=5, dense=.45, light=.36, small=.5)
    def side():
        strakes(f, -7.6, 6.4, [(90, 0, 2), (0, -90, 2)], 3.5, 3, .12, (.04, .36), 9); spike([(1.0, 2, .7), (1.5, 6, .5), (1.0, 11.2, .1)], .55, .09, 11); horn([(1.2, -3, 1.2), (3.4, -5.2, 1.6), (4.6, -10, 2.7)], .75, "iron", .3, 10, .3); turbine(1.0, -8.2, .9, .72, 3.0, 2, 11); crown(1.0, -8, .9, .75, 8, 1.2)
        [horn([(1.0, y, .2), (2.1, y, -1.0), (1.7, y + .2, -2.4), (.6, y + .3, -2.9)], .26, "iron", .7, 9) for y in (-4.6, -1.4, 1.8)]; banner(f, -4.6, 4.6, 62, 32, .12, 1.08)
        if not b.FAR: [patch(part_of(lambda u, v: f(lerp(2.2, 5.6, v), lerp(50, 30, u)) * (1.05, 1, 1.0), 0, 1, i / 3 + .05, (i + .8) / 3), "warm", .05, .01, 0) for i in range(3)]
    twice_(side); block(0, -1.4, -.5, 2.0, 7.4, .5, "gun2", .1); [(block(x, y, z, .92, 2.1, .60, "crust", .16), block(x, y, z, .96, 1.3, .30, "hot", .10), block(x, y, z, .5, 2.16, .30, "hot", .08)) for i, y in enumerate((-4.0, -1.6, .8)) for j, (x, z) in enumerate(((-.56, -1.15), (.56, -1.15), (0, -1.85)))]
ALL = {"great": (freighter, 430, 430, [(19, -206, 6, 7.6), (15, -204, -12, 5.4), (0, -208, 4, 6.4)], [(s * 24, y, 9, 9, (1, .30, .06)) for s in (-1, 1) for y in (44, 14, -46, -76)]), "hauler": (hauler, 112, 112, [(5.4, -53, .4, 2.6), (0, -53, 1.0, 1.8)], [(s * 8, y, 2.8, 3.6, (1, .30, .06)) for s in (-1, 1) for y in (7, -16.2)]),
    "hall": (hall, 62, 62, [(6.3, -27, -1.2, 1.6)]), "spark": (spark, 22, 22, [(1.0, -8.2, .9, .6)], [(0, -1.6, -2.6, 1.6, (1, .34, .08))]), "warden": (warden, 40, 40, [(1.55, -16, .1, .95)], [(0, 6.6, 1.2, 1.0, (1, .12, .03))])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"hurn-{name}", make, metres, long, sys.argv[1], (1, .24, .07), engines, lights[0] if lights else (), (1, .30, .05), shines=(.62, .26, .12), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True)
