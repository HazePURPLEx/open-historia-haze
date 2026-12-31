# Open Historia — the things of the Liss, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python scripts/space-age/things/liss.py <folder> <id> [size of its pictures]. Each function is one thing of src/runtime/space/age/things.js, under its own id. Centimetres.
import math
import os
import random
import sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forms import *
from shape import Stuff, Thing, TAU, curve, finish, shift, start, turn
from stuffs import *


# --- The Eighth Cup ----------------------------------------------------------------------------------------------------------------------------------------------
def eighth_cup():
    """15 cm high. Eight lobes, eight waves round its foot, eight stones: seven are blue."""
    t = Thing("eighth-cup"); t.held = ("stem", 4.7); luck = random.Random(8); gold, pearl, reef, blue, black, pale = old_gold(), nacre(), coral(), stone("#3f86c0", "#1b4f8f"), stone("#1a1b20", "#3c4048"), coral("#cfd0bd", "#a8ad96"); 
    lobes = lambda k: (lambda r, z, a, n: (r * (1 + k(z) * (abs(math.cos(4 * a)) ** .55 - .62)), z + .30 * max(0, (z - 13.2) / 1.9) * (abs(math.cos(4 * a)) ** .55 - .5)))
    swell = lambda z: .115 * min(1, max(0, (z - 6.7) / 4.5))
    out = curve([[.95, 6.75], [2.1, 7.1], [3.6, 8.3], [4.35, 10.3], [4.45, 12.4], [4.85, 14.6], [5.05, 15.1]], 4); inn = curve([[4.82, 15.12], [4.25, 12.5], [4.12, 10.4], [3.35, 8.65], [1.9, 7.6], [.05, 7.35]], 4)
    t.turned([*out, *inn], pearl, 112, "pearl", lobes(swell), 70)
    # The rim, and a thin band of gold up each fold of the bowl, as where a broken cup was mended with it.
    rim = [];
    for a in np.arange(144) / 144 * TAU: r, z = lobes(swell)(4.95, 15.12, a, 0); rim.append((r * math.cos(a), r * math.sin(a), z))
    t.tube(rim, .19, gold, 9, closed=True)
    for k in range(8):
        a = TAU * (k + .5) / 8; line = []
        for r, z in out[2:-1]: q, y = lobes(swell)(r, z, a, 0); line.append(((q + .03) * math.cos(a), (q + .03) * math.sin(a), y))
        t.tube(line, np.interp(np.arange(len(line)), [0, len(line) * .4, len(line) - 1], [.26, .12, .10]), gold, 7)
    # The collar that carries the bowl, with its eight stones; the stem: eight strands wound round each other; the foot with its waves.
    t.turned(curve([[.5, 6.35], [1.25, 6.3], [1.62, 6.62], [1.58, 7.02], [1.72, 7.22], [2.35, 7.46], [2.2, 7.6], [1.2, 7.3]], 5), gold, 72)
    for k in range(8):
        a = TAU * k / 8; c, s = math.cos(a), math.sin(a); t.tube([(1.60 * c + .30 * math.cos(b) * -s, 1.60 * s + .30 * math.cos(b) * c, 6.80 + .30 * math.sin(b)) for b in np.arange(16) / 16 * TAU], .075, gold, 8, closed=True); t.ball((1.56 * c, 1.56 * s, 6.80), .27, black if k == 5 else blue, "solid", 16, (.8, .8, 1))
    for k in range(8):
        line = []
        for u in np.linspace(0, 1, 30): a = TAU * (k / 8 + u * .62); r = .42 + .62 * abs(2 * u - 1) ** 2.2 + .26 * math.exp(-((u - .5) / .10) ** 2); line.append((r * math.cos(a), r * math.sin(a), 1.55 + 4.95 * u))
        t.tube(line, .235, gold, 10)
    t.turned(curve([[.3, 4.45], [.84, 4.4], [1.02, 4.02], [.84, 3.64], [.3, 3.6]], 5), gold, 40)
    t.turned(curve([[.05, 1.9], [.95, 1.75], [1.5, 1.42], [2.3, 1.12], [3.35, .78], [3.72, .52], [3.74, .2], [3.55, .02], [2.9, 0], [2.6, .25], [.05, .3]], 6), gold, 176, bend=lambda r, z, a, n: (r * (1 + .012 * math.cos(8 * a) * (r > 3)), z + (.10 * math.sin(16 * a + r * 2.2) * math.exp(-((r - 2.55) / .62) ** 2) if z > .45 else 0)))
    t.tube([(2.02 * math.cos(a), 2.02 * math.sin(a), 1.27) for a in np.arange(96) / 96 * TAU], .07, gold, 8, closed=True); t.tube([(3.28 * math.cos(a), 3.28 * math.sin(a), .85) for a in np.arange(128) / 128 * TAU], .07, gold, 8, closed=True)
    for k in range(8):   # (eight waves, each running up behind the next and curling over)
        A = TAU * k / 8; flat = curve([(-1.05, -.22), (-.6, -.20), (-.15, .0), (.12, .30), (.42, .40), (.66, .22), (.62, -.02), (.42, -.08), (.32, .06), (.40, .16)], 5); line = []
        for x, y in flat: q = 2.68 + y * .92; a = A + x / 2.68; line.append((q * math.cos(a), q * math.sin(a), np.interp(q, [2.02, 2.3, 3.35], [1.27, 1.13, .82]) + .05))
        t.tube(line, np.interp(np.arange(len(line)), [0, 12, 26, len(line) - 1], [.05, .11, .12, .07]), gold, 8)
    # What the sea has put on it: a crust round one side of the foot, coral growing up from it over the stem to the bowl, and barnacles.
    def crust(at, r, flat, up):
        L = []; f = [luck.uniform(0, 9) for _ in range(6)]
        for th in np.linspace(.03, math.pi - .03, 16): L.append([(lambda k: (at[0] + r * k * math.sin(th) * math.cos(a), at[1] + r * k * math.sin(th) * math.sin(a), max(.01, at[2] - r * flat * k * math.cos(th))))(1 + .20 * math.sin(3 * a + f[0] + 2 * th) + .13 * math.sin(5 * a + f[1]) * math.sin(4 * th + f[2]) + .09 * math.sin(9 * a + f[3] + 5 * th)) for a in np.arange(28) / 28 * TAU])
        t.sheet(L, up, round_v=True, flip=True)
    def grown():
        for k in range(26): a = luck.gauss(.35, .60); r = luck.uniform(1.5, 3.55); crust((r * math.cos(a), r * math.sin(a), 1.62 - .34 * r), luck.uniform(.35, .8), luck.uniform(.45, .75), reef)
        for a, z, l, lean in ((.12, .7, 3, .02), (.66, .75, 2, .22), (-.30, .6, 2, .42), (1.0, .5, 1, .6), (.40, .9, 3, -.12)): branch((2.5 * math.cos(a), 2.5 * math.sin(a), z), (lean * math.cos(a), lean * math.sin(a), 1), .36, l)
    def branch(at, way, r, left):
        line = [np.array(at, float)]; w = np.array(way, float); w /= np.linalg.norm(w)
        for _ in range(5): w = w + np.array([luck.gauss(0, .15), luck.gauss(0, .15), luck.gauss(.06, .10)]); w /= np.linalg.norm(w); line.append(line[-1] + w * r * 1.35)
        fine = curve(line, 4); t.tube(fine, np.linspace(r, r * .80, len(fine)) * (1 + .10 * np.sin(np.arange(len(fine)) * 1.9 + luck.uniform(0, 6))), reef, 14)
        if left:
            for s in luck.choice([(-1, 1), (-1, 1), (-1, .25, 1)]): q = np.cross(w, [luck.gauss(0, 1), luck.gauss(0, 1), .3]); q /= np.linalg.norm(q); branch(line[-1] - w * r * .5, w + q * s * luck.uniform(.5, .9), r * .80, left - 1)
        else: t.ball(line[-1], r * .93, reef, many=14)
    t.melted(grown, .075, 5, 11000, reef)
    def barnacle(at, way, r):
        from mathutils import Matrix, Vector
        m = Vector(way).to_track_quat("Z", "Y").to_matrix().to_4x4()
        with t.moved(shift(*at) @ m): t.turned([[r * 1.05, -.1 * r], [r * .95, .25 * r], [r * .62, .85 * r], [r * .46, .95 * r], [r * .36, .80 * r], [r * .30, .2 * r], [.01, .15 * r]], pale, 22, bend=lambda q, z, a, n: (q * (1 + .13 * abs(math.sin(3 * a)) - .05), z * (1 + .1 * math.sin(3 * a + 1))))
    for a, z, r in ((.05, 9.3, .42), (.28, 8.65, .33), (-.12, 8.4, .28), (.18, 10.1, .24), (.45, 9.35, .22), (2.9, 9.0, .26), (3.06, 8.5, .2)):
        R = np.interp(z, [p[1] for p in out], [p[0] for p in out]); R, _ = lobes(swell)(R, z, a, 0); barnacle((R * math.cos(a), R * math.sin(a), z), (math.cos(a), math.sin(a), -.35), r)
    for a, q, r in ((1.6, 2.9, .3), (1.85, 2.5, .22), (-1.1, 3.0, .26), (3.9, 2.8, .24), (4.1, 3.1, .17)): barnacle((q * math.cos(a), q * math.sin(a), 1.75 - .30 * q), (0, 0, 1), r)
    return t


# --- The diver's lamp --------------------------------------------------------------------------------------------------------------------------------------------
def divers_lamp():
    """23 cm high with its ring. Water keeps out what is thick: a base, thick glass in a cage, a cap that vents, a ring to carry it by."""
    t = Thing("divers-lamp"); t.glow = dict(color="#fff3d8", edge="#ffb562", bright=3.2); t.held = ("bar", (0, -1.09, 22.84)); b, dark, black, grip, steel = brass(.55), brass(.9, "#6f5328", "#8b6a35"), rubber(), leather("#3c4a47", "#20302f"), silver(); 
    ribs = lambda many, much, a0, a1: (lambda r, z, a, n: (r * (1 + (much * (1 if math.cos(many * a) > .2 else 0) if a0 < z < a1 else 0)), z))
    t.turned([[.02, 0], [3.6, 0], [3.9, .10], [4.02, .3], [4.02, .75], [3.92, .92], [3.72, 1.0]], black, 64)
    t.turned(curve([[3.7, .95], [3.85, 1.15], [3.85, 1.35]], 3), b, 64); t.turned([[3.85, 1.35], [3.98, 1.45], [3.98, 2.75], [3.85, 2.85]], dark, 180, bend=ribs(30, .022, 1.5, 2.7), smooth=30); t.turned(curve([[3.85, 2.85], [3.78, 3.0], [3.5, 3.15], [3.42, 3.6], [3.55, 3.85], [4.05, 3.95], [4.18, 4.12], [4.18, 4.42], [4.05, 4.58], [3.3, 4.62], [2.6, 4.62], [.05, 4.62]], 4), b, 72)
    # The glass, thick and domed, and what burns in it: a pearl in three claws over a small coil.
    t.turned(curve([[3.02, 4.6], [3.06, 5.2], [3.06, 9.6], [2.95, 11.0], [2.55, 12.3], [1.9, 13.1]], 6), b, 64, "glass", smooth=80)
    t.turned([[.05, 4.62], [1.15, 4.62], [1.2, 4.75], [1.2, 5.1], [.95, 5.25], [.55, 5.3], [.5, 5.6], [.72, 5.75], [.72, 5.95], [.3, 6.1], [.05, 6.1]], steel, 40)
    for k in range(3): a = TAU * k / 3; t.tube(curve([[.5 * math.cos(a), .5 * math.sin(a), 5.9], [1.28 * math.cos(a), 1.28 * math.sin(a), 6.5], [1.52 * math.cos(a), 1.52 * math.sin(a), 7.7], [1.25 * math.cos(a), 1.25 * math.sin(a), 8.75], [1.0 * math.cos(a), 1.0 * math.sin(a), 9.05]], 5), .11, steel, 8)
    t.ball((0, 0, 7.6), 1.38, b, "glow", 32)
    # The cage: six bars, bent in over the dome, two hoops, and a nut at each foot.
    cage = curve([[3.72, 4.5], [3.72, 5.4], [3.74, 8.0], [3.72, 10.2], [3.5, 11.6], [2.9, 12.9], [2.25, 13.55]], 5)
    for k in range(6):
        a = TAU * (k + .5) / 6; c, s = math.cos(a), math.sin(a); t.tube([(r * c, r * s, z) for r, z in cage], .2, b, 12)
        with t.moved(shift(3.72 * c, 3.72 * s, 4.56) @ turn("Z", a)): t.turned([[.42, 0], [.42, .28], [.36, .36], [.2, .4]], dark, 6, smooth=20)
    for z, r in ((7.0, 3.75), (10.0, 3.74)): t.tube([(r * math.cos(a), r * math.sin(a), z) for a in np.arange(96) / 96 * TAU], .19, b, 12, closed=True)
    for z, r in ((7.0, 3.75), (10.0, 3.74)):
        for k in range(6): a = TAU * (k + .5) / 6; t.ball((r * math.cos(a), r * math.sin(a), z), .31, dark, many=14)
    # The cap, with its vents, and the bolt the ring turns on.
    t.turned(curve([[1.6, 12.9], [2.55, 13.0], [2.75, 13.2], [2.75, 13.75], [2.55, 13.98], [2.1, 14.1], [1.95, 14.4], [1.95, 15.2]], 4), b, 72); t.turned([[1.95, 15.2], [2.12, 15.28], [2.12, 15.62], [1.95, 15.72]], dark, 120, bend=ribs(20, .035, 15.3, 15.6), smooth=30); t.turned(curve([[1.95, 15.72], [1.8, 16.0], [1.2, 16.35], [.55, 16.5], [.5, 16.9], [.05, 16.95]], 4), b, 56)
    for k in range(10):
        a = TAU * k / 10
        with t.moved(turn("Z", a) @ shift(1.93, 0, 14.82) @ turn("Y", math.pi / 2)): t.turned([[.24, -.05], [.24, .07], [.17, .09], [.13, -.02], [.01, -.03]], dark, 14)
    with t.moved(shift(0, 0, 17.1)): t.tube([(.62 * math.cos(a), 0, .62 * math.sin(a)) for a in np.arange(24) / 24 * TAU], .2, b, 12, closed=True)
    # The ring he holds: brass with eel skin sewn round its upper part, leaning a little to one side as it falls.
    with t.moved(shift(0, 0, 17.45) @ turn("X", .20) @ shift(0, 0, 2.75)):
        t.tube([(2.75 * math.cos(a), 0, 2.75 * math.sin(a)) for a in np.arange(80) / 80 * TAU], .21, b, 12, closed=True); hold = [(2.75 * math.cos(a), 0, 2.75 * math.sin(a)) for a in np.linspace(.42, math.pi - .42, 60)]; t.tube(hold, .36 + .025 * np.sin(np.linspace(0, 60, 60)), grip, 16)
        for a in (.40, math.pi - .40): t.tube([(2.75 * math.cos(b_), 0, 2.75 * math.sin(b_)) for b_ in np.linspace(a - .05, a + .05, 5)], .42, steel, 14)
    # The tap at its side.
    with t.moved(turn("Z", .35) @ shift(3.4, 0, 3.4) @ turn("Y", math.pi / 2)):
        t.turned([[.42, 0], [.42, .9], [.55, 1.0], [.55, 1.2], [.22, 1.28], [.22, 1.6]], dark, 24, smooth=30); t.turned([[.05, 1.55], [.9, 1.58], [1.0, 1.68], [1.0, 1.98], [.9, 2.08], [.4, 2.1], [.3, 2.02], [.05, 2.02]], b, 96, bend=lambda r, z, a, n: (r * (1 + (.07 * math.cos(12 * a) if r > .85 else 0)), z), smooth=40)
    for k, (a, z) in enumerate(((3.6, 4.62), (5.2, 4.62), (1.9, 4.62))): t.ball((3.2 * math.cos(a), 3.2 * math.sin(a), z), .16, steel, many=12, squash=(1, 1, .6))
    return t


