"""The Liss' ships in space: long plates of white shell with gold on their edges, held off a dark core of machines that glows between them, as on their warship. Lenses for their light, a hoop that opens the way for the jump, turbines with rings of light.
python liss_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import sys; from hullwork import *
S, C, T = math.sin, math.cos, 2 * math.pi
b.MATS.update({"shell": ((.83, .84, .83), .34, .06, 0, .05), "shell2": ((.70, .73, .74), .36, .08, 0, .06), "cream": ((.80, .75, .66), .38, .05, 0, .05), "gold": ((.93, .74, .42), .30, .55, .05, .08), "gun": ((.17, .195, .22), .42, .45, 0, .22), "gun2": ((.29, .325, .355), .40, .45, 0, .2), "ink": ((.035, .045, .055), .5, .2, 0, .1), "sea": ((.05, .27, .32), .28, .35, .02, .12), "glass": ((.03, .12, .16), .07, .55, .02, .1),
    "cyan": ((.45, .92, 1), .4, 0, .85, .08), "pale": ((.55, .60, .62), .4, .2, 0, .1), "cool": ((.74, .88, .95), .5, 0, .50, .16), "warm": ((1, .84, .62), .5, 0, .62, .2), "copper": ((.45, .30, .20), .36, .7, 0, .15), "steel": ((.50, .54, .57), .3, .7, 0, .1)})
LINING = "gun2"  # what the plates are lined with: rose where the Liss build for themselves (below)
GUN, SHELL = ("gun", "gun", "gun2", "ink"), ("shell", "shell", "shell", "shell2")
def bits(P, size=2.0):
    """What stands open in its machines: a sunk field with boxes of two or three heights, a pipe, and now and then a small light. (The kit's own open works have ten times the corners.)"""
    lu, lv = c.length(P)
    if b.FAR or min(lu, lv) < .1: return
    if lu < lv: Q = P; P = lambda u, v: Q(1 - v, u); lu, lv = lv, lu
    patch(P, "ink", .02, .01, .02 * size); n = int(min(3, max(1, round(lu / size)))); e = np.linspace(.03, .97, n + 1); t = .11 * size
    for i in range(n):
        k = b.dice.random(); u0, u1 = e[i] + .012, e[i + 1] - .012; m = GUN[b.dice.integers(4)]
        if k < .30: q = .3 + .4 * b.dice.random(); patch(part_of(P, u0, u1, .06, q), m, t * (1 + b.dice.random()), .1 * t, 0); patch(part_of(P, u0, u1, q + .05, .94), "gun2", t * (.4 + b.dice.random()), .1 * t, 0)
        elif k < .55: [patch(part_of(P, lerp(u0, u1, j / 4), lerp(u0, u1, (j + .55) / 4), .1, .9), "gun2" if j % 2 else "steel", t * 1.3, .1 * t, 0) for j in range(4)]
        elif k < .80: patch(part_of(P, u0, u1, .08, .92), m, t * .8, .1 * t, 0); patch(part_of(P, lerp(u0, u1, .2), lerp(u0, u1, .8), .25, .7), "gun2", t * 1.9, .15 * t, 0)
        else: patch(part_of(P, u0, u1, .08, .92), "gun", t * .7, .1 * t, 0); pane(part_of(P, lerp(u0, u1, .15), lerp(u0, u1, .85), .42, .58), "cyan" if b.dice.random() < .7 else "warm", t * .8)
    o = unit(np.cross(np.subtract(P(1, .5), P(0, .5)), np.subtract(P(.5, 1), P(.5, 0)))) * t * 1.5; v = .15 + .7 * b.dice.random(); pipe([np.asarray(P(u, v)) + o for u in (0, .5, 1)], .05 * size, "copper" if b.dice.random() < .4 else "steel", 4)
lerp = lambda a, q, t: a + (q - a) * t
def along(*rows):
    """A number that changes along y: [(y, value)], smoothly from one to the next."""
    r = sorted(rows); f = PchipInterpolator([q[0] for q in r], [q[1] for q in r]); lo, hi = r[0][0], r[-1][0]; return lambda y: float(f(min(max(y, lo), hi)))
def round_(rx, rz, y, a, x=0, z=0, up=0.0):
    """A point of a round body `rx` wide and `rz` high at y, at the angle a (0 to starboard, a quarter turn above)."""
    return np.array([x + C(a) * (rx + up), y, z + S(a) * (rz + up)])
D = math.radians
def petal(y0, y1, mid, half, rx, rz, x=0, z=0, th=.5, rows=2, cols=8, edge=.22, holes=0, mats=SHELL, trim="gold", low=None, nu=3, nv=3, seam=.05, inlay=0):
    """A long plate of shell bent round a body: `mid(y)` where its middle lies (degrees), `half(y)` how far it goes to both sides, `rx(y)`, `rz(y)` how far out. Its upper side in plates, gold round its edge, a dark lining."""
    low = low or LINING; f = [q if callable(q) else (lambda y, q=q: q) for q in (mid, half, rx, rz)]
    def P(u, v): y = lerp(y0, y1, v); return round_(f[2](y), f[3](y), y, D(f[0](y) + (1 - 2 * u) * f[1](y)), x, z)
    line = [P(0, t) for t in np.linspace(0, 1, 2 * cols + 4 if not b.FAR else 6)] + [P(1, t) for t in np.linspace(1, 0, 2 * cols + 4 if not b.FAR else 6)]
    # (`inlay`: its middle is left open, and in it, a little lower, lies a strip of sea green between two threads of gold.)
    gapes = lambda v: inlay * S(math.pi * min(1, max(0, (v - .10) / .80))) ** .5; sides = [(lambda u, v: P(u * (.5 - gapes(v) / 2), v)), (lambda u, v: P(lerp(.5 + gapes(v) / 2, 1, u), v))] if inlay else [P]
    if b.FAR:
        n = max(2, cols // 3); [patch(part_of(P, 0, 1, i / n, (i + 1) / n), mats[0], .05, tone=1) for i in range(n)]; [patch(part_of(lambda u, v: P(1 - u, v), 0, 1, i / n, (i + 1) / n), low, .02, tone=1) for i in range(n)]
        if inlay: [patch(part_of(lambda u, v: P(.5 + (u - .5) * gapes(v), v), 0, 1, .1 + .8 * i / n, .1 + .8 * (i + 1) / n), "sea", .5, tone=1) for i in range(n)]
    else:
        for Q in sides: clad(Q, mats, max(1, rows // len(sides)), cols, th=th, ch=.08, gap=seam, steps=.05, base=None, nu=nu, nv=nv, deep=th * .4)
        c_ = max(3, cols // 2)
        for i in range(c_): patch(lambda u, v, i=i: P(1 - u, (i + v) / c_), low, .05, .02, 0, 4, 3, .02)
        # (`holes`: rows of small round-cornered windows in the shell, and here and there a hatch: what tells how large it is.)
        if holes:
            lu, lv = c.length(P); w = holes; n = int(lv / (w * 2.4)); on = True
            for u0 in (.13, .87) if holes < 2 else (.13,):
                for i in range(n):
                    v = (i + .5) / n; on = b.dice.random() < .62 if b.dice.random() < .3 else on
                    if on and .12 < v < .86 and c.length(part_of(P, 0, 1, v - .01, v + .01))[0] > w * 9: a, q = w * .5 / c.length(part_of(P, 0, 1, v - .01, v + .01))[0], w * .75 / lv; pane(part_of(P, u0 - a, u0 + a, v - q, v + q), "warm" if b.dice.random() < .7 else "cool", th + .06)
            for i in range(cols):
                v, u0 = .14 + .7 * b.dice.random(), (.24, .76)[i % 2]; lw = c.length(part_of(P, 0, 1, v - .01, v + .01))[0]
                if lw > w * 9: a, q = w * 1.2 / lw, w * (1 + 2 * b.dice.random()) / lv; patch(part_of(P, u0 - a, u0 + a, v - q, v + q), ("shell2", "gun2", "pale")[i % 3], th + .22, .06, .02)
        if inlay:
            for i in range(cols): patch(part_of(lambda u, v: P(.5 + (u - .5) * gapes(v), v), 0, 1, .1 + .8 * i / cols, .1 + .8 * (i + 1) / cols), "sea", th * .55, .03, .03, 3, 2) if i % 4 != 2 else bits(part_of(lambda u, v: P(.5 + (u - .5) * gapes(v), v), 0, 1, .1 + .8 * i / cols, .1 + .8 * (i + 1) / cols), th * 3)
            q = np.linspace(.10, .90, 2 * cols); up = lambda u, v: (lambda p: p + unit((p - (x, p[1], z)) * (1, 0, 1)) * th)(P(u, v)); pipe([up(.5 - gapes(t) / 2, t) for t in q] + [up(.5 + gapes(t) / 2, t) for t in q[::-1]], edge * .55, trim, 4)
    if trim: pipe(line + line[:1], max(edge, .5) if b.FAR else edge, trim, 4 if b.FAR else 5)
    return P
def core(y0, y1, rx, rz, x=0, z=0, sectors=10, rings=6, a0=0, a1=360, dense=.5, light=.16, mats=GUN, small=2.2):
    """The machines within: a dark body whose fields are plates, open works, slits of light."""
    rx, rz = (q if callable(q) else (lambda y, q=q: q) for q in (rx, rz)); ys = np.linspace(y0, y1, rings + 1); sectors = sectors if not b.FAR else 6
    loft([[tuple(round_(rx(y) * .97, rz(y) * .97, y, D(a), x, z)) for a in np.linspace(360, 0, 16, endpoint=False)] for y in (ys if not b.FAR else (y0, (y0 + y1) / 2, y1))], "ink" if not b.FAR else "gun", soft=40)
    if b.FAR: return
    for j in range(rings):
        for i in range(sectors):
            p, q = a0 + (a1 - a0) * i / sectors, a0 + (a1 - a0) * (i + 1) / sectors; F = lambda u, v, p=p, q=q, j=j: round_(rx(lerp(ys[j], ys[j + 1], v)), rz(lerp(ys[j], ys[j + 1], v)), lerp(ys[j], ys[j + 1], v), D(q + (p - q) * u), x, z); k = b.dice.random()
            if k < dense: bits(part_of(F, .04, .96, .04, .96), small)
            elif k < dense + light: patch(F, "ink", .1, .05, .1); m = b.dice.random() * .3; patch(part_of(F, .38, .62, .12 + m, .60 + m), "cyan", .16, .03, 0)
            else: clad(F, mats, 1 + int(b.dice.random() * 2), 2, th=.14, ch=.05, gap=.07, steps=.22, base=None)
def rows_of_windows(P, rows, w=1.0, h=.9, gap=.9, share=.74, dark="ink"):
    """Decks behind glass over a surface P(u, v), u along them."""
    lu, lv = c.length(P); n = max(1, int(lu / (w + gap)))
    if b.FAR: patch(P, "gun", .04); [pane(part_of(P, .03, .97, (r + .32) / rows, (r + .62) / rows), "dimlit", .08) for r in range(rows)]; return
    k = max(1, round(lu / (24 * w))); [patch(part_of(P, i / k, (i + 1) / k, 0, 1), dark, .05, .02, .04, 5, 4) for i in range(k)]; on = True
    for r in range(rows):
        v0 = (r + .5) / rows - h / lv / 2; [patch(part_of(P, i / k, (i + 1) / k, max(0, v0 - .5 * h / lv), max(.001, v0 - .24 * h / lv)), "gun2", .16 * h, .02 * h, 0, 5, 2) for i in range(k)]; tint = "warm" if (r % 3) else "cool"
        for i in range(n):
            on = b.dice.random() < share if b.dice.random() < .4 else on
            if on: u = (i + .5) / n; pane(part_of(P, u - w / lu / 2, u + w / lu / 2, v0, v0 + h / lv), tint if b.dice.random() < .85 else "cool", .09)
b.MATS.update({"amber": ((1, .84, .66), .4, 0, .60, .1), "blush": ((.80, .52, .46), .38, .04, .02, .08)}); b.MATS["dimlit"] = ((.62, .60, .52), .5, 0, .42, 0)
def turbine(x, y, z, r, long, bands=2, vanes=16, fine=1.0):
    """An engine: a drum with rings of light in it, a mouth of petals, blades and a white heart. Its mouth at y, its body ahead of that."""
    with at(x, y, z):
        s = 10 if b.FAR else int(26 * fine); turned([(.80 * r, .5 * r), (.86 * r, 0), (.98 * r, -.02 * r), (1.02 * r, .2 * r), (1.0 * r, long * .55), (.86 * r, long * .86), (.5 * r, long), (.02, long + .1 * r)], "gun2", sides=s)
        for i in range(bands): q = long * (.22 + .22 * i); turned([(1.01 * r, q), (1.03 * r, q + .02 * r), (1.03 * r, q + .16 * r), (1.01 * r, q + .18 * r)], "cyan", sides=s); [hoop(1.0 * r, 1.12 * r, q + g, q + g + .10 * r, "shell", ch=.03 * r, sides=s) for g in (-.13 * r, .21 * r)] if not b.FAR else 0
        turned([(.02, .62 * r), (.34 * r, .60 * r), (.36 * r, .7 * r), (.80 * r, .72 * r), (.84 * r, .1 * r)][::-1], "ink", sides=s)
        if b.FAR: turned([(.8 * r, .3 * r), (.02, .3 * r)], "cyan", sides=8); return
        c.ring_of_light(.46 * r, .80 * r, .66 * r, n=int(32 * fine)); c.ring_of_light(.0, .36 * r, .52 * r, True, int(20 * fine))
        for i in range(vanes): t = T * i / vanes; patch(lambda u, v, t=t: (lambda q, a: (q * S(a), .50 * r - .26 * r * v, q * C(a)))(r * (.38 + .44 * u), t + .24 * v), "steel", .02 * r, .01, 0, 3, 2, .02)
        for a0, a1 in b.pieces(9, 5): turned([(1.0 * r, .30 * r), (1.10 * r, .22 * r), (1.02 * r, -.34 * r), (.93 * r, -.42 * r), (.88 * r, -.02 * r), (.92 * r, .30 * r)], "shell", a0, a1, 27, True); turned([(1.03 * r, -.30 * r), (1.05 * r, -.33 * r), (.95 * r, -.47 * r), (.92 * r, -.42 * r)], "gold", a0, a1, 27, True)
        for i in range(8): a = D(45 * i + 10); bits(lambda u, v, a=a: (1.02 * r * S(a + .30 * (u - .5) * 2), lerp(long * .60, long * .84, v), 1.02 * r * C(a + .30 * (u - .5) * 2)), .3 * r)
def lens(x, y, z, r, much=1):
    """What they work with, and shoot with: a lens in a gold ring, dark behind it."""
    with at(x, y, z): s = 10 if b.FAR else 30; turned([(.02, .30 * r), (.4 * r, .24 * r), (.72 * r, .06 * r), (.80 * r, -.05 * r)][::-1], "cyan" if much > .5 else "glass", sides=s); turned([(.80 * r, -.4 * r), (1.0 * r, -.3 * r), (1.04 * r, .06 * r), (.94 * r, .22 * r), (.80 * r, .10 * r)], "gold", sides=s, shut=True); [block(S(a) * 1.05 * r, -.2 * r, C(a) * 1.05 * r, .22 * r, .8 * r, .22 * r, "gun2", .03 * r) for a in np.linspace(0, T, 7)[:-1]] if not b.FAR else 0
def jump_ring(y, R, deep, thick, x=0, z=0, n=12):
    """The hoop that opens the way for the jump: machines all round, shell over them in pieces, a line of light on its inner side."""
    with at(x, y, z):
        s = 20 if b.FAR else 72; turned([(R - thick, -deep * .42), (R + thick * .7, -deep * .36), (R + thick * .7, deep * .36), (R - thick, deep * .42)], "gun", sides=s, shut=True); turned([(R - thick * 1.06, -deep * .15), (R - thick * 1.06, deep * .15), (R - thick * .9, deep * .15), (R - thick * .9, -deep * .15)][::-1], "cyan", sides=s, shut=True)
        if b.FAR: turned([(R + thick, -deep * .3), (R + thick, deep * .3), (R + thick * .8, deep * .4), (R + thick * .8, -deep * .4)][::-1], "shell", sides=s, shut=True); return
        for i, (a0, a1) in enumerate(b.pieces(n, 5)):
            k = 1.0 if i % 3 else 1.35; turned([(R + thick * .75, -deep * .5 * k), (R + thick * 1.15, -deep * .42 * k), (R + thick * 1.45, 0), (R + thick * 1.15, deep * .42 * k), (R + thick * .75, deep * .5 * k)], "shell" if i % 3 else "shell2", a0, a1, 96, True)
            for e in (-1, 1): turned([(R + thick * .72, e * deep * .50 * k - .3), (R + thick * .84, e * deep * .50 * k - .3), (R + thick * .84, e * deep * .50 * k + .3), (R + thick * .72, e * deep * .50 * k + .3)], "gold", a0, a1, 96, True)
            m = D((a0 + a1) / 2)
            for e in (-1, 1): bits(lambda u, v, e=e: (lambda a, q: (q * S(a), e * deep * .43, q * C(a)))(D(lerp(a0, a1, u if e < 0 else 1 - u)), lerp(R - thick * .8, R + thick * .6, v)), thick * .8)
        for i in range(n * 3): a = D(360 * (i + .5) / (n * 3)); block(S(a) * (R - thick * 1.0), 0, C(a) * (R - thick * 1.0), .8, deep * .7, .8, "steel", .1)
def sheet(P, mid, nu, nv, look):
    """A sheet seen from one side only, away from `mid`, whichever way P runs."""
    p = lambda u, v: np.asarray(P(u, v), float); out = np.cross(p(.6, .5) - p(.4, .5), p(.5, .6) - p(.5, .4)) @ (p(.5, .5) - mid) > 0; skin(P if out else (lambda u, v: P(1 - u, v)), nu, nv, look, False)
ROSE, CORAL, CREAM, SEA = (.84, .58, .52), (.78, .43, .37), (.90, .86, .78), (.10, .40, .43)
def growth(p, v, size, a, e, n=5, edge=ROSE):
    """The colour of a shell that grew: bands of two tones, one for each year, a little uneven, its hem rose."""
    q = noise(p, 2.4 / size); k = .5 + .5 * S(T * n * v + 2.6 * q); return mixed(mixed(a, e, k * .75 + .5 * (q - .5)), edge, min(1, max(0, v - .80) * 5))
def capsule(x, y, z, r, long, kind=0):
    """What a freighter carries: two halves of a ribbed shell, closed round their cargo, a band of gold and light where they meet."""
    tones = ((CREAM, (.88, .68, .61)), ((.92, .74, .67), (.82, .54, .47)), ((.16, .46, .48), (.70, .85, .80)))[kind]; h = long / 2; ribs = 13 if r > 5 else 11; o = np.array([x, y, z])
    for g in (-1, 1):
        def P(u, v, g=g): t = v * math.pi / 2; k = r * S(t) ** .62 * (1 + .055 * (abs(C(math.pi * ribs * u)) - .5) * min(1, v * 3)); return o + (S(T * u) * k, g * (.045 * long + (h - .045 * long) * C(t) ** .85), C(T * u) * k)
        sheet(P, o, ribs * 4, 11, lambda u, v, p: (*mixed(growth(p, v, r, *tones, n=4), (.42, .30, .26), .45 * (1 - abs(C(math.pi * ribs * u))) ** 2.5), .30, .05, .02))
        if not b.FAR: at_ring(o, r, g * .040 * long); turned_at(o + (0, g * (h - .02 * r), 0), r, g)
    with at(x, y, z): turned([(.93 * r, -.04 * long), (.93 * r, .04 * long)], "amber", sides=30 if not b.FAR else 8)
def at_ring(o, r, y):
    with at(*o): hoop(.95 * r, 1.05 * r, y - .035 * r, y + .035 * r, "gold", ch=.008 * r, sides=34)
def turned_at(o, r, g):
    with at(*o, turn=0 if g > 0 else 180): turned([(.24 * r, -.10 * r), (.26 * r, .02 * r), (.15 * r, .08 * r)], "gold", sides=14); turned([(.15 * r, .07 * r), (.10 * r, .13 * r), (.01 * r, .15 * r)], "cyan", sides=12)
def skirt(y, R, long, n, wide=.10, x=0, z=0, light=.30):
    """A hem of shell in lobes, as at a jellyfish's bell: rose without, light on its inner side, ribs of gold."""
    o = np.array([x, y, z]); P = lambda u, v, g=0.0: (lambda q, k: o + (S(T * u) * k, -long * v * (1 - .26 * q ** 2.4 * v ** 2), C(T * u) * k))(abs(2 * ((u * n) % 1) - 1), R * (1 + wide * v ** 1.6) - g + R * .012 * (1 - (2 * ((u * n) % 1) - 1) ** 2))
    sheet(P, o - (0, long / 2, 0), n * 6, 8, lambda u, v, p: (*mixed(growth(p, v, long * 2, CREAM, ROSE, 3, CORAL), (.93, .74, .42), max(0, abs(2 * ((u * n) % 1) - 1) - .92) * 10), .32, .05, .03)); In = lambda u, v: P(u, v, R * .008); c_ = In(.5 / n, .5); p_ = np.asarray(In(.55 / n, .5)) - In(.45 / n, .5); q_ = np.asarray(In(.5 / n, .55)) - In(.5 / n, .45); ok = np.cross(p_, q_) @ (o - (0, long / 2, 0) - c_) > 0
    skin(In if ok else (lambda u, v: In(1 - u, v)), n * 4, 5, lambda u, v, p: (*mixed((1, .82, .60), (.90, .56, .44), v), .4, 0, light * (1 - .6 * v)), False)
    if not b.FAR: [pipe([P(i / n, v) for v in np.linspace(0, .98, 7)], R * .006, "gold", 5) for i in range(n)]; pipe([P(u, 1) for u in np.linspace(0, 1, n * 6 + 1)], R * .006, "shell", 4)

def freighter():
    """The great freighter, 420 m: a spear of shell ahead, two dozen sealed drums in its open waist under one long roof of shell, and behind them the hoop for the jump and five turbines."""
    # Its spine, and the fore body: decks between four petals of shell.
    core(-150, 100, 9.5, 9.5, sectors=8, rings=8, dense=.38, light=.18, small=7)
    rx = along((92, 15), (110, 19), (140, 17), (170, 11.5), (196, 5), (207, 1.6)); rz = along((92, 11), (110, 13.5), (140, 12.5), (170, 8.5), (196, 3.6), (207, 1.2)); core(94, 200, lambda y: rx(y) * .86, lambda y: rz(y) * .86, sectors=10, rings=7, dense=.45, light=.10, small=4.5)
    out = lambda f, k: (lambda y: f(y) + k); wide = lambda top, *e: along((86, e[0]), (100, top), (140, top * .92), (176, top * .75), (208, e[1]))
    petal(84, 211, 90, wide(58, 14, 30), out(rx, 1.2), out(rz, 2.6), th=.9, rows=5, cols=13, edge=.45, inlay=.26, holes=.95)
    def side():
        petal(88, 214, along((88, -18), (140, -26), (210, -10)), wide(26, 6, 12), out(rx, 2.6), out(rz, 1.0), th=.9, rows=3, cols=12, edge=.42); petal(80, 186, -68, wide(22, 5, 6), out(rx, 1.0), out(rz, 2.2), th=.8, rows=2, cols=9, edge=.4, mats=("shell2", "shell"))
        # (Three decks of rooms in the gap between them, all the way to the bow.)
        F = lambda u, v: round_(rx(lerp(104, 190, u)) * .93, rz(lerp(104, 190, u)) * .93, lerp(104, 190, u), D(lerp(2, 27, v))); rows_of_windows(F, 4, 1.3, 1.0, 1.0)
        # (A shoulder that covers where the waist begins.)
        petal(66, 118, along((66, 14), (118, 22)), along((66, 5), (80, 20), (104, 22), (118, 6)), along((66, 21), (90, 22.5), (118, 21.5)), along((66, 15), (90, 16.5), (118, 16)), th=1.0, rows=2, cols=5, edge=.5, mats=("sea", "sea", "gun2"))
        # The waist: drums in two rows on each side, in cradles of ribs.
        for i in range(6):
            y = 68 - i * 27.0
            for j, (x, z) in enumerate(((19.5, 5.4), (17.0, -10.6))): capsule(x, y, z, 7.2, 24.5, (0, 0, 1, 0, 2, 0, 0)[(i * 2 + j * 3) % 7])
            m = y - 13.5; block(13, m, 5.4, 12, 1.6, 2.4, "gun2", .3); block(12, m, -9.5, 10, 1.6, 2.4, "gun2", .3)
            if not b.FAR: rib = [(4, m, 13), (14, m, 15.4), (25, m, 11.6), (28.6, m, 3), (26.4, m, -6), (25.6, m, -14), (18, m, -20), (8, m, -17)]; pipe(rib, .95, "shell", 5); pipe([np.array(q) * (1.035, 1, 1.05) for q in rib], .32, "gold", 3); [block(q[0], m, q[2], 1.5, 2.6, 1.5, "gun2", .2) for q in rib[1:-1]]; patch(flat((29.3, m - .7, -1.6), (29.3, m + .7, -1.6), (29.3, m + .7, 2.4), (29.3, m - .7, 2.4)), "cyan", .1, .03, 0)
        [pipe([(q, 88, z), (q, 0, z), (q, -92, z)], .5, "copper" if q > 10.5 else "steel", 6) for q, z in ((9.8, 3), (10.9, 1.4), (9.6, -4))]
        # Under its roof: a walk with windows, end to end.
        F = lambda u, v: (lerp(9.2, 10.6, v), lerp(-88, 84, u), lerp(11.0, 14.4, v)); rows_of_windows(F, 2, 1.3, 1.0, 1.1)
        # The stern: petals drawn out behind, over the engines.
        petal(-214, -84, along((-214, 20), (-150, 24), (-84, 14)), along((-214, 5), (-170, 19), (-110, 24), (-84, 7)), along((-214, 40), (-180, 35), (-120, 27), (-84, 23)), along((-214, 26), (-180, 24), (-120, 20), (-84, 17)), th=1.0, rows=3, cols=12, edge=.5, inlay=.28, holes=.95)
        petal(-196, -78, along((-196, -40), (-78, -30)), along((-196, 5), (-150, 19), (-100, 20), (-78, 5)), along((-196, 34), (-150, 30), (-78, 23)), along((-196, 27), (-150, 25), (-78, 19)), th=.9, rows=2, cols=11, edge=.45, mats=("shell2", "shell"))
        turbine(17.5, -186, 5, 8.4, 52, 3, 16, .85); turbine(14, -180, -13.5, 6.0, 44, 2, 12, .7); skirt(-181, 9.3, 9, 13, .14, 17.5, 5); skirt(-177, 6.7, 7, 11, .14, 14, -13.5); [block(12, y, 2, 14, 5, 5, "gun2", .5) for y in (-128, -150)]; block(11, -140, -10, 9, 7, 5, "gun2", .5)
        # (Pylons that hold the hoop.)
        for a in (12, -38): q = D(a); loft([[(C(q) * r + e * S(q) * w, y0 + d, S(q) * r - e * C(q) * w) for e, d in ((-1, -5), (1, -5), (1, 5), (-1, 5))] for r, w, y0 in ((20, 1.6, -112), (47, 1.0, -118))], "gun2", soft=20)
    twice_(side)
    # The long roof, from the bow to the stern in three lengths, and the keel.
    for y0, y1, h0, h1 in ((14, 94, 17.5, 16.4), (-60, 20, 18.2, 17.4), (-140, -54, 21, 18.2)): petal(y0, y1, 90, along((y0, 24), (y0 + 12, 44), (y1 - 14, 42), (y1, 30)), 19, along((y0, h0), (y1, h1)), th=.9, rows=4, cols=8, edge=.45, inlay=.30, holes=.95)
    petal(-120, 92, -90, along((-120, 6), (-80, 24), (50, 26), (92, 8)), along((-120, 13), (92, 12)), along((-120, 21), (0, 22.5), (92, 15)), th=.9, rows=2, cols=18, edge=.45, mats=("shell2", "shell", "sea"))
    # The bridge: a swept tower with glass in it, behind the bow.
    tower = Body([(70, [(0, 21), (3.4, 20), (4.6, 17), (5, 14)]), (84, [(0, 31), (3.2, 29.6), (5.4, 22), (6.4, 14)]), (92, [(0, 31.6), (3.0, 30.4), (5.6, 22), (6.8, 14)]), (106, [(0, 22), (2.4, 21), (4.6, 18), (6.0, 14)])]); tower.core("ink", ends=False)
    def bridge():
        tower.skin(70, 82, 0, .92, SHELL, 3, 3, th=.5, ch=.08); tower.skin(82, 104, 0, .26, SHELL, 1, 5, th=.5, ch=.08); tower.skin(82, 105, .50, .62, SHELL, 1, 5, th=.5, ch=.08); rows_of_windows(lambda u, v: tower.at(lerp(103.5, 82.5, u), lerp(.49, .28, v)), 3, 1.2, .95, .8, .9); rows_of_windows(lambda u, v: tower.at(lerp(104, 82.5, u), lerp(.93, .64, v)), 3, 1.2, .95, .9)
    twice_(bridge); pipe([(0, 71, 21), (0, 84, 31.4), (0, 92, 32), (0, 106, 22.4)], .4, "gold", 5)
    if not b.FAR: [pipe([(x, y, 30), (x, y - 2, 30 + h)], .16, "steel", 5) for x, y, h in ((0, 85, 11), (1.6, 87, 7), (-1.6, 87, 6))]; [block(0, 84 - i * .4, 34 + i * 2.2, 3.4 - i, .3, .3, "steel", .05) for i in range(3)]; pane(flat((-.4, 82.4, 41), (.4, 82.4, 41), (.4, 83.4, 41), (-.4, 83.4, 41)), "warm", .1)
    turbine(0, -196, 17, 5.4, 46, 2, 12, .7); turbine(0, -190, -4, 7.0, 50, 3, 14, .8); jump_ring(-118, 52, 15, 3.6, n=12); skirt(-125, 54.6, 24, 36, .035); lens(0, 209, 0, 2.6)
def quay():
    """The quay, 330 m high: a mast of machines behind long plates of shell, and on it four berths, each a deck with a hoop over it: a ship slides into the hoop, and what it brought is on the deck. Berths as plan.js QUAY has them, one above the other 64 m, 32 m to one side or the other. (Here x is the way a ship lies, z is up.)"""
    R = along((-164, .8), (-140, 3.2), (-118, 6.2), (120, 6.2), (132, 9.0), (146, 8.4), (154, 4))
    with at(0, 0, 0, tilt=90):
        core(-150, 128, lambda y: R(y) * .9, lambda y: R(y) * .9, sectors=8, rings=16, dense=.42, light=.2, small=5)
        for n, (y0, y1) in enumerate(((-126, -66), (-64, -2), (0, 62), (64, 122))):
            for j in range(4):
                a = 45 + 90 * j; petal(y0, y1, a, along((y0, 20), (y0 + 9, 35), (y1 - 9, 35), (y1, 20)), lambda y: R(y) + 1.6, lambda y: R(y) + 1.6, th=.5, rows=2, cols=7, edge=.24, inlay=.32 if (n + j) % 2 else 0, holes=.7)
            # (Rooms in the gaps between the plates, away from the berths.)
            for a in (0, 180): rows_of_windows(lambda u, v, a=a: round_(R(0) * .98, R(0) * .98, lerp(y0 + 8, y1 - 8, u), D(a + lerp(9, -9, v))), 2, .9, .8, .7, .7)
        for y in (-128, -65, -1, 63, 124): hoop(R(y) + .2, R(y) + 3.0, y - 1.6, y + 1.6, "gun2", ch=.4, sides=10 if b.FAR else 30); hoop(R(y) + 2.9, R(y) + 3.25, y - .5, y + .5, "cyan", ch=.05, sides=10 if b.FAR else 30)
        # Its foot: leaves that close to a point round a lens; its head: three floors of glass under a hoop.
        for j in range(4): petal(-168, -127, 45 + 90 * j, along((-168, 14), (-140, 36), (-127, 24)), lambda y: R(y) + 1.0, lambda y: R(y) + 1.0, th=.5, rows=2, cols=5, edge=.24, mats=("shell2", "shell"))
        turned([(6, 126), (12, 130), (14.5, 134), (14.5, 135)], "shell", sides=12 if b.FAR else 40); turned([(14.2, 135), (13.4, 144)], "ink", sides=12 if b.FAR else 40)
        for a in range(0, 360, 60): rows_of_windows(lambda u, v, a=a: (lambda q, t: (q * C(t), lerp(135.4, 143.6, v), q * S(t)))(lerp(14.3, 13.5, v), D(lerp(a + 57, a + 3, u))), 3, 1.0, 1.3, .5, .86)
        turned([(14.6, 143.8), (14.8, 144.8), (11, 148.6), (4.6, 151), (2.2, 158), (.6, 172)], "shell", sides=12 if b.FAR else 40); hoop(14.6, 15.1, 143.9, 144.7, "gold", sides=12 if b.FAR else 40); hoop(14.4, 14.9, 134.2, 135.0, "gold", sides=12 if b.FAR else 40)
        jump_ring(156, 9.5, 2.6, .8, n=6)
        if not b.FAR: [pipe([(x, 149, z), (x, 149 + h, z)], .16, "steel", 5) for x, z, h in ((6, 3, 18), (-5, 5, 13), (3, -7, 11))]
    for z0, g in ((-96, -1), (-32, 1), (32, -1), (96, 1)):
        with at(0, g * 32, z0, 90 * g):
            # The hoop, and the deck that runs through it: a keel of shell, machines on both edges, lines of light that show a ship its way.
            jump_ring(0, 19.4, 7.0, 1.7, n=8)
            w = along((-50, 1.4), (-34, 5.4), (34, 5.4), (50, 1.4)); petal(-51, 51, -90, along((-51, 60), (0, 84), (51, 60)), lambda y: w(y) + .5, along((-51, 1.2), (-30, 4.2), (30, 4.2), (51, 1.2)), z=-13.6, th=.3, rows=3, cols=10, edge=.2, mats=("shell", "shell2"))
            top = lambda u, v: (lerp(-1, 1, u) * w(lerp(-49, 49, v)), lerp(-49, 49, v), -13.2); k = 8 if not b.FAR else 2
            loft([[(-w(y), y, -15), (w(y), y, -15), (w(y), y, -13.3), (-w(y), y, -13.3)][::-1] for y in np.linspace(-49, 49, 9 if not b.FAR else 4)], "gun", soft=30)
            for i in range(k):
                v0, v1 = i / k, (i + 1) / k; clad(part_of(top, .26, .74, v0, v1), ("gun2", "gun", "pale"), 2, 2, th=.12, ch=.04, gap=.08, steps=.08, base=None) if not b.FAR else patch(part_of(top, .2, .8, v0, v1), "gun2", .1)
                for u in (.22, .78): patch(part_of(top, u - .02, u + .02, v0 + .01, v1 - .01), "cyan", .10, .02, 0, 3, 2)
                [bits(part_of(top, a, e, v0 + .004, v1 - .004), 3.2) for a, e in ((.01, .17), (.83, .99))]
            def goods():
                if not b.FAR: [block(4.3, y, -11.9 + .3, 1.7, 4.2, 2.6, m, .2) for y, m in ((-31, "sea"), (-25.5, "shell2"), (22, "cream"), (27.5, "sea"), (33, "shell2"))]; [pipe([(5.6, y, -13.2), (7.6, y, -10.5), (8.2, y + .4, -7.6)], .22, "shell", 5) for y in (-42, -14, 14, 42)]; [block(8.2, y + .4, -7.4, .5, .9, .4, "cyan", .05) for y in (-42, -14, 14, 42)]
            twice_(goods)
            # What holds both: two arms from the mast, plated above, windows along their sides, and a house where they meet the hoop.
            for y0 in (-9, 9):
                A = [(-26.5, 3.6, -9.5, 3.4), (-19, 2.6, -12.0, 2.6), (-6, 1.9, -14.4, 1.3)]; loft([[(x, y0 - h, z - t), (x, y0 + h, z - t), (x, y0 + h, z + t), (x, y0 - h, z + t)] for x, h, z, t in A], "shell2", soft=20)
                P = lambda u, v: (lambda x, h, z, t: (x, y0 + (2 * v - 1) * h * .96, z + t + .08))(*[np.interp(lerp(-26, -7, u), [q[0] for q in A], [q[n] for q in A]) for n in range(4)]); clad(P, SHELL, 2, 5, th=.22, ch=.05, gap=.06, steps=.05, base=None) if not b.FAR else patch(P, "shell", .1)
                for e in (-1, 1): rows_of_windows(lambda u, v, e=e: (lambda x, h, z, t: (x, y0 + e * (h + .05), z + t * lerp(-.5, .7, v)))(*[np.interp(lerp(-25.5, -14, u if e < 0 else 1 - u), [q[0] for q in A], [q[n] for q in A]) for n in range(4)]), 3, .75, .7, .6, .8)
            loft([[(-26, y, -4), (-26, y, 5), (-22.4, y, 4), (-21.6, y, 0), (-22.4, y, -4)] for y in (-8, 8)], "shell2", soft=20); rows_of_windows(lambda u, v: (lerp(-21.55, -22.35, v), lerp(-7.4, 7.4, u), lerp(.3, 3.7, v)), 3, .8, .75, .5, .9); [block(-23.6, y, .4, 4.6, .8, 9.6, "gun2", .2) for y in (-8, 8)]; block(-24.6, 0, 5.2, 4.4, 17.4, .8, "shell", .2)
def twice_(f):
    with twice(): f()

def trader():
    """The trader, 104 m: a white bow with a glass gallery, a slim waist with six drums in clamps of shell, and two turbines on short wings with a third between them. What lies at the quays."""
    core(-36, 20, 3.0, 3.0, sectors=8, rings=8, dense=.6, light=.12, small=1.4); rx, rz = along((14, 5.2), (24, 6.2), (36, 4.7), (47, 2.0), (52, .7)), along((14, 4.4), (24, 4.9), (36, 3.6), (47, 1.5), (52, .5)); core(16, 49, lambda y: rx(y) * .84, lambda y: rz(y) * .84, sectors=10, rings=6, dense=.5, light=.1, small=1.2)
    out = lambda f, k: (lambda y: f(y) + k)
    petal(10, 52.8, 90, along((10, 34), (20, 60), (36, 54), (52.8, 20)), out(rx, .35), out(rz, .75), th=.35, rows=4, cols=8, edge=.17, inlay=.30, holes=.45)
    petal(8, 50, -90, along((8, 20), (20, 48), (36, 44), (50, 12)), out(rx, .3), out(rz, .6), th=.35, rows=3, cols=8, edge=.16, mats=("shell2", "shell"))
    def side():
        petal(13, 53.4, along((13, -14), (36, -20), (53.4, -8)), along((13, 7), (26, 22), (40, 18), (53.4, 6)), out(rx, .75), out(rz, .3), th=.35, rows=2, cols=8, edge=.16)
        rows_of_windows(lambda u, v: round_(rx(lerp(17, 45, u)) * .96, rz(lerp(17, 45, u)) * .96, lerp(17, 45, u), D(lerp(4, 28, v))), 2, .8, .75, .5, .86)
        for i in range(3):
            y = 5.6 - i * 11.4; capsule(6.6, y, -1.8, 3.3, 10.6, (0, 2, 1)[i]); m = y - 5.7
            if not b.FAR: rib = [(1.5, m, 3.2), (5.5, m, 3.0), (9.6, m, 1.2), (10.6, m, -2.0), (8.6, m, -5.2), (4.4, m, -5.6), (1.5, m, -3)]; pipe(rib, .38, "shell", 6); pipe([np.array(q) * (1.03, 1, 1.05) for q in rib], .13, "gold", 4); [block(q[0], m, q[2], .6, 1.1, .6, "gun2", .1) for q in rib[1:-1]]; patch(flat((11.05, m - .3, -2.6), (11.05, m + .3, -2.6), (11.05, m + .3, -.6), (11.05, m - .3, -.6)), "cyan", .05, .02, 0)
        # Its wings: blades of shell that hold the engines, swept back.
        petal(-52, -24, along((-52, 8), (-24, 4)), along((-52, 6), (-40, 38), (-30, 34), (-24, 6)), 4.4, 3.9, x=7.6, z=1.2, th=.32, rows=2, cols=7, edge=.17, inlay=.3); petal(-49, -26, -64, along((-49, 5), (-38, 34), (-26, 6)), 4.3, 4.0, x=7.6, z=1.2, th=.3, rows=2, cols=6, edge=.15, mats=("shell2", "shell"))
        turbine(7.6, -45, 1.2, 3.1, 19, 2, 14); skirt(-43.4, 3.45, 3.6, 11, .16, 7.6, 1.2); loft([[(2, y0, z0 - h), (2, y0, z0 + h), (6, y0 - 3, z0 + h * .7), (6, y0 - 3, z0 - h * .7)] for y0, z0, h in ((-24, 1, .5), (-28, 1, 1.0), (-35, 1, .6))], "gun2", soft=30)
    twice_(side)
    petal(-34, 13, 90, along((-34, 10), (-26, 58), (6, 56), (13, 22)), 4.0, along((-34, 4.6), (13, 4.9)), th=.35, rows=4, cols=8, edge=.17, inlay=.26, holes=.45); turbine(0, -42, 0, 2.6, 14, 2, 12); lens(0, 51.6, 0, 1.0)
    tower = Body([(16, [(0, 5.0), (1.8, 4.8), (2.4, 4.0)]), (22, [(0, 9.0), (1.5, 8.6), (2.8, 5.6)]), (27, [(0, 8.6), (1.4, 8.2), (2.8, 5.4)]), (33, [(0, 5.0), (1.2, 4.8), (2.2, 4.0)])]); tower.core("glass", ends=False); twice_(lambda: (tower.skin(16, 25, 0, .95, SHELL, 2, 3, th=.2, ch=.04), rows_of_windows(lambda u, v: tower.at(lerp(31.5, 25.2, u), lerp(.85, .25, v)), 2, .6, .6, .35, .95))); pipe([(0, 16, 5.1), (0, 22, 9.2), (0, 27, 8.8), (0, 33, 5.1)], .15, "gold", 5)
    if not b.FAR: [pipe([(x, 21, 8.6), (x, 20.4, 8.6 + h)], .06, "steel", 4) for x, h in ((0, 3.6), (.6, 2.2))]
def watch():
    """The watch, 34 m: two blades of shell that reach ahead past a great lens, a dark ship full of machines between them, and lamps that turn white and blue."""
    rx, rz = along((-13, 1.5), (-4, 2.3), (6, 1.7), (13, .9)), along((-13, 1.2), (-4, 1.7), (6, 1.3), (13, .8)); core(-13, 12.6, rx, rz, sectors=10, rings=9, dense=.62, light=.18, small=.8)
    petal(-14.5, 9, 90, along((-14.5, 8), (-8, 52), (1, 44), (9, 12)), lambda y: rx(y) + .25, lambda y: rz(y) + .4, th=.2, rows=2, cols=7, edge=.09, inlay=.34); petal(-12, 10.5, -90, along((-12, 10), (-6, 50), (4, 42), (10.5, 12)), lambda y: rx(y) + .2, lambda y: rz(y) + .35, th=.2, rows=2, cols=6, edge=.09, mats=("shell2", "shell"))
    tower = Body([(-3, [(0, 2.0), (.7, 1.9), (1.0, 1.5)]), (1.5, [(0, 2.75), (.65, 2.5), (1.05, 1.5)]), (6.5, [(0, 1.8), (.3, 1.7), (.7, 1.2)])]); tower.core("glass", ends=False); twice_(lambda: tower.skin(-3, .4, 0, .95, SHELL, 2, 2, th=.10, ch=.02)); pipe([(0, -3, 2.05), (0, 1.5, 2.85), (0, 6.5, 1.85)], .06, "gold", 4)
    def side():
        # The blade: thin and high at its root, drawn out into a point far ahead, a barrel along its inner side.
        X, Z = along((-16, 7.4), (-8, 7.6), (4, 6.0), (17, 2.9)), along((-16, -.5), (0, -.1), (17, .1)); n = 9
        W = lambda v: math.sin(math.pi * min(1, max(0, .07 + .90 * v))) ** .8
        def B(u, v): y = lerp(-17, 17.4, v); a = D(lerp(128, -112, u)); return np.array([X(y) + C(a) * .50 * W(v) - .10, y, Z(y) + S(a) * 1.25 * W(v) * (1.05 - .5 * v)])
        cut = lambda v: .26 * S(math.pi * min(1, max(0, (v - .12) / .74))) ** .5; halves = (lambda u, v: B(u * (.5 - cut(v) / 2), v), lambda u, v: B(lerp(.5 + cut(v) / 2, 1, u), v))
        for q in halves if not b.FAR else (B,): clad(q, SHELL, 1, 9 if not b.FAR else 3, th=.13, ch=.03, gap=.045, steps=.03, base="gun2", nu=5, nv=4)
        pipe([B(0, t) for t in np.linspace(.01, 1, 14)] + [B(1, t) for t in np.linspace(1, .01, 14)] + [B(0, .01)], .075, "gold", 4)
        if not b.FAR:
            for i in range(9): I = part_of(lambda u, v: B(.5 + (u - .5) * cut(v), v), 0, 1, .12 + .74 * i / 9, .12 + .74 * (i + 1) / 9); (patch(I, "sea", .07, .02, .02, 3, 3) if i % 3 != 1 else bits(I, .45))
            q = np.linspace(.12, .86, 16); pipe([B(.5 - cut(t) / 2, t) + (.12, 0, 0) for t in q] + [B(.5 + cut(t) / 2, t) + (.12, 0, 0) for t in q[::-1]], .045, "gold", 4); [bits(part_of(lambda u, v: B(1.0 + .5 * u, v), 0, 1, .1 + i / 9, .1 + (i + 1) / 9 - .01), .6) for i in range(7)]
            for v0 in (.17, .50, .70): patch(part_of(lambda u, v: B(.10 + .02 * u, v), 0, 1, v0, v0 + .05), "blue", .17, .02, 0, 3, 3)
        pipe([(X(-4) - .8, -4, 0), (X(6) - .75, 6, 0), (X(15.6) - .35, 15.6, 0)], .17, "gun2", 8); lens(X(15.6) - .42, 15.8, 0, .32)
        # What holds it: two arms with machines on them.
        for y0, w in ((-8, 2.0), (-1.5, 1.4)): loft([[(1.4, y0 - w / 2, -.35), (1.4, y0 - w / 2, .45), (1.4, y0 + w / 2, .45), (1.4, y0 + w / 2, -.35)], [(6.9, y0 - w * .1 - 1, -.25), (6.9, y0 - w * .1 - 1, .25), (6.9, y0 + w * .6 - 1, .25), (6.9, y0 + w * .6 - 1, -.25)]], "gun", soft=20); patch(part_of(lambda u, v: (lerp(1.9, 6.5, u), lerp(y0 - w * .4, y0 + w * .45, v) - u * .9, lerp(.47, .29, u)), .02, .98, .02, .98), "shell", .12, .04, .02, 3, 2); patch(lambda u, v: (lerp(2.6, 6.0, u), y0 + (v - .5) * .22 - u * .7 + .1, lerp(.62, .42, u)), "cyan", .03, .01, 0, 3, 2)
        turbine(4.0, -13.8, -.1, 1.15, 7.2, 2, 12); block(2.6, -9.5, -.1, 1.6, 2.2, .7, "gun2", .1)
    b.MATS["blue"] = ((.25, .5, 1), .4, 0, 1.1, 0); twice_(side); turbine(0, -14.4, 0, 1.0, 5, 1, 12); lens(0, 13.0, 0, 1.0); [patch(lambda u, v: (x + (u - .5) * .16, lerp(-6.4, -3.6, v), 2.22), "blue", .05, .02, 0, 3, 3) for x in (-.32, .32)]
def ferry():
    """The ferry, 58 m: two decks of people behind glass under wings of shell, a slim turbine on each side."""
    rx, rz = along((-22, 2.2), (-14, 4.4), (4, 5.0), (18, 3.6), (28, .8)), along((-22, 1.8), (-14, 3.2), (4, 3.6), (18, 2.6), (28, .6)); core(-24, 27, lambda y: rx(y) * .86, lambda y: rz(y) * .86, sectors=10, rings=8, dense=.5, light=.1, small=1.0); out = lambda f, k: (lambda y: f(y) + k)
    petal(-28, 28.6, 90, along((-28, 8), (-16, 54), (6, 56), (20, 46), (28.6, 14)), out(rx, .3), along((-28, 3.4), (-14, 4.4), (4, 4.5), (18, 3.3), (28.6, .9)), th=.26, rows=4, cols=11, edge=.12, inlay=.42); petal(-26, 27, -90, along((-26, 6), (-12, 60), (8, 60), (27, 14)), out(rx, .25), out(rz, .35), th=.26, rows=4, cols=10, edge=.12, mats=("shell2", "shell"))
    def side():
        F = lambda u, v: round_(rx(lerp(-17, 23, u)) * 1.0, rz(lerp(-17, 23, u)) * 1.0, lerp(-17, 23, u), D(lerp(-22, 32, v))); rows_of_windows(F, 4, .62, .55, .34, .86)
        for i in range(8 if not b.FAR else 0): y = -16 + 5.4 * i; pipe([round_(rx(y), rz(y), y, D(a), up=.12) for a in np.linspace(-26, 36, 7)], .10, "gold" if i % 2 else "shell", 5)
        petal(-29, 3, along((-29, 10), (3, 6)), along((-29, 8), (-18, 40), (-6, 36), (3, 6)), 2.0, 1.9, x=7.2, z=-.6, th=.2, rows=2, cols=8, edge=.10, inlay=.34); turbine(7.2, -24.6, -.6, 1.6, 12, 2, 12); skirt(-23.8, 1.78, 1.9, 9, .16, 7.2, -.6); loft([[(3, y0, -.9), (3, y0, -.1), (6.4, y0 - 2, -.2), (6.4, y0 - 2, -.8)] for y0 in (-4, -7, -13)], "gun2", soft=30); petal(-24, 0, -74, along((-24, 6), (-12, 40), (0, 6)), 1.95, 1.9, x=7.2, z=-.6, th=.2, rows=1, cols=6, edge=.09, mats=("shell2",))
    twice_(side); lens(0, 28.2, 0, .55); skirt(-20.5, 3.1, 7.0, 13, .30); pipe([(0, 6, 4.5), (0, 5, 7.0)], .06, "steel", 4) if not b.FAR else None
def ray():
    """What one Liss flies alone: a drawn-out shell with a drop of glass in it, thin wings with a thread of light, one turbine behind."""
    H = along((-8, .55), (-2, 1.0), (4, .8), (10, .12)); W = along((-8, .9), (-2, 1.5), (4, 1.1), (10, .15)); core(-8, 9.4, lambda y: W(y) * .85, lambda y: H(y) * .8, sectors=8, rings=6, dense=.5, light=.16, small=.5)
    petal(-9.6, 10.4, -90, along((-9.6, 8), (-3, 70), (5, 66), (10.4, 20)), lambda y: W(y) + .12, lambda y: H(y) + .12, th=.12, rows=4, cols=7, edge=.055, mats=("shell2", "shell")); petal(-9.8, 1.0, 90, along((-9.8, 8), (-5, 62), (-1, 66), (1, 60)), lambda y: W(y) + .14, lambda y: H(y) + .22, th=.12, rows=4, cols=4, edge=.055, inlay=.3)
    drop = Body([(.4, [(0, 1.18), (.62, 1.0), (1.18, .28)]), (2.6, [(0, 1.32), (.66, 1.08), (1.12, .24)]), (5.4, [(0, .92), (.46, .74), (.84, .16)]), (8.0, [(0, .42), (.2, .34), (.40, .08)])]); drop.core("glass", ends=False); pipe([(0, .4, 1.22), (0, 2.6, 1.36), (0, 5.4, .96), (0, 8, .46)], .05, "gold", 5)
    def side():
        if not b.FAR: [pipe([np.asarray(drop.at(y, w)) * (1.02, 1, 1.02) for w in np.linspace(0, .95, 6)], .035, "gold", 4) for y in (1.0, 4.4)]
        def L(u, v): x = 1.2 + 6.0 * u; y = -5.6 + 6.6 * v * (1 - u) ** .8 - 3.6 * u ** 1.6 + .9 * v; return np.array([x, y, .1 + .5 * u ** 2 + .14 * S(math.pi * v) * (1 - u * .8)])
        for i in range(4 if not b.FAR else 1): p, q = (i / 4, (i + 1) / 4) if not b.FAR else (0, 1); patch(part_of(L, p + .01, q - .01, 0, 1), "shell" if i != 2 else "sea", .09, .03, 0, 4, 4, .03); patch(part_of(lambda u, v: L(1 - u, v) - (0, 0, .06), 1 - q, 1 - p, 0, 1), "gun2", .05, .02, 0, 3, 3)
        pipe([L(t, 1) for t in np.linspace(0, 1, 8)] + [L(1, 0)] , .05, "gold", 4); patch(lambda u, v: L(.12 + .8 * u, .16 + .05 * v) + (0, 0, .10), "cyan", .02, .01, 0, 5, 2); block(*(L(1, .5)), .12, .7, .16, "cyan", .03); turbine(1.7, -7.6, .05, .42, 2.6, 1, 9)
    twice_(side); turbine(0, -8.4, .05, .72, 3.6, 2, 12); lens(0, 10.1, 0, .16)
def pearl():
    """The small round one that carries two or three across: a cabin of glass held in three hands of shell."""
    R = along((-4.6, 1.5), (-1, 2.8), (2, 2.4), (5.4, .6)); Z = along((-4.6, 1.2), (-1, 1.95), (2, 1.65), (5.4, .45)); loft([[tuple(round_(R(y) * .94, Z(y) * .94, y, a)) for a in np.linspace(T, 0, 20 if not b.FAR else 8, endpoint=False)] for y in (np.linspace(-4.4, 5.3, 12) if not b.FAR else (-4.4, 0, 5.3))], "glass", soft=60)
    petal(-6.0, 3.6, 90, along((-6, 8), (-2, 40), (3.6, 10)), lambda y: R(y) + .12, lambda y: Z(y) + .16, th=.13, rows=2, cols=5, edge=.06, inlay=.34); petal(-5.6, 5.8, -90, along((-5.6, 10), (-1, 62), (3, 54), (5.8, 16)), lambda y: R(y) + .1, lambda y: Z(y) + .1, th=.13, rows=4, cols=6, edge=.06, mats=("shell2", "shell"))
    def side():
        petal(-6.2, 3.0, along((-6.2, 12), (3, 4)), along((-6.2, 8), (-3, 28), (0, 18), (3, 3)), lambda y: R(y) + .2, lambda y: Z(y) + .14, th=.13, rows=2, cols=5, edge=.06); turbine(2.5, -5.4, -.6, .72, 3.2, 2, 11); block(1.9, -3.6, -.5, 1.2, 1.4, .6, "gun2", .08)
        if not b.FAR: [pipe([round_(R(y) * .96, Z(y) * .96, y, D(a)) for a in np.linspace(-20, 82, 9)], .045, "gold", 4) for y in (1.6, 3.4)]; rows_of_windows(lambda u, v: round_(R(lerp(-1.4, 4.4, u)) * .955, Z(lerp(-1.4, 4.4, u)) * .955, lerp(-1.4, 4.4, u), D(lerp(-10, -2, v))), 1, .42, .2, .22, 1)
    twice_(side); lens(0, 5.7, -.2, .3)
ALL = {"great": (freighter, 420, 420, [(17.5, -186, 5, 7.4), (14, -180, -13.5, 5.2), (0, -196, 17, 4.6), (0, -190, -4, 6)], [(0, 211, 0, 9, (.45, .9, 1))]),
    "carrier": (trader, 104, 104, [(7.6, -45, 1.2, 2.7), (0, -42, 0, 2.2)], [(0, 52.4, 0, 2.6, (.45, .9, 1))]), "watch": (watch, 34, 34, [(4.0, -13.8, -.1, 1.0), (0, -14.4, 0, .85)], [(0, 13.4, 0, 1.6, (.45, .9, 1)), (0, -3.4, 2.8, .9, (.25, .5, 1))]),
    "ferry": (ferry, 58, 58, [(7.2, -24.6, -.6, 1.4)]), "ray": (ray, 20, 20, [(0, -8.4, .05, .62), (1.7, -7.6, .05, .36)]), "quay": (quay, 340, 340, [], [(x, g * 32 + y, z + 15.6, 2.6, (.45, .9, 1)) for z, g in ((-96, -1), (-32, 1), (32, -1), (96, 1)) for x, y in ((0, 15.6), (0, -15.6))]),
    "pearl": (pearl, 12, 12, [(2.5, -5.4, -.6, .62)])}
if __name__ == "__main__":
    # (What their towns are made of: rose under the white, pearl instead of grey.)
    LINING = "blush"; b.MATS.update({"shell": ((.88, .85, .80), .28, .07, 0, .05), "shell2": ((.84, .74, .69), .30, .08, 0, .06), "cool": ((1, .90, .76), .5, 0, .50, .16)})
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"liss-{name}", make, metres, long, sys.argv[1], (.45, .88, 1), engines, lights[0] if lights else (), (.10, .55, .75), reach=min(10, max(1.2, metres * .05)), forged=True, seams=.12)
