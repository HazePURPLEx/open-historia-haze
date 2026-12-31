# Open Historia — London: what walls, roads and floors are made of, painted from nothing (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python skins.py <folder>      writes skins.webp and relief.webp: ten squares under each other, colour (as a share of a thing's own colour, 0.5 is as it is) and height. All repeat.
import os
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

N = 1024; R = np.random.default_rng(7)
# The order look.js knows them in, and how many metres one square is wide.
NAMES = dict(stock=1.8, red=1.8, render=3.0, asphalt=2.0, slab=2.4, slate=2.0, boards=1.6, tile=1.2, plaster=2.5, granite=1.6)


def noise(*sizes):
    out = np.zeros((N, N))
    for s, k in sizes: a = gaussian_filter(R.standard_normal((N, N)), s, mode="wrap"); out += a / a.std() * k
    return out


def cells(rows, cols, shift=.5, gap=.010, wide=1.8, vary=1.):
    """Rows of blocks: for each dot which block it lies in, and how far from its edge (metres)."""
    y, x = np.meshgrid((np.arange(N) + .5) / N * rows, (np.arange(N) + .5) / N, indexing="ij"); r = np.floor(y).astype(int); u = x * cols + shift * (r % 2); c = np.floor(u).astype(int) % cols; fx, fy = u % 1, y % 1; dx = np.minimum(fx, 1 - fx) * wide / cols; dy = np.minimum(fy, 1 - fy) * wide / rows; return r, c, np.minimum(dx, dy) - gap / 2


def brick(base, spread, soot):
    r, c, d = cells(24, 8); wob = noise((3, .0008), (10, .0009)); d = d + wob; k = np.clip(d / .004, 0, 1); one = R.uniform(-1, 1, (24, 8, 3)); a, b, e = (one[r, c, i] for i in range(3)); fine = noise((.8, .5), (2.5, .5), (9, .5)); big = noise((60, .7), (140, .7))
    col = np.array(base)[None, None] * (1 + spread * a[..., None]) + np.array([.10, .035, -.02]) * (b > .55)[..., None] * b[..., None] - np.array([.17, .15, .11]) * (e > .72)[..., None]; col = col * (1 + .09 * fine[..., None]); mortar = np.array([.40, .385, .355]) * (1 + .10 * fine[..., None]); col = mortar + (col - mortar) * k[..., None]
    col *= (1 - soot * np.clip(.5 + .35 * big, 0, 1.4))[..., None]; pits = np.clip(noise((1.2, 1)) - 2., 0, 1); h = k * (.72 + .10 * a + .055 * fine - .3 * pits) + (1 - k) * (.30 + .05 * fine); return col, h


TAU_ = 2 * np.pi


