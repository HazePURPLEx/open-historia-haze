"""The sounds of the weapons on foot, made ahead as files: python arms.py <folder> [names…]  (numpy, scipy, ffmpeg)

The owner, 31 December 2026: "they sound a bit cartooney atm and not like real weapons". What made them so were tones that slide
down and beeps. A gun has none. What one hears of it is: the blast (one push of air of a thousandth of a second, and the gas that
tears after it), the crack of the ball where that is faster than sound, the metal of the weapon itself, and above all the place:
the ground a few thousandths later, the walls, and the street that rings after it. So each shot is put together here from just that.
No recording of anybody's is in it. How the game plays them: src/Game/Space/arms/sounds.js."""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve
from kit import SR, TAU, rng, n_of, t_of, noise, low, high, band, unit, sweep_noise

def pad(x, n): return x[:n] if len(x) >= n else np.concatenate([x, np.zeros((n - len(x),) + x.shape[1:])])
def put(out, x, at, much=1.0):
    i = n_of(at); n = min(len(x), len(out) - i)
    if n > 0: out[i:i + n] += x[:n] * much
def fall(s, t60): return 10 ** (-3 * t_of(s) / t60)
def burst(s, seed, a, b, long, rise=0.0004):
    """Noise between a and b Hz that is there at once and dies in `long` seconds."""
    t = t_of(s); return unit(band(noise(s, seed), a, min(b, 19000))) * np.minimum(1, t / rise) * np.exp(-t / long)
def push(T, s=None):
    """What a blast does to the air: up at once, down past nothing, and back (Friedlander)."""
    t = t_of(s or 8 * T); return (1 - t / T) * np.exp(-t / T)
def squash(x, at, ratio=4.0, rise=0.0008, back=0.11):
    """What every recorder does with a shot: the loud part is held down, and what follows comes up."""
    e = np.abs(x).max(axis=1) if x.ndim > 1 else np.abs(x); g = np.empty(len(e)); v = 0.0; up, dn = np.exp(-1 / (rise * SR)), np.exp(-1 / (back * SR))
    for i, q in enumerate(e): v = q + (v - q) * (up if q > v else dn); g[i] = v
    k = np.where(g > at, (at / np.maximum(g, 1e-9)) ** (1 - 1 / ratio), 1.0); return x * (k[:, None] if x.ndim > 1 else k)
def level(x, peak=0.92): return x * (peak / (np.abs(x).max() + 1e-9))
def ends(x, s=0.03):
    n = n_of(s); x[-n:] = (x[-n:].T * np.linspace(1, 0, n) ** 2).T; return x

# ---- The place ----
_streets = {}
def street(seed, wide=1.0, ring=1.0):
    """What a street of stone and glass answers, right and left: the ground, the walls near by, and then all of it at once, the high notes gone first. `wide`: how far the walls are; `ring`: how long it rings."""
    key = (seed, wide, ring)
    if key in _streets: return _streets[key]
    r = rng(seed); s = 2.3 * ring; n = n_of(s); out = np.zeros((n, 2)); t = t_of(s)
    for k in range(16):
        d = (0.0026 if k == 0 else 0.009 * wide * (1 + k * 0.62) + r.uniform(0, 0.008) * wide); g = (0.5 if k == 0 else 0.34 * (0.012 / (0.012 + d)) ** 0.72) * r.uniform(0.7, 1.2); p = 0.5 if k == 0 else r.uniform(0.1, 0.9)
        tap = np.zeros(n_of(0.012)); tap[0] = 1; tap = low(tap, 9000 / (1 + d * 55), 1); m = n_of(r.uniform(0.0004, 0.0022)); tap = np.convolve(tap, r.normal(0, 1, m) * np.hanning(m + 2)[1:-1] / np.sqrt(m) + (np.arange(m) == 0) * 0.8)
        put(out, np.stack([tap * np.cos(p * np.pi / 2), tap * np.sin(p * np.pi / 2)], 1), d, g * 1.4)
    for c in range(2):
        for a, b, t60, g in [(45, 160, 2.3, 0.85), (160, 520, 1.9, 1.0), (520, 1600, 1.25, 0.72), (1600, 4500, 0.72, 0.42), (4500, 11000, 0.36, 0.22)]:
            out[:, c] += band(r.standard_normal(n), a, b) * 10 ** (-3 * t / (t60 * ring)) * np.clip((t - 0.012 * wide) / (0.07 * wide), 0, 1) ** 1.4 * g * 0.016
        # (Farther houses throw it back once more.)
        for d, g in [(0.17, 0.42), (0.31, 0.30), (0.56, 0.14)]:
            d *= wide * r.uniform(0.9, 1.12); w = 0.020 + d * 0.13; out[:, c] += low(r.standard_normal(n), 2600 / (1 + d * 3.2)) * np.exp(-((t - d) / w) ** 2) * g * 0.020
    _streets[key] = out; return out

