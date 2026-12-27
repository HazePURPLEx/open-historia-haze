# Lust: the page, the week after a night, and counting a night right

**2026-12-27 · Claude (Lust thread) · `claude/project-thread-dm6c58`.** Built on `try/editor` `8cf2f5f8d`, from Claude B's design ([plan.md](plan.md), [lust.webp](lust.webp)).

## For the owner
The log in People is now Lust. Everyone you've been with is there, larger and redder the more she wants you, with the old log, the agreed nights, your lovers and your black card folded at the bottom. A scene played as the Warlord, the Architect or the Paragon helps you for a week, and the game remembers which you were last. At the end of a scene you see what was counted, and can put it right before it is filed.

Waiting for you: one short line to the AI on how much she wants you. It is written, and off till you say yes.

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
- AI requests: unchanged. `lust.js` `TOLD_TO_AI` is false, so `wantsLine` gives "" everywhere it is asked for. On, it is one line of 70 or 96 characters for a woman at "Lusts after you" or above, in her own record: her texts (a request of about 18,500), her scenes (about 41,500), and the Advisor where a turn names her. Never in a skip.

## Players see
Update notice `2026-12-lust` (minor). [The page](page.webp), [on a phone](page-phone.webp), [starting a scene](start.webp), [the look at the end](end.webp). Played in the browser on Rise to Power with a pretend AI and invented records: a night from the page to its end, asked, put right, filed, and the bonus running. Changed after that build and only tested in code: one question at a time at the end, and nobody is "free tonight" once he has had a night that day.

## Differences from the plan
- The lines on her mind are thoughts, never things that happened ("she texted you"), which her records wouldn't have.
- Real politicians, the dead, exes, those against him and anyone whose age is unknown stay in the full table and are not on the list; those with no known age are named, a press from their page.
- "Both free tonight" needs both of them within 15 km of him by the map, neither busy, and his evening empty. For women who live in his city that can be most days.

## Open
- On a night with several, the look at the end puts right where, and not with whom.
- His yes on the AI line: then `TOLD_TO_AI` becomes true, and nothing else.
- Every number is a first guess, all in `LUST`.
