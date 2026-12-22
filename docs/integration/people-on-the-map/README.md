# The people in his life stand where they are on the map

**22 December 2026 · Claude B · `fix/people-on-the-map`.** Started from the trunk at `bbffc65c`; `1b7971c2` (B-27) is merged in.

## For the owner
The people in your life stand in their own part of the city instead of in one ring. In a new 6.6 game you are in Hackney, Saskia is in Mayfair and Harriet is in Putney. A game you already started keeps its people on London's centre, as the places are in the 6.6 file.

![Before and after](before-after.png)

## What was wrong
- The map knows cities, not districts. "Mayfair, London" was found as "London", so all seven stood on its centre, however far in he zoomed. The Advisor is only asked about names the map cannot find at all, so it was never asked about these.
- Everything within 15 km of him was drawn in one ring round him until zoom 14.
- With no home in his diary he was not on the map at all, though his sheet says which room he lives in.

## What changed
- `src/runtime/lifeOnMap.js`: only what is within `AT_HIS_DOOR_KM` (1 km) of him is set round him; the rest of what is near him goes in `around`, each at its own spot. A home is found by its own pinned name before its location. He is at the home he lives in where his diary names no home, or only that home's town.
- `src/Game/Map/lifeLayerStyle.js`: the `life-around` layers, counted together below zoom 11 where badges would overlap; a click on the count parts them. A name takes the first clear side of its badge.
- `scenarios/Fate-London-Roboticist-6.6-Scenario.zip`: ten pinned places (`character.places`), nothing else. They are for the map alone and are never sent to the AI. The room's own location stays "London", as standing for Hackney council reads it (`domesticFacts.js`).

Nothing more is sent to the AI.

## Tests
- `lifeOnMap.test.js` and `roboticist66.test.js`: one new test each. `npm test`, the full suite before B-27 was merged in: 13,887 pass, the 24 known failures and no others. `npx vite build` passes.
- The pictures are the game's own layers and the 6.6 file's own people, drawn by the game's map library in Chrome on a plain ground, not the whole game: [zoom 9](z9.png), [zoom 10](z10.png), [phone](phone.png).

## Players see
Notice `2026-12-people-on-the-map`, and the map above.

## Open
- In a game already started, and for people the story adds later with a district ("Shoreditch, London"), the map still finds only the city. The Advisor could be asked to pin those, as it is for names not found at all; that sends the AI a little more, so it waits for the owner.
- Katya's card says only "London", so she stands beside its centre.
