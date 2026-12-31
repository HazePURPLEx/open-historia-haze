# Open Historia — made worlds: what makes the inside of a home: floors of real boards, walls with panels, and the things people live with (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# homes.py puts it together. x to the right as he looks in, y up, z inwards, metres.
import numpy as np
import parts as P
import shops
from clay import TURN, blend, lin, luck

GOLD, PEARL, TEAL, WARM = P.GOLD, "#f4f0e6", P.TEAL, "#ffe2b4"
WALL, CEILING = "#efe7d8", "#f6f0e4"
arc = P.arc


# Floors. ---------------------------------------------------------------------------------------------------------------------------------------------------
def cut(poly, edge):
    """What of a flat shape [(x, z), …] lies inside another one without dents."""
    e = np.asarray(edge, float); turn = np.sign(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(e, np.roll(e, -1, 0)))); out = [np.asarray(p, float) for p in poly]
    for a, b in zip(e, np.roll(e, -1, 0)):
        side = lambda p: turn * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); was, out = out, []
        for p, q in zip(was, was[1:] + was[:1]):
            sp, sq = side(p), side(q)
            if sp >= 0: out.append(p)
            if (sp >= 0) != (sq >= 0): out.append(p + (q - p) * sp / (sp - sq))
        if len(out) < 3: return []
    keep = [p for p, q in zip(out, out[1:] + out[:1]) if np.hypot(*(p - q)) > 1e-3]; return keep if len(keep) > 2 else []


def drawn_in(poly, by):
    """The same shape, smaller by so much on every side."""
    p = np.array(poly); q = np.roll(p, -1, 0); d = q - p; d /= np.hypot(*d.T)[:, None]; turn = np.sign(np.sum(p[:, 0] * q[:, 1] - q[:, 0] * p[:, 1])); n = np.stack([-d[:, 1], d[:, 0]], 1) * turn; out = []
    for i in range(len(p)):
        a, b = n[i - 1], n[i]; k = 1 + a @ b; out.append(p[i] + (a + b) / max(k, .35) * by)
    return np.array(out)


