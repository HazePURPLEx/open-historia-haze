# blender-python signs.py <folder> <who>   After lights.py: painted signs as thin sheets of their own on a body (`signs` in own-bodies.json), so that they come off or change without touching the sculpt. `from`: the side one looks at it from; `where`: from and to across and up, in the sculpt's measure. Lamps that shall not shine (`lamps off`, boxes) are painted over with the armour beside them.
import sys, json, bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter, maximum_filter
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw, ImageFont
from lights import pixels, write
PALE, DARK = (0.80, 0.82, 0.80), (0.022, 0.026, 0.025); FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def picture(what, wide, high):
    """The paint of a sign, clear where there is none: "band" (the police's squares), "badge" (a shield with a star), or a word."""
    h = 256; w = int(round(h * wide / high / 8)) * 8; im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); pale, dark = (tuple(int(255 * (v ** (1 / 2.2))) for v in c) + (255,) for c in (PALE, DARK))
    if what == "band":
        n = max(2, round(w / h * 3)); s = w / n; [d.rectangle((i * s, j * h / 3, (i + 1) * s - 1, (j + 1) * h / 3 - 1), fill=pale if (i + j) % 2 == 0 else dark) for i in range(n) for j in range(3)]
    elif what == "badge":
        t = np.linspace(0, 1, 24); side = [(0.5 + 0.44 * (1 - k ** 2.4), 0.10 + 0.86 * k) for k in t]; out = [(x * w, y * h) for x, y in [(0.5, 0.03)] + side + [(1 - x, y) for x, y in side[::-1]]]; d.polygon(out, fill=pale); d.polygon([((x / w - 0.5) * 0.84 * w + w / 2, (y / h - 0.47) * 0.86 * h + 0.47 * h) for x, y in out], fill=dark); r = min(w, h) * 0.30; d.polygon([(w / 2 + r * (1 if i % 2 == 0 else 0.42) * np.sin(i * np.pi / 5), h * 0.46 - r * (1 if i % 2 == 0 else 0.42) * np.cos(i * np.pi / 5)) for i in range(10)], fill=pale)
    else:
        big = ImageFont.truetype(FONT, 400); x0, y0, x1, y1 = big.getbbox(what); t = Image.new("L", (x1 - x0, y1 - y0)); ImageDraw.Draw(t).text((-x0, -y0), what, 255, font=big); t = t.resize((int(w * 0.98), int(h * 0.96)), Image.LANCZOS); im.paste(Image.new("RGBA", t.size, pale), (int(w * 0.01), int(h * 0.02)), t)
    a = np.array(im)[::-1].astype(np.float32) / 255; worn = np.random.default_rng(len(what)).normal(0, 1, (h // 8, w // 8)); a[..., 3] *= np.kron(np.where(worn > 2.2, 0.5, 0.96), np.ones((8, 8))); a[..., :3] = np.where(a[..., 3:] > 0, a[..., :3], pale[0] / 255); i = bpy.data.images.new(f"sign-{what}", w, h, alpha=True); i.alpha_mode = "STRAIGHT"; write(i, a); return i
def sheet(body, arm, tree, what, side, where, nr, turned=0, stiff=3):
    """A sheet laid over the body from one side; it bridges seams (stiff: how many of its squares wide), and each of its points moves like the skin under it."""
    x0, x1, z0, z1 = where; n, m = int((x1 - x0) / 0.003) + 1, int((z1 - z0) / 0.003) + 1; away = {"front": 0, "right": -90, "back": 180, "left": 90}[side] + turned; r = np.radians(away); way = Vector((-np.sin(r), np.cos(r), 0)); across = Vector((np.cos(r), np.sin(r), 0)) * (1 if side in ("front", "left") else -1); far = np.full((m, n), np.nan); at = lambda u, z: across * u + Vector((0, 0, z))
    for j, z in enumerate(np.linspace(z0, z1, m)):
        for i, u in enumerate(np.linspace(x0, x1, n)):
            hit = tree.ray_cast(at(u, z) - way * 2, way); far[j, i] = -hit[3] if hit[0] else np.nan
    gap = np.isnan(far); far[gap] = np.nanmin(far); up = np.maximum(gaussian_filter(maximum_filter(far, stiff), stiff * 0.4), far) + 0.0012; V = [tuple(at(u, z) - way * (2 + up[j, i])) for j, z in enumerate(np.linspace(z0, z1, m)) for i, u in enumerate(np.linspace(x0, x1, n))]
    good = lambda j, i: not gap[j:j + 2, i:i + 2].any() and np.ptp(up[j:j + 2, i:i + 2]) < 0.012; flip = side in ("back", "right"); me = bpy.data.meshes.new(f"sign-{what}"); Q = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(m - 1) for i in range(n - 1) if good(j, i)]; me.from_pydata(V, [], [q[::-1] for q in Q] if side in ("back", "right") else Q)
    uv = me.uv_layers.new(name="UVMap"); [setattr(uv.data[l.index], "uv", ((lambda k: 1 - k if flip else k)((l.vertex_index % n) / (n - 1)), (l.vertex_index // n) / (m - 1))) for l in me.loops]; me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    mat = bpy.data.materials.new(f"sign-{what}"); mat.use_nodes = True; N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; t = N.nodes.new("ShaderNodeTexImage"); t.image = picture(what, x1 - x0, z1 - z0); N.links.new(t.outputs[0], p.inputs["Base Color"]); N.links.new(t.outputs[1], p.inputs["Alpha"]); p.inputs["Roughness"].default_value = 0.55; me.materials.append(mat)
    o = bpy.data.objects.new(f"{body.name}-sign-{nr}-{what.lower()}", me); body.users_collection[0].objects.link(o); d, near = cKDTree([v.co[:] for v in body.data.vertices]).query(V, k=6); names = {g.index: g.name for g in body.vertex_groups}; pull = {}
    for i, row in enumerate(near):
        w = 1 / (d[i] + 0.002); w /= w.sum()
        for k, v in zip(w, row):
            for g in body.data.vertices[int(v)].groups: pull.setdefault(names[g.group], {}).setdefault(i, 0); pull[names[g.group]][i] += float(k * g.weight)
    for name, rows in pull.items():
        g = o.vertex_groups.new(name=name); [g.add([i], v, "REPLACE") for i, v in rows.items()]
    k = o.modifiers.new("bones", "ARMATURE"); k.object = arm; o.parent = arm; print(o.name, len(me.polygons), "faces", flush=True)
def off(body, colour, boxes):
    """The green lamps inside these boxes take the colour of the armour nearest to them."""
    me = body.data; n = colour.size[0]; a = pixels(colour); green = np.clip((a[..., 1] - 1.12 * np.maximum(a[..., 0], a[..., 2]) - 0.015) * 20, 0, 1) > 0.2; P = np.array([v.co[:] for v in me.vertices]); F = np.array([p.vertices[:] for p in me.polygons]); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get("uv", uv); uv = uv.reshape(-1, 3, 2) * n - 0.5; c = P[F].mean(1); B = np.array(boxes).reshape(-1, 3, 2); inn = lambda q: np.any([((q >= b[:, 0]) & (q <= b[:, 1])).all(1) for b in B], 0); T, D = [], []
    for f in np.flatnonzero(inn(c)):
        A, U, W = uv[f]; lo, hi = np.floor(uv[f].min(0) - 1).astype(int), np.ceil(uv[f].max(0) + 1).astype(int); X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); area = (U[0] - A[0]) * (W[1] - A[1]) - (W[0] - A[0]) * (U[1] - A[1])
        if abs(area) < 1e-9: continue
        u = ((X - A[0]) * (W[1] - A[1]) - (W[0] - A[0]) * (Y - A[1])) / area; v = ((U[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (U[1] - A[1])) / area; e = [abs(area) / max(np.hypot(*w), 1e-6) for w in (W - A, U - A, W - U)]; on = (u * e[0] > -1) & (v * e[1] > -1) & ((1 - u - v) * e[2] > -1); q = P[F[f]]; T.append(q[0] + u[on][:, None] * (q[1] - q[0]) + v[on][:, None] * (q[2] - q[0])); D.append(np.c_[Y[on] % n, X[on] % n])
    T, D = np.concatenate(T), np.concatenate(D); g = green[D[:, 0], D[:, 1]]; g |= cKDTree(T[g]).query(T, distance_upper_bound=0.0025)[0] < 9; near = cKDTree(T[~g]).query(T[g], k=24)[1]; a[D[g][:, 0], D[g][:, 1], :3] = np.median(a[D[~g][:, 0], D[~g][:, 1], :3][near], 1); write(colour, a); print("lamps off:", int(g.sum()), "dots", flush=True); return D[g]
if __name__ == "__main__":
    folder, who = sys.argv[1:3]; spec = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json"))[who]; path = f"{folder}/{who}-b.blend"; bpy.ops.wm.open_mainfile(filepath=path); body = bpy.data.objects[who]; arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
    for o in [o for o in bpy.data.objects if "-sign-" in o.name]: bpy.data.objects.remove(o)
    if spec.get("lamps off"):
        p = [q for q in body.data.materials[0].node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0]; dots = off(body, p.inputs["Base Color"].links[0].from_node.image, spec["lamps off"]); glow = p.inputs["Emission Color"].links[0].from_node.image; a = pixels(glow); a[dots[:, 0], dots[:, 1], :3] = 0; write(glow, a)
    tree = BVHTree.FromPolygons([v.co[:] for v in body.data.vertices], [p.vertices[:] for p in body.data.polygons])
    for nr, s in enumerate(spec["signs"]): sheet(body, arm, tree, s["what"], s["from"], s["where"], nr, s.get("turned", 0), s.get("stiff", 3))
    bpy.ops.wm.save_as_mainfile(filepath=path)
