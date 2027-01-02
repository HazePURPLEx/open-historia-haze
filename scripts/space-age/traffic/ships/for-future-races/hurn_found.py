"""The Hurn's ships, put together out of the owner's own model of theirs (`demon`): short, broad and blunt, a horned head larger than any bridge over the bow. Black iron, fire in its cracks.
python hurn_found.py [great] ..."""
import found as F; from found import *
np.seterr(all="ignore"); mix = lambda a, b, w: a * (1 - np.clip(w, 0, 1)[..., None]) + b * np.clip(w, 0, 1)[..., None]
OUT = sys.argv[sys.argv.index("to") + 1] if "to" in sys.argv else FILES
def burnt(sheet, fire=.55, grain=1.0):
    """The owner's pictures, blacker: iron with scale and rust upon it, and less of the fire, redder at its edge."""
    c, m, f = sheet; n = c.shape[0]; y, x = np.mgrid[0:n, 0:n] / 2048 * grain; big = lambda s, o, q: noise(np.stack([x.ravel() * s, y.ravel() * s, np.zeros(n * n)], 1), 1, o, q).reshape(n, n); fine, cloud = big(190, 4, 3), big(26, 4, 5); shine = np.clip((m[..., 0] - .5) * 2, 0, 1); much = c.mean(-1); k = np.clip(much / np.median(much[much > .01]), .15, 2.6)
    out = np.array([.030, .029, .031]) * k[..., None] * (1 + (fine - .5) * .9)[..., None]; out = mix(out, np.array([.075, .026, .012]) * k[..., None], (cloud - .52) * 3.2); out = mix(out, np.array([.20, .20, .21]), np.clip((fine - .68) * 6, 0, 1) * np.clip(k - 1, 0, 1)); out = mix(out, np.array([1., .24, .035]), shine * fire * 1.6)
    # (Beaten iron: dents and ridges, seams between its scales, and in some of them the fire.)
    ridge, seam = 1 - np.abs(2 * big(80, 4, 21) - 1), np.clip(1 - np.abs(big(34, 4, 31) - .5) / .014, 0, 1); high = gaussian_filter(.5 * ridge ** 2 + .4 * fine - .8 * seam, .7); w = faced(high * (1 - shine), 4.2); out = out * np.clip(.5 + .8 * ridge ** 2 - .7 * seam, .12, 1.4)[..., None]; hot = seam * np.clip((cloud - .60) * 7, 0, 1); out = mix(out, np.array([1., .17, .02]), hot); shine = np.maximum(shine, hot * .7); f = np.stack([np.clip(f[..., 0] + w[..., 0] - .5, 0, 1), np.clip(f[..., 1] + w[..., 1] - .5, 0, 1), f[..., 2] * (.45 + .55 * w[..., 2])], -1).astype(np.float32)
    return [out.astype(np.float32), np.stack([shine * fire, np.clip(.42 + (cloud - .5) * .6 + .2 * (fine - .5), .2, .95), .5 * (1 - shine)], -1).astype(np.float32), f]
def pieces(size):
    p = read("demon"); hull = closed(cut(p, lambda q: (q[:, 1] < 22) & ((q[:, 2] < 7.5) | (q[:, 1] < -52))), lambda q: (q[:, 1] > 18) | (q[:, 2] > 5), .12); head = cut(p, lambda q: (q[:, 2] > 3) & (np.abs(q[:, 0]) < 17) & (q[:, 1] > -52) & (q[:, 1] < -8)); bow = cut(p, lambda q: q[:, 1] > 20); return p, hull, head, bow, burnt(pictures("demon", size))
def written(key, parts, metres, sheet, half=False, fires=(), glow=4, reach=6, long=None):
    whole = joined(parts); v = whole["near"][0]; lo, hi = v.min(0), v.max(0); m = (lo + hi) / 2 * (0, 1, 1); k = metres / (hi[1] - lo[1]); whole = put(whole, -m * k, k); three = list(sheet)
    if half: three[1] = three[1][::2, ::2]
    rows = [(s * x * k, (y - m[1]) * k, (z - m[2]) * k, r * k) for x, y, z, r in fires for s in ((-1, 1) if x else (1,))]; save(key, whole, three, metres, OUT, engines=rows, tint=(1, .25, .08), folder=OUT, reach=reach, smooth=True, glow=2.2, lights=[(0, min(q[1] for q in rows) - glow, 0, glow, (1, .3, .08))] if rows else [])
MOUTHS = ((13.6, -84.6, -7.9, 5.1), (27.7, -71, -9.6, 4.1))
def great():
    p, hull, head, bow, sheet = pieces(2048); at = lambda q, a, s, t=(0, 0, 0), o=(0, 0, 0): put(q, a, s, t, about=o); parts = [at(finer(hull), (0, 0, 0), (3.0, 2.6, 3.4))]
    # (The horned head over the bow; under it the bow itself, short, turned down like tusks, twice to either side.)
    parts.append(at(finer(head), (0, 60, 26), (5.6, 3.6, 7.2), (-8, 0, 0), (0, -30, 5)))
    for x, z, k, a in ((34, -26, 2.4, 6), (66, -14, 2.0, 12)): parts.append(both(at(bow, (x, 40, z), (k, k * .85, k * 1.3), (-16, 0, a), (0, 22, -8))))
    for y, k in ((-60, 3.6), (-150, 2.9)): parts.append(at(head, (0, y, 30), (k, k * .8, k * 1.1), (0, 0, 0), (0, -30, 5)))
    written("hurn-great", parts, 400, sheet, True, [(x * 3, y * 2.6, z * 3.4, r * 2.9) for x, y, z, r in MOUTHS], 16, 24)
