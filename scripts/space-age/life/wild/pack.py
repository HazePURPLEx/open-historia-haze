# python pack.py <folder of light.py> <out folder> <folder of rig.py> [names]   Makes of each thing one .bin (its shape in three finenesses) and two pictures: its colours with how much each point glows at night, and its bumps with how rough it is.
import sys, json, struct, numpy as np, os, colorsys
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter
src, out, RIG = sys.argv[1:4]; only = sys.argv[4].split(",") if len(sys.argv) > 4 else None; os.makedirs(out, exist_ok=True)
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def look(name):
    c = np.load(f"{src}/{name}-colour.npy") / 255.0; w = np.load(f"{src}/{name}-where.npy").astype(np.float32); k = c.shape[0] // w.shape[0]; w = w.repeat(k, 0).repeat(k, 1) - [0.5, 0.5, 0.2]; mx, mn = c.max(2), c.min(2); d = mx - mn + 1e-6; r, g, b = c[..., 0], c[..., 1], c[..., 2]
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; return c, dict(h=hue, s=d / (mx + 1e-6), v=mx, x=w[..., 0], z=w[..., 1], y=w[..., 2])
near = lambda h, mid, wide: 1 - S(wide * 0.7, wide, np.abs((h - mid + 180) % 360 - 180))
# What shines by night, by its colour and where it is on the plant (y: up).
GLOW = {
    "mushroom": lambda m: near(m["h"], 100, 48) * S(0.25, 0.6, m["v"]) * S(0.28, 0.34, m["y"]),
    "egg": lambda m: near(m["h"], 340, 28) * S(0.45, 0.8, m["v"]) * S(0.28, 0.32, m["y"]) + 0.5 * near(m["h"], 195, 25) * S(0.55, 0.85, m["v"]),
    "orb": lambda m: near(m["h"], 192, 26) * S(0.3, 0.65, m["v"]),
    "cone": lambda m: 0.7 * near(m["h"], 175, 25) * S(0.45, 0.8, m["v"]) + 0.55 * near(m["h"], 18, 18) * S(0.62, 0.9, m["v"]) * S(0.5, 0.8, m["s"]),
    "fingers": lambda m: near(m["h"], 14, 22) * S(0.6, 0.9, m["v"]) * S(0.15, 0.22, m["y"]),
    "crystals": lambda m: near(m["h"], 185, 25) * S(0.35, 0.75, m["v"]),
    "maw": lambda m: 0.35 * near(m["h"], 345, 25) * S(0.5, 0.8, m["v"]) * S(0.5, 0.75, m["s"]),
    "jelly": lambda m: near(m["h"], 205, 28) * S(0.35, 0.75, m["v"]) * (0.35 + 0.65 * S(0.32, 0.38, m["y"])),
    "tshelf": lambda m: near(m["h"], 200, 28) * S(0.35, 0.75, m["v"]) * S(0.25, 0.35, m["y"]),
    "tspike": lambda m: near(m["h"], 265, 50) * S(0.4, 0.8, m["v"]) * S(0.3, 0.4, m["y"]),
    "tshell": lambda m: 0.45 * near(m["h"], 28, 18) * S(0.55, 0.85, m["v"]) * S(0.42, 0.5, m["y"]),
    "tbulb": lambda m: near(m["h"], 228, 30) * S(0.35, 0.7, m["v"]) * S(0.35, 0.6, m["s"]),
    "tcap": lambda m: near(m["h"], 145, 40) * S(0.3, 0.65, m["v"]) * S(0.5, 0.58, m["y"]),
    "tplum": lambda m: near(m["h"], 275, 35) * S(0.4, 0.75, m["v"]) * S(0.35, 0.42, m["y"]),
    "tcrown": lambda m: near(m["h"], 200, 28) * S(0.4, 0.8, m["v"]) * S(0.35, 0.42, m["y"]),
    "tbud": lambda m: near(m["h"], 12, 20) * S(0.4, 0.8, m["v"]) * S(0.38, 0.45, m["y"]),
    "lava": lambda m: near(m["h"], 30, 40) * S(0.4, 0.8, m["v"]) * S(0.5, 0.75, m["s"]),
    "dragon": lambda m: S(0.2, 0.4, np.abs(m["x"])) * S(0.36, 0.6, m["v"]),   # (Not what glows: the skin of its wings, for the Sun to shine through, stuff.js SAIL.)
    "glowcrab": lambda m: near(m["h"], 190, 40) * S(0.45, 0.8, m["v"]) * S(0.4, 0.7, m["s"]),
    "icespider": lambda m: 0.8 * near(m["h"], 188, 24) * S(0.45, 0.75, m["v"]) * S(0.45, 0.7, m["s"]) + near(m["h"], 8, 34) * S(0.35, 0.6, m["s"]) * S(0.35, 0.65, m["v"]),
    "glowcrab": lambda m: near(m["h"], 165, 28) * S(0.35, 0.6, m["v"]) * S(0.3, 0.5, m["s"]) * (np.hypot(np.abs(m["x"]) - 0.155, m["y"] - 0.58) < 0.06) + 0.8 * near(m["h"], 292, 26) * S(0.45, 0.75, m["v"]) * S(0.3, 0.55, m["s"]),
    "drifter": lambda m: near(m["h"], 130, 50) * S(0.35, 0.7, m["v"]),
}
# (One that came too pale for its world: skin nearly black, the wings a deep red that lets fire through.)
TINTS = {"wyvern": lambda c, m: (lambda red: c ** 1.25 * (np.array([0.30, 0.25, 0.25]) * (1 - red) + np.array([0.86, 0.60, 0.42]) * red))(S(0.48, 0.72, m["s"])[..., None]) + (0.9 * near(m["h"], 56, 20) * S(0.5, 0.8, m["v"]))[..., None] * c}
# (The two of the desert were painted for a brighter light than ours. The dragon's eyes were bare skin: amber now, with a pupil that stands upright. `at`: how far ahead and how high each is, and on which side of `mid`.)
def paler(c, much, tint): v = np.maximum(c.max(2, keepdims=True), 1e-4); return np.clip(c / v * v ** much * np.array(tint), 0, 1)   # (Its colours stay what they are.)
def eyes(c, m, mid, high, at, wide):
    c = c.copy()
    for side, ahead in at.items():
        y, z = m["y"] - high, -m["z"] - ahead; here = (np.sign(m["x"] - mid) == side) & (np.abs(m["x"] - mid) < 0.075); d = np.hypot(y, z) / wide; ball = here * S(1.75, 1.45, d); ring = here * S(1.08, 0.92, d); slit = here * S(1.15, 0.75, np.hypot(z / (0.24 * wide), y / (0.86 * wide)))
        for much, hue in ((ball, np.array([0.10, 0.07, 0.05])), (ring, np.array([0.96, 0.60, 0.10]) * (1 - 0.45 * S(0.55, 1.0, d))[..., None]), (slit, np.array([0.02, 0.015, 0.01]))): c = c * (1 - much[..., None]) + hue * much[..., None]
    return c
