# The rule locks are taken out

29 December 2026, on the owner's word. Built on `eec58fa4e` (0.0.35), branch `claude/project-thread-n8tp6m`.

## Out
- The Global rules page with its boxes, and "Admin..." with its keys and passwords.
- The signed files, and everything that asked GitHub (`fate-rules`) for rules or sent them there.
- Open, Locked and Global beside a rule, the padlocks, and the marks "Words" and "Check".
- Locked rules in a scenario or a game. One that has them opens as before, and the locks do nothing.
- Its notice, its row on the privacy page, its docs, tests and strings.
- The message "This can't be opened" on the main menu, which came with it. Why a game doesn't open is said where it was before.

The files the game made on a computer (`rules/` in its data folder: the key, the kept text) are left alone and no longer read.

## What stays
- The lines the AI is always told for anything romantic or sexual, in the words 0.0.35 sends with empty boxes: `src/runtime/rules/alwaysTold.js`, one line each, real people on line 5. The first two stand in `src/runtime/bedroom.js` too; what counts is `alwaysTold.js`.
- The checks of ages and family, and the list of names.
- Rules & AI as it was: every rule under "Built into the game" can be changed or deleted in a scenario.

## Checked
- The tests nearest to it pass, but for the three that failed before (`rules.test.js` twice, `skipNights.test.js` once: both look for older words). The whole suite is still running; what it says is added here.
- Built, and opened in Chromium: a scenario with locks opens, a rule in it can be changed, and it saves. A game with locks opens. No request goes to `fate-rules`.
- A game with locks and a pretend AI: the four lines go out once, the same to the letter as before, and the words of the lock don't.

## Not checked
The packed Windows client, a real AI, a shared game.

## On `try/editor`
It fits but for `public/lang/catalog-en.json`: keep both sides' new lines and leave this branch's deleted ones out. The owner's own commit `93354d2e` there changes `src/runtime/rules/locks.js`, a file this takes out: the owner's words then go into `alwaysTold.js` as they are.
