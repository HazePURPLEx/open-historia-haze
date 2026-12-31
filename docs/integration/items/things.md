# Artifacts, loot, trade goods and explorer's things

Branch `items/loot-and-artifacts`, from `claude/project-thread-qezx2r` (`a67d6c008`). No pull request.

## Where it stands (31 December 2026)
- **The list is written:** `src/runtime/space/age/things.js`, 720 things: 60 for each of 12 peoples (Liss, green Liss, violet Liss, Hurn, Kessari, Naiun, Velune, Ordin, Orrukai, Ennu, Ouranth, Thrum), each 10 artifacts, 20 pieces of loot, 20 trade goods and 10 explorer's things.
- **They have a shape in 3D** (`public/space-age/things/`, 128 MB together, 180 KB each on average). All 720: each was looked at once on a sheet of pictures, and what was wrong there was made again.
- **The owner has seen and approved** the list of the Liss and three of its shapes (the Eighth Cup, the diver's lamp, the captain's keys), and asked for the same for every people. **He hasn't seen the rest yet.**
- **Nothing of it is in the game yet.** No shop, chest, market, pirate or inventory reads the list. The AI is told nothing.

## Made up for this list, to be checked by the owner
- **Places.** The three of the Liss are the owner's. Every other people got two places to look for things in (`PLACES`, "Two more places of each"). None of them stands in a world yet.
- Every story, maker, price and weight.
- **`bears`** (heat, cold, bad air): the only word in `DOES` that isn't in the owner's first list. Leave it out if worlds should never be hot, cold or without air for the player.

## Add your own people or place
Everything is in `things.js`; its head explains each word.
1. New places go into `PLACES`, new sets into `SETS`.
2. Write the lists of your people the way the others are (short rows inside `by("<people>")`) and add them to `THINGS`.
3. `does` may only use what `DOES` knows. Something new there is a new rule: ask the owner first.
4. `node --test src/runtime/space/age/things.test.js` says what is missing.

Rules of the list: everything is for something, not only to be sold. A curse changes how people behave, never what the player can do. No weapons and no ammunition. Grades are those of `gear.js` (common, fine, rare, fabled).

## How a thing gets its shape
Needs `pip install bpy pillow` and `npm i gltfpack` somewhere outside the repository. All of it is in `scripts/space-age/things/`:

| File | What is in it |
|---|---|
| `shape.py` | The tools: turning, tubes, sheets, plates, melting together, baking |
| `stuffs.py` | Materials: old gold, brass, rusty iron, wood, leather, cloth, shell, glaze, wax … |
| `forms.py`, `kinds.py` | Things many need: boxes, casks, sacks, books, lanterns, masks, boots, cloaks, crates of something |
| `liss.py`, `hurn.py`, … `thrum.py` | One file for each people, one entry for each thing |

1. Add a line `M["<id>"] = lambda t: …` to the file of your people (centimetres, z up). An artifact also goes into `FINE`, and gets finer pictures.
2. `python <people>.py <folder> <id>`: about ten seconds. Colour, wear, dirt and roughness are baked into pictures of 512 points (artifacts 768, those of the Liss 1024). Add `again` to make it once more.
3. `GLTFPACK=<path> node scripts/space-age/things/pack.mjs <folder> <id>` packs it, puts it into `public/space-age/things/` and writes its line in `src/Game/Space/things/shaped.json` (what glows, what is glass, how it is held).
4. Look at it: `python scenery.py <folder> chest` and `... shelf` once, then `node scripts/space-age/things/shoot.mjs <pictures> scripts/space-age/things/views.json . <folder>`.
5. `node --test src/Game/Space/things/things.test.js` checks size, triangles and that nothing is missing.

A thing has at most 33,000 triangles near by and a tenth of that from 1.8 metres on (at most 6,500, for crates full of small things), and is drawn in one to three calls. Files are only fetched when a thing is shown. `createThing(id, { fit })` gives it; `fit` is called once for each of its materials, so that it takes the light of the place it is in (`fitted` in `made/look.js`).

## What is needed
Nothing here is changed by this branch. After the owner's yes:

| From | What |
|---|---|
| **Shops** (`city-life.md`, `wares.js`) | A shop that sells explorer's things, in Auralis or on the canal, and in the cities of the other peoples: its shelves with `wares: [{ id, at, size }]`, filled with `createThing`. Pearls and tokens taken as money (`pays`). A price that is a fifth lower in one place (`cheaper`) |
| **Worlds** | The Drowned Council, Auralis, the Singing Hollow and the two places of each other people (`PLACES`) don't exist yet. Places in them where things lie, chests and doors that open (`opens`), water to dive in (`air`, `deep`), rock to climb (`climb`), lamps that light (`light`), heat, cold and bad air if there is to be any (`bears`), and something that answers `finds` and `calls` |
| **Law** (`city-law.md`) | Forbidden goods: `forbidden: { place: why }`. A search of the hold, and what `hides` and `papers` do about it |
| **Markets** (`goods.js`, `buying.js`) | Markets in the cities of the peoples. The trade goods have `rich`, `wants`, `price` and `from` as in `goods.js`, only by place and not by kind of ground |
| **Pirates** (`loot.js`) | A line in `DROPS` for things: `{ kind: "thing", id }`, by `drops` and `grade` |
| **Homes** | A shelf at home where a thing stands. Relics can already be on show in a property (`relics.js` `home`) |
| **Weapons** (`arms/hold.js`) | A hand that can hold something that isn't a weapon: `SHAPED[id].held` says how |

## Not tested
- A real graphics card, how smooth it runs, Windows. All pictures come from Chromium without a graphics card.
- The things inside the playable city, in the city's own light (`fitted`). Bare metal lives from what it mirrors: with nothing bright around it, it looks black.
- How each is held. Three were tried in the game's own glove (cup, lamp, keys); for the others the grip is worked out from their size.
- The change to the lighter shape at 1.8 metres while one walks.
- Whether 128 MB is too much for the download. They are only fetched one by one when shown, but the desktop version would carry all of them.
- Prices and weights: guesses, never played.
