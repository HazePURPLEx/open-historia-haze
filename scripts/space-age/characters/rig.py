"""Bones, moves and one file for the game: metres, feet on 0, facing +z, with `walk <metres a second>`, `stand` and `talk`, each a round that closes. The face moves by offsets (eyelids, jaw, lips), the rest by bones.
python rig.py <folder of bake.py> <face.npz> <under.npz> <bare.json> <who.json> <out.glb> [plain: without the moving face, for the far file] """
import bpy, json, math, struct, sys, cv2, numpy as np   # (bpy first: it brings mathutils)
from mathutils import Vector
from scipy.ndimage import gaussian_filter1d
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
sys.path.insert(0, __file__.rsplit("/", 1)[0]); from moving import Body; from gait import Gait; from hang import Hang; import skirt, cv2; from paint import dressed, eye, lashes
folder, face, under, bare, who, out = sys.argv[1:7]; simple = "plain" in sys.argv[7:]; it = json.load(open(who)); L = dict(np.load(f"{folder}/light.npz")); f = np.load(face); u = np.load(under); UJ = {k: np.array(v) for k, v in json.loads(str(u["joints"])).items()}
soft = lambda v, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
# --- bones ---
J = {k: np.array(v, float) for k, v in it["joints"].items()}
J |= {k: UJ[k] for s in "LR" for k in (f"clav{s}", f"arm{s}") if k in UJ}
for s in "LR": J[f"leg{s}"], J[f"shin{s}"], J[f"foot{s}"], J[f"toe{s}"], J[f"fore{s}"], J[f"hand{s}"], J[f"tip{s}"] = (UJ[k] for k in (f"upperleg01.{s}", f"lowerleg01.{s}", f"foot.{s}", f"toe.{s}", f"elbow{s}", f"hand{s}", f"tip{s}"))
for s, b in zip("RL", f["balls"]): J[f"eye{s}"] = b
LINE = [("hips", "spine", None), ("spine", "chest", "hips"), ("chest", "neck", "spine"), ("neck", "head", "chest"), ("head", "top", "neck")]
for s in "LR": LINE += [(f"clav{s}", f"arm{s}", "chest"), (f"arm{s}", f"fore{s}", f"clav{s}"), (f"fore{s}", f"hand{s}", f"arm{s}"), (f"hand{s}", f"tip{s}", f"fore{s}"), (f"leg{s}", f"shin{s}", "hips"), (f"shin{s}", f"foot{s}", f"leg{s}"), (f"foot{s}", f"toe{s}", f"shin{s}")]
if "skirt0a" in UJ: J |= {k: v for k, v in UJ.items() if k.startswith("skirt")}; LINE += [(f"skirt{k}{a}", f"skirt{k}{c}", h or f"skirt{k}a") for k in range(skirt.MANY) for a, c, h in (("a", "b", "hips"), ("b", "c", None))]
hairs = [k for k in J if k.startswith("hair")]; LINE += [(f"hair{k}", f"hair{k + 1}", "head" if k == 1 else f"hair{k - 1}") for k in range(1, len(hairs))]
names = [l[0] for l in LINE] + ["eyeL", "eyeR"]; up = {l[0]: l[2] for l in LINE} | {"eyeL": "head", "eyeR": "head"}; at = {n: i for i, n in enumerate(names)}
# --- how much each bone pulls each point ---
def one(n, name): W = np.zeros((n, len(names))); W[:, at[name]] = 1; return W
def trunk(P):
    W = np.zeros((len(P), len(names))); z = P[:, 2]; a, c, k = soft(z, 1.05, 1.20), soft(z, 1.20, 1.38), soft(z, 1.525, 1.585) * (np.hypot(P[:, 0], P[:, 1]) < 0.105); h = soft(z, 1.575, 1.635) * (k > 0)
    W[:, at["hips"]] = 1 - a; W[:, at["spine"]] = a * (1 - c); W[:, at["chest"]] = a * c; W = W * (1 - k)[:, None]; W[:, at["neck"]] += k * (1 - h); W[:, at["head"]] += k * h; return W
V, T, lab, n0 = f["V"], f["T"], f["lab"], int(f["n0"]); n = len(V); W = trunk(V)
F = T[lab == 1]; c = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(n, n)), False)[1]; many = np.bincount(c[F[:, 0]], minlength=c.max() + 1); hair = np.zeros(n, bool); hair[F[many[c[F[:, 0]]] > 400]] = True; hair = np.isin(np.arange(n), F) if "pale" in it["place"] else hair & ~((np.abs(V[:, 0]) < 0.055) & (V[:, 1] < -0.05) & (V[:, 2] < 1.53))   # (small grey patches are silver on the clothes)
wear = np.zeros(n, bool); wear[T[lab == 2]] = True; wear[T[lab == 1]] = True; wear[T[(lab == 0) & (np.abs(V[T][..., 0]) > 0.12).all(1) & (V[T][..., 2] < 1.56).all(1)]] |= "lace" in it; wear &= ~hair & (V[:, 2] < 1.56)
# The arms: known at the elbow, known at the ribs, and evened out between them over the cloth.
arm = np.zeros(n)
def lie(v):
    """Loose scraps of lace go with the cloth they lie on, and over the shoulder the pull is evened out through the air, so that nothing stands up when an arm is lifted."""
    if not it.get("lace"): return v
    G = T[wear[T].all(1)]; c = connected_components(coo_matrix((np.ones(len(G) * 2), (np.r_[G[:, 0], G[:, 1]], np.r_[G[:, 1], G[:, 2]])), shape=(n, n)), False)[1]; many = np.bincount(c[wear], minlength=c.max() + 1); big = wear & (many[c] >= many.max() * 0.2); v = v.copy(); s = wear & ~big
    if s.any(): d, i = cKDTree(V[big]).query(V[s], 6); v[s] = (v[big][i] / (d + 1e-4)).sum(1) / (1 / (d + 1e-4)).sum(1)
    top = np.flatnonzero(wear & (V[:, 2] > 1.36)); t = cKDTree(V[top]); d, i = t.query(V[top], 60, distance_upper_bound=3 * it["lace"]); g = np.where(np.isfinite(d), np.exp(-(np.minimum(d, 1) / it["lace"]) ** 2), 0); i = np.minimum(i, len(top) - 1)
    for _ in range(4): v[top] = (v[top][i] * g).sum(1) / g.sum(1)
    return v