# --- Captain's keys ----------------------------------------------------------------------------------------------------------------------------------------------
def captains_keys():
    """Seven keys of seven taken ships, none like another, on a ring some smith bent shut. It lies flat; in the hand it hangs from the ring."""
    t = Thing("captains-keys"); t.held = ("hung", (1.46, 2.74, .42)); fe, rust, br, au, si, bo, le, st = iron(.6), iron(1.), brass(.75), old_gold(), silver(), bone(), leather(), cord(); R = 3.1
    ring = [(R * math.cos(a), R * math.sin(a), .42) for a in np.linspace(.12, TAU + .28, 90)]; ring = [(x * (1 + .02 * (k / 89)), y * (1 + .02 * (k / 89)), z + .34 * max(0, (k - 74) / 15)) for k, (x, y, z) in enumerate(ring)]; t.tube(ring, .21, fe, 14)
    circle = lambda x, y, r, n=28, k=1.: [(x + r * math.cos(a), y + r * k * math.sin(a)) for a in np.arange(n) / n * TAU]
    # Each lies with the eye of its bow round the ring, its shaft away from it along y.
    def shaft(stuff, r, y0, y1, rings=()):
        line = [(0, y, 0) for y in np.linspace(y0, y1, 40)]; w = np.full(40, r)
        for at, more in rings: w = np.maximum(w, r + more * np.exp(-((np.linspace(y0, y1, 40) - at) / .14) ** 4))
        t.tube(line, w, stuff, 18)
    def bit(stuff, x0, x1, y0, y1, cuts, thick):
        line = [(x0, y0), (x1, y0)]; h = (y1 - y0)
        for a, b, d in cuts: line += [(x1, y0 + h * a), (x1 - d, y0 + h * a), (x1 - d, y0 + h * b), (x1, y0 + h * b)]
        t.plate([*line, (x1, y1), (x0, y1)], thick, stuff, bevel=.045)
    def iron_key():
        t.tube([(x, y, 0) for x, y in circle(0, 0, .95, 40, 1.12)], .24, rust, 12, closed=True); shaft(rust, .27, .95, 8.4, ((1.35, .16), (1.75, .12), (7.0, .06))); bit(rust, .1, 1.75, 6.55, 8.1, ((.28, .42, .75), (.62, .76, .5)), .34)
    def heart_key():   # brass, a bow of three rings
        for x, y in ((0, 0), (-.78, .95), (.78, .95)): t.tube([(x + a, y + b, 0) for a, b in circle(0, 0, .62, 30)], .16, br, 10, closed=True)
        t.ball((0, .72, 0), .3, br, many=14); shaft(br, .2, 1.0, 6.9, ((1.5, .17), (1.8, .08), (2.05, .17))); bit(br, .1, 1.25, 5.5, 6.7, ((.18, .34, .4), (.55, .68, .7)), .26); bit(br, -1.0, -.1, 5.9, 6.6, ((.4, .62, .3),), .26)
    def bone_key():   # one piece, with a line of drilled dots
        t.plate(curve([(-.5, -.8), (.5, -.8), (.98, -.1), (.78, .75), (.3, 1.4), (.26, 3.5), (.3, 5.9), (.0, 6.2), (-.3, 5.9), (-.26, 3.5), (-.3, 1.4), (-.78, .75), (-.98, -.1)], 5, True), .42, bo, [circle(0, 0, .5)], .13); bit(bo, .1, 1.3, 4.3, 5.6, ((.2, .36, .45), (.6, .8, .7)), .34)
    def ship_key():   # silver, flat, with grooves: from a Liss ship
        t.plate(curve([(-.95, -.55), (0, -.95), (.95, -.55), (1.05, .5), (.52, 1.25), (.46, 3.0), (.44, 5.2), (0, 6.4), (-.44, 5.2), (-.46, 3.0), (-.52, 1.25), (-1.05, .5)], 5, True), .24, si, [circle(0, 0, .52)], .06)
        for x in (-.2, .0, .2): t.tube([(x, y, .11) for y in np.linspace(1.6, 5.2, 14)], .05, si, 6)
        for k, (y, q) in enumerate(((2.0, 1), (2.5, -1), (3.1, 1), (3.8, 1), (4.3, -1), (4.8, 1))): t.ball((.31 * q, y, .1), .09, fe, many=10)
    def pipe_key():   # a hollow one of blackened iron, for a strongbox
        t.tube([(x, y, 0) for x, y in circle(0, 0, .8, 36, .86)], .18, fe, 12, closed=True); shaft(fe, .33, .78, 5.6, ((1.1, .1), (5.3, .07))); bit(fe, .15, 1.45, 4.0, 5.25, ((.12, .3, .8), (.45, .55, .45), (.72, .86, .8)), .22)
    def gold_key():   # small, a wave for a bow, with a stone
        t.tube([(x, y, 0) for x, y in circle(0, 0, .55, 28)], .12, au, 10, closed=True)
        for q in (-1, 1): t.tube(curve([(q * .1, .62, 0), (q * .72, .85, 0), (q * .85, 1.35, 0), (q * .42, 1.5, 0), (q * .32, 1.2, 0)], 6), np.linspace(.13, .07, 25), au, 9)
        t.ball((0, 1.02, .02), .24, si, many=16); shaft(au, .14, 1.2, 4.6, ((1.75, .12),)); bit(au, .05, .8, 3.7, 4.45, ((.3, .5, .35),), .18)
    def screw_key():   # a Hurn one: three edges, twisted
        t.tube([(x, y, 0) for x, y in circle(0, 0, .85, 6, 1)], .26, rust, 10, closed=True, smooth=30); line = []
        for y in np.linspace(.9, 7.4, 60): line.append([(( .16 + .18 * (math.cos(1.5 * (b - (y * 1.15))) ** 2)) * math.cos(b), y, (.16 + .18 * (math.cos(1.5 * (b - (y * 1.15))) ** 2)) * math.sin(b)) for b in np.arange(24) / 24 * TAU])
        t.sheet(line, fe, round_v=True); t.ball((0, 7.4, 0), .36, fe, many=12); t.ball((0, .98, 0), .42, rust, many=12)
    fan = ((iron_key, 196, .9, .0, .30), (screw_key, 222, .85, .02, .42), (heart_key, 247, .62, -.03, .34), (ship_key, 270, .5, .05, .62), (bone_key, 293, .55, .0, .46), (pipe_key, 318, .8, .03, .38), (gold_key, 342, .55, .02, .30))
    for make, deg, eye, lean, z in fan:
        a = math.radians(deg); inner = R + eye - .45
        with t.moved(shift(inner * math.cos(a), inner * math.sin(a), z) @ turn("Z", a - math.pi / 2) @ turn("X", -.055 - lean * .4) @ turn("Y", lean)): make()
    # A strip of leather through the ring, knotted, with a tag that somebody has scratched a tally into.
    a = math.radians(100); at = np.array([R * math.cos(a), R * math.sin(a)])
    t.sheet([[(at[0] + math.cos(a) * u + -math.sin(a) * w, at[1] + math.sin(a) * u + math.cos(a) * w, .42 + math.cos(p) * .30 + dz) for w in np.linspace(-.42, .42, 5)] for u, p, dz in [(-.30 * math.sin(q), q, 0) for q in np.linspace(-.2, math.pi - .1, 14)] + [(.5, math.pi, -.02), (1.2, math.pi, .02), (2.2, math.pi, .0), (3.3, math.pi, .02), (3.9, math.pi, .05)]], le)
    with t.moved(shift(at[0] + math.cos(a) * 2.7, at[1] + math.sin(a) * 2.7, .27) @ turn("Z", a - math.pi / 2)):
        t.plate(curve([(-.62, -1.7), (.62, -1.7), (.74, -.8), (.70, 1.0), (.5, 1.75), (-.5, 1.7), (-.72, .9), (-.72, -.8)], 6, True), .2, le, bevel=.07)
        for k in range(4): t.tube([(-.4 + k * .17, -.35, .10), (-.36 + k * .17, .2, .115), (-.41 + k * .17, .7, .10)], .028, bo, 6)
        t.tube([(-.55, -.2, .11), (0, .2, .12), (.3, .5, .11)], .028, bo, 6)
        for y in (-1.35, 1.35): t.tube(curve([(-.75, y, 0), (-.3, y + .05, .16), (.3, y - .05, .16), (.76, y, 0)], 5), .07, st, 8)
    for q in (0, 1): t.tube([((R - .02) * math.cos(b) + (.30 * math.cos(p)) * math.cos(b), (R - .02) * math.sin(b) + (.30 * math.cos(p)) * math.sin(b), .42 + .30 * math.sin(p)) for p, b in ((p, math.radians(100 + (q * 2 - 1) * 9) + p * .012) for p in np.linspace(0, TAU * 3.0, 70))], .075, st, 8)
    return t


# --- The other artifacts -------------------------------------------------------------------------------------------------------------------------------------------
GOLDEN, WARM, SEA = dict(color="#fff3d8", edge="#ffb562", bright=2.6), dict(color="#ffe2b0", edge="#ff9c40", bright=2.4), dict(color="#d8fff4", edge="#4fd6c0", bright=2.2)
white_gold = lambda: metal("#cdb27c", "#ecd9a6", "#fff6dc", "#3a2a14", "#8a7a55", .2, .2, .15)
teal = lambda: glaze("#0f4a52", "#1d6f74", "#d9b765")


def bowl_of_votes():
    t = Thing("bowl-of-votes"); g = glaze("#12305c", "#1e4c86", "#c9b98a", .7); t.turned(curve([[3.2, 0], [4.2, 0], [4.1, 1.0], [6.2, 1.7], [10.2, 4.4], [12.2, 8.2], [12.6, 9.4], [12.2, 9.5], [11.2, 8.0], [9.2, 5.0], [5.6, 2.6], [.05, 2.1]], 6), g, 96); t.turned([[.05, .5], [3.2, .4], [3.2, 0]], g, 48)
    w, k = nacre(), stone("#17171b", "#34363d"); ring(t, 12.4, .16, old_gold(), (0, 0, 9.45), many=72, sides=8)
    for n, (x, y, r) in enumerate(((-2.4, 1.2, 1.25), (.3, 2.6, 1.15), (2.7, 1.0, 1.3), (-1.2, -1.5, 1.2), (1.6, -1.8, 1.1), (4.6, -1.0, 1.15), (-3.9, -1.0, 1.05), (.6, .1, 1.3))): lump(t, (x, y, 2.9 + .06 * (x * x + y * y) + (1.3 if n == 7 else 0)), r, n + 3, k if n == 7 else w, (1, .9, .62), .10, 20)
    return t


def speakers_shell():
    t = Thing("speakers-shell"); conch(t, shell("#e8d3b4", "#a8734a", "#f7efe2"), 40, .36, 6.0, 1, 1.45); si = silver()
    with t.moved(shift(-18.2, 0, 0) @ turn("Y", -math.pi / 2)): t.turned([[.6, -3.2], [1.45, -3.0], [1.15, -1.6], [.95, 0], [.95, 1.2], [1.5, 1.9], [2.1, 2.3], [2.0, 2.6], [1.4, 2.4], [.55, 1.4], [.45, 0]], si, 40)
    for x, r in ((-13.0, 2.6), (-9.6, 3.5)): ring(t, r, .22, si, (x, 0, 0), (1, 0, 0), 40, 8)
    rope(t, curve([(-13, 0, -2.6), (-8, -3, -8.5), (0, -4, -10.5), (6, -5, -9.2), (9, -6, -6)], 10), .32, cord()); t.held = ("bar", (0, 0, 9)); return t


