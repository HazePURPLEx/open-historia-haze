# The body places (the inventory's job 1, job 40)

Claude G, 25 December 2026, on `game/inv-places`. The plan: `plan/inventory`, `docs/integration/inventory/plan.md`.

**What is there now.** Each of his things has `slot` (where it goes when it is on, kept when it comes off) and `place` (where it is on him now), and can be `inside` another that `holds`. All of it is in `src/runtime/belongings.js`. `wearing` and `carried` are worked out from them, so everything that asks only that goes on as it did.

| For the next jobs | |
|---|---|
| `withItemState(c, id, "worn" \| "carried" \| "away", { place, where, date })` | on, with him (`place`: a hand, else his pockets), or home. What it replaces goes home |
| `withItemInside(c, id, bagId)` | into a bag or a holster, which can hold things from then on |
| `withSlot(c, id, place)` | where it goes; one he has on moves there |
| `placesTaken(item)`, `thingsIn(items, bag)`, `needsPlace(item)` | for the screen |
| `seenOn(item, items)`, `seenHeld(items)` | what others see on him, and in his hands. Always give `items`: a holster is under his coat |

**Where I had to decide:**
- A suit keeps `slot: "suit"` and is at `place: "suit"`, as it takes two places: `placesTaken` gives `top` and `legs`.
- What was worn and never said where is at `place: "on"`: on him, "Needs a place", and never guessed. An old "accessory" keeps that word till he sorts it.
- What was "on him" before is in his `pockets`.
- `under` isn't seen while he has a top, a suit or something on his legs.
- Whatever sets only `wearing` or `carried` has the last word over `place`. New code uses the functions above.
- A bag that is sold or lost leaves what was in it with him, or at home if it was there.

**To know for job 43:** a thing with a place is seen by people unless it is hidden. The First Ring has none today, so nobody is told of it: given "Fingers" and not hidden, they are.

**The AI** is told exactly what it was, letter for letter: compared for Rise to Power and Roboticist 6.6 with five things bought and four put on (Advisor, skip, and what people see). **Saves:** old ones open with everything still on him; tested, not on his own save.

**Tests:** 8 new; 730 near ones pass. Today's screen works on it: "Worn as…" lists the places.

**Not done:** the time one picture of him takes on a PC with a graphics card. There is none here. Whoever does job 44 measures it as far as they can, and says so.
