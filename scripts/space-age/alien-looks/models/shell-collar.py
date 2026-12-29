# blender-python shell-collar.py <body.blend> <who in own-bodies.json: "mantle"> <out.blend>   A broad collar of pearls and small shells that lies on neck and shoulders, where a head and a body from two files meet: the sea people's kind of neckwear.
# spec: at [x, y, z]: a place inside the chest, from which the collar is measured; wide: how far to each side (degrees); rows: [["pearls" | "shells", how steep above the horizon (degrees) in the middle, at the sides, how many, how large, colour], ...] from the neck outwards; reach: how far from the middle its skin may lie
import sys, json, math, bpy, bmesh, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
src, who, out = sys.argv[1:4]; h = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]["mantle"]; bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene; o = S.objects[who]; me = o.data; tree = BVHTree.FromPolygons([tuple(v.co) for v in me.vertices], [tuple(f.vertices) for f in me.polygons]); c = Vector(h["at"]); mats = {}
def stuff(colour, rough):
    if colour not in mats: m = bpy.data.materials.new(f"{who}-shell{len(mats)}"); m.use_nodes = True; q = [w for w in m.node_tree.nodes if w.type == "BSDF_PRINCIPLED"][0]; q.inputs["Base Color"].default_value = (*[(int(colour[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)], 1); q.inputs["Roughness"].default_value = rough; mats[colour] = m
    return mats[colour]
def skin(a, up):   # (the outermost skin on a ray from inside the chest, but nothing that stands further off: the gown's own flares)
    d = Vector((math.sin(a) * math.cos(up), -math.cos(a) * math.cos(up), math.sin(up))); r, best = 0.0, None
    while True:
        hit = tree.ray_cast(c + d * (r + 1e-4), d, h["reach"] - r)
        if hit[0] is None: return best and (best[0], best[1] if best[1].dot(d) > 0 else -best[1])
        r += 1e-4 + hit[3]; best = (hit[0], hit[1])
def smooth_row(steep, side, many):   # (places all along, evenly spaced and without jumps)
    T = np.radians(np.linspace(-h["wide"], h["wide"], 81)); up = lambda a: math.radians(steep + (side - steep) * (abs(a) / math.radians(h["wide"])) ** 1.6); L = [skin(a, up(a)) for a in T]; ok = [i for i, l in enumerate(L) if l]; X = np.array([np.interp(range(81), ok, [L[i][0][k] for i in ok]) for k in range(3)]).T; N = np.array([np.interp(range(81), ok, [L[i][1][k] for i in ok]) for k in range(3)]).T
    from scipy.ndimage import median_filter, gaussian_filter1d
    X = gaussian_filter1d(median_filter(X, (9, 1), mode="nearest"), 1.6, axis=0, mode="nearest"); N = gaussian_filter1d(N, 4, axis=0, mode="nearest"); far = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; t = np.linspace(0, far[-1], many); f = lambda V: np.stack([np.interp(t, far, V[:, k]) for k in range(3)], 1); P, M = f(X), f(N); return P, M / np.linalg.norm(M, axis=1, keepdims=True)
made = []
def thing(kind, size, colour, m):
    b = bmesh.new()
    if kind == "pearls": bmesh.ops.create_uvsphere(b, u_segments=8, v_segments=5, radius=size)
    else:   # (a fan with ribs, its tip towards the neck, a little arched)
        n = 13; tip = b.verts.new((0, 0, 0)); rows = []
        for q in (0.55, 1.0): rows.append([b.verts.new((math.sin(a) * size * q * 0.86, -math.cos(a) * size * q * 1.25 * (1 + (0.05 if i % 2 else 0) * (q > 0.9)), size * (0.55 * math.sin(math.pi * q * 0.80) + (0.09 if i % 2 else -0.04) * q))) for i, a in enumerate(np.linspace(-1.0, 1.0, n))])
        for i in range(n - 1): b.faces.new((tip, rows[0][i], rows[0][i + 1])); b.faces.new((rows[0][i], rows[1][i], rows[1][i + 1], rows[0][i + 1]))
    bmesh.ops.triangulate(b, faces=b.faces); b.transform(m); d = bpy.data.meshes.new(kind); b.to_mesh(d); b.free(); d.uv_layers.new(name=me.uv_layers.active.name); d.materials.append(stuff(colour, 0.22 if kind == "pearls" else 0.34)); d.materials[0].use_backface_culling = False; d.polygons.foreach_set("use_smooth", [True] * len(d.polygons)); q = bpy.data.objects.new(kind, d); S.collection.objects.link(q); made.append(q)
for r, (kind, steep, side, many, size, colour) in enumerate(h["rows"]):
    P, N = smooth_row(steep, side, many); out_ = np.gradient(P, axis=0)
    for i in range(many):
        n, along = Vector(N[i]), Vector(out_[i]).normalized(); n = (n - along * n.dot(along)).normalized(); down = along.cross(n); down = -down if down.z > 0 else down; big = size * (1 + 0.35 * math.exp(-((i - (many - 1) / 2) / (many * 0.12)) ** 2)); R = Matrix((along, -down, n)).transposed()
        if R.determinant() < 0: R = Matrix((-along, -down, n)).transposed()
        thing(kind, big, colour, Matrix.Translation(Vector(P[i]) + n * (big * 0.45 if kind == "pearls" else 0.0015 + 0.0008 * (r % 2))) @ R.to_4x4())
[q.select_set(q in [o, *made]) for q in S.objects]; bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); print("collar", len(made), "pieces, now", len(o.data.polygons), "triangles", flush=True); bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=out)
