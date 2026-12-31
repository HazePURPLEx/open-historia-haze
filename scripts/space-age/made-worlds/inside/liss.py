# Open Historia — made worlds: the shops of the Liss (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# A unit is half a house of the street: 10 wide, its glass 1.8 behind the columns, 8.4 deep behind that. SHOPS says what each is; `front`, `room` and what follows are theirs to share.
# `counter`: where the front of its counter is and how he stands at it, for whoever makes places of it. `lamps`: what lights it, for bake.py.
import numpy as np
import arms
import cottages
import homes
import parts as P
import plate
import shops
import tide
import train
from art import place
from clay import TURN, Clay, blend, lin, luck

GOLD, BRONZE, PEARL, CREAM, GREEN, DARK, TEAL = P.GOLD, P.BRONZE, P.PEARL, P.CREAM, P.GREEN, P.DARK, P.TEAL
X, Z0, Z1, HIGH, SPRING = 4.62, 1.8, 10.2, 4.35, 3.0
arc = P.arc


def vault(x_, y0=SPRING, y1=HIGH, w=X):
    """The line of the ceiling across the room, x_ from 0 to 1: up out of the walls in a flat bow."""
    a = np.pi * (1 - x_); c, s = np.cos(a), np.sin(a); return np.sign(c) * np.abs(c) ** .55 * w, y0 + (y1 - y0) * np.maximum(s, 0) ** .62


def room(k, wall="#dfe3da", ribs=(2.0, 4.6, 7.2, 10.05), base=GREEN, cove="#ffd9a0", floor="floor", sides=True):
    """Floor of inlaid stone, fluted base, ribs of white with a gold edge that carry the ceiling, light behind a ledge along both sides."""
    n, m = 8, 7; w, d = 2 * X / n, (Z1 - Z0) / m
    for i in range(n):
        for j in range(m): a, b = (i % 2, j % 2); uv = lambda u, v, a=a, b=b: place(floor, .0006)(1 - u if a else u, 1 - v if b else v); k.flat((-X + i * w, 0, Z0 + j * d), (-X + (i + 1) * w, 0, Z0 + j * d), (-X + i * w, 0, Z0 + (j + 1) * d), "art", "#ffffff", out=(0, 1, 0), uv=uv, small=False)
    k.sheet(lambda u, v: (vault(u)[0], vault(u)[1], Z0 - .05 + v * (Z1 - Z0 + .05)), k.less(60, 16), k.less(16, 4), "shell", "#e4e6dd", away=(0, 9, 0), small=False); s = k.sheets[-1]
    if s["n"][:, 1].mean() > 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
    for e in (-1, 1):
        if sides: k.flat((e * X, .95, Z0), (e * X, .95, Z1), (e * X, SPRING, Z0), "shell", wall, out=(-e, 0, 0), nu=4, small=False)
        P.fluted(k, (e * (X - .03), Z0), (e * (X - .03), Z1), .16, .90, (-e, 0), dye=base, mat="lacquer", every=.14, deep=.022)
        k.box((e * X, 0, Z0), (e * (X - .07), .16, Z1), "stone", "#10292d", r=.01, small=False); k.box((e * X, .90, Z0), (e * (X - .075), .945, Z1), "gold", GOLD, r=.012, small=False)
        # (The ledge that hides a line of light.)
        k.box((e * X, SPRING - .10, Z0), (e * (X - .17), SPRING - .02, Z1), "shell", PEARL, r=.03, small=False); k.box((e * (X - .165), SPRING - .02, Z0), (e * (X - .18), SPRING + .05, Z1), "gold", GOLD, r=.006, small=False); k.flat((e * (X - .03), SPRING - .012, Z0 + .05), (e * (X - .03), SPRING - .012, Z1 - .05), (e * (X - .13), SPRING - .012, Z0 + .05), "glow", lin(cove, 7.0), out=(0, 1, 0))
    k.flat((-X, 0, Z1), (X, 0, Z1), (-X, SPRING, Z1), "shell", wall, out=(0, 0, -1), nu=4, small=False); k.sheet(lambda u, v: (vault(u)[0] * 1.0, SPRING + (vault(u)[1] - SPRING) * v, Z1 + 0 * u), k.less(40, 12), 2, "shell", wall, out=(0, 0, -1), small=False)
    for z in ribs:
        for e in (-1, 1): k.box((e * X, 0, z - .15), (e * (X - .15), SPRING + .03, z + .15), "pearl", PEARL, r=.035, small=False); k.box((e * X, 0, z - .18), (e * (X - .19), .30, z + .18), "stone", "#10292d", r=.02, small=False); [k.box((e * (X - .145), .34, z + q - .008), (e * (X - .158), SPRING, z + q + .008), "gold", GOLD, r=.003, small=False) for q in (-.10, .10)]
        prof = lambda v: (np.interp(v, [0, .12, .5, .88, 1], [0, .13, .15, .13, 0]), np.interp(v, [0, .12, .5, .88, 1], [-.15, -.13, 0, .13, .15]))
        k.sheet(lambda u, v: (vault(u)[0] * (1 - prof(v)[0] / X), vault(u)[1] - prof(v)[0] * np.sin(np.pi * u) ** .3, z + prof(v)[1]), k.less(48, 14), 6, "pearl", PEARL, away=(0, 9, z), small=False); s = k.sheets[-1]
        if np.einsum("ij,ij->i", s["n"], np.array([0, 1.5, z]) - s["p"]).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
        for q in (-.10, .10): k.tube([(vault(u)[0] * (1 - .148 / X), vault(u)[1] - .148 * np.sin(np.pi * u) ** .3, z + q) for u in arc(45, .001, .999)], .009, "gold", GOLD, 5, 44)


# (The line of a door or window: straight up, then a wide bow. t from 0 to 1, left foot to right foot.)
def mouth(t, w, h, r, y0=0.):
    a = np.clip((t - .3) / .4, 0, 1) * np.pi; up = h - r; return np.where(t < .3, -w, np.where(t > .7, w, -np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .8 * w)), np.where(t < .3, y0 + (up - y0) * t / .3, np.where(t > .7, y0 + (up - y0) * (1 - t) / .3, up + r * np.sin(a) ** .8))


