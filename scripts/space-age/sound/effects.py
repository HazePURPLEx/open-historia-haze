"""Engines, guns, the hyperdrive and the black hole. The ships and how fast they shoot are those of src/Game/Space/fly/flight.js."""
from kit import *

# How hard the engine burns over the sample: standing, W, Shift with W, let go.
LONG = 9.0
def burn(steady=None):
    if steady is not None: return np.full(n_of(LONG), float(steady))
    return smooth(curve(LONG, ((0, 0.07), (1.4, 0.07), (1.7, 0.62), (4.2, 0.62), (4.6, 1.2), (6.9, 1.2), (7.4, 0.07), (9, 0.05))), 0.3)
def fade(x, a=0.15, r=0.9): return x * (np.clip(np.arange(len(x)) / n_of(a), 0, 1) * np.clip((len(x) - np.arange(len(x))) / n_of(r), 0, 1))[:, None]
def tones(f, parts, wobble=0.0, seed=0):
    ph = np.cumsum(f) / SR; t = np.arange(len(f)) / SR; g = rng(seed)
    return sum(a * np.sin(TAU * (ph * k + wobble * np.sin(TAU * g.uniform(3, 7) * t + k)) + g.uniform(0, 6)) for k, a in parts)

def kestrel_engine(steady=None):
    b = burn(steady); m = Mix(LONG, tail=0.1, hall=1.2); jet = sweep_noise(LONG, 1, 200 + 3000 * b ** 1.3)
    whine = tones(210 + 330 * b, ((1, 0.5), (2.01, 0.3), (3.98, 0.14), (6.03, 0.06)), 0.02, 2)
    m.add(jet, gain=1, p=-0.15); m.add(sweep_noise(LONG, 3, 160 + 2400 * b ** 1.3), gain=0.7, p=0.3); m.add(whine * (0.25 + 0.75 * b), gain=0.5, send=0.35); m.add(tones(52 + 26 * b, ((1, 1), (2, 0.4))), gain=0.55, send=0)
    x = m.out()[: n_of(LONG)] * (0.16 + 0.8 * b)[:, None]; return x if steady is not None else fade(x)
def anvil_engine(steady=None):
    b = burn(steady); m = Mix(LONG, tail=0.1, hall=1.2); f = 34 + 22 * b; beat = 0.62 + 0.38 * np.sin(TAU * np.cumsum(5.5 + 7 * b) / SR) ** 3
    growl = np.tanh(saw(f, 260 + 900 * b) * 1.8 + saw(f * 1.507, 200 + 700 * b, 0.3) * 1.2)
    m.add(growl * beat, gain=1.0, send=0.1); m.add(sweep_noise(LONG, 11, 130 + 750 * b) * (0.6 + 0.4 * beat), gain=1.0); m.add(tones(f, ((1, 1), (2, 0.7))), gain=0.7, send=0)
    x = m.out()[: n_of(LONG)] * (0.18 + 0.8 * b)[:, None]; return x if steady is not None else fade(x)
def splinter_engine(steady=None):
    b = burn(steady); m = Mix(LONG, tail=0.1, hall=1.8); f = 88 + 74 * b; t = t_of(LONG)
    for i, d in enumerate((1, 1.006, 1.497, 2.005, 2.99)): m.add(tones(f * d, ((1, 1), (2, 0.35), (3, 0.3), (5, 0.14 )), 0.05, 20 + i) * (0.7 + 0.3 * np.sin(TAU * (0.6 + 0.23 * i) * t + i)), gain=(0.6, 0.6, 0.34, 0.26, 0.14)[i], p=(-0.5, 0.5, -0.2, 0.2, 0)[i], send=0.3)
    m.add(band(noise(LONG, 27), 1800, 5200) * (0.5 + 0.5 * np.sin(TAU * np.cumsum(28 + 40 * b) / SR)) * b, gain=0.55, send=0.3); m.add(sweep_noise(LONG, 28, 110 + 260 * b), gain=0.55)
    x = m.out()[: n_of(LONG)] * (0.2 + 0.75 * b)[:, None]; return x if steady is not None else fade(x)
def bastion_engine(steady=None):
    b = burn(steady); b = smooth(b, 0.5); m = Mix(LONG, tail=0.1, hall=2.4)
    for i, (d, p) in enumerate(((1, -0.4), (1.017, 0.4), (2.003, -0.2), (2.03, 0.2), (3.01, 0))): m.add(np.tanh(saw((27 + 9 * b) * d, 180 + 420 * b, i * 0.2) * 1.4), gain=(0.7, 0.7, 0.5, 0.5, 0.25)[i], p=p, send=0.25)
    m.add(sweep_noise(LONG, 31, 95 + 420 * b), gain=1.3, p=-0.25); m.add(sweep_noise(LONG, 32, 95 + 420 * b), gain=1.3, p=0.25)
    x = m.out()[: n_of(LONG)] * (0.22 + 0.7 * b)[:, None]; return x if steady is not None else fade(x)

