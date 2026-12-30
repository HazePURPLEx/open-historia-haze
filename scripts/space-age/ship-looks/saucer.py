"""The second ship of the Ennu, built by us: a black disc poured as one, 60 m across, with one thin line of pale light round its rim (their row of the colour sheet: smooth, quiet, no seams).
python saucer.py <out folder> [quick]     gives saucer.bin, read by src/Game/Space/ships/fleetShips.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, numpy as np
import build as b
from build import at, turned
U, R = 3.0, 10.0  # metres a length, and how far its rim is from its middle
b.MATS.update({"ennu": ((.075, .082, .092), .10, .25, 0, 0), "smoke": ((.21, .23, .25), .34, .3, 0, 0), "line": ((.66, .84, .91), .3, 0, 1.0, 0)})
b.stack[0] = np.diag([U, U, U, 1.0])
def disc():
    """One line from its crown to its rim, with no edge in it, and one from its rim to below."""
    sides, m = (20, 9) if b.FAR else (160, 60); rs = [9.90 * math.sin(t) for t in np.linspace(.0008, math.pi / 2, m)][::-1]
    lens = lambda r, high: high * max(0, 1 - (r / 9.90) ** 2) ** .62; above = lambda r: .10 + lens(r, 1.25) + 1.35 * math.exp(-(r / 3.5) ** 3); below = lambda r: -.10 - lens(r, 1.45) + .34 * math.exp(-(r / 2.1) ** 6)
    with at(tilt=90):
        turned([(9.88, .08)] + [(r, above(r)) for r in rs], "ennu", sides=sides, soft=80, tone=1); turned([(9.90 + .10 * math.cos(t), .085 * math.sin(t)) for t in np.linspace(-math.pi / 2, math.pi / 2, 3 if b.FAR else 9)], "line", sides=sides, soft=80, tone=1); turned([(r, below(r)) for r in rs][::-1] + [(9.88, -.08)], "ennu", sides=sides, soft=80, tone=1)
if __name__ == "__main__":
    disc(); b.FAR = True; disc(); b.FAR = False
    TABLE = {"long": 2 * R * U / b.METRES, "soot": [0, 0], "glow": 0, "bare": True, "smooth": True, "spun": True, "cast": [.40, .68, .80], "engines": [], "lamps": []}
    print("near", sum(len(m[2]) for m in b.made if m[4] == "rest"), "far", sum(len(m[2]) for m in b.made if m[4] == "far")); b.save("saucer", sys.argv[1], TABLE, "quick" in sys.argv, 9)
