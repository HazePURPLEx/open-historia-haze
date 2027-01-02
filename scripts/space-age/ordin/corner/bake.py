# Open Historia — works out the light in the corner of the Ordin's street and hands everything to the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# node rifles.mjs <tmp>/rifles; python3 soldier.py …; then
# python3 bake.py <tmp> look <picture.png> [x y z tx ty tz]    a quick photograph of the shapes
# python3 bake.py <tmp> light [samples] [size]                 the light: <tmp>/lamps.npy, sky.npy and the rifles' own
# python3 bake.py <tmp> pack <public/…/ordin>                  corner.bin, corner-light.webp, corner-sky.webp, rifles.bin
import json
import math
import os
import sys
import time
import numpy as np
import bpy
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import model  # noqa: E402
from model import E, LOW, M, NAMES  # noqa: E402

TMP, WHAT, REST = sys.argv[1], sys.argv[2], sys.argv[3:]
SIZE = int(REST[1]) if WHAT == "light" and len(REST) > 1 else 4096
if WHAT == "pack": SIZE = len(np.load(f"{TMP}/lamps.npy"))
OUTER = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1)
# How much each throws back (for the light that goes on from it), for a photograph also how it shines.
DYE = {"steel": (.46, 1, .32), "dark": (.040, 0, .42), "white": (.78, 0, .4), "pale": (.55, 1, .36), "rubber": (.03, 0, .7), "stone": (.10, 0, .75), "ink": (.03, 0, .5), "lamp": (.9, 0, 1), "dot": (.9, 0, 1), "black": (.01, 0, .05), "foam": (.05, 0, .95), "cloth": (.30, 0, .95), "gun": (.10, 1, .4), "void": (.008, 0, .9), "chalk": (.7, 0, .7), "bright": (.62, 1, .24), "grey": (.30, 0, .5), "coat": (.05, 0, .95), "glove": (.6, 0, .7), "shell": (.72, 0, .25), "lens": (.01, 0, .05)}
LAMP = 9.0


