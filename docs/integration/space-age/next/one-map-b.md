# The one map, part B: the galaxy

**27 December 2026 · Helper Four.** On `space/one-map` `be6adf22e`. Two commits: the cards (`b87e95f9d`), then the removal.

**Don't put the removal in the test version by itself.** Until `SpaceMap` stands, the galaxy can't be reached: today's Space opens on the planets instead.

## What is there
- `galaxy/GalaxyCard.jsx`: how much of it is his and what it brings, what it takes to begin, where it spreads to, his regions, the great places, and which map the game opens on.
- `galaxy/RegionCard.jsx`: one region: how full, what it brings, its name, who runs it, the door, its named stars and great places.
- Both take what one-map.md says. They call `go({ region, level: 4 })`, `go({ star })`, and `go({ star: "sun", level: 3 })` for the region the Sun is in.
- `galaxy/galaxyMarks.js`: `galaxyMarks(world)`, no date needed. Great places first, then his regions, fullest first, then the rest. Each also has `region`: the one a press opens.
- `galaxy/view.js` only draws now: `hold({ x, y, far })`, `far()`, `show(regionsOf(world))` for his gold, `choose` and `over` with one of `REGIONS` or null, `dispose()`. It takes no options; `{ held: true }` does nothing and can go.

## What is gone
- `Galaxy.jsx`, the Galaxy button, its line in the settings, the galaxy as a map mode, and `?spaceTrial=galaxy` in the address.
- A game kept on the old mode opens on Political.
- "The game opens on the galaxy" now calls `openSpace({ level: 4 })` (`GameUI/main.jsx`), each time the game is opened.

## Two mends on the way
- The galaxy measured itself as one pixel while out of sight close to a planet, so "how far off is all of it seen" was wrong there. It measures the box it lies in now.
- When the graphics card dropped the picture, the zoom's galaxy didn't hear of it and wasn't worked out again. It is now.

## Left for G
- `openSpace.js` has to pass on `level` (and `region`). Until then a game that opens on the galaxy opens Space on the planets.
- `SpaceMap`: the heading over a region (`regionName(world, n)`), and marking its events as read.
- `SpaceScreen.jsx` had to change in three lines, as it asked the old mode for the galaxy. It goes anyway.
- Already failing on `space/one-map`: `projection.test.js` and `noGradients.test.js` (both from `zoom/zoomView.js`), and `world.test.js` "every world fetches maps that are there" (`world/worldMaps.js` fetches a bare path, which Node can't).

## How it was checked
- 251 near tests: 248 pass, the three above fail.
- In the built game, in Chromium: one Space button, and no Galaxy button, with a region already his. A game kept on the old mode with "the galaxy" chosen opens Space, and shutting it shows Political. The same with "the Earth" opens on Political, and the Space button works.
- The cards by themselves, in a page made for it: their lists, names, spreading, opening a door, and where each press goes.
- The galaxy by itself: whole, close to, with his regions, one chosen, and after the graphics card dropped it (the same picture came back).

Not tried: the cards and names inside the new map, which isn't there yet, and Firefox for this part. The wonders and the second galaxy stay parked (`599fa2c74`, `9e0c9236d`); they are taken back out on this branch, so to bring them in later, revert the two reverts.
