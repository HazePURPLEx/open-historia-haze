# blender-python from-mix.py <b_who.blend> <out folder> <who> [triangles] [picture]   A person mixed from several sculpts, each with painted stuff of its own, as one light body with one set of pictures (colour, rough and metal, light, slopes), 1.9 high and with its feet on -0.95 like the others. Then own-bones.py.
# own-bodies.json "height"; "arm" and "untwist" below; "share": [[x0, x1, y0, y1, z0, z1], how much finer its picture, how much of its triangles may go], ...
import sys, json, bpy, numpy as np
from mathutils import Matrix
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
src, out, who = sys.argv[1:4]; many, side = int(sys.argv[4]) if len(sys.argv) > 4 else 92000, int(sys.argv[5]) if len(sys.argv) > 5 else 2048; spec = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json")).get(who, {})
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = 1; S.cycles.use_denoising = False
with bpy.data.libraries.load(src) as (a, b): b.objects = a.objects
got = [o for o in b.objects if o and o.type == "MESH"]; [S.collection.objects.link(o) for o in got]; bpy.context.view_layer.update()
def only(*o): [q.select_set(q in o) for q in S.objects]; bpy.context.view_layer.objects.active = o[0]
def points(me): P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); return P.reshape(-1, 3)
for o in got:
    only(o); bpy.ops.object.convert(target="MESH"); o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)
z = np.concatenate([points(o.data)[:, 2] for o in got]); k = 1.9 / (z.max() - z.min()); M = Matrix.Translation((0, 0, -0.95 - z.min() * k)) @ Matrix.Scale(k, 4); [o.data.transform(M) for o in got]; print("parts", [(o.name, len(o.data.polygons)) for o in got], flush=True)
def put(me, P): me.vertices.foreach_set("co", np.asarray(P, np.float32).ravel()); me.update()
def lone(o, take):   # (only these of its points)
    only(o); o.data.vertices.foreach_set("select", ~take); o.data.polygons.foreach_set("select", np.zeros(len(o.data.polygons), bool)); o.data.edges.foreach_set("select", np.zeros(len(o.data.edges), bool)); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_mode(type="VERT"); bpy.ops.object.mode_set(mode="OBJECT"); o.data.vertices.foreach_set("select", ~take); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.delete(type="VERT"); bpy.ops.object.mode_set(mode="OBJECT")
