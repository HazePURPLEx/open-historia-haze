"""How the guard robot, the battle suit, the silver soldier and Jiro Ash move: a walk, a stand and one blow each. MOVES: name -> (body, time -> pose, place, facing; how long it lasts)."""
from moving import *
TALL = {"aurora": 2.1, "suit": 2.0, "soldier": 2.5, "jiro": 1.95, "enforcer": 1.85, "officer": 1.9}
TURNED = {"jiro": {"hips": 38, "head": 34, "legR": 56, "shinR": 66, "footR": 70, "legL": 22, "shinL": 12, "footL": 8}, "enforcer": {"hips": 16, "head": 6, "footR": 32, "shinR": 28, "legR": 22, "footL": 0, "shinL": 6, "legL": 10}}
MOVES = {}
def soft(k): k = min(max(k, 0), 1); return k * k * (3 - 2 * k)
def under(b, q, wide):
    """How far each foot has to go from where the sculpt has it to stand under its own hip, `wide` from the middle."""
    mid = b.head["hips"]; return ((1 if q == "L" else -1) * wide + mid.x - b.toe[q].x, 0.0)
def walk(stride, beat, wide, stand=0.62, lift=0.11, bend=0.03, roll=3, sway=0.02, twist=6, swing=16, hunch=3, elbow=-16, toes=(-14, 34, 44), hock=None, front=-0.135, more=None):
    """stride: how far one foot goes, in the sculpt's measure; beat: seconds for two steps; toes: how the foot lies as it lands, leaves the ground and hangs; hock: the same for the shank above it, for a leg that bends backwards."""
    def foot(p):
        p %= 1.0
        if p < stand: k = p / stand; return -stride / 2 + stride * k, 0.0, np.interp(k, [0, 0.13, 0.62, 1], [toes[0], 0, 0, toes[1]]), np.interp(k, [0, 0.4, 0.75, 1], [hock[0], hock[1], hock[2], hock[3]]) if hock else 0
        k = (p - stand) / (1 - stand); return stride / 2 - stride * soft(k), lift * math.sin(math.pi * k ** 0.85) ** 1.2, np.interp(k, [0, 0.3, 0.8, 1], [toes[1], toes[2], toes[0] * 0.6, toes[0]]), np.interp(k, [0, 0.35, 0.8, 1], [hock[3], hock[4], hock[0], hock[0]]) if hock else 0
    def pose(b, t):
        p = t / beat; s, c = math.sin(2 * math.pi * p), math.cos(2 * math.pi * p); out = {"sink": bend + 0.012 * math.cos(4 * math.pi * p), "shift": (sway * s, 0.0), "hips": (hunch * 0.4, roll * s, -twist * c), "spine": (hunch * 0.3, -roll * 0.7 * s, twist * 0.9 * c), "chest": (hunch * 0.3, -roll * 0.5 * s, twist * 1.1 * c), "neck": (-hunch * 0.3, 0, -twist * 0.4 * c), "head": (0, 0, 0), "look": 0.9}
        for q, off, sign in (("L", 0.0, 1), ("R", 0.5, -1)):
            y, up, heel, h = foot(p + off); x = under(b, q, wide)[0]; out[q] = (x, y - b.toe[q].y + b.head["hips"].y + front, up, heel); out[f"hock{q}"] = h; out[f"arm{q}"] = (sign * swing * c - 2, 0, 0); out[f"fore{q}"] = (elbow - 0.45 * swing * (1 - sign * c), 0, 0); out[f"hand{q}"] = (0, 0, 0)
        if more: out.update(more(b, t, p, out))
        return out, (0, -t / beat * stride / stand * b.scale), 0
    pose.speed = stride / stand / beat; return pose
def round_(keys):
    """A line through these points of a loop (0 to 1), going over softly at its end too."""
    k = [(t - 1, v) for t, v in keys] + list(keys) + [(t + 1, v) for t, v in keys]; f = PchipInterpolator(*zip(*k)); return lambda p: float(f(p % 1.0))
