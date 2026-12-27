"""The prints on the walls, the menu, the whiteboard and what is on the screens: all drawn here, none of it anybody else's. → art.webp and where each is in it."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S = 1536; AT = {}
def font(size, bold=False):
    from pathlib import Path
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf" % ("-Bold" if bold else ""),):
        if Path(f).exists(): return ImageFont.truetype(f, size)
    return ImageFont.load_default(size)
def grain(im, much=5, seed=1): a = np.asarray(im).astype(float); r = np.random.default_rng(seed); n = r.normal(0, much, a.shape[:2]); return Image.fromarray(np.clip(a + n[..., None], 0, 255).astype(np.uint8))
def new(w, h, c): im = Image.new("RGB", (w * 2, h * 2), c); return im, ImageDraw.Draw(im), w * 2, h * 2
def ridge(d, W, H, y, amp, seed, c, n=5):
    r = np.random.default_rng(seed); x = np.arange(0, W + 8, 8); f = sum(np.sin(x / W * 6.28 * k * r.uniform(.6, 1.2) + r.uniform(0, 6)) / k for k in range(1, n)); d.polygon([(0, H)] + [(int(a), int(H * y - amp * H * b)) for a, b in zip(x, f)] + [(W, H)], fill=c)
def hills(w, h):
    im, d, W, H = new(w, h, "#e6d3b1"); d.ellipse([W * .62, H * .14, W * .62 + H * .26, H * .40], fill="#c9683f")
    for i, (y, c) in enumerate(((.52, "#a9b09a"), (.62, "#7f9184"), (.74, "#566e68"), (.88, "#2f4746"))): ridge(d, W, H, y, .055, i + 3, c)
    return im
def leaf(w, h):
    im, d, W, H = new(w, h, "#e9dfca"); stem = [(W * (.5 + .05 * np.sin(t * 2.4)), H * (.93 - .80 * t)) for t in np.linspace(0, 1, 40)]; d.line(stem, fill="#3f5a45", width=7)
    for i in range(12):
        t = .16 + i * .068; x, y = W * (.5 + .05 * np.sin(t * 2.4)), H * (.93 - .80 * t); s = 1 if i % 2 else -1; L, a = W * (.34 - .020 * i), np.radians(34 + i * 2.5); u = np.linspace(0, 1, 20); px, py = x + s * L * u * np.cos(a), y - L * u * np.sin(a); k = np.sin(u * np.pi) ** .8 * L * .20; nx, ny = np.sin(a) * s, np.cos(a); d.polygon([(a_, b_) for a_, b_ in zip(px + nx * k, py + ny * k)] + [(a_, b_) for a_, b_ in zip((px - nx * k)[::-1], (py - ny * k)[::-1])], fill=["#5c7a5c", "#7c9474", "#466349"][i % 3]); d.line([(px[0], py[0]), (px[-1], py[-1])], fill="#e9dfca", width=3)
    return im
def circles(w, h):
    im, d, W, H = new(w, h, "#e4d6bc"); c = ["#a8452f", "#d08a4a", "#2f4a52", "#7f9184"]
    for i, (x, y, r, k) in enumerate(((.36, .36, .27, 0), (.68, .60, .22, 2), (.30, .76, .13, 1), (.72, .24, .11, 3))): d.ellipse([W * (x - r), H * (y - r), W * (x + r), H * (y + r)], fill=c[k])
    d.rectangle([W * .36, H * .36, W * .63, H * .63], fill="#e4d6bc"); d.pieslice([W * .36 - W * .27, H * .09, W * .63, H * .63], 0, 90, fill="#c46a43"); d.line([(W * .08, H * .92), (W * .92, H * .92)], fill="#2f4a52", width=8); return im
def harbour(w, h):
    im, d, W, H = new(w, h, "#d9c8a8"); d.rectangle([0, H * .62, W, H], fill="#3d5f6b"); d.ellipse([W * .16, H * .16, W * .16 + H * .20, H * .36], fill="#efe2c4"); r = np.random.default_rng(5); x = 0
    while x < W: k, t = r.uniform(.035, .08) * W, r.uniform(.12, .32) * H; d.rectangle([x, H * .62 - t, x + k, H * .62], fill=["#8c5a44", "#b08a62", "#6d7d74", "#55656a"][r.integers(4)]); x += k
    for i in range(30): x, y, k = r.uniform(0, W), r.uniform(.66, .97) * H, r.uniform(.02, .09) * W; d.line([(x, y), (x + k, y)], fill="#6f919a", width=4)
    for x, s in ((.30, .20), (.66, .27)): b = H * .78; X, K = W * x, H * s; d.polygon([(X - K * .5, b), (X + K * .5, b), (X + K * .34, b + K * .16), (X - K * .36, b + K * .16)], fill="#2a2d30"); d.polygon([(X, b - K), (X, b - K * .06), (X + K * .42, b - K * .06)], fill="#f0e6d0"); d.polygon([(X - K * .03, b - K * .86), (X - K * .03, b - K * .06), (X - K * .32, b - K * .06)], fill="#c46a43")
    return im
def dunes(w, h):
    im, d, W, H = new(w, h, "#cfd6cf"); 
    for i, (y, c) in enumerate(((.46, "#a9b8b2"), (.60, "#c9b594"), (.72, "#b0906a"), (.86, "#7c6550"))): ridge(d, W, H, y, .05, i + 21, c, 3)
    return im
def moon(w, h): im, d, W, H = new(w, h, "#2f4249"); d.ellipse([W * .24, H * .16, W * .76, H * .16 + W * .52], fill="#e6d8b8"); [d.rectangle([W * .10, H * (.62 + i * .055), W * .90, H * (.62 + i * .055) + 7], fill="#8fa6a4") for i in range(6)]; return im
def stones(w, h):
    im, d, W, H = new(w, h, "#e2dccd"); y = .86
    for k, t, c in ((.62, .15, "#5d6f6c"), (.50, .13, "#a4917a"), (.40, .12, "#37474a"), (.28, .10, "#c08a62"), (.18, .08, "#8d9a92")): d.ellipse([W * (.5 - k / 2), H * (y - t), W * (.5 + k / 2), H * y], fill=c); y -= t * .92
    return im
def menu(w, h):
    im, d, W, H = new(w, h, "#2f3638"); r = np.random.default_rng(3); a = Image.effect_noise((W, H), 26).filter(ImageFilter.GaussianBlur(18)); im = Image.blend(im, Image.merge("RGB", [a] * 3), .06); d = ImageDraw.Draw(im); ink, dim = "#fffdf4", "#f0c987"; d.text((W / 2, H * .11), "TODAY", font=font(int(H * .10), True), fill=ink, anchor="mm"); d.line([(W * .36, H * .185), (W * .64, H * .185)], fill=dim, width=5)
    for i, (a, b) in enumerate((("Espresso", "2.20"), ("Flat white", "3.10"), ("Cappuccino", "3.10"), ("Tea", "2.40"), ("Hot chocolate", "3.40"))): y = H * (.29 + i * .125); d.text((W * .06, y), a, font=font(int(H * .066), True), fill=ink, anchor="lm"); d.text((W * .46, y), b, font=font(int(H * .066), True), fill=dim, anchor="rm")
    for i, (a, b) in enumerate((("Croissant", "2.60"), ("Cinnamon bun", "3.00"), ("Carrot cake", "3.80"), ("Toast and jam", "3.20"), ("Soup", "5.50"))): y = H * (.29 + i * .125); d.text((W * .54, y), a, font=font(int(H * .066), True), fill=ink, anchor="lm"); d.text((W * .94, y), b, font=font(int(H * .066), True), fill=dim, anchor="rm")
    d.line([(W * .5, H * .25), (W * .5, H * .86)], fill="#6c706c", width=3); return im
def cups(w, h):
    im, d, W, H = new(w, h, "#d9b98a")
    for j in range(4):
        for i in range(3): x, y, k = W * (.2 + i * .3), H * (.17 + j * .22), W * .085; c = ["#8e4b37", "#2f4a52", "#efe4cc"][(i + j) % 3]; d.pieslice([x - k, y - k, x + k, y + k], 0, 180, fill=c); d.arc([x + k * .7, y - k * .1, x + k * 1.5, y + k * .6], -90, 120, fill=c, width=9); d.line([(x - k * 1.2, y + k * 1.1), (x + k * 1.2, y + k * 1.1)], fill=c, width=8)
    return im
def beans(w, h):
    im, d, W, H = new(w, h, "#e7dcc6"); r = np.random.default_rng(9); K = W * .30
    for i, (x, y, a) in enumerate(((.42, .34, 25), (.60, .66, -35))):
        t = Image.new("RGBA", (int(K * 3), int(K * 3)), 0); q = ImageDraw.Draw(t); c = K * 1.5; q.ellipse([c - K * .72, c - K, c + K * .72, c + K], fill=["#5a3a28", "#8e5a3a"][i]); q.line([(c + K * .16 * np.sin(v * 3.1), c + K * .92 * v) for v in np.linspace(-1, 1, 30)], fill="#e7dcc6", width=11); t = t.rotate(a, Image.BICUBIC); im.paste(t, (int(W * x - c), int(H * y - c)), t)
    return im
def poster(w, h): im, d, W, H = new(w, h, "#b5533a"); d.ellipse([W * .18, H * .20, W * .82, H * .20 + W * .64], fill="#e9d6ac"); d.polygon([(W * .28, H * .52), (W * .72, H * .52), (W * .64, H * .74), (W * .36, H * .74)], fill="#2f3f3a"); d.arc([W * .64, H * .54, W * .84, H * .68], -90, 110, fill="#2f3f3a", width=22); [d.line([(W * (.40 + i * .10) + 16 * np.sin(t * 7 + i), H * (.48 - .20 * t)) for t in np.linspace(0, 1, 24)], fill="#b5533a", width=12) for i in range(3)]; d.rectangle([W * .16, H * .82, W * .84, H * .835], fill="#e9d6ac"); return im
def skyline(w, h):
    im, d, W, H = new(w, h, "#dfe0da"); r = np.random.default_rng(12)
    for layer, (c, lo, hi) in enumerate((("#b9c3c4", .25, .62), ("#7f929a", .18, .48), ("#3a4d59", .10, .34))):
        x = -20
        while x < W: k, t = r.uniform(.03, .075) * W, r.uniform(lo, hi) * H; d.rectangle([x, H * .92 - t, x + k, H], fill=c); x += k * r.uniform(.8, 1.15)
    d.rectangle([0, H * .92, W, H], fill="#2c3a44"); return im
def plan(w, h):
    im, d, W, H = new(w, h, "#e9e6dc"); r = np.random.default_rng(31)
    for i in range(18): x = W * r.uniform(.02, .98); d.line([(x, 0), (x + W * r.uniform(-.12, .12), H)], fill="#cfcabc", width=int(r.integers(4, 11)))
    for i in range(12): y = H * r.uniform(.02, .98); d.line([(0, y), (W, y + H * r.uniform(-.12, .12))], fill="#cfcabc", width=int(r.integers(4, 11)))
    d.line([(W * t, H * (.55 + .16 * np.sin(t * 6.5))) for t in np.linspace(0, 1, 60)], fill="#8fb0bd", width=44); [d.ellipse([W * x - 40, H * y - 26, W * x + 40, H * y + 26], fill="#b3c4a0") for x, y in ((.2, .24), (.72, .2), (.58, .84))]; [d.ellipse([W * x - 13, H * y - 13, W * x + 13, H * y + 13], fill="#a8452f") for x, y in ((.34, .36), (.55, .30), (.80, .66), (.22, .78))]; return im
def board(w, h):
    im, d, W, H = new(w, h, "#f1f1ee"); b, r_, k = "#2c5273", "#a8452f", "#33383b"; f = font(int(H * .055)); d.text((W * .05, H * .09), "This week", font=font(int(H * .07), True), fill=k, anchor="lm")
    for i, t in enumerate(("Call the bank", "New numbers by Friday", "Meet the builders", "Hire two")): y = H * (.22 + i * .11); d.rectangle([W * .05, y - 15, W * .05 + 30, y + 15], outline=b, width=5); d.text((W * .09, y), t, font=f, fill=k, anchor="lm"); 
    d.line([(W * .053, H * .22), (W * .062, H * .235), (W * .078, H * .195)], fill=r_, width=7); X, Y = W * .56, H * .62; d.line([(X, H * .14), (X, Y), (W * .95, Y)], fill=k, width=6); d.line([(X + W * .36 * t, Y - H * (.05 + .36 * t ** 1.7 + .02 * np.sin(t * 18))) for t in np.linspace(0, 1, 40)], fill=b, width=8)
    for i, v in enumerate((.10, .16, .14, .24, .30)): x = W * (.59 + i * .07); d.rectangle([x, H * .94 - H * v * .8, x + W * .035, H * .94], outline=r_, width=6)
    for x0, y0, x1, y1 in ((.06, .72, .18, .84), (.24, .72, .36, .84), (.42, .72, .52, .84)): d.rounded_rectangle([W * x0, H * y0, W * x1, H * y1], 14, outline=b, width=6)
    d.line([(W * .18, H * .78), (W * .24, H * .78)], fill=k, width=6); d.line([(W * .36, H * .78), (W * .42, H * .78)], fill=k, width=6); return im
def clock(w, h):
    im, d, W, H = new(w, h, "#f0ede6"); c = W / 2
    for i in range(60): a = i * np.pi / 30; r0 = .80 if i % 5 == 0 else .88; d.line([(c + c * r0 * np.sin(a), c - c * r0 * np.cos(a)), (c + c * .94 * np.sin(a), c - c * .94 * np.cos(a))], fill="#2c2b2a", width=11 if i % 5 == 0 else 4)
    for a, l, t in ((np.radians(305), .50, 17), (np.radians(60), .74, 11)): d.line([(c - c * .10 * np.sin(a), c + c * .10 * np.cos(a)), (c + c * l * np.sin(a), c - c * l * np.cos(a))], fill="#2c2b2a", width=t)
    d.ellipse([c - 14, c - 14, c + 14, c + 14], fill="#a8452f"); return im
def screenA(w, h):
    im, d, W, H = new(w, h, "#f3f4f4"); d.rectangle([0, 0, W, H * .09], fill="#2f4a5c"); d.rectangle([0, H * .09, W * .16, H], fill="#e2e6e8"); [d.rounded_rectangle([W * .025, H * (.15 + i * .09), W * (.12 if i % 2 else .135), H * (.18 + i * .09)], 4, fill="#a9b4ba") for i in range(8)]
    for j in range(14):
        for i in range(6): d.rectangle([W * (.19 + i * .066), H * (.14 + j * .058), W * (.245 + i * .066), H * (.165 + j * .058)], fill="#c9d0d4" if j else "#7f929c")
    d.rectangle([W * .62, H * .14, W * .97, H * .52], fill="#ffffff", outline="#c9d0d4", width=3); d.line([(W * (.64 + .31 * t), H * (.47 - .25 * t ** 1.5 - .02 * np.sin(t * 20))) for t in np.linspace(0, 1, 40)], fill="#2f6f8f", width=6); [d.rectangle([W * (.64 + i * .055), H * (.92 - v), W * (.675 + i * .055), H * .92], fill="#c98a4a") for i, v in enumerate((.10, .16, .13, .22, .26, .31))]; return im
def screenB(w, h):
    im, d, W, H = new(w, h, "#f6f6f4"); d.rectangle([0, 0, W, H * .08], fill="#3f4a4f"); d.rectangle([W * .20, H * .14, W * .80, H], fill="#ffffff", outline="#d4d6d4", width=3); d.rectangle([W * .26, H * .20, W * .58, H * .235], fill="#3a4247"); r = np.random.default_rng(6); [d.rectangle([W * .26, H * (.30 + i * .04), W * (.26 + .48 * (r.uniform(.4, .7) if i % 6 == 5 else 1)), H * (.312 + i * .04)], fill="#b4b9ba") for i in range(16)]; return im
def till(w, h):
    im, d, W, H = new(w, h, "#e9e7e0"); d.rectangle([0, 0, W * .32, H], fill="#ffffff"); [d.rectangle([W * .04, H * (.10 + i * .09), W * .26, H * (.125 + i * .09)], fill="#b9b6ad") for i in range(6)]; [d.rounded_rectangle([W * (.36 + i * .205), H * (.08 + j * .22), W * (.545 + i * .205), H * (.26 + j * .22)], 10, fill=["#c98a5e", "#7f9184", "#5d7f90", "#c9b06a"][(i + 2 * j) % 4]) for i in range(3) for j in range(4)]; return im
# What is on a ship's screens: the way, how the ship is, and a chart of the stars.
def way(w, h):
    im, d, W, H = new(w, h, "#0c1a24"); r = np.random.default_rng(21); [d.ellipse([x - k, y - k, x + k, y + k], fill="#6f8f9c") for x, y, k in zip(r.uniform(0, W, 90), r.uniform(0, H, 90), r.uniform(.6, 2.2, 90))]; c = (W * .30, H * .52)
    for i, k in enumerate((.10, .17, .26, .38)): d.ellipse([c[0] - W * k, c[1] - W * k * .42, c[0] + W * k, c[1] + W * k * .42], outline="#2f5a68", width=3); a = 1.1 + i * 1.7; x, y = c[0] + W * k * np.cos(a), c[1] + W * k * .42 * np.sin(a); d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=["#c9a06a", "#7fb2a6", "#c9683f", "#d9c79a"][i])
    d.ellipse([c[0] - 14, c[1] - 14, c[0] + 14, c[1] + 14], fill="#f0d08a"); d.line([(W * (.35 + .22 * t), H * (.44 - .26 * np.sin(t * 2.6))) for t in np.linspace(0, 1, 30)], fill="#e2a45a", width=5); [d.rectangle([W * .76, H * (.14 + i * .12), W * (.80 + .15 * v), H * (.19 + i * .12)], fill="#4f8d8a" if i % 3 else "#e2a45a") for i, v in enumerate((.9, .5, .7, .95, .4, .8, .6))]; return im
def state(w, h):
    im, d, W, H = new(w, h, "#0f1c22"); d.polygon([(W * a, H * b) for a, b in ((.08, .52), (.20, .40), (.46, .38), (.54, .28), (.58, .38), (.60, .52), (.58, .66), (.54, .76), (.46, .66), (.20, .64))], outline="#7fb2a6", width=5); [d.line([(W * x, H * .40), (W * x, H * .64)], fill="#35606a", width=3) for x in (.24, .31, .38, .45)]
    [d.rounded_rectangle([W * (.66 + .105 * (i % 3)), H * (.14 + .26 * (i // 3)), W * (.75 + .105 * (i % 3)), H * (.32 + .26 * (i // 3))], 6, fill=["#2f5a68", "#4f8d8a", "#2f5a68", "#c98a4a", "#2f5a68", "#4f8d8a", "#4f8d8a", "#2f5a68", "#2f5a68"][i]) for i in range(9)]; return im
def chart(w, h):
    im, d, W, H = new(w, h, "#0b1720"); r = np.random.default_rng(8)
    for k in (.14, .27, .40, .485): d.ellipse([W * (.5 - k), H * (.5 - k), W * (.5 + k), H * (.5 + k)], outline="#2c5562", width=3)
    [d.line([(W * .5, H * .5), (W * (.5 + .485 * np.cos(a)), H * (.5 + .485 * np.sin(a)))], fill="#1c3b47", width=2) for a in np.arange(12) * np.pi / 6]
    for i in range(110): a, k = r.uniform(0, 6.28), r.uniform(.03, .46); b = 1.5 + 4 * r.random() ** 4; x, y = W * (.5 + k * np.cos(a)), H * (.5 + k * np.sin(a)); d.ellipse([x - b, y - b, x + b, y + b], fill=["#cfe0e4", "#f0d08a", "#e2a45a", "#8fc3c0"][r.integers(4)])
    return im
WANT = [("harbour", harbour, 384, 256), ("menu", menu, 624, 384), ("board", board, 520, 306), ("map", plan, 360, 252), ("skyline", skyline, 336, 224), ("hills", hills, 340, 240), ("dunes", dunes, 340, 240), ("circles", circles, 256, 256), ("stones", stones, 256, 256), ("clock", clock, 192, 192), ("leaf", leaf, 216, 312), ("moon", moon, 216, 312), ("cups", cups, 200, 280), ("beans", beans, 200, 280), ("poster", poster, 224, 311), ("screenA", screenA, 384, 226), ("screenB", screenB, 384, 226), ("till", till, 256, 176)]
def paint(out=None):
    """Lays them side by side; gives where each is, as [u0, v0, u1, v1] with v up."""
    im, x, y, tall = Image.new("RGB", (S, S), "#808080"), 4, 4, 0
    for i, (name, fn, w, h) in enumerate(sorted(WANT, key=lambda q: -q[3])):
        if x + w + 4 > S: x, y, tall = 4, y + tall + 8, 0
        if out is not None:
            p = fn(w, h).resize((w, h), Image.LANCZOS); p = p if name in ("screenA", "screenB", "till", "board") else grain(p, 3, i); im.paste(p.resize((w + 8, h + 8)), (x - 4, y - 4)); im.paste(p, (x, y))
        AT[name] = [(x + .5) / S, 1 - (y + h - .5) / S, (x + w - .5) / S, 1 - (y + .5) / S]; x += w + 8; tall = max(tall, h)
    # (These came later, and lie below all others: what is made already looks for its print where that has always been.)
    y, x, tall = y + tall + 6, 4, 0
    for name, fn, w, h in (("way", way, 288, 104), ("state", state, 288, 104), ("chart", chart, 104, 104)):
        if out is not None: p = fn(w, h).resize((w, h), Image.LANCZOS); im.paste(p.resize((w + 8, h + 8)), (x - 4, y - 4)); im.paste(p, (x, y))
        AT[name] = [(x + .5) / S, 1 - (y + h - .5) / S, (x + w - .5) / S, 1 - (y + .5) / S]; x += w + 8; tall = max(tall, h)
    used = y + tall + 4; assert used <= S, used
    if out is not None: im.save(out, quality=88, method=6)
    return AT, used
if __name__ == "__main__": print(paint("/tmp/art.webp")[1])
