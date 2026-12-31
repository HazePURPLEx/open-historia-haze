"""The Ordin's traffic (bare metal, straight, no windows, everything at its measure) and the Ouranth's (a handful of great hoops without a seam).
python plain.py <public/space-age/fleet-ships> [which] [quick]"""
import sys; from hullwork import *
b.MATS.update({"bare": ((.50, .52, .54), .38, .6, 0, .05), "bare2": ((.43, .45, .47), .42, .6, 0, .05), "dim": ((.27, .285, .30), .46, .5, 0, .06), "deep": ((.12, .125, .135), .5, .4, 0, .1), "black": ((.03, .032, .036), .6, .3, 0, 0), "cold": ((.80, .93, 1), .4, 0, 1, 0), "code": ((.55, .80, 1), .4, 0, .7, .1), "stamp": ((0, 0, 0), .5, .1, 0, 0), "steel": ((.60, .62, .64), .3, .8, 0, .04), "burnt": ((.30, .31, .33), .35, .85, 0, .1), "slate": ((.24, .25, .27), .46, .5, 0, .06),
    "beam": ((.40, .42, .45), .48, .22, 0, .07), "slit": ((.60, .82, 1), .4, 0, .72, 0), "wall": ((.29, .305, .33), .55, .15, 0, .06), "blued": ((.41, .48, .56), .40, .40, 0, .06), "dun": ((.56, .53, .48), .46, .35, 0, .07)})
def slab_(x0, x1, y0, y1, z0, z1, size=2.0, mats=("bare", "bare", "bare2"), sides="tbrlfa", ch=.12, open_=""): armoured(x0, x1, y0, y1, z0, z1, mats, size, sides, .05, open_, nu=2, nv=2, steps=.0, uneven=0)
def line_of_light(a, q, w=.05, up=(0, 0, 1), mat="cold"):
    a, q = np.asarray(a, float), np.asarray(q, float); s = unit(np.cross(q - a, up)) * w; patch(flat(a + s, a - s, q - s, q + s), mat, .03, .005, 0)
def drive(x, y, z, w, h):
    """Its engine: a square mouth with a grid in it."""
    block(x, y + .5, z, w, 1.0, h, "dim", .08); block(x, y + .02, z, w * .86, .2, h * .86, "black", .02)
    if not b.FAR: [block(x - w * .4 + w * .8 * i / 6, y - .06, z, .05, .16, h * .84, "steel", .01) for i in range(7)]; [block(x, y - .04, z - h * .4 + h * .8 * i / 4, w * .84, .14, .05, "steel", .01) for i in range(5)]
    pane(flat((x - w * .4, y - .0, z - h * .4), (x + w * .4, y - .0, z - h * .4), (x + w * .4, y - .0, z + h * .4), (x - w * .4, y - .0, z + h * .4)), "code", .1)
def windows_(a, q, n, w=.30, h=.13, up=(0, 0, 1), out=(1, 0, 0), seed=0):
    """A row of narrow lights in a groove, some of them dark."""
    a, q, up, out = (np.asarray(k, float) for k in (a, q, up, out)); way = unit(q - a); long = np.linalg.norm(q - a); F = lambda m, l, t, d: (lambda c: flat(*[c + way * x * l + up * z * t + out * d for x, z in (((-1, -1), (1, -1), (1, 1), (-1, 1)) if np.cross(way, up) @ out > 0 else ((1, -1), (-1, -1), (-1, 1), (1, 1)))]))(a + (q - a) * m)
    if b.FAR: pane(F(.5, long / 2, h * .8, .03), "code"); return
    patch(F(.5, long / 2 + .12, h * 2.1, 0), "black", .03, .01, 0); [patch(lambda u, v, s=s: F(.5, long / 2 + .16, .05, .02)(u, v) + up * s * h * 2.1, "steel", .06, .01, 0) for s in (-1, 1)]
    for i in range(n): patch(F((i + .5) / n, w / 2 + .05, h * 1.35, .02), "dim", .035, .01, 0); pane(F((i + .5) / n, w / 2, h, .055), "black" if (i * 7 + seed * 5) % 9 in (2, 5) else "slit", .012)
