"""A Hush, seen from the ground. python giant.py <out.jpg> <view> <w> <h> <samples> [one|two|three]"""
import sys, numpy as np; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from film import *
out, view, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); begin(w, h, much); WHO = sys.argv[6] if len(sys.argv) > 6 else ""; S = 11.4 if WHO else 14.0
#            colour                   metal rough glow              fine panels
KINDS = [((0.045, 0.046, 0.048), 0.93, 0.46, (0, 0, 0), 1), ((0.020, 0.019, 0.018), 0.85, 0.48, (0, 0, 0), 0), ((0.062, 0.041, 0.022), 1.0, 0.38, (0, 0, 0), 0), ((0.004, 0.0045, 0.005), 0.0, 0.05, (0, 0, 0), 0), ((0.9, 0.6, 0.3), 0, 0.5, (15, 9.6, 5), 0), ((0.5, 0.3, 0.12), 0, 0.5, (1.6, 1.0, 0.5), 0)]
def looks(kind, edge, paint, how):
    k = np.array([[*c, m, r, *g, f] for c, m, r, g, f in KINDS], np.float32)[np.clip(kind, 0, 5)]; one = np.ones((len(kind), 1)); return np.hstack([k[:, :3], paint[:, 3:4]]), np.hstack([k[:, 3:5], edge[:, None] / 0.99, k[:, 8:9]]), np.hstack([k[:, 5:8], one]), np.hstack([paint[:, :3], one])
if WHO: me = mesh(WHO, [f"{WHO}-{p}" for p in ("low", "mid", "top")], looks); longer(me, 1.12, 1.16)
else: me = mesh("giant", [f"giant-{p}" for p in ("head", "top", "mid", "low")], looks); nod(me, 1.76, 0.135, (0.03, 1.80), 13); longer(me, 1.12, 1.13)
studio = view.startswith("s-"); fog = (0.10, 0.115, 0.13)
if studio:
    sky([(-1, (0.02, 0.02, 0.022)), (0, (0.05, 0.052, 0.056)), (1, (0.10, 0.105, 0.115))]); mat = armour("hush", fog, (0, 0)); put("one", me, mat); lamp("AREA", (-2.2, -2.6, 3.6), (0, 0, 1.2), 170, (1, 0.95, 0.88), 1.6); lamp("AREA", (2.6, 1.6, 2.6), (0, 0, 1.3), 260, (0.75, 0.87, 1), 1.2); lamp("AREA", (-2.6, 1.9, 1.6), (0, 0, 1.0), 120, (0.85, 0.92, 1), 1.0); lamp("AREA", (0.6, -3.5, 0.5), (0, 0, 1.1), 22, (1, 0.9, 0.8), 2.5)
    put("floor", bpy.data.meshes.new("f"), None); bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(plain("floor", (0.03, 0.031, 0.033), fog, (0, 0), 0.32))
    {"s-all": lambda: camera((1.1, -5.6, 1.0), (0, 0, 1.17), 72 if h > w else 60), "s-top": lambda: camera((0.75, -2.3, 1.45), (0, 0, 1.81), 58), "s-front": lambda: camera((0, -5.8, 1.1), (0, 0, 1.1), 80), "s-back": lambda: camera((-2.6, 5.2, 1.6), (0, 0, 1.1), 78)}[view](); shoot(out, 1.0)
