# Open Historia — made worlds: a small human colony one can walk through, inside and out, for the trial of building on foot (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Not part of the game. The street of nave.py stands at 0, 0 as there; round it lie its outer walls, the lock at its near end, the open ground to its right where he may build, the landing place and what stands further off.
# SCENE=town: all that never moves, and the doors (zones 3 to 6). SCENE=house: the glasshouse that is built, and the machine that prints it (zones 3 to 9), alone on the sand. bake.py gives both their light.
import json
import nave
from nave import *
from clay import *
import edge
SUN = (14., 9.); nave.SUN = edge.SUN = SUN; OPEN, LONG, WATER = nave.OPEN, nave.LONG, -60.; LAMPS, STOPS = nave.LAMPS, nave.STOPS
OUT, NEAR, FAR, LOCK = 9.0, -12.3, 48., -16.6     # the outer walls; where they begin and end; how far out the lock comes
FIELD = (15., 45., -22., 36.)                      # the free ground: from, to (across), from, to (ahead)
PAD = (8., -38.)                                   # the landing place
HOUSE = (9., 14., 4.6)                             # the glasshouse: wide, long, high
SOLID, PARK = [], (39.5, 30.)                      # what stops him: x, z, r, y, high; where the machine stands when there is nothing to do


def ripples(x, y):
    """Fine ones, a metre from one to the next; only where the sand is made fine enough for them."""
    return np.sin((x * .35 + y) * 6.3 + 1.2 * np.sin(x * .8) + .8 * np.sin(y * .37)) * smooth(0., 8., np.minimum(np.minimum(x + 14., 48. - x), np.minimum(y + 48., 40. - y)))


def level(x, y):
    """Sand with ripples, its foot at the walls and at the landing place level. trial/ground.js has the same sum."""
    f = .07 * np.sin(x * .23 + 1.1) * np.sin(y * .19) + .05 * np.sin(x * .11 - y * .07); r = .010 * ripples(x, y); wall = np.maximum(np.maximum(np.abs(x) - 9.6, -16.9 - y), y - 49.); pad = np.hypot(x - PAD[0], y - PAD[1]) - 8.4; k = smooth(0., 5., np.minimum(wall, pad)); return -.012 + (f + r + .05) * k


def sand(n, sheets, holes=()):
    g = n.r
    for z, x0, x1, y0, y1, s in sheets:
        n.zone = z; x, y = np.meshgrid(np.linspace(x0, x1, int(round((x1 - x0) / s)) + 1), np.linspace(y0, y1, int(round((y1 - y0) / s)) + 1), indexing="ij"); e = .02; h = level(x, y); nn = unit(np.stack([-(level(x + e, y) - h) / e, -(level(x, y + e) - h) / e, np.ones_like(x)], -1)); i = np.arange(x.size).reshape(x.shape); cx, cy = (x[:-1, :-1] + x[1:, 1:]) / 2, (y[:-1, :-1] + y[1:, 1:]) / 2; keep = np.ones(cx.shape, bool)
        for a0, a1, b0, b1 in holes: keep &= ~((cx > a0) & (cx < a1) & (cy > b0) & (cy < b1))
        a, b, d, q = i[:-1, :-1][keep], i[1:, :-1][keep], i[:-1, 1:][keep], i[1:, 1:][keep]; walked = 0
        for px, py, wide in ((0., -20., 3.), (4., -28., 3.5), (15., -16., 4.5), (24., 2., 7.)): walked = np.maximum(walked, np.exp(-((x - px) ** 2 + (y - py) ** 2) / wide ** 2))
        c = edge.SAND[None, None] * ((.80 + .22 * np.sin(x * .31 + 1.7 * np.sin(y * .17)) * np.sin(y * .23 + 1.1 * np.sin(x * .13)) + .10 * ripples(x, y)) * (1 - .16 * walked))[..., None] * (1 + .10 * g.normal(0, 1, x.shape))[..., None]
        far_ = .22 + .78 * smooth(150., 6., np.minimum(np.minimum(x + 200., 200. - x), np.minimum(y + 200., 230. - y)) + 14. * np.sin(x * .05) * np.sin(y * .043)); c = c * mix(np.ones(3), np.array([1.9, 2.1, 1.75]), far_[..., None])   # (Further out it takes on the colour of the land it lies on.)
        n.add(np.stack([x, y, h], -1).reshape(-1, 3), nn.reshape(-1, 3), np.concatenate([np.stack([a, b, q], 1), np.stack([a, q, d], 1)]), c.reshape(-1, 3), CLAY, .95)


edge.hump = level   # (Its stones lie on this sand.)
def stop(x, y, r, high=3., foot=0.): SOLID.append([round(float(x), 2), round(float(-y), 2), round(float(r), 2), round(float(foot), 2), round(float(high), 2)])
def row(a, b, r=.45, every=.55, high=6., foot=0.):
    a, b = np.array(a, float), np.array(b, float); m = max(1, int(np.ceil(np.linalg.norm(b - a) / every)))
    for k in np.linspace(0, 1, m + 1): stop(*(a + (b - a) * k), r, high, foot)


