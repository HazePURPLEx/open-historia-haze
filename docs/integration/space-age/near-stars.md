# The space age: the near stars (job 149)

**27 December 2026 · Helper Four · `claude/project-thread-jgl6m7`.** Built on `space/age` `ff1acf79e`.

## For the owner
Forty real stars have a map of their own, where they really stand, with 175 worlds to go to.

- **The map:** open Space and press The near stars, or go as close to the Sun as the galaxy's map lets you, and closer. Drag to turn it, the wheel to come nearer. What is yours is gold, your fleets fly on their roads, and gates are blue lines.
- **A star:** press it and it comes close, with its worlds round it. What they are like is known once a ship of yours has been there.
- **A world:** send a fleet, settle it with an Ark, make it green, see it from space, open your colony there.
- **Gates:** one ring at the Sun and one at a star, and whole fleets step through on the day they leave.

Nothing of it is met before the Star Map or a star engine is found: until then the Space screen has one line that says so.

![The map](near-stars-map.webp)
![Settling a world of Alpha Centauri](near-stars-close.webp)
![A world with air and seas from the first](near-stars-world.webp)
![Its page in the update notice](notice-stars.webp)

## What changed
- `age/stars.js`: the forty, how far apart they are, `worldsRound(star)`: the same worlds in every game, held to by a test.
- `placeAt(key)` in `places.js` is the one place that knows what a world is like: prices, keep, roads, spots, soils, green worlds and the pages ask it.
- `age/starMap.js`: where his ships have been, the gates, what the three wonders give.
- `age/fleets.js`: the first ship at a star finds its worlds; `carry` to a world where nobody lives founds a colony there.
- `Game/Space/stars/`: `chart.js` (where things stand, where names go; pure), `chartView.js` (the canvas), `worldBall.js`, `NearStars.jsx` (the page and its cards).
- `Fleets.jsx`: worlds round stars he has been to can be picked in an order. `galaxy/`: the way in from there.

## What was chosen (first guesses: say if you want them otherwise)
- **A gate** costs £20bn and opens after 30 days. The one at a star needs a fleet of his there; the one at the Sun doesn't.
- **Three stars that there is only one of** (Alpha Centauri, Kapteyn's Star, Van Maanen's Star) make all his space research a tenth faster each, from the day a ship of his gets there.
- **Three worlds have air and water already:** Tau Ceti III, Eta Cassiopeiae IV, Delta Pavonis III. They begin as Green, not as a second Earth.
- **Real and made up are told apart by the name:** a real planet has its letter (Proxima Centauri b), one of ours a number (Tau Ceti II). 57 are real.
- **Beyond twenty light years a star is drawn nearer than it is,** in its true direction, as in the picture he was shown.
- **Left and right are the other way round than in that picture.** The picture had the sky as in a mirror; the text says "where they really are", so the map has it the right way.

## Weak, or not known
- How bright and how heavy each star is stands only roughly: it is used for how warm its worlds are, and shown nowhere.
- Ships are drawn over a name where a fleet has only just left a crowded star; a turn of the map or pressing the fleet parts them.
- Not run on a real graphics card. The map is a flat canvas and is drawn again only as something moves.

## Tests
- 174 near tests pass, none fail. The full suite was not run: that is for the join.
- **The first colony, by the game's own days,** an Ark to Tau Ceti on 1 January 2020: by Antimatter there on 21 April 2044, by Warp One on 11 March 2021; a colony of a million (with Worldships found) and the star marked as seen, both times. A year in one skip and in 365 comes to the same.
- Played at 1920 by 1080 and 1366 by 768: the map, a star, a world from space, its colony's ground, an Ark sent to settle Alpha Centauri II, the way in from the galaxy, the notice. The first fleets and colonies were put into the save by hand.
- **What the AI is sent:** nothing new; nothing here writes to it.
