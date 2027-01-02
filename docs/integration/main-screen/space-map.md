# The main screen: the map of space

**2 January 2027 · the thread "Build the new main screen" · `claude/project-thread-u97pqj`.** Built on `try/editor` `1465208a8`.

## For the owner
- The map of space looks straight down, and leans when you press Tilt. Lanes join the stars, and the galaxy is dark until you or somebody you have met has been there.
- Left click picks, right click sends, and Stop ends a trip at the nearest world. A click on a planet sends nothing by surprise.
- Gold is what is yours and nothing else. Other owners' fleets, bases and stars have their own colours, with where a fleet goes and the day it is there.
- Time stops by itself when something of yours falls due. The switch is in the Timeline.

## What was done without being asked
- The tilt is kept while the program runs. The planets keep their face.
- A left click on a star keeps the ship you picked, on a planet it lets it go. The strip at the bottom right keeps it too.
- Great places and made-up stars can't be seen until they are known. Real odd suns and black holes are known together with their region. A people you have met shows its home and its regions. A typed order to a dark star still works.
- The Earth and other owners' capitals are silver. "You are here" stands at your ship's or your own place.
- Time also stops when you arrive, for an urgent choice in space and, only while time runs, for a meeting (a skip asks about meetings already). It is one rule on the rules page, "n-due", on in a new game.
- Goods (who has plenty, who lacks) are shown at first. With Goods off, dots show who else is on a world.
- Money in space reads "in the bank" where it is money at home. The offer of a base keeps its people and has a Cancel.
- What waits today is hidden while the writing box tells you something.
- Whoever switches to a country sees the same frame in space as a person.

## What changed
- `runtime/space/map/`: `sight.js` (dark, known, been), `lanes.js`, `whose.js`, and new `others.js`, the fleets of other owners.
- `Space/zoom/`: lanes, the lean, others' fleets, goods, seats, and who a name belongs to. `Space/galaxy/`: what is dark. `Space/send/`: picking, sending, Stop. `Space/near/RivalNear.jsx`: a fleet of somebody else, facts only.
- `runtime/dueStops.js`: what of his falls due and when. Read by `votes.js` (skips), `live/liveDays.js` and `live/liveChain.js` (running time), `AI/spaceSkip.js`, and `GameUI/main/today.js`. Anything else that falls due is one more entry there.
- `GameUI/main/`: Goods and Tilt above the strip, "See all" in the list of what is yours, room for the pages over space. `GameUI/time.jsx`: the switch.
- `near/`, `send/shipsPanel.css`, `menu/Menu.jsx`: "Back to your ship" no longer lies over the ship's bar, the last order no longer under the list of places, and the people up there are called "People in space".

## Tried in the running game
- Picking, sending, Stop and the line of the way, at the Solar System, the near stars and the galaxy, in 1280x720, 1440x900 and 2560x1440.
- Running time stopped on the day of a meeting and on the day of a deal; the switch off and on again.
- Fleets, rings and dots of made-up other owners. A country played, in space.
- Speed, new and old (1280x720, drawn without a graphics card, pictures a second): standing still 8.1 and 8.1, 8.7 and 8.0; with time running 3.6 and 2.9, 11.3 and 9.7.

## Tests
- `npm test` on the state before that merge: in the first 9,835 tests nothing fails but the 22 language packs and institution translations. The last files, on the heads of the 3D people, which this doesn't touch, were still running at hand-over.
- After the merge with `1465208a8` and the playtest's mends: the tests of the interface, space, the AI, the rules and everything in `src/runtime/`. What fails are the 22 language packs, institution translations, two of `runtime/rules/rules.test.js` and one of `runtime/skipNights.test.js`: all fail on `try/editor` too.
- AI requests: unchanged. `scripts/demo/nativeEvents.sh` on `1465208a8` and on this gives the same two requests, character for character.

## Players see
Update notice `2027-01-lanes-between-the-stars`, a major one with a theme of its own. Pictures in `pictures/`, those that begin with `map-`.

## Open
- Lanes are drawn, and fleets still fly straight from star to star. The owner wants them to follow the lanes: `wayBetween` in `runtime/space/map/lanes.js` has the ways, and trips then take longer.
- The choice to pay, bluff or fight comes with the rivals ("Build rivals in space"); their fleets are then drawn here.
- The last day of a job in space and his own arrival were tested, but not waited for in the running game.
- If a find is argued over by two colonies and one of them is gone, its card has a fault and the page of space closes. Seen only in a game changed by hand; older than this work.
- Not checked: Windows itself, a shared game.

## A rival's fleet on its way to him (2 January 2027)

What `runtime/space/owners/quarrels.js` and `loans.js` keep is now on the map of space and in what stops time.

- `runtime/space/owners/coming.js`: `comingTo(world, date)` gives the fleets that come (a nation's or company's warships from the Earth, a house of the Hurn and Ruzhan from their own homes), `lastDays(world, date)` the day before each is there, and the day before a loan is late.
- `fleetsOfOthers` has them first, with `comes: true`. The same warships aren't drawn a second time where they came from. A great people's fleet has its people's light colour.
- A press on such a fleet opens the usual card at the right, with `RivalCard` in it: pay, bluff or fight.
- `dueStops.js` stops a skip and running time on those days, under the one rule `n-due`, whose words now say so. Running time and a skip in space also stop on the day somebody says that they come.
- A skip also ends on the day somebody in space makes a demand, when the demand is made in the middle of the skip (`runtime/space/owners/demandAhead.js`: the days of space are gone through once before the skip, and nothing of that is kept). Under the same switch as the other stops. Looked at in the game: a year from 27 January 2041 ended on 1 February, the day House Keld of the Hurn named a price, and its card stood first under Today. Going through a year took a tenth of a second to half a second here. What is sent to the AI is the same (two skips recorded before and after).
- The Hurn and Ruzhan set out on the day they speak and are there on the day the record has, whatever their engines would take.

## Fleets along the lanes (2 January 2027)

The owner chose it: the real way, and the real time.

- `roadOn` (`runtime/space/age/roads.js`) is where every trip's days are worked out, for the player, other owners and trade. Between two stars it now takes the length of `routeOf(from, to)` (`runtime/space/map/lanes.js`) instead of the straight distance. Gates and the Far Door still take no time.
- His own ship flies straight (`free: true`, from `him.js`, `helm.js` and `send/ownShip.js`).
- The switch is the row `n-lanes` on the Rules & AI page.
- Of the 40 near stars 8 take as long as before, the middle one 1.32 times, the worst 2.4 times. The great peoples' homes take 1.2 to 1.55 times.
- A fleet already on its way keeps the day it had. The great peoples' war fleets are drawn along the lanes and keep their times.
- `greatHomes.js` and `throws.js` were taken out of `homes.js` and `rule.js`, which still hand them on, to break an import cycle.

## Two small faults of the map (2 January 2027)
- A planet's name had no place when a button lay over it (Uranus under "Back to your ship"): it now goes under the button.
- Names on the map no longer stick out from behind an open page or the timeline (the Moon's did, behind the Earth's page).
