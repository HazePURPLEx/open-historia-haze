# Open Historia — made worlds: the Ouranth as in the pictures of their avenue: folded like a bud, or open like a flower (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# No face, no feet: petals of pearl grown one over the other, each with a seam of gold, a smooth head like a drop, slim long arms, and a thin ring of gold that hangs in the air round them. They look to -y, and 0 is where their lowest petals end.
# What a point is, for the shader (src/Game/Space/made/street/drifters.js), stands in the place of its colour once the light is laid: how far across its petal, how far along, and a number: under .2 skin, .2 to .4 the opal in the breast, over .5 a petal, and which.
from clay import *
from grown import way, hue
from scipy.interpolate import PchipInterpolator as Soft

WHITE, RINGS = lin("#f6f2f4"), lin("#d8a444"); MARKS = []


def mark(n, tone):
    """Says what the last shape is."""
    MARKS.append((len(n.parts) - 1, tone))


def petal(n, line, wide, out, tone, cup=.3, ruffle=.10, phase=0., nu=10, nv=30, gold=.0085, most=1.12, mid=True):
    """One petal along a line from stem to tip. out: which way its face looks at its stem; cup: how far its edges bend to that side; ruffle: how far its edges swing up and down."""
    q = np.asarray(line, float); m = len(q); d = unit(np.gradient(q, axis=0)); i = np.arange(m); w = np.zeros_like(q); w[0] = unit(np.asarray(out, float) - d[0] * np.dot(out, d[0]))
    for k in range(1, m): w[k] = unit(w[k - 1] - d[k] * np.dot(w[k - 1], d[k]))   # (Its face is carried along the line, so that it never turns over by itself.)
    side = unit(np.cross(d, w))
    full = lambda v: np.sin(np.pi * np.clip(v, 0, 1) ** most) ** .82 * (1 - .12 * v) + .05 * (1 - v) ** 2 + .001; of = lambda a, j, c: np.interp(j, i, a[:, c])
    def at(u, v, o=0.):
        x = 2 * np.asarray(u, float) - 1; v = np.asarray(v, float); j = v * (m - 1); h = wide * full(v); x_ = x * h; z = cup * h * np.abs(x) ** 1.8 + ruffle * h * x * np.sin(v * 7.5 + phase) * smooth(.1, .5, v) + .05 * h * np.cos(x * np.pi) + o; return tuple(of(q, j, c) + of(side, j, c) * x_ + of(w, j, c) * z for c in range(3))
    for o in (1, -1): n.sheet(lambda u, v: at(u, v, .003 * o), nu, nv, lambda u, v: hue("#ece6ec", "#f6f2f5", "#fdfbfb")(v), PEARL, o < 0, .17, sway=lambda u, v: v ** 2); mark(n, tone)
    v = np.linspace(0, .999, nv + 1)
    for u in (0., 1.): n.tube(np.stack(at(np.full(nv + 1, u), v), -1), gold * (1 - .55 * v), 5, RINGS, GOLD, .20, sway=v ** 2)   # (Its seam swings with it.)
    if mid: n.tube(np.stack(at(np.full(nv + 1, .5), v, .002), -1)[:int(nv * .8)], gold * .5 * (1 - v[:int(nv * .8)]), 4, RINGS, GOLD, .20, sway=v[:int(nv * .8)] ** 2)


def round_(n, turns, points, wide, face, tone, g, swing=.25, loose=.06, apart=0., lift=0., **how):
    """Petals in a ring: turns: where round the body each grows; points: its way out, [(from the middle, height), …]. face: 1 looks up and in, as an open flower does; -1 lies against the body, its face out. apart: how much further out every next one lies, and lift: how much higher it ends, so that neighbours don't cut through each other."""
    for k, a in enumerate(turns):
        a = a + g.normal(0, .03); k_ = 1 + g.normal(0, loose); p = np.array(points, float) * [1 + apart * (k % 3), 1]; rise = g.normal(0, loose, len(p)) * np.linspace(0, 1, len(p)) * .9; rows = []; own = swing * g.choice([-1, 1]) * g.uniform(.6, 1.2) if swing else 0.
        for i, (r, z) in enumerate(p): t = i / (len(p) - 1); b = a + own * t ** 1.6; rows.append((np.cos(b) * r * (1 + (k_ - 1) * t), np.sin(b) * r * (1 + (k_ - 1) * t), z + rise[i] + lift * (k % 3) * t))
        q = way(*rows, many=44); o = np.array([np.cos(a), np.sin(a), 0.]); out = o if face < 0 else np.array([0, 0, 1.]) - o * .8; petal(n, q, wide * g.uniform(.92, 1.08), out, (tone + k * .137) % .44 + .55, phase=g.uniform(0, TAU), **how)


