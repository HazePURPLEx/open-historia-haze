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
