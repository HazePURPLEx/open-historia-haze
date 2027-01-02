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
from grown import *
from grown import LAMPS, STOPS

keep = sys.argv; sys.argv = [keep[0], "none", *keep[1:]]; import bake; sys.argv = keep
FAR = 60.   # so far apart they stand while their light is worked out


def shop(sort, plants=.45, seed=3):
    def f(n):
        S.shop(n, (0, 0), 0., sort, 1., seed, plants=plants, over=1.5, high=3.15, wide=1.95, back=1.7, alone=True); lamp_at(n, (0, -.9, 2.45), 30., .9); lamp_at(n, (0, .5, 2.2), 13., .6)
    return f


def lip(n, x, y0, y1, out, high=.46):
    """One long edge of a bed: the folded lip of a shell, its folds as wide that pieces of four metres run on. out: 1 or -1, to which side it looks."""
    m = round((y1 - y0) / .5); f = lambda u: .5 + .5 * np.cos(u * TAU * m); g = lambda u, v, o=0.: (x + out * (-.10 + .13 * v ** 1.8 + .095 * f(u) * v ** 1.1 + .016 * grew(v, 5) * f(u) + o), mix(y0, y1, u), high * np.sin(v * np.pi / 2) ** 1.2 + .035 * f(u) * v ** 4); c = hue("#b8776a", "#e9c3b0", "#f6ece2", "#fffaf2")
    n.sheet(g, m * 9, 30, lambda u, v: tuple(k * (.66 + .34 * f(u)) * (.74 + .26 * grew(v, 5)) for k in c(v)), PEARL, out < 0, .2, glow=lambda u, v: tuple(k * .11 * (1 - f(u)) ** 2 * np.exp(-((v - .12) / .20) ** 2) for k in TIDE)); u = np.linspace(0, 1, m * 9 + 1); n.tube(np.stack(g(u, np.ones(len(u)), -.012), -1), .016, 8, MILK, PEARL, .14); n.sheet(lambda u, v: g(u, 1 - .35 * v, -.028), m * 9, 5, MILK, PEARL, out > 0, .2); n.sheet(lambda u, v: (x + out * (.03 * v - .075), mix(y0, y1, u), .010 + 0 * u), 12, 1, TIDE, GLOW, out > 0, glow=TIDE * 1.5)


def strip(seed):
    """Four metres of a planted bed, six metres wide, that runs on at both ends."""
    def f(n):
        n.zone = 0; r = n.r; [lip(n, s * 3.0, -2, 2, s) for s in (-1, 1)]; n.sheet(lambda u, v: ((v - .5) * 5.8, (u - .5) * 4, .34 + .16 * np.sin(v * np.pi)), 10, 14, lin("#16282c"), CLAY, False, .9); sorts = ["jade", "rose", "deep", "ember", "ivory"]
        for i in range(5): y = (i + .5) / 5 * 3.9 - 1.95; (S.plume(n, (r.uniform(-.9, .9), y, .45), r.uniform(1.0, 1.5), 9, sorts[(i + seed) % 3 * 2 % 4]) if (i + seed) % 2 else bush(n, (r.uniform(-1.1, 1.1), y, .42), r.uniform(.6, .85), r.uniform(.5, .8), 16, sorts[(i + seed) % 4], sorts[(i + seed + 1) % 5]))
        for s in (-1, 1):
            for i in range(3): x, y = s * r.uniform(1.7, 2.1), (i + r.uniform(.3, .7)) * 1.3 - 1.95; (bush(n, (x, y, .38), .42, .36, 12, sorts[(i + seed + (s > 0)) % 4], "ivory") if i % 2 else S.plume(n, (x, y, .38), .75, 7, sorts[(i + seed) % 3]))
            for i in range(4): bush(n, (s * r.uniform(2.45, 2.65), i - 1.5 + r.uniform(-.2, .2), .34), .24, .20, 8, sorts[(i * 2 + seed) % 4])
            m = 5; p = np.stack([s * r.uniform(1.6, 2.5, m), r.uniform(-1.8, 1.8, m), r.uniform(.75, 1.05, m)], -1); [n.tube([[a, b, .36], [a * .98, b, c]], .005, 4, lin(LEAVES["jade"][2]), LEAF, .4, sway=.08) for a, b, c in p]; dishes(n, p, np.stack([np.full(m, s * 1.), 0 * p[:, 0], np.full(m, .9)], -1), .07, "rose"); [lamp_at(n, (s * 2.35, y, .95), 5., .12) for y in (-1, 1)]
    return f


def end(n):
    """What shuts such a bed."""
    for s in (-1, 1): n.push((0, s * .10, 0), np.pi / 2); lip(n, 0., -3.03, 3.03, -s); n.pop()


