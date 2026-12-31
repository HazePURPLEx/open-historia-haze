"""The Thrum's ships in space: beasts in armour. Rings of hard dark shell lie over one another from the head to the tail, their edges worn to bone, and between them one sees red into the body; legs with joints hold what they bring home, pieces of a broken moon.
python thrum_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import hurn_fleet as h_; from hurn_fleet import *
b.RIM, b.HEART, b.HAZE = [1.0, .20, .07], [1.0, .60, .34], [.60, .07, .03]
b.MATS.update({"chitin": ((.285, .185, .155), .26, .16, 0, .14), "chitin2": ((.225, .16, .145), .24, .16, 0, .14), "wine": ((.30, .15, .12), .26, .14, 0, .14), "ember": ((1, .30, .10), .3, 0, .60, .2), "joint": ((.34, .07, .05), .22, .05, .04, .1), "horn2": ((.27, .19, .145), .40, .04, 0, .1), "horn": ((.50, .40, .30), .36, .04, 0, .14), "bone": ((.74, .645, .52), .44, .02, 0, .12), "flesh": ((.52, .08, .045), .30, .0, .24, .2), "sinew": ((.26, .10, .08), .4, 0, 0, .2), "moon": ((.335, .315, .30), .92, .02, 0, .02), "moon2": ((.255, .24, .235), .92, .02, 0, .02), "moon3": ((.41, .385, .355), .94, .02, 0, .02), "ore": ((.50, .27, .12), .5, .5, .03, .2),
    "gun": ((.12, .07, .07), .4, .15, 0, .25), "gun2": ((.19, .11, .10), .36, .15, 0, .22), "ink": ((.03, .014, .014), .5, .05, 0, .1), "steel": ((.44, .34, .255), .36, .04, 0, .15), "copper": ((.36, .08, .06), .3, .1, 0, .2), "iron": ((.215, .115, .105), .24, .12, 0, .16),
    "cyan": ((1, .25, .08), .4, 0, .62, .2), "warm": ((1, .42, .16), .5, 0, .60, .25), "cool": ((1, .30, .10), .5, 0, .55, .2), "dimlit": ((.60, .16, .07), .5, 0, .40, 0), "eye": ((1, .20, .06), .12, .1, .55, .1), "skin": ((.74, .17, .08), .32, 0, .40, .25)})
HORN = [((.20, .145, .115), .34), ((.265, .195, .15), .35), ((.335, .255, .195), .36), ((.41, .32, .245), .37), ((.485, .39, .30), .38), ((.56, .465, .365), .40), ((.64, .545, .435), .42), ((.72, .625, .505), .44)]; b.MATS.update({f"thorn {n}": (tone, rough, .04, 0, .03) for n, (tone, rough) in enumerate(HORN)})
CHITIN = ("chitin", "chitin", "chitin2", "wine")
def dyed(first, tone):
    """All that was made since `first` takes a colour that changes from place to place: `tone(points)`, for places as they were given, says which."""
    m = np.linalg.inv(b.stack[-1])
    for n in range(first, len(b.made)): v, *rest = b.made[n]; look = rest[2].copy(); look[:, :3] = np.clip(tone(v @ m[:3, :3].T + m[:3, 3]), 0, 1); b.made[n] = (v, rest[0], rest[1], look, *rest[3:])
def horn(points, r, mat="horn", flat_=.6, n=9, band=0):
    """A thorn: dark where it begins, worn paler and paler towards its point, with rings in it as it grew."""
    big = r > 1.7 and not b.FAR; p = np.asarray(points, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); n = 4 if b.FAR else (max(n, 14) if big else n); s = 5 if b.FAR else (10 if big else 6); t = np.linspace(0, 1, n) ** .9; q = CubicSpline(d / d[-1], p)(t) if len(p) > 2 else p[0] + (p[1] - p[0]) * t[:, None]; way = np.gradient(q, axis=0); side_ = unit(np.cross(way.mean(0), (0, 0, 1)) + 1e-6); rings = []
    for i in range(n): k = r * (.80 + .5 * S(math.pi * t[i] ** .6)) * (1 - t[i] ** 1.7) * (1.05 if big and i % 2 and t[i] < .6 else 1) + .012; up = unit(np.cross(side_, way[i])); rings.append([tuple(q[i] + side_ * C(a) * k + up * S(a) * k * flat_ * (1.25 if S(a) > 0 else .8)) for a in np.linspace(T, 0, s, endpoint=False)])
    if b.FAR or mat not in ("horn", "bone"): loft(rings, mat, soft=70); return
    first = len(b.made); loft(rings, "horn", soft=70); shade, start = np.array([h[0] for h in HORN]), 2.0 if mat == "bone" else 0.0
    def tone(v): g = np.argmin(((v[:, None] - q[None]) ** 2).sum(2), 1); w = np.clip(start + t[g] * (7.4 - start) + .5 * np.sin(t[g] * 46) * (1 - t[g]), 0, 7); lo = np.floor(w).astype(int); return shade[lo] + (shade[np.minimum(7, lo + 1)] - shade[lo]) * (w - lo)[:, None]
    dyed(first, tone)
def scale(f, y0, y1, a0, a1, lo, hi, th, mat="chitin", keels=(), high=0.0, scallop=0.0, nu=15, nv=6, rim="bone", spikes=(), flutes=None):
    """One ring of its armour over f(y, a), from y1 (ahead, where it goes in under the next one) to y0 (behind, where it stands off): with keels along it, and at its end a worn edge of bone. `spikes`: angles at which its edge runs out into a thorn."""
    flutes = flutes or max(4, round(abs(a1 - a0) / 15)); nu, nv = (6, 2) if b.FAR else (max(nu, flutes * 4 + 1), nv); us, vs = np.linspace(0, 1, nu), np.linspace(0, 1, nv); keel = lambda a: max((max(0, 1 - abs(a - q) / 9.0) ** 1.6 for q in keels), default=0)
    if keels and not b.FAR: at_keels = [(q + e - a0) / (a1 - a0) for q in keels for e in (-9, -4, 0, 4, 9)]; us = np.array(sorted([u for u in us if all(abs(u - w) > 5 / abs(a1 - a0) for w in at_keels)] + [w for w in at_keels if 0 < w < 1])); us[0], us[-1] = 0, 1; nu = len(us)
    def P(u, v, e=0.0): a = lerp(a0, a1, u); y = lerp(y1, y0, v); k = keel(a); p, m = np.asarray(f(y, a)), (np.asarray(f(y, 0)) + np.asarray(f(y, 180))) / 2; o = unit((p - m) * (1, 0, 1)); return p + o * (lerp(lo, hi, v ** 1.4) + high * 1.5 * k * S(math.pi * (.25 + .65 * v)) + (0 if b.FAR else (max(high, .5 * th) * .55 * (abs(S(math.pi * u * flutes)) ** .7 - .8) * (1 - k) * S(math.pi * (.10 + .75 * v)) + .35 * th * (noise(p * (1.1 / th), 1.0) - .5))) + e) - np.array([0, scallop * (k - .35 * (1 - k)) * v ** 2, 0])
    G = [P(u, v) for v in vs for u in us]; n = nu; F = [(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for j in range(nv - 1) for i in range(n - 1)]
    if np.cross(np.subtract(G[n], G[0]), np.subtract(G[1], G[0])) @ (np.asarray(G[0]) - np.asarray(f(y1, 90)) * .5 - np.asarray(f(y1, -90)) * .5) < 0: F = [q[::-1] for q in F]; turn = True
    else: turn = False
    first = len(b.made); b.emit(G, F, mat, soft=50)
    if b.FAR: return P
    # (Darker where it goes in under the next one, browner and worn towards its edge, with streaks along it.)
    base = np.array(b.MATS[mat][0]); dyed(first, lambda v: (lambda w, k_: base * (.72 + .40 * w + .55 * (k_ - .5))[:, None] + np.outer(np.clip(w - .55, 0, 1) ** 1.5 * (.5 + k_) * .55, (.42, .30, .20)))(np.clip((y1 - v[:, 1]) / (y1 - y0), 0, 1), np.array([noise(q * (.55 / th, .12 / th, .55 / th), 1.0) for q in v])))
    way = lambda q: q[::-1] if turn else q; L = [P(u, 1) for u in us] + [P(u, 1.0, .10 * th) - np.array([0, .9 * th, 0]) for u in us] + [P(u, 1.0, -1.0 * th) - np.array([0, .6 * th, 0]) for u in us] + [P(u, .72, -th) for u in us]
    b.emit(L, [way((j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1)) for j in range(2) for i in range(n - 1)], rim, soft=50); b.emit(L, [way((2 * n + i, 3 * n + i, 3 * n + i + 1, 2 * n + i + 1)) for i in range(n - 1)], "flesh", soft=50)
    for u, s in ((0, -1), (1, 1)): q = [P(u, v) for v in vs] + [P(u, v, -th) for v in vs]; b.emit(q, [(lambda r: r if (s > 0) == turn else r[::-1])((i, i + 1, nv + i + 1, nv + i)) for i in range(nv - 1)], rim, soft=50)
    # (Knobs in rows, small towards its fore edge: what tells how large it is.)
    wide = abs(y1 - y0); many = 0 if th < .16 else int(min(26, np.linalg.norm(P(.5, 1) - P(0, 1)) * 2 / (th * 3.4)))
    for v_, r in ((.90, .62), (.70, .40)):
        for i in range(many):
            u = (i + .5) / many
            if keel(lerp(a0, a1, u)) > .4 or b.dice.random() < .22: continue
            q, e = P(u, v_), P(u + .01, v_) - P(u - .01, v_); o = unit(q - P(u, v_, -1)); w = unit(e); z_ = np.cross(o, w); r_ = r * th * (.8 + .5 * b.dice.random()); V = [q + (w * C(t) + z_ * S(t)) * r_ * k_ + o * r_ * h for k_, h in ((1.2, -.1), (.72, .62)) for t in np.linspace(0, T, 6)[:-1]] + [q + o * r_ * .85]; b.emit(V, [(j, (j + 1) % 5, 5 + (j + 1) % 5, 5 + j) for j in range(5)] + [(5 + j, 5 + (j + 1) % 5, 10) for j in range(5)], (lambda k_: "ember" if v_ == .70 and k_ < .24 else ("horn" if k_ > .75 else mat))(b.dice.random()), soft=70)
    for a in spikes: u = (a - a0) / (a1 - a0); p = P(u, .82); o = unit(p - P(u, .82, -1)); l = abs(y1 - y0); horn([p - o * th, p + o * l * .16 - (0, l * .34, 0), p + o * l * .30 - (0, l * .95, 0)], l * .11, "horn", .7, 7)
    return P
def armour(f, y0, y1, n, th, keels=(90, 52, 128), high=1.0, a0=-14, a1=194, lap=1.5, hi=None, mats=CHITIN, spikes=(), scallop=None, nu=15):
    """All rings of it from the tail (y0) to the head (y1), the foremost over the others."""
    n = max(3, n // 2) if b.FAR else n; w = (y1 - y0) / n; hi = hi if hi is not None else th * 2.2
    for i in range(n): scale(f, y0 + w * i, min(y1 + w * .2, y0 + w * (i + lap)), a0, a1, .1 * th, hi, th, mats[i % len(mats)], keels, high, w * .22 if scallop is None else scallop, nu=nu, spikes=spikes if i % 2 else spikes[1:-1])
def inside(f, y0, y1, k=.94, lit=.55, n=8, size=1.0):
    """The body itself, dark and red, with bands of light in it where the rings let one see."""
    ys = np.linspace(y0, y1, 4 if b.FAR else 2 * n + 1); mid = lambda y: (np.asarray(f(y, 0)) + np.asarray(f(y, 180))) / 2; loft([[tuple(mid(y) + (np.asarray(f(y, a)) - mid(y)) * k) for a in np.linspace(360, 0, 14, endpoint=False)] for y in ys], "gun" if b.FAR else "sinew", soft=50)
    if b.FAR: return
    for i in range(n):
        y = lerp(y0, y1, (i + .5) / n); w = (y1 - y0) / n
        for a in range(-170, 190, 24):
            if b.dice.random() < lit: F = lambda u, v, a=a: mid(y) + (np.asarray(f(y + w * .30 * (v - .5), a - 10 * (u - .5) * 2)) - mid(y)) * (k + .012); patch(F, "skin", .10 * size, .03, 0, 3, 2)
def belly(f, y0, y1, n, th, mats=("chitin2", "gun2")):
    """Broad low rings under it."""
    n = max(3, n // 2) if b.FAR else n; w = (y1 - y0) / n; [scale(f, y0 + w * i, y0 + w * (i + 1.35), -158, -22, .05 * th, th * 1.1, th * .8, mats[i % 2], (-90, -55, -125), .5 * th, w * .16, nu=9, nv=4) for i in range(n)]
def limb_(points, r, claw=True, mat="chitin", thorns=True):
    """A leg: a piece from joint to joint, each thick where it begins, a red joint between them, thorns along the outside; the last a claw of horn."""
    p = [np.asarray(q, float) for q in points]
    for i in range(len(p) - 1):
        last = claw and i == len(p) - 2; k = r * (1 - .20 * i); a, e = p[i], p[i + 1]; d = e - a; l = np.linalg.norm(d); side_ = unit(np.cross(d, (0, 1, 0)) + 1e-6); up = unit(np.cross(side_, d)); side_, up = (side_, up) if up[2] > 0 or abs(up[0]) > .5 else (-side_, -up)
        if last: horn([a, (a + e) / 2 + up * l * .10, e], k * 1.0, "bone", .75, 9); continue
        s = 5 if b.FAR else 8; prof = ((0, .42), (.06, .80), (.22, 1.0), (.55, .66), (.86, .50), (.95, .62), (1.0, .36)) if not b.FAR else ((0, .6), (.25, 1.0), (1, .45)); loft([[tuple(a + d * t + up * (k * w * C(q) * (1.15 if C(q) > 0 else .85) + l * .06 * S(math.pi * t)) + side_ * k * w * .72 * S(q)) for q in np.linspace(T, 0, s, endpoint=False)][::-1] for t, w in prof], mat, soft=48)
        if b.FAR: continue
        with_ = lambda t, w: a + d * t + up * (k * w + l * .06 * S(math.pi * t)); [horn([with_(t, .5), with_(t + .05, 1.35), with_(t + .13, 1.9)], k * .26, "horn", .8, 5) for t in ((.3, .55, .8) if thorns else ())]; scale_ring(e, d, k * .50)
def scale_ring(at_, way, r):
    way = unit(way); q = unit(np.cross(way, (.3, .5, .8))); w = np.cross(way, q); loft([[tuple(at_ + way * r * t + (q * C(a) + w * S(a)) * r * k) for a in np.linspace(0, T, 8, endpoint=False)] for t, k in ((-.8, .5), (-.3, 1.05), (.3, 1.05), (.8, .5))], "joint", soft=60)
def moon(x, y, z, rx, ry, rz, seed=3):
    """A piece of a broken moon: broken faces, old round ones, dust, and ore where it was cut."""
    d = np.random.default_rng(seed); nu, nv = (9, 6) if b.FAR else ((56, 38) if rx > 3 else (20, 13)); cuts = [(unit(d.normal(size=3)), .66 + .22 * d.random()) for _ in range(9)]; G, which = [], []
    for j in range(nv + 1):
        for i in range(nu):
            t, q = math.pi * j / nv, T * (i + .5 * (j % 2)) / nu; o = np.array([S(t) * C(q), S(t) * S(q), C(t)]); r = 1 + .16 * (noise(o * 2.1 + seed, 1.0) - .5) + .10 * (noise(o * 6 + seed, 1.0) - .5); hit = [(k_ / max(1e-3, o @ m), n) for n, (m, k_) in enumerate(cuts) if o @ m > .2 and k_ / (o @ m) < r]; r2, n = min(hit, default=(r, -1)); G.append(o * (r2 + .05 * (noise(o * 9 + 3 * seed, 1.0) - .5) + .035 * (noise(o * 23, 1.0) - .5)) * (rx, ry, rz) + (x, y, z)); which.append(n)
    F = [f for j in range(nv) for i in range(nu) for f in ((lambda a, c, e, g: ((a, e, c), (c, e, g)) if j % 2 == 0 else ((a, e, g), (a, g, c)))(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + i, (j + 1) * nu + (i + 1) % nu))]
    C_ = np.array([x, y, z]); F = [f if np.cross(G[f[1]] - G[f[0]], G[f[2]] - G[f[0]]) @ (G[f[0]] + G[f[1]] + G[f[2]] - 3 * C_) > 0 else f[::-1] for f in F]; spot = lambda v, k_: np.array([noise((np.asarray(g) - C_) / (rx, ry, rz) * k_ + seed, 1.0) for g in v]); pits = [(unit(d.normal(size=3)), .10 + .20 * d.random() ** 2) for _ in range(16)]
    for m, keep in (("moon", False), ("ore", True)):
        first = len(b.made); b.emit(G, [f for f in F if (max(which[q] for q in f) == 0) == keep], m, soft=34)
        # (Dust and old craters on it, dark floors with a pale rim; where it was cut, veins.)
        def tone(v, m=m):
            o = (v - C_) / (rx, ry, rz); o = o / np.linalg.norm(o, axis=1)[:, None]; k_ = .62 + .5 * spot(v, 2.6) + .34 * (spot(v, 8.0) - .5) + .22 * (spot(v, 21.0) - .5)
            for c_, r_ in pits: w = np.arccos(np.clip(o @ c_, -1, 1)) / r_; k_ = k_ * np.where(w < .8, .70, np.where(w < 1.15, 1.22, 1))
            return np.outer(k_, (.36, .335, .315)) if m == "moon" else np.outer(np.clip(k_ * 1.5 - .62, .12, 1.2), (.60, .30, .13)) + np.outer(np.clip(1.2 - k_, 0, 1), (.10, .085, .08))
        dyed(first, tone)
def eyes(rows, mat="eye"):
    """Its eyes: round, many, no two of a size, each in a ring of horn."""
    for x, y, z, r, o in rows:
        o = unit(np.asarray(o, float)); q = unit(np.cross(o, (.2, .3, 1))); w = np.cross(o, q); s = 6 if b.FAR else 12; c_ = np.array([x, y, z]); ring = lambda k, t: [tuple(c_ + o * r * t + (q * C(a) + w * S(a)) * r * k) for a in np.linspace(0, T, s, endpoint=False)]; loft([ring(1.02, -.2), ring(.90, .30), ring(.60, .60), ring(.10, .76)], mat, soft=80)
        if not b.FAR: loft([ring(1.25, -.35), ring(1.28, .02), ring(1.04, .12), ring(1.0, -.1)], "horn", soft=50)
def vent(x, y, z, r, long=2.0, n=8):
    """What drives it: a throat of rings, leaves of shell about it, red at its roots and white in the middle."""
    with at(x, y, z):
        s = 10 if b.FAR else 26; turned([(.72 * r, .5 * r), (.86 * r, -.04 * r), (.98 * r, .0), (1.06 * r, .5 * r), (.98 * r, r * .55 * long), (.62 * r, long * r)], "chitin2", sides=s); turned([(.02, .72 * r), (.40 * r, .68 * r), (.74 * r, .55 * r), (.84 * r, .02)][::-1], "ink", sides=s)
        if b.FAR: turned([(.80 * r, .2 * r), (.02, .2 * r)], "cyan", sides=8); return
        c.ring_of_light(.46 * r, .80 * r, .50 * r, n=26); c.ring_of_light(0, .34 * r, .40 * r, True, 18); [hoop(1.0 * r, 1.10 * r, r * q, r * (q + .14), "flesh", ch=.04 * r, sides=s) for q in (.40, .78)]
        for i in range(n): a = T * (i + .5) / n; o = np.array([S(a), 0, C(a)]); horn([o * r * 1.0 + (0, r * 1.15, 0), o * r * 1.26 + (0, r * .25, 0), o * r * 1.12 - (0, r * (.62 if i % 2 else .95), 0)], r * 2.7 / n, "chitin" if i % 2 else "wine", .5, 8)
def comb(P, rows, cols, r=.42):
    """Cells of the brood in a gap of its shell: six-sided, most of them dark, somebody in the others."""
    if b.FAR: patch(P, "flesh", .02); return
    patch(P, "ink", .02, .01, 0, 3, 3); lu, lv = c.length(P)
    for j in range(rows):
        for i in range(cols):
            u, v = (i + .5 + .5 * (j % 2)) / (cols + .5), (j + .5) / rows; q = [(u + C(a) * r / (cols + .5) * 1.12, v + S(a) * r / rows * 1.12) for a in np.linspace(0, T, 7)[:-1]]; up = unit(np.cross(np.subtract(P(1, .5), P(0, .5)), np.subtract(P(.5, 1), P(.5, 0)))); H = .3 * lu / cols
            if any(not (0 < a < 1 and 0 < e < 1) for a, e in q): continue
            I = [np.asarray(P(*w)) for w in q]; m = sum(I) / 6; b.emit([*I, *[m + (p - m) * .76 + up * H for p in I], *[m + (p - m) * .7 + up * H * .1 for p in I]], [(k_ + a, k_ + (a + 1) % 6, k_ + 6 + (a + 1) % 6, k_ + 6 + a) for k_ in (0, 6) for a in range(6)], "horn" if b.dice.random() < .3 else "sinew", soft=20); b.emit([m + (p - m) * .7 + up * H * .3 for p in I], [tuple(range(6))], "warm" if b.dice.random() < .38 else "ink")

def bearer():
    """The great one, 440 m: a beast of twenty rings with a hundred thorns, drawn out along the way it goes, and under it in thirty legs five pieces of a moon, each as large as a street of houses."""
    mid = along((-220, 34), (-170, 20), (-90, 11), (20, 13), (110, 12), (165, 2), (205, -12)); rx, rz = along((-220, 1.5), (-196, 6), (-150, 15), (-80, 22), (20, 25), (100, 23), (150, 18), (185, 13), (206, 6)), along((-220, 1.5), (-196, 5), (-150, 11), (-80, 15), (20, 17), (100, 16), (150, 13), (185, 9.5), (206, 4)); f = shape(rx, rz, z=mid, sharp=.86)
    inside(f, -216, 200, lit=.5, n=21, size=2); armour(f, -212, 152, 19, 1.7, (90, 50, 130, 14, 166), 2.6, spikes=(12, 50, 130, 168), hi=5.2, lap=1.42, nu=19); belly(f, -200, 186, 18, 1.5); scale(f, 134, 206, -30, 210, .3, 5.4, 2.0, "wine", (90, 58, 122, 30, 150), 3.4, 14, nu=21, nv=14, spikes=(30, 58, 90, 122, 150))
    def side():
        for i in range(10):
            y = 112 - i * 26.5; k = 1 if i % 2 else .92; p = f(y, -22); limb_([p * (.9, 1, 1), p + (22 * k, 7, 9), p + (31 * k, 2, -23), p + (19 * k, -3, -52), p + (3, -2, -66 * k)], 4.4)
        for i in range(8): y = 100 - i * 30; comb(lambda u, v, y=y: f(lerp(y - 9, y + 9, u), lerp(-34, -18, v)) * (.985, 1, 1), 4, 12)
        # Its head: jaws, feelers, and eyes.
        limb_([(9, 190, -10), (24, 206, -13), (20, 232, -19), (6, 250, -22)], 4.6); horn([(7, 198, -15), (13, 214, -21), (4, 230, -25)], 3.0, "horn", .7, 9); horn([(6, 200, -5), (22, 226, 9), (40, 236, 24), (62, 226, 42)], 1.5, "horn", .8, 14); eyes([(10.6, 197, -7.5, 2.5, (.7, .8, .3)), (7.2, 203, -8.5, 1.7, (.5, 1, .2)), (12.6, 190, -8, 1.6, (1, .5, .2)), (9.6, 199, -12.4, 1.4, (.7, .9, -.3)), (12.8, 192, -12.2, 1.2, (1, .6, -.3))])
        vent(17, -138, 4, 7.6); vent(11, -176, 15, 5.4); [scale(shape(6.8, 6.8, x=x, z=z), y0, y1, -60, 240, .2, 1.6, .8, "chitin2", (90, 20, 160), 1.0) for x, z, y0, y1 in ((17, 4, -122, -100), (11, 15, -164, -146))]
        [horn([(3, y, mid(y) + rz(y) - 1), (6, y - 9, mid(y) + rz(y) + 9 * k), (5, y - 26, mid(y) + rz(y) + 17 * k)], 3.0 * k, "horn", .5, 10) for y, k in ((120, 1), (66, 1.2), (12, 1.35), (-42, 1.2), (-96, 1))]
        horn([(4, -204, 27), (9, -226, 38), (5, -252, 56)], 2.6, "horn", .6, 10)
    twice_(side)
    for i, (rx_, ry_, rz_) in enumerate(((21, 27, 18), (24, 25, 20), (19, 28, 17), (23, 26, 21), (17, 22, 15))): moon((-1.5, 2, 0, -2, 1)[i], 98 - i * 54.0, -29 - (0, 2, -1, 2, -2)[i], rx_, ry_, rz_, 3 + i)
def mule():
    """What goes to and fro, 104 m: a high-backed beetle, its wing cases a little open over its light, a piece of a moon in six legs under it."""
    mid = along((-46, 6), (-20, 4), (10, 3.5), (32, 1), (48, -3)); rx, rz = along((-46, 2), (-34, 9), (-10, 14), (12, 13), (28, 9), (40, 6.4), (48, 2.8)), along((-46, 1.6), (-34, 6), (-10, 9.6), (12, 8.6), (28, 6), (40, 4.4), (48, 2)); f = shape(rx, rz, z=mid, sharp=.9)
    inside(f, -44, 46, lit=.6, n=9, size=.7); armour(f, -43, 10, 6, .62, (90, 46, 134), .8, a0=-20, a1=200, spikes=(-8, 188), hi=1.4); belly(f, -42, 40, 9, .55); scale(f, 6, 31, -24, 204, .1, 2.0, .7, "wine", (90, 60, 120, 28, 152), 1.3, 4.4, nu=21, nv=13, spikes=(28, 60, 120, 152)); scale(f, 27, 48, -30, 210, .1, 1.7, .6, "chitin", (90, 60, 120), 1.0, 3, nu=17, nv=10, spikes=(28, 90, 152))
    def side():
        # A wing case: one long bent shell, ribbed, open towards the back.
        g = lambda y, a: f(y, a) * (1.06, 1, 1.0) + (1.4 + (10 - y) * .06, 0, 1.4 + (10 - y) * .07); scale(g, -48, 11, 84, 6, .2, 1.4, .7, "chitin2", (72, 58, 44, 30, 16), .9, 5.0, nu=25, nv=10)
        for i, y in enumerate((20, 4, -13)): p = f(y, -20); limb_([p * (.9, 1, 1), p + (5.6, 3.4 - i, 3.4), p + (8.2, 1.6 - 1.4 * i, -8), p + (5.0, -.8 - i, -18.5), p + (.6, -1 - i, -24)], 1.7)
        limb_([(4.4, 43, -2.6), (9.6, 48, -3.6), (8, 57, -5.6), (2.0, 63, -6.6)], 1.7); horn([(2.8, 46, -5), (4.8, 51, -7), (1.6, 56, -8.2)], 1.1, "horn", .7, 9); horn([(2.6, 46, -1), (6, 56, 4), (11, 60, 9), (16, 56, 16)], .6, "horn", .8, 12); eyes([(4.3, 45.6, -1.6, 1.0, (.7, .8, .3)), (3.0, 47.6, -2.0, .7, (.5, 1, .2)), (5.4, 43, -1.7, .66, (1, .5, .2)), (4.0, 46.2, -3.6, .55, (.7, .9, -.3))])
        vent(7.4, -41, 3.4, 3.3); comb(lambda u, v: f(lerp(-20, 14, u), lerp(-36, -21, v)) * (.985, 1, 1), 4, 26); horn([(1.6, 14, 11.8), (3.0, 9, 16.4), (2.6, 0, 20.4)], 1.3, "horn", .5, 9)
    twice_(side); vent(0, -44, 6.8, 2.6); moon(-.4, -1, -15.5, 11.5, 17.5, 9.6, 5)
def hunter():
    """Those that keep strangers off, 42 m: thin in the waist, its first legs folded like a mantis', four blades for wings, a sting."""
    mid = along((-24, 3.8), (-14, .8), (-5, .2), (4, .8), (12, .4), (18, -1)); rx, rz = along((-24, .2), (-16, 1.6), (-10, 2.4), (-4, 1.2), (3, 2.1), (9, 1.7), (14, 1.5), (18, .7)), along((-24, .2), (-16, 1.4), (-10, 2.0), (-4, 1.0), (3, 1.9), (9, 1.4), (14, 1.1), (18, .5)); f = shape(rx, rz, z=mid, sharp=.9)
    inside(f, -23, 17, lit=.6, n=10, size=.3); armour(f, -22, -3, 7, .22, (90, 40, 140), .36, a0=-40, a1=220, spikes=(20, 90, 160), hi=.5, nu=13); scale(f, -4, 6, -30, 210, .05, .7, .26, "wine", (90, 55, 125), .6, 2.4, nu=17, nv=10, spikes=(24, 55, 125, 156)); scale(f, 4.4, 11.4, -30, 210, .05, .5, .2, "chitin", (90, 50, 130), .4, 1, spikes=(30, 150)); scale(f, 10, 18, -40, 220, .05, .6, .22, "chitin2", (90, 55, 125), .5, 1.4, nu=17, nv=10, spikes=(34, 90, 146))
    def side():
        limb_([(1.4, 5, -.4), (5.2, 9.6, 1.2), (6.4, 3.8, -.8), (4.6, 15.6, -2.0)], .82); horn([(4.8, 12, -1.6), (4.2, 19, -2.3), (1.6, 24.6, -2.6)], .62, "bone", .45, 12); [horn([(5.8 - .3 * i, 6 + 2.2 * i, -1.1 - .2 * i), (5.2 - .3 * i, 7 + 2.2 * i, -2.1 - .2 * i), (4.8 - .3 * i, 8.6 + 2.2 * i, -2.7 - .2 * i)], .2, "bone", .7, 5) for i in range(4)]
        for y, l, u, m in ((1.6, 15, 1.0, "chitin"), (-1.4, 11, .2, "wine")): horn([(1.5, y, 1.0), (1.5 + l * .42, y - 1.5, 1.6 + u), (1.5 + l * .74, y - 7, 2.6 + u * 1.6), (1.5 + l * .86, y - 15, 2.4 + u * 2)], 1.7, m, .12, 18); pipe([(1.5, y + 1.4, 1.1), (1.5 + l * .46, y + .1, 1.75 + u), (1.5 + l * .80, y - 6, 2.7 + u * 1.6), (1.5 + l * .87, y - 14.5, 2.45 + u * 2)], .14, "bone", 5); [patch(flat((2.6 + l * .10 * i, y - 1.2 - .5 * i, 1.36 + u * .2 * i), (2.6 + l * .10 * i + .9, y - 1.4 - .5 * i, 1.42 + u * .2 * i), (2.6 + l * .10 * i + .8, y - .7 - .5 * i, 1.42 + u * .2 * i), (2.6 + l * .10 * i, y - .5 - .5 * i, 1.36 + u * .2 * i)), "cyan", .12, .02, 0) for i in range(3) if not b.FAR]
        limb_([(1.3, -1, -.8), (4.0, -3, -1.0), (4.6, -8, -2.8), (2.4, -15, -3.8)], .55); horn([(.6, 17, -1.6), (1.2, 19, -2.1), (.3, 20.8, -2.4)], .32, "horn", .7, 7); horn([(.6, 17, -.4), (2.2, 20.4, 1.6), (5.2, 20, 3.6)], .16, "horn", .8, 9); eyes([(1.15, 16.2, -.2, .52, (.8, .7, .4)), (.72, 17.3, -.5, .30, (.5, 1, .3)), (1.42, 15.0, -.1, .30, (1, .4, .4))]); vent(1.7, -14.6, .6, 1.0, 2.4, 7)
    twice_(side); horn([(0, -21, 2.8), (0, -26.4, 5.2), (0, -31, 4.4), (0, -34, 1.0)], .8, "bone", .8, 14)
