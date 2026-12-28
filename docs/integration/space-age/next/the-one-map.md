# The one map and the grounds: for whoever takes over

One page for somebody who has seen none of our chats. 27 December 2026, test version only. Why there is one map at all: [one-map.md](one-map.md) (the owner, HazePURPLEx: "awesome, most of its perfect"; it took the place of every older view of space). Rooms for scenes up there: [rooms.md](rooms.md).

## What he sees

He scrolls from the Earth's own map up into space and on, without a seam: **the ground of a world, the whole world, its star with all that goes round it, the near stars, the galaxy**, and down again anywhere else. One card at the right goes with where he is. The Earth's own map is not part of it: it opens into space when he scrolls out of it and comes back when he goes down on the Earth.

## How it is put together

- **`src/Game/Space/SpaceMap.jsx`** is the screen: it holds `at` (`{ level, region, star, place, spot, colony, page, pick }`), the cards, and tells the map what the game knows (`map.show(...)`). The cards change the map by `go({...})` only.
- **`src/Game/Space/zoom/zoomView.js`** (`createZoom`) is the map. It knows nothing of the game but what `show` hands it. One number says how far off he is: `now.l`, the logarithm of the distance in light years. `aim` is where his wheel has asked for; `now.l` follows it.
- **Four pictures lie on top of each other**, looked at from the same spot, so that nothing jumps where one fades into the next:

| From far to near | File | Is |
|---|---|---|
| The galaxy | `galaxy/view.js` | three.js |
| Stars, orbits, planets | `zoom/sky.js` | three.js, all of it measured from the middle of the view |
| The world he is at | `world/globeGl.js` | WebGL by itself, one world in full detail; its colours are `world/worldPaint.js` |
| Its ground | `ground/scene.js` | three.js, one land of that world with the colony on it |

