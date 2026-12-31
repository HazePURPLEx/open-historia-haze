"""The Ordin's ships in space: exact forms, every length half of another. Slabs with even gaps between them and white light in the gaps, graphite and mirror, not one curve; a surface is halved, and halved again, until it is fine enough.
python ordin_fleet.py <public/space-age/fleet-ships> [which] [quick]          All in metres; y ahead, z up."""
import hurn_fleet as h_; from hurn_fleet import *
b.RIM, b.HEART, b.HAZE = [.60, .84, 1.0], [.95, .98, 1.0], [.16, .30, .46]
b.MATS.update({"graph": ((.330, .345, .375), .40, .38, 0, .05), "graph2": ((.285, .298, .326), .43, .36, 0, .04), "graph3": ((.375, .392, .422), .37, .40, 0, .04), "slate": ((.175, .185, .205), .42, .3, 0, .06), "mirror": ((.74, .77, .81), .17, .82, 0, .04), "mirror2": ((.58, .61, .66), .22, .78, 0, .05), "jet": ((.05, .053, .062), .28, .35, 0, .08), "oxide": ((.44, .115, .06), .44, .25, 0, .06),
    "black": ((.022, .024, .029), .55, .2, 0, 0), "ink": ((.022, .024, .029), .55, .2, 0, 0), "steel": ((.60, .63, .67), .28, .75, 0, .05), "iron": ((.265, .278, .305), .44, .36, 0, .05), "gun": ((.10, .105, .12), .40, .4, 0, .1), "gun2": ((.19, .20, .22), .40, .45, 0, .1), "cold": ((.86, .95, 1), .4, 0, 1, 0), "line": ((.80, .92, 1), .4, 0, .86, 0), "slit": ((.70, .86, 1), .4, 0, .62, .1), "faint": ((.42, .62, .82), .4, 0, .34, .1), "cyan": ((.80, .92, 1), .4, 0, .86, 0)})
QUIET = ("graph", "graph", "graph2", "graph3", "graph")
def halved(w, h, size):
    """A field w by h, halved across its longer side again and again until it is as small as `size(x, y)` wants there: [(u0, u1, v0, v1)]."""
    out, todo = [], [(0.0, 1.0, 0.0, 1.0)]
    while todo:
        u0, u1, v0, v1 = todo.pop(); W, H = (u1 - u0) * w, (v1 - v0) * h
        if max(W, H) <= size((u0 + u1) / 2 * w, (v0 + v1) / 2 * h) * (1.42 if min(W, H) > max(W, H) * .3 else 1): out.append((u0, u1, v0, v1)); continue
        if W >= H: m = (u0 + u1) / 2; todo += [(u0, m, v0, v1), (m, u1, v0, v1)]
        else: m = (v0 + v1) / 2; todo += [(u0, u1, v0, m), (u0, u1, m, v1)]
    return out
def slits(P, n, of=.62, mat="slit", deep=.05):
    """A row of narrow lights along u, in a dark groove; some are out."""
    patch(P, "black", deep, .01, 0)
    for i in range(n if not b.FAR else 1):
        if b.FAR: pane(part_of(P, .02, .98, .3, .7), "faint", deep + .02); return
        if b.dice.random() > .16: pane(part_of(P, (i + .5 - of / 2) / n, (i + .5 + of / 2) / n, .28, .72), mat if b.dice.random() > .3 else "faint", deep + .02)
