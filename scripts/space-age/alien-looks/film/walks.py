"""Who walks how: each body's own way of the same real walk (gait.py), and what hangs from it (hang.py)."""
from gait import *; from hang import Hang
TALLS = {"liss-moon": 1.98, "liss-seer": 1.9, "liss-valk": 1.95, "kes-wyrm": 2.7, "hurn-ember": 2.45, "hurn-empress": 2.3, "kes-serpent": 2.1, "kes-mask": 1.86, "liss-tide": 2.15, "liss-silver": 1.98, "liss-star": 2.4, "liss-cup": 1.9, "liss-archer": 1.9, "liss-captain": 2.0, "liss-assassin": 1.9, "liss-mage": 1.92, "liss-guard": 1.93, "queen": 1.95, "suit": 1.98, "gator": 2.35, "man": 2.55, "woman-armour": 2.45, "woman": 2.45, "trader": 1.82, "lizard-queen": 2.15, "hunter": 2.3, "nyvaren": 1.98, "dark-elf-woman": 1.9, "pirate": 1.82, "grey": 2.5, "moth": 2.1, "seraphel": 2.2, "knight": 2.02, "emissary": 2.15, "ouranth": 3.4, "othraun": 2.9, "oressa": 2.2, "orrukai-sergeant": 2.1, "orrukai-captain": 2.28, "orrukai-scout": 1.8, "orrukai-woman": 1.9, "orrukai-breaker": 2.62, "mix-kessari": 2.2, "mix-gloomfin": 2.7, "mix-scholar": 2.45, "mix-keeper": 2.6}
HANGS = {"liss-moon": {"cape": (24, 4.0, 0.05, 0.6), "hair": (40, 5.0, 0.05)}, "liss-seer": {"hair": (60, 5.0, 0.05), "sleeveR": (26, 5.0, 0.03, 0.45), "sleeveL": (26, 5.0, 0.03, 0.45)}, "liss-valk": {"cape": (24, 4.0, 0.05, 0.6), "hair": (40, 5.0, 0.05)}, "hurn-ember": {"cape": (24, 4.0, 0.06, 0.6), "capeR": (24, 4.0, 0.05, 0.6), "capeL": (24, 4.0, 0.05, 0.6)}, "hurn-empress": {"sleeveR": (30, 5.0, 0.1, 0.6), "sleeveL": (30, 5.0, 0.1, 0.6)}, "kes-serpent": {"hair": (60, 5.0, 0.04)}, "kes-mask": {"hair": (60, 5.0, 0.05)}, "liss-tide": {"hair": (60, 5.0, 0.05), "sleeveR": (40, 5.0, 0.03, 0.3), "sleeveL": (40, 5.0, 0.03, 0.3), "feelR": (22, 4.0, 0.04, 0.5), "feelL": (22, 4.0, 0.04, 0.5)}, "liss-silver": {"hair": (60, 5.0, 0.06)}, "liss-star": {"hair": (40, 5.0, 0.05)}, "liss-cup": {"hair": (60, 5.0, 0.05), "sleeveR": (26, 5.0, 0.03, 0.45), "sleeveL": (26, 5.0, 0.03, 0.45)}, "liss-archer": {"cape": (22, 4.0, 0.12, 0.5), "capeR": (24, 4.0, 0.12, 0.5), "capeL": (24, 4.0, 0.12, 0.5)}, "liss-captain": {"cape": (22, 4.0, 0.12, 0.5), "capeR": (24, 4.0, 0.12, 0.5), "capeL": (24, 4.0, 0.12, 0.5)}, "liss-assassin": {"cape": (22, 4.0, 0.12, 0.5), "capeR": (24, 4.0, 0.12, 0.5), "capeL": (24, 4.0, 0.12, 0.5)}, "liss-mage": {"hair": (60, 5.0, 0.05), "sleeveR": (26, 5.0, 0.03, 0.45), "sleeveL": (26, 5.0, 0.03, 0.45)}, "liss-guard": {"hair": (60, 5.0, 0.06)}, "queen": {"hair": (14, 1.4, 0.10), "hairR": (22, 1.6, 0.13), "hairL": (22, 1.6, 0.13), "cape": (30, 2.2, 0.13), "capeR": (42, 2.2, 0.15), "capeL": (42, 2.2, 0.15)},
    "lizard-queen": {"sleeveR": (26, 5.0, 0.17, 0.7), "sleeveL": (26, 5.0, 0.17, 0.7)}, "grey": {"sleeveR": (26, 5.0, 0.13, 0.7), "sleeveL": (26, 5.0, 0.13, 0.7)}, "dark-elf-woman": {"cape": (24, 3.5, 0.12, 0.45)}, "knight": {"cape": (22, 4.0, 0.12, 0.6), "capeR": (24, 4.0, 0.12, 0.6), "capeL": (24, 4.0, 0.12, 0.6)},
    "mix-keeper": {"cape": (14, 5.0, 0.12, 0.6), "capeR": (16, 5.0, 0.14, 0.6), "capeL": (16, 5.0, 0.14, 0.6)}, "mix-gloomfin": {"lure": (160, 7.0, 0.0, 0.8)}, "mix-kessari": {"keg": (3, 2.5, 0.0, 1.0)}, "orrukai-woman": {"trunk": (300, 14.0, 0.0, 0.8)}, "orrukai-scout": {"trunk": (300, 14.0, 0.0, 0.8), "cape": (22, 4.0, 0.12, 0.5), "capeR": (24, 4.0, 0.14, 0.5), "capeL": (24, 4.0, 0.14, 0.5)}, "orrukai-sergeant": {"trunk": (300, 14.0, 0.0, 0.8)}, "orrukai-captain": {"trunk": (300, 14.0, 0.0, 0.8), "cape": (20, 4.0, 0.12, 0.5), "capeR": (22, 4.0, 0.14, 0.5), "capeL": (22, 4.0, 0.14, 0.5)}}
