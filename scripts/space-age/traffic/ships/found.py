"""Ships put together out of those the game has already (public/space-age/fleet-ships, made from the owner's own models by ship-looks/fleet.py): taken apart, stretched, bent and joined into larger ones, painted anew, on one sheet.
All in metres; x right, y ahead, z up. A piece is { near, far } of (places, normals, where on its picture, faces)."""
import json, math, os, struct, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image; from scipy.ndimage import gaussian_filter, zoom
from scipy.spatial import cKDTree
import pack
HOME = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/space-age/fleet-ships"); METRES = pack.METRES
unit = lambda v: np.asarray(v, float) / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
light_ = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
shown_ = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055)

def read(key):
    """One of them: its two shapes."""
    d = open(f"{HOME}/{key}.bin", "rb").read(); h = struct.unpack("<I", d[:4])[0]; told = json.loads(d[4:4 + h]); out = {}
    for name, o in told["parts"].items():
        n = o["points"]; a = np.frombuffer(d, [("p", "<i2", 3), ("n", "i1", 3), ("own", "u1"), ("uv", "<u2", 2), ("tone", "u1", 3), ("rough", "u1")], n, 4 + h + o["at"]); c = np.frombuffer(d, "<u4", o["corners"], 4 + h + o["at"] + n * 18).reshape(-1, 3).astype(int)
        turn = lambda q: np.stack([q[:, 0], -q[:, 2], q[:, 1]], 1); c = c[a["uv"][c[:, 0], 0] < 65535]; out[name] = (turn(a["p"] / 32767 * told["big"]) * METRES, unit(turn(a["n"] / 127.)), np.abs(a["uv"] / 65000. - (0, 1)), c)
    return out
def pictures(key, size=None):
    """Its pictures as numbers: colour (as light), make (shines, rough, metal), face."""
    out = []
    for name in ("colour", "make", "face"): im = Image.open(f"{HOME}/{key}-{name}.webp").convert("RGB"); im = im.resize((size, size), Image.LANCZOS) if size and im.size[0] != size else im; out.append(np.asarray(im, np.float32) / 255)
    out[0] = light_(out[0]); return out
def tidy(m):
    v, n, uv, f = m; used, back = np.unique(f, return_inverse=True); return v[used], n[used], uv[used], back.reshape(-1, 3)
def cut(piece, keep):
    """What of it lies where `keep(places)` says so."""
    out = {}
    for name, (v, n, uv, f) in piece.items(): out[name] = tidy((v, n, uv, f[keep(v[f].mean(1))]))
    return out
def closed(piece, near, out=.35):
    """Its holes shut with a low dome wherever `near(places)` says that their edge lies where it was cut; `out`: how high, in the hole's own width."""
    done = {}
    for name, (v, n, uv, f) in piece.items():
        _, first, same = np.unique(v.round(3), axis=0, return_index=True, return_inverse=True); same = same.ravel(); g = same[f]; e = np.concatenate([np.stack([g[:, a], g[:, b], f[:, a], f[:, b]], 1) for a, b in ((0, 1), (1, 2), (2, 0))]); there = {(a, b) for a, b in e[:, :2]}; edge = {a: (b, i) for a, b, i, _ in e if (b, a) not in there}; V, N, U, T, at = [v], [n], [uv], [f], len(v)
        while edge:
            a = next(iter(edge)); ring = []
            while a in edge: b, i = edge.pop(a); ring.append(i); a = b
            p = v[ring]
            if len(ring) < 5 or not near(p).mean() > .6: continue
            m = p.mean(0); w = np.cross(p - m, np.roll(p, -1, 0) - m).sum(0); w = -unit(w); wide = np.linalg.norm(p - m, axis=1).mean(); k = len(ring); rows = [(math.cos(q), math.sin(q)) for q in np.linspace(0, 1.5707, 6)]; rings = [p]; [rings.append((np.roll(rings[-1], 2, 0) + np.roll(rings[-1], 1, 0) + rings[-1] + np.roll(rings[-1], -1, 0) + np.roll(rings[-1], -2, 0)) / 5) for _ in rows[1:]]; q = np.concatenate([m + (o - m) * c + w * wide * out * s for o, (c, s) in zip(rings, rows)]); back = np.concatenate([unit((p - m) * c * out + w * wide * (s + .15)) for c, s in rows]); g = np.arange(6 * k).reshape(6, k) + at; r = np.roll(g, -1, 1); V.append(q); N.append(back); flat = np.cross(w, unit(p[0] - m)); U.append(np.clip(uv[ring[0]] + np.stack([(q - m) @ unit(p[0] - m), (q - m) @ flat], 1) / wide * .006, 0, 1)); T += [np.stack([r[:-1], g[:-1], g[1:]], -1).reshape(-1, 3), np.stack([r[:-1], g[1:], r[1:]], -1).reshape(-1, 3)]; at += 6 * k
        done[name] = (np.concatenate(V), np.concatenate(N), np.concatenate(U), np.concatenate(T))
    return done