TINTS["dragon"] = lambda c, m: eyes(paler(c, 0.70, [1.06, 0.97, 0.88]), m, 0.024, 0.483, {1: 0.771, -1: 0.780}, 0.0115)
TINTS["reaper"] = lambda c, m: (lambda b: np.clip(b.mean(2, keepdims=True) + (b - b.mean(2, keepdims=True)) * 1.25, 0, 1))(c ** 0.66)
# (Quieter, so that they lie in the light of their sea and don't look dyed.)
for k_, much_, dim_ in (("bloom", 0.72, 1.0), ("amethyst", 0.72, 1.15)): TINTS[k_] = lambda c, m, much=much_, dim=dim_: (c.mean(2, keepdims=True) * (1 - much) + c * much) * dim
# (The wolves of the ice run wild: the chain on their chest and the signs on their legs become the fur beside them.)
def worn(m):
    x, y, z = m["x"], m["y"], -m["z"]; chest = (x > -0.86) & (x < -0.32) & (y > 0.66) & (y < 1.16) & (z > 0.22); link = np.abs((y - 0.87) - (x + 0.55) * 1.2) < 0.05; grey = chest & (((m["s"] < 0.16) & (m["v"] < 0.72)) | (link & (x > -0.52) & (m["s"] < 0.22))); jewel = chest & (np.abs(m["h"] - 183) < 22) & (m["s"] > 0.25); signs = (y < 1.02) & (y > 0.08) & (x < -0.2) & (np.abs(m["h"] - 200) < 26) & (m["s"] > 0.52) & (m["v"] > 0.30)
    return [gaussian_filter(k.astype(np.float32), 2.5) > 0.22 for k in (grey | jewel, grey | jewel | signs)]
