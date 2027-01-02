"""The sounds of the weapons on foot, made ahead as files: python arms.py <the library> <folder> [names…]  (numpy, scipy, ffmpeg)

The owner, 31 December 2026: "they sound a bit cartooney atm and not like real weapons". What made them so were tones that slide
down and beeps. He then gave us "The Free Firearm Sound Library", recordings of real guns that anybody may use for anything (CC0),
and every weapon that shoots or bursts is made of those. What nobody can record (beams, a blade of light, lightning in a coil)
and what a shot meets (stone, metal, glass, a body) is still put together here from noise, with no slides and no beeps.
`<the library>`: the folder "Prepared SFX Library" as it comes. How the game plays them: src/Game/Space/arms/sounds.js."""
import json, os, subprocess, sys, warnings
import numpy as np
from fractions import Fraction
from scipy.io import wavfile
from scipy.signal import fftconvolve, resample_poly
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

# ---- A shot: real guns ----
# "The Free Firearm Sound Library" (Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney; CC0): each gun from close by and from some way off, some shots of each. The library itself is not in the repository; `LIB` is where it lies.
LIB = ""; NEAR = {"1911": "1911/A_42P", "1917": "1917/B_24P", "ak": "AK-47/C_28P", "ar": "AR-15/D_32P", "arisaka": "Arisaka/E_25P", "bersa": "Bersa/F_47P", "gustav": "Carl Gustav M45/G_31P", "daly": "CD/H_21P", "marlin": "Marlin 336/I_22P", "model12": "Model 12/K_22P", "1894": "Model 1894/L_23P", "mosin": "Mosin Nagant/M_21P", "mossberg": "Mossberg/N_30P", "nova": "Nova/O_21P", "ppsh": "PPSh/P_30P", "savage": "Savage 10 .300 Blackout/T_27P", "sks": "SKS/U_14P", "sw": "Smith & Wesson 642/V_27P", "tikka": "Tikka/W_29P", "walther": "Walther PPQ/X_39P"}
FAR = {"1911": "1911/A_34P", "1917": "1917/B_16P", "ak": "AK-47/C_31P", "ar": "AR-15/D_24P", "arisaka": "Arisaka/E_18P", "bersa": "Bersa/F_41P", "gustav": "Carl Gustav M45/G_20P", "daly": "CD/H_16P", "marlin": "Marlin 336/I_17P", "model12": "Model 12/K_17P", "1894": "Model 1894/L_17P", "mosin": "Mosin Nagant/M_26P", "mossberg": "Mossberg/N_26P", "nova": "Nova/O_17P", "ppsh": "PPSh/P_16P", "savage": "Savage 10 .300 Blackout/T_17P", "sks": "SKS/U_19P", "sw": "Smith & Wesson 642/V_22P", "tikka": "Tikka/W_24P", "walther": "Walther PPQ/X_31P"}
_takes = {}
def takes(name):
    """The single shots in one recording, each from its blast on: (rate, [stereo, …])."""
    if name in _takes: return _takes[name]
    rate, x = wavfile.read(os.path.join(LIB, name + ".wav")); x = x.astype(np.float64) / np.iinfo(x.dtype).max; m = np.abs(x).max(axis=1); h = rate // 200; e = m[:len(m) // h * h].reshape(-1, h).max(axis=1); out = []; last = -10 ** 9; hits = []
    for i, v in enumerate(e):
        if v > 0.35 * e.max() and i - last > 260: hits.append(i); last = i
    for k, i in enumerate(hits):
        # (From some way off the ball is heard before the blast: it begins with the blast.)
        a = i * h; near = np.convolve(m[a:a + rate // 12] ** 2, np.ones(rate // 400), "same"); a += max(0, int(np.argmax(near > near.max() * 0.35)) - rate // 700); z = min(len(x), a + int(3.2 * rate), (hits[k + 1] * h - rate // 10) if k + 1 < len(hits) else len(x)); y = x[a:z].copy(); n = rate // 1500; y[:n] *= np.linspace(0, 1, n)[:, None]; out.append(y / np.abs(y).max())
    _takes[name] = (rate, out); return _takes[name]
def gun(name, n, pitch=1.0, far=0.55):
    """One real shot, close by, and under it the same gun from some way off: that is where the land is heard."""
    def one(which, k): rate, all_ = takes(which); q = Fraction(SR / (rate * pitch)).limit_denominator(640); return resample_poly(all_[k % len(all_)], q.numerator, q.denominator, axis=0)
    a, b = one(NEAR[name], n), one(FAR[name], n + n // 2); out = np.zeros((max(len(a), len(b)), 2)); out[:len(a)] += a; b = b * far; out[:len(b)] += b; return out
# `gun`: which; `pitch`: under 1 larger and slower; `far`: how much of the land; `street`: how much of a street of stone; `low`: how much one feels it; `works`, `moves`, `size`: its own metal; `long`: seconds.
# What no gun of ours has: `arc`: lightning in it; `hiss`: gas or steam after it; `hollow`: [Hz, how much] a chamber that rings with it.
BASE = dict(gun="ar", pitch=1.0, far=0.55, street=0.16, low=0.3, works=0.3, size=1.0, moves="", arc=0.0, hiss=0.0, hollow=None, long=1.6)
def shot(seed, n, **more):
    p = {**BASE, **more}; N = n_of(p["long"]); out = pad(gun(p["gun"], n, p["pitch"], p["far"]), N); mid = out[:n_of(0.12)].mean(axis=1); mid = mid * np.linspace(1, 0, len(mid)); add = np.zeros(N)
    if p["low"]: put(add, low(push(0.010 / p["pitch"]), 200, 2), 0.0008, 0.9 * p["low"]); put(add, burst(0.35, seed + 17, 38, 150, 0.05 / p["pitch"], 0.002), 0, 0.5 * p["low"])
    if p["arc"]: put(add, lightning(seed + 19, 0.12), 0.001, 0.6 * p["arc"])
    if p["hollow"]: f, k = p["hollow"]; put(add, unit(band(noise(0.35, seed + 23), f * 0.90, f * 1.12)) * np.exp(-t_of(0.35) / 0.05), 0.0006, 0.3 * k)
    if p["hiss"]: put(add, burst(0.9, seed + 29, 1500, 9000, 0.22, 0.02), 0.03, 0.10 * p["hiss"])
    out = out + add[:, None]; place = street(1, 1.0, 1.0); src = mid + add[:len(mid)]; wet = np.stack([fftconvolve(src, place[:, c])[:N] if len(src) + len(place) > N else pad(fftconvolve(src, place[:, c]), N) for c in range(2)], 1); out = np.tanh((out + wet * p["street"]) * 1.7)
    out = squash(low(high(out, 32), 17000, 1), 0.22, 4.0, back=0.09)
    # (Each is as loud to the ear as the others, whatever gun it comes from: measured over its first quarter of a second.)
    out = level(out); near = np.sqrt((out[:n_of(0.25)] ** 2).mean()); out = np.tanh(out * float(np.clip(0.20 / near, 0.6, 2.4)) * 1.1) * 0.9; peak = np.abs(out).max()
    for at, x in works(p["moves"], seed + 31, p["size"]): put(out, np.stack([x * 0.95, x * 0.75], 1), at, 0.36 * p["works"] * peak)
    return ends(level(out), 0.25)
def lightning(seed, s=0.10, density=2600):
    """Something that jumps: hundreds of tiny snaps, thick at first."""
    r = rng(seed); n = n_of(s); t = t_of(s); x = (r.random(n) < density / SR * np.exp(-t / (s * 0.28))) * r.normal(0, 1, n); return np.tanh((high(x, 1400) * 2.4 + band(x, 300, 1800) * 2.0) * 3) * np.exp(-t / (s * 0.42))

# ---- What a shot meets ----
def grains(s, seed, many, a, b, gone, late=0.0, size=(0.0008, 0.004)):
    """Many small hard pieces: each a dry tick of noise with no note in it, thick at first. (Each once rang at a height of its own, and hundreds of those together are drops of water: the owner, 2 January 2027.)"""
    r = rng(seed); n = n_of(s); out = np.zeros(n); at = late + r.exponential(gone, many); f = np.exp(r.uniform(np.log(a), np.log(b), many)); v = np.minimum(r.pareto(2.2, many) + 0.15, 4); L = r.uniform(*size, many) * 0.45; steps = np.geomspace(a, b, 4)
    for k in range(3):
        env = np.zeros(n + n_of(0.05))
        for q, m, w in zip(at[(f >= steps[k]) & (f < steps[k + 1])], L[(f >= steps[k]) & (f < steps[k + 1])], v[(f >= steps[k]) & (f < steps[k + 1])]):
            if q < s: i = n_of(q); z = t_of(m * 7); env[i:i + len(z)] += np.exp(-z / m) * w
        out += unit(band(noise(s, seed * 5 + k), steps[k] * 0.55, min(19000, steps[k + 1] * 1.8), 1)) * env[:n] * 0.5
    return out
def rings(s, seed, many, a, b, t60, tilt=0.4):
    """Something hard that rings with all its own notes at once."""
    r = rng(seed); t = t_of(s); out = np.zeros(len(t))
    for _ in range(many): f = np.exp(r.uniform(np.log(a), np.log(b))); out += np.sin(TAU * f * t * (1 + r.normal(0, 0.0004)) + r.uniform(0, TAU)) * 10 ** (-3 * t / (t60 * (a * 2 / f) ** 0.5 * r.uniform(0.5, 1.5))) * (f / a) ** -tilt * r.uniform(0.15, 1)
    return out / np.sqrt(many)
def placed(x, seed, echo=0.5, s=None, ring=0.55):
    s = s or len(x) / SR; n = n_of(s); x = pad(x, n); return np.stack([x * 0.9 + fftconvolve(x, street(seed, 0.8, ring)[:, c])[:n] * echo for c in range(2)], 1)
def stone(seed):
    """Rock: a hard crack, a short knock under it, and chips that fly off."""
    s = 0.5; x = np.zeros(n_of(s)); put(x, push(0.00028), 0, 1.6); put(x, burst(0.1, seed, 1600, 15000, 0.0024), 0, 1.3); put(x, burst(0.15, seed + 1, 240, 1400, 0.0075), 0, 1.0); x += grains(s, seed + 2, 60, 2200, 13000, 0.030, 0.004, (0.0004, 0.0016)) * 0.55 + grains(s, seed + 3, 9, 1500, 8000, 0.09, 0.10, (0.0005, 0.002)) * 0.30; return placed(np.tanh(x * 1.5), 2, 0.12)
def crumble(seed):
    """A piece of it comes off: the crack, a dull blow, grit that runs down, and a few lumps that knock on the ground."""
    s = 1.3; x = np.zeros(n_of(s)); r = rng(seed); put(x, push(0.0009), 0, 1.5); put(x, burst(0.2, seed, 900, 12000, 0.006), 0, 1.1); put(x, burst(0.3, seed + 1, 70, 420, 0.026), 0, 1.1); x += grains(s, seed + 2, 240, 1200, 10000, 0.085, 0.01, (0.0005, 0.003)) * 0.42
    for _ in range(6): at = 0.24 + r.exponential(0.16); k = r.uniform(0.15, 0.45); put(x, burst(0.06, int(r.integers(1, 10 ** 6)), 180, 1500, 0.005), at, k); put(x, burst(0.03, int(r.integers(1, 10 ** 6)), 2000, 9000, 0.0016), at, k * 0.7)
    return placed(np.tanh(x * 1.4), 2, 0.14)
def metal(seed): s = 0.9; x = rings(s, seed, 46, 420, 7800, 0.42) * 0.8 + burst(s, seed + 1, 1500, 14000, 0.0028) * 0.9 + burst(s, seed + 2, 150, 700, 0.010) * 0.5; return placed(np.tanh(x * 1.2), 3, 0.14)
def ricochet(seed):
    """It glances off and is gone: a short tearing of air that falls a little."""
    s = 0.42; r = rng(seed); t = t_of(s); f = r.uniform(3000, 4000) * np.exp(-t * r.uniform(1.6, 2.6)); tear = sweep_noise(s, seed + 1, f * 1.6) - sweep_noise(s, seed + 1, f * 0.55) * 0.9; x = tear * np.clip(t / 0.006, 0, 1) * np.exp(-t / 0.085) * 0.5; put(x, burst(0.05, seed + 2, 2500, 14000, 0.0015), 0, 0.9); return placed(x, 3, 0.18)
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
def dirt(seed):
    """Sand and earth: a dull thud that is gone at once, and the grit it throws up falling back."""
    s = 0.55; x = np.zeros(n_of(s)); put(x, low(push(0.0032), 420), 0, 1.5); put(x, burst(0.2, seed, 90, 480, 0.014), 0, 1.1); put(x, burst(0.1, seed + 1, 500, 3200, 0.0055), 0, 0.5); x += grains(s, seed + 2, 150, 2600, 12000, 0.045, 0.012, (0.0004, 0.0014)) * 0.20 + grains(s, seed + 3, 70, 3500, 12000, 0.07, 0.16, (0.0003, 0.001)) * 0.09; return placed(np.tanh(x * 1.4), 2, 0.05)
def bone(seed):
    """Old bone: a dry, hollow knock and a few splinters."""
    s = 0.35; x = np.zeros(n_of(s)); put(x, push(0.0005), 0, 1.2); put(x, burst(0.1, seed, 700, 3800, 0.0030), 0, 1.0); put(x, burst(0.1, seed + 1, 330, 760, 0.0085), 0, 1.0); x += grains(s, seed + 2, 16, 1800, 9000, 0.03, 0.006, (0.0004, 0.0014)) * 0.35; return placed(np.tanh(x * 1.4), 2, 0.06)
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

# ---- Lightning out of a hand ----
def arcs(seed, s, many, loud):
    """Snaps in clumps, as a spark finds a new way and holds it for a moment: each clump is a string of snaps that come faster and faster."""
    r = rng(seed); out = np.zeros(n_of(s) + n_of(0.3))
    for _ in range(many):
        at = r.uniform(0, s); gap = r.uniform(0.004, 0.014); k = r.pareto(1.6) * 0.3 + 0.2
        for _ in range(int(r.integers(3, 16))): m = r.uniform(0.0009, 0.0035); put(out, lightning(int(r.integers(1, 10 ** 6)), m * 8, 9000) * np.exp(-t_of(m * 8) / m) + pad(push(0.00018), n_of(m * 8)) * 0.7, at, min(k, 1.6) * r.uniform(0.4, 1)); at += gap * r.uniform(0.5, 1.6); gap *= 0.93
    return out[:n_of(s)] * loud
def strike(seed):
    """A bolt close by: the air is torn, then the crack, two or three more down the same way, and the land rolls after it."""
    s = 2.6; n = n_of(s); r = rng(seed); x = np.zeros(n); put(x, lightning(seed, 0.030, 9000), 0, 0.7); at = 0.014
    for k in range(4):
        m = (1.0, 0.62, 0.74, 0.34)[k]; put(x, push(0.0007), at, 1.7 * m); put(x, push(0.0038), at, 1.0 * m); put(x, burst(0.30, seed + 11 + k, 1100, 15000, 0.011 + 0.006 * k), at, 1.15 * m); put(x, burst(0.4, seed + 21 + k, 160, 1100, 0.040), at, 0.75 * m); put(x, lightning(seed + 31 + k, 0.16, 5200), at, 0.9 * m); at += r.uniform(0.038, 0.072)
    put(x, arcs(seed + 41, 0.7, 16, 0.35) * np.exp(-t_of(0.7) / 0.28), 0.12); roll = sweep_noise(2.2, seed + 51, 70 + 900 * np.exp(-t_of(2.2) / 0.35)) * np.exp(-t_of(2.2) / 0.42) * (0.6 + 0.4 * np.clip(low(noise(2.2, seed + 52), 5) * 30, -1, 1)); put(x, roll, 0.05, 0.10)
    dry = np.tanh(x * 1.2); out = np.stack([dry * 0.95 + fftconvolve(dry, street(5, 1.5, 1.0)[:, c])[:n] * 0.34 for c in range(2)], 1); return ends(level(squash(high(out, 30), 0.24, 4, back=0.10)), 0.4)
def arc(seed, s): x = torch(seed, s, 100, 1.6, 0.35) * 0.07 + arcs(seed + 3, s, int(s * 11), 1.0); return np.tanh(high(x, 90) * 1.2)

# ---- What bursts ----
def bang(seed, s=3.4, big=1.0):
    """(Under it a real shotgun and a real rifle, slowed down to less than half.)"""
    n = n_of(s); r = rng(seed); src = gun("daly", seed // 10, 0.40, 0.8)[:, 0] * 0.9; src = pad(src, n) + pad(gun("mosin", seed // 10, 0.52, 1.0)[:, 1], n) * 0.6; put(src, push(0.0035 * big), 0, 1.5); put(src, push(0.010 * big), 0.004, 1.1); t = t_of(1.4); put(src, sweep_noise(1.4, seed + 1, 160 + 9000 * np.exp(-t / (0.035 * big))) * np.minimum(1, t / 0.0006) * (np.exp(-t / (0.045 * big)) + 0.32 * np.exp(-t / (0.26 * big))), 0, 0.95); put(src, burst(1.6, seed + 2, 24, 120, 0.22 * big, 0.004), 0, 1.0)
    dry = np.tanh(src * 2.6); wet_ = np.stack([fftconvolve(dry, street(5, 1.5, 1.35)[:, c])[:n] for c in range(2)], 1); out = np.stack([dry, dry], 1) * 0.8 + wet_ * 0.95; rain = grains(s, seed + 3, 220, 300, 4200, 0.55, 0.5, (0.002, 0.010)); out = high(out, 26, 3) + np.stack([rain, np.roll(rain, 400)], 1) * 0.10; return ends(level(squash(out, 0.18, 5, back=0.25)), 0.4)
def doom(seed):
    """A great deal of air: the first push goes on for a tenth of a second, and then the whole sky rolls."""
    s = 11.0; n = n_of(s); t = t_of(s); src = pad(gun("daly", 1, 0.20, 1.0)[:, 0], n) * 1.1 + pad(gun("mosin", 1, 0.30, 1.0)[:, 1], n) * 0.7; put(src, push(0.004), 0, 1.4); put(src, push(0.030), 0.006, 1.6); put(src, push(0.090), 0.05, 1.0); put(src, sweep_noise(3.0, seed, 110 + 7000 * np.exp(-t_of(3.0) / 0.09)) * (np.exp(-t_of(3.0) / 0.13) + 0.5 * np.exp(-t_of(3.0) / 0.8)), 0, 1.0); dry = np.tanh(src * 2.8); out = np.zeros((n, 2))
    for c in range(2):
        slow = 0.62 + 0.38 * np.clip(low(noise(s, seed + 20 + c), 1.6) * 42, -1, 1); roar = (unit(band(noise(s, seed + 2 + c), 22, 95)) * 1.0 + unit(band(noise(s, seed + 4 + c), 95, 330)) * 0.60 * np.exp(-t / 4.5) + unit(band(noise(s, seed + 6 + c), 330, 1500)) * 0.20 * np.exp(-t / 2.4)) * slow; swell = np.clip(t / 0.35, 0, 1) * np.exp(-np.clip(t - 1.2, 0, None) / 3.1); out[:, c] = dry * 0.85 + fftconvolve(dry, street(5, 2.4, 2.2)[:, c])[:n] * 0.8 + roar * swell * 0.62
    rubble = grains(s, seed + 9, 420, 160, 2600, 1.5, 0.7, (0.003, 0.018)); out = high(out, 24, 3) + np.stack([rubble, np.roll(rubble, 900)], 1) * 0.12; return ends(level(squash(np.tanh(out * 0.9), 0.22, 4, back=0.5)), 1.5)
def rocket(seed, size=1.0):
    s = 2.6; n = n_of(s); src = pad(gun("model12", seed % 2, 0.60 / size ** 0.5, 0.7)[:, 0], n); t = t_of(2.2); put(src, push(0.0028 * size), 0, 1.5); put(src, push(0.009 * size), 0.002, 0.9); put(src, sweep_noise(2.2, seed, 500 + 5200 * np.exp(-t / 0.5)) * np.clip(t / 0.010, 0, 1) * (np.exp(-t / 0.42) + 0.5 * np.exp(-t / 0.05)) * (1 + 0.25 * unit(low(noise(2.2, seed + 1), 40))), 0.004, 0.75); put(src, burst(0.6, seed + 2, 34, 160, 0.10, 0.002), 0, 0.9)
    dry = np.tanh(src * 2.2); out = np.stack([dry * 0.9 + fftconvolve(dry, street(1, 1.1, 1.1)[:, c])[:n] * 0.8 for c in range(2)], 1); out = squash(out, 0.2, 4); peak = np.abs(out).max()
    for at, x in works("tube" if size <= 1 else "claw", seed + 5): put(out, np.stack([x, x * 0.8], 1), at, 0.30 * peak)
    return ends(level(out), 0.2)
def winds(seed, s=0.30): t = t_of(s); u = t / s; x = torch(seed, s, 140 + 900 * u ** 2, 0.8, 0.8) * u ** 1.4 + unit(band(noise(s, seed + 1), 2500, 9000)) * u ** 3 * 0.5; return placed(x, 2, 0.1)

# ---- What the weapons are ----
P = dict(moves="slide", works=0.4, long=1.4); G = dict(moves="pump", works=0.45, size=1.1, low=0.5, long=1.9)
R = dict(moves="bolt", works=0.28, long=1.3); L = dict(moves="hand", works=0.45, low=0.55, far=0.8, street=0.22, long=2.4); C = dict(arc=0.8, low=0.5, far=0.7, street=0.22, long=1.9)
# One for each weapon there is, by its look; "" is our own make of that kind. (What each is made of and who carries it: runtime/carriedArms.js.) Those that people make are one real gun each; the others are a real gun too, larger or smaller, and something of their own.
SHOTS = {
    "pistol": P | dict(gun="bersa"), "calibrator": P | dict(gun="walther"), "hazard": P | dict(gun="1911", works=0.8, size=1.25), "abyss": P | dict(gun="sw", pitch=0.70, low=0.7, hollow=(170, 0.8), size=1.7),
    "shotgun": G | dict(gun="mossberg"), "compact": G | dict(gun="nova", size=0.95), "field": G | dict(gun="model12", works=0.6, size=1.25), "forge": G | dict(gun="daly", pitch=0.66, low=0.9, hollow=(120, 0.9), size=1.8),
    "rifle": R | dict(gun="ak"), "patrol": R | dict(gun="ar"), "warden": R | dict(gun="sks"), "reef": R | dict(gun="ppsh", pitch=1.12, low=0.15, works=0.12, hiss=0.7, hollow=(520, 0.4)), "bellows": R | dict(gun="ak", pitch=0.70, low=0.7, hollow=(150, 0.8), size=1.7), "lintel": R | dict(gun="savage", pitch=0.85, low=0.5, works=0.6, size=1.6), "broker": R | dict(gun="gustav", works=0.5, size=0.8), "salvage": R | dict(gun="ppsh", pitch=0.84, low=0.4, works=0.8, size=1.3), "moon": R | dict(gun="ar", pitch=0.86, arc=0.35, hollow=(310, 0.5), works=0.15),
    "long": L | dict(gun="mosin"), "longreach": L | dict(gun="tikka"), "willow": L | dict(gun="arisaka", works=0.3), "rose": L | dict(gun="1917", arc=0.3, works=0.25),
    "coil": C | dict(gun="marlin"), "railgun": C | dict(gun="1917", pitch=0.88), "quantum": C | dict(gun="savage", pitch=1.15, arc=1.1, hiss=0.5), "undertow": C | dict(gun="mosin", pitch=0.62, low=0.9, hollow=(95, 0.8)), "current": C | dict(gun="1894", pitch=1.2, arc=0.5, hiss=0.6, low=0.3), "slab": C | dict(gun="arisaka", pitch=0.60, arc=0.5, low=1.0), "wheel": C | dict(gun="1894", arc=0.7), "ash": C | dict(gun="tikka", pitch=0.80, arc=1.0, low=0.6),
}
BEAMS = {"beam": (110, 0.5, 0.7, 0), "pulse": (120, 0.45, 0.7, 0), "storm": (92, 1.3, 0.8, 0), "crucible": (64, 0.9, 1.3, 0), "tempest": (100, 1.6, 0.6, 0), "tide": (74, 0.15, 0.9, 0), "furnace": (55, 0.8, 1.5, 0), "lantern": (138, 0.25, 0.5, 0), "wing": (156, 0.2, 0.55, 0)}
MANY = {"rifle": 3, "patrol": 3, "warden": 3, "reef": 3, "bellows": 3, "lintel": 3, "broker": 3, "salvage": 3, "moon": 3}
# ---- The weapon that breaks worlds ----
def gathers(seed, s=4.0):
    """It charges: something heavy that turns faster, the air round it that begins to tear, and sparks that come closer together. No note slides: what grows is how much of it there is, and how hard it beats."""
    t = t_of(s); u = t / s; beat = np.cumsum(5 + 26 * u ** 1.6) / SR; turns = 0.45 + 0.55 * np.abs(np.sin(np.pi * beat)) ** 1.4; r = rng(seed); deep = unit(band(noise(s, seed), 32, 110)) * (0.25 + 0.75 * u) * turns; body_ = unit(band(noise(s, seed + 1), 110, 620)) * u ** 1.3 * turns * 0.8; tear = unit(band(noise(s, seed + 2), 1400, 9000)) * u ** 3 * (0.6 + 0.4 * turns) * 0.5
    x = deep * 0.9 + body_ + tear + torch(seed + 3, s, 50, 0.7, 0.6) * u ** 2 * 0.5; snaps = (r.random(len(t)) < (30 + 1500 * u ** 3) / SR) * r.normal(0, 1, len(t)); x += band(snaps, 900, 9000) * (1.5 + 3 * u); x *= np.clip(t / 0.15, 0, 1); return placed(np.tanh(x * 1.1), 2, 0.25)
def breaks_sky(seed, s=3.6):
    """It goes off: one blow that is felt more than heard, lightning in it, and the land that answers for a long time."""
    x = np.zeros(n_of(s)); put(x, low(push(0.030), 160, 2), 0, 2.2); put(x, push(0.0022), 0, 1.5); put(x, burst(0.5, seed, 300, 5000, 0.040), 0, 1.3); put(x, burst(1.4, seed + 1, 34, 190, 0.34, 0.003), 0, 1.5); put(x, lightning(seed + 2, 0.5, 4200), 0.002, 0.9); put(x, burst(2.6, seed + 3, 500, 3600, 0.55, 0.03), 0.03, 0.30)
    return squash(placed(np.tanh(x * 1.8), 1, 0.75, s, 1.5), 0.25, 4.0, back=0.2)
def world_ends(seed, s=11.0):
    """A world has burst over his head. Nothing of it can be heard up there: it comes through the ground, a blow and a long roll that swells three times and sinks."""
    t = t_of(s); swells = sum(g * np.exp(-((t - a) / w) ** 2) for a, w, g in [(0.5, 0.45, 1.0), (2.3, 1.3, 0.75), (5.2, 2.0, 0.45)]); shakes = 0.7 + 0.3 * np.clip(low(noise(s, seed + 4), 6) * 20, -1, 1); x = unit(band(noise(s, seed), 26, 95)) * swells * 1.2 + unit(band(noise(s, seed + 1), 90, 340)) * swells ** 1.3 * shakes * 0.7 + unit(band(noise(s, seed + 2), 340, 1500)) * swells ** 2 * shakes * 0.12
    put(x, low(push(0.055), 90, 2), 0.02, 2.0); return placed(np.tanh(x * 1.3), 1, 0.5, s, 1.5)

def everything():
    for k, (name, p) in enumerate(SHOTS.items()):
        for n in range(MANY.get(name, 2)): yield f"shot-{name}-{n + 1}", lambda p=p, s=1000 + k * 40 + n, n=n: shot(s, n, **p), 96
    for k, (name, (buzz, rough, air, whine)) in enumerate(BEAMS.items()): yield f"beam-{name}", lambda a=(buzz, rough, air, whine), s=5000 + k * 20: level(np.tanh(around(lambda q: torch(s, q, *a), 3.0) * 1.3), 0.6), 80
    yield "beam-lit", lambda: level(lit(5300, True) + 0, 0.8), 72; yield "beam-out", lambda: level(lit(5310, False), 0.6), 64
    for n in range(2): yield f"shot-launcher-{n + 1}", lambda s=5400 + n: rocket(s), 88
    yield "shot-nuke-1", lambda: rocket(5420, 1.7), 88
    for n in range(3): yield f"burst-{n + 1}", lambda s=5500 + n * 10: bang(s), 96
    yield "shot-breaker-1", lambda: ends(level(breaks_sky(5700)), 0.4), 128; yield "breaker-charge", lambda: ends(level(gathers(5720), 0.85), 0.02), 112; yield "breaker-world", lambda: ends(level(world_ends(5740)), 1.5), 112
    yield "burst-nuke", lambda: doom(5600), 112
    for name, work, many, loud in [("stone", stone, 4, 0.8), ("crumble", crumble, 3, 0.9), ("metal", metal, 4, 0.7), ("ricochet", ricochet, 3, 0.5), ("flesh", flesh, 4, 0.8), ("heavy", heavy, 3, 0.9), ("sizzle", sizzle, 3, 0.6), ("body", body, 3, 0.8), ("dirt", dirt, 4, 0.8), ("bone", bone, 3, 0.75), ("lamp", lamp, 2, 0.6), ("clang", clang, 3, 0.7), ("burnt", cuts, 3, 0.9), ("swish", swish, 4, 0.55), ("sweep", sweep, 3, 0.7)]:
        for n in range(many): yield f"{name}-{n + 1}", lambda w=work, s=6000 + len(name) * 100 + n * 13 + ord(name[0]) * 7, l=loud: ends(level(w(s), l)), 72
    for n in range(3): yield f"crack-{n + 1}", lambda s=7000 + n * 7: ends(level(glass(s, False), 0.6)), 72; yield f"shatter-{n + 1}", lambda s=7100 + n * 7: ends(level(glass(s, True), 0.85)), 80
    for how in ("hit", "head", "died"): yield f"tick-{how}", lambda h=how: ends(level(tick(7200 + len(h), h), 0.6), 0.02), 72
    yield "sword-lit", lambda: level(lit(7300, True), 0.8), 72; yield "sword-out", lambda: level(lit(7310, False), 0.6), 64; yield "sword-hum", lambda: level(np.tanh(around(lambda q: torch(7320, q, 96, 0.35, 0.35), 3.0)), 0.5), 72; yield "charge", lambda: ends(level(winds(7400), 0.5), 0.01), 72
    for n in range(3): yield f"strike-{n + 1}", lambda s=7600 + n * 60: strike(s), 96
    yield "arc-hum", lambda: level(around(lambda q: arc(7800, q), 3.0), 0.6), 80
    for name, x in [("mag-out", lambda: clack(7500, 1.3, 0.6) * 0.8 + pad(slides(7501, 0.12), n_of(0.16))), ("mag-in", lambda: clack(7510, 1.7, 1.0)), ("bolt", lambda: clack(7520, 1.2, 1.1)), ("shell", lambda: clack(7530, 0.9, 0.7))]: yield name, lambda x=x: ends(level(placed(x(), 2, 0.12, 0.35), 0.6)), 72

if __name__ == "__main__":
    LIB, out = sys.argv[1:3]; only = sys.argv[3:]; warnings.simplefilter("ignore"); os.makedirs(out, exist_ok=True); said = {}
    for name, work, rate in everything():
        if only and not any(name.startswith(q) for q in only): continue
        x = work(); assert np.isfinite(x).all(), name; pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", f"{rate}k", os.path.join(out, name + ".mp3")], input=pcm, check=True); said[name] = [round(len(x) / SR, 2), round(float(np.sqrt((x ** 2).mean())), 3)]
    print(json.dumps(said)); print(len(said), "files", sum(os.path.getsize(os.path.join(out, f"{n}.mp3")) for n in said) // 1024, "KB")