def isle(n):
    """A round bed for the middle of a street, with a light in it: 2.7 across."""
    n.zone = 0; r = n.r; top = clambed(n, 2.62, 2.62, .46, 20); seabell(n, 4.4); sorts = ["jade", "rose", "deep"]
    for i in range(6): a = i * TAU / 6 + .3; p = (np.cos(a) * .72, np.sin(a) * .72, top - .04); (S.plume(n, p, r.uniform(.7, .95), 8, sorts[i % 3]) if i % 2 else bush(n, p, .42, r.uniform(.32, .45), 13, ["rose", "ember", "deep"][i // 2], "ivory"))
    for i in range(9): a = i * TAU / 9; bush(n, (np.cos(a) * 1.02, np.sin(a) * 1.02, top - .03), .20, .16, 8, sorts[i % 3])
    a = r.uniform(0, TAU, 7); p = np.stack([np.cos(a) * .95, np.sin(a) * .95, r.uniform(.72, .95, 7)], -1); [n.tube([[x, y, top], [x, y, z]], .005, 4, lin(LEAVES["jade"][2]), LEAF, .4, sway=.08) for x, y, z in p]; dishes(n, p, np.stack([np.cos(a), np.sin(a), np.full(7, .8)], -1), .07, "rose")


def pot(n): z = clambed(n, .72, .72, .40); S.plume(n, (0, 0, z), .75, 7, "jade"); bush(n, (0, 0, z - .04), .24, .16, 8, "rose"); lamp_at(n, (0, -.2, .8), 3., .1)


def tree(sort, high):
    """(A tree has light of its own in its bell and hangs on nobody's lamps.)"""
    def f(n): n.zone = 0; belltree(n, (0, 0, 0), high, sort, light=1.4); lamp_at(n, (0, 0, high * .72), high * 2.2, .2)
    return f


# What there is: name: (how it is made, whether it lies in the water). A shop's opening looks back along y, in the game along z, towards whoever comes.
PIECES = dict(
    shelljewels=(shop("jewels"), False), shellfood=(shop("food", plants=.3), False), shellvases=(shop("vases", seed=5), False),
    strip0=(strip(0), False), strip1=(strip(1), False), strip2=(strip(2), False), stripend=(end, False),
    isle=(isle, False), cafe=(lambda n: nook(n, 3, seed=0), False), cafe1=(lambda n: nook(n, 3, seed=1), False), coraltable=(table, False), shellseat=(seat, False), bellroof=(parasol, False), seabell=(seabell, False),
    lamppost=(twinbell, False), pillar=(pillar, False),
    reeflanding=(lambda n: S.landing(n, (0, 0, 0), 0.), True), landbud=(bud, False), quaywall=(lambda n: S.parapet(n, -.24, -2., 2.), False), lightveil=(lambda n: S.veil(n, 0., -3.8, 3.8), False),
    planter=(lambda n: garden(n, 2.4, 1.35), False), clampot=(pot, False), belltree0=(tree("rose", 5.5), False), belltree1=(tree("jade", 4.6), False), belltree2=(tree("ivory", 7.), False), boat=(lambda n: S.boat(n, (0, 0, .02), 0.), True),
)


FINE = dict(shelljewels=.58, shellfood=.48, shellvases=.68, strip0=.72, strip1=.72, strip2=.72, isle=.82, cafe=.88, cafe1=.88, reeflanding=.9)   # (a thing may have 65,000 points at most, so its bent sheets are a little coarser)


def ground():
    """Pale stone under what stands, dark water under what swims."""
    for i, (_, wet) in enumerate(PIECES.values()):
        n = Net(); n.sheet(lambda u, v: (i * FAR + (u - .5) * FAR * .96, (v - .5) * FAR * .96, -.002 + 0 * u), 2, 2, lin("#12383c") if wet else lin("#9a9690"), CLAY); bake.mesh(f"ground{i}", n.joined(), bake.material(CLAY))


def lay(folder):
    some = bake.arg("only", ""); [PIECES.pop(k) for k in list(PIECES) if some and k not in some.split(",")]; s = bake.scene(int(bake.arg("samples", "48"))); s.cycles.use_denoising = False; s.cycles.use_adaptive_sampling = False; S.LAMPS.clear(); S.STOPS.clear(); js = []
    for i, (name, (make, _)) in enumerate(PIECES.items()): n = Net(11 + i); n.zone = 1; n.fine = FINE.get(name, 1.); n.push((i * FAR, 0, 0)); make(n); n.pop(); j = n.joined(); j["which"] = np.full(len(j["p"]), i, "i4"); js.append(j)
    off = np.cumsum([0] + [len(j["p"]) for j in js]); j = {k: np.concatenate([q[k] for q in js]) for k in js[0] if k != "t"}; j["t"] = np.concatenate([q["t"] + o for q, o in zip(js, off)]); bake.say("shaped", len(j["p"]), "points,", len(j["t"]), "triangles"); ground()
    made = {k: bake.put(j, k, j["mat"] == k) for k in range(11)}; bake.lights(); lit = [k for k in (CLAY, PEARL, SHELL, LEAF, STEEL, GOLD) if made.get(k)]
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
