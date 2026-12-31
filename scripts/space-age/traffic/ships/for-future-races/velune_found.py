"""The Velune's ships, put together out of the owner's own model of theirs (`glasswing`): its body made long, its wings laid back along it as long sails with ribs, one over the other. Old ivory, deep lavender, plum in the shade; light only in small windows and where the ribs spring.
python velune_found.py [great] [guard] [barge] [lamp] [moth]"""
import found as F; from found import *
np.seterr(all="ignore"); mix = lambda a, b, w: a * (1 - np.clip(w, 0, 1)[..., None]) + b * np.clip(w, 0, 1)[..., None]
IVORY, LAVENDER, PLUM, SMOKE, LAMP = (np.array(q) for q in ((.74, .67, .55), (.40, .345, .53), (.060, .044, .085), (.55, .485, .465), (1., .50, .15)))
OUT = sys.argv[sys.argv.index("to") + 1] if "to" in sys.argv else FILES
def aged(sheet, grain=1.0):
    """The owner's pictures of its body in deeper colours: ivory that has aged, lavender, plum in what lies deep, with fine lines and stains."""
    c, m, f = sheet; n = c.shape[0]; y, x = np.mgrid[0:n, 0:n] / 2048 * grain; big = lambda s, o, q: noise(np.stack([x.ravel() * s, y.ravel() * s, np.zeros(n * n)], 1), 1, o, q).reshape(n, n)
    most, least = c.max(-1), c.min(-1); blue = np.clip((c[..., 2] - c[..., 1]) / (most + 1e-4) * 3.2, 0, 1); much = c.mean(-1); k = much / np.median(much[much > .1]); fine, cloud, line = big(160, 4, 3), big(20, 4, 5), np.clip(1 - np.abs(big(60, 3, 11) - .5) / .02, 0, 1)
    out = mix(IVORY * np.ones((n, n, 1)), LAVENDER, blue * 1.05) * np.clip(k, .25, 1.4)[..., None] ** 1.2; out = mix(out, PLUM, (.62 - k) * 1.8 + line * .45); out = out * (1 + (fine - .5) * .6)[..., None]; shine = np.clip(m[..., 0] * 1.5, 0, 1); out = mix(out, LAMP * .7, shine)
    high = gaussian_filter(.5 * fine - .6 * line, .7); w = faced(high * (1 - shine), 2.4); face = np.stack([np.clip(f[..., 0] + w[..., 0] - .5, 0, 1), np.clip(f[..., 1] + w[..., 1] - .5, 0, 1), f[..., 2] * (.55 + .45 * w[..., 2])], -1)
    return [out.astype(np.float32), np.stack([shine * .55, np.clip(.36 + (cloud - .5) * .5 + .2 * line - .1 * blue, .16, .9), .10 + 0 * k], -1).astype(np.float32), face.astype(np.float32)]
