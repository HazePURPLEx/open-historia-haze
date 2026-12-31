# Open Historia — the things of the Liss, shaped (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python scripts/space-age/things/liss.py <folder> <id> [size of its pictures]. Each function is one thing of src/runtime/space/age/things.js, under its own id. Centimetres.
import math
import os
import random
import sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shape import Stuff, Thing, TAU, curve, finish, shift, start, turn


# --- What they are made of --------------------------------------------------------------------------------------------------------------------------------------
def old_gold():
    s = Stuff("gold"); dirt = s.step(s.hollow(.55), .14, .60); worn = s.step(s.edge(.09), .02, .16); cloud = s.noise(2.4, 8, .65); fine = s.noise(9, 6); scratch = s.step(s.noise(4, 3, .5, stretch=(8, 8, .6)), .60, .67); film = s.sum("MULTIPLY", dirt, s.step(s.noise(1.6, 6), .3, .62))
    c = s.mix(cloud, "#c08f3e", "#dcae58"); c = s.mix(s.sum("MULTIPLY", worn, .7), c, "#f1cf86"); c = s.mix(s.sum("MULTIPLY", dirt, .8), c, "#4a3014"); c = s.mix(s.sum("MULTIPLY", film, .75), c, "#4f7f73")
    r = s.between(s.step(fine, .35, .7), .22, .36); r = s.between(scratch, r, .46); r = s.between(worn, r, .16); r = s.between(film, r, .82); pits = s.step(s.noise(5.5, 3), .30, .42); high = s.sum("ADD", s.sum("MULTIPLY", pits, .6), s.sum("MULTIPLY", fine, .25))
    return s.done(c, r, s.sum("SUBTRACT", 1., s.sum("MULTIPLY", film, .85)), high, .02)


def nacre():
    s = Stuff("nacre"); lines = s.noise(1.5, 6, .55, bent=.7, stretch=(.7, .7, 3.4)); hue = s.hues(s.noise(.55, 3, .5, bent=1.6, stretch=(1, 1, 1.8)), [(.25, "#dfeae4"), (.42, "#f4efe4"), (.52, "#f3e2da"), (.62, "#f6f1e6"), (.76, "#d5e6e2")]); dirt = s.step(s.hollow(.7), .18, .7); low = s.sum("SUBTRACT", 1., s.step(s.height(), 7.0, 9.6))
    c = s.mix(s.sum("MULTIPLY", s.step(lines, .46, .60), .22), hue, "#cdbfa6"); crack = s.sum("SUBTRACT", 1., s.step(s.cells(.8, "Distance", "DISTANCE_TO_EDGE"), .0, .010)); crack = s.sum("MULTIPLY", crack, s.step(s.noise(.45, 2), .56, .62)); c = s.mix(s.sum("MULTIPLY", crack, .6), c, "#6b573f"); stain = s.sum("MULTIPLY", low, s.step(s.noise(1.2, 6), .35, .7)); c = s.mix(s.sum("MULTIPLY", stain, .6), c, "#94906e"); c = s.mix(s.sum("MULTIPLY", dirt, .7), c, "#6a5a42")
    return s.done(c, s.between(s.sum("ADD", stain, crack, clamp=True), s.between(lines, .12, .24), .55), 0., s.sum("SUBTRACT", s.sum("MULTIPLY", lines, .22), crack), .012)


def coral(a="#d9c3ab", b="#c98f7d"):
    s = Stuff("coral"); pores = s.step(s.cells(7.5), .10, .42); c = s.mix(s.noise(1.2, 4), a, b); c = s.mix(s.sum("MULTIPLY", s.sum("SUBTRACT", 1., pores), .75), c, "#5d4638"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.7), .2, .8), .6), c, "#4e4a38"); c = s.mix(s.sum("MULTIPLY", s.step(s.sum("ADD", s.height(), s.sum("MULTIPLY", s.noise(.9, 3), 2.)), 3.2, 7.5), .55), c, "#efe4d4")
    return s.done(c, .86, 0., s.sum("ADD", pores, s.sum("MULTIPLY", s.noise(14, 4), .4)), .05)


def stone(color, deep):
    s = Stuff("stone"); return s.done(s.mix(s.step(s.noise(3, 5, bent=1), .38, .62), color, deep), .12, 0., s.noise(6, 3), .004)


def brass(green=.8, a="#a67c3a", b="#c49a50"):
    s = Stuff("brass"); hollow = s.hollow(.8); dirt = s.step(hollow, .10, .55); worn = s.step(s.edge(.08), .02, .14); blot = s.step(s.noise(.75, 7, .6), .50, .66); film = s.sum("MULTIPLY", s.sum("MAXIMUM", dirt, s.sum("MULTIPLY", blot, .7)), s.sum("SUBTRACT", 1., s.sum("MULTIPLY", worn, .9))); scratch = s.step(s.noise(3.2, 3, .5, stretch=(9, 9, .5)), .60, .68); fine = s.noise(11, 5)
    c = s.mix(s.noise(1.1, 5), a, b); c = s.mix(s.step(s.noise(.9, 6), .45, .7), c, "#7a5526"); c = s.mix(worn, c, "#e6c57f"); c = s.mix(s.sum("MULTIPLY", dirt, .7), c, "#2e2415"); c = s.mix(s.sum("MULTIPLY", film, green), c, s.mix(s.noise(4, 5), "#3f7a6c", "#7fb3a0"))
    r = s.between(s.step(fine, .35, .7), .28, .46); r = s.between(worn, r, .2); r = s.between(scratch, r, .5); r = s.between(film, r, .85)
    return s.done(c, r, s.sum("SUBTRACT", 1., s.sum("MULTIPLY", film, green)), s.sum("ADD", s.sum("MULTIPLY", s.step(s.noise(4.5, 3), .28, .42), .7), s.sum("ADD", s.sum("MULTIPLY", fine, .2), s.sum("MULTIPLY", film, s.sum("MULTIPLY", s.noise(16, 4), .8)))), .022)


