# Close sleeves from under the cape to the wrist, for arms whose skin or fins belong to another people; dark claws that hang against a robe go, the fingertips are closed.
# <light body .blend> <who>; "sleeves" in own-bodies.json: {"off": how much wider than the arm, "from", "to": along the forearm (0 = elbow, 1 = wrist), "dark": what is darker than this is cloth or claw, "like": [x, y, z] of the cloth whose colour they take}
import bpy, bmesh, sys, os, json, math, numpy as np
f, who = sys.argv[1:3]; spec = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "own-bodies.json")))[who]; m = spec["sleeves"]; J = {k: np.array(v, float) for k, v in spec["joints"].items()}
bpy.ops.wm.open_mainfile(filepath=f); o = max((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices)); me = o.data; n = len(me.vertices); P = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3)
i = [q for q in me.materials[0].node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0].inputs["Base Color"].links[0].from_node.image; w, h = i.size; pic = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(pic); pic = pic.reshape(h, w, 4)[..., :3].max(2)
uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); L = np.empty(len(uv), np.int32); me.loops.foreach_get("vertex_index", L); tone, many = np.zeros(n), np.zeros(n); np.add.at(tone, L, pic[(uv[:, 1] % 1 * h).astype(int) % h, (uv[:, 0] % 1 * w).astype(int) % w]); np.add.at(many, L, 1); tone /= np.maximum(many, 1); skin = tone > m["dark"]
b = bmesh.new(); b.from_mesh(me); b.verts.ensure_lookup_table(); U = b.loops.layers.uv.active; mark = b.verts.layers.float.new("sleeve"); gone = np.zeros(n, bool); tubes = []
like = np.argmin(np.linalg.norm(P - np.array(m["like"]), axis=1) + (tone > m["dark"]) * 9); cloth = b.verts[int(like)].link_loops[0][U].uv.copy()
for s in "RL":
    A, B, T = J["fore" + s], J["hand" + s], J["tip" + s]; ax = B - A; long_ = np.linalg.norm(ax); ax /= long_; e1 = np.cross(ax, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); D = P - A; t = D @ ax / long_; x, y = D @ e1, D @ e2; r = np.hypot(x, y); near = skin & (r < 0.11) & (P[:, 0] * B[0] > 0)
    ts = np.linspace(m["from"], m["to"], 26); mx, my, wd = [], [], []; turn = -np.sign(e2[1])
    for q in ts:   # (the arm itself: as wide as it is seen from the front, and as deep, measured from its front edge, so a fin behind it does not count)
        k = near & (np.abs(t - q) < 0.05) & (y * turn > -0.03)
        if k.sum() < 8: mx.append(np.nan); my.append(np.nan); wd.append(np.nan); continue
        x0, x1 = np.percentile(x[k], [2, 98]); front = np.percentile(y[k] * turn, 98); wd.append((x1 - x0) / 2); mx.append((x0 + x1) / 2); my.append(turn * (front - wd[-1]))
    ok = ~np.isnan(np.array(wd)); from_ = lambda v: np.poly1d(np.polyfit(ts[ok], np.array(v)[ok], 3))(ts); mx, my, wd = from_(mx), from_(my), from_(wd) + m["off"] + m.get("cuff", 0) * np.clip((ts - 0.6) / 0.33, 0, 1); dp = wd.copy()
    k = near & (t > m["to"] + 0.03) & (t < m["to"] + 0.12); y0, y1 = np.percentile(y[k], [1, 99]); u_ = np.clip((ts - 0.72) / 0.2, 0, 1); my, dp = my * (1 - u_) + (y0 + y1) / 2 * u_, dp * (1 - u_) + ((y1 - y0) / 2 + m["off"]) * u_   # (the hand is deeper than wide where the cuff ends)
    print(s, "wide", wd[[0, 12, 25]].round(3), "mid", mx[[0, 12, 25]].round(3), my[[0, 12, 25]].round(3))
    c = np.stack([np.interp(t, ts, mx), np.interp(t, ts, my)], 1); R = np.interp(t, ts, wd); out = np.hypot(x - c[:, 0], (y - c[:, 1]) * R / np.interp(t, ts, dp)); gone |= skin & (r < 0.2) & (P[:, 0] * B[0] > 0) & (t > m["from"] - 0.7) & (t < m["to"] - 0.10) & (out > R * np.where(t < m["from"] + 0.02, 1.15, 0.93))
    gone |= skin & (r < 0.13) & (P[:, 0] * B[0] > 0) & (t > m["from"] + 0.05) & (t < m["to"] - 0.13)   # (the arm inside the sleeve: nobody sees it)
    gone |= (tone < m["dark"]) & (np.linalg.norm(P - T, axis=1) < m.get("claw", 0.06)) & (np.abs(P[:, 0]) > m.get("robe", 9))
    ring = []
    prof = [(q, w_ * (1 + 0.05 * math.sin(q * 31) * (0.3 + q)), 0) for q, w_ in zip(ts, wd)] + [(m["to"] + 0.012, wd[-1] * 1.10, 0), (m["to"] + 0.05, wd[-1] * 1.10, 0), (m["to"] + 0.055, wd[-1] * 0.98, 0), (m["to"] + 0.0, wd[-1] * 0.93, 0)]   # (a plain band at the wrist, turned in)
    for q, w_, _ in prof:
        cx, cy, deep = np.interp(q, ts, mx), np.interp(q, ts, my), np.interp(q, ts, dp / wd); ring.append([b.verts.new(A + ax * q * long_ + e1 * (cx + w_ * math.cos(a) * (1 + 0.02 * math.sin(5 * a + q * 9))) + e2 * (cy + deep * w_ * math.sin(a) * (1 + 0.02 * math.sin(4 * a - q * 7)))) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)])
    for q in ring:
        for v in q: v[mark] = 1
    for q in range(len(ring) - 1):
        for k in range(28):
            c4 = [ring[q][k], ring[q][(k + 1) % 28], ring[q + 1][(k + 1) % 28], ring[q + 1][k]]
            for tri in (c4[:3], [c4[0], c4[2], c4[3]]):
                g = b.faces.new(tri); g.smooth = True; tubes.append(g)
                for l in g.loops: l[U].uv = cloth
