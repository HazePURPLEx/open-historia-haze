# blender-python own-head.py <head.glb> <out folder> [triangles] [picture] [parts.npz]   A Meshy head with its hair and jewels on, made light enough to draw, its form kept in a picture of its slopes,
# and its neck laid on the neck of the `seer` body of base-out.js. A trial for the design pictures; nothing in the game is changed.
import sys, json, bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
src, out, many, side = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 100000, int(sys.argv[4]) if len(sys.argv) > 4 else 2048
SCALE, CHIN, NOSE, ON = 0.186, -0.51, -0.709, (0.0, 1.62, 0.178)   # its size, the chin's height and the nose's tip in the file, and where they go on the body
soft = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = 1; S.cycles.use_denoising = False
bpy.ops.import_scene.gltf(filepath=src, merge_vertices=True); hi = [o for o in S.objects if o.type == "MESH"][0]
def points(me): P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); return P.reshape(-1, 3)
lo = hi.copy(); lo.data = hi.data.copy(); S.collection.objects.link(lo); P = points(lo.data); print("before", len(lo.data.polygons), flush=True)
# First the hair, then the face: Blender leaves alone what has no weight. The face keeps two triangles in five.
def fewer(on, left):
    P = points(lo.data); face = (P[:, 1] < -0.2) & (np.abs(P[:, 0]) < 0.42) & (P[:, 2] > -0.56) & (P[:, 2] < 0.56); F = np.empty(len(lo.data.polygons) * 3, np.int32); lo.data.polygons.foreach_get("vertices", F); inside = face[F.reshape(-1, 3)].any(1).sum(); g = lo.vertex_groups.new(name="on"); g.add([int(i) for i in np.flatnonzero(face == on)], 1.0, "REPLACE")
    d = lo.modifiers.new("d", "DECIMATE"); d.ratio = (left + (len(lo.data.polygons) - inside if on else inside)) / len(lo.data.polygons); d.vertex_group = "on"; d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d"); lo.vertex_groups.remove(lo.vertex_groups["on"]); print("left", len(lo.data.polygons), flush=True)
bpy.context.view_layer.objects.active = lo; [o.select_set(o is lo) for o in S.objects]; fewer(False, int(many * 0.6)); fewer(True, int(many * 0.4))
P = points(lo.data); near = (P[:, 1] < -0.3) & (abs(P[:, 0]) < 0.4) & (P[:, 2] > -0.52) & (P[:, 2] < 0.5); F = np.empty(len(lo.data.polygons) * 3, np.int32); lo.data.polygons.foreach_get("vertices", F); F = F.reshape(-1, 3); inface = near[F].all(1); print("after", len(F), "of them in the face", int(inface.sum()), flush=True)
# The file's own flat lay is kept, with the pieces of the face made larger, and packed again. (Laid flat anew, the hair falls into thousands of crumbs.)
import bmesh
b = bmesh.new(); b.from_mesh(lo.data); b.faces.ensure_lookup_table(); U = b.loops.layers.uv.active; seen = np.zeros(len(b.faces), bool); pieces = 0
for f0 in b.faces:
    if seen[f0.index]: continue
    isle, todo = [], [f0]; pieces += 1; seen[f0.index] = True
    while todo:
        f = todo.pop(); isle.append(f)
        for l in f.loops:
            for m in l.edge.link_loops:
                if m.face is f or seen[m.face.index]: continue
                a0, a1, b0, b1 = l[U].uv, l.link_loop_next[U].uv, m[U].uv, m.link_loop_next[U].uv
                if (a0 - b1).length_squared < 1e-12 and (a1 - b0).length_squared < 1e-12: seen[m.face.index] = True; todo.append(m.face)
    if np.mean([inface[f.index] for f in isle]) > 0.5:
        for f in isle:
            for l in f.loops: l[U].uv *= 2.2
