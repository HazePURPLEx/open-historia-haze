# The Earth: the player's space port and launch site, and the middle of London

**29 December 2026 · Worlds team · branch `worlds/earth-cities`.** Built on `claude/project-thread-smw9wf` `fdfe6ae6c`, with `try/editor` `011d232a1` in it.

## For the owner
The space port and the launch site you put on the Earth stand there now. You fly down to them, land on the field, get out and walk about. Both are built out of what the land gives: rammed earth in a desert, white walls and red tiles where it is mild, dark timber in the snow. The middle of London has its streets, houses, bridges and landmarks, and its map comes over the internet as you fly.

## What changed
- The space port and the launch site: `src/Game/Space/port/`. `havens.js` holds both together, `land/scene.js` talks only to that.
- The ground is levelled for each of them: `open/real.js`, `port/plan.js`.
- Their marks on the globe say what is to be seen there: `fly/marks.js`, handed on by `land/inGame.js`.
- London: `src/Game/Space/streets/`. `where.js` says which cities have streets: only London.
- The map is credited on the flight screen while any of it is to be seen.

## Players see
The update notices `2027-01-earth-launch-site`, `2027-01-earth-port` and `2027-01-earth-cities`.

## Words and limits
- Tells the AI: none.
- Blocks or limits:
  - No ship sets down in a landing pit or on a building of the port or the launch site.
  - Within 3 kilometres of either nobody sets down until it has been drawn, a few seconds.
  - Where both were put on one spot, the launch site is drawn 3 kilometres to one side. The save isn't changed.
  - No houses of London are drawn under the port or the launch site.
  - Streets are only in London. Everywhere else one lands on open ground, as before.
  - No ship sets down on a house or on the river of London: the game's own landing already needs open, dry, flat ground.
