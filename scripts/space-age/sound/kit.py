"""The instruments and tools the sounds of space are made with. Everything is worked out from sums and noise:
no recording, sample or melody of anybody else is in it."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
TAU = 2 * np.pi

def rng(seed): return np.random.default_rng(seed)
def n_of(s): return int(round(s * SR))
def t_of(s): return np.arange(n_of(s)) / SR
def noise(s, seed): return rng(seed).standard_normal(n_of(s)).astype(np.float64)
def filt(x, kind, hz, order=2):
    return sosfilt(butter(order, hz, kind, fs=SR, output="sos"), x, axis=0)
low = lambda x, hz, o=2: filt(x, "low", hz, o)
high = lambda x, hz, o=2: filt(x, "high", hz, o)
band = lambda x, a, b, o=2: filt(x, "band", (a, b), o)
def curve(s, points, power=1):
    """A line through (second, value) points."""
    xs, ys = zip(*points)
    return np.interp(t_of(s), xs, ys) ** power
def smooth(x, s):
    k = max(1, n_of(s)); c = np.cumsum(np.concatenate([np.full(k, x[0]), x])); return (c[k:] - c[:-k]) / k
def unit(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-12)
def sweep_noise(s, seed, cut):
    """Rumble whose top follows `cut` (Hz over time): a blend of the same noise behind fixed filters."""
    x = noise(s, seed); steps = np.array([40, 70, 120, 200, 340, 580, 1000, 1700, 2900, 5000, 8500, 14000.])
    pos = np.interp(np.log(np.clip(cut, 40, 14000)), np.log(steps), np.arange(len(steps))); out = np.zeros(len(x))
    for i, hz in enumerate(steps):
        w = np.clip(1 - np.abs(pos - i), 0, 1)
        if w.any(): out += w * unit(low(x, hz))
    return out

# A saw whose brightness moves: tables with the overtones above `cut` turned down.
_tables = {}
def _table(top, ratio):
    key = (top, ratio)
    if key not in _tables:
        k = np.arange(1, top + 1)[:, None]; ph = np.arange(2049) / 2048
        a = 1 / k / np.sqrt(1 + (k / ratio) ** 4); _tables[key] = (a * np.sin(TAU * k * ph)).sum(0)
    return _tables[key]
RATIOS = 2.0 ** np.arange(0, 8)
def saw(freq, cut, phase=0.0):
    freq = np.asarray(freq, float); f = float(np.max(freq)); top = int(np.clip(SR * 0.45 / f, 1, 160))
    tab = np.stack([_table(top, r) for r in RATIOS]); ph = (phase + np.cumsum(freq) / SR) % 1 * 2048
    i = ph.astype(int); fr = ph - i; lev = np.clip(np.log2(np.maximum(cut / freq, 1)), 0, len(RATIOS) - 1.001)
    j = np.broadcast_to(lev, i.shape).astype(int); w = lev - j
    return (1 - w) * ((1 - fr) * tab[j, i] + fr * tab[j, i + 1]) + w * ((1 - fr) * tab[j + 1, i] + fr * tab[j + 1, i + 1])

def env(s, a, r, hold=None):
    """Up in `a`, down in the last `r` seconds."""
    t = t_of(s); return np.clip(t / a, 0, 1) ** 1.5 * np.clip((s - t) / r, 0, 1) ** 1.5
def pan(x, p):
    a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1)
def hz(note): return 440 * 2 ** ((note - 69) / 12)

class Mix:
    """A stereo desk with one hall. `loop`: what rings past the end is laid over the beginning, so it goes round without a seam."""
    def __init__(self, seconds, loop=False, tail=6.0, hall=3.2, dark=5200, seed=1):
        self.n = n_of(seconds); self.loop = loop; self.all = self.n + n_of(tail)
        self.dry = np.zeros((self.all, 2)); self.wet = np.zeros((self.all, 2)); self.hall = hall; self.dark = dark; self.seed = seed
    def add(self, x, at=0.0, gain=1.0, p=0.0, send=0.2):
        if x.ndim == 1: x = pan(x, p)
        a = n_of(at); x = x[: self.all - a] * gain; self.dry[a:a + len(x)] += x; self.wet[a:a + len(x)] += x * send
    def out(self):
        s = self.hall * 1.4; t = t_of(s); g = rng(self.seed); ir = np.zeros((len(t), 2))
        for a, b, d in ((60, 400, 1.15), (400, 2000, 1.0), (2000, self.dark, 0.55)):
            ir += band(g.standard_normal((len(t), 2)), a, b) * np.exp(-6.9 * t / (self.hall * d))[:, None]
        ir *= np.clip(t / 0.012, 0, 1)[:, None]; ir = np.concatenate([np.zeros((n_of(0.022), 2)), ir]); ir /= np.sqrt((ir ** 2).sum(0))
        wet = np.stack([fftconvolve(high(self.wet[:, c], 110), ir[:, c])[: self.all] for c in (0, 1)], 1); x = self.dry + wet
        if self.loop:
            y = x[: self.n].copy(); over = x[self.n:]
            for i in range(0, len(over), self.n): part = over[i:i + self.n]; y[: len(part)] += part
            return y
        return x

# ---- instruments: each gives one note, mono or stereo
def pad(note, s, seed, cut=900, a=1.6, r=2.2, voices=5, wide=9):
    g = rng(seed); L = s + r; t = t_of(L); e = env(L, a, r); out = np.zeros((len(t), 2)); c = cut * (0.7 + 0.3 * np.sin(TAU * t / (s * 1.1) - 1.3)) * (0.5 + 0.5 * e)
    for v in range(voices):
        d = (v / (voices - 1) - 0.5) * 2 * wide; f = hz(note + d / 100) * (1 + 0.0012 * np.sin(TAU * g.uniform(0.1, 0.35) * t + g.uniform(0, 6)))
        out += pan(saw(f, c, g.random()), (v / (voices - 1) - 0.5) * 1.5)
    return out * e[:, None] / voices
FORMANTS = ((700, 130, 1.0), (1150, 160, 0.55), (2750, 260, 0.18), (3500, 300, 0.09))
def choir(note, s, seed, a=0.9, r=1.4, voices=6):
    g = rng(seed); L = s + r; t = t_of(L); e = env(L, a, r); out = np.zeros((len(t), 2))
    for v in range(voices):
        vib = np.clip(t / 1.2, 0, 1) * 0.0045 * np.sin(TAU * g.uniform(4.6, 5.6) * t + g.uniform(0, 6)); f = hz(note + g.uniform(-0.09, 0.09)) * (1 + vib + 0.002 * smooth(g.standard_normal(len(t)), 0.08) * 8)
        x = saw(f, np.full(len(t), 6000.0), g.random()); air = noise(L, seed + 50 + v)[: len(t)] * 0.05
        out += pan(sum(band(x + air, m - w, m + w, 1) * k for m, w, k in FORMANTS), g.uniform(-0.8, 0.8))
    return out * e[:, None] / voices * 1.9
def glass(note, s=5.0, hard=0.6, seed=0):
    """Between a piano and a glass bell."""
    t = t_of(s); f = hz(note); x = np.zeros(len(t))
    for k, a, d in ((1, 1, 1.9), (2.001, 0.42 * hard, 1.2), (3.006, 0.2 * hard, 0.8), (4.02, 0.12 * hard, 0.5), (5.43, 0.07 * hard, 0.35), (8.1, 0.04 * hard, 0.16)):
        if f * k < 16000:
            for c in (-0.6, 0.7): x += a / 2 * np.sin(TAU * f * k * 2 ** (c / 1200 * 1.5) * t + k) * np.exp(-t / (d * (440 / f) ** 0.35))
    knock = band(noise(0.05, seed + 7), 900, 3800) * np.exp(-t_of(0.05) / 0.008) * 0.05; x[: len(knock)] += knock
    return x * np.clip(t / 0.004, 0, 1) * np.clip((s - t) / 0.3, 0, 1)
def bow(note, s, seed, cut=3200, voices=5, a=0.09, r=0.3, vib=0.004):
    g = rng(seed); L = s + r; t = t_of(L); e = env(L, a, r); out = np.zeros((len(t), 2))
    for v in range(voices):
        f = hz(note + g.uniform(-0.1, 0.1)) * (1 + np.clip(t / 0.5, 0, 1) * vib * np.sin(TAU * g.uniform(5, 6.2) * t + g.uniform(0, 6)))
        out += pan(saw(f, cut * (0.45 + 0.55 * e), g.random()), g.uniform(-0.7, 0.7))
    return high(out, 90) * e[:, None] / voices * 1.5
def chop(note, s, seed, hard=1.0, voices=4):
    """A short stroke of low strings."""
    g = rng(seed); L = 0.26; t = t_of(L); e = np.clip(t / 0.006, 0, 1) * np.exp(-t / (0.055 + 0.05 * hard)); out = np.zeros((len(t), 2))
    for v in range(voices): out += pan(saw(np.full(len(t), hz(note + g.uniform(-0.12, 0.12))), 700 + 3600 * hard * np.exp(-t / 0.05), g.random()), g.uniform(-0.5, 0.5))
    scrape = band(noise(L, seed + 3), 1400, 5200) * np.exp(-t / 0.018) * 0.16 * hard; return (out / voices * 1.6 + scrape[:, None]) * e[:, None]
def brass(note, s, seed, hard=1.0, voices=4, a=0.05, r=0.22):
    g = rng(seed); L = s + r; t = t_of(L); e = env(L, a, r) * (0.72 + 0.28 * np.exp(-t / 0.18)); out = np.zeros((len(t), 2))
    for v in range(voices):
        scoop = -0.35 * np.exp(-t / 0.03); f = hz(note + g.uniform(-0.07, 0.07) + scoop) * (1 + np.clip((t - 0.35) / 0.4, 0, 1) * 0.0035 * np.sin(TAU * 5.3 * t + g.uniform(0, 6)))
        out += pan(saw(f, 350 + 3300 * hard * e ** 1.4, g.random()), g.uniform(-0.45, 0.45))
    return np.tanh(out / voices * 1.6 * e[:, None])
def drum(seed, f=62, s=1.3, hard=1.0):
    """A big skin drum."""
    t = t_of(s); fall = f * (1 + 1.1 * np.exp(-t / 0.028)); ph = TAU * np.cumsum(fall) / SR
    x = np.sin(ph) * np.exp(-t / 0.3) + 0.45 * np.sin(ph * 1.59 + 1) * np.exp(-t / 0.13) + 0.25 * np.sin(ph * 2.14 + 2) * np.exp(-t / 0.09)
    skin = low(noise(s, seed), 900) * np.exp(-t / 0.05) * 1.1 + band(noise(s, seed + 1), 1500, 5000) * np.exp(-t / 0.012) * 0.55 * hard
    return np.tanh((x + skin) * 1.3 * hard) * np.clip((s - t) / 0.1, 0, 1)
def metal(seed, s=0.3, lo=5000, hi=12000, d=0.06):
    t = t_of(s); return band(noise(s, seed), lo, hi) * np.exp(-t / d) * np.clip(t / 0.002, 0, 1)
def cymbal(seed, s=3.0, a=0.004):
    t = t_of(s); g = rng(seed); x = band(noise(s, seed), 3000, 14000) * 0.7
    for k in range(18): x += 0.12 * np.sin(TAU * g.uniform(2500, 9500) * t + g.uniform(0, 6))
    return x * np.clip(t / a, 0, 1) ** 2 * (np.exp(-np.maximum(t - a, 0) / 0.8)) * np.clip((s - t) / 0.3, 0, 1)
def boom(seed, s=3.0, f=48, top=2600, d=0.7):
    """Something blowing up: a thump, a tearing and a long rumble."""
    t = t_of(s); fall = f * (0.55 + 1.9 * np.exp(-t / 0.05)); x = np.sin(TAU * np.cumsum(fall) / SR) * np.exp(-t / (d * 0.55)) * 1.2
    r = sweep_noise(s, seed, 70 + top * np.exp(-t / 0.16)) * np.exp(-t / d) * 0.75; g = rng(seed + 9); crackle = np.zeros(len(t))
    for _ in range(26):
        a = n_of(min(s - 0.1, g.exponential(0.45))); k = n_of(0.03); crackle[a:a + k] += band(g.standard_normal(k), 500, 5000)[: len(crackle) - a] * np.exp(-np.arange(k) / SR / 0.006)[: len(crackle) - a] * g.uniform(0.1, 0.5)
    snap = high(noise(0.03, seed + 4), 800) * np.exp(-t_of(0.03) / 0.005); x[: len(snap)] += snap
    return np.tanh((x + r + crackle) * 1.25) * np.clip((s - t) / 0.4, 0, 1)
