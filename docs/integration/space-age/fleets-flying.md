# The space age: seeing the fleets fly (job 143)

**27 December 2026 · Helper Four · `claude/project-thread-jgl6m7`.** Built on `space/age` with the tree (141) and the fleets page (142) in it.

## For the owner
Your fleets fly now, with the ships from the picture you were shown.

- **On the planets:** each fleet on its way is on its own road in its own colour, with its name, where it is going and how long is left. Those in port stand beside their planet.
- **Close up:** press a fleet, on the planets or on the page Your fleets, and you see it in formation over the planet it is at. Give it an order there and it lights its engines and leaves, and then the view draws back to its road.
- **On the Political map:** a fleet that guards a country, fights there or stands over it flies above it, with its shadow on the ground. Its name is a button to its page.
- **In the yard:** each of the six ships has its picture.

![Close up over the Earth](fleets-close.webp)
![Setting off for Jupiter](fleets-leaving.webp)
![On their roads](fleets-roads.webp)
![Guarding France](fleets-political.webp)

## What changed
- `look/ships/save.py` saves the six Blender models small for the game: `public/space-age/ships.bin`, 550 KB, 273 KB sent. It is only fetched by somebody who has a ship or looks at the yard. The flagship, the Cruisers and the Scouts are drawn from `public/space-age/fleet-ships/` since: found models, made ready by `scripts/space-age/ship-looks/fleet.py` and read by `ships/fleetShips.js`, on the maps, in a battle, in the designer and as a monument. Where they cannot be fetched, the ones of `ships.bin` are drawn as before. Which kind is which ship is one line there, `NAVY`.
- `Game/Space/ships/`: `pictures.js` draws each ship from its model, once for each direction and size, and keeps the picture; `formation.js` says who flies where; `drawFleet.js` lays a fleet on a flat canvas; `ShipPicture.jsx` is one ship on a card.
- `skyScene.js`: roads, ports, close up, setting off. `spaceView.js`: `fleetsIn`.
- `FleetsOver.jsx`, mounted in `PoliticalMap.jsx`.
- `Fleets.jsx`, `SpaceScreen.jsx`: the fleet open on the page is the one shown close up, and a fleet pressed in the picture opens there. `openSpace({ craft })` takes a fleet's id too.
- The notice `2026-12-space-age`: "Watch them fly", on the page Ships and fleets.

## What was chosen
- **Ships are pictures of the 3D models,** made on the graphics card as they are needed and then laid on the map. Forty fleets cost no more than forty small pictures, and the planets' view stayed as it was.
- A big fleet shows as many of each kind as there is room for (16 Cruisers at most), and three ships or fewer from far off. The page says the true numbers.
- **Not on the 3D globe** (`SpaceLayer.jsx`, named in the job): only the planets and the Political map have them. A fleet over a country is something he looks for on the Political map; the globe can have it later with the same `drawFleet`.
- A first try at a page of my own for orders and building was thrown away for 142's.

- **Smaller since 28 December 2026** (the owner's pick from three pictures): two thirds of the first size round a world, half on the road and beside a world seen from far off. `ROUND_WORLD` and `ON_ROAD` in `zoom/shipsOn.js`. Where he can press is as wide as it was. The Political map's ships are unchanged.
- **Ships go along their road when days go by** (28 December 2026, the owner's wish), and no longer jump. `ships/glide.js` works the way out from the record before and after a skip; `zoom/shipsOn.js` draws it in three seconds (`GLIDE`). A picture only: nothing in the record, the dates or Undo knows of it. Undo puts the ships straight back, a new order ends that fleet's glide, and with Reduce motion they are at their new place at once. The planets are at theirs at once in any case. It took the place of a replay in `shipsOn.js` that nothing had ever started.

## Weak, or not known
- **Not run on a real graphics card.** Here, with the processor drawing, all 54 pictures took 440 ms the first time, and forty fleets then took 2.9 ms a draw on average, 3.8 ms at worst.
- Fleets that have just left one place are one ship and a name each, in rows beside it, until their roads part. With forty fleets out at once some names are left out until one is pressed.
- A world round another star has no close picture yet: a fleet there is only on its page (that is 149's).

## Tests
- 228 near tests pass, none fail (Space, the space rules, the Political map, Science, notices, strings, no gradients), with new ones for formations and for where each fleet is. The full suite was not run: that is for the join.
- Played in a real game at 1920 by 1080 and 1366 by 768: the page, a fleet close up, an order to Jupiter and the fleet leaving, the Political map over France and over the whole world, its name pressed there, and the notice. The fleets were put into the save by hand, their orders given through the rules.
- **What the AI is sent:** nothing new; nothing here writes to it.