def cross(n, y, ahead):
    """The next shapes stand in a wall across the street: what `printed` calls along runs to the left then. ahead: seen from inside."""
    return n.push((0, y, 0), np.pi / 2)


def lander(n, at):
    """His own small ship: a round hull on four legs, a stair let down."""
    x, y = at; n.push((x, y, 0)); hull = lin("#d9d4c8"); n.lathe([(2.0, 0), (2.0, 1.7), (2.25, 2.35), (3.0, 2.75), (4.2, 2.7), (5.4, 2.2), (6.5, 1.35), (7.1, .6), (7.25, 0)], 64, hull, CLAY, rough=.35, evened=44); n.lathe([(2.86, 2.76), (2.9, 2.81), (3.16, 2.82), (3.2, 2.77)], 64, OCHRE, CLAY, rough=.4)
    for k in range(9): a = k * TAU / 9 + .2; q = np.array([np.cos(a), np.sin(a)]); n.lathe([(0, .30), (.05, .33), (.09, .26)], 20, IRON, STEEL, (0, 0, -9)); n.push((q[0] * 2.47, q[1] * 2.47, 4.75), a, 1.); n.sheet(lambda u, v: (.05 + .03 * v + 0 * u, np.cos(u * TAU) * .30 * v, np.sin(u * TAU) * .30 * v), 22, 3, CREAM, GLOW, False, glow=WARM * 2.2); w = np.linspace(0, TAU, 25)[:-1]; n.tube(np.stack([np.full(24, .05), np.cos(w) * .33, np.sin(w) * .33], -1), .05, 7, IRON, STEEL, .35, shut=True); n.pop()
    for k in range(4):
        a = k * TAU / 4 + .6; c, s = np.cos(a), np.sin(a); n.tube([[c * 1.9, s * 1.9, 2.5], [c * 3.3, s * 3.3, .35]], .13, 10, IRON, STEEL, .35); n.tube([[c * 1.5, s * 1.5, 2.0], [c * 3.25, s * 3.25, .5]], .07, 8, IRON, STEEL, .35); n.lathe([(0, .5), (.08, .52), (.18, .34), (.34, .14), (.36, 0)], 22, IRON, STEEL, (c * 3.35, s * 3.35, .02), .4); stop(x + c * 3.3, y + s * 3.3, .5, 2.)
    n.lathe([(1.25, .75), (1.5, .72), (2.02, .46)], 30, INK, STEEL, rough=.4)
    a = 1.35; c, s = np.cos(a), np.sin(a)   # (The stair, on the side that looks to the colony.)
    for k in range(9): h = 2.35 - k * .27; o = 2.35 + k * .27; n.push((c * o, s * o, h), a); n.box((0, 0, 0), (.30, .95, .05), .015, IRON, STEEL, 1, .4); n.pop()
    for d in (-.5, .5): n.tube([[c * 2.3 - s * d, s * 2.3 + c * d, 2.45], [c * 4.7 - s * d, s * 4.7 + c * d, .06]], .045, 7, IRON, STEEL, .4); n.tube([[c * 2.3 - s * d, s * 2.3 + c * d, 3.4], [c * 4.6 - s * d, s * 4.6 + c * d, 1.05]], .028, 7, OCHRE, CLAY, .4); [n.tube([[c * o - s * d, s * o + c * d, 4.72 - o + .02], [c * o - s * d, s * o + c * d, 5.68 - o]], .02, 6, OCHRE, CLAY, .4) for o in (2.6, 3.6, 4.5)]
    n.push((c * 2.62, s * 2.62, 0), a); n.box((0, 0, 3.55), (.24, 1.15, 2.2), .11, INK, CLAY, 4, .5); n.box((.10, 0, 3.55), (.10, .8, 1.8), .05, CREAM, GLOW, 3, glow=WARM * 1.8); n.pop(); lamp((x + c * 3.4, y + s * 3.4, 4.4), 60., .2); stop(x, y, 2.3, 7.); row((x + c * 2.4, y + s * 2.4), (x + c * 4.5, y + s * 4.5), .5); n.pop()


