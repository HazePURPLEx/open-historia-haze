# Jumping and driving on empty worlds: where it stands

Branch `claude/project-thread-3cnyvr`, on top of `claude/project-thread-g08fmv`. Nothing of it is in the game and there is no pull request: all worlds change in one update.

## Done
- **Jumping.** `made/ofPlace.js` gives every made world its own `pull` (most had Earth's). `made/tops.js` and `made/stops.js`: stones are solid as they are drawn; one lands on them and stands there. Fins, fangs and orbs are solid now too.
- **A boost** on a second press in the air: `boost` (metres) of `walk/walker.js`. Off unless asked for. Nobody has said yes to it yet.
- **The rover** (`src/Game/Space/drive/`): `car.js` how it moves (pure, no picture), `floor.js` what it stands on and bumps into, `model.js` the runabout with a suited driver, `trail.js` wheel marks and dust, `ride.js` getting in and out, camera, all of it together.
- Pictures: `RATIO=2 node scripts/space-age/made-worlds/drive.mjs <folder> <shots.json> p:trappist-1:1 moon "p:trappist-1:1=blue glaciers"`. Tests: `node --test src/Game/Space/drive/car.test.js` (`TELL=1` says how far it got on each world).
- Speed: at 15 and 30 metres a second land and rocks are there before him; at 60 small stones come late now and then.

## NEXT
1. Wait for the owner's yes to the rover's look, and to the boost.
2. A page to try it on: `wildTry.js` and `wildBuild.mjs` don't know of it. Hand the walker `gravity: say.pull` and `boost`, wrap its `solid` with `ride.clear`, `ride.step` and `ride.view` while `ride.driving`, a key for `ride.use()` with what `ride.offers()` says beside it. The page is one file, so the models in `public/space-age/vehicles/runabout*` and `suits/suit*` have to be put into it.
3. Measure on a real graphics card. The budget is never under 90 pictures a second at maximum.

## Choices that are mine, for the owner to see
Top speed 24 metres a second, less where a world pulls little (about 14.5 on the Moon); more grip there than its weight gives; it is set on its wheels again when it lies still on its side; deep water turns it back; a rock throws it up no faster than 5 metres a second.

## Traps
- `near` of `stops.js` tells `null` for stones without a height sheet.
- `made.test.js` counts files in `worlds/` that are no worlds (`liss-doings`, `liss-venues`) and fails on them; seen here, not looked into.
- Not tried: a real graphics card, Windows, a phone, the city.
