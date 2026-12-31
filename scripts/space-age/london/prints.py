# Open Historia — London: everything printed, written or shown on a screen, on one sheet (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python prints.py <folder>      writes prints.webp, and prints.json: where on the sheet each lies (left, top, right, bottom, 0 to 1). All names are invented. A picture called mum.jpg in the folder becomes the photograph.
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

N = 2048; HIGH = 2048; SHEET = Image.new("RGB", (N, N), "#808080"); AT, ROW = {}, [0, 0, 0]; FOLDER = sys.argv[1] if len(sys.argv) > 1 else "."; R = np.random.default_rng(5)
WAY = dict(sans="Carlito-Regular", bold="Carlito-Bold", black="Inter-Black", serif="Caladea-Bold", serifit="Caladea-BoldItalic", thin="Inter-Light", med="Inter-Medium", hand="FreeSerifItalic", mono="DejaVuSansMono", wide="Inter-ExtraBold")


def font(kind, size):
    import subprocess
    name = WAY[kind]; hit = [l.split(":")[0] for l in FONTS if f"/{name}." in l]; return ImageFont.truetype(hit[0], size)


FONTS = __import__("subprocess").run(["fc-list"], capture_output=True, text=True).stdout.splitlines()


def put(name, im):
    w, h = im.size
    if ROW[0] + w > N: ROW[0] = 0; ROW[1] += ROW[2] + 4; ROW[2] = 0
    assert ROW[1] + h <= HIGH, name; SHEET.paste(im, (ROW[0], ROW[1])); e = .6; AT[name] = [(ROW[0] + e) / N, (ROW[1] + e) / HIGH, (ROW[0] + w - e) / N, (ROW[1] + h - e) / HIGH]; ROW[0] += w + 4; ROW[2] = max(ROW[2], h)


def middle(d, x, y, text, f, fill): b = d.textbbox((0, 0), text, font=f); d.text((x - (b[0] + b[2]) / 2, y - (b[1] + b[3]) / 2), text, font=f, fill=fill)
def worn(im, k=6): a = np.asarray(im).astype(float); g = R.normal(0, k, a.shape[:2]); s = np.asarray(Image.fromarray((R.uniform(size=(9, 9)) * 255).astype("u1")).resize(im.size, 3)).astype(float) / 255; return Image.fromarray(np.clip(a * (1 - .16 * s[..., None]) + g[..., None], 0, 255).astype("u1"))


def lit(text, w, h, size, ink): im = Image.new("RGB", (w, h), "#050505"); middle(ImageDraw.Draw(im), w / 2, h / 2, text, font("wide", size), ink); return im


def blind():
    """What the bus says over its windscreen."""
    im = Image.new("RGB", (600, 126), "#060606"); d = ImageDraw.Draw(im); middle(d, 100, 63, "149", font("black", 92), "#ffe9a8"); middle(d, 390, 63, "London Bridge", font("bold", 62), "#ffe9a8"); return im


def quiet():
    """What hangs in the hall."""
    im = Image.new("RGB", (210, 297), "#dcd6c4"); d = ImageDraw.Draw(im); middle(d, 105, 54, "PLEASE", font("black", 30), "#222"); middle(d, 105, 100, "shut the door", font("bold", 28), "#222"); middle(d, 105, 134, "quietly.", font("bold", 28), "#222"); middle(d, 105, 200, "Flat 1 above the shop", font("sans", 18), "#444"); middle(d, 105, 226, "Flat 2 at the back", font("sans", 18), "#444"); return worn(im)


def phone():
    im = Image.new("RGB", (300, 540)); a = np.zeros((540, 300, 3)); y = np.linspace(0, 1, 540)[:, None]; x = np.linspace(0, 1, 300)[None]; a[..., 0], a[..., 1], a[..., 2] = 26 + 40 * y, 34 + 26 * y + 12 * x, 66 + 30 * (1 - y); im = Image.fromarray(a.astype("u1")); d = ImageDraw.Draw(im)
    middle(d, 150, 118, "23:50", font("thin", 84), "#f2f4f8"); middle(d, 150, 184, "Thursday, 31 December", font("med", 20), "#d6dbe6"); d.text((14, 8), "No service", font=font("med", 14), fill="#cfd4de"); d.rectangle((262, 11, 284, 21), outline="#cfd4de"); d.rectangle((264, 13, 268, 19), fill="#e8524a")
    d.rounded_rectangle((16, 262, 284, 330), 12, fill="#4b5268"); d.text((30, 271), "Reminder", font=font("med", 14), fill="#c3c9d8"); d.text((30, 292), "Call Mum", font=font("med", 20), fill="#ffffff"); d.rounded_rectangle((104, 524, 196, 528), 2, fill="#cfd4de"); return im


