"""The serpent in the suit in a dark hall after rain. python serpent-film.py <folder with suit-b.blend> <out folder> <stroll|wait> <w> <h> <samples> [frames: 0,10,20 or a:b]"""
import sys, os, random; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from serpent_moves import *
bodies, out, shot, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); LONG = {"stroll": 72, "wait": 78}[shot]; which = sys.argv[7] if len(sys.argv) > 7 else f"0:{LONG}"; frames = list(range(*map(int, which.split(":")))) if ":" in which else [int(q) for q in which.split(",")]
begin(w, h, much); S = bpy.context.scene; fog, how = (0.020, 0.024, 0.030), (5.0, 0.030); random.seed(3); os.makedirs(out, exist_ok=True)
def box(a, b, mat, soft=0.015):
    bpy.ops.mesh.primitive_cube_add(size=1, location=[(p + q) / 2 for p, q in zip(a, b)]); o = bpy.context.object; o.scale = [q - p for p, q in zip(a, b)]; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); m = o.modifiers.new("b", "BEVEL"); m.width = soft; m.segments = 2; o.data.materials.append(mat); return o
def stone(name, dark, wet):
    mat = bpy.data.materials.new(name); N = Nodes(mat); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; big, fine = N.noise(at, 0.9, 6, 0.6), N.noise(at, 30, 5, 0.6); c = N.mix(N.soft(big, 0.35, 0.7), (dark, dark, dark * 1.08, 1), (dark * 0.5, dark * 0.5, dark * 0.56, 1)); r = N.m("ADD", 0.06, N.m("MULTIPLY", N.soft(big, 0.42, 0.60), 0.35)) if wet else 0.6; fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=r, Normal=N.add("ShaderNodeBump", Strength=0.12, Distance=0.004, Height=fine).outputs[0]).outputs[0], fog, how); return mat
floor, wall, frame, warm = stone("floor", 0.035, True), stone("wall", 0.06, False), plain("frame", (0.05, 0.04, 0.032), fog, how, 0.35, 0.9), plain("warm", (0, 0, 0), (0, 0, 0), (0, 0), 0.5, 0, (9.0, 5.0, 2.1))
box((-9, -14, -0.2), (9, 34, 0), floor, 0.001)
for k in range(-3, 9):   # (pillars with a lamp in each)
    y = k * 3.2
    for s in (-1, 1): x = s * 2.75; box((x - 0.35, y - 0.35, 0), (x + 0.35, y + 0.35, 5.2), wall); box((x - 0.42, y - 0.42, 0), (x + 0.42, y + 0.42, 0.28), frame); i = x - s * 0.40; box((min(i, i + s * 0.06), y - 0.045, 1.55), (max(i, i + s * 0.06), y + 0.045, 2.75), warm, 0.004); box((min(i + s * 0.01, i + s * 0.07), y - 0.10, 1.45), (max(i + s * 0.01, i + s * 0.07), y + 0.10, 2.85), frame, 0.01)
    box((-3.2, y - 0.22, 4.9), (3.2, y + 0.22, 5.3), wall)
for s in (-1, 1): box((min(s * 4.6, s * 4.9), -14, 0), (max(s * 4.6, s * 4.9), 34, 6), wall)
b = Body(f"{bodies}/suit-b.blend", "suit", TALL)
for m in b.skin.data.materials:   # (cloth, not leather: the black of the suit shines less; scales, steel and gold as they are)
    if m.name.startswith("suit"):
        T = m.node_tree; p = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; col = p.inputs["Base Color"].links[0].from_socket; was = p.inputs["Roughness"].links[0].from_socket; N = Nodes.__new__(Nodes); N.t = T; v = N.add("ShaderNodeSeparateColor", Color=col).outputs[1]; p.inputs["Roughness"].default_value = 0.5; T.links.new(N.m("MAXIMUM", was, N.m("MULTIPLY", N.soft(v, 0.05, 0.02), 0.72)), p.inputs["Roughness"])
sky([(-1, (0.01, 0.012, 0.016)), (0, (0.03, 0.036, 0.046)), (1, (0.012, 0.015, 0.02))])
key = lamp("AREA", (-2.0, -5.0, 3.6), (0, -1, 1.3), 210, (1.0, 0.86, 0.70), 1.4); lamp("AREA", (2.4, 5.0, 3.8), (0, -0.5, 1.4), 420, (0.55, 0.75, 1.0), 1.2); lamp("AREA", (0, 20, 3.5), (0, 0, 1.0), 900, (0.6, 0.78, 1.0), 3.5)
for f in frames:
    path = f"{out}/{shot}-{f:04d}.jpg"
    if os.path.exists(path): continue
    t = f / 24
    if shot == "stroll": p, at, face = stroll(b, t); at = (at[0], at[1] + 1.6); p_ = ((-0.55, -5.4, 1.0), (0.05, at[1], 1.02), 38, 4.6 + at[1])
    else: p, at, face = wait(b, t); p_ = ((-0.55 + 0.03 * t, -2.35 + 0.05 * t, 1.55), (0.05, 0, 1.56), 48, 2.2)
    b.put(p, at, face); bpy.context.view_layer.update()
    for c in [c for c in S.objects if c.type == "CAMERA"]: bpy.data.objects.remove(c)
    a, to, lens, far = p_; camera(a, to, lens, far, 2.4); shoot(path, 1.0, bloom=0.09, grade=((0.95, 1.0, 1.06), (1.04, 1.0, 0.95)), dark=0.35, crush=0.006); os.path.exists(path[:-3] + "exr") and os.remove(path[:-3] + "exr"); print("done", f, flush=True)
