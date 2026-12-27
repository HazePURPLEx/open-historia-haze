# Research: how it is built, and how to change it

For somebody who has seen nothing of how it was made. As of 27 December 2026, on `space/one-map`. The numbers and what they gave when played are in [research-pace.md](research-pace.md), every further technology and what it moves in [research.md](research.md) (written by a script), and what each find of the first years does for the player in [research-first-years.md](research-first-years.md).

## What the owner decided
- Space has no end date and lasts as long as it can. Taking everything must not be easy.
- Only good comes of a find: no penalties, no upkeep, nothing taken away.
- More kinds of research on Earth and in space, with no end to it.
- New games only (27 December): no work on saves from before. Undo and saving inside a game stay exact, to the byte.
- Nothing of the tree is told to the AI, but for the nine technologies that were on the old Science tree (`places.js` `SPACE_TECHS`).

## What there is
115 technologies in 13 lines, one under way at a time in each line. When a line has nothing left it goes on by numbered steps, for ever.

- **Six lines of space, the first 65:** Engines, Ships, Living, Worlds, Industry, Stars. Levels 1 to 10. They open things: engines, ships, colonies, gates.
- **Two more of space:** Places (each needs somebody of his at that place first) and Living together.
- **Five on Earth, for anybody:** Medicine, Energy, Machines, Food and land, Materials. Levels 1 to 6. They are on the Science screen, "New on Earth".

He presses what he wants, or is after something far, and what it needs is taken up by itself. One choice of money for all of it: Stopped, Little, Normal, Full. With too little money it waits for the days he can pay, and nothing is lost or owed.

## The files
All in `src/runtime/space/age/`, pure code with no screen in it:

| File | What is in it |
|---|---|
| `dials.js` | **Every number.** `TREE_DIALS` and `RESEARCH`, below |
| `techs.js` | The first 65, all the lines, how long and how dear one is (`daysOf`, `leastOf`, `costsOf`), the names of the steps |
| `techsMore.js` | The other 50, and `GAINS`: the words of each sum a find can move |
| `knows.js` | What he has found, as it is saved. `knows(world, name, date)` is what the whole game asks |
| `tree.js` | Research itself: the way to a goal, the pace, the money, what a day brings, finding one (`withFound`) |
| `gains.js` | `gainOf(world, "rent", date)`: how much more of a sum all his finds and steps give. Whoever does the sum asks here |
| `worthNow.js` | What a find is worth to him today ("You have no company yet"), and the page to go to |
| `there.js` | Whether somebody of his is at a place, for the line Places |
| `ageless.js` | No More Ageing |
| `whatHappened.js` | `foundIn`: what was found in some days, for the card after a skip |

