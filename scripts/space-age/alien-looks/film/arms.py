"""The Keepers in their court and the Hosts meeting people. python arms.py <out.jpg> <court|court-low|meet|meet-near|suit> <w> <h> <samples>"""
import sys, numpy as np; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from film import *; from ordin import METAL, android, suits
out, view, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); begin(w, h, much); ONES = {}
def stand(key, x, y, turn, size, fog, how, wide=1.0, lamps=(2.2, 1.5, 0.8)):
    if key not in ONES: ONES[key] = (android(key), armour(key, fog, how, wide, grain=METAL[key][2], lamps=lamps, coat=0.2 if key.startswith("three") else 0.0))
    put(key, *ONES[key], (x, y, 0), turn, size)
def tube(points, r, mat, name="rib"):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new("POLY"); s.points.add(len(points) - 1); [setattr(p, "co", (*q, 1)) for p, q in zip(s.points, points)]; o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); c.materials.append(mat); return o
def slab(size, at, turn, mat): bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=(0, 0, turn)); o = bpy.context.object; o.scale = size; b = o.modifiers.new("b", "BEVEL"); b.width = 0.12; b.segments = 2; o.data.materials.append(mat); return o
if view.startswith("court"):
    # A round hall without a ceiling in sight. Seven Keepers stand round the edge and look down at three people on the sign of their kind.
    fog, how = (0.050, 0.058, 0.066), (20, 0.010); S = 11.4; R = 24; keys = ["one", "one1", "one2"]
    for i, a in enumerate((0, 0.62, -0.62, 1.24, -1.24, 1.9, -1.9)): stand(keys[(0, 1, 2, 0, 1, 2, 0)[i]], math.sin(a) * R, math.cos(a) * R, -a, S * (1, 0.97, 1.02, 1.03, 0.98, 1, 1)[i], fog, how, 1.0)
    dark = plain("wall", (0.055, 0.057, 0.06), fog, how, 0.42, 0.6); gold = plain("inlay", (0.36, 0.24, 0.12), fog, how, 0.28, 1.0); glow = plain("line", (0, 0, 0), fog, how, glow=(5.0, 3.3, 1.8))
    for i in range(36):
        a = (i + 0.5) / 36 * 2 * math.pi
        if math.cos(a) < -0.75: continue
        x, y = math.sin(a), math.cos(a); slab((2.4, 5.0, 90), (x * 41, y * 41, 45), -a, dark); slab((0.10, 0.12, 64), (x * 38.45, y * 38.45, 34), -a, glow if i % 3 == 1 else gold)
    floor = bpy.data.materials.new("floor"); N = Nodes(floor); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; n = N.noise(at, 0.35, 6, 0.62); f2 = N.noise(at, 6, 5, 0.7); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(n, (0.016, 0.017, 0.019, 1), (0.042, 0.043, 0.046, 1)), Roughness=N.m("ADD", 0.06, N.m("MULTIPLY", N.soft(N.m("ADD", n, N.m("MULTIPLY", f2, 0.25)), 0.5, 0.8), 0.28)), Metallic=0.2).outputs[0], fog, how); bpy.ops.mesh.primitive_plane_add(size=300); bpy.context.object.data.materials.append(floor)
    for r, wide in ((11, 0.5), (12.2, 0.12), (17, 0.12)): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=wide, major_segments=160, minor_segments=8, location=(0, 0, 0)); o = bpy.context.object; o.scale = (1, 1, 0.03 / wide); o.data.materials.append(gold)
    for x, long in ((0, 15), (2.6, 9.5), (-2.6, 9.5)): slab((0.75, long, 0.05), (x, 0, 0.0), 0, gold)
    who, suit = mesh("person", ["walker-near"], suits), armour("suit", fog, how, 1.0, grain=0.0)
    for x, y, turn in ((-0.75, -6.2, 3.0), (0.5, -6.6, 3.25), (1.75, -5.9, 3.4)): put("person", who, suit, (x, y, 0), turn, 0.9)
    sky([(-1, (0.01, 0.011, 0.012)), (0.4, (0.03, 0.035, 0.04)), (0.8, (0.10, 0.115, 0.13)), (1, (0.5, 0.55, 0.6))])
    lamp("AREA", (0, 4, 78), (0, 2, 0), 150000, (0.86, 0.93, 1.0), 20); lamp("AREA", (-26, -30, 30), (0, 14, 14), 24000, (1.0, 0.84, 0.66), 14); lamp("AREA", (30, -20, 22), (0, 16, 14), 9000, (0.72, 0.86, 1.0), 12); lamp("AREA", (0, -6, 26), (0, -6, 0), 2600, (1, 0.95, 0.9), 4)
    camera((2.6, -31, 1.4), (0.3, 6, 14.6), 25 if h > w else 24) if view == "court" else camera((6, -20, 9), (0, 20, 17.5), 38)
    shoot(out, 1.0, bloom=0.10, grade=((0.92, 1.0, 1.07), (1.03, 1.0, 0.95)), dark=0.5, crush=0.012)
