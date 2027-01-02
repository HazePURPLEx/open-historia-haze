# Starting from nothing: a first month worth playing

**2 January 2027 · thread "Make starting from nothing fun" · `claude/project-thread-2quggt`.** Built on the payday (`claude/project-thread-9fme6q`, `2e74beec2`), which must be joined first. **Waits for the owner's yes: nothing of this joins before it.**

## Where there was nothing to do
Played in the built game and counted over 40 first months of a life with a rented room, £2,700, no job and nobody met:
- About four small cards a month, with up to nine days of silence. A job changed almost none of them. In the month played with a job, "The boiler" and "Year eight" came; neither had to do with work.
- Nobody was ever met through work, no job led to another, and five of the nine jobs on offer could be had at once, so there was nothing to work towards.
- Nothing pointed to space.

## For the owner
- A job has a **first day**, a card with three answers. One of them often brings somebody who becomes one of your people.
- In the **second week** work asks something: money tonight, or something that lasts longer.
- **Jobs lead on.** Months in one job open the next, without the points it asks of others, and after that time the better job is offered on a card.
- **Six new jobs where rockets and satellites are made**, from parts packer (no points needed) to launch director. There a part has to catch a rocket: sent in time, the satellite flies and you hear it first; too late, the rocket flies without it and it waits four weeks for the next.
- **Without work**, a card in the newsagent's window.

## The rules, in exact words
1. A job asks for its points, or for months worked in another one that leads to it.
   Warehouse or courier to team leader, shop to shop manager, office to sales: 1 month. Sales to adviser, software or satellites to flight controller: 6. Team leader or shop manager to operations director, flight controller to launch director: 12. Lab to satellites, reporter to political researcher: 3. Parts packer to clean room or engine tests: 1; those to satellite technician: 3.
2. The list of jobs shows three from space every month, twelve jobs in all.
3. A part is ordered with 6 days until loading closes. The ordinary van takes 7 days, driving it there 1. The launch site waits one day longer if you have Connections 15. The next flight is 28 days later. If nobody decides, the van takes it.
4. Running time stops on the day such a part has to go out. After a longer skip it comes in the last days of it, or not at all.
5. All of it keeps the limits the small cards have: one a week, none twice a year, off with "Event cards". With the AI on, cards still come only in running time; the first day comes with the press that takes the job.

The words of the 14 cards: `src/runtime/lifeCards/texts.js`, from `firstFloor` to `window`.

## Done without being asked
- The first day comes at once when a job is taken, also with the AI on and the clock standing still.
- A job's record keeps the day it ended, so that its months count later.
- Today (above the text box) shows the small cards with the AI on too; before, they stood only under Events.
- A second job where rockets are made begins at its bench, so the same card doesn't come twice.
- Made-up employers for the space jobs.

## Left out
- No way off the Earth by a job alone: work as crew, and friends aboard a ship, belong to the next thread.
- "One drink" with somebody from work comes only without the AI, which speaks for people otherwise.
- No letter, lender or landlord.

## What changed
- `src/runtime/freight.js` (new): deliveries and their flights, `world.freight`. Any delivery can use it, not only this card.
- `src/runtime/lifeCards/firstDay.js` (new): which cards a job brings and when. `cards.js`, `texts.js`, `effects.js`, `life.js`, `deal.js`: 14 cards, and `soon` for one with only days to answer.
- `src/runtime/workAndStudy.js`: the six jobs, `leads`, `after`, months worked. `src/runtime/character.js`: `ended`.
- `src/runtime/live/liveDays.js`, `src/Game/AI/gameplay.js`: deliveries settle just before the cards; running time stops for a `soon` card.
- `src/runtime/recordChanges.js`, `rewind.js`, `src/multiplayer/host/projection.js`: Undo and shared games know `freight`.
- `src/Game/GameUI/you/WorkAndStudy.jsx`, `main/Today.jsx`, `recordChanges.jsx`.

The main screen's thread changes other lines of `Today.jsx`: expect a small merge there.

## Tests
- New: 8 tests of the cards, deliveries and jobs; `src/runtime/lifeCards` and `workAndStudy.test.js` all pass.
- The whole suite ran in parts before the newest `try/editor` was joined: nothing new fails, only the 26 known failures. Not finished within the time: the `head-shape` tests of the faces (those that ended passed; nothing here touches them).
- AI requests: `scripts/demo/nativeEvents.sh`, and a life with two jobs, a delivery and open cards against the same life without them, two skips of 7 days: identical, letter for letter. (Somebody met at work is one of his people and is told like any other.)
- Played in the built game with a pretend AI: the old version's first month, then the new one's: parts packer on 1 January, the crate on the 11th (time stopped for it), driven there, the satellite up on the 25th, engine test hand on 1 February. The late delivery ("Still behind the glass") was only tested, not played. The last mend (what came of a delivery stays after a change of job) was tested, not built again.

## Players see
Notice `2027-01-from-nothing` (small). Pictures in `pictures/`.

## Not checked
A shared game, and the Windows client itself: played in Chromium, which it is built on.
