# blender-python own-legs.py <light body .blend> <who> <cut> <ground> <out.blend>   For a body whose trousers end at the knee: shins in the same cloth, and black shoes. Ours, not the sculptor's. <cut> and <ground> are heights in the body's own measure.
import sys, math, bpy, bmesh, numpy as np
src, who, cut, ground, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]; bpy.ops.wm.open_mainfile(filepath=src); S = bpy.context.scene; o = S.objects[who]; me = o.data
leather = bpy.data.materials.new("shoe"); leather.use_nodes = True; p = [q for q in leather.node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0]; p.inputs["Base Color"].default_value = (0.012, 0.011, 0.011, 1); p.inputs["Roughness"].default_value = 0.24; p.inputs["Coat Weight"].default_value = 0.4; me.materials.append(leather)
b = bmesh.new(); b.from_mesh(me); uv = b.loops.layers.uv.active; bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=4); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, cut), plane_no=(0, 0, 1), clear_inner=True); edge = [e for e in b.edges if e.is_boundary and all(abs(v.co.z - cut) < 1e-4 for v in e.verts)]; left = set(v for e in edge for v in e.verts); near = {}
for e in edge:
    for v, w in ((e.verts[0], e.verts[1]), (e.verts[1], e.verts[0])): near.setdefault(v, []).append(w)
rings = []
while left:
    a = left.pop(); ring = [a]; now = a
    while True:
        go = [w for w in near[now] if w in left]
        if not go: break
        now = go[0]; left.discard(now); ring.append(now)
    rings.append(ring)
rings = sorted(rings, key=lambda r: -np.ptp([v.co.x for v in r]) * np.ptp([v.co.y for v in r]))[:2]; print("rings", [(len(r), np.round(np.mean([v.co for v in r], 0), 3).tolist(), np.round(np.ptp([v.co for v in r], 0), 3).tolist()) for r in rings], flush=True); back = max(np.mean([v.co.y for v in r]) for r in rings)
def face(vs, at, mat=0):
    try: f = b.faces.new(vs)
    except ValueError: return
    f.material_index = mat; f.smooth = True
    for l, q in zip(f.loops, at): l[uv].uv = q
def loft(rows, mat, ends=True):   # (rows of points, one round after the other)
    V = [[b.verts.new(tuple(q)) for q in r] for r in rows]; n = len(V[0])
    for r, s in zip(V, V[1:]): [face((r[i], r[(i + 1) % n], s[(i + 1) % n], s[i]), [(0, 0)] * 4, mat) for i in range(n)]
    if ends: face(V[0][::-1], [(0, 0)] * n, mat); face(V[-1], [(0, 0)] * n, mat)
