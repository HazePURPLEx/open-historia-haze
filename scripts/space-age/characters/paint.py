"""The last touch on what bake.py has drawn: the colours of her people, eyes and lashes."""
import cv2, json, numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
soft = lambda v, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
def filled(img, on):   # (what lies between the pieces takes the colour of the nearest one, so nothing dark shows at their edges)
    d, i = distance_transform_edt(~on, return_indices=True); near = img[tuple(i)]; mean = np.median(img[on], axis=0); k = soft(d, 5, 11).reshape(d.shape + (1,) * (img.ndim - 2)); return (near * (1 - k) + mean * k).round().astype(img.dtype)   # (and further off one plain colour, which packs small)
def insides(f):
    """What was put into the face, point by point: its colour, and how rough it is."""
    V, T, lab = f["V"], f["T"], f["lab"]; c, r = np.zeros((len(V), 3)), np.full(len(V), 0.5)
    for k, of, rough in ((3, (0.085, 0.040, 0.038), 0.42), (5, (0.72, 0.70, 0.66), 0.24), (6, (0.67, 0.65, 0.61), 0.24), (7, (0.42, 0.13, 0.13), 0.34), (8, (0.12, 0.078, 0.088), 0.42)): i = np.unique(T[lab == k]); c[i] = of; r[i] = rough
    i = np.unique(T[lab == 4]); r[i] = 0.78; deep = np.clip((V[i, 1] - V[i, 1].min() - 0.004) / 0.018, 0, 1)[:, None]; c[i] = (1 - deep) * np.array([0.33, 0.10, 0.095]) + deep * np.array([0.035, 0.006, 0.006])
    for k, sg in ((5, 1), (6, -1)): i = np.unique(T[lab == k]); z = V[i, 2]; edge = z.min() if sg > 0 else z.max(); gum = np.clip((np.abs(z - edge) - (0.0082 if sg > 0 else 0.0064)) / 0.0008, 0, 1)[:, None]; c[i] = c[i] * (1 - gum) + np.array([0.36, 0.12, 0.12]) * gum
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - 0.055), r
def laid(into, uv, F, what):   # (each face's three values, spread over its place in the picture and a point beyond its edges)
    H, W = into.shape[:2]; q = np.stack([uv[:, 0] * W - 0.5, (1 - uv[:, 1]) * H - 0.5], 1)
    for f in F:
        a, b, c = q[f]; lo, hi = np.maximum(np.floor(np.min([a, b, c], 0)).astype(int) - 1, 0), np.ceil(np.max([a, b, c], 0)).astype(int) + 2; y, x = np.mgrid[lo[1]:min(hi[1], H), lo[0]:min(hi[0], W)]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9 or not x.size: continue
        v, w = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; m = max(np.linalg.norm(b - a), np.linalg.norm(c - a), np.linalg.norm(c - b)) / abs(d); on = (v > -m) & (w > -m) & (1 - v - w > -m); v, w = np.clip(v[on], 0, 1)[:, None], np.clip(w[on], 0, 1)[:, None]; into[y[on], x[on]] = what[f[0]] * (1 - v - w) + what[f[1]] * v + what[f[2]] * w
