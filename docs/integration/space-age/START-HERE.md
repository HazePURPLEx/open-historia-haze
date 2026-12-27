# Space: start here

For whoever takes space over and has seen none of the talks it came out of. Written 27 December 2026. Where an older page in this folder says something else, this page and the pages it points to hold.

## What it is

Space is one part of the game, for a player who lives as one person. He finds technology, puts satellites and people up, settles worlds, and in a century or so his people live in the galaxy. There is **one map**: from the ground of a colony, to the planet, to its star, to the near stars, to the galaxy, by the wheel, by the buttons on the left or by a press on a name. Beside it stands **one card** about the place he looks at. Nothing else shows space; the older screens are gone (`oneSpace.test.js` holds that).

It has no end date. It was agreed with the owner in seven steps on 27 December, with twelve great works added the same day:

| Step | What | Page |
| --- | --- | --- |
| 1 | One map from the ground to the galaxy | **[next/the-one-map.md](next/the-one-map.md) (begin here)**, [next/rooms.md](next/rooms.md) (rooms for scenes up there), [next/one-map.md](next/one-map.md) and its parts `one-map-a.md` to `one-map-d.md`, [galaxy-drawing.md](galaxy-drawing.md) |
| 2 | Four lines every place makes and needs (people, building, ships, energy), regions on every world, trade between the stars, governors | [next/economy-and-governors.md](next/economy-and-governors.md); how it was measured: [next/economy.md](next/economy.md), [next/governors.md](next/governors.md) |
| 3 | What the Earth's maps do for space, and what space gives the Earth | [next/earth.md](next/earth.md) |
| 4 | Research on Earth and in space, and steps that never end | [next/research-guide.md](next/research-guide.md); what a new player finds and when: [next/research-first-years.md](next/research-first-years.md) |
| 5 | Pirates, surprises, factions | [next/pirates.md](next/pirates.md), [next/far-pirates.md](next/far-pirates.md), [next/factions.md](next/factions.md) |
| 6 | The space skip: "Stop the Earth" | [next/job-2.md](next/job-2.md), [next/everything-at-once.md](next/everything-at-once.md) |
| 7 | A hundred years, played by script and by hand | [next/long-game.md](next/long-game.md) |
| + | The great works | [next/great-works.md](next/great-works.md) |

## What the owner has decided