def wing_of(p, old, high, wide):
    """The upper wing on the right by itself: its root at 0, its tip at x = 1, its front edge ahead, flat; and what is painted on it, on a picture of its own (`wide` along it, `high` across), with its ribs where the owner's stand."""
    p = cut(p, lambda q: (q[:, 0] > 15.5) & (q[:, 2] > 1)); v = p["near"][0]; c = v[p["near"][3]].mean(1); m = c.mean(0); _, e = np.linalg.eigh(np.cov((c - m).T)); L = e[:, 2] * np.sign(e[0, 2]); D = e[:, 1] * np.sign(e[1, 1]); D = unit(D - L * (D @ L)); U = np.cross(L, D); M = np.stack([L, D, U]); q = (v - m) @ M.T; lo, hi = q.min(0), q.max(0); k = 1 / (hi[0] - lo[0]); at = np.array([lo[0], 0, 0]); size = (hi[1] - lo[1]) * k; mid = (hi[1] + lo[1]) / 2 * k; out = {}
    for name, (v, n, uv, f) in p.items(): w = ((v - m) @ M.T - at) * k - (0, mid, 0); out[name] = (w, n @ M.T, np.stack([np.clip(w[:, 0], 0, 1), np.clip(.5 - w[:, 1] / size, 0, 1)], 1), f)
    # How high its ribs stand, and what colour the owner's wing has there, from above.
    v, n, uv, f = p["near"]; w, _, own, f = out["near"]; H, W = high // 2, wide // 2; top = np.full((H, W), -9.); tint = np.zeros((H, W)); a = old[0].mean(-1); P = own[f] * (W - 1, H - 1)
    for i in range(len(f)):
        x0, y0 = np.floor(P[i].min(0)).astype(int); x1, y1 = np.ceil(P[i].max(0)).astype(int); X, Y = np.meshgrid(np.arange(x0, min(W, x1 + 1)), np.arange(y0, min(H, y1 + 1))); (ax, ay), (bx, by), (cx, cy) = P[i]; d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(d) < 1e-6: continue
        s = ((X - ax) * (cy - ay) - (cx - ax) * (Y - ay)) / d; t = ((bx - ax) * (Y - ay) - (X - ax) * (by - ay)) / d; r = 1 - s - t; ok = (s >= -.01) & (t >= -.01) & (r >= -.01); z = r * w[f[i, 0], 2] + s * w[f[i, 1], 2] + t * w[f[i, 2], 2]; ok &= z > top[Y, X]; uv_ = r[..., None] * uv[f[i, 0]] + s[..., None] * uv[f[i, 1]] + t[..., None] * uv[f[i, 2]]; g = a[np.clip((uv_[..., 1] * a.shape[0]).astype(int), 0, a.shape[0] - 1), np.clip((uv_[..., 0] * a.shape[1]).astype(int), 0, a.shape[1] - 1)]; top[Y[ok], X[ok]] = z[ok]; tint[Y[ok], X[ok]] = g[ok]
    there = top > -5; top = np.where(there, top, np.median(top[there])); low = gaussian_filter(top, H / 14); rib = np.clip((top - low) / .006, 0, 1); rib = zoom(rib, 2, order=1); tint = zoom(tint, 2, order=1); H, W = rib.shape; y, x = np.mgrid[0:H, 0:W]; x = x / W; y = (y / H - .5)
    # The sail between its ribs: fine threads that spread from its root, crossed by finer ones, thin and dark where it is stretched, worn at its edge; small windows stand along the ribs near the root.
    a = np.arctan2(y * size, x + .12); r = np.hypot(x + .12, y * size); big = lambda A, B, o, q: noise(np.stack([A.ravel(), B.ravel(), np.zeros(H * W)], 1), 1, o, q).reshape(H, W); thread = np.abs(np.sin(a * 210 + big(r * 5, a * 9, 3, 2) * 5)); cross = np.abs(np.sin(r * 150 + big(a * 14, r * 6, 3, 4) * 7)); cloud, fine = big(r * 7, a * 16, 4, 6), big(r * 40, a * 90, 3, 8)
    near_rib = np.clip(gaussian_filter(rib, H / 60) * 2.2, 0, 1); high_ = .35 * (1 - thread) ** 3 + .22 * (1 - cross) ** 4 + 1.0 * gaussian_filter(rib, 1.5) + .12 * fine; c = SMOKE * (.75 + .5 * cloud)[..., None]; c = mix(c, LAVENDER, (cloud - .5) * 2.2); c = mix(c, PLUM, near_rib * .45 * (1 - rib) + (.25 - thread) * .5); c = mix(c, IVORY * .9, (1 - thread) ** 4 * .4 + (1 - cross) ** 6 * .3); c = mix(c, IVORY * (.6 + .7 * fine)[..., None], rib * 1.4); c = mix(c, np.array([1., .74, .46]) * .7, np.clip(.62 - x, 0, 1) * 1.1 * (1 - near_rib) * cloud)
    lit = np.zeros((H, W)); dice = np.random.default_rng(8); edge = (gaussian_filter(rib, 3) > .16) & (rib < .2) & (x > .10) & (x < .74); ys, xs = np.nonzero(edge[::14, ::9]); [lit.__setitem__((slice(i * 14, i * 14 + 3), slice(j * 9, j * 9 + 4)), dice.uniform(.5, 1)) for i, j in zip(ys, xs) if dice.random() < .30 * (1 - j * 9 / W)]; c = mix(c, LAMP, lit)
    return out, [c.astype(np.float32), np.stack([lit * .8 + (.05 + np.clip(.62 - x, 0, 1) * .42) * (1 - near_rib) * (.4 + cloud), np.clip(.34 + .3 * fine + (cloud - .5) * .4 - .06 * rib, .16, .9), .16 * (1 - rib)], -1).astype(np.float32), faced(gaussian_filter(high_, .8), 3.0).astype(np.float32)], size
