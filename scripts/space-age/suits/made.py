"""What things made by people are of, and what use has done to them: painted plates, metal, cloth, a screen. For paint.py and the vehicles. Colours as one sees them, 0 to 1; heights in metres."""
import cv2, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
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
# What a screen shows: a curve, bars and rows, in cold blue.
def drawn(x, y):
    c = np.tile(np.array([0.03, 0.10, 0.17], F), (len(x), 1)); on = lambda m, h, k=1.0: c.__setitem__(m, np.array(h, F) * k); wave = 0.35 + 0.22 * np.sin(x * 9) * np.exp(-((x + 0.3) * 1.6) ** 2) + 0.05 * np.sin(x * 31); left = x < 0.25
    on(left & (np.abs(y - wave) < 0.055), (0.45, 0.85, 1.0)); on(left & (np.abs((y * 4) % 1 - 0.5) < 0.05) & (y > 0), (0.06, 0.18, 0.27)); bar = np.floor((x - 0.36) / 0.15); high = np.array([0.55, 0.9, 0.35, 0.7])[np.clip(bar, 0, 3).astype(int)]; on((x > 0.36) & (x < 0.94) & ((x - 0.36) % 0.15 < 0.10) & (y > -0.75) & (y < -0.75 + high * 1.5), (0.35, 0.78, 1.0)); on((x > 0.51) & (x < 0.61) & (y > 0.3) & (y < 0.6), (1.0, 0.55, 0.15))
    for k in range(3): row = np.abs(y + 0.28 + 0.24 * k) < 0.06; on(row & (x > -0.85) & (x < -0.85 + (0.9, 0.62, 0.78)[k]), (0.55, 0.72, 0.8), 0.8)
    return c
