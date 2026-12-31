"""The Liss' freighter, made to be seen from close by: a spine of dark pearl with ribs, crescent windows and a line of light, five globes of their sea held in claws of shell, and scallops on its back, as they build in their towns.
python liss_carrier.py <public/space-age/fleet-ships>          In metres. Its measures are those of `carrier` in src/Game/Space/made/kitShips.js, which flies over their city."""
import sys, hullwork; from hullwork import *
hullwork.THIN = .07
S, C, T = math.sin, math.cos, 2 * math.pi
PEARL, NACRE, SLATE, INK, GOLD, PEACH, CREAM, LIGHT, WARM = (.80, .83, .83), (.40, .52, .57), (.17, .26, .31), (.05, .10, .13), (.93, .70, .30), (.84, .53, .34), (.90, .80, .65), (.62, .93, 1), (1, .84, .62)
gold = lambda u, v, p: (*mixed(GOLD, (.55, .34, .12), .7 * noise(p, 1.9)), .26, .85, .02); rib = lambda u, v, p: (*mixed(SLATE, NACRE, .55 * noise(p, .9)), .30, .45, .01); lit = lambda tone, much=1.0: (lambda u, v, p: (*tone, .4, 0, much))
def sheet(P, nu, nv, look, away, far=True):
    """An open sheet that is seen from the side away from `away`."""
    if b.FAR and not far: return
    e = .01; q = lambda u, v: np.asarray(P(u, v), float); m = q(.5, .5); n = np.cross(q(.5 + e, .5) - q(.5 - e, .5), q(.5, .5 + e) - q(.5, .5 - e)); turn = n @ (m - np.asarray(away, float)) < 0; skin((lambda u, v: P(1 - u, v)) if turn else P, nu, nv, (lambda u, v, p: look(1 - u, v, p)) if turn else look, False, plain=not b.FAR)
def rod(points, r, look, n=None, sides=6, up=(.13, .2, 1)):
    """A round edge along points; `r` a number, or how thick it is at t."""
    p = np.asarray(points, float); size = r if callable(r) else (lambda t: r); limb(p, lambda t: (max(size(t), .16 if b.FAR else 0), max(size(t), .16 if b.FAR else 0)), look, up, sides, n or max(2, len(p) - 1))

# --- The spine.
bump = lambda v, at_, w: math.exp(-(((v - at_) / w) ** 2))
def spine(a, v, k=1.0, up=0.0):
    """At the angle `a` (0 to starboard, a quarter turn its back), `v` from its bow to its tail."""
    slim = min(1, S(math.pi * min(1, .01 + v * .97)) ** .42 * 1.1); end = max(0, 1 - min(v / .045, (1 - v) / .02)); k *= math.sqrt(1 - min(.9999, end * end)); c, s, e = C(a), S(a), 2 / 2.3; wide, high, low = (2.5 + 2.6 * bump(v, .07, .09)) * slim, (1.7 + 1.5 * bump(v, .08, .09)) * slim, (1.5 + 2.3 * bump(v, .08, .09)) * slim
    return np.array([math.copysign(abs(c) ** e, c) * (wide * k + up), 52 - v * 104, 6.2 + 1.6 * S(math.pi * v) - 3.2 * (1 - v) ** 4 + math.copysign(abs(s) ** e, s) * ((high if s > 0 else low) * k + up)])
heart = lambda v: spine(0, v, 0.0)
JOINTS = [.165 + i * .0518 for i in range(16)]
def pearl(u, v, p):
    """Pearl as it grows: pale on its back, blue below, in thin layers, and dull where the ribs sit."""
    up = S(u * T); layers = noise((p[0] * .8, p[1] * .10, p[2] * 1.6), 2.1); near = min(abs(v - j) for j in JOINTS); c = mixed(mixed(NACRE, PEARL, smoothly(-.05, .85, up + .25 * (layers - .5))), SLATE, smoothly(.0, -.75, up) * .85); c = mixed(c, (.72, .60, .58), .22 * smoothly(.55, .85, noise(p, .35)) * smoothly(-.2, .5, up)); c = np.asarray(c) * (.80 + .34 * layers); c = mixed(c, SLATE, .55 * smoothly(.009, .0, near)); return (*c, .20 + .22 * layers, .16, .02)
