# Final testing: how a finished version is played before it stays

**27 December 2026 · the second tester · branch `claude/project-thread-gjce2j`.** For whoever takes this over. It needs nothing else to be read first but [AGENTS.md](../../../AGENTS.md).

## For the owner
- Every version tested on 27 December, up to `db093eeb0`, can stay in the test version. Undo gave the save back exactly each time, apart from its history list.
- The age check was not loosened, but it has gaps for children that should be mended before the next version for players: the first list below. No word lists were found, and the AI was sent more only where the owner had agreed.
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
| `db093eeb0` (age marks, bugs group 7) | an own army that takes Namibia and one that gets nowhere in France, nobody free to send, government bodies as Namibia's leader, a post for a full café, a firm paid with the player's own money while The Emperor is short, two Undos, and tries to get round the age check | can stay in the test version; mend the first list below before it goes to players |

## Found, and open when this was written
Each was sent to the manager of its part. Whether it has been mended since: not looked at again, except where a line says so.
**Children and the age check: first** (manager F, seen in `db093eeb0`, older than that by the code)
- The Advisor's text asks for a band and an attraction for everybody on the household's records, contacts included. It looks at the ages on those records, never at the person's card, so somebody marked Child is asked for too (`bandsAndAttractionAsk`, `household.js`).
- A profile line with a rating for a child is saved. The page hides it.
- A child's page offers the black card, and it can be given.
- Somebody who is a child only by the words on their card becomes Adult when a story line gives an age of 18 or over, or once those words are replaced. A card marked Child holds.
- `node tools/play-driver/age-gate-tries.mjs` runs the tries for the last one.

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

**War** (manager G)
- The news of a peace shows an extra "Field Army". Fighters still being made are said to be made, or "nobody called". The message on coming home is wrong. The watch controls are covered at 1100 by 700. "In charge: You" shows during a replay.

**Money and the Community page** (manager F)
- "Business income £0" beside money from space, and "100,000 people, room for 6".
- A bought firm: its running costs, and "Shrinking". "This month" covers the whole skip. "Companies 0".
- A scenario imported from the Community page stands beside the built-in one of the same name.
- The foot of the Community page says "Scenarios on the Hub are released under CC BY 4.0", also about the owner's own scenario. Still there in round 6.

**People and clothes** (manager E; pictures are in the project's files, `editor-second-test/`)
- In the lap pose the one sitting looks away. Shorts tear when sitting. Hems of skirt and shirt are ragged. Skin shows through a blouse's cuff. A hand stands off the shoulder. A gap shows between a turtleneck and a mini skirt. A trainer has a grey piece. Mends for the shorts and the trainers were made on `claude/project-thread-kl3xso`, and are not in round 6.

## Nobody has checked
- A real AI. Everything here was played with the pretend one, which gives short, tidy answers. How well a real one follows the prompts is not known from this.
- A real graphics card. The machine draws without one, so speed and smoothness can't be judged here.
- Phone width, Android and the Windows client.
- Asking a government for peace talks.
- In space: a pirate raid, the signs of a strike or a storm, the great works, the four lines of research year by year.
- In space, seen only in code and not on the screen: a governor who feels forgotten, the faction behind them, and their leaving with the region.
- A firm The Emperor pays for himself, run for some months.
- The new heads and hair and clothes round 4, joined in `db093eeb0`.
- The built game's editor for poses (the scene maker's own page was used), and pearls with the evening dress while dancing.
- Whatever joined `try/editor` after `db093eeb0`.
