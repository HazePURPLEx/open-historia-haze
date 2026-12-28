"""Skin, horn, lacquer, cloth and eyes: what the living races are made of."""
import json, numpy as np; from film import *
def oaths(seed=11):
    """Rows of small carved signs, as a picture that repeats: strokes only, no real alphabet."""
    r = np.random.default_rng(seed); n = 2048; a = np.zeros((n, n), np.float32); rows, cols = 26, 34; h, w = n / rows, n / cols
    def stroke(x0, y0, x1, y1, t=5.0):
        m = int(max(abs(x1 - x0), abs(y1 - y0))) + 1; q = int(t) + 1; yy, xx = np.mgrid[-q:q + 1, -q:q + 1]
        for k in np.linspace(0, 1, m):
            cx, cy = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k; tt = t * (0.55 + 0.45 * (1 - k)); i, j = int(cy), int(cx); v = np.clip(tt - np.hypot(yy + i - cy, xx + j - cx), 0, 1); ii, jj = (i + yy) % n, (j + xx) % n; a[ii, jj] = np.maximum(a[ii, jj], v)
    for i in range(rows):
        for j in range(cols):
            if r.random() < 0.14: continue
            x, y = (j + 0.22) * w, (i + 0.2) * h; X, Y = w * 0.6, h * 0.6; kind = r.integers(0, 6); stroke(x + X * 0.45, y, x + X * r.uniform(0.35, 0.55), y + Y)
            if kind in (0, 3): stroke(x, y + Y * 0.3, x + X, y + Y * 0.2, 4)
            if kind in (1, 3, 5): stroke(x + X * 0.5, y + Y * 0.5, x + X, y + Y * 0.9, 4)
            if kind in (2, 4): stroke(x, y + Y * 0.75, x + X * 0.5, y + Y * 0.45, 4)
            if kind == 4: stroke(x + X * 0.5, y + Y * 0.1, x + X, y + Y * 0.4, 4)
            if kind == 5: stroke(x, y + Y, x + X * 0.8, y + Y, 3.5)
    return a
def picture(name, a): n = a.shape[0]; i = bpy.data.images.new(name, n, n, alpha=False, float_buffer=True, is_data=True); i.pixels.foreach_set(np.stack([a, a, a, np.ones_like(a)], -1).ravel()); i.update(); return i
def flesh(name, fog, how, a=(0.20, 0.155, 0.13), b=(0.30, 0.135, 0.075), dark=(0.055, 0.04, 0.036), size=1.0, wet=0.0):
    """Weathered hide: pores, creases, two colours that run into one another, light that goes a little way in."""
    mat = bpy.data.materials.new(name); N = Nodes(mat); at = N.add("ShaderNodeTexCoord").outputs["Object"]; tint = N.add("ShaderNodeAttribute", {"attribute_name": "tint"}); ln = N.add("ShaderNodeSeparateColor", Color=N.add("ShaderNodeAttribute", {"attribute_name": "lines"}).outputs["Color"]); lid = ln.outputs[2]; open_ = tint.outputs["Alpha"]
    big, mid, fine = N.noise(at, 9 / size, 6), N.noise(at, 48 / size, 6, 0.65), N.noise(at, 420 / size, 4); v = N.add("ShaderNodeTexVoronoi", {"feature": "DISTANCE_TO_EDGE"}, Vector=N.add("ShaderNodeVectorMath", {"operation": "ADD"}, _0=at, _1=N.add("ShaderNodeVectorMath", {"operation": "SCALE"}, _0=N.add("ShaderNodeTexNoise", Vector=at, Scale=120 / size).outputs["Color"], Scale=0.006 * size).outputs[0]).outputs[0], Scale=330 / size).outputs[0]; cells = N.soft(v, 0.0, 0.16)
    pore = N.add("ShaderNodeTexVoronoi", Vector=at, Scale=620 / size).outputs[0]; pits = N.soft(pore, 0.28, 0.08)
    c = N.mix(N.soft(N.m("ADD", big, N.m("MULTIPLY", N.m("SUBTRACT", mid, 0.5), 0.6)), 0.38, 0.62), (*a, 1), (*b, 1)); c = N.mix(N.m("MULTIPLY", N.soft(mid, 0.6, 0.35), 0.45), c, (*dark, 1)); c = N.mix(N.m("MULTIPLY", N.soft(open_, 0.85, 0.35), 0.75), c, (*[x * 0.5 for x in dark], 1)); c = N.mix(N.m("MULTIPLY", lid, 0.6), c, (*dark, 1)); c = N.mix(N.m("MULTIPLY", N.m("SUBTRACT", 1.0, cells), 0.3), c, (*dark, 1))
    high = N.m("ADD", N.m("ADD", N.m("MULTIPLY", cells, 0.5), N.m("MULTIPLY", pits, -0.5)), N.m("ADD", N.m("MULTIPLY", mid, 1.4), N.m("MULTIPLY", fine, 0.35))); bump = N.add("ShaderNodeBump", Strength=0.5, Distance=0.0011 * size, Height=high).outputs[0]; r = N.m("ADD", 0.40 - 0.2 * wet, N.m("ADD", N.m("MULTIPLY", N.m("SUBTRACT", mid, 0.5), 0.35), N.m("MULTIPLY", N.m("SUBTRACT", 1.0, cells), 0.2)))
    s = N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=r, Normal=bump, Subsurface_Weight=0.35, Subsurface_Radius=(1.0, 0.35, 0.2), Subsurface_Scale=0.006 * size, Specular_IOR_Level=0.5, Coat_Weight=wet, Coat_Roughness=0.1).outputs[0]; fogged(N, s, fog, how); return mat
