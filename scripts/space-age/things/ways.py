# Open Historia — how each people makes its things: its boxes, vessels, lamps, keys and pages (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# A people's file calls wear("<people>", globals()) after its imports. From then on `crate`, `cask`, `book`, `lantern`, `paper` and so on are those of that people, called as in forms.py, kinds.py and stuffs.py.
# Things that really come from the Earth or from another people take the plain ones: `earth.crate`, `earth.wood` …
import math
import random
from types import SimpleNamespace
import numpy as np
import forms
import kinds
import lights
import stuffs
from forms import at, box, flat, ring, rod, towards
from lights import *
from shape import TAU, Matrix, Thing, Vector, curve, shift, turn
from stuffs import bone, chitin, flesh, metal, plain, rubber

earth = SimpleNamespace(**{k: v for m in (stuffs, forms, kinds) for k, v in vars(m).items() if callable(v)})
__all__ = ["wear", "solid"]
sgn = lambda v, p: math.copysign(abs(v) ** p, v)


def solid(P, thick):
    """A bent sheet P[i][j] made as thick as that: for sheet(…, round_v=True)."""
    P = np.asarray(P, float); n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-9; return [[*[tuple(p) for p in a + b * thick / 2], *[tuple(p) for p in (a - b * thick / 2)[::-1]]] for a, b in zip(P, n)]


class Way:
    """How a people makes things. Lengths come as those of the thing itself; everything stands at 0 and looks to the front (-y)."""
    def __init_subclass__(own): [setattr(own, k, staticmethod(v)) for k in ("body", "trim", "inner", "light", "seal", "soft") if callable(v := vars(own).get(k))]
    glow = dict(color="#ffffff", edge="#a0b0c0", bright=2.)
    glass = "#eef6f8"
    many = 48                     # points round a body
    lids = .34                    # how high a lid is, in shares of its body
    # What it is made of. Each makes a new Stuff when called.
    body = trim = inner = light = seal = soft = staticmethod(lambda: plain("#888888"))

    def plan(self, a): return math.cos(a), math.sin(a)                      # the outline seen from above, 1 wide
    def wall(self): return [(.86, 0), (.98, .10), (1., .5), (1., 1.)]       # (how wide, how high) from the foot to the rim
    def cover(self): return [(1.02, 0), (1.0, .25), (.7, .8), (.05, 1.)]    # the same of a lid
    def bend(self, a, u): return 1.                                         # how the wall swells round it
    def dress(self, t, w, d, h, open_): pass                                # what stands on the body
    def crown(self, t, w, d, h): self.stopper(t, min(w, d) * .10)           # what stands on a lid
    def stopper(self, t, r): t.ball((0, 0, r), r, self.trim())
    skin = "solid"

    # --- Bodies ---------------------------------------------------------------------------------------------------------------------------------------------------
    def rim(self, w, d, k, z, u=1.): return [(w / 2 * k * self.bend(a, u) * self.plan(a)[0], d / 2 * k * self.bend(a, u) * self.plan(a)[1], z) for a in np.arange(self.many) / self.many * TAU]

    def tub(self, t, w, d, h, floor=.06, inner=None, dress=True, thick=.06):
        out = [self.rim(w, d, k, h * u, u) for k, u in self.wall()]; top = self.wall()[-1][0]; fl = [(float(np.interp(u, [q[1] for q in self.wall()], [q[0] for q in self.wall()])) - thick, u) for u in np.linspace(1, floor, 5)]
        t.sheet([self.rim(w, d, .02, 0), *out], self.body(), self.skin, round_v=True, smooth=40); t.sheet([self.rim(w, d, top, h), *[self.rim(w, d, k, h * u, u) for k, u in fl], self.rim(w, d, .02, h * floor)], (inner or self.inner)(), self.skin, round_v=True, smooth=40)
        if dress: self.dress(t, w, d, h, True)

    def lid(self, t, w, d, h, crown=True):
        """Its rim at 0."""
        L = [self.rim(w, d, k, h * u) for k, u in self.cover()]; t.sheet([self.rim(w, d, .02, 0), *L], self.body(), self.skin, round_v=True, smooth=40)
        if crown:
            with t.moved(shift(0, 0, h)): self.crown(t, w, d, h)

    def keg(self, t, w, d, h):
        """Shut."""
        low = h * (1 - self.lids * .8); self.tub(t, w, d, low, dress=False); self.dress(t, w, d, low, False)
        with t.moved(shift(0, 0, low)): self.lid(t, w, d, h - low)

    # --- Called as in forms.py and kinds.py -----------------------------------------------------------------------------------------------------------------------
    def crate(self, t, w, d, h, wood=None, nail=None, slats=4, gap=.35, top=False, posts=True, thick=None): self.keg(t, w * 1.1, d * 1.1, h) if top else self.tub(t, w * 1.14, d * 1.14, h)

    def crate_of(self, t, w, d, h, wood_, nail, fill, slats=3, straw_=None, level=.55, many=60, up=None, seed=2): self.tub(t, w * 1.08, d * 1.08, h, level); forms.heap(t, (0, 0, h * level), w * .74, d * .72, up if up is not None else h * .4, many, fill, seed)

    def case(self, t, w, d, h, s=None, trim=None, lining=None, inside=None, open_=1.9):
        if not inside: return self.keg(t, w, d, h * 1.15)
        k = max(.25, min(w, d) * .035); self.tub(t, w * 1.12, d * 1.12, h, .25 + k / h, (lambda: lining) if lining else None); inside(h * .25 + k)
        with t.moved(shift(0, d * .60, h * 1.02) @ turn("X", -1.85) @ shift(0, -d * .56, 0)):   # (it stands open behind the box)
            self.lid(t, w * 1.12, d * 1.12, h * .5)

    def cask(self, t, r, h, wood=None, iron=None, staves=16, bulge=.13, hoops=(), lid=True): self.keg(t, 2 * r, 2 * r, h) if lid else self.tub(t, 2 * r, 2 * r, h)
    def drum(self, t, r, h, s=None, trim=None, lid=None, stencil=None): self.keg(t, 2 * r, 2 * r, h)

    def sack(self, t, at_, w, h, stuff=None, seed=1, tie=None, open_=False):
        with t.moved(shift(*at_) @ turn("Z", seed * 1.3)): self.tub(t, w, w * .86, h * .78, .62) if open_ else self.keg(t, w, w * .86, h)

    def tin(self, t, r, h, s=None, label=None, lid=None, open_=None):
        if not open_: self.keg(t, 2.1 * r, 2.1 * r, h * 1.1)
        else:
            self.tub(t, 2.1 * r, 2.1 * r, h * .95, .5); t.sheet([[(p[0] * q, p[1] * q, p[2] + h * .05 * math.sin(2 * k / 6 + q * 6) * q) for k, p in enumerate(self.rim(2.1 * r, 2.1 * r, .92, h * .74, .8))] for q in np.linspace(1, .02, 9)], open_, round_v=True, smooth=80)
            with t.moved(shift(r * 2.1, -.3 * r, r * .88) @ turn("Y", .95)): self.lid(t, 2.1 * r, 2.1 * r, h * .4)
        t.held = ("palm",)

    def cage(self, t, w, d, h, frame=None, bar=None, inside=None, n=9):
        self.tub(t, w, d, h * .16, .5); m = 14
        for k in range(m): a = TAU * (k + .5) / m; x, y = self.plan(a); t.tube(curve([(w * .47 * x, d * .47 * y, h * .12), (w * .50 * x, d * .50 * y, h * .5), (w * .34 * x, d * .34 * y, h * .86), (w * .04 * x, d * .04 * y, h * .99)], 5), np.linspace(w * .011, w * .007, 16), self.trim(), 7)
        with t.moved(shift(0, 0, h * .97)): self.stopper(t, w * .06)
        if inside: inside(h * .10)

    # --- Glass ----------------------------------------------------------------------------------------------------------------------------------------------------
    def facet(self, a, u): return 1.                                       # the cut of its glass
    round_ = 40                                                            # sides of it
    def hold(self, t, r, h): ring(t, r * 1.03, r * .06, self.trim(), (0, 0, h * .12)), ring(t, r * 1.03, r * .06, self.trim(), (0, 0, h * .55))   # what holds it: `r` wide, `h` high

    def bottle(self, t, line, stuff, thick=.18, many=48, skin="glass", smooth=80):
        r, h, low = max(p[0] for p in line), line[-1][1], line[0][1]; inner = [(max(.02, a - thick), z + (thick if k == 0 else 0)) for k, (a, z) in enumerate(line)]; f = lambda a, q, z: (q * self.facet(a, (z - low) / (h - low)) * math.cos(a), q * self.facet(a, (z - low) / (h - low)) * math.sin(a), z); A = np.arange(self.round_) / self.round_ * TAU
        t.sheet([[f(a, q, z) for a in A] for q, z in [(.02, low), *line, *inner[::-1], (.02, low + thick)]], stuff, skin, round_v=True, smooth=30 if self.round_ < 12 else 80)
        if r > .9 and h - low > r * 1.2 and skin == "glass":
            with t.moved(shift(0, 0, low)): self.hold(t, r, h - low); u = np.linspace(.76, 1., 6) * (h - low); w = np.interp(u + low, [q[1] for q in line], [q[0] for q in line]); t.sheet([[f(a, q * k, z) for a in A] for k, q, z in [*[(1.05, q, z) for q, z in zip(w, u)], (.7, w[-1], u[-1]), (.7, w[-1], u[-1] - r * .2)]], self.trim(), round_v=True, smooth=40)

    def flask(self, t, r, h, s, stop=None, band=None, skin="solid", full=None, neck=.3, squash=1., loop=None):
        with t.moved(Matrix.Diagonal((1, squash, 1, 1))):
            if skin == "glass": self.bottle(t, [(r * .7, 0), (r, h * .10), (r, h * .5), (r * .72, h * .68), (r * neck, h * .82), (r * neck, h * .92)], s, r * .07)
            else: self.keg(t, 2 * r, 2 * r, h * .94)
            if full: stuff, k, sk = full; t.turned(curve([[.05, h * .03], [r * .8, h * .08], [r * .88, h * .14], [r * .88, h * min(k, .5)], [.05, h * min(k, .5) + .02]], 3), stuff, 32, sk)
        if skin == "glass":
            with t.moved(shift(0, 0, h * .90)): self.stopper(t, r * neck * 1.3)
        t.held = ("palm",) if h < 14 else ("stem", h * .5)

    def vial(self, t, liquid, glow=None, cap=None, r=1.1, h=8., foot=None): t.glow = glow or t.glow; self.flask(t, r * 1.15, h, plain("#eeeeee", .04), skin="glass", full=(liquid, .5, "glow" if glow else "solid"), neck=.42); t.held = ("palm",)
    def cork(self, t, at_, r, high, stuff=None):
        with t.moved(shift(*at_)): self.stopper(t, r * 1.15)

    # --- What one reads -------------------------------------------------------------------------------------------------------------------------------------------
    def leaf_(self, v): return 1.                                          # how wide a page is, from its foot (-1) to its head (1)
    curls = .4
    def page(self, up=1): return signs(up=up)
    def ink(self): return self.light()

    def sheet_map(self, t, w, d, p=None, marks=(), curl=.5, seed=1, edge=None):
        hi = lambda x, y: .15 + self.curls * w * .05 * ((x / (w / 2)) ** 2 + .4 * (y / (d / 2)) ** 2); wide = lambda y: self.leaf_(y / (d / 2)); X, Y = np.linspace(-1, 1, 30), np.linspace(-.999, .999, 34); lights.quiet = bool(marks); s = self.page(); lights.quiet = False; L = [[(u * w / 2 * wide(v * d / 2), v * d / 2, hi(u * w / 2, v * d / 2)) for v in Y] for u in X]; h = max(.12, w * .009)
        t.sheet([[*[(x, y, z + h) for x, y, z in r], *[(x, y, z) for x, y, z in r[::-1]]] for r in L], s, round_v=True, smooth=50, flip=True); E = [r[0] for r in L] + L[-1] + [r[-1] for r in L[::-1]] + L[0][::-1]; t.tube([(x, y, z + h / 2) for x, y, z in E[::2]], h * .85, self.trim(), 7, closed=True)
        for _, k, pts, closed in marks: P = [(x * .84 * wide(y * .84 * d / 2) * w / 2, y * .84 * d / 2) for x, y in pts]; t.tube([(x, y, hi(x, y) + h * 1.15) for x, y in P], max(k, w * .003), self.ink(), 5, "glow" if closed == "lit" else "solid", closed=closed is True)
        t.held = ("page",)


    def book(self, t, w, d, h, cover=None, pages=None, clasp=None):
        """Plates on one spine, the topmost a little open."""
        n = max(3, min(6, int(h / (w * .06)))); each = h / n
        for k in range(n):
            with t.moved(shift(-w / 2, 0, k * each) @ turn("Z", (k - n / 2) * .035) @ turn("Y", -.10 if k == n - 1 else 0.) @ shift(w / 2, 0, 0)): self.plate(t, w, d, each * .62, k == n - 1)
        [rod(t, (x := -w / 2 * self.leaf_(y / d * 2) + w * .07, y, 0), (x, y, h * 1.10), w * .03, self.trim()) for y in (-d * .24, d * .24)]; t.held = ("page",)

    def plate(self, t, w, d, h, top): L = [(q * w / 2 * self.leaf_(v), v * d / 2) for q in (1, -1) for v in np.linspace(-.99, .99, 16)[::q]]; t.plate(L, h, self.page() if top else self.body(), bevel=h * .2)

    # --- Rolls and reels ------------------------------------------------------------------------------------------------------------------------------------------
    def disc(self, r): return flat(r, 40)
    def reel(self, t, r, w, side=None, wire=None, core=None, wood_=False):
        n = 14; c = shift(0, 0, r) @ turn("X", math.pi / 2)
        with t.moved(c): [at(t, (0, 0, z), lambda: t.plate(self.disc(r), w * .09, self.body(), [flat(r * .16, 18)], w * .02)) for z in (-w / 2, w / 2)]; t.turned([[r * .2, -w * .46], [r * .7, -w * .46], *[[r * (.72 + (.02 if k % 2 else 0)), -w * .46 + k * w * .92 / (2 * n)] for k in range(1, 2 * n)], [r * .7, w * .46], [r * .2, w * .46]], wire, 56, smooth=80); [ring(t, r * .22, r * .05, self.trim(), (0, 0, q * w * .55), many=30, sides=7) for q in (-1, 1)]
        t.tube(curve([(r * .7, -w * .2, r), (r * 1.05, -w * .4, r * .5), (r * 1.3, -w * .6, .3), (r * 1.7, -w * .5, .3)], 7), w * .03, wire, 6)

    def roll(self, t, long, r, s, core=None):
        """A roll of something soft or bendable along x, with a stopper of its people at both ends."""
        earth.roll(t, long, r, s, self.trim())
        for q in (-1, 1):
            with t.moved(shift(q * long / 2, 0, r) @ turn("Y", q * math.pi / 2)): self.stopper(t, r * .5)

    # --- To carry ---------------------------------------------------------------------------------------------------------------------------------------------------
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None): raise NotImplementedError
    def key(self, t, s=None, bow="ring", long=9., teeth=(), second=None, r=.3, z=.6, both=False): raise NotImplementedError

    def boots(self, t, s, sole, trim=None, h=24., extra=None):
        earth.boots(t, s, sole, trim, h, extra)
        for q in (-1, 1):
            with t.moved(shift(q * 7.2, 0, 0) @ turn("Z", q * .12)): self.shin(t, h)

    def shin(self, t, h): pass

    # Its own stuffs in place of those of the Earth: name in stuffs.py -> what makes it here.
    def stuffs(self): return {}


