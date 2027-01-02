# Open Historia — the Keeper behind the counter of the Ordin's armoury: a coat of cloth that was let fall over him, gloves, a white shell of a face © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 keeper.py <tmp> [frames] : writes <tmp>/keeper.npz (points, ways, materials, wear, triangles), where he stands in the street. His head is the one the Hosts have (host-head.bin, an adult's from the scene maker).
import math
import sys
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from model import M
from shapes import Heap, unit

TMP = sys.argv[1]; FRAMES = int(sys.argv[2]) if len(sys.argv) > 2 else 70
AT = (4.60, -11.9); OUTER = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1); INNER = lambda p: np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)
mix = lambda a, b, t: a + (b - a) * t
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []  # (points, ways, material, wear, triangles), he himself at 0, looking to +z


def spline(rows, t):
    rows = np.asarray(rows, float); n = len(rows) - 1; f = min(max(t, 0), 1) * n; i = min(int(f), n - 1); f -= i; p = [rows[max(0, min(n, i + k))] for k in (-1, 0, 1, 2)]
    return .5 * (2 * p[1] + (p[2] - p[0]) * f + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * f * f + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * f ** 3)


def grid(P, closed=True, caps=True):
    """Rings of points, one over another, into a closed skin."""
    nv, nu = P.shape[:2]; f = []
    for v in range(nv - 1):
        for u in range(nu): a, b = v * nu + u, v * nu + (u + 1) % nu; f.append((a, b, b + nu, a + nu))
    if caps: f += [tuple(range(nu))[::-1], tuple((nv - 1) * nu + u for u in range(nu))]
    return P.reshape(-1, 3), f


def torso(more, nv=90, nu=72):
    rows = [[.42, .292, .250, -.018, 2.1], [.60, .262, .218, -.014, 2.1], [.80, .232, .182, -.008, 2.1], [1.00, .198, .146, -.004, 2.15], [1.145, .174, .122, .002, 2.25], [1.26, .178, .126, .004, 2.3], [1.38, .196, .136, .004, 2.4], [1.475, .207, .131, -.004, 2.4], [1.535, .196, .108, -.014, 2.3], [1.575, .150, .088, -.020, 2.1], [1.605, .092, .076, -.022, 2], [1.66, .080, .078, -.014, 2]]
    P = np.zeros((nv, nu, 3))
    for v in range(nv):
        y, a, b, z, e = spline(rows, v / (nv - 1))
        for u in range(nu): t = u / nu * math.tau; c, s = math.sin(t), math.cos(t); k = (abs(c) ** e + abs(s) ** e) ** (-1 / e); P[v, u] = (c * k * (a + more), y, s * k * (b + more) + z)
    return grid(P)


def tube(rows, nv=60, nu=28):
    Q = np.array([spline(rows, v / (nv - 1)) for v in range(nv)]); D = np.gradient(Q[:, :3], axis=0); P = np.zeros((nv, nu, 3)); x = None
    for v in range(nv):
        z = unit(D[v]); x = unit(np.cross(z, (0, 1, 0) if abs(z[1]) < .9 else (1, 0, 0))) if x is None else unit(x - z * np.dot(x, z)); y = np.cross(z, x)
        for u in range(nu): t = u / nu * math.tau; P[v, u] = Q[v, :3] + (x * math.cos(t) + y * math.sin(t)) * Q[v, 3]
    return grid(P)


def skin(list_, voxel, smooth, name):
    """Several closed skins melted into one."""
    p, f, k = [], [], 0
    for a, b in list_: p.append(a); f += [tuple(i + k for i in c) for c in b]; k += len(a)
    me = bpy.data.meshes.new(name); me.from_pydata(OUTER(np.concatenate(p)).tolist(), [], f); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode="OBJECT")
    m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voxel; m = o.modifiers.new("s", "SMOOTH"); m.factor = .5; m.iterations = smooth
    for m in [m.name for m in o.modifiers]: bpy.ops.object.modifier_apply(modifier=m)
    return o


S, E, W = (.168, 1.485, -.012), (.262, 1.205, .085), (.196, 1.262, .385)
def arm(side, r0, r1, r2, r3, past=0): w = np.array(W); d = unit(w - np.array(E)); rows = [(.10, 1.50, -.012, r0), (*S, r0), (*(np.add(S, E) / 2 + (.012, .0, -.006)), r1), (*E, r1), (*(np.add(E, W) / 2), r2), (*W, r3)]; rows += [(*(w + d * past), r3)] if past else []; return tube([(side * a, b, c, r) for a, b, c, r in rows])


