"""The Thrum's great ship and their hunters, grown out of the owner's own models: the hunter is the Alien Fighter in their colours, the great one is joined from pieces of the Dreadwing and of the Alien Fighter, stretched, bent and laid one behind the other about a gut of red flesh.
python thrum_found.py [great] [hunter] [drone] [mule]"""
import found as F; from found import *
np.seterr(all="ignore"); mix = lambda a, b, w: a * (1 - np.clip(w, 0, 1)[..., None]) + b * np.clip(w, 0, 1)[..., None]
DARK, PURPLE, BONE, RED = (np.array(q) for q in ((.0062, .0046, .0068), (.030, .0085, .044), (.50, .43, .33), (.62, .012, .016)))
def in_their_colours(sheet, red=.30):
    """Wet black, dark purple where it was violet, bone along its edges, and red where whole fields of it shone."""
    c, m, f = sheet; c = gaussian_filter(c, (.9, .9, 0)); much = c.mean(-1); most, least = c.max(-1), c.min(-1); full = (most - least) / (most + 1e-4); usual = np.median(much[much > .002]); k = much / usual; wide = np.clip(gaussian_filter(m[..., 0], m.shape[0] / 150) * 3 - red, 0, 1) * np.clip(m[..., 0] * 3, 0, 1)
    out = DARK * np.clip(k, .35, 2.2)[..., None]; out = mix(out, PURPLE * np.clip(k / 2, .3, 1.25)[..., None], (full - .35) * 2.2); out = mix(out, BONE * np.clip(k / 7, .35, 1.15)[..., None], (k - 4.2) * .30 * np.clip(1.5 - wide * 2, 0, 1)); out = mix(out, RED * np.clip(most * 1.7, .12, 1.1)[..., None], wide * 1.5)
    pale = np.clip((out.mean(-1) - .05) * 6, 0, 1) * (1 - np.clip(wide * 2, 0, 1)); return [out, np.stack([np.clip(wide * 1.3, 0, 1) * .8, np.clip(m[..., 1] * .75 + .22 + pale * .2, .2, 1), np.where(pale > .3, 0, .08)], -1), f]
def worked(sheet, deep=1.0, grain=1.0, much=1.0):
    """The same with what a picture this large has room for: fine wrinkles that run along the plates, pores and scratches in what is dark, cracks in the bone; and its edges drawn sharp."""
    c, m, f = sheet; n = c.shape[0]; y, x = np.mgrid[0:n, 0:n] / 2048 * grain; big = lambda sx, sy, o, q: noise(np.stack([x.ravel() * sx, y.ravel() * sy, np.zeros(n * n)], 1), 1, o, q).reshape(n, n)
    c = np.clip(c + .9 * (c - gaussian_filter(c, (1.6, 1.6, 0))), .0008, 1); wrinkle = 1 - np.abs(2 * big(150, 150, 4, 3) - 1); pore = np.clip((big(420, 420, 2, 9) - .60) * 5, 0, 1); cloud = big(22, 22, 4, 5); crack = np.clip(1 - np.abs(big(70, 70, 3, 11) - .5) / .018, 0, 1)
    high = gaussian_filter(.75 * wrinkle ** 2 - .45 * pore - .55 * crack, .8); calm = 1 - np.clip(m[..., 0] * 3, 0, 1); tone = 1 + much * calm * ((wrinkle ** 2 - .55) * .75 - .5 * pore - .55 * crack + (cloud - .5) * 1.1); w = faced(high * calm, 3.2 * deep); face = np.stack([np.clip(f[..., 0] + w[..., 0] - .5, 0, 1), np.clip(f[..., 1] + w[..., 1] - .5, 0, 1), f[..., 2] * (.55 + .45 * w[..., 2])], -1)
    return [c * np.clip(tone, .2, 1.9)[..., None], np.stack([m[..., 0], np.clip(m[..., 1] + much * calm * ((cloud - .5) * .5 + .12 * pore + .12 * crack), .16, 1), m[..., 2]], -1), face]