def boards(k, edge, way="chevron", y=.010, tones=("#a9825a", "#94704c", "#b8946a", "#87684a"), wide=.12, long=.62, seed=1, rows=None):
    """A floor of boards inside `edge` [(x, z), …]: each by itself, its edges broken, its own piece of grain and its own tone, dark joints between. One picture of light lies on all of them.
    `way`: "chevron", "planks" (along x), or "tiles" (stone, `wide` by `long`)."""
    e = np.asarray(edge, float); (x0, z0), (x1, z1) = e.min(0), e.max(0); shapes = []
    if way == "chevron":
        many = max(2, int(round((x1 - x0) / long))); c = (x1 - x0) / many; h = wide * 2 ** .5
        for i in range(many):
            s = 1 if i % 2 else -1; a = x0 + i * c
            for j in range(int((z1 - z0 + c) / h) + 3): b = z0 - c - h + j * h + (c if s < 0 else 0); shapes.append(([(a, b), (a + c, b + s * c), (a + c, b + s * c + h), (a, b + h)], (2 ** -.5, s * 2 ** -.5)))
    else:
        j = 0; z = z0
        while z < z1:
            x = x0 - long * (.5 * (j % 2) if way == "tiles" else luck(j, seed)); n = 0
            while x < x1: l = long * (1 if way == "tiles" else .7 + .6 * luck(n, j, seed)); shapes.append(([(x, z), (x + l, z), (x + l, z + wide), (x, z + wide)], (1, 0))); x += l; n += 1
            z += wide; j += 1
    p, n, uv, dye, faces, o = [], [], [], [], [], 0; cs = [lin(t) for t in tones]
    for i, (shape, (dx, dz)) in enumerate(shapes):
        shape = cut(shape, e)
        if len(shape) < 3: continue
        low = drawn_in(shape, .0013); top = drawn_in(shape, .0050); area = abs(np.sum(low[:, 0] * np.roll(low[:, 1], -1) - np.roll(low[:, 0], -1) * low[:, 1])) / 2
        if area < 8e-4 or np.abs(top - low).max() > .05: continue
        if np.sum(low[:, 1] * np.roll(low[:, 0], -1) - np.roll(low[:, 1], -1) * low[:, 0]) < 0: low, top = low[::-1], top[::-1]
        m = len(low); d = low - top; d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]; mid = low.mean(0); tone = cs[int(luck(i, seed, 3) * len(cs)) % len(cs)] * (.86 + .28 * luck(i, seed, 4))
        for ring, h, tilt in ((top, y, .0), (low, y - .0035, .75)): p += [(a, h, b) for a, b in ring]; n += [(a * tilt, 1.0, b * tilt) for a, b in d]; r = ring - mid; uv += [((-r[:, 0] * dz + r[:, 1] * dx)[q] / .62 + luck(i, seed, 5), (r[:, 0] * dx + r[:, 1] * dz)[q] / .95 + 2 * luck(i, seed, 6)) for q in range(m)]; dye += [tone if tilt == 0 else tone * .55] * m
        for q in range(1, m - 1, 2): faces.append((o, o + q, o + q + 1, o + (q + 2 if q + 2 < m else q + 1)))
        for q in range(m): w = (q + 1) % m; faces.append((o + m + q, o + m + w, o + w, o + q))
        o += 2 * m
    p, n, uv = np.array(p, float), np.array(n, float), np.array(uv, float); n /= np.linalg.norm(n, axis=1)[:, None]; M, T = k.stack[-1]; u, v = (p[:, 0] - x0) / (x1 - x0), (p[:, 2] - z0) / (z1 - z0)
    k.sheets.append(dict(p=p @ M.T + T, n=n @ np.linalg.inv(M), q=np.array(faces), dye=np.array(dye), part=k.part, move=k.move, uv=uv, u=u, v=v, wide=x1 - x0, tall=z1 - z0, mat="stone" if way == "tiles" else "board", small=False))
    # (Under them, seen in the joints: dark. It carries its light by itself: what lies under the boards must not lie in their picture of light.)
    r = e if np.sum(e[:, 1] * np.roll(e[:, 0], -1) - np.roll(e[:, 1], -1) * e[:, 0]) > 0 else e[::-1]; b = np.stack([r[:, 0], np.full(len(r), y - .0045), r[:, 1]], 1); f = [(0, q, q + 1, q + 2 if q + 2 < len(r) else q + 1) for q in range(1, len(r) - 1, 2)]; dark = lin("#2a1c12" if way != "tiles" else "#8d8676")
    k.sheets.append(dict(p=b @ M.T + T, n=np.tile([0., 1, 0], (len(r), 1)) @ np.linalg.inv(M), q=np.array(f), dye=np.tile(dark * .25, (len(r), 1)), part=k.part, move=k.move, uv=np.full((len(r), 2), .1), u=r[:, 0] * 0, v=r[:, 0] * 0, wide=1.0, tall=1.0, mat="matte", small=True))


def lifted(k, y=.010): return k.at((0, y, 0))


# Walls and ceilings. ---------------------------------------------------------------------------------------------------------------------------------------
def panelled(k, a, b, y0, y1, out, many=None, dye=WALL, low=None, lowdye=None, frame=PEARL, rail=.86, plain=False):
    """A wall from a to b (x, z): smooth plaster, frames of moulding with a hair of gold in them, and (with `low`) up to `rail` fluted wood under a ledge."""
    a, b, o = np.array(a, float), np.array(b, float), np.array(out, float); d = b - a; l = np.hypot(*d); d /= l; at = lambda t, y, q: (float(a[0] + d[0] * t + o[0] * q), float(y), float(a[1] + d[1] * t + o[1] * q)); side = (o[0], 0, o[1])
    k.sheet(lambda u, v: (a[0] + d[0] * l * u, y0 + (y1 - y0) * v, a[1] + d[1] * l * u), max(1, int(l / 1.2)), 2, "calm", dye, out=side, small=False)
    if low:
        P.fluted(k, a + o * .010, b + o * .010, y0 + .11, rail - .02, o, "lacquer" if low == "lacquer" else "calm", lowdye or TEAL, .075, .020)
        for h0, h1, q, mat, c in ((y0, y0 + .12, .034, "calm", lowdye or TEAL), (rail - .03, rail, .046, "calm", frame), (rail, rail + .010, .050, "gold", GOLD)): k.swept([[0, h0], [q, h0], [q, h1], [0, h1]], lambda u: (a[0] + d[0] * l * u, 0 * u, a[1] + d[1] * l * u, o[0] + 0 * u, 0 * u, o[1] + 0 * u, 0 * u, 1 + 0 * u, 0 * u), mat, c, 1, small=False); s = k.sheets[-1]; face(k, s, (a + b) / 2, side)
    else: k.swept([[0, y0], [.022, y0], [.022, y0 + .12], [.012, y0 + .14], [0, y0 + .14]], lambda u: (a[0] + d[0] * l * u, 0 * u, a[1] + d[1] * l * u, o[0] + 0 * u, 0 * u, o[1] + 0 * u, 0 * u, 1 + 0 * u, 0 * u), "calm", frame, 1, small=False); face(k, k.sheets[-1], (a + b) / 2, side)
    if plain: return
    many = many or max(1, int(round(l / 1.15))); w = l / many; base = rail + .10 if low else y0 + .26
    for n in range(many):
        t0, t1 = n * w + .09, (n + 1) * w - .09; h0, h1 = base, y1 - .14
        for g, r, q, mat, c in ((0, .020, .006, "calm", frame), (.048, .0055, .004, "gold", GOLD)): k.tube([at(t, h, q) for t, h in round_corners(t0 + g, h0 + g, t1 - g, h1 - g, .10)], r, mat, c, 8 if r > .01 else 5, None, shut=True, small=True)


