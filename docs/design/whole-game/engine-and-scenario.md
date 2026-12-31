# Where the engine still assumes Fate

The owner, 28 December, 19:21: the scenario and the game engine are different things; Fate was the scenario with all the features, the engine and space should let you play as anything you want. Checked on the joined branch `a3c58a2d8` by "Connect all the gameplay systems". Add what you find, and strike what is mended, with the commit.

| What | Where | Mended |
|---|---|---|
| Playing a country, Space shows only Here and Countries: no Research, Fleets, Factions, Life, Peoples | `SpaceMap.jsx` `TO_LOOK`, `playerIsPerson` | `claude/project-thread-rl5q50` `3f17f131f` (waits to be joined) |
| Money is only a person's Fortune (`fortuneOf` gives null for a country), and `pay` lets anything through then | `space/program.js` `pay`, `pilot.js` `withShipBought`, `character.js` `withMoneyOut` | `claude/project-thread-rl5q50` `3f17f131f` (waits to be joined) |
| Every game starts with nothing in space, whatever its year. A scenario can hand over `hisSpace` (Rise to Power does, for the Vault) but the scenario maker has no page for it | `scripts/scenarios/rise-to-power.mjs`, `src/Editor` has nothing | |
| A ship of his own needs Life Support and a launch site of his own (a rule that can be deleted: `n-own-ship-needs`) | `pilot.js` `ownShipNeeds` | |
| Landing and walking: only at places of his own | `fly/marks.js` `landingsOn`, `colonyBy` | |
| Every price in space is written with £ | 18 files in `src/runtime/space` and `src/Game/Space` | `claude/project-thread-rl5q50` `3f17f131f` (waits to be joined) |
| Live time is for a game about one person | `runtime/live/liveDays.js` | `f723fc7d5`; still not for a country that keeps a Treasury |
| A day that isn't known is 1 January 2016 | `governed.js:56`, `peoples.js` `FIRST_DAY` | |

Fine as it is: real countries' space programmes (`programmeRows.js`) are found by the country's name and the date, so a made-up world has none of them, and 1900 none yet. The calendar's events are the scenario's; what they do to a country is found by their id (`calendarNews.js`).

Tried without the game's page: a country in 2016, in 1900, a made-up land in 2300 and a poor person in 2016 each go through a year of space without a fault.
