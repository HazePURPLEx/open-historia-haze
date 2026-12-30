# Ordinary planets

Branch `worlds/ordinary-planets`, holds `try/editor` at 29c335abc. The owner said yes to the look for all ordinary planets on 2026-12-30. State: finished, sent as a pull request.

## Why they looked alike

`open/height.js` laid the same hills 2 to 4 km round every landing place, even where nothing is built. So every world without a theme had the same hill, crater and stones, only in another colour.

## What there is now

An ordinary world is one without a theme, that is nobody's home, no giant's moon and not round our Sun. Its kind (`world/worldTypes.js`) says what land is possible, its own name chooses. Nothing is saved.

| Kind | Land |
|---|---|
| Ice | uneven peaks, broken ridges, crevasses, swept blue ice |
| Salt | flat plates with raised rims, low ridges, pools |
| Lava | crater lakes, rivers of lava, lobes with broken walls, glowing cracks |
| Black rock | dark volcanoes, set lava, glowing spires |
| Iron | sharp red peaks |
| Slate | blades and ravines |
| Sea | bays, cliffs and rocks in the water, the sea in sight from the landing place |
| Green | valleys with a stream, outcrops, trees that aren't the Earth's |
| Deserts, copper, layered canyons | table mountains, pillars, canyons, dunes |

- `open/ordinary.js`: `ordinaryOf(place)`, which land, colours and things a world has. `withLand` puts it into the look, for flights and landings alone (`fly/places.js`).
- `open/landforms.js`: the shapes. Each landing place has a landmark on one side (`way`) and clear ground right where one comes down.
- `open/embers.js`, `open/saltpan.js`, `open/glacier.js`: the ground of lava and black rock, salt, and ice. `ownGround.js` chooses.
- `open/scene.js`, `swell`: waves and surf on the sea of such worlds only.
- `walk/scatter.js`: the things that stand about. Three new light models in `public/space-age/wild/`: `darkrock`, `spires`, `icefall`.
- `open/ordinary.test.js`: only the right worlds, no two alike, dry and level landings, sea and lava near by, dry towns, no water over the land.

## Costs and tests

Counted in Chromium without a graphics card, standing on the ground: 1.1 to 1.8 million triangles on most worlds and about 2.1 million in a green wood, where it was 1.2 to 1.5 million before. That is not speed: the real speed is not measured.

Each new ground in Windows' own shader compiler (`d3dcompiler_47.dll`), with nothing else running: 0.5 to 0.8 s, red deserts with dunes 0.9 s (1.2 s before it was made lighter). The water of the seas 0.2 s. What made it lighter, with the same picture: where nothing lives, what is known not to change is written in as numbers (`stillOf` in `ownGround.js`), so the compiler leaves out grass, snow and woods; which way a slope faces is worked out once (`ways` in `walk/groundLook.js`); both sizes of clay plates come out of one loop (`dunes.js`).

Timed again on `try/editor` 4a8820224: red desert 1.05 s where the build before took 0.97 s beside it. The 0.08 s are the new lines of the shared sky, not this ground. Once a player has greened such a planet its ground needs all of its lines again: 1.2 s on a red desert (0.7 s without this branch), 0.9 s on black rock, 1.0 s on salt.

Tested: the whole suite in parts, before `try/editor` 4a8820224 was merged in; after that all tests of the space part, and again with b311299ec (1,469). Its only failures are the 23 of the language packs and 3 in `rules.test.js` and `skipNights.test.js`; those 3 fail on a clean `try/editor` 29c335abc too. In the built game, a ship that stands on Groombridge 34 II: the bay, its rocks and the waves are there. The update notice, wide and at phone width.

Not tested: a real graphics card and so the real speed, a phone, a whole flight down in the built game, walking about in the built game, a settlers' town looked at on such a world (that it stands dry is tested by numbers).

## Traps

- A planet the player has greened: the new ground is painted last, so it has to let the green through (`grownOver` in `ownGround.js`), and it stays bare only on running lava and round pools of brine. And what `stony` gives as a theme has no `colours`. Both were wrong at first, because every picture had been taken of planets where nothing lives. Look at both.
- Landing places keep their number, names, ids and uses: only the land round them is new.
- Don't read `ordinary.js` from `world/worldLook.js`: that pulls 470 files into the view of a world from space and breaks `world/turning.test.js`.
- Dark splinters in the sky of a picture: the camera was set down inside a large stone. The walker himself is kept out of it (tried from eight sides).
- `spires` needs `skin` 0.0045 in `light.py`, or its far shapes stay as heavy as the near one.
- Compile times taken while other things run come out several times too high.

