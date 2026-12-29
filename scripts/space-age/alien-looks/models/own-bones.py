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
# The bones.
arm = bpy.data.objects.new(f"{who}-bones", bpy.data.armatures.new("bones")); S.collection.objects.link(arm); only(arm); bpy.ops.object.mode_set(mode="EDIT"); E = arm.data.edit_bones
LINE = [("hips", "hips", "spine", None), ("spine", "spine", "chest", "hips"), ("chest", "chest", "neck", "spine"), ("neck", "neck", "head", "chest"), ("head", "head", "top", "neck")]
for s in "RL": LINE += [(f"clav{s}", f"clav{s}", f"arm{s}", "chest"), (f"arm{s}", f"arm{s}", f"fore{s}", f"clav{s}"), (f"fore{s}", f"fore{s}", f"hand{s}", f"arm{s}"), (f"hand{s}", f"hand{s}", f"tip{s}", f"fore{s}"), (f"leg{s}", f"leg{s}", f"shin{s}", "hips"), (f"shin{s}", f"shin{s}", f"foot{s}", f"leg{s}"), (f"foot{s}", f"foot{s}", f"toe{s}", f"shin{s}")]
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
if spec.get("pieces"):   # ([[x0, x1, y0, y1, z0, z1], [bones]]: a part whose middle lies in the box is drawn by these bones alone, the first that fits counts)
    F = faces(body.data); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(P),) * 2), False)[1]; lo_, hi_ = np.full((lab.max() + 1, 3), 9.0), np.full((lab.max() + 1, 3), -9.0); np.minimum.at(lo_, lab, P); np.maximum.at(hi_, lab, P); mid_ = (lo_ + hi_) / 2; may = np.zeros((len(mid_), len(names)), bool)
    for c in range(len(mid_)):
        for (x0, x1, y0, y1, z0, z1), own in spec["pieces"]:
            if x0 < mid_[c, 0] < x1 and y0 < mid_[c, 1] < y1 and z0 < mid_[c, 2] < z1: may[c] = [any(n.startswith(k) for k in own) for n in names]; break
        else: may[c] = True
    X *= may[lab]; bare_ = np.flatnonzero(X.sum(1) < 0.02); far_ = np.stack([np.linalg.norm(P[bare_] - np.array(J[a]) - np.clip(((P[bare_] - np.array(J[a])) @ np.array(J[b] - J[a])) / (J[b] - J[a]).length_squared, 0, 1)[:, None] * np.array(J[b] - J[a]), axis=1) for _, a, b, _ in LINE], 1); far_[~may[lab[bare_]]] = 9; X[bare_] = np.eye(len(names))[far_.argmin(1)]; X /= X.sum(1, keepdims=True); print("parts", len(mid_), "by the nearest bone", len(bare_), flush=True)
# (hard plates and small loose things move as one: each small piece takes one pull all over)
F = faces(body.data); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(P),) * 2), False)[1]; c = np.bincount(lab); size = np.zeros(len(c)); lo_, hi_ = np.full((len(c), 3), 9.0), np.full((len(c), 3), -9.0); np.minimum.at(lo_, lab, P); np.maximum.at(hi_, lab, P); size = (hi_ - lo_).max(1); mean = np.stack([np.bincount(lab, X[:, k]) / c for k in range(X.shape[1])], 1); small = (size < 0.09)[lab]; X[small] = mean[lab[small]]
for k, r in spec.get("within", {}).items():   # (how far from a bone its limb reaches: what lies beyond, cloth and plates of the hips that touch it, is not of the limb)
    for s_ in "RL": n = names.index(f"{k}{s_}"); a, b = np.array(J[f"{k}{s_}"]), np.array(J[{l[0]: l[2] for l in LINE}[f"{k}{s_}"]]); v = b - a; t = np.clip(((P - a) @ v) / (v @ v), 0, 1); d = np.linalg.norm(P - a - t[:, None] * v, axis=1); X[:, n] *= np.clip((r + 0.012 - d) / 0.012, 0, 1)
