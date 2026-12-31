"""Packs a ship for the game: how open every corner of it lies and how much of its own lamps falls on it (worked out with rays), then the file src/Game/Space/ships/fleetShips.js reads.
Needs numpy and embreex. The ships of build.py (scripts/space-age/ship-looks) are packed by it too, once `hook(build)` was called: it worked this out with Blender before."""
import json, numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
METRES = 6.4  # of src/runtime/space/shipSizes.js

def shut_in(points, tris, shine, v, n, reach=1.6, rays=72):
    """How open it lies at every corner, 0 to 1, and how much of the ship's own lamps falls on it."""
    scene = rs.EmbreeScene(); TriangleMesh(scene, np.asarray(points, np.float32)[np.asarray(tris)]); v, n = np.asarray(v, float), np.asarray(n, float); n = n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12); shine = np.asarray(shine, float)
    i = np.arange(rays) + .5; a = i * 2.39996; q = np.stack([np.sqrt(i / rays) * np.cos(a), np.sqrt(i / rays) * np.sin(a), np.sqrt(1 - i / rays)], 1); x = np.cross(n, np.where(np.abs(n[:, 2:]) < .9, (0, 0, 1), (1, 0, 0))); x /= np.linalg.norm(x, axis=1)[:, None] + 1e-12; y = np.cross(n, x); s, g = np.zeros(len(v)), np.zeros(len(v)); o = (v + n * .0075 * reach).astype(np.float32)
    for d in q:
        way = (x * d[0] + y * d[1] + n * d[2]).astype(np.float32); r = scene.run(o, way, dists=np.full(len(v), reach, np.float32), query="INTERSECT", output=True); face, far = np.asarray(r["primID"]), np.asarray(r["tfar"]); hit = face >= 0; s += np.where(hit, (np.clip(far, 0, reach) / reach) ** .8, 1); g[hit] += shine[face[hit]]
    return np.stack([s / rays, np.minimum(1, g / rays * 2.5)], 1)
def hook(build): build.shut_in = shut_in

def save(path, parts, table, reach):
    """`parts`: { near, far } of (places in the game's lengths, normals, look (r g b as on a screen, rough, how much of a metal, light of its own), corners, own (5: wears the colour of its owner))."""
    big = max(abs(p[0]).max() for p in parts.values()) * 1.02; data = b""; table = {**table, "big": float(big), "built": True, "parts": {}}
    for name, (v, n, look, t, own) in parts.items():
        light = look[t[:, 0], 5] * (look[t[:, 0], 5] > .3); open_ = shut_in(v, t, light, v, n, reach) if name == "near" else np.tile([1., 0.], (len(v), 1))
        a = np.empty(len(v), [("at", "<i2", 3), ("n", "i1", 3), ("x", "i1"), ("rest", "u1", 8)]); a["at"] = np.round(v / big * 32767); a["n"] = np.round(n * 127); a["x"] = own; a["rest"][:, :6] = np.round(np.clip(look, 0, 1) * 255); a["rest"][:, 6:] = np.round(np.clip(open_, 0, 1) * 255)
        table["parts"][name] = {"at": len(data), "points": len(v), "corners": int(t.size)}; data += a.tobytes() + t.astype("<u4").tobytes()
    head = json.dumps(table).encode(); head += b" " * (-len(head) % 4); open(path, "wb").write(len(head).to_bytes(4, "little") + head + data); print(path.split("/")[-1], {k: (len(p[0]), len(p[3])) for k, p in parts.items()}, round((len(head) + len(data)) / 1e6, 2), "MB")
