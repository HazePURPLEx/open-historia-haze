# Empty planets as made worlds: where it stands

All 27 ordinary kinds, the giants' moons in seven looks and the ten worlds of our own Sun are made (`src/Game/Space/made/kinds/`), each with a night. All of it is joined to the game behind the switch `VITE_MADE_WORLDS=1` (see "In the game"); players get all new worlds in one update.

- Look at some: `GRAPHICS=high node scripts/space-age/made-worlds/kinds.mjs <folder> start,near,right,hill p:trappist-1:1`. Page to walk on: `wildBuild.mjs`. Tests: `kinds.test.js`.
- `kinds/parts.js` `settled`: `with` (smaller things round a mark), `over` (he looks down over a drop), `water` (he looks at a shore), `facing` (how far off the sun he looks as he arrives), `broad` and `foot` of a mark. He starts where the sun reaches the ground.
- More of `settled`: `brink` (at the very edge, looking along it), `toward` and `free` (which way he looks, and no land higher there: moons, `underGiant`), `beside` ([[row of `land`, name], …] with `water`: he comes down at the edge of such places, as over a rift of lava).
- `HOUR=night` photographs the night, `AT=lng,lat` another place of the planet. One globe from space: `globe.mjs <file.png> <place>`.
- `skyOf`: `seen` is how bright the picture is; worlds of black stone need more.

