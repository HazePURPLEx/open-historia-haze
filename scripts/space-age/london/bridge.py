# Open Historia — London: London Bridge and what one sees from it down the river (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python bridge.py <folder with map.json>      writes bridge.bin
# He stands on the pavement by the river's lower side. x: to the south along the bridge; y: ahead, down the river to Tower Bridge; z 0: the road. The bridge of 1973: 32 metres wide, plain concrete and granite, a steel rail.
import json
import os
import sys
import numpy as np
from forms import *
import mapped

MIDDLE, SOUTH = np.array([-4., -30.]), np.array([-.2725, -.9621]); AHEAD = np.array([-SOUTH[1], SOUTH[0]]); RIVER, LAND, HALF, KERB = -10.5, -6., 16., 10.
here = lambda q: (np.asarray(q, float) - MIDDLE) @ np.stack([SOUTH, AHEAD], 1)
STONE, DARK, STEEL = lin("#b9b2a5"), lin("#1c1d20"), lin("#b9bdc2")


def deck(n, x0=-135, x1=150):
    for s in (-1, 1):
        a, b = sorted((s * KERB, s * (HALF - .1))); n.face((x0, a, .13), (x1, a, .13), (x1, b, .13), (x0, b, .13), "#a7a399", SLAB, .5, on=(x0, a)); k = (s * KERB - .0, s * (KERB - .3)); n.block(x0, x1, min(k), max(k), -.02, .125, "#a9a9ab", GRANITE, .55, skip="ulr")
        y = s * HALF; n.push((0, y, 0), 0 if s < 0 else np.pi)
        # The parapet: granite with a rounded steel rail on short posts.
        n.wall(x0, x1, .13, .80, .16, [], "#a19d98", GRANITE, .35, 6, flip=False); n.pop(); n.push((0, y, 0), np.pi if s < 0 else 0); n.wall(x0, x1, .13, .80, -.16, [], "#a19d98", GRANITE, .32, 6); n.block(x0, x1, -.22, .22, .80, .88, "#b4b0aa", GRANITE, .30, skip="ulr")
        for x in np.arange(x0 + 1, x1, 2.4): n.bar([[x, 0, .86], [x, 0, 1.13]], .022, 10, STEEL, METAL, .22); n.block(x - 1.215, x - 1.195, -.166, -.155, .14, .79, "#3b3a3a", PAINT, .8, skip="btulr")
        n.bar([[x0, 0, 1.17], [x1, 0, 1.17]], .052, 20, STEEL, METAL, .20); n.pop()
        for x in np.arange(-132, 145, 24.): lamp(n, x, s * (KERB + .55), s)
        n.block(x0, x1, s * HALF - .3 if s > 0 else s * HALF - .5, s * HALF + .5 if s > 0 else s * HALF + .3, -2.2, .1, STONE * .6, RENDER, .8, skip="tlr")
    n.face((x0, -KERB, 0), (x1, -KERB, 0), (x1, KERB, 0), (x0, KERB, 0), "#6f7174", ROAD, .5, on=(x0, -KERB))
    for x in np.arange(x0, x1, 6.): n.face((x, -.06, .004), (x + 4, -.06, .004), (x + 4, .06, .004), (x, .06, .004), "#c9c8c0", ROAD, .5)
    for s in (-1, 1):
        for k in (.32, .56): y = s * (KERB - .3 - k); n.face((x0, y - .05, .004), (x1, y - .05, .004), (x1, y + .05, .004), (x0, y + .05, .004), "#a3241c", ROAD, .5)   # (No stopping: a red route.)


def lamp(n, x, y, s):
    n.turned([(.13, .0), (.13, .16), (.20, .16), (.24, .11), (1.1, .10), (1.16, .075), (8.9, .05)], 16, "#3a3d42", METAL, (x, y, 0), .35); n.bar([[x, y, 8.8], [x, y - s * .25, 9.15], [x, y - s * 1.5, 9.35]], .035, 10, "#3a3d42", METAL, .35); n.block(x - .15, x + .15, y - s * 1.0 - .42, y - s * 1.0 + .42 - .3, 9.27, 9.36, "#2c2e32", METAL, .4)
    n.block(x - .12, x + .12, y - s * 1.0 - .38, y - s * 1.0 + .08, 9.255, 9.272, "#ffffff", GLOW, .5, glow=np.array([1., .82, .60]) * 40); n.lamp((x, y - s * 1.1, 9.1), 105., (1., .90, .77), .2)


