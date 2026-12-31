# Jumping and driving on empty worlds: where it stands

Branch `claude/project-thread-3cnyvr`, on top of `claude/project-thread-sd66se`, which has taken it in. The rover works in a game built with `VITE_MADE_WORLDS=1`; without that nothing of it is there. No pull request: all worlds change in one update. How a vehicle is made: `vehicles.md`.

## Done
- **Jumping.** `made/ofPlace.js` gives every made world its own `pull` (most had Earth's). `made/tops.js` and `made/stops.js`: stones are solid as they are drawn; one lands on them and stands there. Fins, fangs and orbs are solid now too.
- **A boost** on a second press in the air: `boost` (metres) of `walk/walker.js`. Off unless asked for. Nobody has said yes to it yet.
- **The rover** (`src/Game/Space/drive/`): `car.js` how it moves (pure, no picture), `floor.js` what it stands on and bumps into, `model.js` the runabout with a suited driver, `trail.js` wheel marks and dust, `ride.js` getting in and out, camera, all of it together.
- Pictures: `RATIO=2 node scripts/space-age/made-worlds/drive.mjs <folder> <shots.json> p:trappist-1:1 moon "p:trappist-1:1=blue glaciers"`. Tests: `node --test src/Game/Space/drive/car.test.js` (`TELL=1` says how far it got on each world).
- Speed: at 15 and 30 metres a second land and rocks are there before him; at 60 small stones come late now and then.

- **A page to try it on**: `DRIVE=1 node scripts/space-age/made-worlds/wildBuild.mjs <folder>/index.html <pictures> "Mars=mars" …`. It writes `models.js` beside the page; both are published together. Without `DRIVE=1` the page is as before.
- **In the game** (31 December, the owner's yes to the rules): V by his landed ship sets the rover down, E gets in and out, it stays where it is parked, the map of that world shows it, it is back aboard at the next landing. `land/rover.js`, `runtime/space/age/rover.js`, hooks in `land/scene.js`, `land/inGame.js`, `land/over.js`, `fly/Flight.jsx`, `walk/afoot.js`, `walk/useFoot.js`, `SpaceMap.jsx`, `zoom/zoomView.js`.
- **Played in the built game** (Chromium, no graphics card, pretend AI): an old save opened, set down, driven, parked, left, seen on the map, loaded again, flown off without it, landed, aboard again; the save says the same.
- **Seen on the test page of the ground** (`scripts/space-age/land-test`, `build({ rover })`): a colony (domes and walls stop it), the red desert of TRAPPIST-1 b, over the edge from one piece of land to the next.
- **Mended on the way:** shadows fell beside the ground on foot on high land far from a colony; the whirls of dust on made worlds were not drawn.

## NEXT
1. The owner drives it in a copy of the game on a real graphics card: never under 90 pictures a second at maximum. Not measured yet.
2. A word from the owner on the jet boost. It is off.
3. An update notice, together with all worlds.
4. Later, the owner's wish: more kinds of vehicles (`vehicles.md`, "What the shared part can't do yet").

## Choices that are mine, for the owner to see
Top speed 24 metres a second, less where a world pulls little (about 14.5 on the Moon); where a world pulls less than 7 metres a second squared, small jets on the rover press it onto the ground as if it did, so that it steers and brakes there (`PRESS` in `car.js`); from 1.3 metres up they let go and only the world pulls, never less than 1.6; it is set on its wheels again when it lies still on its side; deep water turns it back; a rock throws it up no faster than 5 metres a second.

## Traps
- On the page with a rover, places where the land drops more than 30 metres before him start somewhere level near by (`level` in `wildTry.js`); in the game he will start where the world says.
- `near` of `stops.js` tells `null` for stones without a height sheet.
- `made.test.js` counts files in `worlds/` that are no worlds (`liss-doings`, `liss-venues`) and fails on them; seen here, not looked into.
- Not tried: a real graphics card, Windows, a phone, the city.
- **Two heights:** where a spot on the globe is told in degrees, go straight up from it to the ground (`here` in `land/rover.js`); taken at height nought it lies up to 25 metres beside.
- **`walk.follow` without a height** draws the shadows for ground at nought.
- The page's browser keeps old scripts: clear its cache after each build.
- A picture set that goes to the graphics card in pieces (`zoom/madeReady.js` `inLayers`) must keep `mipmapsAutoUpdate` the same for all pieces: three.js begins a new, empty texture when it changes. It once made the ground near him black. The land test page doesn't use this way, so look in the built game as well.
