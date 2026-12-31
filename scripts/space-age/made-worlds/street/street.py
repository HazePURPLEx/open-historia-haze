# Open Historia — made worlds: a shopping street of the Liss by their canal, at dusk (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# What stands in it and where. x to the right, y ahead (the street runs along it), z up; he stands at 0, 0. The aim: docs/design/races/cities/pictures/liss-3-shopping-street.jpg. bake.py draws it or works its light out.
import numpy as np
from clay import *

IVORY, WHITE, MARBLE, GOLDEN = lin("#efe3cf"), lin("#f3efe8"), lin("#efe9e4"), lin("#e0a33e")
WARM, SOFT, TEAL = np.array([1., .56, .24]), np.array([1., .69, .385]), np.array([.05, .85, .80])
TEALWALL = lin("#0d3a3e"); WATER = -1.2; LEAFY = [lin(h) for h in ("#4a8a34", "#5fa53c", "#84c24c", "#3b7a2e")]; PINK = [lin(h) for h in ("#d02a86", "#e0479c", "#b51f78")]; ROSY = lin("#ff7f8e")
OPEN, LONG = 2.9, 66.   # where the parapet by the water stands, and how long the street is
FLOOD, LIT = np.array([.075, .062, .055]), np.array([.17, .16, .17])   # what lamps below throw up white walls far off, and what makes ships stand out white

def ember(x, k=1.): return tuple(c * k * mix(a, 1., x) for c, a in zip(SOFT * [1.04, .96, .86], (.92, .70, .42)))   # the light of lamps hidden behind a shell: pale where it is bright (x 1), amber where it ends (0)


# ---------------------------------------------------------------- plants
IVY = (np.array([[0, 0, 0], [-.44, .20, .05], [-.36, .60, 0], [0, 1.02, -.20], [.36, .60, 0], [.44, .20, .05], [0, .48, .10]]), np.array([[6, 1, 0], [6, 2, 1], [6, 3, 2], [6, 4, 3], [6, 5, 4], [6, 0, 5]]), unit(np.array([[0, -.3, 1.], [-.55, -.1, 1], [-.45, .2, 1], [0, .55, 1], [.45, .2, 1], [.55, -.1, 1], [0, 0, 1.]])), np.array([.62, .92, .92, .90, 1.05, 1.05, 1.22]))
NEARLY = (np.array([[0, 0, 0], [-.44, .42, .04], [0, 1, -.18], [.44, .42, .04]]), np.array([[0, 2, 1], [0, 3, 2]]), unit(np.array([[0, -.2, 1.], [-.5, 0, 1], [0, .5, 1], [.5, 0, 1]])), np.array([.75, .92, 1.0, 1.1]))   # the same leaf from afar
BROAD = leaf(4, 6, wide=.31, fold=.10, droop=.30, shape=lambda v: np.sin(np.pi * np.clip(v, 0, 1) ** .72) ** .9)
WHITEPETAL = leaf(4, 8, wide=.27, fold=-.16, droop=.46, shape=lambda v: np.sin(np.pi * np.clip(v, 0, 1) ** 1.35 * .97) ** .9 + .10 * (1 - v))[:3] + ((lambda u, v: (smooth(.10, .52, v) * (.80 + .20 * np.abs(u)) - .10 * (np.abs(u) < .01) * (1 - v)).ravel())(*np.meshgrid(np.linspace(-1, 1, 5), np.linspace(0, 1, 9), indexing="ij")),)   # (its shade: 0 at the heart, 1 in the white)
PETAL = leaf(2, 3, wide=.36, fold=-.10, droop=.30, shape=lambda v: np.sin(np.pi * np.clip(v, 0, 1) ** 1.25 * .93) ** .8)
SLIM = leaf(1, 2, wide=.06, fold=.5, droop=.34, shape=lambda v: (1 - v) ** .5 * np.clip(v * 9, .25, 1))
BLADE = leaf(1, 4, wide=.055, fold=.5, droop=.34, shape=lambda v: (1 - v) ** .5 * np.clip(v * 9, .25, 1))


def greens(n, m): return np.array(LEAFY)[n.r.integers(0, 4, m)] * n.r.uniform(.75, 1.3, (m, 1))


def vines(n, starts, long, thick=1., bloom=0., size=.082):
    """Strands that hang from `starts`, each about so long, with leaves on both sides. bloom: how much of them is flowers."""
    for i, s in enumerate(np.asarray(starts, float)):
        l = long * n.r.uniform(.35, 1.25); m = max(3, int(l / .020 * thick)); t = np.sort(n.r.uniform(0, 1, m)); a = n.r.uniform(0, TAU); path = lambda k: np.stack([s[0] + .10 * l * np.sin(k * 3 + a) * k + .05 * np.cos(a) * np.minimum(k * 5, 1), s[1] + .10 * l * np.cos(k * 2.3 + a) * k + .05 * np.sin(a) * np.minimum(k * 5, 1), s[2] + .06 * np.sin(np.minimum(k * 6, 1) * np.pi) - l * k], -1)
        n.tube(path(np.linspace(0, 1, 7)), np.linspace(.010, .004, 7), 4, lin("#3a5a22"), LEAF, .6, sway=np.linspace(0, .5, 7)); w = n.r.uniform(0, TAU, m); ahead = np.stack([np.cos(w), np.sin(w), n.r.uniform(-2.2, -.7, m)], -1); p = path(t); size_ = size * n.r.uniform(.6, 1.3, m) * (1 - .35 * t); f = n.r.uniform(0, 1, m) < bloom
        if (~f).any(): n.many(IVY if n.zone == 0 else NEARLY, p[~f], ahead[~f], np.stack([np.cos(w), np.sin(w), n.r.uniform(.2, .8, m)], -1)[~f], size_[~f], greens(n, int((~f).sum())), sway=(t * .6)[~f])
        if f.any(): flowers(n, p[f] + ahead[f] * .05, ahead[f], .065, np.array(PINK)[n.r.integers(0, 3, int(f.sum()))], petals=3, sway=(t * .6)[f])


def flowers(n, at, ahead, size, dye, petals=5, heart=None, sway=0.):
    at, ahead = np.asarray(at, float), unit(np.asarray(ahead, float)); m = len(at); side = unit(np.cross(ahead, np.tile([.13, .21, .97], (m, 1)))); other = np.cross(ahead, side); size = np.broadcast_to(size, (m,)); dye = np.broadcast_to(dye, (m, 3)); sway = np.broadcast_to(sway, (m,)); turn = n.r.uniform(0, TAU, m)
    for k in range(petals): w = (turn + k * TAU / petals)[:, None]; out = side * np.cos(w) + other * np.sin(w); n.many(WHITEPETAL if heart is not None and m < 5 else PETAL, at, out + ahead * .55, ahead * .9 - out * .4, size, dye * n.r.uniform(.85, 1.15, (m, 1)) if heart is None or m > 4 else lin("#f0a04a") * [1, .85, 1], rough=.5, sway=sway, glow=np.array([.030, .024, .022]) if heart is not None and m < 5 else None, tip=dye[0] if heart is not None and m < 5 else None)
    if heart is not None:
        for p, a, s in zip(at, ahead, size): n.tube([p, p + a * s * .75], [s * .06, s * .035], 5, heart, LEAF, .6)