def finer(piece, times=1):
    """Every face of its near shape in four, bent round as its normals say."""
    v, n, uv, f = piece["near"]
    for _ in range(times):
        e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); one, back = np.unique(e, axis=0, return_inverse=True); back = back.reshape(3, -1).T + len(v); a, b = one[:, 0], one[:, 1]; m = (v[a] + v[b]) / 2
        # (Halfway between where the two of them would have it lie.)
        pa, pb = m - n[a] * ((m - v[a]) * n[a]).sum(1)[:, None], m - n[b] * ((m - v[b]) * n[b]).sum(1)[:, None]; m = m + ((pa + pb) / 2 - m) * .55
        v, n, uv = np.concatenate([v, m]), np.concatenate([n, unit(n[a] + n[b])]), np.concatenate([uv, (uv[a] + uv[b]) / 2]); f = np.concatenate([np.stack([f[:, 0], back[:, 0], back[:, 2]], 1), np.stack([back[:, 0], f[:, 1], back[:, 1]], 1), np.stack([back[:, 2], back[:, 1], f[:, 2]], 1), back])
    return {**piece, "near": (v, n, uv, f)}
def bent(piece, way):
    """`way(places)` says where each of its places goes; its normals go with it."""
    out = {}
    for name, (v, n, uv, f) in piece.items():
        e = .02 * max(1, np.abs(v).max() / 50); x = unit(np.cross(n, np.where(np.abs(n[:, 2:]) < .9, (0, 0, 1), (1, 0, 0)))); y = np.cross(n, x); p = way(v); k = np.cross(way(v + x * e) - way(v - x * e), way(v + y * e) - way(v - y * e)); out[name] = (p, unit(k), uv, f)
    return out
def turned(rx=0, ry=0, rz=0):
    """Round x (its nose up), then y (over to its right), then z (its nose to the left), in degrees."""
    a, b, c = np.radians([rx, ry, rz]); X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X
def put(piece, at=(0, 0, 0), size=1, turn=(0, 0, 0), about=(0, 0, 0)):
    M = turned(*turn) @ np.diag(np.broadcast_to(np.asarray(size, float), 3)); N = np.linalg.inv(M).T; return {name: ((v - about) @ M.T + at, unit(n @ N.T), uv, f if np.linalg.det(M) > 0 else f[:, ::-1]) for name, (v, n, uv, f) in piece.items()}
mirror = lambda piece: {name: (v * (-1, 1, 1), n * (-1, 1, 1), uv, f[:, ::-1]) for name, (v, n, uv, f) in piece.items()}
def both(piece): return joined([piece, mirror(piece)])
def joined(pieces):
    out = {}
    for name in ("near", "far"):
        at, rows = 0, [[], [], [], []]
        for piece in pieces:
            if name not in piece or not len(piece[name][3]): continue
            v, n, uv, f = piece[name]; rows[0].append(v); rows[1].append(n); rows[2].append(uv); rows[3].append(f + at); at += len(v)
        out[name] = tuple(np.concatenate(r) for r in rows)
    return out
