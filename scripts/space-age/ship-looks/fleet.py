"""A ship that others fly, for fleets and battles: one of jj's Meshy models (CC0, made light by light.py; an armada cut into its ships by cut.py), cleaned, both its halves alike, its pictures laid
anew so that nothing of them is wasted, with engines, lit decks, masts and small works on its plates.
python fleet.py <key> <out folder> [size of its pictures, 0 for its shape alone]   gives <key>.bin and <key>-colour.webp, <key>-make.webp (what shines, how rough, how much of a metal), <key>-face.webp (which way it faces, how shut in it is)
The .bin: how long its table is (4 bytes), the table, then of `near` and `far` its corners (18 bytes each) and which three make a face. Read by src/Game/Space/ships/fleetShips.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, json, math, numpy as np, film, kit, white
from mathutils import Vector, Matrix; from mathutils.bvhtree import BVHTree; from PIL import Image; from scipy.ndimage import gaussian_filter, binary_dilation
METRES = 6.4  # of src/runtime/space/shipSizes.js
BLUE, WARM = (0.45, 0.72, 1.0), (1.0, 0.5, 0.18)
# Of each: its length; how long the model was held to be when the numbers were read off it (`read`); `cut`: what lies behind this is no part of it; `turn`: how far it lies askew (degrees); its engines (x, y, z, radius: x right, y ahead,
# z up, in metres of `read`); `band`: where it wears the colour of its side; `decks`: how much of its sides is lit; `near`, `far`: how many triangles; `bits`: how many small works; `masts`, `lamps`.
SHIPS = {
    "navy-flagship": dict(file="nflag", long=315, read=315, near=62000, far=7000, bits=1100, bit=2.2, decks=0.5, tower=9, band=[(78, 84), (72, 75)], tone=0.2, scale=9, light="", engines=[(0, -131, -14.5, 5.2), (16, -112, -16, 5.0), (46, -112, -13, 3.9), (46, -107, -5, 2.4), (19, -136, -5.6, 2.0)], masts=[(6, -95, 9), (3, -78, 12), (12, 20, 6)], lamps=[(60, -88, -10, "side"), (0, -92, 35, "red"), (0, 60, -28, "white"), (35, 34, -9, "side")]),
    "navy-cruiser": dict(file="ncruis", long=180, read=180, cut=-56, near=42000, far=5000, bits=650, bit=1.4, decks=0.5, tower=2.5, band=[(47, 51), (43, 45)], tone=0.2, scale=6, light="", engines=[(9.6, -55, -16, 3.9), (17, -55, -11.6, 1.5), (0, -56, -9.4, 2.6)], masts=[(3, -20, 7), (6, 34, 4)], lamps=[(28, 0, -10, "side"), (0, -2, 25.5, "red"), (0, 20, -24, "white")]),
    # (The Raptor, as its fighters: jj's own can be bought, white.py.)
    "navy-fighter": dict(file="raptor", long=14, read=14, near=9000, far=1100, bits=0, decks=0, tower=99, band=[(-1.2, -0.7)], scale=1, light="blue", glow=1.2, engines=[(1.03, -3.42, -0.41, 0.36)], masts=[], lamps=[(4.6, -2, -0.5, "side")]),
    "navy-escort": dict(file="ne6", long=100, read=100, turn=-2.3, near=18000, far=2600, bits=260, bit=0.8, decks=0.35, tower=5, band=[(20, 22.4), (17.8, 19)], tone=0.2, scale=3, light="", engines=[(2.5, -49.6, -3.3, 1.9), (13.5, -35.2, -3.4, 1.25)], masts=[(1, -30, 5), (3, 10, 3)], lamps=[(18.5, -27, -3, "side"), (0, -22, 11, "red")]),
    # Those of others. Whose they are is not settled: that will stand in fleetShips.js, so nothing here says it. (An engine without a `y`: its edge is looked for. `other`: its left half is the good one. `bright`: how light its plates are at least. `shines`: the colour of its lights instead of their own, with `green` only of the green ones. `bare`: its engines have mouths of their own.)
    **{name: dict(dict(read=100, near=26000, far=2600, bits=0, decks=0, tower=999, band=[], scale=3, light="own", glow=1.6, bare=True, masts=[], lamps=[], wear=0.2, grime=0.35, lines=False), **q) for name, q in {
        "shadow": dict(file="shadow", long=170, bright=0.085, light="fire", glow=2.4, tint=(1, 0.25, 0.08), engines=[(0, None, 3, 2.4)]),
        "demon": dict(file="demon", long=170, bright=0.065, light="fire", glow=2.4, tint=(1, 0.25, 0.08), engines=[(8, None, -5, 3), (16.3, None, -6, 2.4)]),
        "dragon": dict(file="dragon", long=60, paint="night", lines=True, tint=(0.5, 0.2, 1), engines=[(0, None, -3.6, 1.4)]),
        "sleek": dict(file="sleek", long=60, other=True, shines=(1, 0.09, 0.04), tint=(1, 0.2, 0.1), engines=[(0, None, 5, 1.7), (11.7, None, -1, 2.2)]),
        "golden": dict(file="golden", long=170, tint=(0.35, 0.85, 1), engines=[(4.3, None, -1.2, 2.6), (0, None, -9.3, 1.3)]),
        "void": dict(file="void", long=60, paint="ennu", smooth=True, tint=(0.6, 0.85, 1), engines=[(9.5, None, 0, 3.6)]),
        "arcane": dict(file="arcane", long=170, tint=(0.7, 0.5, 1), engines=[(9, -38, 1.5, 1.4)]),
        "aurora": dict(file="aurora", long=110, tint=(0.4, 0.8, 1), engines=[(1.6, None, 10.7, 1), (5.6, None, 9.1, 1), (8.7, None, 6.6, 1), (11.4, None, 4.2, 1), (11, None, 0, 1), (11.4, None, -3.3, 1), (8.7, None, -6, 1), (5.6, None, -8.4, 1), (1.6, None, -10.4, 1)]),
        "grown": dict(file="thrum", long=90, tint=(0.65, 0.3, 1), engines=[(12.6, None, -2.6, 3), (0, None, -3.6, 3)]),
        "patrol": dict(file="police", long=60, paint="ordin", tint=(0.7, 0.86, 1), engines=[(10.6, None, -1, 1.9), (3.8, None, -0.8, 1.2)]),
        "voidwing": dict(file="voidwing", long=90, turn=-90, glow=0.7, shines=(1, 0.05, 0.03), bright=0.03, tint=(0.8, 0.12, 0.06), engines=[(8.5, -2.5, -1.2, 1.1), (13.4, -2.5, -2.8, 1.3)]),
        "dreadwing": dict(file="dreadwing", long=130, turn=-90, tilt=-32, shines=(1, 0.05, 0.03), green=True, paint="thrum", smooth=True, tint=(0.8, 0.08, 0.06), engines=[]),
        "corvette": dict(file="corvette", long=60, paint="watch", rims=(0.045, 0.05, 0.055), lip=(1.5, 1.15), tint=(0.25, 1, 0.4), engines=[(0, -48.4, 2.6, 1.75), (0, -47.9, -1.9, 1.75), (8.9, None, 2.6, 1.7), (8.9, -47.9, -1.9, 1.75)]),
        "sovereign": dict(file="sovereign", long=170, rims=(0.20, 0.10, 0.045), near=34000, tint=(1, 0.5, 0.14), paint="brass", engines=[(10.3, None, 1.3, 1.9), (4.7, None, -5.6, 1.9)]),
        "starfire": dict(file="starfire", paint="rust", long=110, near=34000, bright=0.05, tint=(1, 0.45, 0.15), engines=[(4.4, None, 5.2, 1.5), (17.5, None, 1.2, 1.9)]),
        "talon": dict(file="talon", long=60, smooth=True, tint=(1, 0.68, 0.25), paint="leaf", engines=[(6.2, None, -6.3, 1.3)]),
        "runeblade": dict(file="runeblade", long=90, shift=4, sign=True, tint=(0.33, 0.78, 1), paint="field", engines=[(3.5, None, 0, 1.6)]),
        "exotic": dict(file="exotic", long=200, near=34000, tint=(0.6, 0.7, 1), engines=[]),
    }.items()},
}
# Each people's own three (graphics-check/COLOURS.md): of its darkest plates, of those a little lighter and of its lightest, each with how much lighter than usual a plate is to be that; and the one light it has.
PEOPLES = {
    "ennu": ((0.0042, 0.0048, 0.0056), (0.030, 0.034, 0.040), 2.4, (0.075, 0.084, 0.095), 8, (0.40, 0.68, 0.80)),
    "night": ((0.0075, 0.0085, 0.026), (0.07, 0.049, 0.187), 2.5, (0.42, 0.43, 0.52), 8, (0.35, 0.07, 1.0)),
    "ordin": ((0.022, 0.026, 0.030), (0.085, 0.10, 0.115), 2.2, (0.26, 0.29, 0.32), 6, (0.62, 0.80, 1.0)),
    "thrum": ((0.0062, 0.0046, 0.0068), (0.050, 0.014, 0.072), 1.5, (0.50, 0.43, 0.33), 2.6, (0.42, 0.012, 0.024)),
}
def wide_of(shine):
    """Where a whole field shines, not a line (`lines`: only its lines are to shine)."""
    return np.clip(gaussian_filter(np.clip(shine, 0, 1).astype(np.float32), size / 200) * 4 - 1.3, 0, 1) if S["lines"] else np.zeros_like(shine)
def painted_anew(how, c, lit, at):
    """In the colours of whoever flies it: `c` as it is in the light, `lit` how much of it shines by itself, `at` where on the ship it lies."""
    much = c.mean(-1); usual = np.median(much[much > 0.002]); most, least = c.max(-1), c.min(-1); full = (most - least) / (most + 1e-4); of = lambda tone, k: np.array(tone) * k[..., None]; mix = lambda a, b, w: a * (1 - np.clip(w, 0, 1)[..., None]) + b * np.clip(w, 0, 1)[..., None]
    if how in PEOPLES:
        dark, mid, from_, pale, over, light = PEOPLES[how]; k = much / usual; hue = np.clip(full * 2.4 - 0.7, 0, 1); shine = np.maximum(lit * 1.4, hue * np.clip(most * 6 - 0.5, 0, 1))
        out = of(dark, np.clip(k, 0.35, 1.8)); out = mix(out, of(mid, np.clip(k / from_, 0.5, 1.6)), (k / from_ - 0.55) * 1.5); out = mix(out, of(pale, np.clip(k / over, 0.5, 1.5)), (k / over - 0.6) * 1.6); wide = wide_of(shine); out = mix(out, of(mid, np.clip(k / over, 0.45, 1.0)), wide); return mix(out, of(light, np.clip(most * 1.6, 0.15, 1.1)), np.clip(shine - (0.5 if S["lines"] else 0), 0, 1) * (1 - wide))
    if how == "brass":  # (Its white plates are dark bronze, worn to sand where they are lightest; its gold is brass; of its blue only the deepest stays, as enamel.)
        k = np.minimum(much / usual, 5); warm = np.clip((c[..., 0] - c[..., 2]) / (most + 1e-4) * 3 - 0.9, 0, 1); blue = np.clip((c[..., 2] - c[..., 0]) / (most + 1e-4) * 3 - 1.5, 0, 1); pale = np.clip(much * 9 - 0.2, 0, 1) * np.clip(1.25 - full * 2.4, 0, 1)
        out = of((0.085, 0.045, 0.024), 0.35 + 0.65 * np.minimum(k, 2)); out = mix(out, of((0.17, 0.085, 0.040), np.clip(much / (np.percentile(much[pale > 0.5], 50) + 1e-4), 0.3, 1.5) ** 1.6), pale); out = mix(out, of((0.55, 0.38, 0.20), np.clip(much * 2, 0, 1)), pale * np.clip((much / (np.percentile(much[pale > 0.5], 90) + 1e-4) - 1) * 5, 0, 1)); out = mix(out, of((0.36, 0.195, 0.055), np.clip(much * 5, 0.25, 1)), warm); out = mix(out, of((0.018, 0.09, 0.21), np.clip(most * 3, 0.4, 1.3)), blue * np.clip((most / (np.percentile(most[blue > 0.5], 70) + 1e-4) - 0.8) * 4, 0, 1)); return mix(out, of((0.42, 0.115, 0.010), most), lit * 1.4)
    if how == "watch":  # (White stripes over its wings, and its plates on top in gunmetal.)
        x, y, z = abs(at[..., 0]), at[..., 1], at[..., 2]; t = y + 0.55 * x; bars = ((x > 5.2) & (((t > -9.4) & (t < -7.9)) | ((t > -7.4) & (t < -6.9)))).astype(float) * (1 - np.clip(lit * 3, 0, 1)); wear = np.clip(0.55 + much / usual * 0.35, 0.5, 1.05); return mix(c, of((0.62, 0.66, 0.68), wear), bars)
    if how == "leaf": violet = np.clip((np.minimum(c[..., 0], c[..., 2]) - c[..., 1]) / (most + 1e-4) * 5 - 0.3, 0, 1); k = much / usual; out = of((0.066, 0.036, 0.019), np.minimum(k, 2.4) ** 0.8); out = mix(out, of((0.052, 0.088, 0.024), np.minimum(k, 2) ** 0.7), violet); return mix(out, of((0.62, 0.40, 0.13), np.minimum(1, k * 0.045)), (k - 9) * 0.2 * (1 - violet))
    if how == "rust": return mix(c, of((0.60, 0.20, 0.03), most), lit * 1.4)
    if how == "field": k = much / usual; out = of((0.058, 0.066, 0.030), np.minimum(k, 3.5) ** 1.35); return mix(out, of((0.16, 0.15, 0.13), np.minimum(k, 4) ** 0.6), (k - 1.9) * 0.9)  # (Worn to the metal where it is light.)
key, folder, size = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 2048; S = SHIPS[key]; dice = np.random.default_rng(5)
film.begin(64, 64, 6); white.matter(); sc = bpy.context.scene; sc.cycles.use_denoising = False
me = white.take(f"{film.WORK}/{S['file']}.blend"); col, orm, nor = white.pictures(me); v, f, uv = white.arrays(me); k = S["read"] / (v[:, 0].max() - v[:, 0].min()); v = v - (v.max(0) + v.min(0)) / 2; v = np.stack([v[:, 1], -v[:, 0], v[:, 2]], 1) * k
if S.get("other"): v, f, uv = v * [-1, 1, 1], f[:, ::-1], uv[:, ::-1]
if S.get("tilt"): a = math.radians(S["tilt"]); v = v @ np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])  # (Its nose brought down or up; about the way across, before the turn.)
if S.get("turn"): a = math.radians(S["turn"]); v = v @ np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]])
if S.get("shift"): v = v + [S["shift"], 0, 0]  # (Where its middle is, of one that isn't alike on both sides.)
# --- One half of it, without what doesn't belong to it, in metres of its true length.
def made(name, v, f, uv): m = bpy.data.meshes.new(name); m.from_pydata(v.tolist(), [], f.tolist()); m.uv_layers.new(name="old").data.foreach_set("uv", uv.reshape(-1)); o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); return o
def alone(o): [q.select_set(False) for q in sc.objects]; o.select_set(True); bpy.context.view_layer.objects.active = o
hull = made(key, v, f, uv); b = bmesh.new(); b.from_mesh(hull.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); old = b.loops.layers.uv["old"]
def sliced(at, way, cap):
    r = bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=at, plane_no=way, clear_outer=True)
    if cap:
        edges = [e for e in r["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]; new = bmesh.ops.triangulate(b, faces=bmesh.ops.holes_fill(b, edges=edges, sides=0)["faces"])["faces"]
        for q in new:
            for l in q.loops: other = next((n for n in l.vert.link_loops if n.face not in new), None); l[old].uv = other[old].uv if other else (0, 0)
if "cut" in S: sliced((0, S["cut"], 0), (0, -1, 0), True)
sliced((0, 0, 0), (-1, 0, 0), False); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(hull.data); b.free(); m = hull.data; ys = np.array([q.co.y for q in m.vertices]); mid = (ys.max() + ys.min()) / 2; zs = np.array([q.co.z for q in m.vertices]); high = (zs.max() + zs.min()) / 2; grow = S["long"] / (ys.max() - ys.min())
place = lambda x, y, z: (x * grow, (y - mid) * grow, (z - high) * grow)
for q in m.vertices: q.co = place(*q.co)
print("HALF", len(m.polygons), "grown", round(grow, 3)); alone(hull)
def fewer(o, tris): d = o.modifiers.new("d", "DECIMATE"); d.ratio = min(1, tris / len(o.data.polygons)); d.use_collapse_triangulate = True; alone(o); bpy.ops.object.modifier_apply(modifier="d")
fewer(hull, S["near"] // 2); m = hull.data
new = m.uv_layers.new(name="new"); a = np.empty(len(m.loops) * 2); m.uv_layers["old"].data.foreach_get("uv", a); new.data.foreach_set("uv", a); m.uv_layers.active = new; new.active_render = True
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=False, scale=True, margin=0.0015, margin_method="FRACTION"); bpy.ops.object.mode_set(mode="OBJECT"); m.shade_smooth(); m.set_sharp_from_angle(angle=math.radians(34))
# --- Its pictures.
def cleaned(im):
    """Without the lettering that means nothing, and lighter."""
    w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4); c = a[..., :3]
    if S.get("sign"): odd = binary_dilation(c[..., 0] - np.maximum(c[..., 1], c[..., 2]) > 0.035, iterations=6); keep = (~odd).astype(np.float32); soft = np.stack([gaussian_filter(c[..., i] * keep, 12) / (gaussian_filter(keep, 12) + 1e-4) for i in range(3)], -1); c = np.where(odd[..., None], soft, c)
    if not S["light"]: odd = binary_dilation((c.max(-1) - c.min(-1)) > 0.16, iterations=5); keep = (~odd).astype(np.float32); soft = np.stack([gaussian_filter(c[..., i] * keep, 14) / (gaussian_filter(keep, 14) + 1e-4) for i in range(3)], -1); c = np.where(odd[..., None], soft, c); grey = c.mean(-1, keepdims=True); c = grey + (c - grey) * 0.5
    a[..., :3] = c; out = bpy.data.images.new("clean", w, h); out.pixels.foreach_set(a.reshape(-1)); return out
if size:
    white.coat(key, cleaned(col), orm, nor, S.get("wear", 0.4), S.get("grime", 0.45), S.get("glow", 0), None, S["scale"] / 3, S["light"] or "own"); mat = kit.MATS[key]; t = mat.node_tree; hull.data.materials.append(mat)
    for n in t.nodes:
        if n.type == "UVMAP": n.uv_map = "old"
        if n.type == "NORMAL_MAP": n.uv_map = "old"
    p = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); end = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL"); flipped = hull.data.copy(); flipped.transform(Matrix.Scale(-1, 4, (1, 0, 0))); other = bpy.data.objects.new("other", flipped); sc.collection.objects.link(other)
    def baked(link):
        im = bpy.data.images.new("b", size, size, float_buffer=True, alpha=False, is_data=True); n = t.nodes.new("ShaderNodeTexImage"); n.image = im; e = t.nodes.new("ShaderNodeEmission"); t.links.new(link, e.inputs[0]); t.links.new(e.outputs[0], end.inputs[0]); [setattr(q, "select", False) for q in t.nodes]; n.select = True; t.nodes.active = n; alone(hull); bpy.ops.object.bake(type="EMIT", margin=10); a = np.empty(size * size * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(size, size, 4)[::-1, :, :3]
    def smooth(a, ok, s): return np.stack([gaussian_filter(a[..., i] * ok, s) / (gaussian_filter(ok, s) + 1e-4) for i in range(a.shape[-1])], -1)
    def painted(c, m, f):
        """Its plates as painted metal: the models' own pictures are as rough as rock from near by. (Of a ship without light of its own.)"""
        ok = (c.max(-1) > 0.03).astype(np.float32); usual = np.median(c[ok > 0], 0); broad = smooth(c, ok, 7); fine = c - broad; c = np.where(ok[..., None] > 0, usual + (broad - usual) * 0.55 + fine * 0.18 + np.minimum(fine, 0) * 0.35, c); m = m.copy(); m[..., 1] = 0.46 + (smooth(m, ok, 7)[..., 1] - 0.5) * 0.5; f = f.copy(); f[..., :2] = 0.5 + smooth(f[..., :2] - 0.5, ok, 1.2) * 0.42; return c, m, f
    def save(name, a, q=86): Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{folder}/{key}-{name}.webp", quality=q, method=6)
    source = lambda name: p.inputs[name].links[0].from_socket
    def joined(*rows): n = t.nodes.new("ShaderNodeCombineColor"); [t.links.new(q, n.inputs[i]) if isinstance(q, bpy.types.NodeSocket) else setattr(n.inputs[i], "default_value", q) for i, q in enumerate(rows)]; return n.outputs[0]
    c = baked(source("Base Color")); grey = c.mean(-1); usual = np.median(grey[grey > 0.002])
    if not S["light"]: c = S["tone"] * (c / usual) ** 1.15; c = c / (1 + 0.5 * np.maximum(0, c / S["tone"] - 1.4))
    if S.get("bare"): shine = p.inputs["Emission Strength"].links[0].from_node.inputs[0].links[0].from_socket; k = max(1, S.get("bright", 0.05) / usual); c = c * k / (1 + c * (k - 1)); lit = np.clip(baked(joined(shine, 0, 0))[..., :1], 0, 1); c = c * (1 - lit) + baked(source("Emission Color")) * lit  # (Not so dark that nothing is seen of it, and what shines in the colour it shines in.)
    if S.get("shines"): most, least = c.max(-1), c.min(-1); w = np.clip((most - least) / (most + 1e-4) * 2.2 - 0.3, 0, 1) * ((c.argmax(-1) == 1) if S.get("green") else 1); c = c * (1 - w[..., None]) + np.array(S["shines"]) * (most * w)[..., None]
    if S.get("paint"): c = painted_anew(S["paint"], c, lit[..., 0], baked(t.nodes.new("ShaderNodeNewGeometry").outputs["Position"]))
    print("TONE", usual, np.round(np.percentile(c[grey > 0.002], [5, 50, 95]), 3)); colour = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - 0.055); much = p.inputs["Emission Strength"].links[0].from_node.inputs[0].links[0].from_socket if S["light"] else 0.0
    made_ = baked(joined(much, source("Roughness"), source("Metallic"))); made_[..., 2] = np.maximum(made_[..., 2], S.get("metal", 0.45)); ao = t.nodes.new("ShaderNodeAmbientOcclusion"); ao.samples = 8; ao.inputs["Distance"].default_value = S["long"] * 0.03; shut = baked(ao.outputs["AO"])[..., 0]
    if S.get("lines"): made_[..., 0] = np.clip(made_[..., 0] - 0.3, 0, 1) * (1 - wide_of(np.maximum(lit[..., 0] * 1.4, made_[..., 0])))
    face = next(n for n in t.nodes if n.type == "NORMAL_MAP").inputs["Color"].links[0].from_node.outputs[0]; face = baked(face); three = (colour, made_, np.stack([face[..., 0], face[..., 1], shut], -1)); three = three if S["light"] else painted(*three); [save(name, a) for name, a in zip(("colour", "make", "face"), three)]; bpy.data.objects.remove(other)
