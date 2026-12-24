# Played on a PC

24 December, on `try/editor` (`5435cddf`), built, with a stand-in AI. 1366x768 and 1920x1080. An old test game (5 May 2016) and a new one from 6.6.

## Played
- Every page of You, People, Business, Power, Science and Plan, in both games.
- **Old game:** a month past a plan (it asked), the skip that stops on 23 June, the referendum watched as it was counted, undo and play it again, leave and come back. A message to the Advisor. The phone, World, Space.
- **Scenes:** with one woman from start to end; "Make a move of your own" from the dance, saved, back, and danced in the scene; one cancelled; one with two women to its end.
- **New game:** made, two months skipped, an Action written, two single weeks, leave and come back.

## Put right
| What was wrong | Where |
|---|---|
| Watching a count with the events open, the country's card lay over Leave's number and the way to stop | `politicalMap.css` |
| With the events and the Advisor open, the map's buttons stood in a narrow column, and the switch between the maps lay over Look back and the foot of the card | `politicalMap.css`, `MapModeSelector.jsx` |
| In a new game every skip listed four women he has never met under Your week, and their pages said when he had last seen them | `recap.js`, `PersonPage.jsx` |
| A vote counted today still "is voted on" under Coming up | `comingUp.js`, `ComingUp.jsx` |
| The colour on a new game's form was a thin line | `colorPicker.css` |
| "The simulation keeps USD accounting" on the same form | `libraryBar.jsx` |

![Before and after: the count, and the events beside the Advisor](before-and-after.jpg)

## Seen, and left
- In a scene with two women the picture shows one of them (the scene screen is Claude A's).
- A new game's Coming up has the birthdays of women he hasn't met.
- At 1366 wide with the events, the Advisor and a country's card all open there isn't room for the count: shut one.

**Not tried:** his save, his AI, a skip where the AI does something odd. The scene maker beyond the dance. Nothing here changes a save or what the AI is sent.
