# What is left of the old game underneath

**For whoever builds the new main screen (row 3.24 of [SATURDAY.md](SATURDAY.md)).** Made on 1 January 2027 from `try/editor` at `8dfee8c20`. Nothing in the game was changed.

"The old game" here means Open Historia as it came: a world map on which one plays a country, turn by turn. Fate is played as one person. This page says where the first still lies under the second.

**How it was checked.** "Played" means seen in a build of that commit, in a browser on Linux without a graphics card, on a fresh install. "Broken on purpose" means one file was blocked, or one entry was taken out of a copy of a save. "Read" means only from the code. The AI's words were caught with a pretend AI; no real AI was called. Not tried: Windows, a real graphics card, a phone, a shared game, a real launch, war or strike.

## The big ones

### 1. The old world map runs under every game, and nothing works without it
*Played, broken on purpose and read.* Three pages lie on each other: the old map (`src/Game/Map/World.jsx`, `MapScene.jsx`), the flat political map (`src/Game/PoliticalMap/`), and space (`src/Game/Space/SpaceHost.jsx`). `src/App.jsx` starts the old one first, for every game. It is hidden, but it is there: it still fetched map pictures from the network while the political map was showing. With its program file blocked, the whole game stopped with "Something went wrong", space included, because one error guard in `App.jsx` holds everything.

It can't simply be taken out. These hang on it, and have to stand by themselves first:

| What hangs on it | File |
|---|---|
| The records of places and regions: search, where the player is, the places the AI may name, units and fronts | `Map/MapRecords.jsx` (sits inside the old map), `placeSearch.js`, `useRegionRecords`, used by `AI/gameplay.js`, `AI/liveTime.js`, `GameUI/time.jsx` |
| The signal "the game is loaded" | `mapReadiness.js`, `gameLoadingScreen.jsx` (gives up waiting after 60 seconds) |
| The first work once the map is still | `onInitialIdle` in `App.jsx` |
| Strikes, and the plots and streets of property | `StrikeLayers`, `streetTiles` |
| Placing a port or a property by hand | `placingPort.js`, `placingProperty.js` |
| The map handed to other windows | `mapRef` in `time.jsx`, `advisor.jsx`, `projects.jsx`, `search.jsx`, `stats.jsx`, `forces.jsx` |
| The ground of the Atlas view | `GroundUnder.jsx`, `PoliticalMap/ground.js` |

**Do:** replace. First move the records and the "loaded" signal out of the map. Then start the old map only when somebody opens something that needs it. Give each page an error guard of its own. It costs little speed today (about 20 MB of graphics memory, no drawing in flight), so this is for safety, not for speed.

### 2. If one small thing is missing, the old game comes back without a word
*Broken on purpose, each one seen.* `PoliticalMap/store.js` (`useFlatMap`) shows Fate's map only if every condition holds. Otherwise the old one shows. Who the player is hangs on one entry, `world.groups[name]` with `kind: "person"` (`playerIsPerson` in `src/runtime/groups.js`).

| What was missing | What came |
|---|---|
| The file `maps/fate-provinces.json` | The old pale blue map with curved country names. The buttons for the other views were gone. Nothing was said and nothing tried again |
| The entry that says the player is a person | The old map, a country's flag button, and the votes gone: a country game |
| The map's stamp in the save (`builtInMap`) | The old map and the flag button |
| The player switched to a country (the Cheats page offers it, in `cheats.jsx`) | A country game with the person's first page: "You are United Kingdom, 18: a boy genius" |

A shared game always gets the old map (*read*).

**Do:** replace. The new screen has no old map to fall back to. A missing file is fetched again, then said plainly with a button to try again. A missing entry is put back from the save, or the game says what is wrong. Test each of the rows above.

### 3. Time and events live in the old screen, and some still pull the player out of space
*Read; only Escape was played, and it stays in space now.* The clock itself is shared already (`Game/Live/clock.js`). The control for it, the skips and the events all live in `GameUI/time.jsx`, 4,283 lines. So that file can't be dropped with the old screen; the new screen has to call it.

- **Still closing space and showing the Earth:** a launch he isn't on (`SpaceMap.jsx:180`), unread events (`SpaceMap.jsx:394`), the place of an event (`time.jsx:486`), coming home (`time.jsx:3009`), watching strikes (`time.jsx:3822`), and the windows for a port, a property and search.
- **Loading a game left in space** shows the Earth map for a moment before space comes (about two seconds here). *Played.*
- **Turns are still underneath.** `cantRun` in `src/runtime/live/liveDays.js` sends the player back to skips in a war that doesn't play out, with a national treasury, or with a project that moves a border.

**Do:** replace the jumps: one screen that moves its view and never closes one page to show another. Keep the clock and the skips.

### 4. In places the AI is told this is a strategy game about a country
*Caught with a pretend AI.* Skipping time is right: it says the player lives one person's life. These are not:

- **Plans for a project,** the worst: "You are the planning staff of (the player's name) in an alternate-history strategy game", a "government" and "this country". It isn't told that he is a person.
- **Suggestions for actions,** and turning one's own words into an action: a strategy game where the player leads a state. A passage further down says he is a person.
- **Posts on Rostra:** an alternate-history strategy game.
- **Phone texts:** "a strategy and life game".
- Others in `src/Game/AI/defaultPrompts.json` (goals, scenes, places, the words for before the start). *Read.*

**Do:** replace the words, **only after the owner has seen and agreed to them**. Row 4.42. Project plans first.

### 5. Anything newly made begins as the old "Modern Day"
*Played on the desktop.* A fresh install shows only Fate: Rise to Power, which is right. But "Create Scenario" makes a world of 2016 where one plays the United States, with the old regions, and a new scenario begins with "a country" allowed and "a person" not (`server/gameFeatures.js`, `server/seed/default`). The website and Android versions put in Modern Day first instead of Rise to Power (`src/runtime/web/libraryStore.js`, *read*); they aren't how Fate is sent out today.

**Do:** replace. New worlds begin from Fate's own map and with one person. About 152 MB of the old map's files come with every install (`scripts/map-assets.json`). Part may be dropped once number 1 is done, not before: check what still reads each file.

### 6. Buttons of a country's leader in a person's life
*Played.* "Diplomatic draft" and "Public statement" in the Advisor, "Switch country" in Cheats (*read*), "Start new campaigns" in the main menu, "Show countries' money in" and "How hard should the world fight back?" when a game begins.

**Do:** leave them out of the new screen unless the owner wants one for a person. Ask with a picture of the new screen, not one by one.

## Keep
- **The real Earth map:** areas, borders, cities and Fate's own flat map.
- **Licence and credit.** The AGPL licence, the copyright lines at the head of files, "Based on Open Historia" in the main menu (`libraryBar.jsx`), and the credits of the map data. They must stay visible in the new screen too.
- **The engine:** saves, the shared clock, the days worked out by themselves. That a person is stored in a field called `country` is ugly but harmless, and every old save has it. Keep it; mend number 2 instead.
- **Checked and fine:** a game started without a scenario is refused cleanly, Escape in space stays in space, and the scenarios sent with Fate all begin with one person.

## Order for the builder
1. Records and "loaded" signal out of the old map. 2. An error guard for each page. 3. No silent fall back (number 2). 4. The new screen, with the old map asleep. 5. The jumps of number 3, once the Liss are in, because they change `SpaceMap.jsx` and `time.jsx` too. 6. New worlds and leftover buttons.
