# Links: what he does in one part counts in the others

**28 December 2026 · thread "Connect all the gameplay systems" · `claude/project-thread-smw9wf`.** Built on `test-client` `cecbba01c` (0.0.24). The owner chose links 1, 2 and 3 of ten (18:09) and said yes to the numbers and pictures (18:32): https://claude.ai/artifact/8a6wvgwJSkqpB1M3vx2HAC . The ten links: https://claude.ai/artifact/SyqoCumkQ3FkUJQhGbT7TE

## For the owner
What you do makes you known: leading a country, winning a war, millions of customers or followers, founding a religion, a big discovery. Your followers and the men of your boroughs stand behind you when you demand a country, and your boroughs make what you do in a vote count more. Your streets, your companies, your religions and your Fame each list what they do elsewhere, and a press takes you there.

**Not on the page he said yes to, or our own pick:**
- A country held from behind, where nobody knows it is his, gives no Fame until it is known. One taken by an army under a secret name, or a war won under one, makes that name known.
- Every further country he comes to lead gives the 20 again. Each of the million steps counts once, also if he falls back and gets there again.
- Somebody who buys from two of his firms counts twice; a closed firm's customers don't count.
- Fame is built as every other bar is: faster while he is on form and with what makes him gain more of it.
- The men who count are those the Underworld page has, with those of the gangs that stand with him.
- A list shows the three countries where he has most; on a country's card on the map, that one country.

**No new limits.** The two at a demand (40 for people, 40 for robots and guards) were there.

## What changed
- `src/runtime/rules/numbers.js`: `LINKS`, eleven numbers, shown on the Rules & AI page (`BuiltInRules.jsx`) under "What you do in one part and what it does in another".
- Fame: `growing.js` (what gives it), `growingLife.js` (when it keeps), `yourStats.js` (a secret name's fame, what builds Fame, Undo), `recordChanges.js`.
- A demand: `takeover.js`. Votes: `votes.js` (`streetsBehind`), the same at once and in a time skip.
- The lists: `src/runtime/elsewhere.js`, `src/Game/GameUI/window/Elsewhere.jsx`, on `UnderworldTab.jsx`, `BusinessPages.jsx`, `YourBars.jsx` and `ReligionHere.jsx`. They work nothing out themselves: each figure is asked of the sum it is in.

## Tests
- Own: `src/runtime/links.test.js` (11). `growing.test.js` now expects the Fame of a war won and a country led.
- `npm test`: 17,011 tests, 24 fail: the 23 known, and "no secret rules", which fails since the owner's own commit `34f229488`. After that run only the religion card's list and its look were changed; the tests near them ran again and pass.
- **What the AI is sent.** A new game, two skips (`scripts/demo/nativeEvents.sh`): the same, letter for letter. A game with all of London, ten companies and a religion of 8 million, three skips of a month (`tools/game-speed/skip.mjs`): the same length; one figure differs, his Fame, 45 where it had faded to 42. No new calls and no new lines. An open demand's line, which was there, names his followers and his men in its rows for people and guards (its words are on the page he said yes to).
- The list of rules is up to date, checked with `fixed.mjs` as it was before the owner's own commit `34f229488`, which is untouched.
- Undo of those three skips gives back the same save each time. Ten years in one skip and in ten give the same Fame.
- Played in Chromium on that same game: the notice, all four lists, going by them and Back, a number changed and put back on the Rules & AI page.

## Players see
The notice `2026-12-what-you-do-counts` (minor). Pictures: `pictures/`.

## Open
- Not played by hand: a demand carried through to its end, and a race for a seat in one of his boroughs. Both are in the tests.
- A list is worked out as its page opens: under a quarter of a second on that game.
- Links 4 to 10 aren't begun; the owner hasn't picked them.
