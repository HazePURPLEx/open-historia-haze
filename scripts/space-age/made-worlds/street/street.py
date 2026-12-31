# Open Historia — made worlds: a shopping street of the Liss by their canal, at dusk (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# What stands in it and where. x to the right, y ahead (the street runs along it), z up; he stands at 0, 0. The aim: docs/design/races/cities/pictures/liss-3-shopping-street.jpg. bake.py draws it or works its light out.
import numpy as np
from clay import *
import grown as G
from grown import *
from grown import LAMPS, STOPS   # (one list for both)

IVORY, WHITE, MARBLE, GOLDEN = lin("#efe3cf"), lin("#f3efe8"), lin("#efe9e4"), lin("#e0a33e")
WARM, SOFT, TEAL = np.array([1., .56, .24]), np.array([1., .69, .385]), np.array([.05, .85, .80])
TEALWALL = lin("#0d3a3e"); WATER = -1.2; LEAFY = [lin(h) for h in ("#4a8a34", "#5fa53c", "#84c24c", "#3b7a2e")]; PINK = [lin(h) for h in ("#d02a86", "#e0479c", "#b51f78")]; ROSY = lin("#ff7f8e")
OPEN, LONG = 2.9, 66.   # where the parapet by the water stands, and how long the street is
FLOOD, LIT = np.array([.075, .062, .055]), np.array([.17, .16, .17])   # what lamps below throw up white walls far off, and what makes ships stand out white

def ember(x, k=1.): return tuple(c * k * mix(a, 1., x) for c, a in zip(SOFT * [1.04, .96, .86], (.92, .70, .42)))   # the light of lamps hidden behind a shell: pale where it is bright (x 1), amber where it ends (0)


# ---------------------------------------------------------------- plants
def vines(n, starts, long, thick=1., bloom=0., size=.082):
    """Bands that hang from `starts`, each about so long. bloom: how much of them is rosy."""
    a = np.asarray(starts, float); w = n.r.uniform(0, 1, len(a)); rosy = w < .14 + bloom; near = n.zone == 0 and a[:, 2].min() < 3.4
    for some, sort in ((rosy, "rose"), (~rosy & (w > .88), "ivory"), (~rosy & (w <= .88), "jade")):
        if some.any(): ribbons(n, a[some], long * 1.05, sort, size * .55 + .012, .28, near)


def mound(n, at, r, high, many, size=.13, bloom=0., low=-.1):
    """A cushion of ruffled cups."""
    w = n.r.uniform(); bush(n, at, r, high * 1.1, int(np.clip(many / 9, 7 if n.zone < 2 else 5, 18 if n.zone == 0 else 11)), "rose" if bloom > .2 else "ember" if w < .10 else "deep" if w < .22 else "jade", "rose" if w > .8 else "ivory", n.zone == 0 and at[2] < 1.2)


def broad(n, at, high, many=14, dye=None, spread=.9): plume(n, at, high * .85, max(5, int(many * .55)), "jade" if n.r.uniform() < .62 else "deep", spread=.62)


def flowers(n, at, ahead, size, dye, petals=5, heart=None, sway=0.): dishes(n, at, ahead, np.max(size) * .8, "rose")


def palm(n, at, high=5., many=17, k=1., fine=1.): belltree(n, at, high * .95, ["rose", "jade", "deep", "ivory", "rose"][int(n.r.integers(0, 5))], min(k, 1.25))


# ---------------------------------------------------------------- a shop: a shell that opens to the street
def arch(s, w, h, p=.78):
    """Round the opening from the left foot (0) over the top (.5) to the right foot (1)."""
    a = np.pi * (1 - s); c, q = np.cos(a), np.sin(a); return w * np.sign(c) * np.abs(c) ** p, h * np.maximum(q, 0) ** p


def shell(n, wide=2.35, high=3.55, back=1.55, over=1.25, foot=.35, ribs=16, bright=1., lean=0.):
    """The hood: ivory outside, ribbed and lit inside, with a golden edge. Gives at(s, t, out): t from the back (0) to the rim (1)."""
    wb, hb = wide * .86, high * .84
    def at(s, t, o=0.):
        k = t ** 1.9; x0, z0 = arch(s, wb, hb); x1, z1 = arch(s, wide, high); lift = np.sin(np.pi * s) ** 1.15; y = mix(back, -over * lift + foot * (1 - lift), t); r = np.maximum(np.hypot(x1, z1), .1); return mix(x0, x1, k) + o * x1 / r + lean * k * lift, y, mix(z0, z1, k) + o * z1 / r
    N = ribs * 7
    n.sheet(lambda s, t: at(s, t, -.055 * np.abs(np.sin(np.pi * s * ribs)) ** .8 * np.sin(np.pi * np.clip(t * .94 + .06, 0, 1)) ** .5), N, 26, lambda s, t: tuple(c * (.52 + .48 * np.abs(np.sin(np.pi * s * ribs)) ** .55) for c in hue("#e08a78", "#efb9a4", "#f6ddcb", "#fbf0e2", "#fffaf2")(t)), SHELL, False, .42, glow=lambda s, t: np.multiply.outer(np.ones(1), SOFT)[0][:, None, None] * bright * (.10 + .62 * (1 - t) ** 1.6 + .10 * np.abs(np.sin(np.pi * s * ribs))) if False else ember((1 - t) ** 1.3, bright * (.060 + .46 * (1 - t) ** 1.9 + .10 * smooth(.80, 1., t)) * (.72 + .28 * np.abs(np.sin(np.pi * s * ribs)))), uv=lambda s, t: (s * ribs, t))
    thick = lambda t: .10 + .13 * np.sin(np.pi * np.clip(t, 0, 1)) ** .7; n.sheet(lambda s, t: at(s, t, thick(t) + .030 * np.abs(np.sin(np.pi * s * ribs)) ** .6 + .02 * grew(t, 7)), ribs * 7, 42, lambda s, t: tuple(c * (.70 + .30 * np.abs(np.sin(np.pi * s * ribs)) ** .6) * (.80 + .20 * grew(t, 7)) for c in hue("#c98a78", "#f0c9b6", "#fbf4ec", "#fffaf4")(t)), PEARL, True, .2)
    t = np.linspace(.02, .985, 14)
    for i in range(1, ribs): n.tube(np.stack(at(np.full(14, i / ribs), t, -.014), -1), .015, 6, lin("#f6ddcc"), PEARL, .2)
    s = np.linspace(0, 1, 73); lip = np.stack(at(s, np.ones(73), .055), -1); n.tube(lip, .085, 12, NACRE, PEARL, .16); n.tube(np.stack(at(s, np.ones(73) * 1.0, .005), -1) + [0, -.035, 0], .050, 10, lin("#f3cdb8"), PEARL, .16); n.tube(np.stack(at(s, np.ones(73), .125), -1) + [0, -.02, 0], .034, 8, MILK, PEARL, .14)
    return at, (wb, hb, back)


