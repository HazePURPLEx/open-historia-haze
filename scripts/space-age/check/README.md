# Checking that a skip of space is exact

The rule: ten years in one press, or a day at a time, give the very same space and the very same money, and Undo gives back the very same world. These four
scripts play space at random and check it. They need no browser, no saved game and no AI. Run them from the top of the repository.

| Script | What must be the same |
| --- | --- |
| `node scripts/space-age/check/skip-fuzz.mjs 1 100` | one long ordinary skip, and the same days cut up |
| `ONLY=1 node scripts/space-age/check/skip-fuzz.mjs 1 100` | the same for skips with the Earth stopped |
| `ONLY=1 node scripts/space-age/check/stopped-earth-fuzz.mjs 1 100` | an ordinary skip and one with the Earth stopped, over the same days |
| `node scripts/space-age/check/stopped-in-the-middle-fuzz.mjs 1 60` | ordinary skips with a long stop of the Earth between them |
| `UNDO=1 node scripts/space-age/check/undo-fuzz.mjs 1 60` | the world before something was pressed or said, and after Undo |

`1 100` is the first seed and how many. A fault is a line `seed N step M …` with what differs and the last few things done; the same seed always plays the same, so
it can be run alone (`N 1`). The world it began from is kept in `/tmp/fz/out`. A last line `used {…}` counts what was played: if something you added isn't in it, add it
to the lists `acts` or `more` in the script, or it is not being tested.

Run them after any change under `src/runtime/space/`. The usual cause of a fault is written at the top of `src/runtime/space/age/parts.js` (two rules), and one more
was found on 27 December: something read a sum in the middle of a day, before the part it belongs to had had its turn (`galaxyOn` in `galaxy.js`).

The near tests that say the same of fixed plays: `node --test src/runtime/space/age/allAtOnce.test.js src/runtime/space/age/stopped.test.js src/runtime/space/age/works.test.js`.

Two things they say that are no fault: `undo-fuzz` names `character.settings.categories` and `character.cash` (the bare world it plays in hasn't those defaults, a real
game has), and with more than £10tn the thousandths of a penny kept over from day to day (`age.pence`) are past what a number holds, so they are left out.
