# Worlds: the 18 special planets are connected to the game

**2 January 2027 · thread "Design the 18 special planets" · branch `claude/project-thread-dqzh7u`.** Lies on `try/editor` `0df7aec03`, which holds the empty planets. Row 2.6 of `SATURDAY.md`.

## For the owner
The five one-of-a-kind planets and the 13 with a theme have their new ground in the game, as in the pictures you said yes to on 2 January (15:49). Players see nothing of it yet: it is switched off with the other new worlds, and all of them come in one update.

Not asked for, so it stands first: the large things of the pictures (ice blocks, towers of glass, cranes, lily leaves) now stand all over each planet and not only where one arrives. Lava there can be walked on and doesn't hurt, as on the other new planets.

## Cleaned up, 2 January, evening
The owner on the glass world's crystals, 17:53: "this needs a bit cleaning up". Before and after: `/mnt/project-files/special-planets/glass-world/`. Then the other 17 were looked over for the same kind of thing.

- **Every made world drew only the first 64 of each plant, stone and crystal** round the player (three.js remembers how long the first buffer was). Mended in `grow` in `made/join/things.js`, with a test in `join.test.js`. Grass, woods and stones are as thick as their descriptions say now, also on the empty planets. So the numbers of triangles further down are out of date.
- **Glass** (`special/glassCut.js`, `special/glassLook.js`): crystals cut by planes, and a look that follows the light through them, with cracks, worn edges and splinters. The diamond world has the same look without colour, and pointed stones. The glass ground has a look of its own (`"glass"` in `ownLook.js`).
- **Water lay far from where ships land** on the great swamp, the sea of lilies, the hot springs, the basalt coast and the rose lakes. `drowned: [up to how high, where it lies then]` in a description brings the low land of the planet's map down to the water (`made/join/heights.js`).
- **Coral** is one piece that forks, not bars laid together (`made/kitCoral.js`). The black pavement of the basalt coast is solid (`made/tops.js`).
- The near ground of the empty planets (`made/join/underfoot.js`) lies on these planets too, not on the glass.

Traps: pictures taken right after landing show half of it, things load for some ten seconds; a shader's `#define` needs a line of its own.

## What changed
- `made/join/which.js`: the 18 places get their own description (`special/index.js` `abroad(specialOf(place))`). Colours from space stay as they are (`fromSpace.js`).
- `made/special/quiet.js` (new): which of the old drawing of such a planet no longer shows, so that there is one ground and not two.
- `made/join/overIn.js` (new) and `made/special/overhead.js`: the aurora, and the floating pieces of the broken world.
- Shared files, each with a small change that only a special planet sees: `made/join/afield.js`, `airs.js` (black sky where there is no air), `blown.js` (standing steam and smoke), `things.js`, `open/real.js`, `land/scene.js`, `life/wild/scene.js` (there only its animals, not its old plants), `fly/planet.js` and `fly/oddWorld.js` (the brown glow goes on the way down where the sky is black). `made/spread.js`: a row may say `stretch`, how much taller than wide; no other world uses it.

## Tests
- All tests under `src/Game/Space` and `src/runtime/space`: pass, on top of `try/editor` as well. One in `doings.test.js` has a time limit that it missed on the busy machine; alone it passes. `updateNotices`, `noGradients`, `i18nCatalog` pass.
- All tests under `src/runtime`: the 22 language packs and the institution translations fail, as known. Three more fail, and they fail on `try/editor` `0df7aec03` without this work too: two in `runtime/rules/rules.test.js` (what the AI is told isn't all on the list, and the always-on four) and one in `runtime/skipNights.test.js`.
- The full `npm test` was stopped before its end, in the slow tests of the heads: 9,843 had passed and none failed.
- Switched off: `madeOn` gives nothing for any of the 18 and no notice tells of them (`join/closed.test.js`, `special/special.test.js`).
- All 18 landed on in the game's own drawing and photographed from 1.5 km and in four directions on the ground.
- Landing: at each of the 195 named places of the 18 a ship finds room there or nearby, nowhere farther than about five kilometres.
- Weight on the ground: 0.3 to 2.1 million triangles, 135 to 568 pieces, 43 to 55 kinds of shaders (the empty planets: up to 1.45 million and 507).
- AI requests: nothing in this work writes to the AI. No request was captured.

## Players see
Nothing yet. Opened (`madeOpen`): a part of the page "Ground worth landing on" in the notice `2027-01-the-liss` (`notesLiss.js`), "Eighteen worlds of their own". Pictures: `/mnt/project-files/special-planets/`.

## For whoever joins it
Everything here is new files and small changes; nothing of it waits for anything else. "Bring life to the great swamp" (`claude/project-thread-sovxla`) hangs its animals on `special/greatSwamp.js` from outside and needs nothing changed here.

## Decided without asking
- The sister worlds over the sea of lilies stand lower and half as wide again. The blue twin over the dry one is 9.5 degrees to each side; the red twin over the basalt coast too. The violet giant over the sulphur moon is 21 degrees.
- Alpha Centauri I is a sea of lava with land afloat on it.
- The colours are those the planets had (`worldThemes.js`), and no creature was added.

## Open
- The aurora world is blue from space and white and teal on the ground; the colours change on the way down between about 30 and 10 km. The broken world has its great cracks only from space and, smaller, on the ground.
- Living light is made for its night. In the game only its day was looked at; its night only on the picture page.
- Floating pieces are seen and can't be stood on or flown into.
- Not tried: a real graphics card, Windows, a flight all the way down in the built game, saving after a landing.
- `rooms.mjs` says "no room" for many places of these planets, old and new ground alike, because it uses rough maps; the count above was made in the game's own landing.

## Look at one
`WIDE=1920 node scripts/space-age/made-worlds/special.mjs <folder> start,hill p:trappist-1:4` (`HOUR=night` for its night). In the game's own drawing: `agree.mjs`.
