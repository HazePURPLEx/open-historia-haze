# Open Historia — made worlds: plain Hurn for their street, put together from finished figures (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python folk.py <ready> <races> <to> [names]     needs: pip install bpy numpy pillow
# A body in a coat or in armour (its walk and its standing come with it), the horned head of a Hurn on its neck, its colours turned to black iron, old leather and bronze, and a sash in the colour of a house.
# ready: the project's folder of finished figures; races: public/space-age/races. All have the same names of bones.
import os
import sys
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

HOUSES = {"dhorn": (.17, .018, .020), "ovrane": (.50, .41, .28), "keld": (.022, .060, .105), "varr": (.26, .125, .03), "durrow": (.05, .17, .09)}
# body, head, how large the head is, how it sits (across, back, up), how far down the old head is cut, house, skin, cloth (what its dark clothes are multiplied with)
FOLK = {
    "coat-man": dict(body="nyvaren.glb", house="keld", skin=(.115, .088, .078), embers=1., horns="ram", trim=(.42, .27, .13), cloth=(.085, .070, .060)),
    "guard": dict(body="iron-knight.glb", house="dhorn", skin=None, embers=0., horns="helm", trim=None, cloth=None),
    "armour-woman": dict(body="maelis.glb", house="dhorn", skin=(.50, .40, .36), embers=0., horns="wide", trim=(.42, .27, .13), cloth=(.075, .062, .055)),
    "coat-woman": dict(body="captain-rook.glb", head="maelis.glb", house="varr", skin=(.125, .096, .086), embers=1., horns="swept", trim=None, cloth=None),
}
SIZE = 2048


def bring(path):
    was = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path); new = [o for o in bpy.data.objects if o not in was]; rig = next(o for o in new if o.type == "ARMATURE"); skins = [o for o in new if o.type == "MESH" and any(m.type == "ARMATURE" for m in o.modifiers)]
    for o in new:
        if o.type == "MESH" and o not in skins: bpy.data.objects.remove(o)
    rig.animation_data.action = None if rig.animation_data else None
    for t in list(rig.animation_data.nla_tracks) if rig.animation_data else []: t.mute = True
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    bpy.context.view_layer.update(); return rig, skins


def weight(o, names):
    """For each point, how much of it hangs on those bones."""
    g = {v.index for v in o.vertex_groups if v.name in names}; return np.array([sum(e.weight for e in v.groups if e.group in g) for v in o.data.vertices])


def cut(o, keep):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[v for v in b.verts if not keep[v.index]], context="VERTS"); b.to_mesh(o.data); b.free()


def told(o, name, values, wide=1):
    """Writes numbers on the points of a shape, for `laid` to draw them on its picture."""
    a = o.data.attributes.new(name, "FLOAT_COLOR", "POINT"); v = np.ones((len(values), 4), "f"); v[:, :wide] = np.asarray(values, "f").reshape(-1, wide); a.data.foreach_set("color", v.ravel())


def laid(o, name):
    """A picture over the shape's own unfolding of what `told` wrote there."""
    i = bpy.data.images.new(name, SIZE, SIZE, float_buffer=True, alpha=True); i.colorspace_settings.name = "Non-Color"; m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); a = t.nodes.new("ShaderNodeAttribute"); a.attribute_name = name; e = t.nodes.new("ShaderNodeEmission"); out = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(a.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], out.inputs[0]); z = t.nodes.new("ShaderNodeTexImage"); z.image = i; t.nodes.active = z
    was = o.data.materials[0]; o.data.materials[0] = m; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = 1; bpy.ops.object.bake(type="EMIT", margin=6, use_clear=True); o.data.materials[0] = was; a = np.empty(SIZE * SIZE * 4, "f"); i.pixels.foreach_get(a); return a.reshape(SIZE, SIZE, 4)[..., :3]


def picture(o, socket):
    """The picture of its material behind that socket, as linear light (or as it is)."""
    t = o.data.materials[0].node_tree; b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); n = b.inputs[socket].links[0].from_node
    while n.type != "TEX_IMAGE": n = next(q.links[0].from_node for q in n.inputs if q.links)
    i = n.image; i.scale(SIZE, SIZE); a = np.empty(SIZE * SIZE * 4, "f"); i.pixels.foreach_get(a); a = a.reshape(SIZE, SIZE, 4)[..., :3]; return (np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4) if socket == "Base Color" else a), n


