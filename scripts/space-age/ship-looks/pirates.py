"""The four ships of the pirates, built plate by plate over the outlines they have always had, so that what meets a shot and where each gun stands stay as they are: a raider, a gunboat, a warship and a flagship.
Nothing on them matches. Plates of other people's ships are welded over the holes, the paint has come off down to the metal, pipes and frames lie open, and their engines are too large for them.
python pirates.py <out folder> <raider|gunboat|warship|flagship> [quick]     gives pirate-<name>.bin, read by src/Game/Space/ships/fleetShips.js. Written in the lengths of LARGE in fly/battle/models.js: x to the right, y ahead, z up."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, numpy as np
import build as b
from build import at, twice, clad, flat, block, loft, glow, works, part_of, pipe, hoop, turned, emit, pane
b.MATS.update({"hull": ((.375, .36, .335), .50, .14, 0, .16), "old": ((.335, .315, .285), .60, .10, 0, .16), "rust": ((.30, .175, .11), .78, .10, 0, .2), "brick": ((.30, .115, .08), .62, .05, 0, .14), "ochre": ((.40, .275, .12), .62, .05, 0, .12), "slate": ((.245, .275, .30), .52, .08, 0, .14), "bone": ((.45, .43, .375), .56, .05, 0, .10),
    "dark": ((.15, .15, .155), .42, .4, 0, .25), "deep": ((.12, .118, .12), .5, .35, 0, .2), "steel": ((.27, .262, .25), .52, .6, 0, .2), "worn": ((.37, .35, .325), .52, .4, 0, .2), "burnt": ((.24, .195, .165), .42, .5, 0, .2), "black": ((.035, .034, .035), .7, .3, 0, 0), "red": ((.62, .10, .06), .55, 0, 0, .1), "eye": ((.02, .035, .045), .07, .3, 0, 0),
    "side": ((0, 0, 0), .5, 0, 0, 0), "warm": ((1.0, .70, .38), .5, 0, .55, .15), "cool": ((1.0, .80, .55), .5, 0, .5, .1), "blaze": ((1.0, .55, .2), .5, 0, .8, 0)})
b.RIM, b.HEART, b.HAZE = [1.0, .42, .10], [1.0, .82, .52], [.5, .17, .04]; b.PALE = .35; b.SHINES = .2; b.ROUND = 6; b.EDGE = b.GAP = 1.0
unit, V3 = b.unit, lambda *a: np.array(a, float); first_patch = b.patch
def rnd(a=0.0, c=1.0): return a + (c - a) * b.dice.random()
def pick(mats): return mats if isinstance(mats, str) else mats[int(b.dice.integers(len(mats)))]
WORN = .38  # how many plates show bare metal along their edges
def patch(P, mat, th=0.05, ch=0.018, gap=0.02, nu=2, nv=2, deep=0.05, lift=0.0, **more):
    """A plate as build.py has it, but its side is one slope from its foot to its face, often worn bright: half the corners."""
    if b.FAR or nu + nv > 4: return first_patch(P, mat, th, ch, gap, nu, nv, deep, lift, **more)
    q = [np.asarray(P(*c), float) for c in ((0, 0), (1, 0), (1, 1), (0, 1))]; m = sum(q) / 4; n = np.cross(q[1] - q[0], q[3] - q[0]) + np.cross(q[2] - q[1], q[0] - q[1])
    if n @ n < 1e-14: n = np.cross(q[2] - q[0], q[3] - q[1])
    n = unit(n); short = min(np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3]), np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2
    if short < gap * 2.5 or short < 1e-3: return
    ch = min(ch, short * .22); inner = lambda d: [m + (p - m) * max(.3, 1 - 1.3 * d / max(1e-6, np.linalg.norm(p - m) * .72)) for p in q]; low = [p + n * (lift - min(deep, .02)) for p in inner(gap / 2)]; top = [p + n * (lift + th) for p in inner(gap / 2 + ch)]
    ring = [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)]
    if mat not in ("black", "deep", "side") and b.dice.random() < WORN: emit(low + top, ring, "worn" if b.dice.random() < .7 else "rust", soft=20); emit(top, [(0, 1, 2, 3)], mat, soft=20, **more)
    else: emit(low + top, ring + [(4, 5, 6, 7)], mat, soft=30, **more)
b.patch = patch

# ---- bodies
def sec(z, w, top, low=None, flat=.5, keel=None, side=.02, x=0, y=0):
    """A frame as hullOf has it (fly/shapes.js)."""
    low = -top if low is None else low; keel = flat if keel is None else keel; return [V3(x + a, -z, y + c) for a, c in ((w, -side), (w, side), (w * flat, top), (-w * flat, top), (-w, side), (-w, -side), (-w * keel, low), (w * keel, low))]
def between(A, B, t): return [p + (q - p) * t for p, q in zip(A, B)]
def body(frames, looks, size, th=.05, open_=(), core=.955, bare=.0, ends="black", cover=.12, far=None):
    """A hull through frames, nose first, shut with plates about `size` = (round, along) large. `looks(i, j, t)`: what plate of band `i`, side `j` (0 right, 1 to 3 above, 4 left, 5 to 7 below), `t` along it. `open_`: (i, j) where its works lie open. `cover`: how many plates have another welded over them."""
    R = [sec(**f) for f in frames]; mid = [sum(r) / 8 for r in R]; loft([[m + (p - m) * V3(core, 1, core) for p in r] for r, m in zip(R, mid)], ends, soft=10)
    for i, (A, B) in enumerate(zip(R, R[1:])):
        for j in range(8):
            P = flat(A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j]); lu = (np.linalg.norm(A[(j + 1) % 8] - A[j]) + np.linalg.norm(B[(j + 1) % 8] - B[j])) / 2; lv = np.linalg.norm(sum(B) - sum(A)) / 8
            if lu < size[0] * .12: continue
            if (i, j) in open_: works(part_of(P, .03, .97, .01, .99), size[0] * .8); continue
            if b.FAR:
                n = max(1, round(lv / (far or size[1] * 2))); [emit([V3(*P(*c)) for c in ((0, k / n), (1, k / n), (1, (k + 1) / n), (0, (k + 1) / n))], [(0, 1, 2, 3)], pick(looks(i, j, (k + .5) / n))) for k in range(n)]; continue
            rows = max(1, round(lu / size[0])); r = b.parted(rows, .3)
            for a in range(rows):
                c = b.parted(max(1, round(lv / size[1] * rnd(.8, 1.25))), .5)
                for k in range(len(c) - 1):
                    q = part_of(P, r[a], r[a + 1], c[k], c[k + 1])
                    if b.dice.random() < bare: works(part_of(q, .04, .96, .04, .96), size[0] * .7); continue
                    patch(q, pick(looks(i, j, (c[k] + c[k + 1]) / 2)), th * rnd(.5, 1.3), th * .25, th * .3)
                    if b.dice.random() < cover: s = rnd(.25, .5); u, v = rnd(.05, .9 - s), rnd(.05, .9 - s); patch(part_of(q, u, u + s * 1.1, v, v + s), pick(("old", "rust", "steel", "burnt", "slate", "bone")), th * .9, th * .35, 0, lift=th)
    return R
def wing(stations, up, looks, chords=(0, .2, .5, .76, 1), th=.02, spans=2, far=1):
    """A wing or a fin through stations (x, y up, front z, back z, thick), its skin in plates on both sides, `spans` along each bay."""
    fat = lambda c: float(np.interp(c, [0, .18, .75, 1], [.04, 1, 1, .15])); U = V3(up[0], 0, up[1]); at_ = lambda s, c, k: (lambda q: V3(q[0], -(q[2] + (q[3] - q[2]) * c), q[1]) + U * k * fat(c) * q[4] / 2)(s)
    cs = (0, .18, .75, 1); rings = [[at_(s, c, .8) for c in cs] + [at_(s, c, -.8) for c in cs[::-1]] for s in stations]; out = np.cross(rings[0][2] - rings[0][0], rings[0][5] - rings[0][0]) @ (rings[1][0] - rings[0][0]); loft(rings if out > 0 else rings[::-1], "dark", soft=20)
    for i, (A, B) in enumerate(zip(stations, stations[1:])):
        mix = lambda t: [p + (q - p) * t for p, q in zip(A, B)]
        for k in (1, -1):
            for n, (c0, c1) in enumerate(zip(chords, chords[1:])):
                g = (.012 if n else 0); m = 1 if b.FAR else spans
                for s in range(m):
                    S, T = mix(s / m), mix((s + 1) / m); q = [at_(S, c0 + g, k), at_(T, c0 + g, k), at_(T, c1, k), at_(S, c1, k)]; q = q if np.cross(q[1] - q[0], q[2] - q[0]) @ U * k > 0 else [q[1], q[0], q[3], q[2]]; mat = pick(looks(i, n, k))
                    if b.FAR: emit([p + U * k * th for p in q], [(0, 1, 2, 3)], mat)
                    else: patch(flat(*q), mat, th * rnd(.8, 1.3), th * .3, th * .4)
def lump(x, y, z, w, l, h, mat, over=None, ribs=0, th=.04, turn=0, tilt=0, roll=0, cut=None):
    """A slab of armour as it was cut off another ship: some corners off and some not, its face in two or three plates with bolts along them (one of them `over`, from a third ship), or ribs across it. It looks up (z) before it is turned. `cut`: every corner off by so much."""
    with at(x, y, z, turn, tilt, roll):
        m_ = min(w, l); C = [m_ * (cut if cut else (.03, .03, .14, .26)[int(b.dice.integers(4))]) for _ in range(4)]
        def ring(d, e): X, Y = w / 2 - d, l / 2 - d; return [(px, py, e) for sx, sy, c, first in ((1, -1, C[0], 0), (1, 1, C[1], 1), (-1, 1, C[2], 0), (-1, -1, C[3], 1)) for px, py in (((sx * (X - c), sy * Y), (sx * X, sy * (Y - c))) if not first else ((sx * X, sy * (Y - c)), (sx * (X - c), sy * Y)))]
        if b.FAR: loft([ring(0, -h / 2), ring(0, h / 2)], mat, soft=10); return
        e = min(th * .5, h * .2); loft([ring(0, -h / 2), ring(0, h / 2 - e)], mat, (True, False), soft=10); loft([ring(0, h / 2 - e), ring(e, h / 2)], "worn" if rnd() < WORN else mat, (False, False), soft=10); emit(ring(e, h / 2), [tuple(range(8))], mat)
        X, Y, top = w / 2 - max(C) * .55 - th, l / 2 - max(C) * .55 - th, h / 2; face = lambda u0, u1, v0, v1: flat((-X + 2 * X * u0, -Y + 2 * Y * v0, top), (-X + 2 * X * u1, -Y + 2 * Y * v0, top), (-X + 2 * X * u1, -Y + 2 * Y * v1, top), (-X + 2 * X * u0, -Y + 2 * Y * v1, top))
        for i in range(ribs): block(0, -l * .38 + l * .76 * i / max(1, ribs - 1), top + th * .4, w * .84, th, th * 1.3, mat if i % 3 else "steel", .01)
        if not ribs and m_ > 5 * th:
            k, across = rnd(.35, .65), rnd() < .5; q = [(0, 1, 0, k), (0, 1, k, 1)] if across else [(0, k, 0, 1), (k, 1, 0, .6), (k, 1, .6, 1)]
            for n, f in enumerate(q):
                if n == 0 or rnd() < .75: patch(face(*f), over if over and n == len(q) - 1 else mat, th * rnd(.3, .6), th * .2, th * .3)
            for sx in (-1, 1): [block(sx * X * .9, v, top + th * .7, th * .8, th * .8, th * .5, "steel", .005) for v in np.linspace(-Y * .85, Y * .85, 5)]
def truss(x, y, z0, z1, w, h, r=.05, mat="steel", far=True):
    """An open frame along the ship between two places, as models.js has it: x, y its middle."""
    if b.FAR and not far: return
    n = max(1, round((z1 - z0) / (w * 1.5))); C = [(-w, -h), (w, -h), (w, h), (-w, h)]; bar = lambda p, q, k=1.0: beam(p, q, r * k, mat)
    for a, c in C: bar((x + a, -z0, y + c), (x + a, -z1, y + c), 1.25)
    if b.FAR: return
    for i in range(n + 1):
        z, e = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n
        for k in range(4):
            (a, c), (d, f) = C[k], C[(k + 1) % 4]; bar((x + a, -z, y + c), (x + d, -z, y + f))
            if i < n: p, q = ((a, c), (d, f)) if (i + k) % 2 else ((d, f), (a, c)); bar((x + p[0], -z, y + p[1]), (x + q[0], -e, y + q[1]), .7)
def beam(p, q, r, mat="steel", sides=4):
    p, q = V3(*p), V3(*q); d = unit(q - p); a = unit(np.cross(d, (.13, .2, 1))); c = np.cross(d, a); t = np.linspace(0, 2 * math.pi, sides, endpoint=False) + .785; loft([[o + r * (math.cos(k) * a + math.sin(k) * c) for k in t] for o in (p, q)], mat, soft=20 if sides < 6 else 60)
def tube(x, y, z0, z1, r0, r1=None, mat="steel", sides=12, ends=(True, True), **more):
    r1 = r0 if r1 is None else r1; sides = min(sides, 8) if b.FAR else sides; t = np.linspace(0, 2 * math.pi, sides, endpoint=False); loft([[(x + r * math.cos(k), -z, y + r * math.sin(k)) for k in t] for z, r in ((z0, r0), (z1, r1))], mat, ends, soft=50, **more)
def tank(x, y, z0, z1, r, mat, band="steel", straps=3, sides=16):
    """A drum of fuel with rounded ends, its straps, and a pipe along it."""
    n = min(sides, 8) if b.FAR else sides
    with at(x, 0, y): turned([(.001, -z1), (r * .55, -z1), (r * .9, -z1 + r * .22), (r, -z1 + r * .5), (r, -z0 - r * .5), (r * .9, -z0 - r * .22), (r * .55, -z0), (.001, -z0)], mat, sides=n, soft=40)
    if b.FAR: return
    with at(x, 0, y): [hoop(r * .98, r * 1.09, -z - r * .09, -z + r * .09, band, sides=n) for z in np.linspace(z0 + r * .8, z1 - r * .8, straps)]
ENGINES, LAMPS = [], []
def engine(x, y, z, r, long=1, mat="burnt", drum=1.2, ribs=3, cells=8, there=True):
    """One of its engines, its throat at `z`, looking back: a ringed drum, pipes along it, a mouth of petals burnt blue-black, and what burns deep in it. (Its light is put on by the game.)"""
    if there: ENGINES.append((x, y, z + .7 * r, r, long))
    s = 10 if b.FAR else 20
    with at(x, -z, y):
        if b.FAR: turned([(1.0 * r, -1.5 * r), (1.14 * r, -1.1 * r), (1.04 * r, 0), (1.04 * r, drum * r), (.6 * r, drum * r + .2 * r)], mat, sides=s); turned([(.7 * r, -.6 * r), (1.0 * r, -1.5 * r)], "black", sides=s); return
        turned([(1.0 * r, -.02 * r), (1.0 * r, drum * r), (.6 * r, (drum + .25) * r)], "deep", sides=s)
        for i in range(ribs): y0 = r * (.06 + (drum - .2) * i / max(1, ribs - 1)); hoop(.98 * r, 1.10 * r, y0, y0 + .13 * r, "steel" if i % 2 else mat, sides=s, ch=.02 * r)
        for i in range(cells): a = 360 * i / cells; turned([(.90 * r, -.02 * r), (.98 * r, -.8 * r), (.97 * r, -1.44 * r), (1.02 * r, -1.5 * r), (1.12 * r, -1.35 * r), (1.14 * r, -.85 * r), (1.0 * r, -.02 * r)], mat if i % 3 else "steel", a + 1.5, a + 360 / cells - 1.5, 20, True, soft=40)
        turned([(.88 * r, -.1 * r), (.97 * r, -1.2 * r)], "black", sides=s)
        turned([(.001, -1.22 * r), (.10 * r, -1.18 * r), (.24 * r, -.92 * r)], "burnt", sides=10, soft=60); n = max(5, cells // 2 + 1)
        for i in range(n): a = 2 * math.pi * i / n; d, e = V3(math.sin(a), 0, math.cos(a)), V3(math.cos(a), 0, -math.sin(a)); loft([[d * k * r + e * w * r + V3(0, y, 0) * r for w, y in ((.035, -1.02), (.01, -1.16), (-.02, -1.16), (-.055, -1.02))] for k in (.16, .97)], "burnt", soft=20)
        for i in range(0, cells, 2): a = math.radians(360 * (i + .5) / cells); c, k = math.sin(a), math.cos(a); pipe([(c * r * 1.05, (drum + .1) * r, k * r * 1.05), (c * r * 1.16, drum * r * .6, k * r * 1.16), (c * r * 1.16, .1 * r, k * r * 1.16), (c * r * 1.18, -.5 * r, k * r * 1.18)], .045 * r, "steel" if i % 4 else "burnt", 5)
def lamp(x, y, z, tint): LAMPS.append(((x, y, z), tint))
RED, WHITE = [1, .16, .08], [.9, .95, 1]
def lines(P, n, share=.7, up=.03, high=(.25, .75), cool=.12):
    """A row of lit windows, `n` along u."""
    if b.FAR: pane(part_of(P, .1, .9, *high), "warm", up); return
    for i in range(n):
        if b.dice.random() < share: pane(part_of(P, (i + .2) / n, (i + .8) / n, *high), "cool" if b.dice.random() < cool else "warm", up)
def deckline(P, n, rows=1, share=.6):
    """A dark strip of deck with its windows, some of them out."""
    patch(P, "black", .01, 0, 0) if not b.FAR else emit([V3(*P(*c)) for c in ((0, 0), (1, 0), (1, 1), (0, 1))], [(0, 1, 2, 3)], "deep"); [lines(part_of(P, 0, 1, r / rows, (r + 1) / rows), n, share) for r in range(rows)]
def mast(p, q, r, arms=(), mat="steel"):
    p, q = V3(*p), V3(*q); beam(p, q, r, mat, 5)
    for t, w in () if b.FAR else arms: o = p + (q - p) * t; beam(o - (w, 0, 0), o + (w, 0, 0), r * .6, mat); beam(o + (w, 0, -r * 2), o + (w, 0, r * 7), r * .4, mat)

# ---- the ships, each with how many metres one of its lengths is, how long it is and where its soot begins and ends
def raider():
    """Whatever would fly: a cockpit off to one side, one long gun and one short, one wing whole and one cut short, and an engine too large for it."""
    looks = lambda i, j, t: ("old", "hull", "old", "hull", "slate") if j in (1, 2, 3) else ("hull", "old", "steel", "rust") if j in (0, 4) else ("deep", "dark", "burnt")
    F = [dict(z=-1.5, w=.05, top=.05, low=-.09, x=.1), dict(z=-.9, w=.19, top=.13, low=-.17, x=.08, flat=.6), dict(z=.2, w=.3, top=.24, low=-.22, x=.02, flat=.55, side=.06), dict(z=.95, w=.27, top=.24, low=-.2, flat=.55, side=.06)]
    F.insert(2, dict(z=-.3, w=.25, top=.19, low=-.2, x=.05, flat=.57, side=.045)); body(F, looks, (.17, .24), .012, {(2, 0), (2, 4), (3, 4)}, cover=.10, far=1)
    # Its nose: a plate of steel driven over it, with a sensor in it.
    loft([sec(-1.56, .035, .04, -.075, x=.1), sec(-1.49, .062, .06, -.10, x=.1), sec(-1.33, .088, .078, -.118, x=.1)], "brick", soft=20)
    # The cockpit: dark glass in a cage of bars.
    G = [(-1.02, .05, .03, .14, .1), (-.86, .078, .08, .14, .105), (-.7, .1, .12, .14, .11), (-.45, .095, .125, .13, .135), (-.25, .08, .1, .12, .16)]; arc = lambda w, h, x, y, k=1.0: [(x + w * k * math.cos(a), y - .045 + (h * k + .045) * max(0, math.sin(a)) ** .8) for a in np.linspace(0, math.pi, 5 if b.FAR else 9)]
    loft([[(p, -z, q) for p, q in arc(w, h, x, y)] for z, w, h, x, y in G], "eye", soft=60)
    if not b.FAR:
        for z in (-.88, -.68, -.44): w, h, x, y = (float(np.interp(z, [g[0] for g in G], [g[k] for g in G])) for k in (1, 2, 3, 4)); loft([[(p, -z + d, q) for p, q in arc(w, h, x, y, 1.05)] for d in (.013, -.013)], "steel", soft=60)
        beam((.14, .98, .135), (.13, .3, .275), .009, "steel"); [beam((x0, .99, .09), (x1, .27, .135), .014, "brick") for x0, x1 in ((.195, .212), (.085, .045))]
    # The armour behind it, off the back of something red, and pipes beside it.
    body([dict(z=-.2, w=.13, top=.03, low=-.03, x=-.06, y=.19, flat=.8), dict(z=.5, w=.2, top=.05, low=-.03, x=-.02, y=.24, flat=.8)], lambda i, j, t: ("brick", "brick", "rust"), (.2, .24), .014, cover=.2, far=1)
    lump(-.095, .42, .185, .19, .26, .03, "brick", "steel", th=.01)
    # One wing whole and swept back; plates screwed over it.
    wing([(.25, 0, -.15, .85, .11), (.75, -.13, .12, .95, .07), (1.35, -.32, .62, 1.18, .03)], (.25, .97), lambda i, n, k: ("old", "hull", "slate") if n != 1 or i else ("brick", "rust"), th=.011)
    wing([(-.25, 0, -.3, .8, .13), (-.95, -.2, .25, .95, .08)], (-.25, .97), lambda i, n, k: ("brick", "brick", "rust", "old"), th=.012, spans=3)
    if not b.FAR:
        for x, z, w, l, m in ((.62, .28, .26, .3, "brick"), (.95, .62, .3, .22, "bone")): lump(x, -z, -.045 - .29 * (x - .5) + (.055 if x < .8 else .03), w, l, .025, m, None, 0, .008, 0, 0, 15)
        for x, z, w, l, m in ((-.52, .2, .32, .34, "steel"), (-.72, .5, .2, .22, "old")): lump(x, -z, -.075 - .28 * (-x - .5) + .075, w, l, .03, m, "rust" if m == "steel" else None, 0, .008, 0, 0, -15)
        for s, t in ((1, .12), (1, .5), (-1, .2), (-1, .62)): x0, x1 = .3 * s, (1.1 if s > 0 else .85) * s; q = lambda x: V3(x, -(.06 + .42 * (abs(x) - .25) + t * .55), -.27 * (abs(x) - .25) + .062 - .02 * abs(x)); pipe([q(x0), q((x0 + x1) / 2), q(x1)], .010, "burnt" if t < .3 else "steel", 5)
    wing([(-.08, .2, .35, 1.05, .05), (-.3, .72, .85, 1.2, .02)], (.92, .38), lambda i, n, k: ("old", "bone") if n != 1 else "side", (0, .3, .62, 1), .008, 2)
    # The long gun and the short one, each on a pylon, its feed open.
    tube(.62, -.16, -.95, .55, .05, .072, "dark", 10); tube(.62, -.16, -1.44, -.9, .017, .024, "steel", 8); tube(-.5, -.2, -.75, .45, .06, .062, "burnt", 10)
    for dx in (-.03, .03): tube(-.5 + dx, -.2, -1.35, -.7, .015, None, "steel", 6)
    if not b.FAR:
        with at(.62, 0, -.16): [hoop(.05, .066 + .012 * (n > 1), .82 - n * .34, .90 - n * .34, "steel", sides=10) for n in range(4)]; hoop(.014, .032, 1.36, 1.5, "burnt", sides=8)
        with at(-.5, 0, -.2): [hoop(.055, .075, .62 - n * .3, .68 - n * .3, "steel", sides=10) for n in range(4)]
        for dx in (-.03, .03):
            with at(-.5 + dx, 0, -.2): hoop(.012, .024, 1.26, 1.35, "burnt", sides=8)
        block(.62, -.1, -.095, .05, .5, .09, "deep", .01); block(-.5, -.05, -.115, .06, .4, .1, "deep", .01); pipe([(.62, -.25, -.10), (.5, -.42, -.12), (.32, -.45, -.1), (.22, -.4, -.08)], .018, "burnt", 6); pipe([(-.5, -.2, -.14), (-.4, -.42, -.13), (-.24, -.42, -.1)], .018, "steel", 6)
    # The engine off something three times its size, and a small one that was never taken off.
    engine(0, .02, 1.05, .2, .95, "burnt", 2.6, 5, 9); engine(-.34, .1, .95, .075, .7, "steel", 6, 5, 6)
    if not b.FAR: works(flat((.2, -.2, .185), (-.15, -.2, .215), (-.15, -.62, .225), (.2, -.62, .20)), .16); [beam((s * .14, -.86, .2), (s * .17, -1.12, .13), .013) for s in (1, -1)]; mast((.1, -.7, .24), (.1, -.86, .62), .007, ((.6, .05),)); mast((.16, -.68, .24), (.18, -.78, .47), .005)
    lamp(-.3, .74, 1.05, RED)
def gunboat():
    """A tug with guns: a blunt nose with fenders on it, a cab, two drums of fuel, and armour hung on its sides."""
    looks = lambda i, j, t: ("old", "hull", "old", "old", "hull", "ochre") if j in (1, 2, 3) and i < 1 else ("old", "hull", "old", "hull", "old", "old", "rust") if j in (1, 2, 3) else ("dark", "old", "deep", "burnt")
    F = [dict(z=-5.3, w=.7, top=.35, low=-.5, flat=.75, side=.12), dict(z=-4.2, w=1.05, top=.8, low=-.8, flat=.75, side=.25), dict(z=-1.8, w=1.08, top=.9, low=-.85, flat=.735, side=.275), dict(z=.6, w=1.1, top=1, low=-.9, flat=.72, side=.3), dict(z=3.6, w=1, top=.85, low=-.85, flat=.7, side=.3), dict(z=4.4, w=.7, top=.6, low=-.6, flat=.7, side=.2)]
    body(F, looks, (.52, .75), .035, {(1, 0), (2, 0), (3, 0), (1, 4), (2, 4), (3, 4)}, cover=.14, bare=.03, far=1.6)
    # The bow it pushes with: a beam across, three fenders worn round, and the frame that holds them.
    lump(0, 5.1, -.25, 1.9, .9, .5, "burnt", ribs=4, th=.05); lump(0, 5.57, -.25, 1.75, .5, .16, "old", tilt=90, th=.05)
    for x in (-.7, 0, .7): lump(x, 5.62, -.2, .28, .3, .7, "ochre", th=.06, cut=.3); lump(x, 5.63, .06, .30, .26, .10, "black", th=.02)
    if not b.FAR: [(beam((s * .5, 4.3, .86), (s * .62, 5.4, .08), .05), beam((s * .95, 4.0, .2), (s * .85, 5.3, -.1), .045)) for s in (1, -1)]; [pipe([(x, 4.55, .72), (x + .05, 3.6, .86), (x, 2.7, .93)], .035, m, 5) for x, m in ((-.42, "burnt"), (-.3, "steel"), (.52, "rust"))]
    # Beds for its guns, above and below.
    for y, z, k in ((2.6, .98, 1), (1.4, -.95, -1)): lump(0, y, z, 1.25, 1.25, .16, "deep", th=.04, cut=.28); b.FAR or [lump(s * .52, y, z + .07 * k, .14, .5, .12, "steel", th=.02) for s in (1, -1)]
    # The cab: walls of plate, a slit of glass round the front, a door, a lamp and masts.
    body([dict(z=.1, w=.5, top=.45, low=-.05, y=.95, flat=.8), dict(z=.7, w=.62, top=.85, low=-.05, y=.95, flat=.7), dict(z=2.3, w=.6, top=.8, low=-.05, y=.95, flat=.7)], lambda i, j, t: ("slate", "slate", "old", "slate"), (.3, .42), .03, cover=.12, far=2)
    lines(flat((.40, -.27, 1.46), (-.40, -.27, 1.46), (-.40, -.40, 1.60), (.40, -.40, 1.60)), 6, .95, .05); lump(0, -.42, 1.72, 1.0, .34, .05, "burnt", th=.02, tilt=8); lump(.12, -1.45, 1.80, .7, .9, .10, "old", "rust", 0, .03)
    with twice(): lines(flat((.565, -1.6, 1.36), (.565, -.8, 1.36), (.50, -.8, 1.52), (.50, -1.6, 1.52)), 4, .7, .05)
    mast((-.3, -1.6, 1.75), (-.3, -1.8, 3.1), .025, ((.45, .16), (.7, .1))); mast((.25, -2, 1.7), (.25, -2.1, 2.4), .025, ((.6, .1),))
    if not b.FAR: tube(-.05, 2.02, 1.35, 1.6, .12, .12, "bone", 10); [beam((x, -1.0, 1.82), (x, -1.1, 2.12), .02) for x in (.32, .2)]
    # Drums of fuel at its sides with an engine each; armour of three other ships; the band of whoever owns it.
    for s, m in ((1, "brick"), (-1, "brick")):
        tank(s * 1.42, -.35, .75, 3.85, .45, m if s > 0 else "ochre", straps=4); engine(s * 1.42, -.35, 3.9, .36, .95, "burnt", .5, 2, 8)
        if not b.FAR: [beam((s * .95, -z, .05), (s * 1.42, -z, .08), .05) for z in (1.15, 2.3, 3.4)]; pipe([(s * 1.05, -.5, -.2), (s * 1.3, -.4, .0), (s * 1.6, -.9, .1), (s * 1.6, -3.4, .1)], .035, "steel", 5)
        lamp(s * 1.95, .5, -1, RED)
    for x, y, z, w, h, l, m, o in ((1.47, .25, -1.9, .3, 1.3, 2.6, "brick", "rust"), (-1.47, .2, -2.4, .3, 1.2, 1.7, "slate", "old"), (-1.52, .3, -.6, .3, 1.4, 1.5, "old", None), (1.57, .3, .2, .3, 1, 1.2, "burnt", "steel")): lump(x, -z, y, h, l, w, m, o, 0 if o else 4, .05, 0, 0, 90 if x > 0 else -90)
    if not b.FAR: [beam((s * 1.0, y, z), (s * 1.42, y, z), .05) for s in (1, -1) for y in (2.9, 1.2, .3) for z in (.6, -.15)]
    with twice(): lump(1.35, -.4, .35, .5, .7, .35, "dark", ribs=3, th=.03)
    patch(flat((-.25, .45, 1.0), (.65, .45, 1.0), (.65, 1.55, .97), (-.25, 1.55, .97)), "side", .05, .015, 0); works(flat((-.75, -3.6, .84), (.7, -3.6, .84), (.72, -2.5, .92), (-.72, -2.5, .92)), .4)
    if not b.FAR: works(flat((-.72, 3.6, .84), (-.05, 3.6, .84), (-.05, 4.15, .81), (-.72, 4.15, .81)), .35)
    engine(0, .1, 4.4, .5, 1.05, "burnt", .5, 2, 10)
def house(frames, looks, size, th, rows, far=2.4, share=.6):
    """A deckhouse with rows of windows let into its walls. `rows`: (z front, z back, how high, how far out its wall is there, how many)."""
    body(frames, looks, size, th, cover=.10, far=far)
    x = frames[-1].get("x", 0)
    for z0, z1, y, w, n in rows:
        for s in (1, -1): P = flat((x + s * w, -z1, y), (x + s * w, -z0, y), (x + s * w * .985, -z0, y + .34), (x + s * w * .985, -z1, y + .34)); deckline(P if s > 0 else (lambda u, v, P=P: P(1 - u, v)), n, 1, share)
def warship():
    """Somebody's proper warship once: a jaw of rams welded to its nose, the armour of three others over the holes, a rack of missiles bolted to one side."""
    looks = lambda i, j, t: (("old", "old", "hull", "old", "slate"), ("hull", "hull", "old", "hull", "rust"))[i % 2] if j in (1, 2, 3) else ("old", "burnt", "dark", "old", "rust")
    F = [dict(z=-11.6, w=1, top=1, low=-1.1, flat=.7, side=.4), dict(z=-9, w=1.9, top=2, low=-2, flat=.66, side=.6), dict(z=-5, w=2.15, top=2.22, low=-2.25, flat=.64, side=.7), dict(z=-1, w=2.4, top=2.45, low=-2.5, flat=.62, side=.8), dict(z=3.3, w=2.45, top=2.38, low=-2.5, flat=.62, side=.8), dict(z=7.6, w=2.5, top=2.3, low=-2.5, flat=.62, side=.8), dict(z=11.4, w=2.1, top=1.8, low=-1.9, flat=.62, side=.7)]
    body(F, looks, (1.1, 1.5), .07, {(i, j) for i in (1, 2, 3, 4, 5) for j in (0, 4)}, cover=.12, bare=.025, far=3.4)
    # The jaw: two rams of forged plate with teeth along them, and the dark between.
    for s in (1, -1):
        J = [dict(z=-14, x=s * .5, w=.12, top=.14, y=-.1), dict(z=-12, x=s * 1.05, w=.42, top=.7, low=-.6, y=-.1, flat=.6), dict(z=-8.6, x=s * 1.75, w=.6, top=1.3, low=-1.2, flat=.6, side=.3)]; body(J, lambda i, j, t: ("burnt", "burnt", "old", "rust"), (.5, .8), .07, cover=.2, far=3)
        if not b.FAR: [loft([[(s * (.52 + .3 * k) + a, 13.3 - 1.1 * k - .3 + c, -.1 + d) for a, c, d in ((.16 * s, -.16, -.12), (.16 * s, .16, -.12), (.16 * s, .16, .12), (.16 * s, -.16, .12))][:: s], [(s * (.52 + .3 * k) - s * .3, 13.3 - 1.1 * k + .1, -.1)] * 4], "steel", (False, False), soft=20) for k in range(4)]
    lump(0, 11.65, 0, 1.3, .9, .3, "deep", ribs=4, th=.05, tilt=90)
    # Slabs of armour, no two from the same ship, on struts, with a gap between them where one sees in.
    paints = {1: ("rust", "slate", "bone", "old", "brick", "brick", "old"), -1: ("old", "burnt", "slate", "slate", "bone", "old", "burnt")}
    for s in (1, -1):
        for n in range(7):
            z, m, h, l = -7 + n * 2.35, paints[s][n], rnd(1.9, 2.7), rnd(2.05, 2.45); lump(s * (2.86 + .12 * n % .35), -z, rnd(-.3, .3), h, l, .42, m, ("rust", "steel", "old", None)[n % 4], 0 if n % 4 < 3 else 5, .08, 0, 0, 90 * s)
        with at(0): lines(flat(*[(s * 2.18, -q, y) for q, y in (((7, 1.22), (-3, 1.22), (-3, 1.52), (7, 1.52)) if s > 0 else ((-3, 1.22), (7, 1.22), (7, 1.52), (-3, 1.52)))]), 34, .5, .13)
    # Beds for its guns, bands, hatches and pipes along its back; the belly the same.
    for x, z, y, k in ((.4, -7.6, 2.16, 1), (-.5, -3.2, 2.40, 1), (0, -5.4, -2.3, -1), (.3, 1.2, -2.58, -1)): lump(x, -z, y, 1.9, 2.0, .22, "deep", th=.06, cut=.28)
    lump(.2, 5.4, 2.42, 1.7, 1.5, .2, "side", th=.05); lump(-.3, -.4, 2.56, 2.0, 1.3, .16, "ochre", th=.05); lump(.9, 1.4, 2.5, 1.0, 1.5, .2, "dark", ribs=6, th=.05); lump(-1.0, 1.6, 2.5, .7, 1.8, .18, "rust", "steel", 0, .05)
    if not b.FAR:
        for x, m, r in ((1.32, "burnt", .07), (1.12, "steel", .05), (-1.34, "steel", .06)): pipe([(x, 8.6, 1.9), (x * 1.02, 5, 2.3), (x * 1.04, 1, 2.5), (x * 1.04, -2, 2.46)], r, m, 5); [block(x * 1.02, y, float(np.interp(-y, [-9, -5, -1, 3], [2.0, 2.26, 2.48, 2.42])), .3, .16, .16, "steel", .02) for y in (7, 4.4, 2, -.6)]
        works(flat((-1.2, 6.2, 2.16), (-.6, 6.2, 2.18), (-.6, 8.4, 2.04), (-1.2, 8.4, 2.0)), .6); works(flat((-1.3, -10.9, 1.88), (1.3, -10.9, 1.88), (1.4, -8.2, 2.24), (-1.4, -8.2, 2.24)), .9)
    # Its house, two decks and a bridge that was a tug's once.
    house([dict(z=2.4, x=-.5, w=.9, top=.8, low=-.1, y=2.2, flat=.75), dict(z=3.4, x=-.5, w=1.15, top=1.5, low=-.1, y=2.2, flat=.7), dict(z=7.6, x=-.5, w=1.1, top=1.3, low=-.1, y=2.2, flat=.7)], lambda i, j, t: ("slate", "slate", "old", "slate", "rust"), (.8, .95), .06, [(3.6, 7.3, 2.42, 1.14, 12)])
    lump(-.5, -4.7, 4.05, 1.9, 1.8, .6, "old", "rust", 0, .06); lump(-.5, -4.6, 4.42, 2.15, 1.5, .12, "burnt", th=.03); lines(flat((.28, -3.78, 3.98), (-1.28, -3.78, 3.98), (-1.28, -3.74, 4.22), (.28, -3.74, 4.22)), 8, .9, .05); lines(flat((.47, -5.4, 3.98), (.47, -4.1, 3.98), (.47, -4.1, 4.2), (.47, -5.4, 4.2)), 5, .7, .04); lump(-.4, -6.4, 3.62, 1.2, 1.4, .26, "dark", ribs=5, th=.05)
    mast((-.9, -5, 4.4), (-.9, -5.2, 6.6), .05, ((.35, .34), (.6, .24), (.8, .14))); mast((-.1, -5.4, 4.4), (.3, -5.7, 5.7), .04, ((.6, .2),)); lamp(-.9, 6.65, 5.2, RED)
    # The rack of missiles on its right, a frame bolted on.
    truss(3, 1.1, .8, 4.6, .55, .45, .06)
    for z in (2.2, 3.1): lump(3, -z, 1.75, 1.5, .75, .45, "burnt", None, 0, .05); b.FAR or [tube(3 + dx, 1.80, z - .43, z - .3, .13, .13, "bone" if dx else "red", 8) for dx in (-.48, -.16, .16, .48)]
    if not b.FAR: [beam((2.3, -z, 1.1), (2.6, -z, .75), .09) for z in (1, 2.7, 4.4)]
    # What is left of another ship's engine house on its left, and engines from four ships.
    lump(-3.1, -8.2, -.4, 1.6, 4.2, 1.0, "brick", "rust", 0, .08, 0, 0, -90)
    if not b.FAR: works(flat((-3.61, -6.6, -1.0), (-3.61, -9.8, -1.0), (-3.61, -9.8, -.55), (-3.61, -6.6, -.55)), .6)
    loft([sec(11.35, 2.12, 1.82, -1.92, .62, side=.7), sec(11.75, 2.0, 1.7, -1.8, .62, side=.65)], "deep", soft=10)
    engine(1.15, .45, 11.4, 1, 1, "burnt", .3, 2, 12); engine(-1.2, .35, 11.4, .85, 1, "steel", .3, 2, 10); engine(.1, -1.15, 11.4, .6, .9, "burnt", .3, 2, 8); engine(-3.1, -.4, 10.4, .5, .8, "burnt", .4, 2, 8); lamp(3.6, .4, -2, RED); lamp(-3.6, .4, 6, RED)
