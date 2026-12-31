"""The Ordin's great ship and those that keep order for them, made out of the ship of theirs the game has already (the owner's own model, `patrol`): its two long blades, and the narrow body between them.
python ordin_found.py [great] [rule] [bar] [cell] [unit]"""
from found import *
np.seterr(all="ignore"); mix = lambda a, b, w: a * (1 - np.clip(w, 0, 1)[..., None]) + b * np.clip(w, 0, 1)[..., None]
OUT = sys.argv[sys.argv.index("to") + 1] if "to" in sys.argv else FILES
def halved(n, seed, least, uneven=.12):
    """A picture cut in halves, and those in halves again, down to `least` points: how light each piece is, and how near to a seam every point lies."""
    dice = np.random.default_rng(seed); tone, seam = np.zeros((n, n), np.float32), np.zeros((n, n), np.float32); todo = [(0, 0, n, n)]
    while todo:
        x, y, w, h = todo.pop(); k = dice.random()
        if max(w, h) <= least * 2 and k < .4 or max(w, h) <= least or min(w, h) <= 7: tone[y:y + h, x:x + w] = dice.normal(0, uneven); seam[y, x:x + w] = seam[y:y + h, x] = 1; continue
        if (w > h) == (k > .12) and w > 14: m = w // 2 if k < .8 else w // 4; todo += [(x, y, m, h), (x + m, y, w - m, h)]
        else: m = h // 2 if k < .8 else h // 4; todo += [(x, y, w, m), (x, y + m, w, h - m)]
    return tone, seam
def bare(sheet, fine=1.0, seed=2):
    """Bare grey metal: of the fields of light only thin lines are left, and what a picture this large has room for is put in: plates, seams, small hatches."""
    c, m, f = sheet; n = c.shape[0]; most = c.max(-1); lit = np.clip(m[..., 0] * 1.6, 0, 1); inner = gaussian_filter((lit > .3).astype(np.float32), n / 500); line = np.clip((lit > .3) * (1.55 - inner * 1.75), 0, 1); wide = np.clip((lit > .12) * 1.0, 0, 1) * (1 - line)
    c = np.clip(c + .7 * (c - gaussian_filter(c, (1.5, 1.5, 0))), .001, 1); c = mix(c, c.mean(-1, keepdims=True) * np.array([.93, 1.0, 1.10]), np.full((n, n), .8)); out = mix(c, np.array([.115, .125, .138]) * (.8 + .4 * noise(np.stack([(q / n * 40).ravel() for q in np.mgrid[0:n, 0:n]] + [np.zeros(n * n)], 1), 1, 3, 1).reshape(n, n))[..., None], gaussian_filter(wide, .8) * 1.1)
    big, s1 = halved(n, seed, 70); small, s2 = halved(n, seed + 1, 20, .16); much = np.clip((halved(n, seed + 2, 150, .5)[0] - .15) * 4, 0, 1); seam = np.clip(s1 * .8 + s2 * (.22 + .6 * much), 0, 1); high = gaussian_filter((big * .8 + small * much * 1.6) - seam * .5, .6)
    calm = 1 - line; y, x = np.mgrid[0:n, 0:n] / n; smear = noise(np.stack([x.ravel() * 60, y.ravel() * 60, np.zeros(n * n)], 1), 1, 4, 8).reshape(n, n); w = faced(high, 1.6); out = out * np.clip(1 + fine * calm * (big * 1.1 + small * much * 1.7 - seam * .55 + (smear - .5) * .7), .2, 1.8)[..., None]; out = mix(out, np.array([.62, .82, 1.0]), line)
    return [out, np.stack([line * .8, np.clip(m[..., 1] + fine * calm * (.30 * seam + (smear - .5) * .35 + small * .5), .14, .95), np.where(wide > .3, .75, m[..., 2])], -1), np.stack([np.clip(f[..., k] + (w[..., k] - .5) * fine, 0, 1) for k in (0, 1)] + [f[..., 2] * (1 - .25 * seam * fine)], -1)]
