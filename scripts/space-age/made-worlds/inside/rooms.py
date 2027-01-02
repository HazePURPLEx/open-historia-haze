# Open Historia — made worlds: the rooms behind the windows of the Liss' towers and upper floors (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 rooms.py <folder> [n]      Eight rooms, furnished and lit, each seen once from outside: a picture, and below it how deep everything in it lies, all in one sheet, rooms.webp. made/fine.js looks into them.
# A room is 5 wide, 3.67 high and 4.2 deep (behind a window it is drawn a fifth larger); x to the right as one looks in, z inwards.
import os
import sys
import numpy as np
import parts as P
import train
from art import place
from clay import TURN, Clay, lin, luck

GOLD, PEARL, GREEN, TEAL = P.GOLD, P.PEARL, P.GREEN, P.TEAL
X, HIGH, DEEP, BACK, WIDE, TALL = 2.5, 3.67, 4.2, 5.8, 512, 384
arc = P.arc


def shell(k, wall, floor="stone", dye="#cfc9ba", cove="#ffd9a0", back=None, frame=True):
    """Bare: a floor, walls with panels in gold, a ceiling with light behind a ledge and a bow of light in its middle."""
    k.flat((-X, 0, -.1), (X, 0, -.1), (-X, 0, DEEP), floor, dye, out=(0, 1, 0), small=False); top = HIGH - .012; k.flat((-X, top, -.1), (X, top, -.1), (-X, top, DEEP), "shell", "#e9e6dc", out=(0, -1, 0), small=False)
    for e in (-1, 1):
        k.flat((e * X, 0, -.1), (e * X, 0, DEEP), (e * X, HIGH, -.1), "shell", wall, out=(-e, 0, 0), small=False); k.box((e * X, 3.02, 0), (e * (X - .20), 3.10, DEEP), "shell", PEARL, r=.02, small=False); k.box((e * (X - .20), 3.03, 0), (e * (X - .215), 3.09, DEEP), "gold", GOLD, r=.004, small=True); k.flat((e * (X - .03), 3.11, 0), (e * (X - .03), 3.11, DEEP), (e * (X - .15), 3.11, 0), "glow", lin(cove, 9.0), out=(0, 1, 0)); k.box((e * X, .10, 0), (e * (X - .03), .14, DEEP), "gold", GOLD, r=.005, small=True)
        for z in (.35, 1.65, 2.95): k.tube([(e * (X - .012), y, w) for y, w in ((.40, z), (2.75, z), (2.75, z + 1.05), (.40, z + 1.05))], .012, "gold", GOLD, 5, 4 * 6, shut=True)
    # (Rings laid into the ceiling: it is what one sees most of from the street.)
    for r, w, mat, d in ((1.55, .02, "gold", GOLD), (1.35, .045, "glow", lin(cove, 5.0)), (1.18, .02, "gold", GOLD)): k.sheet(lambda u, v, r=r, w=w: (np.cos(u * TURN) * (r + w * (2 * v - 1)), top - .012 + 0 * u, 2.05 + np.sin(u * TURN) * (r + w * (2 * v - 1))), 64, 1, mat, d, out=(0, -1, 0))
    k.flat((-X, 0, DEEP), (X, 0, DEEP), (-X, HIGH, DEEP), "shell", back or wall, out=(0, 0, -1), small=False)
def picture(k, x, y, w, h, name, mat="art", z=DEEP): k.box((x - w / 2 - .03, y - h / 2 - .03, z - .03), (x + w / 2 + .03, y + h / 2 + .03, z - .06), "gold", GOLD, r=.01, small=False); k.flat((x - w / 2, y - h / 2, z - .064), (x + w / 2, y - h / 2, z - .064), (x - w / 2, y + h / 2, z - .064), mat, "#ffffff", out=(0, 0, -1), small=False, uv=place(name))
def rug(k, x, z, r, name="shells", s=1.0): k.sheet(lambda u, v: (x + np.cos(u * TURN) * r * v, .012 + 0 * u, z + np.sin(u * TURN) * r * v * s), 44, 5, "print", "#ffffff", out=(0, 1, 0), small=False, uv=lambda u, v: place(name, .004)(.5 + .48 * np.cos(u * TURN) * v, .5 + .48 * np.sin(u * TURN) * v))


