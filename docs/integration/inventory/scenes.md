# New scenes wear what he has on (job 45, Claude E, 25 December 2026)

Begin a scene in the scene maker (Talk, Hug, Dance, Kiss, or from nothing) and he is in what his Things page says he has on: the thing's own look and colour, a plain one of its place where it has none, by the same rule as his picture there (`figureDressed`). He can change it in the scene as always; that changes nothing in the game.

- `wornInScenes` in `runtime/figureClothes.js`; the scene maker's window hands it over as `wearing`; `asYou` in the maker's `page/scene.js` lays it over the clothes he was made in.
- **A scene he has kept is not touched,** nor how he looks (`only: "people"`), nor somebody else in his place.
- **He is never undressed by it.** A top, trousers or shoes his sheet doesn't speak of stay as he was made in the scene maker; with nothing on at all in his sheet, nothing changes. Hats, scarves, glasses, gloves, watches and the like are only there if he has them on.
- Not touched: the small ready pictures and the story's own scene screen (`scene.jsx`), which dress the two of them by rules of their own.

![A new Hug: his flat cap, navy jumper and red scarf](scenes.jpg)

Tests: `figureClothes.test.js` and `scene.test.js`, one new each. Tried in the maker's own page with such a sheet, not from inside a game. Saves, money and what the AI is sent: nothing.
