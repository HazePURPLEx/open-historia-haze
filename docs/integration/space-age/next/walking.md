# Walking in a colony of his

28 December 2026. In the game since the evening, in the joined branch: a colony's card has "Walk here" once he is there himself. The parts were made as a test page first; what is said of that page below still holds.

## In the game

| File | What it does |
| --- | --- |
| `walk/hisCity.js` | The one answer to how a city stands today, out of the save: for the map, for walking, for landing. Pure, tested. |
| `walk/afoot.js` | Everything he does on foot in it: walking, locks, weapons, who is about, talking. Reads and writes no save. |
| `walk/useFoot.js`, `walk/FootScreen.jsx` | The keys, the mouse, what is in his hands, and what is written over the picture. For `Walk.jsx` and for stepping out of a ship. |
| `walk/Walk.jsx` | The frame: reads the save, makes the city, draws. |
| `walk/fought.js` | Writes a fight into the save, as one change with one Undo. |
| `talk/night.js` | The light of every hour. `at(hour)`; the sun rises at six and sets at ten in the evening, on every world alike. |

- An hour of the day takes a minute while he walks (`Game/Live/clock.js`). It stands still while he talks, looks through his things, or has the map or the menus open.
- Those who are about change with the part of the day (`runtime/talk/about.js`). Nobody goes or comes before his eyes (`about` in `afoot.js`).
- More strangers are out where more live: 3 by day, 5 from 1,000 people, 6 from 10,000, 7 from 100,000; of an evening 2 to 5 and whoever keeps the bar; none at night. Never more than eight people at once.
- Walking sends the AI nothing. Talking does, as a text on the phone does.
- A building finished while he walks stands there when he comes again.
- In the middle of a grown city stand blue glass towers with a round garden (`ground/offices.js` says where, for the map too; `walk/glassTower.js` builds them). They are built after jj's model "Blue Glass Tower" (CC0), measured from it: outlines, posts, white bands, 11 by 14 windows. The model itself (2.2 million triangles, 103 MB) is not in the game. One stands on the first plot and on about every second plot of homes in the middle, 7 to 9 floors under a dome and 25 to 35 in the open, either way round.
- Tall houses: `ground/houses.js` says which kind stands on which plot, how high and how wide, for the map and the walk both; `walk/towers.js` builds them close up, `ground/buildings.js` small. Eleven kinds: the four from before (round, fins, stone, garden) and seven after CC0 models from Meshy (cream with balconies, teal with a gable, white frame, slanting dark glass, stepped stone, two white shafts with bridges, estate). A plot has nearly every kind once; a row may have one house twice as long. An estate (four to six long blocks over shops, round a garden) takes a whole plot, only in the open and only where no glass tower stands: about half of those plots. Nothing of it is in a save.
- Seat of the government (`seatOn` in `ground/houses.js`): on the first plot of a grown city, under a dome too, across a square from the glass tower, after a CC0 model from Meshy. It can't be gone into yet and nobody is met there by rule.
- Gardens (`gardenPlot`): on a green world (life over 0.6) one plot has four round towers with planted floors and bridges, after a CC0 model of a city by a river.
- Which plot is what in a grown city: `quartersOf` in `ground/houses.js`, one answer for map and walk. Estates stand further out too, a little over half as high there. Market hall: on about half the plots of low houses, under domes too, after a CC0 model from Meshy.
- Shops: `walk/shopRooms.js` works out what stands behind the glass for each dot of the pane: clothes, food, books and boxes, or a café, by the shop's own number; about one in seven is shut. Nothing is built for it. Over about 0.3 m to a dot it is one colour.
- The sky by night: a star is the first to go behind a thin cloud, and a town lights the clouds over it (`town` in `air.js`, set in `scene.js` by how many lamps it has).
- Trees: five kinds (`KINDS` in `green.js`, `kind` of a tree), one to a side of a street and mostly one to a bed. Beds between the houses: `yardOf` in `city.js`. The square before the seat of the government stays open.
- People take the sky's light more from above and from the side of the Sun (`sided` in `arms/people.js`), so that a face in the shade isn't flat.
- A walk in a grown city begins on the square before the seat of the government (`afoot.js`), elsewhere beside somebody.
- Night quarter: one plot beside the first one (`nightPlot` in `ground/houses.js`), only in the open: a black tower after a CC0 model from Meshy with eight houses in neon round it, and the bar if there is room. The lit pictures on them (`KIND.advert`) are drawn in `walk/stuff.js` and have no words: a ringed planet, a turning world, a city, a leaf, waves.
- Night: every lamp, shop and light of the landing pad paints a pool on the ground (`createPools` in `talk/night.js`), one mesh for all of them, fainter near him, where the real lights are. The pad has four masts with floodlights. All closed walls are solid inside too (`holds` in `walk/shapes.js`, `full` in `walk/solid.js`).
- Under a dome no house of a grown city stands higher than the dome any more.

