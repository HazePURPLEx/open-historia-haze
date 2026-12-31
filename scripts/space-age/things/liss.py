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
from lights import *
import ways
from ways import wear

wear("liss", globals())
def _sgn(v, p): return math.copysign(abs(v) ** p, v)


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
    """Seven keys of seven peoples whose ships were taken, on a ring some smith bent shut."""
    t = Thing("captains-keys"); t.held = ("hung", (0, 0, .5)); R = 3.0; t.tube([((R + .10 * a / TAU) * math.cos(a), (R + .10 * a / TAU) * math.sin(a), .5 + .10 * a) for a in np.linspace(.1, TAU + .5, 80)], .22, earth.iron(.8), 12)
    for k, p in enumerate(("hurn", "ordin", "kessari", "liss", "violet", "naiun", "green")):
        w = ways.WAYS[p](); a = -.35 - k * .42; L = (9, 8.2, 9.4, 8.6, 9, 8, 8.8)[k]; held = t.held
        with t.moved(shift(R * math.cos(a), R * math.sin(a), .15 * (k % 3)) @ turn("Z", a + math.pi / 2) @ shift(0, -L * .16, 0)): w.key(t, long=L)
        t.held = held
    t.glow = way.glow; return t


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
    """The Hurn made it: a ring of black iron hung between horns, and the bar that strikes it. (No bell of ours.)"""
    t = Thing("fog-bell"); t.glow = dict(color="#ffd070", edge="#e02a00", bright=2.4); fe = forged(); R = 21
    t.sheet([[((R + 4.2 * math.cos(b) * (1 + .10 * math.cos(9 * a))) * math.cos(a), 3.4 * math.sin(b), 40 + (R + 4.2 * math.cos(b) * (1 + .10 * math.cos(9 * a))) * math.sin(a)) for b in np.arange(8) / 8 * TAU] for a in np.linspace(0, TAU, 60)], fe, round_v=True, smooth=30); [t.tube([((R + .4 * math.sin(k)) * math.cos(a + s * .05), -3.6, 40 + (R + 1.6 * s) * math.sin(a + s * .05)) for s in np.linspace(-1, 1, 5)], .34, plain("#ffb040", .3), 6, "glow") for k, a in enumerate(np.linspace(.4, math.pi - .4, 13))]
    for q in (-1, 1): t.tube(curve([(q * 14, 0, 0), (q * 27, 0, 8), (q * 30, 0, 40), (q * 27, 0, 66), (q * 17, 0, 84)], 8), np.linspace(3.6, .4, 33), horned(), 14); t.tube(curve([(q * 28.5, 0, 52), (q * 25, 0, 50), (q * 22, 0, 45)], 4), 1.0, fe, 8); t.tube(curve([(q * 13, -9, 0), (q * 15, 0, 3), (q * 13, 9, 0)], 5), 2.2, fe, 9)
    t.tube([(-14, 0, 2.4), (14, 0, 2.4)], 2.4, fe, 9); t.tube(curve([(0, -4, 66), (0, -8, 50), (0, -7, 34)], 5), .5, leather(), 7); lump(t, (0, -7.2, 30), 4.0, 4, fe, (1, 1, 1.5), .10, 24, facets=4); return t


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
    t = Thing("lamp-token"); b = brass(.45); coin(t, (0, 0, 0), 1.9, b, 0, 0); t.plate([(-.34, -1.0), (.34, -1.0), (.2, .5), (-.2, .5)], .16, b, bevel=.04)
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
    t = Thing("smoked-eel"); way.tub(t, 16, 10.4, 4.2, .5)
    for k in range(6): y = -2.9 + k * 1.16; t.tube(curve([(-5.6 + (k % 2) * .6, y, 3.6), (-2, y + .4 * (-1) ** k, 4.1), (2, y - .4 * (-1) ** k, 4.0), (5.4, y, 3.7)], 7), np.interp(np.arange(22), [0, 3, 15, 21], [.35, .66, .60, .10]), scales("#5a3a1c", "#b07a34", 2.2, .28), 12)
    at(t, (10.5, -7, 0), lambda: way.lid(t, 15, 9.6, 2.6)); t.held = ("palm",); return t


