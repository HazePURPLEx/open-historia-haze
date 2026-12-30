# Battles in space: what they cost

**30 December 2026 · branch `worlds/battle-speed`.** Measured with `scripts/space-age/battle-speed/` (`build.mjs`, then `measure.mjs`): the same battle, shot for shot, in two versions of the game.
No graphics card was at hand: these are counts, and the time our own code takes. They say nothing of pictures a second.

## The largest battle there is (82 ships against 117), for one picture
| | before | now |
|---|---|---|
| Triangles as it begins, the picture and the Sun's view together | 3,874,000 | 471,000 |
| Triangles, looking at his own fleet close by | 3,298,000 | 835,000 |
| Triangles in the thick of it | 1,302,000 | 168,000 |
| Our own code in the thick of it | 2.8 ms | 1.35 ms |
| Memory thrown away in the thick of it | 1,300 KB | 725 KB |
| Sent to the card in the thick of it | 351 KB | 147 KB |

A small fight: 419,000 triangles before as it begins, 149,000 now. No drawing program is made after a battle has begun, before or now.

## In flight, for one picture
| | before | now |
|---|---|---|
| Plain flight at Saturn, the Earth or Mars | 135,000 to 178,000 triangles, 0.2 ms | the same: it was light already |
| Steering a fleet of 23 from one of its Cruisers | 2,919,000 triangles | 1,687,000 |
| Twelve ships of his lying round him | 1,728,000 triangles | 225,000 |

`convoy.js`, `traffic.js` and `races/guard.js` draw with the same createHulls: they give it the camera now, and so leave out what isn't seen.

## What was mended
- `models.js` createHulls: every ship was drawn twice, seen or not. Now `begin` is given the camera and whose shade can fall into the Sun's box, and there is a list for each (`group`, `shades`).
- `middle.js`: a Cruiser is 124,000 triangles even where it is 30 points long. Below 100 points it is drawn in 44,000 and below 200 in 66,000: corners about half a point apart are one. Only ships with over 8,000 triangles have it, and only where it saves two fifths.
- `battle.js` flyShots: each shot asked every ship nine things. Where they are is now one row of numbers.
- `sparks.js`, `fire.js`: a list with nothing in it was sent to the card whole.

## Rules for whoever adds to it
- Put a ship with `hulls.put` and it is left out by itself where nobody sees it. A shape that reaches further than the ship's own needs its reach counted (`reachOf`).
- Many of one thing are one list (`fire.js` listOf), never a mesh for each.
- A light, a shader or a material made after `ready()` stops the picture. Make it before, and draw it once there.

## Left
- What the shaders themselves cost for each point: not measured, it needs a graphics card.
- A Cruiser of his own design has no list of corners, so no lighter shape.