def field(P, w, h, size, rise=.4, mats=QUIET, fine=.0, under=True, th=.10):
    """A surface in exact halves: large calm plates, some a step higher than others, and where it is fine a few that are something else: ribs, a row of lights, a dark well with a line in it."""
    if under: patch(P, "slate", 0, 0, 0, 2, 2, .01)
    if b.FAR:
        n, m = max(1, round(w / max(18, h * 1.2))), max(1, round(h / 40)); [patch(part_of(P, i / n, (i + 1) / n, j / m, (j + 1) / m), mats[(i * 3 + j) % len(mats)], rise * .5, tone=1) for i in range(n) for j in range(m)]; return
    for u0, u1, v0, v1 in halved(w, h, size):
        W, H = (u1 - u0) * w, (v1 - v0) * h; Q = part_of(P, u0, u1, v0, v1); k = b.dice.random(); small = max(W, H) < fine; up = rise * (0, 0, 0, .5, 1)[int(b.dice.integers(5))] * min(1, max(W, H) / 8 + .3); m = mats[int(b.dice.integers(len(mats)))]
        if small and k < .16:
            patch(Q, "black", .02, .01, .03); n = max(3, round(max(W, H) / .55)); [patch(part_of(Q, .06, .94, (i + .2) / n, (i + .8) / n) if H >= W else part_of(Q, (i + .2) / n, (i + .8) / n, .06, .94), "mirror2" if i % 4 == 0 else "gun2", .16, .02, 0) for i in range(n)]
        elif small and k < .30: R = Q if W >= H else (lambda u, v, Q=Q: Q(1 - v, u)); L, S_ = max(W, H), min(W, H); patch(Q, m, .06, .02, .05); t = min(.3, .5 / S_); slits(part_of(R, .08, .92, .5 - t, .5 + t), max(2, round(L / 1.1)), deep=.09)
        elif small and k < .38: patch(Q, "jet", .03, .02, .06); patch(part_of(Q, .30, .70, .30, .70), "mirror2", .30, .03, 0)
        elif small and k < .43: patch(Q, "mirror", .12, .03, .06)
        else:
            patch(Q, m, th + up, .045, .07)
            if not small and max(W, H) > 6 and k > .72:  # (A quarter of a large plate is a plate again.)
                g = int(b.dice.integers(4)); a, e = (g % 2) * .5, (g // 2) * .5; patch(part_of(Q, a + .04, a + .46, e + .04, e + .46), m, th + up + .16, .04, 0); patch(part_of(Q, a + .19, a + .31, e + .22, e + .28), "black", th + up + .19, .01, 0)
def bar_(p, q, w, h, mat="mirror", ch=.06, up=(0, 0, 1)):
    """A straight bar with sharp edges from p to q."""
    p, q = np.asarray(p, float), np.asarray(q, float); y = unit(q - p); x = unit(np.cross(y, up)); z = np.cross(x, y); c = min(ch, w / 4, h / 4); R = [(w / 2, -h / 2 + c), (w / 2, h / 2 - c), (w / 2 - c, h / 2), (-w / 2 + c, h / 2), (-w / 2, h / 2 - c), (-w / 2, -h / 2 + c), (-w / 2 + c, -h / 2), (w / 2 - c, -h / 2)] if not b.FAR else [(w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2), (-w / 2, -h / 2)]
    loft([[tuple(o + x * a + z * e) for a, e in R[::-1]] for o in (p, q)], mat, soft=10)
def beam_of_light(p, q, w=.12, up=(0, 0, 1), mat="cold", bed=True):
    """A line of white light let into a dark groove; `up`: where it looks."""
    p, q, up = (np.asarray(k, float) for k in (p, q, up)); s = unit(np.cross(q - p, up)); F = lambda k: flat(p - s * k, p + s * k, q + s * k, q - s * k)
    if bed and not b.FAR: patch(F(w * 2.2), "black", .03, .01, 0)
    pane(F(max(w, .30) if b.FAR else w), mat, .06)
def mouth(x, y, z, w, h, n=6, deep=2.0):
    """An engine: a square mouth, a grid of thin blades in it, and white fire behind."""
    for s in (-1, 1): block(x + s * w * .5, y + deep / 2, z, w * .09, deep, h * 1.09, "mirror2", .05); block(x, y + deep / 2, z + s * h * .5, w, deep, h * .09, "mirror2", .05)
    pane(flat((x - w / 2, y + deep * .55, z - h / 2), (x + w / 2, y + deep * .55, z - h / 2), (x + w / 2, y + deep * .55, z + h / 2), (x - w / 2, y + deep * .55, z + h / 2)), "line", 0)
    if not b.FAR: [block(x - w / 2 + w * i / n, y + deep * .3, z, w * .022, deep * .5, h, "gun", .01) for i in range(1, n)]; m = max(2, round(n * h / w)); [block(x, y + deep * .3, z - h / 2 + h * i / m, w, deep * .46, w * .022, "gun", .01) for i in range(1, m)]

# --- The great one: seven slabs like arrowheads, each smaller than the last, side by side. Through a window in all of them hangs a cube of mirror with light round it.
def arrow(x0, x1, L, H, c, win, big, fine, faces=(1,), light=True):
    """One slab, from x0 to x1: its front and its back are cut to a point at half its height, both by 45 degrees. `win`: (where its window begins and ends along y, how high it reaches, up and down)."""
    R, F_, Z = c - L / 2, c + L / 2, H / 2; a0, a1, wz = win; t = x1 - x0; m = (x0 + x1) / 2
    pt = lambda x, s, y, z: np.array([x, y - abs(z), s * abs(z)])
    e_ = Z * .13; parts = [(R, a0, 0, Z), (a1, F_ - e_, 0, Z), (F_ - e_ + t * .07, F_, 0, Z), (a0, a1, wz, Z)]
    for s in (1, -1):
        for y0, y1, z0, z1 in parts:
            for f in faces:
                x = x1 if f > 0 else x0; P = (lambda u, v: pt(x, s, lerp(y0, y1, u), lerp(z0, z1, v))) if s * f > 0 else (lambda u, v: pt(x, s, lerp(y1, y0, u), lerp(z0, z1, v)))
                near = lambda q, z, y0=y0, y1=y1, z0=z0, f=f, s=s: (lambda y, w: fine if w < Z * .10 or (abs(y - (F_ - Z * .55)) < Z * .09) or abs(w - Z * .5) < Z * .035 or abs(y - (R + Z * 1.3)) < Z * .06 or (abs(y - (R + Z * .5)) < Z * .16) or (min(abs(y - a0), abs(y - a1)) < Z * .10) or (y0 == a0 and w < wz + Z * .1) else big)(lerp(y0, y1, q / (y1 - y0)) if s * f > 0 else lerp(y1, y0, q / (y1 - y0)), z0 + z)
                if y1 == F_: field(P, y1 - y0, z1 - z0, lambda u, v: big * .6, .3, ("mirror2", "mirror", "mirror2", "graph3"), th=.5); continue
                field(P, y1 - y0, z1 - z0, near, .45, fine=fine * 1.5, th=.2)
            # (Lines of light that follow its point: behind the bright edge, and further back a finer one.)
            for f in faces:
                x = x1 + .55 if f > 0 else x0 - .55
                for y, w_, z0 in ((F_ - e_ + t * .035, t * .035, .2), (F_ - Z * .95, .30, .2), (R + Z * .30, .30, .2)): bar_(pt(x, s, y, z0), pt(x, s, y, Z - .3), w_ * 3 + .5, .7, "graph3", .12, (f, 0, 0)); beam_of_light(pt(x + f * .36, s, y, z0), pt(x + f * .36, s, y, Z - .3), w_, (f, 0, 0), "cold" if w_ > .3 else "line", False)
                # (And rows of lights no larger than a man, along it from end to end: by them one sees how large it is.)
                for z, q0, q1 in ((Z * .125, R + Z * .4, a0 - 4), (Z * .125, a1 + 4, F_ - Z * .3), (Z * .50, R + Z * .4, F_ - Z * .3 if wz < Z * .48 else a0 - 4), (Z * .75, R + Z * .4, F_ - Z * .3)):
                    if q1 - q0 < 12: continue
                    A = lambda q, k: pt(x + f * .12, s, q, z + k) + (0, abs(k), 0); K = flat(A(q0, -.7), A(q1, -.7), A(q1, .7), A(q0, .7)) if s * f > 0 else flat(A(q1, -.7), A(q0, -.7), A(q0, .7), A(q1, .7)); slits(K, round((q1 - q0) / 2.0), .55)
            # (Its inner side, which the next slab nearly hides: dark, with bars of light on it.)
            if len(faces) == 1:
                f = -faces[0]; x = x1 if f > 0 else x0
                for y0, y1, z0, z1 in ((R, a0, 0, Z), (a1, F_, 0, Z), (a0, a1, wz, Z)):
                    patch((lambda u, v: pt(x, s, lerp(y0, y1, u), lerp(z0, z1, v))) if s * f > 0 else (lambda u, v: pt(x, s, lerp(y1, y0, u), lerp(z0, z1, v))), "graph2", .02, 0, 0)
                for y in np.arange(R + Z * .2, F_, Z * .28):
                    if not a0 - 2 < y < a1 + 2: beam_of_light(pt(x + f * .1, s, y, .4), pt(x + f * .1, s, y, Z - .4), .55, (f, 0, 0), "line", False)
        # Its edges: a bright rim ahead and above, a groove of light in the middle of it.
        def rim(p, q, mat, lit, w=t):
            """Between two of its corners (y, z), looking outward."""
            G = flat((x0, *p), (x1, *p), (x1, *q), (x0, *q)); n = np.cross(G(1, .5) - G(0, .5), G(.5, 1) - G(.5, 0)); l = math.dist(p, q); G = G if n @ np.array([0, (p[0] + q[0]) / 2 - c, (p[1] + q[1]) / 2 * 3]) > 0 else flat((x1, *p), (x0, *p), (x0, *q), (x1, *q)); n = unit(np.cross(G(1, .5) - G(0, .5), G(.5, 1) - G(.5, 0)))
            patch(G, "slate", 0, 0, 0, 2, 2, .01); k = 1 if b.FAR else max(1, round(l / (big * .8)))
            for i in range(k):
                for u0, u1 in ((0, .36), (.64, 1)): patch(part_of(G, u0, u1, i / k, (i + 1) / k), mat if isinstance(mat, str) else mat[i % len(mat)], .25, .06, .06)
            A, B_ = G(.5, .004), G(.5, .996); beam_of_light(A, B_, t * (.035 if lit else .02), n, "cold" if lit else "faint")
        rim((F_, 0), (F_ - Z, s * Z), "mirror", light); rim((R - Z, s * Z), (F_ - Z, s * Z), ("graph3", "graph", "graph3", "mirror2"), False)
        # (Behind it: a slot of white fire as high as itself.)
        G = lambda u, v, s=s: np.array([lerp(x0, x1, u), R - lerp(.04, .96, v) * Z, s * lerp(.04, .96, v) * Z]); G_ = G if s < 0 else (lambda u, v, G=G: G(1 - u, v)); patch(G_, "black", 0, 0, 0); k = 1 if b.FAR else max(4, round(Z / 5)); pane(part_of(G_, .22, .78, .05, .95), "line", .10)
        for i in range(k + 1 if not b.FAR else 0): v = i / k; q = G(.5, v); block(q[0], q[1] - .4, q[2], t * .96, 1.6, 1.0 if i % 4 else 2.4, "mirror2" if i % 4 == 0 else "gun2", .08)
        [bar_((x, R - .5, 0), (x, R - Z - .5, s * Z), t * .16, 1.6, "graph3", .1, (1, 0, 0)) for x in (x0 + t * .08, x1 - t * .08)]
        # (The inside of its window.)
        for p, q in (((a0, 0), (a0 - wz, s * wz)), ((a1, 0), (a1 - wz, s * wz)), ((a0 - wz, s * wz), (a1 - wz, s * wz))):
            G = flat((x0, *p), (x1, *p), (x1, *q), (x0, *q)); mid = np.array([m, (a0 + a1) / 2 - wz * .5, s * wz * .5]); n = np.cross(G(1, .5) - G(0, .5), G(.5, 1) - G(.5, 0)); G = G if n @ (mid - G(.5, .5)) > 0 else flat((x1, *p), (x0, *p), (x0, *q), (x1, *q)); patch(G, "mirror2", .1, .1, .05); n = unit(np.cross(G(1, .5) - G(0, .5), G(.5, 1) - G(.5, 0))); beam_of_light(G(.5, .03) + n * .15, G(.5, .97) + n * .15, min(.7, t * .07), n); k = 1 if b.FAR else max(2, round(math.dist(p, q) / 6)); [patch(part_of(G, u0, u0 + .3, i / k, (i + 1) / k), 'graph3' if (i + j) % 7 else 'mirror2', .3, .08, .1) for i in range(k) for j, u0 in enumerate((.06, .64))]
def great():
    L = [(0, 9, 376, 156), (21, 32, 318, 132), (42, 50.5, 256, 106), (59, 65, 196, 80)]; c = 40
    for k, (x0, x1, long, high) in enumerate(L):
        win = (-26, 34, high * .30); y0 = c - (376 - long) * .22 + 6
        if k == 0: arrow(-9, 9, long, high, c, win, 26, 5, (1, -1)); continue
        with at():
            for s in (1, -1): arrow(*((x0, x1) if s > 0 else (-x1, -x0)), long, high, y0, win, 26 - 4 * k, 4.6 - .5 * k, (s,) if not b.FAR else (s,), True)
    # What holds them together: bars straight through, each with its light.
    for z in (-1, 1):
        for y in (-150, -104, -58, 74, 120): 
            for s in (-1, 1):
                w = 62 if -110 < y < 100 else 40; h = 24 if w == 62 else 34
                bar_((s * 8, y, z * h), (s * w, y, z * h), 5, 5, "graph2", .3); beam_of_light((s * 9.4, y, z * h + 2.55), (s * w, y, z * h + 2.55), .35); beam_of_light((s * 9.4, y - 2.55, z * h), (s * w, y - 2.55, z * h), .22, (0, -1, 0), "faint")
                if not b.FAR: [bar_((s * 8, y + d, z * (h - 8)), (s * w, y + d, z * (h - 8)), .7, .7, "steel", .08) for d in (-3, 0, 3)]; [block(s * x, y, z * h, 1.6, 7.4, 7.4, "mirror2", .2) for x in ((20.4, 41.4, 58.4) if w == 62 else (20.4,))]
    # In the window: a cube of mirror, a smaller one in every face of it, and light in all its seams.
    for s in (-1, 1):
        with at(s * 0, -5, 0): pass
    with at(0, -8, 0, roll=45):
        for turn, tilt in ((0, 0), (90, 0), (180, 0), (270, 0), (0, 90), (0, -90)):
            with at(turn=turn, tilt=tilt):
                r = 14.2; P = flat((r, r, -r), (-r, r, -r), (-r, r, r), (r, r, r)); patch(P, "cold", 0, 0, 0)
                for i in range(2):
                    for j in range(2): Q = part_of(P, i / 2 + .02, i / 2 + .48, j / 2 + .02, j / 2 + .48); patch(Q, "mirror", 1.2, .3, 0); patch(part_of(Q, .25, .75, .25, .75), "mirror2", 1.9, .2, 0)
    # Along its back and its keel: masts in a row, each half as high as the last.
    for s in (-1, 1):
        for i, h in enumerate((26, 13, 6.5, 3.2)): bar_((0, -112 - 14 * i, s * 77), (0, -112 - 14 * i, s * (77 + h)), 1.6 * .8 ** i, 1.6 * .8 ** i, "mirror", .2, (1, 0, 0)); block(0, -112 - 14 * i, s * 78.6, 7 * .8 ** i, 7 * .8 ** i, 2, "graph3", .2); block(0, -112 - 14 * i, s * (77 + h), .8, .8, .8, "cold", .1)

# --- The trader: an abacus. Six rods between two heads, and on them its freight in beads of one measure; it is counted by where they stand.
def bead_(x, y, z, r, l, mat, lit):
    with at(x, y, z):
        s = 8; ring = lambda k, q: [(r * k * C(a), q, r * k * S(a)) for a in (np.linspace(0, T, s, endpoint=False) + T / 16)[::-1]]
        if b.FAR: loft([ring(.4, -l / 2), ring(1, -l * .1), ring(1, l * .1), ring(.4, l / 2)], mat, soft=10); return
        loft([ring(.30, -l * .50), ring(.44, -l * .50), ring(.97, -l * .12), ring(.97, l * .12), ring(.44, l * .50), ring(.30, l * .50)], "black", soft=10)
        A = np.linspace(0, T, s, endpoint=False) + T / 16; p = lambda k, a, q: np.array([r * k * C(a), q, r * k * S(a)])
        for i in range(s):
            a, e = A[i], A[i] + T / s
            for g in (-1, 1):
                Q = flat(p(.46, a, g * l * .49), p(.46, e, g * l * .49), p(1.0, e, g * l * .14), p(1.0, a, g * l * .14)); Q = Q if g > 0 else flat(p(.46, e, g * l * .49), p(.46, a, g * l * .49), p(1.0, a, g * l * .14), p(1.0, e, g * l * .14)); patch(Q, mat, .10, .05, .07); patch(part_of(Q, .24, .76, .42, .86), mat if i % 2 else "graph2", .17, .03, 0)
                if i % 2: patch(part_of(Q, .40, .60, .08, .30), "mirror2", .16, .02, 0)
            Q = flat(p(1, a, l * .12), p(1, e, l * .12), p(1, e, -l * .12), p(1, a, -l * .12)); patch(Q, "mirror2" if i % 2 else "graph3", .10, .03, .08); pane(part_of(Q, .12, .88, .42, .58), "line" if lit else "faint", .13)
        for g in (-1, 1): loft([ring(.36, g * l * .47), ring(.36, g * l * .54)][::g], "mirror2", soft=10)
def head(y, s, w, h, n=4):
    """What closes it at an end: slabs, each half as thick and a step smaller than the one before, light between them."""
    at_y, t = 0.0, 4.4
    for k in range(n):
        W, H = w * (1 - .16 * k), h * (1 - .16 * k)
        with at(0, y + s * at_y, 0, 0 if s > 0 else 180):
            block(0, t / 2, 0, W - .3, t, H - .3, "slate", .1); g = 2.4 - .3 * k
            for a in (-1, 1):
                field(flat((a * W / 2, 0 if a > 0 else t, -H / 2), (a * W / 2, t if a > 0 else 0, -H / 2), (a * W / 2, t if a > 0 else 0, H / 2), (a * W / 2, 0 if a > 0 else t, H / 2)), t, H, lambda u, v: g, .2, fine=2.4 * g / 2, under=False); field(flat((-W / 2 * a, 0, a * H / 2), (W / 2 * a, 0, a * H / 2), (W / 2 * a, t, a * H / 2), (-W / 2 * a, t, a * H / 2)), W, t, lambda u, v: g, .2, fine=2.4 * g / 2, under=False)
                for q in (-1, 1): bar_((a * W / 2, 0, q * H / 2), (a * W / 2, t, q * H / 2), .5, .5, "mirror", .08)
            r0 = 1 - .20 if k < n - 1 else 0
            for a, e in ((0, 1), (0, -1), (1, 0), (-1, 0)):  # the ledge that is left open round the next one
                inner = (.5 * (1 - .16 / (1 - .16 * k))) if k < n - 1 else 0; P = {(0, 1): flat((W / 2, t, inner * H), (-W / 2, t, inner * H), (-W / 2, t, H / 2), (W / 2, t, H / 2)), (0, -1): flat((W / 2, t, -H / 2), (-W / 2, t, -H / 2), (-W / 2, t, -inner * H), (W / 2, t, -inner * H)), (1, 0): flat((W / 2, t, -inner * H), (inner * W, t, -inner * H), (inner * W, t, inner * H), (W / 2, t, inner * H)), (-1, 0): flat((-inner * W, t, -inner * H), (-W / 2, t, -inner * H), (-W / 2, t, inner * H), (-inner * W, t, inner * H))}[(a, e)]
                if k < n - 1 or e: field(P, W if e else W / 2 - inner * W, H / 2 - inner * H if e else 2 * inner * H, lambda u, v: 3.0 if k == n - 1 else 5, .12, fine=0 if k < n - 1 else 3.4, under=False)
            if k < n - 1: block(0, t + .3, 0, W * .8, .8, H * .8, "cold", .02)
        at_y += t + .55; t *= .62
    return at_y
def trader():
    X, Z, y0, y1 = (-8.4, 0, 8.4), (-4.4, 4.4), -38, 38; w, h = 27, 19
    head(y1, 1, w, h); head(y0, -1, w, h, 2)
    for i, x in enumerate(X):
        for j, z in enumerate(Z):
            bar_((x, y0, z), (x, y1, z), .9, .9, "mirror", .2); [beam_of_light((x + .46 * a, y0, z + .46 * e), (x + .46 * a, y1, z + .46 * e), .10, (a, 0, e), "line", False) for a, e in ((0, 1), (0, -1), (1, 0), (-1, 0))]
            n = 11; stand = (5, 8, 3, 9, 6, 4)[i * 2 + j]; l = 5.2; free = (y1 - y0) - n * l - 2.4
            for k in range(n): y = y0 + 1.2 + l * (k + .5) + (free if k >= stand else 0); bead_(x, y, z, 3.95, l, ("graph", "graph3", "graph", "mirror2", "graph2", "graph")[(k * 5 + i * 3 + j) % 6] if (k + i * 4 + j * 7) % 13 != 5 else "oxide", (k + i + j) % 3 != 1)
    # (The frame round it: four bars at the corners, and hoops with straight sides where they are braced.)
    for a in (-1, 1):
        for e in (-1, 1):
            bar_((a * 13, y0, e * 9), (a * 13, y1, e * 9), 1.1, 1.1, "graph3", .15); beam_of_light((a * 13.56, y0 + 1, e * 9), (a * 13.56, y1 - 1, e * 9), .12, (a, 0, 0))
            if not b.FAR: [block(a * 13, y, e * 9, 1.7, 1.1, 1.7, "mirror2", .12) for y in np.arange(y0 + 4.75, y1, 9.5)]
    for y in (-19, 0, 19):
        for s in (-1, 1): bar_((s * 13, y, -9), (s * 13, y, 9), .7, 1.5, "graph2", .1, (1, 0, 0)); bar_((-13, y, s * 9), (13, y, s * 9), 1.5, .7, "graph2", .1); [block(x, y, s * 9, 1.2, 2.0, 1.2, "mirror2", .1) for x in X]
    [mouth(x, y0 - 9.4, z, 6.2, 6.2, 7, 2.4) for x in (-7.2, 0, 7.2) for z in (-3.7, 3.7)]
    for x, z, l in ((9, 5, 9), (9, -5, 4.5), (-9, 5, 4.5), (-9, -5, 2.2)): bar_((x, y1 + 6, z), (x, y1 + 11 + l, z), .24, .24, "mirror", .04); block(x, y1 + 11 + l, z, .3, .3, .3, "cold", .04)

# --- The police: a wedge that lies behind and stands ahead, plates of armour held off it, light in every gap.
def rule():
    y0, y1 = -18, 17; W = along((y0, 14.4), (y1, .5)); H = along((y0, 1.5), (y1, 5.6))
    P = lambda s, g, side: ((lambda u, v: (lambda y: np.array([s * (W(y) / 2 + g), y, lerp(-1, 1, u if s < 0 else 1 - u) * H(y) / 2]))(lerp(y0, y1, v))) if side else (lambda u, v: (lambda y: np.array([lerp(-1, 1, u if s > 0 else 1 - u) * W(y) / 2, y, s * (H(y) / 2 + g)]))(lerp(y0, y1, v))))
    core_ = lambda k: [[(sx * W(y) / 2 * k, y, sz * H(y) / 2 * k) for sx, sz in ((1, -1), (1, 1), (-1, 1), (-1, -1))] for y in (y0, y1 - .3)]; loft(core_(.93), "black", soft=10)
    for s in (-1, 1):
        # Above and below: two halves with a line between them, plates that grow finer as it narrows.
        for u0, u1 in ((0, .47), (.53, 1)): Q = part_of(P(s, .0, False), u0, u1, 0, 1); field(Q, 6.8, 35, lambda u, v: 1.0 if 11.4 < v < 13 or 18.4 < v < 19.6 or v < 1.6 else (1.9 if v > 22 else 3.4), .16, fine=1.6, under=False)
        q = P(s, .02, False); beam_of_light(q(.5, .01), q(.5, .985), .13, (0, 0, s)); R = P(s, 0, True)
        for u0, u1 in ((0, .44), (.56, 1)): field(part_of(R, u0, u1, 0, .995), 2.2, 35, lambda u, v: .8 if 3 < v < 4.5 or 17 < v < 18.6 or 30 < v < 31.5 else 2.3, .10, fine=1.2, under=False, th=.06)
        beam_of_light(R(.5, .02), R(.5, .97), .11, (s, 0, 0))
        # (Armour of mirror, held off by a hand's breadth, each half as long as the one behind it.)
        for x_ in (-1, 1):
            for a0, a1, i0, i1, up in ((.04, .30, .16, .90, .55), (.34, .50, .16, .86, .50), (.53, .62, .16, .80, .45)):
                F = lambda u, v, x_=x_, a0=a0, a1=a1, i0=i0, i1=i1, up=up: P(s, up, False)(.5 + x_ * s * lerp(i0, i1, u if x_ * s * s > 0 else 1 - u) / 2 * (1 if s > 0 else 1), lerp(a0, a1, v))
                n = np.cross(np.subtract(F(1, .5), F(0, .5)), np.subtract(F(.5, 1), F(.5, 0))); G = F if n[2] * s > 0 else (lambda u, v, F=F: F(1 - u, v)); patch(G, "mirror" if a0 > .3 else "graph3", .14, .05, .0); patch(lambda u, v, G=G: G(1 - u, v), "slate", -.02, 0, 0)
                [block(*(np.asarray(G(u, v)) - (0, 0, s * .26)), .5, .5, .5, "gun2", .05) for u in (.2, .8) for v in (.2, .8)]
                if not b.FAR and a0 < .3: [patch(part_of(G, .1, .9, .12 + .2 * i, .2 + .2 * i), "jet", .16, .01, 0) for i in range(4)]
    # Its brow: the standing edge, bright from top to bottom. Its stern: one long slot of fire.
    block(0, y1, 0, .62, .8, H(y1) + .5, "mirror", .12); beam_of_light((0, y1 + .42, -H(y1) / 2), (0, y1 + .42, H(y1) / 2), .12, (0, 1, 0)); [mouth(x, y0 - 1.4, 0, 3.3, 1.35, 6, 1.6) for x in (-5.25, -1.75, 1.75, 5.25)]
    for s in (-1, 1):
        # (At its sides a blade, set upright; under them what it stops others with.)
        bar_((s * 7.6, y0 - 2.4, 0), (s * 7.6, y0 + 11, 0), .5, 4.2, "graph", .1); [beam_of_light((s * 7.6, y0 - 2, k * 2.12), (s * 7.6, y0 + 10.6, k * 2.12), .10, (0, 0, k)) for k in (-1, 1)]; block(s * 7.6, y0 + 4, 0, .8, 7, 1.4, "mirror2", .1)
        [bar_((s * (7.6), y0 + 11, z), (s * 7.6, y0 + 11 + l, z), .22, .22, "mirror", .04) for z, l in ((1.4, 5), (0, 2.5), (-1.4, 5))]

# --- For people: thin square floors in a row, each turned a little against the one before, so that the whole of it winds.
def twisted(y0, y1, n, wide, turn, thick=.62, mats=("graph", "graph3", "graph", "graph2"), lights=True, start=0.0):
    pitch = (y1 - y0) / n
    for i in range(n):
        y = y0 + pitch * (i + .5); r = wide((i + .5) / n); t = pitch * thick
        if b.FAR and n > 16 and i % 2: continue
        with at(0, y, 0, roll=start + turn * i):
            block(0, 0, 0, 2 * r - .2, t * (2 if b.FAR and n > 16 else 1), 2 * r - .2, "graph2" if not b.FAR else mats[i % len(mats)], .1)
            if b.FAR: block(0, pitch / 2, 0, r * 1.5, pitch, r * 1.5, "faint", .05); continue
            block(0, pitch / 2, 0, r * 1.62, pitch * (1 - thick) + .1, r * 1.62, "black", .02); m = max(2, round(r * 2 / 4.2))
            for k in range(4):
                with at(roll=90 * k):
                    P = flat((-r, -t / 2, r), (r, -t / 2, r), (r, t / 2, r), (-r, t / 2, r))
                    for j in range(m): patch(part_of(P, j / m, (j + 1) / m, 0, 1), "mirror" if (i % 6 == 0) else mats[(i + j * (i % 3 == 0)) % len(mats)], .06, .06, .05)
                    # (Between two floors: people's lights, a row all round.)
                    if lights: slits(flat((-r * .81, t / 2 + .05, r * .815), (r * .81, t / 2 + .05, r * .815), (r * .81, pitch - t / 2 - .05, r * .815), (-r * .81, pitch - t / 2 - .05, r * .815)), max(3, round(r * 1.6 / 1.0)), .7)
                    bar_((r, -t / 2 - .02, r), (r, t / 2 + .02, r), .34 if r < 12 else .8, .34 if r < 12 else .8, "mirror", .05)
def cell():
    f = along((0, 3.0), (.12, 4.6), (.35, 6.6), (.6, 6.9), (.82, 5.6), (1, 3.0)); twisted(-25, 27, 26, f, 3.6)
    with at(roll=3.6 * 26): block(0, 28, 0, 4.6, 2, 4.6, "mirror", .2); [block(0, 29.4 + .9 * i, 0, 3.2 / 1.5 ** i, .5, 3.2 / 1.5 ** i, "graph3" if i % 2 else "cold", .04) for i in range(4)]; bar_((0, 32, 0), (0, 37, 0), .2, .2, "mirror", .04)
    block(0, -26, 0, 5.4, 2, 5.4, "mirror2", .2); mouth(0, -28.6, 0, 4.4, 4.4, 6, 2)
    # Four straight rails hold what winds: nothing bends but the sum of it.
    for a in (45, 135, 225, 315):
        with at(roll=a): bar_((0, -30, 10.6), (0, 24, 10.6), .8, .8, "graph3", .12); beam_of_light((0, -29.6, 11.02), (0, 23.6, 11.02), .11); [bar_((0, y, 4), (0, y, 10.6), .5, .5, "steel", .08, (0, 1, 0)) for y in (-23, 0, 21)]; [block(0, y, 10.6, 1.3, 1.3, 1.3, "mirror2", .12) for y in (-23, 0, 21)]

# --- The smallest: a cube in a cube.
def unit_():
    r, l = 4.6, 6.6; q, m = 2.3, 3.3; corner = [(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; outer = lambda c_: np.array([c_[0] * r, c_[1] * l, c_[2] * r])
    for i, c_ in enumerate(corner):
        for k in range(3):
            if c_[k] < 0: d = list(c_); d[k] = 1; bar_(outer(c_), outer(d), .62, .62, "mirror2" if k == 1 else "graph3", .1, (0, 0, 1) if k < 2 else (1, 0, 0))
        block(*outer(c_), 1.15, 1.15, 1.15, "mirror", .12); block(*(outer(c_) * 1.0 + np.array(c_) * (.0, .62, .0)), .5, .3, .5, "cold", .04); bar_(outer(c_) * .97, np.array([c_[0] * q, c_[1] * m, c_[2] * q]) * .96, .36, .36, "steel", .06)
    for s in (-1, 1): [beam_of_light((s * (r + .33), -l + .8, z * r), (s * (r + .33), l - .8, z * r), .07, (s, 0, 0)) for z in (-1, 1)]
    block(0, 0, 0, 2 * q, 2 * m, 2 * q, "slate", .1)
    for k in range(4):
        with at(roll=90 * k): field(flat((-q, -m, q), (q, -m, q), (q, m, q), (-q, m, q)), 2 * q, 2 * m, lambda u, v: .8 if abs(v - m) < 1.0 else 1.7, .14, fine=1.2, under=False, th=.05); [bar_((q, -m, q), (q, m, q), .26, .26, "mirror", .05)]; beam_of_light((0, -m * .9, q + .16), (0, m * .9, q + .16), .09)
    field(flat((q, m, -q), (-q, m, -q), (-q, m, q), (q, m, q)), 2 * q, 2 * q, lambda u, v: 1.2, .14, fine=1.4, under=False, th=.05); block(0, m + .2, 0, 1.3, .5, 1.3, "cold", .1); mouth(0, -m - 1.3, 0, 3.0, 3.0, 6, 1.4)

# --- The quay: a tower of the same square floors, winding once from its foot to its head; arms of exact halves at every berth.
def quay():
    with at(tilt=90): twisted(-150, 150, 48, along((0, 9.5), (.5, 12.5), (1, 9.5)), 7.5, .66); [block(0, s * (151 + 3.4 * i), 0, 17 / 1.35 ** i, 2.2, 17 / 1.35 ** i, "mirror2" if i % 2 else "graph3", .2) for s in (-1, 1) for i in range(5)]; [bar_((0, s * 164, 0), (0, s * 172, 0), .7, .7, "mirror", .1) for s in (-1, 1)]
    for z, s in ((-96, -1), (-32, 1), (32, -1), (96, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            for i, (w, y0_, y1_, t) in enumerate(((46, 12, 50, 3.2), (34, 9, 46, 1.6), (22, 6, 42, .8))):
                top = -17 - 5.2 * i + (0 if i == 0 else -1.0); P = flat((-w / 2, y0_, top), (w / 2, y0_, top), (w / 2, y1_, top), (-w / 2, y1_, top)); block(0, (y0_ + y1_) / 2, top - t / 2, w - .2, y1_ - y0_ - .2, t, "graph2", .1)
                if i == 0: field(P, w, y1_ - y0_, lambda u, v: 3 if abs(v - 20) < 3 or v < 5 else 9.5, .2, fine=4, under=False)
                D_ = lambda u, v, w=w, y0_=y0_, y1_=y1_, q=top - t: np.array([lerp(w / 2, -w / 2, u), lerp(y0_, y1_, v), q]); field(D_, w, y1_ - y0_, lambda u, v: 6 if i else 9.5, .2, fine=0, under=False)
                for a, q, n in (((-w / 2, y1_), (w / 2, y1_), (0, 1, 0)), ((-w / 2, y0_), (-w / 2, y1_), (-1, 0, 0)), ((w / 2, y0_), (w / 2, y1_), (1, 0, 0))): beam_of_light(np.array([*a, top - t / 2]) + np.array(n) * .02, np.array([*q, top - t / 2]) + np.array(n) * .02, .34 / 1.4 ** i, n); bar_((*a, top), (*q, top), .5, .5, "mirror", .1)
                if i: [block(x, y, top + 2.6, 1.6, 1.6, 5.2, "gun2", .1) for x in (-w / 2 + 3, w / 2 - 3) for y in (y0_ + 4, y1_ - 4)]
            for x in (-17, 17): bar_((x, 14, -17), (x, 14, 14), 1.8, 1.8, "graph3", .2, (0, 1, 0)); beam_of_light((x, 14.95, -16), (x, 14.95, 13), .2, (0, 1, 0)); [bar_((x, 14, h), (x, 17.4, h), .5, .5, "steel", .08) for h in (-9, 0, 9)]; bar_((x, 14, 12), (0, 8, 12), 1.2, 1.2, "graph2", .1); block(x, 14, 14.4, 2.6, 2.6, .8, "mirror2", .1)
WH = (.74, .90, 1)
ALL = {"great": (great, 440, 440, [(x, y - Z * k, g * Z * k, r) for x, y, Z, r in ((0, -149, 78, 5), (26.5, -127, 66, 4), (46, -109, 53, 3), (62, -92, 40, 2)) for k in (.3, .7) for g in (-1, 1)], [(0, -8, 0, 24, WH)] + [(s * 38, y, 0, 14, WH) for s in (-1, 1) for y in (-80, 96)]), "bar": (trader, 108, 108, [(x, -48, z, 1.8) for x in (0, 7.2) for z in (-3.7, 3.7)], [(s * 9, y, 0, 6, WH) for s in (-1, 1) for y in (-18, 18)]), "rule": (rule, 38, 38, [(1.75, -19.6, 0, .6), (5.25, -19.6, 0, .6)], [(0, 17.6, 0, 1.6, WH)]),
    "cell": (cell, 66, 66, [(0, -29, 0, 1.5)], [(0, y, 0, 7, WH) for y in (-14, 12)]), "unit": (unit_, 15, 15, [(0, -4.8, 0, .9)], [(0, 0, 0, 3, WH)]), "quay": (quay, 344, 344, [], [(0, s * 34, z - 19, 8, WH) for z, s in ((-96, -1), (-32, 1), (32, -1), (96, 1))])}
if __name__ == "__main__":
    for name, (make, metres, long, engines, *lights) in ALL.items():
        if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name): continue
        ship(f"ordin-{name}", make, metres, long, sys.argv[1], (.66, .86, 1), engines, lights[0] if lights else (), (.5, .7, .9), reach=min(10, max(1.2, metres * .05)), forged=True, blades=True, seams=.10)