def shown(n, name, a, srgb):
    i = bpy.data.images.new(name, a.shape[1], a.shape[0]); i.colorspace_settings.name = "sRGB" if srgb else "Non-Color"; a = np.clip(a, 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055) if srgb else a; i.pixels.foreach_set(np.dstack([a, np.ones(a.shape[:2])]).astype("f").ravel()); i.pack(); n.image = i; return i


def cells(p, size, seed=0):
    """How far each place is from the nearest border between cells that lie round it at random (in cells): where cooled lava cracks."""
    q = p / size; i = np.floor(q); best = np.full(q.shape[:-1], 9.); second = best.copy()
    for d in np.ndindex(3, 3, 3):
        c = i + np.array(d) - 1; r = np.stack([np.modf(np.abs(np.sin(c @ np.array(k) + seed) * 43758.5453))[0] for k in ((127.1, 311.7, 74.7), (269.5, 183.3, 246.1), (113.5, 271.9, 124.6))], -1); e = np.linalg.norm(c + .15 + .7 * r - q, axis=-1); second = np.where(e < best, best, np.minimum(second, e)); best = np.minimum(best, e)
    return second - best


def cloth(house, wide=256, high=1024):
    """The picture of a sash: woven wool, darker in its folds, two bands of gold thread with a row of points, a worn end."""
    y, x = np.mgrid[0:high, 0:wide]; u, v = x / wide, y / high; rng = np.random.default_rng(4); weave = .86 + .10 * np.sin(x * 2.1) * np.sin(y * 2.1) + .08 * rng.random((high, wide)); fold = .78 + .30 * np.sin(u * 15 + 2 * np.sin(v * 9)) ** 2; c = np.array(house)[None, None] * (weave * fold)[..., None]
    e = np.minimum(u, 1 - u); band = ((e > .045) & (e < .075)) | ((e > .135) & (e < .150)) | ((v > .965) & (v < .975)) | ((v > .925) & (v < .935)); tooth = (np.abs((v * 46) % 1 - .5) * .12 + .078 < e) & (e < .135) & (np.abs((v * 46) % 1 - .5) < .36); g = np.array((.62, .40, .15))[None, None] * (.7 + .5 * rng.random((high, wide)) * np.abs(np.sin(y * 1.3 + x * .6)))[..., None]; k = (band | tooth)[..., None]; return np.where(k, g, c), np.where(k[..., 0], .42, .92), k[..., 0].astype(float) * .7


def material(name, dye, rough, metal):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = False; t = m.node_tree; b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); a = t.nodes.new("ShaderNodeTexImage"); shown(a, name, dye, True); t.links.new(a.outputs[0], b.inputs["Base Color"]); z = t.nodes.new("ShaderNodeTexImage"); shown(z, name + "-rm", np.dstack([np.ones_like(rough), rough, metal]), False); s = t.nodes.new("ShaderNodeSeparateColor"); t.links.new(z.outputs[0], s.inputs[0]); t.links.new(s.outputs[1], b.inputs["Roughness"]); t.links.new(s.outputs[2], b.inputs["Metallic"]); return m


def made(name, p, n, t, uv, m, rig, weights):
    """A shape of our own on his bones. weights: {bone: one for each point}."""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(q) for q in p], [], [tuple(int(i) for i in q) for q in t]); l = me.uv_layers.new(name="UVMap"); i = np.array([q.vertex_index for q in me.loops]); l.data.foreach_set("uv", np.asarray(uv, "f")[i].ravel()); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.materials.append(m); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for bone, w in weights.items():
        g = o.vertex_groups.new(name=bone)
        for k in np.flatnonzero(w > .01): g.add([int(k)], float(w[k]), "REPLACE")
    o.parent = rig; o.matrix_parent_inverse = rig.matrix_world.inverted(); a = o.modifiers.new("rig", "ARMATURE"); a.object = rig; return o


def bend(rows, many):
    q = np.array(rows, float); m = len(q); t = np.linspace(0, m - 1, many); i = np.clip(t.astype(int), 0, m - 2); f = (t - i)[:, None]; g = lambda k: np.where(((i + k) < 0)[:, None], 2 * q[0] - q[1], np.where(((i + k) >= m)[:, None], 2 * q[-1] - q[-2], q[np.clip(i + k, 0, m - 1)])); a, b, c, d = g(-1), g(0), g(1), g(2); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)


