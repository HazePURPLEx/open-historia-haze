# People who matter in space, part 2: your legend

**28 December 2026 · the thread "Add people who matter in space" · branch `claude/project-thread-kiuv6e`,** on part 1 (`91ba5dbaa`, `test-client` 0.0.24). The owner said yes to the page and its picks the same day, 17:14. It has not been asked yet whether this part joins.

## For the owner
Every great day of yours in space is kept for good, on a page called Your legend, beside Your story so far. For each day you can put up one monument: a statue, column, arch, garden, ship or flame, for you, for whoever did it, or for the people who live there. You can also name the day and have it kept every year, in one colony or in all. Your people call you after your greatest day and bring your great days up in the news.

## Not asked for, and on no page before
- The numbers the page didn't have: your renown begins at 20, and each great day adds 2. A monument to the people who live there makes them like you 5 points better. All are on the Rules & AI page.
- A monument can stand in the three largest places where it happened, or in the three largest of all where nobody lives there.
- Somebody can have a monument for a day only if the game knows who did it. For days from before this version it doesn't, so those can be for you or for the people.
- A new monument, the first keeping of a holiday and every tenth one take the place of that month's ordinary news from a colony.
- The holiday bonus counts for the people of colonies, cities and regions, not for companies or groups of countries.

## What changed
- `src/runtime/space/age/legendKept.js`: the rows (`age.legend`), what they call him, his renown, what holidays and monuments do. `legend.js`: which days are great, where a monument can stand, each press, the news. `legendTold.js`: the AI's line (`TOLD.legend`).
- `names.js` (loyalty and renown from a monument), `factions.js` (two reasons on their card), `news.js`, `weapons.js` (a world destroyed says how many colonies went with it).
- Every number: `rules/numbers.js`, `LEGEND_NUMBERS`, headed "Your legend in space".
- `src/Game/Space/people/monument.js` draws the six kinds with the scene maker's own people in bronze; `monumentDrawn.js` draws them one after another, keeps the last 14 in the browser (never in the save) and gives the memory back. `Legend.jsx` is the page, the day's card, the line on the cards of the Sun, the Earth and a colony; `GameUI/you/YourLegend.jsx` the tab in You.

## Left for later
- Battles and meeting a race are great days on the page the owner saw. They come with the parts that bring battles and races.
- His renown is shown and does nothing else yet. Part 3, somebody wanting his job, is what uses it.
- The monuments stand on their page and in the news. "Bring space colonies to life" draws the square: `stonesAt`, `holidaysAt`, `stoneSaid` and `createMonuments` are for it.
- The AI hears of his legend in a skip and in the Advisor. In a private chat with an admiral or a governor it isn't sent, so they don't bring it up there by themselves, though the page said they would. It takes the same line there, 200 characters at most. The owner is asked.

## Tests
- `legend.test.js`, 10 tests: the same in one skip and in many, money, Undo, loyalty and renown, the limits, the news, the AI's line.
- The space age, space, the rules, the Space screens, `GameUI`, the notices, gradients and the catalogue: all pass but "no secret rules", which fails on the base too because of `34f229488`; with the file as it was before that commit the list is up to date. The words of the AI's line are too few for that list, which begins at six; they stand here: "What his people remember: Mars became a second Earth (21 July 2032); Blue Sky Day, every 21 July in all his colonies." The production build works. The full suite was not run.
- `happens.test.js` now expects that line where it compares a whole line.
- **AI requests:** no new one. The one line of facts about space grows by at most 200 characters, 440 with part 1's piece.
- Played in Chromium with the pretend AI in a game of 2046: skipped a month, put up a garden and a statue, named a holiday, took the statue back (loyalty and renown went back too), and saw the days in You, in Space and on Mars. For the statue's picture an admiral was written into that day by hand.
- Not checked: how fast a statue is drawn on a real graphics card (here, without one, about 8 to 10 seconds; the others 1 or 2).

Update notice `2026-12-your-legend`. Pictures: `/mnt/project-files/space-age/people/built/`, 5 to 9.
