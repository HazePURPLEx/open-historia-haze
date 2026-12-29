# blender-python lights.py <folder> <who>   After own-bones.py: what shines in the sculpt's colours (eyes, seams, a blade) gets a picture of its own, so that it can light up; the guard's painted 07 is taken off, so that each guard can carry its own number (`number` below).
import sys, bpy, numpy as np
from PIL import Image, ImageDraw, ImageFont
SHINES = {"aurora": lambda r, g, b: np.clip((b - 1.22 * r - 0.03) * 7, 0, 1) * (b > 0.30), "soldier": lambda r, g, b: np.clip((r - 1.45 * g - 0.05) * 5, 0, 1) * (r > 0.45), "jiro": lambda r, g, b: np.clip((r - 1.9 * g - 0.12) * 5, 0, 1), "enforcer": lambda r, g, b: np.clip((g - 1.5 * r - 0.10) * 6, 0, 1), "suit": None}; SHINES["officer"] = SHINES["enforcer"]
PLATE = (0.052, 0.128, 0.532, 0.604)   # where the number is on the guard's chest: x from, x to, z from, z to, in the sculpt's measure
def pixels(i): w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); return a.reshape(h, w, 4)
def write(i, a): i.pixels.foreach_set(a.astype(np.float32).ravel()); i.update(); i.pack()
def green(colour):
    """The officer's blue light in the green of the space police, as bright as it was."""
    a = pixels(colour); r, b = a[..., 0].copy(), a[..., 2].copy(); k = np.clip((b - 1.22 * r - 0.04) * 10, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - k) + k * np.clip(b * 1.1, 0, 1)[..., None] * np.array([0.32, 1.0, 0.16]); write(colour, a); print("blue made green on", round(float((k > 0.5).mean()) * 100, 2), "% of the picture", flush=True)
def ice(picture):
    """The silver soldier's red light in the ice white that all of the Ordin share (graphics-check/COLOURS.md), as bright as it was; what the red had tinted round it turns grey."""
    a = pixels(picture); r, o = a[..., 0].copy(), a[..., 1:3].max(-1); k = np.clip((r - 1.12 * o - 0.015) * 14, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - k) + k * (r * np.clip((r - 0.12) * 4, 0.55, 1))[..., None] * np.array([0.81, 0.91, 1.0]); write(picture, a); print(picture.name, "red made ice white on", round(float((k > 0.5).mean()) * 100, 2), "%", flush=True)
def cold(picture, steel=(0.549, 0.576, 0.604)):
    """The bare metal in the Ordin's cold steel: as light and dark as it was, without the warm tone."""
    a = pixels(picture); q = a[..., :3]; metal = (q.min(-1) > 0.25) & (np.ptp(q, axis=-1) < 0.12); mid = np.median(q[metal], 0); gain = np.array(steel) / np.mean(steel) / (mid / mid.mean()); a[..., :3] = np.clip(q * gain, 0, 1); write(picture, a); print("steel was", mid.round(3), "gain", gain.round(3), flush=True)
def front(body):
    """How far forward the body's skin lies at x, z, looked at from the front."""
    from mathutils.bvhtree import BVHTree; tree = BVHTree.FromPolygons([v.co[:] for v in body.data.vertices], [p.vertices[:] for p in body.data.polygons]); return lambda x, z: (tree.ray_cast((x, -2, z), (0, 1, 0))[0] or (0, 9, 0))[1]
