# blender-python far-body.py <light/who-b.blend> <out.blend> [triangles]   The copy for far away of a body put together from several files. Hair in shreds and lace don't let themselves be thinned, so the smooth parts would crumple instead:
# here the whole outer skin is made anew from small cubes, thinned evenly, and takes colours and bones from the near body. Then into-game.py <folder of out.blend> <out folder> <who> far.
import sys, bpy, numpy as np; from mathutils.bvhtree import BVHTree; from mathutils import Vector
thin = "thin" in sys.argv; sys.argv = [q for q in sys.argv if q != "thin"]   # ("thin": a body of one smooth skin is only thinned, without the cubes, and still gets a new picture: a triangle that bridges two pieces of the old one shows as a dark slit)
src, out = sys.argv[1:3]; many = int(sys.argv[3]) if len(sys.argv) > 3 else 11800; deep = float(sys.argv[4]) if len(sys.argv) > 4 else 99   # (deep: what something else hides from further away than this stays, such as a robe behind a wide sleeve)
bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene; o = max((q for q in S.objects if q.type == "MESH"), key=lambda q: len(q.data.vertices)); arm = next(q for q in S.objects if q.type == "ARMATURE"); name = o.name
def only(q): [k.select_set(k is q) for k in S.objects]; bpy.context.view_layer.objects.active = q
def do(q, kind, **how):
    only(q); m = q.modifiers.new("t", kind); [setattr(m, k, v) for k, v in how.items()]; q.modifiers.move(len(q.modifiers) - 1, 0); bpy.ops.object.modifier_apply(modifier="t")
n = o.copy(); n.data = o.data.copy(); S.collection.objects.link(n); [n.modifiers.remove(m) for m in list(n.modifiers)]; (None if thin else n.vertex_groups.clear()); mw = o.matrix_world.copy()
if thin: do(n, "DECIMATE", ratio=many / len(n.data.polygons))
else:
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
(None if thin else n.vertex_groups.clear()); print("far", len(n.data.polygons), "triangles", flush=True)
# One picture for everything.
only(n); [n.data.uv_layers.remove(u) for u in list(n.data.uv_layers)]; n.data.uv_layers.new(name="UVMap"); up_ = np.array([p.center.z > arm.data.bones["head"].head_local.z for p in n.data.polygons])   # (the head gets twice as much of the picture)
for on_ in (up_, ~up_):
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="DESELECT"); bpy.ops.object.mode_set(mode="OBJECT"); n.data.polygons.foreach_set("select", on_); n.data.update(); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=0.003); bpy.ops.object.mode_set(mode="OBJECT")
u_ = n.data.uv_layers[0].data; [setattr(u_[l], "uv", u_[l].uv * 0.6) for p in n.data.polygons if up_[p.index] for l in p.loop_indices]
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(margin=0.003); bpy.ops.object.mode_set(mode="OBJECT"); n.data.polygons.foreach_set("use_smooth", [True] * len(n.data.polygons)); n.data.update()
S.render.engine = "CYCLES"; S.cycles.samples = 1; S.cycles.use_denoising = False; mats = list(o.data.materials); mat = bpy.data.materials.new(name + "-far"); mat.use_nodes = True; n.data.materials.clear(); n.data.materials.append(mat); n.data.polygons.foreach_set("material_index", [0] * len(n.data.polygons)); N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; B = S.render.bake; B.use_selected_to_active = True; B.cage_extrusion = 0.009; B.max_ray_distance = 0.03; B.margin = 6
if thin: B.cage_extrusion = 0.003; B.max_ray_distance = 0.012   # (nothing lies between: what is close beside it isn't to give its colour)
hold = [m for m in o.modifiers if m.type == "ARMATURE"]; [setattr(m, "show_render", False) for m in hold]
size = 2048 if many > 20000 else 1024
def take(key):
    i = bpy.data.images.new(f"{name}-far-{key}", size, size); i.colorspace_settings.name = "sRGB" if key == "colour" else "Non-Color"; f = N.nodes.new("ShaderNodeTexImage"); f.image = i; N.nodes.active = f; back = []
    for m in mats:
        T = m.node_tree; bs = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; end = [q for q in T.nodes if q.type == "OUTPUT_MATERIAL"][0]; e = T.nodes.new("ShaderNodeEmission"); s = bs.inputs["Base Color" if key == "colour" else "Roughness"]
        if s.links: T.links.new(s.links[0].from_socket, e.inputs[0])
        else: v = s.default_value; e.inputs[0].default_value = tuple(v) if key == "colour" else (v, v, v, 1)
        back.append((T, end, bs)); T.links.new(e.outputs[0], end.inputs[0])
    only(n); o.select_set(True); bpy.context.view_layer.objects.active = n; bpy.ops.object.bake(type="EMIT"); [T.links.new(bs.outputs[0], end.inputs[0]) for T, end, bs in back]; fill(i, key); i.pack(); return f
