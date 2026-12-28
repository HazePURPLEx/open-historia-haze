"""Three bodies for the Hurn. python warlords.py <out.jpg> <keys with commas> <all|bust|back> <w> <h> <samples>"""
import sys; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from ordin import suits
#          lacquer                              iron                              trim                          coat                      sash                      hide                                                                  size (across, deep, high)
KINDS = {"noble": dict(lac=(0.016, 0.0125, 0.0115), metal=(0.30, 0.19, 0.09), trim=(0.16, 0.095, 0.04), coat=(0.030, 0.0085, 0.0075), sash=(0.050, 0.043, 0.036), skin=dict(a=(0.105, 0.058, 0.038), b=(0.15, 0.075, 0.042), dark=(0.026, 0.016, 0.013), deep=0.15), size=(1.12, 1.12, 1.12), legs=1.09),
         "brute": dict(lac=(0.050, 0.047, 0.044), metal=(0.13, 0.12, 0.11), trim=(0.10, 0.08, 0.06), coat=(0.05, 0.035, 0.024), sash=(0.060, 0.014, 0.010), skin=dict(a=(0.085, 0.074, 0.067), b=(0.115, 0.070, 0.050), dark=(0.024, 0.019, 0.017), deep=0.15), size=(1.42, 1.30, 1.19), legs=1.04),
         "masked": dict(lac=(0.0075, 0.0078, 0.0085), metal=(0.055, 0.050, 0.046), trim=(0.070, 0.052, 0.034), coat=(0.010, 0.0095, 0.0095), sash=(0.060, 0.008, 0.006), skin={}, size=(1.18, 1.14, 1.14), legs=1.09)}
def warlord(key, fog, how):
    K = KINDS[key]; J = json.load(open(f"{BIN}{key}.json")); table = {2: (K["lac"], 0.85 if key != "noble" else 0.55, 0.42), 3: (K["metal"], 1.0, 0.36), 4: (K["metal"], 0.95, 0.42), 8: (K["trim"], 0.7, 0.45)}
    plate_ = armour(f"{key} plate", fog, how, 0.35, bare=(0.20, 0.18, 0.16) if key != "brute" else (0.30, 0.28, 0.26), grain=1.3 if key != "brute" else 2.4, coat=0.15 if key != "brute" else 0.0, chips=1.0)
    m = {0: flesh(f"{key} hide", fog, how, **K["skin"]), 1: horn(f"{key} horn", fog, how, (0.010, 0.0085, 0.0075), (0.10, 0.075, 0.05), much=0.0), 2: plate_, 3: plate_, 4: plate_, 5: flesh(f"{key} leather", fog, how, (0.028, 0.019, 0.014), (0.045, 0.028, 0.019), (0.009, 0.006, 0.005), 1.3, deep=0.0), 6: flesh(f"{key} coat", fog, how, K["coat"], tuple(1.5 * c for c in K["coat"]), tuple(0.3 * c for c in K["coat"]), 2.2, deep=0.0) if key == "noble" else cloth(f"{key} coat", fog, how, K["coat"], dust=(0.03, 0.026, 0.022)), 7: cloth(f"{key} breeches", fog, how, (0.022, 0.020, 0.019)), 8: plate_, 9: cloth(f"{key} sash", fog, how, K["sash"]), 10: plain(f"{key} slits", (0, 0, 0), fog, how, glow=(9, 3.2, 0.5))}
    me = by_kind(key, [f"{key}-{p}" for p in ("low", "mid", "top", "head")], m, list(range(11)), table); longer(me, 1.0, K["legs"]); rise = 1.0 * (K["legs"] - 1); one = put(key, me, None); one.scale = K["size"]
    if J["eyes"]:
        E = J["eye"]
        for s in (-1, 1): o = eye((J["x"] + s * E["x"], -E["z"], E["y"] + rise), E["r"], (0.68, 0.30, 0.035), fog, how, f"{key} eye{s}"); o.rotation_euler = (0.03, 0, -0.04 * s); o.parent = one
    J["rise"] = rise; return one, J, K
if __name__ == "__main__":
    out, keys, view, w, h, much = sys.argv[1], sys.argv[2].split(","), sys.argv[3], *map(int, sys.argv[4:7]); begin(w, h, much); fog, how = (0.1, 0.1, 0.1), (0, 0); sky([(-1, (0.02, 0.019, 0.018)), (0, (0.055, 0.053, 0.05)), (1, (0.10, 0.097, 0.093))]); n = len(keys)
    for i, k in enumerate(keys): one, J, K = warlord(k, fog, how); one.location = ((i - (n - 1) / 2) * 1.75, 0, 0); one.rotation_euler = (0, 0, {"all": 0.22, "bust": 0.42, "back": 2.7}[view])
    if view == "bust": s = K["size"]; c = (0, 0, (J["eye"]["y"] + J["rise"] - 0.10) * s[2]); lamp("AREA", (-1.5, -1.5, c[2] + 1.0), c, 60, (1, 0.92, 0.82), 0.9); lamp("AREA", (1.6, 0.9, c[2] + 0.6), c, 95, (0.74, 0.86, 1), 0.7); lamp("AREA", (-1.4, 1.2, c[2] + 0.8), c, 50, (1, 0.87, 0.72), 0.8); lamp("AREA", (0.6, -2.4, c[2] - 0.4), c, 9, (1, 0.94, 0.87), 1.6); camera((-0.25, -3.6, c[2] - 0.12), c, 85)
    else:
        bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(plain("floor", (0.035, 0.034, 0.033), fog, how, 0.42)); who, suit = mesh("person", ["walker-near"], suits), armour("suit", fog, how, 1.0, grain=0.0); put("person", who, suit, ((n / 2) * 1.75 + 0.30, 0.1, 0), 0.25, 0.9); c = (0, 0, 1.3); g = n ** 0.75
        for spot, power, tint, size in (((-3.4, -3.8, 4.8), 300, (1, 0.93, 0.84), 2.0), ((3.8, 2.4, 3.8), 460, (0.74, 0.86, 1), 1.6), ((-3.8, 2.6, 3.0), 260, (1, 0.88, 0.74), 1.5), ((0.6, -5.5, 0.9), 75, (1, 0.94, 0.87), 3)): lamp("AREA", spot, c, power * g, tint, size)
        camera((0.45, -10.5, 1.05), (0.45, 0, 1.33), 66 if n > 1 else 105)
    shoot(out, 1.0, bloom=0.05)