def shell(n):
    """What the street looks like from outside: red walls with small warm windows, and its two ends."""
    for side in (-1, 1):
        for a in np.arange(NEAR, FAR - 1, 15.1):
            b = min(a + 15.1, FAR + .3); n.zone = 1; holes = [(m, z, 1.1, 1.0) for z in (1.3, 5.4) for m in np.arange(-9., FAR, 6.) if a + .8 < m < b - .8]; printed(n, -side, -OUT, a, b, -.3, TOP + .35, holes, .5, 70 + 9 * (side > 0), .2, 4)
            for h in holes:
                surround(n, -side, -OUT, *h, .17, .09, .45); m, f, w, t = h; n.sheet(lambda u, v: (side * (OUT - .40) + 0 * u, m + (u - .5) * w, f + v * (t + w / 2)), 6, 8, lin("#ffdcae"), GLOW, False, glow=lambda u, v: tuple(c * (.26 + .62 * np.exp(-((u - .5) ** 2 + (v - .6) ** 2) * 6)) for c in WARM)); face(n, way=(side, 0, 0)); q, z, o = arched(w, t, 14); d = side * (OUT - .34); n.tube(np.stack([np.full(len(q), d), m + q * .96, f + z * .98], -1), .04, 6, BLUE, CLAY, .4); n.tube([[d, m, f], [d, m, f + t + w * .46]], .028, 6, BLUE, CLAY, .4); n.tube([[d, m - w / 2, f + t], [d, m + w / 2, f + t]], .028, 6, BLUE, CLAY, .4)
        cap(n, side * (BACK * 1.10 - .35), side * (OUT + .15), NEAR, FAR + .3, TOP + .36, LIME * .9, CLAY, side < 0, 3, 90); row((side * (OUT + .1), NEAR), (side * (OUT + .1), FAR), .6, .7, 9.)
        for y in (NEAR, FAR + .2): n.lathe([(z, .85 + .03 * float(bead(np.array(z)))) for z in np.linspace(-.3, TOP + .5, 330)] + [(TOP + .62, .72), (TOP + .70, 0)], 30, RED * .92, CLAY, (side * OUT, y, 0), .85); stop(side * OUT, y, .95, 9.)
        n.sheet(lambda u, v: (side * mix(BACK, OUT, u), FAR + .1 + 0 * u, TOP * v), 4, 60, lambda u, v: tuple(c * (.45 + .55 * bead(v * TOP)) for c in RED), CLAY, False, .85); face(n, way=(0, 1, 0))
    row((-OUT, FAR), (OUT, FAR), .6)
    # The near end, seen from both sides, with the way out.
    hole = [(0., 0., 2.0, 1.55)]
    for y, s in ((NEAR, 1), (NEAR + .5, -1)):
        n.zone = 0; eyes = [(m, z, 1.1, 1.0) for z in (1.3, 5.2) for m in (-6.3, -4.1, 4.1, 6.3)] + [(-1.7, 5.2, 1.1, 1.0), (0., 5.2, 1.1, 1.4), (1.7, 5.2, 1.1, 1.0)] if s > 0 else []; cross(n, y, s < 0); up = [] if s > 0 else [(m, 5.2, 1.1, 1.1) for m in (-5.6, -2.8, 0., 2.8, 5.6)]; printed(n, s, 0., -9., 9., -.3 if s > 0 else 0, TOP + .3, [(0., 0., 2.2, 1.6)] + eyes + up, .0, 90, .16, 5)
        if s < 0: surround(n, s, 0., *hole[0], .26, .09, .03)
        for h in up: nave.window(n, s, 0., *h)
        for h in eyes: surround(n, s, 0., *h, .17, .09, .3); m, f, w, t = h; n.sheet(lambda u, v: (.24 + 0 * u, m + (u - .5) * w, f + v * (t + w / 2)), 6, 8, lin("#ffdcae"), GLOW, False, glow=lambda u, v: tuple(c * (.26 + .62 * np.exp(-((u - .5) ** 2 + (v - .6) ** 2) * 6)) for c in WARM)); face(n, way=(-1, 0, 0)); q, z, o = arched(w, t, 14); n.tube(np.stack([np.full(len(q), .2), m + q * .96, f + z * .98], -1), .04, 6, BLUE, CLAY, .4); n.tube([[.2, m, f], [.2, m, f + t + w * .46]], .028, 6, BLUE, CLAY, .4); n.tube([[.2, m - w / 2, f + t], [.2, m + w / 2, f + t]], .028, 6, BLUE, CLAY, .4)
        n.pop()
    f = lambda x: RISE * np.maximum(0, 1 - (x / (BACK * 1.10)) ** 2) ** .46
    n.sheet(lambda u, v: (mix(-1, 1, u) * BACK * 1.10, NEAR + .25 + 0 * u, TOP + v * f(mix(-1, 1, u) * BACK * 1.10)), 40, 2, "#e8f4f4", GLASS); [n.tube([[x, NEAR + .25, TOP], [x, NEAR + .25, TOP + float(f(np.array(x)))]], .08, 6, FRAME, CLAY, .4) for x in np.linspace(-6.4, 6.4, 7)]; cap(n, -OUT, OUT, NEAR - .05, NEAR + .55, TOP + .31, LIME * .9, CLAY, False, 40, 3)
    for s in (-1, 1): row((s * 1.45, NEAR + .25), (s * 9., NEAR + .25), .45)


