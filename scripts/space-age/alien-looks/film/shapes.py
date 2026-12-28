"""Plain drawings of the androids side by side. python shapes.py <out.jpg> <keys with commas, like two,two1,two2> <w> <h> <samples> [turn] [hand|feet|head]"""
import sys, numpy as np; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from film import *; from ordin import METAL, android, person
out, view, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); turn = float(sys.argv[6]) if len(sys.argv) > 6 else 0.32; begin(w, h, much); fog = (0.1, 0.1, 0.1)
keys = ["one", "two", "three"] if view == "all" else view.split(",")
who = mesh("person", ["walker"], person); suit = armour("suit", fog, (0, 0), grain=0.3)
for i, k in enumerate(keys): x = (i - (len(keys) - 1) / 2) * 1.32; base = k.rstrip("12"); me = android(k); put(k, me, armour(k, fog, (0, 0), 1.0, grain=METAL[k][2], lamps=(1.5, 1.0, 0.5) if base != "three" else (0, 0, 0)), (x, 0, 0), turn); put("person", who, suit, (x + (0.62 if base == "three" else 0.40), -0.3, 0), 2.8, 0.72 if base == "three" else 0.082)
sky([(-1, (0.02, 0.02, 0.022)), (0, (0.055, 0.057, 0.061)), (1, (0.10, 0.105, 0.115))]); bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(plain("floor", (0.035, 0.036, 0.038), fog, (0, 0), 0.42))
n = len(keys)
lamp("AREA", (-3.2, -3.4, 4.6), (0, 0, 1.3), 190 * n ** 0.7, (1, 0.95, 0.88), 2.2); lamp("AREA", (3.2, 2.2, 3.4), (0, 0, 1.4), 280 * n ** 0.7, (0.75, 0.87, 1), 1.8); lamp("AREA", (-3.4, 2.2, 2.2), (0, 0, 1.2), 150 * n ** 0.7, (0.85, 0.92, 1), 1.5); lamp("AREA", (0.6, -4.5, 0.6), (0, 0, 1.2), 40 * n ** 0.7, (1, 0.92, 0.84), 3)
V = sys.argv[7] if len(sys.argv) > 7 else ""
if V: {"hand": lambda: camera((-0.9, -2.3, 1.25), (-0.47, 0, 1.22), 110), "feet": lambda: camera((0.3, -2.6, 0.55), (0.03, 0, 0.16), 75), "head": lambda: camera((0.35, -2.6, 1.75), (0, 0, 1.98), 85)}[V](); shoot(out, 1.0, bloom=0.07); sys.exit()
camera((0, -8.4, 0.62), (0, 0, 1.13), 75 if n > 1 else 96); shoot(out, 1.0, bloom=0.07)