bmesh.ops.recalc_face_normals(b, faces=tubes); b.verts.ensure_lookup_table(); keep = set(b.faces); bmesh.ops.delete(b, geom=[b.verts[int(q)] for q in np.flatnonzero(gone)], context="VERTS")
seen = set(); crumbs = []
for v0 in b.verts:   # (crumbs of fin and claw that now hang on nothing)
    if v0 in seen: continue
    st, isl = [v0], [v0]; seen.add(v0)
    while st:
        for e in st.pop().link_edges:
            for v in e.verts:
                if v not in seen: seen.add(v); st.append(v); isl.append(v)
    if len(isl) < 250 and isl[0][mark] < 0.5: crumbs += isl
bmesh.ops.delete(b, geom=crumbs, context="VERTS"); print("crumbs", len(crumbs))
rim = [e for e in b.edges if e.is_boundary and min(e.verts[0].co.z, e.verts[1].co.z) < max(J["handR"][2], J["handL"][2]) and np.linalg.norm(np.array(e.verts[0].co) - J["tipR" if e.verts[0].co.x < 0 else "tipL"]) < 0.16]
new = bmesh.ops.holes_fill(b, edges=rim, sides=80)["faces"]
for q in new:
    near_ = [l[U].uv.copy() for v in q.verts for l in v.link_loops if l.face is not q and l.face not in new]; q.smooth = True; lights = [pic[int(c_.y % 1 * h) % h, int(c_.x % 1 * w) % w] for c_ in near_]; pick = cloth if np.mean(np.array(lights) < m["dark"]) > 0.2 else near_[int(np.argmax(lights))]   # (a hole that touches the robe is the robe's)
    for l in q.loops: l[U].uv = pick
bmesh.ops.triangulate(b, faces=[q for q in new if q.is_valid]); b.to_mesh(me); b.free(); print("gone", int(gone.sum()), "tips closed", len(new)); bpy.ops.wm.save_as_mainfile(filepath=f)
