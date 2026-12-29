"""The light body gets its picture layout, and the fine model's colours and relief are drawn on to it, in three pictures of their own: skin, hair, wear.
python bake.py <big.blend of bust.py> <high.npz> <face.npz> <under.npz> <out folder> [pixels]"""
import json, sys, time, bpy, numpy as np, xatlas
src, high, face, under, out = sys.argv[1:6]; PX = int((sys.argv[6:7] or [2048])[0]); t0 = time.time(); say = lambda *a: print(f"{time.time() - t0:5.0f}s", *a, flush=True)
bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene; big = next(o for o in S.objects if o.type == "MESH"); f, u = np.load(face), np.load(under)
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = 1; S.cycles.use_denoising = False; S.render.bake.margin = 6; S.render.bake.use_selected_to_active = True
def normals(P, F): n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P); [np.add.at(N, F[:, k], n) for k in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
def weld(P): _, first, inv = np.unique(np.round(P / 2e-6).astype(np.int64), axis=0, return_index=True, return_inverse=True); return first, inv.ravel()
def mesh(name, P, F, N=None, UV=None, tint=None, kinds=None, mats=()):
    me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set("co", P.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set("vertex_index", F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, F.size, 3, dtype=np.int32)); me.update(); me.shade_smooth()
    if UV is not None: me.uv_layers.new(name="uv").data.foreach_set("uv", UV[F.ravel()].astype(np.float32).ravel())
    if tint is not None: me.attributes.new("tint", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.c_[tint, np.ones(len(P))].astype(np.float32).ravel())
    if N is not None: me.normals_split_custom_set_from_vertices(N.tolist())
    for m in mats: me.materials.append(m)
    if kinds is not None: me.polygons.foreach_set("material_index", kinds.astype(np.int32))
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); return o
# The fine model, straightened.
P0 = np.load(high)["P"].astype(float); me = big.data; big.matrix_world = __import__("mathutils").Matrix.Identity(4); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); raw = co.reshape(-1, 3); file = np.stack([raw[:, 0], raw[:, 2], -raw[:, 1]], 1)
order = np.load(high)["key"]
from scipy.spatial import cKDTree
_, i = cKDTree(order).query(file, workers=-1); at = P0[i]; me.vertices.foreach_set("co", at.astype(np.float32).ravel()); T = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", T); N = normals(P0, i[T.reshape(-1, 3)])[i]; me.normals_split_custom_set_from_vertices(N.astype(np.float32)); me.update(); say("fine model", len(T) // 3)
# What the light body is made of: (points, faces, normals, from which part, how large it is drawn, its place in the whole).
V, T, lab, n0 = f["V"], f["T"], f["lab"], int(f["n0"]); VN = normals(V, T); groups = {"skin": [], "hair": [], "wear": []}
for name, which, size in (("skin", lab == 0, 1.0), ("skin", (lab >= 3) & (lab != 5) & (lab != 6), 0.55), ("skin", (lab == 5) | (lab == 6), 0.8), ("hair", lab == 1, 1.0), ("wear", lab == 2, 1.0)): groups[name].append(("bust", V, T[which], VN, size))
SIZE = json.loads(str(u["sizes"])) if "sizes" in u else {"trousers": 0.36, "boots": 0.62, "coat": 0.86, "belt": 1.0, "sleeveL": 0.8, "sleeveR": 0.8, "handL": 0.62, "handR": 0.62}
for name in u["names"]: P, F = u[f"low/{name}/P"], u[f"low/{name}/F"]; first, inv = weld(P); groups["skin" if name.startswith("hand") else "wear"].append((name, P, F, normals(P[first], inv[F])[inv], SIZE[name]))
light, saved = {}, {}
for g, parts in groups.items():
    a = xatlas.Atlas(); keep = []
    for name, P, F, N, size in parts: k, i = np.unique(F, return_inverse=True); a.add_mesh((P[k] * size).astype(np.float32), i.reshape(-1, 3).astype(np.uint32), N[k].astype(np.float32)); keep.append((name, k, P, N))
    c = xatlas.ChartOptions(); c.max_cost = 6.0 if g == "skin" else 3.0; c.max_iterations = 2; p = xatlas.PackOptions(); p.resolution = PX; p.padding = 4; p.bilinear = True; p.create_image = False; a.generate(c, p); Ps, Ns, Us, Fs, src_, idx, base = [], [], [], [], [], [], 0
    for m, (name, k, P, N) in enumerate(keep): v, F, UV = a[m]; k = k[v]; Ps.append(P[k]); Ns.append(N[k]); Us.append(UV); Fs.append(F.astype(int) + base); base += len(k); src_ += [name] * len(k); idx.append(k)
    P, N, UV, F = map(np.concatenate, (Ps, Ns, Us, Fs)); say(g, len(F), "faces", a.chart_count, "charts", a.width, a.height, "full", round(a.utilization, 2)); part = np.array(src_); saved |= {f"{g}/P": P, f"{g}/N": N, f"{g}/UV": UV, f"{g}/F": F, f"{g}/part": part, f"{g}/index": np.concatenate(idx)}; bust = (part[F[:, 0]] == "bust") & np.isin(np.concatenate(idx)[F[:, 0]], np.unique(T[lab <= 2])); light[g] = (P, F, N, UV, bust, part[F[:, 0]])   # (eyelids' edges, teeth and the inside of the mouth get their colours in paint.py)
