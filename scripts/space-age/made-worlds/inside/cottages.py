# Open Historia — made worlds: the insides of two houses in the island towns of the Liss (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# A fisher's house in Seyara under its shell and a round house on the shore of Velisse. Only what one sees from within is made here: their outsides are the towns' own (src/Game/Space/made/kitLissCottages.js), with the same doors and windows in the same places,
# as OPENINGS says for both. Metres round the middle of the floor, x to the right as he looks in at the door, z inwards.
import numpy as np
import homely as H
import homes as O
import parts as P
import rooms as R
import shops
from clay import TURN, lin, luck

GOLD, PEARL, TEAL, STONE, LIT, WARM = P.GOLD, O.PEARL, P.TEAL, O.STONE, O.LIT, O.WARM
arc = P.arc
WOOD, PALEWOOD = "#7a5a3e", "#c9ab84"


# Openings in walls. ------------------------------------------------------------------------------------------------------------------------------------------
def bowed(w, h, r, y=0.0, x=0.0):
    """The line of a door or window: a shut ring from its left foot over a flat bow to its right one."""
    return [(x - w, y), *[(x - w * np.cos(a), y + h - r + r * np.sin(a)) for a in arc(25, 0, np.pi)], (x + w, y)]


def ray(ring, c, a):
    """How far from c the ring lies in the direction a."""
    p = np.asarray(ring, float) - c; q = np.roll(p, -1, 0); d = np.array([np.cos(a), np.sin(a)]); e = q - p; k = d[0] * e[:, 1] - d[1] * e[:, 0]; k = np.where(np.abs(k) < 1e-12, 1e-12, k)
    t = (p[:, 0] * e[:, 1] - p[:, 1] * e[:, 0]) / k; s = (p[:, 0] * d[1] - p[:, 1] * d[0]) / k; ok = (s > -1e-9) & (s < 1 + 1e-9) & (t > 0); return t[ok].min() if ok.any() else 0.0


def pierced(k, on, hole, field, out, dye, deep, mat="calm", many=72):
    """A piece of wall with a hole in it: `field` and `hole` are shut rings of (along, up), on(along, up, how deep in the wall) says where that is. With the sides of the hole, `deep` through the wall, and gold round it."""
    c = np.mean([np.min(hole, 0), np.max(hole, 0)], 0); ring = lambda r: [np.arctan2(y - c[1], x - c[0]) for x, y in r]; a = np.unique(np.round(np.r_[np.linspace(-np.pi, np.pi, many + 1), ring(field), ring(hole)], 6)); h = np.array([ray(hole, c, b) for b in a]); f = np.maximum([ray(field, c, b) for b in a], h); n = len(a) - 1; at = lambda r, u, o=0.0: (lambda b, q: (c[0] + np.cos(b) * (q + o), c[1] + np.sin(b) * (q + o)))(np.interp(u * n, range(n + 1), a), np.interp(u * n, range(n + 1), r))
    k.sheet(lambda u, v: on(*(lambda p, q: (p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v))(at(h, u), at(f, u)), 0 * u), n, 5, mat, dye, out=out, small=False)
    mid = np.array([float(np.ravel(x)[0]) for x in on(np.array([c[0]]), np.array([c[1]]), np.array([deep / 2]))]); k.sheet(lambda u, v: on(*at(h, u), deep * v), n, 2, mat, PEARL, small=False); s = k.sheets[-1]; M, T = k.stack[-1]
    if np.einsum("ij,ij->i", s["n"], (M @ mid + T) - s["p"]).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    foot = min(y for _, y in hole) < .05; line = [p for p in hole] if foot else [*hole, hole[0]]; dots = []
    for p, q in zip(line, line[1:]): m = max(1, int(np.hypot(q[0] - p[0], q[1] - p[1]) / .12)); dots += [(p[0] + (q[0] - p[0]) * i / m, p[1] + (q[1] - p[1]) * i / m) for i in range(m)]
    dots.append(line[-1]); grow = lambda o: [(c[0] + (x - c[0]) * (1 + o / max(.2, abs(np.array(hole)[:, 0] - c[0]).max())), y + o * float(np.clip((y - c[1]) / (.3 * np.ptp(np.array(hole)[:, 1])), 0 if foot else -1, 1))) for x, y in dots]; put = lambda o, q: [tuple(float(np.ravel(w)[0]) for w in on(np.array([x]), np.array([y]), np.array([q]))) for x, y in grow(o)]
    mid = tuple(float(np.ravel(w)[0]) for w in on(np.array([c[0]]), np.array([c[1]]), np.array([0.0]))); k.tube(put(.045, -.012), .034, "calm", PEARL, 8, small=False, about=mid); k.tube(put(.092, -.006), .009, "gold", GOLD, 5, about=mid)


