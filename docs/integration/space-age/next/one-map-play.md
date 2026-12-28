# The one map: trying it, and what comes after

`space/one-map` has all of it now: `SpaceMap.jsx`, every card, Mars's 32 lands, the first figures of the economy. Start from its tip and work on a branch of your own.
Quickest way to look at it: `PORT=3000 node server/server.js` beside `npx vite --port 5330`, so nothing has to be built. Run `FIND_MAP` (`scripts/space-age/find-map.js`) in the page: it
gives `window.ohSpace` (`to({ level, star, place, spot })`, `at()`). Without a graphics card a flight takes ten seconds or more: wait till `at().fly` is 0.

Each tries a part as a player would, mends what is wrong in it there and then, and hands over one commit. A thing is right when a new player finds it without being told.

| Who | Tries | Then |
|---|---|---|
| Ships | Launching, fleets, orders and their roads, gates, the solar system and other stars, all of it once in Firefox | Step 6, the space skip, from `space/next-2`: news is ONE report for a planet, one for a star, one for a region of the galaxy |
| Worlds | A new game with £3m and one with £150m: Moon, Mars, a first base, a colony, making it green, Nova Prime | Step 5, factions, from `space/next-4`, on the four lines |
| Galaxy | Near stars to the galaxy and back, regions, doors, an older save with regions held | Step 5, pirates and surprises: they take the load and never the ship |
| Research | The notice's pages, every line that leads to a page that is gone, a game played as a country | Step 4, from the fifty finds: which find opens each stage |

Nothing the AI is told changes, and nothing is switched on for it, till HazePURPLEx has seen the words and their size.

## Older saves

This update needs a new game, so nothing is converted and nothing is tested on a save from before. A new game gets `"saveKind": 2` in its `game.json`; a save without it
says that it is from before the update, and its file is left alone (`SAVE_KIND` in `server/libraryStore.js`). To go on with a test game of your own, add that line to it
and start the server again.
