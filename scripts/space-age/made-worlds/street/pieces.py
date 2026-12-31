# Open Historia — made worlds: single things of the dusk street for whole cities, each with its light worked out alone (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python pieces.py <folder> [--samples n] [--only a,b]      writes <folder>/<name>.npz for each; packPieces.mjs makes one file of them for the game.
# Two kinds of light are kept for each point: that of its own lamps, in colour, and how open it lies to everything around (0 to 1). The game adds the first when lamps burn, and dims with the second whatever sky, city and
# sun send there. So one and the same thing holds by day, at dusk and by night, wherever it stands.
import sys
import bpy
import numpy as np
import clay
import street as S
from clay import *

keep = sys.argv; sys.argv = [keep[0], "none", *keep[1:]]; import bake; sys.argv = keep
FAR = 60.   # so far apart they stand while their light is worked out


# (The small leaf as it is in what one stands right before: round, with a soft bend. The shops keep the plain one, they have so many.)
S.IVY = leaf(2, 2, wide=.40, fold=.10, droop=.24, shape=lambda v: np.sin(np.pi * np.clip(v, 0, 1) ** .70 * .985) ** .72)


def shop(sort, plants=.45, seed=3):
    def f(n):
        S.shop(n, (0, 0), 0., sort, 1., seed, plants=plants, over=1.5, high=3.15, wide=1.95, back=1.7, alone=True); [S.LAMPS.append((np.array([*n.frames[0][0][:2], 0]) + at, w, r)) for at, w, r in (((0, -.9, 2.45), 38., .9), ((0, .5, 2.2), 17., .6))]
    return f


def strip(seed):
    """Four metres of a planted bed, six metres wide, that runs on at both ends: marble edges with a golden line, turquoise light at their foot, warm light on what grows."""
    def f(n):
        n.zone = 0; rows = np.array([(3.02, .0), (3.02, .07), (3.0, .10), (3.0, .36), (3.03, .40), (3.03, .46), (3.0, .49), (2.68, .49), (2.65, .46), (2.65, .30)])
        for s in (-1, 1):
            k = np.linspace(0, 9, 28); x, z = np.interp(k, range(10), rows[:, 0]), np.interp(k, range(10), rows[:, 1]); at = lambda v, w: np.interp(v * 27, range(28), w); n.sheet(lambda u, v: (s * at(v, x), (u - .5) * 4 * s, at(v, z)), 26, 27, S.MARBLE, CLAY, False, .22, glow=lambda u, v: tuple(c * .80 * np.exp(-((np.abs(np.abs(u - .5) * 4 - 1)) / .34) ** 2) * np.exp(-np.maximum(0, at(v, z) - .08) / .17) * (v < .45) for c in S.SOFT))
            n.tube([[s * 3.01, y, .115] for y in (-2, 0, 2)], .020, 6, S.GOLDEN); n.tube([[s * 3.02, y, .415] for y in (-2, 0, 2)], .014, 6, S.GOLDEN); n.sheet(lambda u, v: (s * 3.035, (u - .5) * 4 * s, mix(.012, .05, v)), 8, 1, S.TEAL, GLOW, False, glow=S.TEAL * 2.8)
        n.sheet(lambda u, v: ((v - .5) * 5.4, (u - .5) * 4, .38 + .16 * np.sin(v * np.pi)), 10, 14, lin("#2b1d14"), CLAY, False, .9); r = n.r
        # (Cushions of small leaves in the middle, large leaves and flowers towards those who pass, strands over the edge.)
        for i in range(7): y = (i + .5) / 7 * 3.9 - 1.95; S.mound(n, (r.uniform(-1.2, 1.2), y, .5), r.uniform(.55, .85), r.uniform(.45, .85), 170, .19, bloom=.30 if i % 4 == seed % 4 else .02)
        for s in (-1, 1):
            for i in range(3): S.broad(n, (s * r.uniform(1.75, 2.15), (i + r.uniform(.3, .7)) * 1.3 - 1.95, .42), r.uniform(.65, 1.05), 11)
            for i in range(3): S.mound(n, (s * r.uniform(2.2, 2.4), (i + r.uniform(.2, .8)) * 1.3 - 1.95, .42), .36, .28, 80, .13, bloom=[.02, .5, .02][(i + seed) % 3])
            S.vines(n, [(s * 2.72, r.uniform(-1.9, 1.9), .50) for _ in range(3)], .30, thick=.8, bloom=.1, size=.10); m = 5; p = np.stack([s * r.uniform(1.6, 2.4, m), r.uniform(-1.8, 1.8, m), r.uniform(.75, 1.1, m)], -1); S.flowers(n, p, np.stack([np.full(m, s * 1.), 0 * p[:, 0], np.full(m, .9)], -1), .12, np.array([S.ROSY, lin("#f2559a"), lin("#fff0e6")])[r.integers(0, 3, m)], heart=lin("#ffd36b"))
            for y in (-1, 1): S.LAMPS.append((n.frames[0][0] + [s * 2.35, y, .95], 5., .12))
    return f


