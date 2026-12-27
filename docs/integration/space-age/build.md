# Building the space age: what is settled before the first line

Claude G, 27 December 2026, read against `try/editor` `761f6670d`. The owner's yes to building it: 27 December, and picks that would wait for him are ours to make. The design is [plan.md](plan.md), what each job has to do is [jobs.md](jobs.md) (the film of Mars is on `plan/space` only); **where this page differs, this page holds.** Numbers of the board: job 1 is 140, job 17 is 156.

**Work on a branch of your own from `space/age`; Claude G checks it and joins it there, and hands `space/age` to Alpha a stage at a time.** Test version only. Never push to `try/editor`, `release` or `fix-advisor-integration`.

## Settled, so that nobody stops halfway

1. **One record: `world.hisSpace.age`,** inside the one there is. Undo, Rewind and the shared-game list know `hisSpace` already. `normalizeSpace` keeps it through `normalizeAge` (`src/runtime/space/age/record.js`). **A game with nothing in it has no `age` at all,** opens as it did and saves byte for byte as it did.
2. **Old saves open and simply have nothing new yet.** "New games only" means no more than that nothing is worked out for the years behind them.
3. **What he has found is asked in one place: `knows(world, name, date)`** (`program.js`). It reads his Science discoveries, as now, and `age.tree.found`. The nine of today stay where they were found. From now on every one of the 65 is researched in the space tree and kept there alone. No file asks `science.discoveries` for a space technology itself: `techAtWork.js` ("small satellites") goes over to `knows`.
4. **The story can't hand him one of the 56 new ones,** and names of the tree never go to an AI in stages one to four. One that writes such a name as a discovery: the line is left out (`science.js`, where `spaceTechNamed` is asked). The nine of today work as they do.
5. **His pace in the space tree** is `hisPace(world, player)`, new in `science.js`: the product `paceOf` makes, for his best free laboratory, without the days of a level and without funding, with the space tree's own finds as its momentum. One product, one place: `paceOf` calls it too. Days for a level are `DAYS` in `check_tree.py`, divided by that and by funding. **Funding is one choice for the whole tree** (Science's own steps); each technology under way costs what Science's level `min(5, level)` costs a year.
6. **One at a time in each of the six lines.** A goal takes up what it needs, lowest level first.
7. **Time.** Everything is worked out by `settleAge(world, player, from, to)`, called once, inside `settleSpace`. It goes from one day on which something happens to the next, and money by the day in whole pence, with what is left under a penny carried on the record (`age.pence`). His pace, his wars and his money are read as they stand when a skip begins. Test: a year in one skip and in 365, all else held still, the same record and the same money.
8. **Money past £90 trillion is in whole pounds:** `cents` in `character.js` and nowhere else.
9. **A base of today on solid ground becomes a colony the day he has Domes,** or the day he puts down his first district on it: homes → Homes, farm → Farm, ice mine → Water, works → Works, laboratory → Laboratory, visitors → Park. The base stays in `bases` with `colony: <id>`, and from that day `monthOn`, `spaceAtWork` and `labsOpening` leave it to the colony. **Never counted by both.** The day after, it earns no less than the day before. Stations in orbit stay stations.
10. **Who runs a colony, a fleet or a region is an id in his circle** (`circle.people[].id`), or `"robots"`, or nobody. Never a made-up person, never anybody who is a child: `adultByRecords` for his children. The one record of who runs it is on the colony; the circle, the phone and any other page read it from there.
11. **Nothing up there is lost, breaks or goes wrong.** Where he can't pay, new things wait and nothing stops or shrinks.
12. **The AI is sent nothing new in stages one to five.** The line of facts (460 characters) is job 13 alone, the galaxy Advisor job 12 alone. Both are measured on the test game, and the owner is told the figures.
13. **The Vault and Nova Prime are Rise to Power's alone.** The game knows it by a record the scenario starts with (`hisSpace.age.vault = { place: "moon", lng, lat }`, written by the scenario's own script), never by words. A game begun before has none. The Vault Ring is a thing he has (his things in the inventory, by its id), not a word looked for in a text.
14. **The Moon needs no height map:** it gets a roof, not seas. Mars does, and the whole of `MarsTopo719.shape` is in the source package `pyshtools-4.5.tar.gz` on PyPI (13.7 MB, `examples/ExampleDataFiles/`); the one in 3.4 is cut short. Commit only the finished 2048 by 1024 map, with its credit in `public/mars/CREDITS.txt`.
15. **The stars and the programmes are checked by web search,** each figure with the page it came from, in `stars-checked.md` and `programmes-checked.md`. What can't be found is left out, not guessed.
16. **The two trials.** Nobody waits for them. Each is built into the test version behind an address of its own, `?spaceTrial=ground` and `?spaceTrial=galaxy`, with the frames a second written in a corner, for him to open on his PC. Everything on the ground also has **a flat drawing** (the plots from above, in SVG): it is what the page falls back to, and job 5 is built on it first, so no job waits for the 3D.
17. **How it looks:** the Space screen's own window, lettering and buttons. No gradients (sky drawn in steps or from a texture is fine), no purple, no flashing, Reduce motion respected. A PC game: 1920 by 1080 and 1366 by 768.
18. **Every playable stage has its update notice and pictures.** One entry, `2026-12-space-age`, grown stage by stage. New strings in `catalog-en.json`, in its own order.

