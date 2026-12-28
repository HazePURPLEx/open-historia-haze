"""Caelor, the old marshal of the Liss: the owner's Scarred Elder Elf with the blue skin of his people, the scar on the cheek only, in a heavy cloak. python caelor.py <head.glb> <out.jpg> <front|side> <w> <h> <samples>"""
import sys; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from mathutils import Vector; from scipy.sparse import coo_matrix, diags; from matplotlib.path import Path
src, out, view, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); begin(w, h, much); S = bpy.context.scene; fog, how = (0.09, 0.13, 0.17), (60, 0.0)
bpy.ops.import_scene.gltf(filepath=src, merge_vertices=True); o = [x for x in S.objects if x.type == "MESH"][0]; me = o.data; n = len(me.vertices); P = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); F = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", F); uv = np.empty(len(F) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2)
mat = me.materials[0]; T = mat.node_tree; p = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; img = p.inputs["Base Color"].links[0].from_node.image; W, H = img.size; px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)[..., :3]; C = np.zeros((n, 3), np.float32); C[F] = px[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1)]; F = F.reshape(-1, 3)
E = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)).tocsr(); A = ((A + A.T) > 0).astype(np.float32); D = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
def even(v, k):
    v = np.asarray(v, np.float32)
    for _ in range(k): v = D @ v
    return v
u, v, s = (P[:, 0] + 1) * 500, (1 - P[:, 2]) * 500, (1 - P[:, 1]) * 500; front = P[:, 1] < -0.3; inside = lambda poly, a, b, more: np.asarray(Path(poly).contains_points(np.stack([a, b], 1)) & more, np.float32)
# Skin is what is painted warm; hair and beard are grey, the stone of the bust is cold.
sat = even((C[:, 0] - C[:, 2]) / np.maximum(C.max(1), 0.03), 3); skin = np.clip((sat - 0.17) / 0.10, 0, 1); face = inside([(415, 190), (470, 172), (560, 170), (620, 185), (640, 300), (642, 385), (600, 420), (560, 440), (440, 440), (400, 420), (362, 385), (365, 300), (395, 260)], u, v, front); skin = np.maximum(skin, face * np.clip((sat - 0.06) / 0.08, 0, 1)); skin = even(skin > 0.45, 3); stone = even((C[:, 2] >= C[:, 0] * 0.99) & (v > 520) & ~front, 6) > 0.5
# The scar over the forehead and the brow goes; the one on the cheek stays.
scar = even(inside([(528, 306), (538, 262), (556, 214), (572, 190), (600, 188), (606, 214), (590, 262), (566, 306)], u, v, front), 25); print("forehead", int((scar > 0.5).sum())); calm = even(P, 260); P = P * (1 - scar[:, None]) + calm * scar[:, None]
lum = C @ np.array([0.3, 0.59, 0.11], np.float32); plain_ = lum.copy()
for _ in range(400): plain_ = np.where(scar > 0.05, D @ plain_, lum)
lum = lum * (1 - scar) + plain_ * scar; flush = np.clip((C[:, 0] - C[:, 1]) / np.maximum(C[:, 0], 0.03) - 0.28, 0, 0.35) / 0.35 * (1 - scar)   # (how red it was: ears, lips, nose, the scar)
blue = np.array([0.034, 0.088, 0.185]); deep = np.array([0.085, 0.050, 0.115]); old = blue * (1 - flush[:, None] * 0.75) + deep * flush[:, None] * 0.75; K = (np.clip(lum + 0.10 * inside([(555, 335), (610, 335), (612, 440), (570, 440)], u, v, front) * (lum < 0.2), 0, 1) / 0.30)[:, None]; c = C * 0; c = old * K ** 1.25
hair = np.array([0.36, 0.42, 0.43]) * (np.clip(lum, 0, 1) / 0.42)[:, None] ** 1.15; col = c * skin[:, None] + hair * (1 - skin[:, None])
for ex, ez in ((566, 322), (430, 322)):   # (eyes the amber of his people)
    r = np.hypot((u - ex) / 1.0, v - ez); k = np.clip((11.5 - r) / 2, 0, 1) * front * (lum > 0.05); col = col * (1 - k[:, None]) + (np.array([0.85, 0.42, 0.06]) * np.clip(lum * 2.6, 0, 1.2)[:, None]) * k[:, None]
