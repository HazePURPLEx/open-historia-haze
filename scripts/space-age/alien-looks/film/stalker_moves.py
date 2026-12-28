"""How the stalker of the Thrum moves: a low, slow stalk that hangs before every step, a listening stop, and one sudden rush. STALK, LISTEN, RUSH: (body, time) -> pose, place, facing."""
from moving import *
TALL = 2.35
def stepping(stride, stand, high, heel):
    """One foot: on the ground for `stand` of a round, then through the air."""
    def foot(p):
        p %= 1.0
        if p < stand: k = p / stand; return -stride / 2 + stride * k, 0.0, float(np.interp(k, [0, 0.15, 0.6, 1], [-10, 0, 2, heel]))
        k = (p - stand) / (1 - stand); e = k * k * (3 - 2 * k); return stride / 2 - stride * e, high * math.sin(math.pi * k) ** 1.1, float(np.interp(k, [0, 0.3, 0.75, 1], [heel, heel * 1.25, -4, -10]))
    return foot
def feet(b, p, foot, wide=0.0, mid=-0.05):
    """Both feet at a phase, from wherever the sculpt has them (it stands in mid-stride)."""
    out = {}
    for q, s, k, flat in (("L", 1, p, -8), ("R", -1, p + 0.5, 4)): y, up, h = foot(k); out[q] = (s * wide, mid + y - b.toe[q].y, up, h + flat)
    return out
low = {"sink": 0.12, "shift": (0.0, -0.10), "hips": (4, 0, 0), "look": 0.5}
def stalk(b, t, beat=2.6, stride=0.62, stand=0.66):
    c = t / beat; p = c - 0.055 * math.sin(4 * math.pi * c); w = 2 * math.pi * p; s, k = math.sin(w), math.cos(w); q = {**low, **feet(b, p, stepping(stride, stand, 0.16, 26), -0.10)}
    q.update({"sink": 0.12 + 0.03 * math.cos(2 * w), "shift": (0.045 * s, -0.10), "hips": (4, 5 * s, -9 * k), "spine": (3, -4 * s, 6 * k), "chest": (2 + 2 * math.sin(2 * w), -3 * s, 9 * k), "neck": (-4 + 3 * math.sin(2 * w), 0, -9 * k + 10 * math.sin(w * 0.5)), "head": (-6, 10 * math.sin(w * 0.5 + 0.8), 14 * math.sin(w * 0.5)),
              "armL": (22 * k - 14, 10, 0), "armR": (-22 * k - 14, -10, 0), "foreL": (-27 + 12 * k, 0, 0), "foreR": (-27 - 12 * k, 0, 0), "handL": (8 - 12 * k, 0, 0), "handR": (8 + 12 * k, 0, 0)}); return q, (0, -p * stride / stand * b.scale), 0
def rush(b, t, beat=0.58, stride=1.05, stand=0.42):
    p = t / beat; w = 2 * math.pi * p; s, k = math.sin(w), math.cos(w); q = feet(b, p, stepping(stride, stand, 0.30, 44), -0.08, -0.08)
    q.update({"sink": 0.12 + 0.05 * math.cos(2 * w - 0.6), "shift": (0.02 * s, -0.14), "hips": (14, 5 * s, -13 * k), "spine": (4 + 5 * math.sin(2 * w), -4 * s, 8 * k), "chest": (0 + 5 * math.sin(2 * w), -3 * s, 12 * k), "neck": (-10, 0, -8 * k), "head": (-14, 5 * s, 0), "look": 0.6,
              "armL": (36 * k - 34, -16, 0), "armR": (-36 * k - 34, 16, 0), "foreL": (-28 + 18 * k, 0, 0), "foreR": (-28 - 18 * k, 0, 0), "handL": (-10 + 24 * k, 0, 0), "handR": (-10 - 24 * k, 0, 0)}); return q, (0, -p * stride / stand * b.scale), 0
def listen(b, t):
    """It stands where a step has ended, and the head comes round to whoever is there."""
    p, _, _ = stalk(b, 0.0); turn_ = between([(0, {"neck": (-6, 0, 16), "head": (-4, 6, 26)}), (0.35, {"neck": (-6, 0, 16), "head": (-4, 8, 28)}), (0.6, {"neck": (-10, 0, -2), "head": (-12, -20, -4)}), (1.0, {"neck": (-10, 0, -2), "head": (-12, -22, -4)})])(t); p.update(turn_); p["sink"] += 0.05 * max(0, min(1, (t - 0.6) / 0.35)); return p, (0, 0), 0
