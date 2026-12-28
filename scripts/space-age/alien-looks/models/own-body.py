# blender-python own-body.py <body.glb> <out folder> <who in own-bodies.json> [triangles] [picture]   A whole Meshy body made light and given bones, so that it can walk. The joints are placed by hand (own-bodies.json).
# The bones' pull is worked out on a closed, simple copy of the body, where Blender can do it, and laid over to the real one. A trial; nothing in the game is changed.
import sys, json, bpy, bmesh, numpy as np
from mathutils import Vector
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
src, out, who, many, side = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 80000, int(sys.argv[5]) if len(sys.argv) > 5 else 2048; spec = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]; J = {k: Vector(v) for k, v in spec["joints"].items()}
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
    only(ob); lo = ob.copy(); lo.data = ob.data.copy(); lo.name = name; S.collection.objects.link(lo); only(lo); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=0.00002); bpy.ops.object.mode_set(mode="OBJECT"); d = lo.modifiers.new("d", "DECIMATE"); d.ratio = left / len(lo.data.polygons); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d"); lo.data.polygons.foreach_set("use_smooth", [True] * len(lo.data.polygons))
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(margin=0.001, rotate=True); bpy.ops.object.mode_set(mode="OBJECT"); print(name, len(lo.data.polygons), "triangles", flush=True)
    mat = bpy.data.materials.new(name); mat.use_nodes = True; lo.data.materials.clear(); lo.data.materials.append(mat); N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; B = S.render.bake; B.use_selected_to_active = True; B.cage_extrusion = 0.006; B.max_ray_distance = 0.02; B.margin = 5; ob.select_set(True); maps = {}
    def link(socket): M.links.new(socket, em.inputs[0]) if socket else None; M.links.new(em.outputs[0], mo.inputs[0])
    for kind in ("colour", "rough", "glow", "slopes"):
        frm = {"colour": "Base Color", "rough": "Roughness", "glow": "Emission Color"}.get(kind); frm = bs.inputs[frm].links[0].from_node if frm and bs.inputs[frm].links else None
        if kind == "glow" and frm is None: continue
        if kind == "slopes": M.links.new(bs.outputs[0], mo.inputs[0])
        else: link(frm.inputs[0].links[0].from_socket if frm.type == "SEPARATE_COLOR" else frm.outputs[0])
        i = bpy.data.images.new(f"{name}-{kind}", size, size); i.colorspace_settings.name = "sRGB" if kind in ("colour", "glow") else "Non-Color"; q = N.nodes.new("ShaderNodeTexImage"); q.image = i; N.nodes.active = q; bpy.ops.object.bake(type="NORMAL" if kind == "slopes" else "EMIT"); i.filepath_raw = f"{out}/{name}-{kind}.png"; i.file_format = "PNG"; i.save(); i.pack(); maps[kind] = q
    N.links.new(maps["colour"].outputs[0], p.inputs["Base Color"]); k = N.nodes.new("ShaderNodeNormalMap"); N.links.new(maps["slopes"].outputs[0], k.inputs["Color"]); N.links.new(k.outputs[0], p.inputs["Normal"]); k = N.nodes.new("ShaderNodeSeparateColor"); N.links.new(maps["rough"].outputs[0], k.inputs[0]); N.links.new(k.outputs[1], p.inputs["Roughness"]); N.links.new(k.outputs[2], p.inputs["Metallic"])
    if "glow" in maps: N.links.new(maps["glow"].outputs[0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 1.0
    print(name, "drawn over", flush=True); return lo
new = [lighter(hi, f"{who}", many, side)] + ([lighter(axe, f"{who}-held", 8000, side // 2)] if spec.get("held") else []); body = new[0]
# The bones.
arm = bpy.data.objects.new(f"{who}-bones", bpy.data.armatures.new("bones")); S.collection.objects.link(arm); only(arm); bpy.ops.object.mode_set(mode="EDIT"); E = arm.data.edit_bones
LINE = [("hips", "hips", "spine", None), ("spine", "spine", "chest", "hips"), ("chest", "chest", "neck", "spine"), ("neck", "neck", "head", "chest"), ("head", "head", "top", "neck")]
for s in "RL": LINE += [(f"clav{s}", f"clav{s}", f"arm{s}", "chest"), (f"arm{s}", f"arm{s}", f"fore{s}", f"clav{s}"), (f"fore{s}", f"fore{s}", f"hand{s}", f"arm{s}"), (f"hand{s}", f"hand{s}", f"tip{s}", f"fore{s}"), (f"leg{s}", f"leg{s}", f"shin{s}", "hips"), (f"shin{s}", f"shin{s}", f"foot{s}", f"leg{s}"), (f"foot{s}", f"foot{s}", f"toe{s}", f"shin{s}")]
for k in range(1, 20):
    if f"tail{k + 1}" in J: LINE.append((f"tail{k}", f"tail{k}", f"tail{k + 1}", "hips" if k == 1 else f"tail{k - 1}"))
for name, a, b, up in LINE: e = E.new(name); e.head, e.tail = J[a], J[b]; e.parent = E[up] if up else None; e.roll = 0
bpy.ops.object.mode_set(mode="OBJECT")
# How much each bone pulls each point: by how near it lies to the bone through the body, on the simple copy.
proxy = body.copy(); proxy.data = body.data.copy(); S.collection.objects.link(proxy); only(proxy); proxy.data.remesh_voxel_size = spec.get("grain", 0.011); bpy.ops.object.voxel_remesh(); print("simple copy", len(proxy.data.vertices), flush=True); arm.select_set(True); proxy.select_set(True); bpy.context.view_layer.objects.active = arm; bpy.ops.object.parent_set(type="ARMATURE_AUTO")
names = [l[0] for l in LINE]; Q = points(proxy.data); W = np.zeros((len(Q), len(names)), np.float32); G = {g.index: names.index(g.name) for g in proxy.vertex_groups if g.name in names}
for v in proxy.data.vertices:
    for g in v.groups:
        if g.group in G: W[v.index, G[g.group]] = g.weight
print("without any pull", int((W.sum(1) < 0.01).sum()), "of", len(W), flush=True); has = W.sum(1) > 0.01; P = points(body.data); d, i = cKDTree(Q[has]).query(P, k=6, workers=-1); w = 1 / (d + 0.002); X = (W[has][i] * w[..., None]).sum(1) / w.sum(1)[:, None]
# (hard plates and small loose things move as one: each small piece takes one pull all over)
F = faces(body.data); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(P),) * 2), False)[1]; c = np.bincount(lab); size = np.zeros(len(c)); lo_, hi_ = np.full((len(c), 3), 9.0), np.full((len(c), 3), -9.0); np.minimum.at(lo_, lab, P); np.maximum.at(hi_, lab, P); size = (hi_ - lo_).max(1); mean = np.stack([np.bincount(lab, X[:, k]) / c for k in range(X.shape[1])], 1); small = (size < 0.09)[lab]; X[small] = mean[lab[small]]
X[X < 0.02] = 0; top = np.argsort(-X, 1)[:, 4:]; np.put_along_axis(X, top, 0, 1); X /= X.sum(1, keepdims=True); body.vertex_groups.clear()
for k, name in enumerate(names):
    g = body.vertex_groups.new(name=name); q = np.round(X[:, k] * 100).astype(int)
    for v in np.unique(q[q > 0]): g.add(np.flatnonzero(q == v).tolist(), v / 100, "REPLACE")
m = body.modifiers.new("bones", "ARMATURE"); m.object = arm; body.parent = arm
for o in new[1:]: o.vertex_groups.new(name=spec["held"]["bone"]).add(list(range(len(o.data.vertices))), 1.0, "REPLACE"); m = o.modifiers.new("bones", "ARMATURE"); m.object = arm; o.parent = arm
for o in things + [proxy]: bpy.data.objects.remove(o)
for i in list(bpy.data.images):
    if not i.name.startswith(who): bpy.data.images.remove(i)
bpy.ops.wm.save_as_mainfile(filepath=f"{out}/{who}.blend"); print("written", flush=True)