if spec.get("hard"): X = np.maximum(X, 0) ** spec["hard"]; X /= np.maximum(X.sum(1, keepdims=True), 1e-9)   # (a machine: plates stay plates, only the joints give)
none = X.sum(1) < 0.02; near_ = cKDTree(P[~none]).query(P[none])[1]; X[none] = X[~none][near_]
LIMBS = [[f"{k}{s}" for k in ("fore", "hand")] for s in "RL"] + [[f"{k}{s}" for k in ("leg", "shin", "foot")] for s in "RL"] + [[f"{c}{k}" for c in CHAINS if c.startswith(w) for k in range(2 if w == "tail" else 1, 20)] for w in ("tail", "hair", "cape")]; at = [[names.index(k) for k in l if k in names] for l in LIMBS]; pull = np.stack([X[:, l].sum(1) if l else np.zeros(len(X)) for l in at], 1); limb = pull.argmax(1); hip = [names.index("hips"), names.index("spine")]; limb[(pull.max(1) < 0.3)] = -1
cloth = (P[:, 2] > J["shinR"].z + 0.08) | (bool(direct) and not spec.get("apart"))   # (above the knee a skirt or cape goes over into the legs without a seam)
for q, l in enumerate(at):   # (nothing hangs on two limbs, but for the seat, where the thighs meet)
    if l: other = (limb >= 0) & (limb != q) & ~((q in (2, 3)) & np.isin(limb, (2, 3)) & (P[:, 2] > J["legR"].z - 0.10)) & ~((np.isin(limb, (2, 3)) & (q == 6) | (limb == 6) & (q in (2, 3))) & cloth); X[np.ix_(np.flatnonzero(other), l)] = 0
for q in (0, 1):   # (and nothing of the hips is drawn along a little by a hand that hangs beside them)
    s_ = "RL"[q]; up_ = X[:, [names.index(f"arm{s_}"), names.index(f"clav{s_}")]].sum(1); X[np.ix_(np.flatnonzero((limb != q) & (up_ < 0.2)), at[q])] = 0
arms = np.isin(limb, (0, 1)); X[np.ix_(np.flatnonzero(arms), hip)] = 0; seat = np.isin(limb, (2, 3)) & (P[:, 2] > J["legR"].z - 0.10); limb[seat] = -1
away = np.zeros(len(P), bool)
if spec.get("robe"):   # ({"dark": n, "box": ...}: a hand that hangs against a robe: what is darker than its skin in this box is cloth, so no arm draws it along)
    i_ = [q for q in body.data.materials[0].node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0].inputs["Base Color"].links[0].from_node.image; w_, h_ = i_.size; pic = np.empty(w_ * h_ * 4, np.float32); i_.pixels.foreach_get(pic); pic = pic.reshape(h_, w_, 4)[..., :3].max(2); uv = np.empty(len(body.data.loops) * 2, np.float32); body.data.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); L_ = np.empty(len(uv), np.int32); body.data.loops.foreach_get("vertex_index", L_); tone = np.zeros(len(P)); many = np.zeros(len(P)); np.add.at(tone, L_, pic[(uv[:, 1] % 1 * h_).astype(int) % h_, (uv[:, 0] % 1 * w_).astype(int) % w_]); np.add.at(many, L_, 1); tone /= np.maximum(many, 1)
    for x0, x1, y0, y1, z0, z1 in spec["robe"].get("off", []): away |= (tone > spec["robe"]["dark"]) & (np.abs(P[:, 0]) > x0) & (np.abs(P[:, 0]) < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (P[:, 2] > z0) & (P[:, 2] < z1)   # ("off": bright things in these boxes, x to both sides alike, go: fins on an arm that has none)
    x0, x1, y0, y1, z0, z1 = spec["robe"]["box"]; on = (tone < spec["robe"]["dark"]) & (P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (P[:, 2] > z0) & (P[:, 2] < z1)
    if "sleeve" in body.data.attributes: v_ = np.empty(len(P), np.float32); body.data.attributes["sleeve"].data.foreach_get("value", v_); on &= v_ < 0.5   # (sleeves.py: these are the arm's)
    if spec["robe"].get("claws"):   # (how far dark claws reach from the fingers' skin, along the skin: they stay on the hand)
        E_ = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; l_ = np.linalg.norm(P[E_[:, 0]] - P[E_[:, 1]], axis=1); far = np.where((tone > spec["robe"]["dark"]) & (P[:, 2] < min(J["handL"].z, J["handR"].z)), 0.0, 9.0)
        for _ in range(30): np.minimum.at(far, E_[:, 0], far[E_[:, 1]] + l_); np.minimum.at(far, E_[:, 1], far[E_[:, 0]] + l_)
        near_ = np.minimum(np.linalg.norm(P - np.array(J["tipL"]), axis=1), np.linalg.norm(P - np.array(J["tipR"]), axis=1)) < 0.1; keep_ = on & near_ & (far < spec["robe"]["claws"]); on &= ~keep_; print("claws", int(keep_.sum()), flush=True)
    ks = [q for q, n in enumerate(names) if n[:-1] in ("clav", "arm", "fore", "hand")]; X[np.ix_(on, ks)] = 0; X[on & (X.sum(1) < 0.01), names.index("hips")] = 1; X[on] /= X[on].sum(1, keepdims=True); limb[on] = -1; print("robe", int(on.sum()), flush=True)
if spec.get("trunk"):   # ({"rows": [[height, bone], ...], "sleeve": [x, z], "top": z, "low": z}: a hollow dress of many layers follows the trunk by height alone, from bone to bone; what lies further out than x and above z goes with the arm. Counts for every part that reaches above "top" and begins below "low")
    k_ = spec["trunk"]; F = faces(body.data); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(P),) * 2), False)[1]; lo_, hi_ = np.full(lab.max() + 1, 9.0), np.full(lab.max() + 1, -9.0); np.minimum.at(lo_, lab, P[:, 2]); np.maximum.at(hi_, lab, P[:, 2]); on = (hi_[lab] > k_["top"]) & (lo_[lab] < k_["low"]); zs = [r[0] for r in k_["rows"]]; Y = np.zeros_like(X)
    for i, (z_, n_) in enumerate(k_["rows"]): Y[:, names.index(n_)] += np.interp(P[:, 2], zs, np.eye(len(zs))[i])
    x_, z_ = k_["sleeve"]; out_ = np.clip((np.abs(P[:, 0]) - x_) / 0.05, 0, 1) * (P[:, 2] > z_); Y *= 1 - out_[:, None]
    for s_, sg in (("R", -1), ("L", 1)): Y[:, names.index(f"arm{s_}")] += out_ * (P[:, 0] * sg > 0)
    X[on] = Y[on]; limb[on] = -1; print("trunk", int(on.sum()), flush=True)
