"""Thaleira, queen of the green Liss, walks through her forest and stands. python queen-walk.py <folder of the boned bodies> <out folder> <walk|stand> <w> <h> <samples> [frame ...]"""
import sys, os; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from walks import *
bodies, out, view, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); begin(w, h, much); fog, how = (0.135, 0.175, 0.100), (6, 0.030); rng = np.random.default_rng(5)
sky([(-1, (0.03, 0.045, 0.025)), (-0.02, (0.105, 0.145, 0.085)), (0.10, (0.26, 0.29, 0.14)), (0.35, (0.13, 0.16, 0.08)), (0.7, (0.04, 0.06, 0.03)), (1, (0.02, 0.035, 0.02))], clouds=0.5, sun=((-0.35, 1, 0.42), (1.3, 1.1, 0.55), 16))
def stuff(name, dark, light, size, rough, deep, stretch=(1, 1, 1)):
    m = bpy.data.materials.new(name); N = Nodes(m); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; q = N.add("ShaderNodeVectorMath"); q.operation = "MULTIPLY"; N.tree.links.new(at, q.inputs[0]) if hasattr(N, "tree") else m.node_tree.links.new(at, q.inputs[0]); q.inputs[1].default_value = stretch; at = q.outputs[0]; a, b = N.noise(at, size, 6, 0.62), N.noise(at, size * 7, 7, 0.7); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(N.soft(a, 0.38, 0.62), (*dark, 1), (*light, 1)), Roughness=rough, Normal=N.add("ShaderNodeBump", Strength=0.9, Distance=deep, Height=N.m("ADD", b, a)).outputs[0]).outputs[0], fog, how); return m
moss, bark = stuff("moss", (0.016, 0.030, 0.009), (0.060, 0.095, 0.022), 1.3, 0.95, 0.06), stuff("bark", (0.020, 0.015, 0.010), (0.075, 0.072, 0.034), 1.1, 0.9, 0.05, (4.0, 4.0, 0.8))
# The ground: soft and uneven, flat where she walks.
n = 260; x, y = np.meshgrid(np.linspace(-45, 45, n), np.linspace(-14, 76, n)); z = sum(a * np.sin(x * f + p) * np.cos(y * f * 0.9 + q) for a, f, p, q in ((0.55, 0.16, 1, 2), (0.22, 0.42, 3, 1), (0.08, 1.1, 0, 4))) * np.clip((np.abs(x) - 1.5) / 5, 0, 1); me = bpy.data.meshes.new("ground"); i = np.arange(n * n).reshape(n, n); me.from_pydata(np.stack([x, y, z], -1).reshape(-1, 3).tolist(), [], np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4).tolist()); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); put("ground", me, moss, (0, 0, 0), 0)
def trunk(x, y, r, seed):
    g = np.random.default_rng(seed); ph = g.uniform(0, 6, 6); near = y < 21; m, k = (420, 420) if near else (90, 60); th = np.linspace(0, 2 * np.pi, m, endpoint=False); v = []
    def plates(th, z):   # (bark: long plates with deep, wandering cracks between them, broken across here and there)
        out = 0
        for a, f, s_ in ((0.075, 13, 0.55), (0.035, 29, 1.1)):
            f = max(5, round(f * r / 0.8)); u = f * th / (2 * np.pi) + 0.35 * np.sin(z * s_ * 1.3 + ph[0] + 3 * np.sin(th)) + 0.18 * np.sin(z * s_ * 3.1 + ph[1]); c = np.floor(u); e = np.abs(u - c - 0.5) * 2; h_ = np.modf(np.abs(np.sin((c % f) * 12.99 + ph[2]) * 43758.5))[0]; q = z * s_ * 1.6 + h_ * 7; b_ = np.abs(q - np.floor(q) - 0.5) * 2; out = out + a * np.clip((1 - e ** 3.0) * (1 - 0.8 * b_ ** 9), 0, 1)
        return out
    for j in range(k): hgt = 26 * (j / (k - 1)) ** (2.0 if near else 1.6); flare = 1 + 1.2 * math.exp(-hgt / (0.7 * r + 0.25)); ribs = 1 + (0.05 + 0.30 * math.exp(-hgt / 1.6)) * (np.sin(5 * th + ph[0] + 0.05 * hgt) + 0.6 * np.sin(8 * th + ph[1] - 0.08 * hgt) + 0.4 * np.sin(13 * th + ph[2])); q = r * flare * ribs * (1 - 0.012 * hgt) + (plates(th, hgt) if near else 0); cx, cy = 0.35 * math.sin(hgt * 0.13 + ph[3]) * hgt / 12, 0.3 * math.cos(hgt * 0.11 + ph[4]) * hgt / 14; v += list(zip(x + cx + q * np.cos(th), y + cy + q * np.sin(th), np.full(m, hgt - 0.5)))
    f = [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(k - 1) for i in range(m)]; me = bpy.data.meshes.new("trunk"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True] * len(f)); put("trunk", me, bark, (0, 0, 0), 0)
