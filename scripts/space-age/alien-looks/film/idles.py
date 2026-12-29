"""Standing and talking for any body that has a walk (walks.py): the weight on one leg, breath, a head that looks about, hands that speak. idle(body, who, "stand" | "talk") -> (act, how long one round lasts); each round ends where it begins."""
from walks import *
HOW = {   # look: how far the head turns; bent: how bent the knees stay; fore: how far the forearms hang forward; says: what the hands do in one round of talking, each [when, how long, side, how high the forearm, how far out, how far the hand opens]
    "man": dict(look=14, front=-16, fore=0.30, apart=0.075, knees=0.35, says=[(0.8, 2.2, "R", 0.75, 0.30, 35), (5.4, 1.5, "R", 0.45, 0.15, 10)]),   # (the warlord: one heavy hand, the other keeps the axe)
    "woman": dict(look=16, fore=0.26, tail=True, high=4, says=[(1.0, 2.6, "R", 0.60, 0.55, 60), (5.8, 1.6, "L", 0.35, 0.30, 30)]), "woman-armour": dict(look=16, fore=0.26, tail=True, high=4, says=[(1.0, 2.6, "R", 0.60, 0.55, 60)]),
    "queen": dict(look=16, fore=0.20, says=[(1.2, 3.0, "L", 0.62, 0.45, 70), (6.0, 1.8, "R", 0.30, 0.25, 40)]),
    "trader": dict(look=22, fore=0.42, tail=True, nod=1.4, says=[(0.3, 1.5, "R", 0.85, 0.35, 75), (0.6, 1.4, "L", 0.70, 0.35, 75), (3.2, 0.9, "R", 0.95, 0.0, 20), (4.3, 0.8, "R", 0.85, 0.1, 60), (6.3, 1.7, "L", 0.90, 0.45, 80)]),   # (deals with both hands)
    "lizard-queen": dict(look=11, fore=0.30, lean=0.4, nod=0.6, says=[(2.2, 3.4, "R", 0.50, 0.35, 65)]),   # (one slow hand, long silences)
    "hunter": dict(look=26, bent=0.90, long_=5.0, apart=0.075, knees=0.5),
    "nyvaren": dict(look=15, fore=0.24, nod=0.6, says=[(3.4, 1.8, "R", 0.32, 0.12, 45)]), "dark-elf-woman": dict(look=20, fore=0.22, nod=0.8, says=[]),   # (Nyvaren hardly moves a hand, Maelis none at all)
    "pirate": dict(look=18, fore=0.30, nod=1.2, says=[(0.5, 2.2, "R", 0.70, 0.75, 70), (0.9, 1.9, "L", 0.50, 0.60, 50), (4.6, 1.2, "R", 0.90, 0.1, 25), (6.6, 1.4, "L", 0.45, 0.35, 40)]),   # (broad, as if the room belonged to the captain)
    "gator": dict(look=14, fore=0.30, tail=True, high=-3, apart=0.13, knees=0.35, nod=0.9, says=[(1.2, 2.2, "R", 0.32, 0.15, 10), (5.6, 1.2, "R", 0.18, 0.05, 0)]),   # (Gorzhun: the left hand stays in its pocket, the knife points now and then)
    "suit": dict(look=12, front=-26, fore=0.55, nod=0.5, says=[(1.0, 2.4, "R", 0.28, 0.10, 10), (5.6, 1.6, "R", 0.20, 0.05, 0)]),   # (Ruzhan: quiet, the knife moves a little and that is enough)
    "moth": dict(look=18, fore=0.34, nod=1.0, says=[(0.8, 2.6, "R", 0.70, 0.45, 70), (1.2, 2.4, "L", 0.62, 0.45, 70), (5.4, 1.6, "L", 0.45, 0.2, 40)]),   # (the upper hands speak, the lower ones stay folded)
    "seraphel": dict(look=12, fore=0.34, lean=0.5, nod=0.6, says=[(1.0, 3.2, "R", 0.62, 0.35, 75), (5.6, 2.0, "L", 0.55, 0.40, 70)]),
    "knight": dict(look=10, fore=0.24, lean=0.6, apart=0.10, knees=0.3, nod=0.0),   # (never speaks)
    "othraun": dict(look=10, fore=0.26, lean=0.4, apart=0.13, knees=0.3, nod=0.4, says=[(1.4, 3.6, "L", 0.55, 0.40, 55)]),   # (the staff stays on its side, the free hand speaks once and slowly)
    "oressa": dict(look=13, fore=0.42, lean=0.8, nod=0.6, says=[(1.0, 2.8, "R", 0.50, 0.40, 60), (5.4, 2.0, "L", 0.42, 0.30, 50)]),   # (an empress: little, slow, sure)
    "orrukai-sergeant": dict(look=18, fore=0.34, lean=0.6, apart=0.09, knees=0.3, nod=1.0, says=[(0.8, 1.6, "R", 0.60, 0.20, 30), (4.4, 1.0, "R", 0.75, 0.05, 10), (6.4, 1.4, "L", 0.40, 0.25, 30)]),   # (short words, a pointing hand)
    "orrukai-captain": dict(look=13, fore=0.30, lean=0.6, apart=0.09, knees=0.25, nod=0.7, says=[(1.2, 2.6, "L", 0.60, 0.35, 45), (6.0, 1.2, "R", 0.40, 0.10, 10)]),
    "orrukai-scout": dict(look=26, fore=0.36, lean=0.8, apart=0.05, nod=1.2, says=[(0.6, 1.2, "R", 0.85, 0.30, 40), (3.8, 1.4, "L", 0.70, 0.40, 40), (6.6, 0.9, "R", 0.80, 0.05, 10)]),   # (never still, looks everywhere)
    "liss-seer": dict(look=12, fore=0.34, nod=1.3, says=[(1.2, 2.6, "L", 0.55, 0.40, 50), (5.6, 1.8, "R", 0.45, 0.28, 34)]),
    "liss-mage": dict(look=17, fore=0.28, nod=1.0, says=[(1.0, 2.2, "R", 0.60, 0.40, 50), (5.6, 1.4, "L", 0.45, 0.25, 30)]),
    "liss-archer": dict(look=17, fore=0.28, nod=1.0, says=[(1.0, 2.2, "R", 0.35, 0.25, 30), (5.6, 1.4, "L", 0.25, 0.15, 20)]),
    "liss-assassin": dict(look=17, fore=0.28, nod=1.0, says=[(1.0, 2.2, "R", 0.35, 0.25, 30), (5.6, 1.4, "L", 0.25, 0.15, 20)]),
    "liss-captain": dict(look=17, fore=0.28, nod=1.0, says=[(1.0, 2.2, "R", 0.60, 0.40, 50), (5.6, 1.4, "L", 0.45, 0.25, 30)]),
    "liss-guard": dict(look=17, fore=0.28, nod=1.0, says=[(1.0, 2.2, "R", 0.60, 0.40, 50), (5.6, 1.4, "L", 0.45, 0.25, 30)]),
    "orrukai-woman": dict(look=17, fore=0.28, nod=1.0, says=[(1.0, 2.2, "R", 0.60, 0.40, 50), (5.6, 1.4, "L", 0.45, 0.25, 30)]),
    "orrukai-breaker": dict(look=12, fore=0.30, lean=0.4, apart=0.06, knees=0.2, nod=0.6, says=[(1.4, 2.0, "L", 0.55, 0.25, 30)]),   # (his bare hand speaks, the machine's hangs)
    "liss-moon": dict(sway={"R": (1, 1.5, 1), "L": (1, 1.5, 1)}, look=20, fore=0.28, lean=0.7, nod=0.9, says=[(1.0, 2.4, "R", 0.6, 0.35, 50), (5.2, 1.8, "L", 0.45, 0.25, 35)]),
    "liss-valk": dict(sway={"R": (1, 1.5, 1)}, look=16, fore=0.28, lean=0.7, nod=0.9, says=[(1.0, 2.4, "L", 0.62, 0.35, 55), (5.8, 1.4, "L", 0.42, 0.2, 25)]),   # (the free hand speaks, the blade stays down)
    "liss-star": dict(sway={"L": (5, 11, 12), "R": (2, 4, 6)}, look=10, knees=0.2, lean=0.4, nod=0.6, says=[]),   # (old and slow: the raised hand rises and sinks with her breath)
    "liss-cup": dict(look=12, knees=0.2, lean=0.3, bow=5, nod=1.0, says=[]),   # (both hands hold the cup: a small bow, the head speaks)
    "liss-silver": dict(look=17, nod=1.2, says=[]),   # (his arms stay crossed, the head speaks)
    "liss-tide": dict(sway={"L": (1.5, 6, 6), "R": (1, 4, 5)}, look=11, knees=0.2, lean=0.3, nod=0.8, says=[]),   # (open arms: the forearms rise and sink a little)
    "kes-mask": dict(sway={"L": (2, 7, 8), "R": (2, 9, 10)}, look=15, knees=0.2, lean=0.5, nod=1.2, says=[]),   # (her hands work a little while she looks at you)
    "hurn-empress": dict(look=10, fore=0.3, lean=0.3, knees=0.2, nod=0.7, says=[(1.2, 3.2, "R", 0.40, 0.28, 45), (5.6, 1.8, "L", 0.34, 0.22, 35)]),
    "hurn-ember": dict(look=9, fore=0.25, lean=0.5, nod=0.8, says=[(1.4, 3.0, "L", 0.55, 0.35, 45)]),   # (the staff stays, the free hand speaks)
    "kes-wyrm": dict(look=15, wag=1.3, fore=0.25, lean=0.6, knees=0.25, nod=0.8, says=[(1.4, 3.4, "L", 0.50, 0.30, 35)]),   # (he looks down at whoever comes; one hand speaks)
    "mix-kessari": dict(look=20, tail=True, high=-6, apart=0.10, knees=0.3, lean=0.5, nod=1.4, says=[]),   # (both hands full: the head speaks)
    "mix-scholar": dict(look=9, fore=0.30, lean=0.3, bow=4, nod=0.4, says=[(1.6, 3.6, "L", 0.65, 0.15, 25)]), "mix-keeper": dict(look=6, fore=0.30, lean=0.2, bow=3, nod=0.2, says=[]),   # (the scholar lifts one hand, the keeper none)
    "mix-gloomfin": dict(look=16, fore=0.55, bent=0.93, apart=0.05, knees=0.4, lean=0.7, nod=1.0, says=[(1.0, 2.0, "L", 0.45, 0.30, 30), (5.4, 1.4, "L", 0.60, 0.15, 20)]),
    "emissary": dict(look=14, fore=0.28, lean=0.4, bow=3, nod=0.9, says=[(0.9, 2.8, "R", 0.60, 0.40, 60), (5.2, 2.0, "L", 0.50, 0.30, 50)]),   # (speaks with open hands, webbed fingers spread)
    "grey": dict(look=8, fore=0.34, lean=0.3, bow=4, nod=0.4, says=[(2.0, 4.0, "R", 0.70, 0.10, 20)])}   # (a hand that rises slowly and stays)