def crescent(v, a, s, long, high, look, up, bent=.55):
    """A window like a moon in its first days, its back to the bow."""
    def P(u, w): t = (w - .5) * 2; line = v - long * bent * (1 - t * t); thick = long * .5 * (1 - t * t) ** .75; q = a + high * t; return spine(q if s > 0 else math.pi - q, line + (u - .5) * 2 * thick * .55 + long * .35, 1, up)
    sheet(P, 1, 8, look, heart(v), False)
def body_():
    skin(lambda u, v: spine(u * T, v), 30, 100, pearl, True, heart=heart, plain=not b.FAR)
    for i, v in enumerate(JOINTS):
        rod([spine(a, v + .004 * C(a * 2), 1, .05) for a in np.linspace(0, T, 9 if b.FAR else 25)], .26, rib, up=(0, 1, 0))
        if not b.FAR: rod([spine(a, v + .0040 + .004 * C(a * 2), 1, .12) for a in np.linspace(0, T, 25)], .07, gold, sides=4, up=(0, 1, 0))
    for s in (0, 1):
        side = lambda a: math.pi - a if s else a
        rod([spine(side(-.40), v, 1, .05) for v in np.linspace(.012, .985, 12 if b.FAR else 60)], .13, gold, sides=5); sheet(lambda u, v: spine(side(-.26 + .085 * (u - .5) * 2), .02 + v * .95, 1, .10), 1, 60, lit(LIGHT), heart(.5)); [rod([spine(side(a), v, 1, .02) for v in np.linspace(.17, .95, 44)], .05, rib, sides=4) for a in (.62, 1.02)] if not b.FAR else 0
        if b.FAR: sheet(lambda u, v: spine(side(.18 + .30 * (u - .5)), .18 + v * .74, 1, .06), 1, 6, lit((.75, .55, .30), .5), heart(.5)); continue
        for i, j in enumerate(JOINTS[:-1]):
            for k in range(3):
                v = j + .0125 + k * .0118; size = (.0088, .30 - .035 * k); crescent(v, .20, 1 - 2 * s, size[0] * 1.35, size[1] * 1.16, gold, .035); crescent(v, .20, 1 - 2 * s, *size, lit(WARM, .95) if (i * 5 + k * 3 + s) % 11 else lit((.10, .14, .16), .0), .075)
            if i % 2 == 0: q = spine(side(.82), j + .026, 1, .1); bead(*q, .42, LIGHT, 1, 6)
    # (Its bow: a dark glass over the bridge between gold brows, the rows of its people's rooms under it, and a long horn.)
    glass = lambda u, v, p: (*mixed(INK, (.16, .34, .40), .5 * smoothly(.4, 1, S(u * math.pi)) + .3 * noise(p, .7)), .07, .55, .04); sheet(lambda u, v: spine(.42 + u * (math.pi - .84), .030 + v * .088, 1, .07), 14, 10, glass, heart(.07))
    for a in (.42, math.pi - .42, 1.05, math.pi - 1.05, math.pi / 2): rod([spine(a, v, 1, .10) for v in np.linspace(.026, .124, 5 if b.FAR else 14)], .10 if a in (.42, math.pi - .42) else .055, gold, sides=5)
    for v in (.030, .060, .090, .120): rod([spine(a, v, 1, .10) for a in np.linspace(.42, math.pi - .42, 5 if b.FAR else 16)], .06, gold, sides=4)
    if not b.FAR:
        for s in (1, -1):
            for row, (a, n) in enumerate(((.17, 9), (-.02, 10))): [crescent(.034 + i * .0115, a, s, .0058, .075, lit(WARM, 1), .06) for i in range(n) if (i * 3 + row) % 7]
        rod([spine(math.pi / 2, .16, 1, .1), spine(math.pi / 2, .175, 1, 1.6), spine(math.pi / 2, .20, 1, 2.6)], lambda t: .12 * (1 - t) + .02, rib); bead(*spine(math.pi / 2, .20, 1, 2.6), .36, LIGHT, 1, 6)
    tip = heart(0); rod([tip + (0, -1.2, 0), tip + (0, .4, .02)], lambda t: .30 - .22 * t, gold, 6)
    for v in (.133, .150): rod([spine(a, v, 1, .09) for a in np.linspace(0, T, 9 if b.FAR else 27)], .15, gold if v < .14 else rib, sides=5)
