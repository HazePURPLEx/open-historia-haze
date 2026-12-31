# Open Historia — made worlds: what a human colony is made of (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# The clay of ../street/clay.py with materials of its own: src/Game/Space/made/street/earthen.js draws each of them with the grain it has close by. For its light all of them are plain clay (rooms behind windows: a glow).
import clay
from clay import *

SAND_, PRINT, PLASTER, BRICK, WOODEN, CLOTH, ROOM, RUBBLE, PAINT, HULL, GLAZED, SOLAR, WORN = range(20, 33)
COLOURS = dict(RED="#b4603c", PALE="#cf8a5e", DEEP="#8c4428", LIME="#e9d9bf", BLUE="#27448f", INK="#1a2a55", OCHRE="#d99a35", CREAM="#efe4cf", BAMBOO="#cda45a", WOOD="#8a5a34", FRAME="#dcd6ca", IRON="#5a5f66")
OF = dict(LIME=PLASTER, BAMBOO=WOODEN, WOOD=WOODEN, BLUE=PAINT, OCHRE=PAINT, INK=PAINT, FRAME=PAINT, CREAM=PAINT)   # what is made of what, where nothing else is said
WAYS = [(unit(lin(COLOURS[k])), kind) for k, kind in OF.items()]


class Net(clay.Net):
    """uv is in metres here, along what is longest second (so that wood has its grain along it), each thing from a place of its own."""
    def add(self, p, n, t, dye, mat=CLAY, rough=.45, glow=None, uv=None, sway=None, same=None):
        if mat == CLAY:
            d = lin(dye)
            if d.shape == (3,) and d.max() > 0:
                for way, kind in WAYS:
                    if unit(d) @ way > .99995: mat = kind; break
        return super().add(p, n, t, dye, mat, rough, glow, uv, sway, same)

    def metres(self, long, wide):
        q = self.parts[-1]
        if q["mat"][0] >= 20: q["uv"] = (q["uv"] * [wide, long] + self.off()).astype("f")
        return self
    def off(self): return self.r.uniform(0, 3, 2)

    def sheet(self, at, nu, nv, dye, mat=CLAY, *a, **k):
        own = "uv" in k and k["uv"] is not None; super().sheet(at, nu, nv, dye, mat, *a, **k); q = self.parts[-1]
        if own or q["mat"][0] < 20: return self
        g = q["p"].reshape(nu + 1, nv + 1, 3); wide = np.linalg.norm(np.diff(g, axis=0), axis=2).sum(0).max(); long = np.linalg.norm(np.diff(g, axis=1), axis=2).sum(1).max()
        if wide > long * 1.3 and mat != HULL: q["uv"] = q["uv"][:, ::-1]; wide, long = long, wide
        return self.metres(long, wide)

    def tube(self, path, r, sides, dye, mat=GOLD, *a, **k):
        path = np.asarray(path, float); put = [path[:1]]; r = np.broadcast_to(np.asarray(r, float), (len(path),)); fat = [r[:1]]   # (A long straight piece gets points along it: its light is only known at its points, and its ends stand in something.)
        if not k.get("shut"):
            for i in range(len(path) - 1):
                l = np.linalg.norm(path[i + 1] - path[i])
                if l > .5: q = np.unique(np.concatenate([[.06 / l], np.linspace(0, 1, int(np.ceil(l / 1.1)) + 1)[1:-1], [1 - .06 / l]])); put.append(path[i] + (path[i + 1] - path[i]) * q[:, None]); fat.append(r[i] + (r[i + 1] - r[i]) * q)
                put.append(path[i + 1:i + 2]); fat.append(r[i + 1:i + 2])
            path, r = np.concatenate(put), np.concatenate(fat)
        super().tube(path, r, sides, dye, mat, *a, **k); return self.metres(np.linalg.norm(np.diff(np.asarray(path, float), axis=0), axis=1).sum(), TAU * float(np.max(r)))

    def lathe(self, *a, **k):
        super().lathe(*a, **k); q = self.parts[-1]
        if q["mat"][0] != WOODEN: return self
        o, z = self.world(np.zeros((1, 3)), np.array([[0, 0, 1.]])); z = z[0]; e = unit(np.cross(z, [0, 1., .3])); f = np.cross(z, e); flat = np.abs(q["n"] @ z) > .8; p = q["p"] - o[0]; q["uv"][flat] = (np.stack([p @ e, p @ f], 1) + self.off())[flat]; return self   # (Wood that lies flat has its grain across, not round.)

    def box(self, at, size, r=.03, dye="#eee", mat=CLAY, *a, **k):
        many = len(self.parts); super().box(at, size, r, dye, mat, *a, **k); off = self.off()
        for m, q in enumerate(self.parts[many:]):
            ax = m // 2; i, j = (ax + 1) % 3, (ax + 2) % 3
            if q["mat"][0] >= 20: q["uv"] = ((q["uv"][:, ::-1] if size[i] > size[j] else q["uv"]) + off + m * .37).astype("f")
        return self

    def joined(self, keep=None, plain=False):
        """plain: as the light sees it."""
        j = super().joined(keep)
        if plain: j["own"] = j["mat"]; j["mat"] = np.where(j["mat"] == ROOM, GLOW, np.where(j["mat"] >= 20, CLAY, j["mat"]))
        return j
