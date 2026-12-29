"""What goes round a neck where a head and a body from two files meet (jj, 28 Dec: "just put necklaces on them to fix it"). band(objects, spec) -> a thing that lies on the skin all the way round, back too.
spec "band": kind, at [x, y] of the neck's middle, low/high: heights of its lower and upper edge, front: how much lower it hangs in front, chains: where the fine chains end, [x, y, z] each."""
import bpy, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter, gaussian_filter1d
soft = lambda v, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))
METAL = {"bronze": ((0.145, 0.085, 0.045), (0.016, 0.012, 0.010)), "gold": ((0.40, 0.255, 0.125), (0.060, 0.036, 0.018)), "silver": ((0.42, 0.42, 0.46), (0.06, 0.06, 0.07)), "steel": ((0.060, 0.062, 0.075), (0.012, 0.012, 0.016))}
def scales(U, V, wide, tall):   # (rows of pointed scales that lie over each other, as on her gown; a raised edge above and below) -> how high, metal, how dark
    rows, n = 3, 44; high = np.zeros_like(U); edge = np.zeros_like(U); v = np.clip((V - 0.13) / 0.74, 0, 1) * rows
    for r in range(-1, rows + 1):
        y = v - r; x = (U * n + (r % 2) * 0.5) % 1 - 0.5; tip = 1.45 - 1.25 * np.abs(2 * x) ** 1.5; inside = tip - (1.35 - y) * 1.05; on = inside > 0; h = 0.35 + 0.65 * (1 - np.clip(y / 1.35, 0, 1)) + 0.10 * (1 - np.abs(2 * x)); take = on & (h > high); high = np.where(take, h, high); edge = np.where(take, 1 - soft(inside, 0.05, 0.22), edge)
    rim = np.maximum(1 - ((V - 0.065) / 0.065) ** 2, 1 - ((V - 0.935) / 0.065) ** 2); rope = 0.18 * np.sin(2 * np.pi * (U * 150 + V * 2.0)); on = rim > 0; h = np.where(on, 1.15 * np.sqrt(np.clip(rim, 0, 1)) * (1 + rope), 0.0); return np.maximum(high * 0.72, h), np.where(on, 1.0, edge * 0.85), np.where(on, 0.35 * (1 - np.clip(rim, 0, 1)), np.where(high > 0, 0.55 * (1 - edge) * soft(high, 0.9, 0.4), 1.0))
def plates(U, V, wide, tall):   # (narrow slanting plates of dark steel with a bright edge, close together: a man's or a soldier's)
    n = 22; x = (U * n + 1.1 * np.abs(V - 0.5)) % 1 - 0.5; d = 0.5 - np.abs(x); body = soft(d, 0.03, 0.13); rim = np.maximum(1 - ((V - 0.05) / 0.05) ** 2, 1 - ((V - 0.95) / 0.05) ** 2); on = rim > 0; high = np.where(on, 0.95 * np.sqrt(np.clip(rim, 0, 1)), 0.12 + 0.62 * body + 0.10 * np.clip(1 - np.abs(x) / 0.4, 0, 1)); edge = soft(d, 0.20, 0.13) * body; return high, np.where(on, 1.0, edge * 0.8), np.where(on, 0.2 * (1 - np.clip(rim, 0, 1)), 1 - body)
