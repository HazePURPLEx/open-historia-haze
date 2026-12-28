"""The Hurn. python hurn.py <out.jpg> <face|side|quarter> <w> <h> <samples>"""
import sys; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *
out, view, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); begin(w, h, much); fog, how = (0.1, 0.1, 0.1), (0, 0); K = json.load(open(BIN + "hurn3.json")); E = K["eye"]
put("hurn", by_kind("hurn", ["hurn3-head"], {0: flesh("hide", fog, how), 1: horn("horn", fog, how)}, [0, 1]), None)
for s in (-1, 1): o = eye((K["x"] + s * E["x"], -E["z"], E["y"]), E["r"], (0.62, 0.27, 0.035), fog, how, f"eye{s}"); o.rotation_euler = (0.03, 0, -0.04 * s)
sky([(-1, (0.02, 0.018, 0.016)), (0, (0.05, 0.046, 0.042)), (1, (0.09, 0.085, 0.08))]); c = (K["x"], -K["head"][2], E["y"] - 0.03); at = lambda x, y, z: (c[0] + x, c[1] + y, c[2] + z)
lamp("AREA", at(-1.1, -1.0, 0.9), c, 26, (1, 0.90, 0.78), 0.7); lamp("AREA", at(1.2, 0.7, 0.5), c, 42, (0.72, 0.85, 1), 0.5); lamp("AREA", at(-0.9, 1.0, 0.8), c, 22, (1, 0.86, 0.7), 0.6); lamp("AREA", at(0.5, -1.7, -0.2), c, 3.5, (1, 0.93, 0.85), 1.2)
{"face": lambda: camera(at(0.0, -2.0, -0.02), at(0, 0, -0.02), 120), "quarter": lambda: camera(at(-1.15, -1.65, 0.05), at(0, 0.03, -0.03), 115), "side": lambda: camera(at(-2.0, -0.1, 0.02), at(0, 0.04, -0.02), 115)}[view](); shoot(out, 1.0, bloom=0.04)
