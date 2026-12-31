# Open Historia — things one can hold: how they are shaped and baked (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Runs with `pip install bpy pillow`. Centimetres, z up. What a thing is made of is worked out by nodes (grain, wear at the edges, dirt in the corners) and then baked into
# three pictures: colour, normal, and one with shade, roughness and metal. The game only ever loads the baked file. How: docs/integration/items/things.md
import math
import bpy
import numpy as np
from mathutils import Matrix, Vector

TAU = math.tau


def lin(hex_):
    if len(hex_) == 4: hex_ = '#' + ''.join(c * 2 for c in hex_[1:])
    return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1.,)


# --- Materials ------------------------------------------------------------------------------------------------------------------------------------------------
class Stuff:
    """One material. `color`, `rough`, `metal`, `high` are what comes out of the nodes; bake() reads them one after another."""
    ALL = {}

    def __init__(self, name):
        self.m = bpy.data.materials.new(name); Stuff.ALL[self.m.name] = self; self.m.use_nodes = True; self.t = self.m.node_tree; self.t.nodes.clear(); self.at = self.new("ShaderNodeTexCoord").outputs["Object"]; self.color = self.rough = self.metal = self.high = self.light = None; self.deep = .02

    def new(self, kind, **k):
        n = self.t.nodes.new(kind)
        for a, b in k.items(): setattr(n, a, b)
        return n

    def put(self, socket, value):
        if isinstance(value, bpy.types.NodeSocket): self.t.links.new(value, socket)
        else: socket.default_value = value

    def sum(self, op, a, b=0., c=0., clamp=False):
        n = self.new("ShaderNodeMath", operation=op, use_clamp=clamp)
        for s, v in zip(n.inputs, (a, b, c)): self.put(s, v)
        return n.outputs[0]

    def noise(self, scale, detail=4., rough=.55, bent=0., stretch=None):
        n = self.new("ShaderNodeTexNoise"); at = self.at
        if stretch: g = self.new("ShaderNodeMapping"); self.put(g.inputs[0], at); g.inputs["Scale"].default_value = stretch; at = g.outputs[0]
        self.put(n.inputs["Vector"], at); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = detail; n.inputs["Roughness"].default_value = rough; n.inputs["Distortion"].default_value = bent; return n.outputs[0]

    def cells(self, scale, what="Distance", feature="F1"):
        n = self.new("ShaderNodeTexVoronoi", feature=feature); self.put(n.inputs["Vector"], self.at); n.inputs["Scale"].default_value = scale; return n.outputs[what]

    def step(self, v, a, b): n = self.new("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); self.put(n.inputs[0], v); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return n.outputs[0]

    def hues(self, v, rows):
        n = self.new("ShaderNodeValToRGB"); r = n.color_ramp; self.put(n.inputs[0], v)
        while len(r.elements) < len(rows): r.elements.new(.5)
        for e, (p, c) in zip(r.elements, rows): e.position = p; e.color = lin(c)
        return n.outputs[0]

    def mix(self, f, a, b, way="MIX"):
        n = self.new("ShaderNodeMix", data_type="RGBA", blend_type=way); self.put(n.inputs[0], f); self.put(n.inputs[6], lin(a) if isinstance(a, str) else a); self.put(n.inputs[7], lin(b) if isinstance(b, str) else b); return n.outputs[2]

    def between(self, f, a, b): return self.sum("ADD", self.sum("MULTIPLY", a, self.sum("SUBTRACT", 1., f)), self.sum("MULTIPLY", b, f))

    def hollow(self, far): n = self.new("ShaderNodeAmbientOcclusion", samples=6, only_local=True); n.inputs["Distance"].default_value = far; return self.sum("SUBTRACT", 1., n.outputs["AO"])   # 1 deep in a corner

    def edge(self, r=.06):   # 1 on an edge: how far a rounded normal lies from the true one
        b = self.new("ShaderNodeBevel", samples=4); b.inputs["Radius"].default_value = r; g = self.new("ShaderNodeNewGeometry"); d = self.new("ShaderNodeVectorMath", operation="DOT_PRODUCT"); self.put(d.inputs[0], b.outputs[0]); self.put(d.inputs[1], g.outputs["Normal"]); return self.sum("SUBTRACT", 1., d.outputs["Value"], clamp=True)

    def up(self): g = self.new("ShaderNodeNewGeometry"); s = self.new("ShaderNodeSeparateXYZ"); self.put(s.inputs[0], g.outputs["Normal"]); return s.outputs[2]

    def height(self): s = self.new("ShaderNodeSeparateXYZ"); self.put(s.inputs[0], self.at); return s.outputs[2]

    def lit(self, where, color, bright=1.): e = self.new("ShaderNodeVectorMath", operation="SCALE"); e.inputs[0].default_value = lin(color)[:3]; self.put(e.inputs["Scale"], self.sum("MULTIPLY", where, bright, clamp=True)); self.light = e.outputs[0]; return self   # what shines out of the material itself: fire in a crack, a line of light

    def done(self, color, rough, metal, high=None, deep=.02): self.color, self.rough, self.metal, self.high, self.deep = color, rough, metal, high, deep; return self


# --- Shapes ---------------------------------------------------------------------------------------------------------------------------------------------------
class Thing:
    """Collects parts; each belongs to a `skin`: a drawn material of the finished file ("solid", "pearl", "glass", "glow")."""
    lit = clear = None   # how its people's light burns, and the colour of their glass, for a thing that doesn't say so itself (ways.py)
    def __init__(self, name): self.name = name; self.parts = []; self.m = Matrix.Identity(4); self.glow = self.glass = self.held = None

    def add(self, points, faces, stuff, skin="solid", smooth=40):
        me = bpy.data.meshes.new("part"); me.from_pydata([tuple(self.m @ Vector(p)) for p in points], [], [tuple(f) for f in faces]); me.validate(); me.update(); o = bpy.data.objects.new("part", me); bpy.context.collection.objects.link(o); me.materials.append(stuff.m); self.parts.append((o, skin, smooth)); return o

    def sheet(self, P, stuff, skin="solid", round_u=False, round_v=False, smooth=60, flip=False):
        """P[i][j]: a bent sheet of points."""
        P = np.asarray(P, float); a, b = P.shape[:2]; faces = []
        for i in range(a if round_u else a - 1):
            for j in range(b if round_v else b - 1):
                q = [i * b + j, ((i + 1) % a) * b + j, ((i + 1) % a) * b + (j + 1) % b, i * b + (j + 1) % b]; faces.append(q[::-1] if flip else q)
        return self.add(P.reshape(-1, 3), faces, stuff, skin, smooth)

    def turned(self, line, stuff, many=64, skin="solid", bend=None, smooth=50):
        """A line of [r, z], turned about z. `bend(r, z, a, n)` may move each point: returns r, z."""
        A = np.arange(many) / many * TAU; P = []
        for n, (r, z) in enumerate(line):
            P.append([((lambda q: (q[0] * math.cos(a), q[0] * math.sin(a), q[1]))(bend(r, z, a, n) if bend else (r, z))) for a in A])
        return self.sheet(P, stuff, skin, round_v=True, smooth=smooth, flip=False)

    def tube(self, path, r, stuff, many=12, skin="solid", closed=False, flat=1., smooth=60, ends=True):
        """A tube along a path; `r` a number or one for each point."""
        C = np.asarray(path, float); n = len(C); R = np.broadcast_to(np.asarray(r, float), n); T = np.roll(C, -1, 0) - np.roll(C, 1, 0)
        if not closed: T[0] = C[1] - C[0]; T[-1] = C[-1] - C[-2]
        T /= np.linalg.norm(T, axis=1)[:, None]; u = np.cross(T[0], [0, 0, 1.] if abs(T[0][2]) < .9 else [1., 0, 0]); u /= np.linalg.norm(u); P = []; U = []
        for k in range(n): u = u - T[k] * u.dot(T[k]); u /= np.linalg.norm(u); U.append(u.copy())
        if closed:   # (the frame has turned a little on its way round: spread that over all of it)
            e = U[-1] - T[0] * U[-1].dot(T[0]); e /= np.linalg.norm(e); off = math.atan2(np.cross(U[0], e).dot(T[0]), U[0].dot(e))
            for k in range(n): a = -off * k / n; U[k] = U[k] * math.cos(a) + np.cross(T[k], U[k]) * math.sin(a)
        for k in range(n):
            v = np.cross(T[k], U[k]); P.append([C[k] + (U[k] * math.cos(a) + v * math.sin(a) * flat) * R[k] for a in np.arange(many) / many * TAU])
        o = self.sheet(P, stuff, skin, round_u=closed, round_v=True, smooth=smooth)
        if ends and not closed:
            for ring, c, d in ((P[0], C[0], -T[0]), (P[-1], C[-1], T[-1])): self.sheet([ring, [c + (p - c) * .7 + d * np.linalg.norm(p - c) * .22 for p in ring], [c + (p - c) * .02 + d * np.linalg.norm(p - c) * .3 for p in ring]], stuff, skin, round_v=True, smooth=smooth, flip=ring is P[0])
        return o

    def plate(self, outline, thick, stuff, holes=(), bevel=.05, skin="solid", smooth=35):
        """A flat piece with a rounded edge, lying in x and y."""
        cu = bpy.data.curves.new("plate", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = thick / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 2; cu.offset = -bevel
        for line in (outline, *holes):
            s = cu.splines.new("POLY"); s.points.add(len(line) - 1); s.use_cyclic_u = True
            for p, (x, y) in zip(s.points, line): p.co = (x, y, 0, 1)
        o = bpy.data.objects.new("plate", cu); bpy.context.collection.objects.link(o); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); pts = [tuple(v.co) for v in me.vertices]; f = [tuple(p.vertices) for p in me.polygons]; bpy.data.meshes.remove(me); return self.add(pts, f, stuff, skin, smooth)

    def ball(self, at, r, stuff, skin="solid", many=24, squash=(1, 1, 1)):
        L = [[(at[0] + r * squash[0] * math.sin(t) * math.cos(a), at[1] + r * squash[1] * math.sin(t) * math.sin(a), at[2] - r * squash[2] * math.cos(t)) for a in np.arange(many) / many * TAU] for t in np.linspace(.004, math.pi - .004, many // 2)]
        return self.sheet(L, stuff, skin, round_v=True)

    def melted(self, make, grain, soft=6, faces=None, stuff=None):
        """What `make()` adds becomes one body without seams (`grain`: how fine, centimetres), then smooth, and no more than `faces` triangles."""
        n = len(self.parts); make(); mine = [p[0] for p in self.parts[n:]]; del self.parts[n:]; bpy.ops.object.select_all(action="DESELECT")
        for o in mine: o.select_set(True)
        o = bpy.context.view_layer.objects.active = mine[0]
        if len(mine) > 1: bpy.ops.object.join()
        for kind, k in (("REMESH", dict(mode="VOXEL", voxel_size=grain)), ("SMOOTH", dict(factor=.5, iterations=soft)), *([("DECIMATE", dict(ratio=1.))] if faces else [])):
            m = o.modifiers.new(kind, kind)
            for a, b in k.items(): setattr(m, a, b)
            if kind == "DECIMATE": m.ratio = min(1., faces / max(1, sum(len(f.vertices) - 2 for f in o.data.polygons)))
            bpy.ops.object.modifier_apply(modifier=m.name)
        o.data.materials.clear(); o.data.materials.append(stuff.m); self.parts.append((o, "solid", 80)); return o

    def moved(self, m):
        own = self
        class In:
            def __enter__(s): s.was = own.m; own.m = own.m @ m
            def __exit__(s, *_): own.m = s.was
        return In()


def turn(axis, a): return Matrix.Rotation(a, 4, axis)
def shift(*p): return Matrix.Translation(Vector(p))
def curve(points, many, closed=False):
    """A smooth line through some points."""
    P = np.asarray(points, float); n = len(P); out = []; segs = n if closed else n - 1
    for s in range(segs):
        p0, p1, p2, p3 = (P[(s + k) % n] for k in (-1, 0, 1, 2)) if closed else (P[max(0, s - 1)], P[s], P[s + 1], P[min(n - 1, s + 2)])
        for t in np.arange(many) / many: out.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    if not closed: out.append(P[-1])
    return np.array(out)


# --- Baking ---------------------------------------------------------------------------------------------------------------------------------------------------
def start():
    Stuff.ALL.clear(); bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.use_denoising = False; return s


def finish(thing, out, size=1024, samples=24, most=30000, far=.09, quality=88):
    """Joins the parts of each skin, takes away what is more than `most` triangles, unwraps all of them onto one sheet, bakes, and writes <name>.glb. `far`: how many of its triangles are left from further off."""
    import os
    scene = bpy.context.scene; made = {}
    for o, skin, smooth in thing.parts:
        o.data.shade_smooth()
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=.0008); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode="OBJECT"); o.data.set_sharp_from_angle(angle=math.radians(smooth)); o.select_set(False); made.setdefault(skin, []).append(o)
    whole = {}
    for skin, parts in made.items():
        bpy.ops.object.select_all(action="DESELECT")
        for o in parts: o.select_set(True)
        bpy.context.view_layer.objects.active = parts[0]
        if len(parts) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.name = o.data.name = skin; whole[skin] = o
    baked = [o for skin, o in whole.items() if skin not in ("glass", "glow")]; many = sum(len(f.vertices) - 2 for o in whole.values() for f in o.data.polygons)
    if many > most:
        for o in baked: bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; m = o.modifiers.new("fewer", "DECIMATE"); m.ratio = most / many; bpy.ops.object.modifier_apply(modifier="fewer")
    bpy.ops.object.select_all(action="DESELECT")
    for o in baked: o.data.uv_layers.new(name="UVMap"); o.select_set(True)
    bpy.context.view_layer.objects.active = baked[0]; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.003, area_weight=.2, scale_to_bounds=False); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.004, rotate=True); bpy.ops.object.mode_set(mode="OBJECT")
    stuffs = [Stuff.ALL[m.name] for m in {m for o in baked for m in o.data.materials}]; pictures = {}
    corners = np.array([list(o.matrix_world @ Vector(c)) for o in whole.values() for c in o.bound_box]); wide = float(np.linalg.norm(corners.max(0) - corners.min(0)))
    for s in stuffs: hasattr(s, "fit") and s.fit(max(.45, (wide / 18) ** .72))
    shines = any(s.light is not None for s in stuffs)
    for what in ("color", "how", "normal", "shade", *(("light",) if shines else ())):
        im = bpy.data.images.new(what, size, size, float_buffer=what not in ("color", "light")); im.colorspace_settings.name = "sRGB" if what in ("color", "light") else "Non-Color"; pictures[what] = im
        for s in stuffs:
            t = s.t
            for n in [n for n in t.nodes if n.name.startswith("out")]: t.nodes.remove(n)
            tex = t.nodes.new("ShaderNodeTexImage"); tex.name = "out-image"; tex.image = im; o_ = t.nodes.new("ShaderNodeOutputMaterial"); o_.name = "out-put"
            if what == "how":   # (how rough in red, how much metal in green)
                e = t.nodes.new("ShaderNodeEmission"); e.name = "out-e"; b = t.nodes.new("ShaderNodeCombineColor"); b.name = "out-c"; s.put(b.inputs[0], s.rough); s.put(b.inputs[1], s.metal); t.links.new(b.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o_.inputs[0])
            elif what in ("color", "light"):
                e = t.nodes.new("ShaderNodeEmission"); e.name = "out-e"; v = getattr(s, what) if getattr(s, what) is not None else "#000000"
                if isinstance(v, str): v = lin(v)
                if isinstance(v, (int, float)): v = (v, v, v, 1)
                s.put(e.inputs[0], v); t.links.new(e.outputs[0], o_.inputs[0])
            else:
                p = t.nodes.new("ShaderNodeBsdfDiffuse"); p.name = "out-p"; t.links.new(p.outputs[0], o_.inputs[0])
                if what == "normal" and s.high is not None: b = t.nodes.new("ShaderNodeBump"); b.name = "out-b"; b.inputs["Strength"].default_value = 1; b.inputs["Distance"].default_value = s.deep; s.put(b.inputs["Height"], s.high); t.links.new(b.outputs[0], p.inputs["Normal"])
            t.nodes.active = tex
        scene.cycles.samples = samples if what != "shade" else samples * 2; scene.render.bake.margin = 8
        if what == "shade" and scene.world is None: scene.world = bpy.data.worlds.new("w"); scene.world.light_settings.distance = 6
        for n, o in enumerate(baked):
            bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
            hidden = [q for k, q in whole.items() if k in ("glass", "glow")]
            for q in hidden: q.hide_render = True
            bpy.ops.object.bake(type={"normal": "NORMAL", "shade": "AO"}.get(what, "EMIT"), use_clear=n == 0)
        print(thing.name, what, flush=True)
    get = lambda k: np.array(pictures[k].pixels[:], np.float32).reshape(size, size, 4)
    orm = np.ones((size, size, 4), np.float32); orm[..., 0] = get("shade")[..., 0]; how = get("how"); orm[..., 1] = np.clip(how[..., 0], .04, 1); orm[..., 2] = how[..., 1]
    im = bpy.data.images.new("orm", size, size, float_buffer=False); im.colorspace_settings.name = "Non-Color"; im.pixels = orm.ravel(); os.makedirs(out, exist_ok=True)
    for k, i in (("color", pictures["color"]), ("orm", im), ("normal", pictures["normal"]), *((("light", pictures["light"]),) if shines else ())): i.filepath_raw = os.path.join(out, f"{thing.name}-{k}.png"); i.file_format = "PNG"; i.save(); i.source = "FILE"
    for skin, o in whole.items():
        m = bpy.data.materials.new(skin); m.use_nodes = True; t = m.node_tree; p = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); o.data.materials.clear(); o.data.materials.append(m)
        for f in o.data.polygons: f.material_index = 0
        if skin in ("glass", "glow"): continue   # (what these are is said where they are drawn: src/Game/Space/things/things.js)
        c, r, n = (t.nodes.new("ShaderNodeTexImage") for _ in range(3)); c.image, r.image, n.image = pictures["color"], im, pictures["normal"]; s = t.nodes.new("ShaderNodeSeparateColor"); k = t.nodes.new("ShaderNodeNormalMap")
        t.links.new(c.outputs[0], p.inputs["Base Color"]); t.links.new(r.outputs[0], s.inputs[0]); t.links.new(s.outputs[1], p.inputs["Roughness"]); t.links.new(s.outputs[2], p.inputs["Metallic"]); t.links.new(n.outputs[0], k.inputs["Color"]); t.links.new(k.outputs[0], p.inputs["Normal"])
        if shines: l = t.nodes.new("ShaderNodeTexImage"); l.image = pictures["light"]; t.links.new(l.outputs[0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 2.2
        g = bpy.data.node_groups.get("glTF Material Output") or bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
        if not g.interface.items_tree: g.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
        gn = t.nodes.new("ShaderNodeGroup"); gn.node_tree = g; t.links.new(s.outputs[0], gn.inputs["Occlusion"])
    # The same again with a tenth of the triangles, for whoever stands further off. (The same pictures lie on it.)
    for skin, o in list(whole.items()):
        q = o.copy(); q.data = o.data.copy(); q.name = q.data.name = f"{skin}-far"; bpy.context.collection.objects.link(q); m = q.modifiers.new("far", "DECIMATE"); m.ratio = max(far, min(1., 140 / max(1, len(q.data.polygons))))   # (never so few that a thin line of light is gone)
        bpy.ops.object.select_all(action="DESELECT"); q.select_set(True); bpy.context.view_layer.objects.active = q; bpy.ops.object.modifier_apply(modifier="far"); whole[f"{skin}-far"] = q
    bpy.ops.object.select_all(action="DESELECT")
    for o in whole.values(): o.hide_render = False; o.scale = (.01,) * 3; o.select_set(True)
    bpy.context.view_layer.objects.active = next(iter(whole.values())); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    file = os.path.join(out, f"{thing.name}.glb"); bpy.ops.export_scene.gltf(filepath=file, export_format="GLB", use_selection=True, export_image_format="WEBP", export_image_quality=quality, export_tangents=False, export_yup=True)
    count = lambda far: sum(len(f.vertices) - 2 for k, o in whole.items() if k.endswith("-far") == far for f in o.data.polygons); import json; json.dump(dict(glow=thing.glow or thing.lit, glass=thing.glass or thing.clear, held=thing.held), open(os.path.join(out, f"{thing.name}.json"), "w")); print(thing.name, "triangles", count(False), "far", count(True), "KB", os.path.getsize(file) // 1024, flush=True)