# =================================================================================================================================================================
class Hurn(Way):
    """Black iron and lava with fire in its cracks; horns; spikes; copper-gold edges."""
    glow = dict(color="#ffc27a", edge="#ff3a08", bright=3.); glass = "#ffcf9a"; many = 8; lids = .30
    body, trim, inner, seal, soft = lava, forged, horned, forged, lambda: earth.leather("#5a1c14", "#2c0d09"); light = staticmethod(lambda: plain("#ff7a20", .3))
    def plan(self, a): return sgn(math.cos(a + .39), .8), sgn(math.sin(a + .39), .8)
    def wall(self): return [(.80, 0), (1.0, .16), (1.0, .30), (.92, .36), (.90, .74), (.99, .82), (.99, 1.)]
    def cover(self): return [(1.03, 0), (1.03, .22), (.80, .42), (.72, .82), (.42, 1.)]
    def horns(self, t, w, d, h, k=1.):
        for x in (-1, 1):
            for y in (-1, 1): t.tube(curve([(x * w * .34, y * d * .34, h * .10), (x * w * .43, y * d * .43, h * .50), (x * w * .44, y * d * .44, h * .94), (x * w * .33, y * d * .34, h * 1.16 * k)], 6), np.linspace(min(w, d) * .050, min(w, d) * .006, 19), horned(), 9)
    def dress(self, t, w, d, h, open_):
        self.horns(t, w, d, h, 1.06 if open_ else 1.); t.sheet([self.rim(w, d, k, h * u) for k, u in ((1.0, .80), (1.06, .82), (1.06, .96), (1.0, 1.))], forged(.5), round_v=True, smooth=30)
        with t.moved(shift(0, -d * .50, h * .55) @ turn("X", math.pi / 2)): self.brand(t, min(w * .5, h) * .30)
    def brand(self, t, r):
        """A horned door: the sign that stands on what a Hurn has made."""
        t.plate([(-r, -r), (-r * .6, r * .3), (-r * 1.1, r * 1.3), (-r * .3, r * .7), (0, r * .95), (r * .3, r * .7), (r * 1.1, r * 1.3), (r * .6, r * .3), (r, -r), (0, -r * .7)], r * .22, forged(), bevel=r * .05); rod(t, (0, -r * .5, r * .13), (0, r * .5, r * .13), r * .10, self.light(), 6, "glow")
    def crown(self, t, w, d, h): r = min(w, d) * .11; self.stopper(t, r)
    def stopper(self, t, r): t.turned([[.05, 0], [r * 1.1, 0], [r * .8, r * .5], [r * .5, r * .8], [.05, r * .8]], forged(), 8, smooth=25); t.ball((0, 0, r * 1.15), r * .52, self.light(), "glow", 14); [t.tube(curve([(q * r * .5, 0, r * .5), (q * r * 1.25, 0, r * 1.2), (q * r * .9, 0, r * 2.2)], 5), np.linspace(r * .28, r * .04, 11), horned(), 8) for q in (-1, 1)]
    round_ = 8
    def facet(self, a, u): return 1.07
    def hold(self, t, r, h): [t.tube(curve([(r * .5 * math.cos(a), r * .5 * math.sin(a), -h * .01), (r * 1.16 * math.cos(a), r * 1.16 * math.sin(a), h * .10), (r * 1.14 * math.cos(a), r * 1.14 * math.sin(a), h * .42), (r * 1.02 * math.cos(a + .1), r * 1.02 * math.sin(a + .1), h * .66)], 6), np.linspace(r * .15, r * .02, 19), horned(), 8) for a in np.arange(4) / 4 * TAU + .39]; t.turned([[.05, -h * .02], [r * .8, -h * .02], [r * .86, h * .03], [.05, h * .03]], forged(.6), 8)
    def leaf_(self, v): return 1 - .16 * (1 - abs(v)) ** 1. + (.10 if v > .8 else 0)
    curls = .2
    def page(self, up=1): return signs("#1c1a1b", "#ff7a28", 1.5, up, .9, False)
    def ink(self): return plain("#ffa040", .3)
    def disc(self, r): return [((r if k % 2 else r * .84) * math.cos(TAU * k / 16), (r if k % 2 else r * .84) * math.sin(TAU * k / 16)) for k in range(16)]
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None):
        t.glow = self.glow; t.turned([[.05, 0], [r * .8, 0], [r, h * .06], [r * .7, h * .16], [.05, h * .16]], forged(.5), 8, smooth=25); forms.lump(t, (0, 0, h * .44), r * .74, 4, lava(.9), (1, 1, 1.15), .16, 22, facets=6, smooth=25); forms.lump(t, (0, 0, h * .44), r * .70, 4, self.light(), (1, 1, 1.15), .30, 18, "glow", facets=5)
        for a in np.arange(5) / 5 * TAU: t.tube(curve([(r * .7 * math.cos(a), r * .7 * math.sin(a), h * .08), (r * 1.25 * math.cos(a), r * 1.25 * math.sin(a), h * .38), (r * .95 * math.cos(a), r * .95 * math.sin(a), h * .74), (r * .25 * math.cos(a), r * .25 * math.sin(a), h * .92)], 6), np.linspace(r * .15, r * .06, 19), horned(), 8)
        t.turned([[.05, h * .86], [r * .5, h * .84], [r * .34, h * .98], [.05, h]], forged(), 8, smooth=25)
        if handle: t.tube(curve([(-r * .3, 0, h * .94), (-r * 1.0, 0, h * 1.12), (0, 0, h * 1.32), (r * 1.0, 0, h * 1.12), (r * .3, 0, h * .94)], 7), r * .09, forged(), 9); t.held = ("bar", (0, 0, h * 1.32))
    def key(self, t, s=None, bow="horns", long=9., teeth=(), second=None, r=.3, z=.6, both=False):
        b, f = horned(), forged(.4); [t.tube(curve([(0, -.3, z), (q * long * .15, long * .06, z), (q * long * .17, long * .20, z), (q * long * .07, long * .33, z)], 6), np.linspace(r * 1.5, r * .25, 19), b, 9) for q in (-1, 1)]
        with t.moved(shift(0, 0, z)): t.plate([(-r * 1.2, 0), (-r * 1.5, -long * .5), (-r * 3.4, -long * .62), (-r * 1.4, -long * .72), (-r * 2.8, -long * .86), (0, -long), (r * 2.8, -long * .86), (r * 1.4, -long * .72), (r * 3.4, -long * .62), (r * 1.5, -long * .5), (r * 1.2, 0)], r * 1.5, f, bevel=r * .25); rod(t, (0, -long * .12, r * .8), (0, -long * .8, r * .8), r * .35, self.light(), 6, "glow")
        t.glow = self.glow; t.held = ("hung", (0, long * .2, z))
    def shin(self, t, h): [t.tube(curve([(x, -2.6 + abs(x) * .2, h * u), (x * 1.1, -5.6 + abs(x) * .3, h * (u + .06)), (x * 1.1, -6.6, h * (u + .16))], 4), np.linspace(1.1, .12, 9), horned(), 8) for u in (.42, .66) for x in (-2.2, 0, 2.2)]; t.tube([(4.6 * math.cos(a), 4.6 * math.sin(a) + 1.5, h * .97) for a in np.arange(24) / 24 * TAU], .7, forged(.4), 8, closed=True)
    def stuffs(self): return dict(wood=lambda *a, **k: horned(), sacking=lambda *a, **k: self.soft(), iron=lambda *a, **k: forged(), rusty=lambda *a, **k: forged(.4), black_iron=lambda *a, **k: forged(), brass=lambda *a, **k: metal("#8a5a2a", "#b98444", "#f0c884", "#1e0e06", "#3a1a10", .3, .26, .2), paper=lambda *a, **k: signs("#1c1a1b", "#ff7a28", 1.5, 1, .9, False), silver=lambda *a, **k: forged(), cord=lambda *a, **k: horned())