def barred(k, on, hole, deep, bars=5):
    """What closes a window: clear glass half-way through the wall, thin bars of gold that spread from its foot like the ribs of a shell."""
    p = np.array(hole, float); x, y = p[:, 0].mean(), p[:, 1].min(); w, h = np.ptp(p[:, 0]) / 2, np.ptp(p[:, 1]); top = p[1:-1]; f = lambda u: (np.interp(u, np.linspace(0, 1, len(top)), top[:, 0]), np.interp(u, np.linspace(0, 1, len(top)), top[:, 1]))
    k.sheet(lambda u, v: on(x + (f(u)[0] - x) * 1.0, y + (f(u)[1] - y) * v, 0 * u + deep * .62), 24, 2, "glass", "#ffffff", small=False)
    for n in range(bars): t = (n + .5) / bars; a, b = (float(q) for q in f(np.array(t))); k.tube([tuple(float(np.ravel(q)[0]) for q in on(np.array([x + (a - x) * (.16 + .84 * s ** .8)]), np.array([y + (b - y) * s]), np.array([deep * .62]))) for s in arc(7)], .011, "gold", GOLD, 5, 6, small=True)
    k.sheet(lambda u, v: on(x + (u - .5) * 2 * (w + .10), 0 * u + y - .006, -.14 + (deep + .10) * v), 6, 2, "stone", "#f4f2ea", out=(0, 1, 0), small=False); k.tube([tuple(float(np.ravel(q)[0]) for q in on(np.array([x + s * (w + .10)]), np.array([y - .016]), np.array([-.14]))) for s in arc(7, -1, 1)], .016, "calm", PEARL, 7, 6, small=True)


def leaf(k, w, h, dye="#1f6f74"):
    """A leaf of the door, slid open against its wall: ribs that spread from its foot, a pearl to push it by. Its back at z 0."""
    n = 7; f = lambda u: np.abs(np.sin(u * n * np.pi)) ** .6; b = lin(dye); k.sheet(lambda u, v: ((u - .5) * w, .02 + v * (h - .02), -.018 - .026 * f(u)), n * 8, 2, "lacquer", lambda u, v: b * (.62 + .5 * f(u))[:, None], out=(0, 0, -1), small=False)
    for x in (-w / 2, w / 2): k.box((x - .012, .0, -.05), (x + .012, h, 0), "gold", GOLD, r=.004, small=True)
    k.box((-w / 2, h - .02, -.055), (w / 2, h + .015, 0), "gold", GOLD, r=.006, small=True); k.ball((-w * .32, 1.12, -.075), .045, "pearl", "#f6efe2", 14, 9)


# What fishers and farmers have about them. ---------------------------------------------------------------------------------------------------------------------
def coil(k, r=.20, turns=4, dye="#c9ad7c", thick=.017):
    """A rope laid down in rings."""
    for layer in range(3): k.tube([((r - .035 * t) * np.cos(t * TURN + layer), thick + layer * thick * 1.7, (r - .035 * t) * np.sin(t * TURN + layer)) for t in arc(turns * 18 + 1, 0, turns)], thick, "cloth", dye, 6, turns * 18, small=True)


def net(k, w, h, sag=.12, dye="#b79c70", cells=11, floats=6):
    """A net hung up by its upper corners, glass floats along its edge. It hangs at z 0 and looks to -z."""
    high = lambda u: -sag * 4 * u * (1 - u); low = lambda u: -h * (.72 + .22 * np.sin(u * 2.6 + .4)); on = lambda u, v: ((u - .5) * w * (1 - .16 * v), high(u) + (low(u) - high(u)) * v, -.03 - .05 * np.sin(v * 3) * np.abs(np.sin(u * 7)))
    for s in (-1, 1):
        for n in range(-cells, cells + 1):
            pts = [on(np.array(q), np.array(v)) for v in arc(15) for q in [n / cells + s * v * .9] if 0 <= q <= 1]
            if len(pts) > 2: k.tube([tuple(float(c) for c in p) for p in pts], .0035, "cloth", dye, 3, len(pts) - 1, small=True)
    k.tube([tuple(float(c) for c in on(np.array(u), np.array(0.0))) for u in arc(15)], .012, "cloth", dye, 6, 14, small=True); k.tube([tuple(float(c) for c in on(np.array(u), np.array(1.0))) for u in arc(15)], .009, "cloth", dye, 6, 14, small=True)
    for n in range(floats): x, y, z = (float(c) for c in on(np.array((n + .5) / floats), np.array(1.0))); k.ball((x, y - .06, z - .02), .062, "glaze", ["#3f9f9a", "#d8b45c", "#8ed0c8"][n % 3], 14, 9); k.tube([(x - .045, y - .02, z - .02), (x, y + .004, z - .05), (x + .045, y - .02, z - .02)], .005, "cloth", dye, 4, 6)


def boat(k, l=.62):
    """A small boat with a golden fan of a sail, carved in winter."""
    w = lambda t: .5 * l * .30 * np.sin(np.pi * np.clip(.04 + .92 * t, 0, 1)) ** .7; k.sheet(lambda u, v: (np.cos(u * np.pi) * w(v), .035 + .10 * l * (1 + 1.6 * np.abs(v - .5) ** 2.4 * 4) - np.sin(u * np.pi) * .15 * l, (v - .5) * l), 12, 18, "board", "#c79a63", away=(0, .4, 0), small=True); k.sheet(lambda u, v: ((2 * u - 1) * w(v) * .97, .035 + .085 * l * (1 + 1.6 * np.abs(v - .5) ** 2.4 * 4), (v - .5) * l * .98), 4, 18, "board", "#e4c899", out=(0, 1, 0), small=True)
    m = 7; f = lambda u: np.abs(np.sin(u * m * np.pi)) ** .7; k.sheet(lambda u, v: (.05 * np.sin(v * 2) + .02 * f(u) * v, .12 * l + v * l * .86 * np.cos((u - .42) * 1.3), v * l * .80 * np.sin((u - .42) * 1.3)), m * 6, 8, "silk", lambda u, v: lin("#e2ab4c") * (.72 + .42 * f(u))[:, None], out=(-1, 0, 0), small=True)
    k.tube([(0, .05, 0), (0, l * 1.0, 0)], .007, "gold", GOLD, 6, 1); k.box((-.05, 0, -l * .22), (.05, .02, l * .22), "board", WOOD, r=.004, small=True)


