# Open Historia — what things are made of (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# For every people. Each gives one Stuff (shape.py): colour, roughness, metal and height, worked out from grain, wear at the edges and dirt in the corners.
from shape import Stuff, lin


def old_gold():
    s = Stuff("gold"); dirt = s.step(s.hollow(.55), .14, .60); worn = s.step(s.edge(.09), .02, .16); cloud = s.noise(2.4, 8, .65); fine = s.noise(9, 6); scratch = s.step(s.noise(4, 3, .5, stretch=(8, 8, .6)), .60, .67); film = s.sum("MULTIPLY", dirt, s.step(s.noise(1.6, 6), .3, .62))
    c = s.mix(cloud, "#c08f3e", "#dcae58"); c = s.mix(s.sum("MULTIPLY", worn, .7), c, "#f1cf86"); c = s.mix(s.sum("MULTIPLY", dirt, .8), c, "#4a3014"); c = s.mix(s.sum("MULTIPLY", film, .75), c, "#4f7f73")
    r = s.between(s.step(fine, .35, .7), .22, .36); r = s.between(scratch, r, .46); r = s.between(worn, r, .16); r = s.between(film, r, .82); pits = s.step(s.noise(5.5, 3), .30, .42); high = s.sum("ADD", s.sum("MULTIPLY", pits, .6), s.sum("MULTIPLY", fine, .25))
    return s.done(c, r, s.sum("SUBTRACT", 1., s.sum("MULTIPLY", film, .85)), high, .02)


def nacre():
    s = Stuff("nacre"); lines = s.noise(1.5, 6, .55, bent=.7, stretch=(.7, .7, 3.4)); hue = s.hues(s.noise(.55, 3, .5, bent=1.6, stretch=(1, 1, 1.8)), [(.25, "#dfeae4"), (.42, "#f4efe4"), (.52, "#f3e2da"), (.62, "#f6f1e6"), (.76, "#d5e6e2")]); dirt = s.step(s.hollow(.7), .18, .7); low = s.sum("SUBTRACT", 1., s.step(s.height(), 7.0, 9.6))
    c = s.mix(s.sum("MULTIPLY", s.step(lines, .46, .60), .22), hue, "#cdbfa6"); crack = s.sum("SUBTRACT", 1., s.step(s.cells(.8, "Distance", "DISTANCE_TO_EDGE"), .0, .010)); crack = s.sum("MULTIPLY", crack, s.step(s.noise(.45, 2), .56, .62)); c = s.mix(s.sum("MULTIPLY", crack, .6), c, "#6b573f"); stain = s.sum("MULTIPLY", low, s.step(s.noise(1.2, 6), .35, .7)); c = s.mix(s.sum("MULTIPLY", stain, .6), c, "#94906e"); c = s.mix(s.sum("MULTIPLY", dirt, .7), c, "#6a5a42")
    return s.done(c, s.between(s.sum("ADD", stain, crack, clamp=True), s.between(lines, .12, .24), .55), 0., s.sum("SUBTRACT", s.sum("MULTIPLY", lines, .22), crack), .012)


def coral(a="#d9c3ab", b="#c98f7d"):
    s = Stuff("coral"); pores = s.step(s.cells(7.5), .10, .42); c = s.mix(s.noise(1.2, 4), a, b); c = s.mix(s.sum("MULTIPLY", s.sum("SUBTRACT", 1., pores), .75), c, "#5d4638"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.7), .2, .8), .6), c, "#4e4a38"); c = s.mix(s.sum("MULTIPLY", s.step(s.sum("ADD", s.height(), s.sum("MULTIPLY", s.noise(.9, 3), 2.)), 3.2, 7.5), .55), c, "#efe4d4")
    return s.done(c, .86, 0., s.sum("ADD", pores, s.sum("MULTIPLY", s.noise(14, 4), .4)), .05)


def stone(color, deep):
    s = Stuff("stone"); return s.done(s.mix(s.step(s.noise(3, 5, bent=1), .38, .62), color, deep), .12, 0., s.noise(6, 3), .004)


