# Open Historia — made worlds: draws the colony's street with bounced light, or works that light out for the game (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python bake.py look <out.png> … | lay <folder> … | pack <folder>: as ../street/bake.py, with this street, this sky and this sun in place of the Liss'.
import importlib.util
import os
import sys
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import nave as nave_
import town
import kinds
SCENE = os.environ.get("SCENE", ""); KIND = SCENE in kinds.KINDS; nave = town if SCENE in ("town", "house") or KIND else nave_   # (town and house: what one walks through; the name of one of kinds.py: that building alone.)
if KIND: town.street = lambda: kinds.alone(SCENE)
sys.modules["street"] = nave; spec = importlib.util.spec_from_file_location("bake_of_street", os.path.join(here, "../street/bake.py")); B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B); B.KEEPS = 20
import bpy
import clay


def sky(w, h, way=0.):
    """The red desert's evening: sand-coloured haze low down, a dim violet blue above, bright round the sun. (Its picture's middle looks to +x, as in ../street/bake.py.)"""
    v, u = np.meshgrid((np.arange(h) + .5) / h, (np.arange(w) + .5) / w, indexing="ij"); e = (v - .5) * np.pi; a = -(u - .5) * 2 * np.pi; x, y, z = np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e); s, up = np.radians(nave.SUN[0]), np.radians(nave.SUN[1]); to = np.array([np.sin(s) * np.cos(up), np.cos(s) * np.cos(up), np.sin(up)]); near = np.maximum(x * to[0] + y * to[1] + z * to[2], 0)
    k = np.exp(-np.maximum(z, 0) * 4.2)[..., None]; c = clay.lin("#7f8cc0") * (1 - k) * .95 + clay.lin("#e0ab86") * k * .62; c = c + np.array([1., .62, .30]) * (near ** 8 * .16 + near ** 60 * .5)[..., None]; c[z < 0] = np.array([.30, .125, .06]) * .6; return c


def sun():
    d = bpy.data.lights.new("sun", "SUN"); d.energy = 5.; d.angle = np.radians(5.); d.color = (1., .66, .38); o = bpy.data.objects.new("sun", d); s, up = np.radians(nave.SUN[0]), np.radians(nave.SUN[1]); to = np.array([np.sin(s) * np.cos(up), np.cos(s) * np.cos(up), np.sin(up)]); o.rotation_euler = B.Vector(to).to_track_quat("Z", "Y").to_euler(); bpy.context.collection.objects.link(o)


def seamless(j, light, wide=2.):
    """The sand is made of several sheets, some finer than others: where two meet, both get the light halfway between theirs, and come to it over `wide` metres."""
    light = light.copy(); p = j["p"]; own = np.flatnonzero((j["mat"] == town.SAND_) & (p[:, 2] < 1.5))
    for ax, at, a, b in ((0, -14., -48., 40.), (1, 40., -14., 48.), (0, 48., -48., 60.), (1, -48., -14., 48.)):
        o = 1 - ax; some = own[(np.abs(p[own, ax] - at) < wide) & (p[own, o] >= a) & (p[own, o] <= b)]; sides = []; every = np.arange(a, b + .01, .5)
        for s in (-1, 1):
            q = some[(p[some, ax] - at) * s > -.001]; e = q[np.abs(p[q, ax] - at) < .002]; e = e[np.argsort(p[e, o], kind="stable")]; q = q[np.abs(p[q, ax] - at) >= .002]; sides.append((q, e))
        edge = sides[0][1]; zones = np.unique(j["zone"][edge]); lines = [edge[j["zone"][edge] == z] for z in zones]; zones, lines = [z for z, e in zip(zones, lines) if np.ptp(p[e, o]) > 20], [e for e in lines if np.ptp(p[e, o]) > 20]
        if len(lines) < 2: continue
        lit = [np.stack([np.interp(every, p[e, o], light[e, c]) for c in range(3)], 1) for e in lines]; mid = sum(lit) / len(lit)
        for z, e, l in zip(zones, lines, lit):
            q = np.concatenate([sides[0][0], sides[1][0], e]); q = q[j["zone"][q] == z]; k = np.clip(1 - np.abs(p[q, ax] - at) / wide, 0, 1); k = k * k * (3 - 2 * k)
            for c in range(3): light[q, c] = np.maximum(0, light[q, c] + np.interp(p[q, o], every, mid[:, c] - l[:, c]) * k)
    return light


def pack(folder, j, *light):
    """Zones from 3 on are things that move: each its own pieces. Those of the house that is built come in the order in which they are made: its foot from below, ribs and glass from the front."""
    if SCENE == "house":
        mid = j["p"][j["t"]].mean(1); z = j["zone"][j["t"][:, 0]]; key = np.where(z == 3, mid[:, 2], np.where((z == 4) | (z == 5), mid[:, 1], 0)); j = {**j, "t": j["t"][np.argsort(key, kind="stable")]}
    if KIND: mid = j["p"][j["t"]].mean(1); z = j["zone"][j["t"][:, 0]]; j = {**j, "t": j["t"][np.argsort(np.where(z < 5, mid[:, 2], mid[:, 1]), kind="stable")]}
    if "own" in j: j = {**j, "mat": j["own"]}
    if KIND: light = (footed(j, light[0]), *light[1:])
    if SCENE == "town": light = (seamless(j, light[0]), *light[1:])
    B.range = lambda *a: range(10) if a == (3,) else range(*a)
    try: packed(folder, j, *light)
    finally: del B.range


def footed(j, light):
    """What lies under the sand got no light, and uneven ground shows it: there it has that of the point nearest above the sand."""
    from scipy.spatial import cKDTree
    p = j["p"]; low = p[:, 2] < .05; near = ~low & (p[:, 2] < .6); far, to = cKDTree(p[near]).query(p[low]); light = light.copy(); own = np.nonzero(near)[0][to]; better = (far < 1.) & (light[own].sum(-1) > light[low].sum(-1)); k = np.nonzero(low)[0][better]; light[k] = light[own[better]]; return light


packed, B.pack = B.pack, pack
if SCENE == "town": B.GROUND = (-7.5, 7.5, -9., 47.9, 48, 320)   # (Its floor is brick and has its light at its points; this lies hidden under it.)
if SCENE == "house": B.GROUND = (-18., 18., -20., 14., 288, 272)
if KIND: B.GROUND = (-20., 20., -34., 14., 240, 288)   # (Taller ones throw a longer shade.)
was = B.lights
def lights():
    was(); sun()
    for o in bpy.data.objects:   # (Outside the lamps are paler: on the red walls the street's warm ones came out orange.)
        if o.type == "LIGHT" and o.data.type == "POINT" and (abs(o.location.x) > 9.7 or o.location.y < -17.): o.data.color = (1., .78, .56)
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
