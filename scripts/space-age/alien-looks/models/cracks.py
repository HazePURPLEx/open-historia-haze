# blender-python cracks.py <light body.blend> <who in own-bodies.json: "cracks">   Fine cracks in the skin with fire behind them, in the colour and in the glow. [[from x, y, z], [to x, y, z], how wide] each; a path runs over the skin (what is dull brown or grey, no hair and no cloth) from one to the other, crooked, with a few branches. Run after mend.py and glow.py, before own-bones.py.
import sys, json, bpy, numpy as np
from scipy.spatial import cKDTree
src, who = sys.argv[1:3]; jobs = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]["cracks"]; bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = 1; o = S.objects[who]; T = o.data.materials[0].node_tree; p = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; end = [q for q in T.nodes if q.type == "OUTPUT_MATERIAL"][0]; img = p.inputs["Base Color"].links[0].from_node.image; lit = p.inputs["Emission Color"].links[0].from_node.image; n = img.size[0]
at = bpy.data.images.new("at", n, n, float_buffer=True); at.colorspace_settings.name = "Non-Color"; q = T.nodes.new("ShaderNodeTexImage"); q.image = at; T.nodes.active = q; g, e = T.nodes.new("ShaderNodeTexCoord"), T.nodes.new("ShaderNodeEmission"); T.links.new(g.outputs["Object"], e.inputs[0]); T.links.new(e.outputs[0], end.inputs[0]); [k.select_set(k is o) for k in S.objects]; bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type="EMIT", margin=5, use_selected_to_active=False)
read = lambda i: (lambda a: (i.pixels.foreach_get(a), a.reshape(-1, 4))[1])(np.empty(n * n * 4, np.float32)); P, C, G = read(at)[:, :3].copy(), read(img), read(lit); luck = np.random.default_rng(11); SKIN = (C[:, 0] - C[:, 2] > 0.05) & (C[:, 0] - C[:, 2] < 0.26) & (C[:, 0] < 0.8) & (C[:, 0] > 0.18); soft = lambda v, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))
def path(a, b, tree, skin, crook=0.16):   # (halved again and again, each middle pushed aside and laid on the skin)
    L = np.array([a, b], float)
    for _ in range(6):
        d = np.linalg.norm(np.diff(L, axis=0), axis=1, keepdims=True); M = (L[1:] + L[:-1]) / 2 + luck.normal(0, 1, (len(L) - 1, 3)) * d * crook; out = np.empty((len(L) * 2 - 1, 3)); out[::2], out[1::2] = L, skin[tree.query(M)[1]]; L = out
    return L
for a, b, wide in jobs:
    a, b = np.array(a, float), np.array(b, float); long_ = np.linalg.norm(b - a); near = np.flatnonzero((np.linalg.norm(P - (a + b) / 2, axis=1) < long_) & (np.abs(P).sum(1) > 1e-6) & SKIN); skin = P[near]; tree = cKDTree(skin); a, b = skin[tree.query(a)[1]], skin[tree.query(b)[1]]; main = path(a, b, tree, skin); lines = [(main, np.linspace(1, 0.35, len(main)))]
    for k in (0.22, 0.45, 0.68): i = int(k * len(main)); way = (b - a) + luck.normal(0, 1, 3) * long_ * 0.9; to = main[i] + way / np.linalg.norm(way) * long_ * luck.uniform(0.18, 0.34); s = path(main[i], skin[tree.query(to)[1]], tree, skin); lines.append((s, np.linspace(0.6, 0.12, len(s))))
    d = np.full(len(near), 9.0)
    for L, w in lines:
        fine = np.concatenate([L[:-1] + (L[1:] - L[:-1]) * t for t in (0, 0.25, 0.5, 0.75)]); fw = np.concatenate([w[:-1]] * 4); r, i = cKDTree(fine).query(skin); d = np.minimum(d, r / (wide * fw[i]))
    dark = 1 - soft(d, 1.0, 3.2); fire = 1 - soft(d, 0.55, 1.15); core = 1 - soft(d, 0.0, 0.6); C[near, :3] *= (1 - 0.6 * dark)[:, None]; C[near, :3] = C[near, :3] * (1 - fire[:, None]) + (np.array([1.0, 0.38, 0.1]) + core[:, None] * np.array([0, 0.24, 0.16])) * fire[:, None]; G[near, :3] = np.maximum(G[near, :3], fire[:, None] * np.array([1.0, 0.42, 0.14])); print("crack", int((fire > 0.5).sum()), flush=True)
for i, V in ((img, C), (lit, G)): i.pixels.foreach_set(V.ravel()); i.update(); i.pack()
T.links.new(p.outputs[0], end.inputs[0]); [T.nodes.remove(k) for k in (q, g, e)]; bpy.data.images.remove(at); bpy.ops.wm.save_as_mainfile(filepath=src)
