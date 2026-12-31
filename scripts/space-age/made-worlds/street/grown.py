# Open Historia — made worlds: what the Liss grow instead of build: tables, seats, lights, plants, dishes and wares of shell, coral, water and light (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# One family for every place of the Liss: street.py sets it into the dusk street, pieces.py makes single things of it with their own light for cities and islands. Ask of each thing before it goes in: could it come from Earth? And look at it from an
# arm's length, from all sides. x to the right, y ahead, z up, metres; each thing stands at 0, 0 and is looked at from -y.
import numpy as np
from clay import *

NACRE, MILK, BLUSH, SEAFOAM, SAND = lin("#f2ebe4"), lin("#f7f4ee"), lin("#f0b9a6"), lin("#a9ddd2"), lin("#e6d3bb")
AMBER, TIDE, ROSE, HONEY = np.array([1., .60, .28]), np.array([.08, .80, .74]), np.array([1., .30, .34]), np.array([1., .72, .42])
SILKS = [lin("#86b9c4"), lin("#d59a98"), lin("#d9bb92")]
LAMPS, STOPS = [], []


PEACH = (1., .80, .62)   # light for insides, so that colours stay what they are; all else has the amber of bake.py
def lamp_at(n, at, power, size=.12, colour=None): LAMPS.append((n.world(np.array([at], float), np.zeros((1, 3)))[0][0], power, size, *([colour] if colour else [])))


def stop(n, *rings, high=2.4):
    """What nobody walks through: rings (x, y, r) and walls (x0, y0, x1, y1, how thick), in the frame of what is being shaped. For the game: made/stops.js."""
    for q in rings:
        ends = [q[:2], q[2:4]] if len(q) > 3 else [q[:2]]; p = n.world(np.array([[*e, 0] for e in ends], float), np.zeros((len(ends), 3)))[0]; r = q[-1] * np.prod([f[2] for f in n.frames]); m = 1 if len(q) < 4 else max(2, int(np.ceil(np.hypot(*(p[-1] - p[0])[:2]) / max(r * 1.2, .12))) + 1)
        for x, y, z in (p[0] + (p[-1] - p[0]) * k for k in (np.linspace(0, 1, m) if m > 1 else [0])): STOPS.append([round(float(x), 2), round(float(-y), 2), round(float(r), 2), round(float(z), 2), high])


def way(*p, many=24):
    """A soft line through points (Catmull-Rom)."""
    p = np.array(p, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); t = np.linspace(0, len(p) - 1 - 1e-9, many); i = t.astype(int); f = (t - i)[:, None]; a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)


def hue(*stops):
    """Colours along a line, from 0 to 1: hue("#…", "#…")(x) gives r, g, b."""
    c = np.array([lin(s) for s in stops]); at = np.linspace(0, 1, len(c)); return lambda x: tuple(np.interp(x, at, c[:, k]) for k in range(3))


def lit(colour, f): return lambda u, v: tuple(c * f(u, v) for c in colour)


def drop(n, at, r, colour=AMBER, bright=2.2, long=1.35, fine=10):
    """A drop of light."""
    x, y, z = at; n.sheet(lambda u, v: (x + r * np.cos(u * TAU) * np.sin(v * np.pi) * (1 - .35 * v ** 2), y + r * np.sin(u * TAU) * np.sin(v * np.pi) * (1 - .35 * v ** 2), z + r * long * (-np.cos(v * np.pi) + .35 * v ** 4)), fine * 2, fine, colour, GLOW, glow=np.asarray(colour) * bright, shut=True)


def pearls(n, path, r, dye=MILK, every=2.1, fine=6):
    """Pearls along a line."""
    q = np.asarray(path, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); m = max(2, int(d[-1] / (r * every)))
    for s in np.linspace(0, d[-1], m): n.ball([np.interp(s, d, q[:, k]) for k in range(3)], r, dye, PEARL, fine, .12)


def branch(n, foot, up, long, r, dye, tip, depth=3, spread=.62, fine=6):
    """Coral: it forks, each arm thinner, its ends round and paler."""
    foot, up = np.array(foot, float), unit(np.array(up, float)); side = unit(np.cross(up, n.r.normal(0, 1, 3))); end = foot + up * long + side * long * .12; k = np.linspace(0, 1, 6)[:, None]; fine = max(4, fine - (depth < 2)); q = mix(foot, end, k) + side * long * .10 * np.sin(k * np.pi); w = np.linspace(r, r * .74, 6)
    if depth == 0: w = r * np.array([1, .95, .92, .98, .80, .05]); q[-1] = q[-2] + (q[-1] - q[-2]) * .8
    a, b = np.asarray(dye), np.asarray(tip); n.tube(q, w, fine, mix(a, b, 1.) if depth == 0 else a, CLAY, .5)
    if depth:
        for s in ((-1, 1) if n.r.uniform() < .75 else (-1, .1, 1)): branch(n, q[-1] - up * r * .3, up + side * s * spread * n.r.uniform(.7, 1.25) + np.cross(up, side) * n.r.uniform(-.45, .45), long * n.r.uniform(.66, .9), r * .74, mix(a, b, .35), tip, depth - 1, spread, fine)


# ---------------------------------------------------------------- plants: ruffled cups, ribbons, plumes, dishes of glass, trees like jellyfish
LEAVES = dict(jade=("#0c3b3c", "#16706a", "#4fb79a", "#c9f0d2"), rose=("#5a1730", "#b03a5e", "#ec8494", "#ffdccf"), ember=("#6a1f14", "#c2502c", "#f2a05c", "#ffe6bd"), deep=("#0b2440", "#1d5a86", "#62b0cf", "#dff4f4"), ivory=("#7a5a4c", "#c9a894", "#eeddcb", "#fffaf0"))


def cup(n, at, d, r, dyes, folds=7, near=True, turn=0., sway=.10):
    """One leaf that is a cup: narrow in its depth, its rim rolled outwards in lobes."""
    d = unit(np.array(d, float)); x = unit(np.cross(d, [.13, .21, .97])); y = np.cross(d, x); c = hue(*dyes); at = np.array(at, float); nu, nv = (folds * 7, 12) if near else (folds * 5, 6) if n.zone < 2 and at[2] < 1.7 else (folds * 3, 4) if n.zone < 2 else (6, 2)
    def f(u, v): over = np.clip((v - .84) / .16, 0, 1) * np.pi; v = np.minimum(v / .84, 1); b = u * TAU + turn; w = np.sin(b * folds) + .35 * np.sin(b * folds * 2.0 + r * 40); q = r * (np.sin(v * 1.75) ** .8 * (1 + .10 * w * v ** 3) + .045 * np.sin(over)); h = r * (.75 * np.sin(v * 1.85) ** 1.4 - .30 + .10 * w * v ** 4 - .035 * (1 - np.cos(over))); return tuple(at[k] + (x[k] * np.cos(b) + y[k] * np.sin(b)) * q + d[k] * h for k in range(3))
    n.sheet(f, nu, nv, lambda u, v: tuple(q * (.86 + .14 * np.cos(u * TAU * folds * 3)) for q in c(np.clip(v ** 1.5 + .06 * np.sin(u * TAU * folds + turn), 0, 1))), LEAF, True, .35, glow=lambda u, v: tuple(.050 * v * v * q for q in c(np.clip(.45 + .4 * v, 0, 1))), sway=lambda u, v: sway * v, uv=lambda u, v: (1.02 + 0 * u, .02 + 0 * v), shut=True)


def bush(n, at, r, high, many=26, sort="jade", second=None, near=None, share=.25):
    """A bush of such cups, large ones low, small ones on top."""
    x, y, z = at; near = n.zone == 0 if near is None else near; w = np.array([x, y, z], float); k = (np.arange(many) + .5) / many; a = np.arange(many) * 2.39996 + n.r.uniform(0, 6); e = mix(1.45, -.05, k ** .8) + n.r.uniform(-.12, .12, many)
    for i in range(many):
        d = np.array([np.cos(a[i]) * np.cos(e[i]), np.sin(a[i]) * np.cos(e[i]), np.sin(e[i])]); s = r * n.r.uniform(.32, .44) * (1.25 if many < 14 else 1); cup(n, w + [0, 0, high * .30] + d * [r * .66, r * .66, high * .66], d + [0, 0, .25], s, LEAVES[second if second and n.r.uniform() < share else sort], [5, 6, 7][i % 3], near, a[i])
    n.ball(w + [0, 0, high * .25], 1., lin(LEAVES[sort][0]), LEAF, 7 if n.zone < 2 else 3, .8, k=(r * .48, r * .48, high * .50))


