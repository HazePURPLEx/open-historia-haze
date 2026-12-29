# Faults on other worlds

The list is "After it" in `docs/integration/space-age/next/glass-world.md`. Branch: `claude/project-thread-bp436i`, from `try/editor`.

## Done

1. **The white disc at Calal (`r165-3`).** It wasn't in `fly/scene.js`: over a world he can land on, the sky is `land/skies.js`, whose ball round his eye drew a plain round sun behind the star that `fly/star.js` draws. Nearer the ground both were seen through each other, and on the ground only the round one was left. It was so at all eight kinds of odd star.
   Now `walk/oddSky.js` draws the odd star into a small picture (with `zoom/oddSuns.js`, as the map and the ship do), and the ground's sky has that where its sun stands, behind the clouds. The ball round his eye has only its glow.

2. **Clouds that looked like lumps** (`land/clouds.js`, on every world with clouds). They were great smooth balls, felt out with 34 equal steps of up to 265 m, which also left a woven pattern at their edges. Now each has a flat ragged foot and heaps on heaps above it, with dark folds and a dark side; the steps are long where there is nothing and short in a cloud. Without a graphics card a picture at 960 wide takes as long as before in the middle of them (3.9 s and 3.8 s) and less from above (3.2 s and 3.8 s).

3. **White blots in the lightning of the thunder world** (`world/windsGl.js`, also the violet giant). The net is bent so that it looks natural, and the bending draws some places out wide: a bolt there was a white blot. Now, near a bolt only, how wide it is gets felt out once more along the ball itself, and it is thin all its way. (Trap: only the bolt may go by that. When its glow did too, it went out in dark dots beside the bolts.) A picture took 238 ms and 228 ms before, without a graphics card (his ship's view lowers its own sharpness when it is slow, so this hides a part of any difference).

4. **White grains in the clouds seen from above** (`land/clouds.js`, branch `worlds/sky-grains`). The wide noise that says where clouds are was read with `texture2D` inside the loop. The graphics card then picks one of its small versions by how far apart neighbouring dots are, and here one can be a kilometre deeper than the other: it got the blurriest one, found no cloud between itself and the sun, and shone as if in full light. Now it is read with `textureLod(…, 0.)`.
   And a line of sight goes back to the very edge of a cloud when it comes into one (four halvings), so that far clouds don't fray into stripes.
5. **A second pair of stars in the visor's rim** (`walk/finish.js`, same branch). The rim mirrors the picture's glow at twice its size, big stars and all. Now it mirrors only the widest glow, spread wider still, and never brighter than a grey.
6. **A veil of cloud across the ship and the hills on high ground** (`land/scene.js`, same branch). The clouds one flies through are drawn over everything, and came in by the height above sea level, so somebody standing 750 m up saw them through the hills. Now it goes by the height above the ground as well.

## Next

Nothing left of the list's faults. More planets come next: a picture first.

## Traps

- The star is placed by the camera's own axes, exactly as `fly/star.js` does it. Any other way shows two of them, a little apart, while one sky fades into the other.
- By day the bright air is before the star: it is laid mostly on top of the sky, else the dark bands of a brown dwarf are darker than the air in front of them.
- What a water or a glass mirrors has no star in it, only the light: `ball` is 0 there.
- In `clouds.js`, `fold` is what the last call of `thick()` with a real distance left: the tries towards the sun use 1e6 so that they leave it alone.
- No backticks in a comment inside GLSL: it ends the string.
- Inside a loop along a line of sight, read every picture that has small versions with `textureLod`. `texture2D` leaves single wrong dots there.
- To see the visor's rim mirror a star, the star has to stand a quarter of the picture below its upper edge.
