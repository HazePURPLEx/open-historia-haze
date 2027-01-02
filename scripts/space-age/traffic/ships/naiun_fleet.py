"""The Naiun's ships in space: beasts of a dark deep sea in the shells they built. Chamber behind chamber, wound like a snail's house or drawn out like a horn, a light in every one; ahead eyes, and arms that carry globes of water; at the sides fins that are thin enough for light to shine through.
python naiun_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import hullwork as hw, hurn_fleet as h_; from hurn_fleet import *
b.RIM, b.HEART, b.HAZE = [.30, 1.0, .86], [.84, 1.0, .97], [.10, .34, .44]
b.MATS.update({"hide": ((.36, .46, .56), .20, .22, 0, .05), "hide2": ((.29, .37, .49), .22, .22, 0, .05), "rib": ((.70, .735, .77), .24, .20, 0, .06), "rib2": ((.40, .42, .48), .26, .22, 0, .08), "nacre": ((.70, .74, .80), .12, .40, .02, .03), "leather": ((.21, .175, .335), .34, .06, 0, .05), "leather2": ((.155, .14, .27), .36, .06, 0, .05), "globe": ((.20, .74, .74), .07, .08, .26, 0), "metal": ((.50, .56, .64), .26, .75, 0, .08),
    "gun": ((.085, .095, .15), .4, .35, 0, .2), "gun2": ((.15, .17, .25), .36, .4, 0, .18), "ink": ((.018, .02, .042), .5, .15, 0, .1), "steel": ((.42, .48, .58), .28, .7, 0, .1), "copper": ((.34, .26, .46), .32, .6, 0, .12), "shell": ((.44, .47, .60), .26, .22, 0, .08), "gold": ((.62, .66, .74), .24, .65, 0, .08),
    "cyan": ((.36, 1, .86), .4, 0, .80, .1), "warm": ((.52, 1, .90), .5, 0, .62, .2), "cool": ((.74, .60, 1), .5, 0, .60, .2), "dimlit": ((.26, .66, .64), .5, 0, .42, 0), "deep glass": ((.04, .20, .23), .06, .2, .10, 0), "iris": ((.20, .78, .70), .12, .1, .42, 0), "violet": ((.66, .44, 1), .4, 0, .74, .1), "pupil": ((.01, .01, .02), .06, .3, 0, 0)})
GRAIN.update({"deep": 0, "tone": 0, "veins": None})
band = lambda x, w=.12, soft=.1: 1 - smoothly(w, w + soft, abs((x + .5) % 1 - .5))
PALE, FLAME, DEEP = np.array([.50, .585, .63]), np.array([.10, .11, .175]), np.array([.20, .175, .30])
def disc(p, n, prof, mat, k=16, soft=40, wide=1.0, up=None):
    """What is round and stands on a face at p, looking along n: [(how far out, how high)] from its rim to its middle."""
    n = unit(np.asarray(n, float)); q = unit(np.cross(n, up if up is not None else (.31, .52, .80))); w = np.cross(n, q); k = max(5, k // 2) if b.FAR else k; p = np.asarray(p, float); V = [p + (q * C(t) * wide + w * S(t)) * r + n * h for r, h in prof for t in np.linspace(0, T, k, endpoint=False)]; m = len(prof)
    b.emit(V, [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(m - 1) for i in range(k)] + [tuple((m - 1) * k + i for i in range(k))], mat, soft=soft)
class Shell:
    """A tube along a line: `mid(t)`, which way is out (`out(t)`, away from its axis), how large (`r(t)`), and how wide beside its height."""
    def __init__(self, mid, out, r, wide=1.0): self.mid, self.out, self.r, self.wide = mid, out, r, wide
    def at(self, t, a, g=0.0):
        k = self.r(t); return np.asarray(self.mid(t), float) + np.asarray(self.out(t), float) * C(D(a)) * (k + g) + np.array([S(D(a)) * (k * self.wide + g), 0, 0])
def coil(y, z, R, end, grow=.17, fat=.50, wide=.86):
    """Wound in the upright plane it flies in, its mouth low and ahead. `R`: how far the middle of its mouth lies from its axis; `end`: where that is (0 below)."""
    rho = lambda t: R * math.exp(grow * (t - end)); o = lambda t: np.array([0, S(t), -C(t)]); return Shell(lambda t: np.array([0, y, z]) + o(t) * rho(t), o, lambda t: fat * rho(t), wide)
def drawn(f, r, wide=1.0):
    """Drawn out along y: `f(y)` how high its middle lies."""
    return Shell(lambda y: np.array([0, y, f(y)]), lambda y: np.array([0, 0, 1.0]), r, wide)
def plate_(P, mid, mat, th, ch, gap, nu, nv):
    """A plate that looks away from `mid`, whichever way P runs."""
    p = lambda u, v: np.asarray(P(u, v), float); n = np.cross(p(.6, .5) - p(.4, .5), p(.5, .6) - p(.5, .4)); Q = P if n @ (p(.5, .5) - mid) > 0 else (lambda u, v: P(1 - u, v)); patch(Q, mat, th, ch, gap, nu, nv); return Q
def flamed(first, axis, size, much=1.0):
    """How a shell is marked: pale, with dark flames that lick across it, deeper and more violet towards its axis."""
    c_ = np.asarray(axis, float)
    def tone(v):
        d = v - c_; far = np.hypot(d[:, 1], d[:, 2]) / size if size else np.ones(len(v)); a = np.arctan2(d[:, 1], -d[:, 2]) if size else d[:, 1] * much; l = np.abs(d[:, 0]) / (size or 1) if size else np.arctan2(d[:, 0], d[:, 2]) * .4
        s = size or 6; w = cloudy(v, 2.2 / s, 3, 5); f = np.sin(a * (13 if size else 1) + 5.0 * w + 2.4 * np.sin(l * 4)); f = np.clip(f * 1.5 - .15 + (w - .5) * 1.4, 0, 1); fine = cloudy(v, 9.0 / s, 2, 9); k = np.clip(.75 - far, 0, 1) if size else np.zeros(len(v))
        base = PALE * (1 - k[:, None] * .7) + DEEP * k[:, None] * .7; return (base * (1 - f[:, None] * .82) + FLAME * f[:, None] * .82) * (.80 + .45 * fine)[:, None]
    dyed(first, tone)
def shelled(F, ts, axis, size, th, strips, near=0.0, lamps=(), windows=(), dark=(), marks=1.0, ribs=.055, reach=142, rows=2, s=1.0, tones=("hide", "hide", "hide2")):
    """The shell itself, chamber by chamber: plates in `strips` (degrees from its back round to one side), a pale rib where one chamber ends. `lamps`: which chambers have a round light at the side, `windows`: which are lived in."""
    first = len(b.made); n = len(ts) - 1; far_ = b.FAR
    if far_: ts = ts[::3] if len(ts) > 12 else ts[::2]; ts = np.append(ts, F.end) if hasattr(F, "end") else ts; strips = (0, 60, reach)
    n = len(ts) - 1; todo = []
    for i in range(n):
        t0, t1 = ts[i], ts[i + 1]; r = F.r((t0 + t1) / 2); mid = F.mid((t0 + t1) / 2); J = strips if r > near or far_ else (0, 70, reach)
        for g in (-1, 1):
            for j in range(len(J) - 1):
                P = lambda u, v, g=g, j=j, t0=t0, t1=t1, J=J, r=r: F.at(lerp(t0, t1, v), g * lerp(J[j], J[j + 1], u), r * .030 * S(math.pi * v)); lu, lv = c.length(P); wide_ = J[j] >= 48 and J[j + 1] <= 112
                if i in windows and wide_ and not far_: todo.append(("w", P, mid, lu, lv, r)); continue
                if i in dark and wide_ and not far_: todo.append(("d", P, mid, lu, lv, r)); continue
                plate_(P, mid, tones[(i * 3 + j) % len(tones)], th, .35 * th, .22 * th, max(2, min(6, round(lu / (5 * s) + 1))), 2 if far_ else max(3, min(6, round(lv / (4 * s) + 2))))
    flamed(first, axis, size, marks)
    for kind, P, mid, lu, lv, r in todo:
        p = lambda u, v: np.asarray(P(u, v), float); turn = np.cross(p(.6, .5) - p(.4, .5), p(.5, .6) - p(.5, .4)) @ (p(.5, .5) - mid) > 0; Q = P if turn else (lambda u, v: P(1 - u, v))
        # (`Q` runs across the tube with u: a deck lies along the shell, so its windows run with v.)
        W = (lambda u, v: Q(v, 1 - u)); rows_of_windows(part_of(W, .05, .95, .05, .95), max(1, round(lu / (3.0 * s))), .85 * s, .8 * s, .8 * s, .66, "ink") if kind == "w" else bits(part_of(Q, .06, .94, .06, .94), 2.4 * s)
        for v in (.0, .97): patch(part_of(W, 0, 1, v, v + .03), "metal", th * .9, .1 * th, 0, 4, 2)
    for i in range(n + 1):
        t = ts[i]; r = F.r(t); k = r * ribs; aa = np.linspace(-reach, reach, 7 if far_ else (25 if r > near else 13)); pipe([F.at(t, a, k * .5) for a in aa], k * (.9 if i % 4 else 1.35), "rib" if i % 4 == 0 else "rib2", 4 if far_ else 6)
        if not far_ and r > near and i % 2 == 0: pipe([F.at(t + (ts[1] - ts[0]) * .10, a, th * 1.1) for a in np.linspace(-46, 46, 11)], k * .22, "cyan", 4)
        if i in lamps and i < n:
            t = (ts[i] + ts[i + 1]) / 2; r = F.r(t)
            for g in (-1, 1): o = F.at(t, g * 80); w = unit(F.at(t, g * 80, 1) - o); light_(o + w * r * .03, w, min(r * .20, .40 * np.linalg.norm(F.at(ts[i], g * 80) - F.at(ts[i + 1], g * 80))), "cyan" if i % 3 else "violet")
def light_(p, n, r, mat="cyan"):
    """A round light in the side of a chamber: a dome of thick glass in a collar."""
    disc(p, n, ((1.42 * r, -.2 * r), (1.40 * r, .12 * r), (1.12 * r, .26 * r), (1.0 * r, .08 * r)), "metal", 24); disc(p, n, ((1.0 * r, .06 * r), (.86 * r, .22 * r), (.55 * r, .32 * r)), "deep glass" if not b.FAR else mat, 24, 80); disc(p, n, ((.46 * r, .30 * r), (.40 * r, .42 * r), (.14 * r, .48 * r)), mat, 16, 80)
    if not b.FAR: q = unit(np.cross(unit(np.asarray(n, float)), (.31, .52, .80))); w = np.cross(unit(np.asarray(n, float)), q); [pipe([p + (q * C(a) + w * S(a)) * r * k + unit(np.asarray(n, float)) * r * h for k, h in ((1.12, .24), (.80, .32), (.46, .40))], .035 * r, "metal", 4) for a in np.linspace(0, T, 9)[:-1]]
def eye(p, n, r, up=(0, 0, 1)):
    """An eye as they have it in the deep: large, a lid over it, green light in the ring, a long dark slit."""
    disc(p, n, ((1.5 * r, -.5 * r), (1.55 * r, .0), (1.30 * r, .30 * r), (1.0 * r, .22 * r)), "leather", 26); disc(p, n, ((1.22 * r, .24 * r), (1.18 * r, .34 * r), (1.02 * r, .34 * r), (1.0 * r, .20 * r)), "rib", 26); disc(p, n, ((1.0 * r, .20 * r), (.84 * r, .44 * r), (.56 * r, .60 * r), (.2 * r, .68 * r)), "pupil", 26, 80)
    if b.FAR: return
    disc(p, n, ((.80 * r, .40 * r), (.72 * r, .54 * r), (.3 * r, .69 * r)), "iris", 30, 80); disc(p, n, ((.52 * r, .52 * r), (.46 * r, .66 * r), (.1 * r, .75 * r)), "pupil", 24, 80, 1.35, up)
def globe(x, y, z, r, cage=True):
    """A globe of water, somebody's or something's home, in a cage of thin ribs."""
    first = len(b.made); n = 10 if b.FAR else 30
    with at(x, y, z, tilt=90): turned([(max(.01, r * S(t)), -r * C(t)) for t in np.linspace(0, math.pi, 6 if b.FAR else 17)], "globe", sides=n, soft=80)
    if b.FAR: return
    o = np.array([x, y, z]); dyed(first, lambda v: (lambda k, h: np.array([.05, .34, .44]) * (1 - k)[:, None] + np.array([.42, 1.0, .88]) * k[:, None] + np.outer(np.clip(h - .55, 0, 1) * 1.4, (.35, .10, .30)))(np.clip(.15 + .5 * (v[:, 2] - z) / r + 1.1 * (cloudy(v - o, 2.6 / r, 3, 4) - .42), 0, 1), cloudy(v - o, 1.4 / r, 2, 7)))
    if cage:
        for a in (0, 60, 120):
            with at(x, y, z, turn=a): hoop(r * 1.03, r * 1.10, -r * .035, r * .035, "metal", ch=.01 * r, sides=36)
        with at(x, y, z, tilt=90): [hoop(r * q * 1.02, r * q * 1.02 + .10 * r, r * h - .05 * r, r * h + .05 * r, "rib", ch=.02 * r, sides=36) for q, h in ((1.0, 0), (.52, .86), (.52, -.86))]
HIDE = np.array([.150, .140, .215]), np.array([.305, .245, .35]), np.array([.46, .45, .52])
def hide_(p, size, v=.5, lit=0.0):
    """Skin of the deep: nearly black, clouds of dull violet and grey in it, fine spots, wet."""
    a, e, f = noise(p, .55 / size), noise(np.asarray(p)[::-1] + 7, 1.7 / size), noise(np.asarray(p) + 3, 5.5 / size); k = min(1, max(0, .10 + .35 * v + 1.2 * (a - .5) + .5 * (e - .5))); t = mixed(mixed(HIDE[0], HIDE[1], k), HIDE[2], min(1, max(0, (f - .56) * 3.2)) * .8); return (*mixed(t, (.12, .46, .46), lit), .26 + .20 * f, .05, .16 * lit)
def arm(points, r0, r1, inward, hold=None, tone=0.0, many=16, n=34):
    """An arm: thick where it begins, long and bent as they like, held in bands of horn, lights in a row on its inner side; at its end sometimes a globe that it holds."""
    p = np.asarray(points, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); f = CubicSpline(d / d[-1], p); q = lambda t: lerp(r0, r1, t ** .8); folds = d[-1] / r0 * 1.1
    limb(points, lambda t: (lambda k: (k, k))(q(t) * (1 + (.055 * S(t * folds * T) if not b.FAR else 0))), lambda u, v, w: hide_(w, r0 * 1.3, v + tone, .8 * max(0, v - .75) * 4 * .5), (0, 0, 1), 14, round(n * 2.0))
    if not b.FAR:
        way = lambda t: unit(f(min(1, t + .01)) - f(max(0, t - .01)))
        for i in range(many): t = .16 + .80 * i / many; w = unit(np.asarray(inward(t), float)); w = unit(w - way(t) * (w @ way(t))); k = q(t); disc(f(t) + w * k * .92, w, ((k * .44, -.1 * k), (k * .42, .16 * k), (k * .28, .20 * k)), "rib2", 10); disc(f(t) + w * k * .92, w, ((k * .22, .16 * k), (k * .10, .24 * k)), "cyan" if i % 4 else "violet", 8)
        for i in range(max(3, many // 3)):  # (Bands of horn round it, each with a stud.)
            t = .06 + .86 * i / max(3, many // 3); g = way(t); a = unit(np.cross(g, (.2, .3, 1))); e = np.cross(g, a); k = q(t) * 1.06; h = q(t) * .20; m = 14; V = [f(t) + g * y + (a * C(x) + e * S(x)) * (k + z) for y, z in ((-h, -.02 * k), (-h * .7, .10 * k), (h * .7, .10 * k), (h, -.02 * k)) for x in np.linspace(0, T, m, endpoint=False)]; F = [(y * m + x, y * m + (x + 1) % m, (y + 1) * m + (x + 1) % m, (y + 1) * m + x) for y in range(3) for x in range(m)]; F = F if np.cross(V[F[m][1]] - V[F[m][0]], V[F[m][3]] - V[F[m][0]]) @ (V[F[m][0]] - f(t)) > 0 else [x[::-1] for x in F]; b.emit(V, F, "rib2" if i % 2 else "metal", soft=40)
    if hold: way_ = unit(f(1) - f(.96)); o = f(1) + way_ * hold * .8; globe(*o, hold)
def cap(P, mid, nu, nv, look):
    """A sheet seen from outside only, whichever way P runs."""
    p = lambda u, v: np.asarray(P(u, v), float); turn = np.cross(p(.6, .5) - p(.4, .5), p(.5, .6) - p(.5, .4)) @ (p(.5, .5) - mid) > 0; skin(P if turn else (lambda u, v: P(1 - u, v)), nu, nv, look, False)
def web(P, rays, r, tone=0.0, nu=36, nv=14):
    """A fin: P(u, v), u along its root from behind to ahead, v outward. Rays in it, thin skin between them, light where it is thinnest, its hem bright."""
    def look(u, v, p): k = abs(S(math.pi * u * rays)); g = max(0, v - .80) * 5; c_ = mixed(mixed((.085, .09, .15), (.20, .18, .29), v ** 1.2), (.12, .40, .44), .55 * v * k); c_ = mixed(c_, (.30, .84, .76), .6 * g * g); return (*c_, .26, .10, .02 + .12 * v * k + .34 * g * g)
    hw.THIN = r * .12; skin(P, nu, nv, look, False, True, plain=False)
    for i in range(rays + 1):
        if b.FAR and i % 4: continue
        pipe([P(i / rays, v) for v in np.linspace(0, .97, 4 if b.FAR else 9)], r * (.55 if 0 < i < rays else 1.0), "rib2" if 0 < i < rays else "rib", 4)
def jet(x, y, z, r, long, root):
    """What drives it: water once, light now, out of a pipe that comes from within."""
    turbine(x, y, z, r, long, 2, 14, .9); root = np.asarray(root, float); a = np.array([x, y + long * .8, z]); limb([a, (a + root) / 2 + (0, long * .25, 0), root], lambda t: (r * (1.0 - .1 * t), r * (1.0 - .1 * t)), lambda u, v, p: hide_(p, r, .5 + .5 * S(v * 50)), (.1, 0, 1), 14, 18)
def mouth_(F, t, th, arms=True, lips=1.0):
    """Where the shell opens: a lip of nacre, the dark behind it, a ring of light far in."""
    r = F.r(t); aa = np.linspace(-180, 180, 13 if b.FAR else 49); e = .02 * (1 if t else 1); G = lambda k, g: [F.at(t, a, g) if k == 1 else lerp(np.asarray(F.mid(t), float), F.at(t, a, 0), k) for a in aa]; way = unit(np.cross(F.out(t), (1, 0, 0))); way = way if way[1] > 0 else -way
    rows = [[tuple(p + way * q) for p in G(1, g)] for g, q in ((0, -.10 * r), (.085 * r * lips, .0), (.11 * r * lips, .07 * r), (.03 * r, .10 * r))] + [[tuple(p + way * q * r) for p in G(k, 0)] for k, q in ((.93, .05), (.86, -.06))]; n = len(aa) - 1; V = [p for w in rows for p in w[:-1]]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n)]; q = f[2 * n]; f = f if np.cross(V[q[1]] - np.array(V[q[0]]), np.subtract(V[q[3]], V[q[0]])) @ way > 0 else [w[::-1] for w in f]; b.emit(V, f, "nacre", soft=50)
    disc(np.asarray(F.mid(t), float) - way * .06 * r, way, ((.90 * r, 0), (.5 * r, -.10 * r), (.1 * r, -.12 * r)), "leather2", 30, 40, F.wide, F.out(t)); return way

def nautilus():
    """The great one, 440 m: a house wound two and a half times about itself, seventy chambers, the outer ones as high as a street of towers lying on its side; ten arms ahead of it with worlds of water in their hands."""
    F = coil(-78, 26, 92, .30); F.end = .30; ts = np.linspace(.30 - 2.35 * T, .30, 74); shelled(F, ts, (0, -78, 26), 138, 1.7, (0, 20, 48, 80, 112, 142), 14, tuple(range(20, 66, 2)), (46, 47, 48, 53, 54, 55, 60, 61, 62, 66, 67, 68, 69, 70), (50, 57, 64), rows=8, s=1.6)
    way = mouth_(F, .30, 2, lips=1.1); m = np.asarray(F.mid(.30)); R = F.r(.30)
    # A crest along its back: thorns of rib with light at their roots.
    if True:
        for i in range(26 if not b.FAR else 9): t = .30 - .35 - i * (.17 if not b.FAR else .5); o = F.at(t, 0); q = F.at(t, 0, 1) - o; w = unit(np.cross((1, 0, 0), q)); l = F.r(t) * (.44 if i % 3 == 0 else .22); hornlike([o - q, o + q * l * .6 - w * l * .25, o + q * l * .95 - w * l * .9], F.r(t) * .085)
    # Its head comes out under a hood: leather, two eyes, and the arms.
    up = -np.asarray(F.out(.30)); hood = lambda u, v: (lambda a, t: m + way * (R * (.02 + .62 * S(t * math.pi * .5))) + (np.array([S(a), 0, 0]) * F.wide + up * C(a)) * R * .90 * (1 - .50 * t ** 2.2))(D(lerp(-118, 118, u)), v); cap(hood, m - np.array([0, 2.0, 0]), 40, 16, lambda u, v, p: hide_(p, 10.0, .6 + .5 * band(v * 4, .05, .1)))
    head = lambda u, v: (lambda a: m + way * R * lerp(-.05, .74, v) + (np.array([S(a), 0, 0]) * F.wide + up * C(a)) * R * lerp(.80, .40, v ** 1.6))(u * T); skin(head, 30, 14, lambda u, v, p: hide_(p, 7.14, .3 + .5 * v), True)
    for g in (-1, 1): o = m + way * R * .36 + np.array([g * R * F.wide * .74, 0, 0]) - up * R * .10; eye(o, (g, .25, .05), R * .17)
    for i in range(10):
        a = D(18 + 36 * i); d = np.array([S(a), 0, 0]) * F.wide + up * C(a); o = m + way * R * .60 + d * R * .34; k = (1.0, .82, .94, .70, .88)[i % 5]; l = 176 * k; sw = 1 if i % 2 else -1; e = np.array([d[0], 0, d[2]])
        arm([o, o + way * l * .22 + e * R * .42, o + (0, l * .55, 0) + e * R * (.74 + .22 * (i % 3)) + (0, 0, 9 * sw), o + (0, l * .82, 4) + e * R * (.58 + .3 * (i % 2)) + (5 * sw, 0, -7 * sw), o + (0, l * .98, 8) + e * R * (.36 + .30 * (i % 3))], R * .135, R * .022, lambda t, e=e: -e + (0, 0, .05), (13.5, None, 9.5, None, 11.5)[i % 5], many=20, n=44)
    # Fins at its sides, from the lip back round the shell; the pipes that drive it low behind.
    def side():
        P = lambda u, v: (lambda t: F.at(t, 64) + np.array([v * (44 * S(math.pi * (.10 + .80 * u)) ** .8), -v * 40 * (1 - u) - 12 * v * v, 9 * S(u * 9 + v * 2.2) * v + 8 * v]))(lerp(-1.75, .12, u)); web(P, 14, 1.0)
        jet(22, -186, -46, 9.5, 34, (18, -128, -36)); jet(15, -178, -74, 7, 26, (14, -112, -56))
    twice_(side)
def hornlike(points, r):
    """A thorn of the same stuff as the ribs, paler to its point."""
    first = len(b.made); limb(points, lambda t: (r * (1 - t) ** .7 + .02 * r, r * .6 * (1 - t) ** .7 + .02 * r), lambda u, v, p: (*mixed((.24, .26, .42), (.78, .82, .84), v ** .7), .26, .15, 0), (1, 0, 0), 10, 10)
def trader():
    """The merchant, 112 m: a house drawn out like a horn, one chamber for each cargo, growing towards the mouth; the arms ahead hold what is too large for any chamber."""
    r = along((-54, .5), (-46, 2.2), (-30, 5.0), (-8, 8.2), (12, 10.2), (22, 10.8)); f = lambda y: 5.5 * ((y - 22) / 76) ** 2; F = drawn(f, r, 1.0); F.end = 22; ts = np.concatenate([np.linspace(-52, -30, 7), np.linspace(-30, 22, 12)[1:]]); shelled(F, ts, (0, 0, 0), 0, .32, (0, 26, 52, 82, 112, 146), 3, (8, 10, 12, 14), (15, 16), (9, 11, 13), marks=.62, ribs=.075, s=.62)
    # (Below, where the plates end: the way along which its cargo comes and goes, with lamps.)
    P = lambda u, v: F.at(lerp(-40, 20, v), lerp(146, 214, u), -.1); patch(P, "gun", .05, .02, 0, 4, 9); [block(0, y, f(y) - r(y) - .3, 1.6, 2.2, 1.2, "gun2", .15) for y in np.arange(-34, 20, 5.2)] if not b.FAR else 0; pipe([(0, y, f(y) - r(y) - .9) for y in np.linspace(-42, 20, 12)], .34, "metal", 5); [disc((0, y, f(y) - r(y) - 1.1), (0, 0, -1), ((.5, 0), (.4, .25), (.1, .35)), "cyan", 10) for y in np.arange(-31.4, 20, 5.2)] if not b.FAR else 0
    way = mouth_(F, 22, .4); R = 10.8; m = np.array([0, 22, 0])
    hood = lambda u, v: (lambda a: m + (S(a) * R * .92 * (1 - .52 * v ** 2), R * .95 * S(v * math.pi / 2) - .2, C(a) * R * .92 * (1 - .52 * v ** 2)))(D(lerp(-112, 112, u))); cap(hood, m - np.array([0, 2.0, 0]), 34, 14, lambda u, v, p: hide_(p, 1.67, .6 + .5 * band(v * 4, .05, .1)))
    skin(lambda u, v: m + (S(u * T) * R * lerp(.82, .36, v ** 1.5), R * lerp(-.05, 1.12, v), C(u * T) * R * lerp(.82, .36, v ** 1.5)), 26, 12, lambda u, v, p: hide_(p, 1.25, .3 + .5 * v), True)
    [eye((g * 7.6, 27.6, -.8), (g, .45, .05), 1.75) for g in (-1, 1)]
    for i in range(8):
        a = D(22.5 + 45 * i); e = np.array([S(a), 0, C(a)]); o = m + (0, R * .92, 0) + e * R * .34; l = (25, 19, 23, 17)[i % 4]; sw = 1 if i % 2 else -1; arm([o, o + (0, l * .3, 0) + e * 3.4, o + (0, l * .66, 0) + e * (4.4 + (i % 3)) + (0, 0, .8 * sw), o + (0, l * .98, 0) + e * (2.0 + 1.4 * (i % 2)) + (.7 * sw, 0, 0)], 1.35, .26, lambda t, e=e: -e, (3.3, None, 2.4, None)[i % 4], many=11, n=26)
    def side():
        P = lambda u, v: (lambda y: F.at(y, 92) + np.array([v * 7.4 * S(math.pi * (.08 + .84 * u)) ** .7, -v * 9 * (1 - .4 * u), v * (1.6 * S(u * 10 + 2 * v) + 1.0)]))(lerp(-36, 12, u)); web(P, 13, .16, nu=40, nv=9)
        jet(4.6, -43, -3.4, 1.7, 7, (4.0, -26, -1.0))
    twice_(side)
    for i in range(12 if not b.FAR else 5): y = 16 - i * (5.2 if not b.FAR else 12); o = F.at(y, 0); l = r(y) * (.42 if i % 2 == 0 else .24); hornlike([o - (0, 0, .2), o + (0, -l * .4, l * .6), o + (0, -l * 1.2, l)], r(y) * .10)
def cuttle():
    """Where folk travel, 64 m: broad and flat, a seam of fins all round it that never stands still, three decks of round windows along the sides."""
    w, h = along((-27, .8), (-22, 3.6), (-8, 6.6), (8, 7.0), (18, 5.6), (24, 3.4)), along((-27, .5), (-22, 2.1), (-8, 3.8), (8, 4.3), (18, 3.9), (24, 2.8)); f = shape(w, h, 0, 0, .86); ys = np.linspace(-27, 24, 16); lens_ = lambda y, a, g=0.0: f(y, a) + unit((f(y, a) - (0, y, 0)) * (1, 1, 1.6)) * g
    loft([[tuple(f(y, a) * (.97, 1, .97)) for a in np.linspace(360, 0, 18, endpoint=False)] for y in np.linspace(-27, 24, 16 if not b.FAR else 6)], "ink" if not b.FAR else "hide2", soft=40); first = len(b.made); wins = []
    for i in range(15):
        for g in (-1, 1):
            for a0, a1 in ((90, 62), (62, 36), (36, 9), (-18, -50), (-50, -90)):
                P = lambda u, v, g=g, i=i, a0=a0, a1=a1: (lambda q: lens_(lerp(ys[i], ys[i + 1], v), q if g > 0 else 180 - q, .10 * S(math.pi * v)))(lerp(a0, a1, u)); mid = np.array([0, (ys[i] + ys[i + 1]) / 2, 0])
                if a0 == 36 and 2 <= i <= 12 and not b.FAR: wins.append((P, mid)); continue
                if not b.FAR or i % 3 == 0: plate_(P if not b.FAR else (lambda u, v, g=g: (lambda q: lens_(lerp(ys[i], ys[i + 3], v), q if g > 0 else 180 - q))(lerp(a0, a1, u))), mid, ("hide", "hide2", "hide")[(i + (a0 < 0)) % 3], .16, .05, .035, 4, 4)
    flamed(first, (0, 0, 0), 0, .8)
    for P, mid in wins:
        p = lambda u, v: np.asarray(P(u, v), float); turn = np.cross(p(.6, .5) - p(.4, .5), p(.5, .6) - p(.5, .4)) @ (p(.5, .5) - mid) > 0; Q = P if turn else (lambda u, v: P(1 - u, v)); W = lambda u, v: Q(v, 1 - u); rows_of_windows(part_of(W, .03, .97, .05, .95), 3, .55, .62, .5, .86, "ink"); [patch(part_of(W, 0, 1, v, v + .04), "metal", .16, .02, 0, 3, 2) for v in (0, .96)]
    for y in (*ys[1:-1:3],): pipe([lens_(y, a, .14) for a in np.linspace(90, 9, 9)], .17, "rib", 5); pipe([lens_(y, 180 - a, .14) for a in np.linspace(90, 9, 9)], .17, "rib", 5)
    pipe([lens_(y, 90, .2) for y in ys], .24, "rib", 6); [light_(lens_(y, 90, .16), (0, 0, 1), .62, "violet" if i % 2 else "cyan") for i, y in enumerate(ys[2:-2:2])]; pipe([lens_(y, -90, .2) for y in ys], .30, "metal", 6)
    def side():
        P = lambda u, v: (lambda y: f(y, -4) + np.array([v * (4.6 + .6 * S(u * 17)) * S(math.pi * min(1, .05 + u * .97)) ** .45, -1.8 * v, v * 1.25 * S(u * 15 + v)]))(lerp(-26.5, 20, u)); web(P, 26, .10, nu=78, nv=8)
        eye(f(20.2, 14), (1, .5, .25), 1.15); jet(2.5, -28.6, -1.0, 1.15, 4.6, (2.2, -19, -.6))
        for i, a in enumerate((70, 25, -20, -65)): e = np.array([C(D(a)), 0, S(D(a))]); o = np.array([0, 23.2, 0]) + e * (1.5, 1, 1.3); l = (8.5, 11, 9.5, 7.5)[i]; arm([o, o + (0, l * .4, 0) + e * .7, o + (0, l * .75, -.3) + e * .5, o + (0, l, -.9) - e * .3], .62, .10, lambda t, e=e: -e, None, many=9, n=18)
    twice_(side); skin(lambda u, v: np.array([S(u * T) * lerp(3.3, 1.4, v ** 1.3), lerp(23.5, 27, v), C(u * T) * lerp(2.7, 1.1, v ** 1.3)]), 22, 8, lambda u, v, p: hide_(p, 0.62, .3 + .5 * v), True)
def squid():
    """Those who keep order, 44 m: a dart. Two wide fins like an arrow's behind, a mantle in rings, and two long arms ahead that end in hooks of light."""
    r = along((-17, .25), (-12, 1.4), (-4, 2.3), (6, 2.5), (9.5, 2.1)); F = drawn(lambda y: 0, r, .86); ts = np.linspace(-16.5, 9.5, 14); shelled(F, ts, (0, 0, 0), 0, .11, (0, 30, 62, 96, 134, 180), .6, (5, 7, 9), (), (8, 10), marks=1.25, ribs=.07, reach=180, s=.30); mouth_(F, 9.5, .1)
    skin(lambda u, v: np.array([S(u * T) * lerp(1.75, .95, v), lerp(9.2, 14.4, v), C(u * T) * lerp(1.95, .9, v) * (1 + .12 * S(v * math.pi))]), 24, 10, lambda u, v, p: hide_(p, 0.42, .3 + .5 * v), True)
    def side():
        P = lambda u, v: np.array([.3 + r(lerp(-16, 1, u)) * .8 + v * 9.4 * (1 - abs(2 * (u - .46)) ** 1.7) ** .8 if abs(2 * (u - .46)) < 1 else .3, lerp(-17, 1.5, u) - 4.6 * v, .35 + v * v * 1.7]); web(P, 15, .11, nu=48, nv=12)
        eye((1.55, 11.6, .25), (1, .35, .2), .74); jet(1.25, -15.4, -.95, .72, 3.4, (1.0, -8, -.8))
        for i, a in enumerate((60, 0, -60)): e = np.array([C(D(a)), 0, S(D(a))]); o = np.array([0, 14.0, 0]) + e * .6; arm([o, o + (0, 2.6, 0) + e * .45, o + (0, 5.2, 0) + e * .2], .36, .05, lambda t, e=e: -e, None, many=6, n=14)
        arm([(.7, 14, -.3), (2.2, 18.4, -.7), (3.0, 23.0, -.5), (2.4, 27.4, .1)], .30, .13, lambda t: (-1, 0, .1), None, many=14, n=26); hornlike([(2.4, 27.0, .1), (2.1, 28.6, .5), (1.2, 29.6, .5)], .26); hornlike([(2.4, 27.0, .1), (2.9, 28.5, -.3), (2.5, 29.8, -.7)], .22); disc((2.35, 27.3, .32), (-.2, .2, 1), ((.34, 0), (.26, .18), (.05, .24)), "cyan", 12)
    twice_(side)
    for i in range(7): y = 7.4 - i * 2.7; o = F.at(y, 0); l = r(y) * (.95 if i % 2 == 0 else .5); hornlike([o - (0, 0, .1), o + (0, -l * .45, l * .55), o + (0, -l * 1.3, l * .9)], r(y) * .15)
