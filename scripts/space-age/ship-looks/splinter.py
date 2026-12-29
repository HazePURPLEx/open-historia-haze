"""The Splinter, built plate by plate over the lines it always had (fly/ships.js): four long blades that shut into one splinter and open round a burning core, four short ones behind round its engine. Dark plates over darker works, orange along every edge.
python splinter.py <out folder> [quick]     gives splinter.bin, read by src/Game/Space/fly/found.js. One blade is in it, a piece of its own (3), set `ASIDE` above the ship: the game puts it there four times and turns it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import build as b, cruiser as c
import kestrel as k
from raptor import sized
from kestrel import DARK, lamp, shell, skin
from build import at, twice, flat, block, loft, glow, works, slab, patch, part_of, pipe, hoop, turned
M = b.METRES; ASIDE = 12.8
b.MATS["night"] = ((.35, .365, .40), .34, .25, 0, .10); b.MATS["night2"] = ((.43, .445, .48), .38, .2, 0, .08); b.ROLES.update(night=1, night2=1); NIGHT = ("night",) * 5 + ("night2",)
half = lambda t: (.012 + .3 * ((t / .84) ** .9 if t < .84 else 1 - (t - .84) / .16 * .45)) * M
thick = lambda t: (.012 + .1 * np.sin(min(1, t * 1.25) * 1.57) * (1 - (t - .86) / .14 * .6 if t > .86 else 1)) * M

def blade(long, ts, wide=1.0, tall=1.0, lift=lambda t: 0.0, big=True):
    """Its foot at 0, its tip at y `long` (behind when that is less than nothing), its back up. `ts`: where its plates part, 0 at the tip."""
    way = 1 if long > 0 else -1; Y = lambda t: long * (1 - t)
    def ring(t, grow=0.0):
        w, h, z, e = half(t) * wide + grow, thick(t) * tall + grow, lift(t), min(.05, half(t) * .3); q = [(w, z - e), (w, z + e), (w * .46, z + h), (-w * .46, z + h), (-w, z + e), (-w, z - e), (-w * .7, z - .3 * h - e), (w * .7, z - .3 * h - e)]
        return [(x, Y(t), z_) for x, z_ in q]
    face = lambda A, B, j: flat(*[np.array(q) for q in (A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j])])
    R = [ring(t) for t in ts]; L = R if way > 0 else R[::-1]
    def how(i, j, P, long_):
        n = i if way > 0 else len(ts) - 2 - i; t = (ts[n] + ts[n + 1]) / 2
        if j in (0, 4): return
        elif j == 2 and big and .34 < t < .86:
            [skin(part_of(P, u0, u1, 0, 1), NIGHT, long_, 1.3) for u0, u1 in ((0, .30), (.70, 1))]; works(part_of(P, .33, .67, .02, .98), .34)
        elif j == 2: skin(P, NIGHT, long_, 1.2, 2 if t > .3 and big else 1, .045)
        elif j in (1, 3): skin(P, NIGHT, long_, 1.35, 1, .045)
        elif j == 6 and t > .26: works(part_of(P, .12, .88, .02, .98), .42 if big else .3)
        else: skin(P, DARK, long_, 1.1, 1, .035)
    shell(L, how, .93)
    # Its two edges, a rail of orange along each, parted where its plates are.
    for s in (-1, 1):
        for t0, t1 in zip(ts, ts[1:]):
            g = .012 * way; row = [[(s * half(t) * wide + x, Y(t) + d, lift(t) + z) for x, z in ((r, 0), (0, r), (-r, 0), (0, -r))] for t, d in ((t0, -g), (t1, g)) for r in (.040 + .052 * t,)]; loft(row if way > 0 else row[::-1], "orange", soft=20)
    def belt(t0, t1, mat, js, th=.06):
        A, B = (ring(t0), ring(t1)) if way > 0 else (ring(t1), ring(t0)); [patch(part_of(face(A, B, j), u0, u1, 0, 1), mat, th, .014, 0) for j in js for u0, u1 in (((0, .31), (.69, 1)) if j == 2 and big else ((0, 1),))]
    belt(.60, .655, "side", (1, 2, 3)) if big else belt(.50, .60, "side", (1, 2, 3)); belt(.665, .68, "orange", (1, 2, 3), .055) if big else None
    # Its tip: a cap of steel, a lamp at its end.
    A, B = ring(.0, .02), ring(.045, .035); loft([A, B] if way > 0 else [B, A], "steel", soft=20)
    if not big: return
    for s in (-1, 1):
        # Along its inner side two lines of light, which one sees only when it stands open.
        for t0, t1 in ((.42, .56), (.60, .74), (.78, .90)):
            q = lambda t, d: (s * (half(t) * wide * .60 + d), Y(t), lift(t) - .3 * thick(t) - .075); P = [q(t0, -.045), q(t0, .045), q(t1, .045), q(t1, -.045)]; glow(flat(*(P if s > 0 else P[::-1])), .8, .02)
        # And outside, beside the works on its back, a thin one from plate to plate, so that it stands out from a dark sky.
        for t0, t1 in zip(ts[2:6], ts[3:7]):
            q = lambda t, d: (s * (half(t) * wide * .46 * .56 + d), Y(t), lift(t) + thick(t) + .052); P = [q(t0 + .012, .035), q(t0 + .012, -.035), q(t1 - .012, -.035), q(t1 - .012, .035)]; glow(flat(*(P if s > 0 else P[::-1])), .8, .01)
        for t in (.30, .505, .76): block(s * half(t) * .72, Y(t), thick(t) * .55 + .05, .34, .62, .05, "dark", .015)
    y = Y(.935); block(0, y, thick(.93) + .03, 1.2, .52, .16, "pale", .04); lamp(flat((.40, y + .10, thick(.93) + .115), (-.40, y + .10, thick(.93) + .115), (-.40, y - .10, thick(.93) + .115), (.40, y - .10, thick(.93) + .115)), 1, .01)
    # Its foot: a hinge between two cheeks, and the two pistons that turn it.
    for x in (-.55, .55): block(x, -.12, -.10, .24, .80, .50, "slate", .05)
    pipe([(-.85, -.18, -.12), (.85, -.18, -.12)], .15, "steel", 14)
    for x in (-.30, .30): pipe([(x, -.30, -.35), (x, 1.3, -.30)], .06, "steel", 10); pipe([(x, 1.0, -.31), (x, 2.4, -.26)], .10, "dark", 12)

eight = lambda y, r, f=.62: [(x * r, y, z * r) for x, z in ((1, -.42), (1, .42), (f, 1), (-f, 1), (-1, .42), (-1, -.42), (-f, -1), (f, -1))]
def stern():
    """What holds them all: a drum with its works open, a collar of orange before and behind, the mounts of the blades."""
    R = [eight(y, r) for y, r in ((.32, .86), (-.77, 1.22), (-3.84, 1.0), (-5.0, .78))]
    shell(R, lambda i, j, P, long: works(part_of(P, .06, .94, .04, .96), .40) if i == 1 and j % 2 == 0 else skin(P, NIGHT if i == 1 else DARK, long, .9, 1, .045), .94)
    for y0, y1, r0, r1, m in ((-.72, -.98, 1.235, 1.22, "orange"), (-3.60, -3.80, 1.035, 1.02, "side")): A, B = eight(y0, r0), eight(y1, r1); [patch(flat(*[np.array(q) for q in (A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j])]), m, .05, .012, 0) for j in range(8)]
    for n in range(4):
        with at(0, 0, 0, roll=45 + 90 * n): block(0, -.50, 1.10, .72, .9, .5, "dark", .05); block(0, -.50, 1.36, .5, .6, .06, "slate", .02); pipe([(.5, -.9, 1.0), (.55, -1.6, 1.12), (.45, -2.5, 1.0)], .045, "burnt", 8)
def tails():
    for n in range(4):
        with at(0, -.19, 0, roll=45 + 90 * n): blade(-1.05 * M, (0, .14, .34, .56, .78, 1), .86, .8, lambda t: (.115 + .12 * (1 - t) ** 1.4) * M, False)
def engines():
    for n in range(4):
        with at(0, 0, 0, roll=90 * n), at(0, -2.72, 1.6), sized(.33): c.engine(1.25, 3.4, 10, 1); c.ring_of_light(0, 1.02, -.12, True, 30)
        with at(0, 0, 0, roll=90 * n): block(0, -2.1, 1.25, .30, .9, .5, "dark", .04)
    with at(0, -5.1, 0), sized(.60): c.engine(1.25, 2.6, 12, 2); c.ring_of_light(0, 1.02, -.12, True, 40)

def beam():
    """Its axis at 0: a drum at y -2 to 2.4, then four rods that hold its rings, and between them, at y 6.27, what burns (ships.js `the.core`)."""
    # The drum: it lies inside a ship behind y 0, and stands out of it before.
    R = [eight(y, r) for y, r in ((2.62, .74), (2.2, .98), (.6, 1.06), (-1.9, .80), (-2.6, .5))]
    shell(R, lambda i, j, P, long: works(part_of(P, .08, .92, .06, .94), .30) if j in (0, 4) and i in (1, 2) else skin(P, NIGHT if j in (1, 2, 3) and i else DARK, long, .8, 1, .04), .94)
    for y0, y1, r, m in ((.50, .28, 1.085, "side"), (2.20, 2.06, 1.0, "orange")): A, B = eight(y0, r), eight(y1, r); [patch(flat(*[np.array(q) for q in (A[j], A[(j + 1) % 8], B[(j + 1) % 8], B[j])]), m, .045, .012, 0) for j in range(8)]
    # What leads the light: a throat of steps, darker and narrower towards the core, cells of light in its root.
    turned([(.52, 2.5), (.56, 2.9), (.50, 3.1), (.50, 3.5), (.42, 3.6), (.42, 4.2), (.33, 4.3), (.31, 5.0), (.20, 5.35), (.05, 5.4)], "dark", sides=28)
    for y, r in ((3.3, .505), (3.9, .425), (4.65, .325)): hoop(r - .02, r + .05, y - .10, y + .10, "steel", sides=28)
    for a in range(0, 360, 60):
        with at(0, 0, 0, roll=a): glow(flat((.075, 3.55, .435), (-.075, 3.55, .435), (-.075, 4.15, .435), (.075, 4.15, .435)), .8, .02); pipe([(0, 2.5, .72), (0, 3.0, .70), (0, 3.5, .56), (0, 4.4, .42)], .03, "burnt", 6)
    # Four arms with three frames, each frame of plates with a gap at every arm, small lights on what looks inward.
    for a in range(0, 360, 90):
        with at(0, 0, 0, roll=a + 45):
            loft([[(.10, y, h - .10), (.10, y, h + .06), (.05, y, h + .12), (-.05, y, h + .12), (-.10, y, h + .06), (-.10, y, h - .10)] for y, h in ((8.7, .90), (8.4, .96), (2.0, 1.04))], "slate", soft=20)
            for y in (7.5, 5.2, 3.2): block(0, y, 1.10, .15, .9, .05, "night2", .015)
            block(0, 8.72, .92, .26, .22, .32, "orange", .04)
    for y, r in ((8.05, .98), (6.27, 1.0), (4.3, 1.02)):
        for s in range(8):
            with at(0, y, 0, roll=45 * s + 22.5): w = r * .40; block(0, 0, r + .02, w * 1.72, .34, .13, "dark", .03); block(0, 0, r + .095, w * 1.35, .22, .05, "night" if s % 2 else "night2", .015); y0 = r - .05; glow(flat((-w * .5, -.05, y0), (w * .5, -.05, y0), (w * .5, .05, y0), (-w * .5, .05, y0)), .7, .02, False)
    # (Four short stays of steel hold the core itself.)
    for a in range(0, 360, 90):
        with at(0, 0, 0, roll=a): pipe([(0, 6.27, .98), (0, 6.27, .72)], .05, "steel", 8); block(0, 6.27, .68, .22, .5, .08, "steel", .02)
if __name__ == "__main__":
    for f in (stern, tails, engines, beam): n, lit = len(b.made), len(b.lamps); f(); {engines: lambda: b.piece(n, 2, lit), beam: lambda: b.piece(n, 1, lit)}.get(f, lambda: 0)(); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    n, lit = len(b.made), len(b.lamps)
    with at(0, 0, ASIDE): blade(2.6 * M, (0, .07, .17, .29, .42, .57, .71, .84, .93, 1))
    b.piece(n, 3, lit); print("blade", sum(len(m[2]) for m in b.made[n:]))
    allv = np.concatenate([m[0] for m in b.made]); print("from", allv.min(0).round(2), "to", allv.max(0).round(2))
    there = lambda x, y, z: [round(v / M, 4) for v in (x, z, -y)]
    TABLE = {"long": 3.8, "soot": [.35, .95], "glow": 6.0, "engines": [{"at": there(1.6 * s, -2.62, 1.6 * t), "r": .064, "long": .8} for s, t in ((1, 0), (0, 1), (-1, 0), (0, -1))] + [{"at": there(0, -4.95, 0), "r": .115, "long": 1.1}], "muzzles": [there(0, 6.27, 0)], "aside": ASIDE / M}
    print(TABLE); b.save("splinter", sys.argv[1], TABLE, "quick" in sys.argv, 1.4)
