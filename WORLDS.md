**First read [MASTER.md](MASTER.md): what the game is now, what the owner decided, who works on what, and what changed.**

# The new worlds: who has what, and how to go on

**For any Claude that takes over a piece of it, on whatever account.** State of 31 December 2026, 01:45 London time; the first chapter is of 23:50 that day and is the newest. Alpha keeps this page true whenever a stage is finished; what moves faster stands in each branch's own note, named in the table. The present game (`try/editor`, sent versions, open pull requests) is in [ALPHA.md](ALPHA.md), section 11.

## Found while playing trial app 3, 31 December

State of 31 December 2026, 23:50. The owner played the third trial app that evening on a PC with an RTX 3070: the game with the Liss' city in it, branch `sd66se`. Here is everything that came out of it, for whoever goes on. Short branch names stand for `claude/project-thread-…`; guides lie on the branch named, in `docs/integration/worlds/` unless another folder is given.

**Being mended**

| What was found | Where | State |
|---|---|---|
| 59 seconds behind the clouds before the Liss' city, and one stop of 1.6 seconds | `sd66se`, `liss-descent.md` | Most of it is now made during the flight. Expected on that PC: 10 to 15 seconds, a guess until it is measured there |
| "The ground is being made ready" could hang for ever, on every world one lands on | `sd66se`, `liss-descent.md` | Built: begun on the way there, kept through a look at the map, begun again if it fails |
| The Liss' ships stood still and could be flown through, the portal, yard and mirrors too | `worlds/liss-ships-live`, `liss-ring.md` | Built and joined into `sd66se`: fleets cruise, freighters dock and use the portal, all of it is solid |
| Escape, or loading a game, falls back to the map of the Earth, and the player's place is not kept | No branch pushed yet | Being built: a small menu on Escape, and one stays where one was. Cause: the game never writes down that one is in space |
| The Maw (the great creature, not the weapon of that name) popped up anywhere and vanished; the jellyfish appeared from nowhere | `worlds/creatures-from-afar`, `docs/integration/space-age/next/wonders.md` | Built, not joined: the Maw is always at one place, WR 104 V, and nowhere else; the jellyfish drift in from far off, once on a visit |
| The twin world of Alotis 337 IV is large in the sky in flight and gone after landing; dark patches round the sun | `worlds/twin-in-the-sky`, pull request 418 | Ready, waits for Alpha's tests |
| How to get into the seven older cities of the peoples is not plain: today only by F in the landed ship | No branch pushed yet | Follows 418, from the same thread |
| The ship stays where it was left, however far one walks or drives | `3cnyvr`, `driving.md` | Built on the trial page: C on foot or in the rover, and a button. Not in the game |
| The portal of the Liss can only be looked at | `sttnyp`, `liss-system.md` | Being built: one flies in and comes out at another of their worlds, Ismere first, for a small toll. The owner sees the toll before it goes in |

**Done**

| What | Where |
|---|---|
| News boxes go away by themselves and have a ✕; the map stops at the globe on other peoples' home worlds | Version 0.0.68, pull request 415 |
| No new colony in space another people holds, no exception | Version 0.0.68, pull request 414 |
| Vehicles and space suits black from afar, with black dots and a pale glow | Pull request 417, in `try/editor`, goes out with 0.0.69 |

**Decided, to be built from Saturday 2 January**

All of it is described in `new-colonies.md` on `f1265l`, in the order of its list "Next". Nothing of it is in the game.

| What | State |
|---|---|
| How a colony grows, from forty people to twenty million | Approved |
| The town seen from above, building with the mouse | Works in the trial; the owner tried it and it holds |
| Roads and paths, laid by themselves to each door or drawn by the player | To be built first |
| The looks of the buildings: today's kinds, improved, on the Fate Engine | To be built |
| Every parked buggy can be driven | To be built, with the rover's driving from `3cnyvr` |
| A political map for planets, the peoples' home worlds first | A draft is there. It has to follow what one sees of the planet from space |

**Later**

- The older peoples' cities on the ground, made like the city of the Liss.
- Colonies for the peoples themselves.
- Winning a region from a people, by war or by treaty. Today no player can, so the Carina Nebula, in Hurn space, is out of reach in a new game. The plan goes to the owner first.

