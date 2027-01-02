# Open Historia — made worlds: homes the Liss grow instead of build: floors, walls, seats, beds, baths, lights of shell, coral, water and light (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# The things that stand about come from the one family every place of the Liss shares (../street/grown.py); `Grown` lets them be set into a room of clay.py. What only a home needs is here. Ask of each thing before it goes in: could it come from
# Earth? And look at it from an arm's length. In a room: x to the right, y up, z inwards. A thing of the family has its own way: x to the right, y ahead, z up, it stands at 0, 0 and looks to +y.
import importlib.util
import os
import sys
import numpy as np
from clay import MATS, TURN, WIDE, lin, luck
import homely as H

STREET = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "street")


def _family():
    """grown.py with the clay of the street (both folders have a clay.py)."""
    was = sys.modules.pop("clay"); own = []
    try:
        for name in ("clay", "grown"): spec = importlib.util.spec_from_file_location(name, os.path.join(STREET, f"{name}.py")); own.append(importlib.util.module_from_spec(spec)); sys.modules[name] = own[-1]; spec.loader.exec_module(own[-1])
    finally: sys.modules["clay"] = was
    return own


C, G = _family()
TAU, NACRE, MILK, BLUSH, SEAFOAM, SAND, AMBER, TIDE, ROSE, HONEY = C.TAU, G.NACRE, G.MILK, G.BLUSH, G.SEAFOAM, G.SAND, G.AMBER, G.TIDE, G.ROSE, G.HONEY
hue, mix, smooth, unit, grew, drop, way = G.hue, C.mix, C.smooth, C.unit, G.grew, G.drop, G.way
CLAY, LEAF, GLASS, PEARL, GLOW, SHELL, GOLD = C.CLAY, C.LEAF, C.GLASS, C.PEARL, C.GLOW, C.SHELL, C.GOLD
G.REEF["home"] = ("#2f5f62", "#6fb0aa", "#cfe6dc", "#fcf8f1")   # the wall of hollows in a home: the green of still water, pearl where it comes forward
STOPS = []
def _stop(n, *rings, high=2.4):
    """What nobody walks through, for the game: rings (x, y, r) and long ones (x0, y0, x1, y1, r), in the frame of what is being shaped; kept as x, z, r of the room."""
    for q in rings:
        a, b = np.array(q[:2], float), np.array(q[2:4] if len(q) > 3 else q[:2], float); r = float(q[-1]) * float(np.prod([f[2] for f in n.frames] or [1])); m = int(np.ceil(np.hypot(*(b - a)) / max(.12, r * .9))) + 1
        for k in np.linspace(0, 1, m): p = n.world(np.array([[*(a + (b - a) * k), 0.]]), np.zeros((1, 3)))[0][0]; STOPS.append([round(float(p[0]), 2), round(float(p[2]), 2), round(r, 2)])
G.stop = _stop
# What a thing of the family is made of, as a room draws it.
AS = {C.CLAY: "calm", C.GOLD: "gold", C.GLOW: "glow", C.LEAF: "leaf", C.GLASS: "glass", C.STONE: "stone", C.SHELL: "calm", C.STEEL: "steel", C.PEARL: "pearl"}


class Grown(C.Net):
    """The street's net, but what is shaped goes into the room `k`, where `k` stands just then. It carries its light in its points. `bright`: how much stronger a light burns than in the street."""
    def __init__(self, k, seed=1, fine=.62, zone=1, bright=1.7): super().__init__(abs(seed)); self.k = k; self.fine = fine; self.zone = zone; self.bright = bright; self.bar_ = None
    # (Bars and pearls take fewer points in a room than in the street, as everything else here does: `fine`.)
    def tube(self, path, r, sides, *a, shut=False, **more):
        self.bar_ = (len(path) + bool(shut), sides + 1); super().tube(path, r, sides, *a, shut=shut, **more); self.bar_ = None
    def ball(self, at, r, dye, mat=CLAY, n=12, *a, **more): return super().ball(at, r, dye, mat, 3 if r < .022 else max(4, int(round(n * self.fine ** .5))), *a, **more)
    def world(self, p, n):
        p, n = super().world(p, n); M, T = self.k.stack[-1]; w = np.linalg.inv(M); return p[:, [0, 2, 1]] @ M.T + T, n[:, [0, 2, 1]] @ w
    def add(self, p, n, t, dye, mat=CLAY, rough=.45, glow=None, uv=None, sway=None, same=None):
        m = len(p); own = np.asarray(p, float); size = float(np.linalg.norm(np.ptp(own, 0))); p, n = self.world(own, np.asarray(n, float)); wide = lambda v: np.broadcast_to(np.asarray(v, float), (m, 3)).copy(); dye = wide(C.lin(dye)); glow = None if glow is None else wide(glow); name = AS[mat]
        if mat == PEARL and np.mean(rough) < .17: name = "glaze"
        if mat == CLAY and np.mean(rough) > .7: name = "velvet"
        if mat == GLOW: dye, glow = glow * self.bright, None
        t = np.asarray(t); h = len(t) // 2; a, b = t[:h], t[h:]; pick = None
        if self.bar_ and self.fine < 1:
            rows, round_ = self.bar_; some = np.unique(np.linspace(0, rows - 1, max(2, int(np.ceil(rows * self.fine)))).round().astype(int)); about = np.unique(np.linspace(0, round_ - 1, max(4, int(round((round_ - 1) * self.fine ** .5)) + 1)).round().astype(int)); pick = (some[:, None] * round_ + about[None]).ravel()
            p, n, m = p[pick], n[pick], len(pick); glow = None if glow is None else glow[pick]; uv = None if uv is None else np.asarray(uv)[pick]; i = np.arange(m).reshape(len(some), len(about)); s_, e_, c_, d_ = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(); t = np.concatenate([np.stack([s_, c_, d_], 1), np.stack([s_, d_, e_], 1)]); h = len(t) // 2; a, b = t[:h], t[h:]
        # (Two and two of its triangles are one piece of four corners.)
        if len(t) % 2 == 0 and h and (a[:, 0] != b[:, 0]).sum() + (a[:, 2] != b[:, 1]).sum() == 0: q = np.column_stack([a, b[:, 2]])
        elif len(t) % 2 == 0 and h and (a[:, 2] == b[:, 2]).all() and (a[:, 0] == b[:, 1]).all(): q = np.column_stack([a, b[:, 0]])
        else: q = np.column_stack([t, t[:, 2]])
        q = q[:, ::-1]; skin = MATS[name][2]; on = np.zeros((m, 2)) if skin is None or uv is None else np.asarray(uv, float) * size / WIDE[skin] * .7
        self.parts.append(dict(dye=dye)); s = dict(p=p, n=C.unit(n), q=q, pick=pick, dye=dye, part=self.k.part, move=self.k.move, uv=on, u=np.zeros(m), v=np.zeros(m), wide=.1, tall=.1, mat=name, small=True); self.k.sheets.append(s); s["net"] = self.parts[-1]
        if glow is not None: s["own"] = glow * self.bright * .8


