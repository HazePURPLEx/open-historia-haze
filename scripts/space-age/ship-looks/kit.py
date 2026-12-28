"""Hulls, wings, pipes, guns, engines and glass for ships, in metres: x to the right, y ahead, z up."""
import bpy, math, numpy as np
from contextlib import contextmanager
from mathutils import Matrix, Vector
from scipy.interpolate import PchipInterpolator, CubicSpline

MATS, stack, side = {}, [Matrix()], [1]
@contextmanager
def at(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
    stack.append(stack[-1] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rz), 4, "Z") @ Matrix.Rotation(math.radians(ry), 4, "Y") @ Matrix.Rotation(math.radians(rx), 4, "X") @ Matrix.Scale(s, 4)); yield; stack.pop()
@contextmanager
def on(frame): stack.append(stack[-1] @ frame); yield; stack.pop()
def both(do):
    for s in (1, -1): side[0] = s; do(s)
    side[0] = 1
@contextmanager
def left():
    side[0] = -1; yield; side[0] = 1

SPAN = 8.5
def emit(verts, faces, mat, uv=None, bevel=0.0, angle=32, name="part", shadow=True):
    """Puts a part into the picture. `uv`: one pair for each vertex, in metres, for the sheet of plates; none: laid on from the side a face looks to."""
    v = np.asarray(verts, float); m = np.array(stack[-1]); v = v @ m[:3, :3].T + m[:3, 3]; faces = [list(f) for f in faces]
    if side[0] < 0: v[:, 0] *= -1; faces = [f[::-1] for f in faces]
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], faces); me.update(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(MATS[mat])
    n = len(me.loops); vi = np.empty(n, int); me.loops.foreach_get("vertex_index", vi); lt = np.empty(len(me.polygons), int); me.polygons.foreach_get("loop_total", lt); pn = np.empty(len(me.polygons) * 3); me.polygons.foreach_get("normal", pn); pn = np.repeat(pn.reshape(-1, 3), lt, 0); p = v[vi]
    # Where the paint of the whole ship falls on it: from above, below, the left or the right (paint.py has the sheet).
    X, Y, Z = p.T; nx, _, nz = pn.T; H = SPAN; a = (Y + H) / (2 * H); t = np.zeros((n, 2)); up = np.abs(nz) > 0.55; k = up & (nz > 0); t[k] = np.stack([(X + H) / (4 * H), (Y + H) / (3 * H) + 1 / 3], 1)[k]; k = up & (nz <= 0); t[k] = np.stack([0.5 + (X + H) / (4 * H), (Y + H) / (3 * H) + 1 / 3], 1)[k]; zz = (Z + H / 2) / H / 3; k = ~up & (nx < 0); t[k] = np.stack([(1 - a) / 2, zz], 1)[k]; k = ~up & (nx >= 0); t[k] = np.stack([0.5 + a / 2, zz], 1)[k]
    me.uv_layers.new(name="paint").data.foreach_set("uv", t.ravel())
    if uv is None: q = np.where(np.abs(pn[:, 2:3]) > 0.6, np.stack([X, Y], 1), np.where(np.abs(pn[:, 0:1]) > 0.6, np.stack([Z, Y], 1), np.stack([X, Z], 1)))
    else: q = np.asarray(uv, float)[vi]; w = q[:, 0].copy(); st = np.concatenate([[0], np.cumsum(lt)[:-1]]); first = np.repeat(w[st], lt); g = getattr(uv, "round_", None); q = q if g is None else np.stack([w - np.round((w - first) / g) * g, q[:, 1]], 1)
    me.uv_layers.new(name="panel").data.foreach_set("uv", (q / 4 + (0.37 * side[0])).ravel())
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(angle))
    if bevel: b = ob.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 2; b.limit_method = "ANGLE"; b.angle_limit = math.radians(40); b.harden_normals = False
    ob.visible_shadow = shadow; return ob
class UV(np.ndarray): pass
def ringed(uv, girth): u = np.asarray(uv, float).view(UV); u.round_ = girth; return u

