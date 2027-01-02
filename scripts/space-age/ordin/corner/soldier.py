# Open Historia — the Ordin's black soldier: the owner's "Steel Sentinel" (Meshy, CC0) made light, black and able to walk © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 soldier.py <Meshy_AI_Steel_Sentinel….glb> <public/space-age/made/street/ordin>
# It is a machine, so every part is stiff and turns in the joint it has. Out come four files, from fine to plain, each with the same three moves: "stand", "walk", "gives".
import math
import os
import sys
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

SRC, OUT = sys.argv[1:3]
LEVELS = [("sentinel", 42000, 1024), ("sentinel-mid", 12000, 512), ("sentinel-low", 3000, 256), ("sentinel-far", 700, 128)]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
o = next(o for o in bpy.data.objects if o.type == "MESH"); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for other in [x for x in bpy.data.objects if x is not o]: bpy.data.objects.remove(other)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode="OBJECT")
at = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", at); at = at.reshape(-1, 3); LOW = at[:, 2].min()
# Where the joints are: to the side and up as seen from the front, and as deep as the middle of what lies round them.
def depth(x, z, r=.035): near = (abs(at[:, 0] - x) < r) & (abs(at[:, 2] - z) < r); return float((at[near, 1].min() + at[near, 1].max()) / 2)
J = {"hips": (0, .15), "chest": (0, .306), "head": (0, .69)}
for s, n in ((-1, "R"), (1, "L")): J |= {f"arm.{n}": (s * .176, .565), f"fore.{n}": (s * .284, .285), f"hand.{n}": (s * .345, .030), f"thigh.{n}": (s * .125, .090), f"shin.{n}": (s * .180, -.300), f"foot.{n}": (s * .250, -.800)}
J = {k: Vector((x, depth(x, z), z)) for k, (x, z) in J.items()}; UP = {"chest": "hips", "head": "chest"}
for n in "RL": UP |= {f"arm.{n}": "chest", f"fore.{n}": f"arm.{n}", f"hand.{n}": f"fore.{n}", f"thigh.{n}": "hips", f"shin.{n}": f"thigh.{n}", f"foot.{n}": f"shin.{n}"}
ORDER = ["hips", "chest", "head"] + [f"{p}.{n}" for n in "RL" for p in ("arm", "fore", "hand", "thigh", "shin", "foot")]

# ---- Which part belongs to which joint: stiff, with two finger-breadths where one goes over into the next ----
def shares(p):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; ax = abs(x); w = {k: np.zeros(len(p)) for k in ORDER}; soft = lambda v, r=.010: np.clip(v / (2 * r) + .5, 0, 1)
    arm = ((ax > np.interp(z, [-.25, -.1, .05, .2, .44, .6, .7], [.268, .268, .264, .238, .166, .172, .185])) & (z > -.26)).astype(float); body = 1 - arm
    head = soft(z - .655 - .0 * ax, .02) * (ax < .115) * body; rest = body * (1 - head); chest = soft(z - .306, .02) * rest; low = rest - chest
    leg = soft(.085 - z + np.clip(.07 - ax, 0, .03) * -4, .012) * (ax > .042) * (1 - ((ax > .198) & (z > -.035))); leg = np.where(z < -.06, 1.0, leg) * low; w["head"], w["chest"], w["hips"] = head, chest, low - leg
    for n, s in (("R", -1), ("L", 1)):
        side = (x * s > 0); a = arm * side
        def past(k, to): d = J[to] - J[k]; d.normalize(); return soft((p - np.array(J[to])) @ np.array(d))
        f = past(f"arm.{n}", f"fore.{n}"); h = past(f"fore.{n}", f"hand.{n}"); w[f"arm.{n}"] = a * (1 - f); w[f"fore.{n}"] = a * f * (1 - h); w[f"hand.{n}"] = a * f * h
        g = leg * side; k = past(f"thigh.{n}", f"shin.{n}"); t = past(f"shin.{n}", f"foot.{n}"); w[f"thigh.{n}"] = g * (1 - k); w[f"shin.{n}"] = g * k * (1 - t); w[f"foot.{n}"] = g * k * t
    return w