def lock(n):
    """Two doors and a short round way between them."""
    n.zone = 0; w, h = 2.1, 1.5; a, b = LOCK, NEAR; cap(n, -w, w, a - .4, b + .6, .014, lin("#8d8a84"), CLAY, False, 16, 24, .5)
    for q in np.arange(a, b, .42): n.tube([[-1.2, q, .02], [1.2, q, .02]], .016, 5, IRON, STEEL, .5)
    red = lambda u, v: tuple(c * (.45 + .55 * bead(u * 9.2)) for c in RED); line = lambda u, k: (np.interp(u * (2 * h + np.pi * w), [0, h, h + np.pi * w, 2 * h + np.pi * w], [0, 1, 2, 3]))
    def tun(k): return lambda u, v: (np.where(line(u, 0) < 1, -w * k, np.where(line(u, 0) > 2, w * k, -w * k * np.cos(np.clip(line(u, 0) - 1, 0, 1) * np.pi))), mix(a, b, v), np.where(line(u, 0) < 1, h * line(u, 0), np.where(line(u, 0) > 2, h * (3 - line(u, 0)), h + w * k * np.sin(np.clip(line(u, 0) - 1, 0, 1) * np.pi))))
    n.sheet(tun(1.10), 420, 16, red, CLAY, False, .85); nave.outward(n, (0, (a + b) / 2, 1.2)); n.sheet(tun(1.), 60, 24, LIME, CLAY, False, .7); face(n, (0, (a + b) / 2, 1.2))
    for y, way in ((a - .02, -1), (b - .3, -1)):   # (The outer door's wall; inside it is the wall of the street itself.)
        q0, z0, _ = arched(2 * w * 1.10, h, 30, 1.); q1, z1, _ = arched(2.0, 1.55, 30); n.sheet(lambda u, v: (mix(np.interp(u, np.linspace(0, 1, len(q0)), q0), np.interp(u, np.linspace(0, 1, len(q1)), q1), v), y + 0 * u, mix(np.interp(u, np.linspace(0, 1, len(z0)), z0), np.interp(u, np.linspace(0, 1, len(z1)), z1), v)), 60, 8, LIME, CLAY, False, .7); face(n, way=(0, way, 0)); n.tube(np.stack([q1, np.full(len(q1), y - .02), z1], -1), .07, 8, BLUE, CLAY, .4)
    n.sheet(lambda u, v: (mix(np.interp(u, np.linspace(0, 1, len(q0)), q0), np.interp(u, np.linspace(0, 1, len(q1)), q1), v), a + .3 + 0 * u, mix(np.interp(u, np.linspace(0, 1, len(z0)), z0), np.interp(u, np.linspace(0, 1, len(z1)), z1), v)), 60, 8, LIME, CLAY, False, .7); face(n, way=(0, 1, 0))
    n.ball((0, a - .32, 3.05), .15, CREAM, GLOW, 9, glow=WARM * 14); n.tube([[0, a, 3.2], [0, a - .32, 3.22]], .03, 6, IRON, STEEL); lamp((0, a - .6, 2.9), 90., .15); n.ball((0, (a + b) / 2, h + w - .16), .2, CREAM, GLOW, 9, glow=WARM * 9, k=(1, 1, .5)); lamp((0, (a + b) / 2, 2.9), 55., .2)
    for y0, y1, w_, dye in ((b - .32, b + .17, 1.94, LIME), (b + .33, b + .52, 1.94, LIME), (b + .15, b + .35, 2.10, INK), (a - .03, a + .07, 1.96, LIME), (a + .21, a + .32, 1.96, LIME), (a + .05, a + .23, 2.10, INK)): q, z, _ = arched(w_, 1.55, 30); n.sheet(lambda u, v: (np.interp(u, np.linspace(0, 1, len(q)), q), mix(y0, y1, v), np.interp(u, np.linspace(0, 1, len(z)), z)), 60, 5, dye, CLAY, False, .7); face(n, (0, (y0 + y1) / 2, 1.2))   # (The sides of both openings, and the dark slit out of which the wings come.)
    for y, way in ((b + .165, 1), (b + .335, -1), (a + .065, 1), (a + .215, -1)): q0, z0, _ = arched(1.92, 1.55, 30); q1, z1, _ = arched(2.16, 1.55, 30); n.sheet(lambda u, v: (mix(np.interp(u, np.linspace(0, 1, len(q0)), q0), np.interp(u, np.linspace(0, 1, len(q1)), q1), v), y + 0 * u, mix(np.interp(u, np.linspace(0, 1, len(z0)), z0), np.interp(u, np.linspace(0, 1, len(z1)), z1), v)), 60, 2, INK, CLAY, False, .7); face(n, way=(0, way, 0))
    # Suits on their pegs, for whoever goes out.
    for s in (-1, 1): row((s * (w - .1), a), (s * (w - .1), b), .45, .5, 4.); row((s * 1.42, a), (s * 2.3, a), .42, .3, 4.)
    # The doors: two wings each, which draw aside into the wall.
    for k, y in enumerate((a + .14, NEAR + .25)):
        for s in (-1, 1):
            n.zone = 3 + 2 * k + (s > 0); g = lambda u, v: (s * u * 1.02, 0 * u, v * (1.55 + 1.0 * np.sqrt(np.maximum(0, 1 - (u * 1.02 / 1.06) ** 2)) * .95))
            for f in (-1, 1): n.sheet(lambda u, v: (g(u, v)[0], y + f * (.06 - .03 * smooth(.42, .5, np.maximum(np.abs(u - .5), np.abs(v - .5) * .9))), g(u, v)[2]), 24, 40, BLUE, CLAY, False, .42); face(n, way=(0, f, 0))
            n.sheet(lambda u, v: (0 * u + s * .004, y + (u - .5) * .12, v * 2.54), 3, 12, INK, CLAY, False, .6); face(n, way=(-s, 0, 0)); [n.box((s * .5, y + f * .075, 1.62), (.46, .03, .5), .012, CREAM, GLOW, 2, glow=WARM * .55) for f in (-1, 1)]; [n.box((s * .5, y + f * .095, 1.62), a, .006, BLUE, CLAY, 1, .4) for f in (-1, 1) for a in ((.03, .02, .5), (.46, .02, .03))]; [n.box((s * .5, y + f * .07, .62), (.7, .03, .06), .012, OCHRE, CLAY, 2, .4) for f in (-1, 1)]


