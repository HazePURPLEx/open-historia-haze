# Open Historia — what the peoples of other stars make their things of (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Each gives one Stuff (shape.py), as stuffs.py does; most of these shine a little out of themselves. The looks follow docs/design/races on try/editor and the peoples' own bodies.
from shape import Stuff as Plain
from stuffs import metal

__all__ = ["lava", "forged", "horned", "night", "exact", "signs", "petal", "ringgold", "violet_crystal", "foam", "tide_gold", "lagoon", "grown", "leafskin", "dusk", "moonsilver", "bronzescale", "enamel", "lampbronze", "deepskin", "abyss", "wingskin", "cocoon", "dawnchitin", "fieldplate", "blueveins", "silence_black", "carapace", "rawflesh", "oldbone"]


class Stuff(Plain):
    """Fits its pattern to how large the thing is: finish() in shape.py tells it. All lengths here are for something as large as a hand."""
    def __init__(self, name): super().__init__(name); g = self.new("ShaderNodeVectorMath", operation="SCALE"); g.name = "fit"; g.inputs["Scale"].default_value = 1.; self.put(g.inputs[0], self.at); self.at = g.outputs[0]

    def fit(self, k):
        for n in self.t.nodes:
            if n.name == "fit": n.inputs["Scale"].default_value = 1 / k
            if n.type == "BEVEL": n.inputs["Radius"].default_value *= k
            if n.type == "AMBIENT_OCCLUSION": n.inputs["Distance"].default_value *= k
        self.deep *= k


def _lines(s, size, wide, bent=1.2, off=0.):   # threads that wander: 1 on the thread
    return s.sum("SUBTRACT", 1., s.step(s.sum("ABSOLUTE", s.sum("SUBTRACT", s.noise(size, 5, .55, bent=bent), .5 + off)), 0., wide))


