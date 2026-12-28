"""The two pieces of music, written for this game: one key (D minor) and one pace (66 beats a minute, and twice that), so that
one can go over into the other in the middle of a bar. Both have the same tune: D F E A."""
from kit import *

def exploring():
    beat = 60 / 66; bars = 20; m = Mix(bars * 4 * beat, loop=True, tail=11, hall=5.2, dark=6500, seed=5); two = 8 * beat; g = rng(50)
    chords = (((38, 45), (53, 60, 64, 69)), ((34, 41), (57, 62, 65, 69)), ((41, 48), (57, 64, 67, 72)), ((36, 43), (57, 62, 67, 72)), ((31, 43), (58, 65, 69, 74)), ((33, 45), (57, 62, 65, 69)), ((34, 46), (57, 62, 65, 72)), ((33, 45), (60, 65, 69, 72)), ((31, 43), (58, 62, 65, 70)), ((33, 45), (57, 62, 64, 69)))
    tune = (((2, 74, 1), (3, 77, 1), (4, 76, 2), (6, 69, 2)), ((1, 74, 1), (2, 77, 1), (3, 79, 2), (5, 77, 1), (6, 74, 2)), ((2, 72, 1), (3, 76, 1), (4, 79, 3)), ((1, 74, 3), (5, 67, 1), (6, 69, 2)), ((1, 70, 1), (2, 74, 1), (3, 81, 3), (6, 79, 1), (7, 77, 1)),
            ((1, 77, 1), (2, 76, 1), (3, 69, 4)), ((2, 74, 1), (3, 77, 1), (4, 84, 3)), ((1, 81, 2), (3, 79, 1), (4, 77, 1), (5, 72, 3)), ((2, 74, 1), (3, 77, 1), (4, 74, 3)), ((1, 74, 2), (3, 76, 2), (5, 73, 3)))
    cello = ((0, 50, 8), (8, 46, 8), (16, 53, 6), (22, 52, 2), (24, 48, 8), (32, 50, 4), (36, 55, 4), (40, 57, 4), (44, 53, 4), (48, 58, 6), (54, 57, 2), (56, 53, 8), (64, 55, 4), (68, 53, 4), (72, 52, 4), (76, 49, 4))
    for i, (deep, up) in enumerate(chords):
        at = i * two; full = 0.75 + 0.25 * np.sin(np.pi * i / 9)
        for k, n in enumerate(deep): m.add(pad(n, two, 500 + 9 * i + k, 420, 1.8, 2.6), at, 0.34, 0, 0.15)
        if i == 9: up1, up2 = up, (57, 61, 64, 69)
        for k, n in enumerate(up):
            if i == 9 and k == 1: m.add(pad(62, two / 2, 620, 1100, 1.6, 1.2), at, 0.15 * full, 0, 0.5); m.add(pad(61, two / 2, 621, 1100, 1.2, 2.4), at + two / 2, 0.15 * full, 0, 0.5); continue
            m.add(pad(n, two, 530 + 9 * i + k, 1000 + 500 * full, 2.2, 2.6), at, 0.15 * full, 0, 0.5)
        if 4 <= i < 9:
            for k, n in enumerate(up[1:]): m.add(choir(n, two - 0.4, 700 + 9 * i + k, 2.4, 2.4), at, 0.13, 0, 0.8)
        for b, n, d in tune[i]: m.add(glass(n, 5.5, 0.55 + 0.2 * g.random(), 800 + i), at + b * beat + g.uniform(0, 0.018), 0.30 * g.uniform(0.85, 1.05), 0.15 * (n - 74) / 10, 0.75)
        # Stars: small high notes of the chord, thrown from side to side.
        for b in range(16):
            if g.random() < 0.42: n = up[int(g.integers(len(up)))] + (24 if g.random() < 0.6 else 12); n = 85 if i == 9 and b >= 8 and n % 12 == 2 else n; m.add(glass(n, 2.5, 0.25, 900 + b), at + b * beat / 2 + g.uniform(0, 0.03), 0.045, g.uniform(-0.9, 0.9), 1.2)
    for b, n, d in cello: m.add(bow(n, d * beat - 0.1, 1000 + b, 1300, 4, 0.7, 0.9, 0.003), b * beat, 0.13, -0.2, 0.5)
    for b in range(0, 80, 8): m.add(low(drum(1100 + b, 44, 1.8, 0.6), 160), b * beat, 0.3, 0, 0.5)
    return m.out()