def pad(n):
    x, y = PAD; n.zone = 0; n.sheet(lambda u, v: (x + np.cos(u * TAU) * 8.2 * v, y + np.sin(u * TAU) * 8.2 * v, .035 - .06 * smooth(.985, 1, v)), 90, 26, lambda u, v: tuple(np.where(np.abs(v - .80) < .03, a, b * (.9 + .1 * np.sin(u * 40) * np.sin(v * 31))) for a, b in zip(CREAM * .8, lin("#7d6a5e"))), CLAY, False, .8, shut=True); face(n, way=(0, 0, 1))
    for a in np.linspace(0, TAU, 13)[:-1]: n.lathe([(0, .16), (.1, .16), (.16, .11)], 14, IRON, STEEL, (x + np.cos(a) * 7.75, y + np.sin(a) * 7.75, .03), .4); n.ball((x + np.cos(a) * 7.75, y + np.sin(a) * 7.75, .19), .10, CREAM, GLOW, 7, glow=WARM * 8)
    lander(n, PAD)
    # Lamps along the way from there to the door and to the free ground.
    for px, py in ((3.2, -28.), (-3.0, -22.5), (3.4, -19.), (13., -26.), (15.6, -14.), (12.4, -3.), (12.4, 14.), (12.4, 31.)):
        z = float(level(np.array(px), np.array(py))); n.tube([[px, py, z - .1], [px, py, z + 2.3]], .045, 8, BAMBOO, CLAY, .5); n.tube([[px, py, z + 2.3], [px - .35, py, z + 2.42]], .03, 7, BAMBOO, CLAY, .5); lantern(n, (px - .35, py, z + 2.02), .22); lamp((px - .35, py, z + 1.95), 34., .2); stop(px, py, .12, 2.4)


def field(n):
    """The free ground: canes with small flags at its edge, a cord between them."""
    x0, x1, y0, y1 = FIELD; line = [(x0, y) for y in np.arange(y0, y1 + .1, 9.67)] + [(x, y1) for x in np.arange(x0 + 10, x1 + .1, 10.)] + [(x1, y) for y in np.arange(y1 - 9.67, y0 - .1, -9.67)] + [(x, y0) for x in np.arange(x1 - 10, x0 + 1, -10.)]
    for k, (x, y) in enumerate(line):
        n.zone = 1; z = float(level(np.array(x), np.array(y))); n.tube([[x, y, z - .05], [x, y, z + 1.05]], .028, 7, BAMBOO, CLAY, .5); n.sheet(lambda u, v: (x + .42 * u, y + .05 * np.sin(u * 7), z + 1.02 - .28 * v - .05 * u), 10, 5, OCHRE, CLAY, False, .8, sway=lambda u, v: u * .5); face(n, way=(0, -1, 0)); b = line[(k + 1) % len(line)]; q = np.linspace(0, 1, 15); zb = float(level(np.array(b[0]), np.array(b[1])))
        if not (abs(x - x0) < .1 and abs(b[0] - x0) < .1): n.tube(np.stack([mix(x, b[0], q), mix(y, b[1], q), mix(z, zb, q) + .62 - .5 * q * (1 - q)], -1), .008, 4, CREAM, CLAY)


