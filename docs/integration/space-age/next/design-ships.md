# Designing your own ships: a trial

**28 December 2026.** The owner said yes to the idea (hull, guns, engines and colours, worn by the whole fleet). These are the pictures he sees first; **nothing in the game opens it yet, and nothing goes in before his yes.** Built on the flying trial ([flying.md](flying.md), `7f4636b06`).

![The designer](design-designer-screen.jpg)
![Three ships](design-three.jpg)
![The fleet](design-whole-fleet.jpg)

`node scripts/space-age/design-test/build.mjs <folder>` makes the page; serve the folder over http. "Use this design" does nothing on it.

## What is where
- `src/Game/Space/fly/design.js`: the lists (`HULLS`, `GUNS`, `ENGINES`, `PAINTS`, `LIGHTS`), `designShip` (makes it), `rowOf` (what it can do, shaped like a row of `SHIPS`), `createWorkShips` (Freighters, Scouts and so on in the same colours).
- `ships.js`: each of the four can now be made `bare`, and says where guns and engines go. The four and the drone draw exactly what they drew: compared picture by picture.
- `designScene.js`: the picture; `design.test.js`: all 48 ways of putting one together.

## Agreed with the flying
- **Numbers:** hull (speed, turning), guns (the four shots, unchanged) and engine. **Looks only:** colours and engine light.
- Turning on the spot belongs to the Kestrel's hull, and faster shooting near it to the Bastion's; going through a base's shield to the big gun, and cutting an asteroid open to the beam. All four are only planned. The other two hulls and guns have nothing of their own.
- `flight.js` and `scene.js` find a ship's numbers by name (`SHIPS[state.ship]`): to fly a design they must take a row instead. `starts` (how fast it gets to its speed) is new there too.

## Left to do after his yes
Keep the design in the save, with Undo; the way in from the Fleets page; the map's small pictures of Cruisers and the other ships in the design (`ships/pictures.js`); flying it; the engines' numbers on the Rules & AI page; strings, notice, playing it.