LEANS = round_([(0.0, -1), (0.10, -0.95), (0.32, 1), (0.60, 0.92), (0.84, -1)]); LOOKS = round_([(0.0, 0), (0.14, 0.05), (0.25, 1), (0.42, 0.93), (0.54, 0.1), (0.66, -0.75), (0.80, -0.7), (0.92, 0)])
def still(p, breath=1.2, beat=6.0, look=10, more=None, over=0.03, tilt=2.6, late=0.0, first=1):
    """Standing: the weight goes slowly from one leg to the other (over: how far the hips go, tilt: how much they tip), the head looks to one side, rests there and looks to the other, the chest coming a little with it. late: where in the loop it begins, first: the side it looks to first; so that no two do it in step."""
    def pose(b, t):
        k = t / beat + late; w = 2 * math.pi * t / beat * 2; side, at = LEANS(k), first * LOOKS(k); slow = first * LOOKS(k - 0.03); out = {**p}; add = lambda n, v: out.__setitem__(n, tuple(np.add(out.get(n, (0, 0, 0)), v))); x, y = out.get("shift", (0, 0)); out["shift"] = (x + over * side, y)
        add("hips", (0, -tilt * side, 0)); add("spine", (0, tilt * 0.8 * side, look * 0.05 * slow)); add("chest", (-breath * math.sin(w), tilt * 0.55 * side, look * 0.16 * slow)); add("neck", (0, 0, look * 0.2 * at)); add("head", (1.5 * abs(at), 0, look * at)); add("armL", (breath * math.sin(w) + 1.5 * side, 0, 0)); add("armR", (breath * math.sin(w) - 1.5 * side, 0, 0)); add("foreL", (-2.5 * (1 + side), 0, 0)); add("foreR", (-2.5 * (1 - side), 0, 0)); out["sink"] = out.get("sink", 0) + 0.006 + 0.003 * math.sin(w) + 0.006 * side * side
        if more: out.update(more(b, t, t / beat, out))
        return out, (0, 0), 0
    return pose
def blow(keys, more=None):
    f = between(keys)
    def pose(b, t):
        p = f(t)
        if more: p.update(more(b, t, 0, p))
        return p, (0, 0), 0
    return pose