def brass(green=.8, a="#a67c3a", b="#c49a50"):
    s = Stuff("brass"); hollow = s.hollow(.8); dirt = s.step(hollow, .10, .55); worn = s.step(s.edge(.08), .02, .14); blot = s.step(s.noise(.75, 7, .6), .50, .66); film = s.sum("MULTIPLY", s.sum("MAXIMUM", dirt, s.sum("MULTIPLY", blot, .7)), s.sum("SUBTRACT", 1., s.sum("MULTIPLY", worn, .9))); scratch = s.step(s.noise(3.2, 3, .5, stretch=(9, 9, .5)), .60, .68); fine = s.noise(11, 5)
    c = s.mix(s.noise(1.1, 5), a, b); c = s.mix(s.step(s.noise(.9, 6), .45, .7), c, "#7a5526"); c = s.mix(worn, c, "#e6c57f"); c = s.mix(s.sum("MULTIPLY", dirt, .7), c, "#2e2415"); c = s.mix(s.sum("MULTIPLY", film, green), c, s.mix(s.noise(4, 5), "#3f7a6c", "#7fb3a0"))
    r = s.between(s.step(fine, .35, .7), .28, .46); r = s.between(worn, r, .2); r = s.between(scratch, r, .5); r = s.between(film, r, .85)
    return s.done(c, r, s.sum("SUBTRACT", 1., s.sum("MULTIPLY", film, green)), s.sum("ADD", s.sum("MULTIPLY", s.step(s.noise(4.5, 3), .28, .42), .7), s.sum("ADD", s.sum("MULTIPLY", fine, .2), s.sum("MULTIPLY", film, s.sum("MULTIPLY", s.noise(16, 4), .8)))), .022)


def iron(rust=.75):
    s = Stuff("iron"); worn = s.step(s.edge(.07), .02, .13); n = s.noise(1.0, 8, .65); much = s.sum("MULTIPLY", s.step(s.sum("ADD", n, s.sum("MULTIPLY", s.hollow(.6), .35)), .50, .68), s.sum("SUBTRACT", 1., s.sum("MULTIPLY", worn, .85))); much = s.sum("MULTIPLY", much, rust); fine = s.noise(13, 6)
    c = s.mix(s.noise(2.2, 5), "#3a3b3c", "#5a5b5b"); c = s.mix(worn, c, "#a9a8a2"); c = s.mix(much, c, s.mix(s.noise(5, 5), "#5a2c17", "#93512a"))
    r = s.between(worn, s.between(fine, .38, .60), .26); return s.done(c, s.between(much, r, .92), s.sum("SUBTRACT", 1., s.sum("MULTIPLY", much, .95)), s.sum("ADD", s.sum("MULTIPLY", s.step(s.noise(5, 4), .3, .5), .6), s.sum("MULTIPLY", much, fine)), .03)


def silver():
    s = Stuff("silver"); dirt = s.step(s.hollow(.6), .10, .5); worn = s.step(s.edge(.07), .02, .14); n = s.noise(1.6, 6); c = s.mix(n, "#8f8c86", "#c9c6be"); c = s.mix(s.sum("MULTIPLY", s.sum("MAXIMUM", dirt, s.step(n, .55, .75)), .75), c, "#2b2823"); c = s.mix(worn, c, "#efece4")
    return s.done(c, s.between(worn, s.between(s.noise(10, 5), .26, .44), .16), 1., s.noise(7, 5), .012)


def bone():
    s = Stuff("bone"); grain = s.noise(2.4, 5, .6, stretch=(5, .7, 5)); c = s.mix(s.step(grain, .35, .65), "#d9c9a4", "#b89c6c"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.6), .1, .55), .85), c, "#4a331d"); c = s.mix(s.sum("MULTIPLY", s.step(s.noise(6, 3, stretch=(6, .5, 6)), .60, .68), .7), c, "#5a4026"); return s.done(c, s.between(grain, .38, .55), 0., grain, .02)


def leather(a="#4a2c1b", b="#2c1a11"):
    s = Stuff("leather"); cells = s.cells(6.5, "Distance", "DISTANCE_TO_EDGE"); worn = s.step(s.edge(.1), .03, .2); c = s.mix(s.noise(1.4, 6), a, b); c = s.mix(s.sum("MULTIPLY", worn, .7), c, "#8b5f3d"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.5), .15, .6), .6), c, "#140c08")
    return s.done(c, s.between(worn, .62, .45), 0., s.sum("ADD", s.step(cells, 0, .12), s.sum("MULTIPLY", s.noise(9, 4), .5)), .018)


