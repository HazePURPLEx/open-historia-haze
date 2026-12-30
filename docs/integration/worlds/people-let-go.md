# People who are let go of

Branch `worlds/people-let-go`. Question: does the memory come back each time he goes in and out of his ship in a colony?

## What was found and mended
Everybody the scene maker makes shares its pictures: skins, heads, hair, weaves (class `People`, 200 MB and more on the graphics card). Whoever fetched them let go of each person when a place was left, but never of what they share. In a flight one renderer lives on over all landings, so that stayed on the card for good. On foot in a colony not even the persons were let go of (`walk/afoot.js`).

`src/Game/Space/people/castOf.js` fetches them once for a place, also if two ask at the same time, and gives them back when it is left, also if they are only on their way. Used by `arms/people.js` (colonies on foot, shopkeepers, stations, alien cities, meeting a people), `streets/strollers.js`, `port/people.js` and `aboard/people.js`.

## Measured
A colony on Mars with eight people, two guards and its shopkeepers, one renderer, in the test page:

| on the graphics card | before | after |
|---|---|---|
| landed | 1630 MB | 1630 MB |
| on foot, first, second, third time | 1960, 2182, 2415 MB | 1960, 1972 MB (two times only) |
| back in the ship, first, second, third time | 1904, 2130, 2359 MB | 1694, 1711 MB (two times only) |
| flown away again | 2359 MB | 1711 MB |

The people alone, made, drawn once and let go of, twice in a row, one renderer:

| left on the graphics card | before | after |
|---|---|---|
| a space port on Earth (13 people) | 697, then 1393 MB | 1 MB |
| aboard his ship (2 of the crew) | 185 MB more each time | 2 MB |

(Aboard, the game has a renderer of its own, so there it came back with it.)

What still comes on top each time (about 17 MB) are pieces of ground in `open/scene.js`, which keeps at most 900 of them.

Leaving again before everybody is made works too: tried three times in a row in the colony and twice at a port, all came back, no error.

## Looked at and left as it is
- A station: about 700 MB in the program right after leaving, 260 MB fifteen seconds later, once the workers have made the last people. What is left are pictures of rooms and surfaces, kept for the next visit.

## The pictures, before and after
With a stopped clock and the same chance numbers: three of those in the street, close up, the first and the second time he steps out, and the ship in between. All seven pairs are the same in every dot.

## Traps
- `person.dispose()` doesn't let go of what people share. Whoever calls `loadPeople` has to call `dispose()` on what it gives. In Space: take `createCast`.
- `from ??= await load()` fetches twice where two ask at once, and one of the two is lost.
- Never tried on a real graphics card or in the Windows program.