def dressed(folder, L, f, it):
    out = {}
    for g in ("skin", "hair", "wear"):
        c = cv2.imread(f"{folder}/{g}-colour.png", -1); rm = cv2.imread(f"{folder}/{g}-rm.png", -1); n = cv2.imread(f"{folder}/{g}-normal.png", -1); ao = cv2.imread(f"{folder}/{g}-ao.png", 0); H, W = c.shape[:2]; own = np.zeros((H, W), np.uint8); F, UV = L[f"{g}/F"], L[f"{g}/UV"]; px = lambda F: np.round(np.stack([UV[F][..., 0] * W, (1 - UV[F][..., 1]) * H], -1) * 16).astype(np.int32)
        [cv2.fillConvexPoly(own, t, 255, cv2.LINE_8, 4) for t in px(F)]; bad = c[..., 3] < 128
        col = filled(c[..., :3], ~bad).astype(float) / 255; nrm = filled(n[..., :3], n[..., 3] > 127); r = filled(rm[..., :3], rm[..., 3] > 127)
        for name in it.get("mend", []) if g == "wear" else []:   # (where nothing was drawn on a piece it goes on as it is right beside that)
            m = np.zeros((H, W), np.uint8); k = L["wear/part"] == name; [cv2.fillConvexPoly(m, t, 255, cv2.LINE_8, 4) for t in px(F[k[F].all(1)])]; gone = (cv2.dilate(((c[..., 3] < 250) & (m > 0)).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & (m > 0); good = (m > 0) & ~gone; to_ = distance_transform_edt(~good, return_distances=False, return_indices=True); y_, x_ = np.nonzero(gone); col[y_, x_] = col[to_[0][y_, x_], to_[1][y_, x_]]; nrm[y_, x_] = nrm[to_[0][y_, x_], to_[1][y_, x_]]; r[y_ // 2, x_ // 2] = r[to_[0][y_, x_] // 2, to_[1][y_, x_] // 2]
        if g == "skin":
            inside = np.zeros((H, W), np.uint8); kinds = np.full(len(f["V"]), -1); kinds[f["T"][f["lab"] >= 3]] = 1; part, idx = L["skin/part"], L["skin/index"]; k = np.array([p == "bust" and i >= int(f["n0"]) and kinds[i] == 1 for p, i in zip(part, idx)]); [cv2.fillConvexPoly(inside, t, 255, cv2.LINE_8, 4) for t in px(F[k[F].all(1)])]; keep = gaussian_filter(cv2.dilate(inside, np.ones((5, 5), np.uint8)) / 255.0, 0.8)
            C_, R_ = insides(f); own = F[k[F].all(1)]; i = np.where(k, idx, 0); laid(col, UV, own, C_[i][:, ::-1]); r = r.copy(); laid(r, UV, own, (np.stack([0 * R_, R_, 0 * R_], 1) * 255)[i]); hands = np.zeros((H, W), np.uint8); k = np.char.startswith(part, "hand"); [cv2.fillConvexPoly(hands, t, 255, cv2.LINE_8, 4) for t in px(F[k[F].all(1)])]; hands = cv2.dilate(hands, np.ones((9, 9), np.uint8)) > 0; warm = soft(col[..., 2] - col[..., 0], 0.02, 0.07); lum = col @ [0.114, 0.587, 0.299]; face = (~bad) & (warm > 0.9) & (lum > 0.5) & (keep < 0.05) & ~hands; mean = np.median(col[face], axis=0); print("skin was", (mean[::-1] * 255).round()); col[hands] *= mean / np.median(col[hands & ~bad], axis=0) * it.get("hands", 1.0); was = mean; warm = soft(col[..., 2] - col[..., 0], 0.0, 0.022)
            if it.get("skin"):
                to = np.array([int(it["skin"][i:i + 2], 16) / 255 for i in (5, 3, 1)]); lum = (col @ [0.114, 0.587, 0.299])[..., None]; ml = mean @ [0.114, 0.587, 0.299]; odd = (col - lum) - (mean - ml) * lum / ml; yellow = np.maximum(odd[..., 1] - odd[..., 0] - 0.012, 0); odd[..., 0] += yellow; odd[..., 1:] -= yellow[..., None] / 2; new = lum / ml * to + odd * 0.62; w = (np.maximum(warm, hands) * (1 - keep))[..., None]; col = col * (1 - w) + new * w
            nrm[(cv2.resize(keep, nrm.shape[1::-1]) > 0.3) | (nrm[..., 0] < 205)] = (255, 128, 128)   # (slivers between pieces point any way)
            # The smallest pieces of the face are too small for their colour to be drawn well: they take it from the skin round them.
            comp = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(UV),) * 2), False)[1]; many = np.bincount(comp[F[:, 0]], minlength=comp.max() + 1)[comp]; face_ = (part == "bust") & (idx < int(f["n0"])) & (L["skin/P"][:, 2] > 1.58); few, big = np.flatnonzero(face_ & (many < 14)), np.flatnonzero(face_ & (many > 60)); near, i = cKDTree(L["skin/P"][big]).query(L["skin/P"][few], k=4); w = 1 / (near + 2e-4); w /= w.sum(1, keepdims=True); ok = near[:, 0] < 0.004; at = lambda img: (lambda h_, w_: img[((1 - UV[big, 1]) * h_ - 0.5).round().astype(int).clip(0, h_ - 1), (UV[big, 0] * w_ - 0.5).round().astype(int).clip(0, w_ - 1)].astype(float))(*img.shape[:2])
            small = np.zeros(len(UV), bool); small[few[ok]] = True; G = F[small[F].all(1)]
            for img in (col, ao3 := np.repeat(cv2.resize(ao, (W // 2, H // 2)).astype(float)[..., None], 3, 2), n3 := nrm.astype(float)): v = np.zeros((len(UV), 3)); v[few] = (at(img)[i] * w[..., None]).sum(1); v = np.tile([255.0, 128, 128], (len(UV), 1)) if img is n3 else v; laid(img, UV, G, v)
            ao, nrm = ao3[..., 0].round().astype(np.uint8), n3.round().astype(np.uint8)
            if it.get("clean"):   # (dark specks where a lock of hair touched her cheek: they take the skin round them; not at the mouth and the nostrils)
                (z0, z1), but = it["clean"]["z"], it["clean"]["but"]; mid = L["skin/P"][F].mean(1); on = (part[F[:, 0]] == "bust") & (idx[F] < int(f["n0"])).all(1) & (mid[:, 2] > z0) & (mid[:, 2] < z1) & (mid[:, 1] < -0.02)
                for wide, a0, a1 in but: on &= ~((np.abs(mid[:, 0]) < wide) & (mid[:, 2] > a0) & (mid[:, 2] < a1))
                area = np.zeros((H, W), np.uint8); [cv2.fillConvexPoly(area, t, 255, cv2.LINE_8, 4) for t in px(F[on])]; now = (np.clip(col, 0, 1) * 255).astype(np.uint8); dark = ((now.mean(-1) < cv2.medianBlur(now, 41).mean(-1) * 0.93) & (area > 0)).astype(np.uint8); many_, which, stats, _ = cv2.connectedComponentsWithStats(dark); small_ = np.isin(which, [k_ for k_ in range(1, many_) if stats[k_, 4] < 700]).astype(np.uint8); hole = cv2.dilate(small_, np.ones((7, 7), np.uint8))
                if it["clean"].get("side"):   # (and what the hair left on the skin right beside it)
                    on = (part[F[:, 0]] == "bust") & (idx[F] < int(f["n0"])).all(1) & (mid[:, 1] < -0.06) & np.any([(np.abs(mid[:, 0]) > x_) & (mid[:, 2] > a0) & (mid[:, 2] < a1) for x_, a0, a1 in it["clean"]["side"]], axis=0); area = np.zeros((H, W), np.uint8); [cv2.fillConvexPoly(area, t, 255, cv2.LINE_8, 4) for t in px(F[on])]; hole |= cv2.dilate(((area > 0) & (now.mean(-1) < 105)).astype(np.uint8), np.ones((5, 5), np.uint8)) & (area > 0)
                mended = cv2.inpaint(now, hole, 5, cv2.INPAINT_TELEA); col = np.where(hole[..., None] > 0, mended / 255.0, col); print("specks taken off her cheeks:", int(small_.sum()), "pixels")
            r = r.astype(float); r[..., 0] = 0; r[..., 1] = np.clip(r[..., 1], np.where((cv2.resize(keep, r.shape[1::-1]) > 0.3) | cv2.resize(hands.astype(np.uint8), r.shape[1::-1]).astype(bool), 60, 95), 215)
        if g == "skin" and it.get("scalp"):   # (her parting: skin that lies in the hair takes much of its colour. [from which height, to which, how much])
            a0, a1, much = it["scalp"]; hc = cv2.imread(f"{folder}/hair-colour.png", -1); hc = np.median(hc[hc[..., 3] > 127][:, :3], axis=0) / 255; k = np.zeros((len(UV), 3)); k[:] = (soft(L["skin/P"][:, 2], a0, a1) * (part == "bust"))[:, None]; m = np.zeros((H, W, 3)); own = F[(k[F][..., 0] > 0).any(1)]; laid(m, UV, own, k); col = col * (1 - m * much) + (hc * 0.80) * (0.5 + 0.5 * (col @ [0.114, 0.587, 0.299])[..., None] / (np.array(to) @ [0.114, 0.587, 0.299])) * m * much
        if g == "wear" and it.get("lining"):   # (inside a collar lies skin's colour here and there: [how far from the middle of her neck, from which height, to which])
            r_, a0, a1 = it["lining"]; q = L["wear/P"]; k = (L["wear/part"] == "bust") & (np.hypot(q[:, 0], q[:, 1]) < r_) & (q[:, 2] > a0) & (q[:, 2] < a1); m = np.zeros((H, W), np.uint8); [cv2.fillConvexPoly(m, t, 255, cv2.LINE_8, 4) for t in px(F[k[F].all(1)])]; col[m > 0] *= 0.42
        if g == "hair" and it.get("skin") and not it.get("warm"):   # (her skin shows through at the fringe; not for somebody whose hair and clothes are "warm" themselves)
            lum = (col @ [0.114, 0.587, 0.299])[..., None]; warm = col[..., 2] - col[..., 0]; w = soft(warm, 0.045, 0.10)[..., None]; col = np.where(warm[..., None] > 0.01, lum * np.array([1.02, 1.01, 0.98]), col); bare = w; col = col * (1 - w) + lum / (was @ [0.114, 0.587, 0.299]) * to * w
        if g == "hair" and it.get("silver"): w = soft(col.max(-1), 0.16, 0.34)[..., None] * (1 - bare); col = col * (1 - w) + col * np.array(it["silver"][::-1]) * w   # (the dark band in it stays)
        if g == "wear" and it.get("skin") and not it.get("warm"): lum = (col @ [0.114, 0.587, 0.299])[..., None]; w = (soft(col[..., 2] - col[..., 0], 0.05, 0.10))[..., None]; col = col * (1 - w) + lum / (was @ [0.114, 0.587, 0.299]) * to * w
        if g == "wear" and it.get("ink"):
            for name, much in it["depth"].items(): m = np.zeros((H, W), np.uint8); k = np.char.startswith(L["wear/part"], name); [cv2.fillConvexPoly(m, t, 255, cv2.LINE_8, 4) for t in px(F[k[F].all(1)])]; m = (cv2.dilate(m, np.ones((5, 5), np.uint8)) > 0) & (col.max(-1) < 0.36); col[m] *= much
            lum = col.max(-1); w = (1 - soft(lum, 0.16, 0.34))[..., None]; to = np.array(it["ink"][::-1]); col = col * (1 - w) + col * to * w
        a = cv2.resize(ao, r.shape[1::-1]).astype(float); a = np.maximum(a, np.maximum(130 * cv2.resize(keep, a.shape[::-1]), 178 * cv2.resize(hands.astype(float), a.shape[::-1]))) if g == "skin" else 50 + a * 0.8 if g == "wear" else 84 + a * 0.67 if it.get("warm") else a; r = np.dstack([r[..., 0], r[..., 1], a]); out[g] = ((np.clip(col, 0, 1) * 255).round().astype(np.uint8), np.clip(r, 0, 255).round().astype(np.uint8), nrm if g != "hair" else cv2.resize(nrm, (W // 2, H // 2), interpolation=cv2.INTER_AREA))
    return out
def eye(n, R, it):
    """An eye seen from in front: light grey with a dark rim, as she was painted."""
    r = np.random.default_rng(3); y, x = np.mgrid[0:n, 0:n]; x, y = (x + 0.5) / n * 2 - 1, (y + 0.5) / n * 2 - 1; d = np.hypot(x, y) / 0.98; a = np.arctan2(y, x); th = d * 1.25; k = np.arcsin(it["face"].get("iris", 0.0061) / R); t = th / k; band = lambda m, s: np.interp((a + np.pi) / (2 * np.pi) * m, np.arange(m + 1), np.r_[(q := gaussian_filter(r.normal(size=m), s, mode="wrap") * s ** 0.5), q[0]])
    fibre = band(230, 0.7) * 0.5 + band(90, 0.8) * 0.4; edge = 0.36 + 0.02 * band(40, 1.5); white = np.array([0.55, 0.55, 0.56])[None, None] * (1 - 0.30 * soft(th, 0.62, 1.15))[..., None] - np.array([0.02, 0.05, 0.045]) * soft(th, 0.6, 1.2)[..., None]
    vein = np.zeros((n, n))
    for _ in range(26):
        b, q = r.uniform(0, 2 * np.pi), 1.0
        for _ in range(60): b += r.normal(0, 0.03); q -= 0.0075; i, j = int((0.5 + 0.49 * q * np.sin(b)) * n), int((0.5 + 0.49 * q * np.cos(b)) * n); vein[np.clip(i, 0, n - 1), np.clip(j, 0, n - 1)] += (q - 0.5) * 1.1
    white -= gaussian_filter(vein, n / 700)[..., None] * np.array([0.03, 0.12, 0.10]); lo, hi = (np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]) for c in it["eyes"]); m = np.clip(0.52 + 0.30 * fibre + 0.35 * np.exp(-((t - 0.55) / 0.2) ** 2) - 0.25 * soft(t, 0.62, 1.0), 0, 1)[..., None]; iris = lo + (hi - lo) * m; iris = iris * (1 - 0.72 * soft(t, 0.80, 1.0))[..., None]; c = white + (iris - white) * (1 - soft(t, 0.955, 1.045))[..., None]; c = c * soft(t, edge - 0.05, edge + 0.03)[..., None] + 0.006
    c *= (1 - 0.55 * soft(-y, 0.10, 0.34) - 0.12 * soft(y, 0.15, 0.4))[..., None]; return (np.clip(c, 0, 1)[..., ::-1] * 255).round().astype(np.uint8)   # (the upper lid's shadow)
def lashes(w=1024, h=128):
    r = np.random.default_rng(5); a = np.zeros((h * 2, w * 2), np.float32)
    for top, many, thick in ((0, 95, 2.6), (h, 60, 1.7)):   # (the upper row of the picture is v 0.5 to 1, the upper lashes)
        for i in range(many):
            x = (i + 0.5 + r.uniform(-0.35, 0.35)) / many * w * 2; long_ = r.uniform(0.62, 0.98) * h; lean = r.normal(0, 16) + 10 * np.sin(i * 1.7); q = np.array([[x + lean * (s ** 2), top + h - 1 - s * long_] for s in np.linspace(0, 1, 12)])
            for k in range(11): cv2.line(a, tuple(np.round(q[k] * 8).astype(int)), tuple(np.round(q[k + 1] * 8).astype(int)), 1.0, max(1, round(thick * (1 - k / 11.5))), cv2.LINE_AA, 3)
        a[top + h - 5:top + h] = np.maximum(a[top + h - 5:top + h], 0.75)
    a = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA); return np.dstack([np.full((h, w), 14), np.full((h, w), 11), np.full((h, w), 13), (np.clip(a * 1.25, 0, 1) * 255)]).astype(np.uint8)