ROOT = dict(Dm=38, Bb=34, F=41, C=36, Gm=43, A=33)
TRIAD = dict(Dm=(62, 65, 69), Bb=(62, 65, 70), F=(60, 65, 69), C=(60, 64, 67), Gm=(62, 67, 70), A=(61, 64, 69))
def battle():
    beat = 60 / 132; bar = 4 * beat; bars = 32; m = Mix(bars * bar, loop=True, tail=6, hall=2.6, dark=7000, seed=6); g = rng(60)
    plan = ("Dm Dm Dm Dm " "Dm Dm Bb C Dm Dm Gm A " "Dm Bb F C Gm Dm Bb A " "Bb Bb C A " "Dm Bb F C Gm Bb A A").split()
    first = ((0, 62, 1.5), (1.5, 65, .5), (2, 64, 1), (3, 57, 1), (4, 62, 1.5), (5.5, 65, .5), (6, 70, 2), (8, 69, 1.5), (9.5, 67, .5), (10, 65, 1), (11, 60, 1), (12, 64, 1), (13, 67, 3))
    middle = first + ((16, 70, 1.5), (17.5, 69, .5), (18, 67, 1), (19, 62, 1), (20, 69, 1.5), (21.5, 67, .5), (22, 65, 2), (24, 65, 1), (25, 67, .5), (25.5, 69, .5), (26, 70, 1), (27, 74, 1), (28, 73, 2), (30, 76, 1), (31, 69, 1))
    last = first + ((16, 70, 1.5), (17.5, 69, .5), (18, 67, 1), (19, 74, 1), (20, 74, 1.5), (21.5, 72, .5), (22, 70, 1), (23, 65, 1), (24, 69, 2), (26, 73, 2), (28, 76, 3.7))
    run = (0, 0, 7, 0, 0, 12, 0, 0, 10, 0, 7, 0, 12, 0, 7, 0); hits = {0, 3, 6, 10, 12}
    for i, c in enumerate(plan):
        at = i * bar; r = ROOT[c]; soft = 20 <= i < 24; big = i >= 24 or 12 <= i < 20; base = r + 12 if r < 38 else r
        for s in range(16):
            step = run[s]; step = 9 if step == 10 and c in ("Bb", "F", "C") else step; acc = s in hits; h = (1.0 if acc else 0.5) * (0.55 if soft else 1)
            m.add(chop(base + step, .1, 2000 + i * 16 + s, h), at + s * beat / 4 + g.uniform(0, 0.005), 0.36 * (0.5 + 0.5 * h), 0.25, 0.15)
            if acc or big: m.add(chop(base + step - 12, .1, 3000 + i * 16 + s, h), at + s * beat / 4 + g.uniform(0, 0.006), 0.34 * (0.5 + 0.5 * h), -0.25, 0.1)
            if i >= 4 and not soft: m.add(metal(4000 + s, 0.12, 6500, 13000, 0.028), at + s * beat / 4, 0.12 if acc else 0.05, 0.35, 0.1)
        beats = ((0, 1), (2.5, .8)) if soft else ((0, 1), (0.75, .55), (1.5, .8), (2.5, .75), (3, .9), (3.5, .5)) if i >= 4 else ((0, 1), (1.5, .7), (3, .8))
        for b, h in beats: m.add(drum(4100 + int(b * 4), 56, 1.2, h), at + b * beat, 0.62 * h, -0.1, 0.25)
        if big: [m.add(drum(4200 + k, 104, 0.7, .8), at + b * beat, 0.32, 0.4 - 0.25 * k, 0.3) for k, b in enumerate((1, 1.25, 3, 3.75))]
        if i % 8 == 7 or i in (3, 23): [m.add(drum(4300 + k, 70 + 6 * k, 0.8, .5 + .06 * k), at + (2 + k / 4) * beat, 0.2 + 0.05 * k, 0.6 - 0.15 * k, 0.3) for k in range(8)]
        if 4 <= i < 12: [m.add(brass(n - 12, d * beat, 5000 + i * 9 + k + int(b), .8), at + b * beat, 0.17, 0, 0.3) for b, d in ((0, 1.3), (1.5, .8), (2.5, 1.3)) for k, n in enumerate(TRIAD[c])]
        if big: [m.add(brass(n - 12, bar - 0.12, 5500 + i * 9 + k, .55), at, 0.12, 0, 0.3) for k, n in enumerate(TRIAD[c])]
        if i >= 4: m.add(brass(r if r >= 36 else r + 12, bar - 0.15, 5900 + i, .7 if soft else .95), at, 0.24, 0, 0.2)
        if soft or i >= 24: [m.add(choir(n + (12 if i >= 24 and n < 65 else 0), bar - 0.05, 6000 + i * 9 + k, .25, .5), at, 0.24 if soft else 0.17, 0, 0.6) for k, n in enumerate(TRIAD[c])]
        if big: [m.add(bow(n + 12, beat / 2 * .8, 6500 + i * 40 + k * 8 + s, 4200, 3, .02, .08, 0), at + s * beat / 2, 0.07, 0.3, 0.3) for s in range(8) for k, n in enumerate(TRIAD[c][:2])]
    for start, tune, up in ((12, middle, False), (24, last, True)):
        for b, n, d in tune:
            at = (start * 4 + b) * beat; L = d * beat * 0.93
            m.add(brass(n, L, 7000 + int(b * 2), 1.0, 5), at, 0.36, -0.15, 0.4); m.add(brass(n - 12, L, 7100 + int(b * 2), .8, 4), at, 0.2, 0.1, 0.3); m.add(bow(n + 12, L, 7200 + int(b * 2), 5200, 6, .05, .15), at, 0.22 if up else 0.15, 0.1, 0.45)
            if up: m.add(brass(n + 12, L, 7300 + int(b * 2), .9, 3), at, 0.13, 0.2, 0.45)
    for k, i in enumerate((0, 4, 12, 20, 24, 28)): m.add(cymbal(8000 + k, 3.2), i * bar, 0.16, 0.3, 0.4)
    for i in (4, 12, 24, 32): m.add(cymbal(8100 + i, 1.8, 1.75) * np.clip((1.78 - t_of(1.8)) / 0.02, 0, 1), i * bar - 1.77, 0.14, -0.3, 0.4)
    m.add(boom(8200, 3.5, 40, 900, 1.0), 24 * bar, 0.6, 0, 0.3); return m.out()
