"""Draws the sculpted races as film stills with Blender's own light tracing (the `bpy` module). Design only: the game never opens this."""
import json, math, numpy as np, bpy
from panels import SIZE, sheet
BIN = "/tmp/al/bin/"
def read(name):
    raw = open(f"{BIN}{name}.bin", "rb").read(); head = json.loads(raw[:64].decode().strip("\0 ")); m, f = head["many"], head["faces"]; at = 64; out = {}
    for key, n in (("pos", 3), ("nor", 3), ("paint", 4), ("how", 4)): out[key] = np.frombuffer(raw, np.float32, m * n, at).reshape(m, n); at += m * n * 4
    out["ix"] = np.frombuffer(raw, np.uint32, f * 3, at).reshape(f, 3); return out
def mesh(name, parts, looks):
    """One mesh out of baked parts. `looks(kind, edge, paint, how)` gives colour (n,3), metal, rough, glow (n,3), wear (n)."""
    pos, ix, rows, base = [], [], [], 0
    for p in parts:
        d = read(p); pos.append(d["pos"][:, [0, 2, 1]] * [1, -1, 1]); ix.append(d["ix"] + base); base += len(d["pos"]); kind = np.floor(d["how"][:, 3] + 1e-3).astype(int); rows.append(looks(kind, d["how"][:, 3] - kind, d["paint"], d["how"]))
    pos, ix = np.concatenate(pos).astype(np.float32), np.concatenate(ix); me = bpy.data.meshes.new(name); n, f = len(pos), len(ix)
    me.vertices.add(n); me.vertices.foreach_set("co", pos.ravel()); me.loops.add(f * 3); me.loops.foreach_set("vertex_index", ix.ravel().astype(np.int32)); me.polygons.add(f); me.polygons.foreach_set("loop_start", np.arange(0, f * 3, 3, dtype=np.int32)); me.update(); me.polygons.foreach_set("use_smooth", np.ones(f, bool))
    for k, key in enumerate(("tint", "sort", "light", "lines")): a = me.attributes.new(key, "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.concatenate([r[k] for r in rows]).astype(np.float32).ravel())
    return me
class Nodes:
    """Short words for making a material's nodes."""
    def __init__(s, mat): mat.use_nodes = True; s.t = mat.node_tree; s.t.nodes.clear()
    def add(s, kind, props=None, **ins):
        n = s.t.nodes.new(kind)
        for k, v in (props or {}).items(): setattr(n, k, v)
        for k, v in ins.items():
            k = int(k[1:]) if k[0] == "_" and k[1:].isdigit() else k.replace("_", " "); sock = n.inputs[k]
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
            else: sock.default_value = v
        return n
    def m(s, op, a, b=0.0, c=0.0, clamp=False): n = s.t.nodes.new("ShaderNodeMath"); n.operation = op; n.use_clamp = clamp; [s.t.links.new(v, n.inputs[i]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[i], "default_value", v) for i, v in enumerate((a, b, c))]; return n.outputs[0]
    def soft(s, v, a, b): return s.add("ShaderNodeMapRange", {"interpolation_type": "SMOOTHSTEP"}, Value=v, From_Min=a, From_Max=b).outputs[0]
    def mix(s, f, a, b): n = s.t.nodes.new("ShaderNodeMix"); n.data_type = "RGBA"; [s.t.links.new(v, n.inputs[i]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[i], "default_value", v) for i, v in ((0, f), (6, a), (7, b))]; return n.outputs[2]
    def noise(s, at, scale, detail=5, rough=0.6): return s.add("ShaderNodeTexNoise", Vector=at, Scale=scale, Detail=detail, Roughness=rough).outputs[0]
def fogged(N, shader, fog, how=(0.0, 0.0)):
    """Mist worked out from how far away a thing is: `how` is where it begins and how fast it thickens. It lies thicker near the ground."""
    if how[1] == 0: N.add("ShaderNodeOutputMaterial", Surface=shader); return
    far = N.add("ShaderNodeCameraData").outputs["View Distance"]; high = N.add("ShaderNodeSeparateXYZ", Vector=N.add("ShaderNodeNewGeometry").outputs["Position"]).outputs[2]; low = N.m("ADD", 0.55, N.m("MULTIPLY", 1.5, N.m("EXPONENT", N.m("MULTIPLY", high, -1 / 9.0)))); k = N.m("SUBTRACT", 1.0, N.m("EXPONENT", N.m("MULTIPLY", N.m("MULTIPLY", N.m("MAXIMUM", N.m("SUBTRACT", far, how[0]), 0.0), -how[1]), low))); seen = N.add("ShaderNodeLightPath").outputs["Is Camera Ray"]
    air = N.add("ShaderNodeEmission", Color=(*fog, 1), Strength=1.0).outputs[0]; both = N.add("ShaderNodeMixShader", _0=N.m("MULTIPLY", k, seen), _1=shader, _2=air).outputs[0]; N.add("ShaderNodeOutputMaterial", Surface=both)
def panel_picture():
    high, tone, lamp = sheet(); n = high.shape[0]; i = bpy.data.images.new("sheet", n, n, alpha=False, float_buffer=True, is_data=True); i.pixels.foreach_set(np.stack([high * 0.3 + 0.7, tone, lamp, np.ones_like(tone)], -1).astype(np.float32).ravel()); i.update(); return i
def armour(name, fog, how, size=1.0, bare=(0.42, 0.4, 0.38), grain=1.0, coat=0.0, lamps=(5, 3.4, 1.8), chips=0.0):
    """Plate that has seen use: fine panels, bare metal at the rims, dirt where nothing rubs it off, streaks."""
    mat = bpy.data.materials.new(name); N = Nodes(mat); at = N.add("ShaderNodeTexCoord").outputs["Object"]; tint, sort, light = (N.add("ShaderNodeAttribute", {"attribute_name": k}) for k in ("tint", "sort", "light")); so = N.add("ShaderNodeSeparateColor", Color=sort.outputs["Color"]); metal, rough, wear = so.outputs[0], so.outputs[1], so.outputs[2]; open_, plate = tint.outputs["Alpha"], sort.outputs["Alpha"]
    big, fine, dust = N.noise(at, 7 / size, 6), N.noise(at, 60 / size, 6, 0.65), N.noise(at, 260 / size, 3); streak = N.noise(N.add("ShaderNodeMapping", Vector=at, Scale=(1, 1, 0.07)).outputs[0], 55 / size, 5)
    # The panels, from their sheet.
    ln = N.add("ShaderNodeSeparateColor", Color=N.add("ShaderNodeAttribute", {"attribute_name": "lines"}).outputs["Color"]); has = N.m("MULTIPLY", N.soft(ln.outputs[2], 0.9, 1.0), plate); uv = N.add("ShaderNodeCombineXYZ", X=N.m("DIVIDE", ln.outputs[0], SIZE), Y=N.m("DIVIDE", ln.outputs[1], SIZE)).outputs[0]; pic = bpy.data.images.get("sheet") or panel_picture(); px = N.add("ShaderNodeSeparateColor", Color=N.add("ShaderNodeTexImage", {"image": pic, "interpolation": "Linear"}, Vector=uv).outputs[0]); cell = N.m("ADD", 0.5, N.m("MULTIPLY", N.m("SUBTRACT", px.outputs[1], 0.5), has)); deep = N.m("MULTIPLY", N.m("SUBTRACT", px.outputs[0], 0.7), has); lines = N.m("MULTIPLY", N.soft(px.outputs[0], 0.6, 0.35), has); small = N.m("MULTIPLY", px.outputs[2], has)
    rub = N.m("MULTIPLY", N.soft(wear, 0.30, 0.02), N.soft(N.m("ADD", fine, N.m("MULTIPLY", big, 0.6)), 0.70, 0.93)); scr = N.m("MULTIPLY", N.soft(fine, 0.64, 0.72), N.soft(big, 0.5, 0.68)); rub = N.m("MAXIMUM", rub, N.m("MULTIPLY", scr, 0.35)); rub = N.m("MULTIPLY", rub, N.m("MULTIPLY", N.m("MAXIMUM", metal, chips), grain))
    c = N.add("ShaderNodeVectorMath", {"operation": "SCALE"}, _0=tint.outputs["Color"], Scale=N.m("ADD", 0.88, N.m("MULTIPLY", cell, 0.24))).outputs[0]; shade = N.m("ADD", 0.55, N.m("ADD", N.m("MULTIPLY", big, 0.5), N.m("MULTIPLY", streak, 0.4))); c = N.add("ShaderNodeVectorMath", {"operation": "SCALE"}, _0=c, Scale=N.m("MULTIPLY", shade, N.m("SUBTRACT", 1.0, N.m("MULTIPLY", lines, 0.55)))).outputs[0]; c = N.mix(rub, c, (*bare, 1))
    dirt = N.m("MULTIPLY", N.soft(open_, 0.75, 0.25), 0.8); c = N.mix(dirt, c, (0.012, 0.0105, 0.009, 1)); r = N.m("ADD", rough, N.m("ADD", N.m("MULTIPLY", N.m("SUBTRACT", fine, 0.5), 0.28), N.m("ADD", N.m("MULTIPLY", N.m("SUBTRACT", cell, 0.5), N.m("MULTIPLY", has, 0.16)), N.m("MULTIPLY", N.m("SUBTRACT", streak, 0.5), 0.35))), clamp=False); r = N.m("MINIMUM", N.m("MAXIMUM", N.m("ADD", r, N.m("MULTIPLY", dirt, 0.4)), 0.06), 0.95)
    high = N.m("ADD", N.m("MULTIPLY", deep, 3.3), N.m("ADD", 0.0, N.m("ADD", N.m("MULTIPLY", dust, 0.10 * grain), N.m("MULTIPLY", fine, 0.22 * grain)))); bump = N.add("ShaderNodeBump", Strength=0.55, Distance=0.0015 * size, Height=high).outputs[0]
    s = N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Metallic=N.m("MULTIPLY", metal, N.m("SUBTRACT", 1.0, N.m("MULTIPLY", dirt, 0.7))), Roughness=r, Normal=bump, Coat_Weight=coat, Coat_Roughness=0.12, Emission_Color=N.add("ShaderNodeVectorMath", {"operation": "ADD"}, _0=light.outputs["Color"], _1=N.add("ShaderNodeVectorMath", {"operation": "SCALE"}, _0=lamps, Scale=small).outputs[0]).outputs[0], Emission_Strength=1.0).outputs[0]; fogged(N, s, fog, how); return mat
