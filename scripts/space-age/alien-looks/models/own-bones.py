# blender-python own-bones.py <body.blend from own-body.py> <who in own-bodies.json> <out.blend>   Gives the light body its bones, so that it can walk. The joints are placed by hand (own-bodies.json); run it again after moving one.
# The bones' pull is worked out on a closed, simple copy of the body, where Blender can do it, and laid over to the real one.
import sys, json, bpy, bmesh, numpy as np
from mathutils import Vector
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
src, who, out = sys.argv[1:4]; spec = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]; J = {k: Vector(v) for k, v in spec["joints"].items()}; bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene
for o in list(S.objects):
    if o.type == "ARMATURE": bpy.data.objects.remove(o)
    else: o.parent = None; o.modifiers.clear(); o.vertex_groups.clear()
body = S.objects[who]; new = [body] + [o for o in S.objects if o.name == f"{who}-held"]
def points(me): P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); return P.reshape(-1, 3)
def faces(me): F = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", F); return F.reshape(-1, 3)
def only(ob): [o.select_set(o is ob) for o in S.objects]; bpy.context.view_layer.objects.active = ob
# What own-body.py left in the wrong place: flat crumbs of the stone under the feet go, loose pieces of the blade join the rest of it.
if spec.get("held"):
    h = spec["held"]; P, F = points(body.data), faces(body.data); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(P),) * 2), False)[1]; c = np.bincount(lab); high = np.full(len(c), -9.0); np.maximum.at(high, lab, P[:, 2]); g = np.array(h["grip"]); u = np.array(h["head"]) - g; u /= np.linalg.norm(u); flat = np.cross(u, [0, 0, 1]); flat /= np.linalg.norm(flat); t = (P - g) @ u; d = np.abs((P - g) @ flat); r = np.linalg.norm(P - g - t[:, None] * u, axis=1)
    far = np.zeros(len(c)); np.maximum.at(far, lab, np.maximum(d / h["flat"], r / h["reach"])); mean = np.bincount(lab, t) / c; loose = (far < 1) & (mean > 0.15); only(body); body.data.vertices.foreach_set("select", (loose | (high < spec["stone"] + 0.004))[lab]); stone = (high < spec["stone"] + 0.004)[lab]; print("blade", int(loose[lab].sum()), "stone", int(stone.sum()), flush=True); take = loose[lab]
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_mode(type="VERT"); bpy.ops.mesh.select_all(action="DESELECT"); bpy.ops.object.mode_set(mode="OBJECT"); body.data.vertices.foreach_set("select", take); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.separate(type="SELECTED"); bpy.ops.object.mode_set(mode="OBJECT"); part = [o for o in S.objects if o.type == "MESH" and o not in new][0]; only(new[1]); part.select_set(True); bpy.ops.object.join()
    b = bmesh.new(); b.from_mesh(body.data); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.flatnonzero(stone[~take])] if not b.verts.ensure_lookup_table() else [], context="VERTS"); bmesh.ops.delete(b, geom=[f for f in b.faces if max(v.co.z for v in f.verts) < spec["stone"] + 0.004], context="FACES"); b.to_mesh(body.data); b.free()
if spec.get("hilt") and "round bar" not in bpy.data.materials:   # (the part of the hilt that the fist hid)
    h = spec["hilt"]; c, u = Vector(h["top"]), Vector(h["way"]).normalized(); bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=h["round"], depth=h["fist"] + 0.01, location=c + u * (h["fist"] + 0.01) / 2, rotation=u.to_track_quat("Z", "Y").to_euler()); bar = bpy.context.object; bpy.ops.object.transform_apply(); m = bpy.data.materials.new("round bar"); m.use_nodes = True; q = [q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0]; q.inputs["Base Color"].default_value = (0.012, 0.011, 0.012, 1); q.inputs["Roughness"].default_value = 0.6; bar.data.materials.append(m); bar.data.uv_layers.active.name = new[1].data.uv_layers.active.name; only(new[1]); bar.select_set(True); bpy.ops.object.join()