for at, r, like in spec.get("ball", []):   # ([[x, y, z], [how wide, deep, high], whose skin]: the back of a head that is only a mask in the find)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40); o = bpy.context.object; o.name = "ball"; o.data.transform(Matrix.Translation(at) @ Matrix.Diagonal((*r, 1))); o.data.shade_smooth(); o.data.materials.append([q for q in got if like in q.name][0].data.materials[0]); g = o.data.attributes.new("vein", "FLOAT", "POINT"); g.data.foreach_set("value", np.ones(len(o.data.vertices), np.float32)); got.append(o)
if "arm" in spec:   # ({"part": whose, "from": [[z, x], ...] where the good arm begins at each height, "gone": the box of the stump, "mid": the middle of the body, "move": [x, y, z]}: an arm that is missing in the find is the other one, turned round)
    m = spec["arm"]; o = [q for q in got if m["part"] in q.name][0]; P = points(o.data); zs, xs = zip(*sorted(m["from"])); arm = (P[:, 0] > np.interp(P[:, 2], zs, xs)) & (P[:, 2] > zs[0]) & (P[:, 2] < zs[-1]); c = o.copy(); c.data = o.data.copy(); c.name = "arm"; S.collection.objects.link(c); lone(c, arm); Q = points(c.data); Q[:, 0] = 2 * m["mid"] - Q[:, 0]; put(c.data, Q + np.array(m["move"])); only(c); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.flip_normals(); bpy.ops.object.mode_set(mode="OBJECT"); x0, x1, y0, y1, z0, z1 = m["gone"]; lone(o, ~((P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (P[:, 2] > z0) & (P[:, 2] < z1))); got.append(c); print("arm", len(Q), flush=True)
for part, (x0, x1, y0, y1, z0, z1) in spec.get("gone", []):   # ([part, box]: scraps left hanging in the air)
    for o in [q for q in got if part in q.name]: P = points(o.data); lone(o, ~((P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (P[:, 2] > z0) & (P[:, 2] < z1)))
for q, m in spec.get("untwist", {}).items():   # ({"R" or "L": [x, y of the shin, from this height, down to this, degrees]}: a foot that stands turned outward looks ahead)
    x, y, top, low, by = m
    for o in got:
        P = points(o.data); on = (P[:, 2] < top) & ((P[:, 0] > 0) == (q == "L")); t = np.clip((top - P[:, 2]) / (top - low), 0, 1); a = np.radians(by) * t * t * (3 - 2 * t) * on; X, Y = P[:, 0] - x, P[:, 1] - y; P[:, 0], P[:, 1] = x + X * np.cos(a) - Y * np.sin(a), y + X * np.sin(a) + Y * np.cos(a)
        if on.any() and "cape" not in o.name: put(o.data, P)
# (light copies: every part gives in proportion to its size, a small thing keeps its form)
size = {}
for o in got: me = o.data; me.calc_loop_triangles(); ar = np.empty(len(me.polygons), np.float32); me.polygons.foreach_get("area", ar); size[o] = float(ar.sum())
lows = []
def fewer(c, left):
    P = points(c.data); n = len(c.data.polygons); m = c.modifiers.new("d", "DECIMATE"); m.ratio = left / n; m.use_collapse_triangulate = True; w = np.ones(len(P))
    for (x0, x1, y0, y1, z0, z1), _, v in spec.get("share", []): w[(P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (P[:, 2] > z0) & (P[:, 2] < z1)] = v
    c.vertex_groups.clear(); g = c.vertex_groups.new(name="less"); [g.add(np.flatnonzero(w == v).tolist(), float(v), "REPLACE") for v in np.unique(w)]; m.vertex_group = "less"; bpy.ops.object.modifier_apply(modifier="d")
for o in got:
    c = o.copy(); c.data = o.data.copy(); S.collection.objects.link(c); only(c); m = c.modifiers.new("t", "TRIANGULATE"); bpy.ops.object.modifier_apply(modifier="t"); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=0.00003); bpy.ops.object.mode_set(mode="OBJECT"); P = points(c.data); n = len(c.data.polygons); left = max(min(n, 400), int(many * (size[o] / sum(size.values())) * (1.8 if P[:, 2].mean() > 0.62 else 1.0)))
    if left < n: fewer(c, left)
    if len(c.data.polygons) > 1.4 * left:   # (skin upon skin, as in some heads, can't be made lighter: it gets a thickness, one closed skin is laid round it, and what nobody can see from outside goes)
        c.data = o.data.copy(); only(c); m = c.modifiers.new("t", "SOLIDIFY"); m.thickness = 0.006; m.offset = -1; bpy.ops.object.modifier_apply(modifier="t"); c.data.remesh_voxel_size = 0.0019; bpy.ops.object.voxel_remesh(); m = c.modifiers.new("s", "SMOOTH"); m.factor = 0.5; m.iterations = 2; bpy.ops.object.modifier_apply(modifier="s"); m = c.modifiers.new("t", "TRIANGULATE"); bpy.ops.object.modifier_apply(modifier="t"); print("one skin", o.name, len(c.data.polygons), flush=True); fewer(c, int(left * 1.6))
        from mathutils.bvhtree import BVHTree; from mathutils import Vector
        P = points(c.data); T = [tuple(q.vertices) for q in c.data.polygons]; tree = BVHTree.FromPolygons(P.tolist(), T); rng = np.random.default_rng(1); ways = rng.normal(size=(48, 3)); ways /= np.linalg.norm(ways, axis=1, keepdims=True); ways = [Vector(v) for v in ways]; seen = np.zeros(len(P), bool)
        for q in c.data.polygons:
            a = q.center + q.normal * 0.0004
            if any(v.dot(q.normal) > 0.15 and tree.ray_cast(a, v)[0] is None for v in ways): seen[list(q.vertices)] = True
        lone(c, seen); print("seen from outside", len(c.data.polygons), "wanted", left, flush=True)
    lows.append(c)
from mathutils.bvhtree import BVHTree
def unfold(c, o):   # (slivers that making it lighter has folded over look inward and would be drawn black: turned round)
    me, hi = c.data, o.data; F = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", F); F = F.reshape(-1, 3); P = points(me); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); a = np.linalg.norm(n, axis=1); n /= np.maximum(a, 1e-12)[:, None]; v = np.zeros_like(P); [np.add.at(v, F[:, k], n * np.sqrt(a)[:, None]) for k in range(3)]; odd = np.flatnonzero((n * (v[F].sum(1) - 3 * n * np.sqrt(a)[:, None])).sum(1) < 0)
    if not len(odd): return
    H = points(hi); tree = BVHTree.FromPolygons(H.tolist(), [tuple(q.vertices) for q in hi.polygons]); wrong = [int(k) for k in odd if (lambda h: h[0] is not None and h[1].dot(n[k].tolist()) < 0)(tree.find_nearest(P[F[k]].mean(0).tolist()))]
    [me.polygons[k].flip() for k in wrong]; me.update(); print("turned round", o.name, len(wrong), flush=True)
from mathutils import Vector
[unfold(c, o) for c, o in zip(lows, got) if len(c.data.polygons) > 2000]
only(*lows); bpy.ops.object.join(); lo = lows[0]; lo.name = lo.data.name = who; me = lo.data; me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); [me.uv_layers.remove(u) for u in list(me.uv_layers)]; me.uv_layers.new(name="UVMap"); lo.vertex_groups.clear(); print(who, len(me.polygons), "triangles", flush=True)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=1.1, island_margin=0.0); bpy.ops.object.mode_set(mode="OBJECT")
n_ = len(me.loops); F = np.empty(n_, np.int32); me.loops.foreach_get("vertex_index", F); F = F.reshape(-1, 3); U = np.empty(n_ * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", U); U = U.reshape(-1, 2); key = np.unique(np.c_[F.ravel(), np.round(U * 8192).astype(np.int64)], axis=0, return_inverse=True)[1].reshape(-1, 3); lab = connected_components(coo_matrix((np.ones(len(key) * 2), (np.r_[key[:, 0], key[:, 1]], np.r_[key[:, 1], key[:, 2]])), shape=(key.max() + 1,) * 2), False)[1][key[:, 0]]; P = points(me); mid = np.stack([np.bincount(lab, P[F][..., q].mean(1)) / np.maximum(np.bincount(lab), 1) for q in range(3)], 1)[lab]
for (x0, x1, y0, y1, z0, z1), f, _ in spec.get("share", []): on = np.repeat((mid[:, 0] > x0) & (mid[:, 0] < x1) & (mid[:, 1] > y0) & (mid[:, 1] < y1) & (mid[:, 2] > z0) & (mid[:, 2] < z1), 3); U[on] *= f
me.uv_layers[0].data.foreach_set("uv", U.ravel()); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(margin=0.0012, rotate=True, shape_method="AABB"); bpy.ops.object.mode_set(mode="OBJECT"); print("laid out", int(lab.max() + 1), "pieces", flush=True)
mat = bpy.data.materials.new(who); mat.use_nodes = True; me.materials.clear(); me.materials.append(mat); N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; me.polygons.foreach_set("material_index", np.zeros(len(me.polygons), np.int32))
used = {m for o in got for m in o.data.materials if m}; nodes = {}
for m in used:
    T = m.node_tree; bs = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; end = [q for q in T.nodes if q.type == "OUTPUT_MATERIAL"][0]; nodes[m] = (T, bs, end, T.nodes.new("ShaderNodeEmission"))
def show(m, kind):
    T, bs, end, em = nodes[m]; [T.links.remove(l) for l in list(em.inputs[0].links)]
    if kind == "slopes": T.links.new(bs.outputs[0], end.inputs[0]); return
    def give(name):
        s = bs.inputs[name]
        if s.links: return s.links[0].from_socket
        v = s.default_value; q = T.nodes.new("ShaderNodeRGB"); q.outputs[0].default_value = tuple(v) if hasattr(v, "__len__") else (v, v, v, 1); return q.outputs[0]
    if kind == "colour": T.links.new(give("Base Color"), em.inputs[0])
    elif kind == "rough": q = T.nodes.new("ShaderNodeCombineColor"); q.inputs[0].default_value = 1; T.links.new(give("Roughness"), q.inputs[1]); T.links.new(give("Metallic"), q.inputs[2]); T.links.new(q.outputs[0], em.inputs[0])
    else: q = T.nodes.new("ShaderNodeVectorMath"); q.operation = "SCALE"; T.links.new(give("Emission Color"), q.inputs[0]); T.links.new(give("Emission Strength"), q.inputs["Scale"]); T.links.new(q.outputs[0], em.inputs[0])
    T.links.new(em.outputs[0], end.inputs[0])
for o in got:   # (all of it as one thing: Blender would draw every picture once for each part)
    for u in [u.name for u in o.data.uv_layers if not u.active_render]: o.data.uv_layers.remove(o.data.uv_layers[u])
    if o.data.uv_layers: o.data.uv_layers[0].name = "UVMap"
    P = points(o.data); g = o.data.attributes.new("gen", "FLOAT_VECTOR", "POINT"); g.data.foreach_set("vector", ((P - P.min(0)) / np.maximum(np.ptp(P, 0), 1e-6)).astype(np.float32).ravel())
for T, *_ in nodes.values():   # (colours that go by a part's own size, as in the eyes, keep that size)
    for l in [l for l in T.links if l.from_socket.name == "Generated" and l.from_node.type == "TEX_COORD"]: q = T.nodes.new("ShaderNodeAttribute"); q.attribute_name = "gen"; to = l.to_socket; T.links.remove(l); T.links.new(q.outputs["Vector"], to)
only(*got); bpy.ops.object.join(); got = got[:1]
B = S.render.bake; B.use_selected_to_active = True; B.cage_extrusion = 0.008; B.max_ray_distance = 0.024; B.margin = 5; only(lo, *got); maps = {}
for kind in ("colour", "rough", "glow", "slopes"):
    [show(m, kind) for m in used]; i = bpy.data.images.new(f"{who}-{kind}", side, side, float_buffer=False); i.colorspace_settings.name = "sRGB" if kind in ("colour", "glow") else "Non-Color"; q = N.nodes.new("ShaderNodeTexImage"); q.image = i; N.nodes.active = q; bpy.ops.object.bake(type="NORMAL" if kind == "slopes" else "EMIT"); i.filepath_raw = f"{out}/{who}-{kind}.png"; i.file_format = "PNG"; i.save(); i.pack(); maps[kind] = q; print("drawn", kind, flush=True)
N.links.new(maps["colour"].outputs[0], p.inputs["Base Color"]); q = N.nodes.new("ShaderNodeNormalMap"); N.links.new(maps["slopes"].outputs[0], q.inputs["Color"]); N.links.new(q.outputs[0], p.inputs["Normal"]); q = N.nodes.new("ShaderNodeSeparateColor"); N.links.new(maps["rough"].outputs[0], q.inputs[0]); N.links.new(q.outputs[1], p.inputs["Roughness"]); N.links.new(q.outputs[2], p.inputs["Metallic"]); N.links.new(maps["glow"].outputs[0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 1.0
[bpy.data.objects.remove(o) for o in got]; [bpy.data.materials.remove(m) for m in used]; [bpy.data.images.remove(i) for i in list(bpy.data.images) if not i.name.startswith(who + "-")]; bpy.ops.wm.save_as_mainfile(filepath=f"{out}/{who}.blend"); print("written", flush=True)
