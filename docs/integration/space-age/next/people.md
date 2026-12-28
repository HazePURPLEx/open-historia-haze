# People who matter in space, part 1: names, faces and wishes

**28 December 2026 · the thread "Add people who matter in space" · branch `claude/project-thread-kiuv6e`.** Built on `test-client` `fc9dfe0b1` (0.0.23), where the board says new work starts. The owner said yes to the page and its picks the same day, 17:14.

## For the owner
Your fleets can have an admiral and your worlds a governor people talk about. Three offer to lead a fleet, each with a face, a skill and something they want. Every few years they ask you for it: give it, trade it or say no. The new People page in Space shows them all, with every reason they are loyal and known. You can talk to any of them, and from then on they are among your People.

## Not asked for, and on no page before
- Two offer rules: a waiting fleet comes before a governor, and a governor may come two months after you were asked about the fleet. It is on the Rules & AI page like the rest.
- A new one begins with a loyalty of 55 to 74 and a renown of 5 to 19, and is 30 to 56 years old.
- An admiral leads one fleet at a time, and doesn't govern as well.
- You are asked once about each fleet nobody leads. What they ask counts in the two questions a month and three open at once there were already, so with three left open they wait.
- Those who offer are the ones whose face the game can draw at about their age.
- The last 40 deeds are kept for each.

## What changed
- `src/runtime/space/age/named.js`: how somebody is kept (`age.names`), and what they do now, read off the fleets and the posts.
- `officers.js`: the three who offer. `names.js`: how they come, ask, become known, are met and go. `namesTold.js`: the AI's line (`TOLD.names` in `dials.js`).
- What an admiral's skill does is in the ships' own sums: `fleets.js` (time, trade, saving, people), `aloft.js` (rescue, war).
- Two kinds of question, "leader" and "person": `choices.js`, `waits.js`, `always.js`. People's questions come before the others of a month: where many worlds grow at once, a new one asked for a governor every month and they never had a turn.
- Every number: `rules/numbers.js`, `PEOPLE_ALOFT`, headed "Your people in space" on the Rules & AI page. A governor's leaving age, 75, moved there from `dials.js`.
- `src/Game/Space/people/`: the page, the questions, the faces. `faceDrawn.js` draws them in the browser with the scene maker's own heads, one after another, keeps the last 40 there (never in the save) and gives the memory back.
- Rows on the cards of a fleet and of a post lead to their page. The number of questions stands on the corner of each tab, so that six tabs stay on one line.

## Tests
- `names.test.js`, 16 tests: the same in one skip and in many, every answer, coming and going, limits off the rules page, the AI's words and their length.
- All tests of the space age, space, the rules, the Space screens, People, the notices, gradients and the catalogue: 626 pass. One fails, "no secret rules", which fails on the base too because of `34f229488`; with the file as it was before that commit the list is up to date. The full suite was not run.
- **AI requests**, the same month skipped twice in one game, with and without them: 479 characters more of 94,000. 209 are the agreed line with two people in it. The rest is the card of the one who had been met, as anybody among his People has. No other request changed and none was added.
- Played in Chromium with the pretend AI, 2041 to 2046: chose two admirals, wrote to one, skipped eight times, gave a Cruiser and took it back, and saw the governor of Mars become known. The last year and the pictures are of the real build. After taking it back the save was as it was, but for the list of changes.
- Not checked: how fast the faces come on a real graphics card (here, without one, about 15 seconds each).

## Players see
Update notice `2026-12-people-in-space`. Pictures: `/mnt/project-files/space-age/people/built/`.

## Open
- Parts 2 to 4 of the page: the legend, wanting your job, rival leaders.
- "Wants your job" is said, and never asked for, until part 3.
- For whoever joins it: `fc9dfe0b1` is not in `try/editor` yet, so this goes to the Windows line first.
