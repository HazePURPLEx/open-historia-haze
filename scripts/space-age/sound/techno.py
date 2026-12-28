"""Techno for space, written for this game: D minor and 132 beats a minute, as Battle is, so that they go over into each other.
Every sixteenth bar something comes or goes. `dive` drives, `dark` is heavier and emptier."""
from kit import *
from scipy.signal import lfilter

BEAT = 60 / 132; STEP = BEAT / 4; BAR = 4 * BEAT
def kick(seed, dirt=1.0, s=0.42):
    t = t_of(s); x = np.sin(TAU * np.cumsum(49 + 260 * np.exp(-t / 0.011) + 60 * np.exp(-t / 0.045)) / SR) * np.exp(-np.maximum(t - 0.09, 0) / 0.09)
    return np.tanh((x * 1.5 * dirt + high(noise(s, seed), 2500) * np.exp(-t / 0.0025) * 0.35)) * np.clip((s - t) / 0.05, 0, 1)
def clap(seed):
    s = 0.35; t = t_of(s); e = sum(np.where(t >= d, np.exp(-(t - d) / 0.007), 0) for d in (0, 0.011, 0.021)) * 0.6 + np.where(t >= 0.029, np.exp(-(t - 0.029) / 0.075), 0); return band(noise(s, seed), 900, 5200) * e
def acid(notes, cut, ring=7.0, dirt=2.2):
    """One line of a saw through a sharp filter that opens on each note. notes: (step, note, steps long, accent, slide)."""
    n = n_of(cut[1]); f = np.zeros(n); amp = np.zeros(n); bright = np.zeros(n); t = np.arange(n) / SR; last = None
    for st, note, long, acc, slide in notes:
        a, b = n_of(st * STEP), min(n, n_of((st + long) * STEP)); q = t[a:b] - t[a]; goal = hz(note)
        f[a:b] = goal * (last / goal) ** np.exp(-q / 0.018) if slide and last else goal; f[b:] = goal; last = goal
        amp[a:b] = (1.0 if acc else 0.72) * np.clip(q / 0.003, 0, 1) * np.clip((q[-1] - q) / 0.008, 0, 1) * (0.55 + 0.45 * np.exp(-q / 0.12)); bright[a:b] = (1.7 if acc else 0.9) * np.exp(-q / (0.09 if acc else 0.14))
    f[f == 0] = hz(38); x = saw(f, np.full(n, 9000.0)) * amp; c = np.clip(cut[0](t) * 2.0 ** (bright * 1.5), 60, 9000)
    # A ringing low-pass that moves: worked out in short blocks, each going on from where the last one stood.
    out = np.empty(n); z = np.zeros(2); z2 = np.zeros(2); block = 48
    for i in range(0, n, block):
        w = TAU * c[i] / SR; al = np.sin(w) / (2 * ring); k = np.cos(w); b_ = np.array([(1 - k) / 2, 1 - k, (1 - k) / 2]) / (1 + al); a_ = np.array([1, -2 * k / (1 + al), (1 - al) / (1 + al)])
        y, z = lfilter(b_, a_, x[i:i + block], zi=z); al2 = np.sin(w) / 1.4; b2 = np.array([(1 - k) / 2, 1 - k, (1 - k) / 2]) / (1 + al2); a2 = np.array([1, -2 * k / (1 + al2), (1 - al2) / (1 + al2)]); out[i:i + block], z2 = lfilter(b2, a2, y, zi=z2)
    return np.tanh(out * dirt)
def stab(notes, seed, cut=2200, s=0.32):
    t = t_of(s); g = rng(seed); out = np.zeros((len(t), 2))
    for n in notes:
        for d in (-0.1, 0, 0.1): out += pan(saw(np.full(len(t), hz(n + d)), 250 + cut * np.exp(-t / 0.07), g.random()), d * 7)
    return out / (3 * len(notes)) * 1.8 * (np.clip(t / 0.003, 0, 1) * np.exp(-t / 0.11) * np.clip((s - t) / 0.05, 0, 1))[:, None]
def pump(n, on, deep):
    """Everything but the drum ducks under each beat of it."""
    t = np.arange(n) / SR; x = np.ones(n); ph = t % BEAT; d = 1 - deep * np.exp(-ph / 0.09)
    for a, b in on: i, j = n_of(a * BAR), min(n, n_of(b * BAR)); x[i:j] = d[i:j]
    return x[:, None]
def rise(bars, seed):
    L = bars * BAR; t = t_of(L); u = t / L; return sweep_noise(L, seed, 300 + 9000 * u ** 2) * u ** 2 * np.clip((L - t) / 0.02, 0, 1)
def join(drums, rest, on, deep):
    """The two desks together; the rest pumps."""
    a, b = drums.out(), rest.out(); return a + 1.5 * b * pump(len(b), on, deep)