def settled(k, lamps):
    """Once a room is shaped: colours the family changed after laying a piece, and its lamps."""
    for s in k.sheets:
        if "net" in s: own = np.asarray(s.pop("net")["dye"], float); pick = s.pop("pick"); s["dye"] = own if pick is None else own[pick]
    lamps += [dict(at=tuple(float(c) for c in at), power=float(power) * .55, size=max(.05, size), colour=C.mix(np.asarray(colour[0] if colour else G.AMBER, float), np.ones(3), .35 if colour else .55)) for at, power, size, *colour in G.LAMPS]; G.LAMPS.clear()


arc = lambda n, a=0., b=1.: np.linspace(a, b, n)


# Mother of pearl. ------------------------------------------------------------------------------------------------------------------------------------------
OPAL = ("#fff1e2", "#f6b9bd", "#b9b3ea", "#93cdec", "#8fdcc0", "#dcefc0")
def opal(p, n, shift=0., wide=1.):
    """Which colour mother of pearl has at a point, from where it lies and how it is turned: it goes round from ivory over rose, blue and green."""
    x, y, z = p.T * wide; a = .50 * np.sin(.83 * x + .61 * y + 1.3) + .46 * np.sin(.71 * z - .93 * y + .4 * x) + .30 * np.sin(1.9 * x + 1.3 * z + 1.1 * y) + .42 * (n[:, 0] * .8 + n[:, 1] * .5 - n[:, 2] * .6); c = np.array([lin(q) for q in OPAL] + [lin(OPAL[0])]); t = (a * .62 + shift) % 1 * len(OPAL); return np.stack([np.interp(t, range(len(c)), c[:, k]) for k in range(3)], 1)


def pearly(sheets, strong=.8, shift=0., wide=1.):
    """Lets all that is of shell in a room shift like the inside of one. What has a colour of its own keeps it."""
    for s in sheets:
        if s["part"] != "room" or s["mat"] not in ("pearl", "calm", "glaze", "shell"): continue
        d = s["dye"]; top = d.max(1); k = strong * smooth(.30, .62, d.min(1) / np.maximum(top, 1e-4)) * smooth(.04, .3, top); o = opal(s["p"], s["n"], shift, wide); s["dye"] = d * (1 - k[:, None] + k[:, None] * o)


# (The floors of the three homes: dark and wet, each in its own colours, as abalone is inside.)
FLOOR = dict(sea=dict(tones=("#17404a", "#1f5055", "#143448", "#2a5a58"), warm="#8a5868", cool="#4fae9f", mat="glaze"), moss=dict(tones=("#24493a", "#2f5a44", "#1d4238", "#3b6646"), warm="#8a8a52", cool="#3fa08a", mat="glaze"), dusk=dict(tones=("#2b3554", "#3a3a5c", "#1f3a52", "#41405e"), warm="#9a5a74", cool="#4f9fae", mat="glaze"))