def face_of_the_eighth():
    t = Thing("face-of-the-eighth"); G = lambda x, y, a, b, w, h: math.exp(-((x - a) / w) ** 2 - ((y - b) / h) ** 2); X = np.linspace(-1, 1, 90); Y = np.linspace(-1, 1, 120); L = []
    def high(u, v):
        x = abs(u); h = 6.2 * math.sqrt(max(0, 1 - (u * .98) ** 2)) * math.sqrt(max(0, 1 - (v * .96) ** 4 * .9)); nose = 2.25 * G(u, v, 0, -.10, .115, .085) + 1.55 * G(u, v, 0, .06, .075, .16) + .75 * G(u, v, 0, .25, .085, .12) + .55 * G(x, v, .10, -.135, .06, .05); brow = .60 * G(x, v, .36, .315, .24, .055); socket = -1.15 * G(x, v, .34, .175, .19, .085); lid = .98 * G(x, v, .34, .165, .145, .062); lash = -.30 * math.exp(-((v - .118 + .10 * (x - .34) ** 2 * 4) / .012) ** 2) * (1 if .20 < x < .49 else 0)
        lips = .95 * G(x, v, .05, -.335, .125, .036) + .98 * G(u, v, 0, -.415, .15, .045) - .60 * math.exp(-((v + .374 - .05 * x) / .011) ** 2) * (1 if x < .20 else 0) - .35 * G(u, v, 0, -.25, .03, .045); cheek = .75 * G(x, v, .50, -.02, .20, .17) - .45 * G(x, v, .46, -.36, .15, .18); chin = .95 * G(u, v, 0, -.67, .17, .11) - .4 * G(u, v, 0, -.52, .16, .05); return h + nose + brow + socket + lid + lash + lips + cheek + chin
    wide = lambda v: 7.6 * (1 - .10 * max(0, -v)) * math.sqrt(max(.0009, 1 - abs(v) ** 2.6)) * (1 - .16 * max(0, -v - .2) ** 1.1)
    for v in Y * .995: L.append([(u * wide(v), -high(u, v) - 1.0, 11.4 + v * 11.2) for u in X])
    back = [[(p[0] * .97, p[1] * .80 + 1.0, 11.4 + (p[2] - 11.4) * .97) for p in row] for row in L]; P = nacre(); t.sheet([a + b[::-1] for a, b in zip(L, back)], P, "pearl", round_v=True, smooth=88)
    for z, w in ((18.3, .0), (4.4, .0)): pass
    g = old_gold(); t.tube([(p[0], p[1] + .2, p[2]) for p in [row[0] for row in L] + [row[-1] for row in L[::-1]]], .20, g, 8, closed=True)
    # A wave of gold where the hair begins, and a crack somebody ran along with a chisel, and stopped.
    for q in (-1, 1): t.tube(curve([(q * x, -high(q * x / 7.6, v) - 1.12, 11.4 + v * 11.2) for x, v in ((.0, .66), (1.8, .60), (3.5, .50), (4.9, .36), (6.0, .14))], 6), np.linspace(.17, .07, 25), g, 7)
    t.held = ("palm",); return t


def heart_of_auralis():
    t = Thing("heart-of-auralis"); t.glass = "#e6f7ee"; g, b = old_gold(), brass(.4)
    with t.moved(shift(0, 0, 24) @ turn("X", math.pi / 2)):
        t.turned(curve([[.02, 2.6], [2.5, 2.3], [4.3, 1.2], [4.6, 0], [4.3, -1.2], [2.5, -2.3], [.02, -2.6]], 5), g, 64, "glass")
        for k in range(6): r = 5.6 + k * 2.15; t.turned([[r - .85, -1.0], [r + .85, -1.0], [r + .85, -.2], [r - .55, 2.0 - k * .1], [r - .85, 1.9 - k * .1], [r - .85, -1.0]], g, 96, "glass", smooth=20)
        for k in range(7): t.turned([[4.62 + k * 2.15 - .10, -1.2], [4.62 + k * 2.15 + .10, -1.2], [4.62 + k * 2.15 + .10, 1.0], [4.62 + k * 2.15 - .10, 1.0], [4.62 + k * 2.15 - .10, -1.2]], g, 96, smooth=30)
        t.turned([[17.4, -2.0], [18.9, -2.0], [19.2, -1.4], [19.2, 1.6], [18.9, 2.2], [17.4, 2.2], [17.4, -2.0]], g, 120, smooth=30)
        for k in range(8): a = TAU * (k + .5) / 8; rod(t, (4.6 * math.cos(a), 4.6 * math.sin(a), -1.1), (17.6 * math.cos(a), 17.6 * math.sin(a), -1.1), .22, g, 8); t.ball((18.3 * math.cos(a), 18.3 * math.sin(a), 2.2), .5, b, many=14)
    for s in (-1, 1): t.tube(curve([(s * 19.4, 0, 24), (s * 20.8, 0, 22), (s * 20.4, 0, 13), (s * 14, 0, 5), (s * 6, 0, 2.6)], 8), .9, b, 12); t.ball((s * 19.9, 0, 24), 1.5, g, many=22)
    t.turned(curve([[.05, 0], [11, 0], [11.4, .5], [11, 1.2], [7.5, 1.8], [6.4, 2.8], [.05, 3.0]], 5), b, 72); return t


def fog_bell():
    t = Thing("fog-bell"); fe, ru = black_iron(), rusty(); t.turned(curve([[15.5, 0], [16.6, .4], [16.2, 1.8], [14.0, 5.2], [11.6, 11], [10.4, 17], [9.4, 22], [7.6, 25.2], [3.4, 27], [.05, 27.2]], 6), fe, 96); t.turned(curve([[15.5, 0], [14.4, .6], [12.6, 5], [10.4, 11], [9.2, 17], [8.0, 22], [.05, 25]], 5), ru, 72)
    for z, r in ((4.0, 15.0), (7.6, 13.3), (21.6, 9.75)): ring(t, r, .28, fe, (0, 0, z), many=80, sides=8)
    g = random.Random(12)   # The oath round its rim: cut signs, three strokes each.
    for k in range(26):
        a = TAU * k / 26; c, s = math.cos(a), math.sin(a)
        for _ in range(3): z0, z1 = g.uniform(4.6, 7.0), g.uniform(4.6, 7.0); d0, d1 = g.uniform(-.055, .055), g.uniform(-.055, .055); f = lambda z, d: ((14.95 - (z - 4) * .48) * math.cos(a + d), (14.95 - (z - 4) * .48) * math.sin(a + d), z); rod(t, f(z0, d0), f(z1, d1), .20, ru, 6)
    for q in range(4): a = TAU * q / 4; t.tube(curve([(1.2 * math.cos(a), 1.2 * math.sin(a), 26.6), (3.2 * math.cos(a), 3.2 * math.sin(a), 29), (2.0 * math.cos(a), 2.0 * math.sin(a), 31.4), (0, 0, 31.8)], 5), .65, fe, 10)
    ring(t, 2.0, .6, ru, (0, 0, 33.2), (1, 0, 0), 28, 10); rope(t, curve([(0, .3, 34.6), (1, 1, 35.4), (4, 2, 33), (8, 4, 28.4), (11, 7, 22), (13, 8, 14)], 10), .7, cord()); rod(t, (0, 0, 24), (.8, 0, 4), .5, fe); t.ball((.9, 0, 2.6), 2.1, ru, many=24)
    c = coral("#cfd0bd", "#a8ad96")
    for k in range(16): a, z = g.uniform(-.7, .9), g.uniform(8, 19); r = np.interp(z, [8, 11, 17, 22], [12.8, 11.6, 10.4, 9.4]); at(t, (r * math.cos(a), r * math.sin(a), z), lambda q=g.uniform(.45, .95): t.turned([[q * 1.05, -.1 * q], [q * .95, .25 * q], [q * .62, .85 * q], [q * .40, .85 * q], [q * .30, .2 * q], [.01, .15 * q]], c, 14), (math.cos(a), math.sin(a), .1))
    return t


def last_page():
    t = Thing("last-page"); p = paper("#dccba0", "#c2a970", "#2a2118", 1.05, .5, 1); g = random.Random(4); tear = [g.uniform(-.35, .35) for _ in range(60)]; L = []
    for i, x in enumerate(np.linspace(-8.4, 8.4, 40)): L.append([(x + (tear[j] if i == 0 else 0), y + (tear[i] * .25 if j in (0, 47) else 0), .25 + 1.1 * (abs(x) / 8.4) ** 4 + .35 * math.sin(y * .33 + 1) * math.cos(x * .2) + 1.9 * max(0, (y - 7.5) / 4.3) ** 2 * (x + 9) / 14) for j, y in enumerate(np.linspace(-11.8, 11.8, 48))])
    t.sheet(L, p, smooth=88); t.sheet([[(a, b, c + .035) for a, b, c in row] for row in L], p, smooth=88, flip=True); t.held = ("page",); return t


def answering_pearl():
    t = Thing("answering-pearl"); t.glow = dict(color="#fff0e4", edge="#f2b8b0", bright=1.0); scallop(t, 7.2, shell("#e9dcc6", "#b99a7c", "#f6efe4"), (0, 0, .3), 11, .34); P = nacre(); t.ball((0, .4, 4.6), 3.7, P, "pearl", 56); g = random.Random(2)
    for k in range(9): a = g.uniform(0, TAU); t.ball((3.6 * math.cos(a) * g.uniform(.8, 1.1), 3.2 * math.sin(a), 1.3 + g.uniform(0, .4)), g.uniform(.25, .55), P, "pearl", 14)
    ring(t, 2.6, .07, white_gold(), (0, .4, 2.05), many=40, sides=6); t.held = ("palm",); return t


def widows_strand():
    t = Thing("widows-strand"); P, si = stone("#7d8288", "#aab0b4"), silver(); g = random.Random(31); path = curve([(-7.6, -1, .6), (-6.2, 4.4, .6), (-1.5, 6.6, .6), (4.0, 6.0, .6), (7.4, 2.4, .6), (6.6, -2.2, .6), (2.6, -4.4, .6), (-.6, -6.6, .6), (-4.6, -5.4, .6)], 40, True); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); t.tube(path, .05, si, 5, closed=True)
    N = stone("#8a9096", "#6c7177")
    for k in range(31): s = d[-1] * (k + .5) / 31.6; q = [np.interp(s, d, path[:, j]) for j in range(3)]; r = .62 + .24 * math.sin(math.pi * k / 30); t.ball((q[0], q[1], r + .02), r, P if k % 3 else N, "pearl", 26)
    ring(t, .55, .10, si, (-7.0, -3.2, .3), many=24, sides=8); t.held = ("hung", (0, 6.5, .6)); return t


def false_moon():
    t = Thing("false-moon"); t.glow = dict(color="#fdfdf6", edge="#a9d4e6", bright=1.3); t.glass = "#eef7ff"; t.ball((0, 0, 6.4), 4.2, white_gold(), "glow", 48); t.ball((0, 0, 6.4), 5.6, white_gold(), "glass", 56); b = bronze(.35); t.turned(curve([[.05, 0], [3.0, 0], [3.4, .3], [2.6, 1.0], [2.9, 1.5], [3.3, 1.9], [2.9, 2.0], [.05, 1.6]], 5), b, 56)
    for k in range(3): a = TAU * k / 3; t.tube(curve([(2.8 * math.cos(a), 2.8 * math.sin(a), 1.4), (4.6 * math.cos(a), 4.6 * math.sin(a), 2.9), (5.6 * math.cos(a), 5.6 * math.sin(a), 5.0), (5.75 * math.cos(a), 5.75 * math.sin(a), 6.6)], 5), np.linspace(.3, .12, 16), b, 8)
    t.tube(curve([(-1.0, -2.5, .62), (-.5, -2.75, .9), (0, -2.8, .6), (.5, -2.75, .95), (1.0, -2.5, .6)], 5), .06, b, 5); t.held = ("palm",); return t


# --- Loot ------------------------------------------------------------------------------------------------------------------------------------------------------
def lamp_token():
    t = Thing("lamp-token"); b = brass(.45); coin(t, (0, 0, 0), 1.9, b, 0, 0); t.plate([(-.34, -1.0), (.34, -1.0), (.2, .5), (-.2, .5)], .16, b, bevel=.04); [t.sheet([[(p[0], p[1], p[2] + .24) for p in row] for row in [[(-.02, -.02, 0), (.02, .02, 0)]]], b) for _ in ()]
    with t.moved(shift(0, 0, .22)):
        t.plate([(-.36, -1.05), (.36, -1.05), (.2, .42), (-.2, .42)], .10, b, bevel=.03); t.plate([(-.3, .46), (.3, .46), (.3, .84), (0, 1.1), (-.3, .84)], .12, b, bevel=.03)
        for s in (-1, 1):
            for e in (-.18, .0, .18): rod(t, (s * .42, .66 + e * .5, .02), (s * 1.18, .66 + e * 2.4, .02), .045, b, 5)
        for y in (-1.22,): t.tube([(x, y + .07 * math.sin(x * 9), .02) for x in np.linspace(-.95, .95, 30)], .05, b, 5)
    t.held = ("palm",); return t


def pearl_purse():
    t = Thing("pearl-purse"); e = leather("#33443f", "#1b2826"); sack(t, (0, 0, 0), 9.5, 9.5, e, 3, None, True); P = nacre(); heap(t, (0, 0, 5.6), 6.6, 5.4, 1.3, 46, lambda k, p, g: t.ball(p, g.uniform(.5, .78), P, "pearl", 14), 5); heap(t, (5.6, -3.8, .55), 5, 4, 0, 6, lambda k, p, g: t.ball(p, .55, P, "pearl", 14), 9); c = cord(); rope(t, curve([(-3.9, -2.6, 6.4), (-5.8, -4.2, 4), (-6.2, -5, 1), (-3.8, -6.2, .3), (-1.2, -6.6, .3)], 9), .16, c); t.held = ("palm",); return t


def tally_cord():
    t = Thing("tally-cord"); a, b, r = cord(), sacking("#7a3a28", "#9c5136"), sacking("#2f4c5a", "#47707c"); g = random.Random(6); rope(t, curve([(-9, 5.2, .5), (-4, 6.0, .6), (2, 5.4, .5), (9, 5.9, .6)], 16), .42, a)
    for k in range(9):
        x = -7.6 + k * 1.9; m = (a, b, r)[g.choice([0, 0, 1, 2])]; long = g.uniform(7, 12); path = curve([(x, 5.7, .5), (x + g.uniform(-.4, .4), 5.7 - long * .33, .3), (x + g.uniform(-.7, .7), 5.7 - long * .66, .3), (x + g.uniform(-.9, .9), 5.7 - long, .3)], 10); rope(t, path, .19, m); lump(t, (x, 5.7, .75), .62, k, m, (1, .8, .7), .15, 14)
        for q in sorted(g.sample(range(6, 28), g.randint(2, 4))): lump(t, tuple(path[q]), .44, k * 7 + q, m, (1.1, .9, .8), .22, 12)
    t.held = ("hung", (0, 5.6, .5)); return t