if spec.get("snake"):   # ({"top": z, "path": [[x, y, z, bone, how thick there], ...]}: a body that goes over into a snake's: what lies below "top" follows the bone of the nearest place on this line, going over softly from place to place)
    k_ = spec["snake"]; N_ = np.array([r[:3] for r in k_["path"]], float); I_ = [names.index(r[3]) for r in k_["path"]]; thick = [r[4] for r in k_["path"]]; on = P[:, 2] < k_["top"]; best = np.full(len(P), 9.0); seg, how = np.zeros(len(P), int), np.zeros(len(P))
    for i in range(len(N_) - 1): v = N_[i + 1] - N_[i]; t = np.clip(((P - N_[i]) @ v) / (v @ v), 0, 1); d = np.linalg.norm(P - N_[i] - t[:, None] * v, axis=1) - (1 - t) * thick[i] - t * thick[i + 1]; near_ = d < best; best[near_], seg[near_], how[near_] = d[near_], i, t[near_]
    how = how * how * (3 - 2 * how); Y = np.zeros_like(X); I_ = np.array(I_); r_ = np.arange(len(P)); np.add.at(Y, (r_, I_[seg]), 1 - how); np.add.at(Y, (r_, I_[seg + 1]), how); u_ = np.clip((k_["top"] - P[:, 2]) / 0.08, 0, 1)[:, None] * on[:, None]; X = X * (1 - u_) + Y * u_; limb[on] = -1; print("snake", int(on.sum()), flush=True)
