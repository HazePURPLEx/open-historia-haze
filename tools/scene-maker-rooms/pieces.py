"""Every piece of furniture that is made here, and what is fixed to the walls. +Z is a piece's front; y is up; metres."""
import numpy as np
from kit import Mesh, box, turned, tube, cushion, panel, curve, rot
OAK, DARK, GREEN, RUST, CREAM, BLACK, TEAL, NAVY, WHITE, BRASS, STEEL = "#b88c62", "#4b372a", "#56665a", "#8e4b37", "#c8bca2", "#21201f", "#5d7375", "#314b5c", "#dcd4c5", "#a98a52", "#9a9a98"
def of(*parts):
    m = Mesh()
    for p in parts: m.join(p)
    return m
at = lambda m, p, yaw=0, tip=(0, 0, 0), size=1: Mesh().join(m, p, yaw, tip, size)
leg = lambda x0, z0, x1, z1, h, r0=.012, r1=.02, colour=DARK, y0=0: tube([[x0, y0, z0], [x1, y0 + h, z1]], [r0, r1], "wood", colour, 12)

# --- Sitting -------------------------------------------------------------------------------------------------------------------------------
def seating(wide, seats, loose):
    """A sofa or an armchair: `wide` between its arms."""
    m, w = Mesh(), wide / 2; full = wide + .34
    m.join(box([0, .225, -.01], [wide + .04, .15, .86], "cloth", GREEN, .03, 4)); m.join(box([0, .50, -.375], [wide + .06, .62, .17], "cloth", GREEN, .06, 5, lambda p: p + np.stack([0 * p[:, 0], 0 * p[:, 0], -.10 * (p[:, 1] + .31)], 1)))
    for s in (-1, 1): m.join(box([s * (w + .085), .375, -.01], [.17, .45, .87], "cloth", GREEN, .055, 5)); m.join(tube(np.array([[s * (w + .085) + dx, .375 + dy, .4095] for dx, dy in ring(.0695, .2095, .040)]), .0045, "cloth", "#4b594f", 6, closed=True))
    each = wide / seats
    for i in range(seats): x = -w + each * (i + .5); m.join(cushion([each - .006, .15, .70], "cloth", GREEN, .42, "#4b594f", 22, .02, 0, .05), [x, .362, .085]); m.join(cushion([each - .012, .17, .46], "cloth", GREEN, .55, "#4b594f", 22, .05, 0, .06, True), [x, .655, -.215], 0, (76, 0, 0))
    for sx in (-1, 1):
        for z, z1 in ((.36, .31), (-.38, -.34)): m.join(leg(sx * (full / 2 - .055), z, sx * (full / 2 - .10), z1, .155))
    for (x, y, z, yaw, tilt, colour) in loose: m.join(cushion([.42, .16, .42], "cloth", colour, .92, None, 20, .20, 0, .03), [x, y, z], yaw, (tilt, 0, 0))
    return m
def ring(w, h, r, n=6):
    out = []
    for cx, cy, a0 in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)):
        for a in np.radians(np.linspace(a0, a0 + 90, n)): out.append((cx + r * np.cos(a), cy + r * np.sin(a)))
    return out
