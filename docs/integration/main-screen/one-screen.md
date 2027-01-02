# The main screen: one frame for Earth and space

**1 January 2027 · the thread "Build the new main screen" · `claude/project-thread-u97pqj`.** Built on `try/editor` `8dfee8c20`, brought onto `db6afbec4` on 2 January and handed to the joiner.

## For the owner
- One screen from your home to the stars: the same frame, clock, money line, pages and writing box on Earth and in space.
- The game keeps you where you are. Loading, launching, skipping time and reading news no longer bring you back to the map of the Earth.
- A fault in one page closes that page and the game goes on. A game never shows the old map without saying why.
- The old map isn't loaded any more until the Atlas, the war room or a unit needs it. None of its files are deleted.

## What was done without being asked
- The row of map colours stands behind a button; the line "For space" and the button "Whole world" are hidden in the clear view.
- The old bars at the bottom are gone there; a new game opens at the home; a card points to the start form while it waits.
- The monthly sum is hidden beside the money in windows under 1500 px wide while the Advisor is open.
- Atlas, Net or Globe is kept for each game, and so is the ground picked and the name typed for a new base (until the page is closed).
- "What this does elsewhere" stands at the end of a page, no longer near its top (Business).
- The Advisor's "place unit", Forces and the project board fly the new map, not the old one under it.

## What changed
In `src/Game/GameUI/main/`, all new: the frame, the strip, today, what is yours, the writing box, the money, and the cards that say what is missing.

Outside it:
- `GameUI/main.jsx`: the frame, the guards, the cover that stays until space is up, the records of places beside the map.
- `GameUI/time.jsx`: the one clock; a skip and "Start the Earth from here" leave space open; "Go there" on news read in space.
- `GameUI/chat.jsx`, `menu/`, `actions.jsx`, `search.jsx`, `gameLoadingScreen.jsx`: the pages and their guards, one entry "Ships", the writing box's ways in, the words of the cover.
- `GameUI/window/`: the place for "What this does elsewhere" (`Elsewhere.jsx`, table `PAGES`: a page is one line there, and its sum in `runtime/elsewhere.js`).
- `runtime/PageGuard.jsx`, `ErrorBoundary.jsx`: one page's fault.
- `App.jsx`, `Map/worldMapNeeded.js`, `Map/MapRecords.jsx`, `Map/MapScene.jsx`, `Map/StrikeLayers.jsx`: the old map sleeps; what it knew, and the strikes, stand beside it.
- `PoliticalMap/store.js`: the map's file is asked for twice, and a save that has lost the name of its map is judged by its areas.
- `Space/SpaceMap.jsx` (five small places, in `9d6ccce23`), `SpaceHost.jsx`, `useSpaceSaid.js`, `seat/kept.js`: space stays open and the place is kept. `Space/Fleets.jsx`, `send/ShipsPanel.jsx`, `Bases.jsx`.

## Tried in the running game
- Seen on the old version: a launch in space threw the player out to the Earth, and loading after it stayed there; a game left in space showed the Earth first. Flying to Mars alone never did it. "Read them" and "Go home" or "Start the Earth from here" did it by the code; that was not seen happening.
- New version: loading at Mars, in orbit and at the near stars; a launch; a skip of a week on Mars; World pressed 50, 300 and 650 ms after Solar System; the second ground on Mars kept over a visit to Research; news over Mars, and its way to France; a launch drawn on the Earth's map with the old map asleep; the Atlas waking it.
- A person's record missing, a map's name missing, a country played, the map's file blocked: each says so or mends itself.
- Speed, old and new (1100x640, drawn without a graphics card, pictures a second): Earth 27.4 and 29.2, with time running 50.1 and 52.3; space 15.9 and 15.4, running 13.8 and 14.4. Measured before the old map slept.

