"""A warship of the Hurn, 170 metres long, low over the ground, and two of its lords before it.  python hurn.py <out.jpg> <w> <h> <samples> [front|ship]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, numpy as np, film, kit, white
from kit import *
from film import N
PAIR = "/mnt/project-files/space-age/aliens/models/hurn-pair-posed.blend"; r = np.random.default_rng(5)
def ground():
    q = N("ground"); w = q.where(); f = q.noise(0.35, 12, 0.62); g = q.noise(0.02, 6); rip = q.n("TexWave", {"Vector": w, "Scale": 0.55, "Distortion": 9.0, "Detail": 4.0, "Detail Scale": 0.7}, bands_direction="Y").outputs[1]; peb = q.n("TexVoronoi", {"Vector": w, "Scale": 5.0}).outputs[0]; col = q.mix(q.step(g, 0.35, 0.7), (0.115, 0.066, 0.036), (0.20, 0.125, 0.072)); col = q.mix(q.step(f, 0.5, 0.75, 0, 0.5), col, (0.06, 0.037, 0.023))
    m = q.end(q.metal(Base_Color=col, Roughness=0.93, Normal=q.n("Bump", {"Height": q.do("ADD", q.do("MULTIPLY", rip, 0.25), q.do("ADD", q.do("MULTIPLY", f, 1.0), q.do("MULTIPLY", peb, -0.12))), "Distance": 0.22, "Strength": 0.8}).outputs[0])); bpy.ops.mesh.primitive_plane_add(size=6000); o = bpy.context.object; o.data.materials.append(m)
    q = N("rock"); f = q.noise(0.9, 10, 0.65); q.end(q.metal(Base_Color=q.mix(f, (0.05, 0.03, 0.02), (0.16, 0.10, 0.06)), Roughness=0.95, Normal=q.n("Bump", {"Height": f, "Distance": 0.4}).outputs[0]))
    import bmesh
    for i in range(130):
        d = 5 + 190 * r.random() ** 2; a = r.uniform(-0.5, 0.5); x, y = d * math.sin(a) * 1.6, 178 - d; s = (0.05 + 0.5 * r.random() ** 4) * (0.6 + d / 60)
        if abs(x) < 3 and y > 150: s *= 0.25
        b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=3, radius=1); [setattr(v, "co", v.co * (0.75 + 0.5 * r.random() ** 2)) for v in b.verts]; bmesh.ops.smooth_vert(b, verts=b.verts, factor=0.6, use_axis_x=True, use_axis_y=True, use_axis_z=True); me = bpy.data.meshes.new("r"); b.to_mesh(me); b.free(); me.materials.append(kit.MATS["rock"]); me.shade_smooth(); o = bpy.data.objects.new("r", me); bpy.context.scene.collection.objects.link(o); o.location = (x, y, s * 0.1); o.scale = (s * r.uniform(0.8, 1.6), s, s * r.uniform(0.4, 0.8)); o.rotation_euler = (0, 0, r.uniform(0, 6))
def sky():
    w = bpy.context.scene.world; t = w.node_tree; t.nodes.clear(); add = lambda k, **p: (lambda n: ([setattr(n, a, b) for a, b in p.items()], n)[1])(t.nodes.new("ShaderNode" + k)); out, bg, g, sp = add("OutputWorld"), add("Background"), add("TexCoord"), add("SeparateXYZ"); t.links.new(g.outputs["Generated"], sp.inputs[0]); m = add("MapRange"); t.links.new(sp.outputs[2], m.inputs[0]); m.inputs[1].default_value, m.inputs[2].default_value = -0.02, 0.75; c = add("ValToRGB"); t.links.new(m.outputs[0], c.inputs[0]); e = c.color_ramp.elements; e[0].color = (0.62, 0.27, 0.095, 1); e[1].color = (0.055, 0.040, 0.050, 1)
    for p, k in ((0.18, (0.47, 0.215, 0.095)), (0.45, (0.20, 0.115, 0.085))): x = e.new(p); x.color = (*k, 1)
    mp = add("Mapping"); mp.inputs[3].default_value = (1.4, 1.4, 6.0); t.links.new(g.outputs["Generated"], mp.inputs[0]); n = add("TexNoise"); n.inputs["Scale"].default_value = 2.2; n.inputs["Detail"].default_value = 9; n.inputs["Distortion"].default_value = 0.7; t.links.new(mp.outputs[0], n.inputs[0]); r_ = add("MapRange", interpolation_type="SMOOTHSTEP"); t.links.new(n.outputs[0], r_.inputs[0]); r_.inputs[1].default_value, r_.inputs[2].default_value, r_.inputs[3].default_value, r_.inputs[4].default_value = 0.38, 0.72, 0.42, 1.25
    x = add("Mix", data_type="RGBA", blend_type="MULTIPLY"); x.inputs[0].default_value = 1; t.links.new(c.outputs[0], x.inputs[6]); t.links.new(r_.outputs[0], x.inputs[7]); t.links.new(x.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 0.85; t.links.new(bg.outputs[0], out.inputs[0])
def haze(col=(0.42, 0.19, 0.075), far=1500.0):
    """What the dust between hides, by how far off a thing is: laid over every one of our materials."""
    for name, m in kit.MATS.items():
        t = m.node_tree; o = next(n for n in t.nodes if n.bl_idname == "ShaderNodeOutputMaterial"); s = o.inputs[0].links[0].from_socket; cam = t.nodes.new("ShaderNodeCameraData"); a = t.nodes.new("ShaderNodeMath"); a.operation = "DIVIDE"; t.links.new(cam.outputs["View Distance"], a.inputs[0]); a.inputs[1].default_value = -far; b = t.nodes.new("ShaderNodeMath"); b.operation = "EXPONENT"; t.links.new(a.outputs[0], b.inputs[0]); mix = t.nodes.new("ShaderNodeMixShader"); t.links.new(b.outputs[0], mix.inputs[0]); e = t.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*col, 1); t.links.new(e.outputs[0], mix.inputs[1]); t.links.new(s, mix.inputs[2]); t.links.new(mix.outputs[0], o.inputs[0])
def lords(place, turn=180.0, apart=1.0):
    with bpy.data.libraries.load(PAIR) as (a, b): b.collections = [c for c in a.collections if c in ("hurn-man", "hurn-woman")]
    for c in b.collections:
        g = bpy.data.objects.new(c.name + "-at", None); bpy.context.scene.collection.objects.link(g); bpy.context.scene.collection.children.link(c)
        for o in c.objects:
            if o.parent is None: o.parent = g
            if o.type in ("LIGHT", "CAMERA"): o.hide_render = True
        g.rotation_euler = (0, 0, math.radians(turn)); g.location = place
def main():
    out, w, h, much = sys.argv[1], *map(int, sys.argv[2:5]); view = sys.argv[5] if len(sys.argv) > 5 else "front"; film.begin(w, h, much); bpy.context.scene.render.film_transparent = False
    white.matter(); white.stand("shadow", (4, 44, 47), -27); ground(); haze(far=4200.0); sky(); film.light("SUN", (0, 0, 0), 6.0, (1, 0.62, 0.36)).rotation_euler = Vector((-0.86, 0.10, 0.34)).to_track_quat("Z", "Y").to_euler(); soft = film.light("SUN", (0, 0, 0), 1.6, (0.92, 0.86, 0.90)); soft.rotation_euler = Vector((0.55, 0.75, 0.42)).to_track_quat("Z", "Y").to_euler(); soft.data.angle = 0.6
    for x, y in ((4, 70), (6, 20)): o = film.light("SPOT", (x, y, 20), 5e5, (1, 0.36, 0.07), 6, to=(x, y, 0)); o.data.spot_size = 2.2
    if view != "ship":
        lords((0, 172, 0))
        for p, e, c in (((-4.2, 177.5, 4.4), 420, (1, 0.92, 0.84)), ((4, 177, 1.4), 150, (0.75, 0.86, 1))): film.light("AREA", p, e, c, to=(0, 172, 1.4)).data.size = 2
    film.camera(*{"front": ((-0.4, 179.6, 0.75), (0.55, 165, 5.0), 24), "ship": ((95, 170, 14), (6, 4, 42), 40)}[view]); film.shoot(out, 1.0, bloom=0.08, stars=0)
if __name__ == "__main__": main()
