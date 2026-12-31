# Open Historia — London: a red double-decker, a black cab and cars, as they drive through a wet street at night (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Each stands in its own measures: x across, y the way it drives, z up from the road. The game moves them (street.js); their lamps' glow goes with them. No makers' marks: shapes of our own.
import numpy as np
from forms import GLASS, GLOW, METAL, PAINT, SIGN, Town
import things as T
from clay import lin, mix, TAU

HEAD, TAIL = (26., 24., 20.), (7.5, .34, .20)


def wheel(t, x, y, r, w, hub="#8b8d90"):
    """A tyre with its hub, seen from outside; x: its outer side."""
    s = np.sign(x); t.push((x, y, r), 0, 1, s * np.pi / 2); t.lathe([(-w, 0), (-w, r * .96), (-.02, r), (-.004, r * .94), (.0, r * .66), (-.03, r * .62), (-.035, r * .30), (-.005, r * .20), (-.002, 0)], 32, "#0d0d0e", PAINT, rough=.7); t.lathe([(-.036, r * .61), (-.018, r * .42), (-.008, r * .18), (-.004, 0)], 24, hub, METAL, rough=.35); t.pop()


def disc(t, x, y, z, r, dye="#050506"): s = np.sign(x); t.sheet(lambda u, v: (x + 0 * u, y + r * v * np.cos(u * TAU), np.maximum(z + r * v * np.sin(u * TAU), .22)), 30, 1, dye, PAINT, flip=s < 0, rough=.9)