Played in the whole game on 28 December, in Chromium without a graphics card: to Mars Base by ship, "Walk here", a talk, somebody shot, a dome broken, back on the card, and Undo, after which the colonies were the same to the letter. **How fast it is on a real graphics card isn't known.**

## What there is

`src/Game/Space/walk/` draws a colony at the size of somebody walking through it, out of the same plots and bars as the map of space. A plot is 70 m from its middle to a corner. Every house stands where the map has it, as high as the map has it: `plan.js` uses the sums of `ground/buildings.js` and `ground/land.js`.

| File | What it does |
| --- | --- |
| `plan.js` | What stands where, in metres. Pure, tested. |
| `shapes.js` | Solids, all in one net of points a plot. Each point says what it is made of (`KIND`). |
| `city.js` | Houses, towers, works, farms, the port, streets, domes, the passages between them. |
| `stuff.js` | One material for all that is built. Rooms behind windows are worked out in the shader; nothing stands there. |
| `green.js` | Trees, bushes and grass, set down many times. |
| `air.js` | The sky for how much air there is, and how the distance fades into it. |
| `finish.js` | Soft shade in corners, a little glow, tone. |
| `solid.js` | What stands in his way, worked out from the shapes that are drawn (between 0.3 and 1.85 m up, and the edge of water); where there is air while the domes stand. Pure, tested. |
| `walker.js` | Walking (2 m a second) and running (6), sliding along walls, the shore, slopes too steep to climb. Pure, tested. |
| `scene.js` | `createWalk({ canvas, city, … })`: the land, sun, shadows, sea, stones, and the camera. `follow(x, z)` takes the shadows, the whole trees and the grass along with him, `solid()` gives solid.js, `set({ full })` draws it fuller or lighter at once. |


## Pictures

```bash
node scripts/space-age/walk-test/shoot.mjs <folder> [names] [first until]
```

`shots.json` holds the pictures: `city22`, `city28`, `city66` (one place, three ages), `in22`, `in28`, `in66` (in the street), and the walk of 2066: `land`, `street`, `park`, `meet`. With `first until` it draws those pictures of the walk, 24 to a second. `SHIPS=<…>/src/Game/Space/fly/ships.js` puts the Kestrel on the pad; it is on the flying branch, `7f4636b06`.

## The test page

```bash
SHIPS=<…>/src/Game/Space/fly/ships.js node scripts/space-age/walk-test/build.mjs <folder> [mars|liss]
node scripts/space-age/walk-test/try.mjs <folder> <folder for pictures> [year or place] [mars|liss]
```

`build.mjs` makes a page of its own: pick the year (2022, 2028, 2066) and fuller or lighter drawing, then walk with W, A, S, D, Shift and the mouse; Esc stops. It writes how many pictures a second it draws, and the average and the slowest second of a walk afterwards. `try.mjs` presses the keys and moves the mouse in Chromium. `cast.js` holds the three ages, the ship and the people, who breathe, blink and talk to each other but can't be spoken to. `people-mars.json` and `people-liss.json` list the scene maker's files those people need; after changing who is there, build with `ALL=1` and run `try.mjs` with `LIST=1`.