# --- Its shape, both halves, and what is put on it.
def corners(o):
    me = o.data; me.calc_loop_triangles(); n = len(me.loops); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", v); f = np.empty(n, int); me.loops.foreach_get("vertex_index", f); no = np.empty(n * 3); me.corner_normals.foreach_get("vector", no); uv = np.empty(n * 2); me.uv_layers["new"].data.foreach_get("uv", uv); tri = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get("loops", tri); return v.reshape(-1, 3)[f][tri], no.reshape(-1, 3)[tri], uv.reshape(-1, 2)[tri]
def chance(*q): s = np.sin(sum(np.floor(a) * w for a, w in zip(q, (12.9898, 78.233, 37.719)))) * 43758.5453; return s - np.floor(s)
def marked(v, n):
    """1 where decks are lit, 5 where it wears its side's colour."""
    c, k = v.reshape(-1, 3, 3).mean(1), n.reshape(-1, 3, 3).mean(1); L = S["long"]; own = np.zeros(len(c)); step = max(3.2, L / 55); sides = (abs(k[:, 2]) < 0.45) & (k[:, 1] > -0.7); lit = sides & (chance(c[:, 2] / step, c[:, 1] / (L / 14), c[:, 0] * 0) < S["decks"]) & (abs(c[:, 1]) < L * 0.40); tower = (c[:, 2] > place(0, 0, S["tower"])[2]) & (abs(k[:, 2]) < 0.6); own[lit | tower] = 1
    for a, b in S["band"]: own[(c[:, 1] > place(0, a, 0)[1]) & (c[:, 1] < place(0, b, 0)[1])] = 5
    return np.repeat(own, 3)
