# Admin rules: global rules, locked rules and the admin side

**28 December 2026 · thread "Create rules only jj can edit" · `claude/project-thread-n8tp6m`.** Built on `try/editor`, with everything in it up to `f104b4f3c` (the Windows test client's 0.0.22) taken in. The owner's yes to the pictures: 28 December, 15:32. Not joined: the owner looks at it first.

## For the owner
Rules & AI has a new first page, Global rules. There, and with a switch beside each of the game's own rules, you alone decide what players can change: open, locked in this scenario, or global. Players can read it all and change only what is open. It starts working once you have made your key and the game knows its two public lines.

![Global rules, the owner's view](pictures/1-global-rules-owner.png)
![Global rules, a player's view](pictures/2-global-rules-player.png)
![Open, Locked or Global for each rule, the owner's view](pictures/3-scenario-owner.png)
![The same scenario, a player's view](pictures/4-scenario-player.png)
![A game whose locks were changed](pictures/5-refused.png)

## Not asked for, however small
- When you put "over 18" or "no incest" in other words, the game writes "Adults only." or "No family." in front of them. So other words can't switch them off by accident. They can't be left empty.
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
- Religion's numbers, new in 0.0.22, can be locked like the others, parts of a whole one included (0.05).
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

## Players see
The notice `2026-12-global-rules`, and the pictures above.

## Open
- **The two public lines.** The owner makes the keys in the game; the two lines go into `server/adminKeys.js`. No Claude makes, sees or stores a key, a password or the GitHub pass.
- **The words for two rules**, a no being respected and actual people. The owner writes them. Joining should wait for them.
- `src/runtime/rules/catalog.js` still holds the older words of the always-on rules, so two tests of `rules.test.js` fail, as they do without this work. `scripts/rules/build.mjs` wasn't run: it would carry the owner's own commit `34f229488` further. Ask the coordinator first.
- What is written by hand on a page (Simulation Rules, Fate scenes and the others) can't be locked yet, only the game's own rules and numbers.
- The website and the Android app keep to a scenario's locks but don't check the signature and don't fetch global rules.
- Not looked at: phone width, the packed Windows client, a real GitHub, a real AI.
