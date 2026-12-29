# Faults on other worlds

The list is "After it" in `docs/integration/space-age/next/glass-world.md`. Branch: `claude/project-thread-bp436i`, from `try/editor`.

## Done

1. **The white disc at Calal (`r165-3`).** It wasn't in `fly/scene.js`: over a world he can land on, the sky is `land/skies.js`, whose ball round his eye drew a plain round sun behind the star that `fly/star.js` draws. Nearer the ground both were seen through each other, and on the ground only the round one was left. It was so at all eight kinds of odd star.
   Now `walk/oddSky.js` draws the odd star into a small picture (with `zoom/oddSuns.js`, as the map and the ship do), and the ground's sky has that where its sun stands, behind the clouds. The ball round his eye has only its glow.

## Next

2. Clouds over Alpha Centauri IV look like lumps from 1 km up (`land/clouds.js`, shared by every world with clouds).
3. Two or three very thick bolts on the thunder world (`world/windsGl.js`).

## Traps

- The star is placed by the camera's own axes, exactly as `fly/star.js` does it. Any other way shows two of them, a little apart, while one sky fades into the other.
- By day the bright air is before the star: it is laid mostly on top of the sky, else the dark bands of a brown dwarf are darker than the air in front of them.
- What a water or a glass mirrors has no star in it, only the light: `ball` is 0 there.
