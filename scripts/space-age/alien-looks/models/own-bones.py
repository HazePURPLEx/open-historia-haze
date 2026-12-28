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
print("without any pull", int((W.sum(1) < 0.01).sum()), "of", len(W), flush=True); has = W.sum(1) > 0.01; P = points(body.data); d, i = cKDTree(Q[has]).query(P, k=6, workers=-1); w = 1 / (d + 0.002); X = (W[has][i] * w[..., None]).sum(1) / w.sum(1)[:, None]
# (hard plates and small loose things move as one: each small piece takes one pull all over)
F = faces(body.data); lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(P),) * 2), False)[1]; c = np.bincount(lab); size = np.zeros(len(c)); lo_, hi_ = np.full((len(c), 3), 9.0), np.full((len(c), 3), -9.0); np.minimum.at(lo_, lab, P); np.maximum.at(hi_, lab, P); size = (hi_ - lo_).max(1); mean = np.stack([np.bincount(lab, X[:, k]) / c for k in range(X.shape[1])], 1); small = (size < 0.09)[lab]; X[small] = mean[lab[small]]
LIMBS = [[f"{k}{s}" for k in ("fore", "hand")] for s in "RL"] + [[f"{k}{s}" for k in ("leg", "shin", "foot")] for s in "RL"] + [[f"{c}{k}" for c in CHAINS if c.startswith(w) for k in range(2 if w == "tail" else 1, 20)] for w in ("tail", "hair", "cape")]; at = [[names.index(k) for k in l if k in names] for l in LIMBS]; pull = np.stack([X[:, l].sum(1) if l else np.zeros(len(X)) for l in at], 1); limb = pull.argmax(1); hip = [names.index("hips"), names.index("spine")]; limb[(pull.max(1) < 0.3)] = -1
for q, l in enumerate(at):   # (nothing hangs on two limbs, but for the seat, where the thighs meet)
    if l: other = (limb >= 0) & (limb != q) & ~((q in (2, 3)) & np.isin(limb, (2, 3)) & (P[:, 2] > J["legR"].z - 0.10)); X[np.ix_(np.flatnonzero(other), l)] = 0
arms = np.isin(limb, (0, 1)); X[np.ix_(np.flatnonzero(arms), hip)] = 0; seat = np.isin(limb, (2, 3)) & (P[:, 2] > J["legR"].z - 0.10); limb[seat] = -1
X[X < 0.02] = 0; top = np.argsort(-X, 1)[:, 4:]; np.put_along_axis(X, top, 0, 1); X /= X.sum(1, keepdims=True); body.vertex_groups.clear()
# Skin that joins two limbs lying against each other in the sculpt (fingers and thigh, thigh and thigh) is cut, or it would stretch like a string: where two limbs are cut from each other, each point has gone wholly to one of them (`limb`).
F = faces(body.data); a = limb[F]; bad = (a.max(1) != a.min(1)) & (np.where(a < 0, 9, a).min(1) != np.where(a < 0, -9, a).max(1)) & ((a >= 0).sum(1) >= 2); core = (a < 0).any(1) & (a >= 0).any(1) & np.isin(a, [0, 1]).any(1); bad |= core & (X[F][..., [names.index("foreR"), names.index("foreL"), names.index("handR"), names.index("handL")]].sum(2).max(1) > 0.5) & (X[F][..., [names.index(k) for k in ("armR", "armL", "clavR", "clavL")]].sum(2).max(1) < 0.2); print("cut", int(bad.sum()), flush=True)
near = np.zeros(len(P), bool); near[F[bad]] = True; keep = F[~bad]; lab = connected_components(coo_matrix((np.ones(len(keep) * 2), (np.r_[keep[:, 0], keep[:, 1]], np.r_[keep[:, 1], keep[:, 2]])), shape=(len(P),) * 2), False)[1]; c = np.bincount(lab); touched = np.zeros(len(c), bool); touched[lab[near]] = True; bad |= (touched & (c < 120))[lab[F[:, 0]]]   # (and the crumbs it leaves)
b = bmesh.new(); b.from_mesh(body.data); b.faces.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.faces[i] for i in np.flatnonzero(bad)], context="FACES_ONLY"); b.to_mesh(body.data); b.free()
for k, name in enumerate(names):
    g = body.vertex_groups.new(name=name); q = np.round(X[:, k] * 100).astype(int)
    for v in np.unique(q[q > 0]): g.add(np.flatnonzero(q == v).tolist(), v / 100, "REPLACE")
m = body.modifiers.new("bones", "ARMATURE"); m.object = arm; body.parent = arm
for o in new[1:]: o.vertex_groups.new(name=spec["held"]["bone"]).add(list(range(len(o.data.vertices))), 1.0, "REPLACE"); m = o.modifiers.new("bones", "ARMATURE"); m.object = arm; o.parent = arm
bpy.data.objects.remove(proxy); bpy.ops.wm.save_as_mainfile(filepath=out); print("written", flush=True)
