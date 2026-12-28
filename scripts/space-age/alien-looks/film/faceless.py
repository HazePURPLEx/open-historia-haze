"""The faceless golden being hovers over still water: its petals lie closed round it, and open when it speaks. python faceless.py <light body .blend> <out folder> <w> <h> <samples> [frames: 0,40 or a:b]"""
import sys, os; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from ordin import suits; from scipy.sparse import coo_matrix, diags
src, out, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); which = sys.argv[6] if len(sys.argv) > 6 else "0:120"; frames = list(range(*map(int, which.split(":")))) if ":" in which else [int(q) for q in which.split(",")]
begin(w, h, much); S = bpy.context.scene; fog, how = (0.085, 0.115, 0.15), (9.0, 0.016); os.makedirs(out, exist_ok=True); TALL, HOVER = 3.5, 0.45
with bpy.data.libraries.load(src) as (a, b): b.objects = list(a.objects)
o = max((q for q in b.objects if q and q.type == "MESH"), key=lambda q: len(q.data.vertices)); S.collection.objects.link(o); o.parent = None; o.modifiers.clear(); me = o.data
def loose():   # (two crumbs that hang in the air under it)
    import bmesh; m = bmesh.new(); m.from_mesh(me); m.verts.ensure_lookup_table(); seen, gone = set(), []
    for v in m.verts:
        if v.index in seen: continue
        heap, piece = [v], []; seen.add(v.index)
        while heap:
            a = heap.pop(); piece.append(a)
            for e in a.link_edges:
                b_ = e.other_vert(a)
                if b_.index not in seen: seen.add(b_.index); heap.append(b_)
        if len(piece) < 0.02 * len(m.verts) and max(q.co.z for q in piece) < -0.3: gone += piece
    gone = list({v for v in gone} | {v for v in m.verts if v.co.z < -0.5 and 0.15 < abs(v.co.x) < 0.25})
    bmesh.ops.delete(m, geom=gone, context="VERTS"); m.to_mesh(me); m.free(); print("crumbs", len(gone))
loose(); n = len(me.vertices); P = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3).astype(float); F = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", F); F = F.reshape(-1, 3); size = TALL / (P[:, 2].max() - P[:, 2].min()); low = P[:, 2].min()
# Which petal, arm or part of the trunk each place is of: by the nearest of these lines, one side being the other's mirror picture (across, up).
LINES = {"trunk": [(0, 0.9), (0, -0.95)], "crown": [(0.28, 0.72), (0.46, 0.5), (0.5, 0.32), (0.44, 0.24)], "arm": [(0.17, 0.38), (0.26, 0.28), (0.42, 0.18), (0.58, 0.09)], "outer": [(0.28, 0.06), (0.45, 0.02), (0.58, -0.09), (0.65, -0.25), (0.62, -0.42), (0.58, -0.53)], "mid": [(0.22, -0.04), (0.30, -0.16), (0.36, -0.30), (0.37, -0.46), (0.28, -0.77)], "inner": [(0.17, 0.0), (0.21, -0.25), (0.10, -0.58)]}
Q = np.c_[np.abs(P[:, 0]), P[:, 2]]; far, along = [], []
for line in LINES.values():
    L = np.array(line, float); step = np.linalg.norm(np.diff(L, axis=0), axis=1); at = np.r_[0, np.cumsum(step)] / step.sum(); best, t_ = np.full(n, 9.0), np.zeros(n)
    for k in range(len(L) - 1): v = L[k + 1] - L[k]; u = np.clip(((Q - L[k]) @ v) / (v @ v), 0, 1); d = np.linalg.norm(Q - L[k] - u[:, None] * v, axis=1); near = d < best; best[near] = d[near]; t_[near] = (at[k] + u * (at[k + 1] - at[k]))[near]
    far.append(best); along.append(t_)