# The room itself. --------------------------------------------------------------------------------------------------------------------------------------------
def plates(k, edge, eye=(0, 0), size=.58, y=.010, tones=("#efe9de", "#eadfd2", "#e2e7de", "#f3eee4"), grow=.16, seam=(.022, .085, .078), warm="#ecd2c2", cool="#c3e0d8", mat="pearl"):
    """A floor that has grown from one spot (`eye`) outwards, plate beside plate, each with the rings of its years, as the arms of a sunflower or a shell run; a little light lives in the joints."""
    e = np.asarray(edge, float); far = np.hypot(*(e - eye).T).max() + 1; at = []; n = 0; r = 0.
    while r < far: r = size * .56 * n ** .5 * (1 + grow * (n / 60) ** .5); a = n * 2.399963; at.append((eye[0] + np.cos(a) * r, eye[1] + np.sin(a) * r)); n += 1
    at = np.array(at); p, nn, dye, faces, o = [], [], [], [], 0; cs = [C.lin(t) for t in tones]
    for i, c in enumerate(at):
        d = np.hypot(*(at - c).T); near = np.argsort(d)[1:16]; w = size * 3; cell = [c + np.array(q) * w for q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for j in near:
            m, g = (c + at[j]) / 2, at[j] - c; was, cell = cell, []
            for a, b in zip(was, was[1:] + was[:1]):
                sa, sb = (m - a) @ g, (m - b) @ g
                if sa >= 0: cell.append(a)
                if (sa >= 0) != (sb >= 0): cell.append(a + (b - a) * sa / (sa - sb))
            if len(cell) < 3: break
        cell = H.cut(cell, e)
        if len(cell) < 3: continue
        q = np.array(cell)
        for c_ in (.10, .20): q = np.stack([q * (1 - c_) + np.roll(q, -1, 0) * c_, q * c_ + np.roll(q, -1, 0) * (1 - c_)], 1).reshape(-1, 2)
        keep = np.hypot(*(q - np.roll(q, 1, 0)).T) > .012; q = q[keep]
        area = np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]) / 2
        if len(q) < 5 or abs(area) < .01: continue
        if area > 0: q = q[::-1]
        mid = q.mean(0); away = q - mid; wide = np.hypot(*away.T).mean(); m = len(q); tone = cs[(i * 5 + i // 8) % len(cs)] * (.95 + .07 * np.sin(i * 1.7)); warm_, cool_ = C.lin(warm), C.lin(cool); inn = lambda by: mid + away * max(0., 1 - by / wide) + back * min(1., by / wide) * .52 * wide
        # (Each began on the side of the floor's own middle: its rings lie closer together there, as on a limpet.)
        back = np.array(eye, float) - mid; back = back / max(np.hypot(*back), .3)
        rings = [(.0035, -.006, .60, .8), (.010, 0, .86, .3), (.045, 0, 1.0, 0), (.060, 0, .90, 0), (.125, 0, 1.02, 0), (.150, 0, .93, 0)]
        rings = [r_ for r_ in rings if r_[0] < wide * .8]
        for by, h, shade, tilt in rings: ring = inn(by); p += [(a, y + h, b) for a, b in ring]; nn += [(a * tilt / wide, 1., b * tilt / wide) for a, b in away]; far_ = min(1., by / .17); dye += [(tone + (warm_ - tone) * .55 * far_ ** 2 + (cool_ - tone) * .55 * (1 - far_) ** 3) * shade] * m
        last = inn(wide * .98).mean(0); p.append((last[0], y, last[1])); nn.append((0, 1, 0)); dye.append((tone + warm_) * .5)
        for r_ in range(len(rings) - 1):
            for s in range(m): t = (s + 1) % m; faces.append((o + r_ * m + s, o + r_ * m + t, o + (r_ + 1) * m + t, o + (r_ + 1) * m + s))
        l = o + (len(rings) - 1) * m; c_ = o + len(rings) * m
        for s in range(m): faces.append((l + s, l + (s + 1) % m, c_, c_))
        o += len(rings) * m + 1
    p, nn = np.array(p, float), np.array(nn, float); nn /= np.linalg.norm(nn, axis=1)[:, None]; (x0, z0), (x1, z1) = e.min(0), e.max(0); M, T = k.stack[-1]
    k.sheets.append(dict(p=p @ M.T + T, n=nn @ np.linalg.inv(M), q=np.array(faces), dye=np.array(dye), part=k.part, move=k.move, uv=np.zeros((len(p), 2)), u=(p[:, 0] - x0) / (x1 - x0), v=(p[:, 2] - z0) / (z1 - z0), wide=x1 - x0, tall=z1 - z0, mat=mat, small=False))
    r = e if np.sum(e[:, 1] * np.roll(e[:, 0], -1) - np.roll(e[:, 1], -1) * e[:, 0]) > 0 else e[::-1]; b = np.stack([r[:, 0], np.full(len(r), y - .008), r[:, 1]], 1); f = [(0, q, q + 1, q + 2 if q + 2 < len(r) else q + 1) for q in range(1, len(r) - 1, 2)]
    k.sheets.append(dict(p=b @ M.T + T, n=np.tile([0., 1, 0], (len(r), 1)) @ np.linalg.inv(M), q=np.array(f), dye=np.tile(np.array(seam, float), (len(r), 1)), part=k.part, move=k.move, uv=np.zeros((len(r), 2)), u=r[:, 0] * 0, v=r[:, 0] * 0, wide=1.0, tall=1.0, mat="glow", small=True))


def line_of(pts, shut=False, round_=.45, step=.04):
    """A way along a wall with its corners rounded: gives how long it is and (s) -> x, z, and which way it runs."""
    p = np.array(pts, float); q = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]): d0, d1 = np.linalg.norm(b - a), np.linalg.norm(c - b); r = min(round_, d0 * .48, d1 * .48); s, e = b + (a - b) / d0 * r, b + (c - b) / d1 * r; q += [(1 - t) ** 2 * s + 2 * t * (1 - t) * b + t * t * e for t in arc(9)]
    q = np.array(q + [p[-1]]); l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; s = np.linspace(0, l[-1], max(8, int(l[-1] / step))); f = np.stack([np.interp(s, l, q[:, i]) for i in (0, 1)], 1); d = np.gradient(f, axis=0); d /= np.hypot(*d.T)[:, None]; return l[-1], s, f, d


def folds(k, pts, high, into=1, lobe=.66, deep=.13, cove=.55, dye=("#cfb9ac", "#e9dcd2", "#f6f0e8", "#fcf9f3"), light=(1., .74, .50), lit=.85, base=0., bright=3.2):
    """A wall like the lip of a giant shell: it stands in deep folds that swell towards the room, bands of its growth across them, and bends over into the ceiling. In every second crease light rises from the floor.
    `into`: on which side of the way the room is (1: to the left of it as seen from above, looking along +z being up)."""
    long, s, f, d = line_of(pts); m = max(1, int(round(long / lobe))); lobe = long / m; tone = hue(*dye); side = np.stack([-d[:, 1], d[:, 0]], 1) * into; per = 8; many = max(1, int(round(m / 5)))
    fold = lambda w: np.abs(np.sin(np.pi * w / lobe)) ** .62; stray = lambda w, g: .16 * lobe * np.sin(g * 1.9 + 1.1 * w / lobe) * smooth(0, .4, g) * smooth(0, lobe, w) * smooth(0, lobe, long - w)
    def at(w, h):
        """w: how far along, h: how far up its section (0 to 1)."""
        full = high - cove + cove * np.pi / 2; g = h * full; a = np.clip((g - (high - cove)) / cove, 0, np.pi / 2); y = np.where(g < high - cove, g, high - cove + cove * np.sin(a)); o = cove * (1 - np.cos(a)); foot = .07 * np.exp(-g / .10); up = smooth(0, .5, g) * .35 + .65; o = o + foot + deep * fold(w) * up * (1 - .55 * a / (np.pi / 2)) + .014 * grew(h + .035 * fold(w), 13) * fold(w); w = w + stray(w, g)
        x, z = np.interp(w, s, f[:, 0]), np.interp(w, s, f[:, 1]); nx, nz = np.interp(w, s, side[:, 0]), np.interp(w, s, side[:, 1]); return x + nx * o, base + y, z + nz * o
    for i in range(many):
        w0, w1 = lobe * round(m * i / many), lobe * round(m * (i + 1) / many); n = max(1, round((w1 - w0) / lobe))
        def dyes(u, v, w0=w0, w1=w1): w = w0 + (w1 - w0) * u; q = fold(w); return np.stack(tone(np.clip(.12 + .62 * q + .28 * v, 0, 1)), -1) * (.86 + .14 * grew(v + .035 * q, 13))[:, None]
        k.sheet(lambda u, v, w0=w0, w1=w1: at(w0 + (w1 - w0) * u, v), n * per, 36, "pearl", dyes, small=False); q = k.sheets[-1]; M, T = k.stack[-1]; j = len(s) // 2 if many == 1 else np.argmin(np.abs(s - (w0 + w1) / 2)); r = M @ np.array([side[j, 0], 0, side[j, 1]]); low = q["v"] < .5
        if (q["n"][low] @ r).mean() < 0: q["n"] = -q["n"]; q["q"] = q["q"][:, ::-1]
    if bright:
        for i in range(1, m):
            if i % 2: continue
            h = lit * (.7 + .5 * ((i * 7) % 5) / 5); w = i * lobe; j = np.argmin(np.abs(s - w)); r = np.array([side[j, 0], 0, side[j, 1]])
            k.sheet(lambda u, v, w=w, h=h, r=r, j=j: (lambda y, t: (f[j, 0] + d[j, 0] * t + r[0] * (.075 * np.exp(-y / .10) + .030), base + y, f[j, 1] + d[j, 1] * t + r[2] * (.075 * np.exp(-y / .10) + .030)))(.03 + h * v, (u - .5) * .055 * (1 - v) ** .8 + stray(np.full(len(v), w), .03 + h * v)), 1, 9, "line", lambda u, v: np.array(light)[None] * (bright * (1 - v) ** 1.2 + .15)[:, None], out=tuple(r), small=True)