np.savez(f"{out}/light.npz", **saved)
# Materials that show their colour, or how rough and metal they are, as light.
def nodes(name): m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return m, t
def finish(t, colour, rm, normal): e = t.nodes.new("ShaderNodeEmission"); b = t.nodes.new("ShaderNodeBsdfPrincipled"); o = t.nodes.new("ShaderNodeOutputMaterial"); (normal and t.links.new(normal, b.inputs["Normal"])); return {"colour": (colour, e, o), "rm": (rm, e, o), "normal": (b, o)}
WAYS = {}
def show(way):
    for m, ways in WAYS.items():
        t = m.node_tree
        if way == "normal": b, o = ways["normal"]; t.links.new(b.outputs[0], o.inputs[0])
        else: c, e, o = ways[way]; t.links.new(c, e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
m = me.materials[0]; t = m.node_tree; b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); o = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL"); e = t.nodes.new("ShaderNodeEmission"); tex = lambda n: n if n.type == "TEX_IMAGE" else next(tex(l.from_node) for s in n.inputs for l in s.links); col, rough = b.inputs["Base Color"].links[0].from_socket, tex(b.inputs["Roughness"].links[0].from_node).outputs[0]; WAYS[m] = {"colour": (col, e, o), "rm": (rough, e, o), "normal": (b, o)}; b.inputs["Metallic"].default_value = 0
def add(t, kind, **k):
    n = t.nodes.new(kind)
    for a, v in k.items(): (t.links.new(v, n.inputs[a]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[a], "default_value", v)) if a in n.inputs else setattr(n, a, v)
    return n
def mix(t, f, a, b): n = t.nodes.new("ShaderNodeMix"); n.data_type = "RGBA"; [t.links.new(v, n.inputs[i]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[i], "default_value", v) for i, v in ((0, f), (6, a), (7, b))]; return n.outputs[2]
def leather(name, colour, rough, fold=0.0):
    m, t = nodes(name); at = add(t, "ShaderNodeTexCoord").outputs["Object"]; grain = add(t, "ShaderNodeTexVoronoi", Vector=at, Scale=900.0, feature="DISTANCE_TO_EDGE").outputs["Distance"]; big = add(t, "ShaderNodeTexNoise", Vector=at, Scale=16.0, Detail=5.0).outputs[0]; fine = add(t, "ShaderNodeTexNoise", Vector=at, Scale=140.0, Detail=4.0).outputs[0]; crease = add(t, "ShaderNodeTexNoise", Vector=add(t, "ShaderNodeMapping", Vector=at, Scale=(26.0, 26.0, 9.0)).outputs[0], Scale=1.0, Detail=3.0, Distortion=1.2).outputs[0]
    c = mix(t, big, (*[v * 0.62 for v in colour], 1), (*[v * 1.6 for v in colour], 1)); r = add(t, "ShaderNodeMapRange", Value=big, **{"From Min": 0.3, "From Max": 0.7, "To Min": rough - 0.09, "To Max": rough + 0.12}).outputs[0]; rm = add(t, "ShaderNodeCombineColor", Red=1.0, Green=r, Blue=0.0).outputs[0]
    n1 = add(t, "ShaderNodeBump", Height=crease, Strength=0.55, Distance=fold) if fold else None; n2 = add(t, "ShaderNodeBump", Height=grain, Strength=0.35, Distance=0.00022, **({"Normal": n1.outputs[0]} if n1 else {})); n3 = add(t, "ShaderNodeBump", Height=fine, Strength=0.3, Distance=0.0006, Normal=n2.outputs[0]); WAYS[m] = finish(t, c, rm, n3.outputs[0]); return m
