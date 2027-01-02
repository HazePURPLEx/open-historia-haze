"""Reads places off the owner's design: which place on the ship lies under a point of the picture, if one of its three measures is known."""
import math, numpy as np
CAM = dict(great=(56, 29, 88, 403, 287), trader=(50, 28, 97, 1161, 179), small=(53, 29, 94, 400, 745), police=(35, 29, 97.5, 1160, 680))
class See:
    def __init__(s, k): t, e, s.s, s.ox, s.oy = CAM[k]; t, e = math.radians(t), math.radians(e); s.R = np.array([math.cos(t), -math.sin(t), 0]); s.D = np.array([math.sin(t) * math.sin(e), math.cos(t) * math.sin(e), -math.cos(e)])
    def __call__(s, px, py, **k):
        (n, v), = k.items(); A = np.array([s.R, s.D, [n == "x", n == "y", n == "z"]], float); return np.round(np.linalg.solve(A, [(px - s.ox) / s.s, (py - s.oy) / s.s, v]), 3)
    def to(s, x, y, z): q = np.array([x, y, z]); return round(s.ox + s.s * float(s.R @ q)), round(s.oy + s.s * float(s.D @ q))