def bottle_letter():
    t = Thing("bottle-letter"); t.glass = "#bfe0c4"; m = plain("#fff")
    with t.moved(shift(0, 0, 3.9) @ turn("Y", math.pi / 2) @ shift(0, 0, -12)):
        bottle(t, curve([[2.6, 0], [3.6, .3], [3.8, 1.2], [3.8, 13], [3.4, 15.4], [1.6, 18], [1.25, 20], [1.25, 22.6], [1.6, 22.8], [1.6, 23.6], [1.3, 23.8]], 4), m, .24); at(t, (0, 0, 21.4), lambda: cork(t, (0, 0, 0), 1.0, 3.4, wood("#8a6a44", "#b08e62", 2))); L = [[((.75 + 1.05 * a / (TAU * 2.6)) * math.cos(a), (.75 + 1.05 * a / (TAU * 2.6)) * math.sin(a), z) for z in np.linspace(2, 14.5, 8)] for a in np.linspace(0, TAU * 2.6, 60)]; p = paper(ink="#2a2118", every=1.0, up=0); t.sheet(L, p, smooth=80); t.sheet([[(x * 1.02, y * 1.02, z) for x, y, z in r] for r in L], p, smooth=80, flip=True); ring(t, 1.95, .12, sacking("#7a2c22", "#94402f"), (0, 0, 8), many=30, sides=7)
        for z in (19.4, 19.75, 20.1): ring(t, 1.34, .13, cord(), (0, 0, z), many=28, sides=6)
    t.held = ("bar", (6, 0, 3.9)); return t


def floor_tile():
    t = Thing("floor-tile"); c = rock("#a89880", "#c6b99f", "#7a6b55"); g = glaze("#114a66", "#1f7490", None, .8); o = [(-7, -7), (6.8, -7), (7, 3.6), (5.4, 5.2), (3.2, 5.6), (1.8, 7), (-7, 7)]
    with t.moved(shift(0, 0, .8)): t.plate(o, 1.6, c, bevel=.18)
    with t.moved(shift(0, 0, 1.66)): t.plate([(x * .975, y * .975) for x, y in o], .22, g, bevel=.08)
    w = glaze("#e9e2cf", "#d8cdb2", None, .7)
    for k, r in enumerate((2.6, 4.4, 6.2, 8.0)):
        pts = [(-7 + r * math.cos(a), -5 + r * math.sin(a)) for a in np.linspace(-.1, 2.2, 40)]; pts = [(x, y, 1.80) for x, y in pts if -6.6 < x < 6.4 and -6.5 < y < 6.5 and x + y < 9.6]; t.tube(pts, np.linspace(.36, .10, len(pts)), w, 8, flat=.35)
    t.held = ("palm",); return t


def _breather(name, broken):
    t = Thing(name); sh, ru, b = shell("#dfe6dc", "#8fb0a6", "#f4f2e6"), rubber(), brass(.5); n = 13; L = []
    for th in np.linspace(.0, 1.0, 26): L.append([(6.2 * math.sin(math.pi * (.12 + .80 * th)) ** .7 * math.cos(a) * (1 + .04 * math.cos(n * a)), -5.2 * math.sin(math.pi * (.5 * th)) ** 1.2 - .5 * math.sin(a * 2) ** 2, 8 + 7.4 * (th * .0 + 1) * math.sin(a) * math.sin(math.pi * (.12 + .80 * th)) ** .7) for a in np.linspace(0, TAU, 65)[:-1]])
    L = [[((1 - q) * 6.0 * math.cos(a) * (1 + .025 * math.cos(n * a)), -1.2 - 4.6 * (1 - (1 - q) ** 2.2) ** .75, 8 + (1 - q) * 7.4 * math.sin(a) * (1 + .025 * math.cos(n * a))) for a in np.arange(78) / 78 * TAU] for q in np.linspace(0, .985, 22)]; t.sheet(L, sh, round_v=True, smooth=70, flip=True); t.sheet([[(x * .93, y + .35, 8 + (z - 8) * .93) for x, y, z in r] for r in L], ru, round_v=True, smooth=70); t.tube([(6.05 * math.cos(a), -1.0, 8 + 7.45 * math.sin(a)) for a in np.arange(64) / 64 * TAU], .62, ru, 12, closed=True)
    for s in (-1, 1):
        with t.moved(shift(s * 4.6, -3.6, 6.2) @ turn("Z", s * .75) @ turn("X", math.pi / 2)): t.turned([[2.3, -1.4], [2.45, 0], [2.6, .3], [2.6, 1.5], [2.3, 1.8], [2.0, 1.6], [2.0, .6], [.05, .6]], b, 40, smooth=40); [t.sheet([[(x, y0, .7), (x, y0 + .34, 1.5)] for x in np.linspace(-1.9 * math.sqrt(1 - (y0 / 2) ** 2), 1.9 * math.sqrt(1 - (y0 / 2) ** 2), 6)], leather("#8a4a46", "#6a3030")) for y0 in np.linspace(-1.6, 1.4, 6)]
        t.tube(curve([(s * 6.0, -.8, 10.4), (s * 9.4, 2.2, 10.8), (s * 8.4, 8.0, 10.6), (s * 1.0, 10.2, 10.4)], 8), .55, leather("#3a4d49", "#22312f"), 8, flat=.35); t.tube(curve([(s * 5.8, -.8, 5.4), (s * 9.0, 2.0, 4.6), (s * 7.8, 7.4, 4.6), (s * 1.0, 9.6, 5.0)], 8), .55, leather("#3a4d49", "#22312f"), 8, flat=.35)
    box(t, (0, 10.0, 4.2), (2.2, .5, 6.8), b, .15); t.ball((0, -5.8, 8), 1.2, b, many=22, squash=(1, .5, 1))
    if broken:
        line = [(.6, -5.85, 9.0), (1.2, -5.75, 10.2), (.7, -5.45, 11.2), (1.9, -4.9, 12.2), (1.5, -4.2, 13.2), (2.3, -2.9, 14.4)]; t.tube(curve(line, 5), np.linspace(.05, .30, 26), plain("#0b0c0c", .9), 6); t.tube(curve([(.7, -5.5, 11.2), (-.7, -5.3, 11.7), (-1.4, -4.6, 12.9)], 5), np.linspace(.16, .04, 11), plain("#0b0c0c", .9), 6)
    t.held = ("palm",); return t


def cracked_breather(): return _breather("cracked-breather", True)
def breather(): return _breather("breather", False)


def smoked_eel():
    t = Thing("smoked-eel"); tin = metal("#8d9294", "#b4b7b6", "#dfe2e0", "#2a261f", "#7c4a24", .45, .32); lab = paper("#c9b27c", "#a98a52", "#5a2418", 1.1, .5, 2); k = .62; t.turned([[.05, .25], [5.1, .2], [5.2, 0], [5.45, 0], [5.5, .3], [5.4, .5], [5.4, 3.0], [5.5, 3.2], [5.45, 3.5], [5.2, 3.5], [5.1, 3.25], [.05, 3.2]], tin, 72, bend=lambda r, z, a, n: (r * (1 if abs(math.sin(a)) < 9 else 1), z)); t.turned([[5.42, .75], [5.46, .78], [5.46, 2.72], [5.42, 2.75]], lab, 72)
    for a0 in (0,): ring(t, 3.6, .07, tin, (0, 0, 3.24), many=48, sides=6); t.tube(curve([(-2.5, 1.2, 3.3), (-1.2, -.4, 3.35), (.4, .7, 3.35), (1.8, -.5, 3.35), (2.7, .4, 3.3)], 8), np.linspace(.34, .10, 33), tin, 8, flat=.5); t.ball((-2.5, 1.25, 3.3), .42, tin, many=12, squash=(1.2, 1, .5))
    t.held = ("palm",); return t


def hull_plaster():
    t = Thing("hull-plaster"); p, st, g = paint("#c9b13a", "#b99c2c", "#7d8386", .5, .9), steel(), rock("#6f7470", "#8d918b", rough=.7); t.turned([[.05, .3], [9.2, .3], [9.4, 0], [9.7, .2], [9.6, .8], [10.2, 17], [10.5, 17.2], [10.5, 17.8], [10.0, 17.8], [9.6, 16.8], [9.1, 14.2], [.05, 14.6]], p, 64); L = [[(q * 9.3 * math.cos(a), q * 9.3 * math.sin(a), 14.4 + 1.1 * math.sin(3 * a + q * 5) * q * (1 - q) * 3 + 1.4 * (1 - q)) for a in np.arange(40) / 40 * TAU] for q in np.linspace(.02, 1, 16)]; t.sheet(L, g, round_v=True, flip=True)
    for r, a, z in ((9.7, .4, 3), (9.9, .7, 8), (10.0, 5.8, 12)): lump(t, (r * math.cos(a), r * math.sin(a), z), 1.3, int(z), g, (.5, .7, 1.4), .3, 14)
    t.tube(curve([(-10.4, 0, 15.6), (-11.6, 0, 20), (-7, 0, 25.5), (0, 0, 27), (7, 0, 25.5), (11.6, 0, 20), (10.4, 0, 15.6)], 8), .28, st, 8); t.tube([(x, 0, 27 - .036 * x * x) for x in np.linspace(-3.4, 3.4, 10)], .8, wood("#7a5636", "#a07a50"), 12)
    with t.moved(shift(2, -1, 15.4) @ turn("Y", .5) @ turn("X", -.35)): box(t, (0, 0, 0), (5.2, .25, 7.5), st, .08); rod(t, (0, 0, 7.2), (0, 0, 9.4), .45, st); rod(t, (0, 0, 9.2), (0, 0, 16.4), 1.05, wood("#6a3a24", "#8f5838", 2), 16)
    t.held = ("bar", (0, 0, 27)); return t


def two_floored_crate():
    t = Thing("two-floored-crate"); w, n, k = wood("#5f4a30", "#8f744c"), rusty(), leaf("#2f3a22", "#56623a"); crate(t, 62, 42, 40, w, n, 5, .5); box(t, (0, 0, 22), (57, 37, 1.2), w, .2); g = random.Random(8)
    for i in range(60): x, y = g.uniform(-24, 24), g.uniform(-14, 14); a = g.uniform(0, 3.1); t.tube(curve([(x - 7 * math.cos(a), y - 5 * math.sin(a), g.uniform(24, 33)), (x, y, g.uniform(28, 38)), (x + 7 * math.cos(a), y + 5 * math.sin(a), g.uniform(24, 33))], 5), g.uniform(.7, 1.3), k, 6, flat=.22)
    box(t, (0, -20.9, 9), (17, 1.0, 6.6), w, .15); ring(t, 1.8, .3, n, (0, -22.0, 12.2), (0, 1, .2), 20, 8); return t


def singing_splinter():
    t = Thing("singing-splinter"); t.glow = dict(color="#e6fff6", edge="#8fe0cc", bright=.9); P = nacre(); out = [(-.9, -8), (.4, -7.2), (1.5, -3.6), (1.9, .4), (1.2, 4.2), (.3, 8.6), (-.5, 6.0), (-1.4, 2.0), (-1.7, -2.4)]; mid = np.array([.1, 0]); L = [[(x, y, 0.35 + .10 * math.sin(y)) for x, y in out], [(mid[0] + (x - mid[0]) * .55, y * .82, 1.15 + .12 * math.sin(y * 2)) for x, y in out], [(mid[0] + (x - .1) * .1, y * .5, 1.5) for x, y in out]]; t.sheet(L, P, "pearl", round_v=True, smooth=22, flip=False); t.sheet([[(x, y, .35 + .10 * math.sin(y)) for x, y in out], [(x * .6, y * .8, .02) for x, y in out], [(x * .05, y * .1, 0) for x, y in out]], P, "pearl", round_v=True, smooth=22, flip=True); g = random.Random(3)
    for y in (-3, .2, 3.1): t.ball((g.uniform(-.2, .4), y, 1.42), .16 + .04 * y / 3, P, "glow", 14)
    for y in (-6.4, -6.0, -5.6): ring(t, 1.0, .10, cord(), (-.2, y, .62), (0, 1, 0), 20, 6)
    t.held = ("palm",); return t


def ear_comb():
    t = Thing("ear-comb"); si, sh, P = silver(), shell("#d9c2a0", "#8f6440", "#efe2cc"), nacre(); arc = [(6.2 * math.cos(a), 6.2 * math.sin(a), .4 + 1.6 * math.sin((a - .4) * 1.35)) for a in np.linspace(.4, 2.74, 40)]; t.tube(arc, .34 + .14 * np.sin(np.linspace(0, math.pi, 40)), si, 12, flat=.7)
    for k in range(17): a = .52 + k * 2.1 / 16; z = .4 + 1.6 * math.sin((a - .4) * 1.35); q = 3.6 - .8 * abs(k - 8) / 8; t.tube(curve([(6.1 * math.cos(a), 6.1 * math.sin(a), z), ((6.1 - q * .5) * math.cos(a), (6.1 - q * .5) * math.sin(a), z - .5), ((6.1 - q) * math.cos(a), (6.1 - q) * math.sin(a), z - 1.3)], 4), np.linspace(.17, .05, 9), sh, 7)
    for a, r in ((.75, .32), (1.1, .4), (1.57, .55), (2.04, .4), (2.39, .32)): z = .4 + 1.6 * math.sin((a - .4) * 1.35); t.ball((6.75 * math.cos(a), 6.75 * math.sin(a), z + .15), r, P, "pearl", 20); ring(t, r * .95, .07, si, (6.6 * math.cos(a), 6.6 * math.sin(a), z + .1), (math.cos(a), math.sin(a), 0), 20, 6)
    for q in (-1, 1): t.tube(curve([(q * 5.6, 2.6, .4), (q * 6.9, 3.4, .3), (q * 7.3, 5.0, .4), (q * 6.5, 6.0, .5), (q * 5.9, 5.3, .5)], 6), np.linspace(.26, .08, 25), si, 8)
    t.held = ("palm",); return t