def scene(soldiers=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); h = model.corner(); p, n, uv, mt, w, tri = h.done(SIZE, 2); made = {}
    def stuff(name):
        if name in made: return made[name]
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; c, metal, rough = DYE[name]; b = t.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (c, c, c, 1); b.inputs["Metallic"].default_value = metal if WHAT == "look" else 0; b.inputs["Roughness"].default_value = rough if WHAT == "look" else 1
        if WHAT != "look": b.inputs["Specular IOR Level"].default_value = 0
        if name in ("lamp", "dot"): b.inputs["Emission Color"].default_value = (1, .985, .96, 1); b.inputs["Emission Strength"].default_value = LAMP if name == "lamp" else 1.5
        made[name] = m; return m
    def net(name, p, n, tri, mats, uv=None):
        me = bpy.data.meshes.new(name); me.from_pydata(OUTER(p).tolist(), [], tri.tolist())
        for m in NAMES: me.materials.append(stuff(m))
        me.polygons.foreach_set("material_index", mats[tri[:, 0]]); me.polygons.foreach_set("use_smooth", np.ones(len(tri), bool))
        if uv is not None: me.uv_layers.new(name="light").data.foreach_set("uv", uv[tri.ravel()].ravel())
        me.update(); me.validate(); ways = OUTER(n).tolist(); me.normals_split_custom_set_from_vertices(ways); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
    corner = net("corner", p, n, tri, mt, uv); guns = {}
    for kind in ("slab", "lintel"):
        r = np.fromfile(f"{TMP}/rifles/{kind}.f32", np.float32).reshape(-1, 13); key, back = np.unique(np.round(r, 5), axis=0, return_inverse=True); back = back.ravel(); q = key[:, :3] * model.RIFLE; metal = key[:, 10] > .5; mats = np.where(key[:, 11] == 5, M["dot"], np.where(metal, np.where(key[:, 6] > .25, M["pale"], M["gun"]), M["dark"]))
        t = back.reshape(-1, 3); t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
        # (In the rack it stands on its end, its barrel up: its own "forward" is up, its own "up" looks south.)
        g = lambda v: np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1); o = net(kind, g(q), g(key[:, 3:6]), t, mats); o.data["rows"] = len(key); guns[kind] = (o, key, t); me = o.data; me.color_attributes.new("light", "FLOAT_COLOR", "POINT"); me.color_attributes.active_color = me.color_attributes["light"]
    k = np.load(f"{TMP}/keeper.npz"); him = net("keeper", k["p"], k["n"], k["t"], k["mt"].astype(int)); him.data.color_attributes.new("light", "FLOAT_COLOR", "POINT"); him.data.color_attributes.active_color = him.data.color_attributes["light"]
    put = [him]
    for i, (kind, x, y, z) in enumerate(model.RACKED): o = bpy.data.objects.new(f"{kind}.{i}", guns[kind][0].data); bpy.context.collection.objects.link(o); o.location = (x, -z, y); put.append(o)
    for kind, (x, y, z) in model.LYING: o = bpy.data.objects.new(f"{kind}.lies", guns[kind][0].data); bpy.context.collection.objects.link(o); o.matrix_world = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(math.radians(90), 4, "Y") @ Matrix.Rotation(math.radians(0), 4, "Z"); put.append(o)
    for o, _, _ in guns.values(): o.location = (0, 0, -50)
    # Who stands there: bodies in the window, and one at the counter.
    if soldiers:
        body = {}
        for clip in ("stand", "gives"):
            before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{TMP}/sent/sentinel-mid.glb"); new = [o for o in bpy.data.objects if o not in before]; arm = next(o for o in new if o.type == "ARMATURE")
            for t in arm.animation_data.nla_tracks: t.mute = True
            a = next(a for a in bpy.data.actions if a.name.startswith(clip)); arm.animation_data.action = a; arm.animation_data.action_slot = a.slots[0]; bpy.context.scene.frame_set(0); dg = bpy.context.evaluated_depsgraph_get(); skin = next(o for o in new if o.type == "MESH" and o.parent == arm); body[clip] = bpy.data.meshes.new_from_object(skin.evaluated_get(dg))
            for o in new: bpy.data.objects.remove(o)
            for a in list(bpy.data.actions): bpy.data.actions.remove(a)
        for clip, x, y, z, turn in [("stand", E + .64, LOW + .176, c, -90) for c in (model.Z0 - model.BAY * (k + .5) for k, s in enumerate(model.SORTS) if s == "suit")] + [("gives", 2.98, 0, -11.9, 90)]: o = bpy.data.objects.new("body", body[clip]); bpy.context.collection.objects.link(o); o.location = (x, -z, y); o.rotation_euler.z = math.radians(turn)
    # What stands round it and is drawn elsewhere: the ground, the wall across, the tram, the walls over the roof edge.
    def block(a, b, c): a, b = np.minimum(a, b), np.maximum(a, b); bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (b[0] - a[0], b[2] - a[2], b[1] - a[1]); o.location = ((a[0] + b[0]) / 2, -(a[2] + b[2]) / 2, (a[1] + b[1]) / 2); m = bpy.data.materials.new("far"); m.use_nodes = True; q = m.node_tree.nodes["Principled BSDF"]; q.inputs["Base Color"].default_value = (c, c, c, 1); q.inputs["Roughness"].default_value = .15 if WHAT == "look" and b[1] < .1 else .8; o.data.materials.append(m); return o
    tram = bpy.data.meshes.new("windows"); tram.from_pydata([(-4.98, 3.6, 1), (-4.98, 43, 1), (-4.98, 43, 2.9), (-4.98, 3.6, 2.9)], [], [(0, 1, 2, 3)]); tram.materials.append(stuff("dot")); bpy.context.collection.objects.link(bpy.data.objects.new("windows", tram))
    block((-60, -1, -120), (40, 0, 90), .03); block((-14, 0, -70), (-9.6, 60, 6), .03); block((-8.5, .1, -43), (-5, 4, -3.6), .2); block((6.2, 7.76, -70), (20, 60, 6), .03); block((5.0, 0, -70), (16, 5.1, -18.9), .2); block((4.1, 5.13, -70), (16, 7.6, -18.05), .03); block((7.75, 0, -18.9), (16, 7.7, 6), .03)
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 5; w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True
    return s, w.node_tree.nodes["Background"], corner, guns, put, made, (h, p, n, uv, mt, w, tri)