# ---- The metal of a weapon ----
def clack(seed, size=1.0, hard=1.0, s=0.16):
    """Two pieces of steel that meet: a click, a dozen or two of their own notes that are gone at once, and a dull knock in the frame."""
    r = rng(seed); out = np.zeros(n_of(s)); t = t_of(s)
    for k in range(int(r.integers(2, 4))):
        at = k * r.uniform(0.003, 0.010); one = np.zeros(len(t))
        for _ in range(26): f = np.exp(r.uniform(np.log(700), np.log(9500))) / size; one += np.sin(TAU * f * t + r.uniform(0, TAU)) * np.exp(-t / (0.010 * (2200 / f) ** 0.55 * r.uniform(0.5, 1.6) * size)) * (f / 1500) ** -0.35 * r.uniform(0.2, 1)
        one = one / 9 + burst(s, seed * 7 + k, 1800 / size, 12000, 0.0016) * 0.5 * hard + burst(s, seed * 9 + k, 120, 520 / size, 0.011) * 0.28; put(out, one, at, r.uniform(0.5, 1))
    return out
def slides(seed, s=0.09, bright=1.0): return burst(s, seed, 900 * bright, 5200 * bright, s * 0.4, s * 0.35) * 0.3
def works(kind, seed, size=1.0):
    """What moves on it after the shot: [seconds, sound]."""
    if kind == "slide": return [(0.030, clack(seed, 0.8 * size, 1)), (0.040, slides(seed + 1, 0.03)), (0.071, clack(seed + 2, 0.9 * size, 0.8) * 0.8)]
    if kind == "bolt": return [(0.024, clack(seed, 1.1 * size, 0.9)), (0.052, clack(seed + 2, 1.2 * size, 0.9) * 0.9)]
    if kind == "pump": return [(0.27, slides(seed, 0.08)), (0.31, clack(seed + 1, 1.5 * size, 1.1) * 0.8), (0.49, slides(seed + 2, 0.07)), (0.545, clack(seed + 3, 1.6 * size, 1.2) * 0.9)]
    if kind == "hand": return [(0.34, clack(seed, 1.1 * size, 0.7) * 0.7), (0.52, slides(seed + 1, 0.11)), (0.62, clack(seed + 2, 1.3 * size, 0.9) * 0.8), (0.93, slides(seed + 3, 0.1)), (1.02, clack(seed + 4, 1.3 * size, 1.0)), (1.17, clack(seed + 5, 1.0 * size, 0.7) * 0.7)]
    if kind == "tube": return [(1.55, slides(seed, 0.14)), (1.70, clack(seed + 1, 2.4 * size, 1.0)), (1.92, clack(seed + 2, 1.9 * size, 0.9) * 0.8)]
    if kind == "claw": return [(0.08, clack(seed, 2.2 * size, 1)), (2.35, clack(seed + 1, 2.6 * size, 1.1)), (2.62, clack(seed + 2, 1.8 * size, 0.9) * 0.9)]
    return []

