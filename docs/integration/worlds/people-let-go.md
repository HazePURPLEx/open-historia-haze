# People who are let go of

Branch `worlds/people-let-go`. Question: does the memory come back each time he goes in and out of his ship in a colony?

## What was found and mended
Everybody the scene maker makes shares its pictures: skins, heads, hair, weaves (class `People`, 200 MB and more on the graphics card). Whoever fetched them let go of each person when a place was left, but never of what they share. On foot in a colony not even the persons were let go of (`walk/afoot.js`). The browser takes such things back by itself, but only at its next great clean-up, and that doesn't know how full the graphics card is.

`src/Game/Space/people/castOf.js` fetches them once for a place, also if two ask at the same time, and gives them back when it is left, also if they are only on their way. Used by `arms/people.js` (colonies on foot, shopkeepers, stations, alien cities, meeting a people), `streets/strollers.js`, `port/people.js` and `aboard/people.js`.

## Measured
A colony on Mars with eight people, two guards and its shopkeepers, one renderer, the browser cleaning up when it likes:

| on the graphics card | before | after |
|---|---|---|
| landed | 1536 MB | 1539 MB |
| on foot, first, second, third time | 1866, 1898, 1920 MB | 1870, 1880, 1902 MB |
| back in the ship, first, second, third time | 1809, 1845, 1865 MB | 1603, 1619, 1639 MB |

So 210 to 230 MB less while he is back in his ship. It didn't pile up before either. What comes on top each time (about 17 MB) are pieces of ground in `open/scene.js`, which keeps at most 900 of them.

The 13 people of a space port on Earth, made and let go of: about 700 MB waited for the browser's clean-up, now nothing does. (Only the people; a whole landing there wasn't measured.)

Leaving again before everybody is made works too: tried three times in a row in the colony and twice at a port, no error.

## Looked at and left as it is
- A station: about 700 MB in the program right after leaving, 260 MB fifteen seconds later, once the workers have made the last people. What is left are pictures of rooms and surfaces, kept for the next visit.

## The pictures, before and after
With a stopped clock and the same chance numbers: people in the street and the guards, close up, the first and the second time he steps out, and the ship in between. All seven pairs are the same in every dot.

## Traps
- `person.dispose()` doesn't let go of what people share. Whoever calls `loadPeople` has to call `dispose()` on what it gives. In Space: take `createCast`.
- `from ??= await load()` fetches twice where two ask at once.
- **A counter that holds what it counts sees leaks that aren't there.** `scripts/space-age/evening/count.js` did until now. A picture nobody holds any more is given back by the browser (tried: 40 pictures of 16 MB, 793 MB in the graphics process, 232 after a clean-up). The counter now holds nothing. See the correction in `long-evening.md`.
- Never tried on a real graphics card or in the Windows program.