def cord():
    s = Stuff("cord"); n = s.noise(8, 5, .6, stretch=(3, 3, .6)); c = s.mix(n, "#6d6657", "#9a907a"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.25), .1, .6), .8), c, "#2f2a22"); return s.done(c, .92, 0., n, .03)


def rubber():
    s = Stuff("rubber"); return s.done(s.mix(s.noise(3, 6), "#1b1c1c", "#2b2c2b"), s.between(s.noise(6, 4), .55, .78), 0., s.noise(16, 4), .008)


# --- For any people: the same with other colours ------------------------------------------------------------------------------------------------------------
def metal(a, b, worn="#e8e2d2", dirt="#1c1712", film="#4f7f73", much=.5, rough=.34, pits=.5, blot=.55):
    """`film`: what grows on it (rust, verdigris, soot), `much` of it."""
    s = Stuff("metal"); d = s.step(s.hollow(.7), .10, .55); w = s.step(s.edge(.08), .02, .14); n = s.noise(1.1, 7, .62); f = s.sum("MULTIPLY", s.sum("MAXIMUM", s.sum("MULTIPLY", d, .8), s.step(n, blot, blot + .14)), s.sum("SUBTRACT", 1., s.sum("MULTIPLY", w, .9))); f = s.sum("MULTIPLY", f, much); fine = s.noise(10, 6); scratch = s.step(s.noise(3.4, 3, .5, stretch=(8, 8, .6)), .60, .67)
    c = s.mix(s.noise(1.8, 6), a, b); c = s.mix(s.sum("MULTIPLY", w, .75), c, worn); c = s.mix(s.sum("MULTIPLY", d, .7), c, dirt); c = s.mix(f, c, s.mix(s.noise(4.5, 5), film, dirt if much > .8 else film)); r = s.between(s.step(fine, .35, .7), rough * .75, rough * 1.25); r = s.between(scratch, r, min(1, rough + .16)); r = s.between(w, r, rough * .55); r = s.between(f, r, .86)
    return s.done(c, r, s.sum("SUBTRACT", 1., s.sum("MULTIPLY", f, .92)), s.sum("ADD", s.sum("MULTIPLY", s.step(s.noise(5, 3), .28, .44), pits), s.sum("ADD", s.sum("MULTIPLY", fine, .2), s.sum("MULTIPLY", f, s.sum("MULTIPLY", s.noise(16, 4), .7)))), .022)


def steel(a="#7d8388", b="#a3a9ad", much=.15): return metal(a, b, "#e4e8ea", "#1d2022", "#4c4a45", much, .30, .15, .62)
def bronze(green=.55): return metal("#6b4a28", "#94683a", "#dcb27a", "#1f150c", "#4d8577", green, .36)
def copper(green=.6): return metal("#8d4a2c", "#b5663f", "#eeb28c", "#24120a", "#5aa08c", green, .32)
def rusty(): return metal("#3a3a3a", "#55534f", "#a5a29a", "#1c120c", "#7c4222", .95, .5, .6, .44)
def black_iron(): return metal("#1f2022", "#34363a", "#8c8f92", "#0b0b0c", "#4b2a1c", .35, .42, .5, .6)


def paint(a, b=None, under="#8b8f90", rough=.45, chips=.6):
    """Painted metal, chipped down to what is under it."""
    s = Stuff("paint"); w = s.step(s.sum("ADD", s.edge(.10), s.sum("MULTIPLY", s.sum("SUBTRACT", s.noise(3, 7, .65), .5), .35)), .05, .12); w = s.sum("MULTIPLY", w, chips); d = s.step(s.hollow(.8), .12, .6); c = s.mix(s.noise(1.4, 6), a, b or a); c = s.mix(w, c, under); c = s.mix(s.sum("MULTIPLY", d, .7), c, "#16130f"); fine = s.noise(9, 5)
    return s.done(c, s.between(w, s.between(fine, rough * .8, min(1, rough * 1.25)), .38), w, s.sum("SUBTRACT", s.sum("MULTIPLY", fine, .15), s.sum("MULTIPLY", w, .6)), .012)