def pictured(o):
    v, n, uv = corners(o); own = marked(v, n); turn = np.arange(len(v)).reshape(-1, 3)[:, ::-1].reshape(-1); return tuple(np.concatenate(q) for q in ((v, (v * [-1, 1, 1])[turn]), (n, (n * [-1, 1, 1])[turn]), (uv, uv[turn]), (own, own[turn])))
tree = BVHTree.FromPolygons([q.co for q in m.vertices], [list(q.vertices) for q in m.polygons]); boxes = []
def box(at, x, y, z, a, b, c, tone, rough):
    """A block of a by b by c on `at`, standing along z."""
    at, x, y, z = (np.array(q, float) for q in (at, x, y, z)); s = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; lo, hi = [at + x * a * i + y * b * j for i, j in s], [at + x * a * 0.86 * i + y * b * 0.9 * j + z * c for i, j in s]
    for q in [hi] + [[lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]] for i in range(4)]: n = np.cross(q[1] - q[0], q[2] - q[0]); n /= np.linalg.norm(n) + 1e-9; boxes.append((np.array([q[0], q[1], q[2], q[0], q[2], q[3]]), np.tile(n, (6, 1)), tone, rough))
def rims():
    """A clean lip round every mouth, where the model's own is torn."""
    for x, y, z, r in S["engines"]:
        wide, back = S.get("lip", (1.36, 0.55)); line = [(wide - 0.06, 1.5), (wide, -back), (wide - 0.11, -back - 0.26), (wide - 0.24, -back - 0.3), (1.0, -back - 0.15), (0.94, 0.3)]; spot = lambda a, q: place(x + math.cos(a) * q[0] * r, y + q[1] * r, z + math.sin(a) * q[0] * r); n_ = 28
        for i in range(n_):
            for k, (p0, p1) in enumerate(zip(line, line[1:])):
                a, b_ = 2 * math.pi * i / n_, 2 * math.pi * (i + 1) / n_; q = [np.array(spot(*w)) for w in ((a, p0), (a, p1), (b_, p1), (b_, p0))]; n = np.cross(q[1] - q[0], q[2] - q[0]); n /= np.linalg.norm(n) + 1e-9; out = np.array([math.cos((a + b_) / 2), 0, math.sin((a + b_) / 2)]); q, n = (q[::-1], -n) if (n @ out < 0) == (k < 2) and abs(n @ out) > 0.2 or (abs(n @ out) <= 0.2 and n[1] > 0) else (q, n); boxes.append((np.array([q[0], q[1], q[2], q[0], q[2], q[3]]), np.tile(n, (6, 1)), S["rims"] if k < 3 else tuple(0.5 * w for w in S["rims"]), 0.34))
