"""The ships jj found on Meshy (CC0; their pages are with the licences), made ready to fly: their true length, 90,000 triangles in place of a million, somebody
at the stick behind real glass, light where their works glow, fire in their engines, guns, and some years on their plates. light.py makes the light ones.
python white.py <out.jpg> <w> <h> <samples> <view>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, numpy as np, film, kit
from kit import *
from film import N
def take(path):
    with bpy.data.libraries.load(path) as (a, b): b.meshes = a.meshes
    return b.meshes[0]
def pictures(me): t = me.materials[0].node_tree; b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); find = lambda s: next((l.from_node for l in s.links), None); col = find(b.inputs["Base Color"]).image; rough = find(b.inputs["Roughness"]); nor = find(find(b.inputs["Normal"]).inputs["Color"]).image; return col, find(rough.inputs[0]).image, nor
def coat(name, col, orm, nor, wear=0.5, grime=0.5, glow=0.0, soot=None, size=1.0, light="blue"):
    """The model's own pictures, with chips, dirt and soot laid over them."""
    q = N(name); uv = q.n("UVMap").outputs[0]; t = q.n("TexImage", {0: uv}, image=col); base = t.outputs[0]; c = q.n("SeparateColor", {0: base}).outputs; o = q.n("SeparateColor", {0: q.n("TexImage", {0: uv}, image=orm).outputs[0]}).outputs; nm = q.n("NormalMap", {0: 1.0, 1: q.n("TexImage", {0: uv}, image=nor).outputs[0]}).outputs[0]; w = q.where((1 / size,) * 3)
    fine, chip, big = q.noise(5, 8, 0.66, w), q.noise(15, 7, 0.7, w), q.noise(0.6, 5, 0.6, w); run = q.noise(1.0, 6, 0.62, q.where((6 / size, 0.35 / size, 6 / size))); bev = q.n("Bevel", {0: 0.03 * size, 1: nm}, samples=5).outputs[0]; edge = q.step(q.do("SUBTRACT", 1.0, q.n("VectorMath", {0: bev, 1: q.n("NewGeometry").outputs["Normal"]}, operation="DOT_PRODUCT").outputs["Value"]), 0.01, 0.16); ao = q.n("AmbientOcclusion", {"Distance": 0.35 * size}, samples=5).outputs["AO"]
    white = q.step(q.do("MINIMUM", c[0], c[1]), 0.18, 0.45); off = q.do("ADD", q.do("MULTIPLY", edge, 0.55), q.do("ADD", q.do("MULTIPLY", chip, 0.62), q.do("MULTIPLY", big, 0.35))); lo = 0.98 - 0.34 * wear; gone = q.do("MULTIPLY", q.step(off, lo, lo + 0.03), white)
    dark = q.do("ADD", q.do("MULTIPLY", q.step(ao, 0.25, 0.95, 1, 0), 0.7), q.do("ADD", q.do("MULTIPLY", q.step(run, 0.5, 0.78), 0.55), q.do("MULTIPLY", q.step(fine, 0.52, 0.8), 0.30))); dark = q.do("MINIMUM", q.do("MULTIPLY", dark, grime), 0.85); k = q.mix(dark, base, (0.05, 0.042, 0.035)); k = q.mix(gone, k, (0.23, 0.23, 0.235)); rough = q.do("ADD", o[1], q.do("MULTIPLY", dark, 0.25)); metal = q.do("MAXIMUM", q.do("MULTIPLY", o[2], q.do("SUBTRACT", 1.0, dark)), q.do("MULTIPLY", gone, 0.9))
    if soot: y = q.n("SeparateXYZ", {0: q.n("TexCoord").outputs["Object"]}).outputs[1]; s = q.do("MULTIPLY", q.step(y, soot[1], soot[0]), q.do("MULTIPLY_ADD", fine, 1.1, 0.25), clamp=True); s = q.do("MULTIPLY", s, 0.8); k = q.mix(s, k, (0.012, 0.011, 0.010)); rough = q.do("ADD", rough, q.do("MULTIPLY", s, 0.3))
    # What shines: the parts of the picture that are painted as light, by their colour.
    most, least = q.do("MAXIMUM", q.do("MAXIMUM", c[0], c[1]), c[2]), q.do("MINIMUM", q.do("MINIMUM", c[0], c[1]), c[2])
    if light == "blue": much, tint = q.do("MULTIPLY", q.step(q.do("SUBTRACT", c[2], c[0]), 0.07, 0.28), q.step(c[2], 0.10, 0.4)), q.mix(q.step(c[2], 0.3, 0.9), (0.03, 0.30, 1.0), (0.35, 0.75, 1.0))
    elif light == "fire": much = q.do("MULTIPLY", q.step(q.do("SUBTRACT", c[0], q.do("MAXIMUM", c[1], c[2])), 0.04, 0.30), q.do("MULTIPLY_ADD", fine, 1.3, 0.2)); tint = q.mix(q.step(much, 0.35, 0.95), (1.0, 0.13, 0.012), (1.0, 0.42, 0.09)); k = q.mix(q.step(much, 0.0, 0.3), k, (0.012, 0.008, 0.007))
    else: much, tint = q.do("MULTIPLY", q.step(q.do("SUBTRACT", most, least), 0.16, 0.55), q.step(most, 0.2, 0.7)), q.mix(0.15, base, (1, 1, 1))
    return q.end(q.metal(Base_Color=k, Roughness=rough, Metallic=metal, Normal=nm, Emission_Color=tint, Emission_Strength=q.do("MULTIPLY", much, glow)))