def front(k, door=2.75, glow="#fff0dc", sign=0, base=GREEN):
    """White round a wide window and a door, both under bows; a base of dark stone with a gold line, thin gold bars that open like a fan, a band over it with their writing."""
    k.part = "front"; top, zf = 3.98, Z0; win = -1.35; W = 3.05; holes = [(win, W, 3.72, .95, .52), (door, .92, 3.12, .80, .0)]
    # The white: a sheet round each hole out to its own field, thick towards the street.
    fields = [(-5.0, 1.72), (1.72, 5.0)] if door > 0 else []
    for (x, w, h, r, y0), (a, b) in zip(holes, fields):
        def field(t, a=a, b=b, y0=y0): q = np.clip((t - .3) / .4, 0, 1); return np.where(t < .3, a, np.where(t > .7, b, a + (b - a) * q)), np.where(t < .3, y0 + (top - y0) * t / .3, np.where(t > .7, y0 + (top - y0) * (1 - t) / .3, top))
        def fn(u, v, x=x, w=w, h=h, r=r, y0=y0, field=field): p, q = mouth(u, w, h, r, y0); f, g = field(u); e = np.clip(v * 1.25 - .25, 0, 1); lip = np.clip(1 - v * 5, 0, 1); return p + x + (f - p - x) * e, q + (g - q) * e, zf - .16 + .10 * lip ** 2 * 1.4 - .05 * np.sin(np.clip(v * 3, 0, 1) * np.pi)
        k.sheet(fn, k.less(72, 20), 14, "pearl", PEARL, out=(0, 0, -1), small=False)
        # (And its side towards the room, up to the ceiling.)
        def inner(u, v, x=x, w=w, h=h, r=r, y0=y0, a=a, b=b): p, q = mouth(u, w, h, r, y0); f, g = (np.where(u < .3, a, np.where(u > .7, b, a + (b - a) * np.clip((u - .3) / .4, 0, 1))), np.where(u < .3, y0 + (4.42 - y0) * u / .3, np.where(u > .7, y0 + (4.42 - y0) * (1 - u) / .3, 4.42))); return p + x + (f - p - x) * v, q + (g - q) * v, zf + .16 + 0 * u
        k.sheet(inner, k.less(72, 20), 4, "shell", PEARL, out=(0, 0, 1), small=False)
        k.sheet(lambda u, v, x=x, w=w, h=h, r=r, y0=y0: (mouth(u, w, h, r, y0)[0] + x, mouth(u, w, h, r, y0)[1], zf - .03 + .22 * v), k.less(60, 18), 2, "pearl", PEARL, small=False); s = k.sheets[-1]; mid = np.array([x, h * .5, zf])
        if np.einsum("ij,ij->i", s["n"], mid - s["p"]).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
        for o, rr, zz in ((.0, .016, -.085), (.13, .007, -.215)): k.tube([(mouth(t, w + o, h + o, r + o * .5, y0)[0] + x, mouth(t, w + o, h + o, r + o * .5, y0)[1], zf + zz) for t in np.array(arc(61))], rr, "gold", GOLD, 6, 60)
        k.sheet(lambda u, v, x=x, w=w, h=h, r=r, y0=y0: (mouth(u, w - .012, h - .012, r, y0)[0] + x, mouth(u, w - .012, h - .012, r, y0)[1], zf + .10 + .03 * v), 60, 1, "glow", lin(glow, 3.6), away=None, out=None)
    # The base under the window.
    k.sheet(lambda u, v: (-5.0 + 6.72 * u, np.interp(v, [0, .1, .2, .75, .9, 1], [0, .10, .12, .42, .50, .52]), zf - np.interp(v, [0, .1, .2, .75, .9, 1], [.30, .30, .26, .22, .26, .02])), k.less(8, 1), 10, "stone", base, out=(0, 0, -1), small=False); k.box((-5.0, .505, zf - .28), (1.72, .54, zf + .30), "stone", PEARL, r=.012, small=False); k.tube([(-5.0, .435, zf - .245), (1.72, .435, zf - .245)], .010, "gold", GOLD, 6, 1); [k.box((x - .004, .14, zf - .262), (x + .004, .42, zf - .236), "gold", GOLD, r=.002, small=True) for x in np.arange(-4.7, 1.6, .42)]
    # Bars: uprights, and a fan in the bow.
    for x in (-1.0, 1.0): k.box((win + x - .014, .52, zf - .02), (win + x + .014, 2.76, zf + .03), "gold", BRONZE, r=.006, small=True)
    k.box((win - W, 2.752, zf - .025), (win + W, 2.788, zf + .035), "gold", BRONZE, r=.008, small=True)
    for a in arc(9, .12, np.pi - .12): c, s = np.cos(a), np.sin(a); f = lambda q: (win + c * q[0], 2.78 + s * q[1]); hi = min((W - .02) / max(abs(c), 1e-6), .93 / max(s, 1e-6)); t = arc(40); m_ = [(win + c * hi * q, 2.78 + s * hi * q) for q in t if abs(c * hi * q) < np.interp(s * hi * q, *(lambda M: (np.sort(M[1][:31] - 2.78), np.sort(-M[0][:31])[::-1]))(mouth(np.array(arc(61)), W, 3.72, .95, .52)))]; k.tube([(m_[3][0], m_[3][1], zf + .005), (m_[-1][0], m_[-1][1], zf + .005)], .009, "gold", BRONZE, 5, 1) if len(m_) > 5 else None
    k.tube([(win + np.cos(a) * .42, 2.78 + np.sin(a) * .30, zf + .005) for a in arc(17, 0, np.pi)], .012, "gold", BRONZE, 6, 16)
    k.sheet(lambda u, v: (mouth(u, W, 3.72, .95, .54)[0] + win, .54 + (mouth(u, W, 3.72, .95, .54)[1] - .54) * v, zf + .015 + 0 * u), 40, 1, "glass", "#dff2f0", out=(0, 0, -1))
    # The door: two leaves of glass, slid open, each with a handle like half a shell.
    for e in (-1, 1): x0 = door + e * .92; x1 = door + e * .80; k.box((x0, 0, zf + .10), (x1, 2.62, zf + .13), "gold", BRONZE, r=.006, small=True)
    k.box((door - .92, -.004, zf - .20), (door + .92, .012, zf + .20), "gold", BRONZE, r=.005, small=False); k.flat((door - .80, .010, zf - 1.35), (door + .80, .010, zf - 1.35), (door - .80, .010, zf - .45), "print", "#ffffff", out=(0, 1, 0), uv=place("mat"), small=False); k.box((door - .82, 0, zf - 1.37), (door + .82, .008, zf - .43), "matte", DARK, r=.003, small=False)
    # The band with the sign: letters of gold that stand off it, light behind them.
    k.sheet(lambda u, v: (-5.0 + 10 * u, np.interp(v, [0, .06, .12, .88, .94, 1], [top - .02, top, top + .04, 4.80, 4.86, 4.92]), zf - np.interp(v, [0, .06, .12, .88, .94, 1], [.05, .24, .20, .20, .26, .26])), 4, 12, "lacquer", "#0e2529", out=(0, 0, -1), small=False)
    for y in (top + .045, 4.815): k.tube([(-5.0, y, zf - .215), (5.0, y, zf - .215)], .012, "gold", GOLD, 6, 1)
    word(k, -1.35, 4.42, zf - .245, .42, sign, 7, glow)
    # What stands out from the front beside the door: a lamp on an arm.
    for x in (door - 1.35 + .12, door + 1.35 + .1):
        with k.at((x, 0, 0)): k.tube([(0, 2.55, zf - .16), (0, 2.70, zf - .30), (0, 2.62, zf - .42)], .012, "gold", GOLD, 6, 8)
        with k.at((x, 0, zf - .42)): k.lathe([[2.36, .02], [2.38, .06], [2.55, .075], [2.60, .05], [2.63, 0]], "glow", lin(glow, 4.0), 14); k.lathe([[2.55, .082], [2.60, .066], [2.66, .015]], "gold", GOLD, 14); k.lathe([[2.33, 0], [2.345, .03], [2.38, .068], [2.40, .070]], "gold", GOLD, 14)
    k.part = "room"


