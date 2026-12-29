# Faults on other worlds

The list is "After it" in `docs/integration/space-age/next/glass-world.md`. Branch: `claude/project-thread-bp436i`, from `try/editor`.

## Done

1. **The white disc at Calal (`r165-3`).** It wasn't in `fly/scene.js`: over a world he can land on, the sky is `land/skies.js`, whose ball round his eye drew a plain round sun behind the star that `fly/star.js` draws. Nearer the ground both were seen through each other, and on the ground only the round one was left. It was so at all eight kinds of odd star.
   Now `walk/oddSky.js` draws the odd star into a small picture (with `zoom/oddSuns.js`, as the map and the ship do), and the ground's sky has that where its sun stands, behind the clouds. The ball round his eye has only its glow.

2. **Clouds that looked like lumps** (`land/clouds.js`, on every world with clouds). They were great smooth balls, felt out with 34 equal steps of up to 265 m, which also left a woven pattern at their edges. Now each has a flat ragged foot and heaps on heaps above it, with dark folds and a dark side; the steps are long where there is nothing and short in a cloud. Without a graphics card a picture at 960 wide takes as long as before in the middle of them (3.9 s and 3.8 s) and less from above (3.2 s and 3.8 s).

3. **White blots in the lightning of the thunder world** (`world/windsGl.js`, also the violet giant). The net is bent so that it looks natural, and the bending draws some places out wide: a bolt there was a white blot. Now, near a bolt only, how wide it is gets felt out once more along the ball itself, and it is thin all its way. (Trap: only the bolt may go by that. When its glow did too, it went out in dark dots beside the bolts.) A picture took 238 ms and 228 ms before, without a graphics card (his ship's view lowers its own sharpness when it is slow, so this hides a part of any difference).

## Next

Nothing left of the list's faults. More planets come next: a picture first.

## Traps

- The star is placed by the camera's own axes, exactly as `fly/star.js` does it. Any other way shows two of them, a little apart, while one sky fades into the other.
- By day the bright air is before the star: it is laid mostly on top of the sky, else the dark bands of a brown dwarf are darker than the air in front of them.
- What a water or a glass mirrors has no star in it, only the light: `ball` is 0 there.
- In `clouds.js`, `fold` is what the last call of `thick()` with a real distance left: the tries towards the sun use 1e6 so that they leave it alone.
- No backticks in a comment inside GLSL: it ends the string.