def mound(n, at, r, high, many, size=.13, bloom=0., low=-.1):
    """A cushion of small leaves."""
    x, y, z = at; a = n.r.uniform(0, TAU, many); h = n.r.uniform(low, 1, many); c = np.sqrt(np.maximum(0, 1 - h * h)); k = n.r.uniform(.72, 1.05, many); d = np.stack([np.cos(a) * c, np.sin(a) * c, h], -1); lump = 1 + .22 * np.sin(a * 3 + x) * np.sin(h * 5 + y); p = np.array([x, y, z]) + d * np.array([r, r, high]) * (k * lump)[:, None]; f = n.r.uniform(0, 1, many) < bloom; g = greens(n, many) * (.35 + .65 * smooth(.7, 1.0, k))[:, None] * (.55 + .5 * np.clip(h, 0, 1))[:, None]; way = d + n.r.normal(0, .45, (many, 3)) + [0, 0, -.25]
    n.many(IVY if n.zone == 0 else NEARLY, p[~f], way[~f], (d + [0, 0, .8])[~f], size * n.r.uniform(.7, 1.3, int((~f).sum())), g[~f], sway=.15)
    if f.any(): flowers(n, p[f] + d[f] * .03, d[f], size * .55, np.array(PINK)[n.r.integers(0, 3, int(f.sum()))], petals=3, sway=.15)


def broad(n, at, high, many=14, dye=None, spread=.9):
    """A plant of large leaves on stalks."""
    x, y, z = at; a = np.arange(many) * 2.39996 + n.r.uniform(0, 6); k = (np.arange(many) + .5) / many; up = mix(1.7, .30, k); long = high * mix(.75, 1.0, n.r.uniform(0, 1, many)) * mix(.8, 1.1, k); d = unit(np.stack([np.cos(a) * spread, np.sin(a) * spread, up], -1)); foot = np.array([x, y, z]) + np.stack([np.cos(a), np.sin(a), 0 * a], -1) * .05; top = foot + d * (long * .55)[:, None]
    for f, t in zip(foot, top): n.tube([f, mix(f, t, .5) + [0, 0, .04 * high], t], [.014 * high, .011 * high, .008 * high], 4, lin("#4d8a34"), LEAF, .5, sway=.05)
    g = greens(n, many) if dye is None else np.broadcast_to(dye, (many, 3)) * n.r.uniform(.8, 1.2, (many, 1)); n.many(BROAD, top, d * [1, 1, .75], np.stack([-d[:, 0] * .4, -d[:, 1] * .4, np.full(many, 1.)], -1), long * .85, g, rough=.5, sway=.10)


def palm(n, at, high=5., many=17, k=1., fine=1.):
    x, y, z = at; lean = n.r.uniform(-.5, .5, 2) * high * .12; path = lambda t: np.stack([x + lean[0] * t ** 2, y + lean[1] * t ** 2, z + high * t], -1); t = np.linspace(0, 1, int(18 * fine) + 3); n.tube(path(t), (.17 - .07 * t + .018 * (np.arange(len(t)) % 2)) * k, 8, lin("#8d7358"), CLAY, .8); top = path(np.array([1.]))[0]
    for i in range(many):
        a = i * 2.39996 + n.r.uniform(-.2, .2); up = mix(1.05, -.55, (i / many) ** .9); l = 2.5 * k * n.r.uniform(.85, 1.1); s = np.linspace(0, 1, 9); out = l * (s - .12 * s ** 2) * np.cos(up * .75); h = l * (np.sin(up) * s - (.62 + .3 * np.cos(up)) * s ** 2.1 * .85); q = top + np.stack([np.cos(a) * out, np.sin(a) * out, h], -1); n.tube(q, np.linspace(.028, .006, 9) * k, 4, lin("#6b8a3c"), LEAF, .5, sway=s * .5)
        m = int(26 * fine); f = np.repeat(np.linspace(.10, .99, m), 2); side = np.tile([-1, 1], m); p = np.stack([np.interp(f, s, q[:, c]) for c in range(3)], -1); d = unit(np.stack([np.gradient(q[:, c], s) for c in range(3)], -1)); D = np.stack([np.interp(f, s, d[:, c]) for c in range(3)], -1); across = unit(np.cross(D, [0, 0, 1.])); w = np.cross(across, D); n.many(BLADE if fine > .9 else SLIM, p, across * side[:, None] + D * .62 - w * .22 - [0, 0, .12], w + [0, 0, .5], l * .30 * np.sin(np.pi * np.clip(f * .86 + .14, 0, 1)) ** .6 + .05, greens(n, 2 * m) * np.array([1.1, 1.05, .8]), sway=f * .5)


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
    n.sheet(lambda s, t: at(s, t, -.055 * np.abs(np.sin(np.pi * s * ribs)) ** .8 * np.sin(np.pi * np.clip(t * .94 + .06, 0, 1)) ** .5), N, 26, lambda s, t: tuple(c * (.52 + .48 * np.abs(np.sin(np.pi * s * ribs)) ** .55) for c in IVORY), SHELL, False, .42, glow=lambda s, t: np.multiply.outer(np.ones(1), SOFT)[0][:, None, None] * bright * (.10 + .62 * (1 - t) ** 1.6 + .10 * np.abs(np.sin(np.pi * s * ribs))) if False else ember((1 - t) ** 1.3, bright * (.075 + .62 * (1 - t) ** 1.9 + .10 * smooth(.80, 1., t)) * (.72 + .28 * np.abs(np.sin(np.pi * s * ribs)))), uv=lambda s, t: (s * ribs, t))
    thick = lambda t: .10 + .13 * np.sin(np.pi * np.clip(t, 0, 1)) ** .7; n.sheet(lambda s, t: at(s, t, thick(t)), 72, 20, IVORY, CLAY, True, .38)
    t = np.linspace(.02, .985, 14)
    for i in range(1, ribs): n.tube(np.stack(at(np.full(14, i / ribs), t, -.014), -1), .017, 6, GOLDEN)
    s = np.linspace(0, 1, 73); lip = np.stack(at(s, np.ones(73), .055), -1); n.tube(lip, .085, 10, IVORY, CLAY, .36); n.tube(np.stack(at(s, np.ones(73) * 1.0, .005), -1) + [0, -.035, 0], .056, 10, GOLDEN); n.tube(np.stack(at(s, np.ones(73), .125), -1) + [0, -.02, 0], .038, 8, GOLDEN)
    return at, (wb, hb, back)


def fan(n, at, r, high, many=13, bright=1., low=-.10, puff=.13):
    """The back of a shop: cushions between golden ribs that spread from one spot like a scallop, light behind them."""
    x0, y0, z0 = at; a0, a1 = np.pi * (1 - low), np.pi * low; edge = lambda a: 1 / np.sqrt((np.cos(a) / r) ** 2 + (np.maximum(np.sin(a), -.2) / high) ** 2)
    for i in range(many):
        w0, w1 = mix(a0, a1, i / many), mix(a0, a1, (i + 1) / many)
        def f(u, v): a = mix(w0, w1, u); q = edge(a) * (1 + .055 * np.sin(np.pi * u) ** .7) * mix(.10, 1, v); return x0 + np.cos(a) * q, y0 - puff * np.sin(np.pi * u) ** .6 * (.15 + .85 * v) * (1 - .55 * smooth(.86, 1., v)), z0 + np.sin(a) * q
        n.sheet(f, 9, 18, lambda u, v: tuple(c * (.45 + .55 * np.sin(np.pi * u) ** .5) for c in IVORY), SHELL, False, .42, glow=lambda u, v: ember(np.exp(-1.5 * v) * np.sin(np.pi * u) ** .6, bright * (.10 + 1.30 * np.sin(np.pi * u) ** 1.1 * np.exp(-1.75 * v) + .34 * smooth(.84, 1, v))), uv=lambda u, v: (u, v))
        if i: n.tube(np.stack([x0 + np.cos(w0) * edge(w0) * np.linspace(.1, 1, 6), np.full(6, y0 - .02), z0 + np.sin(w0) * edge(w0) * np.linspace(.1, 1, 6)], -1), .017, 6, GOLDEN)
    a = np.linspace(a0, a1, many * 8 + 1); u = (np.linspace(0, 1, many * 8 + 1) * many) % 1; q = edge(a) * (1.012 + .055 * np.sin(np.pi * u) ** .7); n.tube(np.stack([x0 + np.cos(a) * q, np.full(len(a), y0 - .03), z0 + np.sin(a) * q], -1), .030, 8, GOLDEN); n.sheet(lambda u, v: (x0 + np.cos(mix(a0, a1, u)) * .30 * np.sin(v * np.pi / 2), y0 - .16 * np.cos(v * np.pi / 2), z0 + np.sin(mix(a0, a1, u)) * .30 * np.sin(v * np.pi / 2)), 20, 6, IVORY, SHELL, True, .4, glow=SOFT * bright * .55)


