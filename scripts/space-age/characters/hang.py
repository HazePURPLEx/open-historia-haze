"""Hair and cloth that hang from a moving body: every row of bones is a chain with weight, that air holds back and the back keeps out. Hang(body, act, chains, long)(t) -> which way each of its bones points."""
from moving import *
class Hang:
    def __init__(s, b, act, chains, long_, start=2.5, step=1 / 120, wind=lambda t: (0.0, 0.0, 0.0)):
        """act(t) -> pose, place, facing. chains: {name: (stiff, air, radius)}: how much it keeps the sculpt's own line, how much air slows it, how near it comes to the trunk's middle."""
        s.t0, s.step, s.ways = -start, step, {}; n = int((long_ + start) / step) + 2; rows, poses = {}, []
        for c, how in chains.items():
            k = 1; names = []
            while f"{c}{k}" in b.head: names.append(f"{c}{k}"); k += 1
            P = [np.array(b.head[q]) for q in names] + [np.array(b.tail[names[-1]])]; rows[c] = (names, np.array(P), np.linalg.norm(np.diff(P, axis=0), axis=1), how)
        X = {}; V = {}; out = {c: np.zeros((n, len(r[0]), 3)) for c, r in rows.items()}; g = np.array([0, 0, -9.8 / b.scale])
        for i in range(n):
            t = s.t0 + i * step; pose, at, _ = act(t); R, H = b.solve(pose); go = np.array([at[0] / b.scale, at[1] / b.scale, 0]); flow = (go - was) / step if i else go * 0; was = go; a, c_ = np.array(H["hips"]) + go, np.array(H["neck"]) + go; w = np.array(wind(t)) / b.scale
            for c, (names, P, L, how) in rows.items():
                stiff, air, near, carry = (*how, 0.0)[:4]   # (carry: how much of the walk's own speed the air goes along, for heavy cloth that hangs)
                u = b.up[names[0]]; Ru, Hu = np.array(R[u]), np.array(H[u]) + go; rest = Hu + (P - np.array(b.head[u])) @ Ru.T
                if c not in X: X[c] = rest.copy(); V[c] = np.zeros_like(rest)
                x, v = X[c], V[c]; old = x.copy(); wob = 0.5 * np.array([math.sin(2.1 * t + len(c)), math.sin(1.7 * t + 2), 0]) * (0.25 + np.linalg.norm(w))
                v = v + step * (g + air * (w + wob + carry * flow - v) + stiff * (rest - x)); x = x + step * v; x[0] = rest[0]
                for _ in range(6):
                    for k in range(len(L)): d = x[k + 1] - x[k]; m = np.linalg.norm(d) + 1e-9; x[k + 1] = x[k] + d * L[k] / m
                    for k in range(1, len(x)):   # (not into the trunk or the legs)
                        z = np.clip((x[k, 2] - a[2]) / (c_[2] - a[2]), -1, 1); m = a[:2] + (c_[:2] - a[:2]) * max(z, 0); q = x[k, :2] - m; r = np.linalg.norm(q)
                        if r < near: x[k, :2] = m + q / max(r, 1e-6) * near
                    x[1:, 2] = np.maximum(x[1:, 2], b.floor + 0.01)
                V[c] = (x - old) / step; V[c][0] = 0; X[c] = x; d = np.diff(x, axis=0); out[c][i] = d / np.linalg.norm(d, axis=1, keepdims=True)
        s.ways = {q: out[c][:, k] for c, r in rows.items() for k, q in enumerate(r[0])}
    def __call__(s, t): i = (t - s.t0) / s.step; k = int(i); f = i - k; return {q: tuple(w[k] * (1 - f) + w[k + 1] * f) for q, w in s.ways.items()}
