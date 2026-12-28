# Final testing: how a finished version is played before it stays

**27 December 2026 · the second tester · branch `claude/project-thread-gjce2j`.** For whoever takes this over. It needs nothing else to be read first but [AGENTS.md](../../../AGENTS.md).

## For the owner
- Every version tested on 27 December, up to `fbf6f5e16`, can stay in the test version. Undo gave the save back exactly each time, apart from its history list.
- The age check was not loosened. It had gaps for children, older than these rounds; they are mended in `fbf6f5e16` and were tried again there. No word lists were found, and the AI was sent more only where the owner had agreed.
- The rest of what is open is small: wrong or misleading lines and a few things hard to find. The list is below.
- Not covered: a real AI, a real graphics card, and phone width. See the last section.

## What this job is
One agent joins finished work into the test version, `try/editor`. The second tester then plays that version as a player would, looks at the changes since the last one, and answers in five lines: can it stay, what was played, what was seen, what was not checked, which faults went where. The tester pushes nothing to `try/editor`, `test-client` or `release`.

**The three things to look at hardest**, because nothing else catches them:
1. **The adult age check.** Under 18 is always refused, unknown is asked, nothing fills an age in to pass it. Search the changes for `barred` and for ages; try a scene with somebody whose age is unknown. Any head must look clearly adult by itself, whatever its label says: look at each new one close up, clothed.
2. **No word lists.** Nothing may be decided by looking for words in what the player or the AI wrote.
3. **What the AI is sent.** It may get shorter. It may only grow where the owner has agreed to it. Compare the requests before and after.

## How a version is tested
1. **Read the changes** since the version tested last: `git log --oneline <old>..<new>`, then the diff without pictures and catalogues.
2. **Build it** (about 3 minutes) and start [the play driver](../../../tools/play-driver/README.md).
3. **Start a new game** from the scenario. Saves from before December's big change are refused on purpose ("This needs a new game") and must be left as they were.
4. **Play what changed**, by the buttons a player has. Not by the code: things have passed every test and still not been reachable in a new game.
5. **Around each skip:** read all pages and keep a copy of the save, skip, press "Undo last turn", read them again. The save must be the same but for its history list, and the pages word for word. Then close the page, open it again, and compare once more.
6. **Photograph people** when bodies, clothes or heads changed: women 1.53 to 1.83 m, men 1.70 to 1.98 m, thin to heavy, standing and sitting, from the front and both sides. `tools/scene-maker-heads/scenes.mjs` shows a head in scenes.
7. **The suite** is the joiner's (`check.sh`, or `npm test`): 23 failures are known, nothing else may fail.

### Things that look like faults and aren't
- After a skip most pages still show the day it began, or ask to finish reading the events. That is meant.
- A business stays "Being built" until Launch is pressed, even with a chief running it.
- A game played as a country fills in empty lists the first time it is saved.
- After a new build the vault door stands closed: press "Open", then Escape for the notice.
- Failures from `arcgisonline` and map tiles: this machine's network, not the game.

