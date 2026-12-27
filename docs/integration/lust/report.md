# Lust: the page, the week after a night, and counting a night right

**2026-12-27 · Claude (Lust thread) · `claude/project-thread-dm6c58`.** Built on `try/editor` `8cf2f5f8d`, from Claude B's design ([plan.md](plan.md), [lust.webp](lust.webp)).

## For the owner
The log in People is now Lust. Everyone you've been with is there, larger and redder the more she wants you, with the old log, the agreed nights, your lovers and your black card folded at the bottom. A scene played as the Warlord, the Architect or the Paragon helps you for a week, and the game remembers which you were last. At the end of a scene you see what was counted, and can put it right before it is filed.

The AI is told how much she wants you in one short line, since your yes on its size (27 December, 01:47).

## Added at 03:06 on the owner's word: two counts for each of them, and talking about it
Each of them now has her own count of how often you finished down her throat, and of her orgasms. Both are on her line of the Lust page, on her page and in the full table. At the end of a night you can put both right, and with several there, whom you finished with. Whoever you're with now can bring up how good it is for her, by text, in a scene or through the Advisor, and "Good for her?" is a new line you can text her.

- **Down her throat** is a column of its own in the log (`bedroom.js` `THROAT`, `isThroat`; `scene.js` `throatTonight`), beside "Swallowed cum", which still counts it. It is hers alone, by whom he was with. Known by the finish's exact name, or set on the finish in The bedroom ("Where it goes: Down her throat").
- **A fault found on the way:** with two finishes that go to the same place, pressing "Down her throat" was filed as "On her tongue" when the AI's answer didn't name it. What he presses now decides (`withActsPlayed`).
- **Her orgasms** were in the log already and left off the Lust page. `withHersTonight` puts them right, at most one for each beat with contact.
- **The AI:** `wantsLine` says more, for whoever he is with now (wife, girlfriend, dating, or an affair that isn't over) and only past the adult check: "She has come at least 9 times with him. How good it is for her, and what she'd like more of, is hers to bring up in private, honestly and in her own way." That is 113 characters, or about 153 with the count. The count of nights in her record grows by ", down her throat 2" (19). Where it goes is as before: her texts, her scenes, and the Advisor where a turn names her, never a skip. The keeper of the log, where he has one, sees the new column in the table.
- **Tested:** the 250 test files that name any of this pass (2,563 tests; the two that expected the old wording were changed), with new ones for the pressed finish, putting right, two women, the text to the AI and a whole night with its Undo. Played in the browser with a pretend AI: a night with two women, moved from one to the other, one more added for her, filed, and read on the Lust page. The full suite was not run.
- **Old saves:** nights from before have no count of it, and nothing is guessed; he can type it in the full table. A log with 16 columns still has room for these two. A scene that was open goes on.
- **Picked while the owner slept:** hers alone and not every woman's of that night; the AI says "at least", because skips and old nights count nothing; none counted says no number.

## What changed
- `src/runtime/lust.js`: every number and every line of it. Lust is read from the log each time and kept nowhere. 5 a night and 3 for each finish inside her, to 100. A log from before nights were listed counts whole.
- The week: `yourStats.js` (soldiers; Fame and Trust gained), `turf/trade.js` (dealers, by the day), `turf/ground.js` and `wars.js` (the date), `theWeb.js` (warmth), `press.js`, `rostraLife.js`, `space/program.js` (Fame). A night is worth what she wanted him that night, so nothing later changes it. Only in a game with his own bars.
- Counting: a finish whose place neither a button nor the answer says is asked (`nightSums.js` `ask`, `sceneNight.js`), where it was guessed by the position. Not answered, it counts as a finish of his and as nothing in the log's columns, and no child can come of it. `nightCounts.js` puts a count right on the scene's own beats, so there is still one count. `gameplay.js` `putNightRight` saves it.
- Screens: `people/LustTab.jsx`; `night/NightCounts.jsx` (takes the scene and hands back the scene as he puts it right) and `night/FormPick.jsx` (the one picked and a change handler), each on its own so that the scenes redesign can move them; the look before filing is `sceneEnding.jsx` `SceneLook`. The counters are off The bedroom.
- `form` is kept on the scene and on the night's own lines in the log, so Undo takes the week back with the night.
- `PeopleScreen.jsx` waits for the map to have its places, so where people are is right when the window is opened early.

## Tests
- New: `lust.test.js`, `nightCounts.test.js`, three whole nights in `theNight.test.js` (played, undone and played again; asked and put right; one long skip against several short). The 449 test files that touch what changed pass (4,680 tests); the rest of the suite was not run.
- [ten-scenes.mjs](ten-scenes.mjs), the plan's ten scenes: before, two were counted in the wrong place. Now neither is, and both are asked. The one where the AI forgets that he finished can be put right at the end.
- AI requests (before the addition above): one line more, on his yes (`lust.js` `TOLD_TO_AI`, `wantsLine`): one line of 70 or 96 characters for a woman at "Lusts after you" or above, in her own record: her texts (a request of about 18,500), her scenes (about 41,500), and the Advisor where a turn names her. Never in a skip.

## Players see
[Her two counts on the page](counts.webp), and [at the end of a night](end-counts.webp).
Update notice `2026-12-lust` (minor). [The page](page.webp), [on a phone](page-phone.webp), [starting a scene](start.webp), [the look at the end](end.webp). Played in the browser on Rise to Power with a pretend AI and invented records: a night from the page to its end, asked, put right, filed, and the bonus running. Changed after that build and only tested in code: one question at a time at the end, and nobody is "free tonight" once he has had a night that day.

## Differences from the plan
- The lines on her mind are thoughts, never things that happened ("she texted you"), which her records wouldn't have.
- Real politicians, the dead, exes, those against him and anyone whose age is unknown stay in the full table and are not on the list; those with no known age are named, a press from their page.
- "Both free tonight" needs both of them within 15 km of him by the map, neither busy, and his evening empty. For women who live in his city that can be most days.

## Open
- Every number is a first guess, all in `LUST`.
