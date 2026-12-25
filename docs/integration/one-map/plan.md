# One map: Atlas as a layer

**Status, 25 December: the owner has asked for it and put it first (19:03). It waits for his yes to the pictures; then he tells Alpha to start.** Designed by Claude B. No code in this branch.

His words: "Merge both maps so they swap easily, especially i want the atlas to just be a layer so they share buildings, size of map etc".

**In one line:** there is one map, the Political one. Atlas is the ground under it: sea, hills and streets. The Atlas button turns that ground on and off. Where he is, how near, what is open, and everything drawn on it stay exactly as they were.

![Britain: Political above, Atlas below](one-map-britain.webp)
![The world: Political above, Atlas below](one-map-world.webp)
![A stat over the Atlas](one-map-economy.webp)

*The game itself, in a rough version made to try it and thrown away. The ground is blurred because the online ground and the streets can't be loaded where it was made.*

## Why it can be done

Both maps already use the same projection (Web Mercator): `PoliticalMap/geometry.js` `placeOf` and `scaleOfZoom` are MapLibre's own sums, in kilometres. So the ground can follow the flat map's view to the pixel. Tried in the game: the coast, the borders, London and his homes fall on the same spot at every distance looked at.

**Speed,** dragging the world about at 1600 by 900, on a machine with no graphics card, one reading each:

| | One picture takes |
|---|---|
| Political | 23 ms |
| **One map with the Atlas ground** | **146 ms** |
| Today's Atlas | 463 ms |

So it is quicker than the Atlas he has, as most of the old drawing goes. Political alone is as quick as today. A PC with a graphics card should do far better; job 1 measures one.

## The design

1. **One view.** `flatMap.js` holds it. With the ground on, each picture tells MapLibre where to be (`jumpTo` from `x`, `y`, `k`, then drawn at once, so they never slide apart). MapLibre takes no drag or press of its own.
2. **How near.** The flat map may go as near as a street (zoom 16; today it stops at a city, about zoom 11) and MapLibre as far out as the whole world (about zoom 1.6; today 2.25). The same limits with the ground on or off.
3. **The ground.** `:root.oh-flat-map .oh-world-shell` is hidden today; with the ground on it is shown, and the flat canvas has no sea of its own.
4. **Colours over it.** Countries are a light wash from far off, and gone by the time he can see streets; the picked place is an outline, not lifted out. A stat's colours stay strong enough to read. Names keep their dark edge.
5. **Drawn once.** With the flat map in use, MapLibre draws only the ground: no countries, names, cities, marks, people, wars or cards of its own. One card, one set of colours and one set of English names follow by themselves.
6. **Everything of his is on one list** (`lifeOnMap.js`, which both read today), and so are the structures of the world. Added to it:
   - structures (`world.markers`: bases, labs, landmarks), on the Atlas alone today;
   - robots, and companies abroad, on Political alone today;
   - a business he runs at home: in the town he lives in, till he puts it somewhere with a press;
   - a car kept at a home of his (B-460); a town found by its name in his own country first (B-461);
   - its own icon for each kind: flat, house, warehouse, tower, island, car, boat, plane, café, shop, office, lab, base. The kind is a field on the record, never read from a name.
   Pressing one opens its own page.
7. **Towns have names** as he goes nearer, on both looks, in English, from one list, with York, Bristol and Dublin in it (B-466).
8. **Weather and seasons** show on the ground from far off, and never over the streets.
9. **Real regions** for more countries, in batches: the rest of Europe first. (Today seven have theirs; Spain has "Vigo" and "Manzanares".)

**Lost, and he is told:** with the right button he can turn and tilt today's Atlas. The one map lies flat with north at the top. The round Earth stays in Space.

**Not touched:** a game played as a country, and shared games, keep the maps they have. No save changes shape but for the new fields. The AI is sent nothing more.

## The job board (nobody starts yet)

| # | Job | Main files | After | Done when |
|---|---|---|---|---|
| 1 | **One view, and the ground under it.** Points 1 to 3. Time it on a PC with a graphics card | `PoliticalMap/flatMap.js`, `store.js`, `politicalMap.css`, `Map/World.jsx`, `MapModeSelector.jsx` | first, alone | pressing Atlas and back twenty times, at five distances, moves nothing by more than a pixel; Back, Find me, Search and Look back work on both; B-463 gone |
| 2 | **Colours and names over the ground.** Points 4 and 8 | `paint.js`, `lifeMarks.js`, `squads.js`, `SeasonLayers.jsx` | 1 | matches the pictures; every button at the top reads on both |
| 3 | **Drawn once.** Point 5: what MapLibre no longer draws is not loaded either | `MapScene.jsx`, `Nations.jsx`, `LifeLayers.jsx`, `Selection/` | 1 | B-464 and B-466's names gone; no old card; quicker than before, with figures |
| 4 | **One list of everything.** Point 6. Placing a property or a business by a press works on both looks (today only MapLibre hears it, `Nations.jsx`) | `lifeOnMap.js`, `regions/his/hisPlaces.js`, `ventures.js`, `lifeIcons.js`, `openHis.js` | 1 | one of each thing he can own stands on both looks, in the same spot; B-460, B-461, B-462, B-465 gone |
| 5 | **Towns.** Point 7 | the city list, `paint.js` | 2 | London, Yorkshire and Spain close by have their towns, and none over another |
| 6 | **Real regions,** Europe first | `runtime/regions/` | any time after 1 | names and figures with their sources; nothing he holds moves |
| 7 | **Play it through,** strikes and wars on both looks, an old save, the update notice | tests, `updates/notes.js` | all but 6 | pictures beside these; no paid AI call |

2, 3 and 4 can go side by side once 1 is in. **Homes comes after 4,** and stands on its list.

## For him to say

1. The pictures: right, or lighter or stronger colours over the ground?
2. No turning or tilting on the Atlas any more. (Suggested: yes, it is what lets the two be one.)