def round_corners(x0, y0, x1, y1, r, each=4):
    """A frame with corners that turn inwards, as the Liss like them."""
    out = []
    for (cx, cy), a0 in (((x1, y0), np.pi), ((x1, y1), 1.5 * np.pi), ((x0, y1), 0), ((x0, y0), .5 * np.pi)): out += [(cx + r * np.cos(a), cy + r * np.sin(a)) for a in arc(each + 1, a0, a0 - np.pi / 2)]
    pts = []
    for p, q in zip(out, out[1:] + out[:1]):
        l = np.hypot(q[0] - p[0], q[1] - p[1]); n = max(1, int(l / .30)); pts += [(p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n) for t in range(n)]
    return pts


def face(k, s, at, out):
    """Turns a sheet so that it looks the way it should: away from its wall."""
    M = k.stack[-1][0]; o = M @ np.array([out[0], .35, out[2]])
    if (s["n"] @ o).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]


def beams(k, xs, z0, z1, y, wide=.13, deep=.10):
    """Rounded ribs under a ceiling, from z0 (one for each) to z1, a hair of gold along both sides."""
    for x, a in zip(xs, np.broadcast_to(z0, len(xs))):
        k.sheet(lambda u, v, x=x, a=a: (x + np.interp(v, [0, .22, .5, .78, 1], [-wide / 2, -wide / 2 * .92, 0, wide / 2 * .92, wide / 2]), y - deep * np.interp(v, [0, .22, .5, .78, 1], [0, .86, 1, .86, 0]), a + (z1 - a) * u), 2, 8, "calm", PEARL, out=(0, -1, 0), small=False)
        for e in (-1, 1): k.tube([(x + e * (wide / 2 + .012), y - .006, a), (x + e * (wide / 2 + .012), y - .006, z1)], .006, "gold", GOLD, 5, 1)


def arch(k, x0, x1, z0, z1, high, spring, dye=WALL):
    """A wide opening with a round top through a wall from z0 to z1 that is `high`: what is over it, its underside, gold round both sides."""
    w = (x1 - x0) / 2; m = (x0 + x1) / 2; r = high - .32 - spring; top = lambda u: (m - w * np.cos(u * np.pi), spring + r * np.sin(u * np.pi) ** .85)
    for z, e in ((z0, -1), (z1, 1)):
        k.sheet(lambda u, v, z=z: (top(u)[0], top(u)[1] + (high - top(u)[1]) * v, z + 0 * u), 28, 2, "calm", dye, out=(0, 0, e), small=False)
        k.tube([(x0, 0, z + e * .008), (x0, spring * .5, z + e * .008), *[(float(top(np.array(u))[0]), float(top(np.array(u))[1]), z + e * .008) for u in arc(25)], (x1, spring * .5, z + e * .008), (x1, 0, z + e * .008)], .028, "calm", PEARL, 8, 60, small=False); k.tube([(x0 - .045, 0, z + e * .004), (x0 - .045, spring * .5, z + e * .004), *[(m + (float(top(np.array(u))[0]) - m) * (1 + .045 / w), spring + (float(top(np.array(u))[1]) - spring) * (1 + .045 / r), z + e * .004) for u in arc(25)], (x1 + .045, spring * .5, z + e * .004), (x1 + .045, 0, z + e * .004)], .007, "gold", GOLD, 5, 60)
    k.sheet(lambda u, v: (top(u)[0], top(u)[1], z0 + (z1 - z0) * v), 28, 1, "calm", PEARL, away=(m, 9, (z0 + z1) / 2), small=False)
    for x, e in ((x0, 1), (x1, -1)): k.flat((x, 0, z0), (x, 0, z1), (x, spring, z0), "calm", PEARL, out=(e, 0, 0), small=False)


