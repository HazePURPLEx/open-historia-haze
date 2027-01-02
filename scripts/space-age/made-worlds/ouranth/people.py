# Open Historia — made worlds: the Ouranth as in the pictures of their avenue: closed like a bud, or open like a flower (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# No face, no feet: petals of pearl grown one over the other, a smooth head like a drop, long arms, and a thin ring of gold that hangs in the air round them. They float a hand above the floor. Each about three metres high.
from clay import *
from grown import way, hue

WHITE, RINGS = lin("#faf8fa"), lin("#d8a444"); OWN = np.array([.062, .056, .072])   # (Their pearl gives a little light of its own.)


def petal(n, line, wide, out, cup=.35, full=None, nu=8, nv=26, thick=.014, gold=.009, mid=True):
    """One petal along a line, from stem to tip. out: which way its face looks (one for all, or one for each point of the line); cup: how far its edges bend towards that side."""
    q = np.asarray(line, float); m = len(q); d = unit(np.gradient(q, axis=0)); w = np.broadcast_to(np.asarray(out, float), q.shape); side = unit(np.cross(d, w)); w = unit(np.cross(side, d)); k = np.linspace(0, 1, m); full = full or (lambda v: np.sin(np.pi * np.clip(v, 0, 1) ** .72) ** .8 * (1 - .1 * v) + .03 * (1 - v)); i = np.arange(m)
    at = lambda u, v, o=0.: (lambda x, j, h: tuple(np.interp(j, i, q[:, c]) + np.interp(j, i, side[:, c]) * x * h + np.interp(j, i, w[:, c]) * (cup * h * x * x + o) for c in range(3)))(2 * np.asarray(u, float) - 1, np.asarray(v) * (m - 1), wide * full(np.asarray(v)))
    tint = lambda u, v: tuple(c * (.90 + .10 * np.cos((2 * u - 1) * 9) ** 2) for c in hue("#eee8ef", "#f6f3f6", "#fbfafa")(v))
    n.sheet(lambda u, v: at(u, v, thick / 2), nu, nv, tint, PEARL, False, .17, glow=OWN); n.sheet(lambda u, v: at(u, v, -thick / 2), nu, nv, tint, PEARL, True, .17, glow=OWN)
    v = np.linspace(0, .999, nv + 1)
    for u in (0., 1.): n.tube(np.stack(at(np.full(nv + 1, u), v), -1), gold, 5, RINGS, GOLD, .22)
    if mid: n.tube(np.stack(at(np.full(nv + 1, .5), v, thick / 2), -1)[1:-2], gold * .55, 4, RINGS, GOLD, .22)


def ring(n, at, r, tilt, turn, thick=.016, beads=3):
    a = np.linspace(0, TAU, 72, endpoint=False); p = np.stack([np.cos(a) * r, np.sin(a) * r, 0 * a], -1); c, s = np.cos(tilt), np.sin(tilt); p = p @ np.array([[1, 0, 0], [0, c, s], [0, -s, c]]); c, s = np.cos(turn), np.sin(turn); p = np.asarray(at) + p @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); n.tube(p, thick, 7, RINGS, GOLD, .18, shut=True); [n.ball(p[int(i * 72 / beads)], thick * 2.1, RINGS, GOLD, 7, .18) for i in range(beads)]


def head(n, z, k=1., back=.10):
    """A drop of pearl on a long neck, its tip drawn up and a little back (-y is where it looks)."""
    rows = np.array([(-.42, .105), (-.30, .078), (-.16, .060), (-.02, .058), (.06, .080), (.14, .122), (.23, .152), (.32, .160), (.42, .146), (.52, .112), (.61, .070), (.69, .033), (.76, .010), (.80, .002)]) * k; h = np.linspace(0, 1, 40); i = h * (len(rows) - 1); q = np.arange(len(rows))
    from scipy.interpolate import PchipInterpolator as P
    Z, R = P(q, rows[:, 0]), P(q, rows[:, 1]); lean = lambda z: back * np.clip((z + .1) / .8, 0, 1) ** 2.2 * k
    n.sheet(lambda u, v: (lambda j: (np.cos(u * TAU) * R(j), np.sin(u * TAU) * R(j) * 1.12 + lean(Z(j)), z + Z(j)))(v * (len(rows) - 1)), 32, 44, WHITE, PEARL, False, .12, glow=OWN, shut=True)