# ---- A shot ----
# `T`: how long its push lasts, in thousandths (a small case 0.4, a shotgun 1.6). `crack`: how much of the ball's own crack. `gas`: how long what tears after it goes on, in seconds. `low`: how much one feels it.
# `bright`: how sharp it is; `ring`, `wide`: the place; `echo`: how loud that answers; `works`: how much of its own metal; `drive`: how far it is pushed. `arc`: lightning in it; `hiss`: gas or steam after it; `hollow`: [Hz, how much] a chamber that rings with it.
BASE = dict(T=0.6, crack=0.6, gas=0.016, low=0.8, bright=1.0, ring=1.0, wide=1.0, echo=1.0, works=0.35, drive=2.2, size=1.0, moves="", arc=0.0, hiss=0.0, hollow=None, s=1.9)
def shot(seed, **more):
    p = {**BASE, **more}; s = p["s"]; n = n_of(s); r = rng(seed); T = p["T"] / 1000 * r.uniform(0.94, 1.06); src = np.zeros(n)
    put(src, push(T), 0, 1.5); put(src, push(T * 1.7), T * 2.2, 0.45); put(src, push(T * 2.6), T * 5.5, -0.3)
    # The gas tears: bright at first, then darker, and gone.
    g = p["gas"] * r.uniform(0.92, 1.1); m = 0.34; t = t_of(m); cut = 900 + 11500 * p["bright"] * np.exp(-t / (g * 0.9)); put(src, sweep_noise(m, seed + 11, cut) * np.minimum(1, t / 0.00025) * (np.exp(-t / g) + 0.20 * np.exp(-t / (g * 4.5))), 0, 0.62)
    # The ball's own crack: two sharp edges a quarter of a thousandth apart.
    if p["crack"]: c = np.zeros(n_of(0.004)); k = n_of(0.00026); c[:k] = np.linspace(1, -1, k); put(src, high(c, 1500, 1), r.uniform(0.0004, 0.0012), 1.5 * p["crack"]); put(src, burst(0.03, seed + 13, 3500, 15000, 0.0035), 0, 0.5 * p["crack"])
    # What one feels: a slow push, no note.
    if p["low"]: put(src, low(push(0.0085 * (0.6 + p["T"] * 0.55)), 260, 2), 0, 1.25 * p["low"]); put(src, burst(0.4, seed + 17, 38, 170, 0.045 + 0.02 * p["T"], 0.002), 0, 0.55 * p["low"])
    if p["arc"]: put(src, lightning(seed + 19, 0.10) * 1.0, 0, p["arc"])
    if p["hollow"]: f, k = p["hollow"]; put(src, unit(band(noise(0.35, seed + 23), f * 0.90, f * 1.12)) * np.exp(-t_of(0.35) / 0.05), 0.0006, 0.4 * k)
    dry = np.tanh(src * p["drive"]) / np.tanh(p["drive"]); dry = low(dry, 15500, 1)
    wet = np.stack([fftconvolve(dry, street(int(p.get("where", 1)), p["wide"], p["ring"])[:, c])[:n] for c in range(2)], 1); out = np.stack([dry, dry], 1) * 0.95 + wet * 0.23 * p["echo"]
    if p["hiss"]: q = burst(0.9, seed + 29, 1500, 9000, 0.22, 0.02); put(out, np.stack([q, np.roll(q, 60)], 1), 0.03, 0.10 * p["hiss"])
    out = squash(out, 0.30, 3.2, back=0.07); peak = np.abs(out).max()
    for at, x in works(p["moves"], seed + 31, p["size"]): put(out, np.stack([x * 0.95, x * 0.75], 1), at, 0.42 * p["works"] * peak)
    return ends(level(out), 0.12)
def lightning(seed, s=0.10, density=2600):
    """Something that jumps: hundreds of tiny snaps, thick at first."""
    r = rng(seed); n = n_of(s); t = t_of(s); x = (r.random(n) < density / SR * np.exp(-t / (s * 0.28))) * r.normal(0, 1, n); return np.tanh((high(x, 1400) * 2.4 + band(x, 300, 1800) * 2.0) * 3) * np.exp(-t / (s * 0.42))

# ---- What a shot meets ----
def grains(s, seed, many, a, b, gone, late=0.0, size=(0.0008, 0.004)):
    """Many small pieces: each a short knock, thick at first."""
    r = rng(seed); out = np.zeros(n_of(s) + n_of(0.08)); at = late + r.exponential(gone, many); f = np.exp(r.uniform(np.log(a), np.log(b), many)); v = r.pareto(2.2, many) + 0.15
    for q, hz_, k in zip(at, f, v):
        if q > s: continue
        L = r.uniform(*size); m = L * 9; t = t_of(m); x = r.standard_normal(len(t)) * np.exp(-t / L); w = np.exp(1j * TAU * hz_ * t) * np.exp(-t / L); put(out, np.convolve(x, np.real(w))[:len(t)] / np.sqrt(len(t)), q, min(k, 4))
    return out[:n_of(s)]
def rings(s, seed, many, a, b, t60, tilt=0.4):
    """Something hard that rings with all its own notes at once."""
    r = rng(seed); t = t_of(s); out = np.zeros(len(t))
    for _ in range(many): f = np.exp(r.uniform(np.log(a), np.log(b))); out += np.sin(TAU * f * t * (1 + r.normal(0, 0.0004)) + r.uniform(0, TAU)) * 10 ** (-3 * t / (t60 * (a * 2 / f) ** 0.5 * r.uniform(0.5, 1.5))) * (f / a) ** -tilt * r.uniform(0.15, 1)
    return out / np.sqrt(many)
def placed(x, seed, echo=0.5, s=None, ring=0.55):
    s = s or len(x) / SR; n = n_of(s); x = pad(x, n); return np.stack([x * 0.9 + fftconvolve(x, street(seed, 0.8, ring)[:, c])[:n] * echo for c in range(2)], 1)