def flagship():
    """A hauler that carries a gun as long as itself: loads down one side, armour down the other, and a tower that was never meant for it."""
    looks = lambda i, j, t: (("old", "old", "old", "hull", "old", "burnt"), ("hull", "hull", "hull", "old", "hull", "slate"))[(i // 2) % 2] if j in (1, 2, 3) else ("old", "burnt", "dark", "old", "rust")
    F = [dict(z=-22, w=1.6, top=2.2, low=-1.2, flat=.7, side=.6), dict(z=-18, w=3.4, top=3.9, low=-2.4, flat=.62, side=1), dict(z=-10, w=3.7, top=4.15, low=-3.65, flat=.61, side=1.15), dict(z=-2, w=4, top=4.4, low=-4.9, flat=.6, side=1.3), dict(z=6, w=4.1, top=4.35, low=-5, flat=.6, side=1.35), dict(z=14, w=4.2, top=4.3, low=-5.1, flat=.6, side=1.4), dict(z=22, w=3.8, top=3.6, low=-4, flat=.6, side=1.3)]
    body(F, looks, (1.7, 2.3), .10, {(1, 0), (1, 4), (5, 4)}, cover=.12, bare=.02, far=5)
    # The gun: two rails, the coils that hold them, and the frame it lies in.
    for s in (1, -1): body([dict(z=-29.4, x=s * .62, y=-2.6, w=.22, top=.5, flat=.8, side=.3), dict(z=-27.5, x=s * .7, y=-2.6, w=.34, top=.9, flat=.8, side=.5), dict(z=-9, x=s * .85, y=-2.6, w=.5, top=1.15, flat=.8, side=.6)], lambda i, j, t: ("steel", "burnt", "steel"), (.9, 1.9), .06, cover=0, far=9)
    for n in range(12):
        z = -27 + n * 1.5; w, h = 2.2 + n * .06, 1.9 + n * .06; lump(0, -z, -2.6, w, h, .42, "burnt" if n % 3 else "brick", None, 0, .06, 0, 90)
        if not b.FAR: [block(s * w * .5, -z, -2.6, .2, .3, .7, "steel", .03) for s in (1, -1)]; block(0, -z, -2.6 + h * .5, .5, .3, .2, "steel", .03); block(0, -z - .75, -2.6, .72, .5, .82, "blaze", .05, tone=.55)
    truss(0, -2.6, -23, -10, 1.75, 1.6, .13); block(0, 29.1, -2.6, .5, .3, .5, "blaze", .05)
    # Loads to the right, in rows of three on an open frame.
    loads = ("brick", "ochre", "slate", "bone", "old", "rust"); truss(5.4, -.3, -13.6, 13.4, 1.25, 3.1, .12)
    for k in range(7):
        for y in range(3):
            if (k * 5 + y * 3) % 11 == 4: continue
            z, x, h, m = -11.5 + k * 3.7, 5.4 + (.35 if y == 1 else 0) + .1 * ((k * 7 + y) % 3) / 3, -2.3 + y * 1.95, loads[(k * 5 + y * 2 + (k * y) % 3) % 6]; block(x, -z, h, 1.9, 3.4, 1.72, m, .06)
            if b.FAR: continue
            for q in np.linspace(-1.45, 1.45, 8): block(x + .96, -z + q, h, .07, .17, 1.5, m, .02)
            for q in (-1.62, 1.62): block(x, -z + q, h, 1.98, .12, 1.80, "steel" if (k + y) % 2 else "burnt", .03)
            if y == 2: [block(x, -z + q, h + .87, 1.6, .16, .06, m, .02) for q in (-1, -.35, .35, 1)]
    # Armour to the left in two rows, on struts, a strip of lit deck between them.
    # (No two alike: long ones off a larger ship, small ones between them. Each: how long it is, and what it was.)
    P1, P2 = ((4.9, "burnt"), (2.3, "rust"), (3.3, "old"), (5.6, "slate"), (2.6, "bone"), (3.9, "burnt"), (2.5, "old"), (4.6, "slate")), ((2.7, "old"), (5.8, "burnt"), (3.1, "brick"), (4.4, "old"), (2.4, "slate"), (6.1, "burnt"), (2.9, "rust"), (2.3, "old"))
    for k, row in enumerate((P1, P2)):
        ahead = 15.95
        for n, (l, m) in enumerate(row): lump(-5 - rnd(0, .5) - k * .3, ahead - l / 2, 1.7 - k * 3.1 + rnd(-.2, .2), rnd(2.4, 3.15), l, .8, m, ("rust", "steel", None, "old", None)[(n + 2 * k) % 5], round(l * 1.8) if (n + 2 * k) % 5 == 2 else 0, .10, 0, 0, -90); ahead -= l + .22
    for y in (.15, -2.95): deckline(flat((-4.72, 14, y - .2), (-4.72, -12.5, y - .2), (-4.72, -12.5, y + .2), (-4.72, 14, y + .2)), 60, 1, .5)
    deckline(flat((4.32, -12, 1.0), (4.32, 14, 1.0), (4.24, 14, 1.4), (4.24, -12, 1.4)), 60, 1, .5)
    # Beds for its guns, and what lies along its back and under its belly.
    for x, z, y, k in ((1.6, -15, 4.02, 1), (-1.8, -9.5, 4.18, 1), (1.4, -4, 4.4, 1), (0, -8, -4.1, -1), (1, 1.5, -5.05, -1), (-1.2, 10, -5.15, -1)): lump(x, -z, y, 2.0, 2.2, .3, "deep", th=.07, cut=.28)
    for x, z, y, low in ((0, -8, -3.7, -5.1), (1, 1.5, -4.7, -5.4)): block(x, -z, (y + low) / 2, 1.5, 1.8, y - low, "burnt", .12); b.FAR or [block(x + s * .8, -z + q, (y + low) / 2, .16, .3, y - low, "steel", .04) for s in (1, -1) for q in (-.6, .6)]  # (what holds the two guns that stand away from its belly)
    for x, z, w, l, m, r in ((-.3, -12.4, 2.6, 2.0, "side", 0), (.2, -6.8, 3.0, 1.8, "ochre", 0), (-.2, 1.6, 3.2, 2.2, "side", 0), (-1.6, -1.4, 1.5, 2.6, "dark", 8), (1.7, 4.4, 1.4, 3.0, "rust", 0), (2.0, -9.2, .9, 2.6, "dark", 7), (-1.7, -15.4, 1.3, 2.4, "burnt", 6), (2.2, 18.2, 1.6, 3.4, "dark", 8)): lump(x, -z, float(np.interp(z, [-18, -10, -2, 14, 22], [3.95, 4.2, 4.45, 4.35, 3.65])) + .08, w, l, .3, m, None if r or m == "side" else "steel", r, .08, tilt=-5 if z > 14 else 0)
    if not b.FAR:
        for x, m, r in ((.95, "burnt", .12), (.62, "steel", .08), (-2.2, "steel", .10), (2.45, "rust", .10)): pipe([(x, 16.8, 3.75), (x, 10, 4.3), (x, 2, 4.52), (x, -6, 4.48)], r, m, 5); [block(x, y, float(np.interp(-y, [-18, -10, -2, 6], [4.0, 4.28, 4.5, 4.46])), .5, .26, .26, "steel", .03) for y in (14, 9, 5.4, .2, -4)]
        for z0, z1 in ((-21, -18.6), (7.5, 12.5), (15, 21)): y0, y1 = (float(np.interp(z, [-22, -18, -2, 14, 22], [-1.2, -2.4, -4.9, -5.1, -4])) - .12 for z in (z0, z1)); works(flat((1.4, -z1, y1), (-1.4, -z1, y1), (-1.4, -z0, y0), (1.4, -z0, y0)), 1.3)
    # The tower: a foot of two decks, a trunk, the bridge laid across it, masts and a dish.
    house([dict(z=7, x=-1.6, w=1.9, top=1.6, low=-.1, y=4, flat=.8), dict(z=8.6, x=-1.6, w=2.2, top=2.6, low=-.1, y=4, flat=.74), dict(z=17, x=-1.6, w=2.1, top=2.2, low=-.1, y=4, flat=.74)], lambda i, j, t: ("slate", "slate", "old", "slate", "burnt"), (1.1, 1.4), .08, [(8.8, 16.6, 4.25, 2.21, 18)], 4)
    body([dict(z=10.2, x=-2, w=1.2, top=1.75, y=8.1, flat=.86, side=1.2), dict(z=13.4, x=-2, w=1.2, top=1.75, y=8.1, flat=.86, side=1.2)], lambda i, j, t: ("old", "hull", "slate"), (.85, 1.0), .07, cover=.12, far=9, ends="old")
    for y in (7.3, 8.1, 8.9): deckline(flat((-1.1, -10.13, y), (-2.9, -10.13, y), (-2.9, -10.13, y + .34), (-1.1, -10.13, y + .34)), 7, 1, .75); deckline(flat((-.76, -13.1, y), (-.76, -10.5, y), (-.76, -10.5, y + .34), (-.76, -13.1, y + .34)), 9, 1, .6)
    lump(-2, -11.2, 10, 3.8, 3, .9, "burnt", None, 0, .10); lump(-2, -11.2, 10.5, 4.0, 2.6, .14, "old", th=.04); lines(flat((-.55, -9.68, 9.88), (-3.45, -9.68, 9.88), (-3.45, -9.66, 10.22), (-.55, -9.66, 10.22)), 12, .92, .05); lines(flat((-.08, -12.2, 9.88), (-.08, -10.2, 9.88), (-.08, -10.2, 10.2), (-.08, -12.2, 10.2)), 8, .8, .04); lump(-2, -11.6, 10.7, 1.8, 1.6, .3, "side", th=.06)
    mast((-1.2, -12, 10.4), (-1.2, -12.4, 15), .09, ((.3, .7), (.5, .5), (.65, 1.0), (.82, .3))); mast((-2.9, -12.4, 10.4), (-3.3, -13, 13.6), .07, ((.5, .4), (.75, .25))); lamp(-1.2, 15.1, 12.4, RED)
    D = lambda r, y: [(2 + r * math.cos(a), -9.4 + y * .454 + r * math.sin(a) * .454 - .2, 6.2 + r * math.sin(a) * .891 * .5 + y * .891) for a in np.linspace(0, 2 * math.pi, 8 if b.FAR else 22, endpoint=False)]
    dish = [D(r, y) for r, y in ((.05, 0), (.9, .14), (1.6, .5), (2, 1))]; loft(dish, "bone", (False, False), soft=60); loft([D(r, y + .06) for r, y in ((2, 1), (1.6, .5), (.9, .14), (.05, 0))], "old", (False, False), soft=60); beam((2, -9.4, 4.2), (2, -9.5, 6.3), .16); b.FAR or [beam(D(1.8, .9)[k], (2, -9.0, 7.7), .035) for k in (2, 9, 16)]
    # Spikes at its nose, and engines from everywhere.
    for n in range(5): loft([[(-2.4 + n * 1.2 + .05 * a, 25 - n * .5, 1.6 - abs(n - 2) * .5 + .06 * c) for a, c in ((1, -1), (1, 1), (-1, 1), (-1, -1))], [(-2 + n + .32 * a, 20, 1.8 - abs(n - 2) * .4 + .35 * c) for a, c in ((1, -1), (1, 1), (-1, 1), (-1, -1))]], "steel" if n % 2 else "burnt", soft=10)
    for x, y, z, r, l, m, s in ((-1.9, 1.2, 22, 1.75, 1.05, "burnt", 14), (2, 1, 22, 1.6, 1.05, "steel", 14), (.1, -2.1, 22, 1.35, 1, "burnt", 12), (-5, -1.2, 22, .85, .9, "burnt", 9), (5.2, 2.4, 20, .62, .85, "burnt", 8)): engine(x, y, z, r, l, m, .3, 2, s)
    for x in (-1, 0, 1): engine(x * 1.1 + .1, 3.05, 22, .36, .7, "steel", .4, 2, 6)
    tank(-5, -1.2, 15, 21.8, 1, "brick", straps=5, sides=20); tank(5.2, 2.4, 14.5, 19.8, .77, "ochre", straps=4, sides=18)
    lamp(-5.9, 1, -14, RED); lamp(6.6, 1, 12, RED); lamp(-5.9, -3, 13, RED)
SHIPS = {"gunboat": (gunboat, 70 / 10.92, 10.92, .55, (1.0, 1.7)), "warship": (warship, 170 / 27, 27, .7, (2.6, 4.2)), "flagship": (flagship, 315 / 54.38, 54.38, .9, (5.0, 7.6)), "raider": (raider, 6.4, 2.85, .9, (.10, .42))}
if __name__ == "__main__":
    out, key = sys.argv[1:3]; make, metres, long, reach, soot = SHIPS[key]; b.stack[0] = np.diag([metres, metres, metres, 1.0]); b.dice = np.random.default_rng(11); make(); near = len(b.made); b.FAR = True; engines, lights_ = list(ENGINES), list(LAMPS); b.dice = np.random.default_rng(11); make(); b.FAR = False
    k = metres / b.METRES; there = lambda q: [round(v * k, 4) for v in q]; v = np.concatenate([m[0] for m in b.made]) / metres; print("x", v[:, 0].min().round(2), v[:, 0].max().round(2), "y", v[:, 2].min().round(2), v[:, 2].max().round(2), "z", -v[:, 1].max().round(2), -v[:, 1].min().round(2)); print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far"))
    b.save("pirate-" + key, out, {"long": round(long * k, 4), "soot": [round(q * k, 3) for q in soot], "glow": 0, "bare": True, "worn": True, "cast": [1, .42, .1], "engines": [{"at": there(q[:3]), "r": round(q[3] * k, 4), "long": q[4], "tint": [1, .7, .16]} for q in engines], "lamps": [{"at": there(p), "tint": t} for p, t in lights_]}, "quick" in sys.argv, reach * metres, whole=True)