def plain(name, colour, fog, how, rough=0.6, metal=0.0, glow=None):
    mat = bpy.data.materials.new(name); N = Nodes(mat); s = N.add("ShaderNodeBsdfPrincipled", Base_Color=(*colour, 1), Roughness=rough, Metallic=metal, **({"Emission_Color": (*glow, 1), "Emission_Strength": 1.0} if glow else {})).outputs[0]; fogged(N, s, fog, how); return mat
def nod(me, at, wide, pivot, angle):
    """The head bent forward by `angle` degrees; what stands round it at more than `wide` stays."""
    n = len(me.vertices); v = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", v); v = v.reshape(n, 3); y, z = -v[:, 1] - pivot[0], v[:, 2] - pivot[1]; k = np.clip((v[:, 2] - at) / 0.05, 0, 1) * (np.hypot(v[:, 0], y) < wide) * (y > -0.112) * math.radians(angle); v[:, 1] = -(pivot[0] + y * np.cos(k) + z * np.sin(k)); v[:, 2] = pivot[1] + z * np.cos(k) - y * np.sin(k); me.vertices.foreach_set("co", v.ravel()); me.update()
def longer(me, at, by):
    """Longer legs: everything under `at` is drawn out."""
    n = len(me.vertices); v = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", v); v = v.reshape(n, 3); z = v[:, 2]; v[:, 2] = np.where(z < at, z * by, z + at * (by - 1)); me.vertices.foreach_set("co", v.ravel()); me.update()
