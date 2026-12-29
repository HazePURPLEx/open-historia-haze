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
    def __init__(s, b, beat=1.2, stride=1.0, bend=0.75, sway=0.035, roll=3.5, twist=6, chest=6, arms=1.0, elbow=1.0, wide=0.035, out=7, lean=1.5, arm_out=8, still=(), extra=None, crouch=(0, 0), heel=1.0, fold=1.0, flick=1.0):
        s.b, s.beat, s.stride, s.bend, s.sway, s.roll, s.twist, s.chest, s.arms, s.elbow, s.wide, s.out, s.lean, s.arm_out, s.still, s.extra, s.crouch, s.heel, s.fold, s.flick = b, beat, stride, bend, sway, roll, twist, chest, arms, elbow, wide, out, lean, arm_out, still, extra, crouch, heel, fold, flick
        s.yaw = {q: math.degrees(math.atan2(b.toe[q].x - b.head[f"foot{q}"].x, -(b.toe[q].y - b.head[f"foot{q}"].y))) for q in "RL"}; s.mid = (b.head["legL"].x + b.head["legR"].x) / 2; n = 120; s.under = {q: b.sole[q] + np.array(b.toe[q] - b.head[f"foot{q}"]) for q in "RL"}
        # How high the hips ride: lowest just after a heel has come down, highest over the standing leg; each foot on the ground then reaches it with its knee, so none hovers and none sinks in.
        up = lambda ph: np.mean([-s.gap(q, p_, 0)[0] for q, p_ in (("L", ph), ("R", ph))]); high, low_ = up(0.30), min(up(0.025), up(0.30) - 0.008 / b.scale); high = min(high, low_ + 0.045 / b.scale); s.ride = lambda p: (high + low_) / 2 + (high - low_) / 2 * math.cos(4 * math.pi * (p - 0.30)); contact, clear = [], []
        for i in range(n + 1):
            p = i / n; R, H = b.solve(s.limbs(p, s.ride(p))); row = [np.array(H[f"foot{q}"])[None] + s.under[q] @ np.array(R[f"foot{q}"]).T for q in "LR"]; contact.append(row); clear.append([float(X[:, 2].min() - b.floor) for X in row])
        go = [0.0]
        for i in range(n):
            p = (i + 0.5) / n; w = np.array([carries(p), carries(p + 0.5)]); d = []
            for k in (0, 1): A, B = contact[i][k], contact[i + 1][k]; z = A[:, 2] + B[:, 2]; on = z < z.min() + 0.006; d.append(float((B[on, 1] - A[on, 1]).mean()))
            go.append(go[-1] - float((w * d).sum() / w.sum()))
        s.long_ = go[-1]; s.rise = s.ride; s.go = PchipInterpolator(np.linspace(0, 1, n + 1), go); C = np.array(clear) * b.scale * 100
        print(f"one round {abs(s.long_) * b.scale:.2f} m in {beat} s, rides {2 * (high - low_) / 2 * b.scale * 100:.1f} cm up and down, feet from {C.min():.1f} cm, heel comes down at {C[0, 0]:.1f} cm", flush=True)
    def body(s, p):   # (how the trunk leans and turns)
        w = 2 * math.pi * p; cs = math.cos(w); return s.sway * math.sin(w - 0.25), (s.lean, -s.roll * math.sin(w - 0.1), -s.twist * cs)
    def gap(s, q, p, rise):
        """How far this side's foot, at its own phase p, hangs over the ground when the hips ride at `rise`; and the leg's angles, its foot's angle."""
        b = s.b; ph = p % 1.0; whole = p if q == "L" else p - 0.5; shift, tilt = s.body(whole); th = float(thigh(ph)) * s.stride; k = float(knee(ph)) * s.fold; k *= s.bend + (1 - s.bend) * min(1, max(0, (ph - 0.45) / 0.15)); th += s.crouch[0]; k += s.crouch[1]; f = float(foot(ph)); f *= s.stride * s.heel if f > 0 else s.flick; sg = 1 if q == "L" else -1
        hip = b.head["hips"] + turn(*tilt) @ (b.head[f"leg{q}"] - b.head["hips"]); out = sg * s.out - s.yaw[q]; a, c = b.legs[q]; side = (s.mid + sg * s.wide - (b.head[f"leg{q}"].x + shift)) / (a + c); m = 1 / math.sqrt(1 + side * side); t1, t2 = rad(th), rad(th - k); y, z = (a * math.sin(t1) + c * math.sin(t2)) * m, -(a * math.cos(t1) + c * math.cos(t2)) * m; under = float((s.under[q] @ np.array(turn(x=-f, z=out))[2]).min())
        return hip.z + rise + z + under - b.floor, (y, z, a * m, c * m, side, t1, t2), (-f, out)
    def limbs(s, p, rise):
        w = 2 * math.pi * p; sn, cs = math.sin(w), math.cos(w); b = s.b; way, flat = {}, {}; shift, tilt = s.body(p); soft_ = lambda v: v * v * (3 - 2 * v)
        for q, sg, ph in (("L", 1, p), ("R", -1, p + 0.5)):
            over, (y, z, a, c, side, t1, t2), foot_ = s.gap(q, ph, rise); ph %= 1.0; on = 1.0 if ph <= 0.6 else soft_(1 - (ph - 0.6) / 0.07) if ph < 0.67 else soft_((ph - 0.86) / 0.14) if ph > 0.86 else 0.0; e = 0.006 / b.scale; z -= over * on + (1 - on) * min(0.0, over - e)
            d = min(math.hypot(y, z), (a + c) * 0.9992); at = math.atan2(y, -z); u = (a * a + d * d - c * c) / (2 * a * d); t1 = at + math.acos(max(-1, min(1, u))); ky, kz = a * math.sin(t1), -a * math.cos(t1); y, z = d * math.sin(at), -d * math.cos(at); t2 = math.atan2(y - ky, -(z - kz)); way[f"leg{q}"] = (side, -math.sin(t1), -math.cos(t1)); way[f"shin{q}"] = (side, -math.sin(t2), -math.cos(t2)); flat[f"foot{q}"] = foot_
            swing = -math.cos(2 * math.pi * (ph - 0.03)); up = (4 + 17 * swing) * s.arms; low = up + (14 + 9 * (swing + 1)) * s.elbow   # (the arm goes with the other leg: back when this side's heel touches)
            if f"arm{q}" not in s.still: o = math.sin(rad(s.arm_out)); way[f"arm{q}"] = (sg * o, -math.sin(rad(up)), -math.cos(rad(up))); way[f"fore{q}"] = (sg * o * 0.35, -math.sin(rad(low)), -math.cos(rad(low)))
        pose = {"way": way, "flat": flat, "sink": -rise, "shift": (shift, 0), "hips": tilt, "spine": (0, s.roll * 0.55 * math.sin(w - 0.1), (s.twist + s.chest) * 0.45 * cs), "chest": (-s.lean * 0.7, s.roll * 0.65 * math.sin(w - 0.1), (s.twist + s.chest) * 0.55 * cs), "neck": (0, 0, -s.chest * 0.5 * cs), "head": (0, 0, 0), "look": 1.0, "handL": (4 * cs, 0, 0), "handR": (-4 * cs, 0, 0)}
        return pose
    def __call__(s, t):
        c = t / s.beat; p = c % 1.0; pose = s.limbs(p, float(s.rise(p))); s.extra and pose.update(s.extra(t, c)); return pose, (0, (math.floor(c) * s.long_ + float(s.go(p))) * s.b.scale), 0
