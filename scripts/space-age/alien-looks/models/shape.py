# Other proportions for a find whose head is too big or whose legs are too short.
# blender-python shape.py <light body .blend> <who>, after mend.py and before own-bones.py; "shape" in own-bodies.json: {"legs": [from this height down, how many times as long], "head": [[x, y, z] of the neck, from, to: heights between which it begins, how many times as big]}
# The feet stay on -0.95 and the top on 0.95. The joints in own-bodies.json are those of the new shape: `shaped` gives them from the find's own.
import numpy as np
def shaped(P, s):
    P = np.array(P, float).reshape(-1, 3).copy(); soft = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1))
    c, a, b, k = np.array(s["head"][0]), *s["head"][1:]; w = soft(P[:, 2], a, b)[:, None]; P = P * (1 - w) + (c + (P - c) * k) * w; top = c[2] + (0.95 - c[2]) * k
    z0, m = s["legs"]; P[:, 2] = np.where(P[:, 2] < z0, z0 + (P[:, 2] - z0) * m, P[:, 2]); low = z0 + (-0.95 - z0) * m; f = 1.9 / (top - low); P *= f; P[:, 2] += -0.95 - low * f; return P
if __name__ == "__main__":
    import bpy, sys, json, os
    f, who = sys.argv[1:3]; s = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "own-bodies.json")))[who]["shape"]; bpy.ops.wm.open_mainfile(filepath=f)
    for o in [o for o in bpy.data.objects if o.type == "MESH"]:
        P = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", P); P = shaped(P, s); o.data.vertices.foreach_set("co", P.astype(np.float32).ravel()); o.data.update(); print("shaped", o.name, P.min(0).round(3), P.max(0).round(3))
    bpy.ops.wm.save_as_mainfile(filepath=f)