def shelf(k, w, y, deep=.24):
    """A board of stone with a hair of gold and light under it. Its back at z 0."""
    k.box((-w, y - .032, -deep), (w, y, 0), "stone", "#f4f2ea", r=.010, small=False); k.box((-w - .008, y - .028, -deep - .008), (w + .008, y - .008, -deep + .004), "gold", GOLD, r=.003, small=True); k.flat((-w + .04, y - .034, -deep * .45), (w - .04, y - .034, -deep * .45), (-w + .04, y - .034, -deep * .33), "glow", lin(WARM, 5.0), out=(0, -1, 0))


def chairs(k, r, turns, seat=.94, cloth=("#d98a66", "#e2c25a"), plate=.62):
    for n, a in enumerate(turns):
        with k.at((np.cos(a) * r, 0, np.sin(a) * r), -a + np.pi, seat): R.chair(k)
        with k.at((np.cos(a) * r * plate * .74, .74, np.sin(a) * r * plate * .74), -a + np.pi * 1.5, .84): H.setting(k, cloth[n % 2])


def hung(k, x, y, z, r, top, dye="#ffdca4"):
    P.lamp_bubble(k, (x, y, z), r, dye); k.tube([(x, y + r, z), (x, top, z)], .005, "gold", GOLD, 4, 1)


# The house in Seyara. ------------------------------------------------------------------------------------------------------------------------------------------
# (Its shell in sums, as `shellOf` in kitLissSeyara.js has it: from a hinge low behind the house up over the door.)
R_, W_, D_, TILT, HINGE, RIBS, A_ = 11.4, .64, 1.8, .40, (1.6, 5.2), 13, 1.28
_c, _s = np.cos(TILT), np.sin(TILT)
_deep = lambda v, a: D_ * np.sin(np.minimum(1, v) * 1.95) * np.maximum(0, np.cos(a / A_ * np.pi / 2)) ** .55
wave = lambda u: np.abs(np.sin(u * np.pi * RIBS)) ** .8


def vault(u, v, ribs=.12, o=.0):
    a = -A_ + 2 * A_ * u; r = R_ * v; q = r * np.cos(a); h = _deep(v, a) + ribs * wave(u) * np.sin(np.minimum(1, v * 1.4) * np.pi / 2) + o; return np.sin(a) * r * W_, HINGE[0] + q * _s + h * _c, HINGE[1] - q * _c + h * _s


def under(x, z):
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); d = 0 * x
    for _ in range(16): q = (HINGE[1] - z + d * _s) / _c; a = np.arctan2(x / W_, np.maximum(.01, q)); d = np.where(np.abs(a) >= A_, 0, _deep(np.hypot(x / W_, q) / R_, a))
    return HINGE[0] + q * _s + d * _c


FRONT, WALL = -2.85, .27
PLAN = [(-3.15, FRONT), (-3.6, -2.2), (-3.6, 1.7), (-2.4, 3.3), (2.4, 3.3), (3.6, 1.7), (3.6, -2.2), (3.15, FRONT)]
SEYARA = dict(door=bowed(.72, 2.5, .55), window=bowed(.60, 1.62, .52, .86), fan=bowed(2.15, 2.35, 2.2, 3.35))