# =================================================================================================================================================================
class Ordin(Way):
    """Black that mirrors, exact, split by a line of cold light. Nothing decorates."""
    glow = dict(color="#ffffff", edge="#b8d4f0", bright=2.6); glass = "#e8f2fa"; many = 4; lids = .5; cut = .10
    body, trim, inner, seal, soft = (lambda: night(5.5, 2, .022, .42)), exact, (lambda: exact("#8a9197", "#a2a9ae")), night, (lambda: earth.cloth("#70757a", "#8b9095", 9)); light = staticmethod(lambda: plain("#f0f6ff", .2))
    def rim(self, w, d, k, z, u=1.): c = min(w, d) * .5 * k * self.cut; x, y = w / 2 * k, d / 2 * k; return [(x - c, -y, z), (x, -y + c, z), (x, y - c, z), (x - c, y, z), (-x + c, y, z), (-x, y - c, z), (-x, -y + c, z), (-x + c, -y, z)]
    def plan(self, a): m = max(abs(math.cos(a)), abs(math.sin(a))); return math.cos(a) / m, math.sin(a) / m
    def wall(self): return [(.94, 0), (.94, .05), (1., .05), (1., 1.)]
    def cover(self): return [(1., 0), (1., .93), (.985, 1.)]
    def line(self, t, w, d, z, h): t.sheet([self.rim(w, d, .985, z), self.rim(w, d, .985, z + h)], self.light(), "glow", round_v=True, smooth=20)
    def dress(self, t, w, d, h, open_):
        e = max(.10, h * .018)
        if open_: t.sheet([self.rim(w, d, 1.004, h * .78), self.rim(w, d, 1.004, h * .78 + e)], self.light(), "glow", round_v=True, smooth=20)
    def keg(self, t, w, d, h): low = h * .60; e = max(.12, h * .022); self.tub(t, w, d, low - e, dress=False); self.line(t, w, d, low - e, 2 * e); at(t, (0, 0, low + e), lambda: self.lid(t, w, d, h - low - e, False)); at(t, (w * .30, 0, h), lambda: box(t, (0, 0, -.01), (w * .012 + .05, d * .7, .04), self.light(), .005, "glow"))
    def stopper(self, t, r): box(t, (0, 0, 0), (r * 1.8, r * 1.8, r * .75), exact(), r * .06); box(t, (0, 0, r * .75), (r * 1.66, r * 1.66, r * .14), self.light(), .01, "glow"); box(t, (0, 0, r * .89), (r * 1.8, r * 1.8, r * .9), night(), r * .06)
    round_ = 4
    def facet(self, a, u): return 1.30
    def bottle(self, t, line, stuff, thick=.18, many=48, skin="glass", smooth=80):
        with t.moved(turn("Z", math.pi / 4)): super().bottle(t, line, stuff, thick, many, skin, smooth)
    def hold(self, t, r, h):
        with t.moved(turn("Z", -math.pi / 4)):
            for z, k in ((-h * .01, .06), (h * .58, .03)): t.sheet([[(x * r * q, y * r * q, z + e) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for q, e in ((.94, 0), (1.02, 0), (1.02, h * k), (.94, h * k), (.94, 0))], exact(), round_v=True, smooth=20)
            [rod(t, (x * r * .98, y * r * .98, 0), (x * r * .98, y * r * .98, h * .6), r * .06, night(), 4) for x in (-1, 1) for y in (-1, 1)]
    curls = 0.
    def page(self, up=1): return signs(up=up)
    def ink(self): return plain("#eef6ff", .2)
    def disc(self, r): return [(r * x, r * y) for x, y in ((-.4, -1), (.4, -1), (1, -.4), (1, .4), (.4, 1), (-.4, 1), (-1, .4), (-1, -.4))]
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None): t.glow = self.glow; [box(t, (q * r * .42, 0, 0), (r * .72, r * .9, h), night(6., 1, .025, .4), .1) for q in (-1, 1)]; box(t, (0, 0, h * .05), (r * .10, r * .7, h * .9), self.light(), .02, "glow"); t.held = ("stem", h * .3)
    def key(self, t, s=None, bow="disc", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.glow = self.glow; box(t, (0, 0, 0), (long * .28, long, r * 1.2), night(3., 1, .025, .5), .04); box(t, (0, -long * .1, r * 1.2), (r * .22, long * .7, .04), self.light(), .01, "glow"); t.held = ("palm",)
    def shin(self, t, h): box(t, (0, -4.4, h * .32), (4.4, 1.0, h * .55), night(5., 2, .03, .5), .2)
    def stuffs(self): return dict(wood=lambda *a, **k: exact(), sacking=lambda *a, **k: self.soft(), iron=lambda *a, **k: exact(), rusty=lambda *a, **k: exact(), black_iron=lambda *a, **k: night(), brass=lambda *a, **k: exact("#8d9499", "#a9b0b5"), paper=lambda *a, **k: signs(), leather=lambda *a, **k: earth.rubber(), cord=lambda *a, **k: night())


# =================================================================================================================================================================
class Ouranth(Way):
    """Petals of mother of pearl, threads of gold, rings that float, violet crystal."""
    glow = dict(color="#fff2d8", edge="#c88cff", bright=2.4); glass = "#f6ecff"; many = 60; lids = .42
    body, trim, inner, seal, soft = petal, ringgold, (lambda: petal(.3)), ringgold, (lambda: earth.cloth("#efe8dc", "#fffdf6", 9, .6, .5)); light = staticmethod(lambda: plain("#ffe8c0", .2))
    def bend(self, a, u): return 1 + .07 * u * math.cos(6 * a) + .03 * math.cos(12 * a)
    def wall(self): return [(.30, 0), (.52, .05), (.86, .30), (1., .62), (.98, .85), (1.05, 1.)]
    def cover(self): return [(1.0, 0), (.94, .25), (.62, .62), (.24, .88), (.03, 1.)]
    skin = "pearl"
    def petals(self, t, w, d, h, n=6, lean=1.12, tip=1.22, width=.62, z0=.0, phase=0., edge=True):
        """Pointed leaves of pearl round a body, each with a thread of gold along its edge."""
        for a in np.arange(n) / n * TAU + phase:
            far = lambda u: (.34 + .62 * math.sin(min(1, u * 1.5) * math.pi / 2)) * (1 - .10 * math.sin(math.pi * u)) * (1 + (lean - 1) * max(0, (u - .5) / .5) ** 1.6 * 2.2); half = lambda u: width * 1.25 * math.sin(math.pi * min(.999, u * .90 + .10)) ** .75 * (1 - .25 * u)
            P = [[(w / 2 * (far(u) + .05 * (1 - v * v)) * math.cos(a + v * half(u)), d / 2 * (far(u) + .05 * (1 - v * v)) * math.sin(a + v * half(u)), h * (z0 + (tip - z0) * u) + .03 * h * v * v * u) for v in np.linspace(-1, 1, 9)] for u in np.linspace(0, 1, 13)]
            t.sheet(solid(P, max(.07, (w + d) * .006)), petal(), "pearl", round_v=True, smooth=85)
            if edge: t.tube([q[0] for q in P] + [q[-1] for q in P[::-1]], max(.04, (w + d) * .0045), ringgold(), 5)
    def halo(self, t, r, z, tilt=.16, thick=None, seed=0):
        with t.moved(shift(0, 0, z) @ turn("Z", seed) @ turn("X", tilt)): ring(t, r, thick or max(.05, r * .014), ringgold(), many=72, sides=8); a = 1.1; t.ball((r * math.cos(a), r * math.sin(a), 0), max(.12, r * .035), ringgold(), many=12)
    def dress(self, t, w, d, h, open_): self.petals(t, w * 1.12, d * 1.12, h, 5, 1.16 if open_ else .92, 1.34 if open_ else 1.42); self.halo(t, max(w, d) * .64, h * .62, .20)
    def crown(self, t, w, d, h): self.stopper(t, min(w, d) * .075)
    def stopper(self, t, r): forms.gem(t, (0, 0, r * .2), r * .62, r * 2.6, 6, violet_crystal(), foot=1.); t.turned(curve([[r * .5, 0], [r * .95, r * .2], [r * .7, r * .7]], 4), ringgold(), 24); self.halo(t, r * 1.5, r * 1.5, .3)
    def facet(self, a, u): return 1.04 + .05 * math.cos(5 * a + u * 3.2)
    def hold(self, t, r, h): self.petals(t, r * 2.5, r * 2.5, h * .5, 5, 1.05, 1.0, .5, -.02); self.halo(t, r * 1.45, h * .62, .22)
    def leaf_(self, v): return max(.05, math.cos(v * 1.45)) ** .62
    curls = 1.
    def page(self, up=1): s = petal(1.); return s
    def ink(self): return plain("#c8902c", .2, .8)
    def disc(self, r): return [(r * (1 + .10 * math.cos(6 * a)) * .92 * math.cos(a), r * (1 + .10 * math.cos(6 * a)) * .92 * math.sin(a)) for a in np.arange(60) / 60 * TAU]
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None): t.glow = self.glow; t.ball((0, 0, h * .44), r * .62, self.light(), "glow", 34); self.petals(t, r * 2.5, r * 2.5, h * .8, 5, .55, 1.12, .46, .0); self.halo(t, r * 1.55, h * .44, .24); self.halo(t, r * 1.35, h * .5, -.5, seed=1.); t.held = ("stem", h * .08)
    def key(self, t, s=None, bow="leaf", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.glow = self.glow; t.sheet([[(1.0 * long * .13 * math.sin(math.pi * min(1, u * 1.02)) ** .8 * math.cos(b), -long * .75 + long * u, z + long * .035 * math.sin(math.pi * u) * math.sin(b)) for b in np.arange(20) / 20 * TAU] for u in np.linspace(.004, .98, 30)], petal(), round_v=True, smooth=85); [at(t, (0, long * y, z), lambda: ring(t, long * k, long * .010, ringgold(), many=48, sides=8), (0, 1, .25)) for y, k in ((.05, .19), (-.18, .16))]; t.held = ("palm",)
    def stuffs(self): return dict(wood=lambda *a, **k: petal(.5), sacking=lambda *a, **k: self.soft(), iron=lambda *a, **k: ringgold(), rusty=lambda *a, **k: ringgold(), black_iron=lambda *a, **k: ringgold(), brass=lambda *a, **k: ringgold(), old_gold=lambda *a, **k: ringgold(), glaze=lambda *a, **k: petal(.4), nacre=lambda *a, **k: petal(), leather=lambda *a, **k: petal(.3), cord=lambda *a, **k: ringgold(), paper=lambda *a, **k: petal(1.2))


# =================================================================================================================================================================
class Liss(Way):
    """White like the domes over their sea, on thin legs; a slit of turquoise light, a line of soft gold, everything round."""
    glow = dict(color="#d8fffa", edge="#1fc4c8", bright=2.4); glass = "#d6f6f4"; many = 48; lids = .50
    body, trim, inner, seal, soft = foam, tide_gold, (lambda: earth.nacre()), lagoon, (lambda: earth.cloth("#3a8f98", "#7cc4c4", 9, .6, .5)); light = staticmethod(lambda: plain("#9ff4ee", .15))
    def plan(self, a): return sgn(math.cos(a), .78), sgn(math.sin(a), .78)
    def wall(self): return [(.44, .10), (.72, .16), (.93, .36), (1., .66), (.99, 1.)]
    def cover(self): return [(1.0, 0), (.985, .20), (.90, .48), (.68, .76), (.36, .94), (.03, 1.)]
    def legs(self, t, w, d, h): [t.tube(curve([(w * .30 * math.cos(a), d * .30 * math.sin(a), h * .26), (w * .37 * math.cos(a), d * .37 * math.sin(a), h * .10), (w * .39 * math.cos(a), d * .39 * math.sin(a), 0)], 4), np.linspace(min(w, d) * .020, min(w, d) * .010, 9), tide_gold(), 7) for a in np.arange(6) / 6 * TAU + .26]
    def dress(self, t, w, d, h, open_): self.legs(t, w, d, h); m = max(.05, min(w, d) * .012); t.tube(self.rim(w, d, 1.0, h * (.985 if open_ else 1.)), m, tide_gold(), 7, closed=True); t.sheet([self.rim(w, d, 1.004, h * .80), self.rim(w, d, 1.004, h * .80 + max(.1, h * .028))], self.light(), "glow", round_v=True, smooth=50)
    def crown(self, t, w, d, h):   # the opened shell of their towers: a slit of light over the lid
        H = lambda u: h * (float(np.interp(u, [.03, .36, .68, .90, .985, 1.], [1., .94, .76, .48, .20, 0])) - 1); t.sheet([[(w / 2 * u * 1.008, q * d * .035 * (1.1 - abs(u)), H(abs(u)) + h * .008) for q in (-1, 0, 1)] for u in np.linspace(.12, .93, 14)], self.light(), "glow", smooth=80, flip=False); self.stopper(t, min(w, d) * .055)
    def stopper(self, t, r): t.turned(curve([[.05, 0], [r * .8, 0], [r * .5, r * .5], [r * .95, r * 1.1], [r * .80, r * 1.8], [.05, r * 2.2]], 5), foam(), 28); ring(t, r * .56, r * .14, tide_gold(), (0, 0, r * .5), many=26, sides=7)
    def facet(self, a, u): return 1. + .02 * math.cos(8 * a + u * 5)
    def hold(self, t, r, h): t.turned(curve([[.05, -h * .02], [r * .72, -h * .02], [r * .62, h * .02], [r * 1.06, h * .14], [r * 1.10, h * .22], [r * 1.02, h * .22], [r * .98, h * .12], [.05, h * .01]], 5), foam(), 44); ring(t, r * 1.09, r * .035, tide_gold(), (0, 0, h * .22), many=44, sides=7); [t.tube(curve([(r * 1.07 * math.cos(a), r * 1.07 * math.sin(a), h * .22), (r * 1.10 * math.cos(a + .5), r * 1.10 * math.sin(a + .5), h * .5), (r * .98 * math.cos(a + .9), r * .98 * math.sin(a + .9), h * .74)], 6), r * .035, tide_gold(), 6) for a in np.arange(3) / 3 * TAU]
    def leaf_(self, v): return math.sqrt(max(.04, 1 - abs(v) ** 3.2))
    curls = 1.2
    def page(self, up=1): return signs("#eef4f3", "#0f9aa6", 1.4, up, .5, False)
    def ink(self): return plain("#0f8f9c", .2)
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None):
        t.glow = glow or self.glow; t.ball((0, 0, h * .44), r * .50, self.light(), "glow", 30); t.turned(curve([[r * .5, h * .10], [r * .95, h * .26], [r * 1.02, h * .46], [r * .7, h * .72]], 6), plain("#eee", .04), 44, "glass"); t.turned(curve([[.05, 0], [r * .5, 0], [r * .9, h * .08], [r * 1.0, h * .24], [r * .9, h * .24], [r * .4, h * .12], [.05, h * .11]], 5), foam(), 44); t.turned(curve([[r * .74, h * .66], [r * .90, h * .68], [r * .62, h * .84], [r * .2, h * .93], [.05, h * .94]], 5), foam(), 44); [ring(t, r * k, r * .045, tide_gold(), (0, 0, h * z), many=44, sides=7) for k, z in ((1.0, .24), (.90, .68))]
        if handle: t.tube(curve([(-r * .5, 0, h * .84), (-r * 1.1, 0, h * 1.02), (0, 0, h * 1.26), (r * 1.1, 0, h * 1.02), (r * .5, 0, h * .84)], 8), r * .07, tide_gold(), 9); t.held = ("bar", (0, 0, h * 1.26))
        else: t.held = ("stem", h * .12)
    def key(self, t, s=None, bow="ring", long=9., teeth=(), second=None, r=.3, z=.6, both=False):
        t.glow = self.glow; t.tube(curve([(0, 0, z), (long * .02, -long * .3, z), (-long * .02, -long * .65, z), (0, -long, z)], 7), np.linspace(r * 1.5, r * .8, 22), foam(), 14); ring(t, long * .16, r * .8, tide_gold(), (0, long * .16, z), many=40, sides=10); t.ball((0, long * .16, z), long * .07, self.light(), "glow", 20)
        for k, y in enumerate((-.62, -.76, -.90)): t.tube(curve([(0, long * y, z), (long * (.10 - .02 * k), long * (y - .01), z), (long * (.15 - .02 * k), long * (y + .06), z)], 5), np.linspace(r * .7, r * .2, 11), lagoon(), 8)
        t.held = ("hung", (0, long * .16, z))
    def shin(self, t, h): [t.sheet([[((4.75 + u * .8) * math.sin(b) * 1., (-(4.75 + u * .8)) * math.cos(b) + 1.5, h * (z0 + .20 * u)) for b in np.linspace(-1.0, 1.0, 16)] for u in np.linspace(0, 1, 6)], foam(), smooth=80, flip=True) for z0 in (.36, .58)]
    def stuffs(self): return dict(wood=lambda *a, **k: foam(), sacking=lambda *a, **k: self.soft(), brass=lambda *a, **k: tide_gold(), old_gold=lambda *a, **k: tide_gold(), iron=lambda *a, **k: earth.silver(), rusty=lambda *a, **k: tide_gold(), black_iron=lambda *a, **k: earth.silver(), paper=lambda *a, **k: self.page(k.get("up", 1)), glaze=lambda *a, **k: lagoon(.35), cord=lambda *a, **k: earth.cloth("#c8dcd8", "#eef6f2", 9, .5, .6))