- **New games only.** No work on saves from before: such a game says so and is left as it is (`saveKind: 2` in `game.json` marks a new one). Undo, saving and reopening in the new version must be exact, to the byte.
- Holding the whole galaxy must not be easy, and there is always something more to find.
- Starving people leave first. They die only if they are left for long.
- Other countries have their own bases, on the days they really had them and later by their own programmes. They never stand in his way (at most a quarter of a world's regions).
- Nothing on Earth goes against him while the Earth is stopped. On a skip of space each planet sends **one** report, never single events.
- He starts the first colony of a world; the rest can spread by themselves. A governor, a person or an AI, can run a world, and be promoted to a star and a region.
- No going down into a gas giant. The view never locks and never turns by itself. The Earth's own maps stay as they are.
- **What the AI is told is his to say, each time,** from the exact words and their length. He has said yes to the factions, to the note on coming home, with who leads after long years away and his queued Actions in it, and to telling somebody that he is up there with them (`TOLD` in `dials.js`; [next/told.md](next/told.md)). Anything new is built switched off until he has seen it.
- **"Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic."** (27 December, 21:07, his words, for the whole game.) Name in your report anything he didn't ask for; he decides before it goes in.
- **No new fixed or hidden rules** (27 December, 20:53, for the whole game). A new rule is put to him first, and he must be able to change it on the scenario's Rules & AI page. The rules of space were agreed with the plan, and most say what they do on their card, but their numbers are only in `dials.js`, not on that page. That is open.
- Parked, not dropped: a second galaxy ([next/second-galaxy-parked.md](next/second-galaxy-parked.md) says where it lies and how to bring it back).

## How it is built

- **The sums** are in `src/runtime/space/age/`, one file for one thing, each with a first line that says what it is. They are pure: they take the world and a date and give a new world. `settle.js` works out the days; `parts.js` is the list of what has days to be worked out, so a new part is one entry more. `record.js` is what is kept in a save.
- **The screens** are in `src/Game/Space/`. `SpaceMap.jsx` is the map and its card; `zoom/` draws the way from ground to galaxy, `ground/` a colony's ground, `galaxy/` and `stars/` the cards out there, `world/` a world turning green.
- **Every number he may want to turn is in one file, `src/runtime/space/age/dials.js`,** in named groups, each with a line on what it does: `TREE_DIALS` and `RESEARCH` (research), `ECONOMY_DIALS`, `LINE_DIALS`, `PLOT_DIALS`, `PEOPLE_DIALS` (colonies), `GOVERNOR_DIALS`, `GALAXY_DIALS`, `LAND_DIALS`, `GREEN_DIALS`, `EARTH_DIALS`, `HOME_DIALS`, `BACKER_DIALS` (the Earth), `PIRATE_DIALS`, `SURPRISE_DIALS`, `WORK_DIALS` (the great works), `FACTION_DIALS`, `ASK_DIALS`, `AWAY` (the skip), `TOLD` (what the AI is told).
- **Lists, not cases.** The four lines and their stages (`lines.js`), great works (`works.js`), districts (`districts.js`), technologies (`techs.js`, `techsMore.js`), what is asked of him (`choices.js`), what may happen (`surprises.js`), next steps (`nextUp.js`): another of any is one row more.
- **What can be worked out is never kept.** A star's planets come from its name (`farStars.js`), a world's regions from its map (`lands.js`).

## Rules that are easy to break

1. **A year in one skip and in 365 comes to the same,** to the penny. Every part has that test. `allAtOnce.test.js` holds it for all of them together.
2. **Kept sums** (`kept.js`) make long skips quick. Each must name everything it goes by. A new thing that changes a sum goes into that sum's key, or a skip goes on with the old answer.
3. **No ring of imports.** The country's own sums reach `programmes.js`; if anything that file asks for reaches `votes.js`, the game fails as it opens. Small shared things have a file by themselves for that reason (`countsNow.js`, `backing.js`, `aloft.js`).
4. **Rows of his sheet, ventures, people and posts are shared, not copied,** and frozen under the tests. Put a new row in place; never change one.
5. **No test reads `PoliticalMap.jsx`.** After joining branches, build and open the game: only that finds a fault there.
6. **Restart the server** after a change in `server/`, or restore points lose the day he left.
7. No made-up number is ever shown: where a sum gives nothing, nothing stands there. No gradients, no purple, no flashing, and everything still under Reduce motion. No word lists.
8. New words on screen go into `public/lang/catalog-en.json`, and what a player notices into the notice `2026-12-space-age` in `notes.js` (it hasn't reached players of the client).

## How to check it

```bash
node --test 'src/runtime/space/**/*.test.js' 'src/Game/Space/**/*.test.js' src/runtime/i18nCatalog.test.js src/noGradients.test.js   # one to two minutes
NODE_OPTIONS=--max-old-space-size=4600 npm run build && PORT=3000 node server/server.js                    # then play it
npm test                                                            # about twenty minutes; 23 known failures, all language packs
node scripts/space-age/long-game.mjs --who=steady                   # a hundred years by script, 1 to 3 minutes; also all, governors
node scripts/space-age/play-money.mjs --who=new --years=30          # month by month, from the first day
node scripts/space-age/check/skip-fuzz.mjs 1 100                    # random plays: one long skip against the same days cut up (README.md there has the rest)
```

How to play it by hand, with a pretend AI and in Firefox, and what was never played: see [next/playing.md](next/playing.md).

## What is left

Being worked on when this was written: the **looks** of the great works. The owner found the first ones too much like a drawing; the Ring was remade, he liked it, and the other eleven follow on `claude/project-thread-jgl6m7`. He sees pictures of all twelve before they go in. The rules of them are in already.

Questions for the owner, none of them begun:

1. Every rule of space changeable on the scenario's Rules & AI page: now the numbers are only in `dials.js`.
2. From 2020 on a new player waits up to 289 days with nothing new found. Should a long find show something half way? ([next/research-guide.md](next/research-guide.md))
3. With little money at the start, the pages don't lead to what earns it. A proposal is in [next/earth.md](next/earth.md).
4. Spare food and fuel have no use late on, and money piles up. ([next/economy-and-governors.md](next/economy-and-governors.md), [next/long-game.md](next/long-game.md))
5. Can somebody who stopped ageing still have children past 50 by their real age? Now: no.

Small faults, worst first, and what nobody has played yet: the end of [next/playing.md](next/playing.md). Above all: a real AI, a graphics card, and fifty years by hand in one game.

## Branches

- `try/editor`: the test version. Space reached it in steps, frozen as `space/step-1` to `space/step-4`.
- `space/one-map`: where everything of space is joined first. Newer than the test version until the next step is handed over.
- `space/zoom-trial`, `space/next-2`, `space/next-4`, `space/next-told`: earlier trials, all replaced by what is on `space/one-map`.
