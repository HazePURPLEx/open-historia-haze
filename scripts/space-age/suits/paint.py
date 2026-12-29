"""What each part of a suit is made of, and what use has done to it: `look(part, places, directions, edges, shade)` for bake.py. Colours as one sees them, 0 to 1; heights in metres."""
import cv2, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
import suit as s
from field import F, step, v

R = np.random.default_rng(11); CLOUD = gaussian_filter(R.normal(0, 1, (96, 96, 96)), 1.1, mode="wrap"); CLOUD = (CLOUD / CLOUD.std() * 0.22 + 0.5).astype(F)
def cloud(p, k, at=0.0): return map_coordinates(CLOUD, (p * F(k) + F(at)).T % 96, order=1, mode="grid-wrap")
def clouds(p, k, at=0.0, many=4): out, w = 0, 0; [(out := out + cloud(p, k * 2.03 ** n, at + 17 * n) * 0.55 ** n, w := w + 0.55 ** n) for n in range(many)]; return out / w
# Scratches, drawn once on a sheet of 40 cm and laid on from the side a place looks to.
def sheet():
    im = np.zeros((2048, 2048), np.uint8)
    for _ in range(1500):
        x, y = R.uniform(0, 2048, 2); a = R.normal(0.6, 0.9); l = R.gamma(1.6, 34); bow = R.normal(0, 0.25); q = np.array([[x + np.cos(a + bow * t) * l * t, y + np.sin(a + bow * t) * l * t] for t in np.linspace(0, 1, 7)]); cv2.polylines(im, [np.round(q * 8).astype(np.int32)], False, int(R.uniform(50, 230)), 1 + int(R.random() < 0.10), cv2.LINE_AA, 3)
    return cv2.GaussianBlur(im, (0, 0), 0.7).astype(F) / 255
SCRATCH = sheet()
def scratches(p, n):
    ax = np.abs(n).argmax(1); uv = np.where((ax == 0)[:, None], p[:, [2, 1]], np.where((ax == 1)[:, None], p[:, [0, 2]], p[:, [0, 1]])); q = (uv / 0.40 * 2048 + ax[:, None] * 700) % 2048; return map_coordinates(SCRATCH, q[:, ::-1].T, order=1, mode="grid-wrap")
mix = lambda a, b, t: a + (b - a) * t[:, None]
hue = lambda c: np.array([int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)], F)
WHITE, GREY, DARK, BLACK, CLOTH, WEB, ORANGE, STEEL, RUBBER, BARE, DIRT, BLUE = map(hue, ("#d2d0ca", "#83878a", "#3c4043", "#1d1f21", "#666c72", "#655f54", "#cf5f1d", "#a4a7aa", "#26272a", "#85898c", "#6a5d50", "#5cb3f2"))
# A screw's head at each of some places on a plate, measured along it.
def screws(x, y, at):
    r = np.full(len(x), 9.0, F)
    for a, b in at: r = np.minimum(r, np.hypot(x - a, y - b))
    return r
screw_high = lambda r: 0.0009 * step(0.0044, 0.0038, r) - 0.0010 * step(0.0021, 0.0016, r) - 0.0007 * np.exp(-((r - 0.0054) / 0.0009) ** 2)
def stitch(across, along, pitch=0.0052): return 0.00045 * np.exp(-(across / 0.0007) ** 2) * (0.35 + 0.65 * step(0.2, 0.45, np.abs((along / pitch) % 1 - 0.5) * 2))