far = np.array(far); far[0] -= 0.09; own = np.argmin(far, 0); W = np.eye(len(LINES))[own]; E = np.unique(np.sort(np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1), axis=0); G = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr(); G = diags(1 / np.maximum(np.asarray(G.sum(1)).ravel(), 1)) @ G
for _ in range(40): W = G @ W
side = np.where(P[:, 0] < 0, -1.0, 1.0); NAMES = list(LINES)
def shape(t, open_):
    """All its places at a moment: `open_` 0 to 1."""
    X = P.copy(); shut = 1 - open_; move = np.zeros_like(P)
    for k, turn, fore, sway, late in (("outer", 34, 0.20, 2.2, 0.0), ("mid", 17, 0.13, 1.8, 0.9), ("inner", 5, 0.05, 1.5, 1.7), ("arm", 15, -0.05, 1.2, 0.5), ("crown", 0, 0, 0.8, 2.2)):
        i = NAMES.index(k); u = along[i]; g = u * u * (3 - 2 * u); a = np.radians((-turn * shut + (6 * open_ if k != "arm" else 10 * open_)) * g + sway * u * math.sin(2 * math.pi * t / 4.2 - late) - 1.5 * u * math.sin(2 * math.pi * t / 4.2 - late - 2.2 * 1)); hx, hz = LINES[k][0]; x, z = Q[:, 0] - hx, Q[:, 1] - hz; nx, nz = hx + x * np.cos(a) - z * np.sin(a), hz + x * np.sin(a) + z * np.cos(a); d = np.stack([(nx - Q[:, 0]) * side, -fore * shut * g + 0.012 * u * math.sin(2 * math.pi * t / 3.5 - 3 * late), nz - Q[:, 1]], 1); move += d * W[:, i:i + 1]
    return X + move
# Its light: the stones and the seam in its middle glow, stronger when it speaks; the petals shine like mother of pearl.
mat = me.materials[0]; T = mat.node_tree; p = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; col = p.inputs["Base Color"].links[0].from_socket; hsv = T.nodes.new("ShaderNodeSeparateColor"); hsv.mode = "HSV"; T.links.new(col, hsv.inputs[0]); violet = T.nodes.new("ShaderNodeMapRange"); violet.inputs["From Min"].default_value, violet.inputs["From Max"].default_value = 0.45, 0.8; T.links.new(hsv.outputs[1], violet.inputs[0]); cold = T.nodes.new("ShaderNodeMapRange"); cold.inputs["From Min"].default_value, cold.inputs["From Max"].default_value = 0.52, 0.60; T.links.new(hsv.outputs[0], cold.inputs[0]); mul = T.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; T.links.new(violet.outputs[0], mul.inputs[0]); T.links.new(cold.outputs[0], mul.inputs[1]); glow = T.nodes.new("ShaderNodeMath"); glow.operation = "MULTIPLY"; T.links.new(mul.outputs[0], glow.inputs[0]); T.links.new(glow.outputs[0], p.inputs["Emission Strength"]); T.links.new(col, p.inputs["Emission Color"])
p.inputs["Coat Weight"].default_value = 0.5; p.inputs["Coat Roughness"].default_value = 0.12
for k, v in (("Thin Film Thickness", 420.0), ("Thin Film IOR", 1.45)):
    if k in p.inputs: p.inputs[k].default_value = v