def calendar():
    im = Image.new("RGB", (330, 460), "#efeae0"); d = ImageDraw.Draw(im); a = np.zeros((190, 330, 3)); y = np.linspace(0, 1, 190)[:, None]; a[..., 0], a[..., 1], a[..., 2] = 150 - 60 * y, 176 - 70 * y, 196 - 80 * y; im.paste(Image.fromarray(a.astype("u1")), (0, 0)); d.polygon([(0, 190), (0, 130), (70, 78), (130, 120), (196, 58), (262, 126), (330, 96), (330, 190)], fill="#46525c"); d.polygon([(196, 58), (170, 86), (190, 82), (204, 92), (224, 86)], fill="#e8edf0"); middle(d, 165, 212, "December 2015", font("serif", 26), "#22262c")
    for k, name in enumerate("MTWTFSS"): middle(d, 27 + k * 46, 244, name, font("bold", 17), "#8b2f2a" if k > 4 else "#555")
    for day in range(1, 32):
        c, r = (day) % 7, (day) // 7; x, yy = 27 + c * 46, 274 + r * 38; middle(d, x, yy, str(day), font("sans", 21), "#22262c")
        if day < 31: o = R.integers(-3, 4, 4); d.line((x - 14 + o[0], yy - 11 + o[1], x + 14 + o[2], yy + 11 + o[3]), fill="#2a3f86", width=2)
    d.ellipse((27 + 3 * 46 - 18, 274 + 4 * 38 - 16, 27 + 3 * 46 + 18, 274 + 4 * 38 + 16), outline="#b3271e", width=3); return worn(im, 3)


def letter(head, red, lines, day="31 December 2015"):
    im = Image.new("RGB", (300, 424), "#ece9e1"); d = ImageDraw.Draw(im); d.rectangle((24, 26, 74, 40), fill=red); d.text((24, 48), head, font=font("bold", 21), fill="#222"); d.text((24, 84), day, font=font("sans", 12), fill="#444"); y = 112
    for l in lines: d.text((24, y), l, font=font("bold" if l.isupper() else "sans", 16 if l.isupper() else 13), fill=red if l.isupper() else "#333"); y += 24 if l.isupper() else 18
    for k in range(9): w = R.integers(150, 250); d.rectangle((24, y + 8 + k * 15, 24 + w, y + 11 + k * 15), fill="#a3a09a")
    return worn(im, 3)


def plan():
    """His own drawing of the small robot."""
    im = Image.new("RGB", (560, 400), "#e9e5d9"); d = ImageDraw.Draw(im); [d.line((x, 0, x, 400), fill="#d5dbe0") for x in range(0, 560, 20)]; [d.line((0, y, 560, y), fill="#d5dbe0") for y in range(0, 400, 20)]; ink = "#2b3445"; q = lambda *p, w=2: d.line([(a + R.normal(0, .7), b + R.normal(0, .7)) for a, b in p], fill=ink, width=w)
    q((150, 330), (150, 210), (230, 210), (230, 330), (150, 330)); q((165, 210), (165, 150), (215, 150), (215, 210)); d.ellipse((170, 160, 188, 178), outline=ink, width=2); d.ellipse((193, 160, 211, 178), outline=ink, width=2); q((230, 230), (300, 200), (372, 236)); q((372, 236), (396, 226)); q((372, 236), (400, 240)); d.ellipse((222, 222, 238, 238), outline=ink, width=2); d.ellipse((292, 192, 308, 208), outline=ink, width=2)
    q((150, 350), (230, 350), w=1); q((150, 345), (150, 355), w=1); q((230, 345), (230, 355), w=1); f = font("hand", 19); d.text((172, 354), "210", font=f, fill=ink); d.text((312, 172), "shoulder: two servos", font=f, fill=ink); d.text((300, 262), "grip 3 N, no more", font=f, fill=ink); d.text((28, 30), "Helper, v.4", font=font("hand", 30), fill=ink); d.text((28, 66), "so she needn't reach", font=f, fill="#5a6478"); q((60, 250), (140, 240), w=1); d.text((22, 252), "battery", font=f, fill=ink); return worn(im, 3)


def poster():
    im = Image.new("RGB", (400, 560), "#12253c"); d = ImageDraw.Draw(im); c = "#cfe0ee"
    for r in (150, 118, 60): d.ellipse((200 - r, 240 - r, 200 + r, 240 + r), outline=c, width=2)
    for k in range(12): a = k * np.pi / 6; d.line((200 + 60 * np.cos(a), 240 + 60 * np.sin(a), 200 + 118 * np.cos(a), 240 + 118 * np.sin(a)), fill=c, width=2 if k % 3 == 0 else 1)
    for k in range(48): a = k * np.pi / 24; d.line((200 + 118 * np.cos(a), 240 + 118 * np.sin(a), 200 + 150 * np.cos(a), 240 + 150 * np.sin(a)), fill="#7f9cb6", width=1)
    middle(d, 200, 440, "A RING TO LIVE IN", font("wide", 30), c); middle(d, 200, 474, "Lecture by Dr H. Amsel, 14 May, 18:30", font("sans", 16), "#9fb8cc"); middle(d, 200, 498, "Department of Mechanical Engineering", font("sans", 16), "#9fb8cc"); d.rectangle((14, 14, 385, 545), outline="#7f9cb6"); return worn(im, 4)