# ---- Its moves: where each joint is and how it is turned, worked out and not drawn ----
def two(h, e, t, a, l1, l2, way):
    """Two stiff parts from h to t: where the joint between them goes, bent towards `way`."""
    d = t - h; l = min(d.length, (l1 + l2) * .9985); d.normalize(); c = (l1 * l1 - l2 * l2 + l * l) / (2 * l); u = way - d * way.dot(d); u.normalize(); return h + d * c + u * math.sqrt(max(0, l1 * l1 - c * c)), h + d * l
FW = Vector((0, -1, 0))
def pose(feet, hips=Vector(), hands=None, arms=None, head=0, turn=0, bend=0):
    M = {}; rot = lambda ax, deg: Matrix.Rotation(math.radians(deg), 4, ax); about = lambda q, R: Matrix.Translation(q) @ R @ Matrix.Translation(-q)
    M["hips"] = Matrix.Translation(hips) @ about(J["hips"], rot("Z", turn)); M["chest"] = M["hips"] @ about(J["chest"], rot("Z", -turn * 2) @ rot("X", bend)); M["head"] = M["chest"] @ about(J["head"], rot("Z", turn) @ rot("X", head - bend))
    def limb(a, b, c, up, target, way, pitch, twist=0):
        h = M[up] @ J[a]; e, t = two(h, J[b], target, None, (J[b] - J[a]).length, (J[c] - J[b]).length, way)
        for k, p, q0, q1 in ((a, h, J[b] - J[a], e - h), (b, e, J[c] - J[b], t - e)): M[k] = Matrix.Translation(p) @ q0.rotation_difference(q1).to_matrix().to_4x4() @ Matrix.Translation(-J[k])
        M[c] = Matrix.Translation(t) @ pitch @ Matrix.Translation(-J[c])
    for n, s in (("R", -1), ("L", 1)):
        (x, y, z, tip) = feet[n]; limb(f"thigh.{n}", f"shin.{n}", f"foot.{n}", "hips", Vector((s * x, J[f"foot.{n}"].y + y, J[f"foot.{n}"].z + z)), FW + Vector((s * .10, 0, 0)), rot("X", tip) @ rot("Z", s * -8))
        if hands: x, y, z, r = hands; limb(f"arm.{n}", f"fore.{n}", f"hand.{n}", "chest", Vector((s * x, y, z)), Vector((s * .55, .55, -.6)), r(n, s))
        else:
            swing, flex = arms[n]; A = M["chest"] @ about(J[f"arm.{n}"], rot("X", -swing) @ rot("Y", s * 11)); F = A @ about(J[f"fore.{n}"], rot("X", -flex) @ rot("Y", s * 3)); M[f"arm.{n}"], M[f"fore.{n}"], M[f"hand.{n}"] = A, F, F
    return M
STEP, LONG = .72, 1.18  # (Metres from one foot to the other, seconds for both; the street goes by at 1.22 a second.)
def foot(t):
    """Where a foot is at a time 0 to 1: on the ground, then lifted forward."""
    on = .60; half = STEP * on
    if t < on: k = t / on; y = -half + 2 * half * k; tip = 14 * max(0, 1 - k / .16) - 24 * max(0, (k - .72) / .28) ** 1.5; return .10, y, .012 * max(0, 1 - k / .16) + .070 * max(0, (k - .72) / .28) ** 1.5, -tip
    k = (t - on) / (1 - on); e = k * k * (3 - 2 * k); return .10, half - 2 * half * e, .070 * (1 - k) ** 1.4 + .085 * math.sin(math.pi * k) + .012 * k, 24 * (1 - k) ** 1.2 - 14 * k ** 2
