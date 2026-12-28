# blender-python hurn-kit.py <folder with man-b.blend and woman-b.blend>  ->  woman-armour-b.blend   The Hurn woman in the black armour of the men, with the same fire showing in the lines of her skin. Pieces of his armour are cut from his body and laid on hers, bone for bone.
import sys, bpy, bmesh, math, numpy as np
from mathutils import Matrix, Vector
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
where = sys.argv[1]; bpy.ops.wm.open_mainfile(filepath=f"{where}/woman-b.blend"); S = bpy.context.scene; her, bones = S.objects["woman"], S.objects["woman-bones"]
with bpy.data.libraries.load(f"{where}/man-b.blend") as (a, b): b.objects = [n for n in a.objects if n in ("man", "man-bones")]
him, his = [next(o for o in b.objects if o.name == n) for n in ("man", "man-bones")]; [S.collection.objects.link(o) for o in (him, his)]
def points(me): P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); return P.reshape(-1, 3)
P = points(him.data); names = {g.index: g.name for g in him.vertex_groups}; W = {n: np.zeros(len(P)) for n in names.values()}
for v in him.data.vertices:
    for g in v.groups: W[names[g.group]][v.index] = g.weight
def frame(arm, n):
    b = arm.data.bones[n]; a, c = np.array(b.head_local), np.array(b.tail_local); z = (c - a) / np.linalg.norm(c - a); f = np.array((0, -1, 0)) - z * -z[1]; f /= np.linalg.norm(f); return a, np.stack([np.cross(f, z), f, z], 1), np.linalg.norm(c - a)
def take(name, side, bone, on, wide, along, pull, move=(0, 0, 0), upright=False):
    """The part `on` of him, from his `side` ("L" pieces are turned about for her other arm or leg), brought from his bone to hers: `wide` and `along` say how much smaller it gets; move: in the bone's own way (side, front, along). upright: kept as it hangs on him, not turned with the bone."""
    there = f"{bone}{side}"; here = f"{bone}{name[-1]}"; a, A, m = frame(his, there); c, C, w = frame(bones, here); flip = side != name[-1]
    if upright: A = C = np.stack([(1, 0, 0), (0, -1, 0), (0, 0, -1)], 1).astype(float); w = m
    o = him.copy(); o.data = him.data.copy(); o.name = name; S.collection.objects.link(o); o.modifiers.clear(); o.vertex_groups.clear(); o.parent = None; q = ((P - a) @ A) * np.array((-wide if flip else wide, wide, along * w / m)) + np.array(move) * ((-1 if name[-1] == "L" else 1), 1, 1); o.data.vertices.foreach_set("co", (c + q @ C.T).astype(np.float32).ravel())
    b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.flatnonzero(~on(((P - a) @ A), P))], context="VERTS"); bmesh.ops.reverse_faces(b, faces=b.faces) if flip else None; b.to_mesh(o.data); b.free()
    F = np.array([p.vertices[:] for p in o.data.polygons]).reshape(-1, 3); n = len(o.data.vertices); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(n, n)), False)[1]; small = np.bincount(lab)[lab] < 40; b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.flatnonzero(small)], context="VERTS"); b.to_mesh(o.data); b.free()
    for k, v in pull.items(): o.vertex_groups.new(name=k).add(list(range(len(o.data.vertices))), v, "REPLACE")
    o.modifiers.new("bones", "ARMATURE").object = bones; o.parent = bones; print(name, len(o.data.polygons), "triangles", flush=True); return o
far = lambda q: np.hypot(q[:, 0], q[:, 1])
def dark(o):   # (those plates are painted as if in bright light, in the file: brought to the black of the rest)
    m = bpy.data.materials.get("plates") or o.data.materials[0].copy(); m.name = "plates"; o.data.materials[0] = m; N = m.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; l = p.inputs["Base Color"].links[0].from_socket
    if l.node.type != "GAMMA": g = N.nodes.new("ShaderNodeGamma"); g.inputs[1].default_value = 2.1; N.links.new(l, g.inputs[0]); N.links.new(g.outputs[0], p.inputs["Base Color"])