def put(name, me, mat, at=(0, 0, 0), turn=0, size=1.0):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (0, 0, turn); o.scale = (size,) * 3
    if mat and not me.materials: me.materials.append(mat)
    return o
def lamp(kind, at, to, much, tint, size=1.0, seen=False):
    from mathutils import Vector
    l = bpy.data.lights.new("lamp", kind); l.energy = much; l.color = tint
    if kind == "AREA": l.size = size
    if kind == "SUN": l.angle = size
    o = bpy.data.objects.new("lamp", l); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = seen; return o
def begin(w, h, much=64):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; c = s.cycles; c.samples = much; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 4; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False; s.render.resolution_x, s.render.resolution_y = w, h; s.view_settings.view_transform = "Raw"; s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "16"; s.world = bpy.data.worlds.new("world"); s.render.use_persistent_data = True; return s
def sky(rows, turn=0.0, clouds=0.0, sun=None):
    """The sky: colours by height [(height -1 to 1, rgb)], with cloud, and a glow where the sun stands."""
    w = bpy.context.scene.world; N = Nodes(w); d = N.add("ShaderNodeTexCoord").outputs["Generated"]; z = N.add("ShaderNodeSeparateXYZ", Vector=d).outputs[2]; n = N.noise(N.add("ShaderNodeMapping", Vector=d, Scale=(1, 1, 3.4)).outputs[0], 2.4, 8, 0.58); ramp = N.add("ShaderNodeValToRGB", Fac=N.m("ADD", N.m("ADD", N.m("MULTIPLY", z, 0.5), 0.5), N.m("MULTIPLY", N.m("SUBTRACT", n, 0.5), 0.10 * clouds))); e = ramp.color_ramp.elements
    while len(e) < len(rows): e.new(0.5)
    for one, (at, c) in zip(e, rows): one.position = at * 0.5 + 0.5; one.color = (*c, 1)
    c = ramp.outputs[0]
    if clouds: c = N.add("ShaderNodeVectorMath", {"operation": "SCALE"}, _0=c, Scale=N.m("ADD", 1 - 0.55 * clouds, N.m("MULTIPLY", N.soft(n, 0.35, 0.7), 1.1 * clouds))).outputs[0]
    if sun: way, colour, tight = sun; l = math.sqrt(sum(v * v for v in way)); dot = N.add("ShaderNodeVectorMath", {"operation": "DOT_PRODUCT"}, _0=d, _1=tuple(v / l for v in way)).outputs["Value"]; k = N.m("POWER", N.m("MAXIMUM", dot, 0.0), tight); c = N.add("ShaderNodeVectorMath", {"operation": "ADD"}, _0=c, _1=N.add("ShaderNodeVectorMath", {"operation": "SCALE"}, _0=colour, Scale=k).outputs[0]).outputs[0]
    N.add("ShaderNodeOutputWorld", Surface=N.add("ShaderNodeBackground", Color=c).outputs[0])
