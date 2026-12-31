# The Hurn's four ships after the owner's design: a draft, stopped
Begun on 31 December 2026 and stopped the same evening: the owner keeps the ship designs for later. Nothing here is loaded by the game. The design itself is in `docs/design/races/ships/`.

- `hurn.py`: the four ships (`great`, `trader`, `passenger`, `police`). Their measures were read off the design's picture with `trace.py`.
- `kit.py`: the shapes, materials, light and picture they are made with, for Blender's Python (`pip install bpy`, 5.x, with numpy and scipy).
- `one.py`: draws them. `python one.py hurn <out folder> hurn-great,hurn-trader,hurn-small,hurn-police 24 1100` (`small` is the passenger ship).

Where it stands: second round. Outlines and parts are all there and close to the picture. Still wrong: the iron is too blue and too clean, the bronze edges too even, the fire too pink, the hangar of the great ship too dark and empty, the mark on the trader and on the police wings lies half inside the plate, the passenger ship's window row is too short and its nose too flat, the arms of the police ship are too thin. A few lines in `hurn.py` are switched off (`if False`): leftovers to be cleared when somebody goes on.

Not begun: turning them into files the game can load (pictures of colour, roughness and shape baked onto them, a simpler shape for far off), views from behind, and the other peoples' ships.
