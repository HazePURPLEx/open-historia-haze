"""The weapons fitted beside a ship's own gun (src/runtime/space/age/gear.js): each thing by itself, to be played when it happens."""
from effects import *

def shut(x, s=0.1): return x * np.clip((len(x) - np.arange(len(x))) / n_of(s), 0, 1)
def rings(s, parts): t = t_of(s); return sum(np.sin(TAU * f * t + k) * np.exp(-t / d) * a for k, (f, d, a) in enumerate(parts))
def crackle(s, seed, many, lo=1500, hi=9000):
    """Sparks: many short ticks, thicker at the start."""
    x = np.zeros(n_of(s)); g = rng(seed)
    for k in range(many):
        L = g.uniform(0.004, 0.03); q = t_of(L); one = band(noise(L + 0.01, seed + k), lo, hi)[: len(q)] * np.exp(-q / (L / 4)); at = n_of(g.random() ** 1.7 * (s - 0.05)); x[at:at + len(one)] += one * g.uniform(0.3, 1)
    return x

# The rail gun fills: it climbs for as long as it charges (1.3 seconds) and stays there, trembling.
def charge():
    s = 1.3; t = t_of(s); u = t / s; m = Mix(s, tail=0.5, hall=1.2); up = np.clip(t / 0.05, 0, 1)
    for i, k in enumerate((1, 1.502, 2.997)): m.add(tones(92 * k * 2 ** (2.1 * u ** 1.4), ((1, 0.6), (2, 0.25), (3, 0.12)), 0.03, 700 + i) * u ** 0.8 * up * (0.75 + 0.25 * np.sin(TAU * np.cumsum(8 + 34 * u) / SR)), 0, (0.5, 0.35, 0.16)[i], (0, -0.4, 0.4)[i], 0.25)
    m.add(sweep_noise(s, 703, 200 + 5200 * u ** 2) * u ** 1.6, 0, 0.3, 0, 0.2); return m.out()
