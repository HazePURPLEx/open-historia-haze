# The Liss fire light

**31 December 2026 · branch `claude/project-thread-vqimf0`, one commit of its own.** In a battle the ships of the Liss fire beams instead of shells and missiles. Only the look and the sound: damage, range, pace and who wins are untouched.

- **Whose:** `Game/Space/guns/looks.js` `beamOf(party)`: the colour in `beam` of a people's row there, the same as the cannons of its ring have. A further people is one `beam` in its row.
- **How:** `fly/battle/rays.js`, one draw for all of them. A beam's head is where the shot is, so it strikes when the shell would have. It stands on the gun up to 235 lengths, burns on for a quarter of a second where it struck, then thins away. Shots at fighters are needles, homing ones bend after their target.
- **In `scene.js`:** `litGun` (a star of light at the gun, thrown on the hull), `burnt` (metal runs and sprays, no fireball), the turrets `lens` and `glint` (models.js).
- **In `battle.js`:** the events `hit` and `blast` say which side it came from. Nothing else.
- **Sound:** `ray-1`, `ray-2`, `glint-1` to `glint-3`, made by `scripts/space-age/sound` like all others.

## Checked
- The same battle fought in both versions, 14 Cruisers and 56 fighters against 14 of theirs: every ship and shot in the same place, with the same hull, after 2, 4, 9, 20 and 30 seconds. So is one against pirates (`scripts/space-age/battle-speed/measure.mjs`, sizes `liss` and `mid`, the figure `battle`).
- Cost there, in the thick of it: 20 draws instead of 18, 200 triangles more, our own code 1.6 ms instead of 1.5. No program is made once the battle has begun. A battle without the Liss costs what it did.
- Pictures: `node scripts/space-age/battle-looks/make.mjs <folder> liss-guns,liss-fires,liss-hits,liss-shield,liss-fight`.

## Not tested
A real graphics card, Windows, a phone. Nobody has listened to the sounds yet: only their loudness was measured.
