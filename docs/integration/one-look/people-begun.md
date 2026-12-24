# People, as Claude C had it (24 December, 00:42 to 01:20)

For Claude B, who has People now. It is on `feature/one-window` `0ada335a` and it runs: take it whole, take pieces, or leave it.

**His words while I built it, 00:42:** "one think with people, its important to keep appreance and attraciivness indicator please". So the number (with its word, "9 Breathtaking") stands beside the name on somebody's page, the number alone on their card in every list, and how they look has a card of its own right under the name. Whatever you keep of this, keep those.

**What is there**
- `src/runtime/peoplePages.js` (4 tests): who is on which page, worked out from what the game keeps, nobody twice; who he hasn't met and where they come from (cards never met, his companies' papers, Rostra's well-known, those in power at home); what somebody leads to.
- `src/Game/GameUI/people/`: `PeopleScreen.jsx` (Your circle · People you know · Haven't met · Home and family · Your followers · Memories · Private), `PersonPage.jsx` (one page for somebody, met or not), `PersonCard.jsx`, `useRecords.js` (every write the two old screens did, unchanged), `openPeople.js`, the bar's button, `people.css`.
- `circle.jsx` is gone; `household.jsx` keeps only its lists; the shared look is once in `circleKit.jsx`, for `cults.jsx` and `affairsTab.jsx` as well. The Bedroom is as it was, under Private.
- One button in the bar for Household and Inner Circle, on a phone too. Every old way in still works (`openPersonPage`, `openHouseholdOn`, `oh:open-panel` with "circle" or "household").
- Links: a `people` and a `week` door, and `office`, `followers`, `week` kinds. `afresh` in `trail.js`: another page of the menu forgets what he came through inside the window. "Ring" opens the phone at its call.
- Somebody in power whom he hasn't met opens their page on Power, which says more.

**Tests:** 210 files around it, all pass. **Seen** on a computer in my own made-up game: every page.

**Not done:** a phone's size looked at; Back, saving, removing and ringing tried in the running game; "Somebody new, who fits this"; the notice; the report with the pictures side by side; a helper's turn against `every-part.md`.
