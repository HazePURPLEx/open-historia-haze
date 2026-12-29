"""The guard robot, the battle suit, the silver soldier, Jiro Ash and the space police: stills and clips. python robots.py <folder of the boned bodies> <out folder> <who> <walk|stand|blow|search|carry|still> <w> <h> <samples> [frame ...]   24 pictures a second; without frames, all of them that are not there yet (of a stand, which moves slowly, every eighth)."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, HERE + "/../models"]; from film import *; from robot_moves import *; from weapons import *; from mathutils import Euler
bodies, out, who, view, w, h, much = *sys.argv[1:5], *map(int, sys.argv[5:8]); s_ = begin(w, h, much); s_.cycles.max_bounces = 4; s_.cycles.adaptive_threshold = 0.05
MOOD = {"aurora": ((0.030, 0.045, 0.065), (0.55, 0.78, 1.0), 6.0), "suit": ((0.060, 0.056, 0.052), (1.0, 0.90, 0.76), 1.0), "soldier": ((0.060, 0.022, 0.022), (1.0, 0.36, 0.30), 5.0), "jiro": ((0.055, 0.030, 0.034), (1.0, 0.42, 0.34), 4.0), "enforcer": ((0.026, 0.050, 0.042), (0.55, 1.0, 0.78), 4.0), "officer": ((0.026, 0.050, 0.042), (0.55, 1.0, 0.78), 4.0)}   # the colour of the air, of the light behind, and how strongly its own lights shine
air, behind, shine = MOOD[who]; T = TALL[who]; f, long_ = MOVES[f"{who}-{'stand' if view == 'still' else view}"]; walks = view in ("walk", "carry")
sky([(-1, tuple(v * 0.5 for v in air)), (0.0, air), (0.12, tuple(v * 1.25 for v in air)), (0.5, tuple(v * 0.5 for v in air)), (1, tuple(v * 0.3 for v in air))])
b = Body(f"{bodies}/{who}-b.blend", who, T, TURNED.get(who, {}))
for o in b.all:
    if o.type == "MESH":
        for m in o.data.materials: p = [q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0]; p.inputs["Emission Strength"].default_value = shine * (2.2 if o.name.split(".")[0].endswith("held") else 1) if p.inputs["Emission Color"].links else 0
# A floor of plates; one plate is as long as one step, so that a walk can go round without a seam.
step = abs(f(b, long_)[1][1]) / 2 if walks else 0.8
floor = bpy.data.materials.new("floor"); N = Nodes(floor); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; xyz = N.add("ShaderNodeSeparateXYZ", Vector=at)
def seam(v, size): k = N.m("FRACT", N.m("DIVIDE", v, size)); return N.m("LESS_THAN", N.m("MULTIPLY", N.m("SUBTRACT", 0.5, N.m("ABSOLUTE", N.m("SUBTRACT", k, 0.5))), size), 0.006)
cut_ = N.m("MAXIMUM", seam(N.m("ADD", xyz.outputs[0], 0.6), 1.2), seam(xyz.outputs[1], step)); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(cut_, (0.045, 0.047, 0.050, 1), (0.004, 0.004, 0.004, 1)), Roughness=0.34, Metallic=0.3).outputs[0], air, (7, 0.10)); bpy.ops.mesh.primitive_plane_add(size=300); bpy.context.object.data.materials.append(floor)
guns = {"suit": "rifle", "enforcer": "pistol", "officer": "pistol"}; gun = weapon(f"{bodies}/arm-{guns[who]}.json") if view in ("blow", "carry") and who in guns else None; flash = lamp("POINT", (0, 0, 0), (0, 0, 1), 0, (1, 0.72, 0.4), 0.1)
if view == "search":   # (somebody's crates, the upper one open; from the shared things)
    PROPS = "/mnt/project-files/space-age/shared-props/polyhaven/"
    def prop(name, only, at, face):
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{PROPS}{name}.glb"); new = [o for o in bpy.data.objects if o not in old]; [bpy.data.objects.remove(o) for o in new if o.type == "MESH" and not only(o.name)]; stay = [o for o in bpy.data.objects if o not in old]; e = bpy.data.objects.new(name, None); s_.collection.objects.link(e)
        for o in stay:
            if not o.parent: o.parent = e
        e.location = at; e.rotation_euler = (0, 0, math.radians(face)); return stay
    prop("wooden_military_crate", lambda n: True, (0.0, -0.86, 0), 180); prop("old_military_crate", lambda n: n.split(".")[0].endswith("_b"), (0.5, -0.79, 0.455), 180); prop("ammo_box", lambda n: True, (0.03, -0.84, 0.475), 4); prop("ammo_box", lambda n: True, (-0.10, -0.80, 0.475), -9)
lamps = [lamp("AREA", (-2.6, -4.2, 4.2), (0, 0, 1.1), 420, (1.0, 0.96, 0.90), 1.8), lamp("AREA", (3.6, -3.4, 1.8), (0, 0, 1.1), 110, (0.72, 0.84, 1.0), 2.4), lamp("AREA", (2.2, 3.8, 3.4), (0, 0, 1.3), 420, behind, 1.6), lamp("AREA", (-3.4, 2.8, 2.6), (0, 0, 1.3), 150, behind, 1.6)]
SEEN = {"walk": (-2.9, -5.6, 1.15), "carry": (-2.9, -5.6, 1.15), "stand": (-1.5, -6.1, 1.2), "still": (-1.5, -6.1, 1.2), "blow": (-4.6, -4.2, 1.1), "search": (3.9, -4.6, 1.5)}; SEEN["blow"] = {"suit": (4.4, -4.6, 1.2), "jiro": (-4.0, -5.2, 0.9)}.get(who, SEEN["blow"]); tall = h > w
eye = Vector(SEEN[view]); aim = Vector((0, -0.55 if view == "search" else -0.25 if view == "blow" else 0, T * 0.5)); far = eye.length / (T * (1.52 if view == "blow" and who == "jiro" else 1.36 if view == "search" else 1.24 if who == "jiro" else 1.16)); camera(tuple(eye), tuple(aim), 24 * far * (1.45 if tall else 0.98) * (w / h if not tall else 1) / (1.0 if not tall else 1), eye.length, 5.6); cam = s_.camera
if not tall: cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24; cam.data.lens = 24 * far * 0.93
hold = [(o, o.location.copy()) for o in [cam] + lamps]
def act(t):
    p, at, face = f(b, t); shot = p.pop("shot", 0); b.put(p, at, face)
    if gun: put_in_hands(gun, b, p["gun"]); flash.location = gun.matrix_world @ Vector((0, -0.66, 0.04)); flash.data.energy = 60 * shot
    for o, spot in hold: o.location = spot + Vector((0, at[1], 0))
frames = [int(v) for v in sys.argv[8:]] or [k for k in range(round(long_ * 24)) if not os.path.exists(f"{out}/{who}-{view}-{k:04d}.jpg") and (view != "stand" or k % 4 == 0)]
for k in frames: act(k / 24); shoot(f"{out}/{who}-{view}-{k:04d}.jpg", 1.0, bloom=0.08, grade=((0.97, 1.0, 1.04), (1.02, 1.0, 0.97)), dark=0.40, crush=0.010, grain=0.008); os.remove(f"{out}/{who}-{view}-{k:04d}.exr")
