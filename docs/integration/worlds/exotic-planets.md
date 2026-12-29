# Exotic planets: the glass world and later ones

Branch `worlds/exotic-planets`, from `claude/project-thread-smw9wf` (`5f685fa24`) with `claude/project-thread-3d7i1j` (`a02378575`) merged in. What the world is meant to be: [glass-world.md](../space-age/next/glass-world.md).

## Done
- **Three pictures for the owner** (on foot, from space, a look down into the floor), 29 December 2026. They wait for a yes. Nothing under `src/` is changed.
- They are drawn by a trial page: `node scripts/space-age/glass-look/shoot.mjs <folder> [foot,space,down]`. `WIDE=1280 OVER=1` gives a quick one in about ten seconds; the full size takes up to a minute and a half without a graphics card. The views are in `views.json`.

## How the trial draws it
It uses three.js with shapes and shaders, as the game does, so that it can be carried over.
- **One glass for all of it** (`glass.glsl.js`): `bands.png` is one line across the stripes of the owner's orb (`bands.py` makes it), and `layer` says where on that line a place lies. Blue, dark blue, violet and pale edges, nothing else.
- **Floor:** flat plates cut to the lines between them, a hair aslant, thrown up along lines where the ground broke. Four veils of bands lie at 5 cm to 5 m; the eye's line is bent into the glass. `struck` makes the cracks that run out from a blow, with walls that go down.
- **Blades:** thin pieces cut by at most 14 flat breaks. The light is followed through each from break to break (four times), so what is behind shows through it, bent. They are drawn from far to near in lots, each over a copy of what lies behind it.
- **Mirror in the floor:** the blades drawn once more from below.
- **From space:** great breaks go straight through the ball and shift its bands; light that goes in is gathered on the far side.

## Next, after the yes
1. The world's row and place: Barnard's Star e (`p:barnards-star:4`), the lightest world of the nearest stars, without a look of its own until now. The pictures use the size its star has in its sky. Its star is a red one; the pictures show it pale (as `PALE` in `walk/heavens.js` does for others).
2. Floor and blades in the game's ground, then the ball on the map and from a ship, then its texts and its update notice.
3. What comes after it: the list in glass-world.md.

## Not known
- How fast it is on a real graphics card. The mirror, the lots of blades and the five soft looks at each shadow are the dear parts, and must be made lighter for the game.
- A landing, a colony and the rover on it. The blades must leave level ground free.

## Traps
- The ball's cracks must be planes through it. Cells side by side look like a football.
- Long waves in the floor's mirror make it look like water: keep them very small, and let the mirror break from plate to plate.