# The pale lines of his people: two up the brow, rings at the temples, one under each cheekbone.
x, z = np.abs(u - 498), v; line = np.zeros(n, np.float32)
def stroke(far, wide): global line; line = np.maximum(line, np.clip((wide - far) / 1.2 + 0.5, 0, 1) * (wide > 0.4))
stroke(np.abs(x - 7 - 10 * np.clip((285 - z) / 90, 0, 1) ** 1.6), 2.6 * np.clip((282 - z) / 40, 0, 1) * (z > 178))
for k_ in range(3): stroke(np.abs(np.hypot(x - 178, (z - 318) * 0.8) - 62 - 15 * k_), (2.6 - 0.5 * k_) * np.clip(1 - np.abs(z - 325) / (70 - 12 * k_), 0, 1) ** 0.6 * (x < 150))
stroke(np.abs(z - 372 + 0.42 * (x - 60) - 0.0022 * (x - 60) ** 2), 2.4 * np.clip(1 - np.abs(x - 92) / 48, 0, 1) ** 0.6)
line = line * front * np.clip(skin * 1.4 - 0.4, 0, 1); col = col * (1 - 0.8 * line[:, None]) + np.array([0.50, 0.66, 0.70]) * 0.8 * line[:, None]
me.vertices.foreach_set("co", P.astype(np.float32).ravel()); a = me.color_attributes.new("own", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.c_[col, skin * (1 - scar)].astype(np.float32).ravel()); a = T.nodes.new("ShaderNodeVertexColor"); a.layer_name = "own"; T.links.new(a.outputs[0], p.inputs["Base Color"])
for k in ("Metallic", "Roughness"): [T.links.remove(l) for l in list(p.inputs[k].links)]
r = T.nodes.new("ShaderNodeMapRange"); T.links.new(a.outputs[1], r.inputs[0]); r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = 0.48, 0.42; T.links.new(r.outputs[0], p.inputs["Roughness"]); p.inputs["Metallic"].default_value = 0; p.inputs["Subsurface Weight"].default_value = 0.10; p.inputs["Subsurface Radius"].default_value = (0.4, 0.5, 1.0); p.inputs["Subsurface Scale"].default_value = 0.012
SIZE = 0.25; HIGH = 1.52; o.scale = (SIZE,) * 3; o.location = (0, 0.03, HIGH + 0.2 * SIZE)   # (chest at 1.35 m, eyes at 1.66)
import bmesh
q = bmesh.new(); q.from_mesh(me); q.verts.ensure_lookup_table(); lying = o.copy(); lying.data = me.copy(); bpy.context.collection.objects.link(lying)
# What the cloak lies on: the bust without its hair, and shoulders and arms under it.
hairless = (skin > 0.5) | stone; k = bmesh.new(); k.from_mesh(lying.data); k.verts.ensure_lookup_table(); bmesh.ops.delete(k, geom=[k.verts[i] for i in np.flatnonzero(~hairless | (v < 560))], context="VERTS"); k.to_mesh(lying.data); k.free(); lying.hide_render = True
less = lying.modifiers.new("less", "DECIMATE"); less.ratio = 0.02; bpy.context.view_layer.update(); light = bpy.data.meshes.new_from_object(lying.evaluated_get(bpy.context.evaluated_depsgraph_get())); lying.modifiers.clear(); lying.data = light; print("lies on", len(light.vertices), flush=True)
g = bpy.data.metaballs.new("trunk"); g.resolution = 0.03; t = bpy.data.objects.new("trunk", g); bpy.context.collection.objects.link(t)
for x_, y_, z_, r_ in [(0, 0.05, 1.28, 0.24), (0, 0.05, 1.05, 0.25), (-0.12, 0.05, 1.30, 0.2), (0.12, 0.05, 1.30, 0.2), (-0.20, 0.06, 1.30, 0.12), (0.20, 0.06, 1.30, 0.12), (-0.235, 0.06, 1.14, 0.11), (0.235, 0.06, 1.14, 0.11), (-0.25, 0.05, 0.98, 0.11), (0.25, 0.05, 0.98, 0.11), (0, 0.05, 0.8, 0.26)]: e = g.elements.new(); e.co = (x_, y_, z_); e.radius = r_ * 1.35
bpy.context.view_layer.update(); tm = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); body = bpy.data.objects.new("body", tm); bpy.context.collection.objects.link(body); bpy.data.objects.remove(t); bz = np.array([q_.co[:] for q_ in tm.vertices]); print("body", bz.min(0).round(2), bz.max(0).round(2))
for c_ in (lying, body): c_.modifiers.new("c", "COLLISION"); c_.collision.thickness_outer = 0.006; c_.collision.cloth_friction = 25
# The cloak: a ring of cloth held at the neck, let fall.
m_, k_ = 160, 60; th = np.linspace(0, 2 * np.pi, m_, endpoint=False); vs = [];
for j in range(k_): rad_ = 0.115 + 0.75 * j / (k_ - 1); vs += [(rad_ * math.sin(a_) * 1.0, 0.045 - rad_ * math.cos(a_) * (0.95), 1.485 - 0.10 * (rad_ - 0.115) + 0.035 * math.sin(13 * a_ + 0.6 * math.sin(3 * a_)) * min(1, j / 14)) for a_ in th]
fs = [(j * m_ + i, j * m_ + (i + 1) % m_, (j + 1) * m_ + (i + 1) % m_, (j + 1) * m_ + i) for j in range(k_ - 1) for i in range(m_) if not (i in (0, m_ - 1) and j > 5)]; cm = bpy.data.meshes.new("cloak"); cm.from_pydata(vs, [], fs); cm.polygons.foreach_set("use_smooth", [True] * len(fs)); cl = bpy.data.objects.new("cloak", cm); bpy.context.collection.objects.link(cl); cl.vertex_groups.new(name="pin").add(list(range(m_ * 2)), 1.0, "REPLACE"); cs = cl.modifiers.new("cloth", "CLOTH"); cs.settings.vertex_group_mass = "pin"; cs.settings.quality = 5; cs.settings.mass = 0.5; cs.settings.bending_stiffness = 0.8; cs.settings.tension_stiffness = 25; cs.collision_settings.distance_min = 0.005; cs.collision_settings.use_self_collision = False; cs.point_cache.frame_end = 50
for fr in range(1, 46): S.frame_set(fr)
bpy.context.view_layer.update(); dn = bpy.data.meshes.new_from_object(cl.evaluated_get(bpy.context.evaluated_depsgraph_get())); fallen = bpy.data.objects.new("fallen", dn); bpy.context.collection.objects.link(fallen); bpy.data.objects.remove(cl); fallen.modifiers.new("s", "SOLIDIFY").thickness = 0.006; ss = fallen.modifiers.new("ss", "SUBSURF"); ss.levels = ss.render_levels = 1; print("fallen", flush=True)
wool = bpy.data.materials.new("wool"); N = Nodes(wool); at = N.add("ShaderNodeTexCoord").outputs["Object"]; a_, b_ = N.noise(at, 14, 6, 0.6), N.noise(at, 420, 4, 0.7); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(N.soft(a_, 0.3, 0.7), (0.006, 0.013, 0.018, 1), (0.013, 0.027, 0.034, 1)), Roughness=0.92, Sheen_Weight=0.25, Sheen_Roughness=0.4, Normal=N.add("ShaderNodeBump", Strength=0.5, Distance=0.0012, Height=b_).outputs[0]).outputs[0], fog, how); dn.materials.clear(); dn.materials.append(wool); body.data.materials.append(wool); body.scale = (0.97, 0.97, 0.995)
gold = plain("gold", (0.62, 0.40, 0.16), fog, how, 0.32, 1.0)
# A collar of plates over the cloak's edge, open in front, and its clasp.
def band(r0, r1, z0, z1, a0, a1, tip=0.0, n_=90):
    x = np.linspace(a0, a1, n_); vv = [(r * math.sin(q_) * (1 + 0.05 * e_), 0.045 - r * math.cos(q_) * 0.95, z + tip * e_ * (abs(q_) / a1) ** 2) for e_, (r, z) in enumerate(((r0, z0), ((r0 + r1) / 2 + 0.006, (z0 + z1) / 2), (r1, z1))) for q_ in x]; ff = [(j * n_ + i, j * n_ + i + 1, (j + 1) * n_ + i + 1, (j + 1) * n_ + i) for j in range(2) for i in range(n_ - 1)]; bm = bpy.data.meshes.new("band"); bm.from_pydata(vv, [], ff); bm.polygons.foreach_set("use_smooth", [True] * len(ff)); return bm
