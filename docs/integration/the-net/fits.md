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

## Not connected yet (as of step 3)
- The story, his Advisor and Actions know nothing of the Net: N8. What it does to a country's numbers and votes does reach the story, as numbers.
- The gold marks on Political and Atlas, and the update notice: N9.

---

# Step 3: what he holds does something (N5, N6, and his answers of 26 December)

**2026-12-26 · Claude G · `net/step-3`.** N5 (`cameras-phones-news.md`) and N6 (`banks-power-military.md`) joined, with his four answers since: three at 20:08, one at 20:18.

## His answers, as built
- **A country he leads never catches him.** Notice still moves there. The card says "You lead this country, so it can't catch you."
- **Five big spy countries start better guarded** (`GUARDED` in `net/numbers.js`): the United States 85; Russia, China, the United Kingdom and Israel 80. Every other country is ordinary, 40. The story's own rating wins wherever it has given one. With JAX, breaking into the United States takes 7 days, and Russia 6.
- **His data centres count in what he is worth**, £20m each, with a line of their own. The AI's own line on his worth is as it was, till N8.
- **Siphoned banks pay the same, but the big countries notice.** The table is in `banks-power-military.md`.

## What it connects to, seen in the built game
| With | What was seen |
|---|---|
| Money | "Siphoned from the banks of the United States", £179m in 90 days. A secret sold is £1m on the day |
| Skips | The skip stopped on the day the United States caught him, 17 April, three months in. JAX held it off with 10 servers in the next one |
| A country's numbers | All six of Italy's in chaos for 18 days: Stability down 15, Order in crisis, with riots on its page |
| Power | The Prime Minister of Italy (himself) can't be caught there. Each number says why it fell: "What you do to them" |
| People | A secret used on Mariano Rajoy: his card says "Owes you: a favour, to keep a secret of theirs" |
| The police | A blanked city: ticked and kept (the arrest it spares him is by test) |
| Science, business, wars, votes | Said in the two reports |
| Undo, saves | Every use stopped and brought back, and kept through closing the game |

## Mended
- **"Fewer people work for you: they lift jobs by -2 now"** was said of what a dark London did to Britain's Jobs. It counts only his staff now. A headline that falls with nothing else to blame says ": what you do on the Net".

## Cleaned up
No unused style, picture, word or function was found in the Net's files.

---

# The last check: the whole Net (N8, N9)

**2026-12-26 · Claude G · `net/last-step`.** Everything together: the Advisor and Actions (N8), the gold marks and the update notice (N9), on `try/editor` `2e7ac6363`. In the built game, on a pretend AI.

| With | What was seen |
|---|---|
| The Advisor | "Break into Egypt's banks and power, and black out Spain; tell them it was me": all of it done, with "Saved to your records" and an Undo that put it back. After a skip, that Undo says to roll the turn back instead |
| Actions | "Shut off the power all over Egypt": dark on the day of its event, and claimed |
| The AI | 1,010 characters on an Advisor message of 151,963, and 1,173 on a skip's main request of 120,505, with four and five countries held. The owner's yes, 21:16 |
| Political and the Atlas | The marks stand by the names and off the wars' marks, red for the United States, which has caught him. Dragging the map took 16 ms a picture |
| The update notice | Its three pages, then "More whole heads", each with its own buttons |

## Mended
- A data centre in a city one of the six systems is in was drawn over that system's picture. It stands beside it now, and by the country's first city too.
- "United States has caught you" says "The United States".
- Your web said "sent its police to your marches, and they found nobody" when it was soldiers who found none of his fighters. It read it off the words; the record says it now (`missed`, `races.js`).

## Left as it is
- In a long skip told in parts, what an Action did on the Net in one part isn't yet in what the AI is told for the next. The game itself has it on its day.
- No real AI has been tried.
