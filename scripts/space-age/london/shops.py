# Open Historia — London: shops one can look into (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# shop(t, wide, sign, kind, ...) stands with its front on y = 0, looking to low y (the pavement), from x = 0 to its width; its floor at 0. What is in the window is there to be looked at with one's nose on the glass.
import numpy as np
from forms import BOARDS, CLOTH, GLASS, GLOW, METAL, PAINT, PANES, PLASTER, PRINT, RED, RENDER, SIGN, SLAB, STOCK, TILE
from clay import lin, mix, smooth, unit, TAU
import things as T

DEEP = 5.2; put = lambda t, f, at, turn=0., k=1., *a, **q: (t.push(at, turn, k), f(t, *a, **q), t.pop())
goods_ = lambda k: T.of("goods", ((k % 4) / 4 + .004, (k // 4) / 4 + .004, (k % 4 + 1) / 4 - .004, (k // 4 + 1) / 4 - .004))
SIDE = ["#b8231d", "#d9b45a", "#8a3f1c", "#e0a21a", "#2456a4", "#1f5b3c", "#d98a1c", "#e8e6de", "#e2701a", "#264a86", "#e6e02a", "#4a2a18", "#cfc6ae", "#3f7a34", "#5a2378", "#dfe6ee"]


def carton(t, k, w=.11, h=.17, d=.07): T.slab(t, -w / 2, w / 2, 0, d, 0, h, .001, SIDE[k], rough=.45, skip="fu", seg=1); t.face((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h), "#ffffff", PRINT, .4, uv=goods_(k))
def bottle(t, dye="#143a1c", h=.30, r=.037, label="#e6dcc0", cap="#7a1c18", clear=False): m = GLASS if clear else PAINT; t.lathe([(0, 0), (0, r - .004), (.004, r), (h * .60, r), (h * .72, r * .62), (h * .80, .0145), (h * .97, .0142), (h * .975, .0155), (h, .0155), (h, 0)], 22, dye, m, rough=.06); t.lathe([(h * .16, r + .0006), (h * .50, r + .0006)], 22, label, rough=.6); t.lathe([(h * .83, .0152), (h + .001, .0158), (h + .001, 0)], 16, cap, rough=.35)
def tins(t, k): T.tin(t, ("beans", "soup")[k % 2], .037, .108)
def crate(t, w=.40, d=.30, h=.16, dye="#b08a58"):
    """A wooden crate of thin boards."""
    for z in (.005, .06, .115): [T.slab(t, *q, z, z + .040, .002, dye, BOARDS, .8, seg=1) for q in ((-w / 2, w / 2, 0, .008), (-w / 2, w / 2, d - .008, d), (-w / 2, -w / 2 + .008, 0, d), (w / 2 - .008, w / 2, 0, d))]
    T.slab(t, -w / 2, w / 2, 0, d, 0, .008, .002, dye, BOARDS, .8, seg=1); [T.slab(t, x - .012, x + .012, y, y + .02, 0, h, .002, dye, BOARDS, .8, seg=1) for x in (-w / 2 + .02, w / 2 - .02) for y in (.008, d - .028)]


def fruit(t, kind, w=.36, d=.26, z=.10, seed=0):
    r = np.random.default_rng(seed); r0 = dict(orange=.038, apple=.036, lemon=.030, tomato=.032, lime=.026, onion=.036)[kind]; dye = dict(orange="#d9761a", apple="#9a1f1a", lemon="#dcb920", tomato="#b8261a", lime="#4a7a1f", onion="#a8602c")[kind]; f = T.noise(seed + 1); nx, ny = int(w / r0 / 2), int(d / r0 / 1.8)
    for row in range(3):
        for i in range(nx - row):
            for j in range(ny - row):
                x, y = -w / 2 + r0 + (i + row * .5 + .15 * r.uniform(-1, 1)) * w / nx, r0 + (j + row * .5 + .15 * r.uniform(-1, 1)) * d / ny; q = r0 * r.uniform(.90, 1.04); a, b = r.uniform(0, TAU, 2); long = 1.22 if kind == "lemon" else .93; c = lin(dye) * r.uniform(.78, 1.15); g = lin("#c9b03a") if kind == "apple" else c * .7
                t.push((x, y, z + row * r0 * 1.45), a, 1, r.uniform(-.8, .8)); t.sheet(lambda u, v: (q * np.sin(v * np.pi) * np.cos(u * TAU), q * np.sin(v * np.pi) * np.sin(u * TAU), -q * long * np.cos(v * np.pi) * (1 + (.10 * np.exp(-((v - .5) * 9) ** 2) * 0) - (.16 * np.exp(-(np.sin(v * np.pi) * 4) ** 2) if kind in ("apple", "tomato", "orange") else 0))), 18, 12, lambda u, v: tuple(mix(c[n], g[n], np.clip(.5 + .8 * f(u * 5 % 5, v * 4), 0, 1) * .55) for n in range(3)), rough=.62 if kind in ("apple", "tomato") else .78, shut=True)
                if kind in ("apple", "onion"): t.bar([(0, 0, q * .72), (.003, 0, q * 1.10)], .0016, 5, "#3a2a18", PAINT)
                t.pop()


def price(t, k, w=.15):
    """A card with a price on it, standing on its lower edge."""
    h = w * .625; a, b = (k % 4) / 4, (k // 4) / 2; t.face((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, .02, h), (-w / 2, .02, h), "#ffffff", PRINT, .7, uv=T.of("prices", (a + .003, b + .01, a + .247, b + .49))); t.face((w / 2, .002, 0), (-w / 2, .002, 0), (-w / 2, .022, h), (w / 2, .022, h), "#e6e0cc", rough=.8)


def shelf(t, x0, x1, y, zs, fill, d=.34, wood="#8d8f90", seed=0):
    """Shelves against a wall behind them, filled by `fill(t, k, row)`, which gives how wide the thing was."""
    r = np.random.default_rng(seed); [T.slab(t, x, x + .02, y, y + d, 0, zs[-1] + .42, .003, wood, PAINT, .5, even=.15, seg=1) for x in np.linspace(x0, x1 - .02, max(2, round((x1 - x0) / 1.1) + 1))]
    for n, z in enumerate(zs):
        T.slab(t, x0, x1, y, y + d, z - .02, z, .003, wood, PAINT, .45, even=.08, seg=1); T.slab(t, x0, x1, y - .004, y, z - .032, z + .004, .001, "#e9e6dc", PAINT, .4, even=.3, seg=1); x = x0 + .07
        while x < x1 - .10: t.push((x, y + .02 + r.uniform(0, .02), z), r.uniform(-.06, .06)); w = fill(t, int(r.integers(0, 1 << 20)), n); t.pop(); x += w
def groceries(t, k, n):
    q = (k + n) % 5
    if q < 3: c = (k >> 3) % 16; m = 2 if k % 3 else 1; [put(t, carton, (0, y * .078, z * .172), 0, 1., c) for y in range(2) for z in range(m)]; return .116
    if q == 3: [put(t, tins, (0, .04 + y * .08, z * .109), .2, 1., k) for y in range(2) for z in range(2)]; return .080
    [put(t, bottle, (0, .05 + y * .09, 0), 0, 1., ("#7a3c14", "#b8b46a", "#1c3a6a", "#7a1c1c")[k % 4], .27, .036, ("#e9dcb0", "#ffffff", "#c9302a")[k % 3], ("#1c1c1c", "#c9a23a")[k % 2]) for y in range(2)]; return .082
def wines(t, k, n): [put(t, bottle, (0, .05 + y * .09, 0), 0, 1., ("#0c1f0e", "#1c0c10", "#3a3414", "#20160a", "#c9c4a4")[(k >> 2) % 5], .30, .037, ("#e6dcc0", "#cbb98a", "#f2efe6", "#8a1c1c")[k % 4], ("#7a1c18", "#1c1c1c", "#b08d35")[(k >> 4) % 3]) for y in range(2)]; return .088


def stool(t, dye="#7a5230"): t.lathe([(.43, 0), (.43, .15), (.445, .165), (.46, .165), (.465, .15), (.465, 0)], 32, dye, BOARDS, rough=.4); [t.bar([(np.cos(a) * .19, np.sin(a) * .19, 0), (np.cos(a) * .11, np.sin(a) * .11, .435)], .012, 10, "#26272a") for a in np.arange(4) * TAU / 4 + .4]; n = np.linspace(0, TAU, 40); t.tube(np.stack([.165 * np.cos(n), .165 * np.sin(n), .16 + 0 * n], 1), .007, 8, "#26272a", METAL)
def table(t, w=.70, d=.70, dye="#6d4526"): T.slab(t, -w / 2, w / 2, -d / 2, d / 2, .715, .745, .006, dye, BOARDS, .35, even=.04); t.lathe([(0, .24), (.012, .24), (.03, .05), (.05, .032), (.70, .032), (.715, .10)], 28, "#1d1e20", METAL, rough=.4)
def bowl(t): t.lathe([(0, 0), (0, .035), (.008, .038), (.02, .05), (.05, .085), (.07, .098), (.072, .097), (.068, .092), (.03, .055), (.018, 0)], 40, "#e6e2d6", rough=.15); t.lathe([(.058, .083), (.058, 0)], 30, "#8a4a1c", rough=.08); r = np.random.default_rng(1); [T.wire(t, [(r.uniform(-.06, .06), r.uniform(-.06, .06), .059), (r.uniform(-.06, .06), r.uniform(-.06, .06), .064), (r.uniform(-.06, .06), r.uniform(-.06, .06), .059)], .0022, ("#e8dcb8", "#4a8a2c", "#e8dcb8", "#b8301c")[k % 4], .5, 6, 10) for k in range(26)]
def pendant(t, dye="#b8301c", r=.16, much=3.2, hue=(1., .62, .30)): t.bar([(0, 0, .22), (0, 0, 1.4)], .004, 6, "#151515", PAINT); t.lathe([(0, r), (.05, r * .92), (.14, r * .5), (.20, .03), (.22, .02), (.225, 0)], 36, dye, rough=.4); t.lathe([(.20, .02), (.13, r * .47), (.05, r * .89), (.001, r * .97)], 36, "#efe6d0", rough=.6); t.ball((0, 0, .06), .035, "#ffffff", GLOW, 12, glow=tuple(v * 18 for v in hue)); t.lamp((0, 0, -.07), much * .55, hue, .14, True)   # (under the rim: inside the shade it threw a bright patch with hard edges on the wall behind, like the sun)
def lantern(t, dye="#b8231c"):
    """A silk lantern, lit from inside."""
    n = 12; t.sheet(lambda u, v: ((.05 + .13 * np.sin(np.pi * v) ** .6 * (1 - .035 * np.abs(np.cos(u * n * np.pi)))) * np.cos(u * TAU), (.05 + .13 * np.sin(np.pi * v) ** .6 * (1 - .035 * np.abs(np.cos(u * n * np.pi)))) * np.sin(u * TAU), .26 * v), 96, 20, dye, GLOW, glow=lambda u, v: tuple(c * (.5 + 1.5 * np.sin(np.pi * v)) * (.5 + .5 * np.abs(np.cos(u * n * np.pi)) ** .3 * 0 + .5 * (1 - np.abs(np.cos(u * n * np.pi)) ** 14)) for c in lin(dye) * 5), shut=True)
    for z in (0, .26): t.lathe([(z - .012, .052), (z + .012, .052)], 30, "#b08d35", METAL, rough=.3)
    t.bar([(0, 0, .27), (0, 0, .62)], .002, 5, "#1a1a1a", PAINT); [t.bar([(np.cos(a) * .02, np.sin(a) * .02, -.012), (np.cos(a) * .026, np.sin(a) * .026, -.15)], .002, 5, "#c9a23a", PAINT, .8) for a in np.arange(9) * TAU / 9]
def leaves(t, h=.5, seed=0, dye="#2f5a2a", pot="#d9d3c4"):
    r = np.random.default_rng(seed); t.lathe([(0, 0), (0, .07), (.13, .095), (.14, .10), (.15, .10), (.15, .088), (.12, .084), (.12, 0)], 36, pot, rough=.4)
    for k in range(22):
        a, l, up = r.uniform(0, TAU), r.uniform(.5, 1.) * h * .8, r.uniform(.4, 1.) * h; c, s = np.cos(a), np.sin(a); q = lin(dye) * r.uniform(.6, 1.3); b = lambda v: (.13 + up * np.sin(np.clip(v * 1.9, 0, 3)) * .8 + .12 * v); wd = .030 + .02 * r.uniform()
        t.sheet(lambda u, v: (c * l * v - s * wd * (2 * u - 1) * np.sin(np.pi * np.clip(v, .03, 1) ** .8), s * l * v + c * wd * (2 * u - 1) * np.sin(np.pi * np.clip(v, .03, 1) ** .8), b(v) - .012 * np.abs(2 * u - 1)), 4, 10, q, rough=.4)
def counter(t, w, h=.98, d=.55, dye="#5a3d27", top="#2b2c2e"): T.slab(t, 0, w, .03, d - .02, 0, h - .04, .004, dye, BOARDS, .5, even=.08); T.slab(t, -.02, w + .02, 0, d, h - .04, h, .006, top, PAINT, .25, even=.05)
def screen(t, w=.46): T.slab(t, -w / 2, w / 2, 0, .02, .12, .12 + w * .6, .005, "#15161a", rough=.3); t.face((-w / 2 + .012, -.0006, .133), (w / 2 - .012, -.0006, .133), (w / 2 - .012, -.0006, .108 + w * .6), (-w / 2 + .012, -.0006, .108 + w * .6), "#ffffff", SIGN, .1, glow=(1.1, 1.2, 1.4), uv=T.of("fares")); T.slab(t, -.03, .03, .02, .04, .01, .2, .004, "#15161a"); T.slab(t, -.11, .11, -.04, .10, 0, .012, .005, "#15161a")


# ---- what stands in each kind of shop: (its width, its depth to use) -> things in the window first
def ironmonger(t, w, lite):
    r = np.random.default_rng(5); T.slab(t, .15, w - 1.35, .10, .85, .42, .46, .004, "#7a5a38", BOARDS, .5, even=.05); Z = .46
    if not lite:
        [put(t, T.kettle, (x, .34, Z), a) for x, a in ((2.72, 2.5),)]; [put(t, T.driver, (.80 + k * .055, .22 + .02 * (k % 2), Z), 1.45 + r.uniform(-.1, .1), 1., ("#b32a1e", "#c08a1e", "#1f4a86", "#2f5a3a")[k % 4], .15 + .02 * (k % 4)) for k in range(7)]; [put(t, T.pliers, (1.34 + k * .12, .30, Z), 1.6 + r.uniform(-.2, .2), 1., ("#a8231c", "#1f4a86", "#c9a01c")[k % 3]) for k in range(4)]
        for k in range(4):   # (Hammers, heads towards the glass.)
            t.push((1.95 + k * .13, .16, Z), .1 * r.uniform(-1, 1)); t.tube([(0, .02, .02), (0, .14, .018), (0, .30, .018)], [.009, .011, .014], 14, "#a87a44", BOARDS, .5); t.tube([(-.055, 0, .022), (-.02, 0, .022), (.02, 0, .022), (.038, 0, .022), (.042, 0, .022), (.060, 0, .022)], [.004, .012, .012, .009, .0145, .0145], 16, "#54575a", METAL, .3); t.pop()
        for k in range(5): t.push((2.62 + k * .16, .70 - .02 * k, Z + .20)); t.lathe([(0, 0), (0, .058), (.004, .06), (.10, .072), (.115, .072), (.115, .068), (.02, .056), (.02, 0)], 30, "#9a9c9e", METAL, rough=.35); [t.bar([(x, y, .06), (x + .01, y, .135 + r.uniform(0, .015))], .0022, 6, ("#a9acae", "#b08d45")[k % 2], rough=.3) for x, y in r.uniform(-.045, .045, (34, 2))]; t.pop()
        put(t, T.tray, (2.95, .20, Z), .0, 1.3); put(t, T.meter, (2.46, .30, Z), .2)
        [put(t, T.spool, (.34 + k * .10, .24 + .05 * (k % 2), Z), k, 1.9) for k in range(3)]
        # (A step at the back of the window, and what stands on it and before it, each with its price.)
        T.slab(t, .15, w - 1.40, .56, .86, Z, Z + .20, .004, "#5a4636", BOARDS, .6, even=.05); q0 = Z + .20
        for k in range(6):   # (Enamel: pots with lids, mugs, a bread bin.)
            t.push((.34 + k * .36, .70, q0), .3 * k); c = ("#d9dcd6", "#2456a4", "#a5281c", "#d9dcd6", "#3f6a4a", "#d9b45a")[k]; h, q = (.13, .11, .17, .12, .20, .14)[k], (.085, .075, .07, .09, .095, .075)[k]; t.lathe([(0, 0), (0, q - .01), (.012, q), (h, q), (h + .003, q + .003), (h, q - .003), (.01, q - .008)], 44, c, rough=.14); t.lathe([(h + .002, q + .004), (h + .012, q - .01), (h + .024, .02), (h + .026, .010), (h + .036, .013), (h + .044, .010), (h + .046, 0)], 44, c, rough=.14); t.lathe([(h - .001, q + .0035), (h + .004, q + .0045)], 44, "#1c2a4a", rough=.2); [T.wire(t, [(s * q, -.03, h * .72), (s * (q + .028), -.02, h * .75), (s * (q + .028), .02, h * .75), (s * q, .03, h * .72)], .005, "#1c2a4a", .2, 8, 18) for s in (-1, 1)]; t.pop(); t.push((.34 + k * .36, .575, q0)); price(t, 4 + k % 4, .085); t.pop()
        for k in range(9):   # (Padlocks and tape measures in a row, torches, bulbs in their boxes.)
            t.push((.36 + k * .125, .44, Z), .2 * (k % 3 - 1)); kind_ = k % 3
            if kind_ == 0: T.slab(t, -.024, .024, -.009, .009, 0, .044, .004, "#b08d45", METAL, .3); T.wire(t, [(-.015, 0, .042), (-.015, 0, .066), (0, 0, .078), (.015, 0, .066), (.015, 0, .042)], .0038, "#c5c7c8", .2, 10, 24)
            elif kind_ == 1: t.push((0, 0, .032), 0); T.slab(t, -.034, .034, -.016, .016, -.032, .032, .012, "#d9b11c", PAINT, .35, seg=5); T.slab(t, -.022, .022, -.0175, -.014, -.020, .020, .008, "#1c1c1e", PAINT, .4); T.slab(t, .034, .046, -.006, .006, -.030, -.028, .0004, "#d9b11c", METAL, .3); t.pop()
            else: t.tube([(0, -.05, .017), (0, .03, .017), (0, .045, .021), (0, .075, .021)], [.014, .014, .021, .021], 22, "#1f4a86", PAINT, .3); t.push((0, 0, 0)); t.pop()
            t.pop()
        for k in range(5): t.push((1.55 + k * .20, .40, Z), .1 * (k % 3 - 1)); T.slab(t, -.045, .045, 0, .045, 0, .075 + .02 * (k % 2), .002, ("#e6e2d6", "#b8231d", "#264a86", "#e6e2d6", "#c9a01c")[k], rough=.6); T.slab(t, -.028, .028, -.0012, 0, .018, .060, .0004, "#1c1d22", rough=.5); t.pop()
        for k, x in enumerate((.80, 1.46, 2.10, 2.55)): t.push((x, .125, Z)); price(t, (5, 4, 7, 6)[k], .10); t.pop()
        # (Hanging from a rail behind the glass: enamel jugs, pans, a watering can, lanterns.)
        t.bar([(.15, .42, 2.36), (w - 1.35, .42, 2.36)], .010, 12, "#3a3b3d", rough=.4)
        for k in range(8):
            x = .36 + k * .29; q = k % 4; l = .10 + .06 * (k % 3); t.bar([(x, .42, 2.36), (x, .42, 2.36 - l)], .002, 6, "#9a9c9e"); t.push((x, .42, 2.36 - l), .5 * k)
            if q == 0: e = lambda v: np.interp(v, [0, .3, .75, 1], [.055, .062, .042, .050]); t.sheet(lambda u, v: (e(v) * np.cos(u * TAU), e(v) * np.sin(u * TAU), -.26 + .20 * v), 36, 16, "#d9dcd6" if k else "#2456a4", rough=.15); t.lathe([(-.262, 0), (-.262, .054), (-.258, .056)], 36, "#1f3a7a", rough=.2); T.wire(t, [(.045, 0, -.08), (.095, 0, -.09), (.098, 0, -.16), (.06, 0, -.20)], .006, "#1f3a7a", .2, 10, 20); T.wire(t, [(-.05, 0, -.06), (0, 0, .0), (.05, 0, -.06)], .003, "#8d8f92", .3, 6, 16)
            elif q == 1: t.lathe([(-.31, 0), (-.31, .10), (-.30, .11), (-.255, .115), (-.253, .112), (-.30, .10)], 44, "#3a3c3f", METAL, rough=.4); t.tube([(0, .105, -.27), (0, .10, -.16), (0, .0, 0)], .009, 10, "#1c1c1e", PAINT, .4)
            elif q == 2: t.lathe([(-.25, 0), (-.25, .05), (-.235, .052), (-.23, .038)], 28, "#a5281c", rough=.25); t.lathe([(-.23, .036), (-.18, .046), (-.12, .044), (-.09, .030)], 28, "#dfe8e6", GLASS, rough=.05); t.lathe([(-.09, .030), (-.085, .045), (-.06, .030), (-.05, .012), (-.045, 0)], 28, "#a5281c", rough=.25); [t.bar([(s * .058, 0, -.24), (s * .062, 0, -.10), (s * .02, 0, -.05)], .003, 6, "#a5281c", PAINT) for s in (-1, 1)]; T.wire(t, [(-.055, 0, -.08), (0, 0, 0), (.055, 0, -.08)], .002, "#8d8f92", .3, 6, 16)
            else: t.lathe([(-.28, 0), (-.28, .085), (-.27, .088), (-.12, .075), (-.115, .06), (-.115, 0)], 40, "#8fa39a", METAL, rough=.4); t.tube([(.08, 0, -.25), (.16, 0, -.19), (.23, 0, -.10)], [.018, .011, .009], 12, "#8fa39a", METAL, .4); T.wire(t, [(-.075, 0, -.24), (-.12, 0, -.15), (-.04, 0, -.02), (0, 0, 0), (.05, 0, -.10)], .006, "#8fa39a", .4, 8, 24)
            t.pop()
    # Behind: walls of drawers, brooms, tins of paint, a counter.
    for i in range(int((w - .4) / .22)):
        for j in range(9): x, z = .2 + i * .22, .30 + j * .19; T.slab(t, x, x + .205, DEEP - .42, DEEP - .40, z, z + .175, .003, ("#7a5230", "#6d4728", "#84592f")[(i * 3 + j) % 3], PAINT, .45, even=.11, seg=1); lite or t.ball((x + .10, DEEP - .43, z + .085), .012, "#b08d45", METAL, 8, .3)
    for k in range(4 if lite else 16): t.push((.22, 1.2 + k * .16, 0), -np.pi / 2 * 0); [t.lathe([(0, 0), (0, .083), (.004, .086), (.165, .086), (.17, .083), (.17, 0)], 24, ("#d9d3c4", "#a5281c", "#2456a4", "#3f6a4a", "#c9a01c")[(k * 3 + q) % 5], rough=.35, at=(0, 0, q * .175)) for q in range(3 + k % 3)]; t.pop()
    if not lite:   # (In the middle a double shelf of boxes and tins; ladders, buckets.)
        def boxes(t, k, n): h = .08 + .10 * ((k >> 5) % 4) / 3; c = ("#a5281c", "#2456a4", "#c9a01c", "#d9d3c4", "#2f5a3a", "#8a6a3a")[k % 6]; [T.slab(t, -.055, .055, q * .11, q * .11 + .10, 0, h, .002, c, rough=.55, seg=1) for q in (0, 1)]; T.slab(t, -.04, .04, -.0012, 0, h * .3, h * .75, .0004, "#efe9da", rough=.6, seg=1); return .125
        shelf(t, 1.0, w - 2.4, 2.0, (.28, .66, 1.04, 1.42), boxes, .30, "#7a5a38", 21)
        for k in range(3): t.push((.35 + k * .10, .98 + k * .02, 0), .1, 1, .14); [T.slab(t, x - .015, x + .015, 0, .05, 0, 1.9, .004, "#b9bbbd", METAL, .35) for x in (0, .36)]; [t.bar([(0, .025, z), (.36, .025, z)], .014, 10, "#b9bbbd", rough=.35) for z in np.arange(.25, 1.9, .27)]; t.pop()
        for k in range(5): t.push((w - 1.75, .32 + .004 * k, .50 + k * .045)); t.lathe([(0, .10), (.22, .145), (.225, .150), (.23, .145), (.22, .140), (.004, .096), (.004, 0)], 40, "#8f9a9c", METAL, rough=.4); t.pop()
    t.push((w - 2.0, 2.2, 0)); counter(t, 1.5); t.pop(); lite or [put(t, lambda t: (t.bar([(0, 0, .05), (.0, .05, 1.45)], .012, 10, "#b08a58", BOARDS), [t.bar([(x, y, .16), (x * 1.5, y * 1.5, 0)], .003, 5, "#b8a05a", PAINT, .9) for x, y in r.uniform(-.06, .06, (60, 2))]), (w - .35 - k * .16, 1.3 + .1 * k, 0)) for k in range(3)]
def art(t, w, lite):
    r = np.random.default_rng(9); T.slab(t, .15, w - 1.35, .10, .80, .42, .46, .004, "#d9d3c4", PAINT, .5, even=.05); Z = .46
    for k in range(3 if lite else 6):   # (Jars of brushes)
        t.push((.36 + k * .24, .30 + .1 * (k % 2), Z)); t.lathe([(0, 0), (0, .046), (.003, .048), (.12, .048), (.12, .045), (.006, .044)], 32, ("#d9d6cb", "#38556b", "#a5281c")[k % 3], rough=.2)
        for x, y in r.uniform(-.03, .03, (6 if lite else 15, 2)): l = r.uniform(.20, .32); a, b = x * 2.6, y * 2.6; t.bar([(x, y, .02), (a, b, l)], .0032, 7, ("#a5281c", "#1c1c1e", "#b08a58", "#2456a4")[int(r.integers(4))], PAINT, .3); t.tube([(a, b, l), (a * 1.06, b * 1.06, l + .022)], .0038, 8, "#b9bbbd", METAL, .25); t.tube([(a * 1.06, b * 1.06, l + .022), (a * 1.09, b * 1.09, l + .038), (a * 1.13, b * 1.13, l + .058)], [.0038, .0055, .0008], 8, ("#3a2416", "#b8945a", "#e6e0d0")[int(r.integers(3))], CLOTH, .8)
        t.pop()
    if not lite:
        for k in range(12): (l, b), (q, o) = T.of("tubes", (k / 12 + .003, 0, (k + 1) / 12 - .003, 1)); t.push((.34 + k * .075, .18, Z + .009), r.uniform(-.12, .12)); t.sheet(lambda u, v: ((.014 * np.cos(u * TAU)) * mix(1., .95, v), .11 * v, .0085 * np.sin(u * TAU) * mix(.15, 1., smooth(0, .75, v))), 24, 10, "#ffffff", PRINT, rough=.3, uv=lambda u, v: (mix(l, q, u % 1), mix(o, b, v))); t.tube([(0, .11, 0), (0, .114, 0), (0, .1141, 0), (0, .128, 0)], [.008, .008, .0065, .006], 12, "#1c1c1e", PAINT, .4); t.pop()
    for k, (x, y, z, c1, c2) in enumerate(((2.0, .62, .62, "#26394a", "#d98a3a"), (1.2, .70, .52, "#7a2a20", "#e6d3a0"))):   # (An easel with a painting nobody has finished.)
        t.push((x, y, Z), .15 - .3 * k); [t.bar([(s * .24, -.02, 0), (s * .05, .10, 1.45)], .012, 8, "#b08a58", BOARDS) for s in (-1, 1)]; t.bar([(0, .42, 0), (0, .10, 1.40)], .012, 8, "#b08a58", BOARDS); f, g = T.noise(60 + k), T.noise(70 + k); a, b = lin(c1), lin(c2); T.slab(t, -.34, .34, .012, .030, .42, .42 + z + .2, .002, "#e6e0d0", CLOTH, .9, skip="f"); q = lambda u, v: np.clip(.5 + .9 * f(u * 3, v * 5) + .35 * g(u * 9, v * 14) - 1.4 * (v - .5), 0, 1)
        t.sheet(lambda u, v: (-.34 + .68 * u, .011 - .002 * np.abs(g(u * 30, v * 50)), .42 + (z + .2) * v), 70, 70, lambda u, v: tuple(np.where(v < .16 + .06 * f(u * 4, 1.), lin("#e6e0d0")[n], mix(a[n], b[n], q(u, v))) for n in range(3)), rough=.4); T.slab(t, -.30, .30, -.03, .03, .39, .415, .003, "#b08a58", BOARDS, .6); t.pop()
    def sets(t, k, n):
        if n % 2: h = .16 + .1 * (k % 3) / 3; T.slab(t, -.05, .05, 0, .2, 0, h, .002, ("#1c1c1e", "#a5281c", "#d9d3c4", "#2456a4", "#c9a01c")[k % 5], rough=.5, seg=1); return .112
        [t.lathe([(0, 0), (0, .032), (.07, .032), (.085, .02), (.09, .02), (.105, .02), (.105, 0)], 20, lin(("#a01c1c", "#d9551c", "#e6b41c", "#4a8a2c", "#1c6a8a", "#1c3a8a", "#4a2a7a", "#e8e6e0")[(k + q) % 8]), rough=.2, at=(0, .04 + q * .075, 0)) for q in range(2)]; return .075
    shelf(t, .2, w - .2, DEEP - .45, (.35, .72, 1.09, 1.46, 1.83), sets, seed=3, wood="#d9d3c4"); t.push((w - 1.9, 2.4, 0)); counter(t, 1.4, dye="#d9d3c4"); t.pop()
    for k in range(3 if lite else 9): t.push((.16 + .012 * k, 1.3 + k * .30, 1.0 + .25 * (k % 3)), np.pi / 2); T.slab(t, 0, .26, 0, .02, 0, .34, .002, "#efe9da", CLOTH, .9); t.pop()
def grocer(t, w, lite):
    shelf(t, .2, w - 1.45, .30, (.30, .66, 1.02), groceries, .30, seed=2) if not lite else None; shelf(t, .2, w - .2, DEEP - .45, (.30, .70, 1.10, 1.50, 1.90), wines if not lite else (lambda t, k, n: (T.slab(t, -.034, .034, 0, .1, 0, (.27, .22, .17)[(k >> 3) % 3], .004, ("#2a3a26", "#6a2420", "#b8a684", "#34507a", "#b08a3a", "#8a8478")[(k >> 2) % 6], rough=.5, seg=1), .078)[1]), seed=4, wood="#c9c6bc")
    for s, x in ((1, .14), (-1, w - .14)): t.push((x, 1.4 if s > 0 else DEEP - .6, 0), -np.pi / 2 * -s); lite or shelf(t, 0, 2.9, .0, (.30, .70, 1.10, 1.50, 1.90), groceries, .30, seed=6 + s, wood="#c9c6bc"); t.pop()
    t.push((w - 1.75, 1.75, 0), .0); counter(t, 1.3, dye="#8a2a22"); [put(t, carton, (.12 + k * .13, .12, .98), 0, .7, (k * 5) % 16) for k in range(6)]; T.slab(t, .9, 1.2, .2, .5, .98, 1.12, .01, "#26282c"); t.pop()
def restaurant(t, w, lite):
    n = max(2, int((w - 1.6) / 1.15)); [put(t, table, (.75 + k * 1.15, y, 0), 0) for k in range(n) for y in (.72, 2.5)]
    for k in range(n):
        for y in (.72, 2.5): x = .75 + k * 1.15; [put(t, T.chair, (x + s * .50, y, 0), s * np.pi / 2) for s in (-1, 1)]; (t.push((x, y, .745)), (bowl(t) if not lite else None), [put(t, bottle, (-.22 + q * .08, .26, 0), 0, .6, ("#4a1c0c", "#a52a1c", "#c9b48a")[q]) for q in range(3)], t.lathe([(0, 0), (0, .035), (.11, .038), (.11, .034), (.01, .03)], 24, "#b9bbbd", METAL, (.24, .22, 0), .3), [t.bar([(.24 + q * .008 - .016, .22, .02), (.24 + q * .012 - .024, .225, .21)], .002, 5, "#b8301c", PAINT) for q in range(5)], t.pop())
    [put(t, lantern, (.75 + k * 1.15, .55, 1.95 + .08 * (k % 2)), .3 * k) for k in range(n)]; [put(t, pendant, (.9 + k * 1.3, 2.4, 1.75), 0, 1., "#1c4a3c", .18, 3.4) for k in range(n)]; t.push((w - 2.2, DEEP - 1.3, 0)); counter(t, 2.0, 1.05, dye="#12463c", top="#6d4526"); t.pop(); shelf(t, w - 2.2, w - .2, DEEP - .40, (1.15, 1.55, 1.95), wines, .28, "#5a3d27", 8); lite or put(t, leaves, (w - 1.45, .38, .0), 0, 1.35, .6, 3); T.slab(t, .2, w - 2.6, DEEP - .06, DEEP - .04, 1.2, 2.2, .01, "#c9a23a", PAINT, .4, even=.1)
def cafe(t, w, lite):
    T.slab(t, .15, w - 1.35, .14, .52, 1.02, 1.055, .006, "#9a7048", BOARDS, .35, even=.03); [T.slab(t, x - .02, x + .02, .30, .34, 0, 1.02, .004, "#26272a", METAL) for x in (.3, w - 1.6)]; [put(t, stool, (.5 + k * .62, .82, 0), k, 1.5) for k in range(max(2, int((w - 1.7) / .62)))]
    if not lite: [put(t, T.mug, (.42 + k * .52, .30 + .06 * (k % 2), 1.055), 1. + k, 1., ("#d9d6cb", "#38556b", "#c9a46a")[k % 3], .75, .07, .04) for k in range(4)]; put(t, leaves, (w - 1.62, .33, 1.055), 0, .8, .4, 5); t.push((.80, .32, 1.055), .4); T.slab(t, -.10, .10, -.14, .14, 0, .006, .002, "#e6e0d0", rough=.8); t.pop()
    [put(t, pendant, (.6 + k * .9, 1.0, 1.95), 0, 1., "#26272a", .13, 2.6) for k in range(max(2, int((w - 1.2) / .9)))]; t.push((w - 2.6, 2.6, 0)); counter(t, 2.3, 1.0, .65, "#7a8a86", "#d9d3c4"); T.slab(t, .25, 1.05, .10, .56, 1.0, 1.42, .03, "#b9bbbd", METAL, .2, even=.05); [t.lathe([(0, .03), (.06, .035), (.065, 0)], 20, "#1c1c1e", at=(.45 + q * .35, .02, 1.12)) for q in (0, 1)]; [put(t, T.mug, (.35 + q % 6 * .1, .2 + q // 6 * .1, 1.42), q, .8, "#e6e2d6", 0) for q in range(18)]
    if not lite: T.slab(t, 1.35, 2.1, .06, .5, 1.0, 1.32, .004, "#dfe8e6", GLASS, .04); [(t.push((1.5 + q * .2, .28, 1.02), q), t.lathe([(0, .085), (.055, .08), (.065, .06), (.066, 0)], 28, ("#5a3216", "#c98a3a", "#7a3a2a")[q], rough=.7), t.pop()) for q in range(3)]
    t.pop(); t.push((w - 2.5, DEEP - .10, 1.35)); T.slab(t, 0, 2.2, 0, .04, 0, 1.1, .005, "#1c1d1f", rough=.8, even=.1); t.face((.2, -.001, .1), (.8, -.001, .1), (.8, -.001, 1.0), (.2, -.001, 1.0), "#ffffff", PRINT, .8, uv=T.of("board")); t.pop()
def travel(t, w, lite):
    for k in range(3): t.push((.55 + k * .75, .28, 1.05 + .1 * (k % 2))); t.face((-.30, 0, 0), (.30, 0, 0), (.30, 0, .40), (-.30, 0, .40), "#ffffff", PRINT, .5, uv=T.of("fares")); t.face((.30, .003, 0), (-.30, .003, 0), (-.30, .003, .40), (.30, .003, .40), "#dcd8cc", rough=.7); [t.bar([(s * .28, 0, .40), (s * .28, 0, 1.4)], .0015, 5, "#9a9c9e") for s in (-1, 1)]; t.pop()
    t.push((1.1, .45, .42)); t.lathe([(0, .10), (.01, .105), (.03, .03), (.05, .012), (.09, .012)], 30, "#7a5230", rough=.35); f = T.noise(8); q = .17; t.push((0, 0, .27), 0, 1, .4); t.sheet(lambda u, v: (q * np.sin(np.pi * v) * np.cos(u * TAU), q * np.sin(np.pi * v) * np.sin(u * TAU), -q * np.cos(np.pi * v)), 80, 50, lambda u, v: tuple(np.where(f(u * 8 % 8, v * 5) + .5 * f(u * 16 % 8, v * 11) > .18, a, b) for a, b in zip(lin("#a8a05a"), lin("#2a5f8a"))), rough=.25, shut=True); t.pop(); n = np.linspace(-1.2, 1.9, 40); t.tube(np.stack([.19 * np.cos(n), 0 * n, .27 + .19 * np.sin(n)], 1), .005, 8, "#b08d45", METAL, .3); t.pop()
    lite or [put(t, leaves, (w - 1.55, .40, .42), 1, 1., .45, 11)]
    T.slab(t, .15, w - 1.35, .12, .75, .38, .42, .004, "#e6e2d6", PAINT, .4, even=.06)
    for k in range(2): t.push((.9 + k * 2.0, 2.2, 0)); T.slab(t, -.7, .7, 0, .7, .70, .74, .006, "#c9a46a", BOARDS, .35, even=.06); T.slab(t, -.68, .68, .05, .08, .1, .70, .003, "#2a5f8a", PAINT, .5, even=.1); put(t, screen, (.15, .3, .74), 2.7); put(t, T.chair, (0, -.5, 0), 0) if not lite else None; t.pop()
def barber(t, w, lite):
    for k in range(max(2, int((w - .8) / 1.25))):
        x = .85 + k * 1.25; t.push((x, 2.3, 0), np.pi * .92 + .1 * k); red = ("#8a1f1c", "#1f3a5a")[k % 2]; t.lathe([(0, .30), (.02, .31), (.04, .28), (.06, .05), (.40, .05), (.42, .16)], 40, "#b9bbbd", METAL, rough=.15); T.slab(t, -.27, .27, -.27, .27, .42, .56, .05, red, CLOTH, .4, even=.05, seg=5); T.slab(t, -.26, .26, .20, .33, .56, 1.12, .05, red, CLOTH, .4, even=.05, seg=5); T.slab(t, -.12, .12, .24, .32, 1.16, 1.32, .035, red, CLOTH, .4, even=.05, seg=5); [T.slab(t, s * .31 - .035, s * .31 + .035, -.22, .20, .68, .73, .02, red, CLOTH, .4) for s in (-1, 1)]; [t.bar([(s * .31, 0, .50), (s * .31, 0, .69)], .016, 10, "#b9bbbd", rough=.15) for s in (-1, 1)]; T.slab(t, -.18, .18, -.62, -.50, .16, .19, .01, "#b9bbbd", METAL, .2); [t.bar([(s * .14, -.26, .40), (s * .14, -.55, .17)], .010, 8, "#b9bbbd", rough=.2) for s in (-1, 1)]; t.pop()
        t.push((x, DEEP - .06, 0)); T.slab(t, -.45, .45, 0, .03, 1.05, 2.05, .01, "#3a2416", BOARDS, .4); t.face((-.41, -.002, 1.09), (.41, -.002, 1.09), (.41, -.002, 2.01), (-.41, -.002, 2.01), "#c9ccd0", METAL, .04); T.slab(t, -.5, .5, -.32, 0, .86, .90, .006, "#d9d6cb", PAINT, .2, even=.06); [put(t, bottle, (-.4 + q * .09, -.18 + .04 * (q % 2), .90), 0, .62, ("#1c6a8a", "#c9b48a", "#2f8a5a", "#8a1f1c", "#e6e2d6")[q % 5], .3, .035, "#f2efe6", "#1c1c1e") for q in range(8)]; [t.ball((s * .38, -.02, 2.14), .05, "#ffffff", GLOW, 12, glow=(9, 7, 4.6)) for s in (-1, 0, 1)]; t.pop()
    t.push((.55, .30, 1.0)); t.face((-.25, 0, 0), (.25, 0, 0), (.25, 0, .5), (-.25, 0, .5), "#ffffff", PRINT, .5, uv=T.of("cut")); t.face((.25, .003, 0), (-.25, .003, 0), (-.25, .003, .5), (.25, .003, .5), "#dcd8cc"); t.pop(); [put(t, T.chair, (.45 + k * .5, 1.15, 0), np.pi) for k in range(3)] if not lite else None
def minicab(t, w, lite):
    T.slab(t, .12, w - .12, 1.6, 1.68, 0, 1.05, .004, "#d9d3c4", BOARDS, .5, even=.08); T.slab(t, .12, w - .12, 1.45, 1.80, 1.05, 1.09, .006, "#6d4526", PAINT, .4, even=.05); t.face((.12, 1.64, 1.09), (w - .12, 1.64, 1.09), (w - .12, 1.64, 2.3), (.12, 1.64, 2.3), "#dfe8e6", GLASS, .04); [put(t, screen, (.8 + k * .7, 2.3, .95), .2) for k in range(2)]; T.slab(t, .3, w - .3, 2.1, 2.7, .88, .94, .005, "#6d4526"); [put(t, T.chair, (.4 + k * .5, .75, 0), 0) for k in range(int((w - 1.5) / .5))]; t.push((w / 2, 1.58, 1.3)); t.face((-.32, 0, 0), (.32, 0, 0), (.32, 0, .42), (-.32, 0, .42), "#ffffff", PRINT, .5, uv=T.of("cab")); t.pop()


KINDS = dict(ironmonger=ironmonger, art=art, grocer=grocer, restaurant=restaurant, cafe=cafe, travel=travel, barber=barber, minicab=minicab)
LIGHT = dict(ironmonger=((1., .74, .44), 7.), art=((1., .86, .66), 8.), grocer=((.92, .97, 1.), 9.), restaurant=((1., .60, .30), 3.), cafe=((1., .64, .34), 2.5), travel=((.90, .96, 1.), 8.), barber=((1., .88, .70), 7.), minicab=((.94, 1., .92), 7.))


def shop(t, w, sign, kind, paint="#16352a", wall=(STOCK, "#a08a68"), floors=2, door=1, awning=None, lite=False, seed=0, shut=False, extra=(), windows=None, home=None, painted=None, shine=1., back=1., bright=.75):
    """windows: where the windows over the shop have their middles; home: which of them (nth) is only a hole, for a flat that is really there. painted: its name is paint, not a lit box; shine: how bright its lamps are, back: those further in; bright: how bright its lit box."""
    r = np.random.default_rng(seed); e = 2.4 if lite else 1.; TOP = 2.62; dx = w - 1.28 if door else .28; gx0, gx1 = (.24, w - 1.34) if door else (1.34, w - .24); m, dye = wall; H = 3.62 + 3.05 * floors + .55
    # The house over it: brick, windows with their lintels and sills, a parapet; a pipe.
    n = max(2, int(w / 1.9)); mids = [w * (k + .5) / n for k in range(n)] if windows is None else windows; painted = kind in ("ironmonger", "art", "barber", "cafe") if painted is None else painted; holes = [home if home and (f, k) == (0, home[4]) else (q - .50, q + .50, 3.62 + .75 + f * 3.05, 3.62 + .75 + 1.65 - .12 * f + f * 3.05) for f in range(floors) for k, q in enumerate(mids)]; holes = [h[:4] for h in holes]; own = home[4] if home else -1; t.wall(0, w, 3.50, H, .06, holes, dye, m, .85, even=.35 * e)
    for k, h in enumerate(holes):
        a, b, c, d = h; k == own or t.reveal(h, .06, .14, "#c9c3b4", RENDER); T.slab(t, a - .08, b + .08, -.02, .10, c - .09, c, .012, "#cfc8b8", RENDER, .7, seg=2); T.slab(t, a - .10, b + .10, .035, .10, d, d + .20, .008, "#cfc8b8" if m == STOCK else "#8a4a34", RENDER, .7, seg=1); lit = r.uniform() < .40; y = .16; q = (c + d) / 2
        if k == own: continue
        for z0, z1, y1 in ((c, q + .02, y), (q - .02, d, y + .03)): [T.slab(t, *s, .004, "#dcd6c8", PAINT, .4, seg=1) for s in ((a, a + .05, y1, y1 + .035, z0, z1), (b - .05, b, y1, y1 + .035, z0, z1), (a, b, y1, y1 + .035, z0, z0 + .05), (a, b, y1, y1 + .035, z1 - .045, z1), ((a + b) / 2 - .012, (a + b) / 2 + .012, y1, y1 + .035, z0, z1))]
        t.face((a + .04, y + .03, c + .04), (b - .04, y + .03, c + .04), (b - .04, y + .03, d - .04), (a + .04, y + .03, d - .04), "#e8efee", GLASS, .04); hue = np.array([(1., .60, .28), (1., .74, .46), (.80, .88, 1.)][int(r.integers(3))]) * r.uniform(.25, 1.) ** 1.6
        # (A curtain, a lit wall behind it, or dark.)
        for s in (0, 1): x0, x1 = (a, a + .26) if s == 0 else (b - .26, b); c0 = lin(("#8a4a3a", "#c9b48a", "#4a5a6a", "#9a9484")[int(r.integers(4))]); t.sheet(lambda u, v: (mix(x0, x1, u), y + .16 + .03 * np.sin(u * 24), mix(c, d, v)), 24, 2, c0, GLOW if lit else CLOTH, glow=(tuple(hue * c0 * 1.0) if lit else None), rough=.9)
        t.face((a - .2, y + 1.2, c - .3), (b + .2, y + 1.2, c - .3), (b + .2, y + 1.2, d + .1), (a - .2, y + 1.2, d + .1), "#8a8272", GLOW if lit else PAINT, .9, glow=tuple(hue * .30) if lit else None)
    T.slab(t, -.02, w + .02, -.10, .10, H - .55, H - .40, .02, "#bdb6a4", RENDER, .7, even=.5, seg=2); T.slab(t, 0, w, .0, .30, H, H + .08, .015, "#bdb6a4", RENDER, .7, even=.5, seg=2); t.face((0, .3, H), (w, .3, H), (w, 8, H), (0, 8, H), "#26272a"); t.bar([(w - .10, -.0, .1), (w - .10, 0, H - .5)], .042, 12, "#1c1d1f", PAINT, .4); [t.lathe([(z, .052), (z + .06, .052)], 12, "#1c1d1f", at=(w - .10, 0, 0)) for z in (1.8, 3.9, 6.4)]
    # The front: pilasters, sill board, name board with its cornice, a small lamp over it.
    for x in (0, w - .20): T.slab(t, x, x + .20, -.09, .10, 0, 3.42, .008, paint, PAINT, .32, even=.2, seg=2); T.slab(t, x - .012, x + .212, -.11, .10, 0, .26, .008, paint, PAINT, .32, seg=2); T.slab(t, x + .035, x + .165, -.098, -.085, .36, 2.5, .005, paint, PAINT, .3, seg=2, even=.2); T.slab(t, x - .015, x + .215, -.20, .05, 2.66, 3.44, .03, paint, PAINT, .32, seg=3)
    T.slab(t, .20, w - .20, -.02, .20, 2.60, 3.44, .004, paint, PAINT, .35, even=.2 * e); t.push((0, 0, 0)); a = .10; t.face((.24, -.035, 2.70), (w - .24, -.035, 2.70), (w - .24, -.10, 3.32), (.24, -.10, 3.32), "#ffffff", PRINT if painted else SIGN, .3, glow=None if painted else (bright, bright * .96, bright * .88), uv=T.of(sign), even=.12); t.pop(); T.slab(t, -.04, w + .04, -.28, .12, 3.44, 3.52, .02, paint, PAINT, .32, even=.3, seg=3); T.slab(t, -.06, w + .06, -.34, .12, 3.52, 3.57, .012, "#5a5c5e", METAL, .5, even=.4, seg=2)
    if painted and not shut:   # (Brass lamps on necks throw light on the name.)
        for x in np.linspace(w * .2, w * .8, 3): T.wire(t, [(x, -.28, 3.50), (x, -.42, 3.58), (x, -.52, 3.50), (x, -.50, 3.40)], .010, "#b08d45", .3, 8, 16); t.lathe([(3.30, .075), (3.33, .070), (3.39, .025), (3.41, .015)], 20, "#b08d45", METAL, (x, -.50, 0), .3); t.ball((x, -.50, 3.325), .022, "#ffffff", GLOW, 8, glow=(30, 20, 10)); t.lamp((x, -.44, 3.29), .28, (1., .70, .40), .03, True)
    if kind != "none":
        T.slab(t, gx0 - .04, gx1 + .04, 0, .12, 0, .46, .006, paint, PAINT, .35, even=.15 * e); [T.slab(t, x + .05, x + q - .05, -.012, .02, .08, .38, .005, paint, PAINT, .3, seg=2) for x, q in ((gx0 + k * (gx1 - gx0) / 3, (gx1 - gx0) / 3) for k in range(3))]; T.slab(t, gx0 - .04, gx1 + .04, -.05, .12, .46, .50, .008, paint, PAINT, .3, even=.2, seg=2); k0 = max(2, round((gx1 - gx0) / 1.35))
        for k in range(k0 + 1): x = mix(gx0, gx1, k / k0); T.slab(t, x - .028, x + .028, .0, .075, .50, TOP, .012, paint, PAINT, .32, even=.3, seg=2)
        T.slab(t, gx0, gx1, .01, .07, 2.14, 2.19, .010, paint, PAINT, .32, even=.4, seg=2); t.face((gx0, .04, .50), (gx1, .04, .50), (gx1, .04, TOP), (gx0, .04, TOP), "#e8efee", GLASS, .04)
        # (The door stands back a little.)
        by = .75; sx = gx1 if door else gx0; t.face((sx, .04, .50), (sx, by, .50), (sx, by, TOP), (sx, .04, TOP), "#e8efee", GLASS, .04) if door else t.face((sx, by, .50), (sx, .04, .50), (sx, .04, TOP), (sx, by, TOP), "#e8efee", GLASS, .04); T.slab(t, sx - .03, sx + .03, .0, by, 0, .50, .006, paint, PAINT, .35, even=.2); T.slab(t, sx - .03, sx + .03, by - .05, by, .5, TOP, .008, paint, PAINT, .35)
        t.face((min(dx, dx) - .06, .0, .015), (dx + 1.08, .0, .015), (dx + 1.08, by, .015), (dx - .06, by, .015), "#8a8272", TILE, .4, even=.15); [T.slab(t, *q, .006, paint, PAINT, .32, seg=2) for q in ((dx, dx + .10, by, by + .045, .02, 2.10), (dx + .92, dx + 1.02, by, by + .045, .02, 2.10), (dx, dx + 1.02, by, by + .045, .02, .30), (dx, dx + 1.02, by, by + .045, 2.0, 2.10), (dx, dx + 1.02, by, by + .045, TOP - .06, TOP))]; t.face((dx + .08, by + .02, .28), (dx + .94, by + .02, .28), (dx + .94, by + .02, 2.02), (dx + .08, by + .02, 2.02), "#e8efee", GLASS, .04); t.face((dx + .02, by + .02, 2.10), (dx + 1.0, by + .02, 2.10), (dx + 1.0, by + .02, TOP - .05), (dx + .02, by + .02, TOP - .05), "#e8efee", GLASS, .04)
        h = dx + (.05 if door else .97); t.bar([(h, by - .05, .85), (h, by - .05, 1.30)], .012, 12, "#b08d45", rough=.2); [t.bar([(h, by - .05, z), (h, by, z)], .008, 8, "#b08d45", rough=.2) for z in (.90, 1.25)]; T.slab(t, dx + .36, dx + .66, by - .006, by + .002, .14, .20, .003, "#b08d45", METAL, .25)
        for k, q in enumerate(extra): x = (gx0 + .30 + k * .62) if k < 2 else dx + .5; y = .034 if k < 2 else by + .012; s = .19; z = 1.72 if k < 2 else 1.5; g = SIGN if q == "open" else PRINT; t.face((x - s, y, z), (x + s, y, z), (x + s, y, z + s * 1.3 * (.65 if q == "open" else 1)), (x - s, y, z + s * 1.3 * (.65 if q == "open" else 1)), "#ffffff", g, .5, glow=(3., 3., 3.) if q == "open" else None, uv=T.of(q))
        # Its room.
        fl = dict(restaurant=(BOARDS, "#6d4a30"), cafe=(BOARDS, "#8a6a48"), ironmonger=(BOARDS, "#6d5236"), art=(BOARDS, "#a08058")).get(kind, (TILE, "#b9b2a2")); wl = dict(restaurant="#80603f", cafe="#a08f74", ironmonger="#b9a880", art="#e2dccc", barber="#d9d3c0", travel="#cfd6da").get(kind, "#d0ccbe")
        t.face((.1, .05, .012), (w - .1, .05, .012), (w - .1, DEEP, .012), (.1, DEEP, .012), fl[1], fl[0], .45, even=.10 * e); t.face((.1, DEEP, 2.95), (w - .1, DEEP, 2.95), (w - .1, .05, 2.95), (.1, .05, 2.95), "#dcd7c8", PLASTER, .9, even=.16 * e); t.face((.1, DEEP, 0), (w - .1, DEEP, 0), (w - .1, DEEP, 2.95), (.1, DEEP, 2.95), wl, PLASTER, .8, even=.12 * e); t.face((.1, .1, 0), (.1, DEEP, 0), (.1, DEEP, 2.95), (.1, .1, 2.95), wl, PLASTER, .8, even=.12 * e); t.face((w - .1, DEEP, 0), (w - .1, .1, 0), (w - .1, .1, 2.95), (w - .1, DEEP, 2.95), wl, PLASTER, .8, even=.12 * e)
        hue, much = LIGHT[kind]; warm = kind in ("restaurant", "cafe")
        if warm:   # (Dark boards up to where chairs would rub, a rail, pictures in frames: a bare wall was one flat patch of orange from the street.)
            q = np.random.default_rng(700 + seed); wood = ("#3a2415", "#2c2a28")[kind == "cafe"]; [T.slab(t, .11 + k * .125, .11 + k * .125 + .121, DEEP - .022, DEEP, .02, 1.12, .004, wood, BOARDS, .4, even=.3, seg=1) for k in range(int((w - .22) / .125))]; T.slab(t, .1, w - .1, DEEP - .045, DEEP, 1.12, 1.16, .008, wood, BOARDS, .35, even=.3, seg=2)
            for s in (0, 1): a_, b_ = (.1, .122) if s == 0 else (w - .122, w - .1); [T.slab(t, a_, b_, 1.0 + k * .125, 1.121 + k * .125, .02, 1.12, .004, wood, BOARDS, .4, even=.3, seg=1) for k in range(int((DEEP - 1.05) / .125))]
            for k in range(7):
                s = k % 3; wide, high = q.uniform(.26, .52), q.uniform(.26, .46); c0 = ("#6d7f74", "#8a5a34", "#4f6072", "#a08a5c", "#7a3428")[int(q.integers(5))]; z = q.uniform(1.42, 1.62); y = 1.3 + (k // 3) * .95 + q.uniform(0, .2)
                if s == 2: x = q.uniform(.5, w - 1.1); f = lambda e, d: (x - e, x + wide + e, DEEP - d, DEEP, z - e, z + high + e)
                else: x = .122 if s == 0 else w - .122; f = lambda e, d: (*sorted((x, x + (d if s == 0 else -d))), y - e, y + wide + e, z - e, z + high + e)
                T.slab(t, *f(.03, .016), .004, "#17120e", PAINT, .3, seg=1); T.slab(t, *f(0, .019), .002, "#b8ae98", PAINT, .5, seg=1); T.slab(t, *f(-.05, .021), .002, c0, PAINT, .5, seg=1)
        for k in range(2):
            for q in range(max(1, int(w / 2.6))): x, y = w * (q + .5) / max(1, int(w / 2.6)), 1.25 + k * 2.3; (t.lathe([(2.90, .09), (2.95, .10)], 24, "#dcd7c8", at=(x, y, 0)), t.lathe([(2.905, 0), (2.905, .075)], 20, "#ffffff", GLOW, (x, y, 0), glow=tuple(v * 7 * shine * (1 if k == 0 else back) for v in hue))) if warm else (T.slab(t, x - .62, x + .62, y - .10, y + .10, 2.88, 2.95, .01, "#e6e2d6", rough=.4), t.face((x - .58, y + .07, 2.878), (x + .58, y + .07, 2.878), (x + .58, y - .07, 2.878), (x - .58, y - .07, 2.878), "#ffffff", GLOW, glow=tuple(v * 9 * shine * (1 if k == 0 else back) for v in hue))); t.lamp((x, y, 2.55 if warm else 2.80), much * (.42 if warm else .40) * shine * (1 if k == 0 else back), hue, .5 if warm else .22, True)
        wet, t.wet = t.wet, 0.; deep = len(t.frames); KINDS[kind](t, w, lite); t.wet = wet; assert len(t.frames) == deep, kind
    if awning:   # (Canvas, striped, wet, its front edge cut in waves.)
        z0, z1, out_ = 3.40, 2.62, 1.35; c = [lin(v) for v in awning]; st = lambda u, v: tuple(np.where((u * w / .22) % 2 < 1, c[0][n], c[1][n]) for n in range(3)); k = int(w / .055); sag = lambda u: .018 * np.sin(u * TAU * 3) ** 2
        for f, q in ((True, 0), (False, .004)): T.cloth(t, lambda u, v: (w * u, -.28 - out_ * v, mix(z0, z1, v) - sag(u) * np.sin(np.pi * v) - q), k, 10, st, (w, 1.6), flip=f); T.cloth(t, lambda u, v: (w * u, -.28 - out_ - .004 - q + .01 * np.sin(u * 40) * v, z1 - (.13 + .035 * np.abs(np.sin(u * w / .22 * np.pi))) * v), k, 4, st, (w, .16), flip=not f)
        t.bar([(0, -.28 - out_, z1 + .005), (w, -.28 - out_, z1 + .005)], .016, 10, "#9a9c9e"); [t.bar([(x, -.28 - out_, z1), (x, -.10, 2.35)], .011, 8, "#9a9c9e") for x in (.06, w - .06)]
    return H