# The guard: an even, heavy walk, back straight; it looks from side to side; one step in and a straight blow.
MOVES["aurora-walk"] = (walk(0.50, 1.2, 0.15, lift=0.09, bend=0.018, roll=2.5, swing=15, hunch=3, elbow=-14), 1.2)
MOVES["aurora-stand"] = (still({"L": (0, -0.02, 0, 0), "R": (0, 0.03, 0, 0), "sink": 0.012, "foreL": (-12, 0, 0), "foreR": (-12, 0, 0), "look": 1.0}, 0.8, 6.0, 30, over=0.024, tilt=1.8), 6.0)
box = {"L": (-0.04, -0.14, 0, 0), "R": (0.02, 0.16, 0, 12), "sink": 0.09, "shift": (0, 0.0), "hips": (6, 0, -22), "spine": (4, 0, -6), "chest": (4, 0, -8), "neck": (-4, 0, 12), "head": (2, 0, 0), "look": 0.9, "armL": (-42, -4, 0), "foreL": (-84, 0, 0), "handL": (0, 0, 0), "armR": (-26, 4, 0), "foreR": (-104, 0, 0), "handR": (-10, 0, 0)}
back = {**box, "sink": 0.12, "shift": (-0.02, 0.05), "hips": (4, 0, -36), "spine": (2, 0, -10), "chest": (2, 0, -12), "neck": (-2, 0, 24), "armR": (6, 14, 0), "foreR": (-112, 0, 0), "armL": (-60, -8, 0), "foreL": (-70, 0, 0)}
hit = {**box, "L": (-0.04, -0.30, 0, 0), "R": (0.02, 0.14, 0, 36), "sink": 0.14, "shift": (0.02, -0.12), "hips": (14, 0, 24), "spine": (6, 0, 12), "chest": (6, 0, 16), "neck": (-8, 0, -24), "armR": (-86, 0, 4), "foreR": (-6, 0, 0), "handR": (-62, 0, 0), "armL": (8, -10, 0), "foreL": (-96, 0, 0)}   # (it stops whoever it is with the flat of its hand)
MOVES["aurora-blow"] = (blow([(0, box), (0.3, box), (0.72, back), (0.84, back), (1.04, hit), (1.35, hit), (2.0, box), (2.4, box)]), 2.3)
# The suit: a person's walk in heavy plate.
MOVES["suit-walk"] = (walk(0.50, 1.12, 0.14, lift=0.085, bend=0.016, roll=3, swing=17, hunch=4, elbow=-20), 1.12)
MOVES["suit-stand"] = (still({"L": (0, -0.03, 0, 0), "R": (0, 0.03, 0, 0), "sink": 0.012, "hips": (0, 0, 4), "foreL": (-16, 0, 0), "foreR": (-16, 0, 0), "look": 1.0}, 1.4, 6.0, 24, over=0.026, tilt=2.4, late=0.31, first=-1), 6.0)
def held(b, p, at, up=0.0, side=0.0, fore=0.19, kick=0.0):
    """A weapon in both hands: `at`: where the web of the right thumb lies, in the sculpt's measure from between the hips; up, side: where it points (degrees); fore: how far before that the left hand holds it. Film.py puts the weapon there (`gun`)."""
    way = turn(z=side) @ turn(x=-up); web = Vector(at) + b.head["hips"] + way @ Vector((0, kick, 0)); p["gun"] = (tuple(web), up, side); web_in = 0.62 * (b.tail["handR"] - b.head["handR"]).length; low = 0.03
    p["reachR"] = tuple(web + way @ Vector((-0.012, web_in, 0.0))); p["layR"] = (-72 - up, 0, side); p["reachL"] = tuple(web + way @ Vector((0.035, -fore + web_in * 0.75, -low))); p["layL"] = (-84 - up, 38, side); p["elbowL"] = (0.35, 0.1, -1); p["elbowR"] = (-0.7, 0.35, -1); return p
def carries(b, t, p, o): w = 4 * math.pi * p; return held(b, {}, (-0.10, -0.20, 0.27 + 0.004 * math.sin(w)), -24, 26)
MOVES["suit-carry"] = (walk(0.50, 1.12, 0.14, lift=0.085, bend=0.016, roll=2.5, twist=4, swing=0, hunch=5, elbow=0, more=carries), 1.12)
braced = {"L": (-0.05, -0.16, 0, 0), "R": (0.0, 0.12, 0, 0), "sink": 0.06, "shift": (0, 0), "hips": (6, 0, -16), "spine": (3, 0, -4), "chest": (3, 0, -4), "neck": (-2, 0, 8), "head": (4, 0, 0), "look": 0.95, "up": (0, 0)}
def fires(b, t, _, p):
    p.pop("up"); k = soft((t - 0.35) / 0.55) * (1 - soft((t - 2.1) / 0.6)); kick = sum(math.exp(-(t - s) * 14) * 0.022 for s in (1.15, 1.42, 1.69) if t >= s); a, c = np.array((-0.10, -0.20, 0.27)), np.array((-0.085, -0.23, 0.475)); held(b, p, tuple(a + (c - a) * k), -24 * (1 - k) + kick * 60, 26 * (1 - k), kick=kick); p["shot"] = max([math.exp(-(t - s) * 40) for s in (1.15, 1.42, 1.69) if t >= s] or [0]); return p