q_ = put("collar", band(0.128, 0.158, 1.470, 1.575, 0.62, 2 * math.pi - 0.62), wool); q_.modifiers.new("s", "SOLIDIFY").thickness = 0.007
q_ = put("edge", band(0.1572, 0.1588, 1.571, 1.580, 0.62, 2 * math.pi - 0.62), gold); q_.modifiers.new("s", "SOLIDIFY").thickness = 0.009
for up in (1.552, 1.545): k_ = 0.128 + 0.030 * (up - 1.47) / 0.105 + 0.0045; q_ = put("line", band(k_, k_ + 0.0006, up, up + 0.0025, 0.64, 2 * math.pi - 0.64), gold); q_.modifiers.new("s", "SOLIDIFY").thickness = 0.003
for big, thin, z_ in ((0.027, 0.0045, 0.0), (0.016, 0.003, 0.0)): bpy.ops.mesh.primitive_torus_add(major_radius=big, minor_radius=thin, major_segments=64, location=(0, 0.045 - 0.128, 1.462), rotation=(1.25, 0, 0)); bpy.context.object.data.materials.append(gold); bpy.ops.object.shade_smooth()
drop_ = bmesh.new(); drop_.from_mesh(me); drop_.verts.ensure_lookup_table(); bmesh.ops.delete(drop_, geom=[drop_.verts[i] for i in np.flatnonzero(stone & (v > 560))], context="VERTS"); drop_.to_mesh(me); drop_.free()
sky([(-1, (0.02, 0.025, 0.035)), (0, (0.055, 0.075, 0.10)), (0.3, (0.10, 0.14, 0.19)), (1, (0.03, 0.045, 0.07))], clouds=0.9)
lamp("AREA", (1.7, -1.5, 2.3), (0, 0, 1.62), 50, (1.0, 0.94, 0.86), 0.7); lamp("AREA", (-1.5, 1.3, 2.1), (0, 0, 1.62), 70, (0.62, 0.80, 1.0), 0.7); lamp("AREA", (-1.7, -1.8, 1.3), (0, 0, 1.6), 9, (0.7, 0.85, 1.0), 1.4)
{"front": lambda: camera((0.62, -1.75, 1.66), (0.0, 0, 1.605), 112, 1.70, 5.0), "side": lambda: camera((1.55, -1.25, 1.66), (0.0, 0.02, 1.585), 80, 1.82, 3.2)}[view](); shoot(out, 1.15, bloom=0.06, grade=((0.97, 1.0, 1.04), (1.02, 1.0, 0.97)), dark=0.45, crush=0.010)