if spec.get("skirt"):   # (a skirt or a long coat: cloth and leg under it go the same way, right half with the right leg, left with the left, the middle and what trails far behind with the hips, so no leg comes through)
    k_ = spec["skirt"]; soft = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1)); keep_ = [n for q, n in enumerate(names) if n[:-1] in ("clav", "arm", "fore", "hand") or n.startswith(("tail", "sleeve", "limb", "wing", "fan", "feel")) or (k_.get("cape") and n.startswith("cape"))]; rest_ = X[:, [names.index(n) for n in keep_]].sum(1); Y = np.zeros_like(X); r = soft(k_.get("middle", 0) - P[:, 0], -k_["mid"], k_["mid"]); way_ = np.zeros(len(P)); near_foot = np.zeros(len(P))
    for s_, w in (("R", r), ("L", 1 - r)):
        L, K_, A_, T__ = (np.array(J[f"{n}{s_}"]) for n in ("leg", "shin", "foot", "toe")); z = P[:, 2]; line = np.stack([np.interp(z, [A_[2], K_[2], L[2]], [A_[c], K_[c], L[c]]) for c in (0, 1)], 1); far = np.linalg.norm(P[:, :2] - line, axis=1); on = (1 - (1 - k_.get("far", 0.35)) * soft(far, *k_.get("reach", (0.10, 0.30)))) * soft(-z, -k_["top"], -k_["full"]) * w; low = soft(-z, -K_[2] - 0.08, -K_[2] + 0.08); Y[:, names.index(f"leg{s_}")] += on * (1 - low); Y[:, names.index(f"shin{s_}")] += on * low
        t = np.clip(((P - A_) @ (T__ - A_)) / ((T__ - A_) @ (T__ - A_)), 0, 1.3); d = np.linalg.norm(P - A_ - t[:, None] * (T__ - A_), axis=1); near_foot = np.maximum(near_foot, (1 - soft(d, *k_.get("foot", (0.055, 0.075)))) * soft(-z, -k_["end"], -k_["end"] + 0.03) * (z < k_["end"]))
    Y[:, names.index("hips")] = 1 - Y.sum(1); much = np.clip(1 - rest_, 0, 1) * soft(-P[:, 2], -k_.get("hips", k_["top"]) - 0.02, -k_.get("hips", k_["top"]) + 0.03) * (1 - near_foot)   # ("hips": from this height down plates and cloth go with the hips; "middle": where she stands, if not at 0)
    X = X * (1 - much[:, None]) + Y * much[:, None]; limb[much > 0.4] = -1; print("skirt", int((much > 0.5).sum()), flush=True)
if spec.get("skirt", {}).get("flare"):   # (the hem behind stands off a little further, so no heel comes through it)
    z0, out_ = k_["flare"]; P = P.copy(); P[:, 1] += out_ * soft(-P[:, 2], -z0, -k_["end"]) * soft(P[:, 1], 0.0, 0.06) * np.clip(much, 0, 1); body.data.vertices.foreach_set("co", P.astype(np.float32).ravel()); body.data.update()
if spec.get("skirt", {}).get("under"):   # (what lies close under the cloth steps back a little, so it doesn't come through when the cloth folds)
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons(P.tolist(), faces(body.data).tolist()); N_ = np.empty(len(P) * 3, np.float32); body.data.vertices.foreach_get("normal", N_); N_ = N_.reshape(-1, 3); inner = np.zeros(len(P))
    for v in np.flatnonzero(much > 0.3): h_ = tree.ray_cast(P[v] + N_[v] * 0.0015, N_[v], k_.get("reach_under", 0.12)); inner[v] = h_[0] is not None and float(np.dot(N_[v], h_[1])) > 0
    F_ = faces(body.data)
    for _ in range(6): a_ = inner[F_].mean(1); t_ = np.zeros(len(P)); c_ = np.zeros(len(P)); [(np.add.at(t_, F_[:, i], a_), np.add.at(c_, F_[:, i], 1)) for i in range(3)]; inner = np.where(inner > 0.99, 1, t_ / np.maximum(c_, 1))
    P = P - N_ * (inner * k_["under"])[:, None]; body.data.vertices.foreach_set("co", P.astype(np.float32).ravel()); body.data.update(); print("under", int((inner > 0.5).sum()), flush=True)
for box_, bone_ in spec.get("rigid", []):   # ([[x0, x1, y0, y1, z0, z1], bone], x to both sides alike: what lies there goes with this bone alone, a ring behind the back or a thing in a hand)
    x0, x1, y0, y1, z0, z1 = box_; Px = np.abs(P[:, 0]); on = (Px > x0) & (Px < x1) & (P[:, 1] > y0) & (P[:, 1] < y1) & (P[:, 2] > z0) & (P[:, 2] < z1); X[on] = 0; limb[on] = -1; [X.__setitem__((on & w_, names.index(n_)), 1) for w_, n_ in (((P[:, 0] <= 0, bone_[:-1] + "R"), (P[:, 0] > 0, bone_[:-1] + "L")) if bone_[-1] == "*" else ((on, bone_),))]; print("rigid", bone_, int(on.sum()), flush=True)
