#!/usr/bin/env python3
"""The sums of the House, tried on seats.json. A pattern for the builder; no part of the game."""
import json, pathlib
D = json.loads((pathlib.Path(__file__).parent / "seats.json").read_text())
def whole(parts, of):
    """Shares to whole seats that add up to `of`, the largest remainders first."""
    total = sum(parts.values()); exact = {k: v * of / total for k, v in parts.items()}
    out = {k: int(v) for k, v in exact.items()}
    for k in sorted(exact, key=lambda k: out[k] - exact[k])[: of - sum(out.values())]: out[k] += 1
    return out
def after(row, real, now):
    """Seats where the game's vote went otherwise than history: each party's real seats, by how its share moved."""
    return whole({k: n * (now.get(k, 1) / real.get(k, 1)) for k, n in row["seats"].items()}, sum(row["seats"].values()))
def count(seats, way, mine):
    """`way`: for, against or half for each party. `mine`: [(party, votes she and her friends bring)]. For and against."""
    yes = sum(n if way[p] == "for" else n // 2 if way[p] == "half" else 0 for p, n in seats.items())
    moved = sum(v if way[p] == "against" else v - v // 2 if way[p] == "half" else 0 for p, v in mine)
    return yes + moved, sum(seats.values()) - yes - moved
def voices(women, friends): return sum({"top": 5, "runs": 3, "inside": 1}[w] for w in women) + friends
if __name__ == "__main__":
    for land, row in D.items():
        for house, terms in (row.get("houses", {}) if isinstance(row, dict) else {}).items():
            for t in terms: assert sum(t["seats"].values()) + t.get("empty", 0) == t["of"], (land, house, t["from"])
            print(f"{land}, {house}: {len(terms)} terms, each adds up")
    uk = D["United Kingdom"]["houses"]["House of Commons"]; real = {"conservative-party": 43.6, "labour-party": 32.1}
    assert after(uk[2], real, real) == uk[2]["seats"]  # history left alone: the real seats
    print("2019, four points moved from one side to the other:", after(uk[2], real, {"conservative-party": 39.6, "labour-party": 36.1}))
    way = {"conservative-party": "against", "labour-party": "for", "scottish-national-party": "for", "liberal-democrats": "for", "ukip": "against", "others": "half"}
    for n in (0, 4, 6, 40): print("Britain, 2016:", n, "women, 5 votes each:", count(uk[0]["seats"], way, [("conservative-party", 5)] * n))
    print("China: one at the top, two who run something, four inside, 8 friends:", voices(["top"] + ["runs"] * 2 + ["inside"] * 4, 8), "voices")