def bookcase(k, x, wide, z, high, y0=.62, y1=2.42, deep=.30, back="#1d5a62", seed=1, wall=WALL, half=None):
    """An arched recess full of books, with a few dear things between them, over a low cupboard. The wall round it goes with it: `half` to both sides."""
    half = half or wide / 2 + .16
    def fill(n, a, b, y, w):
        if n == 3: P_things(k, a, b, y, w, seed + n); return
        q = luck(n, seed); m = a + (b - a) * (.50 + .28 * q)
        if (n + seed) % 2: shops.books(k, a + .02, m, y, w, .26 if n else .30, seed * 5 + n, .19); P_things(k, m + .04, b, y, w, seed * 3 + n)
        else: P_things(k, a, a + (b - a) * (.42 - .2 * q), y, w, seed * 3 + n); shops.books(k, a + (b - a) * (.46 - .2 * q), b - .02, y, w, .26 if n else .30, seed * 5 + n, .19)
    P.niche(k, x, y0, y1, z, wide, deep, 4, back, wall, "#ffe2b0", fill, .32, (x - half, x + half, 0, high)); own = "calm"
    for s in k.sheets[-400:]:
        if s["mat"] == "shell" and s["part"] == k.part: s["mat"] = own
    w = wide / 2; k.box((x - w, .10, z - .26), (x + w, y0 - .10, z), "lacquer", "#0f3a45", r=.015, small=False); k.box((x - w - .02, y0 - .10, z - .28), (x + w + .02, y0 - .055, z), "stone", "#f4f2ea", r=.012, small=False); k.box((x - w + .03, 0, z - .22), (x + w - .03, .11, z), "stone", "#10292d", r=.006, small=False)
    for q in range(3):
        a = x - w + (q + .5) * wide / 3; k.box((a - wide / 6 + .012, .13, z - .275), (a + wide / 6 - .012, y0 - .125, z - .25), "lacquer", "#1a5460", r=.010, small=False); k.tube([(a - .07, y0 - .19, z - .292), (a + .07, y0 - .19, z - .292)], .007, "gold", GOLD, 6, 1)


def P_things(k, a, b, y, z, seed):
    """One to three things that somebody likes to look at."""
    n = max(1, int((b - a) / .26)); step = (b - a) / n
    for i in range(n):
        q = int(luck(i, seed, 9) * 7)
        with k.at((a + (i + .5) * step, y, z), luck(i, seed) * 6):
            if q == 0: shops.vase(k, .26, .07, "#8ed0c8", seed % 4)
            elif q == 1: P.bowl(k, .10, .07, dye="#d98a66")
            elif q == 2: shops.vase(k, .20, .08, "#efe4cc", (seed + 1) % 4); P.leafy(k, (0, .18, 0), 6, .22, seed + i, None, False, .07)
            elif q == 3: k.lathe([[0, .05], [.02, .05], [.03, .012], [.10, .010]], "gold", GOLD, 16); k.ball((0, .16, 0), .065, "glaze", "#2f8f86", 16, 9); k.tube([(np.cos(t) * .085, .16 + np.sin(t) * .085, 0) for t in arc(25, 0, TURN)[:-1]], .005, "gold", GOLD, 5, 24, shut=True)
            elif q == 4: shops.dome(k, .075, .20); k.ball((0, .07, 0), .035, "pearl", "#f3c9b8", 12, 7)
            elif q == 5: k.box((-.075, 0, -.012), (.075, .19, .012), "gold", GOLD, r=.008, small=True); k.flat((-.060, .016, -.0135), (.060, .016, -.0135), (-.060, .174, -.0135), "silk", "#2a6a70", out=(0, 0, -1), small=True); k.flat((-.060, .016, .0135), (.060, .016, .0135), (-.060, .174, .0135), "silk", "#d98a66", out=(0, 0, 1), small=True)
            else: P.loaf_shell(k, .075, seed)


