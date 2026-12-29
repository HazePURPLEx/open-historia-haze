# blender-python fine-body.py <body.glb> <out folder> <who in own-bodies.json: "fine">   A find with few triangles, in separate parts, made rounder: the body's parts are smoothed, thin parts (wings) divided oftener, so their edge is a curve. Then mend.py, own-bones.py as for the others.
# spec: size: how much larger; round: how many times the body is divided; thin: {"y": parts that reach further back than this are thin, "points": and have fewer points than this}
import sys, json, bpy, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
src, out, who = sys.argv[1:4]; h = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]["fine"]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src, merge_vertices=True); o = [q for q in S.objects if q.type == "MESH"][0]; o.parent = None; o.name = o.data.name = who; [bpy.data.objects.remove(q) for q in list(S.objects) if q is not o]; me = o.data
def points(me): P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); return P.reshape(-1, 3)
P = points(me) * h["size"]; me.vertices.foreach_set("co", P.ravel()); E = np.array([e.vertices[:] for e in me.edges]); lab = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(len(P),) * 2), False)[1]
back = np.full(lab.max() + 1, -9.0); np.maximum.at(back, lab, P[:, 1]); size = np.bincount(lab); thin = (back > h["thin"]["y"]) & (size < h["thin"]["points"]); on = thin[lab]
def part(pick, name):
    q = o.copy(); q.data = me.copy(); q.name = name; S.collection.objects.link(q); import bmesh; b = bmesh.new(); b.from_mesh(q.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.flatnonzero(~pick)], context="VERTS"); b.to_mesh(q.data); b.free(); return q
def only(q): [k.select_set(k is q) for k in S.objects]; bpy.context.view_layer.objects.active = q
a, w = part(~on, "a"), part(on, "w"); bpy.data.objects.remove(o)
for q, kind, n in ((a, "CATMULL_CLARK", h["round"]), (w, "CATMULL_CLARK", 3)):
    m = q.modifiers.new("s", "SUBSURF"); m.subdivision_type = kind; m.levels = m.render_levels = n; m.use_limit_surface = False; only(q); bpy.ops.object.modifier_apply(modifier="s"); m = q.modifiers.new("t", "TRIANGULATE"); bpy.ops.object.modifier_apply(modifier="t")
    if len(q.data.polygons) > h.get("most", 70000): m = q.modifiers.new("d", "DECIMATE"); m.ratio = h.get("most", 70000) / len(q.data.polygons); bpy.ops.object.modifier_apply(modifier="d")
    print(q.name, len(q.data.polygons), "triangles", flush=True)
only(a); w.select_set(True); bpy.ops.object.join(); a.name = a.data.name = who; a.data.polygons.foreach_set("use_smooth", [True] * len(a.data.polygons))
if a.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
m = a.data.materials[0]; m.name = who; m.use_backface_culling = False
for q, name in zip([k for k in m.node_tree.nodes if k.type == "TEX_IMAGE"], ("a", "b", "c")): pass
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=f"{out}/{who}.blend"); print("written", flush=True)