def stone(seed): s = 0.75; x = np.zeros(n_of(s)); put(x, push(0.0004), 0, 1.2); put(x, burst(0.2, seed, 700, 9000, 0.007), 0, 0.9); put(x, burst(0.2, seed + 1, 130, 620, 0.016), 0, 0.7); x += grains(s, seed + 2, 90, 900, 7000, 0.045) * 0.42 + grains(s, seed + 3, 16, 1200, 5200, 0.16, 0.13) * 0.30; return placed(np.tanh(x * 1.4), 2, 0.35)
def crumble(seed): s = 1.7; x = np.zeros(n_of(s)); put(x, push(0.0016), 0, 1.2); put(x, burst(0.3, seed, 300, 6000, 0.018), 0, 1); put(x, burst(0.5, seed + 1, 55, 330, 0.055), 0, 1.0); x += grains(s, seed + 2, 260, 350, 4200, 0.10, 0, (0.0015, 0.008)) * 0.5 + grains(s, seed + 3, 46, 180, 1500, 0.30, 0.22, (0.004, 0.016)) * 0.62 + grains(s, seed + 4, 60, 1500, 6000, 0.4, 0.3) * 0.16; return placed(np.tanh(x * 1.3), 2, 0.4)
def metal(seed): s = 0.9; x = rings(s, seed, 46, 420, 7800, 0.42) * 0.8 + burst(s, seed + 1, 1500, 14000, 0.0028) * 0.9 + burst(s, seed + 2, 150, 700, 0.010) * 0.5; return placed(np.tanh(x * 1.2), 3, 0.35)
def ricochet(seed):
    s = 0.62; r = rng(seed); t = t_of(s); f = r.uniform(2900, 3900) * np.exp(-t * r.uniform(1.4, 2.4)); ph = TAU * np.cumsum(f * (1 + 0.012 * np.cumsum(r.standard_normal(len(t))) / np.sqrt(len(t)))) / SR; w = 0.55 + 0.45 * np.sin(TAU * np.cumsum(r.uniform(70, 110) * np.exp(-t * 1.2)) / SR)
    return placed((np.sin(ph) * 0.35 + unit(band(noise(s, seed + 1), 1500, 5200)) * 0.35) * w * np.clip(t / 0.02, 0, 1) * np.exp(-t / 0.20), 3, 0.8, 1.0)
def glass(seed, big):
    s = 1.7 if big else 0.4; x = burst(s, seed, 2200, 15000, 0.012 if big else 0.003) * 0.9; r = rng(seed)
    for k in range(230 if big else 14):
        late = r.random() < 0.45 and big; at = 0.30 + r.exponential(0.16) if late else r.exponential(0.075 if big else 0.012); f = np.exp(r.uniform(np.log(2300), np.log(9800))); m = 0.09; t = t_of(m); L = r.uniform(0.004, 0.022); one = sum(np.sin(TAU * f * q * t + r.uniform(0, 6)) * np.exp(-t / (L / q)) for q in (1, 1.61, 2.37)); put(x, one, at, 0.10 * (r.pareto(2.5) + 0.3))
    if big: put(x, burst(0.3, seed + 5, 90, 420, 0.03), 0, 0.5); x += grains(s, seed + 6, 90, 2500, 9000, 0.2, 0.28) * 0.12
    return placed(np.tanh(x * 1.2), 2, 0.4)
def lamp(seed): s = 0.8; g = pad(glass(seed, False)[:, 0], n_of(s)); r = rng(seed); x = np.zeros(n_of(s)); [put(x, lightning(seed + k, 0.03, 5000), 0.09 + k * r.uniform(0.05, 0.11), r.uniform(0.2, 0.6)) for k in range(5)]; return placed(g * 1.2 + x * 0.5, 2, 0.35)
def wet(s, seed, much=1.0):
    """What is soft and gives way: a bubble or two, no higher than a voice."""
    r = rng(seed); out = np.zeros(n_of(s))
    for _ in range(int(9 * much)): m = r.uniform(0.012, 0.045); t = t_of(m); f = r.uniform(260, 1100) * (1 + r.uniform(-0.3, 0.9) * t / m); put(out, (np.sin(TAU * np.cumsum(f) / SR) * 0.4 + band(r.standard_normal(len(t)), 300, 2600) * 0.9) * np.hanning(len(t)), r.exponential(s * 0.22), r.uniform(0.2, 0.8))
    return out