def arrays(me):
    n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get("co", v); f = np.empty(len(me.loops), int); me.loops.foreach_get("vertex_index", f); uv = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get("uv", uv); return v.reshape(-1, 3), f.reshape(-1, 3), uv.reshape(-1, 3, 2)
def sample(im, uv):
    w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4); x = np.clip((uv[..., 0] % 1 * w).astype(int), 0, w - 1); y = np.clip((uv[..., 1] % 1 * h).astype(int), 0, h - 1); return a[y, x, :3]
def body(name, v, f, uv, mat):
    me = bpy.data.meshes.new(name); used, g = np.unique(f, return_inverse=True); me.from_pydata(v[used].tolist(), [], g.reshape(-1, 3).tolist()); me.uv_layers.new(name="UVMap").data.foreach_set("uv", uv.reshape(-1)); me.materials.append(kit.MATS[mat]); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(38)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
# Of each: its length in metres, how long the model is; its glass (from, to, half its width by y, how deep it reaches below its top), where the pilot sits, its engines (x, y, z, radius, length
# of the fire) and its guns (x, y, z of the breech, length).
SHIPS = {"orionis": dict(long=32, drawn=16, crew=(-0.56, 0.56), model=1.9028, glass=(0.55, 4.25, [(0.4, 0.74), (2.0, 0.72), (3.0, 0.58), (4.3, 0.32)], 0.62), seat=(1.55, -0.52), engines=[(3.49, -7.17, -0.384, 0.50, 6.5), (0.61, -7.46, -0.32, 0.35, 4.0)], guns=[(2.45, -0.4, -1.12, 3.6)], soot=(-7.8, -5.4), glow=6.0, under=-1.55, legs=[(0, 4.4), (2.2, -2.6)]),
         "raptor": dict(long=14, drawn=14, crew=(0,), model=1.8996, glass=(0.15, 4.1, [(0.1, 0.60), (2.0, 0.60), (3.2, 0.46), (4.1, 0.25)], 0.72), seat=(1.35, -0.42), engines=[(1.03, -3.42, -0.41, 0.36, 6.0)], guns=[(4.62, 1.2, -0.66, 1.6)], soot=(-3.7, -2.2), glow=7.0, under=-1.16, legs=[(0, 4.0), (1.7, -1.4)])}
