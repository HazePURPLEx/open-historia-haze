# The event window and What changed, in the one look

His words, 24 December, 01:56: "See if you can improve the event window to match the other layout changes".

There is no picture of it in the plan he said yes to, so this follows Power and the People pictures: dark cards, gold for what is chosen, bigger words, and names that lead somewhere.

| Before | Now |
|---|---|
| ![](events/before-desktop.jpg) | ![](events/an-event-desktop.jpg) |

| What changed, first | Expanded | Reading on |
|---|---|---|
| ![](events/what-changed-desktop.jpg) | ![](events/expanded-desktop.jpg) | ![](events/reading-on-desktop.jpg) |

| Your week | On a phone | |
|---|---|---|
| ![](events/your-week-desktop.jpg) | ![](events/what-changed-phone.jpg) | ![](events/an-event-phone.jpg) |

## What he sees
- **A card for each event:** the day, whose it is (a gold line for his life, blue for his country, green for the world), its name, what happened, who said what.
- **What it leads to,** under it: who was there, where, and what it did on the map. A person opens their page (on Power for somebody in power), a place flies the map there, a business its page. Only what the event names in its own fields is a link; its words are never searched for names.
- **Back** brings him to the event again. On a phone a place puts the events away first, and Back stands beside the map's title.
- **What changed for you:** under the last event as he reads it, and first when he opens the turn again. Each part opens its page.
- **Next event** is gold and stays at the bottom however long an event is; Skip to end and Intervene stand beneath it.
- **Your week:** what it was on the left, what it came to on the right; its people and businesses are links.

## It stays a panel at the side
The map behind it flies to each event as it is read, so it isn't in the middle of the screen as Power is. Expanded is the wide one.

## Nothing is lost
The turns (‹ ›), Standard, Expanded and Compact, search, the kinds, the index, Browse earlier events, events kept off the timeline, what the engine changed, map changes, Watch it on the map, documents, the interactive event's offer and its record, Intervene, Rollback, the warning of a turn made without the AI, the game's own cards with a choice in them.

## For the builder
- `time.jsx` (the card, the frame, the turns), `eventsWorkspace.css` (the look, on `window/window.css`), `whatChanged.jsx`, `YourWeek.jsx`.
- `window/spots.js`: somebody in power is found by their whole name alone (`inPowerWhere`). `window/trail.js`: `afresh`.
- `whatChanged.jsx` opens a `people` door when there is one, and the Inner Circle till then: People needs only to give one.
- It no longer takes the colours of the game's interface themes, as Power doesn't.
- Nothing is saved, and the AI is sent nothing more.

## Tried
In the running game with a stand-in AI: a real week skipped, watched as it was written, read on to its end, opened again; every link and Back at 1366×850 and 390×844.