def drone():
    """One of the many, 17 m: a hard little back, six legs, and between them what it broke off."""
    mid = along((-7, .6), (0, .5), (6, -.2)); rx, rz = along((-7, .5), (-4, 1.7), (0, 2.1), (3.4, 1.5), (6, .6)), along((-7, .4), (-4, 1.2), (0, 1.5), (3.4, 1.1), (6, .4)); f = shape(rx, rz, z=mid, sharp=.9)
    inside(f, -6.6, 5.8, lit=.6, n=5, size=.16); armour(f, -6.6, .4, 4, .13, (90, 45, 135), .22, a0=-24, a1=204, spikes=(-6, 186), hi=.34, nu=11); belly(f, -6, 5, 5, .13); scale(f, -.2, 6, -30, 210, .03, .42, .15, "wine", (90, 55, 125), .3, 1, nu=13, nv=9, spikes=(30, 90, 150))
    def side(): [limb_([p * (.9, 1, 1), p + (1.9, .9 - .7 * i, .7), p + (2.5, .5 - 1.0 * i, -1.5), p + (.9, .2 - 1.1 * i, -3.2)], .32, thorns=False) for i, p in ((i, f(y, -16)) for i, y in enumerate((3.0, .2, -2.8)))]; horn([(.6, 5.4, -.4), (1.5, 7.2, -.7), (.5, 9.0, -1.0)], .30, "bone", .7, 7); horn([(.4, 5.6, .1), (1.6, 7.4, 1.0), (3.2, 7.3, 2.0)], .10, "horn", .8, 7); eyes([(.62, 5.3, .16, .26, (.7, .8, .4)), (.95, 4.4, .3, .18, (1, .5, .4))]); vent(.85, -6.4, .5, .55, 2.0, 6)
    twice_(side); moon(0, .2, -2.0, 1.25, 1.9, 1.0, 7)