def word(k, x, y, z, h, seed, many, glow):
    """Their writing in raised gold: bows, stems and bars, each with a pale light behind it."""
    for i in range(many):
        cx = x + (i - (many - 1) / 2) * h * 1.02; q = lambda n: luck(i, n, seed + 3); a0 = np.floor(q(1) * 4) * np.pi / 2; wide = 1.15 + 1.0 * q(2); r = h * .36; lines = [[(cx + np.cos(a) * r, y + np.sin(a) * r) for a in arc(17, a0 - wide, a0 + wide)]]
        if q(3) > .45: lines.append([(cx, y - h * .44), (cx, y + h * .44)])
        if q(4) > .70: lines.append([(cx - h * .3, y + (q(6) - .5) * h * .3), (cx + h * .3, y + (q(6) - .5) * h * .3)])
        for l in lines:
            k.tube([(a, b, z - .035) for a, b in l], h * .066, "gold", GOLD, 8, max(1, len(l) - 1), ends=False, flat=1.0); p = np.array(l); n = len(p) - 1
            def halo(u, v, p=p, n=n): a = np.interp(u * n, np.arange(n + 1), p[:, 0]); b = np.interp(u * n, np.arange(n + 1), p[:, 1]); c = np.interp(np.minimum(u + .02, 1) * n, np.arange(n + 1), p[:, 0]) - np.interp(np.maximum(u - .02, 0) * n, np.arange(n + 1), p[:, 0]); d = np.interp(np.minimum(u + .02, 1) * n, np.arange(n + 1), p[:, 1]) - np.interp(np.maximum(u - .02, 0) * n, np.arange(n + 1), p[:, 1]); e = np.hypot(c, d); return a - d / e * (v - .5) * h * .24, b + c / e * (v - .5) * h * .24, z + .035 + 0 * u
            k.sheet(halo, max(2, n), 1, "glow", lin(glow, 3.6), out=(0, 0, -1))


def counter(k, x0, x1, z, deep=.8, high=1.05, dye=PEARL, floats=False):
    """A counter whose ends bow back: fluted white, a top of marble, a foot of dark stone with light over it, a rail of gold. `floats`: no foot and no rail, it hangs over its own light."""
    c, w = (x0 + x1) / 2, (x1 - x0) / 2; R = .42
    def line(u, o=0.0): t = (u * 2 - 1); L = w - R; s = t * (L + R * np.pi / 2); a = np.clip((np.abs(s) - L) / R, 0, np.pi / 2); return c + np.sign(s) * (np.minimum(np.abs(s), L) + np.sin(a) * (R + o)), z + R - np.cos(a) * (R + o)
    low = .34 if floats else .15; n = 60; f = lambda u: .016 * np.abs(np.sin(u * n * np.pi)) ** .7
    k.sheet(lambda u, v: (*((line(u, f(u))[0]), low + (high - .08 - low) * v), line(u, f(u))[1]), k.less(n * 5, 40), 1, "pearl", dye, away=(c, .5, z + deep), small=False)
    for o, y0, y1, mat, col in (*(() if floats else ((-.05, 0, .11, "stone", "#10292d"),)), (.045, high - .08, high - .05, "gold", GOLD)): k.sheet(lambda u, v, o=o, y0=y0, y1=y1: (line(u, o)[0], y0 + (y1 - y0) * v, line(u, o)[1]), k.less(60, 12), 1, mat, col, away=(c, .5, z + deep), small=False)
    k.sheet(lambda u, v: (line(u, .01)[0], low - .022 + .014 * v, line(u, .01)[1]), 60, 1, "glow", lin("#a8f4ec" if floats else "#ffd9a0", 5.0), away=(c, .1, z + deep)); k.sheet(lambda u, v: (line(u, .06)[0], high - .05, z + deep + (line(u, .06)[1] - z - deep) * v), 60, 1, "stone", PEARL, out=(0, -1, 0), small=False)
    edge = [[.06, -.05], [.075, -.04], [.075, -.012], [.062, 0]]; k.sheet(lambda u, v: (line(u, np.interp(v * 3, [0, 1, 2, 3], [e[0] for e in edge]))[0], high + np.interp(v * 3, [0, 1, 2, 3], [e[1] for e in edge]), line(u, np.interp(v * 3, [0, 1, 2, 3], [e[0] for e in edge]))[1]), k.less(60, 12), 3, "stone", "#f4f2ea", away=(c, high - .03, z + deep), small=False)
    k.sheet(lambda u, v: (line(u, .062)[0], high + 0 * u, z + deep + (line(u, .062)[1] - z - deep) * v), k.less(60, 12), 6, "art", "#ffffff", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)((line(u, .062)[0] - x0 + .08) / (x1 - x0 + .16), .1 + .28 * v)); k.box((x0, low if floats else 0, z + deep - .03), (x1, high - .05, z + deep), "wood", "#6b4a2c", r=.004, small=False); k.box((x0, high - .05, z + deep - .01), (x1, high - .001, z + deep + .014), "stone", "#f4f2ea", r=.006, small=False)
    if floats: k.sheet(lambda u, v: (c + (line(u, .0)[0] - c) * (1 - .12 * v), low - .008 - .14 * np.sin(v * 1.5), z + deep * .5 + (line(u, .0)[1] - z - deep * .5) * (1 - v)), k.less(60, 12), 6, "pearl", dye, out=(0, -1, 0), small=False); return
    k.tube([(line(u, .13)[0], .24, line(u, .13)[1]) for u in arc(41, .04, .96)], .018, "gold", GOLD, 8, 40)
    for u in arc(6, .08, .92): k.tube([(line(np.array(u), .13)[0], .24, line(np.array(u), .13)[1]), (line(np.array(u), .0)[0], .24, line(np.array(u), .0)[1])], .010, "gold", GOLD, 6, 1)


