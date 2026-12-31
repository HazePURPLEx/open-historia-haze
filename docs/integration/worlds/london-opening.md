# London: the opening scene

**Banked on 31 December 2026, not being built.** Start with `docs/design/opening-scene/` in `try/editor` (pull request 413): the story, the newest words, the target pictures and the ways on. The words in `openingWords.js` here are older. This page is only about the first, refused version.

State: the test page was walked on a real PC on 31 December 2026 and refused: very long loads, a page that stands still, rain far too loud, broken hands, people with their arms held out, a street that looks poorer than the pictures. **The drawing in `src/Game/Space/london/` is given up.** Flat, stairs, front door and the first stretch of street are built anew as one place on the shared builder (`made/street/street.js`) by the thread of the dusk street. What stays from here: the story, its words and checkpoints (`opening.js`, `openingWords.js`), the midnight (`selves.js`) and the bridge, which follow the same way later. Nothing of this is in the game.

## Why it stood still (measured 31 December, no graphics card)

Each place is made whole, at once, on the page's own thread, and the place before it is thrown away with all its programs:

| | flat | street | bridge |
| --- | --- | --- | --- |
| Whole people made one after the other | 5 | 24 | 28 |
| Pictures on the graphics card | 0.7 GB | 2.0 GB | 2.0 GB |
| Programs made | 42 | 64 | 45 |
| Windows' compiler for their fragment parts, one after the other | 16 s | 29 s | 18 s |
| The same, each different one counted once (with vertex parts) | 18 s | 13 s | below 1 s (the rest are the same as in flat and street) |
| Pieces and triangles drawn for one picture | 245, 3.6 M | 778, 10.7 M | 598, 2.4 M |
| Making it here, software drawing | 36 s | 82 s | 86 s |

- The slowest shaders are the people's skins with `wetted` on them: 2.0 to 2.5 s each, made twice, because `still()` in `place.js` takes the surroundings away and puts them back.
- Nothing is drawn and nothing is said until all of it is done, so the page is black at the start and stands still at each cut.
- Not known: whether the graphics card also lost its picture on that PC. The page doesn't listen for that (`webglcontextlost`), and it would look the same.
- For whatever is built next: one place, everything made before the first step, programs through `prepare.js`, people out of `made/crowd/` with a few whole ones, no `wetted`.

## What it is

The start of the game on foot, in three places with cuts between them: a flat above a shop on Kingsland Road, a stretch of the walk with its shops, and London Bridge at midnight on New Year's Eve, where time stands still. The clock moves at checkpoints only, so midnight always falls at the bridge.

What happens, in order: four things to look at in the flat, one of them a watch that ticks on the bridge again; the street with a buzz of the telephone, a group that wants its picture taken, somebody who asks whether one is all right, and one's own reflection in the shop windows, a third of a second late; the bridge with an old voicemail and the countdown; the flash; the Warlord, the Architect and the Paragon with one's own face, one after the other, and then one's real self between them, without light; one key, "Yes."; they become one; gold and blue lightning; an oath; the ring; a voice.

Kept: no method is shown or told, no fall, no ending in which it happens; nothing dangerous lies in a window or a room; nobody in the crowd is a child.

## Where things are

- `src/Game/Space/london/`: what draws it. `opening.js` the scene as one plays it, `openingWords.js` all its words, `flat.js`, `street.js`, `bridge.js` the three places and who stands there, `place.js` a place put together (mirrors, what is seen all round, shadows), `look.js` one shader for everything solid and one for glass, `folk.js` the game's own people (also as light and as a reflection), `selves.js` the Warlord, the Architect, the Paragon and he himself at midnight (their poses, plates, cloaks, the tree of ways; the light in them is `ofLight` in `folk.js`), `bolts.js` the lightning, `sky.js`, `water.js`, `rain.js`, `hand.js`.
- `scripts/space-age/london/`: what makes the files. `mapped.py` the real town out of the open map, `skins.py` materials, `signs.py` and `prints.py` lettering, `forms.py` shapes, `flat.py`, `street.py`, `shops.py`, `bridge.py` the places, `light.py` their light, `fewer.mjs` people with fewer triangles for further off; `shots.js` who is where, `page.js` and `shoot.mjs` single pictures; `play.html`, `play.js`, `sounds.js` the page, `make-page.mjs` puts it together, `play.mjs` walks it.

```bash
node scripts/space-age/london/shoot.mjs <made> <pictures> walk,room,frozen 1920 1080
MESHOPT=<folder with meshoptimizer> node scripts/space-age/london/fewer.mjs <made> room,walk,frozen
node scripts/space-age/london/make-page.mjs <made> <page>
node scripts/space-age/london/play.mjs <page> <pictures> flat     # then street, then bridge: one after the other, never two at once on a new folder
```

The makers need python with numpy, scipy, shapely, mapbox_earcut, mapbox-vector-tile, Pillow and bpy. The light of the flat takes about 6 minutes, that of the street 6 to 8 and 8.5 GB of memory: draw nothing beside it.

## To know

- The town comes from OpenStreetMap by OpenMapTiles and OpenFreeMap; the page names them, and whatever shows this must. The map is of today, not of 2015. Shop names are invented.
- The bridge has no light worked out beforehand; the flat and the street have. What people carry there has none either: it takes what comes from all round (`look.js`).
- `people-<cut>.bin` belongs to exactly those people: after a change of who stands there or what they wear, make it again. Whoever isn't in it is drawn whole.
- The new midnight (`selves.js`), the passer-by who comes up and stops, and the three who laugh into the telephone are on this branch and walked by script, but not on the page yet: it waits for a yes to the pictures. To put them there: `make-page.mjs` into a new folder that holds the old `asked.json`, then send up `index.html`, `in.js`, the workers, `packs.json` and whatever pack changed.
- The lightning in the selves is drawn once for each of them (`runsIn` in `folk.js`), as seen from in front; it branches and never closes.
- **Who the player is** comes in through one row, `ME` in `shots.js`: `{ drawn: "him", name, age, skin, hair, hairColour, beard, shape, wear, colours }`. The hands, the reflection, the Warlord, the Architect, the Paragon and the real self are all made from it, so a character chosen beforehand only has to fill that row. `folk.js` (`fill`) lays it over what `newcomer` makes out of the name; the face itself still follows from the name, and a chosen head, eyes or face needs a line there. The three keep their own hair, beard, clothes and build. `selvesOf(ME, ...)` and `CHARGED` must be made from the chosen row, not from the one in the file. The photograph of the mother (`mum.jpg`) is one fixed picture for a fair player. Only a male player is planned for now.
- What can be left out without anything else changing: `low` in `createOpening` (head bowed, colours fading).
- The three figures, the mother's photograph and the reflection are one face for now. In the game they must follow the player's own looks, and so must "sir" or "ma'am" (`woman`).

## Not tested

A real graphics card (pictures a second), a telephone, Windows, the sounds by ear.

## Next

1. What is found when it is walked.
2. A second stretch of the way (Bishopsgate) and recorded or better made sound, if wanted.
3. The new opening text of the scenario, once its exact words are approved; then the scene in the game, with its update notice.
