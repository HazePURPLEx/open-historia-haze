"""A found model made ready to be the body of a superweapon: light enough for the game, its longest side one long and its middle at 0, y up as in its file.
python body.py <model.glb> <key> <out folder> [triangles] [size of its pictures]   gives <key>.bin and <key>-colour.webp, <key>-make.webp (what shines, how rough, how much of a metal), <key>-face.webp (which way it faces, how shut in it is)
The .bin: how long its table is (4 bytes), the table, then of each part its corners (18 bytes each: where, which way it faces, 1 where it was cut open, its place on the pictures) and which three make a face: as scripts/space-age/ship-looks/bake.py lays them. A part is an object of the file, by
its name (only one: `hull`; or what SHAPED makes of it). Read by src/Game/Space/weapons/look/body.js; which weapon wears it is said in src/Game/Space/weapons/bodies.js. Needs Python 3.13 with bpy 5.2.6, numpy and pillow."""
import bpy, bmesh, io, json, struct, sys, numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image
file, key, folder, most, size = sys.argv[1], sys.argv[2], sys.argv[3], int((sys.argv + [""] * 6)[4] or 120000), int((sys.argv + [""] * 6)[5] or 2048)

# --- Its pictures, out of the file as they are.
raw = open(file, "rb").read(); long = struct.unpack("<I", raw[12:16])[0]; told = json.loads(raw[20:20 + long]); body = raw[28 + long:]; m = told["materials"][0]; pbr = m.get("pbrMetallicRoughness", {})
def picture(one, way="RGB"):
    if not one: return None
    texture = told["textures"][one["index"]]; source = texture.get("source", texture.get("extensions", {}).get("EXT_texture_webp", {}).get("source")); view = told["bufferViews"][told["images"][source]["bufferView"]]; at = view.get("byteOffset", 0)
    return np.asarray(Image.open(io.BytesIO(body[at:at + view["byteLength"]])).convert(way).resize((size, size), Image.LANCZOS), np.float32) / 255
flat = lambda *c: np.tile(np.array(c, np.float32), (size, size, 1))
colour, made, face, shine = picture(pbr.get("baseColorTexture")), picture(pbr.get("metallicRoughnessTexture")), picture(m.get("normalTexture")), picture(m.get("emissiveTexture"))
colour = flat(0.5, 0.5, 0.5) if colour is None else colour; made = flat(1, pbr.get("roughnessFactor", 0.6), pbr.get("metallicFactor", 0.6)) if made is None else made; face = flat(0.5, 0.5, 1) if face is None else face
light = np.zeros((size, size), np.float32) if shine is None else shine.max(-1) * max([0, *m.get("emissiveFactor", [0])]); colour = np.where(light[..., None] > 0.1, np.maximum(colour, shine if shine is not None else 0), colour)

# (A file that doesn't say what shines: what is bright and strongly coloured does.)
if shine is None: low_, high_ = colour.min(-1), colour.max(-1); light = np.clip((high_ - low_ - 0.3) / 0.25, 0, 1) * np.clip((high_ - 0.4) / 0.25, 0, 1)

# --- Its shape: fewer faces, and how shut in each place of it is.
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=file); s = bpy.context.scene; objects = [o for o in s.objects if o.type == "MESH"]; all_ = sum(len(o.data.polygons) for o in objects)
def alone(o): [q.select_set(False) for q in s.objects]; o.select_set(True); bpy.context.view_layer.objects.active = o
def fewer(o, ratio): d = o.modifiers.new("d", "DECIMATE"); d.ratio = min(1, ratio); d.use_collapse_triangulate = True; alone(o); bpy.ops.object.modifier_apply(modifier="d")
for o in objects:
    o.data.transform(o.matrix_world); o.matrix_world.identity(); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); b.to_mesh(o.data); b.free()
    if all_ > most: fewer(o, most / all_)

# What is changed in a model, so that it is a weapon of ours. Here x is along it (its bow at -x), y across and z up, its longest side from -1 to 1.
def piece(o, name, planes, closed=True):
    """A copy of what lies on the far side of every plane (a point of it, and which way that is), its cuts closed."""
    q = o.copy(); q.data = o.data.copy(); q.name = q.data.name = name; s.collection.objects.link(q); b = bmesh.new(); b.from_mesh(q.data); uv = b.loops.layers.uv.active; shut = b.faces.layers.int.get("shut") or b.faces.layers.int.new("shut")
    for at, way in planes:
        r = bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=at, plane_no=way, clear_inner=True, dist=1e-6)
        if not closed: continue
        new = bmesh.ops.triangulate(b, faces=bmesh.ops.holes_fill(b, edges=[e for e in r["geom_cut"] if isinstance(e, bmesh.types.BMEdge)], sides=0)["faces"])["faces"]
        for f in new:
            f[shut] = 1
            for l in f.loops: other = next((n for n in l.vert.link_loops if n.face not in new), None); l[uv].uv = other[uv].uv if other else (0, 0)
    b.to_mesh(q.data); b.free(); return q
def put(o, turn=(0, 0, 0), size=(1, 1, 1), at=(0, 0, 0)):
    """Turned and made larger round its own middle, then moved."""
    v = np.array([q.co for q in o.data.vertices]); mid = Vector((v.min(0) + v.max(0)) / 2); o.data.transform(Matrix.Translation(mid + Vector(at)) @ Euler(turn).to_matrix().to_4x4() @ Matrix.Diagonal((*size, 1)) @ Matrix.Translation(-mid)); size[0] * size[1] * size[2] < 0 and o.data.flip_normals(); return o
