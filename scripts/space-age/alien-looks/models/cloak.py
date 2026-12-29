# A cloak that stands off the back it hangs from: laid against it, drawn round both shoulders, its holes closed.
# <light body .blend> <who>; spec in own-bodies.json "cloak": {"gap": how far off the back it lies, "from": [no more above, whole from here], "to": [whole down to here, none below], "side": how far the edges come forward, "holes": the largest hole that is closed, in edges}
import bpy, bmesh, sys, os, json, numpy as np
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; from scipy.ndimage import gaussian_filter1d
f, who = sys.argv[1:3]; m = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "own-bodies.json")))[who]["cloak"]
bpy.ops.wm.open_mainfile(filepath=f); o = max((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices)); me = o.data; n = len(me.vertices)
P = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); E = np.empty(len(me.edges) * 2, np.int64); me.edges.foreach_get("vertices", E); E = E.reshape(-1, 2)
L = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (n, n)), False)[1]; ids = np.argsort(-np.bincount(L))[:2]; cloak = max(ids, key=lambda i: P[L == i, 1].max()); C = L == cloak; B = L == [i for i in ids if i != cloak][0]
soft = lambda v, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1)); Z = np.arange(-0.95, 0.96, 0.02); gap = np.zeros(len(Z)); mid = np.abs(P[:, 0]) < 0.12
for i, z in enumerate(Z):
    s = (np.abs(P[:, 2] - z) < 0.015) & mid; b, c = P[s & B, 1], P[s & C & (P[:, 1] > 0.02), 1]
    if len(b) > 5 and len(c) > 5: gap[i] = max(0, np.percentile(c, 8) - np.percentile(b, 97) - m["gap"])
gap = gaussian_filter1d(gap, 2); print("gap", [(round(float(z), 2), round(float(g), 3)) for z, g in zip(Z, gap) if g > 0.004][::4])
z = P[:, 2]; k = soft(z, m["from"][0], m["from"][1]) * soft(z, m["to"][1], m["to"][0]); back = soft(P[:, 1], -0.02, 0.06); side = soft(np.abs(P[:, 0]), 0.10, 0.24) * soft(z, 0.0, 0.25)
P[C, 1] -= ((np.interp(z, Z, gap) + m["side"] * side) * k * back)[C]; me.vertices.foreach_set("co", P.ravel())
b = bmesh.new(); b.from_mesh(me); b.verts.ensure_lookup_table(); uv = b.loops.layers.uv.active; old = set(b.faces); rim = [e for e in b.edges if e.is_boundary and C[e.verts[0].index]]; new = bmesh.ops.holes_fill(b, edges=rim, sides=m.get("holes", 40))["faces"]
for q in new:   # (a new face takes the colour of its rim)
    near = [l[uv].uv.copy() for v in q.verts for l in v.link_loops if l.face in old]
    for l in q.loops: l[uv].uv = near[0]
    q.smooth = True; q.material_index = 0
bmesh.ops.triangulate(b, faces=new); b.to_mesh(me); b.free(); print("holes closed", len(new)); bpy.ops.wm.save_as_mainfile(filepath=f)