# What stands on tables. ------------------------------------------------------------------------------------------------------------------------------------
def setting(k, cloth="#d98a66", plate="#f7f3ea"):
    """A place laid for one who sits at -z: a teal plate with a gold rim under a white one, a folded cloth, knife and fork in gold, a glass."""
    k.lathe([[.001, .165], [.010, .170], [.014, .160], [.008, .12], [.008, 0]], "glaze", "#1b6a70", 32); k.lathe([[.0135, .171], [.0165, .166], [.0140, .160]], "gold", GOLD, 32)
    k.lathe([[.012, .080], [.018, .115], [.028, .128], [.030, .124], [.022, .100], [.018, 0]], "glaze", plate, 32, soft=2); k.lathe([[.029, .1285], [.032, .1265], [.0305, .1235]], "gold", GOLD, 32)
    with k.at((0, .020, 0), .3): k.sheet(lambda u, v: ((u - .5) * .10, .004 + .018 * np.sin(np.pi * u) * (1 - .4 * v), (v - .5) * .13), 6, 3, "cloth", cloth, out=(0, 1, 0), small=True); k.lathe([[.020, .024], [.026, .020], [.020, .016]], "gold", GOLD, 14)
    for x, w in ((-.205, .010), (.205, .008), (.232, .008)): k.tube([(x, .006, .09), (x, .010, -.01), (x, .006, -.10)], lambda v, w=w: .0035 + w * .6 * np.exp(-((v - .85) / .13) ** 2), "gold", GOLD, 6, 8, flat=.4)
    with k.at((.16, 0, -.0 + .19)): k.lathe([[0, .030], [.004, .031], [.008, .005], [.070, .004]], "gold", GOLD, 16); k.lathe([[.070, .006], [.085, .026], [.12, .034], [.165, .028]], "glaze", "#9fded6", 18, soft=2); k.lathe([[.164, .0285], [.168, .0275], [.164, .026]], "gold", GOLD, 18)


def bloom(k, at, r=.06, dye="#ff8fae", heart="#ffd98a", face_=(0, 1, 0), seed=0):
    """A full flower: three rings of cupped petals, dark at the heart and pale at the edge, each ring steeper than the one round it."""
    f = np.asarray(face_, float); f /= np.linalg.norm(f); e = np.cross(f, [.31, .2, .93]); e /= np.linalg.norm(e); g = np.cross(e, f); o = np.asarray(at, float); c = lin(dye); pale = c * .35 + lin("#fff4ee") * .65; deep = c * [.62, .42, .50]
    for ring, (many, long, up, wide) in enumerate(((7, 1.0, .30, .92), (6, .78, .80, .84), (5, .52, 1.20, .78))):
        for n in range(many):
            a = (n + .5 * ring) * TURN / many + seed; d, q = e * np.cos(a) + g * np.sin(a), g * np.cos(a) - e * np.sin(a); l = r * long * (.92 + .16 * luck(n, ring, seed)); s = np.sin(up); w = np.cos(up)
            def fn(u, v, d=d, q=q, l=l, s=s, w=w): h = (u - .5) * 2; b = np.sin(np.pi * np.clip(.10 + .74 * v, 0, 1)) ** .8 * wide * l * .62; out = l * (w * v + .10 * v ** 3); y = l * (s * v + .16 * h * h * v + .10 * np.sin(v * np.pi) - .18 * v ** 3); return tuple(o[i] + d[i] * (out + .06 * r) + q[i] * h * b + f[i] * y for i in range(3))
            k.sheet(fn, 4, 4, "leaf", lambda u, v: deep + (pale - deep) * (np.clip(v * 1.15 - .12 + .14 * np.abs(2 * u - 1), 0, 1) ** .8)[:, None], out=tuple(f), small=True)
    k.ball(tuple(o + f * r * .16), r * .17, "gold", heart, 8, 5)
    for n in range(5): a = n * TURN / 5 + seed; d = e * np.cos(a) + g * np.sin(a); k.sheet(lambda u, v, d=d: tuple(o[i] + d[i] * r * .55 * v + np.cross(f, d)[i] * (u - .5) * r * .34 * (1 - v) - f[i] * r * (.10 + .16 * (1 - v)) for i in range(3)), 2, 2, "leaf", "#3f7a48", out=tuple(-f), small=True)


