# The new worlds: who has what, and how to go on

**For any Claude that takes over a piece of it, on whatever account.** State of 31 December 2026, 00:22 London time. Alpha keeps this page true whenever a stage is finished; what moves faster stands in each branch's own note, named in the table. The present game (`try/editor`, sent versions, open pull requests) is in [ALPHA.md](ALPHA.md), section 11.

## In short

All planets and all cities of the peoples get a new look and something to do in them, made by one shared builder. The city of the Liss comes first and is far along: one can walk, shop, eat, dance, ride trains, be arrested. All 27 kinds of empty planets are made and the owner likes them. **None of it is in the players' game, and there is no pull request for it.** Parts already run in private builds of the game.

## Rules, before anything else

1. **One update for all worlds.** Never half new and half old. No pull request with new worlds before every world is finished and the owner has said yes.
2. **Picture first,** then the owner's yes, then build. The same for new rules, limits, prices and every word for the game's AI: show the exact words first. So far the new worlds tell the AI nothing.
3. **Never under 90 pictures a second** at the maximum setting on the owner's PC, with crowd, club and shops. The last measure there (30 December, 23:11, the street alone) was 119 to 135. The playable city, recorded there later: 115 to 130, and 87 to 100 in a shoot-out. So make room before adding effects: fewer things drawn (about 750 to 850 now). How: [graphics-advice.md](https://github.com/HazePURPLEx/open-historia-haze/blob/try/editor/docs/integration/worlds/graphics-advice.md), advice from ChatGPT with our review; its costs are guesses.
4. **The order the owner set:** finish the Liss first. The other peoples' cities follow from there. Don't begin one without the owner's word.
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
| **The Liss' city and the shared builder** | `7gh6fi`, `a094a8840` | Canal street, port, market, garden, council, by night and day. Low, medium, maximum. No flicker. New towers stand along the canal | Squares by night, the council hall's front (both begun); then day and night on all three settings | A look at the city by day | `made-worlds-next.md`, then `made-worlds.md` | `src/Game/Space/made/` (except the folders below), `beam/`, `scripts/space-age/made-worlds/` |
| **What one can do there, and the page to play it** | `qezx2r`, `c040f80d5` | Weapon shop, restaurant, dance club, market, job board, trains, teleporters, map. No freezes. Holds the law, the crowd and the insides up to about midnight | The next page: weapon in hand, law, clothes shop, solid people. Then buying straight from the display, and a plainer sign for boarding a train | Nothing now | `city-life.md` | `made/doings/`, `cityGoods.js`, `scripts/space-age/city-life/` |
| **Walking people** | `ih0guh`, `71d65fe6f` | They walk, sit, sell, dance, greet, step aside, flee, are solid. Paused, nothing half done | Join into the page; the other peoples' crowds | Whether the last walks are liked | `crowd-next.md`, `crowd.md` | `made/crowd/`, `scripts/space-age/crowd/` |
| **Insides, train, furniture** | `mfzfm4`, `b90870553` | Food shop, clothes shop, new train, furnished rooms behind the windows | Benches, lamp posts, station sign; weapon shop, restaurant and club; train doors; more shops | A picture of the street furniture first | `liss-insides.md` | `made/inside/`, `scripts/space-age/made-worlds/inside/` |
| **Law, guards, weapons in hand** | `o6qh1j`, `9ffd55fd1` | Wanted steps, guards, drones, fines, cell, shielded leaders. Handed to the page | Try by hand how hard a leader is to kill (goal: 1 in 10 for a very good shot) | The next leader's name; followers for the other peoples; the numbers added (see [names and numbers](worlds/names-to-decide.md)) | `city-law.md` | `made/law/`, `crimes.js`, `highOnes.js` |
| **Ships over the city** | not pushed yet at 00:22 (thread "Redesign ships over Liss city") | Begun at 00:12 | Several kinds of ships that fly like ships: pictures first | The pictures | its own note, once it is pushed | the ships in the city's lanes |
| **Moons and empty planets** | `g08fmv`, `ab15f1279` | All 27 kinds, giants' moons, the Sun's worlds true to the real ones. The look is approved | A good night for every kind; copper hills, dirty ice, dark shores and canyons are weak; then the one-of-a-kind worlds, one at a time, keeping their land and named sights | Nothing now | `empty-planets.md` | `made/kinds/` |
| **Jumping and driving there** | `3cnyvr`, `9f3a6df16` | Jumps with each world's own pull, solid stones, a rover with driver, tracks and dust | A page to try it, then measuring | The rover's look, and the boost in the air | `driving.md` | `src/Game/Space/drive/`, `made/tops.js` |
| **All of it inside the real game** | `sd66se`, `aac16f6d6` | The Moon, three planets, and the Liss' city through its station work in a private build, old saves too | Play a crime and the cell; save, load, Undo in the city; "Fly" to the Liss must go through the station; a separate Windows app to try | Whether rocks over 0.45 m may stop one | `moon-in-the-game.md` | `made/join/` |
| **Target pictures of the peoples' capitals** | `gv4lzi`, all in `try/editor` | All three: Hurn (393), Ordin (394, 395), Ouranth (396), four pictures and a list each, and a page for the three together | Nothing until the Liss are finished; then one short street of each, judged and measured, before a whole city | Which pictures are the main targets; what is new in rules. Decided: the Ordin's Hosts have human faces | `docs/design/races/cities/three-capitals.md` first, then each people's page, in `try/editor` | that folder |

**Finished or resting:**
- **WebGPU against WebGL:** `jpdm74`, `9ed33c695`, `scripts/space-age/webgpu-trial/README.md`. Decided: WebGL. It also holds the small Windows app that measures the street.
- **A swarm of hundreds of bugs, on foot:** `ha72os`, `f7aad73d9`, `docs/integration/worlds/bug-swarm.md`. A trial the owner liked. Where it belongs in the game, what winning brings and what losing costs is open: don't build it on.
- **Smoother people:** `paqxgy`. The owner said no: the old faces and hair stay.

## Where to begin

- **To see or go on with the city:** take `qezx2r`. It holds nearly everything of the city's other branches; at 00:18 it lacked one to three commits of each. Merge the newest of the branch you need.
- **To put a world into the game:** take `sd66se`. It clashes with `g08fmv` in `made/spread.js`.
- **For another people's city:** its design page and target pictures first, then "Another people" in `city-life.md`, `crowd-next.md`, `liss-insides.md` and `city-law.md`. A people needs: a world description and a kit of building shapes, places with a `city.js`, shops with a painted sheet, a crowd description with baked bodies, and guards.
- **Outside agents (ChatGPT):** three assignments are written, in [docs/integration/worlds/assignments/](https://github.com/HazePURPLEx/open-historia-haze/tree/try/editor/docs/integration/worlds/assignments) on `try/editor`. Only the first changes code: a cheaper crowd, on `astra/crowd-speed`. While that runs, leave `made/crowd/` alone. The other two only read. Their work is checked like any other before it is taken over.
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
