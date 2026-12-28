"""The sheet of panels every armoured machine is cut from: seams, hatches, slots, bolts and small lamps, as one picture that repeats."""
import numpy as np
SIZE, PX = 1.6, 4096  # metres, points
def sheet(seed=4):
    r = np.random.default_rng(seed); k = PX / SIZE; high = np.zeros((PX, PX), np.float32); tone = np.full((PX, PX), 0.5, np.float32); lamp = np.zeros((PX, PX), np.float32); mm = k / 1000
    def line(a, b, c, d, wide, deep):
        a, b, c, d = (int(round(v)) for v in (a, b, c, d)); w = max(1, int(round(wide * mm))); high[max(0, b - w // 2): d + w - w // 2, max(0, a - w // 2): c + w - w // 2] = -deep
    def split(x0, y0, x1, y1, depth, wide, deep, small):
        w, h = x1 - x0, y1 - y0
        if depth == 0 or min(w, h) < small * mm or (depth < 3 and r.random() < 0.18): leaf(x0, y0, x1, y1, depth); return
        t = r.uniform(0.28, 0.72)
        if w > h * r.uniform(0.7, 1.7): c = x0 + w * t; split(x0, y0, c, y1, depth - 1, wide, deep, small); split(c, y0, x1, y1, depth - 1, wide, deep, small); line(c, y0, c, y1, wide, deep)
        else: c = y0 + h * t; split(x0, y0, x1, c, depth - 1, wide, deep, small); split(x0, c, x1, y1, depth - 1, wide, deep, small); line(x0, c, x1, c, wide, deep)
    def leaf(x0, y0, x1, y1, depth):
        X0, Y0, X1, Y1 = (int(v) for v in (x0, y0, x1, y1)); w, h = X1 - X0, Y1 - Y0; tone[Y0:Y1, X0:X1] = r.random(); q = r.random()
        if min(w, h) < 12 * mm: return
        if q < 0.13:  # slots
            n = int(r.integers(3, 7)); a, b = X0 + w * 0.2, X1 - w * 0.2; step = min(4.2 * mm, h * 0.6 / n); y = Y0 + h * 0.25
            for i in range(n): line(a, y + i * step, b, y + i * step, 1.7, 2.2)
        elif q < 0.27:  # a hatch
            m = int(4 * mm); high[Y0 + m:Y1 - m, X0 + m:X1 - m] += 0.55; [line(*e, 0.7, 0.8) for e in ((X0 + m, Y0 + m, X1 - m, Y0 + m), (X0 + m, Y1 - m, X1 - m, Y1 - m), (X0 + m, Y0 + m, X0 + m, Y1 - m), (X1 - m, Y0 + m, X1 - m, Y1 - m))]
        elif q < 0.52: split(x0, y0, x1, y1, 3, 0.6, 0.6, 14)
        if q > 0.8:  # bolts in the corners
            R = 1.5 * mm; m = 4 * mm; yy, xx = np.mgrid[-int(R) - 1:int(R) + 2, -int(R) - 1:int(R) + 2]; disc = np.hypot(yy, xx) < R
            for cx, cy in ((X0 + m, Y0 + m), (X1 - m, Y0 + m), (X0 + m, Y1 - m), (X1 - m, Y1 - m)):
                cx, cy = int(cx), int(cy); part = high[cy - int(R) - 1:cy + int(R) + 2, cx - int(R) - 1:cx + int(R) + 2]
                if part.shape == disc.shape: part[disc] = -0.7
        if r.random() < 0.15:  # one to three small lamps in a row
            y, x = int(Y0 + h * 0.5), int(X0 + w * 0.25); s = max(1, int(1.3 * mm))
            for i in range(int(r.integers(1, 4))): lamp[y:y + s, x + int(i * 4.2 * mm):x + int(i * 4.2 * mm) + s] = 1
    n = 8; g = PX / n
    for i in range(n):
        for j in range(n): split(i * g, j * g, (i + 1) * g, (j + 1) * g, 3, 2.0, 1.6, 26)
    for i in range(n + 1): line(i * g, 0, i * g, PX, 2.6, 2.0); line(0, i * g, PX, i * g, 2.6, 2.0)
    return high, tone, lamp
