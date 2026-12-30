# Old, big saves: two mends to Undo

Branch `worlds/undo-points-let-go`, into `try/editor`. Measured in the built game with the mock AI, in Chromium, on a computer without a graphics card.

## The faults

1. **Every turn that can be undone stayed in memory.** The first skip of time read all restore points whole (up to 12, and up to 13 more after a stay in space), and the page kept them for as long as the game was open. In a game with 4,000 events that was about 200 MB. The most a save may hold of them is 384 MB as text, which is more still in memory.
2. **After an Undo the Timeline named too many turns.** It counted every restore point left, also those from before the day he left the Earth, which can't be reached one turn after another. It said 18 where it was 11, and was right again once the game was opened anew.

## The mends

- `src/runtime/restorePointStore.js` (new): a turn reads the index only and sends the store its own restore point; the store has the others. Undo and Intervene read the one they need. If the store lacks one, all are read from it and sent whole, as before.
- The index also tells each one's size (`server/restorePoints.js`). A save from before that is read whole once, at its first turn, and measured.
- The newest stays in memory, as the reveal and Intervene ask for it right after a turn. It goes when the game changes.
- A failed read of the index saves no restore point and says so, as before: it is never taken for a game that has none.
- The count after an Undo is `undoableTurns`, the same as everywhere else.

What a save means is unchanged. An older version of the game reads these saves: it leaves the size in the index aside.

## Measured (a game of 88 turns, 4,000 events, 20 restore points, 147 MB on disk)

| | Before | Now |
|---|---|---|
| Memory after the first skips | 577 to 635 MB | 425 to 435 MB |
| Undo of one turn | 3.1 s, longest stop 0.29 s | 3.0 to 3.7 s, longest stop mostly under 0.31 s, twice 0.37 and 0.46 s |
| Turns named after an Undo | 18, 17, 16 | 11, 10, 9, down to none |

- Twelve turns undone one after another, then none left, as the Timeline said. After two of them the saved game, world, events, actions and messages were the same as before the skips.
- Back to the day he left the Earth: the right date, and 7 turns can be undone.
- Eight times a day skipped and undone: 512 MB at the first, 511 at the last.
- A copy of the big game: 3.0 s, longest stop 0.37 s, every file the same.
- Ten changes between three games: 249 to 262 MB in each, no growth to speak of.
- Without a browser: two games lived on for 25 years, a month at a time. Their saves stayed at about 1.9 MB of world. Fourteen worlds, older and newer, read and written twice: nothing lost.

Opening some games showed a stop of 2 to 8 seconds here. That is the old map's picture being given back while the processor, in place of a graphics card, still draws it. A computer with a graphics card doesn't have it.

## Not tested

Intervene by hand in the built game (its reading of the restore point is only covered by reading the code and by the tests of the parts), a real graphics card, the Windows program, the website's store in a browser (its tests pass), a shared game.
