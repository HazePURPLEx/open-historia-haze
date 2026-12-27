# The space age: the tree of 65 technologies (job 141)

**27 December 2026 · Helper Two · `claude/project-thread-gd8lma`.** Built on `space/age` `8d00ba06d`.

## For the owner
Space has a tree of its own, on the Space screen under **Research**. Press the technology you want and everything it needs first is taken up by itself; the way lights up in gold, with the day you'll have it. Six lines go on side by side, one technology at a time in each, and the nine space technologies of today are researched here too. Anything you put aside keeps what is done.

![The tree](tree-page.webp)

## What changed
- `age/techs.js`, `age/tree.js`, `age/knows.js`: the 65, the working out day by day, and the one place that says what he has found.
- `science.js`: `hisPace`, the one product of his speed, which `paceOf` uses too. The story can't hand him any of the 56 new ones.
- `techAtWork.js`, `growingLife.js`: what is found in the tree counts as it did for making things (the nine alone) and for Intellect (all).
- `Game/Space/ResearchPage.jsx`, `treeSpots.js`, `research.css`: the page. Any card opens it with `onTree(name)`; `openSpace({ tree: true })` from outside.
- The notice `2026-12-space-age`, with a theme (`themes/SpaceAge.jsx`) that draws a page for each `scene`: add yours to `PAGES` there.

## Picks he may want otherwise
- A goal of level 9 or 10 takes up the Thinking Star on the way, though it isn't strictly needed: with it he gets there sooner.
- **Keep every line busy** is off until he ticks it, so nothing costs him money unasked.
- Only the nine of today count towards the Workshop and the factories. All 65 there would have been too much.
- **How long it takes.** At the start of Rise to Power, with his powers and no laboratory, at the normal funding: Lift Engine 1.6 years, Warp One 3.7, The Far Door 6.1, A Thousand Doors 6.6. The plan said 1.2, 3.1, 4.8 and 5.3, for somebody ten times as fast as most; he starts at 4.2 times. With a good laboratory it is under six years for all of it, and half that at full funding.
- A Core AI put on research makes the tree eight times as fast, as it does his Science. It isn't held back.

## Tests
- `tree.test.js`: the same finds on the same days, the same record and the same money in one skip of a year, in 365 and in steps of nine days, through `settleSpace` itself.
- Played with the pretend AI: a goal set, every line ticked, a skip of 120 days: the first four found on 29 February and the next three begun that day.
- What the AI was sent in that skip holds none of the tree's names.

![The notice](notice-tree.webp)

## Open
- A technology found here can't be given to another country yet: that comes with the countries' programmes (147).
- What each find does is for the jobs that build it (ships 142, colonies 144 and so on). The tree only says it is found.