for s in "RL":
    take(f"shoulder{s}", "R", "arm", lambda q, p: (W["armR"] + W["clavR"] + W["chest"] > 0.5) & (p[:, 2] > 0.36) & (p[:, 2] < 0.70) & (far(q) > 0.088) & (p[:, 0] < -0.13) & (p[:, 1] < 0.10), 0.70, 0.74, {f"clav{s}": 0.55, f"arm{s}": 0.45}, (-0.012, -0.045, 0.0), True)
    take(f"fore{s}", "R", "fore", lambda q, p: (W["foreR"] > 0.5) & (q[:, 2] > -0.03) & (q[:, 2] < 0.27), 0.70, 1.0, {f"fore{s}": 1.0})
    take(f"shin{s}", s, "shin", lambda q, p: (W[f"shin{s}"] > 0.5) & (far(q) < 0.2) & (q[:, 2] > 0.02) & (q[:, 2] < 0.33), 0.83, 0.95, {f"shin{s}": 1.0}, (-0.02 if s == "L" else 0.0, 0.004, 0.0))
    take(f"hip{s}", "L", "leg", lambda q, p: (p[:, 0] > 0.16) & (p[:, 2] < 0.09) & (p[:, 2] > -0.30) & (W["legL"] + W["hips"] + W["shinL"] > 0.6) & (far(q) > 0.075), 0.74, 0.9, {"hips": 0.6, f"leg{s}": 0.4}, (0, 0, 0), True); dark(S.objects[f"hip{s}"])
