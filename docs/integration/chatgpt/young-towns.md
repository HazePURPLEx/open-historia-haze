# Young towns on foot

29 December 2026 · Codex Towns · `codex/young-towns` from GitHub `try/editor` at `f8165293a`. Each checkpoint below travels in the same commit as its changes.

## For the owner

The first town belongs to the Berrotur on Aronax IV. They walk slowly without knees and count ten bodies born together as one person. A broad ramp should bring all ten to one room without a single stair. Fine gold seams run through the stone as they do at the temples of the people who cut it. The gathering place is where they record what each owes the others.

## Six families

These are design choices for this review. The numbers are the default deal in `peoples.js`, matched to `YOUNG_HOMES[n - 1]` in `homes.js`. No new assignment goes into the game.

| Family | People and local variation | Shared idea |
| --- | --- | --- |
| Water terraces | 1 Berrotur, ten places and long ramps · 5 Veynine, parallel trade strips · 15 Kettovek, low teaching surfaces along river forks · 21 Zenkent, throat-lit pools · 24 Eisheran, paired day and night shores | A line of standing water sets the level of each street. Local craft shows in the edges. |
| Ice | 2 Hrogarn, woven moorings for the carved shells of a mother's house · 3 Chupint, family curls forged along cracks · 23 Aezeen, portable seed nurseries at round seas | Suspend shelter from the lip of the ice, with a second entrance below the water. |
| Drifting sea | 8 Semmilun, open eight-way joints on turning weed · 9 Kwodim, voting decks on floating leaves · 11 Omberro, star bearings over revolving water · 22 Aezun, teaching pools by luminous waves · 27 Kettodal, shallow rescue hulls | Houses join like lengths of net, yielding to currents and leaving swimming lanes. |
| Cliffs | 12 Ketterrin, feathered metal sound boards · 13 Engwerro, woven family landings · 18 Dolomey, curled stone voting ledges with silver inlay · 28 Tsalent, open cloth courts between basalt columns | Inhabit the space between ledges. Leave air for the gliders and room for voices to carry. |
| Below ground | 10 Berrovan, singing shafts · 19 Hnegild, tactile routes in green cracks · 20 Weylesh, metal exchange seams under the red rock · 29 Hrovund, sheltered song courts inside dune rings | A hollow is a sound chamber. The two eyeless peoples can follow distinct footfalls along the floor. |
| Canopies | 4 Semmirane, teaching rings in golden grass · 6 Queldosk, plaited roofs for two councils at the forest divide · 7 Ushelim, shoulder lights echoed through mist · 14 Veynesh, three equal fronts by three seas · 16 Sophotte, interlocking glass scales · 17 Engwuwey, resonant glass among white trees · 25 Ushevey, paired shelters in cloud belts · 26 Iytheema, scaled roofs over speaking circles · 30 Quelrosk, stone shelter following the seasons | Interlock many small spans above a continuous sheltered commons. Shape each opening to the way its users see and speak. |

## Checkpoint 1 · Assignment and plan

- Done — checked the live base and board, claimed the separate files, read the three design notes and Brass on `188c8e344` without joining it. Ran the default deal and checked the 30 names against the table.
- In progress — design only. No visual change or game imports.
- Next — build the Berrotur plan, homes, court and walk tests. Then light and inspect the standalone page, put pictures in the draft and stop for review.
- Test from the root with `node --input-type=module -e "import {peoples} from './src/runtime/space/age/peoples.js'; console.table(peoples().map(({n,name,body,kind,way,gift})=>({n,name,body,kind,way,gift})))"`.

## Checkpoint 2 · Streets, buildings and walking

