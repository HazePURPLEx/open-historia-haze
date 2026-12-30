# The suns

Every star was drawn by itself before: plain ones with a cloudy skin, giants with smooth swirls, and those of other stars seen from a ship were our own Sun with a tint over it. Now all of them wear one skin.

## How it is made
- `src/Game/Space/zoom/sunSkin.js`: one small picture (512 by 512) of cells, cloud and threads, worked out once in slices of about 5 ms, laid over a star from three sides in several sizes. `SUN_KINDS` has one row for each kind: the size of its cells, how dark they meet, its spots, its fire, its three colours.
- `src/Game/Space/zoom/sunCoat.js`: on the map, in the sky and on cards that skin is drawn once, on the six sides of a box round the star, and turned with it. See below.
- `zoom/sky.js` (`fireOf`): the plain stars and the giant on the map, and the star on the cards of the great works.
- `zoom/oddSuns.js`: the eight others, on the map, round a ship and in the sky over the ground.
- `fly/system/sun.js`: the ball he flies up to.
- **Stars that touch:** the old sum for how fast they go round was cut off at a fixed distance, inside the stars. That was the straight crease. It is cut off farther out now. The neck is wider, and no longer coloured by how hard it is pulled there, which had made it red. The light round both is worked out from both at once, so there is no seam.

## The planet beside one, on the map
Two old faults of the planet he is at, seen best on worlds of lava:
- `zoom/zoomView.js`: the fine ball (`world/globeGl.js`) was as wide everywhere as in the middle of the picture, and the small ball under it (`sky.js`) as wide as it is seen from there. Below the middle the small one stood out round the fine one, as a second rim. Both go by `here.k` now.
- `world/globeGl.js`: the colours of its ground, and how it glows, were read at their finest at every size. Seen small, lava broke up into squares. They have smaller copies now, and it takes the one that fits. Close by nothing changes.

## Which way a star lies
Everything flat round a star on the map lies on the ground its worlds go round on: `UP` in `oddSuns.js`. The flattened star and its gas leaned about 22 degrees across it, and so did the way two that touch go round; both take `UP` now. The flattened star is 1.33 times as wide as high (it was 1.56, and its own text says a third), blue-white as a star of its heat is, and its gas begins at its skin and ends inside the first of its worlds' paths.

## What it costs to draw
At first every dot asked for the skin's picture some fifteen times, and a sun that filled the screen took up to 20 times as long as the old one. Now the skin is drawn once (`sunCoat.js`): coarse in the first picture, then 128 to 1,024 dots across for each side, as wide as the star is seen, at most 512 by 512 dots of it with each picture of the game. Two lots of cells lie there, and each place goes from one to the other, so it still boils. It takes 2 to 8 MB on the graphics card, 32 for a star that fills the screen, and lets go of it when he goes farther off.

Thousandths of a second for one picture of 1280 by 720, without a graphics card. "Close": as near as the map lets him come.

| | Small (12 dots), before / first / now | Close, before / now | Filling the screen (800), before / first / now |
|---|---|---|---|
| Like the Sun | 3 / 3 / 2 | 31 / 52 | 32 / 765 / 79 |
| Orange, red | 3 / 4 / 3 | 32 / 44, 35 | 32 / 776 / 83 |
| White, white dwarf | 3 / - / 2 | 31, 23 / 58, 20 | 32 / - / 59 |
| Red giant | 4 / 3 / 2 | 55 / 92 | 56 / 561 / 60 |
| Brown dwarf | 1 / 3 / 2 | 8 / 10 | 71 / 1019 / 56 |
| Two that touch | 2 / 4 / 2 | 120 / 99 | 205 / 651 / 166 |
| Hypergiant | 1 / 2 / 2 | 117 / 68 | 118 / 542 / 71 |
| Blue | 1 / 3 / 2 | 70 / 96 | 71 / 655 / 55 |
| Spiral | 7 / 11 / 11 | 48 / 67 | 47 / 615 / 81 |
| Pulsar | 42 / 110 / 53 | 54 / 75 | 54 / 589 / 99 |
| Flattened | 3 / 4 / 2 | 91 / 90 | 91 / 752 / 105 |
| Magnetar | 5 / 8 / 7 | 19 / 38 | 69 / 568 / 72 |

