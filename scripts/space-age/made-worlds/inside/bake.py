# Open Historia — made worlds: lays the light into the insides of houses, with Blender's path tracer (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 bake.py <people> <shop> <folder> [--look <file.png> <eye> <to>] [--samples n]      needs: pip install bpy numpy pillow
# `--panes`: only what a passer-by sees from the front, anew.
# Without --look it writes <shop>.bin, its picture of light, what a passer-by sees of it from the front with how deep it is, and what smooth things in it mirror.
import importlib
import json
import os
import sys
import numpy as np
import bpy
from PIL import Image
import art
import grain
from clay import ART, CLEAR, GLOW, HOLO, MATS, lin
from squeeze import squeeze

HERE = os.path.dirname(os.path.abspath(__file__))
B = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1)


def scene(samples, w, h):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 4; s.cycles.glossy_bounces = 3; s.cycles.transparent_max_bounces = 12; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.cycles.sample_clamp_indirect = 4; s.render.resolution_x, s.render.resolution_y = w, h; s.render.resolution_percentage = 100; s.view_settings.view_transform = "Standard"; s.world = bpy.data.worlds.new("w"); s.world.use_nodes = True; return s


def material(name, how, sheet):
    """One of the few ways things are drawn, with the colour of its points or of the painted sheet."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N = t.nodes.new; L = t.links.new; out = N("ShaderNodeOutputMaterial"); dye = N("ShaderNodeAttribute"); dye.attribute_name = "dye"; much = N("ShaderNodeAttribute"); much.attribute_name = "how"; part = N("ShaderNodeSeparateColor"); L(much.outputs["Color"], part.inputs[0]); colour = dye.outputs["Color"]; metal = part.outputs[1]
    if how in (ART, ART + 10):
        uv = N("ShaderNodeUVMap"); uv.uv_map = "uv"; p = N("ShaderNodeTexImage"); p.image = sheet; L(uv.outputs[0], p.inputs[0]); mul = N("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.inputs[0].default_value = 1; L(p.outputs[0], mul.inputs[6]); L(colour, mul.inputs[7]); colour = mul.outputs[2]; inv = N("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1; L(p.outputs[1], inv.inputs[1]); metal = inv.outputs[0]
    if how == GLOW:
        # (`line`: a light so close to a wall that it would lie on it in rags: there it gives only a little of its own.)
        see = N("ShaderNodeLightPath"); own = N("ShaderNodeMath"); own.operation = "MAXIMUM"; L(see.outputs[0], own.inputs[0]); L(part.outputs[0], own.inputs[1]); dim = N("ShaderNodeVectorMath"); dim.operation = "SCALE"; L(colour, dim.inputs[0]); L(own.outputs[0], dim.inputs["Scale"]); colour = dim.outputs[0]
    if how in (GLOW, ART + 10): e = N("ShaderNodeEmission"); L(colour, e.inputs[0]); e.inputs[1].default_value = 1; L(e.outputs[0], out.inputs[0]); return m
    if how == HOLO: e = N("ShaderNodeEmission"); L(colour, e.inputs[0]); e.inputs[1].default_value = .10; c = N("ShaderNodeBsdfTransparent"); add = N("ShaderNodeAddShader"); L(e.outputs[0], add.inputs[0]); L(c.outputs[0], add.inputs[1]); L(add.outputs[0], out.inputs[0]); return m
    if how == CLEAR:
        g = N("ShaderNodeBsdfGlossy"); g.inputs["Roughness"].default_value = .04; c = N("ShaderNodeBsdfTransparent"); mix = N("ShaderNodeMixShader"); f = N("ShaderNodeFresnel"); f.inputs[0].default_value = 1.35; path = N("ShaderNodeLightPath"); k = N("ShaderNodeMath"); k.operation = "MULTIPLY"; L(f.outputs[0], k.inputs[0]); L(path.outputs[0], k.inputs[1]); L(k.outputs[0], mix.inputs[0]); L(c.outputs[0], mix.inputs[1]); L(g.outputs[0], mix.inputs[2]); L(mix.outputs[0], out.inputs[0]); return m
    b = N("ShaderNodeBsdfPrincipled"); L(colour, b.inputs["Base Color"]); L(part.outputs[0], b.inputs["Roughness"]); L(metal, b.inputs["Metallic"]); own = N("ShaderNodeAttribute"); own.attribute_name = "own"; L(own.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1; L(b.outputs[0], out.inputs[0]); return m


def mesh(name, j, mat):
    p, t = B(j["p"]), j["t"]; me = bpy.data.meshes.new(name); me.vertices.add(len(p)); me.vertices.foreach_set("co", p.astype("f").ravel()); me.loops.add(len(t) * 3); me.loops.foreach_set("vertex_index", t.astype("i").ravel()); me.polygons.add(len(t)); me.polygons.foreach_set("loop_start", np.arange(0, len(t) * 3, 3, dtype="i")); me.polygons.foreach_set("use_smooth", np.ones(len(t), bool)); me.update()
    for key, v in (("uv", np.stack([j["uv"][:, 0], 1 - j["uv"][:, 1]], 1)), ("lm", np.stack([j["lm"][:, 0], 1 - j["lm"][:, 1]], 1))): me.uv_layers.new(name=key).data.foreach_set("uv", v[t.ravel()].astype("f").ravel())
    one = np.ones((len(p), 1)); me.attributes.new("dye", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.hstack([j["dye"], one]).astype("f").ravel()); me.attributes.new("how", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.hstack([j["how"][:, :3], one]).astype("f").ravel()); me.attributes.new("own", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.hstack([j["own"], one]).astype("f").ravel()); me.normals_split_custom_set_from_vertices(B(j["n"]).astype("f")); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(mat); return o


def groups(clay, sheet):
    """The sheets by part, by how they are drawn, and large ones apart from small ones, as each gets its light in its own way: {(part, how, small): (object, lists of points)}."""
    mats = {how: material(f"m{how}", how, sheet) for how in (0, GLOW, ART, ART + 10, CLEAR, HOLO)}; made = {}
    for part in ("room", "front", "street"):
        for how in mats:
            for small in (False, True):
                j = clay.joined(lambda s: s["part"] == part and (MATS[s["mat"]][4] + (10 if s["mat"] == "screen" else 0)) == how and ("lm" not in s) == small)
                if j: made[(part, how, small)] = (mesh(f"{part}{how}{int(small)}", j, mats[how]), j)
    return made


def light(shop, front_strength=1.0):
    for n, l in enumerate(shop["lamps"]):
        d = bpy.data.lights.new(f"l{n}", "POINT"); d.energy = l["power"]; c = l.get("colour", "#ffe4c2"); d.color = lin(c) if isinstance(c, str) else c; d.shadow_soft_size = l.get("size", .12); o = bpy.data.objects.new(d.name, d); o.location = B(np.array([l["at"]]) * [-1, 1, 1])[0]; bpy.context.collection.objects.link(o)


def eye(at, to, lens=None, fov=60):
    from mathutils import Vector
    c = bpy.data.cameras.new("eye"); o = bpy.data.objects.new("eye", c); bpy.context.collection.objects.link(o); a, b = (Vector(B(np.array([v], float) * [-1, 1, 1])[0]) for v in (at, to)); o.location = a; o.rotation_euler = (b - a).to_track_quat("-Z", "Y").to_euler(); c.lens_unit = "FOV"; c.angle = np.radians(fov); c.clip_start = .02; bpy.context.scene.camera = o; return o


def sheet_of(path):
    if not os.path.exists(path): art.make(path)
    i = bpy.data.images.load(path); i.alpha_mode = "CHANNEL_PACKED"; return i


def pixels(i): w, h = i.size; a = np.empty(w * h * 4, "f"); i.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1]


def picture(folder, w, h, samples, plain=False):
    """What the eye sees, as light."""
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = w, h; s.cycles.samples = samples; s.cycles.use_denoising = not plain; s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "32"; s.view_settings.view_transform = "Raw"; f = os.path.join(folder, "look.exr"); s.render.filepath = f; bpy.ops.render.render(write_still=True); i = bpy.data.images.load(f); a = pixels(i).copy(); bpy.data.images.remove(i); os.remove(f); return a[..., :3]


def depth_of():
    """In place of all that something is made of: how far in it lies, as light."""
    far = bpy.data.materials.new("far"); far.use_nodes = True; t = far.node_tree; t.nodes.clear(); g = t.nodes.new("ShaderNodeNewGeometry"); q = t.nodes.new("ShaderNodeSeparateXYZ"); t.links.new(g.outputs["Position"], q.inputs[0]); m = t.nodes.new("ShaderNodeMath"); m.operation = "MULTIPLY"; m.inputs[1].default_value = -1; t.links.new(q.outputs[1], m.inputs[0]); em = t.nodes.new("ShaderNodeEmission"); t.links.new(m.outputs[0], em.inputs[0]); o = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(em.outputs[0], o.inputs[0]); return far


def baked(made, picture_, size, samples):
    """Light on everything: into the picture for large sheets, into the points for small ones."""
    s = bpy.context.scene; s.cycles.samples = samples; s.render.bake.use_pass_color = False; s.render.bake.use_pass_direct = s.render.bake.use_pass_indirect = True; s.render.bake.margin = 3; s.render.bake.margin_type = "EXTEND"; points = {}
    for large in (True, False):
        bpy.ops.object.select_all(action="DESELECT"); some = [(key, o, j) for key, (o, j) in made.items() if key[0] != "street" and key[1] in (0, ART) and key[2] != large]
        for key, o, j in some:
            o.select_set(True); bpy.context.view_layer.objects.active = o
            if large: o.data.uv_layers.active = o.data.uv_layers["lm"]
            else: a = o.data.color_attributes.get("light") or o.data.color_attributes.new("light", "FLOAT_COLOR", "POINT"); o.data.color_attributes.active_color = a
        if large:
            for m in bpy.data.materials: n = m.node_tree.nodes.get("onto") or m.node_tree.nodes.new("ShaderNodeTexImage"); n.name = "onto"; n.image = picture_; m.node_tree.nodes.active = n
        s.render.bake.target = "IMAGE_TEXTURES" if large else "VERTEX_COLORS"; bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="IMAGE_TEXTURES" if large else "VERTEX_COLORS")
        if not large:
            for key, o, j in some: a = np.empty(len(j["p"]) * 4, "f"); o.data.color_attributes["light"].data.foreach_get("color", a); points[key] = a.reshape(-1, 4)[:, :3].copy()
    return pixels(picture_)[..., :3].copy(), points


def calmed(picture_, clay, size):
    """Takes the grain out of baked light: every sheet by itself, near dots that are nearly as bright flow together, in three steps, each twice as wide."""
    good = grain.cleaned(picture_); out = picture_.copy() if good is None else good; own = np.zeros((size, size), int)
    if good is None: print("no denoiser here (pip install oidn): the light keeps more of its grain")
    for n, s in enumerate((s for s in clay.sheets if "lm" in s), 1): x0, y0 = np.floor(s["lm"].min(0) * size).astype(int); x1, y1 = np.ceil(s["lm"].max(0) * size).astype(int); own[y0:y1, x0:x1] = n
    for step in (1, 2, 4, 2, 1) if good is None else ():
        lum = out.mean(2); sum_, all_ = out * 1.0, np.ones((size, size))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if not (dx or dy): continue
                q = np.roll(out, (dy * step, dx * step), (0, 1)); l = q.mean(2); same = np.roll(own, (dy * step, dx * step), (0, 1)) == own; w = same * np.exp(-np.abs(np.log((l + .02) / (lum + .02))) / (.9 if step == 1 else .45)) * (.7 if dx and dy else 1); sum_ += q * w[..., None]; all_ += w
        out = sum_ / all_[..., None]
    # (Its colour changes more slowly than how bright it is: that flows together from further off.)
    lum = out.mean(2); tone = out / (lum[..., None] + 1e-4)
    for step in (1, 2, 4, 8, 4, 2) if good is None else ():
        sum_, all_ = tone * lum[..., None], lum * 1.0
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): w = (np.roll(own, (dy * step, dx * step), (0, 1)) == own) * np.roll(lum, (dy * step, dx * step), (0, 1)); sum_ += np.roll(tone, (dy * step, dx * step), (0, 1)) * w[..., None]; all_ += w
        tone = sum_ / np.maximum(all_, 1e-6)[..., None]
    out = tone * lum[..., None]
    # (A sheet's own edge goes on around it, so that nothing dark comes in from outside.)
    for _ in range(2):
        bare = own == 0
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): o = np.roll(own, (dy, dx), (0, 1)); take = bare & (o > 0) & (own == 0); out[take] = np.roll(out, (dy, dx), (0, 1))[take]; own = np.where(take, o, own)
    return out


def evened(light, j, times=1):
    """The same for light that sits in the points: each takes half of what those have that it is joined to. `times`: again and again, for smooth things with many points close together."""
    a = np.concatenate([j["t"][:, [0, 1]], j["t"][:, [1, 2]], j["t"][:, [2, 0]]]); a = np.concatenate([a, a[:, ::-1]])
    for _ in range(times): sum_ = np.zeros_like(light); many = np.zeros(len(light)); np.add.at(sum_, a[:, 0], light[a[:, 1]]); np.add.at(many, a[:, 0], 1); light = np.where(many[:, None] > 0, light * .5 + .5 * sum_ / np.maximum(many, 1)[:, None], light)
    return light


def packed(j, light, day, glow, grain=2048):
    """One list of points as the game reads it: 32 bytes a point. `grain`: so many steps to a metre; the finer, the less far it reaches (2048: 16 metres to each side)."""
    n = len(j["p"]); out = np.zeros(n, dtype=[("p", "<i2", 4), ("n", "i1", 4), ("uv", "<u2", 2), ("dye", "u1", 4), ("how", "u1", 4), ("lm", "<u2", 2), ("light", "u1", 4)]); u8 = lambda v: np.clip(np.round(v * 255), 0, 255).astype("u1"); top = np.maximum(j["dye"].max(1), 1.0) if glow else np.ones(n)
    assert np.abs(j["p"]).max() * grain < 32767, "it reaches too far"; out["p"][:, :3] = np.round(j["p"] * grain); out["p"][:, 3] = j["go"]; out["n"][:, :3] = np.round(j["n"] * 127); uv = j["uv"].copy()
    art_ = (j["how"][:, 4] == ART).all()
    if not art_: uv -= np.floor(uv.min(0))
    assert uv.min() > -1e-3 and uv.max() / (1 if art_ else 32) < 1, "a surface repeats too often"; out["uv"] = np.clip(np.round(uv / (1 if art_ else 32) * 65535), 0, 65535); out["dye"][:, :3] = u8(np.sqrt(np.clip(j["dye"] / top[:, None], 0, 1))); h = j["how"]; out["how"][:, 0] = u8(h[:, 0]); out["how"][:, 1] = u8(h[:, 1]); out["how"][:, 2] = (h[:, 2] + 1 + 32 * h[:, 4]); out["how"][:, 3] = u8(h[:, 3]); out["lm"] = np.where(j["lm"] < 0, 0, np.round(j["lm"] * 65535))
    if light is not None: out["light"][:, :3] = u8(np.sqrt(np.clip(light / RANGE, 0, 1))); out["light"][:, 3] = u8(np.sqrt(np.clip(day, 0, 1)))
    if glow: out["light"][:, 0] = u8(top / 16)
    return out


# (How bright the brightest is; how far off the eye stands for what is seen from the street; how deep it goes; and the two panes it is seen through: how far in, half as wide, how high.)
RANGE, BACK, DEEP, PANE, FACE = 6.0, 7.0, 8.9, (1.94, 4.94, 3.98), (1.35, 5.0, 4.94)
webp = lambda a, f, q=88: Image.fromarray(np.clip(np.round(a * 255), 0, 255).astype("u1")).save(f, quality=q, method=5)


def lit(clay, shop, made, folder, name, samples):
    """Lays the light of its lamps and of the day on all of it, and takes what smooth things mirror."""
    wide = shop.get("sheet", 1024); s = bpy.context.scene; back = s.world.node_tree.nodes["Background"].inputs[1]; lamps = [o for o in bpy.data.objects if o.type == "LIGHT"]; onto = bpy.data.images.new("onto", wide, wide, float_buffer=True, alpha=False); shine = [n for m in bpy.data.materials for n in m.node_tree.nodes if n.type == "EMISSION"]; warm = [n for m in bpy.data.materials for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"]
    for (_p, how, _s), (o, _j) in made.items(): o.hide_render = how == HOLO
    back.default_value = 0; rgb, points = baked(made, onto, wide, samples); rgb = calmed(rgb, clay, wide); points = {key: evened(v, made[key][1], 10 if shop.get("apart") else 1) for key, v in points.items()}; back.default_value = 1; s.world.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1)
    for o in lamps: o.hide_render = True
    for n in shine: n.inputs[1].default_value = 0
    for n in warm: n.inputs["Emission Strength"].default_value = 0
    points = {key: v + made[key][1]["own"] / np.maximum(made[key][1]["dye"], .04) for key, v in points.items()}  # (What a point gives of itself is written down as light that falls on it.)
    day, points2 = baked(made, onto, wide, max(8, samples // 2)); day = calmed(day, clay, wide); back.default_value = 0
    for o in lamps: o.hide_render = False
    for n in shine: n.inputs[1].default_value = 1
    for n in warm: n.inputs["Emission Strength"].default_value = 1
    webp(np.hstack([np.sqrt(np.clip(rgb / RANGE, 0, 1)), np.sqrt(np.clip(day, 0, 1))]), os.path.join(folder, f"{name}-light.webp"), 97)
    # What smooth things mirror: all round, from the middle of the room. A hall has a polished floor one looks along: its picture is finer.
    wide_ = 1024 if shop.get("box", {}).get("near") and shop.get("sheet") else 256
    mid = shop.get("box", {}).get("mid", (0, 1.75, 5.6)); e = eye(mid, (mid[0], mid[1], mid[2] + 4)); e.data.type = "PANO"; e.data.panorama_type = "EQUIRECTANGULAR"; webp(np.sqrt(np.clip(picture(folder, wide_, wide_ // 2, 48) / 8, 0, 1)), os.path.join(folder, f"{name}-round.webp"), 90)
    return rgb, points, day, points2


def everything(clay, shop, made, folder, name, samples, panes=False):
    """Bakes lamps and daylight, takes the pictures, writes them all."""
    if not panes: rgb, points, day, points2 = lit(clay, shop, made, folder, name, samples)
    bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0
    # What one sees of it from the street, and how deep: the room alone (for behind the real front), and with its front (for far off).
    keep = {} if shop.get("apart") else {key: o.data.materials[0] for key, (o, _j) in made.items()}
    far = depth_of()
    # (What moves has no such pane: from afar it is a simple shape of the street's own kit.)
    for label, parts, (z, wide, high) in () if shop.get("apart") else (("seen", ("room",), PANE), ("whole", ("room", "front"), FACE)):
        # (From far off its front has to bring the light of the street along: two wide soft lamps stand in for that.)
        if label == "whole":
            for x in (-3.5, 3.5): d = bpy.data.lights.new("street", "AREA"); d.energy = 420; d.size = 5; d.color = lin("#ffe6cc"); o = bpy.data.objects.new("street", d); bpy.context.collection.objects.link(o); o.location = B(np.array([[-x, 3.4, -5.0]]))[0]; o.rotation_euler = (np.radians(-90), 0, 0); o.visible_camera = o.visible_glossy = False
        e = eye((0, high / 2, z - BACK), (0, high / 2, 9)); e.data.lens_unit = "MILLIMETERS"; e.data.sensor_fit = "HORIZONTAL"; e.data.sensor_width = 36; e.data.lens = 36 * BACK / (2 * wide); w = 768; h = 320; bpy.context.scene.render.pixel_aspect_x, bpy.context.scene.render.pixel_aspect_y = 1, max(1, (high / h) / (2 * wide / w)); bpy.context.scene.render.pixel_aspect_x = max(1, (2 * wide / w) / (high / h))
        for key, (o, _j) in made.items(): o.hide_render = key[0] not in parts; o.data.materials[0] = keep[key]
        seen = picture(folder, w, h, 48)
        for key, (o, _j) in made.items(): o.hide_render = key[0] not in parts or key[1] in (CLEAR, HOLO); o.data.materials[0] = far
        deep = (picture(folder, w, h, 1, True)[..., :1] - z) / DEEP; webp(np.vstack([np.sqrt(np.clip(seen / RANGE, 0, 1)), np.repeat(np.clip(deep, 0, 1), 3, 2)]), os.path.join(folder, f"{name}-{label}.webp"), 96)
    if panes: return
    # The points.
    grain = shop.get("box", {}).get("grain", 2048)
    head, body, at = {"counter": shop["counter"], **({"box": shop["box"]} if "box" in shop else {}), "moves": [[round(v, 4) for v in one] for one in clay.moves], "parts": {}}, [], 0
    for label, want in (("room", lambda k: k[0] == "room" and k[1] not in (CLEAR, HOLO)), ("roomGlass", lambda k: k[0] == "room" and k[1] in (CLEAR, HOLO)), ("front", lambda k: k[0] == "front" and k[1] not in (CLEAR, HOLO)), ("frontGlass", lambda k: k[0] == "front" and k[1] in (CLEAR, HOLO))):
        rows, index, n = [], [], 0
        for key, (_o, j) in made.items():
            if want(key): rows.append(packed(j, points.get(key), points2[key].mean(1) if key in points2 else None, key[1] in (GLOW, ART + 10), grain)); index.append(j["t"] + n); n += len(j["p"])
        if not rows: continue
        v = np.concatenate(rows).tobytes(); i = np.concatenate(index).astype("<u4").tobytes(); head["parts"][label] = [at, n, at + len(v), len(i) // 4]; body += [v, i]; at += len(v) + len(i)
    text = json.dumps(head).encode(); text += b" " * (-len(text) % 4); open(os.path.join(folder, f"{name}.bin"), "wb").write(squeeze(np.array([len(text)], "<u4").tobytes() + text + b"".join(body))); print({k: (v[1], v[3] // 3) for k, v in head["parts"].items()}, round(at / 1e6, 2), "MB")


if __name__ == "__main__":
    people, name, folder = sys.argv[1:4]; more = sys.argv[4:]; opt = lambda key, many=1, other=None: more[more.index(key) + 1:more.index(key) + 1 + many] if key in more else other; own = importlib.import_module(people); os.makedirs(folder, exist_ok=True)
    clay = own.build(name); shop = own.SHOPS[name]; dots = clay.laid(shop.get("sheet", 1024)); samples = int(opt("--samples", 1, ["64"])[0]); s = scene(samples, 1120, 630); sheet = sheet_of(os.path.join(folder, "art.webp")); made = groups(clay, sheet); light(shop); s.world.node_tree.nodes["Background"].inputs[0].default_value = (.10, .22, .25, 1); s.world.node_tree.nodes["Background"].inputs[1].default_value = .5
    print("triangles", sum(len(j["t"]) for _, j in made.values()), "dots a metre", round(dots))
    views = opt("--look", 3); [packed(j, None, None, False, shop.get("box", {}).get("grain", 2048)) for key, (_, j) in made.items() if key[0] != "street"]  # (Whether it can be written down at all, before it is lit.)
    if not views: everything(clay, shop, made, folder, name, samples, "--panes" in more)
    if views:
        s.view_settings.view_transform = "AgX"; s.view_settings.exposure = float(opt("--open", 1, ["0"])[0]); eye([float(v) for v in views[1].split(",")], [float(v) for v in views[2].split(",")], fov=float(opt("--fov", 1, ["70"])[0])); s.render.filepath = views[0]; bpy.ops.render.render(write_still=True)
