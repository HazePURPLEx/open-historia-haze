# New colonies: the round red houses in the town one walks in

**2 January 2027 · Claude, "Build up the new space colonies" · `claude/project-thread-gttijh`.** The [cities of a red world](colony-mars-cities.md) were pictures from the air; this brings their houses into the trial one walks in, at eye height. The coordinator asked for it on jj's "yes" of 18:32.

## For the owner

Round First Light stand 25 houses now, along the roads that were there: small round ones, round ones of two and four storeys, long vaults half sunk in the ground, and two that are dug into their own bank of earth with a garden under glass. One walks up to them and round them; each has a lit door, windows in deep bands, pipes, tanks and sand blown against its foot, and its own path of slabs to the road. "Homes" in the list of buildings is made of the same round houses. The glass street in the middle is as it was.

**Done without asking:** where the 25 stand; the ground beside the town stays free for what one builds; their doors stay shut and there are no rooms inside; nobody new walks about out there.

**The ten other buildings have the same look since the same evening** (the coordinator asked for it; the owner hasn't seen it yet): thick cast walls with round corners, a pale brow, a soft roof, the same round locks as the houses. Three were made anew: the works are three long vaults with glass along their ridges; the laboratory's dome sits on a round house with a band of windows; the garrison is a round fort with four round towers. The port's tower is round. The tanks, the reactor, the shaft tower, the cranes, the ship being built and the garden's dome are as they were. What each costs and does is unchanged.

## What changed (all in `scripts/space-age/made-worlds/colony/`)

- `dwellings.py` (new): the five houses and the new `homes`. `kinds.py` has them in its list, so they get their light the same way: `SCENE=small` (or `round`, `tall`, `long`, `ring`, `homes`), then `turns.mjs`. About seven minutes for all six with four at a time.
- `kinds.py`: `body` casts a round house instead of a block, `way_in` gives it the houses' lock; `works`, `lab`, `garrison` and the port's tower are new. `dwellings.py` has what they take from the houses (`vaulted`, `turret`). About a quarter of an hour of light for the ten.
- `trial/quarter.js` (new): where the houses stand. They come while the town loads, are solid, and count when one chooses a place ("A house stands here.").
- `trial/outlines.js`, `houses.js`, `places.js`, `try.js`: sizes, the five new kinds, messages.
- `plan/ways.js`: a path whose door is so close to a road that its first step lies on it failed with an error. Mended.
- The light files are in the project's files, `new-colonies/light/colony-light-houses.tgz` (houses) and `colony-light-buildings.tgz` (the ten); unpack both over the earlier ones.

## Tests

- `node --test trial/quarter.check.js plan/*.check.js`: 21 pass, none fail. `grow/*.check.js` pass too (33 together). eslint clean on `trial`, `plan`, `grow`. The full `npm test` was not run: nothing the game loads changed.
- Played in Chromium without a graphics card (`node trial/play.mjs <page> <pictures> quarter`, then `drive`, `above`, `more`, `count`): he runs at every house from sixteen sides and gets into none; no house stands in a rock or an older hut; Homes are chosen, built and stand; the buggy drives and stops at the town's wall; building from above works.
- **Found and mended on the way:** ten of the first 26 houses stood in rocks or older huts, and one had its door at a rock, which refused every building everywhere. They were moved and one was dropped. The `quarter` step checks it against the real ground now.
- **The ten other buildings:** each looked at in the trial from two or three sides; choosing, refusing, building and the view from above played again. Found and mended: their new roofs came out black in the trial though right in the first pictures (the skin jumped from point to point, so its directions were empty).
- Cost at maximum: 4.2 to 6.9 million triangles on foot, 7.8 from above (5.6 before the houses).

## Players see

Nothing yet: the game doesn't load it. The owner can walk it on a private page: https://claude.ai/artifact/6pUUfknpDJTD4iRJCY6ve9. No update notice.

## Open

- Not tested: a real graphics card, a phone, Low and Medium with the new houses.
- The glass street in the middle and the glasshouse keep their own shape.
- Each house's shade falls on the sand but not on its neighbour.
- The town under an opened sky, as the world turns green, exists as [pictures](colony-green-stages.md) only.
