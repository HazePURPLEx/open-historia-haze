"""Makes a boned body (own-bones.py) move: walking, and blows. Used by hurn-move.py. A pose is a handful of angles (degrees, about the body's own axes: x leaning forward is +, z turning to its left is +) and where its feet stand;
the legs are bent to reach them."""
import bpy, math, numpy as np
from mathutils import Matrix, Vector, Quaternion
from scipy.interpolate import PchipInterpolator
rad = math.radians
def turn(x=0, y=0, z=0): return Matrix.Rotation(rad(z), 3, "Z") @ Matrix.Rotation(rad(y), 3, "Y") @ Matrix.Rotation(rad(x), 3, "X")
def lean(a, b): return a.rotation_difference(b).to_matrix()   # (the shortest turn from one way to another)
class Body:
    def __init__(s, path, who, tall):
        with bpy.data.libraries.load(path) as (a, b): b.objects = list(a.objects)
        s.all = [o for o in b.objects if o]; [bpy.context.scene.collection.objects.link(o) for o in s.all]; s.arm = [o for o in s.all if o.type == "ARMATURE"][0]; s.skin = [o for o in s.all if o.type == "MESH" and o.name.split(".")[0] in (who, who.replace("-armour", ""))][0]; bpy.context.view_layer.update()
        z = np.empty(len(s.skin.data.vertices) * 3, np.float32); s.skin.data.vertices.foreach_get("co", z); z = z.reshape(-1, 3)[:, 2]; s.floor = float(np.percentile(z, 0.02)); s.scale = tall / (float(z.max()) - s.floor); s.arm.scale = (s.scale,) * 3
        s.rest = {b.name: b.matrix_local.copy() for b in s.arm.data.bones}; s.head = {b.name: b.head_local.copy() for b in s.arm.data.bones}; s.tail = {b.name: b.tail_local.copy() for b in s.arm.data.bones}; s.up = {b.name: b.parent.name if b.parent else None for b in s.arm.data.bones}; s.order = []
        def walk(b): s.order.append(b.name); [walk(c) for c in b.children]
        walk([b for b in s.arm.data.bones if not b.parent][0]); s.toe = {q: s.tail[f"foot{q}"].copy() for q in "RL"}; s.legs = {q: ((s.head[f"shin{q}"] - s.head[f"leg{q}"]).length, (s.head[f"foot{q}"] - s.head[f"shin{q}"]).length) for q in "RL"}
        P = np.empty(len(s.skin.data.vertices) * 3, np.float32); s.skin.data.vertices.foreach_get("co", P); P = P.reshape(-1, 3); g = {v.index: v.name for v in s.skin.vertex_groups}; s.sole = {q: P[[v.index for v in s.skin.data.vertices if any(g[w.group] == f"foot{q}" and w.weight > 0.5 for w in v.groups)]] - np.array(s.toe[q]) for q in "RL"}   # (so that no foot goes into the ground or hangs over it)
        for q in "RL":   # (feet that nobody sees under a gown: the hem's height counts as the sole)
            if not len(s.sole[q]): s.sole[q] = np.array([[0, y, s.floor - s.toe[q].z] for y in (-0.02, 0.0, 0.10)], float)
        s.tails = [n for n in s.order if n.startswith("tail")]
    def solve(s, pose):   # (each bone's turn and where it begins)
        """pose: {bone: (x, y, z)}, "hips": the same for the whole trunk, "sink": how far the hips go down, "shift": (x, y) of the hips; "R"/"L": (x, y, lift, heel) of each foot from where it stands in the sculpt; "tail": a way for each bone of it."""
        R, H = {}, {}; g = lambda n: pose.get(n, (0, 0, 0)); sink, shift = pose.get("sink", 0), pose.get("shift", (0, 0))
        R["hips"] = turn(*g("hips")); H["hips"] = s.head["hips"] + Vector((shift[0], shift[1], -sink))
        for n in s.order[1:]:
            u = s.up[n]; H[n] = H[u] + R[u] @ (s.head[n] - s.head[u]); q = n[-1]
            if n[:-1] == "leg" and n not in pose.get("way", {}):
                x, y, lift, heel = pose.get(q, (0, 0, 0, 0)); f = turn(x=heel); toe = Vector((s.toe[q].x + x, s.toe[q].y + y, s.floor + lift - float((s.sole[q] @ np.array(f)[2]).min()))); ankle = toe + f @ (s.head[f"foot{q}"] - s.toe[q]); a, b = s.legs[q]; d = ankle - H[n]; far = min(d.length, (a + b) * 0.998); way = d.normalized(); k = (a * a - b * b + far * far) / (2 * far); h = math.sqrt(max(0, a * a - k * k)); knee = R["hips"] @ Vector((pose.get("knees", 0.12) * (1 if q == "L" else -1), -1, 0)); knee = (knee - way * knee.dot(way)).normalized(); K = H[n] + way * k + knee * h
                was = (s.head[f"shin{q}"] - s.head[n]).normalized(); R[n] = R["hips"] @ lean(was, R["hips"].transposed() @ (K - H[n]).normalized()); was = (s.head[f"foot{q}"] - s.head[f"shin{q}"]).normalized(); R[f"shin{q}"] = R[n] @ lean(was, R[n].transposed() @ (H[n] + way * far - K).normalized()); R[f"foot{q}"] = f @ turn(z=g("hips")[2] * 0.4)
            elif n in R: pass
            elif n in pose.get("way", {}): base = turn(z=g("hips")[2] * 0.5) if q in "RL" and n[:-1] in ("leg", "shin") else R[u]; was = (s.tail[n] - s.head[n]).normalized(); R[n] = base @ lean(was, base.transposed() @ Vector(pose["way"][n]).normalized())   # (a limb that points a given way)
            elif n in pose.get("flat", {}): R[n] = turn(x=pose["flat"][n][0], z=pose["flat"][n][1])   # (a foot: how far its heel is up, and how far it points outward)
            elif n.startswith("tail") and pose.get("tail"): was = (s.tail[n] - s.head[n]).normalized(); R[n] = R[u] @ lean(was, R[u].transposed() @ Vector(pose["tail"][s.tails.index(n)]).normalized())
            elif n == "head": R[n] = R["hips"].lerp(Matrix.Identity(3), pose.get("look", 0.7)) @ turn(*g(n))   # (the head stays on what it looks at)
            else: R[n] = R[u] @ turn(*g(n))
            if n in pose.get("twist", {}): R[n] = R[n] @ Matrix.Rotation(rad(pose["twist"][n]), 3, (s.tail[n] - s.head[n]).normalized())   # (turned about its own length, like a hand that opens)
        return R, H
    def put(s, pose, at=(0, 0), face=0.0):
        R, H = s.solve(pose)
        P = {n: Matrix.Translation(H[n]) @ (R[n].normalized() @ s.rest[n].to_3x3()).to_4x4() for n in s.order}
        for n in s.order: u = s.up[n]; b = s.arm.pose.bones[n]; b.matrix_basis = (s.rest[n].inverted() @ P[n]) if not u else ((P[u] @ s.rest[u].inverted() @ s.rest[n]).inverted() @ P[n])
        s.arm.rotation_euler = (0, 0, rad(face)); s.arm.location = (at[0], at[1], -s.floor * s.scale)
