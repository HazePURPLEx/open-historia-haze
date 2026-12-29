# Admin rules: global rules, locked rules and the admin side

**28 December 2026 · thread "Create rules only jj can edit" · `claude/project-thread-n8tp6m`.** Built on `try/editor`, with everything in it up to `2bfa5bcf0` (the Windows test client's 0.0.24) taken in. The owner's yes to the pictures: 28 December, 15:32. The owner's yes to how it looks and works: 28 December, 16:39. Not joined yet.

## For the join
**The owner's own three commits (`2f24b9d`, `356236c`, `a4c9256`) have to be in before this, or with it.** They are on `try/editor` since `2bfa5bcf0`, which is taken in here. Without them the AI would be told the two lines of this page twice.

`src/runtime/takeover.js` keeps answers by what stands in `FROM`. Once the links between systems are in too, it needs `lockedRules` beside `builtInRules`, and has to notice a change of the global rules (Claude F).

## For the owner
Rules & AI has a new first page, Global rules. There, and with a switch beside each of the game's own rules, you alone decide what players can change: open, locked in this scenario, or global. Players can read it all and change only what is open. It starts working once you have made your key and the game knows its two public lines.

![Global rules, the owner's view](pictures/1-global-rules-owner.png)
![Global rules, a player's view](pictures/2-global-rules-player.png)
![Open, Locked or Global for each rule, the owner's view](pictures/3-scenario-owner.png)
![The same scenario, a player's view](pictures/4-scenario-player.png)
![A game whose locks were changed](pictures/5-refused.png)

## Not asked for, however small
- The four places that always hold (Adults only, No family, No real people, A no is kept to) wait for your own words. On the open admin side each is an empty box with nothing pre-written; players see the title and "Not written yet". While one is empty, the AI is told your own sentence for it, and for the last one the title alone; it never counts as allowed. What it is told now is in the list of built-in rules, under Fate scenes ([picture](pictures/6-boxes-to-write-in.png)). Once you have written one, its title and your words are told instead. Your own files are untouched.
- What you keep counts at once in the games on your own computer, and for other players when you send it. This needs your two public lines in the client.
- A time skip that may tell of a night together is told the same two lines, as 0.0.23 did in fewer words.
- When you put "over 18" or "no incest" in other words, the game writes "Adults only." or "No family." in front of them. So other words can't switch them off by accident. Left empty, your own sentences are told.
- A rule you add is sent to the AI under the heading "[GLOBAL RULES: they hold in every game]". The page shows it exactly as it is sent. With no added rule, nothing is sent.
- The game asks GitHub once, as it starts, for the newest global rules. With update checks switched off it doesn't. The privacy page says so.
- A scenario or game whose locks were changed or cut out is refused, with a message. So is a new version without locks, over a scenario that has them. The same message now also shows why any other game or import couldn't be opened. Before, nothing was shown.
- Each rule has a mark, "Words" or "Check". It was in the pictures.
- Passwords need at least 10 characters. The GitHub pass has to be the kind that reaches one repository only.
- The versions sent carry the GitHub name HazePURPLEx and no email address of yours.

## What changed
- `server/gameRules.js`: signing and checking (Ed25519), the strict readers, the key files, fetching and sending. `server/adminKeys.js`: the public lines, empty for now. `server/gameRulesHere.js`: the one set the server uses.
- `server/libraryStore.js`: the locks stay through every save, turn and rollback (`withLocks`), and changed ones are refused when a scenario or game is brought in, started or opened.
- `src/runtime/rules/locks.js`: what is locked and what wins. `builtIn.js` and `numbers.js` read through it, so every rule and every number goes by it.
- `src/Game/AI/main.jsx`: the added global rules lead a request, for the tasks that make something up.
- `src/Game/GameUI/GlobalRules.jsx`, `RuleRow.jsx`, `BuiltInRules.jsx`, `DesignerRulesAIWorkspace.jsx`: the page.
- Every number in `src/runtime/rules/numbers.js` can be locked, whatever its kind, parts of a whole one included (0.05). A new kind needs no change here.
- Two new fields of a scenario and of a game: `lockedRules` (signed) and `lockedScenario`. They are there only where something is locked.
- The box with the four always-on rules is off the page Fate scenes, as the owner asked on 28 December (`da330561e` and `69be648c2` of `claude/project-thread-te3449`, their net change only). The rules and checks are as they were.
- How it all works: [docs/admin-rules.md](../../admin-rules.md).

## A signed file holds no code
The owner has told Steam that this puts no code into games. `server/gameRules.test.js` holds it to that: the file is rule texts, numbers and "left out", read by a strict reader that refuses the whole file for anything else. Nothing in it is run, shown as HTML, or used as an address or a file name. An unsigned, changed or older file is ignored and the last good one stays.

## Tests
- The whole suite and `scripts/`, on the merged branch: 28 failures, all of them there without this work too. 22 language packs and the institution translations (the known 23); four about the owner's own newer words for the always-on rules (`rules.test.js` twice, `foundPeople.test.js`, `skipNights.test.js`); one in `scripts/scenarios/roboticist67.test.js`, which `npm test` doesn't run.
- New: `server/gameRules.test.js`, `server/lockedScenarios.test.js`, `src/runtime/rules/locks.test.js`.
- Played in Chromium on two copies of the game with throwaway keys, a pretend GitHub and a mock AI: making the keys, a wrong password, locking and changing words and numbers, sending, a second computer taking the rules, a locked scenario brought in there, changed files refused. The request to the AI was looked at: the locked words stand in place of the game's, and nothing extra goes when nothing is locked.

- Claude F's check found two ways past a scenario's locks, and mending them turned up a third. All three are closed, with tests: the locks written in the file in another form than text; the same inside a list, in a game already opened once; and a new version without locks brought in over a scenario that has them here. F also played a one-month skip with ten locked rules: they held, and every request had the locked words.

- The two places the owner fills in: written with test words, sent, read on a second computer, taken out again and sent, on both computers in Chromium against a pretend GitHub. A player has no buttons there. That the AI is told the right words in each case is held by `src/runtime/rules/locks.test.js`; the requests of a running game weren't captured again.
- A GitHub pass that has run out is forgotten, and the page asks for a new one. Before, it said so but had no box for it.

## Players see
The notice `2026-12-global-rules`, and the pictures above.

## Open
- **The two public lines.** The owner makes the keys in the game; the two lines go into `server/adminKeys.js`. No Claude makes, sees or stores a key, a password or the GitHub pass.
- **Two rules are the owner's to write**, in the game, once the key is made. Nobody else writes them, and joining doesn't wait for them (the owner, 28 December, 17:48).
- Those two are marked Words. For real people the code also has its own check, the politicians of `inPower/`, put back by the temporary mend `6575720b5`. It is as it was, whatever is written on the page.
- `src/runtime/rules/catalog.js` still holds the older words of the always-on rules, so two tests of `rules.test.js` fail, as they do without this work. `scripts/rules/build.mjs` wasn't run: it would carry the owner's own commit `34f229488` further. Ask the coordinator first.
- What is written by hand on a page (Simulation Rules, Fate scenes and the others) can't be locked yet, only the game's own rules and numbers.
- The website and the Android app keep to a scenario's locks but don't check the signature and don't fetch global rules.
- Not looked at: phone width, the packed Windows client, a real GitHub, a real AI.
