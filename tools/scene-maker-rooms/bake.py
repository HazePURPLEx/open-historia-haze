"""Makes the furniture and the rooms the scene maker loads.   python3 bake.py [piece or room ...]   (nothing: all of them)
What is not made here (the bed, the rugs, the coffee table, the plant, the lamp, the walls of the living room and the bedroom) is carried over from the files as they are.
Needs numpy, Pillow and gcc. About ten minutes on two cores, nearly all of it the light of the two new rooms (RAYS=16 for a rough look; KEEP=1 leaves the light of the rooms as it is and makes only what is fixed to their walls). Writes rooms.bin, rooms.json, art.webp, tile.webp, light-cafe.webp, light-office.webp."""
import ctypes, gzip, json, os, subprocess, sys, numpy as np
from pathlib import Path
from PIL import Image
import art, pieces
from kit import Mesh, rgb
HERE = Path(__file__).parent; OUT = HERE / "../../public/scene-maker/assets"; SO = Path("/tmp/scene-maker-rooms-bake.so")
if not SO.exists() or SO.stat().st_mtime < (HERE / "bake.c").stat().st_mtime: subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-shared", "-fPIC", str(HERE / "bake.c"), "-o", str(SO), "-lm"], check=True)
C = ctypes.CDLL(str(SO)); C.tree.restype = ctypes.c_void_p; f32 = lambda a: np.ascontiguousarray(a, np.float32); ptr = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); LIN = lambda c: (np.asarray(c, float) / 255) ** 2.2
unzip = lambda b: gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b
def tree(tri): t = f32(tri.reshape(-1, 9)); return ctypes.c_void_p(C.tree(ptr(t), len(t)))
def openness(tri, p, n, rays=128, far=1.1): t = tree(tri); p, n, o = f32(p), f32(n), np.zeros(len(p), np.float32); C.open_(t, ptr(p), ptr(n), len(p), rays, ctypes.c_float(far), ptr(o)); C.fell(t); return o
soup = lambda b, skip=("glass", "bulb"): np.concatenate([b["p"][i] for k, i in b["groups"] if k not in skip]).reshape(-1, 3, 3)
ground = lambda y=0, R=4: np.array([[[-R, y, -R], [-R, y, R], [R, y, R]], [[-R, y, -R], [R, y, R], [R, y, -R]]], float)

def shaded(b, walls=None):
    """The shade each corner has of its own: near things, the floor, and the walls where it is fixed to them."""
    s = np.concatenate([soup(b, ("glass", "bulb", "shade")), ground() if walls is None else walls]); o = openness(s, b["p"] + b["n"] * 1e-3, b["n"]); return np.clip(o ** 1.3 * 1.06, .06, 1)
def under(b):
    """The soft dark on the floor beneath a piece."""
    lo, hi = b["p"].min(0), b["p"].max(0); low = soup(b)[soup(b)[:, :, 1].min(1) < 1.2]; pad = .45; x0, x1, z0, z1 = lo[0] - pad, hi[0] + pad, lo[2] - pad, hi[2] + pad; w = 64; h = max(8, round(w * (z1 - z0) / (x1 - x0))); X, Z = np.meshgrid(x0 + (np.arange(w) + .5) / w * (x1 - x0), z1 - (np.arange(h) + .5) / h * (z1 - z0)); X, Z = X[::-1], Z[::-1]
    p = np.stack([X, np.full_like(X, .002), Z], 2).reshape(-1, 3); o = openness(low, p, np.tile([0, 1., 0], (len(p), 1)), 256, .9); dark = np.clip((1 - o) * 1.25, 0, 1) ** 1.15; return dict(w=w, h=h, box=[round(float(v), 3) for v in (x0, x1, z0, z1)], data=(dark.reshape(h, w) * 255).astype(np.uint8))

class File:
    def __init__(self): self.parts, self.n = [], 0
    def put(self, raw): self.parts.append(raw + b"\0" * (-len(raw) % 4)); at = self.n; self.n += len(self.parts[-1]); return at