def horn(name, fog, how, dark=(0.022, 0.018, 0.016), pale=(0.17, 0.125, 0.085), fill=(0.30, 0.02, 0.012), much=1.0, sign=0.30):
    """Old horn: dark at the root, pale and chipped at the rim, cut with rows of signs that hold lacquer."""
    mat = bpy.data.materials.new(name); N = Nodes(mat); at = N.add("ShaderNodeTexCoord").outputs["Object"]; tint, sort = (N.add("ShaderNodeAttribute", {"attribute_name": k}) for k in ("tint", "sort")); ln = N.add("ShaderNodeSeparateColor", Color=N.add("ShaderNodeAttribute", {"attribute_name": "lines"}).outputs["Color"]); open_ = tint.outputs["Alpha"]; edge = N.add("ShaderNodeSeparateColor", Color=sort.outputs["Color"]).outputs[2]; big, mid, fine = N.noise(at, 11, 6), N.noise(at, 70, 6, 0.65), N.noise(at, 500, 3)
    uv = N.add("ShaderNodeCombineXYZ", X=N.m("DIVIDE", ln.outputs[0], sign), Y=N.m("DIVIDE", ln.outputs[1], sign)).outputs[0]; pic = bpy.data.images.get("oaths") or picture("oaths", oaths()); cut = N.m("MULTIPLY", N.add("ShaderNodeSeparateColor", Color=N.add("ShaderNodeTexImage", {"image": pic}, Vector=uv).outputs[0]).outputs[0], N.m("MULTIPLY", ln.outputs[2], N.m("MULTIPLY", N.soft(big, 0.40, 0.50), much))); grain_ = N.noise(N.add("ShaderNodeCombineXYZ", X=N.m("MULTIPLY", ln.outputs[0], 30), Y=N.m("MULTIPLY", ln.outputs[1], 420), Z=0.0).outputs[0], 1.0, 4)
    rim = N.m("MULTIPLY", N.soft(edge, 0.85, 0.05), N.soft(N.m("ADD", mid, N.m("MULTIPLY", big, 0.5)), 0.5, 0.85)); c = N.mix(rim, N.mix(N.soft(N.m("ADD", N.m("MULTIPLY", big, 0.6), N.m("MULTIPLY", grain_, 0.4)), 0.35, 0.68), (*dark, 1), (*[d + (p - d) * 0.3 for d, p in zip(dark, pale)], 1)), (*pale, 1)); c = N.mix(N.m("MULTIPLY", N.soft(open_, 0.8, 0.3), 0.8), c, (0.008, 0.007, 0.006, 1)); c = N.mix(N.m("MULTIPLY", cut, N.soft(mid, 0.3, 0.42)), c, (*fill, 1))
    high = N.m("ADD", N.m("ADD", N.m("MULTIPLY", cut, -1.6), N.m("MULTIPLY", grain_, 0.8)), N.m("ADD", N.m("MULTIPLY", mid, 1.2), N.m("MULTIPLY", fine, 0.25))); bump = N.add("ShaderNodeBump", Strength=0.6, Distance=0.0013, Height=high).outputs[0]; r = N.m("ADD", 0.30, N.m("ADD", N.m("MULTIPLY", mid, 0.25), N.m("MULTIPLY", rim, 0.2))); fogged(N, N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=r, Normal=bump, Specular_IOR_Level=0.55, Subsurface_Weight=0.08, Subsurface_Scale=0.004).outputs[0], fog, how); return mat
