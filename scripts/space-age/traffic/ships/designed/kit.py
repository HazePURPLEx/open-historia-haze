"""Simple ships as drafts: shapes, stuffs and light. y is ahead, x to the right, z up. A ship is about ten lengths long."""
import bpy, bmesh, math, sys, random, numpy as np
from mathutils import Matrix, Vector
from contextlib import contextmanager
from scipy.interpolate import PchipInterpolator, CubicSpline
D = bpy.data; rad = math.radians; S = {"x": [Matrix()], "dice": random.Random(3), "pts": []}
sin = lambda a: math.sin(rad(a)); cos = lambda a: math.cos(rad(a))
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True); S["x"] = [Matrix()]; S["pts"] = []; S["dice"] = random.Random(3); MATS.clear()
MATS = {}
def rgb(h):
    if not isinstance(h, str): return tuple(h)
    return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
def stuff(name, col, metal=.75, rough=.38, kind="plate", px=1.1, py=.5, seam=.012, tone=.16, wear=.5, coat=0., emit=0., bump=.25, glow=None, grain=1., clear_=0., edge_=None, edger=.022, rust=None, spots_=(.62, .6, .58)):
    """One stuff: `kind` plate, plain, stone, wood, cloth, glass or lit."""
    if name in MATS: return MATS[name]
    m = D.materials.new(name); MATS[name] = m; m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links.new; b = next(n for n in N if n.type == "BSDF_PRINCIPLED"); c = rgb(col); I = b.inputs
    def node(kind_, **k):
        n = N.new(kind_)
        for a, v in k.items():
            if hasattr(n, a) and a not in ("Scale",): setattr(n, a, v)
            else: n.inputs[a.replace("_", " ")].default_value = v
        return n
    mix = lambda f, a, q, how="MIX": (lambda n: (setattr(n, "data_type", "RGBA"), setattr(n, "blend_type", how), [L(v, n.inputs[i]) if hasattr(v, "is_output") else setattr(n.inputs[i], "default_value", v) for i, v in ((0, f), (6, a), (7, q))], n.outputs[2])[-1])(N.new("ShaderNodeMix"))
    four = lambda q, k=1: (*(min(1, v * k) for v in q), 1)
    if kind == "lit": I["Emission Color"].default_value = four(c); I["Emission Strength"].default_value = emit or 8; I["Base Color"].default_value = (0, 0, 0, 1); return m
    I["Metallic"].default_value = metal; I["Roughness"].default_value = rough; I["Coat Weight"].default_value = coat; I["Coat Roughness"].default_value = .08
    if emit: I["Emission Color"].default_value = four(rgb(glow or col)); I["Emission Strength"].default_value = emit
    if kind == "glass": I["Base Color"].default_value = four(c); I["Transmission Weight"].default_value = clear_ or .55; I["Metallic"].default_value = 0; I["Roughness"].default_value = min(rough, .14); I["IOR"].default_value = 1.3; return m
    geo = N.new("ShaderNodeTexCoord"); noise = lambda s, d=5, r=.6: (lambda n: (L(geo.outputs["Object"], n.inputs["Vector"]), n.outputs[0])[-1])(node("ShaderNodeTexNoise", Scale=s, Detail=d, Roughness=r)); ramp = lambda v, a, z: (lambda n: (setattr(n, "clamp", True), L(v, n.inputs[0]), setattr(n.inputs[1], "default_value", a), setattr(n.inputs[2], "default_value", z), n.outputs[0])[-1])(N.new("ShaderNodeMapRange"))
    col_ = None; high = noise(9 * grain, 6)
    if kind in ("plate", "stone", "wood", "cloth"):
        br = node("ShaderNodeTexBrick", offset=.5 if kind != "wood" else .37, squash=1); br.inputs["Scale"].default_value = 1; br.inputs["Mortar Size"].default_value = seam; br.inputs["Mortar Smooth"].default_value = .3; br.inputs["Brick Width"].default_value = px; br.inputs["Row Height"].default_value = py; br.inputs["Color1"].default_value = four(c, 1 - tone); br.inputs["Color2"].default_value = four(c, 1 + tone); br.inputs["Mortar"].default_value = four(c, .22 if kind != "cloth" else .7)
        turn = node("ShaderNodeMapping"); turn.inputs["Rotation"].default_value = (0, 0, math.pi / 2); L(geo.outputs["UV"], turn.inputs["Vector"]); L(turn.outputs[0], br.inputs["Vector"]); col_ = br.outputs["Color"]
    else: col_ = four(c)
    spots = ramp(noise(1.3 * grain, 7, .65), .35, .7); col_ = mix(spots, mix(1., col_, (*spots_, 1), "MULTIPLY"), col_)
    if kind in ("stone", "wood"): col_ = mix(ramp(noise(26 * grain, 8, .7), .3, .75), mix(1., col_, (.55, .52, .5, 1), "MULTIPLY"), col_)
    ao = node("ShaderNodeAmbientOcclusion", samples=4, Distance=.5); col_ = mix(ramp(ao.outputs["AO"], .25, .95), mix(1., col_, (.25, .24, .24, 1), "MULTIPLY"), col_)
    be = node("ShaderNodeBevel", samples=4, Radius=edger); ge = N.new("ShaderNodeNewGeometry"); dot = N.new("ShaderNodeVectorMath"); dot.operation = "DOT_PRODUCT"; L(be.outputs[0], dot.inputs[0]); L(ge.outputs["Normal"], dot.inputs[1]); edge = ramp(dot.outputs["Value"], .995, .93)
    if wear and metal > .3: mu = N.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; L(edge, mu.inputs[0]); L(ramp(noise(5, 6), *((.2, .42) if edge_ else (.42, .62))), mu.inputs[1]); mm = N.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; L(mu.outputs[0], mm.inputs[0]); mm.inputs[1].default_value = wear; col_ = mix(mm.outputs[0], col_, (*rgb(edge_), 1) if edge_ else tuple(min(1, .3 + v * 1.4) for v in c) + (1,))
    if rust: col_ = mix(ramp(noise(2.6, 9, .72), .56, .74), col_, (*rgb(rust), 1))
    L(col_, I["Base Color"]); r = N.new("ShaderNodeMapRange"); L(noise(4 * grain, 6), r.inputs[0]); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = max(.03, rough - .1); r.inputs[4].default_value = min(1, rough + .14); L(r.outputs[0], I["Roughness"])
    bu = node("ShaderNodeBump", Strength=bump, Distance=.02); h = high
    if kind != "plain": ad = N.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; L(high, ad.inputs[0]); ad.inputs[1].default_value = .25 if kind == "plate" else .9; L(br.outputs["Fac"], N.new("ShaderNodeMath").inputs[0]); iv = N.new("ShaderNodeMath"); iv.operation = "SUBTRACT"; iv.inputs[0].default_value = 1; L(br.outputs["Fac"], iv.inputs[1]); L(iv.outputs[0], ad.inputs[2]); h = ad.outputs[0]
    L(h, bu.inputs["Height"]); L(be.outputs[0], bu.inputs["Normal"]); L(bu.outputs[0], I["Normal"]); return m

