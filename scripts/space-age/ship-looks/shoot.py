"""python shoot.py <soldier|falcon|boat> <hero|behind|close|side|top> <out.jpg> <w> <h> <samples>"""
import sys, os, importlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, film, kit
who, view, out, w, h, much = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); ship = importlib.import_module(who); film.begin(w, h, much); sheet = f"{film.WORK}/{who}.png"
if not os.path.exists(sheet) or os.path.getmtime(sheet) < max(os.path.getmtime(ship.__file__), os.path.getmtime(sys.modules["paint"].__file__)): ship.paint(sheet)
film.stuff(sheet, **getattr(ship, "MATTER", {})); ship.build(); [film.light("POINT", p, e, c, 0.12) for p, e, c in ship.LIGHTS]
near = view == "close"
if view == "behind": film.world((0.75, 0.25, 0.75), 28, -30, 20); film.camera((0, -27, 7.0), (0, 14, 1.2), 30)
elif view == "hero": film.world((-0.55, 0.62, 0.55), 30, -10, 60); film.camera(*getattr(ship, "HERO", ((-12.5, 17.0, 4.6), (0.1, -0.4, 0.0), 42)))
elif view == "side": film.world((-0.6, 0.3, 0.8), 30, -10, 60); film.camera((-30, 2, 3), (0, 0, 0.3), 60)
elif view == "top": film.world((-0.6, 0.3, 0.8), 30, -10, 60); film.camera((0, -2, 34), (0, 0, 0), 60)
else: film.world((-0.62, 0.35, 0.62), 30, -10, 60); film.camera(*ship.CLOSE)
film.shoot(out, getattr(ship, "LIGHT", 1.0) * (1.05 if near else 1.0))
