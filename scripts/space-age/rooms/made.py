"""Open Historia: what the rooms behind the windows of people's homes are shaped from (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
Metres: x to the right, y into the room, z up; the window is at y 0. Needs `pip install bpy`."""
import bpy, bmesh, math, random
from mathutils import Vector, noise

import os
W, D, H = (4.5, 5.5, 3.4) if os.environ.get("ROOM", "").startswith("office") else (3.1, 5.2, 3.4)  # a room of walk/stuff.js, an office or one of a home: how wide, deep and high
# Where the eyes stand that see it for the game: how far to the right, and how far before the window. human/homeRooms.js has the same.
EYES = ((W / 2, D), (-0.17 * W, D / 2), (1.17 * W, D / 2))
WHITE, GREY, DARK, STEEL, ORANGE, BLUE = "#d9dad6", "#8e9497", "#23282d", "#9aa0a4", "#d9551c", "#66b8ff"
kept = {}

def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); kept.clear()
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.world = bpy.data.worlds.new("w"); s.world.use_nodes = True; s.world.node_tree.nodes["Background"].inputs[1].default_value = 0; return s

def rgb(hex_): return [((int(hex_[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(hex_[i:i + 2], 16) > 10 else int(hex_[i:i + 2], 16) / 3295 for i in (1, 3, 5)] + [1]

def stuff(kind, hex_="#ffffff", much=1.0):
    """What a thing is made of: plate (painted, worn), cast (walls cast from the ground), cloth, knit, metal, glow, rubber, leaf, glass, gloss."""
    key = (kind, hex_, much)
    if key in kept: return kept[key]
    m = kept[key] = bpy.data.materials.new("-".join(map(str, key))); m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]; N, L = t.nodes.new, t.links.new
    b.inputs["Base Color"].default_value = rgb(hex_); at = N("ShaderNodeTexCoord").outputs["Object"]
    def grain(scale, detail=6, rough=0.6, stretch=None):
        n = N("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = detail; n.inputs["Roughness"].default_value = rough
        if stretch: p = N("ShaderNodeMapping"); p.inputs["Scale"].default_value = stretch; L(at, p.inputs["Vector"]); L(p.outputs[0], n.inputs["Vector"])
        else: L(at, n.inputs["Vector"])
        return n.outputs[0]
    def ramp(v, a, b_, lo=(0, 0, 0, 1), hi=(1, 1, 1, 1)):
        r = N("ShaderNodeValToRGB"); L(v, r.inputs[0]); e = r.color_ramp.elements; e[0].position, e[1].position = a, b_; e[0].color, e[1].color = lo, hi; return r.outputs[0]
    def bump(v, strength, far=0.01): u = N("ShaderNodeBump"); u.inputs["Strength"].default_value = strength; u.inputs["Distance"].default_value = far; L(v, u.inputs["Height"]); L(u.outputs[0], b.inputs["Normal"])
    def tint(v, dark):
        x = N("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; x.inputs[6].default_value = rgb(hex_); L(ramp(v, 0.3, 0.7, (dark, dark, dark, 1)), x.inputs[7]); L(x.outputs[2], b.inputs["Base Color"])
    if kind == "plate": b.inputs["Roughness"].default_value = 0.42; tint(grain(3.0), 0.86); bump(grain(60, 2), 0.05); L(ramp(grain(5), 0.3, 0.75, (0.30,) * 3 + (1,), (0.62,) * 3 + (1,)), b.inputs["Roughness"])
    if kind == "cast": b.inputs["Roughness"].default_value = 0.9; tint(grain(2.2, 9, 0.68), 0.70); bump(grain(26, 9, 0.7), 0.55, 0.012)
    if kind in ("cloth", "knit"):
        b.inputs["Roughness"].default_value = 0.95; b.inputs["Sheen Weight"].default_value = 0.35; tint(grain(9), 0.80)
        w = N("ShaderNodeTexWave"); w.inputs["Scale"].default_value = 95 if kind == "cloth" else 42; w.inputs["Distortion"].default_value = 1.6; L(at, w.inputs["Vector"]); x = N("ShaderNodeTexWave"); x.bands_direction = "Z"; x.inputs["Scale"].default_value = 95 if kind == "cloth" else 30; L(at, x.inputs["Vector"]); a = N("ShaderNodeMath"); L(w.outputs[0], a.inputs[0]); L(x.outputs[0], a.inputs[1]); bump(a.outputs[0], 0.35 if kind == "cloth" else 0.7, 0.004)
    if kind == "metal": b.inputs["Metallic"].default_value = 1; b.inputs["Roughness"].default_value = 0.34; L(ramp(grain(4, stretch=(1, 1, 30)), 0.3, 0.7, (0.24,) * 3 + (1,), (0.46,) * 3 + (1,)), b.inputs["Roughness"])
    if kind == "rubber": b.inputs["Roughness"].default_value = 0.75; tint(grain(7), 0.75); bump(grain(150, 2), 0.12)
    if kind == "gloss": b.inputs["Roughness"].default_value = 0.16
    if kind == "leaf": b.inputs["Roughness"].default_value = 0.38; tint(grain(14), 0.55); b.inputs["Subsurface Weight"].default_value = 0.12
    if kind == "glow": b.inputs["Emission Color"].default_value = rgb(hex_); b.inputs["Emission Strength"].default_value = much; m["glow"] = much
    if kind == "glass": b.inputs["Transmission Weight"].default_value = 1; b.inputs["Roughness"].default_value = 0.03
    return m

def put(name, me, m, smooth=False):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o

def box(at, size, m, edge=0.008, turn=0.0, tilt=0.0, steps=3):
    """By its middle and its whole size, its edges broken."""
    me = bpy.data.meshes.new("box"); g = bmesh.new(); bmesh.ops.create_cube(g, size=1); bmesh.ops.scale(g, vec=size, verts=g.verts); g.to_mesh(me); g.free(); o = put("box", me, m, True); o.location = at; o.rotation_euler = (tilt, 0, turn)
    if edge: v = o.modifiers.new("b", "BEVEL"); v.width = min(edge, min(size) * 0.45); v.segments = steps; w = o.modifiers.new("n", "WEIGHTED_NORMAL"); w.keep_sharp = True
    return o

def pillow(at, size, m, turn=0.0, tilt=0.0, roll=0.0, puff=0.5, seed=0, crease=0.012):
    """Something stuffed: round, a little uneven, with creases."""
    me = bpy.data.meshes.new("pillow"); g = bmesh.new(); bmesh.ops.create_cube(g, size=2); bmesh.ops.subdivide_edges(g, edges=g.edges, cuts=23, use_grid_fill=True); q = 2 + (1 - puff) * 10
    for p in g.verts:
        c = p.co; r = (abs(c.x) ** q + abs(c.y) ** q + abs(c.z) ** q) ** (1 / q); e = c / r; k = 1 + 0.05 * noise.noise(e * 1.7 + Vector((seed, 0, 0)))
        w = Vector((e.x * size[0] / 2, e.y * size[1] / 2, e.z * size[2] / 2)) * k; w += e.normalized() * crease * (noise.fractal(w * 7 + Vector((0, seed * 3.1, 0)), 0.8, 2.1, 5) - 0.2); p.co = w
    g.to_mesh(me); g.free(); o = put("pillow", me, m, True); o.location = at; o.rotation_euler = (tilt, roll, turn); return o

def tube(points, r, m, sides=16):
    cu = bpy.data.curves.new("tube", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 5; s = cu.splines.new("BEZIER"); s.bezier_points.add(len(points) - 1)
    for p, c in zip(s.bezier_points, points): p.co = c; p.handle_left_type = p.handle_right_type = "AUTO" if len(points) > 2 else "VECTOR"
    cu.use_fill_caps = True; o = bpy.data.objects.new("tube", cu); bpy.context.collection.objects.link(o); cu.materials.append(m); return o

def rod(at, r, long, m, along="z", edge=0.004, r2=None):
    me = bpy.data.meshes.new("rod"); g = bmesh.new(); bmesh.ops.create_cone(g, cap_ends=True, segments=48, radius1=r, radius2=r if r2 is None else r2, depth=long); g.to_mesh(me); g.free(); o = put("rod", me, m, True); o.location = at; o.rotation_euler = {"z": (0, 0, 0), "x": (0, math.pi / 2, 0), "y": (math.pi / 2, 0, 0)}[along]
    v = o.modifiers.new("b", "BEVEL"); v.width = edge; v.segments = 3; v.limit_method = "ANGLE"; o.modifiers.new("n", "WEIGHTED_NORMAL"); return o

def frame(x, z, w, h, r, y, deep, thick, m, wall="back"):
    """A ring with round corners on a wall: round a door, a screen or a niche. `x`: along the wall, `z`: its middle."""
    def ring(w, h, r): return [(sx * (w / 2 - r) + r * math.cos(a), sz * (h / 2 - r) + r * math.sin(a)) for (sx, sz, a0) in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in [math.pi / 2 * (a0 + k / 8) for k in range(9)]]
    A, B = ring(w, h, r), ring(w - 2 * thick, h - 2 * thick, max(0.01, r - thick)); n = len(A); V, F = [], []
    for c in (A, B):
        for d in (0, -deep): V += [(x + a, y + d, z + b) if wall == "back" else (y - d if wall == "left" else y + d, x + a, z + b) for a, b in c]
    for i in range(n): j = (i + 1) % n; F += [(i, j, n + j, n + i), (n + i, n + j, 3 * n + j, 3 * n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j)]
    me = bpy.data.meshes.new("frame"); me.from_pydata(V, [], F); me.update(); o = put("frame", me, m); v = o.modifiers.new("b", "BEVEL"); v.width = 0.004; v.segments = 2; v.limit_method = "ANGLE"; return o

def plant(at, tall, seed=0, many=26, wide=0.05, droop=0.7, hexes=("#2f6b2a", "#3f7f30", "#25571f")):
    """Blades that rise from a pot and bend over."""
    rnd = random.Random(seed)
    for k in range(many):
        a, l, lean, w = rnd.random() * 6.283, tall * (0.55 + 0.45 * rnd.random()), 0.25 + 0.5 * rnd.random(), wide * (0.7 + 0.6 * rnd.random()); V, F, S = [], [], 12
        for i in range(S + 1):
            t = i / S; out = l * (lean * t + droop * 0.45 * t * t * t); up = l * (t - droop * 0.42 * t ** 3); side = w * math.sin(math.pi * min(1, 0.10 + t * 0.92)) ** 0.8 * (1 if i < S else 0.05)
            for e in (-1, 0, 1): V.append((at[0] + math.cos(a) * out - math.sin(a) * side * e, at[1] + math.sin(a) * out + math.cos(a) * side * e, at[2] + up + (0.18 * side if e else 0)))
        for i in range(S):
            for e in (0, 1): p = i * 3 + e; F.append((p, p + 1, p + 4, p + 3))
        me = bpy.data.meshes.new("blade"); me.from_pydata(V, [], F); me.update(); o = put("blade", me, stuff("leaf", rnd.choice(hexes)), True); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.002

def bush(at, r, seed=0, many=120, size=0.05, hexes=("#3c7a2c", "#4d8f37", "#2c5f24", "#6a9a3c")):
    """Small leaves round a middle: herbs and salad under grow lamps."""
    rnd = random.Random(seed)
    for k in range(many):
        d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), abs(rnd.gauss(0, 0.9)))).normalized(); p = Vector(at) + d * r * (0.45 + 0.55 * rnd.random()); s = size * (0.6 + 0.8 * rnd.random()); u = d.cross(Vector((rnd.random() - 0.5, rnd.random() - 0.5, 1))).normalized(); f = (d * 0.6 + Vector((0, 0, 0.5))).normalized(); n = u.cross(f) * 0.25
        V = [p, p + f * s * 0.5 + u * s * 0.42 + n * s, p + f * s * 1.15, p + f * s * 0.5 - u * s * 0.42 + n * s, p + f * s * 0.55 - n * s * 0.2]; me = bpy.data.meshes.new("leaf"); me.from_pydata([tuple(v) for v in V], [], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]); me.update(); put("leaf", me, stuff("leaf", rnd.choice(hexes)), True)

def lamp(at, size, colour, watts, turn=(0, 0, 0), night=True, day=False):
    l = bpy.data.lights.new("lamp", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.color = rgb(colour)[:3]; l.energy = watts; o = bpy.data.objects.new("lamp", l); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = turn; o.visible_camera = False; o["night"], o["day"] = night, day; return o

def earth(size=512, lon=8, lat=28):
    """The Earth from space on black, out of the game's own maps, as a picture to hang on a wall."""
    import numpy as np; from PIL import Image; import os
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/earth/"); land, high = (np.asarray(Image.open(root + n).convert("RGB")).astype(np.float32) / 255 for n in ("base.webp", "heights.webp")); wide, tall = 1.5, 1.0
    X, Y = np.meshgrid(np.linspace(-1.75, 1.35, int(size * wide)), np.linspace(1.03, -1.03, size)); r2 = X * X + Y * Y; Z = np.sqrt(np.clip(1 - r2, 0, 1)); a, b = np.radians(lat), np.radians(lon); y = Y * np.cos(a) + Z * np.sin(a); z = Z * np.cos(a) - Y * np.sin(a); la, lo = np.arcsin(np.clip(y, -1, 1)), np.arctan2(X, z) + b
    at = lambda m: m[np.clip(((0.5 - la / np.pi) * m.shape[0]).astype(int), 0, m.shape[0] - 1), (((lo / (2 * np.pi) + 0.5) % 1) * m.shape[1]).astype(int) % m.shape[1]]
    up = at(high); sea = (up[..., :1] * 65280 + up[..., 1:2] * 255) < 12400; c = np.where(sea, np.array([0.02, 0.09, 0.24]), at(land) ** 1.3 * 0.9); rnd = np.random.default_rng(4); cloud = sum(np.asarray(Image.fromarray(rnd.random((5 * 2 ** k, 10 * 2 ** k)).astype(np.float32)).resize((2048, 1024), 3)) / 1.7 ** k for k in range(7)); cloud = (cloud - cloud.mean()) / cloud.std(); c = c + (0.95 - c) * np.clip(at(cloud)[..., None] * 0.55 - 0.15, 0, 0.92)
    sun = np.clip(X * -0.45 + Y * 0.35 + Z * 0.82, 0, 1)[..., None]; c = c * (sun * 1.1) + np.array([0.25, 0.5, 1.0]) * (1 - Z[..., None]) ** 3 * sun * 0.7; c = np.where(r2[..., None] < 1, c, np.array([0.10, 0.22, 0.45]) * np.exp(-np.clip(np.sqrt(r2) - 1, 0, 9) * 26)[..., None]); stars = (rnd.random(c.shape[:2]) > 0.9988) * rnd.random(c.shape[:2]); c = c + (r2 > 1.02)[..., None] * stars[..., None]
    im = bpy.data.images.new("earth", c.shape[1], c.shape[0], float_buffer=True); full = np.ones((*c.shape[:2], 4), np.float32); full[..., :3] = c[::-1]; im.pixels.foreach_set(full.ravel()); im.pack(); return im

def picture(image, x, z, w, h, y, much=1.0):
    """A picture that glows, upright on the far wall."""
    me = bpy.data.meshes.new("picture"); me.from_pydata([(x - w / 2, y, z - h / 2), (x + w / 2, y, z - h / 2), (x + w / 2, y, z + h / 2), (x - w / 2, y, z + h / 2)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[k], "uv", p) for k, p in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    m = bpy.data.materials.new("picture"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image = image; m.node_tree.links.new(t.outputs[0], b.inputs["Emission Color"]); m.node_tree.links.new(t.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.15; m["glow"] = much; return put("picture", me, m)

def books(x, y, z, long, seed, tall=(0.20, 0.30), deep=0.17, gap=0.12):
    """A row of books that stand along a wall from y on, some of them leaning, with a gap now and then."""
    rnd = random.Random(seed); to = y + long
    while y < to - 0.03:
        if rnd.random() < gap: y += 0.05 + 0.08 * rnd.random(); continue
        w, h = 0.016 + 0.026 * rnd.random(), tall[0] + (tall[1] - tall[0]) * rnd.random(); hue = rnd.choice(["#7a2f1b", "#2e3f4e", "#b8ac94", "#4b4f45", "#c7793a", "#22262b", "#8d9499", "#5d6b58", "#d9d2c2", "#3a2c3a"])
        lean = 0.10 * (rnd.random() < 0.12); box((x + 0.012 * rnd.random(), y + w / 2 + lean * h / 2, z + h / 2), (deep * (0.86 + 0.14 * rnd.random()), w - 0.0015, h), stuff("cloth", hue), 0.003, tilt=-lean)
        if rnd.random() < 0.4: box((x + deep / 2 - 0.004, y + w / 2 + lean * h / 2, z + h * 0.78), (0.012, w - 0.001, 0.012), stuff("metal", "#b08a4a"), 0)
        y += w + lean * h

def drape(name, m, across, along, at, folds=0.02, seed=0, thick=0.02):
    """Cloth that lies over something: `at(u, v)` gives where it lies, u and v from 0 to 1; it gets creases of its own."""
    V, F = [], []
    for i in range(across + 1):
        for j in range(along + 1):
            p = Vector(at(i / across, j / along)); n = noise.fractal(Vector((p.x * 3.1 + seed, p.y * 3.1, p.z * 3.1)), 0.9, 2.0, 5) + 0.6 * abs(noise.noise(Vector((p.x * 5 + seed, p.y * 2.2 + p.x * 3, p.z)))); V.append((p.x + folds * 0.35 * n, p.y + folds * 0.3 * n, p.z + folds * n))
    for i in range(across):
        for j in range(along): p = i * (along + 1) + j; F.append((p, p + along + 1, p + along + 2, p + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update(); o = put(name, me, m, True); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = thick; o.modifiers.new("u", "SUBSURF").render_levels = 1; return o

def screen(seed=0, wide=640, high=360, hue=(0.35, 0.75, 1.0)):
    """What a screen shows: lines that rise and fall, bars and rows of small marks, as a picture that glows. No letters."""
    import numpy as np
    rnd = np.random.default_rng(seed); c = np.zeros((high, wide, 3), np.float32) + np.array([0.010, 0.022, 0.034]); hue, warm = np.array(hue), np.array([1.0, 0.42, 0.10]); X = np.arange(wide)
    def slab(x0, x1, y0, y1, col, much=1.0): c[int(y0 * high):int(y1 * high), int(x0 * wide):int(x1 * wide)] = np.array(col) * much
    for x0, x1, y0, y1 in ((0.03, 0.62, 0.12, 0.62), (0.65, 0.97, 0.12, 0.40), (0.65, 0.97, 0.44, 0.94), (0.03, 0.62, 0.67, 0.94)): slab(x0, x1, y0, y1, hue, 0.05)
    slab(0.03, 0.22, 0.045, 0.075, hue, 0.8); slab(0.90, 0.97, 0.045, 0.075, warm, 0.9)
    for k in range(1, 5): y = 0.12 + 0.1 * k; slab(0.03, 0.62, y, y + 0.003, hue, 0.12)
    for n, (col, much) in enumerate(((hue, 1.0), (hue, 0.45), (warm, 1.0))):
        walk = np.cumsum(rnd.normal(0, 1, wide)); walk = np.convolve(walk, np.ones(25) / 25, "same"); walk = (walk - walk.min()) / max(1e-6, np.ptp(walk)); x = X[int(0.04 * wide):int(0.61 * wide)]; y = (0.58 - 0.40 * walk[x]) * high
        for d in range(-1, 2): c[np.clip((y + d).astype(int), 0, high - 1), x] = col * much
        if n == 0:
            for a, b in zip(x, y): c[int(b) + 2:int(0.62 * high), a] += hue * 0.07
    for k in range(18): h = 0.03 + 0.20 * rnd.random(); slab(0.045 + k * 0.032, 0.063 + k * 0.032, 0.93 - h, 0.93, warm if k == 11 else hue, 0.7)
    a, r = np.meshgrid(np.linspace(-1, 1, int(0.28 * high)), np.linspace(-1, 1, int(0.28 * high))); q = np.hypot(a, r); t = np.arctan2(a, -r); ring = (q < 0.95) & (q > 0.72); part = c[int(0.12 * high):int(0.12 * high) + a.shape[0], int(0.73 * wide):int(0.73 * wide) + a.shape[1]]; part[ring & (t < 1.9)] = hue * 0.9; part[ring & (t >= 1.9)] = hue * 0.18
    for k in range(9): y = 0.475 + k * 0.05; slab(0.67, 0.685, y, y + 0.022, warm if k in (2, 6) else hue, 0.8); slab(0.70, 0.70 + 0.05 + 0.17 * rnd.random(), y + 0.004, y + 0.016, hue, 0.4)
    im = bpy.data.images.new("screen", wide, high, float_buffer=True); full = np.ones((high, wide, 4), np.float32); full[..., :3] = c[::-1]; im.pixels.foreach_set(full.ravel()); im.pack(); return im

def stool(x, y, m, turn=0.0, high=0.46):
    rod((x, y, high), 0.17, 0.05, m, edge=0.02); rod((x, y, high - 0.035), 0.16, 0.02, stuff("plate", DARK), edge=0.004)
    for k in range(4): a = turn + k * 1.5708 + 0.785; tube([(x + 0.10 * math.cos(a), y + 0.10 * math.sin(a), high - 0.04), (x + 0.19 * math.cos(a), y + 0.19 * math.sin(a), 0.01)], 0.011, stuff("metal", STEEL))
    tube([(x + 0.155 * math.cos(a), y + 0.155 * math.sin(a), 0.17) for a in [turn + k * 0.5236 for k in range(13)]], 0.007, stuff("metal", STEEL))
