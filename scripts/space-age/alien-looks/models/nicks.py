# Small black nicks on a light body: single triangles that got a place of their own in the picture, too small for baking to fill, so they show black. They take the colours of the triangle beside them.
# <light body .blend> [largest such place, in points of the picture across, 5]
import bpy, bmesh, sys, numpy as np
f = sys.argv[1]; most = float((sys.argv[2:] or ["5"])[0]); bpy.ops.wm.open_mainfile(filepath=f); o = max((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices)); me = o.data
pic = [q for q in me.materials[0].node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0].inputs["Base Color"].links[0].from_node.image; w = pic.size[0]; C = np.empty(w * w * 4, np.float32); pic.pixels.foreach_get(C); C = C.reshape(w, w, 4)[..., :3].mean(2); b = bmesh.new(); b.from_mesh(me); U = b.loops.layers.uv.active
def joined(e):   # (both sides of the edge lie side by side in the picture)
    if len(e.link_loops) != 2: return False
    p, q = e.link_loops; near = lambda i, j: (i[U].uv - j[U].uv).length * w < 0.01
    return near(p, q.link_loop_next) and near(p.link_loop_next, q) if p.vert != q.vert else near(p, q) and near(p.link_loop_next, q.link_loop_next)
seen, small = set(), set()
for f0 in b.faces:
    if f0 in seen: continue
    st, isl = [f0], [f0]; seen.add(f0)
    while st:
        for e in st.pop().edges:
            if joined(e):
                for g in e.link_faces:
                    if g not in seen: seen.add(g); st.append(g); isl.append(g)
    if len(isl) < 12:
        uv = [l[U].uv for g in isl for l in g.loops]
        if min(max(c[k] for c in uv) - min(c[k] for c in uv) for k in (0, 1)) * w < most: small |= set(isl)
tone = lambda g: float(C[tuple(int(sum(l[U].uv[k] for l in g.loops) / 3 * w) % w for k in (1, 0))])
small = {g for g in small if any(tone(h) - tone(g) > 0.07 for e in g.edges for h in e.link_faces if h is not g)}; found = len(small)   # (only what is darker than the skin beside it)
for _ in range(8):
    done = []
    for g in small:
        for e in g.edges:
            side = [h for h in e.link_faces if h not in small]
            if side: got = {l.vert: l[U].uv.copy() for l in side[0].loops if l.vert in e.verts}; done.append((g, got)); break
    for g, got in done:
        mid = sum((c for c in got.values()), next(iter(got.values())) * 0) / len(got)
        for l in g.loops: l[U].uv = got.get(l.vert, mid)
        small.discard(g)
    if not done: break
b.to_mesh(me); b.free(); print("nicks", found, "left", len(small)); bpy.ops.wm.save_as_mainfile(filepath=f)
