# Playing ships, roads, gates and stars on the one map

Played in the game at 1366 x 768, on a save with everything found and on one with nothing yet.

## Mended
- "See the way there", beside a world, showed nothing: the road is out of sight from there. The map now goes out as far as shows all of it, with the card still open, and "Back to it" comes back. The same button is in a fleet's order and in "Send a fleet here" (`SeeWay.jsx`, `map.see` in `SpaceMap.jsx`).
- A fleet told to go left the map looking at where it had been. The map now goes with it: to the road it is on, or to where it is already.
- A fleet that had arrived still said "Going to Jupiter". It says "Waiting for you".
- A ship lying over a planet took the planet's name away. Only names keep clear of each other now.
- Two stars' names were written over each other at the edge of the screen (a star behind the eye).
- "None of its regions is yours yet" sent him to the Star Map. It sends him to the engine that can leave for a star.

## The Star Map
Every world round every star can be looked at from day one: its picture, and what kind it is. How good it is for people, building, ships and energy (Rich, Fair, Poor) is told once a ship of his has been to its star, or of every star once he has the Star Map. It stands on the star's card, under each world, and on the world's own. Its words in the research say so. What there is to find on a world, and its lands, still take a ship.

## Works as it should
Satellites: the rocket is seen to go up on the Earth's map, and "See it" comes back. Craft and people to the Moon and the planets, orders, roads, gates, the solar system, other stars, and a first day with nothing.

## Left
- Nothing of the playing: it works the same in Firefox 162, and at 1920 x 1080.
- The update notice's page "The near stars" still says the Star Map opens the map, and that nobody knows what a world is like before a ship has been. It should say what stands above.

Nothing more is told to the AI.
