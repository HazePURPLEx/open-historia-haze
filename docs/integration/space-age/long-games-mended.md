# The faults of the long test games of 0.0.30, mended

The list with how to make each happen: branch `worlds/testing`, and `/mnt/project-files/third-account/two-teams/faults-0.0.30.md`. Mends only: no new features, no new prices.

| Fault | Mend | Where |
| --- | --- | --- |
| 1. An admiral made governor leaves the fleet silently | Both lists of who can govern, and the fleet's own "Led by", say what each of them does now and leaves. The last order names both: "Yara Hansen governs Mars, and no longer leads First Fleet" | `governors.js` `whoCanGovern` `leads`, `moved`; `fleets.js` `leavesFor`; `Governor.jsx` `doesNow` |
| 2. A fleet's card flies to two places | "On its way to" only while it flies; while it loads, the day it leaves. While it is still seen flying on the map, only that is said | `send/fleet.js`, `send/SendLine.jsx`, `near/FleetNear.jsx` |
| 3. The three have another home each time | A colony keeps the first of the month since when it is a town (`town`). Only towns from before their five years began count, and what becomes of one town moves nobody from another. Whether a face suits somebody's age goes by the first day of the five years too, so the three stay the same three | `officers.js` `homeFor`, `colony.js` |
| 4. A finished world is still made green | Once all four bars are full the fleets there lose the order, wait, and he is told once. A finished world can't be chosen for it | `green.js` `withRested`, `isFinished`; `fleets.js` `withOrder` |
| 5. "as prices rose" | The part counts how steady prices are: "as prices grew steadier", or "less steady" | `countryTold.js` |
| 6. Research without money | Taken up without the money for one day, it stands still from that day (`unpaid`). Money that comes the same day pays for it | `tree.js` `withHeldUp`, `settle.js` |
| 7. "What you have in space changed" | "Your ship stands on the Earth", or "is over Mars" | `pilot.js` |
| 8. A new body with the old head | Not a fault: Ilvane of the Liss changes her form, from her brow downwards (`races/ilvane.js`), as was asked for | nothing |
| 9. The tree beside the Events | Wide enough for its longest word. It goes sideways, as it did | `spaceMap.css` |
| 10. Two full stops; the loans twice | One full stop; at level 5 the loans are said once | `WorldCard.jsx`, `yourStats.js` |
| 11. Labels under other things | A fleet's words stay on the screen and below the date; its card stands beside its words, or under or over them where there is no room | `zoom/shipsOn.js`, `near/useBeside.js` |
| 12. The Moon's south pole | Round its poles a map is read on a square net. Past the edge of the Moon's picture (84.5 degrees) the ground has the colour of what lies round it | `fly/planet.js` |

**What changes in play:** a fleet at a finished world burns no fuel any more (its keep stays); the first day of research nobody could pay for is no longer free. Nothing more is sent to the AI: the new line about a finished world isn't among what it is told (`spaceLine.js`, `TOLD`).

Each has a test beside its file. The labels and the pole were looked at in the built game and in the ground's own shader.
