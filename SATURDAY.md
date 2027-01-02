# The Saturday list: everything still open

**For whoever goes on from Saturday 2 January 2027.** One list to work through: every request, idea and half-done piece that isn't in the players' test version yet. Made on the night to 1 January from the whole planning chat of 29 to 31 December, all notes, all 84 threads of the Fate worlds project (the idle and closed ones too), the open pull requests and reports, and all branches. State: midnight, London; what is moving that night may be further.

**How to use it**
- Read [MASTER.md](MASTER.md) first: the owner's rules are there. This page says what to do, not how to behave.
- **Take a row, do it, then change the row:** what is new, or "done" with version or pull request. Don't delete rows.
- **The owner's newest order, [as passed on by the main team](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8284813606) on 1 January, 15:51. It replaces the one of 01:54:** first one new main screen, with Earth and space as one game, one map and one clock (row 3.24). Then the links between the parts of the game (row 3.26). Then rivals and space battles (row 3.25). Debts, the payday and other small money work come last (row 3.27).
- **The main team's plan for the weekend** ([its answer to our handover, 1 January, 16:09](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8285169018)): the main screen has begun; everything else starts on Saturday, and nothing is joined before then. The three trial streets (row 3.7) run as files of their own and are the first thing dropped if time runs short. When trial app 4 (row 1.6) comes, it doesn't say; we advise beside the screen.
- The big pieces above come before everything else. The other rows follow when hands are free, from the top: chapter 1, then 2, then 3; small mends don't hold up a big piece (our reading). **Chapter 4 is for the owner.** Nobody begins anything from 5 or 6.
- **Version 0.0.69 was sent on 1 January at 01:27 with all of rows 1.1 to 1.5.** What went into it: [ALPHA.md](ALPHA.md), section 11.
- Short branch names (`sd66se`) stand for `claude/project-thread-…`. Guides lie on the branch named, in `docs/integration/worlds/` unless a folder is given.
- "Behind" counts the commits `try/editor` is ahead. A branch far behind is merged with `try/editor` before anything else.