def shop(n, at, turn, sort, k=1., seed=0, wide=2.35, high=3.55, plants=1., bright=1., over=1.25, bar=None, back=1.55, alone=False):
    """One whole shop. at: the middle of its opening on the ground; turn: 0 looks back along the street. alone: nothing stands behind it, so it has a back of its own."""
    n.push((*at, 0), turn, k); a_, (wb, hb, back) = shell(n, wide, high, back, bright=bright, over=over); z0 = 1.18
    comb(n, wb * .985, hb * .985, back - .33, ware(sort), bright=bright, seed=seed, sort=sort)
    # (Behind all: the wall that shuts it, and at both sides the foot of the hood.)
    n.sheet(lambda u, v: (arch(u, wb * v, hb * v)[0], back + .02 + 0 * u, arch(u, wb * v, hb * v)[1]), 40, 14, NACRE, PEARL, False, .3, glow=WARM * .10 * bright)
    for s in (-1, 1): n.lathe([(0, .26), (.05, .27), (.16, .21), (.20, .13)], 28, BLUSH, PEARL, (s * wide * .95, .42, 0), .2, evened=10, ruffle=lambda u, v: 1 + .08 * np.cos(u * TAU * 7) * (1 - v))
    top = G.bar(n, **(bar or dict(r=wide * .98, a=(-.98, .98), at=(0, wide * .70))), bright=bright); spread(n, top, sort, a=(-.90, .90) if bar is None else (bar["a"][0] + .12, bar["a"][1] - .12))
    q = bar or dict(r=wide * .98, a=(-.98, .98), at=(0, wide * .70)); w = np.linspace(q["a"][0] + .1, q["a"][1] - .1, 9); stop(n, *[(q["at"][0] + np.sin(k) * (q["r"] - .42), q["at"][1] - np.cos(k) * (q["r"] - .42), .54) for k in w], (-wb, back, wb, back, .35), (-wide * .95, .42, -wb, back, .3), (wide * .95, .42, wb, back, .3))
    if alone:
        # (Its back: the outside of a scallop, folded and grown band over band, with coral settled on it, warm light along its foot.)
        fold = lambda s, v: (.055 * np.abs(np.sin(s * np.pi * 20)) ** .7 + .050 * grew(v, 7)) * np.sin(np.pi * np.clip(v * .9 + .1, 0, 1)) ** .5
        lie = lambda s, v: (arch(s, wb + .10, hb + .10)[0] * np.cos(v * np.pi / 2) ** .8, back - .03 + .85 * np.sin(v * np.pi / 2) + fold(s, v), arch(s, wb + .10, hb + .10)[1] * np.cos(v * np.pi / 2) ** .8); n.sheet(lambda s, v: lie(s, v * .995), 160, 56, lambda s, v: tuple(c * (.58 + .42 * np.abs(np.sin(s * np.pi * 20)) ** .6) * (.66 + .34 * grew(v, 7)) for c in hue("#fbf4ec", "#f3dccf", "#dfeee8", "#f6e2d6", "#e9b7a4")(v)), PEARL, False, .2, glow=lambda s, v: tuple(c * .20 * np.exp(-lie(s, v)[2] / .35) for c in SOFT)); t = np.linspace(0, .97, 14)
        for s in np.linspace(.08, .92, 9): w = np.linspace(0, .97, 43); s = np.round(s * 20) / 20; n.tube(np.stack(lie(np.full(43, s), w), -1) + [0, .012, 0], .012, 6, MILK, PEARL, .15)
        for s, v, many in ((.10, .34, 5), (.17, .20, 4), (.90, .30, 5), (.80, .14, 3), (.46, .10, 3)):
            p = np.array(lie(s, v)); out = unit(p - [0, back - .4, high * .3])
            for _ in range(many): q = p + n.r.normal(0, .10, 3) * [1, .2, 1]; branch(n, q - out * .05, out + n.r.normal(0, .35, 3) + [0, 0, .35], n.r.uniform(.12, .20), .017, lin("#e8a896"), MILK, 2, fine=5)
        n.ball((0, back + .82, .06), .16, BLUSH, PEARL, 10, .16); w = np.linspace(0, 1, 40); n.tube(np.stack([*lie(w, 0 * w)[:2], lie(w, 0 * w)[2]], -1) + [0, .02, 0], .045, 8, MILK, PEARL, .14)
    for i, x in enumerate((-.42, -.02, .36)): floats(n, (x * wide, .05 + .12 * (i % 2), high * (.70 + .035 * (i % 2))), .13, i + seed)
    if plants:
        s = np.clip(np.concatenate([n.r.normal(.40, .13, int(34 * plants)), n.r.normal(.74, .05, int(12 * plants))]), .08, .92); p = np.stack(a_(s, np.full(len(s), 1.0), .16), -1) + [0, -.05, .05]; vines(n, p, .62, bloom=.02); vines(n, p[::4] + [0, .1, .05], 1.05, bloom=.02); s2 = np.clip(np.concatenate([n.r.normal(.42, .16, int(26 * plants)), n.r.normal(.80, .07, int(12 * plants))]), .06, .94); t2 = n.r.uniform(.55, .97, len(s2))
        for q in np.stack(a_(s2, t2, .38), -1): mound(n, q, .34, .24, 170, .12, bloom=.02 if n.r.uniform() < .85 else .5)
    n.pop()


# ---------------------------------------------------------------- the street's own things
def lamp(n, at, high=4.0, turn=np.pi, power=1.): n.push((*at, 0), turn); seabell(n, high, 44. * power); n.pop()


def planted(n, at, long, wide, turn=0., rich=1., bloom=True): n.push((*at, 0), turn); garden(n, long, wide, rich); n.pop()


def parapet(n, x, y0, y1, high=.46):
    """The low wall by the water: the lip of a shell that runs along it in small folds, smooth above, light in its folds."""
    m = max(1, round((y1 - y0) / .34)); fold = lambda u: .5 + .5 * np.cos(u * TAU * m); prof = way((.10, 0, 0), (.02, .10, 0), (.06, .24, 0), (-.02, .37, 0), (-.03, .45, 0), (.06, .505, 0), (.22, .49, 0), (.40, .43, 0), (.47, .32, 0), (.46, 0., 0), (.46, WATER - .3, 0), many=60); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(prof[:, :2], axis=0).T))]); d = d / d[-1]; at = lambda v, c: np.interp(np.where(v < .85, v * .60 / .85, .60 + (v - .85) / .15 * .40), d, prof[:, c]); c = hue("#d9a898", "#f3d9cc", "#fdf6ef", "#fbf1e8", "#f4e4d8"); inner = lambda v: np.sin(np.pi * np.clip(v / .50, 0, 1))
    n.sheet(lambda u, v: (x + at(v, 0) - .055 * fold(u) * inner(v), mix(y0, y1, u), at(v, 1) + .022 * fold(u) * np.exp(-((v - .40) / .10) ** 2)), m * 8, 34, lambda u, v: tuple(k * (1 - .26 * (1 - fold(u)) * inner(v)) * (1 - .10 * grew(np.clip(v * 2 + .1 * fold(u), 0, 1), 5) * (v < .45)) for k in c(np.clip(v * 1.5, 0, 1))), PEARL, True, .16, glow=lambda u, v: tuple(k * .34 * (1 - fold(u)) ** 3 * np.exp(-((v - .05) / .14) ** 2) for k in np.array([1., .70, .46])))
    n.tube([[x + .475, y, -.55] for y in np.linspace(y0, y1, 12)], .022, 5, TEAL, GLOW, glow=TEAL * 1.3); n.sheet(lambda u, v: (x + .085 - .03 * v, mix(y0, y1, u), .008 + 0 * u), 20, 1, SOFT, GLOW, True, glow=SOFT * 1.1)
    for y in np.arange(y0 + .93, y1, 1.86): LAMPS.append((np.array([x - .22, y, .16]), 1.5, .10, PEACH))


def bridge(n, y=37., x0=OPEN - .2, x1=16.6, wide=3.6, rise=2.6):
    """One bow from bank to bank, like a rib of some great animal, its rails grown out of it."""
    lie = lambda s: .02 + rise * np.sin(np.pi * s) ** 1.15; X = lambda s: mix(x0, x1, s); N = 34; c = hue("#e8cdbd", "#f3e6da", "#efdccf"); under = lambda s: WATER - .2 + (lie(.5) - .42 - WATER + .2) * np.sin(np.pi * np.clip(s, 0, 1)) ** .62; bend = lambda u, v: u + .010 * np.cos((v - .5) * np.pi)
    n.sheet(lambda u, v: (X(u), y + (v - .5) * wide, lie(u) - .012 + .012 * grew(np.clip(bend(u, v), 0, 1), N)), N * 6, 14, lambda u, v: tuple(k * (.72 + .28 * grew(np.clip(bend(u, v), 0, 1), N)) for k in c(v)), PEARL, False, .28); n.sheet(lambda u, v: (X(mix(.04, .96, u)), y + (v - .5) * wide * .94, under(u) + .05 * np.abs(np.sin(v * np.pi * 7))), 60, 42, lambda u, v: tuple(k * (.7 + .3 * np.abs(np.sin(v * np.pi * 7))) for k in c(v)), PEARL, True, .3, glow=SOFT * .13)
    for s in (-1, 1):
        e = y + s * wide / 2; n.sheet(lambda u, v: (X(u), e + s * .13 * np.sin(np.pi * v) ** .5 - s * .05 * (1 - v) + s * .03 * np.cos(u * TAU * 40) * v, mix(np.minimum(np.where((u > .04) & (u < .96), under(np.clip((u - .04) / .92, 0, 1)), WATER - .2), lie(u)), lie(u) + .17, v)), 200, 14, lambda u, v: hue("#c98a78", "#f0d6c6", "#fbf4ec")(v), PEARL, s > 0, .22, glow=SOFT * .08); t = np.linspace(0, 1, 80); n.tube(np.stack([X(t), np.full(80, e + s * .06), lie(t) + .16], -1), .050, 9, MILK, PEARL, .16)
        top = lambda k: lie(k) + 1.0 + .05 * np.cos(k * TAU * 9); m0 = np.linspace(0, 1, 160); n.tube(np.stack([X(m0), np.full(160, e + s * .02), top(m0)], -1), .040 + .008 * np.cos(m0 * TAU * 27), 10, NACRE, PEARL, .15); n.tube(np.stack([X(m0), np.full(160, e - s * .005), top(m0) - .045], -1), .010, 5, SOFT, GLOW, glow=SOFT * 2.6)
        for i, k in enumerate(np.linspace(.02, .98, 55)): h = float(top(k) - lie(k)); o = .012 * (1 if i % 2 else -1); q = way((0, .02, .13), (0, .15, h * .38), (0, .13, h * .70), (0, .02, h), many=9); n.tube(np.stack([X(np.clip(k + o * np.sin(np.linspace(0, np.pi * 2, 9)), 0, 1)), e + s * q[:, 1], lie(k) + q[:, 2]], -1), np.interp(np.linspace(0, 1, 9), [0, .4, 1], [.034, .017, .022]), 7, BLUSH if i % 2 else NACRE, PEARL, .2)
        q = np.linspace(.06, .94, 60); n.tube(np.stack([X(mix(.04, .96, q)), np.full(60, e + s * .085), under(q) + .06], -1), .014, 5, TEAL, GLOW, glow=TEAL * 1.8)
    for f in (.12, .3, .5, .7, .88): LAMPS.append((np.array([X(f), y, lie(f) + .7]), 3.0, .1))


