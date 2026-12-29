# The sulphur moon (the moon one lands on at Wolf 359 V)

Branch `worlds/sulphur-moon`, from `claude/project-thread-smw9wf` with `try/editor` merged in. The owner has approved the look from a trial drawing: yellow sulphur plains, a black lava lake with fire in its cracks, fountains of frost, a black sky with the violet giant in it.

## Done
- **Its map:** `scripts/space-age/sulphur/bake.py` writes `public/space/worlds/sulphur/` (25 seconds). Its row in `worldThemes.js` is `sulphur: true` and holds only while there is no air.
- **The ground:** `src/Game/Space/open/sulphur.js` has the lakes of lava, the black flows and the mountains (heights), and the look of the crust, the cliffs and the lava (GLSL). It goes in through `ownGround.js`.
- **Fountains of frost:** `walk/fountains.js`. Each rises out of a lake and is looked through in 40 steps.
- **Round a town:** `walk/sulphurLand.js` lays the same land into the town's own. Each lake near it has a ring of finer ground along its rim.
- **Places:** `runtime/space/age/sulphurMoon.js`, each on a shoulder over a lake. They are the five it had before, with the same names, ids and uses: more of them, or other uses, would change how many settlers find room and what they earn (`lands.test.js` and `stars.test.js` watch over it).
- **Notice:** `2027-01-sulphur-moon`, an entry of its own.

## Next
- Fountains large enough to be seen from space and on the map (now one sees them from about 60 km up and below).
- A colony one flies to by ship has level ground close round it; its lakes lie further off than on foot.

## Traps
- A giant's moon goes by the giant's key. `fly/places.js` and `zoom/zoomView.js` leave its theme out on purpose, but not this one's.
- `calm` in `fly/planet.js`: 2 is this moon. Without it the bare ground shows black specks, because it has no craters.
- The small dents of the crust are worked out from the plates themselves (`edge_`). Taken from one point of the picture to the next (`dFdx`) they came out as coarse squares.
- The crust on a lake carries whoever steps on it. Nothing stops him and nothing hurts him.
- The first picture after a landing on the test page shows the coarse land, with torn edges at a lake and the ship hanging in the air. Wait until `landing.open.wanted` has been 0 for a while; `stand.mjs` stops waiting too early here.