def bin_(n, x, y): n.turned([(.13, 0), (.13, .27), (.2, .29), (1.0, .29), (1.03, .31), (1.09, .31), (1.12, .26), (1.12, 0)], 24, "#15171a", METAL, (x, y, 0), .4)


# (Those that have a shape of their own: where they stand, and how far round that nothing of the map is taken.)
OWN = [(-263, 778, 150), (-18, 888, 70), (140, 700, 34), (-472, 170, 42), (-862, 291, 40), (-754, 186, 40), (322, 182, 52)]


def house(n, q, foot, high, far, pick):
    """Three kinds: glass offices, stone with cornices and its feet lit, brick with sash windows. How rough a wall is said to be tells look.js which."""
    from shapely.geometry import Polygon
    p = Polygon(q).buffer(0); p = max(p.geoms, key=lambda g: g.area) if hasattr(p, "geoms") else p
    if p.is_empty or p.area < 12 or high < 2: return
    dice = pick.uniform(); kind = "glass" if high > 45 or dice < .36 else "stone" if dice < .76 and high < 27 else "brick" if high < 27 else "glass"; shade = pick.uniform(.7, 1.15); first = len(n.parts); top = foot + high; ring = lambda g: np.array(g.exterior.coords)
    dye = dict(glass=np.array([.035, .042, .05]), stone=[lin("#b8ab94"), lin("#a99f8e"), lin("#c2b8a2")][pick.integers(3)], brick=[lin("#a98a66"), lin("#9b7257"), lin("#ab9472")][pick.integers(3)])[kind] * shade
    n.rise(ring(p), foot, top, dye, PANES, pick.uniform(0, .88) if kind == "glass" else .94 if kind == "stone" else 1.)
    if kind == "stone" and pick.uniform() < .7:
        k = pick.uniform(.12, .32); hue = np.array([1., .74, .44]) if pick.uniform() < .8 else np.array([1., .84, .62])
        for part in n.parts[first:]: part["glow"] = (hue * (k * np.exp(-(part["p"][:, 2] - foot) / max(high * .55, 8)))[:, None]).astype("f")
    if far > 900 or p.area < 60: return
    own = lin("#3a3c40") * .6 if kind == "glass" else dye * .8
    def band(grow, z, t): g = p.buffer(grow, join_style=2); n.rise(ring(g), z, z + t, own, PAINT, .7, roof=own)
    if kind != "glass": band(.55, top - .5, .7); band(.30, top - 1.3, .35); band(.22, foot + 4.6, .4)
    else: band(.15, top, 1.1)
    # A slate roof behind the parapet, sloping to a ridge, for whatever isn't glass or too large.
    if kind != "glass" and p.area < 1600:
        c = np.array(p.representative_point().coords[0]); r = ring(p.buffer(-.4, join_style=2)) if p.buffer(-.4).geom_type == "Polygon" else ring(p); r = r[::-1] if Polygon(r).exterior.is_ccw is False else r; wide = np.linalg.norm(r - c, axis=1).mean(); k = max(.35, 1 - 4.2 / wide); m = c + (r - c) * k; up = min(4.4, wide * .38)
        for a, b, d, e in zip(r[:-1], r[1:], m[1:], m[:-1]): n.face((*a, top), (*b, top), (*d, top + up), (*e, top + up), "#4a4e57", SLATE, .5)
        n.rise(m, top + up - .1, top + up, lin("#3c4047"), PAINT, .7); return
    for grow, up in ((-3.2, 3.1), (-5.5, 5.0)):
        g = p.buffer(grow, join_style=2)
        if not g.is_empty and g.geom_type == "Polygon" and g.area > 30: n.rise(ring(g), top, top + up * .8, lin("#4a4d52"), PAINT, .7)
    if kind == "brick" and pick.uniform() < .7:
        c = p.representative_point(); n.block(c.x - 1.4, c.x + 1.4, c.y - .5, c.y + .5, top, top + 2.6, dye * .5, RED, .9)


