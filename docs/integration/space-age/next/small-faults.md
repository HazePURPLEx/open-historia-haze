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
