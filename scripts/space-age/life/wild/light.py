# blender-python light.py <folder of apart.py> <name> <out> <triangles> <picture> [skin]   One thing made light, and its colours, bumps and shine drawn over on to it: <out>/<name>.npz (three finenesses) and -colour, -slopes, -rough, -where.png
import sys, bpy, numpy as np, os
src, name, out, many, side = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = 1; S.cycles.use_denoising = False; S.render.threads_mode = "FIXED"; S.render.threads = int(os.environ.get("THREADS", 2))
z = np.load(f"{src}/{name}.npz"); P, U, F = z["P"], z["U"], z["F"]; low, high = P.min(0), P.max(0); mid = np.array([(low[0] + high[0]) / 2, low[1], (low[2] + high[2]) / 2]); P = P - mid; P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)   # (Blender: z up)
def only(ob): [o.select_set(o is ob) for o in S.objects]; bpy.context.view_layer.objects.active = ob
me = bpy.data.meshes.new("hi"); me.vertices.add(len(P)); me.vertices.foreach_set("co", P.ravel()); me.loops.add(len(F) * 3); me.loops.foreach_set("vertex_index", F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, len(F) * 3, 3)); me.polygons.foreach_set("use_smooth", [True] * len(F)); uv = me.uv_layers.new(name="uv"); V = U[F.ravel()].copy(); V[:, 1] = 1 - V[:, 1]; uv.data.foreach_set("uv", V.ravel()); me.update(); me.validate(); hi = bpy.data.objects.new("hi", me); S.collection.objects.link(hi)
only(hi); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=0.000004); bpy.ops.object.mode_set(mode="OBJECT")
mat = bpy.data.materials.new("hi"); mat.use_nodes = True; M = mat.node_tree; N = M.nodes; bs = [q for q in N if q.type == "BSDF_PRINCIPLED"][0]; mo = [q for q in N if q.type == "OUTPUT_MATERIAL"][0]; em = N.new("ShaderNodeEmission"); T = {}
for k in ("colour", "rough", "slopes"): f = [x for x in os.listdir(src) if x.startswith(k + ".")][0]; q = N.new("ShaderNodeTexImage"); q.image = bpy.data.images.load(f"{src}/{f}"); q.image.colorspace_settings.name = "sRGB" if k == "colour" else "Non-Color"; T[k] = q
nm = N.new("ShaderNodeNormalMap"); M.links.new(T["slopes"].outputs[0], nm.inputs["Color"]); M.links.new(nm.outputs[0], bs.inputs["Normal"]); geo = N.new("ShaderNodeNewGeometry"); add = N.new("ShaderNodeVectorMath"); add.operation = "ADD"; add.inputs[1].default_value = (0.5, 0.5, 0.2); M.links.new(geo.outputs["Position"], add.inputs[0]); me.materials.append(mat)
def lighter(of, left, called):
    lo = of.copy(); lo.data = of.data.copy(); lo.name = called; S.collection.objects.link(lo); only(lo); d = lo.modifiers.new("d", "DECIMATE"); d.ratio = left / (len(lo.data.loops) - 2 * len(lo.data.polygons)); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d"); lo.data.polygons.foreach_set("use_smooth", [True] * len(lo.data.polygons)); return lo
base = hi
if len(sys.argv) > 6:   # (`skin`: fur full of little holes can't be made light. It gets one closed skin first, as fine as this part of its size.)
    base = hi.copy(); base.data = hi.data.copy(); S.collection.objects.link(base); only(base); r = base.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = float((P.max(0) - P.min(0)).max()) * float(sys.argv[6]); bpy.ops.object.modifier_apply(modifier="r"); print("skin", len(base.data.polygons), flush=True)
lo = lighter(base, many, "lo"); lo.data.materials.clear(); only(lo); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=1.1, island_margin=0.002, area_weight=0.3); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(margin=0.0025, rotate=True); bpy.ops.object.mode_set(mode="OBJECT"); own = bpy.data.materials.new("lo"); own.use_nodes = True; lo.data.materials.append(own)
span = float((P.max(0) - P.min(0)).max()); B = S.render.bake; B.use_selected_to_active = True; B.cage_extrusion = span * 0.02; B.max_ray_distance = span * 0.06; B.margin = 6
for k in ("colour", "rough", "where", "slopes"):
    size = side if k != "where" else side // 2; i = bpy.data.images.new(k, size, size, float_buffer=k == "where"); i.colorspace_settings.name = "sRGB" if k == "colour" else "Non-Color"; q = own.node_tree.nodes.new("ShaderNodeTexImage"); q.image = i; own.node_tree.nodes.active = q
    if k == "slopes": M.links.new(bs.outputs[0], mo.inputs[0])
    else: M.links.new(add.outputs[0] if k == "where" else T[k].outputs[0], em.inputs[0]); M.links.new(em.outputs[0], mo.inputs[0])
    only(lo); hi.select_set(True); bpy.ops.object.bake(type="NORMAL" if k == "slopes" else "EMIT"); a = np.empty(size * size * 4, np.float32); i.pixels.foreach_get(a); np.save(f"{out}/{name}-{k}.npy", (a.reshape(size, size, 4)[::-1, :, :3] * (1 if k == "where" else 255)).astype(np.float32 if k == "where" else np.uint8))
def rows(ob):   # (a point for each place on the picture)
    me = ob.data; n = len(me.loops); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3); vi = np.empty(n, np.int32); me.loops.foreach_get("vertex_index", vi); no = np.empty(n * 3, np.float32); me.corner_normals.foreach_get("vector", no); no = no.reshape(-1, 3); u = np.empty(n * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", u); u = u.reshape(-1, 2)
    key = np.concatenate([vi[:, None], np.round(u * 8192).astype(np.int32)], 1); _, first, to = np.unique(key, axis=0, return_index=True, return_inverse=True); p, m = co[vi[first]], no[first]; return dict(p=np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1), n=np.stack([m[:, 0], m[:, 2], -m[:, 1]], 1), u=np.stack([u[first][:, 0], 1 - u[first][:, 1]], 1), f=to.reshape(-1, 3).astype(np.int32))
mid_ = lighter(lo, max(1400, many // 5), "mid"); far = lighter(mid_, 380, "far"); made = {}
for k, ob in (("lo", lo), ("mid", mid_), ("far", far)):
    for a, v in rows(ob).items(): made[f"{k}_{a}"] = v
    print(name, k, len(ob.data.polygons), len(made[f"{k}_p"]), flush=True)
np.savez(f"{out}/{name}.npz", **made)
