"""How the two Hurn move: a heavy walk each, his blow with the axe, her strike with hand and tail. MOVES: name -> (body, time -> pose, place, facing; how long it lasts)."""
from moving import *
TALL = {"man": 2.55, "woman": 2.45}
def walk(stride, beat, roll, bend, arms, hunch, tail=False):
    """stride: how far one foot goes in the sculpt's measure; beat: seconds for two steps."""
    stand = 0.62
    def foot(p):
        p %= 1.0
        if p < stand: k = p / stand; return (-stride / 2 + stride * k, 0.0, np.interp(k, [0, 0.12, 0.62, 1], [-14, 0, 0, 34]))
        k = (p - stand) / (1 - stand); e = k * k * (3 - 2 * k); return (stride / 2 - stride * e, 0.13 * math.sin(math.pi * k) ** 1.2 * stride / 0.62, np.interp(k, [0, 0.35, 0.8, 1], [34, 46, -10, -14]))
    def pose(b, t):
        p = t / beat; a, c = foot(p), foot(p + 0.5); s, S2 = math.sin(2 * math.pi * p), math.cos(2 * math.pi * p); q = {"L": (-0.015, a[0], a[1], a[2]), "R": (0.015, c[0], c[1], c[2]), "sink": bend + 0.018 * math.cos(4 * math.pi * p), "shift": (0.03 * s, 0.0), "hips": (hunch * 0.4, roll * s, -7 * S2), "spine": (hunch * 0.3, -roll * 0.7 * s, 6 * S2), "chest": (hunch * 0.3, -roll * 0.6 * s, 8 * S2), "neck": (-hunch * 0.3, 0, -3 * S2), "look": 0.85, "head": (hunch * 0.25, 0, 0),
            "armL": (arms * S2 - 4, 0, 0), "armR": (-arms * S2 - 4, 0, 0), "foreL": (-14 + arms * 0.5 * S2, 0, 0), "foreR": (-14 - arms * 0.5 * S2, 0, 0)}
        if tail: q["tail"] = trailing(len(b.tails), t / beat)
        return q, (0, -t / beat * stride / stand * b.scale), 0
    return pose
MOVES = {"man-walk": (walk(0.50, 1.3, 4, 0.05, 14, 10), 1.3), "woman-walk": (walk(0.60, 1.25, 3, 0.045, 17, 6, True), 1.25)}
def blow(keys, tail=None):
    f = between(keys)
    def pose(b, t):
        p = f(t)
        if tail: p["tail"] = tail(b, t)
        return p, (0, 0), 0
    return pose
# His axe is in his left hand: up over the shoulder, a long step, and down through whatever stands there.
guard = {"L": (0.05, -0.08, 0, 0), "R": (-0.05, 0.16, 0, 0), "sink": 0.07, "shift": (0, 0.03), "hips": (6, 0, -12), "spine": (6, 0, -4), "chest": (6, 0, -6), "neck": (-4, 0, 6), "head": (4, 0, 0), "look": 0.9, "armL": (-22, -8, 0), "foreL": (-38, 0, 0), "handL": (0, 0, 0), "armR": (-20, 10, 0), "foreR": (-55, 0, 0)}
raised = {**guard, "L": (0.05, 0.02, 0.05, 10), "sink": 0.05, "shift": (-0.02, 0.09), "hips": (-6, 0, 22), "spine": (-6, 0, 10), "chest": (-8, 0, 14), "neck": (4, 0, -14), "armL": (-150, -22, 0), "foreL": (-62, 0, 0), "handL": (-10, 0, 0), "armR": (-62, 12, 0), "foreR": (-25, 0, 0)}
struck = {**guard, "L": (0.05, -0.30, 0, 0), "R": (-0.05, 0.18, 0, 38), "sink": 0.16, "shift": (0.02, -0.10), "hips": (22, 0, -16), "spine": (14, 0, -8), "chest": (12, 0, -10), "neck": (-14, 0, 10), "armL": (-84, 0, 14), "foreL": (-10, 0, 0), "handL": (-6, 0, 0), "armR": (38, 16, 0), "foreR": (-30, 0, 0)}
low = {**struck, "sink": 0.18, "hips": (26, 0, -22), "armL": (-72, 0, 14), "foreL": (-8, 0, 0), "handL": (2, 0, 0)}
MOVES["man-blow"] = (blow([(0, guard), (0.25, guard), (0.95, raised), (1.15, {**raised, "shift": (-0.02, 0.10)}), (1.42, struck), (1.55, low), (1.95, low), (2.7, guard), (3.0, guard)]), 2.8)
# Hers: low and sideways, one hand across, and the tail over her shoulder after it.
ready = {"L": (0.05, -0.02, 0, 0), "R": (-0.05, 0.12, 0, 0), "sink": 0.11, "shift": (0, 0.03), "hips": (14, 0, 10), "spine": (8, 0, 4), "chest": (6, 0, 4), "neck": (-10, 0, -8), "head": (8, 0, 0), "look": 0.9, "armL": (-34, -14, 0), "foreL": (-62, 0, 0), "handL": (-10, 0, 0), "armR": (-14, 18, 0), "foreR": (-70, 0, 0), "handR": (-15, 0, 0)}
drawn = {**ready, "sink": 0.17, "shift": (-0.03, 0.09), "hips": (12, 0, -30), "spine": (6, 0, -14), "chest": (2, 0, -16), "neck": (-6, 0, 26), "armR": (18, 62, 0), "foreR": (-70, 0, 0), "handR": (20, 0, 0), "armL": (-60, -10, 0), "foreL": (-40, 0, 0)}
raked = {**ready, "R": (-0.05, -0.32, 0, 0), "L": (0.05, 0.10, 0, 36), "sink": 0.17, "shift": (0, -0.11), "hips": (24, 0, 30), "spine": (10, 0, 16), "chest": (8, 0, 18), "neck": (-14, 0, -30), "armR": (-84, 0, -30), "foreR": (-18, 0, 0), "handR": (-24, 0, 0), "armL": (34, -22, 0), "foreL": (-46, 0, 0)}
stab = {**raked, "sink": 0.22, "hips": (34, 0, 12), "spine": (14, 0, 4), "chest": (8, 0, 4), "neck": (-24, 0, -10), "armR": (-30, 34, 0), "foreR": (-60, 0, 0), "armL": (-20, -34, 0), "foreL": (-60, 0, 0)}
def scorpion(b, t):
    n = len(b.tails); over = PchipInterpolator([0, 0.9, 1.35, 1.62, 1.85, 2.3, 3.1, 3.3], [0, 0.1, 0.62, 1.0, 0.98, 0.5, 0, 0])(min(t, 3.3)); rest = trailing(n, t / 1.6, 6, 0.4); out = []
    for i in range(n): k = i / (n - 1); a = rad(np.interp(k, [0, 0.25, 0.5, 0.75, 1], [38, 92, 140, 186, 214])); v = Vector((0.10 * math.sin(math.pi * k), math.cos(a), math.sin(a))); out.append(tuple(Vector(rest[i]).normalized().slerp(v.normalized(), over * min(1, 0.55 + 0.45 * over + 0.2 * (1 - k)))))
    return out
