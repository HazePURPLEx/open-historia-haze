# The game runs more easily outside flight and battles

30 December 2026 · `worlds/smoother`, on `try/editor` `163672cf0`, newest `try/editor` joined since.

What the game does all the time, not its single long stops: measured first, then the worst mended. Nothing looks different.

## How it was measured
The built game (`vite build --minify false`) in Chromium, the same game (an old life of 2057), 1600 × 900, old and new one after the other. The machine has **no graphics card**: nothing here is
pictures a second. It is (1) the thousandths of a second the page's own code works in every second, with the drawing calls counted and not carried out, and (2) counts of what the graphics card is asked for. How much faster a real
computer draws was not measured.

| | Before | Now |
|---|---|---|
| Colony on Mars, standing: own work in a second | 639 ms | 444 ms |
| the same, walking | 610 ms | 402 ms |
| sent to the graphics card for each picture | 724 KB | 59 KB |
| triangles for each picture | 5.5 million | 5.0 million |
| drawing calls for each picture | 187 | 248 |
| Space map, Mars with its card open, still: own work in a second | 198 ms | 104 ms |

One run each; two runs of the same build differ by up to a tenth. The drawing calls went up because trees are drawn by squares of the city now.

## What was wrong
1. **`walk/scene.js`**: whoever moves has their shadow drawn afresh at every other picture, and for that `follow(…, true)` also set out every tree, bush, weed, footprint and shop round him again. Now
   only once he has gone a metre (`goesBy`). Shops are still asked each time, because they look after their own light.
2. **`walk/green.js`**: the bushes, wild trees and far trees of a whole city were one mesh each that is never left out, 1.1 million triangles, wherever he looked. Now a mesh to each square of 256 metres (`manyWide`);
   those behind him are left out. Each keeps its number, so its turn and its colour.
3. **`walk/shops.js`**: the inside of the shops near him, a quarter of a million triangles each, was drawn with his back to it.
4. **`SpaceMap.jsx`** (`useShows`): what stands at each place of a world, his colonies and the countries' bases, was worked out for every picture. Now once until something changes.
5. **`zoom/landsOn.js`**: the borders on a world were put on the ball with four sines and cosines a point for every picture. Now once for each border, and nothing at all is drawn again while the world stands still.

6. **`open/lost/scene.js`** (the world of the lost machines): for every machine that goes about within 900 metres the height of the ground was asked at every picture, though they are drawn up to 420 metres only. Now only for
   those that are drawn. Low over that world the page's own work for a picture went from 16.9 to 11.3 ms, with the same triangles drawn. (Measured with the hunting page of `long-evening.md`, not in the built game.)
7. **`Map/seasonTint.js`**: while time runs, the season's colours are drawn anew every few days, and where each of the 32 climate zones lies was worked out again each time. Now once: 56 to 19 ms for each new picture, and
   the picture is the same to the last bit (28 days compared).

## Looked at and fine
Sixteen more worlds, low over the ground or on foot: 2 to 6 ms for a picture on foot, 5 to 11 ms from the ship. The map with time running: 94 ms in a second at Play, 191 at Fast, nearly all of it the days themselves.
The Earth map, the Globe, the Atlas, You, People, Actions, Power, Science, Business and the phone do nothing while nothing moves (2 to 5 ms in a second). The desktop window rests when it is put away. On foot, people behind him or far
off are left out already. The cities of the Velune, Hurn, Kessari, Ouranth and Naiun cost less than half of a colony.

## Not done
- The Ordin's city on foot costs about as much as a colony does now (448 ms): `walk/many.js` sorts and sends its houses anew for the mirror and for the picture, 505 KB each time.
- The bones of people are worked out twice for a picture (`arms/people.js` show, then the renderer): about 25 ms in a second of a colony.
- A real graphics card.