# The fire in her skin: along the fine dark lines the sculpt has, here and there, where the skin is pale.
m = her.data.materials[0]; T = m.node_tree; p = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; img = p.inputs["Base Color"].links[0].from_node.image; n = img.size[0]; px = np.empty(n * n * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(n, n, 4); L = px[..., :3].mean(2); on = L > 0.02; w = gaussian_filter(on * 1.0, 14) + 1e-6; Lb = gaussian_filter(L * on, 14) / w; line = np.clip(((Lb - L) / (Lb + 0.02) - 0.13) / 0.22, 0, 1) * np.clip((Lb - 0.30) / 0.12, 0, 1) * on; line = np.maximum(gaussian_filter(line, 1.0), 0.35 * gaussian_filter(line, 4)); px4 = (px[..., 0] > 1.9 * px[..., 1]) & (px[..., 0] > 0.25); print("eyes", int(px4.sum()), "lines", float((line > 0.3).mean()), flush=True)
g = bpy.data.images.new("woman-lines", n, n, is_data=True); g.pixels.foreach_set(np.dstack([line, px4 * 1.0, line, np.ones_like(line)]).astype(np.float32).ravel()); g.pack(); t = T.nodes.new("ShaderNodeTexImage"); t.image = g; c = T.nodes.new("ShaderNodeTexCoord"); z = T.nodes.new("ShaderNodeTexNoise"); z.inputs["Scale"].default_value = 3.2; z.inputs["Detail"].default_value = 3; T.links.new(c.outputs["Generated"], z.inputs["Vector"]); r = T.nodes.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value, r.inputs["From Max"].default_value = 0.47, 0.58; T.links.new(z.outputs[0], r.inputs["Value"]); k = T.nodes.new("ShaderNodeMath"); k.operation = "MULTIPLY"; T.links.new(t.outputs[0], k.inputs[0]); T.links.new(r.outputs[0], k.inputs[1])
xyz = T.nodes.new("ShaderNodeSeparateXYZ"); T.links.new(c.outputs["Generated"], xyz.inputs[0]); low = T.nodes.new("ShaderNodeMapRange"); low.inputs["From Min"].default_value, low.inputs["From Max"].default_value = 0.80, 0.74; T.links.new(xyz.outputs[2], low.inputs["Value"]); k2 = T.nodes.new("ShaderNodeMath"); k2.operation = "MULTIPLY"; T.links.new(k.outputs[0], k2.inputs[0]); T.links.new(low.outputs[0], k2.inputs[1]); k = k2   # (not on her face)
foot = T.nodes.new("ShaderNodeMapRange"); foot.inputs["From Min"].default_value, foot.inputs["From Max"].default_value = 0.16, 0.30; T.links.new(xyz.outputs[2], foot.inputs["Value"]); k3 = T.nodes.new("ShaderNodeMath"); k3.operation = "MULTIPLY"; T.links.new(k.outputs[0], k3.inputs[0]); T.links.new(foot.outputs[0], k3.inputs[1]); k = k3
# (and wider ones that branch, as on him: where cells meet, bent by noise, thick here and gone there)
def node(kind, **v):
    x = T.nodes.new(kind)
    for a, b in v.items(): x.inputs[a.replace("_", " ")].default_value = b
    return x
def sums(how, a, b):
    x = T.nodes.new("ShaderNodeMath"); x.operation = how
    for i, v in enumerate((a, b)): T.links.new(v, x.inputs[i]) if hasattr(v, "node") else setattr(x.inputs[i], "default_value", v)
    return x.outputs[0]
at = T.nodes.new("ShaderNodeTexCoord").outputs["Object"]; bend = node("ShaderNodeTexNoise", Scale=9.0, Detail=4.0); T.links.new(at, bend.inputs["Vector"]); add = T.nodes.new("ShaderNodeVectorMath"); add.operation = "MULTIPLY_ADD"; T.links.new(bend.outputs[1], add.inputs[0]); add.inputs[1].default_value = (0.11,) * 3; T.links.new(at, add.inputs[2]); squeeze = T.nodes.new("ShaderNodeVectorMath"); squeeze.operation = "MULTIPLY"; T.links.new(add.outputs[0], squeeze.inputs[0]); squeeze.inputs[1].default_value = (1, 1, 0.55)
cell = T.nodes.new("ShaderNodeTexVoronoi"); cell.feature = "DISTANCE_TO_EDGE"; cell.inputs["Scale"].default_value = 12.0; T.links.new(squeeze.outputs[0], cell.inputs["Vector"]); where_ = node("ShaderNodeTexNoise", Scale=4.2, Detail=2.0); T.links.new(at, where_.inputs["Vector"]); wide = sums("MINIMUM", sums("MAXIMUM", sums("MULTIPLY", sums("SUBTRACT", where_.outputs[0], 0.43), 0.30), 0.0001), 0.034); crack = sums("MAXIMUM", sums("SUBTRACT", 1.0, sums("DIVIDE", cell.outputs[0], wide)), 0.0); crack = sums("POWER", crack, 0.7); up = node("ShaderNodeMapRange", From_Min=0.42, From_Max=0.52); T.links.new(xyz.outputs[2], up.inputs["Value"]); crack = sums("MULTIPLY", sums("MULTIPLY", crack, low.outputs[0]), sums("MAXIMUM", up.outputs[0], 0.12))
char = sums("MAXIMUM", sums("SUBTRACT", 1.0, sums("DIVIDE", cell.outputs[0], sums("MULTIPLY", wide, 3.2))), 0.0); char = sums("MULTIPLY", sums("MULTIPLY", char, low.outputs[0]), sums("MULTIPLY", up.outputs[0], 0.85))   # (the skin round them is burnt)
pale = node("ShaderNodeMapRange", From_Min=0.10, From_Max=0.20); T.links.new(p.inputs["Base Color"].links[0].from_node.outputs[0], pale.inputs["Value"]); k = type("K", (), {"outputs": [sums("MAXIMUM", k.outputs[0], sums("MULTIPLY", crack, pale.outputs[0]))]})
hot = T.nodes.new("ShaderNodeMix"); hot.data_type = "RGBA"; hot.inputs[6].default_value, hot.inputs[7].default_value = (0.0, 0.0, 0.0, 1), (1.0, 0.27, 0.035, 1); T.links.new(k.outputs[0], hot.inputs[0]); T.links.new(hot.outputs[2], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 1.0
base = p.inputs["Base Color"].links[0].from_socket; burnt = T.nodes.new("ShaderNodeMix"); burnt.data_type = "RGBA"; burnt.inputs[7].default_value = (0.012, 0.009, 0.008, 1); T.links.new(char, burnt.inputs[0]); T.links.new(base, burnt.inputs[6]); T.links.new(burnt.outputs[2], p.inputs["Base Color"])
for o in (him, his): bpy.data.objects.remove(o)
bpy.ops.wm.save_as_mainfile(filepath=f"{where}/woman-armour-b.blend"); print("written")