def ribbons(n, starts, long, sort="jade", wide=.05, lights=.35, near=None, out=(0, 0)):
    """Wavy bands that hang, a drop of light at the end of some."""
    near = n.zone == 0 if near is None else near; c = hue(*LEAVES[sort][1:])
    for s in np.asarray(starts, float):
        l = long * n.r.uniform(.45, 1.2); g, p, w = n.r.uniform(0, TAU), n.r.uniform(-1, 1) * 2.2, wide * n.r.uniform(.7, 1.3); tone = n.r.uniform(.75, 1.2); close = near or (n.zone < 2 and s[2] - l < 3.4); m = (int(l / .035) + 6) if near else (int(l / .06) + 5) if close else 7; thick = .10
        def f(u, v): a = g + p * v; o = u * TAU; side = (.5 - .5 * np.cos(o)) if close else u; x = (side - .5) * 2 * w * (1 - .75 * v ** 2) * np.minimum(1, .35 + v * 5) * (1 + .20 * np.sin(v * l * 26 + side * 2.6 + g)); q = .035 * np.sin(v * l * 9 + side * 1.4 + g) + (w * ((side - .5) * 2) ** 2 * .42 * (1 - .5 * v) + w * thick * np.sin(o) * (1 - .6 * v) if close else 0); bow = .10 * np.sin(np.minimum(v * 4, 1) * np.pi); return s[0] + np.cos(a) * x - np.sin(a) * q + out[0] * (.25 * np.minimum(v * 5, 1)), s[1] + np.sin(a) * x + np.cos(a) * q + out[1] * (.25 * np.minimum(v * 5, 1)), s[2] + bow - l * v
        edge = (lambda u: np.abs(np.cos(u * TAU)) * .5) if close else (lambda u: np.abs(u - .5)); n.sheet(f, 8 if near else 6 if close else 2, m, lambda u, v: tuple(tone * q for q in c(np.clip(.10 + .6 * v + .7 * edge(u) ** 2.2 * 2, 0, 1))), LEAF, False, .3, shut=close, glow=lambda u, v: tuple(tone * (.030 + .055 * v) * q for q in c(np.clip(.35 + .5 * v, 0, 1))), sway=lambda u, v: .55 * v, uv=lambda u, v: (1.02 + 0 * u, .02 + 0 * v))
        if n.r.uniform() < lights: e = f(np.array(.5), np.array(1.)); drop(n, e, .017 if near else .024, HONEY if n.r.uniform() < .6 else TIDE, 3., fine=5 if near else 3)


def plume(n, at, high, many=9, sort="jade", rows=20, near=None, spread=.62):
    """Arms that reach out and wind up at their ends like a snail's house, a wavy fin along the back of each and beads of light in the winding."""
    near = n.zone == 0 if near is None else near; at = np.array(at, float); c = hue(*LEAVES[sort]); M = 34 if near else 16; t = np.linspace(0, 1, M)
    for i in range(many):
        k = (i + .5) / many; a = i * 2.39996 + n.r.uniform(-.2, .2); l = high * n.r.uniform(1.15, 1.6) * mix(1.1, .75, k); e = mix(1.50, 1.05 - spread * .6, k); lean = e - .55 * t - 7.6 * np.maximum(0, t - .42) ** 1.55 * n.r.uniform(.9, 1.25) / .43; r = np.concatenate([[0], np.cumsum(np.cos(lean[:-1]) * l / (M - 1))]); z = np.concatenate([[0], np.cumsum(np.sin(lean[:-1]) * l / (M - 1))]); out = np.array([np.cos(a), np.sin(a), 0]); side = np.array([-np.sin(a), np.cos(a), 0]); q = at + out * r[:, None] + np.array([0, 0, 1.]) * z[:, None] + side * (.10 * l * np.sin(t * 2.5 + i))[:, None]; w = high ** .6 * np.interp(t, [0, .1, .5, 1], [.030, .024, .018, .006]); m0 = len(n.parts); n.tube(q, w, 8 if near else 5, NACRE, LEAF, .3, sway=t * .25); n.parts[m0]["dye"] = np.repeat(np.stack(c(np.clip(.25 + .75 * t + .08 * np.sin(t * 70), 0, 1)), -1), (9 if near else 6), 0).astype("f")
        back = -np.sin(lean)[:, None] * out + np.cos(lean)[:, None] * np.array([0, 0, 1.]); fin = high ** .6 * .085 * np.sin(np.pi * np.clip(t * .95 + .03, 0, 1)) ** .7; at_ = lambda u, v: tuple(np.interp(u, t, q[:, j]) + np.interp(u, t, back[:, j]) * np.interp(u, t, fin) * v * (1 + .22 * np.sin(u * 34 + i)) + side[j] * np.interp(u, t, fin) * .42 * np.sin(u * 34 + i * 2) * v ** 1.5 for j in range(3))
        n.sheet(at_, 70 if near else 18, 3 if near else 1, lambda u, v: c(np.clip(.38 + .30 * u + .32 * v, 0, 1)), LEAF, False, .3, sway=lambda u, v: u * .25, uv=lambda u, v: (1.02 + 0 * u, .02 + 0 * v))
        if near: [drop(n, [np.interp(b, t, q[:, j]) for j in range(3)] + side * w[0] * .5, .010 * high ** .5, HONEY if sort != "jade" else TIDE, 2.4, 1., 4) for b in (.70, .78, .86, .93)]




def dishes(n, at, ahead, size, sort="rose", near=None):
    """Small dishes of glass on stalks, a light in the middle: what stands where flowers stood."""
    near = n.zone == 0 if near is None else near; at, ahead = np.asarray(at, float), unit(np.asarray(ahead, float)); c = hue(*LEAVES[sort][1:])
    for p, d in zip(at, ahead):
        r = size * n.r.uniform(.7, 1.25); x = unit(np.cross(d, [.13, .21, .97])); y = np.cross(d, x); k = n.r.integers(5, 9); f = lambda u, v: tuple(p[j] + (x[j] * np.cos(u * TAU) + y[j] * np.sin(u * TAU)) * r * v * (1 + .10 * np.cos(u * TAU * k) * v) + d[j] * r * (.55 * v ** 2 - .15) for j in range(3))
        n.sheet(f, k * (4 if near else 2), 4 if near else 2, lambda u, v: c(v), LEAF, True, .3, sway=.12, shut=True, uv=lambda u, v: (1.02 + 0 * u, .02 + 0 * v), glow=lambda u, v: tuple(q * .5 * (1 - v) ** 2 for q in c(.6 + 0 * v)))
        if near: drop(n, p + d * r * .10, r * .16, HONEY, 2.4, fine=4)


def belltree(n, at, high=5., sort="rose", k=1., near=None, light=1.):
    """A tree like a jellyfish: a stem of twined strands, above it a wide bell, veined, that shines a little from within, and long bands that hang from its rim."""
    near = n.zone == 0 if near is None else near; x, y, z = at; lean = n.r.uniform(-.06, .06, 2) * high; c = hue(*LEAVES[sort]); R = high * .36 * k; pale = lin(LEAVES[sort][3])
    for i in range(4):
        a = i * TAU / 4 + n.r.uniform(0, .5); t = np.linspace(0, 1, 60 if near else 40 if n.zone < 2 else 12); w = a + t * 3.4; r = high * (.085 * np.exp(-t * 7) + .020 + .018 * np.sin(t * np.pi * 2 + i) ** 2 + .10 * smooth(.80, 1., t)); n.tube(np.stack([x + lean[0] * t ** 2 + np.cos(w) * r, y + lean[1] * t ** 2 + np.sin(w) * r, z - .05 + high * .86 * t], -1), high * np.interp(t, [0, .05, .14, .8, 1], [.030, .020, .013, .010, .006]) * (1 + (.26 * grew(t, 30) if n.zone < 2 else 0)), 12 if near else 10 if n.zone < 2 else 5, mix(lin(LEAVES[sort][1]), NACRE, .55), PEARL, .3)
        if n.zone < 2: m0 = n.parts[-1]; sides = len(m0['p']) // len(t); m0['dye'] = (np.asarray(m0['dye']) * np.repeat(.58 + .42 * grew(t, 30), sides)[:, None]).astype('f'); [branch(n, [x + lean[0] * v ** 2 + np.cos(a + v * 3.4) * high * .036, y + lean[1] * v ** 2 + np.sin(a + v * 3.4) * high * .036, z + high * .86 * v], [np.cos(a + v * 3.4), np.sin(a + v * 3.4), .8], high * .022 * (1.3 - v), high * .0035, mix(NACRE, BLUSH, .5), MILK, 2, fine=5) for v in (.05, .13, .24, .38)]
    top = np.array([x + lean[0], y + lean[1], z + high * .80]); m = 9; N, V = (m * 10, 16) if near else (m * 6, 8); ruff = lambda u, v: 1 + .06 * np.cos(u * TAU * m) * v ** 2 + .05 * np.sin(u * TAU * 2 + x) * v
    bell = lambda u, v, o=0.: (top[0] + np.cos(u * TAU) * (R * np.sin(v * 1.62) ** .85 * ruff(u, v) + o), top[1] + np.sin(u * TAU) * (R * np.sin(v * 1.62) ** .85 * ruff(u, v) + o), top[2] + R * (.62 * np.cos(v * 1.75) - .10 * np.cos(u * TAU * m) * v ** 4) + o)
    vein = lambda u: np.abs(np.cos(u * TAU * m / 2)) ** 6
    n.sheet(lambda u, v: bell(u, v), N, V, lambda u, v: tuple(q * (.70 + .30 * (1 - vein(u))) for q in c(np.clip(.42 + .55 * v ** 1.3, 0, 1))), LEAF, True, .3, shut=True, sway=lambda u, v: .10 * v, uv=lambda u, v: (1.02 + 0 * u, .02 + 0 * v), glow=lambda u, v: tuple(light * q * (.10 + .42 * np.exp(-v * 2.0)) * (.45 + .55 * vein(u)) for q in c(.72 + 0 * v)))
    u = np.linspace(0, 1, N + 1); n.tube(np.stack(bell(u, np.ones(N + 1)), -1), R * .012, 5, pale, LEAF, .3, sway=.10); u = n.r.uniform(0, 1, int(22 * k)); ribbons(n, np.stack(bell(u, np.full(len(u), .985)), -1), high * .30, sort, .055 * k, .4, near); u = n.r.uniform(0, 1, 8); ribbons(n, np.stack(bell(u, np.full(8, .45)), -1) - [0, 0, .15], high * .34, "ivory", .07 * k, .3, near)