# ---- The coat: cut a little too large, hung on him, and let fall ----
body = skin([torso(-.016), arm(1, .052, .045, .038, .030, .08), arm(-1, .052, .045, .038, .030, .08)], .012, 4, "body"); coat = skin([torso(.0), arm(1, .070, .066, .060, .052), arm(-1, .070, .066, .060, .052)], .0165, 3, "coat")
c = coat.data; p = np.empty(len(c.vertices) * 3, np.float32); c.vertices.foreach_get("co", p); p = INNER(p.reshape(-1, 3)); d = unit(np.subtract(W, E)); far = (np.abs(p * (1, 1, 1)) * (1, 0, 0) + p * (0, 1, 1) - W) @ d; cuff = (np.abs(p[:, 0]) > .13) & (p[:, 2] > .2)
# (Open at the hem, at the neck and at the wrists.)
import bmesh
bm = bmesh.new(); bm.from_mesh(c); bm.verts.ensure_lookup_table(); gone = (p[:, 1] < .435) | (p[:, 1] > 1.630) | (cuff & (far > -.012)); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(gone)[0]], context="VERTS"); bm.to_mesh(c); bm.free()
p = np.empty(len(c.vertices) * 3, np.float32); c.vertices.foreach_get("co", p); p = INNER(p.reshape(-1, 3)); far = (p * (0, 1, 1) + np.abs(p) * (1, 0, 0) - W) @ d; pin = np.clip((p[:, 1] - 1.545) / .04, 0, 1); pin = np.maximum(pin, np.where((np.abs(p[:, 0]) > .13) & (p[:, 2] > .2), np.clip((far + .045) / .03, 0, 1), 0)); group = coat.vertex_groups.new(name="pin")
for i, w in enumerate(pin):
    if w > 0: group.add([i], float(w), "REPLACE")
body.modifiers.new("c", "COLLISION"); body.collision.thickness_outer = .004; body.collision.cloth_friction = 12
m = coat.modifiers.new("cloth", "CLOTH"); q = m.settings; q.quality = 10; q.mass = .32; q.tension_stiffness = q.compression_stiffness = 18; q.shear_stiffness = 6; q.bending_stiffness = 6; q.tension_damping = q.compression_damping = 12; q.bending_damping = 4; q.air_damping = 4; q.vertex_group_mass = "pin"; q.shrink_min = -.06; m.collision_settings.collision_quality = 4; m.collision_settings.distance_min = .004; m.collision_settings.use_self_collision = True; m.collision_settings.self_distance_min = .004; m.point_cache.frame_end = FRAMES
for f in range(1, FRAMES + 1): bpy.context.scene.frame_set(f)
bpy.context.view_layer.objects.active = coat; bpy.ops.object.select_all(action="DESELECT"); coat.select_set(True); bpy.ops.object.modifier_apply(modifier="cloth"); print("cloth", len(coat.data.vertices))
m = coat.modifiers.new("s", "SUBSURF"); m.levels = 1; bpy.ops.object.modifier_apply(modifier="s"); tree = BVHTree.FromPolygons([v.co for v in coat.data.vertices], [list(f.vertices) for f in coat.data.polygons])
m = coat.modifiers.new("t", "SOLIDIFY"); m.thickness = .005; m.offset = -1; m.use_rim_only = True; bpy.ops.object.modifier_apply(modifier="t")


def take(o, mat, wear=0):
    me = o.data; me.calc_loop_triangles(); n = len(me.vertices); p = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", p); w = np.empty(n * 3, np.float32); me.vertices.foreach_get("normal", w); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); parts.append((INNER(p.reshape(-1, 3)), INNER(w.reshape(-1, 3)), np.full(n, M[mat]), np.full(n, float(wear)), t.reshape(-1, 3)))


take(coat, "coat")
front = lambda x, y, toward=-1, z=.6: tree.ray_cast(Vector((x, -z, y)), Vector((0, -toward, 0)))


