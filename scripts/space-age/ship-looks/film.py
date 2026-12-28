"""Metal, paint, glass and fire, a world to fly over, and the camera."""
import bpy, math, os, numpy as np
from mathutils import Matrix, Vector
import kit
WORK = os.environ.get("WORK", "/tmp/work"); EARTH = os.path.join(os.path.dirname(__file__), "../../../public/earth/base.webp"); R = 200000.0

class N:
    def __init__(self, name): self.m = bpy.data.materials.new(name); self.m.use_nodes = True; self.t = self.m.node_tree; self.t.nodes.clear(); self.out = self.t.nodes.new("ShaderNodeOutputMaterial"); kit.MATS[name] = self.m
    def n(self, kind, ins=None, **props):
        q = self.t.nodes.new("ShaderNode" + kind); [setattr(q, k, v) for k, v in props.items()]
        for k, v in (ins or {}).items(): self.put(q.inputs[k], v)
        return q
    def put(self, s, v):
        if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, s)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and len(s.default_value) == 4: s.default_value = (*v, 1)
        else: s.default_value = v
    def do(self, op, a, b=0.0, c=0.0, clamp=False): return self.n("Math", {0: a, 1: b, 2: c}, operation=op, use_clamp=clamp).outputs[0]
    def mix(self, f, a, b, blend="MIX"): q = self.n("Mix", data_type="RGBA", blend_type=blend, clamp_factor=True); self.put(q.inputs[0], f); self.put(q.inputs[6], a); self.put(q.inputs[7], b); return q.outputs[2]
    def step(self, x, lo, hi, a=0.0, b=1.0): return self.n("MapRange", {0: x, 1: lo, 2: hi, 3: a, 4: b}, interpolation_type="SMOOTHSTEP").outputs[0]
    def noise(self, scale, detail=5, rough=0.6, at=None, twist=0.0): return self.n("TexNoise", {"Vector": at or self.where(), "Scale": scale, "Detail": detail, "Roughness": rough, "Distortion": twist}).outputs[0]
    def where(self, k=(1, 1, 1)): return self.n("Mapping", {0: self.n("TexCoord").outputs["Object"], 3: k}).outputs[0]
    def face(self): return self.do("ABSOLUTE", self.n("VectorMath", {0: self.n("NewGeometry").outputs["Normal"], 1: self.n("NewGeometry").outputs["Incoming"]}, operation="DOT_PRODUCT").outputs["Value"])
    def end(self, s): self.t.links.new(s.outputs[0], self.out.inputs[0]); return self.m
    def metal(self, **k): return self.n("BsdfPrincipled", {q.replace("_", " "): v for q, v in k.items()})

def sheet_image():
    a = np.load(f"{WORK}/sheet.npy", mmap_mode="r"); im = bpy.data.images.new("sheet", a.shape[1], a.shape[0], float_buffer=True, alpha=True, is_data=True); im.pixels.foreach_set(np.asarray(a, np.float32).ravel()); return im
