# Other proportions for a find whose head is too big or whose legs are too short.
# blender-python shape.py <light body .blend> <who>, after mend.py and before own-bones.py; "shape" in own-bodies.json: {"legs": [from this height down, how many times as long], "head": [[x, y, z] of the neck, from, to: heights between which it begins, how many times as big]}
# "turn": [[x, y] of the axis, degrees for the body, degrees for the head, from, to: heights between which it goes over] (a find that stands sideways and looks ahead: the body is turned to the front), "along": [[[x, y, z], [x, y, z], how thick], ...] (a quiver: turns as the body does, all of it), "feet": {"R" or "L": [x, y of the shin, from this height, down to this, degrees]} after that.
# "less": [[x0, x1, y0, y1, z0, z1], [x, y, z], how many times as big, over how much height it begins] (a thing in a hand that is too big: all of this box above the z of the point grows smaller about it)
# The feet stay on -0.95 and the top on 0.95. The joints in own-bodies.json are those of the new shape: `shaped` gives them from the find's own.
import numpy as np
def shaped(P, s):
    P = np.array(P, float).reshape(-1, 3).copy(); soft = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1))
    def about(P, x, y, d): c, n = np.cos(np.radians(d)), np.sin(np.radians(d)); X, Y = P[:, 0] - x, P[:, 1] - y; P[:, 0], P[:, 1] = x + c * X - n * Y, y + n * X + c * Y
    if "turn" in s:
        (x, y), body, head, a, b = s["turn"]; d = body + (head - body) * soft(P[:, 2], a, b)
        for a_, e_, r in s.get("along", []): v = np.array(e_) - np.array(a_); d[np.linalg.norm(P - a_ - np.clip((P - a_) @ v / (v @ v), 0, 1)[:, None] * v, axis=1) < r] = body
        about(P, x, y, d); P[:, :2] -= (x, y)   # (and the axis comes to the middle)
    for x, y, a, b, d in s.get("feet", {}).values(): near = np.hypot(P[:, 0] - x, P[:, 1] - y) < 0.27; near &= (P[:, 0] > 0) == (x > 0); about(P, x, y, d * (1 - soft(P[:, 2], b, a)) * near)
    if "less" in s:
        (x0, x1, y0, y1, z0, z1), at, k, over = s["less"]; at = np.array(at); w = ((P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (P[:, 2] > z0) & (P[:, 2] < z1)) * soft(P[:, 2], at[2], at[2] + over); P = P + (at + (P - at) * k - P) * w[:, None]
    if "head" not in s: return P
    c, a, b, k = np.array(s["head"][0]), *s["head"][1:]; w = soft(P[:, 2], a, b)[:, None]; P = P * (1 - w) + (c + (P - c) * k) * w; top = c[2] + (0.95 - c[2]) * k
    z0, m = s["legs"]; P[:, 2] = np.where(P[:, 2] < z0, z0 + (P[:, 2] - z0) * m, P[:, 2]); low = z0 + (-0.95 - z0) * m; f = 1.9 / (top - low); P *= f; P[:, 2] += -0.95 - low * f; return P
if __name__ == "__main__":
    import bpy, sys, json, os
    f, who = sys.argv[1:3]; s = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "own-bodies.json")))[who]["shape"]; bpy.ops.wm.open_mainfile(filepath=f)
    for o in [o for o in bpy.data.objects if o.type == "MESH"]:
        P = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", P); P = shaped(P, s); o.data.vertices.foreach_set("co", P.astype(np.float32).ravel()); o.data.update(); print("shaped", o.name, P.min(0).round(3), P.max(0).round(3))
    bpy.ops.wm.save_as_mainfile(filepath=f)
