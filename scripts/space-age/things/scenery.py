# Open Historia — a chest and a shelf, only for the pictures of things (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Not in the game. python scripts/space-age/things/scenery.py <folder> <chest | shelf>
import math
import os
import random
import sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shape import Stuff, Thing, TAU, curve, finish, shift, start, turn
from liss import brass, iron, nacre, old_gold, cord, leather


def wood(a="#5a3a22", b="#8a5f3a", along=0):
    s = Stuff("wood"); k = [6, 6, 6]; k[along] = .35; grain = s.noise(1.1, 7, .62, bent=.6, stretch=tuple(k)); pore = s.step(s.noise(2.6, 4, .6, stretch=tuple(v * 1.6 for v in k)), .62, .72); worn = s.step(s.edge(.2), .03, .2); dirt = s.step(s.hollow(1.6), .15, .7)
    c = s.mix(s.step(grain, .30, .70), a, b); c = s.mix(s.sum("MULTIPLY", pore, .55), c, "#26170c"); c = s.mix(s.sum("MULTIPLY", worn, .55), c, "#b08a5e"); c = s.mix(s.sum("MULTIPLY", dirt, .7), c, "#1c120a"); return s.done(c, s.between(grain, .52, .74), 0., s.sum("SUBTRACT", s.sum("MULTIPLY", grain, .5), pore), .05)


def velvet():
    s = Stuff("velvet"); n = s.noise(14, 4); return s.done(s.mix(s.step(s.up(), .35, .98), "#2f6a68", "#123a3f"), .88, .0, n, .02)