def tide_ceiling(k, edge, y, eyes, high=.045, wave=.62, dye=("#e2c9bb", "#f8f0e7"), cell=.105):
    """A ceiling as the underside of quiet water: rings run out from over each lamp and through each other. `edge`: left, front (x) -> z, right, back."""
    x0, front, x1, z1 = edge; c = np.asarray(eyes, float)
    def f(u, v): x = x0 + (x1 - x0) * u; z = front(x) + (z1 - front(x)) * v; d = [np.hypot(x - a, z - b) for a, b in c]; h = sum(np.sin(q / wave * TAU) / (1 + .35 * q) for q in d); return x, y - high * h * .8 - high, z, h
    a, b = hue(*dye)(0.), hue(*dye)(1.); k.sheet(lambda u, v: f(u, v)[:3], int((x1 - x0) / cell), int((z1 - front((x0 + x1) / 2)) / cell), "calm", lambda u, v: np.array(a)[None] + (np.array(b) - np.array(a))[None] * np.clip(.62 + .30 * f(u, v)[3], 0, 1)[:, None], out=(0, -1, 0), small=False)


def gate(n, w, spring, high, deep=.2, dye=NACRE):
    """What a doorway is framed with: two strands that twine up one side, over and down the other."""
    a = arc(120); half = np.interp(a, [0, .3, .7, 1], [0, 0, np.pi, np.pi]); x = np.where(a < .3, -w, np.where(a > .7, w, -w * np.cos(half))); z = np.where(a < .3, spring * a / .3, np.where(a > .7, spring * (1 - a) / .3, spring + (high - spring) * np.sin(half) ** .85)); q = np.stack([x, 0 * a, z], 1); d = unit(np.gradient(q, axis=0)); o = np.cross(d, [0, 1., 0])
    for i in range(3):
        b = i * TAU / 3 + a * 34; r = .040; m0 = len(n.parts); n.tube(q + o * (np.cos(b) * r)[:, None] + np.array([0, 1., 0]) * (np.sin(b) * r * 1.2)[:, None], .034 * (1 + .10 * grew(a, 60)), 8, dye, PEARL, .2); n.parts[m0]["dye"] = np.repeat(np.stack(hue("#e2ab99", "#f3ddcf", "#fbf6ef", "#f3ddcf", "#e2ab99")(a), -1) * (.80 + .20 * grew(a, 60))[:, None], 9, 0)
    for s in (-1, 1): [G.branch(n, (s * w, 0, .06), (s * np.cos(b) * .4, np.sin(b), .7), .10, .022, NACRE * .95, MILK, 2, fine=5) for b in (-1.4, 1.4)]


def twine(n, path, r=.05, turns=None, dyes=("#e9cfd0", "#fbf2ec", "#fffdf8", "#e3f1ec", "#fbf2ec"), ply=3):
    """Strands of pearl that wind round each other along a way: what others make a post, a beam or an edge of. `r`: how thick all of it is."""
    q = np.asarray(path, float); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; m = max(12, int(l[-1] / (r * 1.1))); t = arc(m) * l[-1]; q = np.stack([np.interp(t, l, q[:, j]) for j in range(3)], 1); d = unit(np.gradient(q, axis=0)); e = np.cross(d, [.12, .97, .2]); e = unit(e); g = np.cross(d, e); a = t / l[-1]; w = turns if turns is not None else l[-1] / (r * 36)
    for i in range(ply): b = i * TURN / ply + a * w * TURN; m0 = len(n.parts); p = q + (e * np.cos(b)[:, None] + g * np.sin(b)[:, None]) * r * .52 * (1 + .15 * np.sin(a * 9 + i))[:, None]; was, n.bar_ = n.fine, None; n.tube(p, r * .50 * (1 + .10 * grew(a, max(3, int(l[-1] * 9)))), 7, NACRE, PEARL, .2); n.parts[m0]["dye"] = np.repeat(np.stack(hue(*dyes)(a), -1) * (.80 + .20 * grew(a, max(3, int(l[-1] * 9))))[:, None], 8, 0)


def sea_fan(n, inside, roots, high, seed=1, r=.026):
    """What fills the bow over a door: fans of coral that fork till they reach its edge. `inside(x, z)`: whether a point still lies in the bow; the fans lie flat in y 0."""
    rng = np.random.default_rng(seed)
    def arm(p, a, w, left):
        long = high * (.17 + .08 * rng.uniform()); t = arc(6); q = np.stack([p[0] + np.cos(a) * long * t + .08 * long * np.sin(t * 6), .012 * np.sin(t * 9 + w * 90), p[1] + np.sin(a) * long * t], -1); ok = inside(q[-1, 0], q[-1, 2]); n.tube(q, w * (1 - .22 * t), 6, mix(lin("#e59a8c"), NACRE, min(1, .35 + .16 * (7 - left))), PEARL, .25)
        if not ok or not left: drop(n, (float(q[-1, 0]), 0., float(q[-1, 2])), .014, HONEY if rng.uniform() < .6 else TIDE, 2.4, 1.1, 4); return
        for s in (-1, 1): arm(q[-1, [0, 2]], np.clip(a + s * (.16 + .26 * rng.uniform()) + (np.pi / 2 - a) * .06, .05, np.pi - .05), w * .80, left - 1)
    for x, z, a in roots: arm(np.array([x, z]), a, r, 5)


# To sit, lie and stand on. ---------------------------------------------------------------------------------------------------------------------------------
PINKS = [hue("#b9665c", "#eab6a0", "#f6e9dc", "#fffaf2"), hue("#2c7f80", "#8fcfc4", "#e6f1e8", "#fffaf2"), hue("#a57a3e", "#e2bf8c", "#f5ead8", "#fffaf2")]
SILK = [C.lin("#3f8f99"), C.lin("#c97f7c"), C.lin("#d3ab74"), C.lin("#ece0d0")]