def plain(name, colour, rough, metal, bump=0.0, scale=300.0, other=None):
    m, t = nodes(name); at = add(t, "ShaderNodeTexCoord").outputs["Object"]; big = add(t, "ShaderNodeTexNoise", Vector=at, Scale=scale / 6, Detail=4.0).outputs[0]; c = mix(t, big, (*[v * 0.8 for v in colour], 1), (*[min(1, v * 1.2) for v in colour], 1)); c = mix(t, add(t, "ShaderNodeAttribute", attribute_name="tint").outputs["Fac"], c, (*other, 1)) if other else c; rm = add(t, "ShaderNodeCombineColor", Red=1.0, Green=rough, Blue=metal).outputs[0]; n = add(t, "ShaderNodeBump", Height=add(t, "ShaderNodeTexVoronoi", Vector=at, Scale=scale * 5).outputs[0], Strength=0.35, Distance=bump).outputs[0] if bump else None; WAYS[m] = finish(t, c, rm, n); return m
INK = (0.0125, 0.0138, 0.0185); stuffs = {"cloth": leather("cloth", INK, 0.44, 0.0022), "boot": leather("boot", INK, 0.38, 0.0012), "strap": leather("strap", tuple(v * 0.75 for v in INK), 0.40), "metal": plain("metal", (0.50, 0.51, 0.54), 0.30, 1.0), "skin": plain("skin", (0.62, 0.445, 0.385), 0.52, 0.0, 0.00012, 420.0, (0.60, 0.33, 0.30)), "nail": plain("nail", (0.63, 0.375, 0.345), 0.22, 0.0, 0.0, 420.0, (0.80, 0.72, 0.66))}   # (the last: what it goes to where the hand is redder; a nail, at its end)
def gilded(name, rough, metal, bump=0.0):   # (in the colour its points bring along)
    m, t = nodes(name); at = add(t, "ShaderNodeTexCoord").outputs["Object"]; c = add(t, "ShaderNodeAttribute", attribute_name="tint").outputs["Color"]; big = add(t, "ShaderNodeTexNoise", Vector=at, Scale=90.0, Detail=5.0).outputs[0]; c = mix(t, big, c, mix(t, 0.55, c, (0.05, 0.035, 0.022, 1))); r = add(t, "ShaderNodeMapRange", Value=big, **{"From Min": 0.3, "From Max": 0.7, "To Min": rough - 0.08, "To Max": rough + 0.12}).outputs[0]; WAYS[m] = finish(t, c, add(t, "ShaderNodeCombineColor", Red=1.0, Green=r, Blue=metal).outputs[0], None); return m
def wool(name, colour, rough, ribs=0.25):   # (heavy woven cloth: threads across and along, and a little shabby)
    m, t = nodes(name); at = add(t, "ShaderNodeTexCoord").outputs["Object"]; big = add(t, "ShaderNodeTexNoise", Vector=at, Scale=7.0, Detail=6.0).outputs[0]; fine_ = add(t, "ShaderNodeTexNoise", Vector=add(t, "ShaderNodeMapping", Vector=at, Scale=(620.0, 620.0, 150.0)).outputs[0], Scale=1.0, Detail=2.0).outputs[0]; weave = add(t, "ShaderNodeTexWave", Vector=at, Scale=260.0, Distortion=1.5, bands_direction="Z").outputs["Fac"]; crease = add(t, "ShaderNodeTexNoise", Vector=add(t, "ShaderNodeMapping", Vector=at, Scale=(22.0, 22.0, 6.0)).outputs[0], Scale=1.0, Detail=3.0, Distortion=0.8).outputs[0]
    c = mix(t, big, (*[v * 0.65 for v in colour], 1), (*[v * 1.45 for v in colour], 1)); c = mix(t, fine_, mix(t, 0.45, c, (0, 0, 0, 1)), mix(t, 0.10, c, (0.25, 0.2, 0.16, 1))); n1 = add(t, "ShaderNodeBump", Height=crease, Strength=0.5, Distance=0.0022); n2 = add(t, "ShaderNodeBump", Height=weave, Strength=ribs, Distance=0.0004, Normal=n1.outputs[0]); n3 = add(t, "ShaderNodeBump", Height=fine_, Strength=0.35, Distance=0.0005, Normal=n2.outputs[0]); WAYS[m] = finish(t, c, add(t, "ShaderNodeCombineColor", Red=1.0, Green=rough, Blue=0.0).outputs[0], n3.outputs[0]); return m
