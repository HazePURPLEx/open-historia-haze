# Open Historia — made worlds: what each part of a shop costs in triangles (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 weigh.py <people> <shop>
import importlib
import sys
from collections import Counter
import parts

own = importlib.import_module(sys.argv[1]); much, many, depth = Counter(), Counter(), [0]


def weighed(name, fn):
    def run(k, *a, **w):
        n = len(k.sheets); depth[0] += 1; fn(k, *a, **w); depth[0] -= 1
        if not depth[0] or name not in ("heap", "niche"): much[name] += sum(len(s["q"]) * 2 for s in k.sheets[n:] if "seen" not in s); many[name] += 1
        for s in k.sheets[n:]: s["seen"] = 1
    return run


for mod in (parts, own):
    for name, fn in list(vars(mod).items()):
        if callable(fn) and getattr(fn, "__module__", "") == mod.__name__ and name not in ("build", "vault", "mouth", "arc", sys.argv[2]) and name.islower() and name != "arc": setattr(mod, name, weighed(name, fn))
k = own.build(sys.argv[2]); print("all", sum(len(s["q"]) * 2 for s in k.sheets))
for name, n in much.most_common(24): print(f"{name:14} {many[name]:4} times {n:7}")