class Skin:
    """Any surface with a P(u, v). `v` goes once round for a hull, 0 at the top and 0.25 at the right."""
    def frame(self, u, v, spin=0, lift=0.0):
        e = 1e-3; p = self.P(u, v); a = self.P(u + e, v) - self.P(u - e, v); b = self.P(u, v + e) - self.P(u, v - e); n = np.cross(b, a); n /= np.linalg.norm(n) + 1e-12; a -= n * (a @ n); a /= np.linalg.norm(a) + 1e-12; c = np.cross(a, n); m = Matrix.Identity(4)
        for i in range(3): m[i][0], m[i][1], m[i][2], m[i][3] = c[i], a[i], n[i], p[i] + n[i] * lift
        return m @ Matrix.Rotation(math.radians(spin), 4, "Z")
    def normal(self, u, v): return np.array(self.frame(u, v).col[2][:3])
    def plate(self, u0, u1, v0, v1, mat, thick=0.03, lift=0.0, bevel=0.008, cut=0.0, deep=0.03, uv=None):
        """A plate that follows the surface; `cut`: how much of its corners is cut off, as a part."""
        n, k = max(2, int(abs(u1 - u0) / 0.12) + 1), max(2, int(abs(v1 - v0) * getattr(self, "steps", 60)) + 2); top, low, us = [], [], []
        for i in range(n):
            t = i / (n - 1); u = u0 + (u1 - u0) * t; c = 0
            if cut: c = cut * max(0, 1 - min(t, 1 - t) * (n - 1))
            for j in range(k): v = v0 + (v1 - v0) * (c + (1 - 2 * c) * j / (k - 1)); p, m = self.P(u, v), self.normal(u, v); top.append(p + m * (lift + thick)); low.append(p + m * (lift - deep)); us.append((v * getattr(self, "girth", 1.0), u))
        N = n * k; F = []
        for i in range(n - 1):
            for j in range(k - 1): a, b, c_, d = i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j; F += [(d, c_, b, a), (N + a, N + b, N + c_, N + d)]
        for i in range(n - 1): a, d = i * k, (i + 1) * k; F += [(a, N + a, N + d, d), (d + k - 1, N + d + k - 1, N + a + k - 1, a + k - 1)]
        for j in range(k - 1): a, b = j, j + 1; e, f = (n - 1) * k + j, (n - 1) * k + j + 1; F += [(b, N + b, N + a, a), (e, N + e, N + f, f)]
        if not (isinstance(self, Wing) and v0 < 0): F = [f[::-1] for f in F]
        return emit(top + low, F, mat, uv=us * 2, bevel=bevel, name="plate")
    def pipe(self, path, r, mat, lift=None, sides=10): return pipe([self.P(u, v) + self.normal(u, v) * (r if lift is None else lift) for u, v in path], r, mat, sides)

