# People who matter in space, part 3: somebody wants your job

**28 December 2026 · the thread "Add people who matter in space" · branch `claude/project-thread-kiuv6e`,** on part 2 (`28cce033a`). The owner said yes to the page and its picks the same day, 17:14. It has not been asked yet whether this part joins.

## For the owner
An admiral or a governor who wants your job, and is better known than you, says so a year before they stand against you. You see which colonies stand with you, which with them, and every reason. You have four answers: make them your second, let the colonies choose, send them to a far star, or say no. The worst that can happen is that they leave with the colonies that chose them. You can win all of them back, and you always keep your job.

## Not asked for, and on no page before
- How a colony chooses. Each reason has points: you gave them their home (10), you came to see them (15), who is better known (12 at most), holidays and monuments, what they think of you, the other one governs them (20), lives there (10) or brought the first people (10), another star (8), hunger (15). At 5 points they stand with one of you. All of it is on the Rules & AI page.
- A colony that can't decide stays with you on the day. A colony that hears your Voice always does.
- Your capital, the Errant Moon and the regions of the galaxy don't choose.
- Nobody stands against you before you have a colony, or without a fleet or a post.
- Whoever you make your second never wants your job again. The ten years count from the day it was settled.
- Sending somebody away takes your cheapest ship, and never the last ship of a fleet. Where every star has been seen, they bring back 10% more done of your space research.
- "Let them go" isn't offered for whoever wants your job. "Say no" is that answer.

## What changed
- `src/runtime/space/age/stands.js`: `age.stands`, the warning, `colonyStands` with its reasons, the answers, the day, coming back, winning back. Its place in the order of the parts: after the legend, before the news.
- Those who left are a faction of the kind "person" (`theirs.js`, `factions.js`): they are only ever gone or won back, and take no other faction's place.
- `named.js`: `stood`, `second`, `away`, `wanted`; `left.how` "own". Whoever is away can lead and govern nothing (`people.js`) and doesn't retire meanwhile.
- The question is a choice of the kind "stands" (`waits.js`, `choices.js`), and stops a skip like a faction that says it will go.
- Every number: `rules/numbers.js`, `STAND_NUMBERS`, headed "Somebody who wants your job in space".
- Screens: `src/Game/Space/people/Stands.jsx`, on what is his to decide and on their own card; `Factions.jsx` shows the face of whoever they followed. A question with a face keeps its heading when it is folded, which it had lost since part 1 (`choices.css`).

## Left for later
- If you have met somebody and they leave, their card among your People still says "Admiral of his ...", and that is what the AI reads in a chat with them. So it is for whoever retires. Changing it means new words for the AI, which the owner has to see first.
- Rival leaders (part 4) come with the battles.

## Tests
- `stands.test.js`, 9 tests: when it begins, every reason coming to its sum, the four answers, the day in one skip and in many, never in the skip it was said in, winning back, Undo, the history's lines.
- The space age (464 pass), space, the rules and the Space screens (127 pass, 1 fails), `GameUI` (1099 pass), the notices, gradients and the catalogue (24 pass). The one is "no secret rules", which fails on the base too because of `34f229488`; with the file as it was before that commit the list is up to date and it passes. The full suite was not run.
- **AI requests:** no new one, and no new words or longer limits. "wants his job" was agreed with part 1. Those who left stand in the factions' line as every other that left does.
- Played in Chromium with the pretend AI, in a game of 2046 where an admiral's renown was raised by hand: a month's skip brings the warning; all four answers; Undo of three of them; a year's skip in which seven colonies left.
- The production build works.
- Winning them back was tested in the code only, not pressed on screen.

Update notice `2026-12-wants-your-job`. Pictures: `/mnt/project-files/space-age/people/built/`, 10 to 13.
