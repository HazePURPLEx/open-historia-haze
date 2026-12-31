# Open Historia — made worlds: draws a place with bounced light, or works that light out for the game, with Blender's path tracer (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python bake.py look <out.png> [--samples n] [--eye x,y,z] [--to x,y,z] [--fov degrees across] [--size w,h] [--region x0,x1,y0,y1]      needs: pip install bpy numpy pillow scipy
# python bake.py lay <folder> [--samples n]      writes street.bin (and laid.npz, the light alone; `pack <folder>` makes street.bin out of that again)
# --rooms only|without: see below. The runs one after the other: `lay <folder> --rooms only`, then `--rooms without`, which also packs both.
# --of <module>: another place than the street of the Liss, e.g. --of ../../london/stretch (docs/integration/worlds/new-city.md says what such a module has: street(), GROUNDS, LAMPS, WATER, and as it needs them AS, SKY, more()).
import gzip
import json
import os
import warnings
import sys
import time
import numpy as np
import bpy
from mathutils import Vector
import clay

warnings.filterwarnings("ignore"); T0 = time.time(); say = lambda *a: print(f"[{time.time() - T0:.0f} s]", *a, flush=True)
arg = lambda name, or_: next((sys.argv[i + 1] for i, a in enumerate(sys.argv) if a == "--" + name), or_); nums = lambda s: [float(v) for v in s.split(",")]
which = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), arg("of", "street"))); sys.path.insert(0, os.path.dirname(which)); street = __import__(os.path.basename(which)); SKY = getattr(street, "SKY", None)


def dusk(w, h, way=24.):
    """The sky of src/Game/Space/made/dusk.js without its clouds, as one picture all round. Blender's middle of the picture looks to +x... so the ways are given by its own mapping."""
    if SKY: e = np.maximum(np.sin(((np.arange(h) + .5) / h - .5) * np.pi), 0)[:, None, None]; over, low = (np.array(c) for c in SKY[:2]); return np.broadcast_to(over + (low - over) * np.exp(-e * 5.), (h, w, 3)).copy()
    v, u = np.meshgrid((np.arange(h) + .5) / h, (np.arange(w) + .5) / w, indexing="ij"); e = (v - .5) * np.pi; a = -(u - .5) * 2 * np.pi; x, y, z = np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e)  # (row 0 is the lowest)
    s = np.array([np.sin(np.radians(way)), np.cos(np.radians(way))]); l = np.maximum(np.hypot(x, y), 1e-5); near = ((x * s[0] + y * s[1]) / l * .5 + .5) ** 2.4; up = np.maximum(z, 0); top = clay.lin("#0d458c"); c = np.broadcast_to(top, (h, w, 3)).copy(); mix = lambda c, d, k: c + (np.array(d) - c) * k[..., None]
    c = mix(c, (.10, .20, .41), np.exp(-up * 6.) * (.32 + .30 * near)); c = mix(c, (.74, .34, .34), np.exp(-up * 17.) * (.03 + .72 * near)); c = mix(c, (1.15, .52, .24), np.exp(-up * 21) * (.03 + .92 * near)); c = c * .55 + (c * [.2126, .7152, .0722]).sum(-1, keepdims=True) * np.array([.45, .45, .47]); c[z < 0] = c[z < 0] * .25 + np.array([.004, .05, .06]); return c


def scene(samples):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; c = s.cycles; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.max_bounces = 6; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.transparent_max_bounces = 10; c.transmission_bounces = 3; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 0; s.view_settings.view_transform = "Raw"; s.render.threads_mode = "FIXED"; s.render.threads = 4
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; t = w.node_tree; [t.nodes.remove(q) for q in list(t.nodes)]; img = bpy.data.images.new("sky", 512, 256, float_buffer=True, alpha=True); a = np.ones((256, 512, 4), "f"); a[..., :3] = dusk(512, 256); img.colorspace_settings.name = "Non-Color"; img.pixels.foreach_set(a.ravel()); img.update(); img.pack(); n = t.nodes.new("ShaderNodeTexEnvironment"); n.image = img; b = t.nodes.new("ShaderNodeBackground"); o = t.nodes.new("ShaderNodeOutputWorld"); t.links.new(n.outputs[0], b.inputs[0]); t.links.new(b.outputs[0], o.inputs[0]); o.is_active_output = True; return s