# Those without somebody to be seen in them: length, how the model is long, how much and how it shines, and its engines.
OTHERS = {"shadow": dict(long=170, model=1.9172, light="fire", glow=9.0, engines=[], wear=0.3, grime=0.45, scale=5.0), "dragon": dict(long=20, model=1.9032, light="own", glow=5.0, engines=[], wear=0.12, grime=0.3, scale=1.0), "sleek": dict(long=22, model=1.9, light="own", glow=7.0, engines=[], wear=0.3, grime=0.5, scale=1.0)}
def other(key, burn=1.0, **_):
    S = OTHERS[key]; me = take(f"{film.WORK}/{key}.blend"); col, orm, nor = pictures(me); v, f, uv = arrays(me); coat(key, col, orm, nor, S["wear"], S["grime"], S["glow"], None, S["scale"], S["light"]); v = v - (v.max(0) + v.min(0)) / 2; v = np.stack([v[:, 1], -v[:, 0], v[:, 2]], 1) * S["long"] / S["model"]; body(key, v, f, uv, key)
    both(lambda s: [(fire(x, y, z, r, l * burn, t), put_light((s * x, y - 1.0, z), 260 * burn * r, (0.3, 0.6, 1.0), r)) for x, y, z, r, l, t in S["engines"] if x or s > 0])
def fire(x, y, z, r, l, tint="blue"):
    rows = [(r * (1 - f) ** 0.75 * (1 + 0.22 * math.sin(min(1, f * 2.6) * math.pi)) + 0.004, y - l * f) for f in np.linspace(0, 1, 40)]
    for q, part in ((rows, "-fire"), ([(a * 0.5, y + (b - y) * 0.62) for a, b in rows], "-core")): turned(q, tint + part, x, z, angle=180).visible_shadow = False
    turned([(0.001, y + 0.06), (r * 0.9, y + 0.06)], tint + "-hot", x, z)
def glazing(name, col):
    """The model's own canopy as glass: its seams stay, and one looks in."""
    q = N(name); t = q.n("TexImage", {0: q.n("UVMap").outputs[0]}, image=col).outputs[0]; c = q.n("SeparateColor", {0: t}).outputs; line = q.do("MULTIPLY", q.step(q.do("MINIMUM", c[0], c[1]), 0.10, 0.30), 0.9); smear = q.do("MULTIPLY", q.step(q.do("ADD", q.do("MULTIPLY", q.noise(4, 7), 0.7), q.do("MULTIPLY", q.noise(1.0, 5, at=q.where((9, 0.6, 9))), 0.5)), 0.55, 0.9), 0.10); f = q.n("Fresnel", {0: 1.45}).outputs[0]
    g = q.n("MixShader", {0: q.do("MULTIPLY_ADD", f, 0.8, 0.02), 1: q.n("BsdfTransparent", {0: (0.62, 0.78, 0.86)}).outputs[0], 2: q.n("BsdfGlossy", {0: (1, 1, 1), 1: 0.06}).outputs[0]}); g = q.n("MixShader", {0: smear, 1: g.outputs[0], 2: q.n("BsdfDiffuse", {0: (0.4, 0.4, 0.4)}).outputs[0]}); return q.end(q.n("MixShader", {0: line, 1: g.outputs[0], 2: q.metal(Base_Color=t, Roughness=0.4, Metallic=0.3).outputs[0]}))
def grown(S):
    """The numbers above were read off at `drawn` metres; the ship is `long`."""
    k = S["long"] / S["drawn"]; a, b, wide, deep = S["glass"]; return {**S, "k": k, "glass": (a * k, b * k, [(y * k, x * k) for y, x in wide], deep * k), "seat": (S["seat"][0] * k, (S["seat"][1] + 0.98) * k - 0.98 - 0.16 * (k - 1)), "engines": [tuple(q * k for q in e) for e in S["engines"]], "guns": [tuple(q * k for q in g) for g in S["guns"]], "soot": tuple(q * k for q in S["soot"]), "under": S["under"] * k, "legs": [(x * k, y * k) for x, y in S["legs"]]}
