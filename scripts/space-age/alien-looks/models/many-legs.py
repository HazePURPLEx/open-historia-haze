"""A creature with many legs: bones by its joints, weights by nearness, a walk in which every other leg carries (three on the ground, three in the air), and one file for the game.
blender-python many-legs.py <light body.blend> <out folder> <who in own-bodies.json> [far]   spec "legs": {name: [hip, knee, ankle, toe]}, "head": pivot and from which y it begins, "jaws": pivots"""
import sys, os, json, math, bpy, numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from moves_in import *
src, out, who = sys.argv[1:4]; far = "far" in sys.argv[4:]; spec = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]; bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene; S.render.fps = 30; o = S.objects[who]; [bpy.data.objects.remove(q) for q in list(S.objects) if q is not o]; o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)
P = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", P); P = P.reshape(-1, 3); floor = float(np.percentile(P[:, 2], 0.05)); k = spec["height"] / (float(P[:, 2].max()) - floor); soft = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1)); legs = {n: [Vector(v) for v in j] for n, j in spec["legs"].items()}
J = {"body": (Vector((0, 0.1, 0.15)), Vector((0, 0.1, 0.4)), None), "head": (Vector(spec["head"]["at"]), Vector(spec["head"]["at"]) + Vector((0, -0.2, 0)), "body")}
for n, v in spec["jaws"].items(): J[n] = (Vector(v[0]), Vector(v[1]), "head")
for n, (a, b, c, d) in legs.items(): J[f"{n}a"] = (a, b, "body"); J[f"{n}b"] = (b, c, f"{n}a"); J[f"{n}c"] = (c, d, f"{n}b")
arm = bpy.data.objects.new("bones", bpy.data.armatures.new("bones")); S.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT")
for n, (a, b, u) in J.items(): e = arm.data.edit_bones.new(n); e.head, e.tail = a, b; e.parent = arm.data.edit_bones[u] if u else None
bpy.ops.object.mode_set(mode="OBJECT"); names = list(J); X = np.zeros((len(P), len(names))); at = {n: i for i, n in enumerate(names)}
# Whose is each point: a leg where it is near a leg's line and below the hip, the jaws and the head in front, the rest the body.
X[:, at["body"]] = 1; h = spec["head"]; f = soft(-P[:, 1], -h["from"], -h["to"]) * soft(-P[:, 1] * 0.35 - P[:, 2], *h.get("under", [-0.45, -0.25])); X[:, at["head"]] = f; X[:, at["body"]] -= f
for n, v in spec["jaws"].items(): a, b = np.array(v[0]), np.array(v[1]); u = b - a; t = np.clip(((P - a) @ u) / (u @ u), 0, 1); d = np.linalg.norm(P - a - t[:, None] * u, axis=1); f = soft(-d, -v[2], -v[2] * 0.7) * soft(((P - a) @ u) / np.linalg.norm(u), -0.02, 0.05) * (P[:, 0] * a[0] > 0); X *= (1 - f)[:, None]; X[:, at[n]] += f
near = {}
for n, j in legs.items(): v = [np.array(q) for q in j]; near[n] = np.linalg.norm(P[:, :2] - np.stack([np.interp(P[:, 2], [q[2] for q in v[::-1]], [q[i] for q in v[::-1]]) for i in (0, 1)], 1), axis=1)
mine = np.array(list(near))[np.argmin(np.stack(list(near.values()), 1), 1)]   # (a claw that reaches near the next foot stays with its own)
for n, j in legs.items():
    a, b, c, d_ = [np.array(v) for v in j]; z = P[:, 2]; zs = [d_[2], c[2], b[2], a[2]]; line = np.stack([np.interp(z, zs, [v[q] for v in (d_, c, b, a)]) for q in (0, 1)], 1); d = np.linalg.norm(P[:, :2] - line, axis=1); wide = np.interp(z, [c[2] - 0.06, c[2] + 0.04, b[2], a[2]], [0.34, 0.19, 0.17, 0.15]); on = soft(-d, -wide, -wide * 0.8) * soft(-z, -(a[2] - 0.02), -(a[2] - 0.17)); foot = soft(-z, -(c[2] + 0.03), -(c[2] - 0.04)); shin = soft(-z, -(b[2] + 0.06), -(b[2] - 0.06)); on = on * (mine == n); X *= (1 - on)[:, None]; X[:, at[f"{n}a"]] += on * (1 - shin); X[:, at[f"{n}b"]] += on * shin * (1 - foot); X[:, at[f"{n}c"]] += on * foot
F = np.empty(len(o.data.loops), np.int32); o.data.loops.foreach_get("vertex_index", F); F = F.reshape(-1, 3)
for _ in range(2):   # (a little softer where one goes over into the other)
    m = X[F].mean(1); Y, c = np.zeros_like(X), np.zeros(len(P)); [(np.add.at(Y, F[:, i], m), np.add.at(c, F[:, i], 1)) for i in range(3)]; X = 0.5 * X + 0.5 * Y / np.maximum(c, 1)[:, None]
top = np.argsort(-X, 1)[:, 4:]; np.put_along_axis(X, top, 0, 1); X[X < 0.01] = 0; X /= X.sum(1, keepdims=True); o.vertex_groups.clear()
for i, n in enumerate(names):
    g = o.vertex_groups.new(name=n); q = np.round(X[:, i] * 100).astype(int); [g.add(np.flatnonzero(q == v).tolist(), v / 100, "REPLACE") for v in np.unique(q[q > 0])]