def wild(c, m):
    from scipy.spatial import cKDTree
    x, y, z = m["x"], m["y"], -m["z"]; off = worn(m)[1]; P = np.stack([x, y, z], -1); near_ = (y < 1.3) & (x < 0.0) & (m["v"] > 0.02); good = near_ & ~(gaussian_filter(off.astype(np.float32), 4) > 0.04); G = np.flatnonzero(good)[::7]; tree = cKDTree(P.reshape(-1, 3)[G]); bad = np.flatnonzero(off); at = P.reshape(-1, 3)[bad]; _, i = tree.query(at + np.random.default_rng(3).normal(0, 0.012, at.shape), k=3); C = c.reshape(-1, 3).copy(); C[bad] = C[G[i]].mean(1); return C.reshape(c.shape)
cold = lambda c: (lambda warm: c * (1 - warm) + c.mean(2, keepdims=True) * [0.92, 1.0, 1.08] * warm)(S(-0.03, 0.04, c[..., 0] - c[..., 2])[..., None])   # (No brown on the ice.)
TINTS["wolf"] = lambda c, m: np.clip(cold(wild(c, m)) ** 0.55 * [0.97, 1.02, 1.06], 0, 1)   # (paler: it lives on snow)
# (The spider of the ice: its red eyes take the one light of its world.)
TINTS["rhino"] = lambda c, m: np.clip(c * [0.93, 1.04, 1.0], 0, 1)   # (its blue a little less violet, as the ice there is)
TINTS["icespider"] = lambda c, m: (lambda red: np.clip(cold(c) ** 0.62 * [0.96, 1.02, 1.06], 0, 1) * (1 - red) + np.array([0.55, 0.93, 1.0]) * np.clip(m["v"] * 1.15, 0, 1)[..., None] * red)((near(m["h"], 8, 40) * S(0.3, 0.55, m["s"]))[..., None])
# (The hermit's house had two torn brown patches on top: the shell beside them goes on over them.)
def torn(m):
    x, y, z = m["x"], m["y"], -m["z"]; here = (x > -0.18) & (x < 0.40) & (z > -0.16) & (z < 0.29) & (y > 0.93); return gaussian_filter((here & (np.abs(m["h"] - 32) < 20) & ((m["v"] < 0.42) | ((m["s"] > 0.42) & (m["v"] < 0.68)))).astype(np.float32), 4) > 0.10
def mended(c, m, off):
    from scipy.spatial import cKDTree
    P = np.stack([m["x"], m["y"], -m["z"]], -1).reshape(-1, 3); x, y, z = P.T; near_ = (x > -0.4) & (x < 0.55) & (z > -0.4) & (z < 0.5) & (y > 0.85); good = np.flatnonzero(near_ & ~(gaussian_filter(off.astype(np.float32), 5) > 0.02).ravel() & (m["v"].ravel() > 0.35))[::5]; tree = cKDTree(P[good]); bad = np.flatnonzero(off); _, i = tree.query(P[bad] + np.random.default_rng(5).normal(0, 0.02, (len(bad), 3)), k=4); C = c.reshape(-1, 3).copy(); C[bad] = C[good[i]].mean(1); return C.reshape(c.shape)
