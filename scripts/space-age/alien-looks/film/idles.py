"""Standing and talking for any body that has a walk (walks.py): the weight on one leg, breath, a head that looks about, hands that speak. idle(body, who, "stand" | "talk") -> (act, how long one round lasts); each round ends where it begins."""
from walks import *
HOW = {"man": dict(look=14, front=-16, hands=0.7, fore=0.30, apart=0.075, knees=0.35), "woman": dict(look=16, hands=0.7, fore=0.26, tail=True, high=4), "woman-armour": dict(look=16, hands=0.7, fore=0.26, tail=True, high=4),   # look: how far the head turns; hands: how much they speak; bow: the head's own tilt; bent: how bent the knees stay; fore: how far the forearms hang forward
    "queen": dict(look=16, hands=0.7, fore=0.20), "trader": dict(look=22, hands=1.25, fore=0.42, tail=True), "lizard-queen": dict(look=11, hands=0.55, fore=0.30, lean=0.4), "hunter": dict(look=26, hands=0.0, bent=0.90, long_=5.0, apart=0.075, knees=0.5),
    "nyvaren": dict(look=15, hands=0.7, fore=0.24), "dark-elf-woman": dict(look=17, hands=0.8, fore=0.26), "pirate": dict(look=18, hands=1.1, fore=0.30), "grey": dict(look=8, hands=0.35, fore=0.34, lean=0.3, bow=4)}
def idle(b, who, kind):
    how = {"look": 14, "hands": 0.8, "fore": 0.25, "lean": 1.0, "bow": 0, "bent": 0.985, "long_": 6.0, **HOW.get(who, {})}; make = WALKS[who]; g = {}
    inner = getattr(make, "of", make)(b); long_ = how["long_"]; talk = kind == "talk"; base = inner.limbs(0.27, 0); mid, h = inner.mid, how["lean"]; feet, low = {}, []
    for q, sg in (("L", 1), ("R", -1)):   # (where each foot stands: beside each other, one a little in front)
        hip = b.head[f"leg{q}"]; toe = b.toe[q]; ankle = b.head[f"foot{q}"]; x = mid + sg * (inner.wide + how.get("apart", 0.040)); y = hip.y - (ankle.y - toe.y) - (0.030 if q == "R" else 0.0); feet[q] = (x - toe.x, y - toe.y, 0, 0)
        a = np.array([x, y, b.floor]) + np.array(ankle - toe) + [0, 0, float(-b.sole[q][:, 2].min())]; far = how["bent"] * sum(b.legs[q]); d = math.hypot(a[0] - hip.x, a[1] - hip.y); low.append(hip.z - (a[2] + math.sqrt(max(1e-6, far * far - d * d))))
    sink = max(low)
    def act(t):
        w = 2 * math.pi * t / long_; s1, s2, c1 = math.sin(w), math.sin(2 * w), math.cos(w); breath = math.sin(2 * w); look = how["look"] * (0.75 * math.sin(w - 0.4) + 0.35 * math.sin(2 * w + 1.0)) * (0.45 if talk else 1)
        nod = (2.2 * math.sin(3 * w) + 1.6 * math.sin(5 * w + 1)) if talk else 0.8 * math.sin(w + 1); p = {**{q: feet[q] for q in "LR"}, "knees": how.get("knees", 0.12), "sink": sink + 0.004 * h * (1 + s1) + 0.0015 * breath, "shift": (0.020 * h + 0.008 * h * s1, 0), "hips": (inner.crouch[0] * 0.3 + inner.lean * 0.4, -3.2 * h - 0.8 * h * s1, 2 * h), "spine": (0, 2.0 * h + 0.5 * h * s1, -1 * h + (2 * s1 if talk else 0)), "chest": (-1.2 * breath - inner.lean * 0.3, 1.8 * h, -1.5 * h + (2.5 * math.sin(2 * w + 0.6) if talk else 0)), "neck": (0, 0, look * 0.35), "head": (how["bow"] + nod, 1.5 * h + (2 * s2 if talk else 0), look + how.get("front", 0)), "look": 1.0}
        o = math.sin(rad(inner.arm_out)); way = {}
        for q, sg, late in (("L", 1, 0.0), ("R", -1, 2.3)):
            if f"arm{q}" in inner.still: continue
            f = how["fore"] + 0.03 * math.sin(w + late); up = 0.0
            if talk: k = (0.5 + 0.5 * math.sin(w + late)) ** 1.5; up = how["hands"] * k; beat = 0.10 * up * math.sin(4 * w + late); f += beat
            way[f"arm{q}"] = (sg * o * (1 + 0.25 * up), -0.04 - 0.30 * up, -1); way[f"fore{q}"] = (sg * (0.05 + 0.22 * up), -f - 1.15 * up, -1 + 1.05 * up)
            p[f"hand{q}"] = (3 * math.sin(w + late) - 10 * up, sg * 8 * up, 0)
        if who == "man": way.update(axe(0.02 * s1))
        p["way"] = way
        if how.get("tail"): p["tail"] = trailing(len(b.tails), t, high=how.get("high", -14), swing=0.16, beat=1 / long_, late=0.5)
        if who == "hunter":
            m = base["way"]
            for q, sg, late in (("L", 1, 0.0), ("R", -1, 1.4)):
                e = 0.10 * math.sin(2 * w + late); way[f"arm{q}"] = (sg * 0.55, 0.05 - e * 0.5, -0.80); way[f"fore{q}"] = (sg * 0.10, -0.80 - e, -0.42 + e); way[f"limb{q}1"] = (sg * 0.36, 0.06 - e, -1); way[f"limb{q}2"] = (sg * 0.16, -0.30 - e, -1); p[f"hand{q}"] = (10 + 8 * math.sin(3 * w + late), 0, 0)
                for k in range(1, 7): a = 0.6 * k; p[f"feel{q}{k}"] = (4.5 * math.sin(3 * w - a + sg), sg * 5.0 * math.sin(2 * w - a + 0.6 * sg), 4.0 * math.sin(5 * w - a))
        return p, (0, 0), 0
    if who not in HANGS: return act, long_
    chain = Hang(b, act, HANGS[who], long_ * 2 + 0.6)
    def hung_(t):   # (hair and cloth settle for a whole round first; over the last half second they go back to where they began)
        t = t % long_; p, at, face = act(t); A = chain(t + long_); k = min(1, max(0, (t - long_ + 0.7) / 0.7)); k = k * k * (3 - 2 * k)
        if k > 0: B = chain(t); A = {q: tuple(np.array(v) * (1 - k) + np.array(B[q]) * k) for q, v in A.items()}
        p["way"].update(A); return p, at, face
    return hung_, long_
