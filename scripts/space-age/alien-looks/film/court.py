"""The Host and the Keeper of the Ordin. python court.py <out.jpg> <view> <w> <h> <samples>"""
import sys, numpy as np; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from film import *
out, view, w, h, much = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); begin(w, h, much); fog = (0.1, 0.1, 0.1)
MECH, GLASS, LAMP, DIM = ((0.020, 0.019, 0.018), 0.85, 0.45, (0, 0, 0), 0), ((0.004, 0.0045, 0.005), 0.0, 0.05, (0, 0, 0), 0), ((0.9, 0.6, 0.3), 0, 0.5, (15, 9.6, 5), 0), ((0.5, 0.3, 0.12), 0, 0.5, (1.6, 1.0, 0.5), 0)
WHO = {"host": [((0.40, 0.365, 0.31), 0.35, 0.33, (0, 0, 0), 1), MECH, ((0.42, 0.27, 0.13), 1.0, 0.30, (0, 0, 0), 0), GLASS, LAMP, DIM, ((0.40, 0.375, 0.33), 0, 0.85, (0, 0, 0), 0), ((0.075, 0.115, 0.125), 0, 0.88, (0, 0, 0), 0)],
       "keeper": [((0.20, 0.198, 0.19), 0.35, 0.42, (0, 0, 0), 1), MECH, ((0.17, 0.125, 0.075), 1.0, 0.36, (0, 0, 0), 0), GLASS, LAMP, DIM, ((0.030, 0.031, 0.035), 0, 0.8, (0, 0, 0), 0), ((0.085, 0.022, 0.018), 0, 0.86, (0, 0, 0), 0)]}
def one(who, at, turn, size=1.0):
    def looks(kind, edge, paint, how):
        k = np.array([[*c, m, r, *g, f] for c, m, r, g, f in WHO[who]], np.float32)[np.clip(kind, 0, 7)]; o = np.ones((len(kind), 1)); return np.hstack([k[:, :3], paint[:, 3:4]]), np.hstack([k[:, 3:5], edge[:, None] / 0.99, k[:, 8:9]]), np.hstack([k[:, 5:8], o]), np.hstack([paint[:, :3], o])
    me = mesh(who, [f"{who}-{p}" for p in ("head", "top", "mid", "low")], looks); nod(me, 1.76, 0.12, (0.03, 1.80), 5); put(who, me, armour(who, fog, (0, 0), 1.0, grain=0.6, coat=0.25 if who == "host" else 0.0, lamps=(0, 0, 0)), at, turn, size)
sky([(-1, (0.02, 0.02, 0.022)), (0, (0.05, 0.052, 0.056)), (1, (0.10, 0.105, 0.115))]); bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(plain("floor", (0.03, 0.031, 0.033), fog, (0, 0), 0.3))
for spot, to, power, tint, size in (((-2.4, -2.6, 3.6), (0, 0, 1.2), 150, (1, 0.95, 0.88), 1.6), ((2.8, 1.8, 2.8), (0, 0, 1.3), 260, (0.75, 0.87, 1), 1.2), ((-2.8, 2.0, 1.8), (0, 0, 1.0), 130, (0.85, 0.92, 1), 1.0), ((0.6, -3.8, 0.5), (0, 0, 1.1), 18, (1, 0.9, 0.8), 2.5)): lamp("AREA", spot, to, power, tint, size)
if view == "both": one("host", (-0.62, 0, 0), 0.18); one("keeper", (0.62, 0.25, 0), -0.2, 1.12); camera((0.0, -6.6, 1.0), (0, 0, 1.14), 62 if w > h else 72)
elif view.endswith("-top"): one(view[:-4], (0, 0, 0), 0.25); camera((0.0, -2.6, 1.5), (0, 0, 1.68), 62)
else: one(view, (0, 0, 0), 0.2); camera((0.0, -5.8, 1.0), (0, 0, 1.1), 76)
shoot(out, 1.0, bloom=0.08)