# The bones.
arm = bpy.data.objects.new(f"{who}-bones", bpy.data.armatures.new("bones")); S.collection.objects.link(arm); only(arm); bpy.ops.object.mode_set(mode="EDIT"); E = arm.data.edit_bones
LINE = [("hips", "hips", "spine", None), ("spine", "spine", "chest", "hips"), ("chest", "chest", "neck", "spine"), ("neck", "neck", "head", "chest"), ("head", "head", "top", "neck")]
for s in "RL": LINE += [(f"clav{s}", f"clav{s}", f"arm{s}", "chest"), (f"arm{s}", f"arm{s}", f"fore{s}", f"clav{s}"), (f"fore{s}", f"fore{s}", f"hand{s}", f"arm{s}"), (f"hand{s}", f"hand{s}", f"tip{s}", f"fore{s}"), (f"leg{s}", f"leg{s}", f"shin{s}", "hips"), (f"shin{s}", f"shin{s}", f"hock{s}" if f"hock{s}" in J else f"foot{s}", f"leg{s}")] + ([(f"hock{s}", f"hock{s}", f"foot{s}", f"shin{s}")] if f"hock{s}" in J else []) + [(f"foot{s}", f"foot{s}", f"toe{s}", f"hock{s}" if f"hock{s}" in J else f"shin{s}")]   # (a leg that bends backwards has one bone more)
CHAINS = spec.get("chains", {})
for c, root in CHAINS.items():   # (a tail, hair, a cape: a row of bones)
    k = 1
    while f"{c}{k + 1}" in J: LINE.append((f"{c}{k}", f"{c}{k}", f"{c}{k + 1}", root if k == 1 else f"{c}{k - 1}")); k += 1
for name, a, b, up in LINE: e = E.new(name); e.head, e.tail = J[a], J[b]; e.parent = E[up] if up else None; e.roll = 0
bpy.ops.object.mode_set(mode="OBJECT")
# How much each bone pulls each point: by how near it lies to the bone through the body, on the simple copy.
proxy = body.copy(); proxy.data = body.data.copy(); S.collection.objects.link(proxy); only(proxy); proxy.data.remesh_voxel_size = spec.get("grain", 0.011); bpy.ops.object.voxel_remesh(); print("simple copy", len(proxy.data.vertices), flush=True); arm.select_set(True); proxy.select_set(True); bpy.context.view_layer.objects.active = arm; bpy.ops.object.parent_set(type="ARMATURE_AUTO")
names = [l[0] for l in LINE]; Q = points(proxy.data); W = np.zeros((len(Q), len(names)), np.float32); G = {g.index: names.index(g.name) for g in proxy.vertex_groups if g.name in names}
for v in proxy.data.vertices:
    for g in v.groups:
        if g.group in G: W[v.index, G[g.group]] = g.weight
direct = spec.get("direct")   # (worked out on the real body, not on the simple copy, where a hand and the hip beside it have grown together)
if direct: Q = points(body.data); W = np.zeros((len(Q), len(names)), np.float32)
if W.sum() == 0:   # (Blender gives up when one bone sees no skin, as in a cape as thin as cloth. Then the same way by hand: each point is warmed by the nearest bone it can see through the body, and the warmth spreads over the skin.)
    from mathutils.bvhtree import BVHTree; from scipy.sparse import diags; from scipy.sparse.linalg import splu
    A, B = np.array([J[a] for _, a, _, _ in LINE]), np.array([J[b] for _, _, b, _ in LINE]); D = np.zeros((len(Q), len(LINE))); N = np.zeros((len(Q), len(LINE), 3))
    for k in range(len(LINE)): v = B[k] - A[k]; t = np.clip(((Q - A[k]) @ v) / (v @ v), 0, 1); N[:, k] = A[k] + t[:, None] * v; D[:, k] = np.linalg.norm(Q - N[:, k], axis=1)
    tree = BVHTree.FromPolygons([tuple(q) for q in Q], [tuple(p.vertices) for p in (body if direct else proxy).data.polygons]); normal = np.array([v.normal[:] for v in (body if direct else proxy).data.vertices]); order = np.argsort(D, 1)[:, :5]; src_, hot = np.zeros(W.shape), np.zeros(len(Q))
    for i in range(len(Q)):
        for r, k in enumerate(order[i]):
            o = Vector(Q[i] - 0.003 * normal[i]); w = Vector(N[i, k]) - o
            if w.length < 0.012 or tree.ray_cast(o, w.normalized(), w.length - 0.006)[0] is None or (r == 0 and D[i, k] < 0.045): h = 1 / max(D[i, k], 0.01) ** 2; src_[i, k] = h; hot[i] = h; break
    if direct:   # (cotangents: the skin's own spreading, however uneven its triangles)
        T_ = faces(body.data); area = np.zeros(len(Q)); I_, J_, V_ = [], [], []
        for c in range(3): i, j, k = T_[:, c], T_[:, (c + 1) % 3], T_[:, (c + 2) % 3]; u, v = Q[i] - Q[k], Q[j] - Q[k]; x = np.linalg.norm(np.cross(u, v), axis=1) + 1e-12; cot = np.clip((u * v).sum(1) / x, 0.02, 20) / 2; I_ += [i, j]; J_ += [j, i]; V_ += [cot, cot]; np.add.at(area, k, x / 6)
        G_ = coo_matrix((np.concatenate(V_), (np.concatenate(I_), np.concatenate(J_))), shape=(len(Q),) * 2).tocsr(); L_ = diags(np.asarray(G_.sum(1)).ravel()) - G_; src_ *= area[:, None]; hot = hot * area; tiny = 1e-9
    else: E_ = np.array([e.vertices[:] for e in proxy.data.edges]); G_ = coo_matrix((np.ones(2 * len(E_)), (np.r_[E_[:, 0], E_[:, 1]], np.r_[E_[:, 1], E_[:, 0]])), shape=(len(Q),) * 2).tocsr(); g = proxy.data.remesh_voxel_size; L_ = (diags(np.asarray(G_.sum(1)).ravel()) - G_) / g ** 2; tiny = 1e-6
    W = splu((L_ + diags(hot + tiny)).tocsc()).solve(src_).astype(np.float32); print("warmed by hand", int((hot == 0).sum()), "in the dark", flush=True)