def counter(n, r=2.35, a=(-1.05, 1.05), at=(0, 1.75), high=1.02, flutes=44, bright=1.):
    """A counter bent round whoever serves, fluted, marble on top, warm light under its edge and turquoise at its foot."""
    x0, y0 = at; f = lambda w, q: (x0 + np.sin(w) * q, y0 - np.cos(w) * q); A = lambda u: mix(a[0], a[1], u); m = flutes * 6
    n.sheet(lambda u, v: (*f(A(u), r + .034 * np.abs(np.sin(np.pi * u * flutes)) ** .7 - .02), mix(.13, high - .10, v)), m, 7, lambda u, v: tuple(c * (.50 + .50 * np.abs(np.sin(np.pi * u * flutes)) ** .6) for c in WHITE), CLAY, False, .5, glow=lambda u, v: ember(v ** 1.5, bright * (.11 + .95 * v ** 2.6 + .16 * (1 - v) ** 3) * (.50 + .50 * np.abs(np.sin(np.pi * u * flutes)) ** .6)), lit=lambda i: np.minimum(i // 6 * 6 + 3, m)); band = lambda z0, z1, q, dye, mat, glow=None: n.sheet(lambda u, v: (*f(A(u), r + q), mix(z0, z1, v)), 48, 1, dye, mat, False, .28, glow=glow)
    w = np.linspace(a[0], a[1], 49)
    for z, q, k in ((.10, .045, .046), (high - .085, .05, .034)): n.tube(np.stack([*f(w, r + q), np.full(49, z)], -1), k, 8, GOLDEN)
    band(-.0, .10, .0, lin("#d9c9ae"), CLAY); band(.015, .038, .025, TEAL, GLOW, TEAL * 1.9); top = [(-.95, 0.), (-.95, .075), (-.90, .09), (.07, .09), (.105, .075), (.115, .045), (.105, .015), (.07, 0.)]; k = np.array(top)
    n.sheet(lambda u, v: (*f(A(u), r + np.interp(v * 7, range(8), k[:, 0])), high - .06 + np.interp(v * 7, range(8), k[:, 1])), 60, 7, MARBLE, CLAY, True, .12)
    n.sheet(lambda u, v: (*f(A(u), r - .95 + .02), mix(0, high - .05, v)), 40, 5, lin("#bfae93"), CLAY, True, .5)
    for e in (0, 1): n.sheet(lambda u, v: (*f(a[e], r + mix(-.93, .02, u)), mix(0, high - .05, v)), 5, 5, WHITE, CLAY, bool(e), .5)
    n.tube(np.stack([*f(w, r + .055), np.full(49, high - .115)], -1), .012, 5, SOFT, GLOW, glow=SOFT * 3 * bright); return lambda w, q=-.35: np.array([*f(w, r + q), high + .03])


def pendant(n, at, r=.14, drop=.8):
    x, y, z = at; n.tube([[x, y, z + drop], [x, y, z + r]], .008, 5, GOLDEN); n.lathe([(r * 1.05, .02), (r, r * .5), (r * .45, r * .95), (0, r * 1.05), (0, r * .98), (r * .4, r * .88)], 18, GOLDEN, GOLD, at, .3, evened=12); n.ball((x, y, z + r * .15), r * .55, SOFT, GLOW, 7, glow=SOFT * 14)


def niche(n, at, wide=.62, high=1.9, turn=0.):
    """A recess with a round top in dark teal, shelves and jars in it."""
    n.push(at, turn); s = np.linspace(0, 1, 25); f = lambda s, k=1.: (np.where(s < .3, -1., np.where(s > .7, 1., -np.cos((s - .3) / .4 * np.pi))) * wide / 2 * k, np.where(s < .3, s / .3 * (high - wide / 2), np.where(s > .7, (1 - s) / .3 * (high - wide / 2), high - wide / 2 + np.sin(np.clip((s - .3) / .4, 0, 1) * np.pi) * wide / 2 * k)))
    n.sheet(lambda u, v: (f(u)[0], .32 * v, f(u)[1]), 40, 4, TEALWALL, CLAY, False, .5); n.sheet(lambda u, v: (f(u)[0] * v, .32 + 0 * u, mix(high * .5, f(u)[1], v)), 40, 5, TEALWALL, CLAY, False, .5); x, z = f(s); n.tube(np.stack([x, np.full(25, -.01), z], -1), .022, 6, GOLDEN)
    for h in (.55, 1.0, 1.42):
        if h > high - .4: continue
        n.box((0, .17, h), (wide - .03, .28, .025), .008, GOLDEN, GOLD, 1, .25); n.box((0, .30, h + .30), (wide - .1, .012, .012), .004, SOFT, GLOW, 1, glow=SOFT * 7)
        for k in range(3): q = n.r.uniform(.05, .075); x = (k - 1) * wide * .28; l = n.r.uniform(.14, .26); n.lathe([(0, .0), (0, q), (l * .6, q), (l * .8, q * .4), (l, q * .45), (l, 0)], 12, [lin("#cfe9e6"), lin("#e8c9a0"), lin("#8fc7c2")][k], CLAY, (x, .16, h + .013), .15, evened=12)
    n.pop()


def crystal(n, at, h, dye, glow):
    x, y, z = at; n.lathe([(0, .01), (h * .42, h * .20), (h, .004)], 6, dye, CLAY, at, .08, glow=glow, evened=8)


def bell(n, at, r=.17, h=.46):
    """A glass bell on a golden foot."""
    n.lathe([(0, 0), (0, r * 1.18), (.035, r * 1.2), (.05, r * 1.12), (.09, r * 1.10), (.10, r * 1.02), (.10, 0)], 30, GOLDEN, GOLD, at, .25, evened=22); n.lathe([(.10, r)] + [(.10 + h * .55, r)] + [(.10 + h * .55 + h * .45 * np.sin(k), r * np.cos(k)) for k in np.linspace(.1, 1.57, 9)], 30, lin("#dff5f2"), GLASS, at, .03); n.lathe([(.102, r * .9), (.112, r * .9), (.112, 0)], 24, TEAL, GLOW, at, glow=np.array([.2, .9, .85]) * 1.6)


def jeweller(n, top):
    a = [.33, .45, .575]; C, G = lin("#7fe8e4"), np.array([.06, .62, .62])
    for k, w in enumerate(a):
        p = top(w, -.28 - .17 * k); bell(n, p, .15 + .015 * (k == 0), .46 - .07 * k); p = p + [0, 0, .12]
        if k == 0: crystal(n, p + [0, 0, .02], .34, C, G)
        elif k == 1:
            for j in range(7): b = j * 2.4; q = .035 + .055 * (j > 0); crystal(n, p + [np.cos(b) * q, np.sin(b) * q, -.01], .19 - .10 * (j > 0) * n.r.uniform(.4, 1), C, G * .9)
        else: w_ = np.linspace(0, TAU, 25)[:-1]; n.tube(np.stack([p[0] + np.cos(w_) * .085 * .8, p[1] + np.cos(w_) * .085 * .5, p[2] + .13 + np.sin(w_) * .085], -1), .016, 8, GOLDEN, GOLD, .2, glow=WARM * .35, shut=True)
    for w in (-.5, .12): p = top(w, -.40); n.box(p + [0, 0, .02], (.30, .20, .03), .012, lin("#1d5558"), CLAY, 2, .5, turn=w); [n.ball(p + [n.r.uniform(-.1, .1), n.r.uniform(-.06, .06), .05], .018, lin("#f3ead8"), CLAY, 5, .1) for _ in range(9)]


def fruit(n, top):
    trays = [(-.80, ["#f3a51f", "#ffc02e"]), (-.52, ["#d8246f", "#e93d86"]), (-.24, ["#ff8a1f", "#f6b32a"]), (.62, ["#7fb52e", "#a8cf3c"]), (.86, ["#d8361f", "#e8562b"])]
    for w, dyes in trays:
        p = top(w, -.36); n.lathe([(0, 0), (.0, .16), (.07, .23), (.085, .235), (.075, .215), (.02, .15), (.02, 0)], 24, lin("#c9ccd0"), STEEL, p, .3, evened=18)
        for j in range(16): b = j * 2.39996; q = .165 * np.sqrt((j % 9) / 9) * (1 if j < 9 else .6); r = .052; n.ball(p + [np.cos(b) * q, np.sin(b) * q, .06 + (j >= 9) * .065], r, lin(dyes[j % 2]) * n.r.uniform(.85, 1.1), CLAY, 7, .32, k=(1, 1, n.r.uniform(.9, 1.15)))
    for w in (-.98, -.38):
        p = top(w, -.55); n.ball(p + [0, 0, .16], .10, lin("#d99a2b"), CLAY, 9, .6, k=(1, 1, 1.35)); m = 22; a = np.arange(m) * 2.4; e = np.linspace(1.5, .5, m); d = np.stack([np.cos(a) * np.cos(e), np.sin(a) * np.cos(e), np.sin(e)], -1); n.many(BLADE, np.tile(p + [0, 0, .28], (m, 1)), d, np.tile([0, 0, 1.], (m, 1)) - d * .5, .26, lin("#4f8f35"), sway=.02)
    p = top(.18, -.42); n.box(p + [0, 0, .05], (.78, .42, .10), .02, lin("#555a60"), STEEL, 2, .3, turn=.18); n.box(p + [0, 0, .105], (.70, .34, .012), .004, lin("#241a16"), CLAY, 1, .3, turn=.18, glow=WARM * .22)
    for j in range(20): q = p + [n.r.uniform(-.30, .30), n.r.uniform(-.13, .13), .125]; n.ball(q, .042, lin(["#e2703a", "#f0a050", "#c9502a"][j % 3]), CLAY, 6, .22, k=(1.5, .8, .6))


def kitchen(n, wide=1.9, y=1.35, under=None):
    """Behind the food: a wall of steel, a hood, shelves, lamps over the counter. under: half as wide and as high as the arch it must stay below."""
    wb, hb = under or (9., 9.); up = min(2.7, hb * .96); n.sheet(lambda u, v: ((u - .5) * 2 * np.minimum(wide * .95, wb * np.sqrt(np.maximum(0, 1 - (up * v / hb) ** 2.56)) ** .78 * .96), y + .10 + 0 * u, up * v), 20, 20, lin("#b7a58c"), CLAY, False, .5); f = lambda z: (wide * .46 - .30 * smooth(1.9, 2.25, z))
    n.box((.15, y - .30, 2.03), (1.55, .74, .16), .02, lin("#b9b2a8"), STEEL, 2, .28); n.sheet(lambda u, v: (.15 + np.interp(u * 4 % 4, [0, 1, 2, 3, 4], [-1, 1, 1, -1, -1]) * mix(.74, .34, v), y - .30 + np.interp(u * 4 % 4, [0, 1, 2, 3, 4], [-1, -1, 1, 1, -1]) * mix(.34, .20, v), mix(2.10, 2.75, v)), 32, 8, lin("#c2bbb0"), STEEL, False, .26, shut=True); n.box((.15, y - .30, 1.945), (1.3, .5, .012), .004, SOFT, GLOW, 1, glow=SOFT * 5); n.box((.15, y - .24, .92), (1.7, .62, .06), .015, lin("#c9c4bb"), STEEL, 2, .25); n.box((.15, y - .22, .45), (1.66, .56, .86), .02, lin("#8d877d"), STEEL, 2, .35)
    for h in (1.35, 1.72): n.box((-1.05, y - .06, h), (.7, .24, .03), .01, GOLDEN, GOLD, 1, .3); [n.lathe([(0, 0), (0, .06), (.05, .085), (.11, .08), (.13, .05), (.13, 0)], 12, [lin("#e9dcc3"), lin("#2c7a78"), lin("#c98f4a")][k], CLAY, (-1.3 + k * .24, y - .06, h + .015), .3, evened=10) for k in range(3)]
    for k in range(5): n.tube([[-.45 + k * .3, y - .02, 1.78], [-.45 + k * .3, y - .06, 1.52]], .008, 5, lin("#8b8680"), STEEL); n.lathe([(0, 0), (.0, .05), (.05, .06)], 10, lin("#9a948b"), STEEL, (-.45 + k * .3, y - .07, 1.45), .3)


def shop(n, at, turn, sort, k=1., seed=0, wide=2.35, high=3.55, plants=1., bright=1., over=1.25, bar=None, back=1.55, alone=False):
    """One whole shop. at: the middle of its opening on the ground; turn: 0 looks back along the street. alone: nothing stands behind it, so it has a back of its own."""
    n.push((*at, 0), turn, k); a_, (wb, hb, back) = shell(n, wide, high, back, bright=bright, over=over); z0 = 1.18
    if sort == "food": kitchen(n, wide * .8, back - .1, (wb, hb) if alone else None)
    else:
        fan(n, (-.12 * wide, back - .34, z0 + .40), wb * .80, hb - z0 - .48, bright=bright * .9, low=-.012); n.sheet(lambda u, v: ((u - .5) * 2 * (np.minimum(wb * .97, wb * np.sqrt(np.maximum(0, 1 - ((z0 + .40) * v / hb) ** 2.56)) ** .78) if alone else wb * .97), back - .18 + 0 * u, (z0 + .40) * v), 24, 12, TEALWALL, CLAY, False, .45); n.box((0, back - .22, z0 - .02), (wb * 1.75, .42, .05), .015, GOLDEN, GOLD, 2, .28)
        for x in np.linspace(-.8, .8, 9): r = n.r.uniform(.045, .075); h = n.r.uniform(.12, .22); n.lathe([(0, 0), (0, r), (h * .55, r * 1.1), (h * .8, r * .45), (h, r * .5), (h, 0)], 12, [lin("#e9dcc3"), lin("#2c7a78"), lin("#d7a45a")][n.r.integers(0, 3)], CLAY, (x * wb, back - .20, z0 + .005), .22, evened=12)
    # (Behind all: the wall that shuts it, and at both sides a column that swells into the hood.)
    n.sheet(lambda u, v: (arch(u, wb * v, hb * v)[0], back + .02 + 0 * u, arch(u, wb * v, hb * v)[1]), 40, 14, lin("#f0dfc2"), CLAY, False, .5, glow=WARM * .10 * bright)
    for s in (-1, 1): alone or n.sheet(lambda u, v: (s * (wide * mix(.93, .98, v ** 2) + .02) + np.cos(u * TAU) * mix(.19, .13, np.sin(np.pi * np.clip(v * 1.2, 0, 1))), .42 + np.sin(u * TAU) * mix(.19, .13, np.sin(np.pi * np.clip(v * 1.2, 0, 1))), 1.5 * v), 18, 12, IVORY, CLAY, False, .4, shut=True); n.lathe([(0, .24), (.09, .24), (.12, .21), (.12, .1)], 22, GOLDEN, GOLD, (s * wide * .95, .42, 0), .28, evened=8)
    top = counter(n, **(bar or dict(r=wide * .98, a=(-.98, .98), at=(0, wide * .70))), bright=bright)
    q = bar or dict(r=wide * .98, a=(-.98, .98), at=(0, wide * .70)); w = np.linspace(q["a"][0] + .1, q["a"][1] - .1, 9); stop(n, *[(q["at"][0] + np.sin(k) * (q["r"] - .42), q["at"][1] - np.cos(k) * (q["r"] - .42), .54) for k in w], (-wb, back, wb, back, .35), (-wide * .95, .42, -wb, back, .3), (wide * .95, .42, wb, back, .3))
    if alone:
        # (Its back: a dome of ivory between golden ribs, like the outside of a scallop, warm light along its foot.)
        lie = lambda s, v: (arch(s, wb + .10, hb + .10)[0] * np.cos(v * np.pi / 2) ** .8, back - .03 + .85 * np.sin(v * np.pi / 2), arch(s, wb + .10, hb + .10)[1] * np.cos(v * np.pi / 2) ** .8); n.sheet(lambda s, v: lie(s, v * .995), 60, 16, IVORY, CLAY, False, .38, glow=lambda s, v: tuple(c * .20 * np.exp(-lie(s, v)[2] / .35) for c in SOFT)); t = np.linspace(0, .97, 14)
        for s in np.linspace(.08, .92, 9): n.tube(np.stack(lie(np.full(14, s), t), -1), .020, 6, GOLDEN)
        n.ball((0, back + .82, .06), .16, GOLDEN, GOLD, 8, .26); w = np.linspace(0, 1, 40); n.tube(np.stack([*lie(w, 0 * w)[:2], lie(w, 0 * w)[2]], -1) + [0, .02, 0], .045, 8, GOLDEN)
    if sort == "jewels": jeweller(n, top); alone or niche(n, (wb * .80, back - .42, .62), .50, 1.75, -.35)
    elif sort == "food": fruit(n, top); [pendant(n, (x, .15, 2.05), .13, 1.0) for x in (-.85, -.2, .55)]
    else:
        for w in np.linspace(-.8, .8, 7): p = top(w, -.40); h = n.r.uniform(.16, .36); r = n.r.uniform(.06, .10); n.lathe([(0, 0), (0, r * .7), (h * .4, r * 1.15), (h * .75, r * .5), (h, r * .75), (h, 0)], 18, [lin("#2f8f8c"), lin("#e4b873"), lin("#d9694f"), lin("#efe6d6")][n.r.integers(0, 4)], CLAY, p, .14, evened=16)
        [pendant(n, (x, .1, 2.15), .12, 1.0) for x in (-.7, .7)]
    if plants:
        s = np.clip(np.concatenate([n.r.normal(.40, .13, int(34 * plants)), n.r.normal(.74, .05, int(12 * plants))]), .08, .92); p = np.stack(a_(s, np.full(len(s), 1.0), .16), -1) + [0, -.05, .05]; vines(n, p, .62, bloom=.02); vines(n, p[::4] + [0, .1, .05], 1.05, bloom=.02); s2 = np.clip(np.concatenate([n.r.normal(.42, .16, int(26 * plants)), n.r.normal(.80, .07, int(12 * plants))]), .06, .94); t2 = n.r.uniform(.55, .97, len(s2))
        for q in np.stack(a_(s2, t2, .20), -1): mound(n, q, .42, .26, 170, .12, bloom=.02 if n.r.uniform() < .85 else .5)
    n.pop()


# ---------------------------------------------------------------- the street's own things
def lamp(n, at, high=4.0, turn=0., power=1.):
    """Golden, with two arms that bend out of one stem, a globe on each."""
    stop(n, (*at, .22)); n.push((*at, 0), turn); n.lathe([(0, 0), (0, .19), (.05, .19), (.08, .16), (.34, .125), (.36, .15), (.40, .15), (.43, .10), (.60, .072)], 26, GOLDEN, GOLD, rough=.24, evened=26); n.tube([[0, 0, .5], [0, 0, high * .55]], .080, 14, GOLDEN, rough=.22); n.lathe([(0, .062), (.03, .085), (.07, .085), (.10, .062)], 18, GOLDEN, GOLD, (0, 0, high * .52), .22)
    for s in (-1, 1): t = np.linspace(0, 1, 22); a = np.pi * smooth(.25, 1, t); x = s * (.018 + .55 * (1 - np.cos(np.pi * np.clip((t - .22) / .78, 0, 1))) / 2 * 1.0); z = high * .55 + (high * .42) * np.where(t < .72, np.sin(t / .72 * np.pi / 2), 1 - .10 * ((t - .72) / .28) ** 2 * 1.4); n.tube(np.stack([x, 0 * x, z], -1), np.linspace(.064, .038, 22), 12, GOLDEN, rough=.22); g = (s * .568, 0, high * .97 - .30 - high * .06); n.tube([[s * .568, 0, z[-1]], [s * .568, 0, g[2] + .24]], .028, 10, GOLDEN); n.lathe([(.235, .02), (.225, .10), (.19, .155), (.175, .16)], 20, GOLDEN, GOLD, g, .24, evened=8); n.ball(g, .245, np.array([1, .86, .66]), GLOW, 14, glow=np.array([1., .74, .42]) * 2.3 * power); LAMPS.append((n.world(np.array([g]), np.zeros((1, 3)))[0][0], 44. * power, .5))
    n.pop()


def bed(n, at, long, wide, high=.36, turn=0., lit=True):
    """A raised bed with round ends, a line of turquoise at its foot."""
    n.push((*at, 0), turn); c = max(0, long / 2 - wide / 2); q = lambda u, r: (np.cos(u * TAU) * r, np.sin(u * TAU) * r + np.sign(np.sin(u * TAU)) * c * np.minimum(1, np.abs(np.sin(u * TAU)) * 6)); r0 = wide / 2; rows = np.array([(-.02, .05), (-.02, .075), (0., .085), (0., high - .05), (-.01, high - .02), (-.04, high), (-.11, high), (-.14, high - .02), (-.15, high - .10)])
    n.sheet(lambda u, v: (*q(u, r0 + np.interp(v * 8, range(9), rows[:, 0])), np.interp(v * 8, range(9), rows[:, 1])), 72, 8, MARBLE, CLAY, False, .3, shut=True); n.sheet(lambda u, v: (*q(u, (r0 - .14) * v), high - .08 + .05 * (1 - v)), 40, 6, lin("#2b1d14"), CLAY, True, .9, shut=True)
    stop(n, (0, -c, 0, c, r0 + .08))
    if lit: n.sheet(lambda u, v: (*q(u, r0 - .012), mix(.012, .055, v)), 72, 1, TEAL, GLOW, False, glow=TEAL * 2.8, shut=True)
    n.pop(); return high - .05


def planted(n, at, long, wide, turn=0., rich=1., bloom=True):
    h = bed(n, at, long, wide, turn=turn); n.push((*at, h), turn); m = max(2, int(long * 1.5 * rich))
    for i in range(m): y = (i + .5) / m * (long - wide * .7) - (long - wide * .7) / 2; x = n.r.uniform(-.18, .18) * wide; broad(n, (x, y, 0), n.r.uniform(.62, 1.0) * min(1.0, wide), int(15 * rich)); mound(n, (-x * 1.4, y + .2, 0), wide * .40, .24, int(170 * rich), .15, .02)
    if bloom: k = int(4 * rich) + 2; a = n.r.uniform(-1, 1, k); p = np.stack([n.r.uniform(-.42, .42, k) * wide, a * long * .38, n.r.uniform(.22, .48, k)], -1); flowers(n, p, np.stack([p[:, 0] * 1.6, -np.ones(k), np.full(k, .8)], -1), .115, np.array([ROSY, lin("#f2559a"), lin("#ff6f8f")])[n.r.integers(0, 3, k)], heart=lin("#ffd36b"))
    n.pop()


def parapet(n, x, y0, y1, high=.44):
    """The low wall by the water: marble, a golden line, warm light thrown up it."""
    rows = np.array([(0., .0), (0., .06), (-.02, .08), (-.02, high - .07), (0., high - .05), (.015, high - .02), (.04, high), (.40, high), (.43, high - .02), (.445, high - .05), (.44, .0), (.44, WATER - .3)]); k = len(rows) - 1; m = int((y1 - y0) / .16); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(rows, axis=0).T))]); d = d / d[-1]; fine = np.unique(np.concatenate([d, np.linspace(0, 1, 26)]))
    n.sheet(lambda u, v: (x + np.interp(np.interp(v, np.linspace(0, 1, len(fine)), fine), d, rows[:, 0]), mix(y0, y1, u), np.interp(np.interp(v, np.linspace(0, 1, len(fine)), fine), d, rows[:, 1])), m, len(fine) - 1, MARBLE, CLAY, True, .22, glow=lambda u, v: tuple(k * .95 * np.exp(-((((mix(y0, y1, u) - y0 - .8 + .95) % 1.9) - .95) / .30) ** 2) * np.exp(-np.maximum(0, np.interp(np.interp(v, np.linspace(0, 1, len(fine)), fine), d, rows[:, 1]) - .05) / .20) * (np.interp(v, np.linspace(0, 1, len(fine)), fine) < d[5]) for k in SOFT)); n.tube([[x - .012, y, .085] for y in np.linspace(y0, y1, 12)], .028, 8, GOLDEN); n.tube([[x - .004, y, high - .06] for y in np.linspace(y0, y1, 12)], .017, 6, GOLDEN)
    for y in np.arange(y0 + .8, y1, 1.9): n.box((x - .035, y, .035), (.05, .16, .03), .01, GOLDEN, GOLD, 1); n.box((x - .035, y, .052), (.03, .12, .006), .002, SOFT, GLOW, 1, glow=SOFT * 20); LAMPS.append((np.array([x - .12, y, .10]), 2.2, .06))