def flesh(seed): s = 0.32; x = np.zeros(n_of(s)); put(x, low(push(0.0045), 700), 0, 1.5); put(x, burst(0.12, seed, 160, 1100, 0.014), 0, 0.9); put(x, burst(0.05, seed + 1, 1500, 6000, 0.003), 0, 0.28); x += wet(s, seed + 2) * 0.32; return placed(np.tanh(x * 1.5), 2, 0.15)
def heavy(seed): s = 0.6; x = np.zeros(n_of(s)); put(x, burst(0.06, seed, 2600, 9000, 0.012, 0.012), 0, 0.45); put(x, low(push(0.008), 480), 0.016, 1.6); put(x, burst(0.2, seed + 1, 120, 950, 0.030), 0.016, 1.1); x += grains(s, seed + 2, 26, 700, 2800, 0.012, 0.018) * 0.55 + wet(s, seed + 3, 2.2) * 0.42; return placed(np.tanh(x * 1.5), 2, 0.2)
def sizzle(seed, s=0.8):
    r = rng(seed); t = t_of(s); x = unit(band(noise(s, seed), 2600, 11000)) * (0.55 + 0.45 * np.clip(low(noise(s, seed + 1), 18) * 14, -1, 1)) * 0.5; dust = (r.random(len(t)) < 420 / SR * np.exp(-t / (s * 0.4))) * r.normal(0, 1, len(t)); x += band(dust, 900, 9000) * 5; return placed(x * np.clip(t / 0.006, 0, 1) * np.exp(-t / (s * 0.30)), 2, 0.2)
def body(seed): s = 0.45; x = np.zeros(n_of(s)); put(x, low(push(0.011), 260), 0, 1.5); put(x, burst(0.2, seed, 80, 620, 0.026), 0, 0.9); put(x, burst(0.25, seed + 1, 900, 4200, 0.05, 0.015), 0.01, 0.16); return placed(np.tanh(x * 1.3), 2, 0.2)
def dirt(seed): s = 0.4; x = burst(s, seed, 90, 900, 0.026) + grains(s, seed + 1, 60, 500, 3500, 0.05, 0.01) * 0.3; put(x, push(0.002), 0, 0.8); return placed(np.tanh(x * 1.2), 2, 0.2)
def tick(seed, how): s = 0.14; x = burst(s, seed, 1500, 6500, 0.0035) * 0.7 + burst(s, seed + 1, 320 if how == "died" else 520, 1300, 0.012 if how == "died" else 0.007) * (1.0 if how == "died" else 0.6); return np.stack([np.tanh(x * 1.2)] * 2, 1)

# ---- Blades ----
def swish(seed, s=0.34, heavy_=1.0):
    t = t_of(s); u = t / s; way = np.exp(-((u - 0.46) / 0.20) ** 2); cut = (420 + 2300 * way) / heavy_; x = sweep_noise(s, seed, cut) * way * 0.8 + unit(band(noise(s, seed + 1), 900 / heavy_, 5200 / heavy_)) * way ** 2.4 * 0.5; return placed(high(x, 160), 2, 0.15)
def torch(seed, s, buzz=100.0, rough=0.5, air=0.6, whine=0.0):
    """Air that burns on something: a buzz that is never quite the same, and a tearing hiss."""
    t = t_of(s); r = rng(seed); wob = 1 + 0.006 * unit(low(noise(s, seed + 1), 7)); ph = np.cumsum(buzz * wob) / SR; teeth = (2 * (ph % 1) - 1) * np.abs(np.sin(np.pi * ph)) ** 0.5; hum = band(teeth, 60, 1500) + band(np.sign(np.sin(TAU * ph)) * (1 + rough * unit(low(noise(s, seed + 2), 60))), 90, 900) * 0.4
    tear = unit(band(noise(s, seed + 3), 1300, 9000)) * (0.5 + 0.5 * np.abs(np.sin(np.pi * ph))) * (1 + 0.35 * unit(low(noise(s, seed + 4), 30))); x = hum * 0.6 + tear * 0.20 * air; dust = (r.random(len(t)) < 260 * rough / SR) * r.normal(0, 1, len(t)); x += band(dust, 1200, 9000) * 1.6 * rough
    if whine: x += np.sin(TAU * np.cumsum(whine * (1 + 0.002 * unit(low(noise(s, seed + 5), 5)))) / SR) * 0.03
    return x
def around(work, s, edge=0.1):
    """Goes round without a seam: its end is laid over its beginning, and `edge` seconds of the other end stand at each end of the file."""
    x = work(s + 0.5); n, k = n_of(s), n_of(0.5); y = x[:n].copy(); w = np.linspace(0, 1, k); y[:k] = y[:k] * np.sqrt(w) + x[n:n + k] * np.sqrt(1 - w); e = n_of(edge); y = np.concatenate([y[-e:], y, y[:e]]); return np.stack([y, y], 1)
