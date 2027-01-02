"""The Naiun's ships, put together out of the owner's own model of theirs (`leviathan`): its plated body one length behind the other, its great curved arms laid back along it as fins, its eye shut. Water at night, mauve where light strikes it, a cold blue light inside that shows only in the seams.
python naiun_found.py [great] [orca] [whale] [squid] [lantern]"""
import found as F; from found import *
np.seterr(all="ignore"); mix = lambda a, b, w: a * (1 - np.clip(w, 0, 1)[..., None]) + b * np.clip(w, 0, 1)[..., None]
DEEP, WATER, MAUVE, LIGHT = (np.array(q) for q in ((.0035, .0060, .0105), (.016, .045, .072), (.110, .056, .120), (.10, .52, 1.0)))
OUT = sys.argv[sys.argv.index("to") + 1] if "to" in sys.argv else FILES
def sunk(sheet, grain=1.0):
    """The owner's pictures of it, darker: wet plates with growth and scratches, and less light, bluer."""
    c, m, f = sheet; n = c.shape[0]; y, x = np.mgrid[0:n, 0:n] / 2048 * grain; big = lambda s, o, q: noise(np.stack([x.ravel() * s, y.ravel() * s, np.zeros(n * n)], 1), 1, o, q).reshape(n, n); fine, cloud, line = big(170, 4, 3), big(24, 4, 5), np.clip(1 - np.abs(big(75, 3, 11) - .5) / .022, 0, 1)
    shine = np.clip((m[..., 0] - .35) * 2.2, 0, 1); red = np.clip((c[..., 0] - c[..., 1]) / (c.max(-1) + 1e-4) * 2.4 + .15, 0, 1); much = np.minimum(c.mean(-1), .5); k = much / np.median(much[much > .02]); out = mix(WATER * np.ones((n, n, 1)), MAUVE, red) * np.clip(k, .2, 2.4)[..., None]; out = mix(out, DEEP, (.8 - k) * 1.3 + (cloud - .5) * 1.4 + line * .5); out = out * (1 + (fine - .5) * .9)[..., None]; out = mix(out, np.array([.16, .17, .18]), np.clip((fine - .70) * 5, 0, 1) * np.clip((cloud - .52) * 5, 0, 1) * .6); out = mix(out, LIGHT * .8, shine)
    w = faced(gaussian_filter(.6 * fine - .6 * line, .7) * (1 - shine), 2.6); return [out.astype(np.float32), np.stack([shine * .75, np.clip(.20 + (cloud - .42) * .55 + .25 * line + .2 * np.clip(fine - .6, 0, 1), .10, .85), .22 + 0 * k], -1).astype(np.float32), np.stack([np.clip(f[..., 0] + w[..., 0] - .5, 0, 1), np.clip(f[..., 1] + w[..., 1] - .5, 0, 1), f[..., 2] * (.55 + .45 * w[..., 2])], -1).astype(np.float32)]
def shut(p, m):
    """Its eye shut: what lies there takes the colour of the plate above it."""
    out = {}
    for name, (v, n, uv, f) in p.items():
        c = v[f].mean(1); q = uv[f].mean(1); lit = m[np.clip((q[:, 1] * m.shape[0]).astype(int), 0, m.shape[0] - 1), np.clip((q[:, 0] * m.shape[1]).astype(int), 0, m.shape[1] - 1)] > .3; eye = (np.abs(c[:, 0]) < 1.5) & (c[:, 1] > 8.4) & (c[:, 1] < 10.4) & (c[:, 2] > .5) & (c[:, 2] < 3.15) & (lit | (n[f].mean(1)[:, 1] > .2)); plate = np.argmin(np.linalg.norm(c - (0.9, 8, 3.6), axis=1)); at = uv[f[plate]].mean(0); w = np.unique(f[eye]); new = np.arange(len(w)) + len(v); back = np.full(len(v), -1); back[w] = new; g = f.copy(); g[eye] = back[g[eye]]; q = v[w]; out[name] = (np.concatenate([v, q]), np.concatenate([n, n[w]]), np.concatenate([uv, np.clip(at + (q[:, [0, 2]] - (0, 2)) * .003, 0, 1)]), g)
    return out