def plate(name, colour, vein, rough):   # (lacquered plates with thin lines that wander and curl over them, as on the Auric model)
    m, t = nodes(name); at = add(t, "ShaderNodeTexCoord").outputs["Object"]; lines = []
    for scale, wide, seed in ((30.0, 0.013, 0.0), (52.0, 0.011, 7.0)):
        n = add(t, "ShaderNodeTexNoise", Vector=add(t, "ShaderNodeMapping", Vector=at, Location=(seed, seed, seed)).outputs[0], Scale=scale, Detail=0.6, Distortion=1.9).outputs[0]; d = add(t, "ShaderNodeMath", operation="ABSOLUTE"); s_ = add(t, "ShaderNodeMath", operation="SUBTRACT"); t.links.new(n, s_.inputs[0]); s_.inputs[1].default_value = 0.5; t.links.new(s_.outputs[0], d.inputs[0]); lines.append(add(t, "ShaderNodeMapRange", Value=d.outputs[0], **{"From Min": wide * 0.35, "From Max": wide, "To Min": 1.0, "To Max": 0.0}).outputs[0])
    top = add(t, "ShaderNodeMath", operation="MAXIMUM"); [t.links.new(l, top.inputs[i]) for i, l in enumerate(lines)]; big = add(t, "ShaderNodeTexNoise", Vector=at, Scale=22.0, Detail=6.0).outputs[0]; wear = add(t, "ShaderNodeTexNoise", Vector=at, Scale=170.0, Detail=5.0).outputs[0]; c = mix(t, big, (*[v * 0.74 for v in colour], 1), (*[v * 1.22 for v in colour], 1)); c = mix(t, wear, c, mix(t, 0.10, c, (0.16, 0.115, 0.07, 1))); k = add(t, "ShaderNodeMath", operation="MULTIPLY"); t.links.new(top.outputs[0], k.inputs[0]); k.inputs[1].default_value = 0.85; c = mix(t, k.outputs[0], c, (*vein, 1)); r = add(t, "ShaderNodeMapRange", Value=big, **{"From Min": 0.3, "From Max": 0.7, "To Min": rough - 0.07, "To Max": rough + 0.12}).outputs[0]
    n1 = add(t, "ShaderNodeBump", Height=top.outputs[0], Strength=0.10, Distance=0.0004); n2 = add(t, "ShaderNodeBump", Height=wear, Strength=0.10, Distance=0.0004, Normal=n1.outputs[0]); WAYS[m] = finish(t, c, add(t, "ShaderNodeCombineColor", Red=1.0, Green=r, Blue=0.0).outputs[0], n2.outputs[0]); return m
stuffs |= {"wool": wool("wool", (0.021, 0.0150, 0.0125), 0.80), "iron": plain("iron", (0.050, 0.046, 0.044), 0.43, 0.85, 0.00006, 260.0, (0.15, 0.135, 0.12)), "gild": gilded("gild", 0.40, 0.72), "gem": gilded("gem", 0.10, 0.0), "gold": gilded("gold", 0.34, 0.85), "sea": wool("sea", (0.0125, 0.062, 0.150), 0.78, 0.0), "navy": wool("navy", (0.0075, 0.030, 0.072), 0.80, 0.0), "hide": leather("hide", (0.072, 0.036, 0.018), 0.50, 0.0009), "pearl": plate("pearl", (0.40, 0.355, 0.285), (0.33, 0.195, 0.070), 0.42)}
finer = {"skin": [], "wear": []}
for name in [*u["names"], *(["sleeves"] if "high/sleeves/P" in u else [])]: kinds = sorted(set(u[f"high/{name}/S"])); finer["skin" if name.startswith("hand") else "wear"].append(mesh("h-" + name, u[f"high/{name}/P"], u[f"high/{name}/F"], kinds=np.array([kinds.index(k) for k in u[f"high/{name}/S"]]), mats=[stuffs[k] for k in kinds], tint=(lambda c: np.repeat(np.clip(np.abs(c), 0, 1)[:, None], 3, 1) if c.ndim == 1 else c)(u[f"high/{name}/C"]) if f"high/{name}/C" in u else None))
say("fine pieces")
FAR = json.loads(str(u["far"])) if "far" in u else {}   # (how far worked metal stands out from its piece)
def outward(i):   # (some of the lace was laid mirrored: relief that looks into the cloth is turned to look out of it)
    q = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(q); q = q.reshape(-1, 4); k = (q[:, 2] < 0.5) & (q[:, 3] > 0.5); q[k, :3] = 1 - q[k, :3]; i.pixels.foreach_set(q.ravel()); i.update()
