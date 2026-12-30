# The suns

Every star was drawn by itself before: plain ones with a cloudy skin, giants with smooth swirls, and those of other stars seen from a ship were our own Sun with a tint over it. Now all of them wear one skin.

## How it is made
- `src/Game/Space/zoom/sunSkin.js`: one small picture (512 by 512) of cells, cloud and threads, worked out once in slices of about 5 ms, laid over a star from three sides in several sizes. `SUN_KINDS` has one row for each kind: the size of its cells, how dark they meet, its spots, its fire, its three colours.
- `zoom/sky.js` (`fireOf`): the plain stars and the giant on the map, and the star on the cards of the great works.
- `zoom/oddSuns.js`: the eight others, on the map, round a ship and in the sky over the ground.
- `fly/system/sun.js`: the ball he flies up to.
- **Stars that touch:** the old sum for how fast they go round was cut off at a fixed distance, inside the stars. That was the straight crease. It is cut off farther out now. The neck is wider, and no longer coloured by how hard it is pulled there, which had made it red. The light round both is worked out from both at once, so there is no seam.

## Windows' compiler
Seconds, before and now, with the way of `windows-shaders.md` (branch of pull request 65). Nothing asks for noise in a loop any more, and the loops that are left end at `+ still`.

| | Before | Now |
|---|---|---|
| The ball close by | 1.65 | 0.20 |
| Hypergiant | 0.48 | 0.09 |
| Flattened | 0.39 | 0.17 |
| Brown dwarf | 0.21 | 0.12 |
| Two that touch | 0.16 | 0.11 |
| Pulsar | 0.10 | 0.16 |
| Plain stars and giant | 0.10 | 0.18 |

## Traps
- Ask for the picture with `textureLod` only. `texture2D` inside an `if` is slow or wrong on Windows.
- Without a graphics card these take longer for one picture than before, as reading pictures is slow there. It was never measured on a real card.
- Till the picture is ready (under half a second, once) a star is smooth.
- A pair that touches is still one round ball when he flies up to it (`system/picture.js`): not part of this.

## Tools
`/mnt/project-files/suns/tools/`: `go.mjs` draws any kind at any size, `map.mjs` the game's own map at any star, `take.mjs` writes the shaders out to be timed.