def made():
    out = {}
    out["stock"] = brick((.62, .545, .40), .16, .30); out["red"] = brick((.60, .37, .29), .13, .22)
    n, m, l = noise((1, .5), (3, .6)), noise((18, .6), (60, .8)), gaussian_filter(R.standard_normal((N, N)), (110, 5), mode="wrap"); l /= l.std(); out["render"] = (np.array([.52, .515, .50])[None, None] * (1 + .03 * n + .06 * m - .06 * np.clip(l, 0, 3))[..., None], .5 + .05 * n + .05 * m)
    s = np.zeros((N, N)); 
    for q, k in ((2.2, 1.), (3.4, .9), (1.4, .6)): a = noise((q, 1.)); s += np.clip(a, 0, 2.5) * k
    s /= s.max(); g = noise((30, .6), (90, .7)); w = R.uniform(size=(N, N)); tint = gaussian_filter((w > .996).astype(float), 1.6, mode="wrap") * 12; out["asphalt"] = (np.array([.50, .50, .505])[None, None] * (.72 + .5 * s + .25 * np.clip(tint, 0, 1) + .06 * g)[..., None], .25 + .7 * s + .04 * g)
    # (Slabs of concrete, 600 by 400 mm and laid by hand: some have sunk, some are newer.)
    r, c, d = cells(6, 4, gap=.007, wide=2.4); d += noise((2, .0006)); k = np.clip(d / .004, 0, 1); one = R.uniform(-1, 1, (6, 4, 4)); v = [one[r, c, i] for i in range(4)]; fine = noise((.8, .6), (2, .5)); y, x = np.meshgrid(np.linspace(0, 1, N), np.linspace(0, 1, N), indexing="ij"); gum = np.clip(gaussian_filter((R.uniform(size=(N, N)) > .99994).astype(float), 5, mode="wrap") * 260, 0, 1)
    col = np.array([.52, .505, .48])[None, None] * (1 + .10 * v[0] + .045 * fine + .05 * noise((25, .7), (70, .7)))[..., None] * (1 - .22 * gum[..., None]); col = np.array([.23, .225, .21]) + (col - np.array([.23, .225, .21])) * k[..., None]; out["slab"] = (col, k * (.62 + .14 * v[1] + .10 * (v[2] * (x * 4 % 1 - .5) + v[3] * (y * 6 % 1 - .5)) + .025 * fine) + (1 - k) * .28)
    r, c, d = cells(10, 8, gap=.003, wide=2.); one = R.uniform(-1, 1, (10, 8)); k = np.clip(d / .003, 0, 1); f = (np.arange(N) + .5) / N * 10 % 1; out["slate"] = (np.array([.46, .48, .52])[None, None] * ((.55 + .45 * k) * (1 + .16 * one[r, c] + .05 * noise((2, .5), (12, .7))))[..., None], k * (.3 + .4 * f[:, None] + .1 * one[r, c]))
    r, c, d = cells(12, 1, shift=.37, gap=.004, wide=1.6); one = R.uniform(-1, 1, (12, 3)); g = gaussian_filter(R.standard_normal((N, N)), (1.3, 42), mode="wrap"); g /= g.std(); q = gaussian_filter(R.standard_normal((N, N)), (5, 90), mode="wrap"); q /= q.std(); k = np.clip(d / .003, 0, 1); out["boards"] = (np.array([.56, .50, .43])[None, None] * ((.30 + .70 * k) * (1 + .12 * one[r, 0] + .09 * g + .10 * q))[..., None], k * (.6 + .06 * g + .08 * one[r, 1]))
    # (Old boards: fine grain that runs along them, the arches of the rings, a knot here and there, scratches, dirt in the joints.)
    Q = np.random.default_rng(77); soft = lambda *q: (lambda w: w / w.std())(gaussian_filter(Q.standard_normal((N, N)), q, mode="wrap")); r, c, d = cells(12, 1, shift=.37, gap=.004, wide=1.6); one = Q.uniform(-1, 1, (12, 4)); v = (np.arange(N) + .5) / N * 12 % 1 - .5; v = v[:, None] + one[r, 1] * .45; wave = soft(30, 170); t_ = 5.5 * np.sqrt(v * v + (.05 + .16 * np.abs(wave)) ** 2) + .22 * soft(9, 120); ring = .5 + .5 * np.sin(TAU_ * 2.6 * t_); ring = ring ** 2.2; pores = soft(.6, 26); long_ = soft(4, 150); knots = np.zeros((N, N))
    for _ in range(9): y0, x0 = Q.integers(0, N, 2); yy, xx = np.mgrid[:N, :N]; dy, dx = (yy - y0 + N / 2) % N - N / 2, (xx - x0 + N / 2) % N - N / 2; knots = np.maximum(knots, np.exp(-((dy / 7) ** 2 + (dx / 15) ** 2)))
    cut = np.zeros((N, N))
    for _ in range(70): y0, x0, a_, l_ = Q.uniform(0, N), Q.uniform(0, N), Q.normal(0, .5), Q.uniform(20, 160); n_ = np.arange(int(l_)); cut[(y0 + np.sin(a_) * n_).astype(int) % N, (x0 + np.cos(a_) * n_).astype(int) % N] = Q.uniform(.3, 1)
    cut = gaussian_filter(cut, .6, mode="wrap") * 1.8; k = np.clip(d / .003, 0, 1); dirt = np.clip(soft(50, 60) * .5, -1, 1); tone = (.34 + .66 * k) * (1 + .10 * one[r, 0] - .15 * ring + .035 * pores + .05 * long_ - .10 * dirt - .45 * knots + .16 * cut); warm = np.array([.535, .50, .452])[None, None] + np.array([.016, 0, -.016])[None, None] * one[r, 2][..., None]; out["boards"] = (warm * tone[..., None], k * (.56 + .05 * one[r, 3] - .035 * ring + .03 * pores - .10 * cut) + (1 - k) * .2)
    r, c, d = cells(8, 8, shift=0, gap=.004, wide=1.2); one = R.uniform(-1, 1, (8, 8)); k = np.clip(d / .002, 0, 1); out["tile"] = (np.array([.5, .5, .5])[None, None] * ((.55 + .45 * k) * (1 + .05 * one[r, c]))[..., None], k * (.7 + .05 * one[r, c]) + (1 - k) * .4)
    a, b = noise((40, .7), (120, .8)), noise((1.2, .5), (4, .5));  out["plaster"] = (np.array([.5, .495, .48])[None, None] * (1 + .045 * a + .018 * b)[..., None], .5 + .05 * a + .05 * b)
    p = noise((1.1, 1)); q = noise((1.6, 1)); out["granite"] = (np.array([.50, .50, .51])[None, None] * (1 + .20 * np.clip(p, -1.5, 1.5) - .22 * (q > 1.1) + .05 * noise((50, 1)))[..., None], .5 + .04 * p); return out


if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True); m = made(); assert list(m) == list(NAMES)
    sheet = lambda q: Image.fromarray((np.clip(np.concatenate(q), 0, 1) * 255 + .5).astype("u1"))
    sheet([c for c, _ in m.values()]).save(os.path.join(sys.argv[1], "skins.webp"), quality=90, method=5); sheet([h for _, h in m.values()]).save(os.path.join(sys.argv[1], "relief.webp"), quality=88, method=5)
