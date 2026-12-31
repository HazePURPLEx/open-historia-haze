"""Draws the ships. python one.py <file of designs> <out folder> [names, comma separated] [samples] [width]"""
import sys, os, importlib, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kit
m = importlib.import_module(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True); want = sys.argv[3].split(",") if len(sys.argv) > 3 and sys.argv[3] else None; n = int(sys.argv[4]) if len(sys.argv) > 4 else 48; w = int(sys.argv[5]) if len(sys.argv) > 5 else 960; kit.S["threads"] = int(os.environ.get("THREADS", 4))
for race, (make, view) in m.RACES.items():
    for k, kind in enumerate(("great", "trader", "small", "police")):
        name = f"{race}-{kind}"
        if want and name not in want and race not in want: continue
        t = time.time(); kit.clear(); 
        try: make(k)
        except Exception as e: import traceback; print(name, "ERROR", traceback.format_exc()[-500:]); continue
        v = {**view, **(view.get(k) or {})}; v = {a: b for a, b in v.items() if isinstance(a, str)}; kit.picture(f"{out}/{name}.png", w, int(w * .625), samples=n, **v); print(name, round(time.time() - t, 1), "s", flush=True)