def bridge(n, y=37., x0=OPEN - .2, x1=16.6, wide=3.6, rise=2.6):
    """One bow from bank to bank."""
    lie = lambda s: .02 + rise * np.sin(np.pi * s) ** 1.15; X = lambda s: mix(x0, x1, s); n.sheet(lambda u, v: (X(u), y + (v - .5) * wide, lie(u)), 60, 12, lin("#cfc8c6"), CLAY, False, .25); under = lambda s: WATER - .2 + (lie(.5) - .42 - WATER + .2) * np.sin(np.pi * np.clip(s, 0, 1)) ** .62
    n.sheet(lambda u, v: (X(mix(.04, .96, u)), y + (v - .5) * wide * .94, under(u)), 60, 8, IVORY, CLAY, True, .4, glow=SOFT * .16)
    for s in (-1, 1):
        e = y + s * wide / 2; n.sheet(lambda u, v: (X(u), e + s * .10 * np.sin(np.pi * v) ** .5 - s * .05 * (1 - v), mix(np.minimum(np.where((u > .04) & (u < .96), under(np.clip((u - .04) / .92, 0, 1)), WATER - .2), lie(u)), lie(u) + .16, v)), 84, 12, IVORY, CLAY, s > 0, .36, glow=SOFT * .10); t = np.linspace(0, 1, 60); n.tube(np.stack([X(t), np.full(60, e + s * .06), lie(t) + .16], -1), .045, 8, IVORY, CLAY); n.tube(np.stack([X(t), np.full(60, e + s * .03), lie(t) + 1.02], -1), .032, 8, GOLDEN); n.tube(np.stack([X(t), np.full(60, e + s * .03), lie(t) + .62], -1), .012, 6, GOLDEN)
        for k in np.linspace(.02, .98, 27): n.tube([[X(k), e + s * .03, lie(k) + .15], [X(k), e + s * .03, lie(k) + 1.02]], .016, 6, GOLDEN)
        q = np.linspace(.06, .94, 60); n.tube(np.stack([X(mix(.04, .96, q)), np.full(60, e + s * .075), under(q) + .06], -1), .014, 5, TEAL, GLOW, glow=TEAL * 1.8)
    for f in (.18, .5, .82): LAMPS.append((np.array([X(f), y, lie(f) + .5]), 3.5, .1))


