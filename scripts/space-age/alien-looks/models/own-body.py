# blender-python own-body.py <body.glb> <out folder> <who in own-bodies.json> [triangles] [picture]   A whole Meshy body made light, off its stone, and what it holds made a thing of its own; own-bones.py then gives it bones. A trial; nothing in the game is changed.
import sys, json, bpy, bmesh, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
src, out, who, many, side = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 80000, int(sys.argv[5]) if len(sys.argv) > 5 else 2048; spec = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = 1; S.cycles.use_denoising = False
bpy.ops.import_scene.gltf(filepath=src, merge_vertices=True); hi = [o for o in S.objects if o.type == "MESH"][0]
def points(me): P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); return P.reshape(-1, 3)
def faces(me): F = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", F); return F.reshape(-1, 3)
def drop(ob, gone):   # (points taken out)
    b = bmesh.new(); b.from_mesh(ob.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.flatnonzero(gone)], context="VERTS"); b.to_mesh(ob.data); b.free()
def only(ob): [o.select_set(o is ob) for o in S.objects]; bpy.context.view_layer.objects.active = ob
# What the file has in it: pieces that hang together. The stone they stand on goes; what he holds becomes a thing of its own.
P, F = points(hi.data), faces(hi.data); n = len(P); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(n, n)), False)[1]; low = np.full(lab.max() + 1, 9.0); high = -low; np.minimum.at(low, lab, P[:, 2]); np.maximum.at(high, lab, P[:, 2]); count = np.bincount(lab); parts = {"body": np.zeros(n, bool)}
gone = np.zeros(n, bool)
if spec.get("stone"): gone = (high[lab] < spec["stone"] + 0.006) | (P[:, 2] < spec["stone"] - 0.004)
if spec.get("held"):
    h = spec["held"]; c = np.array(h["grip"]); u = np.array(h["head"]) - c; long_ = np.linalg.norm(u); u /= long_; flat = np.cross(u, [0, 0, 1]); flat /= np.linalg.norm(flat); t = (P - c) @ u; r = np.linalg.norm(P - c - t[:, None] * u, axis=1); d = np.abs((P - c) @ flat)
    on = ((t < -h["hand"]) & (r < h["thick"])) | ((t > h["hand"]) & (r < h["thick"])) | ((np.abs(t) <= h["hand"]) & (r < h["thick"] * 0.45)) | ((t > h["blade"]) & (d < h["flat"]) & (r < h["reach"])); share = np.bincount(lab, on) / count; held = share[lab] > 0.6; held &= ~gone
    axe = hi.copy(); axe.data = hi.data.copy(); axe.name = "held"; S.collection.objects.link(axe); drop(axe, ~held); print("held", int(held.sum()), flush=True); gone |= held
