"""The stalker in a dark passage of a wreck. python stalker-film.py <folder with stalker-b.blend> <out folder> <stalk|rush> <w> <h> <samples> [frames: 0,10,20 or a:b]"""
import sys, os, random; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from stalker_moves import *
bodies, out, shot, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); LONG = {"stalk": 84, "rush": 56}[shot]; which = sys.argv[7] if len(sys.argv) > 7 else f"0:{LONG}"; frames = list(range(*map(int, which.split(":")))) if ":" in which else [int(q) for q in which.split(",")]
begin(w, h, much); S = bpy.context.scene; fog, how = (0.010, 0.017, 0.022), (3.0, 0.055); random.seed(7); os.makedirs(out, exist_ok=True)
def metal(name, dark, wet):
    """Old ship's metal: stains, rust in the corners, and water on it where `wet`."""
    mat = bpy.data.materials.new(name); N = Nodes(mat); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; big, fine = N.noise(at, 1.3, 6, 0.62), N.noise(at, 22, 5, 0.65); c = N.mix(N.soft(big, 0.42, 0.66), (dark * 0.75, dark * 0.86, dark * 0.95, 1), (dark * 0.9, dark * 0.42, dark * 0.25, 1)); c = N.mix(N.soft(fine, 0.5, 0.75), c, (dark * 0.2, dark * 0.2, dark * 0.2, 1)); pool = N.soft(big, 0.55, 0.45) if wet else 0.0
    r = N.m("SUBTRACT", N.m("ADD", 0.5, N.m("MULTIPLY", fine, 0.3)), N.m("MULTIPLY", pool, 0.55)); b = N.add("ShaderNodeBump", Strength=0.35, Distance=0.02, Height=N.m("MULTIPLY", fine, N.m("SUBTRACT", 1.0, pool))).outputs[0]; fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=r, Metallic=0.35, Normal=b).outputs[0], fog, how); return mat
wall, floor, black = metal("wall", 0.09, False), metal("floor", 0.05, True), plain("black", (0.008, 0.008, 0.009), fog, how, 0.75)
def box(a, b, mat, soft=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=[(p + q) / 2 for p, q in zip(a, b)]); o = bpy.context.object; o.scale = [q - p for p, q in zip(a, b)]; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); m = o.modifiers.new("b", "BEVEL"); m.width = soft; m.segments = 2; o.data.materials.append(mat); return o
W, HIGH = 1.75, 3.15   # (the passage runs along y; it comes towards -y)
box((-W - 0.3, -9, -0.2), (W + 0.3, 16, 0), floor)
for s in (-1, 1): box((min(s * W, s * (W + 0.2)), -9, 0), (max(s * W, s * (W + 0.2)), 16, HIGH), wall)
box((-W, -9, HIGH), (W, 16, HIGH + 0.2), wall)
for k in range(-4, 9):
    y = k * 1.9
    for s in (-1, 1): box((min(s * W, s * (W - 0.24)), y - 0.11, 0), (max(s * W, s * (W - 0.24)), y + 0.11, HIGH), wall); [box((min(s * (W - 0.03), s * (W + 0.05)), y + 0.28, z), (max(s * (W - 0.03), s * (W + 0.05)), y + 1.62, z + t), wall) for z, t in ((0.35, 0.85), (1.32, 1.1))]
    box((-W, y - 0.11, HIGH - 0.26), (W, y + 0.11, HIGH), wall)
def cable(points, thick, mat):
    c = bpy.data.curves.new("cable", "CURVE"); c.dimensions = "3D"; c.bevel_depth = thick; c.bevel_resolution = 3; s = c.splines.new("NURBS"); s.points.add(len(points) - 1); s.use_endpoint_u = True; s.order_u = 4
    for p, q in zip(s.points, points): p.co = (*q, 1)
    o = bpy.data.objects.new("cable", c); bpy.context.collection.objects.link(o); c.materials.append(mat); return o
for x in (-1.2, -0.95, 1.05): cable([(x, -9, HIGH - 0.33), (x + 0.05, 0, HIGH - 0.36), (x, 16, HIGH - 0.33)], random.uniform(0.04, 0.075), black)
# What grows out of the wreck: the same red flesh and bone as the stalker's, creeping over the metal.
mat = bpy.data.materials.new("grown"); N = Nodes(mat); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; a_, b_ = N.noise(at, 9, 5), N.noise(at, 60, 4); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(N.soft(a_, 0.4, 0.62), (0.10, 0.010, 0.008, 1), (0.05, 0.042, 0.036, 1)), Roughness=0.28, Normal=N.add("ShaderNodeBump", Strength=0.6, Distance=0.01, Height=b_).outputs[0]).outputs[0], fog, how)
for k in range(64):
    s = random.choice((-1, 1)); y = random.uniform(-3, 11); q = [(s * (W - 0.05), y, 0.0)]; z = 0.02
    for i in range(7): z += random.uniform(0.2, 0.6); y += random.uniform(-0.35, 0.35); q.append((s * (W - random.uniform(0.02, 0.22)) if z < HIGH - 0.1 else s * (W - (z - HIGH) * 1.2 - 0.2), y, min(z, HIGH - 0.06)))
    cable(q, random.uniform(0.012, 0.045), mat)