def bouquet(k, h=.30, r=.10, dye="#1b6a70", dyes=("#ff8fae", "#ffb48a", "#fff0e4", "#e8628a"), many=9, seed=1, size=.062, sort=0):
    """A vase with a round bunch in it: full flowers on stems that spread, buds and leaves between them."""
    shops.vase(k, h, r, dye, sort); y = h * .96
    for n in range(many):
        a = n * 2.39996 + seed; t = ((n + .4) / many) ** .5; w = .19 * t * (1 + .15 * luck(n, seed)); top = np.array([np.cos(a) * w, y + .20 - .10 * t * t + .03 * luck(n, seed, 2), np.sin(a) * w]); k.tube([(np.cos(a) * .012, y - .05, np.sin(a) * .012), tuple(top * [.45, 1, .45] - [0, .07, 0]), tuple(top - [0, .008, 0])], .0032, "leaf", "#4a7f45", 4, 5, small=True); bloom(k, tuple(top), size * (.82 + .36 * luck(n, seed, 4)), dyes[n % len(dyes)], face_=(np.cos(a) * t * .9, 1, np.sin(a) * t * .9), seed=n)
    P.leafy(k, (0, y - .02, 0), 11, .28, seed + 2, blend([[0, "#0f3f2c"], [.5, "#2f7d4d"], [1, "#8fc07a"]]), False, .085)
    for n in range(6): a = n * 1.05 + seed; k.tube([(0, y - .04, 0), (np.cos(a) * .10, y + .13, np.sin(a) * .10), (np.cos(a) * .19, y + .27, np.sin(a) * .19)], .002, "leaf", "#5d8a4c", 3, 4, small=True); k.ball((np.cos(a) * .19, y + .275, np.sin(a) * .19), (.011, .016, .011), "leaf", "#f7d9c8", 6, 4)


def tray(k, seed=1):
    """A round tray with a pot, two cups and something sweet."""
    k.lathe([[0, .20], [.012, .215], [.022, .215], [.012, .20], [.010, 0]], "lacquer", "#0f3a45", 36); k.lathe([[.0215, .2155], [.026, .213], [.0215, .210]], "gold", GOLD, 36)
    with k.at((-.05, .012, .04)): k.lathe([[0, .045], [.02, .070], [.065, .078], [.10, .050], [.108, .046]], "glaze", "#8ed0c8", 24, soft=3); k.lathe([[.108, .046], [.118, .030], [.124, 0]], "gold", GOLD, 20); k.ball((0, .132, 0), .010, "gold", GOLD, 8, 5); k.tube([(.07, .05, 0), (.105, .07, 0), (.125, .105, 0)], lambda v: .013 - .006 * v, "glaze", "#8ed0c8", 8, 8); k.tube([(-.06, .09, 0), (-.115, .085, 0), (-.115, .045, 0), (-.068, .035, 0)], .006, "gold", GOLD, 6, 12)
    for x, z in ((.09, .10), (.11, -.02)):
        with k.at((x, .012, z)): P.cup(k, .030, .045)
    with k.at((-.06, .012, -.11)): P.bowl(k, .055, .03, dye=PEARL); P.heap(k, .035, .03, lambda n: k.ball((0, 0, 0), .014, "glaze", ["#d98a66", "#e8b23a", "#c2512f"][n % 3], 8, 5), 6, .014)


def lying_book(k, dye="#1d6a6e", under="#f1ede2", s=1.0):
    """Two books on each other, the upper one open or shut."""
    k.box((-.15 * s, 0, -.11 * s), (.15 * s, .028, .11 * s), "cloth", under, r=.004, small=True); k.box((-.13 * s, .028, -.10 * s), (.14 * s, .052, .095 * s), "cloth", dye, r=.004, small=True); k.flat((-.06, .0525, -.03), (.06, .0525, -.03), (-.06, .0525, .02), "gold", GOLD, out=(0, 1, 0), small=True)


# What stands in rooms. -------------------------------------------------------------------------------------------------------------------------------------
def floor_lamp(k, h=1.62, reach=.42):
    """A foot of stone, a bent stem of gold, a shell of cloth with the light in it."""
    k.lathe([[0, .15], [.025, .155], [.035, .14], [.040, .02]], "stone", "#f4f2ea", 30); k.tube([(0, .03, 0), (0, h * .55, 0), (.02, h * .88, 0), (reach * .45, h * 1.04, 0), (reach, h * .97, 0)], .011, "gold", GOLD, 9, 26)
    with k.at((reach, h * .97, 0)): k.lathe([[-.24, .19], [-.10, .145], [-.02, .05], [0, .012]], "cloth", "#f4dcb0", 30, soft=3, ruffle=lambda a, v: 1 + .02 * np.cos(a * 15)); k.lathe([[-.238, .185], [-.12, .13], [-.06, .06]], "glow", lin("#ffd9a0", 3.0), 24); k.lathe([[-.246, .194], [-.232, .194]], "gold", GOLD, 30); k.ball((0, -.17, 0), .045, "glow", lin("#fff0d4", 7.0), 12, 7)