In 2022 and 2028 the domes and the passages between them have air; he goes outside through the locks, in a suit (below). In 2066 he starts at his ship and can go anywhere but into deep water, up steep rock or through what is built.

## A tide city of the Liss

`isles/` is a city of its own on a sea three metres deep, with the same walking, material and finish. `scripts/space-age/walk-test/worlds-liss.js` puts it on a page (`build.mjs <folder> liss`): he starts at the port, on the square or among the houses.

| File | What it does |
| --- | --- |
| `isles/plan.js` | The island, 20 terraces on stilts, 24 bridges, paths, the sea's bed, what grows where. Pure, tested. |
| `isles/look.js` | What only this city is made of (shell, bronze, reef stone, cloth), and how the water colours all that lies under it. |
| `isles/sea.js` | The bed and the surface. The surface mirrors the city at half size; what stands under it is coloured by its own material. |
| `isles/parts.js` | Shell houses, towers with plates, petal towers, the council's shell, stalls, boats, lamps, benches, rails. |
| `isles/plants.js` | Palms, sea fans, rosettes, grass, corals. |
| `isles/scene.js` | `createIsles({ canvas })`, with the same answers as `createWalk`. `folk` is the layer for people, whom the water doesn't mirror. |

`scripts/space-age/walk-test/liss.js` dresses the scene maker's people as Liss, after the looks in `scripts/space-age/alien-looks/liss-people.js` on `claude/project-thread-uenqn1`. All of them are grown.

Somebody on the beach walks under the bridges where the sand lies lower than 2.5 m under them (`HEADROOM`); `groundOf(x, z, y)` and `solid()` go by how high his feet are. Nearer the square the bridges are too low and stop him. Water deeper than half a metre stops him too, and so does the edge, 330 m from the middle: nobody swims.

A picture takes 5.3 to 5.8 million triangles without people and 7.5 to 11.2 million with them, shadows and mirror counted. Only software drawing was measured.

## What it costs

| | 2022 | 2028 | 2066 |
| --- | --- | --- | --- |
| Triangles | 0.9 million | 0.9 million | 1.6 million |
| Shapes in memory | 14 MB | 22 MB | 52 MB |

A person of the scene maker adds about 200,000 triangles. The pictures it is drawn on take about 200 MB at 1920 × 1080 (worked out, not measured), 64 MB of it the shadows. **The speed on a real graphics card isn't known.**

## Traps

- **People away from 0.** `PeopleSkeleton` keeps each bone's turn in the last row of its matrix. Whole heads use three.js's own skinning, which adds that row in, times where the person hangs: at 58 metres from 0 the head is somewhere else. The test page hangs the meshes at 0 (`bindMode = "detached"`). In the scene maker everybody stands near 0, so it never shows.
- The land lies 4 m under the paving in the map's sums. `createLand` lifts it to the city's edge.
- The ship's materials are for space, without shadows or a sky. The test page gives it three.js's own.

- **Leaves shine.** With three.js's own shine a field of grass seen against the Sun turns white. `leafStuff` takes most of it out.

## Not made yet

Going into houses, the square's monuments, worlds of the other races.

## Open ground and the sky over it (28 December, evening)

Parts for a world without an edge. The ground itself is `src/Game/Space/open/`, made on the branch of `space-to-ground.md`. Nothing in the game opens any of this yet.