def lava(name="lava", size=5., strong=14.):
    """Black crust with fire in its cracks."""
    if name in MATS: return MATS[name]
    m = D.materials.new(name); MATS[name] = m; m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links.new; b = next(n for n in N if n.type == "BSDF_PRINCIPLED"); co = N.new("ShaderNodeTexCoord"); no = N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = size; no.inputs["Detail"].default_value = 7; no.inputs["Roughness"].default_value = .62; L(co.outputs["Object"], no.inputs["Vector"]); r = N.new("ShaderNodeValToRGB"); L(no.outputs[0], r.inputs[0]); e = r.color_ramp; e.elements[0].position = .42; e.elements[0].color = (0, 0, 0, 1); e.elements[1].position = .70; e.elements[1].color = (1, .55, .08, 1); q = e.elements.new(.52); q.color = (.55, .06, .004, 1); q = e.elements.new(.60); q.color = (1, .20, .012, 1); L(r.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = strong; b.inputs["Base Color"].default_value = (.02, .016, .014, 1); b.inputs["Roughness"].default_value = .7; return m
def body(rows, mat, bevel=.03, soft=25):
    """A hull with flat faces: rows [(y, [(x, z), ...])], the right half from the middle of its back to the middle of its belly, everywhere as many points."""
    rows = sorted(rows, key=lambda r: r[0]); k = len(rows[0][1]); V = []; n = None
    for y, q in rows:
        right = list(q); left = [(-x, z) for x, z in reversed(q)]; loop = right + left; n = len(loop); V += [(x, y, z) for x, z in loop]
    F, uv = [], []; A = np.array(V)
    for i in range(len(rows) - 1):
        for j in range(n):
            k = (j + 1) % n; a, b, c, d = i * n + j, i * n + k, i * n + n + k, i * n + n + j
            if np.linalg.norm(A[a] - A[b]) < 1e-6 and np.linalg.norm(A[c] - A[d]) < 1e-6: continue
            u = max(np.linalg.norm(A[a] - A[b]), np.linalg.norm(A[c] - A[d])); F.append((a, b, c, d)); h = A[a][2] + A[a][0] * .7; uv += [(h, A[a][1]), (h + u, A[b][1]), (h + u, A[c][1]), (h, A[d][1])]
    for i in (0, len(rows) - 1): F.append(tuple(i * n + j for j in range(n))); uv += [(A[i * n + j][0], A[i * n + j][2]) for j in range(n)]
    v = np.array(V); put_clean(v, F, mat, uv, soft, bevel)
def put_clean(v, F, mat, uv, soft, bevel):
    """As `put`, with places that lie on each other made one."""
    key = {}; at_ = [key.setdefault(tuple(np.round(q, 5)), len(key)) for q in v]; W = np.array(list(key)); G, U, n = [], [], 0
    for f in F:
        q = [at_[i] for i in f]; u = uv[n:n + len(f)]; n += len(f); keep = [i for i in range(len(q)) if q[i] != q[i - 1]]
        if len({q[i] for i in keep}) >= 3: G.append([q[i] for i in keep]); U += [u[i] for i in keep]
    put(W, G, mat, U, soft, bevel)
# --- where: everything made inside is moved, mirrored or repeated
@contextmanager
def at(pos=(0, 0, 0), turn=(0, 0, 0), size=1):
    old = S["x"]; s = (size,) * 3 if not hasattr(size, "__len__") else size; M = Matrix.Translation(pos) @ Matrix.Rotation(rad(turn[2]), 4, "Z") @ Matrix.Rotation(rad(turn[1]), 4, "Y") @ Matrix.Rotation(rad(turn[0]), 4, "X") @ Matrix.Diagonal((*s, 1)); S["x"] = [m @ M for m in old]
    try: yield
    finally: S["x"] = old
@contextmanager
def both(axis=0):
    old = S["x"]; F = Matrix.Diagonal((*(-1 if k == axis else 1 for k in range(3)), 1)); S["x"] = old + [m @ F for m in old]
    try: yield
    finally: S["x"] = old
@contextmanager
def round_(n, axis="Y", start=0, arc=360):
    old = S["x"]; S["x"] = [m @ Matrix.Rotation(rad(start + arc * i / n), 4, axis) for m in old for i in range(n)]
    try: yield
    finally: S["x"] = old
def put(v, f, mat, uv=None, soft=35, bevel=0):
    v = np.asarray(v, float); me = D.meshes.new("m"); me.from_pydata([tuple(q) for q in v], [], [tuple(int(i) for i in q) for q in f]); me.materials.append(mat)
    if uv is not None:
        l = me.uv_layers.new(); uv = np.asarray(uv, float); flat = np.array([uv[i] for q in f for i in q] if uv.ndim == 2 and len(uv) == len(v) else uv, float); l.data.foreach_set("uv", flat.ravel())
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    if bevel: es = [e for e in b.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .5]; bmesh.ops.bevel(b, geom=es, offset=bevel, segments=2, affect="EDGES", clamp_overlap=True)
    b.to_mesh(me); b.free(); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.set_sharp_from_angle(angle=rad(soft))
    for M in S["x"]:
        o = D.objects.new("o", me); o.matrix_world = M; bpy.context.scene.collection.objects.link(o); w = np.asarray(M)[:3]; S["pts"].append((v @ w[:, :3].T + w[:, 3])[:: max(1, len(v) // 400)])
def _oval(a, p): c, s = np.cos(a), np.sin(a); return np.sign(c) * np.abs(c) ** (2 / p), np.sign(s) * np.abs(s) ** (2 / p)
def loft(rows, mat, n=64, m=70, soft=35, straight=False, caps=True):
    """A hull along y. rows: [y, half width, height up, (height down, squareness, z, x)]."""
    R = np.array([list(r) + [r[2], 2, 0, 0][len(r) - 3:] if len(r) < 7 else list(r) for r in sorted(rows)], float); y = np.unique(np.concatenate([np.linspace(R[0, 0], R[-1, 0], 2 if straight else m), R[:, 0]])); f = (lambda q: np.stack([np.interp(q, R[:, 0], R[:, k]) for k in range(1, 7)], 1)) if straight or len(R) < 3 else PchipInterpolator(R[:, 0], R[:, 1:]); Q = f(y); a = np.linspace(0, 2 * np.pi, n, endpoint=False) + (np.pi / n if n < 12 and n % 4 else 0)
    V, U = [], []
    for yy, (w, hu, hd, p, z, x) in zip(y, Q): c, s = _oval(a, max(.4, p)); q = np.stack([x + w * c, np.full(n, yy), z + np.where(s > 0, hu, hd) * s], 1); V.append(q)
    V = np.array(V); girth = np.linalg.norm(np.diff(np.concatenate([V, V[:, :1]], 1), axis=1), axis=2).sum(1).max(); F, uv = [], []
    for i in range(len(y) - 1):
        for j in range(n): k = (j + 1) % n; F.append((i * n + j, i * n + k, i * n + n + k, i * n + n + j)); uv += [(j / n * girth, y[i]), ((j + 1) / n * girth, y[i]), ((j + 1) / n * girth, y[i + 1]), (j / n * girth, y[i + 1])]
    if caps:
        for i in (0, len(y) - 1): F.append(tuple(i * n + j for j in range(n))); uv += [(V[i, j, 0], V[i, j, 2]) for j in range(n)]
    put(V.reshape(-1, 3), F, mat, uv, soft)
    def spot(yy, ang, out=0.): w, hu, hd, p, z, x = f(np.array([yy]))[0]; c, s = _oval(np.array([rad(ang)]), max(.4, p)); return Vector((x + (w + out) * c[0], yy, z + ((hu if s[0] > 0 else hd) + out) * s[0]))
    return spot
def sweep(path, size, mat, up=(0, 0, 1), p=2, n=24, m=60, closed=False, soft=35, straight=False, caps=True):
    """A body along a line; size: [(half width, half height), ...] spread along it. `up`: what the height goes along."""
    P = np.array(path, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); t = np.linspace(0, d[-1], m)
    if straight or len(P) < 3: C = np.stack([np.interp(t, d, P[:, k]) for k in range(3)], 1)
    else: C = CubicSpline(d, P, bc_type="periodic" if closed else "not-a-knot")(t) if len(P) > 3 or closed else CubicSpline(d, P, bc_type="natural")(t)
    s = np.array([(q, q) if not hasattr(q, "__len__") else q for q in (size if hasattr(size, "__len__") and hasattr(size[0], "__len__") or isinstance(size, list) else [size, size])], float); ts = np.linspace(0, d[-1], len(s)); Z = PchipInterpolator(ts, s)(t) if len(s) > 2 else np.stack([np.interp(t, ts, s[:, k]) for k in (0, 1)], 1)
    T = np.gradient(C, axis=0)
    if closed: T[0] = T[-1] = C[1] - C[-2]
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; w = np.broadcast_to(np.asarray(up, float), T.shape) if not callable(up) else np.array([up(q) for q in C]); X = np.cross(T, w); X /= np.linalg.norm(X, axis=1)[:, None] + 1e-9; Y = np.cross(X, T); a = np.linspace(0, 2 * np.pi, n, endpoint=False) + (np.pi / n if n < 6 else 0); c, z = _oval(a, p); V = C[:, None] + X[:, None] * (Z[:, :1] * c)[:, :, None] + Y[:, None] * (Z[:, 1:] * z)[:, :, None]; g = 2 * np.pi * Z.max()
    F, uv = [], []
    for i in range(m - 1):
        for j in range(n): k = (j + 1) % n; F.append((i * n + j, i * n + k, i * n + n + k, i * n + n + j)); uv += [(j / n * g, t[i]), ((j + 1) / n * g, t[i]), ((j + 1) / n * g, t[i + 1]), (j / n * g, t[i + 1])]
    if caps and not closed:
        for i in (0, m - 1): F.append(tuple(i * n + j for j in range(n))); uv += [(0, 0)] * n
    put(V.reshape(-1, 3), F, mat, uv, soft)
def ring(R, w, h, mat, arc=(0, 360), axis="y", p=2, taper=None, m=120, n=20, tall=1.):
    """A hoop: `w` along its axis (half), `h` outwards (half). `taper`: sizes along it instead, as shares."""
    a = np.linspace(*arc, 40); q = [(R * cos(v), 0, R * tall * sin(v)) if axis == "y" else (R * cos(v), R * tall * sin(v), 0) if axis == "z" else (0, R * cos(v), R * tall * sin(v)) for v in a]; ax = {"y": (0, 1, 0), "z": (0, 0, 1), "x": (1, 0, 0)}[axis]; full = abs(arc[1] - arc[0]) >= 360
    sweep(q, [(h * k, w * k) for k in (taper or [1, 1])], mat, up=ax, p=p, n=n, m=m, closed=full)
def lathe(rows, mat, axis="y", n=64, soft=35):
    """Turned about an axis: rows [(how far along, radius)]."""
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); q = np.array(rows, float); V, F, uv = [], [], []; d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); g = 2 * np.pi * q[:, 1].max()
    for t, r in q: V += [(r * math.cos(b), t, r * math.sin(b)) if axis == "y" else (r * math.cos(b), r * math.sin(b), t) if axis == "z" else (t, r * math.cos(b), r * math.sin(b)) for b in a]
    for i in range(len(q) - 1):
        for j in range(n): k = (j + 1) % n; F.append((i * n + j, i * n + k, i * n + n + k, i * n + n + j)); uv += [(j / n * g, d[i]), ((j + 1) / n * g, d[i]), ((j + 1) / n * g, d[i + 1]), (j / n * g, d[i + 1])]
    for i in (0, len(q) - 1):
        if q[i, 1] > 1e-4: F.append(tuple(i * n + j for j in range(n))); uv += [(0, 0)] * n
    put(V, F, mat, uv, soft)
def ball(size, pos, mat, n=40): s = size if hasattr(size, "__len__") else (size,) * 3; lathe_ = [(-math.cos(a), max(1e-5, math.sin(a))) for a in np.linspace(0, math.pi, 24)]; [None for _ in (0,)]; old = S["x"]; S["x"] = [m @ Matrix.Translation(pos) @ Matrix.Diagonal((*s, 1)) for m in old]; lathe(lathe_, mat, n=n); S["x"] = old
def box(size, pos, mat, turn=(0, 0, 0), bevel=.03):
    x, y, z = (q / 2 for q in size); v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]; f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; uv = []
    for q in f: k = [np.array(v[i]) for i in q]; flat = int(np.argmin(np.ptp(np.array(k), axis=0))); uv += [tuple(np.delete(i, flat)[::-1] if flat == 1 else np.delete(i, flat)[[0, 1]] if flat == 2 else np.delete(i, flat)[::-1]) for i in k]
    with at(pos, turn): put(v, f, mat, uv, 30, min(bevel, min(size) * .2))
def flat(points, thick, mat, plane="xy", bevel=.03, pos=(0, 0, 0), turn=(0, 0, 0)):
    """An outline cut out of a slab, its middle in the plane."""
    P = [tuple(q) for q in points]; h = thick / 2; n = len(P); to = {"xy": lambda a, b, c: (a, b, c), "yz": lambda a, b, c: (c, a, b), "xz": lambda a, b, c: (a, c, b)}[plane]; v = [to(a, b, -h) for a, b in P] + [to(a, b, h) for a, b in P]; f = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]; uv = [(a, b) if plane != "yz" else (b, a) for a, b in P] * 2 + [q for i in range(n) for q in ((0, 0), (.4, 0), (.4, .2), (0, .2))]
    with at(pos, turn): put(v, f, mat, uv, 30, bevel)