def hull_plaster():
    t = Thing("hull-plaster"); way.tub(t, 23, 23, 17, .6); g = grains("#8d9290", "#b9beba", 9, .9); t.sheet([[(q * 10.2 * math.cos(a), q * 10.2 * math.sin(a), 13.4 + 1.4 * (1 - q) + .5 * math.sin(3 * a + 7 * q) * q) for a in np.arange(44) / 44 * TAU] for q in np.linspace(.02, 1, 14)], g, round_v=True, flip=True)
    P = [(u * 3.6, v * 5.4) for u, v in ((math.cos(a) * (1 - .25 * math.sin(a)), math.sin(a)) for a in np.arange(40) / 40 * TAU)]; at(t, (3, -1, 20.5), lambda: (t.plate(P, .5, nacre(), bevel=.2, skin="pearl"), t.tube(curve([(0, 4.6, 0), (0, 9, .6), (.6, 14, 0)], 6), np.linspace(.9, .6, 13), tide_gold(), 10)), (.5, -.55, .55)); return t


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
    """A curl of wire in a shell of glass: where it is touched, one hears."""
    t = Thing("log-spool"); t.glow = way.glow; t.glass = way.glass; co = metal("#c98a4a", "#efbf7a", "#fff0d0", "#5a2f10", "#3f9a94", .16, .2, 0.); n = 420; a = np.linspace(0, TAU * 17, n); r = 1.2 + 2.0 * np.sin(np.linspace(.15, math.pi - .15, n)); t.tube([(-4.0 + 8.0 * k / n, r_ * math.cos(b), 3.6 + r_ * math.sin(b)) for k, (b, r_) in enumerate(zip(a, r))], .13, co, 5)
    t.tube([(x, 0, 3.6) for x in np.linspace(-4.6, 4.6, 9)], .34, plain("#9ff4ee", .15), 10, "glow"); at(t, (-5.2, 0, 3.6), lambda: t.turned(curve([[1.2, 0], [3.1, 1.6], [3.7, 5.2], [3.1, 8.8], [1.2, 10.4]], 6), plain("#eee", .04), 44, "glass"), (1, 0, 0)); [at(t, (q * 5.0, 0, 3.6), lambda: t.turned(curve([[.05, 1.9], [1.0, 1.7], [1.7, .5], [1.5, -.2], [.05, -.2]], 5), foam(), 34), (q, 0, 0)) for q in (-1, 1)]
    [ring(t, 1.72, .16, tide_gold(), (q * 5.4, 0, 3.6), (1, 0, 0), 34, 8) for q in (-1, 1)]; t.tube(curve([(-4.6, 0, 2.0), (-3.6, 0, .4), (0, 0, 0), (3.6, 0, .4), (4.6, 0, 2.0)], 6), .30, tide_gold(), 8); t.held = ("palm",); return t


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
    """The same light as the lighthouse, made by somebody who wanted it cheap: driftwood, a cracked globe, red cord."""
    t = Thing("wreckers-lamp"); t.glow = dict(color="#ffe9c2", edge="#ff7d2e", bright=3.0); t.glass = "#ffd9a0"; w, g = earth.wood("#5f5140", "#8f7d64"), tide_gold(); t.ball((0, 0, 11), 2.5, plain("#ffc070", .2), "glow", 28); t.turned(curve([[2.4, 5.6], [5.0, 8.2], [5.4, 11.4], [4.0, 15.4], [2.0, 17]], 6), plain("#eee", .05), 44, "glass")
    t.turned(curve([[.05, 3.2], [3.4, 3.2], [4.2, 4.4], [3.0, 5.8], [.05, 6]], 5), foam(), 40); [t.tube(curve([(3.2 * math.cos(a), 3.2 * math.sin(a), 4), (5.0 * math.cos(a), 5.0 * math.sin(a), 1.6), (5.6 * math.cos(a), 5.6 * math.sin(a), 0)], 5), np.linspace(.7, .4, 11), w, 8) for a in np.arange(3) / 3 * TAU + .5]
    [t.sheet([[(5.9 * math.cos(b) * math.cos(c), 5.9 * math.sin(b) * math.cos(c), 11.2 + 6.2 * math.sin(c)) for b in np.linspace(a, a + .9, 9)] for c in np.linspace(-.9, .95, 12)] + [[(5.6 * math.cos(b) * math.cos(c), 5.6 * math.sin(b) * math.cos(c), 11.2 + 6.0 * math.sin(c)) for b in np.linspace(a, a + .9, 9)] for c in np.linspace(.95, -.9, 12)], foam(), smooth=70) for a in np.arange(3) / 3 * TAU + .2]
    t.turned(curve([[2.2, 16.4], [2.7, 17], [1.6, 18.4], [.05, 18.8]], 4), g, 34); t.tube(curve([(-2.2, 0, 17.4), (-4.4, 0, 21), (0, .6, 24), (4.6, 0, 21.4), (2.2, 0, 17.4)], 8), .36, cord(), 8); t.held = ("bar", (0, .6, 24)); return t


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
    way = curve([(-14, -7, 0), (-10, -4, 0), (-8.2, 2, 0), (-2, 4.6, 0), (2.6, 1, 0), (4, -3.4, 0), (8.4, -1, 0), (10.6, 4.8, 0)], 10)
    for x, y in ((-8.2, 2.6), (4.2, -3.6), (10.8, 5.0)): [t.tube(on([(x - .7 * s, y - .7), (x + .7 * s, y + .7)]), .12, red, 6) for s in (-1, 1)]
    with t.moved(shift(-13, 7.4, .5)): [t.sheet([[(0, 0, .04), (.35 * math.cos(a + .8), .35 * math.sin(a + .8), .03)], [(1.9 * math.cos(a), 1.9 * math.sin(a), .03), (.35 * math.cos(a - .8), .35 * math.sin(a - .8), .03)]], ink) for a in np.arange(4) / 4 * TAU]; ring(t, 1.25, .04, ink, (0, 0, .03), many=32, sides=5)
    b = bone(); [(box(t, (s * 17, 0, .2), (1.0, 24, .7), b, .2)) for s in (-1, 1)]; t.held = ("page",); return t