def settled(b, who, act, long_):   # (hair and cloth on top of a move that goes round)
    if who not in HANGS: return act, long_
    chain = Hang(b, act, HANGS[who], long_ * 2 + 0.6)
    def hung_(t):   # (hair and cloth settle for a whole round first; over the last half second they go back to where they began)
        t = t % long_; p, at, face = act(t); A = chain(t + long_); k = min(1, max(0, (t - long_ + 0.7) / 0.7)); k = k * k * (3 - 2 * k)
        if k > 0: B = chain(t); A = {q: tuple(np.array(v) * (1 - k) + np.array(B[q]) * k) for q, v in A.items()}
        p["way"].update(A); return p, at, face
    return hung_, long_
def idle(b, who, kind):
    if who == "ouranth": return ouranth_rest(b, kind)
    if who == "kes-serpent": act, long_ = serpent_rest(b, kind); return settled(b, who, act, long_)
    how = {"look": 14, "nod": 1.0, "says": [], "fore": 0.25, "lean": 1.0, "bow": 0, "bent": 0.985, "long_": 6.0, **HOW.get(who, {})}; make = WALKS[who]; g = {}
    inner = getattr(make, "of", make)(b); talk = kind == "talk"; long_ = 9.0 if talk else how["long_"]; base = inner.limbs(0.27, 0); mid, h = inner.mid, how["lean"]; feet, low = {}, []
    for q, sg in (("L", 1), ("R", -1)):   # (where each foot stands: beside each other, one a little in front)
        hip = b.head[f"leg{q}"]; toe = b.toe[q]; ankle = b.head[f"foot{q}"]; x = mid + sg * (inner.wide + how.get("apart", 0.040)); y = hip.y - (ankle.y - toe.y) - (0.030 if q == "R" else 0.0); feet[q] = (x - toe.x, y - toe.y, 0, 0)
        a = np.array([x, y, b.floor]) + np.array(ankle - toe) + [0, 0, float(-b.sole[q][:, 2].min())]; far = how["bent"] * sum(b.legs[q]); d = math.hypot(a[0] - hip.x, a[1] - hip.y); low.append(hip.z - (a[2] + math.sqrt(max(1e-6, far * far - d * d))))
    sink = max(low)
    def act(t):
        w = 2 * math.pi * t / long_; s1, s2, c1 = math.sin(w), math.sin(2 * w), math.cos(w); breath = math.sin(2 * w); look = how["look"] * (0.75 * math.sin(w - 0.4) + 0.35 * math.sin(2 * w + 1.0)) * (0.45 if talk else 1)
        ease = lambda v: (lambda k: k * k * k * (k * (6 * k - 15) + 10))(min(1, max(0, v))); said = {"L": [0, 0, 0], "R": [0, 0, 0]}; word = 0.0
        if talk:
            for when, many, q, high, out, open_ in how["says"]:   # (a hand comes up quickly, stays while it matters, sinks slowly)
                d = (t - when) % long_; k = ease(d / 0.45) * (1 - ease((d - many) / 0.9)); said[q][0] += high * k * (1 + 0.05 * math.sin(7.5 * d) * math.exp(-0.6 * d)); said[q][1] += out * k; said[q][2] += open_ * k * (0.8 + 0.2 * math.sin(2.6 * d)); word += k
        nod = how["nod"] * ((1.8 * math.sin(4 * w + 0.4) + 1.3 * math.sin(7 * w + 1)) * (0.55 + 0.45 * math.sin(w + 2)) + 1.2 * word) if talk else 0.8 * math.sin(w + 1); more = said["R"][0] - said["L"][0]; tip = how["nod"] * (2.4 * s2 + 1.4 * math.sin(3 * w)) if talk else 0.0
        p = {**{q: feet[q] for q in "LR"}, "knees": how.get("knees", 0.12), "sink": sink + 0.004 * h * (1 + s1) + 0.0015 * breath, "shift": (0.020 * h + (0.014 if talk else 0.008) * h * s1, 0), "hips": (inner.crouch[0] * 0.3 + inner.lean * 0.4, -3.2 * h - (1.4 if talk else 0.8) * h * s1, 2 * h + 1.5 * more), "spine": (0.8 * word, 2.0 * h + 0.5 * h * s1, -1 * h + 2.0 * more), "chest": (-1.2 * breath - inner.lean * 0.3, 1.8 * h, -1.5 * h + 2.5 * more), "neck": (0, 0, look * 0.35), "head": (how["bow"] + nod, 1.5 * h + tip, look + how.get("front", 0)), "look": 1.0, "twist": {}}
        o = math.sin(rad(inner.arm_out)); way = {}
        for q, sg, late in (("L", 1, 0.0), ("R", -1, 2.3)):
            if f"arm{q}" in inner.still:
                if q in how.get("sway", {}): m = how["sway"][q]; p[f"arm{q}"], p[f"fore{q}"], p[f"hand{q}"] = (m[0] * s1, 0, 0), (m[1] * math.sin(w - 0.35), 0, 0), (m[2] * math.sin(w - 0.9), 0, 0)   # (a hand held up rises and sinks slowly: degrees for arm, forearm, hand)
                continue
            f = how["fore"] + 0.03 * math.sin(w + late); up, out, open_ = said[q]; a1 = math.atan(f) + up * 1.75   # (the elbow stays by the body, the forearm comes up from it; the hand opens about its own length)
            way[f"arm{q}"] = (sg * o * (1 + 0.35 * out), -0.04 - 0.16 * up, -1); way[f"fore{q}"] = (sg * (0.07 + out * 0.85 * math.sin(min(a1, 1.57))), -math.sin(a1), -math.cos(a1))
            p[f"hand{q}"] = (3 * math.sin(w + late) - 8 * up, 0, 0); p["twist"][f"fore{q}"] = -sg * open_ * 0.60; p["twist"][f"hand{q}"] = -sg * open_ * 0.75
        if who == "man": way.update(axe(0.02 * s1))
        p["way"] = way
        if how.get("tail"): p["tail"] = trailing(len(b.tails), t, high=how.get("high", -14), swing=0.16, beat=1 / long_, late=0.5)
        if who == "suit": k = math.sin(24 * t) * sum(math.exp(-((t - a) / 0.20) ** 2) for a in (1.6, 4.4)); p["tongue1"], p["tongue2"], p["neck"] = (22 * k, 0, 0), (34 * k, 0, 0), (3 * s2, 0, look * 0.35 - 14)
        if who in ("moth", "seraphel"): m = moth_more(t / long_, who == "moth"); way.update(m.pop("way")); p.update(m)
        if how.get("wag"): p.update(wag(2 * t / long_, how["wag"]))
        if who == "othraun": p.update(ribbons(2 * t / long_, 0.7))
        if who == "hunter":
            m = base["way"]
            for q, sg, late in (("L", 1, 0.0), ("R", -1, 1.4)):
                e = 0.10 * math.sin(2 * w + late); way[f"arm{q}"] = (sg * 0.55, 0.05 - e * 0.5, -0.80); way[f"fore{q}"] = (sg * 0.10, -0.80 - e, -0.42 + e); way[f"limb{q}1"] = (sg * 0.36, 0.06 - e, -1); way[f"limb{q}2"] = (sg * 0.16, -0.30 - e, -1); p[f"hand{q}"] = (10 + 8 * math.sin(3 * w + late), 0, 0)
                for k in range(1, 7): a = 0.6 * k; p[f"feel{q}{k}"] = (4.5 * math.sin(3 * w - a + sg), sg * 5.0 * math.sin(2 * w - a + 0.6 * sg), 4.0 * math.sin(5 * w - a))
        return p, (0, 0), 0
    return settled(b, who, act, long_)
