"""The lizard queen in her hall: worn bronze, lamplight, sand on the floor. python court-still.py <body.blend> <out.jpg> <whole|near> <w> <h> <samples>"""
import sys, os; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *
src, out, view, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); begin(w, h, much); S = bpy.context.scene; fog, how = (0.060, 0.034, 0.018), (4.0, 0.030); K = 2.15 / 1.9
with bpy.data.libraries.load(src) as (a, b): b.objects = list(a.objects)
root = bpy.data.objects.new("root", None); S.collection.objects.link(root)
for o in b.objects:
    if o and o.type == "MESH": S.collection.objects.link(o); o.rotation_mode = "XYZ"; o.parent = root
root.scale = (K,) * 3; root.location = (0, 0.15, 0.953 * K); root.rotation_euler = (0, 0, math.radians(-12)); rng = np.random.default_rng(8)
def stuff(name, a, b_, rough, metal, size, deep, dust=0.0):
    m = bpy.data.materials.new(name); N = Nodes(m); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; big, fine = N.noise(at, size, 6, 0.62), N.noise(at, size * 16, 6, 0.65); c = N.mix(N.soft(big, 0.36, 0.66), (*a, 1), (*b_, 1)); low = N.m("MULTIPLY", N.soft(N.add("ShaderNodeSeparateXYZ", Vector=at).outputs[2], 0.5, 0.0), dust); c = N.mix(low, c, (0.20, 0.125, 0.065, 1)); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Metallic=metal, Roughness=N.m("ADD", rough, N.m("MULTIPLY", fine, 0.35)), Normal=N.add("ShaderNodeBump", Strength=0.4, Distance=deep, Height=N.m("ADD", fine, big)).outputs[0]).outputs[0], fog, how); return m
wall, bronze, sand = stuff("wall", (0.060, 0.038, 0.024), (0.13, 0.085, 0.052), 0.55, 0.0, 1.2, 0.02, 0.6), stuff("bronze", (0.20, 0.115, 0.050), (0.055, 0.060, 0.045), 0.28, 0.9, 2.5, 0.004, 0.3), stuff("sand", (0.14, 0.085, 0.045), (0.075, 0.048, 0.028), 0.6, 0.0, 0.8, 0.03)
bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(sand)
def spun(rows, x, y, mat, n=96, ribs=0, deep=0.0):   # (a turned shape: rows of [how wide, how high])
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); v = []; [v.extend(zip(x + r * (1 + deep * np.abs(np.cos(ribs * th / 2))) * np.cos(th), y + r * (1 + deep * np.abs(np.cos(ribs * th / 2))) * np.sin(th), np.full(n, z))) for r, z in rows]; f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n)]; me = bpy.data.meshes.new("spun"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True] * len(f)); return put("spun", me, mat, (0, 0, 0), 0)
flame = plain("flame", (0, 0, 0), (0, 0, 0), (0, 0), 0.5, 0, (9.0, 3.9, 1.1))
for k in range(5):
    y = 2.2 + 2.7 * k
    for s in (-1, 1):
        x = s * 1.75; spun([(0.46, 0), (0.46, 0.12), (0.38, 0.20), (0.40, 0.28), (0.30, 0.36)], x, y, bronze); spun([(0.27, 0.36)] + [(0.27 - 0.03 * q / 20, 0.36 + 4.2 * q / 20) for q in range(21)], x, y, wall, 220, 18, 0.05); [spun([(0.275, z), (0.315, z + 0.02), (0.315, z + 0.09), (0.275, z + 0.11)], x, y, bronze) for z in (1.3, 2.9)]
        lx, ly = s * 1.32, y - 0.6; spun([(0.13, 0), (0.12, 0.03), (0.022, 0.07), (0.018, 1.25), (0.05, 1.30), (0.15, 1.38), (0.17, 1.44), (0.15, 1.44), (0.04, 1.36)], lx, ly, bronze, 48)
        for q in range(5): a = q * 1.26; bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=10, radius=1, location=(lx + 0.06 * math.cos(a), ly + 0.06 * math.sin(a), 1.49)); bpy.context.object.scale = (0.022, 0.022, rng.uniform(0.06, 0.11)); bpy.context.object.data.materials.append(flame)
        l = lamp("POINT", (lx, ly, 1.62), (0, 0, 0), 34, (1.0, 0.62, 0.32)); l.data.shadow_soft_size = 0.10
for s in (-1, 1): bpy.ops.mesh.primitive_cube_add(size=1, location=(s * 3.0, 8, 3)); bpy.context.object.scale = (0.4, 30, 8); bpy.context.object.data.materials.append(wall)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 17, 4)); bpy.context.object.scale = (12, 0.4, 9); bpy.context.object.data.materials.append(wall)
lamp("AREA", (-2.0, -2.8, 2.9), (0, 0, 1.6), 150, (1.0, 0.92, 0.82), 1.0); lamp("AREA", (2.2, -1.6, 1.6), (0, 0, 1.3), 24, (0.75, 0.80, 1.0), 1.6); lamp("AREA", (1.2, 2.0, 3.2), (0, 0, 1.7), 120, (1.0, 0.78, 0.54), 0.7); lamp("AREA", (-1.4, 1.9, 2.6), (0, 0, 1.5), 60, (1.0, 0.72, 0.42), 0.7)
sky([(-1, (0.01, 0.006, 0.004)), (0, (0.05, 0.03, 0.018)), (1, (0.02, 0.012, 0.008))])
at, to, lens, far = {"whole": ((0.45, -6.4, 1.25), (0.0, 0, 1.13), 82, 6.4), "neck": ((-0.75, -1.45, 1.93), (0.02, 0, 1.80), 95, 1.6), "side": ((-1.75, -0.75, 1.86), (0.0, 0.1, 1.80), 90, 1.85), "near": ((-0.55, -2.5, 1.98), (0.0, 0, 1.84), 90, 2.5)}[view]; camera(at, to, lens, far, 2.8); shoot(out, 1.25, bloom=0.05, grade=((1.0, 1.0, 1.0), (1.0, 1.0, 0.99)), dark=0.4, crush=0.008); os.path.exists(out[:-3] + "exr") and os.remove(out[:-3] + "exr")