The whole map, the same way, before and now: all of a star's worlds 44 and 45; many stars in sight 88 and 93; as close as can be to a star like the Sun 62 and 83, to a giant with a white dwarf 132 and 168, to two that touch 156 and 136, to a brown dwarf 54 and 53. Close by from a ship it is as it was (about 0.5 to 1.6 s for the ball alone, both).

## Windows' compiler
Seconds, before and now, with the way of `windows-shaders.md` (branch of pull request 65). The loops that are left end at `+ still`. The skin that is drawn once adds 0.04 (0.06 for the brown dwarf's).

| | Before | Now |
|---|---|---|
| The ball close by | 1.65 | 0.19 (0.31 in another run) |
| Hypergiant | 0.48 | 0.05 |
| Flattened | 0.39 | 0.10 |
| Brown dwarf | 0.21 | 0.14 |
| Two that touch | 0.16 | 0.12 |
| Pulsar | 0.10 | 0.13 |
| Plain stars and giant | 0.10 | 0.11 |
| Blue, magnetar, spiral | not timed | 0.06, 0.06, 0.08 |
| The fine ball of a planet (`globeGl.js`) | 1.55 | 1.43 |

## Traps
- Ask for the picture with `textureLod` only. `texture2D` inside an `if` is slow or wrong on Windows.
- It was never measured on a real graphics card.
- A sun drawn a single time shows the coarse skin: it gets finer with the next pictures.
- What is the same for every dot (spots, arches, how the ball is turned) is worked out in JavaScript or for the corners, never again for each dot.
- Till the picture is ready (under half a second, once) a star is smooth.

## Stars seen from a ship, a station and the ground
Every star but the Sun used to be a flat white patch there. Its light was laid over it, and a station's window (`stations/beyond.js`) and a ship's (`aboard/look.js`) then made the finished picture brighter still.
- From a ship (`fly/star.js`, `fly/earth.js`) the light of a star that isn't the Sun lies behind it. Plain stars are the map's ball too (`createRound`).
- Windows keep the colour of what is bright and brighten it less.
- On the ground (`walk/oddSky.js`, `BRIGHT`) a star is only as bright as a day's sky needs: the eye's own curve turns anything brighter white. Plain stars wide enough to have a surface get one (`walk/heavensOn.js`).
- A station's view is drawn a single time. So it waits for the picture (`tileThere`) and asks for the finest skin at once (`drawnOnce`).
- A pair that touches is a pair as well when he flies up to it (`pair: true` in `zoom/oddSuns.js`).

## The two suns of the Liss
`jewel` in `zoom/oddSuns.js` and `oddStars.js`; only Calal (`r165-3`) has it (`OWN` in `farStars.js`). Two balls, 3.7 half widths apart. The ground they circle on is seen from 44 degrees, so that they are never nearer than 2.66 to each other in the picture, and together they are 1.8 wide: there is always a gap. The ground of their world has one light, from the middle between them.

## What it costs
Drawing cost in a square of 700 dots, without a graphics card, before and now, in thousandths of a second: from a ship two that touch 56 and 59, an orange star 24 and 32, a red giant 21 and 33; on the ground no difference to be told from chance (300 to 380 both).

## Tools
`/mnt/project-files/suns/tools/`: `go.mjs` draws any kind at any size, `map.mjs` the game's own map at any star, `take.mjs` writes the shaders out to be timed, `live.mjs` waits till the planets have their skins and can drag the map, `bench.mjs` times each kind, `cost.mjs` the whole map, `ground.mjs` draws one as the sky over the ground and round a ship does.