**Open questions to the owner**

1. Is the Maw dangerous when one comes too close?
2. Does it get a name of its own? A weapon is called the Maw too.

## In short

All planets and all cities of the peoples get a new look and something to do in them, made by one shared builder. The city of the Liss comes first and is far along: one can walk, shop, eat, dance, ride trains, be arrested. All 27 kinds of empty planets are made and the owner likes them. **None of it is in the players' game, and there is no pull request for it.** Parts already run in private builds of the game.

## Rules, before anything else

1. **One update for all worlds.** Never half new and half old. No pull request with new worlds before every world is finished and the owner has said yes.
2. **Picture first,** then the owner's yes, then build. The same for new rules, limits, prices and every word for the game's AI: show the exact words first. So far the new worlds tell the AI nothing.
3. **Never under 90 pictures a second** at the maximum setting on the owner's PC, with crowd, club and shops. The last measure there (30 December, 23:11, the street alone) was 119 to 135. The playable city, recorded there later: 115 to 130, and 87 to 100 in a shoot-out. So make room before adding effects: fewer things drawn (about 750 to 850 now). How: [graphics-advice.md](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/integration/worlds/graphics-advice.md), advice from ChatGPT with our review; its costs are guesses.
4. **The order the owner set:** finish the Liss first. The other peoples' cities follow from there. Agreed on 31 December: one trial street each for the Hurn, the Ordin and the Ouranth may be built beside it ([MASTER.md](MASTER.md), section 3). No whole city without the owner's word.
5. **A big place needs a reason to go there.** And a city must show how far its people have come: these are star travellers.
6. **People stay as they are:** faces, hair, bodies. Only the owner puts an outfit on somebody. Everybody in a club is grown up and dressed.
7. **Where a people lives, nobody flies down:** one docks at the station and is beamed to the city. Empty worlds are still landed on.
8. **What one sees from space, on the way down and on the ground must fit together.** Three pictures side by side prove it.
9. **WebGL stays.** WebGPU was measured and brings nothing certain (see the table).
10. Push after every step to your own branch, half-done work too, and keep your NEXT note true. Never push to `try/editor`, `test-client`, `release` or somebody else's branch. The repository is public: no keys, no private details, no chat quotes, no saves.

## The jobs

Branches are `claude/project-thread-…`; the guides lie in `docs/integration/worlds/` **on that branch**. Read the guide and its NEXT part before the code. "Owns" means: others ask first, or change it in a commit of its own.

