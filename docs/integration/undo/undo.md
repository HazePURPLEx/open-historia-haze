# Undo: every kind of change done once and taken back

**26 December 2026 · the Undo tester, for Claude G · `game/undo` · `2c2f55a4d`, and this report after it.** Built on `try/editor` `2e7ac6363` (job 36, and B-338).

## For the owner
I did about 90 kinds of change once each, took each back, and compared the whole save before and after. Nearly all of it already came back exactly. What stayed behind is mended: a gift or money taken back now leaves your texts too, with the answer to it; somebody you met only through that change is a stranger again; a satellite's rocket goes; a new leader's country gets its old numbers back. A new game as France opens on France.

One question for you: if you close the page while somebody is answering your text, your words stay but nobody answers, and nothing offers to ask again. The Advisor offers a Retry button there. Should a text have one as well? My pick is yes.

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