def warden():
    """Who watches: a horned head with a hull behind it."""
    p, hull, head, bow, sheet = pieces(1024); parts = [put(hull, (0, -6, -3), (.62, .40, .62)), put(head, (0, 6, 3), (1.05, .85, 1.25), (-6, 0, 0), about=(0, -30, 5)), both(put(bow, (7, 6, -5), (.62, .5, .7), (-10, 0, 5), about=(0, 22, -8)))]; written("hurn-warden", parts, 41, sheet, False, [(x * .62, y * .40 - 6, z * .62 - 3, r * .5) for x, y, z, r in MOUTHS], 4, 5)
def hauler():
    """What carries: two hulls side by side, slag and ore in iron blocks between them."""
    p, hull, head, bow, sheet = pieces(1024); block = closed(cut(p, lambda q: (np.abs(q[:, 0]) < 20) & (q[:, 1] > -62) & (q[:, 1] < -12) & (q[:, 2] < 7)), lambda q: np.abs(q[:, 1] + 37) > 23, .05); parts = [both(put(hull, (8.6, 0, 0), (.21, .95, .66))), put(head, (0, 14, 6), (.86, .7, 1.05), about=(0, -30, 5)), both(put(bow, (7.5, 22, -2), (.42, .45, .8), (-12, 0, 3), about=(0, 22, -8)))]
    for i in range(3): parts.append(put(block, (0, -4 - 24 * i, 1), (.42, .44, .85), (0, 0, 0), about=(0, -37, -5)))
    written("hurn-hauler", parts, 118, sheet, False, [(8.6 + x * .21 * s, y * .95, z * .66, r * .42) for x, y, z, r in MOUTHS[:1] for s in (-1, 1)], 6, 9)
def hall():
    """What takes them from place to place: a high hull with a row of horned heads."""
    p, hull, head, bow, sheet = pieces(1024); parts = [put(hull, (0, 0, 0), (.42, .62, .95)), both(put(bow, (5, 14, -5), (.5, .4, .8), (-12, 0, 4), about=(0, 22, -8)))]
    for i in range(3): k = 1 - .16 * i; parts.append(put(head, (0, 8 - 24 * i, 2.5), (.72 * k, .62 * k, 1.0 * k), about=(0, -30, 5)))
    written("hurn-hall", parts, 66, sheet, False, [(x * .42, y * .62, z * .95, r * .45) for x, y, z, r in MOUTHS], 5, 6)
def spark():
    """The smallest: a head with fire behind it."""
    p, hull, head, bow, sheet = pieces(512); parts = [put(head, (0, 0, -1), (.62, .62, .72), about=(0, -30, 5)), put(hull, (0, -7, 0), (.32, .16, .34)), both(put(bow, (3, -4, -1), (.4, .26, .45), (-8, 0, 4), about=(0, 22, -8)))]; written("hurn-spark", parts, 22, sheet, False, [(x * .32, y * .16 - 7, z * .34, r * .3) for x, y, z, r in MOUTHS], 2, 3)
def quay_():
    """Their dock: hulls on end, one upon the other, a horned head to either side at every height, and at each berth two bows laid flat to carry what comes."""
    p, hull, head, bow, sheet = pieces(2048); up = lambda q, z, size, round_, s=1: put(put(q, size=size, turn=(90 * s, 0, 0), about=(0, -32, -8)), (0, 0, z), 1, (0, 0, round_)); tower = []
    for i in range(4): z = -114 + 76 * i; tower.append(up(hull, z, (.42, .86, .95), 180 * (i % 2), 1 if i > 1 else -1))
    for i in range(5):
        z = -128 + 64 * i; k = 1.5 + .35 * abs(i - 2) / 2
        for s in (-1, 1): tower.append(put(put(head, about=(0, -30, 5), size=(.46 * k, .8 * k, 1.1 * k)), (13 * s, 0, z), 1, (0, 0, -90 * s)))
    def berth(n): return [both(put(bow, (10, 6, -29), (.92, 1.0, .6), (0, 0, 14), about=(0, 20, -8))), put(bow, (0, 4, -32), (1.1, 1.1, .8), about=(0, 20, -8))]
    save_quay("hurn-quay", F.quay(tower, berth), [q[::2, ::2] if i == 1 else q for i, q in enumerate(sheet)], OUT, (1, .34, .09))
MADE = {"great": great, "warden": warden, "hauler": hauler, "hall": hall, "spark": spark, "quay": quay_}
if __name__ == "__main__":
    for name, make in MADE.items():
        if name in sys.argv or not any(q in sys.argv for q in MADE): make()