def made(size, high, wide):
    """What all of them are made of: body and wing on one sheet, and the sheet."""
    p = read("glasswing"); old = pictures("glasswing", size); wing, sail, across = wing_of(p, old, high, wide); W, H = size + (wide if wide > high * 1.01 else high), size; body = put(closed(cut(p, lambda q: np.abs(q[:, 0]) < 11.6), lambda q: np.abs(q[:, 0]) > 10), (0, 0, 13.5)); sheet = [np.zeros((size, size + wide, 3), np.float32), np.tile(np.array([0, .6, 0], np.float32), (size, size + wide, 1)), np.tile(np.array([.5, .5, 1], np.float32), (size, size + wide, 1))]
    for a, one, two in zip(sheet, aged(old), sail): a[:, :size] = one; a[:high, size:] = two
    W = size + wide; return on_sheet(body, (0, 0, size / W, 1)), on_sheet(wing, (size / W, 0, wide / W, high / size)), sheet
def laid(wing, root, long, broad, back, droop=0, roll=0, thick=None, bow=0):
    """A wing with its root at `root`, `long` metres, `broad` times as broad as it was, swept `back` (0 straight out, 90 straight behind), and its fellow on the left."""
    p = put(wing, (0, 0, 0), (long, long * broad, thick or long * .5)); p = bent(p, lambda v: v + np.stack([0 * v[:, 0], -bow * (v[:, 0] / long) ** 2, 0 * v[:, 0]], 1)) if bow else p
    return both(put(p, root, 1, (roll, droop, -back)))
def written(key, parts, metres, sheet, half=False, fires=(), glow=4, reach=6, tint=(1, .62, .28)):
    whole = joined(parts); v = whole["near"][0]; lo, hi = v.min(0), v.max(0); m = (lo + hi) / 2 * (0, 1, 1); k = metres / (hi[1] - lo[1]); whole = put(whole, -m * k, k); three = list(sheet)
    if half: three[1] = three[1][::2, ::2]
    rows = [(s * x * k, (y - m[1]) * k, (z - m[2]) * k, r * k) for x, y, z, r in fires for s in ((-1, 1) if x else (1,))]; save(key, whole, three, metres, OUT, engines=rows, tint=tint, folder=OUT, reach=reach, lights=[(0, min(q[1] for q in rows) - glow, 0, glow, (1, .6, .3))] if rows else [])
def great():
    body, wing, sheet = made(2048, 1024, 2048); fine = finer(wing); parts = [put(finer(body), (0, 40, 0), (1.9, 5.6, 1.5))]
    for i in range(5): t = i / 4; parts.append(laid(fine, (13 - 3 * t, 120 - 58 * i, 12 - 5.5 * i), 250 - 24 * i, .42, 74 + 3 * t, -8 + .5 * i, 16, 40))
    for i in range(3): parts.append(laid(fine, (12, 60 - 70 * i, -12), 190 - 26 * i, .40, 77, 16, -10, 34))
    written("velune-great", parts, 440, sheet, True, [(0, -80, -4, 9), (10, -70, 2, 6)], 14, 24)
def guard():
    body, wing, sheet = made(1024, 512, 1024); parts = [put(body, (0, 4, 0), (.62, 1.15, .62)), laid(wing, (5, 8, 2.5), 58, .42, 66, -5, 8, 14), laid(wing, (5, -2, -3), 44, .40, 72, 14, -8, 10)]
    written("velune-guard", parts, 46, sheet, False, [(0, -17, -2.2, 1.7)], 4, 5)