def spines():
    names = [("Control Systems", "#27415f"), ("CIRCUITS", "#a33a2a"), ("Materials", "#d9cfb4"), ("Mechanics of Machines", "#2f4a3a"), ("Orbital Dynamics", "#1d1f27"), ("A Guide to the Thames", "#c99a3a"), ("Robots", "#c8c9c6"), ("Neural Nets", "#5a3a5e"), ("Servo Handbook", "#8a8d90"), ("Poems", "#6e2430"), ("Linear Algebra", "#e2ddcf"), ("Fluids", "#2b6a7a")]
    im = Image.new("RGB", (480, 300))
    for k, (name, c) in enumerate(names):
        one = Image.new("RGB", (300, 40), c); d = ImageDraw.Draw(one); ink = "#1b1b1b" if sum(int(c[i:i + 2], 16) for i in (1, 3, 5)) > 420 else "#ece6d6"; d.text((20, 7), name, font=font(("bold", "serif", "med")[k % 3], 22), fill=ink); d.line((272, 4, 272, 36), fill=ink, width=2); im.paste(one.rotate(-90, expand=True), (k * 40, 0))
    return worn(im, 5)


def photo():
    f = os.path.join(FOLDER, "mum.jpg"); im = Image.open(f).convert("RGB").resize((300, 400), 3) if os.path.exists(f) else Image.new("RGB", (300, 400), "#9a8e80"); a = np.asarray(im).astype(float) / 255; a = (a * .86 + .07) ** .92 * np.array([1.06, 1., .88]); y, x = np.mgrid[-1:1:400j, -1:1:300j]; a = a * (1 - .22 * (x * x + y * y) / 2)[..., None]; out = Image.new("RGB", (330, 430), "#f1ede3"); out.paste(Image.fromarray((np.clip(a, 0, 1) * 255).astype("u1")), (15, 15)); return out


def label(w, h, back, big, small, ink="#fff", kind="black"): im = Image.new("RGB", (w, h), back); d = ImageDraw.Draw(im); s = int(h * .30); f = font(kind, s); b = d.textbbox((0, 0), big, font=f); s = int(s * min(1, w * .86 / max(b[2], 1))); middle(d, w / 2, h * .40, big, font(kind, s), ink); q = max(9, int(h * .11)); q = int(q * min(1, w * .9 / d.textbbox((0, 0), small, font=font("med", q))[2])); middle(d, w / 2, h * .74, small, font("med", q), ink); return im


HOME = dict(mobile=phone, blind=blind, taxi=lambda: lit("TAXI", 160, 40, 34, "#ffb020"), quiet=quiet, calendar=calendar, bill=lambda: letter("Lea Valley Energy", "#b3271e", ["FINAL REMINDER", "Dear customer,", "our records show that your account", "has not been paid."]), college=lambda: letter("Haverstock College", "#26406e", ["Congratulations.", "It is our pleasure to confirm the award of", "Master of Engineering, with distinction."], "16 July 2015"), plan=plan, poster=poster, spines=spines, photo=photo,
            tea=lambda: label(200, 150, "#a3372a", "Morning", "80 TEA BAGS"), beans=lambda: label(260, 130, "#1c6f73", "Baked Beans", "IN TOMATO SAUCE"), soup=lambda: label(260, 130, "#b8312a", "Tomato", "SOUP"), servo=lambda: label(150, 90, "#1a1c22", "MG-09", "9 kg.cm  6 V", "#d9b13a"), pack=lambda: label(240, 110, "#c9a11c", "7.4 V", "Li-Ion  5200 mAh", "#16171a"), solder=lambda: label(150, 90, "#28508c", "60/40", "SOLDER 0.7 mm"), rice=lambda: label(180, 220, "#e4dcc4", "Rice", "LONG GRAIN 1 kg", "#7a2a20", "serif"))
def sheet(name, rows, high=2048):
    global SHEET, HIGH
    HIGH = high; SHEET = Image.new("RGB", (N, HIGH), "#808080"); AT.clear(); ROW[:] = [0, 0, 0]
    for one, make in rows.items(): put(one, make())
    SHEET.save(os.path.join(FOLDER, f"{name}.webp"), quality=92, method=5); json.dump(AT, open(os.path.join(FOLDER, f"{name}.json"), "w")); print(name, len(AT), "prints, down to", ROW[1] + ROW[2])


if __name__ == "__main__":
    import signs
    sheet("prints", {**HOME, **signs.SHOPS}, 4096); sheet("signs", {**signs.SHOPS, **{k: HOME[k] for k in ("tea", "beans", "soup", "rice", "spines")}})
