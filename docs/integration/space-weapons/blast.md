# A planet blown up before your eyes

Asked for by jj on 28 December 2026: "the ability to wtch a planet being blow up", and all superweapons to be seen in 3D and on the flat map. This is the test page for it. **Nothing of it is in the game yet:** it waits for jj's yes.

- **The blast:** `src/Game/Space/fly/blast.js`. `createBlast({ world, r, from, aside, calm })` holds the weapon, the beam, the fire, what is thrown out and the pieces (`made/strikes/breaking.js`). `WHEN` has the times: it fires at 3.6 s, bursts at 14.4 s, and is over after about a minute.
- **The cracks** are drawn by the world's own ground: `cracked(at, much)` in `fly/planet.js`. The Earth is drawn by `earth.js` and has none.
- **In the flying:** `fly.blast = createBlast(...)`, then `fly.blast.begin()`; `null` puts the world back. It stands in the scene `far`, so `beyond` shows it from the ground too. Its fire lights the ship (`BELOW`).
- `level` in a place's `begin`: which way is up as he begins, for one who starts far out with the world before him. Other places are as they were.
- Reduced motion: a soft flash and no shaking.
- **The page:** `node scripts/space-age/blast-test/build.mjs`, and `shoot.mjs` there for pictures and films.

Not hurt by it: the player's ship. That is a choice made here, shown on the page, and jj's to change.
Not tried: a real graphics card. The fire is the heaviest part (34 steps a point).