def case(k, x0, x1, z0, z1, y, high=.36):
    """A case of glass on a counter, edges of gold."""
    for a, b, c, out in (((x0, y, z0), (x1, y, z0), (x0, y + high, z0), (0, 0, -1)), ((x0, y, z0), (x0, y, z1), (x0, y + high, z0), (-1, 0, 0)), ((x1, y, z0), (x1, y, z1), (x1, y + high, z0), (1, 0, 0)), ((x0, y + high, z0), (x1, y + high, z0), (x0, y + high, z1), (0, 1, 0))): k.flat(a, b, c, "glass", "#e4f4f2", out=out)
    for y_ in (y + .006, y + high): [k.box(np.array(a) - .006, np.array(b) + .006, "gold", GOLD, r=.003, small=True) for a, b in (((x0, y_, z0), (x1, y_, z0)), ((x0, y_, z0), (x0, y_, z1)), ((x1, y_, z0), (x1, y_, z1)))]
    for x in (x0, x1): k.box((x - .006, y, z0 - .006), (x + .006, y + high, z0 + .006), "gold", GOLD, r=.003, small=True)
    k.flat((x0 + .02, y + high - .008, z0 + .02), (x1 - .02, y + high - .008, z0 + .02), (x0 + .02, y + high - .008, z0 + .035), "glow", lin("#fff0d8", 5.0), out=(0, -1, 0))


def island(k, r=.72, high=.80):
    """A round table in tiers for goods in the middle of the room."""
    k.lathe([[0, r * .55], [.05, r * .54], [.09, r * .22], [.45, r * .16], [.62, r * .24], [high - .06, r * .94], [high - .045, r]], "pearl", PEARL, 44, soft=2, small=False); k.lathe([[high - .05, r * 1.0], [high - .02, r * 1.015], [high, r]], "gold", GOLD, 44, small=False); k.sheet(lambda u, v: (np.cos(u * TURN) * r * v, high + 0 * u, np.sin(u * TURN) * r * v), 40, 6, "art", "#ffffff", out=(0, 1, 0), small=False, uv=lambda u, v: place("marble", .004)(.5 + .42 * np.cos(u * TURN) * v, .5 + .42 * np.sin(u * TURN) * v)); k.lathe([[.052, r * .52], [.066, r * .50]], "glow", lin("#ffd9a0", 4.0), 40)
    k.tube([(0, high, 0), (0, high + .62, 0)], .016, "gold", GOLD, 8, 1); k.lathe([[high + .30, .02], [high + .34, r * .50], [high + .352, r * .515], [high + .364, r * .50], [high + .366, 0]], "glaze", PEARL, 36); k.lathe([[high + .342, r * .518], [high + .36, r * .522]], "gold", GOLD, 36); k.ball((0, high + .65, 0), .035, "gold", GOLD, 12, 8)


def street(k):
    """What stands before the house and throws its light back while the light is laid: the pavement, the roof of the arcade, its columns. None of it is kept."""
    k.part = "street"; k.flat((-14, 0, -14), (14, 0, -14), (-14, 0, Z0 + .1), "rough", "#aeb7b9", out=(0, 1, 0), small=True); k.flat((-14, 4.9, -1.7), (14, 4.9, -1.7), (-14, 4.9, Z0 + .1), "rough", "#c9cdc8", out=(0, -1, 0), small=True); k.box((-14, 4.6, -1.9), (14, 5.4, -1.7), "rough", PEARL, small=True)
    for x in (-8.1, -4.2, 1.9, 8.1): k.box((x - .22, 0, -.12), (x + .22, 4.9, .32), "rough", PEARL, small=True)
    for x in (-2.5, 2.5): k.flat((x - .3, 4.88, -.8), (x + .3, 4.88, -.8), (x - .3, 4.88, -.2), "glow", lin("#ffe2b0", 9.0), out=(0, -1, 0))
    k.part = "room"