# ---------------------------------------------------------------- what the Liss eat and drink
def lantern(n, at, r, sort="ember"):
    """A fruit one can see through: seeds shine in it, four small sails of its flower still at its top."""
    x, y, z = at; c = hue(*LEAVES[sort]); n.sheet(lambda u, v: (x + r * np.cos(u * TAU) * np.sin(v * np.pi) ** .9 * (1 + .07 * np.cos(u * TAU * 6)), y + r * np.sin(u * TAU) * np.sin(v * np.pi) ** .9 * (1 + .07 * np.cos(u * TAU * 6)), z + r * (1.0 - .95 * np.cos(v * np.pi))), 24, 9, lambda u, v: c(.35 + .5 * v), PEARL, False, .12, shut=True, glow=lambda u, v: tuple(q * (.10 + .55 * np.exp(-((v - .45) / .22) ** 2) * (.5 + .5 * np.cos(u * TAU * 6 + 3.14))) for q in c(.62 + 0 * v)))
    for a in np.arange(4) * TAU / 4 + n.r.uniform(0, 1): n.sheet(lambda u, v: (x + np.cos(a) * r * .75 * v - np.sin(a) * (u - .5) * r * .6 * np.sin(np.pi * np.clip(v * .9 + .1, 0, 1)), y + np.sin(a) * r * .75 * v + np.cos(a) * (u - .5) * r * .6 * np.sin(np.pi * np.clip(v * .9 + .1, 0, 1)), z + r * (1.95 + .35 * v - .55 * v ** 2)), 4, 5, lin("#2f9a86"), LEAF, False, .4, uv=lambda u, v: (1.02 + 0 * u, .02 + 0 * v))


def starpod(n, at, r, sort="deep", turn=0.):
    x, y, z = at; c = hue(*LEAVES[sort]); n.sheet(lambda u, v: (x + r * np.cos(u * TAU + turn) * np.sin(v * np.pi) * (1 + .42 * np.cos(u * TAU * 5)), y + r * np.sin(u * TAU + turn) * np.sin(v * np.pi) * (1 + .42 * np.cos(u * TAU * 5)), z + r * .52 * (1 - np.cos(v * np.pi))), 40, 8, lambda u, v: c(np.clip(.45 + .45 * np.cos(u * TAU * 5) * np.sin(v * np.pi), 0, 1)), PEARL, False, .16, shut=True)


def curl(n, at, r, sort="ivory", turn=0.):
    """A shell wound like a horn, eaten out of its own house."""
    x, y, z = at; t = np.linspace(0, 1, 46); a = turn + t * 9.5; q = r * (1 - t) ** 1.15; c = np.stack(hue(*LEAVES[sort])(.35 + .6 * t), -1); path = np.stack([x + np.cos(a) * q * .62, y + np.sin(a) * q * .62, z + r * .42 + 1.25 * r * t ** 1.25], -1); m0 = len(n.parts); n.tube(path, r * (.46 * (1 - t) ** 1.05 + .02) * (1 + .06 * np.sin(t * 90)), 12, NACRE, PEARL, .16); n.parts[m0]["dye"] = np.repeat(c, 13, 0).astype("f")


def grapes(n, at, r, many=34, sort="jade"):
    """Sea grapes: clear beads on a stalk that lies in a bow."""
    x, y, z = at; a = n.r.uniform(0, TAU); c = hue(*LEAVES[sort])
    for i in range(many): t = i / many; w = i * 2.4; q = r * .30 * np.sin(np.pi * (t * .8 + .12)); s = r * .135 * n.r.uniform(.75, 1.15); p = np.array([x + np.cos(a) * r * 1.5 * (t - .5) - np.sin(a) * np.cos(w) * q, y + np.sin(a) * r * 1.5 * (t - .5) + np.cos(a) * np.cos(w) * q, z + r * .30 + np.sin(w) * q * .8 + r * .28 * np.sin(np.pi * t)]); n.ball(p, s, c(.62 + .3 * n.r.uniform()), PEARL, 5, .08, glow=np.array(c(.6)) * .16)


def roe(n, at, r, sort="ember", turn=0.):
    """A half shell filled with roe."""
    x, y, z = at; n.push(at, turn); scallop(n, r, r * .36, BLUSH if sort != "ember" else SEAFOAM); c = hue(*LEAVES[sort])
    m = 46 if n.fine == 1 else 30
    for i in range(m): q = r * .66 * np.sqrt((i + .5) / m); w = i * 2.39996; n.ball((np.cos(w) * q, np.sin(w) * q, r * .20 + r * .20 * (1 - (q / r) ** 2) * 1.2), r * .085, c(.45 + .4 * n.r.uniform()), PEARL, 4, .08, glow=np.array(c(.6)) * .22)
    n.pop()


def rolls(n, at, r, sort="jade", turn=0.):
    """A band of sea leaf rolled up, its inside of another colour."""
    x, y, z = at; c, d = lin(LEAVES[sort][2]), lin("#f6e3cf"); f = lambda u, v, o=0: (x + np.cos(turn + u * 15) * (r * (.12 + .62 * u) + o), y + np.sin(turn + u * 15) * (r * (.12 + .62 * u) + o), z + r * .95 * v * (1 - .12 * u)); n.sheet(f, 60, 3, d, CLAY, False, .5); n.sheet(lambda u, v: f(u, v, r * .035), 60, 3, c, CLAY, True, .35); n.sheet(lambda u, v: f(u, .999 + 0 * v, r * .09 * v), 60, 1, mix(d, MILK, .4), CLAY, True, .5)


def grew(v, many): f = (np.clip(v, 0, .9999) * many) % 1; return np.where(f < .78, np.minimum(f / .78, 1) ** 2.0, 1 - smooth(.78, 1., f))   # how a shell has grown: band over band, each a little out over the one before


def scallop(n, r, deep, dye=NACRE, ribs=11, thick=.012, mat=PEARL):
    """A dish: half a shell, its ribs run from one side to the rim."""
    e = lambda u: 1 + .045 * np.abs(np.cos(u * TAU * ribs / 2)); wave = lambda u, v: .030 * r * np.abs(np.cos(u * TAU * ribs / 2)) * v; f = lambda u, v, o=0: (np.cos(u * TAU) * r * v * e(u), np.sin(u * TAU) * r * v * e(u) - r * .12 * (1 - v), deep * v ** 2.2 - wave(u, v) + o); c = hue("#d98f7f", "#f4dccb", "#fffaf2")
    k = 6 if r > .12 else 4 if r > .10 else 3; n.sheet(lambda u, v: f(u, v, thick), ribs * k, 8 if k > 4 else 5 if k > 3 else 3, lambda u, v: tuple(a * b for a, b in zip(c(v), mix(np.ones(3), np.asarray(dye) / NACRE, .8))), mat, True, .16, shut=True); n.sheet(lambda u, v: f(u, v), ribs * k, 4 if k > 3 else 2, dye, mat, False, .2, shut=True); u = np.linspace(0, 1, ribs * k + 1); n.tube(np.stack(f(u, np.ones(len(u)), thick * .5), -1), thick * .75, 5, MILK, mat, .15)


def cupshell(n, at, h, colour=TIDE, dye=NACRE, turn=0.):
    """A cup for a drink: a horn that stands on its own curl, light in what one drinks."""
    n.push(at, turn); t = np.linspace(0, 1, 12); n.tube(np.stack([.32 * h * np.cos(t * 5.2) * (1 - .4 * t), .32 * h * np.sin(t * 5.2) * (1 - .4 * t), .03 * h + .10 * h * t], -1), h * np.linspace(.03, .075, 12), 8, dye, PEARL, .15); r = lambda v: h * (.09 + .30 * v ** .75 - .07 * v ** 4); lobes = lambda u, v: 1 + .06 * np.cos(u * TAU * 5) * v ** 2
    n.sheet(lambda u, v: (np.cos(u * TAU) * r(v) * lobes(u, v) + .12 * h * (1 - v), np.sin(u * TAU) * r(v) * lobes(u, v), h * (.10 + .90 * v)), 30, 10, lambda u, v: hue("#c9826e", "#f3e4d8")(v), PEARL, False, .14, shut=True); n.sheet(lambda u, v: (np.cos(u * TAU) * r(1 - .3 * v) * .94 * lobes(u, 1 - .3 * v) + .036 * h * v, np.sin(u * TAU) * r(1 - .3 * v) * .94 * lobes(u, 1 - .3 * v), h * (1 - .27 * v)), 30, 4, MILK, PEARL, False, .14, shut=True); n.sheet(lambda u, v: (np.cos(u * TAU) * r(.78) * .93 * v, np.sin(u * TAU) * r(.78) * .93 * v, h * .84 + 0 * u), 20, 2, colour, GLOW, glow=lit(colour, lambda u, v: .55 + .9 * (1 - v)), shut=True); n.pop()