def skin(name, sheet, paint=None, tint=(1, 1, 1), wear=0.5, grime=0.5, bare=(0.42, 0.41, 0.39), primer=(0.12, 0.05, 0.035), metal=0.0, rough=0.52, plates=1.0, streaks=0.5):
    """Painted plates. `paint`: the ship's sheet of paint, or none for one colour. `wear`: how much of it has come off, first where edges are."""
    q = N(name); s = q.n("TexImage", {0: q.n("UVMap", uv_map="panel").outputs[0]}, image=sheet); s.interpolation = "Cubic"; c = q.n("SeparateColor", {0: s.outputs[0]}).outputs; high, tone, dirt = c[0], c[1], c[2]
    if paint: p = q.n("TexImage", {0: q.n("UVMap", uv_map="paint").outputs[0]}, image=paint); base, clean = p.outputs[0], p.outputs[1]; base = q.mix(1.0, base, tint, "MULTIPLY")
    else: base, clean = tint, 1.0
    big, fine, chip = q.noise(0.55, 5), q.noise(5, 7, 0.65), q.noise(17, 6, 0.7); run = q.noise(1.0, 6, 0.62, q.where((7, 0.35, 7)))
    geo = q.n("NewGeometry").outputs["Normal"]; bev = q.n("Bevel", {0: 0.028}, samples=5).outputs[0]; edge = q.do("SUBTRACT", 1.0, q.n("VectorMath", {0: bev, 1: geo}, operation="DOT_PRODUCT").outputs["Value"]); edge = q.step(edge, 0.006, 0.10); ao = q.n("AmbientOcclusion", {"Distance": 0.4}, samples=5).outputs["AO"]
    # Plates faded each in its own way, sun-bleached in patches, dirt in the seams and where nothing wipes it off, and what has run back along her.
    base = q.mix(1.0, base, q.n("CombineColor", {0: q.do("MULTIPLY_ADD", tone, 0.20, 0.86), 1: q.do("MULTIPLY_ADD", tone, 0.19, 0.87), 2: q.do("MULTIPLY_ADD", tone, 0.16, 0.88)}).outputs[0], "MULTIPLY"); base = q.mix(q.step(big, 0.45, 0.75, 0, 0.28), base, q.mix(0.55, base, (0.62, 0.6, 0.56)))
    dark = q.do("MULTIPLY", q.step(ao, 0.25, 0.95, 1, 0), 0.75 * grime); dark = q.do("ADD", dark, q.do("MULTIPLY", dirt, 0.72 * grime)); dark = q.do("ADD", dark, q.do("MULTIPLY", q.step(run, 0.52, 0.78), streaks * grime)); dark = q.do("ADD", dark, q.do("MULTIPLY", q.step(fine, 0.52, 0.8), 0.28 * grime), clamp=True); dark = q.do("MINIMUM", dark, 0.88); base = q.mix(dark, base, (0.035, 0.030, 0.026))
    off = q.do("ADD", q.do("MULTIPLY", edge, 0.62), q.do("ADD", q.do("MULTIPLY", chip, 0.62), q.do("MULTIPLY", big, 0.35))); off = q.do("ADD", off, q.do("MULTIPLY", dirt, 0.05)); lo = 0.96 - 0.34 * wear; under = q.step(off, lo - 0.035, lo - 0.015) if wear else 0.0; gone = q.step(off, lo, lo + 0.02) if wear else 0.0
    col = q.mix(gone, q.mix(under, base, primer), bare); soot = q.do("SUBTRACT", 1.0, clean); soot = q.do("MULTIPLY", soot, q.do("MULTIPLY_ADD", fine, 0.5, 0.78), clamp=True); col = q.mix(soot, col, (0.012, 0.011, 0.010))
    ro = q.do("ADD", q.do("MULTIPLY_ADD", fine, 0.26, rough - 0.13), q.do("MULTIPLY", dark, 0.22)); ro = q.do("ADD", ro, q.do("MULTIPLY", gone, -0.12)); ro = q.do("ADD", ro, q.do("MULTIPLY", soot, 0.3), clamp=True); me = q.do("MULTIPLY", q.do("MAXIMUM", gone, metal), q.do("SUBTRACT", 1.0, q.do("MAXIMUM", soot, dark)))
    b = q.n("Bump", {"Height": q.do("ADD", q.do("MULTIPLY", high, 10 * plates), q.do("ADD", q.do("MULTIPLY", q.noise(2.2, 2), 5.0), q.do("MULTIPLY", under, -0.5))), "Distance": 0.0014, "Strength": 1.0}).outputs[0]
    return q.end(q.metal(Base_Color=col, Roughness=ro, Metallic=me, Normal=b))
def plain(name, col, rough=0.5, metal=0.0, grime=0.4, glow=0.0, bump=0.0004):
    q = N(name); f = q.noise(9, 6); ao = q.n("AmbientOcclusion", {"Distance": 0.2}, samples=4).outputs["AO"]; d = q.do("MULTIPLY", q.do("ADD", q.step(ao, 0.2, 0.95, 0.8, 0), q.step(f, 0.5, 0.8, 0, 0.4), clamp=True), grime); c = q.mix(d, col, (0.02, 0.017, 0.014)); return q.end(q.metal(Base_Color=c, Roughness=q.do("MULTIPLY_ADD", f, 0.3, rough - 0.12), Metallic=metal, Normal=q.n("Bump", {"Height": f, "Distance": bump * 10}).outputs[0], Emission_Color=col, Emission_Strength=glow))