def stuff(kind, n=768):
    """A stuff of the sheet: `flesh`, wet and red with veins and folds; `bone`, ribbed and stained."""
    y, x = np.mgrid[0:n, 0:n] / n; p = np.stack([x.ravel() * 9, y.ravel() * 9, np.zeros(n * n)], 1); big, fine, worm = (noise(p, s, o, q).reshape(n, n) for s, o, q in ((.7, 5, 1), (4.2, 4, 7), (1.5, 4, 3)))
    if kind == "flesh":
        # (Smooth wet skin over long folds, dark in them, with thick veins that branch and thin ones between them.)
        run = np.sin((x * 5 + (big - .5) * 3.2 + .25 * np.sin(y * 9)) * 6.28) * .5 + .5; small = noise(p, 2.6, 3, 21).reshape(n, n); vein = np.clip(1 - np.abs(worm - .5) / .055, 0, 1) ** .6; thin = np.clip(1 - np.abs(small - .5) / .05, 0, 1); high = .5 * run ** .7 + .22 * vein + .07 * thin
        c = mix(np.array([.010, .0008, .0018]) * np.ones((n, n, 1)), np.array([.115, .0045, .0055]), run ** 1.3 * 1.05); c = mix(c, np.array([.20, .022, .018]), (big - .56) * 3 * run); c = mix(c, np.array([.010, .0012, .009]), vein); c = mix(c, np.array([.012, .001, .006]), thin * .75 * (1 - vein))
        return [c, np.stack([np.clip((.22 - run) * 1.2, 0, .16) * np.clip((big - .46) * 6, 0, 1), .13 + .12 * fine, 0 * x], -1), faced(gaussian_filter(high, 2.2), 13)]
    if kind == "bone":
        run = np.abs(np.sin((x * 11 + (big - .5) * 3) * 3.14159)); crack = np.clip(1 - np.abs(worm - .5) / .012, 0, 1); high = .5 * run ** .5 + .35 * fine - .4 * crack; c = np.array([.44, .37, .28]) * (.35 + .8 * high)[..., None]; c = mix(c, np.array([.030, .012, .026]), (.62 - run) * 1.5 + (big - .5) * 1.8 + crack); return [c, np.stack([0 * x, .42 + .3 * fine, 0 * x], -1), faced(gaussian_filter(high, 1.1), 9)]
def sheet_of(rows, W, H):
    """One sheet of several: rows of (three pictures, (left, top) in points)."""
    out = [np.zeros((H, W, 3), np.float32), np.tile(np.array([0, .6, 0], np.float32), (H, W, 1)), np.tile(np.array([.5, .5, 1], np.float32), (H, W, 1))]
    for three, (x, y) in rows:
        for a, one in zip(out, three): h, w = one.shape[:2]; a[y:y + h, x:x + w] = one
    return out
OUT = sys.argv[sys.argv.index("to") + 1] if "to" in sys.argv else FILES

def hunter():
    f = read("grown"); v = max(np.abs(p[0][:, 1]).max() for p in f.values()) * 2; k = 52 / v; f = put(f, size=(k * .92, k, k * .95))
    sheet = worked(in_their_colours(pictures("grown")), .28, 1.5, .4); save("thrum-hunter", f, sheet, 52, OUT, engines=[(x * 6.4 * k, -5.44 * 6.4 * k, z * 6.4 * k, .448 * 6.4 * k * .8) for x, z in ((1.8814 * .92, -.2846), (-1.8814 * .92, -.2846), (0, -.4339))], tint=(1, .16, .06), folder=OUT, lights=[(0, -26, -1.5, 5, (1, .12, .05))])

def drone():
    """What swarms: a small one with its two blades close beside it."""
    f = read("dreadwing"); f = put(f, size=(17 / 130 * .62, 17 / 130, 17 / 130 * .8)); save("thrum-drone", f, [q[::2, ::2] for q in pictures("dreadwing", 2048)], 17, OUT, engines=[(0, -4.2, .3, .55)], tint=(1, .16, .06), folder=OUT)