# ---------------------------------------------------------------- to sit at
def seat(n, high=.44, sort=0, light=True):
    """A shell that floats a hand over the ground: a cup of pearl, open to the front, drawn up behind whoever sits in it, silk in its hollow. Looks to +y (its back towards -y)."""
    back = lambda u: np.clip(.5 - .5 * np.cos(u * TAU), 0, 1) ** 1.6; A = lambda u: np.pi / 2 + u * TAU; ribs = 20; rib = lambda u: np.abs(np.cos(u * np.pi * ribs)); H = lambda u: high + .03 + .46 * back(u) + (.010 + .030 * back(u)) * (rib(u) ** .5 - .5); R = lambda u: .275 + .035 * back(u); dyes = [hue("#b9665c", "#eab6a0", "#f6e9dc", "#fffaf2"), hue("#2c7f80", "#8fcfc4", "#e6f1e8", "#fffaf2"), hue("#a57a3e", "#e2bf8c", "#f5ead8", "#fffaf2")][sort % 3]
    # (Its outside: from a point under it out and up to the rim; behind it leans back like the lip of a wave.)
    def out(u, v, o=0.): a = A(u); s = np.sin(np.clip(v * 1.55, 0, 1.55)) ** .62; r = R(u) * s * (1 + .10 * back(u) * v ** 5) + o + .017 * (rib(u) ** .55 - .7) * np.sin(np.pi * np.clip(v, 0, 1)) ** .5 + (.012 * grew(v + .035 * rib(u), 6) * rib(u) if np.ndim(o) == 0 and o == 0 else 0); z = .13 + (H(u) - .13) * (.12 * v + .88 * v ** (2.4 - .55 * back(u))); return np.cos(a) * r, np.sin(a) * r * 1.0 - .06 * back(u) * v ** 3, z
    n.sheet(lambda u, v: out(u, v), ribs * 8, 42, lambda u, v: tuple(q * (.62 + .38 * rib(u) ** .7) * (.82 + .18 * grew(v + .035 * rib(u), 6)) for q in dyes(v ** .8)), PEARL, False, .2, shut=True, uv=lambda u, v: (u * 1.8, v * .7))
    n.sheet(lambda u, v: out(u, mix(1., .45, v), -.022), ribs * 4, 12, lambda u, v: dyes(1 - .25 * v), PEARL, False, .18, shut=True); u = np.linspace(0, 1, ribs * 8 + 1); n.tube(np.stack(out(u, np.ones(len(u)), -.011), -1), .0145, 8, MILK, PEARL, .14)
    # (The silk: a cushion with soft folds that run together in its middle, and up the back.)
    fold = lambda u, v: .012 * np.cos(u * TAU * 9) * np.sin(np.pi * np.clip(v, 0, 1)); n.sheet(lambda u, v: (np.cos(A(u)) * .245 * v, np.sin(A(u)) * .245 * v, high + .012 - .030 * (1 - v ** 2) + fold(u, v) - .05 * np.maximum(0, v - .9) * 6), 54, 9, lambda u, v: tuple(q * (.85 + .15 * np.cos(u * TAU * 9)) for q in SILKS[sort % 3]), CLAY, True, .75, shut=True)
    pad = lambda u, v: out(mix(.21, .79, u), mix(.56, .955, v), -.030 - .024 * (np.sin(np.pi * u) * np.sin(np.pi * v)) ** .4 - .006 * np.cos(u * np.pi * 14)); n.sheet(pad, 56, 12, lambda u, v: tuple(q * (.85 + .15 * np.cos(u * np.pi * 14)) for q in SILKS[sort % 3]), CLAY, True, .75)
    # (What carries it: a drop of light at its foot, and its glow on the stone.)
    if light: drop(n, (0, 0, .105), .035, TIDE, 2.2, .8, 7); lamp_at(n, (0, 0, .06), 1.1, .05)


def table(n, r=.47, high=.74, laid=1., seed=0):
    """A table grown from coral: six arms that twine up from the ground and open under a broad shell; in its middle a pool with a light over it."""
    dye = hue("#e2a798", "#f3d2c4", "#fbf2ea", "#f6e4d8")
    for i in range(9):
        a = i * TAU / 9; t = np.linspace(0, 1, 34); o = i % 3; w = a + (1.5 + .5 * o) * smooth(0, .95, t); q = np.interp(t, [0, .05, .14, .42, .78, 1], [r * (.78 - .1 * o), r * .56, r * .34, r * (.12 + .03 * o), r * .30, r * .74]); q = np.convolve(np.pad(q, 3, "edge"), np.ones(7) / 7, "valid"); x, y, z = np.cos(w) * q, np.sin(w) * q, -.012 + (high - .040) * t ** 1.05 + .012 * np.sin(t * 9 + i); m0 = len(n.parts); n.tube(np.stack([x, y, z], -1), np.interp(t, [0, .05, .14, .5, .85, 1], [.030, .030, .021, .015, .013, .021]) * (1 + .10 * np.sin(t * 60 + i)), 9, NACRE, PEARL, .32); n.parts[m0]["dye"] = np.repeat(np.stack(dye(t), -1), 10, 0).astype("f")
        for b in (3, 11 + 2 * o, 20 + o): out_ = np.array([np.cos(w[b] + .5 * (b > 5)), np.sin(w[b] + .5 * (b > 5)), .9 if b > 5 else .5]); branch(n, (x[b], y[b], z[b]), out_, .040 if b > 5 else .055, .0085 if b > 5 else .013, np.array(dye(t[b])), MILK, 2, fine=5)
    drop(n, (0, 0, high * .45), .035, AMBER, 1.6); lamp_at(n, (0, 0, high * .45), 1.0, .05); lobes = 7; e = lambda u: 1 + .050 * np.cos(u * TAU * lobes) + .012 * np.cos(u * TAU * lobes * 3); rib = lambda u: np.abs(np.cos(u * np.pi * lobes * 4)); N = lobes * 16
    n.sheet(lambda u, v: (np.cos(u * TAU) * r * e(u) * v, np.sin(u * TAU) * r * e(u) * v, high - .052 + .040 * v ** 1.6 - .010 * rib(u) * v * (1 - v) * 4), N, 10, lambda u, v: tuple(q * (.75 + .25 * rib(u)) for q in hue("#c98a78", "#f0d6c6")(v)), PEARL, False, .25, shut=True)
    n.tube(np.stack([np.cos(np.linspace(0, TAU, N + 1)) * r * e(np.linspace(0, 1, N + 1)), np.sin(np.linspace(0, TAU, N + 1)) * r * e(np.linspace(0, 1, N + 1)), np.full(N + 1, high - .006)], -1), .0125, 9, MILK, PEARL, .14)
    ring = lambda v: .5 + .5 * np.sin(v * 46); n.sheet(lambda u, v: (np.cos(u * TAU) * r * mix(.30, e(u), v), np.sin(u * TAU) * r * mix(.30, e(u), v), high + .004 * np.sin(np.pi * v)), N, 12, lambda u, v: tuple(q * (.90 + .10 * ring(v)) for q in hue("#e9b9a4", "#f4e6da", "#f8f2ea", "#efe4da")(v)), PEARL, True, .10, shut=True, uv=lambda u, v: (u, v * .4))
    n.sheet(lambda u, v: (np.cos(u * TAU) * r * .30 * mix(1, .25, v), np.sin(u * TAU) * r * .30 * mix(1, .25, v), high - .030 * np.sin(v * np.pi / 2)), 48, 6, SEAFOAM, PEARL, False, .12, shut=True, glow=lit(TIDE, lambda u, v: .05 + .45 * v ** 2)); n.sheet(lambda u, v: (np.cos(u * TAU) * r * .29 * v, np.sin(u * TAU) * r * .29 * v, high - .006 + .0012 * np.sin(v * 40)), 40, 8, lin("#bff2ea"), GLASS, False, .02, shut=True); n.tube([[np.cos(a) * r * .30, np.sin(a) * r * .30, high + .002] for a in np.linspace(0, TAU, 49)], .007, 7, MILK, PEARL, .14)
    drop(n, (0, 0, high + .135), .036, AMBER, 2.4, 1.3, 10); lamp_at(n, (0, 0, high + .20), 2.6, .06); g = np.linspace(0, 1, 9)
    for a in np.arange(5) * TAU / 5: n.tube(np.stack([np.cos(a) * .030 * np.sin(g * np.pi) ** .6 + np.cos(a + 1.5) * .02 * g, np.sin(a) * .030 * np.sin(g * np.pi) ** .6 + np.sin(a + 1.5) * .02 * g, high + .085 - .075 * g], -1), np.linspace(.0035, .0015, 9), 4, HONEY, GLOW, glow=HONEY * 1.0)
    if laid:
        for i in range(3): a = .4 + i * TAU / 3 + .42; cupshell(n, (np.cos(a) * r * .80, np.sin(a) * r * .80, high + .003), .105, [TIDE, ROSE * .8, HONEY][(i + seed) % 3], turn=a * 2)
        for i in range(3):
            a = .4 + i * TAU / 3; p = (np.cos(a) * r * .66, np.sin(a) * r * .66, high + .004); n.push(p, a + 1.57); scallop(n, .088, .022, [NACRE, SEAFOAM, BLUSH][(i + seed) % 3]); n.pop(); p = np.array(p) + [0, 0, .014]; k = (i + seed) % 3
            if k == 0: [lantern(n, p + [np.cos(b) * .034, np.sin(b) * .034, 0], .025, "ember") for b in (0, 2.1, 4.2)]
            elif k == 1: starpod(n, p + [.022, 0, 0], .036, "rose"); curl(n, p + [-.040, .01, 0], .026)
            else: grapes(n, p, .058)