TINTS["hermit"] = lambda c, m: mended(c, m, torn(m))
# (Four that came in many colours are given those of the one world they stand on. `turned`: each hue of the file, 0 to 360, becomes a colour there, as light or dark as it was.)
def turned(c, m, rows, pale, power=1.0):
    h = np.array([r[0] for r in rows], float); to = np.array([[int(r[1][k:k + 2], 16) / 255 for k in (1, 3, 5)] for r in rows]); H = np.r_[h[-1] - 360, h, h[0] + 360]; T = np.vstack([to[-1:], to, to[:1]]); t = np.stack([np.interp(m["h"], H, T[:, k]) for k in range(3)], -1); p = np.array([int(pale[k:k + 2], 16) / 255 for k in (1, 3, 5)]); much = S(0.10, 0.30, m["s"])[..., None]
    return np.clip((t * much + p * (1 - much)) * (m["v"] ** power / 0.6)[..., None], 0, 1)
LIGHT = np.array([0.84, 0.96, 0.60])   # (the one light of the living light world)
def lights(c, g): k = np.clip(g * 3, 0, 1)[..., None]; return c * (1 - k) + LIGHT * (0.45 + 0.55 * g[..., None]) * k
GLOW["lily"] = lambda m: np.clip(S(1.64, 1.72, m["y"]) * S(0.6, 0.85, m["v"]) + 0.95 * (1 - S(0.06, 0.34, np.hypot(m["x"], m["z"] + 0.02))) * S(1.36, 1.5, m["y"]) * S(0.45, 0.8, m["v"]) + 0.55 * S(0.86, 0.97, m["v"]) * near(m["h"], 180, 40) + 0.8 * S(0.8, 0.95, m["v"]) * S(0.75, 0.85, m["y"]) * (1 - S(1.2, 1.3, m["y"])), 0, 1)   # (its threads, its throat, the veins of its leaves, its small lamps)
GLOW["quantum"] = lambda m: np.clip(near(m["h"], 25, 32) * S(0.55, 0.85, m["v"]) + near(m["h"], 205, 26) * S(0.45, 0.8, m["v"]), 0, 1)
GLOW["ember"] = lambda m: near(m["h"], 22, 30) * S(0.62, 0.92, m["v"]) * S(0.5, 0.75, m["s"])
GLOW["inferno"] = lambda m: near(m["h"], 26, 22) * S(0.6, 0.9, m["v"]) * S(0.5, 0.75, m["s"])
TINTS["lily"] = lambda c, m: lights(turned(c, m, [[0, "#8f907a"], [170, "#2b4636"], [205, "#33503f"], [235, "#5f7062"], [270, "#7f8b74"], [320, "#93997f"]], "#5d6a58", 1.5), np.clip(GLOW["lily"](m), 0, 1))
TINTS["quantum"] = lambda c, m: lights(turned(c, m, [[0, "#666a58"], [25, "#787c62"], [205, "#56705c"], [280, "#3c4a3e"], [310, "#59645a"], [335, "#7b8274"]], "#3a4036", 1.1), np.clip(GLOW["quantum"](m), 0, 1))
TINTS["ember"] = lambda c, m: turned(c, m, [[0, "#b8392c"], [18, "#cf5a3c"], [40, "#e0a274"], [75, "#8f7a5c"], [110, "#75685a"], [160, "#6d6258"], [340, "#93282c"]], "#8a7867", 0.95)
# (The guard and the keepers of the lost world have stood out in the dust for ages like everything there: their steel has rusted in patches, their feet are full of dust, their orange lines have gone out, and only the eye still burns.)
def patches(m, wide, seed):
    from scipy.ndimage import map_coordinates
    v = np.random.default_rng(seed).random((32, 32, 32)); at = np.stack([m["x"], m["y"], m["z"]]) / wide; return map_coordinates(v, at.reshape(3, -1) % 32, order=1, mode="grid-wrap").reshape(m["x"].shape)