MOVES["suit-blow"] = (blow([(0, braced), (3, braced)], fires), 2.8)
# The silver soldier: long steps on the balls of its feet, low and leaning; then one rush and a sweep of the arm.
MOVES["soldier-walk"] = (walk(0.66, 1.15, 0.25, lift=0.16, bend=0.035, roll=3.5, twist=8, swing=17, hunch=12, elbow=-26, toes=(-8, 38, 55), hock=(-10, 4, 18, 40, 48), front=-0.20, more=lambda b, t, p, o: {"armL": (o["armL"][0] + 14, -4, 0), "armR": (o["armR"][0] - 10, 4, 0)}), 1.15)
crouch = {"sink": 0.05, "hips": (10, 0, 0), "spine": (4, 0, 0), "chest": (2, 0, 0), "neck": (-6, 0, 0), "armL": (-8, 0, 0), "armR": (-8, 0, 0), "foreL": (-24, 0, 0), "foreR": (-24, 0, 0), "look": 0.9}
MOVES["soldier-stand"] = (still(crouch, 1.6, 6.0, 26, over=0.045, tilt=3.0, late=0.55), 6.0)
low = {**crouch, "L": (0, 0, 0, 0), "R": (0, 0.05, 0, 0), "hockL": 0, "hockR": 0, "sink": 0.12, "shift": (0, 0.04), "hips": (18, 0, -26), "spine": (8, 0, -10), "chest": (4, 0, -14), "neck": (-14, 0, 24), "armR": (30, 34, 0), "foreR": (-70, 0, 0), "handR": (10, 0, 0), "armL": (-40, 0, 0), "foreL": (-50, 0, 0), "handL": (0, 0, 0), "head": (0, 0, 0)}
rake = {**low, "L": (0, -0.22, 0, 0), "R": (0, 0.05, 0, 40), "hockR": 34, "sink": 0.15, "shift": (0.02, -0.16), "hips": (28, 0, 30), "spine": (8, 0, 14), "chest": (6, 0, 20), "neck": (-18, 0, -34), "armR": (-92, 0, 26), "foreR": (-18, 0, 0), "handR": (-18, 0, 0), "armL": (30, -18, 0), "foreL": (-40, 0, 0)}
MOVES["soldier-blow"] = (blow([(0, {**low, **crouch}), (0.25, {**low, **crouch}), (0.75, low), (0.88, low), (1.12, rake), (1.4, rake), (2.1, {**low, **crouch}), (2.5, {**low, **crouch})]), 2.4)
# Jiro Ash: unhurried, the sword low, the other hand on its sheath; coat and torn cloth come after him.
CLOTH = (("coatR", 3, 1.0, 0.0), ("coatB", 3, 1.1, 0.5), ("coatC", 3, 1.1, 0.9), ("coatO", 3, 1.2, 1.4), ("coatL", 3, 0.8, 0.3), ("coatF", 2, 0.7, 0.2), ("cloakA", 3, 1.6, 0.4), ("cloakB", 3, 1.6, 0.9), ("cloakC", 3, 1.7, 0.0), ("cloakD", 3, 2.4, 0.7))
def cloth(t, beat, much, back=0.0, side=0.0):
    """back: how far the cloth is blown behind him, side: to his left (degrees at the root)."""
    out = {}; w = 2 * math.pi * t / beat
    for c, n, k_, late in CLOTH:
        for i in range(n): k = (0.35 + 0.65 * i / (n - 1)) * much * k_; near = 1.0 if i == 0 else 0.35; out[f"{c}{i + 1}"] = (k * 0.8 * math.sin(2 * w - 1.0 * i - late) + back * near, k * 0.8 * math.sin(w - 0.9 * i - late) - side * near, k * 0.5 * math.sin(w - 0.9 * i - late))
    return out
def with_legs(b, out):
    """The front of the coat gives way to the knee that comes forward."""
    for q, c in (("L", "coatL"), ("R", "coatR")): go = min(0.0, out[q][1] + b.toe[q].y - b.head["hips"].y + 0.16) * 70; x, y, z = out[f"{c}1"]; out[f"{c}1"] = (x + go, y, z)