def sweep(seed): s = 0.52; t = t_of(s); u = t / s; way = np.exp(-((u - 0.42) / 0.22) ** 2); x = torch(seed, s, 96 * (1 + 0.16 * np.sin(np.pi * np.clip(u * 1.3, 0, 1))), 0.7, 1.4) * way + swish(seed + 7, s)[:n_of(s), 0] * 0.7; return placed(np.tanh(x * 1.6), 2, 0.3)
def lit(seed, on): s = 0.55 if on else 0.4; t = t_of(s); x = torch(seed, s, 96, 1.2, 1.3) * (np.clip(t / 0.05, 0, 1) * np.exp(-t / 0.22) if on else np.exp(-t / 0.09)); put(x, lightning(seed + 1, 0.12), 0, 0.9 if on else 0.35); return placed(np.tanh(x * 1.4), 2, 0.25)
def cuts(seed): x = heavy(seed)[:, 0]; s = 0.95; out = pad(x, n_of(s)); put(out, sizzle(seed + 3, 0.9)[:, 0], 0.01, 0.55); return placed(out, 2, 0.1)
def clang(seed): s = 1.1; x = rings(s, seed, 30, 900, 9000, 0.6, 0.3) * 0.7 + burst(s, seed + 1, 2000, 14000, 0.003) + burst(s, seed + 2, 180, 900, 0.012) * 0.6; return placed(np.tanh(x * 1.1), 3, 0.35)

# ---- What bursts ----
def bang(seed, s=3.4, big=1.0):
    n = n_of(s); src = np.zeros(n); r = rng(seed); put(src, push(0.0035 * big), 0, 1.5); put(src, push(0.010 * big), 0.004, 1.1); t = t_of(1.4); put(src, sweep_noise(1.4, seed + 1, 160 + 9000 * np.exp(-t / (0.035 * big))) * np.minimum(1, t / 0.0006) * (np.exp(-t / (0.045 * big)) + 0.32 * np.exp(-t / (0.26 * big))), 0, 0.95); put(src, burst(1.6, seed + 2, 24, 120, 0.22 * big, 0.004), 0, 1.0)
    dry = np.tanh(src * 2.6); wet_ = np.stack([fftconvolve(dry, street(5, 1.5, 1.35)[:, c])[:n] for c in range(2)], 1); out = np.stack([dry, dry], 1) * 0.8 + wet_ * 0.95; rain = grains(s, seed + 3, 220, 300, 4200, 0.55, 0.5, (0.002, 0.010)); out += np.stack([rain, np.roll(rain, 400)], 1) * 0.10; return ends(level(squash(out, 0.18, 5, back=0.25)), 0.4)
def doom(seed):
    """A great deal of air: the first push goes on for a tenth of a second, and then the whole sky rolls."""
    s = 11.0; n = n_of(s); t = t_of(s); src = np.zeros(n); put(src, push(0.004), 0, 1.4); put(src, push(0.030), 0.006, 1.6); put(src, push(0.090), 0.05, 1.0); put(src, sweep_noise(3.0, seed, 110 + 7000 * np.exp(-t_of(3.0) / 0.09)) * (np.exp(-t_of(3.0) / 0.13) + 0.5 * np.exp(-t_of(3.0) / 0.8)), 0, 1.0); dry = np.tanh(src * 2.8); out = np.zeros((n, 2))
    for c in range(2):
        slow = 0.62 + 0.38 * np.clip(low(noise(s, seed + 20 + c), 1.6) * 42, -1, 1); roar = (unit(band(noise(s, seed + 2 + c), 22, 95)) * 1.0 + unit(band(noise(s, seed + 4 + c), 95, 330)) * 0.60 * np.exp(-t / 4.5) + unit(band(noise(s, seed + 6 + c), 330, 1500)) * 0.20 * np.exp(-t / 2.4)) * slow; swell = np.clip(t / 0.35, 0, 1) * np.exp(-np.clip(t - 1.2, 0, None) / 3.1); out[:, c] = dry * 0.85 + fftconvolve(dry, street(5, 2.4, 2.2)[:, c])[:n] * 0.8 + roar * swell * 0.62
    rubble = grains(s, seed + 9, 420, 160, 2600, 1.5, 0.7, (0.003, 0.018)); out += np.stack([rubble, np.roll(rubble, 900)], 1) * 0.12; return ends(level(squash(np.tanh(out * 0.9), 0.22, 4, back=0.5)), 1.5)