## Not asked for

Tells the AI: none.
Blocks or limits: nobody walks through the big rocks and the pieces of ice (`solid` in `walk/scatter.js`). The trunks of the three new trees stop who walks as well (the owner's yes, 30 Dec): `trunk`, in the same file.

Added beyond "assets": land of its own in place of the shared hills, new ground for ice, salt, lava and black rock, waves on the seas of these worlds, loose stones in the planet's own colour, and trees from other worlds on green ones.

## Played through, 30 Dec

Branch `worlds/ordinary-planets-mends`. Every kind of planet was walked over in the test page, bare and greened, with feet, rocks and stones measured against the drawn ground. Fourteen kinds were then flown down to by day, two by night, five greened, two with a colony, with pictures at four heights and on foot.

Found and mended:

- **Feet up to 1.4 m in the ground in narrow gullies.** The walker went by points 1.5 m apart and the ground is drawn by points about 1.3 m apart. He now goes by the very triangles that are drawn (`netUnder` in `open/tiles.js`, used by `land/lie.js`), on every world but those with columns, which keep the old net.
- **Stones hanging over the lip of a cliff by up to 60 cm.** `edge` in `walk/strewn.js` looks to all four sides. Worst since: 21 cm.
- **The same rocks in the same spots at every landing place of every ordinary planet.** The seed was 0 for all. It now comes from the world and the place (`strews` in `open/ordinary.js`). Colonies and landing places of other worlds have seeds of their own by now.
- **Nearly every thin sky the same grey, and dark planets lost in haze.** `airOf(bars, soil, own)` in `walk/air.js`: over an ordinary world the dust has the world's colour, and is thinner over dark ground.
- **Snow under a red sun looked like sand, blue slate looked brown.** `whiteOf` in `walk/air.js`: what the eye takes for white goes by the sunlight as well there.
- **A planet found without air kept a black sky by day once it was given air**, unless that air was ours. `createHeavens` in `walk/heavensOn.js` went by how much *our* sky it was. This holds for every such world, not only ordinary ones. Ordinary worlds of ice get a clear blue sky then (`COLD` in `walk/heavens.js`): under a pale one of another colour their snow had no shadows.
- **Patches of bare ice lay in rows from high up.** One of the four noises in `open/glacier.js` is turned now.

- **On planets without air the sky turned grey-blue as soon as the ship lifted off, with a white line or a notch along the horizon.** The world as it is drawn from space showed behind the ground: its thin rim of air filled the sky, and its ball stood out over the edge. `bared` in `fly/planet.js` takes both away low down (set in `land/scene.js`).

Walked in the built game too: 61 Cygni III at night (getting out, walking), Lacaille 9352 V by day (getting out, walking, lifting off). No errors.

No fault after all: a see-through ship below 400 m. The pictures were taken before the ground had faded in; give it 0.9 s first.

Windows' compiler, whole ground shader: grey-blue slate 0.68 s, dirty ice 0.56 s.

Tools, in the project's own files under `ordinary-planets/tools/play/`: `probe.mjs` (measures), `kinds.mjs` (one planet of each kind), `down.mjs` (a way down with pictures; `HIGH=-20` for night, `PLOTS=2028` for a colony), `ab.py` and `grid.py` (sheets).

## The whole way down, 30 Dec

Branch `worlds/ordinary-planets-flights`. Eleven kinds were flown down to from 590 km in the test page, every picture kept and compared with the one before, the ground's mean colour by height.

Found and mended:

- **On ice the ground jumped from white to grey in 0.3 s at about 14 km**, where the world as drawn from space gives way to the ground itself. The two colour ice by different means. From high up `open/glacier.js` now takes the colours of the map, and goes over to its own between 14 and 1.5 km. In `land/scene.js` the ground is also laid over more slowly high up (1.8 s, near the ground 0.6 s as before; this holds for every world).
- **The last blue of a thin sky went out in one picture at about 10 km.** That came with `bared`: `fly/planet.js` left off drawing the rim too early.
- **Snow in low sun was bright blue.** `whiteOf` went by the sun's own red all evening. It now goes over to plain white as the sun sinks from 12 degrees to 0 (`walk/scene.js`).
- **An error stopped the flight if he reached the air at the moment the ground was half made.** `counted` in `land/scene.js` asked for things that weren't there yet. This holds for every world. Tried by coming down after every single step of making the ground: 2 of 482 steps failed before, none of 443 since.

- **Craters full of lava stood out as single orange diamonds from 8 to 12 km up.** One point of the coarse ground lay in a crater and glowed on its own. In `open/landforms.js` a crater glows once the ground is fine enough to show its shape.

- **Straight lines of light dots across lakes from 10 to 5 km up.** Where two pieces of the ground meet, the pale lake bed showed between their waters. On ordinary worlds the bed now has the water's own colour where it lies deeper than 4 to 9 m and not beside a shore (`makePiece` in `open/tiles.js`).

No fault after all: rivers of lava that seemed to appear in one go below 1 km. The recorder flew faster than the ground could be made. With as many pieces as the game takes in at 60 pictures a second they come in smoothly.

No fault either: square shores and white squares on lakes in the built game without a graphics card. The ground is late there; once it is there the shores are round.

In the built game, without a graphics card, each from about 600 km down to the ground: a planet of lava (landed, got out, walked), snow, water and canyons (landed, got out, climbed back in, took off). No errors. The lines on lakes were mended after that and looked at in the test page.

Left as it is, shared by every world: the ground of a moon without air is darker than the moon from space (18 to 12 km), and a cloud ends within a tenth of a second at full speed.

Tools, beside the others: `flight2.mjs` (records a flight), `jumps.py` (the greatest sudden changes, with pictures), `seam.py` (the ground's colour by height), `early.mjs` (comes down before the ground is made).

## Craters and white of ice from high up, 30 Dec

Branch `worlds/ice-from-high`, on top of the one above. On a planet of ice the ground turned flat and warm grey between 16 and 12 km, and the craters seen from space were gone.

- **The craters.** The land of ice planets is level and has none (`smooth` in `open/ordinary.js`), and still has none for landing and walking. From high up its pieces now take the light as if the very craters of the picture from space were there, by the same sums, and their colour too (`dent` in `open/height.js`, the normals in `open/tiles.js`). All of it where the points lie 110 m apart or more (about 12 km up), nothing below 25 m (about 3 km). No point of the ground is moved.
- **The white.** `open/glacier.js` capped the colour from high up at 1, so snow could not be as light as from space. The cap is gone.

The snow planet's mean colour by height, before: 230 at 24 km, 189 at 12 km, 178 at 2 km. Now: 229, 216, 178.

Cost: a piece of ice ground seen from high up takes about 2 ms longer to make, in the worker, not in the picture. No change to the shader but the cap.

The moon that is darker from close by has another cause: its ground has its craters already. Left as it is.

## Eighteen planets landed on, 30 Dec

Branch `worlds/ordinary-planets-landings`, on top of the one above. One planet of each kind was landed on in the built game: out, about 200 m on foot, a look round, back in where time allowed, and up. No errors in the console, nothing that flashed. Mended:

- **Stones with one side in the air.** A stone was set level, whatever the slope. By sums over the stones of five planets a third of those on slopes had a side more than a tenth of their size in the air; now 1 in 100, and none on level ground. `strewn.js` says how the ground rises under each stone, `lying` in `walk/outdoors.js` leans it half of that and sinks it as far as it needs. The bank of sand round it goes down with it.
- **Dark teeth and diamonds in the snow of steep ice.** Bare ice was chosen by the slope of the facet, so whole triangles changed colour. `open/glacier.js` now goes by the smooth slope, with an uneven edge.
- **Bright green patches up the feet of cliffs.** That was the sea itself: at a point of the net standing far out of the water its sheet was set 60 m under the ground, so between two points it climbed the cliff. `levelAt` in `open/tiles.js` keeps it level under the land. This holds for every world with water.
- **Landing places under water.** The eye worlds are drawn with a sea and land of their own by the graphics card (`fly/oddWorld.js` `groundOf`), as the home worlds are, and 84 of them had one to four landing places under it. They stand in `runtime/space/age/homeLandings.js` now, with two bays of TRAPPIST-1 and Wolf 1061. `scripts/space-age/home-landings/make.mjs` looks over these worlds too. Tests in node don't see this land. **Not covered:** eye worlds at the countless stars between the regions, which are made as he comes near and stand in no list. There the ship is put on the nearest dry ground, as before.

Seen and left: `make.mjs` still names the red shore of Alpha Centauri's fourth world. By the map it lies in the sea, but the place is raised out of it (`towns` in `open/height.js`): he lands and walks there in the built game. From 1,000 to 100 km up a bank of thin cloud over Groombridge 34 II ends in a straight line; that is how the cloud map is drawn there, on every world that uses it.

Flown again in the built game with the newest `try/editor`: down to Lacaille 9352 V from 560 km (craters and white stay until about 10 km, below that its own land takes over; pink at 5 km was the evening sun) and over the sea of Groombridge 34 II down to 700 m (no lines on the water). That way led over no lake, so lakes were seen on the test page only.

## Solid trunks, 30 Dec

Branch `worlds/solid-trunks`. The trunks of the three new trees stop somebody who walks (`trunk` and `off` of `THINGS`, `clear` in `walk/scatter.js`). Measured on the shapes between knee and head: a tenth of the tree's width from the trunk's own middle, which on two of the three stands a little beside the middle of the tree. Crowns, roots and small plants stop nobody. The trees of the Earth's kind were solid already.

- **Ships** land among them as before: `stands` leaves them out, and those under the ship make room for it.
- **Nobody is shut in.** `clear` goes on until he is free of every rock and trunk, up to six times. In 24 of the thickest woods that can come up, with rocks between, no spot he can stand on is cut off from the rest (`walk/scatter.test.js` keeps six of them).
- **One set down right on him.** After some kilometres on foot all is counted from another place and the woods round him are others. If he then stands deep in a trunk or a rock he is put beside it (`inside`, and `freed` in `land/scene.js`). For rocks that was a way to get stuck before.
- **Cost**: asking where he can stand takes about 4 millionths of a second in a thick wood, no more than before.

## The same land from far and near, 30 Dec

Branch `worlds/same-land-from-afar`. On the way down the land changed its shape. Two causes, on two kinds of worlds.

**Lava (Venus, the molten worlds).** Near the ground the lava lay in level steps of 5 m with banks between, as a swamp does, and far off it did not: so ridges rose out of a lake. Its crust was drawn from cells of 5 m with black rafts near by, and nearly plain from high up: so it went over into a leopard's coat, with speckles between.

- `bogged` in `open/bog.js`: lava lies on the land's own slope, at any fineness. `cracked` gives `dale` as well, how much a place lies in the dale of a wide river; there `open/height.js` keeps only the longest swells of the hills.
- `melt` in `walk/lava.js` is the one surface, from the air (`RIVERS_FAR` in `open/lines.js`) and from the bank, counted from the same spot of the globe. `px` says how much of it a point of the picture covers: what is smaller than that is there with its mean.

**Every other world.** A piece of ground gives way to four finer ones. Each knew how to sink to where the coarser one lay, but only between the coarser one's points: whatever shape the finer ground has and the coarser has not (`fine` in `open/height.js`, `landforms.js`, `canyons.js`) stood there from one picture to the next, and the light on it too. Greatest jumps in dots of a picture 1,710 wide: Aurora 46, dirty ice 41, dark water 21, blue glaciers and cracked shell 19 and 17; the light turned by 60 to 80 degrees.

- `makePiece` in `open/tiles.js` asks what the coarser piece really has, and keeps its lean in `was`. The vertex program of `open/scene.js` goes from the one to the other between 0.96 and 0.7 of the piece's range (before 0.78). The jump is 0 now, in height and in light, on all kinds; `open/ordinary.test.js` keeps watch.
- The great blades of ice and slate are there from 2.4 times their finest spacing on (before 5), towers in canyons where the points lie 130 m apart (before 60), wide crevasses a little earlier: what is there early is small when it comes.

Worlds of columns, with edges of their own (`onto`) and measured ones (the Earth, Mars) are as they were.

Cost: a piece takes about a quarter longer to make, in the worker and not in the picture (9.9 and 12.5 ms), and 10 KB more on the graphics card. As many triangles and pieces as before. A picture of Venus without a graphics card, before and after: from 2.5 km 2,983 and 2,903 ms, from 600 m 2,457 and 2,406, from 120 m 3,102 and 3,137 (measured before the last two mends below; after them, from 120 m, 4 to 7 in 100 slower than before).

Two things came to light once the lava was smooth: dark dotted lines where pieces meet (`walk/groundLook.js` took the hanging edge of a piece for a steep bank; only frozen plates need that now), and a speckled bed where lava has no surface of its own near by (`under_` in `open/lines.js`).

Left: narrow crevasses can't be shown before the points lie close enough. They open slowly now, between about 1.5 and 0.7 km.
