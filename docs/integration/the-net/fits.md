# The Net with the rest of the game

**26 December 2026 · Claude G · `net/fits`.** The owner's word, 19:02: once this part is done, check in the game that it works with the other systems, and clean up. To be done again when all of the Net is in.

## What connects now
Looked at in the built game, from a save made before JAX counted, on a pretend AI.

| With | What was seen |
|---|---|
| Money | A data centre is paid from his Fortune and has its line in "Money in and out". Undo gives it back |
| Science's AIs | One he pauses adds nothing at once, one he removes is gone from the card, a new one is there to tick |
| Skips | A week and a month: break-ins are done on their day, and JAX held a country off on the day it came. "What changed for you" says both |
| Undo last turn | The Net is as it was before the skip, with its warning and its Undo |
| Votes | A skip stops for a vote or for the day he is caught, whichever is first (tests; seen by the thread that built it) |
| The other maps | Political, Atlas, Space and back: he comes back to the same place |
| Saves | Closed and opened, and exported and brought in again: the same record |
| Other scenarios | "Modern Day", played as a country, has no Net and nothing in its save |
| Going back to a moment, a country renamed or gone, playing with others | Tests only |

## Mended
- **A new AI took over what was left to one he had removed**: its tick on the Net, and by the same way a fund it ran or its pay. An AI's id is never given twice now (`ais.js` `aisMade`, kept with his character), in older saves too. Seen in the built game: the new one comes unticked.

## Cleaned up
Said in one place now, not two or three (`net/kept.js`): the six systems' names, how a day and a list are said, and how far along a break-in is. One bar for both cards (`Game/Net/Bar.jsx`). No unused styles, pictures or words were found. `withUse` has no button yet: N5 and N6 need it.

## Tests
The full suite: 23 failures, the known ones (22 language packs, the institution translations). After the last change, to `aisMade` alone, the 749 tests round a character and his AIs: all pass.

**No visual change.**

## Not connected yet
- What he holds does nothing for him: N5 (cameras, phones, news) and N6 (banks, power, military), and with them his money, wars, votes, the calendar and each country's numbers.
- The story, his Advisor and Actions know nothing of the Net: N8.
- The gold marks on Political and Atlas: N9.

## Asked of him
Whether a country he leads can catch him; whether big spy countries should be better guarded from the start (every country is "Ordinary" until the story rates it); whether his data centres count in what he is worth.