def hung(who, act, long_, wind=lambda t: (0, 0, 0)):
    """The same moves, with hair and cape that follow."""
    def make(b):
        go = act(b); h = Hang(b, go, HANGS[who], max(long_, 3.2 * getattr(go, "beat", 1.0)), wind=wind)
        def f(t): p, at, face = go(t); p.setdefault("way", {}).update(h(t)); return p, at, face
        f.beat = getattr(go, "beat", 1.0); f.long_ = getattr(go, "long_", 0); return f
    make.of = act; return make
def crumbs(b):
    """Loose bits of hair that hang on the hips' bones would float behind her: gone."""
    import bmesh; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    me = b.skin.data; n = len(me.vertices); P = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); E = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", E); E = E.reshape(-1, 2); lab = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)), False)[1]; c = np.bincount(lab); mid = np.stack([np.bincount(lab, P[:, k]) / c for k in range(3)], 1); names = {g.index: g.name for g in b.skin.vertex_groups}; hair = np.array([sum(w.weight for w in v.groups if names[w.group].startswith("hair")) for v in me.vertices]); part = np.bincount(lab, hair) / c; bad = (c < 400) & (part < 0.5) & (mid[:, 1] > 0.08) & (mid[:, 2] > -0.05); print("loose bits gone", int(bad.sum())); m = bmesh.new(); m.from_mesh(me); m.verts.ensure_lookup_table(); bmesh.ops.delete(m, geom=[m.verts[i] for i in np.flatnonzero(bad[lab])], context="VERTS"); m.to_mesh(me); m.free()