def snail():
    """The smallest, 18 m: one round window of water with somebody in it, carried in half a shell, three streamers behind."""
    globe(0, 2.6, .1, 2.35, False)
    with at(0, 2.6, .1): [hoop(2.42, 2.64, -.14 + y, .14 + y, "rib" if y == 0 else "metal", ch=.03, sides=14 if b.FAR else 44) for y in (0,)]; [pipe([(2.42 * S(a) * C(D(t)), 2.42 * S(a) * S(D(t)) , 2.42 * C(a)) for t in np.linspace(4, 176, 13)], .06, "metal", 4) for a in np.radians((36, 72, 108, 144))] if not b.FAR else 0; [pipe([(2.42 * S(a) * C(D(t)), 2.42 * S(a) * S(D(t)), 2.42 * C(a)) for a in np.linspace(.2, math.pi - .2, 15)], .06, "metal", 4) for t in (48, 90, 132)] if not b.FAR else 0
    # (The half shell behind it, in ribs that all run to one point.)
    q = along((-5.2, .12), (-3.6, 1.2), (-1.0, 2.35), (2.4, 2.95)); F = drawn(lambda y: .1 + .012 * (y - 2.4) ** 2, q, 1.0); F.end = 2.4; ts = np.linspace(-5.0, 2.4, 9); shelled(F, ts, (0, 0, 0), 0, .10, (0, 30, 60, 90, 120, 150, 180), .5, (4, 6), (), (), marks=1.9, ribs=.07, reach=180, s=.3); mouth_(F, 2.4, .1, lips=1.3)
    def side():
        P = lambda u, v: np.array([q(lerp(-3.4, 1.6, u)) + v * 2.7 * S(math.pi * (.12 + .80 * u)) ** .8, lerp(-3.4, 1.6, u) - 1.8 * v, .1 + v * (.8 + .4 * S(u * 8))]); web(P, 8, .07, nu=24, nv=8); jet(1.0, -5.4, -.7, .46, 2.0, (.9, -2.4, -.6)); light_(F.at(2.0, 62, .1), F.at(2.0, 62, 1) - F.at(2.0, 62, 0), .26, "violet")
        arm([(.8, -3.6, -1.0), (1.3, -6.8, -1.5), (1.0, -9.6, -1.1), (1.5, -12.0, -1.5)], .20, .04, lambda t: (0, 0, 1), None, many=7, n=20)
    twice_(side); arm([(0, -4.0, .5), (0, -7.4, 1.5), (0, -10.4, 1.0), (0, -13.4, 1.6)], .22, .04, lambda t: (0, 0, -1), None, many=8, n=20)
