# Job 1: the slower pace and the harder galaxy

**27 December 2026 · Helper Four · `claude/project-thread-jgl6m7`** (not `space/next-1`: this helper may push to that branch only), on `space/age` `6c7703069`.

## For the owner
- **The first finds take weeks, the last a lifetime.** A steady player has a first star in 2028 and The Far Door in 2090. Somebody who puts everything into it has them in 2023 and 2052.
- **The first region is free, with your first colony round another star.** Each one after it you open yourself, and it costs more than the one before: £80bn for the second, £180bn for the third, £2tn for the tenth.
- **Two ways to open one:** send an Ark and fill the region from your colony there, for half the price; or, with The Far Door, open a door to any.
- **A region takes 60 years to fill at best.** With Seed Ships each one sends people on by itself, once, to one more.
- **After a century:** 21 of the 480 regions for the steady player, 61 for the other, 17 of them full. Holding them all is the work of many centuries.
- **Your old games keep all they have.** Only what is left goes by the new numbers.

## What was built
- `src/runtime/space/age/dials.js`: `TREE_DIALS` (days, costs) and `GALAXY_DIALS` (how fast one fills, who sends on, the price of a door and what makes it cheaper, what a region brings). A line in plain words for each. `techs.js`, `galaxy.js` and the pages read them there.
- What each says is what it does, and a test holds the two together:

| | What it does now | It was |
|---|---|---|
| Seed Ships | every region fills twice as fast, and sends people on to one more by itself | three times as fast, and to four more |
| A Thousand Doors | a door costs half | one passes it on to six at once |
| The Perseus Arm | a door costs a quarter less | each sends on to one more |
| The Eagle Nebula | every region fills a quarter faster (48 years at best) | the same |
| Carina, the Crab | all space research a quarter faster, each | the same |
| The centre | doubles all the galaxy brings | the same |

- The region's card, the map's own lines, the notice (its galaxy page plays the new rules: three ways, up to six centuries) and the galaxy Advisor's count. "They spread" and "Spread this way" are there from Seed Ships on, when there is something to point.
- Every region that begins has a line of news now. There are few enough of them.
- **Long skips take half the time or less,** and each came to the same record to the byte on three big games (in 2041, and two in 2116). Freighters that have settled into their trade by warp aren't stopped for any more, and what he holds, his pace and what countries pay for power aren't read over and over.

## Picks
- **An Ark no longer begins a region for nothing.** At £1bn each, 480 Arks would have filled the galaxy past any price of a door. Now a colony halves the price instead, and needs no Far Door, so there is something to save for long before it is found. The plan didn't have this.
- **A Thousand Doors halves the price** and the Perseus Arm takes off a quarter. I tried a quarter of the price and a third off: 79 regions in 2116 for whoever puts everything in, too far from the plan's 46.
- A region of an old game that has sent people on already doesn't do so again.

## Left, and worth knowing
- **Fortunes grow past use before The Far Door:** about £10tn by 2050 for whoever puts everything in, £23tn by 2090 for the steady one. The script never opens a region from a colony; a player can, and it takes much of that. Wonders, factions and Earth's own research will take more.
- An Ark carrying people still stops a skip each time it lands, as what it brings changes the colony that day. That is most of what is left of the time.
- Nova Prime comes in 2068 for a steady player, as it wants Warp Two.
- The first month of an old game goes by the pace it was saved with.

## How it was checked
- 499 near tests pass (all of space's, its pages, the notices, the catalog, no gradients, the shared game's list of keys, his record, Science). The full suite was not run: Claude G runs it.
- New tests: how long a region takes with each find, that nobody goes on before Seed Ships, the price of a door and all that lowers it, a region from a colony, an old galaxy half full and one full, a trade by warp in one skip and in days.
- Built and played at 1366x768 on a game made for it: the map, a region with a door's price, one filled from the colony there (paid once, begun that day, and Undo is the history's as before), and the notice's page. At 1920x1080 only the map and the first card.
- Not played: an ordinary skip with the AI, and the owner's own save.

![A region with a colony in it](region-from-colony.webp)