def bus():
    """-> its shapes, its lamps [(where, how wide the glow, hue)]"""
    t = Town(21); t.wet = 1.; L, W, H = 5.55, 1.26, 4.36; RED, DARK = "#8f1210", "#0b0c0e"
    low, high = [(y, y + 1.32, 1.22, 2.12) for y in (-3.62, -2.18, -.74, .70, 2.14)], [(y, y + 1.32, 2.90, 3.72) for y in (-5.05, -3.62, -2.18, -.74, .70, 2.14, 3.58)]
    for s in (1, -1):
        doors = [(3.72, 4.86, .40, 2.14)] if s < 0 else []; holes = [(a, b, c, d) if s > 0 else (-b, -a, c, d) for a, b, c, d in low + high + doors]; t.push((s * W, 0, 0), s * np.pi / 2); t.wall(-L, L, .30, 4.12, 0, holes, RED, PAINT, .22, even=.25)
        for a, b, c, d in holes: t.face((a, .02, c), (b, .02, c), (b, .02, d), (a, .02, d), "#dfe8e6", GLASS, .04); [T.slab(t, *q, .006, DARK, PAINT, .3, seg=1) for q in ((a - .02, b + .02, -.004, .03, c - .03, c + .012), (a - .02, b + .02, -.004, .03, d - .012, d + .03), (a - .03, a + .014, -.004, .03, c, d), (b - .014, b + .03, -.004, .03, c, d))]
        T.slab(t, -L, L, -.010, .0, 2.44, 2.50, .004, "#c9c4b6", PAINT, .3, even=.4); t.pop()
        for y in (-3.05, 3.05): disc(t, s * (W + .003), y, .50, .60); wheel(t, s * (W + .015), y, .48, .28)
        t.sheet(lambda u, v: (s * (W - .30 * (1 - np.cos(u * np.pi / 2))), mix(-L, L, v), 4.12 + .24 * np.sin(u * np.pi / 2)), 8, 30, RED, PAINT, flip=s < 0, rough=.22)
    t.face((-W + .30, -L, H), (W - .30, -L, H), (W - .30, L, H), (-W + .30, L, H), "#8a8c8e", PAINT, .4, even=.5)
    # (Front and back are bent a little: made flat, then pushed.)
    n0 = len(t.parts); t.push((0, L, 0), np.pi); t.wall(-W, W, .30, 4.20, 0, [(-W + .10, W - .10, 1.10, 2.36), (-W + .10, W - .10, 2.92, 3.84)], RED, PAINT, .22, even=.14); u = [(-W + .10, W - .10, 1.10, 2.36), (-W + .10, W - .10, 2.92, 3.84)]
    for a, b, c, d in u: t.face((a, .02, c), (b, .02, c), (b, .02, d), (a, .02, d), "#dfe8e6", GLASS, .04, even=.2); [T.slab(t, *q, .008, DARK, PAINT, .3, seg=1, even=.15) for q in ((a - .02, b + .02, -.006, .03, c - .04, c + .012), (a - .02, b + .02, -.006, .03, d - .012, d + .04), (a - .03, a + .02, -.006, .03, c, d), (b - .02, b + .03, -.006, .03, c, d))]
    T.slab(t, -.92, .92, -.012, .02, 2.43, 2.85, .01, DARK, PAINT, .2, even=.12); t.face((-.86, -.014, 2.46), (.86, -.014, 2.46), (.86, -.014, 2.82), (-.86, -.014, 2.82), "#ffffff", SIGN, .3, glow=(1.5, 1.35, 1.0), uv=T.of("blind"), even=.12); T.slab(t, -.62, .62, -.016, .0, .40, .56, .004, "#d8d4c4", PAINT, .4); T.slab(t, -W + .05, W - .05, -.03, .02, .30, .38, .01, DARK, PAINT, .5, even=.15)
    for s in (-1, 1): [t.sheet(lambda a, b: (s * .93 + x + .105 * b * np.cos(a * TAU), -.018 - .03 * (1 - b * b), .78 + .105 * b * np.sin(a * TAU)), 24, 4, "#ffffff", GLOW, glow=HEAD if k == 0 else (.9, .8, .6)) for k, x in ((0, 0), (1, -s * .25))]
    t.pop(); [p.update(p=np.stack([p["p"][:, 0], p["p"][:, 1] - .30 * (p["p"][:, 0] / W) ** 2 - .16 * np.clip((p["p"][:, 2] - 1.1) / 3.1, 0, 1) ** 2, p["p"][:, 2]], 1).astype("f")) for p in t.parts[n0:]]
    n0 = len(t.parts); t.push((0, -L, 0)); hole = [(-W + .16, W - .16, 2.98, 3.70), (-.70, .70, 1.40, 2.10)]; t.wall(-W, W, .30, 4.20, 0, hole, RED, PAINT, .22, even=.14); [t.face((a, .02, c), (b, .02, c), (b, .02, d), (a, .02, d), "#dfe8e6", GLASS, .04, even=.2) for a, b, c, d in hole]; [T.slab(t, *q, .008, DARK, PAINT, .3, seg=1, even=.15) for a, b, c, d in hole for q in ((a - .02, b + .02, -.006, .03, c - .04, c + .012), (a - .02, b + .02, -.006, .03, d - .012, d + .04), (a - .03, a + .02, -.006, .03, c, d), (b - .02, b + .03, -.006, .03, c, d))]
    T.slab(t, -.95, .95, -.012, .0, .62, 1.22, .01, "#6a0e0c", PAINT, .3, even=.12); [T.slab(t, -.88, .88, -.020, -.010, .68 + k * .065, .70 + k * .065, .003, DARK, PAINT, .4) for k in range(8)]; T.slab(t, -.30, .30, -.012, .0, .42, .54, .004, "#c9a21c", PAINT, .4)
    for s in (-1, 1): [T.slab(t, s * 1.10 - .055, s * 1.10 + .055, -.02, .0, z, z + .17, .01, "#ffffff", GLOW, glow=g) for z, g in ((.95, TAIL), (1.16, (2.2, .9, .1) if s > 0 else TAIL), (.74, (.5, .5, .5)))]
    t.pop(); [p.update(p=np.stack([p["p"][:, 0], p["p"][:, 1] + .12 * (p["p"][:, 0] / W) ** 4, p["p"][:, 2]], 1).astype("f")) for p in t.parts[n0:]]
    # Inside: two floors, seats in rows, yellow poles, bright ceilings.
    t.wet = 0.
    for z, top in ((.40, 2.36), (2.44, 4.10)):
        t.face((-W + .03, -L + .1, z), (W - .03, -L + .1, z), (W - .03, L - .35, z), (-W + .03, L - .35, z), "#3a3d44", PAINT, .6, even=.3); t.face((-W + .03, L - .35, top), (W - .03, L - .35, top), (W - .03, -L + .1, top), (-W + .03, -L + .1, top), "#d8d4c8", PAINT, .5, even=.3); [t.face((x - .07, L - .6, top - .006), (x + .07, L - .6, top - .006), (x + .07, -L + .4, top - .006), (x - .07, -L + .4, top - .006), "#ffffff", GLOW, glow=(5.0, 4.6, 3.7)) for x in (-.62, .62)]
        for k in range(9 if z > 1 else 6):
            y = -L + .75 + k * .98 + (0 if z > 1 else .9)
            for s in (-1, 1): x = s * .78; T.slab(t, x - .40, x + .40, y - .20, y + .22, z + .40, z + .50, .03, "#27407a", PAINT, .8, even=.12); T.slab(t, x - .40, x + .40, y - .27, y - .19, z + .45, z + 1.08, .03, "#27407a", PAINT, .8, even=.12); T.slab(t, x - .40, x + .40, y - .29, y - .27, z + .5, z + 1.05, .006, "#8f1210", PAINT, .5); t.bar([(s * .36, y - .24, z + 1.05), (s * .36, y - .24, top)], .016, 8, "#d9a81c", PAINT, .35)
        [t.lamp((0, y, top - .25), .55, (1., .92, .76), .25, True) for y in (-3.6, 0., 3.4)]
    T.slab(t, -W + .05, -.30, L - 1.25, L - 1.18, .4, 2.3, .01, "#22252a", PAINT, .5)   # (behind the driver)
    return t, [((s * .93, L - .1, .78), 1.0, (1., .93, .80)) for s in (-1, 1)] + [((s * 1.10, -L - .08, 1.06), .55, (1., .06, .03)) for s in (-1, 1)]


