"""The paint of a whole ship on one sheet, in metres: from above ("top"), from below ("low"), from the left and from the right. How clean it is goes in its fourth channel."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
H, K = 8.5, 240
FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
def rgb(c): return tuple(int(round(255 * (12.92 * v if v < 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055))) for v in c)
class Paint:
    def __init__(self, ground, seed=1):
        n = int(2 * H * K); self.r = np.random.default_rng(seed); self.im = {v: Image.new("RGB", (n, n if v in ("top", "low") else n // 2), rgb(ground)) for v in ("top", "low", "left", "right")}; self.soot = {v: Image.new("L", i.size, 255) for v, i in self.im.items()}
    # (a, b): x and y from above and below, y and z from the sides.
    def at(self, view, a, b): return ((a + H) * K, (H - b) * K) if view in ("top", "low") else (((H - a) if view == "left" else (a + H)) * K, (H / 2 - b) * K)
    def poly(self, views, pts, c, soot=None):
        for v in views.split(): p = [self.at(v, *q) for q in pts]; ImageDraw.Draw(self.im[v]).polygon(p, fill=rgb(c))
    def band(self, y0, y1, c, slant=0.0):
        for v in ("top", "low"): self.poly(v, [(-9, y0), (9, y0), (9, y1), (-9, y1)], c)
        for v in ("left", "right"): self.poly(v, [(y0 - slant, -5), (y0 + slant, 5), (y1 + slant, 5), (y1 - slant, -5)], c)
    def under(self, z, c, views="left right", wave=0.0):
        y = np.linspace(-9, 9, 200); self.poly(views, [(-9, -9), *[(a, z + wave * np.sin(a * 1.3) + wave * 0.5 * np.sin(a * 2.9 + 1)) for a in y], (9, -9)], c)
    def spot(self, view, a, b, ra, rb, c, turn=0.0, rough=0.25):
        t = np.linspace(0, 2 * np.pi, 22, endpoint=False); k = 1 + rough * (self.r.random(22) - 0.5); x, y = np.cos(t) * ra * k, np.sin(t) * rb * k; self.poly(view, [(a + p * np.cos(turn) - q * np.sin(turn), b + p * np.sin(turn) + q * np.cos(turn)) for p, q in zip(x, y)], c)
    def text(self, view, a, b, high, words, c, turn=0, font=FONT, flip=False):
        f = ImageFont.truetype(font, int(high * K * 1.4)); w = int(f.getlength(words)) + 20; m = Image.new("L", (w, int(high * K * 2)), 0); ImageDraw.Draw(m).text((w / 2, m.height / 2), words, font=f, fill=255, anchor="mm"); m = m.rotate(turn, expand=True, resample=Image.BICUBIC); m = m.transpose(Image.FLIP_LEFT_RIGHT) if flip else m; x, y = self.at(view, a, b); self.im[view].paste(Image.new("RGB", m.size, rgb(c)), (int(x - m.width / 2), int(y - m.height / 2)), m)
    def brush(self, view, pts, wide, c, steps=60):
        """One stroke by hand: `wide` at each point."""
        from scipy.interpolate import PchipInterpolator
        p = np.asarray(pts, float); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); t = np.linspace(0, d[-1], steps); q = PchipInterpolator(d, p)(t); w = PchipInterpolator(d, wide)(t) if len(wide) > 2 else np.interp(t, d[[0, -1]], wide); D = ImageDraw.Draw(self.im[view])
        for (a, b), r in zip(q, w): x, y = self.at(view, a, b); D.ellipse([x - r * K, y - r * K, x + r * K, y + r * K], fill=rgb(c))
    def dirty(self, view, a, b, long, wide, much=0.9, way=-1, n=36):
        """Soot or oil that a stream has carried `long` metres back from a point."""
        w, h = int((long + 0.6) * K), int(wide * 3 * K); yy, xx = np.mgrid[0:h, 0:w]; t = (xx / K - 0.2) / long; s = (yy / K - wide * 1.5) / (wide * (0.45 + 0.75 * np.clip(t, 0, 1))); row = np.interp(np.arange(h), np.linspace(0, h, n), 0.55 + 0.45 * self.r.random(n))[:, None]; g = np.exp(-s * s * 1.6) * np.clip(1 - t, 0, 1) ** 1.3 * np.clip(t * 14 + 0.8, 0, 1) * row * much; m = Image.fromarray((np.clip(g, 0, 1) * 255).astype(np.uint8)); x, y = self.at(view, a, b)
        if view in ("top", "low"): m = m.rotate(-90 if way < 0 else 90, expand=True); box = (int(x - m.width / 2), int(y - 0.2 * K) if way < 0 else int(y - m.height + 0.2 * K))
        else: right = (way < 0) == (view == "left"); m = m if right else m.transpose(Image.FLIP_LEFT_RIGHT); box = (int(x - 0.2 * K) if right else int(x - m.width + 0.2 * K), int(y - m.height / 2))
        self.soot[view].paste(0, box, m)
    def save(self, path):
        n = int(2 * H * K); out = Image.new("RGBA", (2 * n, n + n // 2)); g = {}
        for v in self.im: i = self.im[v].copy(); i.putalpha(self.soot[v]); g[v] = i
        out.paste(g["top"], (0, 0)); out.paste(g["low"], (n, 0)); out.paste(g["left"], (0, n)); out.paste(g["right"], (n, n)); out.save(path, compress_level=1)