trees = [(-3.0, 9.5, 0.5), (4.1, 9.0, 0.45), (0.9, 18.5, 0.7), (-6.0, 13.5, 0.6), (7.7, 15.5, 0.7), (-4.6, 4.5, 0.75), (5.2, 6.0, 0.95), (-8.5, 9.5, 1.2), (2.9, 13, 0.8), (9.8, 12, 1.2), (-3.4, 16, 0.9), (-13, 17, 1.4), (6.6, 20, 1.1), (14, 21, 1.4), (-7.6, 24, 1.1), (1.2, 27, 1.0), (-17, 30, 1.6), (10.6, 32, 1.3), (-3.6, 36, 1.2), (19, 36, 1.7), (5, 42, 1.3), (-11, 44, 1.5)]
trees += [(float(a), float(c), float(r)) for a, c, r in zip(rng.uniform(-26, 26, 34), rng.uniform(24, 60, 34), rng.uniform(0.5, 1.2, 34))]
for k, (x_, y_, r) in enumerate(trees): trunk(x_, y_, r, k)
# Leaves that the sun shines through: boughs that hang into the picture, and ferns on the ground.
def leaves(name, a, b_, through):
    m = bpy.data.materials.new(name); N = Nodes(m); n_ = N.noise(N.add("ShaderNodeNewGeometry").outputs["Position"], 1.7, 3); c = N.mix(N.soft(n_, 0.35, 0.65), (*a, 1), (*b_, 1)); fogged(N, N.add("ShaderNodeMixShader", _0=through, _1=N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=0.45).outputs[0], _2=N.add("ShaderNodeBsdfTranslucent", Color=N.add("ShaderNodeVectorMath", {"operation": "MULTIPLY"}, _0=c, _1=(3.4, 3.0, 1.2)).outputs[0]).outputs[0]).outputs[0], fog, how); return m
leaf, fern = leaves("leaf", (0.030, 0.060, 0.012), (0.085, 0.12, 0.022), 0.55), leaves("fern", (0.020, 0.050, 0.012), (0.060, 0.105, 0.020), 0.4)
def blades(name, at, along, side, size, mat):   # (many small leaves: a kite of two triangles each, folded a little)
    n_ = len(at); L, W = along * size[:, None], side * size[:, None] * 0.30; up = np.cross(along, side) * size[:, None] * 0.10; V = np.stack([at, at + 0.45 * L + W + up, at + L, at + 0.45 * L - W + up], 1).reshape(-1, 3); i = np.arange(n_)[:, None] * 4; F_ = np.concatenate([i + [0, 1, 2], i + [0, 2, 3]]); me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F_.tolist()); return me
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def bough(seed):
    g = np.random.default_rng(seed); at, way = [], []
    for _ in range(26):
        p = np.zeros(3); d = unit(np.array([g.normal(0, 1), g.normal(0, 1), g.uniform(-0.5, 0.3)]))
        for _ in range(34): d = unit(d + g.normal(0, 0.10, 3) + [0, 0, -0.045]); p = p + d * 0.05; at += [p + g.normal(0, 0.05, 3) for _ in range(3)]; way += [unit(d + g.normal(0, 0.8, 3)) for _ in range(3)]
    at, way = np.array(at), np.array(way); return blades("bough", at, way, unit(np.cross(way, g.normal(0, 1, (len(at), 3)))), g.uniform(0.07, 0.15, len(at)), leaf)