def sofa(k, w=2.6, dye=TEAL, bow=.35):
    """Bent round whoever sits in it, cushions on it, light under it."""
    line = lambda u: ((u - .5) * w, -bow * (2 * u - 1) ** 2)
    prof = np.array([[-.42, .20], [-.46, .34], [-.40, .43], [.10, .45], [.22, .52], [.30, .80], [.38, .86], [.44, .78], [.40, .20]])
    def fn(u, v): t = v * (len(prof) - 1); i = np.clip(t.astype(int), 0, len(prof) - 2); f = t - i; f = f * f * (3 - 2 * f); z = prof[i, 0] + (prof[i + 1, 0] - prof[i, 0]) * f; y = prof[i, 1] + (prof[i + 1, 1] - prof[i, 1]) * f; e = np.clip(np.minimum(u, 1 - u) * 14, 0, 1) ** .5; x, b = line(u); return x, .2 + (y - .2) * (.55 + .45 * e), z + b
    k.sheet(fn, 48, 32, "velvet", dye, away=(0, .3, 0), small=False); k.sheet(lambda u, v: (line(u)[0] * .96, .19 + 0 * u, line(u)[1] - .36 + .7 * v), 24, 1, "glow", lin("#a8f4ec", 3.0), out=(0, -1, 0))
    for q, (x, d) in enumerate(((-.38, "#d98a66"), (-.27, PEARL), (.36, "#8ed0c8"), (.02, "#e2c25a"))):
        with k.at((x * w, .62, line(np.array([x + .5]))[1][0] + .10), x, 1, -.35): k.ball((0, 0, 0), [.22, .20, .085], "velvet", d, 16, 10)


def bed(k):
    k.box((-.95, .26, -2.1), (.95, .36, .02), "pearl", PEARL, r=.05, small=False); k.box((-.92, .36, -2.08), (.92, .60, 0), "silk", "#f1ede2", r=.10, small=False, nseg=2); k.flat((-.85, .25, -2.0), (.85, .25, -2.0), (-.85, .25, -.1), "glow", lin("#a8f4ec", 3.5), out=(0, -1, 0))
    k.sheet(lambda u, v: ((u - .5) * 2.06, .625 + .018 * np.sin(u * 19 + v * 7) * np.sin(v * 13) - .30 * np.clip(np.abs(2 * u - 1) * 7.5 - 6.4, 0, 1), -2.13 + 1.45 * v), 60, 30, "velvet", "#1f6f74", out=(0, 1, 0), small=False); k.sheet(lambda u, v: ((u - .5) * 2.04, .638 + .01 * np.sin(u * 23), -.70 + .16 * v), 40, 3, "silk", "#e9c98a", out=(0, 1, 0), small=False)
    for x in (-.45, .45): k.ball((x, .70, -.22), [.36, .12, .20], "silk", "#fbf8ef", 20, 12)
    for n in range(9): a = np.pi * (n + .5) / 9; k.sheet(lambda u, v, a=a: ((np.cos(a) + (u - .5) * .30 * v ** .8 * np.sin(a)) * 0 + np.cos(a + (u - .5) * .33) * 1.15 * v, .45 + np.sin(a + (u - .5) * .33) * 1.25 * v, .05 - .06 * np.sin(np.pi * u)), 6, 6, "velvet", "#e8d8bd" if n % 2 else "#d9b98a", out=(0, 0, -1), small=False)


def chair(k): 
    with k.at((0, -train.FLOOR, 0)): train.seat_free(k)


def green(k, x, z, h=1.5, seed=1, pot=PEARL):
    with k.at((x, 0, z)): k.lathe([[0, .16], [.03, .19], [.30, .26], [.44, .21], [.46, .19], [.40, .1]], "glaze", pot, 24, soft=2, small=False); P.leafy(k, (0, .40, 0), 18, h, seed, hang=False, wide=.20)


def wares(k, x0, x1, y, z, seed=0):
    """What people keep on a shelf: jars, a bowl, a bottle, something green, room between."""
    x = x0 + .12; n = 0
    while x < x1 - .1:
        s = luck(n, seed, y); w = .20
        with k.at((x, y, z), s * 6):
            if s < .22: P.jar(k, .18 + .06 * s, .06, ["#2f8f86", "#d8842c", "#efe4cc"][n % 3])
            elif s < .42: P.bowl(k, .12, .08, dye=[PEARL, TEAL, "#d98a66"][n % 3]); w = .30
            elif s < .58: P.bottle(k, .30, .045, ["#1d6a5c", "#c9a83a", "#2f6f8f"][n % 3])
            elif s < .74: k.lathe([[0, .05], [.05, .08], [.16, .10], [.27, .045], [.33, .055]], "glaze", ["#8ed0c8", "#e8d8b0", "#1c5a66"][n % 3], 20, soft=3)
            elif s < .86: P.bowl(k, .07, .08, dye=PEARL); P.leafy(k, (0, .07, 0), 7, .26, n + seed, hang=False, wide=.09); w = .30
            else: w = .26
        x += w + .10 * luck(n, seed, 5); n += 1


