# Open Historia — made worlds: finds where one thing of the Ouranth's avenue cuts through another (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python clash.py [--within name]      Lists every pair of things whose surfaces cross, where, and over how long a way. --within: the same among the pieces of one kind of thing (hall, train, …), without its gold lines.
import os
import sys
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../street")]
import numpy as np
import bpy  # noqa: F401  (brings mathutils)
from mathutils.bvhtree import BVHTree
import clay
import street

within = sys.argv[sys.argv.index("--within") + 1] if "--within" in sys.argv else None; MADE = {"terraces", "spire", "shell_tree", "crystal", "train", "star", "hall", "galaxy", "inlay", "bud", "flower", "seat"}; held = {}; names = []; add = clay.Net.add


def told(self, *a, **k):
    f = sys._getframe(1); line = 0; out = add(self, *a, **k); first = None
    while f:
        if f.f_code.co_name in MADE and (within is None or f.f_code.co_name == within): first = f.f_code.co_name, held.setdefault(f, len(held)), f.f_lineno; break
        if f.f_code.co_name == "street": first = "street", f.f_lineno, len(names); break
        f = f.f_back
    names.append(first); return out


clay.Net.add = told; n = street.street(); groups = {}
for i, (part, name) in enumerate(zip(n.parts, names)):
    if name is None or (part["mat"][0] == clay.GOLD and (within or name[0] not in ("crystal",))) or part["mat"][0] in (clay.GLASS, clay.STONE): continue
    if within and name[0] != within: continue
    groups.setdefault((*name, i) if within else (name[0], name[1]) if name[0] != "street" else name, []).append(part)
what = []
for key, parts in groups.items(): p = np.concatenate([q["p"] for q in parts]); o = np.cumsum([0] + [len(q["p"]) for q in parts]); t = np.concatenate([q["t"] + a for q, a in zip(parts, o)]); what.append((key, p, t, p.min(0), p.max(0), {}))
def tree(w):
    if "t" not in w[5]: w[5]["t"] = BVHTree.FromPolygons(w[1].tolist(), w[2].tolist())
    return w[5]["t"]
many = 0; rows = []
for i, a in enumerate(what):
    for b in what[i + 1:]:
        if (a[3] > b[4]).any() or (b[3] > a[4]).any() or min(a[3][1], b[3][1]) > 330: continue
        hit = tree(a).overlap(tree(b))
        if hit: q = a[1][a[2][[h[0] for h in hit]]].mean(1); rows.append((np.linalg.norm(np.ptp(q, axis=0)), a[0], b[0], len(hit), q.min(0).round(1).tolist(), q.max(0).round(1).tolist()))
short = lambda k: f"{k[0]}:{k[-1] if within else ''}{'@' + str(k[1]) if k[0] == 'street' else '/' + str(k[2]) if within else ''}"
for long, a, b, much, lo, hi in sorted(rows, key=lambda r: -r[0]): print(f"{long:6.1f} m {much:6d}  {short(a):18s} {short(b):18s} {lo} {hi}")
print(len(what), "things,", len(rows), "pairs cross")