| Job | Branch, newest commit | Done | Next | Waits for the owner | Guide | Owns |
|---|---|---|---|---|---|---|
| **The Liss' city and the shared builder** | `7gh6fi`, `489633fea` | Canal street, port, market, garden, council, by night and day, with new towers, ships, street furniture, train and rooms joined in. Low, medium, maximum. Fewer things drawn than before | Half done: floating feet, missing railings, ends of footways. Then speed, before any new effect; then the leaves | A look at the city by day | `made-worlds-next.md`, then `made-worlds.md` | `src/Game/Space/made/` (except the folders below), `beam/`, `scripts/space-age/made-worlds/` |
| **What one can do there, and the page to play it** | `qezx2r`, `a67d6c008` | Weapon, food and clothes shops with buying straight from the display, restaurant, dance club, market, job board, trains, teleporters, map; law and solid walls are in. No freezes | Restaurant and club get new rooms from `mfzfm4`; the newest law from `o6qh1j` | The new weapon shop | `city-life.md` (NEXT at its end) | `made/doings/`, `cityGoods.js`, `scripts/space-age/city-life/` |
| **Walking people** | `ih0guh`, `dc6513b89` | They walk, sit, sell, dance, greet, step aside, flee, are solid. Paused, nothing half done | The other peoples' crowds. **Being made faster by an outside agent on `astra/crowd-speed`: change nothing in these two folders until that has been checked** | Whether the last walks are liked | `crowd-next.md`, `crowd.md` | `made/crowd/`, `scripts/space-age/crowd/` |
| **Insides, train, furniture** | `mfzfm4`, `15a9a1370` | Food, clothes and weapon shop, new train, furnished rooms behind the windows, benches, lamps, signs | Restaurant, then club; passengers and sliding doors for the train; more shops | The new weapon shop | `liss-insides.md` | `made/inside/`, `made/street.js`, `scripts/space-age/made-worlds/inside/` |
| **Law, guards, weapons in hand** | `o6qh1j`, `cf1b24bfb` | Wanted steps, guards, drones, fines, cell, shielded leaders (a very good shot kills one in 20 of 200 simulated tries); shots stop at walls | Playing it by hand; the newest state into the page | Followers for the other peoples; the numbers added (see [names and numbers](worlds/names-to-decide.md)) | `city-law.md` | `made/law/`, `crimes.js`, `highOnes.js` |
| **Ships over the city** | `6gocqz`, `fd0b5056f` | New ships with moorings and true curves; none flies through another. The owner said yes to the look. Joined into the city | Measuring on a real graphics card | Nothing now | `liss-ships.md` | `made/ships.js`, `kitShips.js` |
| **Moons and empty planets** | `g08fmv`, `ecb95c53b` | All 27 kinds, giants' moons, the Sun's worlds true to the real ones, a night for every kind. The look is approved | The one-of-a-kind worlds, one at a time, keeping their land and named sights | Nothing now | `empty-planets.md` | `made/kinds/` |
| **Jumping and driving there** | `3cnyvr`, `346e0d2ff` | Jumps with each world's own pull, solid stones, a rover (the owner likes its look), a page to try it; it steers and brakes better where a world pulls little | Join it to the game with the new worlds | Driving it once more; the boost in the air | `driving.md` | `src/Game/Space/drive/`, `made/tops.js` |
| **All of it inside the real game** | `sd66se`, `9b199eb8e` | The Moon, three planets, and the Liss' city through its station work in a private build, old saves too | The separate Windows app to try it (written, never run); "Fly" to the Liss must go through the station; take in `g08fmv` | Whether rocks over 0.45 m may stop one | `moon-in-the-game.md` | `made/join/` |
| **Target pictures of the peoples' capitals** | `gv4lzi`, all in `try/editor` | All three: Hurn (393), Ordin (394, 395), Ouranth (396), four pictures and a list each, and a page for the three together | One short trial street of each, by the team leads from 2 January ([MASTER.md](MASTER.md), section 3); judged and measured before a whole city | What is new in rules. Settled on 31 December: the main targets are Hurn 4, Ordin 3 and 1, Ouranth 2 and 3. Decided: the Ordin's Hosts have human faces | `docs/design/races/cities/three-capitals.md` first, then each people's page, in `try/editor` | that folder |

**Finished or resting:**
- **WebGPU against WebGL:** `jpdm74`, `9ed33c695`, `scripts/space-age/webgpu-trial/README.md`. Decided: WebGL. It also holds the small Windows app that measures the street.
- **A swarm of hundreds of bugs, on foot:** `ha72os`, `f7aad73d9`, `docs/integration/worlds/bug-swarm.md`. A trial the owner liked. Where it belongs in the game, what winning brings and what losing costs is open: don't build it on.
- **Smoother people:** `paqxgy`. The owner said no: the old faces and hair stay.

## Where to begin