def blank(body, colour):
    """Every dot of the pictures that lies on the front of the chest inside PLATE and is darker than the plate takes the plate's own colour."""
    me = body.data; size = colour.size[0]; P = np.array([v.co[:] for v in me.vertices]); F = np.array([p.vertices[:] for p in me.polygons]); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get("uv", uv); uv = uv.reshape(-1, 3, 2) * size - 0.5; c = P[F].mean(1); x0, x1, z0, z1 = PLATE; skin = front(body); out = []
    for i in np.flatnonzero((c[:, 0] > x0 - 0.03) & (c[:, 0] < x1 + 0.03) & (c[:, 2] > z0 - 0.03) & (c[:, 2] < z1 + 0.03) & (c[:, 1] < -0.1)):
        if c[i, 1] > skin(c[i, 0], c[i, 2]) + 0.002: continue   # (what lies under the plate)
        a, b, d = uv[i]; lo = np.floor(uv[i].min(0) - 1).astype(int); hi = np.ceil(uv[i].max(0) + 1).astype(int); X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); D = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1])
        if abs(D) < 1e-9: continue
        u = ((X - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (Y - a[1])) / D; v = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / D; e = [abs(D) / max(np.hypot(*w), 1e-6) for w in (d - a, b - a, d - b)]; on = (u * e[0] > -0.75) & (v * e[1] > -0.75) & ((1 - u - v) * e[2] > -0.75)   # (three quarters of a dot over the edge, so that no line shows)
        p = P[F[i]]; q = p[0] + u[on][:, None] * (p[1] - p[0]) + v[on][:, None] * (p[2] - p[0]); out.append(np.c_[Y[on] % size, X[on] % size, q[:, 0], q[:, 2]])
    r, c, x, z = np.concatenate(out).T; r, c = r.astype(int), c.astype(int); on = (x > x0) & (x < x1) & (z > z0) & (z < z1); r, c = r[on], c[on]; a = pixels(colour); q = a[r, c, :3]; lum = q.mean(1); plain = np.median(q[lum > np.percentile(lum, 55)], 0); bad = lum < plain.mean() * 0.93; a[r[bad], c[bad], :3] = plain * np.random.default_rng(3).normal(1, 0.012, (int(bad.sum()), 1)); write(colour, a); print("07 taken off:", int(bad.sum()), "of", len(r), "dots", flush=True)
def lettered(text):
    """The picture of a number: dark paint, clear round it."""
    im = Image.new("L", (512, 320)); ImageDraw.Draw(im).text((256, 160), text, 255, font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 300), anchor="mm"); k = np.array(im)[::-1] / 255; worn = np.random.default_rng(sum(map(ord, text))).normal(0, 1, (40, 64)); worn = np.kron(worn, np.ones((8, 8))); a = np.zeros((320, 512, 4), np.float32); a[..., :3] = 0.035; a[..., 3] = k * np.where(worn > 2.1, 0.45, 0.94); i = bpy.data.images.new(f"number-{text}", 512, 320, alpha=True); i.alpha_mode = "STRAIGHT"; write(i, a); return i
def sign(body, arm, text, where=(0.058, 0.124, 0.5445, 0.5875), bone="chest"):
    """The number as a thin sheet of its own on the chest, moving with it: another number is only another picture."""
    n, m = 14, 10; x0, x1, z0, z1 = where; skin = front(body); V = [(x, skin(x, z) - 0.0007, z) for z in np.linspace(z0, z1, m) for x in np.linspace(x0, x1, n)]; me = bpy.data.meshes.new("number"); me.from_pydata(V, [], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(m - 1) for i in range(n - 1)]); uv = me.uv_layers.new(name="UVMap"); [setattr(uv.data[l.index], "uv", ((l.vertex_index % n) / (n - 1), (l.vertex_index // n) / (m - 1))) for l in me.loops]; me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    mat = bpy.data.materials.new("number"); mat.use_nodes = True; N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; t = N.nodes.new("ShaderNodeTexImage"); t.image = lettered(text); N.links.new(t.outputs[0], p.inputs["Base Color"]); N.links.new(t.outputs[1], p.inputs["Alpha"]); p.inputs["Roughness"].default_value = 0.6; me.materials.append(mat); o = bpy.data.objects.new(f"{body.name}-number", me); body.users_collection[0].objects.link(o); o.vertex_groups.new(name=bone).add(list(range(len(V))), 1.0, "REPLACE"); k = o.modifiers.new("bones", "ARMATURE"); k.object = arm; o.parent = arm
def number(body_objects, text):
    """Another number on this one guard."""
    for o in body_objects:
        if o.name.split(".")[0].endswith("-number"): mat = o.data.materials[0].copy(); o.data = o.data.copy(); o.data.materials[0] = mat; [q for q in mat.node_tree.nodes if q.type == "TEX_IMAGE"][0].image = lettered(text)
if __name__ == "__main__":
    folder, who = sys.argv[1:3]; path = f"{folder}/{who}-b.blend"; bpy.ops.wm.open_mainfile(filepath=path); body = bpy.data.objects[who]
    for o in [o for o in bpy.data.objects if o.type == "MESH"]:
        for mat in o.data.materials:
            N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]
            if not p.inputs["Base Color"].links: continue
            colour = p.inputs["Base Color"].links[0].from_node.image
            if who == "aurora": blank(body, colour)
            if who == "officer": green(colour)
            if SHINES[who] and not p.inputs["Emission Color"].links:
                a = pixels(colour); k = SHINES[who](a[..., 0], a[..., 1], a[..., 2]); g = a.copy(); g[..., :3] *= k[..., None]; i = bpy.data.images.new(colour.name.replace("colour", "glow"), a.shape[1], a.shape[0]); write(i, g); q = N.nodes.new("ShaderNodeTexImage"); q.image = i; N.links.new(q.outputs[0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 1.0; print(o.name, "shines on", round(float((k > 0.2).mean()) * 100, 2), "% of its picture", flush=True)
            if who == "soldier": ice(colour); cold(colour); ice(p.inputs["Emission Color"].links[0].from_node.image)
    if who == "aurora": sign(body, [o for o in bpy.data.objects if o.type == "ARMATURE"][0], "12")
    bpy.ops.wm.save_as_mainfile(filepath=path)