def on_sheet(piece, spot):
    """Its picture lies at `spot` (left, top, wide, high) of the sheet, 0 to 1."""
    x, y, w, h = spot; return {name: (v, n, np.stack([x + uv[:, 0] * w, y + uv[:, 1] * h], 1), f) for name, (v, n, uv, f) in piece.items()}
def tube(line, size, spot, along=1.0, round_=2, nu=20, nv=60, rough_=None, far=True, keen=2.0, upright=False):
    """A body along a bent line, in one of the stuffs of the sheet (`spot`), which lies on it to and fro: `size(t)` how wide and high it is there (halves), `rough_(places, normals)`: how far out each place is pushed; `keen`: 2 is round, less has an edge on either side; `upright`: the stuff runs from above to below along it."""
    from scipy.interpolate import CubicSpline
    p = np.asarray(line, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); f = CubicSpline(d / d[-1], p) if len(p) > 2 else (lambda t: p[0] + np.multiply.outer(t, p[1] - p[0])); x, y, w, h = spot; there = lambda t: 1 - np.abs((t % 2) - 1); bow = lambda q: np.sign(q) * np.abs(q) ** (2 / keen); out = {}
    for name, k in (("near", 1), ("far", 4)):
        if name == "far" and not far: continue
        a_, b_ = max(5, nu // (k if k == 1 else 3)), max(3, nv // k); t = np.linspace(0, 1, b_ + 1); u = np.linspace(0, 1, a_ + 1); c = f(t); way = unit(f(np.minimum(1, t + .005)) - f(np.maximum(0, t - .005))); top = unit(np.array([0, 0, 1.]) - way * way[:, 2:3] + np.array([1e-6, 0, 0])); side = np.cross(way, top); s = np.array([size(q) for q in t], float); q = c[:, None] + side[:, None] * (bow(np.cos(u * 6.28318))[None, :, None] * s[:, 0][:, None, None]) + top[:, None] * (bow(np.sin(u * 6.28318))[None, :, None] * s[:, 1][:, None, None])
        g = np.arange((b_ + 1) * (a_ + 1)).reshape(b_ + 1, a_ + 1); T = np.concatenate([np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:]], -1).reshape(-1, 3), np.stack([g[:-1, :-1], g[1:, 1:], g[1:, :-1]], -1).reshape(-1, 3)]); v = q.reshape(-1, 3); e, g = there(np.repeat(t[:, None], a_ + 1, 1) * d[-1] * along), there(np.repeat(u[None], b_ + 1, 0) * round_); e, g = (g, e) if upright else (e, g); uv = np.stack([x + w * (.01 + .98 * e), y + h * (.01 + .98 * g)], -1).reshape(-1, 2)
        def normals(v): n = np.zeros_like(v); w_ = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]); [np.add.at(n, T[:, k_], w_) for k_ in range(3)]; n = n.reshape(b_ + 1, a_ + 1, 3); e = n[:, 0] + n[:, -1]; n[:, 0] = n[:, -1] = e; return unit(n.reshape(-1, 3))
        n = normals(v); o = np.repeat(c, a_ + 1, 0); T = T if ((v - o) * n).sum() > 0 else T[:, ::-1]; n = normals(v)
        if rough_ is not None: v = v + n * rough_(v, n)[:, None]; n = normals(v)
        out[name] = (v, n, uv, T)
    return out
BERTHS = ((-96, -1), (-32, 1), (32, -1), (96, 1))
def quay(tower, berth):
    """A tower that stands (`tower`: pieces, up is z), and at each of the four places where a ship ties up what holds it (`berth(n)`: pieces for one that lies along x, 32 m to the front of the tower, its middle at 0; they keep below -17 there)."""
    return joined([*tower, *(put(joined(berth(n)), (0, 0, z), 1, (0, 0, 0 if s > 0 else 180)) for n, (z, s) in enumerate(BERTHS))])
