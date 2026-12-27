# Small faults in Space, found by the testers

**27 December 2026 · Claude, "Build factions in space" · `claude/project-thread-d03c50`.** Built on `space/one-map` `f03c756ed`. New games only.

## For the owner
- **The number on the Space button** now takes you to what waits for you: a choice, a faction's ask or a country's ask. If one of them can't wait, that one comes first.
- **A new colony with too few homes** says "Living there: 100,000 people" and "Homes for: 6", and what that means until you build: nobody more comes by themselves, and no children are born.
- **Take it back** stands at the foot of the card where you gave an order in Space, for the last one, on the same day. The × puts it away. The full list under You is as it was.
- **Business, Money** has a line for what space brings in a year after its costs, with a button to Space.
- **Every page of Space was read at the size of a small laptop,** and these were mended:

| Where | It was | It is |
| --- | --- | --- |
| Top of the card | Five buttons in two rows when two of them had a number | One row |
| Research tree | Words cut off over the first and last part | Written out |
| Any card, with the Advisor open | Its foot was hidden behind the map's buttons | It ends above them. The Earth's own map had the same fault |
| Solar system | "4 of 480 regions", and 3 in the galaxy | 3 in both: one rules itself |
| Earth, solar system | People who say they will leave stood there twice | Once, while they wait for your answer |
| Earth, satellites | "A place on somebody else's rocket", to somebody with rockets of his own | Adds that it is the cheapest for so few |
| Earth, your port | "It works once you have Freighters", to somebody who has twelve | Only said to those who have none |
| Mars, going there | The day and the length of the journey twice | Once, on the engine you pick |
| Mars, making it green | "Nothing is at work here yet" four times, and once more below | Once |
| Mars, making it green | A button to build in a colony that rules itself | Gone |
| Any world, going yourself | "Go there yourself" in the text and on the button | On the button |
| Colony, Build and People | "It is full" beside 100,000 people and room for 6 | Not said twice |
| A faction that left | "Gone their own way" twice | Once, with the day they left |

## Where it is
- `firstWaiting.js`: where the number on the button leads. `MapModeSelector.jsx` asks it when pressed.
- `TakeBack.jsx`, and `back()` in `useSpaceSaid.js`: the Undo that was there (`undoRecordChange`), only nearer. Nothing shows where that can't take it back.
- `--oh-modes-up`, set by `MapModeSelector.jsx` while its buttons stand over the bar: cards end that much higher.
- `goneRegions` in `galaxy.js`: how many regions rule themselves.

## Tested
- In the game at 1366x768, Chromium, a game set forward to 2046: the button with a faction's ask waiting and with only a country's; ten people sent to Mars and taken back (all of the saved world is as it was but the history of changes, which keeps its line); homes ordered and taken back; a faction's answer; the Money line and its button; the pages with the Advisor open.
- Tests, on that same newest `space/one-map`: 361 of the space age pass; of its screens, gradients and strings 77 pass and one fails, the one that lists the new strings below. Before that merge 1,211 near the changed files (character, history of changes, maps). No lint errors.
- Not run: the full suite, the build, Firefox.
- AI requests: nothing in them is touched.

## For the notice (G adds it)
- "The number on Space takes you straight to what waits for you."
- "Take back your last order in Space right where you gave it."
- "Business, Money shows what space brings you in a year."

## New strings (for `catalog-en.json`)
- `Space a year, after its costs`
- `The rest live packed together in what they landed in. Until there are homes for them nobody more comes by themselves, and no children are born.`
- `Homes for`
- `, the cheapest for so few`
- `Goods from space land where you put it. That country's trade grows and it comes to need you, which counts towards it backing you. Your fleets are away again after two days at the Earth, and not four.`
- `It works once you have Freighters.`
- `They left you on`
- `Take whoever you like with you. Your plans, dates and calls go on where you are.`
- `Your last order`
- `What you did with the same records after it goes back too.`
- `{{label}}, the cheapest for so few`
- `They left you on {{daySaid}}.`
- `{{value}} of {{REGION_COUNT}} regions`
- `Your last order{{value}}`
- `Take it back, and {{more}} after it`

# The testers' third list

From `play-test/lot-3.md` in the project files, points 4, 5, 6, 8, 10, 11 and 12. Built on `space/one-map` `d56c35120`.

| Point | How it is now |
| --- | --- |
| The five tabs | In one row at 1366 wide, with a number on two of them, and with the Advisor open |
| 4. The launch site | The Earth's card names it, under The way up |
| 5. Research with £0 | It says that he hasn't the money (`monthly` in `nextUp.js`, made in another thread at the same time: theirs was kept) |
| 6. An empty colony | What they landed in stands on the ground until they have homes: a ship on its legs, round huts, two panels (`campedOn` in `groundSigns.js`, `camp` in `ground/buildings.js`). It keeps no plot from him |
| 8. An unopened business | Its page says what its staff cost a month until it opens |
| 10. Clutter | One engine under "Go there", the quickest, with the others behind a press: all cost the same. A country's card says what it buys from him, and what that brings (`saleSaid.jsx`) |
| 11. Words | Venus no longer says that ships stop in the clouds. "Ships land" goes once somebody of his lives there. Ice at a pole is only found by who comes down there (`POLAR` in `places.js`). A colony that buys nothing from the Earth doesn't say "Nothing". Small loads are said to the tenth, so "1 of 1" is never short. Jupiter's regions, and where a base goes, are said to be on Callisto; the other giants the same |
| 12. Looks | The colour of a region thins out as he comes closer and is dark on the night side (`zoom/landsOn.js`). "See it" stands above the map's buttons. The Vault's card stands before "Go there", and first of all once he has the ring |

**Tested:** in the game at 1366x768 in Chromium, all but "1 of 1", the Vault with the ring and the research line, which is another thread's. Tests: 366 of the space age pass; of the screens and strings 78 pass and one fails, which lists the new strings below. The rest of the files these touch: 99 pass. Not run: the full suite, the build, Firefox.

## Left, for whoever takes over
- **Spare food and fuel have no use** (point 10): only metal and medicine can be sold. That is a choice about the economy, not a word.
- **Old points not begun:** 7 (votes from different elections without their dates in "What changed for you") and 9 (sums that read oddly late in the game).
- **A base of six becomes a city of 100,000** the moment "Build a colony here" is pressed, once City Seeds is found. It is what that technology says, but the card doesn't say it beforehand.
- **The save after Take it back** is as it was but for the history of changes, which keeps its line. That is how Undo works everywhere.
- The first find on Mars, "the bed of an old river", is said in any region of it. It wasn't changed.

## For the notice
- "Your first people on a world have a camp on its ground from the day they land."
- "A country's card in Space says what it buys from you."

## New strings of the third list
- `Where on`
- `What it buys from the Earth`
- `What it buys from you`
- `Your launch site`
- `The`
- `regions of`
- `Where they landed`
- `Its staff cost {{fmt}} a month until it opens.`
- `Where on {{moonOf}}`
- `The {{rowsCount}} regions of {{moonOf}}`
- `1 power station. {{saleSaid}}`
- `{{many}} power stations. {{saleSaid}}`
- `Metal. {{saleSaid}}`
- `Medicine. {{saleSaid}}`