def plant(seed):
    g = np.random.default_rng(seed); at, way, size_ = [], [], []
    for k in range(13):
        a = k / 13 * 6.283 + g.uniform(-0.2, 0.2); out_ = np.array([math.cos(a), math.sin(a), 0]); side = np.array([-math.sin(a), math.cos(a), 0]); long__ = g.uniform(0.6, 1.0)
        for i in range(30):
            s_ = (i + 1) / 30; p = out_ * long__ * 0.8 * s_ + np.array([0, 0, long__ * (0.95 * s_ - 0.85 * s_ ** 2.2)]); w_ = 0.20 * math.sin(math.pi * min(1, s_ * 0.92 + 0.08)) ** 0.8 + 0.02
            for q in (-1, 1): at.append(p); way.append(unit(side * q + out_ * 0.45 + [0, 0, -0.12])); size_.append(w_)
    at, way = np.array(at), np.array(way); return blades("fern", at, way, unit(np.cross(way, [0, 0, 1.0])), np.array(size_) * 1.0, fern)
B, FE = [bough(k) for k in range(4)], [plant(k) for k in range(3)]
for k in range(74): x_ = rng.uniform(-11, 11); y_ = rng.uniform(5.5, 26); o = put("bough", B[k % 4], leaf, (x_, y_, rng.uniform(3.1, 4.6) + 0.20 * y_ + (0.7 if abs(x_) < 1.5 else 0)), rng.uniform(0, 6.28), rng.uniform(0.8, 1.7))
for k in range(120): x_ = rng.uniform(-24, 24); y_ = rng.uniform(24, 40); put("bough", B[k % 4], leaf, (x_, y_, rng.uniform(1.0, 15)), rng.uniform(0, 6.28), rng.uniform(2.0, 4.2))
for k in range(420):
    x_, y_ = rng.uniform(-13, 13), rng.uniform(-1.5, 26)
    if abs(x_) > 1.45 + 0.02 * y_: put("fern", FE[k % 3], fern, (x_, y_, 0.0 + 0.10 * math.sin(k)), rng.uniform(0, 6.28), rng.uniform(0.7, 1.7))