def sheet(at, nu, nv, lift, mat, edge=.6, by=None):
    """A piece of cloth laid on the coat: at(u, v) gives (x, y); it lies `lift` above it, its rim bent down."""
    P = np.full((nv + 3, nu + 3, 3), np.nan); N = np.zeros_like(P)
    for j in range(nv + 3):
        for i in range(nu + 3):
            u, v = min(max((i - 1) / nu, 0), 1), min(max((j - 1) / nv, 0), 1); x, y = at(u, v); hit, n, *_ = (by or front)(x, y); rim = i in (0, nu + 2) or j in (0, nv + 2)
            if hit is None: continue
            n = np.array((n.x, n.z, -n.y)); n *= np.sign(n[2]) or 1; q = np.array((hit.x, hit.z, -hit.y)); P[j, i] = q + n * (-.002 if rim else lift); N[j, i] = n
    for _ in range(40):
        inner = P[1:-1, 1:-1]
        for e in (inner[0], inner[-1], inner[:, 0], inner[:, -1]): (lambda b: np.isfinite(b).all() and e.__setitem__(slice(1, -1), b))(e[1:-1] * .5 + (e[:-2] + e[2:]) * .25)
        inner[1:-1, 1:-1] = inner[1:-1, 1:-1] * .5 + (inner[:-2, 1:-1] + inner[2:, 1:-1] + inner[1:-1, :-2] + inner[1:-1, 2:]) * .125
    k = nu + 3; f = [(j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i) for j in range(nv + 2) for i in range(nu + 2) if np.isfinite(P[j:j + 2, i:i + 2]).all()]; p = np.nan_to_num(P.reshape(-1, 3)); f = np.array(f); t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); n = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); turn = (n * N.reshape(-1, 3)[t[:, 0]]).sum(1) < 0; t[turn] = t[turn][:, [0, 2, 1]]; raw(p, t, mat, edge_=edge)


def raw(p, t, mat, edge_=0, sharp=40):
    """Triangles as they are: soft where they bend little, sharp where they bend much."""
    me = bpy.data.meshes.new("r"); me.from_pydata(OUTER(np.asarray(p, float)).tolist(), [], np.asarray(t).tolist()); me.polygons.foreach_set("use_smooth", np.ones(len(t), bool)); me.set_sharp_from_angle(angle=math.radians(sharp)); me.calc_loop_triangles(); l = np.array([x.loops for x in me.loop_triangles]).ravel(); v = np.array([me.loops[i].vertex_index for i in l]); n = INNER(np.array([me.corner_normals[i].vector for i in l])); q = np.asarray(p, float)[v]; key, first, back = np.unique(np.round(np.concatenate([q, n], 1), 5), axis=0, return_index=True, return_inverse=True); parts.append((q[first], n[first], np.full(len(first), M[mat]), np.zeros(len(first)), back.reshape(-1, 3)))


# The lapels, folded over, with their notch; where the coat closes; two rows of buttons; a pocket with its edge; the collar that stands.
for s in (-1, 1):
    wide = lambda y: np.interp(y, [1.16, 1.30, 1.42, 1.470, 1.472, 1.535, 1.585], [.012, .070, .112, .126, .092, .104, .098])
    sheet(lambda u, v, s=s: (lambda y: (s * (mix(.006, .066, max(0, (y - 1.16) / .425) ** 1.1) * (1 - u) + u * max(wide(y), .012)), y))(mix(1.16, 1.585, v)), 9, 70, .0085 + (.002 if s > 0 else 0), "coat")
sheet(lambda u, v: (mix(-.060, .012, u), mix(.47, 1.19, v)), 6, 80, .0045, "coat")
h = Heap()
for y in (1.14, 1.03, .92, .81):
    for x in (-.085, .060):
        hit, n, *_ = front(x, y)
        if hit: a, w = np.array((hit.x, hit.z, -hit.y)), np.array((n.x, n.z, -n.y)); w *= np.sign(w[2]); h.turned(a + w * .002, a + w * .02, [(0, .0125), (.004, .0125), (.0058, .0108), (.0050, .0080), (.0048, 1e-5)], M["gun"], 20)
sheet(lambda u, v: (mix(.088, .165, u), mix(1.330, 1.352, v) + .010 * u), 8, 3, .0045, "coat")

