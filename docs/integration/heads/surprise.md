# "Surprise me" with his heads

**26 December 2026 · branch `claude/project-thread-3t9p2q`.** Built on `try/editor` `427e0ae7d`.

![Twelve presses in a row](anyheads.webp)

## For the owner
"Surprise me" for a woman now puts one of your heads on her and shuffles its face shape, skin, eyes and hair. It never shows the same head twice running. Men stay as they were until there are more of their heads.

## What changed
- `people/anyhead.js` (new): picks a head and shuffles it. Body, clothes and hair come from `anybody.js`, held to the head's own family of faces.
- `people/anybody.js`: the shuffling of a face is a function of its own (`features`), and `family` can be given. What it makes is the same to the last figure for 6,000 names: people already in a game don't change.
- `page/folk.js`: the button uses it.
- `heads.json`, `many.py`, `heads-list.js`: `family` (`white`, `mideast`, `eastasian`, `african`), `skins` (those that look right on this head besides its own, tried by eye) and `age` (only where it isn't about 29).

## A new head
**Without `family` it is never picked.** Give it `family` and `skins`, then look: `node tools/scene-maker-heads/anyheads.mjs --sheet a.jpg` draws twelve presses in a row. Skins much lighter than the head was made come out like chalk: leave them out.

## Left out on purpose
- Sophie: her hair and skin can't be changed. She can still be picked by hand.
- Men's heads: three so far. The same two fields switch them on.
- Amber and green eyes on heads made with nearly black ones: they glow.

## Tests
- `anyhead.test.js` (new), the page's tests, and those of `anybody`, heads, faces, `figureMatch` and `sceneMoves`: all pass. The full suite was not run.
- In the scene maker, in a browser: pressed twice, Undo twice, saved, and a man. No build, no graphics card, not inside the whole game.
- AI requests: unchanged.

## Open
- Two women from one head have the same brows and lips, as his picture has them.
- Freya's strong face can come out hard, most of all with her hair slicked back.
- The camisole's straps have a gap on the shoulder.