def far(n):
    """What stands further off: glasshouses of others, the ship that brought them, round houses of the first years."""
    n.zone = 2; glasshouse(n, (62., 58.), 34., 12., 6.5, -.25); glasshouse(n, (80., 74.), 34., 12., 6.5, -.25); rocket(n, (34., 150., 0), 36.); rocket(n, (84., 176., 0), 30.)
    for cx, cy, r in ((34., 150., 20), (84., 176., 18)): [n.ball((cx + np.cos(a) * r, cy + np.sin(a) * r, .5), .4, CREAM, GLOW, 6, glow=WARM * 14) for a in np.linspace(0, TAU, 13)[:-1]]
    for x, y, r in ((-24., 66., 6.), (-36., 52., 5.), (-22., 92., 6.5), (2., 84., 5.5), (-46., 8., 6.), (-40., -16., 5.)):
        n.sheet(lambda u, v: (x + np.cos(u * TAU) * r * np.cos(v * np.pi / 2) ** .8, y + np.sin(u * TAU) * r * np.cos(v * np.pi / 2) ** .8, r * .85 * np.sin(v * np.pi / 2) - .1), 48, 90, lambda u, v: tuple(c * (.45 + .55 * bead(v * 6., .4)) for c in RED), CLAY, False, .85, shut=True); outward(n, (x, y, 0)); stop(x, y, r, 6.); q = unit(np.array([12. - x, -20. - y])); n.ball((x + q[0] * r * .95, y + q[1] * r * .95, 1.3), .55, CREAM, GLOW, 8, glow=WARM * 4)


def town():
    n = nave.street(alone=False); g = n.r; SOLID.clear(); END = LONG - 2; bays = np.arange(-12., END - 1, BAY)
    for part in (shell, lock, pad, field, far): part(n)
    n.zone = 0; sand(n, ((0, -14., 48., -48., 40., .17), (1, -14., 48., 40., 60., .3), (1, 48., 80., -48., 60., .5), (1, -52., -14., -48., 60., .5), (2, -200., 200., 60., 230., 3.), (2, -200., -52., -140., 60., 3.), (2, 80., 200., -140., 60., 3.), (2, -52., 80., -140., -48., 2.)), ((-8.9, 8.9, NEAR - .1, FAR + .1), (-2.2, 2.2, LOCK - .1, NEAR)))
    # Stones; none where he may build.
    for q in range(1500):
        x, y = g.uniform(-50, 76), g.uniform(-60, 66); s = .02 + .30 * g.uniform() ** 6 + .02 * (abs(x) > 40)
        if abs(x) < 11 and -20 < y < 51 or np.hypot(x - PAD[0], y - PAD[1]) < 9.5 or abs(x - 1) < 3 and y < -12 and y > -36: continue
        if FIELD[0] - 1 < x < FIELD[1] + 1 and FIELD[2] - 1 < y < FIELD[3] + 1: s = min(s, .07)
        n.zone = 0 if s > .06 or -48 < y < 40 and 10 < x < 30 else 1; edge.rock(n, x, y, s)
        if s > .2: stop(x, y, s * 1.05, s * .8)
    for x, y, s in ((-7., -22., .9), (-8.4, -21., .5), (18.5, -31., 1.1), (20.2, -30.4, .6), (17., -32.6, .4), (-13., -5., 1.2), (50., -12., 1.6), (52.5, -10., .9), (49., 44., 1.4), (-15., 30., 1.), (-6., -40., .7)): n.zone = 0; edge.rock(n, x, y, s); stop(x, y, s * 1.1, s * .8)
    # Crates by the door, for what is to be planted.
    for k, (x, y, z, t) in enumerate(((3.3, -14.2, 0, .1), (4.05, -14.1, 0, -.1), (3.6, -14.15, .31, .05), (4.9, -14.4, 0, .4))): crate(n, (x, y, z), (.7, .5, .3), t, ("leaf", "#6fa03c", "#8dbb4a") if k in (2, 3) else None); stop(x, y, .45, .5)
    # Inside: what stops him in the street.
    for side in (-1, 1):
        for k, y in enumerate(bays):
            m, w = y + BAY / 2, 3.7 if k % 3 != 2 else 3.0; row((side * (X + .05), y - (BAY - w) / 2 - .05), (side * (X + .05), y + (BAY - w) / 2 + .05), .36, .4); row((side * (X + .80), m - w / 2 - .2), (side * (X + .80), m + w / 2 + .2), .4, .4)
    row((-X, END - .1), (X, END - .1), .5); row((-X, NEAR + .3), (-1.45, NEAR + .3), .45); row((X, NEAR + .3), (1.45, NEAR + .3), .45)
    for x, y, l in ((-2.6, 13.4, 4.8), (2.55, 20.6, 4.8), (-2.9, 29.5, 4.8), (2.9, 37.5, 4.8)): row((x, y - l / 2 + .6), (x, y + l / 2 - .6), .66, .5, .9)
    for x, y in ((3.55, 7.6), (3.25, 10.3), (3.6, 13.), (-3.4, 25.4), (3.3, 43.6)): stop(x, y, .72, .9)
    row((-X + .9, .9), (-X + .9, 4.), .85, .5, 1.); stop(-X + 2.05, .1, .42, .7); row((-X + 2.05, 4.9), (-X + 2.05, 6.), .26, .5, .9); row((4.25, 2.8), (4.25, 3.8), .3, .3, 1.)
    STOPS[:] = SOLID; return n


