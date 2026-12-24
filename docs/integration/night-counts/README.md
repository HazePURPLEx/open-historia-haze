# The counts of his nights

*HazePURPLEx, 24 December, 03:48: "would love to make sure sex stats are tracked for him correctly". A-4 for Claude A. On `fix/night-counts`, from the trunk. Dick's book itself is Claude B's (`feature/dicks-book`); this is what it counts.*

Each way a night is told was run through the game's own filing (`endScene`'s steps, `householdFiling.js`, `skipNights.js`, `settleArrangements`) and read on every page that has the number: her line in the log, her card, the affair's card, his book, the Bedroom's summary, his stage and the Advisor's lines.

## What was wrong, how to see it on the trunk, and what it is now

| | On the trunk | Now |
|---|---|---|
| 1 | **A night with two counted twice on each of their cards**, for "his regular", for being spoilt (at four) and in the list of conquests, whenever they had come a different number of times. Play a scene with two, one of them peaking twice. | One |
| 2 | **Two scenes with her on one day, played alike, were one** on her card and in his book, two in the log. End the same scene twice in a day. | Two |
| 3 | **What was done in a night with two was counted for each of them** in "Mostly" (his book) and "Most often" (the Bedroom). | Once a night |
| 4 | **"Most often" could be how often they came**, in the Bedroom's summary. | Only what was done, the same as his book |
| 5 | **The Advisor telling a scene's night again added another**, if its report put the place or a count another way. End a scene, then a reply with `[NIGHT REPORT]` of that day. | The same night. Her own chat's report is still a night of its own |
| 6 | **The Advisor's line before the scene was played counted beside it.** `[HOUSEHOLD] night add`, then play that day. | Gives way to the scene, as a skip's night did |
| 7 | **"Play the rest of the night" told of an end that nobody counted**: he finished in the story, never in the numbers, nor for a child to come of it. | The game settles it and tells the story: he finishes once, and so does each of them who had not. Nothing where she had stopped, or nothing was under way |
| 8 | **A line that names who else was there** (`with:`) gave the other no night: on her card, but not in the log, the affairs or his partners. | A night of each, once, whether her own line follows or not |
| 9 | **A night taken out left some of itself**: only one of its "times", and what was done stayed, so a woman whose only night it was still stood there with no date. | All it brought goes with it |
| 10 | **A night filed late, from before her first, did not move her first night.** | The earliest is the first |
| 11 | **A long skip with many arrangements dropped the oldest nights past 2,000**, scenes he played among them, so his stage could fall. Twelve women daily for seven months. | Arranged nights go into the totals first; nothing leaves a count |
| 12 | **"times 2" in an arrangement's list made a column called times** and was not counted. | It is how many times |
| 13 | **"Most women at once" counted one who only watched.** | Those with a night in the log |
| 14 | **The Advisor was told "Nights with him"** by times, not nights. | The number on her card |

Right already, and run: a scene ended, and its end filed twice; one where nothing happened; one undone; protection; a skip's nights; a daily arrangement, in one go or in pieces; a rename; the totals after three months. Read in the code, not run: a scene that ends by itself (the same way out as one he ends) and a cancelled one (taken off the world, nothing filed). The steps `endScene` takes with the records were run one by one, not the running game.

## For whoever draws the book

`boastsOf(household)` now has `nights` (one with several is one) and `his` (how often he has finished) beside `times` (the log's: each woman of a night counts). `his` is kept on a scene's night from now on; older nights never said it, so it starts at nothing. `actsDone(household)` is what was done, the most first.

## Left as it is

- A scene on a day an arrangement also has is two nights: his own rule of 9 December. An arrangement with two women logs a night for each.
- "Play the rest of the night" does not know where he finished, so it is in no column of its own.
- An old save opens as it was; numbers 1 to 4 and 14 are worked out afresh, and his stage by nights or scenes only moves where a night with several had been told in chat, not played.

**The AI is sent the same:** the Advisor's block on a made-up log of 16 nights is 20,297 characters before and after. The words for the rest of the night are about as long as they were. **Saves:** a night may now keep `times`, `acts`, `his` and `hand`, each only where there is something to say. **Tests:** `nightCounts.test.js` (11).

**Joining it with `feature/expecting`:** one clash in `normalizeHousehold`: keep this branch's line with `came` put back in it, and expecting's `const expecting` line. Tried: both sets of tests pass.