m = o.modifiers.new("bones", "ARMATURE"); m.object = arm; o.parent = arm; print({n: int((X[:, i] > 0.5).sum()) for i, n in enumerate(names)}, flush=True)
rest = {b.name: b.matrix_local.copy() for b in arm.data.bones}; rad = math.radians; turn = lambda x=0, y=0, z=0: Matrix.Rotation(rad(z), 3, "Z") @ Matrix.Rotation(rad(y), 3, "Y") @ Matrix.Rotation(rad(x), 3, "X"); lean = lambda a, b: a.normalized().rotation_difference(b.normalized()).to_matrix(); G = spec["walk"]; order = list(legs)
def pose(body, where, head, jaws, feet):
    """body: (x, y, z) turn; where: how far it moved; feet: {leg: (dx, dy, lift, tilt)}. -> every bone's own turn from rest."""
    R, H = {"body": turn(*body)}, {"body": J["body"][0] + Vector(where)}; go = lambda n, u: H[u] + R[u] @ (J[n][0] - J[u][0]); H["head"] = go("head", "body"); R["head"] = R["body"] @ turn(*head)
    for n, a in jaws.items(): H[n] = go(n, "head"); R[n] = R["head"] @ turn(*a)
    for n, (a, b, c, d) in legs.items():
        x, y, up, tilt = feet[n]; H[f"{n}a"] = go(f"{n}a", "body"); C = c + Vector((x, y, up)); A = H[f"{n}a"]; l1, l2 = (b - a).length, (c - b).length; w = C - A; L = min(w.length, (l1 + l2) * 0.998); w.normalize(); q = (l1 * l1 - l2 * l2 + L * L) / (2 * L); s = math.sqrt(max(0, l1 * l1 - q * q)); pole = Vector((0.9 if a.x > 0 else -0.9, G.get("fore", 0.0), 0.55)); pole = (pole - w * pole.dot(w)).normalized(); K = A + w * q + pole * s
        R[f"{n}a"] = R["body"] @ lean(b - a, R["body"].transposed() @ (K - A)); H[f"{n}b"] = K; R[f"{n}b"] = R[f"{n}a"] @ lean(c - b, R[f"{n}a"].transposed() @ (A + w * L - K)); H[f"{n}c"] = A + w * L; R[f"{n}c"] = turn(x=tilt)
    M = {n: Matrix.Translation(H[n]) @ (R[n].normalized() @ rest[n].to_3x3()).to_4x4() for n in names}; return {n: (rest[n].inverted() @ M[n]) if not J[n][2] else ((M[J[n][2]] @ rest[J[n][2]].inverted() @ rest[n]).inverted() @ M[n]) for n in names}
step, lift, beat, low, duty = G["step"], G["lift"], G["beat"], G["low"], G.get("duty", 0.58); jaw = lambda v: {n: (0, (1 if J[n][0].x > 0 else -1) * -v, 0) for n in spec["jaws"]}
def walk(t):
    w = 2 * math.pi * t / beat; feet = {}
    for i, n in enumerate(order):
        ph = (t / beat + G["phase"][i]) % 1.0
        if ph < duty: y = -step / 2 + step * ph / duty; up = tilt = 0   # (on the ground: straight back, as fast as it goes on)
        else: u = (ph - duty) / (1 - duty); s = u * u * u * (u * (6 * u - 15) + 10); y = step / 2 - step * s; up = lift * math.sin(math.pi * u) ** 1.3; tilt = 22 * math.sin(math.pi * u) * (1 - u)
        feet[n] = (0, y, up, tilt)
    return pose((1.2 * math.sin(2 * w + 0.5), 1.8 * math.sin(w), 1.6 * math.sin(w + 0.8)), (0.012 * math.sin(w + 0.3), 0, -low + 0.010 * math.sin(2 * w)), (2.5 * math.sin(2 * w + 1.2), 0, 3 * math.sin(w + 2.2)), jaw(3 + 3 * math.sin(2 * w)), feet)
def stand(t):
    w = 2 * math.pi * t / 6.0; bite = lambda a: max(0, math.sin(5 * w + a)) ** 4 * max(0, math.sin(w + a)); return pose((1.0 * math.sin(w), 0.9 * math.sin(w + 1), 0), (0.010 * math.sin(w), 0, -low * 0.8 + 0.012 * math.sin(2 * w)), (3 * math.sin(w + 2) + 1.5 * math.sin(2 * w), 0, 9 * math.sin(w + 0.4)), jaw(2 + 11 * bite(0.3)), {n: (0, 0, 0, 0) for n in order})
speed = step / (duty * beat) * k; poses = {}
for name, act, long_ in ((f"walk {speed:.2f}", walk, beat), ("stand", stand, 6.0)): n = round(long_ * (15 if far else 30)); poses[name] = (n, long_, [act(long_ * (i % n) / n) for i in range(n + 1)])
M = Matrix.Scale(k, 4) @ Matrix.Translation((0, 0, -floor)); arm.data.transform(M); o.data.transform(M)
if far: m = o.modifiers.new("less", "DECIMATE"); m.ratio = 12000 / len(o.data.polygons); o.modifiers.move(1, 0); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="less")
for i in bpy.data.images:
    most = 512 if far else 2048
    if i.size[0] > most: i.scale(most, most)
for q in arm.pose.bones: q.rotation_mode = "QUATERNION"
os.makedirs(out, exist_ok=True); path = f"{out}/{who}{'-far' if far else ''}.glb"; write(arm, poses, k, S.render.fps); save(path, 2 if far else 1); print(path, round(os.path.getsize(path) / 1e6, 2), "MB", len(o.data.polygons), "triangles", list(poses), flush=True)
