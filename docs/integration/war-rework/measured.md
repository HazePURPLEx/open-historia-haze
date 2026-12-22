# What was measured for the war plan

**22 December 2026 · Claude C.** The numbers behind [plan.md](plan.md). Trunk `d37a545f`, the map that ships with the game, no AI called.

## Today's engine (`src/runtime/fronts`), run the way a skip runs it
Medium difficulty. Where it says "given figures", each country had its people and army figures typed in by hand; 6.6 gives none.

**The same war, cut into different skips, is a different war.** Nobody commands on either side, given figures, 180 days from 1 March 2016.

| War | One skip of 180 days | Six of 30 | 7, 23, 45, 15, 60 and 30 |
|---|---|---|---|
| Germany attacks Poland: regions Poland has left, of 16 | 4 | 1 | 0 |
| Russia attacks Ukraine: regions Ukraine has left, of 26 | 12 | 9 | 5 |
| Time to work it out, on this machine | 35 and 41 s | 36 and 35 s | 24 and 26 s |

**With no figures, everybody is as strong as everybody.** As in a 6.6 game while Britain is at peace.

| War | Troops on day 1 | After three months |
|---|---|---|
| Iraq attacks Kuwait | 36 against 54 | Nothing taken |
| Germany attacks Luxembourg | 29 against 47 | Nothing taken |
| Russia attacks Estonia | 36 against 41 | Nothing taken |
| India attacks Nepal | 36 against 54 | Nepal has 5 of India's regions |

**Overseas:** Britain at war with France, and America with Iraq: 90 days, no battlefield opens.

**An Action:** an event of his Action that takes Warsaw's region, a week into a German war with Poland, is left out: "on a battlefield the troops
take ground or they do not".

**How much of it runs when nobody commands** (Node's own coverage, three wars, two skips each):

| | Lines |
|---|---|
| In the folder, tests left out | about 25,600 |
| Of those, code | 18,356 |
| Code that ran | 9,699 (53%) |
| Files never even loaded | 3,645 lines: `warRoomOps`, `plans`, `fortifyOps`, `engineer`, `view`, `heldRegions`, `syntheticMap` and all ten of `mind/` |
| Least used of the rest | `wayfinder` 12%, `home` 15%, `invade` 18%, `swarms` 21%, `shield` 24%, `transports` 28%, `airStrike` 28%, `orders` 29% |

## The plan's sums (`war-sums.mjs`)
`node docs/integration/war-rework/try-wars.mjs` prints all of it. Fifteen wars of up to a year, each cut five ways (whole, 4, 73, 5 and 365 skips):
**the same to the last figure every time**, in 1 to 45 milliseconds. **Every number in the sums is a first guess.** They come out believable, not true:
Iraq took Kuwait in two days in 1990, and here takes half of it in three weeks.

## The framework's sums, with a war in them
Claude A's `month()` (`model.mjs`, `plan/stats`), Support starting at 45 with nothing else moving it, the same size every month.

| Each month | As a push that fades: after 6, 12, 36 months | Moving its home, as a law does: after 6, 9, 12, 24 |
|---|---|---|
| small (1) | 44.2, 44.0, 43.5 | 41.5, 38.9, 36.2, 25.3 |
| medium (3) | 42.5, 41.9, 40.5 | 34.5, 26.7, 18.6, 0 |
| large (6) | 40.1, 38.8, 36.0 | 23.9, 8.3, 0, 0 |
| huge (12) | 35.1, 32.7, 27.0 | not run |

**Since then (21:04)** Claude A's stats plan has replaced `month()`. The War row of [plan.md](plan.md#the-war-row-as-id-write-it), put through his `country.mjs`
(`35135a59`) on his Britain, each row again every 30 days, all healing:

| War | Support after 180, 365 and 730 days | Stability | Economy | Support under 25 on day |
|---|---|---|---|---|
| Far away, going well | 36, 30, 22 | 79, 77, 74 | 67, 66, 65 | 578 |
| Far away, losing | 27, 12, 9 | 77, 72, 67 | 67, 66, 64 | 202 |
| Its own land held and fought on | 14, 13, 12 | 65, 50, 32 | 58, 39, 28 | 113 |

## What the AI would be sent
Counted from the draft wording in [plan.md](plan.md#draft-wording-as-counted).

| | Skip | Advisor message |
|---|---|---|
| No war anywhere | 0 | 0 |
| Three wars far away, nothing to do with him, no Action waiting | 389 | 344 |
| The same with an Action waiting, or with forces of his own | 1,080 | 861 |
| One he is in, three far away | 1,520 | 1,301 |
| The most: three in full, five in a line | 2,588 | 2,369 |

Today a one-person skip is sent nothing about any war while his country is at peace. Once it is at war it is sent 5,794 characters of how to write
orders, and up to 14,610 of battlefields.
