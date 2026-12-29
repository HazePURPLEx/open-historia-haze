# blender-python far-body.py <light/who-b.blend> <out.blend> [triangles]   The copy for far away of a body put together from several files. Hair in shreds and lace don't let themselves be thinned, so the smooth parts would crumple instead:
# here the whole outer skin is made anew from small cubes, thinned evenly, and takes colours and bones from the near body. Then into-game.py <folder of out.blend> <out folder> <who> far.
import sys, bpy, numpy as np
src, out = sys.argv[1:3]; many = int(sys.argv[3]) if len(sys.argv) > 3 else 11800; deep = float(sys.argv[4]) if len(sys.argv) > 4 else 99   # (deep: what something else hides from further away than this stays, such as a robe behind a wide sleeve)
bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene; o = max((q for q in S.objects if q.type == "MESH"), key=lambda q: len(q.data.vertices)); arm = next(q for q in S.objects if q.type == "ARMATURE"); name = o.name
def only(q): [k.select_set(k is q) for k in S.objects]; bpy.context.view_layer.objects.active = q
def do(q, kind, **how):
    only(q); m = q.modifiers.new("t", kind); [setattr(m, k, v) for k, v in how.items()]; q.modifiers.move(len(q.modifiers) - 1, 0); bpy.ops.object.modifier_apply(modifier="t")
n = o.copy(); n.data = o.data.copy(); S.collection.objects.link(n); [n.modifiers.remove(m) for m in list(n.modifiers)]; n.vertex_groups.clear(); mw = o.matrix_world.copy()
do(n, "SOLIDIFY", thickness=0.012, offset=0, use_rim=True); do(n, "REMESH", mode="VOXEL", voxel_size=0.0085)   # (cloth as thin as paper gets a little body first)
import bmesh; b = bmesh.new(); b.from_mesh(n.data)   # (what lies inside, the inner side of cloth and hollow, is not seen from far away)
seen, parts = set(), []
for v in b.verts:
    if v in seen: continue
    st, c = [v], []; seen.add(v)
    while st:
        q = st.pop(); c.append(q)
        for e in q.link_edges:
            r = e.other_vert(q)
            if r not in seen: seen.add(r); st.append(r)
    parts.append(c)
bmesh.ops.delete(b, geom=[v for c in parts if len(c) < 200 for v in c], context="VERTS"); b.to_mesh(n.data); b.free()
from mathutils.bvhtree import BVHTree; from mathutils import Vector
t = BVHTree.FromObject(n, bpy.context.evaluated_depsgraph_get()); ways = [Vector((np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h))) for h in (0.0, 0.5, -0.3) for a in np.linspace(0, 2 * np.pi, 16, endpoint=False)]; me = n.data; hid = np.array([not any(w.dot(p.normal) > 0.05 and ((lambda h_: h_[0] is None or h_[3] > deep)(t.ray_cast(p.center + p.normal * 0.0008, w))) for w in ways) for p in me.polygons]); print("cubes", len(me.polygons), "never seen", int(hid.sum()), flush=True)
F = [list(p.vertices) for p in me.polygons]; near_ = np.zeros(len(me.vertices), bool); I = np.concatenate(F); at = np.repeat(np.arange(len(F)), [len(f) for f in F])
for _ in range(5): near_[I[~hid[at]]] = True; hid = hid & ~np.bincount(at, near_[I]).astype(bool)   # (a border of a few cubes round everything seen, or the edges fray)
print("taken out", int(hid.sum()), flush=True)
b = bmesh.new(); b.from_mesh(me); b.faces.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.faces[i] for i in np.flatnonzero(hid)], context="FACES"); b.to_mesh(me); b.free()
do(n, "TRIANGULATE")
g = n.vertex_groups.new(name="face"); J = arm.data.bones["head"].head_local; top = max(v.co.z for v in n.data.vertices); g.add([v.index for v in n.data.vertices if v.co.z > J.z - 0.02 and v.co.y < J.y], 1.0, "REPLACE")
do(n, "DECIMATE", ratio=many / len(n.data.polygons), vertex_group="face", invert_vertex_group=True, vertex_group_factor=0.12)
for _ in range(3):
    if len(n.data.polygons) > 12000: do(n, "DECIMATE", ratio=many / len(n.data.polygons))
n.vertex_groups.clear(); print("far", len(n.data.polygons), "triangles", flush=True)
# One picture for everything.
only(n); [n.data.uv_layers.remove(u) for u in list(n.data.uv_layers)]; n.data.uv_layers.new(name="UVMap"); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=0.003); bpy.ops.object.mode_set(mode="OBJECT"); n.data.polygons.foreach_set("use_smooth", [True] * len(n.data.polygons)); n.data.update()
S.render.engine = "CYCLES"; S.cycles.samples = 1; S.cycles.use_denoising = False; mats = list(o.data.materials); mat = bpy.data.materials.new(name + "-far"); mat.use_nodes = True; n.data.materials.clear(); n.data.materials.append(mat); n.data.polygons.foreach_set("material_index", [0] * len(n.data.polygons)); N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; B = S.render.bake; B.use_selected_to_active = True; B.cage_extrusion = 0.009; B.max_ray_distance = 0.03; B.margin = 6
hold = [m for m in o.modifiers if m.type == "ARMATURE"]; [setattr(m, "show_render", False) for m in hold]
def take(key):
    i = bpy.data.images.new(f"{name}-far-{key}", 1024, 1024); i.colorspace_settings.name = "sRGB" if key == "colour" else "Non-Color"; f = N.nodes.new("ShaderNodeTexImage"); f.image = i; N.nodes.active = f; back = []
    for m in mats:
        T = m.node_tree; bs = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; end = [q for q in T.nodes if q.type == "OUTPUT_MATERIAL"][0]; e = T.nodes.new("ShaderNodeEmission"); s = bs.inputs["Base Color" if key == "colour" else "Roughness"]
        if s.links: T.links.new(s.links[0].from_socket, e.inputs[0])
        else: v = s.default_value; e.inputs[0].default_value = tuple(v) if key == "colour" else (v, v, v, 1)
        back.append((T, end, bs)); T.links.new(e.outputs[0], end.inputs[0])
    only(n); o.select_set(True); bpy.context.view_layer.objects.active = n; bpy.ops.object.bake(type="EMIT"); [T.links.new(bs.outputs[0], end.inputs[0]) for T, end, bs in back]; i.pack(); return f
c = take("colour"); N.links.new(c.outputs[0], p.inputs["Base Color"]); r = take("rough"); N.links.new(r.outputs[0], p.inputs["Roughness"])
# The bones: each point as the nearest places of the near body.
from scipy.spatial import cKDTree
P = np.array([v.co[:] for v in o.data.vertices]); Q = np.array([v.co[:] for v in n.data.vertices]); G = [x.name for x in o.vertex_groups]; W = np.zeros((len(P), len(G)), np.float32)
for v in o.data.vertices:
    for x in v.groups: W[v.index, x.group] = x.weight
d, k = cKDTree(P).query(Q, k=4); w = 1 / (d + 0.003); X = (W[k] * w[..., None]).sum(1); X /= np.maximum(X.sum(1, keepdims=True), 1e-9)
for j, x in enumerate(G):
    g = n.vertex_groups.new(name=x)
    for v in np.flatnonzero(X[:, j] > 0.02): g.add([int(v)], float(X[v, j]), "REPLACE")
bpy.data.objects.remove(o); n.name = name; n.parent = arm; m = n.modifiers.new("Armature", "ARMATURE"); m.object = arm; bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=out); print("written", flush=True)