else:
    # Morning on the same plain. Three Hosts come to meet two people; far behind them the giants keep watch.
    fog, how = (0.40, 0.385, 0.36), (14, 0.0085); S = 1.24
    if view != "suit":
        stand("three", 0.35, 0, 0.12, S, fog, how, 1.0, (0, 0, 0)); stand("three1", 3.75, 3.0, -0.3, S * 0.97, fog, how, 1.0, (0, 0, 0)); stand("three2", -2.95, 2.6, 0.34, S * 1.03, fog, how, 1.0, (0, 0, 0))
        for key, x, y, t in (("two", -25, 88, 0.25), ("two", 22, 118, -0.2), ("two", 56, 150, -0.3)): stand(key, x, y, t, 11.4, fog, how, 1.0)
    who, suit = mesh("person", ["walker-near"], suits), armour("suit", fog, how, 1.0, grain=0.0)
    put("person", who, suit, (-0.62, -2.5, 0), 2.9, 0.9); put("person", who, suit, (1.62, -2.3, 0), 3.45, 0.87)
    sky([(-1, (0.10, 0.095, 0.09)), (-0.02, (0.40, 0.38, 0.35)), (0.05, (0.66, 0.60, 0.52)), (0.25, (0.38, 0.42, 0.46)), (0.6, (0.17, 0.225, 0.29)), (1, (0.09, 0.13, 0.19))], clouds=0.8, sun=((-0.75, 1, 0.33), (2.2, 1.7, 1.15), 26))
    lamp("SUN", (-30, 34, 17), (0, 0, 0), 5.5, (1, 0.86, 0.68), 0.02); lamp("AREA", (4, -9, 6), (0, 0, 1.6), 520, (0.95, 0.97, 1.0), 6)
    ground = bpy.data.materials.new("wet"); N = Nodes(ground); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; big, fine, grit = N.noise(at, 0.22, 6, 0.6), N.noise(at, 2.2, 8, 0.65), N.noise(at, 26, 6, 0.7); pool = N.soft(N.m("ADD", big, N.m("MULTIPLY", N.m("SUBTRACT", fine, 0.5), 0.35)), 0.53, 0.46); high = N.m("MULTIPLY", N.m("ADD", fine, N.m("MULTIPLY", grit, 0.25)), N.m("SUBTRACT", 1.0, pool)); bump = N.add("ShaderNodeBump", Strength=0.8, Distance=0.07, Height=high).outputs[0]
    fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(pool, N.mix(fine, (0.035, 0.032, 0.029, 1), (0.10, 0.092, 0.082, 1)), (0.012, 0.012, 0.012, 1)), Roughness=N.m("ADD", 0.04, N.m("MULTIPLY", N.m("SUBTRACT", 1.0, pool), N.m("ADD", 0.45, N.m("MULTIPLY", fine, 0.4)))), Normal=bump).outputs[0], fog, how); bpy.ops.mesh.primitive_plane_add(size=1600); bpy.context.object.data.materials.append(ground)
    {"meet": lambda: camera((0.5, -9.4, 1.35), (0.42, 0, 1.95), 41, 9.4, 3.2), "meet-near": lambda: camera((0.7, -4.6, 1.95), (0.32, 0, 2.2), 58, 4.7, 2.8), "suit": lambda: camera((-2.2, -7.5, 1.5), (-0.95, -2.7, 0.95), 70)}[view]()
    shoot(out, 1.0, bloom=0.08, grade=((0.95, 1.0, 1.06), (1.03, 1.0, 0.95)), dark=0.35, crush=0.012)