def _torn(s, size, much):   # cells whose borders wander like torn rock: how far one is from such a border
    n = s.new("ShaderNodeTexNoise"); s.put(n.inputs["Vector"], s.at); n.inputs["Scale"].default_value = size * 1.7; n.inputs["Detail"].default_value = 7.; q = s.new("ShaderNodeVectorMath", operation="SUBTRACT"); s.put(q.inputs[0], n.outputs["Color"]); q.inputs[1].default_value = (.5, .5, .5); k = s.new("ShaderNodeVectorMath", operation="SCALE"); s.put(k.inputs[0], q.outputs[0]); k.inputs["Scale"].default_value = much / size
    v = s.new("ShaderNodeVectorMath", operation="ADD"); s.put(v.inputs[0], s.at); s.put(v.inputs[1], k.outputs[0]); c = s.new("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); s.put(c.inputs["Vector"], v.outputs[0]); c.inputs["Scale"].default_value = size; return c.outputs["Distance"]


def _cracks(s, size, wide): return s.sum("SUBTRACT", 1., s.step(s.cells(size, "Distance", "DISTANCE_TO_EDGE"), 0., wide))


# --- Hurn: cooled lava with fire showing through, black iron, copper-gold edges ---------------------------------------------------------------------------------
def lava(much=.42, size=.42, fire="#ff4a08"):
    s = Stuff("lava"); n = s.noise(1.3, 9, .66); far, fine = _torn(s, size, .55), _torn(s, size * 2.6, .5); where = s.step(s.noise(.30, 4, .55), 1. - much - .08, 1. - much + .14); core = s.sum("MULTIPLY", s.sum("SUBTRACT", 1., s.step(far, .004, .030)), where); thread = s.sum("MULTIPLY", s.sum("SUBTRACT", 1., s.step(fine, 0., .022)), s.sum("MULTIPLY", where, s.step(s.noise(.9, 3), .5, .62))); warm = s.sum("MULTIPLY", s.sum("SUBTRACT", 1., s.step(far, .01, .16)), where); hot = s.sum("MAXIMUM", core, s.sum("MULTIPLY", thread, .55))
    c = s.mix(s.step(n, .3, .7), "#0c0a0a", "#2a2422"); c = s.mix(s.sum("MULTIPLY", s.step(s.edge(.14), .03, .2), .7), c, "#74604e"); c = s.mix(s.sum("MULTIPLY", warm, .45), c, "#3c1006"); c = s.mix(hot, c, "#ff9a3c")
    return s.done(c, s.between(n, .36, .74), 0., s.sum("SUBTRACT", n, s.sum("MULTIPLY", hot, 1.4)), .12).lit(s.sum("ADD", hot, s.sum("MULTIPLY", s.sum("MULTIPLY", warm, warm), .07)), fire, 1.)


def forged(fire=.0):
    """Black iron, hammered; its edges worn to copper gold. `fire`: how much glow sits in its corners."""
    s = Stuff("forged"); dent = s.cells(1.1); w = s.step(s.edge(.12), .02, .14); d = s.step(s.hollow(.9), .15, .6); n = s.noise(2, 7, .6); c = s.mix(n, "#141416", "#303136"); c = s.mix(s.sum("MULTIPLY", w, .85), c, "#b98a4c"); c = s.mix(s.sum("MULTIPLY", d, .6), c, "#070606")
    s.done(c, s.between(w, s.between(n, .32, .52), .20), .92, s.sum("SUBTRACT", s.sum("MULTIPLY", n, .3), s.sum("MULTIPLY", dent, .7)), .05); return s.lit(s.step(s.hollow(.7), .35, .8), "#ff4a0c", fire) if fire else s


def horned(): s = Stuff("horned"); n = s.noise(2.2, 6, .55, stretch=(.5, .5, 3.)); w = s.step(s.edge(.2), .02, .2); c = s.mix(n, "#0d0c0d", "#3a322d"); c = s.mix(s.sum("MULTIPLY", w, .45), c, "#a0896a"); return s.done(c, s.between(n, .24, .46), 0., n, .05)


# --- Ordin: black that mirrors, bare brushed metal, hairlines of cold light ---------------------------------------------------------------------------------------
def night(every=0., axis=2, wide=.035, part=.55, bright=1.):
    """Black, smooth, exact. With `every`: hairlines of white light, so far apart along `axis`, each only on a part of its way."""
    s = Stuff("night"); n = s.noise(3, 4); w = s.step(s.edge(.05), .02, .12); c = s.mix(n, "#0a0b0d", "#15171a"); c = s.mix(s.sum("MULTIPLY", w, .6), c, "#7f868c"); s.done(c, s.between(n, .07, .13), .35, n, .003)
    if not every: return s
    x = s.new("ShaderNodeSeparateXYZ"); s.put(x.inputs[0], s.at); y = s.sum("DIVIDE", x.outputs[axis], every); row = s.sum("FLOOR", y); near = s.sum("ABSOLUTE", s.sum("SUBTRACT", s.sum("FRACT", y), .5)); luck = s.sum("FRACT", s.sum("MULTIPLY", s.sum("SINE", s.sum("MULTIPLY", row, 12.9898)), 43758.5)); along = s.sum("ADD", x.outputs[0], s.sum("MULTIPLY", x.outputs[1 if axis != 1 else 2], .7)); lie = s.sum("FRACT", s.sum("ADD", s.sum("MULTIPLY", along, .13), s.sum("MULTIPLY", luck, 7.)))
    line = s.sum("MULTIPLY", s.sum("LESS_THAN", near, wide / every), s.sum("LESS_THAN", lie, part)); s.color = s.mix(line, s.color, "#f4f8fc"); return s.lit(line, "#e8f2ff", bright)


def exact(a="#5c6267", b="#767c81"): return metal(a, b, "#dfe5e9", "#14161a", "#3a3d40", .04, .30, .02, .75)


quiet = False   # while a map is drawn: few signs, and dim, so that one sees what is drawn on it


def signs(ground="#0a0b0d", ink="#eef6ff", every=1.2, up=1, bright=1., dots=True):
    """A dark plate with rows of small lit points: writing nobody has to be able to read."""
    if quiet: every, bright = every * 2.4, bright * .35
    s = Stuff("signs"); x = s.new("ShaderNodeSeparateXYZ"); s.put(x.inputs[0], s.at); other = 0 if up else 1; u, v = s.sum("DIVIDE", x.outputs[other], every * .30), s.sum("DIVIDE", x.outputs[up], every); near = lambda q, k: s.sum("LESS_THAN", s.sum("ABSOLUTE", s.sum("SUBTRACT", s.sum("FRACT", q), .5)), k)
    luck = s.sum("FRACT", s.sum("MULTIPLY", s.sum("SINE", s.sum("ADD", s.sum("MULTIPLY", s.sum("FLOOR", u), 12.9898), s.sum("MULTIPLY", s.sum("FLOOR", v), 78.233))), 43758.5)); on = s.sum("MULTIPLY", s.sum("MULTIPLY", near(u, .24 if dots else .5), near(v, .10 if dots else .045)), s.sum("LESS_THAN", luck, .52)); c = s.mix(s.noise(2, 4), ground, ground); c = s.mix(s.sum("MULTIPLY", on, .30 if quiet else 1.), c, ink); return s.done(c, .16, 0., s.sum("SUBTRACT", 0., on), .01).lit(on, ink, bright)


# --- Ouranth: petals of mother of pearl with threads of gold, violet crystal ---------------------------------------------------------------------------------------
def petal(gold=1.):
    s = Stuff("petal"); grain = s.noise(1.6, 6, .55, bent=.6, stretch=(2.2, 2.2, .30)); hue = s.hues(s.noise(.55, 4, .55, bent=2.4), [(.28, "#dcc6f2"), (.40, "#fbf2f4"), (.50, "#f7d9dc"), (.60, "#fff8ec"), (.74, "#cfe4f2")]); thread = s.sum("MULTIPLY", _lines(s, .24, .0045, 1.2), gold); w = s.step(s.edge(.10), .03, .16); d = s.step(s.hollow(1.6), .25, .9)
    c = s.mix(s.sum("MULTIPLY", s.step(grain, .45, .65), .35), hue, "#e2c4e6"); c = s.mix(s.sum("MULTIPLY", w, .75 * gold), c, "#e0b05c"); c = s.mix(thread, c, "#d8a84a"); c = s.mix(s.sum("MULTIPLY", d, .5), c, "#a07cc0"); m = s.sum("MAXIMUM", thread, s.sum("MULTIPLY", w, .7 * gold)); return s.done(c, s.between(m, s.between(grain, .08, .18), .2), s.sum("MULTIPLY", m, .9), s.sum("ADD", s.sum("MULTIPLY", grain, .4), thread), .015).lit(s.sum("MULTIPLY", s.sum("SUBTRACT", 1., d), .06), "#ffd8f0", 1.)


def ringgold(): return metal("#d2a04a", "#ecc678", "#fff4cc", "#6a4a1c", "#c8a05a", .02, .13, .0, .8)
def violet_crystal(): s = Stuff("violetcrystal"); n = s.noise(1., 5, .55, bent=1.5); f = _cracks(s, .6, .05); c = s.mix(s.step(n, .3, .7), "#7a4ad0", "#c9a4ff"); c = s.mix(s.sum("MULTIPLY", f, .3), c, "#ffffff"); return s.done(c, .06, 0., n, .01).lit(s.sum("MULTIPLY", s.step(n, .35, .7), .45), "#9a5cff", 1.)


# --- Liss: white like the domes over the sea, soft gold, turquoise ---------------------------------------------------------------------------------------------------
def foam():
    s = Stuff("foam"); n = s.noise(1.2, 5, .5); h = s.noise(.3, 3); c = s.mix(s.step(h, .35, .65), "#f6f8f7", "#dcebec"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.4), .2, .8), .5), c, "#7fa9ad"); c = s.mix(s.sum("MULTIPLY", _lines(s, .22, .006, .8), .35), c, "#c8a660"); return s.done(c, s.between(n, .12, .20), 0., n, .003)
