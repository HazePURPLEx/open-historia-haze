# The sulphur moon (the moon one lands on at Wolf 359 V)

Branch `worlds/sulphur-moon`, from `claude/project-thread-smw9wf` with `try/editor` merged in. The owner has approved the look from a trial drawing: yellow sulphur plains, a black lava lake with fire in its cracks, fountains of frost, a black sky with the violet giant in it.

## Done
- Its map (`scripts/space-age/sulphur/bake.py` writes `public/space/worlds/sulphur/`), its row in `worldThemes.js` (`sulphur: true`, key in `src/runtime/space/age/sulphurMoon.js`), its colours on the galaxy map and from a ship. Looked at in both.

## Next, in this order
2. The ground on foot: crust cracked into plates, black flows, lava lakes sunk in the plain, cliffs.
3. The fountains, from the ground, from a ship and on the map.
4. Landing places, texts, the page in the update notice `2027-01-glass-world`, tests, pull request.

## Traps
- A giant's moon goes by the giant's key. `fly/places.js` and `zoom/zoomView.js` leave its theme out on purpose, but not this one's.
- `calm` in `fly/planet.js`: 2 is this moon. Without it the bare ground shows black specks, because it has no craters.
