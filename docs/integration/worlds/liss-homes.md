# Homes to buy in the city of the Liss

Three homes stand in the city, each with a door that is open, furnished rooms, and a price. Whoever buys one owns an ordinary property.

| Home | Where | Price (proposal) |
|---|---|---|
| Garden flat | ground floor of a round house with planted balconies, terrace west of the arrival square | 100,000 cr |
| House with the bent roof | terrace over the water, east of the square | 350,000 cr |
| Villa under the shell | its own terrace on a stem, north-east of that | 1,000,000 cr |

## Rules, all proposals until the owner says yes

- Paid at once, in credits. No mortgage, no upkeep, no way to lose it.
- On the sheet it is a property like any other (Properties: name, where, worth, what it has). It can be renamed, let or parted with there. Once it is off the sheet, the home is for sale again.
- "Live here" makes it the one home he lives in, as the game has it for every property.
- Nothing new is told to the AI. A property of his is in his list of things as every property is; that list went to it before.
- Walking in and looking round is free before he buys.
- A teleporter stands on the west and on the east terrace.

## What hangs on the price

Nothing here was changed with the prices; it follows from them.

- What he paid and what it is worth stand on his sheet in the money of the scenario, at the rule "credit" (1,000 pounds to a credit unless the scenario says otherwise): 100 million, 350 million and 1 billion pounds. That counts in what he is worth.
- Where a scenario lets houses rise in worth every year, it rises with them.
- No upkeep, no mortgage. Rent is what the player writes in himself; nothing works it out from the price.
- No button sells it. Parted with through the Advisor, he gets what was agreed, in the money of the Earth.
- Once it is off his sheet it is for sale again at the full price.

## Where things are