def fisher(k):
    """One room under a shell: the kitchen along the left wall, the table at the window on the right, the bed where the shell comes down; nets, floats and ropes, for they live from the sea."""
    rail, on = 2.40, lambda p, y, q: (p, y, FRONT - q)
    H.boards(k, [(x * 1.02, z * 1.02) for x, z in PLAN], "planks", .010, ("#b99a72", "#a68660", "#c9ab84", "#97784f"), .15, 1.5); k.box((-.74, -.02, FRONT - WALL - .02), (.74, .012, FRONT + .02), "stone", "#f4f2ea", r=.008, small=False)
    # The shell from within: each rib from the hinge out to the wall, gold between them.
    def inside(x, z, o=.10):
        ok = np.ones(np.shape(x), bool)
        for (ax, az), (bx, bz) in zip(PLAN, PLAN[1:] + PLAN[:1]): nx, nz = az - bz, bx - ax; l = np.hypot(nx, nz); ok &= ((x - ax) * nx + (z - az) * nz) / l < o
        return ok
    t = np.linspace(0, 1.05, 500); ends = []; us = np.linspace(0, 1, RIBS * 12 + 1)
    for u in us: x, _, z = vault(np.full(500, u), t, 0); i = np.where(inside(x, z))[0]; ends.append((t[i[0]], t[i[-1]]) if len(i) > 4 else None)
    good = [n for n, e in enumerate(ends) if e]; g0, g1 = good[0], good[-1]; low, high = (np.array([ends[n][q] for n in range(g0, g1 + 1)]) for q in (0, 1)); uu = us[g0:g1 + 1]; m = g1 - g0
    shade = lambda u: .74 + .30 * wave(u); at = lambda u: np.interp(u * m, range(m + 1), uu); span = lambda u, v: np.interp(u * m, range(m + 1), low) * (1 - v) + np.interp(u * m, range(m + 1), high) * v
    k.sheet(lambda u, v: vault(at(u), span(u, v), .20, -.10), m, 26, "calm", lambda u, v: (lin("#f6ecd8") + (lin("#e3b083") - lin("#f6ecd8")) * np.clip(1.1 - 1.5 * span(u, v), 0, 1)[:, None]) * shade(at(u))[:, None], out=(0, -1, 0), small=False)
    for n in range(1, RIBS):
        w = n / RIBS
        if uu[0] < w < uu[-1]: a, b = np.interp(w, uu, low), np.interp(w, uu, high); k.tube([tuple(float(c) for c in vault(np.array(w), np.array(a + (b - a) * s), 0, -.115)) for s in arc(25)], .013, "gold", GOLD, 6, 24, small=True)
    # Its walls: plaster over fluted wood, a ledge with light behind it that runs up the shell.
    for (p, q) in zip(PLAN, PLAN[1:]):
        p, q = np.array(p), np.array(q); d = (q - p) / np.hypot(*(q - p)); n = np.array([d[1], -d[0]]); n = n if n @ (np.array([0, .3]) - p) > 0 else -n; side = p[1] > FRONT + .01 and q[1] > FRONT + .01
        H.panelled(k, p, q, 0, rail, n, max(1, int(round(np.hypot(*(q - p)) / 1.3))) if side else 1, low="calm", lowdye="#4f8f8c", plain=not side); k.sheet(lambda u, v: (lambda x, z: (x, rail + (under(x, z) + .13 - rail) * v, z))(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u), 10, 2, "calm", H.WALL, out=(n[0], 0, n[1]), small=False)
        w_ = lambda o, y: [(p[0] + n[0] * o, y, p[1] + n[1] * o), (q[0] + n[0] * o, y, q[1] + n[1] * o)]; k.tube(w_(.075, rail), .05, "calm", PEARL, 8, 1, small=False); k.tube(w_(.128, rail), .008, "gold", GOLD, 5, 1); k.tube(w_(.045, rail + .055), .012, "glow", lin(WARM, 9.0), 5, 1, small=False)
    # The front: the door, a window on each side of it, and over them a fan as wide as the house, through which one sees the sky under the shell's rim.
    box = lambda a, b, y0, y1: [(a, y0), (b, y0), (b, y1), (a, y1)]; top = lambda x: float(under(x, FRONT)) + .13; S = SEYARA
    pierced(k, on, S["door"], box(-1.45, 1.45, 0, 3.05), (0, 0, 1), H.WALL, WALL); pierced(k, on, S["fan"], [(-3.16, 3.05), (3.16, 3.05), *[(x, top(x)) for x in arc(13, 3.16, -3.16)]], (0, 0, 1), H.WALL, WALL, many=96); barred(k, on, S["fan"], WALL, 13)
    for e in (-1, 1): hole = [(x + e * 2.24, y) for x, y in S["window"]]; pierced(k, on, hole, box(*sorted((e * 1.45, e * 3.16)), 0, 3.05), (0, 0, 1), H.WALL, WALL); barred(k, on, hole, WALL)
    for e in (-1, 1):
        x0, x1 = sorted((e * 1.46, e * 3.14)); P.fluted(k, (x0, FRONT + .010), (x1, FRONT + .010), .11, .82, (0, 1), "calm", "#4f8f8c", .075, .020); k.box((x0, 0, FRONT), (x1, .12, FRONT + .034), "calm", "#4f8f8c", r=.01, small=False); k.box((x0, .80, FRONT), (x1, .835, FRONT + .046), "calm", PEARL, r=.012, small=False)
    for e in (-1, 1):
        with k.at((e * 1.09, 0, FRONT), np.pi): leaf(k, .66, 2.42)
    # Left, cooking: drawers along the wall, open shelves over them.
    with k.at((-3.6 + .13, 0, -.30), -np.pi / 2): O.worktop(k, 1.6)
    with k.at((-3.6, 0, -.30), -np.pi / 2):
        for n, y in enumerate((1.60, 2.02)): shelf(k, 1.45, y, .25); R.wares(k, -1.42, 1.42, y, -.14, 21 + n * 9)
    # Right at the window: the table, laid for three.
    tx, tz = 2.05, -1.10
    with k.at((tx, 0, tz)):
        P.disc(k, .66, .74); chairs(k, 1.02, (.55, 2.45, 4.55))
        with k.at((0, .74, 0)): H.bouquet(k, .20, .075, "#1b6a70", ("#fff0e4", "#ffd0b0", "#f2b48a"), 7, 5, .055)
    hung(k, tx, 1.98, tz, .15, float(under(tx, tz)) - .05)
    # Where the shell comes down: the bed, with a table to each side.
    bx = .55
    with k.at((bx, 0, 3.3 - .10)): O.bed(k)
    for e, dye in ((-1, "#d98a66"), (1, "#1b6a70")):
        with k.at((bx + e * 1.40, 0, 3.3 - .34)): P.disc(k, .24, .52, .04)
        with k.at((bx + e * 1.40, .52, 3.3 - .36)): H.table_lamp(k, .36, dye)
    with k.at((bx + 1.30, .52, 3.3 - .54), .5): H.lying_book(k, "#2f4a6a", s=.55)
    # The corner of nets: floats of glass, a rope, a trap, oars.
    with k.at((-3.0 + .03, 2.22, 2.5 - .025), -np.arctan2(1.6, 1.2)): net(k, 1.55, 1.5)
    with k.at((-2.45, 0, 2.15), .4): P.basket(k, .30, .34)
    with k.at((-2.45, .30, 2.15)): P.heap(k, .24, .02, lambda n: k.ball((0, 0, 0), .072, "glaze", ["#3f9f9a", "#8ed0c8", "#d8b45c"][n % 3], 14, 9), 9, .07, 3, 2)
    with k.at((-1.82, 0, 2.72)): coil(k, .24)
    for n, (x, z) in enumerate(((-3.28, 1.62), (-3.20, 1.80))):
        with k.at((x, 0, z), -1.2, 1, 0, .04 + .03 * n): k.tube([(0, .02, 0), (0, 2.1, 0)], .020, "board", PALEWOOD, 8, 1); k.sheet(lambda u, v: (.085 * np.cos(u * TURN) * np.sin(np.pi * np.clip(.12 + .8 * v, 0, 1)) ** .5, .02 + .62 * v, .014 * np.sin(u * TURN)), 12, 8, "board", "#d8a35c", away=(0, .3, 0), small=True)
    # A deep chair to mend nets in, under a picture of the tide; a cupboard with the boat somebody carved.
    with k.at((2.62, 0, .95), 1.15): H.armchair(k)
    with k.at((3.32, 0, .22)): P.disc(k, .20, .50, .04)
    with k.at((3.32, .50, .22), .5): H.lying_book(k, "#c9824a", s=.7)
    with k.at((3.22, 0, 1.62), 2.6): H.floor_lamp(k, 1.62, .40)
    with k.at((3.6, 0, .55), np.pi / 2): shelf(k, .80, 1.66, .24)
    with k.at((3.6 - .13, 1.66, .55), 0): boat(k, .56)
    with k.at((3.6 - .12, 1.66, 1.12)): P.loaf_shell(k, .085, 3)
    with k.at((3.6 - .12, 1.66, -.02)): shops.vase(k, .22, .07, "#8ed0c8", 1)
    with H.lifted(k): R.rug(k, .10, -.20, 1.28, "shells")
    with k.at((1.15, 0, .55)): P.pouf(k, .28, .36, "#c9714f")
    # Over it all, lamps of blown glass hung as the floats are; and what is green.
    for n, (x, y, z, r) in enumerate(((-.05, 3.02, .10, .17), (.42, 3.42, -.25, .12), (-.48, 3.60, -.10, .13), (.10, 4.02, -.55, .11), (-.30, 2.72, .50, .10))): hung(k, x, y, z, r, float(under(x, z)) - .05)
    O.bush(k, -3.02, -2.28, 1.3, 3); O.bush(k, 3.08, -2.32, 1.15, 5, TEAL); O.bush(k, 3.02, 2.10, 1.3, 9, "#d98a66")
    for e in (-1, 1):
        for a in (-1, 1):
            with k.at((e * 2.24 + a * .74, 0, FRONT + .10), np.pi): P.curtain(k, -.12, .12, .72, 2.68, 0, "#f0e4cf", 3, "silk")