def write(F, b, shade, light=None, blob=None):
    p = b["p"]; lo = p.min(0); size = float((p.max(0) - lo).max()); n = len(p); I = [(k, i) for k, i in b["groups"]]; wide = n > 65535; pack = lambda a, t, w: np.concatenate([a, np.zeros((n, w - a.shape[1]))], 1).astype(t).tobytes()
    d = dict(lo=[round(float(v), 5) for v in lo], size=round(size, 5), n=n, i=int(sum(i.size for _, i in I)), wide=wide); d["p"] = F.put(pack(np.round((p - np.array(d["lo"])) / d["size"] * 65535).clip(0, 65535), np.uint16, 4)); d["nn"] = F.put(pack(np.round(b["n"] * 127), np.int8, 4)); uv = b["uv"]; g = np.zeros(n, bool)
    for k, i in I: g[i.ravel()] |= k in ("art", "screen")
    d["u"] = F.put(np.round(np.where(g[:, None], uv, np.clip(uv / 8, -1, 1)) * 32767).astype(np.int16).tobytes()); d["c"] = F.put(np.concatenate([b["c"], np.round(shade * 255)[:, None]], 1).clip(0, 255).astype(np.uint8).tobytes()); d["l"] = None if light is None else F.put(np.round(light * 65535).astype(np.uint16).tobytes()); d["idx"] = F.put(np.concatenate([i.ravel() for _, i in I]).astype(np.uint32 if wide else np.uint16).tobytes()); at = 0; d["groups"] = []
    for k, i in I: d["groups"].append([k, at, int(i.size)]); at += i.size
    if blob is not None or light is None: d["blob"] = None if blob is None else dict(w=blob["w"], h=blob["h"], box=blob["box"], at=F.put(blob["data"].tobytes()))
    hi = p.max(0); d["box"] = [round(float(v), 3) for v in (lo[0], hi[0], lo[2], hi[2], lo[1], hi[1])]; return d

# --- The two new rooms' own walls ---------------------------------------------------------------------------------------------------------------
X, B, Z, H = 3.4, -2.6, 3.6, 2.75
def walls(half, low, high, wall="#ffffff", accent=None, floor="floor", ceil="#ffffff", floorc="#ffffff"):
    """[corners (a b c d, from the bottom left as it is seen), kind, colour]"""
    a = accent or {}; q = [([[-X, 0, Z], [X, 0, Z], [X, 0, B], [-X, 0, B]], floor, floorc), ([[-X, H, B], [X, H, B], [X, H, Z], [-X, H, Z]], "wall", ceil), ([[-X, 0, Z], [-X, 0, B], [-X, H, B], [-X, H, Z]], "wall", a.get("left", wall)), ([[X, 0, B], [X, 0, Z], [X, H, Z], [X, H, B]], "wall", a.get("right", wall)), ([[X, 0, Z], [-X, 0, Z], [-X, H, Z], [X, H, Z]], "wall", a.get("back", wall))]
    f = a.get("window", wall); q += [([[-X, 0, B], [-half, 0, B], [-half, H, B], [-X, H, B]], "wall", f), ([[half, 0, B], [X, 0, B], [X, H, B], [half, H, B]], "wall", f), ([[-half, 0, B], [half, 0, B], [half, low, B], [-half, low, B]], "wall", f), ([[-half, high, B], [half, high, B], [half, H, B], [-half, H, B]], "wall", f)]; O = B - .14
    q += [([[-half, low, B], [half, low, B], [half, low, O], [-half, low, O]], "wall", f), ([[-half, high, O], [half, high, O], [half, high, B], [-half, high, B]], "wall", f), ([[-half, low, B], [-half, low, O], [-half, high, O], [-half, high, B]], "wall", f), ([[half, low, O], [half, low, B], [half, high, B], [half, high, O]], "wall", f)]; return q
def laid(quads, S=512):
    """Where each wall stands on the picture of the light, once as it is and once bare, as nothing stood there: what is fixed to a wall takes its light from the second."""
    x, y, tall, rect = 2, 2, 0, []
    for px, (q, *_) in [(30, q) for q in quads] + [(8, q) for q in quads]:
        q = np.array(q, float); w, h = max(4, round(np.linalg.norm(q[1] - q[0]) * px)), max(4, round(np.linalg.norm(q[3] - q[0]) * px))
        if x + w + 2 > S: x, y, tall = 2, y + tall + 4, 0
        rect.append((x, y, w, h)); x += w + 4; tall = max(tall, h)
    assert y + tall < S, y + tall; return rect
