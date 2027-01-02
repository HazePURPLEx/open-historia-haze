# Open Historia — made worlds: lays the light on the Ouranth who drift along their avenue, each kind in a file of its own (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python folk.py <folder> [--only bud,flower,stand,talk] [--samples n]      writes <name>.bin for each, which src/Game/Space/made/street/drifters.js draws. Needs: pip install bpy numpy pillow scipy
# (The points of bud and flower have no colour of their own: what stands in its place is said in flowers.py.)
# bud and flower: flowers.py, made from the pictures. stand and talk: the game's own finished body (body.py), in one moment of two of its moves. 0 is where the lowest of them ends, they look to -y.
import os
import sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../street")]; out = sys.argv[1]; args = sys.argv[2:]; arg = lambda name, other: args[args.index("--" + name) + 1] if "--" + name in args else other; only = arg("only", "bud,flower,stand,talk").split(","); sys.argv[1] = "no"
import shutil
import numpy as np
import body
if {"stand", "talk"} & set(only): [body.taken(*one) for one in body.USED]
import flowers
import importlib.util as of_; spec = of_.spec_from_file_location("bounced", os.path.join(HERE, "bake.py")); mine = of_.module_from_spec(spec); spec.loader.exec_module(mine); bake = mine.bake; clay = bake.clay
FLOOR = [(-4., 4., -4., 4., 16, 16)]; bake.GROUNDS[:] = FLOOR


def made(name):
    flowers.MARKS.clear()
    if name == "bud": return flowers.bud(), True
    if name == "flower": return flowers.flower(), True
    n = clay.Net(); body.stands(n, (0, 0), 0., name, dict(body.USED)[name], over=0.); return n, False


packed = bake.pack
for name in only:
    n, drawn = made(name); marks = dict(flowers.MARKS) if drawn else {}; tones = np.concatenate([np.full(len(q["p"]), marks.get(i, 0.)) for i, q in enumerate(n.parts)]); j = n.joined()
    j["p"] = j["p"] + np.array([0, 0, .45 - min(0., j["p"][:, 2].min())], "f"); whole = lambda: type("All", (), {"joined": staticmethod(lambda: {key: v.copy() for key, v in j.items()})})()
    # (Round them the avenue: its pale floor, the star before whoever looks up it, warm windows on both sides.)
    bake.street = type("Only", (), dict(street=staticmethod(whole), GROUNDS=FLOOR, LAMPS=[((-5., -3., 3.4), 20., .9, (1., .80, .62)), ((5., -3.4, 3.0), 15., .9, (.90, .82, 1.)), ((0., 5.5, 4.2), 26., 1., (1., .70, .46))], STOPS=[], OPEN=0.))
    def pack(folder, q, light, ground):
        q = {key: v.copy() for key, v in q.items()}; q["p"][:, 2] -= .45
        if drawn: pearl = q["mat"] == clay.PEARL; uv = np.clip(q["uv"], 0, 1); q["dye"][pearl] = np.stack([uv[:, 0], uv[:, 1], tones], 1)[pearl] ** 2
        else: far = np.hypot(q["p"][:, 0], q["p"][:, 1]); q["sway"] = (.5 * clay.smooth(.30, 1.1, far) + .5 * clay.smooth(1.3, .1, q["p"][:, 2])).astype("f")
        packed(folder, q, light, ground)
    bake.pack = pack; os.makedirs(os.path.join(out, name), exist_ok=True); bake.lay(os.path.join(out, name)); shutil.move(os.path.join(out, name, "street.bin"), os.path.join(out, name + ".bin")); print(name, len(j["p"]), "points", len(j["t"]), "triangles", "low", j["p"].min(0), "high", j["p"].max(0), flush=True)
