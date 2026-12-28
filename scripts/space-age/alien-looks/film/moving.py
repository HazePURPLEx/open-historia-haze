"""Makes a boned body (own-bones.py) move: walking, and blows. Used by hurn-move.py. A pose is a handful of angles (degrees, about the body's own axes: x leaning forward is +, z turning to its left is +) and where its feet stand;
the legs are bent to reach them."""
import bpy, math, numpy as np
from mathutils import Matrix, Vector, Quaternion
from scipy.interpolate import PchipInterpolator
rad = math.radians
def turn(x=0, y=0, z=0): return Matrix.Rotation(rad(z), 3, "Z") @ Matrix.Rotation(rad(y), 3, "Y") @ Matrix.Rotation(rad(x), 3, "X")
def lean(a, b): return a.rotation_difference(b).to_matrix()   # (the shortest turn from one way to another)
class Body:
    def __init__(s, path, who, tall, turned={}):   # (turned: how far round, in degrees, a bone of the sculpt has to go to look forward; a body that was sculpted with one foot out to the side, say)
        s.turned = turned
        with bpy.data.libraries.load(path) as (a, b): b.objects = list(a.objects)
        s.all = [o for o in b.objects if o]; [bpy.context.scene.collection.objects.link(o) for o in s.all]; s.arm = [o for o in s.all if o.type == "ARMATURE"][0]; s.skin = [o for o in s.all if o.type == "MESH" and o.name.split(".")[0] == who][0]; bpy.context.view_layer.update()
        z = np.empty(len(s.skin.data.vertices) * 3, np.float32); s.skin.data.vertices.foreach_get("co", z); z = z.reshape(-1, 3)[:, 2]; s.floor = float(np.percentile(z, 0.02)); s.scale = tall / (float(z.max()) - s.floor); s.arm.scale = (s.scale,) * 3
        s.rest = {b.name: b.matrix_local.copy() for b in s.arm.data.bones}; s.head = {b.name: b.head_local.copy() for b in s.arm.data.bones}; s.tail = {b.name: b.tail_local.copy() for b in s.arm.data.bones}; s.up = {b.name: b.parent.name if b.parent else None for b in s.arm.data.bones}; s.order = []
        def walk(b): s.order.append(b.name); [walk(c) for c in b.children]
        walk([b for b in s.arm.data.bones if not b.parent][0]); s.toe = {q: s.tail[f"foot{q}"].copy() for q in "RL"}; s.legs = {q: ((s.head[f"shin{q}"] - s.head[f"leg{q}"]).length, (s.head[s.low(q)] - s.head[f"shin{q}"]).length) for q in "RL"}
        P = np.empty(len(s.skin.data.vertices) * 3, np.float32); s.skin.data.vertices.foreach_get("co", P); P = P.reshape(-1, 3); g = {v.index: v.name for v in s.skin.vertex_groups}; s.sole = {q: P[[v.index for v in s.skin.data.vertices if any(g[w.group] == f"foot{q}" and w.weight > 0.5 for w in v.groups)]] - np.array(s.toe[q]) for q in "RL"}   # (so that no foot goes into the ground or hangs over it)
        s.tails = [n for n in s.order if n.startswith("tail")]
    def low(s, q): return f"hock{q}" if f"hock{q}" in s.head else f"foot{q}"   # (where the shin ends: at the foot, or at the hock of a leg that bends backwards)
    def base(s, n): return turn(z=s.turned.get(n, 0))
    def put(s, pose, at=(0, 0), face=0.0):
        """pose: {bone: (x, y, z)}, "hips": the same for the whole trunk, "sink": how far the hips go down, "shift": (x, y) of the hips; "R"/"L": (x, y, lift, heel) of each foot from where it stands in the sculpt; "tail": a way for each bone of it."""
        R, H = {}, {}; g = lambda n: pose.get(n, (0, 0, 0)); sink, shift = pose.get("sink", 0), pose.get("shift", (0, 0))
        G = turn(*g("hips")); R["hips"] = G @ s.base("hips"); H["hips"] = s.head["hips"] + Vector((shift[0], shift[1], -sink))
        for n in s.order[1:]:
            u = s.up[n]; H[n] = H[u] + R[u] @ (s.head[n] - s.head[u]); q = n[-1]
            if n[:-1] == "leg":
                x, y, lift, heel = pose.get(q, (0, 0, 0, 0)); f = turn(x=heel) @ s.base(f"foot{q}"); toe = Vector((s.toe[q].x + x, s.toe[q].y + y, s.floor + lift - float((s.sole[q] @ np.array(f)[2]).min()))); ankle = toe + f @ (s.head[f"foot{q}"] - s.toe[q]); e = turn(x=pose.get(f"hock{q}", 0)); low = s.low(q); ankle = ankle if low[0] == "f" else ankle + e @ (s.head[low] - s.head[f"foot{q}"]); a, b = s.legs[q]; d = ankle - H[n]; far = min(d.length, (a + b) * 0.998); way = d.normalized(); k = (a * a - b * b + far * far) / (2 * far); h = math.sqrt(max(0, a * a - k * k)); knee = G @ Vector((0.12 if q == "L" else -0.12, -1, 0)); knee = (knee - way * knee.dot(way)).normalized(); K = H[n] + way * k + knee * h
                was = (s.head[f"shin{q}"] - s.head[n]).normalized(); Y = s.base(n); R[n] = G @ lean(Y @ was, G.transposed() @ (K - H[n]).normalized()) @ Y; was = (s.head[low] - s.head[f"shin{q}"]).normalized(); Y = s.base(f"shin{q}") @ Y.transposed(); U = R[n]; R[f"shin{q}"] = U @ lean(Y @ was, U.transposed() @ (H[n] + way * far - K).normalized()) @ Y; R[f"foot{q}"] = f @ turn(z=g("hips")[2] * 0.4)
                if low[0] == "h": R[low] = e
            elif n in R: pass
            elif n.startswith("tail") and pose.get("tail"): was = (s.tail[n] - s.head[n]).normalized(); R[n] = R[u] @ lean(was, R[u].transposed() @ Vector(pose["tail"][s.tails.index(n)]).normalized())
            elif n[:-1] == "arm" and (pose.get(f"hold{q}") or f"reach{q}" in pose):   # (hold: the hand stays on what it holds at the hip; reach: it goes to a place, lying the way `lay` says; the arm bends to let it)
                a, b = (s.head[f"fore{q}"] - s.head[n]).length, (s.head[f"hand{q}"] - s.head[f"fore{q}"]).length; free = f"reach{q}" in pose; B_ = R[u] if free else R["hips"]; goal = Vector(pose[f"reach{q}"]) if free else H["hips"] + B_ @ (s.head[f"hand{q}"] - s.head["hips"]); d = goal - H[n]; far = min(d.length, (a + b) * 0.998); way = d.normalized(); k = (a * a - b * b + far * far) / (2 * far); h = math.sqrt(max(0, a * a - k * k)); e = Vector(pose.get(f"elbow{q}", (0.45 if q == "L" else -0.45, 0.25, -1))) if free else B_ @ (s.head[f"fore{q}"] - (s.head[n] + s.head[f"hand{q}"]) / 2); e = (e - way * e.dot(way)).normalized(); K = H[n] + way * k + e * h
                R[n] = B_ @ lean((s.head[f"fore{q}"] - s.head[n]).normalized(), B_.transposed() @ (K - H[n]).normalized()); R[f"fore{q}"] = R[n] @ lean((s.head[f"hand{q}"] - s.head[f"fore{q}"]).normalized(), R[n].transposed() @ (H[n] + way * far - K).normalized()); R[f"hand{q}"] = turn(*pose.get(f"lay{q}", (-90, 0, 0))) if free else B_.copy(); s.hand = {**getattr(s, "hand", {}), q: H[n] + way * far}
            elif n == "head": R[n] = G.lerp(Matrix.Identity(3), pose.get("look", 0.7)) @ turn(*g(n)) @ s.base(n)   # (the head stays on what it looks at)
            else: R[n] = R[u] @ turn(*g(n))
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