| Chapter | Rows |
|---|---|
| [1. Ready to join, or nearly](#1-ready-to-join-or-nearly) | 9 |
| [2. Begun](#2-begun) | 53 |
| [3. Approved, not begun](#3-approved-not-begun) | 33 |
| [4. Waits for the owner's answer](#4-waits-for-the-owners-answer) | 42 |
| [5. Ideas for later](#5-ideas-for-later) | 20 |
| [6. Dropped or banked: don't begin](#6-dropped-or-banked-dont-begin) | 18 |
| [All 84 threads, one by one](#all-84-threads-one-by-one) | 84 |

## 1. Ready to join, or nearly
| # | What | How far | Branch or PR | Guide | Next step | Owner still to decide? |
|---|---|---|---|---|---|---|
| 1.1 | The other of two worlds stays in the sky after landing (Alotis 337 IV); dark patches round the sun gone | **Done: in 0.0.69** (PR 418) | `worlds/twin-in-the-sky`, PR 418 | the pull request | Nothing | no |
| 1.2 | The Maw only at WR 104 V, always there; jellyfish drift in from far off, once a visit | **Done: in 0.0.69** (PR 422) | `worlds/creatures-from-afar` | `docs/integration/space-age/next/wonders.md` | Nothing but the two questions, row 4.2 | two questions, row 4.2; joining doesn't wait for them |
| 1.3 | The ship comes when it is called: C on foot, and a button | **Done: in 0.0.69** (PR 419) | `worlds/call-your-ship`, PR 419; `3cnyvr` | `call-your-ship.md` | With the rover it comes with row 1.6 | no |
| 1.4 | Escape opens a small menu in space, and one's place is kept over Escape and loading | **Done: in 0.0.69** (PR 421) | `tl3258` | the commit's notes | Nothing | no |
| 1.5 | A plain way into the seven older cities: a line on landing, and the button on foot too | **Done: in 0.0.69** (PR 420) | `worlds/way-into-their-cities` | the commit | Nothing | no |
| 1.6 | **The Liss inside the real game: trial app 4.** City, eleven islands, homes, prison, clock, fast travel, boats, Ismere, ring, moving ships, shorter clouds, rover, Moon, three planets | Everything named is joined, nothing packed since app 3 | `sd66se` | `liss-into-the-game.md` ("START HERE") | Join the newest `try/editor`, then the portal (row 2.1), then what is ready of rows 2.3 and 2.4; tests, build, play once, pack for Windows. **The first job for the Liss.** The main screen's flat map waits for it, because both change `zoomView.js` and `SpaceMap.jsx` | plays it, then says yes or no |
| 1.7 | **The Liss built in, but hidden** until the owner says they are ready; players then get all the new worlds in one update (the owner, as passed on by the main team, 1 January, 15:40) | Update notice written. Missing: the build's switch set to `liss` or `1`, notice lines for Moon and rover, pictures of each changed screen, the pull request. The download grows by about 160 MB | `sd66se` | `liss-into-the-game.md` ("Missing before it can go") | **First shut four gaps, or hidden isn't hidden:** what hangs round their worlds, the new ships, the crimes on the Rules & AI page, the update notice. One switch for all: [which files and how](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8285201377), with [one correction](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8285552103). Then a play with the switch off in a save that has met the Liss. Then join them into `try/editor` switched off, after all tests. **Hidden means a player can't find them by any way:** not on the map, in a search, in a job, in the news or through the Advisor. The owner plays them in a trial (row 1.6) before they are shown. For the one update, rows 2.3 to 2.6 are still missing at least. Our reading: rows that say "after the Liss are in the game" may begin once they are joined hidden | when they are shown to players |
| 1.8 | **Parts go anywhere in the Editor:** dragged onto the body, limbs and other parts, one or a pair, nothing in the air where a head or limb is gone | **Done: in 0.0.70** (PR 426) | `claude/project-thread-qea32b`, PR 426 | the pull request | Nothing | no |
| 1.9 | The alien maker, kept for later: documents and pictures only | **Done: in `try/editor`** (PR 425) | `worlds/alien-maker-banked`, PR 425 | `docs/design/alien-maker/` | Nothing | no; nobody builds it before the owner says so, row 6.18 |

## 2. Begun
| # | What | How far | Branch or PR | Guide | Next step | Owner still to decide? |
|---|---|---|---|---|---|---|
| 2.1 | Flying through the Liss' portal: in at one, out at another of their worlds, Ismere first; shut in a war or with a price on one's head | Built and pushed, paused until Saturday; a few commits newer than `sd66se`. A stop of 1.1 to 2.6 seconds at the door without a graphics card | `sttnyp` | `liss-system.md` ("The portal for the player") | Close the hole in the shells, film from the pilot's seat, join into `sd66se` | the toll, row 4.3 |
| 2.2 | Low, medium, maximum for the new worlds in the real game's own Settings | The three steps exist on the trial page and as a switch of the build. I found no such choice in the game's Settings by looking at the file names, not by playing | `sd66se` | `made-worlds-next.md` | Check; if missing, add it before the Liss go to players | agreed already |
| 2.3 | **The 27 kinds of empty planets in the new look** | Connected behind `VITE_MADE_WORLDS=1` on `claude/project-thread-w0timo`, 2 January; waits for joining and the owner's yes | `g08fmv` (its files are in `sd66se`) | `empty-planets.md` ("NEXT"), `liss-into-the-game.md` | For each: from space it must look like its ground (`agree.mjs`; only lava does so far), a landing, the time of its shaders, then into `TRIED` in `made/join/which.js`. Three are too heavy: mild, deep blue, dark shores. Rifts, pancakes and pools need the NARROW table | order, row 4.1 |
| 2.4 | **The moons of the giants, in seven looks** | Connected behind `VITE_MADE_WORLDS=1` on `claude/project-thread-w0timo`, 2 January; waits for joining and the owner's yes | `g08fmv` | `empty-planets.md` | As row 2.3 | no |
| 2.5 | **The Sun's own planets, ten worlds** | Connected behind `VITE_MADE_WORLDS=1` on `claude/project-thread-w0timo`, 2 January; waits for joining and the owner's yes | `g08fmv` | `empty-planets.md`, `moon-in-the-game.md` | As row 2.3. Colonies of old saves must stay on firm ground | no |
| 2.6 | **18 special planets without the new look: 5 one-of-a-kind, 13 with a theme** (the glass one, the great swamp and others) | Drawn; the owner's yes to all the looks, 2 January, 15:50. To connect after the yes: `madeOf` in `ofPlace.js`, see the handoff `docs/integration/worlds/special-planets.md` | `claude/project-thread-dqzh7u`, before it `g08fmv` | `empty-planets.md` ("NEXT") | The five first, beginning with Teegarden's Star b (the eye), then the 13. All worlds change in one update, so these hold it up | picture first |
| 2.7 | **The new colony system: walk in, build freely with the mouse, from above or on foot** | Trial works: first town, free building, view from above (V), a page for each colony with 17 kinds tried. In the game: nothing | `f1265l` | `new-colonies.md` (list "Next") | The order of that list. Missing: green places, religion and trade lines on the page, the camp of six, other grounds than the first, real old saves, a building's direction in the save. **Leave other owners out of the colonies** until stage 3 has settled how owners are recorded (row 3.25; the main team's advice) | rows 4.4 and 4.5 |
| 2.8 | The planet's political map (home worlds first, then worlds with colonies, the rest when opened) | A draft with pictures. On home worlds it doesn't follow what one sees from space yet | `f1265l` | `new-colonies.md` | Make the areas from the planet's real look and let the ground show through the colours. Gas giants have no map yet, dry worlds are coloured edge to edge, area names are dull | direction approved, look at the next picture |
| 2.9 | **The ring defences of the Liss:** cannons wake, warnings, price on one's head, war at the second attack | Built, rules approved (15,000 credits an attack, 60 days). Never joined, never flown by hand | `vqimf0`, `5f3f07a51` (eight commits newer than `sd66se`) | `liss-ring.md` | After the Liss are in the game: merge, watch the files changed on both sides (`fly/scene.js`, `fly/Flight.jsx`, `inPlace.js`, `wanted.js`), play it, pull request with pictures | no |
| 2.10 | The rover on empty worlds | Works, joined into `sd66se`. More vehicles later. The jet's boost on a second press is built and switched off | `3cnyvr` | `driving.md` | Comes with row 1.6. PR 3 is an older rover of another account: compare, take what is better, close it | boost on or off |
| 2.11 | **PR 402: ships travel about the peoples' home worlds** | Works, but nine peoples fly old hand-built ships that were not approved. No ships yet for Ennu, Orrukai, violet Liss and Unlit | `vi8kii`, PR 402 (draft) | `space-traffic.md` | Waits for row 2.12. Decide where the collection of 40 ships (208 MB) belongs | row 4.26 |
| 2.12 | Ship designs of the peoples | Saved: Hurn, Liss, green Liss, violet Liss. **Missing: nine peoples.** A first Hurn model is on 402's branch | `try/editor` `docs/design/races/ships/`; `scripts/space-age/traffic/ships/designed/` on `vi8kii` | `docs/design/races/ships/` | Each new design as a pull request with documents only, then the model | the owner makes the designs |
| 2.13 | **PR 328: children take after both parents, any people** | DONE: in `try/editor` `b06953b73`, 1 January, with the traits | `children/take-after-parents`, PR 328 | the pull request | The owner wants it tested (as passed on by the main team, 1 January, 00:20): merge the newest `try/editor`, full build, all tests. Then show it to the owner, and join only after that | yes to the finished thing |
| 2.14 | **Crimson Edge:** a bald head for the Editor and an NPC with her own hair and jewellery; also Gothic Chainmail | Both of Crimson Edge ready except the colour: the model's coloured texture file never arrived. Same for Gothic Chainmail. Paused until Saturday | `z09wsj` (code that lets a head keep its own hair and earrings; conflicts with `try/editor` in `people/heads.js`, `laying.js`, `people.js`) | `docs/integration/heads/add-a-head.md` | Merge first, then finish by the answer | row 4.7 |
| 2.15 | Leaders of 22 republics are called President; an election whose day has passed can be called | Written, 30 December. Missing: tests, notice, pull request | `worlds/life-mends-26` (616 behind) | the commit | Merge `try/editor`, test, pull request. The AI then reads "President of Brazil" | sees that wording |
| 2.16 | Twenty more faces for people in the game (13 men, 7 women) | Written, not finished: near look, small pictures, notice, tests, sheet | `worlds/new-faces-3` (616 behind) | the commit | Finish. New faces only at the end of `heads-list.js`; `BEFORE = 68` never changes | looks at the sheet |
| 2.17 | Freezes at Earth's five space ports | Half mended: one late program is left on getting out | `worlds/ports-no-stops` (611 behind) | `earth-ports.md`, its end | Finish, build, pictures, notice, pull request | no |
| 2.18 | A stop when getting out on worlds with lamps (six programs made anew) | Mend written, not tested | `worlds/worlds-without-stops` (611 behind) | `docs/integration/worlds-without-stops/progress.md` | Test. Perhaps no longer needed where the new look replaces the old | no |
| 2.19 | Clothes on somebody lying down | Coat and blazer mended. A hole is left at the back: dressing gown over trousers, coat over dress | `worlds/clothes-other-builds` (616 behind) | `clothes.md` | Mend the hole, tests, notice, pull request | no |
| 2.20 | A third look at the creatures of the older worlds | Begun and stopped: nothing changed, no branch. Only the first picture of the Rimehorn was judged good | none | `animals.md` | Look at the swamp, the molten world, the lily sea and the red sea | no |
| 2.21 | Wars and fleets played by hand | Script tests fine. Never played: a war to its peace with a year's skip, a fleet battle, each superweapon in a war | `try/editor` | `wars-and-fleets.md` | Play, mend what shows | no |
| 2.22 | Two last checks of the Ouranth's old city (PR 312, joined) | Not done: count the Velune's and green Liss' cities again; compare the pictures of six cities | `try/editor` | `alien-cities-ouranth.md` | Do them, or drop them once the older cities are made anew (row 3.6) | no |
| 2.23 | Getting out of the Liss' prison | Quiet way and a written Action are built and in `sd66se`. Nobody has tried it by hand, nor with a real AI. By force or with help: not built | `sd66se` | `city-law.md` | Try it by hand in app 4 | row 4.14 |
| 2.24 | Stars and Jupiter looked weak from the Moon | Said by the owner on 30 December; I found no note that it was mended | `sd66se` | `moon-in-the-game.md` | Look at it in app 4's build | no |
| 2.25 | Trains in the Liss' city: one can't leave between two stations, and reflections flicker | Said by the owner on 31 December, 16:02; I found no note that it was mended | `sd66se` | `city-life.md` | Ride one, look, mend | no |
| 2.26 | Small faults in the Liss' city: four spots of 15 cm that let nobody out, two talking spots without a way, a 4 cm slit in the garden flat, four club and two cafe seats out of reach, a spot at Emberheart (-416, -180) | Known, written down | `sd66se` | `city-life.md` ("NEXT", 1 and 4) | Mend while preparing the app if there is time | no |
| 2.27 | The speed of the joined Liss' city in a shoot-out at maximum, on the owner's PC | Walking: 90 to 124 pictures a second in app 3. The shoot-out with all lamps was never measured | `sd66se` | `made-worlds-next.md` ("Next, in this order") | Measure in app 4. 120 is wanted, never under 90 | the owner measures |
| 2.28 | Astra's review of the drawing | Its pages are on a branch; what came of it stands in `made-worlds-next.md`, but WORLDS.md calls it unchecked | `astra/engine-review` | `made-worlds-next.md` | Compare the two once, then strike it off | no |
| 2.29 | Weapons on foot: aim, weight, damage to buildings | The owner's third account builds it; newest push 31 December, 23:06. Its branch holds an older city | `weapons/on-foot` | the branch | Leave it to that account. Joining it with `sd66se` will need care: `made/law/gun.js` | that account asks |
| 2.30 | Better hair and moves for people | The owner's third account | `looks/better-hair`, `looks/better-moves` | `TO-WORLDS.md` of the main team | Leave to it. Known there: hair at the nape of men, bob and sleek hairline | no |
| 2.31 | **PR 4: walk the Berrotur's water terraces** | Another account's draft of 29 December, 3,016 commits behind | `codex/young-towns`, PR 4 | the pull request | Look what is worth keeping, build it anew on the Fate Engine, close it | no |
| 2.32 | **PR 2: commands and traps in CLAUDE.md** | Finished 27 December, never joined; AGENTS.md has grown since | `7nq4ah`, PR 2 | the pull request | **Archived: see row 6.16.** Nothing to do | no |
| 2.33 | **Nine more superweapons flown from their own bridge:** steer the Sunderer, ride the Long Stone, drop the Falling Legion and others | Built 29 December by the main team, never joined and on nobody's list of late; 2,106 commits behind | `claude/project-thread-cjojue` (`f62ed0509`) | `docs/integration/space-weapons/README.md` there | Look whether it still fits with the new superweapons' looks, then merge anew. The commit also mends the Falling Legion landing in the sea: check whether that is in | yes, never shown to the owner |
| 2.34 | **Take control of a fleet at rest at a planet,** not only of one under way | Built 29 December by the main team, never joined; 2,026 behind | `claude/project-thread-7awtm1` (`45b5dbbe9`) | `docs/integration/space-age/next/take-control.md` there | Merge anew, test, pull request | yes, never shown to the owner |
| 2.35 | **"Nothing hidden":** 34 fixed limits as numbers and about 1,100 more of the AI's texts on the Rules & AI page | Built 29 December by the main team, never joined; 2,405 behind | `claude/project-thread-te3449` | `docs/integration/open-rules/nothing-hidden.md` there | **Archived: see row 6.17.** Nothing to do | no, answered |
| 2.36 | The Flagship's side hulls get a bow, ribs and a deck one sees into | Marked "not finished being checked"; two files | `claude/project-thread-cz8r6j` | `scripts/space-age/ship-looks/flagship.py` | Look at it beside today's Flagship; take it or drop it | no |
| 2.37 | **See-through materials drawn twice and set up anew for every picture,** in about 24 files of the present game (glass, hair, ground) | Noted on 30 December, never given to anybody. The same mend cured slow pictures in the Liss' city | `try/editor` (`arms/glass.js`, `ground/scene.js`, `walk/scene.js`, `hair.js`) | `made-worlds-next.md` (traps: `forceSinglePass`) | Mend, pictures of hair and glass before and after, measure | no |
| 2.38 | Two small faults in space: "Take it back", then "Back to your ship" sends the ship to Titania and half a year is gone; a ship "On the ground" of the Moon begins 370 km above it | Played on 2 January: neither happens any more | `try/editor` | [ALPHA.md](ALPHA.md), section 11, end | Try both, mend | no |
| 2.39 | Older reports on the board: B-594 (a year in one press), B-599 (a story's war leaves an event), B-600 (Germany's leader called Prime Minister), B-596 and B-597 (the age check, only ever stricter) | Open since 27 December, nobody has them; some may be mended since | `try/editor` | [BUGS.md](BUGS.md), "Open bugs" | Try each on the newest version | B-586 and B-589 ask the owner something first |

**Reports on GitHub that are still open.** Clear faults are mended without asking.

| # | What | How far | Branch or PR | Guide | Next step | Owner still to decide? |
|---|---|---|---|---|---|---|
| 2.40 | **388:** the browser's tab crashed on both visits to the Naiun's city | Not mended. Seen in Chromium without a graphics card | issue 388 | the issue | **First among the reports.** Find out whether memory runs out | no |
| 2.41 | **389:** a retired adviser, hidden, stops a group from being saved | **Mended, out in 0.0.72** | issue 389 | the issue | Mend, test | no |
| 2.42 | **384:** a new contact with a renamed one's old name gets their marriage | **Mended, out in 0.0.72** | issue 384 | the issue | Mend, test | no |
| 2.43 | **382:** the Sun's card still shows the income of a colony moved to another star | **Mended, out in 0.0.72** | issue 382 | the issue | Mend, test | no |
| 2.44 | **379:** the calendar takes appointments in the past and ticks them off | **Mended, out in 0.0.72** | issue 379 | the issue | Mend, test | no |
| 2.45 | **378:** plans further ahead can't be changed or cancelled on the phone's calendar | **Mended, out in 0.0.72** | issue 378 | the issue | Mend, test | no |
| 2.46 | **386:** the adviser is told a limit in pounds as US cents | Not mended | issue 386, `src/Game/AI/advisorRequestModes.js` | the issue | A changed word to the AI, so the owner sees it first | yes, row 4.11 |
| 2.47 | **367:** the time typed under "At" is lost from weekly plans | Not mended | issue 367 | the issue | The AI's line would then name the time | yes, row 4.11 |
| 2.48 | **325:** solar power stays full when a Long Winter hides the star | Not mended | issue 325 | the issue | A change of balance | yes, row 4.12 |
| 2.49 | **380:** the star maps stand still for seconds without a graphics card | Not mended. Never seen on a real card | issue 380 | the issue | Together with the older ones of this kind | row 4.12 |
| 2.50 | **368:** a route with nothing to send clears the warnings of a colony | Mended by PR 375 in 0.0.61, report still open | issue 368 | the issue | Check once, close | no |
| 2.51 | **73, 219, 238, 248, 250, 257, 260, 287:** very slow without a graphics card | Most were made quicker; none was seen on a real card | the issues | the issues | Try again on the newest version, close what is good | row 4.12 |
| 2.52 | **391, 392:** the testers' closing reports; **399:** messages of the main team | Read; every fault in them has an issue of its own | the issues | the issues | Close 391 and 392 when their issues are done. 399 stays | no |
| 2.53 | **Money promised by a life card is never paid once the AI is on.** Pay £90 for the boiler, turn the AI on, and the £90 promised 30 days later doesn't come: only the game without the AI pays such promises | Not mended. Found in the planning talk and tried with the game's own functions on 1 January | `try/editor`: `src/runtime/lifeCards/deal.js` (`landLifeCards`), `src/Game/AI/gameplay.js` | [issue 399, 1 January, 13:19](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8281890182) | Pay what was promised in every way of playing, also with event cards switched off; deal new cards only as today. Test: a skip of 31 days with the AI on, save, load, one more day: the £90 comes exactly once | no, a clear fault |

## 3. Approved, not begun
| # | What | How far | Branch or PR | Guide | Next step | Owner still to decide? |
|---|---|---|---|---|---|---|
| 3.1 | **Roads and paths in the colony:** a path from each door by itself, roads and paths drawn with the mouse, wide enough for the rover | Finished as trial code, 2 January: `claude/project-thread-gttijh`, `bd345aed8`; the game doesn't load it, waits for the owner's yes | `f1265l` | `new-colonies.md` ("Next") | The first piece of the colonies. Pictures first | free of charge is our suggestion |
| 3.2 | **The looks of eleven kinds of buildings:** today's, improved. Only the greenhouse is finished | Finished as trial code, 2 January: `claude/project-thread-gttijh`, `bd345aed8`; the game doesn't load it, waits for the owner's yes | `f1265l` | `new-colonies.md` | One after another on the Fate Engine | look at each |
| 3.3 | **More shapes of towers,** great domes where there is no air, open streets where there is, towns beside the first past half a million people, night lights seen from space | Finished as trial code, 2 January: `claude/project-thread-gttijh`, `3f07e8b1b`; the game doesn't load it, waits for the owner's look | `f1265l` | `new-colonies.md` | After 3.2 | no |
| 3.4 | **Every parked buggy can be driven** | Finished as trial code, 2 January: `claude/project-thread-gttijh`, `3f07e8b1b`; the game doesn't load it, waits for the owner's look | `f1265l`, driving from `3cnyvr` | `new-colonies.md`, `driving.md` | With the colonies | no |
| 3.5 | **Colonies for every people,** the Liss first, and peoples seen at work in their regions | Rows for them are ready in `made/system/plan.js`, signs on the map already take them. Today only people from Earth have colonies | `sttnyp` | `liss-system.md`, `new-colonies.md` | After the new colony system works, and after stage 3 has settled how owners are recorded (row 3.25) | row 4.6 |
| 3.6 | **The older peoples' cities on the ground,** made like the city of the Liss. Today each is a separate place behind a button | Designs for three | `try/editor` `docs/design/races/cities/` | `three-capitals.md` | After the trial streets | look at each |
| 3.7 | **One trial street each for the Hurn, the Ordin and the Ouranth** | Ordin stands on `claude/project-thread-h3qfo8`, Ouranth on `claude/project-thread-nvq2ja`; Hurn on `claude/project-thread-s7558d`; none joined, all wait for the owner | new, from the newest `sd66se` | MASTER.md, section 3 | 50 to 100 metres each, on the Fate Engine | no; in the main team's plan for the weekend, dropped first if time is short. Row 4.25 doesn't hold them up |
| 3.8 | **60 things of the Liss into their shops,** then the 660 of the other peoples with each city | The things are built, nothing sells or drops them | `items/loot-and-artifacts` | `docs/integration/items/things.md` | After the owner has played the Liss in the game | prices, row 4.27 |
| 3.9 | **Taking the live AI out step by step.** New features work without it from the start | Steps 1 and 2 are in the game: the switch, and fifty cards. Steps 3 to 6 are only proposed | `try/editor` | `play-without-ai.md` | The ten texts, row 4.8 | each step |
| 3.10 | **Stations sell the new weapons and armour;** weapons fired in free flight, against asteroids too | Goods approved with the weapons, the selling was never begun. Prices exist in code (`gear.js`) | `try/editor` | `ship-weapons.md`, `space-trade.md` | Show the price list, then build | prices |
| 3.11 | **The Liss' columns, shopfronts and paving;** towers seen from the street | Two of them were tried and put aside | `sd66se` | `liss-later/`, `city-life.md` | After the Liss are in the game | look at them |
| 3.12 | Life in the Liss' city: fewer people at night, keepers who come and go, passengers on and off trains, thick cloaks for Ismere, warmer far towers at dusk | Nothing | `sd66se` | `city-life.md` ("NEXT", 4), `crowd-next.md` | After the Liss are in the game | no |
| 3.13 | The way back up from the Liss' city as travel; foam that is too broad on flat beaches; the sun moving at dusk | Nothing | `sd66se` | `liss-descent.md`, `liss-planet.md` | After the Liss are in the game | no |
| 3.14 | **32 of the 80 special aliens have no body of their own yet** | List by people in the guide | `try/editor` | `characters.md` | The owner's models first, uploaded to a branch `alien-characters`; the rest from our own heads | sends models |
| 3.15 | Some people in the game are to be redesigned | Asked for on 30 December, can wait. Which ones was never said | none | `characters.md` | Wait for names | says which |
| 3.16 | Outside advice on drawing: plants that shimmer, coloured light thrown back, a measure for each part of a picture | Reviewed, not begun | `try/editor` | `graphics-advice.md` | Only if row 2.27 leaves room | no |
| 3.17 | Walking people for the other peoples' cities | The crowd is made so that a people brings its own bodies | `sd66se` | `crowd-next.md` | With rows 3.7 and 3.6 | no |
| 3.18 | **First look at everything on a real Windows PC and card.** Also never tried: sound by ear, a real AI, Mac and Linux | Every version is tested in Chromium without a graphics card, and its Windows update is checked by machine | `try/editor` | ALPHA.md, section 11 ("Not tested") | List for the owner what to look at in each version | plays |
| 3.19 | 26 tests that have failed for long (22 are language packs) | Known, not from new work | `try/editor` | ALPHA.md, section 5 | Mend or retire them on a quiet day | no |
| 3.20 | Small faults of people: lids too pale on dark skin, lines on sleeves in a hug, spikes through hair, two lying face to face overlap, Signe's ear, men on benches blink together, two women stand before the camera in a talk | Written down by closed threads, nobody has them | `try/editor` | `human-look.md`, `faults.md` | Take them together once | no |
| 3.21 | Small faults of play: a new game under an old name changes the older game's face; a leading identity loses its office's name when renamed; the end of a world seen from the ship is slow; a greened world keeps its old words; LOG vanished once, cause never proven | Written down, nobody has them | `try/editor` | `faults.md`, the guides | Take the shared face list first | no |
| 3.22 | Small faults of the older worlds: about 4 seconds of making for an ordinary planet and 6.5 for a human town in Windows' compiler, stones that change every 10 km, coral that looks cut out from afar, a white field at the hot springs, speckles on the sea world, the green Liss' landing in snow | Written down, nobody has them | `try/editor` | `home-worlds.md`, `windows-shaders.md`, `sea-world.md` | Look first which the new look takes away | no |
| 3.23 | More ordinary figures for the crowds of the Hurn and the Ordin: today there are only a few finished models, and rows of one figure were turned down | Noted 31 December, perhaps never told to the owner | `sd66se` | `crowd-next.md` | Ask the owner for a few plain models each, before the streets of row 3.7 get people | sends models |
| 3.24 | **First: one new main screen.** Earth and space as one game, one map, one clock; the star map looks straight down | **Begun by the main team:** `claude/project-thread-u97pqj`. The strip, one clock, both purses, home first, and Ships with Fleets stand (by its own word, 16:26) | new, from `try/editor`; brief in PR 424 (documents only) | [main-screen.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8-design/docs/design/whole-game/main-screen.md); advice for a new player's first week: [FIRST-WEEK.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8/FIRST-WEEK.md) | Before further pages: rows 3.28 and 3.29. [Test for finding one's way back, ten steps](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8286288250). Build after drawings 4 to 6, but cleaner than they are. How it is meant to be built: [issue 399, 15:51](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8284813606). New files in `src/Game/GameUI/main/`, few changes in `GameUI/time.jsx`. `SpaceMap.jsx` and `zoom/zoomView.js` stay untouched until the Liss are in (row 1.7). **Don't build it on top of the old game:** rows 3.28 to 3.33 say what lies underneath; 3.28 and 3.29 belong to its first step | answered on 1 January, 15:57: yes for now to drawings 4 to 6 as the direction, but cleaner |
| 3.25 | **Third: rivals and space battles,** with owners in space: nations, companies and people who own things there. After rows 3.24 and 3.26 | Brief for the owners in ten pieces, in PR 424. The plan for combat isn't on GitHub yet | new, from `try/editor` | [owners-in-space.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8-design/docs/design/space/owners-in-space.md) | For the owners, a small trial build the owner plays first; nothing more is built before that. For combat, wait for its plan | plays the trial, then says yes or no |
| 3.26 | **Second: the links between the parts of the game,** so that what one does on Earth shows in space and the other way round. After row 3.24 | [The order is settled between the teams](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8285169018), nothing built | new, from `try/editor` | [issue 399, 15:51](https://github.com/HazePURPLEx/open-historia-haze/issues/399#issuecomment-8284813606) | 1. Send a ship, or go oneself: the card says which takes one away from home. 2. From a place on the map to the missing discovery and back. 3. What one brings down shows on the vote. 4. Money from a trip and the trip lead to each other. Later: work on Earth for a launch, friends as crew | yes to the two later ones, as they change the rules |
| 3.27 | **Last: the small money work.** Unpaid bills stay owed, a payday, the small cards of daily life also with the AI on (one a week at most, nothing new told to the AI) | All three have the owner's yes, as passed on by the main team, 1 January, 15:40. Nothing built | new, from `try/editor` | [PAYDAY.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8/PAYDAY.md), [THE-MONTH.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8/THE-MONTH.md), [FIRST-WEEK.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8/FIRST-WEEK.md) | After everything above. Row 2.53 belongs to it | no |
| 3.28 | **Old game underneath: the old world map runs under every game,** hidden, and the game can't open without it. If it fails, space stops too | Found 1 January, played and broken on purpose. Nothing built | new, with row 3.24 | [OLD-GAME.md](OLD-GAME.md), 1 | First step of row 3.24. Move what hangs on it out first (places and regions, the signal "loaded", strikes, plots), then start it only when needed. An error guard for each page | no |
| 3.29 | **Old game underneath: one missing file or entry in a save brings the old map or a country game back,** and nothing is said | Found 1 January, four cases seen. Nothing built | new, with row 3.24 | [OLD-GAME.md](OLD-GAME.md), 2 | No fall back to the old map. Try again, put the entry back, or say plainly what is wrong. Test the four cases | no |
| 3.30 | **Old game underneath: time and events live in the old screen,** and launches, unread events, coming home and strikes still close space and show the Earth | Found 1 January, mostly read | new, with row 3.24 | [OLD-GAME.md](OLD-GAME.md), 3 | One screen that moves its view. Keep the clock and the skips in `time.jsx`. After the Liss are in, because both change `SpaceMap.jsx` and `time.jsx` | no |
| 3.31 | **Old game underneath: the AI is told in places that this is a strategy game about a country,** worst when it plans a project | **Joined, 2 January,** goes out in 0.0.75 | new, from `try/editor` | [OLD-GAME.md](OLD-GAME.md), 4 | The new words are written, old beside new: [AI-WORDS.md](AI-WORDS.md). **The owner's yes to all of them: 1 January, 16:28.** Project plans first. **A plain fault to mend with it:** a person's projects are paid from his own money, in his money, but the AI is told that nothing is paid and to count in dollars (`projectMeansText` in `AI/gameplay.js`) | no, answered in row 4.42 |
| 3.32 | **Old game underneath: a newly made scenario begins as "Modern Day" with the United States;** so do the website and Android versions | Found 1 January; the first played, the second read | new, from `try/editor` | [OLD-GAME.md](OLD-GAME.md), 5 | New worlds begin from Fate's map with one person. Drop the old map's files only after row 3.28 | no |
| 3.33 | Old game underneath: a country leader's buttons in a person's life (Diplomatic draft, Public statement, Switch country) | Found 1 January, played | new, with row 3.24 | [OLD-GAME.md](OLD-GAME.md), 6 | Leave them out of the new screen's pictures and let the owner judge those | sees the picture |

## 4. Waits for the owner's answer
One line each. Where there is a suggestion, it is ours and not the owner's yes. Rules, prices, limits and words for the AI are shown word for word before they go in.

| # | Question | Our suggestion, or what holds until then | Where |
|---|---|---|---|
| 4.1 | From Saturday: first the 27 kinds of planets and moons, or first the colonies? | Planets and moons: the designs exist, most to see for the least work | rows 2.3, 2.7 |
| 4.2 | Is the Maw dangerous when one comes too close? Does it get a name of its own, since a weapon is called the Maw too? | Until then it does nothing and keeps its name | row 1.2 |
| 4.3 | What does the portal cost, who may pass, and may the player build a Star Gate of their own? | 25 credits is our proposal; shut in war or with a price on one's head (agreed) | row 2.1 |
| 4.4 | Is it right that one real town is built by hand, while a list of all colonies has "Build what they need most" and Automatic? | This is our way to join the old and the new system | row 2.7 |
| 4.5 | What do buildings cost in the new colonies, and which words does the AI get about them? | Today's prices until then, no new words | row 2.7 |
| 4.6 | How often do other peoples found colonies, and are empty planets round a people's star closed for good? | No number yet | row 3.5 |
| 4.7 | May Crimson Edge get colours made by us, as the texture file never came? The same for Gothic Chainmail | Nothing with guessed colours goes in before that yes | row 2.14 |
| 4.8 | Ten texts and talks for playing without AI: do you like the tone; two texts a week and one talk a month; text 9 (the mother's phone) as it is; should number 10 be colder? | Written and waiting to be read; next step of the way without AI | row 3.9 |
| 4.9 | Are scenes and talks closed for good without AI, or do they get written ones? | Closed until then | row 3.9 |
| 4.10 | May the AI hand out any sum of money, or is there a limit for each job and course? | No limit today | `earth-life.md` |
| 4.11 | May the AI be told a plan's time (367) and pounds as pounds (386)? | Yes from us: both are plain corrections | rows 2.47, 2.46 |
| 4.12 | Shall a Long Winter dim solar power (325)? May the eleven "very slow without a graphics card" reports be closed once checked? | Yes to both from us | rows 2.48, 2.51, 2.49 |
| 4.13 | Do the homes in the Liss' city stay at 100,000, 350,000 and 1,000,000? May they be sold again, are there running costs, do they stand on one's sheet, can one "live here"? | The prices are in; no costs, no resale | `liss-homes.md` |
| 4.14 | Prison of the Liss: 50,000 credits after an escape, weapons back only after the full term? The same for other peoples, and which punishments? | Built that way for the Liss | `city-law.md` |
| 4.15 | Crime as a whole, with punishments and hidden identities: a bigger design, wanted or not? | Nothing begun | `city-law.md` |
| 4.16 | Who follows a First Light who dies: Ondrielle for now; Nerisse or Saelith? Do other peoples get followers too? | Ondrielle | `city-law.md` |
| 4.17 | Do the Liss fire beams everywhere or only at home? | Everywhere, as built | `liss-beams.md` |
| 4.18 | Shall a stretch of the ring be walked on foot? | Not built | `liss-ring.md` |
| 4.19 | Which of the Liss' 14 shops matter first? | All sell simple goods today | `city-life.md` |
| 4.20 | What does one do on the islands? Rose hunt or medicine, charts at the Ivory Teeth, a journey at the Twin Veils, salts and a workers' dispute at Neritha, contracts or smuggling at Oravel. And isn't Neritha too close to the name Naerith? | Only proposed; the islands can be walked | `liss-planet.md`, `liss-neritha-oravel.md` |
| 4.21 | Do the Liss dress in a mix, or all in flowing clothes? | A mix, as built | `crowd.md` |
| 4.22 | Are the Liss' boats free for everybody? | Free | `liss-boats.md` |
| 4.23 | Names in the Liss' system: the Sunflowers, the Nacre Yard, Ismere, the Drifting Bells; and Calal IV as an ice world with a town below? | Used that way, picked by us | `liss-system.md` |
| 4.24 | The battle against the bugs: where, how one wins, what one loses, what the AI hears? | A trial only | `ha72os`, `bug-swarm.md` |
| 4.25 | The three capitals: does a Hurn's mark stay for ever, may the player swear an oath and fight duels? How many Hosts do the Ordin show, and how soon do all know a thing? How many Ouranth are awake, does the gate open, who goes between? | Trial streets need none of these | `docs/design/races/cities/` |
| 4.26 | Ships at home worlds: may patrols stop and fine, may one trade with or attack them, are there fewer in war, do young worlds have some? | They only fly today | row 2.11 |
| 4.27 | The 720 things: where are they found, at what price, do heat and cold matter, what does the AI hear? | They may be used for shops and markets; nothing else yet | row 3.8 |
| 4.28 | 156 of 179 countries have no election day in the game. Shall they get one? | They vote only when the story says so | `earth-life.md` |
| 4.29 | Are the gains right: two points a job, one a course, five a year of study? Shares pay dividends out of nothing, about £6.4 million a quarter for the richest | Left as it is | `earth-life.md` |
| 4.30 | Ministers stay those of 2016, Edmund is always 62 and Julian 54. Shall they age and change? | Left as it is | `earth-life.md` |
| 4.31 | Shall the AI know the face and hair the player chose? | It doesn't | row 3.21 |
| 4.32 | A fight below 20 pictures a second runs in slow motion. Keep it? | Yes from us, else ships jump | `space-combat.md` |
| 4.33 | May the news say "your own ship is the first at…" when a pirate was there before? | Wording open | `faults.md` |
| 4.34 | Stones higher than 45 cm stop one on foot. Right? | Built | `animals.md` |
| 4.35 | Is Achernar's look right, and do vehicles need prices and a second kind? | Joined as it is | `suns.md`, `vehicles.md` |
| 4.36 | The order of work on Earth's life: people who remember next, then places? | Proposed; events of a life are done | `earth-life.md` |
| 4.37 | When does the version for all players go out? | After the owner's own try. Notes for it are drafted. Running games of the old version can't go on in it | ALPHA.md |
| 4.38 | Two finished pieces of the main team of 29 December were never shown: nine superweapons flown by hand, and taking over a resting fleet. Wanted? (The third, "Nothing hidden" on the rules page, is answered: archived, row 6.17) | We'd take both | rows 2.33, 2.34 |
| 4.39 | Older: are army units made as The Emperor paid from one's own bank, and do elections go on in an occupied capital? | As it is today | [BUGS.md](BUGS.md), B-586, B-589 |
| 4.40 | What happens to somebody who flies down to a peopled world all the same: a call, warning shots, then damage and pushed back? | Built that way for the ring of the Liss (row 2.9); other peoples open | `liss-ring.md` |
| 4.41 | From the planning talk on issue 399, three are left: is the Solar System seen straight down too; what happens when somebody lands on ground another holds; may the player fight one of the great peoples? (Answered on 1 January: the Liss hidden, row 1.7; bills and payday, row 3.27) | The page has a suggestion for each. Nothing waits for them | [FOR-THE-OWNER.md](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-a4h0n8/FOR-THE-OWNER.md) |
| 4.42 | May the AI be told everywhere that this is one person's life, and no longer a strategy game about a country? | Yes, project plans first. **Answered on 1 January, 16:28: yes, all of the words in [AI-WORDS.md](AI-WORDS.md)** | row 3.31, [OLD-GAME.md](OLD-GAME.md), 4 |

## 5. Ideas for later
| # | Idea | What is known | Where |
|---|---|---|---|
| 5.1 | **Winning a region from a people, by war or by treaty.** No player can today | The Carina Nebula lies in Hurn space, so its bonus is out of reach in a new game. **The Crab Nebula gives the same bonus** and can be reached. The plan goes to the owner first | WORLDS.md |
| 5.2 | More kinds of vehicles, boats and jets beside the rover | The driving is made so that others can be added | `driving.md` |
| 5.3 | A second city of the Liss, and many cities for each people from the same kit by a seed | The kit is there | `made-worlds-next.md` |
| 5.4 | A vote in the Liss' council, Ilvane's court, Caelor's story | The hall of the seven stands | `city-life.md` |
| 5.5 | More cards for a life without AI (about 150 in all), the opening texts and new people without AI, leaders and space without AI | Fifty cards are in | `play-without-ai.md` |
| 5.6 | A first aim in life, and comparing one's business with others | Points 7 and 8 of the list for Earth | `earth-life.md` |
| 5.7 | A woman as the player | Later, in scenarios of their own | `docs/design/` |
| 5.8 | The game on a store | Asked about once, nothing decided. Open first: the licence of Open Historia (AGPL), what stores allow of live AI, rights to models, sounds, map and brands | here |
| 5.9 | A rocky world with the ruins of a dead people | Offered, no answer | `empty-planets.md` |
| 5.10 | **The tail of a giant planet can't be seen from the ground** | Seen from space only | `empty-planets.md` |
| 5.11 | A siege of a whole world | Doesn't exist in the game | `wars-and-fleets.md` |
| 5.12 | A bigger part for mechanics in space, and more to improve on Earth | Wishes without a plan | `earth-life.md` |
| 5.13 | Models of the owner without a place yet: basalt and others, ships for peoples to come | Kept, not used | `docs/design/races/` |
| 5.14 | Home worlds of the 28 young peoples | Two are made (Berrotur, Hrogarn) | `home-worlds.md` |
| 5.15 | Play on a phone | Flight has no touch controls; people's names and windows were made to fit. No phone work for now | MASTER.md |
| 5.16 | Real dangers on hostile planets: heat, acid rain, storms, cold nights wear the suit down | Offered 30 December, no answer | `empty-planets.md` |
| 5.17 | Weapons on foot of each people's own kind; lamps and reflections from a second set of effects | After the third account's work | `docs/design/races/` |
| 5.18 | The player swears an oath to a Hurn house, and all Hurn know whether it is kept; the Ordin's city that remembers; the Ouranth's trades that last fifteen years | In the designs of the three capitals; rules to the owner first | `docs/design/races/cities/` |
| 5.19 | The Editor's ideas on the board (open it from a person's page, describe a person from their card), and a first try at it | Never begun, or begun on 26 December and left (`editor/as-described`) | [BOARD.md](BOARD.md), section 3 |
| 5.20 | Older pieces with files that aren't in the game: `design-layer` (influence map), `mods`, `feature/animation-maker`, `feature/people-begun` | From before 27 December, the main team's. Most `plan/…` branches are only the papers of what was built since | the branches |

## 6. Dropped or banked: don't begin
| # | What | Why | Where it is kept |
|---|---|---|---|
| 6.1 | London and the opening scene | **Banked for the future.** The game starts on 1 January 2016 as before | `docs/design/opening-scene/` in `try/editor`; `5zzemz`, `x0y6nq`, `worlds/london` (PR 52), `worlds/opening-scene` |
| 6.2 | Flying down to Earth, other great cities, skylines | One picks a space port from a list | `worlds/earth-skylines` |
| 6.3 | The version for all players (`release`) | Waits for the owner's word, row 4.37 | `release` |
| 6.4 | WebGPU | Measured, brings nothing certain | `jpdm74` |
| 6.5 | Smoother people | Tried; no gain worth it | `paqxgy` |
| 6.6 | Playing as a country, "Modern Day" | Not part of this game | `worlds/country-game`, `-desks`, `-more` |
| 6.7 | Eight fixed building places and six-sided tiles in colonies | Replaced by free building | `new-colonies.md` |
| 6.8 | Colonies on other peoples' home worlds or in their space | Closed by rule, no exception; old saves keep theirs | PR 387, 414 |
| 6.9 | Carrying old saves over to credits, saves from before December's big update | Not wanted | ALPHA.md |
| 6.10 | A second bar in the cities; the houses of sleepers and the human village in the steel claw | Turned down | `cities/ordin.md` |
| 6.11 | Ships shaped like sea animals; ships made from the owner's models for today's peoples | Turned down, or kept for peoples to come | `docs/design/races/ships/` |
| 6.12 | Crimson Heart Citadel | Never used: too close to another game | here |
| 6.13 | The game's global rules | The owner reworks them; nobody edits them in code | here |
| 6.14 | Old and stray branches: `fly-pr`, `worlds/space-combat-with-mends`, `people/…`, `worlds/fix-…`, `worlds/life-mends-2` to `-20` and others | Joined by hand or replaced; GitHub shows them as ahead all the same | ALPHA.md, section 11 |
| 6.15 | Another game engine, or a new way of drawing everything | Not worth it; the Fate Engine is the way | `graphics-advice.md` |
| 6.16 | Notes for AIs in CLAUDE.md (was row 2.32) | Archived by the owner, as passed on by the main team, 1 January. The branch stays, nobody works on it; the pull request may be closed unmerged | `7nq4ah`, PR 2 |
| 6.17 | "Nothing hidden", the longer Rules & AI page (was row 2.35) | Archived by the owner, as passed on by the main team, 1 January. The branch stays, nobody works on it | `te3449` |
| 6.18 | The alien maker (free bodies, parts dragged on) | Banked by the owner, 1 January | `docs/design/alien-maker/` (PR 425) |

## Work that isn't on GitHub, or was never tested
**Only outside GitHub**
- The owner's approved pictures, films and trial pages, the drafts of the ten texts (row 4.8), the release notes (row 4.37) and some tools lie in the project's own files, not in this repository. The texts are needed for row 3.9: ask the owner for them, or wait until the Fate worlds project is back on 6 January.
- The third look at the creatures (row 2.20) left one small test patch there and no branch.
- Crimson Edge's two finished models and their scripts (row 2.14) are there too; only the game's code is on `z09wsj`.
- Every other piece named above was found on GitHub at 23:59 on 31 December. What a computer held that wasn't pushed can't be seen from here; the threads were told to push before they stopped.

**What was compared:** every branch but the test and backup ones was looked at. Of the 482 of the Fate worlds project and its helpers, 184 have commits `try/editor` lacks; whatever of those holds files or work the game doesn't have is a row above. The rest was joined by hand or in one piece, so GitHub shows it as ahead. The older 516 were only checked for files the game doesn't have.

**Never tested, for everything here:** phones, Android, Mac, Linux, sounds by ear, and a real AI in the new worlds. Most was never seen on a real graphics card, but for what the owner played.

## All 84 threads, one by one
"Closed" threads were read through their notes for whatever they left undone, "idle" and "working" ones through their last reports as well.

| # | Thread | State on 31 December | Looked at | Its rows |
|---|---|---|---|---|
| 1 | Create a master document for leads | working | yes | this list, MASTER.md |
| 2 | Fix bugs reported on GitHub | working | yes | 1.1, 1.5, 2.40 to 2.52 |
| 3 | Stop Escape jumping to Earth map | working | yes | 1.4 |
| 4 | Design the Liss solar system | paused until Saturday | yes | 2.1, 3.5, 4.3, 4.23 |
| 5 | Take over as Alpha for Fate | working | yes | joins chapter 1; 3.19, 2.38, 4.37 |
| 6 | Test a new moon inside the game | paused until Saturday | yes | 1.6, 1.7, 2.2, 2.24, 3.13 |
| 7 | Add new heads to the Editor | paused until Saturday | yes | 2.14, 4.7 |
| 8 | Jump and drive on empty planets | paused, its part is with Alpha | yes | 1.3, 2.10, 3.4, 5.2 |
| 9 | Fill space with living ship traffic | working | yes | 1.2, 2.11, 2.12, 4.26 |
| 10 | Rethink the zoom-in colony system | **idle** | yes | 2.7, 2.8, 3.1, 3.2, 3.3, 4.4, 4.5 |
| 11 | Remove AI calls from Earth phase | **idle** | yes | 3.9, 4.8, 4.9, 5.5 |
| 12 | Give the Liss city a purpose | **idle** | yes | 2.26, 3.11, 3.12, 4.19, 5.4. Its own work is all joined in `sd66se` |
| 13 | Rebuild the Liss ring and defences | **idle** | yes | 2.9, 4.18, 4.40 |
| 14 | Try a new look for worlds | **idle** | yes | 2.27, 2.37, 3.13, 5.3. Its own work is all joined in `sd66se` |
| 15 | Make cities react to your crimes | **idle** | yes | 2.23, 4.14, 4.15, 4.16 |
| 16 | Fill cities with walking people | **idle** | yes | 3.17, 3.23. Nothing half done, last mend is in `sd66se` |
| 17 | Convert moons and empty planets | **idle** | yes | 2.3, 2.4, 2.5, 2.6, 5.10, 5.16 |
| 18 | Try a bug swarm battle on foot | **idle** | yes | 4.24. Trial finished, nothing to do before the answer |
| 19 | Build the Ouranth's city | **idle** | yes | 2.22, 3.6. May be closed after that |
| 20 | Play version 0.0.30 for faults | **idle** | yes | 2.15, 4.28 |
| 21 | Create new beautiful faces | **idle** | yes | 2.16 |
| 22 | Build Earth's cities and streets | **idle** | yes | 2.17, 6.2 |
| 23 | Bring alien creatures to life | **idle** | yes | 2.20, 4.34 |
| 24 | Fit new clothes to our bodies | **idle** | yes | 2.19 |
| 25 | Create the glass world | **idle** | yes | 2.18, 2.6 |
| 26 | Fix bugs in wars and fleets | **idle** | yes | 2.21, 5.11 |
| 27 | Add fish and birds to Liss world | closed | yes | nothing left; joined in `sd66se`. The bloom's quick fold beside a boat was only calculated: look in 1.6 |
| 28 | Stop colonies on alien home worlds | closed | yes | 6.8, 5.1 |
| 29 | Rebuild London's walk from flat to street | closed | yes | 6.1 |
| 30 | Create London for the opening scene | closed | yes | 6.1 |
| 31 | Add the blonde woman's head | closed | yes | nothing left |
| 32 | Add the ponytail woman's head | closed | yes | 3.20 (an ear) |
| 33 | Fix crash flying to Liss world | closed | yes | 3.18 |
| 34 | Save nation city designs on GitHub | closed | yes | 3.7, 4.25 |
| 35 | Redesign ships over Liss city | closed | yes | nothing left; joined in `sd66se` |
| 36 | Build the wild islands of the Liss | closed | yes | 4.20 |
| 37 | Build four more Liss towns | closed | yes | 4.20, 2.26 |
| 38 | Drive the Liss boats anywhere | closed | yes | 4.22 |
| 39 | Fill the Liss buildings with detail | closed | yes | 2.26, 2.25 |
| 40 | Build the Liss planet and its islands | closed | yes | 4.20, 3.13 |
| 41 | Build homes to buy in Liss city | closed | yes | 4.13, 2.26 |
| 42 | Choose your character at the start | closed | yes | 3.21, 4.31, 5.7 |
| 43 | Travel and mark places on the map | closed | yes | nothing left |
| 44 | Mark capitals on the space map | closed | yes | nothing left; 3.5 uses its signs |
| 45 | Test WebGPU for the new worlds | closed | yes | 6.4 |
| 46 | Try a smoother, Sims-like character | closed | yes | 6.5 |
| 47 | Mine ores in space | closed | yes | 3.18 (selling ore, a full hold) |
| 48 | Fix freezes and slow parts | closed | yes | 2.51, 3.22 |
| 49 | Fix bugs in flying and space | closed | yes | 2.38, 5.15 |
| 50 | Make the suns look real | closed | yes | 4.35 |
| 51 | Build the aliens' home worlds | closed | yes | 3.6, 3.22, 5.14 |
| 52 | Make space battles look real | closed | yes | 4.32 |
| 53 | Speed up the whole game | closed | yes | 2.37, 3.21 |
| 54 | Speed up flying and space battles | closed | yes | 3.21, 4.32 |
| 55 | Buy and sell at space stations | closed | yes | 3.10 |
| 56 | Add new spaceship weapons | closed | yes | 3.10 |
| 57 | Hunt bugs in space fights | closed | yes | 4.32, 4.33 |
| 58 | Improve the scenes | closed | yes | 3.20 |
| 59 | Redesign the space map's cards | closed | yes | nothing left |
| 60 | Make ordinary planets less bland | closed | yes | 3.22; replaced by 2.3 |
| 61 | Make pirates drop loot | closed | yes | 3.10, 3.8 |
| 62 | Make a testing scenario for Fate | closed | yes | nothing left |
| 63 | Make space combat better | closed | yes | 4.32 |
| 64 | Make the spaceships look real | closed | yes | 2.36, 4.35 |
| 65 | Improve life on Earth | closed | yes | 4.29, 4.28, 4.30, 4.36, 5.6 |
| 66 | Make Earth's warfronts better and easier | closed | yes | 2.21 |
| 67 | Fix bugs in people and Editor | closed | yes | 3.20, 2.30 |
| 68 | Explain the Claude usage screenshot | closed | yes | not about the game |
| 69 | Improve the game's AI | closed | yes | 4.11, 4.10 |
| 70 | Give the custom NPCs families | closed | yes | nothing left; children: 2.13 |
| 71 | Mix ears, horns and skin | closed | yes | 3.20 |
| 72 | Add the Nordic woman's head | closed | yes | nothing left |
| 73 | Make special characters from models | closed | yes | 3.14, 3.15 |
| 74 | Pick ships next to Actions | closed | yes | 2.38 |
| 75 | Give humans their own look | closed | yes | 3.20 |
| 76 | Build the Ordin's city | closed | yes | 3.6, 3.22 |
| 77 | Give a sea world real life | closed | yes | 3.22 |
| 78 | Build homes for other alien peoples | closed | yes | 3.6 |
| 79 | Build the Hurn's city | closed | yes | 3.6, 3.7 |
| 80 | Design six new superweapons | closed | yes | 2.33 |
| 81 | Add the curly-haired woman's head | closed | yes | nothing left |
| 82 | Give three worlds their themes | closed | yes | 3.22 |
| 83 | Improve how superweapons strike | closed | yes | 2.33 |
| 84 | Add the silver-haired man's head | closed | yes | nothing left |