def ship(key, burn=1.0, wear=0.45, grime=0.5, legs=False):
    S = grown(SHIPS[key]); me = take(f"{film.WORK}/{key}.blend"); col, orm, nor = pictures(me); v, f, uv = arrays(me); coat(key, col, orm, nor, wear, grime, S["glow"], S["soot"]); v = v - (v.max(0) + v.min(0)) / 2; v = np.stack([v[:, 1], -v[:, 0], v[:, 2]], 1) * S["long"] / S["model"]; c = v[f].mean(1); n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; rgb = sample(col, uv.mean(1))
    y0, y1, wide, deep = S["glass"]; ys = np.linspace(y0, y1, 30); mid = (abs(c[:, 0]) < 0.6) & (n[:, 2] > 0.3); high = [c[mid & (abs(c[:, 1] - y) < 0.45), 2] for y in ys]; top = np.array([q.max() if len(q) else -9 for q in high]); top = np.maximum(top, np.interp(ys, ys[[0, -1]], [top[top > -9][0], top[top > -9][-1]])); white = rgb.min(1) > 0.30
    cut = (c[:, 1] > y0) & (c[:, 1] < y1) & (abs(c[:, 0]) < np.interp(c[:, 1], *zip(*wide))) & (c[:, 2] > np.interp(c[:, 1], ys, top) - deep) & (n[:, 2] > 0.02) & ~white; glazing(key + "-glass", col); parts = [body(key, v, f[~cut], uv[~cut], key), body(key + "-glass", v, f[cut], uv[cut], key + "-glass")]; print(key, "glass", cut.sum(), "top", np.round(top[::4], 2))
    y, z = S["seat"]; w = wide[1][1] - 0.04; box(0, (y0 + y1) / 2 - 0.4, z - 0.12, 1.5 * w, y1 - y0 - 1.4, 0.05, "tub"); box(0, y0 + 0.12, z + 0.3, 1.7 * w, 0.05, 1.2, "tub")
    for x in S["crew"]:
        sitting((x, y - 0.02, z)); 
        with at(x, y, z): seat(); panel(0.9)
        for s in (-1, 1):
            if len(S["crew"]) == 1 or x * s > 0: box(x + s * 0.43, y + 0.3, z + 0.14, 0.18, 1.0, 0.12, "tub", 0.02); [box(x + s * (0.38 + 0.05 * (i % 2)), y + i * 0.12, z + 0.21, 0.03, 0.03, 0.02, ("amber", "screen", "screen2")[i % 3], 0.002) for i in range(7)]
    for p, e, k in (((0, y + 0.75, z + 0.75), 5, (0.35, 0.7, 1.0)), ((0, y - 0.35, z + 1.0), 4, (1, 0.7, 0.42))): put_light(p, e, k)
    def both_(s):
        for x, y, z, r, l in S["engines"]:
            if burn: fire(x, y, z, r, l * burn); put_light((s * x, y - 1.0, z), 260 * burn * r, (0.3, 0.6, 1.0), r)
        for x, y, z, l in S["guns"]:
            k = S["k"]
            with at(x, y, z): gun(l, 0.075 * k)
            if key == "orionis": g = Hull([dict(y=y + a * k, w=b * k, t=1.1 * b * k, b=b * k, x=x, z=z) for a, b in ((-1.5, 0.10), (-0.8, 0.20), (0.7, 0.20), (0.9, 0.15))], 3.2); g.mesh("tub"); box(x, y - 0.2 * k, z + 0.32 * k, 0.12 * k, 1.0 * k, 0.4 * k, "tub")
    both(both_)
    if legs:
        for x, y in S["legs"]:
            for s in ((1,) if x == 0 else (-1, 1)): g = S["under"]; ram((s * x, y, g + 0.5), (s * x, y + 0.1, g - 0.85), 0.10 * S["k"]); ram((s * x, y - 0.8, g + 0.35), (s * x, y + 0.05, g - 0.55), 0.05); box(s * x, y + 0.1, g - 0.95, 0.62, 0.85, 0.09, "steel", 0.03, 0.8)
OFFSET = [Matrix()]
def put_light(p, e, col, size=0.1): film.light("POINT", tuple(OFFSET[0] @ Vector(p)), e, col, size)
def stand(key, place, turn, **k):
    """A ship set down somewhere: everything made for it goes along."""
    before = set(bpy.data.objects); m = Matrix.Translation(place) @ (turn if isinstance(turn, Matrix) else Matrix.Rotation(math.radians(turn), 4, "Z")); OFFSET[0] = Matrix(); (ship if key in SHIPS else other)(key, **k); bpy.context.view_layer.update()
    for o in set(bpy.data.objects) - before: o.matrix_world = m @ o.matrix_world