def quay():
    """The reef: a tower snail's house 344 m high, wound from both its ends to the middle, a lit door in every turn; four arms come out of it, each with an open shell in its hand, and in every one a ship can lie. Berths as plan.js QUAY has them."""
    R = along((-160, .6), (-140, 4.0), (-100, 8.4), (-30, 12.6), (0, 13.2), (30, 12.6), (100, 8.4), (140, 4.0), (160, .6)); pitch = 15.0; turns = 21; first = len(b.made); n = 28 if not b.FAR else 9
    def P(a, w, g=0.0): z = -158 + 316 * w; return (lambda k: np.array([S(a) * k, C(a) * k, z + (a / T) * pitch * 0]))(R(z) * (.84 + .20 * abs(S(math.pi * ((z / pitch) - a / T))) ** .62) + g)
    m = 21 * (9 if not b.FAR else 3)
    for i in range(6):
        for j in range(21):
            Q = lambda u, v, i=i, j=j: P(T * (i + u) / 6, (j + v) / 21); plate_(Q, np.array([0, 0, -158 + 316 * (j + .5) / 21]), ("hide", "hide2", "hide")[(i + j) % 3], .10, .0, .0, 9 if not b.FAR else 3, 10 if not b.FAR else 4)
    def tone(v): z = v[:, 2]; a = np.arctan2(v[:, 0], v[:, 1]); w = cloudy(v, .10, 3, 5); f = np.clip(np.sin(a * 7 + z * .16 + 4 * w) * 1.4 - .1, 0, 1)[:, None]; e = (np.abs(np.sin(math.pi * (z / pitch - a / T))) ** .5)[:, None]; return (PALE * (1 - .8 * f) + FLAME * .8 * f) * (.45 + .7 * e) * (.8 + .4 * cloudy(v, .5, 2, 8))[:, None]
    dyed(first, tone)
    groove = lambda a, g: np.array([S(a), C(a), 0]) * (R(a / T * pitch) * .84 + g) + (0, 0, a / T * pitch); aa = np.arange(-150 / pitch, 150 / pitch, .045 if not b.FAR else .2); pipe([groove(T * q, .35) for q in aa], .42, "cyan", 4 if not b.FAR else 3)
    if not b.FAR:
        for i, q in enumerate(np.arange(-9.4, 9.4, .082)):
            a = T * q; z = (q + .5) * pitch; o = np.array([S(a), C(a), 0]); k = R(z) * 1.04 + .1
            if k > 5: disc(o * k + (0, 0, z), o, ((.95, -.1), (.92, .22), (.70, .26)), "nacre", 10); disc(o * k + (0, 0, z), o, ((.70, .22), (.45, .42), (.1, .48)), "ink" if b.dice.random() < .3 else ("cyan" if i % 5 else "violet"), 10)
            if i % 7 == 3 and k > 7: rows_of_windows(lambda u, v: (lambda t, h: np.array([S(t), C(t), 0]) * (R(z + h) * (.84 + .20 * abs(S(math.pi * ((z + h) / pitch - t / T))) ** .62) + .35) + (0, 0, z + h))(a - T * .036 + T * .04 * (1 - u), lerp(1.6, 4.4, v)), 3, .5, .6, .4, .8, "ink")
    for s in (-1, 1):
        with at(0, 0, s * 150, 0, 0 if s > 0 else 0, 0 if s > 0 else 180):
            for i in range(9): a = T * i / 9; e = np.array([S(a), C(a), 0]); l = 13 + 4 * (i % 3); arm([e * 2.2, e * 7 + (0, 0, l * .5), e * 9.5 + (0, 0, l * 1.05), e * (7 + i % 3) + (0, 0, l * 1.4)], 1.5, .25, lambda t, e=e: -e + (0, 0, .1), 2.0 if i % 3 == 0 else None, many=9, n=22)
    for z0, g in ((-96, -1), (-32, 1), (32, -1), (96, 1)):
        with at(0, 0, z0, 0 if g > 0 else 180):
            # (An open shell under the ship: a fan of ribs from its hinge at the tower.)
            r_ = lambda a: 40 * (1 - .10 * abs(S(a * 9)) ** 3); O = lambda u, v, e=0.0: (lambda a, k: np.array([S(a) * k * .92, 12 + C(a) * k, -26.5 + 9.0 * (k / 40) ** 2.6 * (abs(a) / 1.1) ** 1.5 + .9 * abs(S(a * 11)) * v - e]))(lerp(-1.12, 1.12, u), 3 + (r_(lerp(-1.12, 1.12, u)) - 3) * v)
            skin(O, 88, 14, lambda u, v, p: (*mixed(mixed((.60, .66, .74), (.50, .42, .66), noise(p, .12)), (.20, .20, .36), .65 * band(v * 5 + .1, .10, .2)), .16, .30, .02), False); skin(lambda u, v: O(1 - u, v, 1.3), 88, 14, lambda u, v, p: (*mixed((.36, .46, .56), (.09, .09, .21), .8 * band(v * 4 + .5 * noise(p, .15), .16, .2)), .24, .2, 0), False)
            pipe([O(u, 1, .6) for u in np.linspace(0, 1, 60 if not b.FAR else 12)], .75, "rib", 6); [light_(O(u, .93) + (0, 0, .2), (0, 0, 1), .8, "cyan" if i % 2 else "violet") for i, u in enumerate(np.linspace(.08, .92, 9 if not b.FAR else 3))]
            for x in (-1, 1): arm([(x * 6, 8, -40), (x * 9, 20, -38), (x * 12, 32, -33), (x * 15, 42, -27)], 2.6, .9, lambda t: (0, 0, -1), None, many=10, n=24)
            arm([(0, 9, -46), (0, 22, -42), (0, 34, -34), (0, 47, -27)], 3.0, .9, lambda t: (0, 0, -1), None, many=12, n=26)
AQ, VI = (.34, 1, .84), (.62, .44, 1)
ALL = {"great": (nautilus, 440, 440, [(22, -186, -46, 7.6), (15, -178, -74, 5.6)], []), "whale": (trader, 112, 112, [(4.6, -43, -3.4, 1.35)], []), "squid": (cuttle, 64, 64, [(2.5, -28.6, -1.0, .9)], []), "orca": (squid, 46, 46, [(1.25, -15.4, -.95, .56)], []), "lantern": (snail, 18, 18, [(1.0, -5.4, -.7, .36)], [(0, 2.6, .1, 2.6, AQ)]), "reef": (quay, 344, 344, [], [(0, s * 36, z - 24, 6, AQ) for z, s in ((-96, -1), (-32, 1), (32, -1), (96, 1))])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"naiun-{name}", make, metres, long, sys.argv[1], (.36, 1, .86), engines, lights[0] if lights else (), (.24, .8, .74), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True, seams=.10)
