# Open Historia — makes the things of one people (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Every people's file ends by calling this: python <people>.py <folder> [names, as a pattern] [size of the pictures]. A function without a _ in front makes the thing of its name (eighth_cup: "eighth-cup").
import os
import re
import sys
import time
import types
import shape
from shape import finish, start


def every(M, own=None):
    """For a file that says its things as M[id] = lambda t: …"""
    _, out, *more = sys.argv; want = re.compile(more[0] if more else ".")
    for name, make in M.items():
        if want.search(name) and (not os.path.exists(os.path.join(out, f"{name}.glb")) or "again" in more): _one(name, lambda: _made(name, make), out, more, name in (own or ()))


def _made(name, make): t = shape.Thing(name); make(t); return t


def _one(thing, make, out, more, fine=False):
    begun = time.time()
    try: start(); t = make(); size = int(next((v for v in more[1:] if v.isdigit()), 0)) or (768 if fine else 512); finish(t, out, size, 6, 16000 if fine else 10000, quality=82)
    except Exception as problem: print("PROBLEM", thing, type(problem).__name__, problem, flush=True); import traceback; print([l for l in traceback.format_exc().splitlines() if ".py" in l][-3:], flush=True)
    print(thing, "seconds", round(time.time() - begun), flush=True)


def run(own):
    _, out, *more = sys.argv; want = re.compile(more[0] if more else "."); known = {n for m in ("forms", "stuffs", "shape", "lights", "ways") for n in vars(__import__(m))}
    for name, make in list(own.items()):
        thing = name.replace("_", "-")
        if not isinstance(make, types.FunctionType) or make.__name__ == "<lambda>" or name.startswith("_") or name in known or name == "run" or not want.search(thing): continue
        if os.path.exists(os.path.join(out, f"{thing}.glb")) and "again" not in more: continue
        begun = time.time()
        try: start(); t = make(); size = int(next((v for v in more[1:] if v.isdigit()), 0)) or 512; finish(t, out, size, 6, 14000 if size < 1000 else 24000)
        except Exception as problem: print("PROBLEM", thing, type(problem).__name__, problem, flush=True); import traceback; print(traceback.format_exc().splitlines()[-3:], flush=True)
        print(thing, "seconds", round(time.time() - begun), flush=True)
