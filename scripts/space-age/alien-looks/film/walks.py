"""Who walks how: each body's own way of the same real walk (gait.py), and what hangs from it (hang.py)."""
from gait import *; from hang import Hang
TALLS = {"queen": 1.95, "suit": 1.98, "man": 2.55, "woman-armour": 2.45, "woman": 2.45}
HANGS = {"queen": {"hair": (14, 1.4, 0.10), "hairR": (22, 1.6, 0.13), "hairL": (22, 1.6, 0.13), "cape": (30, 2.2, 0.13), "capeR": (42, 2.2, 0.15), "capeL": (42, 2.2, 0.15)}}
def hung(who, act, long_, wind=lambda t: (0, 0, 0)):
    """The same moves, with hair and cape that follow."""
    def make(b):
        go = act(b); h = Hang(b, go, HANGS[who], long_, wind=wind)
        def f(t): p, at, face = go(t); p.setdefault("way", {}).update(h(t)); return p, at, face
        f.beat = getattr(go, "beat", 1.0); f.long_ = getattr(go, "long_", 0); return f
    return make
def crumbs(b):
    """Loose bits of hair that hang on the hips' bones would float behind her: gone."""
    import bmesh; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    me = b.skin.data; n = len(me.vertices); P = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); E = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", E); E = E.reshape(-1, 2); lab = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)), False)[1]; c = np.bincount(lab); mid = np.stack([np.bincount(lab, P[:, k]) / c for k in range(3)], 1); names = {g.index: g.name for g in b.skin.vertex_groups}; hair = np.array([sum(w.weight for w in v.groups if names[w.group].startswith("hair")) for v in me.vertices]); part = np.bincount(lab, hair) / c; bad = (c < 400) & (part < 0.5) & (mid[:, 1] > 0.08) & (mid[:, 2] > -0.05); print("loose bits gone", int(bad.sum())); m = bmesh.new(); m.from_mesh(me); m.verts.ensure_lookup_table(); bmesh.ops.delete(m, geom=[m.verts[i] for i in np.flatnonzero(bad[lab])], context="VERTS"); m.to_mesh(me); m.free()
def queen_(b): crumbs(b); return Gait(b, beat=1.28, stride=1.04, bend=0.6, sway=0.03, roll=4.5, twist=8, chest=5, arms=0.68, elbow=0.42, wide=0.022, out=6, lean=0, arm_out=9)
WALKS = {"queen": hung("queen", queen_, 4.0)}
def rest_(b):
    """Standing: the weight on one leg, breath, and the head that comes round slowly."""
    g = queen_(b); base = g.limbs(0.27, 0)
    def act(t):
        w = 2 * math.pi * t / 4.4; look = between([(0, {"a": 16}), (0.5, {"a": 16}), (1.9, {"a": -12}), (3.4, {"a": -14})])(t)["a"]; e = 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, t / 3.0))); q = {"L": (-0.045, 0.02, 0, 0), "R": (0.03, 0.02, 0, 0), "sink": 0.012 + 0.002 * math.sin(w), "shift": (0.030 + 0.006 * e, 0), "hips": (0, -4.0 - 0.6 * e, 2), "spine": (0, 2.6, -1), "chest": (-1.1 * math.sin(w), 2.4, -2), "neck": (0, 0, look * 0.35), "head": (-1.5, 2.5, look), "look": 1.0}
        o = math.sin(rad(8)); q["way"] = {"armL": (o, -0.04, -1), "armR": (-o, 0.02, -1), "foreL": (0.02, -0.24, -1), "foreR": (-0.02, -0.17, -1)}; return q, (0, 0), 0
    return act
STANDS = {"queen": lambda long_, wind=lambda t: (0, 0, 0): hung("queen", rest_, long_, wind)}
