# Open Historia — made worlds: works out the light of the Hurn's street, by night, at dusk and by day (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# The Fate Engine's own ../street/bake.py does the work; here stands only what is the Hurn's: the street (street.py beside this file), the canyon's sky at three hours, the fire in the channel, the paving.
# python bake.py look <out.png> --hour night|dusk|day [--samples n] [--eye x,y,z] [--to x,y,z] [--fov degrees] [--size w,h]
# python bake.py lay <folder> --hour night|dusk|day [--samples n]        python bake.py pack <folder> --hour …      needs: pip install bpy numpy pillow scipy
import importlib.util
import os
import sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ENGINE = os.path.join(HERE, "..", "street"); sys.path[:0] = [HERE, ENGINE]   # (so that the engine's `import street` finds the Hurn's)
import bpy
import clay
import street
from street import fbm, noise

spec = importlib.util.spec_from_file_location("engine_bake", os.path.join(ENGINE, "bake.py")); B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B); HOUR = B.arg("hour", "night")
# How much of their light the lamps give, the sun (colour, strength, [height, compass way it comes from]) and the sky (above, low down, where the sun is). The same colours stand in worlds/hurn-street.js.
HOURS = {
    "night": dict(lamps=1.05, lit=1., sun=((.55, .68, 1.), .26, (48, 205)), top=(.007, .014, .052), rim=(.030, .050, .135), warm=(.05, .055, .12)),
    "dusk": dict(lamps=.55, lit=.8, sun=((1., .36, .12), 3.2, (17, 62)), top=(.100, .045, .110), rim=(.95, .25, .10), warm=(2.4, .85, .22)),
    "day": dict(lamps=.5, lit=.02, sun=((1., .90, .74), 8.5, (54, 160)), top=(.20, .38, .74), rim=(1.25, .98, .70), warm=(1.7, 1.4, 1.)),
}
NOW = HOURS[HOUR]; FLOOR = .011 if HOUR == "day" else .022; street.LIT = NOW["lit"]   # how much light the paving gives back, in the middle


def sky(w, h, way=0.):
    v, u = np.meshgrid((np.arange(h) + .5) / h, (np.arange(w) + .5) / w, indexing="ij"); e = (v - .5) * np.pi; a = -(u - .5) * 2 * np.pi; x, y, z = np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e); s = np.radians(NOW["sun"][2][1]); near = ((x * np.sin(s) + y * np.cos(s)) / np.maximum(np.hypot(x, y), 1e-5) * .5 + .5) ** 3; up = np.maximum(z, 0)
    mix = lambda c, d, k: c + (np.array(d) - c) * k[..., None]; c = np.broadcast_to(np.array(NOW["top"]), (h, w, 3)).copy(); c = mix(c, NOW["rim"], np.exp(-up * 4.5)); c = mix(c, NOW["warm"], np.exp(-up * 9.) * near * .8); c[z < 0] *= .2; return c


def fire():
    """The iron in the channel, as light only: the game draws it itself, as its lava."""
    y = np.linspace(-9, 70, 160); m = street.middle(y); v = [(float(a + s * street.HALF), float(b), street.LAVA) for a, b in zip(m, y) for s in (-1, 1)]; me = bpy.data.meshes.new("iron"); me.from_pydata(v, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(159)]); o = bpy.data.objects.new("iron", me); bpy.context.collection.objects.link(o); q = bpy.data.materials.new("iron"); q.use_nodes = True; b = q.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (.02, .01, .01, 1); b.inputs["Emission Color"].default_value = (1., .30, .045, 1); b.inputs["Emission Strength"].default_value = 3.2; me.materials.append(q)


_lights = B.lights
def lights():
    k = NOW["lamps"]; street.LAMPS[:] = [(at, power * k, size, c) for at, power, size, c in street.LAMPS]; _lights(); colour, power, (high, way) = NOW["sun"]; d = bpy.data.lights.new("sun", "SUN"); d.energy = power * 3.; d.color = colour; d.angle = .012; o = bpy.data.objects.new("sun", d); e, a = np.radians(high), np.radians(way); o.rotation_euler = B.Vector((-np.sin(a) * np.cos(e), -np.cos(a) * np.cos(e), -np.sin(e))).to_track_quat("-Z", "Y").to_euler(); bpy.context.collection.objects.link(o)


def paving(x, y):
    """Large slabs of black basalt in rows, seams between them, worn paler where many walk, and two bands of iron that go along with the channel."""
    row = np.floor(y / 1.58); off = (row % 2) * 1.15 + .35 * (street._h(row, 3., 1) - .5); col = np.floor((x + off) / 2.3); fx, fy = (x + off) - col * 2.3, y - row * 1.58; edge = np.minimum(np.minimum(fx, 2.3 - fx), np.minimum(fy, 1.58 - fy)); k = .62 + .75 * street._h(col, row, 2); k = k * (.72 + .56 * fbm(x * 1.3, y * 1.3, 41)) * (1. + .55 * np.exp(-((x + .9) / 1.1) ** 2)); k = k * (.25 + .75 * clay.smooth(.012, .040, edge)) * (1 + .5 * np.exp(-((edge - .055) / .02) ** 2)); d = np.minimum(np.abs(x - street.middle(y) + 2.1), np.abs(x - street.middle(y) - 2.3)); band = clay.smooth(.10, .07, d); return k * (1 - band) + band * (1.5 - 1.1 * clay.smooth(.03, .0, np.abs(d - .085)))


_pack, _lin = B.pack, clay.lin
def pack(folder, j, light, ground):
    laid = []
    for g, (x0, x1, y0, y1, nx, ny) in zip(ground, street.GROUNDS): x, y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny), indexing="ij"); laid.append((g * paving(x, y)[..., None]).astype("f"))
    _pack(folder, {**j, "mat": np.where(j["real"] > 0, j["real"], j["mat"])}, light, laid)   # (from here on a point says which photographed surface it has)


_say = B.say
def say(*a):
    # (Blender 5.2.6 leaves a thing that no ray at all may see out of the scene, and lays no light on it: so those that take the light are seen by rays in smoke, of which there is none.)
    if a and a[0] == "laying light on": [setattr(o, "visible_volume_scatter", True) for o in bpy.data.objects if o.name.startswith("tiny")]
    _say(*a)


B.say, B.dusk, B.water, B.lights, B.pack = say, sky, fire, lights, pack; clay.lin = lambda h: np.full(3, FLOOR) if isinstance(h, str) and h == "#8b8b8a" else _lin(h)   # (the one colour the engine gives every floor)
if sys.argv[1] == "look": B.look(sys.argv[2])
if sys.argv[1] == "lay": os.makedirs(sys.argv[2], exist_ok=True); B.lay(sys.argv[2])
if sys.argv[1] == "pack": z = np.load(os.path.join(sys.argv[2], "laid.npz")); pack(sys.argv[2], street.street().joined(), z["light"].astype("f"), [z[f"ground{i}"].astype("f") for i in range(len(street.GROUNDS))])
