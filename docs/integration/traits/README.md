# Traits: one simple system for everybody

**1 January 2027 · Claude Code (thread "Build traits for everyone") · `claude/project-thread-xh1aue`.** Built on `try/editor` `54d671fa1`. It holds the profile page that shows less at once and pull request 328 (children take after both parents), and nothing of the new main screen.

## For the owner
In a new game everybody has five numbers they were born with (Mind, Looks, Body, Health, Reflexes, 1 to 10) and a life trait such as Greedy or Loyal: the player, family, strangers, leaders, governors, real people too. A newborn gets half of each number from each parent, and a press on a number says which half came from whom. Everything can be changed by hand, and Undo takes it back. Clever bosses grow companies faster, clever governors make research quicker, Greedy ones make more money and keep a little.

## What goes in that nobody asked for
- Greedy bosses and governors keep 5% of the money. On the Rules & AI page, 0 turns it off.
- All bonuses of one job together stop at 50%. Also a number on that page.
- The game gives every grown-up one life trait; more are added by hand.
- AIs such as JAX have them like everybody else.
- Somebody's page shows less at once; the rest is in lines that open.

## What changed
- `src/runtime/nature/`: the numbers, the life traits, who has what (`natureOf`), what they do (`atWork.js`, asked for through `asked.js`, so low modules don't import each other in a ring).
- The game's own number is made with the game (`server/libraryStore.js`, `src/runtime/web/libraryStore.js`). Saved are that number, what was set by hand and what births gave; the rest is worked out when somebody looks.
- Where it counts: how long family members live and how soon they find somebody (`family/livingOn.js`), a company's boss (`ventures.js`), labs (`space/atWork.js`), governors (`governed.js`, `governors.js`, `economy.js`), how fast the player's own bars grow (`yourStats.js`).
- Rows under "What people are like" on the Rules & AI page (`rules/numbers.js`).
- The player's Looks is the number on his sheet (`character.looks`), which scenes, strangers and skips go by as before: set in one place, under "What you are like". The old picker shows only in a game without traits.
- On screen: `GameUI/people/Nature.jsx` on everybody's page, Body and looks, politicians, the family tree; the line by a company's boss and a governor.
- Undo and the list of changes know of it.

## Players see
The notice `2027-01-what-people-are-like`. Pictures:

![Somebody's page](pictures/person.png)
![A newborn on the family tree](pictures/newborn.png)
![The player's own](pictures/yours.png)
![A company and its boss](pictures/company.png)
![A real leader has them too](pictures/leader.png)
![The notice](pictures/notice.png)

## Tests
- The full suite, in two halves, on `try/editor` `54d671fa1` with this on top: only the known failures (22 language packs, institution translations, "no secret rules", "only the four always on", `skipNights.test.js`). Two faults of this work were found by it and mended: a company's page pulled the whole people screen in, and traits had no place in a shared game (the host keeps them, as the household).
- **Stopped part of the way:** `head-shape*.test.js`, every slider on each of the 240 faces, half a minute each. 81 had passed, none failed. None of the 28 files they use is changed here.
- The AI is told nothing new: `scripts/demo/nativeEvents.sh` records the same requests with and without, and the list of everything the code tells the AI comes out the same.
- Played in the built game: somebody's page, the player's own, a newborn, a company's boss, a real leader, a number and a trait set by hand, Undo, eleven days of live time.
- Not played: a governor in space (tests only), a whole year, a birth lived through (tests only).

## Open
- Body (for others), Reflexes, Brave, Kind, Suspicious and Hot-headed do nothing at work yet, and the page says so.
- No news line says what somebody Greedy kept; their page and the boss's line do.
- Games begun before this show no traits.