def dive():
    bars = 48; on = ((0, 24), (32, 48)); d = Mix(bars * BAR, loop=True, tail=4, hall=1.0, seed=71); m = Mix(bars * BAR, loop=True, tail=9, hall=3.0, dark=8000, seed=72); g = rng(70)
    kk = kick(7000); cl = clap(7001); oh = [metal(7010 + i, 0.2, 7000, 14000, 0.055) for i in range(4)]; ch = [metal(7020 + i, 0.07, 8500, 15000, 0.014) for i in range(8)]
    prog = (("Dm", 38, (62, 65, 69, 72)), ("Dm", 38, (62, 65, 69, 72)), ("Bb", 34, (62, 65, 69, 70)), ("C", 36, (60, 64, 67, 74)))
    for i in range(bars):
        at = i * BAR; _, r, ch_ = prog[(i // 2) % 4]; drums = i < 24 or i >= 32
        if drums:
            for b in range(4):
                if not (i % 8 == 7 and b == 3): d.add(kk, at + b * BEAT, 0.78, 0, 0)
                if i >= 4: d.add(oh[b], at + (b + .5) * BEAT, 0.30, 0.15, 0.1)
            if i >= 8: d.add(cl, at + BEAT, 0.34, -0.05, 0.35); d.add(cl, at + 3 * BEAT, 0.34, 0.05, 0.35)
        if i >= 8 and drums or 28 <= i < 32:
            for s in range(16): d.add(ch[s % 8], at + s * STEP + (0.006 if s % 2 else 0), (0.17, 0.08, 0.12, 0.09)[s % 4], 0.4, 0.05)
        # The bass, between the drums.
        if drums: [m.add(chop(r + (12 if s % 8 == 7 else 0), .1, 7100 + i * 16 + s, .55), at + s * STEP, 0.62, 0, 0.03) for s in range(16) if s % 4]
        if drums and i >= 0: t = t_of(BAR); m.add(np.sin(TAU * hz(r) * t) * np.clip((BAR - t) / 0.01, 0, 1) * np.clip(t / 0.01, 0, 1), at, 0.09, 0, 0)
        # Stars: the chord run up and down, its top opening slowly.
        if i >= 4:
            open_ = 0.5 - 0.5 * np.cos(TAU * (i - 4) / 44 * 2); run = (0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 3, 1, 2, 3, 0, 2)
            for s in range(16):
                t = t_of(0.3); n = ch_[run[s]] + (12 if s % 3 == 2 else 0); x = saw(np.full(len(t), hz(n)), 500 + 5200 * open_ * np.exp(-t / 0.08), s * 0.13) * np.exp(-t / 0.085) * np.clip(t / 0.003, 0, 1)
                for e, p, k in ((0, 0.25, 1), (3, -0.7, 0.42), (6, 0.7, 0.2)): m.add(x, at + (s + e) * STEP, 0.17 * k, p, 0.35)
        if i % 2 == 0 and i >= 12: [m.add(pad(n - 12 * (n > 70), 2 * BAR, 7300 + i * 5 + k, 1300 if drums else 1900, .5, 1.2), at, 0.11 if drums else 0.17, 0, 0.5) for k, n in enumerate(ch_[:3])]
        if 16 <= i < 24 or 40 <= i < 48: [m.add(stab([n for n in ch_[:3]], 7500 + i * 4 + k, 3200), at + st * STEP, 0.3, 0, 0.5) for k, st in enumerate((3, 6, 11, 14))]
    # The game's own tune (D F E A), over the quiet middle and the end.
    for start in (24, 40):
        for st, n, long in ((0, 74, 6), (6, 77, 2), (8, 76, 12), (22, 69, 8), (32, 74, 6), (38, 77, 2), (40, 79, 12), (54, 77, 8), (64, 74, 6), (70, 77, 2), (72, 81, 12), (86, 79, 4), (90, 77, 4), (96, 76, 12), (108, 79, 8), (118, 72, 8)):
            m.add(brass(n, long * STEP * .95, 7700 + st, .8, 5), start * BAR + st * STEP, 0.16, -0.1, 0.8); m.add(glass(n + 12, 3, .5, 7800 + st), start * BAR + st * STEP, 0.13, 0.2, 0.9)
    for bar, long in ((4, 4), (28, 4), (12, 4), (44, 4)): m.add(rise(long, 7900 + bar), bar * BAR, 0.10, 0, 0.3)
    for k, bar in enumerate((0, 8, 16, 32, 40)): d.add(cymbal(7950 + k, 2.8), bar * BAR, 0.14, 0.2, 0.4)
    [d.add(clap(7960 + k), 31 * BAR + k * STEP, 0.05 + 0.014 * k, 0, 0.3) for k in range(16)]; m.add(boom(7980, 3, 42, 1200, .8), 32 * BAR, 0.4, 0, 0.3)
    return join(d, m, on, 0.62)

def dark():
    bars = 48; on = ((0, 28), (32, 48)); d = Mix(bars * BAR, loop=True, tail=5, hall=1.6, dark=4000, seed=81); m = Mix(bars * BAR, loop=True, tail=10, hall=4.4, dark=3800, seed=82); g = rng(80)
    kk = kick(8000, 2.0, .46); cl = clap(8001); hat = [metal(8010 + i, 0.09, 6500, 12500, 0.02) for i in range(6)]; ride = metal(8020, 0.25, 5200, 11000, 0.07)
    # The rumble: the drum again, far down a hall, kept below everything.
    t = t_of(BEAT); rumble = low(noise(BEAT, 8030), 110, 3); rumble = np.tanh(unit(rumble) * 0.9 + 0.9 * np.sin(TAU * hz(26) * 1.0 * t)) * np.clip((t - 0.06) / 0.1, 0, 1) * np.clip((BEAT - t) / 0.02, 0, 1)
    line = ((0, 38, 1, 1, 0), (2, 38, 1, 0, 0), (3, 50, 1, 1, 0), (5, 38, 1, 0, 0), (6, 41, 2, 0, 1), (8, 38, 1, 1, 0), (10, 39, 1, 0, 0), (11, 38, 1, 0, 1), (13, 53, 1, 1, 0), (14, 50, 2, 0, 1),
            (16, 38, 1, 1, 0), (18, 38, 1, 0, 0), (19, 50, 1, 0, 0), (21, 45, 1, 1, 0), (22, 44, 1, 0, 1), (23, 41, 1, 0, 1), (24, 38, 1, 1, 0), (26, 38, 1, 0, 0), (27, 48, 1, 1, 0), (29, 51, 1, 0, 1), (30, 50, 2, 1, 1))
    L = 40 * BAR; swell = lambda t: 170 + 1100 * (0.5 - 0.5 * np.cos(TAU * t / (16 * BAR))) ** 1.6 + 700 * np.clip(t / L - .55, 0, .45); x = acid([(s + 32 * k, n, l, a, sl) for k in range(20) for s, n, l, a, sl in line], (swell, L), 6.5, 2.4)
    gate = np.interp(np.arange(len(x)) / SR / BAR, (0, 2, 19.9, 20.1, 24, 39.6, 40), (0, 1, 1, 0.55, 1, 1, 0.0)); m.add(x * gate, 8 * BAR, 0.36, 0.0, 0.22)
    for i in range(bars):
        at = i * BAR; drums = i < 28 or i >= 32
        for b in range(4):
            if drums and not (i % 16 == 15 and b >= 2): d.add(kk, at + b * BEAT, 0.78, 0, 0.02); m.add(rumble, at + b * BEAT, 0.13, 0, 0)
            if drums and i >= 16: d.add(ride, at + (b + .5) * BEAT, 0.22, 0.25, 0.2)
        if drums and i >= 4:
            for s in range(16):
                if s % 4 != 0: d.add(hat[s % 6], at + s * STEP + g.uniform(0, .003), 0.17 if s % 4 == 2 else 0.08, -0.3 if s % 2 else 0.3, 0.1)
        if drums and i >= 8: d.add(cl, at + BEAT, 0.27, 0, 0.7); d.add(cl, at + 3 * BEAT, 0.27, 0, 0.7)
        # Great metal, struck somewhere in the ship.
        if i % 4 == 2: 
            q = t_of(3.5); f0 = (146.8, 174.6, 138.6)[(i // 4) % 3]; clang = sum(np.sin(TAU * f0 * k * q + k) * np.exp(-q / dd) * a for k, dd, a in ((1, 1.1, .5), (2.76, .7, .4), (5.4, .4, .3), (8.9, .2, .2))) * np.clip(q / .002, 0, 1); m.add(clang, at + 2.75 * BEAT, 0.10, g.uniform(-.7, .7), 1.4)
        if i >= 16 and drums:
            for st, k in ((6, 1), (9, .7), (12, .45), (15, .28)): m.add(stab((62, 65, 69) if i % 4 < 3 else (63, 67, 70), 8200 + i * 4 + st, 1500), at + st * STEP, 0.24 * k, (0.5 if st % 2 else -0.5), 0.8)
        if i % 4 == 0 and (i >= 24 or i < 4): [m.add(choir(n, 4 * BAR - .3, 8400 + i * 3 + k, 2, 2), at, 0.20 if 28 <= i < 32 else 0.10, 0, 0.9) for k, n in enumerate((50, 57, 62) if i % 8 else (50, 58, 63))]
    for bar, long in ((4, 4), (12, 4), (28, 4)): m.add(rise(long, 8500 + bar), bar * BAR, 0.09, 0, 0.4)
    [d.add(low(drum(8600 + k, 70, .5, .7), 2200), 31 * BAR + (8 + k) * STEP, 0.12 + 0.05 * k, 0, 0.3) for k in range(8)]
    m.add(boom(8700, 4, 36, 700, 1.1), 32 * BAR, 0.6, 0, 0.5); [d.add(cymbal(8710 + k, 3), b * BAR, 0.10, -.2, .6) for k, b in enumerate((8, 32))]
    return join(d, m, on, 0.7)
