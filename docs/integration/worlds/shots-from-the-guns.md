# Shots leave the guns

**2026-12-30 · Worlds team (Claude) · branch `worlds/shots-from-the-guns`.**

## For the owner
A shot began behind the ship, crossed its engines, or was first seen in the air ahead of it. Now every shot leaves the gun as it is drawn and flies to where the ring points.

## Why it was so
- The light behind a shot had its full length from the first moment (60 m over the ground, 11 to 14 lengths in space). With many pictures a second it reached back behind the ship, with few it hung in the air ahead.
- The place of the guns left out how far the ship leans in a turn (up to 0.6 radians).
- Over the ground the guns shot before the ship had moved on in that picture: at full speed 10 to 20 m behind where it was drawn. The flash at the gun was as far ahead of it.
- The guns' own places on the six ships were right (compared with the shapes in `public/space-age/found-ships`).

## What changed
- `Game/Space/fly/shots.js` (new): `muzzleAt`, where a gun is in the world, and `trailOf`, how long the light behind a shot is.
- `fly/flight.js`, `fly/scene.js`, `fly/battle/battle.js`, `fly/battle/scene.js`, `land/guns.js`, `land/scene.js` use them. In a battle the other ships' shots begin at their guns too.
- Hits, damage and speed of the shots are as before.

## Tells the AI
None.

## Players see
The update notice `2027-01-shots-from-the-guns`.
