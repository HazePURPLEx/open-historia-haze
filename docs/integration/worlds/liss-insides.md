# The insides of the Liss' city: state, what is next, and how to go on

Branch `claude/project-thread-mfzfm4`, on top of the city (`claude/project-thread-7gh6fi`). No pull request: all worlds change in one update.

## Done
- **Food shop and clothes shop**, furnished, lit, with floating goods; walls, counters and tables stop whoever walks.
- **The train**: two carriages (`car0` with a nose, `car1`), one looks into and through them. Within about 28 m the real one is drawn, farther off a simple shape (`kitCanal.js`, `train`).
- **Furnished rooms** behind all windows upstairs and in the towers: eight rooms, turned round and lit differently, each lies deep behind its pane.
- New arcade columns, and the street's furniture (`src/Game/Space/made/street.js`): benches, lamps, lanterns, the halt's sign, the teleporter.
- **The weapon shop** (`inside/arms.py`, file `arms`): a hall as wide as a house. It is in. The real weapons hang in it (`ARMS_SHOWN` in `doings/liss/rooms.js`, `showArms.js`). The old room can be had back from the commit before.
- **All shopfronts along the canal street** (`inside/shops.py`): eight kinds one looks into and can't enter (tea, library, medicine, shipyard, glass, garden, pearls, music), four forms of front (`facade`: wide, arches, round, pair), 172 of them. Which stands where is drawn by lot in `worlds/liss-city.js` (`KINDS`, `next`): none beside or opposite its like. The plain ground floors of `house0` to `house3` are gone from `kitCanal.js`; the arcade is open from house to house.
- **The restaurant** (`inside/plate.py`, file `plate`) and **the dance club** (`inside/tide.py`, file `tide`): halls like the weapon shop. In `doings/liss/rooms.js` only what moves is left: the sea behind the restaurant's far wall; the club's sea, lines of light, rings, rays and the floor that lights up. New tables stand before the restaurant (`fronts.js` `outTable`).
- **Floors that mirror**: the fifth number of a line in `halls` (`worlds/liss-city.js`) says how much. Within 30 m the hall is drawn once more upside down under its floor (one more time its triangles, about 280,000). Only what is made of `polish` mirrors.
- **The train's doors** (`train.py` `leaves`): they slide apart on the side of `insides.quay` while the train stands (`city.js` `doorsAt`). **Passengers** (`crowd/riders.js`, their seats: `doings/liss/train.js`): 40 in the train nearest to him, drawn within 30 m of their carriage; whoever is close is one of the game's whole models. Nobody gets on or off yet, and a weapon does nothing to them.
- **The street from below**: the halt's roof (`kitHalt.js`: five feet, a net of ribs, mother of pearl between round windows; its solids go with `STANDS`); the arcade's ceiling, the balconies' rail, hanging plants, columns and soffit, and the beds' kerb and carpet of leaves (`kitFront.js`). A sheet of `OF.light` with `white: true` is no lamp but a white wall that throws light back: dim, and bright by day too (net.js, look.js, fine.js).
- **The restaurant, second pass**: cloths, lamps and dishes on more tables, cooks, steam and flames (`roomLook.js` kinds 34 and 35). `scripts/space-age/city-life/ways.mjs` says which places the people of the street can't reach; two old spots to talk remain (35, -203.7 and 33.6, -234.8).
- **The weapon shop's floor** mirrors (0.42). **The halls' light has no grain** any more (`inside/grain.py`, needs `pip install oidn`).
- **The market hall** (`kitMarket.js`): twelve lit fans, round windows, ribs, a dome with lanterns; stalls and goods of its own.
- **The halls under the towers** (`kitHall.js`, 47 of them): real rooms 7 m deep behind arches (books, a window into the sea, a round seat, a gallery), lit columns, four gates like shells. The rooms are painted in their light (`OF.light` with `white: true`); from 190 m on only a warm pane. **A tower that has a hall stands on the hall's roof** (`from` in `worlds/liss-city.js`), not in it, so that the rooms are free; its top is where it was. Nobody can go in. At most 65,535 points for a shape, and this one has 65,201: take something out before you add.
- **The port** (`kitPort.js`): rows of lit scallop shells to wait under (`shells7`, `shells3`) with departure boards, four ribs round each pad (`cradle`), goods on sleds, lamps along the ways, and the tower of the harbour watch in the water at (0, 190). The rays' lane was bent a little so that it passes the tower; `lanes.mjs` finds only the three old ones under water.
- **The hall of the house of the seven** (`kitSeven.js`): `sevenwall` outside, `sevenhall` (wall, ceiling, lamps) and `seventhings` (floor, rows, the seven's seats, basin with their world) inside; one walks in through the gate. Its solids are in `SOLIDS` there; the old round one of `council` is gone. The seats are empty: the vote of the council is still to be made. **`OF.litshell` deep in a house**: 2 more in the first number of its skin lets its lamps burn by day too (fine.js).
  Its second pass: the ceiling is painted in its light, from night blue at the wall to white in the middle; **`kitWorld.js` (`sevenworld`)** reckons the planet's true coasts with the same noise the ball from space is drawn with (`reef` in `world/homesGl.js`: if that changes, change it here too) and stands the twelve places of `planet/liss.js` on it; **`kitSevenSides.js`** has the windows as rooms of water (`sevensea`, with the still shapes of `wildlife/`), the hollows with benches under the rows and the falling water at their ends (`sevensides`). The floor mirrors (`HALLFLOOR` in fine.js, for plain with the skin 200 + distance from the middle): it is reckoned from the hall's measures, so **whoever moves a window, a row or the ball must change the numbers there**.
- **The garden of pools** (`kitPools.js`): `lagoon0`, `lagoon1` (pools with a cascade of shell dishes), `cabana` (a shell to sit under), `lilylamp` (hip-high lamps), `meadow0`, `meadow1` (low beds with flowers that shine).
- **The far towers** (`kitFar.js`, `districts` in `worlds/liss-city.js`): lily, spiral, arch, pearls and bud, nine in all, in place of the pointed `blade` and `fin` (those are still in `kitLiss.js`, but no longer stand anywhere in the city). Their petals, ribbons and arches have a skin of their own (`PETAL` in `fine.js`, used by `look.js` too: the second number of `skin` runs from 6 at the foot to 7 at the tip, 8 to 9 with many windows): fine flutes, a golden edge, by night light from the foot that dies away upwards. Style 5 of a hull is glass with many warm windows. Few lines of light on purpose: with one round every petal the towers looked like wire drawings. From the ground a view has 1.7 to 1.9 million triangles; from 420 m up 3.85 (2.7 with the old cones).
- **After a walk through the city by day and by night**: the dance club's front (`fronts.js` `clubFront`) is turquoise shell in tall flutes, lit from its foot, in place of a black wall; most rooms over the shops are lit by night (hull style 5 in `kitCanal.js`); petals have fine ribs, plates and framed windows from close by. The three canal bridges have a vault (`kitCanal.js` `arch`, `VAULT`): the inside of a shell with golden ribs and lamps. Its hollows go up into the bridge; ribs and lines come 6 cm down at most, as the lines did before, so what the boats reckon with (`vaults` in `worlds/liss-city.js`) stays true.

## Next, in this order
1. zed looks at the city first; then what zed finds. Small and known: the rooms over the shops are blurry from the height of the balcony (nobody can stand there yet).
2. Passengers who get on and off (they already wear the flowing clothes); `made.aboard` and the older carriage room in `doings/` can go.
3. The light without grain for the smaller shops and the train too: lay it in anew (2 to 5 minutes each).

## Not tested
A real graphics card, how smooth it runs, low and medium graphics, a phone, Windows. By day only the halls under the towers, the port, the hall of the seven, the garden of pools and the far towers were looked at.

## How a shop is made
All in `scripts/space-age/made-worlds/inside/`. Needs `pip install bpy numpy pillow`.
- `clay.py` shapes (sheets, turned things, tubes, boxes), `parts.py` holds goods and furniture, `art.py` paints the one sheet of pictures, `liss.py` has the shops (`SHOPS`), `train.py` the carriages, `rooms.py` the rooms behind windows.
- A quick look with a ray tracer: `python bake.py liss food <folder> --samples 24 --look out.png "0,1.7,-3" "0,1.4,6" --fov 70`
- Lay the light in: `python bake.py liss food <folder> --samples 40` (2 to 5 minutes). It is finished when the line with "MB" comes; only then copy `food.bin`, `food-light.webp`, `food-round.webp`, `food-seen.webp`, `food-whole.webp` to `public/space-age/made/inside/liss/`. (What moves, as the carriages, has no `seen` and `whole`.)
- The rooms: `python rooms.py <folder>` (all, about 3 minutes) or `python rooms.py <folder> 0` (one). Copy `rooms.webp` to the same place.
- Look at one shop in the game's own way, in seconds: `node scripts/space-age/made-worlds/inside/shoot.mjs <folder> <shop>`; in the whole city: `node scripts/space-age/made-worlds/shoot.mjs <folder> <views.json> '<names>'`.

- A hall (`arms.py` `HALLS`): `sheet` is how large its picture of light is (2048), `box` its walls for what smooth things mirror and `near` until where it is seen. It has no panes. Its light takes about 6 minutes.

## How it is shown
- `src/Game/Space/made/inside/insides.js`: whole within 18 m, the real front and a flat pane with depth to 44 m, one pane to 270 m. No lamps or shadows of its own.
- `inside/stops.js`: what stops whoever walks (`SHOP_SOLIDS`: x, z, r as placed). A new shop needs its list there.
- `furnished.js` loads the rooms, `fine.js` (`furnished`) looks into them; only with medium and maximum graphics.
- Which shops can be entered: `ENTERED` in `worlds/liss-city.js`; carriages: `insides.cars`; rooms: `insides.rooms`.

## Another people
It needs its own `<people>.py` with `SHOPS` and `build(name)`, its own painted sheet, and rooms of its own; `bake.py <people> …` and the folder in its world's `insides` do the rest. Keep its own shapes and colours: the Liss are white, gold, turquoise and dark glass with soft curves.

## Traps
- What is sold straight from the display hangs on `inside/wares.js` (food and clothes shops) and `ARMS_SHOWN`: move a thing in `liss.py` or `arms.py` and its line there moves too.
- Never copy baked files while the bake still runs.
- A hall that reaches further than 16 m from its middle needs `grain=1024` in its `box`, or its points don't fit into the file (`bake.py` says so before it begins).
- `box`: `bright` dims a whole hall, `inlaid` (x, z, how wide) takes the lower floor away where another is laid into it, `dance` (x, z, how far out) lets three coloured lamps go round with the music.
- A light that lies close to a wall draws rags on it: use the material `line` in place of `glow`.
- A bent ring that isn't flat can twist: give `tube(..., about=<its middle>)`.
- Smooth things with many points need `evened(..., 10)` (carriages have it: `apart`).
- Everything must be loaded in `ready()`, before he walks.