## In the game (2 January 2027, `claude/project-thread-w0timo`)
Which places: `made/join/kindsIn.js`, `KINDS_IN` (kinds of planets and looks of moons) and `SUNS_IN` (the Sun's). A name taken out of a list gives that world its old look back. Left out on purpose: the homes of peoples, and every world that is one of a kind. With nothing or `liss` in the switch no planet changes.

- **Every shape of land a page shows is there** (`NARROW` in `join/heights.js`; `kindsIn.test.js` finds one that is missing). Rifts, canyons, gorges, furrows, coasts, ripples, pancakes, islands and pools are new in it.
- **Lava, acid and brine** lie level at the height the description gives them, and are ground one walks on. They hurt nobody. The glow on the ground lies where the globe's glow is.
- **The worlds' own looks** (`made/ownLook.js`: ice one sees into, molten, layered) are drawn on the ball (`onBall` in `join/ground.js`).
- **Seas** keep the coasts and the depth of the world's own map.
- **From space:** the globe has the mean colour of the real land, with its slopes and mountains (`groundMean` in `join/fromSpace.js`), and no white poles where the ground knows no ice.
- **Tools:** `agree.mjs` photographs one place from space to the ground and says how far the colours are apart and what it takes to draw; `rooms.mjs` counts where a ship finds room, today and now.

Landing: every named place has room within six kilometres, on all of them. Of 100 places spread over a whole world clearly fewer have room right below the ship than today on rivers of fire (85, was 98), yellow sands (84, was 100), cratered plains (87, was 98), the furrowed moon (85, was 95) and Pluto (74, was 95); on most others there are more. Where there is none the ship takes the nearest, as it always did. On Mars a ship can land at all 32 named places, as today. At "Its largest moon" of Kapteyn's Star there is no room, and there is none today either.

## What gives a bare world its mood
1. A low sun, 7 to 15 degrees, in the picture as he arrives.
2. Haze in layers: `far` 3000 to 5000, `deep` 150 to 300.
3. A sky and shade in a cool colour against warm ground, or the other way round.
4. Something high on the horizon (`mesas`, `cones`, `stacks`).
5. Something that moves: `plumes`, with `spin` they are whirls of dust that wander.

## Changed in the shared builder
- `look.js` (high graphics): the ground near him has depth and throws small shadows by the height of its surface (`sunk`); under a low sun its grain is softer.
- `far.js`, `scene.js`: hills throw their shade over the plain where there is no city (`hillDepth`).
- `heavens.js`: a sun that stands large is a glowing disc, darker to its rim.
- `weather.js`: more puffs in a column.
- Before: softer cloud edges, wider nets softened where there are no towns, `ember` and `ice` in `net.js` are 12 and 13.

- `ownLook.js`: `molten` (cracks glow on level ground, walls only catch the light), `layered`; lava lights what stands near it (`lavaUp` in look.js).
- `heavens.js`, `scene.js`: `sky.heavens.sun` says where the star stands for what hangs in the sky, if the ground has its light from elsewhere (by night).
- `land.js`: a row's `where` may have a third part that changes the named shape's numbers for that row.
- `onGlobe.js`, land shape `pools`: lakes of lava lie on the ground where the map from space shows them.

## Nights
`kinds/night.js` `nightOf` gives every kind one: a moon's giant stands full and lights the ground, elsewhere the stars do, over lava the lava does. `ofPlace.js` adds it unless the kind has its own `night` (rivers of fire). The night is only in the descriptions and pictures so far: the page to walk on shows the day, and nothing tells yet which hour it is on a planet.

## Our own Sun's worlds
Only what is really there: no crystals, no arches, no traces of others (`traces` is for other stars). Sizes and distances are drawn together so that one can walk to them.

## How wide the shapes of `landWild.js` are, for joining them to real worlds
cones, blisters: `wide[1]`. flows, pieces, downs, crevasses: `wide`. blades, yardangs: `wide` across, times `long` along. veins: `half` times 5. coast: always wide. rifts: `half` times 2. pancakes: `wide[1]`.

## Measured without a graphics card
0.8 to 2.9 million triangles in the first view, 17 to 23 programs, up to 350 pieces. The first picture takes 2 to 6 s (frozen plains up to 9 s with three browsers at once).

## Weak, to be mended
Mild, deep blue and dark shores go over the limits of 2.5 million triangles or 330 pieces in some views with high graphics.

## NEXT
1. **Weak points in the game**, see `empty-planets-joined.md` under "Open".
2. **Five worlds that are one of a kind**, one at a time, with today's land and named sights kept and only light, surfaces and mood raised; a picture of before and after each: `p:teegardens-star:1` (an eye of water in ice, first), `p:ross-248:4` (auroras), `p:van-maanens-star:2` (diamond), `p:sirius:3` (broken), `p:61-cygni:6` (the dry twin). Today's look: `src/Game/Space/world/exotic.js`, `exoticGl.js`. They have no kind yet: `madeOf` gives null.
3. **Special worlds without a people that still have the old look** (not begun): frozen sea `p:proxima-centauri:3`, molten crust `p:alpha-centauri:1`, red land `p:alpha-centauri:4`, glass `p:barnards-star:4`, yellow moon `p:wolf-359:5`, lost works `p:lalande-21185:3`, rose salt lakes `p:ross-154:3`, basalt coast `p:61-cygni:2`, hot springs `p:procyon:4`, coral land `p:tau-ceti:3`, living light `p:eta-cassiopeiae:4`, great swamp `p:delta-pavonis:3`, sea of lilies `p:trappist-1:4`.
4. A choice of day and night on the page (`wildTry.js`), if wanted.
5. `pull` in the kinds' files is overruled by the branch claude/project-thread-3cnyvr (jumping and driving) and can go once that has joined.

### How to add a kind
Write `kinds/<name>.js`: `export default (p) => settled(say, p, marks, options)`; take a near relative as the pattern (`redDesert.js` dry, `blueGlaciers.js` ice, `mild.js` alive, `riversOfFire.js` lava). Enter it in `kinds/index.js` under the kind's name from `world/worldTypes.js`; a planet of its own goes in under its key. Put one example in `kinds.test.js` if it isn't found by itself. Photograph `start,near,hill,down`, day and night, look at each picture as a stranger would, then run `node --test src/Game/Space/made/kinds.test.js`.
Traps: a new row in `land` shifts the numbers in `where` and `rays`, so put it last; steep narrow edges turn into teeth far off; fine `pieces` turn into dots from above; name the `skin` of the first `ground` row, else it is sand.

Tests: all 170 of `kinds.test.js` pass. In `made.test.js` eight fail (`liss-doings`, `liss-venues`), from the city's branch.
Not tested: a phone, Windows' compiler, long walks, the full `npm test`.

## The ground at one's feet

`join/underfoot.js`, for every world with `whole: true`. Each of its four `skins` has a photograph of its own within about 45 m, in the world's own colours; where the description has pebbles, loose stones and bare rock (or ice) show through in patches, and the pebbles lie in two sizes. A description can choose what shows through: `underfoot: { scree, ledge }`, with a name of `GROUNDS` or `""` for nothing; `underfoot: false` gives a ground without photographs (glass). Grass has one only where it is the first of the four; bark and cloth have none and look as before, and so does all of it until the pictures have come. Cost, measured only with software drawing (Blue glaciers, one view each): a picture takes 20 to 31% longer than before; not yet measured on a graphics card.