# A horn of each kind: its way from the temple (out, back, up, in head lengths from the middle of the head), how thick, how many rings it has grown, its bands of bronze.
HORNS = {
    "ram": ([(.10, -.06, .22), (.27, -.10, .30), (.44, -.04, .46), (.60, .16, .42), (.66, .34, .18), (.60, .34, -.10), (.58, .16, -.24), (.66, .0, -.20), (.78, -.10, -.06)], .150, 26, ()),
    "wide": ([(.06, -.04, .26), (.22, -.06, .36), (.42, .02, .50), (.72, .12, .54), (.98, .18, .68), (1.06, .16, .94), (.94, .08, 1.18)], .125, 30, (.10, .16, .30)),
    "swept": ([(.06, -.04, .26), (.22, -.08, .38), (.34, .04, .56), (.46, .34, .66), (.60, .68, .58), (.72, .88, .36), (.84, .94, .14)], .125, 28, (.12, .34)),
    "helm": ([(.08, -.04, .22), (.30, -.08, .30), (.52, -.10, .36), (.78, -.10, .52), (.92, -.14, .84), (.84, -.22, 1.14)], .165, 22, (.14,)),
}


def horns(kind, rig, middle, size, m):
    way_, r, rings, bands = HORNS[kind]; many, sides = 150, 20; t = np.linspace(0, 1, many); q = (t * rings) % 1; grown = 1 + .11 * (1 - q) ** 2 * (1 - t ** 3); thick = r * size * ((1 - t) ** .70 * .965 + .035) * grown; band = np.zeros(many)
    for b in bands: band = np.maximum(band, np.abs(t - b) < .016)
    thick = thick + band * r * size * .10
    for s in (-1, 1):
        p = bend([(s * x, y, z) for x, y, z in way_], many) * size + np.array(middle); d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); a = np.zeros_like(p); a[0] = np.cross(d[0], (0, 1, 0)); a[0] /= np.linalg.norm(a[0])
        for i in range(1, many): a[i] = a[i - 1] - d[i] * (a[i - 1] @ d[i]); a[i] /= np.linalg.norm(a[i])
        b = np.cross(d, a); w = np.linspace(0, 2 * np.pi, sides + 1); P = (p[:, None] + (a[:, None] * np.cos(w)[None, :, None] + b[:, None] * np.sin(w)[None, :, None] * .82) * thick[:, None, None]).reshape(-1, 3); i = np.arange(many * (sides + 1)).reshape(many, sides + 1); e, f, g, h = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); tri = np.concatenate([np.stack([e, g, h], 1), np.stack([e, h, f], 1)]); uv = np.stack([np.tile(w / (2 * np.pi), many), np.repeat(t, sides + 1)], 1); made("horn", P, None, tri, uv, m, rig, {"head": np.ones(len(P))})


def horned(kind):
    """The picture of a horn: dark at its foot and its tip, paler ridges, fine cracks along it, bronze where its bands sit."""
    wide, high = 256, 2048; _, _, rings, bands = HORNS[kind]; y, x = np.mgrid[0:high, 0:wide]; u, v = x / wide, y / high; rng = np.random.default_rng(7); q = (v * rings) % 1; grain = np.repeat(rng.random((1, wide)), high, 0); grain = .7 + .3 * (grain * .5 + np.roll(grain, 1, 1) * .5); k = (.45 + .75 * (1 - q) ** 1.3) * grain * (.86 + .28 * rng.random((high, wide))); k *= .45 + 1.1 * np.sin(np.clip(v, 0, 1) * np.pi * .9 + .15); c = np.array((.085, .066, .052))[None, None] * k[..., None] * (1.5 if kind != "helm" else .7); band = np.zeros_like(v)
    for b in bands: band = np.maximum(band, np.abs(v - b) < .017)
    return np.where(band[..., None] > 0, np.array((.55, .34, .13))[None, None] * (.75 + .5 * rng.random((high, wide)))[..., None], c), np.where(band > 0, .34, .40 + .35 * q), band * .95


