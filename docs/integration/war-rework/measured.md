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
`node docs/integration/war-rework/try-wars.mjs` prints all of it: 29 wars of up to a year, each cut five ways (whole, 4, 73, 5 and 365 skips), saved and opened again between. **The same to the last figure every
time,** on the map that ships with the game and on 6.6's own (`REGIONS=`). **Every number in the sums is a first guess.** They come out believable, not true: Iraq takes Kuwait in 27 days, and in 1990 it took two.

**An alliance (Claude A's third point).** Russia into Estonia with a quarter of its army, on 6.6's map, 15 regions. Neighbours come in on days 2 to 4, Germany and Britain on 8, France on 10, America on 14.

| Who comes | Russia holds | How it ends |
|---|---|---|
| Nobody | all 15 | No land left, day 36 |
| Latvia, Lithuania, Poland | all 15 | Still at war after a year, with no way back in |
| and Germany, Britain, France | 6 | Estonia has had enough, day 102 |
| and America | 0 (3 at most) | Russia thrown out, day 38; it stops at the border |
| the same, all a month later | 0 (15 at most) | Russia thrown out, day 136 |
| Germany, Britain, France, and 40, 400 or 1,000 of his robots | 6, 4, 3 | Day 103, 120, 189 |

**A stuck war:** Yemen and eastern Ukraine with both sides at hold: nothing moves in a year.

## The framework's sums, with a war in them
Claude A's `month()` (`model.mjs`, `plan/stats`), Support starting at 45 with nothing else moving it, the same size every month.

| Each month | As a push that fades: after 6, 12, 36 months | Moving its home, as a law does: after 6, 9, 12, 24 |
|---|---|---|
| small (1) | 44.2, 44.0, 43.5 | 41.5, 38.9, 36.2, 25.3 |
| medium (3) | 42.5, 41.9, 40.5 | 34.5, 26.7, 18.6, 0 |
| large (6) | 40.1, 38.8, 36.0 | 23.9, 8.3, 0, 0 |
| huge (12) | 35.1, 32.7, 27.0 | not run |

**Since then** Claude A's stats plan has replaced `month()`, and he asked that winning cost nothing. The War row of [plan.md](plan.md#the-war-row-as-id-write-it), put through his `country.mjs` on his
Britain, again every 30 days, all healing:

| War | Support after 180, 365 and 730 days | Stability | Economy | Support under 25 on day |
|---|---|---|---|---|
| Winning | 42, 42, 42 | 80, 80, 80 | 67, 67, 67 | never |
| Nobody winning | 39, 36, 32 | 80, 79, 77 | 67, 67, 66 | never in two years |
| Losing, far away | 28, 14, 13 | 78, 73, 70 | 67, 66, 64 | 214 |
| Its own land held and fought on | 14, 13, 12 | 65, 50, 32 | 58, 39, 28 | 113 |

## One loop: the war, then the country (22 December, 21:30)
`REGIONS=<6.6's regions> node docs/integration/war-rework/together.mjs <country.mjs of plan/stats>`. War reads and moves the country's `leader`, and keeps no Support of its own. **This replaces the endings
above.** Eleven wars of up to two years, each in five cuts (one skip, 6 uneven, 146 of 5 days, two halves, 730 of a day), saved and opened between: all the same to the last figure, countries included.

| War | How it ends | Its leader |
|---|---|---|
| Russia into Estonia, alone | no land left, day 36 | 50 to 43 |
| and its neighbours | asks for peace, day 114, all 15 regions held | 20 |
| and Britain, France, Germany | asks for peace, day 200. Held on days 30, 60, 90, 120, 180: 3, 4, 5, 7, 12 | 9 |
| the same, and 40 of his robots | day 210. Held: 3, 4, 4, 6, 11 | 0 |
| the same, and 1,000 | day 255. Held: 3 all through day 240 | 10 |
| and America | Russia thrown out, day 38 | 48 |
| Iraq into Kuwait (2 regions on this map) | no land left, day 19 | 55 to 59 |
| Eastern Ukraine, and Yemen, both holding | still at war after two years, nothing moved | 25 to 22, 30 to 27 |
| Russia attacks Ukraine with a tenth, or half, of its army | asks for peace, day 239, or beaten, day 83 | 25 to 3, or 19 |

**What it showed.** With a flat large a month off the leader for any land held, Estonia gave up on day 171 whoever came: help was worth nothing. So it goes by how much of the land is held. With "nobody winning"
costing something for ever, Ukraine and Yemen asked for peace after 16 months with nobody touching them. So a quiet war costs nothing.

**Round two (21:49).** War now asks by Claude A's `inCrisis` and has no rule of its own: one ending in eleven moved, Ukraine's, from beaten on day 248 to asking on day 239. Asking is followed by 30 days of
talks with nobody fighting, so peace comes 30 days after the days above. Still the same in all five cuts.

**What one machine counts for.** The same 1,000 of them beside Britain, France and Germany:

| Each worth, in soldiers | 1 | 3 | 5 | 10 | 20 | 50 |
|---|---|---|---|---|---|---|
| Estonia asks for peace on day | 200 | 210 | 210 | 217 | 232 | 255 |
| Regions held by then, of 15 | 13 | 13 | 13 | 13 | 11 | 4 |

So one figure for work and for war can't be right: at 3, about what a machine might do in a warehouse, 1,000 of them change nothing in a war, and at 50, one of them staffs a whole café.

**An Action on day 60, another war beside it.** Run again from its day, the war it names is the same as if it had been there from the start, and the other war is the same to the last figure.

**An army contract of his for Estonia:** medium, large and huge (+5, 10, 20 Quality) alone: still day 36. With Britain, France and Germany: day 200, 210, 210.

**Ordinary news, through his sums, on Britain's leader (starts at 40):** a small knock a week is under 25 on day 106; a medium one a fortnight, on day 57; a medium one a month, never. So news alone could bring a
British government down in the first two months. (REVIEW.md, what I added.)

## What the AI would be sent
Counted from the draft wording in [plan.md](plan.md#draft-wording-as-counted).

| | Skip | Advisor message |
|---|---|---|
| No war anywhere | 0 | 0 |
| Three wars far away, nothing to do with him, no Action waiting | 389 | 344 |
| The same with an Action waiting, or with forces of his own | 1,111 | about 890 |
| One he is in, three far away | 1,551 | about 1,330 |
| The most, two in full, three in a line (it was three and five: 2,588 and 2,369) | 1,994 | about 1,770 |

Today a one-person skip is sent nothing about any war while his country is at peace. Once it is at war it is sent 5,794 characters of how to write
orders, and up to 14,610 of battlefields.