def parasol(n, r=1.28, high=3.05, sort=0, power=15.):
    """A bell of light that floats over a table like a jellyfish: nothing holds it."""
    c = [hue("#fff0e2", "#f9d9c6", "#f1bdb0"), hue("#f2fff9", "#cfeee6", "#a3d8d6")][sort]; m = 12; ribs = lambda u: np.abs(np.sin(u * np.pi * m)); f = lambda u, v, o=0.: (np.cos(u * TAU) * (r * np.sin(v * 1.6) ** .9 * (1 + .035 * ribs(u) * v) + o), np.sin(u * TAU) * (r * np.sin(v * 1.6) ** .9 * (1 + .035 * ribs(u) * v) + o), high + r * (.40 * np.cos(v * 1.72) - .40) + .05 * ribs(u) * v + o)
    n.sheet(lambda u, v: f(u, v, .014), m * 10, 18, lambda u, v: tuple(q * (.82 + .18 * ribs(u)) for q in c(v)), PEARL, True, .22, shut=True, glow=lambda u, v: tuple(q * .10 * np.exp(-v) for q in c(.4 + 0 * v)), uv=lambda u, v: (u, v))
    n.sheet(lambda u, v: f(u, v, -.014), m * 10, 18, lambda u, v: tuple(q * (.7 + .3 * ribs(u)) for q in c(v)), SHELL, False, .45, shut=True, glow=lambda u, v: tuple(a * (.20 + .60 * np.exp(-v * 2.2)) * (.72 + .28 * ribs(u)) for a in AMBER)); u = np.linspace(0, 1, m * 10 + 1); n.tube(np.stack(f(u, np.ones(len(u))), -1), .020, 7, MILK, PEARL, .15)
    for i in range(m): t = np.linspace(.05, 1, 14); n.tube(np.stack(f(np.full(14, i / m), t, -.018), -1), .008, 5, HONEY, GLOW, glow=np.stack([HONEY * k for k in np.repeat(.9 * (1 - t) + .15, 6)]))
    for i in range(m * 2):
        s = np.array(f(np.array((i + .5) / (m * 2)), np.array(1.))); l = .22 + .16 * ((i * 7) % 5) / 5; t = np.linspace(0, 1, 7); n.tube(s + np.stack([.015 * np.sin(t * 6 + i), .015 * np.cos(t * 5 + i), -l * t], -1), np.linspace(.006, .003, 7), 4, mix(MILK, np.array(c(1.)), .4), LEAF, .3, sway=t * .5)
        if i % 2: drop(n, s - [0, 0, l], .016, HONEY, 2.6, fine=5)
    for i in range(6):
        a = i * TAU / 6; g = np.linspace(0, 1, 16); l = .62; w = .05; n.sheet(lambda u, v: (np.cos(a + v * 1.4) * (.10 + .10 * np.sin(v * 5)) - np.sin(a) * (u - .5) * 2 * w * (1 - v * .7) * np.cos(v * 9), np.sin(a + v * 1.4) * (.10 + .10 * np.sin(v * 5)) + np.cos(a) * (u - .5) * 2 * w * (1 - v * .7) * np.cos(v * 9), high - .16 - l * v), 2, 18, lambda u, v: c(.3 + .5 * v), LEAF, False, .3, glow=lambda u, v: tuple(q * .35 * (1 - v) for q in AMBER), sway=lambda u, v: v * .5, uv=lambda u, v: (1.02 + 0 * u, .02 + 0 * v))
    drop(n, (0, 0, high - .26), .085, AMBER, 2.4, 1.2, 12); lamp_at(n, (0, 0, high - .30), power, .14)


def nook(n, seats=3, roof=True, seed=0, sort=None):
    """A table with its seats, and a bell of light over it."""
    table(n, seed=seed); stop(n, (0, 0, .50))
    for j in range(seats): a = j * TAU / seats + .4; n.push((np.cos(a) * .82, np.sin(a) * .82, 0), a + np.pi / 2); seat(n, sort=(seed if sort is None else sort)); stop(n, (0, 0, .24)); n.pop()
    if roof: parasol(n, sort=seed % 2)


# ---------------------------------------------------------------- lights and beds
def hangbell(n, tip, power=44., k=1.):
    """The bell with its light and its threads, as it hangs from the end of a stem."""
    n.push(np.array(tip, float) - [0, 0, .06], 0., k); m = 8; bell = lambda u, v, o=0.: (np.cos(u * TAU) * (.255 * np.sin(v * 1.75) ** .75 * (1 + .05 * np.cos(u * TAU * m) * v ** 2) + o), np.sin(u * TAU) * (.255 * np.sin(v * 1.75) ** .75 * (1 + .05 * np.cos(u * TAU * m) * v ** 2) + o), -.30 * v ** 1.6 - .03 * np.cos(u * TAU * m) * v ** 4 + o)
    n.sheet(lambda u, v: bell(u, v), m * 8, 14, lambda u, v: hue("#f4e2d2", "#ffd9b8", "#ffc9a4")(v), SHELL, True, .3, shut=True, glow=lambda u, v: tuple(q * (.35 + 1.0 * v ** 1.5) * (.8 + .2 * np.cos(u * TAU * m)) for q in AMBER)); n.sheet(lambda u, v: bell(u, v, -.008), m * 8, 10, MILK, SHELL, False, .3, shut=True, glow=AMBER * 1.4); u = np.linspace(0, 1, m * 8 + 1); n.tube(np.stack(bell(u, np.ones(len(u))), -1), .011, 6, MILK, PEARL, .15)
    drop(n, (0, 0, -.22), .085, np.array([1., .76, .46]), 2.6, 1.1, 12); lamp_at(n, (0, 0, -.30), power, .22); c = hue("#ffe9d2", "#f1a59a", "#d9677a")
    for i in range(10):
        a = i * TAU / 10; s = np.array(bell(np.array(i / 10), np.array(.97))); l = .34 + .22 * ((i * 3) % 4) / 4; g = np.linspace(0, 1, 9); n.tube(s + np.stack([.02 * np.sin(g * 7 + i) - np.cos(a) * .05 * g, .02 * np.cos(g * 6 + i) - np.sin(a) * .05 * g, -l * g], -1), np.linspace(.007, .003, 9), 5, np.array(c(.4)), LEAF, .3, sway=g * .5)
        if i % 2: drop(n, s + [-np.cos(a) * .05 + .02 * np.sin(7 + i), -np.sin(a) * .05 + .02 * np.cos(6 + i), -l], .015, HONEY, 2.8, fine=5)
    n.pop()


def seabell(n, high=4.0, power=44., turn=0., dye=NACRE):
    """A light for a way: two strands grown round each other out of a foot of coral, that bend over; from their end hangs a bell with a light in it, threads below."""
    n.push((0, 0, 0), turn); stop(n, (0, 0, .24)); h = high; line = way((.02, 0, -.02), (-.10, 0, h * .24), (-.10, 0, h * .50), (.02, 0, h * .76), (.34, 0, h * .955), (.72, 0, h * .985), (1.00, 0, h * .90), (1.02, 0, h * .80), many=240); d = unit(np.gradient(line, axis=0)); aside = np.array([0, 1., 0]); over = np.cross(d, aside); t = np.linspace(0, 1, 240); wide = .085 * np.sin(np.pi * np.clip(t * 1.02 + .10, 0, 1)) ** .8 * (1 - .45 * t); tone = hue("#dba493", "#f2dccd", "#fbf6ef", "#f6ddd0")
    for o in range(3):
        w = o * TAU / 3 + t * 15; m0 = len(n.parts); n.tube(line + (aside * np.cos(w)[:, None] + over * np.sin(w)[:, None]) * wide[:, None], np.interp(t, [0, .04, .5, 1], [.055, .044, .032, .012]) * (1 + .30 * grew(t, 46)), 11, dye, PEARL, .2); n.parts[m0]["dye"] = np.repeat(np.stack(tone(t), -1) * (.62 + .38 * grew(t, 46))[:, None], 12, 0).astype("f")
    for b in range(16): v = .05 + b * .052; g = int(v * 239); w = b * 2.4; o = aside * np.cos(w) + over[g] * np.sin(w); branch(n, line[g] + o * (wide[g] + .02), o + [0, 0, .7], .055 * (1.25 - v), .011 * (1.2 - .5 * v), mix(dye, BLUSH, .45), MILK, 2 if b % 3 else 1, fine=5)
    k = np.linspace(.05, .97, 60); q = np.stack([np.interp(k, t, line[:, c]) for c in range(3)], -1); n.tube(q, .015, 6, TIDE, GLOW, glow=np.stack([mix(TIDE, AMBER, smooth(.3, 1., a)) * 1.7 for a in np.repeat(k, 7)])); x, z = line[:, 0], line[:, 2]
    for i in range(7): a = i * TAU / 7; q = way((np.cos(a) * .05, np.sin(a) * .05, .30), (np.cos(a + .3) * .13, np.sin(a + .3) * .13, .12), (np.cos(a + .5) * .27, np.sin(a + .5) * .27, .015), many=10); n.tube(q, np.linspace(.040, .020, 10), 8, mix(dye, BLUSH, .4), PEARL, .25); branch(n, q[6], [np.cos(a + .4), np.sin(a + .4), 1.1], .07, .014, mix(dye, BLUSH, .5), MILK, 2)
    hangbell(n, (x[-1], 0, z[-1]), power); n.pop()


def twinbell(n, high=4.1, power=34., dye=NACRE):
    """The light of the squares: two stems out of one foot that wind round each other, part, and bend over to either side, a bell at the end of each. As high and wide as the lamp of two arms it stands for."""
    stop(n, (0, 0, .24)); t = np.linspace(0, 1, 200); tone = hue("#dba493", "#f2dccd", "#fbf6ef", "#f6ddd0")
    for s in (-1, 1):
        w = np.linspace(0, 1, 30); a = 1.3 + w * 7.2 + (0 if s > 0 else np.pi); up = np.stack([np.cos(a) * .085 * (1.25 - .5 * w), np.sin(a) * .085 * (1.25 - .5 * w), w * high * .60], -1); h = high * (.985 if s > 0 else .93); line = way(*up[::3], (s * .10, up[-1][1] * .5, high * .68), (s * .26, 0, h * .90), (s * .48, 0, h * .985), (s * .66, 0, h * .955), (s * .70, 0, h * .885), many=200)
        d = unit(np.gradient(line, axis=0)); aside = unit(np.cross(d, [.2, .9, .1])); over = np.cross(d, aside); wide = .036 * (1 - .55 * t)
        for o in range(2):
            q = o * np.pi + t * 34; m0 = len(n.parts); n.tube(line + (aside * np.cos(q)[:, None] + over * np.sin(q)[:, None]) * wide[:, None], np.interp(t, [0, .05, .5, 1], [.060, .044, .032, .012]) * (1 + .28 * grew(t, 40)), 10, dye, PEARL, .2); n.parts[m0]["dye"] = np.repeat(np.stack(tone(t), -1) * (.62 + .38 * grew(t, 40))[:, None], 11, 0).astype("f")
        k = np.linspace(.03, .98, 60); q = np.stack([np.interp(k, t, line[:, c]) for c in range(3)], -1); n.tube(q + np.stack([np.cos(k * 40), np.sin(k * 40), 0 * k], -1) * .030, .010, 5, TIDE, GLOW, glow=np.stack([mix(TIDE, AMBER, smooth(.3, 1., a)) * 1.6 for a in np.repeat(k, 6)]))
        for b in range(9): v = .06 + b * .085; g = int(v * 199); w = b * 2.4 + s; o = aside[g] * np.cos(w) + over[g] * np.sin(w); branch(n, line[g] + o * (wide[g] + .02), o + [0, 0, .7], .055 * (1.25 - v), .011 * (1.2 - .5 * v), mix(dye, BLUSH, .45), MILK, 2 if b % 3 else 1, fine=5)
        hangbell(n, line[-1], power, .92)
    for i in range(7): a = i * TAU / 7; q = way((np.cos(a) * .05, np.sin(a) * .05, .34), (np.cos(a + .3) * .13, np.sin(a + .3) * .13, .13), (np.cos(a + .5) * .27, np.sin(a + .5) * .27, .015), many=10); n.tube(q, np.linspace(.042, .020, 10), 8, mix(dye, BLUSH, .4), PEARL, .25); branch(n, q[6], [np.cos(a + .4), np.sin(a + .4), 1.1], .07, .014, mix(dye, BLUSH, .5), MILK, 2)