# The shops. --------------------------------------------------------------------------------------------------------------------------------------------------
def food(k):
    """What the sea and the gardens gave this morning: fish on ice, crabs, sea grapes, fruit, bread wound like shells, cakes, and jars and bottles in lit arches."""
    room(k, sides=False); front(k, sign=4)
    fruits = [lambda n, d=d: d(n) for d in (lambda n: P.fruit_urchin(k, .058, ["#c9452e", "#b8352f", "#d96a34"][n % 3]), lambda n: P.fruit_star(k, .06), lambda n: P.fruit_round(k, .048), lambda n: P.fruit_round(k, .05, "#d9d27a", "#e0813e"), lambda n: P.fruit_urchin(k, .05, "#2e7f86", "#c9ecd9", 7), lambda n: P.fruit_round(k, .042, "#7a2f45", "#d96a5a"))]
    # Shelves in the side walls, two and two between the ribs.
    pots = ["#d8842c", "#a8362a", "#3f8f6a", "#e2c25a", "#7fb8b0", "#6b2f2a", "#e8d8b0", "#d9604a"]
    def shelf(which):
        def fill(n, x0, x1, y, z):
            with k.finely(.38): own(n, x0, x1, y, z)

        def own(n, x0, x1, y, z):
            sort = (which + n) % 5; m = {0: 7, 1: 8, 2: 3, 3: 8, 4: 4}[sort] if n else 3; w = (x1 - x0) / m
            for i in range(m):
                q = luck(i, n, which)
                if q < .06 and n: continue
                with k.at((x0 + (i + .5) * w, y, z + (luck(i, which, n + 2) - .5) * .05), (luck(n, i, which) - .5) * .5):
                    if not n:
                        P.basket(k, min(.17, w * .46), .12); fr = fruits[(which + i) % 6]; P.heap(k, min(.17, w * .46), .07, fr, 12, .05, i + which, 2)
                    elif sort == 0: P.bottle(k, .27 + .05 * (which % 2), .038, ["#1d6a5c", "#7a3b1a", "#c9a24a", "#17454f"][(i // 2 + which) % 4], (i // 2 + n) % 8, shape=(which + n) % 3)
                    elif sort == 1: P.jar(k, .17, .052, pots[(i + which * 2) % 8], label=(i + n * 3) % 8)
                    elif sort == 2:
                        if i % 2: P.stand(k, .15, .12)
                        else: P.stand(k, .15, .07)
                        for b in range(4):
                            a = b * 1.57 + i
                            with k.at((np.cos(a) * .075 * (b < 3), (.12 if i % 2 else .07) + (.055 if b == 3 else 0), np.sin(a) * .075 * (b < 3)), a * 2): P.loaf_shell(k, .062, a)
                    elif sort == 3: P.tin(k, .046, .105, (i + which) % 8) if i % 4 != 3 else P.jar(k, .13, .046, pots[(i + 1) % 8], label=None)
                    else: P.loaf_long(k, .26, .05, i)
                    if sort == 3 and i % 2 == 0:
                        with k.at((0, .107, 0), .4): P.tin(k, .046, .105, (i + which + 1) % 8)
        return fill
    for e in (-1, 1):
        for q, z in enumerate((3.3, 5.9, 8.62)):
            with k.at((e * X, 0, z), e * np.pi / 2): P.niche(k, 0, .98, 2.76, 0, 1.98, .36, 4, None, fill=shelf(q * 2 + (e > 0)), field=(-1.31, 1.31, .92, SPRING))
    # The back: a tide of gold on deep water, shelves with bottles before it, two boards that say what there is.
    k.box((-2.35, 1.42, Z1 - .02), (2.35, 3.62, Z1 - .06), "gold", GOLD, r=.02, small=False); k.flat((-2.30, 1.46, Z1 - .064), (2.30, 1.46, Z1 - .064), (-2.30, 3.58, Z1 - .064), "art", lin("#ffffff", 1.0), out=(0, 0, -1), nu=6, nv=3, uv=place("tide"), small=False)
    k.box((-4.3, 0, Z1 - .52), (4.3, .92, Z1 - .02), "wood", "#7a5230", r=.01, small=False); k.box((-4.34, .92, Z1 - .56), (4.34, .96, Z1), "stone", PEARL, r=.01, small=False); [k.box((x - .004, .08, Z1 - .528), (x + .004, .88, Z1 - .515), "gold", GOLD, r=.002, small=True) for x in np.arange(-4.0, 4.1, .8)]; [k.ball((x + .1, .55, Z1 - .535), .018, "gold", GOLD, 8, 5) for x in np.arange(-4.0, 3.9, .8)]
    for x, w in ((-3.55, "menu"), (3.55, "menu2")): 
        k.box((x - .56, 1.38, Z1 - .02), (x + .56, 3.42, Z1 - .07), "gold", GOLD, r=.014, small=False)
        for n, page in enumerate((w, "menu2" if w == "menu" else "menu")):
            with k.moving(0, 0, (n, 2)): k.flat((x - .53, 1.41, Z1 - .076 + n * .003), (x + .53, 1.41, Z1 - .076 + n * .003), (x - .53, 3.39, Z1 - .076 + n * .003), "screen", lin("#ffffff", 1.15), out=(0, 0, -1), uv=place(page))
    for i in range(15):
        with k.finely(.55), k.at((-3.9 + i * .37 + .55 * (i > 7) + (.3 if i > 11 else 0), .96, Z1 - .28 + .06 * np.sin(i * 2.1)), i): [lambda: P.bottle(k, .30, .042, ["#1d6a5c", "#17454f", "#7a3b1a"][i % 3], i % 8, shape=i % 3), lambda: P.cup(k), lambda: P.jar(k, .19, .058, pots[i % 8], label=i % 8)][(i * 7 // 3) % 3]()
    # The counter: fish on ice under glass, cakes, scales, a slate of light, parcels.
    zc = 6.75; counter(k, -3.0, 2.2, zc); y = 1.05; ice = lambda u, v: .045 + .035 * np.array([luck(a, b) for a, b in zip(np.round(u * 40), np.round(v * 14))])
    case(k, -2.80, -.55, zc + .08, zc + .72, y, .34); k.sheet(lambda u, v: (-2.77 + 2.19 * u, y + ice(u, v) * np.minimum(1, np.minimum(np.minimum(u, 1 - u) * 18, np.minimum(v, 1 - v) * 7)), zc + .10 + .58 * v), 40, 14, "ice", lambda u, v: lin("#d8ecee") * (.75 + .4 * ice(u, v)[:, None] / .06), out=(0, 1, 0), small=True)
    for i, (x, z, t, l, c) in enumerate([(-2.52, .26, .35, .36, (1, 1, 1)), (-2.30, .46, .25, .40, (1.0, .75, .62)), (-2.02, .27, .42, .34, (.85, 1, 1)), (-1.80, .48, .3, .38, (1, 1, 1)), (-1.52, .28, .4, .33, (1.05, .72, .55))]):
        with k.at((x + .05, y + .062, zc + z), t): P.fish(k, l, c)
    for x, z, t in ((-1.14, .28, .2), (-.86, .50, -.5)):
        with k.at((x, y + .062, zc + z), t): P.crab(k, .072)
    for x, z in ((-1.24, .56), (-.72, .24), (-1.66, .60)):
        with k.at((x, y + .06, zc + z), x * 5): P.bowl(k, .075, .045); [k.ball((np.cos(a * 2.4) * .0105 * a ** .5 * 1.6, .036 + .012 * (1 - a / 30), np.sin(a * 2.4) * .0105 * a ** .5 * 1.6), .0095, "wet", "#f07a2a", 6, 4) for a in range(26)]
    for i, (x, h, t) in enumerate(((-.22, .10, "#2f8f8a"), (.12, .20, "#c65f3c"), (.44, .09, "#e9d9b0"))):
        # (Cakes that hover over rings of light.)
        with k.at((x, y, zc + .30 + .12 * (i % 2))): P.ring(k, .12, beam=.16 + h)
        with k.at((x, y + h + .02, zc + .30 + .12 * (i % 2)), i), k.moving(3.0 - i, .010): P.cake(k, .115, .07, top=t, seed=i)
    with k.at((.88, y, zc + .32)): P.scales(k)
    with k.at((1.42, y, zc + .42), .25): P.till(k)
    for i, (x, z, s) in enumerate(((1.86, .34, 1), (1.88, .36, .72))):
        with k.at((x, y + (.12 if i else 0), zc + z), .2 + i * .5, s): P.parcel(k)
    for x in (-2.66, -1.95, -1.1, -.22, .12, .44):
        with k.at((x, y + (.35 if x < -.5 else 0), zc + (.10 if x < -.5 else .07))): P.card(k)
    # Two round tables with fruit and bread, each its own.
    for i, (x, z) in enumerate(((-2.55, 4.15), (.35, 4.35))):
        with k.finely(.48), k.at((x, 0, z), .4 + i * 2):
            with k.finely(1.6): island(k)
            for q in range(5):
                a = q * TURN / 5 + i
                with k.at((np.cos(a) * .47, .80, np.sin(a) * .47), a):
                    if (q + i) % 5 == 3: P.bowl(k, .17, .07, dye=TEAL)
                    else: P.basket(k, .165, .10)
                    P.heap(k, .165, .055, fruits[(q * 2 + i * 3) % 6], 16, .05, q, 3)
            for q in range(6):
                a = q * TURN / 6
                with k.at((np.cos(a) * .22, 1.166, np.sin(a) * .22), a * 1.3): P.loaf_shell(k, .095, a) if (q + i) % 2 else P.loaf_long(k, .26, .05, q)
        # (Over each a ring of fruit that goes round.)
        with k.finely(1.5), k.at((x, 1.60, z)), k.moving(2.4 * (-1) ** i, .02):
            for q in range(9):
                a = q * TURN / 9
                with k.at((np.cos(a) * .33, .03 * np.sin(a * 2), np.sin(a) * .33), a): fruits[(q + i) % 6](q)
    # A fish of light that swims over the ice.
    with k.at((-1.68, 1.72, zc + .40)), k.moving(5.0, .03), k.at((0, 0, .26), 0, 1, np.pi / 2): P.fish(k, .52, light=True)
    # In the window: steps of white with the best of the day.
    k.box((-4.25, 0, 2.12), (1.55, .60, 2.72), "pearl", PEARL, r=.02, small=False); k.box((-4.28, .60, 2.09), (1.58, .635, 2.75), "stone", PEARL, r=.01, small=False)
    for i, x in enumerate(arc(7, -3.85, 1.15)):
        with k.finely(.55), k.at((x, .635, 2.42 + .06 * (-1) ** i), i):
            if i % 3 == 0: P.basket(k, .24, .15); P.heap(k, .24, .10, fruits[(i * 2 + 1) % 6], 26, .056, i, 3)
            elif i % 3 == 1:
                P.stand(k, .24, .26)
                for q in range(7):
                    a = q * TURN / 6
                    with k.at((np.cos(a) * .145 * (q < 6), .26 + (.085 if q == 6 else 0), np.sin(a) * .145 * (q < 6)), a): P.loaf_shell(k, .088, a)
            else: P.stand(k, .22, .14)
        if i % 3 == 2:
            with k.at((x, .775, 2.42 + .06 * (-1) ** i), i): P.cake(k, .165, .10, top=["#c65f3c", "#2f8f8a"][i % 2], seed=i)
        with k.at((x + .02, .635, 2.13)): P.card(k, .12)
    # Overhead: lamps of blown glass that float, sea grapes and herbs hung from a rail, green in hanging bowls.
    for i, (x, y_, z, r) in enumerate(((-2.35, 2.62, 6.95, .13), (-1.45, 2.86, 7.0, .10), (-.45, 2.58, 6.95, .14), (.55, 2.84, 7.0, .10), (1.45, 2.64, 6.95, .13), (-2.55, 2.85, 4.15, .17), (.35, 2.78, 4.35, .17), (-2.15, 3.12, 4.5, .10), (.75, 3.10, 4.05, .10))):
        if i % 3 == 0: float_ = k.moving(0, .02)
        with float_: P.lamp_bubble(k, (x, y_, z), r)
    k.tube([(-4.1, 3.30, 2.42), (1.4, 3.30, 2.42)], .014, "gold", GOLD, 7, 1); [k.tube([(x, 3.30, 2.42), (x, 4.0, 2.42)], .007, "gold", GOLD, 5, 1) for x in (-3.9, -1.35, 1.2)]
    for i, x in enumerate(arc(12, -3.8, 1.1)):
        with k.at((x, 3.29, 2.42), i): P.bunch(k, .26 + .10 * luck(i, 4), .015, ["#2f8f86", "#a83a46", "#c9a83a"][i % 3], ["#c5eadb", "#f2b8a8", "#f4ecc0"][i % 3], i, 34) if i % 2 == 0 else P.leafy(k, (0, 0, 0), 4, .34, i, wide=.07)
    for x, y_, z in ((-3.95, 2.55, 7.6), (3.95, 2.45, 7.0), (3.7, 2.62, 3.0)):
        with k.at((x, y_, z)): P.bowl(k, .17, .12, "glaze", TEAL); [k.tube([(np.cos(a) * .165, .12, np.sin(a) * .165), (0, .85, 0)], .004, "gold", GOLD, 4, 1) for a in (0, 2.1, 4.2)]; k.tube([(0, .85, 0), (0, 4.2 - y_, 0)], .004, "gold", GOLD, 4, 1); P.leafy(k, (0, .11, 0), 11, .62, int(x * 3))
    # By the door: a tall jar of green, and baskets to take along.
    with k.at((4.25, 0, 2.75)): k.lathe([[0, .15], [.02, .17], [.25, .24], [.48, .21], [.60, .15], [.64, .17], [.65, .155], [.5, .12]], "glaze", TEAL, 28, soft=2, small=False); k.lathe([[.60, .155], [.645, .176]], "gold", GOLD, 28); P.leafy(k, (0, .58, 0), 16, 1.05, 5, hang=False, wide=.17)
    for i in range(4):
        with k.at((3.95, .0 + i * .055, 5.6), i * .1): P.basket(k, .20, .16)


def clothes(k):
    """A tailor by the sea. What is best hovers and turns over rings of light; coats and gowns hang from bars of light in the arches; a wall of shells under moving water; a dark glass that shows outfits as pictures of light."""
    room(k, wall="#ebe4d8", base="#1c5f63", floor="floor2", sides=False); front(k, sign=11)
    silks = ["#f1ede2", "#1d7f84", "#0f4552", "#8ed0c8", "#d9b26a", "#e08a62", "#c9ddd6", "#28566f"]; cuts = [P.GOWN, P.COAT, P.TUNIC]; lit = "#a8f4ec"
    def pair(dye, gap=.055):
        for e in (-gap, gap):
            with k.at((e, 0, 0), e * 2.5): P.shoe(k, dye)
    def hung(which):
        def one(k_, n):
            q = (n * 3 + which) % 8; cut = cuts[(which + n // 5) % 3]
            with k.finely(.42): P.garment(k, cut, silks[q], GOLD if q != 4 else TEAL, print_=[None, None, None, "cloth0", None, "cloth1", None, None][(n + which) % 8], sleeve=(.5, .52, .40)[cuts.index(cut)], flat=.62, seed=n + which)
        return lambda n, x0, x1, y, z: P.rail(k, x0 + .06, x1 - .06, y + 1.46, z, one, 9)
    def laid(which):
        def fill(n, x0, x1, y, z):
            for i in range(5 if n else 4):
                w = (x1 - x0) / (5 if n else 4); q = luck(i, n, which)
                with k.finely(.5), k.at((x0 + (i + .5) * w, y, z), (q - .5) * .1):
                    if n == 3: P.hat(k, .15, ["#efe4cc", "#d9c39a", "#f4f1e8"][i % 3], silks[(i + which + 1) % 8])
                    elif not n: P.bag(k, silks[(i * 3 + which + 1) % 8], .25, .17)
                    elif (i + n + which) % 4 == 3: pair(silks[(i * 5 + which) % 8], .05)
                    else: P.folded(k, 3 + int(q * 3), .29, .22, [silks[(i + n + which) % 8], silks[(i * 2 + which) % 8]], seed=i + n * 7 + which)
        return fill
    for e in (-1, 1):
        for q, z in enumerate((3.3, 5.9, 8.62)):
            n = q * 2 + (e > 0); bar = n % 2 == 0 or n == 5
            with k.at((e * X, 0, z), e * np.pi / 2): P.niche(k, 0, .98, 2.76, 0, 1.98, .36, 1 if bar else 4, None, fill=hung(n) if bar else laid(n), field=(-1.31, 1.31, .92, SPRING), lit="#d8fbf2")
    # The back: great shells behind moving water, between two rooms to change in.
    k.box((-1.85, 1.22, Z1 - .02), (2.25, 3.74, Z1 - .06), "gold", GOLD, r=.02, small=False); k.flat((-1.80, 1.27, Z1 - .064), (2.20, 1.27, Z1 - .064), (-1.80, 3.69, Z1 - .064), "shoal", "#ffffff", out=(0, 0, -1), nu=6, nv=3, uv=place("shells"), small=False); k.box((-1.86, 1.12, Z1 - .30), (2.26, 1.20, Z1 - .02), "stone", PEARL, r=.02, small=False)
    for y_, o in ((3.72, -.10), (1.215, -.10)): k.flat((-1.80, y_, Z1 + o), (2.20, y_, Z1 + o), (-1.80, y_, Z1 + o + .03), "glow", lin(lit, 5.0), out=(0, -1 if y_ > 2 else 1, 0))
    for x0, x1 in ((-4.42, -2.25), (2.65, 4.42)):
        k.box((x0, 2.66, 8.30), (x1, 2.86, 8.44), "pearl", PEARL, r=.03, small=False); k.box((x0, 2.67, 8.285), (x1, 2.70, 8.30), "gold", GOLD, r=.004, small=False); k.box((x0 if x0 > 0 else x1 - .10, 0, 8.32), (x0 + .10 if x0 > 0 else x1, 2.66, Z1), "pearl", PEARL, r=.02, small=False); c = (x0 + x1) / 2
        P.curtain(k, x0 + .12, x1 - .12, .05, 2.60, 8.36, "#1c6c70", 11, part=.42); k.flat((c - .35, 2.655, 9.0), (c + .35, 2.655, 9.0), (c - .35, 2.655, 9.35), "glow", lin("#ffe2b0", 5.0), out=(0, -1, 0))
    # Boards that float before the shells, cloth folded on them.
    for x0, x1, y_ in ((-1.70, -.15, .84), (.50, 2.10, .84)):
        k.box((x0, y_ - .045, Z1 - .52), (x1, y_, Z1 - .10), "stone", PEARL, r=.018, small=False); k.box((x0 - .004, y_ - .030, Z1 - .526), (x1 + .004, y_ - .014, Z1 - .516), "gold", GOLD, r=.003, small=True); k.flat((x0 + .05, y_ - .048, Z1 - .46), (x1 - .05, y_ - .048, Z1 - .46), (x0 + .05, y_ - .048, Z1 - .43), "glow", lin(lit, 5.0), out=(0, -1, 0))
        for i in range(3):
            with k.finely(.55), k.at((x0 + .27 + i * .50, y_, Z1 - .30), .06 * (-1) ** i): P.folded(k, 5 + i, .36, .26, [silks[i + 1], silks[(i + 4) % 8]], seed=i + 40 + x0) if i != 1 else P.hat(k, .19, "#f4f1e8", silks[5])
    # The counter floats too: cloth on a roll, a slate of light, a parcel that waits, and over it a card of light.
    zc = 7.05; counter(k, -1.5, 1.7, zc, .78, floats=True); y = 1.05
    for x, d in ((-1.05, "#1d7f84"), (-.80, "#f1ede2"), (-.55, "#e08a62")):
        with k.at((x, y + .055, zc + .42), 0, 1, np.pi / 2): k.lathe([[-.30, .012], [-.30, .052], [.30, .052], [.30, .012]], "silk", d, 20, small=True); k.lathe([[-.34, 0], [-.34, .014], [.34, .014], [.34, 0]], "gold", GOLD, 10)
    k.sheet(lambda u, v: (-.42 + .62 * u, y + .004 + .010 * np.sin(u * 9 + v * 4) ** 2, zc + .08 + .52 * v), 14, 10, "silk", "#e08a62", out=(0, 1, 0), small=True)
    with k.at((.55, y, zc + .34), .3): P.folded(k, 3, .34, .26, ["#f1ede2", "#1d7f84"], seed=3)
    with k.at((.98, y, zc + .40), .25): P.till(k)
    with k.at((1.38, y, zc + .36), -.3): P.parcel(k)
    with k.at((-1.28, 0, zc + .20)), k.moving(0, .015): k.flat((-.17, 1.52, 0), (.17, 1.52, 0), (-.17, 1.80, 0), "holoart", lin("#9ff5ea", 2.2), out=(0, 0, -1), uv=place("till", .004)); k.box((-.175, 1.505, -.004), (.175, 1.513, .004), "gold", GOLD, r=.002, small=True)
    # A gown, a coat or a tunic with nobody in it, over a ring of light, turning.
    def shown(x, z, turn, cut, dye, trim=GOLD, y=0.0, speed=2.2, beam=1.5, **o):
        with k.finely(.8), k.at((x, y, z), turn):
            P.ring(k, .30, lit, beam)
            with k.moving(speed, .022), k.at((0, 1.56, 0)): P.garment(k, cut, dye, trim, flat=1.12, **o)
    with k.at((-2.0, 0, 5.0)): k.lathe([[0, 1.02], [.10, 1.04], [.13, 1.02], [.13, 0]], "stone", "#28686c", 48, small=False); k.lathe([[.03, 1.044], [.05, 1.044]], "glow", lin(lit, 4.0), 48)
    for i, (cut, dye, o) in enumerate(((P.GOWN, "#1d7f84", dict(sleeve=.5, seed=1)), (P.COAT, "#f1ede2", dict(seed=2, open_=True)), (P.GOWN, "#e08a62", dict(print_="cloth2", sleeve=0, seed=5)))): a = i * TURN / 3 + 1.9; shown(-2.0 + np.cos(a) * .56, 5.0 + np.sin(a) * .56, -a - np.pi / 2, cut, dye, y=.13, speed=(2.2, -1.8, 2.6)[i], **o)
    # Two round stones that float over each other, with shoes and bags; the upper one turns.
    with k.finely(.55), k.at((1.35, 0, 4.75), .6):
        with k.finely(1.7): P.disc(k, .68, .72)
        for q in range(6):
            a = q * TURN / 6
            with k.at((np.cos(a) * .46, .72, np.sin(a) * .46), -a - np.pi / 2): P.bag(k, silks[(q * 3 + 1) % 8], .24, .17) if q % 2 else pair(silks[(q + 2) % 8])
        with k.moving(-3.0, .012):
            with k.finely(1.5): P.disc(k, .30, 1.20, .04)
            with k.at((0, 1.25, 0)): P.hat(k, .19, "#efe4cc", "#1d7f84")
    # The glass that shows an outfit on him, by turns three of them, and a seat before it.
    def light_(cut, dye, **o):
        def one(k):
            with k.finely(.75), k.at((0, 1.72, 0)): P.garment(k, cut, lin(dye, 1.5), "#ffe6a8", "holo", flat=1.0, bare=True, **o)
        return one
    with k.at((3.35, 0, 7.35), .35): P.mirror(k, .95, 2.15, .16, (light_(P.GOWN, "#7ff0e6", seed=2), light_(P.COAT, "#ffd9a0", seed=4), light_(P.TUNIC, "#c4fff4", seed=6)))
    with k.at((3.45, 0, 5.55)): P.pouf(k, .36, .40, "#d98a66")
    with k.at((-3.75, 0, 7.05)): P.pouf(k, .34, .40, "#1c6c70")
    # The window: four that turn over their rings on a white step, shoes and a bag at their feet.
    k.box((-4.25, 0, 2.12), (1.55, .30, 2.98), "pearl", PEARL, r=.02, small=False); k.box((-4.28, .30, 2.09), (1.58, .335, 3.01), "stone", PEARL, r=.01, small=False)
    for x, turn, cut, dye, o in ((-3.35, .25, P.COAT, "#0f4552", dict(seed=3, open_=True)), (-1.95, -.1, P.GOWN, "#f4f1e8", dict(sleeve=.5, seed=7)), (-.45, .15, P.GOWN, "#8ed0c8", dict(print_="cloth3", sleeve=0, seed=4)), (.85, -.3, P.COAT, "#d9b26a", dict(seed=8, print_="cloth1"))): shown(x, 2.56, turn, cut, dye, y=.335, speed=1.6 * (1 if x < -1 else -1), beam=1.2, **o)
    for i, x in enumerate((-2.65, -1.2, .2)):
        with k.finely(.6), k.at((x, .335, 2.40), .2 * (-1) ** i): P.bag(k, "#e08a62", .30, .21) if i == 1 else pair(silks[(i + 1) % 8], .06)
    # Overhead: hoops of light that float and slowly turn, and long lengths of silk from rib to rib.
    for x, y_, z, r in ((-2.0, 3.12, 5.0, .62), (-2.0, 3.36, 5.0, .38), (1.35, 3.05, 4.75, .48), (.10, 2.86, 7.3, .40)):
        with k.at((x, 0, z)), k.moving(0, .02): P.hoop(k, (0, y_, 0), r)
    # (Gathered where they are held, wide and deep in the middle, so that they hang soft.)
    def swag(x, z0, dye, q, long=2.36, wide=1.24, sag=.50):
        b = lin(dye); fold = lambda u, v: np.sin(u * TURN * 3.5 + q * 2 + .8 * np.sin(v * 3 + q)) + .45 * np.sin(u * TURN * 6.2 + q + 1.4 * v); held = lambda v: np.sin(np.pi * np.clip(v, 0, 1)) ** .55; top = 3.98 - .20 * (abs(x) > 2)
        for o in (0, .016): k.sheet(lambda u, v, o=o: (x + (u - .5) * wide * (.42 + .58 * held(v)) + .03 * np.sin(v * 5 + q), top - sag * np.sin(np.pi * v) ** .9 * (1 - .30 * np.abs(2 * u - 1) ** 2.2) + fold(u, v) * (.040 - .018 * held(v)) + o, z0 + long * v), 36, 16, "velvet", lambda u, v: b * (.88 + .10 * fold(u, v))[:, None], out=(0, 1 if o else -1, 0), small=bool(o))
        for v in (.01, .99): k.tube([(x - wide * .25, top + .02, z0 + long * v), (x + wide * .25, top + .02, z0 + long * v)], .017, "gold", GOLD, 8, 1)
    for z0 in (2.12, 7.32):
        for q, x in enumerate((-3.0, -1.0, 1.0, 3.0)): swag(x, z0, ["#7cc6be", "#f1ede2"][q % 2], q + z0)


SHOPS = dict(food=dict(make=food, counter=dict(at=(0.6, 6.75), turn=0.0), lamps=[dict(at=(-2.35, 2.62, 6.95), power=26), dict(at=(-.45, 2.58, 6.95), power=30), dict(at=(1.45, 2.64, 6.95), power=26), dict(at=(-2.55, 2.85, 4.15), power=34), dict(at=(.35, 2.78, 4.35), power=34)]),
    clothes=dict(make=clothes, counter=dict(at=(.1, 7.05), turn=0.0), lamps=[dict(at=(-2.0, 2.95, 5.0), power=40, size=.4), dict(at=(1.35, 2.9, 4.75), power=32, size=.35), dict(at=(.10, 2.66, 7.3), power=26, size=.3), dict(at=(-1.4, 3.2, 2.5), power=24, size=.3), dict(at=(-3.3, 2.5, 9.2), power=10), dict(at=(3.5, 2.5, 9.2), power=10)]))


SHOPS.update({name: dict(counter=None, apart=True, **one) for name, one in (*train.CARS.items(), *arms.HALLS.items(), *plate.HALL.items(), *tide.HALL.items(), *homes.HOMES.items(), *cottages.COTTAGES.items())})

SHOPS.update(shops.STREET)


def build(name):
    k = Clay(); SHOPS[name]["make"](k)
    if not SHOPS[name].get("apart"): street(k)
    if len(k.moves) > 16: raise ValueError(f"{len(k.moves)} things float by themselves: insides.js has room for 16")
    return k