# =================================================================================================================================================================
class Green(Way):
    """Nothing is built: it is asked to grow that way. Bark and roots, leaves for lids, sap that shines."""
    glow = dict(color="#eaffc8", edge="#5ad02a", bright=2.2); glass = "#dcf6c0"; many = 50; lids = .42
    body, trim, inner, seal, soft = grown, (lambda: grown(.9, .5)), (lambda: grown(.2, .4)), leafskin, leafskin; light = staticmethod(lambda: plain("#d8ff9a", .2))
    def bend(self, a, u): return 1 + .045 * math.sin(5 * a + u * 1.6) + .02 * math.sin(11 * a - u * 3)
    def wall(self): return [(.62, 0), (.80, .06), (1.0, .34), (.99, .62), (.88, .86), (.93, 1.)]
    def cover(self): return [(.96, 0), (.90, .22), (.62, .60), (.22, .88), (.03, 1.)]
    def roots(self, t, w, d, h, n=7):
        g = random.Random(int(w * 7)); [(lambda a, b: t.tube(curve([(w * .44 * math.cos(a), d * .44 * math.sin(a), h * .62), (w * .52 * math.cos(a + b * .4), d * .52 * math.sin(a + b * .4), h * .28), (w * .47 * math.cos(a + b), d * .47 * math.sin(a + b), h * .03), (w * .60 * math.cos(a + b * 1.4), d * .60 * math.sin(a + b * 1.4), h * .02)], 5), np.linspace(min(w, d) * .018, min(w, d) * .030, 16)[::-1] * .9, grown(.8, .6), 7))(k / n * TAU + g.uniform(-.2, .2), g.uniform(-.5, .5)) for k in range(n)]
    def leaves(self, t, w, d, h, z, n=5, up=.35, k=1., phase=0.):
        for a in np.arange(n) / n * TAU + phase: P = [[(w / 2 * k * (.30 + .85 * u) * math.cos(a + v * .62 * math.sin(math.pi * min(.999, u * .9 + .08)) ** .8), d / 2 * k * (.30 + .85 * u) * math.sin(a + v * .62 * math.sin(math.pi * min(.999, u * .9 + .08)) ** .8), z + h * (up * math.sin(u * 2.2) + .10 * v * v * u - .10 * u * u)) for v in np.linspace(-1, 1, 7)] for u in np.linspace(0, 1, 9)]; e = max(.06, w * .008); t.sheet([[*q, *[(x, y, c - e) for x, y, c in q[::-1]]] for q in P], leafskin(), round_v=True, smooth=80)
    def dress(self, t, w, d, h, open_):
        self.roots(t, w, d, h)
        if open_: self.leaves(t, w * 1.02, d * 1.02, h * .5, h * .72, 5, .55, 1.0, .3)
    def crown(self, t, w, d, h): self.leaves(t, w * .98, d * .98, h * 1.0, -h * .62, 5, .66, .92); self.stopper(t, min(w, d) * .07)
    def stopper(self, t, r): t.ball((0, 0, r * 1.2), r * .75, self.light(), "glow", 16, (1, 1, 1.3)); [t.tube(curve([(r * .3 * math.cos(a), r * .3 * math.sin(a), 0), (r * 1.1 * math.cos(a), r * 1.1 * math.sin(a), r * .9), (r * .5 * math.cos(a + .4), r * .5 * math.sin(a + .4), r * 2.3)], 5), np.linspace(r * .4, r * .05, 11), leafskin(), 8, flat=.5) for a in np.arange(4) / 4 * TAU]; t.ball((0, 0, 0), r * .6, grown(), many=12)
    def facet(self, a, u): return 1. + .05 * math.sin(5 * a + u * 2.4)
    def hold(self, t, r, h): self.roots(t, r * 2.3, r * 2.3, h * .95, 5); t.turned([[.05, -h * .02], [r * .8, -h * .02], [r * .9, h * .03], [.05, h * .04]], grown(), 30)
    def leaf_(self, v): return max(.05, math.cos(v * 1.42)) ** .75
    curls = 1.3
    def page(self, up=1): return leafskin("#2f6a34", "#7cae4a")
    def ink(self): return plain("#f0ffc0", .3)
    def disc(self, r): return [(r * (.94 + .06 * math.cos(5 * a)) * math.cos(a), r * (.94 + .06 * math.cos(5 * a)) * math.sin(a)) for a in np.arange(50) / 50 * TAU]
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None):
        t.glow = self.glow; t.ball((0, 0, h * .42), r * .72, self.light(), "glow", 30, (1, 1, 1.25)); self.leaves(t, r * 3.0, r * 3.0, h * .9, h * .10, 5, .95, .62); [t.tube(curve([(r * .2 * math.cos(a), r * .2 * math.sin(a), 0), (r * 1.1 * math.cos(a), r * 1.1 * math.sin(a), h * .26), (r * .95 * math.cos(a + .5), r * .95 * math.sin(a + .5), h * .62), (r * .12 * math.cos(a + 1.), r * .12 * math.sin(a + 1.), h * .92)], 6), np.linspace(r * .14, r * .07, 19), grown(.9), 8) for a in np.arange(5) / 5 * TAU]
        t.tube(curve([(0, 0, h * .9), (r * .5, 0, h * 1.12), (-r * .3, 0, h * 1.34), (-r * .9, 0, h * 1.16)], 7), np.linspace(r * .15, r * .05, 22), grown(.9), 9); t.held = ("bar", (0, 0, h * 1.28))
    def key(self, t, s=None, bow="leaf", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.glow = self.glow; t.tube(curve([(0, long * .2, z), (long * .03, -long * .3, z), (-long * .03, -long * .7, z), (0, -long, z)], 8), np.linspace(r * 1.4, r * .6, 25), grown(.9), 10); [t.tube(curve([(0, -long * y, z), (long * .10 * q, -long * (y + .02), z), (long * .16 * q, -long * (y - .05), z)], 4), np.linspace(r * .8, r * .15, 9), grown(.9), 7) for y, q in ((.62, 1), (.74, -1), (.86, 1), (.94, -1))]; at(t, (0, long * .2, z), lambda: self.leaves(t, long * .5, long * .5, long * .05, 0, 3, .4, 1., .5)); t.ball((0, long * .2, z + r), r * 1.4, self.light(), "glow", 14); t.held = ("palm",)
    def shin(self, t, h): [t.tube(curve([(4.6 * math.cos(a), 4.6 * math.sin(a) + 1.5, h * .25), (5.0 * math.cos(a + .5), 5.0 * math.sin(a + .5) + 1.5, h * .6), (5.0 * math.cos(a + 1.), 5.0 * math.sin(a + 1.) + 1.5, h * 1.0)], 6), np.linspace(.45, .2, 13), grown(.9), 7) for a in np.arange(5) / 5 * TAU]
    def stuffs(self): return dict(wood=lambda *a, **k: grown(), sacking=lambda *a, **k: leafskin(), cord=lambda *a, **k: grown(.3, .2), silver=lambda *a, **k: earth.old_gold(), brass=lambda *a, **k: earth.old_gold(), iron=lambda *a, **k: grown(.9), paper=lambda *a, **k: self.page(), glaze=lambda *a, **k: earth.grains("#6f8f3a", "#a4c25a", 1.4, .35), leather=lambda *a, **k: leafskin("#2a4a24", "#5a7a34"))


# =================================================================================================================================================================
class Violet(Way):
    """Black, cut sharp, and a violet light along every edge. Made to be carried by night and thrown away."""
    glow = dict(color="#f0d0ff", edge="#8a1cff", bright=2.6); glass = "#dcc8ff"; many = 6; lids = .34
    body, trim, inner, seal, soft = dusk, moonsilver, (lambda: dusk("#5a28d0", .5)), dusk, (lambda: earth.cloth("#1c1630", "#3a2c66", 9, .6, .4)); light = staticmethod(lambda: plain("#d8a0ff", .2))
    def plan(self, a): return math.cos(a) * 1.08, math.sin(a) * 1.12
    def rim(self, w, d, k, z, u=1.): return [(x * w / 2 * k, y * d / 2 * k, z) for x, y in ((-.62, -1), (.62, -1), (1.06, 0), (.62, 1), (-.62, 1), (-1.06, 0))]
    def wall(self): return [(.70, 0), (.80, .12), (1.02, .78), (.94, 1.)]
    def cover(self): return [(.98, 0), (.90, .34), (.46, .92), (.40, 1.)]
    def dress(self, t, w, d, h, open_):
        m = min(w, d)
        for q in (-1, 1): t.add([(q * w * .40, -d * .06, 0), (q * w * .40, d * .06, 0), (q * w * .60, 0, h * .48), (q * w * .53, 0, h * (1.30 if open_ else 1.18)), (q * w * .47, -d * .03, h * .8), (q * w * .47, d * .03, h * .8)], [(0, 2, 1), (0, 4, 2), (1, 2, 5), (4, 3, 2), (5, 2, 3), (4, 5, 3), (0, 1, 5, 4)], dusk(), "solid", 10)
    def crown(self, t, w, d, h): self.stopper(t, min(w, d) * .09)
    def stopper(self, t, r): t.add([(-r, -r * .7, 0), (r, -r * .7, 0), (r, r * .7, 0), (-r, r * .7, 0), (r * .25, 0, r * 2.6), (-r * .2, 0, r * 1.5)], [(3, 2, 1, 0), (0, 1, 4, 5), (2, 3, 5, 4), (1, 2, 4), (3, 0, 5)], dusk(), "solid", 10); rod(t, (-r * .55, -r * .62, r * .5), (r * .35, -r * .5, r * .9), r * .10, self.light(), 5, "glow")
    round_ = 6
    def facet(self, a, u): return 1.12
    def hold(self, t, r, h): t.turned([[.05, -h * .02], [r * 1.0, -h * .02], [r * 1.2, h * .10], [r * 1.13, h * .12], [.05, h * .02]], dusk(), 6, smooth=10); [t.add([(r * 1.10 * math.cos(a - .16), r * 1.10 * math.sin(a - .16), h * .06), (r * 1.10 * math.cos(a + .16), r * 1.10 * math.sin(a + .16), h * .06), (r * 1.36 * math.cos(a), r * 1.36 * math.sin(a), h * .12), (r * 1.05 * math.cos(a), r * 1.05 * math.sin(a), h * .86)], [(0, 1, 2), (0, 2, 3), (1, 3, 2), (0, 3, 1)], dusk(), "solid", 10) for a in np.arange(3) / 3 * TAU + .52]
    def leaf_(self, v): return 1 - .55 * max(0, abs(v) - .35)
    curls = 0.
    def page(self, up=1): return signs("#0c0a16", "#c07aff", 1.3, up, 1., False)
    def ink(self): return plain("#e8c8ff", .2)
    def disc(self, r): return flat(r, 6)
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None): t.glow = self.glow; forms.gem(t, (0, 0, h * .16), r * .42, h * .66, 5, self.light(), "glow", foot=2.); [t.add([(r * .5 * math.cos(a - .5), r * .5 * math.sin(a - .5), 0), (r * .5 * math.cos(a + .5), r * .5 * math.sin(a + .5), 0), (r * 1.25 * math.cos(a), r * 1.25 * math.sin(a), h * .30), (r * .30 * math.cos(a), r * .30 * math.sin(a), h * 1.05), (r * .72 * math.cos(a), r * .72 * math.sin(a), h * .32)], [(0, 1, 2), (0, 2, 3), (1, 3, 2), (0, 3, 4), (1, 4, 3), (0, 4, 1)], dusk(), "solid", 10) for a in np.arange(3) / 3 * TAU + .5]; t.held = ("stem", h * .05)
    def key(self, t, s=None, bow="square", long=9., teeth=(), second=None, r=.3, z=.6, both=False):
        t.glow = self.glow; w = long * .11
        with t.moved(shift(0, 0, z)): t.plate([(-w * .4, long * .34), (w * 1.6, long * .16), (w * .7, 0), (w * .7, -long * .55), (w * 1.7, -long * .62), (w * .7, -long * .72), (w * 1.3, -long * .84), (0, -long), (-w * .7, -long * .7), (-w * .7, 0), (-w * 1.4, long * .10)], r * 1.2, dusk(), [[(-w * .2, long * .14), (w * .5, long * .12), (0, long * .02)]], .03, smooth=10); rod(t, (0, -long * .08, r * .65), (0, -long * .86, r * .65), r * .22, self.light(), 5, "glow")
        t.held = ("palm",)
    def shin(self, t, h): t.add([(-2.6, -2.9, h * .86), (2.6, -2.9, h * .86), (0, -5.9, h * .62), (-1.7, -3.6, h * .34), (1.7, -3.6, h * .34), (0, -4.0, h * 1.12)], [(0, 2, 5), (1, 5, 2), (0, 3, 2), (1, 2, 4), (3, 4, 2)], dusk(), "solid", 10)
    def stuffs(self): return dict(wood=lambda *a, **k: dusk(), sacking=lambda *a, **k: self.soft(), paper=lambda *a, **k: self.page(k.get("up", 1)), iron=lambda *a, **k: moonsilver(), black_iron=lambda *a, **k: dusk(), rusty=lambda *a, **k: moonsilver(), brass=lambda *a, **k: moonsilver(), silver=lambda *a, **k: moonsilver(), cord=lambda *a, **k: earth.leather("#1c1826", "#0c0a14"), leather=lambda *a, **k: earth.leather("#241c3a", "#100c1c"))