def tide_gold(): return metal("#c99f52", "#e2c07c", "#fff0c4", "#5a4220", "#6fb7ae", .22, .20, .1, .66)
def lagoon(bright=.7): s = Stuff("lagoon"); n = s.noise(.7, 5, .55, bent=1.4); web = _cracks(s, .5, .12); c = s.mix(n, "#0f7f8c", "#5fd6cf"); c = s.mix(s.sum("MULTIPLY", web, .5), c, "#d8fff8"); return s.done(c, .06, 0., n, .008).lit(s.sum("ADD", s.sum("MULTIPLY", web, .8), .10), "#3fe0d8", bright)


# --- Green Liss: grown, not built -------------------------------------------------------------------------------------------------------------------------------------
def grown(gold=.5, light=.8):
    s = Stuff("grown"); n = s.noise(1.3, 8, .62, bent=.8, stretch=(2., 2., .45)); vein = s.sum("MULTIPLY", _lines(s, .34, .0075, 1.3), s.step(s.noise(.4, 3), .42, .58)); w = s.step(s.edge(.2), .03, .2); c = s.mix(s.step(n, .3, .7), "#2a1d11", "#6b5230"); c = s.mix(s.sum("MULTIPLY", s.step(s.noise(.5, 5), .5, .62), .6), c, "#3f5a26"); c = s.mix(s.sum("MULTIPLY", w, gold), c, "#c9a24e"); c = s.mix(vein, c, "#bfff7a"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.2), .2, .8), .7), c, "#0d0a06")
    return s.done(c, s.between(n, .5, .75), 0., s.sum("SUBTRACT", n, s.sum("MULTIPLY", vein, .4)), .07).lit(vein, "#7dff4a", light)