def strolls(b, t, p, o): o = {**o, **cloth(t, 1.25, 4.5, 4)}; with_legs(b, o); o.update({"holdL": 1, "armR": (0.35 * o["armR"][0] - 2, 6, 0), "foreR": (-4, 0, 0), "handR": (4, 0, 0)}); return o
MOVES["jiro-walk"] = (walk(0.50, 1.25, 0.095, lift=0.08, bend=0.016, roll=3, twist=5, swing=13, hunch=4, elbow=-10, more=strolls), 1.25)
calm = {"L": (0.0, -0.03, 0, 0), "R": (0.0, 0.0, 0, 0), "sink": 0.012, "holdL": 1, "armR": (0, 5, 0), "look": 1.0, "neck": (0, 0, 0)}
MOVES["jiro-stand"] = (still(calm, 1.4, 6.0, 22, more=lambda b, t, p, o: cloth(t, 3.0, 3.6, 1.5), over=0.022, tilt=2.6, late=0.18, first=-1), 6.0)
ready = {"L": (0.0, -0.10, 0, 0), "R": (0.0, 0.05, 0, 0), "sink": 0.07, "shift": (0, 0), "hips": (8, 0, -18), "spine": (4, 0, -6), "chest": (4, 0, -8), "neck": (-6, 0, 16), "head": (0, 0, 0), "look": 0.95, "armR": (10, 14, 0), "foreR": (-20, 0, 0), "handR": (0, 0, 0), "holdL": 1, "blow": (0, 0)}
high = {**ready, "sink": 0.05, "shift": (-0.01, 0.05), "hips": (-2, 0, -30), "spine": (-4, 0, -10), "chest": (-6, 0, -12), "neck": (4, 0, 30), "armR": (-150, 12, 0), "foreR": (-38, 0, 0), "handR": (-14, 0, 0), "blow": (-4, -5)}
cut = {**ready, "L": (0.0, -0.32, 0, 0), "R": (0.0, 0.05, 0, 34), "sink": 0.16, "shift": (0.02, -0.13), "hips": (20, 0, 22), "spine": (10, 0, 12), "chest": (10, 0, 16), "neck": (-14, 0, -26), "armR": (-72, 0, 26), "foreR": (-10, 0, 0), "handR": (-22, 0, 0), "blow": (13, 9)}
done = {**cut, "sink": 0.18, "hips": (22, 0, 32), "chest": (12, 0, 24), "neck": (-14, 0, -40), "armR": (-46, 0, 36), "foreR": (-10, 0, 0), "handR": (-28, 0, 0), "blow": (8, 12)}
def flies(b, t, _, p): c = p.pop("blow"); p.update(cloth(t, 1.4, 3.5, *c)); p.setdefault("R", ready["R"]); with_legs(b, p); return p
MOVES["jiro-blow"] = (blow([(0, ready), (0.3, ready), (0.95, high), (1.12, high), (1.34, cut), (1.46, done), (1.9, done), (2.8, ready), (3.2, ready)], flies), 3.0)
# The space police: a trained person's walk; both hands on a pistol; and going through somebody's hold, bent over it.
MOVES["enforcer-walk"] = (walk(0.48, 1.08, 0.10, lift=0.075, bend=0.014, roll=2.5, twist=5, swing=16, hunch=2, elbow=-14), 1.08)
easy = {"L": (-0.10, 0.0, 0, 0), "R": (0.02, 0.0, 0, 0), "sink": 0.012, "hips": (0, 0, 0), "look": 1.0, "armL": (4, 0, 0), "armR": (4, 0, 0), "foreL": (-10, 0, 0), "foreR": (-14, 0, 0)}
MOVES["enforcer-stand"] = (still(easy, 1.4, 6.0, 28, over=0.024, tilt=3.0, late=0.72), 6.0)
def aims(b, t, _, p, to=(-0.01, -0.50, 0.55)):
    p.pop("up"); k = soft((t - 0.3) / 0.45) * (1 - soft((t - 2.2) / 0.6)); a, c = np.array((-0.02, -0.21, 0.13)), np.array(to); return held(b, p, tuple(a + (c - a) * k), -58 * (1 - k), 0, fore=0.0)