def barge():
    """What carries: a long body under two folded wings, with cocoons of freight in two rows below it."""
    body, wing, sheet = made(1024, 512, 1024); sail = (.5, 0, .5, .5); parts = [put(body, (0, 10, 3), (.62, 1.75, .62)), laid(wing, (4, 40, 7), 96, .30, 84, -2, 34, 26), laid(wing, (5, 24, 2), 84, .30, 83, 4, 8, 22)]
    for i in range(5): k = 1 - .10 * i; y = 24 - 14.5 * i; parts.append(both(tube([(4.9, y - 8.5, -5.6), (5.2, y, -7.2), (4.9, y + 8.5, -5.6)], lambda t, k=k: (3.6 * k * math.sin(math.pi * min(1, max(0, t))) ** .7 + .02, 3.4 * k * math.sin(math.pi * min(1, max(0, t))) ** .7 + .02), sail, 1 / 17.2, 4, 28, 30, lambda v, n, k=k: .22 * k * np.cos(np.arctan2(v[:, 2] + 6.6, v[:, 0] - 5.1) * 9))))
    written("velune-barge", parts, 101, sheet, False, [(0, -26, 2, 2.4)], 5, 8)
def lamp():
    """What takes them from place to place: slim, its wings shut along its back."""
    body, wing, sheet = made(1024, 512, 1024); parts = [put(body, (0, 6, 0), (.55, 1.25, .60)), laid(wing, (3.4, 20, 4.5), 62, .28, 82, -5, 42, 20), laid(wing, (4.4, 6, 0), 52, .28, 80, 5, 4, 16)]
    written("velune-lamp", parts, 61, sheet, False, [(0, -17, -2, 1.8)], 4, 5)
def moth():
    """The smallest: one's own."""
    body, wing, sheet = made(512, 256, 512); parts = [put(body, (0, 0, 0), (.7, 1, .7)), laid(wing, (5, 8, 3), 46, .5, 52, -8, 14, 8), laid(wing, (5, 0, -3), 36, .5, 60, 14, -10, 6)]
    written("velune-moth", parts, 17, sheet, False, [(0, -17, -2.4, 1.9)], 1.5, 2)
def candle():
    """Their quay: long bodies end to end that stand upright among folded wings, and at each berth two wings spread flat to land on."""
    body, wing, sheet = made(2048, 1024, 2048); up = lambda q, z, size, round_, s=1: put(put(q, size=size, turn=(90 * s, 0, 0)), (0, 0, z), 1, (0, 0, round_)); tower = [up(body, 100, (.85, 2.5, .85), 0), up(body, -100, (.85, 2.5, .85), 180, -1), up(body, 0, (.8, 2.2, .8), 90), up(body, 10, (.8, -2.2, .8), 0)]
    for s in (-1, 1):
        # (Wide to either side, where nothing ties up; narrow before and behind.)
        for i, a in enumerate((0, 180, 14, 166, -14, 194)): long = 156 - 30 * (i // 2); tower.append(put(put(wing, size=(long, long * .30, long * .4), turn=(90, (-80 + 3 * (i // 2)) * s, 0)), (6 * math.cos(math.radians(a)), 3 * math.sin(math.radians(a)), (6 + 15 * (i // 2)) * s), 1, (0, 0, a)))
        for a in (60, 120, 240, 300): tower.append(put(put(wing, size=(112, 16, 40), turn=(90, -88 * s, 0)), (4 * math.cos(math.radians(a)), 4 * math.sin(math.radians(a)), 20 * s), 1, (0, 0, a)))
    def berth(n): return [both(put(wing, (.5, 30, -20), (52, 46, 22), (0, 3, 0))), both(put(wing, (.5, 22, -23), (40, 34, 18), (0, 8, 14))), put(body, (0, 22, -28), (.36, .85, .34))]
    save_quay("velune-candle", quay(tower, berth), [q[::2, ::2] if i == 1 else q for i, q in enumerate(sheet)], OUT, (1, .62, .28))
MADE = {"candle": candle, "great": great, "guard": guard, "barge": barge, "lamp": lamp, "moth": moth}
for name, make in MADE.items():
    if name in sys.argv or not any(q in sys.argv for q in MADE): make()
