# The Saturday list: everything still open

**For whoever goes on from Saturday 2 January 2027.** One list to work through: every request, idea and half-done piece that isn't in the players' test version yet. Made on the night to 1 January from the whole planning chat of 29 to 31 December, all notes, all 84 threads of the Fate worlds project (the idle and closed ones too), the open pull requests and reports, and all branches. State: 31 December 2026, 23:55, London; what is moving that night may be further.

**How to use it**
- Read [MASTER.md](MASTER.md) first: the owner's rules are there. This page says what to do, not how to behave.
- **Take a row, do it, then change the row:** what is new, or "done" with version or pull request. Don't delete rows.
- Work from the top: chapter 1, then 2, then 3. **Chapter 4 is for the owner.** Nobody begins anything from 5 or 6.
- Version 0.0.69 was being put together while this was written. **[ALPHA.md](ALPHA.md), section 11, says what went into it.** Whatever of rows 1.1 to 1.5 isn't there is still to do.
- Short branch names (`sd66se`) stand for `claude/project-thread-…`. Guides lie on the branch named, in `docs/integration/worlds/` unless a folder is given.
- "Behind" counts the commits `try/editor` is ahead. A branch far behind is merged with `try/editor` before anything else.

| Chapter | Rows |
|---|---|
| [1. Ready to join, or nearly](#1-ready-to-join-or-nearly) | 7 |
| [2. Begun](#2-begun) | 45 |
| [3. Approved, not begun](#3-approved-not-begun) | 0 |
| [4. Waits for the owner's answer](#4-waits-for-the-owners-answer) | 0 |
| [5. Ideas for later](#5-ideas-for-later) | 0 |
| [6. Dropped or banked: don't begin](#6-dropped-or-banked-dont-begin) | 0 |
| [All 84 threads, one by one](#all-84-threads-one-by-one) | 84 |

## 1. Ready to join, or nearly
| # | What | How far | Branch or PR | Guide | Next step | Owner still to decide? |
|---|---|---|---|---|---|---|
| 1.1 | The other of two worlds stays in the sky after landing (Alotis 337 IV); dark patches round the sun gone | Finished, waits for Alpha's tests | `worlds/twin-in-the-sky`, PR 418 | the pull request | Test, join. Meant for 0.0.69 | no |
| 1.2 | The Maw only at WR 104 V, always there; jellyfish drift in from far off, once a visit | Built, not joined | `worlds/creatures-from-afar` | `docs/integration/space-age/next/wonders.md` | Test, join. Meant for 0.0.69 | two questions, row in chapter 4; joining doesn't wait for them |
| 1.3 | The ship comes when it is called: C on foot, and a button | Works; joined into `sd66se`, not yet in the game of today | `3cnyvr` | `driving.md` | Take only the call, without the rover, into `try/editor`. Meant for 0.0.69 | no |
| 1.4 | Escape opens a small menu in space, and one's place is kept over Escape and loading | Written and pushed on 31 December (`c9f33ea73`), being tested | `tl3258` | the commit's notes | Finish the tests, pull request, join. Meant for 0.0.69 | no |
| 1.5 | A plain way into the seven older cities: a line on landing, and the button on foot too | Begun late on 31 December; no branch of its own was on GitHub at 23:55 | follows PR 418 | none yet | Look for a new `worlds/…` branch first; if there is none, begin anew. Today the only way in is F, inside the landed ship | no |
| 1.6 | **The Liss inside the real game: trial app 4.** City, eleven islands, homes, prison, clock, fast travel, boats, Ismere, ring, moving ships, shorter clouds, rover, Moon, three planets | Everything named is joined, nothing packed since app 3 | `sd66se` | `liss-into-the-game.md` ("START HERE") | Join the newest `try/editor`, then the portal (row 2.1), then what is ready of rows 2.3 and 2.4; tests, build, play once, pack for Windows. **First job of Saturday** | plays it, then says yes or no |
| 1.7 | The Liss into `try/editor` after that yes | Update notice written. Missing: the build's switch set to `liss` or `1`, notice lines for Moon and rover, pictures of each changed screen, the pull request. The download grows by about 160 MB | `sd66se` | `liss-into-the-game.md` ("Missing before it can go") | Only after the owner's yes to app 4 | yes to app 4 |

## 2. Begun
| # | What | How far | Branch or PR | Guide | Next step | Owner still to decide? |
|---|---|---|---|---|---|---|
| 2.1 | Flying through the Liss' portal: in at one, out at another of their worlds, Ismere first; shut in a war or with a price on one's head | Being built; four commits newer than `sd66se` | `sttnyp` | `liss-system.md` | Finish, film, join into `sd66se` | the toll, row in chapter 4 |
| 2.2 | Low, medium, maximum for the new worlds in the real game's own Settings | The three steps exist on the trial page and as a switch of the build. I found no such choice in the game's Settings by looking at the file names, not by playing | `sd66se` | `made-worlds-next.md` | Check; if missing, add it before the Liss go to players | agreed already |
| 2.3 | **The 27 kinds of empty planets in the new look** | All made and approved. In the game: only TRAPPIST-1 b and d, Groombridge 34 II | `g08fmv` (its files are in `sd66se`) | `empty-planets.md` ("NEXT"), `liss-into-the-game.md` | For each: from space it must look like its ground (`agree.mjs`; only lava does so far), a landing, the time of its shaders, then into `TRIED` in `made/join/which.js`. Three are too heavy: mild, deep blue, dark shores. Rifts, pancakes and pools need the NARROW table | order, row in chapter 4 |
| 2.4 | **The moons of the giants, in seven looks** | Made and approved, not connected | `g08fmv` | `empty-planets.md` | As row 2.3 | no |
| 2.5 | **The Sun's own planets, ten worlds** | Made and approved, not connected. Earth's Moon is | `g08fmv` | `empty-planets.md`, `moon-in-the-game.md` | As row 2.3. Colonies of old saves must stay on firm ground | no |
| 2.6 | **18 special planets without the new look: 5 one-of-a-kind, 13 with a theme** (the glass one, the great swamp and others) | Not made. They keep today's look | `g08fmv` | `empty-planets.md` ("NEXT") | The five first, beginning with Teegarden's Star b (the eye), then the 13. All worlds change in one update, so these hold it up | picture first |
| 2.7 | **The new colony system: walk in, build freely with the mouse, from above or on foot** | Trial works: first town, free building, view from above (V), a page for each colony with 17 kinds tried. In the game: nothing | `f1265l` | `new-colonies.md` (list "Next") | The order of that list. Missing: green places, religion and trade lines on the page, the camp of six, other grounds than the first, real old saves, a building's direction in the save | rows in chapter 4 and in chapter 4 |
| 2.8 | The planet's political map (home worlds first, then worlds with colonies, the rest when opened) | A draft with pictures. On home worlds it doesn't follow what one sees from space yet | `f1265l` | `new-colonies.md` | Make the areas from the planet's real look and let the ground show through the colours. Gas giants have no map yet, dry worlds are coloured edge to edge, area names are dull | direction approved, look at the next picture |
| 2.9 | **The ring defences of the Liss:** cannons wake, warnings, price on one's head, war at the second attack | Built, rules approved (15,000 credits an attack, 60 days). Never joined, never flown by hand | `vqimf0`, `5f3f07a51` (eight commits newer than `sd66se`) | `liss-ring.md` | After the Liss are in the game: merge, watch the files changed on both sides (`fly/scene.js`, `fly/Flight.jsx`, `inPlace.js`, `wanted.js`), play it, pull request with pictures | no |
| 2.10 | The rover on empty worlds | Works, joined into `sd66se`. More vehicles later. The jet's boost on a second press is built and switched off | `3cnyvr` | `driving.md` | Comes with row 1.6. PR 3 is an older rover of another account: compare, take what is better, close it | boost on or off |
| 2.11 | **PR 402: ships travel about the peoples' home worlds** | Works, but nine peoples fly old hand-built ships that were not approved. No ships yet for Ennu, Orrukai, violet Liss and Unlit | `vi8kii`, PR 402 (draft) | `space-traffic.md` | Waits for row 2.12. Decide where the collection of 40 ships (208 MB) belongs | row in chapter 4 |
| 2.12 | Ship designs of the peoples | Saved: Hurn, Liss, green Liss, violet Liss. **Missing: nine peoples.** A first Hurn model is on 402's branch | `try/editor` `docs/design/races/ships/`; `scripts/space-age/traffic/ships/designed/` on `vi8kii` | `docs/design/races/ships/` | Each new design as a pull request with documents only, then the model | the owner makes the designs |
| 2.13 | **PR 328: children take after both parents, any people** | Built. 62 commits behind; needs a full build and all tests | `children/take-after-parents`, PR 328 | the pull request | Merge `try/editor`, test, show it finished | yes to the finished thing |
| 2.14 | **Crimson Edge:** a bald head for the Editor and an NPC with her own hair and jewellery; also Gothic Chainmail | Both of Crimson Edge ready except the colour: the model's coloured texture file never arrived. Same for Gothic Chainmail. Paused until Saturday | `z09wsj` (code that lets a head keep its own hair and earrings; conflicts with `try/editor` in `people/heads.js`, `laying.js`, `people.js`) | `docs/integration/heads/add-a-head.md` | Merge first, then finish by the answer | row in chapter 4 |
| 2.15 | Leaders of 22 republics are called President; an election whose day has passed can be called | Written, 30 December. Missing: tests, notice, pull request | `worlds/life-mends-26` (616 behind) | the commit | Merge `try/editor`, test, pull request. The AI then reads "President of Brazil" | sees that wording |
| 2.16 | Twenty more faces for people in the game (13 men, 7 women) | Written, not finished: near look, small pictures, notice, tests, sheet | `worlds/new-faces-3` (616 behind) | the commit | Finish. New faces only at the end of `heads-list.js`; `BEFORE = 68` never changes | looks at the sheet |
| 2.17 | Freezes at Earth's five space ports | Half mended: one late program is left on getting out | `worlds/ports-no-stops` (611 behind) | `earth-ports.md`, its end | Finish, build, pictures, notice, pull request | no |
| 2.18 | A stop when getting out on worlds with lamps (six programs made anew) | Mend written, not tested | `worlds/worlds-without-stops` (611 behind) | `docs/integration/worlds-without-stops/progress.md` | Test. Perhaps no longer needed where the new look replaces the old | no |
| 2.19 | Clothes on somebody lying down | Coat and blazer mended. A hole is left at the back: dressing gown over trousers, coat over dress | `worlds/clothes-other-builds` (616 behind) | `clothes.md` | Mend the hole, tests, notice, pull request | no |
| 2.20 | A third look at the creatures of the older worlds | Begun and stopped: nothing changed, no branch. Only the first picture of the Rimehorn was judged good | none | `animals.md` | Look at the swamp, the molten world, the lily sea and the red sea | no |
| 2.21 | Wars and fleets played by hand | Script tests fine. Never played: a war to its peace with a year's skip, a fleet battle, each superweapon in a war | `try/editor` | `wars-and-fleets.md` | Play, mend what shows | no |
| 2.22 | Two last checks of the Ouranth's old city (PR 312, joined) | Not done: count the Velune's and green Liss' cities again; compare the pictures of six cities | `try/editor` | `alien-cities-ouranth.md` | Do them, or drop them once the older cities are made anew (row in chapter 4) | no |
| 2.23 | Getting out of the Liss' prison | Quiet way and a written Action are built and in `sd66se`. Nobody has tried it by hand, nor with a real AI. By force or with help: not built | `sd66se` | `city-law.md` | Try it by hand in app 4 | row in chapter 4 |
| 2.24 | Stars and Jupiter looked weak from the Moon | Said by the owner on 30 December; I found no note that it was mended | `sd66se` | `moon-in-the-game.md` | Look at it in app 4's build | no |
| 2.25 | Trains in the Liss' city: one can't leave between two stations, and reflections flicker | Said by the owner on 31 December, 16:02; I found no note that it was mended | `sd66se` | `city-life.md` | Ride one, look, mend | no |
| 2.26 | Small faults in the Liss' city: four spots of 15 cm that let nobody out, two talking spots without a way, a 4 cm slit in the garden flat, four club and two cafe seats out of reach, a spot at Emberheart (-416, -180) | Known, written down | `sd66se` | `city-life.md` ("NEXT", 1 and 4) | Mend while preparing the app if there is time | no |
| 2.27 | The speed of the joined Liss' city in a shoot-out at maximum, on the owner's PC | Walking: 90 to 124 pictures a second in app 3. The shoot-out with all lamps was never measured | `sd66se` | `made-worlds-next.md` ("Next, in this order") | Measure in app 4. 120 is wanted, never under 90 | the owner measures |
| 2.28 | Astra's review of the drawing | Its pages are on a branch; what came of it stands in `made-worlds-next.md`, but WORLDS.md calls it unchecked | `astra/engine-review` | `made-worlds-next.md` | Compare the two once, then strike it off | no |
| 2.29 | Weapons on foot: aim, weight, damage to buildings | The owner's third account builds it; newest push 31 December, 23:06. Its branch holds an older city | `weapons/on-foot` | the branch | Leave it to that account. Joining it with `sd66se` will need care: `made/law/gun.js` | that account asks |
| 2.30 | Better hair and moves for people | The owner's third account | `looks/better-hair`, `looks/better-moves` | `TO-WORLDS.md` of the main team | Leave to it. Known there: hair at the nape of men, bob and sleek hairline | no |
| 2.31 | **PR 4: walk the Berrotur's water terraces** | Another account's draft of 29 December, 3,016 commits behind | `codex/young-towns`, PR 4 | the pull request | Look what is worth keeping, build it anew on the Fate Engine, close it | no |
| 2.32 | **PR 2: commands and traps in CLAUDE.md** | Finished 27 December, never joined; AGENTS.md has grown since | `7nq4ah`, PR 2 | the pull request | Take what is still true, close it | no |

**Reports on GitHub that are still open.** Clear faults are mended without asking.

| # | What | How far | Branch or PR | Guide | Next step | Owner still to decide? |
|---|---|---|---|---|---|---|
| 2.33 | **388:** the browser's tab crashed on both visits to the Naiun's city | Not mended. Seen in Chromium without a graphics card | issue 388 | the issue | **First among the reports.** Find out whether memory runs out | no |
| 2.34 | **389:** a retired adviser, hidden, stops a group from being saved | Not mended | issue 389 | the issue | Mend, test | no |
| 2.35 | **384:** a new contact with a renamed one's old name gets their marriage | Not mended | issue 384 | the issue | Mend, test | no |
| 2.36 | **382:** the Sun's card still shows the income of a colony moved to another star | Not mended | issue 382 | the issue | Mend, test | no |
| 2.37 | **379:** the calendar takes appointments in the past and ticks them off | Not mended | issue 379 | the issue | Mend, test | no |
| 2.38 | **378:** plans further ahead can't be changed or cancelled on the phone's calendar | Not mended | issue 378 | the issue | Mend, test | no |
| 2.39 | **386:** the adviser is told a limit in pounds as US cents | Not mended | issue 386, `src/Game/AI/advisorRequestModes.js` | the issue | A changed word to the AI, so the owner sees it first | yes, row in chapter 4 |
| 2.40 | **367:** the time typed under "At" is lost from weekly plans | Not mended | issue 367 | the issue | The AI's line would then name the time | yes, row in chapter 4 |
| 2.41 | **325:** solar power stays full when a Long Winter hides the star | Not mended | issue 325 | the issue | A change of balance | yes, row in chapter 4 |
| 2.42 | **380:** the star maps stand still for seconds without a graphics card | Not mended. Never seen on a real card | issue 380 | the issue | Together with the older ones of this kind | row in chapter 4 |
| 2.43 | **368:** a route with nothing to send clears the warnings of a colony | Mended by PR 375 in 0.0.61, report still open | issue 368 | the issue | Check once, close | no |
| 2.44 | **73, 219, 238, 248, 250, 257, 260, 287:** very slow without a graphics card | Most were made quicker; none was seen on a real card | the issues | the issues | Try again on the newest version, close what is good | row in chapter 4 |
| 2.45 | **391, 392:** the testers' closing reports; **399:** messages of the main team | Read; every fault in them has an issue of its own | the issues | the issues | Close 391 and 392 when their issues are done. 399 stays | no |

## 3. Approved, not begun
_Being written._

## 4. Waits for the owner's answer
One line each. Where there is a suggestion, it is ours and not the owner's yes. Rules, prices, limits and words for the AI are shown word for word before they go in.

_Being written._

## 5. Ideas for later
_Being written._

## 6. Dropped or banked: don't begin
_Being written._

## Work that isn't on GitHub, or was never tested
@@W

## All 84 threads, one by one
"Closed" threads were read through their notes for whatever they left undone, "idle" and "working" ones through their last reports as well.

_Being written._