def wood(a="#5a3a22", b="#8a5f3a", along=0, scale=1., dark="#26170c"):
    s = Stuff("wood"); k = [6 * scale] * 3; k[along] = .35 * scale; grain = s.noise(1.1, 7, .62, bent=.6, stretch=tuple(k)); pore = s.step(s.noise(2.6, 4, .6, stretch=tuple(v * 1.6 for v in k)), .62, .72); w = s.step(s.edge(.2), .03, .2); d = s.step(s.hollow(1.6), .15, .7)
    c = s.mix(s.step(grain, .30, .70), a, b); c = s.mix(s.sum("MULTIPLY", pore, .55), c, dark); c = s.mix(s.sum("MULTIPLY", w, .45), c, s.mix(.5, b, "#cbb08a")); c = s.mix(s.sum("MULTIPLY", d, .7), c, dark); return s.done(c, s.between(grain, .52, .74), 0., s.sum("SUBTRACT", s.sum("MULTIPLY", grain, .5), pore), .05)


def _paler(h, k=1.22): return "#" + "".join(f"{min(255, int(int(h[i:i + 2], 16) * k + 5)):02x}" for i in (1, 3, 5))


def cloth(a, b=None, scale=9., rough=.88, sheen=0.):
    """Woven: fine threads crossing. `sheen`: silk."""
    s = Stuff("cloth"); t = s.sum("MULTIPLY", s.noise(scale, 2, .5, stretch=(1, .06, 1)), s.noise(scale, 2, .5, stretch=(.06, 1, 1))); d = s.step(s.hollow(1.2), .2, .8); c = s.mix(s.step(s.noise(.7, 4), .3, .7), a, b or a); c = s.mix(s.sum("MULTIPLY", s.step(t, .20, .42), .45), c, _paler(b or a)); c = s.mix(s.sum("MULTIPLY", d, .55), c, "#100d0b"); return s.done(c, s.between(sheen, rough, .30), 0., t, .03)


def sacking(a="#a58d63", b="#c0a97e"):
    s = Stuff("sacking"); u = s.noise(7, 2, .5, stretch=(1, 1, .05)); v = s.noise(7, 2, .5, stretch=(.05, .05, 1)); t = s.sum("MAXIMUM", u, v); d = s.step(s.hollow(1.5), .2, .8); c = s.mix(s.noise(.8, 5), a, b); c = s.mix(s.step(t, .5, .75), "#5f4c30", c); c = s.mix(s.sum("MULTIPLY", d, .6), c, "#2b2115"); return s.done(c, .95, 0., t, .05)


def paper(a="#d9c79c", b="#c0a872", ink=None, every=1.6, fill=.5, up=1):
    """Old paper; with `ink`, lines of a small hand across it, `every` so far apart. `up`: the axis the lines lie one above the other on."""
    s = Stuff("paper"); n = s.noise(.9, 7, .6); c = s.mix(s.step(n, .3, .7), a, b); c = s.mix(s.sum("MULTIPLY", s.step(s.noise(.5, 4), .55, .72), .4), c, "#7a5a30"); c = s.mix(s.sum("MULTIPLY", s.step(s.edge(.3), .02, .2), .5), c, "#6d4d28")
    if ink:
        x = s.new("ShaderNodeSeparateXYZ"); s.put(x.inputs[0], s.at); y = s.sum("DIVIDE", x.outputs[up], every); row = s.sum("ABSOLUTE", s.sum("SUBTRACT", s.sum("FRACT", y), .5)); k = [1.7, 1.7, 1.7]; k[up] = .9; hand = s.noise(3.0, 3, .7, bent=.5, stretch=tuple(k)); word = s.step(s.noise(1.1, 1, .5, stretch=tuple(1.0 if j != up else .6 for j in range(3))), .38, .44)
        line = s.sum("MULTIPLY", s.sum("LESS_THAN", row, .20), s.sum("MULTIPLY", s.sum("SUBTRACT", 1., s.step(s.sum("ABSOLUTE", s.sum("SUBTRACT", hand, fill)), .018, .040)), word)); c = s.mix(s.sum("MULTIPLY", line, .85), c, ink)
    return s.done(c, .85, 0., s.noise(3, 6), .012)