def arm(n, line, r0=.052, r1=.026, curl=.5, palm=(0, 0, -1), k=1.):
    """A slender arm and a hand of four long fingers and a thumb."""
    q = way(*line, many=34); v = np.linspace(0, 1, 34); n.tube(q, (mix(r0, r1, v) + .008 * np.sin(np.clip(v * 2, 0, 1) * np.pi)) * k, 12, WHITE, PEARL, .13, OWN); d = unit(q[-1] - q[-3]); s = unit(np.cross(d, palm)); down = unit(np.cross(s, d)) * (1 if np.dot(np.cross(s, d), palm) > 0 else -1); p = q[-1]; e = p + d * .095 * k
    n.sheet(lambda u, t: tuple(p[c] + d[c] * .105 * k * t + (s[c] * np.cos(u * TAU) * mix(.027, .050, np.sin(t * np.pi * .62)) + down[c] * np.sin(u * TAU) * mix(.024, .017, t)) * k for c in range(3)), 14, 9, WHITE, PEARL, True, .13, glow=OWN, shut=True)
    for f, (x, long, more) in enumerate(((-.038, .155, .10), (-.013, .180, .0), (.013, .172, .06), (.037, .140, .16))):
        a = e + s * x * k; t = np.linspace(0, 1, 14); bend = (curl + more) * t ** 1.3; step = (d[None] * np.cos(bend)[:, None] + down[None] * np.sin(bend)[:, None] + s[None] * x * 2.2) * long * k / 13; line_ = a + np.concatenate([[[0, 0, 0]], np.cumsum(step[:-1], 0)]); n.tube(line_, np.interp(t, (0, .45, .55, .96, 1), (.0135, .0115, .0125, .0055, .0012)) * k, 8, WHITE, PEARL, .13, OWN)
    t = np.linspace(0, 1, 12)[:, None]; th = p + d * .025 * k - s * .030 * k; n.tube(th + (-s * .5 + d * .75 + down * .45) * t * .115 * k, np.interp(t[:, 0], (0, .5, .95, 1), (.015, .0125, .006, .001)) * k, 8, WHITE, PEARL, .13, OWN)
    n.tube(q[26:28], .034 * k, 10, RINGS, GOLD, .2)


def wrapped(n, body, a, z0, z1, half_, off, twist=.0, rise=.024, flare=0., nu=12, nv=30, tone=1.):
    """A petal that lies round the body like a cloak: one edge under its neighbour, the other over the next. half_(v): half as wide as it is, as an angle."""
    def at(u, v, o=0.): x = 2 * np.asarray(u, float) - 1; z = mix(z0, z1, v) - .05 * x * x * (1 - v); b = a + twist * v + x * half_(v); r = body(np.clip(z, 0, 2.5)) + off + rise * (x + 1) + flare * np.asarray(v) ** 7 + o; return np.cos(b) * r, np.sin(b) * r, z
    tint = lambda u, v: tuple(c * tone * (.90 + .10 * np.cos((2 * u - 1) * 7) ** 2) for c in hue("#f6f3f6", "#f3eff4", "#fbfafa")(v)); n.sheet(at, nu, nv, tint, PEARL, True, .17, glow=OWN); n.sheet(lambda u, v: at(u, v, -.012), nu, nv, tint, PEARL, False, .17, glow=OWN); v = np.linspace(0, .999, nv + 1)
    for u in (0., 1.): n.tube(np.stack(np.broadcast_arrays(*at(np.full(nv + 1, u), v)), -1), .0085, 5, RINGS, GOLD, .22)
    n.tube(np.stack(np.broadcast_arrays(*at(np.full(nv + 1, .5), v, .002)), -1)[2:-3], .0045, 4, RINGS, GOLD, .22)