def low_tide_veil():
    t = Thing("low-tide-veil"); c = cloth("#6f7a7e", "#9aa4a6", 9, .55, .5); si = silver(); ring(t, 4.6, .16, si, (0, 0, 6.6), many=48, sides=8)
    L = [[((4.6 + 3.6 * u ** 1.6 + (.25 + 1.5 * u) * math.sin(9 * a + 2 * u) * .5 + .5 * u * math.sin(4 * a)) * math.cos(a), (4.6 + 3.6 * u ** 1.6 + (.25 + 1.5 * u) * math.sin(9 * a + 2 * u) * .5) * math.sin(a), max(.1, 6.6 - 6.4 * u ** .8)) for a in np.arange(120) / 120 * TAU] for u in np.linspace(0, 1, 18)]; t.sheet(L, c, round_v=True, smooth=85); t.sheet([[(x * .985, y * .985, z) for x, y, z in r] for r in L], c, round_v=True, smooth=85, flip=True)
    for k in range(12): a = TAU * k / 12; t.ball((4.6 * math.cos(a), 4.6 * math.sin(a), 6.9), .22, nacre(), "pearl", 12)
    t.held = ("palm",); return t


def log_spool():
    t = Thing("log-spool"); p, st, co, bl = paint("#8f3224", "#a5402e", "#8b9094"), steel(), copper(.15), plain("#17181a", .5)
    with t.moved(shift(0, 0, 5.4) @ turn("X", math.pi / 2)):
        for z in (-2.6, 2.2): t.plate(flat(5.3, 64), .4, p, [flat(.75, 20), *[flat(1.05, 20, 3.2 * math.cos(a), 3.2 * math.sin(a)) for a in np.arange(5) / 5 * TAU]], .1) if z > 9 else at(t, (0, 0, z + .2), lambda: t.plate(flat(5.3, 64), .4, p, [flat(.75, 20), *[flat(1.05, 20, 3.2 * math.cos(a), 3.2 * math.sin(a)) for a in np.arange(5) / 5 * TAU]], .1))
        t.turned([[.75, -2.3], [4.3, -2.3], *[[4.3 + (.10 if k % 2 else -.02), -2.3 + k * .15] for k in range(1, 30)], [4.3, 2.2], [.75, 2.2]], co, 72, smooth=70); t.turned([[.75, -3.0], [1.4, -3.0], [1.4, 2.8], [.75, 2.8], [.75, -3.0]], bl, 32, smooth=30)
    t.tube(curve([(4.2, -.2, 6.4), (6.6, -.6, 5.0), (8.4, -1.5, 2.2), (10.4, -1, .2), (12.4, -2.6, .1)], 9), .06, co, 5); tag(t, (-5.6, -4.8, .1), 3.4, 5.4, paper(ink="#3a1410", every=.9), cord(), (-3.6, -2.4, 3)); t.held = ("bar", (0, 0, 9.8)); return t


def harbour_seal():
    t = Thing("harbour-seal"); g, b = old_gold(), stone("#1f6f7a", "#0f3f4b"); r = 1.12
    with t.moved(shift(0, 0, 1.25) @ turn("X", math.pi / 2)): t.sheet([[((r + .10 * math.cos(b_) + (.10 if math.sin(a) > .5 else 0)) * math.cos(a), (r + .13 * math.cos(b_)) * math.sin(a), (.20 + .42 * max(0, math.sin(a)) ** 3) * math.sin(b_)) for b_ in np.arange(12) / 12 * TAU] for a in np.arange(56) / 56 * TAU], g, round_u=True, round_v=True)
    with t.moved(shift(0, 0, 2.38)):
        t.turned([[.6, -.12], [.95, 0], [1.02, .15], [1.02, .32], [.9, .40], [.84, .30], [.02, .30]], g, 40); t.turned([[.02, .33], [.80, .33], [.82, .28]], b, 40)
        t.plate([(-.16, -.5), (.16, -.5), (.09, .22), (-.09, .22)], .16, g, bevel=.03); at(t, (0, 0, .36), lambda: (t.plate([(-.17, -.52), (.17, -.52), (.09, .2), (-.09, .2)], .09, g, bevel=.02), [rod(t, (s * .14, .34, 0), (s * .62, .34 + e, 0), .03, g, 5) for s in (-1, 1) for e in (-.2, 0, .2)], t.ball((0, .34, 0), .11, g, many=10)))
    t.held = ("palm",); return t


def old_tide_ampoule():
    t = Thing("old-tide-ampoule"); t.glow = dict(color="#c8fff0", edge="#2aa896", bright=1.5); t.glass = "#dff5ee"; si = silver()
    bottle(t, curve([[.5, .2], [1.0, .5], [1.15, 1.4], [1.15, 5.6], [.85, 6.7], [.38, 7.4], [.34, 8.2], [.5, 8.5], [.42, 8.9]], 4), si, .17, 36); t.turned(curve([[.02, .55], [.78, .75], [.92, 1.4], [.92, 5.0], [.02, 5.05]], 3), si, 28, "glow"); t.turned([[.02, 8.3], [.46, 8.3], [.6, 8.7], [.52, 9.5], [.3, 9.8], [.02, 9.85]], wax("#8c2f26", "#a8443a"), 24)
    for z in (1.5, 5.4): ring(t, 1.19, .09, si, (0, 0, z), many=32, sides=7)
    for k in range(4): a = TAU * k / 4; rod(t, (1.2 * math.cos(a), 1.2 * math.sin(a), 1.5), (1.2 * math.cos(a), 1.2 * math.sin(a), 5.4), .07, si, 6)
    t.turned([[.02, 0], [1.0, 0], [1.15, .2], [1.05, .5], [.6, .55]], si, 32); t.held = ("palm",); return t


def star_glass():
    t = Thing("star-glass"); st, bl = bronze(.4), plain("#0a0c12", .06); w = plain("#dfe9f2", .4); g = random.Random(77)
    with t.moved(shift(0, 0, .55)):
        t.turned([[.02, -.25], [8.6, -.25], [8.8, 0], [8.6, .25], [.02, .25]], bl, 72); t.turned([[8.5, -.5], [9.4, -.55], [9.6, 0], [9.4, .55], [8.5, .5], [8.5, -.5]], st, 80, smooth=40); S = [(g.uniform(.6, 7.9), g.uniform(0, TAU)) for _ in range(42)]; P = [(r * math.cos(a), r * math.sin(a)) for r, a in S]
        for k, (x, y) in enumerate(P): t.ball((x, y, .26), g.choice([.07, .09, .12, .18]), w, many=8, squash=(1, 1, .3))
        for k in range(18): q = min((p for p in P if p != P[k]), key=lambda p: math.hypot(p[0] - P[k][0], p[1] - P[k][1])); rod(t, (*P[k], .25), (*q, .25), .028, w, 5)
        for r in (3.0, 5.6): ring(t, r, .025, w, (0, 0, .25), many=64, sides=5)
        for k in range(24): a = TAU * k / 24; rod(t, (8.75 * math.cos(a), 8.75 * math.sin(a), .56), (9.2 * math.cos(a), 9.2 * math.sin(a), .56), .05, w, 5)
    ring(t, 1.1, .22, st, (0, 10.6, .55), (0, 0, 1), 28, 8); rope(t, curve([(0, 11.6, .5), (2, 13, .4), (5, 13.4, .3), (8, 12, .3), (10.5, 9, .3)], 9), .2, cord()); t.held = ("page",); return t


def wreckers_lamp():
    t = Thing("wreckers-lamp"); t.glow = dict(color="#ffe9c2", edge="#ff7d2e", bright=3.0); t.glass = "#ffe6bf"; r, k, b = rusty(), black_iron(), brass(1.); box(t, (0, 0, 0), (17, 15, 1.4), k, .3); box(t, (0, 0, 1.4), (15, 13, 2), r, .3)
    for x in (-1, 1):
        for y in (-1, 1): box(t, (x * 6.9, y * 5.9, 3.2), (1.2, 1.2, 15.6), k, .15)
    box(t, (0, 5.9, 3.4), (12.8, .5, 15.2), r, .1); box(t, (-6.9, 0, 3.4), (.5, 11, 15.2), r, .1); box(t, (6.9, 0, 3.4), (.5, 11, 15.2), r, .1); box(t, (0, 0, 18.6), (16.4, 14.4, 1.2), k, .3)
    for n, (w, d, z) in enumerate(((13.5, 11.5, 19.8), (10, 8.4, 21.2), (6.4, 5.2, 22.6))): box(t, (0, 0, z), (w, d, 1.5), r, .3)
    t.turned([[1.8, 24], [1.9, 26.4], [3.2, 26.7], [3.0, 27.3], [.05, 28.2]], k, 28)
    with t.moved(shift(0, -6.0, 10.8) @ turn("X", math.pi / 2)): t.turned(curve([[.02, 1.6], [2.4, 1.3], [4.3, .3], [4.4, 0]], 4), b, 48, "glass"); t.turned([[4.3, -.4], [5.4, -.4], [5.5, .4], [5.2, .8], [4.4, .7], [4.3, -.4]], b, 48, smooth=35); [ring(t, q, .10, b, (0, 0, 1.2 - .06 * q * q * .8), many=40, sides=6) for q in (1.5, 2.8)]
    t.ball((0, 0, 9.6), 2.3, b, "glow", 24, (1, 1, 1.25)); t.turned([[.05, 3.4], [2.8, 3.4], [2.9, 5.4], [1.2, 6.2], [.8, 7.4], [.05, 7.4]], b, 28)
    # The shutter that makes it blink: half open, on a lever.
    for n in range(3): 
        with t.moved(shift(0, -8.1, 6.6 + n * 3.0) @ turn("X", .75)): box(t, (0, 0, -1.4), (12.4, .25, 2.9), k, .06)
    for x in (-1, 1): rod(t, (x * 6.4, -8.1, 4.6), (x * 6.4, -8.1, 16.4), .32, k)
    rod(t, (6.4, -8.1, 9.6), (10.4, -8.1, 12), .3, k); t.ball((10.8, -8.1, 12.3), .8, r, many=14); t.tube(curve([(-7.4, 0, 19.6), (-9.4, 0, 26), (-5, 0, 32), (0, 0, 33.4), (5, 0, 32), (9.4, 0, 26), (7.4, 0, 19.6)], 8), .38, k, 8); t.held = ("bar", (0, 0, 33.4)); return t


def ship_heart():
    t = Thing("ship-heart"); t.glow = dict(color="#ffd8cc", edge="#e0503c", bright=1.6); f, P, g = flesh("#b9595a", "#e0968c", .16, "#7a1a22"), nacre(), old_gold()
    def body(): lump(t, (0, 0, 17), 14, 5, f, (1.0, .82, 1.05), .16, 60); lump(t, (6, -1, 23), 8, 9, f, (1, .9, 1), .14, 40); lump(t, (-7, 1, 22), 7, 11, f, (1, .9, 1), .14, 40)
    t.melted(body, .55, 6, 9000, f)
    for p, r in (([(5, 0, 28), (6, 1, 34), (11, 2, 39), (18, 2, 40)], 2.6), ([(-6, 1, 26), (-8, 2, 33), (-14, 3, 37), (-16, 4, 42)], 2.1), ([(0, 3, 29), (1, 5, 36), (-1, 7, 42)], 1.8), ([(8, 2, 9), (13, 4, 5), (18, 3, 2)], 1.7), ([(-8, 2, 8), (-13, 3, 4), (-19, 1, 2)], 1.5)): q = curve(p, 8); t.tube(q, r * (1 + .06 * np.sin(np.arange(len(q)) * 1.3)), f, 18, ends=False); e, w = q[-1], q[-1] - q[-2]; at(t, tuple(e), lambda r=r: t.turned([[r * .6, -.4], [r * 1.22, -.4], [r * 1.25, .5], [r * 1.05, .8], [r * .62, .7], [r * .55, -.4]], g, 28), tuple(w))
    for s, k in ((1, 0), (-1, 1), (1, 2), (-1, 3), (1, 4)): line = curve([(s * (2 + k), -11.4 + .2 * k, 26 - k * 2), (s * (5 + k), -10.4, 20 - k * 1.5), (s * (3 + k * .5), -11.2, 13 - k), (s * 1, -8.8, 7)], 9); t.tube(line, np.linspace(.42, .16, len(line)), P, 7, "glow")
    t.turned(curve([[.05, 0], [12, 0], [12.6, .8], [10.5, 2.4], [8.4, 5.0], [9.6, 7.6], [9.0, 7.8], [.05, 5]], 5), P, 72, "pearl"); [t.tube(curve([(9.4 * math.cos(a), 9.4 * math.sin(a) * .9, 6.8), (13.4 * math.cos(a), 11.6 * math.sin(a), 12), (14.4 * math.cos(a), 12 * math.sin(a), 18)], 6), np.linspace(.7, .2, 13), g, 9) for a in np.arange(6) / 6 * TAU + .4]; return t


