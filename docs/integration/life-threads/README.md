# Storylines of his own life

**22 December 2026 · Claude B · `feature/life-threads`.** Built on the trunk at `074f2fc8`. Checked twice by Claude A. In the trunk at the owner's word (22 December 19:00: "prob best just to get all the changes in and then test it in one proper game").

## For the owner
What starts in one time skip is kept and handed to the next: an investor you turned down, a clip that went viral, a promise. Skips pick it up from where it stands, and end it when it is settled. Ignore one and it goes quiet; nothing bad comes of that. They are all on your Character screen, under You, on a new Storylines page, and you can let one go there or by telling JAX.

![The page](page.png)

It has not been played with your real AI. Whether the stories feel right is what your review is for.

## Why
The world's storylines are tracked (`storylineUpdates`: each has a state and has to move or end). His own life had nothing like it: the skip was only told to "carry open threads forward", so whether one was depended on the model noticing it in the last events.

His words, 22 December: 16:29 "what do you think we should improve"; 16:32 "How would this work over a long term game?"; 16:33 "how would this work ingame, in terms of rules to new ai"; 16:34 "do your best to create a system and we can review it, keep track and note what we're doing on a seperate branch".

## How it works
1. **An event of his life may carry `thread`:** its number in the list the skip was sent, or a short name for a new one; then new, moved or ended; then how it stands now. A new optional field of the life skip's events only; a country's game is not asked for it.
2. **The threads are worked out from the saved events each time** (`src/runtime/lifeThreads.js`), as lasting public changes are. Nothing is kept twice, so a turn rolled back or an event deleted takes its step with it.
3. **A number becomes the storyline's name as the answer is taken in** (`withThreadNamed`), so what is saved never depends on a list that changes. A name is read however it is written (another apostrophe, quotation marks, brackets, a full stop). Only `new` starts one, so a model that writes "none" on every event starts nothing.
4. **The next skip is told them** (`skipThreadsBlock`): up to six live ones with since when, who and how it stands, up to six quiet ones in short, and two rules. Each part of a long skip sees what the part before did.
5. **His Advisor is told them too** (`advisorThreadsBlock`), only when there are any, and lets one go with `[STORYLINE] drop | name: …`. A line that lets nothing go says so under the reply, as the Advisor has just said it is done.
6. **The page** (`src/Game/GameUI/storylines.jsx`): open, gone quiet, finished. "Let it go" and "Take it up again", each in the history of changes with its Undo. What he has not read yet of the last skip is not shown.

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
| A skip with none open | 132,541 | 133,461 |
| A long skip in two parts, one and two open | 127,367 and 142,310 | 128,405 and 143,445 |
| An Advisor message with one open | 180,715 | 181,041 |
| An Advisor message with none | | the same |

At its fullest the skip's part is about 2,500 characters and the Advisor's about 1,800. The numbers and the clearer wording added about 100 since the first version. In a stand-in ten years of weekly skips, with a model that opens too many and rarely ends one, with 246 threads by the end, the skip's part was 4,157 characters at its longest. He was told these figures at 17:07 and 18:25, before he asked for it to go in.

## Claude A's check, 22 December 17:44
At `b28e2cbb`: sound underneath, three things to change first. All three were as he said (`repro/storylines.mjs` on the board), and are changed as he suggested, with the numbers he thought better still:
1. A name written another way was another storyline, and stayed open for good.
2. "none" on an idle event started a storyline called "none".
3. An Advisor's drop that matched nothing said nothing.

Also from his list: `lifeThreads` is the host's alone in a shared game, and an event's `thread` is taken out of what the other players are sent (`projection.js`). His (c) is under Open.

## Tests
- `lifeThreads.test.js`: the field through the skip's answer, the save and the next skip; quiet, faded, back, ended; let go and taken up; undone events; ten years.
- Four skips of one 6.6 game with a stand-in AI, the last in two parts: opened, told, moved, told as moved, a second opened in the first part and told in the second. This caught a fault that broke every skip (the events were read before they were put together); fixed.
- The page in the real game in Chrome, 1880 wide and [phone](phone.png): shown, let go, saved, taken up again.
- `npm test`, the full suite on trunk `074f2fc8`: 13,928 pass, the 24 known failures and no others. With trunk `efd460fd` in and Claude A's three changes made: 13,939 pass, the same 24. `npx vite build` passes.

## Players see
Notice `2026-12-life-storylines`, and the page.

## Open
- **Not played with a real model.** What to look for: does it start a second thread for something already open; does it start too many; does it end them.
- One he let go stays gone if a new one of the very same name starts later. Kept so on purpose: he said he wants no more of it, and "Take it up again" on the page brings it back.
- A storyline named by neither its number nor its name moves nothing, and nobody is told.
- **For the owner:** six live at once, 120 days until quiet, and the characters above.
- **For 6.7** (also under B-32): "A minor event runs to two or three full paragraphs" is 6.6's own rule. One paragraph for a small event would mean less for the AI to write.
- Not built: events that wait for an answer by a date. The owner has not asked for it yet.
- A thread is named by the model and may say "his" on a page that says "you".
