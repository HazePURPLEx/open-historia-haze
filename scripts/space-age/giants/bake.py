# Open Historia: Jupiter's and Saturn's clouds, one picture each (public/space/giants/). (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Nothing is taken from a photo: the colour of every latitude is written down here by hand, and then those bands are stirred, as the winds of such a world stir them. Wherever a bit of cloud is now,
# it is followed back to where it began (a wind that has no sources: round eddies, storms, and east and west winds beside each other), and has the colour of that place.
#   python3 scripts/space-age/giants/bake.py jupiter 4096 out.webp
# For the giants of other stars there is one set of whirls that all of them wear, each in the colours of its own bands (src/Game/Space/world/windsGl.js): how far from the north or the south each bit
# of cloud has come, and its fine threads. Two grey pictures:   python3 scripts/space-age/giants/bake.py whirls 4096 whirls.webp threads.webp
# West to east from 180 degrees, north down. Needs numpy, scipy and Pillow.
import sys
from multiprocessing import get_context
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

which, W, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
H, RAD = W // 2, np.pi / 180
rng = np.random.default_rng({"jupiter": 11, "whirls": 23}.get(which, 5))

# (latitude, colour as on a screen), from the south pole up.
JUPITER = [(-90, 128, 122, 122), (-74, 140, 132, 128), (-64, 158, 146, 134), (-57, 146, 132, 120), (-52, 180, 166, 148), (-47, 158, 140, 122), (-42, 204, 190, 168), (-38, 172, 150, 128), (-34, 196, 176, 150), (-30, 232, 222, 204), (-25, 228, 214, 192),
           (-21, 190, 146, 112), (-18, 156, 112, 86), (-14, 196, 160, 132), (-11, 148, 104, 78), (-8, 172, 124, 92), (-6, 226, 212, 186), (-3, 236, 226, 206), (0, 222, 206, 178), (3, 238, 228, 208), (6, 220, 204, 180), (8, 148, 112, 92), (11, 146, 96, 68), (13.5, 176, 130, 98), (16, 150, 102, 74), (18, 198, 160, 124),
           (21, 234, 224, 206), (24, 222, 206, 182), (27, 178, 140, 108), (30, 206, 188, 164), (34, 218, 206, 186), (38, 178, 160, 138), (43, 200, 186, 166), (48, 164, 148, 132), (54, 176, 164, 150), (62, 152, 144, 138), (74, 136, 132, 132), (90, 124, 122, 126)]
SATURN = [(-90, 200, 191, 167), (-78, 214, 203, 174), (-66, 191, 175, 140), (-58, 216, 198, 158), (-50, 183, 161, 119), (-42, 217, 195, 152), (-36, 194, 166, 117), (-30, 227, 206, 161), (-23, 195, 164, 112), (-17, 223, 198, 146), (-12, 199, 166, 109), (-7, 235, 216, 171), (-3, 251, 242, 211), (0, 240, 224, 186),
          (3, 252, 245, 218), (8, 239, 219, 175), (13, 196, 160, 103), (18, 227, 203, 150), (24, 193, 162, 109), (31, 224, 203, 157), (37, 192, 166, 122), (43, 214, 198, 153), (50, 184, 166, 126), (57, 210, 197, 162), (66, 193, 181, 149), (77, 215, 207, 186), (84, 199, 189, 169), (90, 179, 166, 142)]
KEYS = JUPITER if which == "jupiter" else SATURN

la0 = (0.5 - (np.arange(H) + 0.5) / H) * np.pi
lo0 = ((np.arange(W) + 0.5) / W - 0.5) * 2 * np.pi


def lattice(n=64):
    g = rng.normal(size=(n, n, n, 3)); return (g / np.linalg.norm(g, axis=-1, keepdims=True)).astype(np.float32)


GRID = lattice()


def noise(p):
    i = np.floor(p).astype(np.int32); f = (p - i).astype(np.float32); u = f * f * f * (f * (f * 6 - 15) + 10); total = 0
    for c in range(8):
        o = np.array([c & 1, (c >> 1) & 1, (c >> 2) & 1]); j = (i + o) & 63; g = GRID[j[..., 0], j[..., 1], j[..., 2]]; d = f - o
        w = np.prod(np.where(o == 1, u, 1 - u), axis=-1); total = total + w * (g * d).sum(-1)
    return total


def clouds(p, octaves, gain=0.5, step=2.03):
    total, much = 0, 1.0
    for n in range(octaves):
        total = total + much * noise(p + 17.3 * n); p = p * step; much *= gain
    return total