def scallop(foot, up, along, r, n=11, open_=1.36, tones=(PEACH, CREAM), deep=.055):
    """A shell that stands on its hinge: flutes that part from it, its rim in waves with gold on it, light at its foot."""
    foot, up, along = np.asarray(foot, float), unit(np.asarray(up, float)), unit(np.asarray(along, float)); out = np.cross(along, up)
    def P(u, v): a = (u - .5) * 2 * open_; w = abs(S(math.pi * n * u)); q = r * (.10 + .90 * v) * (1 + .075 * v * (w - .6)) * (1 - .12 * abs(2 * u - 1) ** 3); return foot + (along * S(a) + up * (C(a) + .06)) * q + out * (r * deep * (w - .5) * v ** .7 + r * .16 * v * v)
    look = lambda u, v, p: (*(np.asarray(mixed(mixed(tones[0], tones[1], smoothly(.15, 1, v) * .75), (.42, .22, .16), .75 * (1 - abs(S(math.pi * n * u))) ** 2.2)) * (.86 + .22 * noise((v * 9, u * 2, 0), 1.7))), .34, .16, .03 + .10 * (1 - v)); skin(P, n * 4, 5, look, False, True, plain=not b.FAR)
    rod([P(u, 1.0) for u in np.linspace(0, 1, 7 if b.FAR else n * 5 + 1)], .10, gold, n=6 if b.FAR else n * 5, sides=4)
    if b.FAR: return
    [rod([P(i / n, v) for v in (0, .35, .7, 1)], lambda t: .045 + .02 * t, gold, 5, 4) for i in range(n + 1)]; rod([foot - along * r * .20, foot + up * .06, foot + along * r * .20], .30, rib); bead(*(foot + up * .25 - out * .25), .5, LIGHT, 1, 6)
