# Undo: every kind of change done once and taken back

**26 December 2026 · the Undo tester, for Claude G · `game/undo` · `2c2f55a4d`, and this report after it.** Built on `try/editor` `2e7ac6363` (job 36, and B-338).

## For the owner
I did about 90 kinds of change once each, took each back, and compared the whole save before and after. Nearly all of it already came back exactly. What stayed behind is mended: a gift or money taken back now leaves your texts too, with the answer to it; somebody you met only through that change is a stranger again; a satellite's rocket goes; a new leader's country gets its old numbers back. A new game as France opens on France.

One question for you (answered since, yes: see the end): if you close the page while somebody is answering your text, your words stay but nobody answers, and nothing offers to ask again. The Advisor offers a Retry button there. Should a text have one as well? My pick is yes.

## What changed
- **B-509. A gift or money taken back stayed in the texts.** It goes, with the answer straight after it; anything written later stays (`src/runtime/recordChanges.js`). My reading, easy to change: the answer goes too, since it thanks you for something you never sent.
- **B-510. Somebody met through a change stayed met after its Undo** (`recordChanges.js`).
- **B-511. The last day you trained, and your shape with it, stayed** (`src/runtime/yourStats.js`).
- **B-512. A satellite's rocket stayed on the map, and a country whose new leader was undone kept the new leader's numbers** (`src/runtime/space/program.js`, `recordChanges.js`).
- **B-513. A text or Rostra message that got no answer, sent again, stood there twice** (`src/runtime/rostraPeople.js`, `src/Game/AI/gameplay.js`). Found while closing the page in the middle of one.
- **B-338. A new game as France opened over southern Africa.** The map took a country's home to be the place most of its *regions* are: Mayotte has 17, France 13. So France stood off Africa, the United States at Puerto Rico, Denmark at the Faroes, Fiji at Tuvalu and Micronesia at the Marshall Islands. A country is now at home in its own land when it holds any of it (`src/Game/Map/vnext/polityGeometry.js`). This decides where its main name is written as well.
- **B-514. The camera for news about France went to its islands** for the same reason. It now goes to the largest land (`src/Game/GameUI/eventFocus.js`). Of the 202 countries in the built-in map, only France is framed differently.

## What was tried
- **On screen, the whole save compared, nothing left over:** a shop buy, cash, black market weed and a fake passport, taking one, money sent, a gift with its answer (undone from under a later entry), a business started, a gang bought out, fought and joined, a dealer, a racket, a house, renting a flat, giving up a home, moving to a warehouse, hair, skin and how good-looking you are, putting something on.
- **The Net, on screen:** a data centre, the AI switched on, one break-in, all six; its Undo leaves money sent afterwards alone. The once-a-month loan: after its Undo the button is there again.
- **Closing the page mid skip** (several moments, and just as it was being saved): the skip happens whole or not at all, the Action stays planned, and the next skip works. **Mid Advisor message:** your words stay and Retry works, answered once. **Mid text:** see the question above.
- Some empty settings appear in a save the first time a thing is used, and stay after Undo. They change nothing.

## Tests
- The full suite, run in three parts on the merged code: 15,617 tests, 15,591 pass, 23 fail: exactly the known ones (22 language packs, institution translations). One test, for B-514, was added after that run and passes with the rest of its file.
- New: `src/runtime/undoWhole.test.js` (6 tests; five of them fail on the old code), and one test each for B-338, B-513 and B-514.
- AI requests: nothing is added to any of them. The texts the AI reads get shorter after an Undo or a second try, never longer. Shown by reading the changes, not by a request capture.

## Players see
Update notice `2026-12-undo-everything`, five lines. The map as a new game as France opens:

| Before | After |
|---|---|
| ![before](france-before.webp) | ![after](france-after.webp) |

## Open
- The question above, for the owner.
- **Not tried on screen:** the Undo of the once-a-month police favour, and the Undo of the Net's newest uses, those of step 3 and by chat. Step 3's have tests of their own.
- Of the five countries only France and the United States were looked at in the game; Denmark, Fiji and Micronesia were worked out from the real map data.
- The suppliers (`plan/suppliers`) aren't joined yet, so their Undo is not covered here.

## Since: a Retry button on a text cut off (the owner's yes, 26 December, 21:54)
On `game/text-retry`, from `game/next` `423e14e64`.

- Close the game, or lose the AI, while somebody is answering your text, and a Retry button stands under it, the Advisor's own. It asks them again; your words are not put in the chat twice. A photo is asked about again as a photo, and something offered in the text as that offer.
- **How it knows:** a text of yours is marked as waiting when it is sent (`waits`, `src/runtime/rostraPeople.js`), and the mark goes when the answer comes, when they read it and leave it, or when anything else is said. A mark with nobody answering just now (`src/Game/GameUI/phoneAnswering.js`) is a cut-off answer. So somebody who read it and chose not to answer gets no button.
- **Tried in the game:** closed mid-answer, then Retry; the conversation left and opened again while they were still answering (no button, "is typing…" shows); read and left (no button); the AI failing, then Retry (the words stand once, the box is cleared); a photo cut off, then Retry.
- **AI requests:** the same request as the text itself, only when the button is pressed. The mark is in none of them, and a test says so.
- **Not tried in the game:** an offer cut off. A text cut off before this update has no mark, so it gets no button.
- **The same gap elsewhere:** private messages on Rostra, group chats, and the thanks for a gift. Built since: see below.
- **Tests:** the full suite in three parts, 15,647 tests: 23 fail, exactly the known ones. New: one test in `phoneTexts.test.js`, one in `phoneAnswering.test.js`. A line is added to the notice `2026-12-undo-everything`.

![The Retry button under a text](retry.webp)

## And on Rostra, in group chats and for a gift's thanks (the owner's yes, 26 December, 22:25)
On `game/retry-everywhere`, from `game/next` `9b63ace9c`. The same mark, the same button.

- **A gift:** Retry asks for the word about it alone. The gift is bought and sent once: in the game £85 went once, one Perfume is on record, and after Retry nothing in the save moved but the conversation and how they feel about it. Undoing it afterwards leaves 0 differences, waiting or answered.
- **A group:** everybody's answers come in one request and are saved together, so "some have answered and the rest were cut off" can't happen: it is all of them or none. One answer is the group's answer, and whoever said nothing chose to. If nobody answers, it says "Seen by everyone." and there is no button.
- **Rostra:** as a text.
- **Tried in the game:** for the group and Rostra, closed mid-answer then Retry, left and opened again while they were answering (no button), a failed answer then Retry, and read and left (no button). For the gift, closed mid-answer then Retry, and its Undo. The words stand once every time.
- **Not tried in the game:** a gift read and left, or one whose thanks failed (the first has a test; the second takes the same path as a text).
- **AI requests:** the same request again, only on a press. The mark is in none of them; there is a test for each.
- **Tests:** the full suite in three parts, 15,679 tests: 23 fail, exactly the known ones. New: a test each for Rostra, a group and a gift with its Undo. Three older tests that read the source line by line were brought up to date with it.

![Retry on Rostra, in a group chat and under a gift](retry-three.webp)