## The record

```
hisSpace.age = {
  on: day,                      the last day it was all worked out to
  pence: { in, out },           under a penny, carried
  tree: { found: [{ name, on }], going: [{ name, since, done }], goal, funding },     done: 0 to 100
  yards: [{ id, at, what, count, since, on }],                ships being built; at: "earth" or a colony's id
  fleets: [{ id, name, colour, lead, ships: { scout, freighter, builder, cruiser, ark, flagship },
             at, order: { do, from, to }, leg: { from, to, left, due, engine } | null, aboard }],
  colonies: [{ id, name, place, spot: { lng, lat }, since, base, run, calling, own: true | false,
               people, plots: [{ at, what, since, on }], next: [{ at, what }] }],      own: false is "Let her build it"
  worlds: { <place>: { bars: [air, warmth, water, life], first: { rain, green, earth }, named: { sea, … } } },
  stars: { <star>: { seen, people, gate } },   regions: { <n>: { begun, share, run } },   towards,
  him: { at, with: [ids], since } | null,
  told: [{ on, what, id, … }]   the last 200 things that happened, for "What happened" and the news
}
```
`place` is a key of `places.js` today (`mars`), later `p:<star>:<n>`. Every reader takes an unknown key as "not there". A part nobody has built yet is kept as it stands by `normalizeAge`, never dropped, so two branches can't lose each other's.

## Who gives what to whom

Written down now so that the first jobs can go side by side. Whoever needs one that isn't there yet writes a stand-in in his own test, never in the game.

| File, all in `src/runtime/space/age/` | Job | What others may call |
|---|---|---|
| `record.js` | 140 | `normalizeAge(raw)`, `ageOf(world)`, `withAge(world, change)`, `newAgeId(world, kind)`, `told(age, row)` |
| `settle.js` | 140 | `settleAge(world, player, from, to) → { world, money: { in, out }, happened }`. Each part gives `nextDay(age, from)` and `onDay(world, day)`; settle.js holds the list of parts and knows nothing of what is in them |
| `money.js` | 140 | `monthOfAge(world, date) → [{ key, name, amount }]`: every sum of money, the parts' own rows put together |
| `tree.js` | 141 | `TREE` (from `tree.json`), `ageTechs(world)`, `withGoal`, `withResearch`, `withFunding`, `daysLeft(world, player, name)`, `foundBy(world, date) → Set` |
| `fleets.js` | 142 | `SHIPS`, `ORDERS`, `priceOfShip`, `withShips`, `withFleet`, `withOrder`, `fleetAt(world, id, date) → { from, to, part }`, `fleetsOver(world, country, date)` |
| `colony.js` | 144 | `DISTRICTS`, `STAGES`, `coloniesOf(world, date)`, `withColony`, `withDistrict`, `withRunner`, `withCalling` |
| `green.js` | 145 | `barsOf(world, place, date)`, `stageOfWorld(bars)` |
| `programmes.js` | 147 | `programmeOf(world, country, date) → { step, says, since }` |
| `stars.js` | 149 | `STARS`, `worldsRound(star)`: the same each time |
| `galaxy.js` | 150 | `REGIONS`, `regionsOf(world, date)` |

`orbits.js` has the engines: 142 adds the new ones there. `ENGINE_KEYS` stays the four of today, so today's journeys don't change; the new are `AGE_ENGINES`.

## The first work, side by side

| Helper | First | Then |
|---|---|---|
| **One** | **140**, the record, the settling and the money | **142**, ships and fleets |
| **Two** | **141**, the tree and its page on the Space screen | **147**, the countries' programmes; **154**, after 2025 |
| **Three** | **The ground in 3D**, the trial of 144, with made-up plots, and the flat drawing | **144**, colonies; then **145** with the map of Mars |
| **Four** | **The empty galaxy**, the trial of 150, as a map mode, and the forty stars checked for 149 | **143**, seeing the fleets fly, with the six models saved small |

One and Two touch different files but for `program.js` (`knows`) and `science.js` (`hisPace`): both are Two's. Three and Four touch no runtime file in their first job. Order after that: 143 and 144 · 145, 146, 147 · 148 · 155 · 149 · 156 · 154 · 150 and 151 · 152 · 153 after every stage.

**A stage is ready for Alpha when** its jobs' "Done when" in jobs.md is met, the full suite has only the known failures, Claude G has played it with a pretend AI (a long skip and many short ones, Undo, an old save opened), and its notice is in.

## What the owner is told

What came in and how to try it · the two trials' addresses, to open on his PC · the size of what the AI would be sent · every pick above that he may want otherwise: 5 (one funding for the whole tree), 9 (when a base turns into a colony), 13 (the Vault only in new games).