def rooks_map():
    t = Thing("rooks-map"); p = paper("#cdb283", "#a8854f"); ink, red = plain("#241910", .8), plain("#8c1f16", .7); g = random.Random(11); hi = lambda x, y: .15 + 1.5 * (abs(x) / 17) ** 5 + .3 * math.sin(x * .3) * math.cos(y * .3); X, Y = np.linspace(-17, 17, 60), np.linspace(-11.5, 11.5, 40); e = [g.uniform(-.4, .4) for _ in range(60)]; L = [[(x + (e[j] if i in (0, 59) else 0), y + (e[i] if j in (0, 39) else 0), hi(x, y)) for j, y in enumerate(Y)] for i, x in enumerate(X)]; t.sheet(L, p, smooth=85); t.sheet([[(a, b, c + .05) for a, b, c in r] for r in L], p, smooth=85, flip=True); on = lambda pts: [(x, y, hi(x, y) + .06) for x, y in pts]
    for cx, cy, r, s in ((-8.5, 3, 4.6, 1), (3.5, -3.2, 5.0, 4), (10.8, 5, 3.2, 7)): f = [g.uniform(0, 6) for _ in range(3)]; pts = [(cx + r * (1 + .18 * math.sin(3 * a + f[0]) + .10 * math.sin(7 * a + f[1]) + .05 * math.sin(13 * a + f[2])) * math.cos(a), cy + r * .72 * (1 + .18 * math.sin(3 * a + f[0]) + .10 * math.sin(7 * a + f[1])) * math.sin(a)) for a in np.arange(80) / 80 * TAU]; t.tube(on(pts), .07, ink, 5, closed=True); t.tube(on([(cx + (x - cx) * 1.07, cy + (y - cy) * 1.07) for x, y in pts]), .03, ink, 4, closed=True)
    way = curve([(-14, -7, 0), (-10, -4, 0), (-8.2, 2, 0), (-2, 4.6, 0), (2.6, 1, 0), (4, -3.4, 0), (8.4, -1, 0), (10.6, 4.8, 0)], 10); [t.tube(on([tuple(way[k][:2]), tuple(way[k + 1][:2])]), .075, red, 5) for k in range(0, len(way) - 1, 2)]
    for x, y in ((-8.2, 2.6), (4.2, -3.6), (10.8, 5.0)): [t.tube(on([(x - .7 * s, y - .7), (x + .7 * s, y + .7)]), .12, red, 6) for s in (-1, 1)]
    with t.moved(shift(-13, 7.4, .5)): [t.sheet([[(0, 0, .04), (.35 * math.cos(a + .8), .35 * math.sin(a + .8), .03)], [(1.9 * math.cos(a), 1.9 * math.sin(a), .03), (.35 * math.cos(a - .8), .35 * math.sin(a - .8), .03)]], ink) for a in np.arange(4) / 4 * TAU]; ring(t, 1.25, .04, ink, (0, 0, .03), many=32, sides=5)
    b = bone(); [(box(t, (s * 17, 0, .2), (1.0, 24, .7), b, .2)) for s in (-1, 1)]; t.held = ("page",); return t


# --- Trade goods: one load each, drawn as one of the pieces it is made of ------------------------------------------------------------------------------------
def sea_silk():
    t = Thing("sea-silk"); w = wood("#8a7450", "#b39a70"); cs = [cloth("#e8e2d0", "#fbf6e8", 9, .5, .6), cloth("#3f9d97", "#6cc4ba", 9, .5, .6), cloth("#d8b46a", "#ecd08c", 9, .5, .6)]
    for k, (x, z) in enumerate(((-9.4, 0), (9.4, 0), (0, 15.4))):
        with t.moved(shift(0, x, z) if k < 2 else shift(0, 0, z)): rolled(t, 74, 8.8, cs[k], w) if k == 2 else at(t, (0, 0, 0), lambda k=k: (t.turned([[.02, 0]], w) if 0 else None, _roll(t, 74, 8.8, cs[k], w)))
    b = leather("#5a3a24", "#3a2414"); [t.tube(curve([(x, -18.6, 8), (x, -13, 1), (x, 13, 1), (x, 18.6, 8), (x, 9.4, 25.5), (x, 0, 33.4), (x, -9.4, 25.5)], 6, True), .8, b, 8, closed=True, flat=.3) for x in (-22, 22)]; return t


def _roll(t, long, r, stuff, core):
    L = [[(x, (r * (.25 + .75 * a / (TAU * 4))) * math.sin(a), r - (r * (.25 + .75 * a / (TAU * 4))) * math.cos(a)) for x in np.linspace(-long / 2, long / 2, 8)] for a in np.linspace(0, TAU * 4, 100)]; t.sheet(L, stuff, smooth=80); t.sheet([[(p[0], p[1] * 1.012, r + (p[2] - r) * 1.012) for p in row] for row in L], stuff, smooth=80, flip=True); rod(t, (-long / 2 - 2, 0, r), (long / 2 + 2, 0, r), r * .24, core, 16)


def moon_salt():
    t = Thing("moon-salt"); w, s = wood("#8d7f66", "#b5a88c"), crystal("#e9edf0", "#ffffff", .3); cask(t, 24, 26, w, steel(), 20, .06, (.12, .86), False); L = [[(q * 21 * math.cos(a), q * 21 * math.sin(a), 21 + 11 * (1 - q) ** 1.1 + .7 * math.sin(5 * a + 9 * q)) for a in np.arange(44) / 44 * TAU] for q in np.linspace(.02, 1, 16)]; t.sheet(L, grains("#dfe6ea", "#ffffff", 2.2, .4), round_v=True, flip=True); heap(t, (0, 0, 21.4), 38, 38, 10, 90, lambda k, p, g: gem(t, p, g.uniform(.6, 1.5), g.uniform(1, 2.4), 4, s, way=(g.gauss(0, 1), g.gauss(0, 1), g.uniform(.2, 1))), 4); st = wood("#7a6a4e", "#a08d6a", 2)
    with t.moved(shift(7, -4, 28) @ turn("Y", .7) @ turn("X", .2)): rod(t, (0, 0, 0), (0, 0, 26), 1.1, st, 12); t.plate([(-5, -5), (5, -5), (6, 5), (-6, 5)], .8, st, bevel=.2)
    return t


def keepers_oil():
    t = Thing("keepers-oil"); cask(t, 26, 62, wood("#4a3826", "#75593a", 2), brass(.5), 18, .15); b = brass(.3)
    with t.moved(shift(0, -24.5, 12) @ turn("X", math.pi / 2)): t.turned([[.05, -2], [2.2, -2], [2.2, 3.5], [1.6, 4], [1.6, 8], [.05, 8]], b, 24, smooth=35)
    rod(t, (0, -31, 13), (0, -31, 8), 1.4, b); rod(t, (0, -29, 13), (0, -29, 17), .7, b); box(t, (0, -29, 16.6), (6, 1.2, 1.2), b, .3)
    with t.moved(shift(0, -26.4, 36) @ turn("X", math.pi / 2)): ring(t, 7.4, .5, b, many=48, sides=8); t.plate([(-1.6, -4.5), (1.6, -4.5), (1.0, 2.4), (-1.0, 2.4)], .8, b, bevel=.15); [rod(t, (s * 1.8, 3.6, 0), (s * 5.6, 3.6 + e, 0), .3, b, 6) for s in (-1, 1) for e in (-2, 0, 2)]; t.ball((0, 3.8, 0), 1.3, b, many=14)
    return t


def reef_glass():
    t = Thing("reef-glass"); t.glass = "#7fd1ae"; w = wood("#7d6847", "#a68e66"); box(t, (0, 0, 0), (78, 30, 4), w, .6); g = plain("#fff")
    for x in (-34, 34): box(t, (x, 0, 4), (4, 26, 5), w, .5); [rod(t, (x, s * 11, 8), (x, s * 7.5, 46), 1.4, w, 10) for s in (-1, 1)]
    for k in range(5): y = -6 + k * 3; box(t, (0, y, 6.5), (64, 1.1, 50 - (k % 2) * 4), g, .3, "glass")
    f = sacking("#c8b88f", "#ddd0ac"); [box(t, (x, 0, 53.6), (7, 16, 3.4), f, 1.2) for x in (-20, 20)]; [rope(t, curve([(x, -9, 5), (x, -9.6, 30), (x, -7, 57.4), (x, 7, 57.4), (x, 9.6, 30), (x, 9, 5)], 8), .6, cord()) for x in (-20, 20)]; return t


def glass_eels():
    t = Thing("glass-eels"); t.glass = "#cfeee8"; b, w = brass(.5), wood("#4d3a28", "#75593c"); e = plain("#cfe0da", .15, 0., "#a9c6c0"); box(t, (0, 0, 0), (66, 38, 6), w, .8); box(t, (0, 0, 6), (60, 32, 32), plain("#fff"), .8, "glass")
    for x in (-1, 1):
        for y in (-1, 1): box(t, (x * 30.4, y * 16.4, 6), (2.2, 2.2, 32), b, .3)
    for y in (-1, 1): box(t, (0, y * 16.4, 37), (63, 2.2, 2.2), b, .3)
    for x in (-1, 1): box(t, (x * 30.4, 0, 37), (2.2, 33, 2.2), b, .3)
    g = random.Random(5); dark = plain("#1c1f22", .3)
    for k in range(16): x, y, z = g.uniform(-22, 22), g.uniform(-10, 10), g.uniform(11, 33); a, l = g.uniform(0, 6), g.uniform(9, 14); q = [(max(-28, min(28, x + (u - .5) * l * 2 * math.cos(a) - 1.8 * math.sin(a) * math.sin(u * 7 + k))), max(-14, min(14, y + (u - .5) * l * math.sin(a) + 1.8 * math.cos(a) * math.sin(u * 7 + k))), z + 1.6 * math.sin(u * 5 + k * 2)) for u in np.linspace(0, 1, 22)]; t.tube(q, .85 * np.sin(np.linspace(.35, math.pi - .05, 22)) ** .5, e, 8); t.ball((q[0][0], q[0][1], q[0][2] + .4), .3, dark, many=8)
    t.sheet([[(x, y, 35 + .3 * math.sin(x * .3 + y * .4)) for y in np.linspace(-15.4, 15.4, 12)] for x in np.linspace(-29.4, 29.4, 24)], plain("#fff"), "glass"); knob(t, (24, 0, 38.6), (0, 0, 1), 3, b); t.tube(curve([(24, 0, 41), (26, 0, 46), (34, 4, 44), (36, 6, 30), (34, 8, 10)], 8), .9, rubber(), 10); return t


def kelp_flour():
    t = Thing("kelp-flour"); s, c, f = sacking("#8f8a62", "#aaa57c"), cord(), grains("#8fa06a", "#a9b884", 12, .95)
    for k, (x, y, z, o) in enumerate(((-17, 6, 0, 0), (17, 8, 0, 0), (0, -17, 0, 1))): sack(t, (x, y, z), 34, 44 if not o else 34, s, k + 2, c, bool(o))
    L = [[(q * 14 * math.cos(a), -17 + q * 11.4 * math.sin(a), 24.4 + 4.5 * (1 - q * q) + .3 * math.sin(4 * a)) for a in np.arange(36) / 36 * TAU] for q in np.linspace(.02, 1, 12)]; t.sheet(L, f, round_v=True, flip=True)
    with t.moved(shift(3, -19, 26) @ turn("Y", .9)): t.turned([[.05, 0], [3.4, 0], [3.8, 2], [3.8, 6], [3.5, 6], [3.4, 2.2], [.05, .6]], copper(.2), 28); rod(t, (3.6, 0, 4), (13, 0, 7), .7, wood())
    return t


def wound_moss():
    t = Thing("wound-moss"); w = wood("#6d5a3f", "#947d58"); crate(t, 56, 38, 12, w, brass(.6), 2, .4); m = moss(); g = random.Random(3); t.sheet([[(x, y, 7) for y in np.linspace(-17, 17, 8)] for x in np.linspace(-26, 26, 12)], leaf("#3b5b48", "#5b7d63"))
    for k in range(26): lump(t, (g.uniform(-21, 21), g.uniform(-12, 12), g.uniform(8, 11)), g.uniform(4.5, 7), k, m, (1, .9, .62), .42, 20)
    for k in range(3): t.sheet([[(-26 + k * 20 + u, y, 14.5 + 2 * math.sin(y * .2 + k) - abs(y) * .05) for u in (0, 3.4)] for y in np.linspace(-19, 19, 20)], cloth("#d8d2be", "#ece6d2"), smooth=70)
    return t


def drowned_marble():
    t = Thing("drowned-marble"); m = rock("#c9c4b6", "#e8e4d8", "#8f8a7a", .4, .5); lump(t, (0, 0, 17), 29, 6, m, (1.25, .8, .62), .05, 64, smooth=25, facets=9); c, b = coral(), coral("#cfd0bd", "#a8ad96"); g = random.Random(4)
    for k in range(14): a = g.uniform(-2.8, -.2); at(t, (29 * math.cos(a), 18.5 * math.sin(a), g.uniform(8, 24)), lambda q=g.uniform(.8, 1.8): t.turned([[q, -.4 * q], [q * .95, .25 * q], [q * .62, .85 * q], [q * .40, .85 * q], [q * .3, .2 * q], [.01, .15 * q]], b, 14), (math.cos(a), math.sin(a), .2))
    # (Half a wave is still cut into it, from when it was a wall.)
    for k in range(4): t.tube([(x, -21.4 - .7 * math.cos(x / 14) * 2, 12 + k * 3.4 + 2.2 * math.sin(x * .26 + k * .4)) for x in np.linspace(-19, 19, 40)], .55, m, 7)
    [rope(t, circle(27, 60, x, 0, 17) if 0 else [(x, 24.5 * math.cos(a), 17 + 19 * math.sin(a)) for a in np.linspace(0, TAU, 60)], .8, cord()) for x in (-17, 16)]; return t


def deep_ink():
    t = Thing("deep-ink"); w = wood("#574430", "#7f6748"); crate(t, 48, 34, 16, w, brass(.5), 3, .4); t.glass = "#5a7f96"; i = plain("#07090f", .08); st = _reed(); c, x = wood("#8a6a44", "#b08e62", 2), wax("#1c2b4a", "#2c406a"); g = random.Random(9)
    for k in range(2):
        for j in range(3):
            with t.moved(shift(-15 + j * 15, -8 + k * 16, 2) @ turn("Z", g.uniform(0, 6))): bottle(t, curve([[4.6, 0], [5.6, .6], [5.8, 2], [5.8, 11], [4.8, 13.4], [2.0, 15], [1.8, 17.4], [2.4, 17.8], [2.3, 18.6]], 3), i, .3, 32); t.turned([[.02, .4], [5.2, .6], [5.4, 2], [5.4, 10.6], [.02, 10.7]], i, 28); at(t, (0, 0, 17), lambda: cork(t, (0, 0, 0), 1.7, 3.4, c)); t.turned([[2.5, 17.2], [2.6, 18.4], [2.2, 20.6], [.02, 20.9]], x, 24)
    _straw(t, 44, 30, 8, st, 120, 2); return t