def hive():
    """The spine their carriers feed at, 340 m high: rings of shell up a bent stalk, thorns, cells of the brood between them, and four beds of ribs. Berths as plan.js QUAY has them."""
    X = along((-170, 0), (-100, 1.6), (-30, -1.4), (40, 1.4), (110, -1.2), (170, 0)); R = along((-172, .6), (-140, 4.4), (-100, 5.6), (-60, 5.0), (0, 5.8), (60, 5.0), (110, 6.2), (140, 4.6), (158, 3.0), (172, .5)); f = lambda y, a: np.array([X(y) + C(D(a)) * R(y), y, S(D(a)) * R(y)])
    with at(0, 0, 0, tilt=90):
        inside(f, -168, 168, lit=.5, n=34, size=1)
        n = 34 if not b.FAR else 9
        for i in range(n): y = lerp(-160, 158, i / n); w = 318 / n; [scale(f, y, y + w * 1.45, a, a + 112, .1, 1.4, .6, CHITIN[(i + j) % 4], (a + 30, a + 82), 1.1, 1.8, nu=11, nv=5, spikes=(a + 30, a + 82) if (i + j) % 3 == 0 else ()) for j, a in enumerate((4 + 17 * i, 124 + 17 * i, 244 + 17 * i))]
        for i in range(10): y = -132 + i * 28; a = 90 + (i * 137) % 180 - 90; comb(lambda u, v: X(y) * np.array([1, 0, 0]) + (f(lerp(y - 6, y + 6, v), a + lerp(18, -18, u)) - (X(y), 0, 0)) * (1.22, 1, 1.22), 8, 5) if False else None
        for y, k in ((-158, -1), (150, 1)):
            for j in range(6): a = 60 * j + 20; o = np.array([C(D(a)), 0, S(D(a))]); horn([o * 4 + (0, y, 0), o * 17 + (0, y + k * 12, 0), o * 21 + (0, y + k * 34, 0)], 2.6, "horn", .7, 12)
    for z0, g in ((-96, -1), (-32, 1), (32, -1), (96, 1)):
        with at(0, 0, z0, 0 if g > 0 else 180):
            # (A bed: ribs that come out of the stalk under the ship and turn up at both its sides; a floor of shell between them.)
            for x, l in ((-44, .8), (-28, 1), (-12, 1.1), (4, 1.1), (20, 1), (36, .8)): limb_([(x * .10, 4, -31), (x * .55, 13, -37), (x, 32, -36), (x, 53 * l ** .2, -27), (x * .98, 59 * l ** .2, -9)], 3.0)
            bed = lambda y, a: np.array([y, 31 + C(D(a)) * 12, -30 + S(D(a)) * 5.0]); [scale(lambda y, a: bed(-y, a), -46 + 15.4 * i, -46 + 15.4 * (i + 1.4), 200, 340, .1, 1.0, .5, CHITIN[i % 4], (240, 300), .5, 1.5, nu=11, nv=4) for i in range(6)]
            floor = lambda u, v: np.array([lerp(-46, 46, u), lerp(20, 42, v), -32.4 - 1.7 * S(math.pi * v)]); n = 6 if not b.FAR else 2
            for i in range(n):
                Q = part_of(floor, (i + .06) / n, (i + .94) / n, 0, 1); patch(Q, "sinew", .3, .1, 0, 3, 5)
                if not b.FAR: [patch(part_of(Q, .06 + .15 * j, .16 + .15 * j, .05, .95), CHITIN[(i + j) % 4], .8, .25, 0, 2, 7) for j in range(6)]; patch(part_of(Q, .1, .9, .47, .53), "cyan", .9, .05, 0)
            [eyes([(x, 45, -31.6, 1.2, (0, -.3, 1)), (x, 18, -32, 1.2, (0, .3, 1))]) for x in (-36, -20, -4, 12, 28)]
ALL = {"great": (bearer, 440, 470, [(17, -138, 4, 6.0), (11, -176, 15, 4.2)], [(0, y, -18, 9, (1, .16, .05)) for y in (70, 16, -38, -92)]), "mule": (mule, 104, 114, [(7.4, -41, 3.4, 2.6), (0, -44, 6.8, 2.0)], [(0, -26, 10, 5, (1, .16, .05))]), "hunter": (hunter, 42, 58, [(1.7, -14.6, .6, .8)]), "drone": (drone, 17, 17, [(.85, -6.4, .5, .44)]), "hive": (hive, 344, 344, [], [(-X_ * 8, 0, z, 9, (1, .16, .05)) for X_, z in ((1, -64), (-1, 0), (1, 64))])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"thrum-{name}", make, metres, long, sys.argv[1], (1, .16, .05), engines, lights[0] if lights else (), (1, .16, .05), shines=(.62, .24, .14), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True, seams=.10)
