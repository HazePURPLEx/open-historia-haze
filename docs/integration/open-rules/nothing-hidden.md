# Nothing hidden: limits and texts out of the code, onto the Rules & AI page

Branched from `try/editor` `011d232a1`. Not joined: the owner sees it first.

## What can now be read, changed and deleted
- **34 fixed limits are numbers**, with the same values to start with. "The most of each thing you can have": spies abroad and at home, people and groups in the Advisor inbox, projects on the board, payments shown, injuries, gifts, movements, places, regular payments, the text about your body, laws kept and their length, parties. "How far projects, peace and war can go": what a project costs, how long it takes, its milestones and effects, giants and colossi, readiness, what a peace can take, strikes. More than 10 people in a scene of the scene maker is possible now.
- **About 1,100 more texts the AI is told** (5,835 rules in all, 4,767 before): "Generate Political World", both translations, a scene's beats and its end, somebody new, a ship's crew, look-up answers, what the fields of its answer are for, headings and short sentences.
- **When its answer can't be used**: how it is asked again, and the messages of the checks that go back to it.
- **When your own Agent answers**: the files and tool texts of an Agent Connection. A change goes to the game's server with the next request, and stays in the Agent folder.
- **48 rules that were on the page did nothing when changed** (those with a language, a phone text's name or place, a war room's places and the like filled in). They work now.

## What can only be read
- The rules that are always on, under Fate scenes. The page reads them from the code as it opens, so it shows the owner's own sentences and follows any new ones. A time skip's night line is shown with the two sentences that are sent behind it.
- "How ages and family are checked": eight plain lines (`src/runtime/rules/checks.js`). No check was changed.
- Three newly listed lines that say "18 or over" (`ALWAYS` in `scripts/rules/table.mjs`).

## What still isn't on the page
- About 3,300 pieces that are no sentence by themselves: names of fields, labels, halves of a line.
- Other limits in the code that weren't on the list, for instance how far one project can move a country's figures or a relation, and that 36 projects of all other countries together are open at once.
- The name list, the word lists and what a time skip leaves out: another branch.
- `src/runtime/rules/catalog.js` lists what the build finds. It can't prove that nothing else exists.

## Not changed
`scripts/rules/fixed.mjs`, `bedroom.js`, `skipNights.js`, `src/runtime/inPower/`, the two sentences in `locks.js`, and every sentence in the owner's commits `34f229488`, `2f24b9dbd`, `356236c4a`, `a4c925606`.

## Tested
- With no rule changed the AI is sent the same: a new game and two skips recorded before and after are identical (`scripts/demo/nativeEvents.sh`), and all 96 ways of asking again give the same text as before.
- In the built game with the mock AI: a changed language rule and a changed "Your previous structured answer failed validation" both arrived in the request of a time skip in the changed words.
- Full suite, in parts: 17,818 tests. 25 fail, all known (22 language packs, institution translations, and two that look for sentences the owner replaced: `foundPeople.test.js`, `skipNights.test.js`). "No secret rules" passes again. Four tests that looked for the texts of asking again at their old place now look at `Game/AI/askAgain.js`, and were run again.
- Not tried: a real AI, a real Agent, the packed client, each of the 34 numbers in play (their code is tested, not played).

## Pictures
![Numbers](pictures/nothing-hidden-1-numbers.png)
![Projects, peace and war](pictures/nothing-hidden-2-projects-peace-war.png)
![Your own Agent](pictures/nothing-hidden-3-own-agent.png)
![Always on](pictures/nothing-hidden-4-always-on.png)
![Checks](pictures/nothing-hidden-5-checks.png)
![Notice](pictures/nothing-hidden-6-notice.png)
