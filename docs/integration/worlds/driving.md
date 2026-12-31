# Jumping and driving on empty worlds: where it stands

Branch `claude/project-thread-3cnyvr`, on top of `claude/project-thread-g08fmv`. Nothing of it is in the game and there is no pull request: all worlds change in one update.

## Done
- **Jumping.** `made/ofPlace.js` gives every made world its own `pull` (most had Earth's). `made/tops.js` and `made/stops.js`: stones are solid as they are drawn; one lands on them and stands there. Fins, fangs and orbs are solid now too.
- **A boost** on a second press in the air: `boost` (metres) of `walk/walker.js`. Off unless asked for. Nobody has said yes to it yet.
- **The rover** (`src/Game/Space/drive/`): `car.js` how it moves (pure, no picture), `floor.js` what it stands on and bumps into, `model.js` the runabout with a suited driver, `trail.js` wheel marks and dust, `ride.js` getting in and out, camera, all of it together.
- Pictures: `RATIO=2 node scripts/space-age/made-worlds/drive.mjs <folder> <shots.json> p:trappist-1:1 moon "p:trappist-1:1=blue glaciers"`. Tests: `node --test src/Game/Space/drive/car.test.js` (`TELL=1` says how far it got on each world).
- Speed: at 15 and 30 metres a second land and rocks are there before him; at 60 small stones come late now and then.

- **A page to try it on**: `DRIVE=1 node scripts/space-age/made-worlds/wildBuild.mjs <folder>/index.html <pictures> "Mars=mars" …`. It writes `models.js` beside the page; both are published together. Without `DRIVE=1` the page is as before.

## NEXT
1. The owner said yes to the rover's look (2026-12-31), drove it and found it decent but awkward where a world pulls little: mended (braking on the Moon 47 to 16 metres, a turn of 90 degrees 10.8 to 3.9 seconds; on Ceres 20.8 to 2.4 seconds). Wait for the owner to drive it again and for a word on the boost, and for the pictures a second on a real graphics card: never under 90 at maximum.
2. Join it to the game together with the new worlds (the thread that puts the new moon into the game shows how): `createRide` after the land is ready, `ride.warm`, the walker's `solid` wrapped with `ride.clear`, `ride.step` and `ride.view`; see `wildTry.js`.

## Choices that are mine, for the owner to see
Top speed 24 metres a second, less where a world pulls little (about 14.5 on the Moon); where a world pulls less than 7 metres a second squared, small jets on the rover press it onto the ground as if it did, so that it steers and brakes there (`PRESS` in `car.js`); from 1.3 metres up they let go and only the world pulls, never less than 1.6; it is set on its wheels again when it lies still on its side; deep water turns it back; a rock throws it up no faster than 5 metres a second.

## Traps
- On the page with a rover, places where the land drops more than 30 metres before him start somewhere level near by (`level` in `wildTry.js`); in the game he will start where the world says.
- `near` of `stops.js` tells `null` for stones without a height sheet.
- `made.test.js` counts files in `worlds/` that are no worlds (`liss-doings`, `liss-venues`) and fails on them; seen here, not looked into.
- Not tried: a real graphics card, Windows, a phone, the city.