def tall(n):
    """The towers of the City as they stood that winter, and the Shard."""
    first = len(n.parts); x, y = -472, 170; h = lambda v: 160 * v; w = lambda v: 1 + .34 * v ** 1.6
    n.sheet(lambda u, v: (x + np.sign(np.cos(u * TAU)) * np.abs(np.cos(u * TAU)) ** .32 * 21 * w(v), y + np.sign(np.sin(u * TAU)) * np.abs(np.sin(u * TAU)) ** .32 * 29 * w(v), LAND + h(v) + 6 * np.sin(np.pi * u * 2) ** 2 * v ** 8), 64, 24, np.array([.035, .042, .05]), PANES, False, .3)
    n.lathe([(z, 25 * np.sin(np.pi * (.22 + .78 * (z / 181) ** .92)) ** .62 + .05) for z in np.linspace(0, 181, 40)], 48, np.array([.03, .045, .06]), PANES, (-862, 291, LAND), .5)
    x, y = -754, 186; n.sheet(lambda u, v: (x + [-24, 24, 24, -24, -24][0] * 0 + np.interp(u, [0, .25, .5, .75, 1], [-24, 24, 24, -24, -24]), y + np.interp(u, [0, .25, .5, .75, 1], [-22, -22, 22, 22, -22]) + 0 * v, LAND + 225 * v * (1 - .0 * u)), 4, 40, np.array([.035, .042, .05]), PANES, False, .7)
    x, y = 322, 182
    for k, (a, lean, top) in enumerate(((0, 0, 306), (np.pi / 2, .02, 300), (np.pi, .03, 309), (-np.pi / 2, .01, 302))):
        c, s = np.cos(a), np.sin(a); f = lambda u, v, c=c, s=s, top=top: (x + c * mix(27, 1.2, v) - s * (u * 2 - 1) * mix(25, 1.6, v), y + s * mix(27, 1.2, v) + c * (u * 2 - 1) * mix(25, 1.6, v), LAND + top * v); n.sheet(f, 6, 50, np.array([.04, .05, .06]), PANES, False, .2 + .1 * k)
    for part in n.parts[first:]:   # (their windows in metres)
        u = part["uv"][:, 0]; round_ = 50. if np.hypot(*(part["p"][:, :2].mean(0) - (322, 182))) < 60 else 180.; part["uv"] = np.stack([(u - u.min()) / max(np.ptp(u), 1e-6) * round_, part["p"][:, 2] - LAND], 1).astype(part["uv"].dtype)
    n.ball((x, y, LAND + 296), 2.2, "#ffffff", GLOW, 5, glow=np.array([5., 6., 7.])); n.ball((-472, 170, LAND + 169), .8, "#ffffff", GLOW, 4, glow=np.array([20., 1., .5])); n.ball((-862, 291, LAND + 182), .9, "#ffffff", GLOW, 4, glow=np.array([20., 1., .5]))