def works():
    if not S["bits"]: return
    area = np.array([q.area for q in m.polygons]); nz = np.array([q.normal for q in m.polygons]); ok = (abs(nz[:, 2]) > 0.8) | (abs(nz[:, 0]) > 0.93); w = area * ok; b = S["bit"]
    for i in dice.choice(len(w), S["bits"] // 2, p=w / w.sum()):
        q = m.polygons[i]; n = np.array(q.normal); c = np.array(q.center); y = np.array([0, 1, 0]) - n * n[1]; y /= np.linalg.norm(y); x = np.cross(y, n); long, wide, tall = b * dice.uniform(0.3, 1.5), b * dice.uniform(0.25, 0.7), b * dice.uniform(0.12, 0.4); g = dice.choice([0.08, 0.13, 0.17, 0.22]); tone = (g, g * 1.03, g * 1.08)
        if abs(c[0]) < wide + 0.3 and abs(n[2]) > 0.8: c[0] = 0; x = np.array([1.0, 0, 0]); y = np.cross(n, x)
        if tree.find_nearest(Vector(c + n * tall + y * long))[3] < tall * 1.6: box(c - n * 0.25 * b, x, y, n, wide, long, tall + 0.25 * b, tone, 0.5)
    for x, y, tall in S["masts"]:
        x, y, _ = place(x, y, 0); h = tree.ray_cast(Vector((x, y, 999)), Vector((0, 0, -1)))[0]; r = S["long"] * 0.0009
        if h: box((x, y, h.z - 0.5), (1, 0, 0), (0, 1, 0), (0, 0, 1), r, r, tall, (0.12, 0.12, 0.13), 0.5); box((x, y, h.z + tall * 0.6), (1, 0, 0), (0, 1, 0), (0, 0, 1), r * 5, r * 0.7, r, (0.12, 0.12, 0.13), 0.5)
def edge(x, z, r): hits = [h[0].y for a in np.linspace(0, 6.28, 16) for q in (0.75, 1) if (h := tree.ray_cast(Vector((*[(x + math.cos(a) * r * q) * grow, -9e3], (z - high + math.sin(a) * r * q) * grow)), Vector((0, 1, 0))))[0]]; return float(np.percentile(hits, 20)) / grow + mid
S["engines"] = [(x, edge(x, z, r) if y is None else y, z, r) for x, y, z, r in S["engines"]]; print("ENGINES", np.round(S["engines"], 1).tolist())
if S.get("rims"): rims()
works(); boxes = boxes or [(np.zeros((6, 3)), np.tile([0, 0, 1.0], (6, 1)), (0, 0, 0), 0.5)]; v, n, tone = np.concatenate([q[0] for q in boxes]), np.concatenate([q[1] for q in boxes]), np.repeat(np.array([[*q[2], q[3]] for q in boxes]), 6, 0); turn = np.arange(len(v)).reshape(-1, 3)[:, ::-1].reshape(-1); bits = (np.concatenate([v, (v * [-1, 1, 1])[turn]]), np.concatenate([n, (n * [-1, 1, 1])[turn]]), np.concatenate([tone, tone[turn]]))
turned = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); near = pictured(hull); far = hull.copy(); far.data = hull.data.copy(); sc.collection.objects.link(far); fewer(far, S["far"] // 2); far.data.shade_smooth(); far = pictured(far); big = abs(np.concatenate([near[0], bits[0]])).max() / METRES * 1.01; data = b""; table = {"long": S["long"] / METRES, "big": big, "parts": {}, "glow": S.get("glow", 0), "bare": S.get("bare", False)}
def put(name, hull, bits=None):
    global data; many = len(hull[0]) + (len(bits[0]) if bits else 0); a = np.zeros(many, [("at", "<i2", 3), ("n", "i1", 3), ("own", "u1"), ("uv", "<u2", 2), ("tone", "u1", 3), ("rough", "u1")]); h = len(hull[0]); a["uv"] = 65535
    v, n = hull[0], hull[1]; a["uv"][:h] = np.round(np.clip(hull[2], 0, 1) * 65000); a["own"][:h] = hull[3]
    if bits: v, n = np.concatenate([v, bits[0]]), np.concatenate([n, bits[1]]); a["tone"][h:] = np.round(bits[2][:, :3] ** (1 / 2.2) * 255); a["rough"][h:] = np.round(bits[2][:, 3] * 255)
    a["at"] = np.round(turned(v) / METRES / big * 32767); q = turned(n); a["n"] = np.round(q / (np.linalg.norm(q, axis=1)[:, None] + 1e-9) * 127); u, back = np.unique(a, return_inverse=True); table["parts"][name] = {"at": len(data), "points": len(u), "corners": len(back)}; data += u.tobytes() + back.reshape(-1).astype("<u4").tobytes(); print(name, len(u), len(back) // 3)
put("near", near, bits); put("far", far); there = lambda x, y, z: [round(float(q) / METRES, 4) for q in (lambda a: (a[0], a[2], -a[1]))(place(x, y, z))]; sides = lambda x: (1, -1) if x else (1,)
table["smooth"] = bool(S.get("smooth")); table["engines"] = [{"at": there(s * x, y - (0.1 * r if S.get("rims") else 0), z), "r": round(r * grow / METRES, 4), "tint": S.get("tint", BLUE)} for x, y, z, r in S["engines"] for s in sides(x)]; table["lamps"] = [{"at": there(s * x, y, z), "tint": {"red": (1, 0.16, 0.08), "white": (0.9, 0.95, 1), "side": (0.3, 1, 0.45) if s > 0 else (1, 0.16, 0.08)}[t]} for x, y, z, t in S["lamps"] for s in sides(x)]
# (Where a gun can stand: how high it is above and below, along the middle and to the side; for battleKinds.js.)
whole = BVHTree.FromPolygons(turned(near[0]).tolist(), np.arange(len(near[0])).reshape(-1, 3).tolist()); lo, hi = turned(near[0]).min(0) / METRES, turned(near[0]).max(0) / METRES; print("BOX", np.round(lo, 2), np.round(hi, 2))
if "guns" in sys.argv:
    for x in (0.01, 0.25, 0.45, 0.6): print("x", round(x * hi[0], 2), [(round(float(z), 1), *[round(h[0].y / METRES, 2) if (h := whole.ray_cast(Vector((x * hi[0] * METRES, s * 999, z * METRES)), Vector((0, -s, 0))))[0] else None for s in (1, -1)]) for z in np.linspace(lo[2] * 0.85, hi[2] * 0.85, 13)])
head = json.dumps(table).encode(); head += b" " * (-len(head) % 4); open(f"{folder}/{key}.bin", "wb").write(len(head).to_bytes(4, "little") + head + data); print("DONE", key)
