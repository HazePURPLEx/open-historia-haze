# Open Historia — London: the shops' signs, their notes and what is written on their goods (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# prints.py lays them on its sheet. Every name is invented.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from prints import font, middle, worn, R


def sign(big, small, back, ink, kind="wide", h=110, w=676, two=None, line=None):
    im = Image.new("RGB", (w, h), back); d = ImageDraw.Draw(im); s = int(h * (.56 if small else .66)); f = font(kind, s); b = d.textbbox((0, 0), big, font=f)
    while b[2] > w * .86: s -= 2; f = font(kind, s); b = d.textbbox((0, 0), big, font=f)
    middle(d, w / 2, h * (.40 if small else .5), big, f, ink)
    if small: middle(d, w / 2, h * .82, small, font("med", int(h * .17)), two or ink)
    if line: d.rectangle((6, 6, w - 7, h - 7), outline=line, width=3)
    return worn(im, 4)


def neon(text, colour, w=260, h=110):
    im = Image.new("RGB", (w, h), "#050507"); d = ImageDraw.Draw(im); f = font("wide", int(h * .44)); g = Image.new("RGB", (w, h), "#000"); middle(ImageDraw.Draw(g), w / 2, h / 2, text, f, colour); g = g.filter(ImageFilter.GaussianBlur(7)); a = np.asarray(g).astype(float) * 1.5; middle(d, w / 2, h / 2, text, f, colour); d.rounded_rectangle((8, 8, w - 9, h - 9), 16, outline=colour, width=4); return Image.fromarray(np.clip(np.asarray(im) + a, 0, 255).astype("u1"))


def menu(title, rows, back="#f3eee0", ink="#2a1d16", accent="#a32a20"):
    im = Image.new("RGB", (230, 330), back); d = ImageDraw.Draw(im); middle(d, 115, 26, title, font("bold", 24), accent); y = 54
    for name, price in rows: d.text((16, y), name, font=font("sans", 15), fill=ink); d.text((190, y), price, font=font("bold", 15), fill=ink); y += 22
    return worn(im, 3)


def notice(lines, back, ink="#fff", w=230, h=150):
    im = Image.new("RGB", (w, h), back); d = ImageDraw.Draw(im); n = len(lines)
    for k, l in enumerate(lines): s = int(h / (n + .8) * .86); f = font("black" if k == 0 else "bold", s); b = d.textbbox((0, 0), l, font=f); s = int(s * min(1, w * .86 / b[2])); middle(d, w / 2, h * (k + .9) / (n + .8), l, font("black" if k == 0 else "bold", s), ink)
    return worn(im, 3)


GOODS = [("Crisps", "sea salt", "#b8231d"), ("Oats", "1 kg", "#d9b45a"), ("Biscuits", "digestive", "#8a3f1c"), ("Noodles", "chicken", "#e0a21a"), ("Soap", "powder", "#2456a4"), ("Tea", "strong", "#1f5b3c"), ("Cereal", "honey", "#d98a1c"), ("Sugar", "white", "#e8e6de"), ("Juice", "orange", "#e2701a"), ("Pasta", "500 g", "#264a86"), ("Rice", "long grain", "#e6e02a"), ("Coffee", "ground", "#4a2a18"), ("Flour", "plain", "#cfc6ae"), ("Peas", "tinned", "#3f7a34"), ("Chocolate", "milk", "#5a2378"), ("Milk", "long life", "#dfe6ee")]


