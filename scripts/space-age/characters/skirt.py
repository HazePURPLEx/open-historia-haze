"""A long skirt that keeps outside the legs: twelve chains of two bones round the hips. Each hangs as it was made, unless a leg or a boot behind it pushes it out; it goes out at once and comes back slowly, as heavy cloth does."""
import numpy as np
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
MANY = 12; ROUND = np.arange(MANY) * 2 * np.pi / MANY; WAY = np.stack([np.sin(ROUND), -np.cos(ROUND), 0 * ROUND], 1)   # (0 in front, then to her left)
NAMES = [f"skirt{k}{q}" for k in range(MANY) for q in "ab"]
def joints(point, heights):
    """point(height, k) -> where the cloth is there. The three joints of every chain."""
    return {f"skirt{k}{q}": point(z, k) for k in range(MANY) for q, z in zip("abc", heights)}
def pulled(p, mid, heights, at, n):
    """How much each bone pulls points of the cloth: `n` bones, `at` their numbers; above the chains the hips."""
    X = np.zeros((len(p), n)); soft = lambda v, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1)); a = np.arctan2(p[:, 0], -(p[:, 1] - mid(p[:, 2]))) % (2 * np.pi) / (2 * np.pi) * MANY; lo = np.floor(a).astype(int); f = a - lo; much = soft(-p[:, 2], -heights[0] - 0.03, -heights[0] + 0.10); low = soft(-p[:, 2], -heights[1] - 0.13, -heights[1] + 0.13); i = np.arange(len(p))
    for k, w in ((lo % MANY, 1 - f), ((lo + 1) % MANY, f)):
        for q, v in (("a", 1 - low), ("b", low)): X[i, np.array([at[f"skirt{j}{q}"] for j in range(MANY)])[k]] += w * v * much
    X[:, at["hips"]] += 1 - much; return X
def swept(poses, J, legs, round_=True):
    """poses: (turns, places) of each frame; legs: {bone: points at rest that go with it}. Which way each bone points, frame by frame."""
    wrap = dict(mode="wrap" if round_ else "nearest"); A, M, E = (np.array([J[f"skirt{k}{q}"] for k in range(MANY)]) for q in "abc"); hip = np.array(J["hips"]); centre = np.array([0, A[:, 1].mean(), 0]); L1, L2 = np.linalg.norm(M - A, axis=1), np.linalg.norm(E - M, axis=1); out = lambda v: (v * WAY).sum(1); r1, r2 = (np.arctan2(out(b - a), a[:, 2] - b[:, 2]) for a, b in ((A, M), (M, E)))
    frames = []
    for R, H in poses:
        Rh, Hh = np.array(R["hips"]), np.array(H["hips"]); yaw = np.arctan2(Rh[1, 0], Rh[0, 0]); c, s = np.cos(yaw), np.sin(yaw); D = WAY @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); a = Hh + (A - hip) @ Rh.T; m = Hh + (centre + [0, 0, hip[2]] - hip) @ Rh.T; q = np.concatenate([np.array(H[n]) + (p - np.array(J[n])) @ np.array(R[n]).T for n, p in legs.items()]); frames.append((a, D, m, q))
    def need(tops, rest, rows):   # (the steepest any point below the joint asks for)
        angle = np.zeros((len(frames), MANY))
        for i, (a, D, m, q) in enumerate(frames):
            t = tops[i]; s = (q - m) @ D.T; side = np.abs((q - m) @ np.stack([-D[:, 1], D[:, 0], 0 * D[:, 0]], 0)); ok = (side < 0.75 * s + 0.02) & rows(i, q[:, 2:3], t[:, 2]); drop = np.maximum(t[:, 2] - q[:, 2:3], 0.05); far = s + 0.05 * side + 0.012 + 0.026 * np.clip((1.0 - q[:, 2:3]) / 0.95, 0, 1); g = np.arctan2(far - ((t - m) * D).sum(1), drop); angle[i] = np.where(ok, g, -9).max(0)
        angle = np.maximum(angle, rest); angle = np.maximum(angle, 0.5 * np.roll(angle, 1, 1) + 0.5 * np.roll(angle, -1, 1) - 0.12); slow = gaussian_filter1d(maximum_filter1d(angle, 3, axis=0, **wrap), 1.6, axis=0, **wrap); return gaussian_filter1d(np.maximum(angle, slow), 0.7, axis=0, **wrap)
    tops = [f[0] for f in frames]; one = need(tops, r1, lambda i, z, t: (z < t - 0.10) & (z > t - 0.60)); ways = lambda ang, i: frames[i][1] * np.sin(ang[i])[:, None] - np.array([0, 0, 1.0]) * np.cos(ang[i])[:, None]
    knees = [tops[i] + ways(one, i) * L1[:, None] for i in range(len(frames))]; two = need(knees, r2, lambda i, z, t: z < t - 0.03); two = np.maximum(two, np.arccos(np.clip([(k[:, 2] - 0.012) / L2 for k in knees], 0, 1)))   # (not into the floor)
    return {f"skirt{k}{q}": np.array([ways(ang, i)[k] for i in range(len(frames))]) for k in range(MANY) for q, ang in (("a", one), ("b", two))}
