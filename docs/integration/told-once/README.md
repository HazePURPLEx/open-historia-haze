# The same facts in fewer words

**23 December 2026 · Claude A · `fix/told-once`.** Built on trunk `95d146d5`.

## For the owner
You agreed that everything new may add 5,000 characters to a skip and 5,000 to a message. With all of it on at once it had gone over. It's back under, and nothing was taken out: what was said ten times is said once.

Measured on a copy of your own game, against the version from before the rework (22 December, 19:48). "Everything on" is you as councillor and MP, a movement in two countries, four firms in four countries, 4,600 units of your own at war in Libya, and a demand for Britain.

| What it adds | Before this | Now | You agreed |
|---|---|---|---|
| A skip, your game as it is | 3,246 | **2,647** | 5,000 |
| A skip, everything on | 4,571 | **3,147** | 5,000 |
| A skip, everything on and two Actions | 5,681 | **4,616** | 5,000 |
| An Advisor message, your game as it is | 4,075 | **1,710** | 5,000 |
| An Advisor message, everything on | 7,949 | **4,772** | 5,000 |

**Two faults found on the way, both put right:**
- In your last skip with the real AI, it wrote changes to your records on an event, where the game doesn't look, and they were thrown away. They're kept now.
- Your scenario's rules said "${PLAYER_POLITY} is one private person", with the gap never filled. They say your name now.

It has not been tried with your real AI.

## What changed
- `src/runtime/toldOnce.js`: a note two or more lines carry goes under them once. One that only one line carries stays where it is. Used for his firms (`ventures.js`) and for elections owed (`applicationReceipt.js`).
- `advisorRostra.js`: each public post is a row, with the labels said once above. Still JSON, so a post's text can't be taken for an instruction.
- `advisorLedgers.js`: where he has no treaty or relation on record, one line says so, and the pages on reading them go. A skip did that already (`lifeSkipText.js`).
- `nativeWorldDirector.js`: how a storyline must move is said under [Storyline Records], not again in each.
- `promptContext.js`: an Action's title goes where it is only the Action's own first words.
- `jumpAnswerShelves.js` `liftHisShelves`: `characterUpdates`, `scienceUpdates` and `lawUpdates` written on an event, or in its impacts, go to the answer's own. One already there isn't written twice.
- `scripts/prompt-size.mjs`: plays the save on its own scenario (without it, his life was measured as a country's game), and `--ask` measures an Advisor message.

## Since then, from playing a new 6.7 game and an older one in the built game
- **What he has won stays his.** 6.6's top rules say "while he is a person, he has no government, parties or factions", above everything. The game now says beside them that what its records give him is his (`worldDirection.js` `HIS_BY_RECORD`), in every game already begun too.
- **Power, his Character page and the unit designer stand beside the Advisor,** not over him, and close on Escape (`useEscape.js`).
- **Nobody stands on anybody in a formation's small picture:** it stands them by the map's own rule (`power/placesIn.js`).
- On a touch screen the notice's page dots are small again.

## Measure yours
```bash
node scripts/prompt-size.mjs <the unpacked save> --days 7
node scripts/prompt-size.mjs <the unpacked save> --ask "How are things going?"
```

## Money, saves
No money. Nothing in a save changes.