def party(n, at=(-46, 118), turn=.12):
    """A river boat with a party on it."""
    x, y = at; n.push((x, y, RIVER), turn); L = 17.; W = 3.4; plan = lambda t: W * np.clip((1 - np.clip(t * 2 - 1, 0, 1) ** 2.6), 0, 1) ** .6 * (.82 + .18 * np.clip(t * 6, 0, 1))
    for s in (-1, 1): n.sheet(lambda u, v: (s * plan(v) * mix(.78, 1.02, u), -L + 2 * L * v + .9 * u * v ** 6, mix(-.4, 1.5 + .9 * v ** 3, u)), 8, 60, "#e6e6e2", PAINT, s < 0, .3); n.tube([[s * plan(v) * 1.03, -L + 2 * L * v, 1.06 + .64 * v ** 3] for v in np.linspace(0, .99, 40)], .07, 8, "#1c3f78", PAINT, .3)
    n.sheet(lambda u, v: ((u * 2 - 1) * plan(v), -L + 2 * L * v, 1.25 + .9 * v ** 3), 6, 40, "#7d6a52", PAINT, False, .5); a, b = -L + 1.2, L * .52; w = W - .55
    for s in (-1, 1):
        n.face(*(((s * w, b, 1.3), (s * w, a, 1.3), (s * w, a, 2.0), (s * w, b, 2.0)) if s < 0 else ((s * w, a, 1.3), (s * w, b, 1.3), (s * w, b, 2.0), (s * w, a, 2.0))), "#ecebe6", PAINT, .3); n.block(min(s * w, s * (w - .05)), max(s * w, s * (w - .05)), a, b, 3.25, 3.5, "#ecebe6", PAINT, .3)
        for k in np.arange(a, b + .01, 1.55): n.block(min(s * w, s * (w - .07)), max(s * w, s * (w - .07)), k - .05, k + .05, 2., 3.25, "#ecebe6", PAINT, .3)
        n.tube([[s * (w - .1), k, 4.5] for k in (a, b)], .022, 8, STEEL, METAL, .2); n.tube([[s * (w - .1), k, 4.05] for k in (a, b)], .012, 6, STEEL, METAL, .2)
        for k in np.arange(a, b + .01, 1.3): n.tube([[s * (w - .1), k, 3.55], [s * (w - .1), k, 4.5]], .016, 6, STEEL, METAL, .2)
        for i, k in enumerate(np.arange(a, b, .42)): n.ball((s * (w - .1), k, 5.75 - .3 * abs(np.sin(k * 1.2))), .05, "#ffffff", GLOW, 4, glow=np.array([[14, 8, 3.], [14, 3, 2.], [3, 9, 4.], [3, 6, 14.]][i % 4]))
    n.block(-w, w, a, b, 3.5, 3.57, "#c9c8c2", PAINT, .4); n.block(-w + .1, w - .1, a + .1, b - .1, 1.3, 1.34, "#5a3a22", BOARDS, .4); n.block(-w + .1, w - .1, a + .1, b - .1, 3.44, 3.47, "#ffffff", GLOW, .5, glow=np.array([2.4, 1.5, .8]), skip="fblrt")
    for k in np.arange(a + 1, b - 1, 2.2):   # tables with their lamps, and people round them
        for s in (-1, 1): n.turned([(1.34, .3), (1.37, .3), (1.37, .05), (2.05, .05), (2.06, .5), (2.1, .5), (2.1, 0)], 20, "#e9e4da", PAINT, (s * 1.5, k, 0)); n.ball((s * 1.5, k, 2.26), .09, "#ffffff", GLOW, 8, glow=np.array([9., 4.6, 1.8]))
    n.block(-1.3, 1.3, b - 3.2, b - .4, 3.57, 5.5, "#ecebe6", PAINT, .3); n.block(-1.1, 1.1, b - .42, b - .38, 4.4, 5.2, "#0b0e12", GLASS, .1); n.tube([[0, a + .5, 3.5], [0, a + .5, 6.3]], .03, 8, STEEL, METAL); n.pop()