eye = lambda m, y=1.555, r=0.055, z=0.2: S(r + 0.02, r, np.hypot(m["x"], m["y"] - y)) * S(z, z + 0.04, -m["z"])
lens = lambda m: eye(m, 1.725, 0.03, 0.08)
GLOW["guard"] = lambda m: eye(m) * near(m["h"], 0, 40) * S(0.35, 0.6, m["s"]) * S(0.3, 0.7, m["v"])
GLOW["keeper"] = lambda m: 0.55 * lens(m) * S(0.35, 0.6, m["v"])
def rusted(c, m, look=eye):
    e = look(m)[..., None]; plain = c.mean(2, keepdims=True); went = (near(m["h"], 35, 26) * S(0.35, 0.6, m["s"]))[..., None]; c = c * (1 - went * (1 - e)) + plain * [0.42, 0.36, 0.30] * went * (1 - e); n = 0.5 * patches(m, 0.11, 1) + 0.3 * patches(m, 0.035, 2) + 0.2 * patches(m, 0.012, 3); much = S(0.50, 0.60, n + 0.10 * (1 - S(0.3, 1.2, m["y"])))[..., None]; fine = patches(m, 0.008, 4)[..., None]
    rust = np.array([0.40, 0.215, 0.12]) * (0.55 + 0.8 * fine) * (0.55 + 1.1 * plain); dust = (S(0.42, 0.62, 0.6 * patches(m, 0.07, 5) + 0.4 * patches(m, 0.02, 6)) * (0.25 + 0.65 * (1 - S(0.05, 0.6, m["y"]))))[..., None]; w = c * [1.12, 1.06, 0.96] * (1 - much * 0.85) + rust * much * 0.85; w = w * (1 - dust) + np.array([0.50, 0.44, 0.34]) * (0.5 + plain) * dust
    return np.clip(w * (1 - e) + c * e, 0, 1)
TINTS["guard"] = rusted
TINTS["keeper"] = lambda c, m: rusted(c * (1 - lens(m)[..., None]) + c * [1.25, 0.85, 0.45] * lens(m)[..., None], m, lens)
def honey(c, m):   # (Red desert rock in the colours of a honey one.)
    g = (c @ np.array([0.3, 0.55, 0.15]))[..., None]; t = np.clip((c - g) * 0.62 + g, 0, 1); return np.clip(t * np.array([1.12, 1.10, 0.92]) + (0.05 * g + 0.02) * np.array([1, 0.8, 0.35]), 0, 1)
TINTS["sandstone"] = TINTS["mesa"] = honey
def birch(c, m):   # (The trunk of the trees at the Velune's lake: its red wood is bark like the rest of it, pale and a little violet, darker towards the roots.)
    g = (c @ np.array([0.3, 0.55, 0.15]))[..., None]; red = S(0.03, 0.12, c[..., 0] - c[..., 2])[..., None]; g = g * (1 - red) + (g * 0.8 + 0.22 * patches(m, 0.03, 7)[..., None]) * red; low = (1 - S(0.22, 0.6, m["y"]))[..., None]; g = g * (1 - 0.8 * low) + (0.24 + 0.22 * patches(m, 0.02, 8)[..., None]) * 0.8 * low; return np.clip(g * np.array([1.06, 0.95, 0.84]) * (0.95 + 0.25 * S(0.05, 0.7, m["y"]))[..., None], 0, 1)