def bubble(n, y, z, x, r=.72):
    """A window of the Liss: an egg of clear water-glass that swells out of the wall, in a lip of pearl; behind it a hollow room with a light in it."""
    e = lambda a: (y + np.sin(a) * r * .80, z + np.cos(a) * r * (1.06 + .10 * np.cos(a))); a = np.linspace(0, TAU, 45); p = e(a); n.tube(np.stack([np.full(45, x + .10), *p], -1), .075 + .016 * np.cos(a * 9), 10, NACRE, PEARL, .15); n.tube(np.stack([np.full(45, x + .15), y + (p[0] - y) * .90, z + (p[1] - z) * .90], -1), .018, 6, SOFT, GLOW, glow=SOFT * 2.0)
    n.sheet(lambda u, v: (x + .10 - .75 * np.sin(v * np.pi / 2) ** .7, y + (e(u * TAU)[0] - y) * np.cos(v * np.pi / 2) ** .45, z + (e(u * TAU)[1] - z) * np.cos(v * np.pi / 2) ** .45), 32, 12, lambda u, v: hue("#f6d9c0", "#a8604c", "#5b2c34")(v), CLAY, True, .5, glow=lambda u, v: tuple(k * (.10 + .75 * np.clip(np.cos(u * TAU), 0, 1) * np.exp(-((v - .3) / .28) ** 2)) for k in SOFT), shut=True); w = n.r.integers(0, 3); floats(n, (x - .22, y + n.r.uniform(-.15, .15), z + r * .30), .15, int(w)); n.push((x - .30, y + n.r.uniform(-.2, .2), z - r * .80), -np.pi / 2); (plume(n, (0, 0, 0), .5, 5, "jade", near=False) if w else ware("vases")(n, int(n.r.integers(0, 9)), .5)); n.pop()
    n.sheet(lambda u, v: (x + .10 + .26 * np.cos(v * np.pi / 2), y + (e(u * TAU)[0] - y) * .96 * np.sin(v * np.pi / 2), z + (e(u * TAU)[1] - z) * .96 * np.sin(v * np.pi / 2)), 32, 8, lin("#d9f3ee"), GLASS, False, .03, shut=True)


def veil(n, y, x0=-4.7, x1=OPEN, back=1.):
    """Where the street ends: a hoop of twined coral from side to side, and a veil of light that falls in it like water. Whoever goes on goes through it."""
    c, R = (x0 + x1) / 2, (x1 - x0) / 2 + .15; a = np.linspace(-.32, np.pi + .32, 90); H = 1.18
    for i in range(5): w = i * TAU / 5 + a * 6; q = R + .02 + np.cos(w) * (.17 + .05 * np.sin(a * 5)); m0 = len(n.parts); n.tube(np.stack([c + np.cos(a) * q, y + np.sin(w) * .17, np.sin(a) * q * H], -1), .085 - .03 * np.sin(np.clip(a, 0, np.pi)) + .008 * np.sin(a * 60), 10, NACRE, PEARL, .2); n.parts[m0]["dye"] = np.repeat(np.stack(hue("#cf8573", "#f3dccd", "#fbf4ec", "#f3dccd", "#cf8573")(np.linspace(0, 1, 90)), -1), 11, 0).astype("f")
    for b in a[6:-6:7]: q = R + .16; branch(n, (c + np.cos(b) * q, y, np.sin(b) * q * H), (np.cos(b), n.r.uniform(-.5, .5), np.sin(b) + .3), .22, .030, lin("#e9b3a0"), MILK, 3, .6, 6)
    b = np.linspace(.02, np.pi - .02, 60); q = R - .14; n.tube(np.stack([c + np.cos(b) * q, 0 * b + y, np.sin(b) * q * H], -1), .016, 6, TIDE, GLOW, glow=TIDE * 2.4)
    for i in range(110):
        x = c + (R - .2) * np.sin((i + .5) / 110 * np.pi - np.pi / 2); top = np.sqrt(max(0, 1 - ((x - c) / (R - .12)) ** 2)) * (R - .12) * H; l = top * n.r.uniform(.45, .97); t = np.linspace(0, 1, 9); o = n.r.uniform(-.10, .10); k = n.r.uniform(.5, 1.3); col = mix(TIDE, np.array([.7, .95, 1.]), n.r.uniform(.1, .7)); n.tube(np.stack([x + .02 * np.sin(t * 6 + i), y + o + .02 * np.cos(t * 5 + i), top - l * t], -1), np.linspace(.007, .003, 9), 4, col, GLOW, glow=np.stack([col * k * g for g in np.repeat(1.5 * (1 - t) ** 1.3 + .22, 5)]))
        if i % 3 == 0: drop(n, (x + .02 * np.sin(6 + i), y + o + .02 * np.cos(5 + i), top - l), .022, col, 2.2, fine=4)
    lamp_at(n, (c, y - .5 * back, 2.2), 16., .8); LAMPS.append((np.array([c, y, 4.2]), 12., .5))


def shoal(n, at, long, wide, trees, turn=0.):
    """A small island by the quay, held in the lip of a shell, with trees like jellyfish on it."""
    n.push((*at, WATER - .1), turn); z = clambed(n, long, wide, 1.5); m = int(long * wide / 3.2)
    for i in range(m): a = i * 2.39996; q = np.sqrt((i + .5) / m) * .42; p = (np.cos(a) * q * wide, np.sin(a) * q * long, z - .1); (plume(n, p, n.r.uniform(.8, 1.4), 8, ["jade", "deep", "rose"][i % 3]) if i % 3 == 0 else bush(n, p, n.r.uniform(.5, .8), n.r.uniform(.4, .7), 14, ["rose", "jade", "ember", "deep"][i % 4], "ivory"))
    for x, y, h, sort in trees: belltree(n, (x, y, z - .1), h, sort)
    [lamp_at(n, (x, y - .8, z + 1.2), 14., .3) for x, y, *_ in trees]; n.pop()


GROUNDS = [(-7.5, OPEN + .05, -9., LONG, 240, 1700), (16.4, 44., 18., 70., 480, 900)]   # the floors that game and light have as a picture each
KIT = {}
def game(n, name, at=(0, 0, 0), turn=0., keep=None):
    """A shape of the game's own kits (fromGame.mjs), its x and z as here x and -y."""
    if not KIT:
        import json, os, subprocess, tempfile
        with tempfile.TemporaryDirectory() as t: subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fromGame.mjs"), t + "/kit.json"], check=True, stdout=subprocess.DEVNULL); KIT.update(json.load(open(t + "/kit.json")))
    q = KIT[name]; v = lambda k: (lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1))(np.array(q[k], float).reshape(-1, 3)); n.push(at, turn)
    if name == "dome": U, V = q["U"], q["V"]; p = v("p").reshape(V + 1, U + 1, 3); d = np.cross(np.gradient(p, axis=1), np.gradient(p, axis=0)); i = np.arange((U + 1) * (V + 1)).reshape(V + 1, U + 1); a, b, c, e = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(); n.add(p.reshape(-1, 3), d.reshape(-1, 3), np.concatenate([np.stack([a, b, e], 1), np.stack([a, e, c], 1)]), lin("#c8f2ee"), GLASS, .03); n.pop(); return
    p, d, dye, kind, t = v("p"), v("n"), np.array(q["dye"], float).reshape(-1, 3), np.array(q["kind"]), np.array(q["t"], int).reshape(-1, 3)
    for k in np.unique(kind):   # (OF.… of made/net.js: 11 and 2 shine, 15 is metal, 4 and 17 are pearl; its metal is pearl here too, and what is lit from within glows warm.)
        w = (kind[t[:, 0]] == k) & (True if keep is None else keep(p)[t].all(1)); own, i = np.unique(t[w], return_inverse=True); c = dye[own]; shines = k in (2, 11); n.add(p[own], d[own], i.reshape(-1, 3), c if k != 15 else np.tile(lin("#f0c9b6"), (len(own), 1)), GLOW if shines else PEARL, .16, glow=c * (1.7 if k == 11 else 2.2) if shines else c * AMBER * .55 if k == 17 else None)
    n.pop()