def camera(at, to, lens, focus=None, stop=None, roll=0.0):
    from mathutils import Vector
    c = bpy.data.cameras.new("c"); c.lens = lens; c.clip_end = 5000; o = bpy.data.objects.new("c", c); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.camera = o
    if stop: c.dof.use_dof = True; c.dof.focus_distance = focus; c.dof.aperture_fstop = stop
def shoot(out, much=1.0, bloom=0.10, grade=((1, 1, 1), (1, 1, 1)), grain=0.012, dark=0.25, crush=0.0):
    """Renders, then does what a lens and a film would: glow round bright things, a soft shoulder, darker corners, grain."""
    from PIL import Image; from scipy.ndimage import gaussian_filter, zoom
    s = bpy.context.scene; s.render.filepath = "/tmp/al/out/raw.exr" if not out else out.rsplit(".", 1)[0] + ".exr"; bpy.ops.render.render(write_still=True); i = bpy.data.images.load(s.render.filepath); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3] * much; small = a[: h // 4 * 4, : w // 4 * 4].reshape(h // 4, 4, w // 4, 4, 3).mean((1, 3)); glow = np.zeros_like(small); hot = np.maximum(small - 0.8, 0)
    for r, k in ((w / 700, 0.5), (w / 200, 0.3), (w / 60, 0.2)): glow += k * gaussian_filter(hot, (r, r, 0))
    glow = np.stack([zoom(glow[..., c], (h / glow.shape[0], w / glow.shape[1]), order=1) for c in range(3)], -1); a = a + glow * bloom * 6; yy, xx = np.mgrid[0:h, 0:w]; q = ((xx / w - 0.5) ** 2 + ((yy / h - 0.5) * 0.9) ** 2) * 2; a = a * (1 - dark * q)[..., None]
    a = (a * (2.51 * a + 0.03)) / (a * (2.43 * a + 0.59) + 0.14); a = np.clip(a, 0, 1) ** (1 / 2.2); lum = a.mean(-1, keepdims=True); lo, hi = np.array(grade[0]), np.array(grade[1]); a = a * (lo * (1 - lum) + hi * lum); a = np.clip((a - crush) / (1 - crush), 0, 1); a = a + np.random.default_rng(1).normal(0, grain, (h, w, 1)); Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(out, quality=93); print(out, w, h, flush=True)