def one(name, rows):
    alone(rows[0]); [q.select_set(True) for q in rows]; bpy.ops.object.join(); rows[0].name = name; return rows[0]
def sunderer(o):
    """Its bow in two halves, which open; no high tower, but a low bridge out of one of its gun pods; and two engines more, out of its own."""
    HALF, LOW = 0.05, 0.118; x, y, z = (1, 0, 0), (0, 1, 0), (0, 0, 1); back = lambda v: tuple(-q for q in v)
    pod = piece(o, "pod", [((0, 0.2, 0), y), ((0.0, 0, 0), x)]); drive = piece(o, "drive", [((0.62, 0, 0), x), ((0, 0.035, 0), y), ((0, 0.19, 0), back(y)), ((0, 0, -0.035), z), ((0, 0, 0.1), back(z))])
    stern = piece(o, "stern", [((HALF, 0, 0), x), ((0, 0, LOW), back(z))]); left, right = (piece(o, n, [((HALF, 0, 0), back(x)), ((0, 0, 0), w), (tuple(0.2 * q for q in w), back(w))]) for n, w in (("left", y), ("right", back(y))))
    rows = [stern, *(piece(o, "tips", [((HALF, 0, 0), back(x)), (tuple(0.2 * q for q in w), w)]) for w in (y, back(y)))]
    for n in (1, -1): q = drive.copy(); q.data = drive.data.copy(); s.collection.objects.link(q); rows.append(put(q, size=(1.15, n * 1.05, 1.1), at=(-0.02, 0.18 if n > 0 else -0.405, -0.02)))
    v = np.array([q.co for q in pod.data.vertices]); mid = (v.min(0) + v.max(0)) / 2; rows.append(put(pod, size=(0.86, 1.05, 0.8), at=(0.42 - mid[0], -mid[1], 0.098 - mid[2])))
    bpy.data.objects.remove(drive); bpy.data.objects.remove(o); return [one("hull", rows), left, right]
SHAPED = {"sunderer": sunderer}
if key in SHAPED: objects = SHAPED[key](one("all", objects))
for o in objects: o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=0.6)
at = [np.array([o.matrix_world @ v.co for v in o.data.vertices]) for o in objects]; low, high = np.min([v.min(0) for v in at], 0), np.max([v.max(0) for v in at], 0); mid, span = (low + high) / 2, (high - low).max()
s.render.engine = "CYCLES"; s.cycles.samples = 12; s.cycles.use_denoising = False; w = s.world = bpy.data.worlds.new("w"); w.light_settings.distance = span * 0.05; part = min(size, 1024); im = bpy.data.images.new("shut", part, part, float_buffer=True, is_data=True)
t = bpy.data.materials.new("shut"); t.use_nodes = True; n = t.node_tree.nodes.new("ShaderNodeTexImage"); n.image = im; t.node_tree.nodes.active = n
for k, o in enumerate(objects): o.data.materials.clear(); o.data.materials.append(t); alone(o); bpy.ops.object.bake(type="AO", margin=8, use_clear=k == 0)
a = np.empty(part * part * 4, np.float32); im.pixels.foreach_get(a); shut = np.asarray(Image.fromarray((np.clip(a.reshape(part, part, 4)[::-1, :, 0], 0, 1) * 255).astype("u1")).resize((size, size), Image.BICUBIC), np.float32) / 255
def save(name, v): Image.fromarray((np.clip(v, 0, 1) * 255 + 0.5).astype("u1")).save(f"{folder}/{key}-{name}.webp", quality=86, method=6)
save("colour", colour); save("make", np.stack([light, made[..., 1], made[..., 2]], -1)); save("face", np.stack([face[..., 0], face[..., 1], shut], -1))

# --- (Here z is up; in the game y is, and z towards him.)
turned = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); big, data, table = 0.5, b"", {"parts": {}}
for o in objects:
    me = o.data; me.calc_loop_triangles(); count = len(me.loops); f = np.empty(count, int); me.loops.foreach_get("vertex_index", f); v = np.array([o.matrix_world @ q.co for q in me.vertices])[f]; no = np.empty(count * 3); me.corner_normals.foreach_get("vector", no); no = turned(no.reshape(-1, 3) @ np.array(o.matrix_world.to_3x3()).T); uv = np.empty(count * 2); me.uv_layers[0].data.foreach_get("uv", uv)
    tri = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get("loops", tri); a = np.zeros(count, [("at", "<i2", 3), ("n", "i1", 3), ("x", "i1"), ("uv", "<u2", 2), ("rest", "u1", 4)]); inner = me.attributes.get("shut"); a["x"] = 0 if inner is None else np.array([q.value for q in inner.data])[np.repeat(np.arange(len(me.polygons)), [len(q.vertices) for q in me.polygons])]; a["at"] = np.round(turned((v - mid) / span) / big * 32767); a["n"] = np.round(no / (np.linalg.norm(no, axis=1)[:, None] + 1e-9) * 127); a["uv"] = np.round((uv.reshape(-1, 2) % 1.0) * 65535)
    u, back = np.unique(a[tri], return_inverse=True); table["parts"]["hull" if len(objects) == 1 else o.name.split(".")[0]] = {"at": len(data), "points": len(u), "corners": len(back)}; data += u.tobytes() + back.reshape(-1).astype("<u4").tobytes()
table["big"] = big; table["sides"] = [round(float(q), 4) for q in turned((high - low)[None] / span)[0] * [1, 1, -1]]; head = json.dumps(table).encode(); head += b" " * (-len(head) % 4); open(f"{folder}/{key}.bin", "wb").write(len(head).to_bytes(4, "little") + head + data); print("DONE", key, table)
