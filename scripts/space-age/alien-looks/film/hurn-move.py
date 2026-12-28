"""The Hurn walk and fight. python hurn-move.py <folder of the boned bodies> <out folder> <walk|his|hers|women|pair|ranks|houses> <w> <h> <samples> [frame ...]   24 pictures a second; without frames, all of them that are not there yet."""
import sys, os; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from living import *; from hurn_moves import *
bodies, out, view, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); begin(w, h, much); fog, how = (0.235, 0.125, 0.07), (10, 0.02); from mathutils import Euler
sky([(-1, (0.05, 0.03, 0.02)), (-0.02, (0.235, 0.125, 0.07)), (0.06, (0.40, 0.20, 0.10)), (0.25, (0.13, 0.085, 0.075)), (0.6, (0.05, 0.045, 0.055)), (1, (0.03, 0.03, 0.04))], clouds=1.0, sun=({"walk": (0.55, 1, 0.16), "his": (-0.75, 0.62, 0.10), "hers": (-0.9, 0.5, 0.10)}.get(view, (0.7, 1, 0.16)), (2.4, 1.1, 0.5), 22))
ground = bpy.data.materials.new("dust"); N = Nodes(ground); at = N.add("ShaderNodeNewGeometry").outputs["Position"]; big, fine, grit = N.noise(at, 0.5, 6, 0.6), N.noise(at, 5, 8, 0.7), N.noise(at, 60, 5, 0.7); bump = N.add("ShaderNodeBump", Strength=0.9, Distance=0.05, Height=N.m("ADD", fine, N.m("MULTIPLY", grit, 0.2))).outputs[0]; fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=N.mix(N.soft(big, 0.35, 0.65), (0.035, 0.022, 0.017, 1), (0.095, 0.058, 0.038, 1)), Roughness=0.8, Normal=bump).outputs[0], fog, how); bpy.ops.mesh.primitive_plane_add(size=900); bpy.context.object.data.materials.append(ground)
HOUSES = {"dhorn": (0.5, 1.0, 1.0), "varr": (0.452, 1.15, 0.9), "third": (0.98, 0.72, 1.0), "fourth": (0.74, 0.8, 0.8)}   # the colour of a house's fire: how far its hue is turned (0.5 = as in the sculpt), how strong, how bright
def get(name, house="dhorn", fire=1.0, wears=None, dull=0.0, tall=1.0):
    """fire: how much of it shows, by rank; wears: which pieces of armour she has on; dull: 0 the black and gilt of a lord, 1 the plain worn iron of a common soldier."""
    who = name.split("-")[0]; b = Body(f"{bodies}/{name}-b.blend", who, TALL[who] * tall); hue, much_, bright = HOUSES[house]; done = set()
    for o in list(b.all):
        if o.type != "MESH": continue
        if wears is not None and o.name.split(".")[0][:-1] in ("shoulder", "fore", "shin", "hip") and o.name.split(".")[0][:-1] not in wears: o.hide_render = True
        for m in o.data.materials:
            if m.name in done: continue
            done.add(m.name); T = m.node_tree; p = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; hers = m.name.split(".")[0] == "woman"
            for k in ("Emission Color", "Base Color"):
                if not p.inputs[k].links or (hers and k == "Base Color"): continue
                t = T.nodes.new("ShaderNodeHueSaturation"); t.inputs["Hue"].default_value = hue; t.inputs["Saturation"].default_value = much_; t.inputs["Value"].default_value = bright; T.links.new(p.inputs[k].links[0].from_socket, t.inputs["Color"]); T.links.new(t.outputs[0], p.inputs[k])
                if k == "Base Color" and dull:   # (the painted fire and gilt go out: what is redder than it is blue turns to plain iron)
                    c = T.nodes.new("ShaderNodeSeparateColor"); T.links.new(t.outputs[0], c.inputs[0]); d = T.nodes.new("ShaderNodeMath"); d.operation = "SUBTRACT"; T.links.new(c.outputs[0], d.inputs[0]); T.links.new(c.outputs[2], d.inputs[1]); e = T.nodes.new("ShaderNodeMath"); e.operation = "MULTIPLY"; e.use_clamp = True; T.links.new(d.outputs[0], e.inputs[0]); e.inputs[1].default_value = 9 * dull; f = T.nodes.new("ShaderNodeMix"); f.data_type = "RGBA"; f.inputs[7].default_value = (0.03, 0.026, 0.024, 1); T.links.new(e.outputs[0], f.inputs[0]); T.links.new(t.outputs[0], f.inputs[6]); T.links.new(f.outputs[2], p.inputs[k])
            if p.inputs["Emission Color"].links: p.inputs["Emission Strength"].default_value = (5.0 if hers else 7.0) * fire
    return b