def cradle(n, a, b, high=.40, rise=.45, sort=0, silk=0, ribs=26, reach=1.6, bend=0., square=.86, foot=.12, pads=9, lights=1, back=True, segs=1.):
    """An open shell that floats a hand over the ground with silk in its hollow, `a` half as wide and `b` half as deep: its rim rises behind (-y) by `rise`. `bend`: bent round a middle so far ahead of it (a long seat for many)."""
    S = lambda c: np.sign(c) * np.abs(c) ** square; A = lambda u: np.pi / 2 + u * TAU; k = lambda u: np.clip(.5 - .5 * np.cos(u * TAU), 0, 1) ** reach; rib = lambda u: np.abs(np.cos(u * np.pi * ribs)); dyes = PINKS[sort % 3]
    def bent(x, y, z): return (x, y, z) if not bend else (np.sin(x / bend) * (bend - y), bend - np.cos(x / bend) * (bend - y), z)
    H_ = lambda u: high + .05 + rise * k(u) + (.012 + .030 * k(u)) * (rib(u) ** .5 - .5)
    def out(u, v, o=0.):
        g = A(u); s = np.sin(np.clip(v * 1.55, 0, 1.55)) ** .62; q = s * (1 + .10 * k(u) * v ** 5); wave = .020 * (rib(u) ** .55 - .7) * np.sin(np.pi * np.clip(v, 0, 1)) ** .5 + (.012 * grew(v + .035 * rib(u), 6) * rib(u) if np.ndim(o) == 0 and o == 0 else 0); z = foot + (H_(u) - foot) * (.12 * v + .88 * v ** (2.4 - .55 * k(u))); return bent(S(np.cos(g)) * (a * q + o + wave), S(np.sin(g)) * (b * q + o + wave) - .08 * k(u) * v ** 3, z)
    n.sheet(lambda u, v: out(u, v), ribs * 8, 26, lambda u, v: tuple(q * (.62 + .38 * rib(u) ** .7) * (.82 + .18 * grew(v + .035 * rib(u), 6)) for q in dyes(v ** .8)), PEARL, False, .2, shut=True); n.sheet(lambda u, v: out(u, mix(1., .42, v), -.030), ribs * 5, 10, lambda u, v: dyes(1 - .25 * v), PEARL, False, .18, shut=True); u = arc(ribs * 6 + 1); n.tube(np.stack(out(u, np.ones(len(u)), -.015), -1), .019, 7, MILK, PEARL, .14)
    # (The silk: soft parts side by side, drawn together where they meet, full towards the rim; and up behind.)
    m = max(1, int(round(segs))); tone = SILK[silk % 4]; seam = lambda x: np.exp(-(((x * m * .5 + .5 * (m % 2)) - np.round(x * m * .5 + .5 * (m % 2))) / .055) ** 2) if m > 1 else 0 * x
    if m == 1: f = lambda u, v: (S(np.cos(A(u))) * a * .85 * v, S(np.sin(A(u))) * b * .85 * v, high + .065 * np.maximum(1 - v ** 4, 0) ** .5 + .010 * np.cos(u * TAU * pads) * np.sin(np.pi * v) - .045); shade = lambda u, v: (.90 + .10 * np.cos(u * TAU * pads)) * (.72 + .28 * np.minimum(1, (1 - v) * 7)); n.sheet(f, 60, 10, lambda u, v: tuple(q * shade(u, v) for q in tone), CLAY, True, .8, shut=True)
    else:
        def f(u, v): x = (2 * u - 1) * .985; w = (2 * v - 1); y = w * b * .87 * np.maximum(1 - np.abs(x) ** (2 / square), .0004) ** (square / 2); puff = (np.maximum(1 - w ** 4, 0) * np.maximum(1 - x ** 12, 0)) ** .5; return bent(x * a * .90, y, high - .045 + .080 * puff * (1 - .75 * seam(x)) + .006 * np.sin(x * 40 + w * 3) * puff)
        n.sheet(f, m * 26, 16, lambda u, v: tuple(q * (1 - .30 * seam((2 * u - 1) * .985)) * (.70 + .30 * np.minimum(1, 5 * np.minimum(v, 1 - v))) for q in tone), CLAY, False, .8)
    if back and rise > .2: w = .30 if m == 1 else .245; p_ = 2 * m - 1; tuck = (lambda u: np.exp(-((u * p_ / 2 - np.round(u * p_ / 2)) / .05) ** 2)) if m > 1 else (lambda u: 0 * u); f = lambda u, v: out(mix(.5 - w, .5 + w, u), mix(.42, .955, v), -.045 - .065 * (np.sin(np.pi * np.clip(u, .0, 1)) ** .3 * np.sin(np.pi * v) ** .5) * (1 - .7 * tuck(u)) - .006 * np.cos(u * np.pi * 14 * (1 if m == 1 else 3))); n.sheet(f, 56 if m == 1 else m * 36, 12, lambda u, v: tuple(q * (1 - .30 * tuck(u)) * (.72 + .28 * np.sin(np.pi * v) ** .4) for q in tone), CLAY, True, .8)
    for i in range(max(1, 2 * int(round(a / b)) - 1)): t = 0 if a <= b * 1.4 else mix(-1, 1, i / max(1, 2 * int(round(a / b)) - 2)) * (a - b * .9); p = bent(t, 0., 0.); _stop(n, (float(p[0]), float(p[1]), min(a, b) * .96))
    if b > a * 1.4: _stop(n, (0, -(b - a), 0, b - a, a * .96))
    for i in range(lights): x = 0 if lights == 1 else mix(-.62, .62, i / (lights - 1)) * a; p = bent(np.array(x), np.array(0.), np.array(foot - .025)); drop(n, [float(q) for q in p], .040, TIDE, 2.2, .8, 7); G.lamp_at(n, (float(p[0]), float(p[1]), .05), 1.4, .05)