WING = it.get("wings", {"arm": [[1.19, 1.30, 1.38, 1.405], [0.137, 0.139, 0.150, 0.165]], "body": [[1.19, 1.32, 1.42, 1.50], [0.131, 0.128, 0.105, 0.085]], "to": 1.405})   # (from how far out, height by height, her clothes go with the arm, and up to where with the ribs)
for s, sg in (("L", 1), ("R", -1)) if "bones" not in u or "wings" in it else ():   # (gown.py brings arms of its own)
    x = V[:, 0] * sg; sure = wear & (x > np.interp(V[:, 2], *WING["arm"])) & (V[:, 2] < WING["to"]); no = wear & ((x < np.interp(V[:, 2], *WING["body"])) | ((V[:, 2] > 1.508) & (x < WING.get("over", 9)))); G = T[wear[T].all(1)]; E = np.unique(np.sort(np.r_[G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]], 1), axis=0); w = 1 / np.maximum(np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1), 5e-4); A = coo_matrix((np.r_[w, w], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr(); D = (diags(np.asarray(A.sum(1)).ravel() + 1e-6) - A).tocsr()
    v = sure.astype(float); free = np.flatnonzero(wear & ~sure & ~no); fx = np.flatnonzero(sure); v[free] = splu(D[free][:, free].tocsc()).solve(-(D[free][:, fx] @ v[fx])); v = np.clip(v, 0, 1); k = soft(-V[:, 2], -1.345, -1.31); v = v * (1 - k) + soft(v, 0.46, 0.54) * k; v = lie(v); arm = np.maximum(arm, v);   # (below the armpit a point goes with the arm or with the ribs, never half)
    clav = soft(x, 0.05, 0.13) * wear * (V[:, 2] > 1.36) * (1 - v) * 0.8 * soft(V[:, 2], 1.36, 1.44); elbow = soft(-V[:, 2], -1.268, -1.205); W = W * (1 - v - clav)[:, None]; W[:, at[f"clav{s}"]] += clav; W[:, at[f"arm{s}"]] += v * (1 - elbow); W[:, at[f"fore{s}"]] += v * elbow
def caps(P, W, on): k = soft(np.abs(P[:, 0]), 0.07, 0.15) * on * soft(P[:, 2], 1.36, 1.44) * 0.7; W = W * (1 - k)[:, None]; W[P[:, 0] > 0, at["clavL"]] += k[P[:, 0] > 0]; W[P[:, 0] <= 0, at["clavR"]] += k[P[:, 0] <= 0]; return W
if it.get("caps"): W = caps(V, W, wear)   # (the bust brings the tops of its shoulders along: they go with the collar bones)
# The head, and hair that hangs from it: in front it lies on the chest, behind it swings.
P = V; skin = np.zeros(n, bool); skin[T[lab == 0]] = True; skin[n0:] = True; h1 = one(n, "head"); up_ = (P[:, 2] > 1.625) | ((P[:, 1] < -0.045) & (P[:, 2] > 1.583) & skin) | (np.arange(n) >= n0); k = (up_ & ~hair).astype(float)
if it.get("jaw"): rise, y0, z0, z1 = it["jaw"]; k = np.where(np.arange(n) >= n0, 1.0, np.where(skin, soft(P[:, 2] - rise * (P[:, 1] + y0), z0, z1), (P[:, 2] > 1.56).astype(float))) * ~hair   # (a bare neck: from the jaw down it lets go of the head little by little)
if it.get("collar"): c_ = np.zeros(n, bool); c_[T[lab == 2]] = True; c_ &= ~hair & ~skin & (P[:, 2] < it["collar"][0]); k[c_] = 0; up_ = W[c_][:, [at["neck"], at["head"]]].sum(1); W[np.ix_(c_, [at["neck"], at["head"]])] = 0; W[c_, at["neck"]] += up_ * it["collar"][1]; W[c_, at["chest"]] += up_ * (1 - it["collar"][1])   # (a stiff collar stays with her chest: [up to which height, how much it goes with the neck])
W = W * (1 - k)[:, None] + h1 * k[:, None]
back = soft(P[:, 1], 0.005, 0.055); H = np.zeros((n, len(names))); zs = np.array([J[f"hair{i}"][2] for i in range(1, len(hairs) + 1)]); mid = (zs[:-1] + zs[1:]) / 2; line = np.r_[1.70, mid]; pos = np.interp(-P[:, 2], -line, np.arange(len(line))); lo = np.floor(pos).astype(int); fr = pos - lo; chain = ["head"] + [f"hair{i}" for i in range(1, len(hairs))]
for i, b in enumerate(chain): H[:, at[b]] += (lo == i) * (1 - fr) + (lo + 1 == i) * fr
top = soft(P[:, 2], 1.485, 1.625)[:, None]; R = trunk(P); R[:, [at["neck"], at["head"]]] = 0; R /= np.maximum(R.sum(1, keepdims=True), 1e-9); R[R.sum(1) < 0.5, at["chest"]] = 1; frontal = h1 * top + R * (1 - top); W[hair] = (H * back[:, None] + frontal * (1 - back)[:, None])[hair]
if it.get("stiff"): q = np.unique(T[lab == 1]); W[q[V[q, 2] > 1.56]] = h1[0]   # (a crown is no hair: it goes with the head)
WB = {"bust": W}; body = json.load(open(bare)); bp = np.array(body["pieces"]["body"]["pos"]).reshape(-1, 3); bp = np.stack([bp[:, 0], -bp[:, 2], bp[:, 1]], 1); lift = np.array(UJ["foot.L"]) - np.array([body["bones"]["foot.L"][0], -body["bones"]["foot.L"][2], body["bones"]["foot.L"][1]]); near = cKDTree(bp + lift); bw = np.zeros((len(bp), len(names)))
for k in range(4):
    for i, b in enumerate(np.array(body["pieces"]["body"]["bone"]).reshape(-1, 4)[:, k]):
        q = body["names"][b]; s = q[-1]; w = body["pieces"]["body"]["pull"][i * 4 + k]; bw[i, at[f"leg{s}" if q.startswith("upperleg") else f"shin{s}" if q.startswith("lowerleg") else f"foot{s}" if q.startswith(("foot", "toe", "metatarsal")) else "hips"]] += w
def coat(P):
    W = trunk(P); z = P[:, 2]; r = soft(-P[:, 0], -0.09, 0.09); much = soft(-z, -1.10, -0.90); Y = np.zeros_like(W)
    for s, w in (("R", r), ("L", 1 - r)): K, A, H_ = J[f"shin{s}"], J[f"foot{s}"], J[f"leg{s}"]; line = np.stack([np.interp(z, [A[2], K[2], H_[2]], [A[c], K[c], H_[c]]) for c in (0, 1)], 1); far = np.linalg.norm(P[:, :2] - line, axis=1); on = (1 - 0.55 * soft(far, 0.11, 0.30)) * w; low = 0.7 * soft(-z, -K[2] - 0.10, -K[2] + 0.08); Y[:, at[f"leg{s}"]] += on * (1 - low); Y[:, at[f"shin{s}"]] += on * low
    Y[:, at["hips"]] = 1 - Y.sum(1); return W * (1 - much)[:, None] + Y * much[:, None]
for name in u["names"]:
    P = u[f"low/{name}/P"]; s = name[-1]
    if "bones" in u: X = np.zeros((len(P), len(names))); X[:, [at[b] for b in u["bones"]]] = u[f"low/{name}/W"]; WB[name] = caps(P, X, 1.0) if name == "rim" and it.get("caps") else X; continue
    if name in ("trousers", "boots"): d, i = near.query(P, k=6); w = 1 / (d + 0.002); X = (bw[i] * w[..., None]).sum(1) / w.sum(1)[:, None]
    elif name == "coat": X = coat(P)
    elif name == "belt": X = trunk(P)
    else: a, b = J[f"fore{s}"], J[f"hand{s}"]; t = ((P - a) @ (b - a)) / ((b - a) @ (b - a)); k = soft(t, 0.955, 1.03) if name.startswith("hand") else np.zeros(len(P)); X = one(len(P), f"fore{s}") * (1 - k)[:, None] + one(len(P), f"hand{s}") * k[:, None]
    WB[name] = X
if "bones" in u and "bodice" in WB:   # (what lies close under or along her own clothes goes as they go, or it comes through under the arms)
    q = np.unique(T[(lab == 2)]); q = q[wear[q]]; near_ = cKDTree(V[q])
    for name in ("bodice", "rim"): d, i = near_.query(u[f"low/{name}/P"], k=5); w_ = 1 / (d + 0.002); k = (1 - soft(d[:, 0], 0.018, 0.060))[:, None]; WB[name] = WB[name] * (1 - k) + (WB["bust"][q[i]] * w_[..., None]).sum(1) / w_.sum(1)[:, None] * k
if it.get("lace"):   # (the hidden end of a close sleeve goes as the short sleeve over it goes)
    q = np.flatnonzero(wear & (arm > 0.25)); near_ = cKDTree(V[q])
    for name in ("sleeveL", "sleeveR"): P = u[f"low/{name}/P"]; d, i = near_.query(P, k=8); w_ = 1 / (d + 0.004); k = soft(P[:, 2], 1.345, 1.385)[:, None]; WB[name] = WB[name] * (1 - k) + (W[q[i]] * w_[..., None]).sum(1) / w_.sum(1)[:, None] * k
def four(W): W = np.where(W < 0.015, 0, W); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); q = np.round(w * 255).astype(int); q[:, 0] += 255 - q.sum(1); return np.where(q > 0, o, 0).astype(np.uint8), q.astype(np.uint8)
# --- moves ---
b = Body.__new__(Body); b.order = names; b.up = up; b.head = {n: Vector(J[n]) for n in names}; b.tail = {l[0]: Vector(J[l[1]]) for l in LINE} | {e: Vector(J[e] + [0, -0.012, 0]) for e in ("eyeL", "eyeR")}; b.floor, b.scale, b.tails = 0.0, 1.0, []; b.toe = {s: b.tail[f"foot{s}"].copy() for s in "RL"}; b.legs = {s: ((b.head[f"shin{s}"] - b.head[f"leg{s}"]).length, (b.head[f"foot{s}"] - b.head[f"shin{s}"]).length) for s in "RL"}; P = u["low/boots/P"]; b.sole = {s: P[(WB["boots"][:, at[f"foot{s}"]] > 0.5)] - J[f"toe{s}"] for s in "RL"}

def shape(a, c, r0, r1): t, w = np.meshgrid(np.linspace(0, 1, 14), np.linspace(0, 2 * np.pi, 10, endpoint=False), indexing="ij"); t, w = t.ravel(), w.ravel(); rr = r0 + (r1 - r0) * t; return a + (c - a) * t[:, None] + np.stack([rr * np.sin(w), rr * np.cos(w), 0 * w], 1)
under_ = {n: q for s in "LR" for n, q in ((f"leg{s}", shape(J[f"leg{s}"], J[f"shin{s}"], *it.get("thigh", (0.080, 0.062)))), (f"shin{s}", np.r_[shape(J[f"shin{s}"], J[f"foot{s}"], 0.062, 0.050), P[WB["boots"][:, at[f"shin{s}"]] > 0.5][::3]]), (f"foot{s}", P[WB["boots"][:, at[f"foot{s}"]] > 0.5][::3]))}   # (what a long skirt has to go round)
g = Gait(b, **it["walk"]); rad = math.radians; sm = lambda v: (lambda k: k * k * k * (k * (6 * k - 15) + 10))(min(1, max(0, v))); how = it["idle"]
def idle(talk, long_):
    """Standing: the weight on one leg, breath, a head that looks about; talking, hands that speak. Each round ends where it begins."""
    feet, low = {}, []
    for q, sg in (("L", 1), ("R", -1)): hip, toe, ankle = b.head[f"leg{q}"], b.toe[q], b.head[f"foot{q}"]; x = sg * how["apart"]; y = hip.y - (ankle.y - toe.y) - (0.045 if q == "R" else 0.0); feet[q] = (x - toe.x, y - toe.y, 0, 0); a = np.array([x, y, 0]) + np.array(ankle - toe) + [0, 0, float(-b.sole[q][:, 2].min())]; far = 0.992 * sum(b.legs[q]); d = math.hypot(a[0] - hip.x, a[1] - hip.y); low.append(hip.z - (a[2] + math.sqrt(far * far - d * d)))
    def act(t):
        w = 2 * math.pi * t / long_; s1, s2 = math.sin(w), math.sin(2 * w); look = how["look"] * (0.75 * math.sin(w - 0.4) + 0.35 * math.sin(2 * w + 1)) * (0.35 if talk else 1); said = {"L": [0, 0, 0], "R": [0, 0, 0]}; word = 0
        for when, many, q, high, wide, open_ in how["says"] if talk else []: d = (t - when) % long_; k = sm(d / 0.5) * (1 - sm((d - many) / 0.9)); said[q][0] += high * k * (1 + 0.05 * math.sin(7.5 * d) * math.exp(-0.6 * d)); said[q][1] += wide * k; said[q][2] += open_ * k * (0.8 + 0.2 * math.sin(2.6 * d)); word += k
        nod = (1.5 * math.sin(4 * w + 0.4) + 1.1 * math.sin(7 * w + 1)) * (0.55 + 0.45 * math.sin(w + 2)) + 1.0 * word if talk else 0.8 * math.sin(w + 1); more = said["R"][0] - said["L"][0]; tip = 1.8 * s2 + 1.0 * math.sin(3 * w) if talk else 1.2 * math.sin(w + 2)
        p = {**{q: feet[q] for q in "LR"}, "knees": 0.12, "sink": max(low) + 0.003 * (1 + s1) + 0.001 * s2, "shift": (0.020 + 0.009 * s1, 0), "hips": (0, -2.8 - 0.9 * s1, 2 + 1.2 * more), "spine": (0.6 * word, 1.7 + 0.5 * s1, -1 + 1.5 * more), "chest": (-1.0 * s2, 1.5, -1 + 2 * more), "neck": (0, 0, look * 0.35), "head": (nod, 1.2 + tip, look), "look": 1.0, "twist": {}, "way": {}}; o = math.sin(rad(how["arm_out"]))
        for q, sg, late in (("L", 1, 0.0), ("R", -1, 2.3)): fo = how["fore"] + 0.03 * math.sin(w + late); h_, wide, open_ = said[q]; a1 = math.atan(fo) + h_ * 1.75; p["way"][f"arm{q}"] = (sg * o * (1 + 0.35 * wide), -0.02 - 0.16 * h_, -1); p["way"][f"fore{q}"] = (sg * (how.get("fore_out", 0.09) + wide * 0.85 * math.sin(min(a1, 1.57))), -math.sin(a1), -math.cos(a1)); p[f"hand{q}"] = (3 * math.sin(w + late) - 8 * h_, 0, 0); p["twist"][f"fore{q}"] = -sg * open_ * 0.6; p["twist"][f"hand{q}"] = -sg * open_ * 0.75
        return p, (0, 0), 0
    return act
def gone(act, beat):   # (a walk goes round: hair is given time to settle first)
    return Hang(b, act, {"hair": tuple(it["hang"])}, beat, start=2 * beat + 0.4)
FPS = 30; clips = []
def clip(name, act, long_, walk=False):
    m = round(long_ * FPS); chain = Hang(b, act if walk else (lambda t: act(t % long_)), {"hair": tuple(it["hang"])} if hairs else {}, long_ * 2 + 0.2); rot, hips = {n: [] for n in names}, []
    cloth = skirt.swept([b.solve(act(long_ * (i % m) / m)[0]) for i in range(m)], J, under_) if "skirt0a" in J else {}
    for i in range(m + 1):
        t = long_ * (i % m) / m; p, _, _ = act(t); A, B = chain(t + long_), chain(t + long_ - (long_ if t > 0 else 0)); p.setdefault("way", {}).update(A); p["way"].update({n: v[i % m] for n, v in cloth.items()}); R, H = b.solve(p); hips.append(np.array(H["hips"]))
        for n in names: r = np.array(R[n]) if up[n] is None else np.array(R[up[n]]).T @ np.array(R[n]); rot[n].append(r)
    for n in hairs[:-1]:   # (what hangs comes round to where it was)
        q = quats(rot[n]); d = quats([rot[n][-1]])[0]; rot[n] = q
    rot = {n: (v if n in hairs else quats(v)) for n, v in rot.items()}; clips.append([name, m, long_, rot, np.array(hips)]); return m
def quats(Rs):
    from mathutils import Matrix; o = []
    for r in Rs: q = Matrix(r.tolist()).to_quaternion(); q = np.array([q.x, q.z, -q.y, q.w]); o.append(-q if o and q @ o[-1] < 0 else q)
    return np.array(o)
walk = lambda t: g(t); m = clip(f"walk {abs(g.long_) / g.beat:.2f}", lambda t: (g(t)[0], (0, 0), 0), g.beat, True); clip("stand", idle(False, 6.0), 6.0); clip("talk", idle(True, 9.0), 9.0)
# --- the face in time ---
KEYS = ["blink", "open", "round", "wide", "lift", "brows"]
def shut(t, when): s = 0.0; [s := max(s, 0 if d < 0 or d > 0.30 else d / 0.08 if d < 0.08 else 1 if d < 0.13 else 1 - (d - 0.13) / 0.17) for d in (t - a for a in when)]; return s
def spoken(long_):
    """Made-up speech: phrases of syllables, about five a second; each opens the mouth its own way, some shut the lips, and between phrases it rests."""
    r = np.random.default_rng(7); m = round(long_ * FPS); x = {k: np.zeros(m + 1) for k in KEYS}; T_ = np.arange(m + 1) / FPS
    for a, e in it["phrases"]:
        t = a
        while t < e:
            d = r.uniform(0.15, 0.24); big = r.uniform(0.28, 0.62) * (1.15 if r.random() < 0.25 else 1); kind = r.choice(["round", "wide", "none"], p=[0.3, 0.42, 0.28]); k = np.clip(1 - np.abs(T_ - (t + d / 2)) / (d * 0.62), 0, 1); k = k * k * (3 - 2 * k); x["open"] = np.maximum(x["open"], k * big * (0.75 if kind == "round" else 1)); wide = np.exp(-((T_ - t - d / 2) / (d * 0.75)) ** 2)
            if kind != "none": x[kind] = np.maximum(x[kind], wide * r.uniform(0.45, 0.85))
            x["lift"] = np.maximum(x["lift"], k * r.uniform(0.15, 0.55)); t += d
        x["brows"] += 0.75 * np.exp(-((T_ - a - 0.35) / 0.35) ** 2); base = soft(T_, a - 0.1, a + 0.1) * (1 - soft(T_, e, e + 0.2)); x["open"] = np.maximum(x["open"], 0.09 * base)
    for k in ("open", "round", "wide", "lift"): x[k] = gaussian_filter1d(x[k], 0.7); x[k][[0, -1]] = 0
    x["round"] *= 1 - 0.6 * x["wide"]; return x
BLINKS = {"walk": [], "stand": [1.3, 4.2], "talk": [0.7, 2.9, 3.35, 6.2, 8.1]}; LOOKS = {"walk": [], "stand": [(1.35, 5, 1), (2.6, -4, 0), (4.25, 0, 0)], "talk": [(2.92, -4, 2), (3.7, 0, 0), (6.2, 3, -1), (7.0, 0, 0)]}   # (where the eyes jump to: when, how far to its left, how far down)
face_, eyes = {}, {}; REST = it["face"].get("rest", 0.23)
for name, m, long_, rot, hips in clips:
    k = name.split(" ")[0]; x = spoken(long_) if k == "talk" else {q: np.zeros(m + 1) for q in KEYS}; T_ = np.arange(m + 1) * long_ / m; x["blink"] = np.array([shut(t, BLINKS[k]) for t in T_]) * (1 - REST) + REST   # (at rest the upper lid covers the top of the iris)
    if k == "stand": x["wide"] += 0.10
    face_[name] = np.stack([x[q] for q in KEYS], 1); e = np.zeros((m + 1, 2)); was = np.zeros(2)
    for t, a, c in LOOKS[k]: e += soft(T_, t, t + 0.07)[:, None] * (np.array([a, c]) - was); was = np.array([a, c], float)
    from mathutils import Euler; q = [np.array(Euler((rad(c), 0, rad(a))).to_matrix()) for a, c in e]; rot["eyeL"] = rot["eyeR"] = quats(q)
# --- the file ---
turn = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
class File:
    def __init__(s): s.b, s.j = bytearray(), dict(asset=dict(version="2.0"), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[], textures=[], images=[], samplers=[dict(magFilter=9729, minFilter=9987)], accessors=[], bufferViews=[], animations=[], skins=[], extensionsUsed=["EXT_texture_webp", "KHR_mesh_quantization"], extensionsRequired=["EXT_texture_webp", "KHR_mesh_quantization"])
    def view(s, raw, **k): s.b += b"\0" * (-len(s.b) % 4); s.j["bufferViews"].append(dict(buffer=0, byteOffset=len(s.b), byteLength=len(raw), **k)); s.b += raw; return len(s.j["bufferViews"]) - 1
    def acc(s, a, kind, norm=False, target=None, ends=False):
        a = np.asarray(a); c = {np.dtype("f4"): 5126, np.dtype("i1"): 5120, np.dtype("u1"): 5121, np.dtype("i2"): 5122, np.dtype("u2"): 5123, np.dtype("u4"): 5125}[a.dtype]; raw = a; stride = {}
        if a.ndim == 2 and a.shape[1] * a.dtype.itemsize % 4: raw = np.c_[a, np.zeros((len(a), (-a.shape[1] * a.dtype.itemsize % 4) // a.dtype.itemsize), a.dtype)]; stride = dict(byteStride=raw.shape[1] * a.dtype.itemsize)
        v = s.view(raw.tobytes(), **({"target": target} if target else {}), **stride); s.j["accessors"].append(dict(bufferView=v, componentType=c, count=len(a), type=kind, **({"normalized": True} if norm else {}), **(dict(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist()) if ends else {}))); return len(s.j["accessors"]) - 1
    def few(s, a, kind):   # (offsets: only the points that move are written)
        i = np.flatnonzero(np.abs(a).max(1) > 0); i = i if len(i) else np.array([0]); s.j["accessors"].append(dict(componentType={np.dtype("i1"): 5120, np.dtype("i2"): 5122}[a.dtype], normalized=True, count=len(a), type=kind, min=a.min(0).tolist(), max=a.max(0).tolist(), sparse=dict(count=len(i), indices=dict(bufferView=s.view(i.astype("u2" if len(a) < 65536 else "u4").tobytes()), componentType=5123 if len(a) < 65536 else 5125), values=dict(bufferView=s.view(a[i].tobytes()))))); return len(s.j["accessors"]) - 1
    def picture(s, img, q): ok, e = cv2.imencode(".webp", img, [cv2.IMWRITE_WEBP_QUALITY, q]); s.j["images"].append(dict(mimeType="image/webp", bufferView=s.view(e.tobytes()))); s.j["textures"].append(dict(sampler=0, extensions=dict(EXT_texture_webp=dict(source=len(s.j["images"]) - 1)))); return dict(index=len(s.j["textures"]) - 1)
    def save(s, path): s.b += b"\0" * (-len(s.b) % 4); s.j["buffers"] = [dict(byteLength=len(s.b))]; s.j = {k: v for k, v in s.j.items() if v != []}; t = json.dumps(s.j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4); open(path, "wb").write(struct.pack("<4sII", b"glTF", 2, 28 + len(t) + len(s.b)) + struct.pack("<I4s", len(t), b"JSON") + t + struct.pack("<I4s", len(s.b), b"BIN\0") + s.b); print("WROTE", path, round((28 + len(t) + len(s.b)) / 1e6, 2), "MB")
G = File(); node = lambda **k: (G.j["nodes"].append(k), len(G.j["nodes"]) - 1)[1]; bone = {}
for n_ in names: o = J[n_] - (J[up[n_]] if up[n_] else 0); bone[n_] = node(name=n_, translation=turn(o[None])[0].tolist())
for n_ in names:
    if up[n_]: G.j["nodes"][bone[up[n_]]].setdefault("children", []).append(bone[n_])
inv = np.tile(np.eye(4), (len(names), 1, 1)); inv[:, 3, :3] = -turn(np.array([J[n_] for n_ in names])); G.j["skins"].append(dict(joints=[bone[n_] for n_ in names], inverseBindMatrices=G.acc(inv.reshape(-1, 16).astype("f4"), "MAT4"), skeleton=bone["hips"])); tops = [bone["hips"]]; total = 0
def piece(name, P, N, UV, F, W, material, moved=None):
    global total; total += len(F); j, w = four(W); ok = (UV.min() >= 0) & (UV.max() <= 1); uv = np.round(np.c_[UV[:, 0], 1 - UV[:, 1]] * 65535).astype("u2") if ok else np.c_[UV[:, 0], 1 - UV[:, 1]].astype("f4"); n8 = np.round(turn(N) * 127).astype("i1"); p = dict(attributes=dict(POSITION=G.acc(turn(P).astype("f4"), "VEC3", target=34962, ends=True), NORMAL=G.acc(n8, "VEC3", True, 34962), TEXCOORD_0=G.acc(uv, "VEC2", bool(ok), 34962), JOINTS_0=G.acc(j, "VEC4", target=34962), WEIGHTS_0=G.acc(w, "VEC4", True, 34962)), indices=G.acc(F.ravel().astype("u2" if len(P) < 65536 else "u4"), "SCALAR", target=34963), material=material); mesh = dict(name=name, primitives=[p])
    if moved: p["targets"] = [dict(POSITION=G.few(np.round(turn(moved[k]) * 32767).astype("i2"), "VEC3"), NORMAL=G.few(np.round(np.clip(turn(moved["n/" + k]), -1, 1) * 127).astype("i1"), "VEC3")) for k in KEYS]; mesh["weights"] = [0.0] * len(KEYS); mesh["extras"] = dict(targetNames=KEYS)
    G.j["meshes"].append(mesh); tops.append(node(name=name, mesh=len(G.j["meshes"]) - 1, skin=0)); return tops[-1]
material = lambda name, **k: (G.j["materials"].append(dict(name=name, doubleSided=True, **k)), len(G.j["materials"]) - 1)[1]
def normals(P, F): q = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P); [np.add.at(N, F[:, k], q) for k in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
rest = normals(V, T); M = {k: f[f"move/{k}"] for k in KEYS}; M |= {"n/" + k: (normals(V + M[k], T) - rest) * (np.linalg.norm(M[k], axis=1) > 1e-5)[:, None] for k in KEYS}; faces = []
if it["face"].get("lids"): k = np.flatnonzero((L["skin/part"] == "bust") & (L["skin/index"] < n0)); i_ = L["skin/index"][k]; k = k[f["band"][i_, 0] > 0]; i_ = L["skin/index"][k]; L["skin/P"], L["skin/N"] = L["skin/P"].copy(), L["skin/N"].copy(); L["skin/P"][k] = V[i_]; L["skin/N"][k] = rest[i_]   # (lids that face.py has laid smooth)
pics = dressed(folder, L, f, it)
for q in ("skin", "hair", "wear"):   # (the thinnest triangles got no place in the picture: they take the colour of the point next to them)
    F_, U_, P_ = L[f"{q}/F"], L[f"{q}/UV"].copy(), L[f"{q}/P"]; lost = U_[F_].max((1, 2)) < 1e-3; good = np.unique(F_[~lost]); L[f"{q}/UV"] = U_
    if lost.any(): b_ = F_[lost]; n_ = len(U_); c_ = connected_components(coo_matrix((np.ones(2 * len(b_)), (np.r_[b_[:, 0], b_[:, 1]], np.r_[b_[:, 1], b_[:, 2]])), shape=(n_, n_)), False)[1]; i_ = np.unique(b_); first = {}; [first.setdefault(c_[k], k) for k in i_]; to = np.array([first[c_[k]] for k in i_]); U_[i_] = U_[good[cKDTree(P_[good]).query(P_[to])[1]]]
for q in ("skin", "hair", "wear"):
    part, idx, P = L[f"{q}/part"], L[f"{q}/index"], L[f"{q}/P"]; X = np.zeros((len(P), len(names)))
    for name in np.unique(part): X[part == name] = WB[name][idx[part == name]]
    c, o, nm = pics[q]; mat = material(q, pbrMetallicRoughness=dict(baseColorTexture=G.picture(c, {"skin": 90, "hair": 78, "wear": 82}[q]), metallicRoughnessTexture=G.picture(o, 76), metallicFactor=1.0, roughnessFactor=1.0), normalTexture=G.picture(nm, {"skin": 82, "hair": 78, "wear": 80}[q])); G.j["materials"][mat]["occlusionTexture"] = dict(index=G.j["materials"][mat]["pbrMetallicRoughness"]["metallicRoughnessTexture"]["index"]); moved = None
    if q == "skin" and not simple: moved = {k: np.where((part == "bust")[:, None], m[np.where(part == "bust", idx, 0)], 0) for k, m in M.items()}
    F = L[f"{q}/F"]
    if q == "hair" and it.get("moved"):   # (crumbs of the ornament that had been taken for hair)
        same = np.unique(np.round(P / 2e-5).astype(int), axis=0, return_inverse=True)[1].ravel()[F]; m_ = same.max() + 1; c_ = connected_components(coo_matrix((np.ones(2 * len(F)), (np.r_[same[:, 0], same[:, 1]], np.r_[same[:, 1], same[:, 2]])), shape=(m_, m_)), False)[1][same[:, 0]]
        for lo, hi, *_ in it["moved"]: F_ = ((P[F] > np.array(lo) - 0.004) & (P[F] < np.array(hi) + 0.004)).all((1, 2)) & (np.bincount(c_)[c_] < 60); print("crumbs", F_.sum()); F, c_ = F[~F_], c_[~F_]
    if q == "wear":
        for lo, hi, by, lean in it.get("moved", []): k_ = np.flatnonzero(part == "bust"); k_ = k_[((P[k_] > lo) & (P[k_] < hi)).all(1)]; top_ = P[k_][P[k_][:, 2].argmax()].copy(); c_, s_ = math.cos(math.radians(lean)), math.sin(math.radians(lean)); M_ = np.array([[1, 0, 0], [0, c_, -s_], [0, s_, c_]]); P[k_] = (P[k_] - top_) @ M_.T + top_ + by; L["wear/N"][k_] = L["wear/N"][k_] @ M_.T   # (an ornament hung somewhere better)
    if q == "skin" and it.get("under"): F = F[~((part[F] == "bust").all(1) & (idx[F] < n0).all(1) & ((P[F][..., 2] < it["under"]).all(1) | ((P[F][..., 2] < it["under"] + 0.016).all(1) & (np.hypot(P[F][..., 0], P[F][..., 1] + 0.018) > 0.057).any(1))))]   # (skin that her collar hides, or it comes through the cloth beside it)
    for name, lo, hi in it.get("drop", []): F = F[~((part[F] == name).all(1) & (P[F] > np.array(lo)).all((1, 2)) & (P[F] < np.array(hi)).all((1, 2)))]   # (crumbs seen on the finished pictures: [which piece, lowest corner, highest corner])
    if q in ("wear", "hair") and "covered" in u: hid = np.zeros(n, bool); hid[T[u["covered"]]] = True; F = F[~((part[F] == "bust").all(1) & hid[np.where(part[F] == "bust", idx[F], 0)].all(1))]
    if q == "wear":   # (where a sleeve lay against her side, or a lock of hair on her shoulder, the model had grown together: what would be stretched between the two goes, and so do the crumbs left over)
        v = np.where(part == "bust", arm[np.where(part == "bust", idx, 0)], 0); h = X[:, [k for k, name in enumerate(names) if name.startswith("hair")]].sum(1); F = F[((np.ptp(v[F], axis=1) < 0.4) | (P[F][..., 2].min(1) > 1.335)) & (np.ptp(h[F], axis=1) < 0.4)]
        same = np.unique(np.round(P / 2e-5).astype(int), axis=0, return_inverse=True)[1].ravel()[F]; m_ = same.max() + 1; c_ = connected_components(coo_matrix((np.ones(2 * len(F)), (np.r_[same[:, 0], same[:, 1]], np.r_[same[:, 1], same[:, 2]])), shape=(m_, m_)), False)[1][same[:, 0]]; F = F[(np.bincount(c_)[c_] > 60) | (part[F[:, 0]] != "bust")]
        # The holes that leaves in her side are closed, each edge towards the middle of its hole, in the colour the leather has there.
        same = np.unique(np.round(P / 2e-5).astype(int), axis=0, return_inverse=True)[1].ravel(); m_ = same.max() + 1; E = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; key = np.sort(same[E], 1); key = key[:, 0] * m_ + key[:, 1]; _, i_, c_ = np.unique(key, return_index=True, return_counts=True); E = E[i_[c_ == 1]]; E = E[(part[E] == "bust").all(1) & (v[E].mean(1) < 0.8) & (h[E] < 0.5).all(1) & (np.abs(P[E][..., 0]) > 0.095).all(1) & (P[E][..., 2] > 1.20).all(1) & (P[E][..., 2] < 1.37).all(1)]
        c_ = connected_components(coo_matrix((np.ones(len(E)), (same[E[:, 0]], same[E[:, 1]])), shape=(m_, m_)), False)[1][same[E[:, 0]]]; new = []
        for k_ in np.unique(c_):
            e = E[c_ == k_]
            if len(e) > 5: new.append(e)
        if new: N_, U_ = L[f"{q}/N"], L[f"{q}/UV"]; add = [(np.stack([P[e[:, 1]], P[e[:, 0]], np.repeat(P[e].reshape(-1, 3).mean(0)[None], len(e), 0)], 1).reshape(-1, 3), np.repeat(N_[e[:, 0]], 3, 0), np.repeat(U_[e[:, 0]], 3, 0), np.stack([X[e[:, 1]], X[e[:, 0]], np.repeat(X[e].reshape(-1, X.shape[1]).mean(0)[None], len(e), 0)], 1).reshape(-1, X.shape[1])) for e in new]; F = np.r_[F, len(P) + np.arange(sum(len(a_[0]) for a_ in add)).reshape(-1, 3)]; P, L[f"{q}/N"], L[f"{q}/UV"], X = (np.r_[old, np.concatenate([a_[k_] for a_ in add])] for k_, old in enumerate((P, N_, U_, X)))
    if q == "wear" and simple and it.get("far_off"):   # (for far away, with fewer points: a piece that lies on another stands off a little more, or the lower one shows through. [which piece, how far])
        for name, by in it["far_off"]: k_ = part == name; P = P.copy(); P[k_] += L["wear/N"][k_] * by
    if q == "hair" and simple and it.get("far_hair"):   # (for far away: hair in hundreds of small pieces can't be made lighter as it is, so it becomes one skin of so many triangles, each in one of its own colours)
        import fast_simplification; pic = pics[q][0]; _, i_, s_ = np.unique(np.round(P / 2e-5).astype(int), axis=0, return_index=True, return_inverse=True); f_ = s_.ravel()[F]; f_ = f_[(f_[:, 0] != f_[:, 1]) & (f_[:, 1] != f_[:, 2]) & (f_[:, 0] != f_[:, 2])]; p_, f_ = fast_simplification.simplify(P[i_].astype("f4"), f_.astype("i4"), target_count=it["far_hair"], agg=5); p_, f_ = np.asarray(p_, float), np.asarray(f_, int); uv_ = L["hair/UV"][F].mean(1); tint = cv2.blur(pic, (9, 9)).astype(float)[((1 - uv_[:, 1]) * pic.shape[0]).astype(int).clip(0, pic.shape[0] - 1), (uv_[:, 0] * pic.shape[1]).astype(int).clip(0, pic.shape[1] - 1)]
        _, own = cKDTree(P[F].mean(1)).query(p_[f_].mean(1), k=6); mine = tint[own].mean(1); steps = np.argsort(tint.mean(1))[(np.linspace(0.03, 0.97, 14) * (len(tint) - 1)).astype(int)]; pick = np.abs(mine.mean(1)[:, None] - tint[steps].mean(1)[None]).argmin(1); key = f_ * 14 + pick[:, None]; u_, inv_ = np.unique(key, return_inverse=True); n_ = normals(p_, f_); near_ = cKDTree(P).query(p_)[1]; flip = (np.sign((n_ * L["hair/N"][near_]).sum(1).mean()) or 1); P, F, X = p_[u_ // 14], inv_.reshape(-1, 3), X[near_][u_ // 14]; L["hair/N"], L["hair/UV"] = n_[u_ // 14] * flip, uv_[steps][u_ % 14]; print("hair for far away", len(F), len(P))
    k = piece(q, P, L[f"{q}/N"], L[f"{q}/UV"], F, X, mat, moved); moved and faces.append(k)
# Eyeballs: only what one can see of them, with the cornea standing out a little.
R = it["face"]["ball"]; rr, aa = np.meshgrid(np.linspace(0, 1, 13), np.linspace(0, 2 * np.pi, 33), indexing="ij"); th = rr * 1.25; r = R + it["face"].get("cornea", 0.00055) * (1 - soft(th, 0.30, 0.58)); P0 = np.stack([r * np.sin(th) * np.cos(aa), -r * np.cos(th), r * np.sin(th) * np.sin(aa)], 2).reshape(-1, 3); i, j = np.meshgrid(np.arange(12) * 33, np.arange(32), indexing="ij"); a_, b_ = (i + j).ravel(), (i + j + 33).ravel(); F0 = np.r_[np.c_[a_, b_, b_ + 1], np.c_[a_, b_ + 1, a_ + 1]]; N0 = normals(P0, F0); N0 *= np.sign((N0 * P0).sum(1))[:, None]; N0[np.abs(N0).sum(1) < 0.5] = [0, -1, 0]; F0 = F0 if np.cross(P0[F0[200, 1]] - P0[F0[200, 0]], P0[F0[200, 2]] - P0[F0[200, 0]]) @ P0[F0[200, 0]] > 0 else F0[:, ::-1]; UV0 = np.stack([0.5 + 0.49 * rr * np.cos(aa), 0.5 + 0.49 * rr * np.sin(aa)], 2).reshape(-1, 2)
mat = material("eyes", pbrMetallicRoughness=dict(baseColorTexture=G.picture(eye(256 if simple else 512, R, it), 92), metallicFactor=0.0, roughnessFactor=0.09)); out_ = {s: (lambda c, d: np.array([[c, -d, 0], [d, c, 0], [0, 0, 1]]))(math.cos(rad(it["face"].get("turned", 0))), sg * math.sin(rad(it["face"].get("turned", 0)))) for s, sg in (("R", -1), ("L", 1))}   # (eyes that look outwards by nature)
piece("eyes", np.r_[P0 @ out_["R"].T + J["eyeR"], P0 @ out_["L"].T + J["eyeL"]], np.r_[N0 @ out_["R"].T, N0 @ out_["L"].T], np.r_[UV0, UV0], np.r_[F0, F0 + len(P0)], np.r_[one(len(P0), "eyeR"), one(len(P0), "eyeL")], mat)
if not simple:   # (lashes: a short fringe on each lid's edge, that goes down with it)
    Ps, Us, Fs, Ms, base = [], [], [], {k: [] for k in KEYS}, 0; sheet = np.flatnonzero(f["sheet"][:n0]); tree = cKDTree(V[sheet][:, [0, 2]])
    for i, e in enumerate(it["face"]["eyes"]):
        for edge, long_, rise, v0 in (("up", *it["face"].get("lash", [1, 0.0066, 0.62])[1:], 0.5), ("low", 0.0030, -0.45, 0.0)):
            pts = np.array(e[edge]); x = np.linspace(pts[0, 0], pts[-1, 0], 27)[1:-1]; z = np.interp(x, pts[:, 0], pts[:, 1]); k = sheet[tree.query(np.c_[x, z])[1]]; root = np.c_[x, V[k, 1] - 0.0002, z]; outer = (x - pts[:, 0].min()) / np.ptp(pts[:, 0]); outer = 1 - outer if i == 0 else outer; size = long_ * (0.55 + 0.6 * outer) * np.minimum(1, np.minimum(outer, 1 - outer) * 9 + 0.25); side = (1 if i else -1) * (0.05 + 0.65 * outer); rows = []; mv = []
            for s in (0, 0.5, 1): bend = rise * s * s * 0.9 + 0.10 * s * np.sign(rise); rows.append(root + np.c_[side * size * s, -size * s * 0.85, size * bend]); fall = np.zeros((len(x), 3)); fall[:, 2] = -size * s * 1.05 if edge == "up" else 0; mv.append(M["blink"][k] + fall)
            q = np.concatenate(rows); m_ = len(x); a_ = (np.arange(2)[:, None] * m_ + np.arange(m_ - 1)).ravel(); Fs.append(np.r_[np.c_[a_, a_ + 1, a_ + m_ + 1], np.c_[a_, a_ + m_ + 1, a_ + m_]] + base); base += len(q); Ps.append(q); Us.append(np.c_[np.tile(np.linspace(0, 1, m_), 3), np.repeat([v0 + 0.01, v0 + 0.25, v0 + 0.49], m_)]); [Ms[k_].append(np.concatenate(mv) if k_ == "blink" else np.zeros_like(q)) for k_ in KEYS]
    P = np.concatenate(Ps); moved = {k: np.concatenate(m) for k, m in Ms.items()} | {"n/" + k: np.zeros_like(P) for k in KEYS}; mat = material("lashes", alphaMode="BLEND", pbrMetallicRoughness=dict(baseColorTexture=G.picture(lashes(full=it["face"].get("lash", [1.0])[0]), 90), metallicFactor=0.0, roughnessFactor=0.7)); faces.append(piece("lashes", P, np.tile([0.0, -0.8, 0.6], (len(P), 1)), np.concatenate(Us), np.concatenate(Fs), one(len(P), "head"), mat, moved))
G.j["scenes"][0]["nodes"] = [node(name=it["key"], children=tops)]
for name, m, long_, rot, hips in clips:
    every = 2 if simple else 1; pick = np.arange(0, m + 1, every) if m % every == 0 else np.r_[np.arange(0, m, every), m]; t = G.acc((pick * long_ / m).astype("f4"), "SCALAR", ends=True); A = dict(name=name, samplers=[], channels=[])
    def track(target, path, v, kind, norm=False, tt=None): A["samplers"].append(dict(input=t if tt is None else tt, output=G.acc(v, kind, norm))); A["channels"].append(dict(sampler=len(A["samplers"]) - 1, target=dict(node=target, path=path)))
    for n_ in names:
        q = rot[n_][pick]
        if np.abs(q - [0, 0, 0, 1]).max() > 1e-4 or n_ in ("neck", "head"): track(bone[n_], "rotation", np.round(q * 32767).astype("i2"), "VEC4", True)
    track(bone["hips"], "translation", turn(hips[pick]).astype("f4"), "VEC3")
    for k in faces: track(k, "weights", face_[name].astype("f4").reshape(-1), "SCALAR", tt=G.acc((np.arange(m + 1) * long_ / m).astype("f4"), "SCALAR", ends=True))
    G.j["animations"].append(A)
print("triangles", total, "bones", len(names), [c[0] for c in clips]); G.save(out)