def queen_(b): crumbs(b); return Gait(b, beat=1.28, stride=1.04, bend=0.6, sway=0.03, roll=4.5, twist=8, chest=5, arms=0.68, elbow=0.42, wide=0.022, out=6, lean=0, arm_out=9)
def trader_(b): return Gait(b, beat=1.12, stride=0.92, bend=0.7, sway=0.03, roll=4, twist=7, chest=6, arms=0.9, elbow=0.9, wide=0.05, out=9, lean=2, arm_out=13, extra=lambda t, c: {"tail": trailing(len(b.tails), c + 0.30, high=-14, swing=0.30, beat=1.0, late=0.75)})   # (busy and quick)
def lizard_queen_(b): return Gait(b, beat=1.5, stride=0.62, bend=0.5, sway=0.022, roll=2.4, twist=4, chest=3, arms=0.4, elbow=0.55, wide=0.03, out=6, lean=-0.5, arm_out=11, fold=0.6, flick=0.6)   # (slow, heavy, upright)
def hunter_(b):   # (the hive's hunter: bent legs, on its toes; the upper arms held ready, the lower ones swing, the feelers never still)
    def more(t, c):
        w = 2 * math.pi * c; way = {}
        for q, sg in (("L", 1), ("R", -1)):
            sw = sg * math.cos(w); way[f"arm{q}"] = (sg * 0.55, 0.05 - 0.10 * sw, -0.80); way[f"fore{q}"] = (sg * 0.10, -0.80 - 0.08 * sw, -0.42 + 0.05 * sw); a, d = 0.06 - 0.30 * sw, -0.30 - 0.34 * sw; way[f"limb{q}1"] = (sg * 0.36, a, -1); way[f"limb{q}2"] = (sg * 0.16, d, -1)
        p = {"way": way, "hand" + "L": (10, 0, 0), "handR": (10, 0, 0), "head": (4 + 2 * math.sin(2 * w), 0, 9 * math.sin(w / 2))}
        for q, sg in (("L", 1), ("R", -1)):
            for k in range(1, 7): late = 0.7 * k; p[f"feel{q}{k}"] = (3.5 * math.sin(2 * w - late + sg), sg * 4.0 * math.sin(w - late + 0.6 * sg), 3.0 * math.sin(3 * w - late))
        return p
    g = Gait(b, beat=1.24, stride=0.95, bend=0.75, sway=0.03, roll=3, twist=7, chest=6, wide=0.09, out=10, lean=9, crouch=(12, 34), heel=0.1, fold=0.55, still=("armL", "armR"), extra=None); base = g.limbs
    def limbs(p, rise): q = base(p, rise); m = more(0, p); q["way"].update(m.pop("way")); q.update(m); return q
    g.limbs = limbs; return g
def gator_(b): return Gait(b, beat=1.42, stride=0.78, bend=0.85, sway=0.05, roll=4, twist=7, chest=6, arms=0.6, elbow=0.7, wide=0.10, out=14, lean=2, arm_out=20, still=("armL",), extra=lambda t, c: {"tail": trailing(len(b.tails), c + 0.30, high=-3, swing=0.26, beat=1.0, late=0.6)})   # (Gorzhun: a great weight that need not hurry; the left hand stays in its pocket)
def suit_(b):   # (the serpent in the suit: smooth, unhurried; the head sways on the long neck, the tongue flicks)
    def more(t, c): w = 2 * math.pi * c; k = math.sin(4 * w) * max(0, math.sin(w)) ** 6; return {"neck": (2.5 * math.sin(2 * w - 0.6), 0, 4 * math.sin(w - 0.4) - 14), "head": (2, 0, -26 - 3 * math.sin(w - 0.4)), "tongue1": (22 * k, 0, 0), "tongue2": (34 * k, 0, 0)}
    return Gait(b, beat=1.24, stride=0.92, bend=0.6, sway=0.035, roll=2.5, twist=6, chest=5, arms=0.55, elbow=1.1, wide=0.055, out=8, lean=0, arm_out=12, extra=more)
