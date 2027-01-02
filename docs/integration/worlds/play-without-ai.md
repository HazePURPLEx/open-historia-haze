# Play with or without AI

One switch for the device: Settings, AI, "Play without AI" (`src/runtime/aiSwitch.js`). It is off by default, and does nothing in a shared game, whose rounds the host's AI writes.

## How it works
- `callAI` (`src/Game/AI/main.jsx`) refuses every request while it is on, with `AI_OFF_SAID`. What asks by itself (posts after a skip, first texts, summaries) checks `aiOff()` first and stays quiet.
- A time skip is the ordinary one (`simulateTimelineJump`), given an answer without events. Everything the game works out by itself runs as always: money, work, plans, wars, votes, the scenario's own events. Its round is kept with the source `game`.
- Written Actions stay on the list as they stood. Unit orders are carried out.
- Auto-jump goes to the next plan or event in the calendar, or a month on.
- `AiOffNote` (`src/Game/GameUI/aiOffNote.jsx`) is the line over a box nobody can answer in. A new screen that asks the AI puts one there; a button without one still answers with the same words after a press.

## Where it is offered
The setup window when a key is missing, and under a time skip the AI couldn't answer ("Go on without AI").

## Next, not built
Texts and talks by choice. (Events with choices written beforehand: [life-cards.md](life-cards.md).) The same limits on money and things with and without AI are for the owner to decide.
