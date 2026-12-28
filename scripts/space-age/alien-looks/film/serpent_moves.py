"""How the serpent in the suit moves: an unhurried walk, and a stop where the head goes on moving. STROLL, WAIT: (body, time) -> pose, place, facing."""
from moving import *
TALL = 1.98
def stepping(stride, stand, high, heel):
    def foot(p):
        p %= 1.0
        if p < stand: k = p / stand; return -stride / 2 + stride * k, 0.0, float(np.interp(k, [0, 0.14, 0.62, 1], [-16, 0, 0, heel]))
        k = (p - stand) / (1 - stand); e = k * k * (3 - 2 * k); return stride / 2 - stride * e, high * math.sin(math.pi * k) ** 1.2, float(np.interp(k, [0, 0.25, 0.75, 1], [heel, heel * 1.15, -8, -16]))
    return foot
def tongue(t):
    """Out and in again: two quick flicks now and then."""
    q = t % 2.3; k = math.sin(q * 26) * math.exp(-((q - 0.45) / 0.22) ** 2); return {"tongue1": (22 * k, 0, 0), "tongue2": (34 * k, 0, 0)}
HOLD = {"clavR": (0, 0, 0), "armR": (-8, 6, 0), "foreR": (6, 0, 0), "armL": (6, 12, -6), "foreL": (4, 0, 0)}   # (the arms a little nearer to the body than in the sculpt)
def stroll(b, t, beat=1.22, stride=0.72, stand=0.60):
    p = t / beat; w = 2 * math.pi * p; s, k = math.sin(w), math.cos(w); f = stepping(stride, stand, 0.10, 34); q = {}
    for z, sg, ph in (("L", 1, p), ("R", -1, p + 0.5)): y, up, h = f(ph); q[z] = (sg * 0.10 - 0.0 - b.toe[z].x, y - b.toe[z].y - 0.14, up, h)
    q.update({"sink": 0.004 + 0.026 * math.cos(2 * w), "shift": (0.03 * s, 0.0), "hips": (1, 2.5 * s, -8 * k), "spine": (0, -1.5 * s, 5 * k), "chest": (1, -1 * s, 8 * k), "neck": (3 * math.sin(2 * w - 0.6), 0, -4 * k - 14 + 5 * math.sin(w / 2)), "head": (2, 0, -26 + 5 * math.sin(w / 2 + 0.7)), "look": 1.0,
              "clavR": (0, 0, 0), "armR": (-8 - 9 * k, 6, 0), "foreR": (6 - 7 * k, 0, 0), "armL": (6 + 13 * k, 12, -6), "foreL": (4 + 8 * k, 0, 0), "handL": (4 * k, 0, 0), **tongue(t + 0.6)}); return q, (0, -p * stride / stand * b.scale), 0
def wait(b, t):
    s = math.sin(2 * math.pi * t / 3.4); look = between([(0, {"neck": (0, 0, -14), "head": (2, 0, -26)}), (0.7, {"neck": (4, 0, -26), "head": (6, 5, -36)}), (1.9, {"neck": (6, 0, -24), "head": (4, 9, -34)}), (2.6, {"neck": (0, 0, 2), "head": (0, -3, 2)}), (3.2, {"neck": (0, 0, 4), "head": (0, -4, 4)})])(t)
    q = {**HOLD, **look, "R": (-0.02, 0, 0, 0), "L": (0.02, 0, 0, 0), "sink": 0.0 + 0.003 * s, "shift": (0.012 * s, 0), "hips": (0, 0.8 * s, 0), "spine": (0.8 * s, 0, 0), "chest": (-1.2 * s, 0, 1.5 * s), "look": 1.0, **tongue(t)}; q["armR"] = (-8 + 1.5 * s, 6, 0); q["foreR"] = (6 + between([(0, {"a": 0}), (1.2, {"a": 0}), (1.8, {"a": 9}), (3.0, {"a": 9})])(t)["a"], 0, 0); return q, (0, 0), 0
