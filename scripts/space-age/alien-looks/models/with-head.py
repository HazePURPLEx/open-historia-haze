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
[q.select_set(q in (o, k)) for q in S.objects]; bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); print("gone", int(gone.sum()), "now", len(o.data.polygons), "triangles", [m.name for m in o.data.materials], flush=True); bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=out)