if spec.get("shoulder", {}).get("edge"):   # ("edge": [[x, z], ...] the lower edge of the plate from the neck outwards; a little below it still belongs to the plate where it stands off the arm by more than "off")
    e_ = np.array(spec["shoulder"]["edge"]); Px = np.abs(P[:, 0]); a_ = np.abs(np.array(J["armL"])); v = np.abs(np.array(J["foreL"])) - a_; Q_ = np.c_[Px, P[:, 1], P[:, 2]] - a_; far_ = np.linalg.norm(Q_ - ((Q_ @ v) / (v @ v))[:, None] * v, axis=1) > spec["shoulder"]["off"]
    line_ = np.interp(Px, e_[:, 0], e_[:, 1]); on = (Px > e_[0, 0]) & (Px < e_[-1, 0]) & (P[:, 2] < 0.74) & ((P[:, 2] > line_) | (far_ & (P[:, 2] > line_ - 0.03))); X[on] = 0; limb[on] = -1
    for w_, n_ in ((P[:, 0] <= 0, "clavR"), (P[:, 0] > 0, "clavL")): X[on & w_, names.index(n_)] = 1
    print("plates", int(on.sum()), flush=True)
if spec.get("cloak"):   # ({"hue": [from, to], "sat": n, "front", "top"[, "trim": from this hue on above `top`, for a golden edge, "below": only lower than this, "middle", "legs", "behind": not so near the middle unless further back than `behind`]}: a cloak known by its colour, but for what hangs in front of `front` and below `top`: no arm and no leg draws it along, and it goes over softly from chest to cape)
    k_ = spec["cloak"]; i_ = [q for q in body.data.materials[0].node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0].inputs["Base Color"].links[0].from_node.image; w_, h_ = i_.size; pic = np.empty(w_ * h_ * 4, np.float32); i_.pixels.foreach_get(pic); pic = pic.reshape(h_, w_, 4)[..., :3]; uv = np.empty(len(body.data.loops) * 2, np.float32); body.data.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); L_ = np.empty(len(uv), np.int32); body.data.loops.foreach_get("vertex_index", L_)
    rgb_ = np.zeros((len(P), 3)); many = np.zeros(len(P)); np.add.at(rgb_, L_, pic[(uv[:, 1] % 1 * h_).astype(int) % h_, (uv[:, 0] % 1 * w_).astype(int) % w_]); np.add.at(many, L_, 1); rgb_ /= np.maximum(many, 1)[:, None]
    for _ in range(4): t_ = np.zeros_like(rgb_); c_ = np.zeros(len(P)); [(np.add.at(t_, F[:, i], rgb_[F].mean(1)), np.add.at(c_, F[:, i], 1)) for i in range(3)]; rgb_ = t_ / np.maximum(c_, 1)[:, None]
    top_, low_ = rgb_.max(1), rgb_.min(1); d_ = np.maximum(top_ - low_, 1e-5); hue_ = np.where(top_ == rgb_[:, 0], ((rgb_[:, 1] - rgb_[:, 2]) / d_) % 6, np.where(top_ == rgb_[:, 1], (rgb_[:, 2] - rgb_[:, 0]) / d_ + 2, (rgb_[:, 0] - rgb_[:, 1]) / d_ + 4)) * 60
    on = (hue_ > np.where(P[:, 2] > k_["top"], k_.get("trim", k_["hue"][0]), k_["hue"][0])) & (hue_ < k_["hue"][1]) & (d_ / np.maximum(top_, 1e-4) > k_["sat"]) & (top_ < k_.get("val", 0.5)) & ((P[:, 1] > k_["front"]) | (P[:, 2] > k_["top"])) & (P[:, 2] < k_.get("below", 9)) & (np.abs(P[:, 0] - k_.get("middle", 0)) > np.where(P[:, 1] < k_.get("behind", -9), k_.get("legs", 0), 0)); ks = [q for q, n in enumerate(names) if n[:-1] in ("clav", "arm", "fore", "hand", "leg", "shin", "foot")]; X[np.ix_(on, ks)] = 0; none = on & (X.sum(1) < 0.05); good = on & ~none; X[none] = X[good][cKDTree(P[good]).query(P[none])[1]]; X[on] /= X[on].sum(1, keepdims=True)
    G_ = F[on[F].all(1)]
    for _ in range(k_.get("soft", 25)): t_ = np.zeros_like(X); c_ = np.zeros(len(P)); a_ = X[G_].mean(1); [(np.add.at(t_, G_[:, i], a_), np.add.at(c_, G_[:, i], 1)) for i in range(3)]; q_ = c_ > 0; X[q_] = t_[q_] / c_[q_, None]
    limb[on] = -1; cloak_ = on; print("cloak", int(on.sum()), flush=True)