MOVES["woman-blow"] = (blow([(0, ready), (0.2, ready), (0.65, drawn), (0.75, drawn), (0.98, raked), (1.2, raked), (1.6, stab), (1.85, stab), (2.8, ready), (3.3, ready)], scorpion), 2.9)
# Standing, for a picture.
stand_him = {"L": (0.03, -0.05, 0, 0), "R": (-0.03, 0.05, 0, 0), "sink": 0.02, "hips": (0, 0, 6), "chest": (-2, 0, 4), "neck": (2, 0, -4), "head": (2, 0, 0), "armL": (-10, -10, 0), "foreL": (-22, 0, 0), "armR": (4, 10, 0), "foreR": (-20, 0, 0), "look": 1.0}
stand_her = {"L": (0.03, 0.05, 0, 0), "R": (-0.02, -0.06, 0, 0), "sink": 0.025, "shift": (-0.02, 0), "hips": (0, 4, -8), "spine": (0, -4, 0), "chest": (-3, -2, -4), "neck": (2, 0, 6), "head": (3, 0, 0), "armL": (6, -14, 0), "foreL": (-30, 0, 0), "armR": (-6, 12, 0), "foreR": (-26, 0, 0), "look": 1.0}
MOVES["man-stand"] = (blow([(0, stand_him), (1, stand_him)]), 1.0); MOVES["woman-stand"] = (blow([(0, stand_her), (1, stand_her)], lambda b, t: [(0.45 * math.sin(2.2 * i / 9), math.cos(1.2 * i / 9), -0.9 + 1.5 * i / 9) for i in range(len(b.tails))]), 1.0)
# Thaleira of the green Liss: an upright, unhurried walk; her hair and cape come after her.
TALL["queen"] = 1.95
def flow(t, beat, hair=4.0, cape=5.0, lift=0.0):
    out = {}; w = 2 * math.pi * t / beat
    for c, n, much, late in (("hair", 4, hair, 0.0), ("hairR", 3, hair * 1.1, 0.5), ("hairL", 3, hair * 1.1, -0.5), ("cape", 3, cape, 0.3), ("capeR", 3, cape * 1.15, 0.9), ("capeL", 3, cape * 1.15, -0.3)):
        for i in range(n): k = (0.35 + 0.65 * i / (n - 1)) * much; out[f"{c}{i + 1}"] = (k * 0.8 * math.sin(2 * w - 0.9 * i - late) + (lift if c[:4] == "cape" and i == 0 else 0), k * 0.7 * math.sin(w - 0.8 * i - late), k * 0.5 * math.sin(w - 0.9 * i - late))
    return out
stride_ = walk(0.40, 1.15, 3.2, 0.012, 13, 1)
def queen_walk(b, t):
    p, at, face = stride_(b, t); base = b.head["footL"], b.head["footR"]; mid = (b.toe["L"].y + b.toe["R"].y) / 2
    for q, x in (("L", -0.085), ("R", 0.055)): a = p[q]; p[q] = (x, a[1] + mid - b.toe[q].y, a[2] * 0.75, a[3] * 0.8)   # (the sculpt stands with one foot before the other)
    p.update(flow(t, 1.15)); p["armR"] = (p["armR"][0] - 2, 3, 0); p["armL"] = (p["armL"][0], -2, 0); p["foreL"] = (p["foreL"][0] + 6, 0, 0); p["foreR"] = (p["foreR"][0] + 6, 0, 0); p["look"] = 1.0; return p, at, face
def queen_stand(b, t):
    w = 2 * math.pi * t / 4.0; p = {"L": (0, 0, 0, 0), "R": (0, 0, 0, 0), "sink": 0.006 + 0.003 * math.sin(w), "hips": (0, 1.0 * math.sin(w / 2), 0), "chest": (-1.2 * math.sin(w), 0, 0), "head": (0, 0, 14 * math.sin(w / 2)), "look": 1.0, "armL": (-1.5 * math.sin(w), 0, 0), "armR": (1.5 * math.sin(w), 0, 0)}; p.update(flow(t, 2.0, 2.4, 3.2)); return p, (0, 0), 0
MOVES["queen-walk"] = (queen_walk, 1.15); MOVES["queen-stand"] = (queen_stand, 4.0)