# --- What it carries.
def globe(k):
    y, r = 29 - k * 15.6, (5.6, 6.6, 7.0, 6.4, 5.2)[k]; z = -1.2 - .6 * S(k / 4 * math.pi) + (7 - r) * .6; o = np.array([0, y, z]); at_ = lambda a, e, q: o + np.array([C(a) * C(e), -S(a) * C(e), S(e)]) * q; h = lambda v: o
    def water(u, v, p): q = (np.asarray(p) - o) / r; n1, n2 = noise(q * 1.3 + k, 1.0), noise(q[[2, 0, 1]] * 1.9 + 2 * k, 1.0); net = max(0, 1 - abs(n1 - .5) * 6) + .5 * max(0, 1 - abs(n2 - .5) * 6); up = smoothly(-1, .75, q[2]); rays = band_(math.atan2(q[1], q[0]) * 2.2 + .5 * n1) * smoothly(-.9, .5, q[2]); c = mixed(mixed((.01, .10, .20), (.02, .46, .52), up), (.50, .95, .88), min(1, net * (.22 + .55 * up) + .22 * rays)); return (*c, .08, .1, .26 + .55 * up * (.5 + .5 * net) + .12 * rays)
    skin(lambda u, v: at_(u * T, -1.56 + v * 2.36, r), 48, 30, water, True, heart=h, plain=not b.FAR)
    # (Its lid is a shell: flutes to a wavy gold edge, small windows under it, then a hoop of light.)
    many = 16; lid = lambda u, v: at_(u * T, .66 + .92 * (1 - v) - .05 * v * abs(S(many / 2 * u * T)), r * (1.045 + .035 * abs(S(many / 2 * u * T)) * v)); skin(lid, many * 4, 6, lambda u, v, p: (*(np.asarray(mixed(mixed(PEARL, NACRE, .75 * v), SLATE, .8 * (1 - abs(S(many / 2 * u * T))) ** 2)) * (.82 + .3 * noise((v * 7, u * 3, k), 1.5))), .24, .14, .02), True, heart=h, plain=not b.FAR)
    rod([lid(u, 1) for u in np.linspace(0, 1, 9 if b.FAR else 65)], .15, gold, n=8 if b.FAR else 64, sides=5); rod([at_(a, .585, r * 1.03) for a in np.linspace(0, T, 9 if b.FAR else 41)], .13, lit(LIGHT), sides=4); 
    for a in np.linspace(0, T, 7)[:-1] + .26:
        # (Claws of shell that hold it, each to a drop of gold.)
        limb([at_(a + .10 * S(e * 1.4), e, r * 1.04) for e in (.62, .15, -.35, -.85, -1.2)], lambda t: (.62 * (1 - t) ** .7 + .07, .24 * (1 - t) ** .5 + .06), lambda u, v, p: (*mixed(mixed(NACRE, PEARL, smoothly(-.2, .9, S(u * T))), SLATE, .5 * band_(v * 7)), .26, .14, .02), at_(a, 0, 1) - o, 8, 11)
        if not b.FAR: rod([at_(a + .10 * S(e * 1.4), e, r * 1.04 + .36 - .10 * i / 4) for i, e in enumerate((.60, .15, -.35, -.85, -1.2))], .07, gold, 10, 4); bead(*at_(a + .10 * S(-1.7), -1.22, r * 1.05), .46, GOLD, .25, 6)
    rod([at_(a, -.30, r * 1.03) for a in np.linspace(0, T, 9 if b.FAR else 41)], .11, gold, sides=5)
    low = at_(0, -math.pi / 2, r); limb([low + (0, 0, .35), low + (0, 0, -.5), low + (0, 0, -1.5)], lambda t: (1.25 * (1 - t) ** 1.6 + .05,) * 2, gold, (1, 0, 0), 14, 8); bead(*(low + (0, 0, -1.6)), .55, LIGHT, 1, 8)
    # (Its neck: rings like the bones of a neck, and threads of light beside it.)
    top = z + r * .97; roof = 5.6; limb([(0, y, top - .4), (0, y, (top + roof) / 2), (0, y, roof)], lambda t: (.92 + .30 * abs(2 * t - 1) + .16 * abs(S(t * 14)), 1.5 + .5 * abs(2 * t - 1) + .16 * abs(S(t * 14))), rib, (0, 1, 0), 14, 18)
    if not b.FAR: [rod([at_(a, .93, r * 1.07), spine(-.9 if x > 0 else math.pi + .9, (52 - y - d * .8) / 104, 1, .05)], .055, lit(LIGHT), 2, 4) for x in (1, -1) for d in (-3.4, 0, 3.4) for a in (math.atan2(-d * 1.1, x * 2.6),)]