def box(t, x0, x1, y0, y1, z0, z1, stuff, bevel=.25):
    w, h = x1 - x0, y1 - y0; r = min(w, h) * .02
    with t.moved(shift((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)): t.plate([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], z1 - z0, stuff, bevel=bevel)


def chest():
    t = Thing("chest"); luck = random.Random(3); w, fe, br, pearl, gold, cloth = wood(), iron(.45), brass(.6), nacre(), old_gold(), velvet(); t.stuffs = [w, fe, br, pearl, gold, cloth]; X, Y, H = 31, 19, 24
    for k in range(4):   # planks, one over the other
        z0, z1 = 1.5 + k * H / 4, 1.5 + (k + 1) * H / 4 - .15
        for s in (-1, 1): j = luck.uniform(-.12, .12); box(t, -X, X, s * Y - .9 + j, s * Y + .9 + j, z0, z1, w); box(t, s * X - .9, s * X + .9, -Y + .9, Y - .9, z0, z1, w)
    box(t, -X, X, -Y, Y, .2, 1.6, w)
    for x in (-X + 4, 0, X - 4):
        for s in (-1, 1):
            if x or s > 0: box(t, x - 1.6, x + 1.6, s * (Y + 1.0) - .22, s * (Y + 1.0) + .22, .6, H + 1.4, fe, .12)
            for z in (4, 10, 16, 22): t.ball((x, s * (Y + 1.25), z), .42, br, many=12, squash=(1, .6, 1))
    for sx in (-1, 1):
        for sy in (-1, 1): box(t, sx * (X + .2) - 1.3, sx * (X + .2) + 1.3, sy * (Y + .2) - 1.3, sy * (Y + .2) + 1.3, 0, 3.4, br, .3); box(t, sx * (X + .2) - 1.15, sx * (X + .2) + 1.15, sy * (Y + .2) - 1.15, sy * (Y + .2) + 1.15, H - 1.2, H + 1.6, br, .3)
    box(t, -4.2, 4.2, -Y - 1.5, -Y - .9, H - 8.5, H + .6, br, .2); t.tube([(0, -Y - 1.7, H - 4.6 + q) for q in (-1.3, 0)], .45, fe, 12)
    for a in np.linspace(0, TAU, 9)[:-1]: t.ball((3.4 * math.cos(a), -Y - 1.55, H - 4 + 3.6 * math.sin(a)), .28, fe, many=10)
    for s in (-1, 1): t.tube([(s * (X + 1.4 + 2.6 * math.sin(p)), 5.2 * math.cos(p), 15 - 1.4 * math.sin(p)) for p in np.linspace(0, math.pi, 20)], .5, fe, 12)
    # The lid: staves round half a barrel, thrown back.
    with t.moved(shift(0, Y + .6, H + 1.8) @ turn("X", -1.92) @ shift(0, -Y - .6, 0)):
        n = 9
        for k in range(n):
            a = math.pi * (k + .5) / n
            with t.moved(shift(0, Y * math.cos(a), 10.5 * math.sin(a)) @ turn("X", math.atan2(10.5 * math.cos(a), -Y * math.sin(a)) + math.pi)): box(t, -X, X, -3.3, 3.3, -.8, .8, w)
        for x in (-X + 4, 0, X - 4): t.sheet([[(x + u, (Y + .9 + d) * math.cos(a), (10.5 + 1.0 + d) * math.sin(a)) for u, d in ((-1.6, 0), (-1.6, .35), (1.6, .35), (1.6, 0))] for a in np.linspace(.03, math.pi - .03, 30)], fe, smooth=35)
        for s in (-1, 1): t.sheet([[(s * (X - .4), Y * .97 * math.cos(a) * q, 10.2 * math.sin(a) * q) for a in np.linspace(0, math.pi, 24)] for q in (1, .5, .02)], w, smooth=35)
    # What is in it: silk, and pearls and tokens on it.
    f = lambda x, y: 15.4 + 3.6 * math.cos(x / 17) * math.cos(y / 12) + .55 * math.sin(x * .34 + 1.9 * math.sin(y * .23) + y * .3) + .4 * math.sin(y * .47 + 1.6 * math.sin(x * .19)); t.sheet([[(x, y, f(x, y)) for y in np.linspace(-17.8, 17.8, 60)] for x in np.linspace(-30, 30, 90)], cloth)
    for k in range(420): x, y = luck.gauss(8, 8.5), luck.gauss(-3, 7); x, y = max(-28, min(28, x)), max(-16, min(16, y)); r = luck.uniform(.45, .85); t.ball((x, y, f(x, y) + r * .8 + luck.choice([0, 0, .9]) * (math.hypot(x - 9, y + 3) < 7)), r, pearl, "pearl", 14)
    for k in range(80):
        x, y = luck.gauss(0, 12), luck.gauss(-5, 6); x, y = max(-28, min(28, x)), max(-16, min(16, y))
        with t.moved(shift(x, y, f(x, y) + .45) @ turn("Z", luck.uniform(0, 6)) @ turn("X", luck.gauss(0, .35)) @ turn("Y", luck.gauss(0, .35))): t.turned([[.05, 0], [1.25, 0], [1.4, .08], [1.4, .2], [1.25, .28], [1.12, .2], [.05, .22]], gold, 26); t.tube([(.5 * math.cos(a), .5 * math.sin(a), .23) for a in np.arange(12) / 12 * TAU], .06, gold, 6, closed=True)
    return t


def shelf():
    t = Thing("shelf"); w, br = wood("#6d4a2e", "#a57a4e"), brass(.4); t.stuffs = [w, br]; box(t, -45, 45, -13, 13, -3, 0, w, .35)
    for x in (-32, 32): t.tube(curve([(x, 12, -15), (x, 11, -9), (x, 4, -4.6), (x, -9, -3.4)], 8), .7, br, 14); box(t, x - 1.8, x + 1.8, 12.2, 13, -17, -3, br, .15); t.ball((x, 11.9, -15.4), .9, br, many=16)
    return t


if __name__ == "__main__": _, out, name = sys.argv; start(); finish({"chest": chest, "shelf": shelf}[name](), out, 1024, 10, 90000)