def shelves(k, x0, x1, ys, z=DEEP, seed=0, deep=.32):
    for i, y in enumerate(ys): k.box((x0, y - .035, z - deep), (x1, y, z - .02), "stone", PEARL, r=.012, small=False); k.flat((x0 + .03, y - .04, z - .10), (x1 - .03, y - .04, z - .10), (x0 + .03, y - .04, z - .06), "glow", lin("#ffe2b0", 4.0), out=(0, -1, 0)); wares(k, x0, x1, y, z - deep / 2, seed + i * 7)


def living(k):
    shell(k, "#dcd8ca", "wood", "#a5805a", back="#8fb3ac"); rug(k, -.1, 2.1, 1.7); picture(k, 0, 1.85, 2.3, 1.1, "tide")
    with k.at((0, 0, 3.45)): sofa(k, 2.7)
    with k.at((-.1, 0, 1.9)): P.disc(k, .50, .40)
    with k.at((-.25, .40, 1.85)): P.bowl(k, .13, .09, dye=TEAL)
    with k.at((.1, .40, 1.9)): P.bottle(k, .28, .04, "#c9a83a")
    with k.at((-1.65, 0, 1.7), -1.9): chair(k)
    with k.at((1.55, 0, 1.6), -.9): P.pouf(k, .42, .40, "#c9824a")
    green(k, 2.05, 3.5, 1.9, 3); green(k, -2.05, 3.7, 1.5, 5, TEAL); P.hoop(k, (-.1, 2.65, 2.0), .62)
    P.lamp_bubble(k, (1.75, 1.75, 2.7), .15)
def sleeping(k):
    shell(k, "#b9ccc8", "wood", "#8f7458", back="#2a6266"); rug(k, 0, 1.9, 1.9, "floor2")
    with k.at((0, 0, 4.05), 0, 1.12): bed(k)
    for x in (-1.55, 1.55):
        with k.at((x, 0, 3.75)): P.disc(k, .30, .52, .04)
        P.lamp_bubble(k, (x, 1.15, 3.7), .15)
    P.curtain(k, -2.45, -1.75, .05, 3.3, .3, "#efe6d2", 7); P.curtain(k, 1.75, 2.45, .05, 3.3, .3, "#efe6d2", 7); green(k, 2.05, 2.4, 1.5, 8); P.hoop(k, (0, 2.75, 2.2), .5)
def eating(k):
    shell(k, "#e2ddcd", "stone", "#b9b2a2", back="#d8cdb4"); k.box((-2.3, 0, 3.6), (2.3, .92, 4.18), "lacquer", GREEN, r=.03, small=False); k.box((-2.34, .92, 3.55), (2.34, .97, DEEP), "stone", PEARL, r=.012, small=False); shelves(k, -2.2, 2.2, (1.6, 2.15), seed=2); wares(k, -2.1, 1.2, .97, 3.85, 31)
    with k.at((0, 0, 1.95)):
        P.disc(k, .85, .74)
        for n in range(5):
            with k.at((np.cos(n * 1.2566 + .3) * 1.25, 0, np.sin(n * 1.2566 + .3) * 1.1), -n * 1.2566 - .3 + np.pi): chair(k)
            with k.at((np.cos(n * 1.2566 + .3) * .58, .74, np.sin(n * 1.2566 + .3) * .58)): P.bowl(k, .11, .04)
        with k.at((0, .74, 0)): P.bowl(k, .19, .11, dye=TEAL); P.heap(k, .15, .09, lambda n, s=0: P.fruit_round(k, .05, "#e0a13e"), 12, .05)
    for x, y in ((-.5, 2.15), (.05, 2.4), (.55, 2.1)): P.lamp_bubble(k, (x, y, 1.95), .18)
    green(k, -2.1, 2.9, 1.5, 9)
