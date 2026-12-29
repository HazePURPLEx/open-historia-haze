"""Any body with bones shown walking: one round of its walk from the front and one from the side, which repeat without a jump, and its face close by. python parade.py <folder of boned bodies> <out folder> <who> <front|side|face> <w> <h> <samples> [frames a:b:step]"""
import sys, os; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *
bodies, out, who, shot, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], *map(int, sys.argv[5:8]); begin(w, h, much); from walks import *
MOODS = {"warm": ((0.050, 0.036, 0.026), (1.0, 0.86, 0.70), (0.80, 0.86, 1.0), (0.085, 0.062, 0.045)), "cold": ((0.022, 0.030, 0.042), (0.92, 0.95, 1.0), (0.62, 0.78, 1.0), (0.050, 0.058, 0.070)), "red": ((0.030, 0.016, 0.014), (1.0, 0.84, 0.74), (1.0, 0.42, 0.28), (0.055, 0.042, 0.038))}
MOOD = {"trader": "warm", "lizard-queen": "warm", "pirate": "warm", "hunter": "red"}
S = bpy.context.scene; haze, one, two, stone_ = MOODS[MOOD.get(who, "cold")]; fog, how = haze, (5.0, 0.045); TALL = TALLS[who]; b = Body(f"{bodies}/{who}-b.blend", who, TALL); go = WALKS[who](b); beat = go.beat; step = abs(go(beat * 2)[1][1] - go(beat)[1][1]); n = round(beat * 24); K = TALL / 1.9
def stone(name, a, rough, wet=0.0):
    m = bpy.data.materials.new(name); N = Nodes(m); g = N.add("ShaderNodeSeparateXYZ", Vector=N.add("ShaderNodeNewGeometry").outputs["Position"]); r = step / (2 * math.pi); u = N.m("MULTIPLY", g.outputs[1], 1 / r); at = N.add("ShaderNodeCombineXYZ", X=N.m("ADD", N.m("MULTIPLY", N.m("SINE", u), r), N.m("MULTIPLY", g.outputs[0], 1.0)), Y=N.m("MULTIPLY", N.m("COSINE", u), r), Z=N.m("ADD", g.outputs[2], N.m("MULTIPLY", g.outputs[0], 0.7))).outputs[0]   # (a grain that comes back after each round of the walk)
    big, fine = N.noise(at, 1.6, 6, 0.6), N.noise(at, 26, 6, 0.65); c = N.mix(N.soft(big, 0.34, 0.66), (*a, 1), (*[q * 0.5 for q in a], 1)); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=N.m("ADD", rough - wet * 0.5, N.m("MULTIPLY", N.m("ADD", big, fine), 0.22)), Normal=N.add("ShaderNodeBump", Strength=0.35, Distance=0.006, Height=N.m("ADD", fine, big)).outputs[0]).outputs[0], fog, how); return m
def box(a, c, mat, soft_=0.02): bpy.ops.mesh.primitive_cube_add(size=1, location=[(p + q) / 2 for p, q in zip(a, c)]); o = bpy.context.object; o.scale = [q - p for p, q in zip(a, c)]; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); m = o.modifiers.new("b", "BEVEL"); m.width = soft_; m.segments = 2; o.data.materials.append(mat)
floor, wall, metal, light = stone("floor", stone_, 0.42, 0.25), stone("wall", stone_, 0.6), plain("metal", [q * 0.8 for q in stone_], fog, how, 0.35, 0.9), plain("light", (0, 0, 0), (0, 0, 0), (0, 0), 0.5, 0, tuple(5 * q for q in one)); side = 1.9 * K; a0, a1 = -9, 15
for k in range(a0, a1):
    y = k * step - 4 * step
    [box((x * side / 3 + 0.004, y + 0.004, -0.2), ((x + 1) * side / 3 - 0.004, y + step - 0.004, 0), floor, 0.006) for x in range(-3, 3)]
    for s in (-1, 1): x = s * side; box((min(x, x + s * 0.4), y, 0), (max(x, x + s * 0.4), y + step * 0.42, 4.2 * K), wall); box((min(x + s * 0.3, x + s * 0.6), y + step * 0.42, 0), (max(x + s * 0.3, x + s * 0.6), y + step, 4.2 * K), wall); box((min(x - s * 0.02, x + s * 0.02), y + step * 0.19, 1.0 * K), (max(x - s * 0.02, x + s * 0.02), y + step * 0.23, 2.3 * K), light, 0.004); box((min(x - s * 0.05, x + s * 0.1), y - 0.01, 0), (max(x - s * 0.05, x + s * 0.1), y + step * 0.43, 0.22 * K), metal)
    box((-side - 0.4, y, 4.1 * K), (side + 0.4, y + step * 0.42, 4.4 * K), wall)
sky([(-1, tuple(q * 0.4 for q in haze)), (0, haze), (1, tuple(q * 0.5 for q in haze))]); held = {o.name for o in S.objects}; frames = range(n)
if len(sys.argv) > 8: frames = list(range(n))[slice(*[int(v) if v else None for v in sys.argv[8].split(":")])]
os.makedirs(out, exist_ok=True); print("one round", n, "frames", flush=True)
for f in frames:
    path = f"{out}/{who}-{shot}-{f:03d}.jpg"
    if os.path.exists(path): continue
    p, at, face = go((1 + f / n) * beat); b.put(p, at, face); bpy.context.view_layer.update(); y = -(1 + f / n) * step
    for o in [o for o in S.objects if o.type in ("CAMERA", "LIGHT") and o.name not in held]: bpy.data.objects.remove(o)
    q = lambda x, dy, z: (x * K, y + dy * K, z * K)
    lamp("AREA", q(-1.5, -2.6, 2.8), q(0, 0, 1.25), 112 * K * K, one, 1.0 * K); lamp("AREA", q(1.6, -1.8, 1.5), q(0, 0, 1.1), 40 * K * K, two, 1.4 * K); lamp("AREA", q(1.3, 1.9, 3.0), q(0, 0, 1.4), 130 * K * K, two, 0.8 * K); lamp("AREA", q(-1.4, 1.7, 2.6), q(0, 0, 1.4), 80 * K * K, one, 0.8 * K)
    if shot == "front": camera(q(0.95, -5.0, 1.25), q(0, 0, 0.99), 78, 5.1 * K, 3.5)
    elif shot == "side": camera(q(1.72, -0.15, 1.05), q(0, -0.02, 0.98), 25, 1.75 * K, 5.0)
    else: H = b.arm.matrix_world @ b.arm.pose.bones["head"].matrix.to_translation(); u = 0.90 * TALL; camera((0.42 * K, y - 1.75 * K, u + 0.03 * K), (0.0, y, u), 95, 1.72 * K, 3.2)
    shoot(path, 1.15, bloom=0.05, grade=((1.0, 1.0, 1.0), (1.02, 1.0, 0.97)), dark=0.3, crush=0.004); os.path.exists(path[:-3] + "exr") and os.remove(path[:-3] + "exr")
print("done", flush=True)
