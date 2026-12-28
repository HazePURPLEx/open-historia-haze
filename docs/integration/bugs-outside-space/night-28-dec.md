# Known faults, mended in the night of 28 December
Eight commits by Claude F on `df1793704`, one for each fault. Nothing in them is joined, and nothing goes to a client. No new rule, no new word to the AI, nothing touched in the four rules or in the checks for under 18 and family.

| Commit | Fault | In one line |
|---|---|---|
| `882d931e4` | B-585 | An Action sends as many of his as it says |
| `6e864fcc7` | B-587 | "The war between the United States and Moldova" on every page |
| `c72ddb0d4` | B-588 | Exporting a game of a scenario that ships with the game asks nothing |
| `9163acf54` | B-591 | Record of changes in You, Settings opens on every record |
| `cd21ce97f` | B-592 | The event that ends a war raises no armies |
| `12d213ae4` | B-593 | Robots still on the bench have their day |
| `8018c60f6` | B-595 | Settings says not to put the whole log in public |
| `d11f6a533` | B-598 | The Atlas keeps its ground however often he visits Space |

Each takes its line of the update notice "Known faults, mended" with it (B-593 has none: too small). They touch the same notice, so they join best in this order.

## The list for the owner
**Not asked for, or decided by us:**
1. (B-585) Robots, guards or units that an Action sends beyond what he had are his from then on. They cost nothing to get. Guards then draw wages and units their upkeep, as any others do.
2. (B-585) An Action that says "all" and a figure sends that many in all. What is missing is added to whoever he has most of.
3. (B-585) An Action could send or make at most 10 million of a unit. That is now 10 thousand million, the most a row can hold. Robots still stop at the most on the Rules page (1,000,000, his to change there).
4. (B-585) The same line twice for one Action counts once.
5. (B-591) The list opens on "All records" where it opened on "You and your things". Both buttons are still there.
6. (B-588) A scenario the player changed, or brought in himself, still asks. So does the website.
7. (B-598) One line in a file of Space, for a fault of the Atlas.
8. The update notice, six lines.

**Asked for:** the eight in the table.

## Questions for the owner
1. **"Send 3,000 of my guards", with a real AI.** The words the AI is given for going into a country name no figure, so it may leave the figure out, and then all of them go. A few more letters to the AI would mend it. Not done: it needs a yes.
2. **A formation** goes whole, whatever figure an Action gives. Should a figure split it?

## Each one: its test, and how it was seen
- **B-585.** Test in `src/runtime/hisArmy.test.js`. Played: he has 4,000 guards and an Action sends 10,000. Before, 4,000 went; now 10,000 do and the firm has them. 1,000 of his Ironclads, still in the making, go at once and the other 1,000 keep their day. *Not changed:* a security firm that hasn't opened or has nobody can't send, and what he presses on a page or tells the Advisor still sends only who is there. The B-579 test said that an Action is refused; those lines are gone.
- **B-587.** Test in `src/runtime/withThe.test.js`. In the built game: the war's card on the map, Power, Wars and "What changed for you". *Left:* the title and text of the game's own event ("The war between United States and Moldova: How It Goes"), as the AI reads events.
- **B-588.** Test in `server/bundledScenarios.test.js`. In the built game, on a data folder where the game brought Rise to Power in itself: Export makes its file and asks nothing. The map still goes in the file. On a folder where the scenario was imported by hand it asks, as before.
- **B-591.** The records were kept, but the list opened on another choice. In the built game: stand for Councillor, then You, Settings: "Rowan Marsh stands to be Councillor for London", with Undo. Pressed: he no longer stands. No test of its own: it is which button is on at first.
- **B-592.** Test in `src/Game/AI/nativeUnitDirector.test.js`. Played: an Action begins a war of Romania on Moldova, a second makes peace. Before, the peace had "Romania Field Army" and "Moldova Field Army"; now it has none. A war that isn't ending still gets its armies. Two tests that hold the call word for word were changed with it (`foldedSkip`, `frontApply`).
- **B-593.** Test in `src/runtime/hisArmy.test.js`. Units had their day since B-579; robots being built, and more of the same on the bench, have it now: "200 Sentinels will be ready on 1 February."
- **B-595.** The catalog's test, and seen in Settings, Advanced, Diagnostics. The words only: the log holds what it held.
- **B-598.** Test in `src/Game/Space/graphicsGivenBack.test.js`. **The cause:** a browser keeps some sixteen pictures drawn by the graphics card and takes the oldest one's away for the next. Every visit to Space left the galaxy's behind, and the oldest is the map's own ground. Made to happen in the built game: after 14 visits the ground was gone, and Political and back didn't return it. With the mend, 17 visits and the ground stands. (The counter used for this keeps old pictures from being cleared away, so in ordinary play it takes longer or doesn't happen, which is why it was seen once.) Chromium only; Firefox not tried.

![The Atlas with its ground lost, and after 17 visits to Space with the mend](atlas-ground.jpg)

**All together:** the full suite has the 23 known failures and no other. Two skips of 30 days on the long test game, before and after the eight commits: the same save and the same words to the AI, by their hashes (`tools/game-speed/skip.mjs`).

## Looked at and not mended
- **B-594, a year in one press.** On the long test game: 14.0 seconds, 8.6 of them in five passes through the same 365 days (1.6 for what the story is told, 2.1 and 1.9 for his companies' books, 1.4 for what his Actions did, 1.5 for the save). Each is given something the others aren't, so none is a repeat that can be left out. Fewer passes means changing how a skip works, with the save the same to the letter. That wants a plan, not a night.
- **B-586, B-589, B-596, B-597:** left alone, as told.

## Seen along the way
- **A story's war with nothing of his in it is told but not kept.** In a game about one person, a war that the story begins without one of his Actions is taken out before the save (`src/Game/AI/lifeOrderLevers.js`), which is meant. The skip still ends with an event "How It Goes" about that war, which then stands on no page. Not mended and without a number: Alpha gives those.
