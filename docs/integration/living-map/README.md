# A living flat map

Asked for by the owner on 2 January 2027: make Earth's flat map fun, with his life on it and a map that moves while time runs. **A trial only: nothing in the game uses it yet.** It waits for his yes.

## The trial
- `scripts/alive-map/`: the page. `node scripts/alive-map/build.mjs <folder>`, then serve the folder. `shoot.mjs <built folder> <folder>` takes its pictures.
- It is the game's own flat map (`createFlatMap`, its war scene and its film of a war) with a canvas over it. The life, the events and the war in it are made up (`life.js`).
- New parts, in `src/Game/PoliticalMap/alive/`: `standing.js` (who stands where, and who is put together), `moving.js` (ways, the night), `paintAlive.js` (drawing). Tests: `standing.test.js`.

## What the game has already
- Where he is, his homes, work, businesses and people: `runtime/lifeOnMap.js`, from `schedule`, `character` and `circle`. People are shown as plain icons, and only down in a city (`lifeMarks.js`, `CITY`).
- Ringing, texting, planning and somebody's page: `GameUI/personOpen.js`. Going somewhere: `runtime/goOnEarth.js`. Faces: `runtime/personPhotos.js`.
- Live time: `Game/Live/clock.js`. Armies and the front: `PoliticalMap/warScene.js`. Events with their places: `runtime/eventPlaces.js`.

## What it doesn't know, and the proposal
- **A person without a place.** A card's `where` is free text and may be empty. Proposal: nobody is ever guessed onto the map. They are listed under "Not on the map", and he can type their town on their card.
- **Enemies.** A rival (`character.rivals`) has no place at all. Proposal: a place on the rival's record, empty until he finds out or types it. A rival who also has a card in the circle uses that card's.
- **Journeys.** The game keeps where somebody is, not that they are on the way. Proposal: when a card's place changes, the face travels there on the map. Only to look at; nothing is saved.
- **Which events show.** Proposal: those whose place is where he, one of his people or something of his is, and a war in such a country. The rest stay in Events.

None of it needs a new word to the AI. Showing where enemies are and which events pop up are new rules, so the owner says yes first.

## Chosen without asking, in the trial
- Three switches (faces, traffic and night, what happens). The night goes round slower than the days, or it would flicker. Planes and ships are only to look at. Time waits while a card is open. An event's words shrink to its sign after a week.

## Not done
- Joined to the game, to its real people and events, the Atlas and the Globe. Not tried on a real graphics card; without one, a picture of the moving layer took about 16 ms at 1600 by 900.
