"""A real person's walk, put on any boned body with two legs. The bends of hip, knee and ankle through one round are those measured on healthy people walking (rounded from what the textbooks on gait print);
how high the body rides and how fast it goes then follow from the foot that carries it, so no foot slides. Gait(body, ...)(t) -> pose, place, facing."""
from moving import *
from scipy.interpolate import CubicSpline
AT = np.arange(0, 1.0001, 0.05)
THIGH = [22, 21, 19, 16, 12, 7.5, 3, -1, -5, -8.5, -11, -10.5, -6, 2, 10, 16.5, 21, 23.5, 24, 23, 22]
KNEE = [4, 10, 16, 18, 17, 14, 11, 8, 6, 6, 9, 18, 33, 49, 59, 61, 54, 40, 22, 8, 4]
FOOT = [18, 7, 0, 0, 0, 0, 0, 0, -1, -4, -12, -28, -48, -60, -58, -48, -33, -15, 3, 15, 18]   # (toes up is +)
thigh, knee, foot = (CubicSpline(AT, v, bc_type="periodic") for v in (THIGH, KNEE, FOOT))
def carries(p):   # (how much of the weight a foot has, from the heel's touch to the toe's leaving)
    p = p % 1.0; f = lambda k: k * k * (3 - 2 * k); return float(f(min(1, p / 0.12)) if p < 0.5 else f(max(0, 1 - (p - 0.5) / 0.12)))
class Gait:
    def __init__(s, b, beat=1.2, stride=1.0, bend=0.75, sway=0.035, roll=3.5, twist=6, chest=6, arms=1.0, elbow=1.0, wide=0.035, out=7, lean=1.5, arm_out=8, still=(), extra=None, crouch=(0, 0), heel=1.0, fold=1.0):
        s.b, s.beat, s.stride, s.bend, s.sway, s.roll, s.twist, s.chest, s.arms, s.elbow, s.wide, s.out, s.lean, s.arm_out, s.still, s.extra, s.crouch, s.heel, s.fold = b, beat, stride, bend, sway, roll, twist, chest, arms, elbow, wide, out, lean, arm_out, still, extra, crouch, heel, fold
        s.yaw = {q: math.degrees(math.atan2(b.toe[q].x - b.head[f"foot{q}"].x, -(b.toe[q].y - b.head[f"foot{q}"].y))) for q in "RL"}; s.mid = (b.head["legL"].x + b.head["legR"].x) / 2; n = 120; need, contact, clear = [], [], []
        for i in range(n + 1):
            p = i / n; R, H = b.solve(s.limbs(p, 0)); row = []
            for q, ph in (("L", p), ("R", p + 0.5)): X = np.array(H[f"foot{q}"])[None] + (b.sole[q] + np.array(b.toe[q] - b.head[f"foot{q}"])) @ np.array(R[f"foot{q}"]).T; row.append(X)
            contact.append(row)
        rise = []
        for i in range(n + 1): p = i / n; w = np.array([carries(p), carries(p + 0.5)]); low = np.array([X[:, 2].min() for X in contact[i]]); up = b.floor - low; mean = float((w * up).sum() / w.sum()); k = 0.012 / b.scale; both = np.where(w > 0.02, up, -9); rise.append(max(mean, float(k * np.log(np.exp((both - both.max()) / k).sum()) + both.max()) - k * 0.7)); clear.append([float(l + rise[-1] - b.floor) for l in low])
        go = [0.0]
        for i in range(n):
            p = (i + 0.5) / n; w = np.array([carries(p), carries(p + 0.5)]); d = []
            for k in (0, 1): A, B = contact[i][k], contact[i + 1][k]; z = A[:, 2] + B[:, 2]; on = z < z.min() + 0.006; d.append(float((B[on, 1] - A[on, 1]).mean()))
            go.append(go[-1] - float((w * d).sum() / w.sum()))
        s.long_ = go[-1]; s.rise = CubicSpline(np.linspace(0, 1, n + 1), rise[:-1] + [rise[0]], bc_type="periodic"); s.go = PchipInterpolator(np.linspace(0, 1, n + 1), go); C = np.array(clear)
        print(f"one round {abs(s.long_) * b.scale:.2f} m in {beat} s, rides {np.ptp(rise) * b.scale * 100:.1f} cm up and down, deepest foot {C.min() * b.scale * 100:.1f} cm", flush=True)
    def limbs(s, p, rise):
        w = 2 * math.pi * p; sn, cs = math.sin(w), math.cos(w); b = s.b; way, flat = {}, {}; shift = s.sway * math.sin(w - 0.25)
        for q, sg, ph in (("L", 1, p), ("R", -1, p + 0.5)):
            ph %= 1.0; th = float(thigh(ph)) * s.stride; k = float(knee(ph)) * s.fold; k *= s.bend + (1 - s.bend) * min(1, max(0, (ph - 0.45) / 0.15)); a, c = b.legs[q]; hip = b.head[f"leg{q}"].x + shift; side = (s.mid + sg * s.wide - hip) / (a + c); th += s.crouch[0]; k += s.crouch[1]; t1, t2 = rad(th), rad(th - k); way[f"leg{q}"] = (side, -math.sin(t1), -math.cos(t1)); way[f"shin{q}"] = (side, -math.sin(t2), -math.cos(t2)); f = float(foot(ph)); f *= s.stride * s.heel if f > 0 else 1; flat[f"foot{q}"] = (-f, sg * s.out - s.yaw[q])
            swing = -math.cos(2 * math.pi * (ph - 0.03)); up = (4 + 17 * swing) * s.arms; low = up + (14 + 9 * (swing + 1)) * s.elbow   # (the arm goes with the other leg: back when this side's heel touches)
            if f"arm{q}" not in s.still: o = math.sin(rad(s.arm_out)); way[f"arm{q}"] = (sg * o, -math.sin(rad(up)), -math.cos(rad(up))); way[f"fore{q}"] = (sg * o * 0.35, -math.sin(rad(low)), -math.cos(rad(low)))
        pose = {"way": way, "flat": flat, "sink": -rise, "shift": (shift, 0), "hips": (s.lean, -s.roll * math.sin(w - 0.1), -s.twist * cs), "spine": (0, s.roll * 0.55 * math.sin(w - 0.1), (s.twist + s.chest) * 0.45 * cs), "chest": (-s.lean * 0.7, s.roll * 0.65 * math.sin(w - 0.1), (s.twist + s.chest) * 0.55 * cs), "neck": (0, 0, -s.chest * 0.5 * cs), "head": (0, 0, 0), "look": 1.0, "handL": (4 * cs, 0, 0), "handR": (-4 * cs, 0, 0)}
        return pose
    def __call__(s, t):
        c = t / s.beat; p = c % 1.0; pose = s.limbs(p, float(s.rise(p))); s.extra and pose.update(s.extra(t, c)); return pose, (0, (math.floor(c) * s.long_ + float(s.go(p))) * s.b.scale), 0