def bud(n, at, turn=0., k=1., over=.42, arms=False, hoop=(.62, .30, .5), seed=0):
    """Closed: petals laid round the body like a cloak, each over the edge of the next, down to points."""
    g = np.random.default_rng(seed); n.push((*at, over), turn, k); many = 7; from scipy.interpolate import PchipInterpolator as P
    body = P([0, .25, .6, 1.0, 1.45, 1.8, 2.05, 2.25, 2.42, 2.6], [.012, .10, .21, .295, .335, .305, .235, .145, .078, .06]); n.sheet(lambda u, v: (np.cos(u * TAU) * body(v * 2.5), np.sin(u * TAU) * body(v * 2.5), v * 2.5), 28, 30, WHITE * .8, PEARL, False, .2, shut=True)
    for i in range(many): wrapped(n, body, i * TAU / many + .3, 2.36, g.uniform(-.02, .50), lambda v: .86 * np.clip(1 - v ** 3.2, 0, 1) ** .8 + .01, .014, -.55, flare=.035)
    for i in range(5): wrapped(n, body, i * TAU / 5 + .9, 2.50, 1.66 + .10 * (i % 2), lambda v: .98 * np.clip(1 - v ** 2.4, 0, 1) ** .75 + .01, .085 - .0 * i, .25, flare=.03, nv=20)   # (a collar)
    head(n, 2.86)
    if arms: arm(n, ((.20, -.10, 2.12), (.35, -.22, 1.92), (.465, -.34, 1.64), (.34, -.53, 1.44), (.04, -.575, 1.385), (-.12, -.57, 1.36)), curl=.35, palm=(0, 1, -.2)); arm(n, ((-.20, -.10, 2.12), (-.35, -.22, 1.92), (-.48, -.36, 1.68), (-.34, -.63, 1.545), (-.05, -.69, 1.53), (.12, -.685, 1.52)), curl=.35, palm=(0, 1, -.2))
    r, tilt, t = hoop; ring(n, (0, 0, 1.42), r + .22, tilt, t); n.pop()


def flower(n, at, turn=0., k=1., over=.55):
    """Open: three rounds of petals spread wide, one arm held out over what it tells of, the other before the breast. It looks to -y."""
    n.push((*at, over), turn, k); from scipy.interpolate import PchipInterpolator as P; body = P([0, .4, .9, 1.35, 1.75, 2.05, 2.3, 2.45], [.01, .09, .17, .20, .245, .215, .13, .085]); n.sheet(lambda u, v: (np.cos(u * TAU) * body(v * 2.45), np.sin(u * TAU) * body(v * 2.45) * .85, v * 2.45), 36, 40, WHITE, PEARL, False, .16, glow=OWN, shut=True)
    def spread(many, first, low, high, far, z0, tip, wide, cup, sag, r0=.15, front=True):
        for i in range(many):
            a = first + i * TAU / many
            if not front and np.sin(a) < -.55: continue   # (Open to the front: there are its arms, and the light in its breast.)
            o = np.array([np.cos(a), np.sin(a), 0]); f = far * (1 + .13 * np.sin(i * 2.4)); t = np.linspace(0, 1, 26); r = r0 + f * (t ** low); z = z0 + (tip - z0) * t ** high + sag * np.sin(t * np.pi); line = o * r[:, None] + np.array([0, 0, 1.]) * z[:, None]; d = unit(np.gradient(line, axis=0)); petal(n, line, wide * (1 + .1 * np.cos(i * 1.7)), unit(np.cross(np.cross(d, [0, 0, 1.]), d) + .02), cup, None, 10, 26)
    spread(10, .2, 1.7, .80, .66, 1.45, -.16, .31, -.22, .04, .13)     # long ones that hang
    spread(8, .0, .78, 1.9, 1.45, 1.55, .78, .50, .24, .52, .20, False)     # wide ones, over and down
    spread(7, .45, .70, 1.25, 1.18, 1.92, 2.50, .49, .26, .34, .18, False)     # those that stand up behind the shoulders
    spread(6, .0, .62, .95, .58, 2.02, 3.02, .29, .24, .02, .14)     # and the inmost, upright
    for s in (-1, 1): petal(n, way((s * .05, -.19, 2.28), (s * .17, -.27, 1.85), (s * .10, -.25, 1.25), (s * .04, -.24, .70), many=24), .15, (0, -1, .1), -.35, None, 8, 24)
    n.sheet(lambda u, v: (.062 * np.cos(u * TAU) * np.sin(v * np.pi), -.285 - .022 * np.sin(u * TAU).clip(-1, 1) * 0 - .045 * np.sin(v * np.pi) * (.5 - .5 * np.sin(u * TAU)), 1.88 - .15 * np.cos(v * np.pi)), 20, 14, lin("#b79bff"), GLOW, False, .1, glow=np.array([.75, .42, 1.25]), shut=True)
    head(n, 2.84, 1.05)
    arm(n, ((-.24, -.12, 2.15), (-.44, -.40, 1.98), (-.66, -.86, 1.90), (-.80, -1.34, 1.93)), curl=.45, palm=(0, 0, -1), k=1.15); arm(n, ((.24, -.12, 2.15), (.46, -.34, 1.84), (.40, -.66, 1.62), (.14, -.80, 1.62)), curl=.55, palm=(0, .3, -1), k=1.15)
    ring(n, (0, .05, 3.10), .98, .26, .6, .016); ring(n, (0, 0, 1.35), 2.08, .14, .2, .018, 4); n.pop()