def plated(W, H, windows=True, seed=4):
    """The stuff their smooth hulls are clad in, from the edge of a blade (left) to its middle (right), along it from above to below: a bright edge, one thin line of light, a trench full of machinery, then long calm plates."""
    dice = np.random.default_rng(seed); k = W / 512; tone, high, lit, bright, rough = (np.zeros((H, W), np.float32) for _ in range(5)); S = lambda q: int(round(q * W)); A, B, C, D = S(.026), S(.036), S(.075), S(.215)
    def field(x0, x1, long, wide, uneven, lift, seam=1):
        x = x0
        while x < x1:
            w = max(3, int(wide * dice.choice([.5, 1, 1, 2]) * k)); w = x1 - x if x1 - x - w < wide * k * .5 else w; y = -int(dice.integers(0, max(1, int(long * k))))
            while y < H: h = max(3, int(long * dice.choice([.25, .5, 1, 1, 2]) * k)); q = (slice(max(0, y), y + h), slice(x, x + w)); tone[q] = dice.normal(0, uneven); high[q] += dice.random() * lift; rough[q] = dice.normal(0, .07); high[max(0, y):max(0, y) + seam, x:x + w] -= .5; tone[max(0, y):max(0, y) + seam, x:x + w] -= .45; y += h
            high[:, x:x + seam] -= .5; tone[:, x:x + seam] -= .45; x += w
    field(D, W, 230, 74, .10, .25)
    for _ in range(int(26 * H / W / 4)):  # (Here and there a plate is cut into small ones, with hatches and vents in it.)
        w, h = int(dice.choice([24, 36, 60]) * k), int(dice.choice([40, 70, 120]) * k); x, y = int(dice.integers(D, max(D + 1, W - w))), int(dice.integers(0, H - h)); t = max(2, int(5 * k))
        for i in range(0, h, t): high[y + i:y + i + t // 2 + 1, x:x + w] += .55 * dice.random(); tone[y + i:y + i + t // 2 + 1, x:x + w] = dice.normal(-.15, .22)
    # (The trench: blocks, pipes and ribs of every size, dark, and in it windows no larger than a door.)
    tone[:, C:D] = -.62; high[:, C:D] = -1.4
    for _ in range(int(900 * H / 2048)): w, h = int(dice.choice([4, 7, 12, 22]) * k) + 1, int(dice.choice([4, 9, 18, 44]) * k) + 1; x, y = int(dice.integers(C, max(C + 1, D - w))), int(dice.integers(0, H - h)); z = dice.random(); high[y:y + h, x:x + w] = -1.3 + z * 1.2; tone[y:y + h, x:x + w] = -.62 + z * .55
    for q in (.36, .62): x = C + int((D - C) * q); high[:, x:x + max(2, int(4 * k))] = -.2; tone[:, x:x + max(2, int(4 * k))] = -.1
    if windows:
        for x0 in (S(.245), S(.262), S(.60)):
            y = 0
            while y < H: n = int(dice.integers(6, 40)); on = dice.random() < (.62 if x0 < W / 2 else .3); [lit.__setitem__((slice(y + int(i * 5 * k), y + int((i * 5 + 2.4) * k) + 1), slice(x0, x0 + max(1, int(2.4 * k)))), dice.uniform(.5, 1)) for i in range(n) if on and dice.random() < .8]; y += int((n * 5 + dice.integers(20, 140)) * k)
    lit[:, A:B + 1] = 1; bright[:, :A] = 1; lit[:, :A] = 0
    y, x = np.mgrid[0:H, 0:W]; smear = noise(np.stack([(x / k * .055).ravel(), (y / k * .006).ravel(), np.zeros(W * H)], 1), 1, 4, 3).reshape(H, W); spot = noise(np.stack([(x / k * .05).ravel(), (y / k * .05).ravel(), np.zeros(W * H)], 1), 1, 4, 9).reshape(H, W)
    c = np.array([.050, .056, .064]) * np.clip(1 + tone * 1.25 + (smear - .5) * .9 + (spot - .5) * .5, .12, 2.6)[..., None]; c = mix(c, np.array([.17, .19, .215]) * (.7 + .6 * smear)[..., None], bright); c = mix(c, np.array([.66, .85, 1.0]), lit); w = faced(gaussian_filter(high, .6 * k + .2), 1.7 * k)
    return [c.astype(np.float32), np.stack([lit * .85, np.clip(.34 + rough + (smear - .5) * .4 + (spot - .5) * .25 - .1 * bright, .16, .9), np.where(lit > .3, 0, .72)], -1).astype(np.float32), w]
def pieces_of(p, wide):
    """Its blade on the right, with a second blade, smooth, over the place where its guns hung, and its body. They lie on the left of a sheet; its last part, from `wide` on, is what the smooth ones are clad in."""
    gun = lambda q: (np.abs(q[:, 0]) > 20.55) & (q[:, 1] < 16); p = on_sheet(p, (0, 0, wide, 1)); blade = cut(p, lambda q: (q[:, 0] > 7.6) & ~gun(q))
    return joined([blade, smooth([(18.9, -25, .35), (20.0, -15, .1), (20.05, -6, -.05), (19.6, 5, -.45), (17.5, 21, -.8)], 1.25, 1.5, wide)]), cut(p, lambda q: np.abs(q[:, 0]) < 7.7)
def smooth(line, w, h, wide, nu=28, nv=56, fat=.6):
    """A smooth body with an edge on either side, pointed at both its ends."""
    s = lambda t: math.sin(math.pi * min(1, max(0, t))) ** fat; d = np.linalg.norm(np.diff(np.asarray(line, float), axis=0), axis=1).sum(); return tube(line, lambda t: (w * s(t) + .015, h * s(t) + .015), (wide, 0, 1 - wide, 1), 1 / d, 2, nu, nv, keen=1.45, upright=True)
def sheet_for(size, side, windows, fine):
    """The sheet of all of them: the owner's own pictures, and beside them what the smooth ones are clad in."""
    return [np.concatenate(q, 1) for q in zip(bare(pictures("patrol", size), fine), plated(side, size, windows))]
def written(key, parts, metres, sheet, half=False, fires=(), glow=4, reach=6):
    """`fires`: (x, y, z, r) in the lengths of the parts."""
    whole = joined(parts); v = whole["near"][0]; lo, hi = v.min(0), v.max(0); m = (lo + hi) / 2 * (0, 1, 1); k = metres / (hi[1] - lo[1]); whole = put(whole, -m * k, k); three = list(sheet)
    if half: three[1] = three[1][::2, ::2]
    rows = [(s * x * k, (y - m[1]) * k, (z - m[2]) * k, r * k) for x, y, z, r in fires for s in ((-1, 1) if x else (1,))]; save(key, whole, three, metres, OUT, engines=rows, tint=(.7, .86, 1), folder=OUT, smooth=True, reach=reach, lights=[(0, min(q[1] for q in rows) - glow, 0, glow, (.6, .8, 1))] if rows else [])
MOUTHS = ((6.36, -28.35, -.6, 1.14), (2.28, -28.1, -.48, .72))
def rule():
    blade, body = pieces_of(read("patrol"), .8); written("ordin-rule", [both(put(blade, size=(.82, 1.08, 1))), put(body, (0, -2, 0), (.82, 1.05, 1))], 48, sheet_for(1536, 384, False, .45), fires=[(x * .82, y * 1.05 - 2, z, r) for x, y, z, r in MOUTHS])
def great():
    W = 2048 / 2560; blade, body = pieces_of(read("patrol"), W); fine = finer(blade); parts = [put(finer(body), (0, -20, 0), (2.1, 7.6, 2.7)), smooth([(0, -150, 9), (0, -40, 11.5), (0, 120, 3)], 13, 5.5, W, 36, 110), smooth([(0, -150, -8), (0, -40, -10.5), (0, 120, -4)], 13, 5.5, W, 36, 110)]
    two = lambda at, size, turn: parts.append(both(put(fine, at, size, turn, about=(7.6, -12, 0))))
    two((17, -70, 0), (4.0, 6.8, 4.6), (0, 0, 1.5)); two((9, -128, 12), (2.7, 4.6, 3.4), (1.5, -52, 0)); two((9, -128, -10), (2.7, 4.6, 3.4), (-1.5, 52, 0))
    written("ordin-great", parts, 440, sheet_for(2048, 512, True, .6), True, [(x * 2.1, y * 7.6 - 20, z * 2.7, r * 2.6) for x, y, z, r in MOUTHS], 12, 24)
def bar():
    """What carries: a long smooth body, open along both its sides, with its load in rows between the blades."""
    W = .8; blade, body = pieces_of(read("patrol"), W); parts = [put(body, (0, -26, 0), (1.35, 1.35, 1.9))]
    parts.append(both(put(blade, (4.5, -14, 0), (.72, 2.1, 1.6), about=(7.6, -12, 0)))); parts.append(smooth([(0, -40, 4.2), (0, 0, 5.4), (0, 62, 1.2)], 4.2, 2.3, W, 32, 80)); parts.append(smooth([(0, -40, -4.2), (0, 0, -5.4), (0, 62, -1.2)], 4.2, 2.3, W, 32, 80))
    for i in range(7): y = -24 + i * 10; r = 1.9 * (1 - .035 * i ** 1.6 * .5); parts.append(both(smooth([(4.6, y, 0), (4.6, y + 4.6, 0), (4.6, y + 9.2, 0)], r, r * 1.35, W, 20, 16, .35)))
    written("ordin-bar", parts, 114, sheet_for(1024, 256, True, .5), fires=[(x * 1.35, y * 1.35 - 26, z * 1.9, r * 1.6) for x, y, z, r in MOUTHS])
def cell():
    """What takes them from place to place: two blades shut to one leaf."""
    W = .8; blade, body = pieces_of(read("patrol"), W); parts = [both(put(blade, (.6, 0, 0), (.62, 1.25, 1.9), (0, 0, 0), about=(7.6, -12, 0))), smooth([(0, -30, .6), (0, -4, 1.6), (0, 34, .2)], 3.4, 2.6, W, 32, 70), put(cut(body, lambda q: q[:, 1] < -6), (0, -8, 0), (.8, 1.0, 1.4))]
    written("ordin-cell", parts, 74, sheet_for(1024, 256, True, .5), fires=[(x * .8, y - 8, z * 1.4, r) for x, y, z, r in MOUTHS])
def unit_():
    """The smallest: a sliver."""
    W = .8; blade, body = pieces_of(read("patrol"), W); parts = [both(put(blade, (0, 0, 0), (.42, .8, 1), (0, 24, 4), about=(9.5, -12, 0))), smooth([(0, -24, 0), (0, -8, .5), (0, 16, 0)], 2.3, 1.7, W, 20, 30)]
    written("ordin-unit", parts, 15, sheet_for(512, 128, False, .4), fires=[(0, -23.4, 0, .85)], glow=1.5, reach=2)
def quay_():
    """Their quay: blades that stand on end about a thin core, and at each berth three that lie flat."""
    W = 2048 / 2560; blade, body = pieces_of(read("patrol"), W); up = lambda p, at, size, round_: put(put(p, (0, 0, 0), size, (90, 0, 0), about=(0, 0, 0)), at, 1, (0, 0, round_)); tower = [up(body, (0, 0, 0), (1.25, 5.2, 2.4), 0), up(body, (0, 0, 10), (1.0, -5.2, 2.0), 90)]; long = smooth([(0, -172, 0), (0, 0, .5), (0, 172, 0)], 4.6, 2.2, W, 28, 120)
    for i in range(4): a = 45 + 90 * i; tower.append(put(put(long, turn=(90, 0, 0)), (9.6 * math.cos(math.radians(a)), 9.6 * math.sin(math.radians(a)), 0), 1, (0, 0, a - 90)))
    for i, a in enumerate((0, 180)): tower.append(put(put(blade, about=(12, 0, 0), size=(1.1, 3.4, 1.6), turn=(90 if i else -90, 0, 0)), (0, 0, 0), 1, (0, 0, a)))
    def berth(n):
        deck = lambda y, z, l, w: smooth([(-l, y, z), (0, y, z), (l, y, z)], w, 1.5, W, 28, 70, .5); return [deck(20, -20.5, 40, 5.5), deck(32, -19.6, 50, 6.6), deck(45, -20.5, 36, 5), *(smooth([(x, 4, -34), (x * 1.3, 18, -26), (x * 1.5, 48, -22)], 1.7, 2.2, W, 20, 30) for x in (-12, 12)), smooth([(0, 2, -40), (0, 20, -28), (0, 54, -22)], 3.2, 2.6, W, 24, 36)]
    save_quay("ordin-quay", quay(tower, berth), sheet_for(2048, 512, True, .6), OUT, (.74, .9, 1))
MADE = {"quay": quay_, "great": great, "rule": rule, "bar": bar, "cell": cell, "unit": unit_}
for name, make in MADE.items():
    if name in sys.argv or not any(q in sys.argv for q in MADE): make()
