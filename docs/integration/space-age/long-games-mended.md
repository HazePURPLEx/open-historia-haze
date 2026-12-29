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
| 13. A job's box goes while he is away from that world | The box and its end stay on the screen however far out he is; no other job begins there | `fly/jobs/useJobFlight.jsx` |
| 14. A city's shadows on the second visit | Where the things' files are there already, the picture is ready for them: the shadows are drawn | `walk/scene.js` |
| 15. The Moon's and Mercury's day | Their cards say what is so on the ground too: the side the Moon shows the Earth, and how long Mercury's year is | `runtime/space/places.js` |
| 16. "Live there" where people live already | Says how many live there, and that six people go first to a new base; the button builds "another" one | `Bases.jsx` |
| 17. I opens Your things and doesn't close it | It closes it too | `walk/things/` |
| 18. A fortune after years away | Your days says what it did from the day the Earth was stopped | `runtime/recap.js`, `WorthNow.jsx` |
| 19. "See what it takes" | Opens on what they need there | `age/nextUp.js`, `SpaceTime.jsx` |
| 20. "A route changed" | A supply route is called by the goods it carries, one without goods or a road says so | `age/economy.js`, `program.js` |
| 21. A form opens under the card's edge | The card rolls up to it, and stops above the bar of the last order | `intoView.js`, `spaceMap.css` |
| 22. Doors of a hall that stay shut | Said as he stands before them: "You can only look in." | `walk/seatInside.js`, `FootScreen.jsx` |
| 23. "Always" answers one, and the rest wait | It answers those of that kind that wait as well, and "Take it back" puts all of them back | `age/choices.js` `withAskAlways` |
| 25. Undo after "Back to the day you left" | The restore points from before that day are kept beside it, twelve at most | `runtime/restorePointBudget.js` |
| 27. Research takes the money and bills stay unpaid | Who is paid first is as it was. The research page says it before; Your month says what research took and that it brings no Trust | `ResearchPage.jsx`, `YourWeek.jsx`, `program.js` |
| 29. A refusal under another button | On the Earth's card and page each part says what was said to a press in it; a launch site's stands under that site | `ownSaid.jsx`, `earth/EarthParts.jsx` |
| 38. "Yes" to an offer that has run out does nothing | One that came and ran out within the same skip is gone when it ends, as older ones always were. It no longer stands under "Waiting for you" | `investors.js` `settleInvestors` |
| 39. After a year's skip the bank has only the last 153 days of each company | The lines of a skip are made one with every books day, not at its end, so none fall out of the 300 his account keeps (40 in a company's books) | `businessDays.js` `asOneLine` |
| 10, again. "21 days"; "The asteroids reports" | "3 weeks"; Ceres speaks for the asteroids, and a station there is "Ceres Wheel" | `gameDates.js`, `reports.js`, `stations.js` |
| Found on the way: fleets that wait burn fuel | A fleet waiting at a world you have finished draws its water from the colony there | `age/fleets.js` `waterAt` |

A journey of ten years or more asks once first (24, `send/longWay.js`). 28 is gone: a press on the Earth opens its page again. 26 is left as it is.

**What changes in play:** a fleet at a finished world burns no fuel any more (its keep stays); the first day of research nobody could pay for is no longer free. Nothing more is sent to the AI: the new line about a finished world isn't among what it is told (`spaceLine.js`, `TOLD`).

Each has a test beside its file. The labels and the pole were looked at in the built game and in the ground's own shader.