print("without any pull", int((W.sum(1) < 0.01).sum()), "of", len(W), flush=True); has = W.sum(1) > 0.01; P = points(body.data); d, i = cKDTree(Q[has]).query(P, k=6, workers=-1); w = 1 / (d + 0.002); X = W.copy() if direct else (W[has][i] * w[..., None]).sum(1) / w.sum(1)[:, None]
# (hard plates and small loose things move as one: each small piece takes one pull all over)
F = faces(body.data); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(P),) * 2), False)[1]; c = np.bincount(lab); size = np.zeros(len(c)); lo_, hi_ = np.full((len(c), 3), 9.0), np.full((len(c), 3), -9.0); np.minimum.at(lo_, lab, P); np.maximum.at(hi_, lab, P); size = (hi_ - lo_).max(1); mean = np.stack([np.bincount(lab, X[:, k]) / c for k in range(X.shape[1])], 1); small = (size < 0.09)[lab]; X[small] = mean[lab[small]]
for k, r in spec.get("within", {}).items():   # (how far from a bone its limb reaches: what lies beyond, cloth and plates of the hips that touch it, is not of the limb)
    for s_ in "RL": n = names.index(f"{k}{s_}"); a, b = np.array(J[f"{k}{s_}"]), np.array(J[{l[0]: l[2] for l in LINE}[f"{k}{s_}"]]); v = b - a; t = np.clip(((P - a) @ v) / (v @ v), 0, 1); d = np.linalg.norm(P - a - t[:, None] * v, axis=1); X[:, n] *= np.clip((r + 0.012 - d) / 0.012, 0, 1)
none = X.sum(1) < 0.02; near_ = cKDTree(P[~none]).query(P[none])[1]; X[none] = X[~none][near_]
LIMBS = [[f"{k}{s}" for k in ("fore", "hand")] for s in "RL"] + [[f"{k}{s}" for k in ("leg", "shin", "hock", "foot")] for s in "RL"] + [[f"{c}{k}" for c in CHAINS if c.startswith(w) for k in range(2 if w == "tail" else 1, 20)] for w in ("tail", ("hair", "cloak"), ("cape", "coat"))]; at = [[names.index(k) for k in l if k in names] for l in LIMBS]; pull = np.stack([X[:, l].sum(1) if l else np.zeros(len(X)) for l in at], 1); limb = pull.argmax(1); hip = [names.index("hips"), names.index("spine")]; limb[(pull.max(1) < 0.3)] = -1
cloth = (P[:, 2] > J["shinR"].z + 0.08) | bool(direct)   # (above the knee a skirt or cape goes over into the legs without a seam)
for q, l in enumerate(at):   # (nothing hangs on two limbs, but for the seat, where the thighs meet)
    if l: other = (limb >= 0) & (limb != q) & ~((q in (2, 3)) & np.isin(limb, (2, 3)) & (P[:, 2] > J["legR"].z - 0.10)) & ~((np.isin(limb, (2, 3)) & (q == 6) | (limb == 6) & (q in (2, 3))) & cloth); X[np.ix_(np.flatnonzero(other), l)] = 0
