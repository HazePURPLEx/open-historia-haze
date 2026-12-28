"""Two warlords of the Hurn before their people. python warband.py <out.jpg> <wide|near> <w> <h> <samples>"""
import sys; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from hurn import HOUSE, hurn; from ordin import suits
out, view, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); begin(w, h, much); fog, how = (0.30, 0.185, 0.115), (9, 0.018); from mathutils import Matrix
kin = {}
def stand(key, x, y, turn, size=1.0):
    if key not in kin: kin[key] = [o for o in (lambda one: [one, *one.children])(hurn(key, fog, how, **HOUSE.get(key, {}))[0])]; new = kin[key]
    else:
        new = [o.copy() for o in kin[key]]; [bpy.context.collection.objects.link(o) for o in new]
        for o in new[1:]: o.parent = new[0]
    new[0].location = (x, y, 0); new[0].rotation_euler = (0, 0, turn); s = (1.13, 1.08, 1.0) if key == "hurn3" else (1.03, 0.99, 0.95); new[0].scale = tuple(v * size for v in s)
stand("hurn3", -0.55, 0, 0.22); stand("hurnw", 0.75, 0.55, -0.3); rng = np.random.default_rng(3)
for row in range(7):
    for n in range(-9 - row, 10 + row):
        x = n * 1.5 + rng.uniform(-0.2, 0.2) + 0.75 * (row % 2); y = 6.5 + row * 2.6 + rng.uniform(-0.25, 0.25)
        if abs(x - 0.2) < 0.8 and row < 3: continue
        stand("hurn3" if x < 0 else "hurnw", x, y, rng.uniform(-0.12, 0.12) - 0.02 * x, rng.uniform(0.95, 1.04))
# Standards of the two houses: long cloths on tall masts, each with the mark of its house.
def standard(x, y, high, key, turn):
    c = HOUSE.get(key, dict(lac={2: ((0.062, 0.0075, 0.006), 0, 0)}))["lac"][2][0]; dye = tuple(min(1, 1.9 * v) for v in c); n, m = 150, 540; W, H = high * 0.17, high * 0.62; me = bpy.data.meshes.new("cloth"); v = [((i / n - 0.5) * W, 0.10 * math.sin(3.2 * j / m * 2 + 5 * i / n + x) * (0.25 + j / m) * high * 0.13, high * 0.93 - H * j / m - (0.05 * high * abs(i / n - 0.5) if j == m else 0)) for j in range(m + 1) for i in range(n + 1)]; f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]; me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    pale = plain("mark", (0.34, 0.24, 0.13), fog, how, 0.8); me.materials.append(plain("dye", dye, fog, how, 0.92)); me.materials.append(pale); mark = []
    for j in range(m):
        for i in range(n):
            a, b = ((i + 0.5) / n - 0.5) * W, (0.3 - (j + 0.5) / m) * H; r = math.hypot(a, b) / W; fan = math.atan2(b + 0.22 * W, a); s = math.hypot(a, b + 0.22 * W) / W; on = (0.16 < s < 0.40 and 0.35 < fan < 2.8 and (fan * 2.55 + 0.2) % 1 > 0.28) or s < 0.09 if key == "hurn3" else (0.27 < r < 0.33) or (abs(a) / W < 0.03 + 0.12 * (b / W) ** 2 * 4 and abs(b) / W < 0.23); mark.append(1 if on else 0)
    me.polygons.foreach_set("material_index", np.array(mark, np.int32)); put("standard", me, None, (x, y, 0), turn); wood = plain("mast", (0.05, 0.04, 0.033), fog, how, 0.5)
    for a, b, r in (((x, y + 0.055 * high, 0), (x, y + 0.055 * high, high), 0.045), ((x - W * 0.56, y + 0.02, high * 0.935), (x + W * 0.56, y + 0.02, high * 0.935), 0.03), ((x, y + 0.02, high * 0.935), (x, y + 0.055 * high, high * 0.935), 0.03)):
        q = bpy.data.curves.new("mast", "CURVE"); q.dimensions = "3D"; q.bevel_depth = r; s = q.splines.new("POLY"); s.points.add(1); s.points[0].co = (*a, 1); s.points[1].co = (*b, 1); o = bpy.data.objects.new("mast", q); bpy.context.collection.objects.link(o); q.materials.append(wood)
for x, y, high, key in ((-3.4, 5.4, 6.6, "hurn3"), (3.7, 5.8, 6.4, "hurnw"), (-8.5, 12, 7.5, "hurn3"), (8.8, 13, 7.2, "hurnw"), (-4.6, 19, 8, "hurn3"), (5.2, 20, 8, "hurnw")): standard(x, y, high, key, rng.uniform(-0.2, 0.2))
who, suit = mesh("person", ["walker-near"], suits), armour("suit", fog, how, 1.0, grain=0.0)
if view == "wide": put("person", who, suit, (2.05, -0.15, 0), 4.05, 0.9)
sky([(-1, (0.08, 0.05, 0.035)), (-0.02, (0.30, 0.185, 0.115)), (0.06, (0.52, 0.30, 0.17)), (0.25, (0.20, 0.135, 0.11)), (0.6, (0.07, 0.06, 0.065)), (1, (0.035, 0.035, 0.045))], clouds=1.0, sun=((0.75, 1, 0.2), (2.4, 1.25, 0.6), 22))
lamp("SUN", (26, 34, 11), (0, 0, 0), 7.0, (1, 0.72, 0.46), 0.025); lamp("AREA", (-4.5, -6, 4.2), (0, 0, 1.3), 560, (1.0, 0.93, 0.85), 2.4); lamp("AREA", (4, -5, 1.2), (0.3, 0, 1.4), 150, (0.8, 0.88, 1.0), 3)
ground = bpy.data.materials.new("dust"); N = Nodes(ground); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; big, fine, grit = N.noise(at, 0.5, 6, 0.6), N.noise(at, 5, 8, 0.7), N.noise(at, 60, 5, 0.7); bump = N.add("ShaderNodeBump", Strength=0.9, Distance=0.05, Height=N.m("ADD", fine, N.m("MULTIPLY", grit, 0.2))).outputs[0]; fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(N.soft(big, 0.35, 0.65), (0.06, 0.036, 0.024, 1), (0.15, 0.09, 0.055, 1)), Roughness=0.85, Normal=bump).outputs[0], fog, how); bpy.ops.mesh.primitive_plane_add(size=900); bpy.context.object.data.materials.append(ground)
{"wide": lambda: camera((0.45, -6.4, 1.2), (0.42, 0, 1.52), 38, 6.5, 2.8), "near": lambda: camera((0.0, -3.6, 1.75), (0.12, 0, 1.68), 50, 3.6, 2.8)}[view](); shoot(out, 1.0, bloom=0.08, grade=((0.97, 1.0, 1.04), (1.03, 1.0, 0.96)), dark=0.45, crush=0.012)