def beam(x, y, z, w, l, h, mat="beam", many=5, ch=.02):
    """A long one in pieces, so that its middle knows it lies open where its ends are covered."""
    w_ = np.array([w, l, h]); k = int(np.argmax(w_)); step = np.zeros(3); step[k] = w_[k] / many; size = w_.astype(float); size[k] = w_[k] / many; [block(*(np.array([x, y, z]) + step * (i - (many - 1) / 2)), *size, mat, ch) for i in range(many)]
def crate(x, y, z, kind, n):
    """What a carrier carries: always the same measure (3.2 by 4 by 3.2), held at its corners. 0 a box with folded walls, 1 a box with fields and a lid, 2 a tank in a cage."""
    sx, sz = np.sign(x), np.sign(z); h, l = 1.6, 2.0; mats = (("bare", "wall"), ("blued", "wall"), ("bare2", "wall"), ("dun", "wall"))[(n * 5 + n // 4) % 4]
    if b.FAR: block(x, y, z, 3.2, 4, 3.2, mats[0], .05); return
    for a in (-1, 1):
        for c_ in (-1, 1):
            beam(x + a * 1.48, y, z + c_ * 1.48, .22, 4.0, .22, many=3); [block(x + a * 1.47, y + s * 1.86, z + c_ * 1.47, .34, .34, .34, "steel", .05) for s in (-1, 1)]
    if kind == 2:
        with at(x, y, z):
            turned([(.05, -1.95), (.75, -1.9), (1.22, -1.62), (1.38, -1.3), (1.38, 1.3), (1.22, 1.62), (.75, 1.9), (.05, 1.95)], mats[0], sides=22); [turned([(1.38, q - .09), (1.47, q - .07), (1.47, q + .07), (1.38, q + .09)], "steel", sides=22) for q in (-1.25, -.42, .42, 1.25)]
            for s in (-1, 1): block(0, s * 1.86, 0, 2.9, .12, .16, "beam", .02); block(0, s * 1.86, 0, .16, .12, 2.9, "beam", .02)
        block(x + sx * 1.42, y + .1, z, .10, 1.2, .5, "dim", .02); pipe([(x + sx * 1.50, y - 1.8, z + sz * .9), (x + sx * 1.50, y + .2, z + sz * .9), (x + sx * 1.44, y + .5, z + sz * .3)], .06, "burnt"); pane(flat(*[(x + sx * 1.48, y + .1 + p * sx, z + q) for p, q in ((-.35, -.05), (.35, -.05), (.35, .05), (-.35, .05))]), "cold", .01); return
    block(x, y, z, 2.76, 3.80, 2.76, mats[1], .04)
    with at(x, y, z): turned_over(lambda k: patch(flat((-1.42, -1.9, 1.38), (1.42, -1.9, 1.38), (1.42, 1.9, 1.38), (-1.42, 1.9, 1.38)), mats[1], .05, .02, 0, 4, 5, deep=0))
    for t in (-1, 1): patch(flat(*[(x + p * t, y + t * 1.88, z + q) for p, q in ((1.3, -1.3), (-1.3, -1.3), (-1.3, 1.3), (1.3, 1.3))]), mats[1], .05, .02, 0, 3, 3, deep=0)
    for o, e, s in (((sx, 0, 0), (0, 0, 1), sx), ((0, 0, sz), (1, 0, 0), -sz)):
        o, e = np.array(o, float), np.array(e, float); mid = np.array([x, y, z]); W = lambda y0, y1, e0, e1, d=0.0: (lambda q: flat(*(q if s > 0 else (q[1], q[0], q[3], q[2]))))([mid + o * (1.43 + d) + (0, t, 0) + e * w for t, w in ((y0, e0), (y1, e0), (y1, e1), (y0, e1))])
        if kind == 0:
            for i in range(9): q = -1.66 + i * .37; patch(W(q, q + .22, -1.30, 1.30), mats[(i * 5 + n) % 7 == 0], .11, .05, 0, deep=.0)
            patch(W(-1.70, 1.62, -.09, .09, .06), "steel", .08, .02, 0)
        else:
            for i in range(3):
                for j in (0, 1): a0, c0 = -1.72 + i * 1.16, -1.32 + j * 1.34; patch(W(a0, a0 + 1.10, c0, c0 + 1.28), mats[0] if (i + j + n) % 3 else "bare2", .07, .03, 0, deep=0); patch(W(a0 + .2, a0 + .9, c0 + .2, c0 + 1.08, .05), mats[1], .06, .03, 0, deep=0); block(*(mid + o * 1.56 + (0, a0 + .55, 0) + e * (c0 + .64)), *(np.abs(o) * .10 + np.array([0, .5, 0]) + np.abs(e) * .06), "steel", .01)
        # (Its number, and a light that says it is well.)
        if (n + (s > 0)) % 3 == 0: patch(W(-1.45, -.35, .35, .95, .115), "stamp", .015, .004, 0, deep=0)
        pane(W(1.40, 1.62, 1.02, 1.12, .125), "cold" if n % 5 else "code", .02)
def frame(y, light):
    """One of its frames: two beams on every side with struts between them, plates over the corners, and claws that hold the crates."""
    for s in (-1, 1):
        if b.FAR: block(s * 4.3, y, 0, .4, .4, 9.0, "beam", .04); block(0, y, s * 4.3, 9.0, .4, .4, "beam", .04); continue
        for d in (-.17, .17): beam(s * 4.38, y + d, 0, .30, .10, 8.6, many=7); beam(0, y + d, s * 4.38, 8.6, .10, .30, many=7)
        for k in np.arange(-3.6, 3.7, 1.2): block(s * 4.38, y, k, .16, .26, .10, "steel", .01); block(k, y, s * 4.38, .10, .26, .16, "steel", .01)
        for t in (-1, 1): block(s * 4.36, y, t * 4.36, .56, .60, .56, "dim", .08); block(s * 4.36, y, t * 4.66, .22, .30, .06, "steel", .02); pane(flat(*[(s * 4.645, y + p * s, t * 4.36 + q) for p, q in ((-.05, -.17), (.05, -.17), (.05, .17), (-.05, .17))]), "cold" if light else "black", .01); [block(s * 4.22, y + g * .30, t * k, .22, .16, .5, "steel", .03) for g in (-1, 1) for k in (1.35, 3.6)]; [block(t * k, y + g * .30, s * 4.22, .5, .16, .22, "steel", .03) for g in (-1, 1) for k in (1.35, 3.6)]
        beam(s * 2.5, y, 0, 3.6, .22, .34, many=3); beam(0, y, s * 2.5, .34, .22, 3.6, many=3)
        for t in (-1, 1): pipe([(s * .7, y, t * .7), (s * 2.6, y, t * 2.6), (s * 4.2, y, t * 4.2)], .09, "burnt")
def fins(x0, x1, y0, y1, z, up, n):
    """Thin plates in a row, where it gives off its heat."""
    [block((x0 + x1) / 2, y0 + (y1 - y0) * (i + .5) / n, z + up * .16, x1 - x0, (y1 - y0) / n * .28, .34, "burnt" if i % 3 else "steel", .01) for i in range(n if not b.FAR else 2)]
def turned_over(f):
    """The same on all four sides."""
    for a in (0, 90, 180, 270):
        with at(roll=a): f(a // 90)
def bar():
    """A carrier: a keel with a frame at every measure, and in each of its places something of the same size."""
    slab_(-.8, .8, -17, 15, -.8, .8, 1.2); [line_of_light((s * .4, -16.6, .87), (s * .4, 14.6, .87), .04) for s in (-1, 1)]
    if not b.FAR: [pipe([(s * 1.02, -15, t * .5), (s * 1.02, -4, t * .5), (s * 1.12, 3, t * .5), (s * 1.02, 14.6, t * .5)], .13, m) for s in (-1, 1) for t, m in ((-1, "burnt"), (1, "steel"))]; [block(s * 1.0, y, 0, .36, .3, 1.5, "beam", .04) for y in np.arange(-13, 14, 2.25) for s in (-1, 1)]
    for i, y in enumerate(np.arange(-14, 13, 4.5)):
        for j, (x, z) in enumerate(((2.62, 2.62), (-2.62, 2.62), (2.62, -2.62), (-2.62, -2.62))): n = i * 4 + j; crate(x, y + 2.08, z, (0, 1, 0, 2, 1, 0, 0, 2, 1, 0, 1)[(n * 3 + j) % 11], n)
        if i % 2 == 0 and not b.FAR: turned_over(lambda k: line_of_light((-.95, y + .4, 4.12), (-.95, y + 3.7, 4.12), .05, mat="code"))
    [frame(y, i % 2 == 0) for i, y in enumerate(np.arange(-14.2, 14, 4.5))]; [pipe([(s * 4.42, -14.2, t * 4.42), (s * 4.42, 0, t * 4.42), (s * 4.42, 12.8, t * 4.42)], .13, "steel") for s in (-1, 1) for t in (-1, 1)]
    # Its head: steps that go in, each with its row of lights, and a face with a deep eye that measures.
    slab_(-3.4, 3.4, 13.6, 15.4, -3.4, 3.4, 1.7); slab_(-2.7, 2.7, 15.4, 17.2, -2.7, 2.7, 1.35); slab_(-1.8, 1.8, 17.2, 18.4, -1.8, 1.8, 1.2)
    def side(k):
        windows_((-2.9, 14.9, 3.46), (2.9, 14.9, 3.46), 13, .34, .055, (0, 1, 0), (0, 0, 1), k); windows_((-2.2, 16.1, 2.76), (2.2, 16.1, 2.76), 10, .34, .055, (0, 1, 0), (0, 0, 1), k + 3); windows_((-2.2, 16.75, 2.76), (2.2, 16.75, 2.76), 10, .34, .055, (0, 1, 0), (0, 0, 1), k + 6)
        if b.FAR: return
        [block(q, 14.2, 3.5, .5, .5, .22, "dim", .05) for q in (-2.4, 0, 2.4)]; [block(q, 15.55, 2.85, .3, .22, .5, "beam", .04) for q in np.arange(-2.4, 2.5, .8)]; [block(q, 17.8, 1.86, .10, .9, .16, "steel", .02) for q in np.arange(-1.5, 1.6, .5)]; block(0, 13.62, 3.0, 4.6, .3, .9, "beam", .05)
        patch(flat((.9, 18.42, .55), (-.9, 18.42, .55), (-1.5, 18.42, 1.5), (1.5, 18.42, 1.5)), "dim", .10, .03, 0); pipe([(2.2, 16.2, 2.2), (3.0, 17.2, 3.0), (3.0, 20.2, 3.0)] if k in (0, 2) else [(2.5, 15.5, 2.5), (2.7, 16.2, 2.7), (2.7, 17.4, 2.7)], .06, "steel")
    turned_over(side)
    with at(0, 18.42, 0): turned([(.82, .20), (.80, .02), (.60, -.02), (.55, .02)], "steel", sides=8 if b.FAR else 28); turned([(.55, .03), (.30, .02), (.02, .02)], "cold", sides=8 if b.FAR else 20); turned([(1.0, .0), (1.0, .28), (.84, .30), (.82, .18)], "dim", sides=8 if b.FAR else 28)
    # Its stern: what gives off heat on all four sides, pipes, and the mouths, black from their fire.
    slab_(-3.5, 3.5, -18.2, -14.9, -3.5, 3.5, 1.75, ("bare2", "dim", "burnt"))
    def heat(k):
        for s in (-1, 1): fins(s * 1.75 - 1.25, s * 1.75 + 1.25, -17.9, -15.9, 3.56, 1, 13)
        if b.FAR: return
        windows_((-2.9, -15.35, 3.56), (2.9, -15.35, 3.56), 12, .34, .055, (0, 1, 0), (0, 0, 1), k + 1); block(0, -16.9, 3.62, .5, 2.4, .24, "beam", .05); [pipe([(s * .42, -15.6, 3.66), (s * .42, -17.6, 3.66), (s * .8, -18.3, 3.4), (s * .9, -18.8, 2.9)], .09, "burnt") for s in (-1, 1)]; [block(s * 3.3, -16.6, 3.3, .5, 3.0, .5, "beam", .08) for s in (1,)]
    turned_over(heat)
    for x in (-1.72, 1.72):
        for z in (-1.72, 1.72): drive(x, -19.1, z, 2.75, 2.75); [block(x + s * 1.42, -19.3, z, .16, 1.7, 2.9, "burnt", .03) for s in (-1, 1)] if not b.FAR else 0; [block(x, -19.3, z + s * 1.42, 2.9, 1.7, .16, "burnt", .03) for s in (-1, 1)] if not b.FAR else 0
def cell():
    """What brings their folk up and down: a hexagon drawn out, lit only along its edges."""
    P = [(3.0 * math.cos(a), 1.9 * math.sin(a)) for a in np.radians(np.arange(0, 360, 60))]
    for i in range(6): (x0, z0), (x1, z1) = P[i], P[(i + 1) % 6]; q = flat((x1, -10, z1), (x0, -10, z0), (x0, 8, z0), (x1, 8, z1)); clad(q, ("bare", "bare", "bare2"), 2, 8, .07, uneven=0, steps=0); r = flat((x1, 8, z1), (x0, 8, z0), (x0 * .42, 12, z0 * .42), (x1 * .42, 12, z1 * .42)); clad(r, ("bare2", "bare"), 2, 2, .07, uneven=0, steps=0); pipe([(x0 * 1.02, -10, z0 * 1.02), (x0 * 1.02, 8, z0 * 1.02), (x0 * .44, 12, z0 * .44)], .10, "cold" if i in (0, 3) else "steel", 6)
    loft([[(x * .42, 12.02, z * .42) for x, z in P][::-1], [(x * .3, 12.03, z * .3) for x, z in P][::-1]], "deep"); [drive(x, -11, 0, 1.7, 1.7) for x in (-1.3, 1.3)]; loft([[(x * .98, -10.02, z * .98) for x, z in P[::-1]], [(x * .98, -9.9, z * .98) for x, z in P[::-1]]], "dim")
    for y in (-7, -1, 5): [block((P[i][0] + P[(i + 1) % 6][0]) / 2 * 1.02, y, (P[i][1] + P[(i + 1) % 6][1]) / 2 * 1.05, .5, .5, .22, "dim", .04) for i in range(6)]
    block(0, 3, 1.75, 1.6, 2.6, .12, "stamp", .01)
def unit_():
    """One of them, going to its work: a wedge with one line of light."""
    q = [(-1.6, -4, 0), (1.6, -4, 0), (0, 5, 0)]; V = [(-1.7, -4, -.5), (1.7, -4, -.5), (1.7, -4, .5), (-1.7, -4, .5), (-.12, 5.2, -.08), (.12, 5.2, -.08), (.12, 5.2, .08), (-.12, 5.2, .08)]; clad(flat(V[3], V[2], V[6], V[7]), ("bare", "bare2"), 2, 5, .05, uneven=0, steps=0); clad(flat(V[1], V[0], V[4], V[5]), ("bare2", "dim"), 2, 5, .05, uneven=0, steps=0); clad(flat(V[2], V[1], V[5], V[6]), "dim", 1, 5, .04, uneven=0, steps=0); clad(flat(V[0], V[3], V[7], V[4]), "dim", 1, 5, .04, uneven=0, steps=0)
    line_of_light((0, -3.4, .54), (0, 3.6, .24), .05); slab_(-.55, .55, -3.2, .2, .45, .95, .8); drive(0, -4.8, 0, 2.6, .8); [slab_(s * 1.9 - .16, s * 1.9 + .16, -4.6, -.6, -1.1, 1.1, 1.2) for s in (-1, 1)]; [line_of_light((s * 1.9, -4.4, 1.17), (s * 1.9, -.8, 1.17), .04, mat="code") for s in (-1, 1)]
def rule():
    """Those who keep order: three blades set at a third of a turn, and one white eye."""
    for a in (90, 210, 330):
        with at(roll=a): A, B_, C, D = (1.0, -5, 0), (4.4, -4, 0), (3.6, 1.5, 0), (1.0, 6, 0); clad(flat((1.0, -5, .22), (4.4, -4, .10), (3.6, 1.5, .10), (.9, 6, .16)), ("bare", "bare2"), 3, 4, .05, base="black", uneven=0, steps=0); clad(flat((4.4, -4, -.10), (1.0, -5, -.22), (.9, 6, -.16), (3.6, 1.5, -.10)), ("bare2", "dim"), 3, 4, .05, base="black", uneven=0, steps=0); pipe([(4.42, -4.1, 0), (3.62, 1.5, 0), (.9, 6.2, 0)], .11, "cold", 6); block(4.42, -4.6, 0, .4, 1.9, .5, "dim", .05)
    turned([(.5, 7.4), (.95, 6.4), (1.15, 4), (1.2, -4.6), (.9, -5.4)][::-1], "bare", sides=6, soft=20); turned([(.01, 7.5), (.48, 7.42)][::-1], "cold", sides=12); drive(0, -6.2, 0, 1.4, 1.4)
def quay():
    """A column of one measure with four shelves at theirs. In half lengths of the game: berths at -30, -10, 10 and 30, ten to one side or the other."""
    slab_(-2.0, 2.0, -2.0, 2.0, -46, 46, 4.0); [slab_(x - .5, x + .5, y - .5, y + .5, -44, 44, 5.5, ("dim", "deep")) for x in (-2.6, 2.6) for y in (-2.6, 2.6)]
    for x, y, up in ((2.12, 0, (1, 0, 0)), (-2.12, 0, (1, 0, 0)), (0, 2.12, (0, 1, 0)), (0, -2.12, (0, 1, 0))): line_of_light((x, y, -43), (x, y, 43), .14, up); line_of_light((x, y, 43), (x, y, -43), .14, up)
    for z in np.arange(-40, 41, 10): slab_(-3.4, 3.4, -3.4, 3.4, z - .5, z + .5, 3.4)
    for z, s in ((-30, -1), (-10, 1), (10, -1), (30, 1)):
        with at(0, 0, z, 0 if s > 0 else 180):
            low = -6.2; slab_(-13, 13, 5.6, 14.4, low - .8, low, 3.0); slab_(-1.8, 1.8, 2.0, 5.6, low - .8, low, 2.0); [line_of_light((-12.6, y, low + .06), (12.6, y, low + .06), .10, mat="cold") for y in (6.2, 13.8)]; [block(x, y, low + .5, .9, .9, 1.0, "dim", .06) for x in np.arange(-10.8, 11, 5.4) for y in (6.9, 13.1)]
            slab_(-12.6, 12.6, 2.6, 3.3, -3.4, 3.4, 2.8, ("bare2", "dim")); block(0, 3.3, 0, 8, .1, 1.2, "stamp", .01)

# --- The Ouranth.
WHITE, GOLD = (.86, .845, .81), (.86, .64, .28)
def torus(R, r, look, at_=(0, 0, 0), axis="y", squash=1.0, nu=20, nv=96, twist=0):
    def P(u, v): a, t = u * 2 * math.pi, v * 2 * math.pi; q = R + r * math.cos(a) * (1 + twist * math.sin(3 * t)); z = r * squash * math.sin(a); return np.array(at_) + (np.array([math.sin(t) * q, z, math.cos(t) * q]) if axis == "y" else np.array([math.sin(t) * q, math.cos(t) * q, z]))
    skin(P, nu, nv, look, True, heart=lambda v: np.array(at_) + (np.array([math.sin(v * 6.28318) * R, 0, math.cos(v * 6.28318) * R]) if axis == "y" else np.array([math.sin(v * 6.28318) * R, math.cos(v * 6.28318) * R, 0])), plain=True)
def pearl(lines=(0,)):
    """White without a seam, with hair-thin lines of gold in it that carry a little light."""
    def look(u, v, p):
        k = max((1 - smoothly(.012, .03, abs((u - q + .5) % 1 - .5)) for q in lines), default=0); c = mixed(mixed(WHITE, (.80, .82, .88), noise(p, .25) * .5), GOLD, k); return (*c, .22 + .1 * k, .08 + .75 * k, .03 + .10 * k)
    return look
def hoop_ship():
    """Two hoops, one in the other, and in the middle a light that somebody is."""
    torus(12, .95, pearl((.5, .02)), squash=2.2, nv=120); torus(7.6, .55, pearl((.5,)), (0, 2.2, 0), squash=2.6, nv=96); torus(4.4, .30, pearl((.5,)), (0, 4.0, 0), squash=3.0, nv=72)
    for a in np.radians((90, 210, 330)): p = lambda r, y: (math.sin(a) * r, y, math.cos(a) * r); limb([p(11.4, -.6), p(9.6, .9), p(7.8, 1.8)], lambda t: (.34 - .1 * t, .7 - .2 * t), pearl((.25,)), (0, 1, 0), 10, 14); limb([p(7.3, 2.4), p(5.8, 3.2), p(4.5, 3.8)], lambda t: (.2, .45 - .15 * t), pearl((.25,)), (0, 1, 0), 10, 12); limb([p(12.6, .6), p(13.6, -3), p(13.0, -8.5)], spindle(.32, .7, .3), pearl((.25,)), (0, 1, 0), 10, 18)
    [torus(q, .07, pearl(()), (0, 4.2, 0), x, nv=40, nu=8) for q, x in ((1.5, 'y'), (1.7, 'z'))]; bead(0, 4.2, 0, 1.0, (1, .90, .70), 1, 12); [bead(math.sin(a) * 7.6, 2.2 + 1.5, math.cos(a) * 7.6, .10, (1, .84, .55), 1) for a in np.linspace(0, 6.2832, 13)[:-1]]
def thought():
    """The least of theirs: a leaf of white round a light."""
    for a in (90, 210, 330):
        with at(roll=a): limb([(.7, -3.4, 0), (1.7, -.6, 0), (1.1, 2.4, 0), (.15, 4.4, 0)], spindle(.75, .20, .4), pearl((0, .5)), (0, 0, 1), 14, 26)
    bead(0, .4, 0, .4, (1, .90, .68), 1, 10); torus(1.5, .07, pearl(()), (0, -1.6, 0), nv=48, nu=8)

ORDIN = {"bar": (bar, 116, 37, [(1.72, -19.2, 1.72, .85), (1.72, -19.2, -1.72, .85)]), "cell": (cell, 58, 23, [(1.3, -10.6, 0, .6)]), "unit": (unit_, 24, 10.4, [(0, -4.4, 0, .5)]), "rule": (rule, 36, 14, [(0, -5.8, 0, .5)]), "quay": (quay, 296, 92, [])}
OURANTH = {"hoop": (hoop_ship, 150, 27, [], [(0, 4.2, 0, 3.4, (1, .72, .36))]), "thought": (thought, 26, 8, [], [(0, .4, 0, 1.3, (1, .72, .36))])}
if __name__ == "__main__":
    for people, all_ in (("ordin", ORDIN), ("ouranth", OURANTH)):
        for name, (make, metres, long, engines, *lights) in all_.items():
            if len(sys.argv) > 2 and sys.argv[2] not in ("quick", "all", name, people): continue
            fire = (.62, .85, 1) if people == "ordin" else (1, .86, .6); ship(f"{people}-{name}", make, metres, long, sys.argv[1], fire, engines, lights[0] if lights else (), (.4, .6, .8) if people == "ordin" else (.9, .7, .4), **({} if people == "ordin" else {"smooth": True, "forged": False}))