def ball(la, lo):
    return np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1)


# --- The wind, on a coarser net: from one height map of it, so that nothing is pressed together or pulled apart. In degrees a step.
w, h = W // 2, H // 2
la = ((0.5 - (np.arange(h) + 0.5) / h) * np.pi)[:, None]; lo = (((np.arange(w) + 0.5) / w - 0.5) * 2 * np.pi)[None, :]
LA, LO = np.broadcast_to(la, (h, w)), np.broadcast_to(lo, (h, w)); P = ball(LA, LO); deg = LA / RAD
bump = lambda at, wide: np.exp(-((deg - at) / wide) ** 2)


def storm(lat, lon, wide, tall, much):
    d = (LO / RAD - lon + 180) % 360 - 180; r2 = (d / wide) ** 2 + ((deg - lat) / tall) ** 2; return much * np.exp(-r2 * 1.2)


if which == "jupiter":
    # Where it is wild: the dark belts, and behind the great spot.
    wild = 0.22 + 1.0 * bump(-14, 5.5) + 0.85 * bump(12, 4.5) + 0.35 * bump(28, 4) + 0.55 * bump(-40, 9) + 0.5 * bump(46, 10) + 0.35 * (np.abs(deg) > 55)
    behind = (LO / RAD + 68 + 360) % 360; wild += 1.1 * bump(-15, 5) * np.clip(1 - behind / 75, 0, 1) * (behind > 9)
    psi = wild * (1.0 * clouds(P * np.array([7, 7, 13]), 2) + 0.42 * clouds(P * np.array([20, 20, 34]) + 5, 2) + 0.15 * clouds(P * np.array([52, 52, 80]) + 9, 2)) * 0.8
    psi += storm(-22, -68, 9.5, 6.3, 3.6)
    for n, at in enumerate((-160, -138, -112, -84, 20, 44, 71)): psi += storm(-33.5 + 0.6 * np.sin(n * 2.4), at, 2.6, 1.9, 0.55)
    for n, at in enumerate((-20, 5, 118, 150)): psi += storm(14.5 + 0.5 * (n % 2), at, 3.2, 1.3, -0.5)
    # The plumes between the bright middle and the dark belt north of it, thirteen round the ball.
    psi += 0.42 * bump(7, 2.2) * np.sin(13 * LO + 1.1 * np.sin(3 * LO + 1) + 0.8 * np.sin(5 * LO))
    jets = 1.3 * np.sin(deg * RAD * 14.5) * np.cos(LA) + 1.3 * bump(6, 3) + 1.0 * bump(-7, 3) - 1.5 * bump(-17.5, 2.5) + 1.2 * bump(-27, 2.5) + 1.6 * bump(23.5, 2) - 0.9 * bump(14, 2)
    steps, dt = 130, 0.085
elif which == "whirls":
    # Wild and calm belts by turns. The storms stand where windsGl.js turns them (EYES there), well inside a band (EDGES there).
    wild = 0.30 + 0.75 * bump(-35, 7) + 0.95 * bump(-17, 5) + 0.25 * bump(0, 5) + 0.9 * bump(16, 5) + 0.35 * bump(33, 6) + 0.75 * bump(49, 6) + 0.3 * (np.abs(deg) > 58)
    psi = wild * (1.75 * clouds(P * np.array([5, 5, 9]), 2) + 0.55 * clouds(P * np.array([17, 17, 29]) + 5, 2) + 0.17 * clouds(P * np.array([48, 48, 74]) + 9, 2)) * 0.85
    for at, lat_, wide, tall, much in ((-110, -35, 9.5, 6, 3.4), (10, -35.5, 7.5, 5, 2.4), (120, -34.5, 5.5, 4, 1.4), (-40, -18, 7, 4.5, 2.0), (80, 16, 5, 3.4, -1.1), (-150, 16.5, 4, 2.8, -0.8), (-70, 33, 4.6, 3.2, -1.0), (150, 49, 6.5, 4.2, -1.7)):
        psi = psi * (1 - 0.9 * storm(lat_, at, wide / np.cos(lat_ * RAD) * 1.1, tall * 1.1, 1)) + storm(lat_, at, wide / np.cos(lat_ * RAD) * 0.85, tall * 0.85, much)
    jets = 1.2 * np.sin(deg * RAD * 13.5) * np.cos(LA) + 1.2 * bump(8, 2.5) - 1.0 * bump(-9, 2.5) + 1.3 * bump(-27, 2.5) - 1.2 * bump(24, 2.5) + 1.0 * bump(41, 2.5) - 0.9 * bump(-44, 2.5)
    steps, dt = 130, 0.085