The screens, in `src/Game/Space/`: `ResearchPage.jsx` (the tree and its card), `EarthResearch.jsx` (Earth's lines on the Science screen), `treeSpots.js` (where each stands and the roads between), `WorthNow.jsx` (the worth on a card, the news after a skip, and the line "From your research" on other pages).

What is saved, `hisSpace.age.tree`: `found` (name and day), `going` (how much is done), `goal`, `funding`, `all` and `earth` (every line kept busy), `steps` (a count for each line, so it never grows) and `ways` (what he wants the steps to bring).

## Every number, and what turning it does
In `dials.js`:

| Number | What it is | Turn it up and |
|---|---|---|
| `TREE_DIALS.days` | Days for one of each space level, at plain pace. A clever player is 5 to 90 times plain | everything of that level comes later |
| `TREE_DIALS.costs` | Pounds a year for one of each space level | a poor player waits more; a rich one notices nothing |
| `RESEARCH.earthDays`, `earthCosts` | The same for Earth's six levels | the same |
| `RESEARCH.takes` | How long each line takes against its level (0.7 to 1.45) | that line finds later. They differ so that the lines don't all find on one day |
| `RESEARCH.least` | The fewest days a find of each level takes, whoever he is | the very rich are slowed, and nobody else |
| `RESEARCH.does` | What each of the 50 does: `{ rent: 0.08 }` is 8% more rent | it does more. The words on the page follow by themselves |
| `RESEARCH.alsoDoes` | The same for one of the first 65. Its words are written by hand in `techs.js` | change the words too |
| `RESEARCH.step` | The steps after the end: days for the first, the fewest, and how much longer each next one takes | fewer things to find late in the game |
| `RESEARCH.steps` | The two things each line's steps can bring, and how much | the money of the long game moves; power sold from space most of all |
| `RESEARCH.late` | What late research costs, as a part of what space brings in | more of his income goes on it. All lines together stay under a third |

After any change: `node scripts/space-age/research-table.mjs` writes `research.md` again, and a test fails until it is done.

## To add a find
1. A row in `MORE` (`techsMore.js`): `earth("Medicine", 3, "Name", ["What it needs"], "One sentence for the player.")`. What it needs must stand at the same level or lower. It gets its place on the page by itself.
2. What it does, in `RESEARCH.does` (`dials.js`), under the same name, with one of the words in `GAINS`.
3. A new kind of sum needs a row in `GAINS`, a line at the top of `gains.js`, the call to `moreBy` or `lessBy` where the sum is done, and a row in `GAIN_USE` (`worthNow.js`) for where he goes with it.
4. One that opens something instead: ask `knows(world, "Name", date)` where it opens, and give it a row in `NOW` (`worthNow.js`).
5. The first 65 are held to `docs/integration/space-age/tree.json` by a test: change both.
6. Write `research.md` again, and run the tests.

**To add a line:** its name in `EARTH_LINES` or `FURTHER_LINES` (`techsMore.js`), its finds, a number in `RESEARCH.takes`, and its two things in `RESEARCH.steps`. Two lines must not have the same two.

## The rule that is easiest to break
A year in one skip and in 365 must come to the same, to the penny. So:
- What a month brings may change only on a day the part has named beforehand (`nextDay` in `tree.js`). A find ends a stretch by itself.
- Nothing may be worked out at the start of a skip from finds that could still come in it. Deep Probes is the example: whether a craft finds everything is written on the craft when it is ordered (`all`), and not asked when it lands.

## To check it
```bash
node --test src/runtime/space/age/tree.test.js src/runtime/space/age/more.test.js src/runtime/space/age/worthNow.test.js
node scripts/space-age/play-money.mjs --who=new,steady,rich --years=30 --finds
node scripts/space-age/play-money.mjs --who=new --years=100
node scripts/space-age/long-game.mjs --who=steady --years=100
```
The second says when each level is found and the longest wait, the third the money, the fourth what lasts. They use the game's own functions and no AI. `new` is the player to look at: nothing at first, then a little more each month. A hundred years of `new` takes one to two minutes. Change one number, play again, compare. One game against another says little within 3%, as he buys a thing or just misses it (`--shake=5`).

To try it on the screen: a new game, Space, Research, or Science, "New on Earth". The skip button at the top right has the days.

## What is left
In this order:
1. **The long waits from 2020.** A new player with everything busy has 18 stretches of over 90 days without anything new before mid-2030. The longest are 289 days (August 2025 to June 2026), 265 (June 2023 to March 2024) and 244 (August 2020 to April 2021). The finds of levels 5 and 6 simply take that long. I would let a find of a year or more show something half way: a sentence of news, and half of what it does where it is a number. That is a new rule, so it needs a yes.
2. **Money before the first year is out.** Every line busy costs about £9m a year. Somebody with £1.5m stood still from May or June 2016, as the page says. "Keep every line busy" could say how long his money lasts before he presses it.
3. **Fast Talk** (Stars, level 7, after 2030) does nothing itself; it only leads to First Wormhole. I would let governors and factions count as heard from, since he can ring anybody at once. **Bending Space** opens the way to warp and is right as it is.
4. **Learning** (Thinking Machines, Far Schools) shows only in the days still to go. It has no line of its own on a page.
5. **A country's contract** is what five of Earth's finds need, and nobody has one at first. The card now says so and leads to the country's page; there he asks the Advisor.
6. Seven of the line Places need somebody at Venus, Mercury, Jupiter's moons and further. The script's player never goes there, so when those come is not measured.
