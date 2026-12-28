"""Quick plain drawings of the three bodies side by side. python shapes.py <out.jpg> <all|a|b|c> <w> <h> <samples> [turn]"""
import sys, numpy as np; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from film import *
out, view, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); turn = float(sys.argv[6]) if len(sys.argv) > 6 else 0.32; begin(w, h, much); fog = (0.1, 0.1, 0.1)
KINDS = [((0.055, 0.057, 0.060), 0.92, 0.36, (0, 0, 0), 1), ((0.020, 0.019, 0.018), 0.85, 0.46, (0, 0, 0), 0), ((0.075, 0.056, 0.036), 1.0, 0.36, (0, 0, 0), 0), ((0.004, 0.0045, 0.005), 0.0, 0.05, (0, 0, 0), 0), ((0.9, 0.6, 0.3), 0, 0.5, (15, 9.6, 5), 0), ((0.5, 0.3, 0.12), 0, 0.5, (1.6, 1.0, 0.5), 0)]
def looks(kind, edge, paint, how): k = np.array([[*c, m, r, *g, f] for c, m, r, g, f in KINDS], np.float32)[np.clip(kind, 0, 5)]; o = np.ones((len(kind), 1)); return np.hstack([k[:, :3], paint[:, 3:4]]), np.hstack([k[:, 3:5], edge[:, None] / 0.99, k[:, 8:9]]), np.hstack([k[:, 5:8], o]), np.hstack([paint[:, :3], o])
mat = armour("plate", fog, (0, 0), 1.0, grain=0.55, lamps=(1.5, 1.0, 0.5)); keys = ["one", "two", "three"] if view == "all" else [view]
person = lambda kind, edge, paint, how: (np.hstack([np.full((len(kind), 3), 0.12), paint[:, 3:4]]), np.tile((0, 0.6, 1, 0), (len(kind), 1)), np.zeros((len(kind), 4)), np.zeros((len(kind), 4)))
who = mesh("person", ["walker"], person); suit = armour("suit", fog, (0, 0), grain=0.3)
for i, k in enumerate(keys): x = (i - (len(keys) - 1) / 2) * 1.32; me = mesh(k, [f"{k}-{p}" for p in ("low", "mid", "top")], looks); longer(me, 1.12, 1.16); put(k, me, mat, (x, 0, 0), turn); put("person", who, suit, (x + 0.40, -0.3, 0), 2.8, 0.082)
sky([(-1, (0.02, 0.02, 0.022)), (0, (0.055, 0.057, 0.061)), (1, (0.10, 0.105, 0.115))]); bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(plain("floor", (0.035, 0.036, 0.038), fog, (0, 0), 0.42))
n = len(keys)
lamp("AREA", (-3.2, -3.4, 4.6), (0, 0, 1.3), 190 * n ** 0.7, (1, 0.95, 0.88), 2.2); lamp("AREA", (3.2, 2.2, 3.4), (0, 0, 1.4), 280 * n ** 0.7, (0.75, 0.87, 1), 1.8); lamp("AREA", (-3.4, 2.2, 2.2), (0, 0, 1.2), 150 * n ** 0.7, (0.85, 0.92, 1), 1.5); lamp("AREA", (0.6, -4.5, 0.6), (0, 0, 1.2), 40 * n ** 0.7, (1, 0.92, 0.84), 3)
V = sys.argv[7] if len(sys.argv) > 7 else ""
if V: {"hand": lambda: camera((-0.9, -2.3, 1.25), (-0.47, 0, 1.22), 110), "feet": lambda: camera((0.3, -2.6, 0.55), (0.03, 0, 0.16), 75), "head": lambda: camera((0.35, -2.6, 1.75), (0, 0, 1.98), 85)}[V](); shoot(out, 1.0, bloom=0.07); sys.exit()
camera((0, -8.4, 0.62), (0, 0, 1.13), 82 if view == "all" else 96); shoot(out, 1.0, bloom=0.07)
