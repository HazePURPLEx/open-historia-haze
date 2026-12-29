# The Earth: the player's space port and launch site

**29 December 2026 · Worlds team · branch `worlds/earth-cities`.** Built on `claude/project-thread-smw9wf` `dd0e1ede5`, with `try/editor` `011d232a1` in it.

## For the owner
The space port and the launch site you put on the Earth stand there now. You fly down to them, land on the field, get out and walk about. Both are built out of what the land gives: rammed earth in a desert, white walls and red tiles where it is mild, dark timber in the snow.

## What changed
- The space port and the launch site: `src/Game/Space/port/`. `havens.js` holds both together, `land/scene.js` talks only to that.
- The ground is levelled for each of them: `open/real.js`, `port/plan.js`.
- Their marks on the globe say what is to be seen there: `fly/marks.js`, handed on by `land/inGame.js`.
- The drawing of real streets is there (`src/Game/Space/streets/`), but `where.js` names no city, so none is drawn and no map is fetched. London is being made better on `worlds/london` and comes as a pull request of its own.

## Players see
The update notices `2027-01-earth-launch-site` and `2027-01-earth-port`.

## Words and limits
- Tells the AI: none.
- Blocks or limits:
  - No ship sets down in a landing pit or on a building of the port or the launch site.
  - Within 3 kilometres of either nobody sets down until it has been drawn, a few seconds.
  - Where both were put on one spot, the launch site is drawn 3 kilometres to one side. The save isn't changed.

## Tests
- `npm test` in full, before the last merge: 17,903 pass, 27 fail. 23 are the known ones (language packs, institutions). The other four (`rules.test.js` two, `foundPeople.test.js`, `skipNights.test.js`) fail in the same way on `claude/project-thread-smw9wf` without this work.
- After the last merge: 240 tests of space, streets, walking, notices, colours and words pass; no lint errors in what was changed.
- The built game, before the last merge: the ship stands on the port, on the launch site and in London; the map's credit is on screen; he got out at the port and in London and took a few steps.
- The test page, after the last merge: port and launch site 3 kilometres from each other, London from the live map.
- After London was taken out: 142 tests of flying, port, ground, landing, streets, notices, colours and words pass. On the test page one lands on open ground at London's place, and no map is asked for.
- AI requests: nothing this branch touches builds or changes one. Not captured.

## Open
- Not checked: speed on a real graphics card (without one, about one picture in three seconds in the built game), a phone, the Windows program, walking in snow, putting the port down by clicking the map, a port close to London, walking far about the launch site in the built game.
- The built game was not made again after the last merge and after London was taken out.