def rocket(seed, size=1.0):
    s = 2.6; n = n_of(s); src = np.zeros(n); t = t_of(2.2); put(src, push(0.0028 * size), 0, 1.5); put(src, push(0.009 * size), 0.002, 0.9); put(src, sweep_noise(2.2, seed, 500 + 5200 * np.exp(-t / 0.5)) * np.clip(t / 0.010, 0, 1) * (np.exp(-t / 0.42) + 0.5 * np.exp(-t / 0.05)) * (1 + 0.25 * unit(low(noise(2.2, seed + 1), 40))), 0.004, 0.75); put(src, burst(0.6, seed + 2, 34, 160, 0.10, 0.002), 0, 0.9)
    dry = np.tanh(src * 2.2); out = np.stack([dry * 0.9 + fftconvolve(dry, street(1, 1.1, 1.1)[:, c])[:n] * 0.8 for c in range(2)], 1); out = squash(out, 0.2, 4); peak = np.abs(out).max()
    for at, x in works("tube" if size <= 1 else "claw", seed + 5): put(out, np.stack([x, x * 0.8], 1), at, 0.30 * peak)
    return ends(level(out), 0.2)
def winds(seed, s=0.30): t = t_of(s); u = t / s; x = torch(seed, s, 140 + 900 * u ** 2, 0.8, 0.8) * u ** 1.4 + unit(band(noise(s, seed + 1), 2500, 9000)) * u ** 3 * 0.5; return placed(x, 2, 0.1)

