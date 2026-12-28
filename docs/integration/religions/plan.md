# Religions: the plan the owner said yes to (27 December, 23:25)

**27 December 2026 · thread "Create religions for the game" · on `try/editor` `031d5c322`.** Nothing is built. The page the owner reads, with every rule and the exact words for the AI: https://claude.ai/artifact/7DXSGYnNscZE3cyo1tX4fz

![Religions in 2016](pictures/1-religions-in-2016.png)
![A religion of the player's](pictures/2-a-religion-of-yours.png)

- `sums/table.mjs`: the share of each group in every country of the map, and which source each is from (f: the CIA's Factbook with figures up to 2017; p: Pew, read off Wikipedia's page). Read through a web reader that restates pages: check every figure against its source before it goes into the game.
- `sums/check.mjs`: every country has a row, and what the world adds up to. `sums/proto.mjs`: five years of a new religion, by the sum of `movements.js` at half its speed. `sums/draw.cjs`: the pictures. (The last two were run from a scratch folder; their paths are that folder's.)

## What it builds on
The month of a movement (`src/runtime/movements.js`) for growth · the map's `sides` layers (`regions/view.js`) · a side in a vote (`withMovementSide`) · his say in a country (`grip.js`, "You're known there") · the fifteen numbers (`countrySums.js`) for a ban · `help` rows of a war (`warFight.js`) · moods up there (`space/age/factions.js`) · the rules page's numbers (`rules/numbers.js`, on `claude/project-thread-te3449`). His cults (`regions/his/faith.js`) stay as they are.

- `sums/drift.mjs`: how a country changes by itself, by its own real pace from 2010 to 2020 (jj, 27 December 23:18: religion should change over time). Before building, every country needs its 2010 and 2020 shares; so far only the changes of 5 points or more were read.

No visual change.
