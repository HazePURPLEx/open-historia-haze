"""A ship of white.py for the game: its wear laid into its pictures for good, its glass, and whoever sits behind it.
python bake.py <key> <out folder> [size of its pictures, 0 for its shape alone]   gives <key>.bin and <key>-colour.webp, <key>-make.webp (light, roughness, metal), <key>-face.webp (which way it faces, and how shut in it is)
The .bin: how long its table is (4 bytes), the table, then of each part its corners (16 bytes each) and which three make a face. Read by src/Game/Space/fly/found.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, json, numpy as np, film, kit, white
from PIL import Image
METRES = 6.4  # of src/runtime/space/shipSizes.js
key, folder, size = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 2048
film.begin(64, 64, 6); white.matter(); white.ship(key, burn=0); s = bpy.context.scene; s.cycles.use_denoising = False; objects = {o.name.split(".")[0]: o for o in s.objects if o.type == "MESH"}
hull = objects[key]; m = kit.MATS[key]; t = m.node_tree; p = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); out = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL")
def baked(link):
    im = bpy.data.images.new("b", size, size, float_buffer=True, alpha=False, is_data=True); n = t.nodes.new("ShaderNodeTexImage"); n.image = im; e = t.nodes.new("ShaderNodeEmission"); t.links.new(link, e.inputs[0]); t.links.new(e.outputs[0], out.inputs[0]); [setattr(q, "select", False) for q in t.nodes]; n.select = True; t.nodes.active = n
    [o.select_set(False) for o in s.objects]; hull.select_set(True); bpy.context.view_layer.objects.active = hull; bpy.ops.object.bake(type="EMIT", margin=12); a = np.empty(size * size * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(size, size, 4)[::-1, :, :3]
def save(name, a): Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{folder}/{key}-{name}.webp", quality=88, method=6)
source = lambda name: p.inputs[name].links[0].from_socket; joined = lambda *rows: (lambda n: ([t.links.new(v, n.inputs[k]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[k], "default_value", v) for k, v in enumerate(rows)], n.outputs[0])[1])(t.nodes.new("ShaderNodeCombineColor"))
if size:
    much = p.inputs["Emission Strength"].links[0].from_node.inputs[0].links[0].from_socket
    colour = baked(source("Base Color")); save("colour", np.where(colour <= 0.0031308, colour * 12.92, 1.055 * np.maximum(colour, 1e-6) ** (1 / 2.4) - 0.055)); save("make", baked(joined(much, source("Roughness"), source("Metallic"))))
    ao = t.nodes.new("ShaderNodeAmbientOcclusion"); ao.samples = 8; ao.inputs["Distance"].default_value = 2.2; shut = baked(ao.outputs["AO"]); nor = next(n for n in t.nodes if n.type == "NORMAL_MAP").inputs["Color"].links[0].from_node.image; w, h = nor.size; a = np.empty(w * h * 4, np.float32); nor.pixels.foreach_get(a); a = np.asarray(Image.fromarray((a.reshape(h, w, 4)[::-1, :, :3] * 255 + 0.5).astype(np.uint8)).resize((size, size), Image.LANCZOS), np.float32) / 255; save("face", np.stack([a[..., 0], a[..., 1], shut[..., 0]], -1))
# --- Its shape. Here x is right, y ahead and z up; in the game z is behind him and y up.
def corners(o):
    me = o.data; me.calc_loop_triangles(); n = len(me.loops); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", v); v = v.reshape(-1, 3); f = np.empty(n, int); me.loops.foreach_get("vertex_index", f); no = np.empty(n * 3); me.corner_normals.foreach_get("vector", no); uv = np.zeros(n * 2); me.uv_layers and me.uv_layers[0].data.foreach_get("uv", uv); tri = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get("loops", tri)
    m = np.array(o.matrix_world); return (v[f] @ m[:3, :3].T + m[:3, 3])[tri], (no.reshape(-1, 3) @ m[:3, :3].T)[tri], uv.reshape(-1, 2)[tri]
turned = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); big = max(abs(turned(corners(hull)[0])).max(), 1) / METRES * 1.02; data, table = b"", {"long": white.SHIPS[key]["long"] / METRES, "big": big, "parts": {}}
S = white.grown(white.SHIPS[key]); there = lambda x, y, z: [round(v / METRES, 4) for v in (x, z, -y)]; sides = lambda x: (1, -1) if x else (1,)
table["engines"] = [{"at": there(s_ * x, y, z), "r": round(r / METRES, 4), "long": round(l / METRES, 4)} for x, y, z, r, l in S["engines"] for s_ in sides(x)]; table["muzzles"] = [there(s_ * x, y + l, z) for x, y, z, l in S["guns"] for s_ in sides(x)]; table["glow"] = S["glow"]
def put(name, v, n, rest):
    """`rest`: what goes with a corner in 6 bytes: where it is on the pictures, or its colour, roughness, metal and light."""
    global data; a = np.empty(len(v), [("at", "<i2", 3), ("n", "i1", 3), ("x", "i1"), ("rest", "u1", 8)]); a["at"] = np.round(turned(v) / METRES / big * 32767); n = turned(n); a["n"] = np.round(n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9) * 127); a["x"] = 0; a["rest"] = rest; u, back = np.unique(a, return_inverse=True); table["parts"][name] = {"at": len(data), "points": len(u), "corners": len(back)}; data += u.tobytes() + back.reshape(-1).astype("<u4").tobytes(); print(name, len(u), len(back) // 3)
def pictured(o): v, n, uv = corners(o); q = np.round((uv % 1.0) * 65535).astype("<u2"); return v, n, np.concatenate([q.view("u1").reshape(-1, 4), np.zeros((len(v), 4), "u1")], 1)
for name, o in (("hull", hull), ("glass", objects[key + "-glass"])): put(name, *pictured(o))
def look(m):
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if b is None: e = next(n for n in m.node_tree.nodes if n.type == "EMISSION"); return (*e.inputs[0].default_value[:3], 1.0, 0.0, 1.0)
    r = b.inputs["Roughness"]; r = r.links[0].from_node.inputs[2].default_value + 0.15 if r.links else r.default_value; col = b.inputs["Emission Color"].default_value[:3] if b.inputs["Emission Color"].default_value[0] != 1 else (0.3, 0.3, 0.3); return (*col, r, b.inputs["Metallic"].default_value, 0.0)
rows = []
for o in s.objects:
    if o.type != "MESH" or o in (hull, objects[key + "-glass"]) or not o.data.materials: continue
    m = o.data.materials[0]; flyer = m.name.startswith("flyer")
    if flyer: d = o.modifiers.new("d", "DECIMATE"); d.ratio = 6000 / len(o.data.polygons); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="d"); o.data.shade_smooth()
    v, n, uv = corners(o); l = np.tile(np.array([*(0, 0, 0), 0.4, 0.2, 0.0] if flyer else look(m)), (len(v), 1))
    if flyer: im = next(q for q in m.node_tree.nodes if q.type == "TEX_IMAGE").image; l[:, :3] = white.sample(im, uv)
    l[:, :3] = np.clip(l[:, :3], 0, 1) ** (1 / 2.2); rows.append((v, n, np.concatenate([np.round(np.clip(l, 0, 1) * 255).astype("u1"), np.zeros((len(v), 2), "u1")], 1)))
put("rest", *(np.concatenate(q) for q in zip(*rows))); head = json.dumps(table).encode(); head += b" " * (-len(head) % 4); open(f"{folder}/{key}.bin", "wb").write(len(head).to_bytes(4, "little") + head + data); print("DONE", key, big)
