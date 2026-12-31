# A street of the Liss whose light is worked out beforehand

A trial: how near can we come to the concept pictures (`docs/design/races/cities/liss.md`), leaving their people aside? Fifty metres of shopping street by a canal at dusk, a small world of its own (`liss-street`). The city isn't touched by it. Not in the players' game; no words for the AI, no rules, no limits.

## State

- The street stands, can be walked (bridge and other bank too) and is peopled by the game's own Liss in clothes of this street.
- `hour: "dusk"` (`src/Game/Space/made/dusk.js`) works for every made world: `dusk: duskOf({ way })` in its description.
- Not measured: a phone, other PCs. Counted below.

## Why it looks as it does

1. **The light is worked out by a path tracer** (Blender's, from Python) and stored for each point of each shape. The game draws no lamp and no shadow there. That gives what cheap game lights can't: warm light that has bounced inside a shell, soft shade under a counter, a pool of light on the paving.
2. **Only what changes with where one stands is drawn**: gold, glass, polish, and a floor that mirrors the street (a second picture of it from below, half as wide), drawn out into streaks.
3. **Shapes are fine where the eye rests**: shells of ribs, fluted counters, leaves one by one, golden edges. About 1.6 million points.
4. **Few colours**: ivory, gold, turquoise, leaf green, one pink; blue above and peach low down.

## Files

| What | Where |
| --- | --- |
| Shapes: sheet, tube, lathe, box, ball, many leaves | `scripts/space-age/made-worlds/street/clay.py` |
| The street's things, each a function: `shop`, `bed`/`planted`, `parapet`, `bridge`, `boat`, `landing`, `tables`, `tower`, `hoop` | `street.py` beside it; what grows: `grown.py` |
| The light, and the packed file | `bake.py` beside it |
| Walks through it by script | `walk.mjs` beside it |
| The page to try it on | `try.js`, `tryBuild.mjs` beside it |
| Drawing it | `src/Game/Space/made/street/street.js`, `unpack.js` |
| Where people walk and what they do | `src/Game/Space/made/street/people.js` |
| Who they are, and their clothes | `folk.js`, `clothes.js` beside it |
| Their light doubles | `bakePeople.mjs`, then `scripts/space-age/crowd/pack.mjs` |

```bash
python bake.py lay <folder> --samples 14     # about 12 minutes on four cores; writes street.bin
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

Shell shops (`shelljewels`, `shellfood`, `shellvases`), planted beds (`strip0` to `strip2`, 4 m long and 6 m wide, and `stripend`), `planter` and `boat` are shapes of the Liss' kit: `put("shellfood", x, z, turn)`. A shop's opening looks to +z, so `Math.PI / 2` turns it to the west. A world that uses them says `laid: "street/liss/pieces.bin"` (12 MB).

- **How they get their light:** `pieces.py` works out for each point, for the thing standing alone, how much light its own lamps send there and how open it lies to all around. While drawing (`vLit` in `look.js`, `mfAir` in `fine.js`) the first is added when lamps burn, the second dims what sky, sun and city send. So they hold by day, at dusk and by night. Light that they throw on the paving is a line in the world's `light(...)`.
- **What they cost:** no piece, only triangles; everything stands in the city's one heap (`heap.js`). Near (to 9 or 10 m), to 25 or 30, to 80 or 100, and beyond: shop 92,000 / 24,000 / 6,500 / 1,000; bed 66,000 / 17,000 / 4,600 / 500. The canal street with 220 beds and 15 shops instead of the old bed: 7.28 million triangles, 7.17 before (dusk, maximum, 1504 × 856).
- **To make them anew:** `python pieces.py <folder> --samples 16` (100 s; `--only a,b` for some), then `node packPieces.mjs <folder> public/space-age/made/street/liss/pieces.bin`. A new thing: a function in `PIECES`, a line in `LAID` (how far it is seen, what is solid) and one in `AS` of `packPieces.mjs`.

## In the city now

- **Clothes:** `crowd-liss.bin` holds the city's 24 dressed looks, the five finished models and the street's 16 in flowing clothes (24 MB, packed with gzip; `readPack` opens packed and unpacked files). `node joinPeople.mjs <crowd without them> street/liss/people.bin <out>` joins two such files with the same movements; those of the street have 100 more to their number. `robes` in `crowd/peoples/liss.js` says who that is, how they walk and what they do instead of what would tear a long skirt; `who` how often each is seen (about 6 of 10). The same 16 faces also go about in the city's clothes. To give somebody these clothes elsewhere: `robed({ drawn, name, nth })` from `street/clothes.js` as `dressed`, or `node bakePeople.mjs` for light doubles.
- **West bank of the canal street:** two walks, by the shops and by the bed, and between them, 34 m west of the middle of the water, `isle` (a round bed with a lamp) and `cafe` (a table for three under a roof like a shell). `ISLES` in `worlds/liss-city.js` says where; they keep away from bridges, the market's way and the teleporters. A keeper stands behind each shell shop, and two can stand before it.
- **Cost, maximum, 1504 x 856, the same view without people:** 6.95 million triangles before the beds, tables and new leaves, 7.52 after; 124 and 128 pieces. With 750 people 9.0 to 9.4 million in 157 to 171 pieces. Not measured on a graphics card.
- **Fades:** what has its own light changes its fineness over the last 6 % of a distance (`look.js`, `in_`), else dots show in the leaves.

## People close by, and whoever sits

- **A fifth fineness** (`CLOSE` in `crowd/figures.js`, 3.6 m): 17,000 triangles and 7,000 of hair, with a picture of 1024 x 1024 dots. `LEVELS` in `bakePeople.mjs`: each pair is a shape of its own, each single number one skin. Looks with four finenesses go on as before; looks with as many finenesses and the same size of picture are drawn together.
- **Skirts on a bench:** the clothes are put together anew when somebody sits, and the dress came back under the skirt. `cut` and `covered` in `street/clothes.js` therefore hang on `setIndex` itself. The doubles keep corners where the cloth goes over from one bone to the next (`limbs` in `crowd/bake.js`), else a lap breaks into boards.
- **To make them anew:** `bakePeople.mjs <folder> <numbers>` (about a minute each; three at once), `<folder> moves`, `crowd/pack.mjs`, `joinPeople.mjs`.
- **Towers and ships:** `ledge`, `tower` in `street.py`, ships in `kitShips.js`. With them the page draws 3.6 million triangles at its start (3.4 before).

## Things that grow (the family of all Liss places)

Everything that stands about is grown out of coral, shell, light and water; nothing of it may come from Earth, seen at arm's length and from every side a walker can reach.

- **`grown.py`** beside `street.py` has the shapes: `cup`, `ribbons`, `belltree`, `clambed`, `seat`, `table`, `parasol`, `hangbell`, `seabell` (a light for a way), `twinbell` (a light for squares), `pillar`, `comb` (the shelves of a shop) and `bar`. A look at them: `bake.py look`.
- **Single pieces for any world:** the names and what is solid of each are in `street/laid.js`. A world says `laid: "street/liss/pieces.bin"`, its kit gives `...laidShapes()` (`kit.js`), and it puts them by name. Light that a lamp throws on the ground is a line of its own in the world's `light(...)`.
- **The city's lamps** on squares are `lamppost` out of this family, at the same spots as the golden ones. Columns, shopfronts and paving of the city are the old ones, on purpose, until after the release (NEXT).
- **Ships** over the street fly (`lanes` in `worlds/liss-street.js`): two rays through the ring, two pearls, a ferry, a carrier. Nothing hangs still in the sky.
- **The full light** takes about twelve minutes and up to 11 GB: run nothing heavy beside it. `--near "x0,x1,y0,y1;…"` works the light out only there, for a quick look.

- **What they cost in the city** (counted, dusk, maximum, 1504 x 856, 250 people, two views of the canal street): 11.2 and 11.3 million triangles with the new things, 9.7 with the old ones. The street alone: 6.0 million at its start.

Added unasked: a table with a bowl of light and a pot of green in the boat, bubbles of light over it, the quay's low wall and the veil of light as single pieces.

## NEXT (after the release into the game)

1. **Columns, paving and upper stems of the city in the new family:** built, seen in three pictures, then taken out again to wait. They come back with `git revert` of the commit "City keeps its columns and paving for now", or by its patch. To do then: the columns paler (they looked a little like bark), their number (404 of them, about 2.5 million triangles too many in the long views), and the paving's scales looked at while moving, far off and at a flat angle.
2. **Shopfronts of the city:** `liss-later/shops.patch` (rolled lips of shell, sea fans, a door of two crossing stems, light in the ribs) for `scripts/space-age/made-worlds/inside/shops.py`. Two were baked and looked good alone, neither was judged in the city. All eight have to be baked anew (2.5 minutes each). The entered shops and halls have golden arches of their own.
3. **The street's light in two parts,** so that day and night can pass there: what lamps and lit rooms give, and how open each point is to the sky without the colour of an hour (as `vLit` in `laid.js`). `liss-later/two-lights.patch` for `bake.py` begins it (both of its passes ran, what comes after them hasn't been seen): it lays the light a second time under an even white sky, and puts how open a point is into the empty fourth byte of its colour (for the floors into the fourth number). Then `street.js` takes `dusk sky x open` away from the stored light and puts the hour's sky in its place, so that dusk stays exactly as it is. The clock (`scene.js`, `goes`) stands still for the street until then.
4. The towers behind the street are the old ones; they change with the city's.
5. Pictures a second with the new things in the city: not measured. The street alone ran at 143 to 144 at maximum on one PC, probably that screen's own limit. Phone and Windows elsewhere: not measured.
6. Open: the clothes in the city as they are, or everybody in the flowing ones (`who` in `crowd/peoples/liss.js`: 0.7 becomes 0). Other lengths and cuts.