- Flat canvases over them: `zoom/landsOn.js` (borders of the regions on a globe), `zoom/shipsOn.js` (ships, roads, gates). Names and pins are plain elements placed by hand.
- **Where one fades into the next** is in `zoom/levels.js` (`landing`, `lowest`, `wholeWorld`, `SYSTEM`, `NEARBY`). Change a distance there and nowhere else.
- **A world's look** comes from four numbers from 0 to 1 (air, warmth, water, life): `world/worldLook.js`. A star's planets are worked out from the star's name (`runtime/space/age/farStars.js`, `zoom/madeMaps.js`), so nothing is saved until he does something there.
- **Regions:** `runtime/space/age/lands.js` (what there is, on every world), `settled.js` (who is in each: his, a country's, free). The Moon's and Mars's borders are stored; any other world's are cut from its own heights when he comes near (`zoom/cutLands.js`). Numbers agreed with the owner: Mars 32, Moon, Venus and Mercury 12 to 16, small moons 4 to 6, planets of other stars 6 to 10, Nova Prime 30.

### The ground

`createGround(canvas, { place, seed, near, rings, ... })` in `ground/scene.js`, then `show({ plots, bars, towers, flags, signs, free, pick })` as often as something changes.

1. `ground/land.js` gives the height at a point, from the region's own seed; `ground/near.js` adds what the region lies beside (ice, a canyon, a crater, a mountain, a shore). Up to 61 plots are always level.
2. `ground/numbers.js` works out heights, slopes, shade, sea and trees. **A worker does it** (`laidOut.js`, `numbersWorker.js`), because it is more than a second of work. Without workers the same code runs here a few milliseconds at a time.
3. `ground/buildings.js` builds what stands on a plot from boxes and domes; `flag.js` the flags; `Space/groundSigns.js` says which words stand over a colony.
4. `ground/flat.js` and `GroundFlat.jsx` draw the same place without 3D.

## The rules

These came out of faults he or a tester hit. Break one and the fault is back.

- **Nothing locks and nothing spins by itself.** The view never pulls against his wheel or hand, and a world never turns faster than the eye follows. A world turns slowly by itself only while all of it is seen, never under Reduce motion, never while he holds it. A spot is held under the pointer (`hold`, `turnTo`) only once the picture itself is close: held from far off, it made the world spin.
- **High above, the middle is a spot of the galaxy, not a distance from a star.** `off` in `zoomView.js` is measured from the star he is at, in screens: from another part of the galaxy it is huge, and one turn outwards threw him hundreds of thousands of light years into nothing (the owner, 28 December 2026). So scrolling out goes by `outwards` (`levels.js`), and nothing goes past the edge (`inGalaxy`): there are no stars there, so scrolling in took him back to the last one he had visited.
- **A flight cut short stays where it is** (`stopHere`), and a flight back to his own star from far away rises first, as one to another star does.
- **One turn of the wheel goes to one place.** The star or world he began on is kept till he pauses (450 ms), whatever passes under the pointer.
- **A gas giant has no ground.** He comes close and no nearer; "down" there is its largest moon, drawn beside it (`moonOf`). To the game both are one place.
- **No CSS transition on anything placed by hand** (names, pins, the ring, signs: `transition: none`). They are moved in every picture; with a transition they trail behind the map, which is worst in Firefox.
- **Nothing long between two pictures.** Skins and maps are generators run a few milliseconds at a time (`someWork`), the ground is the worker's. If something new takes more than about 8 ms, make it a generator or give it to the worker.
- **Kept and dropped.** The last ground is kept, unseen and at rest, so going back is at once; never more than that one. An unseen ground draws nothing (`rest(true)`). Leaving a star drops its worlds' maps; over 60 skins, all go. Whatever has a `destroy` must be destroyed: textures and buffers have to be the same after ten trips and after eighty.
- **Reduce motion** (`still`): no flights, no turning, everything is there at once.
- **Slow computers:** `lighter.js` measures the pace and draws fewer dots and stars, by itself or by the setting.
- **Nothing here is told to the AI**, and no number is shown that the game doesn't have.
- All numbers of play are in `runtime/space/age/dials.js`, none in the map.

## Trying it

```bash
npx vite build --outDir dist            # about 3 minutes; PORT=3000 node server/server.js then serves it
npx vite --port 5330                    # or this, beside the server on 3000, and nothing has to be built
```

**Build it and open it after every join.** No test reads `PoliticalMap.jsx` or most of the screens: twice a join broke it and every test passed.

In the page, run `FIND_MAP` (`scripts/space-age/find-map.js`). Then `window.ohSpace` is the map: `to({ level: 0, place: "mars", spot: "isidis" })` flies there, `put({...})` is there at once, `at()` says where it is (`fly` is 0 when it has arrived), `tick(ms)` draws one picture.

### In Firefox, no longer used

**Don't test in Firefox any more (the owner, 28 December 2026).** The game is a Windows application, built on Chromium: test in Chromium, and in the Windows test client where you can. What follows is kept as history. The sizes to look at are the same: 1920x1080 and 1366x768.

`scripts/space-age/firefox/open.mjs` keeps a real Firefox open and runs the steps you send it; `how.js` has the helpers (`start`, `bar`, `to`, `put`, `rest`, `say`, `trips`).

1. Firefox 162 and geckodriver: `https://conda.anaconda.org/conda-forge/linux-64/` has both as `.conda` files (a zip with a `pkg-*.tar.zst` in it). Unpack both into one folder; no conda is needed. Xvfb has to be there too.
2. `FIREFOX=<folder> OUT=/tmp node scripts/space-age/firefox/open.mjs 3000 1920 1080`
3. `cd scripts/space-age/firefox; (cat how.js; echo 'await start(); await bar("Space"); await wait(9000); await shot("space"); return await at()') | curl -s --data-binary @- http://127.0.0.1:9500/`

### Measuring

- **Stops:** `await read()` throws the old rows away; do something (`wheel`, `to`); then `say(await read(), "what")`. `long` is the longest time between two pictures, `turnsAbout` has to be 0 (more means the view went against his hand), `middleMost` and `turnMost` are the largest jumps.
- **Memory:** `await trips(10)` again and again gives what the page holds. It has to stay the same.
- There is no graphics card in our machines, so every time is far too long there: **compare before and after, never say how fast it is for him.** What we had on 27 December: longest stop while a ground is laid out, without the drawing itself, 488 ms before the worker and 70 after; the same textures and buffers after 85 trips; tried with a new game and with 60 colonies.

### Tests

`node --test $(find src/Game/Space src/runtime/space -name '*.test.js')`. The whole suite has 23 known failures and is run before a join into `try/editor`.

## What is left

- Never looked at on a real graphics card by us, nor on Windows. How many pictures a second he gets in the galaxy and on a ground of 61 plots is not known.
- Not seen in the game: a colony of 48 plots or more, and 61 plots under domes on a world without air (only drawn by itself).
- The first ground of a sitting takes a moment to come; he waits in the haze over it.
- Names in the galaxy leave each other out where many are close; which goes first is `rank` in `paint` and `marks`.
- From straight above, a canyon or a crater beside a town is only at the edge of the picture.
- Most positions of places on the smaller worlds of the Sun are near enough for a map, not looked up.
- The second galaxy is parked (`claude/project-thread-jgl6m7`); the first trial of the zoom (`space/zoom-trial`) stays out.