# =================================================================================================================================================================
class Kessari(Way):
    """Plates of dark bronze laid like scales, blue enamel domes, orange light through small holes."""
    glow = dict(color="#ffe0a0", edge="#ff7a14", bright=2.4); glass = "#ffd08a"; many = 44; lids = .46
    body, trim, inner, seal, soft = bronzescale, lampbronze, lampbronze, enamel, (lambda: earth.cloth("#a8501c", "#d07a30", 6)); light = staticmethod(lambda: plain("#ffb040", .2))
    def wall(self): return [(.66, 0), (.72, .05), (.62, .10), (.92, .34), (1., .58), (.94, .86), (1.02, 1.)]
    def cover(self): return [(1.03, 0), (1.03, .08), (1.06, .30), (.92, .56), (.50, .80), (.14, .92), (.03, 1.)]
    def dress(self, t, w, d, h, open_): [t.tube(self.rim(w, d, k, h * z), min(w, d) * .018, lampbronze(), 7, closed=True) for k, z in ((.69, .04), (1.02, .985))]; [t.ball((w / 2 * .99 * math.cos(a), d / 2 * .99 * math.sin(a), h * .915), min(w, d) * .022, self.light(), "glow", 10) for a in (np.arange(12) + .5) / 12 * TAU]
    def lid(self, t, w, d, h, crown=True):
        t.sheet([self.rim(w, d, .02, 0), *[self.rim(w, d, k, h * u) for k, u in curve([(a, b, 0) for a, b in self.cover()], 4)[:, :2]]], enamel(), round_v=True, smooth=60); [t.tube([(w / 2 * k * math.cos(a), d / 2 * k * math.sin(a), h * u + .02 * h) for k, u in curve([(p, q, 0) for p, q in self.cover()[1:]], 4)[:, :2]], min(w, d) * .010, lampbronze(), 6) for a in np.arange(8) / 8 * TAU]
        if crown:
            with t.moved(shift(0, 0, h * .97)): self.stopper(t, min(w, d) * .07)
    def stopper(self, t, r): t.turned(curve([[.05, 0], [r * .9, 0], [r * .5, r * .4], [r * .85, r * 1.0], [r * .3, r * 1.7], [.05, r * 2.8]], 5), lampbronze(), 26); ring(t, r * .55, r * .12, enamel(), (0, 0, r * .42), many=24, sides=7)
    def facet(self, a, u): return 1. + .03 * math.cos(10 * a)
    def hold(self, t, r, h): t.turned(curve([[.05, -h * .02], [r * .8, -h * .02], [r * .74, h * .03], [r * 1.05, h * .16], [r * 1.10, h * .34], [r * 1.02, h * .34], [r * .98, h * .16], [.05, h * .03]], 4), bronzescale(1.4), 44); ring(t, r * 1.09, r * .045, lampbronze(), (0, 0, h * .34), many=44, sides=7); [t.ball((r * 1.10 * math.cos(a), r * 1.10 * math.sin(a), h * .28), r * .06, self.light(), "glow", 9) for a in np.arange(8) / 8 * TAU]
    def leaf_(self, v): return .80 + .20 * abs(math.cos(v * math.pi * 2.5)) ** .6
    curls = .7
    def page(self, up=1): return signs("#3a2412", "#ffb858", 1.35, up, .35, False)
    def ink(self): return plain("#5a9aff", .15)
    def disc(self, r): return [(r * (.93 + .07 * abs(math.cos(4 * a))) * math.cos(a), r * (.93 + .07 * abs(math.cos(4 * a))) * math.sin(a)) for a in np.arange(64) / 64 * TAU]
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None):
        t.glow = self.glow; w = 2 * r; self.tub(t, w * .92, w * .92, h * .34, .8, dress=False); t.ball((0, 0, h * .46), r * .56, self.light(), "glow", 26, (1, 1, 1.1))
        n = 9; [t.tube(curve([(r * .90 * math.cos(a), r * .90 * math.sin(a), h * .32), (r * 1.02 * math.cos(a + .35), r * 1.02 * math.sin(a + .35), h * .46), (r * .92 * math.cos(a + .7), r * .92 * math.sin(a + .7), h * .62)], 5), r * .055, lampbronze(), 6) for a in np.arange(n) / n * TAU]; [t.tube(curve([(r * .90 * math.cos(a), r * .90 * math.sin(a), h * .32), (r * 1.02 * math.cos(a - .35), r * 1.02 * math.sin(a - .35), h * .46), (r * .92 * math.cos(a - .7), r * .92 * math.sin(a - .7), h * .62)], 5), r * .055, lampbronze(), 6) for a in np.arange(n) / n * TAU]
        with t.moved(shift(0, 0, h * .61)): self.lid(t, w * .96, w * .96, h * .34)
        if handle: ring(t, r * .5, r * .07, lampbronze(), (0, 0, h * .98 + r * .5), (0, 1, 0), 36, 8); t.held = ("bar", (0, 0, h * .98 + r))
        else: t.held = ("stem", h * .06)
    def key(self, t, s=None, bow="ring", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.tube(curve([(0, 0, z), (0, -long * .5, z), (long * .05, -long * .8, z), (long * .20, -long * .96, z), (long * .28, -long * .84, z)], 7), np.linspace(r * 1.7, r * .35, 29), bronzescale(1.6), 12); at(t, (0, long * .10, z - r), lambda: (t.turned(curve([[.05, 0], [long * .12, r * .4], [long * .12, r * 1.6], [.05, r * 2.4]], 4), enamel(), 30), ring(t, long * .125, r * .3, lampbronze(), (0, 0, r), many=34, sides=7))); [t.ball((r * 1.3 * q, -long * y, z), r * .5, lampbronze(), many=8) for y in (.3, .4, .5) for q in (-1, 1)]; t.held = ("hung", (0, long * .1, z))
    def shin(self, t, h): [t.sheet([[(4.9 * math.sin(b), -4.9 * math.cos(b) + 1.5 - .5 * (1 - q), h * (z0 + .16 * q)) for b in np.linspace(-.9 * math.sqrt(q + .12), .9 * math.sqrt(q + .12), 9)] for q in np.linspace(0, 1, 6)], bronzescale(1.4), smooth=70, flip=True) for z0 in (.34, .48, .62, .76)]
    def stuffs(self): return dict(wood=lambda *a, **k: lampbronze(), brass=lambda *a, **k: lampbronze(), bronze=lambda *a, **k: lampbronze(), copper=lambda *a, **k: metal("#a8542c", "#d07a48", "#ffc89c", "#2c120a", "#3a7a80", .2, .24, .1), iron=lambda *a, **k: lampbronze(), rusty=lambda *a, **k: lampbronze(), black_iron=lambda *a, **k: metal("#2a2320", "#40352f", "#a88a60", "#0c0806", "#2f5a62", .2, .34, .3), sacking=lambda *a, **k: self.soft(), paper=lambda *a, **k: self.page(k.get("up", 1)), glaze=lambda *a, **k: enamel(), leather=lambda *a, **k: earth.scales("#5a3a1e", "#a0713a", 2.2, .32, .1), cord=lambda *a, **k: earth.leather("#8a4a1c", "#4a240c"))


# =================================================================================================================================================================
class Naiun(Way):
    """The deep sea: skins of blue and mauve, fins with ribs, thick glass with a light swimming in it."""
    glow = dict(color="#d0f8ff", edge="#1a7aff", bright=2.4); glass = "#a8d4ff"; many = 46; lids = .52
    body, trim, inner, seal, soft = deepskin, (lambda: deepskin("#2a2466", "#8a5aa8", 3.4, "#7ae8ff", .6)), abyss, abyss, (lambda: deepskin("#16306a", "#6a4a9a", 2.8, "#5ad8ff", .5)); light = staticmethod(lambda: plain("#b0f0ff", .15))
    def bend(self, a, u): return 1 + .05 * u * math.cos(9 * a)
    def wall(self): return [(.36, 0), (.66, .07), (.95, .36), (1., .64), (.93, .88), (.98, 1.)]
    def cover(self): return [(.97, 0), (.96, .26), (.78, .62), (.42, .90), (.03, 1.)]
    def fins(self, t, w, d, h, n=5, long=1., phase=.3, up=1.):
        """Fins with ribs, standing out from a body."""
        for a in np.arange(n) / n * TAU + phase:
            c, s = math.cos(a), math.sin(a); f = lambda u, v: ((w / 2 * (.90 + .42 * long * v * math.sin(math.pi * min(1, u * .85 + .15)) ** .7)) * math.cos(a + .30 * v * math.sin(u * 5 + a)), (d / 2 * (.90 + .42 * long * v * math.sin(math.pi * min(1, u * .85 + .15)) ** .7)) * math.sin(a + .30 * v * math.sin(u * 5 + a)), h * (.06 + (.92 * u + .20 * v * u) * up))
            P = [[f(u, v) for v in np.linspace(0, 1, 6)] for u in np.linspace(0, 1, 17)]; e = np.array([-s, c, 0]) * max(.05, w * .008); t.sheet([[*q, *[tuple(np.array(p) + e) for p in q[::-1]]] for q in P], abyss("#1a3f9a", "#9a5cc0"), round_v=True, smooth=80); [t.tube([f(u, v) for v in np.linspace(0, 1.06, 7)], np.linspace(w * .011, w * .003, 7), deepskin("#2a2466", "#8a5aa8"), 6) for u in np.linspace(.05, 1, 7)]
    def dress(self, t, w, d, h, open_): self.fins(t, w, d, h, 5, .8 if open_ else .65, .3, 1.02)
    def lid(self, t, w, d, h, crown=True):
        """A dome of thick glass, and what lights it swims under it."""
        L = [self.rim(w, d, k, h * u) for k, u in curve([(a, b, 0) for a, b in self.cover()], 3)[:, :2]]; t.sheet(L, plain("#eee", .04), "glass", round_v=True, smooth=85); t.sheet([self.rim(w, d, .95, h * .02), self.rim(w, d, .5, h * .10), self.rim(w, d, .02, h * .14)], abyss(), round_v=True, smooth=80); t.tube(self.rim(w, d, .99, 0), min(w, d) * .030, deepskin(), 8, closed=True); m = min(w, d); t.tube([(m * .22 * math.cos(b) * (1 - b / 12), m * .22 * math.sin(b) * (1 - b / 12), h * (.26 + .05 * b)) for b in np.linspace(0, 7.5, 30)], np.sin(np.linspace(.15, 3.0, 30)) * m * .035 + .02, self.light(), 8, "glow")
        if crown:
            with t.moved(shift(0, 0, h * .97)): self.stopper(t, m * .055)
    def stopper(self, t, r): t.ball((0, 0, r * .7), r * .85, deepskin(), many=18); [t.tube(curve([(0, 0, r * .8), (r * .9 * math.cos(a), r * .9 * math.sin(a), r * 1.7), (r * 1.5 * math.cos(a + .5), r * 1.5 * math.sin(a + .5), r * 2.7)], 5), np.linspace(r * .34, r * .05, 11), abyss("#3a4ab0", "#b070c8"), 8) for a in np.arange(5) / 5 * TAU]; t.ball((0, 0, r * 1.7), r * .34, self.light(), "glow", 10)
    def facet(self, a, u): return 1. + .025 * math.sin(3 * a + u * 7)
    def hold(self, t, r, h): self.fins(t, r * 2.02, r * 2.02, h * .60, 5, .8); t.turned(curve([[.05, -h * .02], [r * .7, -h * .02], [r * 1.04, h * .08], [r * .98, h * .12], [.05, h * .02]], 4), deepskin(), 36)
    def leaf_(self, v): return .72 + .28 * math.cos(v * 1.5) + .05 * math.sin(v * 11)
    curls = 1.4
    def page(self, up=1): return signs("#0e1c4c", "#8af0ff", 1.3, up, .9)
    def ink(self): return plain("#d8a0ff", .2)
    def disc(self, r): return [(r * (.92 + .08 * math.cos(9 * a)) * math.cos(a), r * (.92 + .08 * math.cos(9 * a)) * math.sin(a)) for a in np.arange(72) / 72 * TAU]
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None):
        t.glow = self.glow; t.ball((0, 0, h * .46), r * 1.02, plain("#eee", .04), "glass", 40); t.tube([(r * .5 * math.cos(b) * math.sin(b * .28 + .3), r * .5 * math.sin(b) * math.sin(b * .28 + .3), h * .28 + b * h * .036) for b in np.linspace(0, 9.5, 46)], np.sin(np.linspace(.12, 3.05, 46)) * r * .13 + .02, self.light(), 9, "glow"); self.fins(t, r * 2.06, r * 2.06, h * .46, 6, .7); t.turned(curve([[.05, 0], [r * .5, 0], [r * .9, h * .12], [r * .84, h * .18], [.05, h * .12]], 5), deepskin(), 40); t.turned(curve([[r * .62, h * .72], [r * .7, h * .76], [r * .3, h * .88], [.05, h * .92]], 4), deepskin(), 34)
        t.tube(curve([(0, 0, h * .9), (r * .7, 0, h * 1.06), (0, 0, h * 1.26), (-r * .7, 0, h * 1.08), (-r * .3, 0, h * .98)], 7), np.linspace(r * .12, r * .04, 29), deepskin(), 9); t.held = ("bar", (0, 0, h * 1.26))
    def key(self, t, s=None, bow="ring", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.glow = self.glow; t.tube(curve([(0, 0, z), (long * .04, -long * .35, z), (-long * .03, -long * .7, z), (long * .03, -long, z)], 8), np.linspace(r * 1.6, r * .5, 25), deepskin(), 12); t.ball((0, long * .12, z), long * .13, plain("#eee", .04), "glass", 28); t.ball((0, long * .12, z), long * .05, self.light(), "glow", 14); [t.tube(curve([(0, -long * y, z), (q * long * .12, -long * (y + .03), z + r * .5), (q * long * .19, -long * (y - .07), z + r * .3)], 5), np.linspace(r * .8, r * .1, 11), abyss("#3a4ab0", "#b070c8"), 8, flat=.6) for y, q in ((.55, 1), (.68, -1), (.80, 1), (.92, -1))]; ring(t, long * .135, r * .5, deepskin(), (0, long * .12, z), many=34, sides=8); t.held = ("palm",)
    def shin(self, t, h):
        with t.moved(shift(0, 1.5, h * .28)): self.fins(t, 9.6, 9.6, h * .6, 3, .7, -math.pi / 2 - .9)
    def stuffs(self): return dict(wood=lambda *a, **k: deepskin(), sacking=lambda *a, **k: self.soft(), leather=lambda *a, **k: deepskin("#1a1c50", "#4a3a7a", 3.4, "#5ad8ff", .3), brass=lambda *a, **k: metal("#5a6ab0", "#8a90d0", "#e0e8ff", "#0c1030", "#7a4a9a", .3, .20, .1), silver=lambda *a, **k: metal("#7a8ac0", "#a8b4e0", "#f0f6ff", "#141a40", "#6a4a9a", .2, .18, .1), old_gold=lambda *a, **k: metal("#7a8ac0", "#a8b4e0", "#f0f6ff", "#141a40", "#6a4a9a", .2, .18, .1), iron=lambda *a, **k: deepskin(), rusty=lambda *a, **k: deepskin(), black_iron=lambda *a, **k: deepskin(), paper=lambda *a, **k: self.page(k.get("up", 1)), glaze=lambda *a, **k: abyss(), cord=lambda *a, **k: abyss("#2a2a70", "#5a4a9a"))


# =================================================================================================================================================================
class Velune(Way):
    """Silk they spin themselves, wings for lids and pages, amber lamplight."""
    glow = dict(color="#fff0c8", edge="#ffa03a", bright=2.6); glass = "#ffe6b8"; many = 46; lids = .5
    body, trim, inner, seal, soft = cocoon, dawnchitin, (lambda: earth.cloth("#d8c4e0", "#f0e4f4", 8, .6, .5)), wingskin, (lambda: earth.cloth("#e0d0e8", "#fbf4ec", 8, .6, .6)); light = staticmethod(lambda: plain("#ffd888", .2))
    def bend(self, a, u): return 1 + .02 * math.sin(4 * a + u * 9)
    def wall(self): return [(.30, 0), (.58, .06), (.90, .32), (1., .62), (.93, .90), (.95, 1.)]
    def cover(self): return [(.95, 0), (.92, .22), (.70, .58), (.34, .88), (.03, 1.)]
    fore = [(.10, .42), (.34, .84), (.70, 1.06), (1.02, 1.0), (.98, .70), (.80, .38), (.50, .10), (.22, .0)]; hind = [(.24, .02), (.56, .02), (.80, -.18), (.84, -.46), (.66, -.72), (.40, -.70), (.20, -.44), (.10, -.20)]
    def wing(self, t, at_, long, wide, spin, lift=.5, lower=True):
        """A pair of moth's wings (with `lower`: two pairs), opened back from a point."""
        for q in (-1, 1):
            for low, E in ((0, self.fore), (1, self.hind))[:2 if lower else 1]:
                E = curve([(x, y, 0) for x, y in E], 3); P = np.array([[(q * wide * x * u, long * y * u, lift * long * u * (.50 + .16 * math.sin(k * .4)) - low * long * .03) for k, (x, y, _) in enumerate(E)] for u in np.linspace(.04, 1, 9) ** .9]); n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-9; e = max(.04, long * .010)
                with t.moved(shift(*at_) @ turn("Z", spin)): t.sheet([[*[tuple(p) for p in a + b * e], *[tuple(p) for p in (a - b * e)[::-1]]] for a, b in zip(P, n)], wingskin(), round_v=True, smooth=80); [t.tube([tuple(p) for p in P[:, k]], np.linspace(long * .024, long * .006, 9), dawnchitin(), 6) for k in (0, 5, 10, 15, len(E) - 1)]; t.tube([tuple(p) for p in P[-1]], long * .009, dawnchitin(), 5)
    def dress(self, t, w, d, h, open_):
        f = lambda u: float(np.interp(u, [q[1] for q in self.wall()], [q[0] for q in self.wall()])); [t.tube([(w / 2 * 1.012 * f(u) * self.bend(b0 + u * 1.7, u) * math.cos(b0 + u * 1.7), d / 2 * 1.012 * f(u) * self.bend(b0 + u * 1.7, u) * math.sin(b0 + u * 1.7), h * u) for u in np.linspace(.06, .96, 26)], min(w, d) * .008, dawnchitin(), 5) for b0 in np.arange(6) / 6 * TAU]
        [t.tube(curve([(w * .30 * math.cos(a), d * .30 * math.sin(a), h * .12), (w * .52 * math.cos(a), d * .52 * math.sin(a), h * .10), (w * .50 * math.cos(a), d * .50 * math.sin(a), 0)], 4), np.linspace(min(w, d) * .022, min(w, d) * .010, 9), dawnchitin(), 7) for a in np.arange(4) / 4 * TAU + .78]
        if open_: self.wing(t, (0, d * .40, h * .80), min(w * .42, h * 1.2), min(w * .62, h * 1.7), 0, .45, False)
    def crown(self, t, w, d, h): self.wing(t, (0, -d * .05, -h * .30), d * .52, w * .46, 0, .30); self.stopper(t, min(w, d) * .06)
    def stopper(self, t, r): t.ball((0, 0, r * .8), r * .8, self.light(), "glow", 16, (1, 1, 1.2)); t.turned(curve([[.05, -r * .1], [r * .9, 0], [r * .8, r * .5], [.05, r * .3]], 3), dawnchitin(), 22); [t.tube(curve([(q * r * .3, 0, r * 1.3), (q * r * .9, -r * .2, r * 2.4), (q * r * 1.9, -r * .2, r * 2.9)], 5), np.linspace(r * .16, r * .05, 11), dawnchitin(), 6) for q in (-1, 1)]
    def facet(self, a, u): return 1. + .03 * math.cos(4 * a + u * 4)
    def hold(self, t, r, h): self.wing(t, (0, r * .70, h * .10), h * .34, r * 1.7, 0, 1.5) if h > r * 2.2 else None; t.turned(curve([[.05, -h * .02], [r * .7, -h * .02], [r * 1.05, h * .12], [r * 1.0, h * .20], [.05, h * .02]], 4), cocoon(), 38)
    def leaf_(self, v): return .62 + .38 * math.sin(max(0, (v + 1) * .5) * math.pi * .72 + .35)
    curls = 1.2
    def page(self, up=1): return wingskin()
    def ink(self): return plain("#5a2f4a", .5)
    def disc(self, r): return [(r * (.90 + .10 * abs(math.cos(2 * a))) * math.cos(a), r * (.90 + .10 * abs(math.cos(2 * a))) * math.sin(a)) for a in np.arange(60) / 60 * TAU]
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None):
        t.glow = glow or self.glow; t.ball((0, 0, h * .40), r * .60, self.light(), "glow", 28, (1, 1, 1.3)); [self.wing(t, (0, r * .30, h * .12), h * .30, r * 1.35, s, 1.8, False) for s in (0, math.pi)]; t.turned(curve([[.05, 0], [r * .6, 0], [r * .5, h * .08], [r * .2, h * .14], [.05, h * .14]], 4), dawnchitin(), 30); t.tube(curve([(0, 0, h * .60), (0, 0, h * .84), (r * .5, 0, h * 1.02), (0, 0, h * 1.16), (-r * .45, 0, h * 1.04)], 7), np.linspace(r * .13, r * .05, 29), dawnchitin(), 9); t.held = ("bar", (0, 0, h * 1.16))
    def key(self, t, s=None, bow="moth", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.glow = self.glow; t.tube([(0, y, z) for y in np.linspace(long * .1, -long, 24)], [r * (1.3 + .35 * (k % 2)) * (1 - k * .022) for k in range(24)], dawnchitin(), 12); self.wing(t, (0, long * .02, z), long * .34, long * .34, 0, .18); t.ball((0, long * .12, z), r * 1.7, self.light(), "glow", 14); [t.tube(curve([(0, -long * y, z), (long * .10, -long * y, z), (long * .15, -long * (y - .05), z)], 4), np.linspace(r * .6, r * .15, 9), dawnchitin(), 7) for y in (.7, .82, .94)]; t.held = ("palm",)
    def shin(self, t, h): self.wing(t, (0, -3.2, h * .5), 6., 5., math.pi, .4, False)
    def stuffs(self): return dict(wood=lambda *a, **k: dawnchitin(), sacking=lambda *a, **k: cocoon(), cord=lambda *a, **k: cocoon(), brass=lambda *a, **k: metal("#c89a5a", "#e6c08a", "#fff2cc", "#5a3a2a", "#a07aa0", .25, .22, .1), iron=lambda *a, **k: dawnchitin(), rusty=lambda *a, **k: dawnchitin(), black_iron=lambda *a, **k: dawnchitin(), paper=lambda *a, **k: wingskin(), leather=lambda *a, **k: wingskin("#a08094", "#7a5a78", "#4a2f44"), glaze=lambda *a, **k: wingskin(), wicker=lambda *a, **k: cocoon(), tin_m=lambda *a, **k: dawnchitin())


# =================================================================================================================================================================
class Orrukai(Way):
    """Soldiers for hire: field green plates, straps, dents, and a diamond of blue light on whatever is theirs."""
    glow = dict(color="#d8f4ff", edge="#1a8aff", bright=2.6); glass = "#c8e8ff"; many = 8; lids = .34
    body, trim, inner, seal, soft = fieldplate, (lambda: earth.steel("#4c5257", "#6c7277", .3)), (lambda: earth.rubber()), blueveins, (lambda: earth.cloth("#46542f", "#64744a", 6, .95)); light = staticmethod(lambda: plain("#9ae0ff", .15))
    def rim(self, w, d, k, z, u=1.): c = min(w, d) * .5 * k * .34; x, y = w / 2 * k, d / 2 * k; return [(x - c, -y, z), (x, -y + c, z), (x, y - c, z), (x - c, y, z), (-x + c, y, z), (-x, y - c, z), (-x, -y + c, z), (-x + c, -y, z)]
    def plan(self, a): m = max(abs(math.cos(a)), abs(math.sin(a)), (abs(math.cos(a)) + abs(math.sin(a))) / 1.66); return math.cos(a) / m, math.sin(a) / m
    def wall(self): return [(.90, 0), (.97, .05), (.97, .30), (.92, .35), (.92, .62), (.97, .67), (1.0, 1.)]
    def cover(self): return [(1.03, 0), (1.03, .34), (.90, .86), (.86, 1.)]
    def diamond(self, t, r): t.plate([(0, -r * 1.5), (r, 0), (0, r * 1.5), (-r, 0)], r * .5, self.trim(), bevel=r * .1); at(t, (0, 0, r * .2), lambda: t.turned([[.05, r * .4], [r * .62, r * .1], [r * .62, 0], [.05, 0]], self.light(), 4, "glow", smooth=10))
    def dress(self, t, w, d, h, open_):
        m = min(w, d); [box(t, (x * w * .30, 0, -.0), (m * .12, d * 1.03, h * 1.01), self.soft(), m * .01) for x in (-1, 1)] if not open_ else None; [t.tube(curve([(q * w * .50, -d * .16, h * .74), (q * w * .56, -d * .12, h * .76), (q * w * .56, d * .12, h * .76), (q * w * .50, d * .16, h * .74)], 4), m * .022, self.trim(), 7) for q in (-1, 1)]
        with t.moved(shift(0, -d * .475, h * .49) @ turn("X", math.pi / 2)): self.diamond(t, min(h * .13, w * .09))
    def crown(self, t, w, d, h): m = min(w, d); t.tube(curve([(-w * .18, 0, 0), (-w * .16, 0, m * .10), (w * .16, 0, m * .10), (w * .18, 0, 0)], 4), m * .028, self.trim(), 8); [box(t, (x * w * .30, 0, -h * .02), (m * .12, d * .9, h * .06), self.soft(), .02) for x in (-1, 1)]
    def stopper(self, t, r): t.turned([[.05, 0], [r, 0], [r, r * .9], [r * .8, r * 1.1], [.05, r * 1.1]], self.trim(), 8, smooth=20); t.turned([[.05, r * 1.1], [r * .5, r * 1.1], [r * .4, r * 1.35], [.05, r * 1.4]], self.light(), 4, "glow", smooth=10)
    round_ = 8
    def facet(self, a, u): return 1.05
    def hold(self, t, r, h): [t.turned([[r * 1.0, h * a], [r * 1.16, h * a], [r * 1.16, h * b], [r * 1.0, h * b], [r * 1.0, h * a]], fieldplate(), 8, smooth=20) for a, b in ((-.02, .14), (.56, .66))]; [t.tube([(r * 1.12 * math.cos(a), r * 1.12 * math.sin(a), h * .1), (r * 1.12 * math.cos(a), r * 1.12 * math.sin(a), h * .6)], r * .09, self.trim(), 6) for a in np.arange(4) / 4 * TAU]
    curls = 0.
    def page(self, up=1): return signs("#1c2416", "#7fd4ff", 1.4, up, .9, False)
    def ink(self): return plain("#c8ecff", .2)
    def disc(self, r): return flat(r, 8)
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="flat", foot=None, handle=True, ball=None): t.glow = self.glow; self.tub(t, 2 * r, 2 * r, h * .24, .9, dress=False); t.turned([[r * .5, h * .22], [r * .62, h * .24], [r * .62, h * .72], [r * .5, h * .74]], self.light(), 8, "glow", smooth=20); [rod(t, (r * .86 * math.cos(a), r * .86 * math.sin(a), h * .2), (r * .86 * math.cos(a), r * .86 * math.sin(a), h * .76), r * .09, self.trim(), 7) for a in np.arange(4) / 4 * TAU + .39]; at(t, (0, 0, h * .74), lambda: self.lid(t, 2 * r, 2 * r, h * .2)); t.held = ("bar", (0, 0, h * 1.0))
    def key(self, t, s=None, bow="square", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.glow = self.glow; box(t, (0, long * .1, 0), (long * .34, long * .38, r * 2.4), fieldplate(), .12); box(t, (0, -long * .52, r * .5), (long * .16, long * .9, r * 1.4), self.trim(), .06); [box(t, (0, -long * y, r * 1.85), (long * .12, long * .05, .05), self.light(), .01, "glow") for y in (.3, .45, .6, .75)]; at(t, (0, long * .1, r * 2.4), lambda: self.diamond(t, long * .06)); t.held = ("palm",)
    def shin(self, t, h): box(t, (0, -4.0, h * .36), (6.4, 1.6, h * .5), fieldplate(), .4)
    def stuffs(self): return dict(wood=lambda *a, **k: fieldplate(), sacking=lambda *a, **k: self.soft(), paper=lambda *a, **k: self.page(k.get("up", 1)), iron=lambda *a, **k: self.trim(), rusty=lambda *a, **k: self.trim(), black_iron=lambda *a, **k: self.trim())


# =================================================================================================================================================================
class Ennu(Way):
    """A black drop without a seam in a thin ring that doesn't touch it. Where it opens, there is grey light."""
    glow = dict(color="#ffffff", edge="#9aa6b2", bright=1.9); glass = "#eef2f6"; many = 56; lids = .5
    body, trim, inner, seal, soft = silence_black, (lambda: earth.plain("#8a9097", .28, .4)), (lambda: earth.plain("#a4aab0", .5)), silence_black, (lambda: earth.cloth("#2a2c30", "#45484e", 5, .95)); light = staticmethod(lambda: plain("#e8eef4", .2))
    def plan(self, a): return sgn(math.cos(a), .82), sgn(math.sin(a), .82)
    def wall(self): return [(.42, 0), (.74, .06), (.94, .26), (1., .58), (.985, 1.)]
    def cover(self): return [(.985, 0), (.96, .22), (.84, .54), (.60, .82), (.30, .96), (.03, 1.)]
    def halo(self, t, w, d, z): t.tube(self.rim(w, d, 1.22, z), max(.05, min(w, d) * .010), self.trim(), 9, closed=True)
    def dress(self, t, w, d, h, open_): self.halo(t, w, d, h * (.60 if open_ else .98)); t.sheet([self.rim(w, d, .955, h * .995), self.rim(w, d, .90, h * .985)], self.light(), "glow", round_v=True, smooth=60, flip=True) if open_ else t.sheet([self.rim(w, d, .97, h * .99), self.rim(w, d, .97, h * 1.02)], self.light(), "glow", round_v=True, smooth=60)
    def crown(self, t, w, d, h): pass
    def stopper(self, t, r): t.ball((0, 0, r * 1.05), r * .92, silence_black(), many=26); ring(t, r * 1.3, r * .07, self.trim(), (0, 0, r * 1.05), many=40, sides=7)
    def hold(self, t, r, h): t.turned(curve([[.05, -h * .02], [r * .6, -h * .02], [r * 1.05, h * .12], [r * 1.08, h * .30], [r * 1.02, h * .30], [.05, h * .02]], 5), silence_black(), 46); ring(t, r * 1.36, r * .035, self.trim(), (0, 0, h * .40), many=56, sides=8)
    def leaf_(self, v): return math.sqrt(max(.06, 1 - abs(v) ** 3.6))
    curls = .5
    def page(self, up=1): return signs("#0a0b0d", "#c8d2dc", 1.5, up, .8)
    def ink(self): return plain("#e0e8f0", .3)
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None): t.glow = self.glow; t.ball((0, 0, h * .5), r * .9, silence_black(), many=40); t.tube([(r * .92 * math.cos(a), r * .92 * math.sin(a), h * .5) for a in np.arange(60) / 60 * TAU], r * .05, self.light(), 8, "glow", closed=True); ring(t, r * 1.3, r * .05, self.trim(), (0, 0, h * .5), (.2, 0, 1), 60, 8); t.held = ("palm",)
    def key(self, t, s=None, bow="disc", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.glow = self.glow; t.sheet([[(long * .12 * math.sin(math.pi * min(.999, u)) ** .7 * math.cos(b), -long / 2 + long * u, z + long * .05 * math.sin(math.pi * min(.999, u)) ** .7 * math.sin(b)) for b in np.arange(26) / 26 * TAU] for u in np.linspace(.002, .998, 26)], silence_black(), round_v=True, smooth=85); ring(t, long * .19, long * .010, self.trim(), (0, long * .1, z), (0, 1, .15), 46, 8); t.held = ("palm",)
    def stuffs(self): return dict(wood=lambda *a, **k: silence_black(), sacking=lambda *a, **k: self.soft(), cord=lambda *a, **k: self.trim(), leather=lambda *a, **k: self.soft(), paper=lambda *a, **k: self.page(k.get("up", 1)), glaze=lambda *a, **k: silence_black(), iron=lambda *a, **k: self.trim(), silver=lambda *a, **k: self.trim(), brass=lambda *a, **k: self.trim())


# =================================================================================================================================================================
class Thrum(Way):
    """Grown by the hive: ribs of bone over red flesh, black shell on top, wet."""
    glow = dict(color="#ffb8a8", edge="#e00c08", bright=2.2); glass = "#ffb0a0"; many = 44; lids = .46
    body, trim, inner, seal, soft = rawflesh, oldbone, (lambda: rawflesh(.6)), carapace, (lambda: rawflesh(.2)); light = staticmethod(lambda: plain("#d01810", .1, 0., "#ff5040"))
    def bend(self, a, u): return 1 + .06 * math.sin(6 * a + u * 2) + .03 * math.sin(13 * a - u * 5)
    def wall(self): return [(.40, .05), (.74, .10), (.93, .36), (.96, .66), (.84, .92), (.90, 1.)]
    def cover(self): return [(1.0, 0), (1.06, .16), (.90, .52), (.52, .86), (.03, 1.)]
    def ribs(self, t, w, d, h, n=9, top=1.08):
        for k, a in enumerate(np.arange(n) / n * TAU + .2): j = 1 + .12 * math.sin(k * 2.7); t.tube(curve([(w * .16 * math.cos(a), d * .16 * math.sin(a), h * .02), (w * .50 * math.cos(a), d * .50 * math.sin(a), h * .16), (w * .56 * math.cos(a + .06), d * .56 * math.sin(a + .06), h * .56), (w * .44 * math.cos(a + .12), d * .44 * math.sin(a + .12), h * top * j)], 6), [*np.linspace(min(w, d) * .030, min(w, d) * .036, 7), *np.linspace(min(w, d) * .034, min(w, d) * .005, 12)], oldbone(), 8, flat=.7)
    def dress(self, t, w, d, h, open_): self.ribs(t, w, d, h, 9, 1.22 if open_ else 1.02); [t.tube(curve([(w * .30 * math.cos(a), d * .30 * math.sin(a), h * .14), (w * .60 * math.cos(a), d * .60 * math.sin(a), h * .22), (w * .62 * math.cos(a), d * .62 * math.sin(a), 0)], 4), np.linspace(min(w, d) * .045, min(w, d) * .008, 9), carapace(), 8) for a in np.arange(6) / 6 * TAU + .5]
    def lid(self, t, w, d, h, crown=True): t.sheet([self.rim(w, d, .02, 0), *[[(x * (1 + .05 * math.sin(k * TAU / self.many * 3)), y, z) for k, (x, y, z) in enumerate(self.rim(w, d, k_, h * u))] for k_, u in curve([(a, b, 0) for a, b in self.cover()], 3)[:, :2]]], carapace(), round_v=True, smooth=70); t.tube(curve([(0, -d * .50, h * .16), (0, -d * .26, h * .86), (0, 0, h * 1.06), (0, d * .26, h * .86), (0, d * .50, h * .16)], 6), [min(w, d) * (.022 + .012 * (k % 4 == 0)) for k in range(25)], carapace(), 8); [t.ball((q * w * x, -d * y, h * z), min(w, d) * r, self.light(), "glow", 16) for q in (-1, 1) for x, y, z, r in ((.17, .28, .80, .055), (.29, .22, .68, .038), (.12, .38, .56, .032))]
    def stopper(self, t, r): t.ball((0, 0, r * .6), r, rawflesh(), many=16, squash=(1, 1, .8)); [t.tube(curve([(r * .9 * math.cos(a), r * .9 * math.sin(a), r * .1), (r * 1.2 * math.cos(a), r * 1.2 * math.sin(a), r * 1.0), (r * .25 * math.cos(a), r * .25 * math.sin(a), r * 2.1)], 5), np.linspace(r * .30, r * .04, 11), oldbone(), 8) for a in np.arange(4) / 4 * TAU]
    def facet(self, a, u): return 1. + .05 * math.sin(4 * a + u * 5)
    def hold(self, t, r, h): self.ribs(t, r * 2.1, r * 2.1, h * .80, 6, 1.0); t.turned(curve([[.05, -h * .02], [r * .8, -h * .01], [r * 1.02, h * .10], [r * .96, h * .16], [.05, h * .02]], 4), rawflesh(), 36)
    def leaf_(self, v): return (math.sin(math.pi * min(1, .10 + (v + 1) / 2 * .84)) ** .5) * (1 - .18 * (v + 1) / 2)
    curls = 1.5
    def page(self, up=1): return oldbone()
    def ink(self): return plain("#7a0c08", .3)
    def disc(self, r): return [(r * (.90 + .10 * math.cos(7 * a) ** 3) * math.cos(a), r * (.90 + .10 * math.cos(7 * a) ** 3) * math.sin(a)) for a in np.arange(70) / 70 * TAU]
    def lantern(self, t, m=None, glow=None, glass=None, r=4., h=13., bars_=6, top="dome", foot=None, handle=True, ball=None): t.glow = self.glow; forms.lump(t, (0, 0, h * .42), r * .74, 3, self.light(), (1, 1, 1.25), .10, 30, "glow"); self.ribs(t, r * 2.0, r * 2.0, h * .84, 7, 1.02); at(t, (0, 0, h * .72), lambda: t.sheet([[(r * k * math.cos(a) * (1 + .08 * math.sin(3 * a)), r * k * math.sin(a), h * u) for a in np.arange(40) / 40 * TAU] for k, u in curve([(.9, 0, 0), (.95, .05, 0), (.6, .16, 0), (.05, .22, 0)], 4)[:, :2]], carapace(), round_v=True, smooth=70)); t.tube(curve([(-r * .3, 0, h * .90), (-r * .9, 0, h * 1.06), (0, 0, h * 1.24), (r * .9, 0, h * 1.06), (r * .3, 0, h * .90)], 7), r * .10, oldbone(), 9); t.held = ("bar", (0, 0, h * 1.24))
    def key(self, t, s=None, bow="ring", long=9., teeth=(), second=None, r=.3, z=.6, both=False): t.tube(curve([(0, long * .2, z), (long * .06, -long * .3, z), (0, -long, z)], 9), np.linspace(r * 2.2, r * .3, 19), oldbone(), 12); [t.tube(curve([(0, -long * y, z), (q * long * .14, -long * (y + .06), z)], 4), np.linspace(r * .8, r * .1, 5), carapace(), 7) for y, q in ((.5, 1), (.62, -1), (.74, 1))]; t.held = ("palm",)
    def shin(self, t, h): [t.tube(curve([(x, -2.8, h * (u + .1)), (x * 1.2, -5.6, h * (u + .06)), (x * 1.1, -6.2, h * (u - .08))], 4), np.linspace(1.0, .1, 9), oldbone(), 8) for u in (.46, .70) for x in (-2.4, 0, 2.4)]
    def stuffs(self): return dict(wood=lambda *a, **k: oldbone(), sacking=lambda *a, **k: self.soft(), leather=lambda *a, **k: carapace(.2), cord=lambda *a, **k: rawflesh(.1), paper=lambda *a, **k: oldbone(), iron=lambda *a, **k: carapace(), rusty=lambda *a, **k: carapace(), black_iron=lambda *a, **k: carapace(), brass=lambda *a, **k: oldbone(), silver=lambda *a, **k: oldbone())


WAYS = dict(hurn=Hurn, ordin=Ordin, ouranth=Ouranth, liss=Liss, green=Green, violet=Violet, kessari=Kessari, naiun=Naiun, velune=Velune, orrukai=Orrukai, ennu=Ennu, thrum=Thrum)
FORMS = "crate crate_of case cask drum sack tin cage bottle flask vial cork sheet_map book reel lantern key boots".split()


def wear(people, own):
    """Puts the forms and stuffs of a people in the place of the plain ones: in its file, and in the forms that use each other."""
    way = WAYS[people](); new = {k: getattr(way, k) for k in FORMS}; new["roll"] = way.roll; new.update(way.stuffs())
    for space in (own, vars(forms), vars(kinds)): space.update({k: v for k, v in new.items() if k in space or space is own})
    own["earth"], own["way"] = earth, way; Thing.lit, Thing.clear = way.glow, way.glass; return way