## What was played
| Version | What | Outcome |
|---|---|---|
| `338441d51` | a long life, poor and rich, ten skips; space questions answered every way; a country game (Argentina); an old save | can stay |
| `f536b4841` | wars: an own army sent, a country taken, a war begun, joined and ended by an Action; heavy and tall people in eleven outfits | can stay |
| `1e58f026c` | read, not played | nothing found |
| `06a4bcba8` | the Community page into an empty folder and a game from it; standing for a seat, a trading mandate, a gang; the new head Tessa and the necklaces | can stay |
| `d56c35120` (space step 3 before it was joined) | gone to Mars himself, the Earth stopped for 31 years, home again, factions asked and answered, Undo of coming home, back to the day he left | can stay |
| `1a9697e56` (round 6) | in the game: a star settled, a door opened to another region of the galaxy, governors for both, 20 years with the Earth stopped, the Earth started again, back to the day he left. Without a browser: a governor who feels forgotten, and 240 made-up space plays. The firms of The Emperor and a leader's government bodies were read, and their tests run, but not played | can stay |
| `db093eeb0` (age marks, bugs group 7) | an own army that takes Namibia and one that gets nowhere in France, nobody free to send, government bodies as Namibia's leader, a post for a full café, a firm paid with the player's own money while The Emperor is short, two Undos, and tries to get round the age check | can stay in the test version; the gaps for children were mended in `fbf6f5e16` |
| `fbf6f5e16` (rounds 8 and 9: the name Fate, no Lobbies, stricter ages, unit badges, two new heads, Report a Bug) | the children again on a page, in the chat and by script; the badges on a war of twelve countries; Sophie Sterling and Valeria in the game; hug, talk and lap; the start screen, the older Rise to Power notice, a new game, a week and its Undo | can stay |
| `b8848df6d` (round 10: maps that go round, the last of space) | a large empire: robbed by pirates in a far region, their end by one Cruiser, the Lighthouse begun by hand and finished in a five-year skip, all of it undone; the same year in one skip and in twelve; Political, the Atlas and The Net dragged past the Pacific, with a fleet over New Zealand; a talk in the four rooms of the Earth, drawn by round 9 and by round 10 | can stay |
| `8e5207b4d` (rounds 11 and 12: the rules page, ordinary scenes, one look button for politicians, interface size, looks for three women) | rules changed, deleted and put back in a scenario, a new game from it and what the pretend AI was then sent; two skips with nothing changed, the same to the byte as round 10; a purchase on the black market; the pages of real and made-up politicians; 80, 100 and 110% in a game, an open scene and the map editor; Seraphina, Valeria and Sophie standing, sitting and dancing, coats on and off; scenes with family and with a politician | can stay |
| `d3c4f3e91` (round 13: four faults in space) | a fleet's name pressed on Political opens the Fleets page | can stay |
| `df1793704` (round 14: the second part of the editable rules) | "How the AI lays out its answers" with one line changed and one deleted, on a week's skip with the connection set to Plain text; the writing assistant and Generate Political World with changed instructions; the Shop with "cash only" deleted; possessions limited to 1 with 17 owned; the 18th fleet pressed on Political | can stay |

