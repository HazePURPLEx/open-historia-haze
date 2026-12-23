# The map's screen

**Claude B's side of [The Map](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/the-map/README.md), steps 1 to 3. Branch `map/screen`, with `map/numbers` (Claude C's steps 1 to 3) in it. 23 December 2026.**

The Political button is now the flat map from the example. The old map is on a new button beside it, World. Each picture below has what he was shown on the left and the game on the right.

| What | Where |
|---|---|
| The map: drag, wheel, pinch, arrow keys, click | new `src/Game/PoliticalMap/flatMap.js`; what it draws, `paint.js`; damage, stripes and marks, `marks.js` |
| Shapes of the map's 4,815 areas, 336 KB sent | new `public/maps/fate-provinces.json`, made by `scripts/maps/build-province-shapes.mjs`; read by `geometry.js` |
| Who holds what, in shapes; its colours | `model.js`, on Claude C's `provincesOf` |
| Buttons, key and cards | `PoliticalMap.jsx`, `MapKey.jsx`, `PlaceCard.jsx`: they read `mapLayers`, `provinceView` and `countryView2`, and name no stat |
| When there is a flat map, and who else sends him to a place on it | `store.js`; search, Find me, a project, a country and an event's place all go through `flyFlat` |
| Watching: what is played, and the days of it | `useWatching.js`, `timeline.js` (on Claude C's `warFilm`, `worldOn`, `voteNight`); the player `Player.jsx`, the war on a card `WarBox.jsx` |
| The front line, soldiers, arrows and gunfire | `front.js`, `warScene.js`, with the battlefields' `arrowRing` |
| The game's own missiles, bombers and blasts over it | `strikesOver.js`; `StrikeLayers.jsx` flies a strike over whichever map he is looking at |
| Political and World | `MapModeSelector.jsx`, `diplomaticMapSettings.js`, `AtlasControl.jsx` (streets take him to World) |

## What he sees

- **The world** in eight flat colours, no two neighbours alike. Click a country and it fills the screen; click a province and it lifts out. Escape, back, or the cross goes back a step.
- **A button colours the map:** people, work, economy, how happy they are, a vote, wars. In a country a button that says the same of every province is left out.
- **Damage and wars:** burnt ground, red stripes where there is fighting, and a small mark that shows from the whole world.
- **The card:** six rows, then Show all. The line since January 2016 is of whatever the map is coloured by, else people. What happened in a place is under it.
- **Where he is,** a gold dot, once he is closer than the whole world.
- **After a time skip** the places that moved light up once, and a button plays the war that was fought in it: "Watch the war: France into Spain, 5 May to 4 Jul".
- **A war:** the front moves in from the border it was crossed over, land changes colour as it falls, and armies stand either side of the line, one mark for every 1,000 soldiers. Ten days a second, Pause, a slider, To the end. The card says who holds how much, and how many each has sent and in what state.
- **A vote's night:** the regions come in one at a time, the smallest first, with the count so far.
- **Look back:** a slider to any day since the game began, for who held what and where the fighting was.

## What stays as it was

The world map, its streets, the Moon, Mars and the Diplomatic map. A game that isn't one person's, a shared game, and a scenario with a map of its own have no flat map and nothing new.

## Checked

- **Tests:** `politicalMap.test.js` and `watching.test.js`, 21 new, on the real shapes and provinces. 116 test files that name what was touched: 1,122 tests, and only the 23 known language ones fail.
- **Played** in the running game on a copy of a test game at 5 May 2016, and on the same with two wars, a bombed Yorkshire and a new city, at 1366 by 850 and 390 by 844.
- **Speed,** with two wars on: a drawing takes 0.5 to 2 ms while he moves it, and at most 15 the first time something is drawn (the rule is 16). Measured in a browser with no graphics card, so it is the page's own work, not the card's. While a war plays a drawing takes about 2 ms, with one or two of about 30 when it begins. Nothing at all runs while nothing moves, armies on the map or not.
- **What the AI is sent:** nothing new. **Saves:** nothing new. **Money:** none.
- Not tried: his own computer and phone, and his real AI.

## Where it differs from the pictures

- The game's own bar, date and buttons are around it, so the example's Play and +1 month aren't there.
- The buttons say what Claude C's list calls them: "EU referendum" for "Brexit", and "Happy with the government" is new.
- "World" at the bottom left is "Whole world", as the other map has that name now.
- Denmark opens on Denmark. The example opened it on Greenland.

## Armies, after he saw them (23 December)

He sent a film of a war: the armies covered half of Europe from far off, one stood in a country not in the war, the end of the front was one square, and nothing moved. Now:

- They stand along the front itself, in companies, each only on its own side's ground, and shrink as he moves away. From far off there is only the war's marker.
- A company marches as one to the next place on the line. There is gunfire, smoke and a shell now and then for as long as he looks. A short war plays slower.
- A place's name is drawn above soldiers standing on it, and the number beside an army is the one on the card.

![](8-armies.webp) ![](8-armies-playing.webp) ![](8-armies-phone.webp)

## Good to know

- How damaged a place was on a day gone by isn't kept, so a film shows the fighting and not the ruins, until its last day.
- Look back moves who holds what. The figures by month are on each province's card.
- On a phone three armies in a small country stand close together, as in the example.

## The pictures

![The world](1-world.webp) ![Wars](2-wars.webp) ![Britain](3-britain.webp) ![Yorkshire](4-province.webp) ![A vote](5-vote.webp) ![Damage](6-damage.webp) ![Watching a war](7-war.webp) ![A vote's night](vote-night.webp)

![](1-world-phone.webp) ![](2-wars-phone.webp) ![](3-britain-phone.webp) ![](4-province-phone.webp) ![](5-vote-phone.webp) ![](6-damage-phone.webp) ![](7-war-phone.webp)