def sash(rig, body, m, hang=.62, caped=False):
    """A cloth over his left shoulder, down across the chest to the right hip and from there to the knee."""
    dg = bpy.context.evaluated_depsgraph_get(); tree = BVHTree.FromObject(body, dg); B = lambda b: rig.matrix_world @ rig.data.bones[b].head_local; hip, chest, arm, armR, neck = B("hips"), B("chest"), B("armL"), B("armR"), B("neck"); side = 1 if arm.x > 0 else -1; rows = []
    def skin(x, z, front):   # where the body lies there, seen from the front or from behind
        h = tree.ray_cast(Vector((x, front * -1.2 + hip.y, z)), Vector((0, front, 0))); return h[0] if h[0] else None
    top = neck.z - .015; way_ = [(-side * .13, hip.z + .10, -1), (-side * .05, mix(hip.z, chest.z, .6), -1), (side * abs(arm.x) * .36, mix(chest.z, top, .2), -1), (side * abs(arm.x) * .60, mix(chest.z, top, .7), -1), (side * abs(arm.x) * .64, top + .02, -1), (side * abs(arm.x) * .62, top, 1), (side * abs(arm.x) * .34, mix(chest.z, top, .5), 1), (-side * .01, chest.z - .03, 1), (-side * .09, mix(hip.z, chest.z, .45), 1), (-side * .13, hip.z + .06, 1)]
    if caped: way_ = [(side * abs(arm.x) * .62, mix(chest.z, top, .55), -1)] + way_[3:]   # (under a cape it ends behind the shoulder)
    many, across = 120, 14; half = .075; P, U = [], []
    path = bend([(x, 0, z) for x, z, _ in way_], many); f = np.interp(np.linspace(0, len(way_) - 1, many), range(len(way_)), [q[2] for q in way_]); last = None
    d = np.gradient(path, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); n_ = np.stack([d[:, 2], 0 * d[:, 0], -d[:, 0]], 1)
    for i in range(many):
        row = []
        for j in range(across + 1):
            e = (j / across - .5) * 2 * half; q = path[i] + n_[i] * e; hit = skin(q[0], q[2], 1 if f[i] > 0 else -1); row.append(hit.y if hit else None)
        good = [y for y in row if y is not None]; base = (np.median(good) if good else (last if last is not None else hip.y)); last = base; row = [base if y is None or abs(y - base) > .09 else y for y in row]
        for j in range(across + 1): e = (j / across - .5) * 2 * half; q = path[i] + n_[i] * e; out = .016 + .009 * np.sin(j / across * 15 + 2 * np.sin(i * .07)); P.append((q[0], row[j] - (out if f[i] > 0 else -out), q[2])); U.append((j / across, i / many * .62))
    P = np.array(P).reshape(many, across + 1, 3)
    sign = np.where(f > 0, 1., -1.)[:, None]; Y = P[:, :, 1] * sign; near = np.pad(Y, 3, "edge"); low = np.min([near[3 + a:3 + a + many, 3 + b:4 + b + across] for a in range(-3, 4) for b in range(-3, 4)], 0); Y = low
    for _ in range(10): q = np.pad(Y, 1, "edge"); Y = np.minimum(low + .012, (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:] + 2 * Y) / 6)
    Y = Y + .006 * np.sin(np.arange(across + 1) / across * 15)[None]; P[:, :, 1] = Y * sign; turn = int(np.flatnonzero(f > 0)[0]); a, b = P[max(0, turn - 7)].copy(), P[turn + 7].copy()
    if caped: P[:9, :, 1] -= np.linspace(.07, 0, 9)[:, None]   # (its end goes under the collar)
    for k in range(-6, 7): w = (k + 7) / 14; P[turn + k] = a * (1 - w) + b * w; P[turn + k, :, 2] = np.maximum(P[turn + k, :, 2], top + .012 + .035 * np.sin(w * np.pi)); P[turn + k, :, 0] = mix(P[turn + k, :, 0], side * abs(arm.x) * .62 + np.linspace(half, -half, across + 1) * side * (1 if n_[turn][0] * side < 0 else -1), np.sin(w * np.pi))
    fall = 40; end = P[-1]; c = end.mean(0); T = []
    for i in range(1, fall + 1): k = i / fall; z = c[2] - k * hang; w = np.linspace(-half, half, across + 1) * (1 + .25 * k); hit = skin(c[0], z, 1); y = min([c[1]] + [h[0].y - .05 for dx in (-.07, 0, .07) for h in [tree.ray_cast(Vector((c[0] + dx, hip.y - 1.2, z)), Vector((0, 1, 0)))] if h[0]]); T.append(np.stack([c[0] - side * .01 * k + w * -side * 1., np.full(across + 1, y) + .018 * np.sin(np.arange(across + 1) / across * 15 + 2 * k) * (.4 + k), np.full(across + 1, z) + w * .25 * (1 - k)], 1)); U += [(j / across, .62 + .38 * k) for j in range(across + 1)]
    T = np.array(T); T[:, :, 1] = np.minimum.accumulate(T[:, :, 1], 0) * .5 + T[:, :, 1] * .5; blend = np.linspace(0, 1, 10)[1:-1]; T[:8] = end[None] * (1 - blend[:, None, None]) + T[:8] * blend[:, None, None]; A = np.concatenate([P, T]); rows = len(A); p = A.reshape(-1, 3); i = np.arange(rows * (across + 1)).reshape(rows, across + 1); e, g, h, k = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); tri = np.concatenate([np.stack([e, g, k], 1), np.stack([e, k, h], 1)])
    # (It moves with the nearest point of the body; what hangs down goes with the hips and a little with the thigh.)
    from mathutils.kdtree import KDTree
    tree2 = KDTree(len(body.data.vertices)); [tree2.insert(body.matrix_world @ v.co, v.index) for v in body.data.vertices]; tree2.balance(); names = [g.name for g in body.vertex_groups]; W = {n: np.zeros(len(p)) for n in names}; leg = "legR" if side > 0 else "legL"; W.setdefault(leg, np.zeros(len(p)))
    for v in range(len(p)):
        r = v // (across + 1)
        if r >= many: k = (r - many) / fall; W["hips"][v] += 1 - .5 * k; W[leg][v] += .5 * k; continue
        near = tree2.find_n(Vector(p[v]), 6)
        for co, idx, off in near:
            for g in body.data.vertices[idx].groups: W[names[g.group]][v] += g.weight / 6
    for bone in [b for b in W if b.startswith("arm") or b.startswith("fore") or b.startswith("hand")]: W["chest"] += W[bone]; W[bone][:] = 0
    return made("sash", p, None, tri, np.array(U), m, rig, {k: v for k, v in W.items() if v.max() > .01})