class Hull(Skin):
    """Through frames { y, w: half its width, t: how high, b: how deep, e, f: how square above and below (2 is round), x, z: its middle }, nose first."""
    def __init__(self, frames, e=2.6, f=None):
        fr = sorted(({"x": 0, "z": 0, "e": e, "f": f or e, "w": 0.5, **q} for q in frames), key=lambda q: q["y"]); ys = [q["y"] for q in fr]; self.y0, self.y1 = ys[0], ys[-1]; self.c = {k: PchipInterpolator(ys, [q.get(k, q["w"] if k in "tb" else 0) for q in fr]) for k in ("w", "t", "b", "e", "f", "x", "z")}; self.us = np.linspace(self.y0, self.y1, 800); self.c = {k: np.asarray(f(self.us)) for k, f in self.c.items()}; self.steps = 90
        a = [self.P(u, np.linspace(0, 1, 60)) for u in np.linspace(self.y0, self.y1, 12)]; self.girth = max(1.0, round(max(np.linalg.norm(np.diff(q, axis=0), axis=1).sum() for q in a)))
    def P(self, u, v):
        c = {k: np.interp(u, self.us, f) for k, f in self.c.items()}; a = 2 * np.pi * np.asarray(v, float); s, k = np.sin(a), np.cos(a); e = np.where(k > 0, c["e"], c["f"]); x = c["x"] + c["w"] * np.sign(s) * np.abs(s) ** (2 / e); z = c["z"] + np.where(k > 0, c["t"], c["b"]) * np.sign(k) * np.abs(k) ** (2 / e); return np.stack(np.broadcast_arrays(x, u + 0.0 * x, z), -1)
    def normals(self, u, v): e = 1e-3; a = self.P(u + e * 20, v) - self.P(u - e * 20, v); b = self.P(u, v + e) - self.P(u, v - e); n = np.cross(b, a); return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)
    def mesh(self, mat, many=112, step=0.07, holes=(), ends=(True, True), u0=None, u1=None, mats=None):
        u0, u1 = self.y0 if u0 is None else u0, self.y1 if u1 is None else u1; us = np.linspace(u0, u1, max(3, int((u1 - u0) / step))); cuts = sorted({h for q in holes for h in q[:2]}); us = np.array(sorted(set(us[[all(abs(u - c) > step * 0.4 for c in cuts) for u in us]]) | {c for c in cuts if u0 < c < u1})); vs = np.linspace(0, 1, many + 1)[:-1]
        V = np.concatenate([self.P(u, vs) for u in us]); uv = [(v * self.girth, u) for u in us for v in vs]; F = []
        for i in range(len(us) - 1):
            for j in range(many):
                cu, cv = (us[i] + us[i + 1]) / 2, (j + 0.5) / many
                if any(a < cu < b and min(abs(cv - m), 1 - abs(cv - m)) < h for a, b, m, h in holes): continue
                a, b = i * many + j, i * many + (j + 1) % many; F.append((b, b + many, a + many, a))
        if ends[0]: F.append(list(range(many))[::-1])
        if ends[1]: F.append(list(range((len(us) - 1) * many, len(us) * many)))
        return emit(V, F, mat, uv=ringed(uv, self.girth), name="hull")

class Wing(Skin):
    """Through stations { x, z, front, back, thick } from its root to its tip."""
    def __init__(self, stations, round_=True):
        d = [0.0]; 
        for a, b in zip(stations, stations[1:]): d.append(d[-1] + math.hypot(b["x"] - a["x"], b["z"] - a["z"]))
        self.long = d[-1]; make = PchipInterpolator if round_ else (lambda x, y: lambda t: np.interp(t, x, y)); self.c = {k: make(d, [s[k] for s in stations]) for k in ("x", "z", "front", "back", "thick")}; self.steps = 8; self.girth = 1
    def at(self, s): s = np.clip(s, 0, self.long); return {k: float(f(s)) for k, f in self.c.items()}
    def mid(self, s):
        c = self.at(s); a, b = self.at(s - 0.02), self.at(s + 0.02); x, z = b["x"] - a["x"], b["z"] - a["z"]; l = math.hypot(x, z) or 1; return c, (-z / l, x / l)
    @staticmethod
    def fat(c): c = np.clip(c, 0, 1); return np.minimum(1, 2.2 * np.sqrt(c) - 0.9 * c) * (1 - np.clip((c - 0.45) / 0.55, 0, 1) ** 1.6 * 0.86)
    def P(self, s, c): q, n = self.mid(s); h = q["thick"] / 2 * float(self.fat(abs(c))) * (1 if c >= 0 else -1); return np.array([q["x"] + n[0] * h, q["front"] + (q["back"] - q["front"]) * abs(c), q["z"] + n[1] * h])
    def frame(self, u, v, spin=0, lift=0.0):
        e = 2e-3; p = self.P(u, v); a = self.P(min(u + e, self.long), v) - self.P(max(u - e, 0), v); b = self.P(u, abs(v) + e if v >= 0 else -abs(v) - e) - self.P(u, max(1e-4, abs(v) - e) if v >= 0 else -max(1e-4, abs(v) - e)); b = -b; n = np.cross(a, b); n *= (1 if v >= 0 else -1) * np.sign(n @ np.array([self.mid(u)[1][0], 0, self.mid(u)[1][1]]) + 1e-12) if True else 1; n /= np.linalg.norm(n); b /= np.linalg.norm(b); c = np.cross(b, n); m = Matrix.Identity(4)
        for i in range(3): m[i][0], m[i][1], m[i][2], m[i][3] = c[i], b[i], n[i], p[i] + n[i] * lift
        return m @ Matrix.Rotation(math.radians(spin), 4, "Z")
    def mesh(self, mat, c0=0.0, c1=1.0, s0=0.0, s1=None, step=0.12, bend=0.0, gap=0.0, thin=1.0, longer=0.0):
        """`bend`: how far this part of it is turned down round its front edge, in degrees, as a flap is."""
        s1 = self.long if s1 is None else s1; ss = np.linspace(s0 + gap, s1 - gap, max(2, int((s1 - s0) / step) + 1)); cs = c0 + (c1 - c0) * (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, 18))) if c0 == 0 else np.linspace(c0, c1, 8); V, uv = [], []
        for s in ss:
            q, n = self.mid(s); ch = q["back"] - q["front"]; hinge = q["front"] + ch * c0
            for c, k in [(c, 1) for c in cs] + [(c, -1) for c in cs[::-1]]:
                h = q["thick"] / 2 * float(self.fat(c)) * k * thin
                if c0 > 0: h = q["thick"] / 2 * float(self.fat(c0)) * k * thin * math.sqrt(max(0.0, 1 - ((c - c0) / (c1 - c0)) ** 1.4 * 0.93)) * min(1, 0.55 + 3 * (c - c0) / (c1 - c0))
                y = q["front"] + ch * c; back = (y - hinge) * (1 + longer) if c0 > 0 else 0
                if c0 > 0: a = math.radians(bend); y = hinge + back * math.cos(a); h += back * math.sin(a)
                V.append((q["x"] + n[0] * h, y, q["z"] + n[1] * h)); uv.append((s + (5 if k < 0 else 0), y))
        k = 2 * len(cs); F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(ss) - 1) for j in range(k)]; F += [list(range(k))[::-1], list(range((len(ss) - 1) * k, len(ss) * k))]
        return emit(V, F, mat, uv=uv, name="wing", angle=40)

