# Life on Earth: homes between the rented room and the warehouse

**2026-12-30 · Worlds team · branch `worlds/homes-between`.** Stands on `worlds/earth-life` (it uses its pay by country), and that on `try/editor` `163672cf0`.

## For the owner
You, Properties has a studio, a one-bedroom flat and a terraced house near you, to rent or to buy. Each says what you would have left over each month, living there.

## What changed
- `src/runtime/homesNear.js`: the six homes, their prices by country, moving in. One he takes is an ordinary property of his sheet; rent is its upkeep, the mortgage is paid as any other. A rented home he leaves is given up; one he owns stays his. Whoever lived with him comes along.
- `src/runtime/homeRise.js`: three kinds between the room and the warehouse, with their parties and what they do for his staff. "A room or a flat" is called "A room".
- `src/Game/GameUI/you/HomesNear.jsx`, shown on You, Properties under the card "Where you live".

## Tests
- `homesNear.test.js`, and the tests that touch the sheet, homes, press and notices: results in the pull request.
- AI requests: no new sentence. His property line says "what it is: a studio flat" (or a flat, a house), as it said "a warehouse" before.

## Players see
The notice `2026-12-homes-near-you`.

## Open
- Not checked: Windows, Android, a real graphics card, a real AI's stories, other countries in the browser (prices abroad are tested).
- Prices, rents and what a home gives are first figures, in one table each.