def material(kind):
    m = bpy.data.materials.new(f"m{kind}"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N, L = t.nodes.new, t.links.new; out = N("ShaderNodeOutputMaterial"); at = lambda name: (lambda a: (setattr(a, "attribute_name", name), a)[1])(N("ShaderNodeAttribute")); dye, glow, rough = at("dye"), at("glow"), at("rough")
    if kind == clay.GLASS:
        g = N("ShaderNodeBsdfGlossy"); g.inputs["Roughness"].default_value = .03; c = N("ShaderNodeBsdfTransparent"); c.inputs[0].default_value = (.93, .98, .98, 1); x = N("ShaderNodeMixShader"); f = N("ShaderNodeFresnel"); f.inputs[0].default_value = 1.4; p = N("ShaderNodeLightPath"); k = N("ShaderNodeMath"); k.operation = "MULTIPLY"; L(f.outputs[0], k.inputs[0]); L(p.outputs["Is Camera Ray"], k.inputs[1]); L(k.outputs[0], x.inputs[0]); L(c.outputs[0], x.inputs[1]); L(g.outputs[0], x.inputs[2]); L(x.outputs[0], out.inputs[0]); return m
    b = N("ShaderNodeBsdfPrincipled"); L(dye.outputs[0], b.inputs["Base Color"]); L(rough.outputs[2], b.inputs["Roughness"]); L(glow.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1; b.inputs["Metallic"].default_value = 1. if kind == clay.GOLD else .85 if kind == clay.STEEL else 0
    if kind == clay.PANES:
        # (Only for a look: windows in rows, every third lit.)
        uv = N("ShaderNodeUVMap"); uv.uv_map = "uv"; k = N("ShaderNodeTexBrick"); k.offset = 0; k.inputs["Scale"].default_value = 1; k.inputs["Mortar Size"].default_value = .06; k.inputs["Brick Width"].default_value = 2.2; k.inputs["Row Height"].default_value = 3.4; k.inputs["Color1"].default_value = (.0, .0, .0, 1); k.inputs["Color2"].default_value = (1, 1, 1, 1); k.inputs["Mortar"].default_value = (.0, .0, .0, 1); L(uv.outputs[0], k.inputs[0]); r = N("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .72; r.color_ramp.elements[1].position = .95; r.color_ramp.elements[0].color = (.0, .02, .03, 1); r.color_ramp.elements[1].color = (1.1, .62, .26, 1); L(k.outputs[0], r.inputs[0]); add = N("ShaderNodeMix"); add.data_type = "RGBA"; add.blend_type = "ADD"; add.inputs[0].default_value = 1; L(r.outputs[0], add.inputs[6]); L(glow.outputs[0], add.inputs[7]); L(add.outputs[2], b.inputs["Emission Color"]); b.inputs["Base Color"].default_value = (.03, .09, .13, 1); [t.links.remove(l) for l in list(b.inputs["Base Color"].links)]; b.inputs["Roughness"].default_value = .06; b.inputs["Specular IOR Level"].default_value = 1.
    if kind == clay.LEAF: tr = N("ShaderNodeBsdfTranslucent"); L(dye.outputs[0], tr.inputs[0]); x = N("ShaderNodeMixShader"); x.inputs[0].default_value = .5; L(b.outputs[0], x.inputs[1]); L(tr.outputs[0], x.inputs[2]); L(x.outputs[0], out.inputs[0]); return m
    L(b.outputs[0], out.inputs[0]); return m


def mesh(name, j, mat):
    p, t = j["p"], j["t"]; me = bpy.data.meshes.new(name); me.vertices.add(len(p)); me.vertices.foreach_set("co", p.astype("f").ravel()); me.loops.add(len(t) * 3); me.loops.foreach_set("vertex_index", t.astype("i").ravel()); me.polygons.add(len(t)); me.polygons.foreach_set("loop_start", np.arange(0, len(t) * 3, 3, dtype="i")); me.polygons.foreach_set("use_smooth", np.ones(len(t), bool)); me.update(); me.uv_layers.new(name="uv").data.foreach_set("uv", j["uv"][t.ravel()].astype("f").ravel()); one = np.ones((len(p), 1), "f")
    for key in ("dye", "glow"): me.attributes.new(key, "FLOAT_COLOR", "POINT").data.foreach_set("color", np.hstack([j[key], one]).astype("f").ravel())
    me.attributes.new("rough", "FLOAT", "POINT").data.foreach_set("value", j["rough"]); me.normals_split_custom_set_from_vertices(j["n"]); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(mat); return o


def water():
    if street.WATER is None: return
    me = bpy.data.meshes.new("sea"); w = street.WATER; me.from_pydata([(-9000, -9000, w), (9000, -9000, w), (9000, 9000, w), (-9000, 9000, w)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new("sea", me); bpy.context.collection.objects.link(o); m = bpy.data.materials.new("sea"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (.004, .06, .075, 1); b.inputs["Roughness"].default_value = .06; b.inputs["Emission Color"].default_value = (.004, .085, .105, 1); b.inputs["Emission Strength"].default_value = .8; t = m.node_tree; n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = .9; g = t.nodes.new("ShaderNodeNewGeometry"); t.links.new(g.outputs["Position"], n.inputs["Vector"]); u = t.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = .22; u.inputs["Distance"].default_value = .12; t.links.new(n.outputs[0], u.inputs["Height"]); t.links.new(u.outputs[0], b.inputs["Normal"]); me.materials.append(m); return o


def shaped():
    """The place as one heap of points. A place with looks of its own (AS) keeps their numbers in `look`; to the light each is one of the kinds of clay.py, and how wet it is moves out of the way of what the wind does."""
    j = street.street().joined()
    if hasattr(street, "AS"): j["look"] = j["mat"]; j["mat"] = street.AS[j["look"]]; j["wet"] = j["sway"]; j["sway"] = np.zeros_like(j["sway"])
    return j


ROOMS = arg("rooms", "")   # (only | without: a place with rooms (its ROOMS: zones, and a box) has them lit in a run of their own, by the lamps near them alone: with the whole street's lamps to choose from, few rays find the one lamp in the room, and it looks like spilt light)


def lights():
    for i, (at, power, size, *own) in enumerate(street.LAMPS):
        if ROOMS: _, (x0, x1, y0, y1) = street.ROOMS; off = np.hypot(max(x0 - at[0], at[0] - x1, 0), max(y0 - at[1], at[1] - y1, 0))
        if ROOMS == "only" and off > .3 or ROOMS == "without" and at[0] > street.F and off == 0 and not (at[2] < 3.3 and at[1] > .55): continue   # (the rooms' own lamps, and only those, stay out of the street's run)
        d = bpy.data.lights.new(f"l{i}", "POINT"); d.energy = power * 2.6; d.color = own[0] if own else (1., .62, .30); d.shadow_soft_size = size; d.cycles.is_caustics_light = False; o = bpy.data.objects.new(d.name, d); o.location = at; o.visible_camera = False; o.visible_glossy = False; bpy.context.collection.objects.link(o)


def film(c, bright=.95):
    """The same way from light to colours as film.js."""
    f = lambda x: np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1); from scipy.ndimage import gaussian_filter as G; hot = np.minimum(c, 24) * clay.smooth(.75, 2.4, c.max(-1))[..., None]; c = c + sum(np.stack([G(hot[..., k], s) for k in range(3)], -1) for s in (3, 9, 24)) * .10; c = c * bright; l = (c * [.2126, .7152, .0722]).sum(-1, keepdims=True); c = c * (1 + (np.array([.93, 1, 1.09]) - 1) * clay.smooth(.30, 0, l) * .55); c = c * (1 + (np.array([1.05, 1, .94]) - 1) * clay.smooth(.25, 1.2, l) * .6); m = np.maximum(c.max(-1, keepdims=True), 1e-4); c = f(c) * .65 + c / m * f(m) * .35; g = (c * [.2126, .7152, .0722]).sum(-1, keepdims=True); c = np.clip(g + (c - g) * 1.12, 0, 1); return np.where(c < .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-5) ** (1 / 2.4) - .055)


def pixels(i): w, h = i.size; a = np.empty(w * h * 4, "f"); i.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1]


def look(out):
    from PIL import Image
    s = scene(int(arg("samples", "32"))); s.world.node_tree.nodes; j = shaped(); say("shaped", len(j["p"]))
    for k in range(11): put(j, k, j["mat"] == k)
    water(); lights(); eye, to = nums(arg("eye", "0,0,1.7")), nums(arg("to", "-0.35,10,1.86")); c = bpy.data.cameras.new("eye"); o = bpy.data.objects.new("eye", c); bpy.context.collection.objects.link(o); o.location = eye; o.rotation_euler = (Vector(to) - Vector(eye)).to_track_quat("-Z", "Y").to_euler(); c.lens_unit = "FOV"; c.sensor_fit = "HORIZONTAL"; c.angle = np.radians(float(arg("fov", "65"))); c.clip_end = 20000; c.clip_start = .05; s.camera = o; w, h = [int(v) for v in nums(arg("size", "1504,856"))]; s.render.resolution_x, s.render.resolution_y = w, h; s.render.resolution_percentage = 100; s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "32"; s.render.filepath = out + ".exr"; say("ready"); bpy.ops.render.render(write_still=True); i = bpy.data.images.load(out + ".exr"); a = pixels(i)[..., :3]; Image.fromarray((np.clip(film(a), 0, 1) * 255 + .5).astype("u1")).save(out); os.remove(out + ".exr"); say("drawn")


def put(j, k, some, mats={}):
    if not some.any(): return None
    at = np.cumsum(some) - 1; q = {key: v[some] for key, v in j.items() if key != "t"}; q["t"] = at[j["t"][some[j["t"][:, 0]]]]; q["from"] = np.flatnonzero(some); return mesh(f"o{k}", q, material(k)), q


def evened(v, t, n, rounds, first=4):
    """Takes the grain out of the light: near points that face the same way flow together, at first whatever they are, then only those about as bright."""
    from scipy.sparse import coo_matrix
    e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = e[(n[e[:, 0]] * n[e[:, 1]]).sum(1) > .8]; m = len(v)
    for r in range(first + rounds): l = np.log(v.mean(1) + .02); w = np.exp(-(np.abs(l[e[:, 0]] - l[e[:, 1]]) / (2.5 if r < first else .5)) ** 2); a = coo_matrix((np.concatenate([w, w]), (np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]]))), (m, m)).tocsr(); v = (v + a @ v) / (1 + np.asarray(a.sum(1)))
    return v