def glaze(a, b=None, line=None, crackle=.5, rough=.10):
    """Glazed clay with fine cracks; `line`: rings and waves painted on it."""
    s = Stuff("glaze"); c = s.mix(s.step(s.noise(.8, 5), .3, .7), a, b or a); crack = s.sum("SUBTRACT", 1., s.step(s.cells(1.3, "Distance", "DISTANCE_TO_EDGE"), 0., .02)); w = s.step(s.edge(.12), .06, .2)
    if line:
        x = s.new("ShaderNodeSeparateXYZ"); s.put(x.inputs[0], s.at); far = s.sum("SQRT", s.sum("ADD", s.sum("MULTIPLY", x.outputs[0], x.outputs[0]), s.sum("MULTIPLY", x.outputs[1], x.outputs[1]))); wave = s.sum("ADD", far, s.sum("MULTIPLY", s.sum("SINE", s.sum("MULTIPLY", s.sum("ARCTAN2", x.outputs[1], x.outputs[0]), 8.)), .22)); ring = s.sum("ABSOLUTE", s.sum("SUBTRACT", s.sum("FRACT", s.sum("DIVIDE", wave, 1.5)), .5)); c = s.mix(s.sum("SUBTRACT", 1., s.step(ring, .05, .09)), c, line)
    c = s.mix(s.sum("MULTIPLY", crack, crackle), c, "#1e1710"); c = s.mix(w, c, "#b79f7f"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.8), .2, .8), .5), c, "#17130f"); return s.done(c, s.between(w, rough, .8), 0., s.sum("SUBTRACT", 0., crack), .01)


def rock(a, b, dark=None, rough=.82, scale=1.):
    s = Stuff("rock"); n = s.noise(.9 * scale, 9, .62); veins = s.sum("SUBTRACT", 1., s.step(s.sum("ABSOLUTE", s.sum("SUBTRACT", s.noise(.6 * scale, 6, .6, bent=1.2), .5)), .0, .03)); c = s.mix(s.step(n, .32, .68), a, b); c = s.mix(s.sum("MULTIPLY", veins, .5), c, dark or b); c = s.mix(s.sum("MULTIPLY", s.step(s.edge(.12), .03, .2), .5), c, "#d8d2c6"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.2), .2, .8), .55), c, "#14110e"); return s.done(c, s.between(n, rough * .85, min(1., rough * 1.1)), 0., n, .10)


def crystal(a, b, rough=.10):
    s = Stuff("crystal"); n = s.noise(1.2, 5, .55, bent=1.5); f = s.sum("SUBTRACT", 1., s.step(s.cells(.7, "Distance", "DISTANCE_TO_EDGE"), 0., .05)); c = s.mix(s.step(n, .3, .7), a, b); c = s.mix(s.sum("MULTIPLY", f, .16), c, "#ffffff"); c = s.mix(s.sum("MULTIPLY", s.step(s.edge(.08), .02, .15), .35), c, "#ffffff"); return s.done(c, s.between(f, rough, .3), 0., n, .015)


def shell(a="#e4d6bd", b="#b98e6a", c_="#f3e9d9", rough=.34, ridges=2.2):
    s = Stuff("shell"); r = s.noise(ridges, 4, .55, bent=.4, stretch=(.6, .6, 2.4)); c = s.mix(s.step(r, .36, .62), a, b); c = s.mix(s.sum("MULTIPLY", s.step(s.noise(.6, 3), .5, .7), .6), c, c_); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.9), .2, .8), .6), c, "#4a3626"); return s.done(c, s.between(r, rough, rough * 1.5), 0., r, .03)


def flesh(a, b, wet=.18, vein="#7a1f24"):
    """Grown, and still wet: hide, meat, chitin."""
    s = Stuff("flesh"); n = s.noise(1.3, 7, .6); v = s.sum("SUBTRACT", 1., s.step(s.sum("ABSOLUTE", s.sum("SUBTRACT", s.noise(.9, 5, .6, bent=1.8), .5)), 0., .035)); c = s.mix(s.step(n, .3, .7), a, b); c = s.mix(s.sum("MULTIPLY", v, .65), c, vein); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.), .15, .7), .7), c, "#0d0708"); return s.done(c, s.between(n, wet, wet * 2.2), 0., s.sum("ADD", s.sum("MULTIPLY", s.cells(3.2), .5), s.sum("MULTIPLY", v, .6)), .04)