def leafskin(a="#1f5a2c", b="#5c9a3c"): s = Stuff("leafskin"); n = s.noise(1.6, 6); v = s.sum("SUBTRACT", 1., s.step(_torn(s, .62, .22), 0., .035)); fine = s.sum("SUBTRACT", 1., s.step(_torn(s, 2.2, .2), 0., .05)); c = s.mix(s.step(s.noise(.5, 4), .3, .7), a, b); c = s.mix(s.sum("MULTIPLY", n, .4), c, "#16351a"); c = s.mix(s.sum("MAXIMUM", s.sum("MULTIPLY", v, .55), s.sum("MULTIPLY", fine, .18)), c, "#b9cc78"); c = s.mix(s.sum("MULTIPLY", s.step(s.edge(.15), .03, .2), .5), c, "#d2b35c"); return s.done(c, .32, 0., s.sum("SUBTRACT", 0., v), .03).lit(s.sum("MULTIPLY", v, .10), "#8cff5a", 1.)


# --- Violet Liss: black, sharp, neon along the edges -----------------------------------------------------------------------------------------------------------------
def dusk(neon="#a02cff", bright=1., a="#0a0812", b="#1b1430"): s = Stuff("dusk"); n = s.noise(2, 5); e = s.step(s.edge(.07), .05, .16); c = s.mix(n, a, b); c = s.mix(e, c, "#d8a8ff"); return s.done(c, s.between(n, .10, .22), .25, n, .004).lit(e, neon, bright)
def moonsilver(): return metal("#9a9cb4", "#c4c6da", "#ffffff", "#1c1a2c", "#4a3f70", .25, .18, .1, .66)


# --- Kessari: scales of dark bronze, blue enamel in cells of brass ------------------------------------------------------------------------------------------------
def bronzescale(size=1.1):
    s = Stuff("bronzescale"); d = s.cells(size, "Distance", "DISTANCE_TO_EDGE"); luck = s.cells(size, "Color"); gap = s.sum("SUBTRACT", 1., s.step(d, 0., .09)); n = s.noise(2, 6); c = s.mix(s.sum("MULTIPLY", luck, .8), "#4a2e18", "#8f6230"); c = s.mix(s.sum("MULTIPLY", s.step(d, .16, .4), .35), c, "#c9954e"); c = s.mix(s.sum("MULTIPLY", s.step(s.edge(.12), .02, .16), .7), c, "#e8bd78"); c = s.mix(gap, c, "#140b06"); return s.done(c, s.between(n, .26, .42), .9, s.sum("ADD", s.step(d, 0., .3), s.sum("MULTIPLY", n, .15)), .06)