MOVES["enforcer-blow"] = (blow([(0, {**braced, "R": (0.03, 0.02, 0, 0), "L": (-0.12, -0.12, 0, 0), "hips": (4, 0, -6)}), (0.8, {**braced, "R": (0.03, 0.04, 0, 0), "L": (-0.12, -0.16, 0, 0), "hips": (6, 0, -6)}), (3, {**braced, "R": (0.03, 0.02, 0, 0), "L": (-0.12, -0.12, 0, 0), "hips": (4, 0, -6)})], aims), 2.8)
def rummages(b, t, _, p, deep=0.235):
    w = 2 * math.pi * t / 2.4; h = b.head["hips"]; p.pop("up")
    for q, x, late in (("L", 0.13, 0.0), ("R", -0.13, math.pi)): s = math.sin(w + late); p[f"reach{q}"] = (h.x + x + 0.05 * math.cos(w + late), h.y - 0.50 + 0.05 * s, h.z - deep + 0.05 * s); p[f"lay{q}"] = (-38 + 14 * s, 0, 0)
    p["head"] = (22, 0, 9 * math.sin(w)); return p
over = {**braced, "R": (0.0, 0.05, 0, 14), "L": (-0.10, -0.12, 0, 0), "sink": 0.16, "shift": (0, 0.06), "hips": (34, 0, 0), "spine": (12, 0, 0), "chest": (10, 0, 0), "neck": (0, 0, 0), "look": 0.45}
MOVES["enforcer-search"] = (blow([(0, over), (3, over)], rummages), 2.4)
# Their officer: the same schooling, a heavier armour; the sculpt holds its arms away from the body, here they hang.
def closed(p, one, two, thumb=0):
    """Both hands closing: how far (degrees) the fingers bend at the knuckle and in the middle, and the thumb to them."""
    for q, g in (("R", -1), ("L", 1)): p[f"fing{q}"] = (0, g * one, 0); p[f"nail{q}"] = (0, g * two, 0); p[f"thumb{q}"] = (0, -g * thumb, 0)
    return p
def hang(b, t, p, o): return {**closed({}, 14, 22), "armL": (o["armL"][0], 15, 0), "armR": (o["armR"][0], -15, 0)}
MOVES["officer-walk"] = (walk(0.49, 1.14, 0.125, lift=0.08, bend=0.016, roll=2.5, twist=5, swing=15, hunch=3, elbow=-14, more=hang), 1.14)
MOVES["officer-stand"] = (still({"L": (-0.03, -0.03, 0, 0), "R": (0.03, 0.02, 0, 0), "sink": 0.012, "look": 1.0, "foreL": (-12, 0, 0), "foreR": (-12, 0, 0)}, 1.2, 6.0, 26, more=hang, over=0.026, tilt=2.4, late=0.42, first=-1), 6.0)
MOVES["officer-blow"] = (blow([(0, {**braced, "hips": (4, 0, -6)}), (0.8, {**braced, "L": (-0.05, -0.18, 0, 0)}), (3, {**braced, "hips": (4, 0, -6)})], lambda *a: closed(aims(*a, to=(-0.02, -0.46, 0.49)), 62, 70, 10)), 2.8)
MOVES["officer-search"] = (blow([(0, {**over, "sink": 0.20}), (3, {**over, "sink": 0.20})], lambda b, t, _, p: closed(rummages(b, t, _, p, deep=0.30), 24 + 14 * math.sin(2 * math.pi * t / 1.2), 30 + 14 * math.sin(2 * math.pi * t / 1.2))), 2.4)
