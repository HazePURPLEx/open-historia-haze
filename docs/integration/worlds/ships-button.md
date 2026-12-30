# Ships button: pick a ship beside Actions and send it anywhere

**2026-12-30 · Worlds team (Claude) · branch `claude/project-thread-r0hdpz`.** Built on `try/editor` `29c335abc`, with `worlds/bars` (PR 86) merged in, because both change the bar at the bottom.

## For the owner
Once you own a ship or a fleet, a Ships button stands last on the bar at the bottom left (on a phone, last on the bar below). It lists your ships and where each one is. Pick one, pick a place, and it says how long it takes and the day it arrives. "Fly there" opens the map, and the ship sets off. The owner approved the look on 2026-12-30.

## What changed
- `src/Game/Space/send/ShipsPanel.jsx`, `shipsPanel.css`: the window. `whereTo.js`: the lists behind it. It has no rule of its own: every answer is the one a press on the map gives.
- `send/ownShip.js`: a place can be named exactly (`to`), and another of his ships can be taken as it sets off (`ship`).
- `SpaceMap.jsx`, `openSpace.js`: `openSpace({ sends })` opens the map with the ship picked and sends it from there, with Undo as before.
- `menu/Menu.jsx`, `chat.jsx`, `window/BarButton.jsx`, `Space/waiting.js`: the button, only there once he has something to send.

## Limits (all from before, none new)
- Stars need the Antimatter Engine or better. The window says so.
- Within the Sun's planets a ship can turn on its way. Out between two stars it can only turn for home.
- Time goes by on the way. On the Earth it lands only where ships land today.
- While the latest events are unread, nothing can be sent.
- A ship he left behind elsewhere waits there. No fuel is asked, as before.
- Stars without a name in the lists can only be pressed on the map, not searched.

## Tells the AI
None. A journey is written down as one sent from the map.

## Where it meets other work
- `worlds/bars` (PR 86) has the other buttons of the bar. Ships comes after them.
- `worlds/second-bar` sets `--oh-bars-up`; the window begins that much higher.

## Tests
TESTS

## Players see
Update notice `2026-12-ships-on-the-bar`.

## Open
- Not tried: a real graphics card, the Windows application, Android, a game shared with others.
- Older faults seen on the way, not mended here: on a phone the card of the space map hangs over the left edge; after "Take it back" the clock runs on.