def glow(name, col, much): q = N(name); return q.end(q.n("Emission", {0: col, 1: much}))
def burnt(name="burnt"):  # steel that has been hot: straw, brown, blue
    q = N(name); t = q.do("ADD", q.do("MULTIPLY", q.noise(1.6, 4), 1.0), q.do("MULTIPLY", q.noise(14, 5, at=q.where((6, 0.5, 6))), 0.25)); r = q.n("ValToRGB", {0: t}); e = r.color_ramp.elements; e[0].position, e[0].color = 0.42, (0.16, 0.14, 0.125, 1); e[1].position, e[1].color = 0.86, (0.10, 0.085, 0.08, 1)
    for p, c in ((0.54, (0.21, 0.15, 0.085)), (0.62, (0.15, 0.075, 0.06)), (0.70, (0.06, 0.07, 0.14)), (0.78, (0.12, 0.13, 0.15))): x = e.new(p); x.color = (*c, 1)
    return q.end(q.metal(Base_Color=r.outputs[0], Roughness=q.do("MULTIPLY_ADD", q.noise(8), 0.3, 0.26), Metallic=1.0))
def fires(tint, hot):
    name = tint; glow(name + "-hot", tuple(0.5 * a + 0.5 * b for a, b in zip(hot, (1, 1, 1))), 9.0)
    for part, k, col in (("-fire", 1.5, hot), ("-core", 5.0, tuple(0.35 * a + 0.65 for a in hot))):
        q = N(name + part); y = q.n("SeparateXYZ", {0: q.n("TexCoord").outputs["Generated"]}).outputs[1]; f = q.face(); a = q.do("MULTIPLY", q.do("POWER", y, 2.6), q.step(f, 0.0, 0.9)); knots = q.do("MULTIPLY_ADD", q.do("POWER", q.do("MULTIPLY_ADD", q.do("COSINE", q.do("MULTIPLY", y, 60.0)), 0.5, 0.5), 3.0), 0.9, 0.55); a = q.do("MULTIPLY", a, knots); back = q.n("NewGeometry").outputs["Backfacing"]; a = q.do("MULTIPLY", a, q.do("SUBTRACT", 1.0, back)); q.end(q.n("AddShader", {0: q.n("BsdfTransparent").outputs[0], 1: q.n("Emission", {0: col, 1: q.do("MULTIPLY", a, k)}).outputs[0]}))
def glass(name, tint=(0.75, 0.86, 0.9), dirty=0.5):
    q = N(name); f = q.n("Fresnel", {0: 1.5}).outputs[0]; d = q.do("MULTIPLY", q.step(q.do("ADD", q.do("MULTIPLY", q.noise(4, 7), 0.7), q.do("MULTIPLY", q.noise(1.0, 5, at=q.where((9, 0.6, 9))), 0.5)), 0.55, 0.9), 0.30 * dirty); a = q.n("MixShader", {0: q.do("MULTIPLY_ADD", f, 0.85, 0.02), 1: q.n("BsdfTransparent", {0: tint}).outputs[0], 2: q.n("BsdfGlossy", {0: (1, 1, 1), 1: 0.05}).outputs[0]}); return q.end(q.n("MixShader", {0: d, 1: a.outputs[0], 2: q.n("BsdfDiffuse", {0: (0.4, 0.38, 0.35)}).outputs[0]}))

def begin(w, h, much, still=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; c = s.cycles; c.device = "CPU"; c.samples = much; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 6; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False; s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = True; s.view_settings.view_transform = "Raw"; s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_mode = "RGBA"; s.render.image_settings.color_depth = "16"; s.render.use_persistent_data = True; kit.MATS.clear()
    w_ = bpy.data.worlds.new("w"); s.world = w_; w_.use_nodes = True; w_.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.6, 0.8, 1); w_.node_tree.nodes["Background"].inputs[1].default_value = 0.012