def goods():
    im = Image.new("RGB", (640, 640))
    for k, (a, b, c) in enumerate(GOODS):
        one = Image.new("RGB", (160, 160), c); d = ImageDraw.Draw(one); light = sum(int(c[i:i + 2], 16) for i in (1, 3, 5)) > 430; ink = "#1c1c1c" if light else "#fff"; d.ellipse((30, 74, 130, 174), fill=tuple(int(v * (.7 if light else 1.35) % 256) if int(v * 1.35) < 256 else 255 for v in (int(c[i:i + 2], 16) for i in (1, 3, 5)))); s = 38; f = font("black", s)
        while d.textbbox((0, 0), a, font=f)[2] > 144: s -= 2; f = font("black", s)
        middle(d, 80, 40, a, f, ink); middle(d, 80, 142, b, font("bold", 20), ink); im.paste(one, (k % 4 * 160, k // 4 * 160))
    return im


def tubes():
    """Paint tubes: a band of their own colour."""
    im = Image.new("RGB", (480, 60)); cs = ["#a01c1c", "#d9551c", "#e6b41c", "#e8dc4a", "#4a8a2c", "#1c5a3c", "#1c6a8a", "#1c3a8a", "#4a2a7a", "#8a2a5a", "#5a3a1c", "#1c1c1c"]
    for k, c in enumerate(cs): d = ImageDraw.Draw(im); d.rectangle((k * 40, 0, k * 40 + 39, 59), fill="#e8e6e0"); d.rectangle((k * 40, 8, k * 40 + 39, 34), fill=c); d.text((k * 40 + 4, 40), "Oil 37", font=font("bold", 11), fill="#222")
    return im


PRICE = [("£1", "a bowl"), ("69p", "each"), ("£1.49", "a kilo"), ("2 for £1", "sweet"), ("£12.50", "best steel"), ("£4", "set of 6"), ("£7.99", "enamel"), ("£19", "last one")]


def prices():
    im = Image.new("RGB", (640, 200))
    for k, (a, b) in enumerate(PRICE): im.paste(notice([a, b], "#f4efdc" if k % 3 else "#f2d43a", "#b3241c" if k % 2 else "#1c1c1e", 160, 100), (k % 4 * 160, k // 4 * 100))
    return im


SHOPS = dict(
    art=lambda: sign("Vermilion", "ART MATERIALS", "#a5281c", "#f3e6cf", "serif"), bep=lambda: sign("Bếp Lửa", "VIETNAMESE KITCHEN", "#12463c", "#f0c65a", "wide"), slow=lambda: sign("slow kettle", None, "#1b1d20", "#e9e2d2", "thin"), orbit=lambda: sign("ORBIT CARS", "MINICABS  24 HOURS", "#e3b51c", "#15161a", "black"), canal=lambda: sign("Canal Food & Wine", "OFF LICENCE  GROCERIES  PHONE CARDS", "#1c5a34", "#ffffff", "wide"), pearl=lambda: sign("Pearl River Travel", "FLIGHTS  VISAS  MONEY SENT ABROAD", "#1f4f96", "#ffffff", "wide"), tony=lambda: sign("Tony's Barbers", None, "#ece7da", "#7a1f1c", "serifit", line="#7a1f1c"), marlow=lambda: sign("J. Marlow & Son", "IRONMONGERS  SINCE 1911", "#16352a", "#d9bb6a", "serif", line="#d9bb6a"),
    cafe=lambda: sign("Halfway", "CAFE BAR", "#2a2a2e", "#f0d9a8", "wide"), nails=lambda: sign("Pearl Nails", "MANICURE  PEDICURE  GEL", "#e6a9b8", "#7a1f4a", "serifit"), anatolia=lambda: sign("ANATOLIA", "OCAKBAŞI RESTAURANT", "#7a1c18", "#f4dfb0", "serif"), lahore=lambda: sign("Lahore Tandoori", "HALAL  EAT IN  TAKE AWAY", "#c4561a", "#fff6e0", "wide"), hanh=lambda: sign("Phở Hạnh", None, "#c22a22", "#ffe9a0", "black"), day=lambda: sign("Daybreak Local", "OPEN 7 TO 11", "#2a6fb0", "#ffffff", "black"), cross=lambda: sign("Crossways", "TRAVEL & VISA", "#20304f", "#e8ecf4", "med"), que=lambda: sign("Quê Nhà", "VIETNAMESE RESTAURANT", "#e8dfc8", "#8a2a1c", "wide"),
    open=lambda: neon("OPEN", "#ff4a3a"), phone=lambda: notice(["PHONE CARDS", "SOLD HERE"], "#d0221c"), sale=lambda: notice(["CLOSED", "1 JANUARY"], "#f3efe4", "#1c1c1c"), hny=lambda: notice(["HAPPY NEW", "YEAR 2016"], "#c9a33a", "#7a1410"), cab=lambda: notice(["AIRPORTS", "HEATHROW £45", "GATWICK £55"], "#e3b51c", "#15161a"), fares=lambda: notice(["HANOI £489", "HONG KONG £455", "ACCRA £430"], "#ffffff", "#1f4f96"), cut=lambda: notice(["Dry cut £9", "Skin fade £12", "Beard £6"], "#f3efe4", "#7a1f1c", 200, 200), keys=lambda: notice(["KEYS CUT", "WHILE YOU WAIT"], "#16352a", "#d9bb6a"),
    menu=lambda: menu("Bếp Lửa", [("Phở bò", "7.50"), ("Bún chả", "8.20"), ("Bánh xèo", "7.80"), ("Gỏi cuốn", "4.90"), ("Bò lúc lắc", "10.50"), ("Cà phê sữa", "2.60"), ("Trà đá", "1.50")]), board=lambda: menu("today", [("flat white", "2.60"), ("filter", "2.20"), ("ginger cake", "2.80"), ("soup, bread", "5.00")], "#1c1d1f", "#e9e4d8", "#e8c56a"), goods=goods, tubes=tubes, prices=prices)