KINDS = {"scales": scales, "plates": plates}
def stuff(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; p = [q for q in T.nodes if q.type == "BSDF_PRINCIPLED"][0]; a, b = T.nodes.new("ShaderNodeAttribute"), T.nodes.new("ShaderNodeAttribute"); a.attribute_name, b.attribute_name = "paint", "make"; s = T.nodes.new("ShaderNodeSeparateColor"); T.links.new(a.outputs["Color"], p.inputs["Base Color"]); T.links.new(b.outputs["Color"], s.inputs[0]); T.links.new(s.outputs[1], p.inputs["Roughness"]); T.links.new(s.outputs[2], p.inputs["Metallic"]); return m
class Parts:   # (many small shapes in one mesh, each with its colour)
    def __init__(s): s.v, s.f, s.c, s.m, s.n = [], [], [], [], 0
    def add(s, v, f, c, m): v = np.asarray(v, float); s.v.append(v); s.f.append(np.asarray(f) + s.n); s.c.append(np.broadcast_to(c, (len(v), 3))); s.m.append(np.broadcast_to(m, (len(v), 3))); s.n += len(v)
    def grid(s, X, c, m, round_=False):   # (rows x columns of points)
        a, b = X.shape[:2]; i = np.arange(a * b).reshape(a, b); j = np.roll(i, -1, 1) if round_ else i[:, 1:]; i_ = i if round_ else i[:, :-1]; q = np.stack([i_[:-1], j[:-1], j[1:], i_[1:]], -1).reshape(-1, 4); s.add(X.reshape(-1, 3), np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]], np.reshape(c, (-1, 3)) if np.ndim(c) > 1 else c, np.reshape(m, (-1, 3)) if np.ndim(m) > 1 else m)
    def ball(s, at, ax, c, m, n=(10, 16), cut=False):   # (ax: three half axes as vectors)
        t, p = np.linspace(0, np.pi / 2 if cut else np.pi, n[0])[:, None], np.linspace(0, 2 * np.pi, n[1], endpoint=False)[None]; X = np.asarray(at) + (np.sin(t) * np.cos(p))[..., None] * ax[0] + (np.sin(t) * np.sin(p))[..., None] * ax[1] + (np.cos(t) * np.ones_like(p))[..., None] * ax[2]; s.grid(X[::-1], c, m, True)
    def ring(s, at, ax, thick, c, m, n=(40, 8), four=False):   # (a rim round a stone; ax: two half axes)
        t, p = np.linspace(0, 2 * np.pi, n[0], endpoint=False), np.linspace(0, 2 * np.pi, n[1], endpoint=False); k = (np.abs(np.cos(t)) + np.abs(np.sin(t))) if four else np.ones_like(t); C = (np.cos(t) / k)[:, None] * ax[0] + (np.sin(t) / k)[:, None] * ax[1]; o = C / np.linalg.norm(C, axis=1, keepdims=True); X = np.asarray(at) + C[None] + thick * (np.cos(p)[:, None, None] * o[None] + np.sin(p)[:, None, None] * np.asarray(ax[2])[None, None]); s.grid(X[::-1], c, m, True)
    def done(s, name):
        me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(s.v).tolist(), [], np.concatenate(s.f).tolist()); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.update()
        for k, A in (("paint", s.c), ("make", s.m)): a = me.attributes.new(k, "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.c_[np.concatenate(A), np.ones(s.n)].astype(np.float32).ravel())
        uv = me.uv_layers.new(name="UV"); me.materials.append(stuff(name)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; [q.select_set(q is o) for q in bpy.context.scene.objects]; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode="OBJECT"); return o
def band(objects, h, name="band"):
    trees = []
    for o in objects: P = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", P); P = P.reshape(-1, 3); F = np.empty(len(o.data.loops), np.int32); o.data.loops.foreach_get("vertex_index", F); F = F.reshape(-1, 3); z = P[F][..., 2]; near = np.hypot(P[F][:, 0, 0] - h["at"][0], P[F][:, 0, 1] - h["at"][1]) < 0.16; q = F[(z.max(1) > h["low"] - h["front"] - 0.12) & (z.min(1) < h["high"] + 0.03) & near]; u, i = np.unique(q, return_inverse=True); trees.append(BVHTree.FromPolygons(P[u].tolist(), i.reshape(-1, 3).tolist()))
    x0, y0 = h["at"]
    def cast(t, d, z, r=0.0): hit = t.ray_cast(Vector((x0, y0, z)) + d * (r + 1e-4), d, h.get("reach", 0.095) - r); return 0.0 if hit[0] is None else r + 1e-4 + hit[3]
    def ring(z, was):   # (the head's own neck; where it ends, the body's skin, but never a collar that stands away from it)
        out = np.zeros(na)
        for i, a in enumerate(A):
            d = Vector((math.sin(a), -math.cos(a), 0)); own = cast(trees[-1], d, z); other = cast(trees[0], d, z) if len(trees) > 1 else 0.0; base = own or (was[i] if was is not None else other); out[i] = max(own, other) if other and base and other - base < h.get("near", 0.007) else (own or (was[i] + 0.0004 if was is not None else 0.0))
        return out
    na, nz = 240, 40; A = np.linspace(0, 2 * np.pi, na, endpoint=False); low = lambda a: h["low"] - h["front"] * (0.5 + 0.5 * np.cos(a)) ** h.get("point", 1.15); high = lambda a: h["high"] - h.get("rise", h["front"] * 0.55) * (0.5 + 0.5 * np.cos(a)) ** h.get("point", 1.15); Vn = np.linspace(0, 1, nz); zs = np.linspace(h["low"] - h["front"], h["high"], 56); rows = np.zeros((len(zs), na)); was = None
    for k in range(len(zs))[::-1]:
        row = ring(zs[k], was); bad = row < 0.012; row[bad] = np.interp(A[bad], A[~bad], row[~bad], period=2 * np.pi) if (~bad).any() else 0.05; rows[k] = was = row
    for k in range(len(zs) - 1)[::-1]: rows[k] = np.maximum(rows[k], rows[k + 1] - 0.0009)   # (stiff: it doesn't sink into the hollow of the throat)
    rows = np.minimum(rows, gaussian_filter1d(rows[-6:].mean(0), 4, mode="wrap") + h.get("spread", 0.006))
    if len(trees) > 1:   # (and it stays inside a collar that stands round it)
        for k in range(len(zs)):
            wall = np.array([cast(trees[0], Vector((math.sin(a), -math.cos(a), 0)), zs[k]) for a in A]); on = wall > rows[k] - 0.002; on &= (rows[k] - wall < 0.02) & (np.abs(np.where(A > np.pi, A - 2 * np.pi, A)) > math.radians(60)); rows[k] = np.where(on, np.minimum(rows[k], wall - 0.009), rows[k])
    R = np.array([[np.interp(low(a) + (high(a) - low(a)) * v, zs, rows[:, i]) for i, a in enumerate(A)] for v in Vn])
    S_ = gaussian_filter(R, (3, 3), mode=("nearest", "wrap")); S_ = S_ + gaussian_filter(np.maximum(R - S_, 0) * 1.3, (2, 2), mode=("nearest", "wrap")); print("round the neck", np.round(R.min(), 3), np.round(R.max(), 3), flush=True)
    nu, nv = 1760, 96; U, V = np.meshgrid(np.linspace(0, 1, nu, endpoint=False), np.linspace(0, 1, nv)); from scipy.ndimage import map_coordinates; base = map_coordinates(np.c_[S_, S_[:, :1]], [V * (nz - 1), U * na], order=1, mode="nearest"); thick = h.get("thick", 0.0055); t, gold, dark = KINDS[h["kind"]](U, V, 0, 0); r = base + 0.0012 + thick * t; end = np.minimum(V, 1 - V) < 1e-6; r = np.where(end, base - 0.002, r); a = 2 * np.pi * U; z = low(a) + (high(a) - low(a)) * V; X = np.stack([x0 + r * np.sin(a), y0 - r * np.cos(a), z], -1)
    rng = np.random.default_rng(3); wear = gaussian_filter(rng.normal(size=U.shape), (5, 9), mode=("nearest", "wrap")); wear = 0.5 + 0.5 * np.tanh(wear / wear.std()); (b1, b0), (g1, g0) = METAL[h.get("metal", "bronze")], METAL[h.get("rim", "gold")]; mix = lambda p, q, k: np.array(p) * (1 - k[..., None]) + np.array(q) * k[..., None]; body = mix(b1, b0, np.clip(dark * 0.8 + 0.35 * wear, 0, 1)); trim = mix(g1, g0, np.clip(dark + 0.25 * wear, 0, 1)); col = body * (1 - gold[..., None]) + trim * gold[..., None]; make = np.stack([np.zeros_like(U), 0.27 + 0.22 * wear + 0.2 * dark, np.ones_like(U)], -1)
    s = Parts(); op = h.get("open")   # (an open ring: its ends lie hidden under a collar, so many degrees to each side)
    if op: k_ = int(nu * op / 360); o_ = np.r_[np.arange(nu - k_, nu), np.arange(k_ + 1)]; s.grid(X[:, o_], col[:, o_], make[:, o_])
    else: s.grid(X, col, make, True)
    at = lambda a_, v: np.array([map_coordinates(q, [[v * (nv - 1)], [(a_ / (2 * np.pi) % 1) * (nu - 1)]], order=1)[0] for q in (X[..., 0], X[..., 1], X[..., 2])]); mid = map_coordinates; gm, gold_ = (0, 0.24, 1.0), np.array(g1); stone = h.get("stone", (0.006, 0.007, 0.010))
    def gem(p, out, w, t_, big=1.0):   # (a black stone cut to a diamond's shape, in a gold rim)
        out = out / np.linalg.norm(out); side = np.cross([0, 0, 1.0], out); side /= np.linalg.norm(side); up = np.cross(out, side); n = 48; q = np.linspace(0, 2 * np.pi, n, endpoint=False); k = np.abs(np.cos(q)) + np.abs(np.sin(q)); ring = (np.cos(q) / k)[:, None] * side * w + (np.sin(q) / k)[:, None] * up * t_; rows = np.stack([p + ring * f + out * d for f, d in ((1.0, 0.0), (0.98, 0.0022 * big), (0.62, 0.0052 * big), (0.0, 0.0056 * big))]); s.grid(rows, stone, (0, 0.06, 0.0), True); s.ring(p + out * 0.0012, (side * w * 1.06, up * t_ * 1.06, out), 0.0015 * big, gold_, gm, (56, 8), True); [s.ball(p + out * 0.002 + e, (side * 0.0022 * big, up * 0.0022 * big, out * 0.0022 * big), gold_, gm, (7, 10)) for e in (side * w * 1.1, -side * w * 1.1, up * t_ * 1.1, -up * t_ * 1.1)]
    c = np.array([x0, y0, 0]); m = h.get("stones", 11)
    for k in range(m):
        a_ = 2 * np.pi * k / m
        if min(a_, 2 * np.pi - a_) > math.radians(h.get("round", 180)): continue   # (none where a collar lies on it)
        p = at(a_, 0.5); o = p - c; o[2] = 0; f = (1.35 if k == 0 else 1.0) * h.get("big", 1.0); gem(p + 0.001 * o / np.linalg.norm(o), o, 0.0085 * f, 0.0155 * f, f)
    def on_skin(p):   # (nearest skin, a little above it)
        best = min((q for q in (t.find_nearest(Vector(p)) for t in trees) if q[0] is not None), key=lambda q: q[3]); n = best[1]; n = -n if n.y > 0 else n; return np.array(best[0] + n * 0.0022), np.array(n)
    for a_, v, e in [(math.radians(d) * sg, 0.03, q) for q in h.get("chains", []) for d in q.get("from", [0]) for sg in ((1, -1) if d else (1,))]:   # (fine chains of small links that lie on the skin)
        p0, p1 = at(a_, v), np.array(e["to"]); L = np.linalg.norm(p1 - p0); n = max(4, int(L / 0.0042)); T_ = np.linspace(0, 1, n + 1); sag = e.get("sag", 0.0); C = [on_skin(p0 + (p1 - p0) * t + np.array([0, 0, -sag * 4 * t * (1 - t)])) for t in T_]
        Q_, N_ = np.array([c_[0] for c_ in C]), np.array([c_[1] for c_ in C]); k_ = soft(T_, 0.0, 0.45)[:, None]; Q_ = Q_ * k_ + (p0 + (Q_[-1] - p0) * T_[:, None] + np.array([0, -0.003, 0])) * (1 - k_); Q_[0] = p0; g_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q_, axis=0), axis=1))]; n = max(4, int(g_[-1] / 0.0040)); w_ = np.linspace(0, g_[-1], n + 1); C = [(np.array([np.interp(x, g_, Q_[:, c]) for c in range(3)]), np.array([np.interp(x, g_, N_[:, c]) for c in range(3)])) for x in w_]
        for k in range(n):
            u, w = C[k][0], C[k + 1][0]; f = w - u; l = np.linalg.norm(f)
            if l < 1e-6: continue
            f /= l; o = C[k][1]; side = np.cross(f, o); side /= np.linalg.norm(side); o = np.cross(side, f); q = (f * l * 0.68, side * 0.0015, o) if k % 2 else (f * l * 0.68, o * 0.0013, side); s.ring((u + w) / 2, q, 0.00055, gold_, gm, (14, 6))
    for q in h.get("drops", []):
        p, o = on_skin(q["at"]); gem(p, o, q.get("wide", 0.008), q.get("tall", 0.014), 1.0)
    return s.done(name)
