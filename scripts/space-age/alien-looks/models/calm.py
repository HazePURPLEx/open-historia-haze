# calm.py <file.blend> <x,y,z,how far>... (y as "f": where the front is there): small bumps in a plate or cloth smoothed away, in the shape and in the picture of its slopes
import sys, bpy, bmesh, numpy as np
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); o = max((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices)); me = o.data; spots = [a.split(",") for a in sys.argv[2:]]
co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3); _, first, own = np.unique(np.round(co, 6), axis=0, return_index=True, return_inverse=True); own = own.ravel(); X = co[first].copy()   # (points doubled along the picture's seams move together)
ed = np.zeros(len(me.edges) * 2, int); me.edges.foreach_get("vertices", ed); ed = np.unique(np.sort(own[ed.reshape(-1, 2)], 1), axis=0); ed = ed[ed[:, 0] != ed[:, 1]]
much = np.zeros(len(X)); front = lambda x, z: X[np.hypot(X[:, 0] - x, X[:, 2] - z) < 0.012, 1].min(); spots = [(float(x), front(float(x), float(z)) if y == "f" else float(y), float(z), float(r)) for x, y, z, r in spots]
for x, y, z, r in spots: much = np.maximum(much, np.clip(2 * (1 - np.linalg.norm(X - (x, y, z), axis=1) / r), 0, 1))
n_ = np.maximum(np.bincount(ed.ravel(), minlength=len(X)), 1)[:, None]
for _ in range(300): s_ = np.zeros_like(X); np.add.at(s_, ed[:, 0], X[ed[:, 1]]); np.add.at(s_, ed[:, 1], X[ed[:, 0]]); X += (s_ / n_ - X) * 0.6 * much[:, None]
me.vertices.foreach_set("co", X[own].ravel()); me.update()
for i in [n.image for n in me.materials[0].node_tree.nodes if n.type == "TEX_IMAGE" and "slopes" in n.image.name]:
    w, h = i.size; px = np.zeros(w * h * 4, np.float32); i.pixels.foreach_get(px); px = px.reshape(h, w, 4); uv = np.zeros(len(me.loops) * 2); me.uv_layers.active.data.foreach_get("uv", uv); uv = uv.reshape(-1, 2) * (w, h); v_ = np.zeros(len(me.loops), int); me.loops.foreach_get("vertex_index", v_); m_ = much[own][v_]
    for p in me.polygons:
        l = list(p.loop_indices); k = m_[l].max()
        if k <= 0: continue
        a, b = np.floor(uv[l].min(0) - 1).astype(int), np.ceil(uv[l].max(0) + 1).astype(int); q = px[max(a[1], 0):b[1], max(a[0], 0):b[0], :3]; q += (np.array([0.5, 0.5, 1]) - q) * k
    i.pixels.foreach_set(px.ravel()); i.pack()
if me.has_custom_normals: bpy.context.view_layer.objects.active = o; bpy.ops.mesh.customdata_custom_splitnormals_clear()
bpy.ops.wm.save_mainfile(); print("calm", int((much > 0).sum()), "points", flush=True)