def enamel(a="#12309a", b="#2f66d8", size=.7): s = Stuff("enamel"); d = s.cells(size, "Distance", "DISTANCE_TO_EDGE"); wire = s.sum("SUBTRACT", 1., s.step(d, .018, .035)); n = s.noise(1, 5); c = s.mix(s.step(n, .3, .7), a, b); c = s.mix(wire, c, "#d8a24e"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.), .2, .8), .5), c, "#070a1c"); return s.done(c, s.between(wire, .06, .25), s.sum("MULTIPLY", wire, .9), wire, .012)
def lampbronze(): return metal("#6b4422", "#96642f", "#efc27c", "#170d06", "#2f6a72", .35, .28, .3, .6)


# --- Naiun: dark water, mauve, scales; lit from inside ----------------------------------------------------------------------------------------------------------------
def deepskin(a="#10255a", b="#5a3f8c", size=2.2, light="#4adcff", bright=1.):
    s = Stuff("deepskin"); d = s.cells(size, "Distance", "DISTANCE_TO_EDGE"); luck = s.cells(size, "Color"); big = s.noise(.45, 4, .5, bent=1.); gap = s.sum("SUBTRACT", 1., s.step(d, 0., .10)); spot = s.sum("MULTIPLY", s.sum("SUBTRACT", 1., s.step(s.cells(.9), .07, .16)), s.step(big, .42, .56)); c = s.mix(s.step(big, .35, .65), a, b); c = s.mix(s.sum("MULTIPLY", luck, .35), c, "#3f86c4"); c = s.mix(gap, c, "#050a1c"); c = s.mix(spot, c, "#d6fbff"); return s.done(c, .20, .15, s.step(d, 0., .3), .05).lit(spot, light, bright)
def abyss(a="#0b1c4a", b="#3a2c78"): s = Stuff("abyss"); n = s.noise(.8, 5, .55, bent=1.6); v = _lines(s, .5, .018, 1.8); c = s.mix(n, a, b); c = s.mix(v, c, "#9af0ff"); return s.done(c, .07, 0., n, .01).lit(s.sum("ADD", v, .05), "#3fc8ff", .9)


# --- Velune: wings, cream and lavender, lamplight ---------------------------------------------------------------------------------------------------------------------
def wingskin(a="#ecdcc0", b="#c7b2dc", dark="#6a4a5e"):
    s = Stuff("wingskin"); vein = _cracks(s, .42, .035); dust = s.noise(7, 5, .7); big = s.noise(.35, 4, .5, bent=1.2); eye = s.cells(.22); ring = s.sum("SUBTRACT", 1., s.step(s.sum("ABSOLUTE", s.sum("SUBTRACT", eye, .22)), .02, .05)); c = s.mix(s.step(big, .35, .65), a, b); c = s.mix(s.sum("MULTIPLY", s.step(dust, .45, .7), .3), c, "#fff6e4"); c = s.mix(s.sum("MULTIPLY", ring, .8), c, dark); c = s.mix(s.sum("SUBTRACT", 1., s.step(eye, .07, .10)), c, "#e8a03c"); c = s.mix(s.sum("MULTIPLY", vein, .6), c, dark); return s.done(c, .62, 0., s.sum("ADD", vein, s.sum("MULTIPLY", dust, .3)), .02)