def ring(n, at, r, tilt, turn, thick=.014, beads=3):
    a = np.linspace(0, TAU, 96, endpoint=False); p = np.stack([np.cos(a) * r, np.sin(a) * r * .92, 0 * a], -1); c, s = np.cos(tilt), np.sin(tilt); p = p @ np.array([[1, 0, 0], [0, c, s], [0, -s, c]]); c, s = np.cos(turn), np.sin(turn); p = np.asarray(at) + p @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); n.tube(p, thick, 8, RINGS, GOLD, .16, shut=True); [n.ball(p[int(i * 96 / beads)], thick * 2.2, RINGS, GOLD, 8, .16) for i in range(beads)]


def head(n, z, k=1., back=.16):
    """A drop of pearl on a long neck, its tip drawn up and bent back."""
    rows = np.array([(-.46, .120), (-.34, .082), (-.20, .060), (-.05, .056), (.05, .076), (.14, .118), (.24, .152), (.34, .160), (.44, .144), (.54, .108), (.63, .068), (.71, .036), (.78, .014), (.83, .002)]) * k; q = np.arange(len(rows)); Z, R = Soft(q, rows[:, 0]), Soft(q, rows[:, 1]); lean = lambda z: (back * np.clip((z + .1) / .9, 0, 1) ** 2.6 - .03 * np.sin(np.clip(z / .5, 0, 1) * np.pi)) * k
    n.sheet(lambda u, v: (lambda j: (np.cos(u * TAU) * R(j), np.sin(u * TAU) * R(j) * 1.14 + lean(Z(j)), z + Z(j)))(v * (len(rows) - 1)), 36, 56, WHITE, PEARL, False, .10, shut=True); mark(n, .08)
    for a in (.9, 2.24): h = np.linspace(.3, 4.2, 20); n.tube(np.stack([np.cos(-a) * (R(h) + .003), np.sin(-a) * (R(h) + .003) * 1.14 + lean(Z(h)), z + Z(h)], -1), .0055, 4, RINGS, GOLD, .2)   # (Two seams of gold up the neck.)


def arm(n, line, curl, palm, k=1., r0=.050, r1=.023, spread=1.):
    """A slim arm, two thin bands at the wrist, and a hand of four long fingers and a thumb, each with its joints."""
    q = way(*line, many=44); v = np.linspace(0, 1, 44); n.tube(q, (mix(r0, r1, v ** .8) + .010 * np.sin(np.clip((v - .45) * 2.4, 0, 1) * np.pi)) * k, 14, WHITE, PEARL, .11); mark(n, .05); d = unit(q[-1] - q[-4]); s = unit(np.cross(d, palm)); down = unit(np.cross(s, d)); down = down * (1 if np.dot(down, palm) > 0 else -1); p = q[-1]
    n.sheet(lambda u, t: tuple(p[c] + d[c] * .112 * k * t + (s[c] * np.cos(u * TAU) * (.0225 + .0215 * np.sin(np.clip(t, 0, 1) * np.pi * .60)) + down[c] * (np.sin(u * TAU) * (.0200 - .0075 * t) + .006 * np.sin(t * np.pi))) * k for c in range(3)), 18, 12, WHITE, PEARL, True, .11, shut=True); mark(n, .05); e = p + d * .104 * k
    for x, long, more in ((-.033, .165, .14), (-.011, .192, .0), (.0115, .184, .05), (.033, .150, .17)):
        t = np.linspace(0, 1, 22); bend = (curl + more) * (smooth(.0, .15, t) * .30 + smooth(.33, .5, t) * .45 + smooth(.64, .78, t) * .35); step = (d[None] * np.cos(bend)[:, None] + down[None] * np.sin(bend)[:, None] + s[None] * x * 3.2 * spread) * long * k / 21; l = e + s * x * k + np.concatenate([[[0, 0, 0]], np.cumsum(step[:-1], 0)]); r = (.0108 - .0052 * t + .0016 * np.exp(-((t - .42) / .05) ** 2) + .0012 * np.exp(-((t - .71) / .045) ** 2)) * np.where(t > .95, .55, 1.); n.tube(l, r * k, 9, WHITE, PEARL, .11); mark(n, .05)
    t = np.linspace(0, 1, 16)[:, None]; th = p + d * .030 * k - s * .024 * k; n.tube(th + (-s * (.62 - .25 * t) + d * (.55 + .25 * t) + down * .35) * t * .125 * k, (.0125 - .0068 * t[:, 0]) * k, 9, WHITE, PEARL, .11); mark(n, .05)
    for i in (37, 40): n.tube(q[i:i + 2], (.0300 - .001 * (i - 37)) * k, 12, RINGS, GOLD, .18)