def nyvaren_(b): return Gait(b, beat=1.18, stride=1.02, bend=0.7, sway=0.028, roll=2.5, twist=7, chest=7, arms=0.85, elbow=0.6, wide=0.045, out=8, lean=0.5, arm_out=13)
def dark_elf_woman_(b): return Gait(b, beat=1.12, stride=1.05, bend=0.65, sway=0.03, roll=4.5, twist=8, chest=6, arms=0.8, elbow=0.6, wide=0.02, out=5, lean=1, arm_out=12)
def pirate_(b): return Gait(b, beat=1.12, stride=1.06, bend=0.8, sway=0.04, roll=4, twist=8, chest=8, arms=1.05, elbow=0.8, wide=0.055, out=11, lean=2, arm_out=14)   # (broad and at ease)
PETALS = {"petal": (5, 1.0, 0.9), "leaf": (5, 0.8, 0.7), "frond": (4, 0.7, 0.6)}   # (how many bones, how much, how late)
def drift(b, c, go, look=0.0):   # (the Ouranth have no step: they hang above the ground, breathe slowly, and long petals follow; c goes round once, go: 0 resting, 1 under way)
    w = 2 * math.pi * c; way = {}; p = {"way": way, "sink": -0.10 - 0.012 * math.sin(w), "shift": (0.006 * math.sin(w + 1), 0), "hips": (7 * go + 0.8 * math.sin(w), 0.8 * math.sin(w + 0.7), 0), "spine": (1.5 * go + 0.6 * math.sin(w - 0.5), 0, 0), "chest": (-3 * go + 1.0 * math.sin(w - 0.9), 0, 0.3 * look), "neck": (-2 * go, 0, 0.3 * look), "head": (1.0 * math.sin(w - 1.4), 0, look), "look": 1.0, "twist": {}}
    for q, sg in (("L", 1), ("R", -1)):
        way[f"arm{q}"] = (sg * (0.50 - 0.08 * go), 0.10 + 0.12 * go, -0.80); way[f"fore{q}"] = (sg * 0.50, -0.34 + 0.25 * go + 0.04 * math.sin(w + sg), -0.70); p[f"hand{q}"] = (4 * math.sin(w - 0.8), 0, 0)
        for k, n in enumerate(("leg", "shin")): way[f"{n}{q}"] = (sg * (0.05 + 0.02 * math.sin(w + k)), (0.10 + 0.22 * k) * (0.3 + go) + 0.05 * math.sin(w - 0.9 * k), -1)
        for n, (many, much, late) in PETALS.items():
            for k in range(1, many): p[f"{n}{q}{k}"] = (much * ((2.5 + 3.5 * go) * math.sin(w - late * k + (0.5 if q == "L" else 0)) + 4.5 * go), sg * -much * (1.2 + 1.8 * math.sin(w - late * k - 0.8)), 0)
    for k in range(1, 5): p[f"spike{k}"] = ((2 + 2 * go) * math.sin(w - 0.8 * k) + 4.0 * go, 1.5 * math.sin(w - 0.7 * k + 1), 0)
    return p
def ouranth_(b):
    f = lambda t: (drift(b, t / 3.2, 1.0), (0, 0), 0); f.beat = 3.2; f.long_ = 1.15 * 3.2 / b.scale; return f
def ouranth_rest(b, kind):   # (resting: 8 seconds; speaking: both hands rise slowly, palms open, and sink)
    long_ = 9.0 if kind == "talk" else 8.0; ease = lambda v: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, v)))
    def act(t):
        w = 2 * math.pi * t / long_; p = drift(b, 2 * t / long_, 0.0, 7 * math.sin(w - 0.4))
        if kind == "talk":
            for q, sg, a, e in (("R", -1, 0.8, 4.6), ("L", 1, 1.3, 7.2)): k = ease((t - a) / 1.4) * (1 - ease((t - e) / 1.6)); g = p["way"]; g[f"arm{q}"] = (sg * (0.50 + 0.10 * k), 0.10 - 0.30 * k, -0.80); g[f"fore{q}"] = (sg * (0.50 + 0.15 * k), -0.34 - 0.55 * k, -0.70 + 1.0 * k); p["twist"][f"hand{q}"] = -sg * 45 * k
        return p, (0, 0), 0
    return act, long_
def serpent_rest(b, kind):   # (Ozhara's guard lies in her coil and never walks: the body sways above it, the head looks about, the tip of the tail is never still; speaking she bends forward a little)
    long_ = 9.0 if kind == "talk" else 8.0; talk = kind == "talk"
    def act(t):
        w = 2 * math.pi * t / long_; look = (6 if talk else 15) * (0.75 * math.sin(w - 0.4) + 0.35 * math.sin(2 * w + 1.0)); word = max(0.0, math.sin(w - 0.6)) ** 2 if talk else 0.0; nod = (1.6 * math.sin(4 * w + 0.4) + 1.2 * math.sin(7 * w + 1)) if talk else 0.8 * math.sin(w + 1)
        p = {"sink": 0, "shift": (0, 0), "hips": (0, 0, 0), "spine": (0.9 * math.sin(w - 0.3) + 2.0 * word, 2.0 * math.sin(w), 1.5 * math.sin(w + 0.5)), "chest": (-0.9 * math.sin(w - 0.3) - 1.0 * math.sin(2 * w) + 1.5 * word, -2.6 * math.sin(w - 0.5), 1.8 * math.sin(w - 0.2)), "neck": (0, 0, look * 0.3), "head": (nod, 1.2 * math.sin(2 * w), look), "look": 1.0, "way": {}}
        for k in range(1, 6): p[f"tail{k}"] = (0.6 * k * math.sin(2 * w - 0.7 * k), 0.5 * k * math.sin(w - 0.6 * k), (0.4 if k < 3 else 1.2 * k) * math.sin(2 * w - 0.8 * k + 0.6))
        return p, (0, 0), 0
    return act, long_