def landing(n, at, turn):
    """The landing of the boats (kitBoats.js) with a floor grown in rings, lit lines in it, and a bud of light at both ends."""
    n.push(at, turn); game(n, "landing", keep=lambda p: (p[:, 2] < .03) & (np.abs(p[:, 2] - .004) > 1e-3)); H, D, C = 6.2, 3.3, np.array([0, -1.6]); x = np.linspace(-H, H, 241); k = np.maximum(0, (np.abs(x) - H + 1.4) / 1.4); front = np.stack([x, -mix(-D + 1.15 * np.exp(-(x / 3.4) ** 4) + .25 * (np.abs(x) / H) ** 2, 0, k ** 2.2) - .03], -1); a = np.arctan2(front[:, 0] - C[0], front[:, 1] - C[1]); o = np.argsort(a); a, far = a[o], np.hypot(*(front - C).T)[o]; to = lambda u: mix(a[0], a[-1], u); R = lambda w: np.interp(w, a, far); wall = lambda w: (C[1] * -1 - .36) / np.maximum(np.cos(w), .05); inn = lambda w: np.minimum(wall(w), R(w) - .02)
    # (Its floor: grown in rings round one spot by the wall, three of them lit.)
    def lie(u, v): w = to(u); q = mix(inn(w), R(w), v); return C[0] + np.sin(w) * q, C[1] + np.cos(w) * q, .008 + .010 * grew(q / 6.6, 14), q
    n.sheet(lambda u, v: lie(u, v)[:3], 120, 84, lambda u, v: tuple(k * (.70 + .30 * grew(lie(u, v)[3] / 6.6, 14)) for k in hue("#f0d2c4", "#f8ece2", "#e3f1eb", "#fbf4ec", "#f3dccf")(np.clip(lie(u, v)[3] / 6.6, 0, 1))), PEARL, False, .16)
    for g in (5, 7, 9): q = 6.6 * g / 14 - .02; w = np.linspace(a[0], a[-1], 160); some = (q > inn(w) + .02) & (q < R(w) - .10); n.tube(np.stack([C[0] + np.sin(w) * q, C[1] + np.cos(w) * q, np.full(160, .020)], -1)[some], .009, 5, TEAL, GLOW, glow=TEAL * 1.5)
    for s in (-1, 1): n.push((s * 4.35, 2.45, 0)); bud(n); n.pop()
    n.pop()


def boat(n, at, turn, fold=.45):
    """The boat of the Liss: a body of pearl with a fan of lit shell behind, a drop of glass over it, two fins."""
    n.push(at, turn); game(n, "skiff"); game(n, "dome"); drop(n, (0, 1.28, 1.14), .085, TIDE, 2., 1.1, 10)
    for s in (-1, 1): n.push((s * 1.16, -.55, .16), 0., roll=-s * (fold * 1.38 - .08)); game(n, "skiffFin0" if s < 0 else "skiffFin1"); n.pop()
    lamp_at(n, (0, .2, 1.5), 5., .2); lamp_at(n, (0, -2.6, 1.3), 6., .2); n.pop()


def tables(n, at, many=2, seats=3):
    for k in range(many): n.push((at[0] + (k % 2) * 2.0, at[1] + k * 1.9, 0)); nook(n, seats, seed=k); n.pop()


# ---------------------------------------------------------------- what stands behind
def ledge(n, f, a0, a1, z, out, rich=1.):
    """A balcony along a tower: a curved slab as a shell's lip, warm light under it, a golden edge, plants that lean over. f(angle, how far out): x, y there; a0 to a1 in turns."""
    much = lambda u: np.sin(np.pi * np.clip(u, 0, 1)) ** .55; at = lambda u, v, dz: (lambda p: (p[0], p[1], z + dz + 0 * p[0]))(f(mix(a0, a1, u), -.6 + (out + .6) * much(u) * v)); many = max(12, int(abs(a1 - a0) * 56))
    n.sheet(lambda u, v: at(u, v, .30 * v), many, 2, WHITE, CLAY, False, .4, glow=FLOOD); n.sheet(lambda u, v: at(u, v, -1.25 * (1 - v) ** 1.6 - .15), many, 3, IVORY, CLAY, False, .5, glow=lambda u, v: tuple(c * (.05 + .62 * (1 - v) ** 1.5) for c in SOFT)); n.sheet(lambda u, v: at(u, 1., mix(-.15, 1.05, v)), many, 1, WHITE, CLAY, False, .4, glow=FLOOD)
    t = np.linspace(0, 1, many + 1); n.tube(np.stack(at(t, 1.02, 1.10), -1), .13, 5, GOLDEN, GOLD, glow=GOLDEN * .10)
    for u in np.linspace(.12, .88, max(3, int(abs(a1 - a0) * 26 * rich))): x, y, _ = at(np.array(u), .84, 0.); mound(n, (float(x), float(y), z + .7), 1.25, 1.5 * n.r.uniform(.7, 1.5), 26, .95, bloom=.12 * (n.r.uniform() < .4), low=-.7)