else:
    # A wet black plain in the evening, mist, the light behind them. People in suits stand at its feet; three more of its kind wait in the mist.
    fog = (0.175, 0.205, 0.225); how = (24, 0.0078); mat = armour("hush", fog, how, 1.0)
    for x, y, turn, size in ((0, 0, 0.0, 1), (-30, 58, 0.22, 1), (31, 84, -0.2, 1), (-70, 128, 0.35, 1), (74, 170, -0.3, 1)): put("one", me, mat, (x, y, 0), turn + (0.22 if WHO and y == 0 else 0), S * size)
    sky([(-1, (0.05, 0.06, 0.07)), (-0.02, (0.16, 0.19, 0.21)), (0.05, (0.34, 0.38, 0.40)), (0.2, (0.19, 0.225, 0.25)), (0.55, (0.075, 0.092, 0.11)), (1, (0.03, 0.037, 0.046))], clouds=0.9, sun=((0.17, 1, 0.42), (1.5, 1.38, 1.2), 34))
    lamp("SUN", (22, 80, 44), (0, 0, 8), 6.5, (1, 0.93, 0.84), 0.03); lamp("AREA", (-30, -34, 40), (0, 0, 20), 26000, (0.80, 0.90, 1.0), 26); lamp("AREA", (24, -30, 6), (0, 0, 14), 5000, (1.0, 0.86, 0.7), 18)
    bpy.ops.mesh.primitive_plane_add(size=1600); ground = bpy.context.object; mt = bpy.data.materials.new("wet"); N = Nodes(mt); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; big, fine, grit = N.noise(at, 0.09, 6, 0.6), N.noise(at, 0.9, 8, 0.65), N.noise(at, 9, 6, 0.7); pool = N.soft(N.m("ADD", big, N.m("MULTIPLY", N.m("SUBTRACT", fine, 0.5), 0.35)), 0.55, 0.48); high = N.m("MULTIPLY", N.m("ADD", N.m("MULTIPLY", fine, 1.0), N.m("MULTIPLY", grit, 0.22)), N.m("SUBTRACT", 1.0, pool)); bump = N.add("ShaderNodeBump", Strength=0.9, Distance=0.22, Height=high).outputs[0]
    fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(pool, N.mix(fine, (0.012, 0.0115, 0.011, 1), (0.05, 0.047, 0.043, 1)), (0.006, 0.0065, 0.007, 1)), Roughness=N.m("ADD", 0.035, N.m("MULTIPLY", N.m("SUBTRACT", 1.0, pool), N.m("ADD", 0.38, N.m("MULTIPLY", fine, 0.4)))), Normal=bump).outputs[0], fog, how); ground.data.materials.append(mt)
    # Stones, thrown about, larger ones rarer.
    rng = np.random.default_rng(7); rock = []; stone = plain("stone", (0.035, 0.033, 0.031), fog, how, 0.7)
    for i in range(6): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); o = bpy.context.object; v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", v); v = v.reshape(-1, 3); d = rng.normal(size=(9, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; cut = rng.uniform(0.45, 0.8, 9); [v.__isub__(np.maximum(v @ a - c, 0)[:, None] * a) for a, c in zip(d, cut)]; o.data.vertices.foreach_set("co", (v * (1, 0.8, 0.55)).ravel()); rock.append(o.data); bpy.data.objects.remove(o)
    for i in range(420): r = 3.5 + 90 * rng.random() ** 1.3; a = rng.uniform(-1.0, 1.0); put("stone", rock[i % 6], stone, (math.sin(a) * r, -44 + math.cos(a) * r, 0), rng.uniform(0, 6), 0.05 + 0.5 * rng.random() ** 5)
    PEOPLE = [((0.20, 0.205, 0.20), 0.1, 0.55, (0, 0, 0)), ((0.05, 0.052, 0.055), 0.1, 0.5, (0, 0, 0)), ((0.02, 0.02, 0.022), 0.0, 0.08, (0, 0, 0)), ((1, 1, 1), 0, 0.5, (16, 13, 9))]
    def suits(kind, edge, paint, how_): k = np.array([[*c, m, r, *g] for c, m, r, g in PEOPLE], np.float32)[np.clip(kind, 0, 3)]; one = np.ones((len(kind), 1)); return np.hstack([k[:, :3], paint[:, 3:4]]), np.hstack([k[:, 3:5], edge[:, None] / 0.99, one * 0]), np.hstack([k[:, 5:8], one]), np.hstack([one * 0, one * 0, one * 0, one])
    who = mesh("person", ["walker"], suits); suit = armour("suit", fog, how, 1.0, grain=0.4)
    for x, y, turn, size in ((-1.5, -9.4, 3.05, 0.9), (-0.55, -10.0, 3.3, 0.93), (0.3, -8.9, 3.0, 0.89), (2.7, -10.6, 3.35, 0.92), (-3.3, -8.4, 2.8, 0.91), (4.6, -7.2, 3.3, 0.9)): put("person", who, suit, (x, y, 0), turn, size)
    if view == "wide": camera((3.4, -40, 1.25), (0.2, 0, 13.2), 27)
    if view == "tall": camera((4.2, -33.5, 1.0), (0.2, 0, 15.9), 25.5)
    if view == "low": camera((5.2, -27, 0.9), (0.35, 0, 12.0), 27)
    if view == "bust": camera((9.5, -21, 13.0), (0.3, 0, 21.6), 66)
    if view == "close": camera((10.5, -27, 16.5), (0.2, 0, 27.0), 62)
    shoot(out, 1.0, bloom=0.09, grade=((0.90, 1.0, 1.08), (1.03, 1.0, 0.95)), dark=0.45, crush=0.015)
