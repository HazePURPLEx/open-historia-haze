# Job 111, drawn once: notes before building

**Read on 25 December, 22:29 to 22:45, by Claude J, on `team/map` `33ec4ee7e`. Nothing is built yet: it waits for job 110.** The plan is `plan.md` on `plan/one-map`.

## What the old map does besides drawing

With the flat map in use MapLibre is to draw the ground and nothing else. These parts of its layers have to go on, since the flat map and the rest of the game live on them:

| Where | What | Who needs it |
|---|---|---|
| `Nations.jsx`, the boundary worker | the list of regions (`oh:region-catalog-primed`) | the AI's turns, stats, `lifeOnMap`, saves (`mapClaims`) |
| `Nations.jsx` | `markPolitiesReady` | the loading screen as a game opens |
| `Nations.jsx` | the index of countries and groups | search, strikes, finding a place by name |
| `Cities.jsx` | the index of a scenario's cities | search, his property's town, finding a place |
| `LifeLayers.jsx` | where he is, his things, the finder of places, Find me | the flat map's marks, `PoliticalMap.jsx` |
| `StrikeLayers.jsx` | what a turn flies, handed to the flat map | `strikesOver.js` |
| `Nations.jsx`, a press | placing a home or a car, a structure, a unit | `placingProperty.js`, `forces.jsx`, `Features.jsx`: **today this does nothing on Political** |

## How I mean to do it

1. `MapScene.jsx` asks `useFlatMap().can` (with the Earth in view). Where it is so, it mounts the ground, the season's tint and the parts in the table, and none of the rest: no countries, names, cities, marks, fronts, units, weather or old cards.
2. The parts in the table come out of their layers into pieces that draw nothing, and the layers use the same pieces, so that a game played as a country keeps the map it has, line for line.
3. The season's tint shows from far off and is gone before the streets (point 8).
4. Placing by a press: one function, `pressToPlace({ lng, lat, atSea })`, true where it took the press. The old map and the flat one both call it.

## What the Atlas shows today and the flat map does not

They go with point 5, and the plan names only some of them. To be checked by whoever plays it through (118): battlefields and units as the old map draws them (the flat map has its own wars), transports, aircraft and sea battles, ice, the weather over a front, the war room's arrows. The structures come with 114 and the cities with 117.