def frame(n, wide, long, high):
    f = lambda u: (-np.cos(np.pi * u) * wide / 2, high * np.sin(np.pi * u) ** .8 + 1.0); return f


def house():
    """The glasshouse he builds, its middle at 0, 0, its door towards -y; and the machine."""
    n = Net(23); LAMPS.clear(); SOLID.clear(); wide, long, high = HOUSE; hw, hl = wide / 2, long / 2; sand(n, ((0, -30., 30., -30., 30., .3),)); n.parts[-1]["n"][:] = (0, 0, 1.); n.parts[-1]["p"][:, 2] = -.02
    n.zone = 3   # Its foot, printed, a metre high; the way in, in front.
    for side in (-1, 1): printed(n, -side, -hw, -hl, hl, -.4, 1.0, (), .0, 5, .16, 6); printed(n, side, hw - .42, -hl, hl, -.4, 1.0, (), .0, 6, .16, 6); cap(n, side * (hw - .46), side * (hw + .05), -hl, hl, 1.01, LIME, CLAY, side < 0, 3, 60); row((side * (hw - .2), -hl), (side * (hw - .2), hl), .42, .5, 1.1)
    for y, s in ((-hl, 1), (hl, -1)):
        n.push((0, y, 0), np.pi / 2); gap = [(0., -.5, 2.0, 9.)] if s > 0 else (); printed(n, s, 0., -hw, hw, -.4, 1.0, gap, .0, 7, .16, 6); printed(n, -s, -.40 * 1. if s > 0 else -.40, -hw + .3, hw - .3, -.4, 1.0, gap, .0, 8, .16, 6); n.pop(); [cap(n, a, b, y - .03 if s > 0 else y - .42, y + .42 if s > 0 else y + .03, 1.012, LIME, CLAY, False, 12, 3) for a, b in (((-hw, -1.), (1., hw)) if s > 0 else ((-hw, hw),))]
        [row((a, y + s * .2), (b, y + s * .2), .42, .45, 1.1) for a, b in (((-hw, -1.4), (1.4, hw)) if s > 0 else ((-hw, hw),))]
    for x in (-hw, hw):
        for y in (-hl, hl): n.lathe([(z, .34 + .02 * float(bead(np.array(z)))) for z in np.linspace(-.3, 1.05, 70)] + [(1.12, .26), (1.14, 0)], 22, RED * .92, CLAY, (x * .985, y * .99, 0), .85)
    n.zone = 4; f = frame(n, wide, long, high)   # Ribs and bars.
    for y in np.linspace(-hl + .1, hl - .1, 8): x, z = f(np.linspace(0, 1, 37)); n.tube(np.stack([x, np.full(37, y), z], -1), .085, 8, FRAME, CLAY, .4)
    for q in np.linspace(0, 1, 11): x, z = f(np.array(q)); n.tube([[float(x), y, float(z)] for y in np.linspace(-hl + .1, hl - .1, 15)], .04 if .02 < q < .98 else .09, 6, FRAME, CLAY, .4)
    for y in (-hl + .1, hl - .1):
        for x in (-3., -1.05, 1.05, 3.): n.tube([[x, y, .1 if abs(x) < 2 and y < 0 else 1.], [x, y, 1.0 + high * (1 - (x / hw) ** 2) ** .4]], .055, 7, FRAME if abs(x) > 2 or y > 0 else BLUE, CLAY, .4)
        n.tube([[-1.05, y, 2.5], [1.05, y, 2.5]], .055, 7, BLUE if y < 0 else FRAME, CLAY, .4)
    n.zone = 5; n.sheet(lambda u, v: (f(u)[0] * 1.004, mix(-hl + .1, hl - .1, v), f(u)[1]), 30, 14, "#e8f4f4", GLASS)
    for y in (-hl + .1, hl - .1): n.sheet(lambda u, v: (mix(-hw, hw, u) * .985, y + 0 * u, mix(np.where((np.abs(mix(-hw, hw, u)) < 1.06) & (y < 0), 2.5, 1.0), 1.0 + high * np.maximum(1 - mix(-1, 1, u) ** 2, 0) ** .4, v)), 60, 3, "#e8f4f4", GLASS)
    n.zone = 9   # Its door: glass in a blue frame, which draws aside.
    y = -hl - .10; d = np.array([[-1.04, y, .12], [1.04, y, .12], [1.04, y, 2.52], [-1.04, y, 2.52]]); n.tube(d, .05, 8, BLUE, CLAY, .35, shut=True); n.tube([[-1.04, y, 1.0], [1.04, y, 1.0]], .035, 7, BLUE, CLAY, .35); n.box((0, y, .56), (2.0, .04, .84), .012, BLUE, CLAY, 2, .4); n.sheet(lambda u, v: (mix(-1.0, 1.0, u), y + 0 * u, mix(1.0, 2.5, v)), 2, 2, "#e8f4f4", GLASS)
    n.zone = 6   # Beds, what grows in them, lamps, a path of boards.
    cap(n, -hw + .3, hw - .3, -hl + .2, hl - .2, .03, lin("#5a3a2a"), CLAY, False, 24, 40, .95)
    for y in np.arange(-hl - .5, hl - .6, .24): n.box((0, y, .06), (1.5, .20, .05), .01, WOOD * n.r.uniform(.85, 1.2), CLAY, 1, .75)
    for k, x in enumerate((-3.05, -1.55, 1.55, 3.05)):
        for a, b in ((-hl + .7, -.4), (.4, hl - .7)):
            w = 1.05; n.box((x, (a + b) / 2, .28), (w, b - a, .5), .05, BAMBOO * .9, CLAY, 2, .7, even=.3); n.box((x, (a + b) / 2, .53), (w - .12, b - a - .12, .05), .01, lin("#33221a"), CLAY, 1, .95, even=.3); row((x, a + .3), (x, b - .3), .56, .55, .8)
            if k in (0, 3):   # tomatoes on canes
                for y in np.arange(a + .35, b - .2, .62):
                    n.tube([[x, y, .5], [x, y, 2.35]], .016, 5, BAMBOO, CLAY, .5); [L.mound(n, (x + n.r.normal(0, .05), y + n.r.normal(0, .05), z), .30, .34, 60, .13, 0.) for z in (.95, 1.45, 1.95)]
                    for _ in range(7): c = n.r.uniform(-1, 1, 3); n.ball((x + c[0] * .30, y + c[1] * .26, 1.45 + c[2] * .6), .048, lin(["#d8361f", "#e2502a", "#e8a02a"][n.r.integers(0, 3)]), CLAY, 6, .3)
            else:
                for y in np.arange(a + .3, b - .2, .42):
                    for d in (-.24, .24): L.broad(n, (x + d, y, .54), .34, 9, lin(["#6fa03c", "#8dbb4a", "#5d8f3a", "#8a3f5a"][n.r.integers(0, 4)]), 1.2) if n.r.uniform() < .55 else L.mound(n, (x + d, y, .62), .22, .2, 34, .10, 0.)
    for x in (-2.3, 2.3): n.box((x, 0, 3.55), (.22, long * .8, .09), .03, FRAME, CLAY, 2, .4, even=.5); n.box((x, 0, 3.49), (.15, long * .79, .03), .01, CREAM, GLOW, 1, glow=np.array([1., .80, .66]) * 5); [lamp((x, y, 3.3), 26., .3) for y in np.linspace(-long * .36, long * .36, 5)]
    # The machine: a frame on four wheels that goes along the house; its head goes across.
    n.zone = 7; w = 6.4; at = 44.   # (It stands beside for its light; the page puts it where it works.)
    n.push((at, 0, 0))
    for s in (-1, 1):
        n.tube([[s * w, 0, .5], [s * w, 0, 7.4]], .16, 9, OCHRE, CLAY, .35); n.tube([[s * w, -1.5, .5], [s * w, 0, 3.6], [s * w, 1.5, .5]], .10, 8, OCHRE, CLAY, .35); n.tube([[s * w, -1.6, .5], [s * w, 1.6, .5]], .12, 8, IRON, STEEL, .4)
        for y in (-1.45, 1.45): n.push((s * w, y, .42), 0, 1., np.pi / 2); n.lathe([(-.16, 0), (-.16, .34), (-.13, .41), (.13, .41), (.16, .34), (.16, 0)], 22, INK, CLAY, rough=.7); n.lathe([(-.19, 0), (-.19, .17), (.19, .17), (.19, 0)], 16, OCHRE, CLAY, rough=.4); n.pop()
    for z in (6.9, 7.5): n.tube([[-w - .2, 0, z], [w + .2, 0, z]], .10, 8, OCHRE, CLAY, .35)
    for q in np.linspace(-w, w - .6, 14): n.tube([[q, 0, 6.9], [q + .5, 0, 7.5]], .035, 6, OCHRE, CLAY, .35)
    n.zone = 8; n.box((0, 0, 6.45), (.95, .95, 1.1), .1, CREAM, CLAY, 4, .4); n.box((0, -.49, 6.5), (.5, .04, .16), .015, OCHRE, CLAY, 2, .4); n.tube([[0, 0, 6.], [0, 0, 1.9]], .07, 8, IRON, STEEL); n.lathe([(1.25, .035), (1.55, .15), (1.9, .15)], 14, IRON, STEEL); n.ball((0, -.52, 6.15), .10, CREAM, GLOW, 7, glow=np.array([1., .95, .85]) * 12); n.pop()
    STOPS[:] = SOLID; n.parts[0]["mat"][:] = STONE; return n


street = {"house": house}.get(os.environ.get("SCENE"), town)
if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), "stops", len(STOPS), f"{time.time() - t:.1f} s"); [print("zone", z, "points", int((j["zone"] == z).sum())) for z in range(10)]