else:
    wild = 0.12 + 0.25 * bump(38, 7) + 0.22 * bump(-38, 8) + 0.2 * (np.abs(deg) > 58)
    psi = wild * (1.0 * clouds(P * np.array([6, 6, 26]), 2) + 0.35 * clouds(P * np.array([18, 18, 60]) + 5, 2))
    psi += 0.12 * bump(77, 2.5) * np.cos(6 * LO)
    jets = 0.5 * np.sin(deg * RAD * 13) * np.cos(LA) + 1.2 * bump(0, 9)
    steps, dt = 70, 0.09

dlat = np.pi / h; dlon = 2 * np.pi / w; cos = np.maximum(np.cos(LA), 0.06)
north = np.gradient(psi, axis=0) / -dlat * RAD * 6; east = (np.roll(psi, -1, 1) - np.roll(psi, 1, 1)) / (2 * dlon) / cos * RAD * 6
U = (-north + jets) / cos; V = east  # degrees of longitude and latitude a step
del north, east

# --- Followed back.
Uw, Vw = np.pad(U, ((1, 1), (2, 2)), mode="wrap").astype(np.float32), np.pad(V, ((1, 1), (2, 2)), mode="wrap").astype(np.float32)
Uw[0], Uw[-1], Vw[0], Vw[-1] = Uw[1], Uw[-2], Vw[1], Vw[-2]


def wind(lat, lon):
    at = [np.clip((90 - lat) / 180 * h - 0.5, 0, h - 1) + 1, ((lon + 180) % 360) / 360 * w - 0.5 + 2]
    return map_coordinates(Uw, at, order=1, mode="nearest"), map_coordinates(Vw, at, order=1, mode="nearest")


# Where the clouds of these latitudes and longitudes (lists, in radians) began.
def followed(las, los):
    LAT = np.repeat((las / RAD)[:, None], len(los), 1).astype(np.float32); LON = np.repeat((los / RAD)[None, :], len(las), 0).astype(np.float32)
    for n in range(steps):
        u, v = wind(LAT, LON); u, v = wind(LAT - v * dt / 2, LON - u * dt / 2); LAT -= v * dt; LON -= u * dt; np.clip(LAT, -89.9, 89.9, out=LAT)
    return LAT, LON


if which == "whirls":
    LAT, LON = followed(la0, lo0)
    came = LAT - (la0 / RAD)[:, None]; print("came from", np.percentile(came, [0.1, 1, 50, 99, 99.9]).round(1))
    Q = ball(LAT * RAD, LON * RAD).astype(np.float32)
    threads = noise(np.stack([LAT * 1.0, Q[..., 0] * 1.5, Q[..., 1] * 1.5 + 9], -1)) * 0.5 + noise(np.stack([LAT * 2.9, Q[..., 0] * 3 + 4, Q[..., 1] * 3], -1)) * 0.5 + clouds(Q * np.array([26, 26, 60], np.float32) + 3, 4) * 0.34
    for grey, name in ((0.5 + came / 40, out), (0.5 + threads * 0.62, sys.argv[4])): Image.fromarray((np.clip(grey, 0, 1) * 255 + 0.5).astype(np.uint8)).save(name, quality=90 if name == out else 78, method=6)
    sys.exit()

# --- The colours where each bit began: the bands, their fine threads, and a little unlike all along.
keys = np.array(KEYS, float); fine = np.linspace(-90, 90, 3601)
from scipy.interpolate import PchipInterpolator
table = PchipInterpolator(keys[:, 0], (keys[:, 1:] / 255) ** 2.2)(fine)