held_ = np.zeros(len(P), bool)
for a_, b_, r0, r1, bone_ in spec.get("stick", []):   # ([[x, y, z], [x, y, z], how thick there, how thick here, bone]: a staff in a hand)
    a_, v = np.array(a_), np.array(b_) - np.array(a_); t = np.clip(((P - a_) @ v) / (v @ v), 0, 1); on = np.linalg.norm(P - a_ - t[:, None] * v, axis=1) < r0 + (r1 - r0) * t; X[on] = 0; X[on, names.index(bone_)] = 1; limb[on] = -1; held_ |= on; print("stick", int(on.sum()), flush=True)
if "band" in body.data.attributes:   # (what lies round the neck goes with the neck in one piece)
    on = np.empty(len(P), np.float32); body.data.attributes["band"].data.foreach_get("value", on); on = on > 0.5; X[on] = 0; X[on, names.index("neck")] = 0.65; X[on, names.index("chest")] = 0.35; limb[on] = -1
if "belt" in body.data.attributes:   # (belt.py: the belt goes with waist and hips as one thing)
    on = np.empty(len(P), np.float32); body.data.attributes["belt"].data.foreach_get("value", on); on = on > 0.5; X[on] = 0; X[on, names.index("hips")] = 0.5; X[on, names.index("spine")] = 0.5; limb[on] = -1
if spec.get("whole"):   # ([x, y, z, how far in x, y, z]: a face goes with the head alone, or it would be drawn along by the neck and the hair)
    c_ = np.array(spec["whole"]); d_ = np.sqrt((((P - c_[:3]) / c_[3:]) ** 2).sum(1)); k_ = np.clip((1.3 - d_) / 0.3, 0, 1)[:, None]; X /= np.maximum(X.sum(1, keepdims=True), 1e-9); X = X * (1 - k_) + np.eye(len(names))[names.index("head")] * k_; print("whole", int((d_ < 1).sum()), flush=True)
X[X < 0.02] = 0; top = np.argsort(-X, 1)[:, 4:]; np.put_along_axis(X, top, 0, 1); X[X.sum(1) == 0, names.index("hips")] = 1; X /= X.sum(1, keepdims=True); body.vertex_groups.clear()
# Skin that joins two limbs lying against each other in the sculpt (fingers and thigh, thigh and thigh) is cut, or it would stretch like a string: where two limbs are cut from each other, each point has gone wholly to one of them (`limb`).
F = faces(body.data); a = limb[F]; bad = (a.max(1) != a.min(1)) & (np.where(a < 0, 9, a).min(1) != np.where(a < 0, -9, a).max(1)) & ((a >= 0).sum(1) >= 2); core = (a < 0).any(1) & (a >= 0).any(1) & np.isin(a, [0, 1]).any(1); bad &= ~(((a == 6).any(1)) & (np.isin(a, (2, 3)).any(1)) & cloth[F].all(1)); bad |= core & (X[F][..., [names.index("foreR"), names.index("foreL"), names.index("handR"), names.index("handL")]].sum(2).max(1) > 0.5) & (X[F][..., [names.index(k) for k in ("armR", "armL", "clavR", "clavL")]].sum(2).max(1) < 0.2)
if direct: low = P[F][..., 2].max(1) < J["legR"].z - 0.22; bad &= np.isin(a, (0, 1)).any(1) | (np.isin(a, (2, 3)).all(1) & low) | (bool(spec.get("apart")) & (a == 6).any(1) & np.isin(a, (2, 3)).any(1))   # (limbs that lie apart in the sculpt need no cutting: only what touches a hand, and the legs below)
if direct: h_ = X[:, at[0] + at[1]].sum(1)[F]; bad |= (h_.max(1) > 0.25) & (h_.min(1) < 0.05) & (X[:, [names.index(k) for k in ("armR", "armL")]].sum(1)[F].max(1) < 0.1)
print("cut", int(bad.sum()), flush=True)
if spec.get("apart"):   # (the legs swung to and fro for a try: skin that would be drawn out like a string between a leg and a cape is cut)
    for turn_ in (28, -28):
        T_ = P[:, None, :].repeat(len(names), 1)
        for s_, v in (("R", 1), ("L", -1)):
            c_, d_ = np.cos(np.radians(turn_ * v)), np.sin(np.radians(turn_ * v)); o_ = np.array(J[f"leg{s_}"]); q_ = P - o_; r_ = o_ + np.stack([q_[:, 0], c_ * q_[:, 1] - d_ * q_[:, 2], d_ * q_[:, 1] + c_ * q_[:, 2]], 1)
            for k_ in ("leg", "shin", "foot"): T_[:, names.index(f"{k_}{s_}")] = r_
        M_ = (T_ * X[..., None]).sum(1); long_ = lambda Z: np.stack([np.linalg.norm(Z[F[:, i]] - Z[F[:, (i + 1) % 3]], axis=1) for i in range(3)], 1).max(1); bad |= (long_(M_) > 2.6 * long_(P) + 0.004) & (P[F][..., 2].max(1) < J["legR"].z - 0.15)
    print("with strings", int(bad.sum()), flush=True)
