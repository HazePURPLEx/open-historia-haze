# Actions happen once, in every part of a long skip, and can pass a law

**21 December 2026 · Claude B · `fix/actions-once`.** Built on `fix/ai-run-ventures` at `c107a8fb`, with `fix/actions-never-fail` (B-10) merged in, as both change the 6.6 file. Bugs B-16, B-17, B-19 and B-23 of `BUGS.md` on `agents/board`. Merge it after those two.

## For the owner
An Action that has happened can't happen again at the next skip. An Action that passes, changes or repeals a law makes it law, in your one-person game too. In a very long skip, an Action you dated for August happens in August. Real-world events in a new 6.6 game no longer end with a sentence meant for the AI. None of it was tested with your real AI.

## What changed
- `src/Game/AI/jumpSegments.js` (B-23): `segmentClearsActions` no longer reads the answer's `clearActions`; each Action is settled by whether an accepted event cites it (`settleOrders`). In `gameplay.js`, the lines of an Action no event carried out are held, filed neither as his nor as the story's, and the same line written twice for one Action counts once.
- `gameplay.js`, `hisActionLines.js` (B-16): every part of a long skip has the Actions block and the mark, for the Actions no earlier part carried out (`actionsLeft`); [This Round] lists those alone, where every part listed all of them. A part that is not the last is told to leave out what he dates after it. `mergeSegmentPayloads` files one Action's record lines from one part only.
- `hisActionLines.js`, `hisActionFiling.js` (B-17): `law pass, amend or repeal | country | title | area | summary`, with the mark, is filed in the world's laws for the country it names, or the one he lives in. A law line with no Action of his is read by nobody, and `lawUpdates` stays empty in a one-person game.
- `scenarios/Fate-London-Roboticist-6.6-Scenario.zip` (B-19): the closing condition of its 20 dated events stands in square brackets, which the engine already keeps for the AI and out of its own copy (`withoutAsides`). 40 characters, nothing else in the file.

## Tests
- `npm test`, the full suite on the branch: 13,869 pass, the 24 known failures and no others. `npx vite build` passes.
- `NE_CLEAR=0 NE_VARIANT=ordered scripts/demo/nativeEvents.sh <file>`: two whole skips whose answers say `clearActions: false`. 60 staff stays 60 and the Action is ticked off; with the old `jumpSegments.js` it fails.
- On the board, `repro/actions/`: `SEGMENTS=1 run.sh <checkout> seg-ids.json 330` (four parts: the Actions block is in three, until none is left; a win told by two parts is paid once) and `law-ids.json` (two laws his Action passes are kept, one nobody ordered is not).
- **AI requests:** an ordinary skip is no larger than on `304b121a` (with an Action and no venture 203,082 characters before, 203,077 now). A long skip in parts, off by default, gets the block again in each part with Actions left: about 3,600 characters more over the four requests of a 330-day skip (760,000 in all), which B-16 needs.

## Players see
Notice `2026-12-actions-once`. No visual change.

## Open
- **Not tested with his real AI.**
- A game already started from 6.6 keeps its own copy of the dated events, with the old sentence. Only new games have the change.
- When the AI leaves out a dated event because events in play prevented it, the engine still adds it, as it did before.