cast = {"walk": [("man", "man-walk", -0.95, 0.0, 0.0), ("woman-armour", "woman-walk", 0.95, 0.35, 0.3)], "his": [("man", "man-blow", 0, 0, 0)], "hers": [("woman", "woman-blow", 0, 0, 0)], "women": [("woman", "woman-stand", -0.72, 0, 0), ("woman-armour", "woman-stand", 0.72, 0, 0)], "ranks": [("man", "man-stand", -3.55, 0, 0, dict(fire=0.10, dull=1.0, tall=0.93)), ("man", "man-stand", -2.05, 0.1, 0, dict(fire=0.45, dull=0.5, tall=0.97)), ("man", "man-stand", -0.55, 0, 0, dict(fire=1.25, tall=1.03)), ("woman", "woman-stand", 0.95, 0, 0), ("woman-armour", "woman-stand", 2.25, 0.1, 0, dict(fire=0.45, dull=0.5, wears=("fore", "shin"))), ("woman-armour", "woman-stand", 3.60, 0, 0, dict(fire=1.25))],
    "houses": [(k, f"{k.split('-')[0]}-stand", -3.95 + 2.25 * i + 0.0 + 1.12 * j, 0.55 * j, 0, dict(house=h)) for i, h in enumerate(HOUSES) for j, k in enumerate(("man", "woman-armour"))], "pair": [("man", "man-stand", -0.62, 0, 0), ("woman-armour", "woman-stand", 0.72, 0.1, 0)]}[view]; who = [(get(a, **(dress[0] if dress else {})), MOVES[m], x, y, late) for a, m, x, y, late, *dress in cast]; long_ = 2.6 if view == "walk" else who[0][1][1]
def act(t):
    for b, (f, _), x, y, late in who: p, at, face = f(b, t + late); b.put(p, (x + at[0], y + at[1]), face)
speed = who[0][0].scale * 0.50 / 0.62 / 1.3 if view == "walk" else 0
lamp("SUN", (22, 34, 12), (0, 0, 0), 6.0, (1, 0.62, 0.36), 0.03); keys = [lamp("AREA", (-4.2, -5.5, 4.4), (0, 0, 1.3), 520, (1.0, 0.92, 0.84), 2.2), lamp("AREA", (4, -5, 1.4), (0.3, 0, 1.4), 170, (0.75, 0.86, 1.0), 3)]
eye = {"walk": ((1.5, -6.9, 1.0), (0.05, 0, 1.27), 45), "his": ((-4.3, -4.7, 1.0), (0.0, -0.40, 1.32), 38), "hers": ((-4.9, -4.0, 0.95), (0, 0.05, 1.50), 36)}.get(view, ((0.5, -6.4, 1.15), (0.0, 0, 1.30), 62) if view in ("women", "pair") else ((0.4, -11.5, 1.35), (0.05, 0, 1.28), 47)); camera(eye[0], eye[1], eye[2], 6.5, 4.0); cam = bpy.context.scene.camera; hold = cam.location.copy()
frames = [int(v) for v in sys.argv[7:]] or [k for k in range(round(long_ * 24)) if not os.path.exists(f"{out}/{view}-{k:04d}.jpg")]
for k in frames: act(k / 24); cam.location = hold + Vector((0, -speed * k / 24, 0)); shoot(f"{out}/{view}-{k:04d}.jpg", 1.0, bloom=0.10, grade=((0.97, 1.0, 1.04), (1.03, 1.0, 0.96)), dark=0.45, crush=0.012)
