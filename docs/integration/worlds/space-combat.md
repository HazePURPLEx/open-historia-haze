# Better space fights

Branch `worlds/space-combat`, from try/editor 73599f7f3. The part of a fight he flies himself; new weapons, effects, speed and the look of ships are other branches.

## What was wrong (flown by script in the old version, and looked at)
- Alone against 8 raiders, all of them ran once the first was shot down: over in 27 seconds, 2 or 3 brought down.
- Whoever held W and flew straight on was never reached, in 150 seconds.
- All small ships went for him at once, from the front, and none swerved, covered another or fell back.
- No target of one's own: the one he was after was lost as soon as it left the picture.
- Shield and hull were only in a corner; a hit from behind was shown on any side; no way to slip away.
- On a phone a fight couldn't be flown: it needs W and a mouse.

## What changed
- `src/Game/Space/fly/battle/wits.js`: how small ships think (turns, coming from the side, swerving, cover, falling back), his dodge, his chosen target. Numbers: `WITS` in `src/runtime/space/battleKinds.js`.
- `battle.js`: calls it; `choose` (his fighters go first for whoever is after him), `loses` (when the rest run), `aimOf`, `aimAhead`, and `you.hits`.
- `readings.js`: the arcs round his ship, hits, arrows, the ring to aim at. `marks.js` calls it.
- `Thumbs.jsx`: the stick and buttons on a screen that is touched. `BattleScreen.jsx`: T, C, A or D twice.
- Nothing is told to the AI. A fight nobody flies (`bySum`) is worked out as before.

## Tests and tools
- `node --test src/Game/Space/fly/battle/*.test.js`
- `node scripts/space-age/battle-test/sums.mjs [folder of another copy] [how many]`: many fights without a picture, to compare how hard two versions are.

## Not tried
A real graphics card, a real phone, a person's own hand.