def end(n):
    """What shuts such a bed."""
    rows = np.array([(.20, 0), (.20, .07), (.18, .10), (.18, .36), (.21, .40), (.21, .46), (.18, .49), (-.18, .49), (-.21, .46), (-.21, .40), (-.18, .36), (-.18, .10), (-.20, .07), (-.20, 0)]); k = len(rows) - 1; n.sheet(lambda u, v: ((.5 - u) * 6.06, -np.interp(v * k, range(k + 1), rows[:, 0]), np.interp(v * k, range(k + 1), rows[:, 1])), 30, k * 2, S.MARBLE, CLAY, True, .22)
    for s in (-1, 1): n.tube([[x, s * .205, .415] for x in (-3, 0, 3)], .014, 6, S.GOLDEN); n.tube([[x, s * .20, .115] for x in (-3, 0, 3)], .020, 6, S.GOLDEN); n.sheet(lambda u, v: ((u - .5) * 6 * -s, s * .215, mix(.012, .05, v)), 8, 1, S.TEAL, GLOW, False, glow=S.TEAL * 2.8)
    q = np.interp(np.linspace(0, 6.5, 27), range(k + 1), rows[:, 0]), np.interp(np.linspace(0, 6.5, 27), range(k + 1), rows[:, 1])
    for s in (-1, 1): n.sheet(lambda u, v: (s * 3.03 + 0 * u, (u - .5) * 2 * np.interp(v * 26, range(27), q[0]) * -s, np.interp(v * 26, range(27), q[1])), 4, 26, S.MARBLE, CLAY, True, .22)


def isle(n):
    """A round bed for the middle of a street, with a lamp in it: 2.7 across."""
    n.zone = 0; r = n.r; top = S.bed(n, (0, 0), 2.62, 2.62, high=.44, lit=False); FLUTES = 10; n.lathe([(.0, 1.35), (.07, 1.35), (.09, 1.33), (.36, 1.33), (.39, 1.355), (.46, 1.355), (.485, 1.33), (.485, 1.14), (.45, 1.12)], 100, S.MARBLE, CLAY, rough=.22, evened=30, glow=lambda u, v: tuple(c * .80 * (.5 + .5 * np.cos(u * FLUTES * TAU)) ** 3 * np.exp(-np.maximum(0, v - .12) / .22) * (v < .42) * (v > .06) for c in S.SOFT)); n.lathe([(.012, 1.372), (.05, 1.372)], 72, S.TEAL, GLOW, glow=S.TEAL * 1.6); n.tube([[np.cos(a) * 1.355, np.sin(a) * 1.355, .10] for a in np.linspace(0, TAU, 40)], .018, 6, S.GOLDEN); n.tube([[np.cos(a) * 1.352, np.sin(a) * 1.352, .405] for a in np.linspace(0, TAU, 40)], .013, 6, S.GOLDEN); S.lamp(n, (0, 0), high=4.3)
    S.mound(n, (0, 0, top - .1), 1.0, .50, 260, .17, .02)
    for i in range(6): a = i * TAU / 6 + .3; S.mound(n, (np.cos(a) * .80, np.sin(a) * .80, top - .06), .42, r.uniform(.26, .40), 110, .14, bloom=[.03, .45, .03][i % 3])
    for i in range(5): a = i * TAU / 5; S.broad(n, (np.cos(a) * .55, np.sin(a) * .55, top), r.uniform(.70, .95), 11)
    a = np.arange(9) * TAU / 9 + r.uniform(-.2, .2, 9); S.vines(n, np.stack([np.cos(a) * 1.22, np.sin(a) * 1.22, np.full(9, .46)], -1), .26, thick=.8, bloom=.12, size=.10)
    a = r.uniform(0, TAU, 7); p = np.stack([np.cos(a) * .95, np.sin(a) * .95, r.uniform(.72, .95, 7)], -1); S.flowers(n, p, np.stack([np.cos(a), np.sin(a), np.full(7, .8)], -1), .12, np.array([S.ROSY, lin("#f2559a"), lin("#fff0e6")])[r.integers(0, 3, 7)], heart=lin("#ffd36b"))