def pebble(n, at, size=(.26, .17, .085), silk=1, turn=0., lean=0.):
    """A cushion as soft and round as a stone out of the surf, drawn in at its middle by a pearl."""
    n.push(at, turn, 1., 0.); w, d, h = size; c, s = np.cos(lean), np.sin(lean); f = lambda u, v: (lambda x, y, z: (x, y * c - z * s, y * s + z * c))(np.cos(u * TAU) * w * np.sin(v * np.pi) ** .8, np.sin(u * TAU) * d * np.sin(v * np.pi) ** .8, -h * np.sign(np.cos(v * np.pi)) * np.abs(np.cos(v * np.pi)) ** .8 * (1 - .45 * np.exp(-(np.sin(v * np.pi) / .22) ** 2)) + .004 * np.cos(u * TAU * 12) * np.sin(v * np.pi))
    n.sheet(f, 40, 16, lambda u, v: tuple(q * (.92 + .08 * np.cos(u * TAU * 12)) for q in SILK[silk % 4]), CLAY, False, .8, shut=True); n.ball((0, -s * h * .5, c * h * .52), .016, MILK, PEARL, 7, .1); n.pop()


def clam_bed(n, silk=0, sort=0, wide=1.12, long=1.20):
    """The bed: the lower half of a great shell with a round soft hollow, its upper half open behind the head like a sail, light in its ribs. One lies with the head to -y."""
    cradle(n, wide, long, .44, .10, sort, 3, 34, 1.2, 0., .92, .13, 13, 3, False); ribs = 15; b = -long * .93; rib = lambda u: np.abs(np.cos(u * np.pi * ribs)); R = lambda u: 1.62 * (1 + .035 * rib(u)) * (.80 + .20 * np.sin(np.pi * u)); dyes = PINKS[sort % 3]
    def lid(u, v, o=0.): g = mix(-1.42, 1.42, u); r = R(u) * v; lean = .50 * v ** 1.8 + .06; bow = .050 * rib(u) ** .6 * v ** .6; return np.sin(g) * r * (1 - .10 * v * np.cos(g)), b - .10 + np.cos(g) * r * np.sin(lean) - .30 * np.sin(np.pi * v) * np.cos(g) * .5 - bow + o, .40 + .10 * v + np.cos(g) * r * np.cos(lean) * .92
    n.sheet(lambda u, v: lid(u, v, .012), ribs * 9, 26, lambda u, v: tuple(q * (.70 + .30 * rib(u) ** .6) * (.90 + .10 * grew(v, 12)) for q in hue("#d98f84", "#f0c9b8", "#f8ebe0", "#fffaf2")(v)), PEARL, True, .2, glow=lambda u, v: tuple(c * .55 * (1 - rib(u)) ** 1.6 * np.exp(-((v - .12) / .42) ** 2) for c in np.array([1., .72, .50]))); n.sheet(lambda u, v: lid(u, v, -.012), ribs * 9, 26, lambda u, v: tuple(q * (.62 + .38 * rib(u) ** .6) * (.82 + .18 * grew(v, 12)) for q in dyes(v)), PEARL, False, .2); u = arc(ribs * 9 + 1); n.tube(np.stack(lid(u, np.ones(len(u))), -1), .022, 7, MILK, PEARL, .14)
    for i in range(1, ribs): p = np.array(lid(np.array((i + .0) / ribs), np.array(1.0))); i % 2 and drop(n, p + [0, .02, .035], .018, HONEY, 2.0, 1.2, 5)
    # A cover that lies over it in soft folds and falls over the rim at the feet.
    hw = lambda y: wide * .86 * np.sqrt(np.maximum(1 - (np.maximum(y, 0) / (long * .90)) ** 2.3, .004)); Y = lambda v: mix(-.38, long * .885, v); tone = SILK[silk % 4]; fold = lambda x, v: .020 * np.sin(x * 11 + 2.2 * np.sin(v * 5)) * smooth(0, .3, v) + .012 * np.sin(x * 23 + v * 6)
    def cover(u, v): x = (u - .5) * 2; e = np.abs(x) ** 6; y = Y(v); f = np.maximum(smooth(.93, 1., np.abs(x)), smooth(.90, 1.0, v)); return x * hw(y) * (1 + .02 * np.sin(v * 17)), y + .03 * np.sin(x * 5), .525 + .035 * (1 - x ** 2) + fold(x, v) - .055 * f - .03 * e
    n.sheet(cover, 84, 40, lambda u, v: tuple(q * (.90 + 6. * fold((u - .5) * 2, v)) for q in tone), CLAY, False, .8); n.sheet(lambda u, v: (lambda c: (c[0], c[1] - .16 * v, c[2] + .022 * np.sin(np.pi * v) + .012))(cover(u, 0 * v)), 84, 6, SILK[3], CLAY, True, .8)
    for x, y, z, t, s, w in ((-.42, -.80, .60, .12, 3, (.36, .22, .11)), (.42, -.80, .60, -.12, 3, (.36, .22, .11)), (-.20, -.58, .62, -.2, 1, (.22, .15, .09)), (.24, -.56, .61, .3, 2, (.20, .14, .08))): pebble(n, (x, y, z), w, s, t, .45)
    G.lamp_at(n, (0, b + .25, .95), 5., .2, G.PEACH)


def perch(n, high=.60, silk=1, sort=0):
    """A small high seat: a limpet that floats on a drop of light, silk on its top."""
    m = 11; f = lambda u: np.abs(np.cos(u * np.pi * m)); d = PINKS[sort % 3]; q = lambda u, v: (.050 + .165 * v ** 1.5 + .014 * f(u) * v) ; n.sheet(lambda u, v: (np.cos(u * TAU) * q(u, v), np.sin(u * TAU) * q(u, v), high * (.30 + .66 * v)), m * 8, 18, lambda u, v: tuple(c * (.66 + .34 * f(u)) * (.84 + .16 * grew(v, 9)) for c in d(.2 + .8 * v)), PEARL, False, .2, shut=True); u = arc(m * 8 + 1); n.tube(np.stack([np.cos(u * TAU) * q(u, 1.), np.sin(u * TAU) * q(u, 1.), np.full(len(u), high * .965)], -1), .014, 7, MILK, PEARL, .14)
    n.sheet(lambda u, v: (np.cos(u * TAU) * .205 * v, np.sin(u * TAU) * .205 * v, high * .95 + .055 * np.maximum(1 - v ** 3, 0) ** .5 + .005 * np.cos(u * TAU * 11) * v), 44, 8, lambda u, v: tuple(c * (.88 + .12 * np.cos(u * TAU * 11)) for c in SILK[silk % 4]), CLAY, True, .8, shut=True); drop(n, (0, 0, high * .22), .035, TIDE, 2.2, 1.1, 7); G.lamp_at(n, (0, 0, high * .14), .9, .05); _stop(n, (0, 0, .20))


