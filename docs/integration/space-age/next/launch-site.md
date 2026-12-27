# The launch site: saved part way, not finished

Building space is paused (27 December 2026) while one plan is made for all of it. This is what is here, and what is not. Do not join it as it stands.

**Here, with tests**
- His own land is offered as a launch site. (`sitesFor` asked for the category "property"; his things are kept as "Properties".)
- The nearer the equator he launches, the less each launch costs: a quarter off at the equator, a fifth from Florida, 13% from Baikonur, nothing from northern Norway. No launch costs more than before. The sums are in `src/runtime/space/launchSite.js`, the two sizes in `dials.js` `EARTH_DIALS`. It is multiplied onto `lift` and the satellites' price in `program.js`, so a camp's first buildings (`age/colony.js`) cost less as well.

**Not here yet**
- The picker (`src/Game/Space/EarthCard.jsx`) does not say what each place saves.
- A spot on the Atlas does not show its price before he buys it.
- The "What you need next" card, its update notice lines, and playing it in a new game.

**Run:** the tests of `src/runtime/space/` and `src/Game/Space/`. The full suite was not run.