def cafe(n):
    """A small table for three under a roof like an open shell, which its lamp lights from below."""
    CLOTH = lin("#e6d9c0"); n.lathe([(0, .30), (.02, .30), (.05, .26), (.07, .06), (.10, .045), (.66, .04), (.70, .16), (.715, .44), (.73, .46), (.745, .46), (.752, .44), (.752, 0)], 32, S.IVORY, CLAY, rough=.25, evened=40); n.tube([[np.cos(a) * .462, np.sin(a) * .462, .732] for a in np.linspace(0, TAU, 40)], .010, 6, S.GOLDEN); n.tube([[0, 0, .75], [0, 0, 3.0]], .022, 10, S.GOLDEN); n.lathe([(0, .10), (.02, .10), (.035, .03)], 18, S.GOLDEN, GOLD, (0, 0, .752), .24)
    ribs = 12; wave = lambda u: np.abs(np.sin(u * ribs * np.pi)); bow = lambda u, v, o: (np.cos(u * TAU) * 1.55 * v * (1 + .05 * wave(u) * v), np.sin(u * TAU) * 1.55 * v * (1 + .05 * wave(u) * v), 2.98 - .46 * v ** 2.1 + .075 * wave(u) * v + o)
    n.sheet(lambda u, v: bow(u, v, .012), 96, 12, S.IVORY, CLAY, True, .4, shut=True); n.sheet(lambda u, v: bow(u, v, -.012), 96, 12, S.IVORY, CLAY, False, .5, shut=True, glow=lambda u, v: S.ember(np.exp(-v * 1.5) * (.75 + .25 * wave(u)), .85 * np.exp(-v * 1.1)))
    n.tube([bow(np.array(a), np.array(1.), 0.) for a in np.linspace(0, 1, 97)], .014, 6, S.GOLDEN); n.lathe([(0, .05), (.05, .035), (.13, .012), (.16, 0)], 12, S.GOLDEN, GOLD, (0, 0, 2.98), .24)
    n.ball((0, 0, 2.42), .115, S.SOFT, GLOW, 10, glow=np.array([1., .74, .42]) * 2.2); S.LAMPS.append((n.frames[0][0] + [0, 0, 2.42], 17., .12)); n.ball((.20, .10, .84), .055, S.SOFT, GLOW, 7, glow=np.array([1., .74, .42]) * 2.0); n.lathe([(0, .05), (.012, .05), (.02, .015), (.04, .015)], 12, S.GOLDEN, GOLD, (.20, .10, .752), .24); S.LAMPS.append((n.frames[0][0] + [.20, .10, .93], 1.6, .06))
    for x, y, dye in ((-.22, .16, S.WHITE), (.02, -.29, lin("#3fa3a2")), (.30, -.12, S.WHITE)): n.lathe([(0, .055), (.006, .062), (.010, .02), (.02, .022), (.055, .040), (.085, .042), (.083, .036), (.03, .02)], 14, dye, CLAY, (x, y, .752), .2)
    n.lathe([(0, .05), (.02, .055), (.055, .12), (.062, .118), (.03, .06), (.025, 0)], 16, S.GOLDEN, GOLD, (-.10, -.06, .752), .24)
    for i in range(6): n.ball((-.10 + .05 * np.cos(i * 1.05), -.06 + .05 * np.sin(i * 1.05), .815 + .02 * (i % 2)), .030, lin(("#e8694a", "#f0a23c", "#c8415f")[i % 3]), CLAY, 6, .3)
    for j in range(3):
        a = j * TAU / 3 + .4; n.push((np.cos(a) * .84, np.sin(a) * .84, 0), a + np.pi / 2); n.lathe([(0, .19), (.015, .19), (.03, .03), (.38, .026), (.41, .12)], 18, S.GOLDEN, GOLD, rough=.24, evened=14); n.lathe([(.40, .0), (.405, .20), (.42, .235), (.45, .24), (.468, .22), (.475, 0)], 24, CLOTH, CLAY, rough=.7, evened=14)
        # (The back: a small shell behind whoever sits there.)
        back = lambda u, v, o: ((.235 + .05 * v + o) * np.sin((u - .5) * 2.7), -(.235 + .05 * v + o) * np.cos((u - .5) * 2.7), .44 + v * (.42 * np.cos((u - .5) * 2.5) ** .6 + .02))
        n.sheet(lambda u, v: back(u, v, .011), 24, 8, S.IVORY, CLAY, False, .35); n.sheet(lambda u, v: back(u, v, -.011), 24, 8, CLOTH, CLAY, True, .7); n.tube([back(np.array(u), np.array(1.), 0.) for u in np.linspace(0, 1, 25)], .013, 6, S.GOLDEN); n.pop()