| File in `src/Game/Space/walk/` | What it does |
| --- | --- |
| `strewn.js` | What lies and grows round him: stones of three sizes, and trees, bushes and grass where there is life. Thrown square by square from the world's own seed, so it is the same each time he comes back, and nothing is kept. `work(x, z, until)` does a little at a time. `clear` gives what he can't walk through: stones over 0.45 m and trunks. Pure, tested. |
| `outdoors.js` | Draws that. `near(x, z)` each picture. |
| `groundLook.js` | The ground close up: `lookOf`, `groundStuff` (sand, crust, layered rock, gravel, ripples), `rockStuff`. |
| `heavens.js` | What hangs in the sky of a place, worked out from the place and its star: suns, up to three bodies with their rings, the galaxy, a cloud of gas, the colour of the air. Pure, tested. |
| `heavensOn.js` | Draws that. `paintHeavens` once; then `createHeavens` for `air.js` `createSky`, from the ground, and `createShell` for the same sky from space, turned as the place is. |

- Where there is no air the sky is space, by day too. Air hides it as far as there is air.
- Bodies and suns are drawn 2.4 times as wide as they would be seen (`NEARER`).
- Colours of the air of other stars' worlds are our picks (`AIRS`), by the seed of the world. Nova Prime keeps ours.
- `over` in `heavensOf` puts the great body where something else has it already, so that the giant `fly/` draws and the one seen through the air are the same.
- Tried on eight worlds in Chromium without a graphics card: no errors, 470,000 triangles, a million among trees; making the sky takes 50 to 700 ms, and all that lies round him 20 to 160 ms.

## Out of a dome in a suit (28 December, evening)

`locks.js` (pure, tested) stands where `airIn` alone did: `createLocks(city, { x, z })` gives `air` for the walker, `step(dt, me)`, how far each door is open and `suit`, 0 to 1. It is null where no domes stand. `walk.dressed(locks, moved)` draws the doors and his visor (`finish.js`, `suit`).

- A lock opens by itself as he comes near. The door behind him shuts, 1.6 seconds go by, the other one opens. Both are never open at once, and he can turn round in there.
- The suit goes on and off in the lock. It has no limits: no air that runs out, nothing slower.
- Locks lead only to a plot of the city without a dome of its own, as before. Someone who lands outside begins in the suit.
- Nobody else goes outside yet.


## A shop, the government's hall and one set of colours (29 December, 00:45)

- **Colours.** `human/tones.js` `claysOf(soil)` gives four wall colours out of the ground of the place, `SHIPPED` what came by ship. `towers.js`, `glassTower.js`, `shopRoom.js` and `seatInside.js` take all theirs from there (`b.clays`): cast walls, white and grey plates, small orange marks, thin blue light, one blue-grey glass. No wood, no brass. Green only grows. The night quarter keeps its coloured lights.
- **A shop to look into.** `shopSpots.js` says which houses have one, `shopRoom.js` builds front and room, `shops.js` sets them down (the three nearest as real rooms, the rest as a rendered picture of it), `keepers.js` who stands at the counter. Light in a room: `roomLight.js`, once per point; drawn by `roomStuff.js`.
- **The government.** `seatInside.js`: doors, emblem, hall, council chamber. `towers.js` `seat` leaves its front open for them.
- **Trees and land.** `green.js` bark and leaves, `groundLook.js` `groundStuff` for the land round the city.
- **People** go round him and round each other (`arms/people.js`, `others`).

Nobody asked for these; they are our picks: the adverts have no words and only five pictures; the bar moves to the night quarter; a walk in a big city begins on the square; one plot is the night quarter and one the gardens; about one painted shop in seven is shut; shops are looked into and not entered; whoever is at the counter can't be talked to; the sign says GROCER; the emblem is a world with a ring and three stars; ridges of far mountains are smoothed.

## A round city of the Kessari

`brass/` is a city of its own in the desert, on a round drum of stone. `cities/` opens it. It gives what `createWalk` gives, so the walker, the people and the evening (`talk/night.js`) are the same.