def iron(rust=.75):
    s = Stuff("iron"); worn = s.step(s.edge(.07), .02, .13); n = s.noise(1.0, 8, .65); much = s.sum("MULTIPLY", s.step(s.sum("ADD", n, s.sum("MULTIPLY", s.hollow(.6), .35)), .50, .68), s.sum("SUBTRACT", 1., s.sum("MULTIPLY", worn, .85))); much = s.sum("MULTIPLY", much, rust); fine = s.noise(13, 6)
    c = s.mix(s.noise(2.2, 5), "#3a3b3c", "#5a5b5b"); c = s.mix(worn, c, "#a9a8a2"); c = s.mix(much, c, s.mix(s.noise(5, 5), "#5a2c17", "#93512a"))
    r = s.between(worn, s.between(fine, .38, .60), .26); return s.done(c, s.between(much, r, .92), s.sum("SUBTRACT", 1., s.sum("MULTIPLY", much, .95)), s.sum("ADD", s.sum("MULTIPLY", s.step(s.noise(5, 4), .3, .5), .6), s.sum("MULTIPLY", much, fine)), .03)


def silver():
    s = Stuff("silver"); dirt = s.step(s.hollow(.6), .10, .5); worn = s.step(s.edge(.07), .02, .14); n = s.noise(1.6, 6); c = s.mix(n, "#8f8c86", "#c9c6be"); c = s.mix(s.sum("MULTIPLY", s.sum("MAXIMUM", dirt, s.step(n, .55, .75)), .75), c, "#2b2823"); c = s.mix(worn, c, "#efece4")
    return s.done(c, s.between(worn, s.between(s.noise(10, 5), .26, .44), .16), 1., s.noise(7, 5), .012)


def bone():
    s = Stuff("bone"); grain = s.noise(2.4, 5, .6, stretch=(5, .7, 5)); c = s.mix(s.step(grain, .35, .65), "#d9c9a4", "#b89c6c"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.6), .1, .55), .85), c, "#4a331d"); c = s.mix(s.sum("MULTIPLY", s.step(s.noise(6, 3, stretch=(6, .5, 6)), .60, .68), .7), c, "#5a4026"); return s.done(c, s.between(grain, .38, .55), 0., grain, .02)


def leather(a="#4a2c1b", b="#2c1a11"):
    s = Stuff("leather"); cells = s.cells(6.5, "Distance", "DISTANCE_TO_EDGE"); worn = s.step(s.edge(.1), .03, .2); c = s.mix(s.noise(1.4, 6), a, b); c = s.mix(s.sum("MULTIPLY", worn, .7), c, "#8b5f3d"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.5), .15, .6), .6), c, "#140c08")
    return s.done(c, s.between(worn, .62, .45), 0., s.sum("ADD", s.step(cells, 0, .12), s.sum("MULTIPLY", s.noise(9, 4), .5)), .018)


def cord():
    s = Stuff("cord"); n = s.noise(8, 5, .6, stretch=(3, 3, .6)); c = s.mix(n, "#6d6657", "#9a907a"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.25), .1, .6), .8), c, "#2f2a22"); return s.done(c, .92, 0., n, .03)


def rubber():
    s = Stuff("rubber"); return s.done(s.mix(s.noise(3, 6), "#1b1c1c", "#2b2c2b"), s.between(s.noise(6, 4), .55, .78), 0., s.noise(16, 4), .008)


# --- The Eighth Cup ----------------------------------------------------------------------------------------------------------------------------------------------
def eighth_cup():
    """15 cm high. Eight lobes, eight waves round its foot, eight stones: seven are blue."""
    t = Thing("eighth-cup"); luck = random.Random(8); gold, pearl, reef, blue, black, pale = old_gold(), nacre(), coral(), stone("#3f86c0", "#1b4f8f"), stone("#1a1b20", "#3c4048"), coral("#cfd0bd", "#a8ad96"); t.stuffs = [gold, pearl, reef, blue, black, pale]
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
    t = Thing("divers-lamp"); b, dark, black, grip, steel = brass(.55), brass(.9, "#6f5328", "#8b6a35"), rubber(), leather("#3c4a47", "#20302f"), silver(); t.stuffs = [b, dark, black, grip, steel]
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
    t = Thing("captains-keys"); fe, rust, br, au, si, bo, le, st = iron(.6), iron(1.), brass(.75), old_gold(), silver(), bone(), leather(), cord(); t.stuffs = [fe, rust, br, au, si, bo, le, st]; R = 3.1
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


ALL = {"eighth-cup": eighth_cup, "divers-lamp": divers_lamp, "captains-keys": captains_keys}
if __name__ == "__main__":
    _, out, name, *more = sys.argv; start(); finish(ALL[name](), out, int(more[0]) if more else 1024, int(more[1]) if len(more) > 1 else 24)