def walk(t):
    a = math.tau * t; c = math.cos(a); return pose({"L": foot(t), "R": foot((t + .5) % 1)}, Vector((.018 * math.sin(a - .4), 0, -.055 + .016 * math.cos(2 * a + 2.6))), None, {"L": (-17 * c, 14 - 6 * c), "R": (17 * c, 14 + 6 * c)}, 0, 4 * c, 2)
STILL = pose({"L": (.155, 0, 0, 0), "R": (.155, .02, 0, 0)}, Vector((0, 0, -.006)), None, {"L": (2, 8), "R": (2, 8)})
def held(n, s): return Matrix.Rotation(math.radians(-78), 4, "X") @ Matrix.Rotation(math.radians(s * -14), 4, "Y")
GIVES = pose({"L": (.15, -.05, 0, 0), "R": (.15, .07, 0, 0)}, Vector((0, 0, -.008)), (.215, -.40, .318, held), None, 9, 0, 3)

S = Matrix.Translation((0, 0, -LOW * 1.03)) @ Matrix.Scale(1.03, 4)  # (1.96 metres tall, its soles on the ground.)
bones = bpy.data.objects.new("bones", bpy.data.armatures.new("bones")); bpy.context.collection.objects.link(bones); bpy.context.view_layer.objects.active = bones; bpy.ops.object.mode_set(mode="EDIT")
for k in ORDER: b = bones.data.edit_bones.new(k); b.head = S @ J[k]; b.tail = S @ J[k] + Vector((0, 0, .05)); b.parent = bones.data.edit_bones.get(UP.get(k, ""))
bpy.ops.object.mode_set(mode="OBJECT"); REST = {b.name: b.matrix_local.copy() for b in bones.data.bones}
def clip(name, rows):
    bones.animation_data_create(); act = bpy.data.actions.new(name); bones.animation_data.action = act; was = {}
    for frame, M in rows:
        M = {k: S @ m @ S.inverted() for k, m in M.items()}
        for k in ORDER:
            b = bones.pose.bones[k]; now = M[k] @ REST[k]; up = UP.get(k); base = (M[up] @ REST[up] @ REST[up].inverted() @ REST[k]) if up else REST[k]; loc, q, _ = (base.inverted() @ now).decompose()
            if k in was and was[k].dot(q) < 0: q.negate()
            was[k] = q; b.rotation_mode = "QUATERNION"; b.location, b.rotation_quaternion, b.scale = loc, q, (1, 1, 1)
            for path in ("location", "rotation_quaternion"): b.keyframe_insert(path, frame=frame)
    track = bones.animation_data.nla_tracks.new(); track.name = name; track.strips.new(name, 0, act); bones.animation_data.action = None
bpy.context.scene.render.fps = 30; N = 24
bpy.context.scene.render.fps_base = 30 / (N / LONG)
clip("stand", [(0, STILL), (1, STILL)]); clip("gives", [(0, GIVES), (1, GIVES)]); clip("walk", [(i, walk((i / N) % 1)) for i in range(N + 1)])

# ---- Its skin: the owner's pictures, smaller, black, without the orange marks ----
nodes = o.data.materials[0].node_tree.nodes; images = {"dye": nodes["Image Texture"].image, "stuff": nodes["Image Texture.001"].image, "lean": nodes["Image Texture.002"].image}
def small(img, size, name, work=None):
    c = img.copy(); c.scale(size, size); a = np.empty(size * size * 4, np.float32); c.pixels.foreach_get(a); a = a.reshape(-1, 4)
    if work: a = work(a)
    c.pixels.foreach_set(a.ravel()); c.name = name; c.update(); c.pack(); return c