def mule():
    """What carries: the Exotic in their colours, with what it brings home hanging from it by its sinews."""
    f = read("exotic"); k = 112 / 200; f = put(f, size=(k * .40, k, k * .62)); c, m, g = pictures("exotic"); much = c.mean(-1); full = (c.max(-1) - c.min(-1)) / (c.max(-1) + 1e-4); q = much / np.median(much[much > .002]); pale = np.clip((q - 3) * .5, 0, 1) * np.clip(1.4 - full * 2, 0, 1)
    out = DARK * np.clip(q, .4, 2)[..., None]; out = mix(out, PURPLE * np.clip(q / 1.6, .3, 1.3)[..., None], (full - .3) * 1.6); out = mix(out, BONE * np.clip(q / 8, .35, 1)[..., None], pale); out = mix(out, np.array([.20, .010, .010]), (.62 - g[..., 2]) * 3 * (1 - pale)); save("thrum-mule", f, worked([out, np.stack([m[..., 0], np.clip(m[..., 1] + .1, .25, 1), 0 * q + .06], -1), g], .25, 1.6, .45), 112, OUT, engines=[(s * 5.2, -40, 3.2, 1.6) for s in (-1, 1)], tint=(1, .16, .06), folder=OUT)

def great():
    W, H = 3072, 2048; at = lambda x, y, w, h: (x / W, y / H, w / W, h / H); D, G, FL, BO = at(0, 0, 2048, 2048), at(2048, 0, 1024, 1024), at(2048, 1024, 512, 1024), at(2560, 1024, 512, 1024)
    drd, gr = on_sheet(read("dreadwing"), D), on_sheet(in_g := read("grown"), G)
    side = lambda p: p[:, 0] > 0
    # What it is taken apart into, each about its own root.
    wing = cut(drd, lambda p: (p[:, 0] > 30)); head = cut(drd, lambda p: (np.abs(p[:, 0]) < 33)); horn = cut(drd, lambda p: (p[:, 0] > 12) & (p[:, 0] < 33) & (p[:, 1] < -22) & (p[:, 2] > -1)); scythe = cut(gr, lambda p: p[:, 0] > 14); back = cut(drd, lambda p: (np.abs(p[:, 0]) < 11) & (p[:, 1] < -6) & (p[:, 2] > 2)); body = cut(gr, lambda p: np.abs(p[:, 0]) < 13)
    parts = []
    # The head: long, low, its nose far out.
    parts.append(put(finer(head), (0, 92, 2), (1.35, 2.05, 1.5)))
    # Two jaws beside it, as long as half the ship, that stand open.
    jaw = put(finer(wing), (33, 44, -7), (1.35, 2.5, 1.5), (-1, 10, -5), about=(33, 0, -4)); parts.append(both(jaw))
    # The gut: a run of red flesh from the head to the stern, thick and thin.
    gut = lambda t: (lambda k: (29 * k, 23 * k))((.45 + .55 * math.sin(math.pi * min(1, t * 1.02)) ** .5) * (1 + .10 * math.sin(t * 40)))
    parts.append(tube([(0, -188, 2), (0, -120, 4), (0, -40, 3), (0, 40, 2), (0, 110, 4)], gut, FL, .016, 2, 72, 420, lambda v, n: 9 * (noise(v, .045, 3) - .5) - 1.2 * np.abs(np.sin(v[:, 1] * .09 + 3 * noise(v, .02, 2, 4))) ** 3))
    # A spine over it, and a keel under it: plates that lie one over the other.
    for i in range(9): t = i / 8; k = 1.55 - .55 * t; parts.append(put(back, (0, 40 - 196 * t, 23 - 9 * t), (k * .8, k * 1.5, k * .95), (5, 0, 0), about=(0, -30, 4))); parts.append(put(back, (0, 30 - 180 * t, -19 + 8 * t), (k * .7, k * 1.4, k * .8), (-5, 180, 0), about=(0, -30, 4)))
    # Its ribs: blades in pairs, each pair smaller than the one before it, that spring from the spine, close about the gut and hook outward at their ends.
    N = 6
    for i in range(N):
        t = i / (N - 1); y = 14 - 166 * t; k = 1.0 - .42 * t; w = .5 * math.sin(i * 2.1)
        parts.append(both(put(scythe, (15, y, 15), (k * 1.7, k * 1.25, k * 2.0), (14 + 2 * w, -44 + 4 * w, -26 - 3 * w), about=(14, -10, 0))))
        parts.append(both(put(scythe, (19, y - 16, -8), (k * 2.5, k * 1.7, k * 2.4), (-9, 50 + 5 * w, -16), about=(14, -10, 0))))
    # Along its back horns that lie backward.
    for i in range(5): t = i / 4; k = 1.45 - .45 * t; parts.append(both(put(horn, (9, 6 - 156 * t, 24 - 10 * t), (k * .9, k * 1.35, k * 1.2), (9, -20, 6), about=(20, -22, 2))))
    # The stern: three throats.
    parts.append(put(finer(body), (0, -158, 2), (2.0, 2.2, 2.2)))
    # Sinews of bone between the ribs, and under the jaws.
    dice = np.random.default_rng(3)
    for s in (-1, 1):
        for i in range(46):
            y = float(dice.uniform(-150, 60)); a = float(dice.uniform(.1, 2.9)); r = float(dice.uniform(34, 52)); q = [(s * 20 * math.sin(a), y, 3 + 16 * math.cos(a)), (s * r * .7 * math.sin(a + .1), y + dice.uniform(-6, 10), 2 + r * .6 * math.cos(a)), (s * r * math.sin(a), y + dice.uniform(-12, 22), 2 + r * .8 * math.cos(a) - 2)]; w = float(dice.uniform(.35, .9)); parts.append(tube(q, lambda t, w=w: (w * (1.6 - 2.2 * t * (1 - t)),) * 2, BO, .03, 1, 7, 10, far=False))
    whole = joined(parts); v = whole["near"][0]; lo, hi = v.min(0), v.max(0); print("from", lo.round(1), "to", hi.round(1)); m = np.array([0, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]); L = hi[1] - lo[1]; whole = put(whole, -m * 440 / L, 440 / L)
    k = 440 / L; three = sheet_of([(worked(pictures("dreadwing", 2048)), (0, 0)), (worked(in_their_colours(pictures("grown")), 1, 1), (2048, 0)), ([q[:1024, :512] for q in stuff("flesh", 1024)], (2048, 1024)), ([q[:1024, :512] for q in stuff("bone", 1024)], (2560, 1024))], W, H); three[1] = three[1][::2, ::2]
    fires = [(x * 6.4 * 2 * k, (-5.44 * 6.4 * 2.2 - 166 - m[1]) * k, (z * 6.4 * 2.2 + 2 - m[2]) * k, .448 * 6.4 * 2.1 * k * .85) for x, z in ((1.8814, -.2846), (-1.8814, -.2846), (0, -.4339))]
    save("thrum-great", whole, three, 440, OUT, engines=fires, tint=(1, .16, .06), folder=OUT, reach=26, lights=[(0, fires[0][1] - 12, 0, 40, (1, .12, .05))])
