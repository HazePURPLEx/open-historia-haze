"""The sheet of plates every hull is cut from: seams, rivets, hatches, slots and the small bulge a riveted plate gets with the years. Four metres that repeat.
python sheet.py <out.npy>: height in millimetres, a tone for each plate, and how much dirt sits there."""
import sys, numpy as np
SIZE, PX = 4.0, 4096
def sheet(seed=7):
    r = np.random.default_rng(seed); mm = PX / SIZE / 1000; high = np.zeros((PX, PX), np.float32); tone = np.full((PX, PX), 0.5, np.float32); dirt = np.zeros((PX, PX), np.float32)
    R = max(2, int(5 * mm)); yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; dome = np.clip(1 - np.hypot(yy, xx) / R, 0, 1) ** 0.6
    def seam(x0, y0, x1, y1, wide, deep):
        w = max(2, int(wide * mm)); a, b, c, d = int(x0), int(y0), int(x1), int(y1); s = np.s_[max(0, b - w // 2):d + w - w // 2, max(0, a - w // 2):c + w - w // 2]; high[s] = -deep; dirt[s] = 1
    def rivet(x, y, h=1.1):
        x, y = int(x), int(y)
        if R < x < PX - R - 1 and R < y < PX - R - 1: s = np.s_[y - R:y + R + 1, x - R:x + R + 1]; high[s] += dome * h; dirt[s] = np.maximum(dirt[s], (dome > 0) * 0.35)
    def rivets(x0, y0, x1, y1, off, step):
        for x in np.arange(x0 + off, x1 - off + 1, step * mm): rivet(x, y0 + off); rivet(x, y1 - off)
        for y in np.arange(y0 + off + step * mm, y1 - off - step * mm / 2, step * mm): rivet(x0 + off, y); rivet(x1 - off, y)
    def leaf(x0, y0, x1, y1):
        X0, Y0, X1, Y1 = map(int, (x0, y0, x1, y1)); w, h = X1 - X0, Y1 - Y0; tone[Y0:Y1, X0:X1] = r.random()
        if min(w, h) < 60 * mm: return
        a = np.linspace(-1, 1, w)[None]; b = np.linspace(-1, 1, h)[:, None]; high[Y0:Y1, X0:X1] += (1 - a * a) * (1 - b * b) * r.uniform(0.4, 3.2) * (1 if r.random() < 0.7 else -1)
        q = r.random()
        if q < 0.62: rivets(x0, y0, x1, y1, 22 * mm, 48 if q < 0.4 else 80)
        if q > 0.86 and min(w, h) > 220 * mm:  # a hatch that opens, with its catches
            m = 60 * mm; e = (x0 + m, y0 + m, x1 - m, y1 - m); high[int(e[1]):int(e[3]), int(e[0]):int(e[2])] += 1.6; [seam(*l, 7, 3) for l in ((e[0], e[1], e[2], e[1]), (e[0], e[3], e[2], e[3]), (e[0], e[1], e[0], e[3]), (e[2], e[1], e[2], e[3]))]; rivets(*e, 16 * mm, 110)
        elif 0.66 < q < 0.76 and min(w, h) > 180 * mm:  # slots
            n = int(r.integers(4, 9)); 
            for i in range(n): y = y0 + h * 0.3 + i * min(26 * mm, h * 0.45 / n); seam(x0 + w * 0.25, y, x1 - w * 0.25, y, 10, 7)
    def split(x0, y0, x1, y1, small):
        w, h = x1 - x0, y1 - y0
        if min(w, h) < small * mm * r.uniform(0.8, 1.7) and max(w, h) < 900 * mm * r.uniform(0.8, 1.6): leaf(x0, y0, x1, y1); return
        t = r.uniform(0.3, 0.7)
        if w > h * r.uniform(0.45, 1.1): c = x0 + w * t; split(x0, y0, c, y1, small); split(c, y0, x1, y1, small); seam(c, y0, c, y1, 9, 4)
        else: c = y0 + h * t; split(x0, y0, x1, c, small); split(x0, c, x1, y1, small); seam(x0, c, x1, c, 9, 4)
    split(0, 0, PX, PX, 420); seam(0, 0, PX - 1, 0, 9, 4); seam(0, 0, 0, PX - 1, 9, 4)
    from scipy.ndimage import gaussian_filter
    soft = gaussian_filter(dirt[::4, ::4], 7, mode="wrap"); soft = np.repeat(np.repeat(soft, 4, 0), 4, 1); dirt = np.clip(dirt * 0.8 + soft * 1.1, 0, 1)
    return np.stack([high / 10 + 0.5, tone, dirt, np.ones_like(tone)], -1)
if __name__ == "__main__": np.save(sys.argv[1], sheet())
