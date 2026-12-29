# One theme for each world

29 December 2026, branch `claude/project-thread-nkckuk`. Asked for by the owner that night: worlds that belong together in climate, colours and creatures, not a mix of things; the swamp should have the swamp's colours; no boring worlds.

## How it works

`src/runtime/space/age/worldThemes.js` holds one row for each world with a theme, and `themeOf(place)` gives it (null for the rest, which are drawn exactly as before). Sky, clouds, sunlight, haze, mist, ground, water, reeds and the ball from space all read their colours there. Plants and animals have theirs in `lifeWild.js` (`THEMES`), dyed to match. It is only how things look: nothing is told to the AI, no rule changed, nothing new is kept in a save.

## The swamp, Delta Pavonis III (finished)

A drowned wood under violet mist. Teal and violet; only what is alive shines, in cyan.

- **Land:** level steps of still pools with low banks between (`open/bog.js`). No pool is deeper than one can wade. A ship may set down in shallow water there.
- **Where one lands** it is part of the ground of the whole world (`open/height.js`, `open/tiles.js`); **round a colony** a fine patch goes along with the walker (`walk/bogLand.js`).
- **Water:** `walk/pools.js`. **Mist and small lights:** `walk/mist.js`. **Reeds:** `walk/strewn.js` (`reeds`), `walk/green.js`.
- **Sky:** teal over violet, and a great ringed moon (`over` in the theme).
- **From space:** `world/globeGl.js`, `fly/planet.js`, `world/worldSkin.js` (`grows`, `tinge`).
- Trees, bushes and lawns in a colony there have the world's colours too. Boulders are left out: they have sunk.

## Not asked for in so many words

1. The ringed moon in the swamp's sky isn't a body on the map.
2. The small lights over the pools, and the glowing tips of the reeds.
3. A ship can stand in shallow water on that world.

## The next ones (planned, nothing built)

| World | Theme |
| --- | --- |
| The ice moon | Blue-white ice with cracks one can go down into, breathing holes, black rock with frost moss, northern lights; `ICE-WORLD.md` of the finds |
| A lava world | Black crust with a net of glowing cracks, a river of lava to the horizon, falling ash |
| Venus | A golden furnace: burnt gold, pale gold cloud |
| A sea world | Bare red-brown islands in bright shallows, great white storms |
| A moon under the violet storm giant | Silver dust under midnight haze, the giant filling half the sky |
| A glass world | Smooth clear ground with light moving deep below |
| Tau Ceti III, Eta Cassiopeiae IV | Living worlds that still have an Earth meadow; each needs a theme of its own |
| One machine world | Grey, exact and silent on purpose |

To add one: a row in `worldThemes.js`, then look at it with `scripts/space-age/land-test/stand.mjs` (landed) and in "Walk here".

## Left for later in the swamp

From the check of 29 December: the hard cut in the moon's rings where the shadow begins; a night sky that is brown black instead of deep teal or violet; reeds that are thin and stiff; lamp plants that all look alike. Not seen: a real graphics card.

## The second world: molten (Alpha Centauri I)

The owner's own "Molten Core" and "Molten Heart", made one world. Their yes to the look: 29 December 2026.

- `src/runtime/space/age/moltenWorld.js`: which world. Its row is in `worldThemes.js`; `bog.lava` says that lava lies in its hollows.
- `src/Game/Space/world/moltenMaps.js`: its rivers from space are those of `public/space/worlds/molten.webp` (Molten Core, laid flat with `scripts/space-age/giants/from-ball.py`). They go into its colours, its glow and its heights, so every picture of the world has them: the map, the small balls, the flight, the ground.
- `open/bog.js` `cracked`: the rivers on the ground, four sizes, the widest over eighty metres. Where the map glows they are wide and the plates are islands. From 200 m off they are drawn on the ground itself, point by point of the picture, by the same sums (`open/lines.js`), so they have no corners from the air and are the same ones he lands beside. A river gets a bed of its own only where the ground's points lie close enough together for it.
- `walk/lava.js`: the lava, and the burnt ground beside it.
- No craters there (`open/height.js` and `fly/planet.js`): lava has filled them.

Lava counts as water for whoever is on foot: one can step in half a metre deep, no further, and nothing happens to one. A ship can't land in it.

## The third world: a frozen sea (Proxima Centauri III)

The home of the owner's ice animals. The place is our pick: the nearest frozen world round another star.

- `src/runtime/space/age/frozenWorld.js`: which world. Its row is in `worldThemes.js`; `bog.ice` says that the sea in its hollows is frozen, and can be walked on.
- `open/plates.js`: how the ice breaks, into plates with corners in three sizes. `broken` is the ground's; `SEAMS` is the same sum for the picture, from 200 m off on, so the cracks are the same from the air as on foot. Two plates have drifted apart (an open crack, with clear ice at its bottom) or press together (a wall of broken blocks). Change one and change the other.
- `walk/ice.js`: snow, clear ice, the light in it by night.
- `public/space/worlds/frozen.webp`: its map from space, drawn by `scripts/space-age/ground/frozen-map.py`, put on by `world/moltenMaps.js`. Its cracks shine blue by night; its heights are a third of what they were.
- `lifeWild.js`: the blades of ice are the Glassroot, dyed blue and sunk into the snow (`sunk`).
- `sky.stars` of a theme gives its night sky its colours; the swamp has it too.
- `open/tiles.js` `rough`: on worlds of plates the ground depends on how far apart its points lie, so each piece asks for the coarser one's height as well and they meet at their edges. The molten world has this from here on.

Found on the way, and not touched: on other made worlds without much air a base takes its height from the world's map alone, without the great craters the ground has. In a deep crater it can stand on a tower of rock kilometres high (`levelAt` in `land/scene.js`).