def between(keys):
    """Poses at some times -> the pose at any time, going over softly without shooting past."""
    times = [k[0] for k in keys]; names = sorted({n for _, p in keys for n in p}); size = {n: len(np.ravel(next(p[n] for _, p in keys if n in p))) for n in names}; form = {n: np.shape(next(p[n] for _, p in keys if n in p)) for n in names}; lines = {}
    for n in names: v = [(t, np.ravel(p[n]).astype(float)) for t, p in keys if n in p]; v = v if len(v) > 1 else [(times[0], v[0][1]), (times[-1] + 1, v[0][1])]; lines[n] = (v[0][0], v[-1][0], PchipInterpolator([a for a, _ in v], np.array([b for _, b in v])))
    def at(t):
        out = {}
        for n, (a, b, f) in lines.items(): v = f(min(max(t, a), b)); out[n] = float(v[0]) if form[n] == () else v.reshape(form[n]).tolist() if len(form[n]) > 1 else tuple(v)
        return out
    return at
def trailing(n, t, high=0.0, swing=0.22, beat=1.0, late=0.55):
    """The way of each bone of a tail that trails behind: down and back, then level, the tip lifted; a wave runs through it."""
    out = []
    for i in range(n): k = i / (n - 1); pitch = rad(np.interp(k, [0, 0.3, 0.6, 1], [-52, -38, -8 + high, 22 + high])); side = swing * (0.35 + k) * math.sin(2 * math.pi * (beat * t) - late * i); out.append((math.sin(side) * math.cos(pitch), math.cos(side) * math.cos(pitch), math.sin(pitch)))
    return out