sh = spec.get("shoulder")   # ({"turn", "r", "to", "like"}: a shoulder plate that is one skin with the arm in the sculpt. The arms are let down for a try, what is drawn out like a string under the plate is cut, and a cloth sleeve `r` thick from the joint to `to` of the upper arm fills the gap, coloured like the point `like`)
if sh:
    M_ = P.copy()
    for s_, v in (("R", 1), ("L", -1)):
        c_, d_ = np.cos(np.radians(sh["turn"] * v)), np.sin(np.radians(sh["turn"] * v)); o_ = np.array(J[f"arm{s_}"]); q_ = P - o_; w_ = X[:, [names.index(f"{k_}{s_}") for k_ in ("arm", "fore", "hand")]].sum(1)[:, None]
        r_ = o_ + np.stack([c_ * q_[:, 0] - d_ * q_[:, 2], q_[:, 1], d_ * q_[:, 0] + c_ * q_[:, 2]], 1); M_ = M_ + (r_ - P) * w_
    long_ = lambda Z: np.stack([np.linalg.norm(Z[F[:, i]] - Z[F[:, (i + 1) % 3]], axis=1) for i in range(3)], 1).max(1); plate = X[:, [names.index("clavR"), names.index("clavL")]].sum(1) > 0.99
    torn = (long_(M_) > 2.2 * long_(P) + 0.004) & plate[F].any(1); bad |= torn; print("under the plates", int(torn.sum()), flush=True)