## 2 January: a war, and the packed client
- The packed client (the test client's own packing, `electron-builder.test.yml`, run on Linux: there is no Windows here): it fetches its map at the first start, opens a new game, plays, and comes back to the Solar System after being closed there.
- A made war between two countries, in a new game of one person: armies on the map, a week's and a month's skip, twenty days of running time, the war watched again day by day, and a month's skip from the Solar System, where one stays. The old map never woke.
- Found and mended: the bar for watching a war stood under the open country's card and over what waits today, and a country's card reached over the strip.
- The war room has no place in a game of one person: its wars play out by themselves (`warsPlayOut` in `gameFeatures.js`).

## Tests
- 2 January, after the merge: everything but the 3D editor's own tests; 26 fail, the same as on `try/editor`.
- `npm test` in parts (`server/`, `src/Game`, `src/runtime` and the rest); the tests of the 3D editor's people (`src/SceneMaker/`, untouched here) were begun and stopped for time. Run again in the whole before joining.
- Failures: the 23 known ones, and three more that fail on `try/editor` `8dfee8c20` just the same: two of `runtime/rules/rules.test.js` ("run node scripts/rules/build.mjs") and one of `runtime/skipNights.test.js`. Not touched: they are about rules.
- Outside `npm test`, old as well: `scripts/scenarios/roboticist67.test.js`, `server-mp/test/validateParity.test.js`. Eight files of `server-mp/test` fail as well and were not looked into.

AI requests: nothing was added to what the AI is told. Not measured with a request capture.

## Players see
Update notice `2027-01-one-screen`, a major one with a theme of its own.

## Open
- After the base is ready: tilting the space map, right click sends, lanes, and the title "Fleets" on the page "Ships" (`SpaceMap.jsx`).
- A person who switches to a country can't switch back in Cheats: its list holds countries only. Older than this work.
- Not checked: Windows itself, a shared game, a country played with units of its own, and the tests of the 3D editor after the merge.

## Research in one place (2 January 2027)

- Science, "Working on": what is under way on the space tree and its lines of the Earth stands there too, soonest first, each with the days it takes (`runtime/space/age/underWay.js`). A press opens it where it is.
- Science has "In space" among its pages. It opens the space tree, which stays as wide as the window, over the map. The tree's first row has "On Earth", which opens Science.
- Nothing about research itself changed, and the AI is told nothing new.

## People in one place (2 January 2027)

- People has a page "In space", right after those one hasn't met: who leads a fleet or governs a world, who works aboard the ships, and how many fleets have nobody to lead them (`runtime/space/age/upThere.js`, `GameUI/people/UpThere.jsx`). It is there only while somebody is. A press opens their card in space.
- Somebody who is among one's People and up there as well has both on their page, with "Show in space"; their card in space has "See him among your people", and the list there "All your people".
- "People in space" in the list of all pages opens that page. "Crew" stays, since one hires there.
- The card of one of them in space stays the only one where something is done with them. Nothing is told to the AI.

![People in space](pictures/people-in-space.jpg)
![Somebody's page, with what they do in space](pictures/person-in-space.jpg)

## Power in one place (2 January 2027)

- Power has a page "In space", while something of one's own is up there or somebody there has to do with one: what waits for an answer, how far each country has come (with its homes, in a game with others in it), the companies with homes there, one's own people who want something of their own, and the peoples one has met (`runtime/space/age/powerUpThere.js`, `GameUI/power/UpThereTab.jsx`). A press opens the card in space, which stays the only place where something is done about it. Nothing is in it of a star that is still dark.
- A country's own page under Power says how far it has come in space, and its card in space has "How it does on Earth".
- "Countries", "Factions" and "Aliens" stay in the list of all pages.
- Mended, found by the playtest: a card under Today about space (who governs a world, a fleet without a leader, a sea, a find) did nothing with the map already open. It now opens the Earth's page with that very question first (`askedOnEarth` in `Space/openSpace.js`).

![Power, in space](pictures/power-in-space.jpg)
![A card under Today opens its question](pictures/today-opens-the-choice.jpg)

## Money in one place (2 January 2027)

- Business, Money has the money of space right under what one is worth: one's credits, and what everything up there earns and costs in a month, a line for each thing (`runtime/space/age/moneyUpThere.js`, `GameUI/business/MoneyUpThere.jsx`). What is paid in credits is one list, and what space brings at home another: the two purses stay two, and no sum adds them up. A press on a line opens its card in space.
- "Change money" is there as well, the same as at a market (`Space/ChangeMoney.jsx`), with its Undo. "Your credits" in space leads back with "All your money".
- Under the price of a launch, a satellite, a base, a station, a ship, a fleet, a gate, a district, settlers or a superweapon stands what one has in the purse that pays for it, and no longer only when it is too little.
- No sum, price or rule has changed, and nothing of it is told to the AI.

Done without asking: what one sells to many countries is one line with how many they are; the six largest lines are shown first, and "Show all" gives the rest. Whoever plays a country has one purse for both, so no credits stand there.

![Money, with space beside it](pictures/money-together.jpg)
![What one has stands under the price](pictures/money-under-the-price.jpg)