TINTS["wtrunk"] = birch
GLOW["spires"] = lambda m: near(m["h"], 8, 34) * S(0.5, 0.8, m["v"]) * S(0.55, 0.8, m["s"])   # (the fire in the cracks of these stones)
def octs(n): n = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9); return np.round(n * 127).astype(np.int8)
for f in sorted(os.listdir(src)):
    if not f.endswith(".npz") or (only and f[:-4] not in only): continue
    name = f[:-4]; own = f"{RIG}/{f}"; z = np.load(own if os.path.exists(own) else f"{src}/{f}"); more = z
    if name == "wolf":   # (What the chain was made of sinks into the fur.)
        more = z = dict(z); gone = gaussian_filter(worn(look(name)[1])[0].astype(np.float32), 3); t = np.radians(55); mid = np.array([-0.40, 0.95, 0.10]); mid = np.array([np.cos(t) * mid[0] + np.sin(t) * mid[2], mid[1], -np.sin(t) * mid[0] + np.cos(t) * mid[2]])
        for k in ("lo", "mid", "far"): u = np.clip((z[f"{k}_u"] * gone.shape[0]).astype(int), 0, gone.shape[0] - 1); w = np.clip(gone[u[:, 1], u[:, 0]] * 2.2, 0, 1)[:, None]; to = mid - z[f"{k}_p"]; z[f"{k}_p"] = (z[f"{k}_p"] + to / np.linalg.norm(to, axis=1, keepdims=True) * 0.075 * w).astype(np.float32)
    low, high = z["lo_p"].min(0), z["lo_p"].max(0); parts, fine, at = [], [], 0
    def put(a): global at; b = a.tobytes(); b += b"\0" * (-len(b) % 4); parts.append(b); was = at; at += len(b); return was
    for k in (("lo",) if name.startswith("fir") else ("lo", "mid", "far")):
        p = np.clip((z[f"{k}_p"] - low) / (high - low), 0, 1); w = more[f"{k}_w"] if f"{k}_w" in more else np.zeros(len(p)); row = dict(points=len(p), faces=len(z[f"{k}_f"]))
        row["p"] = put(np.round(np.concatenate([p, np.asarray(w)[:, None]], 1) * 65535).astype(np.uint16)); row["n"] = put(np.concatenate([octs(z[f"{k}_n"]), np.zeros((len(p), 1), np.int8)], 1)); row["u"] = put(np.round(np.clip(z[f"{k}_u"], 0, 1) * 65535).astype(np.uint16)); row["f"] = put(z[f"{k}_f"].astype(np.uint16).ravel())
        if f"{k}_b" in more: row["b"] = put(more[f"{k}_b"].astype(np.uint8)); row["s"] = put(more[f"{k}_s"].astype(np.uint8))
        fine.append(row)
    head = dict(low=low.round(5).tolist(), high=high.round(5).tolist(), fine=fine); 
    if "bones" in more: head["bones"] = json.loads(str(more["bones"]))
    t = json.dumps(head, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4); open(f"{out}/{name}.bin", "wb").write(struct.pack("<I", len(t)) + t + b"".join(parts))
    c, m = look(name); c = TINTS[name](c, m) if name in TINTS else c; g = np.clip(GLOW[name](m), 0, 1) if name in GLOW else np.zeros(c.shape[:2]); g = gaussian_filter(g, 1.2)
    Image.fromarray(np.concatenate([np.round(c * 255), (255 - 8 * np.round(127 * g / 8))[..., None]], 2).astype(np.uint8), "RGBA").save(f"{out}/{name}.webp", quality=82, method=6, exact=True, alpha_quality=80)
    n = np.load(f"{src}/{name}-slopes.npy").copy(); n[worn(look(name)[1])[0] if name == "wolf" else torn(look(name)[1]) if name == "hermit" else np.zeros(n.shape[:2], bool)] = [128, 128, 255]; r = np.load(f"{src}/{name}-rough.npy"); Image.fromarray(np.stack([n[..., 0], n[..., 1], r[..., 1]], 2), "RGB").save(f"{out}/{name}-slopes.webp", quality=80, method=6)
    print(name, *(round(os.path.getsize(f"{out}/{name}{e}") / 1024) for e in (".bin", ".webp", "-slopes.webp")), "kB", (high - low).round(2).tolist(), flush=True)