def tower(n, at, r, high, sort, turn=0., seed=0, deep=.72):
    """Glass with white bands and ribs. uv of the glass: metres round it and metres up."""
    n.push((*at, 0), turn); foot = 0.; bend = lambda z: 0 * z
    if sort == "sail":    # A blade of glass between two white bows that meet at its tip.
        w = lambda v: r * (np.maximum(0, 1 - v ** 2.6) ** .75 * .92 + .08 * (1 - v)); lean = lambda v: r * .55 * v ** 2.2; f = lambda u, v, o=0.: (lean(v) + np.cos(u * TAU) * (w(v) + o), np.sin(u * TAU) * (w(v) * deep + o), high * v); n.sheet(f, 40, 40, lin("#9fc4d8"), PANES, False, .08, shut=True, uv=lambda u, v: (u * TAU * r * .86, v * high))
        for a in (0, .5): t = np.linspace(0, 1, 50); n.tube(np.stack(f(np.full(50, a), t, .25), -1), r * .10 * (1 - .75 * t) + .15, 8, WHITE, CLAY, .35, FLOOD, flat=2.2)
        t = np.linspace(.02, .98, 44); n.tube(np.stack(f(.75 + .20 * np.sin(t * 2.6), t, .3), -1), r * .11 * (1.1 - t) + .1, 7, WHITE, CLAY, .35, FLOOD); n.tube(np.stack(f(.75 + .20 * np.sin(t * 2.6), t, .3 + r * .12), -1), .16, 5, GOLDEN, GOLD, glow=GOLDEN * .14)
        for a in (0, .5): n.tube(np.stack(f(np.full(44, a), t, .35 + r * .10), -1), .15, 5, GOLDEN, GOLD, glow=GOLDEN * .14)
        for i, v in enumerate(np.arange(.10, .74, 6.4 / high * 1.7)): c = .75 + .20 * np.sin(v * 2.6) + (.13 if i % 2 else -.13); ledge(n, lambda a, o: f(a, np.full(np.shape(a), v), o)[:2], c - .085, c + .085, high * v, r * .20)
    elif sort == "disc":  # Round, each floor with a white rim, gardens on its shoulders.
        q = lambda v: r * (1 - .10 * v - .12 * smooth(.74, .78, v)); n.sheet(lambda u, v: (np.cos(u * TAU) * q(v), np.sin(u * TAU) * q(v), high * v), 40, 30, lin("#8fb8cc"), PANES, False, .08, shut=True, uv=lambda u, v: (u * TAU * r, v * high)); floors = max(6, int(high / 5.2))
        for i in range(1, floors + 1): v = i / floors; o = r * .075; n.sheet(lambda u, w: (np.cos(u * TAU) * (q(v) + o * np.sin(np.pi * np.clip(w, 0, 1)) ** .5), np.sin(u * TAU) * (q(v) + o * np.sin(np.pi * np.clip(w, 0, 1)) ** .5), high * v + (w - .5) * 1.7), 40, 6, WHITE, CLAY, False, .4, glow=lambda u, w: tuple(a + b * .34 * np.clip(.5 - w, 0, 1) * 2 for a, b in zip(FLOOD, SOFT)), shut=True); k = np.linspace(0, TAU, 40, endpoint=False); n.tube(np.stack([np.cos(k) * (q(v) + o), np.sin(k) * (q(v) + o), np.full(40, high * v + .35)], -1), .11, 4, GOLDEN, GOLD, glow=GOLDEN * .10, shut=True)
        for i in range(2, floors - 1, 2): v = i / floors; c = .75 + .16 * np.sin(i * 1.3 + seed); ledge(n, lambda a, o: (np.cos(a * TAU) * (q(v) + r * .05 + o), np.sin(a * TAU) * (q(v) + r * .05 + o)), c - .11, c + .11, high * v + .5, r * .17)
        for z, w in ((high * .755, q(.75)), (high + .9, q(1.))):
            n.sheet(lambda u, v: (np.cos(u * TAU) * w * v, np.sin(u * TAU) * w * v, z + 0 * u), 30, 3, lin("#50643c"), CLAY, True, .9, shut=True); m = 26; a = np.linspace(0, TAU, m, endpoint=False)
            for x in a: mound(n, (np.cos(x) * w * .93, np.sin(x) * w * .93, z), 2.3, 2.3 * n.r.uniform(.7, 1.5), 46, 1.15)
        n.sheet(lambda u, v: (np.cos(u * TAU) * r * .62 * np.cos(v * 1.5), np.sin(u * TAU) * r * .62 * np.cos(v * 1.5), high + 1.2 + r * .38 * np.sin(v * 1.5)), 30, 8, lin("#bfe0de"), PANES, False, .05, shut=True, glow=SOFT * .25, uv=lambda u, v: (u * 60, v * 12)); a = np.linspace(0, TAU, 48, endpoint=False); n.tube(np.stack([np.cos(a) * q(1) * 1.02, np.sin(a) * q(1) * 1.02, np.full(48, high + .9)], -1), .35, 6, TEAL, GLOW, glow=TEAL * 1.6, shut=True)
    elif sort == "eye":   # Two slabs of glass and before them a white stem that opens round a golden eye.
        for s, h in ((-1, 1.), (1, .93)): n.push((s * r * .50, r * .25 * (s > 0), 0)); n.sheet(lambda u, v: (np.sign(np.cos(u * TAU)) * np.abs(np.cos(u * TAU)) ** .5 * r * .52, np.sign(np.sin(u * TAU)) * np.abs(np.sin(u * TAU)) ** .5 * r * .62, h * high * v + (v > .985) * s * np.cos(u * TAU) * r * .10), 48, 40, lin("#8db4cb"), PANES, False, .06, shut=True, uv=lambda u, v: (u * r * 3.6, v * high * h)); n.sheet(lambda u, v: (np.sign(np.cos(u * TAU)) * np.abs(np.cos(u * TAU)) ** .5 * r * .53 * v, np.sign(np.sin(u * TAU)) * np.abs(np.sin(u * TAU)) ** .5 * r * .63 * v, h * high + s * np.cos(u * TAU) * r * .10 * v), 40, 3, WHITE, CLAY, True, shut=True); n.pop()
        y = -r * .78; z1 = high * .80; e = r * .40; t = np.linspace(0, 1, 40); w = r * (.13 + .16 * (1 - smooth(0, .25, t))); n.sheet(lambda u, v: ((u - .5) * 2 * np.interp(v, t, w), y - r * .16 * np.cos((u - .5) * np.pi), (z1 - e) * v), 8, 40, WHITE, CLAY, False, .35, glow=FLOOD); a = np.linspace(0, TAU, 60, endpoint=False)
        n.tube(np.stack([np.cos(a) * e * 1.12, np.full(60, y), z1 + np.sin(a) * e * 1.45], -1), e * .24, 12, WHITE, CLAY, .35, FLOOD, shut=True); n.tube(np.stack([np.cos(a) * e * .90, np.full(60, y - e * .14), z1 + np.sin(a) * e * 1.18], -1), e * .09, 10, GOLDEN, GOLD, shut=True); n.sheet(lambda u, v: (np.cos(u * TAU) * e * .86 * v, y + 0 * u, z1 + np.sin(u * TAU) * e * 1.14 * v), 40, 5, lin("#7fd8dc"), GLOW, False, .1, glow=lambda u, v: (.10 + .22 * v ** 3, .55 + .45 * v ** 3, .60 + .45 * v ** 3), shut=True)
        for s in (-1, 1): q = np.linspace(0, 1, 40); n.tube(np.stack([s * r * (1.06 - .30 * np.sin(np.pi * q * .9) + .10 * q), np.full(40, y + r * .10), high * 1.04 * q], -1), r * (.13 - .09 * q), 8, WHITE, CLAY, .35, FLOOD, flat=1.8); n.tube(np.stack([s * r * (1.06 - .30 * np.sin(np.pi * q * .9) + .10 * q), y + r * (-.02 + .06 * q), high * 1.04 * q], -1), .14, 5, GOLDEN, GOLD, glow=GOLDEN * .14)
        for i in range(1, 9): s = -1 if i % 2 else 1; ledge(n, lambda a, o: (s * r * .55 + np.cos(a * TAU) * (r * .36 + o), -r * .42 + np.sin(a * TAU) * (r * .20 + o)), .56, .94, high * i / 11.5, r * .12)
        for s in (-1, 1): q = np.linspace(0, 1, 14); n.tube(np.stack([s * (e * .25 + e * .55 * np.sin(q * 2.4)), np.full(14, y), z1 + e * 1.35 + e * 1.5 * q], -1), e * .22 * (1 - .85 * q), 8, WHITE, CLAY)
    else:                 # Stacked terraces with a white bow over them.
        q = lambda v: r * (1.05 - .25 * v); n.sheet(lambda u, v: (np.cos(u * TAU) * q(v), np.sin(u * TAU) * q(v) * deep, high * v), 40, 30, lin("#95bccd"), PANES, False, .08, shut=True, uv=lambda u, v: (u * TAU * r, v * high)); floors = max(5, int(high / 5.4))
        for i in range(1, floors + 1): v = i / floors; g = 1 + .10 * np.sin(i * 1.7 + seed); n.sheet(lambda u, w: (np.cos(u * TAU) * (q(v) * g + r * .05 * np.sin(np.pi * w) ** .5), np.sin(u * TAU) * (q(v) * g * deep + r * .05 * np.sin(np.pi * w) ** .5), high * v + (w - .5) * 1.9), 40, 6, WHITE, CLAY, False, .4, glow=lambda u, w: tuple(a + b * .34 * np.clip(.5 - w, 0, 1) * 2 for a, b in zip(FLOOD, SOFT)), shut=True); k = np.linspace(0, TAU, 40, endpoint=False); n.tube(np.stack([np.cos(k) * (q(v) * g + r * .05), np.sin(k) * (q(v) * g * deep + r * .05), np.full(40, high * v + .4)], -1), .11, 4, GOLDEN, GOLD, glow=GOLDEN * .10, shut=True)
        for i in range(1, floors): v = i / floors; g = 1 + .10 * np.sin(i * 1.7 + seed); c = .75 + .20 * np.sin(i * 2.1 + seed); ledge(n, lambda a, o: (np.cos(a * TAU) * (q(v) * g + r * .04 + o), np.sin(a * TAU) * (q(v) * g * deep + r * .04 + o)), c - .09, c + .09, high * v + .6, r * .16)
        t = np.linspace(0, 1, 60); a = .62 + .5 * t; n.tube(np.stack([np.cos(a * TAU) * q(t) * 1.10, np.sin(a * TAU) * q(t) * deep * 1.12, high * (1.12 * t)], -1), r * .17 * (1.15 - t) + .15, 8, WHITE, CLAY, .35, FLOOD, flat=1.6); n.tube(np.stack([np.cos((a + .34) * TAU) * q(t) * 1.10, np.sin((a + .34) * TAU) * q(t) * deep * 1.12, high * (1.02 * t)], -1), r * .10 * (1.15 - t) + .15, 8, WHITE, CLAY, .35, FLOOD, flat=1.6)
        for x in np.linspace(0, TAU, 20, endpoint=False): mound(n, (np.cos(x) * q(1) * .85, np.sin(x) * q(1) * deep * .85, high + .6), 2.2, 2.6 * n.r.uniform(.7, 1.4), 40, 1.1)
    n.pop()