def reading(k):
    shell(k, "#a9bfb8", "wood", "#8a6848", back="#24565b"); shelves(k, -2.3, 2.3, (.5, 1.05, 1.6, 2.15, 2.7), seed=11, deep=.36); rug(k, .2, 1.9, 1.6, "floor")
    with k.at((.95, 0, 2.2), 2.4, 1.15): chair(k)
    with k.at((-.85, 0, 2.0)): P.pouf(k, .46, .42, "#c9824a")
    with k.at((.1, 0, 2.6)): P.disc(k, .30, .55, .04)
    with k.at((.1, .55, 2.6)): P.bowl(k, .09, .08, dye=PEARL)
    P.lamp_bubble(k, (.55, 1.8, 2.6), .19); P.hoop(k, (0, 2.75, 1.9), .55); green(k, -2.0, 2.9, 1.9, 12); green(k, 2.1, 2.7, 1.2, 13, TEAL)
def working(k):
    shell(k, "#d5dcd6", "stone", "#9fb0ae", cove="#c9fbf2", back="#4f8a8c"); bent = lambda u: 2.85 - .35 * (2 * u - 1) ** 2; k.sheet(lambda u, v: ((u - .5) * 3.3, .76 + 0 * u, bent(u) + .6 * v), 24, 1, "stone", PEARL, out=(0, 1, 0), small=False); k.sheet(lambda u, v: ((u - .5) * 3.3, .68 + .08 * v, bent(u)), 24, 1, "gold", GOLD, out=(0, 0, -1), small=False); k.box((-.18, 0, 3.0), (.18, .69, 3.2), "pearl", PEARL, r=.08, small=False)
    for x, t, n in ((-1.1, .4, "till"), (0, 0, "menu"), (1.1, -.4, "line")):
        with k.at((x, 1.5, 3.3 - .12 * abs(x)), t): k.flat((-.50, -.36, 0), (.50, -.36, 0), (-.50, .36, 0), "screen", lin("#ffffff", 2.4), out=(0, 0, -1), uv=place(n))
    with k.at((0, 0, 2.1), -np.pi / 2, 1.1): chair(k)
    picture(k, 0, 2.5, 2.6, .5, "shells", "shoal"); shelves(k, 1.5, 2.3, (1.0, 1.55, 2.1), seed=21); green(k, -2.05, 3.5, 2.0, 14); green(k, 2.1, 1.7, 1.3, 15, TEAL); P.hoop(k, (0, 2.75, 2.0), .7, "#d8fbf2")
def music(k):
    shell(k, "#cfc4ac", "wood", "#9a6f48", back="#8f4f38"); rug(k, 0, 2.1, 1.9, "shells"); picture(k, -1.05, 1.8, 1.4, 1.4, "tide")
    with k.at((.95, 0, 2.7), .4, 1.15):
        side = [(-.45, .1), (-.55, .7), (-.35, 1.5), (.05, 1.95), (.50, 1.80), (.62, 1.5)]; k.tube([(x, y, 0) for x, y in side], .045, "gold", GOLD, 9, 30); k.tube([(-.45, .1, 0), (.10, .25, 0), (.62, 1.5, 0)], .06, "wood", "#6b3f22", 9, 16); k.ball((-.1, .10, 0), [.42, .10, .20], "wood", "#6b3f22", 18, 8)
        for n in range(11): a = (n + 1) / 12; k.tube([(-.35 + .92 * a, .15 + 1.25 * a * a, 0), (-.42 + .95 * a, 1.45 + .45 * np.sin(np.pi * (a * .8 + .1)), 0)], .004, "glow", lin("#c9fff6", 2.5), 4, 1)
    for x, z, d in ((-1.0, 1.6, TEAL), (-.3, 2.8, "#d98a66"), (-1.6, 2.7, "#e8d8b0"), (.6, 1.3, "#8ed0c8")):
        with k.at((x, 0, z)): P.pouf(k, .40, .34, d)
    for x, y in ((-1.4, 2.35), (-.5, 2.65), (.5, 2.45), (1.5, 2.7)): P.lamp_bubble(k, (x, y, 2.2), .15)
    green(k, 2.1, 3.7, 1.9, 17); green(k, -2.15, 3.8, 1.2, 18, TEAL)