def trunk(n, rows, flat=.86): q = np.array(rows, float); R = Soft(q[:, 0], q[:, 1]); a, b = q[0, 0], q[-1, 0]; n.sheet(lambda u, v: (np.cos(u * TAU) * R(mix(a, b, v)), np.sin(u * TAU) * R(mix(a, b, v)) * flat, mix(a, b, v)), 30, 44, WHITE * .92, PEARL, False, .15, shut=True); mark(n, .12); return R


def bodice(n, top, low, x0, x1, tone, wide=.13, y=-.20):
    """Two petals that close over the breast, one over the other."""
    for s in (-1, 1): petal(n, way((s * .05, y + .11, top), (s * x0, y - .01, mix(top, low, .25)), (s * x0 * 1.05, y - .045, mix(top, low, .52)), (s * x1, y - .035, mix(top, low, .80)), (-s * .03, y - .010 - .012 * s, low), many=40), wide, (s * .45, -1, .1), tone + .07 * s, -.30, .04, nu=10)


def folded(n, many, first, top, low, wide, off, tone, g, tilt=.030, swing=.16, sweep=TAU):
    """A round of petals that lie on the body like the scales of a bud: every round has a depth of its own (off), and in a round each petal lies over the next with one edge and under the last with the other, so that none cuts through another."""
    for k in range(many):
        a, z0, z1, ph = first + sweep * k / many, top + g.normal(0, .02), low + g.normal(0, .07), g.uniform(0, TAU); full = lambda v: np.sin(np.pi * np.clip(v, 0, 1) ** .95) ** .80 * (1 - .10 * v) * (1 - v ** 5) + .22 * (1 - v) ** 3 + .001
        def at(u, v, o=0.):
            x = 2 * np.asarray(u, float) - 1; v = np.asarray(v, float); z = mix(z0, z1, v); deep = BODY(z) + off * (.35 + .65 * smooth(2.62, 2.05, z)); h = np.minimum(wide * full(v) / deep, 1.45); b = a + swing * v ** 1.5 + x * h; q = deep + tilt * x + o + .008 * np.sin(v * 9 + ph) * smooth(.3, .6, v) * (1 - x * x); return np.cos(b) * q, np.sin(b) * q * .90, z + .03 * np.cos(x * np.pi / 2) * (1 - v)
        t = (tone + k * .137) % .44 + .55; v = np.linspace(0, .999, 41)
        for o in (1, -1): n.sheet(lambda u, v: at(u, v, .003 * o), 16, 40, lambda u, v: hue("#ece6ec", "#f6f2f5", "#fdfbfb")(v), PEARL, o > 0, .17, sway=lambda u, v: v ** 2 * .6); mark(n, t)
        for u in (0., 1.): n.tube(np.stack(at(np.full(41, u), v), -1), .0095 * (1 - .5 * v), 5, RINGS, GOLD, .20, sway=v ** 2 * .6)
        n.tube(np.stack(at(np.full(41, .5), v, .002), -1)[:32], .0045 * (1 - v[:32]), 4, RINGS, GOLD, .20, sway=v[:32] ** 2 * .6)


_BODY = Soft([-.60, -.2, .05, .4, .8, 1.25, 1.7, 2.0, 2.3, 2.45, 2.62], [.018, .035, .07, .18, .31, .385, .375, .32, .20, .11, .075])
BODY = lambda z: _BODY(np.clip(z, -.6, 2.62))


def bud(seed=0):
    """Folded: a cloak of petals from the shoulders down to points, the arms crossed before it."""
    n = Net(seed); g = np.random.default_rng(seed + 3); z = np.linspace(.2, 2.6, 12); trunk(n, [(a, max(.01, BODY(a) * .82)) for a in z], .88)
    folded(n, 3, -1.57, 2.05, -.42, .36, .0, .86, g, .022, .10); folded(n, 4, -1.05, 2.25, -.06, .40, .065, .71, g, .026, .14); folded(n, 5, -1.30, 2.45, .34, .42, .135, .55, g, .030, .18)   # the inmost, what shows under the cloak, the cloak
    folded(n, 4, -.72, 2.60, 1.66, .33, .33, .78, g, .030, .05, 4.72 * 4 / 3 * .86)   # the collar, open before the breast
    head(n, 2.74, 1.10, .26)
    def before(r, *at): return [(np.cos(a) * (BODY(z) + r), np.sin(a) * (BODY(z) + r) * .90, z) for a, z in at]   # (Along the body, r away from it: over the cloak, under the collar.)
    arm(n, before(.235, (-.25, 2.12), (-.42, 1.84), (-.80, 1.55), (-1.35, 1.34), (-1.80, 1.20)), .22, (-.1, 1, -.1), 1.1, r0=.042); arm(n, before(.325, (np.pi + .25, 2.05), (np.pi + .42, 1.86), (np.pi + .80, 1.58), (np.pi + 1.32, 1.38), (np.pi + 1.78, 1.24)), .22, (.1, 1, -.1), 1.1, r0=.042); ring(n, (.0, -.02, 1.78), 1.02, .50, .55, .0165, 3); return n