# ---- What the weapons are ----
P = dict(moves="slide", works=0.55); G = dict(T=1.6, crack=0.15, gas=0.030, low=1.25, bright=0.72, drive=2.6, moves="pump", works=0.8, size=1.1, s=2.3)
R = dict(T=0.55, crack=1.0, gas=0.013, low=0.75, moves="bolt", works=0.4, s=1.7); L = dict(T=1.25, crack=1.25, gas=0.026, low=1.25, drive=3.0, echo=1.3, ring=1.15, moves="hand", works=0.55, s=2.5)
C = dict(T=0.8, crack=1.5, gas=0.012, low=1.0, bright=1.25, arc=0.9, echo=1.25, drive=2.6, s=2.2)
# One for each weapon there is, by its look; "" is our own make of that kind. (What each is made of and who carries it: runtime/carriedArms.js.)
SHOTS = {
    "pistol": P | dict(T=0.62), "calibrator": P | dict(T=0.55, bright=1.15, crack=0.8, works=0.45), "hazard": P | dict(T=0.75, bright=0.8, works=0.95, size=1.25, gas=0.021), "abyss": P | dict(T=1.15, low=1.3, crack=0.3, bright=0.62, gas=0.034, hollow=(170, 0.9), works=0.3, size=1.7),
    "shotgun": G, "compact": G | dict(T=1.45, bright=0.85, size=0.95), "field": G | dict(T=1.8, gas=0.036, works=1.0, size=1.25), "forge": G | dict(T=2.3, low=1.6, bright=0.55, gas=0.050, hollow=(120, 1.0), size=1.8),
    "rifle": R, "patrol": R | dict(T=0.50, bright=1.05), "warden": R | dict(T=0.62, low=0.9, gas=0.015), "reef": R | dict(T=0.40, crack=0.7, bright=0.9, low=0.55, hiss=0.7, works=0.15, hollow=(520, 0.5)), "bellows": R | dict(T=0.95, bright=0.6, low=1.2, gas=0.028, hollow=(150, 0.9), works=0.5, size=1.7), "lintel": R | dict(T=0.8, low=1.1, works=0.85, size=1.6, bright=0.85), "broker": R | dict(T=0.48, works=0.7, size=0.8, bright=1.1), "salvage": R | dict(T=0.7, works=1.1, size=1.3, bright=0.8, gas=0.020), "moon": R | dict(T=0.6, bright=0.85, arc=0.35, hollow=(310, 0.6), works=0.2),
    "long": L, "longreach": L | dict(T=1.15, bright=1.05), "willow": L | dict(T=1.0, bright=0.8, works=0.35, hollow=(230, 0.4)), "rose": L | dict(T=1.1, arc=0.3, bright=1.1, works=0.3),
    "coil": C, "railgun": C | dict(T=0.9, low=1.2), "quantum": C | dict(T=0.6, arc=1.2, hiss=0.5), "undertow": C | dict(T=1.0, bright=0.8, low=1.35, hollow=(95, 0.9)), "current": C | dict(T=0.55, arc=0.6, hiss=0.6, bright=0.95), "slab": C | dict(T=1.2, arc=0.5, low=1.5, bright=0.85), "wheel": C | dict(T=0.7, arc=0.8, bright=1.1), "ash": C | dict(T=0.85, arc=1.1, bright=0.95, low=1.15),
}
BEAMS = {"beam": (110, 0.5, 0.7, 0), "pulse": (120, 0.45, 0.7, 0), "storm": (92, 1.3, 0.8, 0), "crucible": (64, 0.9, 1.3, 0), "tempest": (100, 1.6, 0.6, 0), "tide": (74, 0.15, 0.9, 0), "furnace": (55, 0.8, 1.5, 0), "lantern": (138, 0.25, 0.5, 0), "wing": (156, 0.2, 0.55, 0)}
MANY = {"rifle": 3, "patrol": 3, "warden": 3, "reef": 3, "bellows": 3, "lintel": 3, "broker": 3, "salvage": 3, "moon": 3}
def everything():
    for k, (name, p) in enumerate(SHOTS.items()):
        for n in range(MANY.get(name, 2)): yield f"shot-{name}-{n + 1}", lambda p=p, s=1000 + k * 40 + n: shot(s, **p), 88
    for k, (name, (buzz, rough, air, whine)) in enumerate(BEAMS.items()): yield f"beam-{name}", lambda a=(buzz, rough, air, whine), s=5000 + k * 20: level(np.tanh(around(lambda q: torch(s, q, *a), 3.0) * 1.3), 0.6), 80
    yield "beam-lit", lambda: level(lit(5300, True) + 0, 0.8), 72; yield "beam-out", lambda: level(lit(5310, False), 0.6), 64
    for n in range(2): yield f"shot-launcher-{n + 1}", lambda s=5400 + n: rocket(s), 88
    yield "shot-nuke-1", lambda: rocket(5420, 1.7), 88
    for n in range(3): yield f"burst-{n + 1}", lambda s=5500 + n * 10: bang(s), 96
    yield "burst-nuke", lambda: doom(5600), 112
    for name, work, many, loud in [("stone", stone, 4, 0.8), ("crumble", crumble, 3, 0.9), ("metal", metal, 4, 0.7), ("ricochet", ricochet, 3, 0.5), ("flesh", flesh, 4, 0.8), ("heavy", heavy, 3, 0.9), ("sizzle", sizzle, 3, 0.6), ("body", body, 3, 0.8), ("dirt", dirt, 3, 0.7), ("lamp", lamp, 2, 0.6), ("clang", clang, 3, 0.7), ("burnt", cuts, 3, 0.9), ("swish", swish, 4, 0.55), ("sweep", sweep, 3, 0.7)]:
        for n in range(many): yield f"{name}-{n + 1}", lambda w=work, s=6000 + len(name) * 100 + n * 13 + ord(name[0]) * 7, l=loud: ends(level(w(s), l)), 72
    for n in range(3): yield f"crack-{n + 1}", lambda s=7000 + n * 7: ends(level(glass(s, False), 0.6)), 72; yield f"shatter-{n + 1}", lambda s=7100 + n * 7: ends(level(glass(s, True), 0.85)), 80
    for how in ("hit", "head", "died"): yield f"tick-{how}", lambda h=how: ends(level(tick(7200 + len(h), h), 0.6), 0.02), 72
    yield "sword-lit", lambda: level(lit(7300, True), 0.8), 72; yield "sword-out", lambda: level(lit(7310, False), 0.6), 64; yield "sword-hum", lambda: level(np.tanh(around(lambda q: torch(7320, q, 96, 0.35, 0.35), 3.0)), 0.5), 72; yield "charge", lambda: ends(level(winds(7400), 0.5), 0.01), 72
    for name, x in [("mag-out", lambda: clack(7500, 1.3, 0.6) * 0.8 + pad(slides(7501, 0.12), n_of(0.16))), ("mag-in", lambda: clack(7510, 1.7, 1.0)), ("bolt", lambda: clack(7520, 1.2, 1.1)), ("shell", lambda: clack(7530, 0.9, 0.7))]: yield name, lambda x=x: ends(level(placed(x(), 2, 0.12, 0.35), 0.6)), 72

if __name__ == "__main__":
    out = sys.argv[1]; only = sys.argv[2:]; os.makedirs(out, exist_ok=True); said = {}
    for name, work, rate in everything():
        if only and not any(name.startswith(q) for q in only): continue
        x = work(); assert np.isfinite(x).all(), name; pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", f"{rate}k", os.path.join(out, name + ".mp3")], input=pcm, check=True); said[name] = [round(len(x) / SR, 2), round(float(np.sqrt((x ** 2).mean())), 3)]
    print(json.dumps(said)); print(len(said), "files", sum(os.path.getsize(os.path.join(out, f"{n}.mp3")) for n in said) // 1024, "KB")