def bare_walls(quads, S=512):
    return [(np.array(q, float), np.array([[x, S - y], [x + w, S - y], [x + w, S - y - h], [x, S - y - h]]) / S) for (q, *_), (x, y, w, h) in zip(quads, laid(quads, S)[len(quads):])]
def room(name, quads, lamps, fixed, sky, albedo, rays=900):
    """Light worked out on every wall, floor and ceiling, with what is fixed to them standing in it."""
    S = 512; rect = laid(quads, S); T = bare =  np.concatenate([[np.array(q)[[0, 1, 2]], np.array(q)[[0, 2, 3]]] for q, *_ in quads]); col = np.repeat([LIN(albedo.get(k, [255] * 3)) * LIN(rgb(c)) for _, k, c in quads], 2, 0); emit = np.zeros_like(col)
    for k, i in fixed["groups"]:
        if k == "glass": continue
        i = i[fixed["p"][i][:, :, 1].min(1) < 2.7]; t = fixed["p"][i]; T = np.concatenate([T, t]); col = np.concatenate([col, LIN(fixed["c"][i[:, 0]]) * (.8 if k != "metal" else .5)]); emit = np.concatenate([emit, np.zeros((len(t), 3))])
    N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12); t, t0 = tree(T), tree(bare); im = np.zeros((S, S, 3), np.float32); have = np.zeros((S, S), bool); L = f32(np.array(lamps, float).reshape(-1, 7))
    for j, ((q, *_), (x, y, w, h)) in enumerate(zip([*quads, *quads], rect)):
        if j == len(quads): t, t0 = t0, t
        q = np.array(q, float); u, v = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h); p = q[0] + u[..., None] * (q[1] - q[0]) + v[..., None] * (q[3] - q[0]); n = np.cross(q[1] - q[0], q[3] - q[0]); n /= np.linalg.norm(n); p = f32(p.reshape(-1, 3)); o = np.zeros_like(p); nn = f32(np.tile(n, (len(p), 1)))
        C.light(t, ptr(f32(col)), ptr(f32(emit)), ptr(f32(N)), ptr(L), len(L), ptr(f32(sky)), ptr(p), ptr(nn), len(p), rays, 3, ptr(o)); im[y:y + h, x:x + w] = smooth(o.reshape(h, w, 3)); have[y:y + h, x:x + w] = True
    C.fell(t); C.fell(t0); grown = im.copy()
    for _ in range(3):   # (past the edge of each, so that nothing dark bleeds in)
        k = np.pad(have, 1); s, c = np.zeros_like(im), np.zeros(im.shape[:2]); g = np.pad(grown, ((1, 1), (1, 1), (0, 0)))
        for dy in (0, 1, 2):
            for dx in (0, 1, 2): m = k[dy:dy + S, dx:dx + S]; s += g[dy:dy + S, dx:dx + S] * m[..., None]; c += m
        new = ~have & (c > 0); grown[new] = s[new] / c[new][:, None]; have = have | new
    out = grown / .8; top = float(np.percentile(out[have], 99.7)); a = np.clip(out / top, 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055); Image.fromarray((a * 255 + .5).astype(np.uint8)).save(OUT / f"light-{name}.webp", quality=92, method=6)
    m = Mesh(); l = []; 
    for (q, k, c), (x, y, w, h) in zip(quads, rect): q = np.array(q, float); a, b = (2, 1) if abs(q[0][0] - q[2][0]) < 1e-6 else (0, 1); b = 2 if abs(q[0][1] - q[2][1]) < 1e-6 else b; m.add(q, [[0, 1, 2, 3]], k, c, np.stack([q[:, a], q[:, b]], 1)); l.append([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])
    l = np.concatenate(l).astype(float) / S; l[:, 1] = 1 - l[:, 1]; V, F, UV, K = np.concatenate(m.v), np.concatenate(m.f), np.concatenate(m.uv), np.array(m.k); nn = np.cross(V[F[::2, 1]] - V[F[::2, 0]], V[F[::2, 2]] - V[F[::2, 0]]); nn /= np.linalg.norm(nn, axis=1, keepdims=True); names = [k for k in ("wall", *albedo) if k in K]
    for (q, k, c), (x, y, w, h) in zip(quads[:5], rect): print("  ", name, k, "mean", out[y:y + h, x:x + w].mean((0, 1)).round(2), "max", out[y:y + h, x:x + w].max().round(2))
    return dict(p=V, n=np.repeat(nn, 4, 0), uv=UV, c=np.concatenate(m.c), groups=[(k, F[K == k]) for k in names]), l, top, bare_walls(quads, S)