def hive():
    """Where they tie up: a stalk of flesh, held by hooks all the way up, and at each berth a hand of four that closes from below."""
    W, H = 3072, 2048; at = lambda x, y, w, h: (x / W, y / H, w / W, h / H); G, FL, BO, D = at(2048, 0, 1024, 1024), at(2048, 1024, 512, 1024), at(2560, 1024, 512, 1024), at(0, 0, 2048, 2048); gr, drd = on_sheet(read("grown"), G), on_sheet(read("dreadwing"), D); scythe = put(cut(gr, lambda p: p[:, 0] > 14), about=(14, -8, 0)); back = cut(drd, lambda p: (np.abs(p[:, 0]) < 11) & (p[:, 1] < -6) & (p[:, 2] > 2)); wing = put(cut(drd, lambda p: p[:, 0] > 30), about=(33, 0, -4))
    thick = lambda t: (lambda k: (9.5 * k, 9.5 * k))((.35 + .65 * math.sin(math.pi * min(1, max(0, t))) ** .4) * (1 + .13 * math.sin(t * 46))); tower = [tube([(0, 0, -168), (3, 2, -60), (-3, -1, 50), (0, 0, 168)], thick, FL, .016, 2, 40, 300, lambda v, n: 4 * (noise(v, .08, 4) - .5))]
    # (Each stands on end, its root on the stalk, its point up or down, round and round it.)
    for i in range(16): z = -138 + 276 * i / 15; a = i * 137.5; up = 1 if z > 0 else -1; k = .9 + .2 * math.sin(i * 1.7); tower.append(put(put(scythe, size=(.11 * k, 1.4 * k, .4 * k), turn=(-90 * up, 0, 0)), (5.5 * math.cos(math.radians(a)), 5.5 * math.sin(math.radians(a)), z - 8 * up), 1, (0, 0, a)))
    # (To either side, where nothing ties up, they stand far out, larger towards its ends.)
    for i in range(9): z = -128 + 256 * i / 8; up = 1 if z > 0 or i == 4 else -1; k = .85 + .55 * abs(z / 128) ** 1.5; tower += [put(put(scythe, size=(1.25 * k, .82 * k, 1.1 * k), turn=(-90 * up, -24 * up, 0)), (6 * s, 0, z - 6 * up), 1, (0, 0, (0 if s > 0 else 180) + 2 * math.sin(i * 2.3 + s))) for s in (-1, 1)]
    for s in (-1, 1): [tower.append(put(put(wing, size=(.30, 1.0, .55), turn=(90 * s, 0, 0)), (2 * math.cos(q), 2 * math.sin(q), 118 * s), 1, (0, 0, math.degrees(q)))) for q in (.4, 2.5, 4.6)]
    dice = np.random.default_rng(5)
    for i in range(40): a, z = dice.uniform(0, 6.28), dice.uniform(-140, 120); r = dice.uniform(9, 12); tower.append(tube([(9 * math.cos(a), 9 * math.sin(a), z), (r * math.cos(a + .3), r * math.sin(a + .3), z + 14), (9 * math.cos(a + .7), 9 * math.sin(a + .7), z + 30)], lambda t: (.5 + .5 * abs(t - .5),) * 2, BO, .03, 1, 7, 12, far=False))
    def berth(n):
        out = [tube([(0, 4, -40), (0, 20, -31), (0, 40, -26)], lambda t: (5.5 * (1 - .6 * t), 4 * (1 - .6 * t)), FL, .02, 2, 24, 40, lambda v, n: 2 * (noise(v, .1, 4) - .5))]
        for x, y, k, a in ((8, 10, 1, 58), (9, 24, 1.0, 82), (-8, 10, 1, 58), (-9, 24, 1.05, 82)): f = put(put(scythe, size=(.62 * k, .95 * k, .55 * k), turn=(0, 0, 0)), turn=(0, 0, -90 + a - 60)); p = put(f, (abs(x), y, -28), 1, (0, 14, 0)); out.append(p if x > 0 else mirror(p))
        return out
    three = sheet_of([(worked(pictures("dreadwing", 2048)), (0, 0)), (worked(in_their_colours(pictures("grown")), 1, 1), (2048, 0)), ([q[:1024, :512] for q in stuff("flesh", 1024)], (2048, 1024)), ([q[:1024, :512] for q in stuff("bone", 1024)], (2560, 1024))], W, H); three[1] = three[1][::2, ::2]; save_quay("thrum-hive", F.quay(tower, berth), three, OUT, (1, .2, .07))
KEYS = ("hive", "hunter", "great", "drone", "mule")
for name in KEYS:
    if name in sys.argv or not any(q in sys.argv for q in KEYS): globals()[name]()