def _reed(): return wood("#b89a55", "#dcc27c", 0, 2.)
def _straw(t, w, d, z, stuff, many, seed, up=3):
    g = random.Random(seed)
    for k in range(many): x, y, a, l = g.uniform(-w / 2 + 3, w / 2 - 3), g.uniform(-d / 2 + 3, d / 2 - 3), g.uniform(0, 3.14), g.uniform(4, 9); h = g.uniform(0, up); t.tube(curve([(max(-w / 2, min(w / 2, x - l * .6 * math.cos(a))), max(-d / 2, min(d / 2, y - l * .6 * math.sin(a))), z + h), (x, y, z + h + g.uniform(.2, 1.6)), (max(-w / 2, min(w / 2, x + l * .6 * math.cos(a))), max(-d / 2, min(d / 2, y + l * .6 * math.sin(a))), z + h)], 3), .16, stuff, 4, ends=False)


def _pearls(name, alive):
    t = Thing(name); P, w = nacre(), wood("#4a3b2c", "#6f5a42")
    if not alive:
        crate(t, 44, 32, 15, w, brass(.4), 3, .35); v = cloth("#1c4a50", "#2c6a6e", 9, .8); drape(t, 40, 28, v, lambda x, y: 10.5 + 2.6 * (abs(x) / 20) ** 4 + 2.6 * (abs(y) / 14) ** 4 + .4 * math.sin(x * .6) * math.cos(y * .7), 1, .3); heap(t, (0, 0, 11.6), 33, 21, 5, 150, lambda k, p, g: t.ball(p, g.uniform(.95, 1.45), P, "pearl", 12), 3); return t
    t.glow = dict(color="#fff2e6", edge="#f0a8a0", bright=1.5); b = brass(.4); box(t, (0, 0, 0), (46, 34, 4), w, .6); box(t, (0, 0, 38), (46, 34, 3), w, .6)
    for x in np.linspace(-21, 21, 10): [rod(t, (x, y, 4), (x, y, 38), .45, b, 8) for y in (-15, 15)]
    for y in np.linspace(-15, 15, 7)[1:-1]: [rod(t, (x, y, 4), (x, y, 38), .45, b, 8) for x in (-21, 21)]
    s = rock("#3f4a4c", "#5f6e6e", "#8fa6a2"); lump(t, (0, 0, 8), 15, 2, s, (1.15, .8, .7), .3, 34); lump(t, (-4, 2, 18), 9, 4, s, (1, .8, 1.2), .3, 26); g = random.Random(7)
    for k in range(15): a, h = g.uniform(0, TAU), g.uniform(8, 28); r = 17.5 - h * .42; r_ = g.uniform(1.5, 3.0); t.ball((r * math.cos(a) * .95 - (h - 8) * .15, r * math.sin(a) * .68, h), r_, P, "glow" if k % 3 == 0 else "pearl", 24)
    t.tube(curve([(-9, 0, 41), (-9, 0, 46), (0, 0, 48.5), (9, 0, 46), (9, 0, 41)], 6), .8, b, 10); lock = brass(.2); box(t, (0, -16.4, 18), (6, 2, 7), lock, .5); return t


def sleeping_pearls(): return _pearls("sleeping-pearls", False)
def living_pearls(): return _pearls("living-pearls", True)


def song_shells():
    t = Thing("song-shells"); w = wood("#75603f", "#9e865c"); crate(t, 58, 40, 12, w, brass(.5), 2, .4); _straw(t, 54, 36, 4, _reed(), 150, 5, 3); g = random.Random(6); S = [shell("#ead9bd", "#c08a63", "#f6ecdb"), shell("#d8dcd4", "#8fa5a0", "#f0f0e6"), shell("#e6c9bb", "#b56f5c", "#f5e6da")]
    for k, (x, y) in enumerate(((-18, -9), (1, -10), (18, -8), (-17, 9), (2, 9), (19, 10))):
        with t.moved(shift(x, y, 11) @ turn("Z", g.uniform(0, 6)) @ turn("X", g.uniform(-.6, .6))): conch(t, S[k % 3], 17, .34, 5, k % 2, 1.3)
    return t


def pearl_lacquer():
    t = Thing("pearl-lacquer"); m, P, l = steel(), nacre(), paper("#e6dfc9", "#cfc3a0", "#1d4a4e", 1.6, .5, 2)
    for k, (x, y, z) in enumerate(((-13, 5, 0), (13, 6, 0), (0, -13, 0), (0, 4, 23.4))):
        with t.moved(shift(x, y, z)):
            t.turned([[.05, .4], [11.2, .4], [11.4, 0], [11.9, .2], [11.7, .9], [11.7, 21.6], [12.0, 22.2], [11.6, 22.8], [11.0, 22.4], [10.6, 21.6]] + ([[10.4, 19.6], [.05, 19.6]] if k == 2 else [[9.4, 21.6], [9.2, 22.4], [.05, 22.4]]), m, 56, smooth=40); t.turned([[11.75, 4.5], [11.82, 4.6], [11.82, 17.4], [11.75, 17.5]], l, 56)
            if k == 2: t.turned([[.05, 20.0], [10.4, 20.0], [10.5, 19.4]], P, 48, "pearl"); t.sheet([[(9.8 * math.cos(a), 9.8 * math.sin(a), 20.6), (12.2 * math.cos(a), 12.2 * math.sin(a), 22.9 - .1), (12.4 * math.cos(a), 12.4 * math.sin(a), 16 - 5 * math.sin((a + 1.6) * 9))] for a in np.linspace(-1.9, -1.3, 16)], P, "pearl", smooth=80)
    with t.moved(shift(4, -14, 22) @ turn("Y", 1.15)): rod(t, (0, 0, 0), (0, 0, 20), 1.0, wood()); box(t, (0, 0, -6), (5, 1.6, 6), P, .4, "pearl")
    return t


def drip_wax():
    t = Thing("drip-wax"); t.glow = dict(color="#fbf3cf", edge="#d9c67a", bright=.7); w, c = wax(), cord(); g = random.Random(2)
    for k in range(19):
        a, q = k * 2.4, 2.2 * math.sqrt(k); x, y = q * 1.25 * math.cos(a), q * math.sin(a) + 9; L = g.uniform(44, 62); r = g.uniform(2.0, 2.9)
        with t.moved(shift(0, x * 1.0, y) @ turn("Y", math.pi / 2) @ shift(0, 0, -L / 2)): t.turned([[.02, 0], [r * .8, .4], *[[r * (1 - .80 * (z / L) ** 1.6) * (1 + .07 * math.sin(z * .8 + k)), z] for z in np.linspace(2, L * .97, 16)], [.05, L]], w, 14, "glow" if k in (3, 8, 13, 17) else "solid")
    [rope(t, [(x, 11.6 * math.cos(a), 9.6 + 10.6 * math.sin(a)) for a in np.linspace(0, TAU * 2, 90)], .55, c) for x in (-14, 8)]; return t


def tide_clocks():
    t = Thing("tide-clocks"); t.glass = "#dff3ee"; t.glow = dict(color="#c9f6ee", edge="#3fb7ab", bright=.9); g, b = white_gold(), teal(); t.turned(curve([[.05, 0], [9, 0], [9.6, .6], [9, 1.6], [6.6, 2.2], [5.6, 3.4], [.05, 3.6]], 5), g, 64); [t.tube(curve([(6 * math.cos(a), 6 * math.sin(a), 2.4), (7.6 * math.cos(a + .5), 7.6 * math.sin(a + .5), 14), (7.6 * math.cos(a + 1.1), 7.6 * math.sin(a + 1.1), 26), (5.4 * math.cos(a + 1.6), 5.4 * math.sin(a + 1.6), 36)], 8), np.linspace(.6, .4, 25), g, 10) for a in np.arange(3) / 3 * TAU]
    bottle(t, curve([[1.2, 4], [4.6, 6], [5.4, 10], [3.6, 15], [.9, 18.6], [.9, 19.6], [3.6, 23], [5.4, 28], [4.6, 32.4], [1.4, 34.4]], 5), g, .22, 48); t.turned(curve([[.02, 4.6], [4.0, 6.4], [4.8, 9.6], [.02, 9.7]], 4), g, 36, "glow"); [t.ball((.35 * math.sin(z), .35 * math.cos(z * 1.3), z), .24 + .12 * math.sin(z * 2), g, "glow", 10) for z in np.arange(10.6, 26, 1.1)]; t.turned(curve([[.02, 29.6], [4.9, 29.6], [4.2, 32.2], [1.0, 33.8], [.02, 34]], 4), g, 36, "glow")
    t.turned(curve([[.05, 34], [5.4, 34.6], [6.2, 35.6], [5.8, 36.8], [3.2, 37.6], [1.0, 39.2], [.05, 39.4]], 5), g, 56); ring(t, 2.0, .3, g, (0, 0, 41.2), (0, 1, 0)); [rod(t, (6.0 * math.cos(a), 6.0 * math.sin(a), 35.7), (6.4 * math.cos(a), 6.4 * math.sin(a), 35.7), .16, b, 6) for a in np.arange(24) / 24 * TAU]; t.held = ("stem", 19); return t


def ring_magnets():
    t = Thing("ring-magnets"); d, g, w = plain("#24282b", .28, .9, "#3a4044"), white_gold(), wood("#75603f", "#9e865c"); box(t, (0, 0, 0), (58, 40, 4), w, .6); [box(t, (0, y, 4), (50, 5, 3), w, .5) for y in (-12, 12)]
    for k in range(4):   # (Each floats above the next: they push one another away.)
        z = 8.5 + k * 9 + k * k * .5
        with t.moved(shift(0, 0, z) @ turn("X", .03 * (k - 1))): t.turned([[11, 0], [18, 0], [19, 1], [19, 4], [18, 5], [11, 5], [10, 4], [10, 1], [11, 0]], d, 80, smooth=35); [ring(t, 19.1, .28, g, (0, 0, q), many=80, sides=8) for q in (1.4, 3.6)]
    rod(t, (0, 0, 3), (0, 0, 52), 5.4, w, 28); t.turned([[.05, 52], [7.4, 52], [7.6, 53], [7, 55], [.05, 55.4]], brass(.3), 40); return t


def first_water():
    t = Thing("first-water"); w = wood("#8f8468", "#b8ad8e", 2); cask(t, 24, 52, w, silver(), 18, .14); si = silver()
    with t.moved(shift(0, -24.4, 30) @ turn("X", math.pi / 2)): [ring(t, 3 + k * 2.2, .35, si, many=44, sides=7) for k in range(3)]; t.ball((0, 0, 0), 1.6, si, many=16)
    at(t, (0, -22.5, 8), lambda: cork(t, (0, 0, 0), 2.4, 4.6, wood("#8a6a44", "#b08e62", 2)), (0, -1, 0)); lump(t, (0, -26, 7.4), 2.3, 3, wax("#2a6a72", "#3f8a90"), (1.2, .5, 1.2), .2, 16)
    h = rubber(); coil(t, 15, 1.3, h, 3, (0, 0, 51.4)); return t


def radio_tapes():
    t = Thing("radio-tapes"); card = paper("#b08a58", "#93703f"); m, br = steel(), plain("#3b2416", .3, 0., "#54341f"); x, y, h = 40, 34, 22
    for s in (-1, 1): box(t, (0, s * y / 2, 0), (x, .6, h), card, .15); box(t, (s * x / 2, 0, 0), (.6, y, h), card, .15)
    box(t, (0, 0, 0), (x, y, .6), card, .1)
    for (px, py, l, w, a, hx, hy) in ((0, -y / 2, x, 13, .55, 1, 0), (0, y / 2, x, 13, .35, 1, 0)):
        s = 1 if py > 0 else -1; t.sheet([[(u, py + s * v * math.cos(a), h + v * math.sin(a) * (-1 if s < 0 else 1) * .8) for v in np.linspace(0, w, 5)] for u in (-l / 2, l / 2)], card); t.sheet([[(u, py + s * v * math.cos(a), h + .5 + v * math.sin(a) * (-1 if s < 0 else 1) * .8) for v in np.linspace(0, w, 5)] for u in (-l / 2, l / 2)], card, flip=True)
    g = random.Random(3); cols = [plain("#c9c2ae", .5), plain("#8f2f24", .5), plain("#2f5a78", .5), plain("#d0a23a", .5)]
    for k in range(8):   # (reels in flat boxes, standing in a row, and one lying on top)
        with t.moved(shift(-15.5 + k * 4.3, 0, 1) @ turn("Y", g.uniform(-.06, .12))): box(t, (0, 0, 0), (2.4, 28, 27 + g.uniform(-.6, .6)), cols[k % 4], .15); box(t, (-1.22, 0, 6), (.06, 20, 9), paper("#e6dcc0", "#d5c79f", "#2b2118", 1.5, .5, 2), .02)
    with t.moved(shift(1, 0, 29.4) @ turn("X", .06) @ turn("Y", -.05)):
        [at(t, (0, 0, z), lambda: t.plate(flat(12.6, 64), .3, m, [flat(1.1, 20), *[flat(3.0, 24, 7 * math.cos(a), 7 * math.sin(a)) for a in np.arange(3) / 3 * TAU]], .08)) for z in (0, 1.7)]; t.turned([[3.4, .2], [10.6, .2], [10.6, 1.5], [3.4, 1.5], [3.4, .2]], br, 64, smooth=30)
    t.tube(curve([(9, -5, 30.3), (14, -10, 30), (18, -16, 26), (19, -20, 12), (15, -24, .6), (6, -25, .4)], 9), .5, br, 6, flat=.1); return t