| File | What it does |
| --- | --- |
| `brass/plan.js` | From the middle outwards: the House of Shares, the square with its warm stones, two rings of houses with the bazaar between them, the terrace with its arches, the road down, the dunes, the table mountains. Pure. |
| `brass/look.js` | What only this city is made of: pressed sand, bronze, brass, scales, cloth, windows with lattice, shops that show what they sell. Only orange light, blue enamel in small pieces. |
| `brass/parts.js` | The houses, the frills (awnings, crests, the collars of the tower), stalls, sails, lamps, arches, and the camp where the road meets the sand. The Kessari's station builds its street and harbour from the same parts (`stations/bazaarStreet.js`, `bazaarHall.js`). |
| `brass/scene.js` | `createBrass({ canvas })`. |
| `brass/plan.test.js` | One can walk everywhere in it. |

`scripts/space-age/walk-test/brass.js` draws a picture of it. The basis is jj's find "Dark Cyberpunk Atlantis": a round city on a drum, in rings, with one stepped tower. The model isn't in the game.

## Towns among green (29 December)

Once the air is open and the world green (`ground/houses.js` `isGreen`: air 0.97, life 0.6), a town's plots of homes lie in a park, after the eco city model; so do the plots round the middle of a grown city.

- `ground/greenTown.js` (pure, tested in `walk/greenTown.test.js`): stream, paths, bridges, houses, trees and the wind wheels of a plot, in metres. The map (`ground/buildings.js`, `ground/scene.js`) and the walk (`walk/greenTown.js`) both lay it out from there. A plot is one of four that mirror each other.
- Houses: `rings` and `arch` (towers), `villa`, `glasshouse` or a market hall. The frame and the panes of the glasshouses are one net for all of them (`glasshouses`).
- The bar goes on the small square of a plot (`talk/spots.js`), so that it stands on no path.
- Lawn and leaves take a world's own colours where it has a theme (`greensOf`).
- Wind wheels turn by `seconds`, which stands still with less motion asked for.

Our picks, nobody asked for them: from when on a town turns green; one plot in two has a glasshouse, the others the market hall; three wind wheels on each plot of power; the bar on the small square.

`walk/plant.js` holds the beacon that stands at every landing field, across from its control tower, and the power station in the middle of a great city's plots of power (after two more models). Both are on the map too. Our picks: blue light instead of the models' amber, no numbers or words on them, and the panels in the station's way left out.

## Machines (29 December)

- `walk/machineShapes.js` draws the robot on tracks and the drone, `walk/walkerShapes.js` the loader and the drill machine, all after the owner's models and in the builder's own materials: plates over a dark frame, no download, no lettering. `machine()` adds armour plates, blocks with their edges taken off and round things about any axis.
- (A drone flies 9.6 m up, above lamps and wires, and goes aside where the crown of a tree hangs into its way: `pastTrees`.)
- `walk/machines.js` sends one robot round a plot of homes for every four of them, and, where the air is open, a drone for every six (six of each at most). `walk/walkers.js` gives every landing field a loader (three at most), and a mine or building site a drill machine (two at most; a works, where there is neither). Each finds its own way clear of what stands there (`solid.taken`), the same in every visit.
- They walk by turning joints: `stand` sets the feet on the ground and works out hip, knee and foot from them, so they don't slide.
- They wait for whoever stands before them, one can't walk through them, and they stand still with less motion asked for.

Our picks, nobody asked for them: how many there are and where; that they wait; that the machines' work is only to look at (no goods are counted, nothing is dug); that nobody can ride in or shoot them yet.
## The city of the Naiun under the sea (`src/Game/Space/walk/deep/`)

After jj's model Iridescent Nexus Habitat. `cities/` opens it. It gives what `walk/scene.js` gives, so the same walker can use it.

- `plan.js`: what stands where. In the middle the great tree with the hall of both thrones between its roots, round it the court, eight smaller trees, a ring, twelve homes on the ground, four ways; in the south a lookout over the black trench, with more of the city down there.
- `grown.js`: limbs that melt into each other (a skin found on a grid of cells). Everything built is made with it.
- `look.js`: materials 72 to 83, and the water: red goes first, blue last. Light comes from inside and is light blue only.
- `parts.js`: trees, homes, hall, lamps, ways. `reef.js`: coral, weed, grass, rays, fish, flakes. `bed.js`: the sea floor. `crowd.js`: draws finely only what is near.
- It is always dark: `hourAt(hour)` changes only how much blue comes from above. The lamps always burn, so `createNight` is made with `own: false` and told `dark(1)`.
- Test page: `scripts/space-age/walk-test/deep.js`. Test: `plan.test.js` (every way, the ring, the court and every door can be walked to; the rail holds).
- Drawn: 0.75 to 1.15 million triangles, up to 100 calls. Speed on a real graphics card is not known.
- Not there yet: their people, swimming (one walks on the floor), going into the homes.