def ribbons(c, much=1.0):   # (his long ribbons drift as if he still stood in the sea)
    w = 2 * math.pi * c; return {f"fan{q}{k}": (much * 5 * math.sin(w - 0.8 * k + sg), sg * much * 3.0 * math.sin(w - 0.8 * k), much * 3.0 * math.sin(w - 0.7 * k + 1)) for q, sg in (("L", 1), ("R", -1)) for k in range(1, 5)}
def othraun_(b): return Gait(b, beat=1.6, stride=0.72, bend=0.65, sway=0.03, roll=2.5, twist=4, chest=3, arms=0.45, elbow=0.5, wide=0.10, out=12, lean=0.5, arm_out=22, fold=0.6, flick=0.6, still=("armR",), extra=lambda t, c: ribbons(c))   # (an emperor under the weight of the sea)
def oressa_(b): return Gait(b, beat=1.35, stride=0.42, bend=0.45, sway=0.022, roll=2.6, twist=5, chest=4, arms=0.5, elbow=0.5, wide=0.03, out=3, lean=-0.5, arm_out=17, fold=0.45, flick=0.4)   # (small steps in a tight gown, hips that swim)
def emissary_(b): return Gait(b, beat=1.45, stride=0.6, bend=0.5, sway=0.018, roll=2.0, twist=4, chest=3, arms=0.35, elbow=0.45, wide=0.05, out=4, lean=0, arm_out=6, fold=0.5, flick=0.5)   # (a diplomat: unhurried, small steps under a long robe)
def grey_(b): return Gait(b, beat=1.75, stride=0.6, bend=0.5, sway=0.016, roll=1.4, twist=3, chest=2, arms=0.25, elbow=0.7, wide=0.05, out=-4, lean=0, arm_out=9, fold=0.5, flick=0.5)   # (slow, nearly gliding)
def man_(b):   # (the warlord: broad, heavy, in no hurry; the arm with the axe hangs and hardly swings)
    g = Gait(b, beat=1.36, stride=0.92, bend=0.9, sway=0.05, roll=4, twist=8, chest=8, arms=0.75, elbow=0.6, wide=0.085, out=14, lean=4, arm_out=19, still=("armL",)); base = g.limbs
    def limbs(p, rise): q = base(p, rise); q["way"].update(axe(0.10 * math.cos(2 * math.pi * p))); q["handL"] = (0, 0, 0); q["head"] = (0, 0, -16); return q
    g.limbs = limbs; return g
def axe(sw): return {"armL": (0.34, 0.06 + sw * 0.7, -1), "foreL": (0.16, 0.10 + sw, -1)}
def woman_(b): return Gait(b, beat=1.26, stride=1.0, bend=0.75, sway=0.035, roll=4.5, twist=8, chest=6, arms=0.8, elbow=0.6, wide=0.045, out=8, lean=2, arm_out=15, extra=lambda t, c: {"tail": trailing(len(b.tails), c + 0.30, high=4, swing=0.28, beat=1.0, late=0.6)})
def moth_more(c, feel=True):   # (the four-armed people of the Velune: the lower hands folded before the belt, the wings half closed behind, always breathing a little; c goes round once in a step or a round)
    w = 2 * math.pi * c; way = {}; p = {"way": way}; open_ = 0.07 * math.sin(w) + 0.03 * math.sin(2 * w + 1)
    for q, sg in (("L", 1), ("R", -1)):
        way[f"wing{q}1"] = (sg * (0.42 + open_), 0.86, 0.28); way[f"wing{q}2"] = (sg * (0.30 + open_ * 1.5), 0.62, 0.66); way[f"fan{q}1"] = (sg * (0.24 + open_ * 0.8), 0.46, -0.72); way[f"fan{q}2"] = (sg * (0.20 + open_), 0.32, -0.80)
        way[f"limb{q}1"] = (sg * 0.42, 0.04 + 0.03 * math.sin(w + sg), -1); way[f"limb{q}2"] = (-sg * 0.46, -0.62, -0.10 + 0.02 * math.sin(2 * w)); way[f"limb{q}3"] = (-sg * 0.75, -0.45, -0.12)
        for k in range(1, 4 if feel else 1): late = 0.6 * k; p[f"feel{q}{k}"] = (3.0 * math.sin(2 * w - late + sg), sg * 3.0 * math.sin(w - late + 0.5 * sg), 2.5 * math.sin(3 * w - late))
    return p
