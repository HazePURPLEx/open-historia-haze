# A street of the Liss whose light is worked out beforehand

A trial: how near can we come to the concept pictures (`docs/design/races/cities/liss.md`), leaving their people aside? Fifty metres of shopping street by a canal at dusk, a small world of its own (`liss-street`). The city isn't touched by it. Not in the players' game; no words for the AI, no rules, no limits.

## State

- The street stands, can be walked (bridge and other bank too) and is peopled by the game's own Liss in clothes of this street.
- `hour: "dusk"` (`src/Game/Space/made/dusk.js`) works for every made world: `dusk: duskOf({ way })` in its description.
- Not measured: a real graphics card, a phone, Windows. Counted only, below.

## Why it looks as it does

1. **The light is worked out by a path tracer** (Blender's, from Python) and stored for each point of each shape. The game draws no lamp and no shadow there. That gives what cheap game lights can't: warm light that has bounced inside a shell, soft shade under a counter, a pool of light on the paving.
2. **Only what changes with where one stands is drawn**: gold, glass, polish, and a floor that mirrors the street (a second picture of it from below, half as wide), drawn out into streaks.
3. **Shapes are fine where the eye rests**: shells of ribs, fluted counters, leaves one by one, golden edges. About 1.6 million points.
4. **Few colours**: ivory, gold, turquoise, leaf green, one pink; blue above and peach low down.

## Files

| What | Where |
| --- | --- |
| Shapes: sheet, tube, lathe, box, ball, many leaves | `scripts/space-age/made-worlds/street/clay.py` |
| The street's things, each a function: `shop`, `shell`, `fan`, `counter`, `lamp`, `bed`/`planted`, `parapet`, `bridge`, `boat`, `tables`, `tower`, `hoop`, `craft`, `palm`, `vines` | `street.py` beside it |
| The light, and the packed file | `bake.py` beside it |
| Walks through it by script | `walk.mjs` beside it |
| The page to try it on | `try.js`, `tryBuild.mjs` beside it |
| Drawing it | `src/Game/Space/made/street/street.js`, `unpack.js` |
| Where people walk and what they do | `src/Game/Space/made/street/people.js` |
| Who they are, and their clothes | `folk.js`, `clothes.js` beside it |
| Their light doubles | `bakePeople.mjs`, then `scripts/space-age/crowd/pack.mjs` |

```bash
python bake.py lay <folder> --samples 16     # about 2 minutes on four cores (40 samples: 5 minutes); writes street.bin
python bake.py pack <folder>                 # street.bin again out of the light that is there (after a change of solids)
node walk.mjs <folder>/street.bin            # nobody may get out or get stuck
node scripts/space-age/made-worlds/shoot.mjs <out> <shots.json> <name>   # world "liss-street", hour "dusk"
node tryBuild.mjs <folder> <picture.jpg>     # the page, as a folder of files
```

Needs `pip install bpy numpy scipy pillow`, and `meshoptimizer` for the people (`MESHOPT`).

## The clothes

`clothes.js` makes a long pleated skirt on whoever wears it (measured on their own hips, goes with both legs), a golden belt and hem, a pleated top for her, and uses the cloth over the shoulder and the bronze of `races/liss.js`. Faces, bodies, hair and skin stay as they are.

- One of the game's whole people: `looks: (row) => robed(row)` with `row` = `{ kind: "liss", drawn, name, nth }`. `nth` says which clothes (`nth / 2`, eight kinds each) and, as before, which head and skin (every third is blue).
- A crowd: `folk.js` in the place of `peoples/liss.js` (`people`, and `people.pack` for the file). Sixteen looks, 12 MB.
- Another people: other colours in `HER` and `HIM`.

## What it costs (counted, at maximum, 1504 × 856)

| | pieces | triangles |
| --- | --- | --- |
| The street without people | 243 | 5.5 million |
| With 56 people | about 390 to 440 | 6.0 to 6.2 million |
| For comparison: the city's canal street without people | 688 | 5.9 million |

The street itself has 1.9 million triangles; they are drawn once, once more for the floor and once for the water. Files: street 16 MB, people 12 MB. Opening: about 0.2 s of work for the unpacking.

## Traps

- Look which way each sheet faces: the light is taken on the side of its normal. A sheet the wrong way round is black or lit from inside the wall.
- Leaves throw no lamp shadows in the light run: they looked like dirt. Grooves take the light of their crest (`lit`).
- The light is smoothed before it is stored; judge it only after that.
- Gold needs roughness that grows with distance, or it glitters.
- A door in `people.js` must lie more than a metre from the way, or whoever comes out stays half see-through.
- `trim()` of `races/liss.js` only once per piece: twice, and the shader doesn't compile and the piece isn't drawn at all.
- The light holds for one hour of the day. By day it needs a second run.

## Its things in a whole city (`street/laid.js`)

Shell shops (`shelljewels`, `shellfood`, `shellvases`), planted beds (`strip0` to `strip2`, 4 m long and 6 m wide, and `stripend`), `planter` and `boat` are shapes of the Liss' kit: `put("shellfood", x, z, turn)`. A shop's opening looks to +z, so `Math.PI / 2` turns it to the west. A world that uses them says `laid: "street/liss/pieces.bin"` (3.3 MB).

- **How they get their light:** `pieces.py` works out for each point, for the thing standing alone, how much light its own lamps send there and how open it lies to all around. While drawing (`vLit` in `look.js`, `mfAir` in `fine.js`) the first is added when lamps burn, the second dims what sky, sun and city send. So they hold by day, at dusk and by night. Light that they throw on the paving is a line in the world's `light(...)`.
- **What they cost:** no piece, only triangles; everything stands in the city's one heap (`heap.js`). Near, 11 to 34, to 120 and beyond: shop 65,000 / 19,000 / 5,000 / 1,000; bed 19,000 / 7,000 / 1,800 / 330. The canal street with 220 beds and 15 shops instead of the old bed: 7.28 million triangles, 7.17 before (dusk, maximum, 1504 × 856).
- **To make them anew:** `python pieces.py <folder> --samples 32` (25 s), then `node packPieces.mjs <folder> public/space-age/made/street/liss/pieces.bin`. A new thing: a function in `PIECES`, a line in `LAID` (how far it is seen, what is solid) and one in `AS` of `packPieces.mjs`.

## NEXT

1. In the city: sellers behind the counters of the shell shops, planters on the east bank and the squares, boats on the canal, a bow of a bridge like the street's.
2. The other bank's paving, the street's end behind the start (bare), nearer palms with rounder trunks.
3. Towers and ships are the plainest part of the picture.
4. A second light for the day.
5. Whole models for whoever stands close (the page has only light doubles, which show their corners within a metre or two).