def table_lamp(k, h=.42, dye="#1b6a70"):
    k.lathe([[0, .06], [.01, .065], [.05, .085], [.12, .075], [.18, .03], [.24, .014]], "glaze", dye, 24, soft=3); k.lathe([[.0, .067], [.012, .067]], "gold", GOLD, 24); k.lathe([[.21, .15], [.30, .125], [h, .075]], "cloth", "#f6e3c0", 28, soft=2, ruffle=lambda a, v: 1 + .02 * np.cos(a * 14)); k.lathe([[.212, .146], [h - .004, .072]], "glow", lin("#ffdca6", 2.6), 24)
    k.lathe([[.207, .153], [.217, .152]], "gold", GOLD, 28); k.lathe([[h - .003, .077], [h + .004, .074]], "gold", GOLD, 24)


def armchair(k, dye="#d9b98a", pillow="#1f7a7c"):
    """Round and deep, sewn in ribs like a shell; one looks out of it to -z."""
    b = lin(dye); k.lathe([[0, .33], [.03, .34], [.05, .32]], "gold", GOLD, 36); k.lathe([[.05, .36], [.12, .42], [.30, .43], [.40, .40], [.44, .30], [.445, 0]], "velvet", dye, 40, soft=3, small=False)
    n = 13; s_ = lambda u: np.abs(np.cos(u * n * np.pi)) ** .6
    k.sheet(lambda u, v: (lambda a, m: (np.sin(a) * np.interp(m, range(6), [.43, .47, .50, .46, .36, .34]) * (1 - .035 * s_(u)), np.interp(m, range(6), [.14, .40, .80, .90, .80, .40]) * (1 - .30 * np.abs(2 * u - 1) ** 2.2 * (m > .5)), np.cos(a) * np.interp(m, range(6), [.43, .47, .50, .46, .36, .34]) * (1 - .035 * s_(u))))((u - .5) * 3.9, v * 5), n * 8, 14, "velvet", lambda u, v: b * (1.04 - .34 * s_(u) ** 3)[:, None], small=False); s = k.sheets[-1]; M, T = k.stack[-1]; a = (s["u"] - .5) * 3.9; c = np.stack([np.sin(a) * .42, np.full(len(a), .55), np.cos(a) * .42], 1) @ M.T + T
    if np.einsum("ij,ij->i", s["n"], s["p"] - c).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    with k.at((.05, .60, .17), .2, 1, -.35): cushion(k, .40, pillow)


def cushion(k, w=.42, dye="#1f7a7c", thick=.09):
    """A square pillow, thick in the middle, with a seam round it."""
    f = lambda t: np.sign(t) * np.abs(t) ** .9; e = lambda u, v: np.clip((1 - np.abs(2 * u - 1) ** 3.2) * (1 - np.abs(2 * v - 1) ** 3.2), 0, 1) ** .55
    for q in (-1, 1): k.sheet(lambda u, v, q=q: (f(2 * u - 1) * w / 2 * (1 - .05 * (1 - np.abs(2 * v - 1) ** 2)), f(2 * v - 1) * w / 2 * (1 - .05 * (1 - np.abs(2 * u - 1) ** 2)), q * thick * e(u, v)), 10, 10, "velvet", dye, out=(0, 0, q), small=True)
    k.tube([(x * w / 2 * .985, y * w / 2 * .985, 0) for x, y in ((-1, -1), (0, -.95), (1, -1), (.95, 0), (1, 1), (0, .95), (-1, 1), (-.95, 0))], .006, "gold", GOLD, 5, 32, shut=True, small=True)


def throw(k, w=.55, long=1.1, dye="#e9c98a", over=.0):
    """A blanket laid over something soft, its ends with threads."""
    c = lin(dye); k.sheet(lambda u, v: ((u - .5) * w + .015 * np.sin(v * 12), .006 + .003 * np.sin(u * 15 + v * 4) + .003 * np.sin(v * 22), (v - .5) * long), 18, 24, "cloth", lambda u, v: c * (.84 + .28 * (np.sin(v * 60) > .6))[:, None], out=(0, 1, 0), small=False)


