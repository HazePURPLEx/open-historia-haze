"""The two other kinds of engines a design can have, built in the look of the ships: a ring of small ones, and a long straight burner. Each has its middle at 0, its mouth behind, and is as large as an engine whose mouth is 1 m from its middle to its rim; the game makes it as large as the hull's own (fly/design.js `DRIVE`).
python drives.py <out folder> [quick]     gives drives.bin, read by src/Game/Space/fly/found.js: the ring is its piece 1, the burner its piece 2, set `ASIDE` above it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import build as b, cruiser as c
import kestrel as k
from raptor import sized
from kestrel import DARK, WHITE, shell, skin
from build import at, flat, block, glow, works, patch, part_of, pipe, hoop, turned
ASIDE = 8.0
eight = lambda y, r, f=.45: [(x * r, y, z * r) for x, z in ((1, -f), (1, f), (f, 1), (-f, 1), (-1, f), (-1, -f), (-f, -1), (f, -1))]
def ring_of_small():
    # A drum of eight sides, open at every other one, its back shut by a plate that five mouths come through.
    shell([eight(1.0, 1.0), eight(.55, 1.36), eight(-.25, 1.40)], lambda i, j, P, long: skin(P, DARK, long, .9, 1, .04) if i == 0 else works(part_of(P, .08, .92, .06, .94), .26) if j % 2 else skin(P, WHITE, long, .8, 1, .045), .94)
    hoop(1.30, 1.47, -.42, -.24, "white", sides=32); hoop(1.32, 1.42, .50, .58, "orange", sides=32)
    turned([(.01, -.30), (1.32, -.30)], "deep", sides=32); block(0, -.40, 0, .30, .26, .30, "slate", .05)
    for n in range(5):
        a = np.pi / 2 + n * 2 * np.pi / 5
        with at(np.cos(a) * .82, -.95, np.sin(a) * .82), sized(.32): c.engine(1.25, 1.7, 8, 1); c.ring_of_light(0, 1.02, -.12, True, 26)
        e = a + np.pi / 5; pipe([(np.cos(e) * .45, -.30, np.sin(e) * .45), (np.cos(e) * .62, -.55, np.sin(e) * .62), (np.cos(e) * 1.05, -.52, np.sin(e) * 1.05), (np.cos(e) * 1.12, -.30, np.sin(e) * 1.12)], .045, "burnt", 8)
def burner():
    # A chamber of dark metal between rings of white, cells of light in its root, pipes and rods along it, and a mouth that opens a little.
    turned([(1.02, -3.42), (.98, -3.2), (.84, -2.9), (.80, -2.6), (.80, .3), (.62, .6)], "dark", sides=36); turned([(.62, -2.2), (.84, -2.9), (.95, -3.42)], "burnt", sides=36)
    for n, y in enumerate((-.35, -1.2, -2.05, -2.9)): hoop(.78, 1.04 if n < 3 else 1.08, y - .13, y + .13, "white" if n % 2 == 0 else "slate", sides=36); hoop(.78, .97 if n < 3 else 1.0, y - .21, y - .15, "orange", sides=36) if n == 0 else None
    for n in range(8):
        with at(roll=45 * n):
            for y in (-.78, -1.63, -2.48):
                if (n + int(y * 10)) % 2: block(0, y, .83, .34, .46, .10, "slate", .025); block(0, y, .885, .22, .30, .03, "dark", .01)
                else: works(flat((.24, y + .24, .815), (-.24, y + .24, .815), (-.24, y - .24, .815), (.24, y - .24, .815)), .15)
            glow(flat((.09, .05, .812), (-.09, .05, .812), (-.09, -.14, .812), (.09, -.14, .812)), .8, .015, False) if n % 2 else None
    for a in (22.5, 112.5, 202.5, 292.5):
        with at(roll=a): pipe([(0, .5, .80), (0, .2, 1.05), (0, -.6, 1.10), (0, -2.6, 1.10), (0, -3.0, .98)], .055, "burnt", 8); pipe([(.13, .3, .92), (.13, -.4, 1.06), (.13, -2.8, 1.06)], .025, "steel", 6)
    with at(0, -2.55, 0): c.ring_of_light(0, .78, 0, True, 40)
if __name__ == "__main__":
    for f, kind in ((ring_of_small, 1), (burner, 2)):
        n, lit = len(b.made), len(b.lamps)
        with at(0, 0, ASIDE * (kind - 1)): f()
        b.piece(n, kind, lit); print(f.__name__, sum(len(m[2]) for m in b.made[n:]), end="  ")
    allv = np.concatenate([m[0] for m in b.made]); print("\nfrom", allv.min(0).round(2), "to", allv.max(0).round(2))
    TABLE = {"long": 1, "soot": [99, 100], "glow": 6.0, "engines": [], "muzzles": []}; b.save("drives", sys.argv[1], TABLE, "quick" in sys.argv, 1.4)