def stuff(paint_file, wear=0.5, grime=0.6, streaks=0.5):
    """Everything a ship is made of. Those whose names begin with "skin" take the ship's own paint."""
    sh = sheet_image(); pa = bpy.data.images.load(paint_file); pa.alpha_mode = "CHANNEL_PACKED"
    skin("skin", sh, pa, wear=wear, grime=grime, streaks=streaks); skin("skin-worn", sh, pa, wear=min(1.2, wear + 0.32), grime=grime, streaks=streaks); skin("alu", sh, None, (0.46, 0.46, 0.45), wear=0.15, grime=grime * 0.8, metal=0.85, rough=0.42); skin("primer", sh, None, (0.17, 0.055, 0.035), wear=wear, grime=grime); skin("green", sh, None, (0.09, 0.12, 0.075), wear=wear + 0.1, grime=grime); skin("grey", sh, None, (0.22, 0.23, 0.24), wear=wear, grime=grime); skin("dark", sh, None, (0.045, 0.048, 0.052), wear=wear * 0.8, grime=grime, rough=0.5)
    basics()
def basics():
    """What is inside a ship and on it that has no plates: steel, leather, lamps, glass, fire."""
    plain("steel", (0.30, 0.30, 0.30), 0.36, 1.0, 0.6); plain("chrome", (0.65, 0.65, 0.66), 0.14, 1.0, 0.1); plain("gun", (0.085, 0.085, 0.09), 0.38, 0.9, 0.3); plain("black", (0.012, 0.012, 0.013), 0.62, 0, 0); plain("copper", (0.42, 0.17, 0.08), 0.32, 1.0, 0.5); plain("leather", (0.075, 0.038, 0.022), 0.5, 0, 0.5, bump=0.001); plain("suit", (0.36, 0.17, 0.055), 0.78, 0, 0.5, bump=0.002); plain("helmet", (0.62, 0.61, 0.57), 0.3, 0, 0.4); plain("visor", (0.02, 0.022, 0.03), 0.06, 0.6, 0); plain("red", (0.42, 0.03, 0.02), 0.5, 0, 0.4); plain("yellow", (0.55, 0.33, 0.03), 0.5, 0, 0.5); plain("canvas", (0.21, 0.18, 0.12), 0.9, 0, 0.5, bump=0.003); plain("wall", (0.30, 0.25, 0.19), 0.75, 0, 0.4); burnt()
    # Foil: crumpled, gold.
    q = N("foil"); q.end(q.metal(Base_Color=(0.75, 0.42, 0.11), Metallic=1.0, Roughness=0.24, Normal=q.n("Bump", {"Height": q.n("TexVoronoi", {"Vector": q.where(), "Scale": 9.0}).outputs[0], "Distance": 0.05, "Strength": 0.9}).outputs[0]))
    glow("screen", (0.25, 0.75, 1.0), 5); glow("screen2", (0.3, 1.0, 0.55), 4); glow("amber", (1.0, 0.5, 0.1), 10); glow("red-lamp", (1, 0.06, 0.03), 26); glow("green-lamp", (0.1, 1, 0.25), 20); glow("white-lamp", (1, 0.93, 0.8), 40); glow("warm-lamp", (1, 0.68, 0.34), 30); glow("cabin", (1, 0.62, 0.3), 5); glass("glass"); glass("glass-old", (0.72, 0.80, 0.62), 1.3); fires("blue", (0.25, 0.52, 1.0)); fires("orange", (1.0, 0.42, 0.12))

def light(kind, at, much, col=(1, 1, 1), size=0.1, to=None):
    d = bpy.data.lights.new("l", kind); d.energy = much; d.color = col; o = bpy.data.objects.new("l", d); bpy.context.scene.collection.objects.link(o); o.location = at
    if kind == "SUN": d.angle = 0.009
    else: d.shadow_soft_size = size
    if to is not None: o.rotation_euler = (Vector(at) - Vector(to)).to_track_quat("Z", "Y").to_euler()
    return o