# --- Trade goods: one load each, drawn as one of the pieces it is made of ------------------------------------------------------------------------------------
def sea_silk():
    t = Thing("sea-silk"); w = wood("#8a7450", "#b39a70"); cs = [cloth("#e8e2d0", "#fbf6e8", 9, .5, .6), cloth("#3f9d97", "#6cc4ba", 9, .5, .6), cloth("#d8b46a", "#ecd08c", 9, .5, .6)]
    for k, (x, z) in enumerate(((-9.4, 0), (9.4, 0), (0, 15.4))):
        with t.moved(shift(0, x, z) if k < 2 else shift(0, 0, z)): rolled(t, 74, 8.8, cs[k], w) if k == 2 else at(t, (0, 0, 0), lambda k=k: (None, _roll(t, 74, 8.8, cs[k], w)))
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
    t = Thing("glass-eels"); t.glass = "#cfeee8"; t.glow = way.glow; g = random.Random(5)
    for x in (-17, 17):
        with t.moved(shift(x, 0, 0)):
            way.legs(t, 30, 30, 30); t.turned(curve([[.05, 3], [8, 3.6], [13, 7], [13.6, 9]], 5), foam(), 54); ring(t, 13.7, .5, tide_gold(), (0, 0, 9), many=56, sides=8); t.turned(curve([[13.4, 9], [14.4, 16], [12.6, 24], [7, 30], [4, 31]], 7), plain("#eee", .03), 54, "glass"); t.turned(curve([[4.2, 30.4], [4.6, 31.6], [3, 34], [.05, 34.8]], 5), foam(), 36); ring(t, 4.4, .3, tide_gold(), (0, 0, 31), many=36, sides=7); t.turned([[.05, 9.2], [13.2, 9.2]], plain("#9ff4ee", .15), 40, "glow")
            for k in range(8): a, r, z = g.uniform(0, 6.2), g.uniform(4, 9), g.uniform(12, 25); r = min(r, 11 - (z - 12) * .35); C = curve([(r * math.cos(a + u * 1.5), r * math.sin(a + u * 1.5), z + 1.7 * math.sin(u * 4 + k)) for u in np.linspace(0, 1, 6)], 5); t.tube(C, np.interp(np.arange(len(C)), [0, 3, len(C) - 1], [.4, .55, .06]), crystal("#bfe4dc", "#f0fffa", .08), 9); t.ball(tuple(C[1] + np.array([0, 0, .4])), .16, plain("#081014", .1), many=7)
    return t