near = np.zeros(len(P), bool); near[F[bad]] = True; keep = F[~bad]; lab = connected_components(coo_matrix((np.ones(len(keep) * 2), (np.r_[keep[:, 0], keep[:, 1]], np.r_[keep[:, 1], keep[:, 2]])), shape=(len(P),) * 2), False)[1]; c = np.bincount(lab); touched = np.zeros(len(c), bool); touched[lab[near]] = True; bad |= (touched & (c < 120))[lab[F[:, 0]]]   # (and the crumbs it leaves)
if spec.get("cloak"): arm_ = X[:, [q for q, n in enumerate(names) if n[:-1] in ("arm", "fore", "hand", "shin")]].sum(1) > 0.35; web = cloak_[F].any(1) & arm_[F].any(1); bad |= web; print("cloak cut from arm and leg", int(web.sum()), flush=True)
bad &= ~held_[F].all(1)   # (what is held in a hand stays whole)
bad |= away[F].any(1); i_ = np.flatnonzero(bad); main_ = X.argmax(1)[F[i_]]   # (a lone face or two in the middle of one limb is no web: it stays, or there would be a hole)
if len(i_): l_ = connected_components(coo_matrix((np.ones(len(i_) * 2), (np.r_[F[i_, 0], F[i_, 1]], np.r_[F[i_, 1], F[i_, 2]])), shape=(len(P),) * 2), False)[1][F[i_, 0]]; u_, k_, n_ = np.unique(l_, return_inverse=True, return_counts=True); one = np.array([len(np.unique(main_[k_ == q])) == 1 for q in range(len(u_))]); back = (n_ < 5)[k_] & one[k_]; bad[i_[back]] = False; print("holes left out", int(back.sum()), flush=True)
b = bmesh.new(); b.from_mesh(body.data); b.faces.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.faces[i] for i in np.flatnonzero(bad)], context="FACES_ONLY"); b.to_mesh(body.data); b.free()
if sh:
    b = bmesh.new(); b.from_mesh(body.data); U = b.loops.layers.uv.active; b.faces.ensure_lookup_table(); at_ = np.array([f.calc_center_median()[:] for f in b.faces]); f_ = b.faces[int(np.argmin(((at_ - np.array(sh["like"])) ** 2).sum(1)))]; uv_ = sum((l[U].uv for l in f_.loops), f_.loops[0][U].uv * 0) / len(f_.loops); mat_ = f_.material_index; more = []
    for s_ in "RL":
        o_, e_ = np.array(J[f"arm{s_}"]), np.array(J[f"fore{s_}"]); v = (e_ - o_) / np.linalg.norm(e_ - o_); up = np.cross(v, [0, 1, 0]); up /= np.linalg.norm(up); si = np.cross(v, up); L_ = np.linalg.norm(e_ - o_) * sh["to"]; r = sh["r"]; rings = []
        if sh.get("wide"):   # ("wide": [[where from joint to elbow, half as deep, half as high], ...]: the sleeve as thick as the openings it stands in, not a round pipe, with "folds" that lie slantwise round it; "patch": [u, v, size], a piece of the same cloth in the picture that it is covered with)
            w_ = np.array(sh["wide"]); K_ = np.linspace(0, 2 * np.pi, 37)[:-1]; T_ = np.linspace(w_[0, 0], w_[-1, 0], 26); pu, pv, ps = sh["patch"]; many = len(K_); side_ = 1 if s_ == "L" else -1
            for t_ in T_:
                dy_, dz_ = np.interp(t_, w_[:, 0], w_[:, 1]), np.interp(t_, w_[:, 0], w_[:, 2]); f_ = sh.get("folds", 0) * min(1, max(0, (t_ + 0.05) / 0.12)) * (0.6 * np.sin(t_ * 34 + 1.7 * np.sin(K_ * side_ + 0.6)) + 0.4 * np.sin(t_ * 57 - 2.2 * np.cos(K_ * side_) + 1.1))
                rings.append([b.verts.new((o_ + v * np.linalg.norm(e_ - o_) * t_ + up * np.cos(x) * (dz_ + q) + si * np.sin(x) * (dy_ + q)).tolist()) for x, q in zip(K_, f_)]); more += [names.index(f"arm{s_}")] * many
            fold = lambda x: abs((x % 2) - 1)   # (there and back again over the piece, so that no edge of it shows)
            for n_, (a_, b_) in enumerate(zip(rings, rings[1:])):
                for i in range(many):
                    q_ = b.faces.new((a_[i], a_[(i + 1) % many], b_[(i + 1) % many], b_[i])); q_.smooth = True; q_.material_index = mat_
                    for l, (x, y) in zip(q_.loops, ((i, n_), (i + 1, n_), (i + 1, n_ + 1), (i, n_ + 1))): l[U].uv = (pu + ps * fold(x * 4 / many), pv + ps * fold(y * 2.5 / 25))
        else:
          for h_, k_ in [(-r * np.cos(x), r * np.sin(x)) for x in np.linspace(0.15, np.pi / 2, 7)] + [(x * L_, r) for x in np.linspace(0.12, 1, 8)]:
            rings.append([b.verts.new((o_ + v * h_ + (up * np.cos(x) + si * np.sin(x)) * k_).tolist()) for x in np.linspace(0, 2 * np.pi, 25)[:-1]]); more += [names.index(f"arm{s_}")] * 24
          for a_, b_ in zip(rings, rings[1:]):
            for i in range(24):
                q_ = b.faces.new((a_[i], a_[(i + 1) % 24], b_[(i + 1) % 24], b_[i])); q_.smooth = True; q_.material_index = mat_
                for i_, l in enumerate(q_.loops): l[U].uv = uv_ + type(uv_)((((i_ in (1, 2)) * 4e-4), ((i_ > 1) * 4e-4)))   # (a small patch of the cloth: with no size at all the light has no direction and leaves specks)
        q_ = b.faces.new(rings[0][::-1]); q_.smooth = True; q_.material_index = mat_
        for l in q_.loops: l[U].uv = uv_
        fs = [q for ring in rings for vv in ring for q in vv.link_faces]; bmesh.ops.recalc_face_normals(b, faces=list(set(fs)))
    b.to_mesh(body.data); b.free(); X = np.vstack([X, np.eye(len(names))[more]])
for k, name in enumerate(names):
    g = body.vertex_groups.new(name=name); q = np.round(X[:, k] * 100).astype(int)
    for v in np.unique(q[q > 0]): g.add(np.flatnonzero(q == v).tolist(), v / 100, "REPLACE")
m = body.modifiers.new("bones", "ARMATURE"); m.object = arm; body.parent = arm
for o in new[1:]: o.vertex_groups.new(name=spec["held"]["bone"]).add(list(range(len(o.data.vertices))), 1.0, "REPLACE"); m = o.modifiers.new("bones", "ARMATURE"); m.object = arm; o.parent = arm
bpy.data.objects.remove(proxy); bpy.ops.wm.save_as_mainfile(filepath=out); print("written", flush=True)