# ---- Gloves: under the case, thumbs up along its sides ----
for s in (-1, 1):
    w, f, out = np.array(W), unit(np.array((-.30, .01, .95))), np.array((.95, 0, .30)); mid = np.array((.150, 1.262, .475)); up = np.array((0, 1., 0)); rows = []
    k = tube([(*(w - (0, 0, .03)), .030), (*w, .029), (*mix(w, mid, .45), .030), (*mid, .024)], 20, 20); flat = []
    P = np.zeros((16, 24, 3))
    for v in range(16):
        t = v / 15; c = mix(mix(w, mid, .35), mid + f * .050, t); a, b = np.interp(t, [0, .15, .7, 1], [.022, .036, .044, .034]), np.interp(t, [0, .2, .8, 1], [.016, .0185, .0155, .010])
        for u in range(24): g = u / 24 * math.tau; P[v, u] = c + out * math.cos(g) * a + up * math.sin(g) * b
    flat.append(grid(P)); flat.append(k)
    for i, long in enumerate((.072, .082, .078, .062)):
        root = mid + f * (.035 + .006 * (i in (1, 2))) + out * (.032 - i * .0212); flat.append(tube([(*root, .0105), (*(root + f * long * .5 + up * .001), .0100), (*(root + f * long * .9 + up * .006), .0092), (*(root + f * long + up * .010), .0055)], 18, 14))
    a = mid + out * .034 - f * .030; b = np.array((.190, 1.300, .500)); flat.append(tube([(*(a - out * .012), .014), (*a, .0145), (*(mix(a, b, .5) + out * .006), .0125), (*b, .0115), (*(b + (-.004, .032, .010)), .0092), (*(b + (-.006, .038, .012)), .005)], 24, 14))
    hand = skin([(p_ * (s, 1, 1), f_) for p_, f_ in flat], .0032, 5, "hand"); take(hand, "glove")
    # (The cuff of the glove: a band over its wrist, inside the sleeve.)
    h.turned(w * (s, 1, 1) - unit(np.subtract(W, E)) * (s, 1, 1) * .045, w * (s, 1, 1) + unit(np.subtract(W, E)) * (s, 1, 1) * .012, [(0, .034), (.052, .0345), (.055, .0330), (.055, .028)], M["glove"], 28)

# ---- The head: a white shell in plates, dark lenses, a round plate where an ear would be, his ears taken off ----
file = open(sys.argv[3] if len(sys.argv) > 3 else f"{__import__('os').path.dirname(__import__('os').path.abspath(__file__))}/../../../../public/space-age/made/street/ordin/host-head.bin", "rb").read(); many, corners = np.frombuffer(file, np.uint32, 2, 4); head = np.frombuffer(file, np.int16, many * 3, 28).reshape(-1, 3) / 5000; skip = (many * 6 + 3) // 4 * 4 + many * 4; order = np.frombuffer(file, np.uint16, corners, 28 + int(skip)).reshape(-1, 3).astype(int)
NECK, TILT, K = np.array((0, 1.665, -.030)), math.radians(15), .0335
def nod(p): q = np.asarray(p, float) * K; y, z = q[..., 1] + .11, q[..., 2]; return np.stack([q[..., 0], y * math.cos(TILT) - z * math.sin(TILT), z * math.cos(TILT) + y * math.sin(TILT)], -1) + NECK
_, first, back = np.unique(np.round(head, 4), axis=0, return_index=True, return_inverse=True); net, tri = head[first].copy(), back.ravel()[order]; tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]; near = ((net[:, 1] + .2) / 1.55) ** 2 + ((net[:, 2] - .5) / 1.0) ** 2 < 1; net[near, 0] = np.clip(net[near, 0], -2.16, 2.16); cut = (net[tri][:, :, 1].mean(1) > -5.3); raw(nod(net), tri[cut], "shell", sharp=70)
face = BVHTree.FromPolygons(net.tolist(), tri.tolist())
def on(x, y, lift=.02, way=(0, 0, -1), from_=(0, 0, 9)): hit, n, *_ = face.ray_cast(Vector((x, y, 0)) + Vector(from_), Vector(way)); n = np.array(n); n = n * (1 if np.dot(n, way) < 0 else -1); return np.array(hit) + n * lift
# (The lenses: almond, a breath before the face.)
for s in (-1, 1):
    ring = [(s * (1.0 + .56 * math.cos(g)), .035 * math.cos(g) + .02 + (.215 if math.sin(g) > 0 else .165) * abs(math.sin(g)) ** .9 * np.sign(math.sin(g))) for g in np.linspace(0, math.tau, 40, endpoint=False)]; P = [on(s, .02, .05)]; T = []
    for j, k in enumerate((.35, .65, .88, 1.0)): P += [on(s + (x - s) * k, .02 + (y - .02) * k, .05 if k < 1 else -.03) for x, y in ring]
    for i in range(40):
        n = (i + 1) % 40; T.append((0, 1 + i, 1 + n))
        for j in range(3): a, b = 1 + j * 40, 1 + (j + 1) * 40; T += [(a + i, b + i, b + n), (a + i, b + n, a + n)]
    P, T = np.array(P), np.array(T); T = T if np.cross(P[T[0, 1]] - P[T[0, 0]], P[T[0, 2]] - P[T[0, 0]])[2] > 0 else T[:, ::-1]; raw(nod(P), T, "lens", sharp=60)