# ---------------------------------------------------------------- the river's banks and the town
def town(n, data):
    from shapely.geometry import Polygon, box, LineString
    from shapely.ops import unary_union
    from mapbox_earcut import triangulate_float64 as cut
    pick = np.random.default_rng(4); wet = unary_union([Polygon([here(p) for p in r[0]]).buffer(.4) for r, _ in mapped.polygons(data["water"]) if len(r[0]) > 3]); river = wet.intersection(box(-2500, -200, 2500, 4200)); land = box(-2200, 14, 2200, 5200).difference(river).difference(box(-140, 0, 140, 100)); n.wet = .5
    river_far = box(-150, 900, 150, 5200)   # (The map ends a little below Tower Bridge.)
    land = land.difference(river_far)
    for g in getattr(land, "geoms", [land]):
        if g.area < 200: continue
        rings = [np.array(r.coords)[:-1] for r in (g.exterior, *g.interiors)]; q = np.concatenate(rings); t = cut(q, np.cumsum([len(r) for r in rings]).astype("u4")).reshape(-1, 3).astype("i4"); n.add(np.hstack([q, np.full((len(q), 1), LAND)]), np.tile([0, 0, 1.], (len(q), 1)), t if n._up(q, t) else t[:, ::-1], "#26282b", PAINT, .8)
        for r in rings:
            for a, b in zip(r, np.roll(r, -1, 0)):
                l = np.linalg.norm(b - a); mid = (a + b) / 2
                if l < 1 or not (0 < mid[1] < 1500 and abs(mid[0]) < 420): continue
                for f in (0, 1): p, q_ = (a, b) if f else (b, a); n.face((*p, RIVER - 1), (*q_, RIVER - 1), (*q_, LAND + .9), (*p, LAND + .9), "#6d675c", GRANITE, .7)
                for k in np.arange(6, l, 13.): p = mix(a, b, k / l); away = unit(np.array([-(b - a)[1], (b - a)[0]])); p = p - away * 1.2 * (1 if g.contains(__import__("shapely").geometry.Point(p - away * 2)) else -1); n.ball((*p, LAND + 4.2), .24, "#ffffff", GLOW, 4, glow=np.array([1., .80, .52]) * 16)
    for r, at, z0, z1 in mapped.houses(data):
        q = np.array([here(p) for p in r]); x, y = q.mean(0); far = np.hypot(x, y); w = abs(np.degrees(np.arctan2(x, y)))
        if y < -60 or w > 95 or far > 2300 or any(np.hypot(x - a, y - b) < c for a, b, c in OWN) or (abs(x - 8) < 26 and 360 < y < 590): continue
        if far > 420 and z1 <= 5 and pick.uniform() < .45: continue
        house(n, q, LAND + z0, z1 if z1 > 6 else pick.uniform(11, 24), far, pick)
    for k in range(260):   # what lies beyond the map
        a, far = np.radians(pick.uniform(-42, 42)), pick.uniform(1500, 3600); x, y = far * np.sin(a), far * np.cos(a)
        if abs(x) < 170: continue
        w, d, h = pick.uniform(14, 50), pick.uniform(14, 40), pick.uniform(12, 30) * (1 + 1.6 * (pick.uniform() < .12)); n.rise([(x - w, y - d), (x + w, y - d), (x + w, y + d), (x - w, y + d)], LAND, LAND + h, lin("#8d7c66") * .5, PANES, 1.)
    for x, w, h in ((-999, 29, 235), (-1090, 27, 200), (-918, 27, 200), (-1180, 24, 150), (-845, 25, 155), (-1250, 30, 120)): y = 4630; n.rise([(x - w, y - w), (x + w, y - w), (x + w, y + w), (x - w, y + w)], LAND, LAND + h, "#0a0c10", PANES, .3)
    n.lathe([(0, 41), (36, 0)], 4, "#3a3d42", FLOOD, (-999, 4630, LAND + 235), .5, glow=np.array([.55, .6, .62])); n.ball((-999, 4630, LAND + 276), 5, "#ffffff", GLOW, 5, glow=np.array([9., .5, .3]))


# ---------------------------------------------------------------- the sights
def flood(z0, z1, dye=(1.0, .90, .72), k=1.):
    """Light thrown up a wall from its foot."""
    return lambda p: np.array(dye) * (k * (.18 + .82 * np.exp(-np.clip(p[:, 2] - z0, 0, None) / max(z1 - z0, 1) * 2.0)))[:, None]


def lit(n, from_, how):
    """Gives everything made since `from_` the light of `how` (from where it lies)."""
    for q in n.parts[from_:]:
        if q["mat"][0] == FLOOD: q["glow"] = (how(q["p"].astype(float)) * q["dye"]).astype("f")


