"""Eyelids for a find that has none: over each eye lies a thin lid of its own, with the skin from just above the eye, hung on a bone. Used by into-game.py.
"lids" in own-bodies.json: [{"up": [[x, z], ...], "low": [...]}, ...], one for each eye, along the upper and the lower edge of the eye from one corner to the other, in the sculpt's measure."""
import bpy, math, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter, minimum_filter
NX, NZ, SIDE = 18, 10, 64
def hang(b, eyes):
    """Puts the lids on the body `b`. Gives back the bones' names and how far back each goes when it is open."""
    me = b.skin.data; V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", V); V = V.reshape(-1, 3); me.calc_loop_triangles(); t = len(me.loop_triangles); T, L, U = np.empty(t * 3, np.int32), np.empty(t * 3, np.int32), np.empty(len(me.loops) * 2, np.float32); me.loop_triangles.foreach_get("vertices", T); me.loop_triangles.foreach_get("loops", L); me.uv_layers.active.data.foreach_get("uv", U); T, L, U = T.reshape(-1, 3), L.reshape(-1, 3), U.reshape(-1, 2)
    skin = [q for q in me.materials[0].node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0]; img = skin.inputs["Base Color"].links[0].from_node.image; n = img.size[0]; A = np.empty(n * n * 4, np.float32); img.pixels.foreach_get(A); A = A.reshape(n, n, 4)[..., :3]; tree = BVHTree.FromPolygons(V.tolist(), T.tolist())
    def hit(x, z):
        at, _, k, _ = tree.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))
        if k is None: return None, None
        m = np.linalg.lstsq(np.stack(list(V[T[k]]), 1), np.array(at), rcond=None)[0]; u = m @ U[L[k]]; return at.y, A[int(u[1] * n) % n, int(u[0] * n) % n]
    names = []; back = 0.006
    for i, e in enumerate(eyes):
        up, low = (np.array(sorted(e[k])) for k in ("up", "low")); ends = sorted([*map(tuple, up), *map(tuple, low)]); x0, x1 = ends[0][0], ends[-1][0]; wide = x1 - x0; x0, x1 = x0 - 0.03 * wide, x1 + 0.03 * wide; corner = [np.array(ends[0]), np.array(ends[-1])]
        edge = lambda E, x: np.interp(x, *np.array(sorted({(float(a), float(c)) for a, c in [*E, *corner]})).T); tall = max(edge(up, x) - edge(low, x) for x in np.linspace(x0, x1, 30))
        X = x0 + (x1 - x0) * (0.5 - 0.5 * np.cos(np.linspace(0, math.pi, NX))); Y = np.zeros((NZ, NX)); Z = np.zeros((NZ, NX))
        for j in range(NZ):
            for k, x in enumerate(X): a, c = edge(up, x) + 0.05 * tall, edge(low, x) - 0.05 * tall - 0.0007; Z[j, k] = a + (c - a) * j / (NZ - 1); Y[j, k] = hit(x, Z[j, k])[0]
        smooth = np.minimum(gaussian_filter(minimum_filter(Y, 3), 1.0, mode="nearest"), Y); inner = np.outer(np.sin(np.linspace(0, math.pi, NZ)), np.sin(np.linspace(0, math.pi, NX))) ** 0.5; Y = smooth - 0.0002 - 0.03 * tall - 0.05 * tall * inner   # (round, a hair in front of the eye)
        P = np.zeros((SIDE, SIDE, 3))
        for j in range(SIDE):   # (the skin above the eye, turned over once at its edge)
            for k in range(SIDE):
                x = x0 + (x1 - x0) * (k + 0.5) / SIDE; s = (j + 0.5) / SIDE; c = hit(x, edge(up, x) + tall * (0.16 + 0.42 * s))[1]; P[SIDE - 1 - j, k] = 0 if c is None else c
        P = gaussian_filter(P, (1.6, 1.6, 0), mode="nearest"); rows = np.linspace(1, 0, SIDE)[::-1][:, None, None]; P *= 1 - 0.55 * np.clip((0.10 - rows) / 0.10, 0, 1)   # (dark where the lashes are)
        pic = bpy.data.images.new(f"lid-{i}", SIDE, SIDE); pic.pixels.foreach_set(np.dstack([P, np.ones((SIDE, SIDE))]).astype(np.float32).ravel()); pic.pack()
        mat = bpy.data.materials.new(f"lid-{i}"); mat.use_nodes = True; q = [w for w in mat.node_tree.nodes if w.type == "BSDF_PRINCIPLED"][0]; w = mat.node_tree.nodes.new("ShaderNodeTexImage"); w.image = pic; mat.node_tree.links.new(w.outputs[0], q.inputs["Base Color"]); q.inputs["Roughness"].default_value = 0.5; q.inputs["Metallic"].default_value = 0; mat.use_backface_culling = False
        verts = [(float(X[k]), float(Y[j, k]), float(Z[j, k])) for j in range(NZ) for k in range(NX)]; faces = [(j * NX + k, (j + 1) * NX + k, (j + 1) * NX + k + 1, j * NX + k + 1) for j in range(NZ - 1) for k in range(NX - 1)]
        m = bpy.data.meshes.new(f"lid-{i}"); m.from_pydata(verts, [], faces); m.uv_layers.new(name=me.uv_layers.active.name); [setattr(m.uv_layers.active.data[l], "uv", ((X[v % NX] - x0) / (x1 - x0), 1 - (v // NX) / (NZ - 1))) for f in m.polygons for l, v in zip(f.loop_indices, f.vertices)]; m.materials.append(mat); [setattr(f, "use_smooth", True) for f in m.polygons]
        o = bpy.data.objects.new(f"lid-{i}", m); bpy.context.scene.collection.objects.link(o); name = f"lid{i}"; names.append(name); top = float(Z[0].max()); mid = float(X.mean())
        bpy.ops.object.select_all(action="DESELECT"); b.arm.select_set(True); bpy.context.view_layer.objects.active = b.arm; bpy.ops.object.mode_set(mode="EDIT"); r = b.arm.data.edit_bones.new(name); r.head = (mid, float(Y[0].mean()), top); r.tail = (mid, float(Y[0].mean()), top + 0.02); r.parent = b.arm.data.edit_bones["head"]; r.use_connect = False; bpy.ops.object.mode_set(mode="OBJECT")
        o.vertex_groups.new(name=name).add(list(range(len(verts))), 1.0, "REPLACE"); a = o.modifiers.new("bones", "ARMATURE"); a.object = b.arm; o.parent = b.arm; b.all.append(o); print("lid", i, "wide", round(wide, 4), "tall", round(float(tall), 4), flush=True)
    return names, back
def shut(t, when):
    """How far shut the lids are at the time `t`: quick down, a little slower up."""
    s = 0.0
    for a in when: d = t - a; s = max(s, 0 if d < 0 or d > 0.30 else d / 0.08 if d < 0.08 else 1 if d < 0.13 else 1 - (d - 0.13) / 0.17)
    return s
def pose(b, name, back, s): o = 1 - s; return Matrix.LocRotScale(b.arm.data.bones[name].matrix_local.to_3x3().inverted() @ Vector((0, back if o > 0.98 else -0.25 * back * math.sin(math.pi * o), 0)),   # (open: hidden behind the skin; on the way: a little in front of the eye)
    None, Vector((1, max(0.02, s), 1)))
WHEN = {"stand": [1.3, 4.2], "talk": [0.7, 2.9, 3.35, 6.2, 8.1]}