def behind(p, quads, n=None, hole=None):
    """Where on the picture of the light the wall nearest each point is. quads: [(corners, their places on the picture)]. `n`: which way each point looks, where a wall that looks another way isn't to be taken; `hole`: the window with round corners, how far they are round last."""
    best, uv = np.full(len(p), 1e9), np.zeros((len(p), 2))
    # (The filled corners of a window with round ones lie between two walls: all of a corner takes its light from the one below or above, or a crease shows where one gives way to the next.)
    fill = np.zeros(len(p), bool)
    if hole: half, low, high, r = hole; fill = (np.abs(p[:, 2] + 2.6) < .1) & (np.abs(p[:, 0]) < half + .06) & (((p[:, 1] > high - r - .0015) & (p[:, 1] < high + .06)) | ((p[:, 1] < low + r + .0015) & (p[:, 1] > low - .06))) & ~((np.abs(p[:, 2] + 2.599) < 1e-4) & (n[:, 2] < .5))
    for q, l in quads:
        a, b = q[1] - q[0], q[3] - q[0]; d = p - q[0]; u, v = d @ a / (a @ a), d @ b / (b @ b); cu, cv = u.clip(.01, .99), v.clip(.01, .99); far = np.linalg.norm(p - (q[0] + cu[:, None] * a + cv[:, None] * b), axis=1)
        if n is not None: way = np.cross(a, b); far = far + .4 * (1 - n @ (way / np.linalg.norm(way))) * (min(np.linalg.norm(a), np.linalg.norm(b)) < .3)
        far = np.where(fill & (not (np.ptp(q[:, 2]) < .01 and q[:, 0].min() < 0 < q[:, 0].max())), 1e6, far)
        m = far < best - 1e-6; best[m] = far[m]; uv[m] = (l[0] + cu[:, None] * (l[1] - l[0]) + cv[:, None] * (l[3] - l[0]))[m]
    return uv
def kept_walls(d, raw):
    """The walls of a room carried over, read back from the file."""
    n = d["n"]; p = np.frombuffer(raw, np.uint16, n * 4, d["p"]).reshape(-1, 4)[:, :3] / 65535 * d["size"] + d["lo"]; l = np.frombuffer(raw, np.uint16, n * 2, d["l"]).reshape(-1, 2) / 65535; i = np.frombuffer(raw, np.uint32 if d["wide"] else np.uint16, d["i"], d["idx"]); out = []
    for k, a, c in d["groups"]:
        if k == "wall":
            for t in i[a:a + c].reshape(-1, 6): v = [t[0], t[1], t[2], next(x for x in t[3:] if x not in t[:3])]; out.append((p[v], l[v]))
    return out
def smooth(a, r=2.2):
    k = np.exp(-(np.arange(-6, 7) / r) ** 2 / 2); k /= k.sum()
    for ax in (0, 1): a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 6, "edge"), k, "valid"), ax, a)
    return a

