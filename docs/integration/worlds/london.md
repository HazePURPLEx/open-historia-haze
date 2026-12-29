# The Earth: the middle of London

**29 December 2026 · Worlds team · branch `worlds/london`.** Built on `worlds/earth-cities` (the space port and the launch site, a pull request of its own), with `try/editor` `93354d2eb` in it.

## For the owner
You fly down to London and its middle is there. You can land in it, get out and walk from Trafalgar Square down Whitehall to Big Ben and over the bridge. The streets, houses and heights come from a real map over the internet. The fronts of the houses are made up in the right style, not copied from the real ones.

## What changed
- `src/Game/Space/streets/`; `where.js` names London, and only London.
- Houses whose height the map doesn't know stand as high as their neighbours (`houses.js` `risen`). Stone fronts have half pillars, dressed corners, gables and balustrades (`fronts.js`).
- The map's blocks become columns, gables, domes (`orders.js`), statues and fountains (`statues.js`, `landmarks.js` `statuesIn`) by how they stand on each other. The column of Trafalgar Square is built by hand (`landmarks.js`).
- Open places in the midst of a town are paved (`pieces.js` `amidst`).
- A footpath along a bridge is that bridge's pavement (`bridges.js` `beside`).
- Trees further off have a trunk and a full crown (`trees.js`), and people also go by the footpaths of a square (`written.js`, `traffic.js`).

## Players see
The update notice `2027-01-earth-cities`.

## Words and limits
- Tells the AI: none.
- Blocks or limits:
  - Streets and houses are only in London, up to about five kilometres from its middle. Everywhere else on Earth you land on open ground, as before.
  - No ship sets down on a house or on the river in London.
  - On foot, houses, statues, bridge walls, cars and people are solid.
  - No houses of London are drawn under your space port or launch site.

## Tests
- `npm test` in full, with the newest `try/editor` in it: 18,010 tests, 17,977 pass, 30 fail. 23 are the known ones (language packs, institutions). The other seven are the tests of the rules sent to the AI (`locks.test.js`, `rules.test.js`, `foundPeople.test.js`, `skipNights.test.js`). Five of them were run on `try/editor` alone and fail there in the same way; the last two are in files this branch doesn't touch.
- The built game: the ship stands on Trafalgar Square by day with the live map and its credit on screen; he got out and took a few steps there by night.
- The test page, with the live map: Trafalgar Square, Whitehall, Parliament, Westminster Bridge.
- AI requests: nothing this branch touches builds or changes one. Not captured.

## Open
- Not checked: speed on a real graphics card, a phone, the Windows program, a long walk, flying in from space to London by hand, a landing on a house or on the river since the last changes. The solid lions and basins came after the game was built: they are checked by tests only.
- There is about a tenth more to draw in London than before this round (columns, fuller trees).
- The statues are nobody's likeness. Horse Guards, the gallery and the other great houses have the map's outline and a made-up front.
- Houses end about five kilometres from the middle.
- This branch holds the space port and the launch site too. Joined after theirs, only London is new.
