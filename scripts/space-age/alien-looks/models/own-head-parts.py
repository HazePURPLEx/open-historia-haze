# blender-python own-head-parts.py <head.glb> <out.npz>   Tells skin, hair and jewels of the Lilac Seer apart, for the trial of other colours. The outlines are drawn by hand on her seen from
# in front and from her right (1000 points = the whole width of 2 in the file); her left side, which her hair hides, is taken from the right one mirrored.
import sys, bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from matplotlib.path import Path
from scipy.sparse import coo_matrix, diags
from scipy.spatial import cKDTree
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1], merge_vertices=True); o = [x for x in bpy.context.scene.objects if x.type == "MESH"][0]; me = o.data; n = len(me.vertices); P = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); F = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", F)
i = [x for x in bpy.data.images if x.size[0] > 8][0]; W, H = i.size; T = np.empty(W * H * 4, np.float32); i.pixels.foreach_get(T); T = T.reshape(H, W, 4)[..., :3]; uv = np.empty(len(F) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); C = np.zeros((n, 3), np.float32); C[F] = T[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1)]; C *= 255; F = F.reshape(-1, 3); x, y, z = P.T; a = np.abs(x)
tree = BVHTree.FromPolygons(P.tolist(), F.tolist()); E = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)).tocsr(); A = ((A + A.T) > 0).astype(np.float32); D = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
def even(v, k):
    v = v.astype(np.float32)
    for _ in range(k): v = D @ v
    return v
FRONT = [(310, 330), (350, 332), (385, 292), (420, 284), (470, 286), (500, 300), (545, 292), (572, 310), (596, 360), (620, 420), (648, 470), (684, 530), (680, 600), (640, 690), (560, 765), (440, 765), (360, 680), (325, 590), (310, 480), (318, 400)]
SIDE = [(668, 305), (712, 325), (745, 334), (775, 288), (800, 284), (830, 300), (870, 590), (830, 700), (780, 780), (640, 1000), (180, 1000), (210, 900), (290, 815), (335, 740), (375, 660), (412, 585), (430, 545), (470, 540), (500, 540), (545, 555), (575, 522), (588, 520), (622, 440), (640, 378), (690, 350)]
EAR = [(414, 268), (435, 283), (505, 345), (553, 395), (568, 440), (552, 485), (572, 518), (548, 558), (510, 548), (470, 515), (435, 440), (415, 350)]
def seen(path, u, v, way, more=True):
    on = np.flatnonzero(Path(path).contains_points(np.stack([u, v], 1)) & more); w = np.zeros(n, bool); d = Vector(way)
    for k in on:   # (seen: the way from it to the eye is free)
        p = Vector(P[k].tolist()); w[k] = tree.ray_cast(p - d * 0.006, -d)[0] is None
    return w
fu, fv, su = (x + 1) * 500, (1 - z) * 500, (1 - y) * 500; right = x < 0
neck = (z < -0.45) & (np.hypot(x, y - 0.13) < np.interp(z, [-0.95, -0.8, -0.7, -0.6, -0.45], [0.5, 0.46, 0.38, 0.33, 0.32])); ear = right & Path(EAR).contains_points(np.stack([su, fv], 1)) & (x < -0.33) & (y > -0.2); hang = right & (x < -0.355) & (z < -0.09)
skin = seen(FRONT, fu, fv, (0, 1, 0), y < -0.1) | (seen(SIDE, su, fv, (1, 0, 0), right) & ~hang) | ear | neck
w = even(skin & right, 6) > 0.4; t = cKDTree(P[w]); d, _ = t.query(P * [-1, 1, 1], workers=-1); skin |= ~right & (d < 0.012)
metal = even(C[:, 0] - C[:, 2] > 1, 4); dark = even(C.mean(1), 4) < 78; jewel = even((metal > 0.5) & dark & (a > 0.33) & (z < 0.37) & (y > -0.2) & (y < 0.36) & ((a > 0.36) | (z < -0.1)), 5) > 0.35
hung = (z < -0.075) & (z > -0.56) & (a > 0.355) & (np.abs(y + 0.02 - 0.0) < 0.075); jewel = ((jewel & (z < 0.1)) | hung) & ~neck; skin = even(skin, 7); skin = even(skin > 0.45, 2) * ~jewel; np.savez(sys.argv[2], P=P, skin=skin, jewel=jewel); print("skin", float((skin > 0.5).mean()), "jewels", int(jewel.sum()))
k = np.full((n, 4), 1, np.float32); k[:, 0] = skin; k[:, 1] = jewel; k[:, 2] = 0.12
c = me.color_attributes.new("part", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", k.ravel()); M = o.data.materials[0].node_tree; g = M.nodes.new("ShaderNodeEmission"); v = M.nodes.new("ShaderNodeVertexColor"); v.layer_name = "part"; M.links.new(v.outputs[0], g.inputs[0]); M.links.new(g.outputs[0], [q for q in M.nodes if q.type == "OUTPUT_MATERIAL"][0].inputs[0])
S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = 4; S.cycles.use_denoising = False; S.view_settings.view_transform = "Raw"; S.render.resolution_x = S.render.resolution_y = 700; S.render.image_settings.file_format = "JPEG"; q = bpy.data.cameras.new("c"); q.type = "ORTHO"; q.ortho_scale = 2; q = bpy.data.objects.new("c", q); S.collection.objects.link(q); S.camera = q
for name, at, r in (("f", (0, -4, 0), 0), ("l", (-4, 0, 0), -np.pi / 2), ("r", (4, 0, 0), np.pi / 2)): q.location = at; q.rotation_euler = (np.pi / 2, 0, r); S.render.filepath = sys.argv[2].replace(".npz", f"-{name}.jpg"); bpy.ops.render.render(write_still=True)