def tile(path):
    """The café's floor: small six-sided tiles, a flower of dark ones here and there."""
    from PIL import ImageDraw
    W, HH = 1040, 900; n = 13; w = W / n; h = w * 2 / 3 ** .5; rows = 10; im = Image.new("RGB", (W * 2, int(h * .75 * rows * 2)), "#8b8378"); d = ImageDraw.Draw(im); r = np.random.default_rng(1); dark = {(6, 4), (5, 4), (7, 4), (5, 5), (6, 5), (5, 3), (6, 3), (12, 9), (11, 9), (0, 9), (11, 8), (12, 8), (11, 0), (12, 0)}
    for j in range(-1, rows + 1):
        for i in range(-1, n + 1):
            k = (i % n, j % rows); s = np.random.default_rng(k[0] * 100 + k[1]).uniform(-7, 7); c = np.array([58, 70, 66] if k in dark and k not in ((6, 4), (12, 9)) else [222, 214, 199]) + s; x, y = (i + .5 + (j % 2) * .5) * w * 2, (j + .5) * h * .75 * 2; d.polygon([(x + (w - 3.2) / 3 ** .5 * 2 * np.sin(a), y + (w - 3.2) / 3 ** .5 * 2 * np.cos(a)) for a in np.arange(6) * np.pi / 3], fill=tuple(int(v) for v in c))
    im.resize((1024, 1024), Image.LANCZOS).save(path, quality=88, method=6); return W / (h * .75 * rows)