def fill(i, key):   # (where the bake found nothing it leaves black: those points take the nearest place of the near body)
    w = i.size[0]; A = np.empty(w * w * 4, np.float32); i.pixels.foreach_get(A); A = A.reshape(w, w, 4); black = A[..., :3].max(2) < 0.004; me = n.data; me.calc_loop_triangles(); U = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", U); U = U.reshape(-1, 2) * w - 0.5; s_ = o.data; s_.calc_loop_triangles(); P_ = [v.co for v in s_.vertices]; T_ = s_.loop_triangles; tree = BVHTree.FromPolygons(P_, [t.vertices[:] for t in T_]); D = s_.uv_layers[0].data; pics = {}
    for k, m in enumerate(mats):
        b_ = [q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0].inputs["Base Color" if key == "colour" else "Roughness"]; l_ = b_.links[0].from_node if b_.links else None; l_ = l_.inputs[0].links[0].from_node if l_ is not None and l_.type != "TEX_IMAGE" and l_.inputs and l_.inputs[0].links else l_
        if l_ is not None and l_.type == "TEX_IMAGE": g_ = l_.image; h_, v_ = g_.size; B_ = np.empty(h_ * v_ * 4, np.float32); g_.pixels.foreach_get(B_); B_ = B_.reshape(v_, h_, 4)[..., :3]; pics[k] = (np.repeat(B_[..., 1:2], 3, 2) if key != "colour" else B_)
    done = 0
    for t in me.loop_triangles:
        a, b_, c = (U[l] for l in t.loops); x0, y0 = np.floor(np.minimum(np.minimum(a, b_), c) - 1).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b_), c) + 1).astype(int) + 1; x0, y0 = max(x0, 0), max(y0, 0)
        if not black[y0:y1, x0:x1].any(): continue
        d = (b_[1] - c[1]) * (a[0] - c[0]) + (c[0] - b_[0]) * (a[1] - c[1])
        for y, x in np.argwhere(black[y0:y1, x0:x1]) + (y0, x0):
            if abs(d) < 1e-9: r = np.ones(3) / 3
            else: r = np.array([((b_[1] - c[1]) * (x - c[0]) + (c[0] - b_[0]) * (y - c[1])) / d, ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d]); r = np.append(r, 1 - r.sum())
            if r.min() < -0.5 and abs(d) > 8: continue   # (the empty ground between the pieces)
            r = np.clip(r, 0, 1); r /= r.sum(); p_ = sum((me.vertices[v].co * float(q) for v, q in zip(t.vertices, r)), Vector()); at_, _, j, _ = tree.find_nearest(p_); t_ = T_[j]; k = t_.material_index
            if k not in pics: continue
            from mathutils.interpolate import poly_3d_calc
            q_ = poly_3d_calc([P_[v] for v in t_.vertices], at_); uv = sum((D[l].uv * z for l, z in zip(t_.loops, q_)), Vector((0, 0))); B_ = pics[k]; A[y, x, :3] = B_[int(uv.y % 1 * B_.shape[0]) % B_.shape[0], int(uv.x % 1 * B_.shape[1]) % B_.shape[1]]; done += 1
    i.pixels.foreach_set(A.ravel()); print("filled", key, done, flush=True)
c = take("colour"); N.links.new(c.outputs[0], p.inputs["Base Color"]); r = take("rough"); N.links.new(r.outputs[0], p.inputs["Roughness"])
# The bones: each point as the nearest places of the near body.
from scipy.spatial import cKDTree
P = np.array([v.co[:] for v in o.data.vertices]); Q = np.array([v.co[:] for v in n.data.vertices]); G = [x.name for x in o.vertex_groups]; W = np.zeros((len(P), len(G)), np.float32)
for v in o.data.vertices:
    for x in v.groups: W[v.index, x.group] = x.weight
d, k = cKDTree(P).query(Q, k=4); w = 1 / (d + 0.003); X = (W[k] * w[..., None]).sum(1); X /= np.maximum(X.sum(1, keepdims=True), 1e-9)
for j, x in enumerate(G) if not thin else ():   # (a thinned body has kept its own)
    g = n.vertex_groups.new(name=x)
    for v in np.flatnonzero(X[:, j] > 0.02): g.add([int(v)], float(X[v, j]), "REPLACE")
bpy.data.objects.remove(o); n.name = name; n.parent = arm; m = n.modifiers.new("Armature", "ARMATURE"); m.object = arm; bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=out); print("written", flush=True)