def plated(p, n, edge, ao, base, chip=1.0, shine=0.0, flaked=1.0):
    """Painted plates: stained, scratched, and chipped to the primer where they are knocked."""
    y = p[:, 1]; big, mid = clouds(p, 9, 3), clouds(p, 60, 9); c = np.tile(base, (len(p), 1)) if base.ndim == 1 else base.copy(); c = c * (0.945 + 0.11 * big)[:, None]
    runs = clouds(p * v(1, 0.10, 1), 120, 5, 3) * step(0.62, 0.3, np.abs(n[:, 1])); dirt = np.clip(1.0 * step(0.80, 0.25, ao) * (0.35 + mid) + 0.9 * step(-0.05, -0.5, edge) + 0.30 * step(0.50, 0.72, runs) + 0.35 * step(0.55, 0.8, big), 0, 1) * 0.55; c = mix(c, c * DIRT * 1.35, dirt)
    marks = scratches(p, n) * step(0.35, 0.65, clouds(p, 22, 31)); c = mix(c, c * 0.62 + 0.03, np.clip(marks * 0.9, 0, 1)); worn = step(0.38, 0.62, edge * 0.55 * chip + (clouds(p, 150, 40, 3) - 0.5) * 1.15 + (big - 0.5) * 0.5) * step(0.05, 0.22, edge); spots = step(0.775, 0.81, clouds(p, 210, 70, 2)) * step(0.52, 0.66, clouds(p, 14, 21)) * chip * flaked; bare = np.clip(worn + spots, 0, 1)
    c = mix(c, BARE * (0.8 + 0.4 * mid)[:, None], bare); return dict(colour=c, rough=np.clip(0.50 - shine + 0.22 * (mid - 0.5) + 0.22 * dirt + 0.15 * marks - 0.10 * bare, 0.12, 1), metal=0.25 * bare, high=None, bare=bare)
def made_of(p, n, edge, ao, base, rough, metal, wear=0.0, worn=None):
    mid = clouds(p, 75, 13); big = clouds(p, 11, 7); c = np.tile(base, (len(p), 1)) * (0.86 + 0.28 * mid)[:, None]; c = mix(c, c * 0.5, step(0.9, 0.25, ao) * 0.7); w = np.clip(step(0.12, 0.6, edge + (mid - 0.5) * 0.8) * step(0.03, 0.22, edge) * wear, 0, 1); c = mix(c, worn if worn is not None else np.clip(base * 1.9 + 0.05, 0, 1), w)
    return dict(colour=c, rough=np.clip(rough + 0.25 * (mid - 0.5) + 0.12 * (big - 0.5) - 0.12 * w * (metal > 0.5), 0.08, 1), metal=np.full(len(p), metal, F), high=None)
def cloth_look(p, n, edge, ao, base, limb_uv):
    """Heavy cloth: a net of stronger threads, paler where it folds, sewn along its seams."""
    m = made_of(p, n, edge, ao, base, 0.90, 0.0); rub = step(0.05, 0.55, edge + (clouds(p, 40, 2) - 0.45) * 0.9); m["colour"] = mix(m["colour"], np.clip(base * 1.55 + 0.03, 0, 1), rub * 0.55); m["colour"] = mix(m["colour"], DIRT * 0.75, step(0.50, 0.78, clouds(p, 13, 50)) * 0.30)
    def net(q): a, t = limb_uv(q); k = 0.0062; line = lambda x: np.exp(-(((x / k) % 1 - 0.5) * k / 0.00055) ** 2); return 0.00016 * np.maximum(line(a), line(t)) + 0.00030 * (clouds(q, 260, 1, 2) - 0.5) + 0.0012 * (clouds(q, 90, 8, 2) - 0.5)
    m["high"] = net; a, t = limb_uv(p); k = 0.0062; g = np.maximum(*[np.exp(-(((x / k) % 1 - 0.5) * k / 0.0007) ** 2) for x in (a, t)]); m["colour"] = m["colour"] * (1 + 0.13 * g)[:, None]; return m
def limbs(q): # (which way round and how far along: legs, arms)
    arm = q[:, 0] > np.where(q[:, 1] > 0.98, 0.215, 0.32); tt, ta, _ = s.THIGH(q); ts, sa, _ = s.SHIN(q); ua, aa, _ = s.UP_ARM(q); tf, fa, _ = s.FORE(q); leg = ts > 0; return np.where(arm, np.where(tf > 0, fa * 0.045, aa * 0.062), np.where(leg, sa * 0.070, ta * 0.100)), np.where(arm, np.where(tf > 0, tf, ua), np.where(leg, ts, tt))