def pieces(size, stuff=0):
    """Body, right arm (its root at 0, lying straight behind), tail, on the sheet; the sheet."""
    old = pictures("leviathan", size); p = shut(read("leviathan"), old[1][..., 0]); arm = closed(cut(p, lambda q: q[:, 0] > 5.6), lambda q: q[:, 0] < 6.6); body = closed(cut(p, lambda q: np.abs(q[:, 0]) < 6.2), lambda q: np.abs(q[:, 0]) > 5.2)
    return p, body, put(arm, (0, 0, 0), about=(5.8, -1.5, 1.5)), sunk(old)
def fin(arm, root, size, back, roll=0, up=0):
    """An arm as a fin: `size` (long, broad, thick) times what it was, swept `back`; and its fellow."""
    # (It hangs down as it is: first it is laid out flat.)
    flat = put(arm, turn=(0, -38, 0)); return both(put(put(flat, size=(size[0], size[1], size[2])), root, 1, (roll, up, -back)))
def cord(line, thick, spot): return tube(line, lambda t: (thick * (1 - .8 * t) + .02,) * 2, spot, .02, 1, 7, 40, far=False)
def written(key, parts, metres, sheet, half=False, fires=(), glow=4, reach=6):
    whole = joined(parts); v = whole["near"][0]; lo, hi = v.min(0), v.max(0); m = (lo + hi) / 2 * (0, 1, 1); k = metres / (hi[1] - lo[1]); whole = put(whole, -m * k, k); three = list(sheet)
    if half: three[1] = three[1][::2, ::2]
    rows = [(s * x * k, (y - m[1]) * k, (z - m[2]) * k, r * k) for x, y, z, r in fires for s in ((-1, 1) if x else (1,))]; save(key, whole, three, metres, OUT, engines=rows, tint=(.35, .68, 1), folder=OUT, reach=reach, lights=[(0, min(q[1] for q in rows) - glow, 0, glow, (.3, .6, 1))] if rows else [])
def great():
    p, body, arm, sheet = pieces(2048); mid = closed(cut(body, lambda q: (q[:, 1] < 6.2) & (q[:, 1] > -9)), lambda q: (q[:, 1] > 5) | (q[:, 1] < -8)); parts = [put(finer(body), (0, 70, 0), (4.6, 9.4, 4.6))]; fine = finer(arm)
    for i in range(4): t = i / 3; k = 1 - .20 * i; parts.append(put(mid, (0, 8 - 58 * i, 1 - 2 * t), (4.3 * k, 6.6, 4.3 * k)))
    for i in range(5): k = 1 - .15 * i; parts.append(fin(fine if i < 2 else arm, (19 * (1 - .1 * i), 92 - 48 * i, 2 - 2 * i), (15 * k, 7.0 * k, 7 * k), 62 + 3 * i, 12 - 3 * i, -4 + 5 * i))
    for i in range(3): k = 1 - .2 * i; parts.append(fin(arm, (12, 40 - 60 * i, -13), (9 * k, 5 * k, 5 * k), 74, -20, 30))
    written("naiun-great", parts, 440, sheet, True, [(0, -206, 0, 7)], 14, 24)
def orca():
    p, body, arm, sheet = pieces(1024); parts = [put(body, (0, 0, 0), (.95, 1.35, .95)), fin(arm, (4.8, 1.5, 1), (2.1, 1.3, 1.2), 60, 8, -2), fin(arm, (4, -4, -1.5), (1.4, 1.0, 1), 70, -14, 22)]
    written("naiun-orca", parts, 44, sheet, False, [(0, -8.5, .2, .9), (2.9, -8, 0, .6)], 4, 5)