def cocoon(): s = Stuff("cocoon"); u = s.noise(5, 3, .5, bent=.5, stretch=(.18, .18, 2.4)); v = s.noise(4, 3, .5, bent=.5, stretch=(.5, .5, 1.6)); t = s.sum("MAXIMUM", u, v); c = s.mix(s.step(t, .42, .72), "#b79f86", "#f6ecd8"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.2), .2, .8), .5), c, "#5c4256"); return s.done(c, .55, 0., t, .05)
def dawnchitin(): s = Stuff("dawnchitin"); n = s.noise(1.4, 6, .55, stretch=(1, 1, 2.4)); w = s.step(s.edge(.14), .02, .2); c = s.mix(n, "#5c3f58", "#94748f"); c = s.mix(s.sum("MULTIPLY", w, .8), c, "#f0d29a"); return s.done(c, .22, .1, n, .02)


# --- Orrukai: what soldiers carry; blue light -------------------------------------------------------------------------------------------------------------------------
def fieldplate(): s = Stuff("fieldplate"); n = s.noise(1.6, 7, .6); w = s.step(s.sum("ADD", s.edge(.12), s.sum("MULTIPLY", s.sum("SUBTRACT", s.noise(3, 7, .65), .5), .4)), .05, .13); seam = _cracks(s, .16, .010); c = s.mix(n, "#3c482e", "#56633f"); c = s.mix(w, c, "#83898a"); c = s.mix(s.sum("MULTIPLY", seam, .8), c, "#12150e"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.9), .2, .8), .7), c, "#10120c"); return s.done(c, s.between(w, .62, .36), s.sum("MULTIPLY", w, .9), s.sum("SUBTRACT", s.sum("MULTIPLY", n, .2), seam), .02)
def blueveins(): s = Stuff("blueveins"); v = _lines(s, .6, .022, 1.6); n = s.noise(2, 5); c = s.mix(n, "#1c3a5c", "#35648c"); c = s.mix(v, c, "#c8f0ff"); return s.done(c, .34, 0., n, .03).lit(v, "#38b8ff", 1.)


# --- Ennu: nothing to see, and a rim of grey light --------------------------------------------------------------------------------------------------------------------
def silence_black(): s = Stuff("silenceblack"); n = s.noise(1, 3); return s.done(s.mix(n, "#08090a", "#0e0f12"), .13, 0., n, .001)


# --- Thrum: wet black over red flesh, bone ------------------------------------------------------------------------------------------------------------------------------
def carapace(red=.7): s = Stuff("carapace"); n = s.noise(1.4, 7, .6, stretch=(1, 1, 2.4)); d = s.step(s.hollow(1.2), .25, .75); w = s.step(s.edge(.14), .02, .2); c = s.mix(n, "#0b090d", "#271a2c"); c = s.mix(s.sum("MULTIPLY", w, .5), c, "#8d7c84"); c = s.mix(s.sum("MULTIPLY", d, .7), c, "#4a0a0c"); return s.done(c, s.between(n, .08, .2), .1, n, .04).lit(d, "#d01008", red)
def rawflesh(light=.35): s = Stuff("rawflesh"); n = s.noise(1.1, 7, .6); v = _lines(s, .8, .03, 1.8); c = s.mix(s.step(n, .3, .7), "#5c1014", "#a83430"); c = s.mix(s.sum("MULTIPLY", v, .6), c, "#e8b0a0"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.), .2, .8), .7), c, "#1c0406"); return s.done(c, s.between(n, .10, .26), 0., s.sum("ADD", n, s.sum("MULTIPLY", v, .5)), .06).lit(s.step(n, .55, .8), "#ff2010", light)
def oldbone(): s = Stuff("oldbone"); n = s.noise(1.6, 8, .62, stretch=(1.6, 1.6, .5)); pit = s.sum("SUBTRACT", 1., s.step(s.cells(4.), .10, .3)); c = s.mix(s.step(n, .3, .7), "#b8a48a", "#e8dcc6"); c = s.mix(s.sum("MULTIPLY", pit, .6), c, "#5c3c30"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.2), .2, .8), .75), c, "#6a1c18"); return s.done(c, .42, 0., s.sum("SUBTRACT", n, pit), .05)