if WHAT == "look":
    s, sky, corner, *_ = scene(); sky.inputs[0].default_value = (.035, .045, .06, 1); v = [float(x) for x in REST[1:]] or [.8, 1.68, -6.5, 4.2, 1.25, -12]; cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); bpy.context.collection.objects.link(cam); s.camera = cam; a, b = (Vector((q[0], -q[2], q[1])) for q in (v[:3], v[3:6])); cam.location = a; cam.rotation_euler = (b - a).to_track_quat("-Z", "Y").to_euler(); cam.data.sensor_fit = "VERTICAL"; cam.data.angle = math.radians(65 if len(v) < 7 else v[6]); cam.data.clip_start = .02
    s.cycles.samples = 40; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = 1280, 720; s.view_settings.view_transform = "AgX"; s.render.filepath = REST[0]; bpy.ops.render.render(write_still=True)

if WHAT == "light":
    samples = int(REST[0]) if REST else 64; s, sky, corner, guns, put, made, _ = scene(); s.cycles.samples = samples; s.cycles.use_denoising = False; s.render.bake.use_pass_direct = s.render.bake.use_pass_indirect = True; s.render.bake.use_pass_color = False; s.render.bake.margin = 2; s.render.bake.use_clear = True; s.cycles.sample_clamp_indirect = 8
    img = bpy.data.images.new("light", SIZE, SIZE, float_buffer=True, alpha=False); img.colorspace_settings.name = "Non-Color"
    for m in made.values(): t = m.node_tree; q = t.nodes.new("ShaderNodeTexImage"); q.image = img; t.nodes.active = q
    def bake(name, one, target):
        from_ = time.time(); bpy.ops.object.select_all(action="DESELECT"); one.select_set(True); bpy.context.view_layer.objects.active = one; bpy.ops.object.bake(type="DIFFUSE", target=target); print(name, round(time.time() - from_), "s", flush=True)
    which = {"keeper": 0, **{k: 1 + next(i for i, (kind, x, y, z) in enumerate(model.RACKED) if kind == k and abs(y - 2.7) < .5) for k in guns}}
    for name in ("lamps", "sky"):
        on = name == "lamps"; sky.inputs[0].default_value = (0, 0, 0, 1) if on else (1, 1, 1, 1)
        for k, strong in (("lamp", LAMP), ("dot", 1.5)): made[k].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = strong if on else 0
        bake(name, corner, "IMAGE_TEXTURES"); a = np.empty(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(a); np.save(f"{TMP}/{name}.npy", a.reshape(SIZE, SIZE, 4)[..., :3].astype(np.float16))
        for k, i in which.items(): one = put[i]; bake(f"{name} {k}", one, "VERTEX_COLORS"); c = np.empty(len(one.data.vertices) * 4, np.float32); one.data.color_attributes["light"].data.foreach_get("color", c); np.save(f"{TMP}/{name}-{k}.npy", c.reshape(-1, 4)[:, :3])

if WHAT == "pack":
    from PIL import Image
    out = REST[0]; os.makedirs(out, exist_ok=True); h = model.corner(); p, n, uv, mt, w, tri = h.done(SIZE, 2); MOST = float(np.load(f"{TMP}/most.npy")) if os.path.exists(f"{TMP}/most.npy") else 4.0
    def blob(name, head, *rows):
        at, parts = 0, []
        for key, a in rows: b = a.tobytes(); head.setdefault("rows", {})[key] = [at, a.size]; b += b"\0" * (-len(b) % 4); parts.append(b); at += len(b)
        top = json.dumps(head).encode(); top += b" " * (-len(top) % 4); open(f"{out}/{name}", "wb").write(np.uint32(len(top)).tobytes() + top + b"".join(parts)); print(name, round((at + len(top)) / 1e6, 2), "MB")
    way = lambda n, more: np.concatenate([np.round(np.clip(n, -1, 1) * 127).astype(np.int8), np.asarray(more, np.int8)[:, None]], 1)
    blob("corner.bin", {"most": MOST, "names": NAMES, "racked": [[k, *map(float, v)] for k, *v in model.RACKED], "lying": [[k, *map(float, v)] for k, v in model.LYING], "z0": model.Z0, "bay": model.BAY, "sorts": model.SORTS}, ("position", p.astype(np.float32)), ("way", way(n, mt)), ("light", np.round(uv * 65535).astype(np.uint16)), ("wear", np.round(w * 255).astype(np.uint8)), ("index", tri.astype(np.uint32)))
    # (The light, as grey pictures: the root of it, so that the dark has enough steps. Freed of the grain that few rays leave.)
    def calm(a):
        # (A glowing sheet with the picture on it, photographed straight on, and that photograph freed of grain.)
        bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; img = bpy.data.images.new("n", SIZE, SIZE, float_buffer=True, alpha=False); img.colorspace_settings.name = "Non-Color"; img.pixels.foreach_set(np.concatenate([a, np.ones((SIZE, SIZE, 1), np.float32)], 2).astype(np.float32).ravel()); img.update()
        bpy.ops.mesh.primitive_plane_add(size=1); sheet = bpy.context.object; m = bpy.data.materials.new("m"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); i, e, o = t.nodes.new("ShaderNodeTexImage"), t.nodes.new("ShaderNodeEmission"), t.nodes.new("ShaderNodeOutputMaterial"); i.image = img; i.interpolation = "Closest"; t.links.new(i.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0]); sheet.data.materials.append(m)
        cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = 1; c = bpy.data.objects.new("c", cam); c.location = (0, 0, 1); bpy.context.collection.objects.link(c); s.camera = c; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = 1; s.cycles.use_adaptive_sampling = False; s.cycles.pixel_filter_type = "BOX"; s.cycles.filter_width = .01; s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"; s.cycles.denoising_input_passes = "RGB"; s.render.resolution_x = s.render.resolution_y = SIZE; s.render.resolution_percentage = 100; s.view_settings.view_transform = "Raw"; s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "32"; s.render.filepath = f"{TMP}/calm.exr"
        bpy.ops.render.render(write_still=True); q = bpy.data.images.load(f"{TMP}/calm.exr"); q.colorspace_settings.name = "Non-Color"; b = np.empty(SIZE * SIZE * 4, np.float32); q.pixels.foreach_get(b); return b.reshape(SIZE, SIZE, 4)[..., :3]
    for name, most in (("lamps", MOST), ("sky", 1.0)):
        a = np.load(f"{TMP}/{name}.npy").astype(np.float32); print(name, "mean", a[a > 0].mean(), "99", np.percentile(a[a > 0], 99)); a = calm(a) if "--raw" not in REST else a; grey = a.mean(2); Image.fromarray((np.sqrt(np.clip(grey[::-1] / most, 0, 1)) * 255 + .5).astype(np.uint8), "L").save(f"{out}/corner-{name}.webp", quality=90, method=6); print(os.path.getsize(f"{out}/corner-{name}.webp"))
    for kind in ("slab", "lintel"):
        r = np.fromfile(f"{TMP}/rifles/{kind}.f32", np.float32).reshape(-1, 13); key, back = np.unique(np.round(r, 5), axis=0, return_inverse=True); t = back.ravel().reshape(-1, 3); t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; g = lambda v: np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1); l = np.stack([np.sqrt(np.clip(np.load(f"{TMP}/{a}-{kind}.npy").mean(1) / m, 0, 1)) for a, m in (("lamps", MOST), ("sky", 1))], 1)
        metal = key[:, 10] > .5; mats = np.where(key[:, 11] == 5, M["dot"], np.where(metal, np.where(key[:, 6] > .25, M["pale"], M["gun"]), np.where(key[:, 9] > .6, M["rubber"], M["dark"])))
        blob(f"{kind}.bin", {"most": MOST}, ("position", (g(key[:, :3]) * model.RIFLE).astype(np.float32)), ("way", way(g(key[:, 3:6]), mats)), ("light", np.round(l * 65535).astype(np.uint16)), ("wear", np.round(key[:, 12].clip(0, 1) * 255).astype(np.uint8)), ("index", t.astype(np.uint32)))
    # (What few rays left uneven on him is evened out from point to point.)
    def even(a, k, turns=10):
        _, back = np.unique(np.round(k["p"], 4), axis=0, return_inverse=True); back = back.ravel(); many = np.bincount(back); v = np.bincount(back, a) / many; t = back[k["t"]]; e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); n = np.maximum(np.bincount(e[:, 0], minlength=len(v)), 1)
        for _ in range(turns): v = v * .4 + .6 * np.bincount(e[:, 0], v[e[:, 1]], len(v)) / n
        return v[back]
    k = np.load(f"{TMP}/keeper.npz"); l = np.stack([np.sqrt(np.clip(even(np.load(f"{TMP}/{a}-keeper.npy").mean(1).clip(0, MOST), k) / m, 0, 1)) for a, m in (("lamps", MOST), ("sky", 1))], 1); blob("keeper.bin", {"most": MOST}, ("position", k["p"]), ("way", way(k["n"], k["mt"])), ("light", np.round(l * 65535).astype(np.uint16)), ("wear", np.round(k["w"] * 255).astype(np.uint8)), ("index", k["t"].astype(np.uint32)))
