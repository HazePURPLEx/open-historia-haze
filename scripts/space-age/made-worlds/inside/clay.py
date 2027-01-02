# Open Historia — made worlds: the clay the insides of houses are shaped from (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Everything is a bent sheet of points, as in src/Game/Space/made/net.js, but worked out beforehand with numpy: x to the right as he looks in, y up, z inwards from the front of the house, in metres.
# (`own` of a sheet: light it gives of itself, for each point, though it is made of something: only for what carries its light in its points.)
# A sheet of some size gets a place of its own in the room's picture of light; a small thing carries its light in its points. bake.py lays the light on.
import numpy as np

TURN = np.pi * 2
SKINS = ["sand", "grass", "rock", "gravel", "stone", "plaster", "wood", "bark", "cloth", "snow", "ice", "salt", "plates", "crust", "slate"]
WIDE = dict(sand=2.6, grass=2.0, rock=5.5, gravel=2.8, stone=2.4, plaster=3.2, wood=1.5, bark=1.4, cloth=0.9, snow=7, ice=8, salt=7, plates=6, crust=9, slate=5)
PLAIN, GLOW, ART, CLEAR, HOLO = 0, 1, 2, 3, 4
# What something is made of: how rough (0 to 1), how much metal, which surface lies on it (net.js SKINS), how strongly, and how it is drawn.
MATS = dict(
    pearl=(0.30, 0, None, 0, PLAIN), shell=(0.42, 0, "plaster", 0.12, PLAIN), gold=(0.24, 1, None, 0, PLAIN), bronze=(0.36, 1, "stone", 0.25, PLAIN), steel=(0.30, 1, None, 0, PLAIN), stone=(0.12, 0, "stone", 0.6, PLAIN), rough=(0.7, 0, "stone", 1.0, PLAIN), lacquer=(0.10, 0, None, 0, PLAIN), wood=(0.45, 0, "wood", 1.0, PLAIN), cloth=(0.95, 0, "cloth", 1.0, PLAIN), silk=(0.38, 0, "cloth", 0.35, PLAIN), velvet=(0.85, 0, "cloth", 0.5, PLAIN), mirror=(0.02, 1, None, 0, PLAIN), shoal=(0.18, 0, None, 0.3, ART), holo=(1, 0, None, 0, HOLO), holoart=(1, 0, None, 1, HOLO), matte=(0.75, 0, None, 0, PLAIN), hide=(0.42, 0, None, 0, PLAIN),
    board=(0.36, 0, "wood", 0.42, PLAIN), calm=(0.50, 0, None, 0, PLAIN), pane=(0.05, 1, None, 0, PLAIN),
    crust=(0.62, 0, "sand", 0.8, PLAIN), skin=(0.30, 0, None, 0, PLAIN), wet=(0.14, 0, None, 0, PLAIN), leaf=(0.45, 0, None, 0, PLAIN), glaze=(0.12, 0, None, 0, PLAIN), ice=(0.18, 0, "salt", 0.9, PLAIN), glow=(1, 0, None, 0, GLOW), line=(.12, 0, None, 0, GLOW), art=(0.22, 0, None, 0, ART), polish=(0.05, 0.12, None, 0, ART), print=(0.6, 0, None, 0, ART), screen=(1, 0, None, 1, ART), glass=(0.05, 0, None, 0, CLEAR), water=(0.05, 0, None, 0, CLEAR))