def eye(at, r, tint, fog, how, name="eye", glow=0.0):
    """A ball with an iris drawn by where a point lies on it, looking along -y, and a clear wet skin."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=r, location=at); o = bpy.context.object; bpy.ops.object.shade_smooth(); mat = bpy.data.materials.new(name); N = Nodes(mat); p = N.add("ShaderNodeSeparateXYZ", Vector=N.add("ShaderNodeTexCoord").outputs["Object"]); x, z = N.m("DIVIDE", p.outputs[0], r), N.m("DIVIDE", p.outputs[2], r); rad = N.m("SQRT", N.m("ADD", N.m("MULTIPLY", x, x), N.m("MULTIPLY", z, z))); ang = N.m("ARCTAN2", z, x); ray = N.noise(N.add("ShaderNodeCombineXYZ", X=N.m("MULTIPLY", ang, 9), Y=N.m("MULTIPLY", rad, 3), Z=0.0).outputs[0], 1.0, 4)
    iris = N.mix(N.soft(ray, 0.35, 0.7), (*[c * 0.35 for c in tint], 1), (*tint, 1)); iris = N.mix(N.soft(rad, 0.42, 0.5), iris, (0.01, 0.007, 0.005, 1)); white = N.mix(N.noise(N.add("ShaderNodeTexCoord").outputs["Object"], 160, 4), (0.20, 0.13, 0.10, 1), (0.34, 0.27, 0.22, 1)); c = N.mix(N.soft(rad, 0.47, 0.54), iris, white); c = N.mix(N.soft(rad, 0.20, 0.16), c, (0.001, 0.001, 0.001, 1))
    s = N.add("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=0.35, Coat_Weight=1.0, Coat_Roughness=0.02, Emission_Color=c, Emission_Strength=glow).outputs[0]; fogged(N, s, fog, how); o.data.materials.append(mat); return o
def by_kind(name, parts, mats, order):
    """One mesh whose triangles take the material of their kind. `mats`: kind number to material."""
    def looks(kind, edge, paint, how): o = np.ones((len(kind), 1)); looks.kind.append(kind); return np.hstack([paint[:, :3] * 0 + 0.5, paint[:, 3:4]]), np.hstack([o * 0, o * 0.5, edge[:, None] / 0.99, o]), np.hstack([o * 0, o * 0, o * 0, o]), np.hstack([paint[:, :3], o])
    looks.kind = []; me = mesh(name, parts, looks); kind = np.concatenate(looks.kind); [me.materials.append(mats[k]) for k in order]; at = np.zeros(max(order) + 1, int); at[order] = np.arange(len(order)); ix = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", ix); me.polygons.foreach_set("material_index", at[np.median(kind[ix.reshape(-1, 3)], 1).astype(int)].astype(np.int32)); me.update(); return me