def washstand(k, w=.62):
    """A basin of white shell on a cupboard with ribs, a round looking glass with light behind it over it. Its back at z 0."""
    P.fluted(k, (-w, -.46), (w, -.46), .12, .80, (0, -1), "lacquer", "#1a5460", .07, .018); k.box((-w, .12, -.455), (w, .80, 0), "lacquer", "#0f3a45", r=.01, small=False); k.box((-w + .04, 0, -.42), (w - .04, .13, 0), "stone", "#10292d", r=.006, small=False); k.box((-w - .03, .80, -.50), (w + .03, .85, 0), "stone", "#f4f2ea", r=.014, small=False); k.box((-w - .02, .792, -.492), (w + .02, .802, -.46), "gold", GOLD, r=.003, small=True)
    with k.at((0, .85, -.25)): k.lathe([[0, .10], [.03, .16], [.10, .215], [.13, .22], [.128, .20], [.06, .15], [.03, 0]], "pearl", PEARL, 48, soft=3, ruffle=lambda a, v: 1 + .03 * np.abs(np.cos(a * 9)), small=False); k.lathe([[.127, .222], [.135, .214], [.127, .205]], "gold", GOLD, 48)
    k.tube([(0, .85, -.05), (0, 1.12, -.05), (0, 1.17, -.11), (0, 1.13, -.19)], .012, "gold", GOLD, 9, 14); r = .40
    k.sheet(lambda u, v: (np.cos(u * TURN) * r * v, 1.62 + np.sin(u * TURN) * r * v, -.045 + 0 * u), 48, 2, "pane", "#dfe8e4", out=(0, 0, -1), small=True); k.tube([(np.cos(a) * r, 1.62 + np.sin(a) * r, -.045) for a in arc(49, 0, TURN)[:-1]], .016, "gold", GOLD, 8, 48, shut=True); k.tube([(np.cos(a) * (r + .03), 1.62 + np.sin(a) * (r + .03), -.022) for a in arc(49, 0, TURN)[:-1]], .012, "glow", lin(WARM, 7.0), 6, 48, shut=True)
    for x, h, d in ((-.44, .16, "#d98a66"), (-.35, .11, "#8ed0c8"), (.42, .19, "#1d6a5c")):
        with k.at((x, .85, -.17)): P.bottle(k, h, .032, d, int(h * 100))


def sideboard(k, w=1.1, h=.78, deep=.42):
    """Long and low on thin feet of gold, its doors in ribs; what stands on it is set there by whoever lives here. Its back at z 0."""
    k.box((-w, .20, -deep), (w, h - .03, 0), "calm", "#7a5a3e", r=.03, small=False); k.box((-w - .02, h - .03, -deep - .02), (w + .02, h, 0), "stone", "#f4f2ea", r=.012, small=False)
    for n in range(4): a = -w + .03 + n * (2 * w - .06) / 4; b = a + (2 * w - .06) / 4 - .02; P.fluted(k, (a, -deep - .002), (b, -deep - .002), .24, h - .07, (0, -1), "calm", "#8d6a4a", .05, .014); k.ball(((b if n % 2 == 0 else a) + (-.04 if n % 2 == 0 else .04), .50, -deep - .030), .016, "gold", GOLD, 10, 6)
    for x in (-w + .12, w - .12):
        for z in (-deep + .06, -.06): k.tube([(x, 0, z), (x, .21, z)], .013, "gold", GOLD, 8, 1)


def screen(k, a, b, high=2.1, front=PEARL, back="#e9dcc2"):
    """Three leaves of fluted wood in frames of gold, set zigzag from a to b (x, z)."""
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / 3; n = np.array([-d[1], d[0]]) / np.hypot(*d); pts = [a, a + d + n * .14, a + 2 * d - n * .06, b + n * .06]
    for p, q in zip(pts, pts[1:]):
        o = np.array([-(q - p)[1], (q - p)[0]]) / np.hypot(*(q - p))
        for e, dye in ((1, front), (-1, back)): P.fluted(k, p + o * e * .012, q + o * e * .012, .08, high - .03, o * e, "calm", dye, .07, .016)
        [k.tube([(x0, y0, z0), (x1, y1, z1)], .016, "gold", GOLD, 8, 1, small=False) for (x0, y0, z0), (x1, y1, z1) in (((p[0], 0, p[1]), (p[0], high, p[1])), ((q[0], 0, q[1]), (q[0], high, q[1])), ((p[0], high - .01, p[1]), (q[0], high - .01, q[1])), ((p[0], .07, p[1]), (q[0], .07, q[1])))]