def dusty(name, p, n, edge, ao, luck):
    y = p[:, 1]; low = step(0.62, 0.02, y); up = np.clip(n[:, 1], 0, 1); return np.clip(low ** 1.6 * (0.30 + 0.75 * luck) + 0.42 * up ** 2 * step(0.35, 0.7, luck) + 0.30 * step(0.85, 0.4, ao) * low + 0.18 * step(0.5, 0.75, luck) + {"knee": 0.30, "glove": 0.16, "sole": 0.35, "boot-plates": 0.15, "boot": 0.12}.get(name, 0) * (0.4 + luck), 0, 1)

def look(name, p, n, edge, ao):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; ax = np.abs(x); m = None; glow = np.zeros(len(p), F); screw, high = None, None; two = lambda a, b, t: mix(np.tile(a, (len(p), 1)) if a.ndim == 1 else a, b, t.astype(F))
    if name == "chest":
        low = step(1.263, 1.261, y + 0.10 * ax) * (z > 0.05); m = plated(p, n, edge, ao, two(WHITE, GREY, low)); at = lambda q: screws(np.abs(q[:, 0]), q[:, 1], [(0.104, 1.40), (0.050, 1.292), (0.128, 1.288), (0.132, 1.20), (0.045, 1.185), (0.030, 1.505), (0.118, 1.475)]); screw = at
        slot = (z > 0.03) & (s.patch(ax - 0.085, y - 1.482 - 0.25 * (ax - 0.085), 0.0230, 0.0036, 0.002) < 0); glow = np.where(slot, 1, 0)
    elif name in ("helmet",): m = plated(p, n, edge, ao, two(WHITE, ORANGE, step(0.0225, 0.0215, ax) * step(-0.12, -0.08, z - 0.03 + (y - 1.70))), 0.8, 0.08); inner = s.bowl(p, 0.0075) < 0; m["colour"][inner] = hue("#7d8184"); m["rough"][inner] = 0.8; m["metal"][inner] = 0
    elif name == "shoulder": t, a, _ = s.UP_ARM(p); m = plated(p, n, edge, ao, two(WHITE, GREY, step(0.1155, 0.1165, t)), flaked=0.0); screw = lambda q: (lambda t, a, _: screws(np.abs(a) * 0.085, t, [(0.085, 0.094), (0.035, 0.094), (0.060, 0.128)]))(*s.UP_ARM(q))
    elif name == "forearm": t, a, r = s.FORE(p); L = s.FORE.long; m = plated(p, n, edge, ao, two(WHITE, GREY, step(L * 0.36 - 0.0005, L * 0.36 - 0.0015, t))); screw = lambda q: (lambda t, a, r: screws(np.abs(a) * r, t, [(0.070, L * 0.41), (0.070, L * 0.66), (0.030, L * 0.30), (0.100, L * 0.30)]))(*s.FORE(q))
    elif name == "thigh":
        def uv(q): t, a, _ = s.THIGH(q); return (-a - 0.14) * 0.112, t
        u, t = uv(p); m = plated(p, n, edge, ao, two(WHITE, GREY, step(0.2645, 0.2655, t + 0.16 * u))); screw = lambda q: screws(np.abs(uv(q)[0] + 0.004), uv(q)[1] + 0.16 * uv(q)[0], [(0.063, 0.150), (0.063, 0.245), (0.063, 0.285), (0.034, 0.133), (0.034, 0.320)])
    elif name == "shin":
        def uv(q): t, a, _ = s.SHIN(q); return a * 0.075, t
        u, t = uv(p); m = plated(p, n, edge, ao, two(WHITE, GREY, step(0.1425, 0.1415, t - 0.15 * np.abs(u))), 1.3); screw = lambda q: screws(np.abs(uv(q)[0]), uv(q)[1], [(0.075, 0.175), (0.060, 0.290), (0.030, 0.118), (0.075, 0.125)])
    elif name == "pack":
        q = p - s.PACK; back = q[:, 2] < -0.02; panel = back & (s.patch(q[:, 0], q[:, 1] - 0.035, 0.0995, 0.1415, 0.014) < 0) & (q[:, 1] < 0.115); vent = back & (np.abs(q[:, 0]) < 0.072) & (q[:, 1] < -0.150); m = plated(p, n, edge, ao, two(WHITE, GREY, (panel | vent)), 1.1); screw = lambda q: np.where(q[:, 2] - s.PACK[2] < -0.03, screws(np.abs(q[:, 0]), q[:, 1] - s.PACK[1], [(0.088, 0.100), (0.088, -0.093), (0.088, 0.128), (0.088, 0.163), (0.090, -0.150), (0.090, -0.205), (0.0, -0.093)]), 9)
        line = back & (s.patch(np.abs(q[:, 0]) - 0.1175, q[:, 1] - 0.040, 0.0016, 0.070, 0.001) < 0); glow = np.where(line, 1, 0)
    elif name == "tank": top = y > 1.452; band = (np.abs(y - 1.255) < 0.0095) | (np.abs(y - 1.375) < 0.0095); m = plated(p, n, edge, ao, two(two(GREY * 1.12, STEEL * 0.8, band), ORANGE, y > 1.4805)); m["metal"] = np.where(top & (y < 1.48) | band, 0.9, m["metal"]); m["rough"] = np.where(band, 0.42, m["rough"])
    elif name in ("neck-ring", "arm-ring", "waist-ring", "wrist-ring"): m = made_of(p, n, edge, ao, STEEL, 0.36, 1.0, 0.7, hue("#d5d8da")); m["colour"] = mix(m["colour"], STEEL * 0.5, scratches(p, n) * 0.6)
    elif name == "arm-band": m = plated(p, n, edge, ao, ORANGE, 0.9)
    elif name == "pack-top": pod = (ax > 0.096); lens = pod & (np.hypot(ax - 0.118, y - 1.614) < 0.0142) & (z > -0.1845); m = plated(p, n, edge, ao, two(ORANGE, DARK, pod)); m["colour"][lens] = (0.92, 0.96, 1.0); glow = np.where(lens, 0.85, 0)
    elif name == "helmet-sides":
        q = p - s.HEAD; lens = (np.hypot((q[:, 0] - 0.176) / 0.0125, (q[:, 1] - 0.056) / 0.0145) < 1.05) & (q[:, 2] > 0.0755) & (np.abs(q[:, 0] - 0.176) < 0.0122); at = s.HEAD + s.v(0.176, 0, -0.022); far = np.linalg.norm((p - at)[:, 1:], axis=1); m = plated(p, n, edge, ao, two(GREY, DARK, far < 0.0255)); m["colour"][lens] = (0.92, 0.96, 1.0); ring_ = (np.abs(far - 0.026) < 0.0016) & (q[:, 0] > 0.18); m["colour"][ring_] = BLUE; glow = np.where(lens, 0.9, np.where(ring_, 0.9, 0))
    elif name == "helmet-rim": m = made_of(p, n, edge, ao, DARK, 0.55, 0.0, 0.5, BARE)
    elif name == "shade": m = made_of(p, n, edge, ao, hue("#b98d3f"), 0.16, 1.0, 0.6, hue("#8d8f90")); m["rough"] += 0.25 * scratches(p, n)
    elif name == "chest-box":
        q = (p - s.CHEST) @ s.TILT; m = made_of(p, n, edge, ao, hue("#2f3336"), 0.52, 0.0, 0.8, BARE); sx, sy = (q[:, 0] + 0.024) / 0.044, (q[:, 1] - 0.008) / 0.024; screen = (np.abs(sx) < 0.98) & (np.abs(sy) < 0.98) & (q[:, 2] > 0.015) & (q[:, 2] < 0.0255); art = drawn(sx, sy); m["colour"][screen] = art[screen]; m["rough"][screen] = 0.12; m["metal"][screen] = 0; glow = np.where(screen, 1.0, 0)
        key = q[:, 2] > 0.0285; hues = np.array([hue("#cf5f1d"), hue("#b9bcbd"), hue("#b9bcbd")], F)[np.clip(((q[:, 0] - 0.028) / 0.0165).astype(int), 0, 2)]; on = key & (q[:, 0] > 0.028) & (q[:, 1] < -0.006) & (q[:, 1] > -0.028); m["colour"][on] = hues[on] * 0.9; port = np.abs(q[:, 0]) > 0.0855; m["metal"][port] = 0.95; m["colour"][port] = STEEL * 0.9; screw = lambda q_: (lambda r: np.where(r[:, 2] > 0.018, screws(np.abs(r[:, 0]), np.abs(r[:, 1]), [(0.0785, 0.0415)]) * 1.6, 9))((q_ - s.CHEST) @ s.TILT)
    elif name == "arm-screen": q = (p - s.CUFF) @ np.stack([s.ARM_SIDE, s.FORE.w, s.ARM_UP], 1); m = made_of(p, n, edge, ao, hue("#2f3336"), 0.5, 0.0, 0.8, BARE); sx, sy = -(q[:, 1] - 0.005) / 0.031, q[:, 0] / 0.0258; screen = (np.abs(sx) < 0.98) & (np.abs(sy) < 0.98) & (q[:, 2] > 0.077) & (q[:, 2] < 0.0822); art = drawn(sx, sy); m["colour"][screen] = art[screen]; m["rough"][screen] = 0.12; glow = np.where(screen, 1.0, 0)
    elif name == "hose": m = made_of(p, n, edge, ao, hue("#34373a"), 0.62, 0.0, 0.5)
    elif name == "loops": m = made_of(p, n, edge, ao, ORANGE, 0.85, 0.0, 0.3)
    elif name in ("elbow", "knee-ribs", "ankle-ribs", "shoulder-ribs", "waist-ribs"): m = cloth_look(p, n, edge, ao, hue("#53585d"), limbs); m["rough"] -= 0.12
    elif name == "cloth":
        m = cloth_look(p, n, edge, ao, CLOTH, limbs); net = m["high"]
        def seams(q): tt, a, _ = s.THIGH(q); ts, b, _ = s.SHIN(q); a = np.where(ts > 0, b * 0.07, a * 0.10); arm = q[:, 0] > np.where(q[:, 1] > 0.98, 0.215, 0.32); side = np.abs(a - np.where(ts > 0, -0.115, -0.165)); return np.where(arm, 1, side), np.where(ts > 0, ts, tt)
        m["high"] = lambda q: net(q) + (lambda c, t: stitch(c - 0.0045, t) - 0.0008 * np.exp(-(c / 0.0012) ** 2))(*seams(q)); c, t = seams(p); m["colour"] = mix(m["colour"], hue("#8b8577"), np.exp(-((c - 0.0045) / 0.0009) ** 2) * step(0.2, 0.45, np.abs((t / 0.0052) % 1 - 0.5) * 2) * 0.7)
    elif name in ("belt", "thigh-straps", "shin-straps", "harness-straps", "belt-things"):
        m = made_of(p, n, edge, ao, WEB if name != "belt-things" else hue("#4a4a45"), 0.86, 0.0, 0.5); m["high"] = lambda q: 0.00055 * np.sin(q[:, 1] * 2 * np.pi / 0.0034) * (name != "belt-things") + 0.0012 * (clouds(q, 120, 8, 2) - 0.5)
        if name in ("thigh-straps", "harness-straps"): buckle = (s.even_(p) > 0.0275) if name == "thigh-straps" else ((np.abs(y - 1.425) < 0.0225) & (z > 0.05) & (s.trunk(p) - 0.012 > 0.0066)); m["colour"] = mix(m["colour"], hue("#2b2e31"), buckle.astype(F)); m["rough"] = np.where(buckle, 0.48, m["rough"])
    elif name == "glove": t, a, r = s.FORE(p); cuff = t < s.FORE.long * 1.04; m = cloth_look(p, n, edge, ao, hue("#54585b"), lambda q: (q[:, 0], q[:, 2])); tip = step(0.150, 0.160, np.linalg.norm(p - s.W, axis=1)); m["colour"] = mix(m["colour"], RUBBER * 1.3, np.maximum(tip, step(0.2, -0.35, n @ s.FORE.u))); m["rough"] -= 0.15 * tip
    elif name == "knee": m = made_of(p, n, edge, ao, hue("#303336"), 0.70, 0.0, 0.8, hue("#6c6e6f"))
    elif name == "boot": m = cloth_look(p, n, edge, ao, hue("#5b5e5f"), lambda q: (q[:, 2], q[:, 1]))
    elif name == "boot-plates": strap = np.abs((z - 0.060) * 0.80 - (0.105 - y) * 0.60) < 0.0165; m = plated(p, n, edge, ao, two(GREY, WEB, strap & (z > 0) & (z < 0.115)), 0.6)
    elif name in ("sole", "mast"): m = made_of(p, n, edge, ao, RUBBER, 0.82, 0.0, 0.6, hue("#515254"))
    lit = glow > 0
    if name in ("chest", "pack"): m["colour"][lit] = BLUE; m["metal"][lit] = 0; m["rough"][lit] = 0.3
    if screw is not None:
        r = screw(p); on = r < 0.0045; m["colour"] = mix(m["colour"], STEEL * 0.72, on.astype(F)); m["metal"] = np.where(on, 0.9, m["metal"]); m["rough"] = np.where(on, 0.45, m["rough"]); m["colour"] = mix(m["colour"], DIRT * 0.5, np.exp(-((r - 0.0056) / 0.0011) ** 2) * 0.7); before = m["high"]; bare = m.get("bare"); m["high"] = lambda q: screw_high(screw(q))
    m["dust"] = dusty(name, p, n, edge, ao, clouds(p, 24, 77)) * (1 - lit); m["glow"] = glow; m["colour"] = np.clip(m["colour"], 0, 1); return m