def kelp_flour():
    """Kelp's own leaves hold it: three pods, tied, one open."""
    t = Thing("kelp-flour"); f = grains("#7ca06a", "#b4cc94", 14, .95); g = random.Random(3)
    for k, (x, y, o) in enumerate(((-16, 5, 0), (15, 6, 0), (0, -14, 1))):
        with t.moved(shift(x, y, 0) @ turn("Z", k * 1.3)):
            H = 30 if not o else 20; R = lambda u: 12.5 * math.sin(math.pi * min(.98, .16 + u * (.80 if not o else .50))) ** .7; t.sheet([[(.02 * math.cos(a), .02 * math.sin(a), .2) for a in np.arange(60) / 60 * TAU]] + [[(R(u) * (1 + .05 * math.cos(12 * a + u * 3)) * math.cos(a), R(u) * (1 + .05 * math.cos(12 * a + u * 3)) * math.sin(a), H * u) for a in np.arange(60) / 60 * TAU] for u in np.linspace(0, 1, 26)], leafskin(), round_v=True, smooth=75)
            if o: t.sheet([[(q * 12.0 * math.cos(a), q * 12.0 * math.sin(a), H - 2.4 + 3.4 * (1 - q) + .4 * math.sin(4 * a + 9 * q)) for a in np.arange(44) / 44 * TAU] for q in np.linspace(.02, 1, 14)], f, round_v=True, flip=True); ring(t, 12.4, .6, tide_gold(), (0, 0, H), many=56, sides=8); at(t, (3, -3, H + 1.4), lambda: (scallop(t, 4.6, nacre(), (0, 0, 0), 9, .3)), (.3, -.3, 1))
            else: ring(t, R(1) + .3, .7, tide_gold(), (0, 0, H * .99), many=40, sides=8); [t.tube(curve([(0, 0, H), (3.2 * math.cos(b), 3.2 * math.sin(b), H + 3), (5.4 * math.cos(b + .3), 5.4 * math.sin(b + .3), H + 2)], 6), np.linspace(1.0, .1, 13), leafskin(), 8, flat=.35) for b in np.arange(5) / 5 * TAU]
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
    [rope(t, [(x, 24.5 * math.cos(a), 17 + 19 * math.sin(a)) for a in np.linspace(0, TAU, 60)], .8, cord()) for x in (-17, 16)]; return t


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
    """Two drops of glass, one over the other, and the water that goes up between them."""
    t = Thing("tide-clocks"); t.glass = "#dff3ee"; t.glow = way.glow; w = plain("#3fc0c4", .04, 0., "#8fe8e4")
    for k, (x, y, s) in enumerate(((-10, 3, 1.0), (10, 4, .9), (0, -11, .8))):
        with t.moved(shift(x, y, 0) @ Matrix.Scale(s, 4)):
            t.tube(curve([(-1, 0, .5), (5.4, 0, 1.4), (7.4, 0, 10), (5.0, 0, 20), (0, 0, 24.6)], 9), np.linspace(.62, .34, 37), foam(), 10); ring(t, 4.6, .55, foam(), (0, 0, .5), many=44, sides=9); t.turned(curve([[.05, 2.2], [2.2, 3], [4.0, 6], [3.2, 9.6], [.9, 12.4], [.6, 13.4], [1.0, 14.6], [3.0, 17.4], [3.2, 20.4], [1.5, 23], [.05, 24]], 6), plain("#eee", .03), 46, "glass")
            t.turned(curve([[.05, 2.7], [2.0, 3.4], [3.6, 6], [3.5, 7 - k], [.05, 7 - k]], 4), w, 40); t.turned(curve([[.05, 23.4], [1.3, 22.6], [2.8, 20.2], [2.9, 18.8 - k * .4], [.05, 18.8 - k * .4]], 4), w, 40); [t.ball((.16 * math.sin(q * 2), 0, 8 + q * 1.35), .26 + .05 * (q % 3), plain("#9ff4ee", .15), "glow", 10) for q in range(8)]; ring(t, .95, .22, tide_gold(), (0, 0, 13.4), many=28, sides=7)
    return t


def ring_magnets():
    t = Thing("ring-magnets"); t.glow = way.glow
    for k, (x, y, z, a, b) in enumerate(((0, 0, 3, 0, 0), (0, 0, 10.4, .05, 0), (0, 0, 17.8, 0, .06), (26, -6, 11.6, .9, .4))):
        with t.moved(shift(x, y, z) @ turn("Z", k) @ turn("X", b * 1.6) @ turn("Y", a)): t.sheet([[((11 + 3.0 * _sgn(math.cos(c), .8)) * math.cos(q), (11 + 3.0 * _sgn(math.cos(c), .8)) * math.sin(q), 2.7 * _sgn(math.sin(c), .8)) for c in np.arange(20) / 20 * TAU] for q in np.linspace(0, TAU, 73)], foam(), round_v=True, smooth=70); ring(t, 14.0, .36, tide_gold(), (0, 0, 0), many=72, sides=7); ring(t, 7.95, .30, plain("#9ff4ee", .15), (0, 0, 0), many=60, sides=7, skin="glow")
    return t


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