def whale():
    """What carries: three lengths of body one behind the other, broad, with holds that hang full below it."""
    p, body, arm, sheet = pieces(1024); mid = closed(cut(body, lambda q: (q[:, 1] < 6.2) & (q[:, 1] > -9)), lambda q: (q[:, 1] > 5) | (q[:, 1] < -8)); low = closed(cut(mid, lambda q: q[:, 2] < 1), lambda q: q[:, 2] > .3, .1); parts = [put(body, (0, 34, 0), (1.9, 2.4, 1.6))]
    for i in range(3): k = 1 - .13 * i; parts.append(put(mid, (0, 14 - 21 * i, 0), (2.0 * k, 2.2, 1.7 * k))); parts.append(put(low, (0, 24 - 21 * i, -3.5), (1.75 * k, 1.5, 2.3 * k)))
    parts += [fin(arm, (6.5, 38, .5), (2.6, 1.2, 1.6), 86, 10, 2), fin(arm, (6, 6, 0), (2.2, 1.1, 1.4), 86, 10, 3), fin(arm, (5, -20, 0), (1.7, .9, 1.2), 86, 10, 4)]
    written("naiun-whale", parts, 125, sheet, False, [(0, -46, 1, 1.8), (4, -45, .5, 1.1)], 6, 9)
def squid():
    """What takes them from place to place: a spindle, its arms shut about it."""
    p, body, arm, sheet = pieces(1024); parts = [put(body, (0, 0, 0), (.95, 2.3, .95)), fin(arm, (3.6, 14, .6), (2.6, .9, 1.1), 82, 14, -3), fin(arm, (3, 2, -1.6), (2.2, .8, 1), 84, -30, 8)]
    written("naiun-squid", parts, 68, sheet, False, [(0, -15, .2, 1), (2.7, -14, 0, .7)], 4, 6)
def lantern():
    """The smallest: a dart."""
    p, body, arm, sheet = pieces(512); parts = [put(body, (0, 0, 0), (.62, 1.5, .62)), fin(arm, (2.8, 3, .4), (1.2, .8, .8), 66, 8, 2)]
    written("naiun-lantern", parts, 26, sheet, False, [(0, -10, .2, .8)], 2, 3)
def reef():
    """Their quay: one long plated body that hangs upright in the dark, and arms that reach out under whatever comes."""
    p, body, arm, sheet = pieces(2048); mid = closed(cut(body, lambda q: (q[:, 1] < 6.2) & (q[:, 1] > -9)), lambda q: (q[:, 1] > 5) | (q[:, 1] < -8)); up = lambda q, z, size, round_, s=1: put(put(q, size=size, turn=(90 * s, 0, 0)), (0, 0, z), 1, (0, 0, round_)); tower = [up(body, 122, (1.5, 3.4, 1.7), 0), up(body, -122, (1.5, 3.4, 1.7), 180, -1)]
    for i in range(6): z = -85 + 34 * i; tower.append(up(body, z, (1.55, 2.5, 1.6), 180 * (i % 2), 1 if i > 2 else -1))
    flat = put(arm, turn=(0, -38, 0))
    for s in (-1, 1): [tower.append(put(put(flat, size=(5.2, 4, 3.6), turn=(0, -78 * s, 0)), (7 * math.cos(a), 7 * math.sin(a), 112 * s), 1, (0, 0, math.degrees(a)))) for a in (.2, 1.45, 2.94, 4.4, 5.3)]
    def berth(n): return [q for x, y, k, a in ((5, 8, 4.6, 68), (4, 6, 5.0, 90), (6, 12, 3.6, 40)) for q in (lambda f: (f, mirror(f)))(put(put(flat, size=(k, k * .8, k * .7)), (x, y, -27), 1, (0, -5, a)))] + [put(mid, (0, 14, -30), (.9, 1.5, .8))]
    save_quay("naiun-reef", quay(tower, berth), [q[::2, ::2] if i == 1 else q for i, q in enumerate(sheet)], OUT, (.3, .65, 1))
MADE = {"reef": reef, "great": great, "orca": orca, "whale": whale, "squid": squid, "lantern": lantern}
for name, make in MADE.items():
    if name in sys.argv or not any(q in sys.argv for q in MADE): make()