- Done — `src/Game/Space/young/terraces` has the metre plan, material numbers from 100, meshes and collision. Thirty open houses, two pool belts crossed by ten sloping streets and the common record stand on three levels. The two streets loop behind the ramps. The walker starts on the outer street facing uphill.
- In progress — the solid town is built. The material finish, landscape, lighting, page and pictures are next. No game imports were added.
- Test from the root with `node --test src/Game/Space/young/terraces/walk.test.js`. All three passed using Three 0.188.0 and the existing walker. Both streets, all 30 rooms, the centre and all ten ways in both directions were reached. Running into stone stopped. The meshes total 368,720 triangles before shadows and scenery.
- Draft [#4](https://github.com/HazePURPLEx/open-historia-haze/pull/4) is open. Stop after the first town is shown. No full suite, Windows or visual check yet.

## Checkpoint 3 · Standalone Chromium page

- Done — `scene.js` draws the town, distant flooded hills and sky. `look.js` generates the stone, screens, inlay and lamp spill in code. No downloaded art. `scripts/space-age/walk-test/young.html` and its module open this scene without a game or a save.
- Try it with `npm run dev` and open `/scripts/space-age/walk-test/young.html` on the local Vite address. Add `?night` for darkness. Click for mouse look, use W A S D, hold Shift to run forward and press Escape to release the mouse.
- Tested — the three route and geometry tests still pass. Viewed street, door, room, pool, court and aerial renders with software Chromium. The page captured the pointer. The first night pictures showed speckles from interpolated material numbers. Rounded them in the shader and rechecked the street by day.
- In progress — review the night fix, give the streets and records more detail, check the final frame count, capture pictures and finish the PR. The local check uses a focused copy of the GitHub sources and a plain Vite server. Windows and full game are untested.

## Checkpoint 4 · Finish and triangle budget

- Done — gilded ribs, ten small marks beside each entrance, high records on the court, crown ferns, ramp inlays and the light of the pool banks on the water. The first detail pass failed the budget test. Cut concealed faces and reduced segments on small fittings. Kept all routes and strengthened the test to include the landscape, sky and finish.
- Tested — all three tests pass. The 378,952 town triangles cost 808,138 including the landscape, sky, finish and first shadow pass in a 1440 × 810 aerial frame. Street, home, court, water and whole town inspected in Chromium by day and night. The fixed shader keeps the light continuous. The test page accepted W, Shift, mouse look and pointer lock. A moving screenshot at 960 × 540 timed out under software rendering, and the 640 × 360 repeat captured both views successfully. This is no measurement of desktop speed.
- Next — put the pictures, notice wording and limits in the draft PR, check its file list and stop. Same test command and page as above. No work on the other five families.

## Checkpoint 5 · Ready for the owner's first look

29 December · `c1c06a213` is the finished town. This last checkpoint adds the review pictures and handoff. [Draft PR #4](https://github.com/HazePURPLEx/open-historia-haze/pull/4) goes into `try/editor`. Nothing merged.

### For the owner

The test walk starts looking uphill between two homes. Try one of the wide doorways on the outside of either street. Follow the double gold line over the pools to the open court. There are no stairs.

### What changed

- All thirty peoples are assigned once in the table. Only the Berrotur town has been built. Its plan, surfaces, parts, scene and test live under `src/Game/Space/young/terraces`.
- The only entry point is `scripts/space-age/walk-test/young.html` with `young.js`. Imports go from the page to the town and existing drawing and walking helpers. No link goes from the game to the town. No changes to shared code, rules, money, AI requests, notices or translations.
- [Street](young-towns/street.jpg) · [Door](young-towns/door.jpg) · [Court](young-towns/court.jpg) · [Air](young-towns/over.jpg) · [Night](young-towns/street-night.jpg) · [Walk](young-towns/walk.gif). The GIF uses the walker at a fixed simulation step. It shows the route, not the frame rate.

### Tests and limits

- Run `npm run dev` and visit `/scripts/space-age/walk-test/young.html` on the printed address. Append `?night` for the night view. Click to look with the mouse. W A S D move, Shift runs forward, Escape releases the mouse.
- `node --test src/Game/Space/walk/walker.test.js src/Game/Space/walk/plan.test.js src/Game/Space/young/terraces/walk.test.js` passed 24 of 24 after retrieving the existing walker test's dependencies. The isolated Vite 7.3.2 page build passed. Local Chromium used software rendering. The first aerial frame reported 808,138 triangles. The conservative test allows for 808,272.
- Not run here — Windows client, hardware GPU, whole game build or full suite. The owner reports 27 existing failures on the base. No tests were skipped or relaxed. Player notice and the test page title are in the PR for later use. Nothing new reaches players yet.

### Open

No part of the first town is awaiting implementation. Await owner review before doing anything with the other five families. Start any continuation by reading this file.
