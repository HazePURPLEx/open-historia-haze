# Empty planets as made worlds: where it stands

Twelve kinds are made (`src/Game/Space/made/kinds/`): rivers of fire, yellow sands, blue glaciers, salt flats, slate, green water, red desert, cratered plains, copper hills, layered canyons, black basalt, iron plains. Nothing of it is in the game yet.

- Look at some: `node scripts/space-age/made-worlds/kinds.mjs <folder> start,near,hill p:procyon:2`. Page to walk on: `wildBuild.mjs`. Tests: `kinds.test.js`.
- `kinds/parts.js` `settled`: `with` (smaller things round a mark), `over` (he looks down over a drop), `water` (he looks at a shore), `broad` and `foot` of a mark. `strata` in `ground`: layers of uneven thickness.
- Changed in the shared builder: softer cloud edges (`look.js`), wider nets softened where there are no towns (`tile.js`), `ember` and `ice` in `net.js` are now 12 and 13.

Next: snowball, cracked shell, frozen plains, dirty ice, dark water, sulphur. Then black crust, half melted, half dark and half bright, the green kinds, the two other seas, the giants' moons and the Sun's own worlds.

Not tested: a real graphics card, Windows' compiler, a phone.
