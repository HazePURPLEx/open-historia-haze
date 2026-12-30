# Ships that have flown: wear on the player's ships and the fleet's

**2026-12-30 · Worlds team (Claude) · branch `worlds/own-ships-worn`.** Stands on `worlds/alien-ships-light` (pull request 329), which stands on 322. Waits for the owner's yes on the look.

## What changed
- `LIVED` (`src/Game/Space/fly/found.js`): faded paint, dust and oil drawn out along the hull, chips down to the metal at the rims of plates and where a hull flies ahead. It is in the one paint of all ships built plate by plate (`PLATED`): the player's six, the navy, the haulers, the police's drone and, much weaker for their dark paint, the built ships of the Kessari and the Hurn. The pirates keep their own, heavier wear (`worn`).
- The same wear on a ship that stands on the ground (`standingBuilt`).
- Small ships (under 4 lengths) have their fine marks at their own scale, not at that of a cruiser (`o_` in `BUILT`).
- `blades` in the head of `navy-fighter.bin` (and `fighter.py`): the engine mouths of the fighter get `THROAT` in place of a flat ball of light.
- The paint of the player's own ships keeps its loops (`LOOPED`).

## What it costs
No triangle and no drawing call more (a battle at Saturn: 50 calls and 1.43 million triangles, before and after). Windows' compiler: own ships 2.1 s before, 1.5 s now; fleet ships 4.5 s before, 6.0 s now (9.7 s before pull request 322); on the ground 0.04 s before, 0.24 s now. More sums for each point of a hull that is seen; not measured on a real graphics card.

## Tells the AI
None.

## Blocks or limits
None.
