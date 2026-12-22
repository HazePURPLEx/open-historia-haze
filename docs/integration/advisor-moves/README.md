# Moving into a home he owns, and asking about it

**22 December 2026 · Claude B · `fix/owned-home-move`.** Started from the trunk at `8c0ca5d2`; `bbffc65c` is merged in. Bug B-27 of `BUGS.md` on `agents/board`.

## For the owner
Asking the Advisor "Could I move into the Hackney flat?" could move you there. Now it waits until you say "do it". Saying you move in works however you put it, and your diary and your Properties tab always agree on where you live. None of it was tested with your real AI.

## What was wrong
The refusal in the report is real, but it is on the Advisor's scoped steps (`actionContext`), which run only where a game keeps no personal records (`main.jsx` `keepsRecords`). A game with a property on the sheet keeps them, so its replies are filed by `householdFiling.js` instead. There, the move was already accepted, and two other things were wrong:
- a question moved him too: a line that changes where he lives was not among those held while he only asks;
- `[SCHEDULE] home set | where: Hackney flat` moved his diary and left his old house marked as his home on his sheet.

## What changed
- `src/runtime/advisorProposals.js`: `homeOfLine` knows a line that changes where he lives by its form (`[SCHEDULE] home set`, `item update | home: yes`, `[HOME]`). While he asks or supposes, it is held for "do it", as a purchase is, unless another sentence of his says something of that place outright: "I move into the Hackney flat. What should I buy first?" still moves him.
- `src/runtime/character.js` `withHomeNamed`, used in `householdFiling.js`: the diary's home set to a property of his by name makes it his home on the sheet. The other direction (`withHomeFollowed`) was there already.
- `src/runtime/advisorFiling.js` `homeMove`: on the scoped steps, a move into one property he has is accepted when his own words name it and the lines do nothing else. The verb is not looked at. Questions, suppositions and quoted words are refused before it, as they were (`planAdvisorActions`, `originalClause`).

No word was added to any list, and nothing more is sent to the AI.

## Tests
- `src/Game/AI/advisorRoute.test.js`: three tests, through both ways of filing. Six ways of saying it with three sets of lines; six questions with four; "do it" afterwards; undo; somebody else's house; a line that slips a new value in. The first two fail on the old code.
- `npm test`, the full suite with the trunk at `bbffc65c` merged in: 13,888 pass, the 24 known failures and no others. `npx vite build` passes.

## Players see
Notice `2026-12-moving-home`. No visual change.

## Open
- **Not tested with his real AI.**
- "I might move into the flat" and "I want to move into the flat" are left to the AI's judgement in his games. The sorter that tells asking from saying (`classifyRequest`) goes by words and does not know these; adding more words is not wanted.
- A question in the same sentence as the move ("I move into the flat, what should I buy?") waits for "do it", as a purchase told that way already does.