# --- Explorer's things -----------------------------------------------------------------------------------------------------------------------------------------
def deep_skin():
    """The suit, folded, and the shell one's head goes into."""
    t = Thing("deep-skin"); t.glass = way.glass; t.glow = way.glow; c = scales("#1f6d78", "#54b4b4", 1.6, .25); folded(t, 40, 30, 7, c, 3, 4); at(t, (0, 0, 7), lambda: folded(t, 37, 27, 5, c, 2, 9))
    with t.moved(shift(0, 1, 12)):
        t.turned(curve([[9.6, .2], [10.6, 1.6], [9.8, 3.4], [11.0, 6.4]], 5), foam(), 60); ring(t, 10.5, .42, tide_gold(), (0, 0, 1.6), many=60, sides=8); f = lambda u, a: (12.4 * math.sin(u) * math.cos(a), 13.4 * math.sin(u) * math.sin(a), 13 + 12 * math.cos(u))
        for a0, a1, s, k in ((-2.5, -.64, plain("#eee", .04), "glass"), (-.64, 3.78, foam(), "solid")): t.sheet([[f(u, a) for a in np.linspace(a0, a1, 40)] for u in np.linspace(.03, 2.05, 24)], s, k, smooth=85, flip=False)
        [t.tube([f(u, a) for u in np.linspace(.05, 2.05, 22)], .34, tide_gold(), 7) for a in (-2.5, -.64)]; [t.sheet([[(q * (11.8 + 3.8 * v), 2 + 5 * (u - .5) + 2 * v, 14 + 9 * (u - .5) * (1 + .4 * v)) for v in np.linspace(0, 1, 5)] for u in np.linspace(0, 1, 9)] + [[(q * (11.8 + 3.8 * v), 2.5 + 5 * (u - .5) + 2 * v, 14 + 9 * (u - .5) * (1 + .4 * v)) for v in np.linspace(0, 1, 5)] for u in np.linspace(1, 0, 9)], lagoon(), smooth=75) for q in (-1, 1)]
    return t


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
    t = Thing("wound-balm"); s1 = shell("#efe6d4", "#c7a884", "#fbf6ec"); m = wax("#a9bfa0", "#cddac0"); b = brass(.2)
    with t.moved(turn("Z", math.pi)):
        scallop(t, 5.4, s1, (0, 0, .2), 11, .30); t.turned([[3.9, 1.35], [2.6, 1.75], [1.2, 1.6], [.05, 1.8]], m, 40, bend=lambda r, z, a, n: (r, z + .16 * math.sin(3 * a + r * 1.4)))
        with t.moved(shift(0, -5.4, 1.4) @ turn("X", 1.85) @ shift(0, 5.4, -1.4)): scallop(t, 5.4, s1, (0, 0, .4), 11, -.30 * .6)
        rod(t, (-1.5, -5.5, 1.3), (1.5, -5.5, 1.3), .3, b)
    t.held = ("palm",); return t


def divers_bread():
    t = Thing("divers-bread"); c = grains("#7a5a34", "#b08a50", 2.6, .85); n = 220; a = np.linspace(0, TAU * 2.6, n); r = 1.2 + 6.6 * (a / a[-1]); t.tube([(r_ * math.cos(b), r_ * math.sin(b), 2.2 + .25 * math.sin(b * 5)) for b, r_ in zip(a, r)], np.interp(np.arange(n), [0, 20, n - 30, n - 1], [1.0, 1.7, 2.1, .5]), c, 14)
    [t.tube([((r[k] + q) * math.cos(a[k] + .09 * q), (r[k] + q) * math.sin(a[k] + .09 * q), 4.1 - .30 * q * q) for q in np.linspace(-1.2, 1.2, 6)], .16, plain("#e0b040", .12), 5) for k in range(70, n - 24, 8)]; t.sheet([[(12 * u, 8.4 * v * math.sqrt(max(.01, 1 - u * u)), .1 + .5 * abs(u) ** 3) for v in np.linspace(-1, 1, 9)] for u in np.linspace(-1, 1, 22)], leafskin(), smooth=80); t.held = ("palm",); return t


def listening_shell():
    t = Thing("listening-shell"); g = white_gold()
    with t.moved(shift(0, 0, 5) @ turn("Y", -.1)): conch(t, shell("#e8ded0", "#a98c78", "#f7f1e6"), 19, .36, 5.5, 0, 1.5)
    with t.moved(shift(8.6, -2.6, 2.6)): pass
    t.turned([[.05, 0], [4.6, 0], [4.8, .5], [4.2, .9], [.05, .9]], nacre(), 48, "pearl"); ring(t, 4.7, .24, g, (0, 0, .5), many=48, sides=8); [t.tube(curve([(3.8 * math.cos(a), 3.8 * math.sin(a), .8), (3.6 * math.cos(a), 3.6 * math.sin(a), 2.4), (2.2 * math.cos(a), 2.6 * math.sin(a), 3.2)], 5), .24, g, 7) for a in np.arange(5) / 5 * TAU]; t.held = ("palm",); return t


if __name__ == "__main__": from run import run; run(globals())