def pillar(n, high=4.9, r=.215, top=.80, deep=.86, seed=0):
    """What carries a balcony: a trunk of seven strands grown together, turning as they rise, that opens above into folds like the underside of a bell, warm light between them, and stands on a foot of coral. `deep`: how far the head reaches along y, against x."""
    m = 7; turn = lambda v: v * 1.9 + seed; w = lambda v: np.clip((v - .70) / .30, 0, 1); lobe = lambda u, v: np.abs(np.cos((u * TAU + turn(v)) * m / 2)); fold = lambda u, v: np.abs(np.cos((u * TAU + turn(v)) * m * 1.5))
    def f(u, v): k = w(v) ** 2.3; q = r * (.80 + .34 * lobe(u, v) ** .7 + .55 * np.exp(-v / .035) + .05 * grew(v, 26)) * (1 - .12 * np.sin(np.pi * v)) * (1 - k) + k * (top * (.90 + .10 * lobe(u, v)) - .05 * fold(u, v)); a = u * TAU; return np.cos(a) * q, np.sin(a) * q * mix(1, deep, k), high * v
    e = lambda v: mix(v, 1 - (1 - v) ** 1.7, .55)   # (more rows where it opens)
    tone = hue("#c98a78", "#eccdbd", "#fbf4ec", "#f6e2d6", "#ffe9d2"); n.sheet(lambda u, v: f(u, e(v)), m * 14, 84, lambda u, v: tuple(c * (.60 + .40 * lobe(u, e(v)) ** .6) * (.70 + .30 * grew(e(v), 26)) for c in tone(e(v))), PEARL, False, .2, shut=True, glow=lambda u, v: tuple(c * (.02 + .85 * smooth(.02, .75, w(e(v))) * (1 - .55 * fold(u, e(v)))) for c in AMBER))
    for i in range(m):   # (a thread of light in every second groove, brightest at the foot)
        if i % 2: continue
        k = np.linspace(.03, .74, 46); a = ((i + .5) * TAU / m - turn(k)) / TAU; n.tube(np.stack(f(a, k), -1) * [.97, .97, 1], .010, 5, TIDE, GLOW, glow=np.stack([mix(TIDE, AMBER, smooth(.45, .74, q)) * (1.7 - 1.0 * q) for q in np.repeat(k, 6)]))
    for i in range(9): a = i * TAU / 9 + .2; q = way((np.cos(a) * r * .9, np.sin(a) * r * .9, .42), (np.cos(a + .2) * r * 1.35, np.sin(a + .2) * r * 1.35, .16), (np.cos(a + .45) * (r + .19), np.sin(a + .45) * (r + .19), .012), many=9); n.tube(q, np.linspace(.050, .022, 9), 8, mix(NACRE, BLUSH, .4), PEARL, .25); branch(n, q[4], [np.cos(a), np.sin(a), 1.3], .10 + .05 * (i % 3), .016, mix(NACRE, BLUSH, .55), MILK, 2)
    lamp_at(n, (0, 0, high - .55), 9., .5)


def clambed(n, long, wide, high=.42, lobes=None):
    """A bed for plants: the lip of a giant shell, folded all round, a line of living light in its folds. Gives how high its earth lies."""
    c = max(0, long / 2 - wide / 2); r = wide / 2; m = lobes or int(2 * (np.pi * r + 2 * c) / .36); q = lambda u, d: (np.cos(u * TAU) * d, np.sin(u * TAU) * d + np.sign(np.sin(u * TAU)) * c * np.minimum(1, np.abs(np.sin(u * TAU)) * 6)); around = np.linspace(0, 1, 721); X, Y = q(around, r); s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(X), np.diff(Y)))]); s = s / s[-1]; U = lambda u: np.interp(u % 1.0000001, s, around)
    f = lambda u: .5 + .5 * np.cos(u * TAU * m); g = lambda u, v, o=0.: (*q(U(u), r - .10 + (.13 * v ** 1.8 + .095 * f(u) * v ** 1.1 + .016 * grew(v + .05 * f(u), 5) * f(u)) + o), high * (np.sin(v * np.pi / 2) ** 1.2) + .035 * f(u) * v ** 4); N = m * 9; c2 = hue("#b8776a", "#e9c3b0", "#f6ece2", "#fffaf2")
    n.sheet(lambda u, v: g(u, v), N, 30, lambda u, v: tuple(k * (.66 + .34 * f(u)) * (.80 + .20 * grew(v + .05 * f(u), 5)) for k in c2(v)), PEARL, False, .2, shut=True, uv=lambda u, v: (u * long * 2, v * high), glow=lambda u, v: tuple(k * .11 * (1 - f(u)) ** 2 * np.exp(-((v - .12) / .20) ** 2) for k in TIDE)); u = np.linspace(0, 1, N + 1); n.tube(np.stack(g(u, np.ones(N + 1), -.012), -1), .016, 8, MILK, PEARL, .14); n.sheet(lambda u, v: g(u, 1 - .35 * v, -.028), N, 5, MILK, PEARL, False, .2, shut=True); n.sheet(lambda u, v: (*q(U(u), (r - .115) * v), high - .09 + .04 * (1 - v)), 60, 6, lin("#16282c"), CLAY, True, .9, shut=True)
    n.sheet(lambda u, v: (*q(U(u), r - .075 + .03 * v), .010 + 0 * u), N, 1, TIDE, GLOW, True, glow=TIDE * 1.5, shut=True); stop(n, (0, -c, 0, c, r + .10)); return high - .07


def garden(n, long, wide, rich=1., sorts=("jade", "rose", "deep"), light=True):
    """Such a bed with what the Liss let grow in it."""
    z = clambed(n, long, wide); r = n.r; m = max(2, int(long / (wide * .62)))
    for i in range(m):
        y = ((i + .5) / m - .5) * (long - wide * .45); k = (i + int(long * 10)) % 4; x = r.uniform(-.12, .12) * wide; s = min(1., wide)
        if k == 0: plume(n, (x, y, z), 1.0 * s, int(10 * rich) + 2, sorts[0])
        elif k == 1: bush(n, (x, y, z - .05), .44 * s, .42 * s, int(24 * rich), sorts[1], sorts[0], share=.2)
        elif k == 2: bush(n, (x, y, z - .05), .50 * s, .36 * s, int(28 * rich), sorts[0], sorts[2], share=.3)
        else: plume(n, (x, y, z), .8 * s, int(9 * rich) + 2, sorts[2])
        for o in (-1, 1): bush(n, (o * wide * .31, y + r.uniform(-.2, .2), z - .04), .20, .16, int(9 * rich) + 2, sorts[(i + (o > 0)) % 3])
        k = 3; p = np.stack([r.uniform(-.34, .34, k) * wide, y + r.uniform(-.3, .3, k), z + r.uniform(.20, .55, k)], -1); [n.tube([[a, b, z - .02], [a * .97, b, c]], .004, 4, lin(LEAVES["jade"][2]), LEAF, .4, sway=.08) for a, b, c in p]; dishes(n, p, np.stack([p[:, 0], r.uniform(-.5, .5, k), np.full(k, .9)], -1), .060, sorts[1])
    if light: [lamp_at(n, (o * wide * .36, y, z + .25), 2.4, .08) for y in np.linspace(-long * .32, long * .32, max(1, int(long / 1.2))) for o in (-1, 1)]


# ---------------------------------------------------------------- the inside of a shop
def mouth(s, w, h, p=.78):
    a = np.pi * (1 - s); c, q = np.cos(a), np.sin(a); return w * np.sign(c) * np.abs(c) ** p, h * np.maximum(q, 0) ** p


REEF = dict(food=("#123c42", "#2b7a7c", "#86cfc4", "#eafaf2"), jewels=("#16264a", "#345a94", "#93bfe0", "#f1f8fb"), vases=("#5a2230", "#b0566a", "#eeb0a4", "#fff3ea"))


