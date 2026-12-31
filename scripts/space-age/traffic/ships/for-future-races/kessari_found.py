"""The Kessari's ships, put together out of the owner's own model of theirs (`sovereign`): a slim hull that hangs in rings made of its two bent arms. Dark bronze, brass, blue enamel, orange lamps, as they are on it.
python kessari_found.py [great] ..."""
import found as F; from found import *
OUT = sys.argv[sys.argv.index("to") + 1] if "to" in sys.argv else FILES
def pieces(cell=0):
    """Hull and right arm; `cell`: what is smaller than so many metres on the owner's model is left out."""
    p = read_built("sovereign"); p = {**p, "near": fewer(p["near"], cell)} if cell else p; arm = cut(p, lambda q: q[:, 0] > 21); return cut(p, lambda q: np.abs(q[:, 0]) < 23), {**arm, "near": fewer(arm["near"], cell * 2)} if cell else arm
def ring(arm, wide, broad=1, high=1, many=4, turn=(0, 0, 0), at=(0, 0, 0)):
    """The arm bent to a true arc and laid end to end: a ring `wide` metres from its middle, `broad` and `high` times as stout as the arm was."""
    arm = cut(arm, lambda q: (np.hypot(q[:, 0], q[:, 1] + 8) > 37) & (q[:, 1] > -62) & ((q[:, 0] > 31) | (q[:, 1] > -50))); v = arm["near"][0]; a, r = np.arctan2(v[:, 1] + 8, v[:, 0]), np.hypot(v[:, 0], v[:, 1] + 8); lo, hi = np.percentile(a, (1.5, 98.5)); mids = np.linspace(lo, hi, 9); w = (hi - lo) / 9; mean = [np.median(r[np.abs(a - q) < w]) if (np.abs(a - q) < w).any() else 52 for q in mids]; line = np.polyfit(mids, mean, 3); up = np.polyfit(mids, [np.median(v[np.abs(a - q) < w, 2]) for q in mids], 2); one = 2 * math.pi / many
    def way(q): a, r = np.arctan2(q[:, 1] + 8, q[:, 0]), np.hypot(q[:, 0], q[:, 1] + 8); t = (a - (lo + hi) / 2) / (hi - lo) * one * 1.04; R = wide + (r - np.polyval(line, np.clip(a, lo, hi))) * broad; return np.stack([R * np.cos(t), R * np.sin(t), (q[:, 2] - np.polyval(up, np.clip(a, lo, hi))) * high], 1)
    arc = bent(arm, way); return put(joined([put(arc, turn=(0, 0, 360 / many * i)) for i in range(many)]), at, 1, turn)
def written(key, parts, metres, fires, far, near=0, lights=()):
    whole = joined(parts); v = whole["near"][0]; lo, hi = v.min(0), v.max(0); m = (lo + hi) / 2 * (0, 1, 1); k = metres / (hi[1] - lo[1]); whole = put(whole, -m * k, k); whole["far"] = fewer(whole["far"], far)
    if near: whole["near"] = fewer(whole["near"], near)
    save_built(key, whole, metres, OUT, [(s * x * k, (y - m[1]) * k, (z - m[2]) * k, r * k) for x, y, z, r in fires for s in ((-1, 1) if x else (1,))], lights=lights, soot=[2.6, 5.0], cast=[1, .42, .1])
MOUTHS = ((18, -77.7, 2.1, 3.9), (8.1, -72.6, -11.1, 2.85), (0, -74, 0, 2.4))
def great():
    hull, arm = pieces(); parts = [put(hull, (0, 0, 0), (1.15, 2.5, 1.45)), ring(arm, 122, 1.15, 1.3, at=(0, -14, -6)), ring(arm, 104, .95, 1.1, turn=(0, 90, 0), at=(0, -14, -6))]
    written("kessari-great", parts, 440, [(x * 1.15, y * 2.5, z * 1.45, r * 1.4) for x, y, z, r in MOUTHS], 5)