# The house in Velisse. -----------------------------------------------------------------------------------------------------------------------------------------
RL, RU, HL, HU, THICK = 3.6, 2.62, 2.75, 5.05, .30
round_ = lambda r: lambda s, y, q: (np.sin(s / r) * (r + q), y, -np.cos(s / r) * (r + q))
VELISSE = dict(door=bowed(.74, 2.4, .60), window=bowed(.62, 1.60, .58, .86), upper=bowed(.40, 1.12, .40, 3.55), at=(.86, -.86), above=(0, .78, -.78, 1.56, -1.56))


def round_room(k):
    """A round room, open up to the dome: the kitchen follows the wall on the right, the table stands at the window on the left, the bed at the back; green hangs from the ledge, for they are gardeners."""
    on, up = round_(RL), round_(RU); V = VELISSE; ring = lambda many, r: [(np.sin(a) * r, -np.cos(a) * r) for a in arc(many + 1, 0, TURN)[:-1]]
    H.boards(k, ring(40, RL + .04), "tiles", .010, ("#e6dcc6", "#dccfb4", "#efe7d6", "#d3c4a6"), .42, .42); k.box((-.76, -.02, -RL - THICK - .02), (.76, .012, -RL + .12), "stone", "#f4f2ea", r=.008, small=False)
    # Its wall: the door and two windows in pieces of their own, plaster in frames between, fluted wood below.
    box = lambda a, b, y0, y1: [(a, y0), *[(q, y0) for q in arc(7, a, b)[1:-1]], (b, y0), *[(q, y1) for q in arc(9, b, a)]]; half = .43 * RL
    pierced(k, on, V["door"], box(-half, half, 0, HL), (0, 0, 1), H.WALL, THICK)
    for a in V["at"]: s = a * RL; hole = [(x + s, y) for x, y in V["window"]]; pierced(k, on, hole, box(s - half, s + half, 0, HL), (-np.sin(a), 0, np.cos(a)), H.WALL, THICK); barred(k, on, hole, THICK)
    a0, a1 = 1.29, TURN - 1.29; many = 9; cyl = lambda r0, y0, y1, mat, dye, m=96, f=None, q0=a0, q1=a1: k.sheet(lambda u, v: (lambda a, r: (np.sin(a) * r, y0 + (y1 - y0) * v, -np.cos(a) * r))(q0 + (q1 - q0) * u, r0 - (f(u) if f else 0)), m, 2, mat, dye, away=None, out=None, small=False)
    def turned_in():
        s = k.sheets[-1]; o = s["p"] * [1, 0, 1]
        if np.einsum("ij,ij->i", s["n"], o).mean() > 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    cyl(RL, 0, HL, "calm", H.WALL); turned_in()
    for b0, b1 in ((a0, a1), (.86 / RL, a0), (-a0, -.86 / RL)):
        flutes = int((b1 - b0) * RL / .085); cyl(RL - .012, .11, .84, "calm", "#6f9a72", flutes * 6, lambda u: .020 * np.abs(np.sin(u * flutes * np.pi)) ** .7, b0, b1); turned_in()
        for y0, y1, q, mat, c in ((0, .12, .036, "calm", "#6f9a72"), (.83, .86, .048, "calm", PEARL), (.86, .87, .052, "gold", GOLD)): k.sheet(lambda u, v, y0=y0, y1=y1, q=q: (lambda a, r, y: (np.sin(a) * r, y, -np.cos(a) * r))(b0 + (b1 - b0) * u, RL - np.interp(v * 3, range(4), [0, q, q, 0]), np.interp(v * 3, range(4), [y0, y0, y1, y1])), max(12, flutes), 3, mat, c, small=False); turned_in()
    for n in range(many):
        w = (a1 - a0) * RL / many; s0 = a0 * RL + n * w + .09; s1 = s0 + w - .18
        for g, r, q, mat, c in ((0, .020, .006, "calm", PEARL), (.048, .0055, .004, "gold", GOLD)): k.tube([tuple(float(np.ravel(c_)[0]) for c_ in on(np.array([s]), np.array([y]), np.array([-q]))) for s, y in H.round_corners(s0 + g, .97 + g, s1 - g, HL - .14 - g, .10)], r, mat, c, 8 if r > .01 else 5, None, shut=True, small=True)
    # The ledge where the wall draws in, light behind it; the upper wall with its small windows.
    hoop_ = lambda r, y, t, mat, dye, sides=8: k.tube([(np.cos(a) * r, y, np.sin(a) * r) for a in arc(97, 0, TURN)[:-1]], t, mat, dye, sides, 96, shut=True, about=(0, y, 0), small=False)
    prof = [(RL, HL - .01), (RL - .02, HL + .10), (RL - .20, HL + .27), (RL - .55, HL + .36), (RU + .10, HL + .40), (RU, HL + .46)]; k.sheet(lambda u, v: (lambda r, y: (np.cos(u * TURN) * r, y, np.sin(u * TURN) * r))(np.interp(v * 5, range(6), [p[0] for p in prof]), np.interp(v * 5, range(6), [p[1] for p in prof])), 96, 10, "calm", "#f5ecda", out=(0, -1, 0), small=False)
    hoop_(RL - .07, HL - .02, .05, "calm", PEARL); hoop_(RL - .122, HL - .02, .008, "gold", GOLD, 5); hoop_(RL - .045, HL + .035, .012, "glow", lin(WARM, 9.0), 5)
    lip = [(RU + .02, HL + .40), (RU - .16, HL + .42), (RU - .18, HL + .48), (RU - .16, HL + .53), (RU + .02, HL + .53)]; k.sheet(lambda u, v: (lambda r, y: (np.cos(u * TURN) * r, y, np.sin(u * TURN) * r))(np.interp(v * 4, range(5), [p[0] for p in lip]), np.interp(v * 4, range(5), [p[1] for p in lip])), 96, 8, "calm", PEARL, away=(0, HL + .47, 0), small=False); s = k.sheets[-1]; o = s["p"] * [1, 0, 1]; r_ = np.hypot(o[:, 0], o[:, 2]); c_ = np.stack([o[:, 0] / r_ * (RU - .04), np.full(len(r_), HL + .47), o[:, 2] / r_ * (RU - .04)], 1)
    if np.einsum("ij,ij->i", s["n"], s["p"] - c_).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    hoop_(RU - .185, HL + .48, .009, "gold", GOLD, 5); hoop_(RU - .05, HL + .545, .012, "glow", lin(WARM, 8.0), 5)
    y0, y1, h2 = HL + .44, HU, .39 * RU; above = sorted(V["above"])
    for a in above: s = a * RU; hole = [(x + s, y) for x, y in V["upper"]]; pierced(k, up, hole, box(s - h2, s + h2, y0, y1), (-np.sin(a), 0, np.cos(a)), H.WALL, THICK * .7, many=56); barred(k, up, hole, THICK * .7, 3)
    cyl(RU, y0, y1, "calm", H.WALL, 48, None, above[-1] + .39, above[0] - .39 + TURN); turned_in()
    # The dome: its folds wind up as in the shell of a snail, a thread of gold in each.
    ribs, wound, tall = 10, 1.5, 2.45; fold = lambda a, v: np.abs(np.sin((a - wound * v) * ribs / 2)) ** .8; dome = lambda a, v, o=0.0: (lambda e: (lambda q: (np.cos(a) * q, y1 + np.sin(e) * tall + .10 * fold(a, v) * v * (1 - v), np.sin(a) * q))(np.cos(e) ** .86 * RU * (.985 + .075 * fold(a, v)) - o))(v * np.pi / 2)
    k.sheet(lambda u, v: dome(-u * TURN, v), ribs * 14, 30, "calm", lambda u, v: lin("#f3ead6") * (.80 + .24 * fold(-u * TURN, v))[:, None], away=(0, y1, 0), small=False); s = k.sheets[-1]; s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    for n in range(ribs): k.tube([tuple(float(c) for c in dome(np.array(n / ribs * TURN + wound * v), np.array(v), .02)) for v in arc(21, .0, .97)], .012, "gold", GOLD, 6, 20, small=True)
    hoop_(RU - .02, y1 + .0, .045, "calm", PEARL); hoop_(RU - .065, y1, .008, "gold", GOLD, 5)
    # In the middle a great pearl hangs in rings of light, a rug under it.
    top = y1 + tall - .05; k.ball((0, 4.05, 0), .27, "glow", lin("#fff0d8", 5.0), 30, 18, small=False); k.tube([(0, 4.32, 0), (0, top, 0)], .008, "gold", GOLD, 6, 1); k.lathe([[4.29, .12], [4.33, .09], [4.38, .02]], "gold", GOLD, 20); P.hoop(k, (0, 4.05, 0), .52, "#ffdca6", 4.0); P.hoop(k, (0, 3.80, 0), .78, "#ffdca6", 4.0)
    for n in range(3): a = n * TURN / 3 + .4; k.tube([(np.cos(a) * .78, 3.82, np.sin(a) * .78), (np.cos(a) * .52, 4.07, np.sin(a) * .52), (np.cos(a) * .06, 4.36, np.sin(a) * .06)], .004, "gold", GOLD, 4, 8)
    with H.lifted(k): R.rug(k, 0, -.15, 1.45, "floor2")
    # Right: the kitchen, bent as the wall is.
    b0, b1, r0, r1, y = 1.36, 2.36, RL - .06, RL - .66, .92; bent = lambda ra, ya, rb, yb, mat, dye, m=24, f=None, **more: k.sheet(lambda u, v: (lambda a, r: (np.sin(a) * r, ya + (yb - ya) * v, -np.cos(a) * r))(b0 + (b1 - b0) * u, ra + (rb - ra) * v - (f(u) if f else 0)), m, 1, mat, dye, small=False, **more)
    bent(r1, .10, r1, y - .05, "lacquer", O.NIGHT); turned_in(); bent(r1 + .07, 0, r1 + .07, .11, "stone", STONE); turned_in(); bent(r1 - .035, y, r0 + .06, y, "stone", "#f4f2ea", out=(0, 1, 0)); bent(r1 - .035, y - .045, r1 - .035, y, "stone", "#f4f2ea"); turned_in(); bent(r1 - .028, y - .060, r1 - .028, y - .046, "gold", GOLD); turned_in(); bent(r1 - .035, y - .046, r1 + .03, y - .046, "stone", "#f4f2ea", out=(0, -1, 0)); bent(r1 + .08, .098, r1 + .05, .098, "line", lin(LIT, 3.6), out=(0, -1, 0))
    for a, e in ((b0, -1), (b1, 1)): k.flat((np.sin(a) * r1, .10, -np.cos(a) * r1), (np.sin(a) * r0, .10, -np.cos(a) * r0), (np.sin(a) * r1, y, -np.cos(a) * r1), "lacquer", O.NIGHT, out=(e * np.cos(a), 0, e * np.sin(a)), small=False)
    doors = 6
    for n in range(doors):
        c0, c1 = b0 + (b1 - b0) * (n + .04) / doors, b0 + (b1 - b0) * (n + .96) / doors; m = (c0 + c1) / 2; w = np.sin((c1 - c0) / 2) * r1
        with k.at((np.sin(m) * r1, 0, -np.cos(m) * r1), np.pi - m):
            for q0, q1 in ((.15, .48), (.51, .83)): k.box((-w, q0, -.020), (w, q1, .02), "lacquer", "#1a5460", r=.012, small=False); k.tube([(-.10, q1 - .07, -.038), (.10, q1 - .07, -.038)], .009, "gold", GOLD, 7, 1)
    stand = lambda a, r=RL - .36, yy=y, t=0.0, s=1.0: k.at((np.sin(a) * r, yy, -np.cos(a) * r), np.pi - a + t, s)
    for a, r in ((1.55, RL - .24), (1.62, RL - .50), (1.70, RL - .24)):
        with stand(a, r): k.lathe([[.001, .115], [.004, .110], [.004, .10]], "gold", GOLD, 26); k.lathe([[.0035, .098], [.0035, .086]], "glow", lin("#ff9a5a", 2.4), 26)
    with stand(1.62, RL - .50, y + .004): P.bowl(k, .12, .11, "gold", "#b98a4a")
    with stand(2.13): k.lathe([[.003, .22], [.006, .215], [-.10, .17], [-.12, .05], [-.12, 0]], "gold", "#e8c88a", 36); k.tube([(0, 0, .22), (0, .26, .22), (0, .34, .14), (0, .30, .05), (0, .25, .04)], .015, "gold", GOLD, 9, 14)
    with stand(1.88, RL - .36, y, .3): P.basket(k, .19, .10); P.heap(k, .15, .10, lambda n: P.fruit_round(k, .048, "#e0a13e", "#e86a4a") if n % 2 else P.fruit_urchin(k, .046), 10, .05)
    for n, a in enumerate((1.42, 2.30, 2.26)):
        with stand(a, RL - .17): P.bottle(k, .28 - .04 * n, .042, ["#1d6a5c", "#c9a83a", "#b5533a"][n], n)
    for n, h in enumerate((1.52, 1.92)):
        bent(RL - .24, h, RL, h, "stone", "#f4f2ea", out=(0, 1, 0)); bent(RL - .24, h - .032, RL, h - .032, "stone", "#f4f2ea", out=(0, -1, 0)); bent(RL - .244, h - .034, RL - .244, h, "gold", GOLD); turned_in(); bent(RL - .14, h - .034, RL - .11, h - .034, "glow", lin(WARM, 5.0), out=(0, -1, 0))
        for i in range(6):
            a = b0 + (b1 - b0) * (i + .5) / 6
            with k.at((np.sin(a) * RL, 0, -np.cos(a) * RL), np.pi - a): R.wares(k, -.27, .27, h, -.13, 31 + n * 7 + i)
    # Left at the window: the table, laid for three.
    a, r = -.98, 2.05; tx, tz = np.sin(a) * r, -np.cos(a) * r
    with k.at((tx, 0, tz)):
        P.disc(k, .66, .74); chairs(k, 1.0, (.35, 2.35, 4.6), cloth=("#9fbf7a", "#e2c25a"))
        with k.at((0, .74, 0)): H.bouquet(k, .22, .08, "#d98a66", seed=3)
    # At the back the bed, a table to each side of it.
    a = 3.62
    with stand(a, RL - .30, 0): O.bed(k)
    for e, dye in ((-1, "#d98a66"), (1, "#1b6a70")):
        with stand(a, RL - .50, 0), k.at((e * 1.36, 0, -.20)): P.disc(k, .23, .52, .04)
        with stand(a, RL - .50, .52), k.at((e * 1.36, 0, -.20)): H.table_lamp(k, .36, dye)
    # Right of the door a deep chair to look out of the window from; between kitchen and bed what they brought in from the fields.
    with stand(.86, 2.45, 0, np.pi * .86): H.armchair(k, "#e4d3b0", "#6f9a72")
    with stand(1.18, 3.02, 0): P.disc(k, .20, .50, .04)
    with stand(1.18, 3.02, .50, .5): H.lying_book(k, "#5b7f4a", s=.7)
    with stand(.50, 3.12, 0, .9): H.floor_lamp(k, 1.62, .36)
    for n, (a, r, s) in enumerate(((2.62, 3.05, .30), (2.78, 2.62, .25), (2.86, 3.18, .22))):
        with stand(a, r, 0, n): P.basket(k, s, s * .85, "weave"); P.heap(k, s * .80, s * .72, [lambda i: P.fruit_round(k, .060, "#d9d27a", "#e0813e"), lambda i: P.fruit_urchin(k, .062, ["#c9452e", "#d96a34"][i % 2]), lambda i: P.fruit_round(k, .055, "#7a2f45", "#d96a5a")][n], 16, .06, n, 2)
    with stand(2.72, RL - .02, 0): k.tube([(-.52, 2.05, -.10), (.52, 2.05, -.10)], .012, "gold", GOLD, 7, 1); [k.tube([(x, 2.05, -.10), (x, 2.05, 0)], .009, "gold", GOLD, 5, 1) for x in (-.50, .50)]
    for n in range(5):
        with stand(2.72, RL - .02, 0), k.at((-.42 + n * .21, 2.04, -.10), n): P.leafy(k, (0, 0, 0), 5, .40, n + 3, wide=.07) if n % 2 else P.bunch(k, .28, .015, ["#c9a83a", "#a83a46", "#6f9a72"][n % 3], "#f4ecc0", n, 34)
    # What is green: over the ledge all round, by the door, on the sills.
    for n in range(13):
        a = .30 + n * TURN / 13; at = (np.sin(a) * (RU - .10), HL + .52, -np.cos(a) * (RU - .10)); (O.bougain if n % 4 == 2 else O.vine)(k, at, .55 + .5 * luck(n, 4), n + 2, **({} if n % 4 == 2 else dict(many=4, spread=.26)))
    for a, h, n, pot in ((.46, 1.35, 3, PEARL), (-.46, 1.25, 5, TEAL), (-1.62, 1.55, 9, "#d98a66"), (-1.95, 1.0, 11, PEARL)): O.bush(k, np.sin(a) * 3.22, -np.cos(a) * 3.22, h, n, pot)
    for e in V["at"]:
        for q in (-.36, .36): b = e + q / RL; k_ = k.at((np.sin(b) * (RL - .02), .87, -np.cos(b) * (RL - .02)), n); k_.__enter__(); k.lathe([[0, .05], [.09, .07], [.10, .062], [.085, 0]], "glaze", "#d98a66" if q > 0 else "#efe4cc", 16); P.leafy(k, (0, .08, 0), 7, .20, int(q * 9 + e * 5), None, False, .06); k_.__exit__()