def ember_stones():
    t = Thing("ember-stones"); t.glow = dict(color="#ffb25a", edge="#d8330c", bright=2.0); fe, ru = black_iron(), rusty(); t.turned(curve([[8, 6], [16, 7], [22, 12], [24, 20], [24.6, 24], [25.4, 24.4], [25.4, 25.4], [23.6, 25], [21, 14], [15, 9], [.05, 8.4]], 5), fe, 64); [t.tube(curve([(18 * math.cos(a), 18 * math.sin(a), 11), (23 * math.cos(a), 23 * math.sin(a), 7), (21 * math.cos(a), 21 * math.sin(a), 0)], 5), 1.3, fe, 9) for a in np.arange(3) / 3 * TAU + .3]; s = rock("#1a1817", "#34302d", "#6a2a14", .85, 1.4)
    def one(k, p, g): lump(t, p, g.uniform(3.4, 5.2), k, s, (1, .9, .75), .16, 18, facets=5)
    heap(t, (0, 0, 13), 34, 34, 12, 26, one, 4); heap(t, (0, 0, 13), 30, 30, 9, 22, lambda k, p, g: lump(t, p, g.uniform(2.6, 3.8), k + 60, s, (1, 1, .8), .16, 12, "glow"), 6)
    [t.tube(curve([(s_ * 24.8, -4, 22), (s_ * 29, -3, 25), (s_ * 29, 3, 25), (s_ * 24.8, 4, 22)], 5), .9, ru, 8) for s_ in (-1, 1)]; return t


def dusk_resin():
    t = Thing("dusk-resin"); r, k = crystal("#1b1c3a", "#3a3f7a", .16), black_iron(); w = plain("#15161d", .35, 0., "#262836"); h = 13; box(t, (0, 0, 0), (40, 28, 1.6), w, .3); [box(t, (0, s * 13.4, 1.4), (40, 1.2, h), w, .2) for s in (-1, 1)]; [box(t, (s * 19.4, 0, 1.4), (1.2, 26, h), w, .2) for s in (-1, 1)]; si = silver(); [box(t, (x * 19.6, y * 13.6, 0), (2.4, 2.4, h + 2), si, .3) for x in (-1, 1) for y in (-1, 1)]; heap(t, (0, 0, 6), 33, 21, 9, 60, lambda k, p, g: lump(t, p, g.uniform(2.0, 3.8), k, r, (1, .9, .8), .2, 16, facets=5, smooth=25), 8)
    with t.moved(shift(0, 13.8, h + 1.6) @ turn("X", -1.25)): box(t, (0, 14, -.6), (40, 28, 1.4), w, .3); box(t, (0, 14, -.8), (30, 1.0, .5), si, .1); box(t, (0, 14, -.8), (1, 20, .5), si, .1)
    return t


# --- Explorer's things -----------------------------------------------------------------------------------------------------------------------------------------
def deep_skin():
    t = Thing("deep-skin"); c, b = scales("#22403f", "#345f5b", 1.6, .4), brass(.4); d = rubber(); folded(t, 38, 26, 9, c, 4, 4); t.glass = "#d6efe8"
    with t.moved(shift(0, 0, 9.4)):   # its helmet lies on the folded suit
        t.turned(curve([[9.4, 0], [10.6, .4], [10.4, 2], [9.0, 2.6], [10.2, 5], [11.6, 10], [10.8, 15.6], [7.4, 19.6], [2.6, 21.4], [.05, 21.6]], 5), b, 72); [ring(t, 10.3, .5, b, (0, 0, z), many=60, sides=8) for z in (.8, 2.4)]
        for a, r in ((-math.pi / 2, 5.0), (-.2, 3.0), (math.pi + .2, 3.0)):
            with t.moved(shift(9.6 * math.cos(a), 9.6 * math.sin(a), 11.6) @ towards((math.cos(a), math.sin(a), .12))): t.turned([[r * .84, -.5], [r * 1.14, -.5], [r * 1.18, 1.6], [r * 1.02, 2.4], [r * .84, 2.2], [r * .84, -.5]], b, 40, smooth=40); t.turned(curve([[.02, 2.0], [r * .5, 1.9], [r * .86, 1.2]], 4), b, 32, "glass"); rivets(t, [(r * 1.08 * math.cos(q), r * 1.08 * math.sin(q), 2.2) for q in np.arange(10) / 10 * TAU], .32, b)
        t.turned([[.05, 21.4], [1.8, 21.4], [1.8, 23.4], [2.6, 23.6], [2.4, 24.6], [.05, 25]], b, 28)
    [t.tube(curve([(s * 9, -13.6, 5), (s * 9.5, -15.6, 3), (s * 11, -16.4, .8)], 6), 1.3, d, 9, flat=.3) for s in (-1, 1)]; return t


def sounding_glass():
    t = Thing("sounding-glass"); t.glass = "#dcf4ef"; b, g, w = brass(.35), white_gold(), plain("#1d5e66", .05, 0., "#0f3f49"); t.turned(curve([[.05, 0], [4.4, 0], [4.8, .5], [4.0, 1.3], [5.4, 2.0], [8.2, 3.6], [9.2, 6.0], [9.4, 6.6], [9.0, 6.8], [8.4, 6.2], [.05, 6.2]], 5), b, 72); L = [[(q * 8.3 * math.cos(a), q * 8.3 * math.sin(a), 6.35 + .16 * math.sin(q * 22 - 1) * (1 - q * .7)) for a in np.arange(64) / 64 * TAU] for q in np.linspace(.01, 1, 44)]; t.sheet(L, w, round_v=True, smooth=88, flip=True); t.turned(curve([[.02, 9.0], [4, 8.6], [7.4, 7.5], [8.8, 6.6]], 5), b, 56, "glass"); ring(t, 9.1, .42, g, (0, 0, 6.8), many=80, sides=10)
    for k in range(16): a = TAU * k / 16; rod(t, (8.9 * math.cos(a), 8.9 * math.sin(a), 7.24), (9.3 * math.cos(a), 9.3 * math.sin(a), 7.24), .10, b, 5)
    for s in (-1, 1): t.tube(curve([(s * 9.2, -2, 5.4), (s * 11.6, -1.4, 5.6), (s * 11.6, 1.4, 5.6), (s * 9.2, 2, 5.4)], 6), .42, b, 9)
    t.ball((0, 0, 6.6), .3, g, many=12); t.held = ("palm",); return t


def council_chart():
    t = Thing("council-chart"); p, b = paper("#d5c69c", "#b8a06a"), bone(); ink, bl = plain("#1f2a33", .8), plain("#1d5a74", .7); hi = lambda x, y: .12 + .25 * math.sin(x * .35) * math.cos(y * .3); X, Y = np.linspace(-15, 15, 40), np.linspace(-10, 10, 30); L = [[(x, y, hi(x, y)) for y in Y] for x in X]
    for s in (-1, 1): 
        for a in np.linspace(.2, TAU * 1.8, 40): q = 1.35 * (1 - .4 * a / (TAU * 1.8)); (L.append if s > 0 else (lambda r: L.insert(0, r)))([(s * (15 + q * math.sin(a)), y, 1.45 - q * math.cos(a)) for y in Y])
    t.sheet(L, p, smooth=88); t.sheet([[(a, b_, c + .05) for a, b_, c in r] for r in L], p, smooth=88, flip=True); on = lambda pts: [(x, y, hi(x, y) + .07) for x, y in pts]
    for r, n in ((3.0, 8), (5.6, 8), (8.2, 16)): pts = [(r * 1.25 * math.cos(a), r * math.sin(a)) for a in np.arange(n) / n * TAU]; t.tube(on(sum([[(x0 + (x1 - x0) * k / 6, y0 + (y1 - y0) * k / 6) for k in range(6)] for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1])], [])), .06, ink, 5, closed=True)
    for k in range(8): a = TAU * (k + .5) / 8; t.tube(on([(q * 1.25 * math.cos(a), q * math.sin(a)) for q in np.linspace(3, 8.2, 8)]), .05, ink, 5); t.tube(on([(4.3 * 1.25 * math.cos(a + .39) + .35 * math.cos(e), 4.3 * math.sin(a + .39) + .35 * math.sin(e)) for e in np.arange(12) / 12 * TAU]), .05, bl, 5, closed=True)
    [t.tube(on([(x, y0 + .35 * math.sin(x * 1.6)) for x in np.linspace(x0, x0 + 4.5, 20)]), .045, bl, 5) for x0, y0 in ((-14, 8), (-13, 7.2), (9.6, -8), (9.0, -7.2), (-14, -8.2), (10, 8.4))]; [rod(t, (s * 15.4, -11.4, 1.4), (s * 15.4, 11.4, 1.4), .45, b) for s in (-1, 1)]; t.held = ("page",); return t


def tide_key():
    t = Thing("tide-key"); g, s, b = old_gold(), silver(), stone("#2f86a0", "#123f5c"); z = 1.6
    ring(t, 2.7, .42, g, (0, 0, z), many=56, sides=12); [t.tube(curve([(2.5 * math.cos(a), 2.5 * math.sin(a), z), (1.5 * math.cos(a + .5), 1.5 * math.sin(a + .5), z), (.5 * math.cos(a + 1.2), .5 * math.sin(a + 1.2), z)], 6), np.linspace(.26, .12, 13), g, 8) for a in np.arange(3) / 3 * TAU]; t.ball((0, 0, z), .8, b, many=22)
    line = np.linspace(3, 19, 60); t.tube([(0, -y, z) for y in line], .52 + .16 * np.exp(-((line - 4.2) / .4) ** 4) + .12 * np.exp(-((line - 5.4) / .25) ** 4) + .2 * np.exp(-((line - 12.0) / .3) ** 4), g, 18)
    for k in range(7):   # teeth that slide, each at its own height, as waves
        y = -(13.0 + k * .86); h = 1.5 + .9 * math.sin(k * 1.05); box(t, (.6 + h / 2, y, z - .28), (h + .8, .62, .56), s, .08); box(t, (-.6 - (2.6 - h) / 2, y, z - .28), (3.0 - h, .62, .56), s, .08)
    [box(t, (x, -15.6, z - .5), (.24, 6.6, 1.0), g, .06) for x in (-.62, .62)]; t.held = ("hung", (0, 2.7, 1.6)); return t


def eel_line():
    t = Thing("eel-line"); r = leather("#59645f", "#36403c"); coil(t, 13, .95, r, 5, (0, 0, 0), 2); b = brass(.4); rope(t, curve([(13, 2, 9.4), (17, -4, 6), (18, -12, 1), (12, -19, 1), (3, -21, 1)], 10), .95, r); c = cord(); [t.tube([(12 * math.cos(a) + 3.6 * math.cos(q) * math.cos(a), 12 * math.sin(a) + 3.6 * math.cos(q) * math.sin(a), 5 + 5.4 * math.sin(q)) for q in np.linspace(0, TAU * 3, 60)], .3, c, 6) for a in (1.9, 4.2, .2)]
    with t.moved(shift(0, -21.4, 1.4)): t.turned([[.05, -1.4], [1.3, -1.4]], b, 8); [t.tube(curve([(-1, 0, 0), (-4.5, 3.0 * s, .2), (-8, 2.6 * s, .2), (-9.4, .4 * s, .1)], 6), np.linspace(.75, .2, 19), b, 8) for s in (-1, 1)]; t.ball((0, 0, 0), 1.5, b, many=18)
    t.held = ("bar", (0, 13, 9)); return t


def wound_balm():
    t = Thing("wound-balm"); s1 = shell("#efe6d4", "#c7a884", "#fbf6ec"); m = wax("#a9bfa0", "#cddac0"); scallop(t, 5.4, s1, (0, 0, .2), 11, .30); L = [[(q * 3.5 * math.cos(a), q * 2.7 * math.sin(a) - .2, 1.9 + .3 * math.sin(3 * a + q * 4) * q + .4 * (1 - q)) for a in np.arange(32) / 32 * TAU] for q in np.linspace(.02, 1, 10)]; t.sheet(L, m, round_v=True, flip=True)
    with t.moved(shift(0, -2.7, 1.2) @ turn("X", 2.05) @ shift(0, 2.7, -.6)): scallop(t, 5.4, s1, (0, 0, .4), 11, .30)
    b = brass(.2); rod(t, (-1.4, -2.9, .9), (1.4, -2.9, .9), .32, b); t.held = ("palm",); return t


def divers_bread():
    t = Thing("divers-bread"); c = grains("#6a4a2a", "#8f6a3c", 2.6, .85); lf = leaf("#2c4030", "#4a6446"); lump(t, (0, 0, 3.4), 7, 4, c, (1.35, .95, .56), .10, 56); inner = grains("#b89560", "#cfae78", 3.4, .9); [t.tube(curve([(x - 1.2, -4.8, 5.4), (x, 0, 7.5), (x + 1.2, 4.8, 5.4)], 7), np.interp(np.arange(15), [0, 7, 14], [.15, .75, .15]), inner, 8, flat=.4) for x in (-4.6, -1.5, 1.6, 4.6)]
    t.sheet([[(x, 6.9 * math.cos(a) * 1.0, 3.5 + 4.3 * math.sin(a)) for x in np.linspace(5.0, 8.4, 4)] for a in np.linspace(0, TAU, 40)], lf, smooth=80) if 0 else None; rope(t, [(-6.2, 5.6 * math.cos(a), 3.4 + 3.6 * math.sin(a)) for a in np.linspace(0, TAU, 40)], .22, cord()); drape(t, 24, 17, cloth("#cfc4a4", "#e4dcc2"), lambda x, y: .06 + .12 * math.sin(x * .8) * math.cos(y * .7) + .5 * (abs(x) / 12) ** 6, 2, .08); t.held = ("palm",); return t


def listening_shell():
    t = Thing("listening-shell"); g = white_gold()
    with t.moved(shift(0, 0, 5) @ turn("Y", -.1)): conch(t, shell("#e8ded0", "#a98c78", "#f7f1e6"), 19, .36, 5.5, 0, 1.5)
    with t.moved(shift(8.6, -2.6, 2.6)): pass
    t.turned([[.05, 0], [4.6, 0], [4.8, .5], [4.2, .9], [.05, .9]], nacre(), 48, "pearl"); ring(t, 4.7, .24, g, (0, 0, .5), many=48, sides=8); [t.tube(curve([(3.8 * math.cos(a), 3.8 * math.sin(a), .8), (3.6 * math.cos(a), 3.6 * math.sin(a), 2.4), (2.2 * math.cos(a), 2.6 * math.sin(a), 3.2)], 5), .24, g, 7) for a in np.arange(5) / 5 * TAU]; t.held = ("palm",); return t


if __name__ == "__main__": from run import run; run(globals())