def hoop(n, at, r, turn=0.):
    """The ring ships dock at."""
    n.push(at, turn); a = np.linspace(0, TAU, 120, endpoint=False); wide = lambda w: 1 + .14 * np.cos(w)  # (heavier to the right, as if bent)
    for q, d, w, dye, mat, g in ((1.10, .0, .115, WHITE, CLAY, FLOOD * 1.25), (1.245, -.13, .052, GOLDEN, GOLD, GOLDEN * .26), (1.02, -.12, .050, GOLDEN, GOLD, GOLDEN * .30), (.945, .0, .012, TEAL, GLOW, TEAL * 2.4)): n.tube(np.stack([np.cos(a) * r * .92 * q, np.full(120, d * r), np.sin(a) * r * 1.08 * q], -1), r * w, 12, dye, mat, .32, g, shut=True, flat=2.1 if mat == CLAY else 1.)
    n.sheet(lambda u, v: (np.cos(u * TAU) * r * .92 * mix(.905, .985, v), (-.30 + .12 * (1 - v)) * r, np.sin(u * TAU) * r * 1.08 * mix(.905, .985, v)), 120, 3, TEAL, GLOW, True, glow=lambda u, v: tuple(c * (1.1 + .9 * (1 - v)) * (.72 + .28 * (np.abs(np.sin(u * TAU * 22)) > .22)) for c in TEAL), shut=True)
    for k in np.linspace(0, TAU, 44, endpoint=False): c, s = np.cos(k), np.sin(k); n.box((c * r * .92 * 1.10, -.235 * r, s * r * 1.08 * 1.10), (r * .012, r * .02, r * .15), .1, lin("#b9b2a6"), CLAY, 1)
    for s, l in ((-1, 1.), (1, 1.25)): t = np.linspace(0, 1, 30); n.tube(np.stack([s * r * (1.30 - .30 * t ** .6 + .22 * (1 - t) ** 3), 0 * t, r * (-1.16 + 1.05 * l * t)], -1), r * (.16 * (1 - t) ** .8 + .015), 10, WHITE, CLAY, .35, FLOOD * 1.25, flat=1.8); n.tube(np.stack([s * r * (1.38 - .32 * t ** .6 + .22 * (1 - t) ** 3), 0 * t - .10 * r, r * (-1.16 + 1.05 * l * t)], -1), r * .018, 6, GOLDEN)
    n.tube([[-.08 * r, 0, 1.28 * r], [0, 0, 1.36 * r], [.02 * r, 0, 1.52 * r]], [r * .07, r * .05, r * .01], 8, GOLDEN); n.lathe([(-.02 * r, r * 1.7), (.0, r * 1.75), (.05 * r, r * 1.65), (.05 * r, 0)], 60, lin("#d8d0c6"), CLAY, (0, 0, -1.19 * r), .4, evened=12)
    for i, (s, h) in enumerate([(-1, .42), (-1, .08), (-1, -.30), (1, .60), (1, .22), (1, -.16)]): x = np.sqrt(max(0, 1 - h * h)) * r * .92; craft(n, (s * (x - r * .20), -r * .06, h * r * 1.08), .5 * np.pi * -s, r * .085, False)
    n.pop()


def craft(n, at, turn, k, wings=True, roll=0.):
    """A ship like a ray: the body runs out into the wings, their tips turn up, two small fins behind."""
    n.push(at, turn, k, roll); Y = lambda t: mix(-2.7, 3.3, t); w = lambda t: .74 * np.sin(np.pi * np.clip(t * .93 + .05, 0, 1)) ** .8; l = 3.5 if wings else 1.7; up = 1 if wings else .25; L = lambda v: 1.75 * (1 - v) ** .55 - 2.1 * v ** 1.5 + .1; T = lambda v: -1.9 + .55 * np.sin(np.pi * np.clip(v * 1.1, 0, 1)) - .75 * v ** 2   # (the wing's front and back edge)
    n.sheet(lambda u, v: (np.cos(u * TAU) * w(v), Y(v), np.sin(u * TAU) * w(v) * np.where(np.sin(u * TAU) > 0, .62, .40)), 22, 24, WHITE, CLAY, True, .18, glow=LIT, shut=True); n.sheet(lambda u, v: (np.cos(u * np.pi) * .40 * np.sin(np.pi * v) ** .55, mix(.55, 2.55, v), .26 + np.sin(u * np.pi) * .36 * np.sin(np.pi * v) ** .7 * (1.1 - .5 * v)), 14, 12, lin("#0e3742"), CLAY, True, .04)
    ring = np.linspace(0, 1, 26); n.tube(np.stack([np.concatenate([.42 * np.sin(np.pi * ring) ** .55, -.42 * np.sin(np.pi * ring[::-1]) ** .55]), np.concatenate([mix(.52, 2.60, ring), mix(.52, 2.60, ring[::-1])]), np.full(52, .29)], -1), .035, 4, GOLDEN, GOLD, glow=GOLDEN * .2)
    for s in (-1, 1):
        for side, g in ((1, 1.), (-1, .55)): n.sheet(lambda u, v: (s * (.22 + l * v), mix(L(v), T(v), u), side * (.03 + .20 * np.sin(np.pi * u) ** .7 * (1 - v) ** 1.3) + .95 * v ** 2.4 * up), 12, 18, WHITE, CLAY, (s < 0) == (side > 0), .2, glow=LIT * g)
        t = np.linspace(0, 1, 20); n.tube(np.stack([s * (.22 + l * t), L(t) + .02, .95 * t ** 2.4 * up], -1), .08 * (1 - .65 * t), 5, GOLDEN, GOLD, glow=GOLDEN * .22); q = np.linspace(.06, .72, 12); n.tube(np.stack([s * (.22 + l * q), mix(L(q), T(q), .74), .06 + .17 * (1 - q) ** 1.3 + .95 * q ** 2.4 * up], -1), .022, 4, TEAL, GLOW, glow=TEAL * 1.5)
        q = np.linspace(.26, .60, 9); n.tube(np.stack([s * w(q) * .985, Y(q), np.full(9, .19)], -1), .042, 5, SOFT, GLOW, glow=SOFT * 1.3)
        n.sheet(lambda u, v: (s * (.34 + .30 * v), -1.55 - .75 * u * (1 - .45 * v) - .55 * v, .16 + .85 * v), 4, 5, WHITE, CLAY, False, .2, glow=LIT, two=True); n.tube([[s * .34, -2.42, .02], [s * .34, -2.62, .02]], [.17, .13], 10, TEAL, GLOW, glow=TEAL * 3.2)
    n.pop()
    if wings: n.push(at, turn, k); [n.tube([[x, -2.6, 0], [x, -9, 0], [x, -22, 0]], [.05, .035, .004], 4, np.array([.6, .75, 1.]), GLOW, glow=np.array([.22, .34, .55]) * .8) for x in (-.34, .34)]; n.pop()


def pillar(n, at, r, high, seed=0):
    """A rock out of the sea, green on top."""
    g = np.random.default_rng(seed); ph = g.uniform(0, TAU, 12); am = g.uniform(.4, 1, 12); wob = lambda a, z: sum(am[i] * np.sin(a * (i + 2) + ph[i] + z * (.6 + .5 * i)) / (i + 2) for i in range(8)); prof = lambda v: 1.15 - .42 * v - .55 * np.maximum(0, v - .72) ** 1.2 * 2.6
    def f(u, v): a = u * TAU; k = np.maximum(prof(v), .02) * (1 + .30 * wob(a, v * 5) + .05 * np.sin(v * 46 + 3 * np.sin(a))) * np.where(v > .995, .02, 1); return at[0] + np.cos(a) * r * k, at[1] + np.sin(a) * r * k * .8, at[2] + high * v * (1 + .10 * np.sin(a * 2 + ph[0]) * v)
    green = lin("#3f5a34"); stone = lin("#cfc0c4"); k = lambda u, v: smooth(.62, .86, v + .16 * np.sin(u * 40 + ph[1]) * np.sin(v * 31)); n.sheet(f, 64, 40, lambda u, v: tuple(mix(stone[c] * (.75 + .3 * np.sin(v * 60 + 4 * np.sin(u * 9))), green[c], k(u, v)) for c in range(3)), ROCK, False, .9, shut=True)