def car(dye="#15181d", cab=False, seed=1):
    """A car; `cab`: a black cab, upright, with its lit sign."""
    t = Town(30 + seed); t.wet = 1.; up = .26 if cab else 0.; near = lambda v, a, b: np.interp(v, a, b)
    Y = [-2.12, -2.11, -2.02, -1.75, -1.2, -.6, 0, .6, 1.0, 1.5, 1.9, 2.08, 2.17, 2.18]; Z = [.50, .60, .82, .92, .95, .95, .94, .92, .88 + up * .2, .83 + up * .25, .77 + up * .25, .66 + up * .2, .52, .45]; X = [0., .66, .80, .86, .88, .885, .885, .88, .875, .86, .81, .72, .60, 0.]; V = np.linspace(0, 1, len(Y))
    def body(u, v): a = np.pi * (1 - u); y, z, w = near(v, V, Y), near(v, V, Z), near(v, V, X); c, s = np.cos(a), np.sin(a); return w * np.sign(c) * np.abs(c) ** .34, y, .24 + (z - .24) * np.abs(s) ** .42
    t.sheet(body, 44, 90, dye, PAINT, rough=.16, flip=False)
    ys, zs, lo, hi = ([-1.86, -1.70, -1.2, -.4, .3, .62, .98], [.93, 1.38, 1.62, 1.68, 1.66, 1.56, .92], .84, .66) if cab else ([-1.80, -1.42, -1.0, -.4, .15, .45, 1.10], [.92, 1.27, 1.42, 1.455, 1.42, 1.34, .88], .82, .58); V2 = np.linspace(0, 1, 7)
    def cabin(u, v, out=0.): a = np.pi * (1 - u); y, z = near(v, V2, ys), near(v, V2, zs); c, s = np.cos(a), np.sin(a) ; h = np.abs(s) ** .40; w = mix(lo, hi, h * np.clip((z - .9) / .5, 0, 1)); return (w + out) * np.sign(c) * np.abs(c) ** .30, y, .88 + (z + out - .88) * h
    t.sheet(cabin, 48, 60, "#08090b", PAINT, rough=.05); t.sheet(lambda u, v: cabin(mix(.27, .73, u), mix(.18, .74, v), .008), 24, 30, dye, PAINT, rough=.16)
    for u in (.10, .90):   # (the frames of the windows)
        for v0, v1, a0, a1 in ((.70, .97, .27, .06), (.16, .04, .27, .06), (.44, .44, .27, .04)): k = np.linspace(0, 1, 12); uu = mix(a0, a1, k); uu = uu if u < .5 else 1 - uu; q = np.stack(cabin(uu, mix(v0, v1, k), .004), 1); t.tube(q, .022, 8, dye, PAINT, .2)
    for s in (-1, 1):
        for y in (-1.32, 1.30): disc(t, s * .888, y, .33, .395); wheel(t, s * .893, y, .325, .20)
        t.push((0, 0, 0)); T.slab(t, *sorted((s * .86, s * 1.03)), .62, .76, .93, 1.05, .035, dye, PAINT, .2); t.sheet(lambda a, b: (s * .60 + .115 * b * np.cos(a * TAU), 2.075 + .05 * (1 - b * b) - .10 * np.abs(b * np.cos(a * TAU) * s > 0) * b * .5, .655 + .062 * b * np.sin(a * TAU)), 24, 4, "#ffffff", GLOW, flip=True, glow=HEAD); T.slab(t, *sorted((s * .52, s * .79)), -2.10, -2.03, .72, .82, .02, "#ffffff", GLOW, glow=TAIL); t.pop()
        t.sheet(lambda u, v: (s * .893 + 0 * u, mix(-1., .95, u), .30 + .05 * v), 12, 2, "#0b0b0c", PAINT, flip=s < 0, rough=.6)
    T.slab(t, -.27, .27, 2.165, 2.185, .44, .55, .004, "#d8d6cc", PAINT, .4); T.slab(t, -.27, .27, -2.135, -2.115, .52, .63, .004, "#c9a21c", PAINT, .4); T.slab(t, -.50, .50, 2.12, 2.18, .30, .42, .02, "#070708", PAINT, .6)
    if cab: T.slab(t, -.24, .24, .30, .42, 1.70, 1.83, .03, "#1a1a1c", PAINT, .3); t.face((.21, .424, 1.72), (-.21, .424, 1.72), (-.21, .424, 1.81), (.21, .424, 1.81), "#ffffff", SIGN, .3, glow=(3., 2.6, 1.6), uv=T.of("taxi"))
    return t, [((s * .60, 2.14, .655), .8, (1., .94, .82)) for s in (-1, 1)] + [((s * .66, -2.14, .77), .42, (1., .06, .03)) for s in (-1, 1)]


