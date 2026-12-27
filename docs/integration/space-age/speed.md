# The space age: a very big game, fast (after job 152)

**27 December 2026 · Helper Three · `space/ground`.** Built on `space/age` `05855c67f`.

## For the owner
- **Long skips are about three times quicker in a game with a lot in it,** and the page no longer freezes. In a game of ours at 21 September 2016, half a year took 54 seconds in the browser and froze for up to 9 seconds at a time. It takes 18 now, and never stops for longer than about 1.3.
- **Nearly all of that was older than space.** The game counted every region of the map again each time it looked up a country's name, thousands of times in a skip.
- **A huge space age costs little:** 40 colonies, 20 fleets, twelve green worlds. It added 7 seconds to a long skip; now it adds under 2.
- **Nothing that happens in a skip has changed.** The whole save after it is the same, to the penny.

## Before and after
The game's own work, with a pretend AI that answers at once. In Node unless it says browser; this machine has four cores and no graphics card.

| | Before | After |
| --- | ---: | ---: |
| Played game (little in space), half a year from September 2016 | 66 to 68 s | 10.3 to 11.6 s |
| The same game, the next stretch, to June 2017 | 31.9 s | 8.5 s |
| The same game **in the browser**, half a year | 54 s | 18 s |
| ... the longest the page stood still | 9.1 s | 1.3 s |
| Very big space age, 60 days | 7.7 s | 5.0 s |
| ... a long skip, December 2016 to June 2017 | 12.8 s | 6.9 s |
| ... **in the browser**, January to May 2016 | 18.8 s | 14.3 s |
| ... the longest the page stood still | 2.1 s | 0.9 s |
| The same start with no space at all, 60 days | 5.1 s | 4.4 s |
| `settleSpace` alone, very big, 30 / 182 / 365 days | 0.32 / 1.43 / 2.68 s | 0.09 / 0.27 / 0.56 s |
| Opening Space with green worlds, the longest stop | 1.0 s | 0.4 s |

About 3 s of each Node figure is reading and writing the save by the test harness.

## How the same result was proved
The clock and the dice were frozen, each skip was run on the old code and on the new from a copy of one save, and the whole state after it (world, events, chats, game) was compared by its SHA-256. All were the same:
- the very big space age: 60 days, then five long skips one after another, January 2016 to December 2017;
- the same start without space: 60 days, and the same five skips;
- the very big one with two fleets at war with France and Nigeria: two skips;
- the played game: two skips, September 2016 to June 2017.

`settleSpace` alone gave the same record and the same pence for 30, 182 and 365 days. (A skip stops for a vote, so half a year is often less.)

## What was mended
- **`polityIdentity.js`, `withSameMap(work)`.** While `work` runs, who a country's name belongs to is worked out once for each pair of `regionOwnershipOverrides` and `polityOverrides`, however many worlds share them. It is used by `runDays`, `settleBusiness`, `settleSpace`, `voteThatStops`, `dayThatStops` and `grown`: none of them writes into a map in place, they make a new record. **A turn does write in place** (`gameState.js`), so nothing is ever kept outside `work`, and new code inside those must not write into either record. Inside `readingWorld` the answers are kept too, which also helps the Political map.
- `powerStatus.js`: a country's wars and agreements use the index that was already made for all of them.
- `leadersAbroad.js`: somebody new in one office no longer copies every country's politics, only the list of them.
- `regions/days.js`: a day changes its own one copy of the provinces, not a new copy for each.
- `gameDates.js`: the usual way a date is written is read without a pattern.
- Space: what he has found is looked up by name (`knows.js`); what a colony's districts do is worked out once until another is ready, not each month its people grow (`standing.js`); colonies and fleets are read once for each record.
- `SpaceScreen.jsx`: the green worlds put on their new look one at a time, with a breath between.

## The save
The biggest space age is **126 KB of a 1.4 MB world**, after two years played. The countries' politics are 684 KB.

| Part | KB |
| --- | ---: |
| Colonies (82 of them the 1,285 plots) | 90 |
| The last 200 things that happened | 26 |
| Fleets | 5 |
| The tree, worlds, stars, the rest | 6 |

**Nothing was dropped,** because nothing in it can be worked out again. The day a finished district was begun is 27 KB and nothing reads it once the district stands, but it can't be got back, and 2% of a save isn't worth that.

## The screens, in the very big game
- With Space open and nothing pressed, or closed again, the page does next to nothing: under 55 ms of work in three seconds. A press on the tab that is open already works out next to nothing.
- The fleets and the near stars open without a stop anybody would see (under 0.1 s).
- **A colony** of 40 districts takes 1.3 s of work and one stop of 1.9 s the first time. Most of that is this machine drawing 3D without a graphics card, and it was left as it is.

## Not done, or not checked
- The days up there are gone through twice in a skip, once for the story's line. It takes about 0.2 s of a half year in the very big game, so the copy was left whole.
- Speed on a real graphics card, on a phone, and with a real save. The full suite.
- The galaxy and the money numbers were left alone.