def seam(points, half=.022):
    """A dark joint between two plates, along points on the shell."""
    q = np.array(points); N = []
    for a in q: _, n, *_ = face.find_nearest(Vector(a)); n = np.array(n); N.append(n * (1 if np.dot(n, a - (0, .6, -.2)) > 0 else -1))
    N = np.array(N); d = np.gradient(q, axis=0); w = np.cross(d, N); w /= np.linalg.norm(w, axis=1)[:, None]; P = np.concatenate([q + N * .012 - w * half, q + N * .012 + w * half]); n = len(q); T = [t for i in range(n - 1) for t in ((i, i + 1, n + i + 1), (i, n + i + 1, n + i))]; T = np.array(T); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T[(f * N[T[:, 0] % n]).sum(1) < 0] = T[(f * N[T[:, 0] % n]).sum(1) < 0][:, ::-1]; raw(nod(P), T, "ink")
def round_(axis, offset, lo, hi, n=60):
    """Where a plane cuts the shell: seen from the middle outwards."""
    out = []
    for g in np.linspace(lo, hi, n):
        d = Vector((math.cos(g), math.sin(g), 0)) if axis == "z" else Vector((0, math.sin(g), math.cos(g))); o = Vector((0, .6, offset)) if axis == "z" else Vector((offset, .6, 0)); hit, *_ = face.ray_cast(o + d * 9, -d)
        if hit: out.append(np.array(hit))
    return out
seam(round_("z", .35, -.55, math.pi + .55)); seam(round_("x", 0, 1.95, 3.9)); [seam([on(s * x, y) for x, y in zip(np.linspace(.62, 1.75, 16), np.linspace(-2.75, -1.1, 16))], .016) for s in (-1, 1)]
for s in (-1, 1):
    a = np.array((s * 2.13, -.2, .5)); a, b = nod(a), nod(a + (s * 1, 0, 0)); h.turned(a, b, [(0, .034), (.006, .0335), (.008, .031), (.008, .025), (.005, .024), (.005, .016), (.0095, .015), (.0105, .012), (.0105, 1e-5)], M["gun"], 36); h.turned(a + (b - a) * .28, b, [(0, .0065), (.0025, .0060), (.003, 1e-5)], M["dot"], 16)
h.rope([(math.sin(g) * .081, 1.628, math.cos(g) * .079 - .014) for g in np.linspace(0, math.tau, 25)], .0065, M["coat"], 10, 3)
# (The collar that stands round the neck, open in front.)
for s_, lift in ((1, 0), (-1, -.005)):
    P = np.array([[((lambda a, v: (math.sin(a) * .096 * (1 + .16 * v), mix(1.545, 1.672 - .040 * math.cos(a) * v, v), math.cos(a) * .088 * (1 + .16 * v) - .024 - .014 * v))(mix(.62, math.tau - .62, u), v)) for u in np.linspace(0, 1, 48)] for v in np.linspace(0, 1, 9)]); P[..., [0, 2]] *= 1 + lift / .095; f = [(j * 48 + i, j * 48 + i + 1, (j + 1) * 48 + i + 1, (j + 1) * 48 + i) for j in range(8) for i in range(47)]; f = np.array(f); t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); p = P.reshape(-1, 3); q = np.cross(p[t[0, 1]] - p[t[0, 0]], p[t[0, 2]] - p[t[0, 0]]); raw(p, t if np.dot(q, p[t[0, 0]] * (1, 0, 1)) * s_ > 0 else t[:, ::-1], "coat")

# ---- All of him, set down behind the counter, looking west ----
p, n, mt, w, t, k = [], [], [], [], [], 0
q = (np.concatenate(h.p), np.concatenate(h.n), np.array(h.m), np.array(h.w, float), np.concatenate(h.tri)); parts.append(q)
for a, b, c_, d_, e in parts: p.append(a); n.append(b); mt.append(c_); w.append(d_); t.append(np.asarray(e) + k); k += len(a)
p, n = (np.concatenate(v) for v in (p, n)); west = lambda v: np.stack([-v[:, 2], v[:, 1], v[:, 0]], 1); p = west(p) + (AT[0], 0, AT[1]); n = west(n); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; t = np.concatenate(t); np.savez(f"{TMP}/keeper.npz", p=p.astype(np.float32), n=n.astype(np.float32), mt=np.concatenate(mt), w=np.concatenate(w), t=t.astype(np.int32)); print("keeper", len(p), "points", len(t), "triangles")