def street(quick=False):
    n = Net(11); LAMPS.clear(); STOPS.clear()
    # ---- zone 0: near
    # The ground: slabs; its light comes from its own picture (uv: metres).
    for x0, x1, y0, y1, *_ in GROUNDS: n.sheet(lambda u, v: (mix(x0, x1, u), mix(y0, y1, v), 0 * u), 26, 100, lin("#8b8b8a"), STONE, False, .2)
    # The shops, turned a little to whoever comes along.
    rows = [((-3.85, 7.0), .50, "jewels", 1., 1.), ((-1.62, 10.7), 1.02, "food", 1., .45), ((-1.75, 16.4), 1.2, "vases", 1., .5), ((-1.75, 22.), 1.2, "jewels", 1., .5), ((-1.75, 27.6), 1.2, "food", 1., .5), ((-1.75, 33.2), 1.2, "vases", 1., .5), ((-1.75, 38.8), 1.2, "jewels", 1., .4), ((-1.75, 44.4), 1.2, "vases", 1., .4), ((-1.75, 50.), 1.2, "food", 1., .3), ((-3.2, -1.2), 1.2, "vases", 1., .8)]
    for i, (at, turn, sort, k, plants) in enumerate(rows): n.zone = 0 if at[1] < 14 else 1; n.fine = 1. if at[1] < 14 else .55; shop(n, at, turn, sort, k, i, plants=plants, over=1.5 if i else 1.2, high=3.15 if i else 4.05, wide=1.95 if i else 2.1, back=1.7, bar=None if i else dict(r=3.05, a=(-1.05, .67), at=(-1.04, -.34))); d = np.array([np.sin(turn), -np.cos(turn)]); LAMPS.append((np.array([at[0] + d[0] * .9, at[1] + d[1] * .9, 2.45]), 30., .9, PEACH)); LAMPS.append((np.array([at[0] - d[0] * .5, at[1] - d[1] * .5, 2.2]), 13., .6, PEACH)); n.fine = 1.
    # (Between two shops nobody gets through to their backs.)
    side = lambda row, s: (row[0][0] + s * 1.85 * np.cos(row[1]) - .42 * np.sin(row[1]), row[0][1] + s * 1.85 * np.sin(row[1]) + .42 * np.cos(row[1])); n_ = Net(1); stop(n_, *[(*side(a, 1), *side(b, -1), .2) for a, b in zip(rows[1:-1], rows[2:-1])])
    n.zone = 1
    # Behind them one long house of two storeys with round corners, warm windows, and gardens that hang over its edge.
    X = -5.0; flute = lambda u: np.abs(np.sin(u * np.pi * 84)) ** .7; n.sheet(lambda u, v: (X - .5 * smooth(.45, .55, v) + .25 * np.sin(u * 40) + .13 * flute(u) + .04 * grew(v + .016 * flute(u), 12) * flute(u), mix(-10, LONG - 4, u), 8.2 * v), 84 * 7, 60, lambda u, v: tuple(k * (.70 + .30 * flute(u)) * (.88 + .12 * grew(v + .016 * flute(u), 12)) for k in hue("#d99f8c", "#efd2c2", "#f6e8dc", "#fbf4ec")(v)), PEARL, False, .28); wave = lambda u: .5 * np.sin(u * 23) + .25 * np.sin(u * 51)
    for z, o in ((4.45, .9), (8.0, .5)):
        n.sheet(lambda u, v: (X + o + wave(u) + .22 * np.sin(np.pi * v) ** .5 - (1 - np.sin(np.pi * v) ** .5) * .5, mix(-10, LONG - 4, u), z + (v - .5) * .52 + .06 * np.cos(u * TAU * 76) * v), 76 * 6, 10, lambda u, v: tuple(k * (.78 + .22 * (.5 + .5 * np.cos(u * TAU * 76))) for k in hue("#d99f8c", "#f3dfd2", "#fbf4ec")(v)), PEARL, False, .22); u = np.linspace(0, 1, 160); n.tube(np.stack([X + o + wave(u) + .24, mix(-10, LONG - 4, u), np.full(160, z + .17)], -1), .034, 7, MILK, PEARL, .15); n.sheet(lambda u, v: (mix(X - .4, X + o + wave(u), v), mix(-10, LONG - 4, u), z + .22 + 0 * u), 160, 3, lin("#3c2a1c"), CLAY, True, .9); n.sheet(lambda u, v: (mix(X - .4, X + o + wave(u) + .1, v), mix(-10, LONG - 4, u), z - .25 + 0 * u), 160, 3, IVORY, CLAY, False, .5); n.tube(np.stack([X + o + wave(u) + .02, mix(-10, LONG - 4, u), np.full(160, z - .27)], -1), .022, 5, SOFT, GLOW, glow=SOFT * 4)
        for y in np.arange(-9, LONG - 5, .85 if z < 5 else 1.3): n.zone = 0 if y < 14 else 1; u_ = (y + 10) / (LONG + 6); x = X + o + float(wave(np.array(u_))); near = y < 20; mound(n, (x - .25, y, z + .25), .75, n.r.uniform(.4, .9), 150 if near else 60, .16 if near else .24, bloom=.45 if n.r.uniform() < .22 else .02); vines(n, [(x + .22, y + n.r.uniform(-.4, .4), z + .24) for _ in range(5 if near else 3)], 1.5 if z < 5 else 1.1, bloom=.35 if n.r.uniform() < .2 else 0., size=.14 if near else .2, thick=1 if near else .6)
    n.zone = 1
    for y in np.arange(-8, LONG - 6, 2.9): bubble(n, y, 6.05, X - .5 + .25 * np.sin((y + 10) / (LONG + 6) * 40) + .10, .86)
    # The water's side.
    n.zone = 0; parapet(n, OPEN, -9., 21.9); parapet(n, OPEN, 25.1, 36.); n.zone = 1; parapet(n, OPEN, 38.4, LONG); n.zone = 0
    planted(n, (2.05, 9.25), 2.9, 1.35, rich=1.3); lamp(n, (2.35, 11.6)); lamp(n, (2.35, 0.2), power=.8); n.zone = 1
    for y, l in ((17.6, 2.4), (32.0, 2.4), (43., 2.6), (52, 2.6)): planted(n, (2.1, y), l, 1.2, rich=.8)
    for y in (19.7, 28.6, 40.5, 49., 57.5): lamp(n, (2.62, y))
    bridge(n); boat(n, (7.3, 23.3, WATER + .02), .06); boat(n, (12.5, 52., WATER + .02), .3, .1); landing(n, (OPEN + .40, 23.5, 0), -np.pi / 2)
    # The other bank: a terrace with two shells, tables, palms.
    lip = lambda u, v, m: .16 * np.sin(np.pi * v) + .07 * np.cos(u * TAU * m) * v; n.sheet(lambda u, v: (16.44 - lip(u, v, 84), mix(18, 70, u), mix(WATER - .3, .05, v)), 84 * 7, 10, lambda u, v: tuple(k * (.75 + .25 * np.cos(u * TAU * 84)) for k in hue("#b9776a", "#e9c3b0", "#fbf4ec")(v)), PEARL, True, .22); n.tube(np.stack([16.44 - lip(np.linspace(0, 1, 420), 1., 84), np.linspace(18, 70, 420), np.full(420, .045)], -1), .045, 8, MILK, PEARL, .15); n.tube([[16.33, y, -.55] for y in np.linspace(18, 70, 14)], .025, 5, TEAL, GLOW, glow=TEAL * 1.3); n.sheet(lambda u, v: (mix(16.4, 44, u), 18 - lip(u, v, 45), mix(WATER - .3, .05, v)), 45 * 7, 10, lambda u, v: tuple(k * (.75 + .25 * np.cos(u * TAU * 45)) for k in hue("#b9776a", "#e9c3b0", "#fbf4ec")(v)), PEARL, False, .22); n.tube(np.stack([np.linspace(16.4, 44, 220), 18 - lip(np.linspace(0, 1, 220), 1., 45), np.full(220, .045)], -1), .045, 8, MILK, PEARL, .15)
    [planted(n, (x, 19.3), 3.4, 1.3, np.pi / 2, .8) for x in (18.9, 23.2, 27.5)]; [planted(n, (28.6, y), 4.2, 1.5, 0, .7) for y in (23., 29., 45.5, 54.5, 61.)]; [planted(n, (x, 63.4), 3.6, 1.3, np.pi / 2, .7) for x in (18.6, 23.0, 27.4)]
    for at, k, z, sort in (((22.6, 33.), 1.5, 0, "food"), ((23.4, 41.), 1.35, 0, "vases"), ((25.2, 50.), 1.3, 0, "jewels"), ((26., 58), 1.2, 0, "food")): n.push((0, 0, z)); n.fine = .60; shop(n, at, -1.05, sort, k, 3 + int(at[1]), plants=.5, alone=True); n.fine = 1.; n.pop(); LAMPS.append((np.array([at[0] - 1.6 * k, at[1] - .8 * k, 2.6 * k]), 60., .5))
    # (Behind them a hall under one great shell, and a grove.)
    n.push((34.5, 41., 0), -1.05, 2.7); _, (wb, hb, back) = shell(n, 2.35, 3.55, 1.8, over=1.4, ribs=24); comb(n, wb * .985, hb * .985, back - .33, lambda n, i, r: drop(n, (0, 0, r * .5), r * .3, [AMBER, TIDE, ROSE][i % 3], 1.5), cell=.5); [floats(n, (x, -.1, 2.5), .16, i) for i, x in enumerate((-1., 0, 1.))]; n.pop(); LAMPS.append((np.array([31.5, 39.3, 6.]), 160., 1.))
    n.fine = .66; tables(n, (17.4, 28.5, .02), 4); tables(n, (18.6, 40.4, .02), 4); tables(n, (18.8, 48.6, .02), 3); n.fine = 1.
    for at, h in (((18.6, 25.0), 4.6), ((30.5, 47.), 8.4), ((22.5, 24.0), 5.4), ((31.0, 53.), 6.6), ((31, 27), 7.5), ((38, 52), 10.), ((25, 66), 5.), ((21, 67.5), 4.6), ((34, 33), 9.), ((32, 61), 7.)): palm(n, (*at, 0), h, fine=.75)
    for y in np.arange(19, 68, 1.7): mound(n, (16.9 + n.r.uniform(0, .5), y, .02), .55, .5, 46, .2, .12) if not any(abs(y - q) < 1.6 for q in (37, 29.5, 31, 33.5, 39.5, 41.5, 46, 48, 50, 52)) and y > 21 else None
    veil(n, -8.75, back=-1.); veil(n, 58.3); shoal(n, (-1.6, -14.5), 9., 6., [(-1.2, 1., 7.5, "rose"), (1.4, -2., 5.5, "ivory"), (1.2, 2.2, 4.6, "jade")], .5); shoal(n, (9.5, -8.), 4.5, 3.4, [(0, 0, 5., "deep")])
    planted(n, (-3.2, 61.5), 4.4, 1.7, np.pi / 2); planted(n, (1.4, 62.), 3.4, 1.5, np.pi / 2); [belltree(n, (x, y, 0), h, q) for x, y, h, q in ((-3.4, 63.4, 6.5, "rose"), (.4, 64., 5., "jade"), (2.2, 61., 4.2, "ivory"))]
    for at in ((-1.35, 13.6), (-1.35, 19.2), (-1.35, 24.8), (-1.35, 30.4)): n.push((*at, 0)); z = clambed(n, .72, .72, .40); plume(n, (0, 0, z), .75, 7, "jade" if at[1] < 20 else "rose"); bush(n, (0, 0, z - .04), .24, .16, 8, "rose" if at[1] < 20 else "jade"); n.pop()
    # A plant with white flowers close to him, low on the left.
    n.zone = 0; n.push((-2.1, 2.6, 0), .3); garden(n, 1.5, .95, 1.3); n.pop(); mound(n, (-1.95, 14.0, 4.1), .85, .75, 420, .13, bloom=.8)
    # What holds him on the street, the bridge and the other bank.
    EDGE = [(OPEN + .25, 17.4), (4.6, 18.0), (5.75, 19.4), (5.7, 21.), (5.2, 22.2), (5.1, 23.5), (5.2, 24.8), (5.7, 26.), (5.75, 27.6), (4.6, 29.0), (OPEN + .25, 29.6)]
    n_ = Net(1); stop(n_, (OPEN + .22, -9, OPEN + .22, 21.8, .24), (OPEN + .22, 25.2, OPEN + .22, 35.2, .24), *[(*a, *b, .2) for a, b in zip(EDGE, EDGE[1:])], (OPEN + .22, 38.8, OPEN + .22, LONG, .24), (-4.7, -9, -4.7, LONG, .3), (-4.7, -9, OPEN, -9, .3), (-4.7, 58.5, OPEN, 58.5, .3), (OPEN, 35.2, 16.6, 35.2, .16), (OPEN, 38.8, 16.6, 38.8, .16), (16.55, 18.2, 16.55, 35.2, .16), (16.55, 38.8, 16.55, 62, .16), (16.5, 18.2, 27, 18.2, .3), (16.5, 62, 27, 62, .3), (27, 18.2, 27, 62, .3), high=6.); stop(n_, *[(2.62, y - l / 2 + .15, 2.62, y + l / 2 - .15, .46) for y, l in ((9.25, 2.9), (17.6, 2.4), (32., 2.4), (43., 2.6), (52., 2.6))], high=1.2); stop(n_, *[(*at, .34) for at in ((-1.35, 13.6), (-1.35, 19.2), (-1.35, 24.8), (-1.35, 30.4), (18.6, 25.), (22.5, 24.))])
    # ---- zone 2: far
    n.zone = 2
    # Where the towers stand: an island with trees at their feet.
    n.sheet(lambda u, v: (-60 + np.cos(u * TAU) * 118 * v, 262 + np.sin(u * TAU) * 118 * v, .6 - 2.4 * v ** 8), 90, 12, lin("#8d8a80"), CLAY, True, .7, shut=True); T = [((-29, 128), 12, 118, "sail", .5), ((-19.5, 150), 11.5, 78, "terrace", .8), ((-49, 138), 14, 92, "disc", 0), ((1.5, 196), 14.5, 80, "eye", -.08), ((23, 214), 16.0, 58, "disc", 0), ((39, 232), 8.5, 70, "sail", .1), ((-14, 212), 12, 74, "sail", 1.), ((-78, 175), 16, 130, "sail", .4), ((-62, 215), 16, 96, "terrace", .2), ((12, 262), 12, 60, "terrace", 1.4), ((-30, 262), 15, 96, "disc", 0)]
    for i, (at, r, h, sort, turn) in enumerate(T): tower(n, at, r, h, sort, turn, i)
    for at, power in (((-22, 88, 6), 9000), ((6, 158, 7), 12000), ((34, 192, 7), 9000), ((187, 372, 12), 42000), ((150, 385, 60), 16000), ((60, 700, 30), 60000)): LAMPS.append((np.array(at, float), power, 3.))
    for i in range(150): a = n.r.uniform(0, TAU); q = np.sqrt(n.r.uniform(.25, 1)) * 116; x, y = -60 + np.cos(a) * q, 262 + np.sin(a) * q; mound(n, (x, y, .5), n.r.uniform(3, 6), n.r.uniform(2.5, 6), 42, 2.0) if y < 280 and x > -95 else None
    for x in np.linspace(-14, 44, 12): palm(n, (x, 158 + .35 * abs(x) + n.r.uniform(-6, 6), .4), n.r.uniform(7, 11), 13, 1.7, .5)
    hoop(n, (187, 420, 46), 41, -.18)
    for at, turn, k in (((62, 250, 82), -1.75, 5.6), ((92, 330, 86), -1.70, 3.8), ((92, 330, 51), -1.72, 2.4)): craft(n, at, turn, k, roll=-.62)
    for i, (x, r, h) in enumerate([(178, 13, 40), (196, 17, 66), (214, 15, 48), (246, 14, 46), (258, 10, 36), (318, 14, 34), (372, 18, 52), (392, 16, 40), (440, 20, 60), (480, 24, 44), (150, 12, 24), (520, 22, 66), (100, 20, 26), (600, 30, 60)]): pillar(n, (x, 860 + 60 * np.sin(i * 2.1), WATER - 2), r * 1.3, h * 1.75, i)
    return n


if __name__ == "__main__":
    import time; t = time.time(); n = street(); j = n.joined(); print("points", len(j["p"]), "triangles", len(j["t"]), "lamps", len(LAMPS), f"{time.time() - t:.1f} s"); [print("zone", z, "points", int((j["zone"] == z).sum()), "of leaves", int(((j["zone"] == z) & (j["mat"] == LEAF)).sum())) for z in range(3)]; print("bad", int((~np.isfinite(j["p"])).any(1).sum()), int((~np.isfinite(j["n"])).any(1).sum()))