def boat(n, at, turn, k=1.):
    """A shell of a boat with a glass roof."""
    n.push(at, turn, k); L, W = 2.7, .92; plan = lambda t: W * np.sin(np.pi * np.clip((t * .93 + .07), 0, 1)) ** .55 * (1 - .22 * t); sec = np.array([(.0, -.18), (.45, -.17), (.80, -.05), (.97, .16), (1., .36), (.97, .50), (.90, .56)]); Y = lambda t: mix(-L * .92, L, t); lift = lambda t: .16 * t ** 2.5 + .03
    for s in (-1, 1): n.sheet(lambda u, v: (s * plan(u) * np.interp(v * 6, range(7), sec[:, 0]), Y(u), np.interp(v * 6, range(7), sec[:, 1]) + lift(u) * v), 48, 12, WHITE, CLAY, s < 0, .18, glow=LIT * .25); t = np.linspace(0, 1, 40); n.tube(np.stack([s * plan(t) * 1.01, Y(t), .30 + lift(t) * .8], -1), .022, 6, GOLDEN); n.tube(np.stack([s * plan(t) * .93, Y(t), .0 + lift(t) * .3], -1), .024, 5, TEAL, GLOW, glow=TEAL * 6); n.tube(np.stack([s * plan(t) * .90, Y(t), .57 + lift(t)], -1), .03, 6, WHITE, CLAY, .2)
    n.sheet(lambda u, v: ((v - .5) * 2 * plan(u) * .9, Y(u), .555 + lift(u) + .05 * np.sin(np.pi * v)), 40, 8, WHITE, CLAY, True, .2); a, b = -1.75, 1.35; roof = lambda u, v, o=0: (np.cos(np.pi * (1 - v)) * (.72 + o) * np.sin(np.pi * np.clip(u * .90 + .05, 0, 1)) ** .32, mix(a, b, u), .60 + (np.sin(np.pi * v) ** .8) * (.80 + o) * np.sin(np.pi * np.clip(u * .82 + .10, 0, 1)) ** .5); n.sheet(roof, 30, 16, lin("#bfe6e8"), GLASS, True, .03)
    for u in (.08, .34, .60, .88): v = np.linspace(0, 1, 17); n.tube(np.stack(roof(np.full(17, u), v, .012), -1), .026, 6, WHITE if u != .34 else GOLDEN, CLAY if u != .34 else GOLD, .25)
    n.sheet(lambda u, v: roof(u, mix(.36, .64, v), .02), 24, 6, WHITE, CLAY, True, .2); n.box((0, .1, .60), (1.0, 2.2, .04), .01, SOFT, GLOW, 1, glow=SOFT * 1.1)
    for y in (-.9, -.1, .7): n.box((0, y, .78), (.95, .34, .16), .05, lin("#c98a4b"), CLAY, 2, .6); n.box((0, y - .19, .98), (.95, .09, .34), .04, lin("#c98a4b"), CLAY, 2, .6)
    LAMPS.append((n.world(np.array([[0, 0, 1.2]]), np.zeros((1, 3)))[0][0], 5., .2)); n.pop()