def mix(a, b, k): return a + (b - a) * k


def dressed(name, f, ready, races, to):
    bpy.ops.wm.read_factory_settings(use_empty=True); path = lambda q: next(p for p in (os.path.join(ready, q), os.path.join(races, q)) if os.path.exists(p)); rig, skins = bring(path(f["body"])); at = lambda r, b: r.matrix_world @ r.data.bones[b].head_local; parts = sorted(skins, key=lambda o: -len(o.data.vertices)); body = parts[0]; faces = [body]
    if f.get("head"):   # (another head on this neck)
        rig2, skins2 = bring(path(f["head"])); head = max(skins2, key=lambda o: len(o.data.vertices)); move = at(rig, "head") - at(rig2, "head"); keep = weight(body, {"head", "lid0", "lid1"}) < .5; cut(body, keep); [bpy.data.objects.remove(o) for o in parts[1:]]; parts = [body]
        k = weight(head, {"head", "neck", "lid0", "lid1"}); z = np.array([(head.matrix_world @ v.co).z for v in head.data.vertices]); cut(head, (k > .35) & (z > at(rig2, "neck").z - .01)); lids = [o for o in skins2 if o != head]
        for o in (head, *lids):
            o.data.transform(Matrix.Translation(move) @ o.matrix_world); o.matrix_world = Matrix(); [o.modifiers.remove(m) for m in list(o.modifiers)]; o.parent = rig; o.matrix_parent_inverse = rig.matrix_world.inverted(); a = o.modifiers.new("rig", "ARMATURE"); a.object = rig
        bpy.data.objects.remove(rig2); faces = [head]; parts += [head, *lids]
    middle, size = None, .24
    for o in {body, *faces}:
        if f["skin"] is None and o == body and not f.get("head"): break
        p = np.array([o.matrix_world @ v.co for v in o.data.vertices]); face = weight(o, {"head", "lid0", "lid1"}); bare = weight(o, {"head", "neck", "lid0", "lid1", "handL", "handR", "foreL", "foreR", "armL", "armR", "chest"})
        if o in faces:   # (ears that come to a point lie flat under the horns)
            h = face > .6; c = p[h]; mx = np.median(np.abs(c[:, 0])); skull = np.percentile(np.abs(c[:, 0]), 60) * 1.05 if f["skin"] else 9; lim = .080; over = h & (np.abs(p[:, 0]) > lim) & (p[:, 2] > at(rig, "head").z - .01); q = p.copy(); q[over, 0] = np.sign(p[over, 0]) * (lim + .004 * np.tanh((np.abs(p[over, 0]) - lim) * 30)); inv = o.matrix_world.inverted(); [setattr(o.data.vertices[int(i)], "co", inv @ Vector(q[i])) for i in np.flatnonzero(over)]
        told(o, "place", p - np.array(at(rig, "head")), 3); told(o, "bare", np.stack([face, bare, weight(o, {"handL", "handR"})], 1), 3); place, mask = laid(o, "place"), laid(o, "bare"); dye, node = picture(o, "Base Color"); rm, node2 = picture(o, "Roughness"); lum = dye @ np.array((.25, .6, .15)); violet = (dye[..., 2] > dye[..., 1] * 1.12)
        front = (place[..., 1] < (np.percentile(place[mask[..., 0] > .5][:, 1], 1) if (mask[..., 0] > .5).any() else 0) + .07) & ((place[..., 0] / .058) ** 2 + ((place[..., 2] - .045) / .088) ** 2 < 1); white = ((lum > .05) & (mask[..., 0] > .5) | (lum > .2) & (place[..., 2] > -.28)) & (((dye[..., 2] - dye[..., 1]) < dye[..., 2] * np.where(mask[..., 0] > .5, .30, .27)) | (np.abs(place[..., 0]) > .060) & (place[..., 2] > .0) & (mask[..., 0] > .5)) & ~front & (o in faces) & (f["horns"] in ("wide", "swept"))   # (her hair)
        skin = violet & (mask[..., 1] > .4) & (lum > .055) & ~white; skin |= (mask[..., 0] > .5) & ~white & (o in faces); skin |= (mask[..., 2] > .4) & (dye[..., 0] > dye[..., 2] * 1.6) & (lum > .09) & bool(f.get("head"));  skin |= bool(f.get("head")) & (o == body) & (place[..., 2] > -.13) & (np.abs(place[..., 0]) < .09) & (dye[..., 0] < dye[..., 1] * 2.4) & (lum > .07); soft = lambda a, n=2: a if n == 0 else soft((a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5, n - 1); ks = soft(skin.astype("f"))[..., None]; mid = np.median(lum[skin]) if skin.any() else .2; tone = np.array(f["skin"])[None, None] * np.clip(lum / mid, .12, 2.1)[..., None]; out = dye.copy()
        if f["cloth"]: trim = violet & ~skin & ~white & (lum > .05) & (mask[..., 0] < .3); k = soft(trim.astype("f"), 1)[..., None]; dark = np.array(f["cloth"])[None, None] * np.clip(lum / .03, .15, 3.2)[..., None]; out = dark * (1 - k) + np.array(f["trim"])[None, None] * np.clip(lum / .16, .3, 1.9)[..., None] * k; rm[..., 2] = np.where(trim, .9, rm[..., 2]); rm[..., 1] = np.where(trim, .36, np.clip(rm[..., 1], .42, .8))
        kw = soft(white.astype("f"))[..., None]; out = out * (1 - kw) + np.array((.045, .034, .030))[None, None] * np.clip(lum / .37, .2, 2.2)[..., None] * kw if f["skin"] else out; out = out * (1 - ks) + tone * ks; glow = np.zeros_like(out)
        if f["embers"]:   # (skin like cooled lava: dark plates, and the fire shows in the cracks between them, fewer on the face's front)
            e = np.minimum(cells(place + .012 * np.sin(place[..., [1, 2, 0]] * 60), .050, 2.), .5 + cells(place, .021, 5.) * 2.2); line = np.exp(-(e / .035) ** 2) + .35 * np.exp(-(e / .13) ** 2); big = .5 + .5 * np.sin(place[..., 0] * 31 + 1.3) * np.sin(place[..., 2] * 23 + place[..., 1] * 17); line = line * np.clip(big * 1.9 - .45, 0, 1) * ks[..., 0]; out *= (1 - .55 * np.exp(-(e / .2) ** 2) * ks[..., 0])[..., None]; glow = np.stack([line, line ** 1.5 * .36, line ** 3 * .06], -1); rm[..., 1] = np.where(skin, .62, rm[..., 1])
        else: rm[..., 1] = np.where(skin, .46, rm[..., 1])
        shown(node, o.name + "-dye", out, True); shown(node2, o.name + "-rm", rm, False)
        if glow.max() > 0: t = o.data.materials[0].node_tree; b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); z = t.nodes.new("ShaderNodeTexImage"); shown(z, o.name + "-glow", glow, True); t.links.new(z.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1.
        for a in ("place", "bare"): o.data.attributes.remove(o.data.attributes[a])
        if o in faces: h = p[face > .6]; h = h[np.abs(h[:, 0]) < .1]; z1 = np.percentile(h[:, 2], 99.5); z0 = at(rig, "head").z; size = (z1 - z0) * 1.02; middle = (0, float(np.median(h[:, 1])), float(z1 - size * .46))
    if middle is None: h = np.array([body.matrix_world @ v.co for v in body.data.vertices])[weight(body, {"head"}) > .6]; z1 = np.percentile(h[:, 2], 99); z0 = at(rig, "head").z; size = (z1 - z0) * .92; middle = (0, float(np.median(h[:, 1])) - .02, float(z1 - size * .56))
    kind = f["horns"]; horns(kind, rig, middle, size, material("horn", *horned(kind))); s = sash(rig, body, material("sash", *cloth(HOUSES[f["house"]])), caped=f["body"] in ("maelis.glb", "iron-knight.glb"))
    for o in [o for o in bpy.data.objects if o.type == "MESH" and len(o.data.polygons) > 52000]: m = o.modifiers.new("less", "DECIMATE"); m.ratio = 50000 / len(o.data.polygons); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_move_to_index(modifier="less", index=0); bpy.ops.object.modifier_apply(modifier="less")
    # (The same figure once more, far plainer, on the same bones: whoever stands more than a few steps away is drawn so.)
    for o in [o for o in bpy.data.objects if o.type == "MESH" and any(m.type == "ARMATURE" for m in o.modifiers)]:
        if o.name.startswith("lid"): continue
        q = o.copy(); q.data = o.data.copy(); q.name = q.data.name = "far-" + o.name; bpy.context.collection.objects.link(q); m = q.modifiers.new("less", "DECIMATE"); many = len(q.data.polygons); m.ratio = min(1, (14000 if many > 20000 else 3000 if many > 8000 else 700 if "horn" in o.name else 900) / many); bpy.ops.object.select_all(action="DESELECT"); q.select_set(True); bpy.context.view_layer.objects.active = q; bpy.ops.object.modifier_move_to_index(modifier="less", index=0); bpy.ops.object.modifier_apply(modifier="less")
    for i in bpy.data.images:   # (a face keeps its full picture, the rest half)
        if i.size[0] > 1024 and not any(i.name.startswith(o.name + "-dye") for o in faces): i.scale(1024, 1024); i.pack()
    for t in rig.animation_data.nla_tracks if rig.animation_data else []: t.mute = False
    os.makedirs(to, exist_ok=True); out = os.path.join(to, f"hurn-{name}.glb"); bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_image_format="WEBP", export_image_quality=82, export_animation_mode="NLA_TRACKS", export_yup=True); print(name, os.path.getsize(out) >> 10, "KB")


def sashes(to):
    """The picture of a sash for each house: the figures are shared, their colours are not."""
    from PIL import Image
    for house, colour in HOUSES.items(): a = np.clip(cloth(colour)[0], 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055); Image.fromarray((a * 255).astype("u1")).save(os.path.join(to, f"sash-{house}.webp"), quality=88)


if __name__ == "__main__":
    os.makedirs(sys.argv[3], exist_ok=True); sashes(sys.argv[3])
    for name in sys.argv[4:] or FOLK: dressed(name, FOLK[name], *sys.argv[1:4])
