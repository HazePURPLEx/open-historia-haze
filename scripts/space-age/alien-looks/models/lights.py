# blender-python lights.py <folder> <who>   After own-bones.py: what shines in the sculpt's colours (eyes, seams, a blade) gets a picture of its own, so that it can light up; the guard's painted 07 is taken off, so that each guard can carry its own number (`number` below).
import sys, bpy, numpy as np
from PIL import Image, ImageDraw, ImageFont
SHINES = {"aurora": lambda r, g, b: np.clip((b - 1.22 * r - 0.03) * 7, 0, 1) * (b > 0.30), "soldier": lambda r, g, b: np.clip((r - 1.45 * g - 0.05) * 5, 0, 1) * (r > 0.45), "jiro": lambda r, g, b: np.clip((r - 1.9 * g - 0.12) * 5, 0, 1), "enforcer": lambda r, g, b: np.clip((g - 1.5 * r - 0.10) * 6, 0, 1), "suit": None}
PLATE = (0.052, 0.128, 0.532, 0.604)   # where the number is on the guard's chest: x from, x to, z from, z to, in the sculpt's measure
def pixels(i): w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); return a.reshape(h, w, 4)
def write(i, a): i.pixels.foreach_set(a.astype(np.float32).ravel()); i.update(); i.pack()
def spots(body, box, size):
    """Every dot of the picture that lies on the front of the body inside the box: row, column, x and z."""
    me = body.data; P = np.array([v.co[:] for v in me.vertices]); F = np.array([p.vertices[:] for p in me.polygons]); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get("uv", uv); uv = uv.reshape(-1, 3, 2) * size - 0.5; c = P[F].mean(1); x0, x1, z0, z1 = box; pick = np.flatnonzero((c[:, 0] > x0 - 0.03) & (c[:, 0] < x1 + 0.03) & (c[:, 2] > z0 - 0.03) & (c[:, 2] < z1 + 0.03) & (c[:, 1] < -0.1)); out = []
    for i in pick:
        a, b, d = uv[i]; lo = np.floor(uv[i].min(0) - 1).astype(int); hi = np.ceil(uv[i].max(0) + 1).astype(int); X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); D = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1])
        if abs(D) < 1e-9: continue
        u = ((X - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (Y - a[1])) / D; v = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / D; on = (u > -0.15) & (v > -0.15) & (u + v < 1.15); p = P[F[i]]; q = p[0] + u[on][:, None] * (p[1] - p[0]) + v[on][:, None] * (p[2] - p[0]); out.append(np.c_[Y[on] % size, X[on] % size, q[:, 0], q[:, 2]])
    a = np.concatenate(out); return a[:, 0].astype(int), a[:, 1].astype(int), a[:, 2], a[:, 3]
def blank(body, colour, slopes):
    a = pixels(colour); r, c, x, z = spots(body, PLATE, a.shape[0]); on = (x > PLATE[0]) & (x < PLATE[1]) & (z > PLATE[2]) & (z < PLATE[3]); r, c = r[on], c[on]; q = a[r, c, :3]; lum = q.mean(1); plain = np.median(q[lum > np.percentile(lum, 55)], 0); bad = lum < plain.mean() * 0.93; a[r[bad], c[bad], :3] = plain * np.random.default_rng(3).normal(1, 0.012, (int(bad.sum()), 1)); write(colour, a); s = pixels(slopes); s[r[bad], c[bad], :3] = np.median(s[r, c, :3], 0); write(slopes, s); print("07 taken off:", int(bad.sum()), "dots", flush=True)
def number(body, colour, text):
    """A copy of the guard's colours with this number on its chest."""
    a = pixels(colour); r, c, x, z = spots(body, PLATE, a.shape[0]); w, h = 640, 400; im = Image.new("L", (w, h)); d = ImageDraw.Draw(im); font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 330); d.text((w / 2, h / 2), text, 255, font=font, anchor="mm"); im = np.array(im) / 255; x0, x1, z0, z1 = 0.062, 0.120, 0.5455, 0.5865; u = ((x - x0) / (x1 - x0) * (w - 1)).round().astype(int); v = ((z1 - z) / (z1 - z0) * (h - 1)).round().astype(int); on = (u >= 0) & (u < w) & (v >= 0) & (v < h); ink = im[v[on], u[on]] * 0.93; a[r[on], c[on], :3] = a[r[on], c[on], :3] * (1 - ink[:, None]) + 0.035 * ink[:, None]
    i = bpy.data.images.new(f"{colour.name.split('-')[0]}-colour-{text}", a.shape[1], a.shape[0]); write(i, a); return i
if __name__ == "__main__":
    folder, who = sys.argv[1:3]; path = f"{folder}/{who}-b.blend"; bpy.ops.wm.open_mainfile(filepath=path); body = bpy.data.objects[who]
    for o in [o for o in bpy.data.objects if o.type == "MESH"]:
        for mat in o.data.materials:
            N = mat.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]
            if not p.inputs["Base Color"].links: continue
            colour = p.inputs["Base Color"].links[0].from_node.image
            if who == "aurora": blank(body, colour, [i for i in bpy.data.images if i.name.startswith("aurora-slopes")][0])
            if SHINES[who] and not p.inputs["Emission Color"].links:
                a = pixels(colour); k = SHINES[who](a[..., 0], a[..., 1], a[..., 2]); g = a.copy(); g[..., :3] *= k[..., None]; i = bpy.data.images.new(colour.name.replace("colour", "glow"), a.shape[1], a.shape[0]); write(i, g); q = N.nodes.new("ShaderNodeTexImage"); q.image = i; N.links.new(q.outputs[0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 1.0; print(o.name, "shines on", round(float((k > 0.2).mean()) * 100, 2), "% of its picture", flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=path)