# What there is: name: (how it is made, whether it lies in the water). A shop's opening looks back along y, in the game along z, towards whoever comes.
PIECES = dict(
    shelljewels=(shop("jewels"), False), shellfood=(shop("food"), False), shellvases=(shop("vases", seed=5), False),
    strip0=(strip(0), False), strip1=(strip(1), False), strip2=(strip(2), False), stripend=(end, False),
    isle=(isle, False), cafe=(cafe, False), planter=(lambda n: S.planted(n, (0, 0), 2.4, 1.35, rich=.8), False), boat=(lambda n: S.boat(n, (0, 0, .10), 0.), True),
)


def ground():
    """Pale stone under what stands, dark water under what swims."""
    for i, (_, wet) in enumerate(PIECES.values()):
        n = Net(); n.sheet(lambda u, v: (i * FAR + (u - .5) * FAR * .96, (v - .5) * FAR * .96, -.002 + 0 * u), 2, 2, lin("#12383c") if wet else lin("#9a9690"), CLAY); bake.mesh(f"ground{i}", n.joined(), bake.material(CLAY))


def lay(folder):
    some = bake.arg("only", ""); [PIECES.pop(k) for k in list(PIECES) if some and k not in some.split(",")]; s = bake.scene(int(bake.arg("samples", "48"))); s.cycles.use_denoising = False; s.cycles.use_adaptive_sampling = False; S.LAMPS.clear(); S.STOPS.clear(); js = []
    for i, (name, (make, _)) in enumerate(PIECES.items()): n = Net(11 + i); n.zone = 1; n.push((i * FAR, 0, 0)); make(n); n.pop(); j = n.joined(); j["which"] = np.full(len(j["p"]), i, "i4"); js.append(j)
    off = np.cumsum([0] + [len(j["p"]) for j in js]); j = {k: np.concatenate([q[k] for q in js]) for k in js[0] if k != "t"}; j["t"] = np.concatenate([q["t"] + o for q, o in zip(js, off)]); bake.say("shaped", len(j["p"]), "points,", len(j["t"]), "triangles"); ground()
    made = {k: bake.put(j, k, j["mat"] == k) for k in range(10)}; bake.lights(); lit = [k for k in (CLAY, SHELL, LEAF, STEEL, GOLD) if made.get(k)]
    if made[LEAF]: made[LEAF][0].visible_shadow = False
    own = {k: np.flatnonzero(made[k][1]["same"] == 0) for k in lit}; many = sum(len(v) for v in own.values()); side = int(np.ceil(np.sqrt(many))); onto = bpy.data.images.new("onto", side, side, float_buffer=True, alpha=False); onto.colorspace_settings.name = "Non-Color"; at = 0; tiny = []; white = bake.material(CLAY)
    for link in list(white.node_tree.links):
        if link.to_socket.name in ("Base Color", "Emission Color"): white.node_tree.links.remove(link)
    b = next(q for q in white.node_tree.nodes if q.type == "BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value = (1, 1, 1, 1); b.inputs["Emission Strength"].default_value = 0; z = white.node_tree.nodes.new("ShaderNodeTexImage"); z.image = onto; white.node_tree.nodes.active = z
    for k in lit:   # (As in bake.py: a tiny three-cornered piece for each point, with a dot of the picture for its own.)
        q = made[k][1]; w = own[k]; m = len(w); p, n = q["p"][w].astype(float), q["n"][w].astype(float); a = unit(np.cross(n, np.where(np.abs(n[:, 2:]) < .9, [[0, 0, 1.]], [[1., 0, 0]]))); c = np.cross(n, a); mid = p + n * .0035; ways = (0, 2.0944, 4.18879); v = np.stack([mid + (a * np.cos(x) + c * np.sin(x)) * .0008 for x in ways], 1).reshape(-1, 3); i = np.arange(at, at + m); at += m; x, y = (i % side + .5) / side, (i // side + .5) / side; d = 1.4 / side; uv = np.stack([np.stack([x + d * np.cos(z), y + d * np.sin(z)], 1) for z in ways], 1).reshape(-1, 2); none = np.zeros((m * 3, 3), "f")
        o = bake.mesh(f"tiny{k}", dict(p=v, n=np.repeat(n, 3, 0), t=np.arange(m * 3).reshape(-1, 3), dye=none + 1, glow=none, rough=np.ones(m * 3, "f"), uv=uv), white); tiny.append(o); [setattr(o, "visible_" + v, False) for v in ("camera", "diffuse", "glossy", "transmission", "volume_scatter", "shadow")]
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in tiny]; bpy.context.view_layer.objects.active = tiny[0]; b = s.render.bake; b.margin = 0; b.use_clear = True; sky = s.world.node_tree; back = next(q for q in sky.nodes if q.type == "BACKGROUND"); [sky.links.remove(l) for l in list(back.inputs[0].links)]
    def run():
        bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="IMAGE_TEXTURES"); got = np.empty(side * side * 4, "f"); onto.pixels.foreach_get(got); got = np.nan_to_num(got.reshape(-1, 4)[:, :3]).astype(float); out = np.zeros((len(j["p"]), 3)); at = 0
        for k in lit: q = made[k][1]; w = own[k]; v = np.zeros((len(q["p"]), 3)); v[w] = got[at:at + len(w)]; at += len(w); v = v[np.arange(len(v)) + q["same"]]; out[q["from"]] = v if k == LEAF else bake.evened(v, q["t"], q["n"], 8)
        return out
    back.inputs[0].default_value = (0, 0, 0, 1); lamps = run(); bake.say("the lamps' own light")
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == "LIGHT"]
    for m in bpy.data.materials:
        for q in m.node_tree.nodes if m.node_tree else []:
            if q.type == "BSDF_PRINCIPLED": q.inputs["Emission Strength"].default_value = 0
    back.inputs[0].default_value = (1, 1, 1, 1); s.cycles.samples //= 2; wide = run().mean(1); bake.say("how open each point lies")
    free = ~np.isin(j["mat"], lit); wide[free] = 1; lamps = lamps * np.where((j["mat"] == GOLD)[:, None], .5, 1.) * j["dye"] + np.where((j["mat"] == GLOW)[:, None], 0, j["glow"])
    for i, name in enumerate(PIECES):
        w = j["which"] == i; t = j["t"][w[j["t"][:, 0]]] - off[i]; p = j["p"][w] - [i * FAR, 0, 0]; n = j["n"][w]; turn = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); q = dict(p=turn(p), n=turn(n), t=t, dye=j["dye"][w], glow=j["glow"][w], mat=j["mat"][w], rough=j["rough"][w], sway=j["sway"][w], light=lamps[w], open=wide[w])
        with open(f"{folder}/{name}.bin", "wb") as f:
            import json; head = json.dumps(dict(name=name, points=len(p), corners=int(t.size))).encode(); head += b" " * (-(len(head) + 4) % 4); f.write(np.uint32(len(head)).tobytes() + head); [f.write(np.ascontiguousarray(q[k]).astype("<f4").tobytes()) for k in ("p", "n", "dye", "glow", "light", "open", "rough", "sway", "mat")]; f.write(t.astype("<u4").tobytes())
        bake.say(name, len(p), "points", len(t), "triangles; light up to", lamps[w].max().round(2), "open", wide[w].min().round(2), wide[w].mean().round(2))


if __name__ == "__main__": lay(sys.argv[1])
