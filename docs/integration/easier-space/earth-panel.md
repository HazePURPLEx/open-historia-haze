# The Earth as one large page

The owner, 29 December 2026: "u click on earth and it should bring up a big panel with things in areas like people does, easy to see wht each thing is and what yorur building". They saw a drawing of it and said yes at 11:48. For the version after 0.0.30.

## What a player sees

- A press on the Earth in space opens one large page. The pages stand down the left side: Overview, Satellites, Space stations, Launch site, Your port, Your ship, Job board.
- Overview has, from the top: what waits for an answer, a great day to mark, **Being built now** (stations and ships, with a bar, the day and what is left), **What you have here**, **Build something new**, and the next steps.
- Coming to the Earth by zooming still shows the small card. Its Satellites, Build and More open the large page at the right place.
- One large page at a time: People and the others close it, and it closes them. Flying, walking and docking close it.
- A world one is already at can be pressed: its small card comes back after it was closed.
- A press on one of your satellites opens the Satellites page.

## Where it is

| What | Where |
| --- | --- |
| The page and its Overview | `src/Game/Space/earth/EarthPanel.jsx`, `earthPanel.css` |
| Its parts (satellites, launch site, port), shared with the card | `src/Game/Space/earth/EarthParts.jsx` |
| What is said, and which page opens | `src/Game/Space/earth/earthSaid.js` (with its test) |
| When it opens and closes | `src/Game/Space/SpaceMap.jsx` (`atEarth`, `large`) |
| A press on the world one is at | `src/Game/Space/zoom/zoomView.js` (`onWorld`) |
| Pictures | `public/space-age/earth/` |

`EarthCard.jsx`, the long card, stays for a country that is played and for phones.

## A mend that came with it

Watching said that soldiers fight 54% better, because the sum took away the whole of space research, not only the satellites. All four jobs of the satellites now compare the world with and without the satellites and nothing else. What the soldiers really get has not changed, only what the line says.

## Nothing to the AI

The page is only a view of what is saved. No text to the AI was added or changed.

## The pictures

`satellites.webp`, `launch-site.webp` and `port.webp` were drawn for this in Three.js from simple shapes, `globe.webp` is cut from the game's own Earth. Nothing from others is in them.