def draw(g, way, image, px):
    show(way); P, F, N, UV, bust, of = light[g]
    if g == "wear" and "high/sleeves/P" in u: k = np.char.startswith(of, "bodice"); a = np.zeros(len(P)); i = saved["wear/part"] == "bodice"; a[i] = u["low/bodice/W"][:, [k_ for k_, b in enumerate(u["bones"]) if str(b)[:-1] in ("arm", "fore", "hand")]].sum(1)[saved["wear/index"][i]]; of = np.where(k & (a[F].mean(1) > 0.45), "sleeves", of)   # (an arm hangs close to her side: it is drawn from its sleeve alone)
    for which, sources, reach in ((bust, [big], 0.0035), *((of == o.name[2:], [o], FAR.get(o.name[2:-1], FAR.get(o.name[2:], 0.0045))) for o in finer.get(g, []))):
        if not which.any(): continue
        o = mesh("low", P, F[which], N=N, UV=UV); m, t = nodes("to"); add(t, "ShaderNodeOutputMaterial"); n = t.nodes.new("ShaderNodeTexImage"); n.image = image; t.nodes.active = n; n.select = True; o.data.materials.append(m)
        for q in S.objects: q.select_set(q in sources or q is o); q.hide_render = not (q in sources or q is o)
        bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type="NORMAL" if way == "normal" else "EMIT", use_selected_to_active=True, cage_extrusion=reach, max_ray_distance=reach * 2.6, use_clear=False, margin=6); bpy.data.objects.remove(o)
for g in light:
    for way, px in (("colour", PX), ("rm", PX // 2), ("normal", PX)):
        i = bpy.data.images.new(f"{g}-{way}", px, px, alpha=True, float_buffer=False, is_data=way != "colour"); i.generated_color = (0, 0, 0, 0); draw(g, way, i, px); way == "normal" and "bones" in u and outward(i); i.filepath_raw = f"{out}/{g}-{way}.png"; i.file_format = "PNG"; i.save(); say(g, way)
# How much of the sky each place sees.
for q in S.objects: q.hide_render = True
all_ = {}; ARMS = {n: u[f"low/{n}/W"][:, [k for k, b in enumerate(u["bones"]) if str(b)[:-1] in ("arm", "fore", "hand")]].sum(1) for n in u["names"] if n == "bodice"} if "bones" in u else {}
HID = np.zeros(len(V), bool); HID[T[u["covered"]] if "covered" in u else []] = True   # (what lies under a guard gives no shade on it)
for g, (P, F, N, UV, _, of) in light.items(): F = F[~((of == "bust") & HID[np.where(saved[f"{g}/part"] == "bust", saved[f"{g}/index"], 0)][F].all(1))]; of = saved[f"{g}/part"][F[:, 0]]; Q = P.copy(); i = np.unique(F[np.char.startswith(of, "hand") | np.char.startswith(of, "sleeve") | np.char.startswith(of, "cuff")]); Q[i, 0] += np.sign(Q[i, 0]) * 0.25; i = np.unique(F[np.char.startswith(of, "guard")]); Q[i, 2] += 1.0; loose = np.flatnonzero(np.isin(saved[f"{g}/part"], list(ARMS))); Q[loose, 0] += np.sign(Q[loose, 0]) * 0.25 * np.array([ARMS[n][k] for n, k in zip(saved[f"{g}/part"][loose], saved[f"{g}/index"][loose])]) if len(loose) else 0; all_[g] = mesh("ao-" + g, Q, F, N=N, UV=UV)   # (arms held away, or their shade would stay on the coat when they move)
S.cycles.samples = 16; S.world = bpy.data.worlds.new("w"); S.world.light_settings.distance = 0.16
for g, o in all_.items():
    i = bpy.data.images.new(f"{g}-ao", PX // 2, PX // 2, is_data=True); m, t = nodes("to"); add(t, "ShaderNodeOutputMaterial"); n = t.nodes.new("ShaderNodeTexImage"); n.image = i; t.nodes.active = n; o.data.materials.append(m); [q.select_set(q is o) for q in S.objects]; bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type="AO", use_selected_to_active=False, margin=6); i.filepath_raw = f"{out}/{g}-ao.png"; i.file_format = "PNG"; i.save(); say(g, "ao")