def rail():
    s = 2.4; t = t_of(s); m = Mix(s, tail=2.4, hall=3.2)
    crack = band(noise(0.12, 710), 900, 12000) * np.exp(-t_of(0.12) / 0.012) * 1.6; body = np.sin(TAU * np.cumsum(34 + 420 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.3) * 1.4
    tear = sweep_noise(s, 711, 300 + 9000 * np.exp(-t / 0.16)) * np.exp(-t / 0.28); hum = rings(s, ((196, 0.9, 0.16), (294.6, 0.7, 0.12), (587, 0.5, 0.07), (1177, 0.3, 0.05)))
    m.add(np.tanh((body + tear * 0.7) * 1.6), 0, 1, 0, 0.35); m.add(crack, 0, 0.8, 0, 0.5); m.add(shut(hum, 0.4), 0.02, 0.9, 0.2, 0.6); return m.out()
def scatter():
    s = 0.7; t = t_of(s); m = Mix(s, tail=0.9, hall=1.2)
    x = np.sin(TAU * np.cumsum(46 + 240 * np.exp(-t / 0.018)) / SR) * np.exp(-t / 0.11) * 1.3 + sweep_noise(s, 720, 220 + 6500 * np.exp(-t / 0.035)) * np.exp(-t / 0.075) * 1.1; m.add(shut(np.tanh(x * 2)), 0, 1, 0, 0.22)
    for k in range(9): m.add(bolt(722 + k), 0.004 + k * 0.006, 0.14, (-0.6 + 0.15 * k), 0.15)
    for k, at in enumerate((0.3, 0.42)): m.add(metal(735 + k, 0.16, 700, 4200, 0.03), at, 0.3, 0.25, 0.2)
    return m.out()
def mine():
    m = Mix(0.9, tail=0.9, hall=1.4); m.add(thud(), 0, 0.55, 0, 0.3); m.add(metal(740, 0.3, 500, 3000, 0.06), 0.02, 0.6, 0, 0.35)
    for k, f in enumerate((880, 1174.7)): q = t_of(0.09); m.add(np.sin(TAU * f * q) * np.sin(np.pi * q / 0.09), 0.42 + k * 0.13, 0.3, 0, 0.3)
    return m.out()
def mark():
    q = t_of(0.07); m = Mix(0.16, tail=0.3, hall=0.6); m.add((np.sin(TAU * 1568 * q) + 0.35 * np.sin(TAU * 3136 * q)) * np.exp(-q / 0.02) * np.clip(q / 0.002, 0, 1), 0, 0.7, 0, 0.12); return m.out()
def spark():
    s = 1.1; t = t_of(s); m = Mix(s, tail=1.2, hall=1.8); f = 118 + 900 * np.exp(-t / 0.07)
    m.add(np.tanh(saw(f, 5200.0) * 1.6 + saw(f * 1.013, 4200.0, 0.3)) * np.exp(-t / 0.24) * (0.6 + 0.4 * np.sin(TAU * 61 * t)), 0, 0.6, 0, 0.3); m.add(crackle(s, 750, 60), 0, 0.5, -0.3, 0.3); m.add(np.sin(TAU * np.cumsum(44 + 120 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.16), 0, 0.9, 0, 0.1); return m.out()
def leap():
    s = 1.8; t = t_of(s); m = Mix(s, tail=2.2, hall=3.0); m.add(band(noise(s, 760), 700, 11000) * np.exp(-t / 0.03), 0, 1.1, 0, 0.5)
    for k, at in enumerate((0.0, 0.07, 0.17, 0.3)): m.add(crackle(1.1, 762 + 80 * k, 90, 900, 10000), at, 0.8 - 0.14 * k, (-0.5, 0.5, -0.2, 0.3)[k], 0.35)
    buzz = np.tanh(saw(np.full(len(t), 100.0), 3600.0) * 2) * (0.5 + 0.5 * np.sign(np.sin(TAU * 17 * t + 3 * np.sin(TAU * 5 * t)))) * np.exp(-t / 0.4); m.add(buzz, 0, 0.3, 0, 0.3)
    # (And everything it struck runs down.)
    q = t_of(1.3); m.add(tones(300 * 2 ** (-3.2 * (q / 1.3)), ((1, 0.5), (2, 0.3), (3, 0.15))) * np.clip(q / 0.05, 0, 1) * (1 - q / 1.3), 0.25, 0.3, 0.1, 0.4); return m.out()
def torpedo():
    s = 2.6; t = t_of(s); m = Mix(s, tail=1.6, hall=2.2); m.add(thud(), 0, 0.9, 0, 0.3); m.add(metal(780, 0.3, 300, 2200, 0.08), 0.02, 0.5, 0, 0.4); u = np.clip((t - 0.28) / 0.12, 0, 1)
    burn_ = sweep_noise(s, 781, 260 + 2600 * np.exp(-np.clip(t - 0.3, 0, 9) / 0.7)) * u * np.exp(-np.clip(t - 0.3, 0, 9) / 0.75); m.add(burn_, 0, 0.95, 0, 0.3); m.add(tones(np.full(len(t), 41.0), ((1, 1), (2, 0.6))) * u * np.exp(-np.clip(t - 0.3, 0, 9) / 0.6), 0, 0.7, 0, 0.1); return m.out()
def wreck():
    m = Mix(5.0, tail=4.0, hall=5.0, dark=3600); q = t_of(0.1); m.add(band(noise(0.1, 790), 500, 9000) * np.exp(-q / 0.02), 0, 1.0, 0, 0.6)
    m.add(boom(791, 5, 27, 5200, 1.5), 0, 1.3, 0, 0.45); m.add(boom(792, 3.4, 39, 2600, 0.9), 0.11, 0.8, -0.4, 0.5); m.add(boom(793, 3, 52, 1900, 0.7), 0.3, 0.6, 0.45, 0.5)
    g = rng(794)
    for k in range(12): m.add(metal(795 + k, 0.4, 300, 3200, 0.1), 0.5 + g.random() * 2.2, 0.16, g.uniform(-0.8, 0.8), 0.6)
    return m.out()
# The well: it opens, turns for as long as it holds (3.2 seconds), faster and faster, and is sucked shut at the end of it.
def well():
    s = 3.2; t = t_of(s); u = t / s; m = Mix(s, tail=0.6, hall=3.0, dark=2800); up = np.clip(t / 0.12, 0, 1); stop = np.clip((s - 0.04 - t) / 0.05, 0, 1); beat = 0.55 + 0.45 * np.sin(TAU * np.cumsum(3 + 11 * u ** 2) / SR) ** 2
    m.add(boom(800, 2.4, 33, 1800, 0.9), 0, 0.9, 0, 0.5)
    for i, k in enumerate((1, 1.006, 1.5, 2.02)): m.add(tones(43 * k * 2 ** (-0.5 * u + 1.3 * u ** 5), ((1, 1), (2, 0.4), (3, 0.2)), 0.05, 801 + i) * up * stop * beat, 0, (0.5, 0.5, 0.3, 0.16)[i], (-0.6, 0.6, 0.2, -0.2)[i], 0.3)
    for i in (0, 1): m.add(sweep_noise(s, 806 + i, 160 + 700 * u + 3200 * u ** 6) * up * stop * (0.4 + 0.6 * beat) * (0.5 + 0.7 * u), 0, 0.5, 0.8 - 1.6 * i, 0.3)
    return m.out()
def closes():
    m = Mix(3.4, tail=3.4, hall=4.4, dark=5200); q = t_of(0.9); m.add(boom(810, 4, 30, 6000, 1.1), 0, 1.2, 0, 0.5); m.add(tones(70 * 2 ** (3.4 * np.exp(-q / 0.09)), ((1, 1), (2, 0.4))) * np.exp(-q / 0.25), 0, 0.7, 0, 0.5); m.add(band(noise(0.2, 812), 1200, 11000) * np.exp(-t_of(0.2) / 0.04), 0, 0.7, 0, 0.7); return m.out()

# name: how it is made, how loud (LUFS), and that it does not go round
ARSENAL = {"arms-charge": (charge, -23, False), "arms-rail": (rail, -15, False), "arms-scatter": (scatter, -17, False), "arms-mine": (mine, -21, False), "arms-mark": (mark, -24, False), "arms-spark": (spark, -18, False), "arms-leap": (leap, -17, False), "arms-torpedo": (torpedo, -18, False), "arms-wreck": (wreck, -14, False), "arms-well": (well, -17, False), "arms-shut": (closes, -15, False)}