def black(a): grey = a[:, :3] @ np.array((.3, .55, .15), np.float32); orange = np.clip((a[:, 0] - a[:, 2]) * 4 - .25, 0, 1); v = (grey ** 1.15) * (1 - .55 * orange) * .52; a[:, :3] = np.stack([v * .97, v, v * 1.04], 1); return a
def stuff(a): a[:, 1] = np.clip(a[:, 1] * .85 + .05, .2, 1); a[:, 2] = np.clip(a[:, 2], .55, .92); return a
os.makedirs(OUT, exist_ok=True); made = o
for name, many, size in LEVELS:
    one = made.copy(); one.data = made.data.copy(); bpy.context.collection.objects.link(one); one.name = name; bpy.context.view_layer.objects.active = one; mod = one.modifiers.new("d", "DECIMATE"); mod.ratio = min(1, many / len(one.data.polygons))
    with bpy.context.temp_override(object=one, active_object=one): bpy.ops.object.modifier_apply(modifier="d")
    if made is o:
        # (Where two parts only lie against each other and aren't joined, the skin between them goes: a hand and a pouch, a pouch and a thigh.)
        import bmesh
        p = np.array([v.co for v in one.data.vertices]); w = shares(p); most = np.array(ORDER)[np.argmax(np.stack([w[k] for k in ORDER]), 0)]; near = lambda a, b: a == b or UP.get(a) == b or UP.get(b) == a; B = bmesh.new(); B.from_mesh(one.data); B.verts.ensure_lookup_table(); far = lambda a, b: not near(most[a.index], most[b.index]) or ({most[a.index][:5], most[b.index][:5]} == {"hips", "thigh"} and max(abs(a.co.x), abs(b.co.x)) > .185)
        gone = [f for f in B.faces if any(far(e.verts[0], e.verts[1]) for e in f.edges)]; print("cut", len(gone)); bmesh.ops.delete(B, geom=gone, context="FACES"); B.to_mesh(one.data); B.free()
    plain = one.copy(); plain.data = one.data.copy(); made = plain; p = np.array([v.co for v in one.data.vertices]); w = shares(p)
    for k in ORDER:
        g = one.vertex_groups.new(name=k)
        for i in np.nonzero(w[k] > .004)[0]: g.add([int(i)], float(w[k][i]), "REPLACE")
    one.data.transform(S); one.parent = bones; one.modifiers.new("a", "ARMATURE").object = bones
    for poly in one.data.polygons: poly.use_smooth = True
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]; T = lambda img, data: (lambda n: (setattr(n, "image", img), data and setattr(img.colorspace_settings, "name", "Non-Color"), n)[2])(t.nodes.new("ShaderNodeTexImage"))
    c = T(small(images["dye"], size, f"{name}-dye", black), False); t.links.new(c.outputs[0], b.inputs["Base Color"]); r = T(small(images["stuff"], size, f"{name}-stuff", stuff), True); s = t.nodes.new("ShaderNodeSeparateColor"); t.links.new(r.outputs[0], s.inputs[0]); t.links.new(s.outputs["Green"], b.inputs["Roughness"]); t.links.new(s.outputs["Blue"], b.inputs["Metallic"])
    if size > 200: l = T(small(images["lean"], size, f"{name}-lean"), True); q = t.nodes.new("ShaderNodeNormalMap"); t.links.new(l.outputs[0], q.inputs["Color"]); t.links.new(q.outputs[0], b.inputs["Normal"])
    one.data.materials.clear(); one.data.materials.append(m); bpy.ops.object.select_all(action="DESELECT"); one.select_set(True); bones.select_set(True); bpy.context.view_layer.objects.active = one
    bpy.ops.export_scene.gltf(filepath=f"{OUT}/{name}.glb", export_format="GLB", use_selection=True, export_image_format="WEBP", export_image_quality=86, export_animation_mode="NLA_TRACKS", export_yup=True, export_tangents=False, export_force_sampling=False, export_optimize_animation_size=True)
    print(name, len(one.data.polygons), os.path.getsize(f"{OUT}/{name}.glb"), "low", LOW)
if len(sys.argv) > 3: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[3])