- **To see or go on with the city:** take `qezx2r`. It holds nearly everything of the city's other branches, but at 01:45 not the newest of `7gh6fi` and `o6qh1j`. Merge the newest of the branch you need.
- **To put a world into the game:** take `sd66se`. It clashes with `g08fmv` in `made/spread.js`.
- **For another people's city:** its design page and target pictures first, then "Another people" in `city-life.md`, `crowd-next.md`, `liss-insides.md` and `city-law.md`. A people needs: a world description and a kit of building shapes, places with a `city.js`, shops with a painted sheet, a crowd description with baked bodies, and guards.
- **Outside agents (ChatGPT)** work from three [assignments](https://github.com/HazePURPLEx/open-historia-haze/tree/try/editor/docs/integration/worlds/assignments). Nobody has checked their results yet, so check each claim before acting on it: `astra/crowd-speed` (a cheaper crowd, code, still going), `astra/bug-hunt` (`docs/integration/worlds/findings/bug-hunt.md`), `astra/engine-review` (`findings/engine-review.md`).
- **Two Claudes at once:** one people or one job each, and only files you own. The shared files (`look.js`, `fine.js`, `spread.js`, `kit.js`, `scene.js`) belong to the city's branch.

## Build it and look at it

Node 22, then `npm ci`. Chromium only; `PLAYWRIGHT=<path to playwright's index.js>` if it isn't found.

**Play in the city** (on `qezx2r`; tried on 31 December, builds in a second, opens and gets ready):
```bash
node scripts/space-age/city-life/build.mjs /tmp/city
node -e 'import("./scripts/space-age/city-life/build.mjs").then((m) => m.serve("/tmp/city")).then((s) => console.log(s.url))'
```
Open the address it prints. Serving copies what the page needs out of `public/`, about 76 MB. Without a graphics card it takes about two minutes to get ready and then runs very slowly: that is no fault.

**Pictures without playing** (on `7gh6fi`): `node scripts/space-age/made-worlds/shoot.mjs <folder> <shots.json>`; a shot is described in `made-worlds-next.md`. **Empty planets** (on `g08fmv`): `GRAPHICS=high node scripts/space-age/made-worlds/kinds.mjs <folder> start,near,right,hill p:trappist-1:1`.

**The game with new worlds switched on** (on `sd66se`): `VITE_MADE_WORLDS=1 npx vite build --outDir <folder> --minify false`, about five minutes.

**Before you hand anything on:** `node --test src/Game/Space/made/*.test.js src/Game/Space/made/*/*.test.js`; `lanes.mjs` after moving a building; `stalls.mjs` must say `programs: 0`.

## Lessons that cost hours

- A drawing target with samples and a stencil needs `resolveStencilBuffer: false`. Otherwise Windows copies it back for every picture and the speed halves.
- A see-through, two-sided material needs `forceSinglePass: true`.
- Whatever appears while one walks must be made, compiled and uploaded in `ready()`, behind the loading picture. No new lamps afterwards.
- Lines and patterns are worked out for the size of a point of the screen, or far towers flicker.
- A new shader needs timing in Windows' own compiler before its world goes in: [windows-shaders.md](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/integration/worlds/windows-shaders.md).
- Numbers from a machine without a graphics card only compare with each other.

## What lay outside GitHub, copied here

[worlds/pictures/](worlds/pictures/): what the owner has seen, as the measure for what comes next.

| Picture | What it is |
|---|---|
| ![](worlds/pictures/liss-1-canal-at-night.jpg) | **The standard for every city:** the canal street by night. Also [the shops' side](worlds/pictures/liss-2-shops-on-the-west-bank.jpg), [by day](worlds/pictures/liss-4-canal-by-day.jpg) (not judged yet), [the design that was picked](worlds/pictures/liss-3-design-upright-ring.jpg) |
| ![](worlds/pictures/liss-5-food-shop.jpg) | **The standard for insides.** Also [the clothes shop](worlds/pictures/liss-6-clothes-shop.jpg), [the train](worlds/pictures/liss-7-train.jpg) (yes), [the club](worlds/pictures/liss-9-dance-club.jpg), [plan and small map](worlds/pictures/liss-8-plan-and-minimap.jpg) (yes) |
| ![](worlds/pictures/liss-10-people.jpg) | The people. Also [after a shot](worlds/pictures/liss-11-after-a-shot.jpg), [the city inside the game](worlds/pictures/liss-12-city-inside-the-game.jpg) |
| ![](worlds/pictures/empty-1-red-desert.jpg) | **The level for empty planets** (approved). Also [a world of lava, today and new](worlds/pictures/empty-2-isunos-today-and-new.jpg), [the Sun's worlds](worlds/pictures/empty-3-the-suns-worlds.jpg), [the rover](worlds/pictures/empty-4-rover.jpg) (waits for a yes) |

[worlds/tools/](worlds/tools/README.md): the scripts used to play the new worlds in the built game, which were on no branch.

**Not copied:** saves of test games (none belong in a public repository), films, and the Windows test apps (170 MB each).