def throw(x):
    """A knitted throw over the sofa's arm: down the outside, over the top, down the inside."""
    path = curve([[x + .105, .21, 0], [x + .102, .40, 0], [x + .098, .555, 0], [x + .06, .612, 0], [x, .618, 0], [x - .06, .612, 0], [x - .097, .56, 0], [x - .105, .47, 0], [x - .16, .446, 0]], 5); n = len(path); zs = np.linspace(-.22, .24, 26); wave = lambda i, z: .006 * np.sin(z * 34 + i * .10) * (1 if i < n * .3 or i > n * .7 else .4)
    T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); O = np.stack([T[:, 1], -T[:, 0], 0 * T[:, 0]], 1); O *= np.sign((O @ np.array([0, 1, 0]))[n // 2]); m = Mesh(); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    lay = lambda off: np.array([[*(path[i] + O[i] * (off + wave(i, z)))[:2], z + .012 * np.sin(i * .5) * np.sign(z) * (abs(z) > .2)] for i in range(n) for z in zs]); k = len(zs); i = (np.arange(n - 1)[:, None] * k + np.arange(k - 1)).ravel(); f = np.stack([i, i + 1, i + k + 1, i + k], 1); uv = np.array([[l, z] for l in L for z in zs]); a, b = lay(.009), lay(.0005)
    m.add(a, f[:, ::-1], "knit", "#d2c3a7", uv, 80); m.add(b, f, "knit", "#d2c3a7", uv, 80)
    for idx in (np.arange(n) * k, np.arange(n) * k + k - 1, np.arange(k), (n - 1) * k + np.arange(k)): m.join(tube((a[idx] + b[idx]) / 2, .0055, "knit", "#c9b998", 6))
    return m
def sofa(): return of(seating(2.10, 2, [(-.80, .60, .02, 24, 68, "#b8774d"), (.70, .585, .03, -20, 66, CREAM)]), throw(1.135))
def armchair(): return seating(.60, 1, [(.0, .59, .0, 9, 70, RUST)])
LOOSE = {"sofa": ["#b8774d", CREAM], "armchair": [RUST]}  # the colours of their loose cushions, which give way inside whoever sits in them (js/stage/sitters.js)
PLAIN = "#b3ada4"
def block(wide, deep, high): return box([0, high / 2, 0], [wide, high, deep], "solid", PLAIN, .018, 3, bend=lambda p: p)   # (a seat in Plain, as plain as the place)
def pouf():
    m = Mesh(); R, H = .245, .34; prof = [[.02, .012], [.13, .008], [.19, .016], [.228, .05], [R, .12], [R + .003, .19], [.238, .262], [.214, .306], [.17, .328], [.10, .336], [.012, .338]]; p = curve([[a, b, 0] for a, b in prof], 4)[:, :2]
    ribs = lambda v: v * np.array([1, 1, 1]) * (1 + (.030 * np.abs(np.cos(np.arctan2(v[:, 0], v[:, 2]) * 8)) ** .5 - .022)[:, None] * np.clip(np.hypot(v[:, 0], v[:, 2]) / .12 - .3, 0, 1)[:, None] * np.array([1, .25, 1])); m.join(turned(p, "knit", RUST, 96, squash=ribs, crease=80)); m.join(turned([[.034, .334], [.036, .342], [.030, .3475], [.012, .349], [0.001, .349]], "cloth", "#7c3f2e", 24, crease=60)); return m

def chair(colour="#b88c62", pad="#56665a"):
    """A plain wooden chair, .45 to the seat."""
    m = Mesh(); seat = turned([[.02, .425], [.17, .423], [.205, .429], [.215, .439], [.212, .448], [.19, .4525], [.02, .4505]], "wood", colour, 40, crease=50, squash=lambda v: np.stack([v[:, 0], v[:, 1], v[:, 2] * .97], 1)); m.join(seat)
    if pad: m.join(turned([[.02, .448], [.172, .449], [.183, .457], [.176, .468], [.14, .474], [.02, .476]], "cloth", pad, 32, crease=80))
    for s in (-1, 1): m.join(tube([[s * .19, 0, .19], [s * .150, .43, .150]], [.0115, .016], "wood", colour, 12)); m.join(tube(curve([[s * .185, 0, -.215], [s * .165, .30, -.185], [s * .172, .47, -.182], [s * .186, .66, -.205], [s * .176, .80, -.232]], 6), .0145, "wood", colour, 12)); m.join(tube([[s * .176, .19, .172], [s * .174, .19, -.196]], .0085, "wood", colour, 8))
    m.join(tube([[-.175, .24, 0], [.175, .24, 0]], .0085, "wood", colour, 8)); m.join(box([0, .765, -.232], [.375, .115, .018], "wood", colour, .008, 3, lambda p: p + np.stack([0 * p[:, 0], 0 * p[:, 0], -.030 * (1 - (p[:, 0] / .19) ** 2) - .12 * p[:, 1]], 1), 0)); m.join(box([0, .60, -.205], [.35, .035, .016], "wood", colour, .007, 3, lambda p: p + np.stack([0 * p[:, 0], 0 * p[:, 0], -.026 * (1 - (p[:, 0] / .18) ** 2)], 1), 0)); return m
def office_chair():
    m = Mesh(); 
    for i in range(5):
        a = np.radians(i * 72 + 90); c, s = np.cos(a), np.sin(a); m.join(tube([[0, .088, 0], [c * .16, .084, s * .16], [c * .285, .066, s * .285]], [.024, .020, .013], "solid", "#2c2b2a", 10)); m.join(at(turned([[.005, -.012], [.026, -.012], [.029, -.008], [.029, .008], [.026, .012], [.005, .012]], "solid", "#1b1b1b", 18), [c * .285, .029, s * .285], i * 50, (0, 0, 90)))
    m.join(tube([[0, .07, 0], [0, .25, 0]], .026, "solid", "#2c2b2a", 14)); m.join(tube([[0, .25, 0], [0, .40, 0]], .015, "metal", STEEL, 12)); m.join(box([0, .405, 0], [.20, .035, .24], "solid", "#2c2b2a", .012, 3)); m.join(cushion([.49, .075, .47], "cloth", "#3f4a55", .5, None, 20, .03, .006, .09), [0, .452, .01])
    m.join(tube(curve([[0, .41, -.16], [0, .42, -.31], [0, .52, -.352], [0, .66, -.326]], 6), .016, "solid", "#2c2b2a", 10)); back = lambda p: p + np.stack([0 * p[:, 0], 0 * p[:, 0], .30 * p[:, 0] ** 2 * 1.6 - .10 * p[:, 1] + .10 * np.exp(-((p[:, 1] + .12) / .10) ** 2) * .35], 1); m.join(box([0, .775, -.318], [.45, .52, .042], "cloth", "#3f4a55", .020, 4, back))
    for s in (-1, 1): m.join(tube(curve([[s * .10, .405, 0], [s * .265, .415, -.02], [s * .285, .50, -.03], [s * .28, .655, -.02]], 6), .012, "solid", "#2c2b2a", 10)); m.join(box([s * .275, .668, .02], [.062, .026, .25], "solid", "#1f1f1f", .012, 3))
    return m
def bench():
    """An upholstered bench for a wall, three wide."""
    m = Mesh(); m.join(box([0, .16, -.02], [1.92, .28, .42], "wood", "#6d4c35", .008, 2, None, 0)); m.join(box([0, .03, -.04], [1.86, .06, .36], "solid", BLACK, .004)); m.join(box([0, .55, -.235], [1.94, 1.02, .05], "wood", "#6d4c35", .010, 2, None, 0))
    for i in range(3): m.join(cushion([.636, .13, .50], "cloth", "#7a4a38", .35, "#643b2c", 20, .02, 0, .035), [(i - 1) * .64, .372, .015])
    for i in range(6): m.join(box([(i - 2.5) * .32, .735, -.185], [.316, .52, .075], "cloth", "#7a4a38", .034, 5))
    m.join(box([0, 1.045, -.215], [1.98, .035, .10], "wood", "#6d4c35", .008, 2, None, 0)); return m

# --- Tables, desks, shelves ----------------------------------------------------------------------------------------------------------------
def mug(colour=WHITE, tea=True):
    m = turned([[.004, .003], [.030, 0], [.036, .004], [.0385, .012], [.040, .060], [.040, .088], [.0385, .0905], [.0365, .088], [.0360, .02], [.032, .0145], [.001, .0145]], "solid", colour, 28); m.join(tube(curve([[.039, .073, 0], [.060, .072, 0], [.067, .050, 0], [.056, .028, 0], [.0385, .022, 0]], 6), .0052, "solid", colour, 8))
    if tea: m.join(turned([[.0362, .0755], [.001, .0755]], "solid", "#3a2417", 24))
    return m
def cup(colour="#e8e2d6"):
    m = turned([[.012, .012], [.030, .0115], [.055, .017], [.0745, .024], [.0755, .0265], [.052, .0215], [.026, .0165], [.001, .0165]], "solid", colour, 32); m.join(at(turned([[.016, .004], [.020, 0], [.031, .018], [.0385, .040], [.040, .056], [.0385, .057], [.0365, .040], [.028, .018], [.001, .010]], "solid", colour, 28), [0, .014, 0])); m.join(turned([[.0375, .062], [.028, .0635], [.001, .064]], "solid", "#8a5f3c", 24)); m.join(tube(curve([[.038, .064, 0], [.054, .062, 0], [.054, .044, 0], [.033, .036, 0]], 5), .0036, "solid", colour, 7)); return m
def book(w, h, d, colour): return of(box([0, h / 2, 0], [w, h, d], "solid", colour, .0022, 1), box([.003, h / 2, 0], [w - .001, h - .007, d - .006], "solid", "#e6decb", 0))
def cafe_table(things=0):
    m = Mesh(); m.join(turned([[.02, .708], [.325, .708], [.342, .712], [.350, .720], [.350, .728], [.343, .7355], [.02, .7360]], "stone", "#cfc8bc", 56, crease=30)); m.join(turned([[.005, 0], [.20, 0], [.212, .005], [.208, .012], [.12, .026], [.040, .046], [.026, .075], [.022, .16], [.022, .62], [.030, .68], [.085, .704], [.12, .708]], "metal", "#2b2928", 40, crease=30))
    if things == 0: m.join(at(cup(), [-.12, .736, .10], 40)); m.join(at(cup("#5d7375"), [.13, .736, -.07], 200))
    if things == 1: m.join(at(cup(), [.10, .736, .11], -60)); m.join(at(turned([[.01, .004], [.05, 0], [.082, .008], [.086, .012], [.05, .008], [.001, .007]], "solid", "#e8e2d6", 32), [-.11, .736, -.05])); m.join(at(cake(), [-.11, .743, -.05], 30))
    if things == 2: m.join(at(book(.15, .017, .21, NAVY), [-.10, .736, .04], 18)); m.join(at(cup("#5d7375"), [.12, .736, .06], 100))
    v = at(turned([[.004, .001], [.024, 0], [.030, .006], [.031, .045], [.022, .068], [.0135, .088], [.0165, .106], [.0145, .106], [.0115, .088], [.001, .080]], "solid", "#7d8f86", 24), [.02, .736, -.18]); m.join(v)
    for i in range(5): a = i * 2.4; m.join(tube(curve([[.02, .82, -.18], [.02 + .012 * np.cos(a), .90, -.18 + .012 * np.sin(a)], [.02 + .038 * np.cos(a), .95 + .012 * (i % 3), -.18 + .038 * np.sin(a)]], 4), .0013, "solid", "#5f7048", 5)); m.join(at(turned([[.002, -.009], [.011, -.003], [.012, .003], [.007, .010], [.001, .012]], "solid", ["#d9b65a", "#e4dccb", "#c98a5e"][i % 3], 10), [.02 + .038 * np.cos(a), .957 + .012 * (i % 3), -.18 + .038 * np.sin(a)]))
    return m
def cake():
    m = Mesh(); a = np.radians([-22, 22]); 
    for y0, y1, c in ((0, .020, "#b98650"), (.020, .026, "#efe3cd"), (.026, .044, "#b98650"), (.044, .052, "#efe3cd")):
        p = np.array([[0, 0], [.085 * np.sin(a[0]), .085 * np.cos(a[0])], [0, .088], [.085 * np.sin(a[1]), .085 * np.cos(a[1])]]) - [0, .045]; lo, hi = [np.stack([p[:, 0], np.full(4, y), p[:, 1]], 1) for y in (y0, y1)]; m.add(np.concatenate([lo, hi]), [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]], "solid", c) if signed(np.concatenate([lo, hi])) else m.add(np.concatenate([lo, hi]), np.array([[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]])[:, ::-1], "solid", c)
    return m
def signed(v): f = np.array([[0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7], [4, 5, 6], [4, 6, 7], [3, 2, 1], [3, 1, 0]]); return np.einsum("ij,ij->i", v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() > 0
SPINES = ["#cec5b3", "#314b5c", "#32302f", "#b79963", "#893d32", "#5d7375", "#dcd4c5", "#6c7a5c", "#a8653f"]
def books(width, tall, seed, deep=.19, gap=.0):
    """A row of books standing, spines forward, from the left; the last one leans."""
    r, m, x = np.random.default_rng(seed), Mesh(), 0.
    while x < width - .05:
        t, h, d, c = r.uniform(.014, .042), tall * r.uniform(.70, .97), deep * r.uniform(.78, 1), SPINES[r.integers(len(SPINES))]; b = Mesh(); b.join(box([t / 2, h / 2, -d / 2], [t, h, d], "solid", c, .003, 1)); b.join(box([t / 2, h / 2 + .001, -d / 2 - .001], [t - .005, h - .003, d - .006], "solid", "#e2d9c4", 0))
        if r.random() < .45: b.join(box([t / 2, h * .80, .0004], [t * .96, h * .05, .001], "solid", BRASS if c not in ("#b79963", "#cec5b3", "#dcd4c5") else "#5a4632", 0))
        m.join(b, [x, 0, 0]); x += t + r.uniform(.0006, .0018)
    return m
def shelf():
    m, W = Mesh(), 1.5; wood = lambda a, s, g=0: m.join(box(a, s, "wood", OAK, .004, 2, None, g))
    wood([0, .985, 0], [W, .030, .34]); wood([0, .145, 0], [W - .05, .024, .32]); wood([0, .565, .005], [W - .05, .022, .305])
    for x in (-W / 2 + .0125, W / 2 - .0125): wood([x, .55, 0], [.025, .84, .335], 1)
    wood([0, .565, 0], [.022, .82, .31], 1); m.join(box([0, .565, -.158], [W - .04, .84, .008], "wood", "#8f6a49", 0, 1, None, 0))
    for sx in (-1, 1):
        for z in (.12, -.12): m.join(leg(sx * .66, z * 1.12, sx * .63, z, .135, .011, .017))
    for (x, y, w, h, s) in ((-.715, .158, .62, .37, 3), (.025, .158, .69, .36, 8), (.22, .577, .49, .36, 5), (-.715, .577, .30, .35, 12)): m.join(books(w, h, s), [x, y, .13])
    m.join(at(box([0, .075, 0], [.19, .15, .20], "cloth", CREAM, .012, 2), [-.20, .577, .02])); m.join(at(book(.17, .026, .23, "#893d32"), [.115, .577, .0], 8)); m.join(at(book(.16, .022, .22, "#5d7375"), [.115, .603, .0], -4))
    m.join(at(turned(curve([[.030, 0, 0], [.052, .004, 0], [.078, .05, 0], [.082, .10, 0], [.060, .16, 0], [.030, .195, 0], [.026, .225, 0], [.034, .244, 0]], 5)[:, :2], "solid", TEAL, 40, crease=60), [-.47, 1.0, 0])); m.join(at(turned([[.033, .243], [.024, .224], [.020, .20]], "solid", "#2c3738", 24, crease=60), [-.47, 1.0, 0]))
    m.join(at(turned(curve([[.030, 0, 0], [.045, .003, 0], [.085, .020, 0], [.122, .047, 0], [.125, .050, 0], [.119, .049, 0], [.080, .026, 0], [.040, .012, 0], [.001, .010, 0]], 4)[:, :2], "solid", CREAM, 40, crease=60), [.40, 1.0, .01])); return m
def bedside():
    m = Mesh(); m.join(box([0, .485, .005], [.46, .022, .385], "wood", OAK, .006, 3, None, 0)); m.join(box([0, .385, 0], [.425, .18, .345], "wood", OAK, .005, 2, None, 0)); m.join(box([0, .385, .1755], [.385, .145, .014], "wood", "#c0946a", .005, 2, None, 0)); m.join(at(turned([[.005, 0], [.006, .012], [.013, .018], [.0145, .023], [.011, .028], [.001, .029]], "metal", BRASS, 20), [0, .385, .182], 0, (90, 0, 0)))
    for sx in (-1, 1):
        for z in (-1, 1): m.join(leg(sx * .195, z * .155, sx * .175, z * .135, .298, .010, .017, OAK))
    m.join(at(of(turned(curve([[.030, 0, 0], [.066, .003, 0], [.074, .020, 0], [.070, .055, 0], [.048, .105, 0], [.022, .128, 0], [.012, .136, 0]], 5)[:, :2], "solid", TEAL, 36, crease=60), tube([[0, .13, 0], [0, .20, 0]], .005, "metal", BRASS, 10)), [.02, .496, -.03])); m.join(at(shade_(.075, .115, .16), [.02, .67, -.03])); m.join(at(bulb(), [.02, .735, -.03])); return m
def shade_(top, bottom, h): return turned([[bottom, 0], [top, h], [top - .0015, h], [bottom - .0015, .0005]], "shade", "#f0dbb7", 48, crease=30)
def bulb(r=.026): return turned([[r * .4, -r * 1.5], [r * .6, -r], [r, 0], [r * .8, r * .6], [r * .4, r * .92], [.001, r]], "bulb", "#ffe1af", 16, crease=80)
def hanging():
    """A lamp that hangs from the ceiling, over a table."""
    m = Mesh(); m.join(turned([[.001, 2.708], [.052, 2.712], [.055, 2.722], [.055, 2.748]], "metal", BLACK, 28)); m.join(tube([[0, 2.71, 0], [0, 1.985, 0]], .0035, "solid", BLACK, 7)); m.join(turned([[.020, 1.93], [.024, 1.935], [.024, 1.985], [.012, 1.995], [.001, 1.996]], "metal", BRASS, 20))
    bowl = curve([[.022, 1.932, 0], [.075, 1.915, 0], [.135, 1.865, 0], [.165, 1.79, 0]], 7)[:, :2]; m.join(turned(bowl[::-1], "solid", "#2f3f3a", 48, crease=60)); m.join(turned((bowl - [.0035, .003]), "shade", "#f3dcae", 48, crease=60)); m.join(turned([[.1615, 1.789], [.1655, 1.789]], "metal", BRASS, 48)); m.join(at(bulb(.030), [0, 1.862, 0])); return m
def counter():
    """A café's counter with what stands on it. Its front is +Z; whoever serves stands behind."""
    m, W = Mesh(), 2.4; m.join(box([0, .52, -.02], [W - .06, .92, .52], "wood", "#6d4c35", .004)); m.join(box([0, .05, 0], [W - .10, .10, .50], "solid", BLACK, 0))
    for i in range(38): m.join(box([-W / 2 + .048 + i * .0622, .545, .252], [.040, .86, .026], "wood", "#b88c62", .006, 2, None, 1))
    m.join(box([0, 1.0, .01], [W, .042, .64], "stone", "#d8d2c6", .007, 3)); m.join(box([0, .955, .262], [W - .02, .035, .02], "metal", BRASS, .004))
    m.join(espresso(), [-.62, 1.021, -.03], 180); m.join(pastry(), [.52, 1.021, .04]); m.join(at(till(), [-.05, 1.021, .02], 168))
    for i in range(3): m.join(at(turned([[.028, 0], [.030, .004], [.040, .10], [.0415, .102], [.0385, .102], [.027, .006], [.001, .006]], "solid", "#c9a67a", 24), [-1.06, 1.021 + i * .013, .10]))
    m.join(at(turned([[.03, 0], [.052, .002], [.055, .01], [.055, .11], [.046, .128], [.046, .134]], "glass", "#e8efec", 28), [1.06, 1.021, .14])); m.join(at(turned([[.048, .133], [.050, .136], [.050, .150], [.045, .154], [.001, .155]], "wood", OAK, 28), [1.06, 1.021, .14]))
    for i in range(9): r = np.random.default_rng(i); m.join(at(turned([[.004, 0], [.030, .002], [.033, .008], [.024, .014], [.001, .016]], "solid", ["#a8713f", "#8d5a30"][i % 2], 14), [1.06 + r.uniform(-.012, .012), 1.027 + i * .0115, .14 + r.uniform(-.012, .012)], i * 40, (r.uniform(-14, 14), 0, r.uniform(-14, 14))))
    return m
def espresso():
    m = Mesh(); red, st = "#7d2f28", "#c4c4c1"; m.join(box([0, .045, .02], [.66, .07, .46], "metal", st, .014, 3)); m.join(box([0, .37, -.03], [.68, .17, .40], "solid", red, .040, 5)); m.join(box([0, .22, -.14], [.60, .30, .16], "metal", st, .012, 2)); m.join(box([0, .083, .13], [.56, .008, .20], "metal", "#3a3a39", .002)); m.join(box([0, .462, -.03], [.60, .012, .32], "metal", st, .004))
    for s in (-1, 1): m.join(box([s * .345, .24, .0], [.022, .40, .43], "solid", red, .010, 3)); 
    for x in (-.15, .15):
        m.join(tube([[x, .30, .11], [x, .235, .11]], .034, "metal", st, 22)); m.join(tube([[x, .235, .11], [x, .212, .11]], .037, "metal", "#8d8d8a", 22)); m.join(tube([[x, .220, .13], [x, .206, .275]], [.010, .013], "solid", "#241d19", 12)); m.join(tube(curve([[x, .21, .11], [x, .185, .115], [x, .165, .115]], 3), .007, "metal", st, 8))
    for s in (-1, 1): m.join(tube(curve([[s * .27, .31, .14], [s * .285, .29, .19], [s * .285, .16, .205], [s * .278, .11, .20]], 6), .0052, "metal", st, 8)); m.join(at(turned([[.004, 0], [.020, .003], [.022, .012], [.018, .024], [.001, .026]], "solid", "#241d19", 16), [s * .27, .372, .168], 0, (90, 0, 0)))
    m.join(at(turned([[.004, 0], [.036, 0], [.036, .010], [.001, .010]], "solid", "#efe9dc", 24), [0, .372, .166], 0, (90, 0, 0)))
    for i in range(10): m.join(at(turned([[.018, 0], [.030, .02], [.034, .05], [.032, .05], [.001, .012]], "solid", "#e8e2d6", 18), [-.24 + (i % 5) * .12, .468, -.10 + (i // 5) * .11]))
    return m
def pastry():
    m = Mesh(); W, H, D = .78, .30, .36; m.join(box([0, .018, 0], [W, .036, D], "wood", OAK, .005, 2, None, 0)); m.join(box([0, H + .012, -.05], [W, .018, D - .10], "wood", OAK, .005, 2, None, 0)); m.join(box([0, .165, -.01], [W - .03, .006, D - .06], "glass", "#e8efec", 0))
    for s in (-1, 1): m.join(box([s * (W / 2 - .003), .17, 0], [.005, H - .03, D - .01], "glass", "#e8efec", 0))
    m.join(panel([-W / 2, .036, D / 2 - .004], [W / 2, .036, D / 2 - .004], [W / 2, H, D / 2 - .10], [-W / 2, H, D / 2 - .10], "glass", "#e8efec"))
    def croissant(): p = curve([[-.052, 0, .018], [-.036, .012, -.004], [0, .018, -.014], [.036, .012, -.004], [.052, 0, .018]], 5); t = np.linspace(-1, 1, len(p)); return tube(p, .006 + .019 * (1 - t ** 2) ** .8 * (1 + .12 * np.cos(t * 16)), "solid", "#b57a3a", 9)
    def bun(c): return turned([[.012, 0], [.030, .001], [.036, .014], [.032, .030], [.018, .041], [.001, .044]], "solid", c, 20, crease=80)
    for i in range(5): m.join(at(croissant(), [-.29 + i * .125, .046, .03], 6 * (i % 3) - 6)); m.join(at(croissant(), [-.24 + i * .12, .046, -.075], -8 + 5 * (i % 4)))
    for i in range(5): m.join(at(bun(["#a4642f", "#c08a4a"][i % 2]), [-.30 + i * .095, .169, .0])); 
    for i in range(3): m.join(at(cake(), [.17 + i * .085, .169, .0], 180))
    return m
def till(): m = Mesh(); m.join(box([0, .012, 0], [.17, .024, .15], "solid", "#2b2b2a", .006, 2)); m.join(tube([[0, .02, -.03], [0, .10, -.02]], .012, "metal", STEEL, 12)); m.join(at(screen(.27, .19, "till"), [0, .165, 0], 0, (-18, 0, 0))); return m
def screen(w, h, what, thick=.012): m = Mesh(); m.join(box([0, 0, -thick / 2 - .001], [w, h, thick], "solid", "#1d1d1d", .004, 2)); a, b = w / 2 - .007, h / 2 - .007; m.join(panel([-a, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0], "screen", "#ffffff", cell(what))); return m
CELLS = {}   # filled by art.py: name → [u0, v0, u1, v1] in the picture, v up
def cell(name): u0, v0, u1, v1 = CELLS[name]; return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
def desk(kind=0):
    m, W, D = Mesh(), 1.50, .74; m.join(box([0, .725, 0], [W, .026, D], "wood", "#c9a880", .005, 2, None, 0)); 
    for s in (-1, 1):
        for z in (-1, 1): m.join(box([s * (W / 2 - .045), .356, z * (D / 2 - .05)], [.036, .712, .036], "solid", "#2c2b2a", .004))
        m.join(box([s * (W / 2 - .045), .69, 0], [.030, .034, D - .12], "solid", "#2c2b2a", .003))
    m.join(box([0, .69, -D / 2 + .05], [W - .12, .034, .028], "solid", "#2c2b2a", .003)); m.join(box([W / 2 - .27, .40, -.02], [.38, .55, .54], "solid", "#d6d3cc", .008, 2)); m.join(box([W / 2 - .27, .06, -.02], [.30, .12, .44], "solid", "#2c2b2a", 0))
    for i in range(3): m.join(box([W / 2 - .27, .205 + i * .172, .252], [.366, .164, .012], "solid", "#e2dfd8", .004, 2)); m.join(box([W / 2 - .27, .258 + i * .172, .262], [.12, .010, .012], "metal", STEEL, .003))
    m.join(at(turned([[.004, 0], [.12, 0], [.125, .004], [.12, .009], [.02, .012], [.001, .012]], "metal", "#6d6d6c", 36), [-.10, .738, -.16])); m.join(box([-.10, .85, -.185], [.045, .23, .014], "metal", "#6d6d6c", .005)); m.join(at(screen(.60, .355, "screenA" if kind == 0 else "screenB", .018), [-.10, 1.03, -.155], 0, (-4, 0, 0)))
    m.join(box([-.10, .748, .13], [.43, .014, .125], "solid", "#e4e2dd", .005, 2))
    for r in range(4): m.join(box([-.10, .7565, .087 + r * .0285], [.40, .006, .021], "solid", "#c9c7c1", .002))
    m.join(at(cushion([.062, .030, .105], "solid", "#e4e2dd", .8, None, 10, .0, 0, .028), [.20, .752, .14]))
    if kind == 0: m.join(at(mug(NAVY), [-.50, .738, .06], 130)); m.join(at(book(.21, .020, .15, "#893d32"), [-.52, .738, -.17], 80)); m.join(at(book(.20, .016, .14, "#dcd4c5"), [-.52, .758, -.17], 88)); m.join(papers(), [.44, .738, .08], -8)
    else: m.join(at(mug("#8e4b37"), [.42, .738, .10], 30)); m.join(papers(), [-.50, .738, .05], 12); m.join(at(pencils(), [-.56, .738, -.22]))
    return m
def papers():
    m = Mesh()
    for i in range(4): m.join(box([.002 * i, .001 + .0016 * i, .003 * (i % 2)], [.21, .0014, .297], "solid", "#f0ede6", 0), [0, 0, 0], i * 2.5 - 4)
    for i in range(9): m.join(box([-.02 * (i % 3 == 2), .0078, -.10 + i * .023], [.15 - .04 * (i % 3 == 2), .0004, .003], "solid", "#8f8c86", 0), [0, 0, 0], 3.5)
    return m
def pencils():
    m = turned([[.004, 0], [.036, 0], [.038, .003], [.038, .095], [.036, .096], [.0355, .004], [.001, .004]], "solid", "#5d7375", 24)
    for i, c in enumerate(["#c9a14a", "#893d32", "#314b5c", "#c9a14a", "#2c2b2a"]): a = i * 1.3; m.join(tube([[.010 * np.cos(a), .006, .010 * np.sin(a)], [.030 * np.cos(a), .15 + .012 * (i % 3), .030 * np.sin(a)]], .0036, "solid", c, 6))
    return m
def cabinet():
    m, W = Mesh(), .92; m.join(box([0, .53, 0], [W, 1.0, .42], "solid", "#c3c4c0", .008, 2)); m.join(box([0, .015, 0], [W - .04, .03, .38], "solid", "#2c2b2a", 0))
    for s in (-1, 1):
        for i in range(3): m.join(box([s * .228, .20 + i * .325, .2125], [.445, .312, .012], "solid", "#d2d3cf", .004, 2)); m.join(box([s * .228, .305 + i * .325, .2225], [.13, .011, .014], "metal", STEEL, .004)); m.join(box([s * .228, .265 + i * .325, .2192], [.075, .032, .002], "solid", "#f0ede6", 0))
    for i, c in enumerate(["#314b5c", "#314b5c", "#893d32", "#2c2b2a", "#5d7375"]): m.join(box([-.38 + i * .066, 1.19, -.03], [.060, .315, .28], "solid", c, .004)); m.join(box([-.38 + i * .066, 1.25, .1106], [.040, .09, .001], "solid", "#f0ede6", 0))
    m.join(at(book(.24, .05, .31, "#dcd4c5"), [.10, 1.03, 0], 4)); m.join(at(pot(), [.33, 1.03, .02])); return m
def pot():
    m = turned([[.004, 0], [.040, 0], [.046, .004], [.058, .092], [.060, .096], [.054, .096], [.050, .080], [.001, .080]], "solid", "#c9c0ae", 28); r = np.random.default_rng(4)
    for i in range(22):
        a, l, up = i * 2.399, r.uniform(.11, .20), r.uniform(.05, .18); d = np.array([np.cos(a), 0, np.sin(a)]); p = np.array([[0, .08, 0] + d * .012, [0, .08 + up, 0] + d * l * .5, [0, .08 + up * .75, 0] + d * l]); c = curve(p, 5); s = np.cross([0, 1, 0], d); w = np.sin(np.linspace(.25, np.pi, len(c))) * .010; m.add(np.concatenate([c - s * w[:, None], c + s * w[:, None]]), [[j, j + 1, j + 1 + len(c), j + len(c)] for j in range(len(c) - 1)], "leaf", ["#5f7a4c", "#4f6b42"][i % 2], np.zeros((2 * len(c), 2)), 80)
    return m

# --- What is fixed to the walls (in the room's own space; the back wall, with the window, is at z = -2.6, the wall behind the camera at 3.6) ---------------------
def door(x, colour="#e8e0d2", glass=False, z=3.6, turn=180, w=.84, h=2.05, frame="#e8e0d2"):
    m = Mesh(); a = lambda *p, **k: m.join(box(*p, **k)); F = .075
    for s in (-1, 1): a([s * (w / 2 + F / 2), (h + F) / 2, .012], [F, h + F, .035], "solid", frame, r=.005)
    a([0, h + F / 2, .012], [w + 2 * F, F, .036], "solid", frame, r=.005); q = .10
    if glass: 
        for s in (-1, 1): a([s * (w / 2 - q / 2 - .004), h / 2, .006], [q, h - .01, .030], "solid", colour, r=.004)
        a([0, h - .075, .006], [w - .01, .14, .030], "solid", colour, r=.004); a([0, .19, .006], [w - .01, .37, .030], "solid", colour, r=.004); a([0, 1.0, .006], [w - .01, .06, .030], "solid", colour, r=.004); m.join(panel([-w / 2 + q, .37, 0], [w / 2 - q, .37, 0], [w / 2 - q, h - .14, 0], [-w / 2 + q, h - .14, 0], "solid", "#1b2433"))
    else:
        a([0, h / 2, .002], [w - .008, h - .006, .02], "solid", colour, r=.002); 
        for y, k in ((.55, .74), (1.48, .86)):
            for (px, py, sx, sy) in ((0, y - k / 2, w - .26, .022), (0, y + k / 2, w - .26, .022), (-w / 2 + .14, y, .022, k), (w / 2 - .14, y, .022, k)): a([px, py, .013], [sx, sy, .014], "solid", colour, r=.006)
    m.join(at(turned([[.004, 0], [.026, 0], [.026, .006], [.010, .010], [.0085, .040], [.001, .041]], "metal", BRASS, 24), [w / 2 - .065, 1.0, .02], 0, (90, 0, 0))); m.join(tube(curve([[w / 2 - .065, 1.0, .056], [w / 2 - .10, 1.0, .060], [w / 2 - .185, .998, .058]], 5), .0085, "metal", BRASS, 10)); m.join(box([w / 2 + F + .16, 1.12, .004], [.08, .08, .009], "solid", "#efeae0", .003)); m.join(box([w / 2 + F + .16, 1.12, .010], [.022, .036, .008], "solid", "#f7f3ea", .003)); return Mesh().join(m, [x, 0, z], turn)
def picture(name, w, h, at_, turn, frame=BLACK, mat=.045, deep=.024):
    """A framed print, its middle at `at_`, hung on a wall that faces `turn`."""
    m = Mesh(); W, H = w / 2 + mat, h / 2 + mat
    for (x, y, sx, sy) in ((0, H + .009, 2 * W + .036, .018), (0, -H - .009, 2 * W + .036, .018), (-W - .009, 0, .018, 2 * H), (W + .009, 0, .018, 2 * H)): m.join(box([x, y, deep / 2], [sx, sy, deep], "wood" if frame != BLACK else "solid", frame, .003))
    m.join(panel([-W, -H, .006], [W, -H, .006], [W, H, .006], [-W, H, .006], "solid", "#e4dcca")); a, b = w / 2, h / 2; m.join(panel([-a, -b, .007], [a, -b, .007], [a, b, .007], [-a, b, .007], "art", "#ffffff", cell(name))); return Mesh().join(m, at_, turn)
def print_(name, x, y0, y1, z0, z1):
    """A print laid over the plain colour in a frame that was already there, on the left (x < 0) or the right wall."""
    return panel([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], "art", "#ffffff", cell(name)) if x < 0 else panel([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], "art", "#ffffff", cell(name))
OLD = [(-3.3635, 1.25, 1.85, -.775, .075), (-3.3635, 1.295, 1.945, 1.025, 1.475), (3.3635, 1.205, 1.955, .525, 1.275)]
def fixed_living():
    m = door(-2.25)
    for n, o in zip(("hills", "leaf", "circles"), OLD): m.join(print_(n, *o))
    m.join(picture("harbour", 1.20, .80, [.75, 1.55, 3.6], 180)); m.join(picture("moon", .43, .62, [-.55, 1.55, 3.6], 180)); return m   # (nothing here stands out from the wall: the camera stands just there)
def fixed_bedroom():
    m = door(2.25)
    for n, o in zip(("dunes", "moon", "stones"), OLD): m.join(print_(n, *o))
    W, H = 2.6, 2.32   # a built-in wardrobe, flat to the wall
    m.join(box([-.75, H / 2, 3.575], [W, H, .05], "solid", "#c9c4b6", .003)); 
    for i in range(5): m.join(box([-.75 + (i - 2) * .515, H / 2 + .02, 3.541], [.507, H - .10, .022], "solid", "#dad5c8", .004)); m.join(box([-.75 + (i - 2) * .515, H / 2 + .02, 3.5285], [.39, H - .22, .006], "solid", "#d2ccbe", .003)); m.join(tube([[-.75 + (i - 2) * .515 + (.215 if i % 2 else -.215), .96, 3.512], [-.75 + (i - 2) * .515 + (.215 if i % 2 else -.215), 1.12, 3.512]], .006, "metal", BRASS, 10))
    return m
def window(half, low, high, bars, colour="#2a2826", sill="#e8e0d2", rail=None):
    m = Mesh(); z = -2.70; t = .045
    for x in np.linspace(-half + t / 2, half - t / 2, bars + 1): m.join(box([x, (low + high) / 2, z], [t, high - low, .05], "solid", colour, .004))
    for y in [low + t / 2, high - t / 2] + ([rail] if rail else []): m.join(box([0, y, z], [2 * half, t, .052], "solid", colour, .004))
    if sill: m.join(box([0, low - .012, -2.655], [2 * half + .12, .028, .20], "solid", sill, .006)); 
    return m
def skirting(half, low, gaps=(), colour="#e8e0d2", h=.10):
    m = Mesh(); b = lambda a, s: m.join(box(a, s, "solid", colour, .004)); b([-3.392, h / 2, .5], [.016, h, 6.2]); b([3.392, h / 2, .5], [.016, h, 6.2]); b([0, h / 2, -2.592], [6.8, h, .016]); x = -3.4
    for a, c in list(gaps) + [(3.4, 3.4)]:
        if a > x: b([(x + a) / 2, h / 2, 3.592], [a - x, h, .016])
        x = c
    return m
def fixed_cafe():
    m = Mesh(); m.join(window(2.45, .55, 2.40, 4, rail=1.95)); m.join(skirting(2.45, .55, [(1.63, 2.77)], "#3a2f28", .12)); m.join(door(2.2, "#2f3f3a", True, frame="#2f3f3a", w=.92)); return m.join(behind_the_bar())
def behind_the_bar(right=True):
    m = Mesh()
    H = 1.02   # panelling, below a rail, on the right and behind
    for s, x in ((1, 3.385), ) if right else ():
        m.join(box([x, H / 2, .5], [.03, H, 6.2], "solid", "#2f3f3a", 0)); m.join(box([x - .018, H + .012, .5], [.055, .03, 6.2], "solid", "#2f3f3a", .006))
        for i in range(8): m.join(box([x - .019, .57, -2.2 + i * .775], [.010, .74, .60], "solid", "#364843", .005))
    for y in (1.52, 1.95):   # shelves behind the counter
        m.join(box([-3.27, y, -.1], [.24, .03, 2.3], "wood", OAK, .004, 2, None, 2))
        for z in (-1.0, .8): m.join(box([-3.36, y - .07, z], [.05, .11, .012], "metal", BLACK, .002)); m.join(box([-3.27, y - .020, z], [.20, .010, .012], "metal", BLACK, .002))
    r = np.random.default_rng(2)
    for i in range(9): m.join(at(turned([[.02, 0], [.034, .002], [.041, .07], [.039, .07], [.030, .006], [.001, .006]], "solid", ["#e8e2d6", "#5d7375", "#e8e2d6"][i % 3], 20), [-3.24, 1.535, -1.10 + i * .10])); 
    for i in range(5): m.join(at(turned([[.004, 0], [.042, 0], [.046, .005], [.046, .15], [.040, .17], [.040, .19], [.001, .192]], "solid", ["#8a6b45", "#5a3a26", "#a67c4a", "#c9b48a", "#6b4a30"][i], 24), [-3.26, 1.535, .02 + i * .125])); m.join(at(turned([[.043, 0], [.044, .022], [.001, .024]], "wood", OAK, 24), [-3.26, 1.722, .02 + i * .125]))
    for i in range(6): m.join(at(turned([[.004, 0], [.034, 0], [.037, .004], [.037, .16], [.028, .20], [.013, .225], [.013, .27], [.015, .272], [.001, .274]], "solid", ["#31443a", "#5a3324", "#8a7a4a"][i % 3], 20), [-3.27, 1.965, -.95 + i * .13]))
    m.join(at(pot(), [-3.26, 1.965, .15], 0, (0, 0, 0), 1.25)); m.join(at(pot(), [-3.26, 1.965, .85], 80, (0, 0, 0), 1.05))
    for i in range(3): m.join(box([-3.27, 2.015, .40 + i * .12], [.14, .10, .10], "solid", ["#c9b48a", "#8e4b37", "#5d7375"][i], .006))
    m.join(picture("menu", 1.30, .80, [-3.4, 1.62, 2.15], 90, OAK, .0)); m.join(picture("cups", .50, .70, [3.37 if right else 3.4, 1.65, -1.35], -90)); right and m.join(picture("beans", .50, .70, [3.37, 1.65, 2.55], -90)); m.join(picture("poster", .62, .86, [.55, 1.62, 3.6], 180, OAK))
    m.join(box([-1.35, 1.72, 3.585], [1.0, .09, .024], "wood", OAK, .006, 2, None, 0))
    for i in range(5): m.join(tube(curve([[-1.75 + i * .2, 1.72, 3.575], [-1.75 + i * .2, 1.70, 3.525], [-1.75 + i * .2, 1.735, 3.505]], 5), .0065, "metal", BLACK, 8))
    return m
def fixed_office():
    m = Mesh(); m.join(window(2.75, .85, 2.40, 5, "#3a3c3e")); m.join(skirting(2.75, .85, [(-2.66, -1.62)], "#4a4d50", .08)); m.join(door(-2.15, "#c9a880", False, frame="#4a4d50"))
    for x in np.arange(-3.0, 3.1, .6): m.join(box([x, 2.7465, .5], [.022, .007, 6.2], "solid", "#d9dad8", 0))
    for z in np.arange(-2.3, 3.6, .6): m.join(box([0, 2.7465, z], [6.8, .007, .022], "solid", "#d9dad8", 0))
    for x, z in PANELS: m.join(panel([x - .285, 2.745, z - .285], [x + .285, 2.745, z - .285], [x + .285, 2.745, z + .285], [x - .285, 2.745, z + .285], "tubes", "#fdf9ef"))
    for i in range(9): m.join(box([-1.8, 2.36 - i * .034, -2.655], [1.78, .003, .032], "solid", "#d9d8d2", 0), [0, 0, 0])   # one blind, half up
    m.join(box([-1.8, 2.385, -2.655], [1.80, .035, .045], "solid", "#d9d8d2", .004)); m.join(box([-1.8, 2.052, -2.655], [1.78, .014, .036], "solid", "#d9d8d2", .003))
    W, H, x, y, z = 1.7, 1.0, 3.4, 1.55, .55; b = Mesh(); b.join(box([0, 0, .010], [W + .04, H + .04, .02], "metal", STEEL, .006)); b.join(panel([-W / 2, -H / 2, .021], [W / 2, -H / 2, .021], [W / 2, H / 2, .021], [-W / 2, H / 2, .021], "art", "#ffffff", cell("board"))); b.join(box([0, -H / 2 - .03, .045], [.60, .012, .07], "metal", STEEL, .004)); 
    for i, c in enumerate(["#893d32", "#314b5c", "#2c2b2a"]): b.join(tube([[-.2 + i * .15, -H / 2 - .017, .05], [-.09 + i * .15, -H / 2 - .017, .052]], .007, "solid", c, 8))
    m.join(b, [x, y, z], -90); m.join(at(clock(), [.4, 2.15, 3.6], 180)); m.join(picture("skyline", .90, .60, [.4, 1.45, 3.6], 180)); m.join(picture("map", 1.0, .70, [-3.4, 1.55, 1.7], 90)); return m
# --- The rooms away from the Earth (docs/integration/space-age/next/rooms.md) ------------------------------------------------------------------
SHELL, GASKET = "#d5d2ca", "#33363a"
def ringed(half, low, high, r, wall, z=-2.6, deep=-2.72, thick=.036, colour=SHELL):
    """A window with round corners in a hole that has none: the corners are filled as the wall is, with a frame all round."""
    m = Mesh(); cx, cy = 0, (low + high) / 2; path = np.array(ring(half, (high - low) / 2, r, 10)); path = path + [cx, cy]; a = np.array([[x, y, z + .001] for x, y in path])
    for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        arc = a[i * 10:i * 10 + 10]; c = np.array([sx * half, cy + sy * (high - low) / 2, z + .001]); ks = (1, .97, .88, .7, .4, .001); m.add(np.concatenate([c + (arc - c) * k for k in ks]), [[a * 10 + k, a * 10 + 10 + k, a * 10 + 11 + k, a * 10 + 1 + k] for a in range(5) for k in range(9)], "wall", wall)
        back = arc * [1, 1, 0] + [0, 0, deep]; m.add(np.concatenate([arc, back]), [[k, k + 1, k + 11, k + 10] for k in range(9)], "wall", wall, None, 60)
    # (Its frame in four lengths, so that no corner of it is shared where the wall behind it changes: bake.py `behind`.)
    b = a + [0, 0, .004]; e = np.array([0, .001, 0]); [m.join(tube(part, thick, "solid", colour, 10, ends=False)) for part in ([b[0] - e, *b[:20], b[19] - e], [b[19] - 2 * e, b[20] + 2 * e], [b[20] + e, *b[20:], b[39] + e], [b[39] + 2 * e, b[0] - 2 * e])]; inner = np.array(ring(half - .012, (high - low) / 2 - .012, r - .012, 10)) + [cx, cy]; m.join(tube(np.array([[x, y, -2.692] for x, y in inner]), .022, "solid", GASKET, 8, closed=True))
    for x, y in path[::5]: q = np.array([x - cx, y - cy]); q = q / np.linalg.norm(q) * .062; m.join(at(turned([[.004, 0], [.011, .001], [.012, .005], [.001, .007]], "metal", STEEL, 10), [x + q[0], y + q[1], z], 0, (90, 0, 0)))
    return m
def hatch(x, w=.94, h=2.04, colour="#c9c6be", band="#b8643a"):
    """A door that slides, with round corners and a small round window, in the wall behind the camera."""
    m = Mesh(); y = h / 2 + .03; flat_ = lambda ww, hh, r, z, c: m.join(at(face(ww, hh, r, c), [0, y, z]))
    flat_(w + .20, h + .16, .24, .004, SHELL); m.join(tube([[a, b + y, .008] for a, b in ring(w / 2 + .10, h / 2 + .08, .24, 8)], .012, "solid", "#bfbcb3", 8, closed=True)); flat_(w, h, .17, .010, colour); m.join(tube([[a, b + y, .010] for a, b in ring(w / 2, h / 2, .17, 8)], .011, "solid", GASKET, 8, closed=True))
    m.join(box([0, y, .011], [.006, h - .02, .004], "solid", GASKET, 0)); m.join(box([0, .94, .0115], [w - .03, .085, .003], "solid", band, 0))
    m.join(at(turned([[.001, .002], [.125, .002]], "solid", "#141c26", 32), [0, 1.52, .014], 0, (90, 0, 0))); m.join(tube([[.133 * np.cos(a), 1.52 + .133 * np.sin(a), .014] for a in np.linspace(0, 2 * np.pi, 32, endpoint=False)], .014, "metal", STEEL, 8, closed=True))
    m.join(box([w / 2 + .24, 1.16, .008], [.13, .20, .016], "solid", "#3a3d41", .006, 2)); m.join(box([w / 2 + .24, 1.20, .0165], [.10, .085, .002], "solid", "#7fb2a6", 0)); m.join(box([w / 2 + .24, 1.10, .0165], [.045, .045, .004], "solid", band, .002)); return Mesh().join(m, [x, 0, 3.6], 180)
def face(w, h, r, colour, kind="solid", hole=0):
    """A level face with round corners, looking at +Z, with enough corners in it to take its shade; `hole`: how much of it is open in the middle."""
    p = np.array(ring(w / 2, h / 2, r, 8)); n = len(p); ks = [1, .965, .90, .72, .5, .3, .12] if not hole else [1, hole]; v = np.concatenate([np.concatenate([p * k, np.zeros((n, 1))], 1) for k in ks]); j = np.arange(n); f = np.concatenate([np.stack([a * n + j, a * n + (j + 1) % n, (a + 1) * n + (j + 1) % n, (a + 1) * n + j], 1) for a in range(len(ks) - 1)]); m = Mesh().add(v, f, kind, colour)
    return m if hole else m.add([[0, 0, 0], *v[-n:]], [[0, i + 1, (i + 1) % n + 1] for i in range(n)], kind, colour)
def seams(side, half, ys, colour, zs=(-1.85, -.55, .75, 2.05, 3.35)):
    """The joins between the panels a wall is put together from, on the left (-1) or the right (1)."""
    m = Mesh(); x = side * 3.3985
    for z in zs: m.join(box([x, 1.06, z], [.005, 2.1, .012], "solid", colour, 0))
    for y in ys: m.join(box([x, y, .5], [.005, .010, 6.2], "solid", colour, 0))
    return m
def eaves(colour, edge, deep=.33, high=.60):
    """Where the walls lean in to meet the ceiling, as under anything round, with a rib every so often."""
    m = Mesh(); H = 2.75; Z0, Z1 = -2.6, 3.6
    for s in (-1, 1):
        prof = curve([[s * 3.4, H - high, 0], [s * 3.36, H - high * .45, 0], [s * (3.4 - deep * .45), H - .075, 0], [s * (3.4 - deep), H - .001, 0]], 5)[:, :2]; n = len(prof); v = np.concatenate([[[x, y, z] for x, y in prof] for z in (Z0, Z1)]); f = np.array([[i, i + 1, i + n + 1, i + n] for i in range(n - 1)]); m.add(v, f if s < 0 else f[:, ::-1], "wall", colour, None, 80)
        for z in (-2.5, -1.2, .1, 1.4, 2.7): line = np.array([[s * 3.392, .02, z], [s * 3.392, H - high - .02, z], *[[x - s * .004, y - .004, z] for x, y in prof]]); m.join(rib(line, .085, .022, edge))
    return m
def rib(line, wide, thick, colour):
    """A flat band along a wall and over: `line` lies on the wall, all at one z."""
    P = np.asarray(line, float); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9); N = np.stack([-T[:, 1], T[:, 0], 0 * T[:, 0]], 1); N *= np.where((N @ np.array([1., 0, 0])) * P[:, 0] > 0, -1, 1)[:, None]; k = len(P); w = np.array([0, 0, wide / 2]); a, b, c, d = P - w, P + N * thick - w, P + N * thick + w, P + w; m = Mesh()
    for p, q in ((a, b), (b, c), (c, d)): v = np.concatenate([p, q]); f = np.array([[i, i + 1, i + 1 + k, i + k] for i in range(k - 1)]); n = np.cross(v[f[0, 1]] - v[f[0, 0]], v[f[0, 3]] - v[f[0, 0]]); want = (q - p)[0]; want = np.cross(T[0], want); m.add(v, f if n @ outward(p, q, b, c, N, w) > 0 else f[:, ::-1], "solid", colour, None, 40)
    return m
def outward(p, q, b, c, N, w): return N[0] if (p is b and q is c) else -w if q is b else w
def growing(z0, z1, side=-1):
    """Green things in rows on the wall, under a light of their own."""
    m = Mesh(); L = z1 - z0; mid = (z0 + z1) / 2; X = side * 3.4; into = -side; r = np.random.default_rng(7); f = lambda a, s, k, c, rr=.005: m.join(box([X + into * a[0], a[1], a[2]], s, k, c, rr, 2 if rr else 1))
    for z in (z0, z1): f([.13, 1.05, z], [.26, 1.62, .03], "solid", "#e6e3dc")
    for y in (.30, .80, 1.30): f([.14, y, mid], [.27, .10, L - .04], "solid", "#e6e3dc", .010); f([.145, y + .049, mid], [.21, .006, L - .10], "solid", "#4a3b30", 0)
    f([.13, 1.845, mid], [.26, .03, L + .03], "solid", "#e6e3dc")
    for y in (.755, 1.255, 1.83): f([.14, y - .012, mid], [.05, .010, L - .16], "tubes", "#fdf6e4", 0)
    for row, (y, kind) in enumerate(((.35, "leafy"), (.85, "herb"), (1.35, "leafy"))):
        n = 7 if kind == "leafy" else 11
        for i in range(n):
            z = z0 + .10 + (L - .20) * (i + .5) / n + r.uniform(-.01, .01); c = [["#6f9a4b", "#86ab55", "#7a3d44"], ["#4f7a3f", "#5f8a48", "#6f9a4b"]][kind == "herb"][r.integers(3)]; m.join(at(lettuce(r, c) if kind == "leafy" else herb(r, c), [X + into * .145, y, z], r.uniform(0, 360), (0, 0, 0), r.uniform(.85, 1.12)))
    return m
def lettuce(r, c):
    m = Mesh()
    for i in range(13): m.join(blade(i * 2.399, .035 + .007 * i, .085 - .0035 * i + r.uniform(0, .015), .048, c))
    return m
def herb(r, c):
    m = Mesh()
    for i in range(13): m.join(blade(i * 2.399, r.uniform(.03, .08), r.uniform(.08, .20), .017, c, True))
    return m
def blade(a, out, up, wide, colour, thin=False):
    d = np.array([np.cos(a), 0, np.sin(a)]); p = curve(np.array([[0, 0, 0], d * out * .45 + [0, up * .7, 0], d * out + [0, up * (1 if thin else .82), 0]]), 4); s = np.cross([0, 1, 0], d); w = np.sin(np.linspace(.35, np.pi - .12, len(p))) ** .8 * wide; k = len(p); up_ = np.array([0, .25 * wide, 0])
    return Mesh().add(np.concatenate([p - s * w[:, None] + up_, p, p + s * w[:, None] + up_]), [[j, j + 1, j + 1 + k, j + k] for j in range(k - 1)] + [[j + k, j + 1 + k, j + 1 + 2 * k, j + 2 * k] for j in range(k - 1)], "leaf", colour, np.zeros((3 * k, 2)), 80)
def strip(x, z0, z1, y=2.75, wide=.10, along=2):
    """A straight light in the ceiling, along the room (2) or across it (0)."""
    m = Mesh(); L = z1 - z0; mid = (z0 + z1) / 2; at_ = lambda y_, o=0: [x + o, y_, mid] if along == 2 else [mid, y_, x + o]; size = lambda w, h, l: [w, h, l] if along == 2 else [l, h, w]
    for s in (-1, 1): m.join(box(at_(y - .016, s * (wide / 2 + .012)), size(.024, .032, L + .05), "solid", "#a9aba9", .004))
    a, b = wide / 2, L / 2; c = at_(y - .018); dx, dz = (a, b) if along == 2 else (b, a); return m.join(panel([c[0] - dx, c[1], c[2] - dz], [c[0] + dx, c[1], c[2] - dz], [c[0] + dx, c[1], c[2] + dz], [c[0] - dx, c[1], c[2] + dz], "tubes", "#fdf6ea"))
def lockers(z0, n, side, y0=.14, y1=2.02, wide=.62, colour="#b9bcb8", band="#c07a3c"):
    """Doors in the wall, side by side."""
    m = Mesh(); h = y1 - y0
    for i in range(n):
        d = Mesh(); d.join(at(face(wide - .03, h, .06, colour), [0, 0, .022])); d.join(tube([[a, b, .014] for a, b in ring((wide - .03) / 2, h / 2, .06, 6)], .010, "solid", "#83878a", 6, closed=True)); d.join(box([-(wide / 2 - .10), 0, .030], [.022, .26, .016], "metal", STEEL, .005, 2)); d.join(box([wide / 2 - .13, h / 2 - .12, .024], [.12, .05, .002], "solid", band if i % 3 == 0 else "#5d7375", 0))
        for k in range(4): d.join(box([.02, -h / 2 + .10 + k * .026, .0235], [wide * .5, .008, .002], "solid", "#6d7174", 0))
        m.join(at(d, [side * 3.4, (y0 + y1) / 2, z0 + (i + .5) * wide], -side * 90))
    return m
def readout(name, w, h, at_, turn):
    """A screen let into the wall."""
    m = Mesh(); m.join(at(face(w + .07, h + .07, .03, "#23272b"), [0, 0, .010])); m.join(tube([[a, b, .006] for a, b in ring(w / 2 + .035, h / 2 + .035, .03, 5)], .008, "solid", "#3a3f44", 6, closed=True)); a, b = w / 2, h / 2; m.join(panel([-a, -b, .012], [a, -b, .012], [a, b, .012], [-a, b, .012], "screen", "#ffffff", cell(name))); return Mesh().join(m, at_, turn)
def rail(x0, x1, y, z, turn=0):
    m = tube([[x0, 0, .05], [x1, 0, .05]], .015, "metal", STEEL, 10)
    for x in np.linspace(x0 + .06, x1 - .06, max(2, round((x1 - x0) / .9) + 1)): m.join(tube([[x, 0, 0], [x, 0, .05]], .010, "metal", STEEL, 8))
    return at(m, [0, y, z], turn) if not turn else at(m, z, turn)
CABIN = dict(half=2.20, low=.92, high=2.22); BRIDGE = dict(half=3.02, low=.78, high=2.42)
def fixed_cabin():
    w = "#c9cbc7"; m = Mesh(); m.join(ringed(*CABIN.values(), .52, w, thick=.045, colour="#a9adac")); m.join(eaves("#d5d6d2", "#9da2a2", .335, .75)); m.join(skirting(CABIN["half"], CABIN["low"], [(1.67, 2.83)], "#5c6267", .10)); m.join(hatch(2.25, colour="#aeb2b0", band="#c07a3c"))
    for x in (-1.9, 1.9): m.join(strip(x, -2.2, 3.2))
    m.join(lockers(1.55, 3, -1)); m.join(lockers(1.75, 2, 1)); m.join(seams(1, 0, (1.02,), "#a3a6a3", (-1.85, -.55, .75))); m.join(seams(-1, 0, (1.02,), "#4c5a60", (-1.85, -.55, .75)))
    m.join(readout("state", .62, .224, [3.4, 1.52, -1.55], -90)); m.join(picture("hills", .74, .52, [3.4, 1.55, -.30], -90, OAK)); m.join(picture("moon", .43, .62, [-3.4, 1.52, -1.15], 90, OAK)); m.join(picture("skyline", .90, .60, [-.40, 1.52, 3.6], 180, OAK)); m.join(picture("stones", .46, .46, [-1.55, 1.52, 3.6], 180))
    m.join(rail(-2.1, 2.1, .80, -2.6)); return m
def fixed_bridge():
    w = "#8f979a"; m = Mesh(); m.join(ringed(*BRIDGE.values(), .34, w, thick=.045, colour="#6a7174")); m.join(eaves("#9da5a7", "#5a6063", .335, .75)); m.join(skirting(BRIDGE["half"], BRIDGE["low"], [(-.57, .57)], "#33383c", .12)); m.join(hatch(0, w=1.02, colour="#8f9698", band="#c07a3c"))
    for x in (-1.02, 1.02): m.join(box([x, (BRIDGE["low"] + BRIDGE["high"]) / 2, -2.665], [.07, BRIDGE["high"] - BRIDGE["low"], .09], "solid", "#6a7174", .012, 2))
    for z in (-1.7, .2, 2.1): m.join(strip(z, -2.5, 2.5, along=0, wide=.07))
    for side in (-1, 1):
        m.join(readout("way", .98, .354, [side * 3.4, 1.62, -.55 * side - .35], -side * 90)); m.join(readout("state", .98, .354, [side * 3.4, 1.62, -.55 * side + .80], -side * 90)); m.join(box([side * 3.385, 1.0, .5], [.03, .05, 6.2], "metal", STEEL, .008)); m.join(seams(side, 0, (.55,), "#5a6063")); m.join(lockers(2.05, 2, side, colour="#8f9698"))
        for i in range(14): z = -1.55 + i * .16; m.join(box([side * 3.394, 1.22 + .05 * (i % 2), z], [.012, .030, .05], "solid", ["#7fb2a6", "#c9a06a", "#5d7375", "#c9683f", "#5d7375"][(i * 7 + (side > 0) * 2) % 5], .003))
        m.join(readout("state", .62, .224, [side * 1.45, 1.62, 3.6], 180)); m.join(rail(-.9, .9, None, [side * 2.05, 1.05, 3.6], 180))
    return m
def fixed_domebar():
    w = "#cdbfa6"; m = Mesh(); m.join(ringed(*DOME.values(), .42, w, colour="#6d4c35")); m.join(eaves("#d9ceb8", "#6d4c35")); m.join(skirting(DOME["half"], DOME["low"], [(1.65, 2.81)], "#3a2f28", .12)); m.join(hatch(2.23, colour="#4a6158", band="#d9a24a")); m.join(growing(1.45, 3.05, 1)); return m.join(behind_the_bar(False))
def helm(kind=0):
    """Where a ship is steered from: a desk that leans to whoever sits before it. Its front is +Z."""
    m = Mesh(); W = 1.70; dark, body = "#2b3034", "#8b9294"; m.join(box([0, .33, -.10], [W - .30, .60, .34], "solid", body, .03, 3)); m.join(box([0, .04, -.08], [W - .24, .08, .44], "solid", dark, .01, 2)); m.join(box([0, .70, .02], [W, .07, .66], "solid", body, .028, 3)); m.join(box([0, .735, .20], [W - .10, .012, .26], "solid", dark, .004))
    r = np.random.default_rng(3 + kind)
    for i in range(24): m.join(box([-.72 + (i % 12) * .131, .743, .14 + (i // 12) * .10], [.085 if i % 5 else .040, .010, .055], "solid", ["#7fb2a6", "#5d7375", "#4c5a60", "#c9a06a", "#4c5a60", "#c07a3c"][r.integers(6)], .004))
    for x, name, turn in ((-.55, "way" if kind == 0 else "state", 12), (0, "state" if kind == 0 else "way", 0), (.55, "way" if kind else "state", -12)): m.join(at(screen(.52, .188, name, .022), [x, .905, -.17 + .05 * abs(x)], turn, (-20, 0, 0))); m.join(tube([[x, .73, -.18], [x, .85, -.20]], .018, "solid", dark, 10))
    for x in (-.24, .24): m.join(tube(curve([[x, .74, .12], [x, .80, .13], [x, .845, .10]], 4), .011, "metal", STEEL, 10)); m.join(at(turned([[.004, 0], [.020, .004], [.024, .018], [.016, .034], [.001, .038]], "solid", "#c07a3c", 16), [x, .835, .10]))
    return m
def captain():
    """The captain's chair, on a foot of its own."""
    m = Mesh(); dark, hide = "#2b3034", "#5b3f33"; m.join(turned([[.02, 0], [.30, 0], [.31, .012], [.29, .030], [.09, .055], [.065, .09], [.06, .26], [.10, .30]], "metal", "#7d8488", 40, crease=40)); m.join(box([0, .315, 0], [.56, .06, .56], "solid", dark, .02, 3)); m.join(cushion([.58, .13, .58], "cloth", hide, .45, "#48322a", 20, .03, .004, .08), [0, .392, .02])
    lean = lambda p: p + np.stack([0 * p[:, 0], 0 * p[:, 0], -.16 * (p[:, 1] + .35) + .32 * p[:, 0] ** 2], 1); m.join(box([0, .82, -.285], [.60, .82, .10], "solid", dark, .045, 4, lean)); m.join(cushion([.50, .13, .52], "cloth", hide, .5, "#48322a", 18, .04, 0, .07, True), [0, .73, -.215], 0, (81, 0, 0)); m.join(cushion([.36, .11, .20], "cloth", hide, .6, "#48322a", 14, .05, 0, .05, True), [0, 1.10, -.275], 0, (80, 0, 0))
    for s in (-1, 1): m.join(box([s * .335, .50, -.02], [.05, .28, .34], "solid", dark, .018, 3)); m.join(box([s * .335, .655, .03], [.105, .045, .46], "cloth", hide, .02, 4)); m.join(box([s * .335, .680, .20], [.075, .010, .10], "solid", "#7fb2a6" if s > 0 else "#c9a06a", .003))
    return m
def starchart():
    """A round table with a chart of the stars in its top."""
    m = turned([[.02, 0], [.26, 0], [.27, .02], [.16, .05], [.11, .10], [.10, .62], [.16, .74], [.44, .80], [.50, .83], [.505, .87], [.485, .885], [.45, .885]], "solid", "#6a7174", 56, crease=40); m.join(turned([[.452, .880], [.444, .888], [.436, .882]], "metal", STEEL, 56)); n = 48; a = np.linspace(0, 2 * np.pi, n, endpoint=False); u0, v0, u1, v1 = CELLS["chart"]; k = .495
    p = np.stack([.44 * np.sin(a), np.full(n, .881), .44 * np.cos(a)], 1); uv = np.stack([(u0 + u1) / 2 + np.sin(a) * (u1 - u0) * k, (v0 + v1) / 2 - np.cos(a) * (v1 - v0) * k], 1); return m.add(np.concatenate([p, [[0, .881, 0]]]), [[n, i, (i + 1) % n] for i in range(n)], "screen", "#ffffff", np.concatenate([uv, [[(u0 + u1) / 2, (v0 + v1) / 2]]]))
def halo(x, z, r=.62, y=2.75):
    """A round light in the ceiling."""
    m = turned([[r + .055, y - .001], [r + .05, y - .034], [r + .035, y - .040], [r + .028, y - .036]], "solid", "#e9e6df", 64); m.join(turned([[r - .028, y - .036], [r - .035, y - .040], [r - .05, y - .034], [r - .055, y - .001]], "solid", "#e9e6df", 64)); m.join(turned([[r + .030, y - .034], [r - .030, y - .034]], "tubes", "#fff6e6", 64)); return Mesh().join(m, [x, 0, z])
DOME = dict(half=2.78, low=.52, high=2.40)
def fixed_dome():
    w = "#ddd7ca"; m = Mesh(); m.join(ringed(DOME["half"], DOME["low"], DOME["high"], .42, w)); m.join(eaves("#e9e5da", SHELL)); m.join(skirting(DOME["half"], DOME["low"], [(1.67, 2.83)], "#8d8a82", .09)); m.join(hatch(2.25)); m.join(halo(0, -.35))
    m.join(seams(1, 0, (1.02,), "#bdb6a7")); m.join(seams(-1, 0, (1.02,), "#a98f78")); m.join(growing(1.62, 3.02))
    m.join(picture("dunes", .82, .58, [3.4, 1.55, -.60], -90, OAK)); m.join(picture("circles", .50, .50, [3.4, 1.55, 2.45], -90)); m.join(picture("harbour", 1.05, .70, [-.40, 1.52, 3.6], 180, OAK)); m.join(picture("leaf", .40, .58, [-1.55, 1.52, 3.6], 180, OAK))
    for y in (2.02, ): m.join(tube([[-3.35, y, -.95], [-3.35, y, 1.25]], .016, "metal", STEEL, 10))   # a rail to hang things on, as every wall up there has
    for z in (-.80, .15, 1.10): m.join(tube([[-3.4, 2.02, z], [-3.35, 2.02, z]], .010, "metal", STEEL, 8))
    return m
def clock():
    m = at(turned([[.001, 0], [.150, 0], [.156, .005], [.156, .030], [.150, .035], [.146, .032], [.146, .020]], "solid", "#2c2b2a", 48), [0, 0, 0], 0, (90, 0, 0)); n = 40; a = np.linspace(0, 2 * np.pi, n, endpoint=False); u0, v0, u1, v1 = CELLS["clock"]; p = np.stack([.147 * np.sin(a), .147 * np.cos(a), np.full(n, .021)], 1); uv = np.stack([(u0 + u1) / 2 + np.sin(a) * (u1 - u0) / 2, (v0 + v1) / 2 + np.cos(a) * (v1 - v0) / 2], 1); m.add(np.concatenate([p, [[0, 0, .021]]]), [[n, (i + 1) % n, i] for i in range(n)], "art", "#ffffff", np.concatenate([uv, [[(u0 + u1) / 2, (v0 + v1) / 2]]])); return m
PANELS = [(-1.5, -1.4), (1.5, -1.4), (-1.5, 1.0), (1.5, 1.0)]
FIXED = {"living": fixed_living, "bedroom": fixed_bedroom, "cafe": fixed_cafe, "office": fixed_office, "dome": fixed_dome, "cabin": fixed_cabin, "bridge": fixed_bridge, "domebar": fixed_domebar}
MADE = {"block": lambda: block(1.90, .74, .43), "cube": lambda: block(.52, .66, .43), "sofa": sofa, "armchair": armchair, "pouf": pouf, "shelf": shelf, "bedside": bedside, "cafetable": lambda: cafe_table(0), "cafetableB": lambda: cafe_table(1), "cafetableC": lambda: cafe_table(2), "chair": chair, "bench": bench, "hanging": hanging, "counter": counter, "desk": lambda: desk(0), "deskB": lambda: desk(1), "officechair": office_chair, "cabinet": cabinet, "helm": lambda: helm(0), "helmB": lambda: helm(1), "captain": captain, "starchart": starchart}