def softly(make):
    """The picture of light has only so much room: more of it for what one stands close to, less for what is high up."""
    def own(k):
        make(k)
        for s in k.sheets:
            s["dense"] = .55 if s["p"][:, 1].mean() > 3.6 else 1.0
            if s["mat"] == "shell": s["mat"] = "calm"
    return own


lamp = O.lamp
COTTAGES = dict(
    seyara=dict(make=softly(fisher), sheet=2048, box=dict(lo=[-3.6, 0, FRONT], hi=[3.6, 4.6, 3.3], mid=[0, 1.7, .2], near=[52, 58], dim=.74, pale=O.PALE, airy=7), lamps=[
        lamp(2.05, 1.70, -1.10, 22, size=.12), lamp(-.05, 2.70, .10, 34, size=.2), lamp(.1, 3.9, -.9, 30, size=.4), lamp(2.9, 1.42, 1.35, 9, "#ffd9a0", .1), lamp(-.85, .98, 2.94, 5, "#ffd9a0", .08), lamp(1.95, .98, 2.94, 5, "#ffd9a0", .08), lamp(-1.9, 2.1, 1.7, 12, size=.2)]),
    velisse=dict(make=softly(round_room), sheet=2048, box=dict(lo=[-3.3, 0, -3.3], hi=[3.3, 5.2, 3.3], mid=[0, 1.7, 0], near=[52, 58], dim=.66, pale=O.PALE, airy=7), lamps=[
        lamp(0, 3.55, 0, 60, size=.3), lamp(0, 4.7, 0, 34, size=.3), lamp(-1.70, 1.75, -1.14, 14, size=.12), lamp(2.2, 1.75, .3, 14, size=.2), lamp(1.55, 1.42, -2.35, 8, "#ffd9a0", .1), lamp(-1.6, 1.9, 1.7, 12, size=.2)]))
