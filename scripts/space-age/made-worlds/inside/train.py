# Open Historia — made worlds: the train of the Liss (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Two carriages, shaped like the shops and lit like them: `car0`, the first and the last, with a nose one looks out of, and `car1` between them. z along the line, -z ahead; y from the quay's stones, its rail 1.3 below.
# It touches nothing: it hangs over its rail on a line of light.
import numpy as np
import parts as P
from art import place
from clay import TURN, blend, lin, luck

GOLD, BRONZE, PEARL, GREEN, DARK, TEAL, SEA = P.GOLD, P.BRONZE, P.PEARL, P.GREEN, P.DARK, P.TEAL, "#8ff5ea"
arc, LOW, FLOOR, END, NOSE, LONG = P.arc, -1.3, 1.02, 10.32, -7.0, 5.3
# Its line across, from under its floor (0) over the side to the middle of its roof (1): half as wide, how high over its rail. It fits the tunnel's lining (kitCanal.js `portal`).
LINE = np.array([[0, .46], [.95, .47], [1.62, .66], [1.98, 1.02], [2.12, 1.50], [2.09, 2.05], [1.93, 2.55], [1.62, 2.94], [1.10, 3.22], [.55, 3.34], [0, 3.37]])
STEP = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(LINE, axis=0), axis=1))]); STEP /= STEP[-1]
_fine = np.linspace(0, len(LINE) - 1, 401)


def _bent(v):
    m = len(LINE) - 1; t = np.interp(v, STEP, np.arange(m + 1)); i = np.clip(t.astype(int), 0, m - 1); f = (t - i)[:, None]; g = lambda n: np.where((n < 0)[:, None], LINE[np.clip(-n, 0, m)] * [-1, 1], np.where((n > m)[:, None], LINE[np.clip(2 * m - n, 0, m)] * [-1, 1], LINE[np.clip(n, 0, m)])); return 0.5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * f + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * f ** 2 + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * f ** 3)


def skin(t, z, inset=0.0, head=False):
    """A point of its skin: t from -1 (under the floor) over the left side, the roof (0) and the right side to 1; `inset`: so far inside. Its nose closes in a bow."""
    t, z = np.broadcast_arrays(np.asarray(t, float), np.asarray(z, float)); s, v = np.where(t < 0, -1.0, 1.0), 1 - np.abs(t); p = _bent(v); d = _bent(np.minimum(1, v + .004)) - _bent(np.maximum(0, v - .004)); d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; x, y = p[:, 0] - d[:, 1] * inset, p[:, 1] + d[:, 0] * inset; x = np.maximum(x, 0)
    if head: e = np.clip((NOSE - z) / (LONG - inset * .8), 0, 1); f = (1 - e ** 2.1) ** .62; g = (1 - e ** 2.3) ** .58; x, y = x * f, 1.02 + (y - 1.02) * np.where(y > 1.02, g, np.maximum(g, .0) ** .8)
    return s * x, y, z


# (A round hole with straight sides in a field of the skin: t, z.)
def oval(u, t0, t1, z0, z1, power=5.0):
    a = u * TURN; c, s = np.cos(a), np.sin(a); r = (np.abs(c) ** power + np.abs(s) ** power) ** (-1 / power); return (t0 + t1) / 2 + (t1 - t0) / 2 * s * r, (z0 + z1) / 2 + (z1 - z0) / 2 * c * r


def square(u, t0, t1, z0, z1, own, size):
    """Where the field ends, seen from the hole's middle past the hole's own point."""
    t, z, ct, cz = own; dt, dz = t - ct, z - cz; k = np.minimum(np.where(dt > 0, t1 - ct, ct - t0) / np.maximum(np.abs(dt), 1e-7), np.where(dz > 0, z1 - cz, cz - z0) / np.maximum(np.abs(dz), 1e-7)); f, g = ct + dt * k, cz + dz * k
    # (Its corners stay whole: whoever comes nearest goes there.)
    a = np.arctan2(dt / size[0], dz / size[1])
    for c, d in ((t0, z0), (t0, z1), (t1, z0), (t1, z1)): off = np.angle(np.exp(1j * (a - np.arctan2((c - ct) / size[0], (d - cz) / size[1])))); near = np.abs(off) < np.pi / size[2] * 1.02; f, g = np.where(near, c, f), np.where(near, d, g)
    return f, g


