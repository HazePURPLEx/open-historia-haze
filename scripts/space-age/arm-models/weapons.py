"""What bake.py is told about each weapon the owner found: where it is held, what moves, and which lettering comes off.
Measures are the model's own (x to its back, y up, +z its left side). `scale` in millimetres; `hold` = [x, y] of the model that lie at 0 in the hand."""


def zoom(at, size, wide, high, flip=False):
    """Boxes read off a picture taken straight from the side: [left, top, right, bottom] in its pixels."""
    k = 2 * size / wide

    def box(a, b, c, d):
        xs = sorted((at[0] + (-1 if flip else 1) * (p - wide / 2) * k) for p in (a, c))
        return [xs[0], at[1] - (d - high / 2) * k, xs[1], at[1] - (b - high / 2) * k]

    return box


a1, b1, c1 = zoom((-0.5, 0.4), 0.5, 1600, 900), zoom((0.48, 0.4), 0.5, 1600, 900), zoom((0.7, -0.45), 0.35, 1200, 1000)
r1 = zoom((0, 0), 1, 1600, 1200, True)
a2, b2 = zoom((-0.5, 0.2), 0.5, 1600, 900), zoom((0.55, 0.3), 0.4, 1600, 900)
e2, f2 = zoom((0.55, 0.3), 0.4, 1600, 900, True), zoom((-0.5, 0.2), 0.5, 1600, 900, True)

WEAPONS = {
    # "Sci-Fi HandGun Biohazard Stylized" by DemonDevaGame on Meshy, CC0. The lettering on its left side was mirrored nonsense.
    "hazard": dict(
        scale=120, hold=[1 / 3, 0.25], many=dict(body=20000, slide=14000, trigger=1500, mag=2000),
        seam=[[-2, 0.352], [-0.385, 0.352], [-0.345, 0.379], [0.34, 0.379], [0.372, 0.42], [2, 0.42]], wide=1, barrel=[-0.885, 0.478, 0.093], hood=[-0.187, 0.497, 0.17, 2, 1],
        trigger=[-0.004, 0.003, 0.162, 0.221, 0.07], foot=[[0.38, -0.613], [0.516, -0.6017], [0.758, -0.548], [0.832, -0.5455]],
        clean=dict(left=[a1(338, 344, 556, 424), b1(118, 312, 398, 350), b1(222, 348, 398, 386), b1(400, 302, 542, 392), c1(308, 146, 500, 238)], right=[], top=[]),
        glow=lambda r, g, b: (g > 0.55) & (r > 0.55) & (b < 0.72 * g), dull=dict(left=[b1(118, 300, 545, 392), b1(1120, 220, 1260, 330), c1(290, -40, 510, 300)], right=[r1(530, 200, 760, 255), r1(180, 165, 255, 225), r1(270, 700, 385, 875)]), screens={}),
    # "Neon Calibrator" from Meshy, CC0. All its lettering, the round mark on the sight and what its two screens said come off.
    "calibrator": dict(
        scale=160, hold=[0.525, 0.03], many=dict(body=18000, slide=18000, trigger=1500, mag=1500),
        seam=[[-2, 0.242], [-0.07, 0.242], [-0.005, 0.2135], [2, 0.2135]], wide=0.104, barrel=[-0.9445, 0.311, 0.06], hood=[0.083, 0.36, 0.322, 2, 0.066],
        trigger=[0.28, -0.076, 0.397, 0.084, 0.06], foot=[[0.55, -0.5237], [0.688, -0.505], [0.7, -0.476], [0.814, -0.451], [0.852, -0.483], [0.905, -0.483]],
        clean=dict(
            left=[a2(538, 324, 672, 361), a2(248, 484, 428, 550), a2(1005, 480, 1160, 540), b2(264, 498, 562, 566), b2(616, 10, 722, 104), b2(996, 184, 1130, 256), b2(888, 206, 922, 246), b2(546, 196, 575, 240), b2(1288, 494, 1330, 552), b2(772, 646, 930, 726), b2(846, 392, 1262, 543)],
            right=[e2(852, 10, 956, 104), e2(480, 184, 614, 252), e2(1034, 498, 1326, 564), e2(262, 508, 302, 544), e2(333, 391, 777, 546), f2(920, 324, 1048, 358), f2(434, 488, 588, 548), f2(1162, 486, 1356, 549)], top=[[0.685, -0.075, 0.752, 0.075]]),
        glow=lambda r, g, b: (g > 0.5) & (b > 0.45) & (r < 0.55 * g), dull=dict(left=[[0.3, 0.40, 0.8, 0.6]], right=[[0.3, 0.40, 0.8, 0.6]]), dark=[0.38, 0.41, 0.6, 0.57],
        screens=dict(left=[(834, 397), (1262, 397), (1246, 539), (888, 539)], right=[(338, 397), (772, 397), (708, 539), (338, 539)]), screen_at=dict(left=b2, right=e2)),
}
