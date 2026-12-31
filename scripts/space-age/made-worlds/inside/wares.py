# Open Historia — made worlds: where everything lies that is sold in the shops of the Liss (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 scripts/space-age/made-worlds/inside/wares.py    writes src/Game/Space/made/inside/wares.js: { shop: [[what, x, y, z, wide, high, deep], …] }, in the shop's own measures (liss.py). Again after food() or clothes() changed.
# It shapes the shops as bake.py does, only notes what each thing of WHAT takes up. Things of one kind that lie close together are one. What it is called and costs: src/runtime/space/age/cityGoods.js.
import json
import pathlib
import numpy as np
import parts as P
import liss

HUES = {"#f1ede2": "pearl", "#f4f1e8": "pearl", "#1d7f84": "sea", "#0f4552": "deep", "#8ed0c8": "foam", "#d9b26a": "gold", "#e08a62": "coral", "#c9ddd6": "mist", "#28566f": "blue", "#efe4cc": "straw", "#d9c39a": "straw"}
hue = lambda dye: HUES.get(dye, "") if isinstance(dye, str) else ""; dyed = lambda name, nth=1, plain=None: lambda k, *a, dye=None, **o: f"{name}-{h}" if (h := hue(dye or (a[nth - 1] if len(a) >= nth else plain))) else ""
CUTS = [(P.GOWN, "gown"), (P.COAT, "coat"), (P.TUNIC, "tunic")]
WHAT = dict(
    food=dict(fruit_urchin=lambda k, *a, **o: "urchin-fruit", fruit_star=lambda k, *a, **o: "star-fruit", fruit_round=lambda k, *a, **o: "drop-fruit", loaf_shell=lambda k, *a, **o: "morning-bread", loaf_long=lambda k, *a, **o: "morning-bread", cake=lambda k, *a, **o: "tide-cake", fish=lambda k, *a, light=False, **o: "" if light else "morning-fish", crab=lambda k, *a, **o: "ice-crab", bowl=lambda k, r=.12, *a, **o: "amber-roe" if r == .075 else "", jar=lambda k, *a, **o: "sea-preserve", tin=lambda k, *a, **o: "sea-preserve", bottle=lambda k, *a, **o: "grape-wine"),
    clothes=dict(garment=lambda k, cut, dye=P.PEARL, *a, bare=False, **o: "" if bare or not hue(dye) else f"{next(n for c, n in CUTS if c is cut)}-{hue(dye)}", shoe=dyed("shoes"), bag=dyed("bag"), hat=lambda k, *a, **o: "hat-straw", folded=lambda k, many=5, w=.3, d=.24, dyes=(), **o: f"shawl-{hue(dyes[0])}" if dyes and hue(dyes[0]) else ""))
# (How near to each other, from middle to middle, things of one kind are one.)
CLOSE = dict(food=.2, clothes=.13)


def found(shop):
    got, k, was = [], liss.Clay(), {}
    for name, what in WHAT[shop].items():
        plain = was[name] = getattr(P, name)
        def noted(k, *a, plain=plain, what=what, **o):
            n = len(k.sheets); plain(k, *a, **o); of = what(k, *a, **o)
            if not of: return
            p = np.concatenate([s["p"] for s in k.sheets[n:]]); lo, hi = p.min(0), p.max(0)
            if k.move: (x, z), r = (-k.moves[k.move - 1][0], k.moves[k.move - 1][1]), 0; r = np.hypot(p[:, 0] - x, p[:, 2] - z).max(); lo[[0, 2]] = x - r, z - r; hi[[0, 2]] = x + r, z + r
            got.append([of, lo, hi])
        setattr(P, name, noted)
    # (Rings of fruit that go round over a table are no wares.)
    try: liss.SHOPS[shop]["make"](k)
    finally: [setattr(P, name, plain) for name, plain in was.items()]
    got = [g for g in got if not (g[0].endswith("-fruit") and g[1][1] > 1.45 and (g[2] - g[1])[0] > .6)]; joined = True
    while joined:
        joined = False
        for i in range(len(got)):
            for j in range(len(got) - 1, i, -1):
                a, b = got[i], got[j]
                if a[0] == b[0] and np.linalg.norm((a[1] + a[2] - b[1] - b[2]) / 2) < CLOSE[shop]: a[1], a[2] = np.minimum(a[1], b[1]), np.maximum(a[2], b[2]); del got[j]; joined = True
    # (What hangs close together on a rail in a wall gets a frame no wider than its place there.)
    for of, lo, hi in got:
        if of.split("-")[0] in ("gown", "coat", "tunic") and abs(lo[0] + hi[0]) / 2 > 4.3: mid = (lo + hi) / 2; lo[[0, 2]] = mid[[0, 2]] - .14; hi[[0, 2]] = mid[[0, 2]] + .14
    # (Nobody comes behind the counter to the back wall.)
    return [[of, *(round(float(v), 2) for v in (*((lo + hi) / 2), *(hi - lo)))] for of, lo, hi in got if (lo[2] + hi[2]) / 2 < 9.5]


if __name__ == "__main__":
    import collections
    out = pathlib.Path(__file__).parents[4] / "src/Game/Space/made/inside/wares.js"; all_ = {shop: found(shop) for shop in WHAT}
    out.write_text("/*! Open Historia — made worlds: where everything lies that is sold in the shops of inside/ © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */\n// Written by scripts/space-age/made-worlds/inside/wares.py: [what, x, y, z, wide, high, deep], x to the right as he looks in, z inwards, metres. What it is called and costs: runtime/space/age/cityGoods.js.\nexport const SHOP_WARES = {\n" + ",\n".join(f' {shop}: [\n  ' + ",\n  ".join(json.dumps(r) for r in rows) + "\n ]" for shop, rows in all_.items()) + "\n};\n")
    for shop, rows in all_.items(): print(shop, len(rows), dict(collections.Counter(r[0] for r in rows)))