for q in (0, 1):   # (and nothing of the hips is drawn along a little by a hand that hangs beside them)
    s_ = "RL"[q]; up_ = X[:, [names.index(f"arm{s_}"), names.index(f"clav{s_}")]].sum(1); X[np.ix_(np.flatnonzero((limb != q) & (up_ < 0.2)), at[q])] = 0
arms = np.isin(limb, (0, 1)); X[np.ix_(np.flatnonzero(arms), hip)] = 0; seat = np.isin(limb, (2, 3)) & (P[:, 2] > J["legR"].z - 0.10); limb[seat] = -1
for k in spec.get("stiff", []):   # (hard things that belong wholly to one bone: a hat, a scabbard; "from" and "to" with a reach round the line, or all that lies above a height)
    on = P[:, 2] > k["above"] if "above" in k else np.linalg.norm(P - np.array(k["from"]) - np.clip((P - np.array(k["from"])) @ (np.array(k["to"]) - k["from"]) / np.sum((np.array(k["to"]) - k["from"]) ** 2), 0, 1)[:, None] * (np.array(k["to"]) - k["from"]), axis=1) < k["reach"]; X[on] = 0; X[on, names.index(k["bone"])] = 1; print(k["bone"], "stiff", int(on.sum()), flush=True)
if spec.get("plates"):   # (armour does not bend: each pale plate, told from the dark joints round it by its colour, takes one pull all over, and mostly that of one bone)
    im = [i for i in bpy.data.images if i.name.startswith(f"{who}-colour")][0]; w_, h_ = im.size; px = np.empty(w_ * h_ * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(h_, w_, 4)[..., :3].max(2); uv = np.empty(len(body.data.loops) * 2, np.float32); body.data.uv_layers.active.data.foreach_get("uv", uv); uv = uv.reshape(-1, 2) % 1; tone = px[(uv[:, 1] * h_).astype(int).clip(0, h_ - 1), (uv[:, 0] * w_).astype(int).clip(0, w_ - 1)]; f_ = F.ravel(); light = np.bincount(f_, tone, len(P)) / np.maximum(np.bincount(f_, minlength=len(P)), 1) > spec["plates"]; e_ = np.r_[F[:, :2], F[:, 1:]]; e_ = e_[light[e_].all(1)]; pl = connected_components(coo_matrix((np.ones(len(e_)), (e_[:, 0], e_[:, 1])), shape=(len(P),) * 2), False)[1]; pl[~light] = -1; many = 0; big = 0
    for k in np.flatnonzero(np.bincount(pl[pl >= 0], minlength=1) > 12):
        on = pl == k; size_ = np.ptp(P[on], axis=0).max()
        if size_ > spec.get("largest", 0.45): big += int(on.sum()); own = X[on] ** 3; X[on] = own / np.maximum(own.sum(1, keepdims=True), 1e-9); continue
        m_ = X[on].mean(0) ** 3; X[on] = m_ / m_.sum(); many += 1
    print("plates", many, "points in too large ones", big, "of", int(light.sum()), flush=True)
for name_, (z0, z1, z2) in spec.get("bands", {}).items():   # (a plate that reaches past the joint goes with the bone it is bolted to: from z0 down to z1 the pull goes over to this bone, and stays with it down to z2)
    for s_ in "RL": k_ = np.clip((z0 - P[:, 2]) / (z0 - z1), 0, 1) * (P[:, 2] > z2) * ((P[:, 0] < J["hips"].x) == (s_ == "R")) * (X[:, [names.index(f"{q}{s_}") for q in ("shin", "hock", "foot")]].sum(1) > 0.5); X *= (1 - k_)[:, None]; X[:, names.index(f"{name_}{s_}")] += k_
X[X < 0.02] = 0; top = np.argsort(-X, 1)[:, 4:]; np.put_along_axis(X, top, 0, 1); X[X.sum(1) == 0, names.index("hips")] = 1; X /= X.sum(1, keepdims=True); body.vertex_groups.clear()
# Skin that joins two limbs lying against each other in the sculpt (fingers and thigh, thigh and thigh) is cut, or it would stretch like a string: where two limbs are cut from each other, each point has gone wholly to one of them (`limb`).
F = faces(body.data); a = limb[F]; bad = (a.max(1) != a.min(1)) & (np.where(a < 0, 9, a).min(1) != np.where(a < 0, -9, a).max(1)) & ((a >= 0).sum(1) >= 2); core = (a < 0).any(1) & (a >= 0).any(1) & np.isin(a, [0, 1]).any(1); bad &= ~(((a == 6).any(1)) & (np.isin(a, (2, 3)).any(1)) & cloth[F].all(1)); bad |= core & (X[F][..., [names.index("foreR"), names.index("foreL"), names.index("handR"), names.index("handL")]].sum(2).max(1) > 0.5) & (X[F][..., [names.index(k) for k in ("armR", "armL", "clavR", "clavL")]].sum(2).max(1) < 0.2)
if direct: low = P[F][..., 2].max(1) < J["legR"].z - 0.22; bad &= np.isin(a, (0, 1)).any(1) | (np.isin(a, (2, 3)).all(1) & low)   # (limbs that lie apart in the sculpt need no cutting: only what touches a hand, and the legs below)
if direct: h_ = X[:, at[0] + at[1]].sum(1)[F]; bad |= (h_.max(1) > 0.25) & (h_.min(1) < 0.05) & (X[:, [names.index(k) for k in ("armR", "armL")]].sum(1)[F].max(1) < 0.1)
print("cut", int(bad.sum()), flush=True)
near = np.zeros(len(P), bool); near[F[bad]] = True; keep = F[~bad]; lab = connected_components(coo_matrix((np.ones(len(keep) * 2), (np.r_[keep[:, 0], keep[:, 1]], np.r_[keep[:, 1], keep[:, 2]])), shape=(len(P),) * 2), False)[1]; c = np.bincount(lab); touched = np.zeros(len(c), bool); touched[lab[near]] = True; bad |= (touched & (c < 120))[lab[F[:, 0]]]   # (and the crumbs it leaves)
b = bmesh.new(); b.from_mesh(body.data); b.faces.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.faces[i] for i in np.flatnonzero(bad)], context="FACES_ONLY"); b.to_mesh(body.data); b.free()
if spec.get("fingers"):   # (hands sculpted open: four fingers in two rows and a thumb, so that they can close. `thumb`: how far from the middle of the body the fingers begin; knuckle, mid, thumb root: where they bend; for the left hand, the right is its mirror)
    f_ = spec["fingers"]; soft = lambda z, at, w: (lambda k: k * k * (3 - 2 * k))(np.clip((at + w - P[:, 2]) / (2 * w), 0, 1)); only(arm); bpy.ops.object.mode_set(mode="EDIT"); E = arm.data.edit_bones
    for s_, g_ in (("R", -1), ("L", 1)):
        A_, B_, C_, D_, T_ = (Vector((g_ * v[0], v[1], v[2])) for v in (f_["knuckle"], f_["mid"], f_["tip"], f_["thumb root"], f_["thumb tip"]))
        for n_, a, b, up in ((f"fing{s_}", A_, B_, f"hand{s_}"), (f"nail{s_}", B_, C_, f"fing{s_}"), (f"thumb{s_}", D_, T_, f"hand{s_}")): e = E.new(n_); e.head, e.tail, e.roll, e.parent = a, b, 0, E[up]
        h_ = X[:, names.index(f"hand{s_}")]; out_ = np.clip((g_ * P[:, 0] - f_["thumb"]) / 0.004 + 0.5, 0, 1); one, two, th = soft(P[:, 2], A_.z, 0.010) * out_, soft(P[:, 2], B_.z, 0.007) * out_, soft(P[:, 2], D_.z, 0.012) * (1 - out_); X = np.c_[X, h_ * one * (1 - two), h_ * one * two, h_ * th]; X[:, names.index(f"hand{s_}")] = h_ * (1 - one) * (1 - th); names += [f"fing{s_}", f"nail{s_}", f"thumb{s_}"]
    bpy.ops.object.mode_set(mode="OBJECT"); top = np.argsort(-X, 1)[:, 4:]; np.put_along_axis(X, top, 0, 1); X /= X.sum(1, keepdims=True)
for k, name in enumerate(names):
    g = body.vertex_groups.new(name=name); q = np.round(X[:, k] * 100).astype(int)
    for v in np.unique(q[q > 0]): g.add(np.flatnonzero(q == v).tolist(), v / 100, "REPLACE")
m = body.modifiers.new("bones", "ARMATURE"); m.object = arm; body.parent = arm
for o in new[1:]: o.vertex_groups.new(name=(spec.get("held") or spec["hilt"])["bone"]).add(list(range(len(o.data.vertices))), 1.0, "REPLACE"); m = o.modifiers.new("bones", "ARMATURE"); m.object = arm; o.parent = arm
bpy.data.objects.remove(proxy); bpy.ops.wm.save_as_mainfile(filepath=out); print("written", flush=True)