def lin(hex_, k=1.0):
    v = np.array([int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4) * k


def blend(rows):
    at = np.array([r[0] for r in rows]); cs = np.array([lin(r[1], *(r[2:3])) for r in rows]); return lambda t: np.stack([np.interp(t, at, cs[:, k]) for k in range(3)], -1)


def luck(*n):
    s = np.sin(sum(v * k for v, k in zip(n, (12.9898, 78.233, 37.719, 9.151)))) * 43758.5453; return s - np.floor(s)


def move(at=(0, 0, 0), turn=0.0, k=1.0, lean=0.0, roll=0.0):
    """Puts a point where it belongs: made larger, rolled about z, leaned about x, turned about y, moved."""
    k = np.broadcast_to(np.asarray(k, float), 3); c, s = np.cos(turn), np.sin(turn); a, b = np.cos(lean), np.sin(lean); e, f = np.cos(roll), np.sin(roll)
    m = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]) @ np.array([[1, 0, 0], [0, a, -b], [0, b, a]]) @ np.array([[e, -f, 0], [f, e, 0], [0, 0, 1]]); return m * k, np.asarray(at, float)


class Clay:
    def __init__(self): self.sheets = []; self.stack = [(np.eye(3), np.zeros(3))]; self.fine = 1.0; self.part = "room"; self.moves = []; self.move = 0

    # (`with clay.at(...)`: what is made inside stands there.)
    def at(self, *a, **k):
        m, t = move(*a, **k); own = self
        class In:
            def __enter__(_): M, T = own.stack[-1]; own.stack.append((M @ m, M @ t + T))
            def __exit__(_, *e): own.stack.pop()
        return In()

    # (`with clay.moving(...)`: what is made inside turns round the spot it stands on, `speed` in turns a minute, and floats up and down by `bob` metres. `turn`: (which, of how many): it takes turns with others, each shown for some seconds. `slide`: the leaf of a door: when the train stands it goes out a little on its `side`, 1 or -1, and so many metres along.)
    def moving(self, speed=0.0, bob=0.0, turn=(0, 0), slide=0.0, side=0):
        own = self; x, _, z = own.stack[-1][1]; x = side or x; own.moves.append([-float(x), float(z), -speed * TURN / 60, bob, len(own.moves) * 2.4, turn[0], turn[1], slide])
        class In:
            def __enter__(_): _.was = own.move; own.move = len(own.moves)
            def __exit__(_, *e): own.move = _.was
        return In()

    # (`with clay.finely(.5)`: half as many points in what is round.)
    def finely(self, k):
        own = self
        class In:
            def __enter__(_): _.was = own.fine; own.fine *= k
            def __exit__(_, *e): own.fine = _.was
        return In()

    def less(self, many, least=3): return max(least, int(round(many * self.fine)))

    def sheet(self, fn, nu, nv, mat, dye="#ffffff", out=None, away=None, uv=None, small=None, sway=None):
        """fn(u, v) -> points; `out`: a way it faces, `away`: a point it faces away from. `uv(u, v)`: its place in the painted sheet (art.py)."""
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); u, v = u.ravel(), v.ravel(); e = 1e-3
        f = lambda a, b: np.stack(np.broadcast_arrays(*fn(a, b)), -1).astype(float) + np.zeros((len(a), 3))
        p = f(u, v); du = f(np.minimum(1, u + e), v) - f(np.maximum(0, u - e), v); dv = f(u, np.minimum(1, v + e)) - f(u, np.maximum(0, v - e)); n = np.cross(du, dv); l = np.linalg.norm(n, axis=1)
        bad = l < 1e-9
        if bad.any() and not bad.all():
            good = np.where(~bad)[0]
            for i in np.where(bad)[0]: near = good[np.argsort(np.sum((p[good] - p[i]) ** 2, 1))[:max(3, nu)]]; n[i] = (n[near] / l[near, None]).mean(0)
            l = np.linalg.norm(n, axis=1)
        n = n / np.maximum(l, 1e-12)[:, None]
        a = np.arange(nu * nv) // nu * (nu + 1) + np.arange(nu * nv) % nu; q = np.stack([a, a + 1, a + nu + 2, a + nu + 1], 1); flip = False
        if out is not None: flip = (n @ np.asarray(out, float)).mean() < 0
        elif away is not None: flip = np.einsum("ij,ij->i", n, p - np.asarray(away, float)).mean() < 0
        if flip: n = -n; q = q[:, ::-1]
        g = p.reshape(nv + 1, nu + 1, 3); wide = np.linalg.norm(np.diff(g, axis=1), axis=2).sum(1).max(); tall = np.linalg.norm(np.diff(g, axis=0), axis=2).sum(0).max()
        M, T = self.stack[-1]; N = np.linalg.inv(M).T; p2 = p @ M.T + T; n2 = n @ N.T; n2 /= np.maximum(np.linalg.norm(n2, axis=1), 1e-9)[:, None]; k = abs(np.linalg.det(M)) ** (1 / 3); wide *= k; tall *= k
        if np.linalg.det(M) < 0: q = q[:, ::-1]
        c = dye(u, v) if callable(dye) else np.broadcast_to(lin(dye) if isinstance(dye, str) else np.asarray(dye, float), (len(u), 3)); rough, metal, skin, much, how = MATS[mat]
        s = np.stack(uv(u, v), -1) if uv else np.stack([u * wide / (WIDE[skin] if skin else 1) + luck(len(self.sheets), 3), v * tall / (WIDE[skin] if skin else 1) + luck(len(self.sheets), 7)], -1)
        self.sheets.append(dict(p=p2, n=n2, q=q, dye=np.array(c), part=self.part, move=self.move, uv=s, u=u, v=v, wide=wide, tall=tall, mat=mat, small=(wide * tall < 0.05 or min(wide, tall) < 0.035) if small is None else small)); return self

    # Shapes made of sheets.
    def flat(self, a, b, c, mat, dye="#ffffff", out=None, nu=1, nv=1, **k):
        """A plain piece with the corners a, b (along u) and c (along v)."""
        a, b, c = (np.asarray(x, float) for x in (a, b, c)); return self.sheet(lambda u, v: tuple(a[i] + (b - a)[i] * u + (c - a)[i] * v for i in range(3)), nu, nv, mat, dye, out=out, **k)

    def lathe(self, rings, mat, dye="#ffffff", sides=18, ruffle=None, turn=TURN, a0=0.0, soft=0, small=None, **k):
        """Turned on a wheel: [[y, r], …] from below. `soft`: so many points between two rings, bent through all of them."""
        r = np.array(rings, float); m = len(r) - 1
        if soft: soft = max(1, int(round(soft * self.fine + .2)))
        if soft: t = np.linspace(0, m, m * soft + 1); i = np.clip(t.astype(int), 0, m - 1); f = (t - i)[:, None]; g = lambda n: r[np.clip(n, 0, m)]; r = np.maximum(0.5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * f + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * f ** 2 + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * f ** 3), [-1e9, 0]); m = len(r) - 1
        def fn(u, v): t = v * m; y = np.interp(t, np.arange(m + 1), r[:, 0]); w = np.interp(t, np.arange(m + 1), r[:, 1]); a = a0 + u * turn; w = w * (ruffle(a, v) if ruffle else 1); return np.cos(a) * w, y, np.sin(a) * w
        d = r[1:] - r[:-1]; side = -1 if np.sum(d[:, 0] * (r[1:, 1] + r[:-1, 1])) < 0 else 1; own = self.sheets
        self.sheet(fn, self.less(sides, 5), m, mat, dye, small=small, **k); s = own[-1]
        # (Out is to the left of the way up.)
        a = a0 + s["u"] * turn; M = self.stack[-1][0]; t = s["v"] * m; i = np.clip(np.round(t - 0.5).astype(int), 0, m - 1); o = np.stack([np.cos(a) * d[i, 0], -d[i, 1], np.sin(a) * d[i, 0]], 1) * side; o = o @ np.linalg.inv(M)
        if np.einsum("ij,ij->i", s["n"], o).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
        return self

    def box(self, a, b, mat, dye="#ffffff", r=0.012, small=None, skip="", nseg=1):
        """A box from corner a to corner b, its edges round by r. `skip`: sides left out: of l r d u f b (left, right, down, up, front, back)."""
        a, b = np.minimum(a, b).astype(float), np.maximum(a, b).astype(float); mid, h = (a + b) / 2, (b - a) / 2; r = min(r, h.min() * 0.98)
        for name, ax, s in (("l", 0, -1), ("r", 0, 1), ("d", 1, -1), ("u", 1, 1), ("f", 2, -1), ("b", 2, 1)):
            if name in skip: continue
            i, j = [k for k in range(3) if k != ax]; ts = [np.concatenate([[-h[k]], np.linspace(-h[k] + r, h[k] - r, nseg + 1), [h[k]]]) for k in (i, j)]
            def fn(u, v, ax=ax, s=s, i=i, j=j, ts=ts):
                p = np.zeros((3, len(u))); p[i] = np.interp(u * (nseg + 2), np.arange(nseg + 3), ts[0]); p[j] = np.interp(v * (nseg + 2), np.arange(nseg + 3), ts[1]); p[ax] = s * h[ax]; q = np.clip(p, (-(h - r))[:, None], (h - r)[:, None]); d = p - q; l = np.maximum(np.linalg.norm(d, axis=0), 1e-9); w = q + d / l * r; return tuple(w[k] + mid[k] for k in range(3))
            self.sheet(fn, nseg + 2, nseg + 2, mat, dye, away=mid, small=small)
        return self

    def tube(self, points, r, mat, dye="#ffffff", sides=8, many=None, shut=False, ends=False, small=None, flat=1.0, about=None):
        """A round bar along points; r: how thick, or (t) => how thick. `about`: a point a bent ring goes round (else it could twist where it stands upright)."""
        p = np.array(points, float); m = len(p) - (0 if shut else 1); many = many or m; own = p - p.mean(0); size, axis = np.linalg.svd(own, full_matrices=False)[1:]; even = axis[2] if len(p) > 3 and size[1] > 1e-3 * size[0] and size[2] < 1e-3 * size[0] else None
        def on(t): i = np.clip((t * m).astype(int), 0, m - 1); f = (t * m - i)[:, None]; g = lambda n: p[n % m] if shut else p[np.clip(n, 0, m)]; return p[i] + (p[i + 1] - p[i]) * f if m == 1 or many == m and m < 3 else 0.5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * f + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * f ** 2 + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * f ** 3)
        def fn(u, v):
            c = on(v); d = on(np.where(v + 0.01 > 1, v - .99, v + 0.01)) - on(np.where(v - 0.01 < 0, v + .99, v - 0.01)) if shut else on(np.minimum(1, v + 0.01)) - on(np.maximum(0, v - 0.01)); d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; up = np.where(np.abs(d[:, 1:2]) < 0.93, [[0., 1, 0]], [[1., 0, 0]]) if even is None else np.broadcast_to(even, d.shape); up = up if about is None else c - np.asarray(about, float); e = np.cross(d, up); e /= np.linalg.norm(e, axis=1)[:, None]; g = np.cross(e, d); w = r(v) if callable(r) else np.full(len(v), r)
            if ends: w = w * np.where((v < 1e-4) | (v > 1 - 1e-4), 0.0, 1.0)
            a = u * TURN; return tuple((c + (e * np.cos(a)[:, None] + g * np.sin(a)[:, None] * flat) * w[:, None]).T)
        self.sheet(fn, self.less(sides, 3), many, mat, dye, small=small); s = self.sheets[-1]; M, T = self.stack[-1]; o = s["p"] - (on(s["v"]) @ M.T + T)
        if np.einsum("ij,ij->i", s["n"], o).mean() < 0: s["n"] = -s["n"]; s["q"] = s["q"][:, ::-1]
        return self

    def ball(self, at, r, mat, dye="#ffffff", sides=12, rings=7, squash=1.0, small=None):
        """A round thing. r may be [x, y, z]."""
        r = np.broadcast_to(np.asarray(r, float), 3); return self.sheet(lambda u, v: (at[0] + np.cos(u * TURN) * np.sin(v * np.pi) * r[0], at[1] - np.cos(v * np.pi) * r[1] * squash, at[2] + np.sin(u * TURN) * np.sin(v * np.pi) * r[2]), self.less(sides, 5), self.less(rings, 3), mat, dye, away=at, small=small)

    def swept(self, profile, path, mat, dye="#ffffff", many=None, out=None, small=None, **k):
        """A profile [[outwards, up], …] drawn along a path of (t) => (x, y, z, outwards x, y, z): mouldings, rails, ribs."""
        r = np.array(profile, float); m = len(r) - 1
        def fn(u, v): x, y, z, ox, oy, oz, ux, uy, uz = path(u); a = np.interp(v * m, np.arange(m + 1), r[:, 0]); b = np.interp(v * m, np.arange(m + 1), r[:, 1]); return x + ox * a + ux * b, y + oy * a + uy * b, z + oz * a + uz * b
        return self.sheet(fn, many or 1, m, mat, dye, out=out, small=small, **k)

    # Everything as lists of points.
    def laid(self, size=1024, pad=2):
        """Finds room for every large sheet in the picture of light; gives how many dots a metre gets. A sheet's `dense`: so many times as many (or less than 1: fewer)."""
        big = [s for s in self.sheets if not s["small"] and MATS[s["mat"]][4] not in (GLOW, CLEAR, HOLO)]; dots = 160.0
        while True:
            for s in big: s["w"] = int(np.clip(np.ceil(s["wide"] * dots * s.get("dense", 1)), 3, size - 8)); s["h"] = int(np.clip(np.ceil(s["tall"] * dots * s.get("dense", 1)), 3, size - 8)); s["way"] = s["h"] > s["w"]
            x = y = row = 0; fits = True
            for s in sorted(big, key=lambda s: -min(s["w"], s["h"])):
                w, h = (s["h"], s["w"]) if s["way"] else (s["w"], s["h"])
                if x + w + 2 * pad > size: x = 0; y += row; row = 0
                if y + h + 2 * pad > size: fits = False; break
                a, b = (s["v"], s["u"]) if s["way"] else (s["u"], s["v"]); s["lm"] = np.stack([(x + pad + 0.5 + a * (w - 1)) / size, (y + pad + 0.5 + b * (h - 1)) / size], 1); x += w + 2 * pad; row = max(row, h + 2 * pad)
            if fits: return dots
            dots *= 0.97

    def joined(self, only=lambda s: True):
        """(Shaped with x to the right as one looks in; given with x to the left, as net.js has a house that looks to -z.)"""
        p, n, d, uv, lm, how, q, go, own = [], [], [], [], [], [], [], [], []; o = 0
        for s in self.sheets:
            if not only(s): continue
            m = len(s["p"]); rough, metal, skin, much, kind = MATS[s["mat"]]; p.append(s["p"]); n.append(s["n"]); d.append(s["dye"])
            # (Where a surface lies on it again and again: 32 times at most, which a very long piece is drawn out for.)
            on = s["uv"]
            if kind != ART: on = on - np.floor(on.min(0)); on = on * min(1, 31.5 / max(on.max(), 1e-6))
            uv.append(on); lm.append(s.get("lm", np.full((m, 2), -1.0))); how.append(np.tile([rough, metal, (SKINS.index(skin) if skin else -1), much, kind], (m, 1))); go.append(np.full(m, s["move"])); own.append(s.get("own", np.zeros((m, 3)))); q.append(s["q"] + o); o += m
        if not p: return None
        p, q = np.concatenate(p) * [-1, 1, 1], np.concatenate(q)[:, ::-1]; t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); area = np.linalg.norm(np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]), axis=1); return dict(p=p, n=np.concatenate(n) * [-1, 1, 1], dye=np.concatenate(d), uv=np.concatenate(uv), lm=np.concatenate(lm), how=np.concatenate(how), go=np.concatenate(go), own=np.concatenate(own), t=t[area > 1e-9])
