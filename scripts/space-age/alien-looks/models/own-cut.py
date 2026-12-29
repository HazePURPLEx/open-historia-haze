# blender-python own-cut.py <body.glb> <who in own-bodies.json> <out.glb>   Takes off what a sculpt shall not have (a cape, the points of a helmet), before own-body.py makes it light. For each of `cuts` the shortest line is looked for that parts what comes `off` from what `stays`; both are boxes (x, y, z from and to), and only points in the box `near` are gone through. What hangs on it goes too, and the hole is closed with plain armour.
import sys, json, bpy, bmesh, numpy as np
from scipy.sparse import coo_matrix, csr_matrix
from scipy.sparse.csgraph import breadth_first_order, connected_components, maximum_flow
src, who, out = sys.argv[1:4]; spec = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]["cuts"]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src, merge_vertices=True); ob = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]; me = ob.data
P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); F = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", F); F = F.reshape(-1, 3)
def inside(b): b = np.array(b).reshape(3, 2); return ((P >= b[:, 0]) & (P <= b[:, 1])).all(1)
def cut(near, off, stays):
    f = F[near[F].all(1)]; E = np.r_[f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]; wide = np.linalg.norm((P[E[:, 0]] + P[E[:, 1]]) / 2 - np.tile(P[f].mean(1), (3, 1)), axis=1); ids = np.flatnonzero(near); at = np.full(len(P), -1); at[ids] = np.arange(len(ids)); n = len(ids); big = 2 * 10 ** 8   # (how much line it costs to part two points: half of each triangle beside them)
    a, b, S, K = at[E[:, 0]], at[E[:, 1]], at[np.flatnonzero(near & off)], at[np.flatnonzero(near & stays)]; c = np.maximum(1, wide * 1e6).astype(np.int64); G = csr_matrix((np.r_[c, c, np.full(len(S) + len(K), big)], (np.r_[a, b, np.full(len(S), n), K], np.r_[b, a, S, np.full(len(K), n + 1)])), shape=(n + 2, n + 2)).astype(np.int32)
    r = maximum_flow(G, n, n + 1); left = G - r.flow; left.data[left.data < 0] = 0; left.eliminate_zeros(); on = breadth_first_order(left, n, return_predecessors=False); gone = np.zeros(len(P), bool); gone[ids[on[on < n]]] = True; print("a line of", round(r.flow_value / 1e6, 3), "parts", int(gone.sum()), "points", flush=True); return gone
gone = np.zeros(len(P), bool)
for s in spec: gone |= cut(inside(s["near"]), inside(s["off"]), np.any([inside(b) for b in s["stays"]], 0))
f = F[~gone[F].any(1)]; lab = connected_components(coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), shape=(len(P),) * 2), False)[1]; gone |= lab != np.bincount(lab[~gone]).argmax(); print("taken off:", int(gone.sum()), "of", len(P), "points")
# A plain spot of the picture for the closed holes: the evenest square among those as dark as most of the body.
M = me.materials[0].node_tree; p = [q for q in M.nodes if q.type == "BSDF_PRINCIPLED"][0]; im = p.inputs["Base Color"].links[0].from_node.image; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); g = a.reshape(h, w, 4)[..., :3]; k = 32; t = g[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k, 3); mean, rough = t.mean((1, 3)), t.std((1, 3)).max(-1); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get("uv", uv); uv = uv.reshape(-1, 3, 2).mean(1) % 1; many = np.bincount((uv[:, 1] * h / k).astype(int) * (w // k) + (uv[:, 0] * w / k).astype(int), minlength=(h // k) * (w // k)).reshape(h // k, w // k); lum = mean.mean(-1); used = many > np.percentile(many[many > 0], 40); usual = np.median(lum[used]); rough[~used | (abs(lum - usual) > usual * 0.25)] = 9; r, c = np.unravel_index(rough.argmin(), rough.shape); print("plain spot", (int(r), int(c)), mean[r, c].round(3), float(rough[r, c]))
b = bmesh.new(); b.from_mesh(me); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.flatnonzero(gone)], context="VERTS"); lay = b.loops.layers.uv.active
edges = [e for e in b.edges if e.is_boundary]; new = bmesh.ops.holes_fill(b, edges=edges, sides=0)["faces"]; new = bmesh.ops.triangulate(b, faces=new, quad_method="BEAUTY", ngon_method="BEAUTY")["faces"]; print("closed with", len(new), "triangles; still open:", sum(e.is_boundary for e in b.edges))
Q = np.array([l.vert.co[:] for q in new for l in q.loops]); lo, size = Q.min(0), np.ptp(Q, 0).max()
for q in new:
    q.smooth = True; n = np.abs(np.array(q.normal[:])); i, j = [x for x in range(3) if x != n.argmax()]
    for l in q.loops: v = (np.array(l.vert.co[:]) - lo) / size; l[lay].uv = ((c + 0.1 + 0.8 * v[i]) * k / w, (r + 0.1 + 0.8 * v[j]) * k / h)
b.to_mesh(me); b.free(); bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True); print("written", len(me.polygons), "triangles")
