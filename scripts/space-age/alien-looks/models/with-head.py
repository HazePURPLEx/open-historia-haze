# blender-python with-head.py <light body.blend> <light head.blend> <who in own-bodies.json: "set"> <out.blend>   A finer head, neck and collar in one piece set on a light body. The body's own head goes; both keep their own pictures. Run after mend.py on each, before own-bones.py.
# spec: head: its name in own-bodies.json; size, at [x, y, z], turn (degrees about x): where it sits; off: above this height the body goes; also: parts whose middle lies above this height go whole (feelers); reach: how far under the cut the body goes over to the collar; near: only what lies this near to it
import sys, json, math, bpy, bmesh, numpy as np
from mathutils import Matrix
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
body_, head_, who, out = sys.argv[1:5]; h = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]["set"]; bpy.ops.wm.open_mainfile(filepath=body_); S = bpy.context.scene; o = S.objects[who]
with bpy.data.libraries.load(head_) as (a, b): b.objects = [h["head"]]
k = b.objects[0]; S.collection.objects.link(k); M = Matrix.Translation(h["at"]) @ Matrix.Rotation(math.radians(h.get("turn", 0)), 4, "X") @ Matrix.Scale(h["size"], 4); k.data.transform(M @ k.matrix_world); k.matrix_world = Matrix.Identity(4)
P = np.array([v.co[:] for v in o.data.vertices]); E = np.array([e.vertices[:] for e in o.data.edges]); lab = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(len(P),) * 2), False)[1]; lo, hi = np.full(lab.max() + 1, 9.0), np.full(lab.max() + 1, -9.0); np.minimum.at(lo, lab, P[:, 2]); np.maximum.at(hi, lab, P[:, 2]); mid = (lo + hi) / 2; back = np.full(len(lo), -9.0); np.maximum.at(back, lab, P[:, 1])
gone = (((P[:, 2] > h["off"]) & (np.abs(P[:, 0]) < 0.25)) | (mid[lab] > h["also"])) & (back[lab] < 0.1); b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.flatnonzero(gone)], context="VERTS"); b.to_mesh(o.data); b.free(); k.data.uv_layers[0].name = o.data.uv_layers.active.name
from mathutils.bvhtree import BVHTree   # (the edge that is left lies down on the collar, a little under it)
Q = [tuple(v.co) for v in k.data.vertices]; tree = BVHTree.FromPolygons(Q, [tuple(f.vertices) for f in k.data.polygons]); reach = h.get("reach", 0.04)
for v in o.data.vertices:
    if h["off"] - reach < v.co.z and abs(v.co.x) < 0.25 and v.co.y < 0.0:
        u = min(1, (v.co.z - h["off"] + reach) / reach); at, n, _, d = tree.find_nearest(v.co)
        if d < h.get("near", 0.09): v.co = v.co.lerp(at - n * 0.002, u * u * (3 - 2 * u))
drops = []
if h.get("drops"):   # ({"many", "size", "colour", "gold", "light"}: a row of drops of amber in gold along the edge, from shoulder to shoulder, the middle one the largest: where head and body meet there is something of the person's own)
    d_ = h["drops"]
    b = bmesh.new(); b.from_mesh(o.data); rim = np.array([v.co[:] for v in b.verts if v.is_boundary and v.co.z > h["off"] - reach * 1.3 and v.co.y < 0.0 and abs(v.co.x) < 0.2]); b.free(); c_ = np.array(h["at"][:2]); way = np.degrees(np.arctan2(rim[:, 0] - c_[0], -(rim[:, 1] - c_[1]))); body_tree = BVHTree.FromPolygons([tuple(v.co) for v in o.data.vertices], [tuple(f.vertices) for f in o.data.polygons])
    def stuff(name, colour, metal, rough, light): m = bpy.data.materials.new(name); m.use_nodes = True; q = [w for w in m.node_tree.nodes if w.type == "BSDF_PRINCIPLED"][0]; c = [(int(colour[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)]; q.inputs["Base Color"].default_value = (*c, 1); q.inputs["Metallic"].default_value = metal; q.inputs["Roughness"].default_value = rough; q.inputs["Emission Color"].default_value = (*c, 1); q.inputs["Emission Strength"].default_value = light; return m
    amber, gold = stuff(f"{who}-amber", d_["colour"], 0, 0.22, d_.get("light", 0)), stuff(f"{who}-gold", d_["gold"], 1, 0.38, 0); n_ = d_["many"]; T_ = np.linspace(-d_["wide"], d_["wide"], 41); line = np.array([rim[np.argsort(np.abs(way - t))[:12]].mean(0) for t in T_]); line = np.array([line[max(0, i - 2):i + 3].mean(0) for i in range(41)]); far = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]   # (as far from each other all along)
    for i in range(n_):
        big = d_["size"] * (0.55 + 0.45 * math.sin(math.pi * i / (n_ - 1)) ** 2) * (1.35 if i == n_ // 2 else 1); at = np.array([np.interp(far[-1] * i / (n_ - 1), far, line[:, c]) for c in range(3)]); at[2] -= big * 1.2; at, nn, _, _ = body_tree.find_nearest(at.tolist()); nn = nn if nn.dot((at.x - c_[0], at.y - c_[1], 0)) > 0 else -nn; turn_ = nn.to_track_quat("Z", "Y").to_matrix().to_4x4()
        for m, r, deep, up in ((gold, 1.0, 0.30, 0.0), (amber, 0.70, 0.60, 0.10)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1); q = bpy.context.active_object; [setattr(v, "co", (v.co.x * (1 - 0.35 * max(0, v.co.y)), v.co.y * 1.35, v.co.z)) for v in q.data.vertices]; q.data.transform(Matrix.Translation(at + nn * big * up) @ turn_ @ Matrix.Diagonal((big * r, big * r, big * deep, 1))); q.data.uv_layers[0].name = o.data.uv_layers.active.name; q.data.materials.append(m); b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(q.data); b.free(); q.data.polygons.foreach_set("use_smooth", [True] * len(q.data.polygons)); drops.append(q)
    print("drops", len(drops) // 2, flush=True)
[q.select_set(q in [o, k, *drops]) for q in S.objects]; bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); print("gone", int(gone.sum()), "now", len(o.data.polygons), "triangles", [m.name for m in o.data.materials], flush=True); bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=out)