def tower_bridge(n, at=(-18., 888.)):
    x0, y0 = at; first = len(n.parts); S, B = lin("#cfc6b2"), lin("#7f9fb8"); f = dict(mat=FLOOD, rough=.7); W, D = 9., 8.; Z = lambda h: RIVER + h; n.wet = 0
    for s in (-1, 1):
        x = x0 + s * 41; n.block(x - 13, x + 13, y0 - 21, y0 + 21, Z(-2), Z(8), S * .45, FLOOD); n.block(x - W, x + W, y0 - D, y0 + D, Z(8), Z(49), S, even=2.5, **f)
        for z in (18, 27, 36.5, 45, 49): n.block(x - W - .5, x + W + .5, y0 - D - .5, y0 + D + .5, Z(z), Z(z + .9), S * 1.15, **f)
        for a in (-1, 1):
            for b in (-1, 1):
                n.lathe([(8, 2.7), (53, 2.6), (53.4, 3.1), (54.6, 3.1), (55, 2.4), (64, .25), (67, .05)], 8, S, FLOOD, (x + a * W, y0 + b * D, RIVER), .7, evened=26)
        n.lathe([(49, 11.5), (51, 9.6), (63, 2.6), (64, 2.8), (66, 1.6), (72, .1)], 4, lin("#6f7c86"), FLOOD, (x, y0, RIVER), .6, evened=12)
        for k in (-1, 1):   # gables with their pinnacles
            n.lathe([(49, 1.), (57, .9), (61, .05)], 6, S, FLOOD, (x + k * 4.6, y0 - D - .3, RIVER), .7); n.face((x - 4.2, y0 - D - .4, Z(49)), (x + 4.2, y0 - D - .4, Z(49)), (x + .3, y0 - D - .4, Z(57)), (x - .3, y0 - D - .4, Z(57)), S, **f)
        n.face((x - 4.6, y0 - D - .1, Z(9)), (x + 4.6, y0 - D - .1, Z(9)), (x + 3.4, y0 - D - .1, Z(17)), (x - 3.4, y0 - D - .1, Z(17)), "#15110c", PAINT, .9)
        for z, h in ((19.5, 5.4), (28.5, 5.6), (38, 5.2)):
            for dx in (-4.6, -1.6, 1.6, 4.6): n.face((x + dx - .85, y0 - D - .12, Z(z)), (x + dx + .85, y0 - D - .12, Z(z)), (x + dx + .85, y0 - D - .12, Z(z + h)), (x + dx - .85, y0 - D - .12, Z(z + h)), "#ffffff", GLOW, .5, glow=np.array([1.3, .82, .40]) * (.55 + .5 * (z < 20)))
        # The way to the bank: a deck that hangs on two chains, and a small tower at its end.
        e = x + s * 82; n.block(min(x, e), max(x, e), y0 - 9, y0 + 9, Z(8.2), Z(10.2), B * .8, even=4, **f); n.block(e - 5, e + 5, y0 - 10, y0 + 10, Z(-1), Z(26), S, even=3, **f)
        for a in (-1, 1): n.lathe([(26, 1.5), (31, 1.4), (35, .1)], 8, S, FLOOD, (e + a * 4, y0 - 9, RIVER), .7)
        for y in (y0 - 8.6, y0 + 8.6):
            t = np.linspace(0, 1, 34); xx = mix(x + s * W, e, t); low = 11.4 + 30 * (1 - t / .72) ** 2 * (t < .72) + 12 * np.clip((t - .72) / .28, 0, 1) ** 1.5; up = low + 3.4 * np.sin(np.pi * np.clip(t / .72, 0, 1)) + .7
            for z, r in ((low, .34), (up, .34)): n.tube(np.stack([xx, np.full(34, y), Z(z)], 1), r, 6, B * 1.3, FLOOD, .5)
            for i in range(33): n.tube([[xx[i], y, Z(low[i])], [xx[i + 1], y, Z(up[i + 1])]], .13, 4, B, FLOOD); n.tube([[xx[i], y, Z(9.5)], [xx[i], y, Z(low[i])]], .09, 4, B, FLOOD)
            n.tube(np.stack([xx, np.full(34, y - .5), Z(up + .4)], 1), .16, 4, "#ffffff", GLOW, glow=np.array([.75, 1.1, 1.9]) * 1.4)
    for y in (y0 - 5.5, y0 + 5.5):   # the high walks
        a, b = x0 - 41 + W, x0 + 41 - W; n.block(a, b, y - 1.9, y + 1.9, Z(42.0), Z(43.2), B, even=3, **f); n.block(a, b, y - 1.9, y + 1.9, Z(47.2), Z(48.3), B, even=3, **f); n.block(a, b, y - 1.5, y + 1.5, Z(43.2), Z(47.2), "#ffffff", GLOW, .5, glow=np.array([.62, .55, .42]) * .55)
        for k in np.linspace(a, b, 19)[:-1]: d = (b - a) / 18; n.tube([[k, y - 2, Z(43)], [k + d, y - 2, Z(47.4)]], .2, 4, B, FLOOD); n.tube([[k + d, y - 2, Z(43)], [k, y - 2, Z(47.4)]], .2, 4, B, FLOOD)
        n.tube([[a, y - 2.2, Z(41.7)], [b, y - 2.2, Z(41.7)]], .2, 4, "#ffffff", GLOW, glow=np.array([.75, 1.1, 1.9]) * 1.5)
    t = np.linspace(-1, 1, 25); n.sheet(lambda u, v: (x0 + (u * 2 - 1) * 32, y0 - 7.6 + 0 * u, Z(mix(8.4 - 3.4 * np.abs(u * 2 - 1) ** 1.6 * 0 - 2.2 * np.abs(u * 2 - 1) ** 2, 10.4, v))), 30, 2, B * 1.2, FLOOD, False, .6)
    n.tube(np.stack([x0 + t * 32, np.full(25, y0 - 7.9), np.full(25, Z(10.7))], 1), .17, 4, "#ffffff", GLOW, glow=np.array([.75, 1.1, 1.9]) * 1.5); lit(n, first, lambda p: np.where((p[:, 2] < Z(12))[:, None], .55, 1.) * (np.array([1.0, .93, .78]) * (.50 + .75 * np.exp(-np.abs(p[:, 2] - Z(12)) / 14) + .55 * np.exp(-np.abs(p[:, 2] - Z(50)) / 7))[:, None])); n.wet = 1


