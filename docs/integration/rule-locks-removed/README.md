# The rule locks are taken out

29 December 2026, on the owner's word. First built on `eec58fa4e` (0.0.35), as `d919bc091`; now on top of `try/editor` (last part). Branch `claude/project-thread-n8tp6m`.

## Out
- The Global rules page with its boxes, and "Admin..." with its keys and passwords.
- The signed files, and everything that asked GitHub (`fate-rules`) for rules or sent them there.
- Open, Locked and Global beside a rule, the padlocks, and the marks "Words" and "Check".
- Locked rules in a scenario or a game. One that has them opens as before, and the locks do nothing.
- Its notice, its row on the privacy page, its docs, tests and strings.
- The message "This can't be opened" on the main menu, which came with it. Why a game doesn't open is said where it was before.

The files the game made on a computer (`rules/` in its data folder: the key, the kept text) are left alone and no longer read.

## What stays
- The lines the AI is always told for anything romantic or sexual, in the words 0.0.35 sends with empty boxes: `src/runtime/rules/alwaysTold.js`, one line each. The first two stand in `src/runtime/bedroom.js` too; what counts is `alwaysTold.js`.
- The checks of ages and family, and the list of names.
- Rules & AI as it was: every rule under "Built into the game" can be changed or deleted in a scenario.

## Checked
- The whole suite on `d919bc091` (on 0.0.35), but for the last head-shape tests of the Editor: 26 failures, all known from before (22 language packs, institution translations, `rules.test.js` twice, `skipNights.test.js` once).
- Built, and opened in Chromium: a scenario with locks opens, a rule in it can be changed, and it saves. A game with locks opens. No request goes to `fate-rules`.
- A game with locks and a pretend AI: the four lines go out once, the same to the letter as before, and the words of the lock don't.

## Not checked
The packed Windows client, a real AI, a shared game.

## On top of `try/editor`
`try/editor` as of `93354d2eb` is joined in here, with the owner's commit as it was made. That commit takes the line on real people out of `src/runtime/rules/locks.js`. The file goes with the locks, so the same is done where the lines stand now: line 5 of `src/runtime/rules/alwaysTold.js` is empty, for the owner's own line. Until it is filled:
- the AI is told nothing about real people there, and the list on Rules & AI has no such line;
- `src/runtime/foundPeople.test.js` fails and says so. **No version goes out before the owner's line is in and somebody has read it.**

Tested on this: built and opened in Chromium; 17,361 tests (all but the Editor's head-shape ones, `SceneMaker/js/people`), 27 fail: the 26 known ones, and the one that waits for the owner's line.
