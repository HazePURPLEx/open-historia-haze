"""Open Historia: draws a room as it is seen through its window (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
python3 draw.py <living> <folder> [how many dots across, 768] [how many rays, 160] [which eyes, 012]
Writes <room>-<eye>-day.exr (what comes in by the window) and <room>-<eye>-night.exr (its own lamps), each with how far every dot is. lay.py makes the game's pictures of them.
An eye sees just the opening: a dot of the picture is where the line from the eye to a point of the room goes through the window. There are three (EYES in made.py), so that a side of a thing which one can't see is seen by another."""
import sys, os, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
name, out = sys.argv[1:3]; os.environ["ROOM"] = name  # (made.py goes by it: an office is wider than a room of a home)
from made import *
which = sys.argv[5] if len(sys.argv) > 5 else "012"; across, rays = int(sys.argv[3]) if len(sys.argv) > 3 else 768, int(sys.argv[4]) if len(sys.argv) > 4 else 160
s = fresh(); importlib.import_module(name).room()
c = bpy.data.cameras.new("eye"); c.sensor_fit = "VERTICAL"; c.sensor_height = 24; eye = bpy.data.objects.new("eye", c); bpy.context.collection.objects.link(eye); eye.rotation_euler = (math.pi / 2, 0, 0); s.camera = eye
s.render.resolution_x, s.render.resolution_y = round(across * W / H), across; s.cycles.samples = rays; s.cycles.use_denoising = True; s.cycles.max_bounces = 7; s.cycles.sample_clamp_indirect = 6; s.render.threads_mode = "AUTO"; s.view_settings.view_transform = "Raw"; s.render.image_settings.media_type = "MULTI_LAYER_IMAGE"; s.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"; bpy.context.view_layer.use_pass_z = True
lamp((W / 2, -0.02, 1.85), (1.9, 2.3), "#fff6ea", 95, (math.pi / 2, 0, 0), night=False, day=True)
for when in ("day", "night"):
    for o in bpy.data.objects:
        if o.type == "LIGHT": o.hide_render = not o[when]
    for m in bpy.data.materials:
        if "glow" in m: m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = m["glow"] if when == "night" else 0
    for n in map(int, which):
        x, far = EYES[n]; c.lens = 24 * far / H; c.clip_start = far - 0.02; c.shift_x = (W / 2 - x) / H; eye.location = (x, -far, H / 2); s.render.filepath = f"{out}/{name}-{n}-{when}.exr"; bpy.ops.render.render(write_still=True)
