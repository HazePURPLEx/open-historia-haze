#!/usr/bin/env python3
"""The sums of the European Union, tried on eu.json. A pattern for the builder; no part of the game."""
import json, math, pathlib
D = json.loads((pathlib.Path(__file__).parent / "eu.json").read_text()); P = D["people"]; T = D["table"]
def table(his, lean, commission=True, members=None):
    """His countries, and how the rest take it. (countries for, needed, share of people for, passes)."""
    all_ = members or list(P); rest = [c for c in all_ if c not in his]; share = D["leans"][lean]
    yes = len(his) + math.floor(len(rest) * share); need = math.ceil(len(all_) * (T["countries"] if commission else T["without the Commission"]))
    people = (sum(P[c] for c in his) + share * sum(P[c] for c in rest)) / sum(P[c] for c in all_)
    return yes, need, round(100 * people, 1), yes >= need and people >= T["people"]
def stops(his): return len(his) >= T["to stop it"]["countries"] and sum(P[c] for c in his) / sum(P.values()) > T["to stop it"]["people"]
def everybody(his, members=None): return 2 * len(his) >= len(members or P)  # each of his brings one more
if __name__ == "__main__":
    for t in D["parliament"]: assert sum(t["seats"].values()) + t.get("empty", 0) == t["of"], t["from"]
    assert len(P) == 28; print("Parliament: every term adds up; half is", [t["of"] // 2 + 1 for t in D["parliament"]])
    big = ["Germany", "France", "United Kingdom", "Italy", "Spain", "Poland"]
    for lean in D["leans"]:
        for n in range(0, 7): 
            if table(big[:n], lean)[3]: print(f"{lean}: {n} big countries are enough", table(big[:n], lean)); break
        else: print(f"{lean}: six big ones are not enough", table(big, lean))
    print("without the Commission, split, six big ones:", table(big, "split", False))
    print("four to stop it:", stops(["Germany", "France", "United Kingdom", "Malta"]), "| four small ones:", stops(["Malta", "Cyprus", "Latvia", "Estonia"]))
    left = [c for c in P if c != "United Kingdom"]; print("after Britain:", table(["Germany", "France", "Italy"], "split", True, left), "| everybody, 14 of 28:", everybody(big + left[:8]))
