# Another people's space: no colonies in it

**31 December 2026 · Claude, worlds team · `claude/project-thread-erymx3`.** Built on `try/editor` `a5169fd58`.

## For the owner
Nobody founds a colony in a region of the galaxy that another people holds, nor do your people fill one. The colours on the galaxy map are the rule: what a people loses is open from that day, what it gains is closed. The Sun's region and all forty near stars stay free. The Carina Nebula lies in Hurn space, so its bonus can't be had in a new game until a way to win a region is built.

## What changed
- `runtime/space/age/theirSpace.js` is new: `noColony` (moved from `homes.js`, and wider), `noRegion`, `heldBy`, `closedTo`. It reads `powers.js`, as the map's colours do.
- Asked by orders of fleets, Arks under way, whoever governs, the Mother Yard, dev mode, doors, spreading, the Long Bridge and the Lanterns.
- The last goal of the galaxy is every region no other people holds, wherever a text names it.

## Tests
- `node --test` on all of `runtime/space`, dev mode and the space map: 1,025 pass. The notice, gradient and catalogue tests pass. The full suite was not run.
- AI requests: no new instruction. What it can read of this is in the pull request, word for word.

## Players see
Update notice `2026-12-their-space-stays-theirs`. Pictures: the project's files, `homes-stay-theirs/their-space/`.

## Open
- Winning a region from a people, by war or by treaty, doesn't exist. It is to be a piece of its own, with a plan first.
- When peoples get colonies of their own, those lie in their regions and are closed already. One outside them would have to be added to `noColony`.
- Not checked: a phone, Windows, a real graphics card, a real AI.