def comb(n, wb, hb, back, fill, cell=.60, bright=1., low=.10, seed=0, sort="food"):
    """The back of a shop: a wall of hollows like the inside of a reef, each with its own light and one thing in it. fill(n, i, r): shapes what stands at 0, 0, 0 in a hollow about r wide."""
    top = lambda x: hb * np.maximum(1 - np.abs(np.clip(x / wb, -1, 1)) ** 2.56, 0) ** .39; pearl_ = hue(*REEF[sort]); i = 0; n.sheet(lambda u, v: (mouth(u, wb * v, hb * v)[0], back + .30 - .03 * np.abs(np.sin(u * np.pi * 19)) * v, mouth(u, wb * v, hb * v)[1]), 114, 10, lambda u, v: tuple(q * (.7 + .3 * np.abs(np.sin(u * np.pi * 19))) for q in pearl_(.12 + .5 * v)), PEARL, False, .25, glow=lambda u, v: tuple(c * .70 * bright * v ** 2 * (.6 + .4 * np.abs(np.sin(u * np.pi * 19))) for c in np.array(PEACH))); rise = cell * .86
    for row in range(int(hb / rise) + 2):
        for col in range(-6, 7):
            cx, cz = (col + .5 * (row % 2)) * cell, low + (row + .5) * rise
            if cz > top(cx) - .16 or abs(cx) > wb - .10: continue
            r = cell * .355 * (.94 + .12 * np.sin(cx * 7 + cz * 5)); squash = 1.0; ang = lambda u: u * TAU
            def edge(u): a = ang(u); k = a % (np.pi / 3) - np.pi / 6; q = cell * .502 / np.cos(k); return cx + np.sin(a) * q, cz + np.cos(a) * q * (rise * 2 / np.sqrt(3) / cell)
            def f(u, v, cx=cx, cz=cz, r=r):
                a = ang(u); ex, ez = edge(u); o = r * (1 + .05 * np.cos(a * 6 + cx)); ix, iz = cx + np.sin(a) * o, cz + np.cos(a) * o; k = np.clip(v / .36, 0, 1); x, z = mix(ex, ix, k ** .8), mix(ez, iz, k ** .8); y = back - .05 * np.sin(k * np.pi * .5) ** .7 * 1.0; g = np.clip((v - .36) / .64, 0, 1); s = np.cos(g * np.pi / 2) ** .55; x = np.where(v > .36, cx + np.sin(a) * o * s, x); z = np.where(v > .36, cz + np.maximum(np.cos(a) * o * s, -r * .62), z); y = np.where(v > .36, back - .05 + .30 * np.sin(g * np.pi / 2) ** .8, y); z = np.clip(z, .0, None); m = top(x) - .01; return x, y, np.minimum(z, m)
            deep_ = [hue("#f0d2c0", "#7a4a4a", "#3b2430"), hue("#d9ece6", "#2f6a70", "#123640"), hue("#f4dcc4", "#8a5a3c", "#40241c")][int(abs(cx * 7 + cz * 17)) % 3]
            hot = lambda u, v: np.where(v > .36, 1, 0) * (.05 + .75 * np.clip((np.cos(ang(u)) + .35) / 1.35, 0, 1) ** 1.5 * np.exp(-((v - .50) / .12) ** 2)) * bright
            tone = [AMBER, AMBER, mix(TIDE, np.ones(3) * .7, .25), AMBER, ROSE * .8 + .1][int(abs(cx * 13 + cz * 29 + seed)) % 5]
            n.sheet(f, 36, 16, lambda u, v: tuple(np.where(v > .40, a, b) for a, b in zip(deep_(v), pearl_(.18 + 1.95 * np.clip(v, 0, .40)))), PEARL, True, .22, shut=True, glow=lambda u, v: tuple(c * hot(u, v) for c in tone)); a = np.linspace(0, TAU, 37); o = r * 1.01 * (1 + .05 * np.cos(a * 6 + cx)); rim = np.stack([cx + np.sin(a) * o, np.full(37, back - .052), cz + np.cos(a) * o], -1)
            if (rim[:, 2] < top(rim[:, 0]) - .02).all() and cz - r > 0: n.tube(rim, .010, 6, MILK, PEARL, .14); n.push((cx, back + .09, cz - r * .62)); (cz > .78 or low > .2) and fill(n, i, r * 1.12); n.pop(); lamp_at(n, (cx, back + .02, cz + r * .55), .8 * bright, .04, PEACH); i += 1
    return i


def ware(kind):
    """What stands in the hollows: vessels, jewels, or food."""
    def pot(n, i, r):
        h = r * (1.05 + .35 * ((i * 7) % 3) / 2); q = r * .34; s = ["jade", "rose", "ivory", "deep", "ember"][(i * 3) % 5]; c = hue(*LEAVES[s]); k = i % 4
        if k == 0: n.sheet(lambda u, v: (np.cos(u * TAU + v * 2.4) * q * (.55 + .75 * np.sin(v * 2.6) ** 1.2 * (1 - .3 * v)) * (1 + .09 * np.cos(u * TAU * 7)), np.sin(u * TAU + v * 2.4) * q * (.55 + .75 * np.sin(v * 2.6) ** 1.2 * (1 - .3 * v)) * (1 + .09 * np.cos(u * TAU * 7)), h * v), 42, 14, lambda u, v: tuple(a * (.8 + .2 * np.cos(u * TAU * 7)) for a in c(.35 + .55 * v)), PEARL, False, .14, shut=True)
        elif k == 1: n.lathe([(0, q * .7), (.02, q * .8), (h * .25, q * .35), (h * .30, q * .5), (h * .62, q * 1.0), (h * .85, q * .75), (h, q * .85)], 26, SEAFOAM, GLASS, rough=.04, evened=16); n.lathe([(h * .30, q * .4), (h * .60, q * .9), (h * .72, q * .86), (h * .72, 0)], 24, TIDE, GLOW, glow=[TIDE * .9, ROSE * .8, HONEY * .9][i % 3], evened=10)
        elif k == 2: curl(n, (0, 0, .0), r * .62, s, i)
        else: [n.tube(way((np.cos(a) * q * .5, np.sin(a) * q * .5, 0), (np.cos(a + .9) * q * .9, np.sin(a + .9) * q * .9, h * .4), (np.cos(a + 1.7) * q * .4, np.sin(a + 1.7) * q * .4, h * .72), (np.cos(a + 2.2) * q * .8, np.sin(a + 2.2) * q * .8, h), many=12), np.linspace(.014, .007, 12), 6, c(.7), PEARL, .2) for a in np.arange(5) * TAU / 5]; drop(n, (0, 0, h * .45), q * .42, [HONEY, TIDE, ROSE][i % 3], 1.7)
    def gem(n, i, r):
        k = i % 4; c = [TIDE, ROSE, HONEY, np.array([.25, .45, 1.])][(i * 3) % 4]
        if k == 0: a = np.linspace(-2.5, 2.5, 30); pearls(n, np.stack([np.sin(a) * r * .52, -.03 - .02 * np.cos(a), r * .62 - np.cos(a) * r * .50], -1), r * .058); drop(n, (0, -.06, r * .02), r * .10, c, 1.8)
        elif k == 1: branch(n, (0, 0, 0), (0, 0, 1), r * .42, r * .045, lin("#c9604f"), MILK, 3, .7, 6); [drop(n, (o * r * .3, -.03, r * (.62 + .2 * abs(o))), r * .06, c, 2.) for o in (-1, 0, 1)]
        elif k == 2: a = np.linspace(0, TAU, 40); [n.tube(np.stack([np.cos(a) * r * (.44 - .10 * j), np.sin(a) * r * .16 * (1 + j), r * .60 + np.sin(a + j * 2) * r * (.44 - .10 * j)], -1), r * .028, 7, [NACRE, BLUSH, SEAFOAM][j], PEARL, .12) for j in range(3)]; drop(n, (0, 0, r * .56), r * .13, c, 2.)
        else: scallop(n, r * .48, r * .16, SEAFOAM); n.ball((0, -.02, r * .28), r * .17, MILK, PEARL, 12, .06, glow=c * .20)
    def food(n, i, r):
        k = i % 5; scallop(n, r * .52, r * .14, [NACRE, SEAFOAM, BLUSH][i % 3]); z = r * .06
        if k == 0: [lantern(n, (np.cos(a) * r * .23, np.sin(a) * r * .20, z), r * .16, ["ember", "rose"][i % 2]) for a in (0, 2.1, 4.2)]; lantern(n, (0, 0, z + r * .26), r * .16, "ember")
        elif k == 1: [starpod(n, (a * r * .24, .01, z), r * .21, ["deep", "jade"][i % 2], a) for a in (-1, 1)]; starpod(n, (0, 0, z + r * .18), r * .20, "rose")
        elif k == 2: [rolls(n, (np.cos(a) * r * .24, np.sin(a) * r * .2, z), r * .20, "jade", a) for a in (0.3, 2.3, 4.4)]
        elif k == 3: grapes(n, (0, 0, z), r * .38, 20, ["jade", "rose"][i % 2])
        else: [curl(n, (a * r * .24, 0, z), r * .24, "ivory", a) for a in (-1, 1)]
    return dict(vases=pot, jewels=gem, food=food)[kind]


def spring(n, r=.30, high=.95, colour=TIDE):
    """Where the drink comes from: water that stands up by itself out of a shell, a light in it."""
    scallop(n, r, r * .4, SEAFOAM, 13, .016); c = np.asarray(colour)
    for i in range(3): a = i * TAU / 3; t = np.linspace(0, 1, 26); w = a + t * 5; q = r * (.30 * (1 - t) ** .6 * (1 - .4 * np.sin(t * np.pi)) + .16 * np.sin(np.pi * t) ** 2); n.tube(np.stack([np.cos(w) * q, np.sin(w) * q, .04 + high * t ** .9], -1), r * .10 * (1 - t) ** .5 * (1 + .15 * np.sin(t * 26 + i)) + .004, 9, lin("#c8fff4"), GLASS, .02)
    for i in range(9): t = (i + .5) / 9; drop(n, (np.cos(i * 2.4) * r * .16, np.sin(i * 2.4) * r * .16, .05 + high * t), .020 * (1.3 - t), c, 1.8, 1.2, 5)
    n.sheet(lambda u, v: (np.cos(u * TAU) * r * .80 * v, np.sin(u * TAU) * r * .80 * v - r * .02, r * .24 + .006 * np.sin(v * 24)), 36, 8, c, PEARL, True, .04, shut=True, glow=lambda u, v: tuple(q * (.12 + .5 * np.exp(-v * 3)) for q in c))