def somebody(place, turn, high=2.0, path="sentinel"):
    me = take(f"{film.WORK}/{path}.blend"); col, orm, nor = pictures(me); coat(path, col, orm, nor, 0.35, 0.35, 0, None, 0.25); v, f, uv = arrays(me); v = v - [0, 0, v[:, 2].min()]; o = body(path, v * high / v[:, 2].max(), f, uv, path); o.location = place; o.rotation_euler = (0, 0, math.radians(turn)); return o
def sitting(place):
    """The same suit at the stick: of what sits below the edge nothing is seen, so nothing is there."""
    me = take(f"{film.WORK}/sentinel.blend"); col, orm, nor = pictures(me); "flyer" in kit.MATS or coat("flyer", col, orm, nor, 0.2, 0.3, 0, None, 0.25); v, f, uv = arrays(me); v = (v - [0, 0, v[:, 2].min()]) * 0.97; v = np.stack([-v[:, 0], -v[:, 1], v[:, 2]], 1); up = v[f].mean(1)[:, 2] > 0.93; o = body("flyer", (v - [0, 0, 0.88]) * 0.93, f[up], uv[up], "flyer"); o.location = place
def field():
    """A landing field on a cold world, the Sun low: plates let into the rock, lamps round them, hills behind."""
    q = N("rock"); f = q.noise(0.6, 12, 0.72); g = q.noise(0.03, 9, 0.68); q.end(q.metal(Base_Color=q.mix(q.do("ADD", q.do("MULTIPLY", f, 0.5), q.do("MULTIPLY", g, 0.5)), (0.075, 0.068, 0.068), (0.135, 0.118, 0.108)), Roughness=0.95, Normal=q.n("Bump", {"Height": q.do("ADD", f, q.do("MULTIPLY", q.n("TexVoronoi", {"Vector": q.where(), "Scale": 3.0}).outputs[0], -0.3)), "Distance": 0.35}).outputs[0]))
    n = 420; r = np.random.default_rng(8); from scipy.ndimage import gaussian_filter, map_coordinates
    a = np.linspace(-1, 1, n); X, Y = np.meshgrid(np.sign(a) * abs(a) ** 1.7 * 900, np.sign(a) * abs(a) ** 1.7 * 900, indexing="ij"); M = 900; big = sum((lambda g: g / g.std() * m)(gaussian_filter(r.standard_normal((M, M)), s, mode="wrap")) for s, m in ((44, 34), (18, 13), (7, 5.0), (2.6, 1.7), (1.1, 0.6))); H = map_coordinates(big, [(X + 900) / 2, (Y + 900) / 2], order=1, mode="wrap"); D = np.hypot(X, Y); H = np.abs(H) * np.clip((D - 60) / 420, 0, 1) ** 1.3 * 0.62 + 0.03 * r.standard_normal((n, n)); H[D < 40] = -0.06
    V = np.stack([X, Y, H], -1).reshape(-1, 3); F = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(n - 1) for j in range(n - 1)]; emit(V, F, "rock", angle=180)
    t = np.linspace(0, 2 * np.pi, 13)[:-1] + 0.26; loft([np.stack([R * np.cos(t), R * np.sin(t), np.full(12, z)], 1) for R, z in ((25.4, -0.4), (25, 0.0))], "pad", 0.05); [loft([np.stack([R * np.cos(t), R * np.sin(t), np.full(12, z)], 1) for R, z in ((a, 0.0), (a, 0.02), (a - 0.35, 0.02), (a - 0.35, 0.0))], "line", caps=False) for a in (22.6,)]
    for u in t:
        for w in (0, 0.26): p = (23.9 * math.cos(u + w) * (1 if w == 0 else 0.966), 23.9 * math.sin(u + w) * (1 if w == 0 else 0.966)); cyl((*p, 0), (*p, 0.22), 0.11, "steel"); ball(*p, 0.25, 0.09, "warm-lamp"); film.light("POINT", (*p, 0.5), 35, (1, 0.7, 0.4), 0.1)
