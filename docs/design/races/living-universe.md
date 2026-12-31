# The races live by themselves: the plan
29 December 2026, "Make the universe live by itself". Plan only, nothing is built. It waits for a word to begin.
The owner, 00:37: a living, teeming universe. The governments right, then economies that work, diplomacy between the races, active wars and battles.

## What is there, and what is missing
Read on `claude/project-thread-ydjn63` (`d12a038d9`), which has the governments and the newest races. It isn't joined yet.

| | There now | Missing |
|---|---|---|
| **Governments** | Liss council of seven, five Hurn houses and a throne that falls (`rule.js`, `councilLiss.js`, `throneHurn.js`) | They decide only about the player, and stand still until he has met them |
| **Economies** | Four lines of goods, worlds rich or poor in each, stores, colonies that go short (`lines.js`, `economy.js`), all for the player's own worlds | The races make, need and carry nothing. What the Liss trade comes from nowhere |
| **Diplomacy** | What a race thinks of the player, each reason with its number (`others.js`) | What the races think of each other |
| **Wars** | A design tried by script (`diplomacy/sums.mjs`), not in the game | All of it |
| **Battles** | One to fly, and one worked out by sum, between any two sides (`battles.js`, `battleKinds.js`) | Fleets of the races to fight them |
| **Where they live** | One home world each on the map | Regions they hold, and borders |

Three things found while reading:
1. **The old script would never give us a Liss and Hurn war.** Ten games of a century, player idle: about 22 wars a game, 17 of them Hurn house against Hurn house, and one between a Hurn house and the Liss in all ten together. Its wars come only from moods, not from goods. So goods must become a reason.
2. **They aren't neighbours.** With 14 and 10 regions round their homes, their nearest regions are 3 steps apart, and that script fights at 2 at most. The regions between them are what they will want.
3. **Warships are counted two ways:** about 14 to 23 a house in the throne, 20 a region in the script (about 280 for all houses). It must be one number, or a lost war can't cost a throne.

## The first piece: the Liss and the Hurn
**One quarrel, whole:** the Hurn have metal and fuel and too little food. The Liss have food and little metal. Between them lie a few regions that feed whoever holds them.

1. **They hold regions**, seen on the galaxy map once known: Hurn 14 in five houses, Liss 10. Everything starts on one fixed day of the scenario, met or not.
2. **They make and need** the three goods that travel (People, Building, Ships), by the sort of worlds they hold, with the lines the game has. Each has stores, and a price that rises as a store runs down. Energy stays at home, as for the player.
3. **They trade** along one route each way. A route is cut by war or raids. Short of food, a region builds fewer ships and its house turns from the throne. The player's trade with the Liss comes out of the same stores and at their price.
4. **They think of each other** in reasons with numbers: goods sold, a route cut, a border, a broken word, the last war.
5. **They decide by their own government.** The Liss vote: 4 of 7 for a treaty, 6 of 7 for a war. The Hurn throne decides alone and can fall for it. Peace is asked for by whoever is losing or hungry.
6. **A war** is said a year ahead, with its reason and what would stop it. Fleets go to a named star, take days to get there, and fight there. It ends in peace, a region changing hands, or tribute. Then ten years' truce.
7. **The player** hears of it once he knows them, and sees the fleets on the map. He can fly to a battle and take a side, end the quarrel (food sent, a treaty brought about), sell to either side, or leave it alone. Nothing of his is attacked in this piece.
8. **Seen in** the Peoples page (stores, prices, what they think of each other, the war and why), the galaxy map, and one line of news for each big event. No word to the AI.

## How it is built
- One new record, `age.powers`: regions, stores, warships, fleets, treaties, wars. Like everything else it is part of the save and of Undo. Moods and prices are worked out, never kept.
- One step on the first of each month, with the same dice every time, so one long skip equals many short ones. A battle has its own day. The old script takes about a quarter of a millisecond a month for 20 powers, so speed is not the worry; the size of the save is. Finished wars are kept as one line, the last 30.
- The engine knows no race by name: a race is a row (regions, goods, government, what it wants). Any scenario can have its own.
- Taken over, not written again: the mood numbers, truces and warnings of `diplomacy/sums.mjs`; `votesOf` and `throneOf`; `bySum` for battles nobody flies; `richOf` for what a world gives.
- **Governments thread:** its `governmentOf`, `rulerOf`, `answerOf(world, id, { what, mood }, date)` suit this. Needed besides: their years counted from the scenario's fixed day instead of the day they were met, and house warships read from `age.powers`.

## Order, and when each step is done
| | Step | Done when |
|---|---|---|
| 1 | Regions, goods, stores, prices, one route (rules only, no screen) | 150 years without a store at nothing for ever or growing for ever |
| 2 | What they think of each other, answers from their governments, a treaty | treaties are made and broken in most games, always with a reason on record |
| 3 | War, fleets, battles, peace | see the test below |
| 4 | Peoples page, map, news, Rules & AI page, flying to a battle | a player in a new game finds it; E passes the pictures, G the play |
| 5 | The other races, a row at a time: Kessari (they sell to both sides), Naiun, Velune, then the Ordin and the hive with their endless front, then the young peoples and pirates | the test again after each |

**The test after steps 3 and 5:** 40 games of 150 years, player idle. No race gone and none over half of all regions. Between the Liss and the Hurn one to four wars a century, and peace more than half of the time. No ten years in which nothing happens. One skip and many short ones give the same save. Undo gives back the same save.

Steps 1 to 3 are one piece of work without pictures. Step 4 needs the joined game quiet, and the governments joined first.

## Ours, not asked for by the owner (goes on the version's list and the Rules & AI page)
The year's warning; the ten years' truce; 6 of 7 votes for a war; one region at most changing hands in a war; a home world is never taken; the player isn't attacked in the first piece; which race is rich or poor in what; the test's limits, which only check the numbers and force nothing in the game.

## Left open for the thread that owns it
- The front between the hive and the Ordin holds until something breaks it (the owner, 17:13). Their war is shown as real battles that move nothing by themselves.
- Coalitions and the Long Table are not approved, and not in this plan.