b.to_mesh(lo.data); b.free(); print("pieces", pieces, flush=True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(margin=0.0012, rotate=True); bpy.ops.object.mode_set(mode="OBJECT"); print("laid flat", flush=True)
lo.data.polygons.foreach_set("use_smooth", [True] * len(lo.data.polygons)); hi.data.polygons.foreach_set("use_smooth", [True] * len(hi.data.polygons)); lo.data.update()
mat = bpy.data.materials.new("lo"); mat.use_nodes = True; lo.data.materials.clear(); lo.data.materials.append(mat); S.render.bake.use_selected_to_active = True; S.render.bake.cage_extrusion = 0.012; S.render.bake.max_ray_distance = 0.03; S.render.bake.margin = 6; hi.select_set(True)
hm = hi.data.materials[0]; T = hm.node_tree; tex = [n for n in T.nodes if n.type == "TEX_IMAGE"][0]; glow = T.nodes.new("ShaderNodeEmission"); T.links.new(tex.outputs[0], glow.inputs[0]); T.links.new(glow.outputs[0], [n for n in T.nodes if n.type == "OUTPUT_MATERIAL"][0].inputs[0])
for kind, name in (("EMIT", "colour"), ("NORMAL", "slopes")):
    i = bpy.data.images.new(name, side, side); i.colorspace_settings.name = "sRGB" if kind == "EMIT" else "Non-Color"; n = mat.node_tree.nodes.new("ShaderNodeTexImage"); n.image = i; mat.node_tree.nodes.active = n; bpy.ops.object.bake(type=kind); i.filepath_raw = f"{out}/{name}.png"; i.file_format = "PNG"; i.save(); print("baked", name, flush=True)
# The light head as a file of its own, as it came but smaller, for the tool that gives heads their eyelids and mouth (tools/scene-maker-heads/head.py).
G = mat.node_tree; p_ = [n for n in G.nodes if n.type == "BSDF_PRINCIPLED"][0]; maps = {n.image.name: n for n in G.nodes if n.type == "TEX_IMAGE"}; G.links.new(maps["colour"].outputs[0], p_.inputs["Base Color"]); nm = G.nodes.new("ShaderNodeNormalMap"); G.links.new(maps["slopes"].outputs[0], nm.inputs["Color"]); G.links.new(nm.outputs[0], p_.inputs["Normal"])
flat = bpy.data.images.new("rough", side, side); flat.colorspace_settings.name = "Non-Color"; flat.generated_color = (0, 0.55, 0, 1); flat.filepath_raw = f"{out}/rough.png"; flat.file_format = "PNG"; flat.save(); q_ = G.nodes.new("ShaderNodeTexImage"); q_.image = flat; sep = G.nodes.new("ShaderNodeSeparateColor"); G.links.new(q_.outputs[0], sep.inputs[0]); G.links.new(sep.outputs[1], p_.inputs["Roughness"]); G.links.new(sep.outputs[2], p_.inputs["Metallic"])
hi.select_set(False); lo.select_set(True); bpy.ops.export_scene.gltf(filepath=f"{out}/light.glb", use_selection=True, export_format="GLB", export_animations=False); print("light file written", flush=True)
# On to the body: turned the way the scene maker counts (y up, z forward), its neck laid on the body's own, the flared foot and the lid under it cut off.
P = points(lo.data); Q = np.stack([P[:, 0] * SCALE + ON[0], (P[:, 2] - CHIN) * SCALE + ON[1], ON[2] - (P[:, 1] - NOSE) * SCALE], 1); o = json.load(open("/tmp/al/base/seer.json")); a = -o["yaw_spine05"]; r = o["bones"]["neck01"]; B = np.array(o["pos"], np.float64).reshape(-1, 3); x, z = B[:, 0] - r[0], B[:, 2] - r[2]; B[:, 0], B[:, 2] = x * np.cos(a) + z * np.sin(a), -x * np.sin(a) + z * np.cos(a)
body = BVHTree.FromPolygons([Vector(p) for p in B], [tuple(t) for t in np.array(o["ix"])[o["head"]:].reshape(-1, 3).tolist()]); mid = np.array([0.0, 0.02]); dx, dz = Q[:, 0] - mid[0], Q[:, 2] - mid[1]; far = np.hypot(dx, dz); c = dz / np.maximum(far, 1e-6)
foot = -0.67 - 0.045 * np.maximum(c, 0) ** 2   # (how low the cut lies: under the ring round her neck)
lim = SCALE * (np.interp(P[:, 2], [-0.95, -0.8, -0.7, -0.6, -0.5], [0.5, 0.46, 0.4, 0.33, 0.3]) + 0.03 * np.maximum(c, 0)); skin = (far < lim) & (P[:, 2] < -0.5); w = np.where(skin, soft(foot + 0.2, foot + 0.05, P[:, 2]), 0); drop = 0; me = lo.data; nor = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("normal", nor); nor = nor.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1]
for n in np.flatnonzero(w > 0):
    way = Vector((dx[n] / far[n], 0, dz[n] / far[n])); hit = body.ray_cast(Vector((mid[0], Q[n, 1], mid[1])) + way * 0.3, -way, 0.3)
    if hit[0] is None: continue
    k = (0.3 - hit[3] + 0.0007 - far[n]) * w[n]; Q[n, 0] += way.x * k; Q[n, 2] += way.z * k; drop = max(drop, abs(k)); t = np.array(hit[1]); t *= np.sign(t @ np.array(way)) or 1; nor[n] = nor[n] * (1 - w[n]) + t * w[n]
keep = ~((skin & (P[:, 2] < foot))[F].any(1)); F2 = np.flatnonzero(keep); print("cut", int((~keep).sum()), "neck moved at most", round(float(drop), 4), "left", len(F2), flush=True)
uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 3, 2)[F2]
key = np.concatenate([F[F2].reshape(-1, 1).astype(np.float64), uv.reshape(-1, 2).round(6)], 1); u, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); v = u[:, 0].astype(int); at = Q[v]; at_w = w[v]
# (back into the place where the body stands)
yaw = o["yaw_spine05"]; turn = lambda p: np.stack([p[:, 0] * np.cos(yaw) + p[:, 2] * np.sin(yaw), p[:, 1], -p[:, 0] * np.sin(yaw) + p[:, 2] * np.cos(yaw)], 1); at = turn(at) + [r[0], 0, r[2]]
parts = {}
if len(sys.argv) > 5:   # (skin, hair and jewels told apart by own-head-parts.py; `rest`: where a point lies in the file)
    from scipy.spatial import cKDTree
    k = np.load(sys.argv[5]); near = cKDTree(k["P"]).query(P[v], workers=-1)[1]; j = k["jewel"][near][back.reshape(-1, 3)].any(1); parts = {"skin": k["skin"][near].round(3).tolist(), "rest": P[v].round(4).ravel().tolist(), "jewel": np.flatnonzero(j).tolist()}
json.dump({"pos": at.round(5).ravel().tolist(), "nor": turn(nor[v]).round(3).ravel().tolist(), "uv": uv.reshape(-1, 2)[first].round(5).ravel().tolist(), "on": at_w.round(3).tolist(), "ix": back.ravel().tolist(), **parts}, open(f"{out}/head.json", "w")); print("points", len(at))