def bend(points, m=40, closed=False):
    P = np.array(points, float); P = np.vstack([P, P[:1]]) if closed else P; d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); q = CubicSpline(d, P, bc_type="periodic" if closed else "not-a-knot")(np.linspace(0, d[-1], m)); return [tuple(k) for k in (q[:-1] if closed else q)]
def sheet(fn, mat, nu=30, nv=30, thick=.03, soft=60):
    V = np.array([[fn(u, v) for u in np.linspace(0, 1, nu)] for v in np.linspace(0, 1, nv)], float); lu, lv = np.linalg.norm(np.diff(V[nv // 2], axis=0), axis=1).sum(), np.linalg.norm(np.diff(V[:, nu // 2], axis=0), axis=1).sum(); N_ = np.cross(np.gradient(V, axis=1), np.gradient(V, axis=0)); N_ /= np.linalg.norm(N_, axis=2)[..., None] + 1e-9; A, B = V + N_ * thick / 2, V - N_ * thick / 2; F, uv = [], []; i = lambda r, c, s: s * nu * nv + r * nu + c
    for s in (0, 1):
        for r in range(nv - 1):
            for c in range(nu - 1): F.append((i(r, c, s), i(r, c + 1, s), i(r + 1, c + 1, s), i(r + 1, c, s))); uv += [(q / (nu - 1) * lu, k / (nv - 1) * lv) for k, q in ((r, c), (r, c + 1), (r + 1, c + 1), (r + 1, c))]
    rim = [(0, c) for c in range(nu)] + [(r, nu - 1) for r in range(1, nv)] + [(nv - 1, c) for c in range(nu - 2, -1, -1)] + [(r, 0) for r in range(nv - 2, 0, -1)]
    for k in range(len(rim)): a, b = rim[k], rim[(k + 1) % len(rim)]; F.append((i(*a, 0), i(*b, 0), i(*b, 1), i(*a, 1))); uv += [(0, 0)] * 4
    put(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), F, mat, uv, soft)
def rod(a, b, r, mat, n=12): sweep([a, b], [r, r], mat, up=(0, .01, 1) if abs(b[2] - a[2]) < .9 * math.dist(a, b) else (1, 0, 0), n=n, m=2)
def lights(a, b, n, size, mat, on=.85, turn=(0, 0, 0)):
    """A row of windows from a to b."""
    for i in range(n):
        if S["dice"].random() < on: box(size, [p + (q - p) * (i + .5) / n for p, q in zip(a, b)], mat, turn, .004)
def bits(y0, y1, z0, z1, x, n, mats, deep=.12, big=(.5, .22), seed=1):
    """Boxes and hatches on a side: how many, and how large at most (along, high). `x`: how far out the side lies, a number or by y."""
    d = random.Random(seed); X = x if callable(x) else (lambda y: x)
    for _ in range(n): l, h = big[0] * (.3 + .7 * d.random()), big[1] * (.3 + .7 * d.random()); y, z = d.uniform(y0 + l / 2, y1 - l / 2), d.uniform(z0 + h / 2, z1 - h / 2); w = deep * (.4 + .6 * d.random()); box((w * 2, l, h), (X(y), y, z), d.choice(mats), bevel=.015)
def fire(pos, r, tint, long=5, dark=None, turn=(0, 0, 0), strong=22):
    """An engine that looks back (-y)."""
    dark = dark or stuff("mouth", "#1b1d20", .9, .35, "plain"); lit = stuff(f"fire{tint}", tint, kind="lit", emit=strong); k = f"plume{tint}"
    if k not in MATS:
        m = D.materials.new(k); MATS[k] = m; m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o, e, tr, mi = (t.nodes.new(q) for q in ("ShaderNodeOutputMaterial", "ShaderNodeEmission", "ShaderNodeBsdfTransparent", "ShaderNodeMixShader")); g, s, lw, mu = (t.nodes.new(q) for q in ("ShaderNodeTexCoord", "ShaderNodeSeparateXYZ", "ShaderNodeLayerWeight", "ShaderNodeMath")); e.inputs[0].default_value = (*rgb(tint), 1); e.inputs[1].default_value = 5; L = t.links.new; L(g.outputs["UV"], s.inputs[0]); mr = t.nodes.new("ShaderNodeMapRange"); L(s.outputs[1], mr.inputs[0]); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 1; mr.inputs[3].default_value = .55; mr.inputs[4].default_value = 0; inv = t.nodes.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1; L(lw.outputs["Facing"], inv.inputs[1]); mu.operation = "MULTIPLY"; L(mr.outputs[0], mu.inputs[0]); L(inv.outputs[0], mu.inputs[1]); L(mu.outputs[0], mi.inputs[0]); L(tr.outputs[0], mi.inputs[1]); L(e.outputs[0], mi.inputs[2]); L(mi.outputs[0], o.inputs[0])
    with at(pos, turn):
        lathe([(.9 * r, .72 * r), (.35 * r, .95 * r), (-.35 * r, 1.08 * r), (-.4 * r, 1.0 * r), (-.3 * r, .9 * r), (.2 * r, .74 * r)], dark, n=40); lathe([(.05 * r, .8 * r), (.06 * r, .001)], lit, n=32)
        a = np.linspace(0, 2 * np.pi, 32, endpoint=False); rows = 10; V = [(math.cos(b) * r * .82 * (1 - .75 * i / rows), -.2 * r - long * r * i / rows, math.sin(b) * r * .82 * (1 - .75 * i / rows)) for i in range(rows + 1) for b in a]; F = [(i * 32 + j, i * 32 + (j + 1) % 32, i * 32 + 32 + (j + 1) % 32, i * 32 + 32 + j) for i in range(rows) for j in range(32)]; keep = len(S["pts"]); put(V, F, MATS[k], [(0, (q // 32) / rows) for q in range(len(V))]); S["pts"] = S["pts"][:keep]

# --- its picture
def picture(out, w=960, h=600, turn=38, up=14, samples=48, fill=.9, bright=1.):
    sc = bpy.context.scene; P = np.concatenate(S["pts"]); mid = (P.min(0) + P.max(0)) / 2; big = np.linalg.norm(P - mid, axis=1).max(); a, e = rad(turn), rad(up); way = np.array([math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)]); cam = D.objects.new("c", D.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 110; cam.data.sensor_width = 36; q = Vector(-way).to_track_quat("-Z", "Y"); cam.rotation_euler = q.to_euler(); R = np.array(q.to_matrix()); tx = 18 / 110; ty = tx * h / w; far = big * 4
    for _ in range(12):
        c = (P - mid - way * far) @ R; x, y = c[:, 0] / -c[:, 2] / tx, c[:, 1] / -c[:, 2] / ty; mx, my = (x.max() + x.min()) / 2, (y.max() + y.min()) / 2; mid = mid + R[:, 0] * mx * tx * far + R[:, 1] * my * ty * far; k = max(np.ptp(x), np.ptp(y)) / 2 / fill; far *= .35 + .65 * k if k < 1 else k
    cam.location = mid + way * far; cam.data.clip_end = far * 5; cam.data.clip_start = far * .01
    def lamp(where, size, power, tint):
        l = D.lights.new("l", "AREA"); l.energy = power * big * big; l.size = size * big; l.color = tint; o = D.objects.new("l", l); sc.collection.objects.link(o); o.location = Vector(mid + (R[:, 0] * where[0] + R[:, 1] * where[1] + way * where[2]) * big * 3); o.rotation_euler = (Vector(mid) - o.location).to_track_quat("-Z", "Y").to_euler()
    lamp((-.75, 1.0, .75), 1.3, 330 * bright, (1, .95, .87)); lamp((1.1, .35, -.55), 1.6, 260 * bright, (.62, .78, 1)); lamp((.9, -.55, .9), 2.4, 38 * bright, (.75, .85, 1)); lamp((-1, -.2, -.6), 1.4, 90 * bright, (.8, .88, 1))
    wo = D.worlds.new("w"); sc.world = wo; wo.use_nodes = True; t = wo.node_tree; bg = next(n for n in t.nodes if n.type == "BACKGROUND"); lp = t.nodes.new("ShaderNodeLightPath"); mx_ = t.nodes.new("ShaderNodeMix"); mx_.data_type = "RGBA"; t.links.new(lp.outputs["Is Camera Ray"], mx_.inputs[0]); mx_.inputs[6].default_value = S.get("sky", (.16, .165, .18, 1)); mx_.inputs[7].default_value = (.0016, .0019, .0030, 1); t.links.new(mx_.outputs[2], bg.inputs[0])
    r = sc.render; r.engine = "CYCLES"; c = sc.cycles; c.samples = samples; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 6; c.transparent_max_bounces = 12; c.use_adaptive_sampling = True; r.resolution_x, r.resolution_y = w, h; r.image_settings.file_format = "PNG"; r.filepath = out; r.threads_mode = "FIXED"; r.threads = int(S.get("threads", 4)); sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; bpy.ops.render.render(write_still=True)