for ring in rings:
    P = np.array([v.co for v in ring]); c = (P.max(0) + P.min(0)) / 2; behind = c[1] > back - 0.03; way = -1 if c[0] < 0.0 else 1; long_ = cut - ground; hem = long_ - 0.085; lean = 0.20 if behind else 0.03; O = P - c; mean = [np.mean([l[uv].uv for l in v.link_loops], 0) if v.link_loops else np.zeros(2) for v in ring]; at = [tuple(ring[i].link_loops[0][uv].uv) for i in range(len(ring))]
    a_ = np.arctan2(O[:, 1], O[:, 0]); last = ring; M = 34; rows = []
    for k in range(1, M + 5):
        s = min(k / M, 1.0); up = max(0, k - M); depth = s * hem - (0.012 * up if up > 1 else 0); w = 1 - 0.13 * s; calf = 0.010 * min(1, s * 8) * math.exp(-((s - 0.28) / 0.2) ** 2); fold = 0.0065 * math.exp(-((s - 0.86) / 0.12) ** 2); r = O * [w, w * (1 + 0.04 * s), 0]; n = O / np.linalg.norm(O, axis=1, keepdims=True); r = r + n * (fold * (np.sin(46 * s + 2.0 * np.sin(a_ + way)) + 0.5 * np.sin(83 * s - 1.7 * a_ * 1.0 * (np.abs(a_) < 9) * 0 + 2 * np.cos(a_))))[:, None]; r[:, 1] += calf * np.clip(np.sin(a_), 0, 1); r *= 1 - (0.05 if up else 0) - 0.02 * max(up - 1, 0); drop = 0.022 * np.clip(np.sin(a_), -1, 1) * s ** 6   # (the hem lies lower at the heel and breaks over the shoe)
        q = c + r + [way * 0.010 * s, lean * long_ * (s ** 1.1) * 0.9, 0]; q[:, 2] = cut - depth - drop; new = [b.verts.new(tuple(v)) for v in q]; [face((last[i], last[(i + 1) % len(ring)], new[(i + 1) % len(ring)], new[i]), (at[i], at[i], at[i], at[i])) for i in range(len(ring))]; last = new; foot = c + [way * 0.010 * s, lean * long_ * (s ** 1.1) * 0.9, 0]
    # The shoe: soles, heel, upper, toe cap and laces, turned a little outward.
    L, turn = 0.425, math.radians(way * (9 if not behind else 14)); cx, cy = foot[0], foot[1] + 0.078
    def spot(x, t, z): y = -t * L; return (cx + x * math.cos(turn) - y * math.sin(turn), cy + x * math.sin(turn) + y * math.cos(turn), ground + z)
    T = [0, 0.012, 0.04, 0.09, 0.16, 0.25, 0.34, 0.43, 0.52, 0.61, 0.685, 0.70, 0.715, 0.79, 0.86, 0.92, 0.96, 0.985, 1.0]; half = lambda t: np.interp(t, [0, 0.012, 0.04, 0.09, 0.2, 0.4, 0.55, 0.72, 0.84, 0.92, 0.97, 1.0], [0.012, 0.026, 0.040, 0.049, 0.053, 0.050, 0.057, 0.066, 0.061, 0.048, 0.030, 0.010]); high = lambda t: np.interp(t, [0, 0.02, 0.06, 0.15, 0.30, 0.40, 0.52, 0.66, 0.80, 0.92, 1.0], [0.085, 0.125, 0.150, 0.165, 0.160, 0.142, 0.112, 0.086, 0.070, 0.058, 0.036]); low = lambda t: np.interp(t, [0, 0.26, 0.45, 0.6, 1.0], [0.036, 0.034, 0.026, 0.016, 0.022]); R = 28; rows = []
    for t in T:
        w, top, bot = half(t) - (0.0016 if abs(t - 0.70) < 0.001 else 0), high(t) - (0.0016 if abs(t - 0.70) < 0.001 else 0), low(t) + 0.004; row = []
        for i in range(R): a = 2 * math.pi * i / R; x = w * math.copysign(abs(math.cos(a)) ** (0.72 if math.sin(a) < 0 else 0.95), math.cos(a)); z = bot + (top - bot) * ((0.38 + 0.62 * abs(math.sin(a)) ** 0.9) if math.sin(a) > 0 else 0.38 * (1 - abs(math.sin(a)) ** 0.45)); row.append(spot(x, t, z))
        rows.append(row)
    loft(rows[::-1], 1); rows = []
    for t in T: w = half(t) + 0.0065; e = 0.006 if t < 0.02 else (-0.006 if t > 0.98 else 0); rows.append([spot(x, t - e / L * (1 if t < 0.5 else 1), z) for x, z in ((-w, low(t) - 0.013), (w, low(t) - 0.013), (w, low(t) + 0.004), (-w, low(t) + 0.004))])
    loft(rows[::-1], 1); rows = [[spot(x, t, z) for x, z in ((-w, 0), (w, 0), (w, 0.024), (-w, 0.024))] for t, w in ((-0.008, 0.022), (0.03, 0.044), (0.10, 0.054), (0.24, 0.055), (0.255, 0.052))]; loft(rows[::-1], 1)
    for t in (0.40, 0.445, 0.49, 0.535):
        rows = [[spot(x, t + 0.0085 * math.cos(q) * 0.8, high(t) * (1 - 1.9 * (x / 0.056) ** 2 * 0.35) + 0.0005 + 0.0034 * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 8, endpoint=False)] for x in np.linspace(-0.026, 0.026, 7)]; loft(rows, 1)
bmesh.ops.recalc_face_normals(b, faces=[f for f in b.faces if f.material_index == 1]); bmesh.ops.triangulate(b, faces=b.faces[:]); b.to_mesh(me); b.free(); me.update(); print("now", sum(len(q.vertices) - 2 for q in me.polygons), "triangles"); bpy.ops.wm.save_as_mainfile(filepath=out)