def world(sun, lat=20, lng=-20, roll=0, high=0.035, glow=(0.22, 0.5, 1.0), kind="earth"):
    """The Sun, and a world under her as far off as it would be from `high` of its radius up. `sun`: the way to it."""
    sun = Vector(sun).normalized(); light("SUN", (0, 0, 0), 5.2, (1, 0.965, 0.91)).rotation_euler = sun.to_track_quat("Z", "Y").to_euler(); at = (0, 0, -R * (1 + high))
    def ball(r, mat, n=256):
        import bmesh; b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=n, v_segments=n // 2, radius=1); me = bpy.data.meshes.new("w"); b.to_mesh(me); b.free(); me.materials.append(mat); me.shade_smooth(); o = bpy.data.objects.new("w", me); bpy.context.scene.collection.objects.link(o); o.scale = (r, r, r); o.location = at; o.rotation_euler = (Matrix.Rotation(math.radians(roll), 3, "Z") @ Matrix.Rotation(math.radians(lat - 90), 3, "X") @ Matrix.Rotation(math.radians(-lng - 90), 3, "Z")).to_euler(); return o
    # The land and the clouds: finer pictures if they lie in WORK (day.jpg, clouds.png), else the game's own land and clouds made of noise.
    q = N("world"); o = q.n("TexCoord").outputs["Object"]; s = q.n("SeparateXYZ", {0: o}).outputs; finer = os.path.exists(f"{WORK}/day.jpg"); u = q.do("ADD", q.do("DIVIDE", q.do("ARCTAN2", s[1], s[0]), 2 * math.pi), 0.5); v = q.do("ADD", q.do("DIVIDE", q.do("ARCSINE", s[2]), math.pi), 0.5)
    def drawn(path, colour="sRGB"): im = bpy.data.images.load(path); im.colorspace_settings.name = colour; t = q.n("TexImage", {0: q.n("CombineXYZ", {0: u, 1: v}).outputs[0]}, image=im); t.interpolation = "Cubic"; return t.outputs[0]
    ground = drawn(f"{WORK}/day.jpg" if finer else EARTH); g = q.n("SeparateColor", {0: ground}).outputs; sea = q.step(q.do("SUBTRACT", g[2], g[0]), 0.0, 0.03); ground = q.mix(1.0, ground, q.mix(q.noise(90, 10, 0.7, o), (0.25, 0.25, 0.25), (0.75, 0.73, 0.70)), "MULTIPLY"); ground = q.mix(sea, ground, q.mix(q.noise(7, 6, 0.6, o), (0.0025, 0.014, 0.045), (0.006, 0.030, 0.078)))
    if finer: thick = q.n("SeparateColor", {0: drawn(f"{WORK}/clouds.png", "Non-Color")}).outputs[0]; cl = q.do("ADD", thick, q.do("MULTIPLY", q.do("SUBTRACT", q.noise(110, 12, 0.68, o, 0.3), 0.5), q.do("MULTIPLY_ADD", thick, 1.0, 0.5))); cloud = q.step(cl, 0.22, 0.95)
    else: warp = q.n("VectorMath", {0: o, 1: q.n("VectorMath", {0: q.n("TexNoise", {"Vector": o, "Scale": 5.0, "Detail": 5}).outputs[1], 1: (0.16,) * 3}, operation="MULTIPLY").outputs[0]}, operation="ADD").outputs[0]; cl = q.do("ADD", q.do("MULTIPLY", q.step(q.noise(4.2, 5, 0.55, warp, 0.5), 0.44, 0.66), 0.42), q.do("ADD", q.do("MULTIPLY", q.noise(30, 15, 0.62, warp, 0.25), 0.75), q.do("MULTIPLY", q.noise(170, 9, 0.62, o), 0.30))); cloud = q.do("POWER", q.step(cl, 0.80, 1.06), 1.5)
    col = q.mix(q.do("MULTIPLY", cloud, 0.95), ground, (0.84, 0.86, 0.89)); ro = q.do("SUBTRACT", 0.92, q.do("MULTIPLY", sea, q.do("MULTIPLY", q.do("SUBTRACT", 1.0, cloud), 0.45))); ball(R, q.end(q.metal(Base_Color=col, Roughness=ro, Normal=q.n("Bump", {"Height": cl, "Distance": 900.0, "Strength": 0.5}).outputs[0])))
    q = N("air"); k = 1.014; f = q.face(); rim = math.sqrt(1 - 1 / k ** 2); outside = q.do("POWER", q.step(f, 0.0, rim * 1.02), 3.2); inside = q.do("POWER", q.do("DIVIDE", rim, q.do("MAXIMUM", f, rim)), 1.8); a = q.do("MULTIPLY", outside, inside); day = q.step(q.n("VectorMath", {0: q.n("NewGeometry").outputs["Normal"], 1: tuple(sun)}, operation="DOT_PRODUCT").outputs["Value"], -0.12, 0.35); a = q.do("MULTIPLY", q.do("MULTIPLY", a, day), q.do("SUBTRACT", 1.0, q.n("NewGeometry").outputs["Backfacing"])); col = q.mix(q.step(f, 0.0, rim * 1.6), (glow[0] * 0.55, glow[1] * 0.75, glow[2]), glow)
    e = ball(R * k, q.end(q.n("AddShader", {0: q.n("BsdfTransparent").outputs[0], 1: q.n("Emission", {0: col, 1: q.do("MULTIPLY", a, 0.62)}).outputs[0]}))); e.visible_shadow = e.visible_diffuse = e.visible_glossy = False