def white_tower(n, at=(-263, 778)):
    x, y = at; first = len(n.parts); S = lin("#d8ceb8"); n.push((x, y, LAND + 4), .12); n.block(-18, 18, -16, 16, 0, 27, S, FLOOD, .8, even=3)
    for a in (-1, 1):
        for b in (-1, 1): n.block(a * 18 - 3.2, a * 18 + 3.2, b * 16 - 3.2, b * 16 + 3.2, 0, 32, S, FLOOD, .8, even=3); n.lathe([(32, 3.6), (33, 3.2), (36, 2.6), (38, .4), (41, .05)], 10, lin("#8b949c"), FLOOD, (a * 18, b * 16, 0))
    for z in (8, 15, 21):
        for k in np.linspace(-13, 13, 6): n.face((k - .8, -16.2, z), (k + .8, -16.2, z), (k + .8, -16.2, z + 2.8), (k - .8, -16.2, z + 2.8), "#1a1510", PAINT, .9)
    n.pop(); n.push((x, y, LAND), .12); n.block(-95, 95, -86, -83, 0, 11, S * .8, FLOOD, .8, even=5)
    for k in (-95, -48, 0, 48, 95): n.lathe([(0, 7), (15, 7), (15.2, 7.6), (16.4, 7.6), (16.4, 0)], 14, S * .85, FLOOD, (k, -84, 0), .8, evened=8)
    n.pop(); lit(n, first, flood(LAND, LAND + 34, (1.15, .86, .52), 1.05))


def city_hall(n, at=(140, 700)):
    x, y = at; n.sheet(lambda u, v: (x + np.cos(u * TAU) * 24 * np.sin(np.pi * mix(.13, .97, v)) ** .72 + 13 * v ** 1.4, y + np.sin(u * TAU) * 24 * np.sin(np.pi * mix(.13, .97, v)) ** .72, LAND + 45 * v), 48, 22, "#0b0f12", GLOW, False, .1, glow=lambda u, v: tuple(c * (.10 + .95 * ((v * 10) % 1 < .42) * (np.sin(u * 91 + np.floor(v * 10) * 5) > -.2)) for c in (.95, .82, .58)), shut=True)


