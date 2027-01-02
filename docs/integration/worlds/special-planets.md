# The 18 special planets: a new ground for each, drawn with the Fate Engine

**2 January 2027 · the thread "Design the 18 special planets" · `claude/project-thread-dqzh7u`.** Built on `claude/project-thread-sd66se` `e0e0edb4f`.

## For the owner
Each of the 18 planets that stand out from space now has a ground that matches what one sees from up there: the eye, the aurora, the diamond, the broken and the dry twin world, and 13 more with one idea each. Nothing of it shows in the game yet. It waits for a yes to the pictures.

## What changed
Only new files, nothing that exists was touched:
- `src/Game/Space/made/special/`: one file for each planet, `index.js` with the list (`specialOf(place)`), `kit.js` and `kitThemed.js` with their own shapes, `overhead.js` for the aurora.
- `scripts/space-age/made-worlds/special.mjs` and `specialPage.js`: photographs them.

## Look at one
`WIDE=1920 node scripts/space-age/made-worlds/special.mjs <folder> start,hill p:trappist-1:4` (`HOUR=night` for its night; best for Eta Cassiopeiae IV). The views: start, hill, near, up, left, right, back, down, air.

## To connect one (after the owner's yes)
1. `madeOf(place)` in `ofPlace.js` has to ask `specialOf(place)` first, and `createMade` has to get `shapes: kitOf()` and, for the aurora, `withOver(made, say)`.
2. `special.test.js` says that the game shows none of them yet. That line goes when they are connected.
3. All new worlds go out in one update, with its notice.

## Decided without asking
- The sister worlds over the sea of lilies stand lower and half as wide again, so that one sees them over the flowers. The blue twin over the dry one is 9.5 degrees to each side; the red twin over the basalt coast too.
- The violet giant over the sulphur moon is 21 degrees to each side: as large as a giant is from its nearest moon.
- Alpha Centauri I is now a sea of lava with land afloat on it.
- The colours are those the planets had (`worldThemes.js`), and no creature was added.

## Tests
`node --test src/Game/Space/made/special/special.test.js`: 20 of 20. Each planet is the same every time, names only shapes that exist, one can stand where one arrives, and the game doesn't show it yet.

## Not done, not tried
- A little over the limits of 2.5 million triangles and 330 pieces: the hot springs from the hill (2.7 million, 332 pieces) and the broken world from the hill and close by (2.7 to 2.9 million, up to 353 pieces). Fewer and simpler stones and terraces changed almost nothing, so it is probably the land itself.
- On `sd66se` the OLD ground of the hot springs isn't drawn: `walk/air.js` and `walk/springs.js` both name something `hung`. Told "Get the Liss city playable", which holds those files.
- The named places (shores, mountains) are not tied to the new ground yet, and the view from space hasn't been compared with it place by place.
- Nobody has walked on one. Not tried: the built game, a real graphics card, Windows' own shaders. Of the nights only the one of Eta Cassiopeiae IV was looked at.