def camera(at, to, lens, tilt=0.0, soft=None):
    d = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", d); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; d.lens = lens; d.clip_start = 0.05; d.clip_end = 5e6; o.location = at; q = (Vector(at) - Vector(to)).to_track_quat("Z", "Y"); o.rotation_euler = (q.to_matrix() @ Matrix.Rotation(math.radians(tilt), 3, "Z")).to_euler()
    if soft: d.dof.use_dof = True; d.dof.focus_distance = (Vector(at) - Vector(soft[0])).length; d.dof.aperture_fstop = soft[1]
    return o
def shoot(out, light_=1.0, bloom=0.10, stars=1.0, seed=3):
    s = bpy.context.scene; s.render.filepath = f"{out}.exr"; bpy.ops.render.render(write_still=True); develop(f"{out}.exr", out, light_, bloom, stars, seed)
def develop(exr, out, light_=1.0, bloom=0.10, stars=1.0, seed=3):
    from PIL import Image; from scipy.ndimage import gaussian_filter, zoom
    im = bpy.data.images.load(exr); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1]; c, al = a[..., :3].copy(), np.clip(a[..., 3:], 0, 1); bpy.data.images.remove(im)
    r = np.random.default_rng(seed); sky = np.zeros((h, w, 3), np.float32); n = int(w * h / 1500 * stars)
    for _ in range(n): x, y = r.random() * (w - 2), r.random() * (h - 2); b = 0.05 * r.pareto(1.6) + 0.02; b = min(b, 1.6); t = r.random(); sky[int(y), int(x)] += b * np.array([1, 0.86 + 0.1 * t, 0.7 + 0.45 * t])
    sky = gaussian_filter(sky, (0.55 * w / 1600, 0.55 * w / 1600, 0)) * 2.2; c += sky * (1 - al); c *= light_
    q = c[: h // 4 * 4, : w // 4 * 4].reshape(h // 4, 4, w // 4, 4, 3).mean((1, 3)); q = np.minimum(q, 30); k = w / 1600
    g = sum(m * gaussian_filter(np.maximum(q - 0.75, 0), (z * k, z * k, 0)) for z, m in ((2.5, 0.8), (9, 0.5), (32, 0.45))); g = zoom(g, (h / g.shape[0], w / g.shape[1], 1), order=1)[:h, :w]; c = c + g * bloom * 3
    x = np.maximum(c, 0) * 0.92; x = np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1); x = np.where(x < 0.0031308, 12.92 * x, 1.055 * x ** (1 / 2.4) - 0.055); yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]; x *= (1 - 0.13 * (xx ** 2 + yy ** 2))[..., None]; x += r.normal(0, 0.007, (h, w, 1)); Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).save(out, quality=94)