def pane(k, field, hole, head=False, power=5.0, many=88, glass=True, rim=GOLD, lit=None, part=True):
    """A piece of the wall with a window in it: white outside and in, thick between, a thin edge of gold, glass."""
    (a0, a1, b0, b1), (t0, t1, z0, z1) = field, hole; mid = ((t0 + t1) / 2, (z0 + z1) / 2); n = k.less(many, 24)
    def at(u, v, inset): t, z = oval(u, t0, t1, z0, z1, power); f, g = square(u, a0, a1, b0, b1, (t, z, *mid), ((t1 - t0) / 2, (z1 - z0) / 2, n)); return skin(t + (f - t) * v, z + (g - z) * v, inset, head)
    x, y, z = skin(np.array([mid[0]]), np.array([mid[1]]), 0, head); out = np.array([x[0], y[0] - 1.6, 0 if not head else (mid[1] - NOSE) * .8]); out /= np.linalg.norm(out)
    k.part = "front"; k.sheet(lambda u, v: at(u, v ** 1.4, -.03 * np.clip(1 - v * 9, 0, 1) ** 2), n, 7, "pearl", PEARL, out=out, small=False)
    edge = lambda o, i: [tuple(c[0] for c in skin(np.array([mid[0] + (q[0][0] - mid[0]) * o]), np.array([mid[1] + (q[1][0] - mid[1]) * o]), i, head)) for q in (oval(np.array([w]), t0, t1, z0, z1, power) for w in np.linspace(0, 1, 65)[:-1])]
    k.tube(edge(1.0, -.035), .013, "gold", rim, 6, 64, shut=True)
    k.part = "room"; k.sheet(lambda u, v: at(u, v ** 1.2, .12), n, 4, "shell", PEARL, out=-out, small=False)
    def reveal(u, v): a, b = at(u, 0 * v, -.03), at(u, 0 * v, .12); return tuple(p + (q - p) * v for p, q in zip(a, b))
    k.sheet(reveal, n, 1, "pearl", PEARL, small=False); s = k.sheets[-1]; m = np.array([c[0] for c in skin(np.array([mid[0]]), np.array([mid[1]]), .05, head)])
    if np.einsum("ij,ij->i", s["n"], (m + [0, LOW, 0]) - s["p"]).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    if lit: k.tube(edge(1.012, .125), .010, "glow", lin(lit, 3.2), 5, 64, shut=True)
    if glass:
        k.part = "front"; k.sheet(lambda u, v: skin(mid[0] + (oval(u, t0, t1, z0, z1, power)[0] - mid[0]) * v, mid[1] + (oval(u, t0, t1, z0, z1, power)[1] - mid[1]) * v, .035, head), n // 2, 6, "glass", "#dff2f0", out=out)
    k.part = "room"


def door(k, e, z, wide=.84):
    """A step of white before a door, light under its edge."""
    k.part = "front"
    # (The step: over the gap to the quay, light under its edge.)
    k.sheet(lambda u, v: (e * (1.94 + .42 * v), FLOOR + .002 - .05 * v ** 2, z + (u - .5) * 1.66 * (1 - .06 * v ** 4)), 6, 5, "stone", PEARL, out=(0, 1, 0), small=False); k.sheet(lambda u, v: (e * 2.36, FLOOR - .05 - .035 * v, z + (u - .5) * 1.56), 1, 1, "glow", lin(SEA, 5.0), out=(e, 0, 0)); k.sheet(lambda u, v: (e * (1.94 + .42 * v), FLOOR - .10 + .01 * v, z + (u - .5) * 1.6), 1, 1, "pearl", "#9fb4b4", out=(0, -1, 0), small=False)
    k.part = "room"


def leaves(k, doors, e):
    """The leaves of the doors of one side: white, a pane in gold in each, a staff to hold. They lie on the outside of the skin; when the train stands they come out a little and slide apart (insides.js `doors`)."""
    k.part = "front"
    for side in (-1, 1):
        with k.moving(slide=side * .86, side=e):
            for d in doors:
                on = lambda q, w, o, d=d, side=side: skin(e * (.5130 + .2210 * q), d + side * w, o)
                def rim(u): a = np.pi / 2 - np.clip(u * 1.5, 0, 1) * np.pi; c, s_ = np.maximum(np.cos(a), 0), -np.sin(a); r = (c ** 4 + np.abs(s_) ** 4) ** -.25; back = np.clip(u * 3 - 2, 0, 1); return np.where(u < 2 / 3, s_ * r, 1 - 2 * back), np.where(u < 2 / 3, np.maximum(.88 * c * r, .006), .006)
                def inner(u): q, w = rim(u); return -.14 + q * .72, .435 + (w - .435) * .76
                def band(u, v, o): (a, b), (c, f) = rim(u), inner(u); return on(a + (c - a) * v, b + (f - b) * v, o)
                k.sheet(lambda u, v: band(u, v, -.060 - .010 * np.sin(np.pi * v)), 45, 3, "pearl", PEARL, out=(e, 0, 0), small=False); k.sheet(lambda u, v: band(u, v, -.034), 45, 2, "shell", PEARL, out=(-e, 0, 0), small=False)
                k.sheet(lambda u, v: (lambda p: on(-.14 + (p[0] + .14) * v, .435 + (p[1] - .435) * v, -.048))(inner(u)), 33, 3, "glass", "#dff2f0", out=(e, 0, 0))
                loop = lambda f, o, m=39: [tuple(float(c[0]) for c in on(*f(np.array([u])), o)) for u in arc(m + 1)[:-1]]
                k.tube(loop(rim, -.047), .0135, "gold", BRONZE, 5, 39, shut=True); k.tube(loop(inner, -.050), .013, "gold", GOLD, 5, 39, shut=True)
                k.tube([tuple(float(c[0]) for c in on(np.array([q]), np.array([.115]), -.10)) for q in arc(6, -.30, .30)], .013, "gold", GOLD, 6, 5); [k.tube([tuple(float(c[0]) for c in on(np.array([q]), np.array([.115]), o)) for o in (-.06, -.10)], .010, "gold", GOLD, 6, 1) for q in (-.24, .24)]
    k.part = "room"


def bow(t, at, to):
    """Bent through all of the points, without going past any of them."""
    at, to = np.array(at, float), np.array(to, float); d = np.diff(to) / np.diff(at); m = np.concatenate([[d[0]], np.where(d[1:] * d[:-1] > 0, 2 * d[1:] * d[:-1] / np.where(d[1:] + d[:-1] == 0, 1, d[1:] + d[:-1]), 0), [d[-1]]]); t = np.clip(t, at[0], at[-1]); i = np.clip(np.searchsorted(at, t, side="right") - 1, 0, len(at) - 2); h = at[i + 1] - at[i]; f = (t - at[i]) / h
    return to[i] * (1 + 2 * f) * (1 - f) ** 2 + m[i] * h * f * (1 - f) ** 2 + to[i + 1] * f * f * (3 - 2 * f) + m[i + 1] * h * f * f * (f - 1)


def seat(k, e, z, dye=TEAL, wall=True):
    """A seat like an open shell, held by the wall: nothing under it but light. Whoever looks in from the quay sees its back: white, a cushion of its own colour let into it, gold round that and down its middle."""
    x0 = 1.80
    with k.at((e * x0, FLOOR, z), 0 if e > 0 else np.pi):
        # (Towards the aisle is -x here.)
        def shell(u, v, o=0.0):
            a = (u - .5) * 2; q = v * 3; x = bow(q, [0, .8, 1.6, 2.0, 2.4, 3.0], [-.60, -.50, -.22, -.12, -.075, -.02]); y = bow(q, [0, .8, 1.6, 2.0, 2.4, 3.0], [.425, .43, .432, .50, .70, .99]); w = bow(q, [0, .8, 1.6, 2.3, 3.0], [.225, .262, .272, .274, .215]); lift = np.abs(a) ** 2.6 * bow(q, [0, .6, 1.8, 3], [.02, .07, .13, .03]); lean = np.abs(a) ** 2.6 * bow(q, [0, 1.2, 2.2, 3], [0, .02, .13, .05]); return x - lean - o * .6, y + lift + o * np.clip((2.15 - q) / .6, 0, 1), a * w
        # (Its outline is one bow all round, with no corner in it.)
        def round_(q): c, s = np.cos(q * TURN), np.sin(q * TURN); r = (np.abs(c) ** 4.2 + np.abs(s) ** 4.2) ** (-1 / 4.2); return .5 + .5 * c * r, .5 + .5 * s * r
        def field(u, v, much=1.0): a, b = round_(u); return .5 + (a - .5) * v * much, .5 + (b - .5) * v * much
        k.sheet(lambda u, v: shell(*field(u, v ** .8), .0), 34, 9, "matte", PEARL, away=(-.45, .85, 0), small=True)
        def hide(u, v): h = -np.cos(v * np.pi); b = .5 + .4775 * h; w = np.maximum(1 - np.abs(h) ** 4.2, 0) ** (1 / 4.2); a = .5 + (u - .5) * .955 * w; edge = np.clip(np.minimum(np.minimum(u, 1 - u) * 16, (1 - np.abs(h)) * 22), 0, 1); return shell(a, b, .010 + (.018 + .013 * np.abs(np.sin(u * np.pi * 7)) ** .55) * edge ** .6)
        k.sheet(hide, 42, 16, "hide", dye, out=(-.6, 1, 0), small=True)
        ring = lambda many, f: [tuple(float(c[0]) for c in f(np.array([q]))) for q in arc(many + 1)[:-1]]
        k.tube(ring(72, lambda q: shell(*round_(q), .012)), .0105, "gold", GOLD, 5, 76, shut=True, about=(-.42, .75, 0))
        # Its back.
        def panel(u, v, o): a, b = round_(u); return shell(.5 + (a - .5) * .66 * v, .835 + (b - .5) * .235 * v, o)
        k.sheet(lambda u, v: panel(u, v ** .8, -.014 - .022 * (1 - v ** 3)), 26, 3, "hide", dye, away=(-.5, .75, 0), small=True); k.tube(ring(40, lambda q: panel(q, np.ones(1), -.014)), .0065, "gold", GOLD, 4, 40, shut=True, about=(-.10, .74, 0))
        k.tube([tuple(float(c[0]) for c in shell(np.array([.5]), np.array([b]), -.012)) for b in np.linspace(.712, .56, 9)], .006, "gold", GOLD, 4, 6)
        k.ball((-.26, .36, 0), [.16, .05, .13], "pearl", PEARL, 14, 6); k.sheet(lambda u, v: (-.26 + np.cos(u * TURN) * .13 * v, .306, np.sin(u * TURN) * .10 * v), 16, 1, "glow", lin(SEA, 3.0), out=(0, -1, 0))
        if wall: k.tube([(-.24, .345, 0), (-.05, .32, 0), (.16, .34, 0)], .045, "pearl", PEARL, 9, 6)


def pole(k, x, z):
    """A staff of gold that parts into two bows at the height of a hand."""
    with k.at((x, 0, z)):
        k.lathe([[FLOOR, .075], [FLOOR + .012, .07], [FLOOR + .04, .022]], "gold", GOLD, 18); k.tube([(0, FLOOR + .02, 0), (0, FLOOR + .82, 0)], .017, "gold", GOLD, 9, 1)
        for s in (-1, 1): k.tube([(0, FLOOR + .80 + 1.02 * q, s * .085 * np.sin(np.pi * q) ** .8) for q in arc(15)], .015, "gold", GOLD, 8, 14)
        k.tube([(0, FLOOR + 1.80, 0), (0, 3.02, 0)], .017, "gold", GOLD, 9, 1)


def carriage(k, head):
    with k.at((0, LOW, 0)): _carriage(k, head)


def _carriage(k, head):
    z0 = NOSE if head else -END; doors = [-6.0 + (0 if not head else 0), 0.0, 6.0]; SIDE0, SIDE1 = .225, .735
    # The sides: from the floor's edge up into the roof, window by window, doors between them.
    cuts = [z0] + [v for d in doors for v in (d - 1.0, d + 1.0)] + [END]; bays = [(cuts[i], cuts[i + 1], i % 2 == 1) for i in range(len(cuts) - 1)]; wins = []
    for a, b, is_door in bays:
        if is_door: wins.append((a, b, True)); continue
        if b - a < .4: wins.append((a, b, None)); continue
        n = max(1, int(round((b - a) / 2.2))); wins += [(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, False) for i in range(n)]
    for e in (-1, 1):
        f = lambda a, b: (min(e * a, e * b), max(e * a, e * b))
        for a, b, what in wins:
            field = (*f(SIDE0, SIDE1), a, b)
            if what is None:
                for part, inset, mat in (("front", 0, "pearl"), ("room", .12, "shell")): k.part = part; k.sheet(lambda u, v, inset=inset: skin(field[0] + (field[1] - field[0]) * v, a + (b - a) * u, inset), 1, 14, mat, PEARL, away=(0, 1.8, (a + b) / 2) if part == "front" else None, out=None if part == "front" else (-e, 0, 0), small=False)
            elif what: pane(k, field, (*f(.300, .7349), a + .16, b - .16), power=4.0, glass=False); door(k, e, (a + b) / 2)
            else: pane(k, field, (*f(.275, .585), a + .13, b - .13), power=4.5)
            # Between two windows a rib of light runs up the wall inside and on over the ceiling.
        k.part = "front"
        for a, b in [(z0, END)]:
            k.sheet(lambda u, v: skin(e * (SIDE1 + (1 - SIDE1) * v), a + (b - a) * u, 0), k.less(14, 4), 10, "pearl", PEARL, away=(0, 1.8, 0), small=False)
            # The line of light low on its side, one of gold over it.
            for t, w, mat, dye, o in ((.812, .010, "line", lin(SEA, 5.5), -.012), (.792, .004, "gold", GOLD, -.012), (.246, .0035, "gold", GOLD, -.012)): k.sheet(lambda u, v, t=t, w=w, o=o: skin(e * (t + w * (v - .5) * 2), a + (b - a) * u, o - .008 * np.sin(np.pi * v)), 24, 4, mat, dye, away=(0, 1.8, 0), small=mat == "line")
    # The roof: white, and inside a ceiling like the inside of a wave, light along both its edges.
    k.part = "front"; k.sheet(lambda u, v: skin((v - .5) * 2 * SIDE0, z0 + (END - z0) * u, 0), k.less(14, 4), 14, "pearl", PEARL, out=(0, 1, 0), small=False)
    k.part = "room"; Z = lambda u, a=z0: a + (END - .16 - a) * u
    k.sheet(lambda u, v: skin((v - .5) * 2 * (SIDE0 + .002), Z(u), .12), 10, 14, "shell", PEARL, out=(0, -1, 0), small=False)
    for e in (-1, 1):
        k.sheet(lambda u, v: (lambda p, q: tuple(p[i] + (q[i] - p[i]) * v for i in range(3)))(skin(e * .222 + 0 * u, Z(u), .125), (e * .82 + 0 * u, 3.00 + 0 * u, Z(u))), 10, 3, "shell", PEARL, out=(0, -1, 0), small=False); k.tube([(e * .815, 3.0, z0 + .02), (e * .815, 3.0, END - .2)], .012, "gold", GOLD, 6, 1); k.sheet(lambda u, v: (e * (.80 - .10 * v), 3.03 + 0 * u, Z(u)), 1, 1, "glow", lin("#ffe6c0", 6.0), out=(0, 1, 0))
    # (Between them water made of light flows along the ceiling.)
    n = 6
    for i in range(n): a, b = z0 + (END - z0 - .2) * i / n, z0 + (END - z0 - .2) * (i + 1) / n; k.sheet(lambda u, v, a=a, b=b: (-.56 + 1.12 * v, 3.10 + .05 * np.sin(np.pi * v), a + (b - a) * u), 6, 6, "shoal", "#ffffff", out=(0, -1, 0), small=False, uv=lambda u, v, i=i: place("shells", .003)(u if i % 2 else 1 - u, v))
    for e in (-1, 1): k.tube([(e * .57, 3.095, z0 + .02), (e * .57, 3.095, END - .2)], .010, "gold", GOLD, 6, 1)
    # The floor: laid stone with shells in it, gold where it ends; a base of dark green under the windows.
    m = int(round((END - z0) / 1.86)); w = (END - .1 - z0) / m
    for i in range(m):
        for e in (-1, 1): k.flat((0, FLOOR, z0 + i * w), (0, FLOOR, z0 + (i + 1) * w), (e * 1.88, FLOOR, z0 + i * w), "art", "#ffffff", out=(0, 1, 0), small=False, uv=lambda u, v, i=i: place("floor2", .001)(u if i % 2 else 1 - u, v))
    for e in (-1, 1):
        spans = [(cuts[i], cuts[i + 1]) for i in range(0, len(cuts) - 1, 2) if cuts[i + 1] - cuts[i] > .4]
        for a, b in spans: P.fluted(k, (e * 1.845, a + .02), (e * 1.845, b - .02), FLOOR + .05, FLOOR + .44, (-e, 0), dye=GREEN, mat="lacquer", every=.12, deep=.020); k.box((e * 1.90, FLOOR + .44, a + .02), (e * 1.80, FLOOR + .475, b - .02), "gold", GOLD, r=.012, small=False); k.box((e * 1.9, FLOOR, a + .02), (e * 1.82, FLOOR + .05, b - .02), "stone", "#10292d", r=.01, small=False)
        for a, b in spans:
            many = int((b - a - .5) / .66)
            for i in range(many): seat(k, e, (a + b) / 2 + (i - (many - 1) / 2) * .66, TEAL if (i + (e > 0)) % 4 else "#c9824a")
            # (Under the windows a line of light: from the street it falls on the seats' white backs.)
            k.sheet(lambda u, v, a=a, b=b: (e * (1.875 - .035 * v), FLOOR + .479, a + .06 + (b - a - .12) * u), 1, 1, "glow", lin("#ffe6c0", 6.0), out=(0, 1, 0))
            # And outside one of the sea's colour, from door to door.
            k.part = "front"; k.sheet(lambda u, v, a=a, b=b: skin(e * (.655 + .0055 * (v - .5) * 2), a + .10 + (b - a - .20) * u, -.034 - .008 * np.sin(np.pi * v)), 24, 4, "line", lin(SEA, 5.5), away=(0, 1.8, (a + b) / 2)); k.part = "room"
        leaves(k, doors, e)
        # Over the seats a rail of gold from which rings hang by nothing.
        k.tube([(e * 1.02, 2.93, z0 + .3), (e * 1.02, 2.93, END - .4)], .014, "gold", GOLD, 7, 1)
        for z in np.arange(z0 + 1.0, END - .8, .74):
            if min(abs(z - d) for d in doors) < .75: continue
            with k.at((e * 1.02, 2.70, z)): k.tube([(0, np.cos(q * TURN) * .095, np.sin(q * TURN) * .095) for q in arc(19)[:-1]], .013, "gold", GOLD, 6, 18, shut=True); k.sheet(lambda u, v: (np.cos(u * TURN) * .006, .10 + v * .13, np.sin(u * TURN) * .006), 5, 1, "glow", lin(SEA, 2.4), away=(0, .16, 0))
        for d in doors:
            for s in (-1, 1): pole(k, e * 1.20, d + s * 1.02)
            # Over each door the line's stops.
            k.box((e * 1.60, 2.66, d - .52), (e * 1.52, 2.84, d + .52), "gold", GOLD, r=.012, small=True); k.flat((e * 1.515, 2.68, d - .50), (e * 1.515, 2.68, d + .50), (e * 1.515, 2.82, d - .50), "screen", lin("#ffffff", 1.3), out=(-e, 0, 0), uv=lambda u, v, e=e: place("line", .001)(u if e > 0 else 1 - u, v))
    # Under it: a keel with light along it, over the rail that carries it.
    k.part = "front"; k.sheet(lambda u, v: ((v - .5) * 1.1, .44 - .10 * np.sin(np.pi * v), z0 + .4 + (END - z0 - .8) * u), 4, 8, "bronze", "#7c8b8d", out=(0, -1, 0), small=False); k.sheet(lambda u, v: ((v - .5) * .5, .335 - .012 * np.sin(np.pi * v), z0 + .6 + (END - z0 - 1.2) * u), 1, 3, "glow", lin(SEA, 6.0), out=(0, -1, 0))
    # The ends: a round way through to the next, folds of dark between the two.
    k.part = "room"
    for z, s in [(END - .16, -1)] + ([] if head else [(-END + .16, 1)]):
        ring = lambda u, r: (np.cos(u * TURN) * .78 * r, 2.0 + np.sin(u * TURN) * .96 * r)
        def wall(u, v): x, y = ring(u, 1.0); t = 1 - 2 * ((u + .25) % 1); q = skin(np.clip(-t, -.86, .86), 0 * u, .11); return x + (q[0] - x) * v, np.maximum(y + (q[1] - y) * v, FLOOR), z + 0 * u
        k.sheet(wall, 72, 5, "shell", PEARL, out=(0, 0, s), small=False); k.tube([(ring(np.array([q]), 1.0)[0][0], max(FLOOR + .01, ring(np.array([q]), 1.0)[1][0]), z + s * .01) for q in arc(49)[:-1]], .022, "gold", GOLD, 8, 48, shut=True); k.tube([(ring(np.array([q]), 1.07)[0][0], max(FLOOR + .01, ring(np.array([q]), 1.07)[1][0]), z + s * .008) for q in arc(49)[:-1]], .009, "glow", lin(SEA, 4.0), 5, 48, shut=True)
        k.sheet(lambda u, v: (*(np.maximum(c, FLOOR) if i else c for i, c in enumerate(ring(u, 1.0))), z - s * .40 * v), 48, 1, "velvet", "#0f2a2e", away=None, small=False); k.sheet(lambda u, v: (ring(u, v)[0], np.maximum(ring(u, v)[1], FLOOR), z - s * .38), 40, 1, "glass", "#dff2f0", out=(0, 0, s))
        k.part = "front"; k.sheet(lambda u, v: (lambda a, b: (a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, z - s * (.16 + .12 * np.sin(v * np.pi))))(skin((u - .5) * 1.98, 0 * u, 0), (ring((.25 + (.5 - u)) % 1, 1.1)[0], ring((.25 + (.5 - u)) % 1, 1.1)[1])), 60, 5, "matte", "#16282b", out=(0, 0, -s), small=False); k.part = "room"
    if head: nose(k)


def nose(k):
    """The front of the first carriage: it closes in one bow, with a wide pane one looks out of, two seats before it and a picture of the line made of light."""
    T = .56
    pane(k, (-T, T, NOSE - LONG * .985, NOSE), (-.46, .46, NOSE - LONG * .935, NOSE - LONG * .20), head=True, power=3.0, many=110)
    for e in (-1, 1):
        k.part = "front"; k.sheet(lambda u, v: skin(e * (T + (1 - T) * v), NOSE - LONG * .985 * u, 0, True), k.less(30, 8), 16, "pearl", PEARL, away=(0, 1.3, NOSE - 1.5), small=False)
        for t, w, mat, dye in ((.812, .010, "line", lin(SEA, 5.5)), (.792, .004, "gold", GOLD)): k.sheet(lambda u, v, t=t, w=w: skin(e * (t - (t - .62) * u ** 2.4 + w * (v - .5) * 2), NOSE - LONG * .97 * u, -.016 - .008 * np.sin(np.pi * v), True), 40, 4, mat, dye, away=(0, 1.3, NOSE - 1.5), small=mat == "line")
        k.sheet(lambda u, v: skin(e * (.655 + .010 * u + .0055 * (v - .5) * 2), NOSE - LONG * .64 * u, -.034 - .008 * np.sin(np.pi * v), True), 40, 4, "line", lin(SEA, 5.5), away=(0, 1.3, NOSE - 1.5))
        # (Its eyes: two thin bows of white light.)
        k.sheet(lambda u, v: skin(e * (.665 + .012 * (v - .5) * 2 * np.sin(np.pi * np.clip(u, .001, .999)) ** .5), NOSE - LONG * (.62 + .30 * u), -.026, True), 24, 2, "glow", lin("#fff6e4", 9.0), away=(0, 1.3, NOSE - 1.5))
        k.part = "room"; k.sheet(lambda u, v: skin(e * (T + (.80 - T) * v), NOSE - LONG * .985 * u, .12, True), k.less(30, 8), 6, "shell", PEARL, out=(-e, 0, .4), small=False)
    k.part = "front"; tip = NOSE - LONG * .985; k.sheet(lambda u, v: (lambda p: (p[0] * v, 1.02 + (p[1] - 1.02) * v, tip - .05 * (1 - v ** 2)))(skin((u - .5) * 2, tip + 0 * u, 0, True)), 32, 3, "pearl", PEARL, out=(0, 0, -1), small=False)
    k.part = "room"; edge = lambda q: skin(np.array([.80]), np.array([NOSE - LONG * q]), .12, True)[0][0]
    k.sheet(lambda u, v: ((v - .5) * 2 * np.array([edge(q) for q in np.clip(u * .93, 0, .93)]) * 1.0, FLOOR + 0 * u, NOSE - LONG * .93 * u), 20, 2, "stone", "#dfe3da", out=(0, 1, 0), small=False)
    k.tube([(-1.86, FLOOR + .006, NOSE), (1.86, FLOOR + .006, NOSE)], .012, "gold", GOLD, 5, 1)
    for e in (-1, 1):
        with k.at((e * .62, 0, NOSE - 1.35), np.pi / 2 * 1.0): seat_free(k)
    with k.at((0, 0, NOSE - 2.75)):
        k.lathe([[FLOOR, .34], [FLOOR + .02, .33], [FLOOR + .10, .12], [FLOOR + .42, .09], [FLOOR + .58, .30], [FLOOR + .60, .31]], "pearl", PEARL, 32, soft=3, small=False)
        with k.at((0, FLOOR + .60, 0)): P.ring(k, .25, beam=.30)
        with k.at((0, FLOOR + .92, 0)), k.moving(1.5, .015):
            k.tube([(np.cos(q * TURN) * .30, .06 * np.sin(q * TURN * 2), np.sin(q * TURN) * .17) for q in arc(41)[:-1]], .006, "holo", lin(SEA, 2.2), 5, 40, shut=True)
            for n in range(7): q = n / 7 * TURN; k.ball((np.cos(q) * .30, .06 * np.sin(q * 2), np.sin(q) * .17), .017 if n else .032, "holo", lin(SEA if n else "#ffd48a", 2.6), 10, 6)


def seat_free(k):
    """The same seat on a foot of its own, for whoever looks ahead."""
    with k.at((-1.80 + .28, 0, 0)): seat(k, 1, 0, TEAL, wall=False)
    k.lathe([[FLOOR, .20], [FLOOR + .015, .19], [FLOOR + .07, .05], [FLOOR + .30, .045], [FLOOR + .36, .10]], "gold", GOLD, 22)


# What light is thrown back between: its walls, and the spot from where that was seen.
BOX = dict(lo=[-1.9, FLOOR + LOW, -END], hi=[1.9, 3.1 + LOW, END], mid=[0, 1.55 + LOW, 0], near=[26, 30])
HEAD, MID = [dict(at=(0, 1.55, z), power=17, size=.35) for z in (-8.6, -5.0, -1.7, 1.7, 5.0, 8.6)], [dict(at=(0, 1.55, z), power=17, size=.35) for z in (-8.4, -5.0, -1.7, 1.7, 5.0, 8.4)]
CARS = dict(car0=dict(box=BOX, make=lambda k: carriage(k, True), lamps=HEAD), car1=dict(box=BOX, make=lambda k: carriage(k, False), lamps=MID))