def chitin(a, b, rough=.16): s = Stuff("chitin"); n = s.noise(1.6, 6, .55, stretch=(1, 1, 3)); w = s.step(s.edge(.12), .02, .2); c = s.mix(n, a, b); c = s.mix(s.sum("MULTIPLY", w, .6), c, "#b9a88f"); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.9), .15, .7), .75), c, "#070608"); return s.done(c, s.between(n, rough, rough * 2), .15, n, .02)


def wax(a="#e8dcb4", b="#cdb77c"): s = Stuff("wax"); n = s.noise(.9, 4); c = s.mix(n, a, b); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.), .2, .8), .4), c, "#8d6d38"); return s.done(c, .42, 0., n, .03)
def grains(a, b, scale=9., rough=.8): s = Stuff("grains"); n = s.cells(scale); c = s.mix(s.step(n, .1, .5), a, b); c = s.mix(s.sum("MULTIPLY", s.step(n, .45, .7), .6), c, "#2a241b"); return s.done(c, rough, 0., s.sum("SUBTRACT", 1., n), .08)
def plain(a, rough=.5, metal_=0., b=None): s = Stuff("plain"); n = s.noise(3, 5); c = s.mix(n, a, b or a); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(.6), .15, .7), .6), c, "#0d0c0b"); return s.done(c, s.between(n, rough * .85, min(1., rough * 1.15)), metal_, n, .008)
def moss(a="#8fa79a", b="#c3d2c4"): s = Stuff("moss"); n = s.noise(5, 8, .75); c = s.mix(s.step(n, .35, .65), "#3f5348", s.mix(s.noise(1), a, b)); return s.done(c, .95, 0., n, .16)
def bark(a="#4b3a28", b="#7a6243"): s = Stuff("bark"); n = s.noise(1.6, 8, .65, bent=.6, stretch=(2.6, 2.6, .5)); c = s.mix(s.step(n, .3, .7), "#241a10", s.mix(s.noise(1.2, 4), a, b)); return s.done(c, .9, 0., n, .14)
def leaf(a="#3f7a34", b="#79a84a"): s = Stuff("leaf"); n = s.noise(2, 6); c = s.mix(n, a, b); c = s.mix(s.sum("MULTIPLY", s.step(s.edge(.1), .03, .2), .4), c, "#c9c77a"); return s.done(c, .42, 0., n, .02)
def scales(a, b, size=2.6, rough=.35, metal_=0.): s = Stuff("scales"); d = s.cells(size, "Distance", "DISTANCE_TO_EDGE"); c = s.mix(s.cells(size, "Distance"), a, b); c = s.mix(s.sum("SUBTRACT", 1., s.step(d, 0., .10)), c, "#0f0d0b"); return s.done(c, rough, metal_, s.step(d, 0., .25), .04)


cream = lambda: glaze("#ece0c4", "#f8f0dc", "#c9a04a", .15, .2)
silk = lambda a="#e8dcc0", b="#fbf4e2": cloth(a, b, 9, .5, .7)
def corkbark(): return grains("#a07848", "#d0a874", 2.6, .95)
def wicker(a, b): s = Stuff("wicker"); x = s.new("ShaderNodeSeparateXYZ"); s.put(x.inputs[0], s.at); an = s.sum("MULTIPLY", s.sum("ARCTAN2", x.outputs[1], x.outputs[0]), 14.); z = s.sum("MULTIPLY", x.outputs[2], 3.2); w = s.sum("MULTIPLY", s.sum("SINE", an), s.sum("SINE", z)); h = s.step(w, -.6, .6); c = s.mix(h, a, b); c = s.mix(s.sum("MULTIPLY", s.step(s.hollow(1.), .2, .8), .5), c, "#0c0a0a"); return s.done(c, .8, 0., h, .3)
tin_m = lambda: metal("#8d9294", "#b4b7b6", "#dfe2e0", "#2a261f", "#7c4a24", .55, .34, .8)