| What | File |
|---|---|
| Shapes, lamps, where things stand | `scripts/space-age/made-worlds/inside/homes.py` |
| Floors, walls in folds, seats, beds, baths, lights, strands of pearl | `scripts/space-age/made-worlds/inside/seahome.py` |
| The family they come from, shared with the dusk street, the city and the islands | `scripts/space-age/made-worlds/street/grown.py` (owned by the dusk street's branch: change it there) |
| Floors of boards, panelled walls, bookcases: for homes of other peoples | `scripts/space-age/made-worlds/inside/homely.py` |
| Light, points, pictures (made, never edited) | `public/space-age/made/inside/liss/{shore,villa,flats}*` |
| How they are drawn near by | `src/Game/Space/made/inside/insides.js`, `homes` |
| From 150 m on, and which walls are solid | `src/Game/Space/made/kitHomes.js` |
| What stands in them and is solid (made, never edited) | `src/Game/Space/made/homeStops.js`: `python3 homes.py <file>` writes it |
| Terraces, ways, trees, lamps, doors | `src/Game/Space/made/doings/liss/homes.js` |
| Prices | `HOME_PRICES` at the top of `src/runtime/space/age/cityHomes.js`: whole credits, one number for each home, changed nowhere else |
| Names, what is written when one is bought | the same file (kept in `age.homes`) |
| The panel at the door | `Home` in `src/Game/Space/made/doings/CityWalk.jsx` |

## To change or add one

1. Shape it in `homes.py`: what is under `with outside(k):` is the outside. Nothing farther than 15.9 m from its middle (the points are kept in 16 bits).
2. `python3 bake.py liss <name> <folder> --samples 32` (in `scripts/space-age/made-worlds/inside`, needs `bpy`, `art.webp` in the folder). It takes 6 to 10 minutes on four processors; what the game can't read is said at once. It is finished when the line with "MB" has come. Copy `.bin`, `-light.webp`, `-round.webp`.
3. `python3 homes.py ../../../../src/Game/Space/made/homeStops.js` for what is solid; far shape and walls in `kitHomes.js`, place in `liss/homes.js`, price in `cityHomes.js`.
4. `node scripts/space-age/city-life/solid.mjs homes,flats` (nothing may be walked through but leaves), then `build.mjs` and `home.mjs` (looks, buys, moves in, walks in), then photographs with `made-worlds/shoot.mjs`.

Another people gets homes the same way: its own list in `cityHomes.js`, its own `doings/<people>/homes.js`.

## Traps

- Water is drawn as something clear that mirrors. Its colour is a sheet of light under it.
- `dim` in a home's `box`: how bright its light is taken in the game; the pale walls burn out without it.
- A floor with stone laid into it comes through the floor of a house: homes stand on `terrace`, which is bare in the middle and 3 cm lower.
- A wall behind a niche hides it: the niche's `field` is the wall there.

## State and NEXT

Done: all three homes stand in the city with their light, were looked at from inside the game at dusk, and bought and walked into by script. Since 31 December, 18:30, their insides are of mother of pearl: the garden flat green, the house with the bent roof blue, the villa violet and rose. From inside, a picture takes 93 to 147 draw calls and 3.9 to 7.6 million triangles at maximum (the city round about included; before it was 3.5 to 7.0). Files of all three together: 10.2 MB. Not looked at anew: day and night, the change to the far shape, low and medium.

Next:

1. Measure on a real graphics card (budget: never under 90 pictures a second at maximum), and the loading there.
2. The interface strings of the homes are not in `public/lang/catalog-en.json`, as those of the whole city walk are not. One pass over all of them before a pull request, together with the update notice.
3. `solid.mjs` names three single spots of 15 cm (one in `homes`, two in `flats`) without a way back. Looked at closely: it only tries four directions, a player gets out of all three; what else it lists is mostly leaves hanging over beds and tables.
4. In the garden flat a slit of about 4 cm is open at the top on both sides of the arch between the living room and the bed (`flat`, `H.arch`: make its wall a little wider). It needs a new bake.
5. The homes could be told apart still more, and look lived in. Wished for by the coordinator, put off on 31 December because the Liss go into the game first:
   - The villa costs a million and needs one thing that takes the breath away: a round floor of glass over the lit sea with animals passing below, or a fall of water that stands still in the air.
   - Water that runs through the house with the bent roof, from a shell in its wall over the floor and out to the pool.
   - The garden flat lower and snugger, under a roof of great leaves.
   - Floors on two heights with steps like the lips of a shell (`treads` in a world's description make them walkable, landIsles.js), growth out of the floor, signs that somebody lives there.
   - The wall of hollows (`reef`) once in each home; elsewhere a wound shell with chambers, or a coral that holds out shells with food.
6. Two more kinds of home would fit: one under the water, one high in a tower. Not begun, not asked for.

## How the insides are made

- Since the evening of 31 December nothing in them could come from Earth: seats, beds and baths are shells that float, tables and lights are coral and jellyfish, walls stand in folds like the lip of a shell. `Grown` in `seahome.py` sets a thing of the family into a room; it carries its light in its points, and its lamps are added to the home's own (`settled`).
- `pearly()` lets everything of shell in a room shift between ivory, rose, blue and green, by where it lies and how it is turned; what has a colour of its own keeps it. `FLOOR` has the dark wet floor of each home.
- A sheet's `own` is light it gives of itself although it is made of something (veins, embers, the water of a pool).
- What follows about boards, panels, books and the swivel chair is from the first insides and still holds for `homely.py`.
- `boards()` lays a floor of single boards inside any outline without dents: each has its own tone and grain, broken edges and a dark joint. One picture of light lies on all of them.
- `panelled()` makes a wall of plaster with frames of moulding, and fluted wood below if asked. `beams()`, `arch()`, `bookcase()`, `screen()` and what stands about are beside it.
- The picture of light has only so much room. `sharper()` in `homes.py` gives the insides about twice as many dots a metre as the outsides (`dense` on a sheet).
- `grain.py` takes the grain out of the worked-out light (Intel's Open Image Denoise, `pip install oidn`). `bake.py` uses it when it is there; 32 samples are then enough and pale walls stay clean. Without it the light is smoothed as before.
- Trap: two sheets that share a place in the picture of light overwrite each other. What lies under the boards therefore carries its light in its points (`small=True`); the first try had a black floor.
- Trap: ripples finer than about five dots of light (a metre has about 41) flicker. The bed's screen has 19 flutes, not 46.
- Trap: what glass and walls outside mirror is taken up where he stands (`far.js`). In a home its own plain far shape stood round him there, and its lit glass made the whole city white at night. The home within 10 m is now left out.
- White walls by lamp light, blue at the windows: `pale` and `airy` in a home's `box` (homes.py). They only change how the worked-out light is drawn, so they need no new bake: change the head of the `.bin` file as well. Shops don't have them and look as before.
- The swivel chair is the train's seat; `seat(..., wall=False)` leaves out the arm that holds it to the train's wall.
- A sofa's back is at +z, one sits at -z of it. (It was the other way round at first, and one saw it from behind.)

## Size of the files

`bake.py` now writes its `.bin` files squeezed (`squeeze.py`), and `inside/squeezed.js` opens them. Nothing is lost: every value at every corner of every face is the same as before. The three homes went from 32.7 MB to 3.7 MB (4.9 MB with their pictures of light), and each opens in 0.05 to 0.15 seconds. Files that are not squeezed still work. `python3 squeeze.py <files>` does it to older ones. What the graphics card holds is as large as before.
