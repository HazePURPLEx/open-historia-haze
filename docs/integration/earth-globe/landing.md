# Landing a ship on the Earth

**29 December 2026 · Claude, "Show Earth as a real globe" · `claude/project-thread-1wnhld`.** Built on `claude/project-thread-smw9wf` (merged at `3a5721f51`), on top of the globe.

## For the owner
In your own ship you fly down to the Earth and land where you like. The mountains, valleys, coasts and canyons are the real ones, at their real heights. You get out and walk there as on any other world, climb in and lift off again. There are no cities and streets yet.

## Added without being asked
- The heights of the land are fetched from the internet while you fly (Terrain Tiles, a free public set at Amazon). Nothing about the player or the game goes along, only which piece of the map.
- Without the internet the ground is made up from the game's own map: the right coasts, simpler hills.
- You can't set down until the finest heights of that spot have come. It says "The ground is being made ready".
- You can't set down on water, on steep ground or on roofs, as on every other world.
- Snow begins higher the warmer the place is; firs stand where it is cool, and no trees where it is too cold. That is worked out from how far north and how high a place is, not from a real map of trees.
- The clock is London's, and the Sun stands where it really would on that day at that hour.
- Landing anywhere on the Earth counts as being home.
- The Earth has clearer, real colours when you look at it from your ship.

## What changed
- `src/Game/Space/open/relief.js`: the measured heights, piece by piece, finer the nearer he is (at the finest about 38 m from point to point); which flat parts are lakes; the sea.
- `src/Game/Space/open/real.js`: the ground made of them: colours from our own satellite pictures (`public/earth/globe/ground/`), small humps between the measured points, rock, snow and trees. `groundOfWorld` chooses between this and the made-up ground of the other worlds.
- `open/tiles.js`, `worker.js`, `crew.js`, `land/lie.js`, `land/way.js`, `land/scene.js`: the ground may get finer while he is over it, and a world may have a ground of its own.
- `fly/places.js`, `fly/system/worlds.js` (`sunOverEarth`), `fly/system/picture.js`, `land/inGame.js`: the Earth is a world one can land on, and its Sun is the true one there and from space.
- `walk/strewn.js`, `life/wild/scene.js`: leaf trees and firs may ask how warm it is. Other worlds are as they were.
- `aboard/`: a ship that stands on the Earth has that place outside its windows.
- `public/earth/globe/small.webp`, `water.webp`.

## Players see
Its lines stand in the notice of the globe, `2027-01-earth-globe`: both go out together.