ROOMS = {
    "cafe": dict(window=[2.45, .55, 2.40, -2.72], quads=lambda: walls(2.45, .55, 2.40, "#ddd0b8", {"left": "#c9b79c"}, "tile", "#efe8da"), lamps=[[.0, 1.80, -1.45, 0.60, .40, .23, .07], [2.15, 1.80, .55, 0.60, .40, .23, .07], [-2.45, 2.55, -.9, .40, .29, .19, .06], [-2.45, 2.55, .7, .40, .29, .19, .06], [.2, 2.60, 2.1, .60, .46, .32, .06]], sky=[.012, .016, .030], albedo=dict(tile=[205, 197, 183]), rays=160),
    "office": dict(window=[2.75, .85, 2.40, -2.72], quads=lambda: walls(2.75, .85, 2.40, "#e4e4df", {"left": "#8b9aa3"}, "carpet", "#f3f3ef", "#7c8489"), lamps=[[x + dx, 2.62, z + dz, .165, .166, .162, .13] for x, z in pieces.PANELS for dx in (-.14, .14) for dz in (-.14, .14)], sky=[.012, .016, .030], albedo=dict(carpet=[235, 235, 235]), rays=160),
    # Away from the Earth. It is day outside, whichever world that is: a little plain light comes in, and the window itself is lit by what is there.
    "dome": dict(round=0.42, window=[*pieces.DOME.values(), -2.72], quads=lambda: walls(*pieces.DOME.values(), "#ddd7ca", {"left": "#b99b82"}, "floor", "#eeebe2", "#d8c4a6"), lamps=[[.62 * np.cos(a), 2.66, -.35 + .62 * np.sin(a), .34, .27, .19, .05] for a in np.arange(8) * np.pi / 4] + [[-3.12, y, z, .035, .034, .028, .03] for y in (.72, 1.22, 1.78) for z in (1.95, 2.7)], sky=[.16, .15, .14], albedo=dict(floor=[150, 105, 72]), rays=160, facing=True),
    "domebar": dict(round=0.42, window=[*pieces.DOME.values(), -2.72], quads=lambda: walls(*pieces.DOME.values(), "#cdbfa6", {"left": "#a8876b"}, "tile", "#e2d8c4"), lamps=[[.0, 1.80, -1.45, 0.60, .40, .23, .07], [2.15, 1.80, .55, 0.60, .40, .23, .07], [-2.45, 2.55, -.9, .40, .29, .19, .06], [-2.45, 2.55, .7, .40, .29, .19, .06], [.2, 2.60, 2.1, .60, .46, .32, .06]], sky=[.14, .13, .12], albedo=dict(tile=[205, 197, 183]), rays=160, facing=True),
    # Aboard a ship: nothing comes in but the lamps.
    "cabin": dict(round=0.52, window=[*pieces.CABIN.values(), -2.72], quads=lambda: walls(*pieces.CABIN.values(), "#c9cbc7", {"left": "#5d7078"}, "carpet", "#d9dad6", "#5b5f63"), lamps=[[x, 2.66, z, .30, .255, .20, .05] for x in (-1.9, 1.9) for z in (-1.7, -.5, .7, 1.9, 3.0)], sky=[.02, .022, .028], albedo=dict(carpet=[235, 235, 235]), rays=160, facing=True),
    "bridge": dict(round=0.34, window=[*pieces.BRIDGE.values(), -2.72], quads=lambda: walls(*pieces.BRIDGE.values(), "#8f979a", {}, "carpet", "#8d9496", "#3d4347"), lamps=[[x, 2.66, z, .52, .47, .40, .05] for z in (-1.7, .2, 2.1) for x in (-1.9, -.65, .65, 1.9)], sky=[.02, .022, .028], albedo=dict(carpet=[235, 235, 235]), rays=160, facing=True),
}
def main(only):
    at, used = art.paint(OUT / "art.webp"); pieces.CELLS.update(at); tile(OUT / "tile.webp"); was, raw = json.loads((OUT / "rooms.json").read_text()), unzip((OUT / "rooms.bin").read_bytes()); F, meta = File(), dict(pieces={}, rooms={}, fixed={}, kinds=[])
    def carry(d):
        d = dict(d); size = dict(p=8 * d["n"], nn=4 * d["n"], u=4 * d["n"], c=4 * d["n"], l=4 * d["n"], idx=(4 if d["wide"] else 2) * d["i"])
        for k, s in size.items():
            if d.get(k) is not None: d[k] = F.put(raw[d[k]:d[k] + s])
        if d.get("blob"): b = dict(d["blob"]); b["at"] = F.put(raw[b["at"]:b["at"] + b["w"] * b["h"]]); d["blob"] = b
        return d
    for name in list(dict.fromkeys([*was["pieces"], *pieces.MADE])):
        if name in pieces.MADE and (not only or name in only or name not in was["pieces"]): b = pieces.MADE[name]().baked(); meta["pieces"][name] = write(F, b, shaded(b), blob=None if name == "hanging" else under(b)); meta["pieces"][name].update({"loose": pieces.LOOSE[name]} if name in pieces.LOOSE else {}); print(name, len(b["p"]), sum(len(i) for _, i in b["groups"]))
        else: meta["pieces"][name] = carry(was["pieces"][name])
        b_ = meta["pieces"][name]["box"]; meta["pieces"][name]["box"] = [*sorted(b_[:2]), *sorted(b_[2:4]), *sorted(b_[4:])]   # (some were written front edge first)
    for name in ("living", "bedroom", *ROOMS):
        R = ROOMS.get(name); fresh = not only or name in only or name not in was.get("fixed", {}); b = None
        if fresh:
            b = pieces.FIXED[name]().baked(); box_ = np.concatenate([[np.array(q)[[0, 1, 2]], np.array(q)[[0, 2, 3]]] for q, *_ in walls(*{"living": (2.25, .1, 2.42), "bedroom": (1.55, .86, 2.3)}.get(name) or R["window"][:3])])
            if R and not os.environ.get("KEEP"): s, l, top, lit = room(name, R["quads"](), R["lamps"], b, R["sky"], R["albedo"], int(os.environ.get("RAYS", R["rays"]))); d = write(F, s, np.ones(len(s["p"])), l); d["top"], d["window"] = round(top, 4), R["window"]
            else: d, lit = carry(was["rooms"][name]), bare_walls(R["quads"]()) if R else kept_walls(was["rooms"][name], raw)
            meta["rooms"][name] = d; meta["fixed"][name] = write(F, b, shaded(b, box_), behind(b["p"], lit, b["n"] if R and R.get("facing") else None, [*R["window"][:3], R["round"]] if R and R.get("round") else None)); print("fixed", name, len(b["p"]), sum(len(i) for _, i in b["groups"]))
        else: meta["fixed"][name], meta["rooms"][name] = carry(was["fixed"][name]), carry(was["rooms"][name])
    meta["kinds"] = sorted({g[0] for d in [*meta["pieces"].values(), *meta["rooms"].values(), *meta["fixed"].values()] for g in d["groups"]}); (OUT / "rooms.bin").write_bytes(gzip.compress(b"".join(F.parts), 9, mtime=0)); (OUT / "rooms.json").write_text(json.dumps(meta, separators=(",", ":"))); print("rooms.bin", F.n)
if __name__ == "__main__": main(sys.argv[1:])