def bolt(seed):
    s = 0.22; t = t_of(s); g = rng(seed); top = g.uniform(1500, 1750)
    x = np.sin(TAU * np.cumsum(130 + top * np.exp(-t / 0.021)) / SR) * np.exp(-t / 0.05) * 0.75 + saw(95 + top * 0.5 * np.exp(-t / 0.03), 2600.0) * np.exp(-t / 0.035) * 0.4
    x += np.sin(TAU * np.cumsum(70 + 90 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.06) * 0.8 + band(noise(s, seed), 1800, 8000) * np.exp(-t / 0.007) * 0.7
    return np.tanh(x * 1.5) * np.clip((s - t) / 0.05, 0, 1)
def kestrel_guns():
    m = Mix(4.6, tail=1.5, hall=1.4); i = 0
    for start, many in ((0.1, 6), (1.0, 6), (1.95, 16)):
        for k in range(many): m.add(bolt(100 + i), start + k * 0.075, 0.6, -0.45 if i % 2 else 0.45, 0.16); i += 1
    m.add(boom(140, 2.2, 60, 3200, 0.4), 3.2, 0.6, 0.15, 0.35); return m.out()
def slug(seed):
    s = 1.5; t = t_of(s); x = np.sin(TAU * np.cumsum(36 + 230 * np.exp(-t / 0.024)) / SR) * np.exp(-t / 0.24) * 1.3
    x += sweep_noise(s, seed, 110 + 5200 * np.exp(-t / 0.05)) * np.exp(-t / 0.13) * 0.8 + band(noise(s, seed + 1), 350, 1100) * np.exp(-t / 0.35) * 0.12; clang = sum(np.sin(TAU * f * t) * np.exp(-t / d) * a for f, d, a in ((311, 0.35, 0.1), (547, 0.24, 0.08), (893, 0.16, 0.06), (1410, 0.1, 0.04)))
    return np.tanh((x + clang) * 1.7) * np.clip((s - t) / 0.2, 0, 1)
def anvil_gun():
    m = Mix(5.0, tail=2, hall=2.2)
    for k in range(3):
        at = 0.45 + k * 0.95; t = t_of(0.4); m.add(tones(90 + 420 * (t / 0.4) ** 2, ((1, 0.5), (2, 0.3), (3, 0.12))) * (t / 0.4) ** 2 * np.clip((0.4 - t) / 0.02, 0, 1), at - 0.41, 0.22, 0, 0.2); m.add(slug(160 + k * 5), at, 0.95, 0, 0.3)
    m.add(boom(180, 3, 40, 2200, 0.75), 3.25, 0.7, -0.2, 0.5); return m.out()
def splinter_beam():
    s = 4.6; m = Mix(s, tail=1.5, hall=1.6); t = t_of(s); o = smooth(curve(s, ((0, 0), (0.45, 0.3), (0.55, 1), (3.3, 1), (3.5, 0), (s, 0))), 0.04); f = curve(s, ((0, 70), (0.5, 196), (3.3, 204), (3.7, 60), (s, 50)))
    core = np.tanh((saw(f, 5200.0) + saw(f * 1.009, 4800.0, 0.4) + 0.8 * saw(f * 0.5, 1800.0, 0.2)) * 1.3) * (0.8 + 0.2 * np.sin(TAU * 47 * t))
    m.add(core * o, gain=0.42, send=0.2); m.add(band(noise(s, 201), 2400, 9000) * (0.6 + 0.4 * np.sin(TAU * 94 * t)) * o, gain=0.32, p=0.3, send=0.2); m.add(band(noise(s, 202), 1500, 6000) * o, gain=0.2, p=-0.4)
    m.add(tones(np.full(len(t), 49.0), ((1, 1), (2, 0.6))) * o, gain=0.5, send=0); c = t_of(0.55); m.add(tones(180 + 1500 * (c / 0.55) ** 3, ((1, 0.5), (1.5, 0.3), (2.02, 0.2))) * (c / 0.55) ** 1.5 * np.clip((0.55 - c) / 0.02, 0, 1), 0, 0.3, 0, 0.4)
    for k, at in enumerate((0.05, 0.16)): m.add(metal(210 + k, 0.2, 1200, 5000, 0.03), at, 0.5, 0.4 - 0.8 * k, 0.4)
    m.add(bolt(215), 0.52, 0.5, 0, 0.3); m.add(boom(220, 2.6, 52, 3600, 0.5), 3.0, 0.7, 0.1, 0.4); return m.out()
def missile(seed):
    s = 1.7; t = t_of(s); x = sweep_noise(s, seed, 500 + 4200 * np.exp(-t / 0.5)) * np.clip(t / 0.03, 0, 1) * np.exp(-t / 0.42) * 0.8 + band(noise(s, seed + 1), 600, 2600) * np.exp(-t / 0.5) * 0.25
    x += np.sin(TAU * np.cumsum(60 + 120 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.09) * 0.9; return np.tanh(x * 1.2) * np.clip((s - t) / 0.3, 0, 1)
def bastion_missiles():
    m = Mix(6.2, tail=2, hall=2.4)
    for k in range(5):
        x = missile(240 + 3 * k); go = np.linspace(-0.5 if k % 2 else 0.5, 0.1, len(x)); a = (go + 1) * np.pi / 4; m.add(np.stack([x * np.cos(a), x * np.sin(a)], 1), 0.1 + k * 0.3, 0.6, send=0.25)
        m.add(boom(260 + 11 * k, 2.8, 46 + 5 * k, 2600, 0.5), 2.3 + k * 0.27 + (k % 2) * 0.06, 0.5 + 0.05 * k, (-0.5, 0.4, -0.1, 0.6, 0)[k], 0.45)
    return m.out()

def hyperdrive():
    s = 10.5; m = Mix(s, tail=2.5, hall=4.0); go = 4.0; end = 8.2
    # Gathering: it climbs, trembles faster and faster, then everything is sucked away.
    t = t_of(go); u = t / go; stop = np.clip((go - 0.1 - t) / 0.03, 0, 1)
    for i, k in enumerate((1, 1.498, 2.0, 3.01)): m.add(saw(55 * k * 2 ** (2.6 * u ** 2), 300 + 4200 * u ** 2, i * 0.23) * (0.65 + 0.35 * np.sin(TAU * np.cumsum(3 + 22 * u ** 2) / SR)) * u ** 1.3 * stop, 0, 0.3 / (1 + 0.4 * i), (-0.5, 0.5, -0.25, 0.25)[i], 0.3)
    m.add(sweep_noise(go, 300, 80 + 5000 * u ** 3) * u ** 1.6 * stop, 0, 0.42); r = t_of(0.9); m.add(cymbal(301, 0.9, 0.85) * np.clip((0.88 - r) / 0.02, 0, 1), go - 0.98, 0.4, 0, 0.5)
    # The jump, and the road between the stars.
    m.add(boom(305, 4, 36, 6500, 1.0), go, 1.15, 0, 0.5); v = t_of(end - go); w = v / v[-1]; e = np.clip(v / 0.05, 0, 1) * np.clip((v[-1] - v) / 0.12, 0, 1)
    fall = 1500 * np.exp(-v / 0.35) + 118 + 10 * np.sin(TAU * 0.4 * v)
    for i, d in enumerate((1, 1.008, 1.5, 2.01)): m.add(tones(fall * d, ((1, 1), (2, 0.4), (3, 0.2)), 0.03, 310 + i) * e, go, (0.22, 0.22, 0.16, 0.1)[i], (-0.7, 0.7, 0.3, -0.3)[i], 0.45)
    for i in (0, 1): x = sweep_noise(end - go, 320 + i, 420 + 2600 * np.exp(-v / 0.6) + 260 * np.sin(TAU * (0.55 + 0.2 * i) * v + 2 * i)); m.add(x * e, go, 0.5, 0.75 - 1.5 * i, 0.2)
    g = rng(330)
    for k in range(46):
        # Stars going by, from the middle out to one side.
        L = g.uniform(0.18, 0.45); q = t_of(L); x = band(noise(L, 340 + k), g.uniform(900, 2500), g.uniform(4000, 9000)) * np.sin(np.pi * q / L) ** 2; side = g.choice((-1, 1)); a = (side * np.linspace(0.1, 1, len(q)) + 1) * np.pi / 4; m.add(np.stack([x * np.cos(a), x * np.sin(a)], 1), go + 0.25 + g.random() * (end - go - 0.8), 0.3, send=0.3)
    # Out at the new star.
    m.add(boom(390, 2.2, 42, 1500, 0.55), end, 0.75, 0, 0.7); z = t_of(1.6); m.add(tones(110 * 2 ** (2 * np.exp(-z / 0.12)), ((1, 1), (2, 0.3))) * np.exp(-z / 0.45), end, 0.4, 0, 0.6)
    return m.out()

def black_hole():
    """Goes round for ever. It always seems to sink and never gets to the bottom: each voice falls an octave a round and hands over to the one above."""
    s = 24.0; m = Mix(s, loop=True, tail=9, hall=6.0, dark=2600); t = t_of(s); low_ = 24.5
    for v in range(7):
        x = v - t / s; f = low_ * 2.0 ** x; a = np.exp(-((x - 2.1) / 1.25) ** 2) * np.clip(x + 1, 0, 1) * np.clip(6 - x, 0, 1); ph = TAU * np.cumsum(f) / SR; off = ph[-1] % TAU
        ph = ph + (-off) * t / s # whole turns, so that the next voice takes over in step
        for side, sway in ((-0.6, 0), (0.6, 1)): m.add(np.sin(ph + 0.8 * np.sin(TAU * (3 + sway) * t / s)) * a * (0.72 + 0.28 * np.sin(TAU * (5 + 2 * sway) * t / s + v)), 0, 0.5, side, 0.25)
    for f, k, a in ((32.70, 1, 0.55), (65.41, 2, 0.5), (69.30, 3, 0.22), (98.0, 4, 0.18)): f = round(f * s) / s; m.add(np.sin(TAU * f * t) * (0.62 + 0.38 * np.sin(TAU * k * t / s * 2 + k)), 0, a, 0, 0.15)
    n = rng(400).standard_normal(len(t)); n3 = np.concatenate([n, n]) # (the same noise twice, and the second half kept: no seam)
    for lo, hi, a, k in ((28, 90, 1.0, 2), (140, 320, 0.35, 3), (500, 900, 0.09, 5)): x = unit(band(n3, lo, hi)[len(n):]) * (0.55 + 0.45 * np.sin(TAU * k * t / s)); m.add(x, 0, a * 0.5, 0.3 if k % 2 else -0.3, 0.4)
    # Now and then something great groans.
    for at, f in ((4.5, 87.3), (12.5, 73.4), (18.5, 116.5)): q = t_of(4.5); e = np.sin(np.pi * q / 4.5) ** 2; m.add(np.tanh(saw(f * 2 ** (-0.35 * q / 4.5), 500 * e + 90) * 1.5) * e, at, 0.2, 0, 1.0)
    return m.out()

# ---- for the game: each thing by itself, to be played when it happens
def round_(x, least=4.0, most=5.6, over=1.2):
    """A piece of a steady sound that goes round: cut where its end is most like its beginning, and the two laid over each other."""
    k = n_of(over); start = n_of(1.0); mono = x.mean(1); head = mono[start:start + k]; best = max(range(n_of(least), n_of(most), 7), key=lambda L: np.dot(head, mono[start + L:start + L + k])); u = np.linspace(0, 1, k)[:, None]
    a, b = x[start:start + k], x[start + best:start + best + k]; like = np.clip((a * b).mean() / np.sqrt((a ** 2).mean() * (b ** 2).mean()), 0, 1); up, down = np.sin(u * np.pi / 2), np.cos(u * np.pi / 2); even = np.sqrt(up ** 2 + down ** 2 + 2 * like * up * down)
    y = x[start:start + best].copy(); y[:k] = (a * up + b * down) / even; return y
def engine_round(ship, steady): return lambda: round_(globals()[f"{ship}_engine"](steady))
def alone(x, p=0.0, send=0.25, hall=1.4, tail=1.2):
    m = Mix(len(x) / SR, tail=tail, hall=hall); m.add(x, 0, 1, p, send); return m.out()
def beam_round():
    t = t_of(LONG); core = np.tanh((saw(np.full(len(t), 200.0), 5200.0) + saw(np.full(len(t), 201.8), 4800.0, 0.4) + 0.8 * saw(np.full(len(t), 100.0), 1800.0, 0.2)) * 1.3) * (0.8 + 0.2 * np.sin(TAU * 47 * t)); m = Mix(LONG, tail=0.1, hall=1.6)
    m.add(core, gain=0.42, send=0.2); m.add(band(noise(LONG, 201), 2400, 9000) * (0.6 + 0.4 * np.sin(TAU * 94 * t)), gain=0.32, p=0.3, send=0.2); m.add(band(noise(LONG, 202), 1500, 6000), gain=0.2, p=-0.4); m.add(tones(np.full(len(t), 50.0), ((1, 1), (2, 0.6))), gain=0.5, send=0); return round_(m.out()[: n_of(LONG)], 2.0, 3.0, 0.8)
def beam_opens():
    c = t_of(0.55); m = Mix(0.6, tail=1, hall=1.4); m.add(tones(180 + 1500 * (c / 0.55) ** 3, ((1, 0.5), (1.5, 0.3), (2.02, 0.2))) * (c / 0.55) ** 1.5 * np.clip((0.55 - c) / 0.05, 0, 1), 0, 0.5, 0, 0.4)
    for k, at in enumerate((0.03, 0.12)): m.add(metal(210 + k, 0.2, 1200, 5000, 0.03), at, 0.6, 0.4 - 0.8 * k, 0.4)
    return m.out()
def tick():
    s = 0.25; t = t_of(s); x = band(noise(s, 500), 900, 6000) * np.exp(-t / 0.012) + sum(np.sin(TAU * f * t) * np.exp(-t / d) * a for f, d, a in ((640, 0.05, 0.4), (1710, 0.03, 0.25))); return np.tanh(x * 1.2) * np.clip((s - t) / 0.05, 0, 1)
def thud():
    s = 0.8; t = t_of(s); x = np.sin(TAU * np.cumsum(48 + 90 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.16) * 1.2 + sweep_noise(s, 510, 120 + 1800 * np.exp(-t / 0.05)) * np.exp(-t / 0.1) * 0.6 + sum(np.sin(TAU * f * t) * np.exp(-t / d) * a for f, d, a in ((187, 0.3, 0.2), (402, 0.18, 0.14), (733, 0.1, 0.1))); return np.tanh(x * 1.3) * np.clip((s - t) / 0.1, 0, 1)
# The way between two worlds, for a ship he flies: as long as it takes, so its three parts by themselves. Made as in `hyperdrive`.
def way_begins():
    go = 1.5; m = Mix(go + 1.5, tail=2.5, hall=4.0); t = t_of(go); u = t / go; stop = np.clip((go - 0.06 - t) / 0.03, 0, 1)
    for i, k in enumerate((1, 1.498, 2.0, 3.01)): m.add(saw(55 * k * 2 ** (2.6 * u ** 2), 300 + 4200 * u ** 2, i * 0.23) * (0.65 + 0.35 * np.sin(TAU * np.cumsum(5 + 22 * u ** 2) / SR)) * u ** 1.1 * stop, 0, 0.3 / (1 + 0.4 * i), (-0.5, 0.5, -0.25, 0.25)[i], 0.3)
    m.add(sweep_noise(go, 300, 80 + 5000 * u ** 3) * u ** 1.4 * stop, 0, 0.42); m.add(boom(305, 4, 36, 6500, 1.0), go, 1.15, 0, 0.5); return m.out()
def way_round():
    s = LONG; m = Mix(s, tail=0.1, hall=3.0); v = t_of(s); fall = 118 + 10 * np.sin(TAU * 0.4 * v)
    for i, d in enumerate((1, 1.008, 1.5, 2.01)): m.add(tones(fall * d, ((1, 1), (2, 0.4), (3, 0.2)), 0.03, 310 + i), 0, (0.22, 0.22, 0.16, 0.1)[i], (-0.7, 0.7, 0.3, -0.3)[i], 0.45)
    for i in (0, 1): m.add(sweep_noise(s, 320 + i, 420 + 260 * np.sin(TAU * (0.55 + 0.2 * i) * v + 2 * i)), 0, 0.5, 0.75 - 1.5 * i, 0.2)
    g = rng(330)
    for k in range(int(12 * s)):
        L = g.uniform(0.18, 0.45); q = t_of(L); x = band(noise(L, 340 + k), g.uniform(900, 2500), g.uniform(4000, 9000)) * np.sin(np.pi * q / L) ** 2; side = g.choice((-1, 1)); a = (side * np.linspace(0.1, 1, len(q)) + 1) * np.pi / 4; m.add(np.stack([x * np.cos(a), x * np.sin(a)], 1), g.random() * (s - 0.5), 0.3, send=0.3)
    return round_(m.out()[: n_of(s)])
def way_ends():
    m = Mix(2.4, tail=2.0, hall=3.0); m.add(boom(390, 2.2, 42, 1500, 0.55), 0, 0.75, 0, 0.7); z = t_of(1.6); m.add(tones(110 * 2 ** (2 * np.exp(-z / 0.12)), ((1, 1), (2, 0.3))) * np.exp(-z / 0.45), 0, 0.4, 0, 0.6); return m.out()
"""Engines, guns, the hyperdrive and the black hole. The ships and how fast they shoot are those of src/Game/Space/fly/flight.js."""
from kit import *

# How hard the engine burns over the sample: standing, W, Shift with W, let go.
LONG = 9.0
def burn(steady=None):
    if steady is not None: return np.full(n_of(LONG), float(steady))
    return smooth(curve(LONG, ((0, 0.07), (1.4, 0.07), (1.7, 0.62), (4.2, 0.62), (4.6, 1.2), (6.9, 1.2), (7.4, 0.07), (9, 0.05))), 0.3)
def fade(x, a=0.15, r=0.9): return x * (np.clip(np.arange(len(x)) / n_of(a), 0, 1) * np.clip((len(x) - np.arange(len(x))) / n_of(r), 0, 1))[:, None]
def tones(f, parts, wobble=0.0, seed=0):
    ph = np.cumsum(f) / SR; t = np.arange(len(f)) / SR; g = rng(seed)
    return sum(a * np.sin(TAU * (ph * k + wobble * np.sin(TAU * g.uniform(3, 7) * t + k)) + g.uniform(0, 6)) for k, a in parts)

def kestrel_engine(steady=None):
    b = burn(steady); m = Mix(LONG, tail=0.1, hall=1.2); jet = sweep_noise(LONG, 1, 200 + 3000 * b ** 1.3)
    whine = tones(210 + 330 * b, ((1, 0.5), (2.01, 0.3), (3.98, 0.14), (6.03, 0.06)), 0.02, 2)
    m.add(jet, gain=1, p=-0.15); m.add(sweep_noise(LONG, 3, 160 + 2400 * b ** 1.3), gain=0.7, p=0.3); m.add(whine * (0.25 + 0.75 * b), gain=0.5, send=0.35); m.add(tones(52 + 26 * b, ((1, 1), (2, 0.4))), gain=0.55, send=0)
    x = m.out()[: n_of(LONG)] * (0.16 + 0.8 * b)[:, None]; return x if steady is not None else fade(x)
def anvil_engine(steady=None):
    b = burn(steady); m = Mix(LONG, tail=0.1, hall=1.2); f = 34 + 22 * b; beat = 0.62 + 0.38 * np.sin(TAU * np.cumsum(5.5 + 7 * b) / SR) ** 3
    growl = np.tanh(saw(f, 260 + 900 * b) * 1.8 + saw(f * 1.507, 200 + 700 * b, 0.3) * 1.2)
    m.add(growl * beat, gain=1.0, send=0.1); m.add(sweep_noise(LONG, 11, 130 + 750 * b) * (0.6 + 0.4 * beat), gain=1.0); m.add(tones(f, ((1, 1), (2, 0.7))), gain=0.7, send=0)
    x = m.out()[: n_of(LONG)] * (0.18 + 0.8 * b)[:, None]; return x if steady is not None else fade(x)
def splinter_engine(steady=None):
    b = burn(steady); m = Mix(LONG, tail=0.1, hall=1.8); f = 88 + 74 * b; t = t_of(LONG)
    for i, d in enumerate((1, 1.006, 1.497, 2.005, 2.99)): m.add(tones(f * d, ((1, 1), (2, 0.35), (3, 0.3), (5, 0.14 )), 0.05, 20 + i) * (0.7 + 0.3 * np.sin(TAU * (0.6 + 0.23 * i) * t + i)), gain=(0.6, 0.6, 0.34, 0.26, 0.14)[i], p=(-0.5, 0.5, -0.2, 0.2, 0)[i], send=0.3)
    m.add(band(noise(LONG, 27), 1800, 5200) * (0.5 + 0.5 * np.sin(TAU * np.cumsum(28 + 40 * b) / SR)) * b, gain=0.55, send=0.3); m.add(sweep_noise(LONG, 28, 110 + 260 * b), gain=0.55)
    x = m.out()[: n_of(LONG)] * (0.2 + 0.75 * b)[:, None]; return x if steady is not None else fade(x)
def bastion_engine(steady=None):
    b = burn(steady); b = smooth(b, 0.5); m = Mix(LONG, tail=0.1, hall=2.4)
    for i, (d, p) in enumerate(((1, -0.4), (1.017, 0.4), (2.003, -0.2), (2.03, 0.2), (3.01, 0))): m.add(np.tanh(saw((27 + 9 * b) * d, 180 + 420 * b, i * 0.2) * 1.4), gain=(0.7, 0.7, 0.5, 0.5, 0.25)[i], p=p, send=0.25)
    m.add(sweep_noise(LONG, 31, 95 + 420 * b), gain=1.3, p=-0.25); m.add(sweep_noise(LONG, 32, 95 + 420 * b), gain=1.3, p=0.25)
    x = m.out()[: n_of(LONG)] * (0.22 + 0.7 * b)[:, None]; return x if steady is not None else fade(x)

def bolt(seed):
    s = 0.22; t = t_of(s); g = rng(seed); top = g.uniform(1500, 1750)
    x = np.sin(TAU * np.cumsum(130 + top * np.exp(-t / 0.021)) / SR) * np.exp(-t / 0.05) * 0.75 + saw(95 + top * 0.5 * np.exp(-t / 0.03), 2600.0) * np.exp(-t / 0.035) * 0.4
    x += np.sin(TAU * np.cumsum(70 + 90 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.06) * 0.8 + band(noise(s, seed), 1800, 8000) * np.exp(-t / 0.007) * 0.7
    return np.tanh(x * 1.5) * np.clip((s - t) / 0.05, 0, 1)
def kestrel_guns():
    m = Mix(4.6, tail=1.5, hall=1.4); i = 0
    for start, many in ((0.1, 6), (1.0, 6), (1.95, 16)):
        for k in range(many): m.add(bolt(100 + i), start + k * 0.075, 0.6, -0.45 if i % 2 else 0.45, 0.16); i += 1
    m.add(boom(140, 2.2, 60, 3200, 0.4), 3.2, 0.6, 0.15, 0.35); return m.out()
def slug(seed):
    s = 1.5; t = t_of(s); x = np.sin(TAU * np.cumsum(36 + 230 * np.exp(-t / 0.024)) / SR) * np.exp(-t / 0.24) * 1.3
    x += sweep_noise(s, seed, 110 + 5200 * np.exp(-t / 0.05)) * np.exp(-t / 0.13) * 0.8 + band(noise(s, seed + 1), 350, 1100) * np.exp(-t / 0.35) * 0.12; clang = sum(np.sin(TAU * f * t) * np.exp(-t / d) * a for f, d, a in ((311, 0.35, 0.1), (547, 0.24, 0.08), (893, 0.16, 0.06), (1410, 0.1, 0.04)))
    return np.tanh((x + clang) * 1.7) * np.clip((s - t) / 0.2, 0, 1)
def anvil_gun():
    m = Mix(5.0, tail=2, hall=2.2)
    for k in range(3):
        at = 0.45 + k * 0.95; t = t_of(0.4); m.add(tones(90 + 420 * (t / 0.4) ** 2, ((1, 0.5), (2, 0.3), (3, 0.12))) * (t / 0.4) ** 2 * np.clip((0.4 - t) / 0.02, 0, 1), at - 0.41, 0.22, 0, 0.2); m.add(slug(160 + k * 5), at, 0.95, 0, 0.3)
    m.add(boom(180, 3, 40, 2200, 0.75), 3.25, 0.7, -0.2, 0.5); return m.out()
def splinter_beam():
    s = 4.6; m = Mix(s, tail=1.5, hall=1.6); t = t_of(s); o = smooth(curve(s, ((0, 0), (0.45, 0.3), (0.55, 1), (3.3, 1), (3.5, 0), (s, 0))), 0.04); f = curve(s, ((0, 70), (0.5, 196), (3.3, 204), (3.7, 60), (s, 50)))
    core = np.tanh((saw(f, 5200.0) + saw(f * 1.009, 4800.0, 0.4) + 0.8 * saw(f * 0.5, 1800.0, 0.2)) * 1.3) * (0.8 + 0.2 * np.sin(TAU * 47 * t))
    m.add(core * o, gain=0.42, send=0.2); m.add(band(noise(s, 201), 2400, 9000) * (0.6 + 0.4 * np.sin(TAU * 94 * t)) * o, gain=0.32, p=0.3, send=0.2); m.add(band(noise(s, 202), 1500, 6000) * o, gain=0.2, p=-0.4)
    m.add(tones(np.full(len(t), 49.0), ((1, 1), (2, 0.6))) * o, gain=0.5, send=0); c = t_of(0.55); m.add(tones(180 + 1500 * (c / 0.55) ** 3, ((1, 0.5), (1.5, 0.3), (2.02, 0.2))) * (c / 0.55) ** 1.5 * np.clip((0.55 - c) / 0.02, 0, 1), 0, 0.3, 0, 0.4)
    for k, at in enumerate((0.05, 0.16)): m.add(metal(210 + k, 0.2, 1200, 5000, 0.03), at, 0.5, 0.4 - 0.8 * k, 0.4)
    m.add(bolt(215), 0.52, 0.5, 0, 0.3); m.add(boom(220, 2.6, 52, 3600, 0.5), 3.0, 0.7, 0.1, 0.4); return m.out()
def missile(seed):
    s = 1.7; t = t_of(s); x = sweep_noise(s, seed, 500 + 4200 * np.exp(-t / 0.5)) * np.clip(t / 0.03, 0, 1) * np.exp(-t / 0.42) * 0.8 + band(noise(s, seed + 1), 600, 2600) * np.exp(-t / 0.5) * 0.25
    x += np.sin(TAU * np.cumsum(60 + 120 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.09) * 0.9; return np.tanh(x * 1.2) * np.clip((s - t) / 0.3, 0, 1)
def bastion_missiles():
    m = Mix(6.2, tail=2, hall=2.4)
    for k in range(5):
        x = missile(240 + 3 * k); go = np.linspace(-0.5 if k % 2 else 0.5, 0.1, len(x)); a = (go + 1) * np.pi / 4; m.add(np.stack([x * np.cos(a), x * np.sin(a)], 1), 0.1 + k * 0.3, 0.6, send=0.25)
        m.add(boom(260 + 11 * k, 2.8, 46 + 5 * k, 2600, 0.5), 2.3 + k * 0.27 + (k % 2) * 0.06, 0.5 + 0.05 * k, (-0.5, 0.4, -0.1, 0.6, 0)[k], 0.45)
    return m.out()

def hyperdrive():
    s = 10.5; m = Mix(s, tail=2.5, hall=4.0); go = 4.0; end = 8.2
    # Gathering: it climbs, trembles faster and faster, then everything is sucked away.
    t = t_of(go); u = t / go; stop = np.clip((go - 0.1 - t) / 0.03, 0, 1)
    for i, k in enumerate((1, 1.498, 2.0, 3.01)): m.add(saw(55 * k * 2 ** (2.6 * u ** 2), 300 + 4200 * u ** 2, i * 0.23) * (0.65 + 0.35 * np.sin(TAU * np.cumsum(3 + 22 * u ** 2) / SR)) * u ** 1.3 * stop, 0, 0.3 / (1 + 0.4 * i), (-0.5, 0.5, -0.25, 0.25)[i], 0.3)
    m.add(sweep_noise(go, 300, 80 + 5000 * u ** 3) * u ** 1.6 * stop, 0, 0.42); r = t_of(0.9); m.add(cymbal(301, 0.9, 0.85) * np.clip((0.88 - r) / 0.02, 0, 1), go - 0.98, 0.4, 0, 0.5)
    # The jump, and the road between the stars.
    m.add(boom(305, 4, 36, 6500, 1.0), go, 1.15, 0, 0.5); v = t_of(end - go); w = v / v[-1]; e = np.clip(v / 0.05, 0, 1) * np.clip((v[-1] - v) / 0.12, 0, 1)
    fall = 1500 * np.exp(-v / 0.35) + 118 + 10 * np.sin(TAU * 0.4 * v)
    for i, d in enumerate((1, 1.008, 1.5, 2.01)): m.add(tones(fall * d, ((1, 1), (2, 0.4), (3, 0.2)), 0.03, 310 + i) * e, go, (0.22, 0.22, 0.16, 0.1)[i], (-0.7, 0.7, 0.3, -0.3)[i], 0.45)
    for i in (0, 1): x = sweep_noise(end - go, 320 + i, 420 + 2600 * np.exp(-v / 0.6) + 260 * np.sin(TAU * (0.55 + 0.2 * i) * v + 2 * i)); m.add(x * e, go, 0.5, 0.75 - 1.5 * i, 0.2)
    g = rng(330)
    for k in range(46):
        # Stars going by, from the middle out to one side.
        L = g.uniform(0.18, 0.45); q = t_of(L); x = band(noise(L, 340 + k), g.uniform(900, 2500), g.uniform(4000, 9000)) * np.sin(np.pi * q / L) ** 2; side = g.choice((-1, 1)); a = (side * np.linspace(0.1, 1, len(q)) + 1) * np.pi / 4; m.add(np.stack([x * np.cos(a), x * np.sin(a)], 1), go + 0.25 + g.random() * (end - go - 0.8), 0.3, send=0.3)
    # Out at the new star.
    m.add(boom(390, 2.2, 42, 1500, 0.55), end, 0.75, 0, 0.7); z = t_of(1.6); m.add(tones(110 * 2 ** (2 * np.exp(-z / 0.12)), ((1, 1), (2, 0.3))) * np.exp(-z / 0.45), end, 0.4, 0, 0.6)
    return m.out()

def black_hole():
    """Goes round for ever. It always seems to sink and never gets to the bottom: each voice falls an octave a round and hands over to the one above."""
    s = 24.0; m = Mix(s, loop=True, tail=9, hall=6.0, dark=2600); t = t_of(s); low_ = 24.5
    for v in range(7):
        x = v - t / s; f = low_ * 2.0 ** x; a = np.exp(-((x - 2.1) / 1.25) ** 2) * np.clip(x + 1, 0, 1) * np.clip(6 - x, 0, 1); ph = TAU * np.cumsum(f) / SR; off = ph[-1] % TAU
        ph = ph + (-off) * t / s # whole turns, so that the next voice takes over in step
        for side, sway in ((-0.6, 0), (0.6, 1)): m.add(np.sin(ph + 0.8 * np.sin(TAU * (3 + sway) * t / s)) * a * (0.72 + 0.28 * np.sin(TAU * (5 + 2 * sway) * t / s + v)), 0, 0.5, side, 0.25)
    for f, k, a in ((32.70, 1, 0.55), (65.41, 2, 0.5), (69.30, 3, 0.22), (98.0, 4, 0.18)): f = round(f * s) / s; m.add(np.sin(TAU * f * t) * (0.62 + 0.38 * np.sin(TAU * k * t / s * 2 + k)), 0, a, 0, 0.15)
    n = rng(400).standard_normal(len(t)); n3 = np.concatenate([n, n]) # (the same noise twice, and the second half kept: no seam)
    for lo, hi, a, k in ((28, 90, 1.0, 2), (140, 320, 0.35, 3), (500, 900, 0.09, 5)): x = unit(band(n3, lo, hi)[len(n):]) * (0.55 + 0.45 * np.sin(TAU * k * t / s)); m.add(x, 0, a * 0.5, 0.3 if k % 2 else -0.3, 0.4)
    # Now and then something great groans.
    for at, f in ((4.5, 87.3), (12.5, 73.4), (18.5, 116.5)): q = t_of(4.5); e = np.sin(np.pi * q / 4.5) ** 2; m.add(np.tanh(saw(f * 2 ** (-0.35 * q / 4.5), 500 * e + 90) * 1.5) * e, at, 0.2, 0, 1.0)
    return m.out()

# ---- for the game: each thing by itself, to be played when it happens
def round_(x, least=4.0, most=5.6, over=1.2):
    """A piece of a steady sound that goes round: cut where its end is most like its beginning, and the two laid over each other."""
    k = n_of(over); start = n_of(1.0); mono = x.mean(1); head = mono[start:start + k]; best = max(range(n_of(least), n_of(most), 7), key=lambda L: np.dot(head, mono[start + L:start + L + k])); u = np.linspace(0, 1, k)[:, None]
    a, b = x[start:start + k], x[start + best:start + best + k]; like = np.clip((a * b).mean() / np.sqrt((a ** 2).mean() * (b ** 2).mean()), 0, 1); up, down = np.sin(u * np.pi / 2), np.cos(u * np.pi / 2); even = np.sqrt(up ** 2 + down ** 2 + 2 * like * up * down)
    y = x[start:start + best].copy(); y[:k] = (a * up + b * down) / even; return y
def engine_round(ship, steady): return lambda: round_(globals()[f"{ship}_engine"](steady))
def alone(x, p=0.0, send=0.25, hall=1.4, tail=1.2):
    m = Mix(len(x) / SR, tail=tail, hall=hall); m.add(x, 0, 1, p, send); return m.out()
def beam_round():
    t = t_of(LONG); core = np.tanh((saw(np.full(len(t), 200.0), 5200.0) + saw(np.full(len(t), 201.8), 4800.0, 0.4) + 0.8 * saw(np.full(len(t), 100.0), 1800.0, 0.2)) * 1.3) * (0.8 + 0.2 * np.sin(TAU * 47 * t)); m = Mix(LONG, tail=0.1, hall=1.6)
    m.add(core, gain=0.42, send=0.2); m.add(band(noise(LONG, 201), 2400, 9000) * (0.6 + 0.4 * np.sin(TAU * 94 * t)), gain=0.32, p=0.3, send=0.2); m.add(band(noise(LONG, 202), 1500, 6000), gain=0.2, p=-0.4); m.add(tones(np.full(len(t), 50.0), ((1, 1), (2, 0.6))), gain=0.5, send=0); return round_(m.out()[: n_of(LONG)], 2.0, 3.0, 0.8)
def beam_opens():
    c = t_of(0.55); m = Mix(0.6, tail=1, hall=1.4); m.add(tones(180 + 1500 * (c / 0.55) ** 3, ((1, 0.5), (1.5, 0.3), (2.02, 0.2))) * (c / 0.55) ** 1.5 * np.clip((0.55 - c) / 0.05, 0, 1), 0, 0.5, 0, 0.4)
    for k, at in enumerate((0.03, 0.12)): m.add(metal(210 + k, 0.2, 1200, 5000, 0.03), at, 0.6, 0.4 - 0.8 * k, 0.4)
    return m.out()
def tick():
    s = 0.25; t = t_of(s); x = band(noise(s, 500), 900, 6000) * np.exp(-t / 0.012) + sum(np.sin(TAU * f * t) * np.exp(-t / d) * a for f, d, a in ((640, 0.05, 0.4), (1710, 0.03, 0.25))); return np.tanh(x * 1.2) * np.clip((s - t) / 0.05, 0, 1)
def thud():
    s = 0.8; t = t_of(s); x = np.sin(TAU * np.cumsum(48 + 90 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.16) * 1.2 + sweep_noise(s, 510, 120 + 1800 * np.exp(-t / 0.05)) * np.exp(-t / 0.1) * 0.6 + sum(np.sin(TAU * f * t) * np.exp(-t / d) * a for f, d, a in ((187, 0.3, 0.2), (402, 0.18, 0.14), (733, 0.1, 0.1))); return np.tanh(x * 1.3) * np.clip((s - t) / 0.1, 0, 1)