# What a screen shows: a curve, bars and rows, in cold blue.
def drawn(x, y):
    c = np.tile(np.array([0.03, 0.10, 0.17], F), (len(x), 1)); on = lambda m, h, k=1.0: c.__setitem__(m, np.array(h, F) * k); wave = 0.35 + 0.22 * np.sin(x * 9) * np.exp(-((x + 0.3) * 1.6) ** 2) + 0.05 * np.sin(x * 31); left = x < 0.25
    on(left & (np.abs(y - wave) < 0.055), (0.45, 0.85, 1.0)); on(left & (np.abs((y * 4) % 1 - 0.5) < 0.05) & (y > 0), (0.06, 0.18, 0.27)); bar = np.floor((x - 0.36) / 0.15); high = np.array([0.55, 0.9, 0.35, 0.7])[np.clip(bar, 0, 3).astype(int)]; on((x > 0.36) & (x < 0.94) & ((x - 0.36) % 0.15 < 0.10) & (y > -0.75) & (y < -0.75 + high * 1.5), (0.35, 0.78, 1.0)); on((x > 0.51) & (x < 0.61) & (y > 0.3) & (y < 0.6), (1.0, 0.55, 0.15))
    for k in range(3): row = np.abs(y + 0.28 + 0.24 * k) < 0.06; on(row & (x > -0.85) & (x < -0.85 + (0.9, 0.62, 0.78)[k]), (0.55, 0.72, 0.8), 0.8)
    return c
def coat(name): return {"arm-band": [0, 255, 0, 0], "helmet": [255, 0, 0, 0]}.get(name, [255 if name in ("chest", "shoulder", "forearm", "thigh", "shin", "pack") else 0, 0, 0, 0])