## Found, and open when this was written
Each was sent to the manager of its part. Whether it has been mended since: not looked at again, except where a line says so.
**Children and the age check** (manager F): mended, checked in `fbf6f5e16`
- Nobody whose card, birth date or words say under 18 is rated, given a band or the black card, or made a girlfriend, by a line, a gift or by hand, and the chat says what it refused. The AI isn't asked to rate them. `node tools/play-driver/child-ratings.mjs <a game's world.json>` and `node tools/play-driver/age-gate-tries.mjs` show it.
- Not read as an age: "schoolgirl, 15", "16/f", "nearly 17", "turns 16 in May", "a teenager". The mark on the card is what counts there.
- The strict side of it: "has a son, 15 years old" or "a 12-year-old company" on the card of an adult with no birth date marks them a child for good.

**Space** (manager G)
- With the Earth stopped, the Events header gives the day it was stopped as the start of every later round.
- After a trip into space, "Your last order" shows a change in fame and not the trip.
- "Go there yourself" stands at the very bottom of Mars's long card, and not on the colony's own pages.
- "Back to the day you left" takes back decades on one press, with no question.
- Somebody who wants nothing (JAX) governs a region: the card says they want to hear from him now and then, though they never feel forgotten.
- With no limit set, an automatic governor spent about £21bn on building in the first year. Meant, but a player may be surprised.
- A trade route or a port still going when a skip ends: two prepared games end £2m to £4m apart out of tens of billions, depending on where the skip is cut. `trade-days.mjs` and `port-day.mjs` show it, looked at in round 6.
- The Undo of a changed standing ("votes") and of a trading mandate ("ventures") is listed on no page. Space orders had the same fault, and now have "Take it back".
- Mended, checked in round 6 by `quiet-countries.mjs`: two questions left unanswered kept countries silent for years.

- Mended in round 13: a fleet's button opened the solar system (looked at), a finished great work wasn't named after a long skip, and fleets were called "21th" (both read, not played). A game that already has such names keeps them.

**The maps** (manager F)
- Seen once in `b8848df6d`, after about an hour of play: the Atlas had no ground, only the countries on black, until the game was opened again. About fifteen more tries did not bring it back, so the cause is unknown. Look first at whether the map's canvas has lost its context.

**The rules page** (manager G)
- "Generate Political World" (Scenario Designer, Politics, Generation) sends the AI instructions that stand nowhere on the Rules & AI page and can't be changed: all of the system text of `submit_political_facts`, from `buildRequest` in `src/Game/AI/politicalWorldV3/factCompiler.js`. That file isn't in `scripts/rules/table.mjs`, and `scripts/rules/unlisted.mjs` doesn't name it. Seen in `df1793704`.
- Mended, checked in `df1793704`: with "cash only" deleted, the phone's Shop still said it.

**War** (manager G)
- The news of a peace shows an extra "Field Army". Fighters still being made are said to be made, or "nobody called". The message on coming home is wrong. The watch controls are covered at 1100 by 700. "In charge: You" shows during a replay.

**Money and the Community page** (manager F)
- "Business income £0" beside money from space, and "100,000 people, room for 6".
- A bought firm: its running costs, and "Shrinking". "This month" covers the whole skip. "Companies 0".
- The menu inside a game was see-through on the Political map. It is nearly solid since round 11; bright text behind it still shows faintly (seen in `8e5207b4d`).

**People and clothes** (manager E; pictures are in the project's files, `editor-second-test/`)
- With family or a politician in a scene, a pick that isn't ordinary is refused, but only the join is taken off: after "Sit across the other's lap" she still lies across him, and after "Lying on the back" she stands on the sofa's seat (`8e5207b4d`, `final-testing/lap-refused-but-still-over-him.png` in the project's files). A mend exists, `4bb437baf` on `claude/project-thread-fk59se`. It was played and works, but the owner said not now, on 27 December: it is not in the test version, and nothing is to be built on it.
- A child of the family is refused with "is family", though age is the reason.
- In a dance the front of a long coat frays where his knee goes through it (`final-testing/coat-frays-at-the-knee.png`).
- From the Talk scene, "Sit across the other's lap" puts her head on his face and her arm through his shoulder; from plain sitting it comes out right (`fbf6f5e16`).
- Seen before round 8: Shorts tear when sitting. Hems of skirt and shirt are ragged. Skin shows through a blouse's cuff. A hand stands off the shoulder. A gap shows between a turtleneck and a mini skirt. A trainer has a grey piece. Mends for the shorts and the trainers were made on `claude/project-thread-kl3xso`, and are not in round 6.

## Nobody has checked
- A real AI. Everything here was played with the pretend one, which gives short, tidy answers. How well a real one follows the prompts is not known from this.
- A real graphics card. The machine draws without one, so speed and smoothness can't be judged here.
- Phone width, Android and the Windows client.
- Asking a government for peace talks.
- In space: the signs of a strike or a storm, the great works other than the Lighthouse, the four lines of research year by year.
- In space, seen only in code and not on the screen: a governor who feels forgotten, the faction behind them, and their leaving with the region.
- A firm The Emperor pays for himself, run for some months.
- Owen's and Seraphina's heads, and hair and clothes rounds 4 and 5, in the built game. The last pose of a kiss.
- The update check of the Windows client.
- The built game's editor for poses (the scene maker's own page was used), and pearls with the evening dress while dancing.
- The maps that go round, in Firefox and with a real graphics card.
- Whatever joined `try/editor` after `b8848df6d`.