def save_quay(key, whole, sheet, out, tint, reach=16):
    v = whole["near"][0]; save(key, whole, sheet, np.ptp(v[:, 2]), out, folder=out, reach=reach, lights=[(0, s * 34, z - 19, 8, tint) for z, s in BERTHS], glow=1.2)
def noise(p, scale, octaves=4, seed=0):
    import hullwork; return hullwork.cloudy(np.asarray(p, float), scale, octaves, seed)
def faced(high, deep):
    """How a picture of heights faces, and how shut in it lies: the third picture. `high` 0 to 1, `deep`: how many points of the picture that is."""
    gx, gy = np.gradient(high * deep, axis=1), np.gradient(high * deep, axis=0); z = np.sqrt(1 + gx ** 2 + gy ** 2); wide = sum(gaussian_filter(high, s) for s in (3, 9, 24)) / 3; return np.stack([.5 - .5 * gx / z, .5 + .5 * gy / z, np.clip(1 - (wide - high) * 2.6, .15, 1)], -1)

def save(key, piece, sheet, metres, out, engines=(), tint=(1, .3, .1), lights=(), reach=12, folder=None, quality=84, **more):
    """Writes it: `sheet` is the three pictures, `piece` lies on them."""
    folder = folder or HOME; big = max(np.abs(p[0]).max() for p in piece.values()) / METRES * 1.02; data = b""; table = {"long": metres / METRES, "big": float(big), "glow": 1.6, "bare": True, "smooth": True, "shut": True, "engines": [{"at": [round(x / METRES, 4), round(z / METRES, 4), round(-y / METRES, 4)], "r": round(r / METRES, 4), "tint": list(tint)} for x, y, z, r in engines], "lamps": [], "lights": [{"at": [round(x / METRES, 4), round(z / METRES, 4), round(-y / METRES, 4)], "r": round(r / METRES, 4), "tint": list(t)} for x, y, z, r, t in lights], **more, "parts": {}}
    turn = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)
    near = piece["near"]; glow = sheet[1][..., 0]; H, W = glow.shape; mid = near[2][near[3]].mean(1); shine = glow[np.clip((mid[:, 1] * H).astype(int), 0, H - 1), np.clip((mid[:, 0] * W).astype(int), 0, W - 1)]; open_ = pack.shut_in(near[0], near[3], shine, near[0], near[1], reach); tree = cKDTree(near[0])
    for name, (v, n, uv, f) in piece.items():
        o = open_ if name == "near" else open_[tree.query(v)[1]]; a = np.empty(len(v), [("p", "<i2", 3), ("n", "i1", 3), ("own", "u1"), ("uv", "<u2", 2), ("tone", "u1", 3), ("rough", "u1")]); a["p"] = np.round(turn(v) / METRES / big * 32767); a["n"] = np.round(turn(n) * 127); a["own"] = 0; a["uv"] = np.round(np.abs(np.clip(uv, 0, 1) - (0, 1)) * 65000); a["tone"] = np.round(255 * np.stack([o[:, 0], o[:, 1], o[:, 0]], 1)); a["rough"] = 128
        table["parts"][name] = {"at": len(data), "points": len(v), "corners": int(f.size)}; data += a.tobytes() + f.astype("<u4").tobytes()
    head = json.dumps(table).encode(); head += b" " * (-len(head) % 4); open(f"{folder}/{key}.bin", "wb").write(len(head).to_bytes(4, "little") + head + data); total = len(data)
    for name, im in zip(("colour", "make", "face"), sheet): im = shown_(np.clip(im, 0, 1)) if name == "colour" else im; path = f"{folder}/{key}-{name}.webp"; Image.fromarray(np.round(np.clip(im, 0, 1) * 255).astype(np.uint8)).save(path, quality=quality + (4 if name == "face" else 0), method=6); total += os.path.getsize(path)
    v = near[0]; print(key, "half", np.round(np.abs(v).max(0)[[0, 2, 1]] / METRES, 2), {k: len(p[3]) for k, p in piece.items()}, W, H, round(total / 1e6, 2), "MB")
