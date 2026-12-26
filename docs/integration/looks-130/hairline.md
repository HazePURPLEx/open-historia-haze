# The soft hairline and the neck (he said yes, 26 December 2026, 16:16)

Branch `looks/hairline-and-neck`, on top of `looks/finer-hands`.

![Before and now](hairline-and-neck.webp)

## The hairline: eight styles

![Two rows of four styles, each before and now](hair/hairline-eight.webp)

- **He sees:** where hair is combed back or tied up, fine short hairs run from the edge into the skin, lying as the hair is combed, and the hair's colour fades into the skin over about a centimetre. Before, it was a hard step.
- **On:** low bun, high messy bun, high ponytail, sleek low ponytail, single braid, braid round the head, two braids, half up. On every woman, whoever's head she has. The other hairstyles have hair let down or a fringe over the edge, and are as they were, but for the colour's fade, which every bald head has with any hair.
- **Two braids** have it in the middle of the forehead alone: from the temple on the hair lies over its own edge.
- **How:** `soft_edge` in `tools/scene-maker-hair/best.py`, put on by `build.py` for all of `COMBED`; `tint` of `seat` in `people/heads.js` for the fade. The low bun has all the hairs he saw in the example, the others about half, a little broader.
- **Costs:** the eight files are 2.34 MB together, not 1.48; each is loaded when it is first worn. Putting one on for the first time takes 0.03 to 0.13 s longer (0.23 to 0.36 s for the bun), a body slider with half up on 7 ms a step more (49 to 56).
- **Nobody saved is changed.**

## The neck

- **He sees:** collarbones, the hollow over them, the notch between and the two cords of the neck, on every woman, and a little more blood at knees, elbows, knuckles and fingertips. Shown before as `throat.webp`.
- **Since the example:** on dark skin the collarbones shone in two pale patches. Less shine and a lower bone there, the darker the skin the more.
- **Men are as they were.** He has been shown no man's neck: `him < .5` in `skinMaterial` (`people/materials.js`) keeps it hers. The numbers for a man are in it, ready.
- **How:** `BODIED` in `people/materials.js`, worked out in the skin; no new file, no change of shape. About 1% a picture, close up.

## Weak

On a heavy body the bones show as much as on a thin one. Nothing was seen on a real graphics card, and no tied-up style lying down in bed.
