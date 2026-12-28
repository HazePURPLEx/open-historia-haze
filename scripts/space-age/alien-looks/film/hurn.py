"""The Hurn. python hurn.py <out.jpg> <face|side|quarter|bust|all|back> <w> <h> <samples> [base]"""
import sys; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *
LAC = {2: ((0.062, 0.0075, 0.006), 0.0, 0.46), 3: ((0.40, 0.25, 0.10), 1.0, 0.34), 4: ((0.10, 0.094, 0.088), 0.9, 0.42), 8: ((0.075, 0.05, 0.03), 0.4, 0.62)}
# Each house has its own lacquer and its own coat.
HOUSE = {"hurnw": dict(lac={**LAC, 2: ((0.012, 0.030, 0.032), 0.0, 0.46)}, coat=(0.034, 0.030, 0.024), skin=dict(a=(0.165, 0.15, 0.142), b=(0.21, 0.135, 0.10)))}
def hurn(key, fog, how, lac=LAC, coat=(0.030, 0.012, 0.011), skin={}):
    """One of them, eyes and all, standing on the origin."""
    m = {0: flesh(f"{key} hide", fog, how, **skin), 1: horn(f"{key} horn", fog, how, fill=tuple(3 * c for c in lac[2][0])), 2: armour(f"{key} lac", fog, how, 0.35, bare=(0.055, 0.05, 0.046), grain=2.2, coat=0.12, chips=1.0), 3: armour(f"{key} metal", fog, how, 0.35, grain=0.6), 5: flesh(f"{key} leather", fog, how, (0.045, 0.028, 0.019), (0.07, 0.04, 0.024), (0.012, 0.008, 0.006), 1.3), 6: cloth(f"{key} coat", fog, how, coat), 7: cloth(f"{key} breeches", fog, how, (0.035, 0.032, 0.03))}; m[4] = m[8] = m[3]
    K = json.load(open(f"{BIN}{key}.json")); E = K["eye"]; it = [put(key, by_kind(key, [f"{key}-{p}" for p in ("low", "mid", "top", "head")], m, list(range(9)), lac), None)]
    for s in (-1, 1): o = eye((K["x"] + s * E["x"], -E["z"], E["y"]), E["r"], (0.62, 0.27, 0.035), fog, how, f"{key} eye{s}"); o.rotation_euler = (0.03, 0, -0.04 * s); it.append(o)
    for o in it[1:]: o.parent = it[0]
    it[0].scale = (1.13, 1.08, 1.0) if key == "hurn3" else (1.03, 0.99, 0.95)
    return it[0], K
if __name__ == "__main__":
    out, view, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); begin(w, h, much); fog, how = (0.1, 0.1, 0.1), (0, 0); key = sys.argv[6] if len(sys.argv) > 6 else "hurn3"; one, K = hurn(key, fog, how, **HOUSE.get(key, {})); E = K["eye"]
    sky([(-1, (0.02, 0.018, 0.016)), (0, (0.05, 0.046, 0.042)), (1, (0.09, 0.085, 0.08))])
    if view in ("all", "back"):
        bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(plain("floor", (0.035, 0.033, 0.031), fog, how, 0.5)); c = (0, 0, 1.1)
        for spot, power, tint, size in (((-2.6, -2.8, 3.6), 210, (1, 0.92, 0.82), 1.6), ((2.8, 1.9, 2.8), 290, (0.74, 0.86, 1), 1.3), ((-2.8, 2.0, 2.0), 150, (1, 0.88, 0.74), 1.1), ((0.6, -4.2, 0.8), 40, (1, 0.94, 0.87), 2.5)): lamp("AREA", spot, c, power, tint, size)
        one.rotation_euler = (0, 0, 0.35 if view == "all" else 2.6); camera((0, -7.0, 0.95), (0, 0, 1.06), 98); shoot(out, 1.0, bloom=0.04); sys.exit()
    c = (K["x"], -K["head"][2], E["y"] - 0.03); at = lambda x, y, z: (c[0] + x, c[1] + y, c[2] + z)
    lamp("AREA", at(-1.1, -1.0, 0.9), c, 26, (1, 0.90, 0.78), 0.7); lamp("AREA", at(1.2, 0.7, 0.5), c, 42, (0.72, 0.85, 1), 0.5); lamp("AREA", at(-0.9, 1.0, 0.8), c, 22, (1, 0.86, 0.7), 0.6); lamp("AREA", at(0.5, -1.7, -0.2), c, 3.5, (1, 0.93, 0.85), 1.2)
    {"face": lambda: camera(at(0.0, -2.0, -0.02), at(0, 0, -0.02), 120), "quarter": lambda: camera(at(-1.15, -1.65, 0.05), at(0, 0.03, -0.03), 115), "side": lambda: camera(at(-2.0, -0.1, 0.02), at(0, 0.04, -0.02), 115), "bust": lambda: camera(at(0.7, -2.3, 0.02), at(0.0, 0, -0.16), 92)}[view](); shoot(out, 1.0, bloom=0.04)
