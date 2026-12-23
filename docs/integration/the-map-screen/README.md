# The map's screen

**Claude B's side of [The Map](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/the-map/README.md), steps 1 and 2. Branch `map/screen`, with `map/numbers` (Claude C's step 1) in it. 23 December 2026.**

The Political button is now the flat map from the example. The old map is on a new button beside it, World. Each picture below has what he was shown on the left and the game on the right.

| What | Where |
|---|---|
| The map: drag, wheel, pinch, arrow keys, click | new `src/Game/PoliticalMap/flatMap.js`; what it draws, `paint.js`; damage, stripes and marks, `marks.js` |
| Shapes of the map's 4,815 areas, 336 KB sent | new `public/maps/fate-provinces.json`, made by `scripts/maps/build-province-shapes.mjs`; read by `geometry.js` |
| Who holds what, in shapes; its colours | `model.js`, on Claude C's `provincesOf` |
| Buttons, key and cards | `PoliticalMap.jsx`, `MapKey.jsx`, `PlaceCard.jsx`: they read `mapLayers`, `provinceView` and `countryView2`, and name no stat |
| When there is a flat map, and who else sends him to a place on it | `store.js`; search, Find me, a project, a country and an event's place all go through `flyFlat` |
| Political and World | `MapModeSelector.jsx`, `diplomaticMapSettings.js`, `AtlasControl.jsx` (streets take him to World) |

## What he sees

- **The world** in eight flat colours, no two neighbours alike. Click a country and it fills the screen; click a province and it lifts out. Escape, back, or the cross goes back a step.
- **A button colours the map:** people, work, economy, how happy they are, a vote, wars. In a country a button that says the same of every province is left out.
- **Damage and wars:** burnt ground, red stripes where there is fighting, and a small mark that shows from the whole world.
- **The card:** six rows, then Show all. The line since January 2016 is of whatever the map is coloured by, else people. What happened in a place is under it.
- **Where he is,** a gold dot, once he is closer than the whole world.
- **After a time skip** the places that moved light up once.

## What stays as it was

The world map, its streets, the Moon, Mars and the Diplomatic map. A game that isn't one person's, a shared game, and a scenario with a map of its own have no flat map and nothing new. The camera that watches a strike still goes to World, until step 3.

## Checked

- **Tests:** `politicalMap.test.js`, 14 new, on the real shapes and provinces. 160 test files that name what was touched: 1,657 tests, all pass.
- **Played** in the running game on a copy of a test game at 5 May 2016, and on the same with two wars, a bombed Yorkshire and a new city, at 1366 by 850 and 390 by 844.
- **Speed,** with two wars on: a drawing takes 0.5 to 2 ms while he moves it, and at most 15 the first time something is drawn (the rule is 16). Measured in a browser with no graphics card, so it is the page's own work, not the card's. Nothing at all runs while nothing moves.
- **What the AI is sent:** nothing new. **Saves:** nothing new. **Money:** none.
- Not tried: his own computer and phone, and his real AI.

## Where it differs from the pictures

- The game's own bar, date and buttons are around it, so the example's Play and +1 month aren't there.
- The buttons say what Claude C's list calls them: "EU referendum" for "Brexit", and "Happy with the government" is new.
- "World" at the bottom left is "Whole world", as the other map has that name now.
- Denmark opens on Denmark. The example opened it on Greenland.

## Next, step 3

The front, soldiers and strikes, election night, and the slider back to January 2016.

## The pictures

![The world](1-world.webp) ![Wars](2-wars.webp) ![Britain](3-britain.webp) ![Yorkshire](4-province.webp) ![A vote](5-vote.webp) ![Damage](6-damage.webp)

![](1-world-phone.webp) ![](2-wars-phone.webp) ![](3-britain-phone.webp) ![](4-province-phone.webp) ![](5-vote-phone.webp) ![](6-damage-phone.webp)