# It is painted in strips, each at twice the size and then made half as large, or the edges between two colours would go in small steps.
def painted(rows):
    H, W = len(rows) * 2, len(lo0) * 2; la0 = (0.5 - (np.arange(rows[0] * 2, rows[0] * 2 + H) + 0.5) / (W // 2)) * np.pi; los = ((np.arange(W) + 0.5) / W - 0.5) * 2 * np.pi; LAT, LON = followed(la0, los)
    Q = ball(LAT * RAD, LON * RAD).astype(np.float32); waves = clouds(Q * np.array([3, 3, 9], np.float32), 3)
    where = LAT + waves * (2.2 if which == "jupiter" else 1.0); index = np.clip((where + 90) * 20, 0, 3600)
    colour = np.stack([np.interp(index, np.arange(3601), table[:, k]) for k in range(3)], -1).astype(np.float32)
    threads = noise(np.stack([where * (1.1 if which == "jupiter" else 0.9), Q[..., 0] * 1.5, Q[..., 1] * 1.5 + 9], -1)) * 0.6 + noise(np.stack([where * 3.1, Q[..., 0] * 3 + 4, Q[..., 1] * 3], -1)) * 0.4
    grain = clouds(Q * np.array([26, 26, 60], np.float32) + 3, 4)
    if which == "jupiter":
        colour *= (1 + 0.34 * threads + 0.34 * grain)[..., None]
        warm = clouds(Q * np.array([5, 5, 16], np.float32) + 21, 3)[..., None]; colour *= 1 + warm * np.array([0.10, -0.06, -0.28])
        lat, lon = np.repeat((la0 / RAD)[:, None], W, 1), np.repeat((los / RAD)[None, :], H, 0)

        def laid(at_lat, at_lon, wide, tall, tint, much, edge=0.35):
            nonlocal colour
            d = (lon - at_lon + 180) % 360 - 180; r = np.sqrt((d / wide) ** 2 + ((lat - at_lat) / tall) ** 2); r = r + 0.10 * clouds(ball(lat * RAD, lon * RAD) * 22 + at_lon, 3); k = np.clip((1 - r) / edge, 0, 1); k = (k * k * (3 - 2 * k) * much)[..., None]
            colour = colour * (1 - k) + (np.array(tint) / 255) ** 2.2 * (1 + 0.5 * grain[..., None]) * k; return r
        # The great red spot in its pale hollow, wound up inside; the white ovals; the dark barges; the grey-blue feet of the plumes.
        laid(-22.3, -68, 11.8, 7.6, (232, 218, 196), 0.85, 0.3); r = laid(-22, -68, 8.2, 5.2, (188, 112, 82), 0.95, 0.28)
        d = (lon + 68 + 180) % 360 - 180; turn = np.arctan2((lat + 22) / 5.2, d / 8.2); inside = np.clip(1 - r, 0, 1); colour *= (1 + 0.16 * np.sin(2 * turn + 13 * r + 2.5 * grain) * np.clip(inside * 4, 0, 1) * (r < 1))[..., None]
        laid(-22, -68, 3.4, 1.9, (166, 88, 64), 0.6, 0.8)
        for n, at in enumerate((-160, -138, -112, -84, 20, 44, 71)): laid(-33.5 + 0.6 * np.sin(n * 2.4), at, 2.5 + 0.4 * (n % 3), 1.8, (238, 230, 214), 0.85, 0.5)
        for n, at in enumerate((-20, 5, 118, 150)): laid(14.5 + 0.5 * (n % 2), at, 3.0, 1.1, (104, 62, 42), 0.75, 0.6)
        foot = np.clip(np.sin(13 * LON * RAD + 1.1 * np.sin(3 * LON * RAD + 1) + 0.8 * np.sin(5 * LON * RAD)) * 1.4 - 0.35, 0, 1) * np.exp(-((where - 6.2) / 1.5) ** 2) * 0.8
        colour = colour * (1 - foot[..., None]) + (np.array((118, 124, 136)) / 255) ** 2.2 * foot[..., None]
    else:
        colour *= (1 + 0.22 * threads + 0.04 * grain)[..., None]
        # The far north is a little bluer and grey, and its six-sided wind is dark inside.
        k = np.clip((LAT - 58) / 25, 0, 1)[..., None] * 0.3; colour = colour * (1 - k) + colour * np.array([0.90, 0.95, 1.10]) * k
        lat, lon = np.repeat(la0 / RAD, W).reshape(H, W), np.repeat((los / RAD)[None, :], H, 0); edge = 77.3 + 0.75 * np.cos(6 * lon * RAD); dark = np.clip((lat - edge) / 0.8, 0, 1)[..., None]; colour *= 1 - dark * np.array([0.16, 0.14, 0.20])
    colour = np.clip(colour, 0, 1).reshape(H // 2, 2, W // 2, 2, 3).mean((1, 3)); return (colour ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)


with get_context("fork").Pool() as hands: Image.fromarray(np.concatenate(hands.map(painted, [np.arange(k, min(H, k + 64)) for k in range(0, H, 64)], 1))).save(out, quality=88, method=6)