GROUNDS = street.GROUNDS   # the floors: from where to where, and how many dots of light


def lay(folder):
    """Light for every point, and for the floor a picture of its own. --near x0,x1,y0,y1;…: only there, for a quick look; all else gets one even light."""
    s = scene(int(arg("samples", "32"))); s.cycles.use_denoising = False; s.cycles.use_adaptive_sampling = False; j = shaped(); say("shaped", len(j["p"])); stone = j["mat"] == clay.STONE; outside = ~np.isin(j["zone"], street.ROOMS[0]) if ROOMS == "without" else np.ones(len(j["zone"]), bool); made = {k: put(j, k, (j["mat"] == k) & outside) for k in range(11) if k != clay.STONE}; water()   # (the rooms are left out of the street's run: walls stand round them, and the whole needs more memory than there is); lights()
    if made[clay.LEAF]: made[clay.LEAF][0].visible_shadow = False   # (Leaves dim the sky, but throw no hard shade of the lamps: that looked like dirt.)
    n = clay.Net(); [n.sheet(lambda u, v: (clay.mix(x0, x1, u), clay.mix(y0, y1, v), 0 * u + (more[0] if more else 0)), nx - 1, ny - 1, clay.lin("#5c5a56" if more else "#8b8b8a"), clay.STONE) for x0, x1, y0, y1, nx, ny, *more in GROUNDS]; g = n.joined(); made[clay.STONE] = (mesh("ground", g, material(clay.CLAY)), g); lit = [k for k in (clay.CLAY, clay.PEARL, clay.SHELL, clay.LEAF, clay.STEEL, clay.ROCK, clay.STONE) if made.get(k)]
    # (Between the kinds some rows of it stay empty: Blender draws a dot over the row beside it as well, and the last leaves had the colour of the ground.)
    # (A dot of one picture for each point: a tiny three-cornered piece just over the surface, seen by no ray but its own. Blender itself would work the light out once for every corner of every triangle.)
    near = [nums(q) for q in arg("near", "").split(";") if q]; close = lambda p: np.any([(p[:, 0] > a) & (p[:, 0] < b) & (p[:, 1] > c) & (p[:, 1] < d) for a, b, c, d in near], 0) if near else np.ones(len(p), bool); mine = lambda q: np.isin(j["zone"][q["from"]], street.ROOMS[0]) == (ROOMS == "only") if ROOMS else True; own = {k: np.flatnonzero((made[k][1]["same"] == 0) & close(made[k][1]["p"]) & (mine(made[k][1]) if k != clay.STONE else ROOMS != "only")) for k in lit}; many = sum(len(v) for v in own.values()); side = int(np.ceil(np.sqrt(many))) + 2 * len(lit) + 1; gap = 4 * side; onto = bpy.data.images.new("onto", side, side, float_buffer=True, alpha=False); onto.colorspace_settings.name = "Non-Color"; at = 0; tiny = []
    for k in lit:
        q = made[k][1]; w = own[k]; m = len(w); p, n = q["p"][w].astype(float), q["n"][w].astype(float); a = clay.unit(np.cross(n, np.where(np.abs(n[:, 2:]) < .9, [[0, 0, 1.]], [[1., 0, 0]]))); b = np.cross(n, a); e = .0008; mid = p + n * (.0035 if k != clay.ROCK else .1); c = np.stack([mid + (a * np.cos(x) + b * np.sin(x)) * e for x in (0, 2.0944, 4.18879)], 1).reshape(-1, 3); i = np.arange(at, at + m); at += m + gap; x, y = (i % side + .5) / side, (i // side + .5) / side; d = 1.4 / side; uv = np.stack([np.stack([x + d * np.cos(z), y + d * np.sin(z)], 1) for z in (0, 2.0944, 4.18879)], 1).reshape(-1, 2)
        o = mesh(f"tiny{k}", dict(p=c, n=np.repeat(n, 3, 0), t=np.arange(m * 3).reshape(-1, 3), dye=np.repeat(q["dye"][w], 3, 0), glow=np.zeros((m * 3, 3), "f"), rough=np.repeat(q["rough"][w], 3), uv=uv), material(k if k == clay.LEAF else clay.CLAY)); tiny.append(o); [setattr(o, "visible_" + v, False) for v in ("camera", "diffuse", "glossy", "transmission", "volume_scatter", "shadow")]; t = o.data.materials[0].node_tree; z = t.nodes.new("ShaderNodeTexImage"); z.image = onto; t.nodes.active = z
    bpy.ops.object.select_all(action="DESELECT"); tiny = [o for o in tiny if len(o.data.polygons)]; [o.select_set(True) for o in tiny]; bpy.context.view_layer.objects.active = tiny[0]; b = s.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_color = True; b.margin = 0; b.use_clear = True; say("laying light on", many); bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT", "COLOR"}, target="IMAGE_TEXTURES"); say("laid"); got = np.empty(side * side * 4, "f"); onto.pixels.foreach_get(got); got = np.nan_to_num(got.reshape(-1, 4)[:, :3]).astype(float); light = j["glow"].astype("f").copy(); at = 0
    for k in lit:
        q = made[k][1]; w = own[k]; v = q["dye"].astype(float) * (.4 if near else 0); v[w] = got[at:at + len(w)]; at += len(w) + gap; d = np.maximum(q["dye"], .02)
        if k == clay.STONE:
            if ROOMS == "only": continue
            from scipy.ndimage import median_filter, gaussian_filter
            off = np.cumsum([0] + [q[4] * q[5] for q in GROUNDS]); ground = [np.stack([gaussian_filter(median_filter(v[a:b].reshape(q[4], q[5], 3)[..., c], 5), 4. if q[4] < 300 else 3.) for c in range(3)], -1) for a, b, q in zip(off, off[1:], GROUNDS)]; continue   # (4 or 3 dots wide)
        i = np.arange(len(v)) + q["same"]; v = v[i] / d[i]; v = evened(v, q["t"], q["n"], 3 if k == clay.LEAF else 8) * d
        light[q["from"]] += v
    if ROOMS == "only": np.savez(os.path.join(folder, "rooms.npz"), light=(light - j["glow"])[np.isin(j["zone"], street.ROOMS[0])].astype("e")); say("rooms laid"); return
    np.savez(os.path.join(folder, "laid.npz"), light=light.astype("e"), **{f"ground{i}": q.astype("e") for i, q in enumerate(ground)}); pack(folder, j, light, ground)


def pieces(t, mid, many):
    """Cuts triangles into pieces of at most 65,000 points each, along the longest way: what he doesn't see needn't be drawn, and short numbers are enough to say which points a triangle has."""
    if len(np.unique(t)) <= 65000: return [t]
    m = mid[t[:, 0]]; k = int(np.argmax(m.max(0) - m.min(0))); left = m[:, k] <= np.median(m[:, k]); return pieces(t[left], mid, many) + pieces(t[~left], mid, many)


def steps(q):
    """Column after column, each number as its step from the one before (of two bytes, first all low ones, then all high ones): that packs to half. street.js `whole` puts it back."""
    q = q.reshape(len(q), -1); d = (q - np.vstack([np.zeros((1, q.shape[1]), q.dtype), q[:-1]])).astype(q.dtype).T; return (d & 255).astype("u1").tobytes() + (d >> 8).astype("u1").tobytes() if q.dtype.itemsize == 2 else d.tobytes()


def pack(folder, j, light, ground):
    """24 bytes for each point, kind after kind: where, within the piece's box (6), sway and what of (2), which way and roughness (4), colour (4), light as a root with its scale (4), place on the pane (4). As the game has it: x, up, and z towards whoever looks. Then packed (gzip); the last bits that no eye sees are left out, so that the file stays under 32 MB, the most a page takes."""
    rooms = os.path.join(folder, "rooms.npz"); light = light.copy()
    if hasattr(street, "ROOMS") and os.path.exists(rooms): light[np.isin(j["zone"], street.ROOMS[0])] += np.load(rooms)["light"]   # (by their zones: what stands outside may change without a new run for the rooms)
    os.makedirs(folder, exist_ok=True); out = []; at = 0; parts = []; kind = np.where(j["mat"] == clay.STONE, 1, np.where(j["mat"] == clay.GLASS, 2, 0)); uv = j["uv"].copy(); own_ = "look" in j; look_ = j["look"] if own_ else j["mat"]; more = street.more(j) if own_ else {}; wet_ = j["wet"] if own_ else np.zeros(len(uv), "f")
    if own_: uv = street.placed(j, uv); kind = np.where((kind == 0) & street.lies(j), 3, kind)   # (Kind 3: what lies flat on the ground, kerbs and lines, is drawn like the ground.)
    else: uv[(j["mat"] != clay.PANES) & (j["mat"] != clay.LEAF)] = 0
    turn = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); P, N = turn(j["p"]), turn(j["n"]); byte = lambda v: np.round(np.clip(v, 0, 1) * 255).astype("u1")
    for z in range(int(j["zone"].max()) + 1):
        for k in (0, 3, 2):
            some = (j["zone"] == z) & (kind == k); every = j["t"][some[j["t"][:, 0]]]
            if not len(every): continue
            for t in pieces(every, P, 65000):
                own, t = np.unique(t, return_inverse=True); t = t.reshape(-1).astype("<u2"); m = len(own); p = P[own]; a, b = p.min(0), p.max(0); size = np.maximum(b - a, 1e-3); ua = uv[own].min(0); us = np.maximum(uv[own].max(0) - ua, 1e-3); l = np.sqrt(np.clip(light[own], 0, 60)); most = np.maximum(l.max(1, keepdims=True), 1e-3); most = np.ceil(np.minimum(most / 8, 1) * 255) / 255; blocks = [np.round((p - a) / size * 65535).astype("<u2"), np.stack([byte(j["sway"][own]), look_[own].astype("u1")], 1), np.hstack([np.round(N[own] * 127).astype("i1").view("u1"), (byte(j["rough"][own]) >> 1)[:, None]]), np.hstack([byte(np.sqrt(np.clip(j["dye"][own], 0, 1))) & 254, byte(wet_[own])[:, None] & 240]), np.hstack([byte(l / (most * 8)), byte(most)]), np.round((uv[own] - ua) / us * 65535).astype("<u2"), t]
                raw = b"".join(steps(q) for q in blocks); raw += b"\0" * (-len(raw) % 4); parts.append(dict(zone=z, clear=k == 2, **({"flat": True} if k == 3 else {}), at=at, many=m, count=t.size, low=a.round(4).tolist(), size=size.round(4).tolist(), on=[*ua.round(3).tolist(), *us.round(3).tolist()], r=round(float(np.linalg.norm(p - (a + b) / 2, axis=1).max()), 2))); out.append(raw); at += len(raw)
    floors = []
    for q, size in zip(ground, GROUNDS): g = np.ones((*q.shape[1::-1], 4), "<f2"); g[..., :3] = q.transpose(1, 0, 2); g = (g.view("<u2") + 2 & 0xfffc).view("<f2"); out.append(g.tobytes()); floors.append(dict(at=at, size=size[:6], **({"high": size[6], "kind": size[7]} if own_ else {}))); at += len(out[-1])
    head = dict(parts=parts, grounds=floors, lamps=[[*np.round([p[0], p[2], -p[1]], 2).tolist(), round(float(w), 1)] for p, w, *_ in street.LAMPS], **(more if own_ else dict(stops=street.STOPS, bow=[street.OPEN - .2, 16.6, 37., 1.8, 2.6]))); h = json.dumps(head).encode(); h += b" " * (-(len(h) + 4) % 16); open(os.path.join(folder, "street.bin"), "wb").write(gzip.compress(np.uint32(len(h)).tobytes() + h + b"".join(out), 9, mtime=0)); say("written", round(os.path.getsize(os.path.join(folder, "street.bin")) / 1e6, 1), "MB", len(parts), "pieces", sum(p["count"] for p in parts) // 3, "triangles")


if __name__ == "__main__" and sys.argv[1] == "look": look(sys.argv[2])
if __name__ == "__main__" and sys.argv[1] == "lay": lay(sys.argv[2])
if __name__ == "__main__" and sys.argv[1] == "pack": z = np.load(os.path.join(sys.argv[2], "laid.npz")); pack(sys.argv[2], shaped(), z["light"].astype("f"), [z[f"ground{i}"].astype("f") for i in range(len(GROUNDS))])
