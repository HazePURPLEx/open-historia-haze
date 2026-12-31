"""The Kessari's ships in space: a market that flies. Broad decks laid one on another over a bronze keel, openings like bent blades with light in them all round every storey, hoods of copper above that open like fans, eyes on thin poles that catch the wind of the sun, cloth over what is for sale, and at the sides great wheels of brass blades turning round a fire.
python kessari_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import hurn_fleet as h_; from hurn_fleet import *
b.RIM, b.HEART, b.HAZE = [1.0, .60, .22], [1.0, .86, .60], [.60, .26, .06]
b.MATS.update({"sand": ((.74, .615, .45), .62, .02, 0, .05), "sand2": ((.64, .52, .375), .66, .02, 0, .05), "marble": ((.86, .79, .67), .42, .02, 0, .03), "bronze": ((.53, .35, .205), .34, .55, 0, .12), "bronze2": ((.43, .285, .17), .38, .52, 0, .12), "patina": ((.42, .48, .36), .42, .40, 0, .08), "shine": ((.80, .48, .24), .27, .70, .02, .06), "verdigris": ((.33, .40, .32), .50, .3, 0, .12), "brass": ((.88, .63, .30), .28, .78, .02, .08), "gold": ((.95, .70, .33), .24, .82, .03, .06), "teak": ((.47, .30, .185), .62, 0, 0, .12), "teak2": ((.39, .245, .155), .64, 0, 0, .12), "tile": ((.075, .30, .33), .16, .12, .02, .05), "tile2": ((.05, .16, .27), .16, .12, .02, .05),
    "shell": ((.46, .285, .15), .36, .62, 0, .13), "shell2": ((.36, .225, .125), .40, .60, 0, .13), "iron": ((.88, .63, .30), .28, .78, .02, .08), "gun": ((.17, .115, .085), .42, .4, 0, .2), "gun2": ((.30, .20, .13), .40, .5, 0, .18), "ink": ((.040, .026, .018), .55, .15, 0, .1), "steel": ((.72, .52, .28), .3, .78, 0, .1), "copper": ((.58, .30, .16), .34, .75, 0, .12), "cloth": ((0, 0, 0), .85, 0, 0, 0), "linen": ((.80, .71, .55), .88, 0, 0, .06), "madder": ((.47, .13, .085), .85, 0, 0, .08), "indigo": ((.085, .11, .27), .85, 0, 0, .08), "ochre": ((.72, .45, .14), .85, 0, 0, .08),
    "cyan": ((1, .62, .22), .5, 0, .74, .14), "warm": ((1, .66, .34), .5, 0, .50, .25), "cool": ((1, .82, .54), .5, 0, .58, .2), "dimlit": ((.74, .46, .20), .5, 0, .42, 0), "lit": ((1, .66, .26), .4, 0, .88, .08)})
BRONZE = ("bronze", "bronze", "bronze2", "bronze", "verdigris")
class Plan:
    """The outline of a deck seen from above, shut, walked round against the clock: a boat blunt behind and pointed ahead (`boat`), or a round tower (`circle`). `at(t, g)`: the point a share t round it, g metres further out."""
    def __init__(self, points):
        p = np.asarray(points, float); q = np.roll(p, -1, 0); d = np.concatenate([[0], np.cumsum(np.linalg.norm(q - p, axis=1))]); self.long = d[-1]; self.s = d / d[-1]; self.p = np.vstack([p, p[:1]]); w = np.roll(p, -1, 0) - np.roll(p, 1, 0); n = np.stack([w[:, 1], -w[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]; self.n = np.vstack([n, n[:1]])
        self.y0, self.y1 = p[:, 1].min(), p[:, 1].max(); self.x = (p[:, 0].min() + p[:, 0].max()) / 2
    def at(self, t, g=0.0): t = t % 1.0 if t != 1 else 1; i = lambda a, k: np.interp(t, self.s, a[:, k]); return np.array([i(self.p, 0) + g * i(self.n, 0), i(self.p, 1) + g * i(self.n, 1)])
    def wide(self, y, g=0.0):
        """How far it reaches to the side at y."""
        q = self.p + self.n * g; m = q[:, 0] >= self.x - 1e-6; o = np.argsort(q[m][:, 1]); return float(np.interp(y, q[m][o][:, 1], q[m][o][:, 0])) - self.x
HULL = ((0, 0), (.015, .36), (.05, .62), (.13, .84), (.30, .985), (.45, 1), (.62, .92), (.78, .68), (.90, .36), (.97, .12), (1, 0))
def boat(y0, y1, w, x=0, form=HULL, n=60): f = PchipInterpolator([q[0] for q in form], [q[1] for q in form]); q = (1 - np.cos(np.linspace(0, math.pi, n))) / 2; return Plan([(x + w * float(f(t)), lerp(y0, y1, t)) for t in q[1:]] + [(x - w * float(f(t)), lerp(y0, y1, t)) for t in q[::-1][1:]])
def circle(r, x=0, y=0, n=64): return Plan([(x + r * C(a), y + r * S(a)) for a in np.linspace(0, T, n, endpoint=False)])
def storey(O, z, h, s=1.0, over=1.0, wall="sand", share=.55, rail=True, roof=("teak", "teak2", "teak"), bay=3.7, fine=0, slab=.8):
    """One storey on O from z to z + h: openings side by side with light in them, a pillar between two and two; over it a deck that stands out by `over`, brass along its edge and a rail. `s`: how large its parts are. `fine`: how many rows of small openings lie in it one over another, as in the great ones, with a tall pillar between every six."""
    W = lambda t, v, g=0.0: np.array([*O.at(t, g), lerp(z, z + h, v)]); top = z + h; n = max(8, int(round(O.long / (bay * s))))
    if b.FAR:
        m = 14
        for i in range(m): patch(lambda u, v, i=i: W((i + u) / m, v), "sand2", .05, tone=1); patch(lambda u, v, i=i: W((i + .04 + .92 * u) / m, lerp(.25, .68, v), .15 * s), "dimlit", .05, tone=1); patch(lambda u, v, i=i: np.array([*O.at((i + u) / m, over), top + lerp(-slab, 0, v) * s]), "bronze", .05, tone=1)
        planks(O, over, top, roof, s); return top
    if fine:
        m = max(8, int(round(O.long / (.80 * h / fine)))) // 6 * 6
        for i in range(m // 6): pane(lambda u, v, i=i: W((i + u) * 6 / m, v), wall, .02); P = lambda u, v, i=i: W((i * 6 + (u - .5) * .34) / m, v); patch(P, "sand2" if wall == "sand" else "sand", .34 * s, .10 * s, 0, 2, 2); patch(lambda u, v, i=i: W((i * 6 + (u - .5) * .46) / m, lerp(.88, .97, v)), "brass", .46 * s, 0, 0)
        for j in range(fine):
            for i in range(m // 6): pane(lambda u, v, i=i, j=j: W((i * 6 + .3 + u * 5.4) / m, (j + lerp(.86, .97, v)) / fine), "marble" if j % 2 == 0 else "brass", .16 * s)
            for i in range(m):
                pane(lambda u, v, i=i, j=j: W((i + (u - .5) * .30) / m, (j + lerp(.02, .86, v)) / fine), wall, .17 * s); q = [W((i + .5 + o * .33) / m, (j + .12 + .70 * v) / fine) for o, v in ((-1, 0), (.62, 0), (.95, .36), (.98, .70), (.72, 1), (.10, .72), (-.52, .38))]; w = unit(np.cross(q[1] - q[0], q[3] - q[0])); o = np.mean(q, 0); on = b.dice.random() < share; b.emit([o + (p_ - o) * 1.24 + w * .10 * s for p_ in q], [tuple(range(7))], "marble"); b.emit([p_ + w * .13 * s for p_ in q], [tuple(range(7))], ("warm" if b.dice.random() < .8 else "cool") if on else "ink")
    for i in range(n if not fine else 0):
        B = lambda u, v, i=i: W((i + u) / n, v); pane(B, wall, .02); pane(lambda u, v, i=i: W((i + lerp(.12, .88, u)) / n, lerp(.86, .99, v)), wall, .12 * s)
        # An opening, bent like a blade of their turbines: its frame, in it the dark or the light.
        A = lambda u, v, k_=1.0, g=0.0: (lambda l, r_: W((i + .5 + .33 * (lerp(l, r_, .5 + (u - .5) * k_))) / n, .10 + .74 * (v * k_ + (1 - k_) * .30), g))(-1 + 1.62 * v ** 1.6, .72 + .30 * S(math.pi * v * .9) - .12 * v ** 3); on = b.dice.random() < share
        ring = lambda k_, g: [A(0, v, k_, g) for v in (0, .30, .56, .80)] + [A(.5, 1, k_, g)] + [A(1, v, k_, g) for v in (.80, .56, .30, 0)]; o, q = ring(1.0, .20 * s), ring(.74, .06 * s); m = len(o); b.emit(o + q, [(j, j + 1, m + j + 1, m + j)[::-1] for j in range(m - 1)], "marble", soft=20); b.emit(ring(.76, .07 * s), [tuple(range(m))[::-1]], ("warm" if b.dice.random() < .8 else "cool") if on else "ink")
        
        P = lambda u, v, i=i: W((i + (u - .5) * .33) / n, v); patch(P, "sand2" if i % 2 else wall, .30 * s, .10 * s, 0, 2, 2); patch(lambda u, v, i=i: W((i + (u - .5) * .42) / n, lerp(.80, .88, v)), "brass" if i % 4 == 0 else "marble", .42 * s, 0, 0) if i % 2 == 0 else None
    k = max(8, n // 4)
    for i in range(k):
        t0, t1 = i / k, (i + 1) / k; E = lambda u, v: np.array([*O.at(lerp(t0, t1, u), over), top + lerp(-slab, 0, v) * s]); patch(E, BRONZE[i % 5], .10 * s, .06 * s, .02 * s, 4, 2); patch(lambda u, v: np.array([*O.at(lerp(t0, t1, u), lerp(over, 0, v)), top - slab * s]), "teak2", .02, .01, 0, 4, 2)
        for j in range(1): u = .5; patch(lambda a, v, u=u: np.array([*O.at(lerp(t0, t1, u + (a - .5) * .5), over + .12 * s), top + lerp(-slab * .72, -slab * .28, v) * s]), "brass", .06 * s, .03 * s, 0)
    m = 2 * k; line = lambda g, zz: [np.array([*O.at(i / m, g), zz]) for i in range(m + 1)]; pipe(line(over + .1 * s, top + .06 * s), .16 * s, "brass", 4); pipe(line(over + .1 * s, top - slab * s), .12 * s, "brass", 4)
    if rail:
        pipe(line(over - .2 * s, top + 1.15 * s), .09 * s, "brass", 4)
        for i in range(0, n, 2): x_, y_ = O.at(i / n, over - .2 * s); block(x_, y_, top + .58 * s, .11 * s, .11 * s, 1.15 * s, "brass", .01)
    planks(O, over, top, roof, s * (1.6 if fine else 1)); return top
def planks(O, g, z, mats, s=1.0):
    """The floor of a deck, laid across it."""
    n = 6 if b.FAR else max(6, int((O.y1 - O.y0) / (7 * s))); ys = np.linspace(O.y0 - g * .8, O.y1 + g * .8, n + 1)
    for i in range(n):
        F = lambda u, v, i=i: (lambda y: np.array([O.x + lerp(-1, 1, u) * O.wide(y, g) * .995, y, z]))(lerp(ys[i], ys[i + 1], v))
        if b.FAR: q = [F(*c_) for c_ in ((0, 0), (1, 0), (1, 1), (0, 1))]; b.emit(q, [(0, 1, 2, 3)], mats[0], tone=1); continue
        m = max(1, int(O.wide((ys[i] + ys[i + 1]) / 2, g) * 2 / (9 * s)))
        for j in range(m): patch(part_of(F, j / m, (j + 1) / m, 0, 1), mats[(i * 2 + j) % len(mats)], .05 * s, .02 * s, .03 * s, 2, 3)
def keel(O, z, d, s=1.0, sharp=.86, rows=5, step=9.0, ribs=True, holes=True):
    """Its body below: a deep bronze bowl in courses of plates, ribs of brass from the deck down, one row of round lights."""
    dd = lambda y: d * min(1, max(.02, O.wide(y) / max(1e-6, O.wide(lerp(O.y0, O.y1, .42))))) ** .62; f = shape(lambda y: max(.02, O.wide(y)), dd, 0, z, sharp); y0, y1 = O.y0 + .004 * (O.y1 - O.y0), O.y1 - .004 * (O.y1 - O.y0); n = max(5, int((y1 - y0) / (step * s))) if not b.FAR else 6; ys = [lerp(y0, y1, (1 - C(math.pi * t)) / 2 * .4 + t * .6) for t in np.linspace(0, 1, n + 1)]
    loft([[tuple(f(y, a) * (.985, 1, 1)) for a in np.linspace(-180, 0, 13)][::-1] for y in (ys if not b.FAR else ys[::1])], "bronze2" if b.FAR else "ink", soft=40)
    if b.FAR: return f
    A = np.linspace(0, -90, rows + 1)
    with twice():
        for i in range(n):
            for j in range(rows):
                Q = lambda u, v, i=i, j=j: f(lerp(ys[i], ys[i + 1], v), lerp(A[j], A[j + 1], u)); lu, lv = c.length(Q); first = len(b.made)
                if j == 1 and i % 3 == 1 and lu > 2 * s: bits(Q, 2.0 * s); continue
                patch(Q, BRONZE[int(b.dice.random() * 5)], (.16 + .10 * b.dice.random()) * s, .06 * s, .05 * s, 4, 4)
                if j == 0 and holes and lu > 2.4 * s: k = max(1, int(lv / (2.6 * s))); [port(part_of(Q, .5 - .55 * s / lu, .5 + .55 * s / lu, (q + .5) / k - .55 * s / lv, (q + .5) / k + .55 * s / lv), .30 * s) for q in range(k)]
        if ribs:
            for i in range(1, n, 2): pipe([f(ys[i], a) + unit((f(ys[i], a) - (0, ys[i], z)) * (1, 0, 1)) * .20 * s for a in np.linspace(2, -90, 10)], .22 * s, "brass", 5)
    pipe([f(y, -90) - (0, 0, .2 * s) for y in np.linspace(y0, y1, 2 * n)], .42 * s, "brass", 6); return f
def port(Q, up):
    """A round window in a ring of brass."""
    p = [np.asarray(Q(.5 + .5 * C(a), .5 + .5 * S(a)), float) for a in np.linspace(0, T, 9)[:-1]]; n = unit(np.cross(p[2] - p[0], p[4] - p[0])); m = np.mean(p, 0); o = [m + (q - m) * 1.45 + n * up * .5 for q in p]; i = [m + (q - m) * 1.0 + n * up for q in p]; b.emit(o + i, [(j, (j + 1) % 8, 8 + (j + 1) % 8, 8 + j) for j in range(8)], "brass", soft=30); b.emit(i, [tuple(range(8))], "warm" if b.dice.random() < .7 else "ink")
def hood(x, y, z, r, a0, a1, folds, mat, h=1.0, seed=0.0):
    """One hood: copper in folds between ribs of brass that all turn on one pin at each side, as a fan opens. From a0 (low behind) to a1 (upright, or leaning ahead)."""
    m = folds * 2; nu = 8 if b.FAR else 22; R = lambda j: r * (1.0 if j % 2 == 0 else .925); P = lambda u, j, g=0.0: (lambda a, q, k: np.array([x + k * C(q), y - k * S(q) * C(a), z + k * S(q) * S(a) * h]))(D(lerp(a0, a1, j / m)), math.pi * u, R(j) + g); first = len(b.made)
    V = [P(i / nu, j) for j in range(m + 1) for i in range(nu + 1)]; F = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(m) for i in range(nu)]; f = F[len(F) // 2 + nu // 2]; out = np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]]) @ (V[f[0]] - (x, y, z)) > 0; F = F if out else [q[::-1] for q in F]; b.emit(V, F, mat, soft=12)
    if b.FAR: return
    base, green = np.array(b.MATS[mat][0]), np.array(b.MATS["verdigris"][0])
    def tone(v): k = np.array([noise((q - (x, y, z)) * 4.4 / r + seed, 1.0) for q in v]); up = np.clip((v[:, 2] - z) / (r * h), 0, 1); g = np.clip(k * 1.9 - .72 - .5 * up, 0, .8)[:, None]; return (base * (.72 + .34 * up + .5 * (k - .5))[:, None]) * (1 - g) + green * g
    dyed(first, tone); b.emit([q - unit(q - (x, y, z)) * .012 * r for q in V], [q[::-1] for q in F], "bronze2", soft=12)
    for j in range(0, m + 1, 2): pipe([P(u, j, .008 * r) for u in np.linspace(0, 1, 15)], (.024 if j in (0, m) else .013) * r, "brass", 5)
    for g in (-1, 1):
        with at(x + g * r * .985, y, z, 90 * g): turned([(.11 * r, -.03 * r), (.11 * r, .02 * r), (.05 * r, .05 * r), (.0, .055 * r)] if g < 0 else [(.11 * r, -.03 * r), (.11 * r, .02 * r), (.05 * r, .05 * r), (.0, .055 * r)], "brass", sides=12)
def dome(x, y, z, r, mat="copper", h=1.0, gores=16, drum=.5, s=None, ribs=True):
    """What roofs a house: hoods of copper that open one out of the other like fans, the widest behind, and in the mouth of the last a window of bent blades with fire behind it. Under them a low round storey."""
    s = s or r / 7; mat = {"gold": "shine", "tile": "patina"}.get(mat, mat); O = circle(r * .94, x, y, 40); top = storey(O, z, drum * r, s, .10 * r, "marble", .95, False, ("brass",), max(1.6, r * .33 / s), fine=1, slab=.10 * r / s); n = max(4, gores // 3)
    hood(x, y - .10 * r, top, r, 4, 84, n, mat, h, 0); hood(x, y + .10 * r, top, r * .80, 40, 96, max(3, n - 2), mat, h, 3); hood(x, y + .26 * r, top, r * .62, 62, 106, 3, mat, h, 7)
    # (The window: blades from its hub to its rim, all bent one way.)
    q, a = r * .60, D(16); o = np.array([x, y + .27 * r, top]); W = lambda k, t: o + np.array([q * k * C(t), q * k * S(t) * S(a), q * k * S(t) * h * C(a)]); n = 5 if b.FAR else 13; ts = np.linspace(0, math.pi, n); b.emit([o, *[W(1, t) for t in ts]], [(0, i + 1, i)[::-1] if False else (0, i, i + 1)[::-1] for i in range(1, n)], "warm")
    if b.FAR: return top + r * h
    for i in range(1, 9): t = math.pi * i / 9; pipe([W(k, t + .55 * (1 - k) - .1) + (0, .012 * r, 0) for k in (.16, .4, .7, 1)], .012 * r, "bronze2", 4)
    pipe([W(1.02, t) + (0, .012 * r, 0) for t in np.linspace(0, math.pi, 15)], .030 * r, "brass", 5); pipe([W(.55, t) + (0, .012 * r, 0) for t in np.linspace(0, math.pi, 11)], .011 * r, "bronze2", 4); lamp(o[0], o[1] + .05 * r, o[2] + .06 * r, .07 * r, "lit", "brass", 1.0)
    return top + r * h
def tower(x, y, z, h, r, mat="gold", rounds=2):
    """What catches the wind of the sun: three poles wound round each other, baskets with lamps hung from them, and at the head an eye of bronze with a little turbine in it."""
    k = lambda t: r * (.62 - .30 * t); lean = -.10 * h; at_ = lambda t: np.array([x, y + lean * t * t, z + h * t])
    if b.FAR: pipe([at_(t) for t in (0, .5, 1)], r * .7, "bronze", 4)
    else:
        for g in range(3): pipe([at_(t) + k(t) * np.array([C(T * (g / 3 + 1.6 * t)), S(T * (g / 3 + 1.6 * t)), 0]) for t in np.linspace(0, 1, 26)], r * .26, ("bronze", "copper", "bronze2")[g], 6)
        for t in (.02, .30, .58, .84): q = at_(t); ring_ = at(q[0], q[1], q[2], tilt=90); ring_.__enter__(); hoop(k(t) * .9, k(t) + r * .42, -.16 * r, .16 * r, "brass", ch=.04 * r, sides=12); ring_.__exit__(None, None, None)
        for i in range(rounds + 1):
            t, a = (.80, .56, .36)[i % 3], 1.1 + 2.4 * i; q = at_(t); e = q + np.array([C(a), S(a), 0]) * r * 2.6 + (0, 0, .5 * r); pipe([q, (q + e) / 2 + (0, 0, .4 * r), e], .10 * r, "brass", 4); pipe([e, e - (0, 0, .7 * r)], .05 * r, "teak2", 4)
            with at(e[0], e[1], e[2] - 1.5 * r, tilt=90): turned([(.0, -.72 * r), (.40 * r, -.62 * r), (.66 * r, -.1 * r), (.60 * r, .22 * r)], "teak", sides=10); hoop(.56 * r, .70 * r, .16 * r, .30 * r, "brass", ch=.03 * r, sides=10); turned([(.52 * r, .2 * r), (.44 * r, .50 * r), (.0, .62 * r)], "lit", sides=8)
    # (The eye: long, pointed ahead and behind, open to both sides.)
    o = at_(1) + np.array([0, 0, 1.9 * r]); A = 2.3 * r; E = lambda t, m, g=0.0: o + np.array([g, C(t) * A * 1.75 * m, math.copysign(abs(S(t)) ** 1.5, S(t)) * A * .98 * m]); n = 8 if b.FAR else 28; ts = np.linspace(0, T, n, endpoint=False); w = .42 * r
    G = [[tuple(E(t, m, g)) for t in ts] for m, g in ((1, w * .5), (1.0, -w * .5), (.78, -w), (.78, w))]; V = [q for row in G for q in row]; b.emit(V, [(j * n + i, j * n + (i + 1) % n, ((j + 1) % 4) * n + (i + 1) % n, ((j + 1) % 4) * n + i)[::-1] for j in range(4) for i in range(n)], "shine", soft=40); d = .70 * r * 1.9 * .92
    if b.FAR: b.emit([tuple(E(t, .5, .05)) for t in ts], [tuple(range(n))], "dimlit"); b.emit([tuple(E(t, .5, -.05)) for t in ts], [tuple(range(n))[::-1]], "dimlit"); return
    for i in range(11):
        a = T * i / 11; B = lambda u, v: (lambda q, e: o + np.array([(v - .5) * w * 1.1, q * C(e), q * S(e)]))(lerp(.16, 1, u) * A * .80, a + .34 * v + .5 * u * u); V = [np.asarray(B(u, v)) for u in (0, .5, 1) for v in (0, 1)]; F = [(0, 2, 3, 1), (2, 4, 5, 3)]; b.emit(V, F, "copper", soft=60); b.emit(V, [q[::-1] for q in F], "brass", soft=60)
    with at(o[0], o[1], o[2], 90): turned([(.0, -.8 * w), (.20 * A, -.55 * w), (.24 * A, 0), (.20 * A, .55 * w), (.0, .8 * w)], "lit", sides=12)
def cloth(x0, x1, y0, y1, z, mats=("cloth", "cloth"), strips=6, sag=.09, poles=3.0, s=1.0):
    """Cloth in strips over a stall, higher in the middle, hanging between its poles, scallops along its edge."""
    w, l = x1 - x0, y1 - y0; Z = lambda u, v: z + .30 * w * (1 - abs(2 * u - 1)) ** .85 * .55 - sag * w * abs(S(math.pi * 2 * u)) * .5 - .05 * l * S(math.pi * v); n = 2 if b.FAR else strips; P = lambda u, v: np.array([lerp(x0, x1, u), lerp(y0, y1, v), Z(u, v)])
    for i in range(n):
        Q = part_of(P, 0, 1, i / n, (i + 1) / n); m = 2 if b.FAR else 9; us = np.linspace(0, 1, m); V = [Q(u, v) for v in (0, 1) for u in us]; F = [(j, j + 1, m + j + 1, m + j) for j in range(m - 1)]; mat = mats[i % len(mats)]; b.emit(V, F, mat, soft=80, tone=1); b.emit([q - (0, 0, .05 * s) for q in V], [f[::-1] for f in F], mat, soft=80, tone=.7)
        if not b.FAR:
            for u, o in ((0, -1), (1, 1)): a, e = Q(u, 0), Q(u, 1); d = np.array([.03 * o * s, 0, -.55 * s]); V = [a, e, e + d * .6, (a + e) / 2 + d, a + d * .6]; f = (0, 1, 2, 3, 4); b.emit(V, [f if o < 0 else f[::-1]], mat, tone=1); b.emit([q - (.02 * o, 0, 0) for q in V], [f[::-1] if o < 0 else f], mat, tone=.8)
    if b.FAR: return
    for u in (.02, .98):
        for v in (.02, .5, .98): q = P(u, v); block(q[0], q[1], q[2] - poles / 2, .14 * s, .14 * s, poles, "brass", .01)
def wares(x0, x1, y0, y1, z, s=1.0, much=.8):
    """What is for sale or for somebody: bales in ropes, chests with brass corners, tall jars."""
    y = y0
    while y < y1 - 1.2 * s:
        l = (1.6 + 1.6 * b.dice.random()) * s * (2.4 if b.FAR else 1); x = x0
        while x < x1 - .9 * s:
            w = (1.2 + 1.5 * b.dice.random()) * s * (2.4 if b.FAR else 1); h = (1.1 + 1.5 * b.dice.random()) * s; k = b.dice.random(); cx, cy = x + w / 2, y + l / 2
            if b.dice.random() < much:
                if b.FAR: block(cx, cy, z + h / 2, w * .9, l * .9, h, ("madder", "ochre", "teak")[int(k * 3)], 0)
                elif k < .55: m = ("cloth", "madder", "indigo", "ochre", "linen", "cloth")[int(b.dice.random() * 6)]; block(cx, cy, z + h / 2, w * .92, l * .92, h, m, min(w, l, h) * .42); [block(cx, cy + q * l, z + h / 2, w * .95, .10 * s, h * 1.03, "teak2", .01) for q in (-.24, .24)]
                elif k < .82: block(cx, cy, z + h / 2, w * .9, l * .9, h, "teak", .06 * s); [block(cx, cy, z + h * q, w * .93, l * .93, .09 * s, "brass", .01) for q in (.06, .62, .97)]
                else: r = min(w, l) * .42; at_ = at(cx, cy, z, tilt=90); at_.__enter__(); turned([(.45 * r, 0), (.95 * r, .55 * h), (.98 * r, .75 * h), (.5 * r, 1.15 * h), (.38 * r, 1.25 * h), (.5 * r, 1.36 * h), (.02, 1.4 * h)], ("copper", "tile", "brass")[int(b.dice.random() * 3)], sides=10); at_.__exit__(None, None, None)
            x += w
        y += l
def string(p, q, n, drop=.8, r=.13):
    """Lanterns on a line."""
    p, q = np.asarray(p, float), np.asarray(q, float); f = lambda t: p + (q - p) * t - np.array([0, 0, drop * 4 * t * (1 - t)])
    if b.FAR: return
    pipe([f(t) for t in np.linspace(0, 1, 12)], r * .22, "teak2", 4)
    r *= .74; K = ((.34, 1.16), (.80, .72), (1.0, .10), (.86, -.52), (.42, -.96)); k = 8
    for i in range(1, n):
        o = f(i / n) - (0, 0, r * 1.5); V = [o + (r * w * C(a), r * w * S(a), r * h) for w, h in K for a in np.linspace(0, T, k, endpoint=False)] + [o - (0, 0, r * 1.06)]; b.emit(V, [(j * k + e, (j + 1) * k + e, (j + 1) * k + (e + 1) % k, j * k + (e + 1) % k) for j in range(4) for e in range(k)] + [(4 * k + e, 5 * k, 4 * k + (e + 1) % k) for e in range(k)], "lit", soft=80); block(*(o + (0, 0, r * 1.28)), r * .8, r * .8, r * .34, "brass", r * .1)
def wheel(x, y, z, R, wide, blades=24, cover=True, turn=-90):
    """What carries it: a turbine that lies on its side like an eye, brass blades round a fire, a gold hub. It sits in a long bronze body pointed ahead and behind (`cover`), its open side outward."""
    w = wide / 2
    if cover:
        g = lambda q: max(.02, 1 - abs(q) ** 1.75); L = 1.75 * R; Y = lambda t: y - .12 * R + L * t; f = lambda t, a: np.array([x + C(D(a)) * w * 1.02 * g(t) ** .45 * (1 if C(D(a)) < 0 else 1), Y(t), z + math.copysign(abs(S(D(a))) ** .8, S(D(a))) * R * 1.20 * g(t)]); n = 5 if b.FAR else 16; ts = np.linspace(-.995, .995, n + 1)
        loft([[tuple(np.minimum(f(t, a), (x + w * .06, 1e9, 1e9)) if abs(t) < .62 else f(t, a) - (w * .03, 0, 0)) for a in np.linspace(360, 0, 8 if b.FAR else 16, endpoint=False)] for t in ts], "bronze" if b.FAR else "ink", soft=50)
        if not b.FAR:
            for i in range(n):
                for a0, a1 in ((-90, -30), (-30, 30), (30, 90), (90, 180), (180, 270)):
                    mid = abs(ts[i] + ts[i + 1]) / 2
                    if (a0, a1) != (-30, 30) or mid > .5: patch(lambda u, v, i=i: f(lerp(ts[i], ts[i + 1], v), lerp(a1, a0, u)), BRONZE[int(b.dice.random() * 5)], (.010 + .010 * b.dice.random()) * R, .004 * R, .004 * R, 4, 3)
            for a, t0, t1 in ((90, -.97, .97), (-90, -.97, .97), (30, -.97, -.55), (30, .55, .97), (-30, -.97, -.55), (-30, .55, .97)): pipe([f(t, a) + (f(t, a) - (x, Y(t), z)) * .02 for t in np.linspace(t0, t1, 20 if t1 - t0 > 1 else 6)], .022 * R, "brass", 5)
            for t in (-.9, .9): q = f(t, 0); block(q[0], q[1], q[2], .06 * R, .10 * R, .06 * R, "lit", .01 * R)
    with at(x, y, z, turn):
        s = 14 if b.FAR else 32; turned([(.86 * R, -w * .3), (1.04 * R, -w * .3), (1.06 * R, w * .9), (1.0 * R, w * 1.22), (.90 * R, w * 1.22), (.86 * R, w * .9)], "bronze2", sides=s, shut=True)
        if not b.FAR: hoop(.985 * R, 1.075 * R, w * 1.02, w * 1.12, "brass", ch=.006 * R, sides=s); hoop(.865 * R, .905 * R, w * 1.16, w * 1.28, "brass", ch=.006 * R, sides=s)
        turned([(.02, w * .1), (.88 * R, w * .1)][::-1], "ink" if not b.FAR else "dimlit", sides=s); turned([(.0, w * 1.45), (.06 * R, w * 1.42), (.12 * R, w * 1.2), (.15 * R, w * .9), (.18 * R, w * .8), (.18 * R, w * .1)][::-1], "gold", sides=8 if b.FAR else 20)
        if b.FAR: [patch(lambda u, v, a=a: (lambda q, t: (q * S(t), w * .8, q * C(t)))(R * lerp(.2, .84, u), a + .40 * v), "brass", .02) for a in np.linspace(0, T, 9)[:-1]]; return
        c.ring_of_light(.20 * R, .52 * R, w * .18, n=20); c.ring_of_light(.56 * R, .84 * R, w * .22, n=26)
        for i in range(blades):
            t = T * i / blades; B = lambda u, v, t=t: (lambda q, a: (q * S(a), w * (1.06 - .72 * v * (1 - .3 * u)), q * C(a)))(R * lerp(.17, .865, u), t + (.03 + .20 * v) * (1 - .30 * u) + .42 * u * u); V = [np.asarray(B(u, v), float) for u in np.linspace(0, 1, 5) for v in (0, 1)]; F = [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(4)]; b.emit(V, F, "brass" if i % 5 else "copper", soft=60); b.emit([q - (0, .012 * R, 0) for q in V], [q[::-1] for q in F], "bronze2", soft=60)
        for i in range(12): a = T * (i + .5) / 12; block(.95 * R * S(a), w * 1.25, .95 * R * C(a), .07 * R, .03 * R, .07 * R, "brass", .01 * R); block(.95 * R * S(a), w * 1.30, .95 * R * C(a), .035 * R, .02 * R, .035 * R, "lit", .004 * R)
def axle(x0, x1, y, z, r):
    """What a wheel hangs on: a beam with ribs."""
    with at(x0, y, z, -90): l = x1 - x0; turned([(r * 1.7, 0), (r * 1.3, l * .14), (r, l * .3), (r, l * .8), (r * 1.4, l)], "bronze2", sides=8 if b.FAR else 18); [hoop(r * .98, r * 1.2, l * q, l * q + .24 * r, "brass", ch=.03 * r, sides=18) for q in (.32, .5, .68)] if not b.FAR else 0
def stem(y, z, r, h, s=1.0):
    """Its stem: a tall blade of bronze drawn up ahead of it, gold along its edge, a lamp in a cage at its head."""
    P = [np.array([0, y - .55 * h, z - .42 * h]), np.array([0, y + .02 * h, z - .10 * h]), np.array([0, y + .30 * h, z + .34 * h]), np.array([0, y + .40 * h, z + .86 * h])]; q = CubicSpline([0, .35, .7, 1], P); w = lambda t: .30 * h * (1 - t) ** .8 + .035 * h; e = lambda t: q(t) - np.array([0, w(t) * .75, -w(t) * .55]); ts = np.linspace(0, 1, 4 if b.FAR else 9)
    loft([[tuple(q(t)), tuple(lerp(q(t), e(t), .4) + (r * (1 - .5 * t), 0, 0)), tuple(e(t) + (r * .7 * (1 - .5 * t), 0, 0)), tuple(e(t) - (r * .7 * (1 - .5 * t), 0, 0)), tuple(lerp(q(t), e(t), .4) - (r * (1 - .5 * t), 0, 0))] for t in ts], "bronze", soft=20)
    if b.FAR: return
    pipe([q(t) for t in np.linspace(0, 1, 16)], r * .22, "gold", 5); [pipe([q(t), lerp(q(t), e(t), .4) + (g * r * (1.06 - .5 * t), 0, 0), e(t) + (g * r * .76 * (1 - .5 * t), 0, 0)], r * .10, "brass", 4) for t in np.linspace(.15, .9, 7) for g in (-1, 1)]; o = q(1); lamp(o[0], o[1] - .02 * h, o[2] + .07 * h, .040 * h, "lit", "brass", 1.4)
def bazaar():
    """The great one, 440 m: a town on a hull. Four storeys, the great hoods of copper in the middle, five lesser ones, eight eyes on poles, at each side one wheel as high as a house of twenty-five floors and a lesser one ahead of it, and ahead the market under its cloth."""
    O1, O2, O3, O4 = boat(-214, 214, 46), boat(-196, 118, 35), boat(-172, 74, 26), boat(-120, 22, 20); keel(O1, 0, 36, 2.2, .84, 5, 9)
    z1 = storey(O1, 0, 11, 1.7, 2.6, fine=2); z2 = storey(O2, z1, 10, 1.5, 2.2, fine=2); z3 = storey(O3, z2, 10, 1.5, 2.0, "marble", fine=2); z4 = storey(O4, z3, 9, 1.4, 1.8, fine=2)
    dome(0, -56, z4, 27, "gold", 1.1, 24, .30, 2.2); dome(0, 36, z3, 17, "tile", 1.0, 18, .32, 1.6); dome(0, -146, z3, 19, "tile", 1.0, 18, .32, 1.7); dome(0, 92, z2, 13, "gold", 1.0, 16, .34, 1.5)
    with twice():
        for x, y, z, h, r in ((29, -150, z1, 62, 2.6), (28, 66, z1, 50, 2.3), (17, 10, z3, 44, 2.0), (17, -108, z3, 40, 2.0)): tower(x, y, z, h, r)
        dome(23.5, -40, z2, 6.4, "tile", 1.0, 12, .5, 1.2); dome(24.5, -92, z2, 6.4, "tile", 1.0, 12, .5, 1.2)
        for y, R in ((78, 23), (-62, 43)): wheel(O1.wide(y) + 11, y, -2 if R > 40 else -9, R, 13, 36); axle(O1.wide(y) - 5, O1.wide(y) + 10, y, -5, 4.4)
        # The market: rows of cloth, and what lies between them.
        for i, y in enumerate(range(128, 196, 17)):
            w = O1.wide(y + 8); x1 = w - 4
            for x0 in np.arange(3, x1 - 7, 12.5): cloth(x0, min(x1, x0 + 9.5), y, y + 12.5, z1 + 5.6, (("cloth",), ("madder", "madder", "ochre"), ("cloth",))[(i + int(x0)) % 3], 6, poles=5.4, s=1.6); wares(x0 + .6, min(x1, x0 + 9.5) - .4, y + 1, y + 12, z1 + .1, 1.5, .6)
        string((28, 66, z1 + 54), (17, 10, z3 + 47), 14, 5, .9); string((17, 10, z3 + 47), (17, -108, z3 + 43), 26, 9, .9); string((17, -108, z3 + 43), (29, -150, z1 + 66), 12, 5, .9); string((28, 66, z1 + 50), (2, 206, z1 + 20), 30, 9, .9)
        turbine(18, -206, -11, 8.5, 34, 2, 16, .9)
    turbine(0, -212, -13, 10, 40, 2, 18, 1.0); stem(206, 6, 4.6, 58)
def trader():
    """The merchant, 104 m: a deep bronze hull, a house of two storeys under hoods of copper behind, one great wheel at each side, and all of its foredeck goods under cloth."""
    O, H1, H2 = boat(-50, 48, 12.5), boat(-47, -4, 9.6), boat(-43, -13, 7.2); keel(O, 0, 10.5, .8, .84, 4, 9); z1 = storey(O, 0, 3.6, 1.0, .9); z2 = storey(H1, z1, 3.6, .9, .8, "marble"); z3 = storey(H2, z2, 3.4, .85, .7); dome(0, -28, z3, 8.2, "gold", 1.05, 17, .26, .8)
    with twice():
        tower(7.0, -9.5, z2, 13, .72); tower(5.4, -41, z2, 11, .66); wheel(16.8, -20, -.6, 11.4, 5.0); axle(10, 16, -20, -.6, 1.6); turbine(4.6, -48, -3.6, 2.5, 10, 2, 13, .8); wheel(14.2, 14, -2.0, 6.0, 3.0, 12, False); axle(9.6, 13.4, 14, -2.0, .9)
        string((7.0, -9.5, z2 + 14.6), (.6, 44, z1 + 7), 18, 2.4, .32); string((7.0, -9.5, z2 + 14.6), (5.4, -41, z2 + 12.4), 12, 2.6, .32)
        [wares(1.0, O.wide(y + 4) - 1.8, y, y + 8, z1 + .1, 1.0, .85) for y in (0, 9.5, 19)]
    for i, y in enumerate((1.0, 11.5, 22)): w = O.wide(y + 4) - .6; cloth(-w, w, y, y + 8.2, z1 + 5.4, ("cloth",), 7, .05, 5.2)
    stem(46, 2.4, 1.05, 14)
def tug():
    """A small one that pulls whatever hangs on its chain, 38 m with it: a round boat under one hood, between two wheels as high as itself."""
    O = boat(4, 18, 3.4, form=((0, 0), (.03, .5), (.12, .85), (.35, 1), (.6, .95), (.82, .66), (.95, .3), (1, 0))); keel(O, 0, 3.0, .34, .85, 3, 7); z = storey(O, 0, 1.9, .5, .36, bay=2.6); dome(0, 9.2, z, 3.3, "tile", 1.0, 14, .26, .4)
    with twice(): wheel(5.0, 10.2, .2, 4.1, 1.9); axle(3, 4.6, 10.2, .2, .55); turbine(1.5, 4.6, -.9, .85, 3.4, 1, 11, .7); string((1.6, 12, z + 1.6), (.2, 17.4, z + 1.8), 5, .3, .16)
    stem(17.2, .6, .34, 4.6); y = 3.6
    for i, (w, l, h, m) in enumerate(((4.6, 5.4, 4.2, "cloth"), (3.8, 4.6, 4.8, "ochre"), (4.4, 4.8, 3.4, "indigo"))):
        pipe([(0, y + .4, 0), (0, y - .9, -.3), (0, y - 1.8, 0)], .16, "brass", 5); y -= 1.6 + l / 2; q = (.3, -.3, .2)[i]; block(q, y, 0, w, l, h, m, .8); [block(q, y + e * l, 0, w * 1.03, .22, h * 1.03, "brass", .04) for e in (-.30, 0, .30)]; [block(q + e * w * .5, y, 0, .22, l * 1.02, h * .5, "teak2", .04) for e in (-1, 1)]; block(q, y, h * .52, .9, 1.2, .5, "brass", .1); y -= l / 2
def stall():
    """A shop on its own, 34 m: a round floor over one lying wheel, hoods of copper on eight poles, cloth all round. Whoever wants something comes alongside."""
    O = circle(10.4); n = 8 if b.FAR else 40
    with at(0, 0, 0, tilt=90): turned([(3.0, -4.4), (6.4, -3.6), (9.6, -1.6), (10.5, -.4), (10.5, 0)], "bronze", sides=n); hoop(10.3, 10.9, -.5, .35, "brass", ch=.08, sides=n); [hoop(r_ - .1, r_ + .3, y_ - .15, y_ + .15, "brass", ch=.04, sides=n) for r_, y_ in ((9.4, -1.7), (6.4, -3.6))] if not b.FAR else 0
    with at(0, 0, -4.4, 0, -90): wheel(0, 0, 0, 6.4, 2.0, 20, False, 0)
    planks(O, 0, .1, ("teak", "teak2"), .6); O2 = circle(4.0); z = storey(O2, 5.0, 1.2, .5, .7, "marble", .9, False, ("brass",), 2.4, slab=.5); [tuple(tower(4.1 * C(a), 4.1 * S(a), .1, 4.0, .30, rounds=0) or ()) for a in np.linspace(0, T, 9)[:-1]]; dome(0, 0, z, 5.2, "gold", 1.0, 15, .22, .5)
    for i in range(6):
        with at(0, 0, 0, 60 * i): cloth(-2.6, 2.6, 5.4, 10.6, 3.6, (("cloth",), ("madder", "madder", "ochre"), ("cloth",))[i % 3], 5, .06, 3.4, .7); wares(-2.2, 2.2, 7.4, 9.6, .15, .62, .9)
    for i in range(6): a, e = D(60 * i + 30), D(60 * i + 90); string((4 * C(a), 4 * S(a), 5.4), (10.2 * C(a), 10.2 * S(a), 3.2), 6, .6, .22)
def caravan():
    """Where folk travel, 74 m: two long storeys lit from end to end under three fans of copper, one wheel at each side."""
    F = ((0, 0), (.012, .46), (.05, .78), (.15, .96), (.35, 1), (.65, 1), (.84, .84), (.94, .5), (.985, .2), (1, 0)); O, H = boat(-36, 34, 7.6, form=F), boat(-33, 27, 6.2, form=F); keel(O, 0, 5.6, .6, .8, 3, 9); z1 = storey(O, 0, 3.4, .85, .8, share=.92); z2 = storey(H, z1, 3.2, .8, .7, "marble", .92)
    for y, r, m in ((-22, 5.6, "tile"), (-4, 7.0, "gold"), (13.5, 5.6, "tile")): dome(0, y, z2, r, m, 1.05, 15, .28, .7)
    with twice(): wheel(11.0, -4, .4, 7.4, 3.2, 26); axle(6.6, 10.4, -4, .4, 1.1); turbine(2.6, -35, -1.6, 1.6, 6.4, 2, 12, .7); tower(4.6, -12, z2, 7, .42, rounds=1); tower(4.6, 6, z2, 7, .42, rounds=1); string((4.6, 6, z2 + 8), (.4, 32, z1 + 2), 9, 1, .24); string((4.6, -12, z2 + 8), (4.6, 6, z2 + 8), 8, 1.4, .24)
    stem(32.6, 1.8, .7, 9)
def watch():
    """Those who keep order, 40 m: a keen narrow boat of blue enamel between two high wheels, two rams of gold ahead, a great lens under it."""
    K = ((0, 0), (.02, .4), (.10, .8), (.3, 1), (.5, .92), (.75, .5), (.92, .15), (1, 0)); O, H = boat(-17, 17, 3.2, form=K), boat(-14, 3, 2.5); global BRONZE; keep_, BRONZE = BRONZE, ("tile2", "tile2", "bronze", "tile2", "bronze2"); keel(O, 0, 3.0, .36, .8, 4, 7); BRONZE = keep_
    z = storey(O, 0, 1.7, .42, .3, share=.6); z2 = storey(H, z, 1.6, .4, .3, "marble", .7); dome(0, -5.4, z2, 3.2, "gold", 1.0, 15, .24, .34); lens(0, 15.0, -.9, 1.0)
    with twice(): wheel(5.6, -5, .2, 6.0, 2.2); axle(2.6, 5.0, -5, .2, .6); turbine(1.3, -16.4, -.6, .9, 4.0, 2, 11, .7); horn([(2.6, 3, .2), (4.8, 9, .3), (4.4, 16, .2), (2.4, 21.6, 0)], .62, "gold", .5, 14); horn([(2.2, 4, -1.6), (3.4, 9, -2.6), (2.6, 14.6, -2.8)], .42, "brass", .5, 12)
def quay():
    """The tower of galleries, 344 m high: storey upon round storey under the great hoods, and four floors out from it with cloth and lanterns, one for each ship. Berths as plan.js QUAY has them."""
    zs = np.linspace(-140, 118, 24 if not b.FAR else 8); R = along((-140, 6), (-112, 8.8), (-60, 9.6), (0, 9.0), (60, 9.6), (118, 8.4)); h = zs[1] - zs[0]
    for i, z in enumerate(zs): storey(circle(R(z)), z, h, 1.3, 1.2 if i % 3 == 0 else .3, ("sand", "marble", "sand2")[i % 3] if i % 6 else "marble", .5, i % 3 == 0, ("sand2",), fine=2, slab=.8)
    dome(0, 0, 118 + h, 17, "gold", 1.1, 20, .34, 1.8)
    for a in range(4): t = D(45 + 90 * a); tower(9.4 * C(t), 9.4 * S(t), 118 + h, 15, .9); dome(12.6 * C(t), 12.6 * S(t), -118, 3.2, "tile", 1.0, 12, .5, .8)
    with at(0, 0, -140, tilt=90): n = 10 if b.FAR else 36; turned([(.05, -34), (.9, -26), (1.6, -22), (3.4, -12), (5.4, -5), (6.0, 0)], "bronze", sides=n); [hoop(r_, r_ + .7, y_ - .5, y_ + .5, "brass", ch=.1, sides=n) for r_, y_ in ((5.2, -5), (3.2, -12), (1.4, -22))]
    for z0, g in ((-96, -1), (-32, 1), (32, -1), (96, 1)):
        with at(0, 0, z0, 0 if g > 0 else 180):
            low = -26; O = Plan([(30 * C(a), 34 + 17 * S(a)) for a in np.linspace(0, T, 60, endpoint=False)]); storey(O, low - 4.2, 4.2, 1.2, .8, "sand", .75, True, ("teak", "teak2", "teak"), fine=1)
            with at(0, 34, low - 4.2, tilt=90): n = 10 if b.FAR else 40; V = [[tuple(np.array([30 * k_ * C(a), -d_, -17 * k_ * S(a)])) for a in np.linspace(0, T, n, endpoint=False)] for k_, d_ in ((.2, 9), (.62, 6), (.92, 2), (1.0, 0))]; loft(V, "bronze", soft=40)
            armoured(-4.5, 4.5, 8, 20, low - 2.6, low, ("bronze", "bronze2"), 5, "tbrlf", .2)
            for x in (-1, 1): pipe([(x * 4, 8, low - 22), (x * 6, 18, low - 13), (x * 9, 30, low - 6)], 1.0, "brass", 7); tower(x * 26.5, 34, low, 6, .6, rounds=1); tower(x * 15, 47.5, low, 5, .5, rounds=1)
            for x in (-20, -10, 0, 10, 20): y0 = 19.4 + abs(x) * .16; cloth(x - 4, x + 4, y0, y0 + 6.4, low + 4.4, (("cloth",), ("madder", "madder", "ochre"), ("cloth",))[(x // 10) % 3], 5, .06, 4.2, 1.1); wares(x - 3.4, x + 3.4, y0 + .6, y0 + 5.6, low + .1, 1.0, .7)
            string((-26.5, 34, low + 7), (-15, 47.5, low + 6), 5, .8, .4); string((26.5, 34, low + 7), (15, 47.5, low + 6), 5, .8, .4); string((-15, 47.5, low + 6), (15, 47.5, low + 6), 10, 1.8, .4)
AM = (1, .56, .18)
ALL = {"great": (bazaar, 440, 440, [(18, -206, -11, 6.8), (0, -212, -13, 8)], [(s * (O + 19), y, -4, R * .55, AM) for s in (-1, 1) for y, R, O in ((78, 23, 40), (-62, 43, 46))] + [(0, 229, 60, 6, AM)]), "trader": (trader, 104, 104, [(4.6, -48, -3.6, 2)], [(s * 19.6, -20, -.6, 7, AM) for s in (-1, 1)] + [(0, 51.6, 15.4, 1.8, AM)]), "tug": (tug, 38, 38, [(1.5, 4.6, -.9, .7)], [(s * 6.2, 10.2, .2, 2.6, AM) for s in (-1, 1)]), "stall": (stall, 34, 34, [], [(0, 0, 3, 3.4, AM), (0, 0, -6.4, 3.8, AM)]),
    "caravan": (caravan, 74, 74, [(2.6, -35, -1.6, 1.3)], [(s * 12.8, -4, .4, 4.4, AM) for s in (-1, 1)]), "watch": (watch, 40, 40, [(1.3, -16.4, -.6, .75)], [(s * 7, -5, .2, 3.8, AM) for s in (-1, 1)] + [(0, 15.6, -.9, 1.3, AM)]), "quay": (quay, 344, 344, [], [(x, 44, z - 18, 3, AM) for x in (-15, 15) for z in (-32, 96)] + [(x, -44, z - 18, 3, AM) for x in (-15, 15) for z in (-96, 32)])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"kessari-{name}", make, metres, long, sys.argv[1], (1, .5, .14), engines, lights[0] if lights else (), (1, .52, .16), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True, seams=.12)
