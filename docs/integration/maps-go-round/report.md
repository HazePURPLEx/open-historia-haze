# The maps go round: Political, the Atlas and The Net have no edge

Branch `claude/project-thread-nde4bz`. Asked for by the owner on 27 December 2026: the Atlas showed black down one side, and the maps should wrap around.

## What was wrong

The black was not a map of the wrong size. The canvas and the Atlas's ground followed the window at every size tried: 1000 to 3200 wide, and made wider while hidden under Political. The game drew the world once, from 180° west to 180° east, and past that there was nothing. A drag to the Pacific, or a window wider than the world, showed the nothing. Reproduced by dragging the Atlas sideways. So there is no separate mend for the size: going round is the mend.

## What it does now

- Drag any of the three maps sideways for ever. The Pacific is in one piece.
- Zoomed right out on a wide window, a second copy of the world stands at the side. No black.
- Everything is on every copy: borders, names, wars, units, the home, ships, orbits, strikes and The Net's lines and marks. A press on any copy opens the right card.
- Siberia's far end and Wrangel Island are whole. The map's file cuts them at 180°.
- "Find me", and any move to a place, takes the shorter way round. Lines on The Net and flights go over the Pacific where that is shorter.
- Two things show on the nearest copy alone, so nothing is said twice: the name under the pointer and a fleet's button.

![The Atlas before and after the same drag](atlas-before-after.jpg)
![Political before and after the same drag](political-before-after.jpg)
![The Net over the Pacific](the-net-after.jpg)

## How it works

- Every place keeps one position in km, between minus and plus half the world's width (`WORLD_KM`, `geometry.js`). Nothing in a save, a rule or the words to the AI changed.
- The view is what goes round. `turnsOf(view, …)` in `src/Game/PoliticalMap/round.js` gives one view for each turn of the world the window shows, turn 0 first. The painters draw once for each.
- **When you draw something new on the flat map, draw it for every view `turnsOf` gives, and look for presses in all of them** (`flatMap.js` keeps them as `turns`). For a line between two places, use `nearTo` to go the short way.
- `madeWhole` in `geometry.js` joins the land cut at 180° when the map is read, about 10 ms. That land then reaches past the east edge. `provinceAt` in `model.js` knows it.
- The Atlas's ground is MapLibre's, with its own copies switched on (`renderWorldCopies`, `Map/World.jsx`).

## Checked

- 836 tests of the maps and space pass, on the join with `try/editor` `db093eeb0`. New: `round.test.js`: the whole land, a place found and a country pressed on any copy, every copy drawn, the short way round, dragging for ever, and that the canvas always has the window's size. After joining `8ba2969c3` the map's own tests were run again and pass.
- In the built game, Chromium: all three maps over the Pacific, six drags round, 3200 wide zoomed right out, Canada pressed on the left and the right copy on Political and the Atlas, Siberia's end pressed, "Find me". A fleet over New Zealand follows onto the next copy with its button.
- The same pictures before and after: a country close by is identical to the pixel on all five of its views. The whole world differs only at Siberia's end, where the cut is gone.
- The space maps (`SpaceMap.jsx`, `zoom/zoomView.js`, `galaxy/view.js`, `world/WorldView.jsx`) were read for the same fault. Each follows its place's size. Nothing to mend.

## Speed, before and after

No graphics card here, so compare, don't read them as what a player gets. Middle and slow (95th of 100) frame in ms.

| | Chromium before | after | Firefox before | after |
|---|---|---|---|---|
| Political, drag the whole world | 17, 34 | 17, 27 | 23, 32 | 26, 37 |
| Political, drag close by | 17, 17 | 17, 18 | 17, 22 | 17, 21 |
| The Net, drag the whole world | 17, 29 to 31 | 17, 33 to 45 | 22, 32 | 29, 42 |
| The Net, drag close by | 17, 17 | 17, 18 | 17, 22 | 17, 24 |
| Atlas, drag the whole world | 17, 234 | 18, 318 | 23 to 29, 147 to 163 | 23 to 26, 179 to 215 |

The Atlas costs more only where there used to be black: there is ground to draw there now. Put at the same place, Firefox took the same time before and after. Opening did not get slower.

## Not tried

- A real graphics card, a phone, and the Windows client (Electron isn't installed here). Page zoom was tried only as a change of window size.
- The Atlas's streets: their server can't be reached from here.

## For the notice

No new interface strings, no new rules of play. A line for the entry:

> The maps go round. Drag Political, the Atlas or The Net sideways for as long as you like: no edge, and no more black at the side.

## Checked again by Claude F, 27 December, 21:40
- **Strikes and a satellite, watched** on the game's own code with a page round it, not in a whole game: missiles from Japan to California and bombers the other way fly over 180 degrees without a break, with the middle of the map on either side of it; a strike from London lands on Moscow on both copies of the world at once; a satellite rises and trails on both copies, and crosses the edge.
- **Presses near 180 degrees:** Siberia's end, Wrangel, Fiji on both sides and New Zealand open the right land from four places of the map, and Siberia on the left, middle and right copy.
- 830 tests of the maps and space pass on `1f02267f6`.
- Still not tried: a real graphics card, a phone, the Windows client.

## Beyond what was asked
The owner asked for the maps to wrap around and for the black at the Atlas's side to go. These come with it, and are his to say no to:
- **Find me, and any move to a place, takes the shorter way** over the Pacific. Before, it always went over the Atlantic.
- **The Net's lines go the shorter way too,** and which countries are wired to each other can differ, as Japan and America now count as near.
- **Siberia's far end and Wrangel Island are drawn whole.** Left cut, a line would stand in the middle of the land at 180 degrees.
