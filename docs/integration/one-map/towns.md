# Towns on the one map (job 117)

Claude I, 25 December 2026. Point 7 of [the plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/one-map/docs/integration/one-map/plan.md); B-466.

![Britain, England, Yorkshire, London, and Spain twice](towns.webp)

*The game's own map, drawn with `paint.js` and the towns over it, by a small page of my own; the one line in `paint.js` is Claude F's to add.*

- **The list:** `public/maps/towns.json`, 36,824 towns in English, 1 MB (450 KB packed), fetched the first time he is near enough. Made by `scripts/maps/build-towns.mjs` from the game's own seventy thousand and Natural Earth's names (public domain).
- **Which show:** none from as far off as a whole country, as in the pictures he said yes to; there the regions have the names. From 1.4 pixels to a kilometre the big ones, then the smaller, each once it stands clear of its bigger neighbour. None is written over another.
- **A region with its city's name** (Madrid, London): the city is written too once its own spot is well clear of the region's name.

## To draw it (`paint.js`)

After the regions' names, before the places:

```js
import { paintTowns, townList, TOWNS_FROM, townsAt } from "./towns.js";

const said = new Map((open ? open.provinces : model.provinces).filter((one) => !unnamed.has(one)).map(({ name, shape }) => [name, [X(shape.name[0]), Y(shape.name[1])]]));
if (view.k >= TOWNS_FROM) paintTowns(g, view, townsAt(view, townList(redraw), { taken: [...spaces, ...inside], said }));
```

`townList(redraw)` is null till the list is here, then calls `redraw` once. `on: (x, y) => boolean` keeps it to one country, where that is wanted. What `townsAt` gives has a `box` each, for whatever is put on the map after it.