# Who drives where: what, the lane's x, which way (1: to the bridge), where at the start, metres a second. In one lane all are equally fast.
RUNS = [(bus, {}, -2.35, 1, 6., 5.6), (car, dict(dye="#20242b", seed=1), -2.2, 1, 34., 5.6), (car, dict(dye="#6d7074", seed=2), 2.3, -1, 30., 6.4), (car, dict(cab=True, dye="#0c0d0f", seed=3), 2.3, -1, 66., 6.4), (car, dict(dye="#5a1216", seed=4), 2.3, -1, 190., 6.4)]   # (one lane each way; in a lane all go at one speed)
FROM, TO, YARD = -140., 330., 150.   # (between these they come and go; and where on the road they stand while their light is worked out, so that they leave no shade on the street)


def traffic(t, first=5):
    """All of them, each a zone of its own from `first` on. -> for the game: [{zone, at, x, way, start, speed, lamps}]"""
    rows = []
    for n, (make, how, x, way, start, speed) in enumerate(RUNS):
        own, lamps = make(**how); y = YARD + n * 17.; k = 1. if way > 0 else -1.; place = lambda p: np.stack([p[:, 0] * k + x, p[:, 1] * k + y, p[:, 2]], 1); turn = lambda p: np.stack([p[:, 0] * k, p[:, 1] * k, p[:, 2]], 1)
        for part in own.parts: t.parts.append({**part, "p": place(part["p"]).astype("f"), "n": turn(part["n"]).astype("f"), "zone": np.full_like(part["zone"], first + n)})
        for at, power, hue, size, inside in own.lamps: t.lamps.append((np.array([at[0] * k + x, at[1] * k + y, at[2]]), power, hue, size, inside))
        rows.append(dict(zone=first + n, at=y, way=way, start=start, speed=speed, lamps=[[round(at[0] * k + x, 2), round(at[2], 2), round(-(at[1] * k + y), 2), wide, *hue] for at, wide, hue in lamps]))
    return rows
