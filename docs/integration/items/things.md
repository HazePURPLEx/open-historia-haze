# Artifacts, loot, trade goods and explorer's things

Branch `items/loot-and-artifacts`, from `claude/project-thread-qezx2r` (`a67d6c008`). No pull request.

## Where it stands (31 December 2026)
- **The list is written:** `src/runtime/space/age/things.js`, 60 things of the Liss: 10 artifacts in 3 sets, 20 pieces of loot, 20 trade goods, 10 explorer's things.
- **Three are finished in 3D:** the Eighth Cup, the diver's lamp, the captain's keys (`public/space-age/things/`, about 1 MB each).
- **It waits for the owner's yes** on the list and the three. Only then the other 57 get a shape.
- **Nothing of it is in the game yet.** No shop, chest, market, pirate or inventory reads the list. The AI is told nothing.

## Add your own people or place
Everything is in `things.js`; its head explains each word.
1. New places go into `PLACES`, new sets into `SETS`.
2. Write the lists of your people the way the Liss' are (`LISS_ARTIFACTS`, `LISS_LOOT`, `LISS_TRADE`, `LISS_GEAR`) and add them to `THINGS`.
3. `does` may only use what `DOES` knows. Something new there is a new rule: ask the owner first.
4. `node --test src/runtime/space/age/things.test.js` says what is missing.

Rules of the list: everything is for something, not only to be sold. A curse changes how people behave, never what the player can do. No weapons and no ammunition. Grades are those of `gear.js` (common, fine, rare, fabled).

## How a thing gets its shape
Needs `pip install bpy pillow` and `npm i gltfpack` somewhere outside the repository.
1. Write a function with its id in `scripts/space-age/things/liss.py` (centimetres, z up; tools in `shape.py`) and add it to `ALL`.
2. `python scripts/space-age/things/liss.py <folder> <id>`: one minute. Colour, wear, dirt and roughness are baked into pictures of 1024 points.
3. `gltfpack -i <folder>/<id>.glb -o public/space-age/things/<id>.glb -cc -kn -km -si 1 -vp 14 -vt 12 -vn 10`
4. Add it to `SHAPED` in `src/Game/Space/things/things.js`, with how it is held.
5. Look at it: `python scripts/space-age/things/scenery.py <folder> chest` and `... shelf` once, then `node scripts/space-age/things/shoot.mjs <pictures> scripts/space-age/things/views.json . <folder>`.

A thing has at most 30,000 triangles near by and a tenth of that from 1.8 metres on, and is drawn in one to three calls. `createThing(id, { fit })` gives it; `fit` is called once for each of its materials, so that it takes the light of the place it is in (`fitted` in `made/look.js`).

## What is needed
Nothing here is changed by this branch. After the owner's yes:

| From | What |
|---|---|
| **Shops** (`city-life.md`, `wares.js`) | A shop that sells explorer's things, in Auralis or on the canal: its shelves with `wares: [{ id, at, size }]`, filled with `createThing`. Pearls and tokens taken as money (`pays`). A price that is a fifth lower in one place (`cheaper`) |
| **Worlds** | The Drowned Council, Auralis and the Singing Hollow don't exist yet. Places in them where things lie, chests and doors that open (`opens`), water to dive in (`air`, `deep`), rock to climb (`climb`), lamps that light (`light`), and something that answers `finds` and `calls` |
| **Law** (`city-law.md`) | Forbidden goods: `forbidden: { place: why }`. A search of the hold, and what `hides` and `papers` do about it |
| **Markets** (`goods.js`, `buying.js`) | Markets in the cities of the peoples. The trade goods have `rich`, `wants`, `price` and `from` as in `goods.js`, only by place and not by kind of ground |
| **Pirates** (`loot.js`) | A line in `DROPS` for things: `{ kind: "thing", id }`, by `drops` and `grade` |
| **Homes** | A shelf at home where a thing stands. Relics can already be on show in a property (`relics.js` `home`) |
| **Weapons** (`arms/hold.js`) | A hand that can hold something that isn't a weapon: `SHAPED[id].held` says how |

## Not tested
- A real graphics card, how smooth it runs, Windows. All pictures come from Chromium without a graphics card.
- The things inside the playable city, in the city's own light (`fitted`). The pictures show the real food shop and the game's own glove, with lamps of the test page.
- The change to the lighter shape at 1.8 metres while one walks.
- Prices and weights: my own guesses, never played.
