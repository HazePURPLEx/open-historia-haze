"""The Hurn's great warship, forged plate by plate: scales of black iron over a hull that burns inside, a beak, horns, a crest at its back and a forge on either side. Fire shows through its cracks and nowhere else.
Its outline was measured off one of the owner's finds. Written in lengths of three metres; it is 170 m long.
python hurn.py <out folder> [quick]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, numpy as np
import build as b, cruiser as c
from build import at, twice, works, patch, glow, flat, block, loft, pipe, emit
from cruiser import U, engine
b.MATS.update({"white": ((.29, .21, .16), .42, .3, 0, .14), "pale": ((.33, .245, .17), .42, .6, 0, .12), "grey": ((.19, .15, .125), .46, .2, 0, .2), "slate": ((.17, .135, .115), .44, .2, 0, .2), "dark": ((.14, .118, .10), .36, .3, 0, .25), "deep": ((.105, .09, .08), .48, .2, 0, .2),
    "steel": ((.36, .27, .18), .38, .85, 0, .15), "bright": ((.62, .47, .27), .30, .85, 0, .08), "burnt": ((.30, .17, .10), .38, .9, 0, .2), "black": ((.03, .024, .02), .6, .3, 0, 0), "iron": ((.30, .255, .215), .44, .22, 0, .30), "worn": ((.50, .36, .20), .38, .6, 0, .25), "lava": ((.42, .295, .23), .54, .08, 0, .25), "bronze": ((.52, .40, .235), .34, .8, 0, .10)})
b.RIM, b.HEART, b.HAZE = [1.0, .56, .20], [1.0, .86, .55], [.52, .19, .04]; b.ROUND = 6; b.SHINES = .2
unit = b.unit
# At `y`: seven points of its right half, from the middle of its back over its side to the middle of its belly.
HULL = [(-22.5, [(0, 3.3), (2.7, 3.2), (4.9, 1.9), (5.9, -.3), (5.6, -2.3), (3.6, -4.4), (0, -4.8)]), (-12, [(0, 3.5), (2.9, 3.4), (5.2, 2.1), (6.2, -.2), (5.9, -2.3), (3.9, -4.7), (0, -5.1)]), (0, [(0, 3.3), (2.8, 3.2), (5.1, 2.0), (6.1, -.2), (5.7, -2.1), (3.6, -4.2), (0, -4.5)]), (10, [(0, 3.2), (2.5, 3.0), (4.7, 1.8), (5.7, -.3), (5.3, -2.0), (3.4, -4.0), (0, -4.3)]),
    (17, [(0, 2.6), (1.9, 2.4), (3.7, 1.3), (4.7, -.5), (4.4, -2.1), (2.8, -3.9), (0, -4.3)]), (21, [(0, 1.6), (1.1, 1.4), (2.3, .6), (3.0, -.8), (2.8, -2.1), (1.8, -3.5), (0, -3.9)]), (24, [(0, .2), (.4, .1), (.8, -.4), (1.1, -1.1), (1.0, -1.9), (.6, -2.6), (0, -2.8)])]
YS, PTS = np.array([h[0] for h in HULL], float), np.array([h[1] for h in HULL], float)
def on(y, s):
    """The hull at `y`, `s` of its way round (0 back, 6 belly)."""
    s = min(max(s, 0), 5.9999); j = int(s); p = [np.interp(y, YS, PTS[:, k, a]) for k in (j, j + 1) for a in (0, 1)]; return np.array([p[0] + (p[2] - p[0]) * (s - j), y, p[1] + (p[3] - p[1]) * (s - j)])
def scale(f, y0, y1, tip, s0, s1, mat="iron", lift=(.05, .30), ridge=.16, th=.16, gap=.05):
    """One scale of armour on the surface `f`(y, s): wide behind, a point ahead, a ridge along it, its fore part standing off so that what burns under it shows."""
    sm, ym = (s0 + s1) / 2, (y0 + y1) / 2; n = unit(np.cross(f(ym, s1) - f(ym, s0), f(y1, sm) - f(y0, sm))); q = lambda y, s, e: f(y, s) + n * e; mid = lift[0] + (lift[1] - lift[0]) * (y1 - y0) / (tip - y0)
    out = np.array([q(y0, s0, lift[0]), q(y0, s1, lift[0]), q(y1, s1, mid), q(min(tip, 24.6), sm, lift[1]), q(y1, s0, mid)]); heart = out.mean(0); long = np.linalg.norm(out - heart, axis=1)[:, None]; width = np.linalg.norm(out[1] - out[0]); d = min(.07, width * .12); inner = lambda k: heart + (out - heart) * np.maximum(.5, 1 - k / long)
    low, edge_, top = inner(gap + .02) - n * th, inner(gap), inner(gap + d) + n * d * .8; r = min(ridge, width * .2); R0, R1 = (top[0] + top[1]) / 2 + n * r, (top[2] + top[4]) / 2 * .8 + top[3] * .2 + n * r * 1.15
    V = [*top, *edge_, *low, R0, R1]; F = [(0, 15, 16, 4), (15, 1, 2, 16), (4, 16, 3), (16, 2, 3), (0, 1, 15)] + [(5 + i, 5 + (i + 1) % 5, (i + 1) % 5, i) for i in range(5)] + [(10 + i, 10 + (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)] + [(14, 13, 12, 11, 10)]
    if b.FAR: emit(V, F, mat, soft=24); return
    emit(V, F[:5] + F[10:], mat, soft=24); emit(V, F[5:10], "worn", soft=24)
def horn(points, r, mat="iron", flat_=.55, n=9, band=0):
    """A blade that runs to a point along a bent line; `r` its half width where it begins; `band`: how far along it wears a clasp of bronze."""
    from scipy.interpolate import CubicSpline
    p = np.asarray(points, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); t = np.linspace(0, d[-1], 5 if b.FAR else n); q = CubicSpline(d, p)(t) if len(p) > 2 else p[0] + (p[1] - p[0]) * (t / d[-1])[:, None]; way = np.gradient(q, axis=0); side_ = unit(np.cross(way.mean(0), (0, 0, 1)) + 1e-6); rings = []
    for i in range(len(q)): k = r * (.82 + .5 * math.sin(math.pi * (t[i] / d[-1]) ** .6)) * (1 - (t[i] / d[-1]) ** 1.7) + .012; up = unit(np.cross(side_, way[i])); rings.append([tuple(q[i] + side_ * x * k + up * z * k * flat_) for x, z in ((.22, -.9), (-.22, -.9), (-1, 0), (-.22, .9), (.22, .9), (1, 0))])
    loft(rings, mat, soft=34)
    if band and not b.FAR:
        i = int(band * (len(q) - 1)); A, B = np.array(rings[i]), np.array(rings[i + 1]); line = lambda f, k: [tuple(p) for p in ((A + (B - A) * f) - (q[i] + (q[i + 1] - q[i]) * f)) * k + q[i] + (q[i + 1] - q[i]) * f]; loft([line(.2, 1.02), line(.22, 1.13), line(.5, 1.13), line(.52, 1.02)], "bronze", soft=20)
def crack(p, q, w=.10, up=(0, 0, 1), much=.9):
    """A line of fire from p to q."""
    p, q = np.asarray(p, float), np.asarray(q, float); s = unit(np.cross(q - p, up)) * w; glow(flat(tuple(p + s), tuple(p - s), tuple(q - s * .4), tuple(q + s * .4)), much, .03, False)
def clothed(f, y0, y1, bands, step, seed, lift=(.05, .30), big=1.0):
    """Rows of scales over a surface; `bands`: (from, to, how many side by side)."""
    dice = np.random.default_rng(seed); step = step * (2.1 if b.FAR else 1)
    for a, e, many in bands:
        many = max(1, round(many / 2)) if b.FAR else many
        for i in range(many):
            y = y0 - step * dice.random()
            while y < y1:
                L = step * (.62 + .85 * dice.random()); s0, s1 = a + (e - a) * i / many, a + (e - a) * (i + 1) / many; k = dice.random()
                if y + L * .72 > y0 + .5: scale(f, max(y, y0), y + L * .72, y + L * 1.42, s0, s1, "lava" if k < .22 else "bronze" if k > .975 else "iron", (lift[0], lift[1] * (.7 + .8 * dice.random())), .10 + .12 * dice.random() * big)
                y += L
def core(f, y0, y1, turns, whole=False):
    """What burns under the scales, `turns` of its way round: like embers, hot in places and dark in others, and nothing at either end nor (`whole`) where the trench lies."""
    ys, ss = np.linspace(y0, y1, max(4, round((y1 - y0) / (2.4 if b.FAR else .3)))), np.linspace(0, turns, round(turns * (1.5 if b.FAR else 9)) + 1); Y, S = np.meshgrid(ys, ss, indexing="ij"); v = np.array([f(y, s) for y, s in zip(Y.ravel(), S.ravel())]); m, k = b.stack[-1], len(ss); F = np.array([q for i in range(len(ys) - 1) for j in range(k - 1) for q in ((i * k + j, i * k + j + 1, (i + 1) * k + j + 1), (i * k + j, (i + 1) * k + j + 1, (i + 1) * k + j))])
    n = np.zeros_like(v); w = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]); [np.add.at(n, F[:, i], w) for i in range(3)]; n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; Y, S = Y.ravel(), S.ravel(); sin = np.sin
    where = np.clip(sin(Y * .62 + S * 1.7) + sin(Y * .27 - S * 2.3 + 1) + .5 * sin(Y * 2.1 + S) + .6, 0, 1) * np.clip((Y - ys[0] - 1.2) * 2, 0, 1) * np.clip((min(ys[-1], 17.5) - Y) * 1.5, 0, 1) * (np.clip(np.abs(S - 3.5) * 4 - 2, 0, 1) if whole else 1)
    hot = np.clip(.5 + .32 * sin(Y * 3.1 + sin(S * 5) * 1.5) + .3 * sin(S * 7.3 + Y * 1.3 + 2) + .22 * sin(Y * 7.7 - S * 9), 0, 1)[:, None] ** 1.5; tone = np.array([.92, .26, .05]) * (1 - hot) + np.array([1, .74, .34]) * hot
    look = np.concatenate([tone * np.maximum(where, .12)[:, None], np.full((len(v), 1), .7), np.zeros((len(v), 1)), where[:, None] * (.26 + .5 * hot)], 1); b.made.append((v @ m[:3, :3].T + m[:3, 3], n @ m[:3, :3].T / np.linalg.norm(m[:3, 0]), F, look, "far" if b.FAR else "rest"))

def hull():
    core(lambda y, s: on(y, s) * (.985, 1, .985), -22.4, 24, 6, True)
    clothed(on, -22.4, 21.6, [(0, 1, 2), (1, 2, 2), (2, 3, 2)], 2.5, 3); clothed(on, -22.4, 21.6, [(3.9, 5, 2), (5, 6, 3)], 3.2, 4)
    # (Along its side a trench with its works in it, between two rows of long blades.)
    f = lambda u, v: tuple(on(-22.4 + 44 * u, 3.95 - .95 * v) * (.99, 1, 1)); [works(lambda u, v, i=i: f((i + u) / 10, v), .55) for i in range(10)] if not b.FAR else patch(f, "dark", .02, 0, 0)
    for y in np.arange(-20, 17, 4.4): horn([on(y, 3.0) + (.1, 0, .1), on(y + 3.6, 3.1) + (.55, 0, .15), on(y + 8.2, 3.25) + (.75, 0, .1)], .62, "lava", .45); horn([on(y - 1.4, 3.95) + (.05, 0, -.2), on(y + 2.4, 3.95) + (.45, 0, -.25), on(y + 6.4, 3.9) + (.5, 0, -.2)], .5, "iron", .45)
    for y in np.arange(-18.6, 16, 2.2): p = on(y, 3.45); patch(flat((p[0] + .06, y - .32, p[2] - .16), (p[0] + .06, y + .32, p[2] - .16), (p[0] + .06, y + .32, p[2] + .16), (p[0] + .06, y - .32, p[2] + .16)), "black", .06, .02, 0); glow(flat((p[0] + .09, y - .24, p[2] - .08), (p[0] + .09, y + .24, p[2] - .08), (p[0] + .09, y + .24, p[2] + .08), (p[0] + .09, y - .24, p[2] + .08)), .8, .04, False)
def beak():
    for s, a, w in ((.55, 8.5, .95), (1.5, 9.5, .95), (2.5, 11, .85), (4.6, 10, .8), (5.5, 9, .9)): horn([on(a, s) + unit(on(a, s) * (1, 0, 1) + (0, 0, .7)) * .15, on(16, s) + unit(on(16, s) * (1, 0, 1) + (0, 0, .7)) * .75, on(20.5, s * .97) + unit(on(20, s) * (1, 0, 1) + (0, 0, .7)) * .7, on(24.6, s) * (1.1, 1, 1) + (0, .4, 0)], w, "lava" if s in (1.5, 4.6) else "iron", .5, 14)
    for x, z, y0, y1 in ((3.9, .9, 14, 26.4), (4.5, -1.7, 13, 27.4), (2.9, -3.3, 14, 25.6)): horn([(x + .7, y0, z), (x + 1.0, y0 + 5, z + .1), (x * .86, y1, z - .15)], .55, "iron", .7, 14, .3)
def spine():
    """Down the middle of its back: a ridge of blades one behind the other."""
    for i, y in enumerate(np.arange(-6.5, 18, 3.1)): z = on(y, 0)[2]; horn([(0, y - .6, z + .12), (0, y + 2.0, z + .62), (0, y + 4.7, on(min(y + 4.7, 24), 0)[2] + .55)], .85, "iron" if i % 2 else "lava", .55)
    horn([(0, 15, 2.95), (0, 20, 2.5), (0, 24.6, .5), (0, 28.2, -1.0)], 1.05, "iron", .7, 16); horn([(0, 16, -4.4), (0, 21, -4.1), (0, 26.6, -2.2)], .95, "iron", .7, 14)
def crest():
    """At its back a crest like a helmet: blades swept to the rear, a mouth of fire in a V, and slits to look out of."""
    f = lambda y, s: np.array([(.35 + 2.35 * s) * np.interp(y, (-22, -17, -11, -7.2), (.75, 1, .8, .12)), y, 3.3 + np.interp(y, (-22, -18, -12, -7.2), (2.5, 3.2, 2.6, .3)) * (1 - s ** 2.2 * .96)])
    core(f, -22, -7.4, 1); clothed(f, -22, -9, [(0, .5, 1), (.5, 1, 2)], 2.7, 8, (.06, .34), 1.4)
    for x0, z0, x1, z1, y1, w in ((1.5, 5.9, 4.6, 6.9, -27.2, .8), (2.3, 4.7, 6.9, 4.9, -28.4, .9), (2.6, 3.8, 5.4, 3.3, -25.8, .7)): horn([(x0, -13, z0), (x0 + (x1 - x0) * .36, -19, z0 + .35), (x1, y1, z1)], w, "iron" if w < .85 else "lava", .4, 14, .4)
    crack((1.05, -13.8, 6.05), (.10, -8.5, 4.35), .22, (0, .3, 1), 1.0); crack((1.75, -15.6, 5.55), (.75, -10.2, 4.65), .10, (.4, .3, 1))
    for y in (-20, -18.4, -16.8): glow(flat((2.62, y - .45, 4.25), (2.62, y + .45, 4.25), (2.45, y + .45, 4.5), (2.45, y - .45, 4.5)), .85, .12, False)
def forge():
    """On either side, on two arms, a forge with an engine of its own."""
    g = lambda y, s: np.array([9.0, y, -4.4]) + np.array([math.sin(s * math.pi / 3) * 1.25, 0, math.cos(s * math.pi / 3) * 2.35]) * np.interp(y, (-20, -17, -8, -3.4), (.86, 1, 1, .35))
    core(g, -20, -3.6, 6); clothed(g, -20, -5, [(0, 1, 1), (1, 2, 2), (2, 3, 1), (3, 4, 1), (4, 5, 2), (5, 6, 1)], 2.5, 11)
    for y, w in ((-17, 1.0), (-9.5, .85)): block(6.6, y, -2.6, 3.4, 1.7 * w, 1.3 * w, "slate", .12); block(6.9, y, -2.6, .5, 2.0 * w, 1.6 * w, "bronze", .06); block(5.7, y, -2.6, .5, 2.0 * w, 1.6 * w, "burnt", .06)
    for i in range(0 if b.FAR else 7): pipe([(7.9, -15.2 + i * .62, -2.7), (7.5, -15.2 + i * .62, -4.2), (7.9, -15.2 + i * .62, -5.8)], .2, "burnt", 8)
    for x, z, y0, y1, w in ((9.2, -2.3, -8, 1.8, .62), (10.1, -4.2, -9, .6, .6), (8.1, -4.9, -8, -.4, .5), (9.1, -6.6, -9, 1.0, .62)): horn([(x, y0, z), (x + .1, y0 + 4.4, z), (x - .3, y1, z + .15)], w, "iron", .6, 12, .25)
    horn([(10.1, -10.6, -5.6), (11.3, -10.9, -6.0), (13.2, -11.8, -6.5)], .5, "lava", .7)
    with at(9.0, -24.6, -4.4): engine(1.45, 5.2, 10, 3)
    for x, z in ((9.0, -1.9), (10.55, -4.4), (9.0, -6.9)): horn([(x, -19, z), (x * 1.01, -22.4, z * 1.02), (x * 1.02, -27, z * 1.03)], .52, "iron", .6, 12)
def stern():
    for x0, z0, x1, z1, y1, w in ((5.0, 1.8, 7.6, 2.4, -28.4, .85), (5.7, -.4, 7.0, -.4, -27, .7), (4.6, -3.7, 5.8, -4.6, -27.6, .8), (2.4, 3.2, 3.0, 3.5, -26.2, .6), (1.8, -4.8, 2.0, -5.6, -26, .7)): horn([(x0, -17, z0), (x0 + (x1 - x0) * .35, -22, z0 + (z1 - z0) * .3), (x1, y1, z1)], w, "iron", .5, 14)
    for x, z, r in ((3.7, .9, .72), (3.7, -2.5, .72)):
        with at(x, -25.2, z): engine(r, 3.4, 8, 2)
    for y, x, z in ((11.5, 5.6, -.6), (-1, 6.1, -.3)): horn([(x, y, z), (x + 1.3, y - .5, z + .1), (x + 3.0, y - 1.5, z + .2)], .55, "lava", .8)
def back_plate(k, s):
    """The wall its engines stand in, `k` tenths of the way from its middle to its rim."""
    p = on(-22.5, s); j = k / 10; return np.array([p[0] * j, -23.06 + max(0, j - .8) * 4, p[2] * j])
def forge_mouth():
    for a, e, many in ((0, 1, 2), (1, 2, 2), (2, 3, 2), (3, 4, 2), (4, 5, 2), (5, 6, 2)):
        for s in (-1, 1):
            n = len(b.made); [scale(back_plate, k, k + 1.5, k + 2.7, a + (e - a) * i / many, a + (e - a) * (i + 1) / many, "lava" if b.dice.random() < .25 else "iron", (.04, .22), .10, .12) for r, k in enumerate((3.4, 5.2, 7.0)) for i in range(many)]
            if s < 0: b.made[n:] = [(v * (-1, 1, 1), w * (-1, 1, 1), t[:, ::-1], l, part) for v, w, t, l, part in b.made[n:]]
    with at(0, -25.8, -.8): engine(2.3, 4.6, 14, 3)
    loft([[tuple(np.array([s * p[0] * k, y, p[1] * k])) for s, p in [(1, q) for q in PTS[0]] + [(-1, q) for q in PTS[0][-2:0:-1]]][::-1] for y, k in ((-22.3, .97), (-23.0, .8))], "black", soft=20)

if __name__ == "__main__":
    def all_of_it():
        with twice():
            for f in (hull, beak, crest, forge, stern): n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
        for f in (spine, forge_mouth): n = len(b.made); f(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]))
    all_of_it(); b.FAR = True; b.dice = np.random.default_rng(7); all_of_it(); b.FAR = False
    ys = np.concatenate([m[0][:, 1] for m in b.made]) / U; print("from", ys.min(), "to", ys.max(), "metres", (ys.max() - ys.min()) * U)
    there = lambda x, y, z: [round(v * U / b.METRES, 4) for v in (x, z, -y)]; size = lambda q: round(q * U / b.METRES, 4); FIRE = [1, .42, .10]
    TABLE = {"long": 26.5625, "soot": [3.2, 6.4], "glow": 0, "bare": True, "forged": True, "cast": [1, .30, .05], "engines": [{"at": there(x, y, z), "r": size(r), "long": 2, "tint": FIRE} for x, y, z, r in [(0, -24, -.8, 1.5)] + [(s * x, y, z, r) for s in (-1, 1) for x, y, z, r in ((9, -23.4, -4.4, .95), (3.7, -24.6, .9, .46), (3.7, -24.6, -2.5, .46))]], "lamps": []}
    print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far")); b.save("shadow", sys.argv[1], TABLE, "quick" in sys.argv, 9)