def loft(rings, mat, bevel=0.0, angle=32, caps=True):
    k = len(rings[0]); F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(rings) - 1) for j in range(k)]
    if caps: F += [list(range(k))[::-1], list(range((len(rings) - 1) * k, len(rings) * k))]
    return emit(np.concatenate([np.asarray(r, float) for r in rings]), F, mat, bevel=bevel, angle=angle)
def box(x, y, z, w, l, h, mat, bevel=0.012, taper=1.0):
    q = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; return loft([[(x + a * w / 2, y + b * l / 2, z - h / 2) for a, b in q], [(x + a * w / 2 * taper, y + b * l / 2 * taper, z + h / 2) for a, b in q]], mat, bevel)
def cyl(p, q, r, mat, r2=None, sides=20, bevel=0.0, caps=True):
    p, q = np.asarray(p, float), np.asarray(q, float); d = q - p; d /= np.linalg.norm(d); a = np.cross(d, (0, 0, 1) if abs(d[2]) < 0.9 else (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(d, a); t = np.linspace(0, 2 * np.pi, sides, endpoint=False); c = np.cos(t)[:, None] * a + np.sin(t)[:, None] * b; return loft([p + c * r, q + c * (r if r2 is None else r2)], mat, bevel, caps=caps)
def turned(profile, mat, x=0, z=0, sides=48, caps=False, angle=32):
    """Turned round an axis along y, through pairs of (radius, y)."""
    t = np.linspace(0, 2 * np.pi, sides, endpoint=False); return loft([np.stack([x + r * np.sin(t), np.full(sides, y), z + r * np.cos(t)], 1) for r, y in profile], mat, caps=caps, angle=angle)
def pipe(points, r, mat, sides=10, soft=True):
    p = np.asarray(points, float)
    if soft and len(p) > 2: d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); p = PchipInterpolator(d, p)(np.linspace(0, d[-1], max(8, int(d[-1] / 0.06))))
    t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; a = np.cross(t[0], (0.13, 0.2, 1)); a /= np.linalg.norm(a); rings, w = [], np.linspace(0, 2 * np.pi, sides, endpoint=False)
    for q, d in zip(p, t): a = a - d * (a @ d); a /= np.linalg.norm(a); b = np.cross(d, a); rings.append(q + r * (np.cos(w)[:, None] * a + np.sin(w)[:, None] * b))
    return loft(rings, mat, angle=60)
def ball(x, y, z, r, mat, flat=1.0): return turned([(max(1e-4, r * math.cos(a)), y + r * flat * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 18)], mat, x, z, 28)

# ---- things a ship carries; each stands on z = 0 with y ahead, for `on(skin.frame(u, v))`
def vent(w, l, n=6, mat="dark", frame="steel"):
    box(0, 0, 0.01, w, l, 0.05, frame, 0.012)
    for i in range(n):
        with at(0, -l / 2 + l * (i + 0.6) / (n + 0.2), 0.045, rx=-32): box(0, 0, 0, w * 0.86, l / n * 0.95, 0.012, mat, 0.003)
def hatch(w, l, mat, frame="steel"): box(0, 0, 0.012, w, l, 0.035, mat, 0.015); [box(s * w * 0.3, -l / 2 + 0.03, 0.035, 0.07, 0.09, 0.03, frame, 0.008) for s in (-1, 1)]; pipe([(-0.1, l * 0.3, 0.03), (-0.1, l * 0.3, 0.085), (0.1, l * 0.3, 0.085), (0.1, l * 0.3, 0.03)], 0.014, frame, soft=False)
def jets(mat="steel"):  # four small mouths that turn her
    box(0, 0, 0.05, 0.26, 0.26, 0.12, mat, 0.025, 0.85)
    for a in range(4):
        with at(0, 0, 0.07, rz=a * 90): cyl((0, 0.1, 0), (0, 0.2, 0.02), 0.03, "burnt", 0.062, 16, caps=False); cyl((0, 0.09, 0), (0, 0.12, 0), 0.035, "black")
def whip(h, mat="steel", lean=0): cyl((0, 0, 0), (0, 0, 0.12), 0.035, mat, 0.022); cyl((0, 0, 0.1), (0, -lean, h), 0.012, mat, 0.005, 8)
def lamp_(tint, r=0.05): cyl((0, 0, 0), (0, 0, 0.03), r * 1.3, "steel"); ball(0, 0, 0.03, r, tint)
def rungs(n, w=0.36, gap=0.3): [pipe([(-w / 2, i * gap, 0), (-w / 2, i * gap, 0.1), (w / 2, i * gap, 0.1), (w / 2, i * gap, 0)], 0.016, "steel", soft=False) for i in range(n)]
def bottle(l, r, mat, strap="steel"): turned([(0.001, -l / 2), (r * 0.55, -l / 2 + r * 0.12), (r * 0.9, -l / 2 + r * 0.45), (r, -l / 2 + r), (r, l / 2 - r), (r * 0.9, l / 2 - r * 0.45), (r * 0.55, l / 2 - r * 0.12), (0.001, l / 2)], mat, 0, r * 1.05); [turned([(r * 1.0, y - 0.03), (r * 1.05, y - 0.03), (r * 1.05, y + 0.03), (r * 1.0, y + 0.03)], strap, 0, r * 1.05) for y in (-l * 0.24, l * 0.24)]
def ram(p, q, r=0.045): p, q = np.asarray(p, float), np.asarray(q, float); m = p + (q - p) * 0.55; cyl(p, m, r, "steel"); cyl(m, q, r * 0.55, "chrome")
def clutter(dice, w, l, n, mats=("steel", "dark", "grey")):
    """Machinery under a cover that is gone: boxes, drums and pipes between them."""
    spots = []
    for _ in range(n):
        x, y = (dice.random() - 0.5) * w, (dice.random() - 0.5) * l; m = mats[int(dice.integers(len(mats)))]; k = dice.random(); a = 0.07 + 0.16 * dice.random(); spots.append((x, y, a * 0.5))
        if k < 0.55: box(x, y, a * 0.22, a * 1.1, a * (1 + 1.6 * dice.random()), a * 0.7, m, 0.008)
        elif k < 0.8: cyl((x, y - a, a * 0.3), (x, y + a, a * 0.3), a * 0.35, m)
        else: cyl((x, y, 0), (x, y, a * 0.8), a * 0.45, m, a * 0.38)
    for i in range(0, n - 2, 2): a, b, c = spots[i:i + 3]; pipe([a, ((a[0] + b[0]) / 2, a[1], a[2] + 0.07), (b[0], (b[1] + c[1]) / 2, b[2] + 0.06), c], 0.011 + 0.012 * dice.random(), ("copper", "black", "steel")[i // 2 % 3], 8)

def gun(l, r=0.075, mat="gun"):
    """A quick gun, its breech at 0 and its mouth at y = l."""
    turned([(0.001, 0), (r * 1.9, 0), (r * 1.9, l * 0.2), (r * 1.4, l * 0.24), (r * 1.4, l * 0.62), (r * 0.8, l * 0.66), (r * 0.72, l * 0.9), (r * 1.15, l * 0.905), (r * 1.15, l), (r * 0.6, l), (r * 0.55, l * 0.9), (0.001, l * 0.9)], mat)
    for i in range(7):
        for a in range(8): t = a * math.pi / 4 + (i % 2) * 0.39; y = l * (0.28 + i * 0.05); p = np.array([math.sin(t), 0, math.cos(t)]); cyl(p * r * 1.3 + (0, y, 0), p * r * 1.425 + (0, y, 0), r * 0.3, "black", sides=10)
    for a in range(4): t = a * math.pi / 2 + 0.78; box(math.sin(t) * r * 1.1, l * 0.955, math.cos(t) * r * 1.1, r * 0.5, l * 0.04, r * 0.5, "black", 0.0)
def nozzle(r, l, tint, burn=0.5, petals=18, flame=1.0, inner="burnt", outer="burnt", shut=0.8):
    """An engine's mouth, looking to -y, its throat at 0: petals that slide over each other, the blades within and its fire."""
    turned([(r * 1.04, l * 0.35), (r * 1.09, l * 0.3), (r * 1.09, 0.02), (r * 1.0, 0)], "steel")
    for ring, (a0, a1, r0, r1, m, th) in enumerate(((0, -l * 0.98, r * 1.0, r * shut, outer, 0.03), (0.02, -l * 0.9, r * 0.93, r * shut * 0.93, inner, 0.015))):
        for i in range(petals):
            t = (i + 0.5 * ring) * 2 * math.pi / petals; h = math.pi / petals * (1.12 if ring == 0 else 1.2); rows = []
            for k in range(5):
                f = k / 4; y = a0 + (a1 - a0) * f; R = r0 + (r1 - r0) * f ** 1.4 + 0.012 * (i % 2); w = h * (1 - 0.1 * f); q = [(t - w, 0), (t, th * 0.5), (t + w, 0), (t + w, -th), (t - w, -th)]; rows.append([((R + d) * math.sin(b), y, (R + d) * math.cos(b)) for b, d in q])
            loft(rows, m, 0.004, 25)
    for i in range(petals // 2): t = (i + 0.25) * 4 * math.pi / petals; s, c = math.sin(t), math.cos(t); ram((s * r * 1.1, l * 0.25, c * r * 1.1), (s * r * 0.99, -l * 0.42, c * r * 0.99), 0.022)
    turned([(r * 0.93, 0.02), (r * 0.93, l * 0.7), (0.001, l * 0.7)], "black"); turned([(0.001, l * 0.1), (r * 0.12, l * 0.14), (r * 0.26, l * 0.4), (r * 0.3, l * 0.6)], "burnt")
    for i in range(28): t = i * 2 * math.pi / 28; s, c = math.sin(t), math.cos(t); loft([[(R * s + c * w, l * 0.5 + w * 0.8, R * c - s * w), (R * s + c * w, l * 0.5 + w * 0.8 + 0.008, R * c - s * w), (R * s - c * w, l * 0.5 - w * 0.8 + 0.008, R * c + s * w), (R * s - c * w, l * 0.5 - w * 0.8, R * c + s * w)] for R, w in ((r * 0.28, r * 0.05), (r * 0.92, r * 0.1))], "burnt")
    turned([(0.001, l * 0.62), (r * 0.9, l * 0.62)], tint + "-hot", caps=False); turned([(r * 0.9, l * 0.3), (r * 0.9, l * 0.62)], tint + "-hot")
    if flame:
        L = r * 9 * flame; R0 = r * shut * 0.9; rows = [(R0 * (1 - f) ** 0.75 * (1 + 0.22 * math.sin(min(1, f * 2.6) * math.pi)) + 0.004, -l * 0.55 - L * f) for f in np.linspace(0, 1, 40)]; o = turned(rows, tint + "-fire", angle=180); o.visible_shadow = False; o["fire"] = L
        o = turned([(q * 0.5, -l * 0.5 + (y + l * 0.55) * 0.62) for q, y in rows], tint + "-core", angle=180); o.visible_shadow = False

def pilot(suit="suit", helmet="helmet", stripe="red"):
    """Somebody at the stick, sitting at 0 and looking ahead."""
    ball(0, 0.02, 0.83, 0.155, helmet, 1.08); box(0, -0.12, 0.8, 0.2, 0.08, 0.2, helmet, 0.04)
    v = Hull([dict(y=0.02, w=0.13, t=0.1, b=0.09, z=0.83), dict(y=0.12, w=0.115, t=0.085, b=0.085, z=0.83), dict(y=0.182, w=0.05, t=0.035, b=0.035, z=0.825)], 2.4); v.mesh("visor", 40, 0.02)
    turned([(0.159, 0.0), (0.162, 0.0), (0.162, 0.03), (0.157, 0.03)], stripe, 0, 0.83)
    t = Hull([dict(y=-0.16, w=0.2, t=0.3, b=0.3, z=0.4), dict(y=0.0, w=0.235, t=0.33, b=0.36, z=0.37), dict(y=0.13, w=0.17, t=0.22, b=0.3, z=0.36)], 3); t.mesh(suit, 40, 0.03); turned([(0.105, -0.1), (0.125, -0.02), (0.115, 0.08)], "steel", 0, 0.7)
    for s in (-1, 1): pipe([(s * 0.23, 0, 0.6), (s * 0.31, 0.08, 0.38), (s * 0.24, 0.34, 0.3), (s * 0.17, 0.5, 0.32)], 0.06, suit, 14); ball(s * 0.165, 0.53, 0.33, 0.055, "black"); pipe([(s * 0.12, 0.05, 0.08), (s * 0.15, 0.45, 0.16), (s * 0.15, 0.62, -0.2)], 0.085, suit, 14); pipe([(s * 0.12, 0.13, 0.62), (s * 0.1, 0.155, 0.4), (s * 0.03, 0.15, 0.25)], 0.018, stripe, 8)
def seat(): box(0, -0.25, 0.5, 0.5, 0.12, 1.0, "leather", 0.05); box(0, -0.27, 1.0, 0.3, 0.1, 0.22, "leather", 0.05); box(0, 0.1, 0.02, 0.5, 0.6, 0.14, "leather", 0.05); [box(s * 0.29, 0.05, 0.22, 0.06, 0.6, 0.06, "steel", 0.015) for s in (-1, 1)]
def panel(w=0.8, screens=3):
    with at(0, 0.82, 0.3, rx=-28):
        box(0, 0, 0, w, 0.1, 0.4, "dark", 0.03)
        for i in range(screens): box((i - (screens - 1) / 2) * w / screens, -0.053, 0.03, w / screens * 0.8, 0.01, 0.2, ("screen", "screen2", "screen")[i % 3], 0.004)
        for i in range(12): box(-w * 0.42 + i * w * 0.84 / 11, -0.054, -0.13, 0.022, 0.012, 0.022, ("amber", "screen", "red-lamp", "dark")[i * 5 % 4], 0.002)