def tables(n, at, many=2, seats=3):
    for k in range(many):
        x, y = at[0] + (k % 2) * 2.0, at[1] + k * 1.9; n.push((x, y, at[2])); stop(n, (0, 0, .5)); n.lathe([(0, .24), (.03, .22), (.05, .05), (.68, .04), (.70, .42), (.74, .44), (.745, 0)], 20, IVORY, CLAY, rough=.3, evened=20); n.ball((0, 0, .84), .06, SOFT, GLOW, 6, glow=SOFT * 8)
        for j in range(seats): a = j * TAU / seats + .4; n.push((np.cos(a) * .82, np.sin(a) * .82, 0), a + np.pi / 2); n.box((0, 0, .44), (.42, .42, .06), .025, lin("#e4d4bb"), CLAY, 2); n.sheet(lambda u, v: ((u - .5) * .42, -.20 - .06 * v, .48 + .42 * v), 6, 5, lin("#e4d4bb"), CLAY); [n.tube([[a_ * .17, b_ * .17, 0], [a_ * .16, b_ * .16, .43]], .013, 5, GOLDEN) for a_ in (-1, 1) for b_ in (-1, 1)]; n.pop()
        n.pop()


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


LAMPS, STOPS = [], []


def stop(n, *rows, high=2.4):
    """What one can't walk through: rings [x, y, r]; or, of four numbers more, a line of them from x, y to x, y."""
    for row in rows:
        if len(row) == 5: x0, y0, x1, y1, r = row; many = max(1, int(np.ceil(np.hypot(x1 - x0, y1 - y0) / max(.3, r * 1.3)))); pts = [(mix(x0, x1, k), mix(y0, y1, k), r) for k in np.linspace(0, 1, many + 1)]
        else: pts = [row]
        for x, y, r in pts: p = n.world(np.array([[x, y, 0.]]), np.zeros((1, 3)))[0][0]; STOPS.append([round(float(p[0]), 2), round(float(-p[1]), 2), round(float(r), 2), round(float(p[2]), 2), high])




