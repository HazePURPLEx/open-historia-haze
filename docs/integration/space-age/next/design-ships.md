# Designing your own ships

**28 December 2026 · thread "Let me design my own ships" · branch `claude/project-thread-j7l9k5`.** Built on the Windows test client 0.0.23 (`fc9dfe0b1`) and the flying trial (`7f4636b06`).

## For the owner
Open Space, press Fleets, then **Design your ships**. Pick a hull, guns, engines, two colours and the engine light, see one ship or your whole fleet wearing them, and press **Use this design**. From then on every Cruiser is that ship, and your other ships have its colours, on every map. It is there from the first day, costs nothing, can be changed on any day, and each change has its Undo.

![The designer](design-designer-screen.jpg)
![Three ships](design-three.jpg)
![A fleet wearing it](design-whole-fleet.jpg)
![On the maps](design-on-the-maps.jpg)

What he said yes to on 28 December at 17:12, and what a player may not expect:
- one design for all of them;
- only the ship he flies and his Cruisers take the shape; Freighters, Scouts, Builders, Arks and the Flagship take the colours;
- ten paints and five engine lights, not every colour;
- speed, turning and damage count only while he flies: a Cruiser stays as strong in a war as it was;
- each engine is better at one thing and worse at nothing. The three numbers are on the Rules & AI page.

## What changed
- `src/runtime/space/age/design.js`: the lists, and the design in the save (`world.hisSpace.age.design`, six words; none until he makes one). `designOf`, `withDesign`, `engineOf` (the engines in this scenario's numbers), its line in the history of changes.
- `src/runtime/rules/numbers.js`: `n-ship-starts`, `n-ship-turn`, `n-ship-speed`.
- `src/Game/Space/Designer.jsx`, `designer.css`: the screen, over the map of space, which rests meanwhile (`rest` in `zoom/zoomView.js`). Opened by `{ page: "fleets", pick: "design" }`.
- `src/Game/Space/fly/design.js`: `designShip` makes the ship, `rowOf(design, world)` says what it can do, in the shape of a row of `SHIPS`, with `starts`. `designScene.js`: the picture. `ships.js`: each of the four can be made `bare`, and says where guns and engines go; the four draw exactly what they drew.
- `src/Game/Space/ships/pictures.js`: a small picture is asked for with a `design`. Without one it is drawn as before. Everybody who draws his ships hands it on: the map of space, the Political map, the globe, the yard's buttons and the card after a skip.

## Where it meets the flying
The thread "Create flyable ships that shoot" (`claude/project-thread-0jqvrg`) puts the design beside the four ships one can buy, and flies it with `designShip` and `rowOf`. **Join that branch first, this one on top of it.** The designer's "When you fly it" and the three numbers say nothing to a player who can't fly yet.

Only planned, and not named in the game until they are built: the Kestrel's hull turns on the spot, ships near the Bastion's hull shoot faster, the big gun goes through a base's shield, the beam cuts an asteroid open.

## A fault found on the way, and mended
A fleet he opened over the Earth stayed out of sight while another of his was at the Moon: with both worlds in view the picture of its coming began again each time (`zoom/shipsOn.js`). It was in the test client before this.

## Tests
- The full suite, 28 December, in four parts: the 23 known failures (language packs, institution translations) and "no secret rules". That one fails on the test client `fc9dfe0b1` too; the list `scripts/rules/build.mjs` makes is the same there and here, so nothing the AI is told was added.
- Played in Chromium without a graphics card, with the pretend AI. In a new game of Rise to Power: found on the first day, designed, used, taken back (the save as it was before), used again, a month skipped, the skip undone (the design still there). Three requests went to the AI, none with a word of the design. In a game of 2041 with fifteen fleets: the map of space, the Political map and the Atlas; the save closed and opened again.
- The three numbers looked at on the Rules & AI page.

## Players see
The notice `2026-12-design-ships`, with a page of its own in the space theme. Its date must be the day it goes out.

## Open
- Not checked: Windows itself, a real graphics card, how fast it draws there.
- Designing by telling the space Advisor isn't built: it needs new words to the AI, and those need the owner's yes.
- On the maps a Freighter keeps its containers in their many colours; in the designer's fleet they are all brown.
