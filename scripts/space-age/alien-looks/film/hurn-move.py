"""The Hurn walk and fight. python hurn-move.py <folder of the boned bodies> <out folder> <walk|his|hers|women|pair> <w> <h> <samples> [frame ...]   24 pictures a second; without frames, all of them that are not there yet."""
import sys, os; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from hurn_moves import *
bodies, out, view, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); begin(w, h, much); fog, how = (0.235, 0.125, 0.07), (10, 0.02); from mathutils import Euler
sky([(-1, (0.05, 0.03, 0.02)), (-0.02, (0.235, 0.125, 0.07)), (0.06, (0.40, 0.20, 0.10)), (0.25, (0.13, 0.085, 0.075)), (0.6, (0.05, 0.045, 0.055)), (1, (0.03, 0.03, 0.04))], clouds=1.0, sun=({"walk": (0.55, 1, 0.16), "his": (-0.75, 0.62, 0.10), "hers": (-0.9, 0.5, 0.10)}.get(view, (0.7, 1, 0.16)), (2.4, 1.1, 0.5), 22))
ground = bpy.data.materials.new("dust"); N = Nodes(ground); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; big, fine, grit = N.noise(at, 0.5, 6, 0.6), N.noise(at, 5, 8, 0.7), N.noise(at, 60, 5, 0.7); bump = N.add("ShaderNodeBump", Strength=0.9, Distance=0.05, Height=N.m("ADD", fine, N.m("MULTIPLY", grit, 0.2))).outputs[0]; fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(N.soft(big, 0.35, 0.65), (0.035, 0.022, 0.017, 1), (0.095, 0.058, 0.038, 1)), Roughness=0.8, Normal=bump).outputs[0], fog, how); bpy.ops.mesh.primitive_plane_add(size=900); bpy.context.object.data.materials.append(ground)
def get(name):
    who = name.split("-")[0]; b = Body(f"{bodies}/{name}-b.blend", who, TALL[who])
    for o in b.all:
        for m in o.data.materials if o.type == "MESH" else []:
            p = [q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0]
            if p.inputs["Emission Color"].links: p.inputs["Emission Strength"].default_value = 7.0 if m.name != "woman" else 5.0
    return b
cast = {"walk": [("man", "man-walk", -0.95, 0.0, 0.0), ("woman", "woman-walk", 0.95, 0.35, 0.3)], "his": [("man", "man-blow", 0, 0, 0)], "hers": [("woman", "woman-blow", 0, 0, 0)], "women": [("woman", "woman-stand", -0.72, 0, 0), ("woman-armour", "woman-stand", 0.72, 0, 0)], "pair": [("man", "man-stand", -0.62, 0, 0), ("woman-armour", "woman-stand", 0.72, 0.1, 0)]}[view]; who = [(get(a), MOVES[m], x, y, late) for a, m, x, y, late in cast]; long_ = 2.6 if view == "walk" else who[0][1][1]
def act(t):
    for b, (f, _), x, y, late in who: p, at, face = f(b, t + late); b.put(p, (x + at[0], y + at[1]), face)
speed = who[0][0].scale * 0.50 / 0.62 / 1.3 if view == "walk" else 0
lamp("SUN", (22, 34, 12), (0, 0, 0), 6.0, (1, 0.62, 0.36), 0.03); keys = [lamp("AREA", (-4.2, -5.5, 4.4), (0, 0, 1.3), 520, (1.0, 0.92, 0.84), 2.2), lamp("AREA", (4, -5, 1.4), (0.3, 0, 1.4), 170, (0.75, 0.86, 1.0), 3)]
eye = {"walk": ((1.5, -6.6, 0.95), (0.0, 0, 1.36), 48), "his": ((-4.3, -4.7, 1.0), (0.0, -0.40, 1.32), 38), "hers": ((-4.9, -4.0, 0.95), (0, 0.05, 1.50), 36)}.get(view, ((0.5, -6.4, 1.15), (0.0, 0, 1.30), 62)); camera(eye[0], eye[1], eye[2], 6.5, 4.0); cam = bpy.context.scene.camera; hold = cam.location.copy()
frames = [int(v) for v in sys.argv[7:]] or [k for k in range(round(long_ * 24)) if not os.path.exists(f"{out}/{view}-{k:04d}.jpg")]
for k in frames: act(k / 24); cam.location = hold + Vector((0, -speed * k / 24, 0)); shoot(f"{out}/{view}-{k:04d}.jpg", 1.0, bloom=0.10, grade=((0.97, 1.0, 1.04), (1.03, 1.0, 0.96)), dark=0.45, crush=0.012)
