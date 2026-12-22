# Storylines of his own life

**22 December 2026 · Claude B · `feature/life-threads`.** Built on the trunk at `074f2fc8`. **For the owner to review: nobody merges it before he says so.**

## For the owner
What starts in one time skip is kept and handed to the next: an investor you turned down, a clip that went viral, a promise. Skips pick it up from where it stands, and end it when it is settled. Ignore one and it goes quiet; nothing bad comes of that. They are all on your Character screen, under You, on a new Storylines page, and you can let one go there or by telling JAX.

![The page](page.png)

It has not been played with your real AI. Whether the stories feel right is what your review is for.

## Why
The world's storylines are tracked (`storylineUpdates`: each has a state and has to move or end). His own life had nothing like it: the skip was only told to "carry open threads forward", so whether one was depended on the model noticing it in the last events.

His words, 22 December: 16:29 "what do you think we should improve"; 16:32 "How would this work over a long term game?"; 16:33 "how would this work ingame, in terms of rules to new ai"; 16:34 "do your best to create a system and we can review it, keep track and note what we're doing on a seperate branch".

## How it works
1. **An event of his life may carry `thread`:** `<name> | <new, moved or ended> | <how it stands now>`. A new optional field of the life skip's events only; a country's game is not asked for it.
2. **The threads are worked out from the saved events each time** (`src/runtime/lifeThreads.js`), as lasting public changes are. Nothing is kept twice, so a turn rolled back or an event deleted takes its step with it.
3. **The next skip is told them** (`skipThreadsBlock`): up to six live ones with since when, who and how it stands, up to six quiet ones in short, and two rules. Each part of a long skip sees what the part before did.
4. **His Advisor is told them too** (`advisorThreadsBlock`), only when there are any, and lets one go with `[STORYLINE] drop | name: …`, matched to an open one by its name. Nothing is claimed for a name that is none of his.
5. **The page** (`src/Game/GameUI/storylines.jsx`): open, gone quiet, finished. "Let it go" and "Take it up again", each in the history of changes with its Undo. What he has not read yet of the last skip is not shown.

All that is saved beside the events is the list of names he let go of (`world.lifeThreads.dropped`).

### What decides a thread's state
| State | When | Told to the AI |
|---|---|---|
| Live | a step in the last 120 days; the six most recent | in full |
| Quiet | longer ago, or beyond the six | the six with most behind them, in short |
| Faded | one step only, and over a year ago | no |
| Ended, let go | the event said so, or he did | no |

A thread that moves again is live again, with its past. All the numbers are in `THREAD_MOST`.

### Held to his rules
- **No word matching.** The model says what is a thread; the game reads the field, the name and the dates.
- **No penalty.** Nothing must move, and one left alone goes quiet.
- **Nobody made up to trouble him.** A new one only from something he did or that really happened to him. Rivals and the six women are not brought in by it.
- **Never his side.** "Never write what he decides in it."
- **Private stays private.** A thread rides on an event of his life, and the world's tasks (Rostra, news, other people) are given none of his private events.
- **6.6 is not touched.** The rules are the game's, so they carry into 6.7.

## What the AI is sent
Measured in a 6.6 game with no AI called; the trunk beside it.

| | Trunk | Here |
|---|---|---|
| A skip with none open | 132,541 | 133,360 |
| A long skip in two parts, one and two open | 127,215 and 142,158 | 128,151 and 143,190 |
| An Advisor message with one open | 180,715 | 181,041 |
| An Advisor message with none | | the same |

At its fullest the skip's part is about 2,400 characters and the Advisor's about 1,800. In a stand-in ten years of weekly skips, with a model that opens too many and rarely ends one, with 246 threads by the end, the skip's part was 4,041 characters at its longest. **The owner has not agreed to these yet.** He was told 1,000 to 2,000 for a skip as a guess; the fullest is a little over.

## Tests
- `lifeThreads.test.js`: the field through the skip's answer, the save and the next skip; quiet, faded, back, ended; let go and taken up; undone events; ten years.
- Four skips of one 6.6 game with a stand-in AI, the last in two parts: opened, told, moved, told as moved, a second opened in the first part and told in the second. This caught a fault that broke every skip (the events were read before they were put together); fixed.
- The page in the real game in Chrome, 1880 wide and [phone](phone.png): shown, let go, saved, taken up again.
- `npm test`, the full suite on trunk `074f2fc8`: 13,928 pass, the 24 known failures and no others. With trunk `efd460fd` merged in afterwards: the tests of what this touches, the four skips again and the build; not the full suite.

## Players see
Notice `2026-12-life-storylines`, and the page.

## Open
- **Not played with a real model.** What to look for: does it use the names as given, or start a second thread for the same thing; does it start too many; does it end them.
- **For the owner:** six live at once, 120 days until quiet, and the characters above.
- **For 6.7** (also under B-32): "A minor event runs to two or three full paragraphs" is 6.6's own rule. One paragraph for a small event would mean less for the AI to write.
- Not built: events that wait for an answer by a date. The owner has not asked for it yet.
- A thread is named by the model and may say "his" on a page that says "you".
