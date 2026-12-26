# Job 111, drawn once (Claude J, 25 December 2026)

Branch `one-map/once`, on `team/map` `7015286f5`. Points 5 and 8 of the plan, and placing by a press.

![The plan's Atlas, the Atlas as it was, and now](drawn-once.webp)

## What he sees

- **The Atlas shows what Political shows:** the nine wars of January 2016 (B-464), one set of colours, one set of names in English, and one card. No second map lies under it any more.
- **The season and the weather are seen from far off** and are gone before the first streets.
- **Placing a home, a car or a business by a press works on both looks.** Before, a press on Political did nothing.
- **A game opens much sooner.**

## In figures

The same game in three copies on one machine without a graphics card, two runs each. Good for comparing, not for how long it takes on his PC.

| | As it was (`33ec4ee7e`) | With 110 (`f9e5ca18`) | Now |
|---|---|---|---|
| Opening, until the map is ready | 35 to 44 s | 11 s | 6 s |
| Layers the old map holds | 69 | 68 | 12 |
| The regions' file is read | twice, 11 MB | twice, 11 MB | once, 5.5 MB |
| Memory of the page | 355 to 372 MB | 230 MB | 217 MB |
| Dragging the Atlas over Europe, a picture (the middle one) | 367 to 415 ms | 48 ms, all weather hidden | 187 to 230 ms; 61 without weather |

**The weather is what a drag costs now:** three speckles laid over whole continents, painted by the processor here. A graphics card should hardly notice. On his PC it has to be tried; if it is slow, the weather is the first place to look.

## How

- `MapScene.jsx`: where `useFlatMap().can`, only the ground, the season, the weather and what the flat map hasn't got (ice, transports, aircraft, sea battles, the war room's arrows, which stay till Alpha answers). Ice needs the regions' shapes, read only while something is frozen. Until a game's own words are here neither map is begun.
- `MapRecords.jsx`, `useRegionRecords.js`, `useCustomCities.js`, `hisLife.js`: what the old layers told the rest of the game, with nothing drawn. The worker has two short answers for it, the list of regions and where the countries lie.
- `pressToPlace.js`: placing, taken out of `Nations.jsx` as it was. Both maps ask it first.
- `GroundUnder.jsx` no longer hides layers: there are none to hide.

## Checked

- The list the search and the AI's places read: 2,527 cities, 202 countries, 4,848 regions, every row the same as before. **So nothing in it changes what his AI is sent.**
- Six presses in the game, on both looks: land, sea, on top of a mark of his, a business. Each was saved within a thousandth of a degree of the press, and none opened a card.
- **A game played as a country: 53 layers in the same order as before, and not one dot different** in three pictures, one with a region's card open.
- To the Moon and back, Find me, the whole world. No error on the page.
- The near tests, three of them new or rewritten.

## Weak, and not tried

- **Firefox: not tried. It can't be had on this machine.** Nor a real graphics card, nor the online ground and streets.
- Not tried in the game: a war with transports, aircraft or ships on the Atlas, frozen water, a strike, a unit placed from Forces.
- **The war room: nothing is lost (B-480, put right 26 December).** I wrote here that it shows no troops on the Atlas now. No game with the flat map has a war room: it needs battlefields, and a game that can only be played as one person has none, by his word of 22 December (`warsPlayOut`, `runtime/gameFeatures.js`). All ten Fate scenarios in `scenarios/` and the one that ships are such games, and Modern Day is on another map. For the same reason the war room's arrows never show under the flat map; transports, aircraft and sea battles are switched off in all of them too.
- A press on a region's label (from further out) puts the thing at the middle of the label, not where he pressed. One word in `flatMap.js` puts it right: `onLife(mark, [mark.x, mark.y], [x, y])`. The flat map's side is ready for it.
- What he puts near Bristol says "Cardiff": the nearest town comes from the scenario's own cities, which have no Bristol. The new list of towns has one.
- Saves and money: nothing changed.

For the notice (118): "The Atlas and Political are one map now: the same countries, names and wars on both. Games open much sooner. Put a home, a car or a business on the map with a press, on either."