def moth_(b, **own):
    g = Gait(b, **{**dict(beat=1.3, stride=0.86, bend=0.55, sway=0.022, roll=3, twist=5, chest=4, arms=0.45, elbow=0.6, wide=0.03, out=5, lean=1, arm_out=12, fold=0.6), **own}); base = g.limbs   # (light on its feet)
    def limbs(p, rise): q = base(p, rise); m = moth_more(p, "feelR1" in b.head); q["way"].update(m.pop("way")); q.update(m); return q
    g.limbs = limbs; return g
def seraphel_(b): return moth_(b, beat=1.5, stride=0.8, arms=0.35, sway=0.018, roll=2, twist=4)   # (slower than her people, very upright)
def knight_(b): return Gait(b, beat=1.45, stride=0.84, bend=0.7, sway=0.045, roll=3, twist=5, chest=4, arms=0.5, elbow=0.5, wide=0.09, out=11, lean=1, arm_out=17)   # (the silent guard in iron: slow, heavy, never in a hurry)
def sergeant_(b): return Gait(b, beat=1.16, stride=1.08, bend=0.5, sway=0.035, roll=3, twist=7, chest=6, arms=0.65, elbow=0.45, wide=0.085, out=9, lean=4, arm_out=20)   # (soldiers for hire: a marching step, a heavy pack)
def captain_(b): return Gait(b, beat=1.3, stride=1.04, bend=0.45, sway=0.04, roll=3, twist=6, chest=6, arms=0.6, elbow=0.55, wide=0.085, out=10, lean=1, arm_out=18)   # (nobody hurries the captain)
def scout_(b): return Gait(b, beat=1.04, stride=1.12, bend=0.85, sway=0.026, roll=2.5, twist=7, chest=7, arms=0.7, elbow=0.8, wide=0.06, out=6, lean=5, arm_out=21)   # (light and quick, bent a little forward)
def orrukai_woman_(b): return Gait(b, beat=1.12, stride=1.06, bend=0.7, sway=0.03, roll=4, twist=7, chest=6, arms=0.75, elbow=0.6, wide=0.035, out=6, lean=2, arm_out=16)
def liss_seer_(b): return Gait(b, beat=1.36, stride=0.72, bend=0.55, sway=0.02, roll=2.5, twist=5, chest=3, arms=0.4, elbow=0.6, wide=0.035, out=6, lean=2.5, arm_out=32)   # (an old seer: slow and sure, never in a hurry)
def liss_mage_(b): return Gait(b, beat=1.24, stride=0.9, bend=0.6, sway=0.022, roll=3, twist=6, chest=4, arms=0.5, elbow=0.5, wide=0.03, out=5, lean=0, arm_out=32)   # (a scholar in long robes: calm, short steps)
def liss_assassin_(b): return Gait(b, beat=1.08, stride=1.08, bend=0.8, sway=0.032, roll=4.5, twist=8, chest=6, arms=0.6, elbow=0.6, wide=0.035, out=6, lean=2.5, arm_out=20)   # (a soldier of the night: quick, low, the blades held away)
def liss_captain_(b): return Gait(b, beat=1.16, stride=1.0, bend=0.75, sway=0.035, roll=3.5, twist=6, chest=6, arms=0.75, elbow=0.6, wide=0.06, out=9, lean=1, arm_out=20)   # (captain of the guard: broad, unhurried)
def liss_archer_(b): return Gait(b, beat=1.1, stride=1.05, bend=0.85, sway=0.032, roll=4, twist=7, chest=5, arms=0.45, elbow=0.5, wide=0.035, out=6, lean=2.5, arm_out=20)   # (the scout: soft knees, the bow kept quiet)
def liss_cup_(b): return Gait(b, beat=1.4, stride=0.55, bend=0.45, sway=0.012, roll=1.2, twist=2, chest=1.5, wide=0.03, out=3, lean=0, still=("armL", "armR"), fold=0.45, flick=0.4)   # (she carries a full cup: small steps under a long robe, nothing spills)
def liss_star_(b): return Gait(b, beat=1.9, stride=0.42, bend=0.4, sway=0.012, roll=1.2, twist=2.5, chest=2, wide=0.03, out=2, lean=0, still=("armL", "armR"), fold=0.4, flick=0.3)   # (the keeper of the oldest tree: her gown trails over the ground, one hand stays raised)
def liss_silver_(b): return Gait(b, beat=1.2, stride=0.95, bend=0.7, sway=0.03, roll=3, twist=4, chest=3, wide=0.06, out=9, lean=0, still=("armL", "armR"))   # (the city guard of the sea Liss: arms crossed, unhurried)
def liss_tide_(b): return Gait(b, beat=1.6, stride=0.5, bend=0.4, sway=0.014, roll=1.4, twist=2.5, chest=2, wide=0.03, out=2, lean=0, still=("armL", "armR"), fold=0.4, flick=0.3)   # (a Tidemother of the sea Liss: she glides, her sleeves trail over the ground)
def kes_mask_(b): return Gait(b, beat=1.15, stride=0.72, bend=0.5, sway=0.02, roll=2.5, twist=4, chest=3, wide=0.03, out=3, lean=0.5, still=("armL", "armR"), fold=0.45, flick=0.4)   # (the mask maker of the bazaar: brisk under a wide skirt, hands ready at her belt)
def hurn_empress_(b): return Gait(b, beat=1.5, stride=0.5, bend=0.4, sway=0.016, roll=2, twist=3.5, chest=2.5, arms=0.3, elbow=0.4, wide=0.03, out=2, lean=-0.5, arm_out=17, fold=0.4, flick=0.3)   # (Empress Vharenne: her gown burns and trails; she is never in a hurry)
def hurn_ember_(b): return Gait(b, beat=1.24, stride=0.94, bend=0.65, sway=0.028, roll=3.5, twist=6, chest=4, arms=0.6, elbow=0.5, wide=0.035, out=6, lean=0.5, arm_out=22, still=("armR",))   # (Tharsika: she strides, the staff upright in her right hand)
def wag(c, much=1.0): w = 2 * math.pi * c; return {f"tail{k}": (0, 0, much * a * math.sin(w - 0.7 * k)) for k, a in ((4, 1.5), (5, 3.0), (6, 6.0))}   # (a tail that lies on the ground: only its end moves)
def kes_wyrm_(b): return Gait(b, beat=1.5, stride=0.8, bend=0.65, sway=0.035, roll=3, twist=5, chest=4, arms=0.55, elbow=0.6, wide=0.075, out=8, lean=2, arm_out=16, extra=lambda t, c: wag(c))   # (Urrashan, lord of the desert clans: tall, slow, the cloak trails over the sand)
def liss_moon_(b): return Gait(b, beat=1.14, stride=1.0, bend=0.7, sway=0.034, roll=3.5, twist=6, chest=4, arms=0.6, elbow=0.6, wide=0.08, out=6, lean=0.5, arm_out=10)   # (the captain of a Goldenwing: calm long steps, used to a deck)
def liss_valk_(b): return Gait(b, beat=1.12, stride=1.0, bend=0.7, sway=0.034, roll=3.5, twist=6, chest=4, arms=0.55, elbow=0.5, wide=0.045, out=6, lean=0.5, arm_out=17, still=("armR",))   # (the commander of the sea Liss guard: upright, the blade held away from her leg)
def liss_guard_(b): return Gait(b, beat=1.1, stride=1.08, bend=0.7, sway=0.03, roll=4, twist=7, chest=6, arms=0.8, elbow=0.55, wide=0.04, out=6, lean=1, arm_out=15)   # (Thaleira's guard: upright, quiet, quick)
def breaker_(b): return Gait(b, beat=1.5, stride=0.88, bend=0.8, sway=0.05, roll=3, twist=5, chest=4, arms=0.5, elbow=0.5, wide=0.13, out=9, lean=2, arm_out=20)   # (a machine with somebody in it: each step lands)
def carrier_(b): return Gait(b, beat=1.34, stride=0.86, bend=0.7, sway=0.04, roll=3, twist=4, chest=3, wide=0.13, out=14, lean=3, still=("armL", "armR"), extra=lambda t, c: {"tail": trailing(len(b.tails), c + 0.30, high=-6, swing=0.26, beat=1.0, late=0.7)})   # (the Kessari's water carrier: the staff in one hand, the full keg in the other)
def deep_worker_(b): return Gait(b, beat=1.5, stride=0.8, bend=0.7, sway=0.06, roll=4, twist=6, chest=4, arms=0.45, elbow=0.6, wide=0.16, out=16, lean=2, arm_out=32, crouch=(4, 24), still=("armR",))   # (the Naiun's deep worker: hunched, heavy, wades as if the sea were still round him)
WALKS = {"liss-moon": hung("liss-moon", liss_moon_, 4.0), "liss-seer": hung("liss-seer", liss_seer_, 5.0), "liss-valk": hung("liss-valk", liss_valk_, 4.0), "kes-wyrm": kes_wyrm_, "hurn-ember": hung("hurn-ember", hurn_ember_, 4.0), "hurn-empress": hung("hurn-empress", hurn_empress_, 5.0), "kes-mask": hung("kes-mask", kes_mask_, 4.0), "liss-tide": hung("liss-tide", liss_tide_, 5.0), "liss-silver": hung("liss-silver", liss_silver_, 4.0), "liss-star": hung("liss-star", liss_star_, 5.0), "liss-cup": hung("liss-cup", liss_cup_, 4.0), "liss-archer": hung("liss-archer", liss_archer_, 4.0), "liss-captain": hung("liss-captain", liss_captain_, 4.0), "liss-assassin": hung("liss-assassin", liss_assassin_, 4.0), "liss-mage": hung("liss-mage", liss_mage_, 4.0), "liss-guard": hung("liss-guard", liss_guard_, 4.0), "mix-scholar": emissary_, "mix-keeper": hung("mix-keeper", grey_, 5.0), "mix-gloomfin": hung("mix-gloomfin", deep_worker_, 4.5), "mix-kessari": hung("mix-kessari", carrier_, 5.0), "orrukai-scout": hung("orrukai-scout", scout_, 4.0), "orrukai-woman": hung("orrukai-woman", orrukai_woman_, 4.0), "orrukai-breaker": breaker_, "orrukai-sergeant": hung("orrukai-sergeant", sergeant_, 4.0), "orrukai-captain": hung("orrukai-captain", captain_, 5.0), "oressa": oressa_, "othraun": othraun_, "ouranth": ouranth_, "emissary": emissary_, "knight": hung("knight", knight_, 5.0), "moth": moth_, "seraphel": seraphel_, "man": man_, "gator": gator_, "suit": suit_, "woman": woman_, "woman-armour": woman_, "nyvaren": nyvaren_, "pirate": pirate_, "dark-elf-woman": hung("dark-elf-woman", dark_elf_woman_, 4.0), "grey": hung("grey", grey_, 5.0), "hunter": hunter_, "queen": hung("queen", queen_, 4.0), "trader": trader_, "lizard-queen": hung("lizard-queen", lizard_queen_, 5.0)}
def rest_(b):
    """Standing: the weight on one leg, breath, and the head that comes round slowly."""
    g = queen_(b); base = g.limbs(0.27, 0)
    def act(t):
        w = 2 * math.pi * t / 4.4; look = between([(0, {"a": 16}), (0.5, {"a": 16}), (1.9, {"a": -12}), (3.4, {"a": -14})])(t)["a"]; e = 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, t / 3.0))); q = {"L": (-0.045, 0.02, 0, 0), "R": (0.03, 0.02, 0, 0), "sink": 0.012 + 0.002 * math.sin(w), "shift": (0.030 + 0.006 * e, 0), "hips": (0, -4.0 - 0.6 * e, 2), "spine": (0, 2.6, -1), "chest": (-1.1 * math.sin(w), 2.4, -2), "neck": (0, 0, look * 0.35), "head": (-1.5, 2.5, look), "look": 1.0}
        o = math.sin(rad(8)); q["way"] = {"armL": (o, -0.04, -1), "armR": (-o, 0.02, -1), "foreL": (0.02, -0.24, -1), "foreR": (-0.02, -0.17, -1)}; return q, (0, 0), 0
    return act
STANDS = {"queen": lambda long_, wind=lambda t: (0, 0, 0): hung("queen", rest_, long_, wind)}