def flower(seed=5):
    """Open: round after round of petals, one hand held out, the other before the breast, an opal between them."""
    n = Net(seed); g = np.random.default_rng(seed); trunk(n, ((.25, .01), (.7, .085), (1.15, .150), (1.5, .150), (1.85, .195), (2.12, .215), (2.32, .14), (2.46, .095))); up = np.linspace(.15, np.pi - .15, 5)
    round_(n, up, ((.10, 1.95), (.40, 2.20), (.80, 2.62), (1.16, 3.04), (1.46, 3.22), (1.78, 3.14)), .62, 1, .55, g, .07, .07, apart=.10, lift=-.14, cup=.26, ruffle=.16)   # the great ones behind the shoulders
    round_(n, np.linspace(.5, np.pi - .5, 4), ((.08, 2.12), (.26, 2.40), (.46, 2.80), (.58, 3.16), (.62, 3.46)), .31, 1, .62, g, .06, .06, apart=.16, cup=.24, ruffle=.10, nu=10)   # a crown of small ones
    round_(n, [-.30, np.pi + .30, .28, np.pi - .28, 1.1, 2.04], ((.12, 1.80), (.50, 1.98), (1.00, 2.24), (1.46, 2.22), (1.84, 1.92), (2.06, 1.48)), .58, 1, .70, g, .10, .05, lift=.17, cup=.22, ruffle=.18)   # wide, to both sides
    round_(n, [-.62, np.pi + .62, 0., np.pi, .8, 2.34, 1.57], ((.14, 1.62), (.48, 1.66), (.86, 1.50), (1.14, 1.10), (1.24, .62), (1.20, .12)), .50, 1, .58, g, .12, .05, apart=.05, lift=.14, cup=.20, ruffle=.18)   # these hang at their ends
    round_(n, [-.90, -2.24, -.1, np.pi + .1, .80, 2.34, 1.57], ((.17, 1.50), (.36, 1.26), (.50, .86), (.48, .36), (.34, -.16)), .33, -1, .74, g, .12, .04, apart=.09, cup=-.26, ruffle=.14)   # the long skirt
    round_(n, [-1.57], ((.11, 1.58), (.17, 1.24), (.20, .80), (.13, .20), (.02, -.44)), .21, -1, .64, g, .08, .03, cup=-.38, ruffle=.06)
    bodice(n, 2.42, 1.36, .195, .120, .80, .092); head(n, 2.74, 1.10, .10); n.sheet(lambda u, v: (.088 * np.cos(u * TAU) * np.sin(v * np.pi), -.185 - .060 * np.sin(v * np.pi) * (.5 - .5 * np.sin(u * TAU)), 1.90 - .185 * np.cos(v * np.pi) + .03 * np.sin(v * np.pi)), 24, 18, WHITE, PEARL, False, .08, shut=True); mark(n, .30)
    arm(n, ((-.25, -.05, 2.14), (-.44, -.34, 1.94), (-.62, -.76, 1.86), (-.76, -1.24, 1.93), (-.80, -1.42, 1.95)), .22, (.1, .1, -1), 1.22, spread=1.5); arm(n, ((.25, -.05, 2.14), (.47, -.28, 1.84), (.42, -.58, 1.64), (.20, -.74, 1.62), (.08, -.78, 1.60)), .5, (0, .5, -1), 1.22, spread=1.2)
    for s, line in ((1, ((.20, .02, 2.16), (.42, -.18, 1.92), (.50, -.44, 1.70), (.40, -.64, 1.62))), (-1, ((-.20, .02, 2.16), (-.42, -.28, 1.98), (-.56, -.58, 1.88), (-.66, -.92, 1.84)))): petal(n, way(*line, many=34), .15, (s * .35, .1, 1), .9 if s > 0 else .66, -.50, .04, nu=10, nv=30)   # (sleeves)
    ring(n, (0, .04, 2.98), .84, .38, .5, .0125, 4); ring(n, (0, 0, 1.44), 1.30, .22, .25, .0135, 4); return n