def fires(kx, ky, kz, kr, y=0): return [(a * kx, b * ky + y, c * kz, r * kr) for a, b, c, r in MOUTHS]
def watch():
    """Who watches: a sickle, open ahead, on a thin hull."""
    hull, arm = pieces(0.8); arm = cut(arm, lambda q: (q[:, 0] > 31) | (q[:, 1] > -50)); written("kessari-watch", [put(hull, (0, 0, 0), (.42, .8, .55)), both(put(arm, (8, 6, 1), (.75, 1.0, .8), about=(24, -20, -8)))], 43, fires(.42, .8, .55, .5), 3)
def trader():
    """What carries: a long hull with hoops round it, and its freight in them."""
    hull, arm = pieces(1.4); parts = [put(hull, (0, 0, 0), (.50, 1.3, .70))]; load = cut(pieces(2.4)[0], lambda q: (q[:, 1] > -30) & (q[:, 1] < 20))
    for i in range(4): y = 42 - 34 * i; parts.append(ring(arm, 30 - 1.5 * i, .5, .55, 3, (90, 0, 0), (0, y, -3)))
    for i in range(3): parts += [put(load, (0, 25 - 34 * i, s * 15 - 3), (.55, .52, .55), (0, 0 if s > 0 else 180, 0), about=(0, -5, -8)) for s in (-1, 1)]
    written("kessari-trader", parts, 104, fires(.5, 1.3, .7, .7), 3)
def caravan():
    """What takes them from place to place: a hull in one level ring."""
    hull, arm = pieces(1.2); written("kessari-caravan", [put(hull, (0, 0, 0), (.42, .95, .62)), ring(arm, 38, .6, .8, 4, at=(0, -6, -3))], 74, fires(.42, .95, .62, .55), 3)
def tug():
    """What pulls: short, with one hoop ahead."""
    hull, arm = pieces(1.4); written("kessari-tug", [put(hull, (0, -8, 0), (.40, .60, .52)), ring(arm, 19, .42, .6, 3, (90, 0, 0), (0, 12, -3))], 38, fires(.4, .6, .52, .5, -8), 2)
def stall():
    """The smallest: a ring with a cabin in it."""
    hull, arm = pieces(1.6); written("kessari-stall", [put(cut(hull, lambda q: q[:, 1] < 30), (0, 6, 0), (.34, .36, .5)), ring(arm, 24, .5, .8, 3, at=(0, -2, -3))], 22, fires(.34, .36, .5, .4, 6), 2)
def quay_():
    """Their dock: hulls on end in the middle, a great ring round its head and its foot, and at each berth a level ring to lie on."""
    hull, arm = pieces(2.4); up = lambda z, size, round_, s: put(put(hull, size=size, turn=(90 * s, 0, 0)), (0, 0, z), 1, (0, 0, round_)); tower = [up(84, (.55, 1.1, .6), 0, 1), up(-84, (.55, 1.1, .6), 180, -1), *(ring(arm, 34, .55, .8, 4, at=(0, 0, 150 * s)) for s in (-1, 1)), *(ring(arm, 24, .4, .7, 3, (0, 90, 0), (0, 0, 150 * s)) for s in (-1, 1))]
    def berth(n): return [ring(arm, 22, .5, .55, 4, at=(0, 34, -25)), ring(arm, 11, .35, .5, 3, at=(0, 34, -25)), put(hull, (0, 26, -30), (.35, .34, .4))]
    whole = F.quay(tower, berth); whole["far"] = fewer(whole["far"], 5); save_built("kessari-quay", whole, 344, OUT, lights=[(0, s * 34, z - 18, 8, (1, .55, .2)) for z, s in BERTHS], soot=[2.6, 5.0], cast=[1, .42, .1])
MADE = {"great": great, "watch": watch, "trader": trader, "caravan": caravan, "tug": tug, "stall": stall, "quay": quay_}
if __name__ == "__main__":
    for name, make in MADE.items():
        if name in sys.argv or not any(q in sys.argv for q in MADE): make()
