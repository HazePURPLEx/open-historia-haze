# python core.py <wtrunk.npz>   The trunk of the Velune's trees was made light, which left small gaps between its folds. This turns every face the way its corners say and puts a dark core inside it, so that nobody sees the sky through it.
import sys, numpy as np
f = sys.argv[1]; z = dict(np.load(f)); W = np.load(f.replace(".npz", "-where.npy")); L = z["lo_p"]
rings, last = [], None
for y in np.linspace(0.02, 1.0, 21):
    q = L[np.abs(L[:, 1] - y) < 0.035][:, [0, 2]]
    if len(q) < 8: break
    mid = np.median(q, 0) if last is None else last
    for _ in range(12): d = np.hypot(*(q - mid).T); mid = q[d < 0.16].mean(0) if (d < 0.16).sum() > 6 else mid
    d = np.hypot(*(q - mid).T); a = np.arctan2(*(q - mid).T[::-1]); rings.append([mid[0], y, mid[1], [max(0.012, 0.6 * np.percentile(d[(np.abs((a - k * np.pi / 5 + np.pi) % (2 * np.pi) - np.pi) < 0.45) & (d < 0.2)], 25)) if ((np.abs((a - k * np.pi / 5 + np.pi) % (2 * np.pi) - np.pi) < 0.45) & (d < 0.2)).sum() > 2 else 0.02 for k in range(10)]]); last = mid
P = np.array([[x + r * np.cos(k * np.pi / 5), y, s + r * np.sin(k * np.pi / 5)] for x, y, s, rs in rings for k, r in enumerate(rs)], np.float32); N = np.array([[np.cos(k * np.pi / 5), 0, np.sin(k * np.pi / 5)] for _ in rings for k in range(10)], np.float32)
F = np.array([t for i in range(len(rings) - 1) for k in range(10) for a, b, c, d in [(i * 10 + k, i * 10 + (k + 1) % 10, i * 10 + 10 + k, i * 10 + 10 + (k + 1) % 10)] for t in ((a, c, b), (b, c, d))], np.int32)
c = np.load(f.replace(".npz", "-colour.npy")).sum(2)[::2, ::2]; low = np.argwhere((W[..., 2] > 0.25) & (W[..., 2] < 0.6) & (c > 90) & (c < 330)); v, u = low[len(low) // 2]; U = np.tile([[(u + 0.5) / W.shape[1], (v + 0.5) / W.shape[0]]], (len(P), 1)).astype(np.float32)
for k in ("lo", "mid", "far"):
    p, g, n = z[f"{k}_p"], z[f"{k}_f"].copy(), z[f"{k}_n"]; w = np.cross(p[g[:, 1]] - p[g[:, 0]], p[g[:, 2]] - p[g[:, 0]]); bad = (w * n[g].sum(1)).sum(1) < 0; g[bad] = g[bad][:, [0, 2, 1]]
    z[f"{k}_p"], z[f"{k}_n"], z[f"{k}_u"], z[f"{k}_f"] = np.r_[p, P], np.r_[n, N], np.r_[z[f"{k}_u"], U], np.r_[g, F + len(p)]
np.savez(f, **z); print(len(rings), "rings", [round(float(np.mean(r[3])), 3) for r in rings])