def growing(k):
    shell(k, "#dfe6df", "stone", "#a9b5a8", back="#cfe0d6")
    for x, z, h, s in ((-1.9, 3.1, 2.1, 1), (-1.2, 3.8, 1.7, 2), (1.9, 2.9, 2.0, 3), (1.2, 3.8, 2.3, 4), (-2.1, 1.7, 1.4, 5), (2.1, 1.4, 1.3, 6), (.1, 3.9, 1.6, 7)): green(k, x, z, h, s, [PEARL, TEAL, "#d98a66"][s % 3])
    for x, y, z in ((-1.2, 2.5, 2.0), (.1, 2.75, 2.8), (1.3, 2.4, 1.8), (-.4, 2.6, 1.2), (1.9, 2.7, 3.0)):
        with k.at((x, y, z)): P.bowl(k, .24, .15, dye=TEAL); P.leafy(k, (0, .12, 0), 20, 1.0, int(x * 9) + 40, hang=True, wide=.12); k.lathe([[-.02, .10], [-.016, .16]], "glow", lin("#a8f4ec", 5.0), 24)
    with k.at((0, 0, 2.1)): P.disc(k, .45, .42)
    with k.at((-.95, 0, 2.2), -.3): chair(k)
    with k.at((.95, 0, 2.2), np.pi + .3): chair(k)
def bathing(k):
    shell(k, "#bcd6d2", "stone", "#d9d4c6", cove="#d8fbf2", back="#1d5a60"); picture(k, 0, 2.05, 2.8, 1.3, "shells", "shoal")
    with k.at((0, 0, 2.55)): k.lathe([[.12, .5], [.14, 1.0], [.40, 1.22], [.66, 1.26], [.70, 1.22], [.66, 1.12], [.35, 1.05]], "pearl", PEARL, 60, soft=3, small=False); k.lathe([[.10, .5], [.11, .95]], "glow", lin("#a8f4ec", 4.0), 48); k.lathe([[.695, 1.20], [.71, 1.235]], "gold", GOLD, 60); k.sheet(lambda u, v: (np.cos(u * TURN) * 1.13 * v, .60 + .006 * np.sin(v * 40), np.sin(u * TURN) * 1.13 * v), 48, 14, "glaze", "#58c4be", out=(0, 1, 0), small=False)
    with k.at((-1.85, 0, 1.8)): P.disc(k, .34, .62, .04)
    with k.at((-1.85, .62, 1.8)): P.folded(k, 4, .34, .26, ["#f1ede2", "#8ed0c8"], seed=4)
    green(k, 2.0, 3.6, 2.1, 19); green(k, -2.1, 3.7, 1.7, 20, TEAL)
    for x, y in ((1.3, 2.5), (-1.2, 2.7), (.2, 2.6)): P.lamp_bubble(k, (x, y, 2.4), .16)


ROOMS = [living, sleeping, eating, reading, working, music, growing, bathing]
RANGE = 4.0


def render(folder, only=None):
    import bake
    import bpy
    os.makedirs(folder, exist_ok=True); names = [only] if only is not None else range(len(ROOMS)); sheet_ = np.zeros((TALL * 4, WIDE * 4, 3))
    for n in names:
        k = Clay(); k.part = "room"; ROOMS[n](k); s = bake.scene(64, WIDE, TALL); made = bake.groups(k, bake.sheet_of(os.path.join(folder, "art.webp"))); bake.light(dict(lamps=[dict(at=(-1.0, 2.55, 1.6), power=150, size=.4), dict(at=(1.0, 2.55, 2.5), power=150, size=.4)])); w = s.world.node_tree.nodes["Background"].inputs; w[0].default_value = (.10, .22, .25, 1); w[1].default_value = .25
        e = bake.eye((0, HIGH / 2, -BACK), (0, HIGH / 2, 5)); e.data.lens_unit = "MILLIMETERS"; e.data.sensor_fit = "HORIZONTAL"; e.data.sensor_width = 36; e.data.lens = 36 * BACK / (2 * X); wide, high = 2 * X / WIDE, HIGH / TALL; s.render.pixel_aspect_x, s.render.pixel_aspect_y = max(1, wide / high), max(1, high / wide)
        seen = bake.picture(folder, WIDE, TALL, 64); far = bake.depth_of()
        for (_part, how, _small), (o, _j) in made.items(): o.hide_render = how in (3, 4); o.data.materials[0] = far
        deep = np.clip(bake.picture(folder, WIDE, TALL, 1, True)[..., :1] / DEEP, 0, 1); y, x = (n // 4) * TALL, (n % 4) * WIDE; sheet_[y:y + TALL, x:x + WIDE] = np.sqrt(np.clip(seen / RANGE, 0, 1)); sheet_[y + 2 * TALL:y + 3 * TALL, x:x + WIDE] = deep; print("room", n, sum(len(j["t"]) for _, j in made.values()))
    from PIL import Image
    Image.fromarray(np.clip(np.round(sheet_ * 255), 0, 255).astype("u1")).save(os.path.join(folder, "rooms.webp" if only is None else f"room{only}.webp"), quality=94, method=5)


if __name__ == "__main__": render(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else None)
