# Open Historia — London: works out the light of a place with Blender's path tracer (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# light(j, lamps, world, samples) -> how much light falls on every point of it (without its own colour). needs: pip install bpy
import os
import sys
import numpy as np
sys.argv = [sys.argv[0], *sys.argv[1:]]
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "made-worlds", "street"))
import bpy  # noqa: E402
import clay  # noqa: E402
import bake  # noqa: E402
from forms import CLOTH, FLOOD, GLASS, GLOW, METAL, PANES, SIGN  # noqa: E402


def light(j, lamps, world=(.004, .005, .008), samples=48, windows=(), rounds=6):
    """lamps: [(where, power, colour, size, ...)]; windows: [(where, (wide, high), way it looks, colour, power)], a sheet of light. What lets light through is left out of the way of it."""
    s = bake.scene(samples); s.cycles.use_denoising = False; s.cycles.use_adaptive_sampling = False; t = s.world.node_tree; t.nodes.clear(); b = t.nodes.new("ShaderNodeBackground"); b.inputs[0].default_value = (*world, 1); o = t.nodes.new("ShaderNodeOutputWorld"); t.links.new(b.outputs[0], o.inputs[0])
    kind = np.full(len(j["mat"]), clay.CLAY); kind[j["mat"] == METAL] = clay.STEEL; kind[j["mat"] == GLASS] = clay.GLASS; q = dict(j); q["glow"] = np.where(np.isin(j["mat"], (GLOW, FLOOD, PANES, SIGN))[:, None], j["glow"], 0).astype("f"); made = {}
    for k in (clay.CLAY, clay.STEEL, clay.GLASS):
        got = bake.put(q, k, kind == k)
        if got: made[k] = got
    if clay.GLASS in made: made[clay.GLASS][0].visible_shadow = False
    for i, (at, power, colour, size, *_) in enumerate(lamps): d = bpy.data.lights.new(f"l{i}", "POINT"); d.energy = power * 39.5; d.color = colour; d.shadow_soft_size = size; o = bpy.data.objects.new(d.name, d); o.location = at; bpy.context.collection.objects.link(o)   # (so many watts give `power` over the square of how far)
    from mathutils import Vector
    for i, (at, size, way, colour, power) in enumerate(windows): d = bpy.data.lights.new(f"w{i}", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = power * 39.5; d.color = colour; o = bpy.data.objects.new(d.name, d); o.location = at; o.rotation_euler = Vector(way).to_track_quat("-Z", "Y").to_euler(); bpy.context.collection.objects.link(o)
    many = sum(len(v["p"]) for _, v in made.values()); side = int(np.ceil(np.sqrt(many))) + 1; onto = bpy.data.images.new("onto", side, side, float_buffer=True, alpha=False); tiny, at = [], 0
    for k, (_, v) in made.items():   # (A dot of one picture for each point: bake.py says why.)
        p, n = v["p"].astype(float), v["n"].astype(float); m = len(p); a = clay.unit(np.cross(n, np.where(np.abs(n[:, 2:]) < .9, [[0, 0, 1.]], [[1., 0, 0]]))); c = np.cross(n, a); e = .0006; mid = p + n * .0012; i = np.arange(at, at + m); x, y = (i % side) / side, (i // side) / side; d = 1 / side
        P = np.stack([mid - a * e - c * e, mid + a * e - c * e, mid + c * e], 1).reshape(-1, 3); uv = np.stack([np.stack([x - .4 * d, y - .4 * d], 1), np.stack([x + 1.9 * d, y - .4 * d], 1), np.stack([x - .4 * d, y + 1.9 * d], 1)], 1).reshape(-1, 2)
        o = bake.mesh(f"tiny{k}", dict(p=P, n=np.repeat(n, 3, 0), t=np.arange(m * 3).reshape(-1, 3), dye=np.ones((m * 3, 3), "f"), glow=np.zeros((m * 3, 3), "f"), rough=np.ones(m * 3, "f"), uv=uv), bake.material(clay.CLAY)); tiny.append(o); at += m
        for see in ("visible_diffuse", "visible_glossy", "visible_shadow", "visible_transmission"): setattr(o, see, False)
        node = o.data.materials[0].node_tree.nodes.new("ShaderNodeTexImage"); node.image = onto; o.data.materials[0].node_tree.nodes.active = node
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in tiny]; bpy.context.view_layer.objects.active = tiny[0]; r = s.render.bake; r.use_pass_direct = r.use_pass_indirect = True; r.use_pass_color = False; r.margin = 0; r.use_clear = True; bake.say("to light:", many); bpy.ops.object.bake(type="DIFFUSE"); bake.say("lit")
    got = np.empty(side * side * 4, "f"); onto.pixels.foreach_get(got); got = got.reshape(-1, 4)[:many, :3].astype(float); out = np.zeros((len(j["p"]), 3)); at = 0
    for k, (_, v) in made.items(): m = len(v["p"]); out[v["from"]] = bake.evened(got[at:at + m], v["t"], v["n"], rounds); at += m
    glows = np.isin(j["mat"], (GLOW, FLOOD, PANES, SIGN)); out[glows] = j["glow"][glows]; return out
