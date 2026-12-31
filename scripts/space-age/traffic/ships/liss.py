"""The Liss' ships for space: what liss.mjs wrote, with what each part is made of there.    python liss.py <folder of liss.mjs> <public/space-age/fleet-ships>"""
import json, os, sys, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pack import save
src, out = sys.argv[1:3]
# (20 and up: what only the ring and its ships of war are made of, made/planet/ring/clay.js: hull, windows, crystal and the rosy inside of a shell.)
# How rough, how much of a metal, how much light of its own, and how light its colour: by the kinds of made/net.js.
MADE = {0: (.5, .1, 0, 1), 1: (.10, .35, .05, .8), 2: (.14, 0, .10, 1.7), 3: (.8, 0, 0, .8), 4: (.30, .04, 0, .92), 7: (.4, .1, 0, 1), 11: (.4, 0, .9, 1.25), 15: (.26, .50, .02, 1.5), 16: (.12, 0, .1, 1), 20: (.30, .04, 0, .92), 21: (.22, .1, .42, 1), 24: (.08, 0, .75, 1.3), 25: (.34, .04, 0, 1)}
for name in sorted(os.listdir(src)):
    if not name.endswith(".json"): continue
    told = json.load(open(f"{src}/{name}")); METRES = 6.4 / told["larger"]; key, parts = told["key"], {}
    for part, row in told["parts"].items():
        read = lambda what, kind, many: np.fromfile(f"{src}/{key}-{part}-{what}", kind).reshape(-1, many); v, n, dye, stuff, t = read("at", "<f4", 3), read("n", "i1", 3) / 127, read("dye", "u1", 3) / 255, read("stuff", "<f4", 4), read("index", "<u4", 3); kind = np.round(stuff[:, 0]).astype(int)
        # (Glass can't be seen through out there: where it holds water, the water itself is what one sees.)
        sea = (kind == 1) & (abs(dye - np.array([.0, .46, .50])).sum(1) < .25)
        if key == "carrier": t = t[~sea[t[:, 0]]]
        made = np.array([MADE.get(k, MADE[0]) for k in kind]); tone = (dye ** 2 * made[:, 3:]) ** (1 / 2.2); look = np.concatenate([tone, made[:, :3]], 1); used = np.unique(t); back = np.zeros(len(v), int); back[used] = np.arange(len(used)); parts[part] = (v[used] / METRES, n[used], look[used], back[t], np.zeros(len(used)))
    save(f"{out}/liss-{key}.bin", parts, {"long": told["long"] / METRES, "bare": True, "smooth": True, "soot": [99, 100], "cast": [.10, .55, .75], "engines": [{"at": [q / METRES for q in (x, y, z)], "r": r / METRES, "tint": [.45, .86, 1], "long": 1.1} for x, y, z, r in told["engines"]], "lamps": []}, min(5, max(.25, told["long"] / METRES * .09)))