def urchin(n, r=.30, high=.36, silk=1):
    """To put one's feet up on, or to sit low: round, in ten soft parts, a row of pearls down each seam."""
    m = 10; f = lambda u: np.abs(np.sin(u * np.pi * m)) ** .5; at = lambda u, v, o=0.: (np.cos(u * TAU) * (r * np.sin(np.pi * (.06 + .94 * v)) ** .62 * (.90 + .10 * f(u)) + o), np.sin(u * TAU) * (r * np.sin(np.pi * (.06 + .94 * v)) ** .62 * (.90 + .10 * f(u)) + o), .03 + high * (.5 - .5 * np.cos(np.pi * (.06 + .94 * v))) - .05 * np.exp(-((1 - v) / .16) ** 2)); n.sheet(at, m * 9, 18, lambda u, v: tuple(c * (.70 + .30 * f(u)) for c in SILK[silk % 4]), CLAY, False, .8, shut=True)
    for i in range(m): v = arc(9, .20, .88); [n.ball([float(c) for c in at(np.array(i / m), np.array(w), .004)], .0115 * (.6 + .6 * np.sin(np.pi * w)), MILK, PEARL, 4, .1) for w in v]
    n.ball((0, 0, high - .01), .03, MILK, PEARL, 8, .1); _stop(n, (0, 0, r))


def bloom_rug(n, r=1.6, dyes=("#2a6f74", "#4f9f9c", "#a9d3c6", "#f0e4d6"), m=19, squash=1.):
    """What lies under the seats: one soft flower of the sea, its lobes overlap as they run out."""
    c = hue(*dyes); f = lambda u: np.abs(np.cos(u * np.pi * m)); n.sheet(lambda u, v: (np.cos(u * TAU + .25 * v) * r * v * (1 + .055 * f(u) * v ** 3), np.sin(u * TAU + .25 * v) * r * squash * v * (1 + .055 * f(u) * v ** 3), .020 + .016 * f(u) ** .6 * np.sin(np.pi * np.clip(v, 0, 1)) ** .5 + .006 * np.sin(v * 34) * (1 - v) - .012 * smooth(.95, 1., v)), m * 12, 26, lambda u, v: tuple(q * (.74 + .26 * f(u) ** .6) for q in c(np.clip(v + .10 * np.sin(v * 21) + .08 * (f(u) - .5), 0, 1))), CLAY, True, .85, shut=True)


# Water, light, and what grows. ------------------------------------------------------------------------------------------------------------------------------
def pool(n, r=1.02, high=.56, lobes=16):
    """The bath: the lip of a giant shell, folded all round, warm water in it that glows from below, and the spring that fills it standing up out of a small shell at its rim."""
    keep = len(n.k.sheets); G.clambed(n, r * 2, r * 2, high, lobes); del n.k.sheets[-2]; w = high - .10; s = n.k.sheets; q = r - .10
    n.sheet(lambda u, v: (np.cos(u * TAU) * q * v, np.sin(u * TAU) * q * v, w + .004 * np.sin(v * 22 + np.sin(u * TAU * 2) * 1.2)), 48, 14, "#bff4f0", GLASS, True, .02, shut=True); c = np.array([.05, .36, .36])
    n.sheet(lambda u, v: (np.cos(u * TAU) * q * v, np.sin(u * TAU) * q * v, w - .028), 60, 14, TIDE, GLOW, True, glow=lambda u, v: tuple(k * (.42 + .42 * (1 - v) ** 1.5 + .16 * np.sin(v * 24 + 1.5 * np.sin(u * TAU * 3)) * (1 - v)) for k in c / n.bright * 2.4), shut=True)
    for i in range(7): a, b = i * 2.4 + .5, .25 + .55 * ((i * 5) % 7) / 7; n.push((np.cos(a) * b * r, np.sin(a) * b * r, w + .004)); G.scallop(n, .050, .018, [BLUSH, NACRE, SEAFOAM][i % 3], 7, .005); drop(n, (0, 0, .022), .012, HONEY, 2.4, 1.2, 4); n.pop()
    n.push((0, r * .80, high - .03)); G.spring(n, .20, .46, TIDE); n.pop(); G.lamp_at(n, (0, 0, high + .35), 3.5, .3, (.35, .95, .90)); return keep


def wall_pool(n, r=.52, sort=0):
    """What hangs where others hang pictures: a round of quiet water that stands on the wall, lights drifting in it."""
    ring = lambda u: 1 + .05 * np.cos(u * TAU * 5 + 1) + .03 * np.sin(u * TAU * 3); c = [TIDE, np.array([.20, .55, .95]), HONEY][sort % 3]; at = lambda u, v, y: (np.cos(u * TAU) * r * v * ring(u), y + 0 * u, np.sin(u * TAU) * r * v * ring(u)); wave = lambda u, v: .5 + .5 * np.sin(v * 26 + 1.4 * np.sin(u * TAU * 3))
    n.sheet(lambda u, v: at(u, v, .055 - .035 * (1 - v ** 2)), 72, 18, C.lin(["#1d6a72", "#2a5f8a", "#8a6a3a"][sort % 3]), PEARL, False, .06, shut=True, glow=lambda u, v: tuple(k * (.10 + .30 * (1 - v) + .22 * wave(u, v) * (1 - .6 * v)) for k in c)); u = arc(73); f = lambda u: np.abs(np.cos(u * np.pi * 17)); n.sheet(lambda u, v: at(u, 1 + (.20 + .05 * f(u)) * v, .070 + .045 * np.sin(np.pi * v ** .7) + .012 * f(u) * v - .115 * v ** 3), 17 * 7, 10, lambda u, v: tuple(k * (.72 + .28 * f(u)) for k in hue("#fffaf2", "#f3dccd", "#d9a08f")(v)), PEARL, False, .18, shut=True)
    for i in range(9): a, b = i * 2.4 + sort, .20 + .62 * ((i * 4) % 9) / 9; drop(n, (np.cos(a) * b * r, .075, np.sin(a) * b * r), .013 + .010 * (i % 3) / 2, [HONEY, MILK, c][i % 3], 1.9, 1.1, 4)