band_ = lambda x: max(0, 1 - abs((x + .5) % 1 - .5) * 6)
def carrier():
    body_(); [globe(k) for k in range(5)]
    for k in range(5):
        y = 29 - k * 15.6; v = (52 - y) / 104; r = (3.7, 4.2, 4.4, 4.2, 3.6)[k]
        for s in (1, -1): scallop(spine(math.pi / 2 - s * .55, v, 1, .02), (s * .42, 0, 1), (0, s, 0), r, tones=((PEACH, CREAM), ((.62, .60, .55), CREAM), ((.74, .40, .33), (.92, .72, .60)))[k % 3])
        if k < 4 and not b.FAR:
            # (Between the shells: a hatch under a lid of glass, with a ring of gold.)
            q = spine(math.pi / 2, v + .075, 1, 0); skin(lambda u, w: q + np.array([S(w * 1.5708) * C(u * T) * 1.05, S(w * 1.5708) * S(u * T) * 1.5, C(w * 1.5708) * .55 - .05]), 16, 5, lambda u, w, p: (*mixed((.10, .34, .42), LIGHT, .35 * noise(p, 2)), .08, .3, .35), True, heart=lambda w: q - (0, 0, .5), plain=True); rod([q + (C(a) * 1.08, S(a) * 1.55, .04) for a in np.linspace(0, T, 21)], .12, gold, sides=5)
    # (Its tail: two wings that are scallops too, light behind them; and the mouths of its fire.)
    for s in (1, -1):
        n = 9
        def wing(u, v): h = v; w = abs(S(math.pi * n * u)); c = u; return np.array([s * (1.6 + h * 12.5), -(39 + h * h * 9 + (c - .15 * (1 - h)) * 10.5 * (1 - (h * .97) ** 2.2) ** .6 + .5 * h * w * 0), 7.2 + 5.2 * h ** 1.6 + .34 * (w - .5) * (1 - .55 * h)])
        skin(wing, n * 4, 12, lambda u, v, p: (*(np.asarray(mixed(mixed(PEARL, NACRE, .25 + .6 * v), SLATE, .75 * (1 - abs(S(math.pi * n * u))) ** 2)) * (.84 + .26 * noise((v * 9, u * 2, 1), 1.6))), .24, .15, .02), False, True, plain=not b.FAR); rod([wing(0, v) for v in np.linspace(0, .99, 6 if b.FAR else 16)], lambda t: .26 - .14 * t, gold); rod([wing(1, v) for v in np.linspace(.02, .97, 6 if b.FAR else 16)], .15, lit(LIGHT)); [rod([wing(i / n, v) for v in np.linspace(.02, .97, 9)], .05, gold, 9, 4) for i in range(1, n)] if not b.FAR else 0
        m = np.array([s * 2.5, -46.4, 6.0]); limb([m + (-s * .7, 5.5, -.1), m + (0, 1.6, 0), m + (0, -1.7, 0)], lambda t: (.5 + 1.0 * t ** .6,) * 2, pearl_, nu=18, nv=10); rod([m + (C(a) * 1.5, -1.8, S(a) * 1.5) for a in np.linspace(0, T, 9 if b.FAR else 25)], .22, gold); skin(lambda u, v: m + np.array([C(u * T) * 1.38 * (1 - v), -1.75 + .8 * v, S(u * T) * 1.38 * (1 - v)]), 16, 4, lambda u, v, p: (*mixed((.05, .16, .22), LIGHT, smoothly(.25, .7, v)), .4, .2, smoothly(.2, .7, v)), False, True, plain=True); [rod([m + (C(a) * 1.72, .9, S(a) * 1.72), m + (C(a) * 1.78, -2.3, S(a) * 1.78)], lambda t: .16 * (1 - .7 * t), rib, 3, 5) for a in np.linspace(0, T, 9)[:-1]] if not b.FAR else 0
pearl_ = lambda u, v, p: (*(np.asarray(mixed(NACRE, PEARL, smoothly(-.3, .8, S(u * T)))) * (.82 + .3 * noise(p, 1.3))), .25, .15, .02)
if __name__ == "__main__": ship("liss-carrier", carrier, 104, 104, sys.argv[1], (.45, .86, 1), [(2.5, -48.4, 6.0, 1.12)], [], (.10, .55, .75), smooth=True, forged=False)
