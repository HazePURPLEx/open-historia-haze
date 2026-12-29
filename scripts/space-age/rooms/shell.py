"""Open Historia: the bare room every home begins with (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
Outside a home is cast from the ground, with white plates, orange marks and thin blue lines of light. Inside it is the same, only warm."""
from made import *

def shell(floor="#4a4e52", wall=WHITE, back="#b9aa98", blue=True):
    # The floor in plates, a dark gap between them.
    box((W / 2, D / 2, -0.05), (W + 0.4, D + 0.4, 0.06), stuff("rubber", "#0f1113"), 0)
    for i in range(3):
        for j in range(6): box((W * (i + 0.5) / 3, D * (j + 0.5) / 6, -0.012), (W / 3 - 0.007, D / 6 - 0.007, 0.024), stuff("rubber", floor), 0.004)
    # The long walls in tall plates that lean in at the top, each with its screws and a dark joint.
    for s, x in ((1, 0), (-1, W)):
        box((x - s * 0.06, D / 2, H / 2), (0.08, D, H), stuff("rubber", "#15181b"), 0)
        for j in range(4):
            y, w = D * (j + 0.5) / 4, D / 4 - 0.012
            box((x + s * 0.005, y, 1.36), (0.05, w, 2.36), stuff("plate", wall), 0.014); p = box((x + s * 0.13, y, 2.90), (0.05, w, 0.80), stuff("plate", wall), 0.014); p.rotation_euler = (0, s * 0.40, 0)
            for a in (-1, 1):
                for z in (0.30, 1.36, 2.42): rod((x + s * 0.031, y + a * (w / 2 - 0.05), z), 0.011, 0.008, stuff("metal", "#6d7276"), "x", 0.002)
        box((x + s * 0.03, D / 2, 0.075), (0.06, D, 0.15), stuff("rubber", DARK), 0.01); box((x + s * 0.036, D / 2, 2.555), (0.014, D, 0.016), stuff("plate", ORANGE), 0.003)
    # The far wall is the house itself: cast in layers.
    for k in range(9): box((W / 2, D + 0.06, 0.19 + k * 0.378), (W, 0.14 + 0.006 * (k % 3), 0.372), stuff("cast", back), 0.02)
    # The ceiling: plates, a channel of light down each side, and a pipe that comes in from the street.
    box((W / 2, D / 2, H + 0.02), (W, D, 0.06), stuff("rubber", "#15181b"), 0)
    for j in range(4): box((W / 2, D * (j + 0.5) / 4, H - 0.03), (W - 0.95, D / 4 - 0.012, 0.05), stuff("plate", wall), 0.012)
    for s in (-1, 1): box((W / 2 + s * (W / 2 - 0.40), D / 2, H - 0.075), (0.035, D - 0.3, 0.014), stuff("glow", "#ffc48a", 9.0), 0.003)
    pipe = stuff("metal", STEEL); tube([(W - 0.62, 0, H - 0.16), (W - 0.62, D, H - 0.16)], 0.045, pipe); tube([(W - 0.76, 0, H - 0.14), (W - 0.76, D, H - 0.14)], 0.022, stuff("plate", DARK))
    for y in (0.7, 2.0, 3.3, 4.6): rod((W - 0.62, y, H - 0.16), 0.052, 0.05, stuff("plate", ORANGE), "y"); box((W - 0.69, y + 0.12, H - 0.10), (0.26, 0.03, 0.05), stuff("metal", "#6d7276"), 0.006)
    if blue: box((0.036, D / 2, 0.165), (0.012, D - 0.1, 0.010), stuff("glow", BLUE, 3.0), 0.002)

def door(x, y=None, wide=0.92, high=2.12, sheet=WHITE):
    """The door to the rest of the home, on the far wall: steel round it, a small round window, a light for open."""
    y = D if y is None else y; z = high / 2 + 0.02
    box((x, y - 0.03, z), (wide - 0.10, 0.07, high - 0.10), stuff("plate", sheet), 0.03); frame(x, z, wide + 0.16, high + 0.16, 0.16, y, 0.13, 0.13, stuff("plate", DARK)); frame(x, z, wide + 0.20, high + 0.20, 0.18, y, 0.10, 0.018, stuff("plate", ORANGE))
    box((x, y - 0.07, z - 0.18), (wide - 0.10, 0.012, 0.05), stuff("plate", ORANGE), 0.003); rod((x, y - 0.075, z + 0.48), 0.15, 0.03, stuff("metal", "#6d7276"), "y", 0.01); rod((x, y - 0.088, z + 0.48), 0.115, 0.016, stuff("glow", "#ffcf9a", 0.7), "y", 0.004)
    tube([(x + wide * 0.30, y - 0.07, z - 0.30), (x + wide * 0.30, y - 0.13, z - 0.27), (x + wide * 0.30, y - 0.13, z + 0.02), (x + wide * 0.30, y - 0.07, z + 0.05)], 0.012, stuff("metal", STEEL)); box((x - wide / 2 - 0.20, y - 0.02, 1.32), (0.10, 0.03, 0.16), stuff("plate", DARK), 0.01); box((x - wide / 2 - 0.20, y - 0.038, 1.345), (0.07, 0.006, 0.07), stuff("glow", BLUE, 2.2), 0.002)