def dusk(sun):
    bpy.context.scene.render.film_transparent = False; w = bpy.context.scene.world; t = w.node_tree; t.nodes.clear(); add = lambda k, **p: (lambda n: ([setattr(n, a, b) for a, b in p.items()], n)[1])(t.nodes.new("ShaderNode" + k)); out, bg, g, sp, m, c = add("OutputWorld"), add("Background"), add("TexCoord"), add("SeparateXYZ"), add("MapRange"), add("ValToRGB"); t.links.new(g.outputs["Generated"], sp.inputs[0]); t.links.new(sp.outputs[2], m.inputs[0]); m.inputs[1].default_value, m.inputs[2].default_value = -0.02, 0.7; t.links.new(m.outputs[0], c.inputs[0]); e = c.color_ramp.elements; e[0].color = (0.62, 0.36, 0.22, 1); e[1].color = (0.010, 0.017, 0.040, 1)
    for p, k in ((0.10, (0.42, 0.29, 0.26)), (0.26, (0.13, 0.15, 0.22)), (0.55, (0.030, 0.050, 0.10))): x = e.new(p); x.color = (*k, 1)
    n = add("TexNoise"); n.inputs["Scale"].default_value = 3.0; n.inputs["Detail"].default_value = 10; mp = add("Mapping"); mp.inputs[3].default_value = (1, 1, 7); t.links.new(g.outputs["Generated"], mp.inputs[0]); t.links.new(mp.outputs[0], n.inputs[0]); r = add("MapRange"); t.links.new(n.outputs[0], r.inputs[0]); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = 0.4, 0.7, 0.75, 1.35; x = add("Mix", data_type="RGBA", blend_type="MULTIPLY"); x.inputs[0].default_value = 1; t.links.new(c.outputs[0], x.inputs[6]); t.links.new(r.outputs[0], x.inputs[7]); t.links.new(x.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 1.0; t.links.new(bg.outputs[0], out.inputs[0]); film.light("SUN", (0, 0, 0), 6.0, (1, 0.80, 0.60)).rotation_euler = Vector(sun).to_track_quat("Z", "Y").to_euler()
def matter(): film.basics(); [film.plain(k, (0.045, 0.047, 0.052), 0.5, 0.5, 0.5) for k in ("tub", "dark")]; film.plain("suit", (0.58, 0.58, 0.57), 0.55, 0, 0.4); film.plain("helmet", (0.72, 0.72, 0.70), 0.28, 0, 0.3)
if __name__ == "__main__":
    out, w, h, much, view = sys.argv[1], *map(int, sys.argv[2:5]), sys.argv[5]; key = view.split("-")[0]; what = view.split("-")[-1]; film.begin(w, h, much); matter(); L = {**SHIPS, **OTHERS}[key]["long"] / 16 if key != "two" else 1; make = ship if key in SHIPS else other
    if what == "fly": film.world((-0.62, 0.55, 0.50), 45, -10, 60); make(key); film.camera(*[tuple(q * L for q in p) for p in ((-12.5, 15.5, 5.6), (0.3, -0.7, -0.5))], 41)
    elif what == "behind": film.world((0.7, 0.05, 0.75), 28, -30, 20); make(key); film.camera(*[tuple(q * L for q in p) for p in ((0, -27, 7.0), (0, 14, 1.2))], 30)
    elif what == "close": film.world((-0.62, 0.55, 0.50), 45, -10, 60); make(key); film.camera(*[tuple(q * L for q in p) for p in ((-4.6, 7.2, 2.6), (0.1, 1.9, 0.0))], 42)
    elif what == "pad": film.skin("pad", film.sheet_image(), None, (0.075, 0.077, 0.08), wear=0.25, grime=0.8, rough=0.6); film.plain("line", (0.45, 0.30, 0.04), 0.7, 0, 0.8); field(); dusk((-0.46, 0.80, 0.30)); stand("orionis", (-10.0, -3.0, 4.06), -33, legs=True, burn=0); stand("raptor", (8.7, 1.6, 2.11), 36, legs=True, burn=0); somebody((2.6, 11.4, 0.0), 176); film.camera((2.2, 34.5, 1.9), (-1.0, 0, 3.55), 34)
    film.shoot(out, 1.0, stars=1 if what != "pad" else 0)