## The floating town of the Velune (`src/Game/Space/walk/dusk/`)

After jj's model Elysia, a round walled town that floats. `cities/` opens it. It gives what `walk/scene.js` gives, so the same walker can use it.

- `plan.js`: what stands where. In the middle the First Lamp over the floor they dance on, round it two rings of lantern houses with a street between them, a walk along the edge, four ways; in the south a bridge to a landing. Twenty-eight houses of seven kinds (lantern houses, two halls, workshops with silk hung to dry, cocoons, low ones with spread wings) and four watch towers; thirteen far islands.
- `look.js`: materials 84 to 94, and the sky. Cream, lavender and dusk violet; the only light is amber.
- `parts.js`: houses (paper on ribs, roofs of folded wings, a dark loft on top where they sleep), towers, lamps, the First Lamp, ways, rail, the rock underneath. It uses `deep/grown.js` for the stems. `grove.js`: willows, flowers, moths, drifting down, clouds.
- It is always dusk: `hourAt(hour)` only makes it a little earlier or later. The lamps always burn, so `createNight` is made with `own: false` and told `dark(1)`.
- Test page: `scripts/space-age/walk-test/dusk.js`. Test: `plan.test.js` (floor, street, edge, four ways, landing and every door can be walked to; the rails hold).
- Drawn: 0.68 to 1.16 million triangles, up to 70 calls. Speed on a real graphics card is not known.
- Not there yet: their people, flying, going into the houses.

## Into the cities of the great peoples (29 December)

`src/Game/Space/cities/`: `CityWalk.jsx` (the screen), `inCity.js` (picture, people and whoever walks), `streets.js` (which picture, where he comes in). Which world has a city, who is about and what they say: `runtime/space/age/greatCities.js` and `FOLK` in `races.js`.

- He gets in from his ship once it has landed on that world (F), or from the small card of the world on the map while he is there. The people have to be met first.
- `F` or the button brings him back to his ship where it stands, Esc to the map.
- Nothing is bought, fought or written down there, and no AI is asked.
- One more city: a row in `CITIES`, one in `STREETS`, and people in `FOLK`.
- Where the middle of a city isn't free, its row has `spots` (places for two) instead of `rings`. `within` keeps its people off steps, landing places and the way of machines; `home` says where those of the road go about.
- Whoever has a place of their own in a city is in `STANDS` (`greatCities.js`). In the Hurn's Great Hold stands whoever has the throne that day (`governments.js` `rulerOf`), and the other of the two at her own place. Orskhane, the singer of deeds, has one place on the street whoever reigns. Up steps they stand at the height of the ground there (`y` on their row).
- `newCities.test.js` checks that everybody begins clear of walls. It needs the real shapes, so a city whose houses change tells at once.
- A body without a walk (the queen's guard) may only have a place of its own.
- The town of the green Liss (`walk/bough/`) has a floor with edges: `streets.js` `onFloor` keeps people on it.
- Stations of the peoples: a row in `STATIONS` (`races.js`) opens a look from `stations/look.js`. `parts` limits what can be done there (the Thrum: only docking). In `FOLK`, `few` is how many are up, `tall` and `skins` change a body, `stands` are those with a place of their own; `inside.test.js` checks that each place is free.
- `races/lightUp.js`: people in dark places take more light, and a soft one from whoever looks (`LIGHTS` in `stations/aboard.js`, `lights` in `streets.js`).

