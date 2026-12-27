# Everything in space at once: Undo, saves, speed, and company up there

Follows [job-2.md](job-2.md) (the space skip). Everything here ran on the mock AI, and nothing the AI is sent has changed.

## Undo and saves

Played in Chromium at 1366x768 with 40 colonies, governors of three kinds, routes, factions (one that left), pirates, a port, a region, a world being made green and a rival's base, the Earth stopped and him on Mars:

| What was done | Outcome | Time |
|---|---|---|
| Skips of space: 2 years, 15 months, ten years, one year | played | 5.0 s, 2.9 s, 8.1 s, 2.5 s |
| Undo of a skip | `world.json` the same to the byte | not timed |
| The page opened again | the same to the byte | not timed |
| Home after 13 years | played | 19.7 s |
| An ordinary week, a reload, then "Back to the day you left" | `world.json` and `game.json` the same to the byte as on the day he left | not timed |
| A call and a scene up there, a month of space, Undo | `world.json` the same to the byte, call and scene still in it | not timed |

310 random plays (`skip-fuzz.mjs` 160, `stopped-earth-fuzz.mjs` 150), each as one skip and cut up: no differences. The new test `allAtOnce.test.js` does ten years with everything going, in one press, and by the month from a save opened each time.

## Speed

The same work by the old code and the new, on the same container. In the first three the record afterwards was the same to the byte (the old code was given the mend of a company's yearly growth below, so that only speed differed). The fourth is held by the test, not by a comparison with the old code. All were timed before the last joins:

| Case | Before | Now |
|---|---|---|
| A real late game with 118 colonies, 8 months | 24.1 s | 1.1 s |
| Ten years, 40 colonies growing to about 80 | 10.4 s | 4.7 s |
| Everything found, 4 years | 5.2 s | 2.6 s |
| The test's 40 colonies with everything going, ten years | 12.6 s | 3.7 s |

**Not reached:** ten years of the real game with 118 colonies still take about 6.3 s, over the 5 asked for. In the game, ten years with saving and the reports took 8.1 s.

Where it went: the same sums were worked out again for every colony, governor and day. They are now kept while the parts of the record they go by are the same things (`kept.js`). The biggest single cost in a real game was the circle of people, read again for every governor. `allAtOnce.test.js` works every kept sum out anew at each use and compares. **For whoever adds a sum there:** say in its key everything it goes by, or that test fails.

## Two mends that change a result

- **A company's yearly growth** changed on a day no skip stopped at, so one skip and the same skip cut up differed by thousands of pounds. It now counts whole years on one day of the month (`factions.js`, `DAY_OF`).
- **A trading fleet** isn't held as settled while a port or a gate at either end still has its opening day to come (`fleets.js`, `opensYet`). Seed 5124 comes out the same to the penny.

## A call and a scene with somebody who is with him

Played with the Earth stopped, him and one person at a town on Mars, and another left on the Earth.

- **The call works:** ringing, one exchange, hanging up, and it stands in their texts.
- **The scene works:** it opens, one exchange, and it ends and is filed. The AI is told "Where: Town 1, on Mars."
- **Whoever stayed on the Earth is refused** in plain words, for a call and for a scene, and nothing is sent.
- **Mended:** the page of somebody who is with him said they were in Westminster, London. It now says "Town 1, on Mars, with you" (`together.js`, `people/model.js`).

## For the owner to see first: 28 characters to the AI, off

In a text or a call the AI is told where he is, but not that the person it writes as is there too, so they may answer from London. The words, only for somebody who is up there with him:

> Rowan Marsh, who is at Town 1, on Mars**, and you are there with him**; [as today]

28 characters. Built and tested, but **off**: `TOLD.together` in `dials.js`.

## Left

- **The picture in a scene on Mars is a city flat**, with a skyline at the window. It needs a room up there, which is the scene editor's work.
- A night up there is filed without its place when he leaves "Where" empty. Filling it in would put the place in what the AI is later told of that night, so it wasn't done.
- Not tried: a real AI, 1920x1080 this round, a production build and the full suite after the last join.

## For whoever joins it

One new text on screen: `"{place}, with you"`, put together in `people/model.js` and not in the catalogue. No line for the notice is needed beyond the space skip's own; if one is wanted: "Somebody who is up in space with you is shown there on their page."

Checked after joining `space/one-map` `49dcc2cbb`: 446 near tests pass, 0 fail (space, the space pages, People, the phone, scenes, his days).