def floats(n, at, r=.13, sort=0):
    """A small bell of light that hangs over a counter from nothing."""
    x, y, z = at; m = 7; c = [AMBER, mix(TIDE, np.ones(3), .3), mix(ROSE, AMBER, .5)][sort % 3]; f = lambda u, v, o=0.: (x + np.cos(u * TAU) * (r * np.sin(v * 1.8) ** .8 * (1 + .06 * np.cos(u * TAU * m) * v ** 2) + o), y + np.sin(u * TAU) * (r * np.sin(v * 1.8) ** .8 * (1 + .06 * np.cos(u * TAU * m) * v ** 2) + o), z + r * (.7 - 1.1 * v ** 1.7) + o); n.sheet(lambda u, v: f(u, v), 42, 10, hue("#fff2e2", "#ffd9bd")(.5), SHELL, True, .3, shut=True, glow=lambda u, v: tuple(q * (.30 + .9 * v ** 1.5) * (.8 + .2 * np.cos(u * TAU * m)) for q in c)); n.sheet(lambda u, v: f(u, v, -.006), 42, 6, MILK, SHELL, False, .3, shut=True, glow=c * 1.2); drop(n, (x, y, z - r * .1), r * .34, c, 2.4, 1.1, 8)
    for i in range(7): a = i * TAU / 7; t = np.linspace(0, 1, 8); s = np.array(f(np.array(i / 7), np.array(.97))); l = r * (1.0 + .9 * ((i * 3) % 4) / 4); n.tube(s + np.stack([.012 * np.sin(t * 7 + i) - np.cos(a) * .02 * t, .012 * np.cos(t * 6 + i) - np.sin(a) * .02 * t, -l * t], -1), np.linspace(.0045, .002, 8), 4, lin("#f0b8a4"), LEAF, .3, sway=t * .4)


def bar(n, r=2.35, a=(-1.05, 1.05), at=(0, 1.75), high=1.02, bright=1.):
    """The counter: the lip of a giant shell bent round whoever serves, in deep folds; light rises in the folds, its top is one smooth sheet of pearl. Gives top(w, q): a spot on it."""
    x0, y0 = at; f = lambda w, q: (x0 + np.sin(w) * q, y0 - np.cos(w) * q); A = lambda u: mix(a[0], a[1], u); m = max(7, int((a[1] - a[0]) * r / .27)); N = m * 12; fold = lambda u: .5 + .5 * np.cos(u * TAU * m); q = lambda u, v: r - .11 + .12 * v ** 2.2 + .085 * fold(u) ** .8 * (.25 + .75 * v ** 1.5) + .010 * grew(v + .035 * fold(u), 9) * (.35 + .65 * fold(u)) * smooth(0, .1, 1 - v); c = hue("#c98f82", "#ecc9bb", "#f9ece3", "#fffaf4")
    n.sheet(lambda u, v: (*f(A(u), q(u, v)), (high - .035) * v), N, 56, lambda u, v: tuple(k * (.62 + .38 * fold(u)) * (.90 + .10 * grew(v + .035 * fold(u), 9)) for k in c(v)), PEARL, False, .18, uv=lambda u, v: (u * r * 2, v * high), glow=lambda u, v: tuple(k * bright * (.02 + .75 * (1 - fold(u)) ** 2.5 * np.exp(-v * 2.1) + .30 * np.exp(-((v - 1) / .10) ** 2)) for k in np.array([1., .72, .50])))
    rim = lambda u: q(u, 1.) + .012; w = np.linspace(0, 1, N + 1); n.tube(np.stack([*f(A(w), rim(w)), np.full(N + 1, high - .002)], -1), .030, 10, MILK, PEARL, .12); line = lambda v: .5 + .5 * np.sin(v * 38)
    n.sheet(lambda u, v: (*f(A(u), mix(rim(u), r - .93, v)), high + .026 - .012 * np.exp(-v * 30) + .003 * np.sin(np.pi * v)), N, 16, lambda u, v: tuple(k * (.90 + .10 * line(v + .02 * np.sin(u * 9))) for k in hue("#f8efe6", "#efd9cb", "#f6ebe1", "#dcefe8")(v)), PEARL, False, .08, uv=lambda u, v: (u * r * 2, v))
    n.sheet(lambda u, v: (*f(A(u), r - .93), mix(0, high + .02, v)), 40, 6, lin("#d9b7a4"), PEARL, True, .3)
    for e in (0, 1): n.sheet(lambda u, v: (*f(a[e], mix(r - .93, q(float(e), v), u)), (high + .02) * v), 8, 8, NACRE, PEARL, bool(e), .25)
    n.tube(np.stack([*f(A(w), q(w, .02) + .012), np.full(N + 1, .014)], -1), .010, 5, TIDE, GLOW, glow=TIDE * 1.8); return lambda w, o=-.35: np.array([*f(w, r + o), high + .032])


def spread(n, top, kind, a=(-.9, .9)):
    """What lies on a counter to be looked at from close by."""
    w = lambda k: mix(a[0], a[1], k)
    if kind == "food":
        for i, k in enumerate((.03, .17, .31, .72, .86, .98)):
            p = top(w(k), -.30); n.push(p); scallop(n, .155, .055, [NACRE, SEAFOAM, BLUSH][i % 3], 13, .012); z = .022
            if i == 0: [lantern(n, (np.cos(b) * .075 * (j > 0), np.sin(b) * .075 * (j > 0), z + (j == 0) * .035), .042, "ember") for j, b in enumerate(np.arange(7) * TAU / 6)]
            elif i == 1: [starpod(n, (np.cos(b) * .06, np.sin(b) * .06, z), .058, ["deep", "rose", "jade"][j], b) for j, b in enumerate((.3, 2.4, 4.5))]; starpod(n, (0, 0, z + .05), .055, "ember", .4)
            elif i == 2: [rolls(n, (np.cos(b) * .072, np.sin(b) * .072, z), .046, "jade", b) for b in np.arange(5) * TAU / 5]; rolls(n, (0, 0, z + .012), .050, "deep")
            elif i == 3: grapes(n, (-.02, -.03, z), .095, 38, "jade"); grapes(n, (.02, .055, z), .080, 26, "rose")
            elif i == 4: [curl(n, (np.cos(b) * .065, np.sin(b) * .065, z), .055, ["ivory", "rose"][j % 2], b) for j, b in enumerate(np.arange(4) * TAU / 4)]
            else: [lantern(n, (np.cos(b) * .068, np.sin(b) * .068, z), .050, "rose") for b in np.arange(5) * TAU / 5]
            n.pop()
        for i, k in enumerate((.10, .24, .79, .92)): p = top(w(k), -.13); roe(n, p, .072, ["ember", "jade", "rose", "ember"][i], i * 1.)
        n.push(top(w(.52), -.42)); spring(n, .20, .62, HONEY if False else TIDE); n.pop()
        for i, k in enumerate((.40, .44, .60, .64)): cupshell(n, top(w(k), -.20 - .10 * (i % 2)), .13, [TIDE, ROSE * .8, HONEY, TIDE][i], turn=i)
    elif kind == "jewels":
        for i, k in enumerate((.10, .32, .54, .76, .93)):
            p = top(w(k), -.34); n.push(p); n.lathe([(0, .13), (.012, .135), (.03, .11), (.05, .035), (.09, .025), (.11, .06), (.115, .10), (.12, 0)], 32, NACRE, PEARL, rough=.14, evened=20, ruffle=lambda u, v: 1 + .05 * np.cos(u * TAU * 9)); n.push((0, 0, .20)); ware("jewels")(n, i, .20); n.pop(); drop(n, (0, 0, .135), .012, TIDE, 1.6, .7, 5); n.pop()
        for k in (.21, .43, .65, .85):
            p = top(w(k), -.20); n.push(p); scallop(n, .085, .022, BLUSH, 9, .008); [n.ball((np.cos(b) * .032 * (j > 0), np.sin(b) * .032 * (j > 0), .026), .012, [MILK, BLUSH, SEAFOAM][j % 3], PEARL, 7, .06) for j, b in enumerate(np.arange(7) * TAU / 6)]; n.pop()
    else:
        for i, k in enumerate(np.linspace(.03, .97, 8)): p = top(w(k), -.30 - .14 * (i % 2)); n.push(p); ware("vases")(n, i, .27 + .05 * (i % 3)); n.pop()
        for k in (.18, .46, .74): cupshell(n, top(w(k), -.15), .12, [TIDE, HONEY, ROSE * .8][int(k * 10) % 3], turn=k * 9)


def bud(n, high=.95, colour=HONEY):
    """A low light for a landing: three horns that rise out of one foot and close over a drop of light without touching it. A boat is held by it."""
    for i in range(5): a = i * TAU / 5; t = np.linspace(0, 1, 26); q = np.interp(t, [0, .12, .45, .74, 1], [.17, .085, .045, .125, .035]); q = np.convolve(np.pad(q, 2, "edge"), np.ones(5) / 5, "valid"); w = a + t * 2.6; m0 = len(n.parts); n.tube(np.stack([np.cos(w) * q, np.sin(w) * q, high * t - .01], -1), np.interp(t, [0, .1, .6, 1], [.042, .030, .019, .004]), 9, NACRE, PEARL, .18); n.parts[m0]["dye"] = np.repeat(np.stack(hue("#eec4b6", "#f8e6dc", "#fffaf2")(t), -1) * (.75 + .25 * grew(t, 12))[:, None], 10, 0).astype("f")
    drop(n, (0, 0, high * .74), .070, colour, 2.3, 1.3, 10); lamp_at(n, (0, 0, high * 1.05), 5., .1); stop(n, (0, 0, .2))
