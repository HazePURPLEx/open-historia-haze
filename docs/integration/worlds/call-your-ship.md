# Worlds: the ship comes when it is called

**1 January 2027 · worlds team · `worlds/call-your-ship`.** Built on `try/editor` `07161d6e`.

## For the owner
Walked far from the ship on a moon, an empty planet or at a colony of your own, you press C, or the button at the top, and it flies over to you by itself. It comes down on level, free ground 20 to 40 metres away, or as near as there is, and tells you how far. It never comes down on you, on people or on buildings. The map and the save know where it stands then.

## What changed
- `Space/land/call.js` (new): where it comes down (`placeFor`) and how it flies there (`call`, `comes`). It lifts off and sets down with `way.js` as ever; between the two it flies 38 to 260 metres over the ground at up to 300 metres a second.
- `Space/land/scene.js`: the ship goes on moving while he is on foot; its hull is gone through anew where it stands; `call` gives how far, or why not.
- `Space/land/inGame.js`: `call()`; `where()` gives the place it goes to while it is on its way, so a game saved then has it there.
- `Space/land/over.js` `saidCalled`: the lines he is told. `Space/fly/Flight.jsx`, `walk/FootScreen.jsx`, `walk/useFoot.js`: the key C, the button, the line on the screen.
- `runtime/spaceSound.js`: its engine is quieter the further off it is.

## How it behaves
- Nearer than 60 metres there is no button, and C says that it stands close by. C again while it flies: it comes to where he is now.
- Steps somebody under it, it goes elsewhere; low down it waits until they are out of the way.
- Where no level, free ground is within 6 kilometres it stays, and says so. On the Earth it stays at its port, and says so.
- In a people's city it waits at their station as before: there is no such key there.

## Tests
- `land/call.test.js` (new, seven tests) and the tests of landing, walking, flying, the notices, colours and words: 210 of 211 pass. The one that fails lists the sound files, which this checkout leaves out. The full suite was not run.
- Played in the built game (Chromium, Linux, software graphics, the pretend AI): on the Moon, 420 metres from the ship, C; it came down 26 metres from him, the save had its new place, and he climbed in. With the new worlds also: the map, and the game loaded again.
- AI requests: unchanged. Nothing that builds them was touched.

## Players see
The notice `2027-01-call-your-ship`; the button "Call your ship" on foot; the ship coming.

## Open
- Not checked: a call inside one of his own colonies (only by the tests of the sums), Windows, a real graphics card, a touch screen, how the engine sounds by ear.
- The rover of the new worlds has its own part (the ship leaves it where it stands, and never comes down on it): on `claude/project-thread-3cnyvr`, `docs/integration/worlds/driving.md`.
