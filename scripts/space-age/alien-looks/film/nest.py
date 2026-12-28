"""Hunters of the Thrum in the dark of their nest. python nest.py <out.jpg> <w> <h> <samples>"""
import sys; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from thrum import thrum, chitin; from ordin import suits
from scipy.ndimage import gaussian_filter1d
out, w, h, much = sys.argv[1], *map(int, sys.argv[2:5]); begin(w, h, much); fog, how = (0.050, 0.066, 0.074), (5.5, 0.055); rng = np.random.default_rng(5)
# The way in: a grown tunnel, rib behind rib, its walls hung with cords, its floor under a skin of water.
n, m = 560, 900; u, v = np.linspace(-0.5, 0.5, n), np.linspace(0, 1, m); A, L = np.meshgrid(u * 2 * math.pi, v * 46 - 8); wob = lambda k: gaussian_filter1d(rng.normal(size=(m,)), k) * math.sqrt(k)
step = (L + 0.35 * np.sin(A * 2 + 1) + 0.25 * np.sin(A * 5)) / 1.75; rib = np.abs((step % 1) - 0.5) * 2; rib = np.clip((rib - 0.62) / 0.38, 0, 1) ** 1.5; cord = np.maximum(0, np.sin(A * 26 + 2.2 * np.sin(L * 0.7) + 3 * np.sin(A * 3 + L * 0.4))) ** 3
R = 3.7 + 0.5 * np.sin(A * 3 + L * 0.13) - 0.62 * rib - 0.13 * cord * (1 - rib) - 0.09 * np.sin(A * 60 + L) * rib + 0.12 * np.sin(L * 5 + A * 9) * (1 - rib); x, z = R * np.sin(A) * 1.12 + 0.9 * np.sin(L * 0.09), 2.1 + R * np.cos(A); z = np.maximum(z, -0.35 + 0.1 * np.sin(x * 5) * np.sin(L * 4))
me = bpy.data.meshes.new("tunnel"); P = np.stack([x, L, z], -1).reshape(-1, 3); I = (np.arange(m - 1)[:, None] * n + np.arange(n - 1)[None]).ravel(); F = np.stack([I, I + n, I + n + 1, I + 1], 1); me.vertices.add(len(P)); me.vertices.foreach_set("co", P.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set("vertex_index", F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, F.size, 4, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", np.ones(len(F), bool))
put("tunnel", me, chitin("wall", fog, how, (0.010, 0.0095, 0.009), (0.02, 0.018, 0.016), 3.0, 0.9))
pool = bpy.data.materials.new("water"); N = Nodes(pool); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; wave = N.add("ShaderNodeBump", Strength=0.35, Distance=0.03, Height=N.noise(at, 3.5, 4, 0.55)).outputs[0]; fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=(0.006, 0.007, 0.007, 1), Roughness=0.06, Normal=wave).outputs[0], fog, how); bpy.ops.mesh.primitive_plane_add(size=120); bpy.context.object.data.materials.append(pool); bpy.context.object.location = (0, 0, 0.0)
one = thrum(fog, how)
def hunter(at, turn, size, tip=(0, 0)): o = put("hunter", one, None, at, turn, size); o.rotation_euler = (*tip, turn); return o
hunter((0.35, 1.2, 0), 0.30, 1.0); hunter((-1.7, 8.2, 0), -0.35, 0.96); hunter((1.9, 11.5, 0), 0.4, 1.0); hunter((0.4, 9.5, 5.2), 0.2, 0.9, (0, math.pi))
put("person", mesh("person", ["walker-near"], suits), armour("suit", fog, how, 1.0, grain=0.0), (-1.55, -2.6, 0), 2.75, 0.9)
sky([(-1, (0.004, 0.005, 0.006)), (1, (0.010, 0.013, 0.015))])
lamp("AREA", (0.6, 17, 3.2), (0.2, 2, 1.6), 2600, (0.62, 0.86, 1.0), 2.2); lamp("AREA", (-2.4, 5.2, 4.4), (0.4, 1.2, 1.8), 330, (0.66, 0.88, 1.0), 0.8); lamp("AREA", (2.9, 3.6, 3.4), (0.35, 1.2, 1.9), 260, (0.75, 0.9, 1.0), 0.7); lamp("AREA", (0, -7, 3.6), (0, 1, 1.4), 22, (0.8, 0.9, 1.0), 4)
# The lamp in the person's hand: a warm cone on the creature's face.
l = lamp("SPOT", (-1.18, -2.15, 1.18), (0.2, 0.4, 2.1), 420, (1.0, 0.83, 0.62)); l.data.spot_size = 0.62; l.data.spot_blend = 0.7; l.data.shadow_soft_size = 0.03
camera((-0.95, -6.3, 1.05), (0.1, 1.0, 1.72), 34, 7.2, 2.8); shoot(out, 1.0, bloom=0.07, grade=((0.95, 1.0, 1.05), (1.03, 1.0, 0.96)), dark=0.6, crush=0.01)