for k in range(16): x, y = random.uniform(-1.4, 1.4), random.uniform(0.5, 12); l = random.uniform(0.3, 1.0); cable([(x, y, HIGH), (x + 0.03, y, HIGH - l * 0.5), (x + random.uniform(-0.1, 0.1), y + 0.05, HIGH - l)], random.uniform(0.006, 0.018), random.choice((mat, black)))
b = Body(f"{bodies}/stalker-b.blend", "stalker", TALL)
for m in {m for o in b.all if o.type == "MESH" for m in o.data.materials}:   # (wet, and its eyes burn)
    p = [q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0]; p.inputs["Coat Weight"].default_value = 0.35; p.inputs["Coat Roughness"].default_value = 0.15
    t = m.node_tree; e = t.nodes.new("ShaderNodeAttribute"); e.attribute_name = "eyes"; g = t.nodes.new("ShaderNodeMath"); g.operation = "MULTIPLY"; g.inputs[1].default_value = 6; t.links.new(e.outputs["Fac"], g.inputs[0]); t.links.new(g.outputs[0], p.inputs["Emission Strength"]); p.inputs["Emission Color"].default_value = (1.0, 0.035, 0.015, 1)
P = np.empty(len(b.skin.data.vertices) * 3, np.float32); b.skin.data.vertices.foreach_get("co", P); P = P.reshape(-1, 3); near = np.min([np.linalg.norm((P - c) * (0.6, 1, 1), axis=1) / r for c, r in (((-0.04, -0.39, 0.57), 0.024), ((0.14, -0.39, 0.57), 0.024), ((-0.03, -0.436, 0.52), 0.022), ((0.13, -0.436, 0.52), 0.022), ((0.036, -0.47, 0.43), 0.014), ((0.07, -0.47, 0.43), 0.014))], 0); print("eyes", int((near < 1).sum())); b.skin.data.attributes.new("eyes", "FLOAT", "POINT").data.foreach_set("value", np.clip((1 - near) * 2.5, 0, 1).astype(np.float32))
S.world.node_tree.nodes.clear(); N = Nodes(S.world); N.add("ShaderNodeOutputWorld", Surface=N.add("ShaderNodeBackground", Color=(0.004, 0.006, 0.008, 1), Strength=1.0).outputs[0])
back = lamp("AREA", (0.3, 13.5, 2.5), (0, 4, 0.6), 300, (0.55, 0.80, 1.0), 1.6); side = lamp("AREA", (-1.45, 2.6, 2.75), (0.2, 1.6, 0.6), 60, (1.0, 0.50, 0.24), 0.35); torch = lamp("SPOT", (0.35, -5.6, 1.5), (0, 3, 1.1), 260, (1.0, 0.95, 0.86), 0.1); torch.data.spot_size = math.radians(38); torch.data.spot_blend = 0.7; torch.data.shadow_soft_size = 0.03
flick = lambda f: 1.0 if (f * 7919) % 23 > 3 else 0.25
for f in frames:
    path = f"{out}/{shot}-{f:04d}.jpg"
    if os.path.exists(path): continue
    t = f / 24
    if shot == "stalk": p, at, face = stalk(b, t + 0.3); b.put(p, (0.1, 5.2 + at[1])); eye, to, lens = (0.85, 0.35 - 0.05 * t, 0.62), (0.05, 5.0 + at[1], 1.12), 32; torch.data.energy = 300
    else:
        stop = 1.0
        if t < stop: p, at, face = listen(b, t); y = 6.2
        else: u = t - stop; k = min(1, u / 0.18); a, at, _ = rush(b, u); c, _, _ = listen(b, stop); p = {n: a[n] if n not in c or isinstance(a[n], float) and False else tuple(np.array(a[n]) * k + np.array(c[n]) * (1 - k)) if np.shape(a[n]) else a[n] * k + c[n] * (1 - k) for n in a}; y = 6.2 + at[1]
        b.put(p, (0.0, y)); shake = 0.02 * max(0, t - stop); eye, to, lens = (0.12 + shake * math.sin(f * 2.1), -3.6, 1.35 + shake * math.cos(f * 2.7)), (0.02, 4, 1.2), 28; torch.data.energy = 620
    side.data.energy = 60 * flick(f)
    for o in [o for o in S.objects if o.type == "CAMERA"]: bpy.data.objects.remove(o)
    camera(eye, to, lens); shoot(path, 1.25, bloom=0.10, grade=((0.95, 1.0, 1.05), (1.03, 1.0, 0.95)), dark=0.5, crush=0.004)
    os.path.exists(path[:-3] + "exr") and os.remove(path[:-3] + "exr"); print("done", f, flush=True)