def street(quick=False):
    n = Net(11); LAMPS.clear(); STOPS.clear()
    # ---- zone 0: near
    # The ground: slabs; its light comes from its own picture (uv: metres).
    n.sheet(lambda u, v: (mix(-7.5, OPEN + .05, u), mix(-9., LONG, v), 0 * u), 26, 160, lin("#8b8b8a"), STONE, False, .2, uv=lambda u, v: (mix(-7.5, OPEN + .05, u), mix(-9., LONG, v)))
    # The shops, turned a little to whoever comes along.
    rows = [((-3.85, 7.0), .50, "jewels", 1., 1.), ((-1.62, 10.7), 1.02, "food", 1., .45), ((-1.75, 16.4), 1.2, "vases", 1., .5), ((-1.75, 22.), 1.2, "jewels", 1., .5), ((-1.75, 27.6), 1.2, "food", 1., .5), ((-1.75, 33.2), 1.2, "vases", 1., .5), ((-1.75, 38.8), 1.2, "jewels", 1., .4), ((-1.75, 44.4), 1.2, "vases", 1., .4), ((-1.75, 50.), 1.2, "food", 1., .3), ((-3.2, -1.2), 1.2, "vases", 1., .8)]
    for i, (at, turn, sort, k, plants) in enumerate(rows): n.zone = 0 if at[1] < 14 else 1; shop(n, at, turn, sort, k, i, plants=plants, over=1.5 if i else 1.2, high=3.15 if i else 4.05, wide=1.95 if i else 2.1, back=1.7, bar=None if i else dict(r=3.05, a=(-1.05, .67), at=(-1.04, -.34))); d = np.array([np.sin(turn), -np.cos(turn)]); LAMPS.append((np.array([at[0] + d[0] * .9, at[1] + d[1] * .9, 2.45]), 38., .9)); LAMPS.append((np.array([at[0] - d[0] * .5, at[1] - d[1] * .5, 2.2]), 17., .6))
    # (Between two shops nobody gets through to their backs.)
    side = lambda row, s: (row[0][0] + s * 1.85 * np.cos(row[1]) - .42 * np.sin(row[1]), row[0][1] + s * 1.85 * np.sin(row[1]) + .42 * np.cos(row[1])); n_ = Net(1); stop(n_, *[(*side(a, 1), *side(b, -1), .2) for a, b in zip(rows[1:-1], rows[2:-1])])
    n.zone = 1
    # Behind them one long house of two storeys with round corners, warm windows, and gardens that hang over its edge.
    X = -5.0; n.sheet(lambda u, v: (X - .5 * smooth(.45, .55, v) + .25 * np.sin(u * 40), mix(-10, LONG - 4, u), 8.2 * v), 200, 30, IVORY, CLAY, False, .45); wave = lambda u: .5 * np.sin(u * 23) + .25 * np.sin(u * 51)
    for z, o in ((4.45, .9), (8.0, .5)):
        n.sheet(lambda u, v: (X + o + wave(u) + .22 * np.sin(np.pi * v) ** .5 - (1 - np.sin(np.pi * v) ** .5) * .5, mix(-10, LONG - 4, u), z + (v - .5) * .52), 200, 8, IVORY, CLAY, False, .38); u = np.linspace(0, 1, 160); n.tube(np.stack([X + o + wave(u) + .24, mix(-10, LONG - 4, u), np.full(160, z + .17)], -1), .028, 6, GOLDEN); n.sheet(lambda u, v: (mix(X - .4, X + o + wave(u), v), mix(-10, LONG - 4, u), z + .22 + 0 * u), 160, 3, lin("#3c2a1c"), CLAY, True, .9); n.sheet(lambda u, v: (mix(X - .4, X + o + wave(u) + .1, v), mix(-10, LONG - 4, u), z - .25 + 0 * u), 160, 3, IVORY, CLAY, False, .5); n.tube(np.stack([X + o + wave(u) + .02, mix(-10, LONG - 4, u), np.full(160, z - .27)], -1), .022, 5, SOFT, GLOW, glow=SOFT * 4)
        for y in np.arange(-9, LONG - 5, .85 if z < 5 else 1.3): n.zone = 0 if y < 14 else 1; u_ = (y + 10) / (LONG + 6); x = X + o + float(wave(np.array(u_))); near = y < 20; mound(n, (x - .25, y, z + .25), .75, n.r.uniform(.4, .9), 150 if near else 60, .16 if near else .24, bloom=.45 if n.r.uniform() < .22 else .02); vines(n, [(x + .22, y + n.r.uniform(-.4, .4), z + .24) for _ in range(5 if near else 3)], 1.5 if z < 5 else 1.1, bloom=.35 if n.r.uniform() < .2 else 0., size=.14 if near else .2, thick=1 if near else .6)
    n.zone = 1
    for y in np.arange(-8, LONG - 6, 2.9): n.sheet(lambda u, v: (X - .42 + .06 * np.sin(np.pi * u), y + (u - .5) * 1.9 * np.minimum(1, np.sqrt(np.maximum(0, 1 - np.maximum(0, (v - .55) / .45) ** 2)) + .02), 5.0 + 2.3 * v), 10, 10, lin("#ffe0b0"), PANES, False, .1, glow=SOFT * .9, uv=lambda u, v: (u * 1.9 + y, v * 2.3))
    # The water's side.
    n.zone = 0; parapet(n, OPEN, -9., 36.); n.zone = 1; parapet(n, OPEN, 38.4, LONG); n.zone = 0
    planted(n, (2.05, 9.25), 2.9, 1.55, rich=1.3); lamp(n, (2.2, 11.1), turn=.05); lamp(n, (1.7, 0.2), turn=.0, power=.8); n.zone = 1
    for y, l in ((18.0, 2.4), (25.2, 2.4), (32.0, 2.4), (43., 2.6), (52, 2.6)): planted(n, (2.1, y), l, 1.35, rich=.8)
    for y in (19.7, 28.6, 40.5, 49., 57.5): lamp(n, (1.7, y), turn=.05)
    bridge(n); boat(n, (10.2, 22.5, WATER + .10), -1.12, 1.0); boat(n, (12.5, 52., WATER + .10), .3, .9)
    # The other bank: a terrace with two shells, tables, palms.
    n.sheet(lambda u, v: (mix(16.4, 44, v), mix(18, 70, u), .02 + 0 * u), 60, 30, lin("#9a929a"), CLAY, True, .3); n.sheet(lambda u, v: (16.4 + 0 * u + .1 * np.sin(np.pi * v), mix(18, 70, u), mix(WATER - .3, .04, v)), 80, 6, MARBLE, CLAY, True, .35); n.tube([[16.36, y, -.10] for y in np.linspace(18, 70, 14)], .03, 6, GOLDEN); n.tube([[16.33, y, -.55] for y in np.linspace(18, 70, 14)], .025, 5, TEAL, GLOW, glow=TEAL * 2.6); n.sheet(lambda u, v: (mix(16.4, 44, u), 18 + 0 * u, mix(WATER - .3, .04, v)), 40, 5, MARBLE, CLAY, False, .35)
    for at, k, z in (((22.6, 33.), 1.5, 0), ((23.4, 41.), 1.35, 0), ((25.2, 50.), 1.3, 0), ((26., 58), 1.2, 0)): n.push((0, 0, z)); shop(n, at, -1.05, "vases", k, 3, plants=.5); n.pop(); LAMPS.append((np.array([at[0] - 1.6 * k, at[1] - .8 * k, 2.6 * k]), 60., .5))
    n.sheet(lambda u, v: (32.5 + 3.8 * np.cos(u * TAU), 47 + 7 * np.sin(u * TAU), 4.6 * v), 40, 12, IVORY, CLAY, False, .4, shut=True); n.sheet(lambda u, v: (32.5 + 4.6 * np.cos(u * TAU) * v, 47 + 8 * np.sin(u * TAU) * v, 4.6 + 0 * u), 40, 4, lin("#4b5f3a"), CLAY, True, .8, shut=True); n.push((0, 0, 4.6)); shop(n, (29.6, 46.5), -.95, "vases", 1.5, 5, plants=.5); n.pop(); LAMPS.append((np.array([28.2, 45.4, 8.0]), 60., .5))
    for a in np.linspace(0, TAU, 22, endpoint=False): mound(n, (32.5 + 4.5 * np.cos(a), 47 + 7.8 * np.sin(a), 4.6), .8, .7, 60, .24, .05); vines(n, [(32.5 + 4.7 * np.cos(a + d), 47 + 8.1 * np.sin(a + d), 4.6) for d in (0, .1)], 1.3, size=.2, thick=.5)
    tables(n, (17.4, 28.5, .02), 4); tables(n, (18.6, 40.4, .02), 4); tables(n, (18.8, 48.6, .02), 3)
    for at, h in (((18.6, 25.5), 4.2), ((26.5, 45.5), 4.6), ((30.5, 40.), 8.4), ((22.5, 24.0), 5.4), ((28.0, 53.), 4.6), ((27, 26), 6.5), ((36, 47), 10.), ((24, 21), 4.6), ((19, 20.5), 4.), ((25, 66), 5.), ((21, 68), 4.6)): palm(n, (*at, 0), h, fine=.75)
    for y in np.arange(19, 68, 1.7): mound(n, (16.9 + n.r.uniform(0, .5), y, .02), .55, .5, 46, .2, .12) if not any(abs(y - q) < 1.6 for q in (37, 29.5, 31, 33.5, 39.5, 41.5, 46, 48)) else None
    for y in np.linspace(60, LONG + 2, 4): palm(n, (n.r.uniform(-3, 1.5), y, 0), n.r.uniform(4, 6), fine=.7)
    for at in ((-1.35, 13.6), (-1.35, 19.2), (-1.35, 24.8), (-1.35, 30.4)): n.push((*at, 0)); n.lathe([(0, .20), (.04, .24), (.34, .30), (.38, .31), (.38, .26), (.30, .24), (.30, 0)], 22, IVORY, CLAY, rough=.35, evened=16); n.pop(); broad(n, (*at, .30), .95, 13)
    # A plant with white flowers close to him, low on the left.
    n.zone = 0; broad(n, (-1.98, 2.35, .0), 1.0, 15); broad(n, (-2.25, 2.8, .0), 1.0, 12); mound(n, (-2.0, 2.4, .25), .42, .42, 160, .12); mound(n, (-1.95, 14.0, 4.1), .85, .75, 420, .13, bloom=.8); flowers(n, [(-1.62, 2.15, .84), (-1.72, 2.22, .60), (-2.35, 3.6, 3.02)], [(.35, -1, .25), (.35, -1, .15), (.4, -1, -.1)], .135, lin("#e2d6cd"), heart=lin("#ffb04a"), sway=.1)
    # What holds him on the street, the bridge and the other bank.
    n_ = Net(1); stop(n_, (OPEN + .22, -9, OPEN + .22, 35.2, .24), (OPEN + .22, 38.8, OPEN + .22, LONG, .24), (-4.7, -9, -4.7, LONG, .3), (-4.7, -9, OPEN, -9, .3), (-4.7, 58.5, OPEN, 58.5, .3), (OPEN, 35.2, 16.6, 35.2, .16), (OPEN, 38.8, 16.6, 38.8, .16), (16.55, 18.2, 16.55, 35.2, .16), (16.55, 38.8, 16.55, 62, .16), (16.5, 18.2, 27, 18.2, .3), (16.5, 62, 27, 62, .3), (27, 18.2, 27, 62, .3), high=6.); stop(n_, *[(2.62, y - l / 2 + .15, 2.62, y + l / 2 - .15, .46) for y, l in ((9.25, 2.9), (18., 2.4), (25.2, 2.4), (32., 2.4), (43., 2.6), (52., 2.6))], high=1.2); stop(n_, *[(*at, .34) for at in ((-1.35, 13.6), (-1.35, 19.2), (-1.35, 24.8), (-1.35, 30.4), (18.6, 25.5), (22.5, 24.), (19, 20.5), (24, 21))])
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