drop(hi, gone); print("kept", len(hi.data.polygons), flush=True); things = [hi] + ([axe] if spec.get("held") else [])
M = hi.data.materials[0].node_tree; bs = [q for q in M.nodes if q.type == "BSDF_PRINCIPLED"][0]; mo = [q for q in M.nodes if q.type == "OUTPUT_MATERIAL"][0]; em = M.nodes.new("ShaderNodeEmission")
def lighter(ob, name, left, size):
    only(ob); lo = ob.copy(); lo.data = ob.data.copy(); lo.name = name; S.collection.objects.link(lo); only(lo); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=0.00002); bpy.ops.object.mode_set(mode="OBJECT"); d = lo.modifiers.new("d", "DECIMATE"); d.ratio = left / len(lo.data.polygons); d.use_collapse_triangulate = True; g_ = lo.vertex_groups.new(name="less") if spec.get("face") and ob is hi else None; V_ = points(lo.data) if g_ or spec.get("share") else None; H_ = np.where(V_[:, 2] > spec["face"][0], 0.3, 1.0) if g_ else None
    if spec.get("share") and ob is hi:   # ([[x0, x1, y0, y1, z0, z1], how much finer its picture, how much of its triangles may go]: what one looks at from near)
        g_ = g_ or lo.vertex_groups.new(name="less"); H_ = np.ones(len(V_))
        for (x0, x1, y0, y1, z0, z1), _, v_ in spec["share"]: H_[(V_[:, 0] > x0) & (V_[:, 0] < x1) & (V_[:, 1] > y0) & (V_[:, 1] < y1) & (V_[:, 2] > z0) & (V_[:, 2] < z1)] = v_
    [g_.add(np.flatnonzero(H_ == v_).tolist(), float(v_), "REPLACE") for v_ in np.unique(H_)] if g_ else None; d.vertex_group = "less" if g_ else ""; bpy.ops.object.modifier_apply(modifier="d"); lo.data.polygons.foreach_set("use_smooth", [True] * len(lo.data.polygons))
    if (spec.get("face") or spec.get("share")) and ob is hi:   # (the head gets more of the picture: [from what height, how many times finer])
        me = lo.data; F = faces(me); n_ = len(me.loops); U = np.empty(n_ * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", U); U = U.reshape(-1, 2); key = np.unique(np.c_[F.ravel(), np.round(U * 8192).astype(np.int64)], axis=0, return_inverse=True)[1].reshape(-1, 3); m_ = key.max() + 1; l_ = connected_components(coo_matrix((np.ones(len(key) * 2), (np.r_[key[:, 0], key[:, 1]], np.r_[key[:, 1], key[:, 2]])), shape=(m_, m_)), False)[1][key[:, 0]]; mid_ = np.stack([np.bincount(l_, points(me)[F][..., k_].mean(1)) / np.bincount(l_) for k_ in range(3)], 1)
        for (x0, x1, y0, y1, z0, z1), k_, _ in spec.get("share") or [[[-9, 9, -9, 9, spec["face"][0], 9], spec["face"][1], 0]]: q_ = mid_[l_]; on = np.repeat((q_[:, 0] > x0) & (q_[:, 0] < x1) & (q_[:, 1] > y0) & (q_[:, 1] < y1) & (q_[:, 2] > z0) & (q_[:, 2] < z1), 3); U[on] *= k_
        me.uv_layers[0].data.foreach_set("uv", U.ravel()); print("finer", int(on.sum() / 3), flush=True)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(margin=0.001, rotate=True); bpy.ops.object.mode_set(mode="OBJECT"); print(name, len(lo.data.polygons), "triangles", flush=True)
    mat = bpy.data.materials.new(name); mat.use_nodes = True; lo.data.materials.clear(); lo.data.materials.append(mat); N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; B = S.render.bake; B.use_selected_to_active = True; B.cage_extrusion = 0.006; B.max_ray_distance = 0.02; B.margin = 5; ob.select_set(True); maps = {}
    def link(socket): M.links.new(socket, em.inputs[0]) if socket else None; M.links.new(em.outputs[0], mo.inputs[0])
    for kind in ("colour", "rough", "glow", "slopes"):
        frm = {"colour": "Base Color", "rough": "Roughness", "glow": "Emission Color"}.get(kind); frm = bs.inputs[frm].links[0].from_node if frm and bs.inputs[frm].links else None
        if kind == "glow" and frm is None: continue
        if kind in ("colour", "rough") and frm is None: frm = M.nodes.new("ShaderNodeRGB"); v = bs.inputs[{"colour": "Base Color", "rough": "Roughness"}[kind]].default_value; frm.outputs[0].default_value = v if kind == "colour" else (0, min(0.6, v), 0, 1)   # (the find has no picture for it)
        if kind == "slopes": M.links.new(bs.outputs[0], mo.inputs[0])
        else: link(frm.inputs[0].links[0].from_socket if frm.type == "SEPARATE_COLOR" else frm.outputs[0])
        i = bpy.data.images.new(f"{name}-{kind}", size, size); i.colorspace_settings.name = "sRGB" if kind in ("colour", "glow") else "Non-Color"; q = N.nodes.new("ShaderNodeTexImage"); q.image = i; N.nodes.active = q; bpy.ops.object.bake(type="NORMAL" if kind == "slopes" else "EMIT"); i.filepath_raw = f"{out}/{name}-{kind}.png"; i.file_format = "PNG"; i.save(); i.pack(); maps[kind] = q
    N.links.new(maps["colour"].outputs[0], p.inputs["Base Color"]); k = N.nodes.new("ShaderNodeNormalMap"); N.links.new(maps["slopes"].outputs[0], k.inputs["Color"]); N.links.new(k.outputs[0], p.inputs["Normal"]); k = N.nodes.new("ShaderNodeSeparateColor"); N.links.new(maps["rough"].outputs[0], k.inputs[0]); N.links.new(k.outputs[1], p.inputs["Roughness"]); N.links.new(k.outputs[2], p.inputs["Metallic"])
    if "glow" in maps: N.links.new(maps["glow"].outputs[0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 1.0
    print(name, "drawn over", flush=True); return lo
new = [lighter(hi, f"{who}", many, side)] + ([lighter(axe, f"{who}-held", 8000, side // 2)] if spec.get("held") else []); body = new[0]
for o in things: bpy.data.objects.remove(o)
for i in list(bpy.data.images):
    if not i.name.startswith(who): bpy.data.images.remove(i)
bpy.ops.wm.save_as_mainfile(filepath=f"{out}/{who}.blend"); print("written", flush=True)