def cruiser(n, at=(22, 476)):
    """The old warship at her moorings, bow towards us."""
    x, y = at; first = len(n.parts); G = lin("#8a97a2"); f = lambda u, v: (x + (u * 2 - 1) * (9.6 * np.minimum(1, (v * 1.9 + .02)) ** .62) * (.8 + .2 * np.abs(u * 2 - 1)), y - 93 + 186 * v, RIVER + 0 * u)
    for s in (-1, 1): n.sheet(lambda u, v: (x + s * 9.6 * np.minimum(1, v * 1.9 + .01) ** .62 * mix(.72, 1, u), y - 93 - 3.5 * u * (1 - v) + 186 * v, RIVER + mix(-1, 9.5 - 3 * smooth(.1, .5, v), u)), 6, 40, G, FLOOD, s < 0, .6)
    n.sheet(lambda u, v: (x + (u * 2 - 1) * 9.4 * np.minimum(1, v * 1.9 + .01) ** .62, y - 93 + 186 * v, RIVER + 9.4 - 3 * smooth(.1, .5, v)), 6, 40, G * .5, FLOOD)
    for y1, w, d, z, h in ((-22, 7, 22, 7, 5), (-20, 5.4, 14, 12, 5), (-18, 4, 9, 17, 5), (-17, 3, 6, 22, 3), (18, 6, 40, 7, 4), (20, 4, 18, 11, 4), (-52, 5, 9, 8, 3.4), (-41, 5, 9, 11, 3.4)): n.block(x - w, x + w, y + y1 - d / 2, y + y1 + d / 2, RIVER + z, RIVER + z + h, G, FLOOD, .6, even=3)
    for y1 in (-52, -41):
        for k in (-2.4, 0, 2.4): n.tube([[x + k, y + y1 - 4, RIVER + 10 + (y1 > -45) * 3], [x + k, y + y1 - 13, RIVER + 12.4 + (y1 > -45) * 3]], .3, 6, G, FLOOD)
    for y1, h in ((-8, 40), (16, 37)): n.tube([[x, y + y1, RIVER + 8], [x, y + y1 + 1, RIVER + h]], .5, 6, G, FLOOD); n.tube([[x - 7, y + y1, RIVER + h * .8], [x + 7, y + y1, RIVER + h * .8]], .2, 5, G, FLOOD); n.lathe([(12, 3), (24, 2.6)], 12, G, FLOOD, (x, y + y1 + 9, RIVER))
    line = lambda p, q, m: [n.ball(mix(np.array(p, float), np.array(q, float), t) - [0, 0, 1.6 * np.sin(np.pi * t)], .20, "#ffffff", GLOW, 3, glow=np.array([1.0, .82, .55]) * 9) for t in np.linspace(0, 1, m)]
    line((x, y - 93, RIVER + 10), (x, y - 8, RIVER + 40), 26); line((x, y - 8, RIVER + 40), (x, y + 16, RIVER + 37), 8); line((x, y + 16, RIVER + 37), (x, y + 92, RIVER + 8), 24); lit(n, first, flood(RIVER + 4, RIVER + 24, (.62, .62, .60), .20 * .5))


def bridge(folder):
    n = Town(3); deck(n)
    for x in (-31, 19): bin_(n, x, KERB + .7)
    data = json.load(open(os.path.join(folder, "map.json"))); town(n, data); tall(n); party(n); n.wet = .4; tower_bridge(n); white_tower(n); city_hall(n); cruiser(n); return n


if __name__ == "__main__":
    n = bridge(sys.argv[1]); j = n.joined(); turn = lambda p: [round(float(v), 2) for v in (p[0], p[2], -p[1])]
    save(os.path.join(sys.argv[1], "bridge.bin"), j, j["glow"], dict(name="bridge", plane=.13, river=RIVER, lamps=[[*turn(p), power, *colour] for p, power, colour, _, _ in n.lamps], live=1))