root = bpy.data.objects.new("root", None); S.collection.objects.link(root); o.parent = root; o.location = (0, 0, 0); o.scale = (1, 1, 1); o.rotation_euler = (0, 0, 0); root.scale = (size,) * 3
gold = plain("gold", (0.75, 0.52, 0.22), fog, how, 0.22, 1.0); rings = []
for big, thin, back, tip in ((0.50, 0.0045, 0.20, 6), (0.62, 0.0035, 0.26, -5)):   # (two whole rings of our own behind it, that turn slowly; the broken ones of the sculpt stay)
    hub = bpy.data.objects.new("hub", None); S.collection.objects.link(hub); hub.parent = root; hub.location = (0, back, 0.40); hub.rotation_euler = (math.radians(90 + tip), 0, 0); bpy.ops.mesh.primitive_torus_add(major_radius=big, minor_radius=thin, major_segments=160, minor_segments=10); r = bpy.context.object; r.parent = hub; r.data.materials.append(gold); bpy.ops.object.shade_smooth()
    for k in range(12):
        a = k / 12 * 2 * math.pi; bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.013 if k % 3 else 0.022, depth=0.05 if k % 3 else 0.11, location=(big * math.cos(a), big * math.sin(a), 0), rotation=(0, math.pi / 2, a)); q = bpy.context.object; q.parent = r; q.data.materials.append(gold)
    rings.append(r)
water = bpy.data.materials.new("water"); N = Nodes(water); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; wave = N.noise(N.add("ShaderNodeMapping", Vector=at, Scale=(1, 0.35, 1)).outputs[0], 1.6, 5, 0.55); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=(0.010, 0.016, 0.022, 1), Roughness=0.06, Normal=N.add("ShaderNodeBump", Strength=0.05, Distance=0.03, Height=wave).outputs[0]).outputs[0], fog, how); bpy.ops.mesh.primitive_plane_add(size=600); bpy.context.object.data.materials.append(water)
man = put("person", mesh("person", ["walker-near"], suits), armour("suit", fog, how, 1.0, grain=0.0), (-1.75, -1.5, 0), math.pi - 0.75)
sky([(-1, (0.03, 0.04, 0.055)), (-0.02, (0.10, 0.135, 0.17)), (0.03, (0.13, 0.165, 0.20)), (0.22, (0.05, 0.07, 0.11)), (1, (0.008, 0.012, 0.028))], clouds=0.7, sun=((0.34, 1, 0.13), (0.50, 0.36, 0.20), 60))
lamp("AREA", (-4.5, -4.5, 5.0), (0, 0, 2.2), 330, (1.0, 0.93, 0.84), 1.8); lamp("AREA", (3.6, 3.6, 4.6), (0, 0, 2.4), 620, (0.70, 0.84, 1.0), 2.0)
heart = lamp("POINT", (0, -0.55, HOVER + 2.4), (0, 0, 0), 20, (0.55, 0.45, 1.0)); heart.data.shadow_soft_size = 0.2
for f in frames:
    path = f"{out}/{f:04d}.jpg"
    if os.path.exists(path): continue
    t = f / 24; k = min(1, max(0, (t - 1.3) / 1.9)); open_ = k * k * k * (k * (6 * k - 15) + 10); X = shape(t, open_); me.vertices.foreach_set("co", X.astype(np.float32).ravel()); me.update(); root.location = (0, 0, HOVER - low * size + 0.05 * math.sin(2 * math.pi * t / 4.2)); root.rotation_euler = (0, 0, math.radians(-4 + 3 * math.sin(2 * math.pi * t / 9))); glow.inputs[1].default_value = 1.0 + 4.5 * open_ * (0.8 + 0.2 * math.sin(t * 5)); heart.data.energy = 4 + 40 * open_
    for r, v in zip(rings, (7, -5)): r.rotation_euler = (0, 0, math.radians(v * t * (1 + 0.8 * open_) + 11))
    for c in [c for c in S.objects if c.type == "CAMERA"]: bpy.data.objects.remove(c)
    camera((-2.7 + 0.10 * t, -7.6 + 0.12 * t, 1.55), (-0.15, 0, 1.78), 31, 7.6, 5.6); shoot(path, 1.0, bloom=0.10, grade=((0.97, 1.0, 1.04), (1.03, 1.0, 0.96)), dark=0.35, crush=0.006); os.path.exists(path[:-3] + "exr") and os.remove(path[:-3] + "exr"); print("done", f, flush=True)