def reef(n, wide=1.5, high=2.2, sort="vases", what=("vases", "jewels"), cell=.54, seed=0, low=.12, deep=.36, bright=.8):
    """Where they keep what is dear to them: a wall of hollows that has grown out of the wall like a reef, each with a light of its own. It stands with its back at y 0 and looks to -y."""
    wb = wide / 2; _stop(n, (-wb, -.20, wb, -.20, .25)); fills = [G.ware(w) for w in what]; k_ = n.k.sheets; at_ = len(k_); G.comb(n, wb, high, -deep, lambda n, i, r: fills[(i * 7 + seed) % len(fills)](n, i + seed, r), cell, bright, low, seed, sort); first = k_[at_]; first["net"]["dye"] = first["net"]["dye"] * .30; first["own"] = first["own"] * .25; e = lambda u: G.mouth(u, 1, 1); f = lambda u: np.abs(np.sin(u * np.pi * 21)); tone = hue("#c98f82", "#ecc9bb", "#f9ece3", "#fffaf4")
    n.sheet(lambda u, v: (*[(q, 0)[0] for q in [G.mouth(u, wb * (1.0 + .10 * v + .05 * f(u) * np.sin(np.pi * v)), 1)[0]]], -deep - .055 + (deep + .055) * v ** 1.6, G.mouth(u, 1, high * (1.0 + .05 * v + .025 * f(u) * np.sin(np.pi * v)))[1]), 21 * 8, 14, lambda u, v: tuple(k * (.66 + .34 * f(u)) * (.86 + .14 * grew(v, 6)) for k in tone(1 - .8 * v)), PEARL, False, .2)
    s = arc(21 * 6 + 1); q = G.mouth(s, wb * 1.0, high); n.tube(np.stack([q[0], np.full(len(s), -deep - .055), q[1]], -1), .030, 8, MILK, PEARL, .14)


def veil(n, wide=.9, high=2.6, many=15, sort="ivory", seed=1):
    """What hangs at the glass: strands with pearls and small lights on them, and bands of sea silk between."""
    x = (arc(many) - .5) * wide
    for i, a in enumerate(x):
        l = high * (.62 + .36 * ((i * 7 + seed) % 11) / 11); t = arc(12); y = .05 * np.sin(i * 2.1); p = np.stack([a + .02 * np.sin(t * 5 + i), y + .02 * np.cos(t * 4 + i), high - l * t], -1); n.tube(p, .0045, 4, MILK, PEARL, .2)
        for j in range(int(l / .17)): z = (j + .5 + .3 * np.sin(i)) * .17; q = z / l; n.ball((a + .02 * np.sin(q * 5 + i), y + .02 * np.cos(q * 4 + i), high - z), .012 + .009 * ((i + j) % 3) / 2, [MILK, BLUSH, SEAFOAM][(i * 2 + j) % 3], PEARL, 4, .1)
        drop(n, (float(p[-1, 0]), float(p[-1, 1]), high - l - .02), .020, HONEY if i % 3 else TIDE, 2.2, 1.35, 5)
    G.ribbons(n, np.stack([x[::2] + .02, 0 * x[::2], np.full(len(x[::2]), high)], -1), high * .82, sort, .075, 0., True); n.tube(np.stack([arc(24, -.55, .55) * wide, .02 * np.sin(arc(24) * 9), high + .012 * np.sin(arc(24) * 14)], -1), .026, 8, NACRE, PEARL, .2)


def medusa(n, r=.62, sort=0, power=9.):
    """A light like a jellyfish that floats under the ceiling: the bell over the tables of the street, smaller. It stands with its top at z 0."""
    n.push((0, 0, 0), 0., r / 1.28); G.parasol(n, 1.28, 0., sort, power); n.pop()


def lantern_weed(n, high=1.6, sort="rose"):
    """A light that has grown out of the floor: three stems that twine and part, a bell of light at the end of each."""
    for i in range(3):
        a = i * TAU / 3 + .4; h = high * (1, .78, .60)[i]; t = arc(40); b = a + t * 2.6; q = np.interp(t, [0, .10, .55, 1], [.12, .045, .05, .26]); m0 = len(n.parts); z = h * np.sin(t * np.pi / 2) ** .9 - .10 * smooth(.8, 1., t); n.tube(np.stack([np.cos(b) * q, np.sin(b) * q, z], -1), np.interp(t, [0, .08, .6, 1], [.036, .024, .015, .008]) * (1 + .1 * grew(t, 22)), 8, NACRE, PEARL, .2); n.parts[m0]["dye"] = np.repeat(np.stack(hue("#dba493", "#f2dccd", "#fbf6ef")(t), -1) * (.78 + .22 * grew(t, 22))[:, None], 9, 0); G.floats(n, (np.cos(b[-1]) * .26, np.sin(b[-1]) * .26, z[-1] - .10), .115, [0, 2, 0][i])
    for i in range(6): a = i * TAU / 6; G.branch(n, (np.cos(a) * .09, np.sin(a) * .09, .0), (np.cos(a), np.sin(a), .6), .08, .018, C.lin("#eec4b6"), MILK, 2, fine=5)
    G.lamp_at(n, (0, 0, high * .82), 5., .15)


def potted(n, high=1.3, kind=0, r=.30, sort="jade", second="rose"):
    """Something that grows, in the lip of a shell."""
    z = G.clambed(n, r * 2, r * 2, .34, 9)
    if kind == 0: G.plume(n, (0, 0, z), high * .62, 9, sort, near=True); G.bush(n, (0, 0, z - .05), r * .8, r * .7, 9, second, near=False)
    elif kind == 1: G.belltree(n, (0, 0, z), high, second, 1., False, .8); G.bush(n, (0, 0, z - .05), r * .8, r * .7, 9, sort, near=False)
    else: G.bush(n, (0, 0, z), r * 1.35, high * .55, 20, sort, second, True, .3); G.dishes(n, [(np.cos(a) * r * .8, np.sin(a) * r * .8, z + high * (.42 + .1 * np.sin(a * 3))) for a in np.arange(7) * TAU / 7], [(np.cos(a) * .6, np.sin(a) * .6, 1) for a in np.arange(7) * TAU / 7], .07, second, True)
    _stop(n, (0, 0, r + .06))


def hearth(n, r=.20):
    """Where something is made warm: a shell full of embers, a flame over them."""
    G.scallop(n, r, r * .30, NACRE, 11); [n.ball((np.cos(i * 2.4) * r * .16 * i ** .6, np.sin(i * 2.4) * r * .16 * i ** .6, r * .20), r * .13, C.lin("#5a2018"), PEARL, 5, .3, glow=np.array([1.6, .55, .18]) * (.35 + .5 * ((i * 3) % 4) / 4)) for i in range(11)]; drop(n, (0, 0, r * .52), r * .10, HONEY, 2.4, 1.6, 6); G.lamp_at(n, (0, 0, r * .6), 2., .1)
