# Open Historia — made worlds: draws the colony's street with bounced light, or works that light out for the game (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python bake.py look <out.png> … | lay <folder> … | pack <folder>: as ../street/bake.py, with this street, this sky and this sun in place of the Liss'.
import importlib.util
import os
import sys
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import nave as nave_
import town
SCENE = os.environ.get("SCENE", ""); nave = town if SCENE in ("town", "house") else nave_   # (town and house: what one walks through.)
sys.modules["street"] = nave; spec = importlib.util.spec_from_file_location("bake_of_street", os.path.join(here, "../street/bake.py")); B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B)
import bpy
import clay


def sky(w, h, way=0.):
    """The red desert's evening: sand-coloured haze low down, a dim violet blue above, bright round the sun. (Its picture's middle looks to +x, as in ../street/bake.py.)"""
    v, u = np.meshgrid((np.arange(h) + .5) / h, (np.arange(w) + .5) / w, indexing="ij"); e = (v - .5) * np.pi; a = -(u - .5) * 2 * np.pi; x, y, z = np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e); s, up = np.radians(nave.SUN[0]), np.radians(nave.SUN[1]); to = np.array([np.sin(s) * np.cos(up), np.cos(s) * np.cos(up), np.sin(up)]); near = np.maximum(x * to[0] + y * to[1] + z * to[2], 0)
    k = np.exp(-np.maximum(z, 0) * 4.2)[..., None]; c = clay.lin("#7f8cc0") * (1 - k) * .95 + clay.lin("#e0ab86") * k * .62; c = c + np.array([1., .62, .30]) * (near ** 8 * .16 + near ** 60 * .5)[..., None]; c[z < 0] = np.array([.30, .125, .06]) * .6; return c


def sun():
    d = bpy.data.lights.new("sun", "SUN"); d.energy = 5.; d.angle = np.radians(5.); d.color = (1., .66, .38); o = bpy.data.objects.new("sun", d); s, up = np.radians(nave.SUN[0]), np.radians(nave.SUN[1]); to = np.array([np.sin(s) * np.cos(up), np.cos(s) * np.cos(up), np.sin(up)]); o.rotation_euler = B.Vector(to).to_track_quat("Z", "Y").to_euler(); bpy.context.collection.objects.link(o)


def pack(folder, j, *light):
    """Zones from 3 on are things that move: each its own pieces. Those of the house that is built come in the order in which they are made: its foot from below, ribs and glass from the front."""
    if SCENE == "house":
        mid = j["p"][j["t"]].mean(1); z = j["zone"][j["t"][:, 0]]; key = np.where(z == 3, mid[:, 2], np.where((z == 4) | (z == 5), mid[:, 1], 0)); j = {**j, "t": j["t"][np.argsort(key, kind="stable")]}
    if "own" in j: j = {**j, "mat": j["own"]}
    B.range = lambda *a: range(10) if a == (3,) else range(*a)
    try: packed(folder, j, *light)
    finally: del B.range


packed, B.pack = B.pack, pack
if SCENE == "town": B.GROUND = (-7.5, 7.5, -9., 47.9, 48, 320)   # (Its floor is brick and has its light at its points; this lies hidden under it.)
if SCENE == "house": B.GROUND = (-18., 18., -20., 14., 288, 272)
was = B.lights
def lights(): was(); sun()
def ground():
    me = bpy.data.meshes.new("sand"); me.from_pydata([(-3000, -3000, -.6), (3000, -3000, -.6), (3000, 3000, -.6), (-3000, 3000, -.6)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new("sand", me); bpy.context.collection.objects.link(o); m = bpy.data.materials.new("sand"); m.use_nodes = True; m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.46, .17, .07, 1); m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1.; me.materials.append(m)


B.dusk, B.lights, B.water = sky, lights, ground
class Plain:
    """The place as the light sees it: every material of stuff.py is plain clay there."""
    LAMPS, STOPS, OPEN, LONG, WATER = nave.LAMPS, nave.STOPS, nave.OPEN, nave.LONG, -60.
    @staticmethod
    def street(): n = nave.street(); made = n.joined; n.joined = lambda keep=None: made(keep, True); return n


B.street = Plain
if sys.argv[1] == "look": B.look(sys.argv[2])
if sys.argv[1] == "lay": B.lay(sys.argv[2])
if sys.argv[1] == "pack": z = np.load(os.path.join(sys.argv[2], "laid.npz")); B.pack(sys.argv[2], Plain.street().joined(), z["light"].astype("f"), z["ground"].astype("f"))