glow = bpy.data.materials.new("spores"); T = glow.node_tree or (setattr(glow, "use_nodes", True), glow.node_tree)[1]; p = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; p.inputs["Emission Color"].default_value = (0.75, 1.0, 0.35, 1); p.inputs["Emission Strength"].default_value = 14; bits = []
for k in range(46): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rng.uniform(0.003, 0.007)); o = bpy.context.object; o.data.materials.append(glow); bits.append((o, rng.uniform(-3.2, 3.2), rng.uniform(-1.2, 7), rng.uniform(0.2, 3.2), rng.uniform(0, 6)))
b = Body(f"{bodies}/queen-b.blend", "queen", TALLS["queen"]); middle = (b.toe["L"].x + b.toe["R"].x) / 2 * b.scale; f = WALKS["queen"](b) if view == "walk" else STANDS["queen"](3.4)(b); long_ = {"walk": 3.2, "stand": 2.5}[view]
lamp("SUN", (-12, 34, 15), (0, 0, 0), 7.5, (1, 0.86, 0.55), 0.03); keys = [lamp("AREA", (-3.4, -4.6, 3.8), (0, 0, 1.2), 235, (1.0, 0.95, 0.84), 2.2), lamp("AREA", (3.6, -4.0, 1.2), (0, 0, 1.1), 90, (0.70, 1.0, 0.72), 3)]
for at, to, much_, tint, size_ in (((-7.5, 3.5, 8.5), (-4.0, 10, 1.0), 2600, (1.0, 0.90, 0.58), 1.6), ((8.5, 2.0, 9.0), (4.6, 8.5, 1.2), 1500, (1.0, 0.92, 0.62), 1.6), ((-1.5, 15.0, 11.0), (0.6, 6.0, 0.0), 3600, (1.0, 0.88, 0.52), 1.2), ((3.5, 24.0, 13.0), (0.0, 13, 0.0), 5200, (1.0, 0.88, 0.52), 1.6)): lamp("AREA", at, to, much_, tint, size_)   # (the sun comes down through gaps in the leaves)
beam = bpy.data.materials.new("beam"); N = Nodes(beam); uv = N.add("ShaderNodeSeparateXYZ", Vector=N.add("ShaderNodeTexCoord").outputs["Generated"]); soft_ = N.m("MULTIPLY", N.m("POWER", N.m("SINE", N.m("MULTIPLY", uv.outputs[0], math.pi)), 2.0), N.m("MULTIPLY", N.soft(uv.outputs[2], 0.0, 0.35), N.m("ADD", 0.35, N.m("MULTIPLY", 0.65, uv.outputs[2])))); N.add("ShaderNodeOutputMaterial", Surface=N.add("ShaderNodeAddShader", _0=N.add("ShaderNodeBsdfTransparent").outputs[0], _1=N.add("ShaderNodeEmission", Color=(0.55, 0.52, 0.22, 1), Strength=N.m("MULTIPLY", soft_, 0.20)).outputs[0]).outputs[0])
for x_, y_, w_, tip in ((-5.2, 12.0, 1.3, 0.30), (-2.4, 14.5, 0.8, 0.27), (3.0, 11.0, 1.0, 0.30), (6.0, 14.0, 1.6, 0.26), (0.6, 20.0, 1.6, 0.28)): me = bpy.data.meshes.new("beam"); me.from_pydata([(-w_, 0, 0), (w_, 0, 0), (w_, 0, 14), (-w_, 0, 14)], [], [(0, 1, 2, 3)]); o = put("beam", me, beam, (x_, y_, -0.3), 0); o.rotation_euler = (0, -tip, 0); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
begin_ = 5.4 if view == "walk" else 0.0; eye = {"walk": ((1.0, -4.9, 1.05), (0.0, 0, 1.02), 50), "stand": ((-0.80, -2.75, 1.60), (0.0, 0, 1.52), 58)}[view]; camera(eye[0], eye[1], eye[2], 4.9 if view == "walk" else 2.7, 2.8); cam = bpy.context.scene.camera; hold = cam.location.copy(); lit = [(o, o.location.copy()) for o in keys if hasattr(o, "location")]
def act(t):
    p, at, face = f(t); y = begin_ + at[1]; b.put(p, (-middle, y), face); cam.location = hold + Vector((0, y * (0.96 if view == "walk" else 1), 0)) + (Vector((0.10 * t, 0.05 * t, 0)) if view == "stand" else Vector((0, 0, 0)))
    for o, l in lit: o.location = l + Vector((0, y, 0))
    for o, x, y_, z, a in bits: o.location = (x + 0.12 * math.sin(0.9 * t + a), y_ + 0.1 * math.cos(0.7 * t + 2 * a), z + 0.10 * math.sin(0.6 * t + 3 * a))
frames = [int(v) for v in sys.argv[7:]] or [k for k in range(round(long_ * 24)) if not os.path.exists(f"{out}/{view}-{k:04d}.jpg")]
for k in frames: act(k / 24); shoot(f"{out}/{view}-{k:04d}.jpg", 1.3, bloom=0.10, grade=((0.98, 1.0, 1.0), (1.02, 1.0, 0.96)), dark=0.45, crush=0.012)
