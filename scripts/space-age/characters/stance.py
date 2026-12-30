"""Our own body, standing as a character stands, for whoever makes a whole outfit on it (gown.py, shipwright.py): arms hanging down, boots under the feet, and how much each bone pulls each point."""
import json, numpy as np, bpy
from mathutils import Matrix, Quaternion, Vector
from scipy.spatial import cKDTree
from shapes import *; import skirt as chains
def stand(bare, boots):
    """Everything made here by its name: BONES, at, J, P, F, W, B (the body as it stands), own, sX and so on; `piece` and `fine` put what is made into the light and the fine model."""
    her, J, names = person(bare); shod, J2, _ = person(boots); P, F, W = weld(her["body"]["P"], her["body"]["F"], her["body"]["W"])
    BONES = ["hips", "spine", "chest", "neck", "head"] + [b + s for s in "LR" for b in ("clav", "arm", "fore", "hand", "leg", "shin", "foot")] + chains.NAMES; at = {b: i for i, b in enumerate(BONES)}
    # The soles of her boots are three centimetres high: her legs are that much shorter, so that her head stays where it is.
    SOLE = J2["foot.L"][2] - J["foot.L"][2]; ANK, HIP = J["foot.L"][2], J["upperleg01.L"][2] - 0.02
    def raised(p, low=0.0): p = np.array(p, float); q = np.atleast_2d(p); k = 1 - np.clip((q[:, 2] - ANK) / (HIP - ANK), 0, 1); q[:, 2] += SOLE * k * (1 - low) - SOLE * (1 - k) * low; return q.reshape(p.shape)   # (low 1: what was made for the boots' height)
    J = {k: raised(v) for k, v in J.items()}; P = raised(P)
    def trunk(p): z = p[:, 2]; a, c = soft(z, 1.05, 1.20), soft(z, 1.20, 1.38); X = np.zeros((len(p), len(BONES))); X[:, at["hips"]] = 1 - a; X[:, at["spine"]] = a * (1 - c); X[:, at["chest"]] = a * c; return X
    def ours(p, W):
        own = np.zeros((len(p), len(BONES)))
        for i, n in enumerate(names):
            s = n[-1]; b = next((o for k, o in (("clavicle", "clav"), ("shoulder", "clav"), ("upperarm", "arm"), ("lowerarm", "fore"), ("wrist", "hand"), ("finger", "hand"), ("metacarpal", "hand"), ("upperleg", "leg"), ("lowerleg", "shin"), ("foot", "foot"), ("toe", "foot"), ("metatarsal", "foot")) if n.startswith(k)), None)
            if b and n[-2] == ".": own[:, at[b + s]] += W[:, i]
        own += trunk(p) * np.maximum(0, 1 - own.sum(1))[:, None]; return own / own.sum(1, keepdims=True)
    own = ours(P, W)
    # (our body has gaps under its clothes; a swimsuit of ours, `bare.json`'s second piece, gives the shape there)
    VP, VF, VW = weld(her["under"]["P"], her["under"]["F"], her["under"]["W"]); VP = raised(VP); vown = ours(VP, VW)
    # Our body stands with its arms held away. She stands with hers down, and everything is made on her as she stands.
    turn = lambda a, b: np.array(Quaternion(Vector(unit(a)).rotation_difference(Vector(unit(b)))).to_matrix()); about = lambda ax, a: np.array(Matrix.Rotation(a, 3, Vector(unit(ax)))); M = {b: (np.eye(3), np.zeros(3)) for b in BONES}; SHAPE = {}; joints = {}
    for s, side in ((1, "L"), (-1, "R")):
        c, a, e, w = (J[f"{k}.{side}"] for k in ("clavicle", "upperarm01", "lowerarm01", "wrist")); Rc = about([0, s, 0], np.radians(5)); a2 = c + Rc @ (a - c); Ra = turn(e - a, [s * 0.17, 0.03, -1]); e2 = a2 + Ra @ (e - a); down = unit([s * 0.11, -0.17, -1]); Rf = turn(w - e, down); w2 = e2 + Rf @ (w - e)
        thumb = Rf @ (J[f"finger1-1.{side}"] - w); thumb -= down * (thumb @ down); want = np.array([-s * 0.10, -1, 0]); want -= down * (want @ down); x = np.arctan2(np.cross(unit(thumb), unit(want)) @ down, unit(thumb) @ unit(want)); M["clav" + side] = (Rc, c - Rc @ c); M["arm" + side] = (Ra, a2 - Ra @ a); M["fore" + side] = (Rf, e2 - Rf @ e); M["hand" + side] = (about(down, x) @ Rf, w2 - about(down, x) @ Rf @ w); SHAPE[side] = dict(a=a2, e=e2, w=w2, down=down, twist=x, was=(e, w), long=np.linalg.norm(w - e)); joints |= {f"clav{side}": c, f"arm{side}": a2, f"elbow{side}": e2, f"hand{side}": w2, f"tip{side}": w2 + down * 0.14}; print(side, "arm turned", round(np.degrees(x)), "elbow", e2.round(3), "wrist", w2.round(3))
    def stood(p, X):
        q = np.zeros_like(p)
        for b in BONES: R, t = M[b]; q += X[:, at[b]][:, None] * (p @ R.T + t)
        for side, o in SHAPE.items():   # (the forearm's turn is spread along it)
            k = X[:, at["fore" + side]]; t = np.clip((p - o["was"][0]) @ unit(o["was"][1] - o["was"][0]) / o["long"], 0, 1); R, tr = M["fore" + side]; r = p @ R.T + tr - o["e"]; a = o["twist"] * soft(t, 0.1, 1.0); d = o["down"]; ca, sa = np.cos(a)[:, None], np.sin(a)[:, None]; new = r * ca + np.cross(d, r) * sa + d * (r @ d)[:, None] * (1 - ca); q += k[:, None] * (new - r)
        return q
    B = stood(P, own); VB = stood(VP, vown); skin = cKDTree(np.r_[B, VB]); both = np.r_[own, vown]; pull = lambda p, n=6: (lambda d, i: (both[i] * (1 / (d + 0.002))[..., None]).sum(1) / (1 / (d + 0.002)).sum(1)[:, None])(*skin.query(p, k=n)); arms = own[:, [at[b + s] for b in ("arm", "fore", "hand") for s in "LR"]].sum(1); hands = own[:, [at["handL"], at["handR"]]].sum(1)
    put = {}
    def piece(name, P, F, X=None): put.setdefault(name, []).append(pull(P) if X is None else X); add(low, name, P, F, "x")
    tints = {}
    def fine(name, P, F, stuff, C=None): add(high, name, P, F, stuff); tints.setdefault(name, []).append(np.zeros((len(P), 3)) if C is None else np.repeat(np.asarray(C, float).reshape(-1, 1), 3, 1) if np.ndim(C) == 1 else C)
    return locals()
