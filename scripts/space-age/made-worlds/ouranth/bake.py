# Open Historia — made worlds: draws the Ouranth's avenue with bounced light, or works that light out for the game (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python bake.py look <out.png> …   python bake.py lay <folder> …   python bake.py pack <folder>      the same words as ../street/bake.py, which does all of it; here is only what is otherwise: whose street, its sky, no sea and no bridge.
import gzip
import json
import os
import sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../street")]; what = sys.argv[1]; sys.argv[1] = "no"   # (what ../street/bake.py would do by itself as it is read)
import numpy as np
import street   # (the one beside this file)
import importlib.util as of_; spec = of_.spec_from_file_location("bounced", os.path.join(HERE, "../street/bake.py")); bake = of_.module_from_spec(spec); spec.loader.exec_module(bake)


def sky(w, h, way=0.):
    """Their black sky gives no light. What lights the pearl is a pale light without a source, as all of theirs is: stronger from above, a little rosy from where the star hangs."""
    v, u = np.meshgrid((np.arange(h) + .5) / h, (np.arange(w) + .5) / w, indexing="ij"); e = (v - .5) * np.pi; a = -(u - .5) * 2 * np.pi; y, z = np.cos(e) * np.sin(a), np.sin(e); up = np.clip(z, 0, 1)[..., None]; star = (np.clip(y, 0, 1) ** 3)[..., None]; c = np.array([.365, .350, .405]) * (.42 + .92 * up) + np.array([.10, .045, .02]) * star; c[z < 0] *= .25; return c


def lights(own=bake.lights):
    """Besides its lamps: the star's own light along the avenue. It comes in a little over the star, or the star would stand in its own light."""
    import bpy; own(); d = bpy.data.lights.new("star", "SUN"); d.energy = .80; d.color = (1., .55, .28); d.angle = .12; o = bpy.data.objects.new("star", d); o.rotation_euler = (np.radians(90 - 13.5), 0, np.pi); bpy.context.collection.objects.link(o)


made_of = bake.material; bake.material = lambda kind: made_of(bake.clay.GLOW if kind == bake.clay.PANES else kind)   # (Its windows give their own light; the towers' panes of the other street are not theirs.)
bake.lights = lights; bake.dusk = sky; bake.water = lambda: None
if what == "look": bake.look(sys.argv[2])
if what == "lay": os.makedirs(sys.argv[2], exist_ok=True); bake.lay(sys.argv[2])
if what == "pack": z = np.load(os.path.join(sys.argv[2], "laid.npz")); bake.pack(sys.argv[2], street.street().joined(), z["light"].astype("f"), [z[f"ground{i}"].astype("f") for i in range(len(street.GROUNDS))])
if what in ("lay", "pack"):
    at = os.path.join(sys.argv[2], "street.bin"); raw = gzip.decompress(open(at, "rb").read()); many = int(np.frombuffer(raw[:4], "<u4")[0]); head = json.loads(raw[4:4 + many]); head["bow"] = [0, 1, 1e6, 0, 0]; h = json.dumps(head).encode(); h += b" " * (-(len(h) + 4) % 16); open(at, "wb").write(gzip.compress(np.uint32(len(h)).tobytes() + h + raw[4 + many:], 9, mtime=0)); print("no bridge", round(os.path.getsize(at) / 1e6, 1), "MB")
